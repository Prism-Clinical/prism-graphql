# Composition planning review — 2026-12-15

**Verdict: changes-requested.** Target `9f2a95f43262a189a6ad9b67c57aada566380798` on `feat/ppl-composition-workstream`. Base and sole parent `6a7be52c51899d0399cdef2a0675f2d4e94e76ee`. K0 and successors stay queued.

## Evidence and scope

Reviewed the pack against OD-K-1 and REVIEW §7, including the specification, tracker, decision and case tables, protocols, prompts, template, indexes and validator. Cross-checked R9's harness, the package README, assessment runner, corpus roles and earlier review evidence. All 23 additions are under composition. No earlier files changed. The planning check passed, all 11 mutations were caught, git diff --check was clean and the repository whitespace check passed on 587 files. The 89 categories have primary owners (56 mandatory, 22 conditional, 11 deferred). Declared slice dependencies and prompt prerequisites agree and are acyclic. Operational dependencies below are outside that check.

The K1 split is useful. The two design discussions are separate from the eight care-plan sources. K3 semantic predictions, K4 compilation and independent pins, then K5 evaluation are workable. K7 correctly prohibits fabricating a follow-up from answered state. The listed K0 status-only edits are within the owner's direction, provided no normative rule changes. No Composition slice, package suite or clinical review was run. I used an existing R9 regression in a disposable clone for F2.

## F1 — Blocking. Owner decisions prevent their own preparation

EXECUTE §1.3, TRACKER queued → ready and REVIEW §6 require every gate of the slice to be decided before promotion. DECISIONS §3 and prompts/K2 steps 1–6 require K2 to prepare the selection before the owner can decide OG-K2. Simulate K1c accepted without D-K2-1. K2 cannot start. The same rule can block K0 on an untriggered exception and K9 on a decision due after acceptance.

Separate prerequisites for starting from gates raised during a slice, gates on downstream work and post-acceptance decisions. Test PLAN → K0 with no exception, K1c → K2 before selection, K2 → K3 with and without approval, conditional assumptions and K9 acceptance with OG-K9 pending. Preserve all actual owner decisions.

## F2 — Blocking. A required K0 status edit breaks the reusable baseline

prompts/K0 steps 2 and 5, EXECUTE §§5–6, SPEC §8.5. In a disposable checkout with installed dependencies I ran the existing provider-assessment-loop/artifacts/R9/trial.js with R9_OUT outside the repository. Control passed. Changing only “R8b in review” to “R8b merged” at libs/pathway-language/README.md line 34 made the same run exit 1 with protected-input errors before and after, despite 162 calls and zero unexplained differences. R9 protects the entire library against 9780e52. Running before K0's edit only postpones the failure until K4.

Specify a reproducible historical check in an isolated clean checkout at the pinned pre-edit baseline, alongside current-candidate build, tests and protected-input checks. Alternatively defer the conflicting README edit explicitly. Keep historical guards intact. Isolate scripts that write retained results and verify restoration. Align the exact status-edit allowance with EXECUTE's “append-only” wording. Demonstrate that the planned status-only change permits the next baseline run while an actual protected source change still fails.

## F3 — Blocking. Partial coverage has no consistent acceptance path

CASES opening rule and K-056, K-070, K-080–092, prompts/K2–K7, SPEC §§4 and 9. Walk through these cases:

- A selected pair lacks mixed scopes and the owner declines a companion. K3 allows a reason, but mandatory K-056 requires execution. Require a coverage check before selection and an explicit gap disposition when no authorized example can show it.
- One program runs and the other is refused. K6 must execute, yet K-070 requires two edits per example and four kinds overall. Provide a per-example rule for running supported edits and accounting for infeasible ones.
- A question compiles only in preview. K7 counts a compilable program, but try-assess.ts lines 103 and 162 preclude requests from preview. Separate a preview refusal from an executable loop. A normal program with only one eligible query also cannot demonstrate multiple simultaneous Needs by itself.

Align execution, partial, skip and acceptance criteria with SPEC §9. Preserve unmet requirements as visible gaps through K8/K9. Never count a missing demonstration as capability success. Define the executor's skip-evidence handoff through in-review and let K8 proceed after either permitted skip. No invented clinical assumptions.

## F4 — Blocking. K5's fault criterion contradicts H-08

prompts/K5 step 4 requires a fault per claimed H-requirement caught by a behavioral assertion with zero guard problems. Inject one changed protected input for H-08. Correct detection produces a guard problem, which fails that criterion. Similarly a failed build should stop before behavioral comparison. Separate verification controls from behavior mutations in SPEC §8 and K5. Require each to fail for its intended reason. Keep the clean-guard requirement for behavior faults and the positive controls. Specify applicability for baseline scripts and checkers so each only tests the surfaces it owns.

## Optional improvements

- check-pack.py self_test calls check with planning=True. In a scratch tracker with PLAN accepted and K0 ready the self-test immediately fails “baseline pack has errors”. Isolate the planning-state fixture or label the self-test planning-only. Ordinary checks should continue to work after promotion.
- REVIEW §1 omits reviews/README.md from the permitted files while §6 requires its update. I followed §6. Include the index explicitly. EXECUTE §2 should also handle an existing active claim visible at fetch time, including K6/K7 when both are ready.

## Handoff

No new owner decision is required for these planning repairs. Preserve OD-K-1, D-R7-5(a), earlier review history and C3. Repair PLAN only under EXECUTE §9. Return it to in-review for an independent re-review before any K0 work.

## Independent re-review — 2026-12-15

**Accepted** at `a19f27985935fcdd1345fc4e544eeabcc8b92a93`. Repair base `a007c99a`, original plan `9f2a95f`, main `6a7be52`. I inspected the scoped repair diff and [repair evidence](../artifacts/PLAN-repair.md) against the original findings and REVIEW §7. The prior review was preserved. No blocking finding remains.

- **F1 resolved.** Promotion uses prerequisites and start gates only. K2 can prepare its selection, then needs approval before acceptance. Unraised K0 exceptions do not block the start. Partial gates restrict the dependent work and K9's owner choice follows acceptance. I checked the decision table, tracker, protocols and prompts against the gate scenarios.
- **F2 resolved.** K0 separates pinned historical verification from current candidate checks. I independently tested this boundary in two disposable clones on Node 24.12.0 using installed dependencies. The candidate with the package README line 34 status edit passed typecheck and build. The separate clean historical checkout at the R9 merge ran 162 calls with six explained differences, zero stale explanations and zero problems, and stayed clean. The historical guards are intact.
- **F3 resolved.** K2 now discloses expected coverage before selection. I walked through a declined companion, one refused example, preview-only questions, a single eligible query and upstream skips. K5–K7 require evidence for missing demonstrations, K8 carries gaps forward and only exercised cases support capability claims. A skip requires independent review.
- **F4 resolved.** SPEC §8.2 and K5 now distinguish behavior mutations, verification controls and positive controls. A protected change must trip the guard. Failed builds must stop comparison. A wrong behavioral result must fail independently of the guard.
- **Optional improvements resolved.** The review index is authorized, visible active claims prevent a second claim, and self-tests work after promotion.

The planning check and full self-test passed, including 18 mutations, the gate scenarios and post-promotion check. I also simulated PLAN accepted and K0 ready in the disposable candidate and reran the ordinary checker and self-test successfully. The repair stayed inside composition and git diff --check passed. No change to the K3/K4 prediction boundary or owner authority was needed.

The supplemental F2 demonstration uses GNU-style sed -i. On macOS use a portable replacement for that scratch edit. I tested the isolation directly rather than running the full shell demonstration or repeating the executor's Node 22/24 suites. K0 still owns the executable baseline and its controls.

K0 is the sole ready slice. No execution, decision reconciliation, example selection or clinical approval occurred in this review. C3 remains independent.
