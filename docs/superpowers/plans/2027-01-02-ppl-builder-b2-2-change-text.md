# B2.2 Change the text of one line, and nothing else

Lane: the builder. Needs: B2.1. Frees: B2.4, B2.5, B2.6, B2.9 and the page's card B3b.2. Can run beside B2.3, B2.7 and B2.8.

**The behavior.** The text of one line is replaced by what the author typed. All the rest of the file stays, to the character. If what was typed reaches any other line or comment, nothing is changed, and the answer says what it would have reached. Only a line that cannot be read may become several lines, because several are often what it is.

**Rules to read, and no others:** R-BLD-21, R-BLD-24 and R-BLD-48 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/change.ts`. Change `src/index.ts` by one export line.

```ts
export interface Refusal {
  readonly reason:
    /** The new text has no parts. `diagnostics` says why, such as a comment that is never closed. */
    | 'cannot be read'
    /** No word was typed. */
    | 'empty'
    | 'more than one line'
    /** `parts`, `comments` or `diagnostics` say what. */
    | 'reaches others';
  /** Indexes in the old text: what would be gone, different, or have a new mistake. */
  readonly parts: readonly number[];
  readonly comments: readonly number[];
  /** Mistakes of the new text. With 'reaches others', those that are new and in no part. */
  readonly diagnostics: readonly PplDiagnostic[];
}
export type Changed = { readonly text: string } | { readonly refused: Refusal };
/** `count`: how many parts stand now where `part` stood, beginning at the same index. */
export type LineChanged = { readonly text: string; readonly count: number } | { readonly refused: Refusal };

/** Null when the text has no such part. */
export function changeLine(sourceText: string, fileName: string, part: number, typed: string): LineChanged | null;
/** Takes out one of the strays of B2.1, and nothing else. */
export function removeStray(sourceText: string, fileName: string, part: number, stray: number): Changed | null;

/** For the other cards of B2, not exported from the library. `was` has the old index of each new part, or null for one that the change is about. */
export function applyEdits(sourceText: string, fileName: string, edits: readonly (TextRange & { readonly text: string })[], was: readonly (number | null)[]): Changed;
```

**Build**

- White space around the typed text goes. Its line breaks become that of the file, which is its first one.
- Typed text that equals the old one, line breaks apart, gives the file back unchanged, also when its line breaks are mixed.
- `applyEdits` reads the new text and compares. There are as many parts as `was` says. Each with an old index has the same words, kind and name, and no mistake that it did not have. Compare mistakes by code and message, without the line numbers that a message can hold. A mistake that is gone is fine.
- **If the old part could not be read** (`kind` is null), the new text may have more parts in its place, each about the change. Every other part and comment must be the same all the same. A part that could be read stays one part.
- A mistake that is in no part must not be new either, such as a second definitions section. Leave out "This file has N more problems, from here on": it is a count, and it changes when any mistake comes or goes.
- Every comment that begins outside the edits is still there, in the same order and with the same words. What begins inside the typed text belongs to it.
- The part itself may be broken, get another name or become another kind of statement.
- **The place of the part decides, never its words.** Two lines can have the same words. So the caller gives the very text that `part` was counted in. Whether the draft has changed since is the page's question (B3b.2).

**Examples the tests must hold**

| Typed into `define "D": "S"`, which has `// tail` behind it | Result |
|---|---|
| `define "D": not`, `define "D": "S" #`, `define "D": "S" }`, `finding "D": "S" label 'x'` | Changed |
| `/* a */ define "D": "S" /* b */` | Changed, and `// tail` is there |
| `define "D": "S" // c`, and `define "D": "S" '` | Refused: reaches the comment `// tail` |
| `define "D": "S" /* open`, and a no-break space | Cannot be read, with the mistake |
| `/* open`, where a later comment has `*/` | Refused, with every part between |
| Two statements; `define "D": "S" stop when "S"` | More than one line |
| `defne "D": "S"` | Refused: reaches the line before |
| Nothing, and only `// c` | Empty |
| `definitions { citation … }` | Refused, with the message about a second section |

| Other cases | Result |
|---|---|
| Each part of every `.ppl` file in `src/`, with its own text | The file is the same to the character |
| The same, with `// note` and a line break put before | Only that is added |
| The second of two lines `define "W": "S"` | Only the second changes |
| The last definition with a stray behind the brace, given a `rationale` | The stray and the brace stay |
| `}` typed into a definition that others follow | Refused, with those others |
| `define "A": "S"` with `recomendation "X" …` on the next line, which are one part that cannot be read, and `recommendation` typed for `recomendation` | Changed. `count` is 2, and a comment and a line behind them stay |
| The same part, with three statements typed, the last one broken | Changed. `count` is 3 |
| The same part, with `/*` typed behind the second statement | Refused |
| The same two statements once they can be read, and two typed into the first | More than one line |
| A root without its last `}`, and the brace typed | Changed. `count` is 1 |
| 102 broken lines, and one more line gets a mistake, or one of them is put right | Changed, although the count in the message about the rest changes |
| `\r\n` in the file and `\n` typed | Every line break of the file is `\r\n` |
| The header without its `include` | Changed. What the names mean is not looked at here |
| `ppl 3` in the header | Cannot be read |

**Planted mistakes,** one at a time: leave out the comparison of comments; take the first line with the same words; allow several parts for a line that could be read.

**Not in this card.** Names that now mean nothing, which the outline shows as mistakes. Adding, removing, and any screen.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 433 parts of 34 plans, each with its own text and with a comment before it, and each row. The corrections after a fresh reading, and their rows, were tried in the same way on the same day.*

**From the review of B2.1**

- Taking out a stray can change how the rest is read, for example in `definitions rationale 'r' {`. So `removeStray` goes through the same comparison as every other change.
- After a lone `!` or `@` a part's text can hold several whole statements. Putting `not` in place of `!` in `define "D": !"T"` with a `finding` behind it gives a `count` of 2. That is a line that could not be read, so it is allowed.

**Settled while the tests were written**

- `parts` in a refusal never holds the part that is being changed, only others.
- With 'empty' and 'more than one line' the three lists are empty. When more than one line was typed and another part or a comment is reached too, the answer is 'reaches others', because that says more. 'empty' always comes first.
- `#` typed alone has no word, so it is 'empty'.
- A file without any line break keeps the line breaks as they were typed.
- `edits` come in the order of the text and don't overlap.
- `partsOf` stops its list at 100 mistakes, so mistakes that are in no part are compared with the full list of `cutProgram`.
- That a text has no first lines never counts as a new mistake, in a part or in none, because it is shown at whatever stands first. First lines that an edit takes away are seen as a part that is gone. So a statement typed in place of the header is changed, and a text without a header can be corrected, added to (B2.5) and cut (B2.6).

**From the review**

- Every word that begins outside the edits is still there, at its place and with the same characters, as with comments. `definitions`, its braces and a brace too many are in no part, so nothing else would miss them: `// c` typed before such a brace hides it.
- 'reaches others' with three empty lists: a word that is in no part would be gone, or there would be another number of lines than the change should give. The page says: "This would change the braces or the lines around it."
- A comment that begins inside an edit is never compared. B2.4, B2.6 and B2.9 look after those themselves.
- Known limits, all in plans with mistakes. Refused, though the author may want it; there is another way for each. (1) Taking out the line between the header and a late `include`, or moving it below. The `include` can be taken out and typed into the header. (2) Typing the missing `}` of a definitions section while a definition stands above it. That one can be taken out first. (3) Taking out the line between a root without its last `}` and the next root. The brace can be typed first. (4) Where a mistake's words depend on the other mistakes of the file, as with `definitions { }` before `library`.
- An `include` or `parts` line is typed into the header's text, never in place of a statement.
