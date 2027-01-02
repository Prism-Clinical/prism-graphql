# B2.8 Rename a line everywhere

Lane: the builder. Needs: B1.3. Frees: renaming on the page. Can run beside every card of B2.

**The behavior.** A statement gets another name, and so does every place that names it. No other name changes its meaning by this.

**Rules to read, and no others:** R-BLD-13, R-BLD-15 and R-BLD-24 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/rename.ts`. Change `src/index.ts` by one export line.

```ts
export type Renamed =
  | {
      readonly text: string;
      /** Parts with a mistake. The old name can still stand in them, where it could not be seen. */
      readonly unsure: readonly number[];
    }
  | { readonly refused: 'the name is taken' | 'the name is used for something that is missing' | 'the name cannot be read' };
/** Null for the header, an expansion, a part without a node, and an index that is not there. */
export function renameLine(sourceText: string, fileName: string, part: number, name: string): Renamed | null;
```

**Build**

- Change the name in the statement itself and each use with `to === part` from `usesOf`. An expansion names its value set, so it follows by itself.
- Write the new name in double quotes, with `\` before `"` and `\`. A name with a line break or a hidden character is refused as one that can't be read. The form cleans it first (B2.3).
- The same name as before gives the text back unchanged.
- "Taken" is a name that any other part has, also a broken one. The header and an expansion don't count.
- Something may already use the new name although nothing has it. Renaming would silently give it a meaning, so refuse. After the change, `usesOf` must give the same pairs of `from` and `to` as before.
- Of two parts with one name, the uses mean the first. Renaming the second changes only that one, which is how an author puts such a mistake right.

**Examples the tests must hold**

| Case | Result |
|---|---|
| "D", used in a `define`, a finding and twice in one condition | All places, and nothing else |
| A name with `"` in it | Written with its escape, and every use means the part |
| A value set | Also in its expansion and its evidence |
| A name that another part has, used or not | Taken |
| `define "E": "D" or "Free"`, and "D" becomes "Free" | Refused |
| The second of two parts named "D" | Only its own name |
| The first of them | Its name and every use |
| `S."D"`, a name of a shared file | Stays |
| A broken part that holds "D" | Changed elsewhere, and that part is in `unsure` |
| A name without quotes, and one in backticks | Found, and written in double quotes |
| Every name in every `.ppl` file in `src/`, changed and changed back | The same text, quote marks apart. Between the two, the compiler gives the same codes as before |

**Planted mistake.** Leave out the uses inside a route. A test must fail.

**Not in this card.** Names in the test patients, which the page lists. Steps, options and inner groups, whose names nothing can use.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 354 names of 34 plans, there and back, and each row.*
