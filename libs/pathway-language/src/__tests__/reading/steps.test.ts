/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.31: a measured value as a whole number of steps (VOCAB R-READ-2, and the
 * row "Value absent, not a number…" of R-READ-4). An amount converts exactly or says why it can't. Nothing is
 * rounded. Every expected value is worked out by hand from the rules.
 */
import { absent, malformed, present, quantityOf } from '../../record/build';
import { recordSteps, stepsOf } from '../../reading/steps';
import type { Amount, HeldIn, UnitText } from '../../reading/steps';

/** A unit written as a word, such as `days`. */
const word = (value: string): UnitText => ({ value, quoted: false });
/** A unit written as UCUM text, such as `'d'`. */
const ucum = (value: string): UnitText => ({ value, quoted: true });
const amount = (value: string, unit: UnitText | null): Amount => ({ value, unit });
/** `unit U step S`, and a step with no unit is in U. */
const held = (unit: UnitText, step: string, stepUnit: UnitText | null = null): HeldIn => ({ unit, step: amount(step, stepUnit) });
/** One field of a record, made as a service makes it. */
const sent = (value: string, unit: string) => present(quantityOf(value, unit));

const known = (steps: bigint) => ({ state: 'known', steps });
const unknown = (reason: string) => ({ state: 'unknown', reason });

const DAYS = held(word('days'), '1', word('day'));
const WEEKS_BY_DAY = held(word('weeks'), '1', word('day'));
const PRESSURE = held(ucum('mm[Hg]'), '1');
const TEMPERATURE = held(ucum('Cel'), '0.1');

describe('stepsOf: days and weeks are the one conversion (R-READ-2)', () => {
  it('38 weeks is 266 steps of a day', () => expect(stepsOf(amount('38', word('weeks')), DAYS)).toBe(266n)); // 38 × 7

  it.each([
    ['day', word('day')],
    ['days', word('days')],
    ["'d'", ucum('d')],
  ])('%s is the unit day, in the amount, in the held unit and in the step', (_, unit) => {
    expect(stepsOf(amount('14', unit), DAYS)).toBe(14n);
    expect(stepsOf(amount('2', word('weeks')), held(unit, '1'))).toBe(14n);
    expect(stepsOf(amount('2', word('weeks')), held(word('weeks'), '1', unit))).toBe(14n);
  });

  it.each([
    ['week', word('week')],
    ['weeks', word('weeks')],
    ["'wk'", ucum('wk')],
  ])('%s is the unit week, in the amount, in the held unit and in the step', (_, unit) => {
    expect(stepsOf(amount('2', unit), DAYS)).toBe(14n);
    expect(stepsOf(amount('14', word('days')), held(unit, '1'))).toBe(2n);
    expect(stepsOf(amount('14', word('days')), held(word('days'), '1', unit))).toBe(2n);
  });

  it('a step with no unit is in the held unit, so `unit weeks step 1` counts weeks', () => {
    const weeks = held(word('weeks'), '1');
    expect(stepsOf(amount('38', word('weeks')), weeks)).toBe(38n);
    expect(stepsOf(amount('224', ucum('d')), weeks)).toBe(32n); // 224 / 7
    expect(stepsOf(amount('225', ucum('d')), weeks)).toBe('between-steps'); // 32 weeks and 1 day
  });

  it('a part of a week is exact when it is whole steps', () => {
    expect(stepsOf(amount('0.1', ucum('wk')), held(word('days'), '0.1'))).toBe(7n); // 0.7 days / 0.1
    expect(stepsOf(amount('10.5', word('days')), held(word('weeks'), '0.5'))).toBe(3n); // 10.5 / 3.5
    expect(stepsOf(amount('0.5', word('weeks')), DAYS)).toBe('between-steps'); // 3.5 days
  });

  it.each([
    ['a quoted word is UCUM text, not the calendar word', ucum('days')],
    ['a quoted word is UCUM text, not the calendar word', ucum('week')],
    ['a UCUM code without quotes is not UCUM text', word('d')],
    ['a UCUM code without quotes is not UCUM text', word('wk')],
    ['letter case counts', word('Days')],
    ['letter case counts', ucum('D')],
    ['nothing else converts', word('hours')],
    ['nothing else converts', ucum('h')],
    ['nothing else converts', word('months')],
    ['nothing else converts', ucum('mo')],
    ['nothing else converts', word('year')],
    ['nothing else converts', ucum('mm[Hg]')],
  ])('%s: %j is another unit for a reading in days', (_, unit) => {
    expect(stepsOf(amount('24', unit), DAYS)).toBe('other-unit');
  });
});

describe('stepsOf: any other unit, character for character (R-READ-2)', () => {
  it("7.0 and 7 in 'Cel' by 0.1 are both 70 steps", () => {
    expect(stepsOf(amount('7.0', ucum('Cel')), TEMPERATURE)).toBe(70n);
    expect(stepsOf(amount('7', ucum('Cel')), TEMPERATURE)).toBe(70n);
  });

  it("7.05 in 'Cel' by 0.1 is between steps, and so are its neighbours on both sides", () => {
    for (const value of ['7.05', '7.01', '7.09', '0.05']) expect(stepsOf(amount(value, ucum('Cel')), TEMPERATURE)).toBe('between-steps');
  });

  it('values that the 64-bit number type gets wrong are whole steps', () => {
    // As 64-bit numbers, 0.3 / 0.1, 0.7 / 0.1 and 37.9 / 0.1 are not whole.
    expect(stepsOf(amount('0.3', ucum('Cel')), TEMPERATURE)).toBe(3n);
    expect(stepsOf(amount('0.7', ucum('Cel')), TEMPERATURE)).toBe(7n);
    expect(stepsOf(amount('37.9', ucum('Cel')), TEMPERATURE)).toBe(379n);
  });

  it('a step need not be 1 or a power of ten', () => {
    const byTwo = held(ucum('mm[Hg]'), '2');
    expect(stepsOf(amount('140', ucum('mm[Hg]')), byTwo)).toBe(70n);
    expect(stepsOf(amount('141', ucum('mm[Hg]')), byTwo)).toBe('between-steps');
    const byQuarter = held(ucum('kg'), '0.25');
    expect(stepsOf(amount('1.5', ucum('kg')), byQuarter)).toBe(6n); // 1.5 / 0.25
    expect(stepsOf(amount('1.3', ucum('kg')), byQuarter)).toBe('between-steps'); // 5.2
  });

  it('the step may name the held unit, and 0.1, 0.10 and 1e-1 are one step', () => {
    for (const step of ['0.1', '0.10', '1e-1']) expect(stepsOf(amount('37.5', ucum('Cel')), held(ucum('Cel'), step, ucum('Cel')))).toBe(375n);
  });

  it.each([
    ["'mmHg' is not 'mm[Hg]'", ucum('mmHg')],
    ['letter case counts', ucum('MM[HG]')],
    ['a space counts', ucum('mm[Hg] ')],
    ['no conversion between scales', ucum('kPa')],
    ['the amount must be quoted too', word('mm[Hg]')],
    ['a reading that is not in days has no days', word('days')],
    ['a reading that is not in days has no days', ucum('wk')],
  ])('%s: %j is another unit', (_, unit) => {
    expect(stepsOf(amount('140', unit), PRESSURE)).toBe('other-unit');
  });
});

describe('stepsOf: no unit, zero, below zero, and the first fault', () => {
  it('an amount with no unit is another unit, whatever the reading is held in', () => {
    for (const heldIn of [DAYS, WEEKS_BY_DAY, PRESSURE, TEMPERATURE]) {
      expect(stepsOf(amount('7', null), heldIn)).toBe('other-unit');
      expect(stepsOf(amount('0', null), heldIn)).toBe('other-unit');
    }
  });

  it('zero is 0 steps, written -0 or 0.00 too', () => {
    for (const value of ['0', '0.00', '-0']) expect(stepsOf(amount(value, ucum('Cel')), TEMPERATURE)).toBe(0n);
  });

  it('a negative amount is a negative whole number, and is not refused', () => {
    expect(stepsOf(amount('-38', word('weeks')), DAYS)).toBe(-266n);
    expect(stepsOf(amount('-7.0', ucum('Cel')), TEMPERATURE)).toBe(-70n);
    expect(stepsOf(amount('-7.05', ucum('Cel')), TEMPERATURE)).toBe('between-steps');
  });

  it('another unit is named before between steps', () => expect(stepsOf(amount('7.05', ucum('[degF]')), TEMPERATURE)).toBe('other-unit'));
});

describe('stepsOf: whole numbers from start to end (R-READ-2)', () => {
  const LONG = '12345678901234567890.12345678'; // 20 digits before the point, 8 after it

  it('20 digits with 8 decimals, by 0.00000001', () => {
    expect(stepsOf(amount(LONG, ucum('Cel')), held(ucum('Cel'), '0.00000001'))).toBe(1234567890123456789012345678n);
    // The digits above × 7, counted in weeks and held in days.
    expect(stepsOf(amount(LONG, ucum('wk')), held(word('days'), '0.00000001'))).toBe(8641975230864197523086419746n);
  });

  it('the smallest value is one of the smallest steps', () => {
    expect(stepsOf(amount('0.00000001', ucum('Cel')), held(ucum('Cel'), '0.00000001'))).toBe(1n);
  });

  it('a long value that misses a step by the last decimal is between steps', () => {
    expect(stepsOf(amount(LONG, ucum('Cel')), held(ucum('Cel'), '0.0000001'))).toBe('between-steps');
    expect(stepsOf(amount('12345678901234567890.00000001', ucum('Cel')), held(ucum('Cel'), '1'))).toBe('between-steps');
  });

  it('a count past 2^53 keeps its last digit', () => {
    expect(stepsOf(amount('9007199254740993', word('days')), DAYS)).toBe(9007199254740993n);
    expect(stepsOf(amount('9007199254740993', word('weeks')), DAYS)).toBe(63050394783186951n); // × 7
  });
});

describe('stepsOf: a mistake of the caller throws', () => {
  it.each(['', 'seven', '7,5', ' 7', '+7', '.5', '7.', 'NaN', 'Infinity', '1/2'])('the amount %j is not number text', (value) => {
    expect(() => stepsOf(amount(value, ucum('Cel')), TEMPERATURE)).toThrow();
  });

  it.each(['123456789012345678901', '0.000000001', '1e400'])('the amount %s is past the ceiling of an exact number', (value) => {
    expect(() => stepsOf(amount(value, ucum('Cel')), TEMPERATURE)).toThrow();
  });
});

/** Each is a `held` that no reading could have. */
const IMPOSSIBLE: readonly (readonly [string, HeldIn, Amount])[] = [
  ['a step of zero', held(ucum('Cel'), '0'), amount('7', ucum('Cel'))],
  ['a step of zero, written 0.0', held(word('days'), '0.0', word('day')), amount('7', ucum('d'))],
  ['a step below zero', held(ucum('Cel'), '-0.1'), amount('7', ucum('Cel'))],
  ['a step that is not number text', held(ucum('Cel'), 'small'), amount('7', ucum('Cel'))],
  ['a step in another UCUM unit', held(ucum('Cel'), '0.1', ucum('K')), amount('7', ucum('Cel'))],
  ['a step in hours for days', held(word('days'), '1', word('hour')), amount('7', ucum('d'))],
  ['a step in days for a UCUM unit', held(ucum('mm[Hg]'), '1', word('day')), amount('7', ucum('mm[Hg]'))],
  ['a step in a UCUM unit for days', held(word('days'), '1', ucum('mm[Hg]')), amount('7', ucum('d'))],
  ['a step whose unit has lost its quotes', held(ucum('mm[Hg]'), '1', word('mm[Hg]')), amount('7', ucum('mm[Hg]'))],
];

describe('a held that no reading could have throws, in both functions', () => {
  it.each(IMPOSSIBLE)('%s', (_, heldIn, good) => {
    expect(() => stepsOf(good, heldIn)).toThrow();
    expect(() => recordSteps(sent(good.value, good.unit!.value), heldIn)).toThrow();
  });

  it('whatever the amount or the field is: the mistake is never hidden behind an answer', () => {
    const zero = held(ucum('Cel'), '0');
    expect(() => stepsOf(amount('7', ucum('K')), zero)).toThrow();
    expect(() => stepsOf(amount('0', ucum('Cel')), zero)).toThrow();
    expect(() => recordSteps(sent('-7', 'Cel'), zero)).toThrow();
    expect(() => recordSteps(absent, zero)).toThrow();
    expect(() => recordSteps(malformed('warm'), zero)).toThrow();
  });
});

describe('recordSteps: one field of a record (R-READ-2, R-READ-4)', () => {
  it.each([
    ["224 'd' in weeks by a day", '224', 'd', WEEKS_BY_DAY, 224n],
    ["32 'wk' in weeks by a day", '32', 'wk', WEEKS_BY_DAY, 224n], // 32 × 7
    ["140 'mm[Hg]'", '140', 'mm[Hg]', PRESSURE, 140n],
    ["140.0 'mm[Hg]', the places sent do not count", '140.0', 'mm[Hg]', PRESSURE, 140n],
    ["7.0 'Cel'", '7.0', 'Cel', TEMPERATURE, 70n],
    ["7 'Cel'", '7', 'Cel', TEMPERATURE, 70n],
  ])('%s is known', (_, value, unit, heldIn, steps) => {
    expect(recordSteps(sent(value, unit), heldIn)).toStrictEqual(known(steps));
  });

  it("32.5 'wk' in days is between steps: 227.5 days, neither 227 nor 228", () => {
    expect(recordSteps(sent('32.5', 'wk'), DAYS)).toStrictEqual(unknown('between-steps'));
  });

  it("140 'mmHg' is another unit for 'mm[Hg]'", () => expect(recordSteps(sent('140', 'mmHg'), PRESSURE)).toStrictEqual(unknown('other-unit')));

  it.each(['day', 'days', 'week', 'weeks', '', 'h'])("a record's unit is UCUM text, so %j is not days or weeks", (unit) => {
    expect(recordSteps(sent('7', unit), DAYS)).toStrictEqual(unknown('other-unit'));
  });

  it.each([
    ['days', 'd', DAYS],
    ['weeks by a day', 'd', WEEKS_BY_DAY],
    ["'mm[Hg]'", 'mm[Hg]', PRESSURE],
    ["'Cel'", 'Cel', TEMPERATURE],
  ])('held in %s, -1 is negative and 0 is known', (_, unit, heldIn) => {
    expect(recordSteps(sent('-1', unit), heldIn)).toStrictEqual(unknown('negative'));
    expect(recordSteps(sent('0', unit), heldIn)).toStrictEqual(known(0n));
    expect(recordSteps(sent('-0.0', unit), heldIn)).toStrictEqual(known(0n));
  });

  it('an absent field is absent', () => expect(recordSteps(absent, PRESSURE)).toStrictEqual(unknown('absent')));

  it('a malformed field is malformed, and its text is never read as a value', () => {
    for (const arrived of [null, true, 'high', "140 'mm[Hg]'", { number: '140' }, { number: '-140' }, { number: '123456789012345678901' }]) {
      expect(recordSteps(malformed(arrived), PRESSURE)).toStrictEqual(unknown('malformed'));
    }
  });

  it('only the first fault is named: another unit, then negative, then between steps', () => {
    expect(recordSteps(sent('-7.05', 'K'), TEMPERATURE)).toStrictEqual(unknown('other-unit'));
    expect(recordSteps(sent('-7', 'K'), TEMPERATURE)).toStrictEqual(unknown('other-unit'));
    expect(recordSteps(sent('7.05', 'K'), TEMPERATURE)).toStrictEqual(unknown('other-unit'));
    expect(recordSteps(sent('-7.05', 'Cel'), TEMPERATURE)).toStrictEqual(unknown('negative'));
    expect(recordSteps(sent('-0.5', 'wk'), DAYS)).toStrictEqual(unknown('negative')); // -3.5 days
  });

  it('a long value keeps every digit', () => {
    expect(recordSteps(sent('12345678901234567890.12345678', 'Cel'), held(ucum('Cel'), '0.00000001'))).toStrictEqual(known(1234567890123456789012345678n));
  });
});
