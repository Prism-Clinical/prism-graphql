import { quote } from '../quote';
import { placesIn } from './line-text';
import { lex } from './parse';
import { partsOf } from './parts';
import type { PlanPart } from './parts';
import type { Span } from './span';
import type { RouteNode } from './tree';
import { writeName } from './typed';
import { usesOf } from './uses';
import type { PartUse } from './uses';

export type Renamed =
  | {
      readonly text: string;
      /** Parts with a mistake. The old name can still stand in them, where it could not be seen. */
      readonly unsure: readonly number[];
      /** Parts that already used the new name, which nothing had. They now mean this line. */
      readonly gains: readonly number[];
    }
  | { readonly refused: 'the name is taken' | 'the name cannot be read' | 'other lines would change' };

/**
 * Gives a statement another name, there and in every place that names it (R-BLD-13). All other text stays as it is.
 * Null for the header, an expansion, a part without a node or a name, and an index that is not there.
 */
export function renameLine(sourceText: string, fileName: string, part: number, name: string): Renamed | null {
  const parts = partsOf(sourceText, fileName).parts ?? [];
  const node = parts[part]?.node ?? null;
  if (node === null || node.kind === 'expansion' || node.kind === 'covers') return null;

  // `writeName` can change the name, so names are compared as they are written.
  const written = writeName(name);
  const isNew = (other: string): boolean => quote(other) === written;
  const unsure = parts.flatMap(({ diagnostics }, i) => (diagnostics.length > 0 ? [i] : []));
  if (isNew(node.name.value)) return { text: sourceText, unsure, gains: [] };
  if (written === quote('')) return { refused: 'the name cannot be read' };
  if (parts.some((each, i) => namesIn(each, i !== part).some(isNew))) return { refused: 'the name is taken' };

  const placeOf = placesIn(sourceText);
  const rangeOf = ({ start, end }: Span): [number, number] => [placeOf(start), placeOf(end)];
  const uses = usesOf(parts);
  // A name such as `S."Free"` is more than one word. A line can have those same characters as its own name.
  const isOneWord = (span: Span): boolean => lex(sourceText.slice(...rangeOf(span))).length === 1;
  const isGain = (use: PartUse): boolean => use.to === null && isNew(use.name) && isOneWord(use.span);

  const places = [node.name.span, ...uses.filter(({ to }) => to === part).map(({ span }) => span)].map(rangeOf).sort(([a], [b]) => a - b);
  let text = '';
  let copied = 0;
  for (const [from, to] of places) {
    text += sourceText.slice(copied, from) + written;
    copied = to;
  }
  text += sourceText.slice(copied);

  // The new text is read again, because a name can come to mean something else: with `include S`, `"S".quantity` is a
  // name of the shared file. A text that has become too large can't be read at all.
  const after = partsOf(text, fileName).parts;
  const usesAfter = usesOf(after ?? []);
  const same = usesAfter.length === uses.length && uses.every((use, i) => usesAfter[i]!.from === use.from && usesAfter[i]!.to === (isGain(use) ? part : use.to));
  if (after === null || !same) return { refused: 'other lines would change' };
  return { text, unsure, gains: [...new Set(uses.filter(isGain).map(({ from }) => from))] };
}

/** The names that a part takes: its own, if `own`, and those of the steps, choices, options and groups inside it. */
function namesIn({ kind, name, node }: PlanPart, own: boolean): string[] {
  const inside = ({ children }: RouteNode): string[] => children.flatMap((child) => [child.name.value, ...inside(child)]);
  return [
    ...(own && name !== null && kind !== 'header' && kind !== 'expansion' ? [name] : []),
    ...(node?.kind === 'root' || node?.kind === 'group' ? inside(node) : []),
  ];
}
