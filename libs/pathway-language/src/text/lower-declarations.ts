import { NO_SAFETY_CHECKS } from '../compile/catalogue';
import type { CompiledDeclaration, CompiledReference, Expr, QueryContract, RecommendationGroup, RecommendationSafety } from '../compile/types';
import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import type { ValueSetExpansion } from '../s2/types';
import { lineOf, type PplCode, type PplDiagnostic } from './diagnostic';
import { lowerOverrides, lowerRoutes } from './lower-routes';
import { locationOf, lowerCondition } from './lower-conditions';
import { lowerAsk, lowerEvidence, pinnedId, pinOf } from './lower-evidence';
import type { NameTable } from './names';
import { notAvailableYet, type NotAvailableForm } from './not-available';
import { checkPeriod, periodThatNames } from './period';
import type { Span } from './span';
import { shownName, type Report } from './text';
import type {
  CitationNode,
  ConditionListNode,
  ConditionNode,
  EvidenceNode,
  ExpansionNode,
  FindingNode,
  ProgramNode,
  RecommendationNode,
  RouteNode,
  TextNode,
} from './tree';

/**
 * Codes, citations, rules, findings and recommendations as the forms the engine already takes (P2.6; R-LANG-8,
 * R-LANG-9, R-LANG-11). Each statement is lowered on its own. What joins them is P2.8's: dependencies, their order,
 * and loops. Undecided items are referred to by name here; their list and their types are P2.7's.
 */
export interface LoweredDeclarations {
  /** In written order. A statement with an error is left out. */
  readonly declarations: readonly CompiledDeclaration[];
  /** The name of the one applicability, or null when the program has none or more than one (reported). */
  readonly applicabilityId: string | null;
  /** Citations, ordered by name. */
  readonly references: readonly CompiledReference[];
  /** Each value set that has an expansion, by its pinned ID, as pairs so that any ID stays an ordinary key. */
  readonly valueSets: readonly (readonly [string, ValueSetExpansion])[];
  readonly diagnostics: readonly PplDiagnostic[];
}

type Declaration<K extends CompiledDeclaration['kind']> = Extract<CompiledDeclaration, { kind: K }>;

export interface LowerOptions {
  /** The value sets of the plan's shared files, as `LoweredDeclarations.valueSets` has them. */
  readonly shared?: readonly (readonly [string, ValueSetExpansion])[];
  /** True for a shared file on its own, which has no applicability. */
  readonly isShared?: boolean;
}

export function lowerDeclarations(tree: ProgramNode, names: NameTable, { shared = [], isShared = false }: LowerOptions = {}): LoweredDeclarations {
  const diagnostics: PplDiagnostic[] = [];
  let rule: string | null = null;
  let failed = false;
  const report: Report = (code: PplCode, span: Span, message: string, related?: Span): void => {
    failed = true;
    diagnostics.push({ code, severity: 'error', span, rule, message, ...(related === undefined ? {} : { related }) });
  };
  const unavailable = (form: NotAvailableForm, span: Span): void => report('NOT_AVAILABLE_YET', span, notAvailableYet(form));

  // The routes read the applicability, so it is found first. More or fewer than one is reported below.
  const applicabilityNames = tree.statements.flatMap((s) => (s.kind === 'applicability' ? [s.name.value] : []));
  const applicabilityId = applicabilityNames.length === 1 ? applicabilityNames[0]! : null;
  const routes = lowerRoutes(tree, names, applicabilityId);
  const inside = (node: RouteNode): Set<string> => new Set([node.name.value, ...node.children.flatMap((child) => [...inside(child)])]);

  /** The citations a `cites` list names. A name that is not a citation was reported by `resolveNames`. */
  const cites = (list: readonly TextNode[]): string[] => list.filter((cite) => names.get(cite.value)?.kind === 'citation').map((cite) => names.get(cite.value)!.name);
  const condition = (node: ConditionNode, evidenceValue: boolean): Expr | null => {
    const lowered = lowerCondition(node, names, { evidenceValue, report });
    if (lowered === null) failed = true;
    return lowered;
  };
  /** An undecided item named in a clause, or null when the name is not one (reported by `resolveNames`). */
  const undecided = (name: TextNode): string | null => {
    if (names.get(name.value)?.kind === 'undecided') return name.value;
    failed = true;
    return null;
  };

  // ---- Code systems and value sets.

  /** The ID a code system name stands for; null when the name is not a code system (reported by `resolveNames`). */
  const systemId = (name: TextNode): string | null => {
    const entry = names.get(name.value);
    return entry?.node.kind === 'codesystem' ? entry.node.id.value : null;
  };
  const sharedSets = new Map(shared);
  const expansions = new Map<string, { readonly node: ExpansionNode; readonly expansion: ValueSetExpansion }>();
  const expansion = (node: ExpansionNode): void => {
    const entry = names.get(node.valueset.value);
    // The value set's own statement reports a bad ID, so nothing is reported for it here.
    const pin = pinOf(entry);
    const covered = node.covers.map(systemId);
    const seen = new Map<string, TextNode>();
    const codes: { system: string; code: string }[] = [];
    for (const { code, system } of node.codes) {
      const id = systemId(system);
      if (id === null) continue;
      if (!covered.includes(id)) {
        report('SYNTAX_ERROR', system.span, `The code ${quote(code.value, "'")} is from ${shownName(system)}, which this expansion does not cover. Add ${shownName(system)} after 'covers'.`);
        continue;
      }
      // R-LANG-17: one code written through two names for one code system is one code listed twice.
      const key = quote([id, code.value]);
      const earlier = seen.get(key);
      if (earlier === undefined) {
        seen.set(key, code);
        codes.push({ system: id, code: code.value });
      } else report('SYNTAX_ERROR', code.span, `The code ${quote(code.value, "'")} of the code system ${quote(id, "'")} is listed twice in 'codes', through two names for that code system.`, earlier.span);
    }
    if (pin === null || covered.includes(null)) {
      failed = true;
      return;
    }
    const first = expansions.get(pin);
    if (first !== undefined) {
      report('DUPLICATE_NAME', node.valueset.span, `The value set ${quote(pin, "'")} already has an expansion on ${lineOf(first.node.span, node.valueset.span)}. A value set has one expansion.`, first.node.valueset.span);
      return;
    }
    expansions.set(pin, { node, expansion: { id: pin, expansion: codes, coveredSystems: covered as string[] } });
  };

  // ---- Citations.

  const citation = (node: CitationNode): CompiledReference | null => {
    if (node.sha256 && !/^[0-9a-f]{64}$/.test(node.sha256.value)) {
      report('SYNTAX_ERROR', node.sha256.span, 'A sha256 is 64 characters, each a digit or a lowercase letter from a to f.');
    }
    for (const quote of node.quotes) {
      if (node.lines && (quote.line.value < node.lines.from.value || quote.line.value > node.lines.to.value)) {
        report('SYNTAX_ERROR', quote.line.span, `Line ${quote.line.value} is outside this citation's lines ${node.lines.from.value} to ${node.lines.to.value}.`);
      }
    }
    if (failed || node.file === null || node.sha256 === null || node.lines === null) return null;
    return {
      id: node.name.value,
      file: node.file.value,
      sha256: node.sha256.value,
      lines: [node.lines.from.value, node.lines.to.value],
      quote: Object.fromEntries(node.quotes.map((quote) => [String(quote.line.value), quote.text.value])),
      location: locationOf(node.span),
    };
  };

  // ---- Evidence, findings and recommendations.

  const evidence = (node: EvidenceNode): Declaration<'EvidenceQuery'> | null => {
    const contract: QueryContract | null = lowerEvidence(node, names, report);
    const assessment = lowerAsk(node, report);
    if (node.ask && contract && contract.kind !== 'hole') {
      // The two limits on a question in this subset (B2b-P3): one code to ask about, and a clinician's record counts.
      const codes = (expansions.get(contract.valueSet)?.expansion ?? sharedSets.get(contract.valueSet))?.expansion.length;
      if (codes !== undefined && codes !== 1) {
        report('NOT_AVAILABLE_YET', node.ask.span, `A question can be asked only about a value set with exactly one code so far, and ${shownName(node.concept!)} has ${codes}.`);
      }
      if (!contract.admissible.assertionKinds.includes('ClinicianDocumented')) {
        report('NOT_AVAILABLE_YET', node.ask.span, "A question can be asked only when 'admit' lists the kind 'ClinicianDocumented', because the answer is recorded as one.");
      }
    }
    if (contract && contract.kind !== 'hole' && !expansions.has(contract.valueSet) && !sharedSets.has(contract.valueSet)) {
      report('UNDEFINED_REFERENCE', node.concept!.span, `The value set ${shownName(node.concept!)} has no expansion, so no record could match it. ${node.concept!.from === undefined ? "Add an 'expansion' for it." : 'Its shared file must have one.'}`);
    }
    if (failed || contract === null) return null;
    return {
      kind: 'EvidenceQuery',
      id: node.name.value,
      subject: 'patient',
      output: 'Evidence<Boolean>',
      contract,
      ...(assessment ? { assessment } : {}),
      cites: cites(node.cites),
      location: locationOf(node.span),
    };
  };

  const finding = (node: FindingNode): Declaration<'Finding'> | null => {
    // A finding is not bound to the applicability; it names it in its condition (R-LANG-8).
    const status = condition(node.condition, false);
    const urgency = node.urgency && undecided(node.urgency.undecided);
    if (failed || status === null || node.label === null) return null;
    return {
      kind: 'Finding',
      id: node.name.value,
      status,
      label: node.label.value,
      heading: node.heading?.value ?? null,
      urgency: node.urgency && urgency ? { hole: urgency, location: locationOf(node.urgency.span) } : null,
      cites: cites(node.cites),
      location: locationOf(node.span),
    };
  };

  const group = (list: ConditionListNode | null): RecommendationGroup | null => {
    if (list === null) return null;
    const location = locationOf(list.span);
    if (list.kind === 'none') return { kind: 'elements', elements: [], location };
    if (list.kind === 'undecidedList') {
      const hole = undecided(list.name);
      return hole === null ? null : { kind: 'hole', hole, location };
    }
    const elements = list.conditions.map((element) => condition(element, false));
    return elements.every((element): element is Expr => element !== null) ? { kind: 'elements', elements, location } : null;
  };

  const recommendation = (node: RecommendationNode): Declaration<'Recommendation'> | null => {
    if (node.direction?.value === 'against') unavailable('direction against', node.direction.span);
    if (node.strength?.words) unavailable('quoted strength', node.strength.span);
    if (node.review?.withPatient) unavailable('clinician with patient', node.review.span);
    let indication: Expr | null = null;
    // A recommendation whose routes did not all compile has no indication; the routes' errors are reported.
    if (node.indicated?.kind === 'routes') indication = routes.indications.get(node.name.value) ?? null;
    else if (node.indicated) indication = condition(node.indicated.condition, false);
    const prerequisites = group(node.requires);
    const exclusions = group(node.excluded);
    let safety: RecommendationSafety | null = null;
    if (node.safety?.kind === 'none') unavailable('safety none', node.safety.span);
    else if (node.safety?.kind === 'undecided') {
      const hole = undecided(node.safety.name);
      safety = hole === null ? null : { kind: 'hole', hole, location: locationOf(node.safety.span) };
    } else if (node.safety) {
      const policy = pinnedId(node.safety.id, node.safety.version, report);
      if (policy === NO_SAFETY_CHECKS) safety = { kind: 'policy', policy: NO_SAFETY_CHECKS, location: locationOf(node.safety.span) };
      else if (policy !== null) {
        const [id, version] = NO_SAFETY_CHECKS.split('@');
        report('NOT_AVAILABLE_YET', node.safety.span, `Only the safety statement '${id}' version '${version}' is available so far. It says that no checks are declared; it is not clinical clearance.`);
      }
    }
    if (failed || node.action === null || indication === null || prerequisites === null || exclusions === null || safety === null || node.review === null || node.direction === null || node.strength === null) {
      return null;
    }
    // A recommendation has one citation list; its action carries the same one (R-LANG-9).
    const cited = cites(node.cites);
    return {
      kind: 'Recommendation',
      id: node.name.value,
      action: { kind: 'Education', text: node.action.text.value, cites: cited },
      indication,
      prerequisites,
      exclusions,
      safety,
      review: 'clinician_required',
      cites: cited,
      location: locationOf(node.span),
    };
  };

  /** A choice is refused: `one of` needs a provider's choice. The rest of the routes is `lowerRoutes`'s. */
  const route = (node: RouteNode): void => {
    if (node.kind === 'choice') unavailable('one of', node.name.span);
    node.children.forEach(route);
  };

  // ---- The program. Expansions come first, because evidence looks its value set's expansion up.

  for (const statement of tree.statements) {
    if (statement.kind !== 'expansion') continue;
    rule = null;
    failed = false;
    expansion(statement);
  }

  const declarations: CompiledDeclaration[] = [];
  const references: CompiledReference[] = [];
  const applicabilities: TextNode[] = [];
  const add = (declaration: CompiledDeclaration | null): void => {
    if (declaration !== null) declarations.push(declaration);
  };
  for (const statement of tree.statements) {
    rule = statement.kind === 'expansion' || statement.kind === 'covers' ? null : statement.name.value;
    failed = false;
    switch (statement.kind) {
      case 'expansion':
        break;
      case 'codesystem':
        // Refused whether or not anything uses the code system (R-LANG-11).
        if (statement.version) unavailable('codesystem version', statement.version.span);
        break;
      case 'valueset':
        if (sharedSets.has(pinnedId(statement.id, statement.version, report) ?? '')) {
          report('DUPLICATE_NAME', statement.id.span, 'This ID reads the same as that of a value set from a shared file. Give it another ID.');
        }
        break;
      case 'citation': {
        const reference = citation(statement);
        if (reference) references.push(reference);
        break;
      }
      case 'period':
        checkPeriod(statement, names, report);
        unavailable('period', statement.name.span);
        break;
      case 'evidence':
        add(evidence(statement));
        break;
      case 'applicability':
      case 'define': {
        const applicability = statement.kind === 'applicability';
        if (applicability) {
          applicabilities.push(statement.name);
          if (applicabilities.length > 1) {
            report('REPEATED_CLAUSE', statement.name.span, `A program has one applicability, and "${applicabilities[0]!.value}" on ${lineOf(applicabilities[0]!.span, statement.name.span)} is already it.`, applicabilities[0]!.span);
          }
        }
        // Evidence is read with `.value` only inside a `define` (R-LANG-10).
        const expr = condition(statement.condition, !applicability);
        if (!failed && expr) add({ kind: 'Predicate', id: statement.name.value, applicability, expr, cites: cites(statement.cites), location: locationOf(statement.span) });
        break;
      }
      case 'undecided':
        break;
      case 'finding':
        add(finding(statement));
        break;
      case 'recommendation':
        add(recommendation(statement));
        break;
      case 'root':
      case 'group':
        route(statement);
        // Each node's rule stands where its root is written.
        declarations.push(...routes.rules.filter((made) => inside(statement).has(made.id)));
        break;
      case 'reading':
      case 'reading at':
        unavailable('reading', statement.name.span);
        if (statement.kind === 'reading' && statement.during) unavailable('during', statement.during.span);
        break;
      case 'event':
        unavailable('event', statement.name.span);
        if (statement.during) {
          const period = periodThatNames(tree, statement.name.value);
          if (period === null) unavailable('during', statement.during.span);
          else report('SYNTAX_ERROR', statement.during.span, `The period "${period.name.value}" names "${statement.name.value}", so this event cannot be limited to a period itself. Take 'during' out, or name another event in the period.`, period.name.span);
        }
        break;
      case 'known':
      case 'only one':
      case 'sequence':
        unavailable(statement.kind, statement.name.span);
        break;
      case 'covers':
        unavailable('covers', statement.span);
        break;
    }
  }
  rule = null;
  if (applicabilities.length === 0 && !isShared) {
    report('MISSING_CLAUSE', tree.library.span, "This program has no 'applicability'. Every program says whom it is for; write applicability \"In scope\": true if it is for everyone.");
  }

  // Overrides come last: each adds an exclusion made from another recommendation as it was written.
  const isRecommendation = (d: CompiledDeclaration): d is Declaration<'Recommendation'> => d.kind === 'Recommendation';
  const overridden = lowerOverrides(tree, names, applicabilityId, new Map(declarations.filter(isRecommendation).map((d) => [d.id, d])));
  diagnostics.push(...routes.diagnostics, ...overridden.diagnostics);

  return {
    declarations: declarations.flatMap((d): CompiledDeclaration[] => {
      if (!isRecommendation(d)) return [d];
      const complete = overridden.recommendations.get(d.id);
      return complete ? [complete] : [];
    }),
    applicabilityId,
    references: references.sort((a, b) => compareCodePoints(a.id, b.id)),
    valueSets: [...expansions].map(([pin, { expansion: e }]) => [pin, e] as const),
    diagnostics,
  };
}
