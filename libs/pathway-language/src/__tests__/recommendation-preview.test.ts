/**
 * EXPERIMENTAL, NONCLINICAL. Recommendation preview integration (provider-assessment-loop R5).
 *
 * Expected results are written from accepted R1 (artifacts/R1.md §3 output, §4 preview marking, §5
 * sketch marker sets, §6.4 H01–H05) before the implementation ran, on LABELLED TEST COPIES of the
 * synthetic programs. No clinical hole is filled; the two source sketches are read unchanged. An
 * authoring marker is never patient uncertainty, an empty group, or "no safety checks declared".
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  experimentalCompile as compile,
  experimentalCompilePreview as compilePreview,
  experimentalExecuteFromRawRecords as executeRaw,
  experimentalExecutePreviewFromRawRecords as previewRaw,
  experimentalExecutePreviewWithSuppliedQueryResults as previewSupplied,
  experimentalExecuteWithSuppliedQueryResults as executeSupplied,
  RawExecutionConfigurationError,
  RawPreviewConfigurationError,
  type CompiledPackage,
  type JsonValue,
  type NodeRef,
  type PreviewPackage,
  type SuppliedEvidence,
} from '../index';
import { run as tryPpl, EXIT } from '../try/try-ppl';
import { scenarioInput } from '../try/try-ppl';
import { CTX, program, rev, snap, type J } from './support/s6-records';

const ROOT = join(__dirname, '../..');
const PA = join(ROOT, '../../docs/superpowers/records/pathway-language/provider-assessment-loop');
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const json = <T>(v: T): T => JSON.parse(JSON.stringify(v));
type Src = { [k: string]: any };

// ---------- R1 §6.3 / §6.4 programs (labelled test copies)

const TEXT = 'Synthetic education action: NOT clinical advice';
const R_DEMO = {
  id: 'r.demo', kind: 'Recommendation', action: { kind: 'Education', text: TEXT },
  indication: { ref: 'p.demo' }, prerequisites: [], exclusions: [],
  safety: { policy: 'nonclinical-no-safety-checks@0' }, review: 'clinician_required',
};
const hole = (id: string, type = 'Decision') => ({ hole: { id, type, explains: `R5 test hole ${id}` } });
const G = (): Src => read(join(ROOT, 'try/gerd/synthetic.ppl.json'));
const S = (edit: (r: Src, p: Src) => void = () => {}): Src => {
  const p = G();
  const r = structuredClone(R_DEMO) as Src;
  p['nodes'].push(r);
  edit(r, p);
  return p;
};
const S_X = (edit: (r: Src, p: Src) => void = () => {}) => S((r, p) => { r['indication'] = { all: [] }; r['exclusions'] = [{ ref: 'p.demo' }]; edit(r, p); });
const H01 = () => S((r) => { r['indication'] = hole('H-I'); });
const H02 = () => S((r) => { r['safety'] = hole('H-S', 'SafetyRequirement'); });
const H03 = () => S_X((r) => { r['indication'] = hole('H-I'); });
const H04 = () => S((r) => { r['exclusions'] = hole('H-X'); });
const H05 = () => S((_r, p) => { p['applicability']['expr'] = hole('H-A'); });
const HP = () => S((r) => { r['prerequisites'] = hole('H-P'); });
/** An unrelated hole elsewhere (Finding urgency), so the program is a PreviewPackage with a complete r.demo. */
const unrelated = (src: Src) => { src['nodes'].find((n: Src) => n['id'] === 'f.demo')['urgency'] = hole('H-U', 'UrgencyRequirement'); return src; };

function preview(src: Src): PreviewPackage {
  const c = compilePreview(src as JsonValue);
  if (c.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(c));
  return c.package;
}
function normal(src: Src): CompiledPackage {
  const c = compile(src as JsonValue);
  if (c.outcome !== 'Compiled') throw new Error(JSON.stringify(c.diagnostics));
  return c.package;
}
const SCENARIOS = ['affirmed', 'conflicting', 'corrected', 'denied', 'missing', 'other-encounter', 'other-episode', 'patient-report', 'retracted'];
const scenario = (name: string) => scenarioInput(read(join(ROOT, `try/gerd/scenarios/${name}.json`))).input;
const raw = (src: Src, sc: string) => previewRaw(preview(src), scenario(sc));
const SUPPLIED: { [s: string]: SuppliedEvidence } = {
  affirmed: { status: 'Known', value: true, supportingEvidenceIds: ['s1/r1@1'] },
  denied: { status: 'Known', value: false, supportingEvidenceIds: ['s1/r2@1'] },
  missing: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] },
};
const supplied = (src: Src, sc: string) => {
  const r = previewSupplied(preview(src), new Map([['q.demo', SUPPLIED[sc]!]]));
  if (r.outcome !== 'Executed') throw new Error(JSON.stringify(r));
  return r;
};

// ---------- expected-value notation

const n = (label: string): NodeRef => {
  const m = /^([^/]+)\/([^@]+)@(.+)$/.exec(label)!;
  return { revision: { source: m[1]!, localId: m[2]!, revision: m[3]! } };
};
/** ['T', ids] | ['F', ids] | ['U:Missing', ids] | ['M', holes]. */
type C = [string, string[]];
const dv = (v: string) => (v === 'T' ? { value: 'True' } : v === 'F' ? { value: 'False' } : { value: 'Unknown', causes: v.slice(2).split(',') });
const comp = <R>([v, xs]: C, ref: (s: string) => R) =>
  v === 'M' ? { marker: { holes: xs } } : v.startsWith('U') ? { decision: dv(v), candidateEvidenceIds: xs.map(ref) } : { decision: dv(v), supportingEvidenceIds: xs.map(ref) };
const POLICY = { policy: 'nonclinical-no-safety-checks@0', status: 'NoChecksDeclared' };
interface Row {
  a?: C;
  l: C;
  i: C;
  p: C;
  x: C;
  base: C;
  safety?: object;
  disposition: object;
  unresolved?: string[];
}
const M = (...holes: string[]): C => ['M', holes];
const expected = <R>(row: Row, ref: (s: string) => R, pkg = 'trial.gerd.synthetic-assessment', id = 'r.demo') => ({
  identity: { package: pkg, recommendation: id },
  action: { kind: 'Education', text: TEXT, cites: [] },
  applicability: comp(row.a ?? ['T', []], ref),
  indicationLocal: comp(row.l, ref),
  indication: comp(row.i, ref),
  prerequisites: comp(row.p, ref),
  exclusions: comp(row.x, ref),
  baseEligibility: row.base[0] === 'M' ? { marker: { holes: row.base[1] } } : dv(row.base[0]),
  unresolvedComponents: row.unresolved ?? [],
  selection: 'NotInChoice',
  safety: row.safety ?? POLICY,
  disposition: row.disposition,
  reviewRequirement: 'Clinician',
  finalization: 'NotSupported',
});
const marker = (...holes: string[]) => ({ marker: { holes } });
const T_ = (...ids: string[]): C => ['T', ids];
const F_ = (...ids: string[]): C => ['F', ids];

// R1 §6.4, scenario affirmed (q.demo Known(true) [s1/r1@1]); plus each whole-hole position.
const H_CASES: [string, () => Src, Row][] = [
  ['H01 indication hole', H01, { l: M('H-I'), i: M('H-I'), p: T_(), x: F_(), base: M('H-I'), disposition: marker('H-I') }],
  ['H02 safety hole', H02, { l: T_('s1/r1@1'), i: T_('s1/r1@1'), p: T_(), x: F_(), base: T_(), safety: marker('H-S'), disposition: marker('H-S') }],
  ['H03 S_X + indication hole: X True visible, disposition still marked', H03, { l: M('H-I'), i: M('H-I'), p: T_(), x: T_('s1/r1@1'), base: M('H-I'), disposition: marker('H-I') }],
  ['H04 exclusions whole-group hole', H04, { l: T_('s1/r1@1'), i: T_('s1/r1@1'), p: T_(), x: M('H-X'), base: M('H-X'), disposition: marker('H-X') }],
  ['H05 applicability hole', H05, { a: M('H-A'), l: T_('s1/r1@1'), i: M('H-A'), p: T_(), x: F_(), base: M('H-A'), disposition: marker('H-A') }],
  ['prerequisites whole-group hole', HP, { l: T_('s1/r1@1'), i: T_('s1/r1@1'), p: M('H-P'), x: F_(), base: M('H-P'), disposition: marker('H-P') }],
];

describe('R1 §6.4 H01–H05 and each whole-hole position, raw preview (scenario affirmed)', () => {
  test.each(H_CASES)('%s', (_c, src, row) => {
    const r = raw(src(), 'affirmed');
    expect(json(r.outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });
  test.each(H_CASES)('%s, supplied preview (fixture IDs)', (_c, src, row) => {
    expect(json(supplied(src(), 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, (s) => s)));
  });
  test('H01/H05 controls: f.demo True unmarked under H01; f.demo marked [H-A] under H05', () => {
    expect(json(raw(H01(), 'affirmed').outputs['f.demo'])).toStrictEqual({ status: { value: 'True' }, supportingEvidenceIds: [n('s1/r1@1')] });
    expect(json(raw(H05(), 'affirmed').outputs['f.demo'])).toStrictEqual({ status: { marker: { holes: ['H-A'] } } });
  });
  test('evaluated markers equal the package’s static markers (R2) for all five outputs', () => {
    for (const [, src] of H_CASES) {
      const pkg = preview(src());
      const r = previewRaw(pkg, scenario('affirmed'));
      const o = r.outputs['r.demo'] as Src;
      const got = [['indication', o['indication']], ['prerequisites', o['prerequisites']], ['exclusions', o['exclusions']], ['baseEligibility', o['baseEligibility']], ['disposition', o['disposition']]]
        .filter(([, v]) => 'marker' in v).map(([k, v]) => ({ output: `r.demo.${k}`, holes: v.marker.holes })).sort((x, y) => (x.output < y.output ? -1 : 1));
      expect(json(got)).toStrictEqual(json(pkg.markers.filter((m) => m.output.startsWith('r.demo.'))));
    }
  });
});

describe('multiple holes, upstream holes, patient Unknown and decisive values beside holes', () => {
  test('indication + prerequisites + safety holes: base [H-I, H-P] (no safety); disposition adds H-S', () => {
    const src = S((r) => { r['indication'] = hole('H-I'); r['prerequisites'] = hole('H-P'); r['safety'] = hole('H-S', 'SafetyRequirement'); });
    const row: Row = { l: M('H-I'), i: M('H-I'), p: M('H-P'), x: F_(), base: M('H-I', 'H-P'), safety: marker('H-S'), disposition: marker('H-I', 'H-P', 'H-S') };
    expect(json(raw(src, 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('an upstream query hole reaches the indication through p.demo (whole-contract hole H-Q)', () => {
    const src = S((_r, p) => { p['nodes'][0]['contract'] = { hole: { id: 'H-Q', type: 'EvidenceSelectionContract<Boolean>', explains: 'R5 test' } }; delete p['nodes'][0]['assessment']; });
    const row: Row = { l: M('H-Q'), i: M('H-Q'), p: T_(), x: F_(), base: M('H-Q'), disposition: marker('H-Q') };
    expect(json(raw(src, 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
    const s = previewSupplied(preview(src), new Map());
    expect(json((s as { outputs: Src }).outputs['r.demo'])).toStrictEqual(json(expected(row, (x) => x)));
  });

  test('an upstream query hole in an exclusion element marks only the exclusions chain', () => {
    const src = S((r, p) => {
      p['nodes'][0]['contract'] = { hole: { id: 'H-Q', type: 'EvidenceSelectionContract<Boolean>', explains: 'R5 test' } }; delete p['nodes'][0]['assessment'];
      r['indication'] = { all: [] };
      r['exclusions'] = [{ ref: 'p.demo' }];
    });
    const row: Row = { l: T_(), i: T_(), p: T_(), x: M('H-Q'), base: M('H-Q'), disposition: marker('H-Q') };
    expect(json(raw(src, 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('patient Unknown beside a safety hole: I Unknown(Missing) and unresolved; disposition only the marker', () => {
    const row: Row = { l: ['U:Missing', []], i: ['U:Missing', []], p: T_(), x: F_(), base: ['U:Missing', []], safety: marker('H-S'), disposition: marker('H-S'), unresolved: ['indication'] };
    expect(json(raw(H02(), 'missing').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
    expect(json(supplied(H02(), 'missing').outputs['r.demo'])).toStrictEqual(json(expected(row, (s) => s)));
  });

  test('patient Unknown beside an exclusion hole: the two stay distinguishable', () => {
    const row: Row = { l: ['U:Missing', []], i: ['U:Missing', []], p: T_(), x: M('H-X'), base: M('H-X'), disposition: marker('H-X'), unresolved: ['indication'] };
    expect(json(raw(H04(), 'missing').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('False indication beside a safety hole: base False is evaluated; disposition stays marked (no NOT_INDICATED)', () => {
    const row: Row = { l: F_('s1/r2@1'), i: F_('s1/r2@1'), p: T_(), x: F_(), base: F_(), safety: marker('H-S'), disposition: marker('H-S') };
    expect(json(raw(H02(), 'denied').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('False indication beside an exclusion hole: base and disposition stay marked (a decisive False never removes a marker)', () => {
    const row: Row = { l: F_('s1/r2@1'), i: F_('s1/r2@1'), p: T_(), x: M('H-X'), base: M('H-X'), disposition: marker('H-X') };
    expect(json(raw(H04(), 'denied').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('established exclusion beside a safety hole: X True and base False evaluated; disposition marked, not Withheld', () => {
    const row: Row = { l: T_(), i: T_(), p: T_(), x: T_('s1/r1@1'), base: F_(), safety: marker('H-S'), disposition: marker('H-S') };
    expect(json(raw(S_X((r) => { r['safety'] = hole('H-S', 'SafetyRequirement'); }), 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('intentionally empty groups stay True/False with empty support; group holes are markers', () => {
    const o = json(raw(H02(), 'affirmed').outputs['r.demo']) as Src;
    expect(o['prerequisites']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [] });
    expect(o['exclusions']).toStrictEqual({ decision: { value: 'False' }, supportingEvidenceIds: [] });
    expect((json(raw(HP(), 'affirmed').outputs['r.demo']) as Src)['prerequisites']).toStrictEqual({ marker: { holes: ['H-P'] } });
  });
});

describe('preview traces (R1 §3 entries with markers)', () => {
  const entries = (src: Src, sc = 'affirmed') => raw(src, sc).trace.filter((e) => e.output.startsWith('r.demo.'));
  test('H01: five entries, markers as results, no disposition rule claimed', () => {
    const t = entries(H01());
    expect(t.map(({ output, source, result }) => ({ output, source, result }))).toStrictEqual([
      { output: 'r.demo.indication', source: '/nodes/3/indication', result: 'Marker[H-I]' },
      { output: 'r.demo.prerequisites', source: '/nodes/3/prerequisites', result: 'True' },
      { output: 'r.demo.exclusions', source: '/nodes/3/exclusions', result: 'False' },
      { output: 'r.demo.baseEligibility', source: '/nodes/3', result: 'Marker[H-I]' },
      { output: 'r.demo.disposition', source: '/nodes/3', result: 'Marker[H-I]' },
    ]);
    expect(t[0]!.steps.map((s) => [s.form, s.uses])).toStrictEqual([['hole', ['H-I']], ['ref', ['applicability']]]);
    expect(t[0]!.because).toMatch(/authoring hole\(s\) H-I: incomplete authoring, not patient uncertainty/);
    expect(t[0]!.because).toMatch(/bound by the compiler/);
    expect(t[4]!.because).toMatch(/^No disposition rule ran/);
    expect(t[4]!.because).not.toMatch(/row \d/);
  });
  test('H02: base eligibility evaluated without safety; disposition says the safety hole is not NoChecksDeclared', () => {
    const t = entries(H02());
    expect(t[3]!.result).toBe('True');
    expect(t[3]!.because).toMatch(/Safety is not part of base eligibility/);
    expect(t[4]!.result).toBe('Marker[H-S]');
    expect(t[4]!.because).toMatch(/safety is authoring hole H-S: no safety requirement is authored, which is not NoChecksDeclared, and no safety assessment ran/);
    expect(t[4]!.because).not.toMatch(/declares no checks/);
  });
  test('H03: the disposition notes X = True stays reported without removing the marker', () => {
    expect(entries(H03())[4]!.because).toMatch(/X = True stays reported on exclusions; it does not remove the marker/);
  });
  test('H04: the whole-group hole is a traced step at its hole member; never an empty group', () => {
    const x = entries(H04())[2]!;
    expect(x.result).toBe('Marker[H-X]');
    expect(x.steps.map((s) => [s.source, s.form, s.uses])).toStrictEqual([['/nodes/3/exclusions/hole', 'hole', ['H-X']]]);
    expect(x.because).toMatch(/whole-group authoring hole \(H-X\); not an empty group/);
  });
  test('existing outputs and traces are unchanged when a holed Recommendation is added (H05 program, every scenario)', () => {
    const base = () => S((_r, p) => { p['applicability']['expr'] = hole('H-A'); p['nodes'].pop(); });
    for (const sc of SCENARIOS) {
      const a = json(raw(H05(), sc)) as Src;
      const b = json(raw(base(), sc)) as Src;
      delete a['outputs']['r.demo'];
      a['trace'] = a['trace'].filter((e: Src) => !e.output.startsWith('r.demo.'));
      a['markers'] = a['markers'].filter((m: Src) => !m.output.startsWith('r.demo.'));
      delete a['inspectable']['r.demo.action'];
      expect(a).toStrictEqual(b);
    }
  });
});

describe('complete Recommendations inside a PreviewPackage equal normal mode', () => {
  test.each(SCENARIOS)('raw %s: r.demo and its trace entries identical to normal execution (unrelated H-U)', (sc) => {
    const p = raw(unrelated(S()), sc);
    const nm = executeRaw(normal(S()), scenario(sc));
    expect(json(p.outputs['r.demo'])).toStrictEqual(json(nm.outputs['r.demo']));
    const rt = (t: typeof p.trace) => json(t).filter((e) => e.output.startsWith('r.demo.'));
    expect(rt(p.trace)).toStrictEqual(rt(nm.trace));
  });
  test.each(Object.keys(SUPPLIED))('supplied %s: identical to normal execution', (sc) => {
    const p = supplied(unrelated(S()), sc);
    const nm = executeSupplied(normal(S()), new Map([['q.demo', SUPPLIED[sc]!]]));
    expect(json(p.outputs['r.demo'])).toStrictEqual(json((nm as { outputs: Src }).outputs['r.demo']));
  });
  test('mixed program: complete r.demo unaffected by a holed r.h beside it', () => {
    const src = S((_r, p) => { p['nodes'].push({ ...structuredClone(R_DEMO), id: 'r.h', safety: hole('H-S', 'SafetyRequirement') }); });
    for (const sc of SCENARIOS) {
      const r = json(raw(src, sc).outputs) as Src;
      expect(r['r.demo']).toStrictEqual(json(executeRaw(normal(S()), scenario(sc)).outputs['r.demo']));
      expect(r['r.h']['disposition']).toStrictEqual({ marker: { holes: ['H-S'] } });
      expect(r['r.h']['safety']).toStrictEqual({ marker: { holes: ['H-S'] } });
      const { identity: _i, safety: _s, disposition: _d, ...rest } = r['r.h'];
      const { identity: _j, safety: _t, disposition: _e, ...same } = r['r.demo'];
      expect(rest).toStrictEqual(same);
    }
  });
});

describe('R1 §5 source sketches (supplied-results preview; zero queries)', () => {
  const SKETCH = (f: string) => read(join(PA, 'artifacts/R1', f));
  test.each([
    ['gerd-education.sketch.ppl.json', 'r.gerd.small-frequent-meals'],
    ['uti-education.sketch.ppl.json', 'r.uti.hydration-education'],
  ])('%s: every component marked with the exact §5 sets; action verbatim', (file, id) => {
    const src = SKETCH(file);
    const r = previewSupplied(preview(src), new Map());
    if (r.outcome !== 'Executed') throw new Error(JSON.stringify(r));
    const o = json(r.outputs[id]) as Src;
    const action = src['nodes'].find((x: Src) => x['id'] === id)['action'];
    expect(o).toStrictEqual({
      identity: { package: src['package']['id'], recommendation: id },
      action: { kind: 'Education', text: action['text'], cites: action['cites'] },
      applicability: marker('H-SCOPE'),
      indicationLocal: marker('H-EDU-INDICATION'),
      indication: marker('H-EDU-INDICATION', 'H-SCOPE'),
      prerequisites: marker('H-EDU-PREREQUISITES'),
      exclusions: marker('H-EDU-EXCLUSIONS'),
      baseEligibility: marker('H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-SCOPE'),
      unresolvedComponents: [],
      selection: 'NotInChoice',
      safety: marker('H-EDU-SAFETY'),
      disposition: marker('H-EDU-EXCLUSIONS', 'H-EDU-INDICATION', 'H-EDU-PREREQUISITES', 'H-EDU-SAFETY', 'H-SCOPE'),
      reviewRequirement: 'Clinician',
      finalization: 'NotSupported',
    });
  });
  test('raw preview of a sketch stays rejected (zero queries, R1-G2)', () => {
    const pkg = preview(SKETCH('gerd-education.sketch.ppl.json'));
    expect(() => previewRaw(pkg, scenario('affirmed'))).toThrow(RawPreviewConfigurationError);
    expect(() => previewRaw(pkg, scenario('affirmed'))).toThrow(/the package has 0/);
  });
  test('normal compilation still rejects the sketches with five authoring holes', () => {
    const c = compile(SKETCH('gerd-education.sketch.ppl.json') as JsonValue);
    expect(c.outcome).toBe('CompileFailure');
    expect((c.diagnostics as readonly { code: string }[]).map((d) => d.code)).toStrictEqual(Array(5).fill('UNRESOLVED_AUTHORING_HOLE'));
  });
});

// ---------- multi-query raw preview (builders from the existing raw multi-query suites)

const BASE: J = program().nodes[0].contract;
const contract = (o: { sources?: string[]; kinds?: string[] } = {}): J => ({
  ...BASE,
  retrieve: { ...BASE.retrieve, ...(o.sources ? { sources: o.sources } : {}) },
  admissible: { ...BASE.admissible, ...(o.kinds ? { assertionKind: { in: o.kinds } } : {}) },
});
const query = (id: string, c: J): J => ({ id, kind: 'EvidenceQuery', subject: 'patient', output: 'Evidence<Boolean>', contract: c });
const rec = (id: string, over: J): J => ({ ...structuredClone(R_DEMO), id, indication: { all: [] }, ...over });
const HOLED = { hole: { id: 'H-QC', type: 'EvidenceSelectionContract<Boolean>', explains: 'R5 test' } };
const multi = (o: { a?: J; b?: J; c?: J; recs?: J[] } = {}): J => ({
  ...program(),
  package: { id: 'test.r5.multi', state: 'Draft' },
  nodes: [
    query('qa', o.a ?? contract()),
    query('qb', o.b ?? contract()),
    query('qc', o.c ?? HOLED),
    { id: 'pa', kind: 'Predicate', expr: { evidenceValue: { ref: 'qa' } } },
    { id: 'pb', kind: 'Predicate', expr: { evidenceValue: { ref: 'qb' } } },
    { id: 'pc', kind: 'Predicate', expr: { evidenceValue: { ref: 'qc' } } },
    ...(o.recs ?? []),
  ],
});
const runMulti = (src: J, revisions: J[]) => previewRaw(preview(src), { ...CTX, revisions: revisions as JsonValue[], retractions: [], snapshot: snap() });
const node = (localId: string, revision = '1', source = 's1'): NodeRef => ({ revision: { source, localId, revision } });

describe('raw multi-query preview: each Recommendation reads its own query evidence', () => {
  test('r.a (qa, complete) evaluates; r.b (qc, holed) is marked; r.x excludes on qb', () => {
    const src = multi({ a: contract({ sources: ['s1'] }), b: contract({ sources: ['s2'] }), recs: [rec('r.a', { indication: { ref: 'pa' } }), rec('r.b', { indication: { ref: 'pc' } }), rec('r.x', { exclusions: [{ ref: 'pb' }] })] });
    const r = runMulti(src, [rev('r1'), rev('r2', {}, 's2')]);
    expect(r.scope).toBe('multi-query-program-preview-from-raw-records');
    const o = json(r.outputs) as Src;
    expect(o['r.a']['indication']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [node('r1')] });
    expect(o['r.a']['disposition']).toStrictEqual({ value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] });
    expect(o['r.b']['indication']).toStrictEqual({ marker: { holes: ['H-QC'] } });
    expect(o['r.b']['disposition']).toStrictEqual({ marker: { holes: ['H-QC'] } });
    expect(o['r.x']['exclusions']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [node('r2', '1', 's2')] });
    expect(o['r.x']['disposition']).toStrictEqual({ value: 'Withheld', reason: 'EXCLUSION_ESTABLISHED', qualifications: [] });
  });

  test('distinct NodeRefs with colliding labels survive preview', () => {
    const src = multi({ b: contract({ kinds: ['ClinicianDocumented', 'PatientReport'] }), recs: [rec('r.b', { indication: { ref: 'pb' } }), rec('r.h', { indication: { ref: 'pc' } })] });
    const r = runMulti(src, [rev('a@1'), rev('a', { revision: '1@1', assertionKind: 'PatientReport' })]);
    expect((json(r.outputs['r.b']) as Src)['indication']['supportingEvidenceIds']).toStrictEqual([node('a', '1@1'), node('a@1')]);
  });

  test('variant digests survive preview (conflicting payload variants on qa)', () => {
    const src = multi({ a: contract({ sources: ['s1'] }), recs: [rec('r.a', { exclusions: [{ ref: 'pa' }] })] });
    const r = runMulti(src, [rev('r11'), rev('r11', { assertion: 'Denied', provenance: { acquisition: 'a1', sourceRecordRef: 's1:r11' } })]);
    const x = (json(r.outputs['r.a']) as Src)['exclusions'];
    expect(x['decision']).toStrictEqual({ value: 'Unknown', causes: ['Conflicting'] });
    expect(x['candidateEvidenceIds']).toHaveLength(2);
    expect(x['candidateEvidenceIds'].every((c: NodeRef) => /^[0-9a-f]{64}$/.test(c.digest ?? ''))).toBe(true);
    expect(x['candidateEvidenceIds']).toStrictEqual(json((r as Src)['queryPreviewResults'].find((q: Src) => q.query === 'qa').queryEvidence.evidence.candidateEvidenceIds));
  });
});

describe('runner: preview Recommendation values and markers in their own section', () => {
  const { mkdtempSync, writeFileSync, rmSync } = require('node:fs') as typeof import('node:fs');
  const { tmpdir } = require('node:os') as typeof import('node:os');
  const dir = mkdtempSync(join(tmpdir(), 'r5-try-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const program_ = join(dir, 'r5-h02-test-copy.ppl.json');
  writeFileSync(program_, JSON.stringify(H02()));
  const scenarioPath = join(ROOT, 'try/gerd/scenarios/affirmed.json');
  test('text: marker disposition and safety hole, not a Finding and not NoChecksDeclared', () => {
    const r = tryPpl(['--program', program_, '--scenario', scenarioPath, '--preview'], ROOT);
    expect(r.code).toBe(EXIT.evaluated);
    const findings = r.stdout.slice(r.stdout.indexOf('\nFindings\n'), r.stdout.indexOf('\nRecommendations'));
    expect(findings).not.toContain('r.demo');
    expect(r.stdout).toContain('  r.demo  Marker[H-S]: authoring incomplete, no disposition rule ran (not patient uncertainty)');
    expect(r.stdout).toContain('    I True, P True, X False, base True');
    expect(r.stdout).toContain('    safety: Marker[H-S] (no safety requirement authored; not NoChecksDeclared); review: Clinician; finalization: NotSupported');
  });
  test('JSON: the structured preview output passes through unchanged', () => {
    const r = tryPpl(['--program', program_, '--scenario', scenarioPath, '--preview', '--json'], ROOT);
    expect(r.code).toBe(EXIT.evaluated);
    const j = JSON.parse(r.stdout);
    expect(j.execution.outputs['r.demo']).toStrictEqual(json(raw(H02(), 'affirmed').outputs['r.demo']));
  });
  test('normal mode still refuses the holed program at compile time (exit 1)', () => {
    const r = tryPpl(['--program', program_, '--scenario', scenarioPath], ROOT);
    expect(r.code).toBe(EXIT.compileRefused);
    expect(r.stdout).toContain('UNRESOLVED_AUTHORING_HOLE');
  });
});

describe('boundaries', () => {
  test('normal compilation rejects each whole-position hole; normal entry points reject PreviewPackages', () => {
    for (const [, src] of H_CASES) {
      const c = compile(src() as JsonValue);
      expect(c.outcome).toBe('CompileFailure');
      expect((c.diagnostics as readonly { code: string }[]).map((d) => d.code)).toStrictEqual(['UNRESOLVED_AUTHORING_HOLE']);
    }
    const p = preview(H02());
    expect(() => executeRaw(p as unknown as CompiledPackage, scenario('affirmed'))).toThrow(/preview packages are not executed here/);
    expect(executeSupplied(p as unknown as CompiledPackage, new Map([['q.demo', SUPPLIED['affirmed']!]])).outcome).toBe('ExecutionInputError');
  });
  test('preview entry points reject normal packages, copies and fabricated packages', () => {
    const p = preview(H02());
    const nm = normal(S());
    for (const fake of [json(p), { ...p }, nm]) {
      expect(() => previewRaw(fake as PreviewPackage, scenario('affirmed'))).toThrow(RawPreviewConfigurationError);
      expect(previewSupplied(fake as PreviewPackage, new Map([['q.demo', SUPPLIED['affirmed']!]])).outcome).toBe('ExecutionInputError');
    }
    expect(() => executeRaw(json(nm), scenario('affirmed'))).toThrow(RawExecutionConfigurationError);
  });
  test('results are detached and deeply frozen; package, scenario and supplied map unchanged', () => {
    const deepFrozen = (v: unknown): boolean => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));
    const pkg = preview(H02());
    const before = JSON.stringify(pkg);
    const input = scenario('conflicting');
    const inputBefore = JSON.stringify(input);
    const r = previewRaw(pkg, input);
    expect(deepFrozen(r)).toBe(true);
    expect(JSON.stringify(pkg)).toBe(before);
    expect(JSON.stringify(input)).toBe(inputBefore);
    const map = new Map([['q.demo', { status: 'Known' as const, value: true, supportingEvidenceIds: ['s1/r1@1', 's1/r1@1'] }]]);
    const s = previewSupplied(pkg, map);
    expect(deepFrozen(s)).toBe(true);
    expect(map.get('q.demo')!.supportingEvidenceIds).toStrictEqual(['s1/r1@1', 's1/r1@1']);
    expect(((s as { outputs: Src }).outputs['r.demo'] as Src)['indication']['supportingEvidenceIds']).toStrictEqual(['s1/r1@1']);
  });
});
