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

it.each([['', 1], ['\n\n', 3]])('says in a line of the plan that the first lines are missing, and not at the rule below (%j)', (before, at) => {
  const outline = of(`${before}define "A": true\n`);
  expect(short(outline)).toEqual(['plan header null', 'rules define A']);
  expect(outline.lines[0]).toMatchObject({ text: '', messages: [{ line: 1, message: expect.stringContaining("Expected 'ppl' at the start") }] });
  expect(outline.lines[1]).toMatchObject({ fromLine: at, messages: [] });
  expect([outline.errorCount, outline.messages]).toEqual([1, []]);
});

it('keeps an include without the first lines in one line of the plan', () => {
  const outline = of("include S version '1'\ndefine \"A\": true\n");
  expect(short(outline)).toEqual(['plan null null', 'rules define A']);
  expect([outline.errorCount, outline.lines[0]!.messages.length]).toEqual([1, 1]);
});

it.each(['#', 'definitions { }', '// later'])('says what is wrong in %j, which has no line', (text) => {
  expect(of(text)).toMatchObject({ readable: true, lines: [], messages: [expect.anything()], errorCount: 1 });
});

describe('whether everything was checked', () => {
  const wrongName = KNEE.replace('"Has an open wound" or', '"Has an open wnd" or');
  const unreadable = (plan: string) => plan.replace("strength none\n  indicated when \"Needs", 'strength\n  indicated when "Needs');
  it('says so when one line that cannot be read keeps the library from looking at names', () => {
    expect(of(wrongName)).toMatchObject({ allChecked: true, errorCount: 1 });
    // The wrong name is still there. This is why the page says that not everything was checked.
    expect(named(of(unreadable(wrongName)), 'Needs a same-day review').messages).toEqual([]);
    expect(of(unreadable(wrongName)).allChecked).toBe(false);
  });
  it('the same for what is not available yet, and for the sources', () => {
    const later = KNEE.replace('direction for', 'direction against');
    expect(of(later)).toMatchObject({ allChecked: true, errorCount: 1 });
    expect(of(unreadable(later))).toMatchObject({ allChecked: false, errorCount: 1 });
    expect(outlineOf([{ name: 'knee.ppl', text: unreadable(KNEE) }])).toMatchObject({ allChecked: false, warningCount: 0 });
  });
  it('also for a clause that is missing in a line that can be read', () => {
    expect(of(wrongName.replace('  review clinician\n', ''))).toMatchObject({ allChecked: false });
  });
  it.each([['a sound plan', KNEE, true], ['an open comment', `${H}/* x`, false]])('%s', (_, text, checked) => expect(of(text).allChecked).toBe(checked));
});

describe('the next line, with a mistyped first word', () => {
  it('is named, without any earlier text', () => {
    const outline = of(KNEE.replace('recommendation "Same-day', 'recomendation "Same-day'));
    expect(named(outline, 'Needs a same-day review').swallowed).toBe('Same-day review');
    expect(outline.lines.filter((line) => line.swallowed !== null)).toHaveLength(1);
  });
  it('also below the first lines', () => {
    expect(outlineOf([{ name: 'x.ppl', text: `${H}defin "A": true\n` }]).lines[0]).toMatchObject({ section: 'plan', swallowed: 'A' });
  });
  it.each([
    ['a clause in the wrong place', "strength none\n  indicated when \"Needs", 'strength\n  cites "Source 4"\n  indicated when "Needs'],
    ['a word in the middle of a line', 'define "Has an open wound":', 'define nonsense "Has an open wound":'],
  ])('is not seen in %s', (_, from, to) => {
    const outline = of(KNEE.replace(from, to));
    expect(outline.errorCount).toBeGreaterThan(0);
    expect(outline.lines.every((line) => line.swallowed === null)).toBe(true);
  });
});

it('lists and counts every mistake of more than a hundred lines', () => {
  const many = (count: number) => outlineOf([{ name: 'x.ppl', text: H + Array.from({ length: count }, (_, i) => `define "A${i}": #\n`).join('') }]);
  for (const count of [100, 101, 102, 300]) {
    const outline = many(count);
    expect(outline.messages).toEqual([]);
    expect(outline.errorCount).toBe(mistakes(outline).size);
    expect(JSON.stringify(outline)).not.toContain('more problems');
    expect(outline.lines.filter((line) => line.messages.length > 0)).toHaveLength(count);
  }
});

it('says when a mistake that is in no line can be missing, because there are more than a hundred', () => {
  const plan = (rules: number) => outlineOf([{ name: 'x.ppl', text: `${H}definitions { }\n${Array.from({ length: rules }, (_, i) => `define "A${i}": #\n`).join('')}definitions { }\n` }]);
  expect(plan(50)).toMatchObject({ tooMany: false, messages: { length: 3 } });
  // The two of the second section are after the hundredth.
  expect(plan(150)).toMatchObject({ tooMany: true, messages: { length: 1 } });
});

it('is fast for a line with very many comments', () => {
  const text = `${H}define "A": true ${'/**/'.repeat(31_000)}\n`;
  const start = Date.now();
  expect(named(outlineOf([{ name: 'x.ppl', text }]), 'A').comments).toHaveLength(31_000);
  expect(Date.now() - start).toBeLessThan(3_000);
}, 60_000);

describe('plans with routes', () => {
  const ROUTES = read('routes.ppl');
  const all: [string, string][] = [
    ['two roots, four deep', ROUTES],
    ['a group of roots', `${H}group "G" cites "C" {\n  root "R1" when "B" { recommend "X" }\n  root "R2" when not "B" { step "S" when "D" { recommend "Y" } group "Inner" { stop when "E" recommend "X" } }\n}\n`],
    ['a choice', `${H}root "R" when true {\n  choice "Q" one of {\n    option "1" when "D" { recommend "X" }\n    option "2" when "E" { choice "Q2" one of { option "3" when "F" { recommend "Y" } option "4" when "G" { stop when "H" } } }\n  }\n}\n`],
    ['everything on one line', `${H}root "R" when "A" and ("B" or not "C") { recommend "X" step "S" when "D" { recommend "X" } stop when "E" recommend "Y" }\n`],
  ];
  it.each(all)('%s: every node is there once, in written order, at its own line', (_, text) => {
    const outline = outlineOf([{ name: 'x.ppl', text }]);
    const source = text.split('\n');
    const written = [...text.replace(/\/\/.*/g, '').matchAll(/\b(root|group|step|choice|option|recommend)\s+"([^"]+)"|\b(stop when)\b/g)].map((m) => `${m[1] ?? m[3]} ${m[2] ?? null}`);
    const shown = outline.lines.flatMap((line) => line.route);
    expect(shown.map((each) => `${each.kind} ${each.name}`)).toEqual(written);
    for (const each of shown) expect(source[each.line - 1]).toContain(each.name === null ? 'stop when' : `"${each.name}"`);
    for (const each of shown) if (each.condition !== null) expect(source[each.line - 1]).toContain(`when ${each.condition}`);
    // As deep as the braces that are open there.
    const open = [...text.replace(/\/\/.*/g, '').matchAll(/[{}]|\b(?:root|group|step|choice|option|recommend)\s+"|\bstop when\b/g)].reduce<{ now: number; all: number[] }>((o, [m]) => (m === '{' ? { ...o, now: o.now + 1 } : m === '}' ? { ...o, now: o.now - 1 } : { ...o, all: [...o.all, o.now] }), { now: 0, all: [] });
    expect(shown.map((each) => each.depth)).toEqual(open.all);
  });
  it('keeps the other routes when one cannot be read', () => {
    const outline = outlineOf([{ name: 'x.ppl', text: ROUTES.replace('stop when "Prophylaxis without screening"', 'stop "Prophylaxis without screening"') }]);
    expect(named(outline, 'At 36 weeks')).toMatchObject({ section: 'routes', kind: null, route: [] });
    expect(named(outline, 'In labor').route).toEqual(named(outlineOf([{ name: 'x.ppl', text: ROUTES }]), 'In labor').route);
  });
});

it('counts characters outside the first plane as one, and reads Windows line endings', () => {
  const outline = outlineOf([{ name: 'x.ppl', text: `\ufeff${H}/* 😀😀 */ define "A 😀": true // x\r\ndefine "B": true\r\n` }]);
  expect(named(outline, 'A 😀')).toMatchObject({ text: 'define "A 😀": true', comments: [{ text: '/* 😀😀 */' }, { text: '// x' }] });
  expect(named(outline, 'B').text).toBe('define "B": true');
});

it('gives no outline that is too large to hold', () => {
  expect(outlineOf([{ name: 'knee.ppl', text: KNEE }], { maxResult: 1000 })).toMatchObject({ problem: 'This plan is too large to show its outline.', lines: [] });
});
