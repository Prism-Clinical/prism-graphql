import { partsOf } from '../../text/parts';
import { usesOf } from '../../text/uses';

/** B1.3: reading the whole plan again for each part would take many seconds here. It takes some hundredths of one. */
it('a plan of some thousand parts is not slow', () => {
  const COUNT = 3000;
  const text = `ppl 2\nlibrary X version '1'\n${Array.from({ length: COUNT }, (_, i) => `define "D${i}": "D${i + 1}" or "D0"\n`).join('')}`;
  const parts = partsOf(text, 'x.ppl').parts!;
  const start = performance.now();
  const uses = usesOf(parts);
  const took = performance.now() - start;
  expect(uses).toHaveLength(2 * COUNT);
  // The header is part 0, and nothing is named "D3000".
  expect(uses.slice(-2).map(({ from, to }) => [from, to])).toEqual([[COUNT, null], [COUNT, 1]]);
  expect(took).toBeLessThan(1000);
});

it.each([
  ['the part with the name, when there is one', 'define "D": "Fever"\ndefine "Fever": true\n', 2],
  ['nothing, when no part has the name', 'define "D": "Fever"\n', null],
])("a name that is also the library's means %s", (_what, body, to) => {
  // The header is given its library's name here, as card B1.2 will do.
  const parts = partsOf(`ppl 2\nlibrary Fever version '1'\n${body}`, 'x.ppl').parts!.map((part) => (part.kind === 'header' ? { ...part, name: 'Fever' } : part));
  expect(parts[0]).toMatchObject({ kind: 'header', name: 'Fever' });
  expect(usesOf(parts)).toMatchObject([{ from: 1, to, name: 'Fever' }]);
});

it('a part can use itself with another word than value after the dot', () => {
  const parts = partsOf(`ppl 2\nlibrary X version '1'\ndefine "D": "D".other\n`, 'x.ppl').parts!;
  expect(usesOf(parts)).toMatchObject([{ from: 1, to: 1, name: 'D' }]);
});
