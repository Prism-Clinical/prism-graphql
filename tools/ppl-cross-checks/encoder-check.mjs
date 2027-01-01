// Cross-check of the identity encoder against an independent CBOR library (plan card P4.1; R-ID-1). Nonclinical.
// Run: build the library (`npm run build --prefix libs/pathway-language`), then `npm ci` and `npm run check:encoder` here.
// It needs no CQL tool. 5,000 random values from a fixed seed must encode to the same bytes in both.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { encode } from 'cborg';

const require = createRequire(import.meta.url);
const { encodeId } = require(new URL('../../libs/pathway-language/dist/identity/encode.js', import.meta.url).pathname);
assert.equal(JSON.parse(readFileSync(new URL('node_modules/cborg/package.json', import.meta.url), 'utf8')).version, '7.0.1', 'the cross-check is pinned to cborg 7.0.1');

let seed = 20270101;
const next = () => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const below = (n) => Math.floor(next() * n);
// Characters of one, two, three and four UTF-8 bytes, so that key order is tested past plain letters.
const ALPHABET = ['a', 'b', 'z', 'A', '0', ' ', '"', '\\', '\u00e9', '\u00fc', '\u6c34', '\u20ac', '\u{10151}', '\u{1f600}'];
const LENGTHS = [0, 1, 2, 3, 5, 22, 23, 24, 25, 255, 256, 300];
const text = () => Array.from({ length: next() < 0.9 ? below(6) : LENGTHS[below(LENGTHS.length)] }, () => ALPHABET[below(ALPHABET.length)]).join('');
function value(depth) {
  const kind = below(depth > 3 ? 4 : 6);
  if (kind === 0) return null;
  if (kind === 1) return next() < 0.5;
  if (kind <= 3) return text();
  const size = next() < 0.95 ? below(5) : 20 + below(10);
  if (kind === 4) return Array.from({ length: size }, () => value(depth + 1));
  return Object.fromEntries(Array.from({ length: size }, () => [text(), value(depth + 1)]));
}

let maps = 0;
for (let i = 0; i < 5000; i += 1) {
  const v = value(0);
  if (v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length > 1) maps += 1;
  assert.equal(Buffer.from(encodeId(v)).toString('hex'), Buffer.from(encode(v)).toString('hex'), `value ${i}: ${JSON.stringify(v).slice(0, 200)}`);
}
// The sample must really exercise key order.
assert.ok(maps > 200, `only ${maps} of the values were maps with two or more keys`);
// Negative control: the two do differ when the encoder is given another value.
assert.notEqual(Buffer.from(encodeId(['ab', 'c'])).toString('hex'), Buffer.from(encode(['a', 'bc'])).toString('hex'));
console.log(`5000 values encode to the same bytes as cborg 7.0.1 (${maps} maps with two or more keys)`);
