# Composition executor protocol

Use this protocol with exactly one slice prompt in [`prompts/`](prompts/). The owner instruction can be as short as:

> Execute the next eligible Composition slice under EXECUTE.md.

The prompt, the [specification](SPEC.md), the [tracker](TRACKER.md), the [case inventory](CASES.md) and the [decision register](DECISIONS.md) carry everything else. Do not ask the owner to paste a longer prompt.

## 1. Locate the next eligible slice

1. Fetch `origin`. Read [TRACKER.md](TRACKER.md) on the latest pushed state of the Composition branch (or `main`, once merged). Never rely on a status reported in chat.
2. If a slice is `changes-requested`, that slice is the next eligible work: use [repair mode](#9-repair-mode).
3. Otherwise take the first `ready` slice in tracker order. If none is `ready`:
   - a queued slice may be promoted to `ready` only when **every** prerequisite in its *Requires* column is `accepted` (or `skipped` with a recorded independent review), every owner gate named in its prompt has a linked decision in [DECISIONS.md](DECISIONS.md), and the planning review is `accepted`;
   - if a slice is `in-review`, report the review handoff instead of executing;
   - if only owner or human decisions remain, report those exact decisions (IDs from DECISIONS.md) and stop.
4. Never infer approval from silence, elapsed time or a successful run.

## 2. Handle existing or concurrent work

- If the tracker shows a slice `in-progress` with a claim newer than your fetch, do not claim another slice: report the conflict and stop. One Composition slice is in progress at a time.
- If an `in-progress` claim is abandoned (no commit on its branch for the claim, or the owner says so), record a dated tracker entry returning it to `ready` before claiming it; preserve the earlier claim text.
- Do not disturb other worktrees, branches or stashes. Use an isolated worktree created by the repository's `/new-feature` convention (or continue on the Composition branch when the tracker names it). Never switch branches in the main checkouts.

## 3. Claim exactly one slice

1. Verify a clean worktree and record the full base SHA (`git rev-parse HEAD`) and the date.
2. Change only that slice's tracker row to `in-progress` and append a dated claim entry naming the branch and base. Commit and push the claim **before** further work (`docs: claim Kn …`).
3. The claim does not authorize subagents, recurring automation or a second slice.

## 4. Required reading

Read, in this order: [SPEC.md](SPEC.md) (all of it for the first slice you execute; §§1, 4–7 and your slice section thereafter), the slice prompt, every artifact and review of its prerequisites, the [DECISIONS.md](DECISIONS.md) entries the prompt cites, and the [CASES.md](CASES.md) rows whose primary or supporting owner is your slice. Then read the sources and contracts the prompt lists. Inspect the actual implementation where the prompt makes a claim about current behavior; do not trust a summary over the code.

## 5. Baseline recording

Every slice records, in its artifact: the base SHA; whether `main` advanced since the previous accepted slice (and every changed path under `libs/pathway-language/`, `docs/superpowers/records/pathway-language/` and `docs/superpowers/specs/` if it did); and the checks run.

- Documentation-only slices (K0 decision text, K1, K2, K3, K8, K9) run the [planning checks](check-pack.py) and `git diff --check`. They do not rerun the package suite solely for Markdown changes.
- Slices that compile or execute programs (K0 baseline, K4–K7) first reproduce the K0 executable baseline on the Node versions named in [SPEC §8](SPEC.md#8-harness-and-evidence-quality), and investigate every difference before relying on it.

## 6. Allowed and prohibited changes

Allowed: files under `docs/superpowers/records/pathway-language/composition/` that the slice prompt names; tracker and DECISIONS updates for this slice; the append-only status entries K0 is explicitly authorized to make (see [prompts/K0.md](prompts/K0.md)).

Prohibited in every slice (SPEC [§10](SPEC.md#10-scope-and-roadmap-governance)):

- any change under `libs/pathway-language/src/`, compiler or evaluator, runner implementation, conformance fixtures, `programs/`, the corpus, or accepted artifacts and reviews of earlier work packs (other than K0's append-only status entries);
- contract amendments, new language semantics, diagnosis-specific branches, invented clinical requirements or silent completion of authoring holes;
- promotion of I7, F04, F05, F06, clinical or delivery status; any change to C3;
- PRs, merges, amend, force-push, rebases of pushed work, and forbidden commit trailers (see the repository CLAUDE.md).

If the slice cannot proceed without a prohibited change, that is a finding or a decision request (§8), never a workaround.

## 7. Prediction first

Where a prompt requires predictions (K3, K4 representation pins, K5 materialized expectations, K6, K7):

1. Commit predictions and their derivation **in a separate, pushed commit before** the experimental program, copy or scenario they predict is compiled (where the prompt says so) or evaluated. Static JSON inspection is allowed beforehand; evaluation is not.
2. Derive expected values from the source, the accepted contracts and earlier accepted artifacts, never from the library under test. Where an independent derivation is used for a digest or key, name the independent tool.
3. Never edit a committed prediction after the run. A wrong prediction is recorded as a pinned deviation (SPEC [§8.3](SPEC.md#83-deviation-records)) with the classification `incorrect trial prediction` or another approved classification.

## 8. Blockers, findings and decisions

Apply SPEC [§9](SPEC.md#9-limitations-blockers-findings-and-decisions):

- **Finding (continue):** an inexpressible source requirement, a compilation refusal, a runner limitation, a wrong prediction or an engine defect affecting some cases. Record it with an approved classification and continue with the independent supported cases.
- **Blocker (stop the slice):** the slice's acceptance criteria cannot be evaluated at all — a failed or stale build, a protected input that changed, an invalid prerequisite artifact, or a harness that cannot be made trustworthy. Record the blocker in the artifact, set the slice to `in-review` with a blocking-limitation verdict request, and stop. Do not fake partial success.
- **Owner decision (awaiting-decision):** continuing requires a new semantic, a clinical interpretation or experimental assumption not already authorized, selection of a care-plan section, a synthetic companion, a change to an accepted decision or contract, or a scope deviation.

### Entering awaiting-decision

Write a short proposal in the artifact (options, recommendation, affected cases, what is blocked and what can continue), add a `pending` row in [DECISIONS.md](DECISIONS.md) with a stable ID (`D-Kn-m`), set the tracker to `awaiting-decision` naming that ID, commit, push, report the exact question and stop. Continue only independent work inside the same slice, if any, before stopping.

### Resuming after an owner decision

The owner's decision is recorded verbatim (date, scope, what is and is not granted) in DECISIONS.md, by the owner or by an agent quoting the owner's message. Then set the tracker to `in-progress` with a dated entry linking it, rerun only work the decision affects, and continue the slice. A decision never retroactively approves earlier unreviewed work.

## 9. Repair mode

For a `changes-requested` slice: read its review, set it `in-progress` with a dated entry, reproduce each actionable finding before fixing it, make bounded fixes only, and add a dated `Repair` section to the artifact mapping each finding to its fix and verification (including that reverting the fix makes its check fail, where the finding concerns verification machinery). Preserve the review, the predictions and earlier evidence. If a finding would change an accepted decision, use §8 first. Return the slice to `in-review`.

## 10. Verification and artifact

1. Run the verification the prompt and SPEC §8 require. Record commands, Node versions, exact results and checks not run.
2. Write `artifacts/<ID>.md` from [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md); place supporting files under `artifacts/<ID>/`. Report completed work and evidence, never a self-awarded acceptance.
3. Account for every [CASES.md](CASES.md) row whose primary owner is this slice: exercised, partially exercised (with reason), deferred (with destination) or not applicable (with reviewed reason).
4. Run `python3 docs/superpowers/records/pathway-language/composition/check-pack.py` and `git diff --check`.

## 11. Commit, push and stop

- Inspect the diff. Commit only this slice's files, its tracker row and dated tracker entry, and its DECISIONS rows. Use conventional prefixes. The commit description carries the full outcome report (verdict requested, checks and results, findings, open decisions, tracker change, next handoff), per the repository CLAUDE.md.
- Push normally. If the remote advanced, integrate without overwriting work and rerun affected checks.
- Set the slice to `in-review` (or `awaiting-decision`). **Never mark your own work accepted.**
- Report: commit, artifact, outcome, decisions requested, verification. Stop. The next handoff is independent review under [REVIEW.md](REVIEW.md); do not start the successor.
