# AV-PLAN independent planning review

Reviewer: Codex independent AV planning review session
Reviewer kind: agent
Target: cff77d580ea8baf43734f342c1b1586ca0af192b
Claim base: 6a7be52c51899d0399cdef2a0675f2d4e94e76ee
Verdict: changes-requested

## 2026-12-20 — REVIEW §7

The native PPL direction, existing evaluator boundary, comparison separate from execution, contained UI and human trial are appropriate. A0 needs no owner decision or K1c result. Keep the early lanes independent. These findings concern the planning package only.

### F1 — blocking — Preserve the predictions before binding to the program

SPEC §§4.3 and 6, prompts/AV-D1.md step 2, AV-D2 step 1, AV-A3 step 3 and AVC-H02/I08. Follow the prescribed order with one case. At the time D must be committed, B does not exist, so its exact byte fingerprint is unavailable. D2 checks only the weaker before-execution order. Rewriting D to insert the fingerprint loses an unambiguous test of whether predictions changed.

Assign a source-first, immutable prediction record and a later binding step before execution. Specify how author-chosen case and target identifiers, source citations and expected values survive that step, including mismatches or unmapped targets. Verify both locks and revision history. Require a positive late-binding example and controls for a changed prediction during binding, stale program, and missing target. Keep both prediction data and binding outside execution. Leave file-format approval to D-AV-03.

### F2 — blocking — AV-PLAN cannot pass its own re-review

check-pack.py 419–427, 769–783, EXECUTE §7 and reviews/README.md. On a temporary copy I wrote a changes-requested review and advanced AV-PLAN in-review → changes-requested → in-progress → in-review with valid history. Normal repair preserves that review. Planning validation returned E-PLAN for the existing review and --self-test exited 1. Initial submission and a documented resubmission need distinct valid states. Keep the existing review, reject fabricated or premature acceptances, and test the full repair cycle. Seed self-tests from a controlled initial state so legal live history does not break the controls.

### F3 — blocking — Reopening can release descendants and block the repair

check-pack.py 342–388, 434–467 and REVIEW §6. In a scratch copy accept PLAN, A0 and A1 using the checker helpers. Append a reopened review and reopen A0. Validation passes and dispatch offers both REPAIR AV-A0 and PROMOTE AV-A2a via the still-accepted A1. Claim A0 repair and validation now fails E-READY on A1 while dispatch still offers A2a. A ready direct successor also prevents validation unless separately demoted.

Define how to preserve historical acceptance while suspending affected descendants through repair, re-review and required rechecks. Apply the same rules to validation and dispatch. Test two dependency levels, ready and accepted successors, repair claim and resumption, plus a parallel unaffected lane.

### F4 — blocking — Scope checks can pass without a comparison

check-pack.py 470–487 and main. In a disposable checkout at the target add an untracked outside.txt at the repository root. Normal --planning rejects it. Run --planning --base nonexistent and Git fails, the checker prints a skip note and exits 0 with PASS. Fail closed on invalid bases, Git failures or unavailable change inventories in required scope checks. Add failed-command controls. Use the recorded planning base or verify that the inferred base agrees with it. A stale local origin/main in my first checkout produced a different base, while the fetched upstream main and clean clone both confirmed the recorded one.

### F5 — blocking — Some acceptance evidence has no executable owner in a permitted order

CASES.md AVC-I07 and AVC-R04, TRACKER.md B5–B8, prompts/AV-B5.md §Exclusions, AV-B6 §Exclusions and AV-B8 §Required work. Run the testing lane before B2/B3, as allowed. B5 must show unchanged per-case results after shuffling but explicitly excludes execution. B6 may finish JSON-only. B8 then owes source-span evidence without a native execution and mapping path. No later slice explicitly owns upgrading a JSON-only B6 and proving native CLI/report parity.

Keep B5's import identity control and assign shuffled execution to B6 or a subsequent integration case. Name a convergence owner after language and execution prerequisites for native execution, original program fingerprint, source-map propagation and trace-to-report spans. Test both lane orders and a deliberately wrong span. Ensure that lowering a native program cannot silently substitute the JSON fingerprint. No blanket K1c dependency is needed.

### Optional clarifications

- D-AV-02 permits provisional parser development but B1b requires accepted B1a and B1c requires accepted B1b. Clarify that only B1a can actually proceed while approval is pending under this graph. Keep routine implementation choices delegated.
- Explicitly map R-PROD-1, R-PROD-2 and R-PROD-4 to their covering prompts or cases. Their intent appears in the compilation, trial and data-format work. Pin down who attaches the source fingerprint to the report outside the executor (R-TEST-2, R-IND-2, AV-B6 step 3).

## Verification and limits

Fetched both refs. Target has the verified main SHA as sole parent. git diff --name-only and --shortstat show 46 additions confined to the pack, 4,713 lines. Python 3.10.5 in a clean clone with origin/main at the fetched SHA: check-pack.py --planning passed, --self-test passed 49 checks, --next returned REVIEW AV-PLAN. Explicit --base 6a7be52 also passed. git diff --check and bash .github/scripts/ppl-whitespace.sh passed (610 files). Independently mutated scratch copies: premature A0 promotion returned E-READY, orphan prompt returned E-PROMPT, self-acceptance returned E-ACCEPT. No change to the originals.

Checked the 32-slice graph, case/owner structure, specification, trial ordering, decision boundaries and representative execution paths. No implementation, admin repository verification, runtime tests or human observations. No owner decisions granted. Repair AV-PLAN under EXECUTE §7, preserve this record and leave A0 queued.

## Re-review 1

Reviewer: Codex independent AV planning review session
Reviewer kind: agent
Target: bcf6f67e4206412cdcb1649b503ab423247eac53
Claim base: da8ada1253d6ae0a5bb938d956f6a41994363226

2026-12-20. Reviewed repair 1 under REVIEW §7. Earlier review unchanged at submission.

### Findings

- **F1 — original late-binding defect fixed, one blocking revision case remains (R1 below).** SPEC §§4.4, 6.7 and 6.8, A3, B9 and D2 now let the physician lock predictions with author-chosen IDs before the program exists. A separate binding pins the program and mappings before execution. The worked example preserves the committed values. Source, predictions and binding stay outside the executor.
- **F2 — resolved.** Planning mode accepted this resubmission with its prior verdict intact. The self-test now uses controlled states. On a copy, acceptance and simultaneous A0 promotion validated and offered only EXECUTE AV-A0. Premature A0 promotion gave E-READY.
- **F3 — resolved.** Replayed acceptance of PLAN, A0 and A1, then reopened A0. Only REPAIR AV-A0 was offered. Claiming repair passed without releasing A2a. After reacceptance, A1 required an explicit recheck. A2a promotion appeared only after reaffirmation. Unaffected lanes could resume.
- **F4 — resolved.** In a clean disposable clone with origin/main at the fetched SHA, default scope passed. An untracked outside.txt failed planning and repair scopes. An invalid base failed with E-GIT. Planning uses the recorded baseline and repair claim. The stale local upstream in the separate review checkout was not used as the baseline.
- **F5 — resolved.** B5 owns import identity, B6 owns execution invariance. B9 assembles the submission and B10 joins B4b and B9 for native execution, span propagation, CLI parity and distinct fingerprints. Both schedules are covered by the planning controls. Native convergence gates C1 and C2a.
- **O1 and O2 — resolved.** B1a's provisional boundary is distinguished from B1b/B1c. SPEC §10 and the checker account for requirements. Source fingerprint assembly is outside B6.

### R1 — blocking — A changed prediction after writing PPL can count as original

Location: SPEC §6.7 and §6.9 (prediction revision row), AVC-C14, AV-A3 step 7, AV-B9 steps 1 and 5, AV-D2 and AV-D4. Violates the source-first order in §4.3 and the original-prediction accounting in AVC-C14.

Paper counterexample: commit prediction P1 expecting True. Write and commit the first PPL file Q. Before any execution, change the prediction to False in P2, then bind P2 to Q. The order is P1 → Q → P2 → binding → first run. Section 6.9 says a new prediction commitment before execution counts toward original accuracy. Section 6.7 requires the commitment to precede the first program. P2 cannot satisfy both. A change prompted by seeing the implementation could therefore be counted as independent, or the workflow could reject a revision it promises to support.

Preserve the original source-first commitment as the independent baseline. Define which commitment supplies the baseline if several pre-program drafts exist. Distinguish a revision after first program authorship but before first execution from both an original prediction and a correction after viewing results. Keep the revision and its predecessor visible. It must never replace original accuracy evidence. State how such revisions may be bound or refused for the original trial. Carry the rule through the owning prompts and add an explicit order-sensitive case covering all three time windows. No new file-format decision, runtime implementation or live trial is needed for this repair.

### Verification and scope

Fetched both remote refs. Main remains 6a7be52c51899d0399cdef2a0675f2d4e94e76ee. All 49 branch paths and 30 repair paths are inside the pack. Git diff of reviews against the claim base was empty. Python 3.10.5, check-pack.py --planning, --base da8ada12, --next, normal mode on the clean clone and --self-test (164/164) passed. git diff --check and the repository whitespace check (613 files) passed. Independent controls above used disposable copies. No language execution, clinical assessment or human observation. No decisions approved. Keep A0 queued pending the focused repair.

Verdict: changes-requested

## Re-review 2

Reviewer: Codex independent AV planning review session
Reviewer kind: agent
Target: 299616976bf85b2d355c92c994eb15d35947e622
Claim base: 4911c0bac6bb7a006218da5d08525aff2de1d51a

2026-12-20. Independent review under REVIEW §7. No open blocking findings.

### R1 and F1 resolved

SPEC §6.10 establishes a single designated prediction baseline before the first PPL draft. Drafts alone do not designate a baseline. Replaying P1 → Q → P2 → binding → execution on paper, only the verified P1 commitment supplies the original score. P2 is a separately tracked revision even if no result was available yet. A revision after results become accessible is distinguished from P2. Binding a revision cannot promote it into the baseline. The original cases stay in the denominator. This resolves the timing conflict while preserving the separate late binding of mappings and program identity.

Recomputed the two-item example. The first run matches only k2, so the original score remains 1/2 even though the revised k1 matches. The second run matches only k1 against the original predictions. Its 1/2 represents a different match and cannot replace the first run. AVC-C17–C32 and H09–H10 and the A3, A4, B9, D2 and D4 handoffs carry the distinction through planning, binding and reporting.

### Prior findings and verification

- F2 remains resolved. Planning recognized the second resubmission. Independent scratch tests rejected an orphan prompt (E-PROMPT) and premature A0 release (E-READY). Simultaneous acceptance and A0 release offered only EXECUTE AV-A0.
- F3 remains resolved. The lifecycle checks pass with the recheck rules unchanged.
- F4 remains resolved. All 16 repair paths and 49 branch paths are within the pack. Earlier reviews, checker and decision register are unchanged from the claim base.
- F5 remains resolved. The B9 binding work still converges with B4b at B10 before downstream testing.
- O1 and O2 remain resolved. The provisional B1a boundary and requirement ownership checks are preserved.

Main baseline 6a7be52. Planning, explicit repair scope, clean-clone default checks, 164/164 self-tests, diff whitespace and repository whitespace checks passed. This verdict covers the plan only. No owner decisions, runtime validation or human observations. AV-A0 is ready and unclaimed.

Verdict: accepted
