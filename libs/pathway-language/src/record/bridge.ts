/**
 * TEMPORARY P5.8. The bridge from typed records (card P3.1) to what today's engine reads: plain JSON records.
 * It goes away when the stages read typed records themselves (cards P3.10 to P5.8).
 *
 * Records and retractions are passed on as they are: stage S1 reads them itself (card P3.10), and builds what
 * the later stages still read in `src/s1/payload.ts`. The statements of a snapshot are still turned into JSON
 * here. Absent becomes a missing member. Malformed becomes the JSON value of its kind, read back from its text.
 */
import type { EvaluationSnapshot } from '../bound';
import type { RawExecutionInput } from '../execute/raw';
import type { JsonValue } from '../s1/types';
import { made, members, RecordBridgeError, withUnrecognized } from '../s1/payload';
import type { BuiltKind } from './build';
import type { EvaluationContext, EvidenceRecord, Field, Retraction, Snapshot, Unrecognized } from './types';

export { RecordBridgeError };

const fail = (message: string): never => {
  throw new RecordBridgeError(message);
};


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
  // The run date is accepted from card P3.10 on. No stage reads it yet.
  if (context.episodeStarted !== undefined) fail("The context states when the episode started. Today's engine reads no episode start; until a stage does, a run that states one cannot be run.");
  const given = made(input.snapshot, 'Snapshot', 'snapshot');
  const snapshot: EvaluationSnapshot = {
    id: given.id,
    coverage: given.coverage.map((s, i) => statement(s, 'CoverageStatement', `snapshot.coverage[${i}]`)),
    failures: given.failures.map((s, i) => statement(s, 'AcquisitionFailure', `snapshot.failures[${i}]`)),
    rejectedItems: given.rejectedItems.map((s, i) => statement(s, 'RejectedItem', `snapshot.rejectedItems[${i}]`)),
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
