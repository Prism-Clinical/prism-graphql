# Rollback plan for the PR #64 merge (M5a, repaired; not executed)

This revision replaces the plan at `5420f7d` and resolves [review](../../reviews/M5a.md) F2 ([M5a §Repair](../M5a.md#repair-2026-12-14-review-f1f4)).

**Nothing here authorizes a rollback.** A rollback needs **evidence** of an actual regression or an incorrect merge, **and** separate **owner authorization**. It is carried out only as a reviewed revert PR. No force-push, history rewrite, `reset --hard` on shared refs, bypass of protections or manual deployment is permitted.

## 1. What a revert can and cannot change

- The merge only **adds** PPL files to `main` (506 at `9eb14ef`; the final count is computed by checklist step 21). Reverting it against its **first parent** removes exactly those files and leaves every other change on `main`, including commits made after the merge.
- There are no database migrations, schemas, environment variables, secrets or service code to undo.
- **A revert removes nothing from history.** The merge commit, its second parent H and all their ancestors stay reachable from `main`, including `4694630` and the ten corpus documents. Excluding material from history is a D-M1-1 scenario C matter with its own owner-approved plan (M1 Repair §R1). A revert cannot do it.

## 2. Rollback, investigation or neither

**These do not by themselves justify a rollback:**
- the existing general CI failure ("Build all services"), when it matches the `main` pattern (checklist step 8);
- existing staging configuration problems, or a development staging environment that was already inactive;
- a CD run that failed before any remote command ran (outcomes A, C and D in the checklist's outcome table);
- a later, unrelated commit on `main`.

| Evidence | Action |
|---|---|
| The post-merge gate reports `STOP [incorrect merge]` (checklist step 15): M's parents are not B then H, M's tree is not T, or history is not reachable | **Incorrect merge.** Stop and report to the owner. A revert is the remedy if the owner authorizes it. If a different merge method was used, the owner also decides how to restore the evidence trail |
| The post-merge gate reports `STOP [unavailable]`, an untagged stop or an unexpected exit status (a fetch or command failed, or M is not yet visible on `main`) | **Verification unavailable, not evidence.** Fix the cause and re-run step 15. **No rollback** on this alone |
| The change inventory against B (step 21) shows a non-PPL path or a modification | **Incorrect merge.** As above |
| PPL CI fails at M but passed at H; or the package checks fail at M (step 20) | **Investigate first** (§3). Rerun once to exclude a runner fault. A deterministic failure present at M and absent at H is a merge-induced regression. The owner chooses a revert or a reviewed fix |
| CD outcome E or F (deployment began, or health failed) | **Investigate, read-only** (§3). Roll back only if the cause traces to the merge's content |
| Unexpected change on the live goprism.net host | **Not caused by the merge:** that host is deployed manually. Investigate separately |

## 3. Distinguishing a pre-existing problem from a merge-induced regression

**Do not** re-run `cd-deploy.yml` against an older commit to test this. The workflow runs `git fetch origin main` and `git reset --hard origin/main` on the host, whichever ref it was dispatched from. It always deploys the current `main`, so it could redeploy the suspect change.

Use read-only evidence instead:
1. **What changed.** `git -C "$R" diff --name-only "$M^1" "$M"` lists the merge's paths. A service is affected only if one of those paths is in its build context or `COPY` sources. Today none is: the two root-context services copy explicit non-PPL paths (M1 §2).
2. **Prior state.** Compare with the checklist step 9 record if one exists, and with the CD history (34 of 34 earlier runs failed; the latest at "Setup SSH").
3. **Host state, if access already exists.** Read only, from the deployment directory: `git -C /opt/prism rev-parse HEAD` and `docker compose -f docker-compose.yml -f docker-compose.prod.yml ps` (the same Compose files the workflow uses), plus the gateway health URL that the workflow's "Health Check" step queries.
4. **Isolated comparison, only if separately authorized.** In a disposable environment that is not the staging host, build or run the affected service at `"$M^1"` and at `"$M"`, and compare. A failure present at both is pre-existing.

A **merge-induced regression** is a failure that appears at M and not at its first parent, with a cause in the merge's changed paths.

## 4. Revert procedure (approved normal merge commit)

**Roles:** the owner authorizes; the merger executes; the observer watches CD as in checklist steps 17–18.

```bash
set -euo pipefail
REPO_SLUG=Prism-Clinical/prism-graphql
R="$HOME/rollback/prism-graphql"      # fresh clone
M=""                                  # the merge commit to revert, full SHA (checklist step 14)
[[ $M =~ ^[0-9a-f]{40}$ ]] || { echo "set M to the full merge SHA"; exit 1; }
git clone git@github.com:Prism-Clinical/prism-graphql.git "$R"
git -C "$R" fetch origin
P1=$(git -C "$R" rev-parse --verify "$M^1")      # main before the merge
P2=$(git -C "$R" rev-parse --verify "$M^2")      # the merged PR head
git -C "$R" merge-base --is-ancestor "$M" origin/main
git -C "$R" switch -c revert/ppl-baseline origin/main
git -C "$R" revert -m 1 --no-edit "$M"           # a conflict here stops the procedure; resolve only through review
# The revert deletes exactly the files the merge added relative to its first parent, and nothing else:
diff <(git -C "$R" diff --name-only "$P1" "$M" | sort) <(git -C "$R" diff --name-only --diff-filter=D HEAD~1 HEAD | sort)
test -z "$(git -C "$R" diff --name-only --diff-filter=AMRT HEAD~1 HEAD)"
# Later unrelated changes on main are preserved: the revert branch differs from main only in the merged paths.
comm -23 <(git -C "$R" diff --name-only origin/main HEAD | sort) <(git -C "$R" diff --name-only "$P1" "$M" | sort) | { ! grep .; }
git -C "$R" push origin revert/ppl-baseline
gh pr create --repo "$REPO_SLUG" --base main --head revert/ppl-baseline \
  --title "Revert experimental PPL baseline (PR #64)" --body-file "$HOME/rollback/reason.md"
```

`reason.md` states the evidence (§2–§3) and the owner's authorization.
- The revert PR is reviewed and merged with a merge commit. Never use `--admin`.
- `P2` is printed for the record; the revert does not touch its history.

**After the revert lands on `main`:**
- **PPL CI** does not run for that push, because the revert deletes `.github/workflows/ppl-ci.yml`.
- **General CI** runs, and is expected to fail as before.
- **`CD - Deploy to VM`** triggers again. Attribute its run to the revert commit's SHA and classify it with the same outcome table (checklist steps 17–18). It deploys `main` as it stands when it runs.

**Verify recovery:**
- `git -C "$R" diff "$P1" origin/main` shows only changes made on `main` after the merge (no PPL paths);
- PPL CI no longer runs;
- staging, only if a deployment ran and access exists, shows its revision and service health compared with the pre-merge record;
- the live host is unchanged (checklist step 10).

**Re-introducing the work later.** Merging the same branch again brings nothing back, because its commits are already ancestors of `main`. It needs a revert of the revert, in a new reviewed PR.

## 5. Other merge methods

The checklist covers only an approved normal merge commit. If the owner approves another method under D-M1-2, the rollback for that method belongs to its separately reviewed procedure.
