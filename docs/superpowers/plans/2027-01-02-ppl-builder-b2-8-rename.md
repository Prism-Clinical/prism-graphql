# B2.8 Rename a line everywhere

Lane: the builder. Needs: B1.3. Frees: renaming on the page. Can run beside every card of B2.

**The behavior.** A statement gets another name, and so does every place that names it. If something already uses the new name, and nothing has it yet, those uses now mean this line, and the answer names them. No other name changes its meaning by this.

**Rules to read, and no others:** R-BLD-13, R-BLD-15 and R-BLD-24 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/rename.ts`. Change `src/index.ts` by one export line.

```ts
export type Renamed =
  | {
      readonly text: string;
      /** Parts with a mistake. The old name can still stand in them, where it could not be seen. */
      readonly unsure: readonly number[];
      /** Parts that already used the new name, which nothing had. They now mean this line. */
      readonly gains: readonly number[];
    }
  | { readonly refused: 'the name is taken' | 'the name cannot be read' | 'other lines would change' };
/** Null for the header, an expansion, a part without a node, and an index that is not there. */
export function renameLine(sourceText: string, fileName: string, part: number, name: string): Renamed | null;
```

**Build**

- Change the name in the statement itself and each use with `to === part` from `usesOf`. An expansion names its value set, so it follows by itself.
- Write the new name with `writeName` (B2.3), which takes out what a reader can't see and writes the quotes and escapes. What `writeName` wrote is the new name in every comparison below. A name with nothing left is refused as one that can't be read.
- The same name as before gives the text back unchanged.
- "Taken" is a name that any other part has, also a broken one, or a step, choice, option or group inside a route, also of the part itself. They all share one set of names. The header and an expansion don't count.
- **Something may already use the new name although nothing has it.** Then an author is often putting a wrong name right. Make the change and give those parts in `gains`. The page names them and asks: "These lines already say Has a fevr. They will then mean this line." Apart from these uses, `usesOf` must give the same pairs of `from` and `to` as before. A name of a shared file, such as `S."Free"`, is never one of them.
- Of two parts with one name, the uses mean the first. Renaming the second changes only that one, which is how an author puts such a mistake right.

**Examples the tests must hold**

| Case | Result |
|---|---|
| "D", used in a `define`, a finding and twice in one condition | All places, and nothing else |
| A name with `"` in it | Written with its escape, and every use means the part |
| A name with a no-break space, a line break or a zero-width character | Written as `writeName` gives it. The same name as another part after that is taken |
| Nothing, only spaces, and only a zero-width character | The name cannot be read |
| A value set | Also in its expansion and its evidence |
| A name that another part has, used or not | Taken |
| A name of a step, a choice, an option or an inner group | Taken |
| `define "E": "Has a fevr" or "D"`, a finding when "Has a fevr", and "D" becomes "Has a fevr" | Changed. Both are in `gains`, and the plan has no mistake left |
| `S."Free"` somewhere, and "D" becomes "Free" | Changed. `gains` is empty |
| The second of two parts named "D" | Only its own name |
| The first of them | Its name and every use |
| `S."D"`, a name of a shared file | Stays |
| A broken part that holds "D" | Changed elsewhere, and that part is in `unsure` |
| A name without quotes, and one in backticks | Found, and written in double quotes |
| Every name in every `.ppl` file in `src/`, changed and changed back | The same text, quote marks apart. Between the two, the compiler gives the same codes as before |

**Planted mistakes,** one at a time: leave out the uses inside a route; give an empty `gains`.

**Not in this card.** Names in the test patients, which the page lists. Steps, options and inner groups, whose names nothing can use.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 354 names of 34 plans, there and back, and each row. The corrections after a fresh reading, and their rows, were tried in the same way on the same day.*

*Changed after the review of B2.3: `writeName` gives the name with its quotes, so a form can't clean a bare name before it calls this.*

**Settled while the tests were written**

- A part without a name, such as `covers`, gives null.
- The same name as before comes first: the text is given back unchanged, also when another part has that name too.
- The new text is read again and its uses are compared (R-BLD-24, from the review). With `include S`, renaming "D" to "S" turns `"D".quantity` into a name of the shared file. That is refused with 'other lines would change', and so is a text that becomes larger than a plan can be. A line may still be named like a shared file when nothing uses it that way.
- The name of a header or an expansion that can't be read counts as taken, because nothing tells it from another broken part. It stops when that part is put right.

**For the page**

- In a plan with `parts`, or in a part file, other files can name the line, or have the new name already. `unsure` and `gains` know nothing of them, so the page says so itself, as with `certain` in B2.7.
- A line can gain its own use: `define "Q": "W"`, renamed to "W", names itself. Its own index is then in `gains`.
