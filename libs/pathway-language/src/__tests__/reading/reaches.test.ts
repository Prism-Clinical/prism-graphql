import { advancedTo } from '../../reading/advance';
import { reachingOn, reachingOnRun } from '../../reading/reaches';
import type { Reaching } from '../../reading/reaches';
import type { Field, MalformedKind } from '../../record/types';
import { addDays, isRefused, readDate, readPartialDate, recordDate } from '../../time';
import type { CalendarDate, PartialDate, RecordDate, Refused } from '../../time';

/** P6.34: a value worked out from a due date (R-DUE-2, R-DUE-3, R-AT-4). Every expected value is worked out by hand. */

type Due = Field<RecordDate | PartialDate>;
const made = <T>(value: T | Refused): T => {
  if (isRefused(value)) throw new Error(`${value.text} was refused: ${value.refused}`);
  return value as T;
};
const date = (text: string): CalendarDate => made<CalendarDate>(readDate(text));
const later = (day: CalendarDate, days: number): CalendarDate => made<CalendarDate>(addDays(day, days));
const present = (value: RecordDate | PartialDate): Due => ({ state: 'present', value });
const on = (day: string): Due => present(made<RecordDate>(recordDate(day, null)));
const at = (day: string, utc: string, zone: string): Due => present(made<RecordDate>(recordDate(day, { utc, zone })));
const part = (text: string): Due => present(made<PartialDate>(readPartialDate(text)));
const unknown = (reason: 'no-date' | 'unreadable-date' | 'part-date' | 'below-zero'): Reaching => ({ state: 'unknown', reason });

/** The count as text with its type. Jest's workers cannot pass on a bigint, and would hide which test failed. */
const shown = (result: { readonly state: 'known'; readonly days: bigint } | { readonly state: 'unknown' }) =>
  result.state === 'known' ? { ...result, days: `${typeof result.days} ${result.days}` } : result;
const known = (days: bigint) => ({ state: 'known', days: `bigint ${days}` });

const TARGET = 280n; // 40 weeks
const BOTH = [
  ['reachingOn', reachingOn],
  ['reachingOnRun', reachingOnRun],
] as const;

describe.each(BOTH)('%s: a full date', (_name, reaching) => {
  it.each([
    ['280', '2027-01-26', '2026-12-27', 250n], // 4 days to 31 December, then 26: 280 - 30, which is 35 weeks 5 days
    ['280', '2027-01-26', '2026-12-01', 224n], // 30 + 26 = 56: 280 - 56, which is 32 weeks (R-DUE-2)
    ['280', '2027-01-26', '2027-01-25', 279n],
    ['280', '2027-01-26', '2027-01-26', 280n], // the due date itself
    ['280', '2027-01-26', '2027-01-27', 281n], // it goes on past the target
    ['280', '2027-01-26', '2027-02-02', 287n], // 5 days to 31 January, then 2
    ['280', '2027-01-26', '2028-01-26', 645n], // 280 + 365: nothing here stops it
    ['280', '2027-01-26', '2026-04-22', 1n],
    ['280', '2027-01-26', '2026-04-21', 0n], // 9 + 31 + 30 + 31 + 31 + 30 + 31 + 30 + 31 + 26 = 280: zero is still a value
    ['280', '2028-03-01', '2028-02-28', 278n], // 29 February, 1 March
    ['280', '2027-03-01', '2027-02-28', 279n], // no leap year
    ['280', '2100-03-01', '2100-02-28', 279n], // a century that is no leap year
    // Another target: 280 is not built in.
    ['259', '2027-01-26', '2026-12-27', 229n],
    ['259', '2027-01-26', '2027-01-27', 260n],
    ['0', '2027-01-26', '2027-01-26', 0n],
    ['9007199254740993', '2027-01-26', '2026-12-27', 9007199254740963n], // 2^53 + 1, which a plain number cannot hold
  ])('%s days due on %s is, on %s, %s', (target, due, day, days) => {
    expect(shown(reaching(BigInt(target), on(due), date(day)))).toStrictEqual(known(days));
  });
});

describe('a value below zero', () => {
  it.each([
    ['280', '2027-01-26', '2026-04-20', -1n], // one day before the count begins on 2026-04-21
    ['280', '2027-01-26', '2026-04-01', -20n],
    ['280', '2027-01-26', '2021-12-27', -1576n], // 5 years with one 29 February are 1826 days, and 30 more: 280 - 1856
    ['0', '2027-01-26', '2027-01-25', -1n],
  ])('%s days due on %s, on %s: a value (%s) on any day, and below-zero on the run date', (target, due, day, days) => {
    expect(shown(reachingOn(BigInt(target), on(due), date(day)))).toStrictEqual(known(days));
    expect(shown(reachingOnRun(BigInt(target), on(due), date(day)))).toStrictEqual(unknown('below-zero'));
  });
});

it('one day later always gives one more, from below zero to long past the due date', () => {
  // 2026-04-01 is 20 days before the count begins. 600 days pass zero, the due date and the clock changes of 2026 and 2027.
  for (const due of [on('2027-01-26'), at('2027-01-26', '2027-01-27T04:50:00.000Z', 'America/New_York')]) {
    for (let passed = 0; passed <= 600; passed += 1) {
      const day = later(date('2026-04-01'), passed);
      const days = BigInt(passed) - 20n;
      expect(shown(reachingOn(TARGET, due, day))).toStrictEqual(known(days));
      expect(shown(reachingOnRun(TARGET, due, day))).toStrictEqual(days < 0n ? unknown('below-zero') : known(days));
    }
  }
});

describe.each(BOTH)('%s: only dates count, never times', (_name, reaching) => {
  const NEW_YORK = 'America/New_York';
  // New York is UTC-5 in winter and UTC-4 in summer. In 2026 the clocks change on 8 March and on 1 November.
  it.each([
    ['00:10', '2027-01-26', '2027-01-26T05:10:00.000Z', NEW_YORK, '2026-12-27', 250n],
    ['12:00 UTC', '2027-01-26', '2027-01-26T12:00:00.000Z', 'UTC', '2026-12-27', 250n],
    ['18:00 UTC', '2027-01-26', '2027-01-26T18:00:00.000Z', 'UTC', '2026-12-27', 250n],
    // The UTC day is another day than the record's own.
    ['23:50, the next day in UTC', '2027-01-26', '2027-01-27T04:50:00.000Z', NEW_YORK, '2026-12-27', 250n],
    ['00:10 at UTC+14, the day before in UTC', '2027-01-26', '2027-01-25T10:10:00.000Z', 'Pacific/Kiritimati', '2026-12-27', 250n],
    // On the due date and after it.
    ['23:50, on the due date', '2027-01-26', '2027-01-27T04:50:00.000Z', NEW_YORK, '2027-01-26', 280n],
    ['23:50, one day after', '2027-01-26', '2027-01-27T04:50:00.000Z', NEW_YORK, '2027-01-27', 281n],
    ['00:10, one day after', '2027-01-26', '2027-01-26T05:10:00.000Z', NEW_YORK, '2027-01-27', 281n],
    // The first day of the count: a part of a day must not make it fall below zero, or lift it to 1.
    ['23:50, on the day of zero', '2027-01-26', '2027-01-27T04:50:00.000Z', NEW_YORK, '2026-04-21', 0n],
    ['00:10 at UTC+14, on the day of zero', '2027-01-26', '2027-01-25T10:10:00.000Z', 'Pacific/Kiritimati', '2026-04-21', 0n],
    // The day of 23 hours, 8 March 2026, and the day of 25 hours, 1 November 2026.
    ['23:50 after the spring change', '2026-03-08', '2026-03-09T03:50:00.000Z', NEW_YORK, '2026-03-07', 279n],
    ['00:10 the day after the spring change', '2026-03-09', '2026-03-09T04:10:00.000Z', NEW_YORK, '2026-03-07', 278n],
    ['23:50 after the autumn change', '2026-11-01', '2026-11-02T04:50:00.000Z', NEW_YORK, '2026-10-31', 279n],
    ['00:10 the day after the autumn change', '2026-11-02', '2026-11-02T05:10:00.000Z', NEW_YORK, '2026-10-31', 278n],
  ])('due at %s: %s (%s, %s), on %s, is %s', (_when, due, utc, zone, day, days) => {
    expect(shown(reaching(TARGET, at(due, utc, zone), date(day)))).toStrictEqual(known(days));
  });
});

it('the day before the count begins is below zero, also for a due date that is the next day in UTC', () => {
  const due = at('2027-01-26', '2027-01-27T04:50:00.000Z', 'America/New_York');
  expect(shown(reachingOn(TARGET, due, date('2026-04-20')))).toStrictEqual(known(-1n));
  expect(shown(reachingOnRun(TARGET, due, date('2026-04-20')))).toStrictEqual(unknown('below-zero'));
});

describe.each(BOTH)('%s: a due date that gives no answer', (_name, reaching) => {
  it.each([
    ['2027-01', '2026-12-27'],
    ['2027', '2026-12-27'],
    ['2026-12', '2026-12-27'], // the month of the day itself
    ['2026', '2026-12-27'],
    ['2026-11', '2026-12-27'], // wholly before the day
    ['2030', '2026-12-27'], // every day in it would give a value below zero: still a part of a date
  ])('%s alone, on %s, is part-date', (due, day) => {
    expect(shown(reaching(TARGET, part(due), date(day)))).toStrictEqual(unknown('part-date'));
  });

  it.each(['0001-01-01', '2026-12-27', '9999-12-31'])('no due date, on %s, is no-date', (day) => {
    expect(shown(reaching(TARGET, { state: 'absent' }, date(day)))).toStrictEqual(unknown('no-date'));
  });

  it.each<[MalformedKind, string]>([
    ['null', 'null'],
    ['number', '20270126'],
    ['boolean', 'true'],
    ['text', 'end of January'],
    ['text', ''],
    ['text', '2027-01-26'], // text that looks like a date is not read a second time
    ['text', '2027-01'],
    ['structure', '{}'],
  ])('a malformed due date (%s, "%s") is unreadable-date on any day', (kind, text) => {
    for (const day of ['0001-01-01', '2026-12-27', '9999-12-31']) {
      expect(shown(reaching(TARGET, { state: 'malformed', kind, text }, date(day)))).toStrictEqual(unknown('unreadable-date'));
    }
  });
});

describe('where P6.33 and P6.34 meet', () => {
  it.each([
    ['224', '2026-12-01', '2027-01-26'], // 280 - 224 = 56 days: 30 to 31 December, then 26
    ['0', '2026-04-21', '2027-01-26'], // 280 days, as above
    ['60', '2028-02-28', '2028-10-05'], // 220 days: 1 + 31 + 30 + 31 + 30 + 31 + 31 + 30 + 5
    ['300', '2027-02-15', '2027-01-26'], // recorded 20 days after the due date: 5 + 15
  ])('%s days recorded on %s and a due date of %s agree on that day and on each of the next 300', (recorded, observed, due) => {
    for (let passed = 0; passed <= 300; passed += 1) {
      const run = later(date(observed), passed);
      const expected = known(BigInt(recorded) + BigInt(passed));
      expect(shown(advancedTo(BigInt(recorded), on(observed), run))).toStrictEqual(expected);
      expect(shown(reachingOnRun(TARGET, on(due), run))).toStrictEqual(expected);
    }
  });
});
