import { recordDate, type RecordDate } from '../../time';
import { accountOf, select, steps, type Selected, type SelectionInput, type Step } from '../../select';

/** Card P6.6a: the ordered table of selection steps and the one function that applies it. */
type Rec = { readonly id: string };
const A: Rec = { id: 'a' };
const B: Rec = { id: 'b' };
const C: Rec = { id: 'c' };
const INPUT: SelectionInput<Rec> = { clauses: {}, runDate: recordDate('2027-01-01', null) as RecordDate, answers: [], statusOf: () => null };
const show = (s: Selected<Rec>): string => `${s.record.id}: ${s.state === 'kept' ? 'kept' : s.state === 'setAside' ? `set aside, ${s.reason} (${s.step})` : `in doubt, ${s.cause} (${s.step})`}`;
const run = (table: readonly Step<Rec>[], records: readonly Rec[] = [A, B, C]) => select(records, INPUT, table);

/** Test step: sets aside the latest record it is offered as kept, by id, and notes what it was offered. */
const dropLast = (name: Step<Rec>['name'], reason: 'tooOld' | 'notTheLatest', seen: string[][] = []): Step<Rec> => ({
  name,
  apply: (kept, inDoubt) => {
    seen.push([...kept, ...inDoubt].map((r) => r.id));
    const last = kept[kept.length - 1];
    return last ? [{ record: last, state: 'setAside', reason }] : [];
  },
});
const doubt = (name: Step<Rec>['name'], record: Rec, cause: string): Step<Rec> => ({ name, apply: () => [{ record, state: 'inDoubt', cause }] });

describe('the table of this slice', () => {
  it('has the six steps in order: status, then TIME section 8 with R-DIS-4', () => {
    expect(steps().map((s) => s.name)).toEqual(['status', 'currentWithin', 'countsFrom', 'notWithin', 'use', 'answer']);
  });

  it('passes every record through: each comes back once, kept, in the order given', () => {
    expect(select([A, B, C], INPUT)).toEqual({ records: [A, B, C].map((record) => ({ record, state: 'kept' })), unknownCauses: [] });
    expect(select([], INPUT)).toEqual({ records: [], unknownCauses: [] });
  });

  it('serves records that carry no class: no step asks for one unless the caller passes it', () => {
    expect(select(['x', 'y'], { ...INPUT, statusOf: () => null, classOf: undefined } as SelectionInput<string>).records.map((s) => s.state)).toEqual(['kept', 'kept']);
  });
});

describe('the order of the steps', () => {
  it('the result follows the table, and swapping two rows changes it', () => {
    const first = dropLast('currentWithin', 'tooOld');
    const second = dropLast('use', 'notTheLatest');
    expect(run([first, second]).records.map(show)).toEqual(['a: kept', 'b: set aside, notTheLatest (use)', 'c: set aside, tooOld (currentWithin)']);
    expect(run([second, first]).records.map(show)).toEqual(['a: kept', 'b: set aside, tooOld (currentWithin)', 'c: set aside, notTheLatest (use)']);
  });

  it('a record set aside by an earlier step is never offered to a later one', () => {
    const seen: string[][] = [];
    run([dropLast('currentWithin', 'tooOld', seen), dropLast('use', 'notTheLatest', seen), dropLast('answer', 'notTheLatest', seen)]);
    expect(seen).toEqual([['a', 'b', 'c'], ['a', 'b'], ['a']]);
  });

  it('a step that decides a record it was not offered stops the run', () => {
    const again: Step<Rec> = { name: 'answer', apply: () => [{ record: C, state: 'setAside', reason: 'settledByAnswer' }] };
    expect(() => run([dropLast('use', 'notTheLatest'), again])).toThrow('the step answer decided a record it was not offered');
    expect(() => run([{ name: 'use', apply: () => [{ record: { id: 'z' }, state: 'setAside', reason: 'notTheLatest' }] }])).toThrow('not offered');
  });

  it('every record comes back exactly once, and the same record may not be given twice', () => {
    const out = run([dropLast('currentWithin', 'tooOld'), doubt('use', A, 'NoDate')]);
    expect(out.records.map((s) => s.record)).toEqual([A, B, C]);
    expect(() => run([], [A, A])).toThrow('offered to the selection steps once');
  });
});

describe('a record in doubt', () => {
  it('makes the item unknown with its cause, and is counted as contributed to unknown, never as set aside', () => {
    const out = run([doubt('currentWithin', B, 'NoUsableDate')]);
    expect(out.records.map(show)).toEqual(['a: kept', 'b: in doubt, NoUsableDate (currentWithin)', 'c: kept']);
    expect(out.unknownCauses).toEqual(['NoUsableDate']);
    expect(out.records.map(accountOf)).toEqual([null, { status: 'contributedToUnknown', reason: null }, null]);
  });

  it('is carried on: a later step is offered it apart from the kept records, and may still set it aside', () => {
    const seen: { kept: string[]; inDoubt: string[] }[] = [];
    const later: Step<Rec> = {
      name: 'use',
      apply: (kept, inDoubt) => {
        seen.push({ kept: kept.map((r) => r.id), inDoubt: inDoubt.map((r) => r.id) });
        return [{ record: B, state: 'setAside', reason: 'notTheLatest' }];
      },
    };
    const out = run([doubt('currentWithin', B, 'NoUsableDate'), later]);
    expect(seen).toEqual([{ kept: ['a', 'c'], inDoubt: ['b'] }]);
    expect(out.records.map(show)).toEqual(['a: kept', 'b: set aside, notTheLatest (use)', 'c: kept']);
    expect(out.unknownCauses).toEqual([]);
    expect(accountOf(out.records[1]!)).toEqual({ status: 'setAside', reason: 'notTheLatest' });
  });

  it('two records in doubt for the same cause give the cause once', () => {
    const both: Step<Rec> = { name: 'notWithin', apply: () => [A, C].map((record) => ({ record, state: 'inDoubt' as const, cause: 'NoUsableDate' })) };
    expect(run([both]).unknownCauses).toEqual(['NoUsableDate']);
  });
});
