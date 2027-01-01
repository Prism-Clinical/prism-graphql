/**
 * EXPERIMENTAL, NONCLINICAL. Recommendation compilation (provider-assessment-loop slice R2), on text programs (P5.3).
 *
 * Expected values come from the accepted R1 contract (artifacts/R1.md §2, §4, §5, §6.4–§6.7), written
 * before this implementation, not from compiler output. Case IDs are R1's. Each test was a test of the JSON
 * compiler and keeps its purpose: the program is now the synthetic GERD text program with `r.demo` after it, and a
 * place is `line:column` in that text, found by what is written there. What changed or was dropped, and why, is
 * listed at the end of this file.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compiledKind } from '../compile/compile';
import type { CompiledPackage, PreviewPackage } from '../compile/types';
import {
  AssessmentReevaluationConfigurationError,
  compileText,
  compileTextPreview,
  experimentalExecuteFromRawRecords,
  experimentalExecutePreviewFromRawRecords,
  experimentalExecutePreviewWithSuppliedQueryResults,
  experimentalExecuteWithSuppliedQueryResults,
  experimentalReevaluateAssessmentTransition,
  type PplDiagnostic,
} from '../index';
import { scenarioInput } from '../try/try-ppl';
import { after, demo, demoParts, gerd, place, problems, rDemo, undecided, writtenDemo, type Clauses, type Demo } from './support/programs';

const ROOT = join(__dirname, '../..');
const FILE = 'x.ppl';
type Edit = (r: Clauses, d: Demo) => void;

const SRC_X = `  citation "src.x" file 'synthetic.txt' sha256 '${'a'.repeat(64)}' lines 1 to 1 quote line 1 'synthetic'`;
/** S: the GERD program plus r.demo, with `edit` applied to r.demo. */
const S = demo;
const S_X = (edit: Edit = () => {}) => S((r, d) => { r['indicated'] = 'indicated when true'; r['excluded'] = 'excluded when "p.demo"'; edit(r, d); });
/** Declares the undecided item and returns how it is written where it is used. */
const hole = (d: Demo, name: string, type: string) => { d.undecided.push(undecided(name, type, `explains 'R2 test hole ${name}'`)); return `undecided "${name}"`; };
type Result = { outcome: string; diagnostics: readonly PplDiagnostic[] };
const diags = (r: Result) => problems(r.diagnostics);
const normal = (src: string) => compileText(src, FILE) as Result & { package: CompiledPackage };
const preview = (src: string) => compileTextPreview(src, FILE) as Result & { package: PreviewPackage };
const rec = (p: CompiledPackage | PreviewPackage, id = 'r.demo') => p.declarations.find((d) => d.id === id) as any;
const markerMap = (p: PreviewPackage) => Object.fromEntries(p.markers.map((m) => [m.output, m.holes]));
const scenario = (name: string) => scenarioInput(JSON.parse(readFileSync(join(ROOT, `try/gerd/scenarios/${name}.json`), 'utf8'))).input;
/** A place inside a package: just after `text`. */
const past = (src: string, text: string, nth = 0) => `${FILE}:${after(src, text, nth)}`;
/** A value without the places in it. */
const bare = (v: unknown): any => JSON.parse(JSON.stringify(v, (k, x) => (k === 'location' || k === 'locations' ? undefined : x)));

describe('R2 compiled Recommendation declaration (R1 §2, D-R1-1..4, D-R1-7)', () => {
  test('S compiles to the R1 §2 declaration; identity is the declaration ID only', () => {
    const src = S();
    const r = normal(src);
    expect(r.outcome).toBe('Compiled');
    expect(rec(r.package)).toEqual({
      kind: 'Recommendation',
      id: 'r.demo',
      action: { kind: 'Education', text: 'Synthetic education action: NOT clinical advice', cites: [] },
      indication: { form: 'ref', target: 'p.demo', location: past(src, 'indicated when ') },
      prerequisites: { kind: 'elements', elements: [], location: past(src, 'requires ') },
      exclusions: { kind: 'elements', elements: [], location: past(src, 'excluded when ') },
      safety: { kind: 'policy', policy: 'nonclinical-no-safety-checks@0', location: `${FILE}:${place(src, 'safety ')}` },
      review: 'clinician_required',
      cites: [],
      location: `${FILE}:${place(src, 'recommendation "r.demo"')}`,
    });
    // No approval, proposal, patient or instance field exists on the declaration (D-R1-2).
    expect(Object.keys(rec(r.package)).sort()).toEqual(['action', 'cites', 'exclusions', 'id', 'indication', 'kind', 'location', 'prerequisites', 'review', 'safety']);
  });

  test('D-R1-7: one derived edge r.demo → applicability at <rec>/indication, beside authored edges', () => {
    const src = S();
    const edges = normal(src).package.dependencyEdges.filter((e) => e.reader === 'r.demo');
    expect(edges).toEqual([
      { reader: 'r.demo', read: 'applicability', locations: [past(src, 'indicated when ')] },
      { reader: 'r.demo', read: 'p.demo', locations: [past(src, 'indicated when ')] },
    ]);
  });

  test('D-R1-7: a redundant authored applicability ref is allowed, without a diagnostic, in the same single edge', () => {
    const src = S((x) => { x['indicated'] = 'indicated when "p.demo" and "applicability"'; });
    const r = normal(src);
    expect(r.outcome).toBe('Compiled');
    expect(r.package.dependencyEdges.filter((e) => e.reader === 'r.demo' && e.read === 'applicability')).toEqual([
      { reader: 'r.demo', read: 'applicability', locations: [past(src, 'indicated when '), past(src, 'indicated when "p.demo" and ')] },
    ]);
  });

  test('group elements are complete Decision expressions; references in groups are edges', () => {
    const src = S_X((x) => { x['requires'] = 'requires "applicability" and "p.demo"'; });
    const r = normal(src);
    expect(r.outcome).toBe('Compiled');
    expect(rec(r.package).prerequisites.elements).toEqual([{
      form: 'all',
      args: [{ form: 'ref', target: 'applicability', location: past(src, 'requires ') }, { form: 'ref', target: 'p.demo', location: past(src, 'requires "applicability" and ') }],
      location: past(src, 'requires '),
    }]);
    expect(r.package.dependencyEdges.find((e) => e.reader === 'r.demo' && e.read === 'p.demo')!.locations).toEqual([past(src, 'requires "applicability" and '), past(src, 'excluded when ')]);
  });

  test('action text is kept verbatim and action cites must name references', () => {
    const text = '  Verbatim  text, not trimmed  ';
    const ok = normal(S((x, d) => { x['action'] = `action education '${text}'`; x['cites'] = 'cites "src.x"'; d.definitions.push(SRC_X); }));
    expect(rec(ok.package).action).toEqual({ kind: 'Education', text, cites: ['src.x'] });
    const none = S((x) => { x['cites'] = 'cites "src.none"'; });
    expect(diags(normal(none))).toEqual([['UNDEFINED_REFERENCE', after(none, 'cites ')]]);
    const extra = S((x) => { x['action'] += " recipient 'patient'"; });
    expect(diags(normal(extra))).toEqual([['SYNTAX_ERROR', place(extra, 'recipient')]]);
  });

  test('outputs are detached, deeply frozen and owned by the compiler', () => {
    const r = normal(S((x) => { x['excluded'] = 'excluded when "p.demo"'; }));
    const d = rec(r.package);
    for (const v of [r, r.package, d, d.action, d.action.cites, d.indication, d.prerequisites, d.exclusions, d.exclusions.elements, d.exclusions.elements[0], d.safety]) expect(Object.isFrozen(v)).toBe(true);
    expect(d.action.text).toBe('Synthetic education action: NOT clinical advice');
    expect(d.exclusions.elements).toHaveLength(1);
    expect(compiledKind(r.package)).toBe('CompiledPackage');
    expect(compiledKind(JSON.parse(JSON.stringify(r.package)))).toBeNull();
  });
});

// R1 §6.5: compile and preview fail identically; no outputs. The place is `at` the text or just `past` it.
const E_CASES: [string, Edit, [code: string, how: 'at' | 'past', text: string, nth?: number]][] = [
  ['R1-E01', (r) => { r['indicated'] = 'indicated when "q.demo"'; }, ['TYPE_MISMATCH', 'past', 'indicated when ']],
  ['R1-E02', (r) => { r['indicated'] = 'indicated when "f.demo"'; }, ['TYPE_MISMATCH', 'past', 'indicated when ']],
  ['R1-E03', (r) => { r['indicated'] = 'indicated when "p.none"'; }, ['UNDEFINED_REFERENCE', 'past', 'indicated when ']],
  ['R1-E04', (r) => { r['action'] = "action medication 'x'"; }, ['NOT_AVAILABLE_YET', 'past', 'action ']],
  ['R1-E05', (r) => { r['excluded'] = null; }, ['MISSING_CLAUSE', 'at', 'recommendation "r.demo"']],
  ['R1-E06', (_, d) => { d.statements.push('define "p.r": "r.demo"'); }, ['TYPE_MISMATCH', 'past', 'define "p.r": ']],
  ['R1-E07', (r) => { r['review'] = 'review none'; }, ['SYNTAX_ERROR', 'past', 'review ']],
  ['R1-E08', (r) => { r['safety'] = null; }, ['MISSING_CLAUSE', 'at', 'recommendation "r.demo"']],
  ['R1-E10', (r, d) => { r['indicated'] = `indicated when ${hole(d, 'H-U', 'Urgency')}`; }, ['TYPE_MISMATCH', 'past', 'indicated when undecided ']],
  ['R1-E11', (r) => { r['timing'] = "timing 'now'"; }, ['SYNTAX_ERROR', 'at', "timing 'now'"]],
  ['R1-E12', (r) => { r['safety'] = "safety 'institution-x' version '1'"; }, ['NOT_AVAILABLE_YET', 'at', 'safety ']],
  ['R1-E13', (r) => { r['excluded'] = "excluded when 'none'"; }, ['SYNTAX_ERROR', 'past', 'excluded when ']],
  ['R1-E17', (r, d) => { r['excluded'] = `excluded when ${hole(d, 'H-S', 'Safety')}`; }, ['TYPE_MISMATCH', 'past', 'excluded when undecided ']],
  ['R1-E18', (r, d) => { r['indicated'] = `indicated when "p.demo" and ${hole(d, 'H-S', 'Safety')}`; }, ['TYPE_MISMATCH', 'past', 'and undecided ']],
  ['R1-E19', (r, d) => { hole(d, 'H-S', 'Safety'); r['excluded'] = 'excluded when undecided list "H-S"'; }, ['TYPE_MISMATCH', 'past', 'excluded when undecided list ']],
  ['R1-E20', (r, d) => { r['safety'] = `safety ${hole(d, 'H-D', 'Boolean')}`; }, ['TYPE_MISMATCH', 'past', 'safety undecided ']],
];

describe('R1-E01..E20: invalid authoring fails identically in both modes, with no outputs', () => {
  test.each(E_CASES)('%s', (_, edit, [code, how, text]) => {
    const src = S(edit);
    for (const r of [normal(src), preview(src)]) {
      expect(r).toEqual({ outcome: 'CompileFailure', diagnostics: expect.any(Array) });
      expect(diags(r)).toEqual([[code, how === 'at' ? place(src, text) : after(src, text)]]);
    }
  });

  test('R1-E09: a negated exclusion is a condition in text, so it compiles', () => {
    const r = normal(S((x) => { x['excluded'] = 'excluded when not "p.demo"'; }));
    expect(r.outcome).toBe('Compiled');
    expect(rec(r.package).exclusions.elements).toMatchObject([{ form: 'not', arg: { form: 'ref', target: 'p.demo' } }]);
  });

  // JSON refused an undecided item inside a list or a larger condition. Text allows it wherever a condition may stand (R-UND-1).
  test.each<[string, Edit, string]>([
    ['R1-E14', (r, d) => { r['excluded'] = `excluded when ${hole(d, 'H-X0', 'Boolean')}`; }, 'exclusions'],
    ['R1-E15', (r, d) => { r['requires'] = `requires "p.demo" and ${hole(d, 'H-P0', 'Boolean')}`; }, 'prerequisites'],
    ['R1-E16', (r, d) => { r['indicated'] = `indicated when "p.demo" and ${hole(d, 'H-I0', 'Boolean')}`; }, 'indication'],
  ])('%s: an undecided condition inside a list or a larger condition is only a preview', (_, edit, part) => {
    const src = S(edit);
    const n = normal(src);
    expect(n).toEqual({ outcome: 'CompileFailure', diagnostics: expect.any(Array) });
    expect(diags(n)).toEqual([['UNDECIDED_ITEM', after(src, 'undecided ')]]);
    const p = preview(src);
    expect(p.outcome).toBe('PreviewPackage');
    const id = p.package.holes[0]!.id;
    expect(markerMap(p.package)).toEqual({ [`r.demo.${part}`]: [id], 'r.demo.baseEligibility': [id], 'r.demo.disposition': [id] });
  });
});

describe('R1-H01..H05: whole-position holes (compile parts)', () => {
  const cases: [string, () => string, string, Record<string, string[]>][] = [
    ['R1-H01', () => S((r, d) => { r['indicated'] = `indicated when ${hole(d, 'H-I', 'Boolean')}`; }), 'H-I',
      { 'r.demo.indication': ['H-I'], 'r.demo.baseEligibility': ['H-I'], 'r.demo.disposition': ['H-I'] }],
    ['R1-H02', () => S((r, d) => { r['safety'] = `safety ${hole(d, 'H-S', 'Safety')}`; }), 'H-S',
      { 'r.demo.disposition': ['H-S'] }],
    ['R1-H03', () => S_X((r, d) => { r['indicated'] = `indicated when ${hole(d, 'H-I', 'Boolean')}`; }), 'H-I',
      { 'r.demo.indication': ['H-I'], 'r.demo.baseEligibility': ['H-I'], 'r.demo.disposition': ['H-I'] }],
    ['R1-H04', () => S((r, d) => { hole(d, 'H-X', 'Conditions'); r['excluded'] = 'excluded when undecided list "H-X"'; }), 'H-X',
      { 'r.demo.exclusions': ['H-X'], 'r.demo.baseEligibility': ['H-X'], 'r.demo.disposition': ['H-X'] }],
    ['R1-H05', () => S((_, d) => { d.applicability = `applicability "applicability": ${hole(d, 'H-A', 'Boolean')}`; }), 'H-A',
      // The applicability's own marker is existing FP §7 behaviour; f.demo reads it.
      { applicability: ['H-A'], 'f.demo.status': ['H-A'], 'r.demo.indication': ['H-A'], 'r.demo.baseEligibility': ['H-A'], 'r.demo.disposition': ['H-A'] }],
  ];
  test.each(cases)('%s', (_, source, name, markers) => {
    const src = source();
    const n = normal(src);
    expect(n).toEqual({ outcome: 'CompileFailure', diagnostics: expect.any(Array) });
    // The item is reported once, where it is declared (R-UND-8).
    expect(diags(n)).toEqual([['UNDECIDED_ITEM', after(src, 'undecided ')]]);
    expect(n.diagnostics[0]!.message).toContain(`"${name}" is undecided`);
    const p = preview(src);
    expect(p.outcome).toBe('PreviewPackage');
    expect(markerMap(p.package)).toEqual(markers);
    // Unmarked components stay inspectable; the action is always inspectable (R1 §4).
    expect(p.package.inspectable['r.demo.action']).toEqual({ kind: 'Education', text: 'Synthetic education action: NOT clinical advice', cites: [] });
  });

  test('R1-H02 hole info: SafetyRequirement; R1-H04: group-level Decision (R1 §8)', () => {
    const safety = S((r, d) => { r['safety'] = `safety ${hole(d, 'H-S', 'Safety')}`; });
    expect(preview(safety).package.holes.map(({ id, type, location }) => ({ id, type, location })))
      .toEqual([{ id: 'H-S', type: 'SafetyRequirement', location: past(safety, 'undecided ') }]);
    const list = S((r, d) => { hole(d, 'H-X', 'Conditions'); r['excluded'] = 'excluded when undecided list "H-X"'; });
    expect(preview(list).package.holes.map(({ id, type, location }) => ({ id, type, location })))
      .toEqual([{ id: 'H-X', type: 'Decision', location: past(list, 'undecided ') }]);
  });

  test('R1-H03: the authored exclusion edge remains; a group reading a marked output is marked', () => {
    const src = S_X((r, d) => { r['indicated'] = `indicated when ${hole(d, 'H-I', 'Boolean')}`; });
    expect(preview(src).package.dependencyEdges).toContainEqual({ reader: 'r.demo', read: 'p.demo', locations: [past(src, 'excluded when ')] });
    // FP §7 propagation through a group element (prerequisites read the holed applicability).
    const p = preview(S((r, d) => { d.applicability = `applicability "applicability": ${hole(d, 'H-A', 'Boolean')}`; r['requires'] = 'requires "applicability"'; }));
    expect(markerMap(p.package)['r.demo.prerequisites']).toEqual(['H-A']);
  });

  test('a complete Recommendation in a preview package has no marker, only the inspectable action', () => {
    const p = preview(S());
    expect(p.package.markers).toEqual([]);
    expect(Object.keys(p.package.inspectable)).toEqual(['f.demo.label', 'r.demo.action']);
  });
});

describe('both source sketches (R1 §5)', () => {
  for (const name of ['gerd', 'uti']) {
    test(`${name}: five authoring holes in normal mode; the separate §5 marker sets in preview`, () => {
      const src = readFileSync(join(ROOT, `src/__tests__/programs/r1-${name}-education-sketch.ppl`), 'utf8');
      const id = /recommendation "([^"]+)"/u.exec(src)![1]!;
      const n = normal(src);
      expect(n.outcome).toBe('CompileFailure');
      expect(diags(n).map(([code]) => code)).toEqual(Array(5).fill('UNDECIDED_ITEM'));
      const holes = ['H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-EDU-SAFETY', 'H-SCOPE'];
      expect(diags(n).map(([, at]) => at).sort()).toEqual(holes.map((h) => after(src, `undecided "${h}": `).replace(/:\d+$/u, ':11')).sort());
      const p = preview(src);
      expect(p.package.dependencyEdges).toEqual([{ reader: id, read: 'applicability', locations: [past(src, 'indicated when ')] }]);
      expect(markerMap(p.package)).toEqual({
        applicability: ['H-SCOPE'],
        [`${id}.indication`]: ['H-EDU-INDICATION', 'H-SCOPE'],
        [`${id}.prerequisites`]: ['H-EDU-PREREQUISITES'],
        [`${id}.exclusions`]: ['H-EDU-EXCLUSIONS'],
        [`${id}.baseEligibility`]: ['H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-SCOPE'],
        [`${id}.disposition`]: ['H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-EDU-SAFETY', 'H-SCOPE'],
      });
      const action = /action education '([^']+)'/u.exec(src)![1]!;
      const cites = /\n {2}cites "([^"]+)"/u.exec(src)![1]!;
      expect(p.package.inspectable[`${id}.action`]).toEqual({ kind: 'Education', text: action, cites: [cites] });
    });
  }
});

describe('R1-X01/X02: compiled differences', () => {
  const strip = (p: CompiledPackage, drop: (d: any) => any) => ({ ...p, declarations: p.declarations.map((d) => (d.id === 'r.demo' ? drop(d) : d)) });

  test('R1-X01: text and citation edit changes only the action content (and the added reference)', () => {
    const before = normal(S()).package;
    const after = normal(S((r, d) => { r['action'] = "action education 'Edited synthetic text'"; r['cites'] = 'cites "src.x"'; d.definitions.push(SRC_X); })).package;
    expect(rec(after).action).toEqual({ kind: 'Education', text: 'Edited synthetic text', cites: ['src.x'] });
    expect(after.references.map((r) => r.id)).toEqual(['src.x']);
    // The citation is one more line, so every later place moves; places are left out here.
    const noAction = (d: any) => ({ ...d, action: null, cites: null });
    expect(bare({ ...strip(after, noAction), references: [] })).toEqual(bare({ ...strip(before, noAction), references: [] }));
    expect(bare(after.dependencyEdges)).toEqual(bare(before.dependencyEdges));
    expect([after.packageId, rec(after).id]).toEqual([before.packageId, rec(before).id]);
  });

  test('R1-X02: exclusions [p.demo] → [] removes the r.demo → p.demo edge; everything else but r.demo.exclusions is unchanged', () => {
    const src = S_X((r) => { r['excluded'] = 'excluded when none'; });
    const before = normal(S_X()).package;
    const after = normal(src).package;
    expect(rec(before).exclusions.elements).toHaveLength(1);
    expect(rec(after).exclusions).toEqual({ kind: 'elements', elements: [], location: past(src, 'excluded when ') });
    expect(before.dependencyEdges.filter((e) => !(e.reader === 'r.demo' && e.read === 'p.demo'))).toEqual(after.dependencyEdges);
    expect(after.dependencyEdges).toContainEqual({ reader: 'r.demo', read: 'applicability', locations: [past(src, 'indicated when ')] });
    const byId = (p: CompiledPackage) => Object.fromEntries(p.declarations.map((d) => [d.id, d.id === 'r.demo' ? { ...d, exclusions: null } : d]));
    expect(byId(after)).toEqual(byId(before));
    expect(rec(after).action).toEqual(rec(before).action);
  });
});

describe('R1-O01..O03: declaration-order invariance', () => {
  /** S with r.demo2 (P13: different id, text and cites; same expressions) and the reference it cites. */
  const twoRecs = (edit: (r: Clauses) => void = () => {}): Demo => demoParts((r, d) => {
    edit(r);
    d.definitions.push(SRC_X);
    d.recommendations.push({ ...rDemo(), head: 'recommendation "r.demo2"', action: "action education 'Second synthetic education action'", cites: 'cites "src.x"' });
  });
  /** Every statement in the reverse order (which also swaps the two recommendations), and the clauses of each recommendation in the reverse order. */
  const permute = (d: Demo): string => writtenDemo({
    ...d,
    statements: [
      ...[...d.recommendations].reverse().map(({ head, ...clauses }) => [head, ...Object.values(clauses).filter((c) => c !== null).reverse()].join('\n  ')),
      ...[...d.statements].reverse(),
    ],
    recommendations: [],
  });

  test('R1-O01: normal and preview packages identical up to mapped locations; same declaration order', () => {
    const [one, other] = [writtenDemo(twoRecs()), permute(twoRecs())];
    expect(other).not.toBe(one);
    for (const mode of [normal, preview]) {
      const a = mode(one);
      const b = mode(other);
      expect(b.package.declarations.map((d) => d.id)).toEqual(a.package.declarations.map((d) => d.id));
      expect(new Set(b.package.dependencyEdges.map((e) => `${e.reader} → ${e.read}`))).toEqual(new Set(a.package.dependencyEdges.map((e) => `${e.reader} → ${e.read}`)));
      expect(bare(b.package)).toEqual(bare(a.package));
      // A place follows what is written: each recommendation is found at its own first line in either order.
      for (const [src, r] of [[one, a], [other, b]] as const) {
        for (const id of ['r.demo', 'r.demo2']) expect(rec(r.package, id).location).toBe(`${FILE}:${place(src, `recommendation "${id}"`)}`);
      }
    }
  });

  test('R1-O01 with holes: same hole diagnostics (mapped) and markers', () => {
    const holed = () => { const d = twoRecs(); d.recommendations[0]!['safety'] = `safety ${hole(d, 'H-S', 'Safety')}`; return d; };
    const [one, other] = [writtenDemo(holed()), permute(holed())];
    expect(diags(normal(one))).toEqual([['UNDECIDED_ITEM', after(one, 'undecided ')]]);
    expect(diags(normal(other))).toEqual([['UNDECIDED_ITEM', after(other, 'undecided ')]]);
    expect(preview(other).package.markers).toEqual(preview(one).package.markers);
  });

  test('R1-O02: permuted exclusion operands give the same edges as sets', () => {
    const ex = (ops: string) => S((r) => { r['excluded'] = `excluded when ${ops}`; });
    const a = normal(ex('"p.demo", "applicability"')).package;
    const b = normal(ex('"applicability", "p.demo"')).package;
    expect(rec(a).exclusions.elements).toHaveLength(2);
    expect(bare(b.dependencyEdges)).toEqual(bare(a.dependencyEdges));
    expect(new Set(rec(b).exclusions.elements.map((e: any) => e.target))).toEqual(new Set(rec(a).exclusions.elements.map((e: any) => e.target)));
  });

  test('R1-O03: the same diagnostic with its location mapped', () => {
    const bad = () => twoRecs((r) => { r['indicated'] = 'indicated when "p.none"'; });
    const [one, other] = [writtenDemo(bad()), permute(bad())];
    expect(after(other, 'indicated when "p.none"')).not.toBe(after(one, 'indicated when "p.none"'));
    for (const mode of [normal, preview]) {
      expect(diags(mode(one))).toEqual([['UNDEFINED_REFERENCE', after(one, 'indicated when ')]]);
      expect(diags(mode(other))).toEqual([['UNDEFINED_REFERENCE', place(other, '"p.none"')]]);
    }
  });
});

describe('explicit refusal by program-evaluating entry points (no silent skipping)', () => {
  // R4 retired the refusal on the normal paths and R5 on the preview paths: every entry point now
  // evaluates the Recommendation (recommendation-execution / recommendation-preview tests). No skipping.
  const supplied = new Map([['q.demo', { status: 'Known' as const, value: true, supportingEvidenceIds: [] }]]);
  const normalPkg = () => normal(S()).package;
  const previewPkg = () => preview(S((r, d) => { r['safety'] = `safety ${hole(d, 'H-S', 'Safety')}`; })).package;

  test('supplied-results execution: preview evaluates with the safety marker (R5); normal executes (R4)', () => {
    const r = experimentalExecutePreviewWithSuppliedQueryResults(previewPkg(), supplied);
    expect(r.outcome).toBe('Executed');
    expect((r as unknown as { outputs: Record<string, { disposition: unknown }> }).outputs['r.demo']!.disposition).toEqual({ marker: { holes: ['H-S'] } });
    const n = experimentalExecuteWithSuppliedQueryResults(normalPkg(), supplied);
    expect(n.outcome).toBe('Executed');
    expect((n as unknown as { outputs: Record<string, unknown> }).outputs['r.demo']).toBeDefined();
    // Control: the same program without r.demo executes.
    expect(experimentalExecuteWithSuppliedQueryResults(normal(gerd()).package, supplied).outcome).toBe('Executed');
  });

  test('raw-record execution: preview evaluates (R5); normal executes (R4)', () => {
    expect((experimentalExecutePreviewFromRawRecords(previewPkg(), scenario('affirmed')).outputs['r.demo'] as unknown as { disposition: unknown }).disposition).toEqual({ marker: { holes: ['H-S'] } });
    // A complete Recommendation in a preview package is evaluated too.
    expect((experimentalExecutePreviewFromRawRecords(preview(S()).package, scenario('affirmed')).outputs['r.demo'] as unknown as { disposition: unknown }).disposition).toEqual({ value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] });
    expect(experimentalExecuteFromRawRecords(normalPkg(), scenario('affirmed')).outputs['r.demo']).toBeDefined();
    expect(experimentalExecuteFromRawRecords(normal(gerd()).package, scenario('affirmed')).outcome).toBe('Executed');
  });

  test('assessment reevaluation no longer refuses a Recommendation package; it fails on the transition instead (R4)', () => {
    const run = () => experimentalReevaluateAssessmentTransition({ package: normalPkg(), query: 'q.demo', transition: {} as never, subject: 's', contextEpisode: null as never, contextEncounter: null as never });
    expect(run).toThrow(AssessmentReevaluationConfigurationError);
    expect(run).toThrow(/transition must be an output of experimentalNextAssessmentInput/);
  });
});

/*
 * What changed in the move from JSON to text (P5.3). 45 tests before, 45 after: 41 moved as they were and 4 changed.
 *
 * Changed, because text does not treat it as a mistake:
 * - R1-E09 (a negated exclusion was UNSUPPORTED_CONSTRUCT): `not` is a condition form in text, so the program
 *   compiles. The test now says so.
 * - R1-E14, R1-E15, R1-E16 (an undecided item inside a list or a larger condition was UNSUPPORTED_CONSTRUCT): an
 *   undecided item may stand wherever a condition may (R-UND-1). Normal compilation still refuses the program as
 *   undecided, and the preview marks the part. The tests now say so.
 *
 * Parts that text cannot express, left out of tests that stay:
 * - Edits to the source after compilation ("outputs are detached …"): a text source is a string and cannot be
 *   edited in place. The frozen and authenticity checks stay.
 * - `wellFormed` and the dependency edges of a refused program: a text failure carries diagnostics only. The
 *   edges are checked on the preview package.
 * - The hole name on a diagnostic: the undecided item is reported once, where it is declared (R-UND-8), and the
 *   message names it.
 * - A one-item `all` in a list (the group test): it has no text form. The test uses a two-item `and`.
 * - Reversed member order inside a recommendation is now reversed clause order.
 *
 * Codes: UNSUPPORTED_CONSTRUCT is TYPE_MISMATCH (a finding or recommendation used as a condition) or
 * NOT_AVAILABLE_YET (action kind, safety statement); SOURCE_INVALID is MISSING_CLAUSE or SYNTAX_ERROR;
 * UNKNOWN_EXECUTABLE_PROPERTY is SYNTAX_ERROR; UNRESOLVED_AUTHORING_HOLE is UNDECIDED_ITEM.
 */
