import { inspectable, markers } from '../compile/markers';
import type { CompiledProgram, HoleInfo, PreviewPackage } from '../compile/types';
import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import type { PplDiagnostic } from './diagnostic';
import type { NameTable } from './names';
import type { ProgramNode, UndecidedItemNode, UndecidedType } from './tree';

/**
 * Undecided items (P2.7; spec 5.3). An item is a decision the author has not made. It is never patient uncertainty
 * and never asks for patient data (R-UND-3): the engine carries it as a marker, and takes no question or need from
 * a preview package. Any item blocks publication, whether or not anything uses it (R-UND-2).
 */

/** Where each type may stand, as a message says it. */
const PLACE: Readonly<Record<UndecidedType, string>> = {
  Boolean: "a condition, or the rule after 'established when' or 'refuted when'",
  Conditions: "a whole list, after 'requires undecided list' or 'excluded when undecided list'",
  Evidence: "a whole evidence rule, as in evidence \"X\": undecided \"Y\"",
  Urgency: "the urgency of a finding, after 'urgency'",
  Safety: "the safety statement of a recommendation, after 'safety'",
};

/** The engine's name for each type. A whole list is one decision to the engine, as in the JSON form. */
const ENGINE_TYPE: Readonly<Record<UndecidedType, HoleInfo['type']>> = {
  Boolean: 'Decision',
  Conditions: 'Decision',
  Evidence: 'EvidenceSelectionContract<Boolean>',
  Urgency: 'UrgencyRequirement',
  Safety: 'SafetyRequirement',
};

/** Why `item` cannot stand in a place that takes `needs`, or null when it fits (R-UND-1, R-UND-5). */
export function misfit(item: UndecidedItemNode, needs: UndecidedType): string | null {
  const has = item.type.value;
  if (has === needs) return null;
  return `"${item.name.value}" is an undecided ${has}, and this place takes an undecided ${needs}. An undecided ${has} stands for ${PLACE[has]}.`;
}

export interface UndecidedItems {
  /** One entry for each item, used or not, used once or many times (R-UND-8), sorted by name. */
  readonly holes: readonly HoleInfo[];
  /** One `UNDECIDED_ITEM` for each item, at its definition. Normal compilation reports them; preview does not. */
  readonly diagnostics: readonly PplDiagnostic[];
}

export function undecidedItems(tree: ProgramNode, names: NameTable): UndecidedItems {
  // A second definition of a name is reported by `resolveNames` and left out, as everywhere else.
  const items = tree.statements.filter((s): s is UndecidedItemNode => s.kind === 'undecided' && names.get(s.name.value)?.node === s);
  const explains = (item: UndecidedItemNode): string => item.explains?.value ?? '';
  // A cite that names no citation is reported by `resolveNames` and left out, as everywhere else.
  const cites = (item: UndecidedItemNode): string[] => item.cites.filter((c) => names.get(c.value)?.kind === 'citation').map((c) => names.get(c.value)!.name);
  // `file:line:column`, as `locationOf` writes it; importing that here would make the files import each other in a ring.
  const at = (item: UndecidedItemNode): string => `${item.name.span.file}:${item.name.span.start.line}:${item.name.span.start.column}`;
  return {
    holes: items
      .map((item) => ({ id: item.name.value, type: ENGINE_TYPE[item.type.value], explains: explains(item), cites: cites(item), location: at(item) }))
      .sort((x, y) => compareCodePoints(x.id, y.id)),
    diagnostics: items.map((item) => ({
      code: 'UNDECIDED_ITEM',
      severity: 'error',
      span: item.name.span,
      rule: item.name.value,
      message: `"${item.name.value}" is undecided.${explains(item) === '' ? '' : ` Its note: ${quote(explains(item), "'")}`} A program with an undecided item compiles only as a preview and cannot be published.`,
    })),
  };
}

/**
 * What a preview package adds to the program: which outputs each undecided item marks, and what can still be read.
 * Publication is blocked whenever a preview is made, with items or without, as today. `program.declarations` must
 * be in dependency order.
 */
export function previewParts(program: CompiledProgram): Pick<PreviewPackage, 'publication' | 'markers' | 'inspectable'> {
  return { publication: 'Blocked', markers: markers(program), inspectable: inspectable(program) };
}
