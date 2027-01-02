import { lineTextsOf } from '../../text/line-text';

/** The library counts `@20` as one mistake, and gives only the place of its `@`. */
it.each([
  ['define "D": "S" @20 // c', ['define "D": "S" @20']],
  ['define "D": "S" /* c */ @T1 #', ['define "D": "S"', '@T1 #']],
  [`definitions { codesystem "C": 'c' } @20 or "S"`, [`codesystem "C": 'c'`, '@20 or "S"']],
])('takes the whole of a date that is not finished: %s', (line, expected) => {
  const text = `ppl 2 library X version '1'\n${line}\ndefine "E": "S"\n`;
  const shown = lineTextsOf(text, 'x.ppl')!.map(({ strays, ...own }) => [own, ...strays].map(({ from, to }) => text.slice(from, to)));
  expect(shown).toEqual([["ppl 2 library X version '1'"], expected, ['define "E": "S"']]);
});
