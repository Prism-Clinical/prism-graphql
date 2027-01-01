/**
 * EXPERIMENTAL, NONCLINICAL. Normal-mode Recommendation integration (provider-assessment-loop R4).
 *
 * Expected Recommendation results are written from accepted R1 (artifacts/R1.md §3 output and trace,
 * §6.3 P01–P13, §6.6 X01/X02, §6.7 O01/O02) before the implementation ran, on LABELLED TEST COPIES of
 * the existing synthetic programs (accepted program files and fixtures are not changed). Schematic,
 * not clinically validated; a Proposed disposition is never approval, an order or an action taken.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  compileText as compile,
  compileTextPreview as compilePreview,
  experimentalExecutePreviewWithSuppliedQueryResults as previewSupplied,
  experimentalExecuteWithSuppliedQueryResults as executeSupplied,
  RawExecutionConfigurationError,
  RawPreviewConfigurationError,
  type CompiledPackage,
  type JsonValue,
  type NodeRef,
  type PreviewPackage,
  type RawExecutionResult,
  type SuppliedEvidence,
} from '../index';
// The engine's own functions, which are no longer part of the public API (card P5.8).
import { executeRawTyped as executeRaw } from './support/typed-records';
import { caseScenario, scenarioInput } from './support/scenario';
import { after, demo, demoParts, location, gerd, rDemo, uti, writtenDemo, type Clauses, type Demo } from './support/programs';
import { CTX, evidence, rev, snap, source as text, type J, type Rule } from './support/s6-records';
import { executeTyped, previewTyped } from './support/typed-records';

const ROOT = join(__dirname, '../..');
const PA = join(ROOT, '../../docs/superpowers/records/pathway-language/provider-assessment-loop');
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const json = <T>(v: T): T => JSON.parse(JSON.stringify(v));
type Src = { [k: string]: any };

// ---------- R1 §6.3 programs (labelled test copies)

// P5.6: the programs are text. `S` is the GERD program with `r.demo` after it; an edit changes the clauses of `r.demo` (and the whole).
const TEXT = 'Synthetic education action: NOT clinical advice';
const SRC_X = `  citation "src.x" file 'synthetic.txt' sha256 '${'a'.repeat(64)}' lines 1 to 1 quote line 1 'synthetic'`;
type Edit = (r: Clauses, d: Demo) => void;
/** A recommendation as it is written: its first line, then its clauses. */
/** The position just after `lead`: where the expression of a clause starts. */
const past = (src: string, lead: string) => `x.ppl:${after(src, lead)}`;
const recText = (r: Clauses): string => Object.entries(r).flatMap(([k, c]) => (c === null ? [] : [k === 'head' ? c : `  ${c}`])).join('\n');
const G = gerd;
const H = uti;
const S = (edit?: Edit): string => demo(edit);
const S_X = (edit: Edit = () => {}) => S((r, d) => { r['indicated'] = 'indicated when true'; r['excluded'] = 'excluded when "p.demo"'; edit(r, d); });
const S_P = () => S((r) => { r['indicated'] = 'indicated when true'; r['requires'] = 'requires "p.demo"'; });
const S_H = (): string => `${H().trimEnd()}\n\n${recText(rDemo())}\n`;
/** A second recommendation with another name, text and a citation, and the same expressions. */
const withSecond: Edit = (_r, d) => {
  d.definitions.push(SRC_X);
  d.recommendations.push({ ...rDemo(), head: 'recommendation "r.demo2"', action: "action education 'Second synthetic education action'", cites: 'cites "src.x"' });
};

function normal(src: string): CompiledPackage {
  const c = compile(src, 'x.ppl');
  if (c.outcome !== 'Compiled') throw new Error(JSON.stringify(c.diagnostics));
  return c.package;
}
const SCENARIOS = ['affirmed', 'conflicting', 'corrected', 'denied', 'missing', 'other-encounter', 'other-episode', 'patient-report', 'retracted'];
const scenario = (name: string) => scenarioInput(caseScenario(join(ROOT, `try/gerd/scenarios/${name}.pplcase`))).input;
const raw = (src: string, name: string) => executeTyped(normal(src), scenario(name));

// ---------- expected-value notation (R1 IDs `s1/r1@1`)

/** `s1/r1@1` as the structured NodeRef the raw path keeps. */
const n = (label: string): NodeRef => {
  const m = /^([^/]+)\/([^@]+)@(.+)$/.exec(label)!;
  return { revision: { source: m[1]!, localId: m[2]!, revision: m[3]! } };
};
type V = 'T' | 'F' | string; // 'U:Missing'
const dv = (v: V) => (v === 'T' ? { value: 'True' } : v === 'F' ? { value: 'False' } : { value: 'Unknown', causes: v.slice(2).split(',') });
/** A component in the R1 §3 shape; `ids` are R1 labels mapped by `ref` (NodeRef or fixture string). */
const comp = <R>(v: V, ids: string[], ref: (s: string) => R) =>
  v.startsWith('U') ? { decision: dv(v), candidateEvidenceIds: ids.map(ref) } : { decision: dv(v), supportingEvidenceIds: ids.map(ref) };
const FIXED = {
  selection: 'NotInChoice',
  safety: { policy: 'nonclinical-no-safety-checks@0', status: 'NoChecksDeclared' },
  reviewRequirement: 'Clinician',
  finalization: 'NotSupported',
};
const PKG_G = 'trial.gerd.synthetic-assessment';
const PKG_H = 'trial.uti.synthetic-symptom-absence';

interface Row {
  i: [V, string[]];
  p: [V, string[]];
  x: [V, string[]];
  base: V;
  disposition: [string, string, string[]];
  unresolved: string[];
}
/** The full R1 §3 output for r.demo with an `all()` applicability (True, empty support), so A is True and I_local = I. */
const expected = <R>(pkg: string, row: Row, ref: (s: string) => R, id = 'r.demo', text = TEXT, cites: string[] = []) => ({
  identity: { package: pkg, recommendation: id },
  action: { kind: 'Education', text, cites },
  applicability: comp('T', [], ref),
  indicationLocal: comp(row.i[0], row.i[1], ref),
  indication: comp(row.i[0], row.i[1], ref),
  prerequisites: comp(row.p[0], row.p[1], ref),
  exclusions: comp(row.x[0], row.x[1], ref),
  baseEligibility: dv(row.base),
  unresolvedComponents: row.unresolved,
  ...FIXED,
  disposition: { value: row.disposition[0], reason: row.disposition[1], qualifications: row.disposition[2] },
});

// R1 §6.3 table, transcribed. P = all() and X = any() over [] are True/False with empty support.
const PROPOSED: Row['disposition'] = ['Proposed', 'ELIGIBLE', []];
const NOT_INDICATED: Row['disposition'] = ['NotApplicable', 'NOT_INDICATED', []];
const UNRESOLVED: Row['disposition'] = ['Unresolved', 'ELIGIBILITY_UNRESOLVED', []];
const P_CASES: [string, () => string, string, string, Row][] = [
  ['P01', S, 'affirmed', PKG_G, { i: ['T', ['s1/r1@1']], p: ['T', []], x: ['F', []], base: 'T', disposition: PROPOSED, unresolved: [] }],
  ['P02', S, 'denied', PKG_G, { i: ['F', ['s1/r2@1']], p: ['T', []], x: ['F', []], base: 'F', disposition: NOT_INDICATED, unresolved: [] }],
  ['P03', S, 'missing', PKG_G, { i: ['U:Missing', []], p: ['T', []], x: ['F', []], base: 'U:Missing', disposition: UNRESOLVED, unresolved: ['indication'] }],
  ['P04', S, 'conflicting', PKG_G, { i: ['U:Conflicting', ['s1/r1@1', 's2/r2@1']], p: ['T', []], x: ['F', []], base: 'U:Conflicting', disposition: UNRESOLVED, unresolved: ['indication'] }],
  ['P05', S, 'other-encounter', PKG_G, { i: ['U:Inadmissible', ['s1/r1@1']], p: ['T', []], x: ['F', []], base: 'U:Inadmissible', disposition: UNRESOLVED, unresolved: ['indication'] }],
  ['P06', S_X, 'affirmed', PKG_G, { i: ['T', []], p: ['T', []], x: ['T', ['s1/r1@1']], base: 'F', disposition: ['Withheld', 'EXCLUSION_ESTABLISHED', []], unresolved: [] }],
  ['P07', S_X, 'denied', PKG_G, { i: ['T', []], p: ['T', []], x: ['F', ['s1/r2@1']], base: 'T', disposition: PROPOSED, unresolved: [] }],
  ['P08', S_X, 'missing', PKG_G, { i: ['T', []], p: ['T', []], x: ['U:Missing', []], base: 'U:Missing', disposition: UNRESOLVED, unresolved: ['exclusions'] }],
  ['P09', S_P, 'denied', PKG_G, { i: ['T', []], p: ['F', ['s1/r2@1']], x: ['F', []], base: 'F', disposition: ['NotApplicable', 'PREREQUISITE_UNSATISFIED', []], unresolved: [] }],
  ['P10', S_H, 'affirmed', PKG_H, { i: ['F', ['s1/r1@1']], p: ['T', []], x: ['F', []], base: 'F', disposition: NOT_INDICATED, unresolved: [] }],
  ['P11', S_H, 'denied', PKG_H, { i: ['T', ['s1/r2@1']], p: ['T', []], x: ['F', []], base: 'T', disposition: PROPOSED, unresolved: [] }],
];
/** R1 §6.3 `f.demo` controls, by scenario, for the GERD program. */
const F_DEMO: { [s: string]: V } = { affirmed: 'T', denied: 'F', missing: 'U:Missing', conflicting: 'U:Conflicting', 'other-encounter': 'U:Inadmissible' };

describe('R1-P01..P11 from raw records (raw records → query evidence → components → reducer)', () => {
  test.each(P_CASES)('R1-%s', (_c, src, sc, pkg, row) => {
    const r = raw(src(), sc);
    expect(r.outcome).toBe('Executed');
    expect(json(r.outputs['r.demo'])).toStrictEqual(json(expected(pkg, row, n)));
    if (pkg === PKG_G) expect(json((r.outputs['f.demo'] as { status: unknown }).status)).toStrictEqual(dv(F_DEMO[sc]!));
  });
});

/** The Evidence<Boolean> each scenario's q.demo yields, as fixture strings (R1 §6.3 IDs). */
const SUPPLIED: { [s: string]: SuppliedEvidence } = {
  affirmed: { status: 'Known', value: true, supportingEvidenceIds: ['s1/r1@1'] },
  denied: { status: 'Known', value: false, supportingEvidenceIds: ['s1/r2@1'] },
  missing: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] },
  conflicting: { status: 'Unresolved', causes: ['Conflicting'], candidateEvidenceIds: ['s1/r1@1', 's2/r2@1'] },
  'other-encounter': { status: 'Unresolved', causes: ['Inadmissible'], candidateEvidenceIds: ['s1/r1@1'] },
};
/** UTI's criteria are inverted (A1): affirmed refutes, denied establishes, with the same records. */
const SUPPLIED_H: { [s: string]: SuppliedEvidence } = {
  affirmed: { status: 'Known', value: false, supportingEvidenceIds: ['s1/r1@1'] },
  denied: { status: 'Known', value: true, supportingEvidenceIds: ['s1/r2@1'] },
};
const supplied = (src: string, sc: string, table = SUPPLIED) => executeSupplied(normal(src), new Map([['q.demo', table[sc]!]]));

describe('R1-P01..P11 with supplied query results (fixture-ID strings)', () => {
  test.each(P_CASES)('R1-%s', (_c, src, sc, pkg, row) => {
    const r = supplied(src(), sc, pkg === PKG_H ? SUPPLIED_H : SUPPLIED);
    if (r.outcome !== 'Executed') throw new Error(JSON.stringify(r));
    expect(json(r.outputs['r.demo'])).toStrictEqual(json(expected(pkg, row, (s) => s)));
  });
});

describe('identity, action and the five trace entries (R1 §3)', () => {
  test('P01 trace: authored source pointers, the applicability binding, the disposition row; safety not attributed to eligibility', () => {
    const R = location(S(), 'recommendation "r.demo"');
    const r = raw(S(), 'affirmed');
    const t = r.trace.filter((e) => e.output.startsWith('r.demo.'));
    expect(t.map(({ output, source, result }) => ({ output, source, result }))).toStrictEqual([
      { output: 'r.demo.indication', source: `${R}/indication`, result: 'True' },
      { output: 'r.demo.prerequisites', source: `${R}/prerequisites`, result: 'True' },
      { output: 'r.demo.exclusions', source: `${R}/exclusions`, result: 'False' },
      { output: 'r.demo.baseEligibility', source: R, result: 'True' },
      { output: 'r.demo.disposition', source: R, result: 'Proposed / ELIGIBLE' },
    ]);
    const [ind, pre, exc, base, disp] = t;
    // The authored indication step, then the compiler-bound applicability read.
    expect(ind!.steps.map((s) => [s.source, s.form, s.uses])).toStrictEqual([[past(S(), 'indicated when '), 'ref', ['p.demo']], [`${R}/indication`, 'ref', ['applicability']]]);
    expect(ind!.because).toMatch(/all\(applicability, indication\)/);
    expect(ind!.steps[1]!.because).toMatch(/bound by the compiler/);
    expect(pre!.because).toMatch(/intentionally empty prerequisite group is True/);
    expect(exc!.because).toMatch(/intentionally empty exclusion group is False/);
    expect(base!.because).toMatch(/all\(I, P, not X\)/);
    expect(base!.because).toMatch(/Safety is not part of base eligibility/);
    expect(disp!.because).toMatch(/row 9/);
    expect(disp!.because).toMatch(/NoChecksDeclared\); no safety assessment ran/);
    expect(disp!.because).toMatch(/not approved, ordered, delivered/);
  });

  test.each([
    ['P02', S, 'denied', 'NotApplicable / NOT_INDICATED', /row 1/],
    ['P06', S_X, 'affirmed', 'Withheld / EXCLUSION_ESTABLISHED', /row 2/],
    ['P09', S_P, 'denied', 'NotApplicable / PREREQUISITE_UNSATISFIED', /row 3/],
    ['P03', S, 'missing', 'Unresolved / ELIGIBILITY_UNRESOLVED', /row 4/],
  ] as const)('%s disposition trace names its row', (_c, src, sc, result, row) => {
    const d = raw(src(), sc).trace.find((e) => e.output === 'r.demo.disposition')!;
    expect(d.result).toBe(result);
    expect(d.because).toMatch(row);
  });

  test('group elements are traced at their authored pointers (S_X exclusion, S_P prerequisite)', () => {
    const x = raw(S_X(), 'affirmed').trace.find((e) => e.output === 'r.demo.exclusions')!;
    expect(x.steps.map((s) => s.source)).toStrictEqual([past(S_X(), 'excluded when ')]);
    expect(x.because).toMatch(/X = any\(1 element\) = True/);
    const p = raw(S_P(), 'denied').trace.find((e) => e.output === 'r.demo.prerequisites')!;
    expect(p.steps.map((s) => s.source)).toStrictEqual([past(S_P(), 'requires ')]);
  });

  test('a Recommendation adds no Finding attributes and is never a Finding output', () => {
    const r = raw(S(), 'affirmed');
    expect(Object.keys(r.findingAttributes)).toStrictEqual(['f.demo']);
    expect(r.outputs['r.demo']).not.toHaveProperty('status');
  });
});

describe('Stage A §8 values beyond the program table (labelled test copies)', () => {
  test('C12 shape: an established exclusion with an Unknown indication → Withheld + INDICATION_UNRESOLVED', () => {
    // indication reads p.demo (missing → Unknown); exclusion is the constant all() = True.
    const r = raw(S((x) => { x['excluded'] = 'excluded when true'; }), 'missing');
    expect(json((r.outputs['r.demo'] as { disposition: unknown }).disposition)).toStrictEqual({ value: 'Withheld', reason: 'EXCLUSION_ESTABLISHED', qualifications: ['INDICATION_UNRESOLVED'] });
    expect(r.trace.find((e) => e.output === 'r.demo.disposition')!.result).toBe('Withheld / EXCLUSION_ESTABLISHED [INDICATION_UNRESOLVED]');
  });
  test('C11 shape: an exclusion established under a False indication stays visible under NOT_INDICATED', () => {
    const r = raw(S((x) => { x['excluded'] = 'excluded when true'; }), 'denied');
    const o = json(r.outputs['r.demo']) as Src;
    expect(o['disposition']).toStrictEqual({ value: 'NotApplicable', reason: 'NOT_INDICATED', qualifications: [] });
    expect(o['exclusions']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [] });
  });
  test('Unknown prerequisite stays Unknown (C08 shape)', () => {
    const r = raw(S_P(), 'missing');
    const o = json(r.outputs['r.demo']) as Src;
    expect(o['prerequisites']).toStrictEqual({ decision: { value: 'Unknown', causes: ['Missing'] }, candidateEvidenceIds: [] });
    expect(o['disposition']['reason']).toBe('ELIGIBILITY_UNRESOLVED');
    expect(o['unresolvedComponents']).toStrictEqual(['prerequisites']);
  });
});

describe('R1-P12 / P13: existing outputs unchanged; same mechanism', () => {
  const keep = (r: RawExecutionResult) => ({
    outputs: Object.fromEntries(Object.entries(json(r.outputs)).filter(([k]) => k !== 'r.demo')),
    trace: json(r.trace).filter((t) => !t.output.startsWith('r.demo.')),
    findingAttributes: json(r.findingAttributes),
    query: json((r as { queryEvidence?: unknown }).queryEvidence ?? null),
  });
  test.each(SCENARIOS)('P12 GERD %s: applicability, q.demo, p.demo, f.demo and their trace identical with and without r.demo', (sc) => {
    expect(keep(raw(S(), sc))).toStrictEqual(keep(raw(G(), sc)));
  });
  test.each(SCENARIOS)('P12 UTI %s: identical with and without r.demo', (sc) => {
    expect(keep(raw(S_H(), sc))).toStrictEqual(keep(raw(H(), sc)));
  });
  test.each(Object.keys(SUPPLIED))('P12 supplied %s: identical with and without r.demo', (sc) => {
    const a = supplied(S(), sc) as unknown as RawExecutionResult;
    const b = supplied(G(), sc) as unknown as RawExecutionResult;
    expect({ ...keep(a), query: null }).toStrictEqual({ ...keep(b), query: null });
  });
  test('P13: r.demo byte-identical in S and S_H; the opposite dispositions come from each program’s criteria', () => {
    const written = (t: string) => t.slice(t.indexOf('recommendation "r.demo"'));
    expect(written(S())).toBe(written(S_H()));
    expect(written(S())).toBe(`${recText(rDemo())}\n`);
  });
  test.each(SCENARIOS)('P13 %s: a second Recommendation with other id, text and cites, same expressions, has the same disposition and components', (sc) => {
    const src = S(withSecond);
    const r = json(raw(src, sc).outputs) as Src;
    const strip = (o: Src) => { const { identity: _i, action: _a, ...rest } = o; return rest; };
    expect(strip(r['r.demo2'])).toStrictEqual(strip(r['r.demo']));
    expect(r['r.demo2'].identity).toStrictEqual({ package: PKG_G, recommendation: 'r.demo2' });
    expect(r['r.demo2'].action).toStrictEqual({ kind: 'Education', text: 'Second synthetic education action', cites: ['src.x'] });
  });
});

describe('R1-X01 / X02 change isolation (predicted, then verified)', () => {
  test.each(SCENARIOS)('X01 %s: text + citation edit changes only r.demo.action', (sc) => {
    // P5.6: both programs have the citation, so that no line moves; only the second one uses it.
    const before = raw(S((_r, d) => { d.definitions.push(SRC_X); }), sc);
    const after = raw(S((r, d) => { r['action'] = "action education 'Edited synthetic text'"; r['cites'] = 'cites "src.x"'; d.definitions.push(SRC_X); }), sc);
    const b = json(before) as Src;
    const a = json(after) as Src;
    // Predicted change: the action only.
    expect(a['outputs']['r.demo'].action).toStrictEqual({ kind: 'Education', text: 'Edited synthetic text', cites: ['src.x'] });
    a['outputs']['r.demo'].action = b['outputs']['r.demo'].action;
    // Predicted identical: identity, components, disposition, every other output and every trace entry.
    expect(a).toStrictEqual(b);
  });
  test('X02 affirmed: S_X exclusions [p.demo] → [] makes X False (empty support) and Withheld → Proposed', () => {
    const b = json(raw(S_X(), 'affirmed')) as Src;
    const a = json(raw(S_X((r) => { r['excluded'] = 'excluded when none'; }), 'affirmed')) as Src;
    expect(b['outputs']['r.demo'].disposition.value).toBe('Withheld');
    expect(a['outputs']['r.demo'].exclusions).toStrictEqual({ decision: { value: 'False' }, supportingEvidenceIds: [] });
    expect(a['outputs']['r.demo'].disposition).toStrictEqual({ value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] });
    // Identical: identity, action text, p.demo, f.demo, applicability, q.demo.
    for (const k of ['identity', 'action']) expect(a['outputs']['r.demo'][k]).toStrictEqual(b['outputs']['r.demo'][k]);
    for (const k of ['applicability', 'q.demo', 'p.demo', 'f.demo']) expect(a['outputs'][k]).toStrictEqual(b['outputs'][k]);
  });
});

describe('R1-O01 / O02 declaration-order invariance', () => {
  const twoRecs = () => S(withSecond);
  /** The statements the other way round (the two recommendations swapped, and before what they read), and the clauses inside each recommendation the other way round. */
  const permuted = () => {
    const d = demoParts(withSecond);
    const turned = [...d.recommendations].reverse().map(({ head, ...clauses }) => recText({ head: head!, ...Object.fromEntries(Object.entries(clauses).reverse()) }));
    return writtenDemo({ ...d, statements: [...turned, ...[...d.statements].reverse()], recommendations: [] });
  };
  /** A trace position as the line it points into (and how far into it), which is the same in both orders. */
  const byLine = (src: string) => {
    const lines = src.split('\n');
    return (at: string) =>
      at.replace(/^x\.ppl:(\d+):(\d+)/, (_m, l, c) => {
        const line = lines[Number(l) - 1]!;
        return `${line.trim()}+${Number(c) - 1 - (line.length - line.trimStart().length)}`;
      });
  };
  test.each(SCENARIOS)('O01 %s: identical outputs; trace identical with sources mapped one-to-one', (sc) => {
    const a = raw(twoRecs(), sc);
    const src = permuted();
    const b = raw(src, sc);
    expect(json(b.outputs)).toStrictEqual(json(a.outputs));
    const norm = (t: RawExecutionResult['trace'], m: (s: string) => string) => json(t).map((e) => ({ ...e, source: m(e.source), steps: e.steps.map((s) => ({ ...s, source: m(s.source) })) }));
    const key = (e: { output: string }) => e.output;
    const sorted = <T extends { output: string }>(t: T[]) => [...t].sort((x, y) => (key(x) < key(y) ? -1 : key(x) > key(y) ? 1 : 0));
    expect(sorted(norm(b.trace, byLine(src)))).toStrictEqual(sorted(norm(a.trace, byLine(twoRecs()))));
  });
  test('O02: permuting exclusion operands gives the same X (value, causes, IDs)', () => {
    const one = S_X((r) => { r['excluded'] = 'excluded when "p.demo", true'; });
    const two = S_X((r) => { r['excluded'] = 'excluded when true, "p.demo"'; });
    for (const sc of SCENARIOS) {
      expect(json((raw(two, sc).outputs['r.demo'] as Src)['exclusions'])).toStrictEqual(json((raw(one, sc).outputs['r.demo'] as Src)['exclusions']));
    }
  });
});

// ---------- multi-query programs (test builders from the existing raw multi-query suite)

const contract = (o: { sources?: string[]; kinds?: string[] } = {}): Rule => ({
  ...(o.sources ? { sources: o.sources.map((x) => `'${x}'`).join(', ') } : {}),
  ...(o.kinds ? { kinds: o.kinds.map((x) => `'${x}'`).join(', ') } : {}),
});
// Each has its own action text: two recommendations with one action, word for word, are refused in text (DUPLICATE_ACTION).
const rec = (id: string, over: Clauses): string => recText({ ...rDemo(), head: `recommendation "${id}"`, action: `action education 'Synthetic education action of ${id}: NOT clinical advice'`, indicated: 'indicated when true', ...over });
/** qa, qb; pa/pb read them; Finding f = pb, which does not read the applicability. */
const multi = (o: { a?: Rule; b?: Rule; applicability?: string; recs?: string[] } = {}): string =>
  text({
    library: 'test.r4.multi',
    applicability: `applicability "scope": ${o.applicability ?? 'true'}`,
    statements: [
      evidence('qa', o.a ?? contract()),
      evidence('qb', o.b ?? contract()),
      'define "pa": "qa".value',
      'define "pb": "qb".value',
      `finding "f": "pb"\n  label 'Schematic finding independent of the applicability (nonclinical)'`,
      ...(o.recs ?? []),
    ],
  });
const runMulti = (src: string, revisions: J[]) => executeTyped(normal(src), { ...CTX, revisions: revisions as JsonValue[], retractions: [], snapshot: snap() });
const node = (localId: string, revision = '1', source = 's1'): NodeRef => ({ revision: { source, localId, revision } });
const S1_ONLY = contract({ sources: ['s1'] });
const S2_ONLY = contract({ sources: ['s2'] });

describe('normal multi-query raw execution', () => {
  test('two Recommendations reading different queries each get their own evidence', () => {
    const src = multi({ a: S1_ONLY, b: S2_ONLY, recs: [rec('r.a', { indicated: 'indicated when "pa"' }), rec('r.b', { excluded: 'excluded when "pb"' })] });
    // s1 affirms (qa True), s2 denies (qb False).
    const r = runMulti(src, [rev('r1'), rev('r2', { assertion: 'Denied' }, 's2')]);
    expect(r.scope).toBe('multi-query-program-from-raw-records');
    const a = json(r.outputs['r.a']) as Src;
    const b = json(r.outputs['r.b']) as Src;
    expect(a['indication']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [node('r1')] });
    expect(a['disposition']).toStrictEqual({ value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] });
    expect(b['exclusions']).toStrictEqual({ decision: { value: 'False' }, supportingEvidenceIds: [node('r2', '1', 's2')] });
    expect(b['indication']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [] });
    expect(b['disposition']).toStrictEqual({ value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] });
    expect(a['identity']).toStrictEqual({ package: 'test.r4.multi', recommendation: 'r.a' });
  });

  test('automatic applicability binding: Unknown applicability makes I Unknown; the independent Finding is unchanged', () => {
    const recs = [rec('r.a', { indicated: 'indicated when "pb"' })];
    const records = [rev('r2', { assertion: 'Affirmed' }, 's2')]; // qa: nothing in s1 → Missing; qb: s2 affirms → True
    const withRec = runMulti(multi({ a: S1_ONLY, b: S2_ONLY, applicability: '"pa"', recs }), records);
    const without = runMulti(multi({ a: S1_ONLY, b: S2_ONLY, applicability: '"pa"' }), records);
    const o = json(withRec.outputs['r.a']) as Src;
    expect(o['applicability']).toStrictEqual({ decision: { value: 'Unknown', causes: ['Missing'] }, candidateEvidenceIds: [] });
    expect(o['indicationLocal']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [node('r2', '1', 's2')] });
    expect(o['indication']).toStrictEqual({ decision: { value: 'Unknown', causes: ['Missing'] }, candidateEvidenceIds: [] });
    expect(o['disposition']).toStrictEqual({ value: 'Unresolved', reason: 'ELIGIBILITY_UNRESOLVED', qualifications: [] });
    expect(o['unresolvedComponents']).toStrictEqual(['indication']);
    expect(json(withRec.outputs['f'])).toStrictEqual({ status: { value: 'True' }, supportingEvidenceIds: [node('r2', '1', 's2')] });
    expect(json(withRec.outputs['f'])).toStrictEqual(json(without.outputs['f']));
    expect(json(withRec.outputs['scope'])).toStrictEqual(json(without.outputs['scope']));
  });

  test('False applicability decides NOT_INDICATED with its support, though the local indication is True', () => {
    const r = runMulti(multi({ a: S1_ONLY, b: S2_ONLY, applicability: '"pa"', recs: [rec('r.a', { indicated: 'indicated when "pb"' })] }), [rev('r1', { assertion: 'Denied' }), rev('r2', {}, 's2')]);
    const o = json(r.outputs['r.a']) as Src;
    expect(o['indication']).toStrictEqual({ decision: { value: 'False' }, supportingEvidenceIds: [node('r1')] });
    expect(o['disposition']['reason']).toBe('NOT_INDICATED');
  });

  test('distinct NodeRefs with colliding labels survive into the Recommendation', () => {
    // s1 `a@1` rev 1 and s1 `a` rev `1@1` both display as s1/a@1@1; qb admits both kinds.
    const src = multi({ b: contract({ kinds: ['ClinicianDocumented', 'PatientReport'] }), recs: [rec('r.b', { indicated: 'indicated when "pb"' })] });
    const r = runMulti(src, [rev('a@1'), rev('a', { revision: '1@1', assertionKind: 'PatientReport' })]);
    const ids = (json(r.outputs['r.b']) as Src)['indication']['supportingEvidenceIds'];
    expect(ids).toStrictEqual([node('a', '1@1'), node('a@1')]);
  });

  test('variant digests survive into the Recommendation (conflicting payload variants)', () => {
    const src = multi({ a: S1_ONLY, recs: [rec('r.a', { excluded: 'excluded when "pa"' })] });
    const r = runMulti(src, [rev('r11'), rev('r11', { assertion: 'Denied', provenance: { acquisition: 'a1', sourceRecordRef: 's1:r11' } })]);
    const qa = (r as Extract<RawExecutionResult, { scope: 'multi-query-program-from-raw-records' }>).queryEvidenceResults.find((x) => x.query === 'qa')!.evidence;
    if (qa.status !== 'Unresolved') throw new Error('expected Unresolved');
    const x = (json(r.outputs['r.a']) as Src)['exclusions'];
    expect(x).toStrictEqual({ decision: { value: 'Unknown', causes: ['Conflicting'] }, candidateEvidenceIds: json(qa.candidateEvidenceIds) });
    expect(x['candidateEvidenceIds']).toHaveLength(2);
    expect(x['candidateEvidenceIds'].every((c: NodeRef) => /^[0-9a-f]{64}$/.test(c.digest ?? ''))).toBe(true);
  });
});

describe('boundaries kept', () => {
  test('a complete Recommendation in a PreviewPackage now evaluates as in normal mode (R5; was refused in R4)', () => {
    const p = compilePreview(S(), 'x.ppl');
    if (p.outcome !== 'PreviewPackage') throw new Error('preview');
    const r = previewSupplied(p.package as PreviewPackage, new Map([['q.demo', SUPPLIED['affirmed']!]]));
    expect(r.outcome).toBe('Executed');
    expect(json((r as { outputs: Src }).outputs['r.demo'])).toStrictEqual(json((supplied(S(), 'affirmed') as { outputs: Src }).outputs['r.demo']));
    expect(json(previewTyped(p.package as PreviewPackage, scenario('affirmed')).outputs['r.demo'])).toStrictEqual(json(raw(S(), 'affirmed').outputs['r.demo']));
  });

  test('zero-query raw execution stays rejected, Recommendation or not', () => {
    const src = text({ statements: [rec('r.z', {})] });
    expect(() => runMulti(src, [])).toThrow(RawExecutionConfigurationError);
    expect(() => runMulti(src, [])).toThrow(/the package has 0/);
  });

  test('copies and fabricated packages stay rejected', () => {
    const pkg = normal(S());
    for (const fake of [json(pkg), { ...pkg }]) {
      expect(() => executeRaw(fake as CompiledPackage, scenario('affirmed'))).toThrow(RawExecutionConfigurationError);
      expect(executeSupplied(fake as CompiledPackage, new Map([['q.demo', SUPPLIED['affirmed']!]])).outcome).toBe('ExecutionInputError');
    }
  });

  test('outputs are detached and deeply frozen; inputs are unchanged', () => {
    const deepFrozen = (v: unknown): boolean => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));
    const pkg = normal(S());
    const pkgBefore = JSON.stringify(pkg);
    const input = scenario('conflicting');
    const inputBefore = JSON.stringify(input);
    const r = executeTyped(pkg, input);
    expect(deepFrozen(r)).toBe(true);
    expect(JSON.stringify(pkg)).toBe(pkgBefore);
    expect(JSON.stringify(input)).toBe(inputBefore);
    const decl = pkg.declarations.find((d) => d.id === 'r.demo') as { action: { cites: unknown } };
    expect((r.outputs['r.demo'] as { action: { cites: unknown } }).action.cites).not.toBe(decl.action.cites);
    const map = new Map([['q.demo', { status: 'Known' as const, value: true, supportingEvidenceIds: ['s1/r1@1', 's1/r1@1'] }]]);
    const s = executeSupplied(pkg, map);
    expect(deepFrozen(s)).toBe(true);
    expect(map.get('q.demo')!.supportingEvidenceIds).toStrictEqual(['s1/r1@1', 's1/r1@1']);
  });
});
