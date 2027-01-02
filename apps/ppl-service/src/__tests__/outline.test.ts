import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { outlineOf, type PlanOutline } from '../outline';

const read = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');
const KNEE = read('knee.ppl');
const DOC = { name: 'knee.txt', text: read('knee.txt') };
const of = (text: string, ...more: { name: string; text: string }[]) => outlineOf([{ name: 'knee.ppl', text }, DOC, ...more]);
const H = "ppl 2\nlibrary X version '1'\n";
const named = (outline: PlanOutline, name: string) => outline.lines.find((line) => line.name === name && line.kind !== 'expansion')!;
const short = (outline: PlanOutline) => outline.lines.map((line) => `${line.section} ${line.kind} ${line.name}`);
/** As in BUILD R-BLD-39: each mistake once, wherever it is shown. */
const mistakes = (outline: PlanOutline) => new Set([...outline.messages, ...outline.lines.flatMap((line) => line.messages)].map((m) => `${m.line} ${m.column} ${m.code} ${m.message}`));

it('has every statement of the knee plan once, in its section, with its text', () => {
  const outline = of(KNEE, { name: 'knee.pplcase', text: read('knee.pplcase') });
  expect(outline).toMatchObject({ problem: null, readable: true, messages: [], comments: [], errorCount: 0, warningCount: 0 });
  expect(outline.lines).toHaveLength(28);
  expect(short(outline).filter((line) => !/^(facts|sources) /.test(line))).toEqual([
    'plan header null', 'who applicability Everyone in the demo',
    'rules define Cannot put weight on it', 'rules define Has an open wound', 'rules define Swelling came within hours', 'rules define Uses a walking aid already', 'rules define Needs a same-day review',
    'recommendations recommendation Same-day review', 'recommendations recommendation Rest and movement advice', 'recommendations recommendation Walking aid sheet',
  ]);
  expect(outline.lines[0]).toMatchObject({ fromLine: 1, toLine: 3, text: `ppl 2\nlibrary "Knee pain after a fall" version '0.3'\nnonclinical`, noSource: false });
  expect(named(outline, 'Needs a same-day review')).toMatchObject({
    fromLine: 94, toLine: 95, open: false, noSource: true,
    comments: [{ line: 93, where: 'before', text: '// Agreed with the author on 2 December: swelling counts on its own.' }],
  });
  expect(named(outline, 'Same-day review')).toMatchObject({ noSource: false, messages: [] });
  expect(named(outline, 'Demo codes').noSource).toBe(false);
});

it('says at a citation that its document is not there', () => {
  const outline = outlineOf([{ name: 'knee.ppl', text: KNEE }]);
  expect(named(outline, 'Source 4').messages).toMatchObject([{ code: 'CITATION_NOT_CHECKED', line: 16, severity: 'warning' }]);
  expect([outline.errorCount, outline.warningCount]).toEqual([0, 5]);
});

it('keeps the rest when one line cannot be read, and puts that line where it was meant to be', () => {
  const outline = of(KNEE.replace("strength none\n  indicated when \"Needs", 'strength\n  indicated when "Needs'));
  expect(outline.lines).toHaveLength(28);
  expect(named(outline, 'Same-day review')).toMatchObject({ section: 'recommendations', kind: null, open: false, noSource: false, messages: [{ severity: 'error' }] });
  expect(named(outline, 'Same-day review').text).toMatch(/^recommendation "Same-day review"\n[\s\S]*cites "Source 4", "Source 5"$/);
  expect(named(outline, 'Walking aid sheet').messages).toEqual([]);
  expect([outline.messages, outline.errorCount]).toEqual([[], 1]);
});

it('shows a clause that is missing in one line beside another line that cannot be read', () => {
  const outline = of(KNEE.replace('  review clinician\n  cites "Source 4"', '  cites "Source 4"').replace('define "Has an open wound":', 'define "Has an open wound"'));
  expect(named(outline, 'Same-day review')).toMatchObject({ kind: 'recommendation', messages: [{ code: 'MISSING_CLAUSE' }] });
  expect(named(outline, 'Has an open wound')).toMatchObject({ section: 'rules', kind: null });
  expect(outline.errorCount).toBe(mistakes(outline).size);
});

it('shows a name that means nothing at the line that uses it', () => {
  const outline = of(KNEE.replace('"Has an open wound" or', '"Has an open wnd" or'));
  expect(named(outline, 'Needs a same-day review').messages).toMatchObject([{ code: 'UNDEFINED_REFERENCE', line: 95, column: 32 }]);
  expect([outline.messages, outline.errorCount]).toEqual([[], 1]);
});

it('has a stray character after a line in the text of that line, and not the next line', () => {
  const plan = `${H}define "A": true\n  // why\n  #\ndefine "B": true\n`;
  const outline = outlineOf([{ name: 'x.ppl', text: plan }]);
  expect(named(outline, 'A')).toMatchObject({ kind: null, text: 'define "A": true\n  // why\n  #', fromLine: 3, toLine: 5 });
  expect(named(outline, 'A').messages.length).toBeGreaterThan(0);
  expect(named(outline, 'B')).toMatchObject({ kind: 'define', text: 'define "B": true' });
  // Without it the line is sound.
  expect(named(outlineOf([{ name: 'x.ppl', text: plan.replace('  #\n', '') }]), 'A').kind).toBe('define');
});

it('has a stray character before the first rule in the line of the plan', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `${H}#\ndefine "A": true\n` }]);
  expect(outline.lines[0]).toMatchObject({ section: 'plan', kind: null, text: `${H}#` });
  expect(named(outline, 'A').kind).toBe('define');
});

it('joins a mistyped statement to the one before it, with the message there', () => {
  const outline = of(KNEE.replace('recommendation "Same-day', 'recomendation "Same-day'));
  expect(named(outline, 'Same-day review')).toBeUndefined();
  expect(named(outline, 'Needs a same-day review')).toMatchObject({ kind: null, messages: [expect.objectContaining({ message: expect.stringContaining("'recomendation'") })] });
});

it('puts the mistakes of the definitions section itself in no line', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `${H}definitions { }\ndefine "B": true\n` }]);
  expect(outline.messages.filter((m) => m.code === 'SYNTAX_ERROR')).toMatchObject([{ line: 3, message: expect.stringContaining('definitions section is empty') }]);
  expect(outline.errorCount).toBe(mistakes(outline).size);
});

it('shows a mistake inside the words of the plan there, although the library has it in no part', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `ppl 2\nlibrary X version '1'\ninclude A definitions { } version '1'\ndefine "B": true\n` }]);
  expect(outline.lines[0]!.messages).toMatchObject([{ line: 3, column: 11 }]);
});

it('shows an include in the wrong place as what it is', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `${H}define "A": true\ninclude S version '1'\n` }]);
  expect(outline.lines[2]).toMatchObject({ section: 'other', kind: 'include', text: "include S version '1'" });
  expect(outline.lines[2]!.messages[0]!.message).toContain('stands at the top of the file');
});

it('counts a mistake that two lines share once', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `${H}define "A":\ndefine "B": true\n` }]);
  const all = outline.lines.flatMap((line) => line.messages).length + outline.messages.length;
  expect(outline.errorCount).toBe(mistakes(outline).size);
  expect(all).toBeGreaterThanOrEqual(outline.errorCount);
});

it('gives the steps of a route in written order, with conditions as they are written', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `${H}root "R" when "A" /* why */ and "B" {
  recommend "First"
  step "S" when not "C" cites "Source" {
    choice "Q" one of { option "1" when "D" { recommend "Second" } option "2" when undecided "U" { } }
  }
  stop when "E" or "F"
}\n` }]);
  const [, root] = outline.lines;
  expect(root).toMatchObject({ section: 'routes', kind: 'root', open: true, noSource: false });
  expect(root!.route.map((r) => [r.depth, r.kind, r.name, r.condition, r.line])).toEqual([
    [0, 'root', 'R', '"A" /* why */ and "B"', 3],
    [1, 'recommend', 'First', null, 4],
    [1, 'step', 'S', 'not "C"', 5],
    [2, 'choice', 'Q', null, 6],
    [3, 'option', '1', '"D"', 6],
    [4, 'recommend', 'Second', null, 6],
    [3, 'option', '2', 'undecided "U"', 6],
    [1, 'stop when', null, '"E" or "F"', 8],
  ]);
});

it.each([
  ['undecided "U": Boolean explains \'x\'', true],
  ['evidence "E": undecided "U"', true],
  ['define "D": "A" and not undecided "U"', true],
  ['define "D": "A"', false],
])('%s: open is %s', (statement, open) => {
  expect(outlineOf([{ name: 'x.ppl', text: `${H}${statement}\n` }]).lines[1]!.open).toBe(open);
});

it('tells where comments stand, and keeps those after the last line', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `${H}// one\ndefine "A": true /* two */ or "B" // three\n\n// four\n` }]);
  expect(named(outline, 'A').comments).toEqual([{ line: 3, text: '// one', where: 'before' }, { line: 4, text: '/* two */', where: 'inside' }, { line: 4, text: '// three', where: 'after' }]);
  expect(outline.comments).toEqual([{ line: 6, text: '// four' }]);
});

it('says why there is no outline after a comment that is never closed', () => {
  const outline = of(`${H}/* open\ndefine "A": true\n`);
  expect(outline).toMatchObject({ problem: null, readable: false, lines: [], messages: [{ line: 3 }] });
  expect(outline.errorCount).toBeGreaterThan(0);
});

it.each([['no words', ''], ['only a comment', '// later']])('has no lines for a text with %s', (_, text) => {
  expect(of(text)).toMatchObject({ problem: null, readable: true, lines: [], messages: [expect.anything()] });
});

it('keeps the outline of a text without its first lines', () => {
  const outline = of('define "A": true\n');
  expect(short(outline)).toEqual(['rules define A']);
  expect(outline.errorCount).toBeGreaterThan(0);
});

it('counts characters outside the first plane as one, and reads Windows line endings', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `\ufeff${H}/* 😀😀 */ define "A 😀": true // x\r\ndefine "B": true\r\n` }]);
  expect(named(outline, 'A 😀')).toMatchObject({ text: 'define "A 😀": true', comments: [{ text: '/* 😀😀 */' }, { text: '// x' }] });
  expect(named(outline, 'B').text).toBe('define "B": true');
});

it('gives no outline that is too large to hold', () => {
  expect(outlineOf([{ name: 'knee.ppl', text: KNEE }], { maxResult: 1000 })).toMatchObject({ problem: 'This plan is too large to show its outline.', lines: [] });
});
