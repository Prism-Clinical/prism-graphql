/**
 * EXPERIMENTAL, NONCLINICAL. Which value a reading gives (card P6.37, VOCAB R-READ-4). The value is known, or it is
 * not known and says why. It never falls back to an older value.
 */
import type { Field } from '../record/types';
import { forEveryDate, replacedByUse } from '../select';
import type { Placed, When } from '../select';
import { isAfterRun, isRefused, order, possibleDays, recordDate } from '../time';
import type { CalendarDate, PartialDate, RecordDate } from '../time';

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

const unknown = (conflicting: boolean, invalid: boolean): Answer => ({ state: 'unknown', causes: [...(conflicting ? ['Conflicting' as const] : []), ...(invalid ? ['Invalid' as const] : [])] });

/** When a record was, or null for a date that cannot be used: an unreadable one, and one after the run. */
function whenOf(observed: Field<RecordDate | PartialDate>, run: RecordDate): When | null {
  if (observed.state === 'malformed') return null;
  if (observed.state === 'absent') return { days: 'any' };
  const date = observed.value;
  if (typeof date !== 'string') return isAfterRun(date, run) ? null : { at: date };
  const days = possibleDays(date, run.date);
  return days === 'after-run' ? null : { days };
}

const valuesOf = (records: readonly Counted<unknown>[]): Set<bigint> => new Set(records.flatMap(({ value }) => (value.state === 'known' ? [value.steps] : [])));

/** What the records that count give together. A value that cannot be read is never passed over. */
function together(counting: readonly Counted<unknown>[], badDate: boolean): Answer {
  const values = valuesOf(counting);
  const invalid = badDate || counting.some(({ value }) => value.state === 'unknown');
  const [steps] = values;
  return steps !== undefined && values.size === 1 && !invalid ? { state: 'known', steps } : unknown(values.size > 1, invalid);
}

const wholeDay = (date: CalendarDate): RecordDate => {
  const made = recordDate(date, null);
  if (isRefused(made)) throw new Error(`invariant: ${date} is a day`);
  return made;
};

/**
 * The records that are replaced whatever the missing dates are: the nearest day of another one is later than every
 * day they can be (under `first`, earlier). They never change the answer, and leaving them out before any day is
 * tried keeps the days few.
 */
function certainlyReplaced<R>(placed: readonly Placed<R>[], use: 'latest' | 'first'): Set<R> {
  /** The first or the last day it can be, or its full date. Null where nothing is certain. */
  const edgeOf = (when: When, edge: 'first' | 'last'): RecordDate | null => {
    if ('at' in when) return when.at;
    return when.days === 'any' || !('first' in when.days) ? null : wholeDay(when.days[edge]);
  };
  const [near, far, replaces] = use === 'latest' ? (['first', 'last', 'later'] as const) : (['last', 'first', 'earlier'] as const);
  const nearest = placed.flatMap(({ when }) => edgeOf(when, near) ?? []);
  const isReplaced = (when: When): boolean => {
    const farthest = edgeOf(when, far);
    return farthest !== null && nearest.some((other) => order(other, farthest) === replaces);
  };
  return new Set(placed.filter(({ when }) => isReplaced(when)).map(({ record }) => record));
}

/** The value of a reading from its records. Throws without records, because the caller has already said `Missing`. */
export function chosenValue<R>(records: readonly Counted<R>[], use: 'agreed' | 'latest' | 'first', run: RecordDate): Chosen<R> {
  if (records.length === 0) throw new Error('A reading without records is Missing, and has no value to choose.');
  const whens = records.map(({ observed }) => whenOf(observed, run));
  // `agreed` does not look at the date, except that none may be after the run.
  const badDate = records.some(({ observed }, i) => whens[i] === null && (use !== 'agreed' || observed.state !== 'malformed'));
  if (use === 'agreed') return { from: records.map(({ record }) => record), notChosen: [], ...together(records, badDate) };

  // A date that cannot be used makes the answer Invalid. Apart from that, its record counts as one without a date.
  const placed = records.map((record, i): Placed<Counted<R>> => ({ record, when: whens[i] ?? { days: 'any' }, kind: record.value.state === 'known' ? String(record.value.steps) : 'unknown' }));
  const leftOut = certainlyReplaced(placed, use);
  const open = placed.filter(({ record }) => !leftOut.has(record));

  const answers = new Map<string, Answer>();
  const tried = forEveryDate(open, run.date, (dateOf) => {
    const offered = open.map(({ record }) => record);
    const replaced = new Set(replacedByUse(offered, dateOf, use));
    const answer = together(offered.filter((record) => !replaced.has(record)), false);
    const outcome = answer.state === 'known' ? String(answer.steps) : answer.causes.join();
    answers.set(outcome, answer);
    return { outcome, setAside: [...replaced] };
  });
  // With too many days to try, only the records that are certainly replaced are known to be left out.
  if (tried.answer !== 'notDecided') for (const record of tried.setAsideEvery) leftOut.add(record);

  const everyDay = tried.answer === 'same' ? answers.get(tried.outcome)! : null;
  // A conflict between full dates is there whatever the missing dates are, unless every day replaces it.
  const conflict = valuesOf(open.filter(({ record, when }) => 'at' in when && !leftOut.has(record)).map(({ record }) => record)).size > 1;
  // So is one that every day gives, even if some days also have a value that cannot be read.
  const conflictEveryDay = tried.answer !== 'notDecided' && [...answers.values()].every((answer) => answer.state === 'unknown' && answer.causes.includes('Conflicting'));
  return {
    from: records.filter((record) => !leftOut.has(record)).map(({ record }) => record),
    notChosen: records.filter((record) => leftOut.has(record)).map(({ record }) => record),
    ...(everyDay !== null && !badDate ? everyDay : unknown(conflict || conflictEveryDay, true)),
  };
}
