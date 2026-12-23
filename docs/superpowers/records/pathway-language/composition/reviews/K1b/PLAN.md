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

## 2026-12-20 — D-K1b-2 amendment, independent review of repair 3

Target f6bcdb4cc8e8517bfdaaffb74e65a622ea5287dc, claim base f2d19d4d635890815027f80573e2051ffb621864. Reviewed the 13-file amendment including the follow-up results, [planning record](../../artifacts/K1b/PLAN.md), batch procedures, tracker, aggregate and five prompts, checker and its synthetic lifecycle data. The owner explicitly approved option A in the conversation. The decision row captures that authority. The five ranges cover 1–1678 once. The one-file design, serial reviews, joint K1b.7e and aggregate acceptance, and K1b.8/K1c gates are appropriate. No earlier batch needs reopening.

### F1 — blocking — A reopened part cannot pass the required validation with later work present

README §§8.1.5, 8.1.7, EXECUTE §9 verification table, REVIEW §7.3, check-batches.py partial_cli and --digest. In lifecycle 24 the checker dispatches repair K1b.7b. The cumulative file already ends at 1428 with R340, R341, R610 and R611 after line 550. Even a correct local repair leaves these later records. The mandatory --partial K1b.7b expects coverage ending at 550 and explicitly rejects later records. This conflicts with preserving later work. Also --digest computes the raw region while preservation subtracts declared additions. A reopened earlier part with a later declared addition can be told to submit the wrong digest.

Define and implement the re-review path on the intact cumulative file. Distinguish the part under repair from the extent already extracted. Use consistent digest rules and specify the order for affected later references and stale digests so repair can reach review. Test an actual repair through submission and reacceptance with later content retained, a declared addition, unauthorized later edits, and affected dependent parts. Dispatch-only tests do not establish this.

### F2 — blocking — Cross-part relation matching rejects valid notes and accepts duplicates

README §8.1.4, check-batches.py hdp_checks around lines 780–804. In lifecycle 21 add a note to R230's depends-on R001 and recompute the submitting region digest. The checker claims the relation is missing because it compares the entire object with a two-field dictionary. The locked checker permits note (check-records.py:652). Separately copy XD-7b-01 to a second row XD-7b-02 with the same edge. Both lifecycle 21 and final state 26 pass despite the exactly-one rule.

Compare the directed triple for matching. Preserve the full relation in content integrity checks. Enforce unique ledger IDs, exactly one recorded row per cross-part edge and a real cross-part edge per recorded row. Carry forward the identity of a pending obligation, not just its ID. Replacing the lines, evidence and target description while retaining the ID also passed. Allow explicit, traceable resolution of a previously unknown target.

### F3 — blocking — Declaring an unrelated change bypasses earlier-part protection

README §8.1.3, check-batches.py hdp_checks around lines 755–779. In lifecycle 21 add repeated-assessment to HDP-R001 and declare it in the 7b earlier-part changes table against XD-7b-01. That row describes a depends-on edge FROM R230 TO R001. It implies no assessment pattern on R001. parts_checks returned no error because any recorded row authorizes stripping the declared value before digest comparison. The same bypass works in state 26.

Require the exact earlier origin, relation, target and declaring part to match the referenced obligation. Only permit a pattern justified by the specific added relation under r3. Reject unrelated additions, reverse endpoints and borrowed IDs. Keep a positive control for a legitimate later addition to an earlier record. Do not weaken the method lock.

### F4 — blocking — The cumulative file can use the wrong method or prefix

README §8.1.3 and K1b.7a prompt, check-batches.py parts_checks, hdp_checks and classify_partial. I used a temporary one-record structural control with the pinned source, 1–382 coverage, a line-30 citation and no clinical interpretation. The two validation functions returned no errors with the valid r3/HDP header, then also with k1-records/2 and PROTOCOL.md r2, and separately with XXX and XXX-R001. The locked checker intentionally supports both formats and accepts the document's own prefix. Region hashes omit those headers.

Pin schema, protocol, prefix and source identity to this batch in the batch validator for partial and complete submissions. Test header changes independently, including a consistent change of prefix in all IDs. Keep historical inputs and the accepted records checker unchanged.

### F5 — blocking — A valid forward citation has no successful final disposition

README §8.1.4, artifact template and check-batches.py XD_STATUS, hdp_checks and partial_cli. Start with an open forward-citation for a condition citing a later line. Once that line is analyzed and the citation verifies, open and defect fail the final gate. Recorded requires a literal forward-citation relation, which r3 does not define. Unsupported and reading-dependent misdescribe a confirmed citation.

Provide a successful citation-only disposition and evidence rule outside the records vocabulary. Check the original record, condition and lines against actual analyzed coverage. Exercise the whole open-to-verified lifecycle through final acceptance, plus a wrong line, removed condition and prematurely closed row. Never waive a final checker diagnostic.

### Checks and limits

- check-batches.py, --scope PLAN f2d19d4 HEAD and --next passed at submission (review PLAN). All 264 self-test controls and 27 lifecycle states passed. I used in_fixture and parts_checks on separate synthetic copies for the counterexamples above.
- check-pack.py and self-test passed. All ten corpus hashes, seven existing record files, 180 checker self-tests and 450 protected inputs passed. Repository whitespace (655 files) and git diff --check f2d19d4 passed.
- K1a semantic-controls, uti-recovery, logic_oracle and faults exited 0. Reproduced the historical compat.py discrepancy (7/10 using the archived checker). Neither the K1a artifacts nor records changed from the claim base. This is not a regression in this amendment. No runtime suite or clinical evaluation. No HDP extraction or part claim.
- The G99 limit is real. The projected count is uncertain. Keep the documented method-blocker procedure if needed. No permission to suppress groups, change r3 or split the file. The five approved boundaries and earlier acceptances stand.

**Verdict — changes-requested**

## 2026-12-20 — D-K1b-2 amendment, independent re-review of repair 4

Target 30611348e5778cbe7c8aa34fa78e62f11e2586c9, claim base 22ae205553ed647b70653a49fcae3d2e432ef050. Reviewed under K1b REVIEW §6 and README §8.1. The five approved ranges, serial gates and method lock stand. The claim-base reproductions used the original checker from 5e7fd6a. The executor disclosed that the initial repair draft preceded those reproductions.

F1 resolved for the reported repair path (intact later regions, one acceptance digest and affected-part revalidation). F2 resolved for note-bearing relations, duplicate rows and reused identities. F4 resolved at the validation gates (see O1 for the digest command). F5 resolved by citation-verified and full final validation. F3 now rejects the original unrelated analyst-pattern example, but the following two cases still block exact authorization.

### R1 — blocking — A required pattern on an earlier target cannot be declared

K1b README §8.1.3, check-batches.py:999–1001 and 1035–1045. The locked protocol (PROTOCOL.md:364,370–371,390,393–394) and check-records.py:1009–1016,1061–1068 derive three patterns from participation at either endpoint. The new authorization rule requires the changed record to be the origin even for a pattern.

Reproduction on the synthetic lifecycle 21 pack, partial_check for K1b.7b. The original passes. Replace R230 depends-on R001 with R230 alternative-to R001, update XD-7b-01's Relation and replace R230's dependent-decisions with alternative-recommendations. The accepted checker requires alternative-recommendations on R001 (E-PATTERN). Add it and declare C-7b-01 against XD-7b-01 on HDP-R001, field patterns. The accepted checker now has only the expected partial E-COVER, but batch validation rejects the declaration with changes: its relation does not belong on HDP-R001 and preserve: K1b.7a. Reproduced with conflicts-with / conflicting-recommendations and shares-evidence-with / shared-evidence too. Reversing alternative-to would contradict the required direction to the first alternative.

Keep relation writes origin-only. Permit the exact newly required pattern on an earlier target for these participation rules, with the other endpoint in the declaring part. Verify the earlier digest and full submission. Include both endpoints, a pattern already present, and negative controls for adding a source-only pattern to a target. No K1a change or routine reopening of a correct earlier extraction.

### R2 — blocking — A pattern can cite the wrong obligation on the same record

K1b README §8.1.3 and check-batches.py:1035–1055. The test removes all declared additions on a record together. It proves a need for a pattern somewhere in the batch but never proves the named relation produces it.

Reproduction on parts(2, "in-review") with prv and AGG_EX. Keep C-7c-01 (R001 depends-on R340 via XD-7a-01). Add R001 refines R341 as C-7c-03 via XD-7c-01, a separate recorded row anchored at R341, line 552. Change only the XD cell of C-7c-02 (dependent-decisions) to XD-7c-01. Both partial_check for K1b.7c and check(dst) returned zero errors. Only depends-on produces dependent-decisions.

Require the named obligation to derive the exact pattern on that endpoint. Keep the check that the pattern was absent before the additions. One way is to compare the pre-addition structure with that structure plus only the cited relation. Preserve the positive case of two relations producing the same pattern with one declaration. Test correct and borrowed IDs with mixed relation types, including the new target path.

### O1 — optional — Digest command reports an error with success status

In lifecycle 21 change only schema to k1-records/2. --partial K1b.7b exits 1 correctly. --digest K1b.7b prints ERROR: identity on stderr but prints a digest and exits 0 (digest_cli, line 3356). Return nonzero and withhold the authoritative value for the identity, updates or changes errors already printed. Keep --raw explicitly diagnostic. The independent validation gate already blocks submission.

### Verification and handoff

Reproduced U1 on a git archive of 5e7fd6a. At 3061134 the ordinary checker, PLAN scope (15 files), --next (review PLAN), --self-test under -I and -I -O (387 controls), --lifecycle (27 states), repair4/faults.py (22/22 detected and restored), check-pack.py and self-test in the full checkout, 450 protected inputs, git diff --check and repository whitespace (657 files) passed. Also checked all 27 dispatch states directly and ran the independent synthetic probes above. No clinical extraction or runtime testing. The G99 escalation and protection of later parts from submission onward remain as documented. No owner decision needed. Repair PLAN only, preserve prior acceptance history and keep all five parts queued.

**Verdict — changes-requested**

## 2026-12-21 — D-K1b-2 amendment, independent re-review of repair 5

Target 5854d61916d9bb886df5fbd0f13c6ff28c9088be. Claim base 137f8985cb1d3579c51a762826cac7a6c5734f89. The expectations committed at c39316e0 precede the implementation and remain unchanged. Reviewed the 17-file repair under REVIEW §6, including README §8.1, prompts, tracker, checker, fault controls and planning evidence.

### Prior findings resolved

- R1. On the three independent lifecycle 21 variants from the last review, omitting the target pattern still gives E-PATTERN. Declaring the correct one now passes partial and ordinary validation with the original 7a digest intact.
- R2. Replayed C-7c-02 against the refines edge instead of depends-on on R001. Both checks now reject the borrowed XD-7c-01 with the intended wrong-obligation diagnostic. Comparing with the original part and then the specific cited relation preserves legitimate redundant support.
- O1. On the r2-header probe, --digest K1b.7b exits 1, reports identity on stderr and leaves stdout empty. The earlier repair 4 resolutions stand.

### R3 — blocking — An absent reading forbids the relation itself

K1b/README.md:274 and artifacts/K1b/PLAN.md:1068 direct reopening to add a reading-dependent participation pattern. PROTOCOL.md §§9 and 16.4 (lines 438 and 546) forbid all stored relations to or from a record absent in any reading. The locked checker enforces both directions at check-records.py:927–935. I reran its r3 14a and 14b cases. Both produce E-REF even before deciding how to authorize a pattern.

Use the existing reading-dependent ledger disposition and describe the possible link in the ambiguity. No stored edge or participation pattern follows from that possible link. Reopen only for a real defect in earlier evidence, not automatically to add a forbidden relation. Keep the field allowlist and locked r3 unchanged.

### R4 — blocking — The table rules out a valid omission link

K1b/README.md:272 and artifacts/K1b/PLAN.md:979 say about is never cross-part. The historical prediction at repair5/EXPECTATIONS.md:22 says omissions are not records. PROTOCOL.md §§8.1 and 10 explicitly define omission records and their about links where a corresponding record exists. There is no part-boundary exception.

Independent structural control: in lifecycle 21 make R230 an unstated-clinical omission with unspecified modality, null cue, missing-source-information and the statement "The source does not state a synthetic detail." Replace its depends-on R001 with about R001 and set XD-7b-01 Relation to about. partial_check passes and the ordinary check passes after refreshing only 7b's digest. No participation pattern is due on R001. This tests mechanical eligibility only. The actual source must support each link.

Correct the guidance for supported cross-part omission links using the ordinary directed ledger rule. No derived pattern is due from about itself. Preserve the prediction file and record this as a corrected prediction in the planning artifact. In the same table distinguish later-to-earlier restates and refines from exception-to so no earlier-origin shortcut overrides §8.1 direction.

### Checks and next action

Python 3.10.5. Replayed the unrepaired script against an archive of 0e739d9. At the target, batch checks and PLAN scope passed, --next was review PLAN, and self-tests passed 443/443 under both -I and -I -O. Ran lifecycle_run in parallel by state with unchanged fixture checks and nested subprocesses. All 27 passed with 427 nested controls each. Repair 4 and 5 fault suites detected and restored 22/22 and 24/24 respectively. Pack checks and self-test, 10 corpus hashes, seven existing records files, 180/180 locked checker controls, 450 protected inputs, diff and repository whitespace passed. No clinical extraction, runtime suite or new compat run.

Both corrections concern planning guidance. Use the existing locked-checker evidence and synthetic examples. No new checker behavior, methodology amendment, owner decision or wider test framework required. Keep the approved ranges, six prior batch acceptances and all queues unchanged. Next action is repair PLAN.

**Verdict — changes-requested**

## 2026-12-21 — Independent re-review of PLAN repair 6

Target a16a07f84c48711e4ebc957c19d127c89c817cae, claim 82241adf, base cf22a3891aead648980e97b5449b9b29374ed204. Reviewed under K1b/REVIEW §6. Only the batch README, PLAN artifact and PLAN tracker history changed. The locked method, predictions, implementation, decision and completed batch evidence are intact.

### R3 resolved

README §§8.1.3–4 now prohibit stored edges in either direction when a reading makes an endpoint absent. The possible link has no derived participation pattern. In a disposable lifecycle 21 copy I gave R001 a qualifier reading with c1 and another with absence. With that ambiguity in the earlier baseline, describing R230's possible dependency in XD-7b-01 as reading-dependent passed partial and ordinary checks. Putting the edge back produced E-REF on the target. The locked controls also cover the reverse direction.

For an already accepted ambiguity I accept recording the later discovery in the ledger rationale, naming the reading and ambiguity. This preserves the accepted record. The ambiguity itself must already be accurate under PROTOCOL §§9 and 16.4. A missing or incorrect extraction still needs the defect and reopening procedure. Current-part ambiguities must describe the link where applicable.

### R4 resolved

Replayed the R230 omission about R001 with XD-7b-01 changed to about. Partial validation passed and ordinary validation passed after refreshing only the 7b digest. R001 needed no pattern. The omission supplies its own missing-source-information pattern. The corrected directions for about, exception-to, restates and refines match PROTOCOL §8.1. Repair 5's incorrect prediction remains available with a clear superseding explanation.

### Verification and disposition

Batch and three-file scope checks passed. Dispatch was review PLAN. Rebuilt all 27 lifecycle states and checked ordinary validation and exact dispatch in each. Ran the batch self-test once at the target, pack checks and self-test, 10 corpus hashes, seven record files, locked checker self-test (180/180), 450 protected inputs, diff and repository whitespace. All passed. For nested self-tests in every state I relied on the submitted run and the previous independent run of the unchanged checker. I did not rerun historical compatibility scripts (reported 7/10 and 16/17 against outdated inventory and UTI format), runtime or clinical tests.

No blocking findings. The five ranges cover 1–1678 once under D-K1b-2. Prompts, ID blocks, cumulative file, digest protection, partial validation and final reconciliation gates stand. No earlier acceptance is invalidated. Set K1b.7 subdivided and only K1b.7a ready. K1b.8 requires all parts and final source acceptance. K1c stays gated. No extraction performed.

**Verdict — accepted**

## Reopening · 2026-12-21 · Cross-part ledger capacity

[Independent K1b.7b blocker review](K1b.7b.md) at 050b2b1442b93ffd2379fb099aa2a9a7bbc8f93f confirms the two-digit ledger format cannot encode 154 proposed new recorded obligations. The checker rejects rows 100–197. Repair the planning format and its checks while preserving the accepted IDs, earlier digests and individual relations. No batch is active. K1b.7b is changes-requested, K1b.7a remains provisionally accepted, K1b.7 stays subdivided and later parts stay queued.

**Verdict — reopened** Reason: [K1b.7b F1](K1b.7b.md) demonstrates an ID capacity defect in README §8.1.4 and check-batches.py:967.

## 2026-12-22 — Independent re-review of PLAN repair 7

Target 8e713482905073ef8a3fecc508bce4510ac063f1, base d1893cf1724d554aa3b7fee631fe5fff3a849e3f. Claim cdd56658, expectations 9a526832 (X1–X9 preserved), candidate 0a856772. Reviewed the 13 paths under K1b/REVIEW §6 against D-K1b-3. Only the PLAN row and log changed in the batch tracker. Earlier PLAN findings remain resolved.

### K1b.7b F1 — planning defect resolved

The new XD suffix accepts exactly 01–09 and positive ASCII decimals from 10 upward. Full matching enforces the originating part without imposing contiguity or converting arbitrarily long suffixes to integers. Inventory, prompts, decision boundaries, method lock, record/group formats, blocks, source coverage, individual relationship checks, earlier-part obligations, aggregation and K1c gates remain unchanged.

Recomputed 161 distinct links less seven inherited recorded rows, then 154 + 22 + 4 + 17 = 197 new rows (228 cumulative). In a disposable copy I ran the same 197-row control against both checkers. Base had 98 malformed IDs plus two coverage errors. Target had only those same two coverage errors. The real partial check still stops at 382 instead of 550 as expected before extraction. No acceptance of K1b.7b is implied. K1b.7a's digest remains db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e.

### Capacity and optional clarification

Reproduced capacity.txt byte-for-byte. K1b.7b's draft uses 108 of 110 slots. X14 slightly overstates the risk. One insertion immediately before the last record fits exactly: issue R338 and move the former R337 to R339, retiring R337. In the consecutive-ID model, insertion before two or more surviving records overflows. The midpoint shortfall of 53 and early shortfall of 104 stand. The K1b.7a repair advanced the high-water mark by 91 but assigned 82 fresh IDs, with nine gaps. Use the high-water figure for capacity. These distinctions do not change the decision or the approved ledger repair.

D-K1b-4 remains pending and does not gate this re-acceptance. Recommend option C with its expanded ranges before resuming extraction. The high estimate needs 789 of 770 available record slots, and the middle group estimate reaches G127. These are projections. Preserve all accepted IDs, numeric ordering, retirement and crosswalk rules. Test R999/R1000 and G99/G100 across all consumers. The separate change-ID syntax remains unchanged. No methodology change or reallocation authorized here.

### Verification and disposition

Batch validation, dispatch, scope, 501 self-test controls, 28 fault runs with positive controls, scale through 3,714 rows, pack checks and self-test, corpus hashes, 180 locked checker controls, seven complete record files, 450 protected inputs and diff checks passed. Rebuilt all 27 lifecycle states independently and checked ordinary validation and exact dispatch in each. For nested self-tests per state I relied on the submitted lifecycle run. Historical compatibility scripts, runtime and clinical testing were not repeated.

No blocking findings. No accepted batch invalidated. Under §6 rule 11, K1b.7 remains subdivided, K1b.7a provisionally accepted and K1b.7b changes-requested, eligible for repair. No batch promoted, resumed or executed.

**Verdict — accepted**

## 2026-12-22 — Reopening for D-K1b-4 items 6–7

The [owner decision](../../DECISIONS.md#4-raised-decisions) authorizes a separate planning amendment after the [K1a identifier amendment](../K1a.md). The review of 9da91fe98da73ecb901a89aaf74c92d8f236af93 confirms the method can now represent R1000 and G100. The planning layer still assumes fixed widths and K1b.7b's prompt still specifies R230–R339. Repair 7's accepted XD ledger rule stands.

Amend only the remaining allocations and their consumers, including the earlier-part change IDs. Leave K1b.7a R001–R229 and its acceptance digest intact. Use K1b.7b R230–R599, 7c R600–R1399, 7d R1400–R2299, 7e R2300–R2599, with R2600 onward unallocated. Require canonical positive ASCII change IDs from C-7x-01 through C-7x-99, then C-7x-100 upward. Test boundary references and ordering, block ownership, change links, earlier-part protection, partial validation, consolidation and dispatch. Do not use the historical K1b.7a verifier's last-three-digit shortcut for widened files.

Under K1b README §6 rule 11 no batch is active or ready. K1b.7b remains changes-requested with the earlier blocker evidence intact. K1b.7a remains provisionally accepted, K1b.7 subdivided, and later parts and K1b.8 queued. No extraction or PLAN implementation in this review.

**Verdict — reopened** Reason: approved D-K1b-4 items 6–7 require new block allocations and compatible planning checks before K1b.7b resumes.

## 2026-12-22 — Independent re-review of PLAN repair 8

Reviewed b4a0f3228d133176f2907bd66464e220702bf389 against 0f014d475afd0361b4bf4afc96f6db0a3db0a249. Claim 0e7f4f08, frozen expectations 4aac8c3f unchanged. Candidate 2 ad2f9ae9 is the reviewed checker. The final commit adds evidence and moves PLAN to review. The 23 paths are in scope. The four allocations match D-K1b-4, the line ranges and earlier evidence are unchanged, and no batch was promoted. No objection to preserving the existing gap and group-continuity rules.

### F1 — blocking — Wrong prefix accepted on the upper endpoint

K1b/check-batches.py id_block (217) and parts_checks (723), repair8/EXPECTATIONS.md §C and N12. In a disposable checkout replace HDP-R230–HDP-R599 with HDP-R230–XYZ-R599 in both K1b/TRACKER.md and K1b/prompts/K1b.7b.md. Running python3 -I K1b/check-batches.py gives zero errors. The prompt alone catches a one-sided edit, and C01 catches deviation from today's table, but neither validates the stated grammar. The parser discards both prefixes and the parts check tests only the beginning of the range. Require both endpoints to use the inventory prefix and report a parts error. Test wrong left, wrong right and both wrong with matching prompt metadata, and keep both allowed separators and the R999/R1000 transition.

### F2 — blocking — PLAN can add evidence to an unfinished part

K1b/check-batches.py scope_errors (1287–1296), README §6.1 and D-K1b-4 item 6. Independently of F1, on a clean disposable copy of the submission replace just the final dash in the K1b.7b ledger row with 64 ASCII zeros and commit that one edit locally. From composition run:

    python3 -I K1b/check-batches.py --scope PLAN 0f014d47 HEAD
    python3 -I K1b/check-batches.py
    python3 -I K1b/check-batches.py --self-test 'C01 real'
    python3 -I K1b/check-batches.py --self-test 'C02 --digest'

All pass. K1b.7b is changes-requested so the queued/ready guard does not apply. The planning scope test looks only for an existing digest at the base. A PLAN allocation edit must preserve the digest cell even when previously empty. Reject the unauthorized change in --scope PLAN, both alone and combined with an allocation edit. Keep authorized extraction digest writes and the first creation of the subdivision table working. No false digest exists in the actual submission.

### Verification

Python 3.10.5. Batch check, real dispatch, PLAN scope, 679 controls, pack check and self-test, 450 protected files and diff checks passed. Compatibility matches the saved baseline except for the expected transition from active claim to review. The K1b.7a digest remains db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e. Disposable acceptance simulation passed 21/21 and selected repair K1b.7b. Independently rebuilt all 27 lifecycle states and verified ordinary checks, exact dispatch and the candidate 2 C01/C02 fixture branch in each. Stopped the longer nested rerun after five completed states. Full nested runs across all states are executor evidence.

Faults reproduced 40/40 on Python 3.12.11. Python 3.10.5 detected 38/40 because it lacks the integer conversion digit cap exercised by F11 in both modes. This is a runtime limitation of that fault probe. No methodology change or new owner decision required.

K1b.7a stays provisionally accepted. K1b.7b remains changes-requested until PLAN is accepted. Preserve the approved allocations, r3 lock, predictions, and all extraction evidence.

**Verdict — changes-requested**

## 2026-12-23 — Independent re-review of PLAN repair 9

Reviewed f44065c1c3bd7159d4b3c4d40d3fb45e17a44c58 against ae18b8efd1983c1bdf4395e0ac20156083ca5d32. Claim 6347cc9f, expectations a7856e7f unchanged, candidate 8bc1d9f3. The 16 files and the README clarification are within scope. No allocations, source boundaries, extraction evidence, method lock or batch states changed.

**F1 resolved.** In an independent disposable checkout the ordinary checker rejected the wrong upper prefix, wrong lower prefix and both wrong with matching prompt metadata. Each produced the intended parts error. The extra check on retired targets follows the same inventory rule.

**F2 resolved.** In temporary Git history I set the unfinished 7b region cell first to 64 zeros and separately to the accepted 7a digest. Both failed PLAN scope with the specific region-cell diagnostic. All five historical authorized scope cases passed, including initial ledger creation, the allocation amendment and legitimate extraction digest writes.

### F3 — blocking — A symlink in the checkout or temporary directory breaks Git scope verification

K1b/check-batches.py lines 34–35, 1329–1337 and 4112–4142. K1b REVIEW §6 item 8 requires the self-test to pass. Python 3.12.11 on macOS with the default TMPDIR under /var/folders gave 743/765. All 22 new Git-history cases returned scope exit 2. Git resolves /var to /private/var and reports a physical top level. The checker computes the relative path from a logical PACK, producing a path outside the checkout. Git ls-tree exits 128 before scope can judge the edit. A direct invocation through an alias also fails. Reproduce on the submitted checkout from composition:

    d=$(mktemp -d)
    mkdir "$d/physical"
    ln -s "$d/physical" "$d/alias"
    ln -s "$PWD" "$d/pack"
    TMPDIR="$d/alias" python3.12 -I K1b/check-batches.py --self-test 'repair9 G01'
    TMPDIR="$(cd "$d/physical" && pwd -P)" python3.12 -I K1b/check-batches.py --self-test 'repair9 G01'
    python3.12 -I "$d/pack/K1b/check-batches.py" --scope PLAN ae18b8ef f44065c1
    python3.12 -I K1b/check-batches.py --scope PLAN ae18b8ef f44065c1

Observed self-test fail/pass and direct scope exit 2/0. Both self-tests should pass by observing a real exit 1 digest violation. Both direct commands should report the same 16 files and zero errors. Resolve the pack and Git root consistently at the scope boundary. Cover aliased and physical paths for both permitted and forbidden edits. Keep the path protections and rejection assertions intact. No machine-specific path substitution or requirement to override TMPDIR.

**O1 optional.** Include the scope subprocess stderr when it exits unexpectedly. G01 currently says only that it received no errors, hiding the Git failure.

### Verification and disposition

Ordinary check, dispatch, scope via physical path, pack and pack self-test, 450 protected inputs and diff check passed. The 86 Repair 9 controls passed with TMPDIR=/private/tmp. Stopped the fault campaign after clean controls failed with the default alias, so I did not confirm 32/32. Independently rebuilt the 27 lifecycle states and checked validation and exact dispatch in each. Nested full self-tests and optimized runs are executor evidence. Compatibility matched apart from the expected dispatch change to review PLAN. Restart simulation passed 17/17, including the 7a digest and 7b repair path.

No new owner decision. Preserve the approved allocations and prior findings. No earlier batch invalidated. K1b.7a stays provisionally accepted and K1b.7b stays changes-requested. No extraction started.

**Verdict — changes-requested**
