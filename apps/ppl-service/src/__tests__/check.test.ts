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

const CASES = read('fixtures/knee.pplcase');
const cases = (text = CASES, name = 'knee.pplcase') => ({ name, text });
const SCHEMATIC = { name: 's.ppl', text: read(`${TRY}programs/schematic.ppl`) };

it('runs the test patients of a plan, and says what none of them shows', () => {
  const result = checkFiles([plan(), doc(), cases()]);
  expect(result).toMatchObject({ problems: [], errorCount: 0, canSave: true });
  expect(result.cases.map((c) => [c.file, c.name, c.line, c.status, c.reasons, c.differences])).toEqual([
    ['knee.pplcase', 'an open wound', 2, 'passed', [], []],
    ['knee.pplcase', 'nothing serious', 17, 'passed', [], []],
  ]);
  expect(result.cases[0]!.notChecked).toContain('Walking aid sheet');
  expect(result.cases[0]!.outcomes).toContainEqual({ rule: 'Same-day review', kind: 'recommendation', value: 'Proposed', causes: [], supportedBy: null });
  expect(result.notShown).toContainEqual({ rule: 'Walking aid sheet', kind: 'recommendation', values: ['Proposed', 'Withheld'] });
  expect(result.notShown).toContainEqual({ rule: 'Same-day review', kind: 'recommendation', values: ['Withheld'] });
  expect(result.notShown.map((n) => n.rule)).not.toContain('Rest and movement advice');
  expect(result.notShown.map((n) => n.rule)).not.toContain('Has an open wound');
  // One patient fewer shows less.
  expect(checkFiles([plan(), doc(), cases(CASES.slice(0, CASES.indexOf('case "nothing')))]).notShown.length).toBeGreaterThan(result.notShown.length);
});

it('gives for the library\'s own cases what the library gives', () => {
  const names = ['refuted', 'conflicting', 'missing', 'established'];
  const result = checkFiles([SCHEMATIC, ...names.map((n) => cases(read(`${TRY}scenarios/${n}.pplcase`), n))]);
  expect(result.cases.map((c) => [c.file, c.status, c.outcomes.find((o) => o.rule === 'f.demo')])).toEqual([
    ['refuted', 'passed', { rule: 'f.demo', kind: 'finding', value: 'False', causes: [], supportedBy: ['s1/r2@1'] }],
    ['conflicting', 'passed', { rule: 'f.demo', kind: 'finding', value: 'Unknown', causes: ['Conflicting'], supportedBy: null }],
    ['missing', 'passed', { rule: 'f.demo', kind: 'finding', value: 'Unknown', causes: ['Missing'], supportedBy: null }],
    ['established', 'passed', { rule: 'f.demo', kind: 'finding', value: 'True', causes: [], supportedBy: ['s1/r1@1'] }],
  ]);
});

it('names the line, the expected and the actual of a difference, and still lets the plan be saved', () => {
  const result = checkFiles([plan(), doc(), cases(CASES.replace('"Rest and movement advice" Withheld', '"Rest and movement advice" Proposed'))]);
  expect(result.cases[0]).toMatchObject({ status: 'failed', differences: [{ line: 15, rule: 'Rest and movement advice', expected: 'Proposed', actual: 'Withheld' }] });
  expect(result.canSave).toBe(true);
});

it('does not save a case with a reading error, and never counts it as passed', () => {
  const result = checkFiles([plan(), doc(), cases(CASES.replace('"Same-day review" Proposed', '"Same-day review" Maybe'))]);
  expect(result.messages).toMatchObject([{ severity: 'error', file: 'knee.pplcase', line: 14, lineText: '  expect recommendation "Same-day review" Maybe' }]);
  expect(result.cases.map((c) => c.status)).toEqual(['notRun', 'passed']);
  expect(result.canSave).toBe(false);
});

it.each([
  ['another version', CASES.replace("version '0.3'", "version '0.2'"), "This case is written for version '0.2'"],
  ['a rule that the plan lacks', CASES.replace('"Same-day review" Proposed', '"Next-day review" Proposed'), 'has no rule named "Next-day review"'],
])('says why a case for %s was not run', (_, text, reason) => {
  const result = checkFiles([plan(), doc(), cases(text)]);
  expect(result.cases[0]).toMatchObject({ status: 'notRun', reasons: [expect.stringContaining(reason)], outcomes: [], differences: [] });
  expect(result.cases[1]!.status).toBe('passed');
  expect(result.canSave).toBe(true);
});

it('runs no case of a plan with an error, and says nothing of what is not shown without a case', () => {
  expect(checkFiles([plan(KNEE.replace('"Has an open wound" or', '"Has an open wnd" or')), doc(), cases()])).toMatchObject({ cases: [], notShown: [], canSave: false });
  expect(checkFiles([plan(), doc()])).toMatchObject({ cases: [], notShown: [] });
});

it('refuses more than 100 test patients', () => {
  const one = CASES.slice(CASES.indexOf('case "an open'), CASES.indexOf('case "nothing'));
  // In files of 50, because the library reads no file over 131,072 bytes.
  const many = (n: number) => [0, 50, 100].map((from) => cases(Array.from({ length: Math.max(0, Math.min(50, n - from)) }, (_, i) => one.replace('an open wound', `p${from + i}`)).join(''), `c${from}`)).filter((file) => file.text !== '');
  expect(checkFiles([plan(), doc(), ...many(101)])).toMatchObject({ problems: ['There are 101 test patients. At most 100 can be run together.'], canSave: false });
  expect(checkFiles([plan(), doc(), ...many(100)]).cases.filter((c) => c.status === 'passed')).toHaveLength(100);
});

it('names the records a result rests on, and says when UTC stood in for the zone of the clinic', () => {
  const result = checkFiles([plan(), doc(), cases()]);
  const wound = result.cases[0]!.outcomes.find((o) => o.rule === 'Has an open wound')!;
  expect(wound).toMatchObject({ value: 'True', supportedBy: ['clinic-chart/r2@1'] });
  expect(result.cases[0]!.utcUsed).toBe(false);
  const times = (zone: string, at: string) => cases(CASES.replaceAll("  snapshot 'snap-1'\n", `  snapshot 'snap-1'\n  zone '${zone}'\n  now @${at}\n`));
  expect(checkFiles([plan(), doc(), times('UTC', '2026-12-27T20:00:00.000+00:00')])).toMatchObject({ errorCount: 0, cases: [{ utcUsed: true }, { utcUsed: true }] });
  expect(checkFiles([plan(), doc(), times('America/New_York', '2026-12-27T20:00:00.000-05:00')])).toMatchObject({ errorCount: 0, cases: [{ utcUsed: false }, {}] });
});

it('counts a case file that cannot be read', () => {
  const broken = cases('case "x"\n  program', 'broken.pplcase');
  expect(checkFiles([plan(), doc(), cases(), broken])).toMatchObject({ cases: [{}, {}], unreadCaseFiles: 1, canSave: false });
  expect(checkFiles([plan(), doc(), cases()]).unreadCaseFiles).toBe(0);
});

it.each([
  ['a first line that is wrong', 'patients.txt', `cas ${CASES.slice(CASES.indexOf('"an open'))}`, 1],
  ['a word before the first case', 'patients.txt', `Knee\n${CASES.slice(CASES.indexOf('case "an'))}`, 1],
  ['the name of a case file', 'a.pplcase', 'nothing', 1],
  ['a leaflet', 'leaflet.txt', 'In case "pain" gets worse, expect a call.', 0],
])('warns when a document looks like test patients: %s', (_, name, text, hints) => {
  const result = checkFiles([plan(), doc(), { name, text }]);
  expect(result.hints).toHaveLength(hints);
  expect(result).toMatchObject({ canSave: true });
});
