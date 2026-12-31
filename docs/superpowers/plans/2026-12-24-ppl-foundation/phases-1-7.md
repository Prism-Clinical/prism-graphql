# Phases 1–7: slice cards

**Locked** until the owner accepts the trial (P0.8). The coordinator then updates any card the trial report names.

**Updated 2026-12-29** from the trial report, which the owner accepted that day. Sources: the report's Appendix C and Appendix B (E1 to E14), its section 9 (Decision 1 to 4), and the "Cards:" lines of the proposed spec corrections (PSC A1 to D7, in `proposed-spec-corrections.md` on branch `docs/ppl-spec-trial-findings`). Each changed line names its finding in brackets. The cards stay locked until the coordinator unlocks phase 1.

**Open owner decisions.** Where a card says "as the owner decides (open: …)", that choice is not made. Do not pick one. If your slice cannot finish without it, stop and report.

**Rewritten 2026-12-30** (branch `docs/ppl-language-improvements`). P1.4 to P1.8 and P3.1 are rewritten, and P1.8a, P1.8b and P2.7a are new, after the owner's six answers of 2026-12-30. Changed lines are marked [LI]. Two more specs apply: IMPROVE = [`2026-12-30-ppl-language-improvements-design.md`](../../specs/2026-12-30-ppl-language-improvements-design.md) and VOCAB = [`2026-12-27-ppl-clinical-vocabulary-design.md`](../../specs/2026-12-27-ppl-clinical-vocabulary-design.md); SHAPE = [`2026-12-30-ppl-care-plan-shape-design.md`](../../specs/2026-12-30-ppl-care-plan-shape-design.md), as cut down by IMPROVE section 7. The owner approved these designs on 2026-12-30, which ends the hold on P1.4 to P1.8. The rows the README table needs are at the end of this file.

**Time addendum 2026-12-30** (branch `docs/ppl-time-addendum`). Lines marked [TA] in P1.6, P1.7, P1.8b, P2.5, P3.1 and P3.3 come from TIME = [`2026-12-30-ppl-time-addendum-design.md`](../../specs/2026-12-30-ppl-time-addendum-design.md). The owner approved them on 2026-12-30 (TIME section 11). The lines on due dates (`reaches`) may still change after the Epic sandbox check.

**Record storage 2026-12-31** (branch `docs/ppl-record-storage-options`). Lines marked [RS] in P3.1, P3.2, P3.3, P3.10, P3.16, P4.2 and P5.11 come from the owner's decisions of 2026-12-31 on numbers and on unreadable lists and objects. They are written into SPEC R-REC-2, R-CASE-1 and R-EDGE-1, and they close the open points PSC B1, D1 and B4. RSO = [`record-storage-options.md`](../../records/pathway-language/foundation/record-storage-options.md).

**Clinic dates 2026-12-31** (branch `docs/ppl-clinic-dates`). Lines marked [CD] in P3.1, and the new card P3.1a, come from the owner's decision of 2026-12-31 on whose day counts as "today". Each record with a time keeps the UTC time, the clinic's time zone, and the clinic's local date, worked out once when the record is read. Hours and the order of events use UTC. "Today", gestational age and other day counts use the clinic's local date. The screen shows clinic local time. The engine never converts between time zones. A record that has only a date keeps that date. The owner's words: "anything where we aren't using the UTC timestamp we need to convert to the timezone timestamp and then grab the time and date". The same day the owner answered what a vital sign stamped exactly midnight UTC means: "that is not our problem, they should not be storing in UTC if they are just guessing the dates or timestamps, they should be doing the date itself with no timezone". So it is read as a real time, with no special case. And the owner said yes to this question: "if a plan needs a date the chart doesn't have, may the provider supply it, with the original record still visible?" That is card P6.7d, with open points 5 and 6 after P3.1a.

**Updated 2026-12-30 for card P6.7a** (branch `docs/ppl-disagreement-handling`). The owner approved the design for records that disagree that day, with its six decisions. DIS = [`disagreement-handling.md`](../../records/pathway-language/foundation/disagreement-handling.md). It changes P1.4, P1.6, P1.7, P1.8b, P2.5, P4.2, P6.1 to P6.3, P6.7, P6.8 and P6.16, and adds P6.7b and P6.7c. Each change is a line of its own, marked [DH], so that it can be combined with other changes to the same card.


**Added 2026-12-30: sources on nodes** (branch `docs/ppl-node-sources`). The owner approved `rationale` and `cites` on the nodes of a care plan, written before the opening brace (SHAPE R-SHAPE-5a). Lines marked [NS] in P1.8a, P2.7a, P6.2 and P6.15 come from it. The [NS] line in P1.8b only adds tests that keep the two uses of the word `step` apart.

**Strictness rules 2026-12-31** (branch `docs/ppl-strictness-rules`). Lines marked [SR] come from four rules that the owner approved that day, after the phase 1 review: SPEC R-LANG-6, R-LANG-7, R-LANG-16 and R-LANG-17, with R-CASE-12, and VOCAB R-TIME-5 and R-EVT-1. The earlier phase 1 cards were already built, so their part is one new card, P1.10. Where an older line in a phase 1 card differs, P1.10 wins.

**`NOT_AVAILABLE_YET` [LI].** The spec says "not available yet" without a code. This is that code (IMPROVE section 10). The parser reads a new form into the tree. The compiler refuses it with this code, at the form, until the slice that gives it effect. A form is never accepted and ignored.

Each card follows the same steps: write the listed tests, see them fail, build, see them pass, run the full suite and typecheck, commit, push, stop. Needs and review marks are in the [README table](README.md#slices-and-status). New test files go in `src/__tests__/`, under a folder matching the source.

---

## Phase 1: parser

**P1.1 Grammar in the library** · Spec 6.4
- Files: create `src/text/grammar/Ppl.g4`, `src/text/grammar/NOTICE.md`, `src/text/grammar/generated/`, `src/text/span.ts`, `src/text/diagnostic.ts`; modify `package.json` and its lock file, `.github/workflows/ppl-ci.yml`.
- Build: the trial grammar with the trial's corrections. Start from its 55 rules: 31 from CQL, 10 of them cut down, and 24 ours (trial report section 7). Copy the trial's `.ppl` examples and the spec example into `src/__tests__/programs/` as test data. `antlr4ng` becomes a dependency and `antlr-ng` a development dependency. Add script `gen:grammar`. Never edit generated files by hand. CI regenerates them and fails if they differ. `NOTICE.md` records the CQL source, tag, commit, licence, and which rules were copied, changed or added. It also carries the full Apache 2.0 licence text, because `cql.g4` is reported to have no notice of its own; keep any notice the file does carry [PSC A6].
- Tests: the spec 5.1 example parses with no errors; regenerating changes no file; `NOTICE.md` contains the licence text and accounts for every rule that differs from the trial's 55 [PSC A6].

**P1.2 Source checks** · R-LANG-7
- Files: create `src/text/source.ts`.
- Produces: `checkSource(sourceText: string, fileName: string): readonly PplDiagnostic[]`, run before parsing. Any error stops the parse. It runs on case files exactly as on programs: same limits, same rejected characters (R-CASE-12). P3.3 calls it [PSC D6].
- Codes: `SOURCE_TOO_LARGE` (over 131,072 UTF-8 bytes), `SOURCE_ENCODING` (lone surrogate), `HIDDEN_CHARACTER` (control and direction-changing characters outside tab and line ends), `NESTING_TOO_DEEP` (more than 64). Depth counts open parentheses and braces plus unbroken runs of `not`, outside strings and comments, in one pass without recursion.
- Tests: 131,072 bytes passes and 131,073 fails; depth 64 passes and 65 fails, for both `(` and `not`; 40,000 `not`s give one error and no crash; U+202E is rejected at its exact position; a file with Windows line endings, and one with a byte-order mark, give the same positions as the plain file; a file named `x.pplcase` gets the same four errors as `x.ppl` [PSC D6].

**P1.3 Syntax errors** · R-FIX-8, T5
- Files: create `src/text/parse.ts` (errors only; `tree` is `null` in this slice).
- Build: `SYNTAX_ERROR` diagnostics with a plain message such as "expected a condition after ':'", not the generator's token list. After an error, continue at the next word that starts a statement. When a statement ends too early, place the error at the end of that statement, not on the next line [PSC A14]. A string or quoted name may not contain a raw line break: a line that ends inside one gives one error at the opening quote, which says to write `\n`, and reading continues on the next line (R-LANG-15) [PSC A15]. An unquoted name beginning `after`, `before`, `less` or `more` directly after `or` is a syntax error, because the trial grammar keeps CQL's two-word tokens; the message says to quote the name [PSC D5; the spec wording waits for P2.11's answer, E10].
- Tests: T5 (three errors in three statements give three diagnostics, each on its own line); a missing `)` gives one diagnostic, not one for every later statement; an empty file gives one diagnostic. `define "A": "B" and` followed by a correct `define` gives one diagnostic, at the end of the first statement, and none for the second [PSC A14]. A missing closing quote gives one error at the opening quote, and an `excluded when` clause three lines later is still read [PSC A15]. `"a" or after1` gives one error that says to quote the name [PSC D5].

**P1.4 Tree: library, codes, citations** · R-LANG-1, R-LANG-4, R-LANG-5, R-LANG-13, IMPROVE R-VIEW-2
- Files: create `src/text/tree.ts` (node types), `src/text/build-tree.ts`; modify `src/text/parse.ts`.
- Produces: `buildTree(ctx: ProgramContext, file: string): { tree: ProgramNode; diagnostics: readonly PplDiagnostic[] }`. From here on `parseProgram` returns a tree. Statement kinds not built yet are left out of it until P1.8b [LI].
- Build: nodes for `ppl`, `library`, `nonclinical`, `rationale`, `codesystem`, `valueset`, `expansion`, `citation`, and `covers '<file>' lines A to B` with its optional `not a rule lines A to B '<reason>'` entries [LI]. Every node has a `span`. Codes `REPEATED_CLAUSE` (with `related`), `MISSING_CLAUSE` and `UNSUPPORTED_LANGUAGE_VERSION`.
- Build: one exported list gives every clause one of three states: required, optional, or "depends on policy version". The optional ones are exactly the list in R-LANG-5. `settles` is the only clause in the third state: an error under version `'0'` and required under version `'1'`, checked in P2.5 and P6.4, never by the parser. Every other clause is required, including `version` on `library`. P1.7 to P1.8b use the same list [PSC A2]. The list also says whether a clause may repeat: `quote line`, and inside a node `stop when` and `recommend`. Everything else may not [LI]. `nonclinical` and the library's `rationale` come directly after the `library` line, in that order; any other `rationale` or `cites` belongs to the declaration it directly follows [PSC A10]. An empty expansion is written `codes none`; `codes { }` is an error that suggests it [PSC A11]. Line numbers are whole numbers of 1 or more, `lines A to B` needs A ≤ B, and `cites` on a citation is an error (R-LANG-14) [PSC A13]. The tree keeps a `codesystem` version; P2.6 refuses it [PSC A18, D4]. An escape CQL does not define, such as `'\q'`, is an error at the escape [PSC A26].
- Build [DH]: the one list holds a clause's state for each statement kind, because one clause can differ by kind. `use` is optional on `evidence` (DIS R-DIS-1) and required on `reading` and `event` (VOCAB R-READ-1, R-EVT-1). To the parser, `use` on `evidence` is a plain optional clause; that it is an error under policy version `'0'` is checked in P2.5, never by the parser, so `settles` stays the only clause in the third state. The list has no entry for a clause without its statement kind.
- Tests [DH]: the list gives `use` as optional for `evidence` and as required for `reading` and for `event`; every entry names a statement kind.
- Tests: exact node values and spans for the spec example; two `sha256` clauses give `REPEATED_CLAUSE` naming both lines; `ppl 3` gives `UNSUPPORTED_LANGUAGE_VERSION` and no other diagnostic, however bad the rest of the file is [PSC A13]; escapes inside strings match CQL's rules; an escape giving a lone surrogate, such as `'\uD800'`, is an error at the escape, and so is `'\q'` [PSC A26]. `library X` without `version` gives `MISSING_CLAUSE`, and `codesystem` without `version` gives none [PSC A2]. `nonclinical` after a declaration is an error, and a `rationale` after a `valueset` belongs to that value set [PSC A10]. `codes none` gives an empty expansion and `codes { }` an error naming `codes none` [PSC A11]. `lines 1.5 to 2`, `lines 0 to 2`, `lines 5 to 2` and `cites` on a citation are each an error at that clause [PSC A13]. A quoted name with a raw line break is an error at its opening quote [PSC A15]. `covers` gives its exact node; a line range that runs backwards, and a `not a rule` with no reason, are errors [LI].

**P1.5 Tree: conditions** · R-CQL-1, R-UND-4, VOCAB 5.4
- Files: create `src/text/conditions.ts`.
- Produces: `buildCondition(ctx: ExpressionContext, file: string): ConditionNode`.
- Build: nodes `literal`, `reference`, `evidenceValue`, `and`, `or`, `not`, `undecided`. A chain of the same operator becomes one node with many parts, built with a loop. Parentheses keep a nested node.
- Build: one more node, `limit` [LI]: a name, `quantity` or `elapsed`, an operator (`<`, `<=`, `>`, `>=` or `in`), and a quantity or an interval of two. A quantity keeps its value as exact decimal text and its unit as written; nothing is converted here. A `define` that holds a limit holds one limit and nothing else (R-LIM-2), otherwise `LIMIT_NOT_ALONE`. An interval whose low end is above its high end in the same unit, or whose ends have different kinds of unit, is an error at the interval (R-LIM-4).
- Tests: `"R".quantity >= 38 weeks`, `"E".elapsed < 18 hours` and each interval bracket form give exact nodes; `38 weeks` and `38.0 weeks` keep their own text [LI]. A limit inside `and`, two limits in one `define`, and a limit in `indicated when` each give `LIMIT_NOT_ALONE` [LI]. `Interval[42 weeks, 38 weeks]` and `Interval[5 days, 100 'mg']` are errors [LI].
- Tests: exact nodes and spans for each kind; `not A and B` is `(not A) and B`; `A or B and C` is `A or (B and C)`; a comment containing `@undecided` has no effect; `"a" or "after1"` gives an `or` node with two references, and `"a" or after1` gives no tree for that statement [PSC D5].

**P1.6 Other CQL rejected by name** · R-CQL-2, R-LANG-12, spec 6.2, 6.3, T3
- Files: create `src/text/cql-ledger.ts`; modify `src/text/grammar/Ppl.g4` and its generated output.
- Build: one table of feature, decision and reason, matching the spec's 6.2. The grammar recognizes each rejected form only so the error can name it. Codes: `CQL_NOT_SUPPORTED`, `CQL_RESERVED`. CQL's `concept` and `code` definitions are in the "leave out" row; `concept` as a clause inside `evidence` is still accepted (R-LANG-1) [PSC A7]. The reserved CQL words are the keywords of the pinned grammar and no other list (R-LANG-12) [E9]. `=` is adopted only between a record's choice field and a listed value, so `"A".value = true` is rejected, although official CQL accepts it [E9].
- Build: the table follows VOCAB section 9 for quantities, intervals and comparisons, which are now adopted, but only inside a limit [LI]. Still `CQL_RESERVED`: `+`, `-`, `*`, `/`, `difference in … between`, `Count(…)`, `=` and `between` on quantities, ratios, and a date literal in a program. `CQL_NOT_SUPPORTED`: `months` and `years`, `Today()`, `Now()`, a bare number compared with a quantity, and every way of testing for unknown. The message for the last one names `known` [LI].
- Tests: T3, one per row of 6.2 and of VOCAB section 9 [LI]. A quantity outside a limit, such as `define "A": 5 days`, is `CQL_RESERVED` [LI]; `define implies: true` is rejected and `define "implies": true` is accepted; the spec example still parses. A statement that starts with `concept` or `code` gives `CQL_NOT_SUPPORTED` at that word [PSC A7]. `define "B": "A".value = true` gives `CQL_NOT_SUPPORTED` at the `=` [E9]. A script confirms that every keyword in the pinned grammar's keyword rule is rejected as an unquoted name [E9; PSC D5 for the two-word tokens]. The same script confirms that no new PPL statement word is one of those keywords: `reading`, `event`, `known`, `only`, `covers`, `root`, `step`, `stop`, `choice`, `option`, `group`, `recommend`, `sequence`. If one is, stop and report; the word changes, not the design [LI].
- Build [DH]: add to the same script's list the words of DIS section 6 and R-DIS-1: `use`, `agreed`, `latest`, `first`, `follows`, `established`, `refuted`, `indeterminate`. Checked against the pinned grammar on 2026-12-30: none is a keyword (DIS section 11).
- Build [TA]: add `reaches`, `earlier` and `counts` to the same list. `at`, `on` and `missing` were free in official CQL as well. `from`, `not`, `within` and `after` are CQL keywords; PPL uses them only inside a clause (R-LANG-1), so they are not on the list (TIME section 13).

**P1.7 Tree: evidence and questions** · spec 5.1, R-LANG-6, VOCAB R-TIME-5
- Files: create `src/text/evidence.ts`.
- Produces: `buildEvidence(ctx: EvidenceContext, file: string): EvidenceNode`.
- Build: nodes for every `evidence` clause, `ask`, `settles`, and `evidence "X": undecided "Y"`. Only `=` between a record's choice field and one listed value is accepted in `established when` and `refuted when`. Required and optional clauses follow the one list from P1.4 (R-LANG-5). `settles` is read into the tree whenever it is written; whether it is allowed depends on the policy version and is checked in P2.5 and P6.4 [PSC A2]. Undecided evidence takes no `ask` (spec 5.3) [PSC D3]. The commas in `admit` are unchanged [PSC A12: no change proposed]. `current within <quantity>` is an optional clause, in `days` or `weeks`, and in `hours` (TIME decision 2) [TA]. The builders for the clauses that select records (`policy` to `admit`, `ask`, `settles`, `current within`) are separate functions, because P1.8b uses them for `reading` and `event` [LI].
- Build [TA]: `admit episode` takes `same` or `any`. `any` is in VOCAB 8.1, row 10, and was left out of this card by mistake. It also takes `earlier` (TIME decision 3). `any` and `earlier` with `encounter same` are an error (R-HIST-6). Two optional clauses, with shared builders: `counts from <quantity> after "Event"`, at most once, and `not within <quantity> after "Event"`, once for each event; each may end in `counts when missing` (TIME decision 4, R-EARLY-1, R-EARLY-4). Add `counts from` and `not within` to the P1.4 list as optional clauses of `evidence` and `reading`, with `not within` marked as one that may repeat; P1.4's own text does not change. An `evidence` keeps the clauses in any written order (R-LANG-11).
- Tests: the spec example's two evidence blocks give exact nodes; `admit encounter any` is accepted; each missing required clause gives `MISSING_CLAUSE`; each repeated clause gives `REPEATED_CLAUSE`; a misspelled choice value is an error at that value; leaving out `ask` gives no error [PSC A2]; `settles` is in the "depends on policy version" state, so the parser gives no `MISSING_CLAUSE` for an `ask` without it and no error for one with it [PSC A2]; `evidence "X": undecided "Y"` followed by `ask` is an error which says a question needs a written evidence rule [PSC D3]. `current within 5 weeks` gives its exact node, and leaving it out gives none [LI]. `current within 72 hours` gives its exact node, with its unit kept as written, and `current within 5 months` is an error [TA; this replaces the test that made hours an error]. `admit episode any, encounter any` and `admit episode earlier, encounter any` give their nodes; each with `encounter same` is an error [TA]. `counts from` and `not within` give exact nodes, with and without `counts when missing`; `counts from` twice, or `not within` twice for one event, gives `REPEATED_CLAUSE`; two `not within` for different events are accepted; `counts from 5 days after "E" counts when missing` followed by `not within …` gives two clauses and no error [TA]. An `evidence` with `use latest only when established follows indeterminate` parses with `counts from …`, with `not within …` and with `established when …` directly after the list, and with each of them directly before `use`; `counts follows established` is an error at `counts` [TA, DH].
- Files [DH]: also modify `src/text/grammar/Ppl.g4` and its generated output. The grammar has no `use` clause on `evidence` yet.
- Build [DH]: the optional `use` clause on `evidence` (DIS R-DIS-1, R-DIS-8): `use agreed`, `use latest`, `use first`, and `use latest only when <class> follows <class>, …`, where a class is `established`, `refuted` or `indeterminate`. The node holds the word and, for the limited form, the list of pairs, each as the later class and the earlier class, with spans. Without `only when` the list is absent, not empty. The builder for `use` is one of the separate functions for clauses that select records, because P1.8b uses it for `reading` and `event`. The parser reads the clause into the tree and gives it no meaning; P2.5 refuses it under policy version `'0'`.
- Tests [DH]: each of `use agreed`, `use latest` and `use first` gives its exact node; leaving `use` out of an `evidence` gives no error; two `use` clauses give `REPEATED_CLAUSE`; `use newest` is an error at the word; `only when` after `agreed` or after `first` is an error; `established follows established` is an error at the pair, and so is a pair listed twice; each of the six valid pairs gives its node; `only when` with no pair is an error. An `evidence` that ends in `use latest`, directly followed by an `only one "N": …` statement, gives both nodes and no error, because `only` begins both `only when` and `only one`.

**P1.8 Tree: rules, findings, recommendations, undecided** · spec 5.3, 5.4, R-LANG-8, R-LANG-11, R-UND-1, R-UND-5, R-UND-7, R-UND-9, IMPROVE sections 3 and 4
- Files: create `src/text/rules.ts`; modify `src/text/build-tree.ts`.
- Produces: one builder per statement kind, such as `buildRecommendation(ctx, file): RecommendationNode`.
- Build: nodes for `applicability`, `define`, `finding`, `recommendation` and `undecided` with its five types. `requires none` differs from a missing `requires`. Required and optional clauses follow the one list from P1.4: on a finding, `heading`, `urgency` and `cites` are optional and `label` is required [PSC A2].
- Build, on a recommendation [LI]: `direction for` or `direction against`, required; `strength '<words>'` or `strength none`, required; `overrides "A", "B"`, optional; `review clinician` or `review clinician with patient`; `safety none`, read into the tree here and checked against the direction in P2.6. Exactly one of `indicated when` and `indicated by routes`; both or neither is an error.
- Before starting [LI]: the example in spec 5.1 now has `direction for` and `strength none`. Add the same two lines to the copies in `src/__tests__/programs/`. Without them those programs give `MISSING_CLAUSE`.
- Tests [LI]: each value of the new clauses gives its node; `direction maybe` and an empty `strength ''` are errors; `overrides` with one name twice is an error; a recommendation with both forms of indication, and one with neither, are errors.
- Tests: the whole spec example gives a full tree; a finding without `label` is an error; leaving out `excluded when` is an error that suggests `excluded when none`; every undecided type parses in its position. One `MISSING_CLAUSE` test for each required clause and one "no error" test for each optional clause, generated from the P1.4 list, so the tests and the list cannot differ; a clause in the "depends on policy version" state gets neither [PSC A2].

**P1.8a Tree: routes** (new) [LI] · SHAPE 6, 7.1, 7.2, 7.5; IMPROVE section 7
- Files: create `src/text/routes.ts`; modify the grammar and its generated output, `src/text/build-tree.ts`.
- Produces: `buildRoot(ctx, file): RootNode`. One node type for `root`, `step`, `option`, `choice` and `group`, each holding its children.
- Build: `root "N" when <condition> { … }`, `step`, `stop when`, `recommend "R"`, `choice "N" one of { option … }`, `group "Label" { … }`, and `sequence "N": "Event Q" after "Event P"` (or `before`). Order inside a node is kept only for messages (R-SHAPE-4).
- Not built: `restate`, `all of`, `any of` and `again when`. Each gives `NOT_AVAILABLE_YET` at the word, so an author who knows the longer design is told, not confused.
- Tests: the routes program in the [hand trial](../../records/pathway-language/foundation/language-improvements-trial-2026-12-30.md) gives a full tree with exact spans; two `recommend` lines for one recommendation in one node give `REPEATED_CLAUSE`; `when` missing on a root, step or option is an error; a `choice` with one option gives `CHOICE_TOO_FEW_OPTIONS`; a `step` at the top level and a `root` inside a node are errors that say where each belongs; braces 64 deep pass and 65 give `NESTING_TOO_DEEP`; each of the four unbuilt forms gives its code; an error inside one root leaves the next root read.
- Build [NS]: optional `rationale` and `cites` on `root`, `step`, `option`, `choice` and `group`, a group of roots included, before the opening brace (R-SHAPE-5a). The node type holds them as a declaration does, with spans. Add them to the P1.4 list as optional clauses of each of the five.
- Tests [NS]: each clause alone, and both in either order, on each of the five kinds give exact nodes; a second `rationale` or `cites` on one node gives `REPEATED_CLAUSE` naming both lines; the example of R-SHAPE-5a gives the step's `cites` to the step and the stop's to the stop; `cites` before `when`, `cites` as the first thing inside the braces, and `cites` after a `recommend` line are each one error; an unclosed node with a `cites` still leaves the next root read.

**P1.8b Tree: readings, events, known, only one** (new) [LI] · VOCAB 5.2, 5.3, 6.2; IMPROVE 5, 8.1
- Files: create `src/text/measures.ts`; modify the grammar and its generated output, `src/text/build-tree.ts`.
- Produces: `buildReading`, `buildEvent`, `buildKnown`, `buildOnlyOne`. After this slice every statement kind is in the tree.
- Build: `reading` with the selecting clauses of P1.7, `unit … step …`, `use agreed|latest|first`, optional `value <field>`, `advances daily while "Name"`, `current within`. `event` with the same selecting clauses, `dated by <field>`, `use …`, `elapsed days|hours`. `known "N": "Fact" false when …` with one or more of `missing`, `inadmissible`, `indeterminate`. `only one "N": "A", "B"…` with two names or more. `established when` or `refuted when` in a reading or event is an error.
- Build [TA]: on `reading`, `reaches <quantity> on <field> while "Name"` (TIME decision 1, R-DUE-1), and the short form `reading "N": "Reading" at "Event"` (TIME decision 5, R-AT-1). `reaches` with `advances daily`, or with `value`, is an error. `counts from` and `not within` are accepted on a `reading` and are an error on an `event`. `admit episode earlier` is an error on a `reading` and an `event` (R-HIST-7). Add `reaches` to the P1.4 list as an optional clause of `reading`. The short form is a statement form of its own in the list, with no clauses, so it never gives `MISSING_CLAUSE` for `unit` or `use`. That `reaches` needs `unit days` is not checked here; the readings slice checks it.
- Not built: `allergy`, and every action kind except `education` (SHAPE 5.1). Each gives `NOT_AVAILABLE_YET`, which replaces SHAPE's `ACTION_KIND_NOT_AVAILABLE`.
- Tests: the examples of VOCAB 5.1 and 6.2 and of IMPROVE 5 and 8.1 give exact nodes; leaving out `use`, `unit`, `dated by` or `elapsed` gives `MISSING_CLAUSE`; `advances daily` without `while` is an error; `false when conflicting` and `false when invalid` are each an error which says the provider must settle it or the record must be corrected; `only one` with one name is an error. The examples of TIME 5.2 and 6 give exact nodes; `reaches` without `while` is an error; the short form followed by any clause is an error; `admit episode earlier` on a `reading` and on an `event` is an error at `earlier`, and `episode any` is accepted on both. `reaches` with `advances daily`, and with `value`, are errors, and a repeated `reaches` gives `REPEATED_CLAUSE`. `counts from` and `not within` give exact nodes on a `reading` and are errors on an `event`. The short form gives no `MISSING_CLAUSE` [TA].
- Build [DH]: `use` on `reading` and `event` is built by P1.7's `use` builder and stays required. `only when` on a `reading` or an `event` is an error which says that classes exist only for `evidence` (DIS R-DIS-8).
- Tests [DH]: `use latest only when established follows indeterminate` on a `reading`, and on an `event`, is an error at `only`; a `reading` that ends in `use latest`, directly followed by an `only one` statement, gives both nodes and no error.
- Tests for `step` [NS]: the word begins a route's step only before a name, so on a reading `unit days step 1 day` and `unit 'mm[Hg]' step 1` give exact nodes, on one line and with `step` on a new line. A reading directly followed by a `root` that holds steps gives both, with no error. `unit days` with no `step` part, followed by a `root`, gives one error at the reading, and the root is still read.

**P1.9 Robustness** · T6, review focus 1
- Files: create `src/__tests__/text/robustness.test.ts`; fix only what it finds.
- Tests: every prefix of the spec example and of the routes program from P1.8a [LI], 2,000 random edits of it and 2,000 random strings (fixed seed) never throw or hang; the random strings include ones that end at a line break inside a string or quoted name, and each of those gives exactly one error for that string [PSC A15]; a chain of 5,000 `and` terms gives one node with 5,000 parts.

**P1.10 Strictness rules** (new) [SR] · R-LANG-6, R-LANG-7, R-LANG-11, R-LANG-16, R-LANG-17, VOCAB R-TIME-5, R-EVT-1, T4, T18, V22
- Files: modify `src/text/source.ts`, `src/text/text.ts`, `src/text/evidence.ts`, `src/text/measures.ts` and the other builders that read a list; add tests beside theirs.
- Build, invisible characters: `HIDDEN_CHARACTER` covers every kind that R-LANG-7 refuses, tested by Unicode category and property, not by a list. A tab inside a name or text is refused; a tab between words is not. The escaped form of any of them in a name gives `HIDDEN_CHARACTER` at the escape; in text it is accepted. The raw check stays in `checkSource`, so case files get it too.
- Build, `admit`: each of `episode`, `encounter` and `kind` that is not written gives a `MISSING_CLAUSE` that names the part, on every statement with `admit`.
- Build, nothing empty: one shared check for every name and every text, used wherever the tree is built. It gives `SYNTAX_ERROR` at the name or text. P3.3 needs to leave chart text out of it.
- Build, nothing listed twice: one shared check for every list of R-LANG-17, on values after escapes are read. It gives `SYNTAX_ERROR` at the second one, with `related` at the first. It replaces the separate checks for `overrides`, `false when` and `only when`. In `requires` and `excluded when` only plain names are compared. An item of an expansion is its code-system name and its code together.
- Build, events: `current within` on an `event` gives `SYNTAX_ERROR` at the clause, with a message that names `.elapsed`.
- Not here: a repeat that shows only after names are looked up (P2.2, P2.6), and the empty text of a case file (P3.3).
- Tests, invisible characters: each of these in a name, in text and in a comment is refused at its exact place: U+0007, U+200B, U+202E, U+00AD, U+00A0, U+2003, U+3000, U+2028, U+3164, U+034F, U+E0001 and U+2800. `"A\u00A0B"`, `"A\u200BB"` and `"A\nB"` are refused, and the same three in single quotes are accepted. A byte-order mark is accepted first and refused anywhere else. A tab before a word is accepted. An accented letter, as one character or with a combining mark, is accepted in both.
- Tests, `admit`: leaving out each part gives one `MISSING_CLAUSE`, on `evidence`, `reading` and `event`; `admit kind none` alone gives two; `admit episode any, kind …` gives one, for the encounter. P1.7's test that `admit encounter any` is accepted becomes `admit episode same, encounter any, kind …`.
- Tests, nothing empty: `define "": …`, `define " ": …`, `library ""`, an empty `ask` question, `rationale`, `label`, `unit ''` and `not a rule` reason are errors, and so is a text that holds only `\u00A0`; `'0'` is accepted.
- Tests, nothing listed twice: each list of R-LANG-17 with a repeat gives one error at the second item, and with two different items gives none; `"A"` and `"\u0041"` are the same; `"A"` and `"a"` are different; `"A" and "A"` is accepted.
- Tests, names: `library "a.b".c version '1'` and `library "a.b.c" version '1'` both give the name `a.b.c`.
- Tests: every program in `src/__tests__/programs/` still parses with no error. If one has to change, the report lists the change.

---

## Phase 2: compiler

**P2.1 Registry in its own file**
- Files: create `src/compile/registry.ts`; modify `src/compile/compile.ts:93-105`.
- Build: move `produced`, `register`, `compiledKind` and `detach`. `compile.ts` re-exports them. No behavior change.
- Tests: the existing suite is unchanged and passes.

**P2.2 Names and references** · R-DL-1, T4, review focus 3
- Files: create `src/text/names.ts`.
- Produces: `resolveNames(tree: ProgramNode): { readonly names: NameTable; readonly diagnostics: readonly PplDiagnostic[] }`. All declarations share one namespace.
- Codes: `DUPLICATE_NAME` (with `related`), `UNDEFINED_REFERENCE`, `TYPE_MISMATCH`.
- Tests: the same name on a `define` and an `evidence` gives `DUPLICATE_NAME` naming both lines; evidence without `.value` in a condition gives `TYPE_MISMATCH` that suggests `.value`; a citation, value set or recommendation used as a condition gives `TYPE_MISMATCH`; `"X".other` gives `TYPE_MISMATCH` which says only `.value` may follow a name (R-LANG-14) [PSC A13; the code was confirmed by the owner on 2026-12-29, spec section 14, row 13]; composed and decomposed forms of "é" are different names; `"A "` does not match `"A"`.
- Build and test [SR]: a list whose items are written differently but name one thing once names are looked up is an error at the second one (R-LANG-17). Codes in an expansion are checked in P2.6.

**P2.3 Engine evaluates `or` and `not`** · R-DL-5, spec section 7
- Files: modify `src/compile/types.ts` (`Expr`), `src/execute/execute.ts`, `src/execute/types.ts` (`TraceStep.form`).
- Build: add `{ form: 'any', args, location }` and `{ form: 'not', arg, location }`. Reuse `kleeneAny` from `src/recommendation.ts`. `any`: true if any part is true, supported by the true parts; else unknown with the union of causes; else false. `not` swaps true and false, and keeps support and causes. An undecided part still marks the whole result, as today. The JSON compiler still rejects both forms.
- Tests: all nine `any` combinations and three `not` cases, with exact causes and support; every part appears in the trace even when one decides; existing results are unchanged.

**P2.4 Conditions compiled** · R-CQL-3, R-LANG-10
- Files: create `src/text/lower-conditions.ts`.
- Produces: `lowerCondition(node: ConditionNode, names: NameTable): Expr`.
- Build: `true` becomes an empty `all`; `false` becomes `not` of an empty `all`; one `and` chain becomes one `all`. `location` is `file:line:column`.
- Tests: exact `Expr` for each node kind; `a and (b and c)` stays nested and `a and b and c` does not; `.value` in a finding gives an error that says to add a `define`.

**P2.5 Evidence compiled** · spec 5.1
- Files: create `src/text/lower-evidence.ts`; modify `src/compile/types.ts`.
- Produces: `lowerEvidence(node: EvidenceNode, names: NameTable): QueryContract`.
- Build: `id` and `version` join as `id@version` to match today's identifiers. Replace the `JsonValue` members `admissible.episode`, `admissible.encounter` and `source` with typed members. Keep one adapter for the stages that still read the old shape and mark it `TEMPORARY P5.8`. Policy version `'1'` and `settles` give "not available yet". The spec gives "not available yet" no code name. The code is `NOT_AVAILABLE_YET` [LI]. The compiler writes the fields that have one fixed value and no text form: `subject`, `output`, `answerType`, `ppl.capabilityProfileVersion` (`ppl-core-v0`) and `contract.obligations` (the one `disjoint` pair) (R-LANG-9) [PSC A22]. An ID written with a separate `version` must not contain `@`; with no version the ID is used as written [PSC A25]. A `rationale` on evidence is not part of its contract identity [PSC A19].
- Tests: for the trial's schematic, GERD and UTI text programs, `experimentalNeedIdentity` gives the same `contractDigest` as the JSON version; `admit episode same, encounter any`, with the same kinds, matches the episode-only program's digest [SR: all three parts are always written]; the same value in `established when` and `refuted when` gives `EXCLUSIVE_BRANCH_OVERLAP`; `records 'a@1' version '0.1'` is an error at the ID [PSC A25]; adding or changing a `rationale` leaves `contractDigest` equal [PSC A19]; the compiled contract's `obligations` and `capabilityProfileVersion` equal the JSON version's [PSC A22].
- Build and test [DH]: any `use` on `evidence` is refused under policy version `'0'`, in the same place and way as `settles` (DIS R-DIS-5).
- Build and test [TA]: `current within`, `admit episode any`, `admit episode earlier`, `counts from` and `not within` on `evidence` give `NOT_AVAILABLE_YET` at the clause, until the slice that gives each its effect.

**P2.6 Codes, citations, findings, recommendations** · R-LANG-8, R-LANG-9
- Files: create `src/text/lower-declarations.ts`.
- Build: the `CompiledDeclaration`, `CompiledReference` and value-set forms the engine already takes. Recommendations bind applicability automatically; findings do not. `codesystem … version` is refused with "not available yet", whether or not anything uses that code system (R-LANG-11) [PSC A18, D4]. The spec gives "not available yet" no code name; P2.5 emits the same message and uses the same code. The code is `NOT_AVAILABLE_YET` [LI]. The `@` rule of P2.5 applies to `valueset` IDs too [PSC A25]. A `rationale` on a code system, value set, expansion, citation or undecided item changes no identity [PSC A19].
- Tests: `declarations`, `references` and `valueSets` equal the JSON compiler's for the R6 GERD program, ignoring `location`; a code from an undeclared code system is an error; a finding that does not name applicability gets no such dependency; a versioned `codesystem` that nothing uses is still refused [PSC D4]; `valueset "V": 'a@1' version '0'` is an error [PSC A25]; a `rationale` on each of the five kinds leaves every digest equal [PSC A19].
- Build and test [SR]: with two code-system names for one ID, one code written through each of them in one expansion is an error at the second (R-LANG-17).
- Build [LI]: `direction for`, `strength none` and `review clinician` compile to exactly today's recommendation, so no result and no digest changes. Every other new form is refused with `NOT_AVAILABLE_YET` at its place: `direction against`, quoted strength, `clinician with patient`, `safety none`, `reading`, `event`, a limit, `known`, `only one`, `covers`, `current within`, `sequence`, `one of`. Routes and `overrides` are refused until P2.7a. P2.4 does the same for limits, and P2.5 for `current within`.
- Tests [LI]: one refusal test for each form, made from one list of forms, so that a later slice must remove its form from the list to make it work.

**P2.7 Undecided items and preview** · R-UND-1, R-UND-2, R-UND-3, R-UND-5, R-UND-6, R-UND-8
- Files: create `src/text/undecided.ts`.
- Build: normal compilation reports each item as `UNDECIDED_ITEM`; preview gives today's `holes` and `markers`. An undecided item nobody uses is still reported, and still blocks publication.
- Tests: `markers`, `holes` and `publication: 'Blocked'` equal the JSON result for `source-preview` and the UTI draft; each of the five types works in its position and gives `TYPE_MISMATCH` elsewhere; no marker ever produces a patient question; an item inside a larger condition, as a whole `define`, and used in two places each work and are reported once. These last three are new abilities, so no JSON result exists to compare.

**P2.7a Routes and overrides lowered** (new) [LI] · SHAPE 8.1, R-SHAPE-18, 27 to 30; IMPROVE R-OVR-1 to 3, 5
- Needs P2.3 and P2.7. Gets its own reviewer.
- Files: create `src/text/lower-routes.ts`.
- Build: each node becomes one compiler-made rule; `indicated by routes` becomes the `or` of its routes; each `overrides` adds one exclusion to the overridden recommendation, "the overriding one stands", worked out from that one's own written conditions only. Every made rule keeps the author's node, clause and span. Codes: `ROUTE_REACHES_NOTHING`, `RECOMMENDATION_NOT_REACHED`, `RECOMMENDATION_FLAT_AND_ROUTED`, `MERGE_NOT_AT_RECOMMENDATION`, `DUPLICATE_ACTION`, `SIMILAR_ACTION`, `OVERRIDE_LOOP`.
- Not here: `one of`, which needs a provider's choice, and the checks that try combinations (P6.12 to P6.14).
- Tests: SHAPE TS1 to TS5, TS10, TS11 and TS12, without the parts about `restate` and `one of`. For overrides: each row of the table in R-OVR-2; a chain of three proposes only the last; a loop lists the chain. For 5,000 random programs, no overridden recommendation is proposed while the overriding one is true or unknown. Undo each rule and confirm its test fails.
- Build and test [NS]: a node's `rationale` and `cites` are kept with its made rule. Adding, changing or removing either leaves every result and every contract digest equal (the first half of SHAPE TS13).

**P2.8 `compileText` complete** · R-DL-2, R-DL-3, R-DL-4, R-LANG-2, R-LANG-3, T7
- Files: create `src/text/compile.ts`; modify `src/index.ts` to export `compileText` and `compileTextPreview`.
- Build: join the parts, derive dependencies, sort them, reject loops as `CYCLIC_EXECUTION_DEPENDENCY` listing the full loop, and register the package. Report all independent errors in one run.
- Tests: the schematic program runs end to end; `A` → `B` → `C` → `A` lists all three names; T7 (300 shuffles of declarations and of records give identical outputs); writing `state 'Approved'` is a syntax error.

**P2.9 Temporary converter and comparison tool** · T1
- Files: create `src/__tests__/support/convert/json-to-ppl.ts` and `src/__tests__/support/convert/compare.ts`. First line of each: `TEMPORARY: deleted in P5.9`.
- Produces: `jsonToPpl(program: object): string` and `compareProgram(json: object, text: string, scenarios: readonly object[]): readonly string[]`, where an empty list means equal.
- Build: compare exactly what the spec's T1 lists, and contract digests. It keeps running the JSON version until P5.9. A field with no text form throws, except the ones R-LANG-9 lists [PSC A22]. A one-item `all` does not throw: it becomes the item itself, and the comparison names that difference [PSC D3]. A converted program gets library version `'0'` unless its history gives a better one, and the comparison names that addition [PSC A17]. It also writes `direction for` and `strength none`, which JSON lacks; the comparison names both additions [LI]. An action whose citations differ from its recommendation's cannot be converted: report it, never drop it [PSC A23]. It also compares the two compiled programs as whole objects, word for word. The only differences allowed are the ones T1 and R-LANG-9 name, and each is written into the comparison by name. The owner required this on 2026-12-27: in the trial, comparing results alone missed 14 planted mistakes in the GERD programs and 10 in the UTI draft, such as a removed question, changed quote wording and a rule pointed at the wrong undecided item, and the whole-object comparison caught every one.
- Tests: the schematic program round-trips with no differences; changing one admitted kind in the text is reported as a difference; an unknown JSON field throws. Changing a question's wording, removing a question, and changing a quote's wording in the text are each reported as a difference, though no scenario result changes. A one-item `all` converts and compares equal [PSC D3]; `nonclinical: false` converts to leaving the word out [PSC A22]; an action with different citations throws with a message naming the recommendation [PSC A23].

**P2.10 Convert the 15 programs and the UTI draft** · T1
- Files: create `try/programs/*.ppl`, `try/gerd/*.ppl`, and `src/__tests__/programs/*.ppl` for the 11 that live under `docs/` and for the UTI draft in `docs/superpowers/records/pathway-language/gap-analysis/uti-treatment/`.
- Build: generate each, then read it and tidy the layout. Leave the JSON files in place. List the library version given to each program: `'0'`, or the better one its history gives, with the reason [PSC A17]. The UTI draft has two one-item `all`s; both must convert [PSC D3].
- Tests: `compareProgram` is empty for all 16, using every scenario that applies and, for UTI, the 16 patients built by `run.js`; the test fails if the number of programs is not 16. Also check, as the repository scripts do for the originals, that every cited hash and quote matches its document and that each finding's label and heading appear in the quoted lines. The test also confirms that none of the 16 has an action whose citations differ from its recommendation's [PSC A23].

**P2.11 Cross-check package** · R-CQL-4, R-GUARD-2, T2
- Files: create `tools/ppl-cross-checks/` at the repository root, starting from the trial's CQL check.
- Build: its own package and lock file. It imports the built library; the library never imports it. It may use JSON internally. It is run at the end of each phase and whenever the grammar, conditions or encoder change. It is not a required CI step, because it depends on a beta tool. Keep one list of known differences from official CQL. Its first entry: CQL accepts a `define` that names evidence without `.value`, and PPL refuses it with `TYPE_MISMATCH` (R-CQL-3) [E8, Decision 2]. Answer the three questions the trial left open, and write the answers in the commit message [E10]: what official CQL does with `'\q'` [PSC A26], with a string that spans lines [PSC A15], and with `"a" or after1` [PSC D5]. Also say whether any copied rule differs between the pinned grammar (CQL 1.5) and 1.5.3. Each answer that differs from PPL is added to the list. The spec wording for PSC D5 waits for this answer.
- Tests: T2 (every combination of `and`, `or`, `not` over true, false and unknown, nested two deep, matches official CQL); every condition in the converted programs that has no `undecided` compiles in official CQL; a `define` naming evidence without `.value` compiles in official CQL and fails in PPL, and the test fails if either side changes [E8].

---

## Phase 3: records and cases

**P3.1 Typed records** · R-REC-1, R-REC-2, R-REC-3, R-REC-4, R-REC-5, VOCAB R-TIME-1, R-TIME-3
- Files: create `src/record/types.ts`, `src/record/build.ts`, `src/record/number.ts` [RS].
- Build: `buildRecord` is the only way to make a record; the engine checks this at run time, as it does for compiled packages. Types: `EvidenceRecord`, `Retraction`, `CoverageStatement`, `AcquisitionFailure`, `RejectedItem`, `EvaluationContext`, `Snapshot`. Each record field in `src/s1/payload.ts` (`REVISION_FIELDS`, `RETRACTION_FIELDS`) is a `Field<T>`, nested ones included. `unrecognized: readonly { name: string; text: string }[]`.
- Build: a malformed `Field` has `kind` (`null`, `number`, `boolean`, `text`, `structure`) and `text`, as R-REC-2 and the README's shared interface now say; the old `reason` member is gone [PSC B3]. A choice outside the record model's closed list is malformed with kind `text`, as today's engine treats it [PSC B5]. An unrecognized field's `text` uses the same normal forms and keeps no kind [PSC B6]. A record needs a readable source, local ID and revision: without them `buildRecord` refuses, and the caller passes a `RejectedItem` (R-REC-5) [PSC B7].
- Build [LI]: every `EvidenceRecord` has one more field, `observed: Field<RecordDate>`, the clinical date. A year or month alone, an impossible date such as 30 February, and a time with neither `Z` nor an offset are malformed `text`. Dates are checked by this code, never by the machine's date parser, which accepts and moves bad ones. The caller must state `observed`, as every field: "no date" is `absent`, never left out.
- Build [CD]: `RecordDate` is `{ date, time }`. `date` is the clinic's local calendar date, `YYYY-MM-DD`. `time` is `null` when the record has only a date, and otherwise `{ utc, zone }`. `utc` is the moment, in the one form `YYYY-MM-DDThh:mm:ss.sssZ`. `zone` is the clinic's time zone by its region name, such as `America/New_York`, never a fixed number of hours. This replaces the time of day with an offset that the card had before.
- Build [CD]: the engine takes `date` as given. It never works it out from `utc` and `zone`, and it holds no time zone rules. `zone` is carried for display and no rule reads it. Later slices count days with `date` alone, and compare moments with `utc` alone.
- Build [CD]: `buildRecord` does one check that needs no time zone rules. Local time is never more than 12 hours behind UTC or 14 hours ahead, so a `date` outside that range of `utc` is a caller's mistake and is refused, with a message that shows both. An empty `zone`, or a `utc` in another form, is refused too. The check cannot see a date that is wrong by less, such as a UTC date passed as the local one. P3.1a guards against that.
- Build [LI]: the value types `Quantity` (exact decimal text and unit text) and `RecordDate` can be used by a later record model for its own fields. No such field is added to `demo-model` here. `EvaluationContext` gains `runDate`, optional until a program needs one. `runDate` is a `RecordDate`, so it can carry the moment that hours need. Its `date` is "today" at the clinic, and the caller supplies it; the engine does not work it out [CD]. The context also gains `episodeStarted`, a full date at the clinic, optional until a program uses `admit episode earlier` (TIME R-HIST-3) [TA].
- Build [LI]: P3.2's bridge has nowhere to put a date, because today's engine has none. It refuses a record whose `observed` is not `absent`, and a context with a `runDate` or an `episodeStarted` [TA], with a message that names P3.10. It never drops one silently. P3.10 then carries `observed` through S1 and includes it in the record's identity when it is not absent, so today's identities do not move.
- Build [RS]: numbers follow R-REC-2 as the owner decided on 2026-12-31. `src/record/number.ts` is the one implementation. It reads number text into a whole number (`bigint`) and a count of decimal places, compares two numbers by giving both the same count, and writes the two normal forms. It never uses the 64-bit number type, and it adds no decimal library. Its work must not grow with the size of an exponent. The caller gives every number as text.
- Build [RS]: `Quantity` is `{ value, places, unit }`. `value` is the normal-form text. `places` is the count of decimal places as sent, 0 to 8, for display only and in no identity. A number past the ceiling (more than 20 digits before the point, or more than 8 after it, in the normal form) cannot be a `Quantity`: `buildRecord` refuses it as present, and the caller states the field as malformed `number`.
- Build [RS]: the caller gives a structure to `buildRecord` as a value of one closed type, `UnreadValue` (null, boolean, text, number text, list, named members). `buildRecord` writes the `text` of R-REC-2 and keeps only that text. `UnreadValue` is used nowhere else (P5.11). More than 32 levels deep is refused, and the error says to pass a rejected item.
- Open [CD]: whether every record in a run must have the run's time zone. See "Open points on clinic dates" after P3.1a. This card stores `zone` and compares it with nothing.
- Tests [CD]: the date 2026-12-27 with `utc` `2026-12-28T01:00:00.000Z` and zone `America/New_York` can be built and gives back exactly those three values; the same record with the date 2026-12-28 can be built too and is a different value, because the engine does not convert; with the date 2026-12-26, or 2026-12-29, it is refused; `2026-12-28T01:00:00Z` and `2026-12-27T20:00:00.000-05:00` as `utc` are refused; an empty `zone` is refused; a date with `time` `null` can be built; a build and a run give the same bytes with the machine's own time zone set to UTC, `America/New_York` and `Asia/Tokyo`.
- Tests [LI]: `2026-12-27` can be built; `2026-12`, `2026-02-30`, `2025-02-29` and a time with neither `Z` nor an offset can be built only as malformed; leaving `observed` unstated is a type error; the bridge refuses a dated record and names it; a record with `observed` absent gives the same digest as today.
- Tests: types compile only with known fields; a built value is deeply frozen; two records that differ only in unrecognized text have the same identity, and two coverage statements that do are different; numbers 1, 1.0 and 1E0 are one value; `null`, absent and a bad string are three; a record made without the builder is rejected; leaving a field unstated is a type error; a malformed field without `kind` is a type error [PSC B3]; `assertion` of `'Maybe'` can be built only as malformed `text`, and `'Indeterminate'` only as present [PSC B5]; a record with a `null` or missing local ID cannot be built, and the error says to pass a rejected item [PSC B7].
- Tests [RS], numbers: `9007199254740993` and `9007199254740992` are two values; `6.99999999999999999` cannot be built as a present quantity, and as malformed `number` its text is `699999999999999999e-17`; `0.1` and `0.1000000000000000055` are different, and the second is past the ceiling; 20 digits before the point with 8 after can be present, and 21 before or 9 after cannot; `7.000000000` is present with value `7` and places 8, because trailing zeros do not count against the ceiling; `1e400` and `1e-400` are malformed `number`, different from each other and from 0, and `1e999999999` is built without writing it out; `7.0` and `7.00` have one identity, with places 1 and 2; `-0.0` is `0`; no test value passes through the 64-bit number type.
- Tests [RS], structures: named members given in either order give the one text `Tuple{a:1,b:2}`; two lists in different order give two texts; an empty one is `Tuple{:}` and an empty list is `{}`; a name with a space is in double quotes; a quote inside a string is escaped; a number inside uses the number forms; 32 levels can be built and 33 is refused.

**P3.1a Epic's dates become record dates** (new) [CD] · R-EDGE-1, R-REC-5, VOCAB R-TIME-3 · Needs P3.1 · Review
- This slice is outside the library. Paths are relative to `apps/epic-api-service`. It delivers a tested function and deploys nothing. No route or running service uses it yet, because no record model for Epic's data exists.
- Files: create `src/services/record-date.ts` and `src/__tests__/record-date.test.ts`.
- Produces: `toRecordDate(text: string | undefined, zone: string): Field<RecordDate>`. `text` is exactly what Epic sent. The function is the only place where a UTC time becomes a clinic date. The run's "today" uses the same function, if the owner agrees (open point 1 below).
- Build: a time with `Z` or an offset becomes `utc` in P3.1's form, then the clinic's date in `zone`, and keeps all three. A full date with no time keeps its date, with `time` `null`, and is never converted. No text gives `absent`. A year or month alone, an impossible date, a time with neither `Z` nor an offset, a leap second, and a fraction of a second finer than a thousandth are `malformed`, kind `text`, with Epic's own text. Nothing is rounded.
- Build: use Node's own `Intl.DateTimeFormat` for the conversion, with no new library. `zone` must be a region name such as `America/New_York`. `UTC`, an abbreviation such as `EST`, a fixed offset, an unknown name and an empty one are errors. `EST` matters because Node accepts it and gives the wrong hour in summer. There is no default zone, and the machine's own zone is never used.
- Build: never fill in a date. Today's service writes the present moment when an encounter or appointment has no start (`src/services/database.ts:860` and `:928`), and an empty text for other missing dates (`src/services/transforms.ts:604`). A record must not be built from those values. Read the text from Epic's reply. Do not change that code here; report it.
- Build: a zone that was set wrongly is corrected by reading the records again. The date is worked out anew, and results already given keep the records they were given.
- Build: a time stamped exactly midnight UTC is a real time and is converted like any other. There is no special case and no warning (owner, 2026-12-31). Known effect: where the source had only a date and filled in midnight UTC, the record lands on the day before at a US clinic. In the Epic sandbox 25 of 2,442 vital signs carry such a time, far more than chance would give. The mistake is the sender's to correct, by sending the date alone.
- Build: a date the chart lacks is `absent`, here and in the record, always. A provider may supply it (owner, 2026-12-31), but as an answer beside the record, never by changing the record (P6.7d).
- Not in this slice: reading numbers as text without rounding (R-EDGE-1), which still needs a card of its own; the setting that holds each clinic's zone (open point 3 below); the screen.
- Tests, for `America/New_York`: `2026-12-28T01:00:00Z` gives 2026-12-27; `2026-12-28T04:59:59Z` gives 2026-12-27 and `2026-12-28T05:00:00Z` gives 2026-12-28; in summer `2026-07-01T03:59:59Z` gives 2026-06-30 and `2026-07-01T04:00:00Z` gives 2026-07-01; `2026-11-01T05:30:00Z` and `2026-11-01T06:30:00Z`, which are both 1:30 at night on the clinic's clock, give one date and two moments. For `Europe/Berlin`: `2026-12-27T23:30:00Z` gives 2026-12-28.
- Tests, midnight UTC: `2026-12-28T00:00:00Z` gives 2026-12-27 in `America/New_York`, with its time kept, and 2026-12-28 in `Europe/Berlin`; `2026-12-28` alone gives 2026-12-28 in both, with no time.
- Tests: `2026-12-27T20:00:00-05:00` and `2026-12-28T01:00:00Z` give equal results; `2026-12-27` keeps its date in every zone, with no time; missing text is `absent`; `2026`, `2026-12`, `2026-02-30`, `2026-12-27T20:00:00` and `2026-12-27T20:00:00.0001Z` are malformed with the text unchanged; `UTC`, `EST`, `-05:00`, `America/Nowhere` and an empty zone are errors; every result is the same with the machine's own zone set to UTC and to `Asia/Tokyo`; every present result is accepted by P3.1's `buildRecord`. In an isolated copy, take the first ten characters of Epic's text as the date, and confirm that these tests fail.

**Open points on clinic dates** [CD]. The owner has not decided these. Do not pick one.

1. **Who supplies "today", and from what?** R-TIME-1 already says the caller does. *Recommended:* the service that starts the run reads its server's clock once, turns that moment into a `RecordDate` with P3.1a's function and the zone of the clinic where the patient is being seen, and stores it with the run, so that a repeat gives the same result. Other choices: the provider's browser supplies it, which can be wrong or in another zone; or the provider types a date, which suits a trial but not daily use. Needed before the first service calls the engine, not for P3.1.
2. **May one run hold records from two time zones?** Two approved rules assume it does not matter. R-DIS-2a orders records on different dates by the written date, and the decision above orders by UTC. For example, New York at 00:30 on the 28th is half an hour before Los Angeles at 22:00 on the 27th. A record dated the 28th also counts as "from the future" in a run whose today is the 27th (R-TIME-5, R-TIME-6). *Recommended:* one run uses one zone, that of the clinic where the patient is being seen. The service works out every date in it, and the engine refuses a run whose zones differ. Then the date order and the UTC order agree, and no approved rule changes. The price is that records must be read again for a clinic in another zone. The other choice is to let zones differ, order by UTC when both records have a time, and settle anew what "from the future" means. Needed before readings, events and `use latest` are compiled.
3. **Where is each clinic's zone kept?** No table holds one today; `institutions` has no such column. *Recommended:* a required setting for each clinic, with no default, so that a missing one stops the read. It needs a database change, so it is a slice of its own.
4. **How does a case file write a time?** R-CASE-V1 and R-CASE-V2 use CQL's form with an offset, such as `@2026-12-27T20:00:00.000-05:00`. That gives the local date as written, and UTC by plain subtraction, but no zone name. *Recommended:* keep that form, refuse `Z` in it, because a `Z` time shows a UTC date and not the clinic's, and state the zone once for the whole case. The other choice is to write all three values in every record, which is longer and easier to get wrong. Needed before P3.3 reads a time.

5. **What does the provider's date do?** The owner decided that a provider may supply it. How it takes effect is not decided, because SPEC R-FIX-1 has only one kind of answer: it takes the place of the listed records, which stop counting. *Recommended:* the answer gives the date and nothing else. The record keeps its value and goes on counting, with the provider's date in place of the missing one, shown as "date supplied by provider". The ordinary rules then run: the record may turn out too old, not the latest, or in disagreement with another. This is what the question asked, and the provider does not have to vouch for the rest of the record. It needs a second kind of answer in R-FIX-1. The other choice is to keep R-FIX-1 as it is: the provider answers the whole item, value and date, and the record is set aside but stays visible. It needs no new rule, but asks the provider for more than the date.
6. **When is the provider asked for a date?** Today a cause can be asked about only if the author listed it in `settles`. A missing date is the cause `invalid`, which also covers unreadable values, and whether an answer may settle those is still open (SPEC section 13, call 3). *Recommended:* ask for every care plan, with nothing for the author to write, but only when the date matters to this patient's result (R-FIX-6). Missing dates are common: 53 of 72 problems in the Epic sandbox have no start date, so asking for all of them would bury the ones that count. The other choice is a new word in `settles`, so that each author decides; a plan that leaves it out then stays stuck.

**P3.2 Typed entry point** · R-REC-1
- Files: create `src/record/bridge.ts` (`TEMPORARY P5.8`), `src/execute/from-records.ts`; modify `src/index.ts`.
- Produces: `executeFromRecords(input: { package; context; records; retractions; snapshot })` and `executePreviewFromRecords(…)`, with the same outputs as the raw-record functions.
- Build: the bridge turns typed values into what S1 reads today: absent becomes a missing member, and malformed becomes the matching JSON kind, read from the field's `kind`: null, number, boolean, text or structure [PSC B3]. A choice outside the allowed list arrives as malformed `text` and leaves as that text [PSC B5].
- Build [RS]: a `structure` is turned back by reading its normal-form text. Today's engine holds a number in 64 bits. So the bridge refuses any number, in a field or inside a structure, that 64 bits do not hold exactly, with a message that names P4.4. It never rounds one. A quantity's `places` is not passed on.
- Tests [RS]: `Tuple{a:1,b:2}` reaches S1 as today's object; a record holding `9007199254740993`, `1e400` or `6.99999999999999999` is refused and named, and one holding `0.5` is not.
- Tests: for all 13 scenarios, results equal the raw-record function's; T8 for each record field in turn (malformed or absent gives Unknown, never yes or no, when the field matters), once for each of the five kinds [PSC B3]; `'Maybe'` as malformed `text` gives the same Unknown(Invalid) as the raw-record function gives for `'Maybe'` [PSC B5].

**P3.3 Cases: context and records** · R-CASE-1, R-CASE-2, spec 4.4
- Files: modify `src/text/grammar/Ppl.g4` (second entry rule `caseFile`); create `src/case/tree.ts`, `src/case/parse.ts`.
- Build: `case`, `program`, `subject`, `episode`, `encounter`, `snapshot`, `record Tuple { … }`. A bad value is written with its kind: `malformed null`, `malformed number '1.0'`, `malformed boolean 'true'`, `malformed text 'Maybe'`, `malformed structure '…'` (R-CASE-1) [PSC B2]. A value not allowed in its field and written without `malformed` is an error, and so is `malformed` on an allowed value [PSC B2, B5]. Inside `Tuple { … }` a field name may be any word, including a keyword such as `episode`, `encounter`, `kind`, `concept` or `code` (R-CASE-7) [PSC A8, D2]. A field the record model lacks is written `name: unrecognized '…'`; without `unrecognized` it is an error (R-CASE-9) [PSC B6]. The `program` line's library and version are kept in the tree; P3.5 checks them [PSC A17]. `checkSource` (P1.2) and the escape rules of R-LANG-13 apply (R-CASE-12) [PSC D6]. Unknown episode or encounter is written with its cause, as in `episode unknown because Conflicting`. After a known episode, `started @2026-05-01` is optional [TA].
- Build [RS]: the text inside `malformed structure '…'` must be in the normal form of R-REC-2; any other spelling is an error whose message shows the normal form. `malformed number` takes a number of any size and keeps it exactly. A quantity past the ceiling that is written without `malformed` is an error. The decimal places written in a quantity are its `places`.
- Tests [RS]: `malformed structure 'Tuple{a:1,b:2}'` parses, and the same with a space or with `b` first is an error; `malformed number '1e400'` parses; a quantity of `6.99999999999999999` is an error without `malformed`; `7.0` and `7.00` parse to one value with places 1 and 2.
- Open: whether `expect` lines may share the file with the patient is as the owner decides (open: one case file for patients and expected results, PSC C6); this slice reads no `expect` lines either way.
- Tests: the spec 4.4 example parses; an omitted field is `absent`; a repeated field gives `REPEATED_CLAUSE` naming both lines; two cases with one name give `DUPLICATE_NAME`; an unknown field name without `unrecognized` is an error at the name, and `label: unrecognized 'x'` is kept as unrecognized [PSC B6; this replaces the card's old last test, which said the opposite]. Each of the five malformed kinds parses to that kind; `malformed '…'` with no kind is an error [PSC B2]. `assertion: 'Maybe'` is an error, `assertion: malformed text 'Maybe'` is accepted, and `assertion: malformed text 'Affirmed'` is an error [PSC B5]. A record with fields named `episode`, `encounter`, `kind`, `concept` and `code` parses [PSC A8, D2]. `'\q'` and a lone-surrogate escape are errors, and a case file over 131,072 bytes is refused, as for a program [PSC D6].
- Build and test [SR]: the checks of P1.10 on names and text apply, with the exception of R-CASE-12. `malformed text ''`, `malformed text ' '` and `note: unrecognized ''` are accepted, and so is a chart text with `\u200B`. A case with an empty name, and a file with a raw U+200B anywhere, are errors.

**P3.4 Cases: other statements** · R-CASE-5
- Files: modify the grammar, `src/case/tree.ts`, `src/case/parse.ts`.
- Build: `retraction`, `coverage`, `failure`, `rejected`, each with the members in `src/s6/gaps.ts` (`FORMATS`) and `src/s1/payload.ts`. A case states its failures, retractions and rejected items, or writes `failures none`, `retractions none` and `rejected none`; leaving one out is an error (R-CASE-10) [PSC B8]. Update the P3.3 test of the spec 4.4 example: the example has no `none` lines, so from this slice on it parses only with the three lines added. Member names may be keywords, such as `sources` in a coverage statement (R-CASE-7) [PSC D2]. A record whose source, local ID or revision cannot be read has no `record` form; it is written as a `rejected` statement (R-REC-5) [PSC B7].
- Tests: one full example of each; each with a missing member keeps it `absent`; a second statement with the same ID and different content stays separate; a case with no `failure` statement and no `failures none` is an error, and the same for retractions and rejected items [PSC B8]; `failures none` beside a `failure` statement is an error [PSC B8]; the spec 4.4 example with the three `none` lines added parses, and without them it is an error [PSC B8]; a coverage statement with `sources` parses [PSC D2]; a `record` with `localId: malformed null` is an error that says to write a `rejected` statement [PSC B7].

**P3.5 Cases: expected results and runner** · R-CASE-3, R-CASE-4
- Files: create `src/case/run.ts`.
- Produces: `runCase(node: CaseNode, pkg: CompiledPackage | PreviewPackage): { readonly passed: boolean; readonly differences: readonly CaseDifference[]; readonly notChecked: readonly string[] }`.
- Build: `expect` for evidence, defines, findings, recommendations and markers; value, causes and supporting records. The `program` line must name the library and version of the package the case runs against; a mismatch is an error, not a pass (R-CASE-8) [PSC A17].
- Open: whether one case file may hold both the patient and the expected results is as the owner decides (open: one case file for patients and expected results, PSC C6). If the owner picks one file, the coordinator splits this card's function so that the engine receives only the patient part and `expect` lines are read only by the comparison after the run, and adds a test that changing an `expect` line changes no result. If the owner picks two files, the coordinator rewrites P3.3 to P3.6 to match. Do not start this slice until it is decided.
- Tests: a correct case passes; a wrong cause fails and shows both; expecting a rule the program lacks is an error; an unmentioned recommendation is listed in `notChecked`; a case with no `expect` does not pass; a case whose `program` line names another library, or another version, is an error and runs nothing [PSC A17].

**P3.6 Convert the 13 trial scenarios and 16 UTI patients** · T1
- Files: create `try/scenarios/*.pplcase`, `try/gerd/scenarios/*.pplcase` and `src/__tests__/programs/uti.pplcase`; add `scenarioToCase` to the temporary converter.
- Build: the UTI test also records the gap analysis's 45 expected drug results as typed data, with the 4 known mismatches marked. A comment beside the data says that no clinician has confirmed the 45 (trial report section 6, point 6). The converter writes `failures none`, `retractions none` and `rejected none` wherever the JSON scenario had an empty list (R-CASE-10) [PSC B8].
- Tests: for each, the text case and JSON scenario give equal outputs; the counts are 13 and 16. `notChecked` is empty for every converted case, so no expectation is lost with the JSON. Every converted case states its failures, retractions and rejected items or the matching `none` [PSC B8].

**P3.7 Convert the 16 program examples** · T1
- Files: create `src/__tests__/programs/examples/`, holding a `.ppl` and, where the example runs records, a `.pplcase`; modify `src/__tests__/program-examples.test.ts`.
- Build: apply each JSON patch once, then convert the result. Compile-failure examples expect the code from the spec's 6.5 table and the rule name. If text cannot express an example's mistake, list it with the reason. An example that tests the reserved `ctx.` prefix is one of these: text has no context references, so a quoted name may begin with `ctx.` (spec 6.5) [PSC A28].
- Tests: 16 accounted for, converted or listed; expected results match the originals.

**P3.8 Generator for evidence fixtures** · R-CASE-6
- Files: create `src/__tests__/support/convert/fixtures-to-ts.ts` (temporary) and `src/__tests__/conformance/*.fixtures.ts` (generated once, then ordinary files), grouped by the stage each fixture tests.
- Build: typed records and typed expected facts. No text blobs. A fixture record whose key cannot be read cannot be built as a record (P3.1); it becomes a rejected item [PSC B7]. If that changes any fixture's expected facts, stop and report: phases 1 to 5 change no result.
- Tests: 169 fixtures out for 169 in; for each, the number of expected facts matches the original; the count stays 169 with the bad-key fixtures included, and each of those is listed [PSC B7].

**P3.9 Fixture tests use typed data** · R-CASE-6, R-EDGE-4
- Files: modify `src/__tests__/support/fixture-runner.ts`, `src/__tests__/fixtures.test.ts` and other tests that read fixture files.
- Build: run from the generated data. The 12 canonicalization fixtures move to phase 4: list each with the identity test that will replace it, in `src/__tests__/conformance/README.md`.
- Tests: the number of checked facts equals the count before the change; changing one expected fact makes the suite fail.

**P3.10 Stage S1 typed** · R-REC-2, R-REC-3, T8
- Files: modify `src/s1/types.ts`, `src/s1/payload.ts`, `src/s1/resolve.ts`, `src/record/bridge.ts`.
- Build: S1 reads `EvidenceRecord` and `Retraction`. Digests must not change yet, so build the old digest input from the typed record inside `payload.ts`.
- Build: the old digest input needs the original value back. The malformed kind and number normal form are enough for this; if a fixture shows otherwise, stop and report. A record with an unreadable key reaches S1 as a rejected item, not a record [PSC B7].
- Build [RS]: a structure's original value comes back by reading its normal-form text. A number that 64 bits do not hold exactly has no old digest input, so S1 refuses it as the bridge did, naming P4.4, until that card gives records their new identity. S1 carries a quantity's `places`; copies of one record that differ only in it are one record, and the larger count is kept.
- Build: S1 carries `observed`. When it is not absent it is part of the record's digest input; when it is absent the input is exactly today's. The bridge stops refusing dated records [LI].
- Tests: fixture results and digests are unchanged; the S1 tests pass with typed input. Two copies of a record that differ only in `observed` are different records, and a date reaches the resolved record unchanged [LI].

**P3.11 Stages S2 and S3 typed**
- Files: modify `src/s2/*`, `src/s3/*` and their tests.
- Build: the episode, encounter and kind rules become typed settings, not compared JSON shapes.
- Tests: fixture results unchanged; no `JsonValue` left in either folder.

**P3.12 Stages S4 and S5 typed**
- Files: modify `src/s4/*`, `src/s5/*` and their tests.
- Build: S5 reads the choice field as a `Field`: present gives a class, absent gives Missing, malformed gives Invalid, for each of the five kinds [PSC B3]. A choice outside the allowed list is malformed `text`, so it gives Invalid, as today [PSC B5]. `s5/types.ts` `read` keeps its three states with typed content.
- Tests: fixture results unchanged; no `JsonValue` left in either folder; `'Maybe'`, a wrongly cased `'affirmed'`, `null` and a number in the choice field each give Unknown(Invalid) [PSC B5].

**P3.13 Stage S6 typed**
- Files: modify `src/s6/*`, `src/bound.ts`, `src/handoff.ts`, `src/preview.ts`, `src/execute/raw.ts` and their tests.
- Build: coverage, failures and rejected items use the P3.1 types. Exact duplicates still merge; same ID with different content still stays separate.
- Tests: fixture results unchanged; no `JsonValue` left in these files.

**P3.14 Assessment requests and answers typed** · R-REC-1, R-REC-4
- Files: modify `src/assessment.ts`, `src/assessment-record.ts` and their tests.
- Build: typed request, answer, actor and acceptance. The untrusted answer still passes a strict check that names the exact problem and field; replace `NotJson` with `NotPlainData`.
- Tests: every existing rejection still happens; digests unchanged.

**P3.15 Assessment snapshots and re-evaluation typed**
- Files: modify `src/assessment-snapshot.ts`, `src/assessment-reevaluation.ts` and their tests.
- Tests: as P3.14.

**P3.16 Assessment statements in text** · R-CASE-5
- Files: modify the grammar; create `src/case/assessment.ts`, `src/case/write.ts`.
- Produces: `writeCase(node: CaseNode): string`, plus parse and write for requests, answers, actor and the registry.
- Build: the writer uses the forms P3.3 and P3.4 read: the five malformed kinds [PSC B2], `unrecognized` [PSC B6], the `none` statements [PSC B8], and the escape rules of R-LANG-13 [PSC D6]. It never writes a raw line break inside a string (R-LANG-15) [PSC A15]. It writes a `structure` as its normal-form text inside `malformed structure '…'`, escaped by R-LANG-13, and a quantity with its `places` [RS].
- Tests: parse then write then parse gives an equal tree for every converted case and for each assessment statement, including quotes, backslashes, line breaks and non-English text; a case with each malformed kind, an unrecognized field and the three `none` statements round-trips [PSC B2, B6, B8]; everything written passes `checkSource` [PSC D6].

**P3.17 `try:ppl` uses text**
- Files: modify `src/try/try-ppl.ts`, `src/__tests__/try-ppl.test.ts`, `try/README.md`, `try/gerd/README.md`.
- Build: `--program x.ppl --scenario y.pplcase [--case "name"] [--full]`. Keep `--json` and `.json` input working for now, because later tests still use them; P5.10 removes both. Print each diagnostic as `file:line:column code message` with the source line. Exit codes stay the same. Read files as strict UTF-8.
- Tests: each exit code; existing `.json` runs still work; invalid UTF-8 is an input error.

**P3.18 Assessment commands use text**
- Files: modify `src/try/try-assess.ts`, `src/__tests__/try-assess.test.ts`, `try/assess/*`.
- Build: the workflow's request, response, registry, snapshot and actor files become `.pplcase`.
- Tests: the full request, respond, re-evaluate sequence works from an empty folder; a hand-edited file is rejected exactly as today.

---

## Phase 4: identity

**P4.1 CBOR encoder** · R-ID-1, R-ID-2, R-ID-3
- Files: create `src/identity/encode.ts` with `encodeId` and `idHash(value: IdValue): string` (SHA-256, lower-case hex).
- Build: text, booleans, null, arrays and text-keyed maps only. Shortest lengths; map keys sorted by their encoded bytes. No new dependency.
- Tests: the RFC 8949 Appendix A examples for these types; key order does not matter; `["ab","c"]` and `["a","bc"]` differ; numbers, `undefined` and lone surrogates throw; lengths 23, 24, 255, 256 and 65,536 encode correctly. In `tools/ppl-cross-checks`, 5,000 random values (fixed seed) encode to the same bytes as the independent `cborg` 7.0.1. This replaces today's canonicalization cross-check.

**P4.2 What must share an identity** · R-ID-5, R-ID-6, T9
- Files: create `src/__tests__/identity/partition.test.ts`.
- Build: a table of pairs for contracts, questions, records, requests, answers and snapshots, each marked "same" or "different" by **today's** functions. Include reordered sources and codes, duplicate codes, changed kinds, changed episode rule, spacing, comments and declaration order, and the cases from the 12 canonicalization fixtures. Include pairs that differ only in library version, and only in a `rationale` on the library or on any declaration: the spec says neither is part of an identity (R-LANG-9, R-ID-6) [PSC A17, A19]. If today's functions say a `rationale` is part of one, R-ID-5 wins: stop and report, so the spec lists the exception [PSC A19]. Pairs of numbers that differ only past 64-bit precision, and `1e-400` with 0, are "different", although today's functions say "same" or refuse them: the one deliberate exception (R-REC-2). They are listed apart and checked from P4.4 on. `7.0` and `7.00` are "same" [RS].
- Tests: the whole table passes before any identity changes; for every field in the contract, question, record, request and answer identities, changing only that field changes the identity.
- Build and test [DH]: `use` is part of the evidence contract's identity. No clause and `use agreed` are "same". `use latest`, `use first` and the limited form are "different" from it and from each other. The order of the pairs after `only when` is "same". Because P2.5 refuses `use` until policy version `'1'`, these pairs are added to the table with P6.3 and P6.7b.

**P4.3 Contract and question identities** · R-ID-4
- Files: modify `src/identity.ts`, `src/need.ts` and their tests.
- Build: hash with `idHash`; scheme `ppl-query-contract-digest/1`.
- Tests: the P4.2 table still passes; no old-scheme value is accepted.

**P4.4 Record identities** · R-ID-3, R-ID-4
- Files: modify `src/s1/payload.ts`, `src/s1/resolve.ts` and the fixture data that states digests.
- Tests: the P4.2 table passes; only digest values changed in the fixture data, confirmed by a script; each canonicalization fixture has its replacement test.

**P4.5 Assessment identities** · R-ID-4
- Files: modify `src/assessment.ts`, `src/assessment-record.ts`, `src/assessment-snapshot.ts`.
- Build: `ppl-assessment-descriptor-digest/1`, `ppl-snapshot-content/1`, `ppl-assessment-response/1`, `ppl-assessment-response-record/1`.
- Tests: the P4.2 table passes; resubmitting the same answer is still recognized; a changed one is still rejected.

**P4.6 Remaining comparisons; `ppl-2`** · R-ID-6
- Files: modify `src/s3/scope.ts`, `src/s3/encounter.ts`, `src/s6/*`, `src/assessment.ts` (`same`) and `src/text/compile.ts`.
- Build: replace every other `canonicalJson` call outside the old compiler with a typed comparison or `idHash`. The text compiler now reports `ppl-2`.
- Tests: `canonicalJson` is used only by `src/compile/compile.ts`; the P4.2 table passes among text programs; results still equal the JSON version's, apart from digests and language version.

---

## Phase 5: remove JSON

Moving tests: keep each test's purpose and name. Tests about JSON itself (unknown member, wrong container type) are dropped only if text cannot express the mistake. List every dropped test and its reason in the commit message.

**P5.1 `quote()`** · spec 4.1
- Files: create `src/quote.ts`; modify every `JSON.stringify` used in a message.
- Produces: `quote(text: string): string`, which adds quotes and shows control characters visibly.
- Tests: quotes, backslash, line break, U+202E and an empty string; no `JSON.stringify` left in a message.

**P5.2 Compiler tests** — `compile.test.ts` · T3, T4
**P5.3 Recommendation and question compiler tests** — `compile-recommendation.test.ts`, `compile-assessment.test.ts`, `gerd-trial.test.ts`
**P5.4 Stage tests S1 to S3** — `s1`, `s2`, `s3-*`
**P5.5 Stage tests S4 to S7 and identity** — `s4-*` to `s7-*`, `identity`, `query-need`, `canonical-json` (replaced by the P4.1 tests)
**P5.6 Execution and preview tests** — `execute`, `raw-*`, `preview-evaluate`, `recommendation-*`, `episode-scope`
**P5.7 Assessment tests** — `assessment-*`

For P5.2 to P5.7:
- Files: the named files in `src/__tests__/`; helpers in `src/__tests__/support/programs.ts`, created by whichever slice runs first.
- Build: replace JSON programs and edits to them with small text programs. Prefer a full short program to text substitution.
- Tests: report tests before, after and dropped; undo one compiler check per file and confirm that a moved test fails.

**P5.8 Remove the record bridge**
- Files: delete `src/record/bridge.ts`; modify `src/index.ts` and anything marked `TEMPORARY P5.8`.
- Build: runs after every test that uses the raw-record functions has moved. They leave the public API, except for one internal function the comparison tool keeps until P5.9. `JsonValue` remains only there, in the old compiler and in `canonicalJson`.
- Tests: a search for `TEMPORARY P5.8` finds nothing; the full suite passes.

**P5.9 Delete the JSON compiler** · spec 4.1
- Files: delete `src/compile/compile.ts` and `src/__tests__/support/convert/`; modify `src/index.ts`, `src/compile/types.ts`, `src/s1/types.ts`, `src/s1/payload.ts`.
- Build: the coordinator first tags `ppl-last-json`. Move `ENUMS` and `contractHoles` to `src/compile/model.ts`; about 25 files import from `compile.ts`, so change those imports before deleting it. `compileText` and `compileTextPreview` are the only compilers. Remove `JsonValue`, `canonicalJson` and `jsonValueProblem`.
- Tests: the build has no unused exports from the old path; passing an object to `compileText` is a type error.

**P5.10 Files, dependency and CI** · R-EDGE-3, R-EDGE-4
- Files: remove the 21 JSON files in `try/`, and `--json` and `.json` input from `src/try/`; remove `canonicalize` from `package.json`; modify `.github/workflows/ppl-ci.yml`.
- Build: the CI steps that check historical JSON records stay only if they do not need the library; remove the canonicalization cross-check. Do not touch JSON under `docs/`.
- Tests: a `.json` argument gives a clear message; `npm ci`, build and suite pass; CI passes on the branch.

**P5.11 The guard** · R-GUARD-1, R-EDGE-1, T17
- Files: create `src/__tests__/no-json.test.ts`.
- Build: search `src/` and `try/` for `.json` files, `JSON.parse`, `JSON.stringify`, `JsonValue`, `canonicalize` and JSON imports. No allow-list beyond this test file. Also check the public API: no function accepts `unknown`, `any` or `object` as a program or a record. `IdValue` may be imported only inside `src/identity/`, `src/s1/payload.ts` and `src/assessment*.ts`, so it cannot become a new "any value" type. The guard does not search `docs/`. Whether new research JSON may be added there is as the owner decides (open: PSC C8).
- Build [RS]: `UnreadValue` may be named only inside `src/record/`, for the same reason. Inside `src/record/`, the guard also refuses `Number(`, `parseFloat` and unary `+` on text, so a record's number cannot pass through the 64-bit type.
- Tests: T17 (planting each one fails the guard; the clean tree passes).
- Then stop. The owner accepts the result.

---

## Phase 6: behavior fixes

Each slice lists, in its commit message, every existing expected result it changed and why. A change outside the slice's purpose is a defect.

**P6.1 Every record accounted for** · R-FIX-3, T12
- Files: create `src/account.ts`; modify `src/execute/raw.ts`, `src/execute/types.ts`.
- Produces: per evidence item, `accounting: readonly { record: NodeRef; status: 'used' | 'contributedToUnknown' | 'setAside'; reason: AccountReason | null }[]`, plus `unrecognizedFields`.
- Build: reasons exactly as in R-FIX-3. Results are otherwise unchanged.
- Tests: T12 over every case; one test per reason; an unauthorized amendment appears; a record used by one item and outside another's value set is counted once in each.
- Build [DH]: the reason type also holds "not the latest" and "not the first". Nothing gives them until P6.7b.

**P6.2 Print them** · R-FIX-3, R-DL-6
- Files: modify `src/try/try-ppl.ts`.
- Build: default output lists each evidence item's records by status and reason. `--full` adds the chain from result to rules, evidence, records and citations.
- Tests: Denied with Indeterminate prints the Indeterminate record; `--full` for a proposed recommendation names its citation.
- Build [DH]: print those two reasons. Their tests come with P6.7b.
- Build and test [NS]: `--full` prints a node's `rationale` and citations with that node, in the chain "route, node, rules" (R-SHAPE-29). A program whose only citation is on a step names it.

**P6.3 Policy version 1: records that disagree** · R-FIX-4, T13
- Files: modify `src/text/lower-evidence.ts`, `src/s6/base.ts`, `src/s6/materiality.ts`, `src/compile/types.ts`.
- Build: `explicit-assertion` version `'1'`. When the admitted, current records for one evidence item fall in more than one class, the result is Unknown(Conflicting) and carries one kind from the closed list in R-FIX-4: `established-refuted`, `established-indeterminate` or `refuted-indeterminate`. The kind is one exported type that the compiler, engine and printed output share. A possible such record does the same and adds its own causes. The result lists the records earliest first. No record is given precedence. Version `'0'` is unchanged. Only this default exists: no per-item handling is built here; it was designed in P6.7a and is built in P6.7b and P6.7c [Decision 1, DH]. This slice makes the evidence unknown and names the kind. The question that puts the disagreement to the provider is built in P6.5 [owner, 2026-12-29].
- Tests: T13 under version 1, and today's results under version 0; Affirmed with Indeterminate is unknown with kind `established-indeterminate`; two rules that swap established and refuted over the same Denied and Indeterminate records are both unknown; a criterion of `refuted when assertion = 'Indeterminate'` can still give "no".
- Build and test [DH]: under version `'1'`, `use agreed` is accepted and is the same contract as leaving `use` out. `use latest`, its limited form and `use first` on `evidence` give `NOT_AVAILABLE_YET` until P6.7b and P6.7c. No form is accepted and ignored.

**P6.4 `settles` compiled** · R-FIX-1
- Files: modify `src/text/lower-evidence.ts`, `src/identity.ts`, `src/compile/types.ts`.
- Build: causes `missing`, `conflicting`, `invalid`, `inadmissible`, `indeterminate`. Part of the contract identity. Required in `ask` under version 1, as `MISSING_CLAUSE` (R-LANG-5) [PSC A2]. `conflicting` is one word for all three kinds of disagreement; there is no word for a single kind. The word stays valid and is compiled as before. Since the owner's decision of 2026-12-29 a disagreement is put to the provider without it, so what the word adds is open: owner (R-FIX-4, point c). Build nothing that depends on the answer. `indeterminate` covers only evidence whose records all do neither (R-FIX-4) [Decision 1]. `invalid` is compiled, because the spec lists it. Whether a care plan may use it is as the owner decides (open: whether a provider answer may settle an `invalid` record); until then no converted program lists it (P6.8). The owner's yes of 2026-12-31 covers a missing date only (P6.7d); it does not settle this for unreadable values [CD].
- Tests: an empty list, a repeat and an unknown cause are errors; changing the list changes the contract identity, and reordering it does not; `settles` under version 0 is an error; an `ask` without `settles` under version 1 gives `MISSING_CLAUSE` [PSC A2]; `settles established-refuted`, or any other single kind, is an unknown cause [Decision 1].

**P6.5 Ask when an answer can settle it; always ask when records disagree** · R-FIX-1, R-FIX-4, T10, T13
- Files: modify `src/need.ts`, `src/assessment.ts`, `src/execute/types.ts`, `src/try/try-ppl.ts`.
- Build, for causes other than a disagreement (R-FIX-1): a question exists only if every current cause is listed in `settles` and no relevant gap exists. Otherwise the result has `cannotAsk` with what must be corrected.
- Build, for records that disagree (R-FIX-4) [owner, 2026-12-29; Decision 1; Appendix C, row P6.8]: the provider is the only one who can settle a disagreement, so every one is put to them as a question they can answer. A notice alone is not enough. For every evidence item that is Unknown(Conflicting) with one of the three kinds between definitely admitted records, the engine gives a disagreement question. A disagreement that exists only because a record might be admitted gets no question from this slice until point f is decided. It carries the evidence name, the kind, and the records from P6.3, earliest first, each with its class, source and date, undated ones last and marked. The default output of `try:ppl` prints it.
- This is the default for every program. The question is asked whether or not the evidence has an `ask`, and whether or not `settles` lists `conflicting`. It never says which record is right.
- Until the provider answers, the evidence stays Unknown(Conflicting), and no recommendation or finding that needs it is decided. One that does not depend on it is unaffected. Settling is P6.7.
- This slice does not apply the "matters" rule. P6.11 adds it later and must leave disagreement questions alone.
- Open: owner (R-FIX-4, points a to d and f). (a) What the provider may answer. (b) What the question says, and who it is addressed to, when the evidence has no `ask`; and whether it uses the author's question text and answers when the `ask` does not list `conflicting`. (c) What `conflicting` in `settles` now means. (d) Whether the question is still asked when the same evidence also has another cause or a gap. (f) Whether a possible disagreement, or conflicting versions of one record, also get the question. Do not start this slice until a, b and d are decided; the coordinator then adds the chosen rule and its tests here. For c, build nothing that depends on whether the word is listed.
- Tests: for each of the three kinds, in each of three programs (an `ask` that lists `conflicting`; an `ask` that does not; no `ask`): exactly one disagreement question, with the kind and the records earliest first. A record with no usable date is last and marked. The printed default output shows the question in all nine cases. In each, a recommendation and a finding that need the evidence are not decided, and a finding that does not depend on it has the same result as for a patient whose records agree. In an isolated copy, remove the default question, so that it needs `conflicting` or an `ask`, and confirm these tests fail. For other causes: an incomplete source gives no question and names the source; an empty chart with complete coverage gives one; Missing with `missing` not listed gives `cannotAsk`. Tests for a disagreement together with another cause or a gap wait for point d. Until point f is decided, a record that only might be admitted gives Unknown(Conflicting) with its own causes (P6.3) and no disagreement question from this slice.

**P6.6 Answer carries the records it settles** · R-FIX-1, R-FIX-4
- Files: modify `src/assessment.ts`, `src/assessment-record.ts`, `src/record/types.ts`, `src/case/assessment.ts`.
- Build: the engine, not the person answering, puts the list (key, revision, digest) in the request. It is part of the answer's fingerprint. A disagreement question (P6.5) carries its list the same way, with or without an `ask` [owner, 2026-12-29].
- Tests: the list equals the records behind the unknown; for a disagreement question it equals the records that disagree (waits for point d, which says what the list holds when another cause is present), for each of the three kinds, with and without an `ask` (the form without an `ask` waits for point b); an answer with a different list is rejected; writing and reading it keeps it equal.

**P6.7 Settled records stop counting** · R-FIX-1, R-FIX-4, T10, T13, review focus 5
- Files: modify `src/s4/select.ts`, `src/s6/base.ts`, `src/s6/causes.ts`, `src/account.ts`.
- Build: a record on an accepted answer's list, with the same digest, is set aside as "settled by provider answer". Everything else counts normally.
- Build: the provider's answer to a disagreement question settles the disagreement (R-FIX-4) [owner, 2026-12-29]. The listed records stop counting, the evidence takes the value the provider gave, and the care plan evaluates as usual: what needed the evidence is now decided by the ordinary rules. This holds for every program, with or without an `ask`, and with or without `conflicting` in `settles`. The answer holds as R-FIX-1 says: a record not on the list, or a changed version of one that is, still counts.
- Open: owner (R-FIX-4). (a) Which answers exist; the tests below use "established" and "refuted", which both open choices include. (b) How an answer enters for evidence with no `ask`. (e) Whether the answer should also end at some other point. (h) What happens when a later record disagrees with the provider's answer and not with another record. Do not start until a and b are decided.
- Tests: T10, one per cause. For a disagreement, one per kind, in each of the three programs of P6.5 (an `ask` that lists `conflicting`; one that does not; no `ask`): before the answer the recommendation and the finding that need the evidence are not decided; after an "established" answer they evaluate as for a patient with one establishing record, and after a "refuted" answer as for one refuting record; the question is gone and the settled records show as "settled by provider answer". A finding that does not depend on the evidence has the same result before and after. A later record that disagrees with the provider's answer gives Conflicting again (R-FIX-1); whether it also gives a new question waits for point h, so this test checks only the value until then; a record changed after the question was asked still counts; an answer to one evidence item never settles another. In an isolated copy, stop setting the listed records aside and confirm these tests fail.
- Order [DH]: `use` sets replaced records aside before settled records stop counting (DIS R-DIS-4). P6.7b builds and tests this; nothing here may assume the reverse.

**P6.7a Per-item disagreement: design how a care plan writes it** · R-FIX-4 [Decision 1; owner, 2026-12-29; Appendix C, "New card before P6.8"]
- When: beside phase 1, not after P6.7 (owner, 2026-12-29). The way a care plan writes this is part of the shape of the language, and the grammar is built in phase 1. If the approved design needs new syntax, the coordinator updates the phase 1 and 2 cards it touches before they are built, or lists the ones already built that must change. P6.8 still waits for this card.
- Files: create `docs/superpowers/records/pathway-language/foundation/disagreement-handling.md`. No library code.
- Build: the owner decided on 2026-12-29 that how records that disagree are handled belongs to the care plan, written at the item it concerns, with no built-in cases in the language or the engine (R-FIX-4, point g). This card writes the proposal: a change to R-FIX-4 and section 5.1 that lets a care plan state, for one item, what happens when its records disagree. The proposal must not name clinical cases in the language; it gives authors the means to state their own. A care plan that says nothing keeps the default: the provider is asked (P6.5, P6.7).
- The owner approves the spec change. A clinician confirms it before any clinical use, as for P6.3 to P6.8. Only then does the coordinator write the cards that build it, and P6.8 waits for them.
- Tests: none to run. The record holds the proposal, the owner's decision on it and its date.
- Then stop. The owner decides.
- Decided [DH]: the owner approved the design with all six decisions on 2026-12-30 (DIS section 14). P6.7b and P6.7c build it.

**P6.7b `use latest` and `use first` on evidence** (new) [DH] · DIS R-DIS-1 to R-DIS-7, R-DIS-11 to R-DIS-14
- Files: modify `src/text/lower-evidence.ts`, `src/s4/select.ts`, `src/s6/base.ts`, `src/account.ts`, `src/try/try-ppl.ts`. If the stages have moved by then, the same places in them.
- Build: under policy version `'1'`, `use latest` keeps only the latest records (R-DIS-2a) and `use first` only the earliest. The order is R-DIS-4: selecting clauses, class, `use`, then settled records. Replaced records are set aside as "not the latest" or "not the first". An admitted, current record with no usable date gives Unknown(Invalid). The limited form still gives `NOT_AVAILABLE_YET`.
- Build: the compiler lists every `evidence` item whose `use` is not `agreed`, as "decided by date, without asking the provider" (R-DIS-14). The same list for readings and events is built with their own slices.
- Open: owner (R-FIX-4, points d, f and h). Presume none of them. An undated record together with a disagreement keeps both causes; whether a question is then asked waits for point d.
- Tests: each row of the tables in DIS sections 4 and 5; `use first` mirrors `use latest`; leaving `use` out and writing `use agreed` give today's default for every existing case; the three cases in which an answer must not bring a replaced record back; every record accounted for exactly once; changing `use` changes the contract identity. In an isolated copy, make `use latest` ignore an undated record and confirm a test fails.

**P6.7c `use latest only when … follows …`** (new) [DH] · DIS R-DIS-8 to R-DIS-10
- Files: as P6.7b.
- Build: a later record replaces an earlier one only for the listed pairs. What is left is judged by the default. An undated or unreadable record makes the item Unknown(Invalid).
- Tests: each row of the table in DIS section 6 and its second example; the three properties of section 6 on random records with a fixed seed; reordering the pairs does not change the contract identity.

**P6.7d The provider supplies a missing date** (new) [CD] · R-FIX-1, R-FIX-6, VOCAB R-TIME-3 · Needs P6.7b, P6.11 · Review
- Decided by the owner on 2026-12-31: if a plan needs a date the chart does not have, the provider may supply it, and the original record stays visible.
- **Do not start until the owner has decided open points 5 and 6 (after P3.1a).** The coordinator then names the files and adds the chosen rule and its tests.
- Build, whichever is chosen: the record is never changed, and its date stays `absent`. The provider's date is part of an answer, which names the record by key, revision and digest (P6.6). The result shows the record as it arrived, the date, and that the provider supplied it.
- Build: the date is a full calendar date at the clinic, `YYYY-MM-DD`, with no time. The engine never suggests one, and the date a record was entered is never offered in its place (R-TIME-3). A date after the run date is refused with a message.
- Build: a provider who does not know the date gives no answer, and the item stays Unknown(Invalid). It never becomes "no".
- Build: the answer holds for that version of the record only. If the chart later gains a date, the record has changed, the chart's date is used, and the answer no longer applies (R-FIX-1).
- Not covered: a date known only to the month or year, such as "2019", or known only roughly, such as "before the pregnancy". TIME section 12 leaves these unreadable today. A provider will often know no more than that about an old diagnosis, so this needs a design of its own.
- Not affected: a record that is missing altogether is the cause `missing`, and is asked about as `settles` says. An item that does not need the date uses the record without one, as "no date" (R-TIME-6), and nobody is asked.
- Later: `use latest` and `use first` on evidence are the first rules that need a date, so this card follows them. Readings, events, `current within` and `episode earlier` use the same answer in their own slices.
- Tests: an undated record under `use latest` gives Unknown(Invalid) before the answer, and after it the result of the same record with that date in the chart; the record's own date is still `absent` and its digest is unchanged; the result names the provider's date as supplied; no answer leaves the item unknown; a date after the run and a date of `2019` are refused; a changed record drops the answer; an undated record under `use agreed` raises no question about its date.

**P6.8 Move programs to version 1** · R-FIX-1, R-FIX-4 [Decision 1; owner, 2026-12-29; E4, E5; Appendix C, row P6.8]
- Files: modify every `.ppl` and `.pplcase` in `try/` and `src/__tests__/programs/`; remove version `'0'` from the compiler and engine.
- Build: list each case whose expected result changes, with the rule that explains it. The list has its own part for every case that changes because records disagree: Affirmed with Indeterminate, which was a plain yes and is now Unknown(Conflicting) with kind `established-indeterminate`, and Denied with Indeterminate, which was a plain no and is now `refuted-indeterminate`. A change outside these rules is a defect.
- Build: existing questions get `settles missing, inadmissible, indeterminate`, which is what an answer already resolves today. Do not add `invalid` to any program: as the owner decides (open: whether a provider answer may settle an `invalid` record). Add `conflicting` to no existing program either: what the word now means is open: owner (R-FIX-4, point c). The copies of the spec's own examples keep what the spec writes.
- Build: leaving `conflicting` out hides nothing and blocks nothing. After this slice, for every program, records that disagree are Unknown(Conflicting) with their kind, nothing that needs them is decided, the provider is asked the disagreement question (P6.5) with the records earliest first, and the provider's answer settles it (P6.7), after which the care plan evaluates as usual. This holds for evidence with no `ask` too.
- Build: no program gets a per-item exception for any kind of disagreement. The design approved in P6.7a gives authors `use`, but no converted program gets one by conversion [DH].
- Build: list every pair of mirrored rules, such as "G6PD deficiency" and "no G6PD deficiency" over the same records. Under version 1 both are unknown when their records disagree [E4]. Each pair is also the same question asked twice [E5]. Rewriting one as `not` of the other is a recommendation only and is not done here.
- Tests: the full suite; version `'0'` gives an error that names version `'1'`. For one converted program whose question does not list `conflicting`, and for one evidence item with no `ask`, each of the three kinds of disagreement gives: Unknown(Conflicting) with that kind; every recommendation and finding that needs the evidence not decided; one disagreement question in the result and in the printed default output, records earliest first; after the provider's answer, those recommendations and findings evaluate as usual; a finding that does not depend on the evidence is the same before and after. A new case covers Denied with Indeterminate, which no trial patient has (trial report section 6, point 5). A search finds no per-item exception in any program. In an isolated copy, remove the default question and confirm these tests fail.

**P6.9 What matters** · R-FIX-5, T15
- Files: create `src/matters.ts`.
- Produces: `matters(pkg: CompiledPackage | PreviewPackage, output: string, values: EvaluatedValues): ReadonlySet<string>`, the names of the open evidence and undecided items that matter to one finding or recommendation. `EvaluatedValues` is the evaluated result of every declaration and sub-condition, taken from the run.
- Build: the path rule and the recommendation table in R-FIX-5. One walk down from the result; follow references through `define`s; visit each once.
- Tests: `false and X` does not list X; `true and X` does; `X or not X` does; `(A or B) or (not A or not B)`, both open, lists both; each row of the recommendation table; an exclusion still matters when a requirement is false, because the result could become withheld; on 5,000 random conditions (fixed seed) the result includes everything found by trying all combinations, and an open result is never empty.

**P6.10 Undecided only where it matters** · R-FIX-5, R-UND-2, T14
- Files: modify `src/execute/execute.ts`, `src/recommendation.ts`, `src/execute/types.ts`.
- Build: the four-row table in R-FIX-5.
- Tests: T14, one per row, for a finding and a recommendation; the UTI draft should now match all 45 results the gap analysis expected (41 today). P3.6 records those 45 in the UTI test. If any differ, report them and do not adjust the expectation. No clinician has confirmed the 45 expected results (trial report section 6, point 6). "45 of 45" means the engine matches the gap analysis, not that the results are clinically right; say so in the commit message.

**P6.11 Questions only where they matter** · R-FIX-6, R-FIX-4, T15
- Files: modify `src/need.ts`, `src/assessment.ts`.
- Build: also require that the evidence matters to a recommendation or finding. A disagreement question is the one exception: it is asked whether or not the evidence matters (R-FIX-4, R-FIX-6) [owner, 2026-12-29: "the disagreement/conflict should be resolved no matter what, but it may or may not reflect a difference in what is recommended in the care plan. Those two things are not dependent."]. This slice must not remove or hold back a disagreement question.
- Tests: no question when applicability is false; no question for unused evidence; a question for `A or not A` with A unknown. Records that disagree still give the disagreement question, for each of the three kinds, when applicability is false, when the indication is already false, and when nothing uses the evidence. Answering it then settles the records and changes no recommendation or finding. In an isolated copy, apply the "matters" rule to disagreement questions and confirm these tests fail.

**P6.12 Recommendations that can never be proposed** · R-FIX-2, R-DL-7, T11
- Files: create `src/text/analyze.ts`; modify `src/text/compile.ts`.
- Build: try every true/false combination of the evidence and undecided items behind each recommendation. Evidence with the same contract identity is one item. `RECOMMENDATION_NEVER_PROPOSED` is an error that names the clauses in conflict. Above 20 items, `ANALYSIS_LIMIT` warning.
- Tests: the same condition as indication and exclusion; as requirement and exclusion; opposite conditions; an exclusion that is always true; an undecided indication gives no error; 20 items finish; 21 give the warning.

**P6.13 Evidence that can never match** · R-FIX-2, T11
- Files: modify `src/text/analyze.ts`.
- Build: an empty expansion is written `codes none`, the one spelling from P1.4 [PSC A11].
- Tests: an empty value set (`codes none`) and no admitted kind (`kind none`) each give `EVIDENCE_NEVER_MATCHES` at that clause; undecided evidence does not.

**P6.14 Warnings** · R-FIX-2, T11
- Files: modify `src/text/analyze.ts`.
- Build: `CONDITION_CONSTANT`, `CLAUSE_NO_EFFECT`, `UNUSED_DECLARATION`. Warnings never stop compilation. `UNUSED_DECLARATION` covers every kind of declaration, including `codesystem`, `valueset`, `expansion` and `citation` [PSC A27, D4].
- Waits: a warning for a finding that does not depend on applicability [E13], and a warning for two evidence rules that differ only in direction [E5]. Each is a new rule with no spec wording and no code name. The coordinator adds them here once the owner approves the spec change. Do not build them before that.
- Tests: one positive and one negative each; an unused `codesystem`, `valueset`, `expansion` and `citation` each give `UNUSED_DECLARATION` [PSC A27]; no converted program gains a warning without a written reason.

**P6.15 Citations checked** · R-FIX-7, T16
- Files: create `src/text/citations.ts`; modify `src/text/compile.ts`, `src/try/try-ppl.ts`.
- Build: `compileText(sourceText, fileName, options?: { documents?: ReadonlyMap<string, string> })`; the library still opens no files. Codes `CITATION_HASH`, `CITATION_LINES`, `CITATION_QUOTE` (errors); `CITATION_NOT_CHECKED`, `CITATION_MISSING`, `LABEL_NOT_QUOTED` (warnings). `try:ppl` gains `--documents <folder>`. A citation's `file` is the name under which the caller supplies the document, the key of `documents`; the library never reads it as a path [E3]. Line numbers written inside `explains` or `rationale` prose are not checked; the README says so in P7.1 [E6].
- Tests: T16; a quote that is right except for spacing is still an error; a document with Windows line endings is hashed as given; a `file` of `'../gerd.md'` matches only a document supplied under exactly that name, and is otherwise `CITATION_NOT_CHECKED` [E3]; a wrong line number inside `explains` prose gives no diagnostic, and the same number in `cites` does [E6].
- Build and test [NS]: a citation named only by a node or by a `stop when` is checked like any other: a wrong hash, a wrong line and a wrong quote each give their code. A node with no `cites` gives no `CITATION_MISSING`, because `cites` on a node is optional. A node's `cites` does not stand in for a recommendation's own: a recommendation with no citation still gets the warning of R-FIX-7. A citation that only a node uses is not `UNUSED_DECLARATION`.

**P6.16 What blocks publication** · R-UND-2, R-FIX-7
- Files: create `src/publication.ts`.
- Produces: `publicationBlockers(result: TextCompileResult | TextPreviewResult): readonly PplDiagnostic[]`.
- Build: errors, undecided items and unchecked citations. Print it in `try:ppl`.
- Tests: one per kind; a clean program gives an empty list; the message never says "approved" or "safe".
- Build and test [DH]: an item on the P6.7b list that no clinician has confirmed is on this list too (DIS R-DIS-14). Where a confirmation is recorded belongs to the clinician-review design, which the owner has not approved. Until then every such item blocks publication.

---

## Phase 7: documents

**P7.1 Library README** · R-FIX-9, R-EDGE-2
- Files: `README.md`, `try/README.md`.
- Build: describe the text language, how to run it, every diagnostic code, current limits, and that stored programs are kept as text. Say that line numbers inside prose are not checked and belong in `cites` [E6]. Correct line 495: episode-only admissibility is implemented. Keep "not for patient care".
- Tests: every command shown runs; every code in `PplCode` is listed, checked by a script.

**P7.2 RFC and contracts** · spec section 11
- Files: the RFC, the first-program contract, the evidence contract and the Stage A specification under `docs/superpowers/`; and every place listed in section 4 of `effect-on-other-plans.md` (branch `docs/ppl-foundation-effect`), or a dated note at the top of each plan that names the spec [PSC C9].
- Build: a dated note at each replaced passage, pointing to the spec. Do not rewrite history. Name every earlier approval the spec replaces. Which ones it replaces is as the owner decides (open: PSC C2, C3, C4): OD-3, OD-5, R-PROD-3, D-AV-09 and R-SEM-1; OD-1, OD-2 and OD-9; and the verdict for each unfinished AV slice. The Composition rows are as the owner decides (open: Composition K4–K7, PSC C1; PSC C7). Do not start this slice until section 11 of the spec carries those decisions.
- Tests: a script confirms each row of the spec's section 11 table has its note.

**P7.3 Final check**
- Files: create `docs/superpowers/records/pathway-language/foundation/completion.md`.
- Build: for every `R-` and `T` item in the spec, name the test that proves it. For each fix in phase 6, undo it in an isolated copy and confirm its test fails. Rerun the capability checks from the gap analysis.
- Tests: no requirement lacks a passing test. Anything open is listed plainly.

---

## README rows to apply [LI]

Only the coordinator edits the README table. These are the rows it needs now that the owner has approved the designs.

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P1.4 to P1.8 | As now, with the new clauses | As now. The hold ended on 2026-12-30 | As now | locked |
| P1.8a | Tree: routes | P1.8 | R | locked |
| P1.8b | Tree: readings, events, `known`, `only one` | P1.8a | | locked |
| P1.9 | As now | P1.8b | | locked |
| P2.7a | Routes and overrides become flat rules | P2.3, P2.7 | R | locked |
| P2.8 | As now | P2.7a | | locked |
| P3.1a | Epic's dates become record dates: UTC time, clinic zone and clinic date [CD] | P3.1 | R | locked |
| P6.7d | A provider may supply a date the chart lacks [CD]. Waits for the owner on what the date does and when it is asked for | P6.7b, P6.11 | R | locked |

README's constraint "No medications, doses, numbers, units or dates" becomes: "Numbers, units and dates are read by the parser from P1.5 and carried by records from P3.1. No program that uses them compiles until its phase 6 slice. No medications or doses before then."

**Later slices, named only.** They need cards after the parser is built, and come after P6.14: run date and record dates in results; `direction against`, quoted strength and `clinician with patient`; `known`, with its changes to P6.9 and P6.12; readings and limits; events and `sequence`; `only one`; `one of` with a provider's choice; medications and the allergy check. From TIME section 9.3, after readings and events [TA]: record age in hours, and results taken too early (R-AGE, R-EARLY, R-CAUSE, R-ANS-1); earlier episodes (R-HIST, R-ANS-2), after dates in results; due dates and the age at an event (R-DUE, R-AT), which also wait for the Epic sandbox check. R-DIS-14 for readings and events is built with those slices [DH]. P6.9 and P6.12 should be built so that a fact can have a third value (IMPROVE R-CHK-1, R-CHK-2).
