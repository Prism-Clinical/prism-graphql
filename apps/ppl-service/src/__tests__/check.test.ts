import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkFiles } from '../check';

const read = (path: string) => readFileSync(join(__dirname, path), 'utf8');
const TRY = '../../../../libs/pathway-language/try/';
const KNEE = read('fixtures/knee.ppl');
const DOC = read('fixtures/knee.txt');
const plan = (text = KNEE) => ({ name: 'knee.ppl', text });
const doc = (text = DOC, name = 'knee.txt') => ({ name, text });
const places = (messages: readonly { code: string; line: number }[]) => messages.map((m) => `${m.code} ${m.line}`);

it('finds nothing wrong in the knee plan, and lists its rules and the lines no citation covers', () => {
  const result = checkFiles([plan(), doc()]);
  expect(result).toMatchObject({ library: 'Knee pain after a fall', version: '0.3', problems: [], messages: [], blockers: [], canSave: true });
  expect(result.files).toEqual([{ name: 'knee.ppl', role: 'plan' }, { name: 'knee.txt', role: 'document' }]);
  expect(result.rules).toHaveLength(27);
  expect(result.rules.find((r) => r.kind === 'recommendation' && r.name === 'Same-day review')).toEqual({
    kind: 'recommendation', name: 'Same-day review', file: 'knee.ppl', fromLine: 97, toLine: 106,
    reads: ['Everyone in the demo', 'Needs a same-day review'],
    cites: [{ name: 'Source 4', file: 'knee.txt', fromLine: 4, toLine: 4 }, { name: 'Source 5', file: 'knee.txt', fromLine: 5, toLine: 5 }],
  });
  // Line 2 is empty, so it is not listed.
  expect(result.documents).toEqual([{ file: 'knee.txt', cited: true, citedByNone: [1, 3, 9], notRules: [] }]);
});

it('leaves out the lines that the plan declares to be no rule', () => {
  const result = checkFiles([plan(`${KNEE}\ncovers 'knee.txt' lines 1 to 9\n  not a rule lines 9 to 9 'Background'\n`), doc()]);
  expect(result.documents).toEqual([{ file: 'knee.txt', cited: true, citedByNone: [1, 3], notRules: [{ fromLine: 9, toLine: 9, reason: 'Background' }] }]);
});

it('can save a plan whose document is missing, and says that its citations were not checked', () => {
  const result = checkFiles([plan()]);
  const five = [16, 21, 26, 31, 36].map((line) => `CITATION_NOT_CHECKED ${line}`);
  expect(places(result.messages)).toEqual(five);
  expect(places(result.blockers)).toEqual(five);
  expect(result.canSave).toBe(true);
});

it('does not repair changed line endings: the hash is that of the file as given', () => {
  const result = checkFiles([plan(), doc(DOC.replace(/\n/g, '\r\n'))]);
  expect(places(result.messages)).toEqual([17, 22, 27, 32, 37].map((line) => `CITATION_HASH ${line}`));
  expect(result.canSave).toBe(false);
});

it('says when no citation names a document', () => {
  const result = checkFiles([plan(), doc(DOC, 'docs/knee.txt')]);
  expect(result.documents[0]).toMatchObject({ file: 'docs/knee.txt', cited: false });
  expect(result.messages).toHaveLength(5);
});

it('gives the line of a mistake, and still lists the rules', () => {
  const result = checkFiles([plan(KNEE.replace('"Has an open wound" or', '"Has an open wnd" or')), doc()]);
  expect(result.messages).toMatchObject([{ code: 'UNDEFINED_REFERENCE', severity: 'error', file: 'knee.ppl', line: 95, column: 32, lineText: '  "Cannot put weight on it" or "Has an open wnd" or "Swelling came within hours"' }]);
  expect(result.rules).toHaveLength(27);
  expect(result.canSave).toBe(false);
});

it('lists no rule of a plan that cannot be read', () => {
  const result = checkFiles([plan(KNEE.replace("version '0.3'", "version '0.3")), doc()]);
  expect(result.messages.length).toBeGreaterThan(0);
  expect(result).toMatchObject({ library: null, rules: [], documents: [], canSave: false });
});

it('can save an undecided plan, and names what is undecided', () => {
  const result = checkFiles([{ name: 'preview.ppl', text: read(`${TRY}programs/schematic-preview.ppl`) }]);
  expect(result.canSave).toBe(true);
  expect(result.blockers).toMatchObject([{ code: 'UNDECIDED_ITEM', rule: 'H-ALT-EST', line: 13 }]);
});

it.each([
  ['no plan', [doc()], 'There is no PPL plan among these files. A plan starts with "ppl 2".'],
  ['no file', [], 'There is no PPL plan among these files. A plan starts with "ppl 2".'],
  ['two plans', [plan(), { name: 'other.ppl', text: KNEE }], 'A plan in several files cannot be submitted yet.'],
  ['a part', [plan(), { name: 'part.ppl', text: 'ppl 2\npart "A" of X' }], 'A plan in several files cannot be submitted yet.'],
  ['a case', [plan(), doc(), { name: 'refuted.pplcase', text: read(`${TRY}scenarios/refuted.pplcase`) }], 'Test cases cannot be submitted yet.'],
  ['one name twice', [plan(), doc(), doc('other')], 'Two files are named "knee.txt". Give each its own name.'],
  ['no name', [plan(), doc(DOC, ' ')], 'A file has no name.'],
  ['a very long name', [plan(KNEE.replace('"Knee pain after a fall"', `"${'K'.repeat(201)}"`)), doc()], 'The name of the plan or its version is longer than 200 characters.'],
  ['a NUL', [plan(), doc(), { name: 'x', text: 'a\u0000b' }], '"x" holds characters that are not text, so it cannot be kept.'],
  ['half a character', [plan(), doc(), { name: 'x', text: 'a\ud800b' }], '"x" holds characters that are not text, so it cannot be kept.'],
])('refuses %s', (_, files, problem) => {
  expect(checkFiles(files)).toMatchObject({ problems: [problem], canSave: false });
});

const wide = (names: number) => `ppl 2 library "Wide" version '1' define "A": ${Array.from({ length: names }, (_, i) => `"U${i}"`).join(' or ')}`;

it('stays small for a plan with thousands of mistakes on one line, and says how many there are', () => {
  const text = wide(3000);
  const result = checkFiles([plan(text)]);
  expect(JSON.stringify(result).length).toBeLessThan(200_000);
  expect(result.messages).toHaveLength(100);
  expect(result.errorCount).toBeGreaterThanOrEqual(3000);
  expect(result.messages.every((m) => m.lineText.length <= 302)).toBe(true);
  // The part that is shown holds the mistake.
  const last = result.messages[99]!;
  expect(last.code).toBe('UNDEFINED_REFERENCE');
  expect(last.lineText).toContain(text.slice(last.column, last.column + 5));
  expect(result.canSave).toBe(false);
});

it('lists an error once, and not again among what blocks publication', () => {
  const result = checkFiles([plan(KNEE.replace('"Has an open wound" or', '"Has an open wnd" or')), doc()]);
  expect(result).toMatchObject({ errorCount: 1, warningCount: 0, blockers: [], blockerCount: 0 });
});

it('shows errors also when there are many warnings', () => {
  const one = KNEE.match(/  citation "Source 4"[\s\S]*?(?=  citation "Source 5")/)![0];
  const more = Array.from({ length: 150 }, (_, i) => one.replace('"Source 4"', `"More ${i}"`)).join('');
  const result = checkFiles([plan(KNEE.replace('"Has an open wound" or', '"Has an open wnd" or').replace(one, one + more))]);
  expect(result.warningCount).toBeGreaterThan(150);
  expect(result.messages.filter((m) => m.severity === 'warning')).toHaveLength(100);
  expect(result.messages.filter((m) => m.code === 'UNDEFINED_REFERENCE')).toHaveLength(1);
});

it('refuses a plan whose result is too large to show', () => {
  const name = `"${'N'.repeat(100)}`;
  const defines = Array.from({ length: 250 }, (_, i) => `define ${name}${i}": ${i === 0 ? 'true' : `${name}0"`}`).join('\n');
  const result = checkFiles([plan(`ppl 2\nlibrary "L" version '1'\n${defines}`)], { maxResult: 20_000 });
  expect(result).toMatchObject({ problems: ['The result of this check is too large to show. Make the plan smaller.'], rules: [], messages: [], canSave: false });
});
