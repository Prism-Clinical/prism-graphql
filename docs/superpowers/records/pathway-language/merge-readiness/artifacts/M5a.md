# M5a: Final merge preflight for the experimental PPL baseline

Status: **in review**, not self-accepted. Read-only preflight, executed 2026-12-14. Nothing was merged, published, tagged, deployed or reconfigured. No implementation, test, fixture, corpus, program, retained result or earlier review was changed. EXPERIMENTAL, NONCLINICAL.

**Deliverables:**
- this report;
- the [draft PR description](M5a/pr-description.md) (not published);
- the [M5b merge checklist](M5a/merge-checklist.md);
- the [rollback plan](M5a/rollback.md).

> **Repaired after independent review (2026-12-14).** The [review](../reviews/M5a.md) at `a48a20b` requested changes (F1–F4). The [Repair section](#repair-2026-12-14-review-f1f4) is authoritative where it differs from the original text below. In particular, it supersedes these original statements:
> - the §4 classification "confirmed pre-existing and unrelated";
> - the §3 reading of the protection 404;
> - the §7 and §8 framing of M5a-F1;
> - the §9 tag sentence and the D-M1-1 gate wording;
> - the verdict table.
>
> The checklist, rollback plan and PR draft were revised in place. Their originals remain at `5420f7d`.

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

## Repair (2026-12-14): review F1–F4

This repair answers the [independent review](../reviews/M5a.md) at `a48a20b` (changes requested; reviewed `5420f7d`; verified baseline `9eb14ef`). It changes documentation and the M5b procedure only.
- **Added:** two procedure scripts, [`merge-gate.sh`](M5a/merge-gate.sh) and its harness [`merge-gate-check.py`](M5a/merge-gate-check.py).
- **Unchanged:** engine, application, workflow, settings, corpus and accepted M1–M4-F1 artifacts.
- **No package rerun was needed:** no file outside `merge-readiness/` changed since `9eb14ef` (`git diff --name-only 9eb14ef HEAD`). The engineering verification in §5 stands.

### Owner clarification: staging

The project owner stated (2026-12-14): *"Staging is not really being used. It is not deployed for production use, still in development."*

This is recorded as **context** for D-M1-4. It does **not** authorize the merge, a manual deployment or any infrastructure change. It also does **not** establish that the staging host is absent or disconnected.

### R-F1: merge-tree verification

**Reproduction** (real Git, `main` = `16a2ffd`):

| Head | `git merge-tree --write-tree 16a2ffd <head>` | Head tree | Original step 13 (expects `1326457…`) |
|---|---|---|---|
| `9eb14ef` (verified candidate) | `132645716a605472a520b6cc240706a458caa17e` | same | pass |
| `5420f7d` (M5a docs) | `c13b1456241875e063847b5d5ac9f37bf359dbb9` | same | **fail** |
| `a48a20b` (current head at repair start) | `390fa6205e97173183e788d5ff508abe380fa845` | same | **fail** |

For a valid merge of either documentation-updated head, all changed files passed the old step-4 directory filter. Step 13 would still fail, and rollback §2 would then call for a rollback. The filter also passed any executable file under `merge-readiness/`.

**Resolution:**

1. **Variables.**
   - B is the freshly fetched `main`.
   - H is the exact authorized head.
   - T is the expected merge tree, computed from B and H and recorded before merging.
   - M is the merge commit GitHub reports.
   - V (`9eb14ef`) is the last engineering-verified head.
2. **Gate.** A new script, [`merge-gate.sh`](M5a/merge-gate.sh), is read-only (it fetches, never writes refs remotely). Exit 0 continues, 2 pauses, 1 stops. Any command error stops.
   - **`pre`** requires full SHAs and checks:
     - repository identity (`origin` is `Prism-Clinical/prism-graphql`);
     - that the fetched `main` and branch equal B and H;
     - the ancestry of V, `16a2ffd` and seven historical commits.

     It then classifies **every path** that changed from V to H:
     - `.md` under `merge-readiness/` is DOC (continue);
     - any other file under `merge-readiness/` is SCRIPT (pause for verification);
     - anything else is OTHER (stop).

     Finally it requires `git merge-tree --write-tree B H` to succeed, prints T, and checks the B→T inventory (only additions, only PPL paths). An advanced `main` pauses for reassessment.
   - **`post`** checks that M is on `main`, that M's parents are exactly B then H, that M's tree is T, and that history is reachable from M. Later commits on `main` are reported, not judged.
3. **Checklist** ([rewritten](M5a/merge-checklist.md)):
   - Every `gh` command names `Prism-Clinical/prism-graphql` and PR #64.
   - The exact-head guard is kept: `--match-head-commit "$H"`, after re-checking that neither ref moved.
   - B is the baseline for the final inventory (step 21).
   - A moved head always returns to authorization. An old SHA never clears it.
4. **Authorization sequencing.** The final SHA-specific authorization is an owner **comment on PR #64** naming H and the method. It does not change the commit it names. Post-merge evidence is committed to the source branch, which triggers no workflow or deployment, and linked from the PR. Moving it to `main` later is a separate owner-approved PR.
5. **PR draft.** All counts are labelled as measured at `9eb14ef`. Commands to compute the final counts at H against B before publication were added.

**Drift classes, distinguished:**

| Change | Classification |
|---|---|
| Reviewed documentation | DOC: continue |
| Executable verification script under `merge-readiness/` | SCRIPT: pause. Clear only by matching the blob SHA in an accepted review, plus that script's own verification where it touches retained results |
| Implementation or any non-records path | OTHER: stop |
| PR head changed | Stop (`pre` and checklist steps 5 and 11) |
| `main` advanced before merge | Pause (`pre`); a stale B stops |
| Later commit on `main` after the merge | Informational. `post` judges M, not the tip of `main` |

### R-F2: deployment attribution and rollback

- **Attribution.** CD runs are now selected by `head_sha=M`, `event=push` and `branch=main` (checklist step 17), never as "the latest". The query was checked against real data: for `16a2ffd` it returns exactly run 36431549136.
- **Observation.** The run is watched to a terminal state, and its steps are listed. The outcome is classified as **A–J** in the [outcome table](M5a/merge-checklist.md#deployment-outcomes). For each outcome the table states what is known and unknown, the evidence to record, whether investigation is needed, whether the outcome is merge-induced, and whether it blocks closing M5b.
- **Historical claim corrected.** All 34 recorded runs failed. **Only the latest** (36431549136, `16a2ffd`) is confirmed to have failed at "Setup SSH", with "Deploy to VM" and "Health Check" skipped. The step details of older runs are no longer available, so §7's phrase "the latest at Setup SSH" must not be read as covering all 34.
- **Staging requirements (proportionate).**
  - *Inactive or unconfigured:* record the owner's development-status statement, observe the attributed run, and record whether any deployment occurred. No repair, secrets, VM, window or successful deployment is required.
  - *Configured and already accessible:* record the pre-merge revision and `docker compose -f docker-compose.yml -f docker-compose.prod.yml ps` from `/opt/prism`, and compare after any deployment.
  - Lack of access is recorded, not a blocker.
  - The live goprism.net check is read-only.
- **Rollback** ([rewritten](M5a/rollback.md)).
  - Removed the instruction to redeploy `16a2ffd` through `cd-deploy.yml`. That workflow runs `git fetch origin main` and `git reset --hard origin/main`, so it always deploys the current `main`.
  - Replaced it with read-only evidence, comparison against the pre-merge state, an isolated comparison only if separately authorized, and a reviewed revert PR.
  - The revert commands are executable, with quoted variables and no `<…>` placeholders. They compare against M's first parent and assert that later unrelated changes are preserved.
  - The plan lists what does **not** justify a rollback on its own. A rollback requires evidence and separate owner authorization.

### R-F3: corpus and merge-method gates

Checklist steps 2 and 3 now follow M1 Repair §R1 exactly:
- **A:** continue.
- **B:** continue only after the separately authorized removal slice is completed, its references are updated, it has been independently reviewed, and it is contained in H.
- **C:** stop. This merge-commit procedure does not apply; an owner-approved history plan must be implemented and verified first, accounting for remote history, PR refs, copies, derived material and citations.
- **D:** stop. No merge, tag or workaround; a plan alone does not clear D.
- **Methods:** any method other than an approved normal merge commit stops, pending a separately reviewed procedure.

**Reachability, corrected** (replaces §9's tag sentence):
- A merge commit makes its parents and all their ancestors reachable from `main`.
- A protected tag keeps its target and ancestors reachable **through the tag**, without making them ancestors of `main`.
- Deleting a file at the tip does not erase its history.
- A revert removes no historical commit.

No D-M1-1 or D-M1-2 approval is recorded or implied, and no corpus material was touched.

### R-F4: general CI and settings

**General CI, reclassified (replaces §4's conclusion):** *Confirmed pre-existing failure pattern. The current failure appears consistent with that pattern, but an identical root cause remains unverified without sufficient diagnostic evidence.*
- **Established:** the job failed on `main` at `16a2ffd`, before the PR; it fails at the same job and step on the PR; there are 0 successes in 306 runs; the PPL package is isolated at runtime.
- **Also true:** the PR **does** add files to the repository-root build context of careplan-service and pathway-service.
- **Logs:** they still need authentication (403), so they were not inspected.
- **Not required:** repairing it is not part of the PPL merge.

**CI gate** (`merge-gate.sh ci`, checklist step 8, Appendix 2):
- **PPL checks:** requires affirmative `completed/success` for all five PPL checks, including `PPL gate`, with every check run's `head_sha` equal to H. Missing, pending, skipped, cancelled or stale results stop.
- **General CI:** each job is compared with the `main` reference run for B.
  - The same job and same failed steps pause. The pause clears only with an authenticated log comparison showing the same error, or with an explicit owner acceptance recorded as such.
  - A new or changed failure stops.
  - Any other failing check stops.

**Settings** (checklist step 6, Appendix 1):
- **What is checked:** one GraphQL query covers repository identity, `viewerPermission`, `mergeCommitAllowed`, `deleteBranchOnMerge`, `mergeQueue(branch:"main")`, PR `mergeStateStatus`, `reviewDecision` and unresolved review threads. REST covers the effective rules and the protection summary.
- **Unknown values stop:** a missing field or a GraphQL error is unknown, and unknown stops.
- **404 is not "absent":** a 404 from the classic-protection endpoint counts as "absent" only for a caller with ADMIN permission. Otherwise the detail is recorded as unreadable, and GitHub's effective `mergeStateStatus` plus the exact-head merge guard govern.
- **Not yet run:** M5a still has no authenticated access, so the query has not been executed. This remains an explicit M5b gate.

### Validation

**Automated, real Git objects:** [`merge-gate-check.py`](M5a/merge-gate-check.py). It works on a disposable bare copy placed at `…/Prism-Clinical/prism-graphql.git`, with synthetic commits only there. CI cases use public API data for `9eb14ef`. Run with `TMPDIR` set to the session scratch directory, head `a48a20b`: **30/30 as expected.** Each case checks both the exit status and a specific message, so a crash cannot pass.

| ID | Case | Expected → observed |
|---|---|---|
| G1 | Original candidate `9eb14ef`, `main` unchanged | continue; T = `1326457…` |
| G2 | Reviewed documentation candidate `5420f7d` | continue (DOC drift); T = `c13b145…`, which the old static rule rejected |
| G3 | Current candidate | continue |
| G4 | `main` advanced with an unrelated change | pause; T recomputed |
| G5 | PR head moved after authorization | stop |
| G6 | Changed verifier `M4/regen.py` under `merge-readiness/` | pause (SCRIPT) |
| G7 | Unreviewed implementation change | stop |
| G8 | Script change, then implementation change | stop (not downgraded to pause) |
| G9 | `main` adds a conflicting PPL file | stop (merge-tree fails) |
| G10 | Stale B | stop |
| G11 | Abbreviated SHA | stop |
| G12 | Wrong repository identity | stop |
| P1 | Correct merge commit | continue |
| P2 | Later `main` commit after the correct merge | continue (reported) |
| P3 | Incorrect merge tree | stop |
| P4 | Squash (single parent) | stop |
| P5 | Swapped parents | stop |
| P6 | Merge of a different head | stop |
| P7 | M not on `main` | stop |
| R1 | Documented revert after a later unrelated `main` commit | succeeds; PPL files removed, later change kept |
| R2 | Revert conflicting with a later PPL edit | stops at the conflict |
| C1 | All PPL success; general CI fails at the same job and step as `main` | pause (log comparison required) |
| C2 | `PPL gate` missing | stop |
| C3 | `PPL package (Node 22)` failed | stop |
| C4 | PPL check pending | stop |
| C5 | Stale check run for another SHA | stop |
| C6 | New failure in the same general `build` job | stop |
| C7 | `lint` now fails | stop |
| C8 | `PPL gate` skipped | stop |
| C9 | All checks succeed | continue |

**Paper walkthrough** (checked against the revised checklist and rollback text):

| Case | Preconditions | Expected decision | Evidence | Result |
|---|---|---|---|---|
| Inactive development staging | No host access; owner's statement | Record the statement; observe the run | Step 9 note; step 17 query | continue |
| Existing "Setup SSH" failure | Attributed run fails at step 4; later steps skipped | Outcome C: "no staging deployment occurred" | Run ID, URL, step table | continue; not a rollback reason |
| Successful development deployment | Run succeeds | Outcome G: record the deployed revision if accessible | Run ID; `/opt/prism` revision | continue |
| Failure after remote changes begin | "Deploy to VM" fails | Outcome E: read-only investigation; staging repair out of scope | Step log; host state if accessible | continue once recorded; roll back only if traced to PR content |
| Unrelated newer CD run | A later `main` push has its own run | Ignored for attribution (filter is `head_sha=M`) | Both run IDs | continue |
| Later `main` commit during deployment | Host reset to a newer `main` | Outcome I: record which revision deployed | Run SHAs; host revision | continue |
| Genuine merge-induced regression | Failure at M absent at M's first parent, cause in merged paths | Rollback §3 → owner decides → revert PR (§4) | Comparison evidence | stop; owner |
| Pre-existing infrastructure problem | Same failure before the merge | Not a rollback reason | Pre-merge record; CD history | continue |
| D-M1-1 = A | Recorded | Continue | Tracker | continue |
| D-M1-1 = B | Removal slice not yet merged | Stop until the slice is completed, reviewed and in H | Slice review | stop, then continue |
| D-M1-1 = C | Recorded | This procedure does not apply | — | stop |
| D-M1-1 = D | Recorded, with or without a plan | No merge, tag or workaround | — | stop |
| Prohibited method | D-M1-2 = squash, rebase or tag | Separate reviewed procedure | — | stop |
| Missing merge authorization | No PR comment naming H | — | — | stop |
| Authorization for an outdated head | Comment names an older SHA | Re-authorize the current head | Comment vs `headRefOid` | stop |
| Inaccessible branch-protection detail | Not ADMIN | Record "unreadable"; rely on `mergeStateStatus` and the exact-head guard | Step 6 and 6a output | continue only if all other step-6 values are affirmative |

**Not tested** (outside scope): an actual GitHub merge, deployment or rollback; the GraphQL query (no authentication); log comparison (no authentication).

### Remaining decisions, gates and risks

- **Owner decisions:**
  - **D-M1-1** (scenario, including history): open.
  - **D-M1-2** (method): open. This procedure covers only a normal merge commit.
  - **D-M1-4:** open. **Revised recommendation:** accept that the merge may trigger `CD - Deploy to VM` against the development staging environment. Observe the attributed run and record its actual outcome (A–J). Report a failed deployment as failed. Neither a pre-existing staging failure nor the absence of staging access blocks the merge or justifies a rollback. No window, observer duty beyond recording, or staging repair is required.
  - **D-M1-3:** approved.
  - **The SHA-specific merge authorization:** a separate decision, made as a PR comment.
- **Repository and GitHub gates, verified at M5b with authentication:**
  - the settings query (merge commits allowed, permission, merge state, reviews, threads, merge queue, branch auto-delete);
  - effective rules;
  - classic protection, if ADMIN;
  - affirmative PPL checks at H;
  - general CI log comparison or an owner acceptance.
- **M5a-F1** (staging) is **resolved as an operational gate** by the owner's clarification and the outcome table. It is now a record-and-observe item, not a blocker.
- **M5a-F2** (unverified settings) remains an explicit M5b gate.
- **Unresolved risks:**
  - The general CI root cause is unverified.
  - The settings query has not been executed.
  - If staging is configured, a merge rebuilds and restarts every staging service. PPL adds no image content, but other pre-existing build issues may surface there.
- **Script review:** the two new scripts are executable files under `merge-readiness/`. At the final head, `merge-gate.sh pre` will therefore **pause** on them as SCRIPT drift (by design). Their clearance is M5a's acceptance naming their blob SHAs:
  - `merge-gate.sh` `4d2c71ab5d1993541629337b4a109ecc7a304e28`;
  - `merge-gate-check.py` `eec3c20f2534f4f04d4d5d885e94faf55d903767`.

### Revised verdict

| Dimension | Conclusion |
|---|---|
| Engineering readiness | **Ready** (unchanged; §5) |
| Repository and GitHub readiness | **Conditional:** authenticated step-6 and step-8 gates at M5b |
| Operational readiness | **Ready under the owner's development-stage clarification:** observe and record the CD outcome |
| Owner authorization | **Outstanding:** D-M1-1, D-M1-2, D-M1-4, and the SHA-specific merge authorization |
| **Overall** | **READY WITH EXPLICIT CONDITIONS.** No technical blocker. M5b remains **blocked** until M5a is independently accepted and the owner decisions and authorization are recorded |

## Repair 2 (2026-12-14): re-review R1–R2

This repair answers the [independent re-review](../reviews/M5a.md#independent-re-review--2026-12-14-repair-at-45fcc00) at `333e0b8` (changes requested on `45fcc00`).
- **What it covers:** R1 and R2 only. The F1–F4 repairs and the owner's development-staging clarification are unchanged.
- **Implementation commit:** **`5a8563a39c0993883ecaa401fbdcca426e7af63d`**. It changes `merge-gate.sh`, `merge-gate-check.py`, the checklist and one rollback table row.
- **Evidence:** recorded by this later documentation-only commit, which changes neither script.
- **Superseded:** the blob SHAs in the first Repair section (`4d2c71a…`, `eec3c20…`) and its "30/30" count, which was measured at `a48a20b`.

### Reproductions (before editing; disposable repositories only)

- **R1.** A bare copy of the repository was placed at `…/Prism-Clinical/prism-graphql.git`. In it:
  - B = `16a2ffd` and H = `45fcc00`;
  - `git merge-tree --write-tree` gives T = `586677c8187d5434a87598cbeafbba5e54896eb3`;
  - a two-parent merge M was created with `commit-tree T -p B -p H`, and its tree equals T;
  - `main` was set to M, then the source branch was deleted.

  The 45fcc00 gate's `post` printed `fatal: couldn't find remote ref refs/heads/docs/pathway-language-direction` and **exited 128**, before checking M.
- **R2.** `merge-gate-check.py <repo> 45fcc00 --offline` gave **20/21**. G3 expected exit 0, and the gate correctly returned 2 for the two new scripts.

### Root causes

1. `identity()` fetched `main` **and** the source branch in both phases.
2. The ERR trap was not inherited by shell functions, because `set -E` was missing. A failure inside a function therefore exited with git's own status (128) instead of the documented STOP.
3. G3 encoded a "documentation-only drift" assumption that the repair itself invalidated by adding two scripts.

### Changes

- **`merge-gate.sh`.**
  - **Fetches:**
    - `pre` fetches `main` and the source branch. A missing or unfetchable source branch stops with `STOP [unavailable]`.
    - `post` fetches **`main` only**. H is verified as M's second parent, with every other check unchanged: M reachable from the fetched `main`, parents exactly B then H, tree T, history reachable, later `main` commits reported.
  - **Error handling:** `set -Eeuo pipefail`, so any unexpected failure becomes `STOP [unavailable] … not evidence of an incorrect merge`, exit 1.
  - **Message tags:**
    - **`[unavailable]`:** fetch failures, missing objects, and M not reachable from `main`;
    - **`[incorrect merge]`:** wrong parents, wrong tree, unreachable history;
    - **untagged:** a failed pre-merge precondition.
  - **`ci`:** its exit status 2 is preserved under the trap.
- **`merge-gate-check.py`.**
  - **G3a** keeps the documentation-only CONTINUE control, pinned at `a48a20b`. G1 and G2 are unchanged.
  - **G3**, for the head under test, requires all of:
    - exit 2 and `RESULT pre: PAUSE`;
    - exactly the **fixed** SCRIPT list `A docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate-check.py` and `A docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate.sh`, written into the harness rather than read from the gate;
    - no other PAUSE, STOP or OTHER lines;
    - the exact `B=` and `H=` lines;
    - a `T=` and an inventory line equal to values the harness computes itself with `git merge-tree` and `git diff`.
  - **G13–G15** show this check rejects an extra script, an implementation change and a mismatched tree.
  - **New R1 cases:** G16, G17 and P8–P14. Several messages were tightened to the new tags.
  - **`--gate PATH`:** runs the same cases against another copy of the gate, for mutation checks.
  - **Requirement:** the head under test must contain both scripts (`45fcc00` or later).
- **Checklist.**
  - Any exit status other than 0 or 2 stops.
  - The two stop kinds and the per-phase fetch requirements are defined.
  - Step 15 sends only `[incorrect merge]` to the rollback plan. Anything else is fixed and re-run, **never rolled back**.
- **Rollback plan.** New row: "verification unavailable" is not evidence and is not a rollback reason.

### Regression matrix

| ID | Case | Expected | 45fcc00 gate | Repaired gate |
|---|---|---|---|---|
| G3 (current head) | Exactly the two SCRIPT pauses, independent T and inventory | pause, exact | — (old G3 expected continue: **fail**) | pass |
| G3a | Documentation-only head `a48a20b` | continue | pass | pass |
| G13 / G14 / G15 | Harness rejects an extra script, an implementation change, a wrong T | rejected | pass | pass |
| G16 | Source branch missing before merging | stop `[unavailable]` | **exit 128** | pass |
| G17 | `main` fetch fails (pre) | stop `[unavailable]` | **exit 128** | pass |
| P1 | Valid merge, source branch kept | continue | pass | pass |
| P8 | Valid merge, source branch deleted | continue | **exit 128** | pass |
| P9 | Deleted branch and a later unrelated `main` commit | continue | **exit 128** | pass |
| P10 | Source branch advanced after the merge | continue | pass | pass |
| P11 | Deleted branch, wrong tree | stop `[incorrect merge]` | **exit 128** | pass |
| P12 | Deleted branch, wrong parents | stop `[incorrect merge]` | **exit 128** | pass |
| P13 | Deleted branch, M absent from `main` | stop `[unavailable]` | **exit 128** | pass |
| P14 | `main` fetch fails (post) | stop `[unavailable]` | **exit 128** | pass |
| Earlier cases | G1, G2, G4–G12, P2–P7, R1, R2, C1–C9 | as in the first Repair | pass (P3, P5 and P7 fail only on the new message tags) | pass |

**Counts:**
- **New harness against the 45fcc00 gate** (`--gate`): 11 failures. That covers the 8 exit-128 cases above plus 3 tag-only message differences.
- **Mutation** (the repaired gate with the unconditional source-branch fetch restored): P8, P9, P11, P12 and P13 fail. The new deletion cases detect the defect.
- **Repaired harness and gate, at `45fcc00` and in the working tree before commit:** **43/43**, made up of 34 Git and rollback cases plus 9 online CI cases on public API data.
- **Against the committed implementation:** in a fresh GitHub clone checked out at `5a8563a`, using that clone's own harness on itself: **43/43**. G3 reported "exactly the two expected SCRIPT pauses".

### Real pre-merge gate at the implementation commit (read-only)

Run in a fresh GitHub clone, with the gate extracted from H:

| Item | Value |
|---|---|
| B (fetched `main`) | `16a2ffdc943d7c0566b4970ddba02b74435d77ba` |
| H (fetched branch, = PR head at the time) | `5a8563a39c0993883ecaa401fbdcca426e7af63d` |
| Result | exit 2, `RESULT pre: PAUSE`. Exactly two SCRIPT items (the two files below); 7 DOC drift lines; no OTHER, STOP or other PAUSE items |
| T | `ae17f720f485ee8960e360f4d5ee6c087b7db3ec`. Equal to an independent `git merge-tree --write-tree B H` and to H's own tree, because `main` has not moved |
| Inventory B..T | 513 paths, 513 files changed, +117,379 lines, all additions |

**Script blobs for independent review.** These are not cleared here; the reviewer decides.

```
git rev-parse "$H:docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate.sh"        -> ac924b1ebb1bf459cb96395df07bddd1aade8d8e
git rev-parse "$H:docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate-check.py"  -> b37f86a7e66e82b34e555307ca5146cbeeaa370e
```

This documentation commit changes neither blob. The final head will differ from `5a8563a` only by DOC drift, so its T differs. M5b computes T at its own H (checklist step 7).

**Hosted CI at `5a8563a`:** [PPL CI 49364318413](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49364318413) succeeded. All four PPL jobs and `PPL gate` passed. General CI was still running when observed.

### Remaining limitations

- `set -E` covers every unexpected command failure, but no harness case triggers an *unanticipated* one, since every anticipated one is handled explicitly. Its effect was shown by the reproduction: the old gate's unnormalized exit 128.
- The online CI cases depend on public API availability. They ran here.
- **Unchanged from the first Repair:** the authenticated settings query and the log comparison have not been run (no authentication); the general CI root cause is still unverified.
- **Owner decisions:** D-M1-1, D-M1-2 and D-M1-4 remain open, and the SHA-specific merge authorization is not given. D-M1-3 is approved.

**Verdict unchanged:** READY WITH EXPLICIT CONDITIONS. M5a is back in review; M5b stays blocked.

## Repair 3 (2026-12-14): R1 remainder — Git command failures

This repair answers the [re-review of `5a8563a`/`ecc7245`](../reviews/M5a.md#r1-remainder--git-command-errors-can-still-yield-an-incorrect-verdict).
- **Scope:** only `merge-gate.sh` and `merge-gate-check.py` change. The checklist and rollback plan need no wording change, because they already define `STOP [unavailable]` as "a command failed; re-run, never roll back".
- **Unchanged:** the Repair 2 behaviour (post-merge verification after source deletion, exact current-head pauses) and the 43 original cases.
- **Implementation commit:** **`66e534929cfc9dcd8d8904989b0aa4d0dac56160`**. The documentation commit that records this changes neither script.
- **Superseded:** the Repair 2 blob SHAs.

### Reproductions (before editing; disposable repository only)

**Setup.**
- A bare copy at `…/Prism-Clinical/prism-graphql.git`.
- The merge M = `commit-tree T -p 16a2ffd -p 4174394`, with T = `1b6f275…`, which is the merge tree of B and H.
- `main` was set to M and the source branch was deleted.
- The unmodified `5a8563a` gate (blob `ac924b1`) returned **`RESULT post: CONTINUE`, exit 0**.

A `git` wrapper first on `PATH` exited 128 for one exact argument sequence and delegated everything else to the real git. Its log showed that each fault fired exactly once, at the intended invocation.

| Fault | 5a8563a gate | Repaired gate |
|---|---|---|
| A. `merge-base --is-ancestor 469463066a89… M` → 128 | exit 1, `STOP [incorrect merge]: historical commit 4694630… is not reachable from M` | exit 1, `STOP [unavailable]: git merge-base --is-ancestor 4694630… M failed (exit 128); verification incomplete, not evidence of an incorrect merge` |
| B. `diff --shortstat B M` → 128 | exit 0. The output contained `inventory B..M: 513 paths; STOP [unavailable]: command failed at line 94; …` followed by **`RESULT post: CONTINUE`** | exit 1, `STOP [unavailable]: git diff --shortstat B M failed; …`. No CONTINUE |

### Root causes

1. **Ancestry status was collapsed.** `anc()` returned git's raw status, and every caller treated any nonzero status as "not an ancestor". `merge-base --is-ancestor` uses exit 1 for "no" and other statuses (128) for errors.
2. **Failures inside `$(…)` were hidden.** Git commands sat inside `echo "…$(git …)…"`. A failure there only ends the command-substitution subshell: the ERR trap ran inside the subshell and its message was captured into the echoed string. The outer `echo` then succeeded and execution continued.

### Changes

- **`anc()`:**
  - captures git's status with `|| r=$?` before any other command runs;
  - returns 0 (true) or 1 (false) to the caller, so the existing phase-specific meanings stay;
  - for any other status, stops with `STOP [unavailable]: git merge-base --is-ancestor X Y failed (exit N)`, exit 1.

  Every ancestry check in the gate uses `anc()`:
  - **pre:** V→H, `16a2ffd`→B, HISTORY→H;
  - **post:** M→`origin/main`, HISTORY and H→M.
- **Checked assignments.** Every git command substitution is now a checked assignment (`x=$(git …) || unavailable "<command> failed"`) followed by the output statement:
  - pre: `rev-parse` of both refs, the main-advanced `rev-list --count` and `diff --name-only`, the V..H drift list, the B..T inventory list and `--shortstat`;
  - post: `rev-list --count M..origin/main`, `rev-list --parents`, `rev-parse M^{tree}`, the `diff --name-only | wc -l` count (pipefail keeps git's status), and `--shortstat`.

  Successful output is unchanged. `merge-tree` already had an explicit stop.
- **Harness:**
  - a `git` wrapper (with a fault log) and the cases E0–E10;
  - each fault case asserts all of the following:
    - the fault fired exactly once;
    - exit 1;
    - `STOP [unavailable]` naming the failed git operation;
    - no `STOP [incorrect merge]`, no `RESULT pre/post: CONTINUE`, and no rollback wording in any STOP or RESULT line;
  - a shell syntax error (exit 2), a missing executable, a Python exception or an unrelated failure cannot satisfy these assertions together.

### Regression results

| ID | Case | Expected | 5a8563a gate | Repaired |
|---|---|---|---|---|
| E0 | post, wrapper on PATH, injection off | CONTINUE | pass | pass |
| E1 | post, historical ancestry → 128 | unavailable | **fail** (incorrect merge) | pass |
| E2 | post, historical ancestry genuinely negative (exit 1) | `STOP [incorrect merge]` | pass | pass |
| E3 | post, `diff --shortstat B M` → 128 | unavailable | **fail** (exit 0, CONTINUE) | pass |
| E4 | post, `diff --name-only B M` (file count) → 128 | unavailable | **fail** (exit 0) | pass |
| E5 | post, informational `rev-list --count` → 128 | unavailable | **fail** (exit 0) | pass |
| E6 | post, M→main ancestry → 128 | unavailable, naming the command | **fail** (generic message) | pass |
| E7 | pre, wrapper on PATH, injection off | PAUSE | pass | pass |
| E8 | pre, `diff --shortstat B T` → 128 | unavailable | **fail** (exit 2) | pass |
| E9 | pre, V..H ancestry → 128 | unavailable | **fail** (untagged stop) | pass |
| E10 | pre, V..H ancestry genuinely negative | untagged `STOP: V=… is not an ancestor of H` | pass | pass |

**Counts:**
- **Original and total:** the original 43 cases (34 offline Git and rollback, 9 online CI) all still pass. With the 11 new cases there are **54**.
- **Deliberate fault checks** (copies only; the repaired gate is untouched):
  - "every nonzero ancestry status = negative" makes E1, E6 and E9 fail;
  - "unchecked `--shortstat` inside `echo`" makes E3 fail.
- **Before commit:** the working tree on `4174394` gave 54/54 online, using the system CA bundle (`SSL_CERT_FILE=/etc/ssl/certs/ca-certificates.crt`; TLS verification stays on).
- **Committed implementation:** a fresh GitHub clone at `66e5349`, running its own harness, gave **54/54**. That includes:
  - G3, the exact two-script pause;
  - P8, a correct merge after source deletion continues;
  - P11 and P12, a wrong tree or wrong parents still stop as `[incorrect merge]`.

### Real pre-merge gate at the implementation commit (read-only)

| Item | Value |
|---|---|
| B (fetched `main`) | `16a2ffdc943d7c0566b4970ddba02b74435d77ba` |
| H (fetched branch) | `66e534929cfc9dcd8d8904989b0aa4d0dac56160` |
| Result | exit 2, `RESULT pre: PAUSE`. Exactly two SCRIPT items: `artifacts/M5a/merge-gate-check.py` and `artifacts/M5a/merge-gate.sh`. 7 DOC lines; no OTHER or STOP lines |
| T | `b65ad57bba9bcac9e04eb6192cf77b84e4a1f2df`, equal to an independent `git merge-tree --write-tree B H` |
| Inventory B..T | 513 paths, all additions, +117,578 lines |

**Script blobs for independent review** (not cleared here):

```
git rev-parse "$H:docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate.sh"        -> 38818e178a99b29f8c555c6596ec882f0ea72e7c
git rev-parse "$H:docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-gate-check.py"  -> 487266bd442c5ec0e91668b062da540baa3dffd5
```

The documentation-only head that records this has a different T. M5b computes T at its own authorized H.

**Hosted CI at `66e5349`:** [PPL CI 49368395576](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49368395576) succeeded. All four PPL jobs and `PPL gate` passed. General CI was still running when observed.

### Remaining limitations

- **What fault injection covers:** each listed invocation, one at a time. The `merge-tree` and fetch paths were already covered (G9, G16, G17, P14).
- **Pre-merge "main advanced" path:** its `rev-list --count` and `diff --name-only` assignments use the same checked form but have no dedicated fault case. That path runs only when B ≠ `16a2ffd`.
- **Unchanged from earlier repairs:**
  - the authenticated settings query and the general CI log comparison have not been run;
  - D-M1-1, D-M1-2 and D-M1-4 are open, and the SHA-specific merge authorization has not been given;
  - D-M1-3 is approved.

**Verdict unchanged:** READY WITH EXPLICIT CONDITIONS. M5a is in review; M5b is blocked.
