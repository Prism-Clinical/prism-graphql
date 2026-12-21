# K1b.7a independent review · 2026-12-21

Reviewed 91596970ab7c6b790c1a33a2787959d88af4c186 against fb01ccc9aa98ce0f2b194d1e7e618b967a32ff3e. K1b.6 is accepted. I inspected the K1b tracker, README, prompt, execution and review rules, locked r3 protocol, pinned hypertensive disorders source, cumulative HDP records and [submission](../../artifacts/K1b/K1b.7a.md) including its ledger and §16 verifier. R numbers below refer to HDP. The five blockers are local to this part. No owner or method decision requested.

## Findings

### F1 · Blocking · Line 15, R003 drops a required action

Protocol §§2, 4 and 5.1. Follow the severe-features definition through to “requiring intensive monitoring”. R003 retains the definition. Its note dismisses the action and no other record supplies it. Even when the described high-risk disease is present, there is no corresponding monitoring requirement. The cue table explicitly includes “requiring”. The absence of a schedule does not cancel the requirement.

Keep the definition and separately capture the action with its source scope. Preserve any genuine ambiguity in attachment under r3. Supply no invented schedule. Recheck relationships and grouping. Test removal of the action while leaving the words in the definition.

### F2 · Blocking · Inner lists silently become alternatives

Protocol §§5.2, 6.4 and 9. Compare each reading with the source at the level of the innermost list. Choosing a category versus its examples does not resolve how the examples combine.

- R077, line 352. On the outer any-item reading, select the listed disorders and set only c6 true. Every such expression accepts it via c6 or c7. The unconnected parenthetical also needs a together reading that fails this case.
- R038, line 186. The listed causes always use the negation of c4 or c5 or c6. With just one cause present the missing together reading differs. Preserve the outer negation.
- R029, line 147. The five manifestations always use OR. The connective between cerebral and visual categories does not join the five examples.
- R051, lines 275–277. The SLE and APS subitems always use c11 or c12. “Any ONE” at 248 joins numbered factors and does not supply a connective inside this factor.

Preserve the outer choices and the applicable combinations of inner readings under one structural ambiguity per record. Check analogous lists. Where a connective genuinely governs a sublist cite it. Add distinguishing cases and faults that collapse only the inner choice.

### F3 · Blocking · Lines 365–366 and 371, unsupported promotion to requirements

Protocol §§2 and 4. Trace R084–R086 from the reported association, prediction or suggestion to a specific patient action or a requirement that uses the defined result. I found neither a consuming rule in the part nor a ledger explanation of such a use. Line 381 addresses screening itself. Mentioning a test elsewhere does not establish use of these specific results. Selecting a modality cannot by itself qualify a statement under §2.

For each, identify the concrete source consumer and represent any warranted link, or account for the text as nonrequirement material. Apply the same eligibility test to R031 and R088–R089. Keep independently stated instructions. Check the inventory against a control that promotes background solely because it contains a marker or threshold.

### F4 · Blocking · Missing absolute truth cases

K1b EXECUTE §9.4 item 5. Compare the §16 expression inventory with the anchor names actually exercised by TRUTH. E15 (R003, nested clinical or laboratory choice combined with high risk) and E93 (R025, negated severe-feature condition) have zero Boolean cases. E280 (R052) has numeric checks but no truth case for its count condition. E356 (R079) exercises the count with judgment false only.

Add hand-derived outcomes for the uncovered trees and contrasts isolating the guards, including a positive E356 case. Keep authored count conditions atomic. Check coverage by expression and reading, with a control dropping the last case for one required tree. Report Boolean coverage separately from numeric checks. The 93 truth cases do not establish one per required tree.

### F5 · Blocking · Changed thresholds, units and guards pass verification

K1b EXECUTE §9.4 items 5–6, artifact §16 numeric, unit and condition checks. Extract §16 as v.py. On separate copies change only the named condition's text, keeping its excerpt, statement and expression unchanged. Run python3 -I v.py docs/superpowers/records/pathway-language/composition --records COPY.json. Each of these produced zero failures and exit 0.

| Record | Condition | Change |
|---|---|---|
| R026 | c2 | ≥90 to ≥91 |
| R026 | c7 | 2+ to 3+ |
| R029 | c2 | mmHg to kPa |
| R035 | c2 | 50,000 to 60,000 |
| R026 | c8 | unavailable to available |
| R029 | c13 | unresponsive to responsive |
| R029 | c4 | at rest to walking |

Changing R079 c1 from ≥3 to >3 did fail with NUMBER and exit 3. The issue is selective coverage. Checking 89 alone cannot distinguish ≥90 from ≥91. Boolean tests can also keep passing when the meaning of a condition has reversed.

Pin the actual condition semantics independently to the source, including each comparator, boundary, unit, time anchor and material qualifier. Exercise equality and adjacent values where defined. Leave unasserted endpoint conventions open. Require the individual mutations to fail at the relevant checks, with an unchanged positive control and evidence the checks detect weakening.

### O1 · Optional · Artifact §10

Distinguish shared printed limits at 50,000 and 100,000 from proven overlapping class membership. Retain the qualifications at line 76 and the “consider” wording at 317 when describing possible tensions.

## Reproduction and sample

~~~
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --part-sample K1b.7a 91596970ab7c6b790c1a33a2787959d88af4c186
sample seed 91596970ab7c6b790c1a33a2787959d88af4c186 from hypertensive-disorders-pregnancy-care-pathway.json lines 1-382 (93 records)
records: HDP-R014, HDP-R024, HDP-R052, HDP-R057, HDP-R061, HDP-R068, HDP-R071, HDP-R075, HDP-R090, HDP-R091
analyzed segments (source-to-record): [[92, 114], [180, 187], [341, 359]]
excluded segments: [[5, 11], [20, 28]]
~~~

### Sample and boundaries

| Record | Source check |
|---|---|
| R014 | Pass, 46 retains the negated severe exception. |
| R024 | Pass, 83 reclassification with interpreted anchors disclosed. |
| R052 | Pass on extraction, 280 count is necessary and insufficient by itself. See F4. |
| R057 | Pass, 300–303 preserves both list readings and stillbirth or abruption. |
| R061 | Pass, 317 judgment and single-factor exception. |
| R068 | Pass, 335 uncoated option links to R067. |
| R071 | Pass, 343 documentation step. |
| R075 | Pass, 346 two destinations for one action without an extra gate. |
| R090 | Pass, 378 current use versus restriction ambiguity preserved. |
| R091 | Pass, 381 research exception and purpose in G16. |

- 92–114. R025 definition, R026 joint criteria with dipstick prerequisite and R027 separate line 113 accounted for. F4–F5 affect verification.
- 180–187. R037 definition and R038 criteria present, F2 affects the latter.
- 341–359. R070–076 cover six steps including R073/074 alternatives. R077/078 contraindications include F2. R079–082 retain consideration at ≥3, decline documentation, substitution and timing restriction.
- Read every excluded segment. Sample 5–11 includes background outcome narrative at 10, and 20–28 is terminology coding. No lost instruction identified in exclusions, including statistics at 164–169 and 188–192, 219–222 before R041 and evidence at 322–330.
- Boundaries 12–18 (R001–006) and 360–382 (R083–093) need F1 and F3 respectively.

### Targeted review and checks

- Reviewed all 17 structural cases R002, 004, 017, 020, 021, 023, 026, 027, 029, 034, 037, 038, 040, 051, 057, 077 and 078. F2 above. R023 and R026 preserve four and eight readings respectively. Checked the ten interpreted records R018 and R052–060, two interpreted conditions each on R013, R024 and R061, procedure records R007–013 and R016, and repetition at R014/015/030/076. No further blocker identified. No omission or definite conflict recorded. Lines 46 and 126–127 have different scopes. Lines 162 and 173 raise a class definition tension.
- Inspected the 29 open relation candidates, with 7/8/10/4 gated to b/c/d/e and spot checks of later source references. No incoming obligations, stored cross-part edges, forward citations or earlier-part updates. Later endpoints still require justification.
- Three-file scope passed. Claim 6b88d30b and unchanged expectations 0231b06b18ac0df025959b88bdc20e536d92534a precede the records in Git. Checked the eight explained deviations. Git history alone cannot prove push timing.
- Method lock, ten corpus hashes, seven earlier records files and 180/180 checker self-tests passed. Batch check, self-test and scope passed. Dispatcher requested review. Partial validation through 382 reported zero unexpected errors. The only raw diagnostic was “E-COVER hypertensive-disorders-pregnancy-care-pathway.json.coverage: coverage ends at 382, file has 1678 lines”. Full validation remains pending.
- Region digest b72d36987100710548a1582ef8241e1eb9e67e36dec0c542657d1528c21da2ae matches. Counts agree at 93 distinct records, 241 conditions, 16 groups, 89 relations and 29 ambiguities.
- Clean tree, Python 3.10.5 under -I and -I -O with --faults produced identical output. Baseline clean, 120 readings/expressions, 93 Boolean cases, 106 numeric checks, 58 unit/time checks, 13 action timings and 60 statement checks. All 69 submitted faults caught including same-count substitutions (59 semantic, five mechanical, five ledger), 30 weakening controls caught. Missing or malformed input exited 2 and a failing baseline exited 3. F5 gives additional independent probes.
- Pack and self-test, protected files (450), diff check from base and repository whitespace (663 files) passed. No lifecycle, full HDP controls due at 7e, package suite or clinical validation run. This is a source fidelity review and does not resolve clinical ambiguities.

Repair this part under the locked method, retain original expectations and explain deltas, refresh the digest and return for independent re-review. K1b.7b stays queued.

**Verdict — changes-requested**

## Re-review 1 · 2026-12-21

Reviewed f7815a7bedcc51713bd910da7c2c4aaf193896bd against 603acb30c48b1e65f1ec78dcd834c8fb5a8bded6. Claim 41a476a7, expectations e63f64a9, submission f7815a7b. Git shows this order and §17.2 remains identical. I cannot establish push timing from Git history alone. Inspected the three changed paths (HDP records, [artifact](../../artifacts/K1b/K1b.7a.md) and batch tracker), pinned source, r3 protocol, original records and reviews, subdivision and execution requirements.

**Disposition.** F1–F4 and O1 resolved. F5's original probes now work, but verification still misses unit and value-assignment changes. The additional controls below concern the verifier and its evidence. I found no reason to renumber or change the repaired extraction.

### R1 · Blocking · Unit symbols lose case

K1b EXECUTE §9.4 item 6, artifact §17.16 find, meaning, tokens and inventory matching. Extract the repair verifier as in §17.14. In separate disposable copies of the submitted JSON change only one field per run. Keep source excerpts unchanged. Run python3 -I k1b7a_r1.py docs/superpowers/records/pathway-language/composition --records COPY.json.

| Field | Edit | Actual |
|---|---|---|
| R117 c6 text, line 102 | mg → Mg | exit 0 |
| R120 c18 text, line 141 | mL → ML | exit 0 |
| R153 statement, line 332 | mg → Mg | exit 0 |
| R117 c6 text, control | mg → g | exit 3 |

Case is part of a unit symbol. The text matcher lowercases both sides. Require exact source unit spelling in quantities, including statements and inventory grounding. Retain appropriate prose matching. Add these controls and verify that a case-only unit change is detected while the original passes. No conversion or clinical inference is needed.

### R2 · Blocking · A statement can reverse which measurement owns a threshold

Same command, EXECUTE §9.4 item 6 and artifact §§17.9, 17.16 WORDING and STATED. Change only R108.statement by swapping 140 and 90 at line 49. Separately swap 160 and 110 in R109.statement at line 50. Both return exit 0 with zero failures. The conditions still attach each limit to the correct measurement. The statement now says the opposite. The word counts and the presence of each number somewhere in the citation do not test the pairing.

Verify each material quantity with its owning phrase, comparator and unit in the statement. A separately reviewed ordered phrase inventory is sufficient. Apply to analogous multi-quantity statements and include both mutations as checker-admissible faults. Preserve the distinction between reviewed wording and predictions.

### R3 · Blocking · Weakening evidence falls short of the part rule

EXECUTE §9.4 item 9 requires a disabled assertion to let its intended fault pass. Artifact §§17.11, 17.15 and 17.16 report disappearance of a code, including when the fault still fails. Only 25 of 43 codes have an isolated fault. I reproduced V8 by changing R170 c1 from ≥3 to >3 and running the command above with OFF = set() and then OFF = {"NUMBER"} in a temporary script. Both exit 3. NUMBER disappears, while QUANTITY and RESIDUE still catch the edit. The existing test accurately reports this overlap but labels the control successful.

Retain the overlapping checks. For the other 18 codes demonstrate an isolated positive/negative pair. Where overlap is inherent, use a disposable test of the relevant assertion in isolation or hold the other reporting checks fixed and masked in both runs. Show the target enabled catches the mutation, disabling only that target lets it pass in that isolated experiment, and restoring the full verifier catches it again. Report full-run overlap separately. Do not weaken the delivered verifier or change the agreed planning rule.

### Source and evidence checks

~~~
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --part-sample K1b.7a f7815a7bedcc51713bd910da7c2c4aaf193896bd
sample seed f7815a7bedcc51713bd910da7c2c4aaf193896bd from hypertensive-disorders-pregnancy-care-pathway.json lines 1-382 (85 records)
records: HDP-R094, HDP-R102, HDP-R103, HDP-R111, HDP-R116, HDP-R129, HDP-R137, HDP-R150, HDP-R170, HDP-R184
analyzed segments (source-to-record): [[223, 224], [331, 337], [374, 375]]
excluded segments: [[170, 174], [322, 330]]
~~~

| Sample | Result |
|---|---|
| R094, 15 | Pass. Separate required monitoring record with both attachments. Repetition is the analyst's reading of ongoing monitoring, without adding a schedule. |
| R102, 43 | Pass. Seated position and rest interval preserved. |
| R103, 44 | Pass. Three positioning details retained. |
| R111, 60 | Pass. Persistence qualifier has both scopes. |
| R116, 93 | Pass. Severe criteria remain negated. |
| R129, 183–186 | Pass. The negative guard covers each of the three alternatives under both list readings. |
| R137, 233 | Pass. Suspected HDP evaluation and judgment retained. |
| R150, 310–311 | Pass. Transfer variants kept within IVF conception. |
| R170, 356 | Pass. The count alone cannot replace judgment. |
| R184, 381 | Pass. Standard approach kept apart from the two screening restrictions. |

- 223–224 maps to R132, the additional coding instruction. 331–337 maps to R153–160 for dose, initiation, optimal timing, continuation, typical stopping, two formulations and counseling. 374–375 maps to R178 with symptomatic population and time window.
- Excluded 170–174 has no identified use of a Tennessee class elsewhere in the source. 322–330 reports evidence. Checked the other excluded segments including 164–169, 219–222, 364–366, 369–373 and 376–377. The coding action at 223 remains. The screening and use restrictions survived withdrawal of the six unsupported records. F3 resolved, including the three analogous class withdrawals.
- Boundaries 12–18 and 360–382 preserve the embedded action and distinguish restrictions from predictive background. F1 resolved. F2 resolved at R120, R129, R142 and R168. R148 now includes a category reading. The colon at 132 introduces the listed observations and “Any severe feature” at 215 supports the disjunction. R172 preserves the stated restriction on substitution.
- Reviewed all 17 structural cases (002, 094, 095, 108, 111, 112, 114, 117, 118, 120, 128, 129, 131, 142, 148, 168, 169). Checked the six interpreted conditions in R104, R115 and R152 and the procedure labels R098–104 and R107. No omission or definitive conflict identified. O1 resolved in §17.3 on printed limits and qualified statements.
- F4 resolved. R003, R116, R143 and R170 now have isolating contrasts. Both interpreter modes reproduce 401 cases, 125 readings and 1,147/1,147 targets, 1,964 generated text edits and 3,314 expression changes. The 34 shared-error exceptions are disclosed. These counts measure agreement with the analyst's expectations.
- Independently ran the six surviving original F5 mutations against the public verifier and a platelet limit change at R124 c6. All exited 3. V4 now uses withdrawn text as a fixture only. The remaining misses are R1 and R2 above.
- Recomputed the 93-entry crosswalk and compared the exact directed relation sets after mapping. All 80 surviving edges match. The 31 open ledger rows gate 9/9/9/4 to b/c/d/e. The new rows at 50 and 15 are candidates for later inspection, without asserted forward edges. No earlier-part change or later-reference update. My first review's 7/8/10/4 gate breakdown was incorrect. The original 29 split 8/8/9/4.
- The submitted totals agree at 85 records, 228 conditions, 14 groups and 27 ambiguities. Scope passed for three paths. Method lock, ten hashes, seven earlier files, checker self-test 180/180, batch and pack checks, 450 protected files, diff and whitespace checks passed. Region digest db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e. Partial extent 382 had only the permitted diagnostic below.

~~~
E-COVER hypertensive-disorders-pregnancy-care-pathway.json.coverage: coverage ends at 382, file has 1678 lines
~~~

Clean checkout, Python 3.10.5, §17.16 --faults under -I and -I -O gave identical output. All 109 submitted faults triggered their intended reports including same-count controls. The 43 weakening runs are qualified by R3. Full-file validation and --controls await 7e. No package suite, clinical review or complete second extraction. No owner decision requested. Keep K1b.7b queued.

**Verdict — changes-requested**

## Re-review 2 · 2026-12-21

Reviewed 635fa049bf621527e8f8747beb765e0e84d45ef5 against abe03be04559e3dfd1919ce99048216ef719ab98. Independent review by Codex. Claim aba87ac, expectations d8845a4, submission 635fa049 in Git order. Inspected [artifact §18](../../artifacts/K1b/K1b.7a.md), batch tracker, pinned HDP source, records, prior findings and part requirements. Scope passed for two paths. Compared both f7815a7 and d8845a4 artifact bytes as exact prefixes. No change to records, ledger, earlier expectations, crosswalk or method. Git order alone does not establish push timing.

### Repair findings

- R1 resolved. Independently edited one field per scratch file and passed it to the extracted verifier via --records. R117 c6 mg → Mg and R120 c18 mL → ML failed QUANTITY, R153 statement mg → Mg failed WORDING and ASSOCIATION, and the mg → g control still failed. All exited 3. The new unit inventory checks source occurrences.
- R2 resolved. I exchanged just the statement values in R108 and R109 separately. Both exited 3 with ASSOCIATION on the first misplaced threshold. The 38 ordered rows check owner and quantity against both statement and citation. All 114 value swaps and 129 condition and 91 statement unit-case edits detected. This is a lexical check with an explicit scope.
- R3 resolved. I reran R170 c1 ≥3 → >3 outside the isolation harness. Full verifier exit 3, QUANTITY and RESIDUE masked exit 3, adding NUMBER to that mask exit 0. The pair checker verifies the switch line, inputs, exact reports and clean controls. All 45 pairs passed, 28 naturally exclusive and 17 requiring shared masks. Negative harness controls rejected.

### Sample and source checks

~~~
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --part-sample K1b.7a 635fa049bf621527e8f8747beb765e0e84d45ef5
sample seed 635fa049bf621527e8f8747beb765e0e84d45ef5 from hypertensive-disorders-pregnancy-care-pathway.json lines 1-382 (85 records)
records: HDP-R102, HDP-R129, HDP-R136, HDP-R143, HDP-R149, HDP-R154, HDP-R159, HDP-R164, HDP-R168, HDP-R170
analyzed segments (source-to-record): [[75, 83], [156, 163], [223, 224]]
excluded segments: [[219, 222], [369, 373]]
~~~

| Record | Source comparison |
|---|---|
| R102 | Pass, 43, seated and rest interval. |
| R129 | Pass, 183–186, negative guard retains alternate cause readings. |
| R136 | Pass, 232, differential retains possibility qualifier. |
| R143 | Pass, 280 onward, count and listed factors retained. |
| R149 | Pass, 306–307, strict interval and anchor. |
| R154 | Pass, 333, initiation distinct from optimal timing. |
| R159 | Pass, 335, uncoated option. |
| R164 | Pass, 345, prescribing branch with alternative visible. |
| R168 | Pass, 350–352, bleeding qualifier and examples retained. |
| R170 | Pass, 356, strong consideration retains judgment. |

75–83 passes via R113–115 including reclassification. 156–163 passes via R123–124 including the nested alternatives. 223–224 passes via R132. Exclusions 219–222 are codes and 369–373 describes markers without a directive. Additional checks 164–174 and 322–330 remain background. Boundary terminology and monitoring at 12–15 and restrictions and standard approach at 381 remain covered. Carried forward the prior targeted review of all unchanged exclusions, ambiguities, interpretations, omissions, other patterns, conflicts and cross-part links by exact record and ledger identity. No later updates. All 31 open rows remain for b/c/d/e (9/9/9/4).

### Reproduction and limits

Clean target, §18.10 extracted to temporary storage, --faults under python3 -I and -I -O passed with identical output. 109 earlier faults and 25 new faults caught. The additional detections are disclosed. 1,147/1,147 truth targets, 3,314 logic edits and 1,964 text edits reproduced. Invalid input is separate from baseline failure. The 34 shared-error survivors remain a limitation when both the expectation and extraction contain the same mistake.

85 records, 228 conditions, 14 groups, 80 edges and 27 ambiguities unchanged. Ten corpus hashes, seven accepted files, 180/180 checker self-tests, K1a semantic controls, batch and pack checks, 450 protected files, whitespace and diff checks passed. Acceptance digest db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e matches the ledger. Partial check at 382 produced only the permitted diagnostic.

~~~
E-COVER hypertensive-disorders-pregnancy-care-pathway.json.coverage: coverage ends at 382, file has 1678 lines
~~~

No new blocking finding or owner decision. Provisional part acceptance only. Full checker and --controls await 7e. No second extraction, clinical review or library suite. K1b.7b ready. Retain §18.11 as guidance for future parts.

**Verdict — accepted**
