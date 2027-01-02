import { lineTextsOf } from '../../text/line-text';

/** The library counts `@20`, and all of `!"T" or x`, as one mistake, and gives only the place of its first character. */
it.each([
  ['define "D": "S" @20 // c', ['define "D": "S" @20']],
  ['define "D": "S" /* c */ @T1 #', ['define "D": "S"', '@T1 #']],
  [`definitions { codesystem "C": 'c' } @20 or "S"`, [`codesystem "C": 'c'`, '@20 or "S"']],
  ['define "D": "S" #/* c */ #', ['define "D": "S" #', '#']],
])('takes all that the library could not read: %s', (line, expected) => {
  const text = `ppl 2 library X version '1'\n${line}\ndefine "E": "S"\n`;
  const shown = lineTextsOf(text, 'x.ppl')!.map(({ strays, ...own }) => [own, ...strays].map(({ from, to }) => text.slice(from, to)));
  expect(shown).toEqual([["ppl 2 library X version '1'"], expected, ['define "E": "S"']]);
});

it.each(['', '  ', '// c', '#'])('a text without a word has no lines: "%s"', (text) => {
  expect(lineTextsOf(text, 'x.ppl')).toEqual([]);
});

// After a lone `!` the quote mark is lost, so the closing one opens a name that runs to the next `"`, or has no end.
it.each([
  [`finding "D": !"T"\n  label 'high risk'`, [`finding "D": !"T"\n  label 'high risk'`]],
  [`definitions { codesystem "C": 'c' } !"T" or x`, [`codesystem "C": 'c'`, '!"T" or x']],
  [`define "D": !"T"\n\nfinding "E": S label 'x'`, [`define "D": !"T"\n\nfinding "E": S label 'x'`]],
])('no word is in no line: %s', (line, expected) => {
  const text = `ppl 2 library X version '1'\n${line}\n`;
  const { strays, ...own } = lineTextsOf(text, 'x.ppl')![1]!;
  expect([own, ...strays].map(({ from, to }) => text.slice(from, to))).toEqual(expected);
});
