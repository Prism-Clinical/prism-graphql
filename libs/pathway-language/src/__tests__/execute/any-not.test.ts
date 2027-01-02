/**
 * EXPERIMENTAL, NONCLINICAL. P2.3: the engine evaluates `any` (or) and `not` (R-DL-5, spec section 7).
 * Each test states the expression itself and puts it in a compiled package, so that only the engine is tested.
 */
import type { CompiledPackage, PreviewPackage, SuppliedEvidence } from '../../index';
import type { Expr } from '../../compile/types';
import { evaluateProgram, STRING_REFS } from '../../execute/execute';
import { compileText, compileTextPreview } from '../../text/compile';
import { fact, HEADER, VALUE_SET } from '../text/support';

/** A program with the conditions `A holds` and `B holds`, each read from its own evidence, and `result`, a placeholder. */
const source = (scope: string, result: string) => `${HEADER}${VALUE_SET}${scope}\n${fact('A')}${fact('B')}define "result": ${result}\n`;

const A: Expr = { form: 'ref', target: 'A holds', location: 'x.ppl:1:1' };
const B: Expr = { form: 'ref', target: 'B holds', location: 'x.ppl:1:9' };
const any = (...args: Expr[]): Expr => ({ form: 'any', args, location: 'x.ppl:1:3' });
const not = (arg: Expr): Expr => ({ form: 'not', arg, location: 'x.ppl:1:5' });

/** The package with `result` computing `expr`. */
function withResult<P extends CompiledPackage | PreviewPackage>(pkg: P, expr: Expr): P {
  return { ...pkg, declarations: pkg.declarations.map((d) => (d.id === 'result' && d.kind === 'Predicate' ? { ...d, expr } : d)) };
}
function compiled(): CompiledPackage {
  const r = compileText(source('applicability "scope": true', '"A holds" and "B holds"'), 'x.ppl');
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}

const T = (...ids: string[]): SuppliedEvidence => ({ status: 'Known', value: true, supportingEvidenceIds: ids });
const F = (...ids: string[]): SuppliedEvidence => ({ status: 'Known', value: false, supportingEvidenceIds: ids });
const U = (causes: SuppliedEvidence extends infer E ? (E extends { causes: infer C } ? C : never) : never, ...ids: string[]): SuppliedEvidence => ({ status: 'Unresolved', causes, candidateEvidenceIds: ids });

const run = (expr: Expr, a: SuppliedEvidence, b: SuppliedEvidence) => {
  const r = evaluateProgram(withResult(compiled(), expr), new Map([['Fact A', a], ['Fact B', b]]), STRING_REFS, 'supplied');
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
      ['ref', 'x.ppl:1:1', 'True', ['A holds']],
      ['ref', 'x.ppl:1:9', 'Unknown(Missing)', ['B holds']],
      ['any', 'x.ppl:1:3', 'True', ['A holds', 'B holds']],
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
      ['ref', 'x.ppl:1:1', 'Unknown(Missing)', ['A holds']],
      ['not', 'x.ppl:1:5', 'Unknown(Missing)', ['A holds']],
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
  const SCOPE: Expr = { form: 'ref', target: 'scope', location: 'x.ppl:1:11' };
  const preview = (expr: Expr): PreviewPackage => {
    const r = compileTextPreview(source(`undecided "h.scope": Boolean explains 'undecided'\napplicability "scope": undecided "h.scope"`, '"A holds" and "scope"'), 'x.ppl');
    if (r.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(r.diagnostics));
    return withResult(r.package, expr);
  };
  it.each([
    ['any with a decisive true part', any(A, SCOPE)],
    ['not', not(SCOPE)],
    ['not inside any', any(A, not(SCOPE))],
  ])('%s keeps the marker', (_name, expr) => {
    const r = evaluateProgram(preview(expr), new Map([['Fact A', T('sa/a@1')], ['Fact B', T()]]), STRING_REFS, 'supplied');
    expect(r.outputs['result']).toEqual({ marker: { holes: ['h.scope'] } });
  });
});
