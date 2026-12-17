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
