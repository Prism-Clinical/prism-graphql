import { checkZone, clinicClock, runDateAt, toRecordDate } from '../../clinic-time';
import { isRefused, readMoment, recordDate } from '../../time';
import type { Moment, RecordDate } from '../../time';

/** P3.0a, part B: the clinic's clock. Every expected value here is the card's. */

const NEW_YORK = 'America/New_York';
const BERLIN = 'Europe/Berlin';

const made = (text: string, zone: string): RecordDate => {
  const result = toRecordDate(text, zone);
  if (typeof result === 'string' || isRefused(result)) throw new Error(`${text} in ${zone} gave ${JSON.stringify(result)}`);
  return result;
};

beforeAll(() => {
  // The zone rules are the platform's. A difference between two machines can be traced to this version.
  console.info(`Time zone data of this platform: ${process.versions.tz}.`);
});

describe('toRecordDate: a UTC time becomes the clinic date', () => {
  it.each([
    ['2026-12-28T01:00:00Z', NEW_YORK, '2026-12-27', '2026-12-28T01:00:00.000Z'],
    ['2026-12-28T04:59:59Z', NEW_YORK, '2026-12-27', '2026-12-28T04:59:59.000Z'],
    ['2026-12-28T05:00:00Z', NEW_YORK, '2026-12-28', '2026-12-28T05:00:00.000Z'],
    ['2026-07-01T03:59:59Z', NEW_YORK, '2026-06-30', '2026-07-01T03:59:59.000Z'],
    ['2026-07-01T04:00:00Z', NEW_YORK, '2026-07-01', '2026-07-01T04:00:00.000Z'],
    ['2026-12-27T23:30:00Z', BERLIN, '2026-12-28', '2026-12-27T23:30:00.000Z'],
    ['2026-12-27T20:00:00.123Z', NEW_YORK, '2026-12-27', '2026-12-27T20:00:00.123Z'],
  ])('%s in %s is on %s', (text, zone, date, utc) => {
    expect(toRecordDate(text, zone)).toEqual({ date, time: { utc, zone } });
  });
  it('the two moments that are both 1:30 at night when the clock goes back give one date and two moments', () => {
    const [first, second] = [made('2026-11-01T05:30:00Z', NEW_YORK), made('2026-11-01T06:30:00Z', NEW_YORK)];
    expect([first.date, second.date]).toEqual(['2026-11-01', '2026-11-01']);
    expect(first.time!.utc).not.toBe(second.time!.utc);
    expect(clinicClock(first)).toEqual({ date: '2026-11-01', hour: 1, minute: 30, second: 0 });
    expect(clinicClock(second)).toEqual({ date: '2026-11-01', hour: 1, minute: 30, second: 0 });
  });
  it('midnight UTC is a real time and is converted like any other', () => {
    expect(toRecordDate('2026-12-28T00:00:00Z', NEW_YORK)).toEqual({ date: '2026-12-27', time: { utc: '2026-12-28T00:00:00.000Z', zone: NEW_YORK } });
    expect(toRecordDate('2026-12-28T00:00:00Z', BERLIN)).toEqual({ date: '2026-12-28', time: { utc: '2026-12-28T00:00:00.000Z', zone: BERLIN } });
  });
  it('a date alone keeps its date in every zone and has no time', () => {
    for (const zone of [NEW_YORK, BERLIN, 'Pacific/Kiritimati', 'Pacific/Pago_Pago', 'Asia/Kolkata']) {
      expect(toRecordDate('2026-12-28', zone)).toEqual({ date: '2026-12-28', time: null });
      expect(toRecordDate('2026-12-27', zone)).toEqual({ date: '2026-12-27', time: null });
    }
  });
  it('a time with an offset and the same time with Z give equal results', () => {
    expect(toRecordDate('2026-12-27T20:00:00-05:00', NEW_YORK)).toEqual(toRecordDate('2026-12-28T01:00:00Z', NEW_YORK));
    // The offset a source wrote is not the clinic's: the clinic date comes from the zone.
    expect(made('2026-12-28T10:00:00+09:00', NEW_YORK).date).toBe('2026-12-27');
  });
  it('the farthest zones on each side', () => {
    expect(made('2026-12-27T10:00:00Z', 'Pacific/Kiritimati').date).toBe('2026-12-28');
    expect(made('2026-12-27T10:59:59Z', 'Pacific/Pago_Pago').date).toBe('2026-12-26');
  });
  it('a year or a year and a month is a partial date, exactly as sent, and no zone is applied to it (P3.0c)', () => {
    for (const zone of [NEW_YORK, 'Asia/Tokyo', 'Pacific/Kiritimati']) {
      expect(toRecordDate('2019', zone)).toBe('2019');
      expect(toRecordDate('2026', zone)).toBe('2026');
      expect(toRecordDate('2026-12', zone)).toBe('2026-12');
    }
    // 1 January is 1 January: there is no guess that it stands for a year (R-PDATE-2).
    expect(toRecordDate('2019-01-01', NEW_YORK)).toEqual({ date: '2019-01-01', time: null });
    expect(toRecordDate('2019-01', NEW_YORK)).toBe('2019-01');
  });
  it('only text that was not sent is absent', () => {
    expect(toRecordDate(undefined, NEW_YORK)).toBe('absent');
  });
  it.each([
    ['', 'not-this-form'],
    [' ', 'not-this-form'],
    ['2026-13', 'no-such-day'],
    ['0000', 'out-of-range'],
    ['2026T10:00', 'not-this-form'],
    ['about 2026', 'not-this-form'],
    ['2026-02-30', 'no-such-day'],
    ['2026-12-27T20:00:00', 'no-offset'],
    ['2026-12-27T20:00:00.0001Z', 'finer-than-a-thousandth'],
    ['2026-12-27T23:59:60Z', 'leap-second'],
    ['2026-02-30T10:00:00Z', 'no-such-day'],
    ['2026-12-27T20:00Z', 'not-this-form'],
    ['2026-12-27 20:00:00Z', 'not-this-form'],
    ['0001-01-01T00:00:00Z', 'out-of-range'],
  ])('refuses %j as %s, with the text unchanged', (text, refused) => {
    expect(toRecordDate(text, NEW_YORK)).toEqual({ refused, text });
  });
  it.each(['utc', 'GMT', 'Etc/UTC', 'EST', '-05:00', 'America/Nowhere', '', 'Etc/GMT+5'])('the zone %j throws, also when nothing was sent', (zone) => {
    expect(() => toRecordDate('2026-12-27', zone)).toThrow(RangeError);
    expect(() => toRecordDate(undefined, zone)).toThrow(RangeError);
    expect(() => checkZone(zone)).toThrow(RangeError);
  });
  it('a clinic with no zone filled in is read in UTC: the evening of the 27th in New York is already the 28th (owner, 2027-01-01)', () => {
    expect(toRecordDate('2026-12-27T20:00:00-05:00', 'UTC')).toEqual({ date: '2026-12-28', time: { utc: '2026-12-28T01:00:00.000Z', zone: 'UTC' } });
    expect(() => checkZone('UTC')).not.toThrow();
  });
  it('every result is accepted by recordDate', () => {
    for (const text of ['2026-12-28T01:00:00Z', '2026-07-01T03:59:59Z', '2026-11-01T05:30:00Z', '2026-12-27T20:00:00-05:00', '2026-12-27']) {
      for (const zone of [NEW_YORK, BERLIN, 'Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
        const result = made(text, zone);
        expect(recordDate(result.date, result.time)).toEqual(result);
      }
    }
  });
});

describe('runDateAt and clinicClock', () => {
  const moment = readMoment('2026-12-28T01:00:00.000Z') as Moment;
  it('the run date is the clinic date at the moment the caller supplies', () => {
    const run = runDateAt(moment, NEW_YORK);
    expect(run).toEqual({ date: '2026-12-27', time: { utc: moment, zone: NEW_YORK } });
    expect(clinicClock(run)).toEqual({ date: '2026-12-27', hour: 20, minute: 0, second: 0 });
  });
  it('a bad zone throws', () => {
    expect(() => runDateAt(moment, 'EST')).toThrow(RangeError);
  });
  it('a date with no time shows only the date', () => {
    expect(clinicClock(made('2026-12-27', NEW_YORK))).toEqual({ date: '2026-12-27' });
  });
  it('midnight on the clinic clock is hour 0', () => {
    expect(clinicClock(made('2026-12-28T05:00:00Z', NEW_YORK))).toEqual({ date: '2026-12-28', hour: 0, minute: 0, second: 0 });
  });
});
