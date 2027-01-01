/**
 * EXPERIMENTAL, NONCLINICAL. The typed entry points (card P3.2, SPEC R-REC-1): the same programs and the same
 * outputs as the engine gave over JSON records, over typed records that only `src/record/build.ts` can make.
 *
 * The stages read the typed values themselves (cards P3.10 to P3.13). What is done here first is the check that
 * every value of the input was made by the builder (`engineInput`; the record bridge was removed with card P5.8).
 *
 * One run uses one time zone (card P3.10). A clinic with no zone filled in runs in `FALLBACK_ZONE`, and the
 * result then says so with `zoneFallbackUsed`, so that the clinic can be told to fill its zone in.
 */
import type { CompiledPackage, PreviewPackage } from '../compile/types';
import type { EvaluationSnapshot } from '../bound';
import type { EvaluationContext, AnyRecord, Field, PartialDate, RecordDate, Retraction, Snapshot } from '../record/types';
import { made, RecordBridgeError } from '../s1/payload';
import { builtKind, modelOf } from '../record/build';
import { queryNeed, type QueryNeedResult } from '../need';
import { FALLBACK_ZONE } from '../time';
import { executeFromRawRecords, executePreviewFromRawRecords, type RawExecutionInput, type RawExecutionResult, type RawPreviewResult } from './raw';

const fail = (message: string): never => {
  throw new RecordBridgeError(message);
};
const list = <T>(given: readonly T[], name: string): readonly T[] => (Array.isArray(given) && Object.keys(given).length === given.length ? given : fail(`${name} must be a list.`));

/** What the typed entry points take, apart from the package. */
export type RecordInput = {
  readonly context: EvaluationContext;
  readonly records: readonly AnyRecord[];
  readonly retractions: readonly Retraction[];
  readonly snapshot: Snapshot;
};

/** Typed input as the stages take it. Every value must have been made by the builder. Not part of the public API. */
export function engineInput(input: RecordInput): RawExecutionInput {
  const context = made(input.context, 'EvaluationContext', 'context');
  // The run date is accepted from card P3.10 on. No stage reads it yet.
  if (context.episodeStarted !== undefined) fail("The context states when the episode started. Today's engine reads no episode start; until a stage does, a run that states one cannot be run.");
  const given = made(input.snapshot, 'Snapshot', 'snapshot');
  const snapshot: EvaluationSnapshot = {
    id: given.id,
    coverage: given.coverage.map((s, i) => made(s, 'CoverageStatement', `snapshot.coverage[${i}]`)),
    failures: given.failures.map((s, i) => made(s, 'AcquisitionFailure', `snapshot.failures[${i}]`)),
    rejectedItems: given.rejectedItems.map((s, i) => made(s, 'RejectedItem', `snapshot.rejectedItems[${i}]`)),
  };
  return {
    subject: context.subject,
    revisions: list(input.records, 'records').map((given, index) => made(given, 'EvidenceRecord', `records[${index}]`)),
    retractions: list(input.retractions, 'retractions').map((given, index) => made(given, 'Retraction', `retractions[${index}]`)),
    contextEncounter: context.encounter,
    contextEpisode: context.episode,
    snapshot,
  };
}

const FIELDS = ['package', 'context', 'records', 'retractions', 'snapshot'];

function runtime<P>(input: RecordInput & { readonly package: P }, fields: readonly string[] = FIELDS): RecordInput {
  if (input === null || typeof input !== 'object') throw new RecordBridgeError('input must be an object');
  const extra = Object.keys(input).filter((name) => !fields.includes(name));
  if (extra.length > 0) throw new RecordBridgeError(`unexpected input field(s) ${extra.join(', ')}; the typed entry point takes ${fields.join(', ')}`);
  return input;
}

/** A member of the result only when the run used the fallback zone: no zone is filled in for the clinic. */
export type ZoneFallback = { readonly zoneFallbackUsed?: true };

/**
 * The one zone of the run, or null when nothing in it has a time. The zone is that of the run date and of each
 * record's `observed` and of each date of its own type, as written: two spellings of one zone are two zones.
 * `recorded` takes no part, because no rule reads it. A run with two zones is refused, and both are named.
 */
function zoneOfRun(input: RecordInput): string | null {
  let first: { readonly zone: string; readonly where: string } | null = null;
  const see = (zone: string | undefined, where: string): void => {
    if (zone === undefined) return;
    first ??= { zone, where };
    if (first.zone !== zone) {
      throw new RecordBridgeError(`One run uses one time zone. ${first.where} is in '${first.zone}' and ${where} is in '${zone}'. Two spellings of one zone count as two.`);
    }
  };
  if (builtKind(input.context) === 'EvaluationContext') see(input.context.runDate?.time?.zone, 'The run date');
  for (const record of Array.isArray(input.records) ? input.records : []) {
    if (builtKind(record) !== 'EvidenceRecord') continue; // `engineInput` refuses it
    const { observed, key, revision } = record;
    if (observed.state === 'present' && typeof observed.value !== 'string') see(observed.value.time?.zone, `The record ${key.source}:${key.localId}:${revision}`);
    // The type's own dates too, such as when a problem was resolved (found by review).
    const own = modelOf(record.recordType.state === 'present' ? record.recordType.value : null).fields;
    for (const [name, field] of Object.entries(own)) {
      const stated = (record as unknown as { readonly [name: string]: Field<RecordDate | PartialDate> })[name];
      if (field.is === 'date' && stated?.state === 'present' && typeof stated.value !== 'string') see(stated.value.time?.zone, `The field '${name}' of the record ${key.source}:${key.localId}:${revision}`);
    }
  }
  return first === null ? null : (first as { zone: string }).zone;
}

function run<R extends object>(input: RecordInput, execute: (raw: RawExecutionInput) => R): R & ZoneFallback {
  const raw = engineInput(input);
  const zone = zoneOfRun(input);
  const result = execute(raw);
  return zone === FALLBACK_ZONE ? Object.freeze({ ...result, zoneFallbackUsed: true as const }) : result;
}

export function executeFromRecords(input: RecordInput & { readonly package: CompiledPackage }): RawExecutionResult & ZoneFallback {
  return run(runtime(input), (raw) => executeFromRawRecords(input.package, raw));
}

export function executePreviewFromRecords(input: RecordInput & { readonly package: PreviewPackage }): RawPreviewResult & ZoneFallback {
  return run(runtime(input), (raw) => executePreviewFromRawRecords(input.package, raw));
}

/** The Need of one query (card P5.7b), from typed records. */
export function queryNeedFromRecords(input: RecordInput & { readonly package: CompiledPackage; readonly query: string }): QueryNeedResult & ZoneFallback {
  return run(runtime(input, [...FIELDS, 'query']), (raw) => queryNeed({ ...raw, package: input.package, query: input.query }));
}
