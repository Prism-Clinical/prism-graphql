import type { Field } from '../record/types';
import { daysBetween } from '../time';
import type { CalendarDate, PartialDate, RecordDate } from '../time';

export type Reaching =
  | { readonly state: 'known'; readonly days: bigint }
  | { readonly state: 'unknown'; readonly reason: 'no-date' | 'unreadable-date' | 'part-date' | 'below-zero' };

const unknown = (reason: Extract<Reaching, { state: 'unknown' }>['reason']): Reaching => ({ state: 'unknown', reason });

/**
 * A value that reaches `target` days on its due date, on any day (R-DUE-2). After the due date it goes on past the
 * target. It may be below zero, which means before the count began (R-AT-4). Never `below-zero`. Only calendar dates
 * count, never times.
 */
export function reachingOn(target: bigint, due: Field<RecordDate | PartialDate>, day: CalendarDate): Reaching {
  if (due.state === 'absent') return unknown('no-date');
  if (due.state === 'malformed') return unknown('unreadable-date');
  // A partial date is text. It gives no answer.
  if (typeof due.value === 'string') return unknown('part-date');
  return { state: 'known', days: target - BigInt(daysBetween(day, due.value.date)) };
}

/** The value on the run date. Below zero is unknown there (R-DUE-3). */
export function reachingOnRun(target: bigint, due: Field<RecordDate | PartialDate>, run: CalendarDate): Reaching {
  const value = reachingOn(target, due, run);
  return value.state === 'known' && value.days < 0n ? unknown('below-zero') : value;
}
