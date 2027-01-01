import type { CompiledDeclaration, CompiledProgram, ExplicitAssertionContract, Expr } from '../compile/types';
import { contractDigest, contractDigestProjection } from '../identity';
import type { PplDiagnostic } from './diagnostic';
import { locationOf } from './lower-conditions';
import { pinnedId } from './lower-evidence';
import type { Span } from './span';
import type { ConditionNode, EvidenceNode, ProgramNode, RecommendationNode } from './tree';

/**
 * Rules that can never work, found before any patient is seen (P6.12 and P6.13; R-FIX-2, R-DL-7).
 *
 * NOT CONNECTED YET: `compileText` does not call this, because phases 1 to 5 may change no result. Phase 6 connects it.
 *
 * For each recommendation, every true/false combination of the items behind it is tried. Unknown need not be: with
 * `and`, `or` and `not`, filling in an unknown never undoes a settled result. All combinations are worked out at
 * once, as a table with one bit for each, so 20 items are 32,768 words. A fact that needs a third value (`known`,
 * R-CHK-1) can take two bits here; it does not compile yet.
 */

/** More items than this behind one recommendation are not checked: 2^20 combinations. */
const ITEM_LIMIT = 20;

/** One bit for each combination: bit `c % 32` of word `c / 32`. Never changed once made. */
type Table = Uint32Array;
/** In one word, the combinations in which each of the first five items is true. */
const WITHIN_WORD = [0xaaaaaaaa, 0xcccccccc, 0xf0f0f0f0, 0xff00ff00, 0xffff0000];

type Recommendation = Extract<CompiledDeclaration, { kind: 'Recommendation' }>;

/** One thing that must hold for the recommendation to be proposed. */
interface Clause {
  readonly expr: Expr;
  /** What `expr` must be: false for an exclusion. */
  readonly must: boolean;
  readonly span: Span;
  /** The clause and the value it must have, as a message says it. */
  readonly says: string;
}

/** `program` is the compiled form of `tree`. Reports in the order the statements are written. */
export function analyzeProgram(tree: ProgramNode, program: CompiledProgram): PplDiagnostic[] {
  const declarations = new Map(program.declarations.map((d) => [d.id, d]));
  const found: PplDiagnostic[] = [];
  for (const node of tree.statements) {
    if (node.kind === 'evidence') found.push(...neverMatches(tree, node, program));
    if (node.kind !== 'recommendation') continue;
    const compiled = declarations.get(node.name.value);
    if (compiled?.kind !== 'Recommendation') throw new Error(`invariant: the recommendation ${JSON.stringify(node.name.value)} was not compiled`);
    const clauses = clausesOf(tree, node, compiled, program.applicabilityId);
    const items = itemsOf(clauses, program, declarations);
    const name = node.name.value;
    if (items.count > ITEM_LIMIT) {
      found.push({
        code: 'ANALYSIS_LIMIT',
        severity: 'warning',
        span: node.name.span,
        rule: name,
        message: `"${name}" depends on ${items.count} evidence and undecided items, and at most ${ITEM_LIMIT} can be checked. Whether it can ever be proposed was not checked.`,
      });
      continue;
    }
    const conflict = conflictOf(clauses, items);
    if (conflict === null) continue;
    const last = conflict[conflict.length - 1]!;
    const says = conflict.map((clause) => clause.says).join('; ');
    found.push({
      code: 'RECOMMENDATION_NEVER_PROPOSED',
      severity: 'error',
      span: last.span,
      rule: name,
      message: `"${name}" can never be proposed, whatever the patient's records say. ${conflict.length === 1 ? `This can never hold: ${says}. Change it.` : `These can never all hold together: ${says}. Change one of them.`}`,
      ...(conflict.length === 1 ? {} : { related: conflict[0]!.span }),
    });
  }
  return found;
}

/**
 * P6.13: evidence that no record can match, because its value set has no code or it admits no kind of record. Each
 * is an error at its own clause. Evidence whose whole rule is undecided has no clauses, so nothing is said of it.
 */
function neverMatches(tree: ProgramNode, node: EvidenceNode, program: CompiledProgram): PplDiagnostic[] {
  const contract = program.declarations.flatMap((d) => (d.kind === 'EvidenceQuery' && d.id === node.name.value ? [d.contract] : []))[0];
  if (contract === undefined) throw new Error(`invariant: the evidence ${JSON.stringify(node.name.value)} was not compiled`);
  if (contract.kind === 'hole') return [];
  const found: PplDiagnostic[] = [];
  const add = (span: Span, why: string, related?: Span): void =>
    void found.push({ code: 'EVIDENCE_NEVER_MATCHES', severity: 'error', span, rule: node.name.value, message: `No record can ever count for "${node.name.value}": ${why}`, ...(related === undefined ? {} : { related }) });
  if (program.valueSets[contract.valueSet]!.expansion.length === 0) {
    // One value set may have two names, so its expansion is found by the value set and not by the name.
    const named = new Set(tree.statements.flatMap((s) => (s.kind === 'valueset' && pinnedId(s.id, s.version) === contract.valueSet ? [s.name.value] : [])));
    const expansion = tree.statements.find((s) => s.kind === 'expansion' && named.has(s.valueset.value))!;
    add(node.concept!.span, `the value set "${node.concept!.value}" has no codes. Its expansion on line ${expansion.span.start.line} says 'codes none'. Add the codes there, or name another value set here.`, expansion.span);
  }
  if (contract.admissible.assertionKinds.length === 0) add(node.admit!.kinds!.span, "it admits no kind of record. Write the kinds that count in place of 'kind none'.");
  return found;
}

/** What must hold for a recommendation to be proposed: the reducer's `all(applicability, indication, prerequisites, not exclusions)`. */
function clausesOf(tree: ProgramNode, node: RecommendationNode, compiled: Recommendation, applicabilityId: string): Clause[] {
  const applicability = tree.statements.find((s) => s.kind === 'applicability');
  if (applicability?.kind !== 'applicability' || node.indicated === null) throw new Error('invariant: a program with a missing clause was compiled');
  const on = (span: Span): string => `on line ${span.start.line}`;
  const clauses: Clause[] = [
    { expr: { form: 'ref', target: applicabilityId, location: compiled.location }, must: true, span: applicability.name.span, says: `the applicability "${applicabilityId}" ${on(applicability.name.span)} is true` },
    {
      expr: compiled.indication,
      must: true,
      span: node.indicated.span,
      says: node.indicated.kind === 'routes' ? `a route of 'indicated by routes' ${on(node.indicated.span)} is open` : `'indicated when' ${on(node.indicated.span)} is true`,
    },
  ];
  const named = (condition: ConditionNode): string => (condition.kind === 'reference' ? `"${condition.name.value}"` : 'the condition');
  const add = (group: Recommendation['prerequisites'], list: RecommendationNode['requires'], word: string, must: boolean): void => {
    // An undecided list may turn out empty, and an empty list stops nothing.
    if (group.kind === 'hole') return;
    const written = list?.kind === 'conditions' ? list.conditions : [];
    group.elements.forEach((expr, i) => {
      const condition = written[i];
      if (condition) return void clauses.push({ expr, must, span: condition.span, says: `${named(condition)} after '${word}' ${on(condition.span)} is ${must}` });
      // After the written exclusions come those that overrides added (`lowerOverrides`), each at the place of its override.
      const override = tree.statements
        .flatMap((s) => (s.kind === 'recommendation' ? (s.overrides ?? []).map((target) => ({ by: s.name.value, span: target.span })) : []))
        .find(({ span }) => locationOf(span) === expr.location);
      if (override === undefined) throw new Error(`invariant: a condition of ${JSON.stringify(compiled.id)} at ${expr.location} was not written`);
      clauses.push({ expr, must, span: override.span, says: `"${override.by}", which overrides it ${on(override.span)}, does not apply` });
    });
  };
  add(compiled.prerequisites, node.requires, 'requires', true);
  add(compiled.exclusions, node.excluded, 'excluded when', false);
  return clauses;
}

interface Items {
  readonly count: number;
  /** The combinations in which an expression is true. */
  readonly tableOf: (expr: Expr) => Table;
}

/** The evidence and undecided items that the clauses read, through every rule between. */
function itemsOf(clauses: readonly Clause[], program: CompiledProgram, declarations: ReadonlyMap<string, CompiledDeclaration>): Items {
  const ruleOf = (id: string): Extract<CompiledDeclaration, { kind: 'Predicate' }> => {
    const d = declarations.get(id);
    if (d?.kind !== 'Predicate') throw new Error(`invariant: a condition reads ${JSON.stringify(id)}, which is not a rule`);
    return d;
  };
  /** What an item is, so that two places that read one item are one. */
  const keyOf = (expr: Extract<Expr, { form: 'evidenceValue' | 'hole' }>): string => {
    // One undecided item is one decision wherever it stands (R-UND-8). An undecided list gets here only through an
    // override, always as a part that can be false and so lets the overridden recommendation through.
    if (expr.form === 'hole') return `undecided ${expr.hole}`;
    const query = expr.arg.form === 'ref' ? declarations.get(expr.arg.target) : undefined;
    if (query?.kind !== 'EvidenceQuery') throw new Error('invariant: .value reads something that is not evidence');
    const { contract } = query;
    // An incomplete rule has no identity. It counts on its own, which can miss a conflict and never invents one.
    if (contract.kind !== 'explicit-assertion-v0') return `evidence ${query.id}`;
    const complete = query as Extract<CompiledDeclaration<ExplicitAssertionContract>, { kind: 'EvidenceQuery' }>;
    return `contract ${contractDigest(contractDigestProjection(program, complete)).sha256}`;
  };

  const positions = new Map<string, number>();
  const visited = new Set<string>();
  const collect = (expr: Expr): void => {
    if (expr.form === 'evidenceValue' || expr.form === 'hole') {
      const key = keyOf(expr);
      if (!positions.has(key)) positions.set(key, positions.size);
    } else if (expr.form === 'ref') {
      if (visited.has(expr.target)) return;
      visited.add(expr.target);
      collect(ruleOf(expr.target).expr);
    } else if (expr.form === 'not') collect(expr.arg);
    else expr.args.forEach(collect);
  };
  clauses.forEach((clause) => collect(clause.expr));

  const words = 2 ** Math.max(0, positions.size - 5);
  const item = (position: number): Table =>
    position < 5 ? new Uint32Array(words).fill(WITHIN_WORD[position]!) : Uint32Array.from({ length: words }, (_, word) => ((word >>> (position - 5)) & 1 ? 0xffffffff : 0));
  const rules = new Map<string, Table>();
  const tableOf = (expr: Expr): Table => {
    switch (expr.form) {
      case 'evidenceValue':
      case 'hole':
        return item(positions.get(keyOf(expr))!);
      case 'ref': {
        const table = rules.get(expr.target) ?? tableOf(ruleOf(expr.target).expr);
        rules.set(expr.target, table);
        return table;
      }
      case 'not':
        return tableOf(expr.arg).map((word) => ~word);
      case 'all':
        return both(expr.args.map(tableOf), words);
      case 'any': {
        const out = new Uint32Array(words);
        for (const table of expr.args.map(tableOf)) for (let i = 0; i < words; i += 1) out[i]! |= table[i]!;
        return out;
      }
    }
  };
  return { count: positions.size, tableOf };
}

/** The combinations that are in every table. */
function both(tables: readonly Table[], words: number): Table {
  const out = new Uint32Array(words).fill(0xffffffff);
  for (const table of tables) for (let i = 0; i < words; i += 1) out[i]! &= table[i]!;
  return out;
}

/** The clauses that cannot all hold in any combination, with none that could be left out; null when all can hold. */
function conflictOf(clauses: readonly Clause[], items: Items): Clause[] | null {
  const held = clauses.map((clause) => ({ clause, table: items.tableOf(clause.must ? clause.expr : { form: 'not', arg: clause.expr, location: clause.expr.location }) }));
  const never = (some: typeof held): boolean => both(some.map(({ table }) => table), held[0]!.table.length).every((word) => word === 0);
  if (!never(held)) return null;
  let conflict = held;
  for (const one of held) {
    const without = conflict.filter((other) => other !== one);
    if (never(without)) conflict = without;
  }
  return conflict.map(({ clause }) => clause);
}
