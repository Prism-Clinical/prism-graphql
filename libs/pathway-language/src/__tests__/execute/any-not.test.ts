/**
 * EXPERIMENTAL, NONCLINICAL. P2.3: the engine evaluates `any` (or) and `not` (R-DL-5, spec section 7).
 * The JSON compiler still refuses both forms, so each program here is a compiled package whose `define`
 * expressions are replaced by hand before the engine's one evaluator runs it.
 */
import { experimentalCompile, experimentalCompilePreview, type CompiledPackage, type JsonValue, type PreviewPackage, type SuppliedEvidence } from '../../index';
import type { Expr } from '../../compile/types';
import { evaluateProgram, STRING_REFS } from '../../execute/execute';

type J = { [k: string]: any };
const contract = (): J => ({
  retrieve: { type: 'demo-model/DemoAssessment@0.1', sources: ['sa'], valueSet: 'vs/x@1' },
  corrections: { authority: 'demo-policy/same-source-amend@1' },
  admissible: {
    episode: { eq: [{ field: ['c', 'episode'] }, { ref: 'ctx.episode' }] },
    encounter: { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] },
    assertionKind: { in: ['ClinicianDocumented'] },
  },
  policy: 'explicit-assertion-v0',
  establishes: { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionValue.Affirmed' }] },
  refutes: { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionValue.Denied' }] },
  obligations: [{ disjoint: ['establishes', 'refutes'] }],
});
const query = (id: string): J => ({ id, kind: 'EvidenceQuery', subject: 'patient', output: 'Evidence<Boolean>', contract: contract() });
const read = (id: string): J => ({ id, kind: 'Predicate', expr: { evidenceValue: { ref: `q.${id}` } } });
/** A program with the conditions `a` and `b`, each read from its own evidence, and `result`, a placeholder. */
const SOURCE: J = {
  ppl: { languageVersion: 'ppl-1', capabilityProfileVersion: 'ppl-core-v0' },
  package: { id: 'any-not.test', state: 'Draft' },
  valueSets: { 'vs/x@1': { expansion: [{ system: 'cs', code: 'c' }], coveredSystems: ['cs'] } },
  applicability: { id: 'scope', kind: 'Predicate', expr: { all: [] } },
  nodes: [query('q.a'), query('q.b'), read('a'), read('b'), { id: 'result', kind: 'Predicate', expr: { all: [{ ref: 'a' }, { ref: 'b' }] } }],
};

const A: Expr = { form: 'ref', target: 'a', location: 'x.ppl:1:1' };
const B: Expr = { form: 'ref', target: 'b', location: 'x.ppl:1:9' };
const any = (...args: Expr[]): Expr => ({ form: 'any', args, location: 'x.ppl:1:3' });
const not = (arg: Expr): Expr => ({ form: 'not', arg, location: 'x.ppl:1:5' });

/** The package with `result` computing `expr`. */
function withResult<P extends CompiledPackage | PreviewPackage>(pkg: P, expr: Expr): P {
  return { ...pkg, declarations: pkg.declarations.map((d) => (d.id === 'result' && d.kind === 'Predicate' ? { ...d, expr } : d)) };
}
function compiled(): CompiledPackage {
  const r = experimentalCompile(SOURCE as JsonValue);
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}

const T = (...ids: string[]): SuppliedEvidence => ({ status: 'Known', value: true, supportingEvidenceIds: ids });
const F = (...ids: string[]): SuppliedEvidence => ({ status: 'Known', value: false, supportingEvidenceIds: ids });
const U = (causes: SuppliedEvidence extends infer E ? (E extends { causes: infer C } ? C : never) : never, ...ids: string[]): SuppliedEvidence => ({ status: 'Unresolved', causes, candidateEvidenceIds: ids });

const run = (expr: Expr, a: SuppliedEvidence, b: SuppliedEvidence) => {
  const r = evaluateProgram(withResult(compiled(), expr), new Map([['q.a', a], ['q.b', b]]), STRING_REFS, 'supplied');
  return { output: r.outputs['result'], trace: r.trace.find((t) => t.output === 'result')! };
};
const yes = (...ids: string[]) => ({ decision: { value: 'True' }, supportingEvidenceIds: ids });
const no = (...ids: string[]) => ({ decision: { value: 'False' }, supportingEvidenceIds: ids });
const unknown = (causes: string[], ...ids: string[]) => ({ decision: { value: 'Unknown', causes }, candidateEvidenceIds: ids });

describe('P2.3 any (or)', () => {
  const a1 = 'sa/a@1';
  const b1 = 'sa/b@1';
  // All nine combinations of true, false and unknown, with exact support and causes.
  const cases: [string, SuppliedEvidence, SuppliedEvidence, object][] = [
    ['true, true: true, supported by both', T(a1), T(b1), yes(a1, b1)],
    ['true, false: true, supported by the true part only', T(a1), F(b1), yes(a1)],
    ['true, unknown: true, supported by the true part only', T(a1), U(['Missing'], b1), yes(a1)],
    ['false, true: true, supported by the true part only', F(a1), T(b1), yes(b1)],
    ['false, false: false, supported by both', F(a1), F(b1), no(a1, b1)],
    ['false, unknown: unknown, with the unknown part\'s causes and candidates', F(a1), U(['Conflicting'], b1), unknown(['Conflicting'], b1)],
    ['unknown, true: true, supported by the true part only', U(['Missing'], a1), T(b1), yes(b1)],
    ['unknown, false: unknown, with the unknown part\'s causes and candidates', U(['Invalid'], a1), F(b1), unknown(['Invalid'], a1)],
    ['unknown, unknown: unknown, with the union of causes in canonical order', U(['Inadmissible', 'Missing'], a1), U(['Conflicting', 'Missing'], b1), unknown(['Missing', 'Conflicting', 'Inadmissible'], a1, b1)],
  ];
  it.each(cases)('%s', (_name, a, b, expected) => {
    expect(run(any(A, B), a, b).output).toEqual(expected);
  });

  it('is false with no support over zero parts', () => {
    expect(run(any(), T('sa/a@1'), T('sa/b@1')).output).toEqual(no());
  });

  it('traces every part, even when the first one decides', () => {
    const { trace } = run(any(A, B), T('sa/a@1'), U(['Missing']));
    expect(trace.steps.map((s) => [s.form, s.source, s.result, s.uses])).toEqual([
      ['ref', 'x.ppl:1:1', 'True', ['a']],
      ['ref', 'x.ppl:1:9', 'Unknown(Missing)', ['b']],
      ['any', 'x.ppl:1:3', 'True', ['a', 'b']],
    ]);
    expect(trace.because).toBe('any(True, Unknown(Missing)) = True (Kleene; support from the True operands)');
  });
});

describe('P2.3 not', () => {
  it('turns true into false and keeps the support', () => {
    expect(run(not(A), T('sa/a@1', 'sa/a@2'), T()).output).toEqual(no('sa/a@1', 'sa/a@2'));
  });
  it('turns false into true and keeps the support', () => {
    expect(run(not(A), F('sa/a@1'), T()).output).toEqual(yes('sa/a@1'));
  });
  it('leaves unknown unknown, with its causes and candidates: absence is never "no" (R-DL-5)', () => {
    expect(run(not(A), U(['Missing', 'Unavailable'], 'sa/a@1'), T()).output).toEqual(unknown(['Missing', 'Unavailable'], 'sa/a@1'));
  });
  it('is traced after its part', () => {
    const { trace } = run(not(A), U(['Missing']), T());
    expect(trace.steps.map((s) => [s.form, s.source, s.result, s.uses])).toEqual([
      ['ref', 'x.ppl:1:1', 'Unknown(Missing)', ['a']],
      ['not', 'x.ppl:1:5', 'Unknown(Missing)', ['a']],
    ]);
    expect(trace.because).toBe('not Unknown(Missing) = Unknown(Missing) (the value is swapped only when it is known; causes and evidence are kept)');
  });
  it('nests with any and all', () => {
    const both: Expr = { form: 'all', args: [not(any(A, B)), not(not(A))], location: 'x.ppl:1:7' };
    // not (false or false) = true; not not false = false; all = false, supported by the false part.
    expect(run(both, F('sa/a@1'), F('sa/b@1')).output).toEqual(no('sa/a@1'));
  });
});

describe('P2.3 an undecided part still marks the whole result', () => {
  const HOLED: J = { ...SOURCE, applicability: { id: 'scope', kind: 'Predicate', expr: { hole: { id: 'h.scope', type: 'Decision', explains: 'undecided' } } } };
  const SCOPE: Expr = { form: 'ref', target: 'scope', location: 'x.ppl:1:11' };
  const preview = (expr: Expr): PreviewPackage => {
    const r = experimentalCompilePreview({ ...HOLED, nodes: [...HOLED['nodes'].slice(0, 4), { id: 'result', kind: 'Predicate', expr: { all: [{ ref: 'a' }, { ref: 'scope' }] } }] } as JsonValue);
    if (r.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(r.diagnostics));
    return withResult(r.package, expr);
  };
  it.each([
    ['any with a decisive true part', any(A, SCOPE)],
    ['not', not(SCOPE)],
    ['not inside any', any(A, not(SCOPE))],
  ])('%s keeps the marker', (_name, expr) => {
    const r = evaluateProgram(preview(expr), new Map([['q.a', T('sa/a@1')], ['q.b', T()]]), STRING_REFS, 'supplied');
    expect(r.outputs['result']).toEqual({ marker: { holes: ['h.scope'] } });
  });
});

describe('P2.3 the JSON compiler still refuses both forms', () => {
  it.each([['any', { any: [{ ref: 'a' }] }], ['not', { not: { ref: 'a' } }]])('%s', (_form, expr) => {
    const r = experimentalCompile({ ...SOURCE, nodes: [...SOURCE['nodes'].slice(0, 4), { id: 'result', kind: 'Predicate', expr }] } as JsonValue);
    expect(r.outcome).toBe('CompileFailure');
    expect(r.diagnostics.map((d) => d.code)).toEqual(['UNSUPPORTED_CONSTRUCT']);
  });
});
