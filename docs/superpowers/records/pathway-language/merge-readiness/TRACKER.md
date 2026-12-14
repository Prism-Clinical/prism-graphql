# Merge-readiness tracker

Branch `docs/pathway-language-direction`, PR #64. Reviewed baseline `07c8dee`; merge base `16a2ffd` (= `origin/main` at M1). Later merge-readiness documentation commits do not change the audited baseline.

**Current (2026-12-14).** M5b accepted for engineering integration. Development pause lifted. R8a ready and unclaimed. C3 awaits human review.

**Historical sequencing (2026-12-13).** Language development is paused. R8a (marked ready at `07c8dee`), R8b, R9 and later slices of the [provider-assessment-loop](../provider-assessment-loop/TRACKER.md) work pack do not start until M5 completes or the owner lifts the pause. C3 there remains **awaiting-human-review**. M1–M5 run strictly in order, with independent review between slices. **M2 cannot start until M1 is independently accepted.**

| Slice | Purpose | Prerequisites | Status |
|---|---|---|---|
| M1 | Repository boundaries, dependencies and artifact audit | — | accepted ([re-review](reviews/M1.md) at `e039b48`; [artifact](artifacts/M1.md) §Repair; base `07c8dee`) |
| M2 | Dedicated PPL continuous integration | M1 independently accepted | accepted ([re-review](reviews/M2.md) at `5753ee0`; [artifact](artifacts/M2.md) §Repair 2) |
| M3 | Documentation and experimental baseline presentation | M2 accepted | accepted ([re-review](reviews/M3.md) at `92e6c76`; [artifact](artifacts/M3.md) §Repair; [reviewer guide](artifacts/M3/reviewer-guide.md)) |
| M4 | Independent baseline verification | M2, M3 accepted; D-M1-3 decided | accepted ([re-review](reviews/M4.md) at `b7931a5`; [artifact](artifacts/M4.md); candidate `6a09698`; READY WITH CONDITIONS) |
| M4-F1 | Repair R6 protected-input guard and regenerate nine retained results | M4 accepted | accepted ([re-review](reviews/M4-F1.md) at `c62348f`; implementation `80a3d91`; 9/9 regenerated) |
| M5a | Final merge preflight: candidate, compatibility, settings, CI, verification, PR description, merge checklist, rollback | M4 and M4-F1 accepted | accepted ([independent acceptance and script blobs](reviews/M5a.md) at `fb71ad6`; READY WITH EXPLICIT CONDITIONS) |
| M5b | Authorized merge and staging verification ([checklist](artifacts/M5a/merge-checklist.md)) | M5a accepted; D-M1-1 (A, or B after its reviewed removal slice), D-M1-2 (merge commit) and D-M1-4 decided by the owner; SHA-specific merge authorization as a PR comment; authenticated settings and CI gates (checklist steps 6–8) | accepted ([independent closeout review](reviews/M5b.md), [artifact](artifacts/M5b.md); PR #64 merged by the owner 2026-12-14T19:28:59Z as `bc087c2`, parents `16a2ffd` and `0f5d3dd`, tree `b3e51f5` = T; verdict MERGE SUCCESSFUL — EXPERIMENTAL BASELINE ESTABLISHED) |

Proposed and not queued: **MA, artifact reorganization** (post-merge, optional; M1 §8). A **pre-merge corpus slice** exists only if the owner chooses D-M1-1 scenario B (tip deletion), or as part of an owner-approved plan under scenario C.

## Acceptance vs merge requirements

- **M1 acceptance** needs only an independent review accepting the audit. It does **not** require any owner decision. D-M1-1..4 can remain open when M1 is accepted.
- **M5b merge** needs (M5a accepted, plus):
  - M2–M4 and M4-F1 accepted;
  - D-M1-1 decided, **including historical retention** (M1 Repair §R1): A permits the merge-commit procedure; B only after its removal slice is completed and reviewed; C stops this procedure until an owner-approved history plan is implemented and verified; D stops all merging and tagging until resolved to A, B or C;
  - D-M1-2 decided **consistently with D-M1-1**;
  - D-M1-4 decided;
  - GitHub settings checked with authentication (F-15; M5a checklist step 6);
  - an owner comment on PR #64 authorizing the merge of the exact head SHA (recorded outside the commit it names).

## Owner decisions (all four approved)

Owner approval statement, 2026-12-14: **"Great, I approve all three recommendations."** It applies to the reviewer recommendations for D-M1-1 (scenario A), D-M1-2 (history-preserving merge commit) and D-M1-4 (revised, development-stage observation), as recorded below. D-M1-3 was approved earlier and is unchanged. These decisions do **not** replace the SHA-specific merge authorization (checklist step 1).

| ID | Decision | Owner | Deadline | Reviewer recommendation (not an approval) |
|---|---|---|---|---|
| D-M1-1 | **Approved 2026-12-14, scenario A:** retain all ten corpus documents in `main`'s working tree **and in the Git history reachable from it**, as experimental design and architecture inputs. Content, provenance, hashes and nonclinical status are preserved unchanged. This does not establish clinical validity or change recorded authorship or licensing (scenarios A–D, M1 Repair §R1) | Project owner | Before M5 (merge or tag); before any pre-merge corpus slice | A: retain all ten if authorized, including history |
| D-M1-2 | **Approved 2026-12-14:** a normal, history-preserving merge commit. No squash, rebase or other method; no tag; no manual source-branch deletion (conditional on D-M1-1 = A, met) | Project owner | Before M5 | History-preserving merge commit, under A or B only |
| D-M1-3 | **Approved 2026-12-14:** retain all nine regenerable results for the initial merge | Project owner | Before M4 (met) | Retain historical and regenerable execution evidence |
| D-M1-4 | **Approved 2026-12-14:** allow the automatic development-stage deployment workflow to trigger on merge; observe and record the actual outcome. Staging is a development environment, not used for production. A pre-existing staging infrastructure failure alone does not prevent the merge, require rollback, repair, provisioning or a maintenance window; a merge-induced regression or unexpected production impact is still investigated. No manual deployment or infrastructure change (was: accept the automatic staging deploy triggered by the merge, a pre-merge operational decision). Owner context, 2026-12-14: staging "is not really being used … still in development" (context only, not a decision) | Project owner / operations | Before M5b | Revised (M5a repair): accept that the merge may trigger CD against the development staging environment; observe the run attributed to the merge SHA and record its actual outcome; a failed deployment is reported as failed; no staging repair, window or access required |

## Notes

**M1 executed on 2026-12-13** at base `07c8dee` ([artifact](artifacts/M1.md)).
- Branch confirmed: 186 commits, 474 added files, +110,992 lines; no modified or deleted files; 42 implementation files with 9,464 lines; clean-clone suite 1,795/1,795 in 43 suites. `main` has not advanced.
- Production isolation: no consumer outside `libs/pathway-language`, and no root test, typecheck, build or image includes it. Merging into `main` does trigger the staging CD workflow.
- No BLOCKER. Three HIGH items must be handled before merge: PPL CI (M2), the corpus authorization decision (D-M1-1) and the merge method (D-M1-2; 105 branch-only commit hashes are cited as evidence).
- Owner decisions: D-M1-1..4. M1 went to in-review; M2–M5 were queued. C3 remained awaiting-human-review.

**2026-12-13 independent review:** M1 changes-requested (corpus history, canonicalization dependency, historical transcript). M2–M5 remain queued. No owner decision taken.

**2026-12-13 M1 repair** ([artifact §Repair](artifacts/M1.md#repair-2026-12-13)). Baseline unchanged (`07c8dee` / `16a2ffd`).
- **F1:** all ten corpus documents are in ancestor `4694630`. Deleting at the tip reduces only the working tree. Merge commits, reverts and tags keep the history. A decision matrix A–D was added, and scenarios C and D are explicit pre-merge gates.
- **F2:** the M1-proposed command resolved runtime `canonicalize@2.1.0`. The corrected guarded procedure (`artifacts/M1/canonical-crosscheck.cjs`) uses an isolated 5.1.0 and passes on Node 22.24.0 (24 vectors, 31 occurrences, 20 assertions). Both negative controls are detected. 5.1.0 requires Node ≥ 22, which is new; F-11 is raised to HIGH.
- **F3:** `C1/lower-level.txt` is historical evidence (336 tests at `2f77996`; 339 at the baseline, 3 added by `ada97e0`). Of the other 9 outputs, 5 are exactly reproducible (C1/C2 JSON and Markdown in documented mode; C3 transcript) and 4 are reproducible with one exact environment field (`process.version` in R6 ×2 and R7 ×2; byte-identical on the recorded v20.20.0). Under `--dist`, C1/C2 JSON differ only in the named `summary.runner` value. Reduction maximum: 18 files, 21,302 lines, 946,029 bytes.
- M1 is back in-review. M2–M5 remain queued. No owner decision taken.

2026-12-13: Independent re-review accepted M1 at `e039b48`. M2 ready, M3–M5 queued. All four owner decisions remain open.

**2026-12-13 M2 executed** ([artifact](artifacts/M2.md)). Base `b6a8e71`; claim `998f203`.
- New workflow `PPL CI` (`.github/workflows/ppl-ci.yml`) with jobs:
  - `PPL package (Node 22/24)`: npm ci, typecheck, build, complete test suite with an inventory guard, and the guarded canonicalize 5.1.0 cross-check including its negative control;
  - `PPL conformance, programs and whitespace`;
  - `PPL production dependency audit`;
  - **`PPL gate`**: the recommended required check.
- No path filters: every PR to `main`, push to `main`, merge group and manual run executes everything.
- Baseline reproduced unchanged: 43 suites / 1,795 tests, 171 fixtures / 149 cases, 16 examples, 10 corpus files, 24/31/20, production audit 0.
- Fault checks: 34 variants of F1–F12 executed locally, each detected by the intended command (F5c only through a validator traceback; F9a and F12d are controls that correctly pass). F16 and F18 were exercised locally; F13–F15 and F17 hold by static inspection, since no change detection exists. Whitespace exceptions are limited to three exact paths, and the `base.ts` EOF blank line was removed.
- Hosted: [PPL CI run 49123916290](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49123916290) on PR #64 at `a197518` succeeded. All four jobs and `PPL gate` succeeded, read through the public REST API; logs were not read. M5 must still confirm a green gate at the final head.
- M2 is in-review; M3–M5 queued; language work paused; C3 awaiting-human-review. No owner decision taken.

**2026-12-13 M2 repair** ([artifact §Repair](artifacts/M2.md#repair-2026-12-13)). F1 and F2 only; workflow architecture and the `PPL gate` name unchanged.
- **F1:** the test inventory now requires:
  - a JSON-object report with `success === true`;
  - ten non-negative integer counters, positive totals and passed = total;
  - zero failed, pending, todo and runtime-error counts, and suite count = entries;
  - per suite: a path, `passed` status, non-empty assertions all `passed`, no duplicates;
  - assertion total = `numTotalTests`;
  - plus the existing on-disk inventory.
- **F2:** the audit classifier now requires a complete npm report v2 (map, five severities and total as integers, total = sum, per-severity count = map entries; verified on five genuine reports) and an npm exit status consistent with the outcome. Otherwise the result is NOT COMPLETED (exit 2).
- Both review counterexamples reproduced as exit 0 on the originals; now exit 1 (inventory) and exit 2 (audit).
- New dependency-free regression test `.github/scripts/ppl-ci-helpers.test.cjs`: 49/49 on Node 22 and 24. Against the original helpers, 21 cases are misclassified. It runs as one new step in the `validators` job.
- Genuine local runs: 1,795/1,795 in 43 suites accepted; production audit PASS; mock high and critical → FINDING; registry failure → NOT COMPLETED.
- Hosted: [PPL CI run 49149139155](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49149139155) at `0057eb1` succeeded, including all four jobs, the new regression step and `PPL gate`. Read through the public API; logs were not read.
- M2 is back in-review; M3–M5 queued; language work paused; C3 awaiting-human-review. No owner decision taken.

2026-12-13: M2 re-review resolved F1 and F2. F3 remains for local helper-test reproducibility. M3–M5 queued.

**2026-12-14 M2 repair 2** ([artifact §Repair 2](artifacts/M2.md#repair-2-2026-12-14)). F3 only.
- Fix: the helper regression test fixture directory now goes through `fs.realpathSync`. This is a one-line test-only change; validators, workflow and assertions are unchanged.
- Reproduced first: 46/49 with a symlinked `TMPDIR`.
- Now 49/49, both normal and with a symlinked `TMPDIR`, on Node 22 and 24.
- Mutation checks confirm that T01, T11 and T15 still exercise acceptance and the exact missing file.
- Hosted: [PPL CI run 49208065054](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49208065054) at `91a0cdd` succeeded, all jobs and `PPL gate`.
- M2 is back in-review; M3–M5 queued; language work paused; C3 awaiting-human-review.

2026-12-13: M2 accepted at `5753ee0` after F3 re-review. M3 ready; M4–M5 queued. All owner decisions remain open. Language work stays paused.

**2026-12-14 M3 executed** ([artifact](artifacts/M3.md)). Base `6d46757`; claim `a8ca8ef`. Documentation only.
- **Package README:** a new Part 1 serves as the single entry point: overview, status, a verified quick start, the program walkthrough, the S1–S7 table, uncertainty, the provider harness, Recommendations, **the capability matrix**, change control, CI, a source map, limitations and a documentation map. The existing reference content is kept with all its headings.
- **New:** a [reviewer guide](artifacts/M3/reviewer-guide.md) and a [draft PR description](artifacts/M3/pr-description.md). The draft is not published.
- **F-06:** the `package.json` description is fixed (description only, no lockfile change), and the stale README status was replaced, with the old paragraph kept as dated history.
- **F-11 documentation:** the conformance README gives the guarded 5.1.0 command (Node ≥ 22, after `npm ci`) and explains the two-version cross-check.
- Dated descriptive notes: the evidence-query contract (now implemented experimentally) and the corpus README (D-M1-1 open).
- **Executed:** the quick start on Node 20.20.0, 22.24.0 and 24.24.0 from clean clones, with identical results (1,795/1,795; intended exit 1 for an unpreviewed hole). The provider walkthrough with disposable state (accepted, duplicate exit 4, rejected, malformed, stale, conflict, insufficient coverage). The R6 Recommendation scenarios and the C2 change example.
- **Checks:** validators, `check.py`, `R1/check.js`, the cross-check, whitespace at HEAD and the helper tests all pass, and the links have 0 problems. No implementation defect was found.
- Hosted: [PPL CI run 49214110636](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49214110636) at `c756af1` succeeded, all jobs and `PPL gate`.
- M3 is in-review; M4–M5 queued; language work paused; C3 awaiting-human-review. All owner decisions remain open. A minor PR-title length choice is noted in the artifact.

Independent M3 review at `2fa670a`: changes-requested for two README distinctions (Missing vs Inadmissible and the two NotApplicable reasons). M4–M5 remain queued.

**2026-12-14 M3 repair** ([artifact §Repair](artifacts/M3.md#repair-2026-12-14)). F1 and F2 only, prose only.
- **F1:** the README Overview and Evidence-and-uncertainty table now distinguish `Missing` (no relevant record, complete coverage) from `Inadmissible` (a relevant record fails admissibility), from a relevant gap (`InsufficientEvidence`, even beside a supporting or refuting record) and from `Conflicting`. The rows are labelled as isolated illustrations; causes can combine. `UnresolvedRevision` is explained as an S1 key status whose S1 causes flow into the result. The reviewer guide's invariant row is corrected.
- **F2:** `NotApplicable / NOT_INDICATED` (I False) is distinguished from `NotApplicable / PREREQUISITE_UNSATISFIED` (P False; I True or Unknown), with R1-C07, R1-C09 and R1-C02 as controls.
- **Verified:** GERD `missing`, `other-encounter`, `denied` and `conflicting` give Missing, Inadmissible, False and Conflicting (all exit 0). The reducer tests pass 79/79.
- Hosted: [PPL CI run 49215059143](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49215059143) at `6705be7` succeeded, all jobs and `PPL gate`.
- M3 is back in-review; M4–M5 queued; language work paused; C3 awaiting-human-review. The draft PR description is not published; its links and counts need refreshing before publication (review note).

2026-12-14: Independent re-review accepted M3 at `92e6c76`. M4 remains queued pending the owner's D-M1-3 decision. M5 queued; all four decisions remain open.

2026-12-14: The owner approved D-M1-3. M4 is ready to regenerate all nine results in a disposable checkout and compare them with the retained files under [M1](artifacts/M1.md) §R3. The historical C1 transcript remains separate. M5 stays queued; this decision does not authorize a merge.

**2026-12-14 M4 executed** ([artifact](artifacts/M4.md); predictions committed first in `ff9cf1a`). Candidate `6a09698`; main `16a2ffd` = merge base (208 ahead, 0 behind); merge-tree conflict-free and tree-identical.
- **Verdict: READY WITH CONDITIONS.** No implementation defect.
- **Fresh clones, Node 22.24.0 and 24.24.0:** npm ci, typecheck, build, 1,795/1,795 tests in 43 suites, inventory, canonical cross-check (negative control detected) and the validators all pass. The clean production audit passes, and README first use is reproduced verbatim.
- **Independent checks** (§6, §8, §11): the public-API scenarios, 15 provider-loop contrasts and three change-isolation edits all match the contracts. Three M4 prediction errors are recorded as such.
- **Nine results: 7 of 9 regenerate cleanly** on Node 22 and 24: C1 and C2 byte-identical in documented mode (runner field only under `--dist`), R7 ×2 with `.node` only, and C3 byte-identical. **M4-F1 (Medium, merge-blocking reproducibility; not engine correctness):** `R6/trial.js` exits 1 at the unmodified candidate because its whole-directory protected-input guard is tripped by M3's README-only edits. Both R6 files are affected, while their evaluation members are unchanged. A historical-README substitution makes R6 match, but that is diagnosis only and not counted as regeneration. Recommended: a narrowly scoped guard repair in a separate slice before M5. C1/lower-level.txt is unchanged.
- **Observations:** O1 (broad C2/R6 comparisons; R9); O2 (the general CI fails on `main`, pre-existing); O3 (no required status check on `main`); O4 (PPL CI runs on every PR).
- **Hosted:** [PPL CI 49296232849](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49296232849) at `6a09698` succeeded, `PPL gate` green. The report commit `8a14ebb` also succeeded ([run 49308972219](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49308972219)).
- **Status:** M4 in-review. M5 queued pending M4 acceptance, M4-F1 resolution and D-M1-1, D-M1-2 and D-M1-4. D-M1-3 approved. Language work paused; C3 awaiting-human-review.

2026-12-14: Independent M4 review reproduced 7/9. Review F1 requires regen.py to fail on unsuccessful generators and historical transcript drift. The separate M4-F1 R6 guard repair still gates merge. M5 queued, language work paused and C3 awaiting human review.

**2026-12-14 M4 repair (review F1 only)** ([artifact §Repair](artifacts/M4.md#repair-2026-12-14-regeneration-verifier-failure-propagation-review-f1)).
- **Reproduced first:** the original `regen.py` exited 0 after a generator exited 17 and after `C1/lower-level.txt` was modified.
- **`regen.py` now fails on:** any non-zero or signal exit, a generator that cannot start, a non-runnable node, a missing or mismatched output, and a historical transcript that is missing, unreadable or differs from HEAD before or after. Diagnostics are kept, and the run ends with a `RESULT` line. The M1 §R3 rules are byte-identical.
- **New `regen-check.py`:** 13 synthetic cases, all as required on Node 22 and 24. All 6 deliberate faults are detected. It refuses to run inside the repository.
- **Real candidate `6a09698`** (Node 22 and 24, `--dist`, no README substitution): 7/9 MATCH; R6 exit 1 and both files DIFFERENT (M4-F1); transcript unchanged; verifier exit 1. The SHA-256 values equal the original M4 runs.
- **Status:** M4 back to in-review. M4-F1 remains a separate pre-merge repair. M5 queued; D-M1-3 approved; D-M1-1, D-M1-2 and D-M1-4 open. Language work paused; C3 awaiting-human-review.

2026-12-14: M4 accepted at `b7931a5`. The verifier now propagates failures. M4-F1 is ready for separate execution and review. M5 stays queued. D-M1-1, D-M1-2 and D-M1-4 remain open. Language work stays paused and C3 awaits human review.

**2026-12-14 M4-F1 executed (in-review)** ([artifact](artifacts/M4-F1.md)).
- **Baseline at `8b27089`:** R6 exit 1. The only protected differences are the two M3 README edits; verifier 7/9, `RESULT: FAIL (3)`.
- **Repair (`590d67b`):** `R6/trial.js` exempts exactly `corpus/README.md` and `libs/pathway-language/try/README.md` from the tracked diff against `0473d49`. Untracked detection, both baselines and both checks are unchanged. A failed `git ls-files` now counts as a change.
- **New `M4-F1/guard-check.py`:** runs the real trial in disposable clones. 21 cases (4 positive, 17 negative) pass on Node 22 and 24, and all 8 deliberate faults are detected.
- **Real trial at `590d67b`:** exit 0 on Node 22 and 24, with the same 8 explained mismatches and 0 problems.
- **Regeneration:** `regen.py` gives **9/9 MATCH**, `RESULT: PASS`, in documented mode on Node 22 and 24, and in fast mode on Node 24. The transcript is unchanged, and no README substitution was used.
- **Checks:** package suites 1,795/1,795 and conformance checks pass on both runtimes. Hosted PPL CI and `PPL gate` succeeded at `590d67b`.
- **Status:** M4-F1 in-review, not self-accepted. M5 queued; D-M1-3 approved; D-M1-1 (including history), D-M1-2 and D-M1-4 open. Language work paused; C3 awaiting-human-review.

2026-12-14: Independent M4-F1 review confirmed 9/9 regeneration. F1 requires preserving detection of newly tracked files beneath a directory replacing either exempt README. M5 remains queued. No owner decisions changed.

**2026-12-14 M4-F1 repair (review F1)** ([artifact §Repair](artifacts/M4-F1.md#repair-2026-12-14-exact-name-exemptions-review-f1)).
- **Reproduced at `590d67b`:** either permitted README replaced by a directory with a staged `new.json` gave R6 exit 0 with 0 problems.
- **Fix (`80a3d91`):** the tracked comparison uses `git diff --no-renames --name-only -z`, with exact name equality against the two README paths. Any git failure counts as changed, and the pre-execution check has no exemptions.
- **Guard suite:** 28/28 on Node 22 and 24, including N18–N24 (directory replacements, a `README.md.bak` name, a nested descendant, space and newline names, permitted edit plus descendant). Against `590d67b`, N18, N19, N21 and N24 fail.
- **Faults:** 11/11 detected, crashes not counted.
- **Real trial:** R6 exit 0 with the same 8 explained mismatches.
- **Regeneration:** `regen.py` 9/9, `RESULT: PASS` (Node 22 doc; Node 24 doc and dist); transcript unchanged; no lockfile change.
- **Checks:** package suites 1,795/1,795. Hosted PPL CI and `PPL gate` succeeded at `80a3d91`.
- **Status:** M4-F1 in-review, not self-accepted. M5 queued; D-M1-3 approved; D-M1-1 (including history), D-M1-2 and D-M1-4 open. Language work paused; C3 awaiting-human-review.

2026-12-14: Independent re-review accepted M4-F1. All 28 guard cases passed and all nine retained files regenerated under the accepted rules. M5 stays queued pending D-M1-1 including history, D-M1-2 and D-M1-4. GitHub settings must be checked before merge. Language work stays paused and C3 awaits human review.

**2026-12-14 M5a executed (in-review)** ([artifact](artifacts/M5a.md)). Read-only preflight; nothing merged, published, tagged or reconfigured.
- **Candidate** `9eb14ef` (220 ahead, 0 behind `16a2ffd`; 506 added files, +116,038 lines, nothing modified or deleted). Since `80a3d91` only records changed. `merge-tree` is conflict-free and equals the candidate tree. `main` has not advanced.
- **Verification** (fresh clone, Node 24.24.0 / npm 11.21.3): 1,795/1,795 in 43 suites, conformance, self-test, canonicalization, programs, R1, helpers, whitespace and `git diff --check` pass. `regen.py` fast mode: 9/9 MATCH, six generators exit 0, transcript unchanged, `RESULT: PASS`. Lockfile unchanged. Hosted PPL CI and `PPL gate` green at the candidate.
- **GitHub** (anonymous API; `gh` token invalid): open, not draft, mergeable. Only the "Deletion Protection" ruleset; no required checks or reviews visible. Merge methods and permissions inferred, not verified (M5a-F2).
- **General CI:** pre-existing and unrelated (never succeeded in 306 runs; fails on `main` in about 1 s; no input touched by the PR). Exact log text unverified. Not required.
- **M5a-F1 (Medium, operational):** `CD - Deploy to VM` failed in all 34 runs, the latest at "Setup SSH". The expected staging redeploy probably will not happen. Operations must confirm the staging state for D-M1-4.
- **Deliverables:** [PR description draft](artifacts/M5a/pr-description.md) (not published), [M5b checklist](artifacts/M5a/merge-checklist.md), [rollback plan](artifacts/M5a/rollback.md).
- **Status:** M5a in-review, not self-accepted. M5b blocked until D-M1-1 (including history), D-M1-2 and D-M1-4 are recorded by the owner. D-M1-3 approved. Language work paused; C3 awaiting-human-review.

2026-12-14: Independent M5a review requested documentation repairs for merge-tree verification, deployment and rollback attribution, corpus gates and CI evidence. M5b remains blocked. No owner decisions changed.

**2026-12-14 M5a repair (review F1–F4)** ([artifact §Repair](artifacts/M5a.md#repair-2026-12-14-review-f1f4)). Documentation and procedure only.
- **F1:** reproduced. Valid merges of `5420f7d` and `a48a20b` give trees `c13b145…` and `390fa62…`, which the static `1326457…` rule rejected. The new read-only [`merge-gate.sh`](artifacts/M5a/merge-gate.sh) records B, H and T and checks M's parents, tree and reachable history. It classifies drift per path (DOC continue, SCRIPT pause, OTHER stop). Authorization is a PR comment naming H, and post-merge evidence goes to the source branch.
- **F2:** CD runs are attributed by `head_sha=M`, push and `main`. Outcomes A–J are tabulated. Only the latest run is confirmed to have failed at "Setup SSH". The redeploy-old-SHA test was removed. The revert procedure is executable, uses the first parent and preserves later changes.
- **F3:** D-M1-1 gates follow M1 §R1: A continues, B only after its reviewed slice, C and D stop. Non-merge-commit methods stop. Tag reachability was corrected.
- **F4:** general CI is reclassified as a pre-existing pattern with an unverified identical cause. A CI gate requires affirmative PPL success at H and compares general failures job and step against `main`, with log comparison. Settings checks never read 404 as "absent" without ADMIN.
- **Owner clarification** recorded as context: staging is a development environment, not used for production. The D-M1-4 recommendation was revised accordingly; it is not a merge authorization.
- **Validation:** [`merge-gate-check.py`](artifacts/M5a/merge-gate-check.py) 30/30 on real Git objects and public CI data; 16 further cases checked on paper.
- **Status:** M5a back to in-review. M5b blocked pending M5a acceptance, D-M1-1, D-M1-2, D-M1-4 and the SHA-specific authorization. D-M1-3 approved. Language work paused; C3 awaiting-human-review.

2026-12-14: M5a re-review requested two bounded procedure repairs. Post-merge verification must survive source-branch deletion and the regression suite must test the actual repaired head. M5b remains blocked. No change to the development-staging clarification or owner decisions.

**2026-12-14 M5a repair 2 (re-review R1–R2)** ([artifact §Repair 2](artifacts/M5a.md#repair-2-2026-12-14-re-review-r1r2)). Implementation `5a8563a`; this documentation commit changes neither script.
- **R1:** reproduced: `post` exited 128 on a valid merge after the source branch was deleted. Now `pre` fetches `main` and the source branch, and `post` fetches `main` only and verifies H as M's second parent. With `set -E`, failures normalize to `STOP [unavailable]`, which is not evidence and not a rollback reason. Positive evidence is reported as `STOP [incorrect merge]`. In the checklist, any exit other than 0 or 2 stops.
- **R2:** reproduced 20/21 at `45fcc00`. G3 now requires exactly the two fixed SCRIPT pauses, with an independently computed T and inventory. G3a keeps the documentation-only control.
- **Results:** 43/43 at `45fcc00` and against the committed `5a8563a`. The 45fcc00 gate fails 11; the restored unconditional fetch fails P8, P9 and P11–P13. The real `pre` at `5a8563a` gives exactly two SCRIPT pauses, with T = `ae17f72…`.
- **Script blobs for review:** `merge-gate.sh` `ac924b1…`, `merge-gate-check.py` `b37f86a…`.
- **Status:** M5a in-review; M5b blocked. D-M1-1, D-M1-2 and D-M1-4 open; D-M1-3 approved. Language work paused; C3 awaiting-human-review.

2026-12-14: Independent M5a re-review verified 43/43 at ecc7245. Source deletion and current-head expectations are fixed. Two injected Git failures require a narrow R1 correction before accepting the scripts. M5b remains blocked.

**2026-12-14 M5a repair 3 (R1 remainder: Git command failures)** ([artifact §Repair 3](artifacts/M5a.md#repair-3-2026-12-14-r1-remainder--git-command-failures)). Implementation `66e5349`; this documentation commit changes neither script.
- **Reproduced on the 5a8563a gate:**
  - an ancestry command exiting 128 gave `STOP [incorrect merge]`;
  - `diff --shortstat` exiting 128 gave `RESULT post: CONTINUE`.
- **Fix:**
  - `anc()` reads ancestry exit 0 as true and 1 as false; any other status is `STOP [unavailable]` naming the command.
  - Every git command substitution is a checked assignment.
- **Results:**
  - 54/54 (43 original + 11 new, E0–E10), in a fresh clone at `66e5349`.
  - The 5a8563a gate fails 7 of the new cases.
  - Mutations: "nonzero = negative" fails E1, E6 and E9; "unchecked echo" fails E3.
  - The real `pre` at `66e5349` gives exactly two SCRIPT pauses, with T = `b65ad57…`.
- **Script blobs for review:** `merge-gate.sh` `38818e1…`, `merge-gate-check.py` `487266b…`.
- **Status:** M5a in-review; M5b blocked. D-M1-1, D-M1-2 and D-M1-4 open; D-M1-3 approved. Language work paused.

2026-12-14: M5a accepted. All 54 cases and four independent Git error probes passed. M5b remains blocked pending D-M1-1, D-M1-2, D-M1-4, exact-head authorization and repository/CI checks. D-M1-3 remains approved. No merge or deployment authorized. Language work stays paused.

2026-12-14: **Owner decisions recorded (M5b Phase 1).** The owner approved the three open recommendations: "Great, I approve all three recommendations."
- **D-M1-1:** scenario A, including historical retention.
- **D-M1-2:** a normal merge commit.
- **D-M1-4:** development-stage observation and recording.
- **D-M1-3:** previously approved and unchanged.

This commit is the final candidate H submitted for SHA-specific authorization. No other file changes. M5b stays blocked until that authorization exists and the authenticated repository checks and the CI gate have run. Language work stays paused.

2026-12-14: **PR #64 merged; M5b closeout recorded** ([artifact](artifacts/M5b.md)).
- **Merge:** the owner merged PR #64 directly. M = `bc087c2222a6054f06b8bd0a3c971a6d004c5774`, at 2026-12-14T19:28:59Z.
- **Post-merge gate** (accepted blob): CONTINUE. Parents B `16a2ffd` then H `0f5d3dd`; tree = T `b3e51f5`; history reachable; 513 files added, +117,733 lines, nothing modified or deleted.
- **Package at M:** 1,795/1,795 tests in 43 suites; every conformance, program and R1 check passes.
- **Workflows on M:**
  - PPL CI: success;
  - general CI: `build` fails at "Build all services", the same step as before the PR; not log-verified;
  - CD: failed at Setup SSH; deploy and health check skipped; no staging deployment.
- **Process deviations recorded:** owner merged directly; no SHA-specific authorization comment; PR description not published; authenticated settings query not run.
- **Status:** M1–M5a accepted, unchanged. M5b in-review, awaiting independent closeout acceptance. D-M1-1..4 approved. No outstanding merge-related engineering work identified.

2026-12-14. [M5b accepted](reviews/M5b.md) at `2ff3ac3` with the process deviations and failed general build and staging workflow recorded. No rollback recommended. M1–M5 complete.
