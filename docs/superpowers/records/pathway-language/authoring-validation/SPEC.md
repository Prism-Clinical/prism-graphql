# Specification — PPL Authoring and Testing

Requirements have stable IDs (`R-<area>-<n>`). Other files cite them and do not restate them. Each claim about the current system carries one evidence label:

| Label | Meaning |
|---|---|
| **[code]** | Verified in code at baseline `6a7be52` (path given) |
| **[contract]** | Verified in an accepted contract or specification |
| **[owner]** | Established by owner direction ([DECISIONS.md](DECISIONS.md#owner-direction-approved)) |
| **[proposed]** | Proposed by this workstream; not approved |
| **[unknown]** | Not yet established; owned by the named slice |

## 1. Current state (planning-time discovery; AV-A0 re-verifies)

| Topic | Fact | Label |
|---|---|---|
| Program source | JSON only (`*.ppl.json`). No lexer, parser or grammar exists. `compile()` "takes an already-parsed JSON value" | [code] `libs/pathway-language/src/compile/compile.ts:5`; `README.md:397` |
| Canonical source | "A typed, versioned JSON AST as the initial canonical source … A textual syntax can be added as another projection of the same model"; "exact spelling is deferred to an authoring specification" | [contract] `docs/superpowers/specs/2026-09-28-pathway-language-rfc.md:50`; Stage A spec `:47-49` |
| Top-level program | `ppl{languageVersion:"ppl-1", capabilityProfileVersion:"ppl-core-v0"}`, `package`, `applicability`, `nodes`, optional `references`, `valueSets` | [code] `compile.ts:713-784` |
| Declaration kinds | Supported: `EvidenceQuery`, `Predicate`, `Finding`, `Recommendation`, `EvidenceReference`. Recognized but rejected `UNSUPPORTED_CONSTRUCT`: `DerivedValue`, `Choice`, `Need`, `Group` | [code] `compile.ts:55-57` |
| Expressions in program positions | `ref`, `evidenceValue`, `all`, `hole`. `any`/`not` are not authorable | [code] `compile/types.ts:35-39`; `README.md:494` |
| Query contract | One record model `demo-model/DemoAssessment@0.1`, one policy `explicit-assertion-v0`. Episode rule `eq(c.episode, ctx.episode)`; encounter rule same-encounter or `anyInEpisode` | [code] `compile.ts:39-50, 90-92, 424` |
| Time | No clock and no recency rule. Evaluation takes no evaluation time. The runner rejects a `clock` field | [code] `README.md:391, 497`; `try/try-ppl.ts:84` |
| Holes | Whole-position typed holes with `explains`. Normal compilation rejects them with `UNRESOLVED_AUTHORING_HOLE` (still `wellFormed`); preview returns markers and `publication: 'Blocked'` | [code] `compile.ts:1066-1090`; [contract] first-program contract §9 P6, P8 |
| Diagnostics | `{code, location, hole?, message}`. `location` is an RFC 6901 JSON Pointer. **No line or column.** Eleven stable codes | [code] `compile/types.ts:11-30` |
| Package authenticity | Object identity via a private `WeakMap`. Copies and re-serialized packages are rejected. No serialized IR, no reloadable package | [code] `compile.ts:94-102` |
| Program fingerprint | None. Digests exist for query contracts (`ppl-query-contract-digest/0`, excludes ids, locations, cites, package), assessment descriptors, snapshots and responses | [code] `identity.ts:26, 100-127`; `assessment.ts:33-35` |
| Outcomes | Evidence `Known{value}` or `Unresolved{causes}`. Decision `True`/`False`/`{Unknown, causes}`. Causes `Missing`, `Conflicting`, `Unavailable`, `Invalid`, `Inadmissible`, `InsufficientEvidence` | [code] `execute/types.ts:12-27` |
| Recommendation | One fixed `Education` action. Dispositions `NotApplicable`/`Withheld`/`Unresolved`/`Proposed`; reasons `NOT_INDICATED`, `EXCLUSION_ESTABLISHED`, `PREREQUISITE_UNSATISFIED`, `ELIGIBILITY_UNRESOLVED`, `ELIGIBLE` | [code] `recommendation.ts:37-60` |
| Execution entry points | `experimentalExecuteFromRawRecords` / `…PreviewFromRawRecords` (raw records, S1–S6 computed); supplied-results variants; `experimentalQueryNeed`; assessment validate/convert/next/reevaluate | [code] `src/index.ts:175-257` |
| Runner | `npm run try:ppl -- --program --scenario [--preview] [--json]`. Exit 0/1/2/3/70. **Prints results; no expectation or comparison mode** | [code] `src/try/try-ppl.ts:1-48` |
| Expectation-bearing fixtures | 169 EA + 12 CAN conformance fixtures; 16 program examples PPL-01…08c (JSON Patch over base programs). Checked by test-only runners | [code] `conformance/explicit-assertion-v0/`, `programs/examples/`, `src/__tests__/support/` |
| CI | `.github/workflows/ppl-ci.yml`, gate job `PPL gate` (Node 22/24 typecheck, build, jest; validators; audit) | [code] |
| Service integration | No Prism service imports the library. The library imports `node:crypto` and is Node-only | [code] `grep pathway-language apps gateway shared` = none |
| Admin UI | Separate repo, Next 16. No authentication anywhere; Monaco editor with diagnostic markers exists (`JsonEditor.tsx`); server actions call the gateway via `GRAPHQL_INTERNAL_URL` | [code] `prism-admin-dashboard@bc6ba48` |
| Backend auth | pathway-service trusts caller-asserted `x-user-id`/`x-user-role` headers (authorization debt AD-1). Gateway: introspection on, no auth, 10 MB JSON limit | [code] `apps/pathway-service/src/index.ts`; `docs/AUTHORIZATION_DEBT.md`; `gateway/index.js` |
| Production engine | The live pathway engine (pathway-service, phase-1 interpreter) is unrelated to PPL | [code]; [contract] direction record |

## 2. Requirements

### 2.1 Product

- <a id="r-prod-1"></a>**R-PROD-1** Native PPL text is the author-facing program format. [owner OD-1, OD-2]
- <a id="r-prod-2"></a>**R-PROD-2** A physician author can create, translate, test and evaluate a care plan without an AI or implementation agent deciding what the author meant. [owner OD-9]
- <a id="r-prod-3"></a>**R-PROD-3** JSON program authoring is deprecated only through the migration gates in [ROADMAP.md § Migration gates](ROADMAP.md#migration-and-readiness-gates). The JSON compiler input is not removed by this workstream. [owner OD-3, OD-4]
- <a id="r-prod-4"></a>**R-PROD-4** Structured formats remain acceptable for cases, expectations and results. [owner OD-5]
- <a id="r-prod-5"></a>**R-PROD-5** No production migration, service retirement or change to live patient workflows. [owner OD-8]

### 2.2 Semantics and architecture

- <a id="r-sem-1"></a>**R-SEM-1** Accepted evaluation semantics, identities and digests are preserved. Any change needs a separately reviewed and approved amendment. [owner OD-6]
- <a id="r-sem-2"></a>**R-SEM-2** One evaluator. Native PPL lowers into the existing compiler input (or a reviewed successor representation) and runs on the existing compiler and evaluator. No parallel implementation of any accepted semantic. [proposed; D-AV-01]
- <a id="r-sem-3"></a>**R-SEM-3** The grammar offers only constructs the compiler accepts at the current capability profile. A construct the evaluator does not support is a compile diagnostic naming the construct, never silently dropped or defaulted.
- <a id="r-sem-4"></a>**R-SEM-4** No syntax convenience introduces a clinical default, an implicit applicability, an implicit time window, an implicit coverage rule or a diagnosis-specific construct. Omission is either an error or an explicit hole.
- <a id="r-sem-5"></a>**R-SEM-5** Every diagnostic on a native program carries a source span (file, start line/column, end line/column) as well as the existing stable code. Compiler diagnostics whose location is a JSON Pointer are mapped to spans through a lowering source map. A diagnostic that cannot be mapped is reported with the nearest enclosing declaration span and flagged `unmapped`, never dropped.
- <a id="r-sem-6"></a>**R-SEM-6** Ambiguous text is rejected with a diagnostic, unless an accepted grammar rule resolves it. There is no "best guess" parse.
- <a id="r-sem-7"></a>**R-SEM-7** Every native file declares its language version. An unknown or missing version is an error.
- <a id="r-sem-8"></a>**R-SEM-8** Normal and preview compilation keep their accepted meaning (P8). A program with holes can never be reported as complete, publishable or as a passing validation.

### 2.3 Testing

- <a id="r-test-1"></a>**R-TEST-1** Cases, expectations, execution configuration, actual results and comparison reports are separate logical artifacts with the identities in [§ 6](#6-test-artifact-and-comparison-requirements).
- <a id="r-test-2"></a>**R-TEST-2** The executor process receives the program, the cases and the execution configuration only. The expectation artifact is not passed to it, not readable through its API, and not in its input fingerprint. Comparison is a separate step over two finished artifacts.
- <a id="r-test-3"></a>**R-TEST-3** Comparison is deterministic and versioned (`comparison policy` ID). Same inputs → byte-identical report.
- <a id="r-test-4"></a>**R-TEST-4** An omitted expectation is never a pass. Every actual field is classified: *matched*, *mismatched*, *untested (no expectation)* or *unsupported comparison*. A case is reported *passed* only if every expectation it declares matched and its declared coverage scope is satisfied.
- <a id="r-test-5"></a>**R-TEST-5** Recommendation outcomes (disposition, reason, unresolved components) are first-class expectation targets. An author-validation submission without at least one Recommendation expectation per Recommendation declared in the program is *incomplete*, not passing.
- <a id="r-test-6"></a>**R-TEST-6** The five outcome classes are kept distinct throughout: *test mismatch*, *failed execution*, *invalid submission* (program, case or configuration), *incomplete expectation*, *unsupported comparison*.
- <a id="r-test-7"></a>**R-TEST-7** No implicit tolerance, normalization or reordering that could hide a difference. Every scoping is declared in the expectation artifact and shown in the report.
- <a id="r-test-8"></a>**R-TEST-8** Execution is deterministic. Nothing depends on system time, locale, map order or generated display labels. Where future semantics need an evaluation time, it is an explicit configuration value.

### 2.4 Author experience and UI

- <a id="r-ui-1"></a>**R-UI-1** One contained page in the existing admin application with four steps: Import, Validate, Execute, Review ([§ 7](#7-testing-ui-scope)).
- <a id="r-ui-2"></a>**R-UI-2** The page always shows which submission (by fingerprints) a displayed result belongs to. Changing any input invalidates displayed results.
- <a id="r-ui-3"></a>**R-UI-3** Synthetic data only, isolated from live workflows, with explicit resource limits and an access posture approved by the owner (D-AV-05).
- <a id="r-ui-4"></a>**R-UI-4** The author guide and reference let an author write every construct the grammar supports, with examples that compile, and state every known limitation.

### 2.5 Validation trial

- <a id="r-trial-1"></a>**R-TRIAL-1** The trial uses a care plan selected independently, not used in language design, Composition extraction, fixtures or accepted demonstrations ([§ 4.3](#43-common-mode-controls)).
- <a id="r-trial-2"></a>**R-TRIAL-2** Expectations are committed before the author sees any actual outcome for that submission. Corrections create new revisions; earlier mismatches are retained.
- <a id="r-trial-3"></a>**R-TRIAL-3** Assistance, prior exposure and time spent are disclosed. AI does not adjudicate clinical correctness; the author interprets discrepancies.

## 3. Non-goals

A second evaluator; new evaluation semantics; temporal, sequential, choice, override or lifecycle constructs not already supported; production engine replacement; production deployment; changes to the live pathway-service behavior; AI-assisted generation, translation or correction; automatic generation of expected outcomes; a full interactive PPL editor; real patient data; EHR writeback; orders or patient-facing instructions; recommendation fulfillment; a standalone application; automatic conversion of all existing programs and fixtures; removal of the JSON compiler input; modification of Composition, PAL or merge-readiness records.

## 4. Independence and validation architecture

### 4.1 Artifacts and roles

| ID | Artifact | Produced by | May influence actual outcomes? |
|---|---|---|---|
| A | Original care-plan source (English or other document) | Author | **No.** Stored and fingerprinted for traceability only. Never parsed into rules |
| B | Native PPL program | Author | Yes |
| C | Synthetic case collection | Author (optionally a second reviewer) | Yes |
| D | Prediction commitment: expected outcomes with citations and rationale, keyed by author-chosen case and target IDs ([§ 6.7](#67-prediction-commitment-stage-1)) | Author; the designated baseline is locked before PPL authorship begins (§ 6.10) | **No** |
| D′ | Submission binding: D, C, A and B tied by fingerprint, plus target→declaration mappings ([§ 6.8](#68-submission-binding-stage-2)) | Author (explicit mappings) and binder (direct matches), before execution | **No** |
| E | Actual outcomes | Compiler + evaluator only | — |
| F | Comparison report | Deterministic comparator over D′ and E; assembled with A's fingerprint by the submission step (AV-B9) | — |
| G | Author review and discrepancy record | Author | — |

### 4.2 Guarantees

- <a id="r-ind-1"></a>**R-IND-1** D and D′ are never an input to compilation or execution (enforced structurally by R-TEST-2 and tested by AVC-I01, AVC-I04).
- <a id="r-ind-2"></a>**R-IND-2** A is never converted into executable rules within an author-validation exercise. Changing A changes only the submission provenance (its fingerprint), never actual results (AVC-C12 at the executor, AVC-I03 at submission assembly).
- <a id="r-ind-3"></a>**R-IND-3** The system never rewrites B. Diagnostics may suggest; they never apply a change.
- <a id="r-ind-4"></a>**R-IND-4** No mode generates D from E for an acceptance exercise. A developer "record actuals" convenience, if ever built, writes a file marked `provenance: generated-from-actual`, which the comparator refuses for trial submissions.
- <a id="r-ind-5"></a>**R-IND-5** Each submission is immutable and identified by the fingerprints of A–D plus versions ([§ 6](#6-test-artifact-and-comparison-requirements)). A correction is a new revision linked to its predecessor; earlier reports remain available.
- <a id="r-ind-6"></a>**R-IND-6** AI does not adjudicate clinical correctness. Discrepancy classification is the author's (D5).

### 4.3 Common-mode controls

The same person writing B and D can encode one misunderstanding in both, and every test then passes. No control eliminates this. These reduce it, proportionately:

| Control | Value | Limitation |
|---|---|---|
| Source-first expectations: D is derived from A (with line citations) before B is written | Ties predictions to the plan rather than to the program | Same author still interprets A |
| Original baseline locked before PPL authorship begins ([§ 6.10](#610-prediction-eligibility-and-accuracy-accounting)); later revisions kept but never counted as original | Prevents fitting predictions to the program or to actuals | Does not detect a shared misreading; cannot prove no earlier private draft (disclosure covers that) |
| Independent review of a sample of A→D mappings by a second clinician | Detects misreadings of A | Sample only; reviewer availability (D-AV-07) |
| Unseen care plan for the trial | Tests the language on content it was not shaped for | One plan is a small sample |
| Boundary and counterexample cases (each condition flipped once) | Exposes conditions that never affect outcomes | Author chooses the boundaries |
| Deliberately incorrect programs (seeded faults the comparator must catch) | Proves the harness can fail | Tests the harness, not the author |
| Original and revised submissions kept separate | Shows what changed after seeing actuals | — |
| Optional held-out cases from another reviewer, not seen by the author | Independent check on B | Needs a second person |

A passing suite shows agreement between B and D under C. It does not show that B matches A, nor that A is clinically valid.

### 4.4 Evaluator independence

Added by Repair 1 (F1). Two sets of inputs exist and never mix:

| Execution inputs (only these) | Never reach the executor |
|---|---|
| Program B (native bytes, or lowered JSON for JSON-input runs), case collection C, execution configuration, compiler/evaluator version | Source A; prediction commitment D; submission binding D′ (mappings, prediction fingerprint, case-to-prediction associations); comparison policy; human review G |

- The **execution fingerprint** is computed over the execution inputs only. Adding, changing or removing anything in the right-hand column cannot change it (AVC-C11, AVC-C12, AVC-I01).
- The executor's API and CLI have no parameter, configuration key or file path through which a right-hand item can be supplied (AVC-I04).
- Source, predictions and binding influence only the **submission record** and the **report**, assembled after execution by AV-B9. Rules are never derived from A.

## 5. Evidence classes

| # | Class | Shown by | Not shown by |
|---|---|---|---|
| E1 | Compiler correctness | Unit and fault tests on the parser, lowering and diagnostics | Passing author tests |
| E2 | Evaluator correctness | Existing conformance fixtures and package suite | Native-syntax tests |
| E3 | Semantic equivalence with accepted programs | Lowering equivalence and differential execution (B4) | One example compiling |
| E4 | Ability to express a requirement | Capability reconciliation (A6) plus trial records of unsupported requirements | A grammar existing |
| E5 | Independent author usability | Phase D human observations only | Agent dry runs |
| E6 | Agreement between program and intended plan | Author review in D4 against A, with common-mode controls | A passing comparison alone |
| E7 | Correctness of the care plan itself | Clinical review, outside this workstream | Anything in this pack |

Artifacts label each claim with its class. Success in one class is never reported as another.

## 6. Test artifact and comparison requirements

A3 and A4 specify formats. They must satisfy:

1. **Identity.** Two groups, kept apart ([§ 4.4](#44-evaluator-independence)). *Execution identity* (in actual results): program ID (package ID), program content fingerprint (SHA-256 of the exact source bytes: the `.ppl` bytes for native programs, never replaced by the lowered JSON fingerprint, which is recorded separately), language version, capability profile, compiler and evaluator version (package version + git SHA), case ID (author-assigned, unique in the collection, never positional), case input fingerprint (RFC 8785 + SHA-256, as already used by the library), execution configuration fingerprint. *Submission provenance* (in the binding and report only, attached by AV-B9): source A fingerprint, prediction-commitment version and fingerprint, binding revision and fingerprint, comparison policy ID. The executor never receives or records submission provenance (Repair 1, O2: the source fingerprint moved out of actual results).
2. **Separation.** Cases and expectations are separate files ([proposed] D-AV-03), so the executor input can be supplied without the expectations. A combined single-file convenience is acceptable only if the importer splits it and fingerprints each half before execution.
3. **Comparable targets.** Per case: compile outcome (expected `compiled` / expected diagnostic codes for negative cases); per Finding status; per Predicate/Decision value; per query Evidence status, value and unresolved causes; per Recommendation disposition, reason, qualification and unresolved components; Need existence and deferral; preview hole markers.
4. **Outcome classes.** Known true / false; Unknown with each supported cause; no applicable recommendation; proposed; withheld with reason; unresolved components; provider information requests (Need present); authoring holes; invalid program; invalid case input; configuration error; engine defect (exit 70 class).
5. **Coverage accounting.** Missing expectations, unexpected actual outputs, duplicate case IDs, expectations for unknown cases or unknown declarations, expectations for unsupported targets. Each has its own report line and none is a pass.
6. **Scoped comparison.** An expectation may declare `scope: exact` (all fields of the target) or a named subset (e.g. `disposition-only`). The default is `exact`. The scope appears in the report. No numeric tolerance exists at this capability profile.

### 6.7 Prediction commitment (stage 1)

Added by Repair 1 (F1); timing rule restated by Repair 2 (R1). The author may save working drafts of predictions. One commitment is explicitly designated and locked as the **original baseline before PPL authorship begins** ([§ 6.10](#610-prediction-eligibility-and-accuracy-accounting) defines the authorship boundary). Only that baseline supplies original independent predictions.

- **Contents.** Source A (or its fingerprint and a manifest), the case collection C, expected outcomes per case and target, source citations and rationale, author-chosen case IDs and author-chosen target IDs (the names the author intends to give declarations, e.g. `finding:thyroid-storm-risk`).
- **Forbidden content.** No program, compiled package, program fingerprint, actual result, or compiler- or runtime-generated identifier. A commitment that contains or requires one is invalid (AVC-C01).
- **Commitment evidence.** A content fingerprint over the canonical commitment (RFC 8785 + SHA-256), a format version, and ordering evidence that the baseline was locked before PPL authorship began: a git commit containing the commitment whose ancestry precedes the first commit containing a program for the source, or an equivalent append-only lock record (D-AV-03 chooses), together with the author disclosure and facilitator record of § 6.10. A timestamp alone is never proof of order.
- **Immutability.** A committed prediction is never edited. Changes are new prediction revisions ([§ 6.9](#69-revisions)) classified by § 6.10; once authorship has begun, no revision can become, replace or redirect the original baseline.

### 6.8 Submission binding (stage 2)

Made after the program exists and **before any case is executed**. It never modifies the predictions.

- **Binds** the source fingerprint, prediction fingerprint, each case fingerprint, program fingerprint, target→declaration mappings, and configuration and compiler/evaluator identities. The binding itself is fingerprinted and revisioned.
- **Mapping rules.** Deterministic only. A target maps to a declaration by exact ID equality (*direct match*) or by an author-written *explicit mapping* entry. No AI, fuzzy, similarity or label-based matching.

| Situation | Binding outcome | Case |
|---|---|---|
| Direct match | Bound | AVC-C02 |
| Explicit mapping | Bound; mapping recorded with its author | AVC-C02 |
| Target with no declaration and no mapping | `missing target`; expectation retained | AVC-C07 |
| One target → several declarations | Refused: `ambiguous mapping` | AVC-C09 |
| Two mappings for one target, or two targets → one declaration | Refused: `duplicate mapping` | AVC-C09 |
| Expectation for a case ID not in C | Refused: `unknown case` | AVC-I09 |
| Expectation whose target produces no output | `missing output`; never a pass | AVC-I05 |
| Declaration with no expectation | `untested` in the report | AVC-C08 |
| Program, case or source fingerprint differs from the bound one | Binding stale; results `incompatible` | AVC-C05, AVC-C06, AVC-I03 |
| Prediction fingerprint differs from the commitment | Binding refused (prediction altered) | AVC-C04 |
| Target kind the comparator does not support | `unsupported comparison` | A4 |
| Declared Recommendation with no bound Recommendation expectation | `incomplete` | AVC-C16 |

- **Ordering.** The submission pipeline refuses to execute until a valid commitment and a binding for exactly the program, cases and configuration to be executed exist (AVC-C15). The executor itself knows nothing of this (§ 4.4).
- **After execution** an expectation is never silently dropped, redirected or weakened. Any mapping change creates a new binding revision and marks results produced under the old binding stale (AVC-C10).

### 6.9 Revisions

| Revision kind | What changes | Effect on earlier results | Counted in original-prediction accuracy? |
|---|---|---|---|
| Source revision | A | Provenance only; earlier reports keep their source fingerprint and are marked superseded for the new source | — |
| Case revision | C | Affected cases re-bound and re-executed | Original predictions for unchanged cases still count |
| Pre-authorship draft | D, before the baseline lock | Draft retained with provenance where recorded; never compared as original | Only the designated baseline counts (AVC-C18) |
| Post-authorship, pre-execution revision (category B) | D, after PPL authorship began, before any result was observed | New revision linked to its predecessor; may be bound in the revised track | **No** (AVC-C19, AVC-C20) |
| Post-execution revision (category C): *expectation correction* or *changed interpretation* | D, after a result was observed | Recorded with kind and reason; may be bound in the revised track | **No**: disclosed and excluded (AVC-C14, AVC-C21) |
| Program correction | B | New binding and execution; the original failing report is retained (AVC-C13, AVC-C23) | The original baseline is compared again, as the separate *after-correction* measure; the first-execution measure never changes |
| Binding revision (mapping change) | D′ | Earlier results stale, retained (AVC-C10) | Disclosed |
| Execution revision | Re-run with identical inputs | Must be byte-identical; a difference is an engine defect | — |
| Report revision | Rendering only | Same comparison outcomes | — |

Every revision links to its predecessor. D-AV-03 settles the physical formats; the logical guarantees above are fixed by this specification and are not owner options.

*Repair 2 (R1) supersedes the Repair 1 row "Prediction revision — D, made before execution — counted: Yes".* That row let a prediction changed after the program was written count as original (counterexample P1 → Q → P2 → B → E in `artifacts/AV-PLAN.md` § Repair 2).

### 6.10 Prediction eligibility and accuracy accounting

Added by Repair 2 (R1). This section is the single authoritative rule. Where §§ 6.7–6.9, CASES or a prompt seem to differ, this section governs.

**Boundary events** for one trial care plan (one source A):

- **Q₀, start of PPL authorship.** The earliest of:
  - the first PPL declaration written for this source;
  - creating a program draft for it, committed or not;
  - translating any clinical condition of it into PPL;
  - editing an existing program or template to represent it;
  - the first compiler run on such a program.

  Not authorship: reading the published guide, studying unrelated examples or the guide's examples, learning syntax, preparing synthetic case data, writing predictions.
- **X₀, first observed result.** The earliest moment the author could see any case evaluation result (actual outcome or comparison) for any program written for this source. Compiler diagnostics are not results.

**Revision categories.** Each expectation item (case ID × target ID) in any prediction set has exactly one category.

| Category | Definition | Bound in | Counts toward original independent accuracy |
|---|---|---|---|
| **Draft** | Saved before the baseline lock and not designated | Not bound | No: retained with provenance where recorded; adds no observation |
| **A. Original independent prediction** | In the one commitment designated `baseline` and locked before Q₀, derived from A and C | Original track | **Yes**, only if the baseline's independence status is `verified` |
| **B. Post-authorship, pre-execution revision** | Created or changed at or after Q₀ and before X₀ | Revised track | **No** |
| **C. Post-execution revision** | Created or changed at or after X₀; records its reason (*expectation correction* or *changed interpretation*) | Revised track | **No** |

**Placement rule.** Everyone, whether author, facilitator, implementation agent or reviewer, places an item using recorded evidence only:

- git ancestry of the commit introducing the item, relative to the first commit containing a program for this source and to the first execution record;
- the binding and execution records;
- the author's disclosure;
- the facilitator's record.

An item is placed in the **earliest category whose ordering evidence is complete and uncontradicted. Otherwise it goes in the later category.** A timestamp alone never places an item earlier.

**Baseline designation.**
- The author designates exactly one commitment `designation: baseline` and locks it: a commit, or an append-only lock record per D-AV-03, before Q₀.
- Earlier drafts keep their provenance but are not observations.
- Two baselines, or a baseline designated or locked at or after Q₀, are refused for the original track (AVC-C22).
- The baseline is identified by its fingerprint and can never be replaced for the original exercise.
- No owner or reviewer approves individual drafts.

**Independence status** of the baseline, decided by the placement rule:

| Status | When | Effect |
|---|---|---|
| `verified` | Git ancestry puts the lock before every recorded program artifact for this source, the author's disclosure states no earlier authorship (§ Q₀ list), and the facilitator record (where a facilitator was present) is consistent | Category A items count |
| `not-independent` | The disclosure or facilitator record shows authorship before the lock, even if git order looks correct (AVC-C27) | No original independent accuracy is claimed; items are reported as category B |
| `unverified` | Ordering evidence missing or contradictory (AVC-C28) | No original independent accuracy is claimed; reported as `unverified independence` |

Git ancestry orders recorded artifacts only. It cannot prove that no draft existed elsewhere. Disclosure and facilitator evidence are therefore required, proportionately: the author signs the disclosure; the facilitator records whether the lock happened before program work in the session. No screen, keystroke or device monitoring is required. The prohibition on AI or implementation-agent translation (D2) is unchanged.

**Identities.**

| Item | Identity |
|---|---|
| Original prediction | `(baseline fingerprint, case ID, target ID)`, immutable |
| Revision | Revision ID; predecessor; category; reason; applicable program and case versions; binding revision; `resultsObserved` (true for C); `originalEligible` = false always |

A revision with the same case and target IDs as an original item is a different identity and never overwrites it (AVC-C26).

**Binding tracks.**
- The **original track** binds exactly the baseline items. It can be re-bound to a corrected program (AVC-C23), but it can never gain, lose or substitute an item.
- The **revised track** binds the latest revisions. Its runs are exploratory and labelled so (AVC-C29).
- Both tracks feed the same executor inputs. Predictions and bindings never reach the executor (§ 4.4).

**Measures**, always reported separately and never merged:

1. **Original independent agreement:** baseline items against the first execution of the first bound program. Fixed once observed.
2. **After-correction agreement:** baseline items against each later program revision, one series per revision. It never overwrites measure 1 (AVC-C13).
3. **Revised-expectation agreement:** revised-track items against each run.
4. **Execution history:** first-execution results and all later results, per program revision.

**Denominator.**
- Measures 1 and 2 have a fixed denominator: every baseline item.
- An item that is unsupported, incomplete, failed, not evaluated, withdrawn (its case later removed), remapped (binding changed) or under unverified independence stays in the denominator. It carries its explicit status and reason, and it is never a match (AVC-C25).
- D-AV-08 may define derived ratios or presentation. It cannot remove a baseline item or count a non-match as a match.
- A comparator or report variant that counts any category B or C item in measure 1 or 2 is a defect (AVC-C30).

**Worked example (specification evidence, not an execution).** Cases `k1` and `k2`; target `finding:storm-risk`.

| Event | Content |
|---|---|
| P1, P2 (drafts) | k1: True, then False |
| L (baseline lock, before Q₀) | Baseline: k1 = False, k2 = Unknown{Missing}. P1 and P2 stay drafts |
| Q (program v1, Q₀) | Program written |
| P3 (category B) | After Q and before any run: k1 changed to True |
| B1 | Original track = baseline items; revised track = P3 |
| E1 (X₀, program v1) | Actual: k1 = True, k2 = Unknown{Missing} |
| P4 (category C, *changed interpretation*) | k2 changed to False |
| Q′ (program v2) | Program corrected |
| E2 (program v2) | Actual: k1 = False, k2 = False |

| Measure | k1 | k2 | Result |
|---|---|---|---|
| 1. Original independent, first execution (E1 vs L) | mismatch (False vs True) | match | 1/2 |
| 2. After correction (E2 vs L) | match | mismatch (Unknown vs False) | 1/2; measure 1 still 1/2 |
| 3. Revised: E1 vs P3/k1 | match | — | revised only |
| 3. Revised: E2 vs P3/k1, P4/k2 | mismatch | match | revised only |

**Contrasting example.** At E1, revision P3 makes k1 pass in the revised track. Measure 1 remains 1/2, the k1 mismatch stays visible, and P3 is labelled category B.

**R1 counterexample under this rule.** P1 (True) is locked as baseline. Q is written. P2 (False) is category B. B binds P1 in the original track and P2 in the revised track. E follows. Original accuracy uses P1 only.

## 7. Testing UI scope

**Workflow.** (1) Import: source attachment, PPL program, cases, expectations. (2) Validate: structure checks, compile, source-located diagnostics, incompatibility (e.g. expectations naming undeclared IDs). (3) Execute: run against cases; show per-case status and failures; refuse to label an incomplete submission as validated. (4) Review: per case expected vs actual, Recommendations first; unresolved causes; supporting/refuting evidence IDs; source references; mismatches and untested fields; download the full report and inputs.

**Distinguished on screen:** compiler error · authoring hole · invalid test data · patient-level uncertainty · missing expectation · actual mismatch · execution failure · successful comparison.

**Minimum safeguards:** file-type and size limits; execution time and memory limits; no network or database access from the executor; synthetic-only declaration on every submission (no PHI); access restricted per D-AV-05 (there is no existing authentication); disabled by default via configuration; no effect on live workflows; retention per D-AV-06.

**Integration boundary [proposed, D-AV-04]:** a new route in `prism-admin-dashboard`, calling a stateless, flag-gated execution boundary in prism-graphql that wraps the library runner (A5a evaluates this against a dashboard server action and a separate service). The library is Node-only and in another repository from the UI, so browser execution is excluded.

## 8. Deliverable boundaries

| Phase | Delivers | Never delivers |
|---|---|---|
| A | Discovery records and specifications | Code, final clinical scope |
| B | Library code under `libs/pathway-language/` (new modules) and tests | Changes to evaluator semantics, removal of JSON input, UI |
| C | Guide; backend boundary; admin-dashboard page | Deployment to the live host, a full editor |
| D | Trial protocol, human observations, findings, readiness assessment | Clinical approval, production readiness |

## 9. Acceptance criteria for the workstream

The workstream's engineering scope is complete when: every slice through AV-C5 is accepted; every `AVC-*` case owned by those slices has evidence; the migration gates G-EQUIV and G-AUTHOR are met. Author validation is complete when AV-D6 is accepted with genuine human evidence. JSON authoring deprecation and production integration are **separate** future decisions ([ROADMAP.md § Migration gates](ROADMAP.md#migration-and-readiness-gates)).

## 10. Requirement traceability

Added by Repair 1 (O2). Every requirement in §§ 2 and 4.2 has owning slices and cases; each case listed is owned by one of the listed slices ([CASES.md](CASES.md)). `check-pack.py` enforces this table (E-TRACE).

| Requirement | Owning slices | Cases |
|---|---|---|
| R-PROD-1 | AV-A2a, AV-B2, AV-B10, AV-C1 | AVC-L01, AVC-L11, AVC-N01, AVC-P08 |
| R-PROD-2 | AV-B10, AV-C5, AV-D3, AV-D4 | AVC-N01, AVC-X05, AVC-H01, AVC-H04 |
| R-PROD-3 | AV-B4b, AV-D6 | AVC-S01, AVC-H08 |
| R-PROD-4 | AV-A3, AV-B5 | AVC-P03, AVC-I09 |
| R-PROD-5 | AV-A5a, AV-C2a | AVC-P05, AVC-X09 |
| R-SEM-1 | AV-B4b | AVC-S01, AVC-S04, AVC-S07 |
| R-SEM-2 | AV-A2b, AV-B2, AV-B10 | AVC-L12, AVC-L01, AVC-N01 |
| R-SEM-3 | AV-A2a, AV-B2 | AVC-L11, AVC-L04 |
| R-SEM-4 | AV-A1, AV-B2 | AVC-P02, AVC-L05 |
| R-SEM-5 | AV-B3, AV-B10 | AVC-L02, AVC-L10, AVC-R05 |
| R-SEM-6 | AV-B1b | AVC-L03 |
| R-SEM-7 | AV-B1c | AVC-L08 |
| R-SEM-8 | AV-B2, AV-B4b | AVC-L05, AVC-S06 |
| R-TEST-1 | AV-A3, AV-B9 | AVC-P03, AVC-C02, AVC-C31 |
| R-TEST-2 | AV-B6 | AVC-I01, AVC-I04, AVC-C11 |
| R-TEST-3 | AV-B7 | AVC-I10 |
| R-TEST-4 | AV-B7 | AVC-I05, AVC-I06, AVC-C08 |
| R-TEST-5 | AV-B7, AV-B9 | AVC-I12, AVC-C16 |
| R-TEST-6 | AV-A4, AV-C4 | AVC-P04, AVC-X02, AVC-C32 |
| R-TEST-7 | AV-B7 | AVC-U01, AVC-R02 |
| R-TEST-8 | AV-B6, AV-B7 | AVC-I13, AVC-I10 |
| R-UI-1 | AV-C2b, AV-C3, AV-C4 | AVC-X07, AVC-X10, AVC-X03 |
| R-UI-2 | AV-C4 | AVC-X03, AVC-X04 |
| R-UI-3 | AV-C2a, AV-C2b | AVC-X08, AVC-X09, AVC-X07 |
| R-UI-4 | AV-C1 | AVC-P08 |
| R-TRIAL-1 | AV-D1 | AVC-H06 |
| R-TRIAL-2 | AV-D2, AV-D3, AV-B9, AV-D4 | AVC-H02, AVC-H03, AVC-C13, AVC-C15, AVC-C17, AVC-C19, AVC-C21, AVC-H09, AVC-H10 |
| R-TRIAL-3 | AV-D2, AV-D3, AV-D5 | AVC-H05, AVC-H01, AVC-H07 |
| R-IND-1 | AV-B6 | AVC-I01, AVC-I04, AVC-C11 |
| R-IND-2 | AV-B6, AV-B9 | AVC-C12, AVC-I03 |
| R-IND-3 | AV-B3 | AVC-L13 |
| R-IND-4 | AV-B7 | AVC-I11 |
| R-IND-5 | AV-B9 | AVC-C13, AVC-C14, AVC-C10, AVC-C22, AVC-C26, AVC-C30 |
| R-IND-6 | AV-D5 | AVC-H07 |
