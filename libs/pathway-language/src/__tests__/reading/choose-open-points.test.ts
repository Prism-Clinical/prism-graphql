/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.37: the two places the card leaves open, read by its words.
 * 1. `notChosen` holds only records left out on every possible day. Where no day was tried, every record is in `from`.
 * 2. A date that makes the answer `Invalid` makes it `Invalid` alone, also beside values that conflict.
 */
import { absent, malformed, present } from '../../record/build';
import { chosenValue, type Counted } from '../../reading/choose';
import { isRefused, readPartialDate, recordDate, type PartialDate, type RecordDate } from '../../time';

const day = (date: string): RecordDate => {
  const made = recordDate(date, null);
  if (isRefused(made)) throw new Error(`test setup: ${made.refused}`);
  return made;
};
const partial = (text: string): PartialDate => {
  const made = readPartialDate(text);
  if (isRefused(made)) throw new Error(`test setup: ${made.refused}`);
  return made;
};
const RUN = day('2026-12-27');
const of = (record: string, observed: Counted<string>['observed'], steps: bigint): Counted<string> => ({ record, observed, value: { state: 'known', steps } });

// 100 on 20 December is older than both values of 22 December, which conflict.
const older = of('a', present(day('2026-12-20')), 100n);
const conflict = [of('b', present(day('2026-12-22')), 110n), of('c', present(day('2026-12-22')), 130n)];

it('with readable dates the older record is not chosen and the others conflict', () => {
  expect(chosenValue([older, ...conflict], 'latest', RUN)).toStrictEqual({ state: 'unknown', causes: ['Conflicting'], from: ['b', 'c'], notChosen: ['a'] });
});

it.each([
  ['after the run', present(day('2026-12-28')), ['agreed', 'latest', 'first']],
  ['a year after the run', present(partial('2027')), ['agreed', 'latest', 'first']],
  ['unreadable', malformed('last Tuesday'), ['latest', 'first']],
] as const)('a date that is %s gives Invalid alone, from every record', (_, observed, uses) => {
  const records = [older, ...conflict, of('d', observed, 130n)];
  for (const use of uses) {
    const invalid = { state: 'unknown', causes: ['Invalid'], notChosen: [] };
    expect(chosenValue(records, use, RUN)).toStrictEqual({ ...invalid, from: ['a', 'b', 'c', 'd'] });
    expect(chosenValue([...records].reverse(), use, RUN)).toStrictEqual({ ...invalid, from: ['d', 'c', 'b', 'a'] });
  }
});

it('too many days to try gives Invalid alone, from every record', () => {
  // Fifteen records without a date, each with its own value, are far past the limit of `forEveryDate`.
  const undated = Array.from({ length: 15 }, (_, i) => of(`u${i}`, absent, BigInt(i)));
  const records = [older, ...conflict, ...undated];
  for (const use of ['latest', 'first'] as const) {
    expect(chosenValue(records, use, RUN)).toStrictEqual({ state: 'unknown', causes: ['Invalid'], from: records.map((r) => r.record), notChosen: [] });
  }
});
