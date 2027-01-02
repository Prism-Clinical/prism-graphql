import { quote } from '../quote';
import type { PplCode, PplDiagnostic } from './diagnostic';
import type { Span } from './span';
import { notAvailableYet } from './not-available';
import { misfit } from './undecided';
import type { ConditionListNode, ConditionNode, NameRef, ProgramNode, RouteKind, RouteNode, SelectionNode, StatementNode, TextNode, UndecidedType } from './tree';

/**
 * Names and references (P2.2; R-DL-1, R-SHAPE-9). Every declaration and every node of the routes shares one
 * namespace. Each reference must name something, and something of the kind its place needs. An undecided
 * item's type must fit its place (P2.7; R-UND-1). Whether `.value` stands inside a `define` is P2.4's.
 */

/** A statement that has a name. `expansion` and `covers` have none. */
export type NamedStatement = Exclude<StatementNode, { kind: 'expansion' | 'covers' }>;
export type NameKind = NamedStatement['kind'] | RouteKind;

export interface NameEntry {
  readonly name: string;
  readonly kind: NameKind;
  /** Where the name is written in its definition. */
  readonly span: Span;
  readonly node: NamedStatement | RouteNode;
}

/** The first definition of each name. A later one with the same name is reported and left out. */
export type NameTable = ReadonlyMap<string, NameEntry>;

/** How a message calls each kind, as in "is a citation". */
const WHAT: Readonly<Record<NameKind, string>> = {
  codesystem: 'a code system',
  valueset: 'a value set',
  citation: 'a citation',
  period: 'a period',
  evidence: 'evidence',
  applicability: 'the applicability',
  define: "a 'define'",
  undecided: 'an undecided item',
  finding: 'a finding',
  recommendation: 'a recommendation',
  root: 'a root',
  step: 'a step',
  option: 'an option',
  choice: 'a choice',
  group: 'a group',
  sequence: "a 'sequence'",
  reading: 'a reading',
  'reading at': 'a reading',
  event: 'an event',
  known: "a 'known' rule",
  'only one': "an 'only one' rule",
};

/** The kinds a condition may name on their own: each is a condition with a name. */
const CONDITION_KINDS: readonly NameKind[] = ['define', 'applicability', 'known', 'sequence'];
/** Whether a looked-up name may stand alone as a condition. */
export const isConditionName = (entry: NameEntry | undefined): boolean => entry !== undefined && CONDITION_KINDS.includes(entry.kind);

/** Whether the plan has other files, which may hold what this one lacks. Nothing reads them yet (P6.27). */
export const inSeveralFiles = (tree: ProgramNode): boolean => tree.part !== undefined || tree.parts !== undefined;

export function resolveNames(tree: ProgramNode): { readonly names: NameTable; readonly diagnostics: readonly PplDiagnostic[] } {
  const names = new Map<string, NameEntry>();
  const diagnostics: PplDiagnostic[] = [];
  let rule: string | null = null;
  const report = (code: PplCode, span: Span, message: string, related?: Span): void => {
    diagnostics.push({ code, severity: 'error', span, rule, message, ...(related === undefined ? {} : { related }) });
  };

  // ---- Definitions, in written order, so that the error is at the later one.

  const define = (node: NamedStatement | RouteNode): void => {
    const { value, span } = node.name;
    const earlier = names.get(value);
    if (earlier === undefined) names.set(value, { name: value, kind: node.kind, span, node });
    else report('DUPLICATE_NAME', span, `"${value}" is already the name of ${WHAT[earlier.kind]} on line ${earlier.span.start.line}. Each name has one definition, whatever kind of thing it names.`, earlier.span);
  };
  const defineNodes = (node: RouteNode): void => {
    define(node);
    node.children.forEach(defineNodes);
  };
  for (const statement of tree.statements) {
    if (statement.kind === 'expansion' || statement.kind === 'covers') continue;
    rule = statement.name.value;
    if (statement.kind === 'root' || statement.kind === 'group') defineNodes(statement);
    else define(statement);
  }

  // ---- References.

  const shortNames = new Set(tree.includes?.map((include) => include.shortName.value));
  /** A name of a shared file, which is read and refused (P6.26). True when `ref` is one. */
  const shared = (ref: NameRef): boolean => {
    if (ref.from === undefined) return false;
    const { shortName } = ref.from;
    // The main file holds the includes of a part, so a part's short names are not checked here.
    if (shortNames.has(shortName.value) || tree.part !== undefined) report('NOT_AVAILABLE_YET', ref.span, notAvailableYet('shared name'));
    else report('UNDEFINED_REFERENCE', shortName.span, `No 'include' of this file gives the short name "${shortName.value}". Add one at the top of the file: include <library> version '…', and called "${shortName.value}" if that is not the last part of the library's name.`);
    return true;
  };
  /** The entry a reference names when it is one of `kinds`; otherwise null, with the error reported. */
  const lookup = (ref: NameRef, kinds: readonly NameKind[], wanted: string): NameEntry | null => {
    if (shared(ref)) return null;
    const entry = names.get(ref.value);
    if (entry === undefined) {
      if (shortNames.has(ref.value)) {
        report('UNDEFINED_REFERENCE', ref.span, `"${ref.value}" is the short name of a shared file. To use something from that file, write its name after a dot, as in "${ref.value}"."Name".`);
        return null;
      }
      // It may stand in another file of the plan, and this file is refused all the same.
      if (inSeveralFiles(tree)) return null;
      report('UNDEFINED_REFERENCE', ref.span, `Nothing is named "${ref.value}". A name must match exactly, letter for letter and space for space.`);
      return null;
    }
    if (kinds.includes(entry.kind)) return entry;
    report('TYPE_MISMATCH', ref.span, `"${ref.value}" is ${WHAT[entry.kind]}, not ${wanted}.`);
    return null;
  };
  const citations = (cites: readonly NameRef[]): void => cites.forEach((cite) => lookup(cite, ['citation'], 'a citation'));
  /** A use of an undecided item, in a place that takes the type `needs` (R-UND-1). */
  const undecidedItem = (ref: NameRef, needs: UndecidedType): void => {
    const entry = lookup(ref, ['undecided'], 'an undecided item');
    const wrong = entry?.node.kind === 'undecided' ? misfit(entry.node, needs) : null;
    if (wrong !== null) report('TYPE_MISMATCH', ref.span, wrong, entry!.span);
  };
  const recommendation = (ref: NameRef): void => void lookup(ref, ['recommendation'], 'a recommendation');
  const event = (ref: NameRef): void => void lookup(ref, ['event'], 'an event');

  /** A name that stands alone as a condition. */
  const conditionName = (ref: NameRef): void => {
    const entry = ref.from ? undefined : names.get(ref.value);
    if (entry === undefined || CONDITION_KINDS.includes(entry.kind)) return void (entry ?? lookup(ref, [], ''));
    const name = `"${ref.value}"`;
    if (entry.kind === 'evidence') report('TYPE_MISMATCH', ref.span, `${name} is evidence, not a condition. Write ${name}.value to read it.`);
    else if (entry.kind === 'undecided') report('TYPE_MISMATCH', ref.span, `${name} is an undecided item. Write undecided ${name} to use it.`);
    else report('TYPE_MISMATCH', ref.span, `${name} is ${WHAT[entry.kind]}, so it cannot be used as a condition. A condition names a 'define' or the applicability.`);
  };

  const condition = (node: ConditionNode): void => {
    switch (node.kind) {
      case 'reference':
        return conditionName(node.name);
      case 'evidenceValue': {
        if (node.member.value !== 'value') {
          // R-LANG-14. The name is still looked up, so a misspelt name is reported as well.
          report('TYPE_MISMATCH', node.member.span, `Only .value may follow a name, and this is .${node.member.value}.`);
          if (node.name.from || !names.has(node.name.value)) lookup(node.name, [], '');
          return;
        }
        const entry = node.name.from ? undefined : names.get(node.name.value);
        if (entry === undefined) return void lookup(node.name, [], '');
        if (entry.kind !== 'evidence') report('TYPE_MISMATCH', node.name.span, `.value reads evidence, and "${node.name.value}" is ${WHAT[entry.kind]}. Name it without .value.`);
        return;
      }
      case 'and':
      case 'or':
        return node.parts.forEach(condition);
      case 'not':
        return condition(node.operand);
      case 'undecided':
        return undecidedItem(node.name, 'Boolean');
      case 'limit':
        return void lookup(node.name, node.reads === 'quantity' ? ['reading', 'reading at'] : ['event'], node.reads === 'quantity' ? 'a reading' : 'an event');
      case 'literal':
      case 'unsupported':
        return;
    }
  };
  const conditionList = (list: ConditionListNode | null): void => {
    if (list?.kind === 'undecidedList') undecidedItem(list.name, 'Conditions');
    else if (list?.kind === 'conditions') list.conditions.forEach(condition);
  };
  const selection = (node: SelectionNode): void => {
    if (node.concept) lookup(node.concept, ['valueset'], 'a value set');
    if (node.countsFrom) event(node.countsFrom.event);
    node.notWithin.forEach((clause) => event(clause.event));
    if (node.during) lookup(node.during.period, ['period'], 'a period');
  };
  const routeNode = (node: RouteNode): void => {
    if (node.when) condition(node.when);
    citations(node.cites);
    for (const stop of node.stops) {
      condition(stop.condition);
      citations(stop.cites);
    }
    // What a `recommend` names must be a recommendation; `lowerRoutes` says so with the route's own code (P2.7a).
    node.recommends.forEach((recommend) => (!recommend.name.from && names.has(recommend.name.value)) || lookup(recommend.name, [], ''));
    node.children.forEach(routeNode);
  };

  /** The code system ID a name stands for, or null when the name is not a code system (already reported). */
  const codeSystemId = (ref: NameRef): string | null => {
    const entry = lookup(ref, ['codesystem'], 'a code system');
    return entry?.node.kind === 'codesystem' ? entry.node.id.value : null;
  };

  for (const statement of tree.statements) {
    rule = statement.kind === 'expansion' || statement.kind === 'covers' ? null : statement.name.value;
    switch (statement.kind) {
      case 'covers':
        break;
      case 'citation':
        break;
      case 'codesystem':
      case 'valueset':
      case 'undecided':
        citations(statement.cites);
        break;
      case 'expansion': {
        lookup(statement.valueset, ['valueset'], 'a value set');
        // R-LANG-17: two names for one code system are one thing listed twice. The parser has compared the names.
        const first = new Map<string, TextNode>();
        for (const covered of statement.covers) {
          const id = codeSystemId(covered);
          if (id === null) continue;
          const earlier = first.get(id);
          if (earlier === undefined) first.set(id, covered);
          else if (earlier.value !== covered.value) report('SYNTAX_ERROR', covered.span, `"${covered.value}" and "${earlier.value}" are two names for the code system ${quote(id, "'")}, so it is listed twice in 'covers'.`, earlier.span);
        }
        statement.codes.forEach((code) => codeSystemId(code.system));
        citations(statement.cites);
        break;
      }
      case 'period':
        statement.starts.forEach((start) => event(start.event));
        if (statement.ends) event(statement.ends.event);
        citations(statement.cites);
        break;
      case 'evidence':
        if (statement.undecided) undecidedItem(statement.undecided, 'Evidence');
        selection(statement);
        for (const criterion of [statement.established, statement.refuted]) if (criterion?.kind === 'undecided') undecidedItem(criterion.name, 'Boolean');
        citations(statement.cites);
        break;
      case 'reading':
        selection(statement);
        if (statement.advances?.while) conditionName(statement.advances.while);
        if (statement.reaches?.while) conditionName(statement.reaches.while);
        citations(statement.cites);
        break;
      case 'reading at':
        lookup(statement.reading, ['reading'], 'a reading');
        event(statement.event);
        break;
      case 'event':
        selection(statement);
        citations(statement.cites);
        break;
      case 'applicability':
      case 'define':
        condition(statement.condition);
        citations(statement.cites);
        break;
      case 'finding':
        condition(statement.condition);
        if (statement.urgency) undecidedItem(statement.urgency.undecided, 'Urgency');
        citations(statement.cites);
        break;
      case 'recommendation':
        if (statement.action && 'drug' in statement.action) {
          const { drug, dose } = statement.action;
          if (drug) lookup(drug.valueSet, ['valueset'], 'a value set');
          if (dose?.value.kind === 'parts') dose.value.parts.forEach((part) => lookup(part.of, ['valueset'], 'a value set'));
        }
        if (statement.indicated?.kind === 'when') condition(statement.indicated.condition);
        conditionList(statement.requires);
        conditionList(statement.excluded);
        statement.overrides?.forEach(recommendation);
        if (statement.safety?.kind === 'undecided') undecidedItem(statement.safety.name, 'Safety');
        citations(statement.cites);
        break;
      case 'root':
      case 'group':
        routeNode(statement);
        break;
      case 'sequence':
        event(statement.event);
        event(statement.other);
        citations(statement.cites);
        break;
      case 'known':
        lookup(statement.fact, ['evidence', 'reading', 'reading at', 'event'], 'evidence, a reading or an event');
        citations(statement.cites);
        break;
      case 'only one':
        statement.names.forEach((name) => lookup(name, ['evidence'], 'evidence'));
        citations(statement.cites);
        break;
    }
  }

  return { names, diagnostics };
}
