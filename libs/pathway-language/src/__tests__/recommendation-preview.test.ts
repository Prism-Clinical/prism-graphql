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
  compileText as compile,
  compileTextPreview as compilePreview,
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
import { after, demo, location, rDemo, undecided, type Clauses, type Demo } from './support/programs';
import { CTX, evidence, rev, snap, source as text, type J, type Rule } from './support/s6-records';
import { executeTyped, previewTyped } from './support/typed-records';

const ROOT = join(__dirname, '../..');
const PA = join(ROOT, '../../docs/superpowers/records/pathway-language/provider-assessment-loop');
const read = (p: string) => JSON.parse(readFileSync(p, 'utf8'));
const json = <T>(v: T): T => JSON.parse(JSON.stringify(v));
type Src = { [k: string]: any };
const TEXT = 'Synthetic education action: NOT clinical advice';

// ---------- R1 §6.3 / §6.4 programs (labelled test copies)

// P5.6: the programs are text. `S` is the GERD program with `r.demo` after it; an edit changes the clauses of `r.demo` (and the whole).
type Edit = (r: Clauses, d: Demo) => void;
/** Adds the undecided item to the program and gives back the words that name it. */
const hole = (d: Demo, id: string, type = 'Boolean') => { d.undecided.push(undecided(id, type, `explains 'R5 test hole ${id}'`)); return `undecided "${id}"`; };
/** A recommendation as it is written: its first line, then its clauses. */
const recText = (r: Clauses): string => Object.entries(r).flatMap(([k, c]) => (c === null ? [] : [k === 'head' ? c : `  ${c}`])).join('\n');
const past = (src: string, lead: string) => `x.ppl:${after(src, lead)}`;
const S = (edit?: Edit): string => demo(edit);
const S_X = (edit: Edit = () => {}) => S((r, d) => { r['indicated'] = 'indicated when true'; r['excluded'] = 'excluded when "p.demo"'; edit(r, d); });
const H01 = () => S((r, d) => { r['indicated'] = `indicated when ${hole(d, 'H-I')}`; });
const H02 = () => S((r, d) => { r['safety'] = `safety ${hole(d, 'H-S', 'Safety')}`; });
const H03 = () => S_X((r, d) => { r['indicated'] = `indicated when ${hole(d, 'H-I')}`; });
const H04 = () => S((r, d) => { hole(d, 'H-X', 'Conditions'); r['excluded'] = 'excluded when undecided list "H-X"'; });
const scopeHole: Edit = (_r, d) => { d.applicability = `applicability "applicability": ${hole(d, 'H-A')}`; };
const H05 = () => S(scopeHole);
const HP = () => S((r, d) => { hole(d, 'H-P', 'Conditions'); r['requires'] = 'requires undecided list "H-P"'; });
/** The evidence as one undecided item (H-Q). */
const queryHole = (d: Demo) => { d.statements[0] = `evidence "q.demo": ${hole(d, 'H-Q', 'Evidence')}`; };
/**
 * An unrelated hole elsewhere (the urgency of a second finding), so the program is a PreviewPackage with a complete r.demo.
 * It is written after `r.demo`, so that no line of `r.demo` moves and its trace positions can be compared with normal mode.
 */
const unrelated = (src: string) => `${src}\nfinding "f.unrelated": "p.demo"\n  label 'Unrelated finding (nonclinical)'\n  urgency undecided "H-U"\n\n${undecided('H-U', 'Urgency', "explains 'R5 test hole H-U'")}\n`;

function preview(src: string): PreviewPackage {
  const c = compilePreview(src, 'x.ppl');
  if (c.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(c));
  return c.package;
}
function normal(src: string): CompiledPackage {
  const c = compile(src, 'x.ppl');
  if (c.outcome !== 'Compiled') throw new Error(JSON.stringify(c.diagnostics));
  return c.package;
}
const SCENARIOS = ['affirmed', 'conflicting', 'corrected', 'denied', 'missing', 'other-encounter', 'other-episode', 'patient-report', 'retracted'];
const scenario = (name: string) => scenarioInput(read(join(ROOT, `try/gerd/scenarios/${name}.json`))).input;
const raw = (src: string, sc: string) => previewTyped(preview(src), scenario(sc));
const SUPPLIED: { [s: string]: SuppliedEvidence } = {
  affirmed: { status: 'Known', value: true, supportingEvidenceIds: ['s1/r1@1'] },
  denied: { status: 'Known', value: false, supportingEvidenceIds: ['s1/r2@1'] },
  missing: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] },
};
const supplied = (src: string, sc: string) => {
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
const H_CASES: [string, () => string, Row][] = [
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
      const r = previewTyped(pkg, scenario('affirmed'));
      const o = r.outputs['r.demo'] as Src;
      const got = [['indication', o['indication']], ['prerequisites', o['prerequisites']], ['exclusions', o['exclusions']], ['baseEligibility', o['baseEligibility']], ['disposition', o['disposition']]]
        .filter(([, v]) => 'marker' in v).map(([k, v]) => ({ output: `r.demo.${k}`, holes: v.marker.holes })).sort((x, y) => (x.output < y.output ? -1 : 1));
      expect(json(got)).toStrictEqual(json(pkg.markers.filter((m) => m.output.startsWith('r.demo.'))));
    }
  });
});

describe('multiple holes, upstream holes, patient Unknown and decisive values beside holes', () => {
  test('indication + prerequisites + safety holes: base [H-I, H-P] (no safety); disposition adds H-S', () => {
    const src = S((r, d) => { r['indicated'] = `indicated when ${hole(d, 'H-I')}`; hole(d, 'H-P', 'Conditions'); r['requires'] = 'requires undecided list "H-P"'; r['safety'] = `safety ${hole(d, 'H-S', 'Safety')}`; });
    const row: Row = { l: M('H-I'), i: M('H-I'), p: M('H-P'), x: F_(), base: M('H-I', 'H-P'), safety: marker('H-S'), disposition: marker('H-I', 'H-P', 'H-S') };
    expect(json(raw(src, 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('an upstream query hole reaches the indication through p.demo (whole-contract hole H-Q)', () => {
    const src = S((_r, d) => queryHole(d));
    const row: Row = { l: M('H-Q'), i: M('H-Q'), p: T_(), x: F_(), base: M('H-Q'), disposition: marker('H-Q') };
    expect(json(raw(src, 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
    const s = previewSupplied(preview(src), new Map());
    expect(json((s as { outputs: Src }).outputs['r.demo'])).toStrictEqual(json(expected(row, (x) => x)));
  });

  test('an upstream query hole in an exclusion element marks only the exclusions chain', () => {
    const src = S_X((_r, d) => queryHole(d));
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
    expect(json(raw(S_X((r, d) => { r['safety'] = `safety ${hole(d, 'H-S', 'Safety')}`; }), 'affirmed').outputs['r.demo'])).toStrictEqual(json(expected(row, n)));
  });

  test('intentionally empty groups stay True/False with empty support; group holes are markers', () => {
    const o = json(raw(H02(), 'affirmed').outputs['r.demo']) as Src;
    expect(o['prerequisites']).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [] });
    expect(o['exclusions']).toStrictEqual({ decision: { value: 'False' }, supportingEvidenceIds: [] });
    expect((json(raw(HP(), 'affirmed').outputs['r.demo']) as Src)['prerequisites']).toStrictEqual({ marker: { holes: ['H-P'] } });
  });
});

describe('preview traces (R1 §3 entries with markers)', () => {
  const entries = (src: string, sc = 'affirmed') => raw(src, sc).trace.filter((e) => e.output.startsWith('r.demo.'));
  test('H01: five entries, markers as results, no disposition rule claimed', () => {
    const t = entries(H01());
    const R = location(H01(), 'recommendation "r.demo"');
    expect(t.map(({ output, source, result }) => ({ output, source, result }))).toStrictEqual([
      { output: 'r.demo.indication', source: `${R}/indication`, result: 'Marker[H-I]' },
      { output: 'r.demo.prerequisites', source: `${R}/prerequisites`, result: 'True' },
      { output: 'r.demo.exclusions', source: `${R}/exclusions`, result: 'False' },
      { output: 'r.demo.baseEligibility', source: R, result: 'Marker[H-I]' },
      { output: 'r.demo.disposition', source: R, result: 'Marker[H-I]' },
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
    expect(x.steps.map((s) => [s.source, s.form, s.uses])).toStrictEqual([[past(H04(), 'excluded when '), 'hole', ['H-X']]]);
    expect(x.because).toMatch(/whole-group authoring hole \(H-X\); not an empty group/);
  });
  test('existing outputs and traces are unchanged when a holed Recommendation is added (H05 program, every scenario)', () => {
    const base = () => S((r, d) => { scopeHole(r, d); d.recommendations.pop(); });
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
    const nm = executeTyped(normal(S()), scenario(sc));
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
    // P5.6: r.h has its own action text, because text refuses two recommendations with one action word for word (DUPLICATE_ACTION). The action is left out of the comparison below.
    const src = S((_r, d) => { d.recommendations.push({ ...rDemo(), head: 'recommendation "r.h"', action: "action education 'Second synthetic education action'", safety: `safety ${hole(d, 'H-S', 'Safety')}` }); });
    for (const sc of SCENARIOS) {
      const r = json(raw(src, sc).outputs) as Src;
      expect(r['r.demo']).toStrictEqual(json(executeTyped(normal(S()), scenario(sc)).outputs['r.demo']));
      expect(r['r.h']['disposition']).toStrictEqual({ marker: { holes: ['H-S'] } });
      expect(r['r.h']['safety']).toStrictEqual({ marker: { holes: ['H-S'] } });
      const { identity: _i, action: _a, safety: _s, disposition: _d, ...rest } = r['r.h'];
      const { identity: _j, action: _b, safety: _t, disposition: _e, ...same } = r['r.demo'];
      expect(rest).toStrictEqual(same);
    }
  });
});

describe('R1 §5 source sketches (supplied-results preview; zero queries)', () => {
  /** The sketch in text. The JSON record of the same sketch is read only for what the result is expected to say. */
  const SKETCH = (f: string) => readFileSync(join(__dirname, 'programs', `r1-${f.replace('.sketch.ppl.json', '-sketch.ppl')}`), 'utf8');
  const RECORD = (f: string) => read(join(PA, 'artifacts/R1', f));
  test.each([
    ['gerd-education.sketch.ppl.json', 'r.gerd.small-frequent-meals'],
    ['uti-education.sketch.ppl.json', 'r.uti.hydration-education'],
  ])('%s: every component marked with the exact §5 sets; action verbatim', (file, id) => {
    const src = RECORD(file);
    const r = previewSupplied(preview(SKETCH(file)), new Map());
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
    const c = compile(SKETCH('gerd-education.sketch.ppl.json'), 'x.ppl');
    expect(c.outcome).toBe('CompileFailure');
    expect((c.diagnostics as readonly { code: string }[]).map((d) => d.code)).toStrictEqual(Array(5).fill('UNDECIDED_ITEM'));
  });
});

// ---------- multi-query raw preview (builders from the existing raw multi-query suites)

const contract = (o: { sources?: string[]; kinds?: string[] } = {}): Rule => ({
  ...(o.sources ? { sources: o.sources.map((x) => `'${x}'`).join(', ') } : {}),
  ...(o.kinds ? { kinds: o.kinds.map((x) => `'${x}'`).join(', ') } : {}),
});
// Each has its own action text: two recommendations with one action, word for word, are refused in text (DUPLICATE_ACTION).
const rec = (id: string, over: Clauses): string => recText({ ...rDemo(), head: `recommendation "${id}"`, action: `action education 'Synthetic education action of ${id}: NOT clinical advice'`, indicated: 'indicated when true', ...over });
/** qa, qb complete; qc is one undecided item (H-QC); pa, pb, pc read them. */
const multi = (o: { a?: Rule; b?: Rule; recs?: string[] } = {}): string =>
  text({
    library: 'test.r5.multi',
    undecided: [undecided('H-QC', 'Evidence', "explains 'R5 test'")],
    statements: [evidence('qa', o.a ?? contract()), evidence('qb', o.b ?? contract()), 'evidence "qc": undecided "H-QC"', 'define "pa": "qa".value', 'define "pb": "qb".value', 'define "pc": "qc".value', ...(o.recs ?? [])],
  });
const runMulti = (src: string, revisions: J[]) => previewTyped(preview(src), { ...CTX, revisions: revisions as JsonValue[], retractions: [], snapshot: snap() });
const node = (localId: string, revision = '1', source = 's1'): NodeRef => ({ revision: { source, localId, revision } });

describe('raw multi-query preview: each Recommendation reads its own query evidence', () => {
  test('r.a (qa, complete) evaluates; r.b (qc, holed) is marked; r.x excludes on qb', () => {
    const src = multi({ a: contract({ sources: ['s1'] }), b: contract({ sources: ['s2'] }), recs: [rec('r.a', { indicated: 'indicated when "pa"' }), rec('r.b', { indicated: 'indicated when "pc"' }), rec('r.x', { excluded: 'excluded when "pb"' })] });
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
    const src = multi({ b: contract({ kinds: ['ClinicianDocumented', 'PatientReport'] }), recs: [rec('r.b', { indicated: 'indicated when "pb"' }), rec('r.h', { indicated: 'indicated when "pc"' })] });
    const r = runMulti(src, [rev('a@1'), rev('a', { revision: '1@1', assertionKind: 'PatientReport' })]);
    expect((json(r.outputs['r.b']) as Src)['indication']['supportingEvidenceIds']).toStrictEqual([node('a', '1@1'), node('a@1')]);
  });

  test('variant digests survive preview (conflicting payload variants on qa)', () => {
    const src = multi({ a: contract({ sources: ['s1'] }), recs: [rec('r.a', { excluded: 'excluded when "pa"' })] });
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
  // The command still reads JSON programs (it moves at P5.8), so this one program stays JSON: the GERD program with r.demo and a safety hole.
  const h02 = read(join(ROOT, 'try/gerd/synthetic.ppl.json'));
  h02.nodes.push({
    id: 'r.demo', kind: 'Recommendation', action: { kind: 'Education', text: TEXT },
    indication: { ref: 'p.demo' }, prerequisites: [], exclusions: [],
    safety: { hole: { id: 'H-S', type: 'SafetyRequirement', explains: 'R5 test hole H-S' } }, review: 'clinician_required',
  });
  writeFileSync(program_, JSON.stringify(h02));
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
      const c = compile(src(), 'x.ppl');
      expect(c.outcome).toBe('CompileFailure');
      expect((c.diagnostics as readonly { code: string }[]).map((d) => d.code)).toStrictEqual(['UNDECIDED_ITEM']);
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
    const r = previewTyped(pkg, input);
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
