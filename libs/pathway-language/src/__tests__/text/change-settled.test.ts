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

  it('names a mistake that is in no part', () => {
    // Without its first words the file has no header, and the comment stands where that mistake is shown.
    const { reason, parts, diagnostics } = refused(lines('// top', HEAD, E), 0, D);
    expect({ reason, parts, count: diagnostics.length }).toEqual({ reason: 'reaches others', parts: [], count: 1 });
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
