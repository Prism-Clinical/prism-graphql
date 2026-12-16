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
