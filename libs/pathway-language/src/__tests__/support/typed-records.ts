/**
 * EXPERIMENTAL, NONCLINICAL. Card P5.7a: the tests keep writing their records as short JSON, and this file turns
 * that JSON into typed records made by the builder, so that the tests call the typed entry points
 * (`experimentalExecuteFromRecords` and the preview one) and no longer the raw-record functions.
 *
 * A member that is not there is `absent`; one of the right kind is `present`; anything else is `malformed`, and a
 * member no record has is `unrecognized`. That is what a source would have to say about the same JSON.
 */
import { executeFromRawRecords, executePreviewFromRawRecords } from '../../execute/raw';
import { queryNeed } from '../../need';
import {
  absent,
  buildContext,
  buildCoverage,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  buildSnapshot,
  experimentalExecuteFromRecords,
  experimentalExecutePreviewFromRecords,
  experimentalQueryNeedFromRecords,
  experimentalEvaluatePreviewQuery,
  experimentalResolveRevisionHistory,
  experimentalSelectForQuery,
  malformed,
  present,
  unrecognized,
  type CompiledPackage,
  type Field,
  type PreviewPackage,
  type RecordInput,
  type UnreadValue,
} from '../../index';
import { builtKind, RecordBuildError } from '../../record/build';

type J = { [k: string]: any };
const isObject = (v: unknown): v is J => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Any JSON value as the builder takes a value it could not read. */
const unread = (v: unknown): UnreadValue =>
  v === null || typeof v === 'boolean' || typeof v === 'string'
    ? v
    : typeof v === 'number'
      ? { number: Object.is(v, -0) ? '-0' : String(v) }
      : Array.isArray(v)
        ? v.map(unread)
        : { members: Object.fromEntries(Object.entries(v as J).map(([k, x]) => [k, unread(x)])) };

const field = (v: unknown, ok: (v: unknown) => boolean = (x) => typeof x === 'string'): Field<any> => (v === undefined ? absent : ok(v) ? present(v) : malformed(unread(v)));
/** An object whose members are each text (or, for `lists`, a list of text). */
const fields = (v: unknown, names: string[], lists: string[] = []): Field<any> =>
  v === undefined
    ? absent
    : isObject(v) && Object.keys(v).every((k) => names.includes(k))
      ? present(Object.fromEntries(names.map((n) => [n, field(v[n], lists.includes(n) ? texts : undefined)])))
      : malformed(unread(v));
const texts = (v: unknown): boolean => Array.isArray(v) && v.every((x) => typeof x === 'string');
const oneOf = (...values: string[]) => (v: unknown): boolean => values.includes(v as string);
const TARGET = ['source', 'localId', 'revision'];
const AUTHOR = ['actor', 'permissions'];
const PROVENANCE = ['acquisition', 'sourceRecordRef'];
/** The members of `v` that are not in `known`, as the builder takes what it does not know. */
const others = (v: J, known: string[]) => Object.keys(v).filter((k) => !known.includes(k)).map((k) => unrecognized(k, unread(v[k])));

/** One code, or a list of two or more (card P3.11a), each with no member but `system` and `code`. */
const codes = (v: unknown): boolean => (!Array.isArray(v) || v.length > 1) && (Array.isArray(v) ? v : [v]).every((c: unknown) => isObject(c) && Object.keys(c).every((k) => ['system', 'code'].includes(k)));
const RECORD = ['key', 'revision', 'recordType', 'subject', 'supersedes', 'episode', 'encounter', 'concept', 'assertion', 'assertionKind', 'author', 'provenance'];
export const typedRecord = (r: J) =>
  buildRecord({
    key: r.key,
    revision: r.revision,
    recordType: field(r.recordType),
    subject: field(r.subject),
    supersedes: fields(r.supersedes, TARGET),
    episode: field(r.episode),
    encounter: field(r.encounter),
    concept: r.concept === undefined ? absent : codes(r.concept) ? present((Array.isArray(r.concept) ? r.concept : [r.concept]).map((c: J) => ({ system: field(c.system), code: field(c.code) }))) : malformed(unread(r.concept)),
    assertion: field(r.assertion, oneOf('Affirmed', 'Denied', 'Indeterminate')),
    assertionKind: field(r.assertionKind, oneOf('ClinicianDocumented', 'PatientReport')),
    author: fields(r.author, AUTHOR, ['permissions']),
    provenance: fields(r.provenance, PROVENANCE),
    observed: absent,
    recorded: absent,
    storedAt: absent,
    unrecognized: others(r, RECORD),
  });

export const typedRetraction = (r: J) =>
  buildRetraction({
    id: r.id,
    key: { source: r.key.source, localId: field(r.key.localId) },
    target: fields(r.target, TARGET),
    author: fields(r.author, AUTHOR, ['permissions']),
    provenance: fields(r.provenance, PROVENANCE),
    storedAt: absent,
    unrecognized: others(r, ['id', 'key', 'target', 'author', 'provenance']),
  });

const STATEMENT = ['recordType', 'subject', 'sources'];
const statement = (s: J, names: string[], ok: { [name: string]: (v: unknown) => boolean } = {}) => ({
  id: s.id,
  appliesTo: s.appliesTo === undefined ? absent : isObject(s.appliesTo) && Object.keys(s.appliesTo).every((k) => k === 'snapshot') ? field(s.appliesTo.snapshot) : malformed(unread(s.appliesTo)),
  ...Object.fromEntries([...STATEMENT, ...names].map((n) => [n, field(s[n], n === 'sources' ? texts : ok[n])])),
  unrecognized: others(s, ['id', 'appliesTo', ...STATEMENT, ...names]),
});
export const typedCoverage = (s: J) => buildCoverage(statement(s, ['status', 'attestedBy'], { status: oneOf('Complete', 'Incomplete', 'Unknown') }) as never);
export const typedFailure = (s: J) => buildFailure(statement(s, ['attempt', 'outcome', 'valueSet', 'episode', 'encounter'], { outcome: oneOf('Failed', 'TimedOut', 'Refused') }) as never);
export const typedRejectedItem = (s: J) => buildRejectedItem(statement(s, ['reason']) as never);

/** The input of the raw-record functions, as the tests write it, as the input of the typed entry points. */
export const typedInput = (raw: J): RecordInput => ({
  context: buildContext({ subject: raw.subject, episode: raw.contextEpisode, encounter: raw.contextEncounter }),
  records: raw.revisions.map(typedRecord),
  retractions: raw.retractions.map(typedRetraction),
  snapshot: buildSnapshot({
    id: raw.snapshot.id,
    coverage: raw.snapshot.coverage.map(typedCoverage),
    failures: raw.snapshot.failures.map(typedFailure),
    rejectedItems: raw.snapshot.rejectedItems.map(typedRejectedItem),
  }),
});

/** Runs a compiled package on the test's JSON records, through the typed entry point. */
export const executeTyped = (pkg: CompiledPackage, raw: J) => experimentalExecuteFromRecords({ package: pkg, ...typedInput(raw) });
/** The same for a preview package. */
export const previewTyped = (pkg: PreviewPackage, raw: J) => experimentalExecutePreviewFromRecords({ package: pkg, ...typedInput(raw) });
/** The Need of one query on the test's JSON records, through the typed entry point (card P5.7b). */
export const needTyped = (pkg: CompiledPackage, query: string, raw: J) => experimentalQueryNeedFromRecords({ package: pkg, query, ...typedInput(raw) });

/** The statements of a snapshot, as the assessment functions take them since P3.15. */
export const typedStatements = (s: J) => ({ id: s.id, coverage: s.coverage.map(typedCoverage), failures: s.failures.map(typedFailure), rejectedItems: s.rejectedItems.map(typedRejectedItem) });
/** Snapshot content as typed records, retractions and statements. */
export const typedContent = (c: J) => ({ revisions: c.revisions.map(typedRecord), retractions: c.retractions.map(typedRetraction), snapshot: typedStatements(c.snapshot) });
/**
 * An input of an assessment function with its content typed. Content that no typed value can hold (a test of how
 * the engine refuses what is not data: a list that is not a list, a record with no key) is handed over as it is, and refused.
 */
/**
 * True when `v` is plain JSON data all the way down: no accessor, function, symbol, cycle, extra member on a list,
 * or -0. Those are what the raw-record functions refuse as not JSON; no typed value says the same thing, so a test
 * of them stays on the raw path. Looks at descriptors, so no getter runs.
 */
const plainData = (v: unknown, seen = new Set<unknown>()): boolean => {
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return true;
  if (typeof v === 'number') return !Object.is(v, -0);
  if (typeof v !== 'object' || seen.has(v)) return false;
  seen.add(v);
  const list = Array.isArray(v);
  if (!list && ![Object.prototype, null].includes(Object.getPrototypeOf(v))) return false;
  return Reflect.ownKeys(v).every((key) => {
    if (typeof key === 'symbol') return false;
    if (list && key === 'length') return true;
    if (list && !/^(0|[1-9][0-9]*)$/.test(key)) return false;
    const d = Object.getOwnPropertyDescriptor(v, key)!;
    return 'value' in d && plainData(d.value, seen);
  });
};
const needPlain = (v: unknown): void => {
  if (!plainData(v)) throw new Error('not plain data');
};
export const withTypedContent = <T extends J>(input: T): T => {
  try {
    needPlain([input.revisions, input.retractions, input.snapshot]);
    return { ...input, ...typedContent(input) };
  } catch {
    return input;
  }
};
/** The same for the input of the snapshot builder: its `parent` content and its `next` statements. */
export const withTypedParent = <T extends J>(input: T): T => {
  // Each part on its own: a part that no typed value can say is handed over as it is, and refused.
  const part = (v: unknown, typed: (v: J) => unknown) => {
    try {
      needPlain(v);
      return typed(v as J);
    } catch {
      return v;
    }
  };
  return { ...input, parent: part(input.parent, typedContent), next: part(input.next, typedStatements) };
};

/**
 * Card P5.8b: stage S1 on the test's JSON records, said as typed records. Already typed values pass through.
 * A record that has no readable key cannot be said as a typed record: it stays JSON (see `built`).
 */
const built = (v: unknown, make: (r: J) => unknown): unknown => {
  if (builtKind(v) !== null) return v;
  try {
    return make(v as J);
  } catch (e) {
    // What no typed record can say stays as it is: a value with no readable identity, or one that is not data at all
    // (a cycle, a depth past the limit). The builder refuses those. The tests that need them are listed in card P5.8b.
    if (e instanceof RecordBuildError || e instanceof TypeError || e instanceof RangeError) return v;
    throw e;
  }
};
/** The runtime lists of a stage input, as a test may write them: short JSON, typed here. */
type Loose<T> = Omit<T, 'revisions' | 'retractions' | 'snapshot'> & { readonly revisions?: unknown; readonly retractions?: unknown; readonly snapshot?: unknown };
export const typedHistory = <T extends { readonly revisions: readonly unknown[]; readonly retractions: readonly unknown[] }>(input: T) =>
  ({ ...input, revisions: input.revisions.map((r) => built(r, typedRecord)), retractions: input.retractions.map((r) => built(r, typedRetraction)) }) as never;
export const resolveTyped = (input: Loose<Parameters<typeof experimentalResolveRevisionHistory>[0]>) => experimentalResolveRevisionHistory(typedHistory(input as never));

/** Card P5.8b: the runtime part of a query input (records, retractions, snapshot statements) said as typed records. */
export const typedQuery = (input: unknown): never => {
  if (!isObject(input)) return input as never;
  const i = input as J;
  const list = (v: unknown, make: (r: J) => unknown): unknown => (Array.isArray(v) ? v.map((x) => built(x, make)) : v);
  const out: J = { ...i };
  if ('revisions' in i) out.revisions = list(i.revisions, typedRecord);
  if ('retractions' in i) out.retractions = list(i.retractions, typedRetraction);
  if (isObject(i.snapshot)) {
    out.snapshot = { ...i.snapshot };
    if ('coverage' in i.snapshot) out.snapshot.coverage = list(i.snapshot.coverage, typedCoverage);
    if ('failures' in i.snapshot) out.snapshot.failures = list(i.snapshot.failures, typedFailure);
    if ('rejectedItems' in i.snapshot) out.snapshot.rejectedItems = list(i.snapshot.rejectedItems, typedRejectedItem);
    // Card P5.8b: a record or retraction that no typed value can say (no readable identity, or a value that is
    // not data) is not handed to the engine. What a source does with it is state a rejected item, with no
    // dimension, so that it counts against every query. It is named as S1 named it, by its place in the list.
    if (Array.isArray(out.snapshot.rejectedItems) && typeof i.snapshot.id === 'string') {
      for (const kind of ['revision', 'retraction'] as const) {
        const given = out[`${kind}s`];
        if (!Array.isArray(given)) continue;
        const unread = given.flatMap((x, index) => (builtKind(x) === null ? [index] : []));
        out[`${kind}s`] = given.filter((x) => builtKind(x) !== null);
        out.snapshot.rejectedItems = [...out.snapshot.rejectedItems, ...unread.map((index) => typedRejectedItem({ id: `unidentified:${kind}#${index}`, appliesTo: { snapshot: i.snapshot.id }, reason: 'NotReadable' }))];
      }
    }
  }
  return out as never;
};
export const selectForQueryTyped = (input: Loose<Parameters<typeof experimentalSelectForQuery>[0]>) => experimentalSelectForQuery(typedQuery(input));
export const evaluatePreviewQueryTyped = (input: Loose<Parameters<typeof experimentalEvaluatePreviewQuery>[0]>) => experimentalEvaluatePreviewQuery(typedQuery(input));
/** The engine's own entry points (not public), on a test's short JSON. */
export const executeRawTyped = (pkg: CompiledPackage, input: unknown) => executeFromRawRecords(pkg, typedQuery(input));
export const previewRawTyped = (pkg: PreviewPackage, input: unknown) => executePreviewFromRawRecords(pkg, typedQuery(input));
export const queryNeedTyped = (input: unknown) => queryNeed(typedQuery(input));
