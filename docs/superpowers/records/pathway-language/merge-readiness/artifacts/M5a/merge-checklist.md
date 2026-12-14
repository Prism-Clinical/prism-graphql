# M5b execution checklist: merge PR #64 and verify (prepared in M5a; not executed)

**Status: not authorized.** M5b may start only after M5a is independently accepted and the owner has recorded D-M1-1, D-M1-2 and D-M1-4 in the [tracker](../../TRACKER.md). This checklist contains no credentials, and none may be added to its evidence record.

**Roles.** The owner assigns each role to a named person before step 1.

| Role | Responsibility |
|---|---|
| **Owner** | Records the decisions, authorizes the merge and owns any rollback decision |
| **Merger** | Runs steps 1–14. Needs write (or maintain/admin) access to `Prism-Clinical/prism-graphql` and a working `gh` login |
| **Observer** | Watches the CD run and staging (steps 9, 15–17). Needs read access to Actions and, if staging exists, access to the staging host |
| **Verifier** | Runs the post-merge package checks (step 19). Any engineer |

**Reference values from M5a** (2026-12-14):
- Candidate head: `9eb14efca9c1bf6a20a581497c8fc67d2c591b16`. Any documentation-only commit that M5a adds or its review adds is acceptable, under the drift rule in step 4.
- `origin/main`: `16a2ffdc943d7c0566b4970ddba02b74435d77ba`.
- Merge base: `16a2ffd`. Ahead/behind: 220 / 0 at the candidate.
- Candidate tree: `132645716a605472a520b6cc240706a458caa17e`, equal to the `merge-tree` result.

Throughout, `$R` is a clean clone of the repository (not the live checkout at `workspace/prism-graphql`), and `$HEAD` is the approved head SHA.

## A. Immediately before the merge

| # | Owner | Action | Command or check | Expected | Stop if |
|---|---|---|---|---|---|
| 1 | Merger | Confirm the authorizations | Read the tracker: D-M1-1 recorded (scenario A, B, C or D, including history); D-M1-2 recorded; D-M1-4 recorded; M5a accepted; explicit merge authorization naming `$HEAD` | All present, in the owner's words | Any is missing; D-M1-1 is C or D without an approved plan; D-M1-2 is not consistent with D-M1-1 |
| 2 | Merger | Authenticate | `gh auth status` | Logged in to github.com with a valid token | Token invalid (it was invalid during M5a) |
| 3 | Merger | Re-fetch and record the SHAs | `git -C $R fetch origin`; `git -C $R rev-parse origin/main origin/docs/pathway-language-direction`; `gh pr view 64 --json headRefOid,baseRefName,state,isDraft,mergeable,mergeStateStatus,reviewDecision` | Head = `$HEAD`; base `main`; `OPEN`; not draft; `MERGEABLE` | Head differs from `$HEAD` (go to 4); `CONFLICTING` |
| 4 | Merger | Detect candidate drift | `git -C $R diff --name-only 9eb14ef $HEAD \| grep -v '^docs/superpowers/records/pathway-language/merge-readiness/'` | No output (documentation-only drift) | Any output: re-verify the affected checks under M4/M5a rules and obtain a new review |
| 5 | Merger | Detect `main` drift | `git -C $R rev-parse origin/main` = `16a2ffd`. Otherwise: `git -C $R merge-tree --write-tree origin/main $HEAD` and the M5a §2 checks on the result | `16a2ffd`, or a clean merge tree whose difference from `main` is exactly the PR's 506-plus added files | Conflicts; any change on `main` to CI, Docker, deployment, the root package or `libs/` paths. In that case, rerun the package checks against the merge tree and report before merging |
| 6 | Merger | Check CI at `$HEAD` | `gh api repos/Prism-Clinical/prism-graphql/commits/$HEAD/check-runs --paginate --jq '.check_runs[] \| [.name,.conclusion] \| @tsv'` | `PPL gate`, both `PPL package` jobs, `PPL conformance…` and `PPL production dependency audit` succeed. `build` and `ci-complete` fail as known (O2) | Any PPL job is not `success`; any check other than `build`/`ci-complete` fails |
| 7 | Merger | Check repository settings (F-15; read only) | `gh api repos/Prism-Clinical/prism-graphql --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge,delete_branch_on_merge}'`; `gh api repos/Prism-Clinical/prism-graphql/branches/main/protection` (404 means none); `gh api repos/Prism-Clinical/prism-graphql/rulesets`; `gh api repos/Prism-Clinical/prism-graphql --jq .permissions` | `allow_merge_commit: true` if D-M1-2 is a merge commit; merger has `push` (or higher); only the "Deletion Protection" ruleset; no merge queue | The approved method is disabled (stop; return to the owner; **do not** pick a fallback); unexpected required reviews or checks |
| 8 | Merger | Check conversations | `gh pr view 64 --json reviews,comments,reviewRequests`; unresolved review threads through the web UI | None unresolved, or each answered by the owner | Unresolved threads |
| 9 | Observer | Confirm the staging state and window (D-M1-4) | Operations states whether a staging VM exists, whether `SSH_PRIVATE_KEY`, `DEPLOY_HOST` and `DEPLOY_USER` are set for the `staging` environment (yes/no only; never the values), and the window | Written answer. If staging is configured: a pre-merge record of `docker compose ps`, gateway health (`curl -sf http://localhost:4000/.well-known/apollo/server-health` on the VM) and the deployed revision (`git -C /opt/prism rev-parse HEAD` on the VM) | Staging is configured but nobody can observe it during the window |
| 10 | Observer | Record the live-host control baseline | On the goprism.net host (read only): `pm2 list`; `curl -sk -o /dev/null -w '%{http_code}\n' https://localhost/`; `curl -sk -X POST -H 'Content-Type: application/json' -d '{"query":"{__typename}"}' https://localhost/graphql`; `git -C /home/claude/workspace/prism-graphql rev-parse HEAD` | 3 processes online; 200; `{"data":{"__typename":"Query"}}`; `16a2ffd` (M5a baseline at 2026-12-14T18:05:54Z) | No stop. A different value is recorded as the new baseline |

## B. Merge

| # | Owner | Action | Command or check | Expected | Stop if |
|---|---|---|---|---|---|
| 11 | Merger | Merge with the approved method, bound to the reviewed SHA | For D-M1-2 = merge commit: `gh pr merge 64 --merge --match-head-commit $HEAD`. **Do not** pass `--delete-branch`, `--admin` or `--auto`. The same is possible in the web UI with "Create a merge commit", only if the head shown equals `$HEAD` | Merge succeeds | GitHub refuses (for example head moved, required check missing). Do not bypass; return to step 3 |
| 12 | Merger | Capture the merge SHA | `gh pr view 64 --json state,mergeCommit,mergedAt`; `git -C $R fetch origin`; `M=$(git -C $R rev-parse origin/main)` | `MERGED`; `mergeCommit.oid` = `$M` | Mismatch |
| 13 | Merger | Verify that `main` contains exactly the candidate | `git -C $R rev-parse $M^1 $M^2` = `16a2ffd` (or the step-5 `main`) and `$HEAD`; `git -C $R rev-parse $M^{tree}` = the step-5 merge tree (`1326457…` if `main` did not move) | All equal | Any difference: stop and report; consider the rollback plan |
| 14 | Merger | Verify that the historical evidence is reachable | `for c in 4694630 07c8dee a7c484a 0473d49 6a09698 80a3d91 $HEAD; do git -C $R merge-base --is-ancestor $c $M && echo ok $c; done` | `ok` for all seven | Any missing (would mean a non-merge-commit method was used) |

## C. After the merge

| # | Owner | Action | Command or check | Expected | Stop if |
|---|---|---|---|---|---|
| 15 | Observer | Watch PPL CI on `main` | `gh run list --commit $M --json name,status,conclusion,url,databaseId` then `gh run watch <id>` for `PPL CI` | `PPL CI` success with `PPL gate` green | Failure: investigate (rollback table) |
| 16 | Observer | Watch the CD run to completion | `gh run list --workflow cd-deploy.yml --limit 1 --json headSha,status,conclusion,url,databaseId`; `gh run view <id> --json jobs` | **If staging is not configured:** failure at "Setup SSH" within seconds, as in all 34 earlier runs. Record "**no staging deployment occurred**", not "staging verified". **If configured:** success through "Health Check" | A run that passes "Setup SSH" and then fails in "Deploy to VM" or "Health Check": go to the rollback plan's investigation steps |
| 17 | Observer | Only if a deployment ran: verify staging | On the VM: `git -C /opt/prism rev-parse HEAD` = `$M`; `docker compose -f docker-compose.yml -f docker-compose.prod.yml ps`; gateway health as in step 9. Compare with the step-9 record | Revision `$M`; the same services healthy as before | A service that was healthy in step 9 is not |
| 18 | Observer | Live-host control | Repeat step 10 | Unchanged: the merge does not redeploy the live host | Any change: investigate; it is not caused by the merge unless someone redeployed |
| 19 | Verifier | Package checks from merged `main` | Fresh clone at `$M`, Node ≥ 22: `npm ci --prefix libs/pathway-language`, then `npm run typecheck`, `npm run build` and `npm test -- --ci` in `libs/pathway-language`; `python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py`; `python3 docs/superpowers/records/pathway-language/programs/check.py` | Exit 0; 1,795/1,795 in 43 suites; "OK: 171 fixtures, 149 contract cases"; programs OK | Any failure |
| 20 | Verifier | Confirm there are no unexpected changes | `git -C $R diff --name-status 16a2ffd $M \| grep -v '^A'` and `git -C $R diff --name-only 16a2ffd $M -- apps gateway shared tests k8s docker docker-compose*.yml package.json package-lock.json tsconfig.json jest.config.js .github/workflows/ci-pr.yml .github/workflows/cd-deploy.yml` | No output from either (only additions; no application or infrastructure path) | Any output |
| 21 | Merger | Record the evidence | Write the M5b artifact: timestamps (UTC), `$HEAD`, `$M`, PR URL, workflow run URLs and conclusions, the outcomes of steps 9, 10, 16–18 and the package results. Tracker: M5b in-review | Committed in a normal commit; no amend or force-push | — |

## Not part of M5b

- Changing branch protection, required checks, secrets or CD configuration (owner or operations, separately authorized).
- Redeploying the live goprism.net host. PPL is not used there.
- Deleting the source branch. Auto-delete appears to be off, and keeping the branch costs nothing.
- Creating tags. That needs an explicit owner decision under D-M1-2.
