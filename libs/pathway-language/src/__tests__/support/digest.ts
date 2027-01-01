/**
 * EXPERIMENTAL, NONCLINICAL. The digests of questions, answers and snapshots (card P4.5), made for the tests without the
 * library's own encoder: SHA-256 of deterministic CBOR (RFC 8949, 4.2.1). In a value, an object is `{members: …}`
 * and a number is `{number: its text}`.
 */
import { createHash } from 'node:crypto';

/** An item's first bytes, for lengths below 65,536. */
const head = (major: number, n: number): number[] => (n < 24 ? [major * 32 + n] : n < 256 ? [major * 32 + 24, n] : [major * 32 + 25, Math.floor(n / 256), n % 256]);
const bytes = (v: unknown): Buffer => {
  if (v === null || typeof v === 'boolean') return Buffer.from([v === null ? 0xf6 : v ? 0xf5 : 0xf4]);
  if (typeof v === 'string') return Buffer.concat([Buffer.from(head(3, Buffer.byteLength(v))), Buffer.from(v)]);
  if (Array.isArray(v)) return Buffer.concat([Buffer.from(head(4, v.length)), ...v.map(bytes)]);
  const pairs = Object.entries(v as object).map(([k, x]) => [bytes(k), bytes(x)] as const).sort(([a], [b]) => Buffer.compare(a, b));
  return Buffer.concat([Buffer.from(head(5, pairs.length)), ...pairs.flat()]);
};
/** Only whole numbers below 1e21 are written here, whose text needs no normal form. */
const marked = (v: unknown): unknown =>
  typeof v === 'number' ? { number: String(v) } : Array.isArray(v) ? v.map(marked) : v !== null && typeof v === 'object' ? { members: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, marked(x)])) } : v;

/** The digest of `values` under `scheme`. */
export const sha = ({ scheme, ...values }: { scheme: string; [name: string]: unknown }): string =>
  createHash('sha256').update(bytes({ scheme, ...Object.fromEntries(Object.entries(values).map(([k, v]) => [k, marked(v)])) })).digest('hex');
