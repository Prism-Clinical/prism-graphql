import type { Expr } from '../compile/types';
import { isConditionName, type NameTable } from './names';
import { notAvailableYet } from './not-available';
import type { Span } from './span';
import { shownName, type Report } from './text';
import type { ConditionNode } from './tree';

/** How a compiled program names a place in the source: `file:line:column` of its first character. */
export const locationOf = (span: Span): string => `${span.file}:${span.start.line}:${span.start.column}`;

export interface LowerOptions {
  /** True inside a `define`, the only place evidence is read with `.value` (R-LANG-10). */
  readonly evidenceValue: boolean;
  readonly report: Report;
}

/**
 * A condition as the engine's `Expr` (P2.4; R-CQL-3, R-LANG-10). `true` is an empty `all`, `false` is `not` of one,
 * and one `and` or `or` chain is one `all` or `any`; parentheses keep what is inside them a part of its own.
 *
 * Returns null when the condition cannot be compiled. `resolveNames` has then reported the name that is wrong, or
 * the error is reported here: `.value` outside a `define`, and a limit, which has no effect yet. Without `options`
 * the condition is read as inside a `define` and nothing is reported.
 */
export function lowerCondition(node: ConditionNode, names: NameTable, options: LowerOptions = { evidenceValue: true, report: () => undefined }): Expr | null {
  const location = locationOf(node.span);
  const parts = (nodes: readonly ConditionNode[]): Expr[] | null => {
    // Every part is lowered, so that one run reports every error.
    const lowered = nodes.map((part) => lowerCondition(part, names, options));
    return lowered.every((part): part is Expr => part !== null) ? lowered : null;
  };
  switch (node.kind) {
    case 'literal': {
      const always: Expr = { form: 'all', args: [], location };
      return node.value ? always : { form: 'not', arg: always, location };
    }
    case 'reference':
      return isConditionName(names.get(node.name.value)) ? { form: 'ref', target: names.get(node.name.value)!.name, location } : null;
    case 'evidenceValue': {
      const entry = names.get(node.name.value);
      if (node.member.value !== 'value' || entry?.kind !== 'evidence') return null;
      if (!options.evidenceValue) {
        options.report('TYPE_MISMATCH', node.span, `Evidence is read with .value only inside a 'define'. Add one, such as define "Has ${node.name.from?.name.value ?? node.name.value}": ${shownName(node.name)}.value, and name it here.`);
        return null;
      }
      return { form: 'evidenceValue', arg: { form: 'ref', target: entry.name, location: locationOf(node.name.span) }, location };
    }
    case 'and':
    case 'or': {
      const args = parts(node.parts);
      return args && { form: node.kind === 'and' ? 'all' : 'any', args, location };
    }
    case 'not': {
      const arg = lowerCondition(node.operand, names, options);
      return arg && { form: 'not', arg, location };
    }
    case 'undecided':
      return names.get(node.name.value)?.kind === 'undecided' ? { form: 'hole', hole: node.name.value, location } : null;
    case 'limit':
      options.report('NOT_AVAILABLE_YET', node.span, notAvailableYet('limit'));
      return null;
    case 'unsupported':
      return null;
  }
}
