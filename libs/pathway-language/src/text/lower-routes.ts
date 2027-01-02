import { quote } from '../quote';
import type { CompiledDeclaration, Expr } from '../compile/types';
import { compareCodePoints } from '../s1/resolve';
import type { PplCode, PplDiagnostic } from './diagnostic';
import { locationOf, lowerCondition } from './lower-conditions';
import { inSeveralFiles } from './names';
import type { NameTable } from './names';
import type { Span } from './span';
import type { ProgramNode, RecommendationNode, RecommendNode, RouteNode, TextNode } from './tree';

/**
 * Routes and overrides as flat rules (P2.7a; care-plan shape design 8.1; language improvements, section 4).
 *
 * Each root, step and option becomes one compiler-made rule: "this node is open" (R-SHAPE-10). The rule takes the
 * node's own name. Nodes and declarations share one namespace (R-SHAPE-9), so the name cannot clash with an
 * author's, and a result names the author's node, never an invented name (R-SHAPE-29). No condition an author
 * writes can name a node, so nothing but the compiler reads these rules. Each part of a rule keeps the position of
 * the clause it came from: the node's name for "the node before it is open", the `when` condition, each `stop when`.
 *
 * A group becomes nothing. A choice is not lowered here: `one of` needs a provider's choice, and is refused.
 */

type Predicate = CompiledDeclaration & { kind: 'Predicate' };
type Recommendation = CompiledDeclaration & { kind: 'Recommendation' };

export interface LoweredRoutes {
  /** One rule for each root, step and option outside a choice, a node before the nodes inside it. */
  readonly rules: readonly Predicate[];
  /**
   * For each recommendation written `indicated by routes` whose routes all compiled: the `or` of the nodes that
   * hold its `recommend` lines (R-SHAPE-18), in name order. One route is that node alone.
   */
  readonly indications: ReadonlyMap<string, Expr>;
  readonly diagnostics: readonly PplDiagnostic[];
}

const KIND_WORD = { root: 'root', step: 'step', option: 'option', choice: 'choice', group: 'group' } as const;

/** Every node, outermost first. */
function nodesOf(tree: ProgramNode): RouteNode[] {
  const all: RouteNode[] = [];
  const visit = (node: RouteNode): void => {
    all.push(node);
    node.children.forEach(visit);
  };
  for (const statement of tree.statements) if (statement.kind === 'root' || statement.kind === 'group') visit(statement);
  return all;
}

const reaches = (node: RouteNode): boolean => node.recommends.length > 0 || node.children.some(reaches);

/**
 * How a recommendation's action is compared: its kind and its text, exactly (R-SHAPE-25). Null for a medication,
 * which is not compared until P6.21 compares every field of it: the name alone would join two different doses.
 */
const actionKey = (node: RecommendationNode): string | null => (node.action && 'text' in node.action ? quote([node.action.kind.value, node.action.text.value]) : null);
/** The same, with letter case and spacing set aside. */
const looseActionKey = (node: RecommendationNode): string | null =>
  node.action && 'text' in node.action ? quote([node.action.kind.value, node.action.text.value.toLowerCase().split(/\s+/u).filter(Boolean).join(' ')]) : null;

export function lowerRoutes(tree: ProgramNode, names: NameTable, applicabilityId: string | null): LoweredRoutes {
  const diagnostics: PplDiagnostic[] = [];
  const reporter = (rule: string) => (code: PplCode, span: Span, message: string, related?: Span, severity: 'error' | 'warning' = 'error'): void => {
    diagnostics.push({ code, severity, span, rule, message, ...(related === undefined ? {} : { related }) });
  };
  const recommendations = tree.statements.filter((s): s is RecommendationNode => s.kind === 'recommendation' && names.get(s.name.value)?.node === s);

  // ---- The rules, one for each node.

  const rules: Predicate[] = [];
  /** The nodes whose rule could not be made. Its conditions' errors are reported; what is inside has no rule either. */
  const broken = new Set<RouteNode>();
  const routes = new Map<string, { node: RouteNode; line: RecommendNode }[]>();
  const named = new Set<string>();
  const lower = (node: RouteNode, before: string | null, inChoice: boolean): void => {
    const report = reporter(node.name.value);
    if (names.get(node.name.value)?.node !== node) return; // A second node of one name: reported, and left out.
    if (node.kind === 'choice') inChoice = true;
    let open = before;
    if (!inChoice && (node.kind === 'root' || node.kind === 'step' || node.kind === 'option')) {
      const parts: (Expr | null)[] = [before === null ? null : { form: 'ref', target: before, location: locationOf(node.name.span) }];
      if (node.when) {
        const when = lowerCondition(node.when, names, { evidenceValue: false, report });
        // `"Before" and "A" and "B"` is one chain, as an author would write it.
        if (when?.form === 'all' && node.when.kind === 'and') parts.push(...when.args);
        else parts.push(when);
      }
      for (const stop of node.stops) {
        const stopped = lowerCondition(stop.condition, names, { evidenceValue: false, report });
        parts.push(stopped && { form: 'not', arg: stopped, location: locationOf(stop.span) });
      }
      const cites = [...node.cites, ...node.stops.flatMap((stop) => stop.cites)].filter((cite) => names.get(cite.value)?.kind === 'citation').map((cite) => cite.value);
      if (parts.every((part): part is Expr => part !== null)) {
        rules.push({ kind: 'Predicate', id: node.name.value, applicability: false, expr: { form: 'all', args: parts, location: locationOf(node.span) }, cites: [...new Set(cites)], location: locationOf(node.span) });
        open = node.name.value;
      } else {
        broken.add(node);
        open = null;
      }
    }
    // A group inside a node holds nodes. A 'stop' or a 'recommend' written straight in it has no node of its own, and
    // a group adds no condition, so neither is given a meaning: both are refused (review of P2.7a, B1 and B2).
    const belongs = (word: string): string => `'${word}' belongs straight inside a root, a step or an option. The group "${node.name.value}" is only a label around nodes: move this line out of the group, into the node it is for.`;
    if (node.kind === 'group') for (const stop of node.stops) report('SYNTAX_ERROR', stop.span, belongs('stop'));
    for (const line of node.recommends) {
      const target = names.get(line.name.value);
      if (target === undefined) continue; // Reported by `resolveNames`.
      named.add(line.name.value);
      if (target.node.kind !== 'recommendation') {
        report('MERGE_NOT_AT_RECOMMENDATION', line.name.span, `'recommend' names a recommendation, and "${line.name.value}" is not one. Routes come together only at a recommendation.`, target.span);
      } else if (target.node.indicated?.kind === 'when') {
        report(
          'RECOMMENDATION_FLAT_AND_ROUTED',
          line.name.span,
          `"${line.name.value}" is written with 'indicated when', so no route can lead to it. Write 'indicated by routes' on it, and give its present condition a root of its own.`,
          target.node.indicated.span,
        );
      } else if (!inChoice) {
        routes.set(line.name.value, [...(routes.get(line.name.value) ?? []), { node, line }]);
        // A `recommend` written straight in a group has no node to open it.
        if (node.kind === 'group') report('SYNTAX_ERROR', line.span, belongs('recommend'));
        if (open === null || node.kind === 'group') broken.add(node);
      }
    }
    node.children.forEach((child) => lower(child, open, inChoice));
  };
  for (const statement of tree.statements) if (statement.kind === 'root' || statement.kind === 'group') lower(statement, applicabilityId, false);

  // ---- A node that leads nowhere. Only the outermost is reported: what is inside it leads nowhere either.

  const empty = (node: RouteNode, inside: boolean): void => {
    const nothing = !reaches(node);
    if (nothing && !inside && node.kind !== 'group') {
      reporter(node.name.value)('ROUTE_REACHES_NOTHING', node.name.span, `The ${KIND_WORD[node.kind]} "${node.name.value}" leads to no recommendation: there is no 'recommend' in it or in anything inside it. Add one, or remove the ${KIND_WORD[node.kind]}.`);
    }
    node.children.forEach((child) => empty(child, inside || (nothing && node.kind !== 'group')));
  };
  for (const statement of tree.statements) if (statement.kind === 'root' || statement.kind === 'group') empty(statement, false);

  // ---- Each recommendation's routes.

  const indications = new Map<string, Expr>();
  for (const recommendation of recommendations) {
    if (recommendation.indicated?.kind !== 'routes') continue;
    const name = recommendation.name.value;
    if (!named.has(name)) {
      // In a plan in several files the route may be in another one.
      if (!inSeveralFiles(tree)) reporter(name)('RECOMMENDATION_NOT_REACHED', recommendation.indicated.span, `"${name}" is indicated by routes, and no route leads to it. Write recommend "${name}" in a root or a step, or give it a condition with 'indicated when'.`);
      continue;
    }
    const own = routes.get(name) ?? [];
    // A route through a choice has no rule yet, and the choice is refused; nothing is made from the others alone.
    if (own.length === 0 || own.some(({ node }) => broken.has(node)) || nodesOf(tree).some((node) => node.recommends.some((line) => line.name.value === name) && !own.some((route) => route.node === node))) continue;
    const refs = own
      .sort((a, b) => compareCodePoints(a.node.name.value, b.node.name.value))
      .map(({ node, line }): Expr => ({ form: 'ref', target: node.name.value, location: locationOf(line.span) }));
    indications.set(name, refs.length === 1 ? refs[0]! : { form: 'any', args: refs, location: locationOf(recommendation.indicated.span) });
  }

  // ---- The same action under two names (R-SHAPE-25).

  const exact = new Map<string, RecommendationNode>();
  const loose = new Map<string, RecommendationNode>();
  for (const recommendation of recommendations) {
    const key = actionKey(recommendation);
    const looseKey = looseActionKey(recommendation);
    if (key === null || looseKey === null) continue;
    const name = recommendation.name.value;
    const same = exact.get(key);
    const similar = loose.get(looseKey);
    const span = recommendation.action!.span;
    if (same) {
      reporter(name)('DUPLICATE_ACTION', span, `"${name}" and "${same.name.value}" have the same action, word for word. One action is one recommendation: join them, and give each reason for it a route of its own.`, same.action!.span);
    } else if (similar) {
      reporter(name)(
        'SIMILAR_ACTION',
        span,
        `"${name}" and "${similar.name.value}" have the same action but for capital letters or spacing. If they are one action, join them. If not, make the wording differ plainly.`,
        similar.action!.span,
        'warning',
      );
    }
    if (!same) exact.set(key, recommendation);
    if (!similar) loose.set(looseKey, recommendation);
  }

  return { rules, indications, diagnostics };
}

/**
 * `overrides` (R-OVR-1 to R-OVR-3, R-OVR-5). For each name after `overrides`, the overridden recommendation gets one
 * more exclusion: "the overriding one stands". That is: the plan applies, its indication and every requirement are
 * true, and none of its own written exclusions is. It is worked out from what the overriding recommendation's
 * author wrote only, never from an exclusion added here, so one that is itself overridden still overrides (R-OVR-3).
 * The safety check is no part of it (R-OVR-4).
 *
 * `lowered` holds each recommendation that compiled, as written. Returns them with the exclusions added; one whose
 * overriding recommendation did not compile is left out, because its exclusions would be incomplete.
 */
export function lowerOverrides(
  tree: ProgramNode,
  names: NameTable,
  applicabilityId: string | null,
  lowered: ReadonlyMap<string, Recommendation>,
): { readonly recommendations: ReadonlyMap<string, Recommendation>; readonly diagnostics: readonly PplDiagnostic[] } {
  const diagnostics: PplDiagnostic[] = [];
  const report = (rule: string, code: PplCode, span: Span, message: string): void => void diagnostics.push({ code, severity: 'error', span, rule, message });
  const written = tree.statements.filter((s): s is RecommendationNode => s.kind === 'recommendation' && names.get(s.name.value)?.node === s);
  /** Whom each recommendation overrides: the names that are recommendations, each once. */
  const overrides = new Map<string, TextNode[]>();
  for (const node of written) {
    const seen = new Set<string>();
    const targets = (node.overrides ?? []).filter((target) => names.get(target.value)?.node.kind === 'recommendation' && !seen.has(target.value) && seen.add(target.value));
    overrides.set(node.name.value, targets);
  }

  // ---- A chain that leads back to itself (R-OVR-5). Each loop is reported once, where its first-written member overrides.

  const looped = new Set<string>();
  for (const start of written) {
    if (looped.has(start.name.value)) continue;
    const chain: TextNode[] = [];
    const search = (from: string, visited: Set<string>): boolean => {
      for (const target of overrides.get(from) ?? []) {
        chain.push(target);
        if (target.value === start.name.value) return true;
        if (!visited.has(target.value) && !looped.has(target.value) && (visited.add(target.value), search(target.value, visited))) return true; // One visit each: a name that led nowhere leads nowhere again.
        chain.pop();
      }
      return false;
    };
    if (!search(start.name.value, new Set([start.name.value]))) continue;
    const members = [start.name.value, ...chain.slice(0, -1).map((link) => link.value)];
    members.forEach((member) => looped.add(member));
    const shown = members.map((member) => `"${member}"`).join(', which overrides ');
    report(start.name.value, 'OVERRIDE_LOOP', chain[0]!.span, `These overrides lead back to where they start: ${shown}, which overrides "${start.name.value}". Each would set the others aside, so none could be offered. Remove one 'overrides'.`);
  }

  // ---- The exclusions.

  const out = new Map<string, Recommendation>(lowered);
  if (applicabilityId === null || looped.size > 0) {
    // Without an applicability or with a loop, no overridden recommendation can be completed.
    for (const targets of overrides.values()) targets.forEach((target) => out.delete(target.value));
    return { recommendations: out, diagnostics };
  }
  // In name order, so that the exclusions added to one recommendation do not follow the order of writing (R-DL-4).
  for (const node of [...written].sort((x, y) => compareCodePoints(x.name.value, y.name.value))) {
    for (const target of overrides.get(node.name.value) ?? []) {
      const overriding = lowered.get(node.name.value);
      const overridden = out.get(target.value);
      if (overridden === undefined) continue;
      if (overriding === undefined) {
        out.delete(target.value);
        continue;
      }
      const location = locationOf(target.span);
      if (overridden.exclusions.kind === 'hole') {
        report(node.name.value, 'NOT_AVAILABLE_YET', target.span, `"${target.value}" has an undecided list after 'excluded when', so nothing can be added to it, and "${node.name.value}" cannot override it yet. Decide the list first, or leave out this override.`);
        out.delete(target.value);
        continue;
      }
      const list = (group: Recommendation['prerequisites'], each: (element: Expr) => Expr): Expr[] =>
        group.kind === 'hole' ? [{ form: 'hole', hole: group.hole, location: group.location }] : group.elements.map(each);
      const stands: Expr = {
        form: 'all',
        args: [
          { form: 'ref', target: applicabilityId, location },
          overriding.indication,
          ...list(overriding.prerequisites, (element) => element),
          ...list(overriding.exclusions, (element) => ({ form: 'not', arg: element, location: element.location })),
        ],
        location,
      };
      out.set(target.value, { ...overridden, exclusions: { ...overridden.exclusions, elements: [...overridden.exclusions.elements, stands] } });
    }
  }
  return { recommendations: out, diagnostics };
}
