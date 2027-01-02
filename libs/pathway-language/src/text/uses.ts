import { resolveNames } from './names';
import { byPlace } from './parse';
import type { PlanPart } from './parts';
import type { Span } from './span';
import type { ProgramNode, StatementNode } from './tree';

export interface PartUse {
  /** Index in `parts` of the part that names another. */
  readonly from: number;
  /** Index of the part that is named. Null when no part has the name, and for a name of a shared file. */
  readonly to: number | null;
  /** As the tree gives it. For a shared file it is the whole reference, such as `S."Z"`. */
  readonly name: string;
  /** Of the name where it is used. */
  readonly span: Span;
}

/**
 * Every place where one part names another (R-BLD-2, R-BLD-14), by place in the text, one for each place. A name of
 * the wrong kind is a use too. `to` is the first sound part with the name, or else the first broken one.
 *
 * Nobody can say "nothing uses this" while any part is broken or has a mistake in its `diagnostics`. A broken part
 * has no uses, because its words cannot be read. In a part with a mistake the tree can lack a name: in a form that
 * the language refuses, such as `"A" < "B"`, in the second of two equal clauses, and in a clause that does not belong.
 * Nor while the plan has other files, or is a part file, because another file can name the part. Nor of the second of
 * two parts with one name, also of different kinds: every use goes to the first.
 *
 * A broken part does not say what it was meant to be, so a name that no sound part has can point at a broken header
 * or a broken expansion, which no name means. The name of a step, option, choice or inner group is not a part, so
 * `to` is null for it.
 */
export function usesOf(parts: readonly PlanPart[]): readonly PartUse[] {
  const named = new Map<string, number>();
  for (const sound of [true, false]) {
    parts.forEach(({ kind, name }, i) => {
      // No name means the header, and an expansion has the name of its value set.
      if (name !== null && kind !== 'header' && kind !== 'expansion' && (kind !== null) === sound && !named.has(name)) named.set(name, i);
    });
  }
  return parts
    .flatMap(({ node }, from) =>
      node === null
        ? []
        : [...resolveNames(alone(node)).references].map((ref): PartUse => ({ from, to: ref.from ? null : (named.get(ref.value) ?? null), name: ref.value, span: ref.span })),
    )
    .sort((a, b) => byPlace(a.span.start, b.span.start));
}

/** A program of one statement. What its references are does not depend on the rest of the plan. */
function alone(statement: StatementNode): ProgramNode {
  const { span } = statement;
  const library = { span, name: { span, value: '' }, version: null, nonclinical: null, rationale: null };
  return { span, languageVersion: { span, value: 2 }, library, statements: [statement] };
}
