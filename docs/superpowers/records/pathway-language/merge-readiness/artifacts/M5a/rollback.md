# Rollback plan for the PR #64 merge (prepared in M5a; not executed)

**Nothing here authorizes a rollback.** The owner decides on any rollback. A rollback runs only as a normal reviewed revert PR. No force-push, history rewrite, `git reset --hard` on shared refs or bypass of protections is permitted.

## 1. What a rollback can and cannot change

- The PR **only adds files** (506 at the candidate) and modifies or deletes none. Reverting it removes those files from `main`'s working tree and restores `main`'s tree exactly to its pre-merge state.
- There are **no** database migrations, schema changes, environment variables, secrets or service code to undo.
- A revert **does not remove history.** The merge commit, all 220 branch commits and the ten corpus documents (in `4694630` onward) stay reachable from `main`. Removing material from history is a different operation: it needs D-M1-1 scenario C or D and its own owner-approved plan (M1 Repair §R1, objective 3). It cannot be achieved by a revert.

## 2. When to roll back, when to investigate first

| Situation | Action |
|---|---|
| `main`'s tree after the merge differs from the verified merge tree (checklist step 13), or an application or infrastructure path changed (step 20) | **Roll back**: the wrong content was merged |
| The merge used a method other than the approved one (for example a squash) | **Stop and return to the owner.** A revert is possible, but the owner decides how to restore the evidence trail. Do not force-push |
| PPL CI fails on `main` at the merge commit when it passed at `$HEAD` | **Investigate first.** Rerun once to exclude a runner flake. Then compare with `$HEAD`. A deterministic failure that exists only in the merge result is a merge-induced regression: roll back or fix forward, as the owner decides |
| `CI - Pull Request` fails at "Build all services" | **Expected (O2).** No rollback |
| `CD - Deploy to VM` fails at "Setup SSH" | **Expected** if staging is not configured (all 34 earlier runs). No rollback. Record "no deployment occurred" |
| CD passes "Setup SSH" and fails in "Deploy to VM" or "Health Check", or staging services are unhealthy after a deployment | **Investigate first** (§3). Roll back only if the cause is the merge |
| The live goprism.net host changes | **Not caused by the merge**: it is deployed manually. Investigate separately |

## 3. Pre-existing staging issue or merge-induced regression?

PPL adds no file to any Docker image and changes no compose file, Dockerfile, service source or configuration. Any staging failure therefore comes from the redeploy itself, or from state that already existed. Checks:
1. **Compare with the pre-merge record** (checklist step 9). A service that was already unhealthy, or a revision that was already behind, is pre-existing.
2. **Rebuild cause.** `cd-deploy.yml` does `git reset --hard origin/main` and rebuilds every service. A failure that would occur for any push to `main` (for example the missing `../prism-provider-front-end` build context that `docker-compose.yml` requires, or a base image change) is not caused by PPL. Test this by redeploying the pre-merge revision `16a2ffd` through the same workflow, with operations' approval. If it fails the same way, the issue is pre-existing.
3. **Content check.** `git diff --name-only 16a2ffd <merge>` lists only PPL paths. If a failing service's build context (`apps/<svc>`, `gateway`, `docker/…`) or its Dockerfile's `COPY` sources appear in that list, treat it as merge-related. M5a verified that none do.
4. Only a failure that tracks the merge commit and not `16a2ffd` is a merge-induced regression.

## 4. Procedure for the approved merge method (merge commit)

Owner: the owner authorizes; the merger executes; the observer verifies.

1. Record the reason, the merge SHA `M` and the evidence that justifies the rollback in the tracker.
2. Create a revert branch from current `main`, revert the merge commit against its first parent, and open a PR:
   ```bash
   git -C $R fetch origin
   git -C $R switch -c revert/ppl-baseline origin/main
   git -C $R revert -m 1 --no-edit <M>
   # The revert must delete exactly the files the merge added, and nothing else:
   diff <(git -C $R diff --name-only <M>^1 <M> | sort) <(git -C $R diff --name-only --diff-filter=D HEAD~1 HEAD | sort)
   git -C $R diff --name-only --diff-filter=AMR HEAD~1 HEAD   # expect no output
   git -C $R push origin revert/ppl-baseline
   gh pr create --base main --head revert/ppl-baseline --title "Revert experimental PPL baseline (PR #64)" --body "<reason and evidence>"
   ```
   If a later commit on `main` modified a PPL file, the revert conflicts. Resolve that only through review; do not force it.
3. Merge the revert PR through the normal process, with a merge commit. Do not use `--admin`.
4. After the revert lands on `main`:
   - `PPL CI` does not run on that push, because the revert deletes `.github/workflows/ppl-ci.yml`;
   - `CI - Pull Request` runs and is expected to fail as before (O2);
   - `CD - Deploy to VM` is triggered again. It behaves as in checklist step 16: probably a failure at "Setup SSH", or a redeploy of the reverted tree if staging is configured.
5. **Verify recovery:**
   - `git -C $R diff 16a2ffd origin/main` shows only changes made on `main` after the merge, apart from PPL;
   - if staging ran: revision equals the revert merge, and services are healthy as in the pre-merge record;
   - the live host is unchanged (checklist step 10).

**Re-merging later.** After a revert, merging the same branch again brings back nothing, because its commits are already ancestors of `main`. A later re-introduction must revert the revert commit (or use a new PR that does so), after a fresh review.

## 5. If another method was approved under D-M1-2

- **Squash:** `git revert <squash-commit>` (no `-m`), through a PR as above. The original branch commits are not on `main` either way. Any protected tag the owner approved keeps them reachable.
- **Rebase merge:** revert the range of rebased commits in one PR (`git revert --no-commit <first>^..<last>`, then commit). This is not recommended; D-M1-2 recommends a merge commit.
