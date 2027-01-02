import { factsOf } from '../../text/facts';
import { partsOf } from '../../text/parts';

/** B1.4: for one `by`, `alsoUsedBy` stands in the order of `part`. facts.test.ts leaves this order open. */
it.each([
  // 0 header, then the parts in the order of the text. F names the code list first and then the evidence.
  ['code list first', ['valueset "V": \'v\'', 'evidence "E" concept in "V"'], [1, 2]],
  ['evidence first', ['evidence "E" concept in "V"', 'valueset "V": \'v\''], [1, 2]],
])('a part that names two parts of the fact, %s', (_what, statements, used) => {
  const text = ["ppl 2\nlibrary X version '1'", ...statements, 'define "D": "E".value', 'evidence "F" concept in "V" not within 1 week after "E"'].join('\n');
  expect(factsOf(partsOf(text, 'x.ppl').parts!)[0]!.alsoUsedBy).toEqual(used.map((part) => ({ part, by: 4 })));
});
