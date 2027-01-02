# B2.1 The text of a line

Lane: the builder. Needs: B1.1. Frees: every other card of B2 that changes a text. Can run beside B2.3, B2.7 and B2.8.

**The behavior.** For one part of a plan, a function says which piece of the whole text the author edits as "the text of this line". It also lists the stray words or characters that belong to the line and stand somewhere else.

**Rules to read, and no others:** R-BLD-41 and R-BLD-48 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/line-text.ts`. Change `src/index.ts` by one export line. `parts.ts` and `parse.ts` do not change.

```ts
/** Places in the source text, as its `slice` takes them. */
export interface TextRange { readonly from: number; readonly to: number }
export interface LineText extends TextRange {
  /** What belongs to the part and stands after its text, in written order. */
  readonly strays: readonly TextRange[];
}
/** One for each part of `partsOf(sourceText, …)`. Null when that gives no parts. */
export function lineTextsOf(sourceText: string, fileName: string): readonly LineText[] | null;
```

**Build**

- The text begins at the first word of the part. It ends after the part's last word that stands before the first word of a definitions section in it (`definitions`, `{` or `}`). `cutProgram` gives those as `outside`.
- Every word of the part after such a word is a stray. The span of a broken part can reach over the closing brace, also when only a second `}` stands there.
- A mistake of the part itself that begins after the text, before the next part, and with only white space between, belongs to the text. So the text grows over it, and over the next one in the same way. One that stands behind a comment or a brace is a stray. A comment is never taken into the text by this.
- Strays with only white space between them are one.
- Count places in one pass. `Span` counts characters, a leading byte-order mark is not counted, and `\r\n` is one line break. Walking along the line again for each place took 8.7 seconds for a plan of 103 KB on one line, and 0.9 with the places kept.

**Examples the tests must hold**

| Text | Result |
|---|---|
| Every `.ppl` file in `src/` | Each text is the part's span, without strays |
| `define "D": "S" # // tail` | The text ends after `#` |
| The last definition, `}`, and `#` behind it | The text ends before the brace. One stray, `#` |
| The same with `} # /* c */ # %` | Two strays: `#` and `# %` |
| The same with `} or "S"`, and with `} }` | The strays `or "S"` and the second `}` |
| `citation "K" … lines 1 to 2 /* c */ #` | The text ends before the comment. One stray |
| `#` on the last line, after a line with a comment | A stray of the last part |
| `ppl 2 library X version '1'`, `definitions { }`, `rationale 'r'` | The text of the header ends before `definitions`. One stray |
| The header followed by `#` | The text ends after `#` |
| A byte-order mark, `\r\n`, and a character outside the first plane before the part | `slice` gives exactly the words |
| A comment that is never closed | Null |

**Planted mistake.** Let the text reach over the closing brace. A test must fail.

**Not in this card.** Changing anything. The words for strays on the page. More than 100 mistakes in one part: those after the 100th have no place of their own, and stay until some are gone.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 433 parts of 34 plans, and each row but the last.*

**Settled while it was built.**

- Where `partsOf` gives an empty list, as for a text without a word, this gives an empty list too. Null only where `parts` is null.
- A mistake that stands at a word of the definitions section itself is no stray, and no text grows over it.
- Known limit: a stray character before the first word of the whole text, as in `# ppl 2 …`, is in no line text and no stray, because strays stand after the text. The list of mistakes names it with its place.
- The library can count a whole stretch as one mistake and give only the place of its first character: `@20`, or after a lone `!` all of `!"T" or x`. So a stray goes on to the next word or comment, without the white space at its end. Otherwise words of the author would be in no line (R-BLD-41).
- A name can run over several lines after such a mistake. It is taken whole.
- A comment directly behind `!`, `@`, `@T` or `@20` is inside that stretch: the library does not count it as a comment, so it is in the text, where the author sees it.
- Known limit, from B1.1: the last `}` (or several) of `root "R" { define "D": "S" }` belongs to no part, so it is in no text and no stray.
