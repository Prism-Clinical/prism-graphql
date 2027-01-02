import { factsOf } from './facts';
import type { PlanPart } from './parts';
import { usesOf } from './uses';
import type { PartUse } from './uses';

export interface Removal {
  /** The part itself and what goes with it, by place. */
  readonly parts: readonly number[];
  /** Other parts that name one of them, by place. They will have a mistake when these are removed. */
  readonly usedBy: readonly number[];
  /** False while a use can be hidden: a part has a mistake, the plan has other files, or two parts have one name. */
  readonly certain: boolean;
}

/**
 * What goes with a part that is removed, and what still uses it (R-BLD-14). Null for the header, and for an index
 * that is not there. A header that can't be read is answered like every other broken part: it goes alone.
 */
export function removalOf(parts: readonly PlanPart[], part: number): Removal | null {
  const kind = parts[part]?.kind;
  if (kind === undefined || kind === 'header') return null;
  const uses = usesOf(parts);
  const gone = kind === 'define' ? withFact(parts, part) : kind === 'valueset' ? withExpansion(parts, uses, part) : [part];
  const usedBy = uses.filter(({ from, to }) => to !== null && gone.includes(to) && !gone.includes(from)).map(({ from }) => from);
  return { parts: gone.sort(byIndex), usedBy: [...new Set(usedBy)].sort(byIndex), certain: isCertain(parts) };
}

/** A `define`, with the parts of its fact that nothing else uses. */
function withFact(parts: readonly PlanPart[], define: number): number[] {
  const fact = factsOf(parts).find((each) => each.define === define);
  if (fact === undefined) return [define];
  const { evidence, valueset, expansion, open, alsoUsedBy } = fact;
  const free = (part: number): boolean => !alsoUsedBy.some((use) => use.part === part);
  // Evidence that stays still names its codes or its open item, and `alsoUsedBy` does not say so.
  if (!free(evidence)) return [define];
  const rest = [...(valueset !== null && free(valueset) ? [valueset, expansion] : []), open !== null && free(open) ? open : null];
  return [define, evidence, ...rest.filter((part) => part !== null)];
}

/** A code list, with its first expansion. */
function withExpansion(parts: readonly PlanPart[], uses: readonly PartUse[], valueset: number): number[] {
  // The name is compared too, because the expansion of another code list can name this one by mistake.
  const expansion = uses.find(({ from, to }) => to === valueset && parts[from]!.kind === 'expansion' && parts[from]!.name === parts[valueset]!.name);
  return expansion === undefined ? [valueset] : [valueset, expansion.from];
}

function isCertain(parts: readonly PlanPart[]): boolean {
  if (parts.some(({ diagnostics }) => diagnostics.length > 0)) return false;
  // Another file of the plan can use a part. A part file has no version.
  const header = parts[0]?.kind === 'header' ? (parts[0].clauses ?? []).map(({ clause }) => clause) : [];
  if (!header.includes('version') || header.includes('parts')) return false;
  // `usesOf` gives every use of a name to the first part that has it. No name means the header or an expansion, and
  // several `covers` lines have no name at all.
  const names = parts.filter(({ kind, name }) => kind !== 'header' && kind !== 'expansion' && name !== null).map(({ name }) => name);
  return new Set(names).size === names.length;
}

const byIndex = (a: number, b: number): number => a - b;
