/**
 * EXPERIMENTAL, NONCLINICAL. Bounded I6 slices: one compiled program with one or more complete
 * EvidenceQueries, executed over their evidence COMPUTED from raw records (first-program contract
 * §8 I6, "Raw-input execution boundary").
 *
 * The queries and every authored setting come from the compiled package; the caller gives only one
 * runtime envelope, shared by every query. For each query, S1–S4 run in `selectForQuery` from that
 * query's own contract, and S6 in `queryEvidence`; nothing is shared between queries except the
 * runtime inputs. The program runs in the isolated executor's own evaluator, given those evidence
 * objects unchanged.
 *
 * Identity: the evaluator is generic over the reference type, so references stay structured
 * `NodeRef`s (variant digests included) through `evidenceValue`, `all`, Predicates and Findings, and
 * are deduplicated and ordered by `compareNodes` (contract §5.3). Display labels appear only in trace
 * text. No token or string bridge exists.
 *
 * No Need, acquisition or multi-query preview runs here.
 *
 * `executePreviewFromRawRecords` is the preview counterpart (first-program contract §8, "Raw-input
 * preview boundary"): one PreviewPackage with exactly one query. A holed query runs the existing
 * preview-query evaluator and stays a marker (no Evidence<Boolean>). A complete query runs the full
 * S1–S6 pipeline through a private selection bound to the exact preview package and query
 * (`selectForPreviewCompleteQuery`). Either way the same program evaluator keeps every authoring
 * marker through its dependent expressions, and publication stays blocked.
 */
import { builtKind } from '../record/build';
import { contractHoles } from '../compile/markers';
import { compiledKind, detach } from '../compile/registry';
import type { CompiledPackage } from '../compile/types';
import { accountFor, accountForUnread, type ItemAccounting } from '../account';
import { checkSnapshot, selectWithSettings, selectionEvaluation, selectForPreviewCompleteQuery, selectForQuery, QuerySelectionConfigurationError, type EvaluationSnapshot, type QuerySelectionInput } from '../bound';
import type { PreviewPackage } from '../compile/types';
import { evaluatePreviewQuery, PreviewEvaluationConfigurationError, type PreviewQueryResult } from '../preview';
import { MAX_JSON_DEPTH } from '../s1/payload';
import type { NodeRef } from '../s1/types';
import { compareNodes } from '../s6/base';
import { compareCodePoints } from '../s1/resolve';
import { queryEvidence, QueryEvidenceConfigurationError, type QueryEvidence, type QueryEvidenceResult } from '../s6/evidence';
import { EncounterCheckConfigurationError } from '../s3/encounter';
import { EpisodeCheckConfigurationError } from '../s3/episode';
import { evaluateProgram, type RefOps } from './execute';
import type { DecisionValue, FindingAttributes, Marker, RecommendationOutput, RecommendationPreviewOutput, TraceEntry } from './types';

/** Invalid API input or unsupported program scope. Never patient uncertainty. */
export class RawExecutionConfigurationError extends Error {}

/**
 * The configuration errors the stages below the raw entry points raise for caller input: query-bound
 * selection and query evidence (each already normalizing its own sub-stages), and the S3 encounter
 * and episode checks, which validate the caller's context bindings inside admissibility and are not
 * wrapped by selection. Every other stage configuration error (S2, assertion kind, combined
 * admissibility, S4, S5) can only come from inputs the engine itself built from the compiled package,
 * so it is an engine defect and propagates unchanged.
 */
const STAGE_CONFIGURATION_ERRORS = [QuerySelectionConfigurationError, QueryEvidenceConfigurationError, EncounterCheckConfigurationError, EpisodeCheckConfigurationError] as const;
/** Preview also runs the preview-query evaluator for holed queries. */
const PREVIEW_STAGE_CONFIGURATION_ERRORS = [...STAGE_CONFIGURATION_ERRORS, PreviewEvaluationConfigurationError] as const;

/** The runtime inputs of query-bound selection. The query, sources, authority, terminology, admissibility, criteria and policy come from the package. */
export type RawExecutionInput = Omit<QuerySelectionInput, 'package' | 'query' | 'snapshot'> & { readonly snapshot: NonNullable<QuerySelectionInput['snapshot']> };

/** Decision outputs with structured references. */
export type RawDecisionOutput =
  | { readonly decision: DecisionValue; readonly supportingEvidenceIds: readonly NodeRef[] }
  | { readonly decision: DecisionValue; readonly candidateEvidenceIds: readonly NodeRef[] };
export type RawFindingOutput = (
  | { readonly status: DecisionValue; readonly supportingEvidenceIds: readonly NodeRef[] }
  | { readonly status: DecisionValue; readonly candidateEvidenceIds: readonly NodeRef[] }
) & { readonly urgency?: { readonly marker: Marker } };
/** The query's output is the computed evidence object itself (with `provenance` when Known). */
export type RawQueryOutput = { readonly evidence: QueryEvidence; readonly origin: 'computed' };
export type RawProgramOutput = RawDecisionOutput | RawFindingOutput | RawQueryOutput | RecommendationOutput<NodeRef>;

interface RawExecutionCommon {
  readonly outcome: 'Executed';
  readonly experimental: 'nonclinical-ppl-raw-input-execution-v0';
  readonly mode: 'normal';
  readonly packageId: string;
  /** The one snapshot ID every query read. */
  readonly snapshot: string;
  readonly outputs: { readonly [output: string]: RawProgramOutput };
  readonly findingAttributes: { readonly [findingId: string]: FindingAttributes };
  /** Program trace (contract §4). `result` and `because` are display text; identities are in `outputs`. */
  readonly trace: readonly TraceEntry[];
  /** Every record the run was given, once for each evidence item, in the order of the item IDs (card P6.1, SPEC R-FIX-3). It explains the results and changes none. */
  readonly recordAccounting: readonly ItemAccounting[];
  /** Every rejected item the run was given (card P6.2a). */
  readonly rejectedItems: readonly RejectedItemLine[];
}

/**
 * Discriminated by `scope`. A one-query program keeps the original shape exactly; a program with
 * several queries has no singular `query`/`queryEvidence` and lists every query's result instead.
 */
export type RawExecutionResult = RawExecutionCommon & (
  | {
      readonly scope: 'one-query-program-from-raw-records';
      readonly query: string;
      /** The `experimentalQueryEvidence` result the program read, unchanged (its S6 trace included). */
      readonly queryEvidence: QueryEvidenceResult;
      readonly notRun: readonly ['Needs', 'Acquisition', 'Preview', 'MultiQuery'];
    }
  | {
      readonly scope: 'multi-query-program-from-raw-records';
      /** Every EvidenceQuery ID of the package, code-point order. */
      readonly queries: readonly string[];
      /**
       * One `experimentalQueryEvidence` result per query, unchanged (its own `query`, evidence,
       * provenance and S6 trace), in the order of `queries`. A list, not an object keyed by ID.
       */
      readonly queryEvidenceResults: readonly QueryEvidenceResult[];
      readonly notRun: readonly ['Needs', 'Acquisition', 'Preview'];
    }
);
export type RawSingleQueryExecutionResult = Extract<RawExecutionResult, { readonly scope: 'one-query-program-from-raw-records' }>;
export type RawMultiQueryExecutionResult = Extract<RawExecutionResult, { readonly scope: 'multi-query-program-from-raw-records' }>;

const RUNTIME_FIELDS = ['subject', 'revisions', 'retractions', 'contextEncounter', 'contextEpisode', 'snapshot'];

/**
 * INTERNAL, shared with Need identity. A stable copy of one runtime value (a record, a retraction or a context), read once, so every
 * query sees the same data. Own string-keyed data properties are copied (enumerability, array holes,
 * cycles and `null` prototypes kept), so S1 still judges the copy exactly as it would the original:
 * a cycle stays a cycle, and a container deeper than S1's limit becomes an empty container of the
 * same kind, which S1 rejects at the same path without reading it. Accessors and non-plain
 * prototypes (which could carry inherited accessors) are rejected without invoking anything, and so
 * are functions: canonicalization would call a function-valued `toJSON`, and a function's answer can
 * change between reads. A data member named `toJSON` holding a JSON value stays ordinary data.
 * Symbol-keyed members are dropped: S1 and S3 never read them. Only the copies are frozen.

 * ponytail: shared acyclic objects are copied once per path, so a deliberately shared DAG costs as
 * much here as S1's own per-path representability walk already does; memoize if that ever matters.
 */
export function capture(v: unknown, path: string, fail: (m: string) => never, ancestors: Map<object, object> = new Map()): unknown {
  if (typeof v === 'function') fail(`${path} is a function; runtime records and contexts must be plain data`);
  if (v === null || typeof v !== 'object') return v;
  const back = ancestors.get(v);
  if (back) return back;
  const isArray = Array.isArray(v);
  const proto = Object.getPrototypeOf(v);
  if (isArray ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) fail(`${path} is not a plain ${isArray ? 'array' : 'object'}; runtime records and contexts must be plain data`);
  const out: object = isArray ? new Array((v as unknown[]).length) : Object.create(proto);
  // S1 rejects a container this deep before reading it (MAX_JSON_DEPTH); nothing below is read.
  if (ancestors.size >= MAX_JSON_DEPTH) return Object.freeze(out);
  ancestors.set(v, out);
  for (const k of Object.getOwnPropertyNames(v)) {
    if (isArray && k === 'length') continue;
    const d = Object.getOwnPropertyDescriptor(v, k);
    if (!d) continue; // a proxy listing a key it does not have: nothing to read
    const at = isArray && /^(0|[1-9]\d*)$/.test(k) ? `${path}[${k}]` : `${path}.${k}`;
    if (!('value' in d)) fail(`${at} is an accessor; runtime records and contexts must hold data properties only`);
    Object.defineProperty(out, k, { value: capture(d.value, at, fail, ancestors), enumerable: d.enumerable, writable: false, configurable: false });
  }
  ancestors.delete(v);
  return Object.freeze(out);
}

/** A record list copied once: each element captured on its own (S1 judges each occurrence from level 1), holes kept. */
function captureList(v: unknown, name: string, fail: (m: string) => never): readonly unknown[] {
  if (!Array.isArray(v) || Object.getPrototypeOf(v) !== Array.prototype) return fail(`${name} must be a plain array`);
  const out: unknown[] = new Array(v.length);
  for (let i = 0; i < v.length; i += 1) {
    const d = Object.getOwnPropertyDescriptor(v, i);
    // A typed record is frozen by its builder and is known only by being that exact object, so it is kept, not copied.
    if (!d || !('value' in d) || builtKind(d.value) === null) return fail(`${name}[${i}] was not made by the builder in src/record/build.ts`);
    out[i] = d.value;
  }
  return Object.freeze(out);
}

/**
 * INTERNAL, shared with query Needs. The runtime input of one raw-input call, read once before anything runs: records, retractions and
 * contexts captured, the snapshot validated and detached. No caller-owned object is frozen or read again.
 */
export function captureInput(input: RawExecutionInput, fail: (m: string) => never) {
  return Object.freeze({
    subject: input.subject,
    revisions: captureList(input.revisions, 'revisions', fail) as RawExecutionInput['revisions'],
    retractions: captureList(input.retractions, 'retractions', fail) as RawExecutionInput['retractions'],
    contextEncounter: capture(input.contextEncounter, 'contextEncounter', fail) as RawExecutionInput['contextEncounter'],
    contextEpisode: capture(input.contextEpisode, 'contextEpisode', fail) as RawExecutionInput['contextEpisode'],
    snapshot: checkSnapshot(input.snapshot, fail),
  });
}

const nodeLabel = (n: NodeRef) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}${n.digest ? `#${n.digest}` : ''}`;
/** Structured identity (§5.3 tuple, digest included); the label is display only. */
export const NODE_REFS: RefOps<NodeRef> = { kind: 'node-refs', compare: compareNodes, label: nodeLabel };

/** A rejected item as the result carries it (card P6.2a). `current` is false for one stated for another snapshot, or for none that can be read. */
export interface RejectedItemLine {
  readonly id: string;
  /** Null when no reason was stated; `unreadable` when one was sent and could not be read. */
  readonly reason: string | null | { readonly unreadable: string };
  readonly current: boolean;
}

/** Every rejected item that was sent, in the order sent. Nothing that was sent goes unlisted, whatever was evaluated. */
export const rejectedItemsOf = (snapshot: EvaluationSnapshot): readonly RejectedItemLine[] =>
  snapshot.rejectedItems.map((item) => ({
    id: item.id,
    reason: item.reason.state === 'present' ? item.reason.value : item.reason.state === 'absent' ? null : { unreadable: item.reason.text },
    current: item.appliesTo.state === 'present' && item.appliesTo.value === snapshot.id,
  }));

export function executeFromRawRecords(pkg: CompiledPackage, input: RawExecutionInput): RawExecutionResult {
  const fail = (m: string): never => {
    throw new RawExecutionConfigurationError(m);
  };
  const kind = compiledKind(pkg);
  if (kind === 'PreviewPackage') fail('preview packages are not executed here');
  if (kind !== 'CompiledPackage') fail('expected a CompiledPackage produced by compileText in this process');
  if (input === null || typeof input !== 'object') fail('input must be an object');
  const extra = Object.keys(input).filter((k) => !RUNTIME_FIELDS.includes(k));
  // In particular a query, supplied results, evidence, decisions, stage results, IDs or authored settings.
  if (extra.length > 0) fail(`unexpected input field(s) ${extra.join(', ')}; the query and its answer come only from the package and the raw records`);
  if (input.snapshot === undefined) fail('a snapshot is required: query evidence needs its coverage, failure and rejected-item statements');
  const queries = pkg.declarations.filter((d) => d.kind === 'EvidenceQuery');
  if (queries.length === 0) fail('this slice executes one or more EvidenceQueries; the package has 0');
  for (const q of queries) if (contractHoles(q.contract).length > 0) fail(`'${q.id}' is not complete`);

  // One evaluation input for every query, read once before any query runs.
  const shared = captureInput(input, fail);

  // Every query, each from its own contract: a fresh selection and S6 per query, nothing reused.
  // Any configuration error fails the whole call; no partial program is returned.
  const results: QueryEvidenceResult[] = [];
  const recordAccounting: ItemAccounting[] = [];
  try {
    for (const q of queries) {
      const s4 = selectForQuery({ ...shared, package: pkg, query: q.id });
      const result = queryEvidence({ package: pkg, query: q.id, s4 });
      results.push(result);
      const { s1, settings } = selectionEvaluation(s4)!;
      recordAccounting.push(accountFor(q.id, settings.sources, s1, s4, result));
    }
  } catch (e) {
    // The original error is kept as `cause`, with its message; anything else is a defect and propagates as is.
    if (STAGE_CONFIGURATION_ERRORS.some((c) => e instanceof c)) throw new RawExecutionConfigurationError((e as Error).message, { cause: e });
    throw e;
  }
  // A Map: query IDs such as `__proto__` stay ordinary keys.
  const program = evaluateProgram(pkg, new Map(results.map((r) => [r.query, r.evidence])), NODE_REFS, 'computed');
  const common = {
    outcome: 'Executed',
    experimental: 'nonclinical-ppl-raw-input-execution-v0',
    mode: 'normal',
    packageId: pkg.packageId,
    snapshot: shared.snapshot.id,
    ...program,
    recordAccounting: recordAccounting.sort((a, b) => compareCodePoints(a.query, b.query)),
    rejectedItems: rejectedItemsOf(shared.snapshot),
  } as const;
  if (results.length === 1) {
    return detach({ ...common, scope: 'one-query-program-from-raw-records', query: results[0]!.query, queryEvidence: results[0]!, notRun: ['Needs', 'Acquisition', 'Preview', 'MultiQuery'] } as unknown as RawExecutionResult);
  }
  const ordered = [...results].sort((a, b) => compareCodePoints(a.query, b.query));
  return detach({
    ...common,
    scope: 'multi-query-program-from-raw-records',
    queries: ordered.map((r) => r.query),
    queryEvidenceResults: ordered,
    notRun: ['Needs', 'Acquisition', 'Preview'],
  } as unknown as RawExecutionResult);
}

// ---------- preview (bounded I6 slice: one or more queries, each holed or complete)

/** Invalid API input or unsupported preview scope. Never an authoring marker and never patient uncertainty. */
export class RawPreviewConfigurationError extends Error {}

/** A holed query's program output: its marker and the stages its preview-query evaluation actually ran. */
export type RawPreviewQueryOutput = { readonly marker: Marker; readonly stagesRun: readonly [] | readonly ['S1', 'S2', 'S3', 'S4', 'S5'] };
export type RawPreviewOutput =
  | RawPreviewQueryOutput
  | RawQueryOutput
  | { readonly marker: Marker }
  | RawDecisionOutput
  | RawFindingOutput
  | { readonly status: { readonly marker: Marker }; readonly urgency?: { readonly marker: Marker } }
  | RecommendationPreviewOutput<NodeRef>;

/** Never run for a holed query (after the evidence stages missing from its `stagesRun`). */
const HOLED_QUERY_NOT_RUN = ['Classification', 'PossibleClasses', 'S6', 'QueryEvidence'] as const;
const COMPLETE_STAGES = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6'] as const;

/**
 * One query's own preview result. `queryAuthoring` is read from its compiled contract, never from
 * its evidence (a complete query can be Unresolved for this patient). Stages run and snapshot
 * statement handling are per query: a mixed program has no single answer for either.
 */
export type RawPreviewQueryResult =
  | {
      readonly query: string;
      /** The query has an authoring hole: partial results and markers only, no Evidence<Boolean>. */
      readonly queryAuthoring: 'Incomplete';
      /** Validated as input only: no S6 coverage resolution ran for this query. */
      readonly snapshotStatements: 'ValidatedNotRead';
      /** The `experimentalEvaluatePreviewQuery` result over the captured input, unchanged (structured NodeRefs). */
      readonly previewQuery: PreviewQueryResult;
      readonly stagesRun: PreviewQueryResult['stagesRun'];
      /** The evidence stages missing from `stagesRun`, then classification, possible classes, S6 and query evidence. */
      readonly notRun: readonly string[];
    }
  | {
      readonly query: string;
      /** The query is complete: its evidence was computed by the full pipeline. */
      readonly queryAuthoring: 'Complete';
      /** Coverage, failure and rejected-item statements were read by this query's S6 gap relevance. */
      readonly snapshotStatements: 'ReadByS6';
      /** The query evidence result the program read, unchanged (its S6 trace included). */
      readonly queryEvidence: QueryEvidenceResult;
      readonly stagesRun: typeof COMPLETE_STAGES;
      readonly notRun: readonly [];
    };

interface RawPreviewCommon {
  readonly outcome: 'Executed';
  readonly experimental: 'nonclinical-ppl-raw-input-preview-v0';
  readonly mode: 'preview';
  readonly publication: 'Blocked';
  readonly packageId: string;
  /** The snapshot ID. */
  readonly snapshot: string;
  /** The compiler's static markers and inspectable attributes, unchanged. */
  readonly markers: PreviewPackage['markers'];
  readonly inspectable: PreviewPackage['inspectable'];
  readonly outputs: { readonly [output: string]: RawPreviewOutput };
  readonly findingAttributes: { readonly [findingId: string]: FindingAttributes };
  /** Program trace. Each query's entry states what ran; its stage results are in its `previewQuery` or `queryEvidence`. */
  readonly trace: readonly TraceEntry[];
  /** As in a normal run (card P6.1). An item with an undecided part is accounted for as far as its stages ran (card P6.2a). */
  readonly recordAccounting: readonly ItemAccounting[];
  /** Every rejected item the run was given (card P6.2a). */
  readonly rejectedItems: readonly RejectedItemLine[];
  readonly notRun: readonly string[];
  readonly remainingScope: string;
}

/**
 * One query: the original shape, unchanged, discriminated by the query's AUTHORING state.
 * Several queries: `scope` 'multi-query-program-preview-from-raw-records', with one
 * `RawPreviewQueryResult` per query in `queryPreviewResults` (code-point order of query IDs).
 */
export type RawPreviewResult = RawPreviewCommon & (
  | ({ readonly scope: 'one-query-program-preview-from-raw-records'; readonly query: string } & (
  | {
      /** The query has an authoring hole: partial results and markers only, no Evidence<Boolean>. */
      readonly queryAuthoring: 'Incomplete';
      /** Validated as input only: no S6 coverage resolution ran. */
      readonly snapshotStatements: 'ValidatedNotRead';
      /** The `experimentalEvaluatePreviewQuery` result of these inputs, unchanged (structured NodeRefs). */
      readonly previewQuery: PreviewQueryResult;
      readonly stagesRun: PreviewQueryResult['stagesRun'];
    }
  | {
      /** The query is complete: its evidence was computed by the full pipeline. */
      readonly queryAuthoring: 'Complete';
      /** Coverage, failure and rejected-item statements were read by S6 gap relevance. */
      readonly snapshotStatements: 'ReadByS6';
      /** The query evidence result the program read, unchanged (its S6 trace included). */
      readonly queryEvidence: QueryEvidenceResult;
      readonly stagesRun: typeof COMPLETE_STAGES;
    }
  ))
  | {
      readonly scope: 'multi-query-program-preview-from-raw-records';
      /** Every EvidenceQuery ID, in code-point order. */
      readonly queries: readonly string[];
      /** One result per query, in the order of `queries`. */
      readonly queryPreviewResults: readonly RawPreviewQueryResult[];
    }
);

export function executePreviewFromRawRecords(pkg: PreviewPackage, input: RawExecutionInput): RawPreviewResult {
  const fail = (m: string): never => {
    throw new RawPreviewConfigurationError(m);
  };
  const kind = compiledKind(pkg);
  if (kind === 'CompiledPackage') fail('a CompiledPackage is executed by experimentalExecuteFromRecords; this entry point takes a PreviewPackage');
  if (kind !== 'PreviewPackage') fail('expected a PreviewPackage produced by compileTextPreview in this process');
  if (input === null || typeof input !== 'object') fail('input must be an object');
  const extra = Object.keys(input).filter((k) => !RUNTIME_FIELDS.includes(k));
  // In particular a query, supplied results, markers, decisions, stage results, token maps or authored settings.
  if (extra.length > 0) fail(`unexpected input field(s) ${extra.join(', ')}; the query, its markers and settings come only from the package`);
  if (input.snapshot === undefined) fail('a snapshot is required');
  // Read once, as in normal execution; a whole-contract hole still runs no stage on it.
  const captured = captureInput(input, fail);
  const snapshot: EvaluationSnapshot = captured.snapshot;
  const queries = pkg.declarations.filter((d) => d.kind === 'EvidenceQuery');
  if (queries.length === 0) fail('this slice previews one or more EvidenceQueries; the package has 0');
  const common = {
    outcome: 'Executed',
    experimental: 'nonclinical-ppl-raw-input-preview-v0',
    mode: 'preview',
    publication: 'Blocked',
    packageId: pkg.packageId,
    snapshot: snapshot.id,
    markers: pkg.markers,
    inspectable: pkg.inspectable,
    rejectedItems: rejectedItemsOf(snapshot),
  } as const;
  const remainingScope = 'One or more EvidenceQueries, each holed or complete. Programs with zero queries, Needs and acquisition are not executed here.';

  // Every query from its own compiled contract over the one captured input: a fresh selection per
  // query, nothing reused. The branch is the query's authoring state only; holes elsewhere in the
  // program (another query included) do not affect it. Any configuration error fails the whole call.
  const { snapshot: _validated, ...runtime } = captured;
  const results: RawPreviewQueryResult[] = [];
  const recordAccounting: ItemAccounting[] = [];
  try {
    for (const q of queries) {
      if (contractHoles(q.contract).length === 0) {
        const s4 = selectForPreviewCompleteQuery(pkg, q.id, captured, fail);
        // Type-level only: the runtime gate (queryContract) accepts this PreviewPackage solely with the s4 bound to it above.
        const ev = queryEvidence({ package: pkg as unknown as CompiledPackage, query: q.id, s4 });
        results.push({ query: q.id, queryAuthoring: 'Complete', snapshotStatements: 'ReadByS6', queryEvidence: ev, stagesRun: COMPLETE_STAGES, notRun: [] });
        const { s1, settings } = selectionEvaluation(s4)!;
        recordAccounting.push(accountFor(q.id, settings.sources, s1, s4, ev));
      } else {
        const pq = evaluatePreviewQuery({ ...runtime, package: pkg, query: q.id });
        const ran: readonly string[] = pq.stagesRun;
        const notRun = [...['S1', 'S2', 'S3', 'S4', 'S5'].filter((x) => !ran.includes(x)), ...HOLED_QUERY_NOT_RUN];
        results.push({ query: q.id, queryAuthoring: 'Incomplete', snapshotStatements: 'ValidatedNotRead', previewQuery: pq, stagesRun: pq.stagesRun, notRun });
        // The records of an item with an undecided part are accounted for as far as its stages ran (card P6.2a).
        if (q.contract.kind === 'hole') recordAccounting.push(accountForUnread(q.id, runtime.revisions.length, runtime.retractions.length));
        else {
          const { s1, s4 } = selectWithSettings(q.contract, pkg.valueSets, runtime, fail);
          recordAccounting.push(accountFor(q.id, q.contract.sources, s1, s4, null));
        }
      }
    }
  } catch (e) {
    // As in normal execution. A RawPreviewConfigurationError from `fail` above is not a stage error and propagates unchanged.
    if (PREVIEW_STAGE_CONFIGURATION_ERRORS.some((c) => e instanceof c)) throw new RawPreviewConfigurationError((e as Error).message, { cause: e });
    throw e;
  }
  // One evaluator: complete queries give their evidence; holed ones give none (the evaluator keeps
  // their markers) and the stages their preview-query evaluation actually ran.
  const evidence = new Map<string, QueryEvidenceResult['evidence']>();
  const stages = new Map<string, readonly string[]>();
  for (const r of results) {
    if (r.queryAuthoring === 'Complete') evidence.set(r.query, r.queryEvidence.evidence);
    else stages.set(r.query, r.stagesRun);
  }
  const program = evaluateProgram<NodeRef>(pkg, evidence, NODE_REFS, 'computed', stages);
  if (results.length === 1) {
    const { query, notRun, ...only } = results[0]!;
    return detach({
      ...common,
      scope: 'one-query-program-preview-from-raw-records',
      query,
      ...program,
      ...only,
      recordAccounting,
      notRun: [...notRun, 'Needs', 'Acquisition', 'MultiQuery'],
      remainingScope,
    } as unknown as RawPreviewResult);
  }
  const ordered = [...results].sort((a, b) => compareCodePoints(a.query, b.query));
  return detach({
    ...common,
    scope: 'multi-query-program-preview-from-raw-records',
    ...program,
    recordAccounting: recordAccounting.sort((a, b) => compareCodePoints(a.query, b.query)),
    queries: ordered.map((r) => r.query),
    queryPreviewResults: ordered,
    notRun: ['Needs', 'Acquisition'],
    remainingScope,
  } as unknown as RawPreviewResult);
}
export type RawPreviewIncompleteResult = Extract<RawPreviewResult, { readonly queryAuthoring: 'Incomplete' }>;
export type RawPreviewCompleteResult = Extract<RawPreviewResult, { readonly queryAuthoring: 'Complete' }>;
export type RawPreviewSingleQueryResult = Extract<RawPreviewResult, { readonly scope: 'one-query-program-preview-from-raw-records' }>;
export type RawPreviewMultiQueryResult = Extract<RawPreviewResult, { readonly scope: 'multi-query-program-preview-from-raw-records' }>;
