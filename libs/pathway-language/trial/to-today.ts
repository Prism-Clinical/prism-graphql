/**
 * Trial, throwaway, nonclinical: turns PPL text into the object today's `experimentalCompile` accepts.
 * Anything that object cannot express throws; nothing is dropped silently. Checks today's compiler
 * already makes (names, types, loops) are left to it.
 */
import type { ParserRuleContext } from 'antlr4ng';
import * as P from './generated/PplParser';
import { parse } from './parse';

type Obj = Record<string, unknown>;
type Class<T> = new (...args: never[]) => T;
/** What each kind of undecided item is called in today's input. */
const HOLE_TYPE = {
  Boolean: 'Decision', Conditions: 'Decision', Evidence: 'EvidenceSelectionContract<Boolean>', Urgency: 'UrgencyRequirement', Safety: 'SafetyRequirement',
} as const;
type UndecidedType = keyof typeof HOLE_TYPE;
const ESCAPES: Record<string, string> = { f: '\f', n: '\n', r: '\r', t: '\t' };

export function toToday(text: string, file: string): object {
  const { tree, errors } = parse(text, file);
  if (errors.length > 0) throw new Error(errors.map((e) => `${file}:${e.line}:${e.column}: ${e.message}`).join('\n'));

  const fail = (at: ParserRuleContext, message: string): never => {
    throw new Error(`${file}:${at.start?.line}: ${message}`);
  };
  const notToday = (at: ParserRuleContext, what: string) => fail(at, `${what}: not in today's engine`);

  // ---- Text and names

  const unquote = (at: ParserRuleContext, quoted: string): string => {
    const s = quoted.slice(1, -1).replace(/\\(?:u([0-9a-fA-F]{4})|(.))/gs, (all, hex?: string, c?: string) => {
      if (hex) return String.fromCharCode(parseInt(hex, 16));
      if (!/[`'"\\/fnrt]/.test(c!)) fail(at, `unknown escape ${all}`);
      return ESCAPES[c!] ?? c!;
    });
    return /\p{Surrogate}/u.test(s) ? fail(at, 'an escape gives invalid Unicode') : s;
  };
  const string = (at: ParserRuleContext & { STRING(): unknown }) => unquote(at, String(at.STRING()));
  const strings = (at: ParserRuleContext & { STRING(): unknown[] }) => at.STRING().map((s) => unquote(at, String(s)));
  const name = (id: P.IdentifierContext) => (id.IDENTIFIER() ? id.getText() : unquote(id, id.getText()));
  const versioned = (at: ParserRuleContext & { STRING(): unknown; versionSpecifier(): P.VersionSpecifierContext | null }) =>
    `${string(at)}@${string(at.versionSpecifier()!)}`;

  // ---- Clauses: each at most once (R-LANG-4)

  const optional = <T extends object, C extends T>(at: ParserRuleContext, clauses: readonly T[], type: Class<C>): C | undefined => {
    const found = clauses.filter((c): c is C => c instanceof type);
    if (found.length > 1) fail(at, `repeated ${type.name}`);
    return found[0];
  };
  const required = <T extends object, C extends T>(at: ParserRuleContext, clauses: readonly T[], type: Class<C>): C =>
    optional(at, clauses, type) ?? fail(at, `missing ${type.name}`);
  const annotations = (at: ParserRuleContext, list: readonly P.AnnotationContext[]): { cites?: string[]; rationale?: string } => {
    const clauses = list.map((a) => a.citesClause() ?? a.rationaleClause()!);
    const cites = optional(at, clauses, P.CitesClauseContext);
    const rationale = optional(at, clauses, P.RationaleClauseContext);
    return { ...(cites && { cites: cites.identifier().map(name) }), ...(rationale && { rationale: string(rationale) }) };
  };

  // ---- Names this converter must look up itself

  const statements = tree.statement();
  const table = <T extends ParserRuleContext>(pick: (s: P.StatementContext) => T | null, id: (t: T) => P.IdentifierContext) => {
    const out = new Map<string, T>();
    for (const s of statements) {
      const t = pick(s);
      if (!t) continue;
      if (out.has(name(id(t)))) fail(t, `"${name(id(t))}" is defined twice`);
      out.set(name(id(t)), t);
    }
    return out;
  };
  const find = <T>(map: Map<string, T>, id: P.IdentifierContext, what: string): T => map.get(name(id)) ?? fail(id, `no ${what} "${name(id)}"`);
  const codesystems = table((s) => s.codesystemDefinition(), (d) => d.identifier());
  const valuesets = table((s) => s.valuesetDefinition(), (d) => d.identifier());
  const undecided = table((s) => s.undecidedDeclaration(), (d) => d.identifier());
  const unused = new Set(undecided.keys());

  const system = (id: P.IdentifierContext) => {
    const c = find(codesystems, id, 'codesystem');
    if (c.versionSpecifier()) notToday(c, 'codesystem version');
    return string(c.codesystemId());
  };
  const valueset = (id: P.IdentifierContext) => {
    const v = find(valuesets, id, 'valueset');
    return v.versionSpecifier() ? `${string(v.valuesetId())}@${string(v.versionSpecifier()!)}` : string(v.valuesetId());
  };
  const hole = (id: P.IdentifierContext, type: UndecidedType) => {
    const u = find(undecided, id, 'undecided item');
    if (u.undecidedType().getText() !== type) fail(id, `"${name(id)}" is ${u.undecidedType().getText()}, but ${type} is needed here`);
    const { cites, rationale } = annotations(u, u.annotation());
    if (rationale !== undefined) notToday(u, 'rationale on an undecided item');
    const explains = strings(u);
    if (explains.length !== 1) fail(u, 'one explains clause is needed');
    unused.delete(name(id));
    return { hole: { id: name(id), type: HOLE_TYPE[type], explains: explains[0], ...(cites && { cites }) } };
  };

  // ---- Conditions

  const andChain = (e: P.ExpressionContext): P.ExpressionContext[] => (e instanceof P.AndExpressionContext ? e.expression().flatMap(andChain) : [e]);
  const expression = (e: P.ExpressionContext): Obj => {
    if (e instanceof P.AndExpressionContext) return { all: andChain(e).map(expression) };
    if (e instanceof P.OrExpressionContext) return notToday(e, 'or');
    if (e instanceof P.NotExpressionContext) return notToday(e, 'not');
    if (e instanceof P.UndecidedExpressionContext) return hole(e.undecidedReference().identifier(), 'Boolean');
    const t = (e as P.TermExpressionContext).expressionTerm();
    if (t instanceof P.InvocationExpressionTermContext) {
      const evidence = expressionTerm(t.expressionTerm());
      const member = t.qualifiedInvocation() as P.QualifiedMemberInvocationContext;
      if (!('ref' in evidence) || name(member.referentialIdentifier().identifier()) !== 'value') fail(t, 'only "Name".value is supported');
      return { evidenceValue: evidence };
    }
    return expressionTerm(t);
  };
  const expressionTerm = (t: P.ExpressionTermContext): Obj => {
    const term = t instanceof P.TermExpressionTermContext ? t.term() : fail(t, 'only "Name".value is supported');
    if (term instanceof P.ParenthesizedTermContext) return expression(term.expression());
    if (term instanceof P.LiteralTermContext) return term.getText() === 'true' ? { all: [] } : notToday(term, 'false');
    return { ref: name(((term as P.InvocationTermContext).invocation() as P.MemberInvocationContext).referentialIdentifier().identifier()) };
  };
  const conditions = (list: P.ConditionListContext) => {
    if (list instanceof P.NoConditionsContext) return [];
    if (list instanceof P.UndecidedConditionsContext) return hole(list.identifier(), 'Conditions');
    return (list as P.SomeConditionsContext).expression().map(expression);
  };

  // ---- Statements

  const criterion = (c: P.CriterionContext): Obj => {
    const open = c.undecidedReference();
    if (open) return hole(open.identifier(), 'Boolean');
    const field = name(c.identifier()!);
    if (field !== 'assertion') notToday(c, `a criterion on ${field}`);
    return { eq: [{ field: ['c', field] }, { enum: `AssertionValue.${string(c)}` }] };
  };
  const contract = (d: P.EvidenceDeclarationContext): Obj => {
    const clauses = d.evidenceClause();
    const policy = required(d, clauses, P.EvidencePolicyContext);
    if (versioned(policy) !== 'explicit-assertion@0') notToday(policy, `policy ${versioned(policy)}`);
    const admit = required(d, clauses, P.EvidenceAdmitContext);
    required(admit, admit.admitRule(), P.AdmitEpisodeContext);
    const encounter = required(admit, admit.admitRule(), P.AdmitEncounterContext);
    const same = (field: string) => ({ eq: [{ field: ['c', field] }, { ref: `ctx.${field}` }] });
    return {
      retrieve: {
        type: versioned(required(d, clauses, P.EvidenceRecordsContext)),
        sources: strings(required(d, clauses, P.EvidenceSourcesContext)),
        valueSet: valueset(required(d, clauses, P.EvidenceConceptContext).identifier()),
      },
      corrections: { authority: versioned(required(d, clauses, P.EvidenceCorrectionsContext)) },
      admissible: {
        episode: same('episode'),
        encounter: encounter.getText() === 'encounterany' ? { anyInEpisode: true } : same('encounter'),
        assertionKind: { in: strings(required(admit, admit.admitRule(), P.AdmitKindContext)) },
      },
      policy: 'explicit-assertion-v0',
      establishes: criterion(required(d, clauses, P.EvidenceEstablishedContext).criterion()),
      refutes: criterion(required(d, clauses, P.EvidenceRefutedContext).criterion()),
      obligations: [{ disjoint: ['establishes', 'refutes'] }],
    };
  };
  const assessment = (ask: P.EvidenceAskContext): Obj => {
    if (ask.settlesClause()) notToday(ask, 'settles');
    const [prompt, ...answers] = strings(ask);
    if (answers.join() !== 'Affirmed,Denied') notToday(ask, `answers ${answers.join(', ')}`);
    return { prompt, answerType: 'ReportedAssertion', answers: { affirmed: { enum: 'AssertionValue.Affirmed' }, denied: { enum: 'AssertionValue.Denied' } } };
  };
  const evidence = (d: P.EvidenceDeclarationContext): Obj => {
    const open = d.undecidedReference();
    const ask = optional(d, d.evidenceClause(), P.EvidenceAskContext);
    return {
      id: name(d.identifier()), kind: 'EvidenceQuery', subject: 'patient', output: 'Evidence<Boolean>',
      contract: open ? hole(open.identifier(), 'Evidence') : contract(d),
      ...(ask && { assessment: assessment(ask) }), ...annotations(d, d.annotation()),
    };
  };
  const predicate = (d: P.ExpressionDefinitionContext | P.ApplicabilityDeclarationContext, notes: P.AnnotationContext[]): Obj =>
    ({ id: name(d.identifier()), kind: 'Predicate', expr: expression(d.expression()), ...annotations(d, notes) });
  const finding = (d: P.FindingDeclarationContext): Obj => {
    const heading = optional(d, d.findingClause(), P.FindingHeadingContext);
    const urgency = optional(d, d.findingClause(), P.FindingUrgencyContext);
    return {
      id: name(d.identifier()), kind: 'Finding', status: expression(d.expression()), label: string(required(d, d.findingClause(), P.FindingLabelContext)),
      ...(heading && { heading: string(heading) }), ...(urgency && { urgency: hole(urgency.undecidedReference().identifier(), 'Urgency') }),
      ...annotations(d, d.annotation()),
    };
  };
  const recommendation = (d: P.RecommendationDeclarationContext): Obj => {
    const clauses = d.recommendationClause();
    const safety = required(d, clauses, P.RecommendationSafetyContext);
    const open = safety.undecidedReference();
    required(d, clauses, P.RecommendationReviewContext);
    const notes = annotations(d, d.annotation());
    return {
      id: name(d.identifier()), kind: 'Recommendation',
      action: { kind: 'Education', text: string(required(d, clauses, P.RecommendationActionContext)), ...(notes.cites && { cites: notes.cites }) },
      indication: expression(required(d, clauses, P.RecommendationIndicatedContext).expression()),
      prerequisites: conditions(required(d, clauses, P.RecommendationRequiresContext).conditionList()),
      exclusions: conditions(required(d, clauses, P.RecommendationExcludedContext).conditionList()),
      safety: open ? hole(open.identifier(), 'Safety') : { policy: versioned(safety) },
      review: 'clinician_required', ...notes,
    };
  };
  const citation = (d: P.CitationDeclarationContext): Obj => {
    const clauses = d.citationClause();
    const quotes = clauses.filter((c) => c instanceof P.CitationQuoteContext).map((c) => [c.NUMBER().getText(), string(c)] as const);
    if (new Set(quotes.map(([line]) => line)).size !== quotes.length) fail(d, 'a line is quoted twice');
    return {
      id: name(d.identifier()), kind: 'EvidenceReference', file: string(required(d, clauses, P.CitationFileContext)), sha256: string(required(d, clauses, P.CitationSha256Context)),
      lines: required(d, clauses, P.CitationLinesContext).NUMBER().map((n) => Number(n.getText())), quote: Object.fromEntries(quotes),
    };
  };
  const expansion = (d: P.ExpansionDeclarationContext): [string, Obj] => {
    const [target, ...covered] = d.identifier();
    return [valueset(target!), { expansion: d.expansionCode().map((c) => ({ system: system(c.identifier()), code: string(c.codeId()) })), coveredSystems: covered.map(system) }];
  };

  // ---- The program

  if (tree.NUMBER().getText() !== '2') fail(tree, `unknown language version ${tree.NUMBER().getText()}`);
  const nodes: Obj[] = [];
  const references: Obj[] = [];
  const expansions: [string, Obj][] = [];
  const applicabilities: Obj[] = [];
  for (const s of statements) {
    const [e, r, f, d, a, c, x] = [s.evidenceDeclaration(), s.recommendationDeclaration(), s.findingDeclaration(), s.expressionDefinition(), s.applicabilityDeclaration(), s.citationDeclaration(), s.expansionDeclaration()];
    if (e) nodes.push(evidence(e));
    else if (r) nodes.push(recommendation(r));
    else if (f) nodes.push(finding(f));
    else if (d) nodes.push(predicate(d, s.annotation()));
    else if (a) applicabilities.push(predicate(a, s.annotation()));
    else {
      // Today's input has no place for a note on a code system, value set, expansion or citation.
      if (s.annotation().length > 0) notToday(s, 'cites or rationale on this declaration');
      if (c) references.push(citation(c));
      else if (x) expansions.push(expansion(x));
    }
  }
  if (applicabilities.length !== 1) fail(tree, `one applicability is needed, found ${applicabilities.length}`);
  if (new Set(expansions.map(([id]) => id)).size !== expansions.length) fail(tree, 'a value set has two expansions');
  // It would disappear from today's input, and with it the block on publication (R-UND-2).
  for (const id of unused) fail(undecided.get(id)!, `undecided "${id}" is never used, and today's input has no place for it`);

  const library = tree.libraryDefinition().qualifiedIdentifier();
  const rationale = tree.rationaleClause();
  const nonclinical = tree.children.some((c) => c.getText() === 'nonclinical');
  return {
    ppl: { languageVersion: 'ppl-1', capabilityProfileVersion: 'ppl-core-v0', ...(rationale && { sourceStatus: string(rationale) }) },
    package: { id: [...library.qualifier().map((q) => name(q.identifier())), name(library.identifier())].join('.'), state: 'Draft', ...(nonclinical && { nonclinical: true }) },
    ...(references.length > 0 && { references }),
    ...(expansions.length > 0 && { valueSets: Object.fromEntries(expansions) }),
    applicability: applicabilities[0],
    nodes,
  };
}
