/**
 * Part B of the time module (card P3.0a): the clinic's clock.
 *
 * This is the only place where a UTC time becomes a clinic date. It never reads the clock, picks no zone by itself
 * and never uses the machine's own zone. The zone rules are the platform's, through `Intl.DateTimeFormat` given a
 * count of milliseconds. It imports part A and `quote` for its message, and nothing in `src/` outside this folder imports it.
 */
import { quote } from '../quote';
import { daysBetween, FALLBACK_ZONE, isRefused, readDate, readOffsetTime, readPartialDate, recordDate } from '../time';
import type { CalendarDate, Moment, PartialDate, RecordDate, Refused } from '../time';

type Wall = { date: string; hour: number; minute: number; second: number };

const formats = new Map<string, Intl.DateTimeFormat>();

/**
 * Throws unless the name has a `/`, does not begin with `Etc/`, and the platform accepts it. `UTC` is accepted too:
 * the caller passes it for a clinic with no zone filled in (owner, 2027-01-01). The module picks no zone by itself.
 */
export function checkZone(name: string): void {
  if (formats.has(name)) return;
  if (name !== FALLBACK_ZONE && (typeof name !== 'string' || !name.includes('/') || name.startsWith('Etc/'))) {
    throw new RangeError(`A clinic's time zone is a region name such as America/New_York. ${quote(name)} is not one.`);
  }
  // The platform throws a RangeError of its own for a name it does not know.
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: name,
    calendar: 'gregory',
    numberingSystem: 'latn',
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
  formats.set(name, format);
}

/** Milliseconds from 1970-01-01T00:00:00.000Z, for the platform. Found from the moment's text with part A's day count. */
function milliseconds(moment: Moment): number {
  const epoch = readDate('1970-01-01') as CalendarDate;
  const days = daysBetween(epoch, moment.slice(0, 10) as CalendarDate);
  const part = (from: number, to: number) => Number(moment.slice(from, to));
  return ((days * 24 + part(11, 13)) * 60 + part(14, 16)) * 60000 + part(17, 19) * 1000 + part(20, 23);
}

/** What the wall clock of a zone shows at a moment. */
function wall(moment: Moment, zone: string): Wall {
  checkZone(zone);
  const parts = new Map<string, string>(formats.get(zone)!.formatToParts(milliseconds(moment)).map((part) => [part.type, part.value]));
  const number = (type: string) => Number(parts.get(type));
  return { date: `${parts.get('year')!.padStart(4, '0')}-${parts.get('month')}-${parts.get('day')}`, hour: number('hour'), minute: number('minute'), second: number('second') };
}

/**
 * Reads exactly what a source sent. A time with `Z` or an offset becomes the UTC form, then the clinic's date in
 * `zone`, and all three are kept. A full date with no time keeps its date, has no time, and is never converted.
 * A year or a year and a month comes back as a partial date, exactly as sent. Only text that was not sent gives
 * "absent". Anything else is refused with the source's own text. Nothing is
 * rounded and no date is ever filled in. A bad zone throws, because it is the caller's mistake and not the
 * record's.
 *
 * A time stamped exactly midnight UTC is a real time and is converted like any other (owner, 2026-12-31).
 */
export function toRecordDate(text: string | undefined, zone: string): 'absent' | RecordDate | PartialDate | Refused {
  checkZone(zone);
  if (text === undefined) return 'absent';
  if (!text.includes('T')) {
    const date = readDate(text);
    if (!isRefused(date)) return recordDate(date, null);
    // A year or a year and a month is kept exactly as sent (card P3.0c). No zone is applied to it.
    return date.refused === 'not-a-full-date' ? readPartialDate(text) : date;
  }
  // A `Z` is an offset of nothing. Part A refuses it only because the date written beside it is not the clinic's, and that date is not used here.
  const read = readOffsetTime(text.endsWith('Z') ? `${text.slice(0, -1)}+00:00` : text);
  if (isRefused(read)) return { refused: read.refused, text };
  const made = recordDate(wall(read.utc, zone).date, { utc: read.utc, zone });
  // The clinic's date of a moment at the very edge of the years 0001 to 9999 can fall outside them.
  return isRefused(made) ? { refused: 'out-of-range', text } : made;
}

/** The run's "today" from a moment the caller supplies. The module never reads the clock. */
export function runDateAt(moment: Moment, zone: string): RecordDate {
  const made = recordDate(wall(moment, zone).date, { utc: moment, zone });
  if (isRefused(made)) throw new RangeError(`The clinic's date at ${moment} in ${zone} is outside the years 0001 to 9999.`);
  return made;
}

/** What the clinic's wall clock showed, for a screen to print. How a screen writes it is the screen's choice. */
export function clinicClock(record: RecordDate): { date: CalendarDate; hour: number; minute: number; second: number } | { date: CalendarDate } {
  if (record.time === null) return { date: record.date };
  const { hour, minute, second } = wall(record.time.utc, record.time.zone);
  return { date: record.date, hour, minute, second };
}
