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

describe('found by review', () => {
  const HEAD = "ppl 2\nlibrary X version '1'\n";

  it.each([
    ['the code list', 'valueset "V": \'v\' cites "E"\nevidence "E" concept in "V"', { valueset: 1, open: null }],
    ['the open item', 'undecided "U": Boolean explains \'x\' cites "E"\nevidence "E": undecided "U"', { valueset: null, open: 1 }],
  ])('a use of the evidence by %s of the same fact is inside it', (_what, statements, expected) => {
    const facts = factsOf(partsOf(`${HEAD}${statements}\ndefine "D": "E".value`, 'x.ppl').parts!);
    expect(facts).toEqual([{ define: 3, evidence: 2, expansion: null, alsoUsedBy: [], ...expected }]);
  });

  it('an expansion with a mistake that can still be read is in the fact', () => {
    const text = `${HEAD}valueset "V": 'v'\nexpansion "V" covers "CS" codes none rationale 'a' rationale 'b'\nevidence "E" concept in "V"\ndefine "D": "E".value`;
    const parts = partsOf(text, 'x.ppl').parts!;
    expect(parts[2]!.diagnostics).not.toEqual([]);
    expect(factsOf(parts)[0]!.expansion).toBe(2);
  });

  it('keeps line 1, column 11 and line 11, column 1 apart', () => {
    const lines = ['define D: E.value', 'evidence E', ...Array<string>(7).fill(''), 'define F: true cites', 'C'];
    expect(factsOf(partsOf(lines.join('\n'), 'x.ppl').parts!)).toMatchObject([{ define: 0, evidence: 1 }]);
  });
});
