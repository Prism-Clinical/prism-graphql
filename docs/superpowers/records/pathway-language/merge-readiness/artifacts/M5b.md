# M5b — Merge and post-merge verification (closeout)

Status: **in-review**, awaiting independent closeout acceptance. Not self-accepted.
Recorded 2026-12-14 on `docs/pathway-language-direction` (branch head before this record: `0f5d3dd`). PR #64 itself was merged by the owner, not by this slice.

## 1. Executive summary

**Recommended verdict: MERGE SUCCESSFUL — EXPERIMENTAL BASELINE ESTABLISHED.**

| What | Outcome | Basis |
|---|---|---|
| Engineering integration | **Demonstrated.** The merge commit has exactly the authorized parents and tree, and its inventory matches the pre-merge gate exactly. The package passes in full at the merge commit | §4–§8 |
| Clinical validation | **Not demonstrated.** No clinical review, approval or finalization has taken place | Unchanged from M1–M5a |
| Production readiness | **Not demonstrated.** No application imports the package, and nothing was deployed | §7, §10 |
| Human usability validation | **Not demonstrated.** C3 remains awaiting-human-review | Provider-assessment-loop tracker |

There are two process deviations from the M5a checklist (§11). Neither affects the integrity of the merge.

## 2. Final owner decisions

All four were recorded in the [tracker](../TRACKER.md#owner-decisions-all-four-approved) at `0f5d3dd`. The owner's statement for the last three was: "Great, I approve all three recommendations."

| ID | Decision |
|---|---|
| D-M1-1 | Approved, **scenario A**: all ten corpus documents are retained in `main`'s working tree and reachable history, as experimental design inputs. Provenance, hashes and nonclinical status are unchanged |
| D-M1-2 | Approved: a **normal, history-preserving merge commit**; no squash, rebase, tag or manual branch deletion |
| D-M1-3 | Approved earlier (unchanged): the nine regenerable results and the historical verification evidence are retained |
| D-M1-4 | Approved: the automatic development-stage deployment workflow may run; its outcome is observed and recorded; no remediation |

## 3. Merge method and identity

- **Method:** GitHub merge commit (two parents). The commit message is GitHub's default: "Merge pull request #64 from Prism-Clinical/docs/pathway-language-direction".
- **Performed by:** the owner, directly. The GitHub API reports `merged_by: wjackson-prism`, `merged: true`, `state: closed`. This slice did not run `gh pr merge`; the GitHub CLI token on the executing host was invalid throughout M5b.

## 4. B, H, T and M

| Value | SHA | How verified in this slice |
|---|---|---|
| B (`main` before the merge) | `16a2ffdc943d7c0566b4970ddba02b74435d77ba` | M's first parent |
| H (authorized candidate, PR head) | `0f5d3dd4b08d7cd4417c8534d650a09c0009e623` | M's second parent; `origin/docs/pathway-language-direction` still equals H |
| T (expected merge tree) | `b3e51f54263d22cd4d1554beddf580f17786f96b` | Pre-merge gate and independent `git merge-tree --write-tree B H` (M5b phase 1). M's tree equals T |
| M (merge commit) | `bc087c2222a6054f06b8bd0a3c971a6d004c5774` | GitHub `merge_commit_sha`; equals `origin/main` |

**Accepted post-merge gate.** I ran `merge-gate.sh post` (extracted from H, blob `38818e178a99b29f8c555c6596ec882f0ea72e7c`, the accepted blob) in a fresh clone from GitHub:

```
repository: git@github.com:Prism-Clinical/prism-graphql.git (fetched: main)
later commits on main after M (informational, not checked against T): 0
inventory B..M: 513 paths;  513 files changed, 117733 insertions(+)
RESULT post: CONTINUE (M=bc087c2222a6054f06b8bd0a3c971a6d004c5774 parents B H, tree T, history reachable)
```

Exit 0. `main` has not advanced past M.

## 5. Merge timestamp

`merged_at` **2026-12-14T19:28:59Z** (GitHub API). The merge commit's committer date is 2026-12-14T14:28:58-05:00 (19:28:58Z), one second earlier, which is ordinary GitHub behavior.

## 6. Historical evidence preservation

Every historical verification commit is an ancestor of M (`git merge-base --is-ancestor`, checked in this slice):
- `4694630`, `07c8dee`, `a7c484a`, `0473d49`, `6a09698` and `80a3d91`;
- the verified candidate `9eb14ef`;
- the M5a heads `5420f7d`, `45fcc00`, `5a8563a`, `66e5349` and `c0b1152`.

The gate's own HISTORY list passed as well. The source branch has not been deleted, and no tag was created.

## 7. Final change inventory (B..M)

| Measure | Value |
|---|---|
| Commits brought in | 231 |
| Files | 513 **added**; 0 modified; 0 deleted |
| Lines | +117,733 / −0 |
| Paths | `libs/pathway-language/`, `docs/superpowers/`, `.github/workflows/ppl-ci.yml`, four `.github/scripts/ppl-*` helpers, and `.gitattributes` only. A filter for any other path returns nothing: no application, service, schema, migration, Docker, compose or root configuration file changed |

This equals the pre-merge inventory of B..T exactly.

## 8. Package verification at M

| Check | Result | Performed by |
|---|---|---|
| `npm ci`, typecheck, build | pass | **This slice** (clean worktree at exactly M, branch `feat/ppl-r8a-episode-scope`, Node 24.24.0 / npm 11.21.3); also reported by the independent reviewer |
| Package tests | **1,795/1,795 in 43/43 suites**, 0 pending or todo; the test inventory guard passes (43 test files on disk, all executed) | This slice; also reported by the independent reviewer |
| Conformance | 171 fixtures and 149 contract cases validate; the validator self-test passes | This slice; also reported by the reviewer |
| Canonicalization | Independent cross-check against `canonicalize@5.1.0` passes (24 RFC 8785 vectors), and the negative control is detected | This slice; also reported by the reviewer |
| Programs and sources | 2 programs, 16 examples, 10 corpus files unchanged | This slice; also reported by the reviewer |
| `R1/check.js` | pass | This slice; also reported by the reviewer |
| Whitespace; CI helper tests | pass; 49/49 | This slice only |

The independent reviewer's own report was conveyed to this slice by the owner; it is not a file in this repository. The rows marked "this slice" were reproduced independently, so they do not rely on it.

## 9. Hosted workflow outcomes (all three attributed to M, `push` to `main`)

| Workflow | Run | Conclusion | Detail |
|---|---|---|---|
| PPL CI | [49373080560](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49373080560) | **success** | All five checks succeeded: Node 22, Node 24, conformance/programs/whitespace, production dependency audit, `PPL gate` |
| CI - Pull Request | [49373080452](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49373080452) | failure | `lint`, `test` and `security` succeeded. `build` failed at "Build all services", after 1 second; later steps were skipped; `ci-complete` failed as a consequence |
| CD - Deploy to VM | [49373080426](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49373080426) | failure | See §10 |

**General CI comparison.** The failure has the same job and step as the pre-PR `main` run [36431549099](https://github.com/Prism-Clinical/prism-graphql/actions/runs/36431549099) at B, and as the PR run at H ([49370092245](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49370092245)). The step fails within 0–1 seconds in all three runs, before any image is built.
- `docker-compose.yml` is byte-identical at B and M.
- It defines `web-dashboard` with build context `../prism-provider-front-end`, a separate repository that a CI checkout does not contain.

This is a likely explanation, consistent with the timing. **It is not a log-verified identical cause:** job logs require authenticated access (anonymous requests return 403), and none was available.

## 10. Development-staging outcome

The CD run for M is [49373080426](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49373080426), job `deploy`:

| Step | Result |
|---|---|
| Set up job; checkout; Set environment variables | success |
| **Setup SSH** | **failure** |
| Deploy to VM | **skipped** |
| Health Check | **skipped** |
| Deployment Summary | success (summary only) |

**Classification:** automatic staging workflow failed before deployment. No staging deployment occurred. This is an existing development-stage infrastructure limitation: 35 recorded runs of this workflow, none successful. Under D-M1-4 nothing was repaired, no secret was changed and no manual deployment was started. The live goprism.net host is deployed manually and was not touched.

## 11. Process deviations (recorded as they happened)

1. **The owner merged the PR directly.** M5b phase 1 stopped at the authorization request, because the `gh` token on the executing host was invalid. No `gh pr merge --match-head-commit` was run by this slice.

   The result matches what that command would have enforced: the PR head was H when merged (M's second parent), `main` was still B (M's first parent), and the method was a merge commit.
2. **No SHA-specific authorization comment exists.** PR #64 has zero issue comments (GitHub API). The M5a checklist's step 1 required one. The owner's direct merge is the authorization actually given; this record does not invent a comment.
3. **The reviewed PR description was not published.** The live PR keeps the title "Docs/pathway language direction" and an empty description. The refreshed description prepared in phase 1 exists only outside the repository.
4. **The authenticated settings checks (checklist step 6) were never run.** The effective `main` ruleset (deletion, non-fast-forward, empty required deployments) and the classic protection summary were read anonymously before the merge. Merge permission is shown by the owner's successful merge.

None of these affects the merge's identity, tree, history or inventory, all of which were verified directly (§4–§7).

## 12. Remaining limitations

- **General CI:** the `build` root cause is not log-verified (§9). This is pre-existing and not introduced by the merge.
- **Staging:** it has never deployed successfully. This is out of scope under D-M1-4.
- **Repository-level:** the repository has no `.dockerignore`, so two root-context Docker builds carry about 6 MB more context. This is pre-existing, and no PPL file is copied into an image.
- **Language-level** (unchanged from the package README): the S1 EA-083/EA-092 limitation, deferred capabilities, and no clinical or human validation.

## 13. Rollback assessment

**No rollback is recommended.** The [rollback plan](M5a/rollback.md) §2 conditions are not met:
- the post-merge gate reports **no** incorrect merge;
- no regression appears: package tests and PPL CI pass at M;
- there is no production impact: no consumer, no deployment.

None of the general CI failure, the staging failure, a later unrelated `main` commit or an unavailable check is a rollback reason. No rollback was performed or requested.

## 14. Recommended closeout verdict

**MERGE SUCCESSFUL — EXPERIMENTAL BASELINE ESTABLISHED.** Engineering integration only (§1). No outstanding merge-related engineering work is identified. The process deviations in §11 are recorded for the reviewer, not repaired.

Next handoff: independent closeout review of M5b. Language development resumes on `feat/ppl-r8a-episode-scope`, branched from `main` at M. The R8a handoff lives there and is outside this record.
