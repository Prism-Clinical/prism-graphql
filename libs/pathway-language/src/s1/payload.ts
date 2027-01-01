/**
 * EXPERIMENTAL, NONCLINICAL. Payload normalization per CANONICALIZATION.md, and the identity of a payload
 * (card P4.4, SPEC R-ID-1 to R-ID-5): `idHash` of its fields under a named scheme. This module selects payload
 * fields, normalizes the declared set field and rejects lone surrogates. The text that S1 retains of a payload is
 * written by `canonicalize` 2.1.0 (an RFC 8785 implementation), except that a number in it is exact.
 */
import canonicalizeJson from 'canonicalize';
import { idHash } from '../identity/encode';
import { compareNumbers, readNumber } from '../number';
import { builtKind, malformed, modelOf, readStructure, RecordBuildError, type BuiltKind } from '../record/build';
import type { OwnField } from '../record/models';
import type { AnyRecord, EvidenceRecord, Field, MalformedKind, PartialDate, Quantity, Reaction, RecordCode, RecordDate, Retraction, UnreadValue, Unrecognized } from '../record/types';
import type { JsonValue, KeyResolution, NodeRef, UndeclaredField } from './types';

type JsonObject = { readonly [key: string]: JsonValue };

/** R-ID-4: the digest schemes. Any change to what is hashed, its normalization or the hashing needs a new value. */
export const PAYLOAD_SCHEMES = { revision: 'ppl-record-payload/1', retraction: 'ppl-retraction-payload/1' } as const;

/** The one member of a number in a payload. No text that is kept holds half a surrogate pair, so no real member has this name. */
const NUMBER_MARK = '\ud800';
/** A number of a payload, as its text in the normal form of R-REC-2: exact, whatever its size. Plain data, so a copy of it is one too. */
type SentNumber = { readonly [NUMBER_MARK]: string };
/** Those made here. Only these pass `occurrenceProblem` and `jsonValueProblem`: a JSON value with a member of that name is still refused. */
const sentNumbers = new WeakSet<object>();
function sentNumber(text: string): SentNumber {
  const out = { [NUMBER_MARK]: text };
  sentNumbers.add(out);
  return out;
}
const isNumber = (v: unknown): v is SentNumber => v !== null && typeof v === 'object' && Object.hasOwn(v, NUMBER_MARK) && Object.keys(v).length === 1;
/** A payload value: JSON, in which a number may be exact. In a retained payload every number is. */
export type Held = null | boolean | number | string | readonly Held[] | Payload;
/** A record or retraction as S1 holds it, and as every later stage reads it. */
export type Payload = { readonly [key: string]: Held };
/**
 * Field name → declared nested names (`null`: scalar or opaque). A Map, not an object literal,
 * so lookups never see inherited properties such as `constructor` or `__proto__`.
 */
type Declaration = ReadonlyMap<string, readonly string[] | null>;
const declaration = (fields: Record<string, readonly string[] | null>): Declaration => new Map(Object.entries(fields));

/** Declared fields of demo-model@0.1 (CANONICALIZATION.md §2). */
const REVISION_FIELDS = declaration({
  key: ['source', 'localId'],
  revision: null,
  recordType: null,
  subject: null,
  supersedes: ['source', 'localId', 'revision'],
  episode: null,
  encounter: null,
  concept: ['system', 'code'],
  assertion: null,
  assertionKind: null,
  author: ['actor', 'permissions'],
  provenance: ['acquisition', 'sourceRecordRef'],
});
const RETRACTION_FIELDS = declaration({
  id: null,
  key: ['source', 'localId'],
  target: ['source', 'localId', 'revision'],
  author: ['actor', 'permissions'],
  provenance: ['acquisition', 'sourceRecordRef'],
});
const IDENTITY_AND_METADATA = {
  revision: ['key', 'revision', 'provenance'],
  retraction: ['id', 'provenance'],
} as const;

/**
 * RFC 8785 bytes of a JSON value, via the library. It calls `toJSON` only when it is a function,
 * which a JSON value never has, so a member named `toJSON` is an ordinary member.
 */
export function canonicalJson(v: JsonValue | readonly unknown[]): string {
  return canonicalizeJson(v) as string;
}

export class UnrepresentableError extends Error {}

export function isObject(v: Held | undefined): v is Payload;
export function isObject(v: unknown): v is JsonObject;
export function isObject(v: unknown): boolean {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && !isNumber(v);
}

const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

/**
 * Why `v` is not a plain JSON value, as `<path>: <reason>`, or null. Run before canonicalization:
 * RFC 8785 serialization silently skips or rewrites what JSON cannot hold (a sparse slot, an extra
 * array member, an accessor, a symbol key, `undefined`), so serializing is not validating.
 * `ancestors` is the current chain of containers (object → its path): a value that is its own
 * ancestor is a cycle. An object shared by separate branches is not on its own chain, so it passes.
 * Depth: the root value's own members and elements are level 1 (for a snapshot list, each
 * statement), and each nested array or object adds one. A container deeper than
 * MAX_JSON_DEPTH is rejected before any recursion past it, so very deep input cannot overflow.
 */
export const MAX_JSON_DEPTH = 32;

export function jsonValueProblem(v: unknown, path: string, ancestors: Map<object, string> = new Map()): string | null {
  if (v === null || typeof v === 'boolean') return null;
  if (typeof v === 'string') return LONE_SURROGATE.test(v) ? `${path}: lone surrogate` : null;
  if (typeof v === 'number') return Number.isFinite(v) ? null : `${path}: non-finite number`;
  if (typeof v !== 'object') return `${path}: ${typeof v} is not JSON`;
  if (sentNumbers.has(v)) return null;
  const back = ancestors.get(v);
  if (back !== undefined) return `${path}: cycle (refers back to ${back})`;
  // The chain holds this container's ancestors, so its size is this container's level.
  if (ancestors.size > MAX_JSON_DEPTH) return `${path}: nested more than ${MAX_JSON_DEPTH} levels deep`;
  ancestors.set(v, path);
  try {
    return containerProblem(v, path, ancestors);
  } finally {
    ancestors.delete(v);
  }
}

function containerProblem(v: object, path: string, ancestors: Map<object, string>): string | null {
  const keys = Reflect.ownKeys(v);
  if (keys.some((k) => typeof k !== 'string')) return `${path}: symbol key`;
  if (Array.isArray(v)) {
    if (Object.getPrototypeOf(v) !== Array.prototype) return `${path}: not a plain array`;
    // Index loop: every slot must be an own data element; no other member than `length`.
    if (keys.length !== v.length + 1) return `${path}: sparse array or extra array member`;
    for (let i = 0; i < v.length; i++) {
      const d = Object.getOwnPropertyDescriptor(v, i);
      if (!d || !('value' in d)) return `${path}[${i}]: missing or accessor element (sparse array)`;
      const p = jsonValueProblem(d.value, `${path}[${i}]`, ancestors);
      if (p) return p;
    }
    return null;
  }
  const proto = Object.getPrototypeOf(v);
  if (proto !== Object.prototype && proto !== null) return `${path}: not a plain object`;
  for (const k of keys as string[]) {
    const d = Object.getOwnPropertyDescriptor(v, k)!;
    if (!('value' in d) || !d.enumerable) return `${path}.${k}: accessor or non-enumerable member`;
    if (LONE_SURROGATE.test(k)) return `${path}: member name with a lone surrogate`;
    const p = jsonValueProblem(d.value, `${path}.${k}`, ancestors);
    if (p) return p;
  }
  return null;
}

/**
 * Why a whole S1 occurrence (identity, payload, provenance and undeclared fields, everything S1
 * canonicalizes or retains) is not representable, or null: a lone surrogate in a string or member
 * name, a non-finite number, a cycle on the current ancestor chain, or nesting deeper than
 * MAX_JSON_DEPTH with the occurrence itself as level 1. Shared acyclic objects pass. Nothing past
 * the limit is visited.
 */
export function occurrenceProblem(v: unknown, path: string, ancestors: Map<object, string> = new Map()): string | null {
  if (typeof v === 'string') return LONE_SURROGATE.test(v) ? `${path}: lone surrogate (RFC 8785)` : null;
  if (typeof v === 'number') return Number.isFinite(v) ? null : `${path}: non-finite number (RFC 8785)`;
  if (v === null || typeof v !== 'object' || sentNumbers.has(v)) return null;
  const back = ancestors.get(v);
  if (back !== undefined) return `${path}: cycle (refers back to ${back})`;
  if (ancestors.size >= MAX_JSON_DEPTH) return `${path}: nested more than ${MAX_JSON_DEPTH} levels deep`;
  ancestors.set(v, path);
  try {
    for (const [k, x] of Object.entries(v)) {
      if (LONE_SURROGATE.test(k)) return `${path}: member name with a lone surrogate (RFC 8785)`;
      const p = occurrenceProblem(x, Array.isArray(v) ? `${path}[${k}]` : `${path}.${k}`, ancestors);
      if (p) return p;
    }
    return null;
  } finally {
    ancestors.delete(v);
  }
}

const notInJson = (v: unknown): boolean => v === undefined || typeof v === 'symbol';

/**
 * The value as the record builder takes one that it could not read: numbers and objects are marked, so no two values
 * share a form, and a number is its text in the normal form of R-REC-2. Every digest of a value is made of this.
 * What JSON does not hold (`undefined`, a symbol, a hole in a list) is as JSON writes it: no member, or null. Only a
 * record's provenance can still have one here; everything else is checked, or read back from its text, before.
 */
export function unread(v: Held): UnreadValue {
  if (isNumber(v)) return { number: v[NUMBER_MARK] };
  if (typeof v === 'number') return { number: numberText(String(v)) };
  if (notInJson(v)) return null;
  if (Array.isArray(v)) return Array.from(v, unread);
  return isObject(v) ? { members: Object.fromEntries(Object.entries(v).filter(([, x]) => !notInJson(x)).map(([k, x]) => [k, unread(x)])) } : (v as UnreadValue);
}

/** The value as results show it. A number that 64 bits do not hold exactly is shown as its text, never rounded. */
export function shown(v: Held): JsonValue {
  if (isNumber(v)) return in64Bits(v[NUMBER_MARK]) ?? v[NUMBER_MARK];
  if (Array.isArray(v)) return v.map(shown);
  // What is not plain data was given in this process, and is shown as it was given.
  const plainData = isObject(v) && [Object.prototype, null].includes(Object.getPrototypeOf(v));
  return plainData ? Object.fromEntries(Object.entries(v as Payload).map(([k, x]) => [k, shown(x)])) : (v as JsonValue);
}

/** The identity of a value, for comparing two of them: `idHash` of its form in `unread` (card P4.6). */
export const valueKey = (v: Held): string => idHash(unread(v));

/**
 * The text S1 retains of a payload: its RFC 8785 form, with each number bare and exact. Results whose own fields are
 * equal are ordered by it too, so that their order did not change with card P4.6. It is no identity: that is `valueKey`.
 */
export const payloadText = (payload: Held): string => canonicalJson(notInJson(payload) ? null : (payload as JsonValue)).replace(/\{"\\ud800":"([^"]*)"\}/g, '$1');
/** A number's normal form (R-REC-2), from any way of writing it. */
const numberText = (written: string): string => (malformed({ number: written }) as Extract<Field<never>, { state: 'malformed' }>).text;
/** The payload of such a text, with every number in its normal form. `JSON.parse` alone would round its numbers. */
const readPayload = (written: string): Payload =>
  JSON.parse(
    written.replace(/"[^"\\]*(?:\\.[^"\\]*)*"|-?[0-9][0-9.e+-]*/g, (token) =>
      token.startsWith('"') ? token : `{"\\ud800":"${numberText(token)}"}`,
    ),
  ) as Payload;

export interface PayloadIdentity {
  /** `payloadText` of the payload. */
  readonly canonical: string;
  /** `idHash` of the payload under its scheme in `PAYLOAD_SCHEMES`. */
  readonly digest: string;
  readonly payload: Payload;
  readonly undeclaredPaths: readonly string[];
  /** Undeclared fields, kept verbatim (CANONICALIZATION.md §2), sorted by path. */
  readonly undeclaredFields: readonly UndeclaredField[];
}

/**
 * CANONICALIZATION.md §§1–7 for one occurrence. Never mutates its input. `path` names the
 * occurrence in UnrepresentableError messages.
 */
export function payloadIdentity(occurrence: Payload, kind: 'revision' | 'retraction', path: string = kind, observed?: Held, own: readonly string[] = []): PayloadIdentity {
  // Before anything is read, selected or retained: the whole occurrence, not only digest fields.
  const problem = occurrenceProblem(occurrence, path);
  if (problem) throw new UnrepresentableError(problem);
  const decl = kind === 'revision' ? REVISION_FIELDS : RETRACTION_FIELDS;
  const undeclared: UndeclaredField[] = [];
  // Only declared names are ever assigned below, so `payload` and `kept` never receive
  // `__proto__` or another name with special meaning on a plain object.
  const payload: Record<string, Held> = {};
  for (const [field, value] of Object.entries(occurrence)) {
    // A typed record's own fields are declared by its type (card P3.11b), and are in its identity whole.
    const nested = own.includes(field) ? null : decl.get(field);
    if (nested === undefined) {
      undeclared.push({ path: field, value: shown(value) });
      continue;
    }
    let v: Held = value;
    if (nested && isObject(value)) {
      const kept: Record<string, Held> = {};
      for (const [sub, subValue] of Object.entries(value)) {
        if (nested.includes(sub)) kept[sub] = subValue;
        else undeclared.push({ path: `${field}.${sub}`, value: shown(subValue) });
      }
      v = kept;
    }
    if ((IDENTITY_AND_METADATA[kind] as readonly string[]).includes(field)) continue;
    payload[field] = v;
  }
  const author = payload['author'];
  if (isObject(author)) {
    const perms = author['permissions'];
    if (Array.isArray(perms) && perms.every((p): p is string => typeof p === 'string')) {
      // Set-valued field: dedupe, then sort by UTF-16 code units (CANONICALIZATION.md §5).
      payload['author'] = { ...author, permissions: [...new Set(perms)].sort() };
    }
  }
  // A typed record's clinical date (card P3.10). Absent, the input is exactly what it was before dates.
  if (observed !== undefined) payload['observed'] = observed;
  // Read back from its text, a JSON record's 64-bit numbers are the decimal numbers they print as, and `undefined` is not there.
  const retained = readPayload(payloadText(payload));
  const undeclaredFields = undeclared.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return {
    canonical: payloadText(retained),
    digest: idHash({ scheme: PAYLOAD_SCHEMES[kind], payload: Object.fromEntries(Object.entries(retained).map(([name, v]) => [name, unread(v)])) }),
    payload: retained,
    undeclaredPaths: undeclaredFields.map((u) => u.path),
    undeclaredFields,
  };
}

/**
 * The payload S1 retained for one possible-current node: its variant's text, read back.
 * Later stages read node payloads only through this, never from input rows or positions. Returns
 * null when the node names no unique variant (a node without a digest needs exactly one).
 */
export function retainedPayload(k: KeyResolution, node: NodeRef): Payload | null {
  const rev = k.revisions.find(
    (r) => r.ref.source === node.revision.source && r.ref.localId === node.revision.localId && r.ref.revision === node.revision.revision,
  );
  const variants = node.digest === undefined ? rev?.variants : rev?.variants.filter((v) => v.digest === node.digest);
  return variants?.length === 1 ? readPayload((variants[0] as { canonicalPayload: string }).canonicalPayload) : null;
}

// ---------- Typed records (card P3.10): the old digest input, built here from the typed record.

/** Typed input that today's engine cannot be given. Never patient uncertainty. */
export class RecordBridgeError extends Error {}

const fail = (message: string): never => {
  throw new RecordBridgeError(message);
};

/** The 64-bit number that is exactly the one written, or null. Never rounded. */
function in64Bits(text: string): number | null {
  const read = readNumber(text);
  // ponytail: a number past the ceiling of the number module (1e21, say) has none here, even where 64 bits hold it
  // exactly. Add an exact check here only if a source sends one.
  const held = Number(text);
  const back = read.state === 'exact' ? readNumber(held.toFixed(8)) : null;
  return read.state === 'exact' && back !== null && back.state === 'exact' && compareNumbers(back.number, read.number) === 0 ? held : null;
}

/** The text of a structure, as the builder wrote it, back into a JSON value. */
function structure(text: string, where: string): Held {
  const json = (value: UnreadValue): Held => {
    if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(json);
    if ('number' in value) return sentNumber(value.number as string);
    // A null prototype, so that a member named `__proto__` is an ordinary member.
    const out: { [name: string]: Held } = Object.create(null);
    for (const [name, member] of Object.entries((value as { members: { [name: string]: UnreadValue } }).members)) out[name] = json(member);
    return Object.keys(out).length === 0 ? {} : out;
  };
  const read = readStructure(text);
  return read === null ? fail(`${where} is malformed with kind 'structure', and its text cannot be read. Make the field with malformed(value).`) : json(read);
}

/** A field as today's JSON member, or undefined for a missing member. */
function plain(field: Field<unknown>, where: string): Held | undefined {
  if (field.state === 'absent') return undefined;
  if (field.state === 'present') return present(field.value, where);
  switch (field.kind) {
    case 'null':
      return null;
    case 'boolean':
      return field.text === 'true';
    case 'text':
      return field.text;
    case 'number':
      return sentNumber(field.text);
    case 'structure':
      return structure(field.text, where);
  }
}

/** A present value: text, a list of texts, or an object whose members are fields. */
function present(value: unknown, where: string): Held {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map((item, index) => present(item, `${where}[${index}]`));
  return members(value as { readonly [name: string]: Field<unknown> }, where);
}

function members(fields: { readonly [name: string]: Field<unknown> }, where: string): { [name: string]: Held } {
  const out: { [name: string]: Held } = {};
  for (const [name, field] of Object.entries(fields)) {
    const value = plain(field, `${where}.${name}`);
    if (value !== undefined) out[name] = value;
  }
  return out;
}

/**
 * Fields the record model does not know, passed on under their names so that today's engine still reports
 * them. No kind was kept, so each arrives as its text. That is enough: an unknown field of a record is in no
 * identity, and the text of one in a statement is still in the statement's.
 */
export function withUnrecognized(out: { [name: string]: Held }, unrecognized: readonly Unrecognized[], where: string): Payload {
  for (const { name, text } of unrecognized) {
    if (Object.hasOwn(out, name)) fail(`${where} has the unrecognized field '${name}', which is a field of the record model or is given twice.`);
    Object.defineProperty(out, name, { value: text, enumerable: true });
  }
  return out;
}

export function made<T>(value: T, kind: BuiltKind, where: string): T {
  if (builtKind(value) !== kind) fail(`${where} was not made by the builder in src/record/build.ts. A copy of a built value was not built.`);
  return value;
}

/**
 * The clinical date as it goes into a record's digest input. A partial date and a date without a time are their
 * own text; a date with a time is its date, UTC time and zone; a malformed one is wrapped, so that it is never
 * taken for a date that was read.
 */
function observedInput(observed: EvidenceRecord['observed'], where: string): Held | undefined {
  if (observed.state === 'absent') return undefined;
  if (observed.state === 'malformed') return { malformed: plain(observed, `${where}.observed`) as Held };
  return dateInput(observed.value);
}
const dateInput = (date: RecordDate | PartialDate): Held => (typeof date === 'string' ? date : date.time === null ? date.date : { date: date.date, utc: date.time.utc, zone: date.time.zone });

/**
 * A type's own field as it goes into a record's digest input, under its own name (card P3.11b). A word or a
 * text is itself, as `assertion` always was. Of the other kinds, a malformed one is wrapped, so that it is
 * never taken for a value that was read. A quantity is its exact number text and unit: `places` is for display
 * and in no identity. In a list each place says whether it is present, absent or malformed.
 */
function ownInput(field: Field<unknown>, own: OwnField, where: string): Held | undefined {
  if (field.state === 'absent') return undefined;
  if (own.is === 'choice' || own.is === 'text') return plain(field, where);
  if (field.state === 'malformed') return { malformed: plain(field, where) as Held };
  const value = field.value;
  const place = (item: Field<unknown>, at: string, read: (value: unknown) => Held): Held =>
    item.state === 'absent' ? { absent: true } : item.state === 'malformed' ? { malformed: plain(item, at) as Held } : { present: read(item.value) };
  switch (own.is) {
    case 'quantity':
      return { value: (value as Quantity).value, unit: (value as Quantity).unit };
    case 'date':
      return dateInput(value as RecordDate | PartialDate);
    case 'codes':
      return present(value, where);
    case 'choices':
      return (value as readonly Field<unknown>[]).map((item, index) => place(item, `${where}[${index}]`, (word) => word as string));
    case 'reactions':
      return (value as readonly Field<unknown>[]).map((item, index) =>
        place(item, `${where}[${index}]`, (reaction) => {
          const { codes, text } = reaction as Reaction;
          const out: { [name: string]: Held } = {};
          const readCodes = ownInput(codes, { is: 'codes' }, `${where}[${index}].codes`);
          const readText = ownInput(text, { is: 'text' }, `${where}[${index}].text`);
          if (readCodes !== undefined) out['codes'] = readCodes;
          if (readText !== undefined) out['text'] = readText;
          return out;
        }),
      );
  }
}

/**
 * A list of one is exactly the `concept` object of a record with one code, so its digest is what it was.
 * Two or more are the list, in the order sent (card P3.11a). None is chosen and none is sorted.
 */
const oneCode = (concept: Field<readonly RecordCode[]>): Field<unknown> =>
  concept.state === 'present' && concept.value.length === 1 ? { state: 'present', value: concept.value[0] } : concept;

/** The codes of a typed record as stage S2 will read them, before the record is in the engine (card P3.11d). */
export function codesOf(concept: Field<readonly RecordCode[]>): Read<readonly ReadCode[]> {
  const value = plain(oneCode(concept), 'concept');
  return readCodes(value === undefined ? {} : { concept: value });
}

/**
 * What S1 reads of a typed record: the old digest input (exactly the JSON record that arrived before records
 * were typed, but that its numbers are exact), and `observed` for the digest when it is not absent.
 */
export function oldRecord(given: AnyRecord): { readonly old: Payload; readonly observed: Held | undefined; readonly own: readonly string[] } {
  const { key, revision, observed, recorded: _recorded, storedAt: _storedAt, unrecognized, ...fields } = given as EvidenceRecord;
  const { concept } = given;
  const where = `The record ${key.source}:${key.localId}:${revision}`;
  // The record's own fields, by the row the builder read them by.
  const own = modelOf(given.recordType.state === 'present' ? given.recordType.value : null).fields;
  const one = oneCode(concept);
  // `concept` keeps its place among the members, so the old form of a record reads in the order it was stated.
  const stated: { [name: string]: Held } = {};
  for (const [name, field] of Object.entries({ ...fields, concept: one } as { [name: string]: Field<unknown> })) {
    const value = Object.hasOwn(own, name) ? ownInput(field, own[name]!, `${where}.${name}`) : plain(field, `${where}.${name}`);
    if (value !== undefined) stated[name] = value;
  }
  const old = withUnrecognized({ key: { ...key }, revision, ...stated }, unrecognized, where);
  const taken = unrecognized.find(({ name }) => Object.hasOwn(own, name));
  if (taken !== undefined) fail(`${where} has the unrecognized field '${taken.name}', which is a field of its record type.`);
  return { old, observed: observedInput(observed, where), own: Object.keys(own) };
}

/** The old digest input of a typed retraction. */
export function oldRetraction(given: Retraction): Payload {
  const { id, key, storedAt: _storedAt, unrecognized, ...fields } = given;
  const where = `The retraction ${key.source}:${id}`;
  return withUnrecognized({ id, key: { source: key.source, ...members({ localId: key.localId }, `${where}.key`) }, ...members(fields, where) }, unrecognized, where);
}

/**
 * A value kept as it was received, because no typed form holds it: provenance, or a member that could not be read.
 * TEMPORARY P5.8: results show it as received until the result types are rebuilt.
 */
export type Received = JsonValue;
/** A snapshot statement in the old JSON form, as results show it. Its digest is made of `oldStatement`, whose numbers are exact. */
export type ReceivedStatement = JsonObject;

type Statement = { readonly id: string; readonly appliesTo: Field<string>; readonly unrecognized: readonly Unrecognized[] };

/**
 * The old JSON form of a typed statement (card P3.13), which its digest is made of. Its numbers are exact (card P4.6). Today's
 * `appliesTo` is an object that holds the snapshot's ID. Absent becomes a missing member; malformed becomes the
 * JSON value of its kind, read back from its text.
 */
export function oldStatement(given: Statement): Payload {
  const { id, appliesTo, unrecognized, ...fields } = given;
  const where = `The statement ${id}`;
  const applies: Field<unknown> = appliesTo.state === 'present' ? { state: 'present', value: { snapshot: appliesTo } } : appliesTo;
  return withUnrecognized({ id, ...members({ appliesTo: applies, ...(fields as { [name: string]: Field<unknown> }) }, where) }, unrecognized, where);
}

// ---------- The content of a snapshot (card P3.15)

export const TYPED_CONTENT_SCHEME = 'ppl-typed-content/0';

/** A stated stored-at time as it goes into snapshot content. A malformed one is wrapped, as `observed` is. */
const storedInput = (storedAt: Field<string>, where: string): JsonValue | undefined =>
  storedAt.state === 'absent' ? undefined : storedAt.state === 'malformed' ? { malformed: plain(storedAt, `${where}.storedAt`) as JsonValue } : storedAt.value;

/** `old` itself when no date is stated; otherwise `old` beside each stated date, under the date's own name. */
function dated(old: JsonObject, dates: { readonly [name: string]: JsonValue | undefined }): JsonObject {
  const stated = Object.entries(dates).filter(([, value]) => value !== undefined) as [string, JsonValue][];
  return stated.length === 0 ? old : { scheme: TYPED_CONTENT_SCHEME, content: old, ...Object.fromEntries(stated) };
}

/**
 * What a typed value is in the content digest of a snapshot (card P3.15). This is the one place that says so.
 *
 * A snapshot is a saved copy of what a care plan saw, and nothing in it is dropped (B2b-P7). So the content of a
 * record is its old digest input and each of its three dates that is stated: `observed`, `recorded` and
 * `storedAt`, each under its own name, so that no date is taken for another. A retraction has its stored-at
 * time. A value with no date stated is exactly its old form, so its content is what it was before dates.
 *
 * This is not the identity of a record: that uses the observed date alone (card P3.10), so the same record
 * with another stored-at time is still the same record in a new snapshot. It does mean that a snapshot sent
 * again under its ID with another date is other content, and is refused. A service saves the dates with the
 * snapshot and sends them back as saved; a re-import or a migration makes a new snapshot.
 *
 * A value that is not typed is its own content, as it always was (TEMPORARY P5.8).
 */
export function snapshotContent(given: unknown): JsonValue {
  const kind = builtKind(given);
  if (kind === 'EvidenceRecord') {
    const record = given as EvidenceRecord;
    const where = `The record ${record.key.source}:${record.key.localId}:${record.revision}`;
    const { old, observed } = oldRecord(record);
    return dated(old, { observed, recorded: observedInput(record.recorded, where), storedAt: storedInput(record.storedAt, where) });
  }
  if (kind === 'Retraction') {
    const retraction = given as Retraction;
    return dated(oldRetraction(retraction), { storedAt: storedInput(retraction.storedAt, `The retraction ${retraction.key.source}:${retraction.id}`) });
  }
  if (kind === 'CoverageStatement' || kind === 'AcquisitionFailure' || kind === 'RejectedItem') return oldStatement(given as Parameters<typeof oldStatement>[0]) as JsonValue;
  return given as JsonValue;
}

/** The old form of a value of snapshot content, without its dates: what the assessment checks read of a record. */
export function contentRecord(content: JsonValue): JsonValue {
  return isObject(content) && content['scheme'] === TYPED_CONTENT_SCHEME && isObject(content['content']) ? content['content'] : content;
}

/**
 * A value with every typed item in it replaced by its old form, without its dates. What the JSON trial runner
 * writes to its files and what tests compare (TEMPORARY P5.8). Never a digest input: that is `snapshotContent`.
 */
export function oldForm(v: unknown): unknown {
  if (builtKind(v) !== null) return shown(contentRecord(snapshotContent(v)));
  if (Array.isArray(v)) return v.map(oldForm);
  if (v !== null && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, oldForm(x)]));
  return v;
}

// ---------- What the later stages read of a retained record (card P3.11): a field in its three states.

/** A field of a retained record as a stage reads it: what it holds, that it is not there, or that it cannot be read. */
export type Read<T> = { readonly state: 'present'; readonly value: T } | { readonly state: 'absent' } | { readonly state: 'malformed' };

/** A text field. Any text is present, the empty text included: what counts as a usable value is the reading rule's to say. */
export function readText(record: Payload, name: string): Read<string> {
  if (!Object.hasOwn(record, name)) return { state: 'absent' };
  const value = record[name];
  return typeof value === 'string' ? { state: 'present', value } : { state: 'malformed' };
}

/** One code of a record: its system and its code, each in its three states. */
export type ReadCode = { readonly system: Read<string>; readonly code: Read<string> };

/**
 * The record's codes, in the order sent (card P3.11a). One code is kept as one object, as it always was; two or
 * more are kept as a list of objects. Anything else, a list of fewer than two included, is malformed.
 */
export function readCodes(record: Payload): Read<readonly ReadCode[]> {
  if (!Object.hasOwn(record, 'concept')) return { state: 'absent' };
  const concept = record['concept'] as Held;
  const one = (code: Payload): ReadCode => ({ system: readText(code, 'system'), code: readText(code, 'code') });
  if (isObject(concept)) return { state: 'present', value: [one(concept)] };
  return Array.isArray(concept) && concept.length > 1 && concept.every(isObject) ? { state: 'present', value: concept.map(one) } : { state: 'malformed' };
}

/** A choice field as stage S5 reads it (card P3.12): one of the allowed codes, nothing, or a value that is not one, with its kind and text. */
export type ReadChoice =
  | { readonly status: 'Present'; readonly value: string }
  | { readonly status: 'Absent' }
  | { readonly status: 'Malformed'; readonly kind: MalformedKind; readonly text: string };

/**
 * A choice field of a retained record. A value that is not exactly an allowed code (null, another type, an
 * undeclared or differently cased text) is malformed: its true value is unknown. Its kind and text are the
 * ones the record builder writes (R-REC-2), so a typed record's malformed field comes back as it was stated.
 */
export function readChoice(record: Payload, name: string, allowed: readonly string[]): ReadChoice {
  if (!Object.hasOwn(record, name)) return { status: 'Absent' };
  const value = record[name] as Held;
  if (typeof value === 'string' && allowed.includes(value)) return { status: 'Present', value };
  const written = malformed(unread(value)) as Extract<Field<never>, { state: 'malformed' }>;
  return { status: 'Malformed', kind: written.kind, text: written.text };
}
