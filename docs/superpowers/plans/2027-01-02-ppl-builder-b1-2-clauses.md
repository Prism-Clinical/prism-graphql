# B1.2 The clauses of a part

Lane: the builder. Needs: B1.1 (`feat/ppl-builder-parts`, dca742c4). Frees: B1.6, B2 and the forms. Can run beside B1.3.

**The behavior.** A sound part says which clauses it has and where each stands, also one that the page has no form for. So a form can show that clause as text instead of hiding it. The header also gets its name.

**Rules to read, and no others:** R-BLD-25 and R-BLD-39 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/clauses.ts`. Change `src/text/parts.ts`, and `src/index.ts` by one type export. `Ppl.g4`, `names.ts` and the tree do not change.

```ts
export interface PlanClause {
  /** As in `CLAUSES` of build-tree.ts, such as 'indicated when'. 'include' for an include line. In a route also 'root', 'step', 'choice', 'option' and 'group'. */
  readonly clause: string;
  /** From its first word to its last. */
  readonly span: Span;
  /** Only for the five kinds of node in a route, and for 'stop when': what stands inside, in written order. */
  readonly clauses?: readonly PlanClause[];
}
// added to PlanPart
  /** In written order. Null when `kind` is null. */
  readonly clauses: readonly PlanClause[] | null;
```

**Build**

- Take them from the parse that `partsOf` already has. Read nothing twice.
- A clause written twice is listed twice. The tree keeps only the first.
- A clause that its statement refuses is listed too, such as `unit` after the short form of a reading.
- A missing clause is not listed. It is in the part's `diagnostics`.
- The words of a part that are in no clause are its opening, which stands before the first clause, and the braces of a route. So the condition of a `define`, a `finding` or a step is in the opening. `dose`, `route` and `note` are inside `action`, and `settles` is inside `ask`.
- For the header, `clauses` holds `version`, `nonclinical`, `rationale`, `parts` and each `include`. An include line that stands too low is its own part, with `kind: null`, and is not one of them.
- The header's `name` is the library's name as the tree gives it, such as `Prism.Demo.X`, or the part's own name after `part`. A broken header has it too when it can be read. Two parts of other kinds can share a name already, so always look a part up by kind and name.
- Comments stay in `comments`. A comment is in a clause when its span is.

**Examples the tests must hold**

| Text | Result |
|---|---|
| Every program in `src/__tests__/` | In each sound part, every word is in the opening, in exactly one clause, or a brace of a route. The same inside each node of a route |
| Every clause of `CLAUSES` except `settles` and those of `include` and `medication` | Listed under its name for at least one statement |
| A recommendation with `overrides "B", "C"` | `overrides` is there, and its span is exactly these words |
| `strength` left out | Kind and node, one mistake, and no `strength` |
| `strength` without a value | `kind: null`, `clauses: null` |
| `strength 'weak'` and later `strength 'strong'` | Both, in written order, and one mistake |
| `undecided "U": Boolean cites "C" explains 'x' rationale 'y'` | `cites`, `explains`, `rationale` |
| A root with `cites "C"`, a `stop when` with a rationale, and a step that holds a choice of two options | `cites`, `stop when` holding `rationale`, `step` holding `choice` holding two `option` |
| `define "A": true /* x */ or "B"` | `clauses: []` |
| `library X.Y versin '1'` | `kind: null`, name `X.Y` |
| No header | The first part is a statement, with its own name |

**Planted mistake.** Give only the first of two equal clauses. A test must fail.

**Not in this card.** Changing a text, which part uses which, and any screen.

*Tried on `feat/ppl-builder-parts` (dca742c4) in a throwaway copy, on 2027-01-02: 1,504 parts of 545 readable texts from the tests, and ten statements with every clause of evidence, reading, event and the rest. Each row of the table gave this result, and all B1.1 tests passed.*
