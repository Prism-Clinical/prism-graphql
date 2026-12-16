# Slice tracker

This is the sole operational status list for this workstream. It does not change I7, Stage A, clinical approval or F04/F05 story status. Baseline: `6950cfa`; inspect fresh branch state before execution.

Planning review: [`changes-requested`](reviews/PLAN.md) at `3631619`; amendments in [PLAN repair](artifacts/PLAN-repair.md); re-review `accepted` at `8ece0af`. A0 accepted at `38bc0ab`; D-A1-1 is owner-approved; A1 accepted at `c39662a`; A2 accepted at `d891bd1`; A3 accepted at `23f0651`; A4 accepted at `72a1df9`; B1-P1/P2/P3 are owner-approved on 2026-12-03; B1 accepted at `926c610`; B2a proposal recorded at base `15be957`; B2a-P1..P6 as revised in `a1b697e` are owner-approved on 2026-12-03; B2a review at `17aecd5` is `changes-requested` (F1 snapshot-binding input, F2 step-1 configuration scope); re-review `accepted` at `03275a3`; B2b proposal recorded at base `39da4b2` and is `in-review`; B2b-P1..P7 and both amendments as revised in `72f4013` are owner-approved 2026-12-06; B2b review at `5563564` is `changes-requested` (F1: unaccounted change to the nine existing GERD synthetic regression outcomes); SPEC §4 walkthrough recorded for G and H; B3a required, B3b skip not decided. F1 repair at `3c5cccd` re-reviewed `accepted` (companion GERD coverage edits verified to preserve all nine full outputs); B3a executed at base `164afa5` and is independently accepted at `84768e4` (compiler descriptor support, program and GERD companion edits). B3b is ready for conditional assessment; no skip is approved. B3b assessed at base `8cdf2e7` and is `in-review` with an evidence-backed skip recommendation (no evaluator change; W0–W5 reproduce on the B3a-compiled programs; descriptor add/remove invariant); the skip is not approved until independent review.

B3b independently reviewed at `68d3a04` and marked `skipped` on 2026-12-07; B4 subsequently executed at base `580f9f7` and was `in-review`: pure response validator `experimentalValidateAssessmentResponse` (B2a 15-step order, B2b-P7 registry/content binding, private accepted-result binding for B5); prompt exclusion aligned with the required step-12 `experimentalQueryNeed` call; approved bare `payloadDigest` kept, no amendment requested. Review at `a00d389` requested changes (F1: lossy capture before fingerprint validity); F1 repaired at base `7778833` and B4 returned to `in-review`.

After planning review acceptance, A0 becomes `ready`. A queued slice becomes ready when all prerequisites are accepted (or conditionally skipped with reviewed evidence) and its semantic decisions are settled. No elapsed-time approval. Reviewer C3 is a human gate.

| ID | Slice / prompt | Requires | State | Evidence / review |
|---|---|---|---|---|
| A0 | [Baseline and requirement accounting](prompts/A0.md) | — | accepted | [A0 artifact](artifacts/A0.md); base `76af2dc`; [review](reviews/A0.md) accepted at `38bc0ab` |
| A1 | [Select two source-backed examples](prompts/A1.md) | A0 | accepted | [A1 artifact](artifacts/A1.md), D-A1-1 owner-approved 2026-12-02; [review](reviews/A1.md) accepted at `c39662a` |
| A2 | [Interaction stories and expected outputs](prompts/A2.md) | A1 | accepted | [A2 artifact](artifacts/A2.md); base `f5efcda`; [review](reviews/A2.md) accepted at `d891bd1` |
| A3 | [Acceptance matrix and decision register](prompts/A3.md) | A2 | accepted | [A3 artifact](artifacts/A3.md); base `7a45730`; [review](reviews/A3.md) accepted at `23f0651`; D-A3-1..6 remain open owner decisions |
| A4 | [Gap map and delivery amendment](prompts/A4.md) | A3 | accepted | [A4 artifact](artifacts/A4.md); base `4f2d7e1`; [review](reviews/A4.md) accepted at `72a1df9`; no semantic decisions or skips approved |
| B1 | [Authored assessment boundary](prompts/B1.md) | A4 | accepted | [B1 proposal](artifacts/B1.md); base `3978939`; B1-P1/P2/P3 owner-approved 2026-12-03; [review](reviews/B1.md) accepted at `926c610` |
| B2a | [Response binding and trust contract](prompts/B2a.md) | B1 | accepted | [B2a contract](artifacts/B2a.md); base `15be957`; B2a-P1..P6 owner-approved 2026-12-03 at `a1b697e`; [review](reviews/B2a.md) changes-requested at `17aecd5`, re-review accepted at `03275a3`; optional O2/O4/O6 open |
| B2b | [Evidence representation and next-input contract](prompts/B2b.md) | B2a | accepted | [B2b artifact](artifacts/B2b.md); P1–P7 and both amendments owner-approved at `5563564`; [review](reviews/B2b.md) changes-requested at `5563564`, re-review accepted at `3c5cccd` (SPEC §4 walkthrough recorded; B3a required; no B3b skip); optional O3 nit/O4 open |
| B3a | [Compiler support if required](prompts/B3a.md) | B2b | accepted | [B3a artifact](artifacts/B3a.md); [review](reviews/B3a.md) accepted at `84768e4`; no blocking findings |
| B3b | [Evaluator support if required](prompts/B3b.md) | B3a | skipped | [Artifact](artifacts/B3b.md); [independent review](reviews/B3b.md) at `68d3a04` verifies existing evaluator capability; no code required |
| B4 | [Response validation implementation](prompts/B4.md) | B3b | accepted | [B4 review](reviews/B4.md) changes-requested at `a00d389`, re-review accepted at `2def1ee` (F1 fixed); repaired at base `7778833` (strict one-pass copy of fingerprinted content and trusted state; 141 validator tests, package suite 1364/1364); [B4 artifact](artifacts/B4.md); bare `payloadDigest` kept |
| B5 | [Validated response to evidence](prompts/B5.md) | B4 | accepted | [B5 artifact](artifacts/B5.md); base `6607ef1`; converter `experimentalConvertAcceptedAssessment` (B2b §3 record, B4 ownership binding); 20 converter tests, package suite 1384/1384 |
| B6 | [Immutable next evaluation input](prompts/B6.md) | B5 | accepted | [B6 review](reviews/B6.md) changes-requested at `490722c` (F1: mandatory harness coverage), re-review changes-requested at `91b4402` (F1 fixed; F2: non-empty subject restriction); F2 repaired at base `0d643ba` (any string subject, including `""`); [B6 artifact](artifacts/B6.md); 62 tests, package suite 1446/1446 |
| B7 | [Connect reevaluation](prompts/B7.md) | B6 | accepted | [B7 artifact](artifacts/B7.md); base `22246b3`; `experimentalReevaluateAssessmentTransition` (B6-verified transition + same package object, existing executor and queryNeed per side); 33 tests, package suite 1479/1479 |
| B8 | [Trial runner response workflow](prompts/B8.md) | B7 | accepted | reviewed `4f9706c`; F1–F4 fixed; [review](reviews/B8.md), [artifact](artifacts/B8.md) |
| C1 | [Execute both acceptance packets](prompts/C1.md) | B8 | accepted | re-reviewed `ee56a00`; F1 fixed; [review](reviews/C1.md), [artifact](artifacts/C1.md) |
| C2 | [Controlled change isolation](prompts/C2.md) | C1 | accepted | reviewed `ff828aa`; [review](reviews/C2.md), [artifact](artifacts/C2.md); 15 K1 mismatches explained |
| C3 | [Independent human review](prompts/C3.md) | C2 | awaiting-human-review | [preparation review](reviews/C3.md) at `c7687f3`: ready for a human session, independent dry run 14/14; no human participant yet |
| C4 | [Choose the next capability](prompts/C4.md) | C2; C3 feedback when available | accepted | [Review](reviews/C4.md) at `081b253`; planning only, no new semantics accepted |

## Allowed transitions

- ready → queued: a newly identified prerequisite or plan-review gate is recorded; preserve the reason.
- queued → ready: dependencies and semantic gates verified (A0 additionally requires accepted plan review).
- awaiting-decision → in-progress: the owner decision is linked and dependent work resumes.
- awaiting-human-review → in-review: actual observations are recorded; acceptance still requires review.
- ready → in-progress: executor claims one slice and records the branch base.
- in-progress → in-review: artifact and required checks complete.
- in-review → changes-requested or accepted: independent review records evidence.
- changes-requested → in-progress: repair the same slice; do not append a new feature.
- conditional B3a/B3b → skipped: reviewer verifies existing support; skipping is not an executor shortcut.
- any active slice → awaiting-decision: name the exact unresolved semantic decision and owner.
- C3 → awaiting-human-review until actual reviewer observations exist.

An agent may accept engineering work only against already accepted criteria. New truth, identity, precedence, trust or lifecycle semantics need explicit owner decisions. A clean code review is not clinical approval. Record review target commits in reviews, not a guessed self-referential hash in an executor artifact.

B4 independently reviewed on 2026-12-08 at `a00d389`: changes-requested (F1). B5 remains queued; no new owner decision required.

B4 re-review on 2026-12-08 at `2def1ee`: accepted, F1 fixed and no new blocking findings. B5 is ready and unexecuted.

B5 independently reviewed at `874454d` on 2026-12-08: [accepted](reviews/B5.md), no blocking findings. B6 is ready and unexecuted.

B6 independently reviewed at `490722c` on 2026-12-08: [changes-requested](reviews/B6.md), F1 mandatory harness coverage not enforced. B7 remains queued.

B6 re-review at `91b4402` on 2026-12-08: [changes-requested](reviews/B6.md). F1 resolved; F2 coverage rejects the explicitly permitted empty-string subject. B7 remains queued.

B6 re-review at `456e68d` on 2026-12-08: [accepted](reviews/B6.md); F1 and F2 resolved, no new blocking findings. B7 is ready and unexecuted.

B7 independently reviewed at `b6ff04d` on 2026-12-08: [accepted](reviews/B7.md), no blocking findings. B8 is ready and unexecuted.

B8 independently reviewed at `37ef3b6` on 2026-12-08: changes-requested ([review](reviews/B8.md)). Repair F1–F3 before re-review; C1 remains queued.

B8 F1–F3 repaired on 2026-12-09 (artifact § Repair); returned to in-review for re-review. C1 remains queued.

B8 re-reviewed at `196356a` on 2026-12-09: F1–F3 fixed; changes-requested for F4 (partial-write rollback). C1 stays queued.

B8 F4 repaired on 2026-12-09 (artifact § Repair F4); returned to in-review for re-review. C1 remains queued.

B8 accepted at `4f9706c` on 2026-12-09: F4 fixed, no blocking findings. C1 is ready and unexecuted.

C1 executed at base `1bd4212` on 2026-12-09 ([artifact](artifacts/C1.md)): every PA case reported; in-review. C2 remains queued.

C1 reviewed at `2f77996` on 2026-12-09: changes-requested for F1 (ignored build failure in --dist). C2 remains queued.

C1 F1 repaired on 2026-12-09 (artifact § Repair F1); returned to in-review for re-review. C2 remains queued.

C1 accepted at `ee56a00` on 2026-12-09: F1 fixed, no blocking findings. C2 is ready and unexecuted.

C2 claimed at base `cbe9cb4` on 2026-12-09: in-progress. Predicted change matrices committed before either modified copy was run. C3 remains queued.

C2 executed on 2026-12-09 ([artifact](artifacts/C2.md)): both predicted matrices run; no unexplained mismatch; in-review. C3 remains queued.

C2 accepted at `ff828aa` on 2026-12-09: no blocking findings; K1 explained with predictions preserved. C3 ready for preparation, unexecuted; genuine human feedback remains required.

C3 packet prepared at base `a1c0eb8` on 2026-12-09 ([artifact](artifacts/C3.md)): participant and facilitator materials, answer key and agent dry run (14/14). No human participant; no observations recorded. awaiting-human-review. C4 remains queued.

C3 preparation reviewed at `c7687f3` on 2026-12-09: no blocking preparation findings; independent macOS / Node 24.4.1 dry run 14/14 with byte-identical transcript. Awaiting genuine human observations; C4 remains queued. See [review](reviews/C3.md).

Owner sequencing amendment, 2026-12-09: C4 may proceed from C2 while C3 awaits a real participant. C4's planning artifact is in-review, not self-accepted. C3 status is unchanged. See SPEC §9.

## Recommendation workstream

These local R IDs do not replace retained delivery stories. Only the first contract slice is specified for execution; later slices are outlined in C4 and must receive precise prompts after its contract is reviewed.

| Slice | Result | Prerequisite | Status |
|---|---|---|---|
| [R1](prompts/R1.md) | One fixed education recommendation contract and independent cases | C4 accepted | accepted ([review](reviews/R1.md), re-review at `e5c7596`; F1/F2 fixed; D-R1-1..7 approved) |
| [R2](prompts/R2.md) | Compiler support for the accepted Recommendation contract (no evaluation) | R1 accepted | accepted ([artifact](artifacts/R2.md); base `f03e128`; compiler only, explicit executor refusal; 1563/1563) | <!-- Reviewed at 10c44fc; see reviews/R2.md. -->
| [R3](prompts/R3.md) | Bounded Recommendation disposition reducer over evaluated typed inputs (no program integration) | R2 accepted | accepted ([artifact](artifacts/R3.md); base `b69bcf7`; pure reducer, no executor integration; 1642/1642) | <!-- Reviewed at f84be12; see reviews/R3.md. -->
| [R4](prompts/R4.md) | Normal-mode Recommendation integration (supplied, raw, reevaluation; preview still refused) | R3 accepted | accepted ([review](reviews/R4.md), target `ada97e0`; normal supplied/raw/reevaluation; preview still refused; 1741/1741) |
| [R5](prompts/R5.md) | Bounded Recommendation preview integration (supplied and raw preview; R1 §4 component markers) | R4 accepted | accepted ([artifact](artifacts/R5.md); base `efb9ac7`; supplied and raw preview; R1 §4 markers; 1795/1795) | <!-- Reviewed at 829e1de; see reviews/R5.md. -->
| [R6](prompts/R6.md) | Bounded source-grounded Recommendation trial (GERD/UTI sketches in supplied preview; labelled runnable companions; provider loop; two predicted edits) | R5 accepted | accepted ([review](reviews/R6.md), target `37acc0f`; [artifact](artifacts/R6.md); base `0473d49`; predictions pre-committed `a7c484a`; 194/202 predicted fields, 8 explained; same engine behavior GERD/UTI) |
| [R7](prompts/R7.md) | Episode-scoped assertion admissibility: contract only | R6 accepted | accepted ([re-review](reviews/R7.md) at `bfb0a61`; D-R7-1..4 provisional, D-R7-5(a) approved) |
| R8a | [Language, S3, identity and Need](prompts/R8a.md) ([R7](artifacts/R7.md) §7) | R7 and [M5b](https://github.com/Prism-Clinical/prism-graphql/blob/06433ff49b657ab27cd07ab0cf12cbb3c0589116/docs/superpowers/records/pathway-language/merge-readiness/reviews/M5b.md) accepted | accepted ([independent re-review](reviews/R8a.md) at `4882a7b`, F1/F2 resolved, [artifact](artifacts/R8a.md) §9; base `bc087c2`; expectations `37afc60` before implementation; 1873/1873; compiled programs byte-identical) |
| R8b | [Origin capture, B4–B7 and runner integration](prompts/R8b.md) | R8a accepted and merged | accepted ([review](reviews/R8b.md) at `9c44f63`; [artifact](artifacts/R8b.md); merge `9723bfe`, claim base `9f54cb7`; expectations `c72d836`) |
| R9 | [Episode-scope trial of the R6 companions](prompts/R9.md) ([R7](artifacts/R7.md) §§6–7) | R8b accepted and merged | accepted at `b4c36fa` (F1–F3 resolved; [review](reviews/R9.md), [artifact](artifacts/R9.md); `feat/ppl-r9-episode-scope-trial`, expectations `72c4134`) |

Implementation does not start merely because the planning gate was relaxed. R1's semantic proposals require review/owner resolution where they extend accepted contracts. C3 feedback remains an input throughout.

C4 independently accepted at `081b253` on 2026-12-09; R1 ready, unexecuted. R1 handoff note O1: explicitly include reordered independent declarations as an invariance case before defining implementation acceptance. C3 remains awaiting-human-review.

R1 executed at base `d79c08a` on 2026-12-09 ([artifact](artifacts/R1.md)): contract, two source-model sketches and cases R1-C01..C18, G01..G08, P01..P13, H01..H05, E01..E13, X01..X02 and O01..O03 (review note O1). No implementation. awaiting-decision on D-R1-1..7 (declaration and groups, action and identity, nonclinical safety statement, review requirement, output shape, preview marking, applicability edge). R2 (compiler only) is specified in R1 §8 but not ready. C3 remains awaiting-human-review.

R1 revised on 2026-12-09 after recommendations received (artifact §9, explicitly not owner approvals): group-hole rule made consistent (only complete elements or one whole-group hole; E14–E16 reject partial groups in both modes); source-sketch prerequisites changed from `[]` to hole H-EDU-PREREQUISITES. D-R1-1..7 remain unapproved; R1 stays awaiting-decision; R2 unstarted.

Owner approved D-R1-1..7 as revised at `9d39692` on 2026-12-09. Approval recorded; R1 in-review, R2 unstarted, C3 awaiting-human-review. Earlier pending-decision notes are historical.

R1 reviewed at `f7b2a47`: changes-requested for two contract inconsistencies (F1 safety marker propagation, F2 hole diagnostic precedence). No new owner decision. Repair/re-review before R2; C3 remains awaiting-human-review.

R1 repaired on 2026-12-10 for review F1/F2 only (artifact §10): §5 sketch marker sets split (base = I/P/X holes; disposition adds H-EDU-SAFETY); §4 hole diagnostic precedence (position before type) with E17–E20; `check.js` gains checks for both. D-R1-1..7 unchanged and approved. R1 in-review; independent re-review next; R2 unstarted; C3 awaiting-human-review.

R1 accepted on independent re-review at `e5c7596` on 2026-12-10: F1/F2 fixed, no new blockers. Next handoff is R2 compiler-only prompt preparation from R1 §8; no R2 implementation started. C3 remains awaiting-human-review.

R2 claimed at base `f03e128` on 2026-12-10: in-progress. Prompt derived from accepted R1 §8. Baseline: package suite 1518/1518, `programs/check.py` OK, compiled output of all 11 tracked programs (normal and preview) recorded for byte comparison. C3 remains awaiting-human-review.

R2 executed on 2026-12-10 ([artifact](artifacts/R2.md)): Recommendation declaration compiled and preview-marked per accepted R1 §2/§4; derived applicability edge; position-before-type hole diagnostics; program-evaluating entry points refuse Recommendation packages. R1-E01..E20, H01..H05 (compile), X01/X02 (compiled), O01..O03 and both sketches tested from R1 values; 9/9 existing programs byte-identical; 8 fault checks detected. No new semantic decision. in-review; reducer slice not started. C3 remains awaiting-human-review.

R2 accepted at `10c44fc` on 2026-12-10 ([review](reviews/R2.md)): compiler-only scope; no blocking findings for parsed-JSON inputs. Optional sparse direct-JavaScript group guard recorded. Next is reducer-slice prompt preparation, not implementation. C3 remains awaiting-human-review.

R3 claimed at base `b69bcf7` on 2026-12-10: in-progress. Prompt derived from accepted R1 §2 (group semantics, effective indication) and §3 (rows, D-R1-3/4/5). Baseline on Node v20.20.0: package suite 1563/1563, `programs/check.py` OK, `R1/check.js` OK. Pure reducer only; no executor integration. C3 remains awaiting-human-review.

R3 executed on 2026-12-10 ([artifact](artifacts/R3.md)): `experimentalReduceRecommendation`, a pure reducer over evaluated complete Decisions (fixture IDs or NodeRefs) implementing R1 §2 group semantics and §3 rows/output; existing evaluator `all` reused unchanged. R1-C01..C18 and G01..G08 exact from R1 values; 12 fault checks detected. No new semantic decision. R2 executor refusals unchanged. in-review; integration slice not started. C3 remains awaiting-human-review.

R3 accepted at `f84be12` on 2026-12-10 ([review](reviews/R3.md)): standalone reducer only, no blocking findings. Next is bounded integration-prompt preparation; no integration started. C3 remains awaiting-human-review.

R4 claimed at base `9dcd51a` on 2026-12-10: in-progress. Prompt derived from accepted R1 §3 and the R3 review handoff. Baseline on Node v20.20.0: package suite 41 suites 1642/1642, `programs/check.py` OK, `R1/check.js` OK. Normal paths only; preview Recommendation execution stays refused; zero-query raw execution stays rejected. C3 remains awaiting-human-review.

R4 executed on 2026-12-10 ([artifact](artifacts/R4.md)): normal-mode Recommendation evaluation in the shared program evaluator (components by existing expressions, applicability from the same evaluation, R3 reducer), R1 §3 output with declaration identity, action and five trace entries; supplied (fixture IDs), raw one/multi-query (NodeRefs) and assessment reevaluation. Preview Recommendation execution and zero-query raw execution still refused. R1-P01..P13, X01/X02, O01/O02 exact from R1 values; 6 fault checks detected; three R2 refusal tests and one R3 boundary test updated for the retired normal refusal. No new semantic decision. in-review; preview integration not started. C3 remains awaiting-human-review.

R4 accepted at `ada97e0` on 2026-12-11 ([review](reviews/R4.md)): no blocking findings; normal-mode integration only. Next is bounded preview-integration prompt preparation, not implementation. C3 remains awaiting-human-review.

R5 claimed at base `efb9ac7` on 2026-12-11: in-progress. Prompt derived from accepted R1 §4 (D-R1-6) and the R4 review handoff. Baseline on Node v20.20.0: package suite 42 suites 1741/1741, `programs/check.py` OK, `R1/check.js` OK. Zero-query raw execution stays rejected. C3 remains awaiting-human-review.

R5 executed on 2026-12-11 ([artifact](artifacts/R5.md)): both preview entry points evaluate Recommendations in the shared evaluator; complete ones equal normal mode (R3 reducer), holed ones carry the R1 §4 component markers (checked against the compiler's static markers), computed with the reducer's combinators only on complete inputs; a safety hole is `{marker}`, never NoChecksDeclared. H01–H05, both sketches (supplied preview) and the acceptance list tested from R1 values; 7 fault checks detected with and without the static-marker invariant; four earlier preview-refusal tests updated. Zero-query raw execution still rejected. No new semantic decision; `safety` marker shape flagged. in-review; next slice not started. C3 remains awaiting-human-review.

R5 accepted at `829e1de` on 2026-12-11 ([review](reviews/R5.md)): bounded Recommendation preview integration, no blocking findings. Next is source-grounded trial prompt preparation, with zero-query raw support still deferred. C3 remains awaiting-human-review.

R6 claimed at base `0473d49` on 2026-12-11: in-progress. Prompt derived from the accepted C4 slice 5, R1 §5 (R1-G1..G3) and the R5 review handoff. Trial only: no engine change; zero-query raw execution stays out of scope (the sketches use supplied-results preview). Agent-run engineering trial, not C3. C3 remains awaiting-human-review.

R6 executed on 2026-12-11 ([artifact](artifacts/R6.md)): both R1 sketches previewed unchanged through supplied results (exact R1 §5 markers; normal compile and the request command refused); labelled GERD/UTI companions (assumptions A-SCOPE/IND/ADM/SRC/PRE/EXC/SAFE, one template) ran C1–C8 and the provider loop through the existing runner; predictions committed before execution, 194/202 fields exact, 8 low-confidence candidate-list misses explained by evidence-query §5.1; edits X1 (action text) and X2 (admit PatientReport) changed exactly what was predicted. No engine change; no owner decision requested (A-IND wording flagged as a review point); gaps G1–G9 classified, not implemented. Agent-run trial, not C3. in-review; next slice not started. C3 remains awaiting-human-review.

R6 accepted at `37acc0f` on 2026-12-11 ([review](reviews/R6.md)): trial rerun reproduces byte-identical results (exit 0, 8 explained mismatches); package suite 1795/1795; no blocking findings; A-IND wording found within R1-G1 (option (a) acceptable, (b) a bounded repair if the owner prefers). C4 slices 1–5 are complete; no R slice is queued. Next is a reviewed planning slice choosing one capability from G1–G9 and the retained backlog; new admissibility or Need semantics need owner decisions. C3 remains awaiting-human-review.

Owner selected R6 gap G2 as the next capability on 2026-12-11. [R7](prompts/R7.md) prepared: contract-only, with seed decisions D-R7-1 (authored form), D-R7-2 (Need identity without an encounter check), D-R7-3 (unknown evaluation encounter) and D-R7-4 (cross-encounter conflict, no recency precedence). No option approved; R7 ready, unexecuted. C3 remains awaiting-human-review.

R7 claimed at base `2dba3f1` on 2026-12-11: in-progress. Contract and decisions only; no engine, fixture, program or corpus change. The only runs are the step 1 baseline reproductions. C3 remains awaiting-human-review.

R7 executed on 2026-12-11 ([artifact](artifacts/R7.md)): contract proposal only. Baseline reproduced (`R7/baseline.js`, 4/4: C5b `Inadmissible`/`OtherEncounter`, omitted encounter rule `SOURCE_INVALID`, unknown encounter defers the Need, keys differ only by encounter). Proposed form `admissible.encounter: {"anyInEpisode": true}` (S3 `NotConsulted`, distinct digest, every existing contract, digest and key unchanged); amendment text for EQ §2.2/2.4/2.7/6.2, NI §1/2.1/3, FP subset and, under D-R7-2(b), B2a/B5; cases 150–159 derived (EA-104 analogue deferred to R8 with reason); R6 effect predicted (only C5b changes in projection); R8/R9 outlined. awaiting-decision on D-R7-1..4 (recommended 1(c)+1′ keep identifiers, 2(b)+2(b)-i, 3(ii), 4 as stated). No implementation. C3 remains awaiting-human-review.

R7 decisions on 2026-12-11 ([artifact §3.0](artifacts/R7.md)): the owner approved D-R7-1 (c) + 1′, D-R7-2 (b) + 2(b)-i, D-R7-3 (ii) and D-R7-4 as stated, **provisionally** (to revisit after practical testing). Owner feedback recorded: the setting is per question node, not per care plan; changeable symptoms and conditions stay same-encounter; nothing is closed forever. Deferred, not queued: deliberate override with crossed-out history and authority, distinguishing unintended contradiction, time-based re-asking, per-concept defaults. awaiting-decision → in-review. Next: independent review of R7; R8 not started. C3 remains awaiting-human-review.

R7 F1–F3 repaired on 2026-12-13 at base `329215f` ([artifact §8](artifacts/R7.md)); contract only, review record untouched. F1: three encounters distinguished (origin, validation, admissibility); trusted request-time `originEncounter` (EncounterBinding, present iff the key has no encounter) carried through request issue, B4 steps 1/12a/15, B5 (record encounter = origin, omitted if unknown, never the validation encounter), B6 and B7; the Need key and snapshot fingerprint are unchanged. F2: case 159 split into 159a–c over the answer-capable R6 GERD pair (b42fb95e… vs twin 8a9b5a12…, verified three ways); `d-eo`/case 156 unchanged; undeclared-source negative control kept. F3: key-shape-dependent B7 encounter test; R8 split into R8a (language) and R8b (request capture, B4–B7, runner) before R9; loop cases L1–L10; R9 keeps the exact-deviation-pair follow-up. Evidence: `R7/repair-checks.js` 7/7 on the current engine, `baseline.js` 4/4 unchanged. New decision **D-R7-5** (accept a response when the validation encounter differs from the origin; recommended (a) same-context acceptance, rejection `OriginEncounterChanged`): changes-requested → awaiting-decision. C3 remains awaiting-human-review.

D-R7-5 owner-approved on 2026-12-13 ([artifact §3.5](artifacts/R7.md)): option (a), same-context acceptance. Known N1 → N1 accepted if otherwise valid; N1 → N2, known → unknown and unknown → known rejected `OriginEncounterChanged`; unknown → unknown accepted, preserving the unknown origin (no invented encounter). A rejection produces no evidence and no automatic new request; a fresh request may be initiated explicitly. This restricts only the current experimental provider-response workflow, not the language or the reuse of accepted evidence across encounters of an episode where the authored rule permits it. Asynchronous cross-encounter response acceptance (separate request and response encounter provenance) recorded as a future capability. §5.1 updated (L2–L5c). awaiting-decision → in-review for independent re-review; R8a/R8b not started. C3 remains awaiting-human-review.

2026-12-14: **Experimental baseline merged; R8a handoff prepared.**
- **Merge:** PR #64 merged into `main` as `bc087c2222a6054f06b8bd0a3c971a6d004c5774`. The merge-readiness record is M5b, on `docs/pathway-language-direction`, in review.
- **Branch:** this work pack continues on `feat/ppl-r8a-episode-scope`, branched from `main` at that commit. The package baseline there is 1,795/1,795 tests in 43 suites, and every conformance, program and R1 check passes.
- **R8a:** the execution prompt is [prompts/R8a.md](prompts/R8a.md). R8a is ready but **not claimed**; it starts after M5b closeout acceptance or an explicit owner release of the pause.
- **Status:** R7 accepted (D-R7-1..4 provisional, D-R7-5(a) approved). R8b and R9 queued. C3 awaiting-human-review.
- **Practice from here:** one bounded slice per branch and PR, each from the latest `main` (EXECUTE.md steps 1 and 8).

2026-12-14. **R8a handoff reviewed** at `c2d03a9`. The branch starts directly at PR #64 merge `bc087c2`. [M5b closeout accepted](https://github.com/Prism-Clinical/prism-graphql/blob/06433ff49b657ab27cd07ab0cf12cbb3c0589116/docs/superpowers/records/pathway-language/merge-readiness/reviews/M5b.md). The pause is lifted. R8a is ready and unclaimed. Preserve the five-member boundary until R8b and demonstrate cross-case expectations with explicit comparisons. This review covers preparation only. R8b and R9 remain queued. C3 awaits human review.

2026-12-14. **R8a claimed**: in-progress on `feat/ppl-r8a-episode-scope` (base `bc087c2`, handoff head `090ca74`). Baseline reproduced on Node 24.24.0 (1795/1795, 43 suites; R7 scripts 4/4 and 7/7; compiled output of 29 tracked programs recorded). EA-104 analogue derived (EA-160, no decision needed) and contract-derived expectations committed before implementation ([artifact](artifacts/R8a.md) §§2–3). R8b and R9 queued. C3 awaiting-human-review.

2026-12-14. **R8a in review.** Implemented `{"anyInEpisode": true}` (compiler, S3 `NotConsulted`, four-member episode-only Need keys, deferral per D-R7-3(ii)); contract text EQ §2.2/2.4/2.7/6.2 and group U, NI §1/2.1/3, FP subset/I7; twin query and fixtures EA-150..155b, EA-160; B4 refuses episode-only keys until R8b. 1854/1854 in 44 suites; validate 181 fixtures, self-test 35/35; all 29 tracked programs compile byte-identically; R7 scripts 4/4 and 7/7. Fault checks: 1–7, 8a, 8b and 9 detected; 8c (B5 cast) unreachable by ownership. Deviation: type-only narrowing edits in three existing test files ([artifact](artifacts/R8a.md) §5). Next: independent review. R8b and R9 queued. C3 awaiting-human-review.

2026-12-14. [R8a review](reviews/R8a.md) at `4db7077` requests repairs for mutable rule identity affecting B4 and numeric boolean equivalence in the fixture validator. No owner decision. R8b and R9 queued. C3 awaits human review.

2026-12-15. **R8a repaired; back in review.** F1: the exported `EPISODE_ONLY_ENCOUNTER_RULE` is frozen, and identity recognizes the episode-only rule from private canonical bytes. Reproduced first: the mutated rule gave a genuine acceptance and a B5 record at N1, and inverted deferral. Now step 12 still refuses, and keys, deferral and all four digests are unchanged after six mutation attempts. F2: `validate.py` uses one exact predicate (`is True`, exactly one member) for the twin and inline classification; reproduced first with the numeric twin. 1873/1873 in 44 suites on Node 22 and 24 (+19); self-test 53/53 (+18); 181 fixtures; compiled programs byte-identical. Faults 1, 1+2, 3, 4, 5 and 6 detected; fault 2 alone unreachable while the rule is frozen. No fixture, program, corpus, retained result or review record changed. No owner decision. Next: independent re-review. R8b and R9 queued. C3 awaiting-human-review.

2026-12-15. [R8a accepted](reviews/R8a.md) at `4882a7b`. R8b is ready and unclaimed. Use a fresh branch from main containing R8a after its PR merges. R9 stays queued. C3 awaits human review.

2026-12-15. **R8a merged and R8b prepared.** [PR #65](https://github.com/Prism-Clinical/prism-graphql/pull/65) merged as `9723bfe7ed67b680215505e09d721ecd311dc06f`. Verified parents `bc087c2` and `63b181d`, the recomputed merge tree and an empty diff from the accepted head. The [R8b prompt](prompts/R8b.md) is on `feat/ppl-r8b-assessment-origin` from that merge. Ready and unclaimed. R9 queued. C3 awaits human review.

- [Hosted PPL](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49602400649) passed all five jobs on the merge, including 1,873 tests on both Node 22 and 24. Clean local Node 24.12.0 install, typecheck, build, 44/44 suites, test inventory, 181 fixtures, 156 cases, 53 validator self-tests, 49 CI helpers, program, R1, whitespace and canonical cross-check with negative control passed.
- [General CI](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49602400618) repeated the Docker parent-directory access failure and aggregate failure. Logs matched the previous baseline for failing test suites, 405 failed tests, TypeScript diagnostics and security count summaries. The workflow masks some command failures. [Development staging](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49602400689) failed at SSH setup and skipped deployment and health checks.

2026-12-15. **R8b claimed**: in-progress on `feat/ppl-r8b-assessment-origin` (merge `9723bfe`, claim base `9f54cb7`). Baseline reproduced on Node 24.24.0 and 22.24.0 (1873/1873 in 44 suites; 181 fixtures, 156 cases, self-test 53/53; all CI-equivalent checks pass). Same-encounter request/respond/duplicate controls captured for byte comparison. Contract-derived expectations committed before implementation ([artifact](artifacts/R8b.md) §3): request capture, B4 steps 1/2/6/12/12a with precedence, B5–B7, case 159a–c, L1–L10 (L5b, L5c, L8 i–vii), CLI rows and prior assertions affected (A1, A2). No decision needed. R9 queued. C3 awaiting-human-review.

2026-12-15. **R8b in review** on `feat/ppl-r8b-assessment-origin`: origin capture at request issue, B4 steps 1/2/6/12/12a, B5–B7 and runner; remaining R7 §4 contract text applied to B2a/B2b; the R7 step-6 references corrected. 1939/1939 in 45 suites on Node 24 and 22; all CI-equivalent checks pass; same-encounter CLI outputs and compiled programs byte-identical; 7 deliberate faults each caught. Prior assertions changed: exactly A1/A2 as predicted. No decision needed. No PR. R9 queued. C3 awaiting-human-review.

2026-12-15. [R8b accepted](reviews/R8b.md) at `9c44f63`. R9 is ready and unclaimed. Start from fresh main after R8b integration. C3 remains awaiting-human-review.

2026-12-15. **R8b merged and R9 prepared.** [PR #66](https://github.com/Prism-Clinical/prism-graphql/pull/66) merged as `0de7d2429755f513cf4989254839a9b8c1e9c72b`. Verified parents `9723bfe` (R8a) and `cd965a6` (reviewed R8b head), a recomputed merge tree equal to the reviewed tree (`1fb2ccb`), reachable implementation and review commits, and only PPL library and work-pack paths changed. main had not advanced. The [R9 prompt](prompts/R9.md) is on `feat/ppl-r9-episode-scope-trial` from that merge. Ready and unclaimed. C3 awaits human review.

- [Hosted PPL](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49620518817) passed all five jobs on the merge SHA, with no skipped step. Job logs need authenticated admin access and were not read this time, so hosted test counts are not independently confirmed. Clean local Node 24.24.0 and 22.24.0 runs: install, typecheck, build, 1,939/1,939 tests in 45/45 suites, inventory, 181 fixtures, 156 cases, 53 self-tests, 49 CI helpers, canonical cross-check with negative control, programs, R1, whitespace, production audit and `git diff --check` all passed. The R7 scripts reproduce their retained JSON except for the Node version and R8a's widened compiler message; files restored.
- [General CI](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49620518862) and [development staging](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49620518549) failed at the same steps with the same step results and annotations as the R8a merge runs (Docker build with the parent-directory context; SSH setup). The merge touched no workflow, Docker or service path. Log-level comparison was not possible without authentication.
- G6 classified: the S3 reasons are already public through `experimentalSelectForQuery`, so R9 may present them in the trial layer only. A trace, runner or API change is a separate slice.

2026-12-15. **R9 claimed**: in-progress on `feat/ppl-r9-episode-scope-trial` (merge `0de7d24`, claim base `9780e52`). Baseline reproduced at the claim base on Node 24.24.0 and 22.24.0 (see the preparation entry; prompt/tracker-only change since). Expectations commit: the two labelled episode-only copies (one JSON pointer each, wording and rationale kept), scenarios, mapping and contract-derived predictions, before either copy is compiled or evaluated. C3 awaiting-human-review.

2026-12-15. **R9 in review** ([artifact](artifacts/R9.md), [walkthrough](artifacts/R9/walkthrough.md)). Trial execution complete: 14 cases, loops LA/LB/LC, LD (D-R7-5(a)), edits X1/X2, C8 and baseline-vs-R6, both arms, GERD and UTI; `trial.js` exit 0 (162 runner calls). The predictions committed in `72c4134` held except one, an incorrect trial prediction pinned in `deviations.json` (6 entries, predictions unedited): the runner refuses a follow-up request from answered state (B2b-P7); the evaluation at N2 itself matched. Baseline arm equals R6's retained results. GERD = UTI throughout. Faults 17/17 (B1–B7 by behavioral mismatches with clean guards). CI-equivalent checks pass on Node 24.24.0 and 22.24.0 (1939/1939, 45 suites). Recommendations: keep D-R7-1..4 as approved provisionally. Owner review: question wording in both examples (F6), UTI "current" (F7), unknown-encounter "Conflicting" presentation (F8), and cross-visit conflicts newly surfaced (D-R7-4). No engine, contract, fixture or program change; no PR. C3 remains awaiting-human-review.

2026-12-15. [R9 independent review](reviews/R9.md) at `c543e64` requested changes. Repair F1–F3 before re-review. C3 unchanged.

2026-12-15. **R9 repair claimed**: in-progress on `feat/ppl-r9-episode-scope-trial` at review commit `0e1b9f7` (clean tree). Repairing review F1 (observed runner exit codes), F2 (complete deviation explanations), F3 (walkthrough/report accuracy) under EXECUTE.md repair mode. Predictions and inputs of `72c4134` unchanged.

2026-12-15. **R9 repaired; back in review** ([artifact § Repair](artifacts/R9.md)). Review F1: `trial.js` checks every runner call's observed exit code against its reported outcome (runner contract) and JSON `exitCode`, and reports observed codes only (faults E1–E6). F2: `deviation-check.js` rejects explanations without a valid check, explicit expected/observed, nonblank explanation and contract, or an approved classification (controls D1–D9; H2/H3 keep changed-pair and stale). F3: walkthrough and report corrected for C5b (context N1, record N2), N10 (N1 Denied admitted by the same arm, N2 Affirmed) and LA at N2 (Need vs refused follow-up request; no question issued). 162 calls, 6 mismatches all explained, results changed only additively; faults 33/33 on Node 20/22/24; reverting either repair breaks its group; CI-equivalent checks pass on Node 24.24.0 and 22.24.0; clean checkout reproduces byte-identically. Predictions, inputs, deviations and review unchanged. C3 unchanged.

2026-12-15. [R9 independent re-review](reviews/R9.md) accepted at `b4c36fa`. All three findings resolved. D-R7-1 through D-R7-4 remain provisional. C3 remains awaiting-human-review.

2026-12-16. **D-R7-1..4 finalized as experimental decisions** under owner direction OD-K-1 (2026-12-15), reconciled clause by clause in Composition [K0](../composition/artifacts/K0.md) (in review). Status only: no decision text, contract sentence, accepted artifact or review changed; R7, R8a, R8b and R9 keep their historical "provisional" wording. Limitations retained: cross-visit disagreement shows as a conflict (D-R7-4, R9 F4), no encounter ordering (R9 F9), episode membership is not clinical currency; R9 F6–F8 remain open for owner or clinical review. D-R7-5(a) unchanged. C3 remains awaiting-human-review.
