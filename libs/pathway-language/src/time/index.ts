/**
 * Part A of the time module (card P3.0a): calendar dates and moments.
 *
 * This file and `src/clinic-time/` are the only code in the library that reads, compares, counts or writes a
 * date or a time. `src/__tests__/time/no-date-logic.test.ts` fails when such code appears anywhere else.
 *
 * Every function takes and returns text or whole numbers. Nothing here reads the clock, knows a zone's rules,
 * has a default or rounds. The machine's own date type is never used, because it accepts bad dates and moves
 * them. This file imports nothing.
 */

declare const calendarDateMark: unique symbol;
declare const momentMark: unique symbol;
declare const recordDateMark: unique symbol;
declare const partialDateMark: unique symbol;

/** The text `YYYY-MM-DD`: a real day in the years 0001 to 9999. Made only by `readDate` and `addDays`. */
export type CalendarDate = string & { readonly [calendarDateMark]: true };
/** The text `YYYY-MM-DDThh:mm:ss.sssZ` and no other form. Made only by the functions of this file. */
export type Moment = string & { readonly [momentMark]: true };
/**
 * The text `YYYY` or `YYYY-MM`, in the years 0001 to 9999: a date known only to the year or the month (card
 * P3.0c). Made only by `readPartialDate`. It is never a `RecordDate`, and no function fills in a month or a day.
 */
export type PartialDate = string & { readonly [partialDateMark]: true };
/**
 * The clinic's local date, and for a record with a time, the UTC time and the clinic's zone by its region name.
 * Made only by `recordDate`.
 */
export type RecordDate = {
  readonly date: CalendarDate;
  readonly time: null | { readonly utc: Moment; readonly zone: string };
  readonly [recordDateMark]: true;
};

export const REFUSED_REASONS = [
  'not-a-full-date',
  'no-such-day',
  'no-offset',
  'leap-second',
  'finer-than-a-thousandth',
  'not-this-form',
  'date-far-from-time',
  'bad-zone',
  'not-days-or-weeks',
  'out-of-range',
  'negative-count',
] as const;
export type RefusedReason = (typeof REFUSED_REASONS)[number];
/** Why a text was not read. `text` is the text exactly as it arrived. */
export type Refused = { readonly refused: RefusedReason; readonly text: string };

export const isRefused = (value: unknown): value is Refused => typeof value === 'object' && value !== null && 'refused' in value;

const refuse = (refused: RefusedReason, text: string): Refused => ({ refused, text });

// Whole-number arithmetic on the year, month and day.

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = 60 * MS_PER_SECOND;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

const isLeap = (year: number): boolean => year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
const daysInMonth = (year: number, month: number): number => (month === 2 ? (isLeap(year) ? 29 : 28) : [4, 6, 9, 11].includes(month) ? 30 : 31);

/** The count of days from 1970-01-01 to a day of the Gregorian calendar. Negative before it. */
function dayNumber(year: number, month: number, day: number): number {
  const y = month <= 2 ? year - 1 : year;
  const era = Math.floor(y / 400);
  const yearOfEra = y - era * 400;
  const dayOfYear = Math.floor((153 * (month > 2 ? month - 3 : month + 9) + 2) / 5) + day - 1;
  const dayOfEra = yearOfEra * 365 + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100) + dayOfYear;
  return era * 146097 + dayOfEra - 719468;
}

/** The reverse of `dayNumber`. */
function dayOf(count: number): { year: number; month: number; day: number } {
  const z = count + 719468;
  const era = Math.floor(z / 146097);
  const dayOfEra = z - era * 146097;
  const yearOfEra = Math.floor((dayOfEra - Math.floor(dayOfEra / 1460) + Math.floor(dayOfEra / 36524) - Math.floor(dayOfEra / 146096)) / 365);
  const dayOfYear = dayOfEra - (365 * yearOfEra + Math.floor(yearOfEra / 4) - Math.floor(yearOfEra / 100));
  const shifted = Math.floor((5 * dayOfYear + 2) / 153);
  const day = dayOfYear - Math.floor((153 * shifted + 2) / 5) + 1;
  const month = shifted < 10 ? shifted + 3 : shifted - 9;
  return { year: yearOfEra + era * 400 + (month <= 2 ? 1 : 0), month, day };
}

const FIRST_DAY = dayNumber(1, 1, 1);
const LAST_DAY = dayNumber(9999, 12, 31);

const pad = (value: number, width: number): string => String(value).padStart(width, '0');
const wholeNumber = (value: number, what: string): void => {
  if (!Number.isSafeInteger(value)) throw new TypeError(`${what} must be a whole number, and ${String(value)} is not.`);
};

const writeDay = (count: number): CalendarDate => {
  const { year, month, day } = dayOf(count);
  return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}` as CalendarDate;
};
/** The day count of a date that was already read. */
const dayCount = (date: CalendarDate): number => dayNumber(Number(date.slice(0, 4)), Number(date.slice(5, 7)), Number(date.slice(8, 10)));

/** Milliseconds from 1970-01-01T00:00:00.000Z. A moment has this form only inside this file. */
const milliseconds = (moment: Moment): number =>
  dayCount(moment.slice(0, 10) as CalendarDate) * MS_PER_DAY +
  Number(moment.slice(11, 13)) * MS_PER_HOUR +
  Number(moment.slice(14, 16)) * MS_PER_MINUTE +
  Number(moment.slice(17, 19)) * MS_PER_SECOND +
  Number(moment.slice(20, 23));

const inRange = (ms: number): boolean => ms >= FIRST_DAY * MS_PER_DAY && ms < (LAST_DAY + 1) * MS_PER_DAY;

const writeMoment = (ms: number): Moment => {
  const day = Math.floor(ms / MS_PER_DAY);
  const rest = ms - day * MS_PER_DAY;
  const hour = Math.floor(rest / MS_PER_HOUR);
  const minute = Math.floor((rest % MS_PER_HOUR) / MS_PER_MINUTE);
  const second = Math.floor((rest % MS_PER_MINUTE) / MS_PER_SECOND);
  return `${writeDay(day)}T${pad(hour, 2)}:${pad(minute, 2)}:${pad(second, 2)}.${pad(rest % MS_PER_SECOND, 3)}Z` as Moment;
};

// Reading.

/** Reads a full date. A year or a month alone, an impossible day, and any other text are refused. */
export function readDate(text: string): CalendarDate | Refused {
  if (/^\d{4}(-\d{2})?$/.test(text)) return refuse('not-a-full-date', text);
  const found = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (found === null) return refuse('not-this-form', text);
  const [year, month, day] = [Number(found[1]), Number(found[2]), Number(found[3])];
  if (year === 0) return refuse('out-of-range', text);
  if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return refuse('no-such-day', text);
  return text as CalendarDate;
}

/** Reads a year or a year and a month as what it is (R-PDATE-1). A full date is refused, so each form has one reader. */
export function readPartialDate(text: string): PartialDate | Refused {
  const found = /^(\d{4})(?:-(\d{2}))?$/.exec(text);
  if (found === null) return refuse('not-this-form', text);
  if (found[1] === '0000') return refuse('out-of-range', text);
  if (found[2] !== undefined && (found[2] < '01' || found[2] > '12')) return refuse('no-such-day', text);
  return text as PartialDate;
}

/**
 * The days a date could be, cut off at the run date (R-PDATE-4). For a full date both are that day. When every
 * such day is after the run date, the answer is 'after-run'. Neither day is ever the record's date.
 */
export function possibleDays(date: RecordDate | PartialDate, run: CalendarDate): { first: CalendarDate; last: CalendarDate } | 'after-run' {
  let first: CalendarDate;
  let last: CalendarDate;
  if (typeof date !== 'string') {
    first = last = date.date;
  } else {
    const year = Number(date.slice(0, 4));
    const [firstMonth, lastMonth] = date.length === 4 ? [1, 12] : [Number(date.slice(5, 7)), Number(date.slice(5, 7))];
    first = writeDay(dayNumber(year, firstMonth, 1));
    last = writeDay(dayNumber(year, lastMonth, daysInMonth(year, lastMonth)));
  }
  if (first > run) return 'after-run';
  return { first, last: last > run ? run : last };
}

/** True when `date` lies inside `than` and is more exact: a month or a day of that year, or a day of that month. */
export function isCloser(date: CalendarDate | PartialDate, than: PartialDate): boolean {
  return date.length > than.length && date.startsWith(`${than}-`);
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** The one printed form (R-PDATE-9): `2019 (month and day not known)` and `December 2026 (day not known)`. */
export function writePartialDate(date: PartialDate): string {
  return date.length === 4 ? `${date} (month and day not known)` : `${MONTHS[Number(date.slice(5, 7)) - 1]} ${date.slice(0, 4)} (day not known)`;
}

/**
 * Reads the date and the time of day of a written time, and says what follows the time: `Z`, an offset or
 * nothing. The fraction may have any count of digits, and those past the third must be 0.
 */
function readTime(text: string): { day: number; date: CalendarDate; msOfDay: number; tail: string } | Refused {
  const found = /^([^T]*)T(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})?$/.exec(text);
  if (found === null) return refuse('not-this-form', text);
  const date = readDate(found[1]!);
  if (isRefused(date)) return refuse(date.refused, text);
  const [hour, minute, second] = [Number(found[2]), Number(found[3]), Number(found[4])];
  if (second === 60) return refuse('leap-second', text);
  if (hour > 23 || minute > 59 || second > 59) return refuse('not-this-form', text);
  const fraction = found[5] ?? '';
  if (/[1-9]/.test(fraction.slice(3))) return refuse('finer-than-a-thousandth', text);
  const msOfDay = hour * MS_PER_HOUR + minute * MS_PER_MINUTE + second * MS_PER_SECOND + Number(fraction.slice(0, 3).padEnd(3, '0'));
  return { day: dayCount(date), date, msOfDay, tail: found[6] ?? '' };
}

/** Reads a moment in the one UTC form, `YYYY-MM-DDThh:mm:ss.sssZ`. */
export function readMoment(text: string): Moment | Refused {
  const time = readTime(text);
  if (isRefused(time)) return time;
  if (text.length !== 24 || time.tail !== 'Z') return refuse('not-this-form', text);
  return text as Moment;
}

/**
 * Reads a time written with an offset, such as `2026-12-27T20:00:00.000-05:00`. `date` is the date as written
 * and `utc` is found by subtraction. `Z` is refused, because a `Z` time shows a UTC date and not the clinic's.
 */
export function readOffsetTime(text: string): { date: CalendarDate; utc: Moment } | Refused {
  const time = readTime(text);
  if (isRefused(time)) return time;
  if (time.tail === '') return refuse('no-offset', text);
  if (time.tail === 'Z') return refuse('not-this-form', text);
  const [hours, minutes] = [Number(time.tail.slice(1, 3)), Number(time.tail.slice(4, 6))];
  if (minutes > 59) return refuse('not-this-form', text);
  const offset = (time.tail.startsWith('-') ? -1 : 1) * (hours * MS_PER_HOUR + minutes * MS_PER_MINUTE);
  if (offset < -12 * MS_PER_HOUR || offset > 14 * MS_PER_HOUR) return refuse('out-of-range', text);
  const ms = time.day * MS_PER_DAY + time.msOfDay - offset;
  if (!inRange(ms)) return refuse('out-of-range', text);
  return { date: time.date, utc: writeMoment(ms) };
}

/**
 * Every moment a date without a time could stand for: from the start of that date at UTC+14 to its end at
 * UTC-12 (R-AGE-3). The caller cuts the range off at the run. Near the first and the last day the range ends at
 * the first and the last moment there is.
 */
export function momentsOf(date: CalendarDate): { earliest: Moment; latest: Moment } {
  const start = dayCount(date) * MS_PER_DAY;
  const first = FIRST_DAY * MS_PER_DAY;
  const last = (LAST_DAY + 1) * MS_PER_DAY - 1;
  return { earliest: writeMoment(Math.max(first, start - 14 * MS_PER_HOUR)), latest: writeMoment(Math.min(last, start + MS_PER_DAY - 1 + 12 * MS_PER_HOUR)) };
}

/**
 * The zone of a clinic with no time zone filled in (owner, 2027-01-01). It stands for that and for nothing else: a
 * real zone is a region name with a `/`. A run that used it says so with its results (card P3.10).
 */
export const FALLBACK_ZONE = 'UTC';

/**
 * The only way to make a `RecordDate`. With a time, it refuses a date that is more than 12 hours behind the UTC
 * time or more than 14 hours ahead of it, and a zone name that is empty, has no `/` or begins with `Etc/`, other than `FALLBACK_ZONE`.
 *
 * It holds no zone rules, so it does not check that the date is right for the zone, and it cannot tell a real
 * region name from an invented one. `checkZone` of `src/clinic-time/` does that.
 */
export function recordDate(date: string, time: null | { readonly utc: string; readonly zone: string }): RecordDate | Refused {
  const day = readDate(date);
  if (isRefused(day)) return day;
  if (time === null) return Object.freeze({ date: day, time: null }) as RecordDate;
  const utc = readMoment(time.utc);
  if (isRefused(utc)) return utc;
  const { zone } = time;
  if (zone !== FALLBACK_ZONE && (typeof zone !== 'string' || !zone.includes('/') || zone.startsWith('Etc/'))) return refuse('bad-zone', String(zone));
  const { earliest, latest } = momentsOf(day);
  if (compareMoments(utc, earliest) < 0 || compareMoments(utc, latest) > 0) return refuse('date-far-from-time', date);
  return Object.freeze({ date: day, time: Object.freeze({ utc, zone }) }) as RecordDate;
}

// Counting and comparing.

/** Calendar days from one date to another, negative when `to` is earlier. */
export function daysBetween(from: CalendarDate, to: CalendarDate): number {
  return dayCount(to) - dayCount(from);
}

/** The date that many days later. A result outside the years 0001 to 9999 is refused. */
export function addDays(date: CalendarDate, days: number): CalendarDate | Refused {
  wholeNumber(days, 'A count of days');
  const count = dayCount(date) + days;
  return count < FIRST_DAY || count > LAST_DAY ? refuse('out-of-range', date) : writeDay(count);
}

export function compareMoments(a: Moment, b: Moment): -1 | 0 | 1 {
  // The one form has a fixed width and its parts run from the largest to the smallest, so the texts sort as the moments do.
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * The moment that many whole hours later. This is the one sum behind the hour limits: a record is inside a limit
 * of `n` hours when `compareMoments(addHours(observed, n), run)` is not -1.
 */
export function addHours(moment: Moment, hours: number): Moment | Refused {
  wholeNumber(hours, 'A count of hours');
  const ms = milliseconds(moment) + hours * MS_PER_HOUR;
  return inRange(ms) ? writeMoment(ms) : refuse('out-of-range', moment);
}

/**
 * Whole hours that have passed, as R-EVT-5 requires for `elapsed hours`, and for nothing else. It never counts
 * clock hours crossed, and it is never used for a limit (R-AGE-2): `addHours` is.
 */
export function wholeHoursBetween(from: Moment, to: Moment): number {
  return Math.trunc((milliseconds(to) - milliseconds(from)) / MS_PER_HOUR);
}

/**
 * R-DIS-2a: a later date is later; on one date, the later time is later when both have one; otherwise neither.
 * It is the only meaning of "later" for evidence, readings and events.
 */
export function order(a: RecordDate, b: RecordDate): 'later' | 'earlier' | 'neither' {
  if (a.date !== b.date) return a.date > b.date ? 'later' : 'earlier';
  if (a.time === null || b.time === null) return 'neither';
  const times = compareMoments(a.time.utc, b.time.utc);
  return times > 0 ? 'later' : times < 0 ? 'earlier' : 'neither';
}

/**
 * Which of two copies' dates is kept when the copies are one record (card P3.10): negative when `a` is. A full
 * date over a month, a month over a year; then the earlier; on one day, the one with a time; then the earlier
 * time; then the zone by its text. The date is compared before the time, so this is one order over all dates
 * and the order of the copies never matters.
 */
export function keepOrder(a: RecordDate | PartialDate, b: RecordDate | PartialDate): number {
  if (typeof a === 'string' || typeof b === 'string') {
    if (typeof a !== 'string') return -1;
    if (typeof b !== 'string') return 1;
    return b.length - a.length || (a < b ? -1 : a > b ? 1 : 0);
  }
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  if (a.time === null || b.time === null) return a.time === b.time ? 0 : a.time === null ? 1 : -1;
  return compareMoments(a.time.utc, b.time.utc) || (a.time.zone < b.time.zone ? -1 : a.time.zone > b.time.zone ? 1 : 0);
}

/** True when the record's date is after the run date, or when both have a time and the record's is later (R-AGE-3). */
export function isAfterRun(record: RecordDate, run: RecordDate): boolean {
  if (record.date > run.date) return true;
  return record.time !== null && run.time !== null && compareMoments(record.time.utc, run.time.utc) > 0;
}

// Length words.

/** One of CQL's eight calendar words. `milliseconds` is null where the length is not fixed. */
export type LengthWord = { readonly word: string; readonly plural: string; readonly fixed: boolean; readonly milliseconds: number | null };

const fixed = (word: string, ms: number): LengthWord => ({ word, plural: `${word}s`, fixed: true, milliseconds: ms });
const notFixed = (word: string): LengthWord => ({ word, plural: `${word}s`, fixed: false, milliseconds: null });

/** The one table of length words. A month and a year have no fixed length. */
export const LENGTH_WORDS: readonly LengthWord[] = [
  notFixed('year'),
  notFixed('month'),
  fixed('week', 7 * MS_PER_DAY),
  fixed('day', MS_PER_DAY),
  fixed('hour', MS_PER_HOUR),
  fixed('minute', MS_PER_MINUTE),
  fixed('second', MS_PER_SECOND),
  fixed('millisecond', 1),
];

/** The row of a length word, written in the singular or the plural. Null for any other text. */
export const lengthWord = (text: string): LengthWord | null => LENGTH_WORDS.find((row) => row.word === text || row.plural === text) ?? null;

/** A named subset of the table: both written forms of each word. */
const wordSet = (...words: string[]): ReadonlySet<string> => new Set(LENGTH_WORDS.filter((row) => words.includes(row.word)).flatMap((row) => [row.word, row.plural]));

/** The words of `current within`, `counts from` and `not within`. */
export const LIMIT_LENGTH_WORDS = wordSet('hour', 'day', 'week');
/** The words a reading is held in. */
export const READING_LENGTH_WORDS = wordSet('day', 'week');
/** The words of `elapsed`. */
export const ELAPSED_LENGTH_WORDS = wordSet('day', 'hour');

/** A length in days. Days and weeks only; any other word is refused. */
export function lengthInDays(count: number, word: string): number | Refused {
  wholeNumber(count, 'A count of days or weeks');
  const row = READING_LENGTH_WORDS.has(word) ? lengthWord(word) : null;
  return row === null ? refuse('not-days-or-weeks', word) : (count * row.milliseconds!) / MS_PER_DAY;
}

/** 250 gives `35 weeks 5 days`. A negative count is refused, because R-AT-4 never prints a negative age. */
export function writeWeeksAndDays(days: number): string | Refused {
  wholeNumber(days, 'A count of days');
  if (days < 0) return refuse('negative-count', String(days));
  const [weeks, rest] = [Math.floor(days / 7), days % 7];
  return `${weeks} ${weeks === 1 ? 'week' : 'weeks'} ${rest} ${rest === 1 ? 'day' : 'days'}`;
}
