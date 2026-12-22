# K1a independent review — 2026-12-16

**Verdict — changes-requested** at `66b6a5dffe9179d0f598229c23d5a0339a724cec`. Base `19e76106a78f254d65c29ae24320df9961b39637`, tracker claim `88f4b424`, main unchanged at `6a7be52`. K1b stays queued. No owner decision is needed to document uncertainty.

## Evidence

I inspected the tracker and artifact index changes, [report](../artifacts/K1a.md), classification, [protocol](../artifacts/K1/PROTOCOL.md), [schema](../artifacts/K1/records.schema.md), [checker](../artifacts/K1/check-records.py) and [pilot](../artifacts/K1/records/GBS-Pregnancy-Care-Plan.json) against the K1a prompt, SPEC §6, cases K-010/011 and the [pinned source](../../corpus/GBS-Pregnancy-Care-Plan.docx.txt) (SHA-256 `b97d8adc4fbcd3ee1ec534feab44999328fa391eb7e9eacd63daf13e5950e93a`). No change outside Composition. K1a has no separate prediction commit requirement under EXECUTE §7.

- K-010 passes. Independently hashed all ten files and ran the classification check. Eight sources and two design discussions.
- K-011 needs repair. The checker accepts 96 requirements and 181 conditions. I independently checked all 296 requirement, condition and timing excerpts for normalized presence within their cited lines. Textual presence alone cannot establish the relationship between clauses.
- Self-test 43/43. Nine separate pilot mutations failed as expected for hash, range, excerpt, unknown pattern, missing provenance, excluded condition citation, missing derived pattern, duplicate ID and empty statement. Additional probes below.
- Pack check and self-test, 450 protected files and diff checks passed. No clinical adjudication, second-source extraction, independent full recoding or runtime suite. No agreement rate claimed.

## F1 — Blocking. Ambiguous logic is reported as settled

PROTOCOL §§6.4, 9, 11 and schema §3. GBS-R090 (pilot line 5932, source 251) identifies both/either as unresolved yet records `c1 and c2` with both prerequisites explicit. The report says no ambiguity was resolved. The schema requires a single logic expression here, while §9 forbids choosing a reading. GBS-R061 (source 89–90) also turns a list introduced by “include” into nine individually sufficient alternatives and adds “any” as explicit. That changes the multiple-indications count. GBS-R035 c4 (source 53) supplies “after the culture” for “later” without marking the added anchor.

Give analysts a consistent representation for unresolved structure and specify how derived counts treat it. Retain the source wording and distinguish interpretation from explicit text. Recheck all ambiguities and analogous list/anchor cases. Test a case where the possible readings yield different patterns. Do not settle these questions clinically.

## F2 — Blocking. A split loses the parent branch

PROTOCOL §§5.1–5.3, 11. Compare GBS-R070 and R071 (pilot line 4739) with source lines 117–120. Both come from the same “Otherwise” instruction. R070 represents that branch with an interpretation condition. R071 has only time and allergy in its logic. Its group and refinement link do not encode the missing guard. With a positive history item, R070's branch is closed but R071's recorded conditions can all hold.

Define how shared guards propagate when splitting one instruction, preserve the branch on both parts and document any unresolved scope of the trailing qualifier. Check other splits against the same rule. Verify by contrasting the two history states while keeping the other conditions fixed.

## F3 — Blocking. Citation scaffolding inflates condition counts

PROTOCOL §§4, 5.3, 6.1, 7.2. GBS-R088 c2 and R089 c1 (pilot lines 5773 and 5838, source 248–250) treat “contraindications heading” as an indication. R088's note explicitly says the heading supplies the modality cue. A heading used only to establish the modality is not a patient or contextual trigger. R088 consequently gains a conjunction solely to cite the cue.

Allow separate cue evidence or another verifiable citation without adding a logical condition. Preserve inherited conditions where a heading actually supplies a criterion. Recheck all cue-only conditions and compare counts before and after. Add contrasting examples for a cue-only heading and a true inherited restriction.

## F4 — Blocking. Invalid records pass or bypass structured diagnostics

Schema §§3, 7 and checker lines 315–320, 384–420, 496–580. From a fresh pilot copy per probe, change only requirements[0] and pass the copy to check-records.py.

- Add `"other": null` with no other pattern. Exit 0. The schema allows this member only with that pattern and requires a list.
- Set section.line to JSON true and section.heading to the actual first line stripped of its BOM. Exit 0. A boolean must not stand for a line number.
- Set patterns to `[[]]`, conditions to `1`, or relations to `[{"type":"depends-on","target":[]}]`. Each exits 1 via TypeError without the promised diagnostic and RESULT line.

Validate types before lookups, iteration and cross-record derivation. Preserve the distinction between absent and null. Add negative controls for these inputs, require a path-specific diagnostic and no traceback, and retain positive controls. A nonzero exit alone cannot prove validation.

## Optional scope clarification and handoff

GBS-R092 (source 252) records a removal from guidelines as descriptive. Reconcile this with §2 excluding guideline history and requiring a patient-level condition for descriptive records. The extraction-only three-class profile is reasonable if capability findings and authoring choices stay separate as planned.

Repair K1a under EXECUTE §9. Refresh the report, counts and pilot after applying the revised protocol consistently. Preserve this review. Stop for independent re-review before extending the method to K1b.

## Independent re-review — 2026-12-16

**Verdict — changes-requested** at `360e432e4a46930a999d3503b0a7c8930a267878`. Repair base `88171da9`, claim `40384b0`, main unchanged at `6a7be52`. One narrow F1 correction remains. K1b stays queued. No owner decision is needed.

I reviewed the six changed files against the original findings, the pinned GBS source and K-011. The tracker, report §8, protocol r2, schema, checker and pilot are the only changes. K-010 stands. I accept the methodological choices (g)–(m) within the limitations stated in the report. Per-reading counts describe the analysis method and confer no clinical approval.

### F1 partially resolved — blocking wording in GBS-R089

The new logic and pattern separation work on the original examples. R090 preserves both connectives, R061 separates reading-dependent patterns, and R035 retains the open time anchor. However, [R089 statement](../artifacts/K1/records/GBS-Pregnancy-Care-Plan.json#L6689) still extends the source's “or” across a semicolon. Compare [source line 250](../../corpus/GBS-Pregnancy-Care-Plan.docx.txt#L250) with the two recorded expressions `c1 or c2 or c3` and `(c1 or c2) and c3`. With only c3 true the readings differ. The explicit summary asserts the first, violating the neutral statement rule (schema §4, protocol §§9 and 11, K1a acceptance).

Keep the semicolon and original grouping in the statement, without selecting a connective before the last item. Retain the two readings. I substituted the verbatim excerpt in a disposable copy and the checker summary was byte-identical. Check the other ambiguity summaries for the same issue, record the result and return for review. No checker redesign or new clinical interpretation is needed.

### Resolved items

- F2. R070 includes the negated earlier branch under both readings. R071 now retains the same branch and the local qualifier. Removing the shared branch in one R070 reading failed with E-GROUP.
- F3. R088/R089 use the heading as modality evidence. R088 no longer gains a conjunction. Removing R088's modality citation failed with E-CUE.
- F4. All five original probes returned exit 1, E-TYPE at the relevant path and a failure summary without traceback.
- Optional R092. Retired with the source line accounted for under guideline history. Stable remaining IDs are appropriate.

### Checks and optional note

I independently matched all ten file hashes and all 349 nested and record excerpt occurrences to the normalized cited lines. The pilot passed (95 records, 93 distinct, 197 conditions), checker self-test 89/89, pack check and self-test passed, protected inputs 450 clean, and diff checks passed. Making R061's multiple indications certain, adding definitive logic to R090 and supplying a guessed anchor for R035 each failed with the intended diagnostic. I did not rerun all 26 executor mutations, perform a second extraction or run the language suite.

Optional review reminder for K1b — the group checker enforces citation presence and reference per reading as schema §3 specifies. Changing R071 to `c1 and c3 and c2` still passes. Manually compare the polarity of inherited guards as well as their presence. The committed R071 is correct.

Use EXECUTE §9, preserve the review history and leave K1b queued pending independent acceptance.

## Second independent re-review — 2026-12-16

**Verdict — accepted** at `f7970f0315315e973bcf8f792bdaa30266941042`. Repair base `16585d16`, claim `e39c5a7f`, main unchanged at `6a7be52`. K-010 and K-011 are satisfied. No blocking findings or owner decisions remain.

I reviewed the tracker, [report §9](../artifacts/K1a.md) and [pilot](../artifacts/K1/records/GBS-Pregnancy-Care-Plan.json) against the [source](../../corpus/GBS-Pregnancy-Care-Plan.docx.txt) and the protocol's neutrality rule. F1 is resolved. R089 now reproduces line 250 with the semicolon intact. The summary no longer selects one reading. The additional four edits fall within the requested ambiguity audit. R014/R015 preserve the population context of line 22, R070 keeps the trailing qualifier from line 120, and R079 keeps the ordering and connective of line 125. Adjacent actions in these summaries supply context and do not create additional requirements.

I checked the nine unchanged ambiguity summaries too. R031 states the common action without deciding the scope of “immediately”. R051/R052 retain the wording of the instruction on line 76. The competing heading on line 75 remains visible in their ambiguity entries. Read the full records when reviewing scope or timing. F2–F4 and the R092 clarification remain resolved.

I compared parsed JSON with `360e432`. Replacing only the five statements in the old document made the entire document equal to the target. Running both through the unchanged checker at the same temporary path produced byte-identical output. Counts remain 95 records, 93 distinct, 197 conditions, 20 groups, 14 ambiguous records and seven with separate modality evidence. I independently verified all ten manifest hashes. Classification, checker self-test (89/89), protected inputs (450 clean) and diff checks passed.

This is acceptance of the extraction method and pilot. I did not independently recode the corpus, measure analyst agreement, run engine suites or perform clinical review. The earlier reminder about manual guard polarity checks still applies. K1b has no additional start gate and is ready under EXECUTE.md. No K1b work was performed.

## 2026-12-17 — method invalidation following K1b.3

**Verdict — changes-requested**

Blocking counterexample at [K1b.3 blocker confirmation](K1b/K1b.3.md), target `e8504fb4`, base `8a45091b`. Earlier acceptance and pilot evidence stand as history. The evidence invalidates the completeness of the structural method under K-011. K-010 classification and hashes remain valid. It does not establish a defect in the GBS extraction.

1. **Requirement absent under one interpretation.** In UTI 508–511 the parenthetical can govern both named agents or only the second. PROTOCOL §§2, 5.1, 6.4, 9, 11 and schema §4 force logic on a record even when its action does not arise in that reading. R135 narrow then yields a use permission under the trimester alone. The linked review reproduces the failure and alternatives. Require an explicit source-grounded absence option distinct from omitted or malformed logic, an unmet patient condition, negation, a waiver, and unknown evidence. Require a substantive reading too.
2. **Necessary versus sufficient.** Include this related distinction in the bounded repair. With the same action and population, contrast “use only if no X” with “if no X, use”. Under §§4 and 6.1 both can collapse to an instructed action and a negated exclusion. The former constrains use without directing it. Preserve the distinction structurally, including when the restriction is negated. Keep explicit permission such as “acceptable … only if” distinct. Test positive and negative variants. Changing the modality to instructed alone does not solve this.

Repair the protocol, schema, checker, controls and method documentation together. Define group inheritance for present readings, provenance, occurrence and distinct counts, reading-dependent versus invariant patterns (including analyst-assigned patterns), and relations when a reading is absent. Test that absence cannot silently bypass completeness checks. Use minimal neutral examples. No runtime or clinical policy change. Follow existing decision gates if a new owner choice is needed.

Under K1b README §7 the executor leaves the lock untouched. The re-accepting reviewer updates hashes and revalidates the pilot and accepted batches, reopening only those shown affected. Do not change UTI records in the K1a repair. K1b.3 resumes in repair mode after the method gate and any earlier repairs.

## 2026-12-17 — independent review of the r3 method repair

Fetched target `433b4ccf1bb39dd49ee4ee1cccfad9492393d994`, base `33036ef9b8771c312f460bf65428c0691eedf90c`, claim `fc94b2b`, predictions `ed865e3`. The 11 changed paths are in Composition. Reviewed the protocol, schema, checker, K1a report and scripts, tracker, previous invalidation and UTI 508–511. The two files in the prediction commit are unchanged since that commit.

**Earlier limitations.** The explicit absent reading in the temporary R135 copy now preserves the narrow interpretation. The negated prerequisite distinguishes a necessary condition from the negative trigger and explicit permission in the neutral examples. The unchanged UTI demonstration passes all four rows. The representations address the two examples. The following controls still allow silent inconsistency or unreliable verification. Findings below refer to this round.

### Blocking findings

1. **F1 — order-dependent consistency check.** In `artifacts/K1/check-records.py` check_cross around 953–963, the checker compares each member only to the first and only when one of that pair is marked. In the built-in /3 fixture, copy R024.ambiguities to NEU-R022 and NEU-R023 of G02, retaining kind, description and reading texts but dropping both marker fields from those two copies. Reverse just R023's reading order. Leave R024 and R025 intact. With consistent order exit 0 is correct. With reversed R023 the CLI still exits 0. The later marker must require identical reading order across the entire matching set (schema §3 group rule and protocol §16.2). Collect the set before deciding whether the rule applies. Test marker first, middle and last, with valid and invalid orders, and preserve /2.

2. **F2 — invalid kind crashes the checker.** In the same fixture, set NEU-R024.ambiguities[0].kind to an empty JSON array. The checker reports a Python TypeError at check_cross line 956 because the collection at 578–583 retains an unhashable kind after validation. Expected a normal invalid-field diagnostic and failed summary with no traceback (K-011 checker, schema ambiguity kind and diagnostics). Exercise arrays and objects. Do not bypass validation of other valid group members.

3. **F3 — semantic checks lose the connective.** In a scratch copy of `artifacts/K1a/uti-recovery.py`, change only R135's broad logic from `c1 and not c2` to `c1 or not c2`. The generic checker can legitimately accept this syntax. However, cell() rebuilds conjunctions from separate role and polarity checks. All four matrix rows, the outside-scope check and the final result still pass. The submitted expression is true with both conditions true, and with both false. Likewise swapping only the logic of NEU-R012 and NEU-R013 in the temporary neutral fixture returns checker exit 0 and `semantic-controls.py` assertions return an empty list. “Both” and “either” must differ when exactly one input holds. Under K-011 and repair expectations for compound conditions and blocker recovery, independently verify the actual expressions and grouping, including R135/R136, before drawing role-specific conclusions. Add runnable wrong-connective and wrong-grouping mutations. Keep necessity separate from permission. No general clinical interpreter required.

4. **F4 — /3 compatibility failures can pass.** `artifacts/K1a/compat.py` main only uses the /2 comparisons for its exit status. Give it a revised checker wrapper that delegates /2 invocations to the real checker and exits 17 for any input whose schema is k1-records/3. All four dry runs show “exit 17; 0 problem(s)” and the script exits 0 with RESULT: pass. Section 10.7 relies on these runs to assess migration. Verify expected exit and diagnostic identities for each dry run, including the two expected UTI cue failures at R135 and R136. Unexpected success, missing/extra diagnostics, crashes and missing summaries must fail. Add positive and negative controls. Also correct the example in the script header. A standalone /tmp/base.py fails here because the base checker computes HERE.parents[2] on import. A base archive retaining the repository layout works.

### Checks and handoff

- From the repository root, set K to the Composition directory. Ran `python3 -I $K/artifacts/K1/check-records.py` with --corpus-hashes, --self-test (119/119) and each of four record files (pass). Ran the K1a scripts reproduce, semantic-controls, faults and uti-recovery. The submitted controls passed, including the deliberate fault suite and recovery matrix. Used the checker's own _demo_corpus, _demo3_doc and _run_cli for independent fixture probes in temporary directories.
- Ran compat.py with the base checker from an archive of 33036ef9. The /2 results are byte-identical for all four files. GBS, THY and GDM show zero lexical candidates. UTI shows six. No earlier batch reopening justified at present. On eventual UTI migration, review all six under §6.1. R038 retains explicit permission while its negative necessary condition is a prerequisite. Apply negated prerequisites where required in R043/044/069 and R135/136. The submitted two-record demonstration is not a migrated UTI batch.
- Batch checker, self-test, lifecycle, pack checker and self-test, protected inputs (450), diff and repository whitespace (634 files) passed on the submitted state. The derived-parent active-claim issue in §10.10 is separate planning work. Do not change the planning checker within this repair.
- No full re-extraction, clinical adjudication or runtime testing. No new owner decision. Preserve prediction history. Keep the lock unchanged and K1b.3 blocked. Return K1a alone for re-review.

**Verdict — changes-requested**

## 2026-12-18 — independent re-review of r3 round 2

Target `164c31b701250abf9948fa1ae335de3edcadefb0` on feat/ppl-composition-workstream, base `0d69f2693023b7f572fa9d615a5ed47682557f51`. Claim `283d83a`, expectations `fc78b87` unchanged. Reviewed the 12-path Composition diff, K1a §11, checker, verification scripts, protocol, schema and prior review. Used a separate checkout and extracted baseline trees at 33036ef9 and 433b4cc.

### Findings

- **F1 resolved.** The grouped comparison sees all matching validated entries before selecting a reference. The reversed unmarked R023 now fails. A tie selects a stable diagnostic reference only. It does not establish which reading is correct. Retain the current diagnostic.
- **F2 resolved.** Ten additional CLI cases paired consistent and reversed R023 with a valid R022 or a kind of [], {}, [{}] or {"a":1}. Each invalid kind produced E-TYPE. Each reversal produced E-AMBIG even with the malformed sibling. All exits matched and none crashed.
- **F3 resolved.** Actual expression trees now determine the comparison. The submitted semantic, UTI recovery and oracle fault checks passed. Independently checked 32 evaluations of four expressions over eight assignments against Python Boolean results and eight prerequisite classifications. Grouping, negation, AND and OR gave the expected distinctions. A met prerequisite does not confer permission.
- **F4 resolved.** The compatibility checker verifies the baseline hash, summaries, exits, problem counts and UTI diagnostic identities. The compatibility controls passed. The original failure probes reproduced across F1–F4 on 433b4cc and none remained on the target.

### Compatibility and handoff

The checker passed 180/180 controls, corpus hashes and the deliberate checker faults. All four /2 sets produced identical passing output to the pre-r3 checker. The /3 trial copies of GBS, hyperthyroidism and gestational diabetes passed with no lexical candidates. The pilot and K1b.1–2 stay accepted. Update the method lock per K1b README §7. The unchanged UTI /3 trial copy failed only at R135 and R136 with E-CUE, as expected.

Resume K1b.3 in repair mode. Review R038, R043, R044, R069, R135 and R136 under §6.1, preserving explicit permission where stated and both readings of line 511. The demonstration does not substitute for the batch repair. Leave K1b.4 queued.

No new blocking finding or owner decision. The oracle requires explicit parentheses for mixed operators in these controls. The group check compares normalized text, not semantic equivalence. No clinical adjudication, full re-extraction or engine suite was performed.

Batch checks, lifecycle, pack and both self-tests passed on the submission. Protected inputs (450), repository whitespace and diff checks passed.

**Verdict — accepted**

## 2026-12-22 — Method reopening for identifier capacity

**Verdict — changes-requested**

Reviewed `091ea54531df07665c27643745b671dda11f4805` under Composition REVIEW §6 and K1b README §7. [D-K1b-4](../DECISIONS.md#4-raised-decisions) approves Option C with refinements following the [PLAN repair 7 capacity review](K1b/PLAN.md). The fixed widths in the accepted K1a method cannot represent the approved range. This reopens only identifier representation and validation under K-011. Earlier acceptance, K-010 and pilot evidence stand as history.

**Independent reproduction.** On separate scratch copies of the hyperthyroidism file I replaced the exact last record ID THY-R258 or last group ID THY-G25 and its references. The locked checker accepted R999 and G99. R1000 produced E-ID at requirements[131].id. G100 produced E-GROUP at groups[24].id and two consequent membership errors at requirements[73] and [74]. The numeric-order filter also skips widened records. These format limits are present today regardless of projected demand. No defect in the clinical extraction is inferred.

**K1a repair only (items 1–5).** Amend protocol, schema and validator consistently across supported prefixes. Use unique positive ASCII decimal spellings, minimum three record digits and two group digits, without a fixed upper width. Preserve numeric ordering across width boundaries, exact references, group membership, retirement and existing validation semantics. Check long suffixes without unsafe integer conversion. Revalidate all seven complete files and the partial HDP evidence against the accepted baseline, including the K1b.7a digest. Preserve accepted IDs, records and history.

**Handoff.** No ready dependent needs demotion. K1b's parent status is derived. No batch is active. K1b.7b stays changes-requested and K1b.7a provisionally accepted. The executor leaves the lock untouched. At K1a re-acceptance the reviewer updates the lock and determines whether any batch requires reopening. PLAN remains accepted pending a separate amendment for items 6–7 (allocations and earlier-part change IDs) before K1b.7b resumes. No batch work is claimed here.

## 2026-12-22 — Independent re-review of the identifier amendment

Target `9da91fe98da73ecb901a89aaf74c92d8f236af93`, base `4681191e32e9ee913f88f9f212aae7c18f9cede8`. Claim c09bae4c, expectations 6b244864 before candidate 67ed003d. Reviewed the 13 paths under Composition REVIEW §§2–6 against D-K1b-4 items 1–5. Expectations unchanged. No earlier reviews, accepted records, K1b or external paths changed in the submission.

**Capacity finding resolved.** PROTOCOL §17 and the schema specify canonical positive ASCII decimal suffixes with minimum widths three and two. The checker validates the whole ID and orders record suffixes by width then digits. The common grammar is appropriate for /2 and /3. No semantic or structural migration is required. Keeping r3 and k1-records/3 is appropriate for this amendment. Zero and non-ASCII spellings previously admitted by the old patterns are excluded. None occur in accepted data.

**Independent evidence.** Ran id-compat.py against an archive of the base. All eight files were byte-identical with identical checker results and equivalent widened copies. Seven complete files passed. The HDP file still has only the known E-COVER at 382. The partial dispatcher still expects the 550 boundary while K1b.7b is stopped. Its two coverage messages are expected. K1b.7a digest remains db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e.

On disposable THY copies I remapped declarations and references across both width boundaries, reversed group order, swapped R999/R1000, exercised 12,001-digit record and group IDs, and tried a mixed digit and a padded group. All 12 checks in normal and optimized Python behaved as intended. The submitted six reproductions pass. No extraction was reinterpreted.

**Checks.** 198/198 checker controls in both modes, 140/140 identifier controls, corpus hashes, semantic controls, original faults, UTI recovery, logic oracle and oracle faults passed. Batch controls 501/501. Rebuilt all 27 lifecycle states against a scratch copy with proposed lock and checked validation and dispatch in each, without nested self-tests per state. Pack checks, pack self-test, 450 protected files and diff checks passed. Historical compat.py and compat-controls.py remain 7/10 and 16/17 on both trees, identical after removing checkout paths. The old four-file inventory and UTI expectations predate the current corpus state.

**Optional portability note.** Python 3.10.5 caught 21/22 faults. F19 restores int() and that interpreter has no integer-string digit cap, so the faulty version also handles 5,001 digits. The submitted expectation explicitly uses Python 3.12 with a 4,300-digit limit. On 3.12.11 I selected F19 from the submitted harness and reproduced its intended failure. Keep the 140-control suite alongside the embedded tests, since five faults require it. For future runs, state the digit-limit prerequisite in the fault runner and distinguish an unsupported environment from successful detection.

The 3.12.11 F19 rerun passed in both normal and optimized modes with 140/140 clean controls before and after. I did not repeat the other 21 mutations in optimized mode or run engine or clinical tests.

No blocking findings. Updated only the three changed lock hashes after verifying all five against disk and §12.8. GBS, K1b.1–6 and K1b.7a are unaffected and retain their prior acceptance states. K1b.7b remains changes-requested. D-K1b-4 items 6–7 require a separate PLAN reopening before resumption.

**Verdict — accepted**
