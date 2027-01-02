/**
 * EXPERIMENTAL, NONCLINICAL. A measured value as a whole number of steps (card P6.31, VOCAB R-READ-2 and the row
 * "Value absent, not a number…" of R-READ-4). An amount converts exactly or says why it can't. Nothing is rounded.
 */
import { readNumber } from '../number';
import type { ExactNumber } from '../number';
import type { Field, Quantity } from '../record/types';
import { lengthInDays } from '../time';

/** `quoted` is true for UCUM text such as `'d'`, and false for a word such as `days`. */
export type UnitText = { readonly value: string; readonly quoted: boolean };
export type Amount = { readonly value: string; readonly unit: UnitText | null };
/** `unit U step S`. A step without a unit is in U. */
export type HeldIn = { readonly unit: UnitText; readonly step: Amount };

/** What a unit is counted in, and how many of those it is: a week is 7 of `'d'`. */
type Measure = { readonly base: string; readonly size: bigint };

/** Null for a word that is not days or weeks, because any other unit must be quoted. */
function measureOf({ value, quoted }: UnitText): Measure | null {
  const word = !quoted ? value : value === 'd' ? 'day' : value === 'wk' ? 'week' : null;
  if (word === null) return { base: value, size: 1n };
  const days = lengthInDays(1, word);
  return typeof days === 'number' ? { base: 'd', size: BigInt(days) } : null;
}

function exactNumber(text: string): ExactNumber {
  const read = readNumber(text);
  if (read.state !== 'exact') throw new Error(`'${text}' is not an exact number (${read.state}).`);
  return read.number;
}

/** The step of a reading. Throws for a `held` that no reading could have. */
function stepOf({ unit, step }: HeldIn): { readonly number: ExactNumber; readonly measure: Measure } {
  const number = exactNumber(step.value);
  if (number.whole <= 0n) throw new Error(`A step must be more than zero, and '${step.value}' is not.`);
  const measure = measureOf(step.unit ?? unit);
  if (measure === null || measure.base !== measureOf(unit)?.base) {
    throw new Error(`A step in '${(step.unit ?? unit).value}' does not fit a reading held in '${unit.value}'.`);
  }
  return { number, measure };
}

/** For text a care plan holds. Throws for an amount that is not number text, and for an impossible `held`. */
export function stepsOf(amount: Amount, held: HeldIn): bigint | 'other-unit' | 'between-steps' {
  const step = stepOf(held);
  const number = exactNumber(amount.value);
  const measure = amount.unit === null ? null : measureOf(amount.unit);
  if (measure === null || measure.base !== step.measure.base) return 'other-unit';
  // Both sides of the division are multiplied by both powers of ten, so each is a whole number.
  const value = number.whole * measure.size * 10n ** BigInt(step.number.places);
  const one = step.number.whole * step.measure.size * 10n ** BigInt(number.places);
  return value % one === 0n ? value / one : 'between-steps';
}

/** For one field of a record. A record's unit is always UCUM text, so `quoted` is true for it. */
export function recordSteps(field: Field<Quantity>, held: HeldIn):
  | { readonly state: 'known'; readonly steps: bigint }
  | { readonly state: 'unknown'; readonly reason: 'absent' | 'malformed' | 'negative' | 'other-unit' | 'between-steps' } {
  stepOf(held); // An impossible `held` throws even when the field has no value.
  if (field.state !== 'present') return { state: 'unknown', reason: field.state };
  const { value, unit } = field.value;
  const steps = stepsOf({ value, unit: { value: unit, quoted: true } }, held);
  if (steps === 'other-unit') return { state: 'unknown', reason: steps };
  // A Quantity's value is in normal form, so zero never has a sign.
  if (value.startsWith('-')) return { state: 'unknown', reason: 'negative' };
  return steps === 'between-steps' ? { state: 'unknown', reason: steps } : { state: 'known', steps };
}
