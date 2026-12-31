import type { Expr } from '../../compile/types';
import type { PplDiagnostic } from '../../text/diagnostic';
import { lowerCondition } from '../../text/lower-conditions';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { ConditionNode, DefineNode, FindingNode } from '../../text/tree';

const HEADER =
  "ppl 2\nlibrary X version '1'\n" +
  `undecided "E rule": Evidence explains 'x'\nundecided "U": Boolean explains 'x'\nevidence "E": undecided "E rule"\n` +
  'define "a": true\ndefine "b": true\ndefine "c": true\n';
/** Lowers the condition of `define "T": <text>`, written on line 9, or of a finding when `inFinding` is set. */
const lower = (text: string, inFinding = false) => {
  const source = `${HEADER}${inFinding ? `finding "T": ${text} label 'L'` : `define "T": ${text}`}\n`;
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics.filter((d) => d.code !== 'LIMIT_NOT_ALONE')).toEqual([]);
  const { names } = resolveNames(tree!);
  const statement = tree!.statements.at(-1) as DefineNode | FindingNode;
  const found: PplDiagnostic[] = [];
  const expr = lowerCondition(statement.condition as ConditionNode, names, {
    evidenceValue: !inFinding,
    report: (code, span, message) => found.push({ code, severity: 'error', span, rule: 'T', message }),
  });
  return { expr, errors: found.map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column} ${d.message}`) };
};
const expr = (text: string): Expr | null => {
  const { expr: lowered, errors } = lower(text);
  expect(errors).toEqual([]);
  return lowered;
};
/** `define "T": ` is 12 characters, so the condition starts at column 13 of line 9. */
const at = (column: number) => `x.ppl:9:${column}`;
const ref = (target: string, column: number): Expr => ({ form: 'ref', target, location: at(column) });

describe('P2.4 lowerCondition: the exact Expr of each node kind', () => {
  it('true is an empty all', () => {
    expect(expr('true')).toEqual({ form: 'all', args: [], location: at(13) });
  });
  it('false is not of an empty all', () => {
    expect(expr('false')).toEqual({ form: 'not', arg: { form: 'all', args: [], location: at(13) }, location: at(13) });
  });
  it('a name is a ref', () => {
    expect(expr('"a"')).toEqual(ref('a', 13));
  });
  it('"E".value is evidenceValue of a ref', () => {
    expect(expr('"E".value')).toEqual({ form: 'evidenceValue', arg: ref('E', 13), location: at(13) });
  });
  it('and is all', () => {
    expect(expr('"a" and "b"')).toEqual({ form: 'all', args: [ref('a', 13), ref('b', 21)], location: at(13) });
  });
  it('or is any', () => {
    expect(expr('"a" or "b"')).toEqual({ form: 'any', args: [ref('a', 13), ref('b', 20)], location: at(13) });
  });
  it('not is not', () => {
    expect(expr('not "a"')).toEqual({ form: 'not', arg: ref('a', 17), location: at(13) });
  });
  it('undecided "U" is a hole', () => {
    expect(expr('undecided "U"')).toEqual({ form: 'hole', hole: 'U', location: at(13) });
  });
  it('parts of every kind nest', () => {
    expect(expr('not ("a" or "E".value) and undecided "U"')).toEqual({
      form: 'all',
      args: [
        { form: 'not', arg: { form: 'any', args: [ref('a', 18), { form: 'evidenceValue', arg: ref('E', 25), location: at(25) }], location: at(18) }, location: at(13) },
        { form: 'hole', hole: 'U', location: at(40) },
      ],
      location: at(13),
    });
  });
});

describe('P2.4 one and chain is one all', () => {
  it('a and b and c is one all of three', () => {
    expect(expr('"a" and "b" and "c"')).toEqual({ form: 'all', args: [ref('a', 13), ref('b', 21), ref('c', 29)], location: at(13) });
  });
  it('a and (b and c) stays nested', () => {
    expect(expr('"a" and ("b" and "c")')).toEqual({
      form: 'all',
      args: [ref('a', 13), { form: 'all', args: [ref('b', 22), ref('c', 30)], location: at(22) }],
      location: at(13),
    });
  });
  it('the same holds for or', () => {
    expect(expr('"a" or "b" or "c"')).toEqual({ form: 'any', args: [ref('a', 13), ref('b', 20), ref('c', 27)], location: at(13) });
    expect((expr('("a" or "b") or "c"') as Extract<Expr, { form: 'any' }>).args.map((a) => a.form)).toEqual(['any', 'ref']);
  });
});

describe('P2.4 what is refused', () => {
  it('.value in a finding gives an error that says to add a define (R-LANG-10)', () => {
    // `finding "T": ` is 13 characters.
    expect(lower('"a" and "E".value', true)).toEqual({
      expr: null,
      errors: ['TYPE_MISMATCH 9:22 Evidence is read with .value only inside a \'define\'. Add one, such as define "Has E": "E".value, and name it here.'],
    });
  });
  it('a limit is not available yet, at the limit', () => {
    const source = `${HEADER}reading "R": "E" at "Ev"\ndefine "T": "R".quantity >= 38 weeks\n`;
    const { tree } = parseProgram(source, 'x.ppl');
    const found: string[] = [];
    const node = tree!.statements.at(-1) as DefineNode;
    expect(lowerCondition(node.condition, resolveNames(tree!).names, { evidenceValue: true, report: (code, span) => found.push(`${code} ${span.start.line}:${span.start.column}`) })).toBeNull();
    expect(found).toEqual(['NOT_AVAILABLE_YET 10:13']);
  });
  it('a name that did not resolve gives null and no second error', () => {
    expect(lower('"a" and "nope"')).toEqual({ expr: null, errors: [] });
    expect(lower('"E"')).toEqual({ expr: null, errors: [] });
    expect(lower('"a".value')).toEqual({ expr: null, errors: [] });
    expect(lower('undecided "a"')).toEqual({ expr: null, errors: [] });
  });
});
