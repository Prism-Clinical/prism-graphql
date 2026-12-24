# Phases 1–7: slice cards

**Locked** until the owner accepts the trial (P0.6). The coordinator then updates any card the trial report names.

Each card follows the same steps: write the listed tests, see them fail, build, see them pass, run the full suite and typecheck, commit, push, stop. Needs and review marks are in the [README table](README.md#slices-and-status). New test files go in `src/__tests__/`, under a folder matching the source.

---

## Phase 1: parser

**P1.1 Grammar in the library** · Spec 6.4
- Files: create `src/text/grammar/Ppl.g4`, `src/text/grammar/NOTICE.md`, `src/text/grammar/generated/`, `src/text/span.ts`, `src/text/diagnostic.ts`; modify `package.json` and its lock file, `.github/workflows/ppl-ci.yml`.
- Build: the trial grammar with the trial's corrections. `antlr4ng` becomes a dependency and `antlr-ng` a development dependency. Add script `gen:grammar`. Never edit generated files by hand. CI regenerates them and fails if they differ. `NOTICE.md` records the CQL source, commit, licence, and which rules were copied, changed or added.
- Tests: the spec 5.1 example parses with no errors; regenerating changes no file.

**P1.2 Source checks** · R-LANG-7
- Files: create `src/text/source.ts`.
- Produces: `checkSource(sourceText: string, fileName: string): readonly PplDiagnostic[]`, run before parsing. Any error stops the parse.
- Codes: `SOURCE_TOO_LARGE` (over 131,072 UTF-8 bytes), `SOURCE_ENCODING` (lone surrogate), `HIDDEN_CHARACTER` (control and direction-changing characters outside tab and line ends), `NESTING_TOO_DEEP` (more than 64). Depth counts open parentheses and braces plus unbroken runs of `not`, outside strings and comments, in one pass without recursion.
- Tests: 131,072 bytes passes and 131,073 fails; depth 64 passes and 65 fails, for both `(` and `not`; 40,000 `not`s give one error and no crash; U+202E is rejected at its exact position; a file with Windows line endings, and one with a byte-order mark, give the same positions as the plain file.

**P1.3 Syntax errors** · R-FIX-8, T5
- Files: create `src/text/parse.ts` (errors only; `tree` stays `null` until P1.4).
- Build: `SYNTAX_ERROR` diagnostics with a plain message such as "expected a condition after ':'", not the generator's token list. After an error, continue at the next word that starts a statement.
- Tests: T5 (three errors in three statements give three diagnostics, each on its own line); a missing `)` gives one diagnostic, not one for every later statement; an empty file gives one diagnostic.

**P1.4 Tree: library, codes, citations** · R-LANG-1, R-LANG-4, R-LANG-5
- Files: create `src/text/tree.ts` (node types), `src/text/build-tree.ts`.
- Build: nodes for `ppl`, `library`, `nonclinical`, `rationale`, `codesystem`, `valueset`, `expansion`, `citation`. Every node has a `span`. Codes `REPEATED_CLAUSE` (with `related`) and `MISSING_CLAUSE`.
- Tests: exact node values and spans for the spec example; two `sha256` clauses give `REPEATED_CLAUSE` naming both lines; `ppl 3` gives an unsupported-version error; escapes inside strings match CQL's rules.

**P1.5 Tree: conditions, and other CQL rejected** · R-CQL-1, R-CQL-2, R-UND-4, spec 6.2, 6.3, T3
- Files: create `src/text/conditions.ts`, `src/text/cql-ledger.ts`.
- Build: nodes `literal`, `reference`, `evidenceValue`, `and`, `or`, `not`, `undecided`. A chain of the same operator becomes one node with many parts, built with a loop. Parentheses keep a nested node. `cql-ledger.ts` is one table: feature, decision, reason. The grammar recognizes each rejected feature so its error can name it. Codes: `CQL_NOT_SUPPORTED`, `CQL_RESERVED`.
- Tests: T3, one per row of the spec 6.2 table, plus a quantity, a date, an interval and `Count(…)` as reserved; `not A and B` parses as `(not A) and B`; `A or B and C` parses as `A or (B and C)`; a comment containing `@undecided` has no effect.

**P1.6 Tree: evidence and questions** · spec 5.1, R-LANG-6
- Files: create `src/text/evidence.ts`.
- Build: nodes for every `evidence` clause, `ask`, `settles`, and `evidence "X": undecided "Y"`. Only `=` between a record's choice field and one listed value is accepted in `established when` and `refuted when`.
- Tests: the spec example's two evidence blocks give exact nodes; `admit encounter any` is accepted; each missing required clause gives `MISSING_CLAUSE`; each repeated clause gives `REPEATED_CLAUSE`; a misspelled choice value is an error at that value.

**P1.7 Tree: rules, findings, recommendations, undecided** · spec 5.3, 5.4, R-LANG-8, R-UND-1, R-UND-5
- Files: create `src/text/rules.ts`; modify `src/text/parse.ts` to return the full tree.
- Build: nodes for `applicability`, `define`, `finding`, `recommendation` and `undecided` with its five types. `requires none` differs from a missing `requires`.
- Tests: the whole spec example gives a full tree; a finding without `label` is an error; leaving out `excluded when` is an error that suggests `excluded when none`; every undecided type parses in its position.

**P1.8 Robustness** · T6, review focus 1
- Files: create `src/__tests__/text/robustness.test.ts`; fix only what it finds.
- Tests: every prefix of the spec example, 2,000 random edits of it and 2,000 random strings (fixed seed) never throw, and each finishes in under 2 seconds; a chain of 5,000 `and` terms gives one node with 5,000 parts.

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
- Tests: the same name on a `define` and an `evidence` gives `DUPLICATE_NAME` naming both lines; evidence without `.value` in a condition gives `TYPE_MISMATCH` that suggests `.value`; a citation, value set or recommendation used as a condition gives `TYPE_MISMATCH`; composed and decomposed forms of "é" are different names; `"A "` does not match `"A"`.

**P2.3 Engine evaluates `or` and `not`** · R-DL-5, spec section 7
- Files: modify `src/compile/types.ts` (`Expr`), `src/execute/execute.ts`, `src/execute/types.ts` (`TraceStep.form`).
- Build: add `{ form: 'any', args, location }` and `{ form: 'not', arg, location }`. Reuse `kleeneAny` from `src/recommendation.ts`. `any`: true if any part is true, supported by the true parts; else unknown with the union of causes; else false. `not` swaps true and false, and keeps support and causes. An undecided part still marks the whole result, as today. The JSON compiler still rejects both forms.
- Tests: all nine `any` combinations and three `not` cases, with exact causes and support; every part appears in the trace even when one decides; existing results are unchanged.

**P2.4 Conditions compiled** · R-CQL-3
- Files: create `src/text/lower-conditions.ts`.
- Produces: `lowerCondition(node: ConditionNode, names: NameTable): Expr`.
- Build: `true` becomes an empty `all`; `false` becomes `not` of an empty `all`; one `and` chain becomes one `all`. `location` is `file:line:column`.
- Tests: exact `Expr` for each node kind; `a and (b and c)` stays nested and `a and b and c` does not.

**P2.5 Evidence compiled** · spec 5.1
- Files: create `src/text/lower-evidence.ts`; modify `src/compile/types.ts`.
- Produces: `lowerEvidence(node: EvidenceNode, names: NameTable): QueryContract`.
- Build: `id` and `version` join as `id@version` to match today's identifiers. Replace the `JsonValue` members `admissible.episode`, `admissible.encounter` and `source` with typed members. Keep one adapter for the stages that still read the old shape and mark it `TEMPORARY P3.19`. Policy version `'1'` and `settles` give "not available yet".
- Tests: for the schematic, GERD and UTI programs, `experimentalNeedIdentity` gives the same `contractDigest` as the JSON version; `admit encounter any` matches the episode-only program's digest; the same value in `established when` and `refuted when` gives `EXCLUSIVE_BRANCH_OVERLAP`.

**P2.6 Codes, citations, findings, recommendations** · R-LANG-8, R-LANG-9
- Files: create `src/text/lower-declarations.ts`.
- Build: the `CompiledDeclaration`, `CompiledReference` and value-set forms the engine already takes. Recommendations bind applicability automatically; findings do not.
- Tests: `declarations`, `references` and `valueSets` equal the JSON compiler's for the R6 GERD program, ignoring `location`; a code from an undeclared code system is an error; a finding that does not name applicability gets no such dependency.

**P2.7 Undecided items and preview** · R-UND-1, R-UND-2, R-UND-3, R-UND-5, R-UND-6
- Files: create `src/text/undecided.ts`.
- Build: normal compilation reports each item as `UNDECIDED_ITEM`; preview gives today's `holes` and `markers`. An undecided item nobody uses is still reported, and still blocks publication.
- Tests: `markers`, `holes` and `publication: 'Blocked'` equal the JSON result for `source-preview` and the UTI draft; each of the five types works in its position and gives `TYPE_MISMATCH` elsewhere; no marker ever produces a patient question.

**P2.8 `compileText` complete** · R-DL-2, R-DL-3, R-DL-4, R-LANG-2, R-LANG-3, T7
- Files: create `src/text/compile.ts`; modify `src/index.ts` to export `compileText` and `compileTextPreview`.
- Build: join the parts, derive dependencies, sort them, reject loops as `CYCLIC_EXECUTION_DEPENDENCY` listing the full loop, and register the package. Report all independent errors in one run.
- Tests: the schematic program runs end to end; `A` → `B` → `C` → `A` lists all three names; T7 (300 shuffles of declarations give identical outputs); writing `state 'Approved'` is a syntax error.

**P2.9 CQL comparison package** · R-CQL-4, R-GUARD-2, T2
- Files: create `tools/ppl-cql-comparison/` at the repository root, from the trial; modify `.github/workflows/ppl-ci.yml`.
- Build: its own package and lock file. It imports the built library; the library never imports it. It may use JSON internally.
- Tests: T2 (every combination of `and`, `or`, `not` over true, false and unknown, nested two deep, matches official CQL); every condition in the converted programs, once free of `undecided`, compiles in official CQL.

**P2.10 Temporary converter and comparison tool** · T1
- Files: create `src/__tests__/support/convert/json-to-ppl.ts` and `src/__tests__/support/convert/compare.ts`. First line of each: `TEMPORARY: deleted in P5.7`.
- Produces: `jsonToPpl(program: object): string` and `compareProgram(json: object, text: string, scenarios: readonly object[]): readonly string[]`, where an empty list means equal.
- Build: comparison ignores positions and the fields in R-LANG-9, and nothing else. A field with no text form throws.
- Tests: the schematic program round-trips with no differences; changing one admitted kind in the text is reported as a difference; an unknown JSON field throws.

**P2.11 Convert the 15 programs and the UTI draft** · T1
- Files: create `try/programs/*.ppl`, `try/gerd/*.ppl`, and `src/__tests__/programs/*.ppl` for the 11 that live under `docs/` and for the UTI draft in `docs/superpowers/records/pathway-language/gap-analysis/uti-treatment/`.
- Build: generate each, then read it and tidy the layout. Leave the JSON files in place.
- Tests: `compareProgram` is empty for all 16, using every scenario that applies and, for UTI, the 16 patients built by `run.js`; the test fails if the number of programs is not 16.

---

## Phase 3: records and cases

**P3.1 Typed records** · R-REC-1, R-REC-2, R-REC-3, R-REC-4
- Files: create `src/record/types.ts`, `src/record/build.ts`.
- Build: `EvidenceRecord`, `Retraction`, `CoverageStatement`, `AcquisitionFailure`, `RejectedItem`, `EvaluationContext`, `Snapshot`. Each record field in `src/s1/payload.ts` (`REVISION_FIELDS`, `RETRACTION_FIELDS`) is a `Field<T>`, nested ones included. `unrecognized: readonly { name: string; text: string }[]`.
- Tests: types compile only with known fields; a built value is deeply frozen; two records that differ only in unrecognized text are not equal.

**P3.2 Typed entry point** · R-REC-1
- Files: create `src/record/bridge.ts` (`TEMPORARY P3.19`), `src/execute/from-records.ts`; modify `src/index.ts`.
- Produces: `executeFromRecords(input: { package; context; records; retractions; snapshot })` and `executePreviewFromRecords(…)`, with the same outputs as the raw-record functions.
- Build: the bridge turns typed values into what S1 reads today: absent becomes a missing member, and malformed becomes a value of the wrong kind.
- Tests: for all 13 scenarios, results equal the raw-record function's; T8 for each record field in turn (malformed or absent gives Unknown, never yes or no, when the field matters).

**P3.3 Cases: context and records** · R-CASE-1, R-CASE-2, spec 4.4
- Files: modify `src/text/grammar/Ppl.g4` (second entry rule `caseFile`); create `src/case/tree.ts`, `src/case/parse.ts`.
- Build: `case`, `program`, `subject`, `episode`, `encounter`, `snapshot`, `record Tuple { … }`, `malformed '…'`. Unknown episode or encounter is written with its cause, as in `episode unknown because Conflicting`.
- Tests: the spec 4.4 example parses; an omitted field is `absent`; a repeated field gives `REPEATED_CLAUSE` naming both lines; two cases with one name give `DUPLICATE_NAME`; an unknown field name is kept as unrecognized.

**P3.4 Cases: other statements** · R-CASE-5
- Files: modify the grammar, `src/case/tree.ts`, `src/case/parse.ts`.
- Build: `retraction`, `coverage`, `failure`, `rejected`, each with the members in `src/s6/gaps.ts` (`FORMATS`) and `src/s1/payload.ts`.
- Tests: one full example of each; each with a missing member keeps it `absent`; a second statement with the same ID and different content stays separate.

**P3.5 Cases: expected results and runner** · R-CASE-3, R-CASE-4
- Files: create `src/case/run.ts`.
- Produces: `runCase(node: CaseNode, pkg: CompiledPackage | PreviewPackage): { readonly passed: boolean; readonly differences: readonly CaseDifference[]; readonly notChecked: readonly string[] }`.
- Build: `expect` for evidence, defines, findings, recommendations and markers; value, causes and supporting records.
- Tests: a correct case passes; a wrong cause fails and shows both; expecting a rule the program lacks is an error; an unmentioned recommendation is listed in `notChecked`; a case with no `expect` does not pass.

**P3.6 Convert the 13 trial scenarios and 16 UTI patients** · T1
- Files: create `try/scenarios/*.pplcase`, `try/gerd/scenarios/*.pplcase` and `src/__tests__/programs/uti.pplcase`; add `scenarioToCase` to the temporary converter.
- Build: the UTI test also records the gap analysis's 45 expected drug results as typed data, with the 4 known mismatches marked.
- Build: the UTI test also records the gap analysis's 45 expected drug results as typed data, with the 4 known mismatches marked.
- Tests: for each, the text case and JSON scenario give equal outputs; the counts are 13 and 16.

**P3.7 Convert the 16 program examples** · T1
- Files: create `src/__tests__/programs/examples/`, holding a `.ppl` and, where the example runs records, a `.pplcase`; modify `src/__tests__/program-examples.test.ts`.
- Build: apply each JSON patch once, then convert the result. Compile-failure examples expect the matching new code and rule name. If text cannot express an example's mistake, list it with the reason.
- Tests: 16 accounted for, converted or listed; expected results match the originals.

**P3.8 Generator for evidence fixtures** · R-CASE-6
- Files: create `src/__tests__/support/convert/fixtures-to-ts.ts` (temporary) and `src/__tests__/conformance/*.fixtures.ts` (generated once, then ordinary files), grouped by the stage each fixture tests.
- Build: typed records and typed expected facts. No text blobs.
- Tests: 169 fixtures out for 169 in; for each, the number of expected facts matches the original.

**P3.9 Fixture tests use typed data** · R-CASE-6, R-EDGE-4
- Files: modify `src/__tests__/support/fixture-runner.ts`, `src/__tests__/fixtures.test.ts` and other tests that read fixture files.
- Build: run from the generated data. The 12 canonicalization fixtures move to phase 4: list each with the identity test that will replace it, in `src/__tests__/conformance/README.md`.
- Tests: the number of checked facts equals the count before the change; changing one expected fact makes the suite fail.

**P3.10 Stage S1 typed** · R-REC-2, R-REC-3, T8
- Files: modify `src/s1/types.ts`, `src/s1/payload.ts`, `src/s1/resolve.ts`, `src/record/bridge.ts`.
- Build: S1 reads `EvidenceRecord` and `Retraction`. Digests must not change yet, so build the old digest input from the typed record inside `payload.ts`.
- Tests: fixture results and digests are unchanged; the S1 tests pass with typed input.

**P3.11 Stages S2 and S3 typed**
- Files: modify `src/s2/*`, `src/s3/*` and their tests.
- Build: the episode, encounter and kind rules become typed settings, not compared JSON shapes.
- Tests: fixture results unchanged; no `JsonValue` left in either folder.

**P3.12 Stages S4 and S5 typed**
- Files: modify `src/s4/*`, `src/s5/*` and their tests.
- Tests: as P3.11.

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
- Tests: parse then write then parse gives an equal tree for every converted case and for each assessment statement, including quotes, backslashes, line breaks and non-English text.

**P3.17 `try:ppl` uses text**
- Files: modify `src/try/try-ppl.ts`, `src/__tests__/try-ppl.test.ts`, `try/README.md`, `try/gerd/README.md`.
- Build: `--program x.ppl --scenario y.pplcase [--case "name"] [--full]`. Remove `--json`. Print each diagnostic as `file:line:column code message` with the source line. Exit codes stay the same. Read files as strict UTF-8.
- Tests: each exit code; a `.json` argument gives a clear message; invalid UTF-8 is an input error.

**P3.18 Assessment commands use text**
- Files: modify `src/try/try-assess.ts`, `src/__tests__/try-assess.test.ts`, `try/assess/*`.
- Build: the workflow's request, response, registry, snapshot and actor files become `.pplcase`.
- Tests: the full request, respond, re-evaluate sequence works from an empty folder; a hand-edited file is rejected exactly as today.

**P3.19 Remove the record bridge**
- Files: delete `src/record/bridge.ts`; modify `src/index.ts` and anything marked `TEMPORARY P3.19`.
- Build: the raw-record functions leave the public API. `JsonValue` remains only in the old compiler and `canonicalJson`.
- Tests: a search for `TEMPORARY P3.19` finds nothing; the full suite passes.

---

## Phase 4: identity

**P4.1 CBOR encoder** · R-ID-1, R-ID-2, R-ID-3
- Files: create `src/identity/encode.ts` with `encodeId` and `idHash(value: IdValue): string` (SHA-256, lower-case hex).
- Build: text, booleans, null, arrays and text-keyed maps only. Shortest lengths; map keys sorted by their encoded bytes. No new dependency.
- Tests: the RFC 8949 Appendix A examples for these types; key order does not matter; `["ab","c"]` and `["a","bc"]` differ; numbers, `undefined` and lone surrogates throw; lengths 23, 24, 255, 256 and 65,536 encode correctly.

**P4.2 What must share an identity** · R-ID-5, R-ID-6, T9
- Files: create `src/__tests__/identity/partition.test.ts`.
- Build: a table of pairs for contracts, questions, records, requests, answers and snapshots, each marked "same" or "different" by **today's** functions. Include reordered sources and codes, duplicate codes, changed kinds, changed episode rule, spacing, comments and declaration order, and the cases from the 12 canonicalization fixtures.
- Tests: the whole table passes before any identity changes.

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
**P5.4 Stage tests** — `s1` to `s7`, `identity`, `query-need`, `canonical-json` (replaced by P4.1 tests)
**P5.5 Execution and preview tests** — `execute`, `raw-*`, `preview-evaluate`, `recommendation-*`, `episode-scope`
**P5.6 Assessment tests** — `assessment-*`

For P5.2 to P5.6:
- Files: the named files in `src/__tests__/`; helpers in `src/__tests__/support/programs.ts`, created by whichever slice runs first.
- Build: replace JSON programs and edits to them with small text programs. Prefer a full short program to text substitution.
- Tests: report tests before, after and dropped; undo one compiler check per file and confirm that a moved test fails.

**P5.7 Delete the JSON compiler** · spec 4.1
- Files: delete `src/compile/compile.ts` and `src/__tests__/support/convert/`; modify `src/index.ts`, `src/compile/types.ts`, `src/s1/types.ts`, `src/s1/payload.ts`.
- Build: `compileText` and `compileTextPreview` are the only compilers. Remove `JsonValue`, `canonicalJson` and `jsonValueProblem`.
- Tests: the build has no unused exports from the old path; passing an object to `compileText` is a type error.

**P5.8 Files, dependency and CI** · R-EDGE-3, R-EDGE-4
- Files: remove the 21 JSON files in `try/`; remove `canonicalize` from `package.json`; modify `.github/workflows/ppl-ci.yml`.
- Build: the CI steps that check historical JSON records stay only if they do not need the library; remove the canonicalization cross-check. Do not touch JSON under `docs/`.
- Tests: `npm ci`, build and suite pass; CI passes on the branch.

**P5.9 The guard** · R-GUARD-1, R-EDGE-1, T17
- Files: create `src/__tests__/no-json.test.ts`.
- Build: search `src/` and `try/` for `.json` files, `JSON.parse`, `JSON.stringify`, `JsonValue`, `canonicalize` and JSON imports. No allow-list beyond this test file. Also check the public API: no function accepts `unknown`, `any` or `object` as a program or a record.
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

**P6.2 Print them** · R-FIX-3, R-DL-6
- Files: modify `src/try/try-ppl.ts`.
- Build: default output lists each evidence item's records by status and reason. `--full` adds the chain from result to rules, evidence, records and citations.
- Tests: Denied with Indeterminate prints the Indeterminate record; `--full` for a proposed recommendation names its citation.

**P6.3 Policy version 1: "indeterminate" blocks "no"** · R-FIX-4, T13
- Files: modify `src/text/lower-evidence.ts`, `src/s6/base.ts`, `src/s6/materiality.ts`, `src/compile/types.ts`.
- Build: `explicit-assertion` version `'1'`. A base "no" with any admitted, current record of class `NonInformative` becomes Unknown(InsufficientEvidence). A possible such record does the same and adds its own causes. Version `'0'` is unchanged.
- Tests: T13 under version 1, and today's results under version 0; Affirmed with Indeterminate stays yes; a criterion of `refuted when assertion = 'Indeterminate'` can still give "no".

**P6.4 `settles` compiled** · R-FIX-1
- Files: modify `src/text/lower-evidence.ts`, `src/identity.ts`, `src/compile/types.ts`.
- Build: causes `missing`, `conflicting`, `invalid`, `inadmissible`, `indeterminate`. Part of the contract identity. Required in `ask` under version 1.
- Tests: an empty list, a repeat and an unknown cause are errors; changing the list changes the contract identity, and reordering it does not; `settles` under version 0 is an error.

**P6.5 Ask only when an answer can settle it** · R-FIX-1, T10
- Files: modify `src/need.ts`, `src/assessment.ts`.
- Build: a question exists only if every current cause is listed in `settles` and no relevant gap exists. Otherwise the result has `cannotAsk` with what must be corrected.
- Tests: Conflicting with and without `conflicting` listed; an incomplete source gives no question and names the source; an empty chart with complete coverage gives one.

**P6.6 Answer carries the records it settles** · R-FIX-1
- Files: modify `src/assessment.ts`, `src/assessment-record.ts`, `src/record/types.ts`, `src/case/assessment.ts`.
- Build: the engine, not the person answering, puts the list (key, revision, digest) in the request. It is part of the answer's fingerprint.
- Tests: the list equals the records behind the unknown; an answer with a different list is rejected; writing and reading it keeps it equal.

**P6.7 Settled records stop counting** · R-FIX-1, T10, review focus 5
- Files: modify `src/s4/select.ts`, `src/s6/base.ts`, `src/s6/causes.ts`, `src/account.ts`.
- Build: a record on an accepted answer's list, with the same digest, is set aside as "settled by provider answer". Everything else counts normally.
- Tests: T10, one per cause; a later disagreeing record gives Conflicting; a record changed after the question was asked still counts; an answer to one evidence item never settles another.

**P6.8 Move programs to version 1** · R-FIX-1, R-FIX-4
- Files: modify every `.ppl` in `try/` and `src/__tests__/programs/`; remove version `'0'` from the compiler and engine.
- Build: list each case whose expected result changes, with the rule that explains it.
- Tests: the full suite; version `'0'` gives an error that names version `'1'`.

**P6.9 What matters** · R-FIX-5, T15
- Files: create `src/matters.ts`.
- Produces: `matters(result: Expr, open: readonly string[], known: ReadonlyMap<string, boolean>): ReadonlySet<string> | 'tooMany'`.
- Build: the definition of "matters" in R-FIX-5. Above 20 open items, return `'tooMany'`.
- Tests: `false and X`: X does not matter; `true and X`: it does; `X or not X`: it does, because settling it turns unknown into yes; `A and B`, both open: both do; 21 open items give `'tooMany'`.

**P6.10 Undecided only where it matters** · R-FIX-5, R-UND-2, T14
- Files: modify `src/execute/execute.ts`, `src/recommendation.ts`, `src/execute/types.ts`.
- Build: the four-row table in R-FIX-5. If `'tooMany'`, treat the item as mattering.
- Tests: T14, one per row, for a finding and a recommendation; the UTI draft should now match all 45 results the gap analysis expected (41 today). P3.6 records those 45 in the UTI test. If any differ, report them and do not adjust the expectation.

**P6.11 Questions only where they matter** · R-FIX-6, T15
- Files: modify `src/need.ts`, `src/assessment.ts`.
- Build: also require that the evidence matters to a recommendation or finding. If `'tooMany'`, ask.
- Tests: no question when applicability is false; no question for unused evidence; a question for `A or not A` with A unknown.

**P6.12 Recommendations that can never be proposed** · R-FIX-2, R-DL-7, T11
- Files: create `src/text/analyze.ts`; modify `src/text/compile.ts`.
- Build: try every true/false combination of the evidence and undecided items behind each recommendation. Evidence with the same contract identity is one item. `RECOMMENDATION_NEVER_PROPOSED` is an error that names the clauses in conflict. Above 20 items, `ANALYSIS_LIMIT` warning.
- Tests: the same condition as indication and exclusion; as requirement and exclusion; opposite conditions; an exclusion that is always true; an undecided indication gives no error; 20 items finish in under 2 seconds; 21 give the warning.

**P6.13 Evidence that can never match** · R-FIX-2, T11
- Files: modify `src/text/analyze.ts`.
- Tests: an empty value set and no admitted kind each give `EVIDENCE_NEVER_MATCHES` at that clause; undecided evidence does not.

**P6.14 Warnings** · R-FIX-2, T11
- Files: modify `src/text/analyze.ts`.
- Build: `CONDITION_CONSTANT`, `CLAUSE_NO_EFFECT`, `UNUSED_DECLARATION`. Warnings never stop compilation.
- Tests: one positive and one negative each; no converted program gains a warning without a written reason.

**P6.15 Citations checked** · R-FIX-7, T16
- Files: create `src/text/citations.ts`; modify `src/text/compile.ts`, `src/try/try-ppl.ts`.
- Build: `compileText(sourceText, fileName, options?: { documents?: ReadonlyMap<string, string> })`; the library still opens no files. Codes `CITATION_HASH`, `CITATION_LINES`, `CITATION_QUOTE` (errors); `CITATION_NOT_CHECKED`, `CITATION_MISSING` (warnings). `try:ppl` gains `--documents <folder>`.
- Tests: T16; a quote that is right except for spacing is still an error; a document with Windows line endings is hashed as given.

**P6.16 What blocks publication** · R-UND-2, R-FIX-7
- Files: create `src/publication.ts`.
- Produces: `publicationBlockers(result: TextCompileResult | TextPreviewResult): readonly PplDiagnostic[]`.
- Build: errors, undecided items and unchecked citations. Print it in `try:ppl`.
- Tests: one per kind; a clean program gives an empty list; the message never says "approved" or "safe".

---

## Phase 7: documents

**P7.1 Library README** · R-FIX-9, R-EDGE-2
- Files: `README.md`, `try/README.md`.
- Build: describe the text language, how to run it, every diagnostic code, current limits, and that stored programs are kept as text. Correct line 495: episode-only admissibility is implemented. Keep "not for patient care".
- Tests: every command shown runs; every code in `PplCode` is listed, checked by a script.

**P7.2 RFC and contracts** · spec section 11
- Files: the RFC, the first-program contract, the evidence contract and the Stage A specification under `docs/superpowers/`.
- Build: a dated note at each replaced passage, pointing to the spec. Do not rewrite history.
- Tests: a script confirms each row of the spec's section 11 table has its note.

**P7.3 Effect on the other PPL plans** · spec section 11
- Files: create `docs/superpowers/records/pathway-language/foundation/effect-on-other-plans.md`.
- Build: search the authoring-validation, composition and provider-assessment documents for JSON assumptions. List each slice to change, retire or keep. Do not edit those branches; the owner decides.
- Tests: every slice in the authoring-validation tracker has one line.

**P7.4 Final check**
- Files: create `docs/superpowers/records/pathway-language/foundation/completion.md`.
- Build: for every `R-` and `T` item in the spec, name the test that proves it. For each fix in phase 6, undo it in an isolated copy and confirm its test fails. Rerun the capability checks from the gap analysis.
- Tests: no requirement lacks a passing test. Anything open is listed plainly.
