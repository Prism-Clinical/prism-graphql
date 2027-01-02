/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.127: a caller of the selection steps cannot forget `statusOf`. The type check
 * holds this, so without the change this file does not compile. It is a file of its own, so that it hides no other test.
 */
import { select, type SelectionInput } from '../../select';
import { recordDate, type RecordDate } from '../../time';

const REST = { clauses: {}, runDate: recordDate('2027-01-01', null) as RecordDate, answers: [] };

it('the type check refuses an input without statusOf, also in the call itself', () => {
  // @ts-expect-error statusOf is left out
  const forgotten: SelectionInput<string> = REST;
  // @ts-expect-error statusOf is given as undefined, which is the same as leaving it out
  const empty: SelectionInput<string> = { ...REST, statusOf: undefined };
  // @ts-expect-error statusOf is left out
  const call = () => select(['a'], { ...REST });
  expect([forgotten, empty, call]).toHaveLength(3);
});

it('classOf may still be left out, and records with no status are served by () => null', () => {
  const input: SelectionInput<string> = { ...REST, statusOf: () => null };
  expect(select(['a', 'b'], input)).toEqual({ records: [{ record: 'a', state: 'kept' }, { record: 'b', state: 'kept' }], unknownCauses: [] });
});
