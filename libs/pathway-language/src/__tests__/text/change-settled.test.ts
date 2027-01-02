import { applyEdits, changeLine } from '../../text/change';
import type { Refusal } from '../../text/change';
import { lineTextsOf } from '../../text/line-text';
import { partsOf } from '../../text/parts';

/** B2.2: the points settled while its tests were written, and what was found while it was built. */

const FILE = 'x.ppl';
const HEAD = "ppl 2 library X version '1'";
const D = 'define "D": "S"';
const E = 'define "E": "S"';
const NOTHING = { parts: [], comments: [], diagnostics: [] };
const lines = (...all: string[]): string => [...all, ''].join('\n');
const refused = (text: string, part: number, typed: string): Refusal => (changeLine(text, FILE, part, typed) as { refused: Refusal }).refused;

describe('a refusal', () => {
  const text = lines(HEAD, D, `${E} // e`);

  it('never names the part that is being changed', () => {
    expect(refused(text, 2, `${E} // c`)).toEqual({ ...NOTHING, reason: 'reaches others', comments: [0] });
    expect(refused(text, 2, 'defne "E": "S"')).toEqual({ ...NOTHING, reason: 'reaches others', parts: [1] });
  });

  it('has empty lists when no word, or more than one line, was typed', () => {
    for (const typed of ['', '// c', '#', '# $ // c']) expect(refused(text, 2, typed)).toEqual({ ...NOTHING, reason: 'empty' });
    expect(refused(text, 2, `${E}\n${D}`)).toEqual({ ...NOTHING, reason: 'more than one line' });
  });

  it('of several lines that also reach a comment says that', () => {
    expect(refused(text, 2, `${E}\n${D} // c`)).toEqual({ ...NOTHING, reason: 'reaches others', comments: [0] });
  });
});

it('keeps the line breaks as they were typed in a file without any', () => {
  const typed = 'define "D":\r\n"S"\nand "T"';
  expect(changeLine(`${HEAD} ${D}`, FILE, 1, typed)).toEqual({ text: `${HEAD} ${typed}`, count: 1 });
});

it('does not take a typed line for the same line behind it, which a typed comment or quote hides', () => {
  const broken = 'define "A": "S"\nrecomendation "X" when "A"';
  const text = lines(HEAD, `${broken} ${E}`);
  for (const end of ['//', "'"]) {
    expect(refused(text, 1, `${D}\n${E} ${end}`)).toEqual({ ...NOTHING, reason: 'reaches others', parts: [2] });
  }
});

it('refuses a stray character before the first word, which goes to the line before', () => {
  // The line before has the same mistake already.
  expect(refused(lines(HEAD, `${D} #`, E), 2, `# ${E}`).parts).toEqual([1]);
});

it('lets a file without a header get a comment before its first line', () => {
  // The missing header is a mistake of that line only while it begins the file.
  expect(changeLine(lines(D, E), FILE, 0, `// c\n${D}`)).toEqual({ text: lines('// c', D, E), count: 1 });
});

it('applyEdits keeps a part with more mistakes than are listed', () => {
  const many = `${E} ${'# '.repeat(120)}`.trim();
  const text = lines(HEAD, D, many);
  expect(partsOf(text, FILE).parts![2]!.diagnostics.at(-1)!.message).toContain('This part has');
  const { from, to } = lineTextsOf(text, FILE)![1]!;
  expect(applyEdits(text, FILE, [{ from, to, text: 'define "D": "T"' }], [0, null, 2])).toEqual({ text: text.replace(D, 'define "D": "T"') });
});

it('applyEdits keeps a part that it moves', () => {
  const text = lines(HEAD, D, E);
  const [from, to] = [text.indexOf(D), text.indexOf(E) + E.length];
  expect(applyEdits(text, FILE, [{ from, to, text: `${E}\n${D}` }], [0, 2, 1])).toEqual({ text: lines(HEAD, E, D) });
  expect(applyEdits(text, FILE, [{ from, to, text: `${E}\n${E}` }], [0, 2, 1])).toMatchObject({ refused: { reason: 'reaches others', parts: [1] } });
});

it('white space inside a very long text costs nothing', () => {
  const typed = `define "D":${' '.repeat(120_000)}"S"`;
  const start = performance.now();
  expect(changeLine(lines(HEAD, D), FILE, 1, typed)).toEqual({ text: lines(HEAD, typed), count: 1 });
  expect(performance.now() - start).toBeLessThan(5000);
});

it.each(['', '// c\n', '\uFEFF'])('a statement can be typed in place of the header, after "%s"', (before) => {
  const rest = '\ndefine "D": true\n';
  expect(changeLine(`${before}ppl 2 library X version '1'${rest}`, 'x.ppl', 0, 'define "E": true')).toEqual({ text: `${before}define "E": true${rest}`, count: 1 });
});

describe('words that are in no part', () => {
  it.each([
    ['the definitions behind a line', `${HEAD}\n${D} definitions {} #\n${E}\n`, 1, `${D} // c`],
    ['the same, by a quote that is not closed', `${HEAD}\n${D} definitions {}\n${E}\n`, 1, `define "D": '`],
    ['a brace too many', `${HEAD}\nroot "R" when "D" {\nstep "T" when "D" { recommend "P" }\n${E} }\n`, 2, `${E} // c`],
    ['the brace of a first section', `${HEAD}\ndefinitions { codesystem "C": 'c' }\n${D}\ndefinitions {\nvalueset "V": 'v'\n`, 1, `codesystem "C": 'c' // c`],
  ])('are not hidden: %s', (_what, text, part, typed) => {
    expect(refused(text, part, typed)).toMatchObject({ reason: 'reaches others' });
    // Without the comment or quote it is changed.
    expect(changeLine(text, FILE, part, typed.replace(/\/\/ c$|'$/, 'and "T"').replace(`'c' and "T"`, `'c2'`))).toHaveProperty('text');
  });

  it('a brace typed inside an open section says nothing but that', () => {
    expect(refused(`${HEAD}\ndefinitions {\ncodesystem "C": 'c'\nvalueset "V": 'v'\n`, 1, '}')).toMatchObject({ reason: 'reaches others' });
  });
});

describe('a text without first lines', () => {
  it.each(['', '\n', '// c\n', '\uFEFF'])('can be corrected, added to and cut, after "%s"', (before) => {
    expect(changeLine(`${before}defne "D": "S"\n${E}\n`, FILE, 0, D)).toEqual({ text: `${before}${D}\n${E}\n`, count: 1 });
    const from = before.length;
    expect(applyEdits(`${before}${D}\n${E}\n`, FILE, [{ from, to: from + D.length + 1, text: '' }], [1])).toEqual({ text: `${before}${E}\n` });
    expect(applyEdits(`${before}${D}`, FILE, [{ from, to: from + D.length, text: '' }], [])).toEqual({ text: before });
    expect(applyEdits(before, FILE, [{ from, to: from, text: D }], [null])).toEqual({ text: before + D });
    // Another number of parts than asked for.
    expect(applyEdits(before, FILE, [{ from, to: from, text: `${D}\n${E}` }], [null])).toEqual({ refused: { ...NOTHING, reason: 'reaches others' } });
  });
});
