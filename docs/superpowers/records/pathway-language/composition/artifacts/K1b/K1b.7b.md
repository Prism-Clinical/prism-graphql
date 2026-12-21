# K1b.7b — Prenatal monitoring and laboratory surveillance (lines 383–550 of `hypertensive-disorders-pregnancy-care-pathway.txt`)

Status requested: in-review (at submission). Batch: K1b.7b, part of the subdivided source K1b.7. Source: `hypertensive-disorders-pregnancy-care-pathway.txt`, SHA-256 `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e`. Prefix: `HDP`. IDs `HDP-R230`–`HDP-R339`. Records file: `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json`.
Pre-claim commit: `d58a8f71ab03f790b8f75a37d528db451c3ae6d3`. Claim commit: `01258fbb43b6d6e74c711eebbc871b061e117028`. Date: 2026-12-21. Method: PROTOCOL.md r3, `k1-records/3`.

## Expectations

These expectations were written from source lines 383–550, PROTOCOL r3, the accepted K1b.7a records and its ledger. They were written before any K1b.7b record existed, whether in the repository or in a temporary file. No checker, verifier or record output for this part was used.

They are immutable after their commit (EXECUTE §9.3). A wrong prediction stays here and is explained under §P5 "Prediction deviations".

**Notation.**

- An expected record is named `E` + its first source line, with a letter where one line gives several (`E392a`). An omission is `O` + line. These names are neutral: they are not record IDs.
- Conditions are named by the keys of block `k1b7b-conditions`. Each key is a condition definition with a role, a scope, a temporal flag, a cited line and cited words. The key order in a record's row is its `c1, c2, …` order.
- `T`/`F` are absolute expected values. Where a record has several readings, the values are given in reading order.
- "UNCOND" and "absent" are the r3 existence readings.
- A condition is always written as its positive finding; `not` carries absence.

### E.1 Conventions expected for this range

1. **Clinical-status headings are inherited conditions.** Each block header (391, 395, 400, 406, 485, 490, 495, 516, 522) names the population its bullets apply to. Its words become conditions on every bullet below it. The group declares them as `shared` where every member carries them. "Normal BP (No Hypertension)" (391) is `not` hypertension, with hypertension as an exclusion. The parenthetical gives the operative words.
2. **Parallel populations are not refinements.** Blocks for different clinical statuses (for example daily home BP at 397 and 402) state the action for disjoint or differently named populations. They are recorded separately, and no `refines` links them (Risk A).
   - `refines` is used only where the later record narrows the same action of an earlier record for a population or setting contained in it, or adds detail to it. Examples: serial labs (486, 491) narrow "weekly laboratory assessment" (404) for the same population, and home technique (416) narrows the general technique of 43–44.
3. **"WITHOUT Severe Features" after two coordinated classes (400, 516).** The qualifier follows the second item. K1b.7a E.1 rule 5 makes that open, so two readings are kept:
   - A: it governs both classes, `(g and not s) or p`;
   - B: it governs preeclampsia only, `g or p`.
   Here `p` is the named class "preeclampsia without severe features" and `s` is "severe features" applied to gestational hypertension. Reading A is `(g or PE) and not SF` rewritten so that `p` names the 7a class exactly. "Gestational Hypertension (No Severe Features)" (485) is settled: the parenthesis attaches to one item.
4. **Slash.** A BP pair joined by `/` inside a condition is an open connective: `or`/`and` (418). A slash in a ratio name (`protein/creatinine`, `systolic/diastolic ratio`), in a unit (`mg/dL`, `mg/mg`) or in a test list inside an action (`AST/ALT`, `Hemoglobin/hematocrit`) is not a condition connective.
   - A slash inside an action's test list, or inside the content of an instruction (403), is recorded as a non-structural ambiguity: no condition changes.
5. **Trailing qualifiers (K1b.7a E.1 rule 5).** "with symptoms" (418) follows the third of three alternatives. Whether it governs only "≥140/90" or all three is open. It is crossed with the slash in one structural ambiguity: 4 readings.
   - A leading adjective before two separate nouns is open: "Increased systolic/diastolic ratio or pulsatility index", 539.
   - A leading adjective before one shared head noun is settled: "Absent or reversed end-diastolic flow", 546.
   - A shared measure after "AST or ALT" is settled, as K1b.7a R124 settled 161: `AST >2× baseline` or `ALT >2× baseline`, 505.
6. **A trigger inside instructed content is not a guard.** At 403, "Instruct patient to report immediately if BP ≥160/110 mmHg or symptoms develop", the record's action is the instruction. The trigger is what the patient is taught, so it stays in the statement and creates no condition.
   - At 418 the numbered item is addressed to the patient ("Report to provider immediately if: …"). There the report is the action, and its thresholds are conditions.
7. **Lead-in 427.** "When hypertension is first identified or when preeclampsia is suspected, obtain comprehensive baseline laboratory panel:" supplies two conditions joined by the stated `or` (`fi or ps`). They go on every instructed test record of 3.2 (429–477), and the modality is `instructed` (imperative "obtain").
   - Definitional parentheticals inside a test bullet (430, 432, 436, 443, 444, 450, 463, 469, 475) are separate definitional records. They do not inherit the timing of the lead-in: a threshold's meaning does not depend on when the panel is drawn.
   - The 3.2 list groups therefore declare no shared condition.
8. **Panel headings.** "Complete Blood Count with Platelets:", "Comprehensive Metabolic Panel:", "Hepatic Function Panel:" and "Proteinuria Quantification:" are organizational headings: section only. Each bullet names the test that is obtained.
   - "Lactate Dehydrogenase (LDH):" (448) and "Serum Uric Acid (Optional):" (453) name a single test, so the heading line itself is that test's record.
9. **Delivery indications (502, 543).** "Indications for Delivery …:" lists findings that each indicate delivery. Each bullet is one `definitional` record with cue "Indications" (closest listed synonym `indicates`), cited by `modalitySource`.
   - "(Regardless of Gestational Age)" and "(especially if ≥34 weeks)" stay in the statement. They add no condition: one removes a condition, the other emphasises without changing the outcome (as K1b.7a R142 "Especially if").
   - Each bullet is its own record, so no enumeration ambiguity arises across bullets (K1b.7a R133–R140, R144–R151 precedent).
10. **No `follows` from a test schedule to an indication.** The indications (503–508, 544–549) and the Doppler interpretations (540–541) read test results. The source names the kind of test, but not which scheduled record produces the result. Several records in this part, for different populations, direct each test, and later parts may direct them too.
    - A `follows` edge would choose a producer the source does not name, so none is recorded (Risk E). The result stays a condition of the indication.
11. **`depends-on` producers.** A consumer depends on every record whose defined term is exactly the class its condition names (K1b.7a E.1 rule 8). The producer sets are:
    - hypertension → `HDP-R108`;
    - chronic hypertension → `HDP-R111`, `HDP-R112`;
    - gestational hypertension → `HDP-R001`, `HDP-R113`, `HDP-R114`;
    - preeclampsia → `HDP-R002`;
    - preeclampsia without severe features → `HDP-R116`, `HDP-R117`;
    - preeclampsia with severe features → `HDP-R118`, `HDP-R119`;
    - severe features → `HDP-R003`, `HDP-R120`;
    - HELLP syndrome → `HDP-R095`, `HDP-R123`, `HDP-R124`.

    These are not producers: "suspected" states ("preeclampsia is suspected", "hemolysis suspected", "growth restriction suspected"); "well-controlled", "stable", "unstable", "expectant management" (see E.9); and test results.
12. **Repeated assessment (§7.11).** The analyst pattern goes on a record only when the record itself asks for an assessment, observation or test to recur or continue: a stated frequency, "daily", "continuous", or "at visits" on an assessment action.
    - Not on: the record of a measurement technique; recording or bringing a log; a single baseline panel test, even one worded "monitor for" (438); a confirmation (475); a prohibition on repeating (479, 492); a setting (407a, 488, 493, 498); a descriptive report of practice (523b); a statement of importance (527b).
    - Visit-frequency records under "BLOOD PRESSURE MONITORING PROTOCOLS / Frequency by Clinical Status" (387, 389) are BP assessments recurring at the visits, so they carry it.
    - Continuous monitoring that the record directs (407b, 410a) is an observation that "continues over a period" (§7.11 definition): it carries the pattern.
    - The descriptive "many centers perform continuous monitoring" (523b) does not, because it directs nothing.
13. **Cues outside the §4 table** (reported with the closest listed synonym):
    - "critical" (413, 527) → `recommended`, as accepted in K1b.5 ("Early initiation is critical");
    - "not routinely required" (393, 520) → `not-required` ("do not require");
    - "=" (430) → `definitional` ("means");
    - "indicate" (432) → `definitional` ("indicates");
    - "Elevated" (436) → `definitional` ("is defined as");
    - "is" (443, 444) → `definitional` ("constitutes");
    - "criterion" (450) → `definitional` (accepted 7a "Criteria");
    - "Optional" (453) → `permitted` ("may");
    - "Not required" (456) → `not-required`;
    - "no" (462) → `not-required` ("no X");
    - "is diagnostic" (463, 469) → `definitional` ("indicates");
    - "Gold standard" (468) → `recommended` (listed);
    - "least preferred" (473) → `discouraged` ("less preferred");
    - "suggests" (475) → `definitional` (7a E.1 rule 10);
    - "Indications" (502, 543) → `definitional`;
    - "Interpretation" (537) → `definitional` ("means");
    - "consideration" (541) → `permitted` (accepted 7a R170).

### E.2 Expected coverage

```text k1b7b-coverage
383-420
421-424 terminology-reference
425-432
433-433 terminology-reference
434-439
440-440 terminology-reference
441-444
445-445 background
446-446 terminology-reference
447-448
449-449 background
450-450
451-451 terminology-reference
452-453
454-455 background
456-456
457-457 terminology-reference
458-463
464-464 terminology-reference
465-465 background
466-469
470-470 background
471-471 terminology-reference
472-475
476-476 background
477-477 terminology-reference
478-499
500-500 rationale-evidence
501-511
512-512 background
513-528
529-535 terminology-reference
536-550
```

**Why each excluded segment directs nothing.** Every excluded line was read word by word.

- **421–423** are CPT codes. The word "monitoring" names the coded service.
- **433, 440, 446, 451, 457, 464, 471, 477** are LOINC codes.
- **445** "Both may be elevated in HELLP syndrome (often >70 U/L)". "may" states a possibility.
- **449** "Marker of hemolysis and tissue damage" describes LDH.
- **454** "Historically used; elevated in preeclampsia (>5.5-6 mg/dL)" describes past use and a finding.
- **455** "May help differentiate superimposed preeclampsia from chronic hypertension exacerbation". "May help" states a possible use, not a permission. No requirement uses the differentiation. This is a judgment to be challenged.
- **465** "Results available within hours" states a property.
- **470** "May be inaccurate if incomplete collection" states a possibility.
- **476** "High false-positive rate (…)" states a property.
- **500** "Rationale: … may prompt delivery or intensification of management" is labelled rationale. Its "may prompt" reports a consequence.
- **512** "The goal of fetal testing is …" states the goal.
- **529–535** are CPT codes. 534 gives 76815 for "Limited obstetric ultrasound", the code 531 gives for "Biophysical profile without NST". This is reported as a source inconsistency and is not corrected.

Analyzed lines with no record of their own:

- banners: 383–385;
- headings: 384, 387, 389, 391, 395, 400, 406, 412, 425, 429, 435, 442, 459, 461 (it is also E461), 481, 485, 490, 495, 502, 510, 514, 516, 522, 537, 543;
- lead-ins: 427, 483;
- blank lines.

391, 395, 400, 406, 412, 427, 485, 490, 495, 516 and 522 are cited by conditions. 502, 537 and 543 are cited by `modalitySource`.

Line 483, "Frequency of repeat testing depends on disease severity and clinical course:", introduces the lists. It adds no condition beyond the headings below it.

### E.3 Expected records, modality, conditions and logic

Block `k1b7b-records` gives, for each expected record:

- name;
- cited lines;
- the excerpt's first words;
- its order among records with the same citation;
- modality;
- cue (`-` for none);
- `modalitySource` line (`-` for none);
- group (a neutral letter code);
- flags (`RA` repeated-assessment, `PS` other/procedure-specification, `I` interpretation provenance, `O` omission);
- condition keys in `c1…` order.

```text k1b7b-records
E392a|392-392|- Every prenatal visit per standard schedule|1|instructed|-|-|A1|RA|n a28
E392b|392-392|- Every prenatal visit per standard schedule|2|instructed|-|-|A1|RA|n a2836
E392c|392-392|- Every prenatal visit per standard schedule|3|instructed|-|-|A1|RA|n a36
E393|393-393|- Home BP monitoring not routinely required|1|not-required|not routinely required|-|A1|-|n
E396|396-396|- Every 1-2 weeks office visits|1|instructed|-|-|A2|RA|ch wc
E397a|397-397|- Daily home BP monitoring with log review|1|instructed|-|-|A2|RA|ch wc
E397b|397-397|- Daily home BP monitoring with log review|2|instructed|-|-|A2|RA|ch wc
E398|398-398|- Weekly laboratory monitoring|1|instructed|-|-|A2|RA|ch wc
O398|398-398|- Weekly laboratory monitoring|2|unspecified|-|-|A2|O|
E401a|401-401|- Minimum weekly office visits|1|instructed|-|-|A3|RA|g4 p4 s4
E401b|401-401|- Minimum weekly office visits|2|permitted|may|-|A3|RA|g4 p4 s4 j401
E402|402-402|- Daily home BP monitoring with patient-reported|1|instructed|-|-|A3|RA|g4 p4 s4
E403|403-403|- Instruct patient to report immediately|1|instructed|-|-|A3|-|g4 p4 s4
E404|404-404|- Weekly laboratory assessment|1|instructed|-|-|A3|RA|g4 p4 s4
E407a|407-407|- Inpatient management at tertiary care facility|1|instructed|-|-|A4|-|e406 m406
E407b|407-407|- Inpatient management at tertiary care facility|2|instructed|-|-|A4|RA|e406 m406
E408a|408-408|- BP every 2-4 hours minimum|1|instructed|-|-|A4|RA|e406 m406
E408b|408-408|- BP every 2-4 hours minimum|2|instructed|-|-|A4|RA|e406 m406 u408
E409|409-409|- Laboratory testing at least every 12 hours|1|instructed|-|-|A4|RA|e406 m406
E410a|410-410|- Continuous fetal monitoring or minimum daily NST|1|instructed|-|-|A4|RA|e406 m406
E410b|410-410|- Continuous fetal monitoring or minimum daily NST|2|instructed|-|-|A4|RA|e406 m406
E413|413-413|Patient education is critical|1|recommended|critical|-|A5|-|h
E414a|414-414|1. Use validated automated BP device|1|instructed|-|-|A5|PS|h
E414b|414-414|1. Use validated automated BP device|2|instructed|-|-|A5|-|h
E414c|414-414|1. Use validated automated BP device|3|recommended|preferred|-|A5|PS|h
E415|415-415|2. Measure at same time daily|1|instructed|-|-|A5|RA|h
E416a|416-416|3. Proper technique|1|instructed|-|-|A5|PS|h
E416b|416-416|3. Proper technique|2|instructed|-|-|A5|PS|h
E416c|416-416|3. Proper technique|3|instructed|-|-|A5|PS|h
E417|417-417|4. Record all readings with date and time|1|instructed|-|-|A5|-|h
E418|418-418|5. Report to provider immediately if|1|instructed|-|-|A5|-|h s160 d110 s140 d90 sym
E419|419-419|6. Bring BP log to all prenatal visits|1|instructed|-|-|A5|-|h
E430|430-430|- Platelet count: Screen for thrombocytopenia|1|instructed|-|-|B1|-|fi ps
E430d|430-430|- Platelet count: Screen for thrombocytopenia|2|definitional|=|-|B1|-|plt430
E431|431-431|- Hemoglobin/hematocrit|1|instructed|-|-|B1|-|fi ps
E432|432-432|- Peripheral smear if hemolysis suspected|1|instructed|-|-|B1|-|fi ps hs
E432d|432-432|- Peripheral smear if hemolysis suspected|2|definitional|indicate|-|B1|-|sch
E436|436-436|- Serum creatinine|1|instructed|-|-|B2|-|fi ps
E436d|436-436|- Serum creatinine|2|definitional|Elevated|-|B2|-|cr436 db436
E437|437-437|- Blood urea nitrogen (BUN)|1|instructed|-|-|B2|-|fi ps
E438|438-438|- Electrolytes: Monitor for complications|1|instructed|-|-|B2|-|fi ps
E439|439-439|- Glucose: Assess metabolic status|1|instructed|-|-|B2|-|fi ps
E443|443-443|- Aspartate aminotransferase (AST)|1|instructed|-|-|B3|-|fi ps
E443d|443-443|- Aspartate aminotransferase (AST)|2|definitional|is|-|B3|-|ast443
E444|444-444|- Alanine aminotransferase (ALT)|1|instructed|-|-|B3|-|fi ps
E444d|444-444|- Alanine aminotransferase (ALT)|2|definitional|is|-|B3|-|alt444
E448|448-448|Lactate Dehydrogenase (LDH)|1|instructed|-|-|B8|-|fi ps
E450|450-450|- Elevated in HELLP syndrome|1|definitional|criterion|-|B8|-|ldh450
E453|453-453|Serum Uric Acid (Optional)|1|permitted|Optional|-|B4|-|fi ps
E456|456-456|- Not required for diagnosis|1|not-required|Not required|-|B4|-|dx456 mg456
E461|461-461|Option 1 - Spot Urine Protein/Creatinine Ratio|1|recommended|preferred|-|B5|-|fi ps
E462a|462-462|- Random urine sample|1|instructed|-|-|B5|PS|
E462b|462-462|- Random urine sample|2|not-required|no|-|B5|-|
E463|463-463|- Ratio ≥0.3 mg/mg is diagnostic|1|definitional|is diagnostic|-|B5|-|r463
E467|467-468|Option 2 - 24-Hour Urine Protein Collection|1|recommended|Gold standard|-|B6|-|fi ps
E469|469-469|- ≥300 mg in 24 hours is diagnostic|1|definitional|is diagnostic|-|B6|-|u469
E473|473-474|Option 3 - Urine Dipstick (least preferred)|1|discouraged|least preferred|-|B7|-|fi ps qu
E475a|475-475|- ≥2+ suggests significant proteinuria|1|definitional|suggests|-|B7|-|dip
E475b|475-475|- ≥2+ suggests significant proteinuria|2|required|requires|-|B7|-|dip
O475|475-475|- ≥2+ suggests significant proteinuria|3|unspecified|-|-|B7|O|
E479|479-479|Do not repeat protein quantification|1|prohibited|Do not|-|-|-|dx479
E486a|486-486|- Weekly: CBC with platelets|1|instructed|-|-|C1|RA|g485 s485
E486b|486-486|- Weekly: CBC with platelets|2|instructed|-|-|C1|RA|g485 s485
E486c|486-486|- Weekly: CBC with platelets|3|instructed|-|-|C1|RA|g485 s485
E486d|486-486|- Weekly: CBC with platelets|4|instructed|-|-|C1|RA|g485 s485
E487|487-487|- Weekly: Spot urine protein/creatinine ratio|1|instructed|-|-|C1|RA|g485 s485
E488|488-488|- Can perform as outpatient|1|permitted|Can|-|C1|I|g485 s485
E491a|491-491|- Weekly: CBC with platelets, creatinine, AST/ALT|1|instructed|-|-|C2|RA|p490
E491b|491-491|- Weekly: CBC with platelets, creatinine, AST/ALT|2|instructed|-|-|C2|RA|p490
E491c|491-491|- Weekly: CBC with platelets, creatinine, AST/ALT|3|instructed|-|-|C2|RA|p490
E492|492-492|- Do NOT repeat proteinuria|1|prohibited|Do NOT|-|C2|-|p490
E493|493-493|- Outpatient monitoring acceptable if stable|1|permitted|acceptable|-|C2|-|p490 st493
E496a|496-496|- Every 12 hours minimum|1|instructed|-|-|C3|RA|e495 m495
E496b|496-496|- Every 12 hours minimum|2|instructed|-|-|C3|RA|e495 m495
E496c|496-496|- Every 12 hours minimum|3|instructed|-|-|C3|RA|e495 m495
E496d|496-496|- Every 12 hours minimum|4|instructed|-|-|C3|RA|e495 m495
E497a|497-497|- Daily: Visual symptoms and urine output|1|instructed|-|-|C3|RA|e495 m495
E497b|497-497|- Daily: Visual symptoms and urine output|2|instructed|-|-|C3|RA|e495 m495
E498|498-498|- Requires inpatient hospitalization|1|required|Requires|-|C3|-|e495 m495
E503|503-503|- Platelet count <100,000/μL with downward|1|definitional|Indications|502|C4|-|plt503 tr503
E504|504-504|- Progressive thrombocytopenia|1|definitional|Indications|502|C4|-|pt504
E505|505-505|- AST or ALT >2× baseline|1|definitional|Indications|502|C4|-|ast505 alt505 abs505
E506|506-506|- Creatinine >1.1 mg/dL or doubling|1|definitional|Indications|502|C4|-|cr506 db506
E507|507-507|- LDH ≥600 IU/L (HELLP syndrome)|1|definitional|Indications|502|C4|-|ldh507 hl507
E508|508-508|- Development of disseminated intravascular|1|definitional|Indications|502|C4|-|dic508
E517|517-517|- Non-stress test (NST): 1-2 times per week|1|instructed|-|-|D1|RA|g516 p516 s516
E518|518-518|- Amniotic fluid volume assessment: Weekly|1|instructed|-|-|D1|RA|g516 p516 s516
E519|519-519|- Fetal growth ultrasound: Every 3-4 weeks|1|instructed|-|-|D1|RA|g516 p516 s516
E520|520-520|- Umbilical artery Doppler: Not routinely required|1|not-required|Not routinely required|-|D1|-|g516 p516 s516 fgr520
E523a|523-523|- NST: At least daily|1|instructed|-|-|D2|RA|e522 m522 w522
E523b|523-523|- NST: At least daily|2|descriptive|-|-|D2|-|e522 m522 w522
E524|524-524|- Biophysical profile (BPP): Twice weekly|1|instructed|-|-|D2|RA|e522 m522 w522
E525|525-525|- Amniotic fluid volume: Twice weekly minimum|1|instructed|-|-|D2|RA|e522 m522 w522
E526|526-526|- Fetal growth ultrasound: Every 2-3 weeks|1|instructed|-|-|D2|RA|e522 m522 w522
E527a|527-527|- Umbilical artery Doppler: At least weekly|1|instructed|-|-|D2|RA|e522 m522 w522
E527b|527-527|- Umbilical artery Doppler: At least weekly|2|recommended|critical|-|D2|-|e522 m522 w522 eo527 fg527
E538|538-538|- Normal: Forward flow|1|definitional|Interpretation|537|D3|-|ff538
E539|539-539|- Elevated resistance|1|definitional|Interpretation|537|D3|-|inc539 sd539 pi539
E540a|540-540|- Absent end-diastolic flow|1|definitional|Interpretation|537|D3|-|ae540
E540b|540-540|- Absent end-diastolic flow|2|permitted|consider|-|D3|-|ae540 ga540 j540
E541a|541-541|- Reversed end-diastolic flow|1|definitional|Interpretation|537|D3|-|re541
E541b|541-541|- Reversed end-diastolic flow|2|permitted|consideration|-|D3|-|re541 j541
E544|544-544|- Non-reassuring fetal heart rate pattern|1|definitional|Indications|543|D4|-|nr544 rl544 av544 pd544
E545|545-545|- Biophysical profile score ≤4|1|definitional|Indications|543|D4|-|bpp545
E546|546-546|- Absent or reversed end-diastolic flow|1|definitional|Indications|543|D4|-|ab546 rv546
E547|547-547|- Severe oligohydramnios|1|definitional|Indications|543|D4|-|so547 mvp547 afi547
E548|548-548|- Estimated fetal weight <5th percentile|1|definitional|Indications|543|D4|-|efw548 ad548
E549|549-549|- Intrauterine fetal demise|1|definitional|Indications|543|D4|-|iufd549
```

108 expected records: 106 requirements and 2 omissions. The block `HDP-R230`–`HDP-R339` holds 110 IDs, so 108 leaves 2 unused. This is reported as a planning observation: a repair that adds records here has little room.

**Actions and splits** (the action each record keeps; anything not listed is the line's whole bullet):

- **392a/b/c:** BP monitoring at every prenatal visit per standard schedule, split by the three gestational-age bands of the parenthetical. Each band has its own condition and frequency (Risk A).
- **393:** home BP monitoring is not routinely required.
- **396:** office visits (BP monitoring) every 1–2 weeks.
- **397a:** daily home BP monitoring.
- **397b:** log review at visits. This is a different action, by the clinician, at a different time.
- **398:** weekly laboratory monitoring.
- **O398:** "(see below)" points to no entry for chronic hypertension in 3.2–3.3. The source does not state which tests are included.
- **401a:** office visits at least weekly. **401b:** may increase to twice weekly, based on clinical course (a frequency change with its trigger).
- **402:** daily home BP monitoring with patient-reported values. One action: "patient-reported" says how the values arrive.
- **403:** instruct the patient to report immediately if BP ≥160/110 mmHg or symptoms develop.
- **404:** weekly laboratory assessment.
- **407a:** inpatient management at a tertiary care facility. **407b:** continuous monitoring.
- **408a:** BP every 2–4 hours minimum. **408b:** more frequent BP if unstable (a frequency change with its trigger).
- **409:** laboratory testing at least every 12 hours.
- **410a:** continuous fetal monitoring. **410b:** minimum daily NST, its alternative ("or").
- **413:** patient education (for accurate home readings) is critical.
- **414a:** use a validated automated BP device. **414b:** provide specific (device) recommendations. **414c:** upper arm cuffs preferred over wrist.
- **415:** measure at the same time daily (morning before medications, evening before dinner).
- **416a:** empty bladder. **416b:** 10-minute seated rest. **416c:** back supported, feet flat, arm supported at heart level. This follows the 7a split of 43/44.
- **417:** record all readings with date and time.
- **418:** report to the provider immediately if the thresholds are met.
- **419:** bring the BP log to all prenatal visits.
- **430:** platelet count, to screen for thrombocytopenia. **430d:** platelet count <100,000/μL is a severe feature.
- **431:** hemoglobin/hematocrit as the baseline for comparison. "hemoconcentration may indicate volume depletion" is kept as the stated description.
- **432:** peripheral smear if hemolysis is suspected. **432d:** schistocytes indicate microangiopathic hemolysis.
- **436:** serum creatinine. **436d:** creatinine is elevated if >1.1 mg/dL or doubling of baseline (severe feature).
- **437:** BUN (description "Elevated in renal dysfunction" kept). **438:** electrolytes, to monitor for complications of therapy. **439:** glucose, to assess metabolic status.
- **443/444:** AST; ALT. **443d/444d:** >2× ULN is a severe feature. 443 keeps "(typically ULN ~35 U/L)" in the statement.
- **448:** LDH. **450:** LDH elevated in HELLP syndrome, with ≥600 IU/L as the diagnostic criterion.
- **453:** serum uric acid is optional. **456:** it is not required for diagnosis or management decisions.
- **461:** spot urine protein/creatinine ratio, preferred for convenience. **462a:** random urine sample. **462b:** no timed collection required. **463:** ratio ≥0.3 mg/mg is diagnostic for preeclampsia.
- **467:** 24-hour urine protein collection, gold standard but cumbersome for patients (cited 467–468). **469:** ≥300 mg in 24 hours is diagnostic.
- **473:** urine dipstick, least preferred, only if quantitative methods unavailable (cited 473–474). **475a:** ≥2+ suggests significant proteinuria. **475b:** a ≥2+ result requires confirmation. **O475:** the confirmation method is not stated.
- **479:** do not repeat protein quantification once diagnosis is established.
  - The first two sentences of 479 are the rationale and are kept in notes.
  - "Once preeclampsia is diagnosed" supplies the antecedent of "diagnosis": interpretation.
- **486a–d:** weekly CBC with platelets; creatinine; AST/ALT; LDH.
- **487:** weekly spot urine protein/creatinine ratio (to monitor for progression to preeclampsia).
- **488:** the testing can be performed as an outpatient. The object is supplied from the heading: interpretation.
- **491a–c:** weekly CBC with platelets; creatinine; AST/ALT.
- **492:** do not repeat proteinuria. "(no clinical value once diagnosis made)" is rationale.
- **493:** outpatient monitoring acceptable if stable.
- **496a–d:** every 12 hours minimum: CBC with platelets; creatinine; AST/ALT; LDH.
- **497a:** daily visual symptoms monitoring. **497b:** daily urine output monitoring.
- **498:** requires inpatient hospitalization at a tertiary center.
- **503–508:** one laboratory-based delivery indication each.
- **517:** NST 1–2 times per week starting at diagnosis.
- **518:** amniotic fluid volume assessment weekly. The method "(by ultrasound, amniotic fluid index or maximum vertical pocket)" is action content.
- **519:** fetal growth ultrasound every 3–4 weeks.
- **520:** UA Doppler not routinely required unless growth restriction is suspected.
- **523a:** NST at least daily. **523b:** many centers perform continuous monitoring (descriptive).
- **524:** BPP twice weekly. **525:** amniotic fluid volume twice weekly minimum. **526:** fetal growth ultrasound every 2–3 weeks.
- **527a:** UA Doppler at least weekly. **527b:** UA Doppler is critical for early-onset preeclampsia and suspected FGR.
- **538/539/540a/541a:** what each Doppler finding means.
- **540b:** consider delivery if absent end-diastolic flow and ≥34 weeks.
- **541b:** strong consideration for delivery regardless of gestational age.
- **544–549:** one fetal delivery indication each.

**Conditions** (key | role | scope | temporal | line | cited words | meaning):

```text k1b7b-conditions
n|exclusion|unspecified|F|391|No Hypertension|hypertension
a28|indication|current-episode|T|392|until 28 weeks|until 28 weeks
a2836|indication|current-episode|T|392|28-36 weeks|28-36 weeks
a36|indication|current-episode|T|392|≥36 weeks|≥36 weeks
ch|indication|unspecified|F|395|Chronic Hypertension|chronic hypertension
wc|indication|unspecified|F|395|Well-Controlled|well-controlled
g4|indication|unspecified|F|400|Gestational Hypertension|gestational hypertension
p4|indication|unspecified|F|400|Preeclampsia WITHOUT Severe Features|preeclampsia without severe features
s4|exclusion|unspecified|F|400|WITHOUT Severe Features|severe features
j401|judgment|unspecified|F|401|based on clinical course|clinical course
e406|indication|unspecified|F|406|Preeclampsia WITH Severe Features|preeclampsia with severe features
m406|indication|unspecified|F|406|Expectant Management|expectant management
u408|indication|unspecified|F|408|if unstable|unstable
h|indication|unspecified|F|412|Home Blood Pressure Monitoring|home blood pressure monitoring
s160|indication|unspecified|F|418|Systolic ≥160|systolic ≥160
d110|indication|unspecified|F|418|diastolic ≥110|diastolic ≥110
s140|indication|unspecified|F|418|≥140|systolic ≥140
d90|indication|unspecified|F|418|/90|diastolic ≥90
sym|indication|unspecified|F|418|with symptoms|symptoms
fi|indication|point-of-care|T|427|hypertension is first identified|hypertension first identified
ps|indication|point-of-care|T|427|preeclampsia is suspected|preeclampsia suspected
plt430|indication|unspecified|F|430|<100,000/μL|platelet count <100,000/μL
hs|indication|unspecified|F|432|hemolysis suspected|hemolysis suspected
sch|indication|unspecified|F|432|schistocytes|schistocytes
cr436|indication|unspecified|F|436|>1.1 mg/dL|serum creatinine >1.1 mg/dL
db436|indication|unspecified|F|436|doubling of baseline|doubling of baseline serum creatinine
ast443|indication|unspecified|F|443|>2× ULN|AST >2× ULN
alt444|indication|unspecified|F|444|>2× ULN|ALT >2× ULN
ldh450|indication|unspecified|F|450|≥600 IU/L|LDH ≥600 IU/L
dx456|indication|unspecified|F|456|diagnosis|diagnosis
mg456|indication|unspecified|F|456|management decisions|management decisions
r463|indication|unspecified|F|463|Ratio ≥0.3 mg/mg|ratio ≥0.3 mg/mg
u469|indication|unspecified|F|469|≥300 mg in 24 hours|urine protein ≥300 mg in 24 hours
qu|prerequisite|unspecified|F|474|quantitative methods unavailable|quantitative methods unavailable
dip|indication|unspecified|F|475|≥2+|urine dipstick ≥2+
dx479|indication|current-episode|T|479|once diagnosis is established|preeclampsia diagnosis established
g485|indication|unspecified|F|485|Gestational Hypertension|gestational hypertension
s485|exclusion|unspecified|F|485|No Severe Features|severe features
p490|indication|unspecified|F|490|Preeclampsia Without Severe Features|preeclampsia without severe features
st493|indication|unspecified|F|493|if stable|stable
e495|indication|unspecified|F|495|Preeclampsia With Severe Features|preeclampsia with severe features
m495|indication|unspecified|F|495|Expectant Management|expectant management
plt503|indication|unspecified|F|503|Platelet count <100,000/μL|platelet count <100,000/μL
tr503|indication|unspecified|F|503|with downward trend|downward trend
pt504|indication|unspecified|F|504|Progressive thrombocytopenia|progressive thrombocytopenia
ast505|indication|unspecified|F|505|AST|AST >2× baseline
alt505|indication|unspecified|F|505|ALT >2× baseline|ALT >2× baseline
abs505|indication|unspecified|F|505|absolute values suggesting liver dysfunction|absolute values suggesting liver dysfunction
cr506|indication|unspecified|F|506|Creatinine >1.1 mg/dL|creatinine >1.1 mg/dL
db506|indication|unspecified|F|506|doubling of baseline|doubling of baseline creatinine
ldh507|indication|unspecified|F|507|LDH ≥600 IU/L|LDH ≥600 IU/L
hl507|indication|unspecified|F|507|HELLP syndrome|HELLP syndrome
dic508|indication|unspecified|F|508|Development of disseminated intravascular coagulation (DIC)|development of disseminated intravascular coagulation
g516|indication|unspecified|F|516|Gestational Hypertension|gestational hypertension
p516|indication|unspecified|F|516|Preeclampsia WITHOUT Severe Features|preeclampsia without severe features
s516|exclusion|unspecified|F|516|WITHOUT Severe Features|severe features
fgr520|exclusion|unspecified|F|520|growth restriction suspected|growth restriction suspected
e522|indication|unspecified|F|522|Preeclampsia WITH Severe Features|preeclampsia with severe features
m522|indication|unspecified|F|522|Expectant Management|expectant management
w522|indication|current-episode|T|522|<34 weeks|<34 weeks
eo527|indication|unspecified|F|527|early-onset preeclampsia|early-onset preeclampsia
fg527|indication|unspecified|F|527|suspected FGR|suspected FGR
ff538|indication|unspecified|F|538|Forward flow throughout cardiac cycle|forward flow throughout cardiac cycle
inc539|indication|unspecified|F|539|Increased|increased
sd539|indication|unspecified|F|539|systolic/diastolic ratio|systolic/diastolic ratio
pi539|indication|unspecified|F|539|pulsatility index|pulsatility index
ae540|indication|unspecified|F|540|Absent end-diastolic flow|absent end-diastolic flow
ga540|indication|current-episode|T|540|≥34 weeks|≥34 weeks
j540|judgment|unspecified|F|540|consider|consider
re541|indication|unspecified|F|541|Reversed end-diastolic flow|reversed end-diastolic flow
j541|judgment|unspecified|F|541|strong consideration|strong consideration
nr544|indication|unspecified|F|544|Non-reassuring fetal heart rate pattern|non-reassuring fetal heart rate pattern
rl544|indication|unspecified|F|544|recurrent late decelerations|recurrent late decelerations
av544|indication|unspecified|F|544|absent variability|absent variability
pd544|indication|unspecified|F|544|prolonged deceleration|prolonged deceleration
bpp545|indication|unspecified|F|545|Biophysical profile score ≤4|biophysical profile score ≤4
ab546|indication|unspecified|F|546|Absent|absent end-diastolic flow on umbilical artery Doppler
rv546|indication|unspecified|F|546|reversed end-diastolic flow on umbilical artery Doppler|reversed end-diastolic flow on umbilical artery Doppler
so547|indication|unspecified|F|547|Severe oligohydramnios|severe oligohydramnios
mvp547|indication|unspecified|F|547|maximum vertical pocket <2 cm|maximum vertical pocket <2 cm
afi547|indication|unspecified|F|547|AFI <5 cm|AFI <5 cm
efw548|indication|unspecified|F|548|Estimated fetal weight <5th percentile|estimated fetal weight <5th percentile
ad548|indication|unspecified|F|548|abnormal Doppler|abnormal Doppler
iufd549|indication|unspecified|F|549|Intrauterine fetal demise|intrauterine fetal demise
```

**Polarity.**

- **Negated:** `n` (E392a–c, E393); `s4` (reading A of the A3 records); `s485` (C1); `s516` (reading A of D1); `fgr520` (E520). Each is an `exclusion` recorded positive under `not`.
- **Positive exclusions:** none expected. There is no prohibited, discouraged or not-required record whose condition removes applicability by its presence, apart from `fgr520`, which is negated.
- **Positive prerequisite:** `qu`. It is necessary and not sufficient: the dipstick (E473) is still conditioned on the lead-in.
- **Judgments:** `j401`, `j540`, `j541`.
- **Interpretation provenance:** `dx479` (antecedent supplied), and the record E488 (object supplied).

**Logic** (one expression per reading, in reading order; records sharing an expression are listed together):

```text k1b7b-logic
E392a|not n and a28
E392b|not n and a2836
E392c|not n and a36
E393|not n
E396 E397a E397b E398|ch and wc
E401a E402 E403 E404|(g4 and not s4) or p4|g4 or p4
E401b|((g4 and not s4) or p4) and j401|(g4 or p4) and j401
E407a E407b E408a E409 E410a E410b|e406 and m406
E408b|e406 and m406 and u408
E413 E414a E414b E414c E415 E416a E416b E416c E417 E419|h
E418|h and (s160 or d110 or ((s140 or d90) and sym))|h and (s160 or d110 or (s140 and d90 and sym))|h and (s160 or d110 or s140 or d90) and sym|h and (s160 or d110 or (s140 and d90)) and sym
E430 E431 E436 E437 E438 E439 E443 E444 E448 E453 E461 E467|fi or ps
E432|(fi or ps) and hs
E473|(fi or ps) and qu
E430d|plt430
E432d|sch
E436d|cr436 or db436
E443d|ast443
E444d|alt444
E450|ldh450
E456|dx456 or mg456
E463|r463
E469|u469
E475a E475b|dip
E479|dx479
E486a E486b E486c E486d E487 E488|g485 and not s485
E491a E491b E491c E492|p490
E493|p490 and st493
E496a E496b E496c E496d E497a E497b E498|e495 and m495
E503|plt503 and tr503
E504|pt504
E505|ast505 or alt505 or abs505
E506|cr506 or db506
E507|ldh507|hl507
E508|dic508
E517 E518 E519|(g516 and not s516) or p516|g516 or p516
E520|((g516 and not s516) or p516) and not fgr520|(g516 or p516) and not fgr520
E523a E523b E524 E525 E526 E527a|e522 and m522 and w522
E527b|e522 and m522 and w522 and eo527 and fg527|e522 and m522 and w522 and (eo527 or fg527)
E538|ff538
E539|inc539 and (sd539 or pi539)|(inc539 and sd539) or pi539
E540a|ae540
E540b|ae540 and ga540 and j540
E541a|re541
E541b|re541 and j541
E544|nr544|rl544 or av544 or pd544|rl544 and av544 and pd544
E545|bpp545
E546|ab546 or rv546
E547|so547|mvp547 or afi547|mvp547 and afi547
E548|efw548 and ad548
E549|iufd549
```

E462a, E462b, O398 and O475 have no conditions.

**Risk B: line 418.** The readings cross the two open points, in this order:

1. slash `or`, "with symptoms" on "≥140/90" only;
2. slash `and`, "with symptoms" on "≥140/90" only;
3. slash `or`, "with symptoms" on all three;
4. slash `and`, "with symptoms" on all three.

- "Systolic ≥160" and "diastolic ≥110" each stand alone: each has its own word and its own comparator, joined by the capitalized `OR`.
- The comma before ", OR ≥140/90 with symptoms" does not settle whether the trailing qualifier reaches back.
- **Redundancy.** No reading has a condition that the oracle can prove redundant. Numerically, under reading 3, `s160` implies `s140` and `d110` implies `d90`, so reading 3 makes `s160` and `d110` redundant given the thresholds. This is reported, not removed. The verifier checks it with the numbers block (`s160` at 160 also satisfies `s140`).

### E.4 Expected ambiguities

```text k1b7b-ambiguities
E401a|qualifier-scope|S|2
E401b|qualifier-scope|S|2
E402|qualifier-scope|S|2
E403|qualifier-scope|S|2
E404|qualifier-scope|S|2
E418|qualifier-scope|S|4
E507|reference|S|2
E517|qualifier-scope|S|2
E518|qualifier-scope|S|2
E519|qualifier-scope|S|2
E520|qualifier-scope|S|2
E527b|connective|S|2
E539|qualifier-scope|S|2
E544|reference|S|3
E547|reference|S|3
E403|connective|N|2
E415|enumeration|N|2
E486c|connective|N|2
E491c|connective|N|2
E496c|connective|N|2
```

**Structural ambiguities (15):**

- the A3 and D1 qualifier-scope ambiguities (9 records);
- E418;
- E507: the LDH threshold decides, or the HELLP syndrome named in parentheses decides;
- E527b: "for early-onset preeclampsia and suspected FGR" as both together or each;
- E539;
- E544: the category, any listed pattern, or all listed patterns;
- E547: the category, either threshold, or both thresholds.

**Non-structural ambiguities (5):**

- E403: the slash in the instructed content;
- E415: morning and evening as two daily measurements, or either;
- E486c, E491c, E496c: `AST/ALT` as both tests or either.

**Absent readings: none. Unconditional readings: none.** No reading removes the record's existence or all of its conditions:

- every A3, D1 and D2 record carries its heading condition in every reading;
- E507, E544 and E547 keep a finding in every reading;
- E527b keeps the shared heading conditions.

Both r3 existence readings were considered:

- **415, "morning … , evening …".** Neither reading removes the measurement.
- **546, "(especially if ≥34 weeks)".** Emphasis, as K1b.7a R142. The indication exists without it, so it is not an existence reading.

**Notes, not ambiguities:**

- **Band endpoints.** 28 and 36 weeks each belong to two adjacent bands at 392: "until 28" and "28-36"; "28-36" and "≥36". The words are kept, as K1b.7a R178 kept "23-35 weeks".
- **"more frequent"** (408b) states no frequency.
- **"starting at diagnosis"** (517) does not name the diagnosis.
- **"symptoms"** (403, 418) is not defined. It is a clinical term, as 7a treated "suspected HDP".

### E.5 Numeric, unit and temporal inventory

| Line | Owner, comparator and value | Boundary behaviour expected |
|---|---|---|
| 392 | every 4 weeks until 28 weeks; every 2 weeks 28-36 weeks; weekly ≥36 weeks | 30 weeks: only `a2836`. 28 and 36 are open band endpoints. 36: `a36` T. |
| 396 | every 1-2 weeks | |
| 401 | minimum weekly; twice weekly | |
| 403 | BP ≥160/110 mmHg (instructed content) | |
| 408 | every 2-4 hours minimum; more frequent if unstable | |
| 409 | at least every 12 hours | |
| 410 | continuous; minimum daily | |
| 416 | 10-minute seated rest | technique-internal (§6.5), not timing |
| 418 | systolic ≥160; diastolic ≥110; ≥140/90 | S 159 F / 160 T; D 109 F / 110 T; S 139 F / 140 T; D 89 F / 90 T |
| 430, 503 | platelet count <100,000/μL | 100,000 F; 99,999 T |
| 436, 506 | creatinine >1.1 mg/dL; or doubling of baseline | 1.1 F; 1.2 T |
| 443, 444 | >2× ULN (typically ULN ~35 U/L) | 2× F |
| 505 | AST or ALT >2× baseline | 2× F; the anchor is baseline, not ULN (cf. 443) |
| 450, 507 | LDH ≥600 IU/L | 600 T; 599 F |
| 463 | ratio ≥0.3 mg/mg | 0.3 T; 0.29 F |
| 469 | ≥300 mg in 24 hours | 300 T; 299 F |
| 475 | dipstick ≥2+ | 2+ T; 1+ F |
| 496 | every 12 hours minimum | |
| 504 | e.g. drop from 150,000 to 100,000 within 24-48 hours | example only, not a condition |
| 517 | 1-2 times per week starting at diagnosis | |
| 519, 526 | every 3-4 weeks; every 2-3 weeks | |
| 522 | <34 weeks | 34 F; 33 T |
| 540 | ≥34 weeks | 34 T; 33 F |
| 545 | BPP score ≤4 | 4 T; 5 F |
| 546 | especially if ≥34 weeks (no condition) | |
| 547 | MVP <2 cm; AFI <5 cm | 2 F; 5 F |
| 548 | EFW <5th percentile | 5th F |

```text k1b7b-numbers
a36|36|T
a36|35|F
s160|160|T
s160|159|F
d110|110|T
d110|109|F
s140|140|T
s140|139|F
s140|160|T
d90|90|T
d90|89|F
d90|110|T
plt430|100,000|F
plt430|99,999|T
plt503|100,000|F
cr436|1.1|F
cr436|1.2|T
cr506|1.1|F
ldh450|600|T
ldh450|599|F
ldh507|600|T
r463|0.3|T
r463|0.29|F
u469|300|T
u469|299|F
w522|34|F
w522|33|T
ga540|34|T
ga540|33|F
bpp545|4|T
bpp545|5|F
mvp547|2|F
mvp547|1.9|T
afi547|5|F
afi547|4.9|T
efw548|5|F
efw548|4|T
```

**Source-derived unit inventory.** These are the case-sensitive unit symbols in source lines 383–550, one entry per occurrence, with their lines. The forms are copied from the source; `μ` is U+03BC.

- No form is converted.
- `weeks`, `hours`, `minute`, `times`, `×`, `+`, `~` and `percentile` are words or signs without a case distinction. They keep prose matching.
- Lines 418, 443/444 (`>2× ULN`) and 545 state values without a unit symbol. A condition or statement there must not gain one.

```text k1b7b-units
mmHg|403
/μL|430 503
mg/dL|436 454 506
U/L|443 445
IU/L|450 507
mg/mg|463
mg|469
cm|547 547
```

**Statement association inventory.** There is one row for every expected record whose statement will contain a digit. A row is `name|source lines|items`, where an item is `owner => value` or a single phrase.

- **Order.** Items are searched left to right.
- **Owner and value.** Each value must be the first quantity after its owner, with no digit between them.
- **Grounding.** Each chain must hold in the source lines given, as well as in the statement.
- **Case.** Units are case-sensitive; other words are not.
- **Slash forms.** `≥140/90` and `≥160/110 mmHg` stay one value.

```text k1b7b-statements
E392a|392|every => 4 weeks ; until => 28 weeks
E392b|392|every => 2 weeks ; 28-36 weeks
E392c|392|weekly => ≥36 weeks
E396|396|every => 1-2 weeks
E403|403|BP => ≥160/110 mmHg
E408a|408|every => 2-4 hours minimum
E409|409|at least every => 12 hours
E416b|416|10-minute seated rest
E418|418|systolic => ≥160 ; diastolic => ≥110 ; OR => ≥140/90
E430d|430|platelet count => <100,000/μL
E436d|436|elevated if => >1.1 mg/dL
E443d|443|AST => >2× ULN ; typically ULN => ~35 U/L
E444d|444|ALT => >2× ULN
E450|450|HELLP syndrome => ≥600 IU/L
E463|463|ratio => ≥0.3 mg/mg
E467|467|24-hour urine protein collection
E469|469|≥300 mg in 24 hours
E475a|475|≥2+ suggests significant proteinuria
E475b|475|≥2+
E496a|496|every => 12 hours minimum
E496b|496|every => 12 hours minimum
E496c|496|every => 12 hours minimum
E496d|496|every => 12 hours minimum
E503|503|platelet count => <100,000/μL
E504|504|drop from => 150,000 ; to => 100,000 ; within => 24-48 hours
E505|505|AST or ALT => >2× baseline
E506|506|creatinine => >1.1 mg/dL
E507|507|LDH => ≥600 IU/L
E517|517|(NST) => 1-2 times per week
E519|519|every => 3-4 weeks
E523a|522|expectant management => <34 weeks
E523b|522|expectant management => <34 weeks
E524|522|expectant management => <34 weeks
E525|522|expectant management => <34 weeks
E526|522 526|expectant management => <34 weeks ; every => 2-3 weeks
E527a|522|expectant management => <34 weeks
E527b|522|expectant management => <34 weeks
E540b|540|if => ≥34 weeks
E545|545|biophysical profile score => ≤4
E546|546|especially if => ≥34 weeks
E547|547|maximum vertical pocket => <2 cm ; AFI => <5 cm
E548|548|estimated fetal weight => <5th percentile
```

**Action timing** (exactly these records, with exactly these words):

```text k1b7b-timing
E392a|every 4 weeks
E392b|every 2 weeks
E392c|weekly
E396|Every 1-2 weeks
E397a|Daily
E397b|at visits
E398|Weekly
E401a|Minimum weekly
E401b|twice weekly
E402|Daily
E403|immediately
E404|Weekly
E407b|continuous
E408a|every 2-4 hours minimum
E408b|more frequent
E409|at least every 12 hours
E410a|Continuous
E410b|minimum daily
E415|at same time daily
E418|immediately
E419|to all prenatal visits
E486a|Weekly
E486b|Weekly
E486c|Weekly
E486d|Weekly
E487|Weekly
E491a|Weekly
E491b|Weekly
E491c|Weekly
E496a|Every 12 hours minimum
E496b|Every 12 hours minimum
E496c|Every 12 hours minimum
E496d|Every 12 hours minimum
E497a|Daily
E497b|Daily
E517|1-2 times per week starting at diagnosis
E518|Weekly
E519|Every 3-4 weeks
E523a|At least daily
E524|Twice weekly
E525|Twice weekly minimum
E526|Every 2-3 weeks
E527a|At least weekly
```

### E.6 Source-derived truth cases

A case lists the condition keys that are true; all others are false. The expected value is given per reading, in reading order.

```text k1b7b-truth
T01|E392a|a28|T
T02|E392a|n a28|F
T03|E392b|a2836|T
T04|E392b|a28|F
T05|E393||T
T06|E393|n|F
T07|E396|ch|F
T08|E396|ch wc|T
T09|E401a|g4 s4|FT
T10|E401a|g4|TT
T11|E401a|p4 s4|TT
T12|E401a||FF
T13|E401b|g4 p4|FF
T14|E401b|g4 s4 j401|FT
T15|E408b|e406 m406|F
T16|E408b|e406 m406 u408|T
T17|E408a|e406|F
T18|E418|h s160 s140|TTFF
T19|E418|h s140 sym|TFTF
T20|E418|h s140 d90 sym|TTTT
T21|E418|h sym|FFFF
T22|E418|h d110 d90|TTFF
T23|E418|h s140 d90|FFFF
T24|E418|s160 s140 d110 d90 sym|FFFF
T25|E418|h s160 s140 d110 d90 sym|TTTT
T26|E418|h s160 s140 sym|TTTT
T27|E430|fi|T
T28|E430|ps|T
T29|E430||F
T30|E432|fi hs|T
T31|E432|fi|F
T32|E432|hs|F
T33|E473|ps qu|T
T34|E473|ps|F
T35|E473|qu|F
T36|E436d|cr436|T
T37|E436d|db436|T
T38|E436d||F
T39|E456|mg456|T
T40|E479|dx479|T
T41|E479||F
T42|E486a|g485|T
T43|E486a|g485 s485|F
T44|E486a|s485|F
T45|E493|p490|F
T46|E493|p490 st493|T
T47|E503|plt503|F
T48|E503|tr503|F
T49|E503|plt503 tr503|T
T50|E505|abs505|T
T51|E505|alt505|T
T52|E505||F
T53|E507|ldh507|TF
T54|E507|hl507|FT
T55|E520|g516 fgr520|FF
T56|E520|g516 s516|FT
T57|E520|p516 s516|TT
T58|E517|g516 s516|FT
T59|E523a|e522 m522|F
T60|E523a|e522 m522 w522|T
T61|E527b|e522 m522 w522 eo527|FT
T62|E527b|e522 m522 w522 eo527 fg527|TT
T63|E527b|e522 m522 w522|FF
T64|E527b|eo527 fg527|FF
T65|E539|pi539|FT
T66|E539|inc539 pi539|TT
T67|E539|sd539|FF
T68|E539|inc539 sd539|TT
T69|E540b|ae540 ga540|F
T70|E540b|ae540 ga540 j540|T
T71|E540b|ae540 j540|F
T72|E541b|re541|F
T73|E541b|re541 j541|T
T74|E544|rl544|FTF
T75|E544|nr544|TFF
T76|E544|rl544 av544 pd544|FTT
T77|E547|mvp547|FTF
T78|E547|mvp547 afi547|FTT
T79|E547|so547|TFF
T80|E548|efw548|F
T81|E548|efw548 ad548|T
T82|E546|rv546|T
T83|E475b|dip|T
T84|E498|e495|F
T85|E498|e495 m495|T
```

The cases cover the following.

- **Risk B and contrasting readings:**
  - T18 separates the trailing-qualifier readings;
  - T19 separates the slash readings;
  - T22 shows diastolic alone;
  - T23 shows ≥140/90 without symptoms;
  - T24 shows that the shared heading condition is needed.
- **Negation:** T02, T06, T09, T43, T55, T56.
- **Necessary vs sufficient:**
  - a prerequisite alone (T35);
  - a trigger without its lead-in (T32);
  - a threshold without the judgment (T69, T72), so delivery is never applicable on the threshold alone;
  - a trend without its threshold (T48).
- **Nesting and alternatives:** T13, T14, T61, T65.
- **Every condition exercised:**
  - every condition of every record with two or more conditions is made decisive in at least one case for its expression;
  - shared expressions are evaluated on every record that carries them.
  The verifier reports the full denominator of (expression, condition) targets and any not reached.

### E.7 Expected groups, relations and patterns

**Groups** (21, `HDP-G17`–`HDP-G37` in source order). Codes are neutral.

| Code | Members | Shared citations |
|---|---|---|
| A1 | E392a E392b E392c E393 | 391 "No Hypertension" |
| A2 | E396 E397a E397b E398 O398 | 395 "Chronic Hypertension", "Well-Controlled" |
| A3 | E401a E401b E402 E403 E404 | 400 "Gestational Hypertension", "Preeclampsia WITHOUT Severe Features" |
| A4 | E407a E407b E408a E408b E409 E410a E410b | 406 "Preeclampsia WITH Severe Features", "Expectant Management" |
| A5 | E413 E414a E414b E414c E415 E416a E416b E416c E417 E418 E419 | 412 "Home Blood Pressure Monitoring" |
| B1 | E430 E430d E431 E432 E432d | none |
| B2 | E436 E436d E437 E438 E439 | none |
| B3 | E443 E443d E444 E444d | none |
| B8 | E448 E450 | none |
| B4 | E453 E456 | none |
| B5 | E461 E462a E462b E463 | none |
| B6 | E467 E469 | none |
| B7 | E473 E475a E475b O475 | none |
| C1 | E486a E486b E486c E486d E487 E488 | 485 "Gestational Hypertension", "No Severe Features" |
| C2 | E491a E491b E491c E492 E493 | 490 "Preeclampsia Without Severe Features" |
| C3 | E496a E496b E496c E496d E497a E497b E498 | 495 "Preeclampsia With Severe Features", "Expectant Management" |
| C4 | E503–E508 | none |
| D1 | E517 E518 E519 E520 | 516 "Gestational Hypertension", "Preeclampsia WITHOUT Severe Features" |
| D2 | E523a E523b E524 E525 E526 E527a E527b | 522 "Preeclampsia WITH Severe Features", "Expectant Management", "<34 weeks" |
| D3 | E538 E539 E540a E540b E541a E541b | none |
| D4 | E544–E549 | none |

E479 is in no group.

**Relations.** Names stand for this part's records; `HDP-Rnnn` are K1b.7a records.

```text k1b7b-relations
E401b|refines|E401a
E408b|refines|E408a
E410b|alternative-to|E410a
E456|refines|E453
E467|alternative-to|E461
E473|alternative-to|E461
E486a|refines|E404
E486b|refines|E404
E486c|refines|E404
E486d|refines|E404
E487|refines|E404
E491a|refines|E404
E491b|refines|E404
E491c|refines|E404
E492|refines|E479
E496a|refines|E409
E496b|refines|E409
E496c|refines|E409
E496d|refines|E409
E498|refines|E407a
E527b|refines|E527a
E414a|refines|HDP-R099
E416b|refines|HDP-R102
E416c|refines|HDP-R103
E430d|restates|HDP-R120
E436d|refines|HDP-R120
E450|refines|HDP-R124
E392a E392b E392c E393|depends-on|HDP-R108
E396 E397a E397b E398|depends-on|HDP-R111 HDP-R112
E401a E401b E402 E403 E404|depends-on|HDP-R001 HDP-R113 HDP-R114 HDP-R116 HDP-R117
E407a E407b E408a E408b E409 E410a E410b|depends-on|HDP-R118 HDP-R119
E430 E431 E432 E436 E437 E438 E439 E443 E444 E448 E453 E461 E467 E473|depends-on|HDP-R108
E479|depends-on|HDP-R002
E486a E486b E486c E486d E487 E488|depends-on|HDP-R001 HDP-R113 HDP-R114 HDP-R003 HDP-R120
E491a E491b E491c E492 E493|depends-on|HDP-R116 HDP-R117
E496a E496b E496c E496d E497a E497b E498|depends-on|HDP-R118 HDP-R119
E517 E518 E519 E520|depends-on|HDP-R001 HDP-R113 HDP-R114 HDP-R116 HDP-R117
E523a E523b E524 E525 E526 E527a E527b|depends-on|HDP-R118 HDP-R119
E527b|depends-on|HDP-R002
```

**Counts.**

- Same-part relations, 21:
  - refines 18;
  - alternative-to 3.
- Cross-part relations, 161:
  - refines 5;
  - restates 1;
  - depends-on 155.

  All are stored on this part's records.
- Relations of other types: none of `follows`, `exception-to`, `conflicts-with`, `shares-evidence-with` or `about`.
  - **Omissions.** O398 and O475 are omission records. Each stores `about` to the record it concerns, E398 and E475b, so the `about` count is 2 (same-part).

**Relation candidates examined and not recorded.**

- 403 ↔ 418 (different action and triggers; compatible).
- 402 ↔ 397a and every parallel population pair (E.1 rule 2).
- 487 ↔ 479: 487 is for gestational hypertension, before a preeclampsia diagnosis.
- 498 ↔ 407a is recorded as refines. 498 ↔ 407b is not: the action is hospitalization, not monitoring.
- 540b/541b ↔ 546: delivery for the same Doppler findings with different force. Neither covers the other's whole content. Reported as a finding.
- Every indication ↔ the test schedules (E.1 rule 10).
- 463/469/475 ↔ K1b.7a R117 (ledger XD-7a-04).
- 403/418 ↔ K1b.7a R109: these lines state their own thresholds and do not name "severe-range BP".
- 507 ↔ HELLP producers: reading-dependent.
- 432d ↔ R120 line 132: reading-dependent.
- 443d/444d ↔ R120 line 135: unsupported.

**Patterns, analyst-assigned (exact sets):**

- `repeated-assessment` (40):
  - E392a, E392b, E392c;
  - E396, E397a, E397b, E398;
  - E401a, E401b, E402, E404;
  - E407b, E408a, E408b, E409, E410a, E410b;
  - E415;
  - E486a, E486b, E486c, E486d, E487;
  - E491a, E491b, E491c;
  - E496a, E496b, E496c, E496d, E497a, E497b;
  - E517, E518, E519;
  - E523a, E524, E525, E526, E527a.
- `other` / `procedure-specification` (6): E414a, E414c, E416a, E416b, E416c, E462a.

**Patterns, derived** (the checker requires them exactly; the expected membership follows from the conditions and relations above):

- `provider-judgment`: E401b, E540b, E541b.
- `required-prerequisites`: E473.
- `alternative-recommendations`: E410a, E410b, E461, E467, E473.
- `exclusions-contraindications`: every record carrying `n`, `s4`, `s485`, `s516` or `fgr520`.
- `dependent-decisions`: every record with a `depends-on`.
- `missing-source-information`: O398, O475.
- `temporal-conditions`: every record with timing or a temporal condition.
- `readingDependentPatterns`: where a reading derives a pattern the others do not. For example `exclusions-contraindications` appears in reading A only of the A3 and D1 records, so it is reading-dependent there.

**Sequence, escalation and reassessment candidates (Risk C, E).**

- **Frequency escalations, recorded as `refines` with the trigger as a condition:**
  - 401a → 401b: twice weekly, "based on clinical course" (judgment);
  - 408a → 408b: more frequent, "if unstable".
- **Alternatives:** 410a/410b; options 461/467/473.
- **Stop or limit:** 479 and 492 prohibit repeating protein quantification after diagnosis.
- **Gate and confirmation:** 473 needs `qu`; 475b requires confirmation of a ≥2+ dipstick.
- **Result → action:** 540b and 541b need the finding and the judgment; 503–508 and 544–549 are indications whose conditions are results.
- **Nothing becomes applicable on a threshold alone** where the source adds a gate. Cases T69, T71 and T72 test this.
- **Single measurements:** 403 and 418 ("immediately"). They are not repeated.
- **Prohibitions:** 479 and 492.
- **Confirmation interval:** none is stated (475 names no interval).
- **Technique:** 416. Its "10-minute" rest is technique-internal (§6.5) and not action timing.
- **Recurring schedules:** every row of the timing block other than 403 and 418.

### E.8 Expected interpretations and omissions

- **Interpretation:**
  - E488: the object "the testing" is supplied from heading 481/485.
  - The condition `dx479`: "diagnosis" refers to the preeclampsia diagnosis named two sentences earlier.
- **Omissions (2):**
  - **O398, about E398.** The source does not state which laboratory tests the weekly laboratory monitoring for well-controlled chronic hypertension comprises. "(see below)" points to 3.2–3.3, and neither has a chronic hypertension entry.
  - **O475, about E475b.** The source does not state how a dipstick result of ≥2+ is to be confirmed, when the dipstick is used only because quantitative methods are unavailable.
- **Examined and not omissions:**
  - "symptoms" (403, 418), "unstable" (408), "stable" (493) and "clinical course" (401): clinical terms;
  - "more frequent" (408): it states the direction, and the amount is not stated (note);
  - "provide specific recommendations" (414): the content is the clinician's;
  - which diagnosis starts the NST at 517: note.

### E.9 Expected cross-part dispositions

**Inherited rows.** There are 31 open rows. Gate counts are expected as K1b.7b 9, K1b.7c 9, K1b.7d 9, K1b.7e 4; the verifier recounts them from the K1b.7a table.

```text k1b7b-ledger
XD-7a-03|recorded|E416c|refines|HDP-R103
XD-7a-04|unsupported|-|-|-
XD-7a-05|recorded|E430d|restates|HDP-R120
XD-7a-06|recorded|E450|refines|HDP-R124
XD-7a-07|recorded|E396|depends-on|HDP-R111
XD-7a-08|recorded|E401a|depends-on|HDP-R113
XD-7a-09|recorded|E401a|depends-on|HDP-R116
XD-7a-10|recorded|E407a|depends-on|HDP-R119
XD-7a-31|unsupported|-|-|-
```

- **XD-7a-03.** 416 lists back supported, feet flat and arm at heart level for home measurement. Section 1.1 (36, 42–44) states the measurement technique without naming a setting or performer, so home measurement is a narrower case of the same action. 416 adds "arm supported".
  - The row asked to "examine with 43": 416b refines HDP-R102 (43), as a new row.
- **XD-7a-04.** Expected **unsupported**. 463 and 469 state test thresholds that are "diagnostic for preeclampsia" / "diagnostic"; 475 says a dipstick "suggests significant proteinuria but requires confirmation". R117 defines preeclampsia *without severe features* by all its criteria.
  - Not `refines`: a threshold for one criterion is not the same defined term as the whole definition.
  - Not `depends-on`: neither side names the other's class.
  - The values agree (0.3, 300 mg, 2+). 463 adds the unit `mg/mg` that 101 lacks.
  - The confirmation requirement at 475 is not stated in R117. It is reported as a finding, not as `conflicts-with`, because no incompatible action is stated.
- **XD-7a-05.** 430 states "<100,000/μL = severe feature", one disjunct of R120's "ANY ONE", fully covered by R120. So the relation is `restates`, not the row's original `refines`; Relation is a mutable field.
  - 436 → R120 is `refines` (it adds the label "Elevated"), as a new row.
  - 443/444 → R120 are unsupported (new row): R120 names "serum transaminases", and the source never equates AST or ALT with them. 109 and 161 call AST/ALT "liver enzymes".
- **XD-7a-06.** 450 calls ≥600 IU/L a HELLP "diagnostic criterion", covered by R124 c1, and adds that LDH is "Elevated in HELLP syndrome": `refines`.
  - 507 is a reading-dependent `depends-on` (new row): only the reading in which the parenthesis decides names HELLP as the indication.
- **XD-7a-07/08/09/10.** Each records one triple of the predicted depends-on edges. Every other edge of the same producer class gets its own new recorded row (one row per triple, README §8.1.4).
- **XD-7a-31.** Expected **unsupported**. Line 15 requires "intensive monitoring" for severe features. No line of 406–410, 495–498 or 522–527 calls its action "intensive monitoring", and each states a different specific action (BP frequency, labs, fetal tests, setting) for the narrower population on expectant management. Choosing which of them is the monitoring 15 requires would supply the link.
- **Later-gated rows.** The 22 rows gated to K1b.7c (9), K1b.7d (9) and K1b.7e (4) stay open with every field unchanged.

**New rows** (`XD-7b-nn`, in this order):

1. **Recorded, one per cross-part relation in E.7.** The total is 161 cross-part relations, less the 6 inherited rows that record one each, so 155 new recorded rows are expected.
2. **Reading-dependent:**
   - A3 and D1 records ↔ `HDP-R003`/`HDP-R120` through `s4`/`s516`, which occur in reading A only;
   - E507 ↔ `HDP-R095`/`HDP-R123`/`HDP-R124`;
   - E432d ↔ `HDP-R120` (line 132: schistocytes alone constitute microangiopathic hemolysis only in R120's "any listed finding" readings).
3. **Unsupported:**
   - E443d/E444d ↔ `HDP-R120`;
   - E403/E418 ↔ `HDP-R109` (own thresholds, no named class).
4. **Open, gated to K1b.7d** (anchor in this part, expected target in 7d):
   - 406/495/522 "Expectant Management" ↔ 1035–1036 (depends-on);
   - 407a/407b/498 ↔ 1054 (restates/refines);
   - 408a ↔ 1062 (refines);
   - 410a/410b/523a ↔ 1063 (restates);
   - 496a–d ↔ 1064 (conflicts-with candidate: 12 hours minimum vs 12–24 hours);
   - 497a ↔ 1066 (refines);
   - 497b ↔ 1065 (refines);
   - 526 ↔ 1067 (restates);
   - 527a ↔ 1067 (restates);
   - 404/491 ↔ 1001 (refines);
   - 487 ↔ 994 (refines);
   - 517 ↔ 995 (conflicts-with candidate: 1–2 times vs twice weekly);
   - 508 ↔ 1022, 544 ↔ 1030, 546 ↔ 1032 (≥34 vs ≥32 weeks), 548 ↔ 1031, 549 ↔ 1033 (restates/refines).

   That is 17 rows.

Forward citations: none, because no condition of this part cites a later line. Earlier-part changes: none, because every relation is stored on this part's records and none is `alternative-to`, `conflicts-with` or `shares-evidence-with` to an earlier record. The K1b.7a acceptance digest must therefore stay `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`.

### E.10 Expected fault outcomes

The verifier's assertion codes, planned:

- `COVERAGE`, `RECORDS`, `MODALITY`, `CONDITIONS`, `MEANING`, `QUANTITY`, `LOGIC`, `TRUTH`;
- `NECESSARY`, `AMBIGUITY`, `GROUPS`, `PATTERNS`, `RELATIONS`, `TIMING`, `STATEMENT`, `ASSOCIATION`;
- `INVENTORY`, `UNITS`, `NUMBERS`, `LEDGER`, `CHANGES`, `INTERP`, `OMISSION`, `EXCLUDED`, `SEQUENCE`.

Each fault is applied to a temporary copy, one at a time. A semantic fault must first pass `check-batches.py --partial K1b.7b`; one that the checker rejects is reported separately as structural.

| Fault | Mutation | Predicted codes |
|---|---|---|
| F01 | drop E404 | RECORDS, RELATIONS |
| F02 | extra record duplicating E402 at 403 | RECORDS |
| F03 | E519 cited at line 518 | RECORDS |
| F04 | E401a drops `s4` (lost qualifier) | CONDITIONS, LOGIC |
| F05 | E393 `not n` → `n` (reversed guard) | LOGIC, TRUTH |
| F06 | E473 `qu` prerequisite → indication and `or` (necessary → sufficient) | CONDITIONS, NECESSARY, LOGIC |
| F07 | E418 reading 3 removed (missing reading) | AMBIGUITY, LOGIC |
| F08 | E418 slash `or` ↔ `and` in reading 1 (wrong connective) | LOGIC, TRUTH |
| F09 | E544 "all listed" reading dropped (missing inner alternative) | AMBIGUITY |
| F10 | E418 `s160` text 160 → 150 (threshold) | MEANING, NUMBERS |
| F11 | E418 statement `≥160` ↔ `≥110` (systolic/diastolic swap) | ASSOCIATION |
| F12 | E545 `≤4` → `<4` (comparator inclusivity) | MEANING, NUMBERS, STATEMENT |
| F13 | E463 `mg/mg` → `Mg/mg` in the condition (unit case) | QUANTITY |
| F14 | E503 statement `/μL` → `/µL` (micro sign) | ASSOCIATION |
| F15 | E547 statement `<2 cm` ↔ `<5 cm` (swapped owners) | ASSOCIATION |
| F16 | E519 timing "Every 3-4 weeks" → "Every 2-3 weeks" (frequency substitution) | TIMING |
| F17 | E408a timing → "every 4-6 hours minimum" | TIMING |
| F18 | E523b marked `repeated-assessment` (descriptive continuous marked RA) | PATTERNS |
| F19 | E407b loses `repeated-assessment` (continuous monitoring) | PATTERNS |
| F20 | E486a population `g485` → preeclampsia text (wrong population) | MEANING |
| F21 | E498 "inpatient" → "outpatient" in the statement (wrong setting) | STATEMENT |
| F22 | E479 modality prohibited → recommended (removed prohibition) | MODALITY |
| F23 | E540b drops `j540` (escalation on the threshold alone) | CONDITIONS, LOGIC, SEQUENCE |
| F24 | `follows` E545 → E524 added (unsupported scheduling link) | RELATIONS, SEQUENCE |
| F25 | E401b refines E401a reversed | RELATIONS |
| F26 | E410b alternative-to E410a dropped | RELATIONS |
| F27 | invented E402 refines E397a | RELATIONS |
| F28 | one recorded XD-7b row dropped | LEDGER (and the partial checker) |
| F29 | XD-7a-08 status changed to unsupported | LEDGER |
| F30 | a note added to K1b.7a HDP-R113 (unauthorized earlier change) | CHANGES (and the partial checker) |
| F31 | RA membership swapped at the same count (E398 ↔ E419) | PATTERNS |
| F32 | PS membership swapped at the same count (E416a ↔ E417) | PATTERNS |
| F33 | group member swapped between A4 and C3 at the same count | GROUPS |
| F34 | excluded line 455 turned into a permitted record | EXCLUDED, COVERAGE |
| F35 | E488 provenance explicit | INTERP |
| F36 | O475 dropped | OMISSION, RECORDS |
| F37 | E517 timing loses "starting at diagnosis" | TIMING |
| F38 | E506 `>1.1` → `≥1.1` | MEANING, NUMBERS |
| F39 | E527b readings reordered | AMBIGUITY |
| F40 | the units block loses one `mg/dL` | UNITS |
| F41 | association row grounded on the wrong line (E519 at 526) | INVENTORY |
| F42 | E392b timing "every 2 weeks" ↔ E392a "every 4 weeks" | TIMING, ASSOCIATION |
| F43 | E430d restates → refines | RELATIONS, LEDGER |
| F44 | the same error in the record and in the expectations (E545 `≤4` → `≤5` in both) | survives: copied error |

**Sweeps.**

- Every unit occurrence in the conditions and statements gets each case variant and `µ`.
- Every pair of values in a statement is exchanged.
- Every comparator and time word is replaced.
- Every logic tree receives operator, negation and operand mutations.

The survivors of operators that change nothing semantic are reported by name.

**Copied-error sweep.** The same mutation is applied to the record and to the working expectations. It is expected to survive, and it is reported honestly as the limit of expectation-based checking.

### E.11 Assertion-isolation strategy

This follows K1b.7a §18.2 R3 and §18.11 item 4.

- **Code inventory.** The verifier reads its own source to build the assertion-code inventory. Every code must be raised through one `fail()` function that honours a single `OFF = set()` line. An inventory check fails if a code is declared but raised outside `fail()`, or raised but not declared.
- **Experiment per code.** For every code:
  1. Choose the aimed fault with the fewest other detecting codes, and record O, the other codes the full verifier reports for it.
  2. Write two disposable copies of the verifier that differ from the delivered file only on the `OFF =` line: copy 1 with `OFF = O`, copy 2 with `OFF = O ∪ {code}`.
  3. Run each copy as its own process on inputs with identical, reported SHA-256.
  4. Copy 1 must pass the clean baseline and report exactly `{code}` for the fault.
  5. Copy 2 must pass the clean baseline and report nothing for the fault.
  6. The restored delivered verifier must report the code again.
- **What counts as detection.** Exit 2, a crash, a missing result or a hash mismatch never counts.
- **Harness self-controls.** The harness must reject each of these:
  - a pair whose target is left on;
  - a pair with an extra code switched off;
  - a run on invalid input;
  - a copy that differs on a second line.
- **Reporting.** Naturally exclusive codes (O empty), isolated-demonstrated codes and unproven codes are reported separately, with the target of 0 unproven. Full-run overlap is reported next to them.
- **Search strings.** Search strings for sabotage and isolation are split so that each occurs once in the file. The OFF line is located with `startswith`.

## Cross-part dependencies

The 31 K1b.7a rows are carried forward unchanged. Because the submission is blocked (see `## Blocker`), no record of this part is in the records file and no row is disposed of. The drafted dispositions are summarized under `## Blocker`, Completed.

| ID | From part | Kind | Source lines | Anchor record | Anchor condition | Cited lines | Expected target | Relation | Evidence | Why not final | Status | Origin record | Target record | Rationale | Gate |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| XD-7a-01 | K1b.7a | relation | 223 | HDP-R132 | — | — | K1b.7e, line 1484 | refines | 223 directs 'Also code underlying chronic hypertension with O10.xx series'; 1484 repeats the coding instruction with 'Must' | the later record does not exist; its modality differs ('Must') | open | — | — | — | K1b.7e |
| XD-7a-02 | K1b.7a | relation | 83 | HDP-R115 | — | — | K1b.7d, lines 1210 and 1274 | refines | 83 'if persistent beyond 12 weeks, reclassified as chronic hypertension'; 1210 and 1274 state the same reclassification for BP elevated >12 weeks postpartum | the later records do not exist; 1210 and 1274 name BP, not gestational hypertension | open | — | — | — | K1b.7d |
| XD-7a-03 | K1b.7a | relation | 44 | HDP-R103 | — | — | K1b.7b, line 416 | refines | 44 lists back supported, feet flat, arm at heart level; 416 'Proper technique' repeats these for home measurement | home measurement by the patient may be a different action; examine with 43 | open | — | — | — | K1b.7b |
| XD-7a-04 | K1b.7a | relation | 101–103 | HDP-R117 | — | — | K1b.7b, lines 463, 469 and 474–475 | refines | 101-103 give the ratio, 24-hour and dipstick criteria; 463, 469 and 474-475 give the same tests, and 475 adds 'requires confirmation' for the dipstick | the later records do not exist; whether they restate a criterion or a test result is not examined | open | — | — | — | K1b.7b |
| XD-7a-05 | K1b.7a | relation | 123–149 | HDP-R120 | — | — | K1b.7b, lines 430–444 | refines | 126-149 list the severe features; 430, 436, 443 and 444 call platelet, creatinine, AST and ALT thresholds a 'severe feature' | the later records do not exist | open | — | — | — | K1b.7b |
| XD-7a-06 | K1b.7a | relation | 159–162 | HDP-R124 | — | — | K1b.7b, lines 450 and 507 | refines | 160 gives LDH ≥600 IU/L as a HELLP criterion; 450 calls it a 'diagnostic criterion' and 507 names it with HELLP | the later records do not exist; 507 is a delivery indication, possibly depends-on | open | — | — | — | K1b.7b |
| XD-7a-07 | K1b.7a | relation | 60 | HDP-R111 | — | — | K1b.7b, lines 395–398 | depends-on | 60 defines chronic hypertension; 395 heads a visit schedule 'Chronic Hypertension (Well-Controlled)' | the later records do not exist; the edge belongs on them | open | — | — | — | K1b.7b |
| XD-7a-08 | K1b.7a | relation | 76 | HDP-R113 | — | — | K1b.7b, lines 400–404, 485–488 and 516–520 | depends-on | 76 defines gestational hypertension; 400, 485 and 516 head schedules for it | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7b |
| XD-7a-09 | K1b.7a | relation | 93 | HDP-R116 | — | — | K1b.7b, lines 400–404, 490–493 and 516–520 | depends-on | 93 defines preeclampsia without severe features; 400, 490 and 516 head schedules for it | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7b |
| XD-7a-10 | K1b.7a | relation | 121 | HDP-R119 | — | — | K1b.7b, lines 406–410, 495–498 and 522–527 | depends-on | 121 defines preeclampsia with severe features; 406, 495 and 522 head schedules for it | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7b |
| XD-7a-11 | K1b.7a | relation | 50 | HDP-R109 | — | — | K1b.7c, lines 570–575 and 668–673 | depends-on | 50 defines severe-range BP; 570 and 668 direct treatment of 'severe-range BP' | the later records restate their own threshold (≥160/110, with a slash); whether they read the definition is not examined | open | — | — | — | K1b.7c |
| XD-7a-12 | K1b.7a | relation | 50 | HDP-R110 | — | — | K1b.7c, lines 668 and 673 | conflicts-with | 50 'single measurement sufficient for treatment initiation'; 668 'sustained for 15 minutes requires immediate treatment' and 673 'repeat after 15 minutes' | possible conflict only: sufficiency for initiation and a required repeat may be compatible | open | — | — | — | K1b.7c |
| XD-7a-13 | K1b.7a | relation | 60 | HDP-R111 | — | — | K1b.7c, lines 565–568 and 816 | depends-on | 60 defines chronic hypertension; 565 directs its treatment and 816 excludes it from magnesium | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7c |
| XD-7a-14 | K1b.7a | relation | 76 | HDP-R113 | — | — | K1b.7c, lines 560 and 815 | depends-on | 76 defines gestational hypertension; 560 and 815 name it in treatment rules | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7c |
| XD-7a-15 | K1b.7a | relation | 93 | HDP-R116 | — | — | K1b.7c, lines 561, 811 and 817 | depends-on | 93 defines preeclampsia without severe features; 561 and 811 name it in treatment rules, 817 says 'Mild preeclampsia' | the later records do not exist; 'Mild preeclampsia' is a different term | open | — | — | — | K1b.7c |
| XD-7a-16 | K1b.7a | relation | 121 | HDP-R119 | — | — | K1b.7c, line 806 | depends-on | 121 defines preeclampsia with severe features; 806 makes it a magnesium indication | the later record does not exist; the edge belongs on it | open | — | — | — | K1b.7c |
| XD-7a-17 | K1b.7a | relation | 157 | HDP-R123 | — | — | K1b.7c, line 808 | depends-on | 157 defines HELLP syndrome; 808 makes it a magnesium indication | the later record does not exist; the edge belongs on it | open | — | — | — | K1b.7c |
| XD-7a-18 | K1b.7a | relation | 181 | HDP-R128 | — | — | K1b.7c, lines 807 and 981–982 | depends-on | 181 defines eclampsia; 807 makes it a magnesium indication and 982 a delivery indication | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7c |
| XD-7a-19 | K1b.7a | relation | 76 | HDP-R113 | — | — | K1b.7d, lines 992–996 | depends-on | 76 defines gestational hypertension; 992 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-20 | K1b.7a | relation | 93 | HDP-R116 | — | — | K1b.7d, lines 998–1002 | depends-on | 93 defines preeclampsia without severe features; 998 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-21 | K1b.7a | relation | 121 | HDP-R119 | — | — | K1b.7d, lines 1004–1009 and 1013–1014 | depends-on | 121 defines preeclampsia with severe features; 1004 and 1013 head its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-22 | K1b.7a | relation | 157 | HDP-R123 | — | — | K1b.7d, lines 1069–1072 | depends-on | 157 defines HELLP syndrome; 1069 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-23 | K1b.7a | relation | 181 | HDP-R128 | — | — | K1b.7d, lines 1074–1079 | depends-on | 181 defines eclampsia; 1074 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-24 | K1b.7a | relation | 50 | HDP-R109 | — | — | K1b.7d, line 1125 | depends-on | 50 defines severe-range BP; 1125 'Treat severe-range BP (≥160/110) immediately' | the later record restates its own threshold; whether it reads the definition is not examined | open | — | — | — | K1b.7d |
| XD-7a-25 | K1b.7a | relation | 332 | HDP-R153 | — | — | K1b.7d, lines 1398–1399 | refines | 332-334 give 81 mg daily, after 12 weeks, until delivery; 1398-1399 give 81 mg daily starting 12-16 weeks, until delivery | the later records do not exist; they concern a future pregnancy | open | — | — | — | K1b.7d |
| XD-7a-26 | K1b.7a | relation | 248–250 | HDP-R142 | — | — | K1b.7d, line 1400 | refines | 248-250 make prior preeclampsia qualify for aspirin prophylaxis; 1400 'MANDATORY for all women with prior preeclampsia' | eligibility and a mandate may be different actions | open | — | — | — | K1b.7d |
| XD-7a-27 | K1b.7a | relation | 244 | HDP-R141 | — | — | K1b.7e, line 1664 | refines | 244 universal risk assessment at the first prenatal visit; 1664 'should be screened … by 12 weeks' gestation' | the later record does not exist; compare with 342 (end of first trimester) | open | — | — | — | K1b.7e |
| XD-7a-28 | K1b.7a | relation | 248–280 | HDP-R143 | — | — | K1b.7e, line 1664 | refines | 248 and 280 state 'Any ONE' and '≥2'; 1664 'high-risk factors or multiple moderate-risk factors should receive low-dose aspirin' | the later record does not exist; it recommends the treatment, so it may depend on the eligibility records instead | open | — | — | — | K1b.7e |
| XD-7a-29 | K1b.7a | relation | 50 | HDP-R109 | — | — | K1b.7e, line 1666 | depends-on | 50 defines severe-range BP; 1666 requires urgent treatment at ≥160/110 mmHg | the later record states its own threshold; whether it reads the definition is not examined | open | — | — | — | K1b.7e |
| XD-7a-30 | K1b.7a | relation | 50 | HDP-R110 | — | — | K1b.7c, lines 570–573 | depends-on | 50 'Single measurement sufficient for treatment initiation'; 570-573 direct treatment of confirmed severe-range BP and its start | the later records do not exist; 572 says 'confirmed', so whether they read this rule or their own confirmation is not examined | open | — | — | — | K1b.7c |
| XD-7a-31 | K1b.7a | relation | 15 | HDP-R094 | — | — | K1b.7b, lines 406–410 | refines | 15 'findings indicating high-risk disease requiring intensive monitoring'; 406-410 give monitoring intervals for preeclampsia with severe features | the later records do not exist; the monitored population and action may differ. The same question arises at 495-498 and 522-527 | open | — | — | — | K1b.7b |

## Earlier-part changes

| Change | XD | Record | Field | Added value |
|---|---|---|---|---|

## Later-reference updates

| Change | Record | Relation | Old target | New target |
|---|---|---|---|---|

## Blocker

- **Batch:** K1b.7b
- **Source:** `hypertensive-disorders-pregnancy-care-pathway.txt`
- **Blocker:** The cross-part ledger cannot record this part's cross-part relations within the pinned ID format. README §8.1.4 requires exactly one `recorded` row per cross-part relation in the records file. Rows are IDed `XD-7x-nn`, and the pinned checker accepts exactly two digits (`check-batches.py` line 967: `re.fullmatch(r"XD-7[a-e]-\d{2}", xid)`). So K1b.7b can open at most 99 rows. The faithful extraction stores 161 cross-part relations on this part's records: depends-on 155, refines 5, restates 1. Seven inherited K1b.7a rows record one each, which leaves 154 new `recorded` rows before any reading-dependent, unsupported or open row is added.
- **Location:** `artifacts/K1b/K1b.7b.md` E.7, block `k1b7b-relations` (committed in `0fadafb9`); `K1b/check-batches.py` line 967; README §8.1.4 ("IDs are `XD-7x-nn`"; "exactly one recorded row per cross-part relation").
- **Evidence:** The complete draft (108 records `HDP-R230`–`HDP-R337` built from the committed expectation blocks, and a 228-row ledger: 31 inherited plus 197 new rows) was checked in the working tree, then withdrawn.
  - The accepted checker reported only the permitted `E-COVER … coverage ends at 550, file has 1678 lines`.
  - `python3 docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --partial K1b.7b` exited 1 with `partial: 98 error(s)`. All 98 errors were `ERROR: xd: XD-7b-100 has a malformed id or originating part 'K1b.7b'` through `XD-7b-197`. There was no other error: every cross-part relation had its recorded row, every inherited row was carried with identity unchanged, and every derived pattern was accepted.
  - The minimal count can be reproduced from the committed block alone: summing origins × targets over the `k1b7b-relations` rows whose targets are `HDP-R0nn`/`HDP-R1nn` gives 161.
- **Provision:** README §8.1.4 (ID format; one recorded row per cross-part relation; same-part relations never in the ledger) and README §8.1 "Format limits": "No part may work around either limit." That rule names record and group IDs; the ledger ID is the same kind of pinned format limit. EXECUTE §7 (a method limitation stops the work; never weaken or bypass a check); prompt §12 (the method cannot represent the source; a genuine decision is needed).
  - Not done, because each is a workaround: merging relations into one row; dropping depends-on edges to fit; storing producer records selectively; renumbering IDs outside the format; editing the checker.
- **Completed:** claim, immutable expectations, and a full draft extraction and ledger (withdrawn), as follows.
  - Claim `01258fbb`.
  - Immutable expectations `0fadafb9`: 108 expected records, 90 condition keys, logic, 85 truth cases (checked against `K1a/logic_oracle.py`: 0 mismatches), units, 42 association rows, timing, groups `HDP-G17`–`HDP-G37`, relations and predicted dispositions.
  - Full draft extraction from those blocks. Accepted checker: only `E-COVER`. Derived patterns were settled against the checker, and the analyst patterns are RA 40 and PS 6, as predicted.
  - Full draft ledger, inherited dispositions:
    - XD-7a-03, 05 (Relation refines → restates), 06, 07, 08, 09 and 10 recorded;
    - XD-7a-04 and XD-7a-31 unsupported;
    - the 22 rows gated to K1b.7c/d/e unchanged.

    New rows: 154 recorded, 22 reading-dependent, 4 unsupported, 17 open gated to K1b.7d.
  - No earlier-part change was needed, so the K1b.7a digest would be unchanged.
  - Prediction deviation, found while drafting: E.9 predicted 155 new recorded rows ("less the 6 inherited rows"). Seven inherited rows record a relation (03, 05, 06, 07, 08, 09, 10), so the correct figure is 154. The expectations are not revised.
- **Incomplete:** everything that needs the records in the file, as follows.
  - Records are absent from the records file (withdrawn; no placeholder).
  - Not done: the ledger dispositions; the verifier `k1b7b-verify` (faults, sweeps, isolation pairs); self-review; template §§1–12 and P1–P5; `--digest K1b.7b`; the parts-ledger digest.
  - Line coverage 383–550 is not in the records file.
- **Affects:** no accepted work; the later parts are exposed to the same limit.
  - K1a: no. The GBS pilot and accepted batches K1b.1–K1b.6: no. K1b.7a: its records and digest are unchanged, and it is carried forward unchanged.
  - Later parts: K1b.7c, K1b.7d and K1b.7e face the same limit wherever their classification consumers depend on multi-record producer classes (for example K1b.7d's delivery timing by status at 992–1013).
- **Recovery:** PLAN repair (owner decision on the ledger format). Options:
  - **R1, proposed.** Widen ledger IDs to two or three digits (`XD-7x-nn` → `XD-7x-nnn` allowed; regex `\d{2,3}`) in README §8.1.4 and `check-batches.py`, with self-test fixtures. No method change, and the identity, carry-forward and one-row rules are unchanged. K1b.7b then resumes from the committed expectations.
  - **R2.** Allow one ledger row to record every relation of one origin, type and producer class. This changes the one-row-per-relation rule and the checker's triple matching.
  - **R3.** Exempt depends-on edges to earlier classification records from the ledger. This loses the cross-part audit for the largest relation class.
  - **Rejected.** Narrowing depends-on to one producer per class: that changes the accepted K1b.7a precedent (E.1 rule 8) and is not a PLAN matter.
