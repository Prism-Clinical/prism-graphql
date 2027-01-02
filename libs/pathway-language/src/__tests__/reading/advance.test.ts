import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { advancedTo } from '../../reading/advance';
import type { Advanced } from '../../reading/advance';
import type { Field, MalformedKind } from '../../record/types';
import { addDays, isRefused, readDate, readPartialDate, recordDate } from '../../time';
import type { CalendarDate, PartialDate, RecordDate, Refused } from '../../time';

/** P6.33: a value that grows by one day each day (R-ADV-1, R-ADV-2). Every expected value is worked out by hand. */

const made = <T>(value: T | Refused): T => {
  if (isRefused(value)) throw new Error(`${value.text} was refused: ${value.refused}`);
  return value as T;
};
const date = (text: string): CalendarDate => made<CalendarDate>(readDate(text));
const present = (value: RecordDate | PartialDate): Field<RecordDate | PartialDate> => ({ state: 'present', value });
const on = (day: string) => present(made<RecordDate>(recordDate(day, null)));
const at = (day: string, utc: string, zone: string) => present(made<RecordDate>(recordDate(day, { utc, zone })));
const part = (text: string) => present(made<PartialDate>(readPartialDate(text)));
const known = (days: bigint): Advanced => ({ state: 'known', days });
const unknown = (reason: 'no-date' | 'unreadable-date' | 'part-date' | 'after-run'): Advanced => ({ state: 'unknown', reason });

const RUN = date('2026-12-27');

describe('advancedTo: a full date', () => {
  it.each([
    [224n, '2026-12-01', '2026-12-27', 250n], // 27 - 1 = 26; 32 weeks become 35 weeks 5 days
    [224n, '2026-12-27', '2026-12-27', 224n], // the run date itself adds nothing
    [224n, '2026-12-26', '2026-12-27', 225n],
    [60n, '2028-02-28', '2028-03-01', 62n], // 29 February, 1 March
    [60n, '2027-02-28', '2027-03-01', 61n], // no leap year
    [60n, '2100-02-28', '2100-03-01', 61n], // a century that is no leap year
    [224n, '2026-12-27', '2027-01-02', 230n], // 4 days to 31 December, then 2
    [0n, '2026-12-27', '2026-12-27', 0n],
    [0n, '2026-12-01', '2026-12-27', 26n],
    [224n, '2025-12-27', '2026-12-27', 589n], // 224 + 365: nothing here stops the growth
    [9007199254740993n, '2026-12-01', '2026-12-27', 9007199254741019n], // 2^53 + 1, which a plain number cannot hold
  ])('%s on %s, run on %s, is %s', (recorded, observed, run, days) => {
    expect(advancedTo(recorded, on(observed), date(run))).toStrictEqual(known(days));
  });

  it.each(['2026-12-28', '2027-01-01', '2027-12-01'])('%s is after the run date', (observed) => {
    expect(advancedTo(224n, on(observed), RUN)).toStrictEqual(unknown('after-run'));
  });

  it('a run one day later always gives one more', () => {
    // 2027-12-01 and 500 days: it passes a new year, 29 February 2028 and both clock changes of 2028.
    for (const observed of [on('2027-12-01'), at('2027-12-01', '2027-12-02T04:50:00.000Z', 'America/New_York')]) {
      let run = date('2027-12-01');
      for (let passed = 0n; passed <= 500n; passed += 1n) {
        expect(advancedTo(224n, observed, run)).toStrictEqual(known(224n + passed));
        run = made<CalendarDate>(addDays(run, 1));
      }
    }
  });
});

describe('advancedTo: only dates count, never times', () => {
  const NEW_YORK = 'America/New_York';
  // New York is UTC-5 in winter and UTC-4 in summer. In 2026 the clocks change on 8 March and on 1 November.
  it.each([
    ['23:50, run the next day', '2026-12-26', '2026-12-27T04:50:00.000Z', NEW_YORK, '2026-12-27', 225n],
    ['00:10, run the next day', '2026-12-26', '2026-12-26T05:10:00.000Z', NEW_YORK, '2026-12-27', 225n],
    ['00:10, run the same day', '2026-12-27', '2026-12-27T05:10:00.000Z', NEW_YORK, '2026-12-27', 224n],
    ['12:00 UTC, run the next day', '2026-12-26', '2026-12-26T12:00:00.000Z', 'UTC', '2026-12-27', 225n],
    ['12:00 UTC, run the same day', '2026-12-27', '2026-12-27T12:00:00.000Z', 'UTC', '2026-12-27', 224n],
    // The UTC day is another day than the record's own.
    ['20:00, the next day in UTC', '2026-12-01', '2026-12-02T01:00:00.000Z', NEW_YORK, '2026-12-27', 250n],
    ['20:00 on the run date, after it in UTC', '2026-12-27', '2026-12-28T01:00:00.000Z', NEW_YORK, '2026-12-27', 224n],
    ['00:10 at UTC+14, the day before in UTC', '2026-12-01', '2026-11-30T10:10:00.000Z', 'Pacific/Kiritimati', '2026-12-27', 250n],
    ['00:10 at UTC+14 on the run date', '2026-12-27', '2026-12-26T10:10:00.000Z', 'Pacific/Kiritimati', '2026-12-27', 224n],
    // The day of 23 hours, 8 March 2026.
    ['23:50 before the spring change', '2026-03-07', '2026-03-08T04:50:00.000Z', NEW_YORK, '2026-03-08', 225n],
    ['23:50 before the spring change, 2 dates', '2026-03-07', '2026-03-08T04:50:00.000Z', NEW_YORK, '2026-03-09', 226n],
    ['00:10 on the day of the spring change', '2026-03-08', '2026-03-08T05:10:00.000Z', NEW_YORK, '2026-03-09', 225n],
    ['23:50 after the spring change', '2026-03-08', '2026-03-09T03:50:00.000Z', NEW_YORK, '2026-03-09', 225n],
    // The day of 25 hours, 1 November 2026.
    ['23:50 before the autumn change', '2026-10-31', '2026-11-01T03:50:00.000Z', NEW_YORK, '2026-11-01', 225n],
    ['23:50 before the autumn change, 2 dates', '2026-10-31', '2026-11-01T03:50:00.000Z', NEW_YORK, '2026-11-02', 226n],
    ['00:10 on the day of the autumn change, run the same day', '2026-11-01', '2026-11-01T04:10:00.000Z', NEW_YORK, '2026-11-01', 224n],
    ['00:10 on the day of the autumn change', '2026-11-01', '2026-11-01T04:10:00.000Z', NEW_YORK, '2026-11-02', 225n],
    ['23:50 after the autumn change', '2026-11-01', '2026-11-02T04:50:00.000Z', NEW_YORK, '2026-11-02', 225n],
    // From winter time to summer time: 31 - 1 = 30 days to 31 March, and 1 more.
    ['across the spring change', '2026-03-01', '2026-03-02T04:50:00.000Z', NEW_YORK, '2026-04-01', 255n],
  ])('%s: %s (%s, %s), run on %s, is %s', (_name, day, utc, zone, run, days) => {
    expect(advancedTo(224n, at(day, utc, zone), date(run))).toStrictEqual(known(days));
  });

  it('the next day is after the run, also when its time is still the run date in UTC', () => {
    // 28 December 09:00 in Auckland (UTC+13) is 27 December 20:00 in UTC.
    expect(advancedTo(224n, at('2026-12-28', '2026-12-27T20:00:00.000Z', 'Pacific/Auckland'), RUN)).toStrictEqual(unknown('after-run'));
    expect(advancedTo(224n, at('2026-12-28', '2026-12-28T05:10:00.000Z', NEW_YORK), RUN)).toStrictEqual(unknown('after-run'));
  });
});

describe('advancedTo: a date that gives no answer', () => {
  it.each([
    ['2026-12', '2026-12-27'], // the month of the run
    ['2026', '2026-12-27'],
    ['2026-11', '2026-12-27'], // wholly before the run
    ['2025', '2026-12-27'],
    ['2027', '2026-12-27'], // wholly after the run: still a part of a date, not after-run
    ['2027-01', '2026-12-27'],
    ['2026-12', '2026-12-01'], // the only day not after the run is the run date: still no guess
    ['2026', '2026-01-01'],
  ])('%s alone, run on %s, is part-date', (observed, run) => {
    expect(advancedTo(224n, part(observed), date(run))).toStrictEqual(unknown('part-date'));
  });

  it.each(['0001-01-01', '2026-12-27', '9999-12-31'])('no date, run on %s, is no-date', (run) => {
    expect(advancedTo(224n, { state: 'absent' }, date(run))).toStrictEqual(unknown('no-date'));
  });

  it.each<[MalformedKind, string]>([
    ['null', 'null'],
    ['number', '20261201'],
    ['boolean', 'true'],
    ['text', 'last Tuesday'],
    ['text', ''],
    ['text', '2026-12-01'], // text that looks like a date is not read a second time
    ['text', '2027'],
    ['structure', '{}'],
  ])('a malformed date (%s, "%s") is unreadable-date for any run', (kind, text) => {
    for (const run of ['0001-01-01', '2026-12-27', '9999-12-31']) {
      expect(advancedTo(224n, { state: 'malformed', kind, text }, date(run))).toStrictEqual(unknown('unreadable-date'));
    }
  });
});

it('src/reading says nothing about pregnancy', () => {
  const folder = join(__dirname, '..', '..', 'reading');
  const files = readdirSync(folder);
  expect(files).toContain('advance.ts');
  for (const file of files) expect(readFileSync(join(folder, file), 'utf8')).not.toMatch(/pregnan|gestation/i);
});
