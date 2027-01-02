import type { Field } from '../record/types';
import { daysBetween } from '../time';
import type { CalendarDate, PartialDate, RecordDate } from '../time';

export type Advanced =
  | { readonly state: 'known'; readonly days: bigint }
  | { readonly state: 'unknown'; readonly reason: 'no-date' | 'unreadable-date' | 'part-date' | 'after-run' };

const unknown = (reason: Extract<Advanced, { state: 'unknown' }>['reason']): Advanced => ({ state: 'unknown', reason });

/**
 * A value that grows by one each day, moved forward to the run date (R-ADV-1, R-ADV-2). `recorded` is the value in
 * days on the record's `observed` date. Only calendar dates count, never times.
 */
export function advancedTo(recorded: bigint, observed: Field<RecordDate | PartialDate>, run: CalendarDate): Advanced {
  if (observed.state === 'absent') return unknown('no-date');
  if (observed.state === 'malformed') return unknown('unreadable-date');
  // A partial date is text. It gives no answer, also when it lies wholly after the run.
  if (typeof observed.value === 'string') return unknown('part-date');
  const passed = daysBetween(observed.value.date, run);
  return passed < 0 ? unknown('after-run') : { state: 'known', days: recorded + BigInt(passed) };
}
