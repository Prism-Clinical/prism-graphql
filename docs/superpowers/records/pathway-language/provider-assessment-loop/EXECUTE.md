# Reusable executor prompt

Use this protocol together with exactly one file in `prompts/`. The owner can request a slice by ID; no copied multi-page prompt is necessary.

1. Read `SPEC.md`, `TRACKER.md`, the slice prompt and its accepted prerequisite artifacts/reviews. Follow repository instructions. Inspect the current branch and worktree before editing. Work on a fresh branch from the latest `main` for each implementation slice (the experimental baseline was merged through PR #64; `docs/pathway-language-direction` holds only historical and merge-readiness records). Do not disturb unrelated work; use an isolated checkout if necessary. Do not assume the old baseline is current.
2. If asked for “next ready slice,” select the first ready slice in tracker order. A0 additionally requires accepted planning-package re-review recorded in reviews/PLAN.md. You may promote a queued slice only when every prerequisite is accepted or conditionally skipped with reviewed evidence and all required semantic decisions are settled. If a slice awaits review, use the review handoff rather than bypassing it. If only human decisions remain, report those exact decisions. Never infer approval from silence.
3. Claim one slice as `in-progress`. Record the base commit. Run only that slice. This protocol does not create another task, invoke subagents, or authorize recurring automation by itself.
4. Read source/code and settle routine implementation choices within accepted contracts. New truth, identity, precedence, authority or lifecycle semantics require an explicit decision. Record a short proposal and `awaiting-decision`; do not silently code the proposal. Continue independent work within the slice if useful.
5. Keep each requirement traceable to its PA case or existing contract. Add code only in code slices. Keep previous clinical questions, I7 and broader story statuses unchanged. Preserve the corpus.
6. Validate as specified. Do not fabricate human observations, clinical approval, test passes or independent expected values. Document skipped checks and any known semantic limitation.
7. Write `artifacts/<ID>.md` using `ARTIFACT-TEMPLATE.md`. Update the tracker to `in-review` (C3 may be `awaiting-human-review`). The artifact should report completed work and test evidence, not a self-awarded acceptance.
8. Inspect the diff and commit message. Commit only this slice and its tracker/artifact updates. Push the slice branch normally; one bounded slice per PR to `main`, with its contract-derived tests, kept separate from unrelated slices, and opened or merged only on the owner's instruction. Independent review stays separate from implementation. Never amend pushed work or force-push. If the remote advanced, integrate without overwriting work and rerun affected checks. Respect required tool permissions.
9. Report commit, artifact, observable outcome, decisions and exact verification. Stop. Do not start the next slice. The normal next handoff is independent review via `REVIEW.md`.

## Repair mode

If a slice is `changes-requested`, read its review, reproduce each actionable finding, make bounded fixes and update the artifact. Preserve prior review evidence. Push a new commit and return to `in-review`. If the finding requires changing an accepted semantic decision, use the decision gate first. Do not turn review into an unbounded feature expansion.
