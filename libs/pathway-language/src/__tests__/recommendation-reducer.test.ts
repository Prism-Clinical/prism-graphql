/**
 * EXPERIMENTAL, NONCLINICAL. Recommendation disposition reducer (provider-assessment-loop slice R3).
 *
 * Expected values are transcribed from accepted R1 (artifacts/R1.md §3 rows and output, §6.1 C01–C18,
 * §6.2 G01–G08) before the reducer was written, not from its output. Schematic Decision inputs only:
 * no program runs and no patient record is read. Nothing here is end-to-end Recommendation execution.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { CompiledPackage } from '../compile/types';
import {
  experimentalCompile as compile,
  experimentalExecuteWithSuppliedQueryResults,
  experimentalReduceRecommendation as reduce,
  RecommendationReducerConfigurationError,
} from '../index';
import type { NodeRef } from '../s1/types';
import type { ComponentDecision } from '../recommendation';

type Cause = 'Missing' | 'Conflicting' | 'Unavailable' | 'Invalid' | 'Inadmissible' | 'InsufficientEvidence';
const T = (...ids: string[]) => ({ decision: { value: 'True' as const }, supportingEvidenceIds: ids });
const F = (...ids: string[]) => ({ decision: { value: 'False' as const }, supportingEvidenceIds: ids });
const U = (causes: Cause[], ...ids: string[]) => ({ decision: { value: 'Unknown' as const, causes }, candidateEvidenceIds: ids });
type D = ComponentDecision<string>;
const POLICY = 'nonclinical-no-safety-checks@0' as const;
const input = (a: D, l: D, p: D[], x: D[]) => ({ applicability: a, indicationLocal: l, prerequisites: p, exclusions: x, safetyPolicy: POLICY });
const run = (a: D, l: D, p: D[], x: D[]) => reduce(input(a, l, p, x), 'fixture-ids');
/** The DecisionValue of a component result. */
const val = (d: { decision: unknown }) => d.decision;

// Compact notation for the R1 table: 'T', 'F', or 'U:Missing,Conflicting'.
const dec = (s: string): D => (s === 'T' ? T() : s === 'F' ? F() : U(s.slice(2).split(',') as Cause[]));
const dv = (s: string) => (s === 'T' ? { value: 'True' } : s === 'F' ? { value: 'False' } : { value: 'Unknown', causes: s.slice(2).split(',') });

// R1 §6.1, transcribed row by row: case, A, I_local, P, X, I, base, disposition, reason, qualifications, unresolved.
const C_CASES: [string, string, string, string, string, string, string, string, string, string[], string[]][] = [
  ['C01', 'T', 'T', 'T', 'F', 'T', 'T', 'Proposed', 'ELIGIBLE', [], []],
  ['C02', 'T', 'F', 'T', 'F', 'F', 'F', 'NotApplicable', 'NOT_INDICATED', [], []],
  ['C03', 'F', 'T', 'T', 'F', 'F', 'F', 'NotApplicable', 'NOT_INDICATED', [], []],
  ['C04', 'T', 'U:Missing', 'T', 'F', 'U:Missing', 'U:Missing', 'Unresolved', 'ELIGIBILITY_UNRESOLVED', [], ['indication']],
  ['C05', 'T', 'U:Conflicting', 'T', 'F', 'U:Conflicting', 'U:Conflicting', 'Unresolved', 'ELIGIBILITY_UNRESOLVED', [], ['indication']],
  ['C06', 'T', 'U:Missing', 'T', 'U:Conflicting', 'U:Missing', 'U:Missing,Conflicting', 'Unresolved', 'ELIGIBILITY_UNRESOLVED', [], ['indication', 'exclusions']],
  ['C07', 'T', 'T', 'F', 'F', 'T', 'F', 'NotApplicable', 'PREREQUISITE_UNSATISFIED', [], []],
  ['C08', 'T', 'T', 'U:Missing', 'F', 'T', 'U:Missing', 'Unresolved', 'ELIGIBILITY_UNRESOLVED', [], ['prerequisites']],
  ['C09', 'T', 'U:Missing', 'F', 'F', 'U:Missing', 'F', 'NotApplicable', 'PREREQUISITE_UNSATISFIED', [], ['indication']],
  ['C10', 'T', 'T', 'T', 'T', 'T', 'F', 'Withheld', 'EXCLUSION_ESTABLISHED', [], []],
  ['C11', 'T', 'F', 'T', 'T', 'F', 'F', 'NotApplicable', 'NOT_INDICATED', [], []],
  ['C12', 'T', 'U:Missing', 'T', 'T', 'U:Missing', 'F', 'Withheld', 'EXCLUSION_ESTABLISHED', ['INDICATION_UNRESOLVED'], ['indication']],
  ['C13', 'T', 'T', 'F', 'T', 'T', 'F', 'Withheld', 'EXCLUSION_ESTABLISHED', [], []],
  ['C14', 'T', 'T', 'T', 'U:Missing', 'T', 'U:Missing', 'Unresolved', 'ELIGIBILITY_UNRESOLVED', [], ['exclusions']],
  ['C15', 'U:Missing', 'T', 'T', 'F', 'U:Missing', 'U:Missing', 'Unresolved', 'ELIGIBILITY_UNRESOLVED', [], ['indication']],
  ['C16', 'F', 'U:Missing', 'U:Missing', 'U:Missing', 'F', 'F', 'NotApplicable', 'NOT_INDICATED', [], ['prerequisites', 'exclusions']],
  ['C17', 'U:Inadmissible', 'U:Missing', 'T', 'F', 'U:Missing,Inadmissible', 'U:Missing,Inadmissible', 'Unresolved', 'ELIGIBILITY_UNRESOLVED', [], ['indication']],
  ['C18', 'T', 'U:InsufficientEvidence', 'F', 'T', 'U:InsufficientEvidence', 'F', 'Withheld', 'EXCLUSION_ESTABLISHED', ['INDICATION_UNRESOLVED'], ['indication']],
];

describe('R1 §6.1 reducer cases C01–C18 (single-element groups carry the group value)', () => {
  test.each(C_CASES)('R1-%s', (_c, a, l, p, x, i, base, disposition, reason, qualifications, unresolved) => {
    const r = run(dec(a), dec(l), [dec(p)], [dec(x)]);
    expect(val(r.applicability)).toEqual(dv(a));
    expect(val(r.indicationLocal)).toEqual(dv(l));
    expect(val(r.indication)).toEqual(dv(i));
    expect(val(r.prerequisites)).toEqual(dv(p));
    expect(val(r.exclusions)).toEqual(dv(x));
    expect(r.baseEligibility).toEqual(dv(base));
    expect(r.disposition).toEqual({ value: disposition, reason, qualifications });
    expect(r.unresolvedComponents).toEqual(unresolved);
    // D-R1-3/4 and Stage A §8: fixed experimental policy, never approval or clearance.
    expect(r.selection).toBe('NotInChoice');
    expect(r.safety).toEqual({ policy: POLICY, status: 'NoChecksDeclared' });
    expect(r.reviewRequirement).toBe('Clinician');
    expect(r.finalization).toBe('NotSupported');
  });

  test('the R1 output carries exactly the D-R1-5 fields; base eligibility has no evidence IDs', () => {
    const r = run(T('s/a@1'), T('s/l@1'), [], []);
    expect(Object.keys(r).sort()).toEqual(
      ['applicability', 'baseEligibility', 'disposition', 'exclusions', 'finalization', 'indication', 'indicationLocal', 'prerequisites', 'reviewRequirement', 'safety', 'selection', 'unresolvedComponents'].sort(),
    );
    expect(r.baseEligibility).toEqual({ value: 'True' });
  });
});

// R1 §6.2: case, group, operands, value, evidence.
const G_CASES: [string, 'prerequisites' | 'exclusions', D[], object, object][] = [
  ['G01', 'prerequisites', [], { value: 'True' }, { supportingEvidenceIds: [] }],
  ['G02', 'exclusions', [], { value: 'False' }, { supportingEvidenceIds: [] }],
  ['G03', 'exclusions', [U(['Missing'], 'c/c1@1'), T('s/s1@1')], { value: 'True' }, { supportingEvidenceIds: ['s/s1@1'] }],
  ['G04', 'exclusions', [U(['Missing'], 'c/c1@1'), F('s/s2@1')], { value: 'Unknown', causes: ['Missing'] }, { candidateEvidenceIds: ['c/c1@1'] }],
  ['G05', 'exclusions', [F('s/s1@1'), F('s/s2@1')], { value: 'False' }, { supportingEvidenceIds: ['s/s1@1', 's/s2@1'] }],
  ['G06', 'prerequisites', [F('s/s1@1'), U(['Missing'], 'c/c1@1')], { value: 'False' }, { supportingEvidenceIds: ['s/s1@1'] }],
  ['G07', 'prerequisites', [T('s/s1@1'), U(['Conflicting'], 'c/c1@1')], { value: 'Unknown', causes: ['Conflicting'] }, { candidateEvidenceIds: ['c/c1@1'] }],
  ['G08', 'exclusions', [U(['Conflicting'], 'c/c1@1'), U(['Missing'], 'c/c2@1')], { value: 'Unknown', causes: ['Missing', 'Conflicting'] }, { candidateEvidenceIds: ['c/c1@1', 'c/c2@1'] }],
];

describe('R1 §6.2 group cases G01–G08 (P = all, X = any)', () => {
  test.each(G_CASES)('R1-%s %s', (_c, group, ops, value, evidence) => {
    const r = group === 'prerequisites' ? run(T(), T(), ops, []) : run(T(), T(), [], ops);
    expect(r[group]).toEqual({ decision: value, ...evidence });
  });

  test.each(G_CASES)('R1-%s is invariant under operand order', (_c, group, ops) => {
    const fwd = group === 'prerequisites' ? run(T(), T(), ops, []) : run(T(), T(), [], ops);
    const rev = group === 'prerequisites' ? run(T(), T(), [...ops].reverse(), []) : run(T(), T(), [], [...ops].reverse());
    expect(rev).toEqual(fwd);
  });
});

describe('component evidence is retained (FP all for I and P; R1 §2 any for X)', () => {
  test('I = all(A, I_local): support from both when True; only the False operand when False', () => {
    expect(run(T('s/a@1'), T('s/l@1'), [], []).indication).toEqual({ decision: { value: 'True' }, supportingEvidenceIds: ['s/a@1', 's/l@1'] });
    const r = run(F('s/a@1'), U(['Missing'], 'c/l@1'), [], []);
    expect(r.indication).toEqual({ decision: { value: 'False' }, supportingEvidenceIds: ['s/a@1'] });
    // The local indication keeps its own uncertainty and candidates (not discarded by A = False).
    expect(r.indicationLocal).toEqual({ decision: { value: 'Unknown', causes: ['Missing'] }, candidateEvidenceIds: ['c/l@1'] });
    expect(r.applicability).toEqual({ decision: { value: 'False' }, supportingEvidenceIds: ['s/a@1'] });
  });

  test('C11 with evidence: an established exclusion stays visible with its support under NOT_INDICATED', () => {
    const r = run(T('s/a@1'), F('s/l@1'), [T('s/p@1')], [T('s/x@1'), F('s/y@1')]);
    expect(r.disposition).toEqual({ value: 'NotApplicable', reason: 'NOT_INDICATED', qualifications: [] });
    expect(r.exclusions).toEqual({ decision: { value: 'True' }, supportingEvidenceIds: ['s/x@1'] });
    expect(r.prerequisites).toEqual({ decision: { value: 'True' }, supportingEvidenceIds: ['s/p@1'] });
  });

  test('C14 with evidence: an Unknown exclusion is not cleared; its candidates stay on X', () => {
    const r = run(T(), T(), [], [U(['Unavailable'], 'c/x@1'), F('s/y@1')]);
    expect(r.exclusions).toEqual({ decision: { value: 'Unknown', causes: ['Unavailable'] }, candidateEvidenceIds: ['c/x@1'] });
    expect(r.baseEligibility).toEqual({ value: 'Unknown', causes: ['Unavailable'] });
    expect(r.disposition.value).toBe('Unresolved');
  });

  test('duplicate references across operands appear once; IDs are in canonical order', () => {
    const r = run(T('s/b@1', 's/a@1'), T('s/a@1'), [T('s/p@2', 's/p@1'), T('s/p@1')], [F('s/x@1'), F('s/x@1')]);
    expect(r.applicability).toEqual({ decision: { value: 'True' }, supportingEvidenceIds: ['s/a@1', 's/b@1'] });
    expect(r.indication).toEqual({ decision: { value: 'True' }, supportingEvidenceIds: ['s/a@1', 's/b@1'] });
    expect(r.prerequisites).toEqual({ decision: { value: 'True' }, supportingEvidenceIds: ['s/p@1', 's/p@2'] });
    expect(r.exclusions).toEqual({ decision: { value: 'False' }, supportingEvidenceIds: ['s/x@1'] });
  });
});

describe('truth rules: False versus Unknown, precedence, causes (Stage A §4.3, §8)', () => {
  test('C07/C08: a False prerequisite is unsatisfied; an Unknown one stays Unknown and unresolved', () => {
    expect(run(T(), T(), [F()], []).disposition.reason).toBe('PREREQUISITE_UNSATISFIED');
    const u = run(T(), T(), [U(['Missing'])], []);
    expect(val(u.prerequisites)).toEqual({ value: 'Unknown', causes: ['Missing'] });
    expect(u.disposition.reason).toBe('ELIGIBILITY_UNRESOLVED');
  });

  test('X True with I True / False / Unknown gives Withheld / NotApplicable / Withheld+INDICATION_UNRESOLVED', () => {
    expect(run(T(), T(), [], [T()]).disposition).toEqual({ value: 'Withheld', reason: 'EXCLUSION_ESTABLISHED', qualifications: [] });
    expect(run(T(), F(), [], [T()]).disposition).toEqual({ value: 'NotApplicable', reason: 'NOT_INDICATED', qualifications: [] });
    expect(run(T(), U(['Missing']), [], [T()]).disposition).toEqual({ value: 'Withheld', reason: 'EXCLUSION_ESTABLISHED', qualifications: ['INDICATION_UNRESOLVED'] });
  });

  test('row 2 precedes row 3: an exclusion outranks an unsatisfied prerequisite (C13, C18)', () => {
    expect(run(T(), T(), [F()], [T()]).disposition.reason).toBe('EXCLUSION_ESTABLISHED');
    expect(run(T(), U(['Missing']), [F()], [T()]).disposition.reason).toBe('EXCLUSION_ESTABLISHED');
  });

  test('an Unknown exclusion with a False prerequisite is row 3; the exclusion stays unresolved', () => {
    const r = run(T(), T(), [F()], [U(['Missing'])]);
    expect(r.disposition.reason).toBe('PREREQUISITE_UNSATISFIED');
    expect(r.baseEligibility).toEqual({ value: 'False' });
    expect(r.unresolvedComponents).toEqual(['exclusions']);
  });

  test('causes: base eligibility unions Unknown causes in canonical order; a False operand suppresses them', () => {
    const r = run(U(['InsufficientEvidence']), U(['Missing']), [U(['Invalid', 'Conflicting'])], [U(['Unavailable'])]);
    expect(r.baseEligibility).toEqual({ value: 'Unknown', causes: ['Missing', 'Conflicting', 'Unavailable', 'Invalid', 'InsufficientEvidence'] });
    expect(r.unresolvedComponents).toEqual(['indication', 'prerequisites', 'exclusions']);
    // C09: False P makes base False (no causes) while I keeps its Unknown and remains reported.
    const c09 = run(T(), U(['Missing']), [F()], []);
    expect(c09.baseEligibility).toEqual({ value: 'False' });
    expect(val(c09.indication)).toEqual({ value: 'Unknown', causes: ['Missing'] });
  });

  test('a True exclusion makes not(X) False, suppressing Unknown causes elsewhere in base eligibility', () => {
    expect(run(T(), T(), [U(['Missing'])], [T()]).baseEligibility).toEqual({ value: 'False' });
  });

  test('input causes are normalized to canonical order and deduplicated', () => {
    expect(val(run(T(), U(['Inadmissible', 'Missing', 'Missing']), [], []).indicationLocal)).toEqual({ value: 'Unknown', causes: ['Missing', 'Inadmissible'] });
  });
});

describe('structured evidence identities (NodeRef): identity, never display labels', () => {
  const node = (source: string, localId: string, revision: string, digest?: string): NodeRef => ({ revision: { source, localId, revision }, ...(digest ? { digest } : {}) });
  const NT = (...ids: NodeRef[]) => ({ decision: { value: 'True' as const }, supportingEvidenceIds: ids });
  const NF = (...ids: NodeRef[]) => ({ decision: { value: 'False' as const }, supportingEvidenceIds: ids });
  const nrun = (p: ComponentDecision<NodeRef>[], x: ComponentDecision<NodeRef>[]) =>
    reduce({ applicability: NT(), indicationLocal: NT(), prerequisites: p, exclusions: x, safetyPolicy: POLICY }, 'node-refs');

  test('distinct NodeRefs whose labels collide ("a/b/c@1") are both kept', () => {
    const one = node('a', 'b/c', '1');
    const two = node('a/b', 'c', '1');
    const r = nrun([NT(one), NT(two)], []);
    // §5.3 tuple order: source 'a' before 'a/b'.
    expect(r.prerequisites).toEqual({ decision: { value: 'True' }, supportingEvidenceIds: [one, two] });
  });

  test('equal structured identities from separate objects are deduplicated; digest variants stay distinct', () => {
    const d = 'f'.repeat(64);
    const r = nrun([], [NF(node('s', 'x', '1')), NF(node('s', 'x', '1'), node('s', 'x', '1', d))]);
    expect(r.exclusions).toEqual({ decision: { value: 'False' }, supportingEvidenceIds: [node('s', 'x', '1'), node('s', 'x', '1', d)] });
  });

  test('a fixture-ID string is malformed when NodeRefs were declared, and vice versa', () => {
    expect(() => reduce({ applicability: T('s/a@1'), indicationLocal: T(), prerequisites: [], exclusions: [], safetyPolicy: POLICY } as never, 'node-refs')).toThrow(RecommendationReducerConfigurationError);
    expect(() => reduce({ applicability: NT(node('s', 'a', '1')), indicationLocal: T(), prerequisites: [], exclusions: [], safetyPolicy: POLICY } as never, 'fixture-ids')).toThrow(RecommendationReducerConfigurationError);
  });
});

describe('configuration errors: never patient Unknown, never an empty group', () => {
  const base = () => input(T(), T(), [], []) as { [k: string]: unknown };
  const bad: [string, (i: { [k: string]: unknown }) => void][] = [
    ['omitted prerequisites', (i) => delete i['prerequisites']],
    ['omitted exclusions', (i) => delete i['exclusions']],
    ['omitted applicability', (i) => delete i['applicability']],
    ['omitted indicationLocal', (i) => delete i['indicationLocal']],
    ['omitted safetyPolicy', (i) => delete i['safetyPolicy']],
    ['another safety policy', (i) => (i['safetyPolicy'] = 'clinical-checks@1')],
    ['undefined prerequisites', (i) => (i['prerequisites'] = undefined)],
    ['null exclusions', (i) => (i['exclusions'] = null)],
    ['a non-array group', (i) => (i['exclusions'] = T())],
    ['a sparse group', (i) => (i['prerequisites'] = new Array(1))],
    ['an undefined group element', (i) => (i['exclusions'] = [undefined])],
    ['an authoring marker as applicability', (i) => (i['applicability'] = { marker: { holes: ['H-SCOPE'] } })],
    ['an authoring marker as a group element', (i) => (i['prerequisites'] = [{ marker: { holes: ['H-P'] } }])],
    ['an action payload (labels are not reducer input)', (i) => (i['action'] = { kind: 'Education', text: 'x' })],
    ['a care-plan label', (i) => (i['label'] = 'GERD education')],
    ['Unknown with no causes', (i) => (i['indicationLocal'] = { decision: { value: 'Unknown', causes: [] }, candidateEvidenceIds: [] })],
    ['an unknown cause', (i) => (i['indicationLocal'] = U(['Maybe' as Cause]))],
    ['True with candidate IDs', (i) => (i['applicability'] = { decision: { value: 'True' }, candidateEvidenceIds: [] })],
    ['Unknown with supporting IDs', (i) => (i['applicability'] = { decision: { value: 'Unknown', causes: ['Missing'] }, supportingEvidenceIds: [] })],
    ['causes on a True value', (i) => (i['applicability'] = { decision: { value: 'True', causes: ['Missing'] }, supportingEvidenceIds: [] })],
    ['a boolean value', (i) => (i['applicability'] = { decision: { value: true }, supportingEvidenceIds: [] })],
    ['an extra decision member', (i) => (i['applicability'] = { ...T(), note: 'x' })],
    ['a malformed evidence ID', (i) => (i['applicability'] = T('not-an-id'))],
    ['a sparse ID list', (i) => (i['applicability'] = { decision: { value: 'True' }, supportingEvidenceIds: new Array(1) })],
  ];
  test.each(bad)('%s → RecommendationReducerConfigurationError', (_n, edit) => {
    const i = base();
    edit(i);
    expect(() => reduce(i as never, 'fixture-ids')).toThrow(RecommendationReducerConfigurationError);
  });

  test('a non-object input or an unknown reference kind is a configuration error', () => {
    expect(() => reduce(null as never, 'fixture-ids')).toThrow(RecommendationReducerConfigurationError);
    expect(() => reduce(input(T(), T(), [], []), 'labels' as never)).toThrow(RecommendationReducerConfigurationError);
  });

  test('intentional [] groups are valid: P True and X False with empty support (G01/G02, C01)', () => {
    const r = run(T(), T(), [], []);
    expect(r.disposition).toEqual({ value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] });
  });
});

describe('ownership and immutability', () => {
  const deepFreeze = <V>(v: V): V => {
    if (v && typeof v === 'object') {
      Object.values(v).forEach(deepFreeze);
      Object.freeze(v);
    }
    return v;
  };
  const isDeepFrozen = (v: unknown): boolean => !v || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(isDeepFrozen));

  test('frozen inputs are accepted and unchanged; the result is deeply frozen and shares no input object', () => {
    const i = input(U(['Missing'], 'c/a@1'), T('s/l@1'), [T('s/p@1')], [F('s/x@1')]);
    const before = structuredClone(i);
    deepFreeze(i);
    const r = reduce(i, 'fixture-ids');
    expect(i).toEqual(before);
    expect(isDeepFrozen(r)).toBe(true);
    expect(r.applicability).not.toBe(i.applicability);
    expect((r.applicability as { candidateEvidenceIds: unknown }).candidateEvidenceIds).not.toBe((i.applicability as { candidateEvidenceIds: unknown }).candidateEvidenceIds);
  });

  test('mutable inputs are not mutated (unsorted, duplicated IDs stay as given)', () => {
    const i = input(T('s/b@1', 's/a@1', 's/a@1'), T(), [T('s/z@1'), T('s/y@1')], []);
    const before = structuredClone(i);
    reduce(i, 'fixture-ids');
    expect(i).toEqual(before);
  });

  test('NodeRef inputs are copied, not shared', () => {
    const n: NodeRef = { revision: { source: 's', localId: 'x', revision: '1' } };
    const r = reduce({ applicability: { decision: { value: 'True' }, supportingEvidenceIds: [n] }, indicationLocal: { decision: { value: 'True' }, supportingEvidenceIds: [] }, prerequisites: [], exclusions: [], safetyPolicy: POLICY }, 'node-refs');
    const out = (r.applicability as unknown as { supportingEvidenceIds: NodeRef[] }).supportingEvidenceIds[0] as NodeRef;
    expect(out).toEqual(n);
    expect(out).not.toBe(n);
    expect(Object.isFrozen(n)).toBe(false);
  });
});

describe('boundary: the reducer is not program execution', () => {
  test('whole-program execution evaluates a normal Recommendation package through the program (R4; preview stays refused)', () => {
    const src = JSON.parse(readFileSync(join(__dirname, '../../try/gerd/synthetic.ppl.json'), 'utf8'));
    src.nodes.push({
      id: 'r.demo', kind: 'Recommendation', action: { kind: 'Education', text: 'Synthetic education action: NOT clinical advice' },
      indication: { ref: 'p.demo' }, prerequisites: [], exclusions: [], safety: { policy: POLICY }, review: 'clinician_required',
    });
    const c = compile(src) as { outcome: string; package: CompiledPackage };
    expect(c.outcome).toBe('Compiled');
    // No supplied result for q.demo is still an input error, never a skipped Recommendation.
    const r = experimentalExecuteWithSuppliedQueryResults(c.package, new Map());
    expect(r.outcome).toBe('ExecutionInputError');
    expect((r as unknown as { errors: { code: string }[] }).errors.map((e) => e.code)).toStrictEqual(['MISSING_QUERY_RESULT']);
  });
});
