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
export function changeClause(sourceText: string, fileName: string, part: number, change: ClauseChange): (Changed & { readonly lostComments?: readonly number[] }) | null;
```

**Build**

- Make the edit with `applyEdits` of B2.2, with null for this part. Then compare the clauses of the part: all others have the same words, in the same order. A replaced one keeps its name.
- **The part must still be readable.** If not, refuse with 'cannot be read', the part's index and its mistakes. Some clauses can't be removed for this reason: `covers` and `codes` of an expansion, `explains` of an open question, and the last clause of a finding or a recommendation. A form replaces those, or says beforehand that they have to stay.
- **Comments inside a replaced or removed clause** that the new text does not have are in `lostComments`, by their index in the old text. The change is made. The page names them and asks before it puts the new text into the draft.
- What was typed as one clause and is two is refused with 'reaches others' and the part's index.
- A new clause goes after the last one, on a line of its own with the same indentation, and behind a comment that ends that line. If the last clause doesn't begin its line, the new one follows after a space. With no clause there yet, it gets a new line with two spaces.
- **Where a clause has a fixed place.** If the part can't be read with the new clause last, try each place among its clauses from the last to the first, and then the place before the first one, with that one's line and indentation. Take the first place where the part can be read. Refuse only if there is none, with the mistake that the last place gave.
- A removed clause takes its whole line with it when nothing else stands there, and a comment beside it stays.

**What a form must know that uses this**

- Several kinds can stand in one `kind`, as in `kind 'A', 'B'`. So whether evidence has the `onlyWith` of a choice (B1.5) is asked of the kinds in the tree's `admit`. It is never a comparison with the text of the whole clause.
- A question (`ask`) needs the kind `'ClinicianDocumented'` among those kinds, and a code list with exactly one code.
- `settles` is inside `ask`. `dose`, `route` and `note` are inside `action`. To change one of them, replace the clause around it.
- The order of several `starts` of a period has a meaning: the first one with a date on file is used. A form shows them in their order, and a new one is the last choice. To change the order, replace them.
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
| Add `rationale 'r'`, and `nonclinical`, to a header with `include` | Before the `include`, which can only stand last |
| Add `nonclinical` to a header with `rationale` and `include` | Before the `rationale`. Each comment stays beside its clause |
| Add `version '1'` to a code system that has a `rationale` | Before the `rationale`, on a line of its own if that one has its own |
| Add `label 'x'` to a code system | Cannot be read |
| Replace `cites "K", /* one */ "L"` by `cites "L"` | Changed, and `/* one */` is in `lostComments` |
| Replace it by `cites /* one */ "L"` | Changed, and nothing is lost |
| Each clause of each part in every `.ppl` file in `src/`, removed | Only the clauses named above are refused |
| `rationale` added to each part but routes and the header | Changed |

**Planted mistakes,** one at a time: accept a part that can't be read any more; try only the last place.

**Not in this card.** What a clause should say, and the order in which a form shows clauses.

*Tried on `feat/ppl-builder-b1` (ecd2d6ed) in a throwaway copy, on 2027-01-02: 1,204 clauses removed and 431 added in 34 plans. Refused were 45 `covers`, 45 `codes`, 34 `explains` and 20 `label`. Each row gave this result. The corrections after a fresh reading, and their rows, were tried in the same way on the same day.*

**Settled while the tests were written**

- A replaced clause that gets another name is refused with 'reaches others' and this part. Nothing typed, or only a comment, is 'empty'.
- White space around the typed text goes, and its line breaks become those of the file, as in `changeLine`.
- A new clause in a part without clauses gets the indentation of the part's line and two spaces more.
- A place fits when the part can be read there and its clauses are the old ones and the new one. So `version '1'` behind `include S` doesn't fit, because the `include` would take it as its own, and the place before the `include` does.
- When no place fits, the refusal has the mistake of the first place tried, the one behind the last clause.
- A place is tried with the text of the part alone, not with the whole plan. Only the place that fits goes through `applyEdits`.
- A removed clause on a shared line leaves the spaces around it.
- `applyEdits` never compares a comment that begins inside the edit (`lostComments` is for that), and gives three empty lists when there are more parts than expected. Here that is this part's refusal, with its index.
