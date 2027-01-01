/**
 * EXPERIMENTAL, NONCLINICAL. Next evaluation input after accepted provider-assessment responses
 * (provider-assessment-loop B6).
 *
 * Normative source: docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/
 * B2b.md §4 (B2b-P4 coverage basis), §5 (B2b-P5 duplicate effects), §6 (B2b-P6 next snapshot, batch
 * rules, parent linkage) and §7 (B2b-P7 content digest, registry rules, answer-channel check).
 *
 * Pure and atomic: every check runs before any output exists; any failure throws and nothing is
 * returned. Caller values are read once (trusted state and content through B4's strict copier, the
 * batch as a list of object identities) and never modified or frozen. The parent's content is
 * copied, never rebuilt; new records come only from B5 conversion of genuine B4 acceptances. Nothing
 * is persisted, evaluated or reevaluated here (B7).
 */
import { convertAcceptedAssessment, AssessmentConversionConfigurationError, RESPONSE_SOURCE, responseRecordLocalId } from './assessment-record';
import {
  boundQuery,
  byCodeUnits,
  checkRegistry,
  contentDigestOf,
  DATES_NOTE,
  list,
  members,
  nonEmpty,
  pairKey,
  parseRequests,
  same,
  strict,
  strictRegistered,
  strictSnapshot,
  type AcceptanceEntry,
  type AcceptedAssessment,
  type AssessmentRequest,
  type Bad,
  type Obj,
  type SnapshotRegistryEntry,
  type StructuredDigest,
} from './assessment';
import { compiledKind, detach } from './compile/compile';
import type { CompiledPackage } from './compile/types';
import { readFields } from './identity';
import type { EvidenceRecord } from './record/types';
import { contentRecord, snapshotContent } from './s1/payload';
import type { JsonValue } from './s1/types';

/** A harness defect: never an outcome, never patient uncertainty. Nothing is produced. */
export class AssessmentSnapshotConfigurationError extends Error {}

/** B2b-P4: who states the answer-channel cell. */
export const HARNESS_ATTESTOR = 'assessment-harness@1';

/** Snapshot statements in the evidence-query 1.5 format, for one snapshot ID. */
export interface SnapshotStatements {
  readonly id: string;
  readonly coverage: readonly JsonValue[];
  readonly failures: readonly JsonValue[];
  readonly rejectedItems: readonly JsonValue[];
}

/** Registered evaluation content: the fields the content digest covers, plus the snapshot ID. */
export interface SnapshotContent {
  readonly revisions: readonly JsonValue[];
  readonly retractions: readonly JsonValue[];
  readonly snapshot: SnapshotStatements;
}

export interface NextAssessmentInputInput {
  /** The exact CompiledPackage object every accepted value was validated against. */
  readonly package: CompiledPackage;
  /** Trusted, verified by fingerprint: the parent's content, matched against its registry entry. */
  readonly parent: SnapshotContent;
  /** Trusted, checked for structure and consistency (B2a-P1, B2b-P7). */
  readonly requests: readonly AssessmentRequest[];
  /** Trusted, checked for consistency (B2b-P7). Not authenticated. */
  readonly registry: readonly SnapshotRegistryEntry[];
  /** Verified by identity: genuine B4 `accepted` results, as returned (not copies). Non-empty. */
  readonly accepted: readonly unknown[];
  /** Harness-assigned new ID, and the new snapshot's own statements (adapter chart statements and harness `s-assess` statement). */
  readonly next: SnapshotStatements;
}

/** Deep-frozen. `revisions`/`retractions`/`snapshot` are the next evaluation input; `registry` is the supplied one with `entry` appended. */
export interface NextAssessmentInput extends SnapshotContent {
  readonly contentDigest: StructuredDigest;
  readonly entry: SnapshotRegistryEntry;
  readonly registry: readonly SnapshotRegistryEntry[];
}

const STATEMENT_LISTS = ['coverage', 'failures', 'rejectedItems'] as const;

/** One accepted response appended by a transition, as B6 verified it. */
export interface TransitionResponse {
  readonly requestId: string;
  readonly responseId: string;
  readonly needKey: AcceptedAssessment['needKey'];
  /** The request's origin, present iff `needKey` has no `encounter` (R7 §3.5, B6 row). */
  readonly originEncounter?: AcceptedAssessment['originEncounter'];
  readonly record: EvidenceRecord;
}
/** INTERNAL (for B7): what B6 verified for an output it returned. Deep-frozen; private. */
export interface VerifiedTransition {
  readonly package: CompiledPackage;
  /** The fingerprint-verified parent content (B6's own strict copy). */
  readonly parent: SnapshotContent;
  /** In appended order. */
  readonly responses: readonly TransitionResponse[];
}
/** Outputs this builder returned, each with what it verified. A copy or an edited child never acquires an entry. */
const transitions = new WeakMap<object, VerifiedTransition>();
/** INTERNAL (for B7): the verified transition of `value`, if it is an output of this builder in this process. Reads no property of `value`. */
export const verifiedTransition = (value: unknown): VerifiedTransition | undefined => (value !== null && typeof value === 'object' ? transitions.get(value) : undefined);
const isObj = (v: unknown): v is Obj => v !== null && typeof v === 'object' && !Array.isArray(v);

/** The batch: a plain array, read once by descriptor; elements are kept as identities (a copy is never genuine). */
function readBatch(v: unknown, fail: (m: string) => never): unknown[] {
  try {
    return readBatchOnce(v, fail);
  } catch (e) {
    if (e instanceof AssessmentSnapshotConfigurationError) throw e;
    return fail('accepted: the batch cannot be inspected');
  }
}
function readBatchOnce(v: unknown, fail: (m: string) => never): unknown[] {
  if (!Array.isArray(v) || Object.getPrototypeOf(v) !== Array.prototype) return fail('accepted must be a plain array of accepted results');
  const keys = Reflect.ownKeys(v);
  const length = Object.getOwnPropertyDescriptor(v, 'length')!.value as number;
  if (keys.length !== length + 1) fail('accepted: sparse array or extra members');
  return Array.from({ length }, (_, i) => {
    const d = Object.getOwnPropertyDescriptor(v, String(i));
    if (!d || !('value' in d) || !d.enumerable) fail(`accepted/${i}: not a data element`);
    return d!.value as unknown;
  });
}

const sAssess = (r: JsonValue) => isObj(r) && isObj(r.key) && r.key.source === RESPONSE_SOURCE;
/** The request fields an acceptance must equal, including the origin exactly when recorded. */
const requestFields = (r: Pick<AssessmentRequest, 'needKey' | 'descriptorDigest' | 'originSnapshot' | 'originEncounter'>) => ({
  needKey: r.needKey,
  descriptorDigest: r.descriptorDigest,
  originSnapshot: r.originSnapshot,
  ...(r.originEncounter ? { originEncounter: r.originEncounter } : {}),
});
/** R7 §3.5: the encounter an answer record must carry, derived from its trusted request; undefined = no member. */
const recordEncounter = (r: AssessmentRequest): string | undefined =>
  'encounter' in r.needKey ? r.needKey.encounter : r.originEncounter && 'known' in r.originEncounter ? r.originEncounter.known : undefined;

/**
 * B2b-P7 answer-channel check: `records` (the `s-assess` revisions) must match `ledger` one-to-one by
 * the query-independent identity (P3 `localId` of the pair) and exact request/response provenance.
 * Missing, extra or repeated records are configuration errors.
 */
function matchChannel(records: readonly JsonValue[], ledger: readonly AcceptanceEntry[], requests: ReadonlyMap<string, AssessmentRequest>, what: string, fail: (m: string) => never): void {
  const expected = new Map(ledger.map((a) => [responseRecordLocalId(a.requestId, a.responseId), a]));
  const seen = new Set<string>();
  for (const r of records) {
    const key = (r as Obj).key as Obj;
    const a = typeof key.localId === 'string' ? expected.get(key.localId) : undefined;
    if (!a) fail(`${what}: s-assess record ${JSON.stringify(key.localId)} matches no accepted response in the ledger`);
    if (seen.has(key.localId as string)) fail(`${what}: s-assess record ${JSON.stringify(key.localId)} appears more than once`);
    if (!same((r as Obj).provenance, { acquisition: a!.requestId, sourceRecordRef: a!.responseId })) fail(`${what}: s-assess record ${JSON.stringify(key.localId)} does not carry the provenance of (${a!.requestId}, ${a!.responseId})`);
    // Every answer record, new or inherited, carries exactly the encounter derived from its request (R7 §3.5).
    const want = recordEncounter(requests.get(a!.requestId)!);
    const present = Object.prototype.hasOwnProperty.call(r, 'encounter');
    if (want === undefined ? present : (r as Obj).encounter !== want) {
      fail(`${what}: s-assess record ${JSON.stringify(key.localId)} has encounter ${present ? JSON.stringify((r as Obj).encounter) : '(absent)'}, but request ${JSON.stringify(a!.requestId)} requires ${want === undefined ? 'none (unknown origin)' : JSON.stringify(want)}`);
    }
    seen.add(key.localId as string);
  }
  for (const [id, a] of expected) if (!seen.has(id)) fail(`${what}: no s-assess record for accepted response (${a.requestId}, ${a.responseId})`);
}

const HARNESS_MEMBERS = ['appliesTo', 'attestedBy', 'id', 'recordType', 'sources', 'status', 'subject'];
const cell = (recordType: JsonValue | undefined, subject: JsonValue | undefined) => JSON.stringify([recordType, subject]);

/**
 * The new snapshot's statements: its own only (B2b-P4). Every answer-channel statement (one naming
 * `s-assess` or attested by the harness) must be a valid, current harness Complete statement for a
 * stated (recordType, subject) cell (any string subject, including "": need identity §7.4), alone on `s-assess`; returns those cells.
 */
/** INTERNAL, shared with the trial runner (root statements). */
export function checkStatements(next: Obj, id: string, fail: (m: string) => never): Set<string> {
  const cells = new Set<string>();
  for (const name of STATEMENT_LISTS) {
    for (const [i, given] of list(next[name], `/${name}`, (p, problem) => fail(`next${p}: ${problem}`)).entries()) {
      const s = snapshotContent(given);
      const at = `next/${name}/${i}`;
      if (!isObj(s) || typeof s.id !== 'string') fail(`${at}: a statement must be an object with a string id`);
      const st = s as Obj;
      // Never carried or re-targeted: a statement naming another snapshot is not this snapshot's statement.
      if (isObj(st.appliesTo) && typeof st.appliesTo.snapshot === 'string' && st.appliesTo.snapshot !== id) {
        fail(`${at}: statement ${JSON.stringify(st.id)} applies to ${JSON.stringify(st.appliesTo.snapshot)}, not the new snapshot ${JSON.stringify(id)}`);
      }
      if (name !== 'coverage') continue;
      const names = Array.isArray(st.sources) && st.sources.includes(RESPONSE_SOURCE);
      const harness = st.attestedBy === HARNESS_ATTESTOR;
      // The harness attests its own channel only, and only the harness attests it; never the chart.
      if (!names && !harness) continue;
      if (!(names && harness && (st.sources as JsonValue[]).length === 1)) {
        fail(`${at}: the s-assess cell is stated only by ${HARNESS_ATTESTOR}, alone (sources ["s-assess"]); it never covers chart sources`);
      }
      const valid =
        same(Object.keys(st).sort(byCodeUnits), HARNESS_MEMBERS) &&
        isObj(st.appliesTo) && same(st.appliesTo, { snapshot: id }) &&
        typeof st.recordType === 'string' && st.recordType.length > 0 &&
        typeof st.subject === 'string' &&
        st.status === 'Complete';
      if (!valid) fail(`${at}: answer-channel statement ${JSON.stringify(st.id)} must be a well-formed Complete statement for the new snapshot with a stated recordType and string subject (B2b-P4)`);
      cells.add(cell(st.recordType, st.subject));
    }
  }
  return cells;
}

/**
 * Order: input fields; package; trusted state (requests, registry); parent (fingerprint, linear
 * history); new ID and statements; batch (ownership via B5, request records, pair/request
 * uniqueness, ledger, origin, generated keys); answer channel (inherited, new); child digest. The
 * output is assembled only after every check has passed.
 */
export function nextAssessmentInput(input: NextAssessmentInputInput): NextAssessmentInput {
  const fail = (m: string, cause?: unknown): never => {
    throw new AssessmentSnapshotConfigurationError(m, cause === undefined ? undefined : { cause });
  };
  const f = readFields(input, ['package', 'parent', 'requests', 'registry', 'accepted', 'next'], 'records come only from accepted results; statements only from next', fail);
  const pkg = f.get('package') as CompiledPackage;
  if (compiledKind(pkg) !== 'CompiledPackage') fail('package must be a CompiledPackage produced by experimentalCompile in this process');

  // Trusted state, strict copies read once.
  const requests = parseRequests(strict(f.get('requests'), 'requests', fail), fail);
  const registryCopy = list(strict(f.get('registry'), 'registry', fail), '', (p, problem) => fail(`registry${p}: ${problem}`));
  const registry = checkRegistry(registryCopy as JsonValue, requests, fail);
  for (const r of requests.values()) if (!registry.entries.has(r.originSnapshot)) fail(`requests: origin snapshot ${JSON.stringify(r.originSnapshot)} of ${r.requestId} is not registered`);

  // Parent: content must equal what its ID was registered with; history stays linear.
  const pBad: Bad = (p, problem) => fail(`parent${p}: ${problem}`);
  const parent = members(strictRegistered(f.get('parent'), 'parent', fail) as JsonValue, '', ['revisions', 'retractions', 'snapshot'], pBad);
  const ps = members(parent.snapshot, '/snapshot', ['id', ...STATEMENT_LISTS], pBad);
  const parentId = nonEmpty(ps.id!, '/snapshot/id', pBad);
  const revisions = list(parent.revisions, '/revisions', pBad);
  const retractions = list(parent.retractions, '/retractions', pBad);
  // Typed items are read through their content (card P3.15): the old form, without the dates.
  const old = (x: unknown) => contentRecord(snapshotContent(x));
  const inherited = revisions.map(old).filter(sAssess);
  const lists = (s: Obj, what: string) => Object.fromEntries(STATEMENT_LISTS.map((l) => [l, list(s[l], `/${l}`, (p, problem) => fail(`${what}${p}: ${problem}`))])) as { [K in (typeof STATEMENT_LISTS)[number]]: readonly JsonValue[] };
  const digestOf = (rev: readonly unknown[], s: Obj, what: string, where: string) => contentDigestOf({ revisions: rev, retractions, ...lists(s, where) }, what, fail);
  const parentEntry = registry.entries.get(parentId);
  if (!parentEntry) fail(`parent snapshot ${JSON.stringify(parentId)} is not registered`);
  if (!same(parentEntry!.contentDigest, digestOf(revisions, ps, 'parent content', 'parent/snapshot'))) fail(`parent snapshot ${JSON.stringify(parentId)} content differs from the content registered under that ID${DATES_NOTE}`);
  const child = [...registry.entries.values()].find((e) => e.parent === parentId);
  if (child) fail(`parent snapshot ${JSON.stringify(parentId)} already has child ${JSON.stringify(child.snapshotId)}; history is linear`);

  // New ID and statements.
  const nBad: Bad = (p, problem) => fail(`next${p}: ${problem}`);
  const next = members(strictSnapshot(f.get('next'), 'next', fail) as JsonValue, '', ['id', ...STATEMENT_LISTS], nBad);
  const nextId = nonEmpty(next.id!, '/id', nBad);
  if (registry.entries.has(nextId)) fail(`next snapshot ID ${JSON.stringify(nextId)} is already registered`);
  const harnessCells = checkStatements(next, nextId, fail);

  // Batch: every member genuine for this package object and its own query (B5), then the B2b-P6 rules.
  const batch = readBatch(f.get('accepted'), fail);
  if (batch.length === 0) fail('accepted: the batch must not be empty');
  const converted: { a: AcceptedAssessment; record: EvidenceRecord }[] = batch.map((value, i) => {
    // The query comes from the private binding (no property of `value` is read); B5 then verifies package and query ownership.
    try {
      const record = convertAcceptedAssessment({ package: pkg, query: boundQuery(value) ?? '', accepted: value });
      return { a: value as AcceptedAssessment, record };
    } catch (e) {
      if (e instanceof AssessmentConversionConfigurationError) return fail(`accepted/${i}: ${e.message}`, e);
      throw e;
    }
  });
  const pairs = new Set<string>();
  const byRequest = new Set<string>();
  const parentKeys = new Set(inherited.map((r) => ((r as Obj).key as Obj).localId));
  for (const { a, record } of converted) {
    const label = `(${a.requestId}, ${a.responseId})`;
    const r = requests.get(a.requestId);
    if (!r || !same(requestFields(r), requestFields(a))) {
      fail(`accepted ${label}: does not match the trusted request record ${JSON.stringify(a.requestId)}`);
    }
    const k = pairKey(a.requestId, a.responseId);
    if (pairs.has(k)) fail(`accepted ${label}: appears twice in the batch`);
    if (byRequest.has(a.requestId)) fail(`accepted ${label}: request ${JSON.stringify(a.requestId)} has two responses in the batch`);
    if (registry.ledger.has(k)) fail(`accepted ${label}: already in the ledger (exact replay is B4's duplicate outcome, never a second record)`);
    if (registry.answered.has(a.requestId)) fail(`accepted ${label}: request ${JSON.stringify(a.requestId)} already has an accepted response in the ledger`);
    if (a.originSnapshot !== parentId) fail(`accepted ${label}: origin snapshot ${JSON.stringify(a.originSnapshot)} is not the parent ${JSON.stringify(parentId)}`);
    if (parentKeys.has(record.key.localId)) fail(`accepted ${label}: generated key ${record.key.localId} already exists in the parent`);
    pairs.add(k);
    byRequest.add(a.requestId);
  }

  // Answer channel (B2b-P7). Inherited: parent records against the ancestor ledger, never re-derived.
  const ancestors: AcceptanceEntry[] = [];
  for (let e: SnapshotRegistryEntry | undefined = parentEntry; e; e = e.parent === null ? undefined : registry.entries.get(e.parent)) ancestors.push(...e.accepted);
  matchChannel(inherited, ancestors, requests, `parent ${parentId}`, fail);
  const order = (x: { a: AcceptedAssessment }, y: { a: AcceptedAssessment }) => byCodeUnits(x.a.requestId, y.a.requestId) || byCodeUnits(x.a.responseId, y.a.responseId);
  const added = [...converted].sort(order);
  const accepted: AcceptanceEntry[] = added.map(({ a }) => ({ requestId: a.requestId, responseId: a.responseId, payloadDigest: a.payloadDigest }));
  const newRecords = added.map(({ record }) => record);
  matchChannel(newRecords.map(old), accepted, requests, `new snapshot ${nextId}`, fail);

  // B2b-P4: the harness states the answer channel on every snapshot. Only now, after the answer-channel
  // check, may its Complete statements stand: every (recordType, subject) cell of an s-assess record
  // in the child must be covered. Chart coverage stays optional.
  for (const r of [...inherited, ...newRecords.map(old)] as Obj[]) {
    if (!harnessCells.has(cell(r.recordType, r.subject))) {
      fail(`next: no ${HARNESS_ATTESTOR} Complete coverage for answer-channel cell (${JSON.stringify(r.recordType)}, ${JSON.stringify(r.subject)})`);
    }
  }

  // Child content and entry. The digest also rejects -0 and anything else not representable.
  const childRevisions = [...revisions, ...newRecords];
  const contentDigest = digestOf(childRevisions, next, 'next snapshot content', 'next');
  const entry: SnapshotRegistryEntry = { snapshotId: nextId, contentDigest, parent: parentId, accepted };
  // The extended registry must itself satisfy B2b-P7 (defect guard; the checks above imply it).
  checkRegistry([...registryCopy, entry] as unknown as JsonValue, requests, fail);
  const out = detach({
    revisions: childRevisions,
    retractions,
    snapshot: { id: nextId, coverage: next.coverage, failures: next.failures, rejectedItems: next.rejectedItems },
    contentDigest,
    entry,
    registry: [...registryCopy, entry],
  } as unknown as NextAssessmentInput);
  // The package object is kept by identity; only the verified data is detached.
  const verified = detach({
    parent: { revisions, retractions, snapshot: { id: parentId, coverage: ps.coverage, failures: ps.failures, rejectedItems: ps.rejectedItems } } as unknown as SnapshotContent,
    responses: added.map(({ a, record }) => ({ requestId: a.requestId, responseId: a.responseId, needKey: a.needKey, ...(a.originEncounter ? { originEncounter: a.originEncounter } : {}), record })),
  });
  transitions.set(out, Object.freeze({ package: pkg, ...verified }));
  return out;
}
