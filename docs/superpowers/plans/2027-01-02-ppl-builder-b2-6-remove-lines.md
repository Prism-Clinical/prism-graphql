# B2.6 Remove lines, and keep their comments

Lane: the builder. Needs: B2.2. Frees: "Remove" on the page, and B2.9. Can run beside B2.4, B2.5, B2.7 and B2.8.

**The behavior.** One or more statements are taken out together. A comment that stands before or beside one of them goes only when the author has said so. Everything else stays to the character.

**Rules to read, and no others:** R-BLD-14, R-BLD-24 and R-BLD-43 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/remove-lines.ts`. Change `src/index.ts` by one export line.

```ts
/**
 * Takes out these parts, and of the comments before and beside them only those in `comments`. Null for the header, for
 * an index that is not there, and for a comment that is not at one of these parts.
 */
export function removeLines(sourceText: string, fileName: string, parts: readonly number[], comments: readonly number[]): Changed | null;
```

**Build**

- A comment inside a part goes with it. Its strays (B2.1) stay, and are then another part's mistake. So a part with strays is refused here with 'reaches others'. The page takes the strays out first.
- All parts go in one edit. Taken out one by one, the plan between would have names that mean nothing.
- When nothing else stands on its lines, a part goes with its lines. If a blank line then stands before and after, one of them goes too. Otherwise only the words go.
- When no definition is left, the words `definitions`, `{` and `}` go as well, because PPL refuses an empty section. Comments in it stay, unless they were named.
- This function doesn't ask whether something is in use. B2.7 tells the page that.

**What the page shows before it removes**

- Every comment **inside** the part, because it goes along.
- For each comment beside or before the part that the author leaves: the line before which it will stand then. `partsOf` of the new text says it.
- When the part can't be read and holds a line that looks like a statement of its own (R-BLD-42): "This also removes: Same-day review." It is part of the text that goes.

**Examples the tests must hold**

| Case | Result |
|---|---|
| `/* why */ define "D": "S" /* mid */ // tail`, no comment named | `/* why */` and `// tail` stay, `/* mid */` goes |
| The same with both named | The lines are gone, and one blank line stays |
| All definitions, no comment named | The section is gone, its comments stay |
| All definitions and the comments at them | Nothing is left of the section |
| The first of two lines `define "W": "S"` | The second stays, at its place |
| A line between two others on one line | The others stay as they are |
| A broken part | Gone |
| The header | Null |
| The last definition, with `#` behind the brace | Refused |
| Each part of every `.ppl` file in `src/`, with its comments and without | Everything else is the same |

**Planted mistake.** Let the comment before a part go without being named. A test must fail.

**Not in this card.** Which parts go together (B2.7), and the question on the page.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 798 removals in 34 plans, and each row.*
