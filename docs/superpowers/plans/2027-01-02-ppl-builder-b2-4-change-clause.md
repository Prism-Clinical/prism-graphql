# B2.4 Change, add or remove one clause

Lane: the builder. Needs: B1.2 and B2.2. Frees: the forms (B4, B5, B6). Can run beside B2.5, B2.6, B2.7 and B2.8.

**The behavior.** A form changes one clause of a statement. Every other clause of it, each comment in it and the whole rest of the file stay as the author wrote them.

**Rules to read, and no others:** R-BLD-24 and R-BLD-25 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/change-clause.ts`. Change `src/index.ts` by one export line.

```ts
export type ClauseChange =
  /** `at` is an index in the `clauses` of the part. */
  | { readonly change: 'replace'; readonly at: number; readonly text: string }
  | { readonly change: 'remove'; readonly at: number }
  | { readonly change: 'add'; readonly text: string };
/** Null when there is no such part or clause, for a broken part, and for a root or a group. */
export function changeClause(sourceText: string, fileName: string, part: number, change: ClauseChange): Changed | null;
```

**Build**

- Make the edit with `applyEdits` of B2.2, with null for this part. Then compare the clauses of the part: all others have the same words, in the same order. A replaced one keeps its name.
- **The part must still be readable.** If not, refuse with 'cannot be read', the part's index and its mistakes. Some clauses can't be removed for this reason: `covers` and `codes` of an expansion, `explains` of an open question, and the last clause of a finding or a recommendation. A form replaces those, or says beforehand that they have to stay.
- What was typed as one clause and is two is refused with 'reaches others' and the part's index.
- A new clause goes after the last one, on a line of its own with the same indentation, and behind a comment that ends that line. If the last clause doesn't begin its line, the new one follows after a space. With no clause there yet, it gets a new line with two spaces.
- A removed clause takes its whole line with it when nothing else stands there, and a comment beside it stays.

**What a form must know that uses this**

- Several kinds can stand in one `kind`, as in `kind 'A', 'B'`. So whether evidence has the `onlyWith` of a choice (B1.5) is asked of the kinds in the tree's `admit`. It is never a comparison with the text of the whole clause.
- A question (`ask`) needs the kind `'ClinicianDocumented'` among those kinds, and a code list with exactly one code.
- `settles` is inside `ask`. `dose`, `route` and `note` are inside `action`. To change one of them, replace the clause around it.
- A clause inside a route is changed with the text of the whole route.

**Examples the tests must hold**

| Change in a recommendation | Result |
|---|---|
| `strength none` to `strength 'weak'` | Only these words differ |
| Remove `strength` on a line of its own | The line is gone. The part has the mistake that it is missing |
| Remove `direction for`, which has `// why` beside it | `// why` stays |
| Replace by `strength none cites "K"`, and by `overrides "K"` | Refused, with this part |
| Replace by `strength` alone | Cannot be read |
| Replace by `direction for //`, which has a comment beside it | Refused: reaches the comment |
| Add `cites "K"` where the last clause has `// why` beside it | On the next line |

| Other | Result |
|---|---|
| Remove `label`, the only clause of a finding | Cannot be read |
| Add `cites "K"` to `define "E": "D"` | On a new line, with two spaces |
| Each clause of each part in every `.ppl` file in `src/`, removed | Only the clauses named above are refused |
| `rationale` added to each part but routes and the header | Changed |

**Planted mistake.** Accept a part that can't be read any more. A test must fail.

**Not in this card.** What a clause should say, and the order in which a form shows clauses.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 1,204 clauses removed and 431 added in 34 plans. Refused were 45 `covers`, 45 `codes`, 34 `explains` and 20 `label`. Each row gave this result.*
