# B2.7 What goes with a line, and what still uses it

Lane: the builder. Needs: B1.3 and B1.4. Frees: "Remove" on the page. Can run beside every card of B2.

**The behavior.** Before something is removed, one function says which parts go with it, which other parts still use them, and whether that can be told at all.

**Rules to read, and no others:** R-BLD-14, R-BLD-32 and R-BLD-33 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/removal.ts`. Change `src/index.ts` by one export line.

```ts
export interface Removal {
  /** The part itself and what goes with it, by place. For `removeLines` (B2.6). */
  readonly parts: readonly number[];
  /** Other parts that name one of them, by place. They will have a mistake when these are removed. */
  readonly usedBy: readonly number[];
  /** False while a use can be hidden: a part has a mistake, the plan has other files, or two parts have one name. */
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
- `certain` is true only when all three hold (the last two were found in the review of B1.1 to B1.6 together):
  - no part has a mistake in its `diagnostics`;
  - the plan is in one file: its first part is a header that has a `version` clause and no `parts` clause. Otherwise another file of the plan can use the part, or there is no header to tell it by. A part file has no `version`;
  - no two parts have one name, leaving out the header and expansions. `usesOf` gives every use to the first of them, so the other looks unused.
- **The page warns and does not refuse.** While `usedBy` is not empty it names those lines with links and says: "These lines use it, and will have a mistake until you change them." The author can still remove it. While `certain` is false it says that it can't be told whether more use it, and the author can go on as well.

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
| The header has `parts "More"`; the text is a part file, `part "More" of A`; it has no header | `certain` is false |
| `valueset "VS"`, an evidence "VS" on it, and `define "D": "VS".value` | `certain` is false, for each of them |
| A header with `include`, a broken header's name or an expansion's name equal to a part's | The name alone does not make `certain` false |
| For every fact of every `.ppl` file in `src/`, and of the plans above, with nothing in `usedBy` | Removing these parts gives no new name that means nothing |

**Planted mistake.** Look at the code list without looking at the evidence. The row with `not` must fail.

**Not in this card.** Removing (B2.6), and the words on the page.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: each row, with a small plan for each. All 66 facts of the 34 plans are used by something there, so the last row needs those small plans as well.*

**Settled while the tests were written**

- A first part that can't be read has `kind` null, and nothing tells a broken header from a broken statement. It is answered like every part that can't be read: itself, with `certain` false. So the author can take it out, and can type first lines again (B2.5). Null is for a part whose `kind` is 'header'.
- An expansion chosen by itself has nothing in `usedBy`, because no name means an expansion. For the page: say that its code list then has no codes.

**For the page, from the review**

- `usedBy` holds the parts that name what goes. Three removals leave another kind of mistake behind with `usedBy` empty, so the page must not say "nothing uses this" there: a root or a group (a recommendation that only it reached), the `applicability`, and an expansion chosen by itself.
- `certain` is false for three reasons: a mistake, other files or no header, and two parts with one name. "Until the mistakes are put right" (R-BLD-14) is right for the first only.
- When one part of a fact has strays, B2.6 refuses them all. The page takes the strays out first, for every index in `parts`.
