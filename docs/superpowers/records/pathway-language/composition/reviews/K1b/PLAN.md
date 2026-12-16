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
