/**
 * EXPERIMENTAL, NONCLINICAL. P6.10, SPEC R-FIX-5 and T14: an undecided item affects a result only where it matters.
 * The setting is off outside this file and one test each of case/converted.test.ts and execute.test.ts, until P6.8.
 */
import type { PreviewPackage } from '../compile/types';
import { evaluateProgram, executePreviewWithSuppliedQueryResults, STRING_REFS, undecidedOnlyWhereItMatters } from '../execute/execute';
import type { SuppliedEvidence } from '../execute/types';
import { build, fact, HEADER, recommendation, run, VALUE_SET, type Answer } from './text/support';

const ITEMS = ['A', 'B', 'C', 'D', 'E'];
const UNDECIDED = ['U1', 'U2', 'U3'];
const KINDS = `undecided "Which": Conditions explains 'x'\nundecided "Safety": Safety explains 'x'\nundecided "Rule": Evidence explains 'x'\nundecided "How soon": Urgency explains 'x'\n`;
/** A condition in short form: `A` reads the evidence item A, `U1` is the undecided item U1, or with `known` an evidence item in its place. */
const text = (condition: string, known = false): string => condition.replace(/\b([A-E])\b/gu, '"$1 holds"').replace(/\b(U\d)\b/gu, known ? '"$1 holds"' : 'undecided "$1"');
const program = (rest: string, scope = 'true', known = false): PreviewPackage => {
  const items = known ? UNDECIDED.map(fact).join('') : UNDECIDED.map((u) => `undecided "${u}": Boolean explains 'x'\n`).join('');
  const { pkg, errors } = build(`${HEADER}${VALUE_SET}${ITEMS.map(fact).join('')}${items}${KINDS}applicability "Scope": ${text(scope, known)}\n${rest}`);
  expect(errors).toEqual([]);
  return pkg;
};
const finding = (condition: string): PreviewPackage => program(`finding "F": ${text(condition)} label 'x'\n`);
const on = <T>(body: () => T): T => {
  undecidedOnlyWhereItMatters.on = true;
  try {
    return body();
  } finally {
    undecidedOnlyWhereItMatters.on = false;
  }
};
const unknown = { value: 'Unknown', causes: ['Missing'] };

it('the setting is off', () => {
  expect(undecidedOnlyWhereItMatters).toEqual({ on: false });
});

describe('T14 the four rows of R-FIX-5, for a finding', () => {
  it.each<[string, string, Record<string, Answer>, object]>([
    ['nothing matters', 'A and U1', { A: 'F' }, { status: { value: 'False' }, supportingEvidenceIds: ['s1/FactA@1'], undecidedNoEffect: ['U1'] }],
    ['nothing matters, with a true value', 'A or not U1', { A: 'T' }, { status: { value: 'True' }, supportingEvidenceIds: ['s1/FactA@1'], undecidedNoEffect: ['U1'] }],
    ['unknown evidence only', '(A and U1) or B', { A: 'F' }, { status: unknown, candidateEvidenceIds: [], undecidedNoEffect: ['U1'] }],
    ['an undecided item only', 'A and U1', { A: 'T' }, { status: { marker: { holes: ['U1'] } } }],
    ['an undecided item only, beside one that does not matter', '(A and U1) or U2', { A: 'F' }, { status: { marker: { holes: ['U2'] } }, undecidedNoEffect: ['U1'] }],
    ['both', 'A and U1', {}, { status: { marker: { holes: ['U1'], causes: ['Missing'] } } }],
  ])('%s: %s', (_row, condition, answers, expected) => {
    const pkg = finding(condition);
    expect(on(() => run(pkg, answers))['F']).toEqual(expected);
    // Off, every undecided item marks the result, as today.
    expect(run(pkg, answers)['F']).toEqual({ status: { marker: { holes: [...new Set(condition.match(/U\d/gu))] } } });
  });

  it('follows a name, and the named condition has the same rule', () => {
    const pkg = program(`define "Inner": ${text('A and U1')}\nfinding "F": "Inner" or ${text('B')} label 'x'\n`);
    const outputs = on(() => run(pkg, { A: 'F', B: 'T' }));
    expect(outputs['Inner']).toEqual({ decision: { value: 'False' }, supportingEvidenceIds: ['s1/FactA@1'], undecidedNoEffect: ['U1'] });
    expect(outputs['F']).toEqual({ status: { value: 'True' }, supportingEvidenceIds: ['s1/FactB@1'], undecidedNoEffect: ['U1'] });
    expect(on(() => run(pkg, { B: 'F' }))['F']).toEqual({ status: { marker: { holes: ['U1'], causes: ['Missing'] } } });
  });

  it('undecided evidence stays undecided as a whole, and undecided urgency affects only the urgency', () => {
    const pkg = program(`evidence "Open rule": undecided "Rule"\ndefine "R": "Open rule".value\nfinding "F": "R" and ${text('A')} label 'x' urgency undecided "How soon"\n`);
    const outputs = on(() => run(pkg, { A: 'F' }));
    expect(outputs['Open rule']).toEqual({ marker: { holes: ['Rule'] }, stagesRun: [] });
    expect(outputs['F']).toEqual({ status: { value: 'False' }, supportingEvidenceIds: ['s1/FactA@1'], undecidedNoEffect: ['Rule'], urgency: { marker: { holes: ['How soon'] } } });
  });
});

describe('T14 the four rows of R-FIX-5, for a recommendation', () => {
  const clauses = { indicated: `indicated when ${text('A')}`, requires: `requires ${text('B')}`, excluded: `excluded when ${text('C')}` };
  const withU = (clause: keyof typeof clauses, condition: string) => ({ ...clauses, [clause]: clauses[clause].replace(/"\w holds"/u, text(condition)) });
  const safety = { safety: 'safety undecided "Safety"' };
  const notIndicated = { value: 'NotApplicable', reason: 'NOT_INDICATED', qualifications: [] };
  const unresolved = { value: 'Unresolved', reason: 'ELIGIBILITY_UNRESOLVED', qualifications: [] };
  const unsatisfied = { value: 'NotApplicable', reason: 'PREREQUISITE_UNSATISFIED', qualifications: [] };
  const withheld = (...qualifications: string[]) => ({ value: 'Withheld', reason: 'EXCLUSION_ESTABLISHED', qualifications });
  const marker = (holes: string[], ...causes: string[]) => ({ marker: causes.length > 0 ? { holes, causes } : { holes } });
  it.each<[string, Record<string, string>, Record<string, Answer>, object, string[] | undefined]>([
    ['nothing matters: not indicated', withU('requires', 'B and U1'), { A: 'F' }, notIndicated, ['U1']],
    ['nothing matters: not indicated, with undecided safety', { ...clauses, ...safety }, { A: 'F' }, notIndicated, ['Safety']],
    ['nothing matters: withheld', withU('requires', 'B and U1'), { A: 'T', B: 'T', C: 'T' }, withheld(), ['U1']],
    ['nothing matters: withheld, with undecided safety', { ...clauses, ...safety }, { A: 'T', B: 'T', C: 'T' }, withheld(), ['Safety']],
    ['nothing matters: a requirement is false, with undecided safety', { ...clauses, ...safety }, { A: 'T', B: 'F', C: 'F' }, unsatisfied, ['Safety']],
    ['nothing matters: a whole undecided list', { ...clauses, requires: 'requires undecided list "Which"' }, { A: 'F' }, notIndicated, ['Which']],
    ['nothing matters: proposed', withU('requires', 'B or U1'), { A: 'T', B: 'T', C: 'F' }, { value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] }, ['U1']],
    ['unknown evidence only', withU('requires', 'B and (D or U1)'), { A: 'T', D: 'T', C: 'F' }, unresolved, ['U1']],
    // A result that today's table settles while evidence is unknown stays as it is.
    ['unknown evidence only: withheld stays withheld', withU('requires', 'B and U1'), { C: 'T' }, withheld('INDICATION_UNRESOLVED'), ['U1']],
    ['unknown evidence only: an unmet requirement stays unmet', withU('requires', 'B and U1'), { B: 'F' }, unsatisfied, ['U1']],
    ['an undecided item only: the indication', withU('indicated', 'A and U1'), { A: 'T', B: 'T', C: 'F' }, marker(['U1']), undefined],
    ['an undecided item only: the indication, with an exclusion', withU('indicated', 'A and U1'), { A: 'T', B: 'T', C: 'T' }, marker(['U1']), undefined],
    ['an undecided item only: a requirement', withU('requires', 'B and U1'), { A: 'T', B: 'T', C: 'F' }, marker(['U1']), undefined],
    ['an undecided item only: an exclusion, which could withhold what a requirement only stops', withU('excluded', 'C or U1'), { A: 'T', B: 'F', C: 'F' }, marker(['U1']), undefined],
    ['an undecided item only: a whole list', { ...clauses, excluded: 'excluded when undecided list "Which"' }, { A: 'T', B: 'T' }, marker(['Which']), undefined],
    ['an undecided item only: safety', { ...clauses, ...safety }, { A: 'T', B: 'T', C: 'F' }, marker(['Safety']), undefined],
    ['both', withU('requires', 'B and U1'), { B: 'T', C: 'F' }, marker(['U1'], 'Missing'), undefined],
    ['both: undecided safety beside unknown evidence', { ...clauses, ...safety }, { A: 'T', C: 'F' }, marker(['Safety'], 'Missing'), undefined],
    ['both, beside an item that does not matter', { ...withU('requires', 'B and U1'), excluded: `excluded when ${text('C and U2')}` }, { B: 'T', C: 'F' }, marker(['U1'], 'Missing'), ['U2']],
  ])('%s', (_row, parts, answers, disposition, noEffect) => {
    const pkg = program(recommendation('R', parts));
    const r = on(() => run(pkg, answers))['R'];
    expect(r.disposition).toEqual(disposition);
    expect(r.undecidedNoEffect).toEqual(noEffect);
    const today = run(pkg, answers)['R'];
    expect(today.disposition.marker.causes).toBeUndefined();
    expect([today.undecidedNoEffect, [...today.disposition.marker.holes].sort()]).toEqual([undefined, pkg.holes.map((h) => h.id).filter((id) => JSON.stringify(parts).includes(id)).sort()]);
  });

  it('a part that an undecided item does not affect shows its value', () => {
    const r = on(() => run(program(recommendation('R', { ...withU('requires', 'B and U1'), ...safety })), { A: 'T', B: 'F', C: 'F' }))['R'];
    expect(r.prerequisites).toEqual({ decision: { value: 'False' }, supportingEvidenceIds: ['s1/FactB@1'] });
    expect([r.baseEligibility, r.safety, r.unresolvedComponents]).toEqual([{ value: 'False' }, { marker: { holes: ['Safety'] } }, []]);
  });

  it('an exclusion settles the base eligibility beside an undecided indication, both ways', () => {
    const pkg = program(recommendation('R', withU('indicated', 'A and U1')));
    expect(on(() => run(pkg, { A: 'T', B: 'T', C: 'T' }))['R'].baseEligibility).toEqual({ value: 'False' });
    expect(on(() => run(pkg, { A: 'T', B: 'T', C: 'F' }))['R'].baseEligibility).toEqual(marker(['U1']));
  });

  it('names the causes of the unknown evidence that matters, and no other', () => {
    const causes = { A: 'Unavailable', B: 'Conflicting' } as const;
    const answer = (i: string, value?: boolean): [string, SuppliedEvidence] => [`Fact ${i}`, value === undefined ? { status: 'Unresolved', causes: [causes[i as 'A']], candidateEvidenceIds: [] } : { status: 'Known', value, supportingEvidenceIds: [] }];
    const disposition = (parts: Record<string, string>, ...answers: [string, SuppliedEvidence][]) => {
      const r = on(() => executePreviewWithSuppliedQueryResults(program(recommendation('R', parts)), new Map([...ITEMS.map((i) => answer(i, false)), ...answers])));
      if (r.outcome !== 'Executed') throw new Error(r.errors.map((e) => e.message).join());
      return (r.outputs['R'] as unknown as { disposition: object }).disposition;
    };
    // The false requirement C makes the unknown requirement B irrelevant; the unknown indication A still matters.
    const parts = { ...clauses, requires: `requires ${text('B and C')}`, excluded: `excluded when ${text('D or U1')}` };
    expect(disposition(parts, answer('A'), answer('B'))).toEqual(marker(['U1'], 'Unavailable'));
    expect(disposition(parts, answer('A'), answer('B'), answer('C', true))).toEqual(marker(['U1'], 'Conflicting', 'Unavailable'));
  });

  it('the trace never says that undecided safety declares no checks', () => {
    const pkg = program(recommendation('R', { ...clauses, ...safety }));
    const known = (value: boolean) => ({ status: 'Known', value, supportingEvidenceIds: [] }) as const;
    const r = on(() => executePreviewWithSuppliedQueryResults(pkg, new Map(ITEMS.map((i) => [`Fact ${i}`, known(i !== 'A')]))));
    if (r.outcome !== 'Executed') throw new Error(r.errors.map((e) => e.message).join());
    const why = r.trace.find((t) => t.output === 'R.disposition')?.because;
    expect(why).toContain('Safety: authoring hole Safety, which cannot change this result');
    expect(why).not.toContain('NoChecksDeclared');
  });
});

it('R-UND-2: publication stays blocked in every row, with every undecided item listed', () => {
  const pkg = finding('A and U1');
  for (const answer of ['T', 'F', 'U'] as const) {
    const evidence = new Map(ITEMS.map((i) => [`Fact ${i}`, answer === 'U' ? ({ status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] } as const) : ({ status: 'Known', value: answer === 'T', supportingEvidenceIds: [] } as const)]));
    const r = on(() => executePreviewWithSuppliedQueryResults(pkg, evidence));
    if (r.outcome !== 'Executed') throw new Error(r.errors.map((e) => e.message).join());
    expect([r.publication, r.markers]).toEqual(['Blocked', [{ output: 'F.status', holes: ['U1'] }]]);
  }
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

describe('against the same program with an evidence item in the place of each undecided one', () => {
  // The cause that only those evidence items have, so that it shows where the undecided item would.
  const MARK = 'InsufficientEvidence';
  const next = random(20270102);
  const pick = <T>(from: readonly T[]): T => from[Math.floor(next() * from.length)]!;
  const condition = (depth: number, names: readonly string[]): string => {
    if (depth === 0 || next() < 0.2) return pick([...ITEMS, ...UNDECIDED, ...names.map((n) => `"${n}"`)]);
    const kind = next();
    if (kind < 0.25) return `not (${condition(depth - 1, names)})`;
    return `((${condition(depth - 1, names)}) ${kind < 0.63 ? 'and' : 'or'} (${condition(depth - 1, names)}))`;
  };

  it('every result is settled, unknown or undecided exactly where that program says, in 2,700 findings and 1,000 recommendations', () => {
    const seen: Record<string, number> = {};
    for (let p = 0; p < 50; p += 1) {
      const names: string[] = [];
      let source = '';
      for (let n = 0; n < 4; n += 1) {
        source += `define "N${n}": ${condition(2, names)}\nfinding "Of N${n}": "N${n}" label 'x'\n`;
        names.push(`N${n}`);
      }
      for (let n = 0; n < 50; n += 1) source += `finding "F${n}": ${condition(3, names)} label 'x'\n`;
      for (let n = 0; n < 20; n += 1) {
        // Half are short, so that enough of them are settled or wait for evidence only.
        const c = (from: readonly string[]): string => (n < 10 ? pick(from) + (next() < 0.2 ? ` or ${pick(UNDECIDED)}` : '') : condition(2, names));
        const two = (from: readonly string[]): string => [...new Set([c(from), c(from)])].join(', ');
        source += recommendation(`R${n}`, { indicated: `indicated when ${c(['A', 'B'])}`, requires: `requires ${two(['A', 'B'])}`, excluded: `excluded when ${two(['C', 'D'])}` });
      }
      const scope = p % 2 === 0 || p % 5 === 1 ? 'true' : condition(1, []);
      const pkg = program(text(source), scope);
      const other = program(text(source, true), scope, true);
      const answers: Record<string, Answer> = p % 5 === 1 ? { A: 'T', B: 'T', C: 'F', D: 'F' } : Object.fromEntries(ITEMS.map((i) => [i, pick(['T', 'F', 'U', 'U'] as const)]));
      const evidence = (items: readonly string[]) =>
        new Map(items.map((i) => {
          const answer = answers[i] ?? 'U';
          return [`Fact ${i}`, answer === 'U' ? { status: 'Unresolved', causes: [i.startsWith('U') ? MARK : 'Missing'], candidateEvidenceIds: [] } : { status: 'Known', value: answer === 'T', supportingEvidenceIds: [`s1/${i}@1`] }];
        })) as never;
      const got = on(() => evaluateProgram(pkg, evidence(ITEMS), STRING_REFS, 'supplied')).outputs as Record<string, any>;
      const want = evaluateProgram(other, evidence([...ITEMS, ...UNDECIDED]), STRING_REFS, 'supplied').outputs as Record<string, any>;
      for (const d of pkg.declarations) {
        if (d.kind === 'EvidenceQuery') continue;
        const [g, w] = [got[d.id], want[d.id]];
        const named = new Set<string>([...((g.status ?? g.decision ?? g.disposition ?? g).marker?.holes ?? g.marker?.holes ?? []), ...(g.undecidedNoEffect ?? [])]);
        // Named or listed as without effect, and never both or neither.
        const below = pkg.markers.find((m) => m.output === (d.kind === 'Finding' ? `${d.id}.status` : d.kind === 'Recommendation' ? `${d.id}.disposition` : d.id))?.holes ?? [];
        expect([...named].sort()).toEqual([...below].sort());
        if (d.kind === 'Recommendation') {
          const marked = 'marker' in g.disposition;
          const open = [w.indication, w.prerequisites, w.exclusions].some((c) => c.decision.causes?.includes(MARK));
          // Not undecided: the result is the other program's. Undecided: an undecided item really is open in a part.
          if (!marked) expect(g.disposition).toEqual(w.disposition);
          else expect(open).toBe(true);
          if (marked) expect(w.disposition.reason).not.toBe('NOT_INDICATED');
          // Where that program is not resolved because of an undecided item, the result is undecided.
          if (w.disposition.value === 'Unresolved' && w.baseEligibility.causes.includes(MARK)) expect(marked).toBe(true);
          if (w.disposition.value === 'Proposed') expect(marked).toBe(false);
          seen[marked ? 'R undecided' : `R ${g.disposition.value}`] = (seen[marked ? 'R undecided' : `R ${g.disposition.value}`] ?? 0) + 1;
          continue;
        }
        const { undecidedNoEffect: _listed, ...result } = g;
        const value = w.status ?? w.decision;
        const causes = (value.causes ?? []).filter((c: string) => c !== MARK);
        // `matters` names them for a finding, and the evaluation itself for a condition: the same ones.
        if (d.kind === 'Predicate' && d.id.startsWith('N')) expect(got[`Of ${d.id}`].status).toEqual(g.marker === undefined ? g.decision : { marker: g.marker });
        const undecided = (value.causes ?? []).includes(MARK);
        if (!undecided) expect(result).toEqual(w);
        else {
          const { holes, ...rest } = (g.status ?? g).marker;
          expect([holes.length > 0, rest]).toEqual([true, causes.length > 0 ? { causes } : {}]);
        }
        const row = `${undecided ? (causes.length > 0 ? 'both' : 'undecided') : value.value}`;
        seen[row] = (seen[row] ?? 0) + 1;
      }
    }
    // Every row is reached often.
    for (const row of ['True', 'False', 'Unknown', 'undecided', 'both', 'R undecided', 'R NotApplicable', 'R Withheld', 'R Unresolved', 'R Proposed']) expect([row, (seen[row] ?? 0) > 10]).toEqual([row, true]);
  });
});
