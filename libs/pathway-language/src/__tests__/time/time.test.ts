import {
  FALLBACK_ZONE,
  ELAPSED_LENGTH_WORDS,
  LENGTH_WORDS,
  LIMIT_LENGTH_WORDS,
  READING_LENGTH_WORDS,
  addDays,
  addHours,
  compareMoments,
  daysBetween,
  isAfterRun,
  isCloser,
  isRefused,
  lengthInDays,
  lengthWord,
  momentsOf,
  order,
  possibleDays,
  readDate,
  readMoment,
  readOffsetTime,
  readPartialDate,
  recordDate,
  wholeHoursBetween,
  writeWeeksAndDays,
  writePartialDate,
} from '../../time';
import type { CalendarDate, Moment, PartialDate, RecordDate } from '../../time';

/** P3.0a, part A: dates and moments. Every expected value here is the card's. */

const date = (text: string): CalendarDate => {
  const read = readDate(text);
  if (isRefused(read)) throw new Error(`${text} was refused: ${read.refused}`);
  return read;
};
const moment = (text: string): Moment => {
  const read = readMoment(text);
  if (isRefused(read)) throw new Error(`${text} was refused: ${read.refused}`);
  return read;
};
const record = (day: string, utc?: string): RecordDate => {
  const made = recordDate(day, utc === undefined ? null : { utc, zone: 'America/New_York' });
  if (isRefused(made)) throw new Error(`${day} ${utc} was refused: ${made.refused}`);
  return made;
};

describe('readDate', () => {
  it('reads a full date and gives back the same text', () => {
    expect(readDate('2026-12-27')).toBe('2026-12-27');
    expect(readDate('2024-02-29')).toBe('2024-02-29');
    expect(readDate('2000-02-29')).toBe('2000-02-29');
    expect(readDate('0001-01-01')).toBe('0001-01-01');
    expect(readDate('9999-12-31')).toBe('9999-12-31');
  });
  it.each([
    ['2026', 'not-a-full-date'],
    ['2026-12', 'not-a-full-date'],
    ['2026-02-30', 'no-such-day'],
    ['2025-02-29', 'no-such-day'],
    ['1900-02-29', 'no-such-day'],
    ['2026-13-01', 'no-such-day'],
    ['2026-00-10', 'no-such-day'],
    ['2026-04-31', 'no-such-day'],
    ['0000-01-01', 'out-of-range'],
    ['2026-12-27 ', 'not-this-form'],
    ['2026-12-27T20:00:00Z', 'not-this-form'],
    ['', 'not-this-form'],
    [' ', 'not-this-form'],
    ['2026-1-5', 'not-this-form'],
    ['12/27/2026', 'not-this-form'],
    ['２０２６-12-27', 'not-this-form'],
  ])('refuses %j as %s, with the text unchanged', (text, refused) => {
    expect(readDate(text)).toEqual({ refused, text });
  });
});

describe('readMoment', () => {
  it('reads the one UTC form', () => {
    expect(readMoment('2026-12-28T01:00:00.000Z')).toBe('2026-12-28T01:00:00.000Z');
  });
  it.each([
    ['2026-12-28T01:00:00Z', 'not-this-form'],
    ['2026-12-27T20:00:00.000-05:00', 'not-this-form'],
    ['2026-12-28T24:00:00.000Z', 'not-this-form'],
    ['2026-12-28T01:00:60.000Z', 'leap-second'],
    ['2026-12-28T01:00:00.0000Z', 'not-this-form'],
    ['2026-12-28t01:00:00.000z', 'not-this-form'],
    ['2026-02-30T01:00:00.000Z', 'no-such-day'],
    ['2026-12-28', 'not-this-form'],
  ])('refuses %j as %s', (text, refused) => {
    expect(readMoment(text)).toEqual({ refused, text });
  });
});

describe('readOffsetTime', () => {
  it('keeps the date as written and finds the UTC time by subtraction', () => {
    expect(readOffsetTime('2026-12-27T20:00:00.000-05:00')).toEqual({ date: '2026-12-27', utc: '2026-12-28T01:00:00.000Z' });
    expect(readOffsetTime('2026-12-27T20:00:00-05:00')).toEqual({ date: '2026-12-27', utc: '2026-12-28T01:00:00.000Z' });
    expect(readOffsetTime('2026-12-27T20:00:00.5+05:30')).toEqual({ date: '2026-12-27', utc: '2026-12-27T14:30:00.500Z' });
  });
  it('reads an offset of +14:00 and refuses +14:01', () => {
    expect(readOffsetTime('2026-12-27T20:00:00.000+14:00')).toEqual({ date: '2026-12-27', utc: '2026-12-27T06:00:00.000Z' });
    expect(readOffsetTime('2026-12-27T20:00:00.000+14:01')).toEqual({ refused: 'out-of-range', text: '2026-12-27T20:00:00.000+14:01' });
    expect(readOffsetTime('2026-12-27T20:00:00.000-12:00')).toEqual({ date: '2026-12-27', utc: '2026-12-28T08:00:00.000Z' });
    expect(readOffsetTime('2026-12-27T20:00:00.000-12:01')).toEqual({ refused: 'out-of-range', text: '2026-12-27T20:00:00.000-12:01' });
  });
  it.each([
    ['2026-12-27T20:00:00.000Z', 'not-this-form'],
    ['2026-12-27T20:00:00.000', 'no-offset'],
    ['2026-12-27T20:00:00', 'no-offset'],
    ['2026-12-27T20:00:60-05:00', 'leap-second'],
    ['2026-12-27T20:00:00.0001-05:00', 'finer-than-a-thousandth'],
    ['2026-12-27T20:00-05:00', 'not-this-form'],
    ['2026-12-27T20:00:00-0500', 'not-this-form'],
    ['2026-12-27T20:00:00-05:60', 'not-this-form'],
    ['2026-12T20:00:00-05:00', 'not-a-full-date'],
    ['9999-12-31T23:00:00-05:00', 'out-of-range'],
  ])('refuses %j as %s', (text, refused) => {
    expect(readOffsetTime(text)).toEqual({ refused, text });
  });
  it('a fraction written with more digits is read when the digits past the third are 0, so nothing is rounded', () => {
    expect(readOffsetTime('2026-12-27T20:00:00.1230000-05:00')).toEqual({ date: '2026-12-27', utc: '2026-12-28T01:00:00.123Z' });
  });
});

describe('recordDate', () => {
  const utc = '2026-12-28T01:00:00.000Z';
  const zone = 'America/New_York';
  it('makes a record date and gives back the three values', () => {
    expect(recordDate('2026-12-27', { utc, zone })).toEqual({ date: '2026-12-27', time: { utc, zone } });
  });
  it('makes a different value for the next date, because it holds no zone rules', () => {
    expect(recordDate('2026-12-28', { utc, zone })).toEqual({ date: '2026-12-28', time: { utc, zone } });
  });
  it('refuses a date more than 12 hours behind the UTC time or more than 14 hours ahead of it', () => {
    expect(recordDate('2026-12-26', { utc, zone })).toEqual({ refused: 'date-far-from-time', text: '2026-12-26' });
    expect(recordDate('2026-12-29', { utc, zone })).toEqual({ refused: 'date-far-from-time', text: '2026-12-29' });
    // The two edges, to the millisecond.
    expect(isRefused(recordDate('2026-12-27', { utc: '2026-12-26T10:00:00.000Z', zone }))).toBe(false);
    expect(isRefused(recordDate('2026-12-27', { utc: '2026-12-26T09:59:59.999Z', zone }))).toBe(true);
    expect(isRefused(recordDate('2026-12-27', { utc: '2026-12-28T11:59:59.999Z', zone }))).toBe(false);
    expect(isRefused(recordDate('2026-12-27', { utc: '2026-12-28T12:00:00.000Z', zone }))).toBe(true);
  });
  it('takes UTC, the zone of a clinic with none filled in (owner, 2027-01-01)', () => {
    expect(recordDate('2026-12-28', { utc, zone: FALLBACK_ZONE })).toEqual({ date: '2026-12-28', time: { utc, zone: 'UTC' } });
  });
  it.each(['', 'EST', 'utc', 'GMT', 'Etc/UTC', 'Etc/GMT+5'])('refuses the zone %j', (bad) => {
    expect(recordDate('2026-12-27', { utc, zone: bad })).toEqual({ refused: 'bad-zone', text: bad });
  });
  it('makes a date with no time', () => {
    expect(recordDate('2026-12-27', null)).toEqual({ date: '2026-12-27', time: null });
  });
  it('refuses a date or a time that is not in its form, whatever the type says', () => {
    expect(recordDate('2026-12', null)).toEqual({ refused: 'not-a-full-date', text: '2026-12' });
    expect(recordDate('2026-12-27', { utc: '2026-12-28T01:00:00Z', zone })).toEqual({ refused: 'not-this-form', text: '2026-12-28T01:00:00Z' });
  });
  it('cannot be changed after it is made', () => {
    const made = record('2026-12-27', utc);
    expect(Object.isFrozen(made) && Object.isFrozen(made.time)).toBe(true);
  });
});

describe('daysBetween and addDays', () => {
  it.each([
    ['2026-12-01', '2026-12-27', 26],
    ['2026-12-13', '2026-12-27', 14],
    ['2026-12-27', '2027-01-26', 30],
    ['2024-02-28', '2024-03-01', 2],
    ['2025-02-28', '2025-03-01', 1],
    ['0001-01-01', '9999-12-31', 3652058],
    ['2026-12-27', '2026-12-27', 0],
  ])('%s to %s is %d, and the reverse is its negative', (from, to, days) => {
    expect(daysBetween(date(from), date(to))).toBe(days);
    expect(daysBetween(date(to), date(from))).toBe(days === 0 ? 0 : -days);
  });
  it('addDays(a, daysBetween(a, b)) is b for 10,000 random pairs with a fixed seed', () => {
    let seed = 20261231;
    const next = (below: number) => {
      seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
      return seed % below;
    };
    const first = date('0001-01-01');
    const random = () => addDays(first, next(3652059)) as CalendarDate;
    const wrong: string[] = [];
    for (let i = 0; i < 10000; i += 1) {
      const [a, b] = [random(), random()];
      if (readDate(a) !== a || addDays(a, daysBetween(a, b)) !== b) wrong.push(`${a} ${b}`);
    }
    expect(wrong).toEqual([]);
  });
  it('every day from 1899 to 2101 follows the day before it, and each is a date that reads', () => {
    let day = date('1899-01-01');
    let count = 0;
    const wrong: string[] = [];
    while (day < '2101-01-01') {
      const following = addDays(day, 1) as CalendarDate;
      if (readDate(following) !== following || daysBetween(day, following) !== 1 || !(following > day)) wrong.push(following);
      day = following;
      count += 1;
    }
    expect(wrong).toEqual([]);
    // 202 years with 49 leap days: 1900 and 2100 have none.
    expect(count).toBe(202 * 365 + 49);
  });
  it('refuses a result outside the years 0001 to 9999', () => {
    expect(addDays(date('9999-12-31'), 1)).toEqual({ refused: 'out-of-range', text: '9999-12-31' });
    expect(addDays(date('0001-01-01'), -1)).toEqual({ refused: 'out-of-range', text: '0001-01-01' });
  });
  it('a count that is not a whole number is the caller\'s mistake', () => {
    expect(() => addDays(date('2026-12-27'), 1.5)).toThrow(TypeError);
  });
});

describe('hours', () => {
  it('wholeHoursBetween counts whole hours that have passed', () => {
    expect(wholeHoursBetween(moment('2026-12-27T00:59:00.000Z'), moment('2026-12-27T18:01:00.000Z'))).toBe(17);
    expect(wholeHoursBetween(moment('2026-12-24T08:00:00.000Z'), moment('2026-12-27T08:59:00.000Z'))).toBe(72);
    expect(wholeHoursBetween(moment('2026-12-27T00:00:00.000Z'), moment('2026-12-27T18:00:00.000Z'))).toBe(18);
    expect(wholeHoursBetween(moment('2026-12-27T00:00:00.000Z'), moment('2026-12-27T17:59:59.999Z'))).toBe(17);
  });
  it('addHours is the sum behind an hour limit (R-AGE-2)', () => {
    const limit = addHours(moment('2026-12-24T08:00:00.000Z'), 72) as Moment;
    expect(limit).toBe('2026-12-27T08:00:00.000Z');
    // 72 hours 59 minutes after the record: it fails a 72-hour limit, though 72 whole hours have passed.
    expect(compareMoments(limit, moment('2026-12-27T08:59:00.000Z'))).toBe(-1);
    // Exactly 72 hours after: the record counts.
    expect(compareMoments(limit, moment('2026-12-27T08:00:00.000Z'))).toBe(0);
    expect(compareMoments(limit, moment('2026-12-27T07:59:59.999Z'))).toBe(1);
  });
  it('addHours does not know the New York clock change', () => {
    expect(addHours(moment('2026-03-07T12:00:00.000Z'), 24)).toBe('2026-03-08T12:00:00.000Z');
  });
  it('addHours refuses a result past the year 9999', () => {
    expect(addHours(moment('9999-12-31T23:00:00.000Z'), 1)).toEqual({ refused: 'out-of-range', text: '9999-12-31T23:00:00.000Z' });
    expect(addHours(moment('9999-12-31T22:59:59.999Z'), 1)).toBe('9999-12-31T23:59:59.999Z');
  });
});

describe('momentsOf', () => {
  it('runs from the start of the date at UTC+14 to its end at UTC-12 (R-AGE-3)', () => {
    expect(momentsOf(date('2026-12-27'))).toEqual({ earliest: '2026-12-26T10:00:00.000Z', latest: '2026-12-28T11:59:59.999Z' });
  });
});

describe('order (R-DIS-2a)', () => {
  const nine = record('2026-12-27', '2026-12-27T14:00:00.000Z');
  const noTime = record('2026-12-27');
  const three = record('2026-12-27', '2026-12-27T20:00:00.000Z');
  it('on one date, the later time is later when both have one; otherwise neither', () => {
    expect(order(three, nine)).toBe('later');
    expect(order(three, noTime)).toBe('neither');
    expect(order(noTime, nine)).toBe('neither');
    expect(order(nine, nine)).toBe('neither');
  });
  it('a record on a later date is later whatever its time', () => {
    const nextDay = record('2026-12-28');
    const nextDayEarlyUtc = record('2026-12-28', '2026-12-27T19:00:00.000Z');
    for (const earlier of [nine, noTime, three]) {
      expect(order(nextDay, earlier)).toBe('later');
      expect(order(nextDayEarlyUtc, earlier)).toBe('later');
    }
  });
  it('order(a, b) is the mirror of order(b, a) for every pair', () => {
    const all = [nine, noTime, three, record('2026-12-28'), record('2026-12-26', '2026-12-27T01:00:00.000Z')];
    const mirror = { later: 'earlier', earlier: 'later', neither: 'neither' } as const;
    for (const a of all) for (const b of all) expect(order(a, b)).toBe(mirror[order(b, a)]);
  });
});

describe('isAfterRun (R-AGE-3)', () => {
  const run = record('2026-12-27', '2026-12-27T17:00:00.000Z');
  it('is true for a date after the run date', () => {
    expect(isAfterRun(record('2026-12-28'), run)).toBe(true);
    expect(isAfterRun(record('2026-12-28'), record('2026-12-27'))).toBe(true);
  });
  it('is true for the same date with a later time', () => {
    expect(isAfterRun(record('2026-12-27', '2026-12-27T17:00:00.001Z'), run)).toBe(true);
    expect(isAfterRun(record('2026-12-27', '2026-12-27T17:00:00.000Z'), run)).toBe(false);
  });
  it('is false for the same date with no time on either side', () => {
    expect(isAfterRun(record('2026-12-27'), record('2026-12-27'))).toBe(false);
    expect(isAfterRun(record('2026-12-27'), run)).toBe(false);
    expect(isAfterRun(record('2026-12-27', '2026-12-27T23:00:00.000Z'), record('2026-12-27'))).toBe(false);
    expect(isAfterRun(record('2026-12-26'), run)).toBe(false);
  });
});

describe('lengths', () => {
  it('lengthInDays takes days and weeks only', () => {
    expect(lengthInDays(2, 'weeks')).toBe(14);
    expect(lengthInDays(1, 'week')).toBe(7);
    expect(lengthInDays(5, 'days')).toBe(5);
    for (const word of ['months', 'years', 'hours', 'fortnights', '']) {
      expect(lengthInDays(2, word)).toEqual({ refused: 'not-days-or-weeks', text: word });
    }
  });
  it('writeWeeksAndDays', () => {
    expect(writeWeeksAndDays(250)).toBe('35 weeks 5 days');
    expect(writeWeeksAndDays(280)).toBe('40 weeks 0 days');
    expect(writeWeeksAndDays(6)).toBe('0 weeks 6 days');
    expect(writeWeeksAndDays(0)).toBe('0 weeks 0 days');
    expect(writeWeeksAndDays(8)).toBe('1 week 1 day');
    expect(writeWeeksAndDays(-1)).toEqual({ refused: 'negative-count', text: '-1' });
  });
  it("the table holds CQL's eight calendar words, and a month and a year have no fixed length", () => {
    expect(LENGTH_WORDS.map((row) => row.word)).toEqual(['year', 'month', 'week', 'day', 'hour', 'minute', 'second', 'millisecond']);
    expect(LENGTH_WORDS.filter((row) => !row.fixed).map((row) => row.word)).toEqual(['year', 'month']);
    expect(lengthWord('weeks')).toBe(lengthWord('week'));
    expect(lengthWord('Weeks')).toBeNull();
    expect(lengthWord('weekss')).toBeNull();
  });
  it('the sets that each clause allows are subsets of the table', () => {
    expect([...LIMIT_LENGTH_WORDS].sort()).toEqual(['day', 'days', 'hour', 'hours', 'week', 'weeks']);
    expect([...READING_LENGTH_WORDS].sort()).toEqual(['day', 'days', 'week', 'weeks']);
    expect([...ELAPSED_LENGTH_WORDS].sort()).toEqual(['day', 'days', 'hour', 'hours']);
  });
});

describe('partial dates (P3.0c)', () => {
  const partial = (text: string): PartialDate => {
    const read = readPartialDate(text);
    if (isRefused(read)) throw new Error(`${text} was refused: ${read.refused}`);
    return read;
  };
  it.each(['2019', '0001', '9999', '2026-12', '2026-01'])('reads %s as what it is', (text) => {
    expect(readPartialDate(text)).toBe(text);
  });
  it.each([
    ['19', 'not-this-form'],
    ['2019-13', 'no-such-day'],
    ['2019-00', 'no-such-day'],
    ['0000', 'out-of-range'],
    ['0000-06', 'out-of-range'],
    ['2019-1', 'not-this-form'],
    ['2019 ', 'not-this-form'],
    ['about 2019', 'not-this-form'],
    ['2019T10:00', 'not-this-form'],
    ['2019-06-14', 'not-this-form'],
    ['12-2019', 'not-this-form'],
    ['', 'not-this-form'],
  ])('refuses %j as %s, with the text unchanged', (text, refused) => {
    expect(readPartialDate(text)).toEqual({ refused, text });
  });
  it('readDate still refuses a year or a month, so each form has one reader', () => {
    expect(readDate('2019')).toEqual({ refused: 'not-a-full-date', text: '2019' });
    expect(readDate('2026-12')).toEqual({ refused: 'not-a-full-date', text: '2026-12' });
    expect(recordDate('2019', null)).toEqual({ refused: 'not-a-full-date', text: '2019' });
  });
  it('possibleDays: every day in it, up to and including the run date (R-PDATE-4)', () => {
    const run = date('2026-12-31');
    expect(possibleDays(partial('2019'), run)).toEqual({ first: '2019-01-01', last: '2019-12-31' });
    expect(possibleDays(partial('2026'), run)).toEqual({ first: '2026-01-01', last: '2026-12-31' });
    expect(possibleDays(partial('2027'), run)).toBe('after-run');
    expect(possibleDays(partial('2026-12'), date('2026-12-15'))).toEqual({ first: '2026-12-01', last: '2026-12-15' });
    expect(possibleDays(partial('2026-12'), date('2026-12-01'))).toEqual({ first: '2026-12-01', last: '2026-12-01' });
    expect(possibleDays(partial('2026-12'), date('2026-11-30'))).toBe('after-run');
    expect(possibleDays(partial('2026'), date('2026-06-14'))).toEqual({ first: '2026-01-01', last: '2026-06-14' });
    expect(possibleDays(partial('2024-02'), run)).toEqual({ first: '2024-02-01', last: '2024-02-29' });
    expect(possibleDays(partial('2025-02'), run)).toEqual({ first: '2025-02-01', last: '2025-02-28' });
    expect(possibleDays(partial('2026-04'), run)).toEqual({ first: '2026-04-01', last: '2026-04-30' });
    expect(possibleDays(partial('0001'), run)).toEqual({ first: '0001-01-01', last: '0001-12-31' });
    expect(possibleDays(partial('9999'), date('9999-12-31'))).toEqual({ first: '9999-01-01', last: '9999-12-31' });
  });
  it('possibleDays of a full date is that day, with or without a time', () => {
    const run = date('2026-12-31');
    expect(possibleDays(record('2026-12-27'), run)).toEqual({ first: '2026-12-27', last: '2026-12-27' });
    expect(possibleDays(record('2026-12-27', '2026-12-28T01:00:00.000Z'), run)).toEqual({ first: '2026-12-27', last: '2026-12-27' });
    expect(possibleDays(record('2026-12-31'), run)).toEqual({ first: '2026-12-31', last: '2026-12-31' });
    expect(possibleDays(record('2027-01-01'), run)).toBe('after-run');
  });
  it('isCloser: inside it and more exact', () => {
    expect(isCloser(partial('2019-06'), partial('2019'))).toBe(true);
    expect(isCloser(date('2019-06-14'), partial('2019'))).toBe(true);
    expect(isCloser(date('2019-06-14'), partial('2019-06'))).toBe(true);
    expect(isCloser(partial('2019'), partial('2019'))).toBe(false);
    expect(isCloser(partial('2020-01'), partial('2019'))).toBe(false);
    expect(isCloser(partial('2019'), partial('2019-06'))).toBe(false);
    expect(isCloser(date('2019-07-14'), partial('2019-06'))).toBe(false);
    expect(isCloser(partial('2019-06'), partial('2019-06'))).toBe(false);
  });
  it('writePartialDate: what is known, and never a first or last day (R-PDATE-9)', () => {
    expect(writePartialDate(partial('2019'))).toBe('2019 (month and day not known)');
    expect(writePartialDate(partial('2026-12'))).toBe('December 2026 (day not known)');
    expect(writePartialDate(partial('2026-01'))).toBe('January 2026 (day not known)');
  });
  it('using a partial date where a full date is needed is a type error', () => {
    const year = partial('2019');
    const day = date('2026-12-27');
    const full = record('2026-12-27');
    // The compiler checks the lines below, and the build fails if one of them stops being an error. They never run.
    const neverRun = () => {
      // @ts-expect-error a partial date has no day count
      daysBetween(year, day);
      // @ts-expect-error a partial date has no order
      order(year, full);
      // @ts-expect-error a partial date is not after the run without its possible days
      isAfterRun(year, full);
      // @ts-expect-error a full date is not a partial date
      writePartialDate(day);
      // @ts-expect-error plain text is not a partial date
      possibleDays('2019', day);
    };
    expect(neverRun).toBeInstanceOf(Function);
    // The type of recordDate takes any text, so there the refusal is at run time.
    expect(recordDate(year, null)).toEqual({ refused: 'not-a-full-date', text: '2019' });
  });
});
