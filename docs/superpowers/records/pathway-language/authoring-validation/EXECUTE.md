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
2. Settle routine engineering choices within accepted contracts. New truth, identity, precedence, lifecycle, trust, author-facing syntax or product scope requires a decision: append a `proposed` entry to [DECISIONS.md](DECISIONS.md), set the slice to `awaiting-decision`, and stop the dependent part of the work. Never code a proposal as if approved.
3. For expectation-bearing work (examples, equivalence predictions, fault matrices, cases), commit the expectations **before** running the system that produces actual outcomes (`docs: AV-<ID> expectations before execution`). The artifact cites that commit.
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

## 7. Repair mode

For a slice in `changes-requested` or `reopened`:

1. Read the review (or the reopening reason). Reproduce each blocking finding before changing anything and record the reproduction.
2. Claim the repair (`changes-requested → in-progress` or `reopened → in-progress`), with a history line naming the review commit.
3. Fix only the findings. Add a dated `## Repair N` section to the existing artifact. Do not erase earlier text or evidence.
4. If a finding requires changing an approved decision, raise a decision instead of repairing silently.
5. Return to `in-review`.

## 8. Blocker escalation

- **Owner decision needed:** `awaiting-decision`, with the decision ID, the exact question, the options, a recommendation and the affected slices.
- **Human observation needed (kind `human`):** `awaiting-human-review`. Prepare materials, then stop.
- **Upstream contract changed** (a Composition artifact, an accepted contract in this pack or the engine baseline): stop. Record the change with old and new commit SHAs in the artifact and raise `awaiting-decision` naming the [DEPENDENCIES.md § Upstream revision handling](DEPENDENCIES.md#upstream-revision-handling) rule that applies.
- **Defect in an accepted prerequisite:** do not fix it inside this slice. Record a minimal reproduction and ask the reviewer to reopen the prerequisite.
