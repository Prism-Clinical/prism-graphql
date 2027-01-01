/**
 * EXPERIMENTAL, NONCLINICAL. The typed entry points (card P3.2, SPEC R-REC-1): the same programs and the same
 * outputs as the raw-record functions, over typed records that only `src/record/build.ts` can make.
 *
 * Stage S1 reads the typed records itself (card P3.10). The rest of the input still goes through the temporary
 * bridge in `src/record/bridge.ts` to the raw-record functions.
 *
 * One run uses one time zone (card P3.10). A clinic with no zone filled in runs in `FALLBACK_ZONE`, and the
 * result then says so with `zoneFallbackUsed`, so that the clinic can be told to fill its zone in.
 */
import type { CompiledPackage, PreviewPackage } from '../compile/types';
import { rawInput, RecordBridgeError, type RecordInput } from '../record/bridge';
import { builtKind } from '../record/build';
import { queryNeed, type QueryNeedResult } from '../need';
import { FALLBACK_ZONE } from '../time';
import { executeFromRawRecords, executePreviewFromRawRecords, type RawExecutionResult, type RawPreviewResult } from './raw';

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
 * record's `observed`, as written: two spellings of one zone are two zones. `recorded` takes no part, because
 * no rule reads it. A run with two zones is refused, and both are named.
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
    if (builtKind(record) !== 'EvidenceRecord') continue; // the bridge refuses it
    const { observed, key, revision } = record;
    if (observed.state === 'present' && typeof observed.value !== 'string') see(observed.value.time?.zone, `The record ${key.source}:${key.localId}:${revision}`);
  }
  return first === null ? null : (first as { zone: string }).zone;
}

function run<R extends object>(input: RecordInput, execute: (raw: ReturnType<typeof rawInput>) => R): R & ZoneFallback {
  const raw = rawInput(input);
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

/** The Need of one query (card P5.7b): the same result as `queryNeed` over raw records, from typed records. */
export function queryNeedFromRecords(input: RecordInput & { readonly package: CompiledPackage; readonly query: string }): QueryNeedResult & ZoneFallback {
  return run(runtime(input, [...FIELDS, 'query']), (raw) => queryNeed({ ...raw, package: input.package, query: input.query }));
}
