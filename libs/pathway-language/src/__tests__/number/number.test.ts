import { compareNumbers, readNumber, writeNumber } from '../../number';
import type { ExactNumber } from '../../number';

/**
 * P3.0b: the number tests of card P3.1 [RS], against the number module. Every value is text: no test value
 * passes through the 64-bit number type.
 */

const exact = (text: string): ExactNumber => {
  const read = readNumber(text);
  if (read.state !== 'exact') throw new Error(`${text} is ${read.state}`);
  return read.number;
};
const placesOf = (text: string): number => {
  const read = readNumber(text);
  if (read.state !== 'exact') throw new Error(`${text} is ${read.state}`);
  return read.places;
};
const pastCeiling = (text: string): string => {
  const read = readNumber(text);
  if (read.state !== 'past-ceiling') throw new Error(`${text} is ${read.state}`);
  return read.text;
};
const same = (a: string, b: string) => compareNumbers(exact(a), exact(b)) === 0 && writeNumber(exact(a)) === writeNumber(exact(b));

describe('readNumber and writeNumber: one value has one normal form (R-REC-2)', () => {
  it('1, 1.0 and 1E0 are one value, written 1', () => {
    for (const text of ['1', '1.0', '1E0', '1e0', '10e-1', '0.1e1', '01', '1.000']) {
      expect(exact(text)).toEqual({ whole: 1n, places: 0 });
      expect(writeNumber(exact(text))).toBe('1');
    }
  });
  it('-0.0 is 0', () => {
    for (const text of ['-0.0', '0', '-0', '0.000', '0e5', '-0e-400', '000']) {
      expect(exact(text)).toEqual({ whole: 0n, places: 0 });
      expect(writeNumber(exact(text))).toBe('0');
    }
  });
  it.each([
    ['1.5', '1.5'],
    ['-1.50', '-1.5'],
    ['0.05', '0.05'],
    ['-0.05', '-0.05'],
    ['007.250', '7.25'],
    ['15e-1', '1.5'],
    ['1.5e3', '1500'],
    ['1.5E+3', '1500'],
    ['120', '120'],
    ['0.00000001', '0.00000001'],
    ['12345678901234567890.12345678', '12345678901234567890.12345678'],
  ])('%s is written %s, and the written form reads back as the same value', (text, written) => {
    expect(writeNumber(exact(text))).toBe(written);
    expect(exact(written)).toEqual(exact(text));
  });
  it('9007199254740993 and 9007199254740992 are two values', () => {
    expect(compareNumbers(exact('9007199254740993'), exact('9007199254740992'))).toBe(1);
    expect(writeNumber(exact('9007199254740993'))).toBe('9007199254740993');
    expect(writeNumber(exact('9007199254740992'))).toBe('9007199254740992');
  });
  it('7.0 and 7.00 are one number, with places 1 and 2', () => {
    expect(same('7.0', '7.00')).toBe(true);
    expect([placesOf('7.0'), placesOf('7.00'), placesOf('7')]).toEqual([1, 2, 0]);
  });
  it('7.000000000 is exact with value 7 and places 8, because trailing zeros do not count against the ceiling', () => {
    expect(writeNumber(exact('7.000000000'))).toBe('7');
    expect(placesOf('7.000000000')).toBe(8);
  });
  it('the places as sent follow the exponent and are never below 0', () => {
    expect([placesOf('1E0'), placesOf('1.50e1'), placesOf('15e-1'), placesOf('1e5'), placesOf('0.00')]).toEqual([0, 1, 1, 0, 2]);
  });
});

describe('the ceiling is CQL\'s: 20 digits before the point and 8 after it', () => {
  it('20 digits before the point with 8 after is exact', () => {
    expect(writeNumber(exact('99999999999999999999.99999999'))).toBe('99999999999999999999.99999999');
    expect(writeNumber(exact('-99999999999999999999.99999999'))).toBe('-99999999999999999999.99999999');
    expect(writeNumber(exact('1e19'))).toBe('10000000000000000000');
  });
  it('21 before, or 9 after, is past the ceiling', () => {
    expect(pastCeiling('199999999999999999999.99999999')).toBe('19999999999999999999999999999e-8');
    expect(pastCeiling('100000000000000000000')).toBe('1e20');
    expect(pastCeiling('1e20')).toBe('1e20');
    expect(pastCeiling('0.000000001')).toBe('1e-9');
    expect(pastCeiling('1.123456789')).toBe('1123456789e-9');
  });
  it('6.99999999999999999 is past the ceiling, and its text is 699999999999999999e-17', () => {
    expect(pastCeiling('6.99999999999999999')).toBe('699999999999999999e-17');
  });
  it('0.1 and 0.1000000000000000055 are different, and the second is past the ceiling', () => {
    expect(writeNumber(exact('0.1'))).toBe('0.1');
    expect(pastCeiling('0.1000000000000000055')).toBe('1000000000000000055e-19');
  });
  it('1e400 and 1e-400 are past the ceiling, different from each other and from 0', () => {
    expect(pastCeiling('1e400')).toBe('1e400');
    expect(pastCeiling('1e-400')).toBe('1e-400');
    expect(pastCeiling('-1E400')).toBe('-1e400');
    expect(pastCeiling('10.0e399')).toBe('1e400');
    expect(readNumber('0e400')).toEqual({ state: 'exact', number: { whole: 0n, places: 0 }, places: 0 });
  });
  it('1e999999999 is read without being written out', () => {
    const started = performance.now();
    expect(pastCeiling('1e999999999')).toBe('1e999999999');
    expect(pastCeiling('1e-999999999')).toBe('1e-999999999');
    expect(pastCeiling(`12.5e${'9'.repeat(200)}`)).toBe(`125e${'9'.repeat(199)}8`);
    expect(performance.now() - started).toBeLessThan(1000);
  });
});

describe('compareNumbers', () => {
  it.each([
    ['38.5', '38', 1],
    ['38', '38.5', -1],
    ['38.0', '38', 0],
    ['-1', '1', -1],
    ['-1.5', '-1.25', -1],
    ['0.1', '0.10000000', 0],
    ['10', '9.99999999', 1],
    ['99999999999999999999.99999999', '99999999999999999999.99999998', 1],
    ['0', '-0.0', 0],
  ])('%s against %s is %d, and the reverse is its mirror', (a, b, result) => {
    expect(compareNumbers(exact(a), exact(b))).toBe(result);
    expect(compareNumbers(exact(b), exact(a))).toBe(result === 0 ? 0 : -result);
  });
});

describe('what is not a number', () => {
  it.each(['', ' ', '1 ', ' 1', '+1', '.5', '5.', '1.2.3', '1e', '1e+', 'e5', '0x10', '1_000', '1,5', 'NaN', 'Infinity', '-', '--1', '１', '1e1.5', 'seven'])('%j', (text) => {
    expect(readNumber(text)).toEqual({ state: 'not-a-number' });
  });
});
