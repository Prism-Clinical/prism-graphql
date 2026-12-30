/**
 * Trial, throwaway, nonclinical (P0.11): reads, from the trial's parse tree, each condition as a small tree of
 * `and`, `or`, `not`, names and constants, and each `ask`'s `settles` list. Nothing is evaluated here.
 */
import * as P from '../generated/PplParser';
import { parse } from '../parse';

export type Cond =
  | { op: 'and' | 'or'; args: [Cond, Cond] }
  | { op: 'not'; arg: Cond }
  /** A `define` or applicability, by name. */
  | { op: 'name'; name: string }
  | { op: 'const'; value: boolean }
  /** `"Evidence".value` */
  | { op: 'value'; evidence: string }
  /** `undecided "Name"` */
  | { op: 'undecided'; name: string };

export interface Recommendation { indicated: Cond; requires: Cond[]; excluded: Cond[] }
export interface Program {
  /** Every `define` and `applicability`, by name. */
  defines: Map<string, Cond>;
  findings: Map<string, Cond>;
  recommendations: Map<string, Recommendation>;
  /** Evidence that has an `ask`, with its `settles` words; empty if the `ask` has no `settles`. */
  asks: Map<string, string[]>;
}

export function read(text: string, file: string): Program {
  const { tree, errors } = parse(text, file);
  if (errors.length > 0) throw new Error(errors.map((e) => `${file}:${e.line}:${e.column}: ${e.message}`).join('\n'));

  const name = (id: P.IdentifierContext): string => {
    const t = id.getText();
    if (id.IDENTIFIER()) return t;
    if (t.includes('\\')) throw new Error(`${file}: an escape in ${t} is not read by the trial`);
    return t.slice(1, -1);
  };
  const cond = (e: P.ExpressionContext): Cond => {
    if (e instanceof P.AndExpressionContext || e instanceof P.OrExpressionContext) {
      const [a, b] = e.expression();
      return { op: e instanceof P.AndExpressionContext ? 'and' : 'or', args: [cond(a!), cond(b!)] };
    }
    if (e instanceof P.NotExpressionContext) return { op: 'not', arg: cond(e.expression()) };
    if (e instanceof P.UndecidedExpressionContext) return { op: 'undecided', name: name(e.undecidedReference().identifier()) };
    return term((e as P.TermExpressionContext).expressionTerm());
  };
  const term = (t: P.ExpressionTermContext): Cond => {
    if (t instanceof P.InvocationExpressionTermContext) {
      const inner = term(t.expressionTerm());
      const member = name((t.qualifiedInvocation() as P.QualifiedMemberInvocationContext).referentialIdentifier().identifier());
      if (inner.op !== 'name' || member !== 'value') throw new Error(`${file}:${t.start?.line}: only "Name".value is read`);
      return { op: 'value', evidence: inner.name };
    }
    const x = (t as P.TermExpressionTermContext).term();
    if (x instanceof P.ParenthesizedTermContext) return cond(x.expression());
    if (x instanceof P.LiteralTermContext) return { op: 'const', value: x.getText() === 'true' };
    return { op: 'name', name: name(((x as P.InvocationTermContext).invocation() as P.MemberInvocationContext).referentialIdentifier().identifier()) };
  };
  const list = (l: P.ConditionListContext): Cond[] => {
    if (l instanceof P.NoConditionsContext) return [];
    if (l instanceof P.UndecidedConditionsContext) return [{ op: 'undecided', name: name(l.identifier()) }];
    return (l as P.SomeConditionsContext).expression().map(cond);
  };

  const program: Program = { defines: new Map(), findings: new Map(), recommendations: new Map(), asks: new Map() };
  for (const s of tree.statement()) {
    const [d, a, f, r, e] = [s.expressionDefinition(), s.applicabilityDeclaration(), s.findingDeclaration(), s.recommendationDeclaration(), s.evidenceDeclaration()];
    if (d) program.defines.set(name(d.identifier()), cond(d.expression()));
    else if (a) program.defines.set(name(a.identifier()), cond(a.expression()));
    else if (f) program.findings.set(name(f.identifier()), cond(f.expression()));
    else if (r) {
      const clauses = r.recommendationClause();
      const one = <C>(type: new (...args: never[]) => C): C => {
        const found = clauses.filter((c): c is P.RecommendationClauseContext & C => c instanceof type);
        if (found.length !== 1) throw new Error(`${file}:${r.start?.line}: one ${type.name} is needed`);
        return found[0]!;
      };
      program.recommendations.set(name(r.identifier()), {
        indicated: cond(one(P.RecommendationIndicatedContext).expression()),
        requires: list(one(P.RecommendationRequiresContext).conditionList()),
        excluded: list(one(P.RecommendationExcludedContext).conditionList()),
      });
    } else if (e) {
      for (const c of e.evidenceClause()) if (c instanceof P.EvidenceAskContext) program.asks.set(name(e.identifier()), c.settlesClause()?.settledCause().map((w) => w.getText()) ?? []);
    }
  }
  return program;
}
