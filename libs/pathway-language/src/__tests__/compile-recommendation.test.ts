/**
 * EXPERIMENTAL, NONCLINICAL. Recommendation compilation (provider-assessment-loop slice R2).
 *
 * Expected values come from the accepted R1 contract (artifacts/R1.md §2, §4, §5, §6.4–§6.7), written
 * before this implementation, not from compiler output. Case IDs are R1's. Nothing here evaluates a
 * Recommendation: evaluation is not implemented and every program-evaluating entry point refuses.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compiledKind } from '../compile/compile';
import type { CompileFailure, CompiledPackage, PreviewPackage } from '../compile/types';
import {
  AssessmentReevaluationConfigurationError,
  experimentalCompile as compile,
  experimentalCompilePreview as compilePreview,
  experimentalExecuteFromRawRecords,
  experimentalExecutePreviewFromRawRecords,
  experimentalExecutePreviewWithSuppliedQueryResults,
  experimentalExecuteWithSuppliedQueryResults,
  experimentalReevaluateAssessmentTransition,
  RawExecutionConfigurationError,
  RawPreviewConfigurationError,
} from '../index';
import { scenarioInput } from '../try/try-ppl';

const ROOT = join(__dirname, '../..');
const REPO = join(ROOT, '../..');
const PA = join(REPO, 'docs/superpowers/records/pathway-language/provider-assessment-loop');
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
type Src = { [k: string]: any };

// R1 §6.3: r.demo, verbatim.
const R_DEMO = {
  id: 'r.demo', kind: 'Recommendation',
  action: { kind: 'Education', text: 'Synthetic education action: NOT clinical advice' },
  indication: { ref: 'p.demo' }, prerequisites: [], exclusions: [],
  safety: { policy: 'nonclinical-no-safety-checks@0' }, review: 'clinician_required',
};
const SRC_X = { id: 'src.x', kind: 'EvidenceReference', file: 'synthetic.txt', sha256: 'a'.repeat(64), lines: [1, 1], quote: { '1': 'synthetic' } };
const G = (): Src => read(join(ROOT, 'try/gerd/synthetic.ppl.json'));
const H = (): Src => read(join(PA, 'artifacts/A1/uti-synthetic.ppl.json'));
/** S: G plus r.demo at /nodes/3, with `edit` applied to the copy of r.demo. */
const S = (edit: (r: Src, p: Src) => void = () => {}): Src => {
  const p = G();
  const r = structuredClone(R_DEMO) as Src;
  p['nodes'].push(r);
  edit(r, p);
  return p;
};
const S_X = (edit: (r: Src, p: Src) => void = () => {}) => S((r, p) => { r['indication'] = { all: [] }; r['exclusions'] = [{ ref: 'p.demo' }]; edit(r, p); });
const hole = (id: string, type: string) => ({ hole: { id, type, explains: `R2 test hole ${id}` } });
const diags = (r: CompileFailure) => r.diagnostics.map(({ code, location, hole: h }) => (h === undefined ? { code, location } : { code, location, hole: h }));
const normal = (src: Src) => compile(src) as { outcome: string; package: CompiledPackage } & CompileFailure;
const preview = (src: Src) => compilePreview(src) as { outcome: string; package: PreviewPackage } & CompileFailure;
const rec = (p: CompiledPackage | PreviewPackage, id = 'r.demo') => p.declarations.find((d) => d.id === id) as any;
const markerMap = (p: PreviewPackage) => Object.fromEntries(p.markers.map((m) => [m.output, m.holes]));
const scenario = (name: string) => scenarioInput(read(join(ROOT, `try/gerd/scenarios/${name}.json`))).input;

describe('R2 compiled Recommendation declaration (R1 §2, D-R1-1..4, D-R1-7)', () => {
  test('S compiles to the R1 §2 declaration; identity is the declaration ID only', () => {
    const r = normal(S());
    expect(r.outcome).toBe('Compiled');
    expect(rec(r.package)).toEqual({
      kind: 'Recommendation',
      id: 'r.demo',
      action: { kind: 'Education', text: 'Synthetic education action: NOT clinical advice', cites: [] },
      indication: { form: 'ref', target: 'p.demo', location: '/nodes/3/indication' },
      prerequisites: { kind: 'elements', elements: [], location: '/nodes/3/prerequisites' },
      exclusions: { kind: 'elements', elements: [], location: '/nodes/3/exclusions' },
      safety: { kind: 'policy', policy: 'nonclinical-no-safety-checks@0', location: '/nodes/3/safety' },
      review: 'clinician_required',
      cites: [],
      location: '/nodes/3',
    });
    // No approval, proposal, patient or instance field exists on the declaration (D-R1-2).
    expect(Object.keys(rec(r.package)).sort()).toEqual(['action', 'cites', 'exclusions', 'id', 'indication', 'kind', 'location', 'prerequisites', 'review', 'safety']);
  });

  test('D-R1-7: one derived edge r.demo → applicability at <rec>/indication, beside authored edges', () => {
    const edges = normal(S()).package.dependencyEdges.filter((e) => e.reader === 'r.demo');
    expect(edges).toEqual([
      { reader: 'r.demo', read: 'applicability', locations: ['/nodes/3/indication'] },
      { reader: 'r.demo', read: 'p.demo', locations: ['/nodes/3/indication'] },
    ]);
  });

  test('D-R1-7: a redundant authored applicability ref is allowed, without a diagnostic, in the same single edge', () => {
    const r = normal(S((x) => { x['indication'] = { all: [{ ref: 'applicability' }, { ref: 'p.demo' }] }; }));
    expect(r.outcome).toBe('Compiled');
    expect(r.package.dependencyEdges.filter((e) => e.reader === 'r.demo' && e.read === 'applicability')).toEqual([
      { reader: 'r.demo', read: 'applicability', locations: ['/nodes/3/indication', '/nodes/3/indication/all/0'] },
    ]);
  });

  test('group elements are complete Decision expressions; references in groups are edges', () => {
    const r = normal(S_X((x) => { x['prerequisites'] = [{ all: [{ ref: 'p.demo' }] }]; }));
    expect(r.outcome).toBe('Compiled');
    expect(rec(r.package).prerequisites.elements).toEqual([{ form: 'all', args: [{ form: 'ref', target: 'p.demo', location: '/nodes/3/prerequisites/0/all/0' }], location: '/nodes/3/prerequisites/0' }]);
    expect(r.package.dependencyEdges.find((e) => e.reader === 'r.demo' && e.read === 'p.demo')!.locations).toEqual(['/nodes/3/exclusions/0', '/nodes/3/prerequisites/0/all/0']);
  });

  test('action text is kept verbatim and action cites must name references', () => {
    const text = '  Verbatim  text, not trimmed  ';
    const ok = normal(S((x, p) => { x['action'] = { kind: 'Education', text, cites: ['src.x'] }; p['references'] = [SRC_X]; }));
    expect(rec(ok.package).action).toEqual({ kind: 'Education', text, cites: ['src.x'] });
    expect(diags(normal(S((x) => { x['action']['cites'] = ['src.none']; })))).toEqual([{ code: 'UNDEFINED_REFERENCE', location: '/nodes/3/action/cites/0' }]);
    expect(diags(normal(S((x) => { x['action']['recipient'] = 'patient'; })))).toEqual([{ code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: '/nodes/3/action/recipient' }]);
  });

  test('outputs are detached, deeply frozen and owned by the compiler', () => {
    const src = S((x) => { x['exclusions'] = [{ ref: 'p.demo' }]; });
    const r = normal(src);
    const d = rec(r.package);
    for (const v of [r, r.package, d, d.action, d.action.cites, d.indication, d.prerequisites, d.exclusions, d.exclusions.elements, d.exclusions.elements[0], d.safety]) expect(Object.isFrozen(v)).toBe(true);
    src['nodes'][3]['action']['text'] = 'edited after compilation';
    src['nodes'][3]['exclusions'].push({ ref: 'applicability' });
    expect(d.action.text).toBe('Synthetic education action: NOT clinical advice');
    expect(d.exclusions.elements).toHaveLength(1);
    expect(compiledKind(r.package)).toBe('CompiledPackage');
    expect(compiledKind(JSON.parse(JSON.stringify(r.package)))).toBeNull();
  });
});

// R1 §6.5: compile and preview fail identically; no outputs.
const E_CASES: [string, () => Src, { code: string; location: string }[]][] = [
  ['R1-E01', () => S((r) => { r['indication'] = { ref: 'q.demo' }; }), [{ code: 'TYPE_MISMATCH', location: '/nodes/3/indication' }]],
  ['R1-E02', () => S((r) => { r['indication'] = { ref: 'f.demo' }; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/indication/ref' }]],
  ['R1-E03', () => S((r) => { r['indication'] = { ref: 'p.none' }; }), [{ code: 'UNDEFINED_REFERENCE', location: '/nodes/3/indication/ref' }]],
  ['R1-E04', () => S((r) => { r['action']['kind'] = 'Medication'; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/action/kind' }]],
  ['R1-E05', () => S((r) => { delete r['exclusions']; }), [{ code: 'SOURCE_INVALID', location: '/nodes/3' }]],
  ['R1-E06', () => S((_, p) => { p['nodes'].push({ id: 'p.r', kind: 'Predicate', expr: { ref: 'r.demo' } }); }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/4/expr/ref' }]],
  ['R1-E07', () => S((r) => { r['review'] = 'none'; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/review' }]],
  ['R1-E08', () => S((r) => { delete r['safety']; }), [{ code: 'SOURCE_INVALID', location: '/nodes/3' }]],
  ['R1-E09', () => S((r) => { r['exclusions'] = [{ not: { ref: 'p.demo' } }]; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/exclusions/0' }]],
  ['R1-E10', () => S((r) => { r['indication'] = hole('H-U', 'UrgencyRequirement'); }), [{ code: 'TYPE_MISMATCH', location: '/nodes/3/indication/hole' }]],
  ['R1-E11', () => S((r) => { r['timing'] = 'now'; }), [{ code: 'UNKNOWN_EXECUTABLE_PROPERTY', location: '/nodes/3/timing' }]],
  ['R1-E12', () => S((r) => { r['safety'] = { policy: 'institution-x@1' }; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/safety/policy' }]],
  ['R1-E13', () => S((r) => { r['exclusions'] = 'none'; }), [{ code: 'SOURCE_INVALID', location: '/nodes/3/exclusions' }]],
  ['R1-E14', () => S((r) => { r['exclusions'] = [hole('H-X0', 'Decision')]; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/exclusions/0' }]],
  ['R1-E15', () => S((r) => { r['prerequisites'] = [{ all: [{ ref: 'p.demo' }, hole('H-P0', 'Decision')] }]; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/prerequisites/0/all/1' }]],
  ['R1-E16', () => S((r) => { r['indication'] = { all: [{ ref: 'p.demo' }, hole('H-I0', 'Decision')] }; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/indication/all/1' }]],
  ['R1-E17', () => S((r) => { r['exclusions'] = [{ hole: { id: 'H-S', type: 'SafetyRequirement', explains: 'x' } }]; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/exclusions/0' }]],
  ['R1-E18', () => S((r) => { r['indication'] = { all: [{ ref: 'p.demo' }, hole('H-S', 'SafetyRequirement')] }; }), [{ code: 'UNSUPPORTED_CONSTRUCT', location: '/nodes/3/indication/all/1' }]],
  ['R1-E19', () => S((r) => { r['exclusions'] = { hole: { id: 'H-S', type: 'SafetyRequirement', explains: 'x' } }; }), [{ code: 'TYPE_MISMATCH', location: '/nodes/3/exclusions/hole' }]],
  ['R1-E20', () => S((r) => { r['safety'] = { hole: { id: 'H-D', type: 'Decision', explains: 'x' } }; }), [{ code: 'TYPE_MISMATCH', location: '/nodes/3/safety/hole' }]],
];

describe('R1-E01..E20: invalid authoring fails identically in both modes, with no outputs', () => {
  test.each(E_CASES)('%s', (_, src, expected) => {
    for (const r of [compile(src()), compilePreview(src())]) {
      expect(r).toEqual({ outcome: 'CompileFailure', wellFormed: false, diagnostics: expect.any(Array) });
      expect(diags(r as CompileFailure)).toEqual(expected);
    }
  });
});

describe('R1-H01..H05: whole-position holes (compile parts)', () => {
  const cases: [string, () => Src, { location: string; hole: string }[], Record<string, string[]>][] = [
    ['R1-H01', () => S((r) => { r['indication'] = hole('H-I', 'Decision'); }), [{ location: '/nodes/3/indication/hole', hole: 'H-I' }],
      { 'r.demo.indication': ['H-I'], 'r.demo.baseEligibility': ['H-I'], 'r.demo.disposition': ['H-I'] }],
    ['R1-H02', () => S((r) => { r['safety'] = hole('H-S', 'SafetyRequirement'); }), [{ location: '/nodes/3/safety/hole', hole: 'H-S' }],
      { 'r.demo.disposition': ['H-S'] }],
    ['R1-H03', () => S_X((r) => { r['indication'] = hole('H-I', 'Decision'); }), [{ location: '/nodes/3/indication/hole', hole: 'H-I' }],
      { 'r.demo.indication': ['H-I'], 'r.demo.baseEligibility': ['H-I'], 'r.demo.disposition': ['H-I'] }],
    ['R1-H04', () => S((r) => { r['exclusions'] = hole('H-X', 'Decision'); }), [{ location: '/nodes/3/exclusions/hole', hole: 'H-X' }],
      { 'r.demo.exclusions': ['H-X'], 'r.demo.baseEligibility': ['H-X'], 'r.demo.disposition': ['H-X'] }],
    ['R1-H05', () => S((_, p) => { p['applicability']['expr'] = hole('H-A', 'Decision'); }), [{ location: '/applicability/expr/hole', hole: 'H-A' }],
      // The applicability's own marker is existing FP §7 behaviour; f.demo reads it.
      { applicability: ['H-A'], 'f.demo.status': ['H-A'], 'r.demo.indication': ['H-A'], 'r.demo.baseEligibility': ['H-A'], 'r.demo.disposition': ['H-A'] }],
  ];
  test.each(cases)('%s', (_, src, holes, markers) => {
    const n = normal(src());
    expect(n.outcome).toBe('CompileFailure');
    expect(n.wellFormed).toBe(true);
    expect(diags(n)).toEqual(holes.map((h) => ({ code: 'UNRESOLVED_AUTHORING_HOLE', ...h })));
    const p = preview(src());
    expect(p.outcome).toBe('PreviewPackage');
    expect(markerMap(p.package)).toEqual(markers);
    // Unmarked components stay inspectable; the action is always inspectable (R1 §4).
    expect(p.package.inspectable['r.demo.action']).toEqual({ kind: 'Education', text: 'Synthetic education action: NOT clinical advice', cites: [] });
  });

  test('R1-H02 hole info: SafetyRequirement; R1-H04: group-level Decision (R1 §8)', () => {
    expect(preview(S((r) => { r['safety'] = hole('H-S', 'SafetyRequirement'); })).package.holes.map(({ id, type, location }) => ({ id, type, location })))
      .toEqual([{ id: 'H-S', type: 'SafetyRequirement', location: '/nodes/3/safety/hole' }]);
    expect(preview(S((r) => { r['exclusions'] = hole('H-X', 'Decision'); })).package.holes.map(({ id, type, location }) => ({ id, type, location })))
      .toEqual([{ id: 'H-X', type: 'Decision', location: '/nodes/3/exclusions/hole' }]);
  });

  test('R1-H03: the authored exclusion edge remains; a group reading a marked output is marked', () => {
    expect(normal(S_X((r) => { r['indication'] = hole('H-I', 'Decision'); })).dependencyEdges).toContainEqual({ reader: 'r.demo', read: 'p.demo', locations: ['/nodes/3/exclusions/0'] });
    // FP §7 propagation through a group element (prerequisites read the holed applicability).
    const p = preview(S((r, src) => { src['applicability']['expr'] = hole('H-A', 'Decision'); r['prerequisites'] = [{ ref: 'applicability' }]; }));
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
      const src = read(join(PA, `artifacts/R1/${name}-education.sketch.ppl.json`));
      const id = src.nodes[0].id as string;
      const n = normal(src);
      expect(n.wellFormed).toBe(true);
      expect(diags(n).map((d) => d.code)).toEqual(Array(5).fill('UNRESOLVED_AUTHORING_HOLE'));
      expect(new Set(diags(n).map((d) => (d as { hole: string }).hole))).toEqual(new Set(['H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-EDU-SAFETY', 'H-SCOPE']));
      expect(n.dependencyEdges).toEqual([{ reader: id, read: 'applicability', locations: ['/nodes/0/indication'] }]);
      const p = preview(src);
      expect(markerMap(p.package)).toEqual({
        applicability: ['H-SCOPE'],
        [`${id}.indication`]: ['H-EDU-INDICATION', 'H-SCOPE'],
        [`${id}.prerequisites`]: ['H-EDU-PREREQUISITES'],
        [`${id}.exclusions`]: ['H-EDU-EXCLUSIONS'],
        [`${id}.baseEligibility`]: ['H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-SCOPE'],
        [`${id}.disposition`]: ['H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-EDU-SAFETY', 'H-SCOPE'],
      });
      expect(p.package.inspectable[`${id}.action`]).toEqual({ kind: 'Education', text: src.nodes[0].action.text, cites: src.nodes[0].action.cites });
    });
  }
});

describe('R1-X01/X02: compiled differences', () => {
  const strip = (p: CompiledPackage, drop: (d: any) => any) => ({ ...p, declarations: p.declarations.map((d) => (d.id === 'r.demo' ? drop(d) : d)) });

  test('R1-X01: text and citation edit changes only the action content (and the added reference)', () => {
    const before = normal(S()).package;
    const after = normal(S((r, p) => { r['action'] = { kind: 'Education', text: 'Edited synthetic text', cites: ['src.x'] }; p['references'] = [SRC_X]; })).package;
    expect(rec(after).action).toEqual({ kind: 'Education', text: 'Edited synthetic text', cites: ['src.x'] });
    expect(after.references.map((r) => r.id)).toEqual(['src.x']);
    const noAction = (d: any) => ({ ...d, action: null });
    expect({ ...strip(after, noAction), references: [] }).toEqual({ ...strip(before, noAction), references: [] });
    expect(after.dependencyEdges).toEqual(before.dependencyEdges);
    expect([after.packageId, rec(after).id]).toEqual([before.packageId, rec(before).id]);
  });

  test('R1-X02: exclusions [p.demo] → [] removes the r.demo → p.demo edge; everything else but r.demo.exclusions is unchanged', () => {
    const before = normal(S_X()).package;
    const after = normal(S_X((r) => { r['exclusions'] = []; })).package;
    expect(rec(before).exclusions.elements).toHaveLength(1);
    expect(rec(after).exclusions).toEqual({ kind: 'elements', elements: [], location: '/nodes/3/exclusions' });
    expect(before.dependencyEdges.filter((e) => !(e.reader === 'r.demo' && e.read === 'p.demo'))).toEqual(after.dependencyEdges);
    expect(after.dependencyEdges).toContainEqual({ reader: 'r.demo', read: 'applicability', locations: ['/nodes/3/indication'] });
    const byId = (p: CompiledPackage) => Object.fromEntries(p.declarations.map((d) => [d.id, d.id === 'r.demo' ? { ...d, exclusions: null } : d]));
    expect(byId(after)).toEqual(byId(before));
    expect(rec(after).action).toEqual(rec(before).action);
  });
});

describe('R1-O01..O03: declaration-order invariance', () => {
  /** S with r.demo2 (P13: different id, text and cites; same expressions) and the reference it cites. */
  const twoRecs = (edit: (r: Src) => void = () => {}): Src => S((r, p) => {
    edit(r);
    p['references'] = [SRC_X];
    p['nodes'].push({ ...structuredClone(R_DEMO), id: 'r.demo2', action: { kind: 'Education', text: 'Second synthetic education action', cites: ['src.x'] } });
  });
  /** Reverse nodes (which also swaps the two Recommendations) and reverse member order inside each Recommendation. */
  const permute = (src: Src): { src: Src; map: (ptr: string) => string } => {
    const n = src['nodes'].length;
    const nodes = [...src['nodes']].reverse().map((d: Src) => (d['kind'] === 'Recommendation' ? Object.fromEntries(Object.entries(d).reverse()) : d));
    return { src: { ...src, nodes }, map: (s) => s.replace(/^\/nodes\/(\d+)/, (_, i) => `/nodes/${n - 1 - Number(i)}`) };
  };
  /** Map every location in a JSON value; location lists compared as sets. */
  const remap = (v: unknown, map: (s: string) => string): unknown =>
    typeof v === 'string' ? map(v)
      : Array.isArray(v) ? (v.every((x) => typeof x === 'string' && x.startsWith('/')) ? v.map((x) => map(x as string)).sort() : v.map((x) => remap(x, map)))
        : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, remap(x, map)])) : v;

  test('R1-O01: normal and preview packages identical up to mapped locations; same declaration order', () => {
    for (const mode of [compile, compilePreview]) {
      const a = mode(twoRecs()) as { package: CompiledPackage };
      const { src, map } = permute(twoRecs());
      const b = mode(src) as { package: CompiledPackage };
      expect(b.package.declarations.map((d) => d.id)).toEqual(a.package.declarations.map((d) => d.id));
      expect(new Set(b.package.dependencyEdges.map((e) => `${e.reader} → ${e.read}`))).toEqual(new Set(a.package.dependencyEdges.map((e) => `${e.reader} → ${e.read}`)));
      expect(remap(b.package, map)).toEqual(remap(a.package, (s) => s));
    }
  });

  test('R1-O01 with holes: same hole diagnostics (mapped) and markers', () => {
    const holed = () => twoRecs((r) => { r['safety'] = hole('H-S', 'SafetyRequirement'); });
    const { src, map } = permute(holed());
    expect(diags(normal(src)).map((d) => ({ ...d, location: map(d.location) }))).toEqual(diags(normal(holed())));
    expect(preview(src).package.markers).toEqual(preview(holed()).package.markers);
  });

  test('R1-O02: permuted exclusion operands give the same edges as sets', () => {
    const ex = (ops: Src[]) => S((r) => { r['exclusions'] = ops; });
    const a = normal(ex([{ ref: 'p.demo' }, { ref: 'applicability' }])).package;
    const b = normal(ex([{ ref: 'applicability' }, { ref: 'p.demo' }])).package;
    const sets = (p: CompiledPackage) => p.dependencyEdges.map((e) => ({ ...e, locations: e.locations.map((l) => l.replace(/exclusions\/\d/, 'exclusions/*')).sort() }));
    expect(sets(b)).toEqual(sets(a));
    expect(new Set(rec(b).exclusions.elements.map((e: any) => e.target))).toEqual(new Set(rec(a).exclusions.elements.map((e: any) => e.target)));
  });

  test('R1-O03: the same diagnostic with its location mapped', () => {
    const bad = () => twoRecs((r) => { r['indication'] = { ref: 'p.none' }; });
    const { src, map } = permute(bad());
    expect(diags(normal(bad()))).toEqual([{ code: 'UNDEFINED_REFERENCE', location: '/nodes/3/indication/ref' }]);
    for (const mode of [compile, compilePreview]) {
      expect(diags(mode(src) as CompileFailure).map((d) => ({ ...d, location: map(d.location) }))).toEqual(diags(mode(bad()) as CompileFailure));
    }
  });
});

describe('explicit refusal by program-evaluating entry points (no silent skipping)', () => {
  // R4 retired the refusal on the normal paths (they now evaluate a complete Recommendation, see
  // recommendation-execution.test.ts); preview Recommendation evaluation is still refused.
  const REFUSAL = /Recommendation declaration\(s\) r\.demo; Recommendation preview evaluation is not implemented/;
  const supplied = new Map([['q.demo', { status: 'Known' as const, value: true, supportingEvidenceIds: [] }]]);
  const normalPkg = () => normal(S()).package;
  const previewPkg = () => preview(S((r) => { r['safety'] = hole('H-S', 'SafetyRequirement'); })).package;

  test('supplied-results execution: preview INVALID_PACKAGE; normal executes (R4)', () => {
    const r = experimentalExecutePreviewWithSuppliedQueryResults(previewPkg(), supplied);
    expect(r.outcome).toBe('ExecutionInputError');
    expect((r as unknown as { errors: unknown[] }).errors).toEqual([{ code: 'INVALID_PACKAGE', message: expect.stringMatching(REFUSAL) }]);
    const n = experimentalExecuteWithSuppliedQueryResults(normalPkg(), supplied);
    expect(n.outcome).toBe('Executed');
    expect((n as unknown as { outputs: Record<string, unknown> }).outputs['r.demo']).toBeDefined();
    // Control: the same program without r.demo executes.
    expect(experimentalExecuteWithSuppliedQueryResults(normal(G()).package, supplied).outcome).toBe('Executed');
  });

  test('raw-record execution: preview configuration error; normal executes (R4)', () => {
    expect(() => experimentalExecutePreviewFromRawRecords(previewPkg(), scenario('affirmed'))).toThrow(RawPreviewConfigurationError);
    expect(() => experimentalExecutePreviewFromRawRecords(previewPkg(), scenario('affirmed'))).toThrow(REFUSAL);
    // A complete Recommendation in a preview package is refused too.
    expect(() => experimentalExecutePreviewFromRawRecords(preview(S()).package, scenario('affirmed'))).toThrow(REFUSAL);
    expect(experimentalExecuteFromRawRecords(normalPkg(), scenario('affirmed')).outputs['r.demo']).toBeDefined();
    expect(experimentalExecuteFromRawRecords(normal(G()).package, scenario('affirmed')).outcome).toBe('Executed');
  });

  test('assessment reevaluation no longer refuses a Recommendation package; it fails on the transition instead (R4)', () => {
    const run = () => experimentalReevaluateAssessmentTransition({ package: normalPkg(), query: 'q.demo', transition: {} as never, subject: 's', contextEpisode: null as never, contextEncounter: null as never });
    expect(run).toThrow(AssessmentReevaluationConfigurationError);
    expect(run).toThrow(/transition must be an output of experimentalNextAssessmentInput/);
  });
});
