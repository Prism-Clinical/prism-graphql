/**
 * The number module (card P3.0b): exact decimal numbers, as SPEC R-REC-2 defines them.
 *
 * A number is held as a whole number and a count of decimal places, and is never rounded. Every number arrives as
 * text. The 64-bit number type never holds a value here, no decimal library is used, and the work does not grow
 * with the size of an exponent. This file imports nothing.
 */

/**
 * The value `whole / 10^places`, with no trailing zero counted in `places`, so that one value has one form.
 * At most 20 digits before the point and 8 after it. Made by `readNumber`.
 */
export type ExactNumber = { readonly whole: bigint; readonly places: number };

export type ReadNumber =
  /** `places` is the count of decimal places as sent, 0 to 8, for display only. */
  | { readonly state: 'exact'; readonly number: ExactNumber; readonly places: number }
  /** Past CQL's ceiling. `text` is the exact value: the digits without outer zeros, then `e` and an exponent unless it is 0. */
  | { readonly state: 'past-ceiling'; readonly text: string }
  | { readonly state: 'not-a-number' };

const DIGITS_BEFORE = 20n;
const DIGITS_AFTER = 8n;
const FORM = /^(-?)([0-9]+)(?:\.([0-9]+))?(?:[eE]([+-]?)([0-9]+))?$/;

/** A count from 0 to 8 as the plain number type. Only counts take this road, never a value. */
const smallCount = (count: bigint): number => {
  let n = 0;
  while (BigInt(n) < count) n += 1;
  return n;
};

/** Reads number text: an optional `-`, digits, an optional point with digits, and an optional exponent. */
export function readNumber(text: string): ReadNumber {
  const found = typeof text === 'string' ? FORM.exec(text) : null;
  if (found === null) return { state: 'not-a-number' };
  const [, sign = '', before = '', after = '', exponentSign = '', exponentDigits = '0'] = found;
  const exponent = BigInt(exponentDigits) * (exponentSign === '-' ? -1n : 1n);
  const sent = BigInt(after.length) - exponent;
  const places = sent < 0n ? 0 : sent > DIGITS_AFTER ? smallCount(DIGITS_AFTER) : smallCount(sent);
  const noLeadingZeros = (before + after).replace(/^0+/, '');
  const digits = noLeadingZeros.replace(/0+$/, '');
  if (digits === '') return { state: 'exact', number: { whole: 0n, places: 0 }, places };
  // The value is `digits` × 10^-scale, and `digits` has no zero at either end.
  const scale = sent - BigInt(noLeadingZeros.length - digits.length);
  const digitsBefore = BigInt(digits.length) - scale;
  const digitsAfter = scale > 0n ? scale : 0n;
  if (digitsBefore > DIGITS_BEFORE || digitsAfter > DIGITS_AFTER) {
    return { state: 'past-ceiling', text: `${sign}${digits}${scale === 0n ? '' : `e${-scale}`}` };
  }
  const size = BigInt(digits) * 10n ** (scale < 0n ? -scale : 0n);
  return { state: 'exact', number: { whole: sign === '-' ? -size : size, places: smallCount(digitsAfter) }, places };
}

/** Compares two numbers by giving both the same count of decimal places. */
export function compareNumbers(a: ExactNumber, b: ExactNumber): -1 | 0 | 1 {
  const [x, y] = [a.whole * 10n ** BigInt(Math.max(b.places - a.places, 0)), b.whole * 10n ** BigInt(Math.max(a.places - b.places, 0))];
  return x < y ? -1 : x > y ? 1 : 0;
}

/**
 * The normal form of R-REC-2: an optional `-`, digits, and a point with digits only when needed. No leading
 * zeros, no trailing zeros after the point, no exponent, and zero is `0`.
 */
export function writeNumber(n: ExactNumber): string {
  const size = (n.whole < 0n ? -n.whole : n.whole).toString().padStart(n.places + 1, '0');
  const whole = size.slice(0, size.length - n.places);
  const fraction = size.slice(size.length - n.places).replace(/0+$/, '');
  return `${n.whole < 0n ? '-' : ''}${whole}${fraction === '' ? '' : `.${fraction}`}`;
}
