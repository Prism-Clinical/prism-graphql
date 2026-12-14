# M5a independent review — 2026-12-14

**Changes requested** at `5420f7d`, verified baseline `9eb14ef`. Four documentation findings block acceptance of the operational plan. M5b remains blocked. The engineering verification stands.

## F1 — High — The checklist would flag a correct merge for rollback

[Steps 3–5, 11–14 and 20](../artifacts/M5a/merge-checklist.md) allow documentation drift but step 13 still expects tree `1326457…` when main has not moved. I ran `git merge-tree --write-tree 16a2ffd 5420f7d` and obtained `c13b1456241875e063847b5d5ac9f37bf359dbb9`, exactly the reviewed head tree. All six changed files pass the directory filter. Step 13 would nevertheless fail and [rollback §2](../artifacts/M5a/rollback.md) says to roll back. The filter also allows edits to executable verification scripts in merge-readiness.

Always capture full approved head H and freshly fetched base B, check ancestry and inspect the actual diff including scripts. Require successful git commands. Compute and save the merge tree for B and H even when main is unchanged. Compare the actual merge commit from PR #64 against those parents and that tree. Use B for the change inventory. Distinguish later main commits from the actual merge. If either ref moves before merging, stop and reassess. Scope gh commands explicitly to Prism-Clinical/prism-graphql. Keep the exact-SHA guard. A moved head cannot be cleared by checking the old SHA. Keep final SHA-specific authorization outside the commit it names. Specify how post-merge evidence is recorded without pushing directly to main or triggering another unapproved deployment.

Test on both 9eb14ef and 5420f7d with unchanged main, a changed base, a changed verifier inside merge-readiness and an unexpected head. Keep historical counts labelled and refresh the draft's final inventory before publication.

## F2 — High — Deployment attribution and rollback instructions

Checklist step 16 uses the latest CD run even if unrelated to the merge. Require the main push run for the actual merge SHA, record the run ID, wait for a terminal conclusion and inspect the deployment step. Handle absent, pending, cancelled, unexpected SSH failure and later pushes explicitly. A failed run alone does not establish whether the VM changed. Only the latest sampled run is shown failing at Setup SSH. The [report §7](../artifacts/M5a.md) says older step details expired. Remove the claim that all 34 failed at that step.

Rollback §3 suggests deploying an old SHA through the same workflow. [cd-deploy.yml](../../../../../../.github/workflows/cd-deploy.yml) fetches main and resets the VM to origin/main regardless of dispatch ref. This could redeploy the suspect change. Remove that test. Use read-only evidence or an independently authorized isolated comparison. Check actual VM revision and service health against the same Compose configuration from /opt/prism. Preserve unrelated later changes and use the actual first parent for revert comparisons. Make rollback examples executable with quoted variables instead of literal shell redirections such as <M>. Keep owner authorization mandatory.

## F3 — High — Enforce the corpus retention decision before merging

Step 1 permits D-M1-1 scenario D with an approved plan, contrary to M1 §R1. D always stops until resolved. B requires completed and reviewed tip removal before merging. C requires the approved history plan to be implemented and verified before any incompatible action. The current two-parent checklist applies only to an authorized merge commit. Stop for a separately reviewed procedure for any other method. Correct §9's claim about tags. A tag can preserve reachability through the tag without making its target an ancestor of main. Exercise the four decision paths on paper without recording approvals.

## F4 — Medium — General CI and permission checks can pass without evidence

The [report §4](../artifacts/M5a.md) confirms an earlier failure on main but lacks logs establishing the same cause. The PR changes root build contexts. The failure looks pre-existing, yet the precise PR cause is unverified. Steps 6–7 exempt any failure named build or ci-complete and treat a protection 404 as definitive. Require comparison of the current failing job, step and available logs against main. Reassess different or unverified failures explicitly. Require affirmative evidence of expected jobs, applicable protections, permissions and approved method. Ambiguous access or missing results must not count as clearance. Align the draft, checklist and rollback wording.

## Independent evidence and boundaries

Fetched PR #64 and its branch at 5420f7d, main 16a2ffd. Baseline 220 ahead, 0 behind, 506 files and 116,038 added lines. At 5420f7d the PR adds 510 files and 116,533 lines. Whitespace check clean. Public API showed open, mergeable, unstable. [PPL CI](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49356898879) passed all five jobs. [General CI](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49356899055) failed Build all services and Check results. [Latest CD](https://github.com/Prism-Clinical/prism-graphql/actions/runs/36431549136) failed Setup SSH. No authenticated settings, private logs, host access, deployment, merge or rollback tested. No engine changes or new package runs in this review.

Repair only the preflight documents and tracker. Preserve the original review, prior accepted evidence and open decisions. Re-review before M5b.

## Independent re-review — 2026-12-14, repair at `45fcc00`

**Changes requested.** The revised tree calculation, development-staging treatment, corpus decision paths and CI classification address the original findings in substance. Two narrow procedural fixes remain. No change to the engine or staging infrastructure is requested.

### R1 — Post-merge verification depends on a branch that can disappear

[merge-gate.sh](../artifacts/M5a/merge-gate.sh) calls the same identity function before and after merging. It fetches both main and the source branch even in post mode. Steps 6 and 22 of the [checklist](../artifacts/M5a/merge-checklist.md) explicitly contemplate source auto-deletion.

I created a disposable local remote with a valid two-parent merge of B=16a2ffd and H=45fcc00, tree 586677c8187d5434a87598cbeafbba5e54896eb3. After removing the source ref only in that simulation, post exited 128 with “couldn't find remote ref refs/heads/docs/pathway-language-direction” before checking M. A valid merge must still be verifiable through main. Step 15 also fails to classify exit 128.

Keep the source fetch mandatory before merging. Afterward fetch main independently, then verify M's ancestry, parents and tree as before. Add tests for a missing source before and after merge and a failed main fetch. Normalize unexpected command failures to STOP and treat any unrecognized status as a stop in the checklist. Distinguish inability to verify from proof of an incorrect merge. No rollback on a fetch error alone. Use only disposable local refs for these tests.

### R2 — The regression harness fails on the revision it ships with

From the repository root run `python3 docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate-check.py "$PWD" HEAD --offline`. At 45fcc00 I got 20/21. G3 expects exit 0, but pre correctly returns 2 for the two newly added scripts. The report's 30/30 is explicitly for a48a20b, before those additions.

Keep the original continue control. Give the actual repaired head a separate expectation checking the exact two script pause items, no unexpected drift and the independently computed tree. Do not weaken pre or accept an arbitrary pause. Run the regression suite against the committed implementation, report its SHA and results, and retain the historical run. The independent acceptance will pin the final reviewed script blobs.

### Evidence and limits

The PR and source ref matched 45fcc007f87689334a24a86e7c7a2e02ec020991. Main remained 16a2ffdc943d7c0566b4970ddba02b74435d77ba. The seven-file diff was confined to merge readiness and passed whitespace checks. The real merge tree matched the reported tree. The wrong-parent, wrong-tree, later-main and two revert simulations passed. I ran the CI gate against public data for 45fcc00. [PPL CI](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49362634768) passed all five checks. [General CI](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49362634777) was incomplete at observation. The gate correctly stopped for pending/missing jobs and flagged the build failure for comparison. No authenticated settings, private logs, host checks, package reruns or actual merges were performed.

The development-stage clarification stands. No staging repair, provisioning or maintenance window is required by this review. M5b remains blocked. Owner decisions and explicit authorization are unchanged.

## Independent re-review — 2026-12-14, implementation 5a8563a and report ecc7245

**Changes requested on one remaining part of R1.** Source deletion is fixed and R2 is resolved. No other scope is requested.

I ran the committed harness at ecc7245 with the system CA bundle and got 43/43. A correct merge passed with a deleted or advanced source, while missing pre-merge source, missing main, wrong parents and wrong trees stopped. G3 checked the two exact script pauses at the reviewed head. I independently obtained merge trees ae17f720f485ee8960e360f4d5ee6c087b7db3ec and f5b877143222a8a58069f469a199fd83da2eec7f against main 16a2ffd. Script blobs ac924b1ebb1bf459cb96395df07bddd1aade8d8e and b37f86a7e66e82b34e555307ca5146cbeeaa370e match across the two commits. These observations do not clear the script pauses. Hosted PPL CI passed on [implementation](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49364318413) and [report](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49364645090).

### R1 remainder — Git command errors can still yield an incorrect verdict

In a disposable remote I made a valid two-parent merge of 16a2ffd and ecc7245 with the expected tree and no source branch. Post returned 0. I then put a temporary git wrapper first on PATH for each of two independent runs. It returned 128 only for the specified argument sequence and delegated everything else to the real git.

- For `merge-base --is-ancestor 4694630…`, post returned 1 with `STOP [incorrect merge]`. The historical ancestry loop maps every nonzero status to a proven mismatch. A Git error cannot establish that and must not send the operator toward rollback.
- For `diff --shortstat`, post printed an incomplete inventory and returned 0 with `RESULT post: CONTINUE`. The outer echo succeeds even when its embedded command fails. The same pattern appears in the pre inventory and informational revision counts.

Handle ancestry status 0 as true, 1 as false, and other statuses as unavailable. Compute the embedded Git counts and statistics in checked assignments before printing. In both probes require exit 1, `STOP [unavailable]`, and neither an incorrect-merge verdict nor CONTINUE. Add focused regression coverage and retain all 43 checks. Keep the fix within the two scripts and review evidence.

No actual merge, deployment, owner decision or authenticated settings check occurred. M5b remains blocked. No change to the development-staging plan.

## Independent acceptance — 2026-12-14

**M5a accepted**, implementation `66e5349`, reviewed head `fb71ad69bd04cc01bcd2d341e335c567171a53fc`. The remaining R1 finding is resolved. No open review findings. The verdict is READY WITH EXPLICIT CONDITIONS.

For checklist step 7, this acceptance covers only the two SCRIPT entries below. Compare both Git blob IDs again at the authorized head.

| Reviewed file | Accepted Git blob |
|---|---|
| [merge-gate.sh](../artifacts/M5a/merge-gate.sh) | `38818e178a99b29f8c555c6596ec882f0ea72e7c` |
| [merge-gate-check.py](../artifacts/M5a/merge-gate-check.py) | `487266bd442c5ec0e91668b062da540baa3dffd5` |

- I verified the same blobs at both commits and ran the harness at fb71ad6 with the system CA bundle. All 54 cases passed, including the nine public CI cases, the exact two-script pause, the deleted source branch, and incorrect parents and trees.
- In a separate disposable repository I forced exit 128 once per probe. Historical ancestry and post-merge inventory both stopped as unavailable on a valid simulated merge with the source branch deleted. I also advanced the simulated main and failed the revision count and changed-path listing separately. All four returned 1, named the failed operation and gave no continue or incorrect-merge verdict.
- PR #64 and its branch matched fb71ad6 at review. Main was 16a2ffd. The expected trees were b65ad57bba9bcac9e04eb6192cf77b84e4a1f2df at implementation and 15a785806d88a6a129639e48603131a281925779 at report. Recompute from the actual authorized pair. Bash syntax and whitespace passed. Hosted PPL CI succeeded at [implementation](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49368395576) and [report](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49368680524).

This accepts the procedure only. M5b still requires the owner decisions, exact-head authorization, authenticated repository checks and CI evidence in the [checklist](../artifacts/M5a/merge-checklist.md). No live merge, deployment, authenticated settings query or general CI log comparison was performed. No staging infrastructure repair is required.
