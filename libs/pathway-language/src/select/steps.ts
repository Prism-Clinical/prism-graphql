/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.6a: the steps that choose which records of one item count, after the stages
 * S1 to S4 have applied `sources`, `concept in`, `corrections` and `admit`. One ordered table and one function
 * that applies it, so that a clause means one thing for an evidence item, a reading and an event.
 *
 * The status step sets aside a record entered in error or cancelled (card P6.123). Every other step still passes
 * every record through. A later card fills one step here and adds none anywhere else: P6.7m the results that are
 * not final, in the status step, the time clauses the next three, P6.7b and P6.7c `use`, and P6.7 the provider's
 * answer.
 *
 * No step reads, compares or counts a date itself: "later" is `order` of `src/time`, and "after the run" is
 * `isAfterRun` (P3.0a).
 */
import type { AcceptedAssessment } from '../assessment';
import type { RecordModel } from '../record/models';
import type { Field } from '../record/types';
import type { RecordDate } from '../time';
import type { SetAsideReason, StepName, StepReason } from './reasons';

/** The clauses of the item that the steps read. Each card that fills a step adds the clause it reads. */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface ItemClauses {}

/** The reasons the status step gives (EPIC R-EPIC-24). */
export type StatusReason = 'enteredInError' | 'cancelled';

/**
 * What every step is given besides the records. `classOf` is passed where a step needs a record's class.
 * `statusOf` says why a record's own status sets it aside: `statusReason` with the row of the record's type. It is
 * required, so that no caller forgets it. A caller whose records have no status writes `() => null`.
 */
export interface SelectionInput<R> {
  readonly clauses: ItemClauses;
  readonly runDate: RecordDate;
  readonly answers: readonly AcceptedAssessment[];
  readonly classOf?: (record: R) => string;
  readonly statusOf: (record: R) => StatusReason | null;
}

/** What a step says of one record it was offered. Saying nothing of a record keeps it as it was. */
export type Decision<R> =
  | { readonly record: R; readonly state: 'setAside'; readonly reason: StepReason }
  /** The step can neither keep it nor set it aside, such as a record with no usable date under a clause that needs its date. */
  | { readonly record: R; readonly state: 'inDoubt'; readonly cause: string };

/**
 * One step. It is offered the records that no earlier step set aside: `kept`, and `inDoubt`, the ones an earlier
 * step left in doubt. It may set aside or doubt any of them. A record is set aside only when it would be for
 * every date the doubtful records could have (card P6.7j).
 */
export interface Step<R> {
  readonly name: StepName;
  readonly apply: (kept: readonly R[], inDoubt: readonly R[], input: SelectionInput<R>) => readonly Decision<R>[];
}

/** A record after the steps, in one of the three states of R-FIX-3 and card P6.1. */
export type Selected<R> =
  | { readonly record: R; readonly state: 'kept' }
  | { readonly record: R; readonly state: 'setAside'; readonly reason: StepReason; readonly step: StepName }
  | { readonly record: R; readonly state: 'inDoubt'; readonly cause: string; readonly step: StepName };

export interface Selection<R> {
  /** Every record given, exactly once, in the order given. */
  readonly records: readonly Selected<R>[];
  /** The causes that make the item unknown: one for each record in doubt, in order, without repeats. Empty when none is. */
  readonly unknownCauses: readonly string[];
}

const passes = <R>(name: StepName): Step<R> => ({ name, apply: () => [] });

const STATUS_REASONS: ReadonlyMap<string, StatusReason> = new Map([
  ['entered-in-error', 'enteredInError'],
  ['cancelled', 'cancelled'],
]);

/**
 * Why the record's own status sets it aside, or null. `fields` is the record as the builder made it. The type's
 * `setAside` words say which fields to read. Only a present word counts: a status that is missing or can't be read
 * sets nothing aside, so the later steps still see that record.
 */
export function statusReason(model: RecordModel, fields: object): StatusReason | null {
  for (const { field, words } of model.setAside) {
    const status = (fields as { readonly [name: string]: Field<unknown> })[field]!;
    const word = status.state === 'present' ? words.find((w) => w === status.value) : undefined;
    if (word === undefined) continue;
    const reason = STATUS_REASONS.get(word);
    if (!reason) throw new Error(`invariant: '${word}' of ${model.name} sets a record aside and has no reason`);
    return reason;
  }
  return null;
}

/**
 * Sets aside each record with a reason, also one in doubt. The `inDoubt` words of a type, such as `preliminary`,
 * change nothing here: card P6.7m adds them.
 */
const status = <R>(): Step<R> => ({
  name: 'status',
  apply: (kept, inDoubt, { statusOf }) =>
    [...kept, ...inDoubt].flatMap((record): Decision<R>[] => {
      const reason = statusOf(record);
      return reason ? [{ record, state: 'setAside', reason }] : [];
    }),
});

/** The steps in their order: a record's own status (EPIC R-EPIC-24), then TIME section 8 with R-DIS-4. */
export const steps = <R>(): readonly Step<R>[] => [
  status(),
  passes('currentWithin'),
  passes('countsFrom'),
  passes('notWithin'),
  passes('use'),
  passes('answer'),
];

/**
 * Applies the steps in the table's order. A record set aside by one step is not offered to the next. A record in
 * doubt is carried on and offered to every later step, which may still set it aside.
 */
export function select<R>(records: readonly R[], input: SelectionInput<R>, table: readonly Step<R>[] = steps()): Selection<R> {
  const state = new Map<R, Selected<R>>(records.map((record) => [record, { record, state: 'kept' }]));
  if (state.size !== records.length) throw new Error('invariant: a record is offered to the selection steps once');
  for (const step of table) {
    const offered = (which: 'kept' | 'inDoubt') => records.filter((r) => state.get(r)!.state === which);
    const [kept, inDoubt] = [offered('kept'), offered('inDoubt')];
    const decided = new Set<R>();
    for (const d of step.apply(kept, inDoubt, input)) {
      const before = state.get(d.record);
      if (!before || before.state === 'setAside') throw new Error(`invariant: the step ${step.name} decided a record it was not offered`);
      if (decided.has(d.record)) throw new Error(`invariant: the step ${step.name} decided a record twice`);
      decided.add(d.record);
      state.set(d.record, { ...d, step: step.name });
    }
  }
  const out = records.map((r) => state.get(r)!);
  return { records: out, unknownCauses: [...new Set(out.flatMap((s) => (s.state === 'inDoubt' ? [s.cause] : [])))] };
}

/**
 * How the accounting shows a record the steps decided, or null for a kept record, which the later stages account
 * for. A record in doubt contributed to unknown and is never shown as set aside.
 */
export function accountOf<R>(selected: Selected<R>): { readonly status: 'setAside'; readonly reason: SetAsideReason } | { readonly status: 'contributedToUnknown'; readonly reason: null } | null {
  if (selected.state === 'kept') return null;
  return selected.state === 'setAside' ? { status: 'setAside', reason: selected.reason } : { status: 'contributedToUnknown', reason: null };
}
