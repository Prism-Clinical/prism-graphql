# B1.6 No part of the language is forgotten

Lane: the builder. Needs: B1.2 (`feat/ppl-builder-clauses`, 97033b8c) and B1.5 (`feat/ppl-builder-choices`). Frees: the forms (B4, B5). Can run beside B1.4 and B2.

**The behavior.** The library says of every statement and clause how the builder shows it: in a form, as PPL text, or as not available yet. When the language gains a statement or a clause, a check fails until somebody has decided which. So a form can never leave a line out without anyone having seen it.

**Rules to read, and no others:** R-BLD-25, R-BLD-27 and section 5.1 in `docs/superpowers/specs/2027-01-02-ppl-builder-design.md` (on `docs/ppl-submit-and-test`).

**Files.** Create `src/text/shown-as.ts`. Change `src/index.ts` by one export line, for `shownAs` and the type `ShownAs`.

```ts
/** 'form': the first version of the builder has a field for it. 'text': it works, and is shown as PPL text. */
export type ShownAs = 'form' | 'text' | { readonly notYet: NotAvailableForm };
export interface StatementShown {
  /** The statement itself, with its name and what stands before its first clause. */
  readonly opening: ShownAs;
  /** Only when the opening is 'form'. Every other statement is shown as a whole. */
  readonly clauses?: Readonly<Record<string, ShownAs>>;
}
export const SHOWN_AS = { … } as const satisfies
  Record<StatementNode['kind'] | 'header' | 'step' | 'stop when', StatementShown>;

/** Names as in `PlanPart.kind` and `PlanClause.clause`. Whatever is not in the table is 'text'. */
export function shownAs(statement: string, clause?: string): ShownAs;
```

**The table**

| Statement | In a form | As text | Not yet |
|---|---|---|---|
| `header` | opening, `version`, `rationale` (the note) | `nonclinical` | `parts`, `include` |
| `codesystem` | opening, `cites` | `rationale` | `version` |
| `valueset` | opening, `cites` | `version`, `rationale` | |
| `expansion` | opening, `covers`, `codes`, `cites` | `rationale` | |
| `citation` | opening, `file`, `sha256`, `lines`, `quote line` | `rationale` | |
| `evidence` | opening, `cites`, and each clause that is in no other column | `rationale` | `current within`, `counts from`, `not within`, `during` |
| `applicability`, `define` | opening, `cites` | `rationale` | |
| `undecided` | opening, `explains`, `cites` | `rationale` | |
| `recommendation` | opening, `cites`, and each clause that is in no other column | `overrides`, `rationale` | |
| `root`, `step` | opening, `step`, `group`, `stop when`, `recommend`, `cites` | `rationale` | `choice` |
| `group` | opening, `root`, `step`, `group`, `cites` | `rationale` | `choice` |
| `stop when` | opening, `cites` | `rationale` | |
| `finding` | | the whole statement | |
| `period`, `covers`, `sequence`, `reading`, `reading at`, `event`, `known`, `only one` | | | the whole statement |

**Build**

- A "not yet" names its entry in `NOT_AVAILABLE_FORMS`. So when a slice makes that form work and removes the entry, the type check fails here too. `reading at` names `reading`, and `choice` names `one of`.
- A new kind of statement fails the type check through `satisfies`.
- `settles` is in the table of `evidence`, although a part lists it inside `ask`.
- `group` has no `recommend` and no `stop when`, because PPL refuses both there. When they are written there all the same, `shownAs` gives 'text', as for every clause that its statement refuses.
- `finding` with its clauses, and every clause of a statement that is not available, give the answer of the statement.

**Examples the tests must hold**

| Case | Result |
|---|---|
| For each statement with `clauses`, its names beside those of `CLAUSES` | The same. `header` takes those of `library`, and `include`. `root` and `step` take those of `node` as well. The nodes that may stand inside come on top |
| Each statement name of `CLAUSES` | In the table, or one of these, which stand inside another: `library`, `include`, `undecided evidence`, `medication`, `node`, `choice`, `option` |
| `Ppl.g4`: the first words of each alternative of `annotation` and of every rule whose name ends in `Clause` | They begin with a name in `CLAUSES`. At least 50 are found. This is what finds a clause that is only in the grammar |
| Each entry of `NOT_AVAILABLE_FORMS` | In the table, or in a list in the test of those that are a value inside a clause or a name: `limit`, `settles`, `use`, `admit episode any`, `admit episode earlier`, `direction against`, `quoted strength`, `clinician with patient`, `safety none`, `medication`, `part`, `shared name` |
| The clause of each `SETTING_CHOICES` | 'form' |
| One plan that holds every clause that is 'form' or 'text', findings included | A preview of it compiles. `partsOf` lists each of them |
| `shownAs('recommendation', 'overrides')`, `('finding', 'label')`, `('evidence', 'during')`, `('group', 'recommend')`, `('reading')` | 'text', 'text', not yet `during`, 'text', not yet `reading` |

**Planted mistakes.** Each must fail, one at a time: a clause added only to `Ppl.g4`; a clause added to `CLAUSES`; an entry added to `NOT_AVAILABLE_FORMS`; `overrides` taken out of the table.

**Not in this card.** The words on the page. Whether the page really has a field for each 'form': each form's own slice checks that against this table. Conditions that a form cannot show (R-BLD-7), and a single value inside a clause, such as `direction against`, which is in `SETTING_CHOICES`.

*Tried on B1.2 (97033b8c) with the list of B1.5 (7ad6c4ef) in a throwaway copy, on 2027-01-02: the table as above passed the checks against `CLAUSES`, the grammar, the unavailable forms and the choices, and no clause in the 34 `.ppl` files of the library's source was missing from it. The plan with every clause compiled as a preview. The first three planted mistakes each failed a test. A new kind of statement and a removed form each failed the type check.*

**Settled while it was built.**

- A statement that is shown as a whole gives its own answer for every clause name, also for one that it refuses or that nobody knows. So `shownAs('reading at', 'cites')` is not yet `reading`. "As for every clause that its statement refuses" is meant for the statements with `clauses`.
- `choice` and `option` are not in the table, so `shownAs('option')` is 'text'. A page asks for `choice` inside its route, and does not go further into a choice.
- The check against `Ppl.g4` does not see a clause that is written in the rule of its own statement, such as `explains`.
- Nor does it see a new word in an existing clause, such as `ask patient '…'`. Nothing disappears then, because the words stand in the span of a clause. So a form shows the words of a clause that it has no field for.
- Four forms stop the plan, and neither this table nor `SETTING_CHOICES` says so: a quoted strength, a limit as a condition, a name from a shared file, and the header of a part file. A form also takes `NOT_AVAILABLE_YET` from the compiler, which answers only while every part can be read.
