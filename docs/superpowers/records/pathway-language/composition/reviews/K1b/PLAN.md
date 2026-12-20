# K1b subdivision planning review — 2026-12-16

**Verdict — changes-requested** at `2df4b1108aea0e5d9a891e8c3638c8490d7add51`, base `7be2e3c162cedd8bdcfc2ccf465b84ac39b1c426`. Main remains `6a7be52`. No batch started. No owner decision required.

I reviewed the 22-file planning diff under [batch review §6](../../K1b/REVIEW.md#6-planning-package-review), including the parent routing, authorization, tracker, prompts, method lock, verification code and planning evidence. D-K1b-1 matches the supplied direction. The inventory covers seven extractions, the accepted GBS pilot and two excluded discussions. The parent criteria and K-012–014 remain in place. No accepted records changed.

## F1 — Blocking. Consolidation cannot pass the review file rules

[K1b/REVIEW.md](../../K1b/REVIEW.md) §§1 and 5 apply the extraction file list to K1b.8. Compare the required diff in [the consolidation prompt](../../K1b/prompts/K1b.8.md) with §1. Both required outputs, `artifacts/K1b.md` and `artifacts/K1/missing-information.md`, fall outside the allowed list. The generic rules would block a correct consolidation. The same issue applies to the multi-file planning repair if treated as an extraction.

Give planning, extraction and consolidation distinct allowed files and checks. Keep all eight records read-only in consolidation. Exercise the valid consolidation diff and a negative control that changes an accepted record.

## F2 — Blocking. An early blocker cannot be handed to review

[K1b/EXECUTE.md](../../K1b/EXECUTE.md) §7 and README §§6–7 require an in-review handoff when the method cannot represent a requirement. In a disposable copy accept PLAN and set K1b.1 in-review without a records file, as when blocked before completing a valid document. The checker (lines 188–192) rejects the state. Review §1 also requires successful execution of checks needing that file. Scenario T5 supplies a file and skips this handoff.

Specify a documented, verifiable blocked path with evidence, a review procedure and recovery. Test the transition from claim through a blocker with no completed records, K1a repair if needed, revalidation and resumed work. Ensure a blocked batch cannot be accepted or unlock its successor. Keep file requirements for completed batches. Cover a source or method hash failure without silently overriding the protection.

## F3 — Blocking. The serial prerequisite can be bypassed

[check-batches.py](../../K1b/check-batches.py) lines 149–193 and 368–392 check prerequisites only in selected states. In a disposable copy use accept_plan, leave K1b.1 queued, mark K1b.2 accepted with an accepted review link and a file at its inventory path, then mark K1b.3 ready. The real check returns zero errors and eligible reports K1b.3. Even K1b.2 alone in changes-requested passes while K1b.1 is still queued. The problem concerns ordering, independent of file contents.

Enforce the serial chain beyond direct ready/in-progress checks. Distinguish a never-accepted predecessor from a documented reopening so unaffected accepted work survives. In T5 two repairs are simultaneously reported eligible. Make dispatch select the earliest valid repair, consistent with README §6, and verify no later claim bypasses it. Include actual tracker fixtures for both illegal skips and legitimate reopenings.

## F4 — Blocking. The verifier self-test breaks on the first valid promotion

In a temporary copy of Composition and its sibling corpus, use the checker's own accept_plan and tracker_state helpers to accept PLAN with a review and promote K1b.1 to ready. The ordinary check passes. Running the copied checker with --self-test exits 1. Three pre-acceptance mutations now describe valid states. Two other mutations cannot find their text anchors. The positive post-acceptance control calls check, so it misses this failure.

After recording this review, both ordinary checks still pass, but the two missing-anchor self-test failures also reproduce on the actual changes-requested tracker.

Base destructive test mutations on a deterministic synthetic initial state independent of live tracker text and review history. Keep a separate positive check of the actual pack. Run the full self-test from initial, accepted/ready and later extraction states. Require each mutation to fail for its intended reason.

## Checks and handoff

On the submitted state the batch and parent checks and both self-tests passed, including the supplied mutation and transition cases. Corpus hash check, unchanged GBS validation, seven applicable record controls plus positive control, K1a self-test (89/89), protected inputs (450 clean) and diff checks passed. Additional state probes were confined to temporary copies. No source extraction, engine suite, clinical review or independent analyst agreement test was performed.

Repair the subdivision plan only. Preserve this review, the accepted K1a files and all source pins. Return PLAN for independent re-review with K1b.1 through K1b.8 still queued.

## Independent re-review — 2026-12-16

**Verdict — changes-requested** at `6f9b8cf5b71a0e8e40eac5667f39876be9e27b7c`. Review base `d179fe92`, claim `57048f4`, main unchanged at `6a7be52`. One recovery issue remains under F2. No owner decision or extraction is needed.

I checked the 18-file planning diff, including both routing documents, batch protocols, prompts, tracker, template, checker and plan evidence. The accepted K1a files, inventory assignments, corpus, K-012–014 ownership and parent criteria remain unchanged. D-K1b-1 still applies.

- **F1 resolved.** The three scopes are distinct. The consolidation scope allows both required outputs, protects the records and has separate review instructions. The actual PLAN scope check passed from the claim commit.
- **F2 partially resolved.** A first-batch blocker with evidence and no records passes and dispatches to blocker confirmation. The K1a priority and method-lock handling are appropriate. A subsequent repair of PLAN itself is still blocked, as detailed below.
- **F3 resolved for the reported bypass.** The earlier skipped-predecessor fixture now fails for both the accepted second batch and ready third batch. Dispatch picks the earliest repair. Keeping K1b.8 in changes-requested during an upstream repair preserves its history and keeps K1c gated.
- **F4 resolved.** In a disposable copy of the actual pack I appended a synthetic accepted verdict, accepted PLAN and promoted only K1b.1. The ordinary check and full self-test passed and --next returned claim K1b.1. The live tracker was untouched by this probe.

### F2 remaining — blocking. PLAN cannot return for review after a batch has started

[Batch review §5](../../K1b/REVIEW.md#blocked-submissions) directs a confirmed planning defect back to PLAN. [Batch execution §1](../../K1b/EXECUTE.md#1-find-the-batch) permits claiming a broken plan for repair but requires the repair to finish with zero errors. [Checker lines 229–232](../../K1b/check-batches.py#L229) unconditionally require all batches queued whenever PLAN is not accepted. The same contradiction affects a future authorized subdivision under README §8.

Reproduction in a disposable copy after the synthetic acceptance above:

1. Give K1b.1 a linked review ending in a blocker-confirmed verdict. Set K1b.1 to changes-requested for a planning defect, with its blocker-request token removed.
2. Preserve the acceptance in reviews/K1b/PLAN.md and append a changes-requested verdict. Move PLAN through changes-requested, in-progress and in-review. Run the ordinary checker and --next at each state.
3. Dispatch correctly names repair, continue and review PLAN in turn. All three ordinary checks exit 1 because K1b.1 is changes-requested while planning is not accepted. I also reproduced this with K1b.1 and K1b.2 already accepted and K1b.3 returned for repair. Resetting those rows would erase real progress.

Distinguish initial planning from a documented reopening of an accepted PLAN. Preserve prior batch history and allowed paused states, bar new claims and promotions during repair, and resume the correct pending work only after independent re-acceptance. Keep the initial all-queued gate. Add a filesystem-backed lifecycle control through re-acceptance, including a previously accepted extraction and a stopped batch, plus a negative case without prior PLAN acceptance. Verify the repair can actually submit with zero errors.

### Verification and handoff

Both pack checks and self-tests passed on the target. The 13 lifecycle cases passed, each with 102 self-test controls. GBS record controls, corpus hashes, K1a self-test (89/89), protected inputs (450 clean) and diff checks passed. I used the supplied mutation controls and additional disposable tracker probes. No runtime suite, clinical review or batch extraction was performed.

Repair only the PLAN recovery path and its evidence. Preserve both review rounds. Return PLAN to independent review with all actual batches queued.

## Second independent re-review — 2026-12-16

**Verdict — accepted** at `0653693d82f7919a648b0a0f6db5cd9413a7135e`. Repair base `29b5ca9`, claim `d066054`, main unchanged at `6a7be52`. All four findings are resolved. No owner decision is outstanding for this subdivision.

I reviewed the six-file diff against [the planning review criteria](../../K1b/REVIEW.md#6-planning-package-review), including rule 11, reviewer instructions, both trackers, checker and Repair 2 evidence. The case ownership, source assignments, accepted K1a method, pilot and K1c prerequisites are unchanged. F1, F3 and F4 remain resolved.

**F2 resolved.** I independently drove two disposable tracker histories through the repair sequence. In A the first extraction was stopped. In B two extractions were accepted and the third was stopped. In both, adding the tracker label without a reopening verdict failed. With a documented reopening after the latest acceptance, the ordinary check passed at changes-requested, in-progress and in-review. Dispatch chose repair PLAN, continue PLAN and review PLAN respectively. Re-acceptance returned to repair K1b.1 in A and repair K1b.3 in B. All files other than the synthetic tracker and PLAN review stayed byte-identical. Reusing the earlier reopening after re-acceptance failed in both cases.

The PLAN scope check passed for all six paths. All 17 lifecycle scenarios passed, including the 156 controls per state. Composition checks and self-test, the GBS controls, corpus hashes, K1a self-test (89/89), 450 protected inputs and diff checks passed. I used the supplied fault controls plus the independent probes above. These checks do not establish who authored a verdict or when it was entered. Reviewers must verify the commit history. No clinical review, engine runs or extraction performed.

A process repair needs no new owner gate. A future large-source split still requires its separate decision under README §8. K1b.1 is ready and unclaimed. K1b.2–K1b.8 and K1c stay queued.

## Independent reopening for D-K1b-2 — 2026-12-20

Target `5d8840bf021b1672f384278597419a57dc3e837f` (K1b.7 claim `4c6b8d3`, base `edd49b2`). Reopening step only, under [README §8](../../K1b/README.md#8-further-subdivision-of-a-large-source) and [§6 rule 11](../../K1b/README.md#6-transitions). No planning repair, no amendment content and no extraction review in this round.

Inspected: [DECISIONS D-K1b-2](../../DECISIONS.md#4-raised-decisions), the [K1b.7 artifact](../../artifacts/K1b/K1b.7.md) (§§2–4, 7), both trackers, README §§6 and 8, batch REVIEW §5, the latest accepted PLAN round above and sequence C in `check-batches.py`.

Preconditions verified at the target: tree clean, local equals origin and contains `5d8840b`; K1b.1–K1b.6 accepted with linked reviews whose last verdict is accepted; K1b.7 `awaiting-decision` (the stopped claim, rule 7), so no row is `in-progress`; K1b.8 and K1c queued; no HDP records file; `5d8840b` changed only DECISIONS.md, K1b/TRACKER.md and artifacts/K1b/K1b.7.md; source hash `43c31b56…807e` matches the inventory, with banner rules at 383, 551, 984 and 1429 as the artifact states. `check-batches.py` 0 errors (`--next` "wait: decision for K1b.7"), `check-pack.py` 0 errors.

Evidence: the owner approved D-K1b-2, option A (five parts, K1b.7a 1–382, K1b.7b 383–550, K1b.7c 551–983, K1b.7d 984–1428, K1b.7e 1429–1678), on 2026-12-20; the owner's words are recorded verbatim in the D-K1b-2 row. The approval covers the subdivision and associated planning work only. It approves no clinical interpretation, methodology change, extraction result or implementation change, and it requires this PLAN amendment to be independently reviewed before any part is claimed. K1b.8 stays gated on complete K1b.7 acceptance.

Effects in this commit (rule 11): PLAN `accepted → changes-requested` with `reopened` in its row; K1b.7 `awaiting-decision → changes-requested` with [`**Verdict — blocker confirmed**`](K1b.7.md) (the approved subdivision is the confirmed stop reason; its artifact stays as it is); K1b.1–K1b.6 stay accepted with their records, artifacts and verdicts; no row was `ready`; K1b.8, the parent row and K1c are unchanged. Every earlier PLAN round above is preserved.

The PLAN repair must make the amended inventory, prompts and checker data (part rows and their scope) and preserve everything the owner listed. Next: claim the PLAN repair (`--next` "repair PLAN").

**Verdict — reopened** Reason: owner-approved [D-K1b-2](../../DECISIONS.md#4-raised-decisions) (2026-12-20, option A) requires a README §8 PLAN amendment subdividing K1b.7 into K1b.7a–K1b.7e before any part is claimed.
