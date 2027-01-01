/**
 * TEMPORARY P5.8. The bridge from typed records (card P3.1) to what today's engine reads: plain JSON records.
 * It goes away when the stages read typed records themselves (cards P3.10 to P5.8).
 *
 * Absent becomes a missing member. Malformed becomes the JSON value of its kind, read back from its text, so
 * that today's engine judges it exactly as it judged the value that arrived. What today's engine cannot hold is
 * refused, never changed: a number that 64 bits do not hold exactly (card P4.4 gives records their new
 * identity), any date (card P3.10), and a record with two or more codes (card P3.11a).
 */
import { compareNumbers, readNumber } from '../number';
import type { EvaluationSnapshot } from '../bound';
import type { RawExecutionInput } from '../execute/raw';
import type { JsonValue } from '../s1/types';
import { builtKind, readStructure, type BuiltKind } from './build';
import type { EvaluationContext, EvidenceRecord, Field, Retraction, Snapshot, UnreadValue, Unrecognized } from './types';

/** Typed input that today's engine cannot be given. Never patient uncertainty. */
export class RecordBridgeError extends Error {}

const fail = (message: string): never => {
  throw new RecordBridgeError(message);
};

/** A number text as today's 64-bit number, only when that number is exactly the one written. Never rounded. */
function number(text: string, where: string): number {
  const read = readNumber(text);
  // ponytail: a number past the ceiling of the number module (1e21, say) is refused even where 64 bits hold it
  // exactly. Card P4.4 removes this bridge's need for 64 bits; add an exact check here only if a source sends one.
  const held = Number(text);
  const back = read.state === 'exact' ? readNumber(held.toFixed(8)) : null;
  if (read.state !== 'exact' || back === null || back.state !== 'exact' || compareNumbers(back.number, read.number) !== 0) {
    return fail(`${where} holds the number ${text.length > 40 ? `${text.slice(0, 40)}…` : text}, which today's engine cannot hold exactly in 64 bits. It is not rounded. Card P4.4 gives records an identity that does not need 64 bits.`);
  }
  return held;
}

/** The text of a structure, as the builder wrote it, back into a JSON value. */
function structure(text: string, where: string): JsonValue {
  const json = (value: UnreadValue): JsonValue => {
    if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
    if (Array.isArray(value)) return value.map(json);
    if ('number' in value) return number(value.number as string, where);
    // A null prototype, so that a member named `__proto__` is an ordinary member.
    const out: { [name: string]: JsonValue } = Object.create(null);
    for (const [name, member] of Object.entries((value as { members: { [name: string]: UnreadValue } }).members)) out[name] = json(member);
    return Object.keys(out).length === 0 ? {} : out;
  };
  const read = readStructure(text);
  return read === null ? fail(`${where} is malformed with kind 'structure', and its text cannot be read. Make the field with malformed(value).`) : json(read);
}

/** A field as today's JSON member, or undefined for a missing member. */
function plain(field: Field<unknown>, where: string): JsonValue | undefined {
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
      return number(field.text, where);
    case 'structure':
      return structure(field.text, where);
  }
}

/** A present value: text, a list of texts, or an object whose members are fields. */
function present(value: unknown, where: string): JsonValue {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map((item, index) => present(item, `${where}[${index}]`));
  return members(value as { readonly [name: string]: Field<unknown> }, where);
}

function members(fields: { readonly [name: string]: Field<unknown> }, where: string): { [name: string]: JsonValue } {
  const out: { [name: string]: JsonValue } = {};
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
function withUnrecognized(out: { [name: string]: JsonValue }, unrecognized: readonly Unrecognized[], where: string): JsonValue {
  for (const { name, text } of unrecognized) {
    if (Object.hasOwn(out, name)) fail(`${where} has the unrecognized field '${name}', which is a field of the record model or is given twice.`);
    Object.defineProperty(out, name, { value: text, enumerable: true });
  }
  return out;
}

const P3_10 = "Today's engine reads no date. Card P3.10 makes stage S1 read it; until then a value with a date cannot be run.";

function made<T>(value: T, kind: BuiltKind, where: string): T {
  if (builtKind(value) !== kind) fail(`${where} was not made by the builder in src/record/build.ts. A copy of a built value was not built.`);
  return value;
}

function record(given: EvidenceRecord, index: number): JsonValue {
  const { key, revision, concept, observed, recorded, storedAt, unrecognized, ...fields } = made(given, 'EvidenceRecord', `records[${index}]`);
  const where = `The record ${key.source}:${key.localId}:${revision}`;
  for (const [name, date] of Object.entries({ observed, recorded, storedAt })) if (date.state !== 'absent') fail(`${where} states '${name}'. ${P3_10}`);
  if (concept.state === 'present' && concept.value.length > 1) {
    fail(`${where} has ${concept.value.length} codes, and today's engine holds one. None is chosen. Card P3.11a makes the engine read every code.`);
  }
  const one: Field<unknown> = concept.state === 'present' ? { state: 'present', value: concept.value[0] } : concept;
  return withUnrecognized({ key: { ...key }, revision, ...members({ ...fields, concept: one }, where) }, unrecognized, where);
}

function retraction(given: Retraction, index: number): JsonValue {
  const { id, key, storedAt, unrecognized, ...fields } = made(given, 'Retraction', `retractions[${index}]`);
  const where = `The retraction ${key.source}:${id}`;
  if (storedAt.state !== 'absent') fail(`${where} states 'storedAt'. ${P3_10}`);
  return withUnrecognized({ id, key: { source: key.source, ...members({ localId: key.localId }, `${where}.key`) }, ...members(fields, where) }, unrecognized, where);
}

type Statement = { readonly id: string; readonly appliesTo: Field<string>; readonly unrecognized: readonly Unrecognized[] };

/** A statement of a snapshot. Today's `appliesTo` is an object that holds the snapshot's ID. */
function statement(given: Statement, kind: BuiltKind, where: string): JsonValue {
  const { id, appliesTo, unrecognized, ...fields } = made(given, kind, where);
  const applies: Field<unknown> = appliesTo.state === 'present' ? { state: 'present', value: { snapshot: appliesTo } } : appliesTo;
  return withUnrecognized({ id, ...members({ appliesTo: applies, ...(fields as { [name: string]: Field<unknown> }) }, `${where} (${id})`) }, unrecognized, `${where} (${id})`);
}

const list = <T>(given: readonly T[], name: string): readonly T[] => (Array.isArray(given) && Object.keys(given).length === given.length ? given : fail(`${name} must be a list.`));

/** What the typed entry points take, apart from the package. */
export type RecordInput = {
  readonly context: EvaluationContext;
  readonly records: readonly EvidenceRecord[];
  readonly retractions: readonly Retraction[];
  readonly snapshot: Snapshot;
};

/** Typed input as the input of the raw-record functions. Every value must have been made by the builder. */
export function rawInput(input: RecordInput): RawExecutionInput {
  const context = made(input.context, 'EvaluationContext', 'context');
  if (context.runDate !== undefined) fail(`The context states a run date. ${P3_10}`);
  if (context.episodeStarted !== undefined) fail(`The context states when the episode started. ${P3_10}`);
  const given = made(input.snapshot, 'Snapshot', 'snapshot');
  const snapshot: EvaluationSnapshot = {
    id: given.id,
    coverage: given.coverage.map((s, i) => statement(s, 'CoverageStatement', `snapshot.coverage[${i}]`)),
    failures: given.failures.map((s, i) => statement(s, 'AcquisitionFailure', `snapshot.failures[${i}]`)),
    rejectedItems: given.rejectedItems.map((s, i) => statement(s, 'RejectedItem', `snapshot.rejectedItems[${i}]`)),
  };
  return {
    subject: context.subject,
    revisions: list(input.records, 'records').map(record),
    retractions: list(input.retractions, 'retractions').map(retraction),
    contextEncounter: context.encounter,
    contextEpisode: context.episode,
    snapshot,
  };
}
