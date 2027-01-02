/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.7b, part 1: a missing date that changes nothing does not block (VOCAB
 * R-TIME-8; DATES R-PDATE-4, R-PDATE-5).
 *
 * The random test compares the function with a search that tries every day for every undated record. The search
 * is written here, with its own dates and its own "later", and shares no helper with the function.
 */
import { EVERY_DATE_LIMIT, forEveryDate, replacedByUse, TOO_MANY_DATES, type EveryDate, type Placed, type When } from '../../select';
import { isRefused, possibleDays, readDate, readPartialDate, recordDate, type CalendarDate, type RecordDate, type Refused } from '../../time';

type Use = 'latest' | 'first';
interface Rec {
  readonly id: string;
  readonly cls: 'yes' | 'no';
}

const ok = <T>(value: T): Exclude<T, Refused> => {
  if (isRefused(value)) throw new Error(`test setup: ${value.refused}`);
  return value as Exclude<T, Refused>;
};
const cal = (text: string): CalendarDate => ok(readDate(text));
const at = (date: string, hour?: number): When => ({
  at: ok(recordDate(date, hour === undefined ? null : { utc: `${date}T${String(hour).padStart(2, '0')}:00:00.000Z`, zone: 'UTC' })),
});
const ANY: When = { days: 'any' };
const partial = (text: string, run: string): When => {
  const days = possibleDays(ok(readPartialDate(text)), cal(run));
  if (days === 'after-run') throw new Error('test setup: after the run date');
  return { days };
};

/** The item under `use latest` or `use first`: what the records that are left say, and the records replaced. */
const judge =
  (records: readonly Rec[], use: Use) =>
  (dateOf: (record: Rec) => RecordDate) => {
    const setAside = replacedByUse(records, dateOf, use);
    const left = new Set(records.filter((r) => !setAside.includes(r)).map((r) => r.cls));
    return { outcome: left.size === 2 ? 'disagreement' : [...left][0]!, setAside };
  };

const run = (placed: readonly (Rec & { when: When })[], runDate: string, use: Use = 'latest'): EveryDate<Rec> => {
  const records: Rec[] = placed.map(({ id, cls }) => ({ id, cls }));
  const input: Placed<Rec>[] = placed.map((p, i) => ({ record: records[i]!, when: p.when, kind: p.cls }));
  return forEveryDate(input, cal(runDate), judge(records, use));
};
const ids = (result: EveryDate<Rec>): string[] => (result.answer === 'notDecided' ? [] : result.setAsideEvery.map((r) => r.id));

const RUN = '2026-12-31';

describe.each(['latest', 'first'] as const)('every date, under use %s', (use) => {
  it('one undated "yes" gives "yes"', () => {
    expect(run([{ id: 'a', cls: 'yes', when: ANY }], RUN, use)).toEqual({ answer: 'same', outcome: 'yes', setAsideEvery: [] });
  });

  it('two undated "yes" give "yes", and neither is set aside for every date', () => {
    const result = run([{ id: 'a', cls: 'yes', when: ANY }, { id: 'b', cls: 'yes', when: ANY }], RUN, use);
    expect(result).toMatchObject({ answer: 'same', outcome: 'yes' });
    expect(ids(result)).toEqual([]);
  });

  it('an undated "yes" beside a dated "yes" gives "yes"', () => {
    const result = run([{ id: 'a', cls: 'yes', when: ANY }, { id: 'b', cls: 'yes', when: at('2026-03-05') }], RUN, use);
    expect(result).toMatchObject({ answer: 'same', outcome: 'yes' });
    expect(ids(result)).toEqual([]);
  });

  it('an undated "yes" beside a dated "no": the date matters', () => {
    expect(run([{ id: 'a', cls: 'yes', when: ANY }, { id: 'b', cls: 'no', when: at('2026-03-05') }], RUN, use)).toEqual({
      answer: 'differs',
      outcomes: ['disagreement', 'no', 'yes'],
      setAsideEvery: [],
    });
  });

  it('one "yes" whose date is 2019 gives "yes"', () => {
    expect(run([{ id: 'a', cls: 'yes', when: partial('2019', RUN) }], RUN, use)).toMatchObject({ answer: 'same', outcome: 'yes' });
  });

  it('30 undated "yes" give "yes"', () => {
    const thirty = Array.from({ length: 30 }, (_, i) => ({ id: `u${i}`, cls: 'yes' as const, when: ANY }));
    expect(run(thirty, RUN, use)).toMatchObject({ answer: 'same', outcome: 'yes' });
  });

  it('30 undated records, half "yes" and half "no": the date matters', () => {
    const thirty = Array.from({ length: 30 }, (_, i) => ({ id: `u${i}`, cls: i % 2 === 0 ? ('yes' as const) : ('no' as const), when: ANY }));
    expect(run(thirty, RUN, use)).toMatchObject({ answer: 'differs', outcomes: ['disagreement', 'no', 'yes'] });
  });
});

describe('every date: the cases with one direction', () => {
  it('30 undated "yes" beside a "yes" and a "no" dated on the run date give the disagreement under use latest', () => {
    const thirty = Array.from({ length: 30 }, (_, i) => ({ id: `u${i}`, cls: 'yes' as const, when: ANY }));
    const result = run([...thirty, { id: 'y', cls: 'yes', when: at(RUN) }, { id: 'n', cls: 'no', when: at(RUN) }], RUN);
    expect(result).toMatchObject({ answer: 'same', outcome: 'disagreement' });
    // An undated record can be on the run date, so none of them is set aside for every date.
    expect(ids(result)).toEqual([]);
  });

  it('a "no" of 2026-03-05 beside a "yes" of 2019 gives "no", and the "yes" is set aside for every date', () => {
    const result = run([{ id: 'n', cls: 'no', when: at('2026-03-05') }, { id: 'y', cls: 'yes', when: partial('2019', RUN) }], RUN);
    expect(result).toEqual({ answer: 'same', outcome: 'no', setAsideEvery: [{ id: 'y', cls: 'yes' }] });
  });

  it('a "no" of 2026-03-05 beside a "yes" of 2026: the date is not exact enough', () => {
    const result = run([{ id: 'n', cls: 'no', when: at('2026-03-05') }, { id: 'y', cls: 'yes', when: partial('2026', RUN) }], RUN);
    expect(result).toEqual({ answer: 'differs', outcomes: ['disagreement', 'no', 'yes'], setAsideEvery: [] });
  });

  it('under use first the same 2019 record is the one that is kept', () => {
    const result = run([{ id: 'n', cls: 'no', when: at('2026-03-05') }, { id: 'y', cls: 'yes', when: partial('2019', RUN) }], RUN, 'first');
    expect(result).toEqual({ answer: 'same', outcome: 'yes', setAsideEvery: [{ id: 'n', cls: 'no' }] });
  });

  it('a record on given days is tried on those days only', () => {
    const given: When = { days: [cal('2026-03-01'), cal('2026-03-02')] };
    expect(run([{ id: 'n', cls: 'no', when: at('2026-03-05') }, { id: 'y', cls: 'yes', when: given }], RUN)).toMatchObject({ answer: 'same', outcome: 'no' });
    const across: When = { days: [cal('2026-03-01'), cal('2026-03-09')] };
    expect(run([{ id: 'n', cls: 'no', when: at('2026-03-05') }, { id: 'y', cls: 'yes', when: across }], RUN)).toMatchObject({ answer: 'differs', outcomes: ['no', 'yes'] });
  });

  // Review of part 1 (2027-01-02): these two ordinary charts reached the limit when each group was tried on every set of days.
  it('five dated and six undated records that all say "yes" give "yes"', () => {
    const dated = ['2026-01-05', '2026-02-10', '2026-03-15', '2026-04-20', '2026-05-25'].map((date, i) => ({ id: `d${i}`, cls: 'yes' as const, when: at(date) }));
    const undated = Array.from({ length: 6 }, (_, i) => ({ id: `u${i}`, cls: 'yes' as const, when: ANY }));
    const latest = run([...dated, ...undated], RUN, 'latest');
    expect(latest).toMatchObject({ answer: 'same', outcome: 'yes' });
    // Every date leaves the four earlier dated records replaced by the last one; an undated record can be the latest.
    expect(ids(latest)).toEqual(['d0', 'd1', 'd2', 'd3']);
    const first = run([...dated, ...undated], RUN, 'first');
    expect(first).toMatchObject({ answer: 'same', outcome: 'yes' });
    expect(ids(first)).toEqual(['d1', 'd2', 'd3', 'd4']);
  });

  it('three dated records beside three undated "yes" and three undated "no" are decided: the date matters', () => {
    const dated = ['2026-01-05', '2026-02-10', '2026-03-15'].map((date, i) => ({ id: `d${i}`, cls: 'yes' as const, when: at(date) }));
    const undated = Array.from({ length: 6 }, (_, i) => ({ id: `u${i}`, cls: i < 3 ? ('yes' as const) : ('no' as const), when: ANY }));
    expect(run([...dated, ...undated], RUN)).toMatchObject({ answer: 'differs', outcomes: ['disagreement', 'no', 'yes'] });
  });

  it('answers "not decided" past the limit, and never a yes or a no', () => {
    const records = Array.from({ length: 12 }, (_, i) => ({ id: `u${i}` }));
    const placed: Placed<{ id: string }>[] = [{ record: { id: 'd' }, when: at('2026-03-05'), kind: 'dated' }, ...records.map((record, i) => ({ record, when: ANY, kind: `kind ${i}` }))];
    let calls = 0;
    const result = forEveryDate(placed, cal(RUN), () => ((calls += 1), { outcome: 'x', setAside: [] }));
    // The reason says that there were too many dates to check. It does not say that the date matters.
    expect(result).toEqual({ answer: 'notDecided', why: 'too many dates to check' });
    expect(TOO_MANY_DATES).toBe('too many dates to check');
    expect(calls).toBe(0);
    expect(EVERY_DATE_LIMIT).toBeGreaterThan(1000);
  });
});

describe('replacedByUse', () => {
  const a = { id: 'a' };
  const b = { id: 'b' };
  const c = { id: 'c' };
  const dates = new Map<{ id: string }, When>([
    [a, at('2026-03-05', 9)],
    [b, at('2026-03-05', 14)],
    [c, at('2026-03-05')],
  ]);
  const dateOf = (r: { id: string }): RecordDate => (dates.get(r) as { at: RecordDate }).at;

  it('on one day the later time replaces the earlier, and a record with no time is neither', () => {
    expect(replacedByUse([a, b, c], dateOf, 'latest')).toEqual([a]);
    expect(replacedByUse([a, b, c], dateOf, 'first')).toEqual([b]);
  });
});

// ---- The random test. Everything below is the test's own: its dates are texts, and its "later" is written here.

/** A fixed-seed generator (mulberry32). */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const RANDOM_RUN = '2026-02-03';
/** The days of one month from `first` to `last`, as texts. The search owns its calendar: it is written out here. */
const month = (yearMonth: string, first: number, last: number): string[] => Array.from({ length: last - first + 1 }, (_, i) => `${yearMonth}-${String(first + i).padStart(2, '0')}`);
const NOVEMBER = month('2025-11', 25, 30);
const DECEMBER = month('2025-12', 1, 31);
const JANUARY = month('2026-01', 1, 31);
const FEBRUARY = month('2026-02', 1, 3);
/** What the search takes each kind of open date to mean, on the run date 2026-02-03. */
const OPEN: Record<string, { when: When; days: string[] }> = {
  any: { when: ANY, days: [...NOVEMBER, ...DECEMBER, ...JANUARY, ...FEBRUARY] },
  '2026': { when: partial('2026', RANDOM_RUN), days: [...JANUARY, ...FEBRUARY] },
  '2026-02': { when: partial('2026-02', RANDOM_RUN), days: FEBRUARY },
  '2026-01': { when: partial('2026-01', RANDOM_RUN), days: JANUARY },
  '2025-12': { when: partial('2025-12', RANDOM_RUN), days: DECEMBER },
  given: { when: { days: [cal('2026-01-30'), cal('2026-02-02')] }, days: ['2026-01-30', '2026-02-02'] },
};
const OPEN_KINDS = ['any', 'any', '2026', '2026-02', '2026-01', '2025-12', 'given'];
const DATED_DAYS = [...month('2026-01', 28, 31), ...FEBRUARY, '2025-12-31', '2026-01-01', '2026-01-31'];

interface Drawn extends Rec {
  readonly when: When;
  /** For the search: the days the record could be on, and its hour if it has one. */
  readonly days: string[];
  readonly hour: number | null;
}

function search(item: readonly Drawn[], use: Use): { outcomes: string[]; setAsideEvery: string[] } {
  const outcomes = new Set<string>();
  let always: Set<string> | null = null;
  const days: string[] = item.map(() => '');
  const laterThan = (i: number, j: number): boolean => {
    if (days[i] !== days[j]) return days[i]! > days[j]!;
    const [hi, hj] = [item[i]!.hour, item[j]!.hour];
    return hi !== null && hj !== null && hi > hj;
  };
  const visit = (index: number): void => {
    if (index < item.length) {
      for (const d of item[index]!.days) {
        days[index] = d;
        visit(index + 1);
      }
      return;
    }
    const replaced = item.filter((_, i) => item.some((__, j) => i !== j && (use === 'latest' ? laterThan(j, i) : laterThan(i, j))));
    const left = new Set(item.filter((r) => !replaced.includes(r)).map((r) => r.cls));
    outcomes.add(left.size === 2 ? 'disagreement' : [...left][0]!);
    const now = new Set(replaced.map((r) => r.id));
    always = always === null ? now : new Set([...always].filter((id) => now.has(id)));
  };
  visit(0);
  return { outcomes: [...outcomes].sort(), setAsideEvery: [...(always ?? [])].sort() };
}

describe('every date: a group of undated records is tried on one day at a time', () => {
  it('agrees with the search, which puts every record on every day, for 400 items with up to five undated records', () => {
    const next = seeded(20270102);
    const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
    let groups = 0;
    for (let n = 0; n < 400; n += 1) {
      const use: Use = pick(['latest', 'first']);
      const item: Drawn[] = [];
      for (let i = Math.floor(next() * 3); i > 0; i -= 1) {
        const date = pick(['2026-01-29', '2026-01-30', '2026-02-01', '2026-02-02', '2026-02-03']);
        const hour = pick([null, null, 9, 14]);
        item.push({ id: `d${i}`, cls: pick(['yes', 'no']), when: at(date, hour ?? undefined), days: [date], hour });
      }
      // Few days each, so that the search can try five records; often the same kind and days, which is a group.
      for (let i = 2 + Math.floor(next() * 4); i > 0; i -= 1) {
        const kind = OPEN[pick(['2026-02', '2026-02', 'given'])]!;
        item.push({ id: `u${i}`, cls: pick(['yes', 'yes', 'no']), when: kind.when, days: kind.days, hour: null });
      }
      const result = run(item, RANDOM_RUN, use);
      const label = `item ${n} (${use}): ${item.map((r) => `${r.id} ${r.cls} ${r.days[0]}..${r.days.at(-1)}${r.hour === null ? '' : ` ${r.hour}h`}`).join('; ')}`;
      if (result.answer === 'notDecided') throw new Error(`the limit was reached: ${label}`);
      expect({ label, outcomes: result.answer === 'same' ? [result.outcome] : result.outcomes, setAsideEvery: ids(result).sort() }).toEqual({ label, ...search(item, use) });
      const open = item.filter((r) => !('at' in r.when));
      if (new Set(open.map((r) => `${r.cls} ${r.days.length}`)).size < open.length) groups += 1;
    }
    expect(groups).toBeGreaterThan(200);
  });
});

describe('every date: 1,000 random items against a search of every combination', () => {
  it('agrees on the outcomes and on the records set aside for every date', () => {
    const next = seeded(20261231);
    const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)]!;
    const seen = { same: 0, differs: 0, setAside: 0 };
    for (let n = 0; n < 1000; n += 1) {
      const use: Use = pick(['latest', 'first']);
      const item: Drawn[] = [];
      const dated = Math.floor(next() * 4);
      const open = Math.floor(next() * 4);
      for (let i = 0; i < dated; i += 1) {
        const date = pick(DATED_DAYS);
        const hour = pick([null, null, 9, 14]);
        item.push({ id: `d${i}`, cls: pick(['yes', 'no']), when: at(date, hour ?? undefined), days: [date], hour });
      }
      for (let i = 0; i < open; i += 1) {
        const kind = OPEN[pick(OPEN_KINDS)]!;
        item.push({ id: `u${i}`, cls: pick(['yes', 'no']), when: kind.when, days: kind.days, hour: null });
      }
      if (item.length === 0) continue;

      const result = run(item, RANDOM_RUN, use);
      const expected = search(item, use);
      const label = `item ${n} (${use}): ${item.map((r) => `${r.id} ${r.cls} ${'at' in r.when ? `${r.days[0]}${r.hour === null ? '' : ` ${r.hour}h`}` : `${r.days[0]}..${r.days.at(-1)}`}`).join('; ')}`;
      if (result.answer === 'notDecided') throw new Error(`the limit was reached: ${label}`);
      expect({ label, outcomes: result.answer === 'same' ? [result.outcome] : result.outcomes, setAsideEvery: ids(result).sort() }).toEqual({ label, ...expected });
      seen[result.answer] += 1;
      if (expected.setAsideEvery.length > 0) seen.setAside += 1;
    }
    // The draw reaches both answers and the set-aside list, so the comparison above is not empty.
    expect(seen.same).toBeGreaterThan(100);
    expect(seen.differs).toBeGreaterThan(100);
    expect(seen.setAside).toBeGreaterThan(100);
  });
});
