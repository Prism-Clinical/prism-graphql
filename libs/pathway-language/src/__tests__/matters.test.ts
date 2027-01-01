/**
 * EXPERIMENTAL, NONCLINICAL. P6.9, SPEC R-FIX-5 and T15: what matters to one finding or recommendation.
 * The values come from a small evaluator written here. P6.10 takes them from the run.
 */
import type { Expr, PreviewPackage } from '../compile/types';
import { matters, type EvaluatedValue } from '../matters';
import { build, fact, HEADER, recommendation, run, VALUE_SET, type Answer } from './text/support';

const ITEMS = ['A', 'B', 'C', 'D', 'E'];
const UNDECIDED = ['U1', 'U2', 'U3'];
const BASE = `${HEADER}${VALUE_SET}${ITEMS.map(fact).join('')}${UNDECIDED.map((u) => `undecided "${u}": Boolean explains 'x'\n`).join('')}`;
/** A condition in short form: `A` reads the evidence item A, `U1` is the undecided item U1. */
const text = (condition: string): string => condition.replace(/\b([A-E])\b/gu, '"$1 holds"').replace(/\b(U\d)\b/gu, 'undecided "$1"');
const program = (rest: string, scope = 'true'): PreviewPackage => {
  const { pkg, errors } = build(`${BASE}applicability "Scope": ${text(scope)}\n${rest}`);
  expect(errors).toEqual([]);
  return pkg;
};
const finding = (name: string, condition: string): string => `finding "${name}": ${text(condition)} label 'x'\n`;

/** Kleene values of the whole program. An undecided item is open. */
function evaluated(pkg: PreviewPackage, answers: Record<string, Answer>) {
  const declarations = new Map<string, EvaluatedValue>();
  const conditions = new Map<Expr, EvaluatedValue>();
  const value = (e: Expr): EvaluatedValue => {
    if (e.form === 'hole') return 'Open';
    if (e.form === 'ref') return declarations.get(e.target)!;
    if (e.form === 'evidenceValue') return value(e.arg);
    const parts = (e.form === 'not' ? [e.arg] : e.args).map(value);
    const v: EvaluatedValue =
      e.form === 'not' ? (parts[0] === 'Open' ? 'Open' : parts[0] === 'True' ? 'False' : 'True')
      : e.form === 'all' ? (parts.includes('False') ? 'False' : parts.includes('Open') ? 'Open' : 'True')
      : parts.includes('True') ? 'True' : parts.includes('Open') ? 'Open' : 'False';
    conditions.set(e, v);
    return v;
  };
  for (const d of pkg.declarations) {
    if (d.kind === 'EvidenceQuery') declarations.set(d.id, d.contract.kind === 'explicit-assertion-v0' ? ({ T: 'True', F: 'False', U: 'Open' } as const)[answers[d.id.replace('Fact ', '')] ?? 'U'] : 'Open');
    else if (d.kind === 'Predicate') declarations.set(d.id, value(d.expr));
    else if (d.kind === 'Finding') value(d.status);
    else [d.indication, ...[d.prerequisites, d.exclusions].flatMap((g) => (g.kind === 'elements' ? g.elements : []))].forEach(value);
  }
  return { declarations, conditions };
}
const listed = (pkg: PreviewPackage, output: string, answers: Record<string, Answer> = {}): string[] => [...matters(pkg, output, evaluated(pkg, answers))].sort();

describe('P6.9 the path rule, for a finding', () => {
  it.each<[string, Record<string, Answer>, string[]]>([
    ['A and B', { A: 'F' }, []],
    ['A and B', { A: 'T' }, ['Fact B']],
    ['A or B', { A: 'T' }, []],
    ['A or not A', {}, ['Fact A']],
    ['(A or B) or (not A or not B)', {}, ['Fact A', 'Fact B']],
    ['A and U1', { A: 'F' }, []],
    ['A and U1', { A: 'T' }, ['U1']],
    ['A and U1', {}, ['Fact A', 'U1']],
    ['(A and B) or C', { A: 'F' }, ['Fact C']],
    ['A', { A: 'T' }, []],
  ])('%s with %j', (condition, answers, expected) => {
    expect(listed(program(finding('F', condition)), 'F', answers)).toEqual(expected);
  });

  it('follows a name, and a name that is settled hides what is open under it', () => {
    const pkg = program(`define "Inner": ${text('A and B')}\ndefine "Outer": "Inner" or ${text('C')}\n` + finding('F', '"Outer" and "Inner"'));
    expect(listed(pkg, 'F', { A: 'T' })).toEqual(['Fact B', 'Fact C']);
    expect(listed(pkg, 'F', { A: 'F' })).toEqual([]);
  });

  it('lists an undecided rule of evidence by its own name, and never an undecided urgency', () => {
    const pkg = program(`undecided "Rule": Evidence explains 'x'\nundecided "How soon": Urgency explains 'x'\nevidence "Open rule": undecided "Rule"\ndefine "R": "Open rule".value\nfinding "F": "R" label 'x' urgency undecided "How soon"\n`);
    expect(listed(pkg, 'F')).toEqual(['Rule']);
  });

  it('refuses a name that is no finding or recommendation, and a run without a value', () => {
    const pkg = program(finding('F', 'A and B'));
    expect(() => listed(pkg, 'A holds')).toThrow("'A holds' is not a finding or a recommendation");
    expect(() => matters(pkg, 'F', { declarations: new Map(), conditions: new Map() })).toThrow('the run has no value for');
  });
});

describe('P6.9 the recommendation table', () => {
  const clauses = { indicated: `indicated when ${text('A')}`, requires: `requires ${text('B')}`, excluded: `excluded when ${text('C')}` };
  const safety = { safety: 'safety undecided "Safety"' };
  const plain = program(recommendation('R', clauses));
  const held = program(`undecided "Safety": Safety explains 'x'\n${recommendation('R', { ...clauses, ...safety })}`);
  // The second list is for the same recommendation with an undecided safety policy.
  it.each<[string, Record<string, Answer>, string[], boolean]>([
    ['the indication is false: nothing', { A: 'F' }, [], false],
    ['an exclusion is true: the indication', { C: 'T' }, ['Fact A'], false],
    ['an exclusion is true and the indication is settled: nothing', { A: 'T', C: 'T' }, [], false],
    ['otherwise: all three', {}, ['Fact A', 'Fact B', 'Fact C'], true],
    ['otherwise, with the indication settled: the other two', { A: 'T' }, ['Fact B', 'Fact C'], true],
    ['a requirement is false: the exclusion still matters, because the result could become withheld', { A: 'T', B: 'F' }, ['Fact C'], false],
    ['a requirement is false: so does the indication', { B: 'F', C: 'F' }, ['Fact A'], false],
    ['everything is settled: only an undecided safety policy', { A: 'T', B: 'T', C: 'F' }, [], true],
  ])('%s', (_name, answers, expected, safetyMatters) => {
    expect(listed(plain, 'R', answers)).toEqual(expected);
    expect(listed(held, 'R', answers)).toEqual(safetyMatters ? [...expected, 'Safety'].sort() : expected);
  });

  it('reads the applicability as part of the indication', () => {
    const pkg = program(recommendation('R', clauses), 'D');
    expect(listed(pkg, 'R', { D: 'F' })).toEqual([]);
    expect(listed(pkg, 'R', { A: 'F' })).toEqual([]);
    expect(listed(pkg, 'R', { A: 'T', C: 'T' })).toEqual(['Fact D']);
  });

  it('a settled group hides what is open beside the part that settled it', () => {
    const pkg = program(recommendation('R', { ...clauses, requires: `requires ${text('B')}, ${text('D')}` }));
    expect(listed(pkg, 'R', { A: 'T', B: 'F', C: 'F' })).toEqual([]);
    expect(listed(pkg, 'R', { A: 'T', C: 'F' })).toEqual(['Fact B', 'Fact D']);
  });

  it('keeps a condition and its opposite apart where an override gives them one location', () => {
    const pkg = program(
      recommendation('R', { ...clauses, excluded: `excluded when ${text('C or D')}`, overrides: 'overrides "Usual"' }) +
        recommendation('Usual', { indicated: `indicated when ${text('E')}` }),
    );
    // "R" cannot apply while C is true, so nothing there stops "Usual", whatever A and B are.
    expect(listed(pkg, 'Usual', { C: 'T' })).toEqual(['Fact E']);
    expect(listed(pkg, 'Usual', { C: 'F', D: 'F', B: 'T', E: 'T' })).toEqual(['Fact A']);
  });

  it('an undecided group matters like any open part of it', () => {
    const pkg = program(`undecided "Which": Conditions explains 'x'\n${recommendation('R', { ...clauses, excluded: 'excluded when undecided list "Which"' })}`);
    expect(listed(pkg, 'R', { A: 'T', B: 'T' })).toEqual(['Which']);
    expect(listed(pkg, 'R', { A: 'F' })).toEqual([]);
  });
});

/** mulberry32: a fixed seed gives the same programs in every run. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('P6.9 against trying every combination', () => {
  const next = random(20270101);
  const pick = <T>(from: readonly T[]): T => from[Math.floor(next() * from.length)]!;
  const LEAVES = [...ITEMS, ...UNDECIDED];
  const condition = (depth: number, names: readonly string[]): string => {
    if (depth === 0 || next() < 0.2) return pick([...LEAVES, ...names.map((n) => `"${n}"`)]);
    const kind = next();
    if (kind < 0.25) return `not (${condition(depth - 1, names)})`;
    return `((${condition(depth - 1, names)}) ${kind < 0.63 ? 'and' : 'or'} (${condition(depth - 1, names)}))`;
  };
  const PROGRAMS = 50;
  const EACH = 100;

  it(`misses nothing in ${PROGRAMS * EACH} findings and ${PROGRAMS * 20} recommendations, and no open result is without a name`, () => {
    let open = 0;
    let openRecommendations = 0;
    let extra = 0;
    for (let p = 0; p < PROGRAMS; p += 1) {
      const names: string[] = [];
      let source = '';
      for (let n = 0; n < 6; n += 1) {
        source += `define "N${n}": ${text(condition(2, names))}\n`;
        names.push(`N${n}`);
      }
      for (let n = 0; n < EACH; n += 1) source += finding(`F${n}`, condition(3, names));
      for (let n = 0; n < 20; n += 1) {
        const c = (): string => text(condition(2, names));
        // A list may not hold the same condition twice.
        const two = (): string => [...new Set([c(), c()])].join(', ');
        source += recommendation(`R${n}`, { indicated: `indicated when ${c()}`, requires: `requires ${two()}`, excluded: `excluded when ${two()}` });
      }
      const pkg = program(source, condition(1, []));
      const answers = Object.fromEntries(ITEMS.map((i) => [i, pick(['T', 'F', 'U', 'U'] as const)])) as Record<string, Answer>;
      const values = evaluated(pkg, answers);
      const free = LEAVES.filter((l) => l.startsWith('U') || answers[l] === 'U');
      const nameOf = (l: string): string => (l.startsWith('U') ? l : `Fact ${l}`);

      // Every way to fill in what is open, as plain true and false. Bit k of a way is the value of free[k].
      const results = new Map<string, string[]>();
      for (let way = 0; way < 2 ** free.length; way += 1) {
        const leaf = (l: string): boolean => (free.includes(l) ? ((way >> free.indexOf(l)) & 1) === 1 : answers[l] === 'T');
        const known = new Map<string, boolean>();
        const truth = (e: Expr): boolean =>
          e.form === 'hole' ? leaf(e.hole)
          : e.form === 'ref' ? known.get(e.target)!
          : e.form === 'evidenceValue' ? truth(e.arg)
          : e.form === 'not' ? !truth(e.arg)
          : e.form === 'all' ? e.args.every(truth) : e.args.some(truth);
        const save = (id: string, result: string): void => void results.set(id, [...(results.get(id) ?? []), result]);
        for (const d of pkg.declarations) {
          if (d.kind === 'EvidenceQuery') known.set(d.id, leaf(d.id.replace('Fact ', '')));
          else if (d.kind === 'Predicate') known.set(d.id, truth(d.expr));
          else if (d.kind === 'Finding') save(d.id, String(truth(d.status)));
          else {
            const group = (g: typeof d.prerequisites): readonly Expr[] => (g.kind === 'elements' ? g.elements : []);
            // Stage A section 8, in the order of its rows.
            save(d.id, !(known.get(pkg.applicabilityId)! && truth(d.indication)) ? 'not indicated' : group(d.exclusions).some(truth) ? 'withheld' : group(d.prerequisites).every(truth) ? 'proposed' : 'requirement false');
          }
        }
      }
      for (const [id, byWay] of results) {
        const got = matters(pkg, id, values);
        const needed = free.filter((_, k) => byWay.some((r, way) => r !== byWay[way ^ (1 << k)])).map(nameOf);
        expect({ id, missed: needed.filter((n) => !got.has(n)) }).toEqual({ id, missed: [] });
        // Only open items are ever named, and only an open result names any.
        expect([...got].filter((n) => !free.map(nameOf).includes(n))).toEqual([]);
        extra += got.size - needed.length;
        const d = pkg.declarations.find((x) => x.id === id)!;
        if (d.kind === 'Finding') {
          const e = d.status;
          const isOpen = e.form === 'hole' || (e.form === 'ref' ? values.declarations.get(e.target) : values.conditions.get(e)) === 'Open';
          expect(got.size > 0).toBe(isOpen);
          open += isOpen ? 1 : 0;
        } else if (d.kind === 'Recommendation') {
          const of = (e: Expr): EvaluatedValue => (e.form === 'hole' ? 'Open' : e.form === 'ref' ? values.declarations.get(e.target)! : values.conditions.get(e)!);
          const group = (g: typeof d.prerequisites): EvaluatedValue[] => (g.kind === 'elements' ? g.elements.map(of) : []);
          const [i, p2, x] = [[values.declarations.get(pkg.applicabilityId)!, of(d.indication)], group(d.prerequisites), group(d.exclusions)];
          const unresolved = ![...i, ...p2].includes('False') && !x.includes('True') && [...i, ...p2, ...x].includes('Open');
          if (unresolved) expect(got.size).toBeGreaterThan(0);
          openRecommendations += unresolved ? 1 : 0;
        }
      }
    }
    // The programs must really reach both cases: many open findings, and some extra items (the safer error).
    expect(open).toBeGreaterThan(1000);
    expect(openRecommendations).toBeGreaterThan(100);
    expect(extra).toBeGreaterThan(0);
  });

  it('the evaluator of this test agrees with the engine wherever nothing is undecided', () => {
    const pkg = program(`define "N": ${text('(A or not B) and (C or D)')}\ndefine "M": not "N" or ${text('E')}\n`);
    for (let n = 0; n < 200; n += 1) {
      const answers = Object.fromEntries(ITEMS.map((i) => [i, pick(['T', 'F', 'U'] as const)])) as Record<string, Answer>;
      const engine = run(pkg, answers);
      const mine = evaluated(pkg, answers).declarations;
      for (const id of ['N', 'M']) expect(engine[id].decision.value.replace('Unknown', 'Open')).toBe(mine.get(id));
    }
  });
});
