# Acceptance cases

Each case has one owning slice, which must produce the evidence, and one integration gate ([ROADMAP.md § Gates](ROADMAP.md#gates)). Classes: `positive`, `negative`, `fault` (a seeded defect the check must catch), `independence`, `human`, `spec` (a property of a specification artifact). **None of these cases has passed.** Every one is future work.

A case is evidenced only by a check that has been shown to fail on the defect it guards against (EXECUTE § 5).

## Specification

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-P01 | Every fact in SPEC § 1 is re-verified with path:line at the A0 base, and every discrepancy (e.g. README:495 vs :379 on episode-only admissibility) is listed rather than resolved | spec | AV-A0 | G-SPEC | A0 inventory table, one row per fact with status `confirmed`/`differs`/`not found` |
| AVC-P02 | Every A1 example uses only constructs the compiler accepts at `ppl-core-v0`; every example has a JSON counterpart that compiles; no example needs time, choice, `any`/`not` or a second record model | spec | AV-A1 | G-SPEC | Each JSON counterpart compiled with `experimentalCompile`/`…Preview` and the result recorded |
| AVC-L11 | The grammar has no production for a construct the compiler rejects as unsupported, and every compiler-accepted program construct has exactly one production | spec | AV-A2a | G-SPEC | Construct-to-production table covering every `compile.ts` construct with its line |
| AVC-L12 | The lowering is total over the grammar, and every lowered JSON Pointer maps to a span; the identity rule says which representation feeds which digest | spec | AV-A2b | G-SPEC | Lowering table; source-map rule; worked lowering of both programs in `programs/` |
| AVC-P03 | The case and expectation contracts express every outcome class in SPEC § 6.4 with a worked example, and an expectation cannot be expressed in the case file | spec | AV-A3 | G-SPEC | Example per class; schema excerpt showing separation |
| AVC-P04 | The comparison specification has one worked example each for mismatch, failed execution, invalid submission, incomplete expectation and unsupported comparison, plus a pass | spec | AV-A4 | G-SPEC | Six worked examples with input fingerprints and report lines |
| AVC-P05 | The boundary record compares at least three options against every SPEC § 7 safeguard, and states what each exposes given AD-1 | spec | AV-A5a | G-SPEC | Option-by-safeguard table |
| AVC-P06 | The screen-state model gives each of the eight distinguished states (SPEC § 7) its own visual and textual treatment, and has a transition for stale results | spec | AV-A5b | G-SPEC | State table and transitions |
| AVC-P07 | Each K1c pattern classification is mapped to an AV language status (`in-language`, `gap-recorded`, `deferred-to-Composition`), and no completeness claim exceeds K1c's evidence | spec | AV-A6 | G-K1C | Mapping table with K1c row references at a pinned commit |

## Language and compilation

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-L07 | Unterminated string, invalid character, reserved word used as identifier and non-UTF-8 input each produce a lexical diagnostic with exact line/column; oversize input is rejected at the configured limit | negative | AV-B1a | G-LANG | Tests per input with expected code and span |
| AVC-L03 | An expression the grammar declares ambiguous (per A2a's ambiguity rules) is rejected with a diagnostic naming the rule; its disambiguated form parses | negative | AV-B1b | G-LANG | Test pair: ambiguous rejected, explicit form accepted |
| AVC-L08 | A file without a language-version header, or with an unknown version, is rejected before parsing declarations | negative | AV-B1c | G-LANG | Tests for missing, unknown and valid versions |
| AVC-L09 | An unknown declaration keyword, a duplicate declaration ID and a missing required clause each give a declaration-level diagnostic with the span of the offending declaration | negative | AV-B1c | G-LANG | Tests with expected code and span |
| AVC-L01 | A valid native program compiles through the existing `compile()` and yields a package that the existing executor accepts | positive | AV-B2 | G-LANG | Native schematic program compiled and executed on an existing scenario |
| AVC-L04 | Writing an unsupported construct (e.g. a choice, `any`, a time window) gives `UNSUPPORTED_CONSTRUCT` or a parse error naming it; it never disappears from the lowered program | fault | AV-B2 | G-LANG | Test per construct; fault: a lowering that drops the node is detected |
| AVC-L05 | A native program with holes fails normal compilation with one `UNRESOLVED_AUTHORING_HOLE` per hole and is `Blocked` in preview; no API reports it complete | negative | AV-B2 | G-LANG | Native GERD program: normal and preview results |
| AVC-L02 | An invalid program's diagnostic points at the correct source line and column range (not only a JSON Pointer) | negative | AV-B3 | G-LANG | Tests for each compiler diagnostic code reachable from native source |
| AVC-L06 | Syntactically valid semantic errors (undefined reference, type mismatch, cycle, context reference at the wrong position) are detected with spans | negative | AV-B3 | G-LANG | Tests per error |
| AVC-L13 | Diagnostics never modify the program: source bytes and program fingerprint are identical before and after compile and diagnosis, and no API applies a suggested fix | negative | AV-B3 | G-LANG | Byte comparison; API surface check |
| AVC-L10 | A compiler diagnostic whose pointer has no source-map entry is reported at the enclosing declaration span, flagged `unmapped`, never dropped | fault | AV-B3 | G-LANG | Fault: delete a source-map entry; diagnostic still reported and flagged |

## Semantic compatibility

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-S05 | The equivalence harness detects a seeded lowering difference (changed enum value, dropped exclusion, reordered `all` operands where order is semantic) | fault | AV-B4a | G-EQUIV | Each seeded fault reported as non-equivalent |
| AVC-S01 | Each accepted JSON program in scope has a native translation whose lowering is RFC 8785-equal to the historical source | positive | AV-B4b | G-EQUIV | Per-program equality table |
| AVC-S02 | Changing one meaningful condition in a native program changes the affected outcomes exactly as predicted before execution | positive | AV-B4b | G-EQUIV | Predictions committed first; actual change matrix |
| AVC-S03 | Comment, whitespace and independent declaration-order edits leave the lowered program and every outcome unchanged | independence | AV-B4b | G-EQUIV | Byte-identical lowering and results |
| AVC-S04 | Need keys, contract digests and assessment descriptor digests are identical for native and historical programs | positive | AV-B4b | G-EQUIV | Digest comparison table |
| AVC-S06 | Preview compilation of native and historical programs yields identical markers and diagnostics (codes and pointers) | positive | AV-B4b | G-EQUIV | Comparison over all holed programs |
| AVC-S07 | Differential execution over existing scenarios and examples gives identical evidence, causes, Findings, Recommendations and provenance IDs | positive | AV-B4b | G-EQUIV | Per-scenario equality |

## Testing independence

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-I07 | Reordering cases in the collection changes no case's imported identity: per-ID case fingerprints and the collection's ID set are identical (import half of the original I07; the execution half is AVC-I13) | independence | AV-B5 | G-TEST | Shuffled collection; identical per-ID fingerprints; fault: an importer that derives identity from position is caught |
| AVC-I09 | Duplicate case IDs, empty IDs and expectations naming unknown case IDs are rejected at import with distinct diagnostics | negative | AV-B5 | G-TEST | Tests per input |
| AVC-I01 | Changing the expectation file cannot change actual outcomes: actual-results bytes are identical | independence | AV-B6 | G-TEST | Two runs with different expectations; byte-identical actuals |
| AVC-I02 | Changing a case's evidence changes its actual outcome | positive | AV-B6 | G-TEST | Before/after actuals |
| AVC-I13 | Execution results are keyed and reproduced by stable case ID: reordering the collection gives byte-identical per-ID actual results (execution half of the original I07) | independence | AV-B6 | G-TEST | Shuffled run; identical per-ID actuals; negative control: a test-only executor that keys results by positional index is caught |
| AVC-C11 | Changing the committed predictions or the submission binding changes no actual-result byte | independence | AV-B6 | G-TEST | Two runs, different predictions and bindings; byte-identical actuals |
| AVC-C12 | The executor has no source-attachment input: actual results for one program, case collection and configuration are byte-identical whatever English source accompanies the submission | independence | AV-B6 | G-TEST | API check plus two runs with different sources |
| AVC-I04 | The executor API has no expectations parameter; a configuration that names an expectation file is rejected | fault | AV-B6 | G-TEST | Type-level check plus runtime rejection test |
| AVC-U05 | A provider assessment response affects a Finding only through validated evidence and reevaluation, never by setting it directly | negative | AV-B6 | G-TEST | Case with a response; trace shows the `s-assess` record feeding the query |
| AVC-I05 | A case with no expectations, or with expectations for only some targets, is never reported as passed | fault | AV-B7 | G-TEST | Fault: comparator variant treating missing as matched is caught |
| AVC-I06 | Actual outputs without expectations are listed as `untested` | negative | AV-B7 | G-TEST | Report lines |
| AVC-I08 | Expectations bound to a different program fingerprint or case fingerprint are reported `incompatible`, never compared | negative | AV-B7 | G-TEST | Stale-pair tests |
| AVC-I10 | The same inputs give a byte-identical report across runs and Node versions 22 and 24 | positive | AV-B7 | G-TEST | Two-run and two-runtime hash comparison |
| AVC-I11 | Expectations marked `generated-from-actual` are refused for author-validation submissions | negative | AV-B7 | G-TEST | Test |
| AVC-I12 | A submission declaring a Recommendation without any Recommendation expectation is `incomplete`, not passed | negative | AV-B7 | G-TEST | Test |
| AVC-U01 | Missing evidence (`Unknown`/`Missing`) and explicit negative evidence (`False`) are distinct comparison targets; expecting one never matches the other | negative | AV-B7 | G-TEST | Cross-expectation tests |
| AVC-R01 | A Recommendation expected `Proposed`/`ELIGIBLE` matches when the evaluator proposes it | positive | AV-B7 | G-TEST | Case on an existing Recommendation program |
| AVC-R02 | A Recommendation whose authored conditions require `Withheld` or `Unresolved` is compared on disposition and reason, and an expected `Proposed` produces a mismatch | negative | AV-B7 | G-TEST | Tests |
| AVC-C08 | An actual target with no bound expectation is listed `untested` with its declaration ID, and the case is not passed | negative | AV-B7 | G-TEST | Report lines; fault: a comparator that skips unbound actuals is caught |
| AVC-R03 | Flipping one prerequisite or exclusion input changes the disposition as predicted | positive | AV-B7 | G-TEST | Predicted change matrix |

## Prediction commitment, binding and revisions

Cases for [SPEC.md § 6.7–6.10](SPEC.md#67-prediction-commitment-stage-1). Added by Repair 1 of the planning package (F1); AVC-C17–C32 added by Repair 2 (R1), which governs through [SPEC.md § 6.10](SPEC.md#610-prediction-eligibility-and-accuracy-accounting).

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-C01 | A prediction commitment (source, cases, expected outcomes, citations, rationale, author-chosen case and target IDs) is valid and fingerprinted with no program, compiled package, program fingerprint, result or compiler/runtime-generated ID present or required | spec | AV-A3 | G-SPEC | Worked commitment made before any program exists; schema shows no program-dependent field |
| AVC-C02 | Late binding succeeds: a binding made after the program exists maps every target by direct ID match or explicit author mapping and records source, prediction, case, program and configuration fingerprints before any execution | positive | AV-B9 | G-TEST | Binding artifact; ordering evidence (binding fingerprint recorded before the execution record) |
| AVC-C03 | Binding leaves the predictions byte-identical: the prediction fingerprint before and after binding is the same | independence | AV-B9 | G-TEST | Fingerprints before/after |
| AVC-C04 | A prediction altered during binding (any expected value, scope, citation or target ID changed) is detected and the binding refused | fault | AV-B9 | G-TEST | Fault: a binder that rewrites one expected value is caught |
| AVC-C05 | Results produced by a program revision other than the bound program fingerprint are `incompatible`, never compared | negative | AV-B9 | G-TEST | Wrong-revision test |
| AVC-C06 | A case whose evidence changed after binding invalidates the binding for that case; its results are `incompatible` until a new binding revision | negative | AV-B9 | G-TEST | Changed-case test |
| AVC-C07 | A predicted target with no matching declaration and no explicit mapping is reported `missing target`; the expectation is retained and never dropped | negative | AV-B9 | G-TEST | Missing-target test |
| AVC-C09 | Ambiguous mappings (one target to several declarations) and duplicate mappings (several targets to one declaration, or one target mapped twice) are refused with distinct diagnostics | negative | AV-B9 | G-TEST | Tests per input |
| AVC-C10 | A mapping change after execution creates a new binding revision, marks earlier results stale, and keeps the earlier binding, results and report viewable | negative | AV-B9 | G-TEST | Revision chain; stale marker on old results |
| AVC-C13 | After a program correction with the original baseline unchanged, both the original first-execution evidence and the corrected-program evidence are retained; the original failed report stays linked as predecessor and still shows its mismatches | positive | AV-B9 | G-TEST | Revision chain with both reports; measure 1 unchanged after the correction |
| AVC-C14 | A post-execution revision (category C) is recorded with its reason (*expectation correction* or *changed interpretation*) and is excluded from original independent accuracy; it is distinguishable from a program correction, a changed case and a mapping change | negative | AV-B9 | G-TEST | Report shows revision categories and reasons; measures 1–2 count baseline items only |
| AVC-C15 | Execution requested before a prediction commitment and a binding exist for the submission is refused by the submission pipeline, and nothing is executed | negative | AV-B9 | G-TEST | Refusal test; executor never invoked |
| AVC-C16 | A program declaring a Recommendation whose predictions contain no bound Recommendation expectation for it is `incomplete`, never passed, even when every other expectation matches | negative | AV-B9 | G-TEST | Test |
| AVC-C17 | A single prediction set designated and locked before Q₀, with verified ordering evidence, is category A and counts toward original independent accuracy | positive | AV-B9 | G-TEST | Classification output on a recorded sequence L → Q → B → E |
| AVC-C18 | Several pre-authorship drafts followed by one explicitly locked baseline: only the baseline's items are category A; drafts keep provenance and add no observations | positive | AV-B9 | G-TEST | Sequence P1 → P2 → P3 → L → Q → B → E; one observation per case×target |
| AVC-C19 | A prediction changed after the first program draft but before any execution is category B: preserved, bound only in the revised track, excluded from measures 1–2 | negative | AV-B9 | G-TEST | Sequence L → Q → P′ → B → E; measure 1 uses L |
| AVC-C20 | A prediction changed after compiler feedback on the trial program but before any evaluation result is category B and excluded | negative | AV-B9 | G-TEST | Sequence with a compile record before the revision |
| AVC-C21 | A prediction changed after an actual outcome was observed is category C with its reason, preserved and excluded | negative | AV-B9 | G-TEST | Sequence L → Q → B → E → P′ |
| AVC-C22 | An attempt to designate a second baseline, to lock a baseline at or after Q₀, or to bind a non-baseline item into the original track is refused or detected | fault | AV-B9 | G-TEST | Fault: a binder accepting a replacement baseline is caught |
| AVC-C23 | The unchanged baseline re-bound to a corrected program yields a separate after-correction measure; earlier bindings, results and measure 1 are preserved | positive | AV-B9 | G-TEST | Two bindings, two result sets, measure 1 identical before and after |
| AVC-C24 | A revised expectation that turns an earlier mismatch into a match passes in the revised track while the original mismatch stays visible and measure 1 is unchanged (contrasting control) | negative | AV-B9 | G-TEST | Report showing both tracks for the same case×target |
| AVC-C25 | A case removed from the collection or a target remapped after a mismatch stays in the original denominator with its original outcome and an explicit status and reason | negative | AV-B9 | G-TEST | Denominator count unchanged; status `withdrawn` or `remapped` listed |
| AVC-C26 | A revision with the same case and target ID as an original item has its own revision identity and predecessor link and never overwrites the original item | negative | AV-B9 | G-TEST | Identities of both items; original unchanged |
| AVC-C27 | A baseline whose git order precedes the first program commit but whose disclosure or facilitator record shows earlier authorship is `not-independent`; no original independent accuracy is claimed | negative | AV-B9 | G-TEST | Classification with the disclosure input; report label |
| AVC-C28 | Missing or contradictory ordering evidence makes independence `unverified`; the report claims no original independent accuracy and says so | negative | AV-B9 | G-TEST | Tests for missing and contradictory evidence |
| AVC-C29 | Running a category B revision for exploratory testing produces results labelled exploratory, kept separate from original trial results | negative | AV-B9 | G-TEST | Report sections; measure 1 unaffected |
| AVC-C30 | A comparator or report variant that counts a category B or C item toward original independent accuracy is detected | fault | AV-B9 | G-TEST | Negative control: seeded variant caught by a test asserting measure 1 over baseline items only |
| AVC-C31 | The A3 formats express baseline designation and lock, drafts, revision identity, predecessor, category, reason, program and case versions, binding revision, `resultsObserved`, `originalEligible`, disclosure and facilitator records, with one worked example per category | spec | AV-A3 | G-SPEC | Format excerpts; worked examples for drafts and categories A, B and C |
| AVC-C32 | The A4 comparison specification defines the four separate measures and the fixed denominator, with a worked example in which a revised expectation passes but measure 1 does not improve | spec | AV-A4 | G-SPEC | Worked example with exact values |
| AVC-I03 | Changing only the attached source keeps actual-result bytes identical, changes the submission provenance (source fingerprint), invalidates the stale source association of earlier reports, and changes no rule | independence | AV-B9 | G-TEST | Two submissions; actual bytes equal; provenance diff limited to the source fingerprint; earlier report marked superseded for its source |

Case AVC-C08 (unexpected actual target) is in the testing table under AV-B7 and AVC-C11/C12 under AV-B6, because those slices own the behavior.

## Native test-execution convergence

Added by Repair 1 (F5). Owned by AV-B10, after both the language lane (B4b) and the testing lane (B9).

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-N01 | A native `.ppl` program runs end to end through the testing pipeline (import, binding, executor, comparison, report) and its CLI, using the approved native compiler and the existing evaluator, with results equal to the same pipeline over its lowered JSON | positive | AV-B10 | G-NATIVE | Two runs; equal actuals and comparison outcomes |
| AVC-N02 | The submission records the native program fingerprint (SHA-256 of the `.ppl` bytes) as the program identity, and the lowered-JSON fingerprint separately; neither replaces the other | fault | AV-B10 | G-NATIVE | Fault: swapped fingerprints are detected |
| AVC-N03 | For every accepted program in G-EQUIV scope, the testing pipeline gives identical comparison results for the historical JSON and its native translation over the same cases and predictions | positive | AV-B10 | G-NATIVE | Per-program comparison table |
| AVC-R05 | Every explanation and diagnostic in a native report cites the correct file, declaration, line/column span, evidence record IDs and program binding; faults (wrong span, wrong evidence ID, wrong declaration with a matching label, wrong source revision, swapped fingerprints, stale compiled program) are each detected | fault | AV-B10 | G-NATIVE | One test per fault, each shown failing; no fabricated compiler output |

## Uncertainty and explanation

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-U02 | Conflicting evidence stays visible in the report with both supporting and refuting record IDs | positive | AV-B8 | G-TEST | Rendered report excerpt |
| AVC-U03 | Insufficient coverage is distinguishable from missing evidence in the report | positive | AV-B8 | G-TEST | Rendered excerpt |
| AVC-U04 | An authoring hole is presented as an authoring omission, never as patient uncertainty | negative | AV-B8 | G-TEST | Rendered excerpt for a preview run |
| AVC-R04 | Each rendered explanation cites exactly the evidence record IDs and declaration locations that the supplied evaluator trace references; rendering invents nothing (render half of the original R04; native span verification is AVC-R05) | positive | AV-B8 | G-TEST | Trace-to-report comparison; fault: a renderer that substitutes a wrong ID is detected |

## Author guide

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-P08 | Every grammar production has at least one guide example; every example compiles (or fails with its documented diagnostic), checked by a script | positive | AV-C1 | G-AUTHOR | Script output over all guide examples |

## UI

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-X08 | Oversize files and executions over the time limit are rejected with a clear error, and nothing is executed partially | negative | AV-C2a | G-UI | Tests at the boundary |
| AVC-X09 | The execution boundary performs no database write and no outbound network call | fault | AV-C2a | G-UI | Test with DB/network clients stubbed to throw |
| AVC-X07 | With the feature flag off, the route and operations are unreachable | negative | AV-C2b | G-UI | Request with flag off is refused |
| AVC-X01 | Invalid input (bad PPL, malformed cases, mismatched expectations) can never produce a successful report | negative | AV-C3 | G-UI | UI tests per invalid input |
| AVC-X10 | Compiler diagnostics appear at the reported source line in the page | positive | AV-C3 | G-UI | UI test |
| AVC-X02 | A failed execution is visibly different from a mismatch | negative | AV-C4 | G-UI | UI test |
| AVC-X03 | Every displayed result shows the submission fingerprints it belongs to | positive | AV-C4 | G-UI | UI test |
| AVC-X04 | Editing any input invalidates the displayed results until re-run | negative | AV-C4 | G-UI | UI test |
| AVC-X05 | A deliberately wrong expected result produces a visible mismatch end to end | fault | AV-C5 | G-UI | End-to-end test |
| AVC-X06 | A deliberately wrong PPL program cannot get a false success by omitting the affected outcome from its expectations | fault | AV-C5 | G-UI | End-to-end test: report is `incomplete` or `mismatch` |

## Human validation

| ID | Case | Class | Owner | Gate | Evidence required |
|---|---|---|---|---|---|
| AVC-H06 | The selected plan is shown absent from the corpus manifest, K1b inventory, fixtures, PAL artifacts and accepted demonstrations, and its selector is not the author | human | AV-D1 | G-TRIAL | Exposure check record |
| AVC-H02 | The original baseline (stage 1) is designated and locked before PPL authorship begins (SPEC § 6.10, Q₀), and the submission binding (stage 2) precedes any execution of that submission | human | AV-D2 | G-TRIAL | Ordering evidence: content fingerprints, git ancestry and the binding record, with author disclosure and facilitator record; a timestamp alone is not accepted |
| AVC-H09 | The author's disclosure states whether any PPL authorship for the trial source preceded the baseline lock, and the facilitator records whether the lock happened before program work; the reviewer derives the independence status (`verified`, `not-independent`, `unverified`) from these and git ancestry | human | AV-D2 | G-TRIAL | Signed disclosure; facilitator record; reviewer's derivation |
| AVC-H05 | Assistance received and prior exposure to PPL materials are disclosed by the author | human | AV-D2 | G-TRIAL | Signed disclosure in the record |
| AVC-H01 | The author submits and runs without implementation assistance; any assistance is logged | human | AV-D3 | G-TRIAL | Facilitator log |
| AVC-H03 | Each correction is a new revision with its category (program correction, B or C revision, case change, mapping change), and earlier mismatches remain viewable | human | AV-D3 | G-TRIAL | Revision chain with categories |
| AVC-H04 | Unsupported requirements and authoring difficulties are recorded in the author's words | human | AV-D4 | G-TRIAL | Author record |
| AVC-H10 | The author's assessment reports original independent agreement (measure 1), after-correction agreement, revised-expectation agreement and execution history separately, with the fixed denominator and each excluded or non-scored item's status and reason | human | AV-D4 | G-TRIAL | Assessment table per measure |
| AVC-H07 | The author classifies every discrepancy as authoring error, language limitation, engine defect, ambiguous source or presentation problem | human | AV-D5 | G-TRIAL | Classification table |
| AVC-H08 | The readiness assessment labels each conclusion with its evidence class (SPEC § 5) and makes no clinical-validity claim | spec | AV-D6 | G-TRIAL | Assessment table |
