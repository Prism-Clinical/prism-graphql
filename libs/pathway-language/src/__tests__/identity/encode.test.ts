/**
 * EXPERIMENTAL, NONCLINICAL. Card P4.1: the deterministic CBOR encoder behind identities (R-ID-1 to R-ID-3).
 */
import { encodeId, IdEncodingError, idHash, type IdValue } from '../../identity/encode';

const hex = (value: IdValue) => Buffer.from(encodeId(value)).toString('hex');

describe('the examples of RFC 8949 Appendix A for these types', () => {
  it.each<[IdValue, string]>([
    [false, 'f4'],
    [true, 'f5'],
    [null, 'f6'],
    ['', '60'],
    ['a', '6161'],
    ['IETF', '6449455446'],
    ['"\\', '62225c'],
    ['\u00fc', '62c3bc'],
    ['\u6c34', '63e6b0b4'],
    ['\ud800\udd51', '64f0908591'],
    [[], '80'],
    [{}, 'a0'],
    [['a', { b: 'c' }], '826161a161626163'],
    [{ a: 'A', b: 'B', c: 'C', d: 'D', e: 'E' }, 'a56161614161626142616361436164614461656145'],
  ])('%j is %s', (value, bytes) => {
    expect(hex(value)).toBe(bytes);
  });
});

describe('one byte form for each value', () => {
  it('the order of keys does not matter, at any depth', () => {
    expect(hex({ b: 'B', a: { y: true, x: null } })).toBe(hex({ a: { x: null, y: true }, b: 'B' }));
    expect(idHash({ b: 'B', a: 'A' })).toBe(idHash({ a: 'A', b: 'B' }));
  });
  it('keys are in the order of their encoded bytes: shorter first, then byte by byte', () => {
    expect(hex({ aa: true, b: true, a: true, '': true })).toBe('a460f56161f56162f5626161f5');
    // "é" is two bytes, so it comes after every one-byte key, whatever its place in the alphabet.
    expect(hex({ '\u00e9': true, z: true })).toBe('a2617af562c3a9f5');
    // Bytes, not the alphabet: a capital comes before every small letter.
    expect(hex({ a: true, B: true })).toBe('a26142f56161f5');
  });
  it('where a text ends is part of it', () => {
    expect(hex(['ab', 'c'])).not.toBe(hex(['a', 'bc']));
    expect(idHash(['ab', 'c'])).not.toBe(idHash(['a', 'bc']));
    expect(hex('true')).not.toBe(hex(true));
    expect(hex([])).not.toBe(hex({}));
    expect(hex(null)).not.toBe(hex(''));
  });
  it.each([
    [23, '77'],
    [24, '7818'],
    [255, '78ff'],
    [256, '790100'],
    [65535, '79ffff'],
    [65536, '7a00010000'],
  ])('a text of %i bytes has the shortest length form', (length, start) => {
    const bytes = hex('a'.repeat(length));
    expect(bytes.startsWith(start)).toBe(true);
    expect(bytes).toHaveLength(start.length + 2 * length);
  });
  it.each([
    [23, '97'],
    [24, '9818'],
    [256, '990100'],
    [65536, '9a00010000'],
  ])('a list of %i items and a map of as many have the shortest length form', (length, start) => {
    expect(hex(new Array<IdValue>(length).fill(null)).startsWith(start)).toBe(true);
    const map = Object.fromEntries(Array.from({ length }, (_, i) => [String(i), null]));
    expect(hex(map).startsWith(`b${start.slice(1)}`)).toBe(true);
  });
  it('the length of a text counts bytes, not characters', () => {
    expect(hex('\u00e9'.repeat(12)).startsWith('7818')).toBe(true);
  });
  it('the hash is SHA-256 in lower-case hex', () => {
    // Worked out apart from this code: `printf '\x60' | sha256sum` and `printf '\xa1\x61\x61\xf5' | sha256sum`.
    expect(idHash('')).toBe('8d33f520a3c4cef80d2453aef81b612bfe1cb44c8b2025630ad38662763f13d3');
    expect(idHash({ a: true })).toBe('ea1b28eae6bb63207c17cc54cf7e77b4c5990ae5f32e35aa910b904b9f41d263');
  });
});

describe('what has no identity throws', () => {
  const refused = (value: unknown) => () => encodeId(value as IdValue);
  it.each([
    ['a number', 1],
    ['a number in a list', ['a', 0]],
    ['a number in a map', { a: { b: 1.5 } }],
    ['NaN', NaN],
    ['a big integer', 1n],
    ['undefined', undefined],
    ['undefined in a map', { a: undefined }],
    ['a hole in a list', new Array(1)],
    ['a lone high surrogate', 'a\ud800'],
    ['a lone low surrogate', '\udc00b'],
    ['a lone surrogate in a key', { '\ud800': true }],
    ['a function', () => true],
    ['a symbol', Symbol('a')],
    ['an object of a class', new (class Thing {})()],
    ['a Map', new Map([['a', 'b']])],
    ['a symbol key', { [Symbol('a')]: true }],
  ])('%s', (_what, value) => {
    expect(refused(value)).toThrow(IdEncodingError);
  });
  it('a value that holds itself', () => {
    const loop: { [key: string]: unknown } = {};
    loop['self'] = loop;
    expect(refused(loop)).toThrow('holds itself');
  });
  it('the message names the place', () => {
    expect(refused({ a: ['x', 2] })).toThrow('value.a[1]: a number has no identity');
  });
  it('the same value twice in one list is not a loop', () => {
    const shared = { a: 'b' };
    expect(hex([shared, shared])).toBe('82a161616162a161616162');
  });
});
