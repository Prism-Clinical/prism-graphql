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
