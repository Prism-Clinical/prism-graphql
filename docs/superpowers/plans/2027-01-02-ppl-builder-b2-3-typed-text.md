# B2.3 What an author types into a field, written as PPL

Lane: the builder. Needs: nothing. Frees: every form, and B3b.2. Can run beside everything in B2.

**The behavior.** Text from a form becomes correct PPL, whatever was pasted. Pasted PPL with characters that nobody can see can be cleaned with one click. A quote from a source document is never changed.

**Rules to read, and no others:** R-BLD-29 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/typed.ts`. Change `src/index.ts` by one export line. Escapes come from `quote` in `src/quote.ts`.

```ts
/** Text in single quotes, such as a label or a rationale. */
export function writeText(value: string): string;
/** A name in double quotes. */
export function writeName(value: string): string;
/** The words of a source document in single quotes. They read back exactly as given. */
export function writeQuote(value: string): string;
/** PPL text without the characters that the source checks refuse. */
export function withoutHidden(pplText: string): string;
```

**Build**

| Character | In a text | In a name | In a quote |
|---|---|---|---|
| A line break of any kind, also U+2028 and U+2029 | `\n` | a space | its escape |
| A tab | `\t` | a space | its escape |
| A space other than the ordinary one | a space | a space | its escape |
| Another one that `isInvisible` refuses | its escape | taken out | its escape |
| Half of a character pair | U+FFFD | U+FFFD | its escape, which PPL refuses, because no document can hold it |

- A name can't hold a hidden character even as an escape, so it is taken out there. Spaces at both ends of a name go.
- `withoutHidden` treats a text and a name in the same way as above, and the text after `quote line` and its number as a quote. Everywhere else, also in comments, an unusual space becomes a space, a line break of its own kind becomes `\n`, and any other hidden character is taken out. A space in its place could cut a word in two. **In a `//` comment, a line break of its own kind becomes a space,** so that the comment stays one comment. Where taking a character out would put `//`, `/*` or `*/` together, a space stands in its place. The cleaned text has the same comments as before, and no word of a comment becomes a word of the plan. A byte-order mark at the start and `\r\n` stay.
- An empty field gives `''` or `""`. PPL then says what is missing. Nothing is made up.

**Examples the tests must hold**

| Given | Result |
|---|---|
| `it's`, a backslash, a line break, a tab, a no-break space, a zero-width space and an emoji, as a text | `partsOf` has no mistake, and the value has a space for the no-break space and all the rest as given |
| The same as a name | No mistake, and nothing hidden in the name |
| The same as a quote | The value is equal to the character |
| A text with such characters in the header, a name, a text, a quote, a comment and between words | After `withoutHidden` it has no mistake, and the quote reads back as it was |
| A zero-width space inside `recommendation` | The word is whole |
| `define "A": true // not agreed yet:`, then U+2028, then `define "Secret": true` | One comment as before, and no rule "Secret" |
| A hidden character between `/` and `/`, and between `/` and `*`, outside a comment | No comment begins there |
| A hidden character between `*` and `/` inside a `/* */` comment | The comment does not end there |
| Every `.ppl` file in `src/` | `withoutHidden` changes nothing |
| A quote mark that is never closed | No error is thrown, and the next line is treated as usual |

**Planted mistake.** Put an ordinary space for an unusual one in a quote. A test must fail.

**Not in this card.** The button on the page, and telling the author what was changed: the page compares the two texts.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: each row.*

**Settled while it was built.**

- **A backslash that stands before a hidden character** and is not itself part of an escape is written as `\\` by `withoutHidden`. After that the character is treated as usual. Without it, `"a\`, U+200B, `"` would become a name that never ends, `\`, U+200B, `n` would become a line break, and the escape of a hidden character would turn into visible letters. This holds in a text, a name and a quote.
- U+000B, U+000C and U+0085 are line breaks too.
- `withoutHidden` leaves ordinary spaces at the ends of a name, because sound text does not change.
- Half of a character pair becomes U+FFFD in a comment and between words as well, so that nothing goes without being seen.
- U+2800 (blank braille) is no space. It is "another one".
- A text after `quote` is a quote, also while `line` or its number is missing. PPL reports what is missing, but not that a space in the words changed (R-BLD-29).
