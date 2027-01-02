/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.37: which value a reading gives (VOCAB R-READ-4). The value is known, or it
 * is not known and says why. It never falls back to an older value. Every expected value is worked out by hand
 * from the rules. Every case is run with its records in every order.
 */
import { absent, malformed, present, quantityOf } from '../../record/build';
import type { Field } from '../../record/types';
import { chosenValue, type Counted } from '../../reading/choose';
import { recordSteps, type HeldIn } from '../../reading/steps';
import { forEveryDate } from '../../select';
import { addDays, isRefused, possibleDays, readPartialDate, recordDate, type PartialDate, type RecordDate, type Refused } from '../../time';

type Use = 'agreed' | 'latest' | 'first';
type When = Field<RecordDate | PartialDate>;
type Value = Counted<unknown>['value'];
type Rec = { readonly id: string };
type Line = readonly [when: When, value: Value];

const USES: readonly Use[] = ['agreed', 'latest', 'first'];

const ok = <T>(value: T): Exclude<T, Refused> => {
  if (isRefused(value)) throw new Error(`test setup: ${value.refused}`);
  return value as Exclude<T, Refused>;
};
const dated = (date: string, time?: string): RecordDate => ok(recordDate(date, time === undefined ? null : { utc: `${date}T${time}:00.000Z`, zone: 'UTC' }));
/** A day of December 2026, with a time of day or without one. */
const dec = (day: number, time?: string): When => present(dated(`2026-12-${day}`, time));
/** Known only to the year or the month. */
const only = (text: string): When => present(ok(readPartialDate(text)));
const NO_DATE: When = absent;
const NOV_30: When = present(dated('2026-11-30'));
const BAD_DATE: When = malformed('last Tuesday');

const val = (steps: number | bigint): Value => ({ state: 'known', steps: BigInt(steps) });
const UNREADABLE: Value = { state: 'unknown' };

const RUN = dated('2026-12-27', '10:00');

const orders = <T>(items: readonly T[]): T[][] => (items.length < 2 ? [[...items]] : items.flatMap((item, i) => orders([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest])));
const idsOf = (records: readonly Rec[]): string => records.map((r) => r.id).sort().join('');

type Causes = readonly ('Conflicting' | 'Invalid')[];
/** A number of steps, or the causes of an unknown value. */
type Answer = number | bigint | Causes;
const INVALID: Causes = ['Invalid'];
const CONFLICTING: Causes = ['Conflicting'];
const BOTH: Causes = ['Conflicting', 'Invalid'];

/** The lines are named a, b, c… as written. */
const counted = (lines: readonly Line[]): Counted<Rec>[] => lines.map(([observed, value], i) => ({ record: { id: String.fromCharCode(97 + i) }, observed, value }));

/** Gives the answer in one order of the records, after checking that each record is in one of the two lists, once. */
const choose = (records: readonly Counted<Rec>[], use: Use, run: RecordDate) => {
  const { from, notChosen, ...answer } = chosenValue(Object.freeze([...records]), use, run);
  const given = records.map((r) => r.record);
  const listed = [...from, ...notChosen];
  expect(listed).toHaveLength(given.length);
  expect(new Set(listed)).toEqual(new Set(given));
  expect(given.every((record) => listed.includes(record))).toBe(true); // the same objects, not copies
  return { answer, aside: idsOf(notChosen) };
};

/** `aside` names the records that are not chosen. Null where a test does not look at it. */
const expectChosen = (lines: readonly Line[], use: Use, expected: Answer, aside: string | null, run = RUN): void => {
  const answer = typeof expected === 'object' ? { state: 'unknown', causes: expected } : { state: 'known', steps: BigInt(expected) };
  const inOrder = counted(lines);
  for (const records of orders(inOrder)) {
    const got = choose(records, use, run);
    expect(got.answer).toStrictEqual(answer);
    if (aside !== null) expect(got.aside).toBe(aside);
  }
};

type Case = readonly [name: string, lines: readonly Line[], use: Use, expected: Answer, aside: string | null];

describe('the examples of the card', () => {
  const two: Line[] = [[dec(21), val(100)], [dec(22), val(130)]];
  const badDate: Line[] = [[BAD_DATE, val(130)], [dec(22), val(130)]];
  const olderAndConflict: Line[] = [[dec(20), val(100)], [dec(22), val(110)], [dec(22), val(130)], [BAD_DATE, val(130)]];
  it.each<Case>([
    ['21 Dec 100, 22 Dec 130', two, 'latest', 130, 'a'],
    ['21 Dec 100, 22 Dec 130', two, 'first', 100, 'b'],
    ['21 Dec 100, 22 Dec 130', two, 'agreed', CONFLICTING, ''],
    ['21 Dec 130, 22 Dec 130', [[dec(21), val(130)], [dec(22), val(130)]], 'agreed', 130, ''],
    ['22 Dec 100, 22 Dec 130', [[dec(22), val(100)], [dec(22), val(130)]], 'latest', CONFLICTING, ''],
    ['21 Dec 130, 22 Dec unreadable', [[dec(21), val(130)], [dec(22), UNREADABLE]], 'latest', INVALID, 'a'],
    ['21 Dec unreadable, 22 Dec 130', [[dec(21), UNREADABLE], [dec(22), val(130)]], 'latest', 130, 'a'],
    ['no date 100, 22 Dec 130', [[NO_DATE, val(100)], [dec(22), val(130)]], 'latest', INVALID, ''],
    ['no date 130, 22 Dec 130', [[NO_DATE, val(130)], [dec(22), val(130)]], 'latest', 130, ''],
    ['"2019" 100, 22 Dec 130', [[only('2019'), val(100)], [dec(22), val(130)]], 'latest', 130, 'a'],
    ['unreadable date 130, 22 Dec 130', badDate, 'agreed', 130, ''],
    // The record without a readable date could be the older or the newer, so neither is left out on every day.
    ['unreadable date 130, 22 Dec 130', badDate, 'latest', INVALID, ''],
    ['22 Dec at 08:00 100, at 09:00 130, no time 130', [[dec(22, '08:00'), val(100)], [dec(22, '09:00'), val(130)], [dec(22), val(130)]], 'latest', 130, 'a'],
    ['22 Dec 100, 130 and unreadable', [[dec(22), val(100)], [dec(22), val(130)], [dec(22), UNREADABLE]], 'latest', BOTH, ''],
    ['20 Dec 100, 22 Dec 130, unreadable date 130', [[dec(20), val(100)], [dec(22), val(130)], [BAD_DATE, val(130)]], 'latest', INVALID, 'a'],
    ['20 Dec 100, 22 Dec 110, 22 Dec 130, unreadable date 130', olderAndConflict, 'latest', BOTH, 'a'],
    ['20 Dec 100, 22 Dec 110, 22 Dec 130, unreadable date 130', olderAndConflict, 'first', INVALID, 'bc'],
    ['22 Dec 100, 22 Dec 130, no date 130', [[dec(22), val(100)], [dec(22), val(130)], [NO_DATE, val(130)]], 'latest', BOTH, ''],
    ['22 Dec 100, 28 Dec 130', [[dec(22), val(100)], [dec(28), val(130)]], 'agreed', BOTH, ''],
    ['30 Nov 100, 30 Nov 130, "2026-12" 140', [[NOV_30, val(100)], [NOV_30, val(130)], [only('2026-12'), val(140)]], 'latest', 140, 'ab'],
    ['two records without a date, 100 and 130', [[NO_DATE, val(100)], [NO_DATE, val(130)]], 'latest', INVALID, ''],
  ])('%s', (_, lines, use, expected, aside) => expectChosen(lines, use, expected, aside));

  it.each(USES)('28 Dec 130 alone is Invalid under %s', (use) => expectChosen([[dec(28), val(130)]], use, INVALID, ''));
  it.each(USES)('"2027" 130 alone is Invalid under %s', (use) => expectChosen([[only('2027'), val(130)]], use, INVALID, ''));
  it.each(USES)('a record later on the run date than the run is Invalid under %s', (use) => expectChosen([[dec(27, '10:01'), val(130)]], use, INVALID, ''));
});

describe('a reading in days, with the steps of P6.31 (for P6.42)', () => {
  const ucum = (value: string) => ({ value, quoted: true });
  const BY_DAY: HeldIn = { unit: ucum('d'), step: { value: '1', unit: null } };
  const BY_WEEK: HeldIn = { unit: ucum('d'), step: { value: '1', unit: ucum('wk') } };
  const steps = (value: string, unit: string, held: HeldIn) => recordSteps(present(quantityOf(value, unit)), held);

  it("31 'wk' and then 224 'd', by one day, gives 224", () => {
    expect(steps('31', 'wk', BY_DAY)).toStrictEqual({ state: 'known', steps: 217n }); // 31 × 7
    expectChosen([[dec(21), steps('31', 'wk', BY_DAY)], [dec(22), steps('224', 'd', BY_DAY)]], 'latest', 224, 'a');
  });

  it("31 'wk' and then 224 'd', by one week, gives 32", () => {
    expectChosen([[dec(21), steps('31', 'wk', BY_WEEK)], [dec(22), steps('224', 'd', BY_WEEK)]], 'latest', 32, 'a'); // 224 / 7
  });

  it("31 'wk' and then 225 'd', by one week, is Invalid and never 31", () => {
    const between = steps('225', 'd', BY_WEEK); // 32 weeks and 1 day
    expect(between).toStrictEqual({ state: 'unknown', reason: 'between-steps' });
    expectChosen([[dec(21), steps('31', 'wk', BY_WEEK)], [dec(22), between]], 'latest', INVALID, 'a');
  });
});

describe('agreed takes every record and does not look at the date', () => {
  it.each<Case>([
    ['one unreadable value is never passed over', [[dec(21), UNREADABLE], [dec(22), val(130)]], 'agreed', INVALID, ''],
    ['two values and an unreadable one have both causes', [[dec(20), val(100)], [dec(21), val(130)], [dec(22), UNREADABLE]], 'agreed', BOTH, ''],
    ['no date, a year, an unreadable date and a day', [[NO_DATE, val(130)], [only('2019'), val(130)], [BAD_DATE, val(130)], [dec(22), val(130)]], 'agreed', 130, ''],
    ['a different value without a date conflicts', [[NO_DATE, val(100)], [dec(22), val(130)]], 'agreed', CONFLICTING, ''],
    ['a different value with an unreadable date conflicts', [[BAD_DATE, val(100)], [dec(22), val(130)]], 'agreed', CONFLICTING, ''],
  ])('%s', (_, lines, use, expected, aside) => expectChosen(lines, use, expected, aside));
});

describe('a record dated after the run is never passed over', () => {
  // Under `first` the earlier record would otherwise win, and under `agreed` the values are the same.
  it.each(USES)('beside an earlier record with the same value, under %s', (use) => {
    for (const after of [dec(28), dec(27, '10:01'), only('2027'), only('2027-01')]) expectChosen([[dec(22), val(130)], [after, val(130)]], use, INVALID, null);
  });

  it.each(USES)('a record at the time of the run, or on its date without a time, is not after it, under %s', (use) => {
    expectChosen([[dec(27, '10:00'), val(130)]], use, 130, '');
    expectChosen([[dec(27), val(130)]], use, 130, '');
    expectChosen([[dec(27, '23:00'), val(130)]], use, 130, '', dated('2026-12-27')); // the run has no time to be later than
  });
});

describe('latest and first', () => {
  it.each<Case>([
    ['first is Invalid when the first record cannot be read', [[dec(21), UNREADABLE], [dec(22), val(130)]], 'first', INVALID, 'b'],
    ['first passes over a later record that cannot be read', [[dec(21), val(130)], [dec(22), UNREADABLE]], 'first', 130, 'b'],
    ['an unreadable date is Invalid under first too', [[BAD_DATE, val(130)], [dec(22), val(130)]], 'first', INVALID, ''],
    ['an unreadable date is Invalid for a record alone', [[BAD_DATE, val(130)]], 'latest', INVALID, ''],
    ['a later time on the same day wins', [[dec(22, '08:00'), val(100)], [dec(22, '09:00'), val(130)]], 'latest', 130, 'a'],
    ['an earlier time on the same day wins', [[dec(22, '08:00'), val(100)], [dec(22, '09:00'), val(130)]], 'first', 100, 'b'],
    ['a later unreadable value on the same day is not passed over', [[dec(22, '08:00'), val(130)], [dec(22, '09:00'), UNREADABLE]], 'latest', INVALID, 'a'],
    ['a record without a time is not earlier than 09:00', [[dec(22), val(100)], [dec(22, '09:00'), val(130)]], 'latest', CONFLICTING, ''],
    // No time and 08:00 count, and 09:00 is later than 08:00.
    ['a record without a time is not later than 08:00', [[dec(22, '08:00'), val(100)], [dec(22, '09:00'), val(130)], [dec(22), val(130)]], 'first', CONFLICTING, 'b'],
    ['two equal values at the latest time agree', [[dec(21), val(100)], [dec(22), val(130)], [dec(22), val(130)]], 'latest', 130, 'a'],
  ])('%s', (_, lines, use, expected, aside) => expectChosen(lines, use, expected, aside));
});

describe('a date that is missing, or only a year or a month, is tried on every day it can be', () => {
  it.each<Case>([
    ['no date, alone', [[NO_DATE, val(130)]], 'latest', 130, ''],
    ['this year, alone: the days after the run are not tried', [[only('2026'), val(130)]], 'latest', 130, ''],
    ['no date and no readable value, alone', [[NO_DATE, UNREADABLE]], 'latest', INVALID, ''],
    ['no date 130 twice', [[NO_DATE, val(130)], [NO_DATE, val(130)]], 'latest', 130, ''],
    ['no date 100 may be the first', [[NO_DATE, val(100)], [dec(22), val(130)]], 'first', INVALID, ''],
    ['"2019" is always the first', [[only('2019'), val(100)], [dec(22), val(130)]], 'first', 100, 'b'],
    ['a month is always later than the month before', [[only('2026-12'), val(100)], [present(dated('2026-11-30')), val(130)]], 'latest', 100, 'b'],
    ['a month that holds the other day, with another value', [[only('2026-12'), val(100)], [dec(22), val(130)]], 'latest', INVALID, ''],
    // December is later than 30 November on each of its days. Within December either record may be the later one.
    ['a month that holds the other day, with the same value', [[only('2026-12'), val(130)], [dec(22), val(130)], [present(dated('2026-11-30')), val(100)]], 'latest', 130, 'c'],
    // Before the 22nd it is 130, and from then on the value is unreadable.
    ['no date and no readable value is not passed over', [[NO_DATE, UNREADABLE], [dec(22), val(130)]], 'latest', INVALID, ''],
    ['"2019" without a readable value is passed over', [[only('2019'), UNREADABLE], [dec(22), val(130)]], 'latest', 130, 'a'],
    // Up to the 22nd it is Conflicting, and after it 130: two answers, so Invalid. The two full dates conflict by themselves.
    ['Conflicting on some days only, between full dates, has both causes', [[dec(22), val(100)], [dec(22), val(130)], [NO_DATE, val(130)]], 'latest', BOTH, ''],
    // Nothing is later than the run date, so 100 and 130 conflict on every day, whatever the third one is.
    ['Conflicting on every day is Conflicting', [[dec(27), val(100)], [dec(27), val(130)], [NO_DATE, val(140)]], 'latest', CONFLICTING, ''],
    // On the 27th it is Conflicting and Invalid, and before it Conflicting: two answers, so Invalid, and the conflict is named.
    ['Conflicting on every day, and unreadable on one', [[dec(27), val(100)], [dec(27), val(130)], [NO_DATE, UNREADABLE]], 'latest', BOTH, ''],
    ['an older record is left out whatever the missing date is', [[dec(20), val(100)], [dec(22), val(130)], [NO_DATE, val(130)]], 'latest', 130, 'a'],
  ])('%s', (_, lines, use, expected, aside) => expectChosen(lines, use, expected, aside));

  /** One record for each year from 2001, all 130, and 22 December 2026 130. Each year has two days to try, so n years are 2^n. */
  const years = (n: number): Line[] => [...Array.from({ length: n }, (_, i): Line => [only(String(2001 + i)), val(130)]), [dec(22), val(130)]];

  it('ten years with one value are tried, and give it', () => {
    expect(choose(counted(years(10)), 'latest', RUN)).toStrictEqual({ answer: { state: 'known', steps: 130n }, aside: 'abcdefghij' });
  });

  it('too many days to try is Invalid', () => {
    // No record has a full date, so none is left out before the days are tried.
    const fifteen = years(15).slice(0, 15);
    const placed = Array.from({ length: 15 }, (_, i) => {
      const days = possibleDays(ok(readPartialDate(String(2001 + i))), RUN.date);
      if (days === 'after-run') throw new Error('test setup: after the run');
      return { record: i, when: { days }, kind: '130' };
    });
    // 2^15 is 32,768, past the limit of 20,000.
    expect(forEveryDate(placed, RUN.date, () => ({ outcome: '130', setAside: [] })).answer).toBe('notDecided');
    for (const records of [counted(fifteen), counted(fifteen).reverse()]) {
      expect(choose(records, 'latest', RUN).answer).toStrictEqual({ state: 'unknown', causes: ['Invalid'] });
    }
    // 1 June 2000 is earlier than 2 June, whatever the years are, so it stays left out.
    const before: Line[] = [[present(dated('2000-06-01')), val(100)], [present(dated('2000-06-02')), val(130)]];
    const got = choose(counted([...before, ...fifteen]), 'latest', RUN);
    expect(got.answer).toStrictEqual({ state: 'unknown', causes: ['Invalid'] });
    expect(got.aside).toContain('a');
  });

  it('fifteen years that are all before a full date are left out first, so they are not too many', () => {
    expect(choose(counted(years(15)), 'latest', RUN)).toStrictEqual({ answer: { state: 'known', steps: 130n }, aside: 'abcdefghijklmno' });
  });

  it('a month with one possible day conflicts on every day it can be', () => {
    // The run is on 1 December, so the month can only be that day.
    expectChosen([[only('2026-12'), val(100)], [present(dated('2026-12-01')), val(130)]], 'latest', CONFLICTING, '', dated('2026-12-01'));
  });

  describe('one record without a date beside 600 with one', () => {
    /** One record a day, the newest (a) on 22 December 2026. Each value is its own: 1000, 1001, and so on to 1599. */
    const many: Line[] = Array.from({ length: 600 }, (_, i) => [present(dated(ok(addDays(dated('2026-12-22').date, -i)))), val(1000 + i)]);
    const ids = counted(many).map((r) => r.record.id);
    // [the use, the value without a date, the answer, the one dated record that is chosen]
    it.each([
      ['latest', 1000, { state: 'known', steps: 1000n }, 0],
      ['latest', 1599, { state: 'unknown', causes: ['Invalid'] }, 0],
      ['first', 1599, { state: 'known', steps: 1599n }, 599],
      ['first', 1000, { state: 'unknown', causes: ['Invalid'] }, 599],
    ] as const)('%s, with %i', (use, value, answer, chosen) => {
      const records = counted([...many, [NO_DATE, val(value)]]);
      for (const given of [records, [...records].reverse()]) {
        const got = choose(given, use, RUN);
        expect(got.answer.state).toBe(answer.state);
        expect(got.answer).toStrictEqual(answer);
        expect(got.aside === ids.filter((_, i) => i !== chosen).sort().join('')).toBe(true);
      }
    }, 120_000);
  });
});

describe("a date that can't be used hides nothing else, and every conflict that is there is named", () => {
  const sameDay: Line[] = [[dec(22), val(100)], [dec(22), val(130)]];
  const afterRun = [dec(28), dec(27, '10:01'), only('2027')];

  it('a date after the run counts as no date for the other records', () => {
    for (const after of afterRun) {
      for (const use of USES) expectChosen([[dec(22), val(130)], [after, val(130)]], use, INVALID, '');
      expectChosen([[dec(20), val(100)], [dec(22), val(130)], [after, val(130)]], 'latest', INVALID, 'a');
      expectChosen([[dec(20), val(100)], [dec(22), val(130)], [after, val(130)]], 'first', INVALID, 'b');
    }
  });

  it('a value conflicts under latest and first only if its own date can be used, and under agreed always', () => {
    for (const bad of [...afterRun, BAD_DATE]) {
      for (const use of ['latest', 'first'] as const) {
        expectChosen([[dec(22), val(100)], [bad, val(130)]], use, INVALID, '');
        expectChosen([[bad, val(100)], [bad, val(130)]], use, INVALID, ''); // on one date, which can't be used
        expectChosen([...sameDay, [bad, val(130)]], use, BOTH, '');
      }
    }
    for (const after of afterRun) expectChosen([[after, val(100)], [after, val(130)]], 'agreed', BOTH, '');
  });

  it.each<Case>([
    ['"2019" is left out beside an unreadable date', [[only('2019'), val(100)], [dec(22), val(130)], [BAD_DATE, val(130)]], 'latest', INVALID, 'a'],
    ['"2019" is left out under first too, after a day in 2018', [[present(dated('2018-01-01')), val(100)], [only('2019'), val(130)], [BAD_DATE, val(100)]], 'first', INVALID, 'b'],
    ['an older conflict is not named', [[dec(20), val(100)], [dec(20), val(130)], [dec(22), UNREADABLE]], 'latest', INVALID, 'ab'],
    ['an older conflict is not named beside no date either', [[dec(20), val(100)], [dec(20), val(130)], [dec(22), val(130)], [NO_DATE, val(140)]], 'latest', INVALID, 'ab'],
    ['an unreadable value is not a different value', [[dec(22), val(130)], [dec(22), UNREADABLE], [NO_DATE, val(130)]], 'latest', INVALID, ''],
    ['a conflict that needs the missing date is not named', [[dec(22), val(130)], [dec(22), val(130)], [NO_DATE, val(100)]], 'latest', INVALID, ''],
    ['a day without a time conflicts with 09:00', [[dec(22), val(100)], [dec(22, '09:00'), val(130)], [NO_DATE, val(130)]], 'latest', BOTH, ''],
    ['a conflict that a later month always replaces is not named', [[NOV_30, val(100)], [NOV_30, val(130)], [only('2026-12'), UNREADABLE]], 'latest', INVALID, 'ab'],
  ])('%s', (_, lines, use, expected, aside) => expectChosen(lines, use, expected, aside));
});

describe('steps are whole numbers of any size', () => {
  const big = 10n ** 20n;
  it('zero is a value', () => {
    for (const use of USES) expectChosen([[dec(22), val(0)], [dec(22), val(0)]], use, 0, '');
    expectChosen([[dec(22), val(0)], [dec(22), UNREADABLE]], 'latest', INVALID, '');
    expectChosen([[NO_DATE, val(0)], [dec(22), UNREADABLE]], 'latest', INVALID, '');
  });

  it('two large values that differ by one step are different', () => {
    expectChosen([[dec(22), val(big)], [dec(22), val(big + 1n)]], 'latest', CONFLICTING, '');
    expectChosen([[NO_DATE, val(big)], [dec(22), val(big + 1n)]], 'latest', INVALID, '');
    expectChosen([[dec(21), val(big)], [dec(22), val(big + 1n)]], 'latest', big + 1n, 'a');
  });
});

it.each(USES)('with no records it throws, under %s: the caller has already said Missing', (use) => {
  // A missing function throws too, so the test first shows that there is one.
  expect(choose(counted([[dec(22), val(130)]]), use, RUN).answer).toStrictEqual({ state: 'known', steps: 130n });
  expect(() => chosenValue([], use, RUN)).toThrow();
});
