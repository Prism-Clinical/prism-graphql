import { partsOf } from '../../text/parts';
import { removalOf } from '../../text/removal';

/** B2.7, "Settled while the tests were written", and a plan near the size limit. */

const partsIn = (text: string) => partsOf(text, 'x.ppl').parts!;

describe('a first part that cannot be read', () => {
  it.each([
    ['a header', 'library X version and\ndefine "P": true\n'],
    ['a header after its first line', 'ppl 2\nlibrary X version and\ndefine "P": true\n'],
    ['a statement', 'define "B": and\ndefine "P": true\n'],
  ])('%s goes alone, and it cannot be told', (_what, text) => {
    const parts = partsIn(text);
    expect(parts.map(({ kind }) => kind)).toEqual([null, 'define']);
    expect(removalOf(parts, 0)).toEqual({ parts: [0], usedBy: [], certain: false });
    expect(removalOf(parts, 1)).toEqual({ parts: [1], usedBy: [], certain: false });
  });
});

it('an expansion that only covers a code list does not go with it', () => {
  // `covers` should name a code system. A name of the wrong kind is a use, and no mistake of the part.
  const text = `ppl 2
library X version '1'
definitions {
codesystem "C": 'c'
valueset "V": 'v'
valueset "W": 'w'
expansion "W" covers "V" codes { 'x' from "C" }
expansion "V" covers "C" codes { 'x' from "C" }
}
`;
  // 0 header, 1 C, 2 V, 3 W, 4 expansion W, 5 expansion V
  expect(removalOf(partsIn(text), 2)).toEqual({ parts: [2, 5], usedBy: [4], certain: true });
});

it('a plan near 128 KB is answered fast', () => {
  let text = "ppl 2\nlibrary X version '1'\ndefine \"P0\": true\n";
  let last = 0;
  while (text.length < 125_000) text += `define "P${++last}": "P${last - 1}" and "P0"\n`;
  const parts = partsIn(text);
  expect(parts.length).toBe(last + 2);
  const start = performance.now();
  // P0 is used by all the others.
  expect(removalOf(parts, 1)!.usedBy).toHaveLength(last);
  // It takes well under 0.1 s. The limit is wide, for a busy machine.
  expect(performance.now() - start).toBeLessThan(2000);
});

it('several lines without a name are not two parts with one name', () => {
  const parts = partsIn("ppl 2\nlibrary X version '1'\ncovers 'x.txt' lines 1 to 9\ncovers 'y.txt' lines 1 to 9\ndefine \"P\": true\n");
  expect(parts.map(({ kind }) => kind)).toEqual(['header', 'covers', 'covers', 'define']);
  expect(removalOf(parts, 3)).toEqual({ parts: [3], usedBy: [], certain: true });
});
