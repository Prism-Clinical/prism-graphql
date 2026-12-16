# K1b.1 independent review — 2026-12-16

Completed extraction, Hyperthyroidism, reviewed at `130d5376fe7116d849ece139bb08749cc7f36833` on `feat/ppl-composition-workstream`. Claim `541ba00`, base `2974d3bb18d9a7317eb837f8fda3ede41289d584`. I did not execute or edit the extraction.

I compared the [artifact](../../artifacts/K1b/K1b.1.md), [records](../../artifacts/K1/records/hyperthyroidism-pregnancy-structured.json) and [batch tracker](../../K1b/TRACKER.md) with the [source](../../../corpus/hyperthyroidism-pregnancy-structured.txt), inventory, manifest, locked [protocol](../../artifacts/K1/PROTOCOL.md), schema, checker and batch instructions. All R numbers below have prefix THY- and refer to the submitted IDs.

## Findings

1. **F1 — blocking, combined actions.** Compare lines 115–117 with R009 and artifact M1. Screening and managing are distinct actions. One record attributes the screening schedule and repeated assessment to the combined goal. The same one-Description-one-record shortcut combines identify and monitor (101–103, R003) and reassess and adjust (129–131, R012). Sections 2 and 5.1 require one action per record even inside a labelled field. Split these pairs, group the siblings, carry common applicability with the same polarity and attach each target or timing only where supported. Preserve open scope under §9. Check R006 and the affected omission and refinement targets. Audit the remaining compound entries, including R071 at 231, against the separate-action versus regimen-parameter distinction. Do not split merely because an action has several measurements.
2. **F2 — blocking, missing decision dependencies.** Compare the adjacent clauses at 150 (R023 → R024 in source order), 184 (R045 → R046) and 272 (R091 → R092). Each first record defines the very category used as the next record's condition. All three consumers have empty relations. The artifact reports zero dependent decisions. Under §§7.7, 7.17 and 8.1 record consumer-to-producer `depends-on` edges R024 → R023, R046 → R045 and R092 → R091 and derive the pattern on the consumers. G03, G08 and G13 only identify common origin. Audit the other definition consumers for the same omission. Do not infer dependencies from similar terminology or replace classification with raw test-result follow-up.
3. **F3 — blocking, new detail discarded in distinct count.** Compare R026 (154–158) with R031 (160) and the artifact's restatement table. The earlier first-line statement never names a comparator. The later preference explicitly names methimazole. Removing R031 from distinct requirements loses that comparison. Under §§8.1–8.2 use `refines` for this added detail, retaining both occurrences. Recheck the other eight restatements for full coverage.

**Optional clarification.** Document the §7.6 reuse test on R023 and R054. Both cite “TRAb-positive” verbatim. R054 already records counseling versus a direct decision. If reuse depends on that reading, describe it in the ambiguity per §9. Avoid assuming all mentions across different subjects refer to one observation.

Repair the records and regenerate the counts, group and relation tables, examples and self-review together. The checker derives patterns from supplied relations and cannot detect a missing semantic edge. These are bounded extraction repairs under the existing method. No owner decision or new pilot is required.

## Reproduction

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json 130d5376fe7116d849ece139bb08749cc7f36833
sample seed 130d5376fe7116d849ece139bb08749cc7f36833 from hyperthyroidism-pregnancy-structured.json (128 records)
records: THY-R001, THY-R009, THY-R013, THY-R025, THY-R043, THY-R063, THY-R069, THY-R083, THY-R118, THY-R125
analyzed segments (source-to-record): [[135, 246], [257, 268], [305, 307]]
excluded segments: [[14, 84], [319, 321]]
```

## Record to source

I checked tight excerpts, neutral statements, splitting and grouping, inherited polarity, role, scope, timing, provenance, modality, relations and patterns. Unless noted, actions are explicit, guards are positive, and the submitted group and pattern choices agree with the cited words.

| ID | Lines | Result |
|---|---|---|
| R001 | 87–89 | Pass. Single instructed target, throughout pregnancy as timing. Priority adds no modality. |
| R009 | 115–117 | F1. At-risk population and neonatal subject preserved, two actions collapsed. |
| R013 | 138–140 | Pass. Screening instruction with range specification and unanchored schedule, no added population. |
| R025 | 150 | Pass. G03 retains “suggests” with negative result as a positive indication, unspecified scope. |
| R043 | 181–183 | Pass. G07 repeat refines R041. Explicit time and interpreted population conjoined, temporal and repeated. |
| R063 | 212–215 | Pass. One admission instruction in G10 with interpreted storm context, no invented deadline. |
| R069 | 227–229 | Pass. Consultation for neonatal condition, other subject, day value retained. |
| R083 | 250 | Pass. “Should” and comparison retained, recommendation refines R001. |
| R118 | 303 | Pass. Timing restated locally, same instructed check as R073. |
| R125 | 305–306 | Pass. Permission with dose detail refines R123, inherits breastfeeding, no invented time bound. |

## Source to record

| Lines | Submitted coverage and result |
|---|---|
| 135–142 | R013–018 screening, three ranges, visit and case-finding. Pass. |
| 144–150 | R019–025 confirmation, two alternatives, differentiation test, positive classification, treatment and negative interpretation. F2. |
| 152–170 | R026–034 first-line therapy, three severity bands, target, preference, subsequent regimen, switch, conversion and preference. F3. |
| 172–184 | R035–046 monitoring, two intervals, minimum check, target and indicator, antibody monitoring, initial and repeat checks, risk definition and surveillance. F2. |
| 186–199 | R047–054 surveillance, missing population, start, monthly assessment, counseling, explanation, waiver and therapy. Coverage passes. No downstream criterion uses the Doppler key at 192. |
| 201–216 | R055–064 symptom management, conditional use and safety, emergency protocol, five actions and delivery delay. Pass. |
| 218–231 | R065–071 screening, conditional cord test, scheduled tests, weekly continuation, consultation, referral and treatment. Content present. Check treatment granularity under F1. |
| 233–246 | R072–080 reassessment, test, differentiation, dose expectation, counseling, reassurance, monitoring waiver, preference and prohibition. Present. Revisit links to R012 under F1. |
| 257–268 | R084–085 case-finding and first-visit test. All nine bullets represented, including the nested symptoms and final prior-history item. Pass. |
| 305–307 | R122–128 two compatibility statements, two limits, monitoring waiver, preference and prohibition. Pass. |

Excluded segments pass. Lines 14–84 are terminology tables and 319–321 an end banner. Additional risk checks cover 252–256 (drug effects and physiology without an instruction) and 308–318 (references only). Lines 1–13 are metadata. Coverage reconciles to 218 analyzed and 103 excluded lines.

## Targeted checks

- The 25 Description carry-overs in R005–006, R020–022, R027–030, R042–044, R050, R059–064, R067–068, R071 and R078–080 are appropriately labelled interpretation. Keep that distinction when splitting. A Description supplies content and is not automatically a heading. R050 explicitly preserves the competing population. The remaining nine are R005's single measurement candidate, the three members of the preceding population in R107 and the preceding storm context in R111–115. R057 separately labels the elided subject.
- All seven structural ambiguities keep readings separate. R050 retains time under both population readings. R056 and R070 preserve any versus together, R057 either versus both, R085 the inner symptom alternatives under the outer risk list, R102 the optional paragraph restriction, and R117 the possible reach of the first clause across the dash. No choice made in the statements. The dependent counts remain separate. No otherwise or else branch found. G02 carries the same positive guard across alternatives and G17 keeps the population across all three tests with the additional maternal condition only on R108.
- R004, R010 and R048 report undefined populations without supplying criteria. Preserve them. The switch conflict correctly links R082 at 250 to R007, R033 and R102 at 109–110, 169 and 279. The latter windows can overlap one another. No winner selected.
- All 34 other labels have descriptions. The 22 other-subject entries concern fetal or neonatal subjects, eight procedure specifications cover ranges and test method, and four action-precedence entries cover ordering. None requires a new private rule.

## Checks and limits

- Scope passed on exactly three paths. Batch checks passed including method lock and dispatcher (review K1b.1). Pack and protected checks passed, 450 protected files. Diff and repository whitespace passed on the submission.
- Corpus hashes 10/10. Care-plan source SHA-256 `ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5737`. GBS and THY checks passed. Self-tests 89/89. Positive copy passed and negative controls caught E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP and E-CUE respectively.
- Submitted totals reproduce §3 including 128 records, 119 distinct, 162 conditions, 21 groups, five modality sources, 12 ambiguity records and three omissions. Record provenance 124/1/3 and conditions 128/34 match. Definitive totals match for temporal 74, other 34, conjunctions 22, repeated 20, multiple indications and conflict four each, exclusions and missing information three each, alternatives, follow-up and prerequisites two each. Reading-dependent totals are five conjunctions and four multiple indications. F1–F3 affect the meaning of these counts.
- Sampled review only. I did not independently re-extract every line, validate clinical content or run runtime suites. K1b.2 stays queued.

**Verdict — changes-requested**

## Independent re-review — 2026-12-16

Completed repair at `712ea96a2887ebe61823d92f47cbb0af423b143c`, claim `1d013a1`, base `230b005bbce3812a9e2e78c8eaca0768a4c7b01d`. Fetched the matching branch tip. Inspected the same source, protocol, inventory, method lock, records, artifact and batch tracker as above. IDs below are current unless marked old.

### Remaining finding

**F4 — blocking, unsupported source attribution in the new R183 clarification.** Compare the [source](../../../corpus/hyperthyroidism-pregnancy-structured.txt) lines 144–150 and 188–199 with [R183](../../artifacts/K1/records/hyperthyroidism-pregnancy-structured.json#L3400) and [§13.6](../../artifacts/K1b/K1b.1.md). The new ambiguity names a TRAb check in “this entry's own Instructions” as a possible producer. INT-008 at 194–199 contains counseling and result wording, with no instruction to perform such a check. The report instead identifies this as INT-007, the ultrasound entry. INT-002 does name a check at 149, but 198 does not identify that check as the source of its result.

Under protocol §§7.6, 7.10, 9 and 11, remove the invented local check and the assertion that the result must come from one of two checks. Correct the entry ID in §13.6. Preserve the counseling versus direct reading. On the direct reading both R152 and R183 expressly use “TRAb-positive” as input, which meets the same-terms branch of §7.6. Describe that reading-dependent reuse in the ambiguity under §9 without claiming the same physical measurement or adding an unconditional edge. A possible follow-up must likewise remain unassigned to a specific test unless supported. Check §13.4 for consistency. This is a bounded wording repair. No count change expected.

### Original findings and targeted review

- **F1 resolved.** G22–G25 separate the three coordinated goals and the two treatment actions. Positive common guards are retained. R129, R137 and R141 preserve open timing scope. R132/133, R202/205 and omission links now target the appropriate actions. R148 describes one testing panel with separate instructions downstream. R245 keeps supportive care as a qualification of admission. Both are defensible.
- **F2 resolved.** Verified R153 → R152, R175 → R174 and R222 → R221. Line 274 explicitly connects differentiation with management, supporting R223 → R226 and R224 → R227 without upgrading “suggests” to certainty. At 303 the parenthetical on the recurrence arm supports R250 → R249. Six dependent consumers.
- **F3 resolved.** R160 preserves the named comparison. R214 adds an expressly named recommending body, a defensible added detail under §8.1. The other seven restatements remain unchanged.
- Independently mapped the old records to the new IDs. The changes outside the four splits reconcile to §13.8 including retargeted links. No unrelated content drift found. The seven structural ambiguities R179/185/186/199/215/232/247 retain the reviewed readings and polarity. R215 retains the outer risk list across its inner alternatives. R247 keeps the shared prerequisite across both readings. No else branch. The three omissions R131/138/177 remain neutral. R212 still conflicts with R134/162/232 without priority assigned.
- Reviewed the 35 interpretation conditions by comparison with the previous round. The additional one repeats the same single population candidate on the second G25 action. All 37 other entries use existing descriptions for other subjects (25), procedure specifications (8) and action precedence (4). No new label.

### New sample

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json 712ea96a2887ebe61823d92f47cbb0af423b143c
sample seed 712ea96a2887ebe61823d92f47cbb0af423b143c from hyperthyroidism-pregnancy-structured.json (132 records)
records: THY-R134, THY-R142, THY-R144, THY-R148, THY-R152, THY-R166, THY-R184, THY-R195, THY-R201, THY-R211
analyzed segments (source-to-record): [[269, 275], [288, 292], [305, 307]]
excluded segments: [[14, 84], [319, 321]]
```

The ten pass citation, neutrality, action split, grouping, guard polarity, provenance, modality, scope, timing, relation and pattern checks. Actions are explicit and applicable conditions positive.

| ID | Lines | Basis |
|---|---|---|
| R134 | 108–110 | Instructed transition with target window and conflict retained. |
| R142 | 138–140 | Instructed screening and method, unanchored day preserved. |
| R144 | 141 | G01 second range refines R142 with explicit time point. |
| R148 | 146–148 | Single testing instruction under stated suppression guard, schedule retained. |
| R152 | 150 | G03 definition with positive result, no inferred timing. See F4 on its potential reuse. |
| R166 | 176 | G05 stable branch, interval and recurrence preserved, refines R164. |
| R184 | 203–206 | Conditional management with dose parameters, no inferred scope. |
| R195 | 222 | Maternal-result condition on neonatal test, refines R194. |
| R201 | 227–231 | Separate G25 treatment, interpreted neonatal population shares the positive guard. |
| R211 | 250 | G11 first-trimester treatment refines R155. |

Source-to-record passes. At 269–275 the measurement requirement and three fallback ranges map to R216–219, two definitions and waiver to R220–222, two management arms, testing requirement and two interpretations to R223–227. At 288–292 the conditional cord test, scheduled panel and weekly continuation map to R238–240. Line 289 describes background. At 305–307 the two compatibility statements, two limits, monitoring waiver, preference and prohibition map to R252–258. Exclusions remain valid for 14–84 terminology and 319–321 end banner. Additional checks of 252–256 physiology, 308–318 bibliography and 1–13 metadata found no hidden requirement.

### Checks and limits

Reran K1b EXECUTE §6. Corpus hashes 10/10 including the unchanged care-plan pin, THY and GBS records pass, self-test 89/89. Unmodified control passes and E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP and E-CUE each fail as intended. Batch, three-file scope, pack, 450 protected inputs, Git diff and 622-file whitespace checks pass. Reproduced §13.9 totals including 132 records, 125 distinct, 165 conditions, 25 groups (13 with shared guards), 15 ambiguities, 75 temporal records and unchanged reading-dependent counts. No full re-extraction, clinical assessment, independent replay of the optional scratch faults or runtime suite. K1b.2 remains queued.

**Verdict — changes-requested**

## Independent re-review of repair 2 — 2026-12-16

Reviewed completed extraction repair `aedeb039a1faf932bbeb00133ce9c09b5b5d4873` at the fetched branch tip. Claim `0e383a3`, baseline `857e9a4334e9329fb8cbe67b4d9581b6a424a27f`. Inspected the batch tracker, [records](../../artifacts/K1/records/hyperthyroidism-pregnancy-structured.json), [artifact](../../artifacts/K1b/K1b.1.md) §§13–14, pinned [source](../../../corpus/hyperthyroidism-pregnancy-structured.txt), locked protocol and preceding reviews.

**F4 resolved.** INT-002 instructs a check at 149. INT-007 at 186–192 covers ultrasound. INT-008 at 194–199 contains the counseling wording and no instruction to test. Neither 150 nor 198 attributes the result to a particular measurement. R183 and §13.6 now distinguish counseling from a direct requirement. Only the latter uses the same input term as R152 under §7.6. The description preserves the possible follow-up without assigning a producer and keeps the reading-dependent relation out of definitive counts under §9. Section 13.4 agrees. No new findings.

I loaded the submitted JSON and the baseline Git blob, confirmed that the description of the first ambiguity on THY-R183 (requirements index 56) differed, substituted that single value in memory and compared the full serialized objects including array order. They matched. F1–F3 remain resolved.

### Independent sample

```text
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample docs/superpowers/records/pathway-language/composition/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json aedeb039a1faf932bbeb00133ce9c09b5b5d4873
sample seed aedeb039a1faf932bbeb00133ce9c09b5b5d4873 from hyperthyroidism-pregnancy-structured.json (132 records)
records: THY-R141, THY-R158, THY-R166, THY-R182, THY-R187, THY-R192, THY-R194, THY-R235, THY-R248, THY-R250
analyzed segments (source-to-record): [[85, 134], [135, 246], [247, 251]]
excluded segments: [[14, 84], [319, 321]]
```

Record-to-source checks pass for citations, neutral wording, split and grouping, applicability, polarity, role, scope, timing, provenance, modality, relations and patterns.

| ID | Lines | Result |
|---|---|---|
| R141 | 129–131 | G24 adjustment keeps postpartum timing and leaves the target window open. |
| R158 | 154–159 | G04 severity branch keeps the source parameters together and labels inherited trimester as interpretation. |
| R166 | 176 | G05 stable branch retains the interval and repeat, refining R164. |
| R182 | 198 | G09 waiver keeps the negative result in the condition and the waiver in the modality. |
| R187 | 212–214 | Emergency protocol retains its context and day field. |
| R192 | 212–215 | G10 admission inherits the interpreted context without an added deadline. |
| R194 | 220–221 | Screening retains the infant population, schedule and other subject. |
| R235 | 281 | Definition preserves uncertainty and the treatment time qualifier, refining R169. |
| R248 | 303 | Reassessment restates R203 with the same window. |
| R250 | 300–303 | G20 treatment depends on R249 and preserves both heading scope and the recurrence arm. |

Source-to-record passes using current IDs.

- **85–134** — target and prevention R001–002, identification, monitoring, gap and schedules R129–133, transition and preference R134–135, screening, management and gap R136–138, preconception goal R139, reassessment and adjustment R140–141.
- **135–246** — screening, ranges and strategy R142–147, confirmation, alternatives and classifications with treatment R148–154, regimens, dose branches, targets and switch R155–163, monitoring intervals and indicator R164–169, surveillance, repeats and risk classification with consequence R170–175, ultrasound population, gap and schedule R176–179, counseling, waiver and therapy R180–183, symptom management and safety R184–186, emergency protocol, actions and delay R187–193, neonatal screening and repeats R194–197, consultation, referral and both treatments R198–201, postpartum assessment, differentiation and adjustment expectation R202–205, counseling, reassurance, waiver, preference and prohibition R206–210.
- **247–251** — initial therapy, transition and target R211–213. Program overview and outcome statistics add no action.
- Exclusions pass for 14–84 code tables and 319–321 end banner. Also checked 1–13 metadata, 252–256 physiology and 308–318 references.

### Targeted checks and limits

The full comparison confirms the previous targeted review still applies to all seven structural ambiguities, all 35 interpreted conditions, 37 described other patterns, the three omissions and the unresolved switch conflict. R215 retains the outer list across both symptom readings and R247 the positive prerequisite across the two qualifier scopes. No else branch. The only changed text is the non-structural ambiguity reviewed above.

Reran EXECUTE §6. All ten source pins and classifications, THY and GBS records, 89/89 self-tests, the positive control and seven expected refusals (E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP, E-CUE) passed. Batch method lock, three-file scope from 857e9a43, pack, 450 protected inputs, Git diff and 622-file whitespace checks passed. Totals agree with §14 and the prior verified summary, including 132 records, 125 distinct, 165 conditions, 25 groups, six dependencies, seven restatements, 75 refinements and zero definitive shared-evidence records.

No independent full re-extraction, clinical validation or runtime suites. K1b.2 is ready for a separate claim. No batch executed during review.

**Verdict — accepted**
