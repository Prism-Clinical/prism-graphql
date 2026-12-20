# Execution protocol

Use this protocol together with exactly one prompt in [`prompts/`](prompts/). The prompt is the slice-specific instruction; this file is part of every prompt. The dispatch instruction can be as short as:

> Execute the next eligible Authoring and Testing slice under docs/superpowers/records/pathway-language/authoring-validation/EXECUTE.md.

## 1. Preflight

1. Read [SPEC.md](SPEC.md), [TRACKER.md](TRACKER.md), [DECISIONS.md](DECISIONS.md), [DEPENDENCIES.md](DEPENDENCIES.md), the slice prompt and every accepted prerequisite artifact and review it names. Read repository instructions (`CLAUDE.md`; there is no `AGENTS.md` in this repository at the baseline).
2. Run `python3 docs/superpowers/records/pathway-language/authoring-validation/check-pack.py` and `--next`. Do not start work if the checker fails or `--next` names a different action. Report that instead.
3. Inspect `git status`, the current branch and `git log -1`. Work in an isolated worktree, never in another agent's checkout. In particular, do not touch the Composition worktree or `feat/ppl-composition-workstream`.

## 2. Branch and baseline

- Planning and specification slices (kind `discovery` or `specification`) commit on `feat/ppl-authoring-validation-workstream` unless the owner names another branch.
- Implementation slices (kind `implementation`) start a fresh branch from the latest verified `origin/main`, named `feat/ppl-av-<slice-id-lowercase>` (for example `feat/ppl-av-b1a`). They first merge, by normal fast-forward or merge commit, the accepted pack state they depend on. Never rebase or force-push published work.
- Slices in another repository (C2b and later UI work in `prism-admin-dashboard`) branch from `origin/master` of that repository ([DEPENDENCIES.md § EXT-ADMIN](DEPENDENCIES.md#ext-admin)) and record both repositories' SHAs.
- Record the full 40-character base SHA in the claim entry and the artifact.
- If `origin/main` moved after an accepted prerequisite, rerun the prerequisite's stated regression command on the new base and report the result before continuing.

## 3. Claim

1. Only a slice in state `ready` (or `changes-requested` / `reopened`, in repair mode) can be claimed.
2. Change only that slice's tracker row to `in-progress` and append one history line: `- YYYY-MM-DD AV-<ID>: ready → in-progress — claimed on <branch> at <base SHA>`.
3. Commit (`docs: claim AV-<ID> …`) and push before any other work. Parallel slices may each be claimed by different agents when the tracker shows them `ready`, provided their file boundaries in [ROADMAP.md § Shared files](ROADMAP.md#shared-files-and-concurrency) do not overlap.

## 4. Execute

1. Do only the work in the prompt's *Required work*. Stay inside its *Authorized outputs*. Anything in *Exclusions* is out of scope even if it looks small.
2. Settle routine engineering choices within accepted contracts. New truth, identity, precedence, lifecycle, trust, author-facing syntax or product scope requires a decision: append a `proposed` entry to [DECISIONS.md](DECISIONS.md), set the slice to `awaiting-decision`, and stop the dependent part of the work. Never code a proposal as if approved. One narrow exception exists, written into the decision's gate: a slice whose decision gate is `accept` only (today AV-B1a under D-AV-02) may do engineering that does not settle the open question, and must state `Provisional on: <decision>` in its artifact; it cannot be accepted until the decision is approved, and work that depends on the answer (gate `start`, e.g. B1b, B1c) does not begin (`check-pack.py`: E-PROV, E-READY, E-ACCEPT).
3. For expectation-bearing work (examples, equivalence predictions, fault matrices, cases), commit the expectations **before** running the system that produces actual outcomes (`docs: AV-<ID> expectations before execution`). The artifact cites that commit. For author submissions the two-stage rule of [SPEC.md § 6.7–6.8](SPEC.md#67-prediction-commitment-stage-1) applies: the original baseline is locked before PPL authorship begins, binding before execution, and only baseline items count as original ([SPEC.md § 6.10](SPEC.md#610-prediction-eligibility-and-accuracy-accounting)).
4. Do not fabricate human observations, clinical approvals, test passes, timings or reviewer identities. A dry run by an agent is labelled as such and is never evidence of author usability.
5. Do not modify accepted artifacts of this or any other workstream. In particular do not modify `provider-assessment-loop/`, `merge-readiness/`, `corpus/`, `programs/`, `conformance/` or any Composition file. Do not mark PAL C3 completed, superseded or accepted.
6. Do not change CI workflows, production configuration or live pm2 processes unless the prompt explicitly authorizes it. No prompt in this pack authorizes a live deployment.

## 5. Evidence

Write `artifacts/AV-<ID>.md` using [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md) and the rules in [artifacts/README.md](artifacts/README.md). Every requirement and case the prompt names appears in the acceptance accounting with exact evidence, or with an explicit `not done` / `partial` and the reason. Record commands exactly as run, with tool versions and observed results.

For implementation slices include:

- the positive controls and negative controls the prompt lists, each with its observed result;
- each fault injection, showing the check failing on the fault and passing once reverted (a check that never failed has not been shown to work);
- the regression command for the whole package (`npm test --prefix libs/pathway-language`) with its pass/fail count.

## 6. Submit

1. Set the row to `in-review` (or `awaiting-human-review` for kind `human` while observations are missing) and append a history line.
2. Run the checker and `git diff --check`. Inspect the full diff: only authorized files may change.
3. Commit with a conventional prefix. The commit description carries the outcome report required by `CLAUDE.md`: outcome, checks run and results, findings, open decisions, tracker change and next handoff. Push normally. Do not amend pushed commits or force-push. Do not open or merge a PR unless the owner instructs it.
4. Report the commit, artifact path, observable outcome, decisions raised and exact verification. Stop. Do not start a successor slice or review your own work.

### 6.1 Scope comparisons and base resolution

Added by Repair 1 (F4). Every comparison names its base, and every git failure is a finding (`E-GIT`, exit 1). An unavailable inventory is never treated as empty.

| Comparison | Base | Mode |
|---|---|---|
| Planning scope: nothing outside the pack changed | Recorded baseline `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` ([README.md § Baseline](README.md#baseline)); `--base` may only restate it | `--planning` |
| Planning repair: nothing outside the pack and no review record changed | Claim base from the latest `changes-requested → in-progress` history line | `--planning` |
| Slice scope: protected paths unchanged; review records append-only | `--base <work base>` (the claim SHA), or the merge-base of HEAD with `--upstream` (default `origin/main`), which must contain the recorded baseline: a stale or unrelated upstream fails rather than silently selecting another base | default (full) |
| Historical protected-input comparison | An explicit `--base <SHA>` named in the artifact | default (full) |

Inventories include tracked changes (staged and unstaged), deletions, both sides of renames and untracked files, read NUL-separated so paths with spaces are exact. `--offline` runs structural checks only, prints that scope was not verified, cannot be combined with `--planning`, and never satisfies a scope gate.

## 7. Repair mode

For a slice in `changes-requested` or `reopened`:

1. Read the review (or the reopening reason). Reproduce each blocking finding before changing anything and record the reproduction.
2. Claim the repair (`changes-requested → in-progress` or `reopened → in-progress`), with a history line naming the review commit.
3. Fix only the findings. Add a dated `## Repair N` section to the existing artifact. Do not erase earlier text or evidence.
4. If a finding requires changing an approved decision, raise a decision instead of repairing silently.
5. Return to `in-review`.

### 7.1 Planning-package lifecycle

| | State of `AV-PLAN` | Slices | Validate with | `--next` |
|---|---|---|---|---|
| A | `in-review`, no review yet (initial submission) | all `queued` | `check-pack.py --planning` | REVIEW AV-PLAN |
| B | `changes-requested` | all `queued` | `check-pack.py` | REPAIR AV-PLAN |
| C | `in-progress` (repair claimed, claim base in the history line) | all `queued` | `check-pack.py` | WAIT |
| D | `in-review` after N review rounds (resubmission) | all `queued` | `check-pack.py --planning` (reports "resubmission after N round(s)") | REVIEW AV-PLAN |
| E | `accepted`, with A0 `ready` in the same commit | A0 `ready`, rest `queued` | `check-pack.py` | EXECUTE AV-A0 |
| F | `accepted`; slices executing | per tracker | `check-pack.py` | per tracker |
| G | `reopened` | descendants per TRACKER § Historical acceptance | `check-pack.py` | REPAIR AV-PLAN (plus corrective actions) |

`--planning` accepts A and D only. In D it also requires: every earlier `AV-PLAN` verdict is `changes-requested`; the review file's verdict sequence equals the tracker's review transitions; every changes-requested round was followed by a recorded repair claim with a 40-character claim base; no path outside the pack changed since the recorded baseline; no path outside the pack and no review record (other than the index) changed since the latest claim base; no slice left `queued`; no `D-AV-*` decision approved. The re-reviewer appends `## Re-review N` to `reviews/AV-PLAN.md` and its verdict is the latest `Verdict:` line.

## 8. Blocker escalation

- **Owner decision needed:** `awaiting-decision`, with the decision ID, the exact question, the options, a recommendation and the affected slices.
- **Human observation needed (kind `human`):** `awaiting-human-review`. Prepare materials, then stop.
- **Upstream contract changed** (a Composition artifact, an accepted contract in this pack or the engine baseline): stop. Record the change with old and new commit SHAs in the artifact and raise `awaiting-decision` naming the [DEPENDENCIES.md § Upstream revision handling](DEPENDENCIES.md#upstream-revision-handling) rule that applies.
- **Defect in an accepted prerequisite:** do not fix it inside this slice. Record a minimal reproduction and ask the reviewer to reopen the prerequisite.

## 9. When a prerequisite reopens

Added by Repair 1 (F3). Rules are in [TRACKER.md § Historical acceptance and current eligibility](TRACKER.md#historical-acceptance-and-current-eligibility); procedure:

1. **The reviewer or owner** reopening a slice lists its descendants by state in the history note and the review entry.
2. **Ready descendants:** the reviewer demotes them (`ready → queued`, reason recorded).
3. **Active descendants:** the reviewer suspends them (`→ suspended`). The executor commits work in progress to its branch with a `wip:` commit and stops; nothing is reverted or deleted. A descendant in review cannot be accepted while suspended.
4. **Repair** of the reopened slice follows § 7.
5. **After re-acceptance**, `--next` offers, top-down, RECHECK for accepted descendants and RESUME for suspended ones. The reviewer reaffirms (no-impact finding recorded), or reopens the descendant for its own repair. The executor resuming a suspended slice re-verifies its work against the re-accepted prerequisites and records the result in its artifact.
6. Successors become eligible again only when every prerequisite is effectively accepted. Nothing is reactivated silently.
