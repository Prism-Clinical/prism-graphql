/**
 * EXPERIMENTAL, NONCLINICAL. Which value a reading gives (card P6.37, VOCAB R-READ-4). The value is known, or it is
 * not known and says why. It never falls back to an older value.
 */
import type { Field } from '../record/types';
import { forEveryDate, replacedByUse } from '../select';
import type { Placed, When } from '../select';
import { isAfterRun, possibleDays } from '../time';
import type { PartialDate, RecordDate } from '../time';

export type Counted<R> = {
  readonly record: R;
  readonly observed: Field<RecordDate | PartialDate>;
  readonly value: { readonly state: 'known'; readonly steps: bigint } | { readonly state: 'unknown' };
};

type Answer =
  | { readonly state: 'known'; readonly steps: bigint }
  | { readonly state: 'unknown'; readonly causes: readonly ('Conflicting' | 'Invalid')[] };

/** `from` and `notChosen` hold every record once. `notChosen` has only records that are left out on every possible day. */
export type Chosen<R> = { readonly from: readonly R[]; readonly notChosen: readonly R[] } & Answer;

const INVALID: Answer = { state: 'unknown', causes: ['Invalid'] };

/** When a record was, or why its date cannot be used. */
function whenOf(observed: Field<RecordDate | PartialDate>, run: RecordDate): When | 'unreadable' | 'after-run' {
  if (observed.state === 'malformed') return 'unreadable';
  if (observed.state === 'absent') return { days: 'any' };
  const date = observed.value;
  if (typeof date !== 'string') return isAfterRun(date, run) ? 'after-run' : { at: date };
  const days = possibleDays(date, run.date);
  return days === 'after-run' ? days : { days };
}

/** What the records that count give together. A value that cannot be read is never passed over. */
function together(counting: readonly Counted<unknown>[]): Answer {
  const values = new Set(counting.flatMap(({ value }) => (value.state === 'known' ? [value.steps] : [])));
  const unreadable = counting.some(({ value }) => value.state === 'unknown');
  const [steps] = values;
  if (steps !== undefined && values.size === 1 && !unreadable) return { state: 'known', steps };
  return { state: 'unknown', causes: [...(values.size > 1 ? ['Conflicting' as const] : []), ...(unreadable ? ['Invalid' as const] : [])] };
}

/** The value of a reading from its records. Throws without records, because the caller has already said `Missing`. */
export function chosenValue<R>(records: readonly Counted<R>[], use: 'agreed' | 'latest' | 'first', run: RecordDate): Chosen<R> {
  if (records.length === 0) throw new Error('A reading without records is Missing, and has no value to choose.');
  const all = records.map(({ record }) => record);

  const placed: Placed<Counted<R>>[] = [];
  let badDate = false;
  for (const record of records) {
    const when = whenOf(record.observed, run);
    if (when === 'after-run' || (when === 'unreadable' && use !== 'agreed')) badDate = true;
    else if (when !== 'unreadable') placed.push({ record, when, kind: record.value.state === 'known' ? String(record.value.steps) : 'unknown' });
  }
  // The card: a date "makes the answer Invalid". That is read as Invalid alone, also when the values conflict.
  // No day was tried, so no record is shown to be left out on every possible day, and every record is in `from`.
  if (badDate) return { from: all, notChosen: [], ...INVALID };
  if (use === 'agreed') return { from: all, notChosen: [], ...together(records) };

  const answers = new Map<string, Answer>();
  const tried = forEveryDate(placed, run.date, (dateOf) => {
    const replaced = new Set(replacedByUse(records, dateOf, use));
    const answer = together(records.filter((record) => !replaced.has(record)));
    const outcome = answer.state === 'known' ? String(answer.steps) : answer.causes.join();
    answers.set(outcome, answer);
    return { outcome, setAside: [...replaced] };
  });
  // Too many days to try: as above, nothing is shown to be left out.
  if (tried.answer === 'notDecided') return { from: all, notChosen: [], ...INVALID };
  const leftOut = new Set(tried.setAsideEvery);
  return {
    from: records.filter((record) => !leftOut.has(record)).map(({ record }) => record),
    notChosen: records.filter((record) => leftOut.has(record)).map(({ record }) => record),
    ...(tried.answer === 'same' ? answers.get(tried.outcome)! : INVALID),
  };
}
