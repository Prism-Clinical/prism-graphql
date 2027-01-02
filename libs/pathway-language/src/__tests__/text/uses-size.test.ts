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
