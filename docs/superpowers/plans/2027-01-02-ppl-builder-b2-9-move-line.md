# B2.9 Move a line

Lane: the builder. Needs: B2.6. Frees: changing the order on the page. Nothing waits for it, so it is the last card of B2.

**The behavior.** A statement goes to another place in the plan, with the comments that the author chose, and every word of the plan stays.

**Rules to read, and no others:** R-BLD-24 and R-BLD-43 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/move-line.ts`. Change `src/index.ts` by one export line.

```ts
/** Puts `part` directly after `after`, with those of the comments before and beside it that are in `comments`. Null for the header and for an index that is not there. */
export function moveLine(sourceText: string, fileName: string, part: number, after: number, comments: readonly number[]): Changed | null;
```

**Build**

- It is the removal of B2.6 and an insertion, as one list of edits for `applyEdits`. So `was` has every old index once, in the new order, and the moved part is compared like the others.
- The lines are moved as they are, with their indentation. The new place is after a comment that stands on the line of `after`.
- Across a brace of the definitions section it is refused, by the mistake that the moved part then has.
- Behind what was moved stands a line break, always. Otherwise a `//` comment at its end would swallow what follows.
- After itself, and after the part that it follows already, the text stays the same.
- Only the order of the lines changes. The compiler gave the same codes after every move that was tried.

**Examples the tests must hold**

| Case | Result |
|---|---|
| `/* why */ define "D": … // tail` to the end, both comments named | They come along. A comment line at the end of the file stays last |
| A part with `// why` beside it, named, to between two parts on one line | On a line of its own, and the part behind it stays whole |
| `applicability`, with `// who` above it and not named | `// who` stays where it was |
| A code list to after the last definition, with a comment at the end of the section | Before that comment |
| `applicability` into the definitions | Refused |
| One of two lines with the same words | The text stays as it was, or only comments differ |
| Each part of every `.ppl` file in `src/` to after the next one on its side of the braces | Every part and comment is there once, with the same words |

**Planted mistake.** Leave a comment behind that was named. A test must fail.

**Not in this card.** Steps inside a route: that changes the text of the route. Dragging on the page.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 332 moves in 34 plans, and the rows. Moving a part to where it is already was not built, and changed the spacing.*
