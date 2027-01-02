/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.37, as changed after the first build (2027-01-02).
 * 1. A record that is certainly replaced is in `notChosen`, also beside a date that can't be used and when there
 *    are too many days to try.
 * 2. A date that can't be used makes the answer `Invalid`, and a conflict between the other records is named beside it.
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

/** The order inside each list is not part of the card. */
const choose = (records: readonly Counted<string>[], use: 'agreed' | 'latest' | 'first') => {
  const { from, notChosen, ...answer } = chosenValue(records, use, RUN);
  return { ...answer, from: [...from].sort(), notChosen: [...notChosen].sort() };
};
const unknown = (causes: readonly string[], from: readonly string[], notChosen: readonly string[]) => ({ state: 'unknown', causes, from: [...from].sort(), notChosen });
const BOTH = ['Conflicting', 'Invalid'];

it.each([
  ['after the run', present(day('2026-12-28')), ['agreed', 'latest', 'first']],
  ['a year after the run', present(partial('2027')), ['agreed', 'latest', 'first']],
  ['unreadable', malformed('last Tuesday'), ['latest', 'first']],
] as const)('a date that is %s gives Invalid, and the other records are still judged', (_, observed, uses) => {
  const records = [older, ...conflict, of('d', observed, 130n)];
  const expected = {
    agreed: unknown(BOTH, ['a', 'b', 'c', 'd'], []),
    latest: unknown(BOTH, ['b', 'c', 'd'], ['a']),
    // 20 December is the first full date, so the two values of 22 December never count.
    first: unknown(['Invalid'], ['a', 'd'], ['b', 'c']),
  };
  for (const use of uses) {
    expect(choose(records, use)).toStrictEqual(expected[use]);
    expect(choose([...records].reverse(), use)).toStrictEqual(expected[use]);
  }
});

it('too many days to try gives Invalid, and what is certain without trying them still holds', () => {
  // Fifteen records without a date, each with its own value, are far past the limit of `forEveryDate`.
  const undated = Array.from({ length: 15 }, (_, i) => of(`u${i}`, absent, BigInt(i)));
  const names = undated.map((r) => r.record);
  const records = [older, ...conflict, ...undated];
  expect(choose(records, 'latest')).toStrictEqual(unknown(BOTH, ['b', 'c', ...names], ['a']));
  expect(choose(records, 'first')).toStrictEqual(unknown(['Invalid'], ['a', ...names], ['b', 'c']));
});
