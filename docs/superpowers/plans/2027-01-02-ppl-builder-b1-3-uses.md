# B1.3 Which part uses which

Lane: the builder. Needs: B1.1 (`feat/ppl-builder-parts`, dca742c4). Frees: B1.4, and renaming and removing in B2. Can run beside B1.2.

**The behavior.** For the parts of a plan, one function lists every place where one part names another. The page then shows what a part uses, what uses it, which routes lead to a recommendation, and what withholds it.

**Rules to read, and no others:** R-BLD-2, 14 and 25 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/uses.ts`. Change `src/text/names.ts` only to give back each reference that it looks up, and `src/index.ts` by one export. `parts.ts` does not change.

```ts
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
/** By place in the text, one for each place. */
export function usesOf(parts: readonly PlanPart[]): readonly PartUse[];
```

**Build**

- `names.ts` already visits every reference, in every clause and at any depth of a route. Record each there. Do not write a second visitor. Its messages stay as they are.
- A name that stands in two places of one part gives two uses. One place gives one use, although `names.ts` can look it up twice.
- A reference of the wrong kind, such as a citation used as a condition, is a use all the same, because renaming and removing concern it.
- `to` is the first sound part with that name, or else the first broken one. The header is never meant. Neither is an expansion, because its name is that of its value set.
- A broken part has no uses, because its words can't be read. So nobody can say "nothing uses this" while a part is broken. The page says that, not this function.
- A part that has a kind and a mistake can lack a use too, because the tree drops some names: in a form that the language refuses, such as `"A" < "B"`, in the second of two equal clauses, and in a clause that does not belong. So nobody can say "nothing uses this" while any part has a mistake in its `diagnostics`. The page says that, and the comment on `usesOf` says it too.
- Two known limits, because a broken part does not say what it was meant to be. With `library Fever versin '1'` and `define "D": "Fever"`, D uses the broken header. With a broken `expansion "VS"` and no value set "VS", a use of "VS" points at the expansion. Both need a name that no sound part has.
- The name of a step, option, choice or inner group is not a part, so a reference to it has `to: null`. The compiler reports that reference.
- There is no field for the kind of use, because the kinds of both parts give it. A use of a recommendation from a root or a group is a route that leads to it. One from another recommendation is `overrides`.

**Examples the tests must hold**

| Text | Result |
|---|---|
| Every program in `src/__tests__/` | Each name in double quotes in a sound statement is a use, or a name that the statement gives (its own or a node's), or the word after a dot |
| `define "D": "E".value`, `evidence "E": undecided "U"`, and `undecided "U"` | D uses E, E uses U |
| B `overrides "A"`, and both need "D" | B uses D and A. A uses D |
| A root and its step both `recommend "A"` | Two uses of A, each with its place |
| "D" is broken, and a finding names it | The finding uses D |
| The finding is broken, and names "D" | No use |
| `define "E": "D" or "D"`, with two parts named "D" | Two uses, both of the first |
| An expansion of "VS" before `valueset "VS"` | The expansion uses the value set, not itself |
| `define "D": not "D"` | D uses D |
| `define "D": "Nope"` | `to: null` |
| `include S version '1'` and `define "Y": S."Z"`, with a part "Z" | `to: null`, name `S."Z"` |
| `define "D": "C"`, where "C" is a citation | D uses C |

**Planted mistake.** Leave out the references inside a step. A test must fail.

**Not in this card.** Clauses, when parts are one fact (B1.4), renaming, removing, and any screen.

*Tried on `feat/ppl-builder-parts` (dca742c4) in a throwaway copy, on 2027-01-02: 995 sound parts of the tests with 1,088 uses. No name in double quotes was missed. Each row of the table gave this result, and the tests of `names.ts` passed.*
