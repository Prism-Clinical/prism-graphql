# B1.4 Which parts are one fact

Lane: the builder. Needs: B1.3. Frees: the line of a fact in the outline, and removing a fact in B2. Can run beside B1.2 and B1.5.

**The behavior.** For the parts of a plan, one function says which of them the page shows as one fact: a code list, an `evidence` and the `define` that is exactly its value. It also says what else uses those parts, so that a change or a removal can ask first.

**Rules to read, and no others:** R-BLD-11, 14, 32 and 33 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/facts.ts`. Change `src/index.ts` by one export. `uses.ts` and `parts.ts` do not change.

```ts
/** Each number is an index in `parts`. */
export interface PlanFact {
  readonly define: number;
  readonly evidence: number;
  /** Null when the evidence is undecided, or when no sound part has the name. */
  readonly valueset: number | null;
  /** The first expansion of that value set. Null when there is none. */
  readonly expansion: number | null;
  /** The undecided item of a fact without codes (R-BLD-11). */
  readonly open: number | null;
  /** Parts outside this fact that name a part of it, other than its `define`. Each pair once, by place of `by`. */
  readonly alsoUsedBy: readonly { readonly part: number; readonly by: number }[];
}
/** By place of the `define`. */
export function factsOf(parts: readonly PlanPart[]): readonly PlanFact[];
```

**Build**

- Take every link from `usesOf`. Do not look a name up again.
- A `define` makes a fact when its whole condition is `"E".value` and "E" is an `evidence`. Brackets around it change nothing. With `not`, `and` or `or` it is a rule, and it makes no fact.
- A `define` with its own `rationale` or `cites` still makes a fact. The page shows both.
- Two such `define` statements on one `evidence` are two facts. Each has the other in `alsoUsedBy`.
- Only sound parts are joined. The reason is that a broken part has no kind. A part that is in no fact is a line of its own.
- Which answer counts as yes is not a field. It is in the node of the evidence, as `established` and `refuted`. The function never assumes that `Affirmed` is yes.
- What uses the `define` is not in `alsoUsedBy`, because those are ordinary uses of the fact, which `usesOf` gives.
- `alsoUsedBy` can lack a use while any part has a mistake in its `diagnostics`. A broken part has no uses, and a sound part with a mistake can leave a name out, such as one in the second of two equal clauses. So an empty list then does not mean that nothing uses the fact. A comment at the field says so, and the page tells the author (R-BLD-14).

**Examples the tests must hold**

V is a code list with its expansion, E an evidence on V, and D is `"E".value`.

| Text | Result |
|---|---|
| Every program in `src/__tests__/` | A fact for each `define` that is only the value of a sound evidence, and for no other |
| V, E, D, and the same in reverse order | One fact with all four parts, `open: null` |
| D is `("E".value)` | The same fact |
| D is `not "E".value`, or `"E".value and "E".value` | No fact |
| D has a `rationale` | The same fact |
| E with `established when assertion = 'Denied'` and `refuted when assertion = 'Affirmed'` | The same fact, and its evidence node says `Denied` for yes |
| E with `established when undecided "U"` | The same fact, `open: null` |
| F is a second evidence on V, and G is `"F".value` | Two facts. V is also used by F in the first, and by E in the second |
| G is `"E".value`, and N is `not "E".value` | Two facts, D and G. E is also used by G and N in the first, and by D and N in the second |
| `evidence "E": undecided "U"`, and D | A fact with `open` U, without code list and expansion |
| F is undecided by the same U | The fact has U as also used by F |
| V without an expansion | `expansion: null` |
| V with two expansions | The first is in the fact, and V is also used by the second |
| V is broken, or has no statement | `valueset: null`, `expansion: null` |
| E is broken, or D is | No fact |
| Two statements `evidence "E"` on V | The fact has the first, and V is also used by the second |
| `applicability "A": "E".value`, or D names a `define` | No fact |
| `concept in S."V"`, from a shared file | `valueset: null`, also when the plan has its own "V" |

**Planted mistake.** Let `define "D": not "E".value` make a fact. A test must fail.

**Not in this card.** The words on the page, changing or removing a fact, and two code lists that hold the same code under two names.

*Tried on `feat/ppl-builder-parts` (dca742c4) in a throwaway copy that has the trial version of B1.3, on 2027-01-02: 80 whole programs of the tests with 70 evidence statements gave 68 facts. Two evidence statements have none: no `define` of their plan reads them. 18 facts share a part, and 13 are open. Each row of the table gave this result.*

**What the next cards must know, found in review.**

- Removing (B2): a use inside the fact is not in `alsoUsedBy`. So the code list, its expansion and the open item may go only if the evidence goes too. Decided part by part, a code list would be removed while the evidence that stays still names it.
- The outline: one part can be in several facts, such as a shared code list. The card for the outline says how a shared part is shown.
- The outline: with one shared part, the list grows with the square of the number of facts. A made-up file of 64 KB with one evidence under thousands of names needs more than 256 MB. Whoever calls this bounds it or catches it.
