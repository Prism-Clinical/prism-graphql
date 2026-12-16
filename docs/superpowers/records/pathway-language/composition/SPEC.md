# Composition workstream specification

**Status:** proposed planning package, in independent planning review (repaired 2026-12-16 for [review](reviews/PLAN.md) F1–F4; see [PLAN repair](artifacts/PLAN-repair.md)). Not accepted language semantics, not clinical guidance. **Date:** 2026-12-15. **Baseline:** `main` at `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` (R9 accepted at `b4c36fa`, merged through PR #67). **Authority:** owner direction [OD-K-1](DECISIONS.md#od-k-1--composition-workstream-authorization-approved-2026-12-15).

## 1. Purpose and central question

The provider-assessment loop demonstrated individual Pathway Language (PPL) capabilities one at a time: evidence retrieval and admissibility, uncertainty and conflicting evidence, corrections and retractions (with documented limitations), evidence Needs and their identity, provider assessment requests and responses, Recommendation eligibility and disposition, normal and preview execution, multi-query evaluation, and encounter-specific and episode-wide evidence scope. This workstream investigates how those mechanisms **interact**.

> Can an author express multiple interacting clinical conditions, each with its own evidence requirements, and obtain predictable, explainable evaluation and recommendation behavior without diagnosis-specific interpreter changes?

The workstream is a **characterization exercise** using the existing language. It succeeds when it produces source-grounded, reproducible evidence that answers the question for two structurally distinct examples — including when the answer is "not yet": an inability to express a source requirement is a valid finding, and a finding that existing capability suffices is a successful outcome. It must not conceal a limitation through invented assumptions, silently simplified clinical logic or engine changes.

## 2. Authority and current position

### 2.1 Required reading

Every executor reads the documents its prompt lists. The authoritative set is:

| Document | Use in this workstream |
|---|---|
| [Architecture RFC](../../../specs/2026-09-28-pathway-language-rfc.md) | §5 historical vs current assertions; §6 separate outputs; §7 evaluation proposes actions |
| [Stage A specification](../../../specs/2026-09-30-pathway-language-stage-a-spec.md) | §2.3 holes are never patient uncertainty; §4.1 Evidence<T>; §5 node contracts (EvidenceQuery, Predicate→Decision, Finding, Recommendation); §8 eligibility/selection/safety/disposition/review separation; §14 capability-to-scenario matrix; §15 scenarios |
| [Level 3 story specification](../../../specs/2026-10-01-pathway-language-level-3-story-spec.md) | F04 (Needs), F05 (fulfil and reevaluate), F06 (pin results, invalidate review) — all *proposed*, Readiness E |
| [Evidence-query contract](../evidence-query-to-predicate-contract.md) | admissibility, coverage, revision identity carries no ordering (§2), causes, §6 holes vs uncertainty, open S1 question |
| [First-program contract](../first-program-implementation-contract.md) | increments I1–I7; I7 §8 not complete (identity and single-query existence/deferral only) |
| [Need identity proposal](../need-identity-proposal.md) | Need key (§3), digest projection, §7.4 interpretations; O1–O5 reviewed |
| [Canonicalization contract](../conformance/explicit-assertion-v0/CANONICALIZATION.md) | payload equality; status *Proposed* (followed in practice via `canonicalize@2.1.0`, cross-checked by `merge-readiness/artifacts/M1/canonical-crosscheck.cjs`) |
| [Package README](../../../../../libs/pathway-language/README.md) | supported subset, APIs, runners, "Recommendations" section, Part 2 limitations |
| [Corpus README](../corpus/README.md) and [manifest](../corpus/manifest.json) | 10 pinned sources (8 care documents, 2 design discussions); not approved clinical rules |
| [Provider-assessment loop](../provider-assessment-loop/README.md) | SPEC, EXECUTE, REVIEW, TRACKER, A0–A4, B1/B2a/B2b, C1–C3, R1–R9 and reviews |
| [Merge-readiness pack](../merge-readiness/README.md) | verification and review practices (M1 canonical cross-check, M3 limitations) |

No proposal is authoritative merely because it exists: check its status line and its tracker/review status. Where an artifact's own status line disagrees with its tracker (several do, e.g. PAL `artifacts/R7.md`, `R8a.md`, `R8b.md`, `R9.md`, `R1.md`, `C4.md` say "in review" while the PAL tracker records acceptance), the tracker plus the review record govern; K0 inventories the disagreements.

### 2.2 Current capability (baseline `6a7be52`)

Experimental, nonclinical: compilation of the supported program subset; evidence-query evaluation (S1–S7); normal and preview execution from raw records, including multi-query programs; Need identity and explicitly requested single-query Need existence/deferral; Recommendation declarations with applicability, indication, prerequisites, exclusions, base eligibility, safety, review and disposition (README "Recommendations"); the assessment request/response loop (B4 validator, B5 converter, B6 next input, B7 reevaluation, B8 file runner `try-assess`); and the episode-only encounter rule `admissible.encounter: {"anyInEpisode": true}` (R8a/R8b), trialled in R9.

Verified baseline: 1,939 tests in 45 suites; 181 conformance fixtures (156 contract cases); typecheck and build; R9 trial 162 runner calls with six explained differences and none unexplained or stale; R9 faults 33/33 with positive controls — on Node 24.24.0 and 22.24.0.

### 2.3 Known limitations this workstream must keep visible

| ID | Limitation | Where stated | Status |
|---|---|---|---|
| L-1 | **EA-083/EA-092 conflict attribution (S1).** With retraction authority missing on one of two heads, EA-083 attributes `Missing` and `Conflicting`, EA-092 only `Missing`; whether EA-092 should include `Conflicting` is deliberately undefined. Causes must not drive acquisition or conflict resolution. | README Part 2 Limitations; first-program contract (I5 "Dependency on the open S1 question"); evidence-query contract open S1 question; merge-readiness M3 | open, accepted limitation |
| L-2 | **One request per runner state.** `try-assess` refuses a request from a root snapshot containing an `s-assess` record (configuration error, exit 3), so no follow-up request can be issued from answered state. | PAL B2b §7 (B2b-P7, point 4, case R25); `libs/pathway-language/try/assess/README.md` Limits; R9 F5 and `R9/results.md` | approved rule; runner/workflow limitation |
| L-3 | **Need identity ≠ request identity.** A `requestId` is a dispatch identity; the same Need key on reevaluation is not a new request, and a new request for the same key gets a new ID. A Need is not a question. | PAL B2a §1; need-identity-proposal §3; README (requests); R9 F2 | accepted contract |
| L-4 | **No encounter ordering.** Revision and encounter identities carry no order or recency; "earlier", "latest" and time-based re-asking cannot be expressed. | evidence-query contract (revision IDs carry no ordering; no "latest wins"); PAL R7 §3.0/§3.4; R9 F9 | language limitation |
| L-5 | **Episode membership ≠ clinical currency.** Admitting an earlier encounter's assertion says nothing about whether it is still true; resolution documented later shows as a conflict (D-R7-4). | evidence-query contract (D-R7-1(c) note); PAL R7 §3.4; R9 F7; RFC §5 | clinical interpretation requiring review (F7) |
| L-6 | **Authoring holes ≠ patient uncertainty.** Hole markers are never patient-evidence uncertainty and never produce a Need. | Stage A §2.3; evidence-query contract §6; first-program contract (markers); PAL SPEC §6; PAL R1 §6.4 | accepted contract |
| L-7 | **Evidence ≠ Decision ≠ Finding ≠ Recommendation.** EvidenceQuery → Evidence<T>; Predicate → Decision; Finding is a Decision-valued status independent of any action; Recommendation → base eligibility and action proposal, disposition a later output. A provider answer is evidence, not a Finding. | Stage A §4.1, §5, §8; RFC §6; PAL R1 §2–3; README "Recommendations" | accepted contract |
| L-8 | **C3 human review pending.** No human participant; no observations. | PAL TRACKER (C3 row), `artifacts/C3.md`, `reviews/C3.md` | awaiting-human-review — untouched by this workstream |
| L-9 | **Recommendation-level Needs and other action kinds** are not implemented. | README (not implemented list; "Recommendations") | implementation limitation |
| L-10 | **I7 incomplete.** Obligations, lifecycle, `fulfilled_by`, program-level materiality, acquisition not implemented. | first-program contract §8 (I7) | not implemented |

## 3. Reconciliation with I7, F04, F05 and F06

This workstream contributes **evidence**, never story completion. It does not create a parallel story for anything those stories own; it records where composed examples exercise or need them, and routes findings to them:

| Existing requirement | Owns | Composition relationship | Destination of findings |
|---|---|---|---|
| I7 (first-program contract §8) | Need identity, existence/deferral, obligations, lifecycle, `fulfilled_by`, program materiality | K5/K7 observe Needs across multiple queries; findings on lifecycle/materiality are evidence for I7 | I7 (not promoted) |
| F04 (F04.1.a/b, F04.2.a/b) | stable scoped Needs, deduplication of shared requirements, material vs immaterial unknowns, urgency | K5/K7 shared-evidence and multiple-Need cases characterize current behavior | F04 (not promoted) |
| F05 (F05.1.a/b, F05.2.a/b) | accepting attestations, rejecting mismatch/duplicates, recording response and evaluating revision n+1 (persisted session), bounding attempts | K7 exercises the existing file-based single-request loop only; it is not F05.2.a | F05 (not promoted); iterative assessment → K9 candidate |
| F06 (F06.1.a/b, F06.2.a/b) | frozen bundles, replay, review binding and invalidation | K5 determinism and K6 digest predictions touch identity only | F06 (not promoted) |
| Stage A B-15 / §4.4 selection contract | authorized provider precedence | never assumed; conflicts stay explicit | §4.4 selection-contract work |

## 4. Slice decomposition and dependencies

[TRACKER.md](TRACKER.md) is the sole status list. Each prompt gives Given → produce, work, measurable acceptance, gates and stop point. Case IDs refer to [CASES.md](CASES.md).

| Slice | Result | Requires | Kind | Gates raised (type, §4.1) |
|---|---|---|---|---|
| [K0](prompts/K0.md) | D-R7-1..4 reconciled and finalized as experimental decisions; status records updated; R9 open findings carried; executable baseline and protected-input manifest | planning review accepted | documentation + verification | OG-K0 (acceptance, conditional) |
| [K1a](prompts/K1a.md) | Structural-analysis protocol: taxonomy, record schema, provenance classes, citation checker; pilot on one source | K0 | analysis method | — |
| [K1b](prompts/K1b.md) | Structural records for every care-plan source in the manifest | K1a | analysis | — |
| [K1c](prompts/K1c.md) | Capability matrix and frequency/co-occurrence analysis | K1b | analysis | — |
| [K2](prompts/K2.md) | Two structurally distinct, bounded, source-grounded examples, with rubric and alternatives | K1c | selection | **OG-K2** (acceptance, mandatory); OG-K2S (partial, conditional) |
| [K3](prompts/K3.md) | Source-to-language mapping, assumptions/holes register, case matrix, semantic predictions | K2 | specification + prediction | OG-K3 (partial, conditional) |
| [K4](prompts/K4.md) | Experimental programs (normal/preview, labelled companions), machine-checked mapping, representation pins and materialized scenarios — committed before evaluation | K3 | authoring | — |
| [K5](prompts/K5.md) | Mixed-scope composition evaluation against all predictions | K4 | execution | — |
| [K6](prompts/K6.md) | Predicted single-variable edits and their observed effects | K5 | execution | — |
| [K7](prompts/K7.md) | Provider assessment inside composed Recommendations (conditional) | K5 | execution | — |
| [K8](prompts/K8.md) | Consolidated, classified findings | K6 and K7 (accepted or skipped) | analysis | — |
| [K9](prompts/K9.md) | Evidence-based roadmap recommendation | K8 | planning | OG-K9 (post-acceptance) |

**Subdivision.** K1 is split into K1a/K1b/K1c because the eight care documents total ~5,400 lines: reviewing the classification method on one source before applying it to all prevents rework of every record, and the synthesis (matrix/frequencies) is reviewable separately from extraction. The K1a–K1c group together satisfy the parent K1 cases; no other parent is subdivided. An executor may propose a further bounded split (EXECUTE §8 OG-NEW) with preserved case coverage. K1b itself is executed as batches K1b.1–K1b.8 under owner authorization D-K1b-1 ([K1b batch pack](K1b/README.md)); its cases, criteria and the K1c gate are unchanged.

**Order.** The chain is serial, except that K6 and K7 both depend only on K5 and touch disjoint files; they still run one at a time in tracker order (K6 first). K7 may proceed while K6 is `awaiting-decision`. K8 needs both K6 and K7 settled: each `accepted` or `skipped` (K5, K6 and K7 are conditional slices, §9.2). The graph is acyclic (checked by [check-pack.py](check-pack.py)).

### 4.1 Gate timing

An owner gate is never a prerequisite for preparing the material the owner decides on. Each gate in [DECISIONS.md §3](DECISIONS.md#3-composition-owner-gates) has exactly one type:

| Type | When decided | What it blocks | What it does **not** block |
|---|---|---|---|
| `start` | before the named slice is promoted to `ready` | promotion of that slice | anything else |
| `acceptance` | while the raising slice is `awaiting-decision` | `accepted` verdict of the raising slice (and therefore its successors' promotion) | the raising slice's start, preparation and independent review |
| `partial` | when raised, before the named dependent work | only the named dependent cases or files (e.g. companion programs) | start or acceptance of any slice; the source-faithful work continues, and a refused gate leaves a hole or a coverage gap (§9.1) |
| `post-acceptance` | after the raising slice is accepted | work outside K0–K9 (e.g. any implementation slice) | acceptance of any Composition slice |

Promotion (`queued → ready`) requires: every *Requires* slice `accepted` or `skipped`, and every `start` gate naming the slice decided. No current gate is of type `start`; the type exists so a later `D-Kn-m` can be classified. Conditional gates that were never raised block nothing. The worked sequences (PLAN → K0 with no OG-K0 exception; K1c → K2 before any selection; K2 → K3 after approval and while OG-K2 is still pending; OG-K3 assumptions pending or refused while K4 proceeds; K9 accepted with OG-K9 pending) are executed by `check-pack.py --self-test` (scenario tests S1–S10).

## 5. Development process and prediction ordering

For each selected requirement: (1) identify it in a pinned source; (2) independently predict its behavior; (3) attempt to express it in the existing language; (4) execute the supported portion; (5) classify limitations and defects; (6) identify general language requirements; (7) prepare bounded implementation proposals where justified (K9, as recommendations only).

**K3/K4 ordering (no cycle).**

- **K3 derives from source and accepted contracts only**, without any program file: the mapping from each source requirement to language constructs (or to "inexpressible"), the authored conditions and required observations, explicit assumptions and holes, the predicted compile mode of each planned program (normal / preview / refused, with reason), an abstract case matrix (records described by concept, assertion kind, encounter, episode, coverage, provenance) and the **semantic** expected outcome of every component and program output in contract terms (Evidence status and cause class, Decision, Need existence/deferral, predicate value, Finding, Recommendation components, base eligibility, disposition and reason). K3 is committed and pushed before K4 writes any program.
- **K4 pins what depends on concrete representation**, after authoring and compilation but **before any evaluation**: query and package IDs, source declarations and codes, contract and descriptor digests (derived independently of the library under test), Need keys, exact JSON paths, and the concrete scenario inputs materialized mechanically from the K3 matrix. A materialization checker proves every concrete scenario implements its K3 abstract case. K4 may compile (compilation is predicted by K3 and compared) but may not evaluate a scenario.
- K4 never edits K3. If authoring shows a K3 prediction cannot be bound as written (for example, a construct is inexpressible), K4 records a pinned deviation against K3 with an approved classification; K5 still compares against the original K3 values.
- **K5 evaluates only.** Its expected values are K3's semantic predictions bound to K4's pins. K6 and K7 commit their own predictions before running their copies or loops.

## 6. Source grounding and provenance

Every attributed requirement cites: corpus file, its SHA-256 from the manifest (verified at use), an exact 1-based line range, and the verbatim excerpt. A checker (K1a) verifies hash and excerpt presence. Each requirement or condition is assigned exactly one provenance class:

| Class | Meaning | May be authored as executable logic? |
|---|---|---|
| `explicit` | The source states it. | yes |
| `interpretation` | Reasonable but unconfirmed reading of source text. | only as a labelled assumption under OG-K3, otherwise a hole |
| `unstated-clinical` | A clinical condition the source does not state but a real rule would need. | no; recorded as missing source information / hole |
| `authoring-assumption` | A nonclinical modelling choice (IDs, value-set naming, scenario structure). | yes, recorded |
| `implementation-limitation` | The language/runner cannot express or execute it. | no; recorded as a finding |

The design discussions in the corpus (`temporal-logic-in-prism-node-pathway.txt`, `time-acuity-reading-of-data.txt`) are not care-plan sources: they may motivate a K1 pattern but cannot ground a clinical requirement. Corpus content is never modified.

## 7. Outputs compared

Where applicable, K5–K7 compare every output surface: query evidence (status, value, unknown reasons); causes and their attribution (respecting L-1: never used to drive acquisition); Decisions; Needs (existence, deferral, key, bindings); predicates; Findings; Recommendation components (applicability, indication, prerequisites, exclusions, safety, review); base eligibility; disposition and reason; `unresolvedComponents`; provenance; and the trace fields the contract defines. Expected values come from the accepted contracts. Do not invent a universal outcome rule where the contract specifies more nuanced behavior (e.g. False∧Unknown vs True∧Unknown, preview marking, coverage-limited Unknown).

## 8. Harness and evidence quality

### 8.1 Harness requirements

An executable harness (K0 baseline script, K5, K6, K7 and their checkers) must:

| ID | Requirement |
|---|---|
| H-01 | Compile/build from the actual candidate source in the same run; fail on build failure, process-start failure, signal or timeout. |
| H-02 | Never silently use a stale build (rebuild, or verify build inputs' hash against the build). |
| H-03 | Use actual public entry points (package exports, `try-ppl`, `try-assess`), not internal modules. |
| H-04 | Compare every observed exit code with the code the runner contract assigns to the expected outcome; report observed codes only. |
| H-05 | Verify JSON `exitCode` against the observed process exit code where supplied. |
| H-06 | Distinguish a missing field from a legitimate falsy value (`false`, `0`, `""`, `null`, `[]`). |
| H-07 | Reject missing or unexpected mandatory cases (the case set equals the predicted set). |
| H-08 | Detect changes to protected inputs (K0 manifest plus the slice's own predictions and inputs). |
| H-09 | Detect stale deviation explanations (an entry that no longer matches any mismatch). |
| H-10 | Require exact predicted and observed values in each deviation entry (§8.3). |
| H-11 | Require a valid check ID, non-blank explanation, non-blank contract reference and approved classification. |
| H-12 | Distinguish harness defects (exit 2 or a dedicated harness-error status) from engine/behavior mismatches. |
| H-13 | Produce deterministic, reproducible results (byte-identical reruns; any nondeterministic field named and excluded). |
| H-14 | Leave caller inputs and accepted artifacts unchanged (verified after the run). |
| H-15 | Include negative controls for the verification machinery itself (§8.2) and positive controls showing committed explanations and legitimate falsy values are accepted. |

### 8.2 Fault testing

All fault tests run against disposable copies. There are three kinds; each must fail (or pass) **for its intended reason**, asserted by the reason category the harness reports, not merely by a non-zero exit.

1. **Behavior mutations** — wrong behavior injected into a copy of the engine, runner or their outputs (a changed value, a missing field, a wrong exit code, a missing or unexpected case, a wrong JSON `exitCode`). The build succeeds, protected inputs are intact, and the fault is caught by the intended **behavioral assertion** with **zero guard problems** and zero build/harness errors. A behavior mutation caught only by a guard does not count.
2. **Verification controls** — the verification machinery itself is exercised: a changed protected input (H-08, H-14) must be reported by the guard and fail the run with reason `protected`; a build failure, process-start failure or stale build (H-01, H-02) must stop the run **before** behavioral comparison with reason `build` or `harness` (no behavioral results reported); an invalid, incomplete or stale deviation entry (H-09–H-11) must be reported by the deviation validator with its specific reason; an injected nondeterministic field (H-13) must be reported by the rerun comparison; a harness defect (H-12) must be classified as a harness error, not a behavioral mismatch. For verification controls, other reason categories are expected to be zero where meaningful (e.g. a build-failure control reports no behavioral mismatch).
3. **Positive controls** (H-15) — committed explanations and legitimate falsy values are accepted; a non-protected change that the slice is authorized to make (e.g. K0's status-text corrections) passes the guard.

Each H-requirement a harness owns (table below) has at least one fault or control of the right kind. Report per fault: kind, what was injected, the expected reason, the observed reason, and the counts of every other reason category. In repair mode, reverting the repaired verification must make its fault or control fail.

| Verification artifact | Owns | Required faults/controls |
|---|---|---|
| K0 `baseline.sh` | H-01, H-02, H-12, H-13, H-14 (restoration of retained outputs in the historical worktree) | build-failure control; historical-output-not-restored control; summary reproducible across two runs |
| K0 `check-protected.js` | H-08 | changed protected file → `protected`; authorized status-text change → passes |
| K1a `check-records.py`, K4 `check-mapping.py` and materialization check, K6 structural check, K8 `check-findings.py`, `check-pack.py` | their own invariants only (not the H table) | one negative control per invariant they claim, plus a passing positive run |
| K5 `trial.js` and its K6/K7 extensions | H-01–H-15 | behavior mutations for H-04–H-07; verification controls for H-01, H-02, H-08–H-14; positive controls H-15 |

### 8.3 Deviation records

A prediction is never edited after the run. A mismatch is explained by an entry in the slice's `deviations.json` with: `check` (an ID that exists in the harness's check set), `expected` and `observed` present explicitly (exact values), `explanation` (non-blank), `contract` (non-blank reference) and `classification` (§8.4). Matching is exact on the (check, expected, observed) triple. Invalid entries never explain a mismatch and are reported with the reason. Entries that match no mismatch are stale and fail the run.

### 8.4 Finding classifications

Exactly one of: `demonstrated language capability`; `implementation defect`; `language limitation`; `runner or workflow limitation`; `missing source information`; `unresolved authoring decision`; `presentation or explanation limitation`; `incorrect trial prediction`; `clinical interpretation requiring review`. (This adds `runner or workflow limitation` to the R9 list.)

### 8.5 Proportionate verification and the two-part baseline

Documentation slices run `check-pack.py` and `git diff --check`. Executing slices run the K0 baseline (Node 24 and 22) before their own harness and faults. The baseline has two parts that never mix:

1. **Historical reproduction** — the PAL R9 trial, faults, `derive.js --check` and `digest.py`, and the R7 `baseline.js` and `repair-checks.js`. These pin their protected inputs to their own claim bases (R9: the whole library against `9780e52`), so **any** later edit under `libs/pathway-language/` — including K0's status-text correction in the package README — makes them fail by design (reproduced in [PLAN repair](artifacts/PLAN-repair.md) §F2). They therefore run only in an **isolated, clean, detached worktree at the pinned pre-edit baseline** `6a7be52c51899d0399cdef2a0675f2d4e94e76ee`, with `R9_OUT` and `R9_FAULTS_OUT` pointing outside the repository; the R7 scripts, which rewrite their committed JSON, run only there, and the worktree must show zero changed files afterwards (`git status --porcelain` empty) before it is removed. Historical guards are never modified, relaxed or re-pinned. Do not regenerate committed historical results, and do not rerun R6 `trial.js` (PAL R6 review N1).
2. **Current candidate** — on the slice's own working tree at its commit: `npm ci`, typecheck, build, the package test suite and test inventory, conformance validator and self-test, canonical cross-check, `programs/check.py`, `R1/check.js`, the PPL whitespace check (committed state), CI-helper tests, production audit, `git diff --check`, `check-protected.js` (from K0's manifest onward) and `check-pack.py`. These do not pin the package README and pass with K0's status-text corrections (demonstrated in [PLAN repair](artifacts/PLAN-repair.md) §F2).

No slice rebuilds historical suites beyond these commands.

## 9. Limitations, blockers, findings and decisions

- **Finding, continue.** A source requirement the language cannot express; a compile refusal; a runner limitation; an engine defect affecting some cases; a wrong prediction. Record it, classify it (§8.4), keep the affected source condition as a hole or out-of-scope item, and continue with the independent supported cases. A slice can be accepted with serious findings.
- **Blocker, stop the slice.** The slice's acceptance criteria cannot be evaluated at all: failed or stale build, changed protected input, invalid prerequisite artifact, untrustworthy harness, or (K5–K7) K4 produced nothing executable or preview-evaluable for the slice's purpose — in which case the prompt's skip criteria apply instead where defined. Record and stop; do not report partial success as success.
- **Owner decision.** Continuing requires new semantics, a clinical interpretation or assumption not already authorized, a care-plan section selection, a synthetic companion, a change to an accepted decision or contract, or a scope deviation. Raise `D-Kn-m` (DECISIONS.md) and enter `awaiting-decision`.

Unsupported capabilities never prevent the documentation and evaluation of independent supported cases.

### 9.1 Coverage gaps

A `mandatory` case ([CASES.md](CASES.md)) is satisfied only by being **exercised**. When it cannot be exercised under the slice's authority, it becomes an explicit **coverage gap** — never "not applicable", never a pass and never capability success. Behavioral acceptance criteria are not weakened to fit what the language supports.

| Gap type | Arises when | Required evidence | Classification carried to K8 |
|---|---|---|---|
| `source` | no selected section contains the structure, and no synthetic companion was authorized (OG-K2S refused or not justified) | the K2 coverage table row and, where raised, the OG-K2S decision | `missing source information` |
| `language` | the requirement is inexpressible or compilation refuses it | K3 mapping row or K4 compile diagnostic | `language limitation` |
| `runner` | the public API or runner refuses the step (e.g. requests from preview programs; follow-up requests from answered state) | observed refusal with its actual exit code, or the cited runner rule | `runner or workflow limitation` |
| `prerequisite` | an upstream slice was skipped or produced nothing for the case | the upstream skip review or artifact | inherits the upstream gap's class |

Each gap records: case ID, type, evidence, the slice in which it arose and its destination. Every gap is copied into the K8 register and evaluated by K9. A reviewer rejects a gap whose case was feasible under the slice's authority (a blocking finding). `source` gaps must be disclosed by K2's coverage check **before** selection, so the owner's OG-K2 decision is made knowingly; a `source` gap first found later is recorded with a reference to the K2 coverage row it contradicts and reviewed as a possible K2 defect (TRACKER invalidation path).

**Trial execution completeness** = every mandatory case is exercised or is a gap with accepted evidence. **Capability success** is computed only from exercised cases. Both verdicts list the gaps separately.

### 9.2 Conditional slices and skips

K5, K6 and K7 are conditional slices whose prompts give *Execution criteria*, *Partial execution* rules and *Skip criteria*. A skip follows the normal claim: the executor claims the slice, verifies the skip criteria, writes `artifacts/Kn.md` with the evidence and the resulting `prerequisite` gaps for every mandatory case of the slice, and sets the slice `in-review` with "skip requested". Only an independent reviewer sets `skipped`. A skipped slice satisfies its successors' *Requires* exactly like an accepted one; K8 proceeds after either permitted outcome for K6 and K7.

## 10. Scope and roadmap governance

- K0–K9 investigate composition with the **existing** language. Compiler, evaluator or runner changes require separately proposed and reviewed implementation slices, after OG-K9.
- No diagnosis-specific engine branches. No invented clinical requirements.
- No assumption that every unknown should trigger a provider request; no automatic decision that an accepted answer resolves a Need; no authority inferred from an answer.
- No assumption that absence of evidence is an explicit denial. No silent completion of authoring holes.
- No automatic provider precedence; no automatic resolution of contradictory evidence.
- No production integration or acquisition.
- No promotion of I7, F04, F05, F06, clinical or delivery status.
- No change to C3, which remains an independent human-review activity of the provider-assessment loop.
- No change to the corpus, conformance fixtures, `programs/`, or accepted artifacts and reviews of earlier packs, except K0's explicitly listed in-place status-text corrections and its appended PAL TRACKER log entry ([prompts/K0.md](prompts/K0.md) step 2). Historical verification guards are never modified or re-pinned (§8.5).

## 11. Completion

The workstream completes when K9 is accepted. It reports two separate verdicts: **trial execution completeness** (every mandatory case exercised, or a coverage gap with accepted evidence, §9.1) and **capability success** (which composed behaviors the existing language supports, computed from exercised cases only; gaps are listed, never counted as success). Neither is clinical validation. The next implementation workstream is chosen by the owner (OG-K9).
