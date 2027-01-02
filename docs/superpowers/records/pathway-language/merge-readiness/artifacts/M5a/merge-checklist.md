# M5b execution checklist: merge PR #64 and verify (M5a, repaired; not executed)

**Status: not authorized.** This revision replaces the original checklist at `5420f7d` (repair 2: phase-specific fetches and tagged stops, re-review R1) and resolves [review](../../reviews/M5a.md) findings F1–F4 ([M5a §Repair](../M5a.md#repair-2026-12-14-review-f1f4)).

**Scope:** an explicitly approved **normal merge commit** of PR #64 in `Prism-Clinical/prism-graphql`, under D-M1-1 scenario A, or scenario B after its removal slice. Any other merge method or scenario needs a separately reviewed procedure.

Never paste credentials or secret values into commands, records or comments.

**Roles.** The owner names a person for each role before step 1.

| Role | Responsibility |
|---|---|
| **Owner** | Records D-M1-1, D-M1-2 and D-M1-4 and the SHA-specific merge authorization. Owns any rollback decision |
| **Merger** | Steps 1–15 and 22. Needs write access or higher and a valid `gh` login |
| **Observer** | Steps 16–19. Reads Actions; staging host access only if it already exists |
| **Verifier** | Steps 20–21 |

## Variables and conventions

Every command block assumes a shell started with:

```bash
set -euo pipefail
REPO_SLUG=Prism-Clinical/prism-graphql
PR=64
R="$HOME/m5b/prism-graphql"   # a fresh clone; never the live checkout workspace/prism-graphql
G="$HOME/m5b/merge-gate.sh"         # step 4: extracted from H (the clone's checkout is main, which lacks it)
V=9eb14efca9c1bf6a20a581497c8fc67d2c591b16   # last engineering-verified head (M4-F1 accepted; M5a §5)
B=""   # step 4: freshly fetched main, full SHA
H=""   # step 1: the authorized PR head, full SHA, copied from the owner's authorization
T=""   # step 7: expected merge tree printed by `merge-gate.sh pre`
M=""   # step 14: merge commit reported by GitHub
```

- Capture the gate's exit status as shown (`rc=0; … || rc=$?`): under `set -e` a pause would otherwise end the shell. `merge-gate.sh` rejects empty or abbreviated SHAs. Every `gh` command names `--repo "$REPO_SLUG"` or the full `repos/$REPO_SLUG/...` path.
- **Exit statuses:** 0 continues. 2 **pauses**: each listed item must be cleared with recorded evidence before continuing. 1 **stops**. **Any other status** (for example 126, 127, 128 or a signal) also **stops**, and is treated as "verification unavailable".
- **Two kinds of stop.** `merge-gate.sh` tags its stop messages (repair 2):
  - `STOP [unavailable]: …` means the check **could not be completed**: a fetch failed, a ref or object is missing, or a command failed. Fix the cause (network, credentials, wrong M) and re-run. It is **not** evidence of an incorrect merge and **never** by itself a reason to roll back.
  - `STOP [incorrect merge]: …` (post only) is **positive evidence**: wrong parents, wrong tree, or history not reachable from M.
  - An untagged `STOP:` before merging means a precondition failed (identity, moved refs, drift, conflict).
- **Fetch requirements differ by phase.**
  - `pre` fetches `main` **and** the source branch; a missing source branch before merging stops (`[unavailable]`).
  - `post` fetches **`main` only**. It verifies H through M's second parent, so it works after the source branch is deleted, kept, or advanced.
- A pause or stop is never cleared by re-running against an older SHA.
- If B or H changes at any point before step 13, return to step 4 with the new values. A new H also needs new review and authorization (step 1).

## A. Authorization (recorded outside the commit it names)

| # | Owner | Action | Check | Continue when | Otherwise |
|---|---|---|---|---|---|
| 1 | Merger | **Read the authorizations** | The tracker on the branch records: M5a accepted; D-M1-1 (scenario); D-M1-2 (method); D-M1-4. The **SHA-specific merge authorization** is a comment on PR #64 by the owner's account, naming the full 40-hex H and the merge method. Read it with `gh api "repos/$REPO_SLUG/issues/$PR/comments" --paginate --jq '.[] \| [.user.login,.created_at,.body] \| @tsv'`. A comment does not change the commit it names | All present. `H` is copied from that comment | **Stop** on any of: <br>• the authorization is missing; <br>• it names a different SHA from the current head (re-authorize; an old SHA never clears a new head); <br>• its author is not the owner |
| 2 | Merger | **D-M1-1 gate** (M1 Repair §R1) | Scenario recorded in the tracker | **A**: continue. **B**: continue only if the separately authorized removal slice is merged into the branch, its references are updated, it was independently reviewed, and H contains it | **C**: **stop**. This procedure does not apply; an owner-approved history plan must be implemented and verified first, with its own merge procedure. **D**: **stop**. No merge, tag or workaround until the owner resolves it to A, B or C. A plan alone does not clear D |
| 3 | Merger | **D-M1-2 gate** | Method recorded | "Merge commit" | **Stop** for any other method (squash, rebase, squash plus tag). It needs its own reviewed procedure |

## B. Identity, settings and checks before the merge

| # | Owner | Action | Command | Continue when | Otherwise |
|---|---|---|---|---|---|
| 4 | Merger | Fresh clone; record B | `git clone git@github.com:Prism-Clinical/prism-graphql.git "$R"`, `git -C "$R" fetch origin`, `B=$(git -C "$R" rev-parse --verify "origin/main^{commit}")`, `echo "$B"`, then `git -C "$R" show "$H:docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate.sh" > "$G"` and `git -C "$R" rev-parse "$H:docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate.sh"` | B recorded in full; the gate's blob SHA equals the one named in M5a's acceptance | — |
| 5 | Merger | Confirm PR identity and head | `gh pr view "$PR" --repo "$REPO_SLUG" --json number,url,state,isDraft,baseRefName,headRefName,headRefOid,headRepository,headRepositoryOwner` | `OPEN`; not draft; base `main`; head `docs/pathway-language-direction` in `Prism-Clinical/prism-graphql` (not a fork); `headRefOid` = H | **Stop**: head ≠ H means a new head that needs review and authorization |
| 6 | Merger | Settings and permissions (read-only) | The GraphQL query in [Appendix 1](#appendix-1-settings-query), plus `gh api "repos/$REPO_SLUG/rules/branches/main"` (effective rulesets) and `gh api "repos/$REPO_SLUG/branches/main" --jq '{protected,protection}'` | **All of:** <br>• `nameWithOwner` = `Prism-Clinical/prism-graphql`; <br>• `mergeCommitAllowed` true; <br>• `viewerPermission` ADMIN, MAINTAIN or WRITE; <br>• `mergeQueue` null; <br>• `mergeStateStatus` CLEAN or UNSTABLE; <br>• `reviewDecision` null or APPROVED; <br>• no unresolved review threads; <br>• rules only `deletion`, `non_fast_forward`, `required_deployments` (no environments), or new rules that step 8 satisfies. <br>Record `deleteBranchOnMerge` | **Stop** if: <br>• any field is missing, null where a boolean is expected, or returns an error (unknown is not clearance); <br>• the result is BLOCKED, BEHIND, DIRTY, DRAFT or UNKNOWN; <br>• the merge method is disallowed. <br>**Pause** if `deleteBranchOnMerge` is true: the evidence plan (step 22) uses the branch, so the owner decides first |
| 6a | Merger | Classic protection detail | If `viewerPermission` is ADMIN: `gh api -i "repos/$REPO_SLUG/branches/main/protection"`. HTTP 200: record. HTTP 404 with "Branch not protected": absent. If not ADMIN: the detail is **not readable**. Record "unknown" and rely on GitHub's effective `mergeStateStatus` (step 6) and the step-13 merge guard. **Never read a 404 or 403 as "absent" without ADMIN** | Recorded | Any other status: **stop** |
| 7 | Merger | **Pre-merge gate** | `rc=0; bash "$G" pre "$R" "$B" "$H" "$V" > pre.txt \|\| rc=$?; cat pre.txt; echo "exit $rc"`, then `T=$(sed -n 's/^T=//p' pre.txt)` | Exit 0, or exit 2 with every PAUSE-ITEM cleared as below. T recorded in full | Exit 1 or any other status: **stop** |
| 8 | Merger | **CI at H** | Commands in [Appendix 2](#appendix-2-ci-evidence), then `rc=0; bash "$G" ci "$H" runs.json gen.json ref.json > ci.txt \|\| rc=$?; cat ci.txt; echo "exit $rc"` | Exit 0; or exit 2 cleared as below | Exit 1 or any other status: **stop** (missing, pending, skipped, cancelled, stale or failed PPL check; new or changed general CI failure; any other failing check) |
| 9 | Observer | Development-staging note (D-M1-4) | Record the owner's statement: staging is a development environment, not used for production. If someone **already** has access, record read-only from `/opt/prism`: `git rev-parse HEAD` and `docker compose -f docker-compose.yml -f docker-compose.prod.yml ps`. Not required | Recorded | — (no access is a recorded fact, not a blocker) |
| 10 | Observer | Live production control (read only, existing access) | On the goprism.net host: `pm2 list`; `curl -sk -o /dev/null -w '%{http_code}\n' https://localhost/`; `curl -sk -X POST -H 'Content-Type: application/json' -d '{"query":"{__typename}"}' https://localhost/graphql`; `git -C /home/claude/workspace/prism-graphql rev-parse HEAD` | Recorded (M5a baseline: 3 online, 200, `{"data":{"__typename":"Query"}}`, `16a2ffd`) | — |

**Clearing PAUSE items.**
- **`main advanced`.** Inspect the listed paths. Rerun the PPL package checks (M5a §5 list) against the merge tree in a disposable clone (`git -C "$R" checkout --detach "$H"`, then `git -C "$R" merge --no-ff --no-edit "$B"` in that clone only) if any of these changed:
  - `libs/`;
  - PPL docs or specs;
  - `.gitattributes`;
  - `.github/`;
  - root `package*.json`, `tsconfig.json`, `jest.config.js`;
  - Docker or compose files.

  Record the results. Unrelated application changes need no package rerun.
- **`drift DOC`.** Prose only. Continue if the drift is covered by the accepted review (step 1).
- **`drift SCRIPT`.** For each listed file, compare `git -C "$R" rev-parse "$H:<path>"` with the blob SHA named in an accepted review.
  - M5a's own `merge-gate.sh` and `merge-gate-check.py` are cleared by M5a's acceptance, if the blob SHAs match.
  - Any other script that generates or checks retained results (for example `M4/regen.py` or `M4-F1/guard-check.py`) requires its own regression check and the M4 regeneration verifier at H.
  - Unreviewed or mismatched: **stop**.
- **`merge modifies an existing file on main`.** **Stop** and reassess: `main` now holds PPL paths.
- **General CI** (step 8, exit 2, same job and step as the `main` reference).
  1. Compare the failing logs: `gh run view "$GEN_RUN" --repo "$REPO_SLUG" --log-failed` and `gh run view "$REF_RUN" --repo "$REPO_SLUG" --log-failed`.
  2. If the error lines are identical apart from timestamps and paths, record both excerpts and continue.
  3. If they differ, or the logs cannot be read: **stop**. The owner may explicitly accept the unverified failure in a PR comment naming H. That acceptance is recorded as such, never as a pass.

## C. Merge

| # | Owner | Action | Command | Continue when | Otherwise |
|---|---|---|---|---|---|
| 11 | Merger | Re-check that nothing moved | `git -C "$R" fetch origin`, then `test "$(git -C "$R" rev-parse origin/main)" = "$B"` and `test "$(gh pr view "$PR" --repo "$REPO_SLUG" --json headRefOid --jq .headRefOid)" = "$H"` | Both true | Return to step 4 (B moved) or step 1 (H moved) |
| 12 | Merger | Record before merging | Write down B, H, T, the authorization comment URL and the UTC time | Recorded | — |
| 13 | Merger | **Merge, bound to H** | `gh pr merge "$PR" --repo "$REPO_SLUG" --merge --match-head-commit "$H"`. Never `--admin`, `--auto`, `--squash`, `--rebase` or `--delete-branch` | GitHub reports success | Refusal: **stop**. Do not bypass; return to step 4 |
| 14 | Merger | Record M | `M=$(gh pr view "$PR" --repo "$REPO_SLUG" --json state,mergeCommit --jq 'select(.state=="MERGED") \| .mergeCommit.oid')`, then `echo "$M"` | A full SHA | Empty: **stop** |
| 15 | Merger | **Post-merge gate** | `rc=0; bash "$G" post "$R" "$B" "$H" "$T" "$M" \|\| rc=$?; echo "exit $rc"` | Exit 0: M's parents are exactly B then H; M's tree equals T; the historical commits and H are reachable from M; M is on `main`. Later commits on `main` are reported, not judged | `STOP [incorrect merge]`: **stop**; go to the [rollback plan](rollback.md) §2 (the owner decides). `STOP [unavailable]`, an untagged stop or any other status: **stop**, fix the cause and re-run step 15. Do **not** roll back on it |

## D. After the merge

| # | Owner | Action | Command or check | Expected | Otherwise |
|---|---|---|---|---|---|
| 16 | Observer | PPL CI for M | `gh run list --repo "$REPO_SLUG" --workflow ppl-ci.yml --commit "$M" --event push --json databaseId,headSha,status,conclusion,url`, then `gh run watch ID --repo "$REPO_SLUG" --exit-status` | One run, `headSha` = M, success | Failure: investigate (rollback §2) |
| 17 | Observer | **Attribute the CD run to M** | `gh api "repos/$REPO_SLUG/actions/workflows/cd-deploy.yml/runs?head_sha=$M&event=push&branch=main" --jq '.workflow_runs[] \| [.id,.head_sha,.event,.head_branch,.status,.conclusion,.html_url] \| @tsv'`. **Never** use the latest run without this SHA filter | Exactly one run with `head_sha` = M; ID and URL recorded | Zero runs: outcome A. Several runs: record all, use the first, and note the re-runs |
| 18 | Observer | Observe it to a terminal state; inspect steps | `gh run watch ID --repo "$REPO_SLUG"`, then `gh run view ID --repo "$REPO_SLUG" --json status,conclusion,jobs --jq '.jobs[] \| .steps[] \| [.number,.name,.conclusion] \| @tsv'`. Then classify with the [outcome table](#deployment-outcomes) | Outcome recorded with its evidence | — |
| 19 | Observer | Live production control | Repeat step 10 | Unchanged. The merge does not deploy the live host | Any change: investigate separately; it is not attributable to the merge unless someone redeployed |
| 20 | Verifier | Package checks from M | Fresh clone, `git checkout --detach "$M"`, Node ≥ 22. Run `npm ci`, `npm run typecheck`, `npm run build` and `npm test -- --ci` in `libs/pathway-language`. Run `python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py` and `python3 docs/superpowers/records/pathway-language/programs/check.py` | Exit 0; 1,795/1,795 in 43 suites; 171 fixtures and 149 cases; programs OK | Any failure: investigate (rollback §2) |
| 21 | Verifier | Change inventory against B | `git -C "$R" diff --name-status "$B" "$M"`: only `A` entries, all under the PPL paths in `merge-gate.sh`. Equal to `git -C "$R" diff --name-status "$B" "$T"` | Equal; no application or infrastructure path | Any difference: **stop**; rollback §2 |
| 22 | Merger | **Record evidence without touching `main`** | Commit the M5b record to `docs/pathway-language-direction`, not to `main` and not through a new PR to `main`. That push triggers no workflow (PPL CI and general CI run only for PRs to `main` and pushes to `main`) and no deployment. Contents: B, H, T, M, timestamps, the authorization URL, run IDs and URLs, outcomes and package results. Then add a PR #64 comment linking that commit. Bringing the record onto `main` later is a separate, owner-approved PR, and it triggers CD again | Recorded | If the branch was deleted (`deleteBranchOnMerge`), use the PR comment only, unless the owner approves another location |

## Deployment outcomes

`cd-deploy.yml` runs on every push to `main`.
- **"Setup SSH"** writes the key and runs `ssh-keyscan` against the host.
- **"Deploy to VM"** connects over SSH. In `/opt/prism` it runs `git fetch origin main`, then `git reset --hard origin/main`, then compose `build` and `up -d`, then `image prune`. It deploys whatever `main` is **when it runs**, which is not necessarily M.
- **"Health Check"** queries the gateway.

The owner has clarified that **staging is a development environment, not used for production.** No outcome below requires repairing staging, and none is by itself a rollback reason. A failed deployment is recorded as failed, never as success.

| Outcome | What is known | What is unknown | Record | Investigate? | Merge-induced? | Blocks closing M5b? |
|---|---|---|---|---|---|---|
| **A.** No run for M | The workflow did not trigger for M | Why (for example, disabled) | The step-17 query output | No; note it | No | No |
| **B.** Run pending or queued | Triggered | The final outcome | Run ID and status; wait | Wait for a terminal state (cap: 2 hours, then record as J) | — | Only while pending |
| **C.** "Setup SSH" failed; "Deploy to VM" and "Health Check" skipped | No deploy command was sent to any host. M5a confirmed this pattern only for the latest prior run (`16a2ffd`); the earlier 33 runs also failed, at steps no longer recorded | Why setup failed (the logs would show) | Run ID, URL and the step table; "no staging deployment occurred" | No (pre-existing development configuration) | No | No |
| **D.** Failure before any remote command (for example checkout or environment) | No deploy command was sent | Cause | Same as C, with the step that failed | Briefly: confirm the step is unrelated to repository content | Only if the failing step reads repository files changed by the PR (none do today) | No |
| **E.** "Deploy to VM" failed partway | The host may have been reset to `main` and partly rebuilt | Which services changed | Step log excerpt; if access exists, read-only from `/opt/prism`: `git rev-parse HEAD` and `docker compose -f docker-compose.yml -f docker-compose.prod.yml ps` | **Yes**, read-only, in proportion to use (development) | Only if the failure traces to PR content (rollback §3) | No, once recorded and investigated. Staging repair is out of scope |
| **F.** Deploy succeeded, "Health Check" failed | The host runs `main` as of the run | Whether it was healthy before (compare step 9 if recorded) | As E, plus the health output | **Yes**, read-only | Only if traced to PR content; PPL adds no image content | No, once recorded |
| **G.** Deploy and health succeeded | The host was reset to `main` at run time and the gateway is healthy | Whether that revision is M (see I) | Run ID; deployed revision if access exists | No | — | No |
| **H.** Cancelled or superseded | The run did not complete | What reached the host (check the steps) | Run ID and conclusion; which steps ran | Treat by the last executed step: C, D or E | — | No |
| **I.** A later push to `main` before or during the run | The deployment fetched `main` at run time | Whether the host got M or a later commit | Both runs' IDs and SHAs; the host revision if access exists | No, beyond recording | Not attributable to M without evidence | No |
| **J.** State cannot be verified (no host access, logs unreadable, run never terminates) | Only what the API shows | The host state | What is known, and why the rest is unknown | Record it as unverified. Never record it as success | Unknown | No, under the owner's development-stage clarification. Recorded as a limitation |

## Appendix 1: settings query

```bash
gh api graphql -F owner=Prism-Clinical -F name=prism-graphql -F pr=64 -f query='
query($owner:String!,$name:String!,$pr:Int!){ repository(owner:$owner,name:$name){
  nameWithOwner viewerPermission mergeCommitAllowed squashMergeAllowed rebaseMergeAllowed deleteBranchOnMerge
  mergeQueue(branch:"main"){ id }
  pullRequest(number:$pr){ number state isDraft baseRefName headRefName headRefOid mergeable mergeStateStatus reviewDecision
    reviewThreads(first:100){ totalCount nodes{ isResolved } } } } }'
```

M5a could not run this query because no authenticated access was available. Any GraphQL error at step 6 is a stop, not a clearance.

## Appendix 2: CI evidence

```bash
gh api "repos/$REPO_SLUG/commits/$H/check-runs?per_page=100" > runs.json
GEN_RUN=$(gh api "repos/$REPO_SLUG/actions/workflows/ci-pr.yml/runs?head_sha=$H&event=pull_request" --jq '[.workflow_runs[] | select(.head_sha=="'"$H"'")] | max_by(.id) | .id')
REF_RUN=$(gh api "repos/$REPO_SLUG/actions/workflows/ci-pr.yml/runs?head_sha=$B&event=push&branch=main" --jq '[.workflow_runs[] | select(.head_sha=="'"$B"'")] | max_by(.id) | .id')
test -n "$GEN_RUN" && test "$GEN_RUN" != null && test -n "$REF_RUN" && test "$REF_RUN" != null
gh api "repos/$REPO_SLUG/actions/runs/$GEN_RUN/jobs" > gen.json
gh api "repos/$REPO_SLUG/actions/runs/$REF_RUN/jobs" > ref.json
```

`REF_RUN` is the general CI run on `main` for B (for B = `16a2ffd`: run 36431549099). If `main` has advanced and B has no such run, use the latest `main` push run and record which one.

## Not part of M5b

- Repairing staging, configuring secrets, provisioning hosts, manual deployments.
- Redeploying the live goprism.net host.
- Changing branch protection or required checks.
- Deleting the source branch, or creating tags (those need their own owner decision).
