/**
 * EXPERIMENTAL, NONCLINICAL. Provider-assessment response validation (provider-assessment-loop B4).
 *
 * Normative source: docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/
 * B2a.md §§1–6 (B2a-P1..P6: descriptor digest, request record, envelope, trusted actor context, the
 * 15-step order, stale and replay rules) and B2b.md §7 (B2b-P7: snapshot-content digest, registry
 * and its consistency rules; the ledger is the union of the registry's `accepted` lists).
 *
 * Pure. No evidence record, snapshot, registry entry or ledger entry is created, and no caller value
 * is modified or frozen: every trusted input is captured once, the submission is copied once, and
 * every check (and the step-12 Need recomputation) reads only those copies. An `accepted` result is
 * a reported assertion bound privately to the exact package object and query it was validated
 * against; it is never a Finding, query truth or evidence.
 */
import { compiledKind, detach } from './compile/compile';
import { idHash, type IdValue } from './identity/encode';
import { builtKind } from './record/build';
import type { AssessmentDescriptor, CompiledDeclaration, CompiledPackage, ExplicitAssertionContract } from './compile/types';
import { captureInput, type RawExecutionInput } from './execute/raw';
import { contractDigest, contractDigestProjection, readFields, type ContractDigest, type EpisodeOnlyNeedKey, type NeedKey, type UnresolvedBinding } from './identity';
import { queryNeed } from './need';
import { checkContext } from './s3/encounter';
import type { EncounterBinding } from './s3/types';
import { jsonValueProblem, MAX_JSON_DEPTH, snapshotContent, unread, valueKey, type Held } from './s1/payload';
import type { JsonValue } from './s1/types';

/**
 * A harness defect (B2a §3 "Configuration error"): thrown, never an outcome. Step 12 is the one
 * exception to the class: the Need recomputation's own QueryNeedConfigurationError propagates
 * unchanged (B2a §3, F2 contrast).
 */
export class AssessmentValidationConfigurationError extends Error {}

export const DESCRIPTOR_DIGEST_SCHEME = 'ppl-assessment-descriptor-digest/1';
export const SNAPSHOT_CONTENT_SCHEME = 'ppl-snapshot-content/1';
/** What an answer is sent as, and the scheme of its payload digest. */
export const RESPONSE_ENVELOPE = 'ppl-assessment-response/1';
const RESPOND_ACTION = 'respond-assessment';

export interface StructuredDigest {
  readonly scheme: string;
  /** 64 lower-case hex characters. */
  readonly sha256: string;
}

/**
 * What a request asked: echoed by the responder as `binding` (B2a-P1/P2). The key has five members
 * for a same-encounter contract and four (no `encounter`) for an episode-only one (R7 §3.5).
 */
export interface AssessmentBinding {
  readonly needKey: NeedKey | EpisodeOnlyNeedKey;
  readonly descriptorDigest: StructuredDigest;
  readonly originSnapshot: string;
}

/** A trusted request record (B2a-P1). `requestId` is a request-instance identity, not the Need key. */
export interface AssessmentRequest extends AssessmentBinding {
  readonly requestId: string;
  /**
   * R7 §3.5: where the request was issued, captured by the issuer from the same input that produced
   * the key. Present iff the key has no `encounter` (episode-only); never echoed by the responder.
   */
  readonly originEncounter?: EncounterBinding;
}

/** One ledger triple. `payloadDigest` is the bare SHA-256 hex (B2a-P5) under the scheme `RESPONSE_ENVELOPE`; not a structured digest. */
export interface AcceptanceEntry {
  readonly requestId: string;
  readonly responseId: string;
  readonly payloadDigest: string;
}

/** A trusted registry entry (B2b-P7). */
export interface SnapshotRegistryEntry {
  readonly snapshotId: string;
  readonly contentDigest: StructuredDigest;
  readonly parent: string | null;
  readonly accepted: readonly AcceptanceEntry[];
}

/** Trusted actor context (B2a-P2), supplied by the harness, never by the responder. */
export interface AssessmentActorContext {
  readonly actorId: string;
  readonly grants: readonly { readonly action: string; readonly subject: string }[];
}

/** The current evaluation input (the QueryNeedInput runtime fields) plus the trusted harness state and the untrusted submission. */
export interface AssessmentValidationInput extends RawExecutionInput {
  /** The current CompiledPackage, produced by experimentalCompile in this process. */
  readonly package: CompiledPackage;
  readonly requests: readonly AssessmentRequest[];
  readonly registry: readonly SnapshotRegistryEntry[];
  readonly actor: AssessmentActorContext;
  /** Untrusted: any value. */
  readonly submission: unknown;
}

export type MalformedProblem = 'NotPlainData' | 'NotObject' | 'MissingMember' | 'UnexpectedMember' | 'WrongEnvelope' | 'NotNonEmptyString' | 'NotString' | 'NotDigest';
export type BindingComponent = 'query' | 'contractDigest' | 'subject' | 'episode' | 'encounter' | 'descriptorDigest' | 'originSnapshot';
export type NeedKeyComponent = 'query' | 'contractDigest' | 'subject' | 'episode' | 'encounter';
export type CurrentNeed =
  | { readonly kind: 'none' }
  | { readonly kind: 'deferred'; readonly unresolvedBindings: readonly UnresolvedBinding[] }
  | { readonly kind: 'evidence'; readonly differs: readonly NeedKeyComponent[] };
export type SimpleRejection =
  | 'UnknownRequest'
  | 'ResponseIdCollision'
  | 'RequestAlreadyAnswered'
  | 'WrongPackage'
  | 'QueryNotInProgram'
  | 'StaleContract'
  | 'StaleDescriptor'
  | 'StaleSnapshot'
  | 'Unauthorized'
  | 'AnswerNotInDescriptor'
  /** Step 12a (D-R7-5(a)): an episode-only request answered in another encounter context than its origin. */
  | 'OriginEncounterChanged';

const EXPERIMENTAL = 'nonclinical-assessment-response-validation-v0';
type Tag = { readonly experimental: typeof EXPERIMENTAL };

/** B2a §3 step 15. `reportedAssertion` is the compiled descriptor's B1-P1 target; not a Finding or query truth. */
export interface AcceptedAssessment extends Tag {
  readonly outcome: 'accepted';
  readonly requestId: string;
  readonly responseId: string;
  readonly needKey: NeedKey | EpisodeOnlyNeedKey;
  readonly descriptorDigest: StructuredDigest;
  readonly originSnapshot: string;
  /** The request's origin, exactly as recorded: present iff `needKey` has no `encounter` (R7 §3.5 step 15). */
  readonly originEncounter?: EncounterBinding;
  readonly actorId: string;
  readonly answer: 'affirmed' | 'denied';
  readonly reportedAssertion: 'Affirmed' | 'Denied';
  readonly payloadDigest: string;
}

export type AssessmentValidationResult =
  | (Tag & { readonly outcome: 'malformed'; readonly path: string; readonly problem: MalformedProblem })
  | (Tag & { readonly outcome: 'rejected'; readonly reason: SimpleRejection })
  | (Tag & { readonly outcome: 'rejected'; readonly reason: 'BindingMismatch'; readonly components: readonly BindingComponent[] })
  | (Tag & { readonly outcome: 'rejected'; readonly reason: 'NoCurrentNeed'; readonly current: CurrentNeed })
  | (Tag & { readonly outcome: 'duplicate'; readonly requestId: string; readonly responseId: string })
  | AcceptedAssessment;

const INPUT_FIELDS = ['package', 'subject', 'revisions', 'retractions', 'contextEncounter', 'contextEpisode', 'snapshot', 'requests', 'registry', 'actor', 'submission'];
const ENVELOPE_MEMBERS = ['envelope', 'requestId', 'responseId', 'binding', 'answer'];
const BINDING_MEMBERS = ['needKey', 'descriptorDigest', 'originSnapshot'];
const NEED_KEY_MEMBERS = ['query', 'contractDigest', 'subject', 'episode', 'encounter'];
/** An episode-only key: the same members without `encounter` (R8a, D-R7-2(b)). */
const EPISODE_KEY_MEMBERS = NEED_KEY_MEMBERS.slice(0, 4);
const ORIGIN = 'originEncounter';
const ASSERTIONS: Readonly<Record<string, 'Affirmed' | 'Denied'>> = { 'AssertionValue.Affirmed': 'Affirmed', 'AssertionValue.Denied': 'Denied' };
const HEX64 = /^[0-9a-f]{64}$/;

export type Bad = (path: string, problem: MalformedProblem) => never;
export type Obj = { readonly [k: string]: JsonValue };
export const byCodeUnits = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
/** RFC 6901 member pointer. */
const at = (path: string, k: string | number) => `${path}/${String(k).replace(/~/g, '~0').replace(/\//g, '~1')}`;
/** A member that is not there is the same only as another that is not. */
export const same = (a: unknown, b: unknown) => a === b || (a !== undefined && b !== undefined && valueKey(a as Held) === valueKey(b as Held));

// ---------- structure (shared by the untrusted envelope and the trusted harness records)

/** Exactly `names` as members, first missing (in listed order), then first unexpected (code-unit order). */
export function members(v: JsonValue | undefined, path: string, names: readonly string[], bad: Bad): Obj {
  if (v === null || typeof v !== 'object' || Array.isArray(v)) return bad(path, 'NotObject');
  for (const n of names) if (!own(v, n)) bad(at(path, n), 'MissingMember');
  const extra = Object.keys(v).filter((k) => !names.includes(k)).sort(byCodeUnits);
  if (extra.length > 0) bad(at(path, extra[0]!), 'UnexpectedMember');
  return v as Obj;
}
const str = (v: JsonValue, path: string, bad: Bad): string => (typeof v === 'string' ? v : bad(path, 'NotString'));
export const nonEmpty = (v: JsonValue, path: string, bad: Bad): string => (typeof v === 'string' && v.length > 0 ? v : bad(path, 'NotNonEmptyString'));
function digest(v: JsonValue, path: string, bad: Bad): void {
  const d = members(v, path, ['scheme', 'sha256'], bad);
  str(d.scheme!, at(path, 'scheme'), bad);
  if (typeof d.sha256 !== 'string' || !HEX64.test(d.sha256)) bad(at(path, 'sha256'), 'NotDigest');
}
export function list(v: JsonValue | undefined, path: string, bad: Bad): readonly JsonValue[] {
  return Array.isArray(v) ? v : bad(path, 'NotObject');
}

/** True iff `needKey` is an object with its own `encounter` member: the five-member (same-encounter) shape. */
const hasEncounter = (needKey: JsonValue | undefined) => needKey !== null && typeof needKey === 'object' && !Array.isArray(needKey) && own(needKey, 'encounter');

/** B2a §3 structure rules for `binding` (and the same members of a request record). Either key shape (R7 §3.5). */
function checkBinding(b: Obj, path: string, bad: Bad): void {
  const k = members(b.needKey, at(path, 'needKey'), hasEncounter(b.needKey) ? NEED_KEY_MEMBERS : EPISODE_KEY_MEMBERS, bad);
  const kp = at(path, 'needKey');
  const q = members(k.query, at(kp, 'query'), ['package', 'id'], bad);
  str(q.package!, at(at(kp, 'query'), 'package'), bad);
  str(q.id!, at(at(kp, 'query'), 'id'), bad);
  digest(k.contractDigest!, at(kp, 'contractDigest'), bad);
  // Every scope component is a string: an `{unknown}` binding is malformed, never a partial key.
  for (const c of ['subject', 'episode', 'encounter']) if (own(k, c)) str(k[c]!, at(kp, c), bad);
  digest(b.descriptorDigest!, at(path, 'descriptorDigest'), bad);
  nonEmpty(b.originSnapshot!, at(path, 'originSnapshot'), bad);
}

// ---------- the untrusted submission: copied once; anything that is not plain JSON is malformed

class Malformed {
  constructor(readonly path: string, readonly problem: MalformedProblem) {}
}
const malformed: Bad = (path, problem) => {
  throw new Malformed(path, problem);
};

/**
 * A plain JSON copy of an untrusted host value, reading each own key list and property descriptor
 * exactly once (so a proxy or getter cannot answer differently later) and invoking no accessor.
 * Not plain data → `NotPlainData` at its pointer: a value made by the record builder, functions, `undefined`, symbols and symbol keys, bigints,
 * non-finite numbers, lone surrogates (values or member names), accessors, non-enumerable members,
 * sparse or extended arrays, non-plain prototypes, cycles, nesting beyond MAX_JSON_DEPTH, and any
 * value whose inspection throws. `bad` decides what a violation is: `malformed` for the submission,
 * a configuration error for trusted state and snapshot content (B2b-P7: nothing is silently dropped).
 */
function copyJson(v: unknown, path: string, ancestors: Set<object>, bad: Bad = malformed): JsonValue {
  if (v === null || typeof v === 'boolean') return v;
  if (typeof v === 'string') return jsonValueProblem(v, path) ? bad(path, 'NotPlainData') : v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : bad(path, 'NotPlainData');
  if (typeof v !== 'object') return bad(path, 'NotPlainData');
  // A value made by the record builder would be copied as plain data and then misread as a JSON record, so it is
  // refused where it stands. Typed records, retractions and statements are taken only as the items of snapshot
  // content, by `strictContent` (card P3.15).
  if (builtKind(v) !== null) return bad(path, 'NotPlainData');
  // Same depth rule as jsonValueProblem: a container with more than MAX_JSON_DEPTH ancestors.
  if (ancestors.has(v) || ancestors.size > MAX_JSON_DEPTH) return bad(path, 'NotPlainData');
  let isArray: boolean, keys: (string | symbol)[], proto: unknown;
  try {
    isArray = Array.isArray(v);
    proto = Object.getPrototypeOf(v);
    keys = Reflect.ownKeys(v);
  } catch {
    return bad(path, 'NotPlainData');
  }
  if (isArray ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) return bad(path, 'NotPlainData');
  ancestors.add(v);
  const out: { [k: string]: JsonValue } | JsonValue[] = isArray ? [] : {};
  let elements = 0;
  let length: unknown = 0;
  for (const k of keys) {
    if (typeof k !== 'string') return bad(path, 'NotPlainData');
    let d: PropertyDescriptor | undefined;
    try {
      d = Object.getOwnPropertyDescriptor(v, k);
    } catch {
      return bad(at(path, k), 'NotPlainData');
    }
    if (isArray && k === 'length') {
      length = d?.value;
      continue;
    }
    if (!d || !('value' in d) || !d.enumerable) return bad(at(path, k), 'NotPlainData');
    if (isArray) {
      if (!/^(0|[1-9]\d*)$/.test(k)) return bad(at(path, k), 'NotPlainData');
      elements += 1;
    } else if (jsonValueProblem(k, path)) return bad(path, 'NotPlainData');
    // defineProperty: a member named `__proto__` stays an ordinary member.
    Object.defineProperty(out, k, { value: copyJson(d.value, at(path, k), ancestors, bad), enumerable: true, writable: true, configurable: true });
  }
  // Sparse (including trailing holes): every index below `length` must be an own element.
  if (isArray && (elements !== length || (out as JsonValue[]).length !== length)) return bad(path, 'NotPlainData');
  ancestors.delete(v);
  return out;
}

interface Envelope {
  readonly requestId: string;
  readonly responseId: string;
  readonly binding: Obj;
  readonly answer: JsonValue;
}

/** Step 2: B2a §3 structure rules. Order: JSON-ness, members, `envelope`, IDs, `binding`. `answer` may be any JSON value. */
function parseEnvelope(submission: unknown): Envelope {
  const e = members(copyJson(submission, '', new Set()), '', ENVELOPE_MEMBERS, malformed);
  if (e.envelope !== RESPONSE_ENVELOPE) malformed('/envelope', 'WrongEnvelope');
  const requestId = nonEmpty(e.requestId!, '/requestId', malformed);
  const responseId = nonEmpty(e.responseId!, '/responseId', malformed);
  const binding = members(e.binding, '/binding', BINDING_MEMBERS, malformed);
  checkBinding(binding, '/binding', malformed);
  return { requestId, responseId, binding, answer: e.answer! };
}

// ---------- digests

/** `idHash` of the scheme and of each value as `unread` writes it: no numbers, and no two values with one form (R-ID-1, R-ID-2). */
const hashOf = (scheme: string, values: Obj): string => idHash({ scheme, ...(Object.fromEntries(Object.entries(values).map(([name, v]) => [name, unread(v)])) as { [name: string]: IdValue }) });

/** A structured digest of `projection` (whose `scheme` member is its domain separator; card P4.5). Shared with B6. */
export function structuredDigest(projection: { readonly scheme: string } & Obj, what: string, fail: (m: string) => never): StructuredDigest {
  const problem = jsonValueProblem(projection, what) ?? negativeZero(projection, what);
  if (problem) fail(`${problem}; the ${what} must be plain JSON that can be hashed without rewriting`);
  const { scheme, ...values } = projection;
  return { scheme, sha256: hashOf(scheme, values) };
}

/** -0 is written as 0, so it would share a fingerprint with 0 (B2b-P7 fingerprint input validity). */
function negativeZero(v: JsonValue, path: string): string | null {
  if (Object.is(v, -0)) return `${path}: -0`;
  if (v === null || typeof v !== 'object') return null;
  for (const [k, x] of Object.entries(v)) {
    const p = negativeZero(x, Array.isArray(v) ? `${path}[${k}]` : `${path}.${k}`);
    if (p) return p;
  }
  return null;
}

/** INTERNAL: B2a-P1 descriptor digest. Projection: scheme, prompt, answerType, answers; never the location or owning query. */
export function descriptorDigest(d: AssessmentDescriptor, fail: (m: string) => never): StructuredDigest {
  return structuredDigest({ scheme: DESCRIPTOR_DIGEST_SCHEME, prompt: d.prompt, answerType: d.answerType, answers: d.answers as unknown as JsonValue }, 'descriptor digest projection', fail);
}

/** B2a-P5: bare SHA-256 hex of the semantic payload, under the scheme of its envelope (card P4.5). */
const payloadDigest = (e: Envelope, actorId: string) =>
  hashOf(RESPONSE_ENVELOPE, { requestId: e.requestId, responseId: e.responseId, binding: e.binding, answer: e.answer, actorId });

// ---------- accepted-result ownership

/** Accepted results this validator returned, each with the exact package object and query it validated. Private. */
const acceptances = new WeakMap<object, { readonly package: object; readonly query: string }>();

/** INTERNAL (for B6): the query a genuine accepted result is bound to, or undefined. Reads no property of `value`. */
export const boundQuery = (value: unknown): string | undefined => (value !== null && typeof value === 'object' ? acceptances.get(value)?.query : undefined);

/**
 * INTERNAL (for B5): `value` itself, if it is an `accepted` result returned by this validator in
 * this process for exactly `pkg` (the same object, not an equal recompilation) and `query`.
 * Otherwise an AssessmentValidationConfigurationError: copied, fabricated or success-shaped values,
 * foreign packages and other queries never acquire the binding.
 */
export function boundAcceptance(value: unknown, pkg: object, query: string): AcceptedAssessment {
  const b = value !== null && typeof value === 'object' ? acceptances.get(value) : undefined;
  if (!b) throw new AssessmentValidationConfigurationError('not an accepted result of the assessment validator in this process (copied or fabricated values are never accepted)');
  if (b.package !== pkg) throw new AssessmentValidationConfigurationError('this accepted result belongs to another package object');
  if (b.query !== query) throw new AssessmentValidationConfigurationError(`this accepted result belongs to query ${JSON.stringify(b.query)}, not ${JSON.stringify(query)}`);
  return value as AcceptedAssessment;
}

// ---------- step 1: trusted harness state

/**
 * A trusted value or snapshot content as a strict plain-JSON copy, read once. Unlike the evaluator's
 * `capture`, nothing is dropped: a symbol key, an extra array member, an accessor or any other
 * non-JSON part is a configuration error at its pointer (B2b-P7 fingerprint input validity).
 */
export function strict(v: unknown, name: string, fail: (m: string) => never): JsonValue {
  return copyJson(v, '', new Set(), (path, problem) => fail(`${name}${path}: ${problem}; ${name} must be plain JSON, with nothing dropped or rewritten`));
}

/** Added to the message when content differs. Only a digest is registered, so the value that differs cannot be named. */
export const DATES_NOTE = '. The observed, recorded and stored-at dates of a typed record are part of the content: a snapshot sent again states them exactly as saved, and a change to any of them is a new snapshot';
const CONTENT_KINDS = { revisions: 'EvidenceRecord', retractions: 'Retraction', coverage: 'CoverageStatement', failures: 'AcquisitionFailure', rejectedItems: 'RejectedItem' } as const;
export type ContentList = keyof typeof CONTENT_KINDS;

/**
 * One list of snapshot content (card P3.15). A value made by the record builder is kept as it is, because a copy
 * of it would no longer be built; it must be of the list's kind. Its content is `snapshotContent`. Anything
 * else is a strict plain-data copy, as before (TEMPORARY P5.8), and is its own content. The list is read once.
 * What comes back is the list to pass on; a value that is no list comes back as its strict copy, and the
 * caller's own check reports it.
 */
export function strictContent(v: unknown, list: ContentList, name: string, fail: (m: string) => never): unknown {
  // The elements by descriptor, read once. Null when the list is not a plain array of data elements: the strict
  // copy of the whole list then reports what is wrong, with the message it always had.
  const elements = ((): unknown[] | null => {
    try {
      if (!Array.isArray(v) || Object.getPrototypeOf(v) !== Array.prototype) return null;
      const keys = Reflect.ownKeys(v);
      const length = Object.getOwnPropertyDescriptor(v, 'length')!.value as number;
      if (keys.length !== length + 1) return null;
      const out: unknown[] = [];
      for (let i = 0; i < length; i += 1) {
        const d = Object.getOwnPropertyDescriptor(v, String(i));
        if (!d || !('value' in d) || !d.enumerable) return null;
        out.push(d.value);
      }
      return out;
    } catch {
      return null;
    }
  })();
  if (elements === null || !elements.some((x) => builtKind(x) !== null)) return strict(elements ?? v, name, fail);
  return elements.map((x, i) => {
    const kind = builtKind(x);
    if (kind === null) return strict(x, `${name}/${i}`, fail);
    if (kind !== CONTENT_KINDS[list]) fail(`${name}/${i}: a built ${kind}, not an ${CONTENT_KINDS[list]}`);
    return x;
  });
}

/** The members of a plain object by descriptor, read once. Null when it is not a plain object of data members. */
function readOnce(v: unknown): { [k: string]: unknown } | null {
  try {
    if (v === null || typeof v !== 'object' || Array.isArray(v) || ![Object.prototype, null].includes(Object.getPrototypeOf(v))) return null;
    const out: { [k: string]: unknown } = {};
    for (const k of Reflect.ownKeys(v)) {
      const d = typeof k === 'string' ? Object.getOwnPropertyDescriptor(v, k) : undefined;
      if (!d || !('value' in d) || !d.enumerable) return null;
      Object.defineProperty(out, k as string, { value: d.value, enumerable: true });
    }
    return out;
  } catch {
    return null;
  }
}

/** Registered content as B6 takes it (`revisions`, `retractions`, `snapshot`), read once. Typed items are kept (card P3.15). */
export function strictRegistered(v: unknown, name: string, fail: (m: string) => never): unknown {
  const read = readOnce(v);
  if (read === null) return strict(v, name, fail);
  const take: { readonly [k: string]: (x: unknown) => unknown } = {
    revisions: (x) => strictContent(x, 'revisions', `${name}/revisions`, fail),
    retractions: (x) => strictContent(x, 'retractions', `${name}/retractions`, fail),
    snapshot: (x) => strictSnapshot(x, `${name}/snapshot`, fail),
  };
  const out: { [k: string]: unknown } = {};
  for (const [k, x] of Object.entries(read)) Object.defineProperty(out, k, { value: Object.hasOwn(take, k) ? take[k]!(x) : strict(x, `${name}/${k}`, fail), enumerable: true });
  return out;
}

/** The three statement lists of a snapshot, with its ID, read once. Typed statements are kept (card P3.15). */
export function strictSnapshot(v: unknown, name: string, fail: (m: string) => never): unknown {
  const read = readOnce(v);
  const lists = ['coverage', 'failures', 'rejectedItems'] as const;
  const typed = read !== null && lists.some((l) => Array.isArray(read[l]) && Object.getPrototypeOf(read[l]) === Array.prototype && (read[l] as unknown[]).some((x) => builtKind(x) !== null));
  // No typed statement: the strict copy, exactly as before. The checks that follow read the copy.
  if (!typed) return strict(read ?? v, name, fail);
  const rest = Object.fromEntries(Object.entries(read!).filter(([k]) => !(lists as readonly string[]).includes(k)));
  const out: { [k: string]: unknown } = { ...(strict(rest, name, fail) as Obj) };
  for (const l of lists) if (Object.hasOwn(read!, l)) out[l] = strictContent(read![l], l, `${name}/${l}`, fail);
  return out;
}

/** The content digest of a snapshot (B2b-P7), over `snapshotContent` of every item (card P3.15). Shared with B6. */
export function contentDigestOf(c: { readonly revisions: readonly unknown[]; readonly retractions: readonly unknown[]; readonly coverage: readonly unknown[]; readonly failures: readonly unknown[]; readonly rejectedItems: readonly unknown[] }, what: string, fail: (m: string) => never): StructuredDigest {
  const of = (items: readonly unknown[]) => items.map(snapshotContent);
  return structuredDigest({ scheme: SNAPSHOT_CONTENT_SCHEME, revisions: of(c.revisions), retractions: of(c.retractions), coverage: of(c.coverage), failures: of(c.failures), rejectedItems: of(c.rejectedItems) }, what, fail);
}

/** INTERNAL, shared with B6. */
export interface Registry {
  readonly entries: ReadonlyMap<string, SnapshotRegistryEntry>;
  /** The B2a ledger: union of all `accepted` lists, by `(requestId, responseId)`. */
  readonly ledger: ReadonlyMap<string, AcceptanceEntry>;
  /** requestId → its one accepted responseId. */
  readonly answered: ReadonlyMap<string, string>;
}
export const pairKey = (requestId: string, responseId: string) => valueKey([requestId, responseId]);
const acceptanceForm = (e: SnapshotRegistryEntry) =>
  valueKey({
    contentDigest: e.contentDigest as unknown as JsonValue,
    parent: e.parent,
    accepted: [...e.accepted].sort((a, b) => byCodeUnits(a.requestId, b.requestId) || byCodeUnits(a.responseId, b.responseId)) as unknown as JsonValue,
  });

/** B2b-P7 consistency rules (and B2a's ledger rules, which they subsume). Order-independent. */
export function checkRegistry(raw: JsonValue, requests: ReadonlyMap<string, AssessmentRequest>, fail: (m: string) => never): Registry {
  const bad: Bad = (path, problem) => fail(`registry${path}: ${problem}`);
  const entries = new Map<string, SnapshotRegistryEntry>();
  list(raw, '', bad).forEach((v, i) => {
    const p = `/${i}`;
    const e = members(v, p, ['snapshotId', 'contentDigest', 'parent', 'accepted'], bad);
    nonEmpty(e.snapshotId!, at(p, 'snapshotId'), bad);
    digest(e.contentDigest!, at(p, 'contentDigest'), bad);
    if (e.parent !== null) nonEmpty(e.parent!, at(p, 'parent'), bad);
    const pairs = new Set<string>();
    list(e.accepted, at(p, 'accepted'), bad).forEach((t, j) => {
      const tp = at(at(p, 'accepted'), j);
      const a = members(t, tp, ['requestId', 'responseId', 'payloadDigest'], bad);
      nonEmpty(a.requestId!, at(tp, 'requestId'), bad);
      nonEmpty(a.responseId!, at(tp, 'responseId'), bad);
      if (typeof a.payloadDigest !== 'string' || !HEX64.test(a.payloadDigest)) bad(at(tp, 'payloadDigest'), 'NotDigest');
      const k = pairKey(a.requestId as string, a.responseId as string);
      if (pairs.has(k)) fail(`registry${p}: acceptance (${a.requestId}, ${a.responseId}) listed twice in one entry`);
      pairs.add(k);
    });
    const entry = e as unknown as SnapshotRegistryEntry;
    const prev = entries.get(entry.snapshotId);
    // Same ID twice: deduplicated only if digest, parent and acceptance set are all equal.
    if (prev && acceptanceForm(prev) !== acceptanceForm(entry)) fail(`registry: two different entries for snapshot ${JSON.stringify(entry.snapshotId)}`);
    if (!prev) entries.set(entry.snapshotId, entry);
  });

  const ledger = new Map<string, AcceptanceEntry>();
  const answered = new Map<string, string>();
  for (const e of entries.values()) {
    for (const a of e.accepted) {
      const k = pairKey(a.requestId, a.responseId);
      if (ledger.has(k)) fail(`registry: acceptance (${a.requestId}, ${a.responseId}) is introduced by more than one snapshot`);
      const r = requests.get(a.requestId);
      if (!r) fail(`registry: acceptance names request ${JSON.stringify(a.requestId)}, which is not in the request set`);
      if (r!.originSnapshot !== e.parent) fail(`registry: acceptance of ${a.requestId} is in ${e.snapshotId}, whose parent is not the request's origin snapshot ${r!.originSnapshot}`);
      const other = answered.get(a.requestId);
      if (other !== undefined && other !== a.responseId) fail(`registry: request ${a.requestId} has two accepted responses`);
      ledger.set(k, a);
      answered.set(a.requestId, a.responseId);
    }
  }

  // Linear history: one root, registered parents, at most one child each, no cycles.
  const roots = [...entries.values()].filter((e) => e.parent === null);
  if (roots.length !== 1) fail(`registry: expected exactly one root snapshot, found ${roots.length}`);
  const children = new Map<string, string>();
  for (const e of entries.values()) {
    if (e.parent === null) continue;
    if (!entries.has(e.parent)) fail(`registry: parent ${JSON.stringify(e.parent)} of ${e.snapshotId} is not registered`);
    if (children.has(e.parent)) fail(`registry: snapshot ${e.parent} has two children`);
    children.set(e.parent, e.snapshotId);
  }
  for (const e of entries.values()) {
    let cur: SnapshotRegistryEntry | undefined = e;
    for (let n = 0; cur && cur.parent !== null; n += 1) {
      if (n > entries.size) fail(`registry: cycle through ${e.snapshotId}`);
      cur = entries.get(cur.parent);
    }
  }
  return { entries, ledger, answered };
}

/** INTERNAL, shared with B6: the trusted request set (B2a-P1 structure, unique IDs), from a strict copy. */
export function parseRequests(raw: JsonValue, fail: (m: string) => never): Map<string, AssessmentRequest> {
  const requests = new Map<string, AssessmentRequest>();
  const reqBad: Bad = (path, problem) => fail(`requests${path}: ${problem}`);
  list(raw, '', reqBad).forEach((v, i) => {
    // R7 §3.5 step 1: `originEncounter` present iff the key has no `encounter`, a well-formed EncounterBinding.
    const episodeOnly = v !== null && typeof v === 'object' && !Array.isArray(v) && !hasEncounter((v as Obj).needKey);
    const r = members(v, `/${i}`, ['requestId', ...BINDING_MEMBERS, ...(episodeOnly ? [ORIGIN] : [])], reqBad);
    const id = nonEmpty(r.requestId!, `/${i}/requestId`, reqBad);
    checkBinding(r, `/${i}`, reqBad);
    if (episodeOnly) {
      try {
        checkContext(r[ORIGIN] as unknown as EncounterBinding);
      } catch {
        fail(`requests/${i}/${ORIGIN}: ${JSON.stringify(r[ORIGIN])} is not a well-formed encounter binding ({"known": EncounterRef} or {"unknown": [causes]})`);
      }
    }
    if (requests.has(id)) fail(`requests: duplicate requestId ${JSON.stringify(id)}`);
    requests.set(id, r as unknown as AssessmentRequest);
  });
  return requests;
}

// ---------- the validator

type EvidenceQueryDeclaration = Extract<CompiledDeclaration<ExplicitAssertionContract>, { kind: 'EvidenceQuery' }>;

type AnyKey = NeedKey | EpisodeOnlyNeedKey;
/** `encounter` compares presence and value: an absent member is null, which no present (string) member equals. */
const NEED_KEY_COMPONENTS: readonly [NeedKeyComponent, (k: AnyKey) => unknown][] = [
  ['query', (k) => k.query],
  ['contractDigest', (k) => k.contractDigest],
  ['subject', (k) => k.subject],
  ['episode', (k) => k.episode],
  ['encounter', (k) => ('encounter' in k ? k.encounter : null)],
];
/** D-R7-5(a) equality: the same known EncounterRef, or both unknown (causes not compared). */
export const sameEncounterContext = (a: EncounterBinding, b: EncounterBinding) => ('known' in a ? 'known' in b && a.known === b.known : 'unknown' in b);
const BINDING_COMPONENTS: readonly [BindingComponent, (b: AssessmentBinding) => unknown][] = [
  ...NEED_KEY_COMPONENTS.map(([n, g]) => [n, (b: AssessmentBinding) => g(b.needKey)] as [BindingComponent, (b: AssessmentBinding) => unknown]),
  ['descriptorDigest', (b) => b.descriptorDigest],
  ['originSnapshot', (b) => b.originSnapshot],
];

/**
 * B2a §3, steps 1–15 in order; the first returning or throwing step decides. Step 1 throws for
 * query-independent harness defects only; query-dependent defects throw where they are discovered
 * (digests at steps 9–10, the Need recomputation at step 12). Replay (4–5) precedes every currency
 * check (6–12), so an exact resubmission after the next snapshot exists stays `duplicate`.
 */
export function validateAssessmentResponse(input: AssessmentValidationInput): AssessmentValidationResult {
  const fail = (m: string): never => {
    throw new AssessmentValidationConfigurationError(m);
  };
  const out = <T extends object>(r: T) => detach({ experimental: EXPERIMENTAL, ...r }) as unknown as AssessmentValidationResult;

  // 1. Query-independent configuration, each caller value read once.
  const f = readFields(input, INPUT_FIELDS, 'authored settings come only from the package; trusted state only from requests, registry and actor', fail);
  const pkg = f.get('package') as CompiledPackage;
  const kind = compiledKind(pkg);
  if (kind === 'PreviewPackage') fail('preview packages are rejected: an authoring hole is never an answerable request');
  if (kind !== 'CompiledPackage') fail('package must be a CompiledPackage produced by experimentalCompile in this process');
  // Fingerprinted content (records, retractions, snapshot statements) is copied strictly first, so
  // nothing can disappear before the content digest; captureInput then validates and freezes those
  // copies. Contexts and subject are not snapshot content: they keep the evaluator's own capture and
  // query-bound checks (B2a F2: a context defect is discovered at step 12).
  const run = captureInput(
    { subject: f.get('subject'), revisions: strictContent(f.get('revisions'), 'revisions', 'revisions', fail), retractions: strictContent(f.get('retractions'), 'retractions', 'retractions', fail), contextEncounter: f.get('contextEncounter'), contextEpisode: f.get('contextEpisode'), snapshot: strictSnapshot(f.get('snapshot'), 'snapshot', fail) } as unknown as RawExecutionInput,
    fail,
  );

  const requests = parseRequests(strict(f.get('requests'), 'requests', fail), fail);

  const registry = checkRegistry(strict(f.get('registry'), 'registry', fail), requests, fail);
  for (const r of requests.values()) if (!registry.entries.has(r.originSnapshot)) fail(`requests: origin snapshot ${JSON.stringify(r.originSnapshot)} of ${r.requestId} is not registered`);

  const actBad: Bad = (path, problem) => fail(`actor${path}: ${problem}`);
  const a = members(strict(f.get('actor'), 'actor', fail), '', ['actorId', 'grants'], actBad);
  const actorId = nonEmpty(a.actorId!, '/actorId', actBad);
  const grants = list(a.grants, '/grants', actBad).map((g, i) => {
    const m = members(g, `/grants/${i}`, ['action', 'subject'], actBad);
    return { action: str(m.action!, `/grants/${i}/action`, actBad), subject: str(m.subject!, `/grants/${i}/subject`, actBad) };
  });

  // Snapshot-content binding (B2b-P7): the current content must equal what its ID was registered with.
  const contentDigest = contentDigestOf({ revisions: run.revisions, retractions: run.retractions, ...run.snapshot }, 'snapshot content', fail);
  const registered = registry.entries.get(run.snapshot.id);
  if (!registered) fail(`snapshot ${JSON.stringify(run.snapshot.id)} is not registered`);
  if (!same(registered!.contentDigest, contentDigest)) fail(`snapshot ${JSON.stringify(run.snapshot.id)} content differs from the content registered under that ID${DATES_NOTE}`);

  // 2. Structure.
  let env: Envelope;
  try {
    env = parseEnvelope(f.get('submission'));
  } catch (e) {
    if (e instanceof Malformed) return out({ outcome: 'malformed', path: e.path, problem: e.problem });
    throw e;
  }

  // 3. Lookup.
  const request = requests.get(env.requestId);
  if (!request) return out({ outcome: 'rejected', reason: 'UnknownRequest' });

  // 4–5. Replay and one accepted response per request (B2a-P5).
  const digestOfPayload = payloadDigest(env, actorId);
  const prior = registry.ledger.get(pairKey(env.requestId, env.responseId));
  if (prior) {
    return prior.payloadDigest === digestOfPayload
      ? out({ outcome: 'duplicate', requestId: env.requestId, responseId: env.responseId })
      : out({ outcome: 'rejected', reason: 'ResponseIdCollision' });
  }
  if (registry.answered.has(env.requestId)) return out({ outcome: 'rejected', reason: 'RequestAlreadyAnswered' });

  // 6. Binding echo versus the trusted request record.
  const components = BINDING_COMPONENTS.filter(([, g]) => !same(g(env.binding as unknown as AssessmentBinding), g(request))).map(([n]) => n);
  if (components.length > 0) return out({ outcome: 'rejected', reason: 'BindingMismatch', components });

  // 7–8. The request's query in the current program, before any digest.
  if (request.needKey.query.package !== pkg.packageId) return out({ outcome: 'rejected', reason: 'WrongPackage' });
  const decl = pkg.declarations.find((d) => d.id === request.needKey.query.id);
  if (!decl || decl.kind !== 'EvidenceQuery') return out({ outcome: 'rejected', reason: 'QueryNotInProgram' });
  const query = decl as EvidenceQueryDeclaration;

  // 9. Contract (B2a-P4, PA-014c).
  const projection = contractDigestProjection(pkg, query);
  const projectionProblem = jsonValueProblem(projection, 'projection');
  if (projectionProblem) fail(`${projectionProblem}; an evidence rule must be valid Unicode to have a digest`);
  const current: ContractDigest = contractDigest(projection);
  if (!same(current, request.needKey.contractDigest)) return out({ outcome: 'rejected', reason: 'StaleContract' });

  // 10. Descriptor (B2a-P4, PA-014q): the question asked must be the question now authored.
  if (!query.assessment || !same(descriptorDigest(query.assessment, fail), request.descriptorDigest)) return out({ outcome: 'rejected', reason: 'StaleDescriptor' });

  // 11. Exact origin snapshot (B2a-P6).
  if (run.snapshot.id !== request.originSnapshot) return out({ outcome: 'rejected', reason: 'StaleSnapshot' });

  // 12. The request's evidence Need must still be current, recomputed from the same captured input.
  // QueryNeedConfigurationError propagates unchanged: never malformed, rejected or patient uncertainty.
  const need = queryNeed({ package: pkg, query: query.id, subject: run.subject, revisions: run.revisions, retractions: run.retractions, contextEpisode: run.contextEpisode, contextEncounter: run.contextEncounter, snapshot: run.snapshot }).need;
  if (need.kind === 'none') return out({ outcome: 'rejected', reason: 'NoCurrentNeed', current: { kind: 'none' } });
  if (need.kind === 'deferred') return out({ outcome: 'rejected', reason: 'NoCurrentNeed', current: { kind: 'deferred', unresolvedBindings: need.unresolvedBindings } });
  // Exact key shape. The contract digest (step 9) fixes the authored mode, so a request key whose shape
  // contradicts it cannot have been issued for this contract: an inconsistent harness record, in either
  // direction. Never compared member by member, never decided from the responder's echo.
  const currentKey = need.key;
  if ('encounter' in currentKey !== 'encounter' in request.needKey) {
    return fail(
      'encounter' in currentKey
        ? `${query.id}: the current Need key has an encounter member (same-encounter contract), but the trusted request's key has none: inconsistent request record`
        : `${query.id}: the current Need key is episode-only (no encounter member), but the trusted request's key has one: inconsistent request record`,
    );
  }
  const differs = NEED_KEY_COMPONENTS.filter(([, g]) => !same(g(currentKey), g(request.needKey))).map(([n]) => n);
  if (differs.length > 0) return out({ outcome: 'rejected', reason: 'NoCurrentNeed', current: { kind: 'evidence', differs } });

  // 12a. Episode-only requests only (D-R7-5(a)): answered in the encounter context it was asked in.
  // Same-encounter keys already forced it at step 12. A rejection writes and requests nothing.
  if (request.originEncounter && !sameEncounterContext(request.originEncounter, run.contextEncounter as EncounterBinding)) {
    return out({ outcome: 'rejected', reason: 'OriginEncounterChanged' });
  }

  // 13. Authority comes only from the trusted context.
  if (!grants.some((g) => g.action === RESPOND_ACTION && g.subject === request.needKey.subject)) return out({ outcome: 'rejected', reason: 'Unauthorized' });

  // 14. Exact token of the compiled descriptor: no folding, coercion or enum names.
  const answers = query.assessment.answers as unknown as Readonly<Record<string, { readonly enum: string }>>;
  if (typeof env.answer !== 'string' || !own(answers, env.answer)) return out({ outcome: 'rejected', reason: 'AnswerNotInDescriptor' });
  const reportedAssertion = ASSERTIONS[answers[env.answer]!.enum];
  // Unreachable: the compiler admits only the fixed B1-P1 mapping.
  if (!reportedAssertion) throw new Error(`unsupported compiled answer target ${answers[env.answer]!.enum}`);

  // 15. Accepted, bound to this exact package object and query.
  const accepted = out({
    outcome: 'accepted',
    requestId: env.requestId,
    responseId: env.responseId,
    needKey: request.needKey,
    descriptorDigest: request.descriptorDigest,
    originSnapshot: request.originSnapshot,
    // The request's recorded origin (never the validation context), only for episode-only requests.
    ...(request.originEncounter ? { originEncounter: request.originEncounter } : {}),
    actorId,
    answer: env.answer,
    reportedAssertion,
    payloadDigest: digestOfPayload,
  });
  acceptances.set(accepted, { package: pkg, query: query.id });
  return accepted;
}
