import type { CompiledDeclaration, CompiledProgram, ExplicitAssertionContract, Expr } from '../compile/types';
import { contractDigest, contractDigestProjection } from '../identity';
import { quote } from '../quote';
import { lineOf, type PplDiagnostic } from './diagnostic';
import { locationOf } from './lower-conditions';
import { pinnedId } from './lower-evidence';
import type { Span } from './span';
import type { NamedStatement } from './names';
import { shownName } from './text';
import type { ConditionNode, EvidenceNode, ProgramNode, RecommendationNode, StatementNode } from './tree';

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
  /** The clause and the value it must have, as a message that stands at `from` says it. */
  readonly says: (from: Span) => string;
  /** True for a condition of a `requires` or `excluded when` list, and for one that an override added. */
  readonly listed?: true;
}

/** `program` is the compiled form of `tree`. Reports in the order the statements are written. */
export function analyzeProgram(tree: ProgramNode, program: CompiledProgram): PplDiagnostic[] {
  const declarations = new Map(program.declarations.map((d) => [d.id, d]));
  const found: PplDiagnostic[] = [];
  for (const node of tree.statements) {
    if (node.kind === 'evidence') found.push(...neverMatches(tree, node, program));
    if (node.kind !== 'recommendation') continue;
    const compiled = declarations.get(node.name.value);
    if (compiled?.kind !== 'Recommendation') throw new Error(`invariant: the recommendation ${quote(node.name.value)} was not compiled`);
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
    const says = conflict.map((clause) => clause.says(last.span)).join('; ');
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
  if (contract === undefined) throw new Error(`invariant: the evidence ${quote(node.name.value)} was not compiled`);
  if (contract.kind === 'hole') return [];
  const found: PplDiagnostic[] = [];
  const add = (span: Span, why: string, related?: Span): void =>
    void found.push({ code: 'EVIDENCE_NEVER_MATCHES', severity: 'error', span, rule: node.name.value, message: `No record can ever count for "${node.name.value}": ${why}`, ...(related === undefined ? {} : { related }) });
  if (program.valueSets[contract.valueSet]!.expansion.length === 0) {
    // One value set may have two names, so its expansion is found by the value set and not by the name.
    const named = new Set(tree.statements.flatMap((s) => (s.kind === 'valueset' && pinnedId(s.id, s.version) === contract.valueSet ? [s.name.value] : [])));
    // One of a shared file is not in this tree.
    const expansion = tree.statements.find((s) => s.kind === 'expansion' && named.has(s.valueset.value));
    add(node.concept!.span, `the value set ${shownName(node.concept!)} has no codes. Its expansion ${expansion ? `on ${lineOf(expansion.span, node.concept!.span)}` : 'in the shared file'} says 'codes none'. Add the codes there, or name another value set here.`, expansion?.span);
  }
  if (contract.admissible.assertionKinds.length === 0) add(node.admit!.kinds!.span, "it admits no kind of record. Write the kinds that count in place of 'kind none'.");
  return found;
}

/** What must hold for a recommendation to be proposed: the reducer's `all(applicability, indication, prerequisites, not exclusions)`. */
function clausesOf(tree: ProgramNode, node: RecommendationNode, compiled: Recommendation, applicabilityId: string): Clause[] {
  const applicability = tree.statements.find((s) => s.kind === 'applicability');
  if (applicability?.kind !== 'applicability' || node.indicated === null) throw new Error('invariant: a program with a missing clause was compiled');
  const on = (span: Span, from: Span): string => `on ${lineOf(span, from)}`;
  const clauses: Clause[] = [
    { expr: { form: 'ref', target: applicabilityId, location: compiled.location }, must: true, span: applicability.name.span, says: (from) => `the applicability "${applicabilityId}" ${on(applicability.name.span, from)} is true` },
    {
      expr: compiled.indication,
      must: true,
      span: node.indicated.span,
      says: (from) => node.indicated!.kind === 'routes' ? `a route of 'indicated by routes' ${on(node.indicated!.span, from)} is open` : `'indicated when' ${on(node.indicated!.span, from)} is true`,
    },
  ];
  const named = (condition: ConditionNode): string => (condition.kind === 'reference' ? shownName(condition.name) : 'the condition');
  const add = (group: Recommendation['prerequisites'], list: RecommendationNode['requires'], word: string, must: boolean): void => {
    // An undecided list may turn out empty, and an empty list stops nothing.
    if (group.kind === 'hole') return;
    const written = list?.kind === 'conditions' ? list.conditions : [];
    group.elements.forEach((expr, i) => {
      const condition = written[i];
      if (condition) return void clauses.push({ expr, must, span: condition.span, listed: true, says: (from) => `${named(condition)} after '${word}' ${on(condition.span, from)} is ${must}` });
      // After the written exclusions come those that overrides added (`lowerOverrides`), each at the place of its override.
      const override = tree.statements
        .flatMap((s) => (s.kind === 'recommendation' ? (s.overrides ?? []).map((target) => ({ by: s.name.value, span: target.span })) : []))
        .find(({ span }) => locationOf(span) === expr.location);
      if (override === undefined) throw new Error(`invariant: a condition of ${quote(compiled.id)} at ${expr.location} was not written`);
      clauses.push({ expr, must, span: override.span, listed: true, says: (from) => `"${override.by}", which overrides it ${on(override.span, from)}, does not apply` });
    });
  };
  add(compiled.prerequisites, node.requires, 'requires', true);
  add(compiled.exclusions, node.excluded, 'excluded when', false);
  return clauses;
}

interface Items {
  readonly count: number;
  /** How many of them are evidence. */
  readonly evidence: number;
  /** The combinations in which an expression is true. */
  readonly tableOf: (expr: Expr) => Table;
  /**
   * True when, with some items not known, every one of `others` is true and `one` is not yet true. Then `one` makes
   * the recommendation wait for an answer, which no true/false combination shows. True also when there are too
   * many items to try (3^n), so that nothing is called useless unchecked.
   */
  readonly waits: (others: readonly Expr[], one: Expr) => boolean;
}

/** Items up to which true, false and not known are all tried: 3^12 is 531,441 combinations. */
const WAIT_LIMIT = 12;

/** The evidence and undecided items that the clauses read, through every rule between. */
function itemsOf(clauses: readonly Clause[], program: CompiledProgram, declarations: ReadonlyMap<string, CompiledDeclaration>): Items {
  const ruleOf = (id: string): Extract<CompiledDeclaration, { kind: 'Predicate' }> => {
    const d = declarations.get(id);
    if (d?.kind !== 'Predicate') throw new Error(`invariant: a condition reads ${quote(id)}, which is not a rule`);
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
  // True, false or null for not known: `and`, `or` and `not` as the engine works them out.
  const valueOf = (expr: Expr, values: readonly (boolean | null)[]): boolean | null => {
    switch (expr.form) {
      case 'evidenceValue':
      case 'hole':
        return values[positions.get(keyOf(expr))!]!;
      case 'ref':
        return valueOf(ruleOf(expr.target).expr, values);
      case 'not': {
        const value = valueOf(expr.arg, values);
        return value === null ? null : !value;
      }
      case 'all':
      case 'any': {
        const settles = expr.form === 'any';
        const parts = expr.args.map((arg) => valueOf(arg, values));
        return parts.includes(settles) ? settles : parts.includes(null) ? null : !settles;
      }
    }
  };
  const waits = (others: readonly Expr[], one: Expr): boolean => {
    if (positions.size > WAIT_LIMIT) return true;
    const values: (boolean | null)[] = new Array(positions.size).fill(true);
    const options = [true, false, null];
    for (let c = 0; c < 3 ** positions.size; c += 1) {
      for (let i = 0, rest = c; i < values.length; i += 1, rest = Math.floor(rest / 3)) values[i] = options[rest % 3]!;
      if (valueOf(one, values) !== true && others.every((other) => valueOf(other, values) === true)) return true;
    }
    return false;
  };
  return { count: positions.size, evidence: [...positions.keys()].filter((key) => !key.startsWith('undecided ')).length, tableOf, waits };
}

/** The combinations that are in every table. */
function both(tables: readonly Table[], words: number): Table {
  const out = new Uint32Array(words).fill(0xffffffff);
  for (const table of tables) for (let i = 0; i < words; i += 1) out[i]! &= table[i]!;
  return out;
}

/** Each clause with the combinations in which it holds. */
const heldOf = (clauses: readonly Clause[], items: Items) =>
  clauses.map((clause) => {
    const expr: Expr = clause.must ? clause.expr : { form: 'not', arg: clause.expr, location: clause.expr.location };
    return { clause, expr, table: items.tableOf(expr) };
  });

/** The clauses that cannot all hold in any combination, with none that could be left out; null when all can hold. */
function conflictOf(clauses: readonly Clause[], items: Items): Clause[] | null {
  const held = heldOf(clauses, items);
  const never = (some: typeof held): boolean => both(some.map(({ table }) => table), held[0]!.table.length).every((word) => word === 0);
  if (!never(held)) return null;
  let conflict = held;
  for (const one of held) {
    const without = conflict.filter((other) => other !== one);
    if (never(without)) conflict = without;
  }
  return conflict.map(({ clause }) => clause);
}

// ---- Warnings (P6.14; R-FIX-2) -------------------------------------------------------------------

/**
 * P6.14: what is written and changes nothing. All are warnings, so none stops compilation.
 *
 * NOT CONNECTED YET, like `analyzeProgram`, and kept apart from it so that connecting one does not bring the other.
 * Like the errors, these try every true/false combination (R-FIX-2, "Method"): "always" and "never" mean once each
 * item has an answer. While an item is unknown, a condition that is always true can still be unknown, so before a
 * condition of a recommendation is called useless, "not known" is tried as an answer too (`waits`).
 *
 * Reports in the order the statements are written.
 */
export function analyzeWarnings(tree: ProgramNode, program: CompiledProgram): PplDiagnostic[] {
  const declarations = new Map(program.declarations.map((d) => [d.id, d]));
  const unused = unusedOf(tree);
  const found: PplDiagnostic[] = [];
  const warn = (code: PplDiagnostic['code'], span: Span, rule: string, message: string): void => void found.push({ code, severity: 'warning', span, rule, message });
  for (const node of tree.statements) {
    const what = unused.get(node);
    if (what !== undefined) {
      const name = node.kind === 'expansion' ? node.valueset : (node as NamedStatement).name;
      warn('UNUSED_DECLARATION', name.span, name.value, `${what} is not used: no recommendation and no finding depends on it. Use it, or take it out.`);
    }
    if (node.kind === 'define') {
      const compiled = declarations.get(node.name.value);
      if (compiled?.kind !== 'Predicate') throw new Error(`invariant: the define ${quote(node.name.value)} was not compiled`);
      const items = itemsOf([{ expr: compiled.expr, must: true, span: node.span, says: () => '' }], program, declarations);
      // A define that reads no evidence, such as `true`, is constant on purpose. One too large to check says nothing:
      // ANALYSIS_LIMIT is for results, and the recommendation that reads this define gives it.
      if (items.evidence === 0 || items.count > ITEM_LIMIT) continue;
      const table = items.tableOf(compiled.expr);
      const always = table.every((word) => word === 0xffffffff) ? 'true' : table.every((word) => word === 0) ? 'false' : null;
      if (always !== null) {
        // Never "the evidence changes nothing": until the evidence is known, the condition is not known either.
        warn('CONDITION_CONSTANT', node.name.span, node.name.value, `"${node.name.value}" is never ${always === 'true' ? 'false' : 'true'}: it is ${always} once its evidence is known, and not known until then. If it is there to wait for an answer, keep it. Otherwise check the condition.`);
      }
    }
    if (node.kind !== 'recommendation') continue;
    const compiled = declarations.get(node.name.value);
    if (compiled?.kind !== 'Recommendation') throw new Error(`invariant: the recommendation ${quote(node.name.value)} was not compiled`);
    const clauses = clausesOf(tree, node, compiled, program.applicabilityId);
    const items = itemsOf(clauses, program, declarations);
    if (items.count > ITEM_LIMIT) continue;
    const held = heldOf(clauses, items);
    const words = held[0]!.table.length;
    const proposed = both(held.map(({ table }) => table), words);
    // One that can never be proposed is an error of `analyzeProgram`; there, no condition has an effect.
    if (proposed.every((word) => word === 0)) continue;
    const name = node.name.value;
    for (const one of held) {
      if (!one.clause.listed) continue;
      const without = both(held.filter((other) => other !== one).map(({ table }) => table), words);
      if (without.some((word, i) => word !== proposed[i])) continue;
      // "Not known" is an answer too: a condition such as `"A" or not "A"` holds the recommendation back until A is known.
      if (items.waits(held.filter((other) => other !== one).map(({ expr }) => expr), one.expr)) continue;
      const what = one.clause.says(one.clause.span).replace(/ is (true|false)$|, does not apply$/u, '');
      warn('CLAUSE_NO_EFFECT', one.clause.span, name, `${what[0]!.toUpperCase()}${what.slice(1)} never changes whether "${name}" is proposed: the other conditions already decide it. Take it out, or change it.`);
    }
  }
  return found;
}

/** The statements that stand for themselves: nothing has to depend on them. */
const ROOTS: ReadonlySet<string> = new Set(['recommendation', 'finding', 'applicability', 'root', 'group', 'covers']);
/** Fields that hold words of the author and never a name, so that a label that spells a name does not count as a use. */
const NOT_NAMES: ReadonlySet<string> = new Set(['label', 'heading', 'rationale', 'explains', 'action', 'strength', 'question', 'answers', 'id', 'version', 'file', 'sha256', 'quotes', 'reason', 'code', 'field', 'value', 'sources', 'policy', 'records', 'corrections', 'admit', 'unit', 'type', 'span', 'length', 'quantity']);

/**
 * The declarations that no recommendation, finding, applicability or route depends on, each with what a message
 * calls it. An expansion is used when its value set is; it has no name of its own.
 */
function unusedOf(tree: ProgramNode): Map<StatementNode, string> {
  const byName = new Map<string, StatementNode>();
  for (const s of tree.statements) if (s.kind !== 'expansion' && s.kind !== 'covers') byName.set(s.name.value, s);
  /** Every declared name written inside a statement, outside the fields that hold the author's words. */
  const mentions = (node: unknown, out: StatementNode[] = []): StatementNode[] => {
    if (Array.isArray(node)) node.forEach((part) => mentions(part, out));
    else if (node !== null && typeof node === 'object') {
      const named = 'value' in node && typeof node.value === 'string' ? byName.get(node.value) : undefined;
      if (named !== undefined) out.push(named);
      for (const [key, part] of Object.entries(node)) if (!NOT_NAMES.has(key)) mentions(part, out);
    }
    return out;
  };
  const pinned = (s: StatementNode): string | null => (s.kind === 'valueset' ? pinnedId(s.id, s.version) : null);
  const used = new Set<StatementNode>();
  const use = (s: StatementNode): void => {
    if (used.has(s)) return;
    used.add(s);
    // Its own name is not a use of itself. Inside it, a `name` is the name that a condition reads.
    mentions(Object.entries(s).filter(([key]) => key !== 'name' && !NOT_NAMES.has(key)).map(([, part]) => part)).forEach(use);
    // A value set brings its expansion, under whichever of its names the expansion is written (one value set may have two).
    if (s.kind === 'valueset') for (const e of tree.statements) if (e.kind === 'expansion' && pinned(byName.get(e.valueset.value) ?? e) === pinned(s)) use(e);
  };
  tree.statements.filter((s) => ROOTS.has(s.kind)).forEach(use);
  const WHAT: Partial<Record<StatementNode['kind'], string>> = { codesystem: 'The code system', valueset: 'The value set', expansion: 'The expansion of', citation: 'The citation', evidence: 'The evidence', define: 'The define', undecided: 'The undecided item' };
  return new Map(tree.statements.filter((s) => !used.has(s)).map((s) => [s, `${WHAT[s.kind] ?? `The ${s.kind}`} "${s.kind === 'expansion' ? s.valueset.value : (s as NamedStatement).name.value}"`]));
}
