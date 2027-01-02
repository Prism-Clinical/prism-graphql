# B2.7 What goes with a line, and what still uses it

Lane: the builder. Needs: B1.3 and B1.4. Frees: "Remove" on the page. Can run beside every card of B2.

**The behavior.** Before something is removed, one function says which parts go with it, which other parts still use them, and whether that can be told at all.

**Rules to read, and no others:** R-BLD-14, R-BLD-32 and R-BLD-33 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/removal.ts`. Change `src/index.ts` by one export line.

```ts
export interface Removal {
  /** The part itself and what goes with it, by place. For `removeLines` (B2.6). */
  readonly parts: readonly number[];
  /** Other parts that name one of them, by place. Empty, and `certain`: it can be removed. */
  readonly usedBy: readonly number[];
  /** False while any part of the plan has a mistake, because a use can be hidden then. */
  readonly certain: boolean;
}
/** Null for the header, and for an index that is not there. */
export function removalOf(parts: readonly PlanPart[], part: number): Removal | null;
```

**Build**

- For the `define` of a fact (`factsOf`), its evidence goes with it unless `alsoUsedBy` names the evidence. **Only when the evidence goes,** these go too: the code list with its expansion, unless `alsoUsedBy` names the code list; and the open item, unless `alsoUsedBy` names it. A use inside the fact is not in `alsoUsedBy`. So deciding part by part would take away a code list that the evidence still names.
- For a code list that is chosen by itself, its expansion goes along and does not count as a user. With two expansions it is the first, as in a fact, and the second is a user.
- For every other part, only the part itself goes. An `evidence` that is chosen by itself is used by its `define`, and so is not free.
- A code system and a source stay, also when nothing uses them any more. An author may have them for the next fact.
- `usedBy` is asked of `usesOf`, for all parts that go. It never holds one of them.
- `certain` looks at the `diagnostics` of every part.
- The page refuses while `usedBy` is not empty. While `certain` is false it says that it can't be told, and the author may still go on.

**Examples the tests must hold**

| Case | Result |
|---|---|
| A fact that nothing names, with codes | Code list, expansion, evidence and `define`. `usedBy` is empty |
| The same, and a recommendation `requires` it | The same four, used by the recommendation |
| Two facts with one code list | The code list and its expansion stay |
| Two names for one evidence | Only the `define` goes |
| The evidence is also named by `define "X": not "E".value` | Only the `define` goes, and the code list stays although `alsoUsedBy` doesn't name it |
| A code list with two expansions | It stays, with both |
| A code list chosen by itself, with its expansion and an evidence on it | The code list and the expansion, used by the evidence |
| A fact whose codes are open | The open item goes along, unless another fact is open for the same reason |
| A citation that a rule cites | Itself, used by the rule |
| A clause is missing in some other part | `certain` is false |
| For every fact of every `.ppl` file in `src/`, and of the plans above, with nothing in `usedBy` | Removing these parts gives no new name that means nothing |

**Planted mistake.** Look at the code list without looking at the evidence. The row with `not` must fail.

**Not in this card.** Removing (B2.6), and the words on the page.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: each row, with a small plan for each. All 66 facts of the 34 plans are used by something there, so the last row needs those small plans as well.*
