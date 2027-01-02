import type { PlanPart } from './parts';
import type { Span } from './span';
import type { NameRef, StatementNode } from './tree';
import { usesOf } from './uses';

/** Each number is an index in `parts`. */
export interface PlanFact {
  readonly define: number;
  /** Its node says which answer counts as yes, in `established` and `refuted`. It need not be `Affirmed`. */
  readonly evidence: number;
  /** Null when the evidence is undecided, or when no sound part has the name. */
  readonly valueset: number | null;
  /** The first expansion of that value set. Null when there is none. */
  readonly expansion: number | null;
  /** The undecided item of a fact without codes (R-BLD-11). */
  readonly open: number | null;
  /**
   * Parts outside this fact that name a part of it, other than its `define`. Each pair once, by place of `by`, and
   * for one `by` by `part`.
   *
   * An empty list does not mean that nothing else uses the fact while any part has a mistake in its `diagnostics`:
   * a broken part has no uses, and a sound part with a mistake can leave a name out (see `usesOf`, which
   * names two more cases).
   *
   * A use inside the fact is not listed, such as that of the code list by the evidence. So a code list, its expansion
   * and an open item can be removed only together with the evidence, and never because they alone are not listed.
   */
  readonly alsoUsedBy: readonly { readonly part: number; readonly by: number }[];
}

/**
 * The facts of a plan (R-BLD-32), by place of the `define`: each `define` that is exactly the value of a sound
 * `evidence`, with what that evidence is made of. A part that is in no fact is a line of its own.
 */
export function factsOf(parts: readonly PlanPart[]): readonly PlanFact[] {
  const named = new Map<string, number | null>();
  const users = new Map<number, Set<number>>();
  for (const { from, to, span } of usesOf(parts)) {
    named.set(placeOf(span), to);
    if (to !== null) users.set(to, (users.get(to) ?? new Set()).add(from));
  }

  /** The node of a sound part, if it is of this kind. */
  const nodeOf = <Kind extends StatementNode['kind']>(i: number, kind: Kind): Extract<StatementNode, { kind: Kind }> | null => {
    const part = parts[i]!;
    return part.kind === kind ? (part.node as Extract<StatementNode, { kind: Kind }>) : null;
  };
  /** The part that a name means, if it is a sound one of this kind. */
  const meant = (name: NameRef | null | undefined, kind: StatementNode['kind']): number | null => {
    const to = name ? (named.get(placeOf(name.span)) ?? null) : null;
    return to !== null && nodeOf(to, kind) !== null ? to : null;
  };

  const expansions = new Map<number, number>();
  parts.forEach((_, i) => {
    const valueset = meant(nodeOf(i, 'expansion')?.valueset, 'valueset');
    if (valueset !== null && !expansions.has(valueset)) expansions.set(valueset, i);
  });

  return parts.flatMap((_, define): PlanFact[] => {
    const condition = nodeOf(define, 'define')?.condition;
    if (condition?.kind !== 'evidenceValue' || condition.member.value !== 'value') return [];
    const evidence = meant(condition.name, 'evidence');
    if (evidence === null) return [];
    const { undecided, concept } = nodeOf(evidence, 'evidence')!;
    const open = meant(undecided, 'undecided');
    const valueset = undecided === null ? meant(concept, 'valueset') : null;
    const expansion = valueset === null ? null : (expansions.get(valueset) ?? null);

    const inside = [define, evidence, valueset, expansion, open];
    const alsoUsedBy = [evidence, valueset, open]
      .flatMap((part) => (part === null ? [] : [...(users.get(part) ?? [])].map((by) => ({ part, by }))))
      .filter(({ by }) => !inside.includes(by))
      .sort((a, b) => a.by - b.by || a.part - b.part);
    return [{ define, evidence, valueset, expansion, open, alsoUsedBy }];
  });
}

/** No two names begin at one place. */
function placeOf({ start }: Span): string {
  return `${start.line}:${start.column}`;
}
