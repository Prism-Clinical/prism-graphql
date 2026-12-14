# M5a: Final merge preflight for the experimental PPL baseline

Status: **in review**, not self-accepted. Read-only preflight, executed 2026-12-14. Nothing was merged, published, tagged, deployed or reconfigured. No implementation, test, fixture, corpus, program, retained result or earlier review was changed. EXPERIMENTAL, NONCLINICAL.

**Deliverables:**
- this report;
- the [draft PR description](M5a/pr-description.md) (not published);
- the [M5b merge checklist](M5a/merge-checklist.md);
- the [rollback plan](M5a/rollback.md).

## Verdict

**READY WITH EXPLICIT CONDITIONS.** M5b remains **blocked** until the owner decisions below are recorded.

| Dimension | Conclusion |
|---|---|
| **Engineering readiness** | **Ready.** The candidate is the accepted M4-F1 state plus documentation only. Fresh-clone checks pass. 9/9 retained results regenerate under M1 §R3. Hosted PPL CI and `PPL gate` are green at the exact candidate |
| **Repository and GitHub readiness** | **Ready with conditions.** The PR is open, not draft, mergeable and conflict-free, and the merge tree equals the candidate tree. Nothing required is failing. Allowed merge methods and the merger's permissions **could not be verified**: the `gh` token is invalid and the classic-protection endpoint needs authentication. Those must be checked, authenticated, immediately before the merge (checklist step 7) |
| **Operational readiness** | **Conditional (M5a-F1).** The expected "automatic staging rebuild and restart" is not supported by the evidence. `CD - Deploy to VM` failed in all 34 recorded runs, the latest at "Setup SSH". Operations must confirm the staging state before D-M1-4 can be decided on accurate facts |
| **Owner authorization** | **Outstanding:** D-M1-1 (including history), D-M1-2 and D-M1-4. D-M1-3 is approved |
| **Overall** | **READY WITH EXPLICIT CONDITIONS.** No technical blocker. M5b requires: (1) D-M1-1, D-M1-2 and D-M1-4 recorded by the owner; (2) operations' answer on staging (M5a-F1); (3) authenticated settings and permission checks; (4) no candidate or `main` drift, or drift re-verified |

## 1. Exact merge candidate

Fetched 2026-12-14. The remote branch had advanced from `c62348f` to `9eb14ef` (the owner's M4-F1 acceptance commit). The worktree was fast-forwarded to it.

| Item | Value |
|---|---|
| PR head (candidate) | `9eb14efca9c1bf6a20a581497c8fc67d2c591b16` |
| `origin/main` | `16a2ffdc943d7c0566b4970ddba02b74435d77ba`, unchanged since M1 |
| Merge base | `16a2ffd` |
| Ahead / behind | 220 / 0; no merge commits on the branch |
| PR | #64, `docs/pathway-language-direction` → `main`, **open**, **not draft**, `mergeable: true`, `mergeable_state: unstable` (caused by the failing non-required `build`/`ci-complete` checks), auto-merge off |
| Changes | **506 files, all added**: 0 modified, 0 deleted, 0 renamed, 0 binary. +116,038 / −0 lines; 6,064,824 bytes at the candidate |
| Latest PPL CI | [run 49342870053](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49342870053) at `9eb14ef`: **success**. Both package jobs (Node 22 and 24), conformance, production audit and `PPL gate` succeeded |

**By area** (files / added lines): implementation `src/` excluding tests 42 / 9,463; rest of package 75 / 24,384; conformance 177 / 29,084; provider-assessment work pack 136 / 30,461; programs 20 / 5,296; specs and contracts 12 / 7,125; corpus 12 / 5,741; merge-readiness 26 / 4,047; CI and `.gitattributes` 6 / 437.

**Comparison with earlier reference points.** All four reference points are ancestors of the candidate.

| From | Commits | Files changed | Outside `merge-readiness/` | Classification |
|---|---:|---:|---|---|
| `07c8dee` (M1 audited baseline) | 34 | 40 (+5,057/−11) | 14 files | **M2 (accepted):** `.gitattributes`, `ppl-ci.yml`, four `.github/scripts/ppl-*`, and `src/s6/base.ts`, which only lost a trailing blank line. **M3 (accepted), prose only:** conformance README, corpus README, evidence-query contract, package README and `try/README.md`; `package.json` `description` only (lockfile unchanged). **M4-F1 (accepted):** `R6/trial.js` |
| `6a09698` (M4 candidate) | 12 | 14 | `R6/trial.js` only (M4-F1) | Accepted verifier and guard repair; the rest is records |
| `80a3d91` (M4-F1 implementation) | 2 | 3 | none | Records only: M4-F1 artifact, review and tracker |
| `9eb14ef` (latest acceptance) | 0 | 0 | — | Is the candidate |

**No unreviewed engine, compiler, evaluator, dependency, clinical source, program, fixture or workflow change has entered the candidate.** The only `src/` change since the audited baseline is the whitespace line accepted in M2. Accepted M4 and M4-F1 results therefore remain applicable. M5a re-ran the checks anyway (§5).

## 2. Merge compatibility

- **`main` has not advanced** since `16a2ffd`, the merge base and M1's reference.
- `git merge-tree --write-tree origin/main 9eb14ef` exits 0 with tree `132645716a605472a520b6cc240706a458caa17e`, which is **identical to the candidate's own tree**. There are no conflicts and no unexpected content.
- Because `main` is unchanged, there is no new effect on production isolation, dependency resolution, CI, Docker or deployment, and no combined-tree rerun is needed. The accepted PPL baseline is intact in the merge tree, since it is the candidate tree.
- The branch was not updated, rebased or merged.

## 3. GitHub and repository settings

**Access.** `gh` reports the stored token invalid. The `GITHUB_PERSONAL_ACCESS_TOKEN` in the environment returns 401. The repository is public, so this section uses the anonymous REST API. Git transport over SSH works.

| Setting | Finding | Basis |
|---|---|---|
| PR open, targets `main` | Yes | **Verified** (`GET /pulls/64`) |
| Head SHA equals the candidate | `9eb14ef…` | **Verified** |
| Draft | No | **Verified** |
| Mergeability | `mergeable: true`, `unstable` | **Verified** |
| Approvals and reviews | 0 reviews, 0 requested reviewers, 0 review comments, 0 issue comments. The independent reviews are recorded in the repository, not as GitHub reviews | **Verified** |
| Unresolved conversations | None: there are no review threads | **Verified** (0 review comments) |
| Rulesets | One active ruleset, "Deletion Protection" (id 11919753) on `refs/heads/main`: `deletion`, `non_fast_forward`, `required_deployments` with an empty environment list. No bypass list is visible anonymously | **Verified** (`/rulesets`, `/rules/branches/main`) |
| Classic branch protection | `protected: true`; summary `enabled: false`, required status checks `off`, contexts `[]`. The full endpoint returns 401 | **Verified summary**; detail **not verified** |
| Required status checks / is `PPL gate` required | None required, so `PPL gate` is **not required** | **Verified** from the summary and ruleset (O3) |
| Required approvals | None in the ruleset or the summary | **Inferred**: the classic required-review detail needs authentication |
| Linear history required | Not in the ruleset | **Inferred**: classic detail not visible. The `non_fast_forward` rule forbids force-pushes, not merge commits |
| Merge queue | None (no `merge_queue` rule) | **Verified** from the ruleset |
| Allowed merge methods / merge commits | The last 15 first-parent commits on `main` (PRs #42–#63, latest 2026-09-28) are all two-parent "Merge pull request" commits | **Inferred** that merge commits are allowed. The `allow_*` fields are hidden anonymously: **not verified** |
| Source-branch auto-delete | The branches of merged PRs #55, #61 and #63 still exist on the remote | **Inferred** off. **Not verified** |
| Merging user's permission | The PR author's account merged PR #63 | **Inferred**. **Not verified** |

**Remaining gap:** an authenticated read of `allow_merge_commit`, `delete_branch_on_merge`, classic protection and the merger's `permissions` (checklist step 7). Settings were not changed.

## 4. General CI ("CI - Pull Request")

| | PR, at the candidate | `main`, at `16a2ffd` |
|---|---|---|
| Run | [49342870338](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49342870338) | [36431549099](https://github.com/Prism-Clinical/prism-graphql/actions/runs/36431549099) (push of `main` itself) |
| Failing job and step | `build`, step 4 "Build all services" (`docker compose -f docker-compose.yml build --parallel`); then `ci-complete` "Check results" | Same |
| Step duration | about 1 s, after a 10 s Buildx setup | about 1 s, after a 4 s Buildx setup |
| Other jobs | lint, test and security succeed (their root commands are `\|\| echo` wrapped; M1 F-05) | Same |
| Annotation | "Process completed with exit code 1" | Same |

**Log text was not accessible.** Job logs return 403 without authentication.

**Evidence beyond the step name:**
1. **The workflow has never succeeded.** The `ci-pr.yml` run history (306 runs) contains **0** successes.
2. **`main` itself fails** at `16a2ffd`, a commit that contains none of this PR's files.
3. **The step fails in about one second on both,** which is before any image could be built. That is consistent with compose rejecting its configuration or a build context. `docker-compose.yml` declares `web-dashboard` with `context: ../prism-provider-front-end`, a sibling repository that does not exist in a single-repository Actions checkout. This is the probable cause, but it is **unconfirmed** without the log.
4. **The PR changes none of the step's inputs:** not `docker-compose.yml`, any Dockerfile, any per-service build context, nor any file a Dockerfile copies. The two root-context services copy only explicit non-PPL paths (M1 §2, M4 §11).

**Classification: confirmed pre-existing and unrelated.** The exact error message is unverified (log access). It **does not block the merge** under the current rules, because no status check is required. It is not reported as passing. It was not fixed here.

## 5. Final engineering verification

**Fresh disposable clone** from GitHub at `9eb14ef`, full history (not shallow), no pre-existing `node_modules` or `dist`. **Node 24.24.0, npm 11.21.3, Python 3.12.3.** Node 22 was not repeated. The accepted Node 22.24.0 results at `80a3d91` (M4-F1 §Repair) apply, because nothing outside the records changed after that commit (§1).

| Check | Result |
|---|---|
| `npm ci` in `libs/pathway-language` | exit 0 |
| Typecheck; build | exit 0; exit 0 |
| Full test suite | **1,795/1,795 tests, 43/43 suites**; 0 failed, pending, todo or runtime errors. Same counts as M1–M4-F1: no additions, removals or skips |
| Test inventory guard | "1795/1795 passed … 43 test files on disk, all executed" |
| Conformance validation; self-test | "OK: 171 fixtures, 149 contract cases, 6 pairs, 3 history-resolution groups"; 28 PASS |
| Canonicalization cross-check | canonicalize 5.1.0, 24 vectors, 31 occurrences, 20 assertions OK; negative control detected (exit 3) |
| `programs/check.py` | "OK: 2 programs, 16 examples, 10 corpus files unchanged" |
| `R1/check.js` | OK (pins, structure, 18 reducer rows, 8 hole diagnostics, links) |
| PPL CI helper tests | 49/49 |
| PPL whitespace script | PASS |
| `git diff --check 16a2ffd HEAD` (with the `.gitattributes` corpus and C2 exceptions) | clean, exit 0 |
| **M4 verifier `regen.py`, fast (`dist`) mode** | **RESULT: PASS.** All six generators exit 0. **9/9 MATCH** (below). `C1/lower-level.txt` equals HEAD (`e7775b14…`) before and after |

| Retained file | Verdict | Permitted difference only |
|---|---|---|
| `C1/results.json`, `C2/results.json` | MATCH | `summary.runner` (dist mode) |
| `C1/results.md`, `C2/results.md`, `C3/facilitator/dry-run-output.txt` | MATCH, byte-identical | — |
| `R6/results.json`; `R6/results.md` | MATCH | `.node`; line 3 `Node v24.24.0;` |
| `R7/baseline.json`, `R7/repair-checks.json` | MATCH | `.node` |

Generator summaries: C1 120/120; C2 171/186 (15 explained, 0 unexplained); R6 52 calls, 8 mismatches (0 unexplained), 0 stale, 0 problems; R7 ×2 OK; C3 PASS.

**Working tree afterwards:** only the six regenerated files with the permitted differences above (6 lines changed). **`package-lock.json` unchanged.** The npm 11.6.2 lockfile metadata observation from the M4-F1 review was not reproduced with npm 11.21.3 (nor earlier with npm 10.9.9). It remains the reviewer's observation for npm 11.6.2 and was not acted on. Logs are in the session scratch directory and are not committed.

**Hosted at the candidate:** PPL CI and `PPL gate` succeeded (§1).

## 6. Production isolation (merge tree = candidate tree)

| Boundary | Finding |
|---|---|
| Application imports | `git grep` for `pathway-language` or `libs/` over `apps gateway shared tests k8s scripts docker`, Makefile, compose and root configs at the candidate: **no match** |
| Runtime production dependency | None added. Root `package.json` and lockfile are unchanged; PPL's own runtime dependency is `canonicalize@2.1.0`, and its production audit passes |
| Application behaviour | No service, resolver, schema or gateway file changed: all 506 files are additions under PPL paths, `.github` PPL files, `.gitattributes` and five specs |
| Migrations, schema | None |
| Environment variables, secrets | None. `ppl-ci.yml` uses `permissions: contents: read`, SHA-pinned actions and `persist-credentials: false` |
| Root TypeScript and Jest | Unchanged; they do not include `libs/` |
| Docker image content | Unchanged. No PPL file is copied into any image |
| Docker build context | The two root-context services (careplan-service, pathway-service) send the whole repository as context, because there is no `.dockerignore` (pre-existing, M1 F-04). They now also send about 6 MB of PPL files. Effect: transfer size only |
| Workflows triggered by the merge push | `CI - Pull Request` (expected to fail, §4); `PPL CI` (expected to pass); `CD - Deploy to VM` (§7) |
| Live goprism.net host | Manual pm2 deployment from `workspace/prism-graphql` at `16a2ffd`. Not touched by the merge. Baseline at 2026-12-14T18:05:54Z: 3 pm2 processes online, `/` 200, GraphQL `{__typename}` OK |

**Application changes: none. Operational effects:** three workflow runs on `main`, a CD attempt, and five extra PPL check runs on every future PR (O4).

## 7. The staging deployment expectation (M5a-F1)

`cd-deploy.yml` (unchanged by the PR) runs on every push to `main` in environment `staging`:
1. "Setup SSH" writes `secrets.SSH_PRIVATE_KEY` and runs `ssh-keyscan` against `secrets.DEPLOY_HOST`;
2. "Deploy to VM": over SSH, in `/opt/prism`, it runs `git reset --hard origin/main`, `docker compose … build --parallel`, `up -d --remove-orphans` and `docker image prune -f`;
3. "Health Check": gateway `/.well-known/apollo/server-health`.

**Observed history** (public API):
- **34 of 34 runs failed** (2026-03-10 to 2026-09-28), all on push.
- The latest, for `16a2ffd`, failed at **"Setup SSH"** ([run 36431549136](https://github.com/Prism-Clinical/prism-graphql/actions/runs/36431549136)).
- A sampled older run's job lasted 7 seconds. Step detail for older runs has expired.
- The `staging` environment exists, with no protection rules.
- Whether the secrets are set cannot be seen without authentication.
- `/opt/prism` does not exist on the live host.

**Implication.** Unless operations has configured staging since 2026-09-28, merging will produce a **failed CD run and no staging deployment**. The earlier expectation (M1 §7, M4 §14) that the merge "triggers a staging rebuild and restart" is therefore unconfirmed and probably false. Post-merge "staging health" cannot be verified unless staging exists and someone can observe it. If staging *has* been configured, the merge rebuilds and restarts every service there. PPL adds no image content, but compose builds that already fail in CI may also fail there, for example because of the sibling build context.

## 8. Findings

| ID | Severity | Finding | Blocks merge? |
|---|---|---|---|
| **M5a-F1** | **Medium (operational)** | Staging CD has never succeeded (34/34 failures; latest at "Setup SSH"). The D-M1-4 premise and the M4 §14 post-merge staging checks rest on a deployment that probably will not happen (§7) | **Blocks M5b until operations confirms the staging state and the owner decides D-M1-4 on that basis.** Not an engineering defect |
| **M5a-F2** | Low (verification gap) | GitHub merge settings, classic protection detail and merger permissions are unverified: `gh` token invalid; anonymous API (§3) | **Condition:** authenticated check in checklist step 7, immediately before merge. Not a blocker for the M5a verdict |
| O2 (M4) | Operational, pre-existing | `CI - Pull Request` fails at "Build all services" on `main` and the PR; never succeeded (§4) | No (not required) |
| O3 (M4) | Operational | No required status checks; `PPL gate` not required | No. The merger confirms it manually (checklist step 6). Requiring it is a separate owner/ops choice |
| O4 (M4) | Operational | PPL CI adds five check runs to every PR | No |
| M1 F-04 | Informational, pre-existing | No `.dockerignore`; root-context builds carry about 6 MB more | No |
| M5a-O1 | Informational | The live PR description is the original one; the refreshed draft is ready ([pr-description](M5a/pr-description.md)) | No. The owner publishes it |

No implementation defect, candidate drift, merge conflict or isolation breach was found.

## 9. Owner decision register

D-M1-3 was approved on 2026-12-14 and is not reopened: the nine regenerable results and the historical evidence are retained.

**D-M1-1 inventory, verified at the candidate.** `corpus/` holds 10 documents plus `manifest.json` and `README.md`. All ten were added in `4694630` (2026-09-30) and are byte-identical to that commit. All SHA-256 values match the manifest. Total 294,886 bytes. Only the README changed later (M3 prose).
- **Eight are "User-supplied pregnancy care document"** (GBS, gestational diabetes, hypertensive disorders, prior uterine surgery, hyperthyroidism, chronic hypertension, GERD, UTI).
- **Two are supplied design discussions** (temporal logic, time and acuity).
- **The manifest records for all ten:** "Supplied by the project owner for architecture review; committed at their request". Status: "Design inputs; not approved clinical guidance".
- **Not recorded:** authorship and licence. M5a infers neither.

| ID | Recommended option | Alternatives | Consequences | Owner authorization required | Blocks M5b? |
|---|---|---|---|---|---|
| **D-M1-1** | **A:** retain all ten in `main`'s working tree **and** in the history reachable from `main`, if the owner confirms authorization | **B:** some at the tip, all ten permitted in history. Needs a bounded pre-merge deletion slice. **C:** some not permitted in history. Pre-merge gate: an owner-approved plan, with no merge or tag before it. **D:** uncertain. No merge or tag | Under any merge commit, revert or tag, `4694630` and the ten documents stay reachable from `main` forever; tip deletion (B) changes only the working tree. They are already published on the branch and PR #64 refs. C and D invalidate most cited evidence if history is altered (M1 §R1) | Explicit statement of the chosen scenario, covering history, and of the authorization basis. Optionally a licence or ownership note for the corpus README | **Yes** |
| **D-M1-2** | **History-preserving merge commit** (`gh pr merge 64 --merge --match-head-commit <SHA>`), valid under D-M1-1 A or B | Squash plus a protected tag (history only through the tag; still retains the corpus). Plain squash or rebase (the branch-only evidence commits become unreachable from `main`; not recommended). Under C or D: none until a plan exists | A merge commit's second parent is the candidate, so all 220 branch commits stay ancestors of `main`. That includes every cited evidence commit (≥ 105 counted in M1, and later `a7c484a`, `0473d49`, `6a09698`, `80a3d91`). Merge commits appear to be allowed (§3, inferred). No tag or fallback is chosen here | Choice of method, consistent with D-M1-1 | **Yes** |
| **D-M1-4** | Accept the merge-triggered CD run in a **planned window, with a named observer**, after operations states whether staging exists and is configured (M5a-F1). If it is not configured, accept a failed CD run and record "no staging deployment occurred". If it is, verify staging health per checklist steps 9, 16 and 17 | Operations repairs or confirms staging first, then merge. Temporarily disable the CD trigger (a settings or workflow change outside this scope; separate authorization). Accept without any staging verification | Not configured: a red CD run on `main`, no service change anywhere. Configured: every staging service is rebuilt and restarted (no PPL content); unknown pre-existing build issues may surface. The live host is unaffected in all cases | Owner (or operations) decision, the window, the observer's name, and the staging-state statement | **Yes** |

**Recommended merge method:** a normal merge commit, conditional on D-M1-1 A or B.

**Recommended staging procedure:** checklist steps 9, 10, 16–18. Pre-merge record, then watch the CD run. If it fails at "Setup SSH", record no deployment. If it deploys, compare revision and health with the pre-merge record. The live host serves as an unchanged control.

## 10. Plans

- [M5b merge checklist](M5a/merge-checklist.md): 21 ordered steps with owners, commands, expected results and stop conditions; merge bound to the reviewed SHA with `--match-head-commit`.
- [Rollback plan](M5a/rollback.md): when to roll back or investigate, how to tell a pre-existing staging issue from a regression, the `git revert -m 1` procedure through a PR, CD behaviour after a revert, and the history and corpus effects.
- [Draft PR description](M5a/pr-description.md): refreshed counts, links pinned to the candidate SHA, and an explicit split of implemented, verified, deferred, clinical (not done) and C3 (pending).

## 11. Scope

- **Added:** this report and the three `M5a/` documents. **Updated:** `README.md` and `TRACKER.md` (M5 split into M5a and M5b).
- **Not changed:** implementation, tests, fixtures, corpus, programs, retained results, predictions, earlier artifacts and reviews, CI, dependencies, lockfile, C3, GitHub settings, the PR text, branches, tags, staging and the live host.
- **Not started:** M5b, R8a, R8b, R9 or C3.
