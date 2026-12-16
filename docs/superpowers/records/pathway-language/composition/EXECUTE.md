# Composition executor protocol

Use this protocol with exactly one slice prompt in [`prompts/`](prompts/). The owner instruction can be as short as:

> Execute the next eligible Composition slice under EXECUTE.md.

The prompt, the [specification](SPEC.md), the [tracker](TRACKER.md), the [case inventory](CASES.md) and the [decision register](DECISIONS.md) carry everything else. Do not ask the owner to paste a longer prompt.

## 1. Locate the next eligible slice

1. Fetch `origin`. Read [TRACKER.md](TRACKER.md) on the latest pushed state of the Composition branch (or `main`, once merged). Never rely on a status reported in chat.
2. If a slice is `changes-requested`, that slice is the next eligible work: use [repair mode](#9-repair-mode).
3. Otherwise take the first `ready` slice in tracker order. If none is `ready`:
   - a queued slice may be promoted to `ready` only when the planning review is `accepted`, **every** prerequisite in its *Requires* column is `accepted` (or `skipped` with a recorded independent review), and every gate listed under its prompt's **Start gates** has a linked decision in [DECISIONS.md](DECISIONS.md). Gates the slice itself **Raises** never block its promotion: `acceptance` gates are decided after the slice prepares the material, `partial` gates block only named dependent work, and `post-acceptance` gates follow acceptance ([SPEC §4.1](SPEC.md#41-gate-timing));
   - if a slice is `in-review`, report the review handoff instead of executing;
   - if only owner or human decisions remain, report those exact decisions (IDs from DECISIONS.md) and stop.
4. Never infer approval from silence, elapsed time or a successful run.
5. **K1b batches.** While K1b is subdivided ([D-K1b-1](DECISIONS.md#4-raised-decisions)), its tracker row is derived from batch K1b.8 and is **not** an active claim. Apply steps 2–3 to the slices before K1b first (so a K1a repair takes priority). Then take the next K1b step from [K1b/TRACKER.md](K1b/TRACKER.md) under [K1b/EXECUTE.md](K1b/EXECUTE.md). `K1b/check-batches.py --next` prints that step: exactly one action, which may be to wait for a reviewer or the owner. Only an `in-progress` batch row counts as an active claim (§2).

## 2. Handle existing or concurrent work

- One Composition slice is `in-progress` at a time. If, after fetching, the tracker shows **any** slice `in-progress` (including the other of K6/K7 when both were `ready`), do not claim another slice: report the active claim (slice, branch, claim date, latest commit) and stop. If your own claim push is rejected because the remote advanced, fetch, and if someone else's claim landed first, abandon yours without force-pushing.
- When K6 and K7 are both `ready`, the next eligible slice is K6 (tracker order). K7 may be claimed while K6 is `awaiting-decision`, `in-review` or `changes-requested` awaiting another party, but never while K6 is `in-progress`.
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
- Slices that compile or execute programs (K0 baseline, K4–K7) first run the two-part K0 baseline ([SPEC §8.5](SPEC.md#85-proportionate-verification-and-the-two-part-baseline)) on Node 24 and 22 — historical checks only in an isolated clean worktree at `6a7be52`, current-candidate checks on the working tree — and investigate every difference before relying on it.

## 6. Allowed and prohibited changes

Allowed: files under `docs/superpowers/records/pathway-language/composition/` that the slice prompt names; tracker and DECISIONS updates for this slice; and, for K0 only, the in-place status-text corrections and the single appended PAL TRACKER log entry listed in [prompts/K0.md](prompts/K0.md) step 2 (status words only; no normative sentence).

Prohibited in every slice (SPEC [§10](SPEC.md#10-scope-and-roadmap-governance)):

- any change under `libs/pathway-language/src/`, compiler or evaluator, runner implementation, conformance fixtures, `programs/`, the corpus, historical verification scripts or their pins, or accepted artifacts and reviews of earlier work packs (other than K0's listed status-text corrections);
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

What happens depends on the gate type ([SPEC §4.1](SPEC.md#41-gate-timing)):

- `acceptance` (OG-K0, OG-K2, or an OG-NEW typed `acceptance`): finish the slice's preparation, then set the slice `awaiting-decision`. The independent review may proceed; acceptance waits for the decision.
- `partial` (OG-K2S, OG-K3): add the `pending` row and continue the slice; mark the dependent cases or files as pending; the slice goes to `in-review` normally.
- `post-acceptance` (OG-K9): add the `pending` row; the slice goes to `in-review` normally.

For an `acceptance` gate, write a short proposal in the artifact (options, recommendation, affected cases, what is blocked and what can continue), add a `pending` row in [DECISIONS.md](DECISIONS.md) with a stable ID (`D-Kn-m`), set the tracker to `awaiting-decision` naming that ID, commit, push, report the exact question and stop. Continue only independent work inside the same slice, if any, before stopping.

### Resuming after an owner decision

The owner's decision is recorded verbatim (date, scope, what is and is not granted) in DECISIONS.md, by the owner or by an agent quoting the owner's message. Then set the tracker to `in-progress` with a dated entry linking it, rerun only work the decision affects, and continue the slice. A decision never retroactively approves earlier unreviewed work.

## 9. Repair mode

For a `changes-requested` slice: read its review, set it `in-progress` with a dated entry, reproduce each actionable finding before fixing it, make bounded fixes only, and add a dated `Repair` section to the artifact mapping each finding to its fix and verification (including that reverting the fix makes its check fail, where the finding concerns verification machinery). Preserve the review, the predictions and earlier evidence. If a finding would change an accepted decision, use §8 first. Return the slice to `in-review`.

## 10. Verification and artifact

1. Run the verification the prompt and SPEC §8 require. Record commands, Node versions, exact results and checks not run.
2. Write `artifacts/<ID>.md` from [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md); place supporting files under `artifacts/<ID>/`. Report completed work and evidence, never a self-awarded acceptance.
3. Account for every [CASES.md](CASES.md) row whose primary owner is this slice: `exercised`; `gap` (type and evidence, [SPEC §9.1](SPEC.md#91-coverage-gaps)); `deferred` (destination); or, for `conditional` rows only, `condition not met` (evidence). A mandatory row is never "not applicable".
4. Run `python3 docs/superpowers/records/pathway-language/composition/check-pack.py` and `git diff --check`.

### Skip requests (K5, K6, K7)

When a conditional slice's skip criteria hold, claim it as usual, write `artifacts/Kn.md` with the evidence that the criteria hold and a coverage gap for each of its mandatory cases, set it `in-review` with "skip requested" in the evidence column, commit, push and stop ([SPEC §9.2](SPEC.md#92-conditional-slices-and-skips)). Never set `skipped` yourself.

## 11. Commit, push and stop

- Inspect the diff. Commit only this slice's files, its tracker row and dated tracker entry, and its DECISIONS rows. Use conventional prefixes. The commit description carries the full outcome report (verdict requested, checks and results, findings, open decisions, tracker change, next handoff), per the repository CLAUDE.md.
- Push normally. If the remote advanced, integrate without overwriting work and rerun affected checks.
- Set the slice to `in-review` (or `awaiting-decision`). **Never mark your own work accepted.**
- Report: commit, artifact, outcome, decisions requested, verification. Stop. The next handoff is independent review under [REVIEW.md](REVIEW.md); do not start the successor.
