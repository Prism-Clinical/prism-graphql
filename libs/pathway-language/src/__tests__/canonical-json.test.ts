/**
 * EXPERIMENTAL, NONCLINICAL. The text that S1 retains of a payload, checked against RFC 8785
 * itself (Appendix B number vectors, §3.2.3 sample) and against member names that have a
 * special meaning in JavaScript. Expected strings are copied from RFC 8785, not from our output.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { payloadText, type Held } from '../s1/payload';

// RFC 8785 Appendix B: IEEE 754 bit pattern → serialization.
const APPENDIX_B: [string, string][] = [
  ['0000000000000000', '0'], ['8000000000000000', '0'], ['0000000000000001', '5e-324'],
  ['8000000000000001', '-5e-324'], ['7fefffffffffffff', '1.7976931348623157e+308'],
  ['ffefffffffffffff', '-1.7976931348623157e+308'], ['4340000000000000', '9007199254740992'],
  ['c340000000000000', '-9007199254740992'], ['4430000000000000', '295147905179352830000'],
  ['44b52d02c7e14af5', '9.999999999999997e+22'], ['44b52d02c7e14af6', '1e+23'],
  ['44b52d02c7e14af7', '1.0000000000000001e+23'], ['444b1ae4d6e2ef4e', '999999999999999700000'],
  ['444b1ae4d6e2ef4f', '999999999999999900000'], ['444b1ae4d6e2ef50', '1e+21'],
  ['3eb0c6f7a0b5ed8c', '9.999999999999997e-7'], ['3eb0c6f7a0b5ed8d', '0.000001'],
  ['41b3de4355555553', '333333333.3333332'], ['41b3de4355555554', '333333333.33333325'],
  ['41b3de4355555555', '333333333.3333333'], ['41b3de4355555556', '333333333.3333334'],
  ['41b3de4355555557', '333333333.33333343'], ['becbf647612f3696', '-0.0000033333333333333333'],
  ['43143ff3c1cb0959', '1424953923781206.2'],
];

describe('payloadText (the form of RFC 8785)', () => {
  it.each(APPENDIX_B)('Appendix B %s → %s', (bits, expected) => {
    expect(payloadText(Buffer.from(bits, 'hex').readDoubleBE(0))).toBe(expected);
  });

  it('§3.2.3 sample', () => {
    const input = JSON.parse(
      '{"numbers":[333333333.33333329,1E30,4.50,2e-3,0.000000000000000000000000001],' +
        '"string":"\\u20ac$\\u000F\\u000aA\'\\u0042\\u0022\\u005c\\\\\\"\\/","literals":[null,true,false]}',
    ) as Held;
    expect(payloadText(input)).toBe(
      '{"literals":[null,true,false],"numbers":[333333333.3333333,1e+30,4.5,0.002,1e-27],"string":"€$\\u000f\\nA\'B\\"\\\\\\\\\\"/"}',
    );
  });

  it.each(['toJSON', '__proto__', 'constructor'])('a member named %s is ordinary: member order never changes the bytes', (name) => {
    const a = JSON.parse(`{${JSON.stringify(name)}:{"y":1,"x":2},"b":1,"a":2}`) as Held;
    const b = JSON.parse(`{"a":2,"b":1,${JSON.stringify(name)}:{"x":2,"y":1}}`) as Held;
    const expected = [`"a":2`, `"b":1`, `${JSON.stringify(name)}:{"x":2,"y":1}`]
      .sort((p, q) => (p < q ? -1 : 1))
      .join(',');
    expect(payloadText(a)).toBe(`{${expected}}`);
    expect(payloadText(b)).toBe(`{${expected}}`);
  });

  it('members stand in UTF-16 order, as the sorting example of RFC 8785 §3.2.3 does, and control characters use the short escapes', () => {
    // In code-point order the emoji would stand last, after U+FB33.
    const names = { '\u20ac': 1, '\r': 2, '\ufb33': 3, '1': 4, '\ud83d\ude00': 5, '\u0080': 6, '\u00f6': 7 };
    expect(payloadText(names)).toBe('{"\\r":2,"1":4,"\u0080":6,"\u00f6":7,"\u20ac":1,"\ud83d\ude00":5,"\ufb33":3}');
    expect(payloadText('\b\t\n\f\r\u0001\u001f\u007f"\\/')).toBe('"\\b\\t\\n\\f\\r\\u0001\\u001f\u007f\\"\\\\/"');
  });
});

it('RFC 8785 text is written only for the text S1 retains and to order results, and only `idHash` hashes (card P4.6, R-ID-1)', () => {
  const src = join(__dirname, '..');
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts') && !f.includes('__tests__'));
  const code = (f: string) => readFileSync(join(src, f), 'utf8').replace(/\/\*[^]*?\*\/|\/\/.*/g, '');
  const naming = (word: RegExp) => files.filter((f) => word.test(code(f))).sort();
  // `payloadText` writes that text, and orders results whose own fields are equal. It is never hashed.
  expect(naming(/payloadText/)).toEqual(['s1/payload.ts', 's1/resolve.ts', 's6/causes.ts', 's6/gaps.ts']);
  expect(naming(/canonicalJson|jsonValueProblem/)).toEqual([]); // the other removed names are refused by no-json.test.ts
  // `text/citations.ts` hashes no identity: it checks the SHA-256 of a cited document's own text, as the author wrote it (R-FIX-7).
  expect(naming(/createHash/)).toEqual(['identity/encode.ts', 'text/citations.ts']);
});
