# K1b.5 — Chronic hypertension independent review

## 2026-12-19 — Initial submission

**Verdict — changes-requested**

Reviewed completed extraction `6018c7818b696833de055857f4201181367767c5` on the fetched Composition branch. Base `5f862f049fc80b58491e69bad83243045bcc9a6f`, claim `544bd6b`, expectations `9328eb6`. Verified the pre-record diff contains only tracker and artifact and that the expectations text survives byte for byte. Inspected the batch tracker, [artifact](../../artifacts/K1b/K1b.5.md), [records](../../artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json), pinned source, r3 protocol and schema, batch instructions and prior GERD relationship ruling. No submission edits.

### Blocking findings

**F1 — Later presentation activates both delivery timings.** Lines 348–350, G22–24, R146–151. Under §§2, 5.1, 6.4 and L5, preserve “or at diagnosis if presenting later” as a branch. With the row population satisfied, evaluate both expressions in each pair with the accepted oracle. For R146/147 and R148/149 use c1=true, c2=false and toggle c3 on the second member. For R150/151 use c1=c2=c3=true and toggle c4 on the second member. Each pair gives (true,false) then (true,true). The fixed-time record loses the qualification entirely. A later presentation selects the diagnosis timing, without also directing delivery at an earlier date. A refines edge cannot turn off the first action. Preserve the branch in both statements and applicability using r3, with provenance for the complementary guard. Test before, at and after each bound and an out-of-population control. Do not equate unknown timing with a known negative.

**F2 — A notification became a medication action.** Line 594, R236 and its two refines edges. The ACTION names an “IMMEDIATE medication discontinuation alert”. R236 directs immediate discontinuation and explicitly identifies it with the actions at 201/207. An alert can be issued without the medication being stopped. §§2, 4, 8.1, 11 and L3 require preserving the action and the object of the timing qualifier. Keep the alert wording and reconcile with the stated program-level exclusion. If excluded, account for it explicitly. Preserve the separate switch and counseling actions. Neither body instruction can supply an unstated action to this alert. On a scratch copy changing only R236's “immediately” to “at the next visit” still passes both the checker and §20. Add a direct check of action identity and timing.

**F3 — An optional consideration is counted as a mandatory schedule conflict.** R241 → R122, lines 599 and 322, §§4 and 7.14. At the CDS trigger a clinician can consider the suggested interval, decline it and retain the 3–4 week interval. This satisfies both texts under either reading of “biweekly”. The verifier's conflict inventory enforces an unsupported incompatibility. Remove this definitive edge and update both endpoints, pattern counts and verification. Keep the difference and both readings visible. Recheck the other two edges separately. R005/R004 has explicitly opposed severity labels and a concrete overlap. R240/R108 has different frequencies on the NST branch. State that branch and its shared scenario explicitly, without implying that the BPP alternative prescribes weekly NST.

**F4 — Initiation threshold and treatment goal are linked as the same action.** R035 → R034 at 142–143, artifact §§5, 17.3 and 20. One specifies when to initiate, the other the target. Changing the goal alone leaves the initiation decision intact. The note “target of the same treatment” establishes topical association only. §§8.1–8.2 require action identity. Removing just this edge in a scratch copy passes the locked checker but §20 reports “missing refines goal -> thr”. Correct the edge and expectation. Preserve genuine goal-to-goal links where justified. Audit the remaining refinements by action and object, including links justified only by agent name. Report any other changes and test both a spurious edge and a lost genuine refinement.

Keep original §13 predictions intact and explain corrections separately. Recompute summaries and rerun controls on the repaired records. No K1a amendment requested.

### Sample

K denotes the Composition directory.

```text
python3 -I "$K/K1b/check-batches.py" --sample "$K/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json" 6018c7818b696833de055857f4201181367767c5
sample seed 6018c7818b696833de055857f4201181367767c5 from Chronic_Hypertension_Pregnancy_Care_Pathway.json (244 records)
records: CHTN-R034, CHTN-R055, CHTN-R121, CHTN-R133, CHTN-R134, CHTN-R136, CHTN-R158, CHTN-R167, CHTN-R186, CHTN-R219
analyzed segments (source-to-record): [[11, 126], [530, 546], [578, 606]]
excluded segments: [[1, 4], [144, 146]]
```

**Record to source.** R034 keeps the slash readings and initiation cue. R055 retains trimester scope. R121 preserves baseline scan timing. R133 preserves stability and the “typically” question. R134 and R136 retain the reversed-flow and FGR context with separate hospitalization and monitoring actions. R158 keeps “may indicate”. R167 preserves the temporary route alternative under labor. R186 retains breastfeeding and preference. R219 labels the preceding sentence's documentary context as interpreted. These ten pass the sampled content checks. The separate identity audit in F4 includes R186.

**Source to record.** 11–126 maps definition and reclassification to R002–003, severity and profiles to R004–010, baseline and cardiac assessment to R011–025, secondary workup to R026–028 and risk and aspirin to R029–031. 530–546 maps renal suspicion, proteinuria criteria and testing, hepatic and platelet criteria, uric acid qualification and potassium monitoring/suspicion to R221–230. Descriptive ranges alone add no instruction. 578–606 maps aspirin order and education to R231–232, medication and goal to R233–235, alert, switch and counseling to R236–239 (F2), surveillance to R240–241 (F3), postpartum scheduling, instructions and conditional cuff to R242–244. Excluded 1–4 is front matter and 144–146 historical comparison. Checked exclusion inventory including terminology boundaries around the retained 518 note and LOINC rows, and 641–642 implementation summary. No additional missing care action identified in the sample.

**Targeted checks.** Reviewed the ambiguity inventory, eight gap records, interpretation and other-pattern inventories and reported tensions. The r3 existence cases distinguish the 201/207 and 213 unconditional readings from the 345/421/423 absent readings. Slash targets can retain uncertainty in the action text. The lab scenario modifiers describe a single row population. The individualized start at 309 qualifies timing, with no separate explicit decision about whether to test. Keep the qualifier visible. The separate acute entries are supported by “Choose ONE” and the GERD ruling. The three other labels cover 35 other-subject records, one procedure and one computed risk model. No new method exception established.

**Independent probes.** Exhaustively compared both R076 readings against population AND (any non-BP warning OR the selected BP combination on two occasions OR decreased movement after the stated bound), 32,768 assignments. Both R235 trigger readings matched population AND the selected pressure combination, 16 assignments. All passed. The three timing pairs failed the late case as above. On scratch copies §20 also allowed dropping “individualized” from R112's statement. Consider adding a qualifier-preservation control.

**Reproduction.** Clean target, authorized three-file scope, dispatcher review K1b.5. All ten source hashes and six record files pass. The pinned care-plan source has 643 LF separators and 644 logical lines because the last line lacks LF. The older prompt's 643 figure must not truncate coverage. Checker confirms 244 records and distinct requirements, 507 conditions, 40 groups, 67 separate cue citations, 55 ambiguities including 34 structural and eight omissions among the records. Relation recount agrees with 320 depends-on, 111 refines, 15 alternatives, 12 follows, 17 about and three conflicts before repair. Checker self-test 180/180, positive and seven applicable batch controls passed. Extracted §20 passed with all 26 submitted faults and clean final control. Batch and pack validators, both self-tests, lifecycle, 450 protected files, repository whitespace and base diff checks passed.

**Limits.** This is a structural review with sampling and targeted checks. I did not independently re-extract all 244 records, certify every dependency or numeric boundary, run engine suites or undertake clinical validation. K1b.6 stays queued.

## 2026-12-19 — Independent re-review of Repair 1

**Verdict — changes-requested**

Target `2a27ac12a994fcb7b1a72261e11c1fad9002417c` matched the fetched branch. Completed extraction, claim base `3991c3e22ec070cec05acecd5b31732f7dfbbd63`, claim `d98c40d`, expectations `bf1cdb6`, repair `b6db928`, reporting correction `2a27ac1`. Inspected the records delta, artifact §§13 and 22, tracker, source and r3 rules. Both original §13 and the repair expectations survive byte for byte. The three-file scope is clean.

### Repair findings

- **F1 fixed.** I independently evaluated all 32 Boolean assignments across the three paired rows with the oracle. Each pair selects the fixed timing for the population before or at the bound and diagnosis timing for later presentation. Outside the population both are false. The complementary guards carry interpreted provenance. Unknown timing was tested through completions only. No FGR guard is warranted on the separate 322 instruction.
- **F2 fixed.** R236 is retired. The implementation-level alert is accounted for in the artifact, the two switch records and counseling remain, and neither earlier discontinuation instruction is supplied by the alert. The original submission fails ACTION.
- **F3 fixed.** The discretionary ultrasound consideration no longer creates a conflict. Both readings survive. The two remaining contrasts have concrete witnesses. The NST frequency contrast concerns the prescribed schedule only on the NST branch, with no claim about BPP or test completion.
- **F4 original edge fixed, one related edge remains.** R035 no longer refines R034. I matched the 111 audit rows to all original pairs and checked the eleven removals. The postpartum/pregnancy comparison at 443 explicitly addresses the same class and its changed use. Dose and formulation details can qualify the same regimen. R231 and R240 specify the actual prescribed intervention or regimen at the planning level, without asserting administration or test completion. The appointment case below instead concerns a separate administrative step.

### R1 — Blocking, scheduling is a distinct action

**Location.** Source 418–421 and 602–604, R242 → R175, artifact §22.3 row 111, §22.9 REFINES and §22.12 item 2. PROTOCOL §§2, 8.1–8.2 require the same action. Repair assignment §§7 and 9 require checking scheduling separately from receiving care.

**Reproduction.** Take a discharged patient in both populations with no appointment scheduled. Schedule the appointment for day eight. The scheduling instruction at 604 is fulfilled and the negative trigger at 603 clears. The in-person monitoring visit at 421 remains outstanding and may never occur. Line 604 does not even specify an in-person modality. The artifact's rationale that scheduling is a means of providing a visit establishes a relationship in the workflow, insufficient for action identity. On a scratch copy deleting only this edge the checker passes but §22.9 rejects it with `missing refines CHTN-R242@604 -> CHTN-R175@421` and the stale count.

**Expected.** Retain the two records, triggers and timing. Remove this refinement, keep the comparison in prose, and update the exact inventory and totals. Do not substitute a dependency without source support. Add a negative control restoring only this link and require a specific unexpected-edge failure. A narrow repair is sufficient. No methodology amendment requested.

### O1 — Optional statement check

On a temporary copy change just R146's statement with `.replace(": 37 0/7 weeks", ": 38 0/7 weeks")`. The guard, structured timing and quoted source remain correct. Both checker and §22.9 with `--records` return pass. The submitted statement is correct. Consider checking the asserted timing separately from the qualifier and parenthetical quotation for all three fixed branches.

### Sample and verification

K denotes the Composition directory.

```text
python3 -I "$K/K1b/check-batches.py" --sample "$K/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json" 2a27ac12a994fcb7b1a72261e11c1fad9002417c
sample seed 2a27ac12a994fcb7b1a72261e11c1fad9002417c from Chronic_Hypertension_Pregnancy_Care_Pathway.json (243 records)
records: CHTN-R016, CHTN-R075, CHTN-R083, CHTN-R115, CHTN-R130, CHTN-R146, CHTN-R175, CHTN-R199, CHTN-R202, CHTN-R221
analyzed segments (source-to-record): [[134, 143], [416, 475], [530, 546]]
excluded segments: [[8, 10], [144, 146]]
```

**Record to source.** All ten sampled records pass. R016 preserves baseline ALT and heading interpretation, R075 preserves the transition after control, R083 the titration/new-symptom disjunction, R115 both qualifier scopes and R130 the FGR context and interval. R146 now preserves the complementary guard. R175 requires the in-person visit. R199 describes the high-dose gap without filling it. R202 is one safe option. R221 preserves the qualification “suggests”.

**Source to record.** 134–143 maps the benefit statement and early timing to R032–033 and separates threshold and goal in R034–035. 416–475 maps follow-up and purpose readings to R174–183, treatment threshold and goal to R184–185, breastfeeding to R186–201, contraception to R202–207, prevention to R208–217 and documentation and communication to R218–219. 530–546 retains R221–230 covering renal, proteinuria, hepatic, platelet, uric acid and potassium statements. No additional missing instruction found. Exclusions 8–10 and 144–146 describe prior guideline changes. Earlier exclusion review including coding tables and the closing summary stands.

**Targeted regression.** The record delta matches §22.7. All eight omissions, structural ambiguity inventory and other labels remain as in round one. The new interpreted conditions concern the three timing complements. R241 retains interval uncertainty. Checked conflict and refinement inventories and the original compound-branch findings. No independent re-extraction of every record, engine run or clinical validation.

**Checks.** Dispatcher and scope pass. Ten source hashes and six record files pass. Repaired totals are 243 records, 508 conditions, 40 groups, 100 refinements and two conflict links. Checker self-test 180/180, unmodified and seven applicable batch controls pass. Ran §22.9 under normal and optimized Python with identical output, 51 faults caught and all original F1–F4 rejected by specific checks. A duplicate follows edge was also caught. Batch and pack checks, self-tests, lifecycle, 450 protected files, whitespace and diff checks pass. K1b.6 remains queued.

## 2026-12-20 — Independent re-review of Repair 2

**Verdict — accepted**

Reviewed the completed extraction at fetched commit `91cb4eb5920014312a067bc094f962aec20da8b7`, base `10f0a4c24d5ec13346ba602198572673680f5f7f`, claim `c5a08bf`, predictions `21b701e`. Inspected the three-file scope, records, tracker, artifact §23, assigned source and accepted r3 review requirements. The pre-repair diff contains only tracker and artifact. The three sets of expectations from 9328eb6, bf1cdb6 and 21b701e remain intact.

### Findings closed

- **R1 resolved.** Removed the single R242 → R175 refinement from a parsed copy of 2a27ac1 and obtained exact equality with the submitted document. The schedule instruction at 604 and the in-person visit requirement at 421 retain their separate triggers and timing. No substitute relation was added. I counted 99 refinements, 320 dependencies, 17 about, 15 alternatives, 12 follows and two conflicts. Restoring the edge while dropping a valid one fails the inventory check even with 99 edges.
- **O1 resolved.** On three separate temporary copies I changed only the asserted time after the colon. R146 and R148 changed from 37 to 38 weeks and R150 from 34 0/7 to 34 2/7. Each returned exit 1 with ASSERTED naming the record, changed value and correct source value. The guard, embedded quotation and structured timing remained intact.
- **Earlier F1–F4 remain resolved.** §23.8 rejected the original 6018c78 on the three overlapping timing pairs, alert action, optional consideration conflict and target/threshold link. It rejected 2a27ac1 for the scheduling link and corresponding count only. No new blocking findings or owner decisions.

### Sample

K denotes the Composition directory.

```text
python3 -I "$K/K1b/check-batches.py" --sample "$K/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json" 91cb4eb5920014312a067bc094f962aec20da8b7
sample seed 91cb4eb5920014312a067bc094f962aec20da8b7 from Chronic_Hypertension_Pregnancy_Care_Pathway.json (243 records)
records: CHTN-R097, CHTN-R100, CHTN-R109, CHTN-R136, CHTN-R185, CHTN-R190, CHTN-R193, CHTN-R195, CHTN-R202, CHTN-R203
analyzed segments (source-to-record): [[11, 126], [134, 143], [578, 606]]
excluded segments: [[547, 577], [643, 644]]
```

**Record to source.** All ten pass. R097 retains the AST/ALT wording and minimum frequency, R100 the inpatient condition, R109 the medication exclusion and BPP alternative, R136 the monitoring requirement and FGR scope, R185 the long-term postpartum target. R190, R193 and R195 preserve the three different breastfeeding table columns. R202 and R203 preserve separate options from the same line.

**Source to record.** 11–126 maps definition, reclassification and severity to R002–010, baseline investigations and cardiac assessment to R011–025, secondary workup to R026–028 and aspirin risk criteria and regimen to R029–031. 134–143 maps benefit and timing to R032–033 and separates threshold and goal in R034–035. 578–606 maps aspirin and education to R231–232, medication and goal to R233–235, switches and counseling to R237–239, surveillance to R240–241 and scheduling, instructions and cuff to R242–244. Alert firing is explicitly accounted for as implementation content. Excluded 547–577 is code reference and 643–644 is preparation metadata. No missed instruction found in the sample.

**Targeted checks.** The exact single-edge comparison preserves the previous review of all ambiguities, omission and interpretation records, other labels, conflict pairs, compound guards and exclusions. Rechecked the split surveillance row at 277, NST/BPP choice at 307 and boundaries around 518 and 641. No previously reviewed evidence changed.

**Verification.** Both isolated and optimized Python runs of §23.8 exited 0 with identical output. All 67 faults and 12 verifier controls behaved as expected. The locked checker accepted 47 of those faults. Scope, ten corpus hashes, six record files, checker self-test 180/180, positive and seven applicable negative batch controls, batch and pack validators and self-tests, lifecycle, 450 protected files, repository whitespace and base diff checks passed. Confirmed 243 distinct records, 508 conditions and 40 groups.

**Limits.** V7 tests the six statements at 348–350 using their current formats. Unknown timing is checked through Boolean completions. This was a structural re-review without a new full extraction, engine suite or clinical validation. K1b.6 is ready and unclaimed.
