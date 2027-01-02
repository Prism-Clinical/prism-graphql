/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.7b, part 1 (VOCAB R-TIME-8; DATES R-PDATE-4, R-PDATE-5): a missing date that
 * changes nothing does not block.
 *
 * One function says whether an item gives the same outcome for every date that its undated records could have, and
 * which outcome. A record with no date is tried on every day on or before the run date, without a time of day. A
 * record known only to the year or month is tried on the days in it, and one with a given set of days on those. A
 * record is listed as set aside only if every date sets it aside.
 *
 * This file compares no date itself: "later" is `order` of `src/time`, and a day before or after is `addDays`.
 *
 * The days that are tried are few: the run date, the day of each dated record and the days beside it, the first
 * and last day of each record known to the year or month, each given day, and one day earlier than all of them.
 * This list is complete for the `use` step, where only the records that no other is later (or earlier) than count.
 * A card that fills another step adds the days on both sides of each edge its clause has, and runs the random
 * test of `src/__tests__/select/every-date.test.ts` again.
 */
import { addDays, isRefused, order, recordDate, type CalendarDate, type RecordDate } from '../time';

/** When a record was: a full date, or the days it could have been. */
export type When =
  | { readonly at: RecordDate }
  /** `any`: no date. A first and last day: known only to the year or month (`possibleDays`). A list: given days (P6.7e). */
  | { readonly days: 'any' | { readonly first: CalendarDate; readonly last: CalendarDate } | readonly CalendarDate[] };

/**
 * One record of the item. `kind` is all the judge reads of the record besides its date: two records with the same
 * kind and the same days must be interchangeable to the judge. For evidence it is the record's class.
 */
export interface Placed<R> {
  readonly record: R;
  readonly when: When;
  readonly kind: string;
}

/** What the item gives when every record has a date: its outcome as one text, and the records that are set aside. */
export interface Judgement<R> {
  readonly outcome: string;
  readonly setAside: readonly R[];
}

export type EveryDate<R> =
  /** Every date gives this outcome. `setAsideEvery`: the records that every date sets aside. */
  | { readonly answer: 'same'; readonly outcome: string; readonly setAsideEvery: readonly R[] }
  /** The date matters: the outcomes that some date gives, in text order. */
  | { readonly answer: 'differs'; readonly outcomes: readonly string[]; readonly setAsideEvery: readonly R[] }
  /** Too many arrangements to try. The caller treats the item as one whose date matters: never a yes or a no. */
  | { readonly answer: 'notDecided' };

/**
 * The most arrangements that are tried. Past it the answer is `notDecided`, which holds a plan back and never
 * gives a wrong yes or no.
 * ponytail: the count grows with the days that matter and the undated records of different kinds. Thirty undated
 * records beside two dated ones are 49 arrangements; raise this, or judge by kind, if real items reach it.
 */
export const EVERY_DATE_LIMIT = 20_000;

const day = (date: CalendarDate): RecordDate => {
  const made = recordDate(date, null);
  if (isRefused(made)) throw new Error(`invariant: ${date} is a day`);
  return made;
};
const earlier = (a: CalendarDate, b: CalendarDate): boolean => order(day(a), day(b)) === 'earlier';
const later = (a: CalendarDate, b: CalendarDate): boolean => order(day(a), day(b)) === 'later';

/** The subsets of `days` with one to `most` members, each in the order of `days`. */
function subsets(days: readonly CalendarDate[], most: number): CalendarDate[][] {
  const out: CalendarDate[][] = [];
  const grow = (from: number, chosen: CalendarDate[]): void => {
    if (chosen.length > 0) out.push(chosen);
    if (chosen.length === most) return;
    for (let i = from; i < days.length; i += 1) grow(i + 1, [...chosen, days[i]!]);
  };
  grow(0, []);
  return out;
}

/** How many subsets `subsets` would give, counted without making them, and no further than `limit`. */
function countSubsets(days: number, most: number, limit: number): number {
  let total = 0;
  let choose = 1; // C(days, k)
  for (let k = 1; k <= Math.min(days, most) && total <= limit; k += 1) {
    choose = (choose * (days - k + 1)) / k;
    total += choose;
  }
  return total;
}

/**
 * Whether the item gives the same outcome for every date its undated records could have (R-TIME-8). `judge` works
 * out the item once every record has a date, which it reads through `dateOf`. No record may be dated after `run`:
 * the caller has already made such an item Unknown(Invalid).
 */
export function forEveryDate<R>(records: readonly Placed<R>[], run: CalendarDate, judge: (dateOf: (record: R) => RecordDate) => Judgement<R>): EveryDate<R> {
  // ---- The days that matter, earliest first, none after the run date.
  const beside = (date: CalendarDate): CalendarDate[] => [-1, 0, 1].map((by) => addDays(date, by)).filter((d): d is CalendarDate => !isRefused(d));
  const named = records.flatMap(({ when }): CalendarDate[] => {
    if ('at' in when) return beside(when.at.date);
    if (when.days === 'any') return [];
    return 'first' in when.days ? [when.days.first, when.days.last] : [...when.days];
  });
  const matter = [...new Set<CalendarDate>([run, ...named])].filter((d) => !later(d, run)).sort((a, b) => (earlier(a, b) ? -1 : later(a, b) ? 1 : 0));
  const before = addDays(matter[0]!, -1);
  const days = isRefused(before) ? matter : [before, ...matter];

  // ---- The undated records in groups: one kind and the same days. Only which days a group is on can matter.
  const fixed = records.filter((r): r is Placed<R> & { when: { at: RecordDate } } => 'at' in r.when);
  const groups = new Map<string, { members: R[]; days: CalendarDate[] }>();
  for (const { record, when, kind } of records) {
    if ('at' in when) continue;
    const range = when.days;
    const allowed = range === 'any' ? days : 'first' in range ? days.filter((d) => !earlier(d, range.first) && !later(d, range.last)) : days.filter((d) => range.includes(d));
    if (allowed.length === 0) throw new Error('invariant: an undated record has a day on or before the run date');
    const key = `${kind.length}:${kind}:${allowed.join(',')}`;
    const group = groups.get(key) ?? { members: [], days: allowed };
    group.members.push(record);
    groups.set(key, group);
  }
  const open = [...groups.values()];
  let arrangements = 1;
  for (const group of open) {
    arrangements *= countSubsets(group.days.length, group.members.length, EVERY_DATE_LIMIT);
    if (arrangements > EVERY_DATE_LIMIT) return { answer: 'notDecided' };
  }
  const choices = open.map((group) => subsets(group.days, group.members.length));

  // ---- Every arrangement: each group on each set of days it could be on.
  const outcomes = new Set<string>();
  const always = new Set<R>(records.map((r) => r.record));
  const dates = new Map<R, RecordDate>(fixed.map((r) => [r.record, r.when.at]));
  const dateOf = (record: R): RecordDate => {
    const date = dates.get(record);
    if (date === undefined) throw new Error('invariant: the judge asks for the date of a record of the item');
    return date;
  };
  const arrange = (index: number): void => {
    if (index < open.length) {
      for (const on of choices[index]!) {
        // One member on each chosen day; the rest share the first, which adds no day.
        open[index]!.members.forEach((member, i) => dates.set(member, day(on[Math.min(i, on.length - 1)] ?? on[0]!)));
        arrange(index + 1);
      }
      return;
    }
    const judged = judge(dateOf);
    outcomes.add(judged.outcome);
    const aside = new Set(judged.setAside);
    for (const { record } of fixed) if (!aside.has(record)) always.delete(record);
    // A member stands for its group: if one is kept on some day, any of them could be.
    for (const group of open) if (group.members.some((m) => !aside.has(m))) group.members.forEach((m) => always.delete(m));
  };
  arrange(0);

  const setAsideEvery = records.map((r) => r.record).filter((r) => always.has(r));
  const [first, ...more] = [...outcomes].sort();
  return more.length === 0 ? { answer: 'same', outcome: first!, setAsideEvery } : { answer: 'differs', outcomes: [first!, ...more], setAsideEvery };
}

/**
 * The records that `use latest` or `use first` replaces (DIS R-DIS-2a, R-DIS-3): under `latest`, each record that
 * another record of the item is later than; under `first`, each that another is earlier than. What is left are
 * the latest (or the first) records. A record with no time of day is neither later nor earlier than any record
 * on its date.
 * ponytail: every pair is compared; sort by date first if an item ever holds thousands of records.
 */
export function replacedByUse<R>(records: readonly R[], dateOf: (record: R) => RecordDate, use: 'latest' | 'first'): R[] {
  const replaces = use === 'latest' ? 'later' : 'earlier';
  return records.filter((record) => records.some((other) => other !== record && order(dateOf(other), dateOf(record)) === replaces));
}
