import { parseProgram } from '../../text/parse';
import { HEADER, recommendation } from './support';

/** P6.39: numbers the card leaves open. They are refused as every other number of a care plan is. */

const found = (clause: string) =>
  parseProgram(`${HEADER}applicability "A": true\n${recommendation('R', { action: `action medication 'X'\n${clause}`, indicated: 'indicated when "A"' })}`, 'x.ppl').diagnostics.map(
    ({ code, span, message }) => [code, span.start.column, span.end.column, message],
  );
const long = '1'.repeat(21);

describe('P6.39 the numbers of a frequency and a duration', () => {
  it.each([
    [`frequency ${long} per 1 day`, long],
    [`frequency Interval[1, ${long}] per 1 day`, long],
    [`frequency 1 per ${long} days`, long],
    [`duration ${long} days`, long],
    [`duration Interval[1 day, ${long} days]`, long],
    ['duration 0.000000001 days', '0.000000001'],
  ])('%s has too many digits, as buildQuantity says of other numbers', (clause, number) => {
    const column = clause.indexOf(number) + 1;
    expect(found(clause)).toEqual([['SYNTAX_ERROR', column, column + number.length, `A number in a care plan has at most 20 digits before the point and 8 after it. ${number} has more.`]]);
  });

  it('takes the longest number there can be', () => {
    expect(found(`frequency ${'9'.repeat(20)} per ${'9'.repeat(20)}.00000001 days`)).toEqual([]);
  });

  it.each(['frequency 1.0 per 1 day', 'frequency Interval[1.0, 2] per 1 day'])('%s is not a whole number, as in buildWholeLength', (clause) => {
    const column = clause.indexOf('1.0') + 1;
    expect(found(clause)).toEqual([['SYNTAX_ERROR', column, column + 3, 'The times of a frequency are a whole number, and this is 1.0.']]);
  });
});
