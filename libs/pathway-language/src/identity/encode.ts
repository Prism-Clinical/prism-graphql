/**
 * EXPERIMENTAL, NONCLINICAL. The byte form of an identity (card P4.1, SPEC R-ID-1 to R-ID-3): deterministic CBOR
 * (RFC 8949, section 4.2.1) and its SHA-256.
 *
 * The digests of an evidence rule (P4.3, `src/identity.ts`), of a record or retraction (P4.4, `src/s1/payload.ts`) and
 * of questions, answers and snapshots (P4.5, `src/assessment.ts`) are made with this, and so
 * are those of snapshot statements and every comparison of two values (P4.6).
 */
import { createHash } from 'node:crypto';
import { quote } from '../quote';

/** What an identity may hold (R-ID-2): text, booleans, null, arrays and text-keyed maps. No numbers. */
export type IdValue = string | boolean | null | readonly IdValue[] | { readonly [key: string]: IdValue };

export class IdEncodingError extends Error {}

const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

/** The first byte of an item and its length, in the shortest form (RFC 8949, 4.2.1). */
function head(major: number, length: number): Buffer {
  const top = major << 5;
  if (length < 24) return Buffer.from([top | length]);
  if (length < 0x100) return Buffer.from([top | 24, length]);
  if (length < 0x10000) return Buffer.from([top | 25, length >> 8, length & 0xff]);
  // A Buffer cannot hold 2^32 bytes, so no length needs the eight-byte form.
  const out = Buffer.alloc(5);
  out[0] = top | 26;
  out.writeUInt32BE(length, 1);
  return out;
}

function text(value: string, path: string): Buffer {
  if (LONE_SURROGATE.test(value)) throw new IdEncodingError(`${path}: text with a lone surrogate is not valid Unicode and has no identity (R-ID-3).`);
  const bytes = Buffer.from(value, 'utf8');
  return Buffer.concat([head(3, bytes.length), bytes]);
}

function encode(value: unknown, path: string, inside: ReadonlySet<object>): Buffer {
  if (value === null) return Buffer.from([0xf6]);
  if (value === false) return Buffer.from([0xf4]);
  if (value === true) return Buffer.from([0xf5]);
  if (typeof value === 'string') return text(value, path);
  if (typeof value !== 'object') {
    throw new IdEncodingError(`${path}: ${value === undefined ? 'undefined' : `a ${typeof value}`} has no identity. Only text, booleans, null, lists and maps with text keys do (R-ID-2).`);
  }
  if (inside.has(value)) throw new IdEncodingError(`${path}: the value holds itself.`);
  const within = new Set(inside).add(value);
  if (Array.isArray(value)) {
    // A hole in a list reads as undefined and is refused like one.
    return Buffer.concat([head(4, value.length), ...Array.from(value, (item, i) => encode(item, `${path}[${i}]`, within))]);
  }
  const prototype = Object.getPrototypeOf(value) as unknown;
  if (prototype !== Object.prototype && prototype !== null) throw new IdEncodingError(`${path}: only a plain map has an identity, and this is another kind of object.`);
  if (Object.getOwnPropertySymbols(value).length > 0) throw new IdEncodingError(`${path}: a map's keys are text, and this one has a symbol key.`);
  const entries = Object.entries(value).map(([key, item]) => ({ key: text(key, `${path} key ${quote(key)}`), item: encode(item, `${path}.${key}`, within) }));
  // Keys in the order of their encoded bytes, so the order of writing never matters.
  entries.sort((a, b) => Buffer.compare(a.key, b.key));
  return Buffer.concat([head(5, entries.length), ...entries.flatMap(({ key, item }) => [key, item])]);
}

/** The one byte form of a value. Throws `IdEncodingError` on anything that has none. */
export function encodeId(value: IdValue): Uint8Array {
  return encode(value, 'value', new Set());
}

/** SHA-256 of the byte form, in lower-case hex. */
export function idHash(value: IdValue): string {
  return createHash('sha256').update(encodeId(value)).digest('hex');
}
