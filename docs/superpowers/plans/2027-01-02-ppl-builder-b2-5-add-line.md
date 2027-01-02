# B2.5 Add a line

Lane: the builder. Needs: B2.2. Frees: the forms (B4, B5, B6) and "Add" on the page. Can run beside B2.4, B2.6, B2.7 and B2.8.

**The behavior.** A new statement is put into the plan at a sensible place, and nothing else changes. The author need not know that codes and sources stand in a section of their own.

**Rules to read, and no others:** R-BLD-24 and R-BLD-43 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/add-line.ts`. Change `src/index.ts` by one export line.

```ts
/** Puts `typed` after the part `after`, or without it at the place for its kind. Null when there is no such part. */
export function addLine(sourceText: string, fileName: string, typed: string, after?: number): (Changed & { readonly part?: number }) | null;
```

`part` is the index of the new part, when the text was changed.

**Build**

- A `codesystem`, `valueset`, `expansion`, `citation` or `period` goes into the definitions section, after its last one. Without a section, one is made after the header. Everything else goes after the last part of the plan.
- It comes after a comment that stands on the same line as the part before it. A comment on a later line, also one at the end of the definitions or of the file, stays behind the new line.
- **A plan without first lines.** If what was typed begins with `ppl`, `library` or `part`, and the text has no first lines, it goes to the start of the file, behind a byte-order mark, with a blank line after it. A text has none when it has no word, or when it begins with a statement or with the definitions. A header that can't be read is not "no header", and neither is a lone `include`, `library …` or `pl 2 …`. There it is refused with 'reaches others' and part 0, and the author corrects that line (B2.2). Any other statement in a plan without first lines goes to its usual place. A definitions section that has to be made then stands at the start.
- After the last definition, a statement that is no definition goes behind the closing brace.
- A definition gets the next line, with the indentation of the one before it. Everything else gets a blank line before it, and one behind it when a line follows directly.
- If `after` is on the wrong side of the braces, B2.2's comparison passes, because only the new part has the mistake. So refuse that here with 'cannot be read' and that mistake. A new part that is broken for another reason is added (R-BLD-21).
- A fact is several calls, one on the text of the other: code list, its codes, evidence, `define`. Only the last text is saved, so a fact is never half there.

**Examples the tests must hold**

| Case | Result |
|---|---|
| `define "N": "S"`, in a plan that ends with a comment line | After the last part, and the comment is the last line |
| `codesystem "N": 'n'`, with a comment at the end of the section | After the last definition, and that comment stays behind it |
| A definition, in a plan without a section, also with no line break at the end of the file | The section is made after the header |
| `// c` and a statement with `// d` behind it | Both comments come along |
| After a part with `// tail` beside it | `// tail` stays at that part |
| After the last definition, `define "N": "S"` | Behind the brace |
| Between two parts on one line | On lines of its own |
| First lines, typed into a text that begins with a comment and a statement, with a byte-order mark, or with `definitions {` | At the start. Everything else is the same |
| First lines, typed into an empty text | There, and nothing else |
| First lines, where the text begins with `ppl 2 library`, `ppl 2 libary X …`, `pl 2 library X …`, `library X version '1'` or `include S version '1'` | Refused |
| Two statements, and an open comment | Refused, as in B2.2 |
| `define "N": not` | Added, with its mistake |
| `define "N": "S"` after a definition that is not the last | Refused |
| Each place in every `.ppl` file in `src/` | Added, and everything else is the same |

**Planted mistake.** Put the new line before the comment on the line of the part before it. A test must fail.

**Not in this card.** Whether the name is free, which the outline shows as a mistake. Adding a step to a route, which changes the text of that route.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 467 additions in 34 plans, and the rows. Only the refusal after a definition that is not the last was not built: without it the new line is added there, with its mistake. The corrections after a fresh reading, and the rows about first lines, were tried in the same way on the same day, but not a definition added to a plan without first lines.*
