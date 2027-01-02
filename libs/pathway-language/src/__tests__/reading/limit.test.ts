/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.32: a limit as whole numbers of steps (VOCAB R-LIM-1, R-LIM-3, R-LIM-4 and
 * R-LIM-7). Every limit is real text read by the library's parser. Every expected value is worked out by hand.
 */
import { limitInSteps, meets } from '../../reading/limit';
import type { Limit, LimitEnd } from '../../reading/limit';
import type { HeldIn, UnitText } from '../../reading/steps';
import { parseProgram } from '../../text/parse';
import type { IntervalNode, LimitNode, QuantityNode } from '../../text/tree';

/** The tree of one limit, such as `>= 38 weeks`, that the parser accepts without a word. */
const parse = (text: string): LimitNode => {
  const { tree, diagnostics } = parseProgram(`ppl 2\nlibrary X version '1'\ndefine "L": "R".quantity ${text}\n`, 'x.ppl');
  expect(diagnostics).toEqual([]);
  const [statement] = tree!.statements;
  if (statement?.kind !== 'define' || statement.condition.kind !== 'limit') throw new Error(`not a limit: ${text}`);
  return statement.condition;
};
const word = (value: string): UnitText => ({ value, quoted: false });
const ucum = (value: string): UnitText => ({ value, quoted: true });
const held = (unit: UnitText, step: string, stepUnit: UnitText | null = null): HeldIn => ({ unit, step: { value: step, unit: stepUnit } });

const DAYS = held(word('days'), '1', word('day'));
const WEEKS = held(word('weeks'), '1');
const PRESSURE = held(ucum('mm[Hg]'), '1');
const TEMPERATURE = held(ucum('Cel'), '0.1');

/** The limit in steps. Fails when it was refused. */
const limit = (text: string, heldIn: HeldIn = DAYS): Limit => {
  const made = limitInSteps(parse(text), heldIn);
  if ('refused' in made) throw new Error(`${text} was refused as ${made.refused}`);
  return made;
};
const end = (comparison: LimitEnd['comparison'], steps: bigint, nearestFalse: bigint, nearestTrue: bigint): LimitEnd => ({
  comparison,
  steps,
  nearestFalse,
  nearestTrue,
});

// 38 weeks = 38 × 7 = 266 days, 42 weeks = 294, 36 weeks = 252, 14 weeks = 98.
const AT_LEAST_38 = end('>=', 266n, 265n, 266n);
const ABOVE_38 = end('>', 266n, 266n, 267n);
const BELOW_38 = end('<', 266n, 266n, 265n);
const AT_MOST_42 = end('<=', 294n, 295n, 294n);
const BELOW_42 = end('<', 294n, 294n, 293n);

type Row = {
  readonly text: string;
  readonly ends: readonly LimitEnd[];
  readonly falseAt: readonly bigint[];
  readonly trueAt: readonly bigint[];
  /** The same limit as a plain comparison of a number of days. */
  readonly plain: (days: number) => boolean;
};
const ROWS: readonly Row[] = [
  // The card's table.
  { text: '>= 38 weeks', ends: [AT_LEAST_38], falseAt: [265n], trueAt: [266n], plain: (d) => d >= 266 },
  { text: '> 38 weeks', ends: [ABOVE_38], falseAt: [266n], trueAt: [267n], plain: (d) => d > 266 },
  { text: '< 14 weeks', ends: [end('<', 98n, 98n, 97n)], falseAt: [98n], trueAt: [97n], plain: (d) => d < 98 },
  { text: '<= 14 weeks', ends: [end('<=', 98n, 99n, 98n)], falseAt: [99n], trueAt: [98n], plain: (d) => d <= 98 },
  { text: 'in Interval[38 weeks, 42 weeks]', ends: [AT_LEAST_38, AT_MOST_42], falseAt: [265n, 295n], trueAt: [266n, 294n], plain: (d) => d >= 266 && d <= 294 },
  { text: 'in Interval[36 weeks, 38 weeks)', ends: [end('>=', 252n, 251n, 252n), BELOW_38], falseAt: [251n, 266n], trueAt: [252n, 265n], plain: (d) => d >= 252 && d < 266 },
  // Added: a low end that is left out, alone and together with the high end.
  { text: 'in Interval(38 weeks, 42 weeks]', ends: [ABOVE_38, AT_MOST_42], falseAt: [266n, 295n], trueAt: [267n, 294n], plain: (d) => d > 266 && d <= 294 },
  { text: 'in Interval(38 weeks, 42 weeks)', ends: [ABOVE_38, BELOW_42], falseAt: [266n, 294n], trueAt: [267n, 293n], plain: (d) => d > 266 && d < 294 },
];

describe('a limit held in days by a step of one day', () => {
  it.each(ROWS)('$text has its ends, each with the nearest value on both sides, the low end first', ({ text, ends }) => {
    expect(limitInSteps(parse(text), DAYS)).toStrictEqual({ ends });
  });

  it.each(ROWS)('$text is false and true at the values next to its ends', ({ text, falseAt, trueAt }) => {
    const made = limit(text);
    expect(falseAt.map((steps) => meets(steps, made))).toEqual(falseAt.map(() => false));
    expect(trueAt.map((steps) => meets(steps, made))).toEqual(trueAt.map(() => true));
  });

  it.each(ROWS)('$text agrees with a plain comparison from 0 to 400', ({ text, plain }) => {
    const made = limit(text);
    const days = Array.from({ length: 401 }, (_, day) => day);
    expect(days.filter((day) => meets(BigInt(day), made))).toEqual(days.filter(plain));
  });

  it.each(ROWS)('$text: each end on its own is false at its nearestFalse and true at its nearestTrue', ({ text }) => {
    for (const one of limit(text).ends) {
      expect(meets(one.nearestFalse, { ends: [one] })).toBe(false);
      expect(meets(one.nearestTrue, { ends: [one] })).toBe(true);
    }
  });

  it('zero as a limit', () => {
    expect([0n, 1n].map((steps) => meets(steps, limit('>= 0 days')))).toEqual([true, true]);
    expect([0n, 1n].map((steps) => meets(steps, limit('> 0 days')))).toEqual([false, true]);
    expect([0n, 1n].map((steps) => meets(steps, limit('<= 0 days')))).toEqual([true, false]);
    expect([0n, 1n].map((steps) => meets(steps, limit('< 0 days')))).toEqual([false, false]);
  });
});

describe('the unit as written and the unit held (R-LIM-3)', () => {
  it.each(['266 days', '38.0 weeks', "38 'wk'", "266 'd'"])('38 weeks and %s give equal limits', (same) => {
    for (const comparison of ['<', '<=', '>', '>=']) {
      expect(limit(`${comparison} ${same}`)).toStrictEqual(limit(`${comparison} 38 weeks`));
    }
  });

  it('the two ends of an interval may have different units', () => {
    expect(limit('in Interval[266 days, 42 weeks]')).toStrictEqual({ ends: [AT_LEAST_38, AT_MOST_42] });
    // 20 is above 3 as a bare number, and 20 days are below 3 weeks, which are 21 days.
    expect(limit('in Interval[20 days, 3 weeks]')).toStrictEqual({ ends: [end('>=', 20n, 19n, 20n), end('<=', 21n, 22n, 21n)] });
  });

  it("140 'mm[Hg]' for a reading held in 'mm[Hg]'", () => {
    const made = limit(">= 140 'mm[Hg]'", PRESSURE);
    expect(made).toStrictEqual({ ends: [end('>=', 140n, 139n, 140n)] });
    expect([139n, 140n, 141n].map((steps) => meets(steps, made))).toEqual([false, true, true]);
  });

  it('the nearest value is one step away, not one unit and not one day', () => {
    // 38 / 0.1 = 380 steps, so the neighbours are 37.9 and 38.1.
    expect(limit(">= 38 'Cel'", TEMPERATURE)).toStrictEqual({ ends: [end('>=', 380n, 379n, 380n)] });
    expect(limit("> 38.0 'Cel'", TEMPERATURE)).toStrictEqual({ ends: [end('>', 380n, 380n, 381n)] });
    // 140 / 2 = 70 steps.
    expect(limit("<= 140 'mm[Hg]'", held(ucum('mm[Hg]'), '2'))).toStrictEqual({ ends: [end('<=', 70n, 71n, 70n)] });
    // Held in weeks by a week: 38 steps, and 266 / 7 = 38 too.
    for (const text of ['< 38 weeks', '< 266 days']) expect(limit(text, WEEKS)).toStrictEqual({ ends: [end('<', 38n, 38n, 37n)] });
  });

  it('a limit past 2^53 keeps its last digit', () => {
    const made = limit('> 9007199254740993 days');
    expect(made).toStrictEqual({ ends: [end('>', 9007199254740993n, 9007199254740993n, 9007199254740994n)] });
    expect([9007199254740993n, 9007199254740994n].map((steps) => meets(steps, made))).toEqual([false, true]);
  });
});

describe('a limit that is refused, and where (R-LIM-3, R-LIM-4)', () => {
  it.each(['<', '<=', '>', '>='])('%s with one quantity: another unit, or between steps', (comparison) => {
    const mg = parse(`${comparison} 5 'mg'`);
    expect(limitInSteps(mg, DAYS)).toStrictEqual({ refused: 'other-unit', at: mg.value });
    const half = parse(`${comparison} 38.5 weeks`); // 269.5 days
    expect(limitInSteps(half, DAYS)).toStrictEqual({ refused: 'between-steps', at: half.value });
  });

  it.each<[string, HeldIn, string]>([
    ["'mmHg' is not 'mm[Hg]'", PRESSURE, ">= 140 'mmHg'"],
    ['days for a reading that is not in days', PRESSURE, '>= 140 days'],
    ['hours for a reading in days', DAYS, '>= 48 hours'],
  ])('%s: other-unit', (_, heldIn, text) => {
    const written = parse(text);
    expect(limitInSteps(written, heldIn)).toStrictEqual({ refused: 'other-unit', at: written.value });
  });

  it('a whole number of days can be between steps for a reading held in weeks by a week', () => {
    const written = parse('>= 267 days'); // 38 weeks and 1 day
    expect(limitInSteps(written, WEEKS)).toStrictEqual({ refused: 'between-steps', at: written.value });
  });

  it.each<[string, 'low' | 'high', 'other-unit' | 'between-steps' | 'low-above-high']>([
    // One end is wrong.
    ['in Interval[38.5 weeks, 42 weeks]', 'low', 'between-steps'], // 269.5 days
    ['in Interval[38 weeks, 41.5 weeks]', 'high', 'between-steps'], // 290.5 days
    ['in Interval[48 hours, 42 weeks]', 'low', 'other-unit'],
    ['in Interval[38 weeks, 7200 hours]', 'high', 'other-unit'],
    // An end that is left out must convert too.
    ['in Interval(38.5 weeks, 42 weeks)', 'low', 'between-steps'],
    ['in Interval(38 weeks, 41.5 weeks)', 'high', 'between-steps'],
    // Both ends are wrong: the low end is named, with its own reason.
    ["in Interval[5 'mg', 10 'mg']", 'low', 'other-unit'],
    ['in Interval[38.5 weeks, 41.5 weeks]', 'low', 'between-steps'],
    ['in Interval[38.5 weeks, 7200 hours]', 'low', 'between-steps'],
    ['in Interval[48 hours, 41.5 weeks]', 'low', 'other-unit'],
    // Both ends convert, and the low one is above the high one: 42 weeks are 294 days.
    ['in Interval[300 days, 42 weeks]', 'high', 'low-above-high'],
    ['in Interval[295 days, 42 weeks]', 'high', 'low-above-high'],
    ["in Interval[300 'd', 42 'wk']", 'high', 'low-above-high'],
    ['in Interval(300 days, 42 weeks]', 'high', 'low-above-high'],
    ['in Interval[300 days, 42 weeks)', 'high', 'low-above-high'],
    ['in Interval(300 days, 42 weeks)', 'high', 'low-above-high'],
    // Judged after converting: an end that doesn't convert is named for that, though 300 days are above 290.5.
    ['in Interval[300 days, 41.5 weeks]', 'high', 'between-steps'],
    ['in Interval[300.5 days, 42 weeks]', 'low', 'between-steps'],
  ])('%s: the %s end, %s', (text, side, refused) => {
    const written = parse(text);
    const at: QuantityNode = (written.value as IntervalNode)[side];
    expect(limitInSteps(written, DAYS)).toStrictEqual({ refused, at });
  });
});

describe('an interval with both ends at one value, or with no value, is not refused', () => {
  const metBy = (text: string): number[] => {
    const made = limit(text);
    return Array.from({ length: 401 }, (_, day) => day).filter((day) => meets(BigInt(day), made));
  };

  it('both ends included: one value meets it, also when the units differ', () => {
    expect(metBy('in Interval[38 weeks, 38 weeks]')).toEqual([266]);
    expect(metBy('in Interval[294 days, 42 weeks]')).toEqual([294]);
  });

  it('Interval[38 weeks, 38 weeks) keeps its two ends', () => {
    expect(limit('in Interval[38 weeks, 38 weeks)')).toStrictEqual({ ends: [AT_LEAST_38, BELOW_38] });
  });

  it.each([
    'in Interval[38 weeks, 38 weeks)',
    'in Interval(38 weeks, 38 weeks]',
    'in Interval(38 weeks, 38 weeks)',
    'in Interval(266 days, 38 weeks)',
    'in Interval(266 days, 267 days)', // No whole day lies between them.
  ])('%s: no value meets it', (text) => expect(metBy(text)).toEqual([]));
});

// Card P6.41: the two reasons to throw, which P6.32 left without a test.
describe('a limit that no correct program holds throws', () => {
  const quantity = (value: string): QuantityNode => ({ ...(parse('>= 7 days').value as QuantityNode), value });
  const interval = (low: string, high: string): IntervalNode => ({ ...(parse('in Interval[7 days, 8 days]').value as IntervalNode), low: quantity(low), high: quantity(high) });
  // The ceiling is 20 digits before the point and 8 after it.
  const PAST = ['1.123456789', '123456789012345678901'];

  it.each(PAST)('a number past the ceiling: %s', (value) => {
    expect(() => limitInSteps({ operator: '>=', value: quantity(value) }, DAYS)).toThrow('not an exact number');
    expect(() => limitInSteps({ operator: 'in', value: interval(value, '8') }, DAYS)).toThrow('not an exact number');
    expect(() => limitInSteps({ operator: 'in', value: interval('7', value) }, DAYS)).toThrow('not an exact number');
  });
  it("an operator that does not go with its value: 'in' with one quantity, and a comparison with an interval", () => {
    expect(() => limitInSteps({ operator: 'in', value: quantity('7') }, DAYS)).toThrow('does not go with');
    for (const operator of ['<', '<=', '>', '>='] as const) {
      expect(() => limitInSteps({ operator, value: interval('7', '8') }, DAYS)).toThrow('does not go with');
    }
  });
});
