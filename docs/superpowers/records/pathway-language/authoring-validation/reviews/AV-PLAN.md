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
