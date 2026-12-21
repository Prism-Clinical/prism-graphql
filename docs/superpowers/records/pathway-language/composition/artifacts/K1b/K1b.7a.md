# K1b.7a — Diagnostic criteria, classification, risk assessment and prophylaxis (lines 1–382 of `hypertensive-disorders-pregnancy-care-pathway.txt`)

Status requested: in-review. Batch: K1b.7a (part of the subdivided source K1b.7). Source: `hypertensive-disorders-pregnancy-care-pathway.txt`, SHA-256 `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e`. Prefix: `HDP`, IDs `HDP-R001`–`HDP-R229`. Records: `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json`.
Base commit: `fb01ccc9aa98ce0f2b194d1e7e618b967a32ff3e`. Claim commit: `6b88d30bfad81606c0b3049806298f54dde1bedc`. Date: 2026-12-21. Method: PROTOCOL.md r3, `k1-records/3`, method-lock hashes verified.

## Expectations

Written from source lines 1–382 and PROTOCOL r3 before any record of this part exists, in the repository or in a temporary file. Immutable after its commit (EXECUTE §9.3). A wrong prediction stays here and is explained under "Prediction deviations". No checker, verifier or record output was used.

Notation. An expected record is named by its first source line and a letter where a line gives several (`E46a`). These names are neutral: they are not record IDs. `S`/`D` are systolic/diastolic pressure in mmHg. `T`/`F` is the absolute expected value of a record's logic; for several readings the values are given in reading order. "UNCOND" and "absent" are the r3 existence readings. A condition is always its positive finding; `not` carries absence.

### E.1 Conventions expected for this range

1. **Population.** The document's population (pregnancy) is scope, not a condition, except where the text states it ("All pregnant patients", 244).
2. **Headings.** A disorder heading (59, 75, 92, 120, 156, 180, 198) names the term being defined, so a definition record beneath it does not carry the term as a condition (that would be circular). Where a statement beneath the heading is about patients who already have the disorder (reclassification 83, HELLP classes 171–173, coding note 223), the heading is an inherited condition. Labels ending in `:` have no marked levels: a label's scope ends at the next label (§5.3).
3. **Slash.** A BP pair or an enzyme pair joined by `/` in a **condition** is an open connective: readings `or` and `and`, each slash site independent (63, 79, 98, 106, 109, 171). A slash in a code, a unit (`mg/dL`), a ratio name (protein/creatinine, sFlt-1/PlGF) or a quotation is not a connective.
4. **Lists.** A list of criteria with a stated count or connective ("ALL of the following required" 95, "ANY ONE constitutes" 123, "all three required" 159, "Any ONE" 248, the `OR` lines 206/212) is settled. A list with none (16, 79–83, 132, 171, 184–186, 209–210, 301–303, 350–352) is an `enumeration` with `and`/`or` readings.
5. **Trailing and leading qualifiers (§5.1 rule 3).** A qualifier after the second of two coordinated items is open (14, 49, 60, 126). A leading adjective is settled when the coordinated words share one head noun ("cerebral or visual symptoms" 147, "right upper quadrant or epigastric pain" 136) and open when it precedes two separate nouns ("New-onset grand mal seizures or coma" 181, "therapeutic-dose heparin or warfarin" 353).
6. **Category with a parenthetical list.** "category (a, b, c)" leaves open whether the category or its listed items decide (113, 147, 186, 215, 271, 276–277, 352): `reference` readings. A parenthetical threshold that only states the measured form of one named finding ("No thrombocytopenia (platelets ≥100,000/μL)") stays with that finding as one condition.
7. **Negation.** "No X"/"without X" in a definition is `not X` with X an `exclusion`. "without A or B" is `not (A or B)`. Line 81 writes the absent state itself with "or" ("<0.3, or <300 mg"), so either stated value satisfies it literally.
8. **Producers for `depends-on`.** A consumer depends on each record of this part whose defined term is exactly the category the condition names, never on a record that only shares vocabulary. No edge from a definition to its own criteria.
9. **`refines`** links a later statement of the same defined term or the same action to the earlier one; a different subtype, a goal, a counselling content or an administrative step is not the same action.
10. **Cues.** Expected cues outside the §4 table, to be reported with the closest synonym: "Terminology" (12), "Definition", "Criteria" (closest `is defined as`), "Classification" (246, 170), "qualifies" (248), "reclassified" (83), "sufficient" (50), "concerning" (131), "suggests" (371), "associated with" (365), "predictive of" (366), "unlikely" (376), "Increased risk" (377), "optimally" (333), "consideration" (356), "FDA-approved" (375), "standard approach" (381), "Requirements" (37), "relative contraindication" (353), "Not Currently Recommended" (362).
11. **k-of-n counts** cannot be written with `and`/`or`/`not` using each condition once; a count is one verbatim condition (accepted GDM M3). The eight moderate-risk factors are expected as their own definitional records so that their thresholds stay checkable, with the count record depending on them.

### E.2 Expected coverage

| Lines | Disposition | Content |
|---|---|---|
| 1–4 | excluded, title-metadata | title |
| 5–11 | excluded, background | epidemiology; line 10 narrates how outcomes improved through three interventions: no instruction |
| 12–19 | analyzed | six defined terms |
| 20–28 | excluded, terminology-reference | SNOMED |
| 29–51 | analyzed | measurement standards, hypertension and severe-range definitions |
| 52–56 | excluded, terminology-reference | LOINC |
| 57–66 | analyzed | chronic hypertension |
| 67–72 | excluded, terminology-reference | ICD-10 |
| 73–74 | excluded, background | statistic |
| 75–83 | analyzed | gestational hypertension |
| 84–86 | excluded, background | progression statistics |
| 87–91 | excluded, terminology-reference | ICD-10 |
| 92–114 | analyzed | preeclampsia without severe features, note 113 |
| 115–119 | excluded, terminology-reference | ICD-10 |
| 120–150 | analyzed | severe features |
| 151–155 | excluded, terminology-reference | ICD-10 |
| 156–163 | analyzed | HELLP definition and criteria |
| 164–169 | excluded, background | "Clinical Pearls": frequencies and timing statistics only |
| 170–174 | analyzed | Tennessee classes |
| 175–179 | excluded, terminology-reference | ICD-10 |
| 180–187 | analyzed | eclampsia |
| 188–192 | excluded, background | timing statistics |
| 193–197 | excluded, terminology-reference | ICD-10 |
| 198–216 | analyzed | superimposed preeclampsia |
| 217–218 | excluded, background | statistics |
| 219–222 | excluded, terminology-reference | ICD-10; the parenthetical at 223 is **not** excluded |
| 223–224 | analyzed | embedded coding directive |
| 225–237 | analyzed | differential diagnosis |
| 238–321 | analyzed | risk assessment and risk factors (statistics and codes inside) |
| 322–330 | excluded, rationale-evidence | trial results |
| 331–337 | analyzed | prescription details |
| 338–340 | excluded, terminology-reference | RxNorm, CPT |
| 341–359 | analyzed | implementation steps, contraindications, special populations |
| 360–382 | analyzed | emerging screening |

**Embedded directives expected in mixed or code material:** 113 (note), 131 (parenthetical), 223, 317, 334 (parenthetical), 358 (parenthetical), 362 (heading), 378, 381. **Examined and expected to give no record:** 10, 35, 73, 85, 165–168, 189–191, 217, 244 second sentence (goal), 251 ("Especially": emphasis, no different outcome), 252, 257, 262, 278, 284, 288, 293–294, 298, 304, 308, 312, 315–316, 318, 329, 372 ("May have role": possibility, not permission; no patient-level condition).

### E.3 Expected records, conditions, polarity and logic

Definitional unless a modality is given. Role is `indication` unless marked: X = exclusion, P = prerequisite, A = earlier-action, J = judgment.

| Exp. | Lines | Content | Conditions and expected logic (readings separated by `‖`) |
|---|---|---|---|
| E13 | 13 | gestational hypertension | new-onset hypertension a, after 20 weeks b, proteinuria X c, end-organ dysfunction X d: `a and b and not (c or d)` |
| E14 | 14 | preeclampsia | hypertension a, proteinuria b, end-organ dysfunction c, after 20 weeks d: `a and (b or c) and d` ‖ `a and (b or (c and d))` |
| E15 | 15 | severe features | specific clinical findings a, laboratory findings b, indicating high-risk disease c: `(a or b) and c` |
| E16 | 16 | HELLP | hemolysis a, elevated liver enzymes b, low platelets c: `a and b and c` ‖ `a or b or c` |
| E17 | 17 | eclampsia | new-onset seizures a, preeclampsia b: `a and b` |
| E18 | 18 | superimposed preeclampsia | new preeclampsia features developing a, chronic hypertension b: `a and b` |
| E38 | 38 | cuff, required | none |
| E39 | 39 | validated automated devices, required | none |
| E40a, E40b | 40 | mercury; aneroid (alternatives), required | none; calibration is an equipment specification, its reach over "Mercury" open (non-structural) |
| E43, E44, E47 | 43, 44, 47 | seated after rest; posture; Korotkoff V, instructed | none |
| E45 | 45 | no caffeine or tobacco use, instructed | caffeine P a, tobacco P b, both within 30 minutes prior: `not (a or b)` |
| E46a | 46 | two measurements ≥4 hours apart for diagnosis, instructed | severe-range BP X a: `not a` |
| E46b | 46 | severe-range BP confirmed within minutes, permitted ("can") | severe-range BP a |
| E49 | 49 | hypertension | S ≥140 a, D ≥90 b, on two occasions c: `(a or b) and c` ‖ `a or (b and c)` |
| E50a | 50 | severe-range BP | S ≥160 a, D ≥110 b: `a or b` |
| E50b | 50 | single measurement sufficient for treatment initiation | severe-range BP a, single measurement b: `a and b`; does not itself direct treatment |
| E60 | 60 | chronic hypertension | diagnosed before pregnancy a, before 20 weeks b, persisting >12 weeks postpartum c: `(a or b) and c` ‖ `a or (b and c)` |
| E63 | 62–65 | chronic criteria | S ≥140 a, D ≥90 b, before pregnancy c, <20 weeks d, white coat: elevated in clinic X e, normal at home X f: `(a or b) and (c or d) and not (e and f)` ‖ `(a and b) and …`; line 64 (primary or secondary) adds no condition |
| E76 | 76 | gestational hypertension | new-onset hypertension a, after 20 weeks b, proteinuria X c, end-organ signs X d, normalization by 12 weeks postpartum e: `a and b and not (c or d) and e` |
| E79 | 78–83 | gestational criteria | S ≥140 a, D ≥90 b, two occasions ≥4 h c, onset after 20 weeks d, proteinuria by ratio X e, by 24-hour collection X f, features of severe disease X g, resolution by 12 weeks postpartum h. Four readings: list `and`/`or` × slash `or`/`and`; e.g. `(a or b) and c and d and (not e or not f) and not g and h` |
| E83b | 83 | reclassified as chronic | gestational hypertension a, persistent beyond 12 weeks (postpartum) b: `a and b` |
| E93 | 93 | preeclampsia without severe features | new-onset hypertension a, after 20 weeks b, proteinuria c, criteria for severe disease X d: `a and b and c and not d` |
| E95 | 95–111 | its criteria (ALL) | S ≥140, D ≥90, two occasions ≥4 h, after 20 weeks; (ratio ≥0.3 or 24-h ≥300 mg or (dipstick 2+ and quantitative methods unavailable P)); and none of: S ≥160, D ≥110, thrombocytopenia, renal insufficiency, AST/ALT, pulmonary edema, severe headache, visual disturbances, RUQ pain (all X). Eight readings: slash at 98 × 106 × 109 |
| E113 | 113 | preeclampsia WITH severe features without proteinuria | hypertension a, end-organ dysfunction b or its five listed items, proteinuria X: `a and b and not p` ‖ `a and (t or r or l or e or n) and not p` |
| E121 | 121 | preeclampsia with severe features | preeclampsia a, criterion indicating severe disease b, significant maternal risk c: `a and (b or c)` |
| E123 | 123–149 | severe features (ANY ONE) | `or` over: BP (S ≥160, D ≥110, two occasions ≥15 minutes apart, at rest); persistent despite therapy; platelets <100,000; LDH/schistocytes/bilirubin; transaminases >2×; RUQ or epigastric pain unresponsive; hematoma, rupture; creatinine >1.1, doubling; oliguria; pulmonary edema; neurologic symptoms; stroke; PRES. Sixteen readings: 126 qualifier over both values or D only × 128 a separate criterion or a qualifier of 126 × 132 any or all × 147 category or listed symptoms |
| E127 | 127 | two readings minutes apart, permitted ("Can") | severe blood pressure (label 125) a |
| E131b | 131 | progressive platelet decline is concerning | progressive decline a; "even if >100,000" is not a restriction |
| E157 | 157 | HELLP | `a and b and c` |
| E159 | 159–162 | HELLP criteria (all three) | `(LDH ≥600 or schistocytes or indirect bilirubin >1.2) and (AST >2× or ALT >2×) and platelets <100,000` |
| E171 | 171 | Class 1 | HELLP h, platelets ≤50,000 a, AST >70 b, ALT >70 c, LDH >600 d: list `and`/`or` × slash `or`/`and`, four readings, each conjoined with h |
| E172, E173 | 172, 173 | Class 2; Class 3 | HELLP h and platelets 50,000–100,000; h and 100,000–150,000: `h and a` |
| E181 | 181 | eclampsia | new-onset n, grand mal seizures a, coma b, preeclampsia c, other cause X d: `n and (a or b) and c and not d` ‖ `((n and a) or b) and c and not d` |
| E183 | 183–186 | eclampsia criteria | seizures a, preeclampsia b, other identifiable cause X c, or its three items X: four readings, list `and`/`or` × category/listed |
| E199 | 199 | superimposed | preeclampsia develops a, pre-existing chronic hypertension b: `a and b` |
| E201 | 201–215 | superimposed criteria | chronic hypertension h **and** ((ratio ≥0.3 and after 20 weeks and not present before 20 weeks) **or** (sudden increase and previously well-controlled; escalating therapy) **or** any severe feature). Four readings: 209/210 `or`/`and` × 215 category/listed items |
| E223 | 223 | also code chronic hypertension, instructed | superimposed preeclampsia (heading 198) |
| E229–E236 | 229–236 | consider each alternative diagnosis, eight records, permitted | evaluating suspected HDP a, judgment J b: `a and b`; the listed findings describe the diagnosis and are not stated as triggers |
| E244 | 244 | risk assessment, recommended ("should") | pregnant patient a |
| E248 | 248–277 | high-risk factors, any ONE qualifies | history of preeclampsia; multifetal; chronic hypertension; (pregestational diabetes and not gestational diabetes X); CKD or its two criteria; autoimmune disease or SLE/APS: four `or` readings |
| E280 | 280–316 | ≥2 moderate-risk factors required | one count condition, P: necessary as worded, not stated as sufficient |
| E282–E314 | 282–314 | eight moderate-risk factors, one record each | nulliparity; BMI ≥30 pre-pregnancy or first trimester (`a or b`); mother or sister; ≥35 at delivery; prior adverse outcome (low birth weight, SGA, stillbirth, abruption: `a or b or (c or d)` ‖ `a and b and (c or d)`); >10 years; IVF; Black race or socioeconomic disadvantage (`a or b`) |
| E317 | 317 | aspirin with this single factor alone, permitted ("Consider") | Black race a, socioeconomic disadvantage b, judgment J c: `(a or b) and c` |
| E332 | 332 | aspirin 81 mg once daily, instructed | none |
| E333a, E333b | 333 | initiate after 12 weeks (instructed); optimally before 16 weeks (recommended) | none; action timing |
| E334a, E334b | 334 | continue until delivery; typically stopped at labor onset or scheduled cesarean, instructed | none; labor onset a, scheduled cesarean b: `a or b` |
| E335a, E335b | 335 | enteric-coated; uncoated, permitted, alternatives | none |
| E336 | 336 | counsel: consistent time daily, instructed | none |
| E342–E347 | 342–347 | steps 1–6, instructed; step 4 gives two alternatives (prescribe; recommend over-the-counter): seven records | only step 3 has one: qualifying patient |
| E350 | 349–352 | contraindications, prohibited | allergy, hypersensitivity, active peptic ulcer with recent bleeding, bleeding disorder or its two items (all X, positive): four readings, any/all × category/listed |
| E353 | 353 | relative contraindication, discouraged | therapeutic-dose t, heparin a, warfarin b (all X): `t and (a or b)` ‖ `(t and a) or b` |
| E356 | 356 | strong consideration, permitted | ≥3 moderate factors a, judgment J b: `a and b` |
| E357 | 357 | document shared decision-making discussion, recommended | declines aspirin a |
| E358a | 358 | non-aspirin NSAIDs are NOT substitutes | none |
| E358b | 358 | non-aspirin NSAIDs contraindicated after 20 weeks, prohibited | after 20 weeks X a |
| E362 | 362 | first-trimester biomarker screening, discouraged | routine clinical use X a |
| E365, E366 | 365, 366 | low PAPP-A (<0.4 MoM); low first-trimester PlGF | one each |
| E371 | 371 | uterine artery Doppler finding | at 11–14 weeks a, elevated index b, bilateral notching c: `a and (b or c)` |
| E375 | 375 | ratio approved for short-term prediction, permitted | symptomatic a, 23–35 weeks b: `a and b` |
| E376, E377 | 376, 377 | ratio <38; ratio ≥38 | one each |
| E378 | 378 | currently used in hospitalized patients, not for screening, descriptive | hospitalized a |
| E381a, E381b | 381 | biomarkers; uterine artery Doppler, discouraged | research setting X a, use for determining aspirin initiation X b: `not a and b` |
| E381c | 381 | clinical risk factors remain the standard approach, recommended | none |

Expected total: **93 records**. The K1b.7 assessment projected 123–160 from line density; the difference is expected to come from criteria lists that define one term and therefore form one record.

### E.4 Expected ambiguities

- **Structural (17):** E14, E16, E49, E60, E63, E79, E95, E113, E123, E171, E181, E183, E201, E248, the prior-adverse-outcome factor (300), E350, E353.
- **Absent readings: none expected. Unconditional readings: none expected.** No expected structural reading removes every condition or the record itself; 172/173 and 229–236 also carry inherited conditions that forbid an unconditional reading.
- **Non-structural:** whether the device bullets 39/40 are alternatives or joint (E39, E40a, E40b); reach of "calibrated" (E40a); "minutes apart" against "at least 15 minutes apart" (E127); whether range endpoints belong to both classes at 50,000 and 100,000 (E172, E173); what counts as one factor (E280, E356); who is "qualifying" (E344); whether "typically stopped" instructs or reports (E334b); whether "not for screening" restricts or reports (E378).

### E.5 Numeric, unit and temporal inventory

| Line | Value and comparator | Boundary behaviour expected |
|---|---|---|
| 38 | bladder ≥80% of arm circumference | 80 included |
| 40 | calibrated within past 6 months | |
| 43, 45 | 10-minute rest; 30 minutes prior | |
| 46, 79, 98 | at least 4 hours apart / ≥4 hours | 4 h included |
| 49, 63, 79, 98 | S ≥140, D ≥90 mmHg | 139/89 F, 140 T, 90 T |
| 50, 106, 126 | S ≥160, D ≥110 mmHg | 159/109 F, 160 T, 110 T |
| 126 | at least 15 minutes apart | 14 F, 15 T |
| 60, 83 | >12 weeks / beyond 12 weeks; by 12 weeks postpartum | exactly 12: resolved "by" T, "beyond" F |
| 60, 63 | before 20 / <20 weeks | 20 F |
| 13, 14, 76, 80, 93, 98, 203 | after 20 weeks | exactly 20 0/7 is not settled by "after 20 weeks"; the words are kept |
| 81, 101, 102, 204 | ratio <0.3 / ≥0.3; <300 / ≥300 mg per 24 h | 0.3 and 300 are proteinuria |
| 103 | dipstick 2+ or greater | only if quantitative methods unavailable |
| 107, 131, 162 | ≥100,000; <100,000/μL | 100,000: no thrombocytopenia |
| 108, 140 | <1.1; >1.1 mg/dL, or doubling | exactly 1.1 satisfies neither 108 nor 140; the definition at 93 still classifies such a patient, so this is a reported discrepancy, not an omission |
| 109, 135, 161 | <2×; >2× upper limit | exactly 2×: as for 1.1 |
| 141 | <500 mL in 24 hours | 500 F |
| 160, 171 | LDH ≥600 IU/L; class 1 >600 IU/L | 600 meets the criterion, not class 1 |
| 160 | indirect bilirubin >1.2 mg/dL | 1.2 F |
| 171 | platelets ≤50,000; AST/ALT >70 IU/L | 50,000 T; 70 F |
| 172, 173 | 50,000–100,000; 100,000–150,000/μL | endpoints open; class 3 lies outside the HELLP criterion at 162 |
| 244 | first prenatal visit, ideally 8–12 weeks | |
| 248, 280, 356, 317 | any ONE; ≥2; ≥3; single factor alone | high-risk 0 F, 1 T; moderate 1 F, 2 T; strong consideration 2 F, 3 T; factor 8 alone: consider |
| 271 | creatinine >1.1 mg/dL | 1.1 F |
| 287 | BMI ≥30 kg/m² | 29.9 F, 30 T |
| 297 | ≥35 years at delivery | 34 F, 35 T |
| 301 | <5th percentile | |
| 307 | >10 years | 10 F |
| 332, 345 | 81 mg, once daily / daily | |
| 333 | after 12 weeks; optimally before 16 weeks | |
| 334 | until delivery; onset of labor; scheduled cesarean | |
| 342 | by end of first trimester | |
| 347 | at each prenatal visit | |
| 358 | after 20 weeks | |
| 365 | <0.4 MoM | 0.4 F |
| 371, 375 | 11–14 weeks; 23–35 weeks | |
| 376, 377 | <38; ≥38; next 1 week | 38 is increased risk |

### E.6 Source-derived truth cases

| Case | Record | Situation | Expected |
|---|---|---|---|
| C1 | E13 | all present, no proteinuria, no dysfunction / plus dysfunction | T / F |
| C2 | E14 | hypertension and proteinuria, not after 20 weeks | F ‖ T |
| C3 | E16 | hemolysis only | F ‖ T |
| C4 | E45 | tobacco use only / neither | F / T |
| C5 | E46a | severe-range / not severe-range | F / T |
| C6 | E49 | S only, once / D only, once / D only, twice / neither, twice | F‖T / F‖F / T‖T / F‖F |
| C7 | E50a | neither / S only / D only / both | F / T / T / T |
| C8 | E60 | before pregnancy, not persisting / before 20 weeks, not persisting / before 20 weeks, persisting | F‖T / F‖F / T‖T |
| C9 | E63 | S only, before pregnancy / both, before pregnancy / both, white coat / both, elevated in clinic and also at home | T‖F / T‖T / F‖F / T‖T |
| C10 | E76 | all met but not normalized | F |
| C11 | E79 (and-or, and-and, or-or, or-and) | S only, everything else met / both, everything met / everything met but severe feature present | T,F,T,T / T,T,T,T / F,F,T,T |
| C12 | E95 | BP both; dipstick 2+ only, quantitative available / unavailable; no severe features | F in all / T in all |
| C13 | E95 | BP both, ratio ≥0.3, S 165 and D 100 | T exactly in the readings with 106 `and` |
| C14 | E95 | AST alone raised | T exactly in the readings with 109 `and` |
| C15 | E95 | S 145 and D 85, otherwise met | T exactly in the readings with 98 `or` |
| C16 | E113 | hypertension, thrombocytopenia as dysfunction, no proteinuria / with proteinuria | T‖T / F‖F |
| C17 | E121 | severe criterion without preeclampsia | F |
| C18 | E123 | S ≥160 once only / D ≥110 once only | T exactly where the qualifier governs D only (and 128 is a separate criterion) / F everywhere |
| C19 | E123 | schistocytes only | T exactly in the "any" readings |
| C20 | E123 | persistent despite therapy alone | T exactly where 128 is a separate criterion |
| C21 | E123 | new-onset persistent visual symptom outside the listed five | T exactly in the category readings |
| C22 | E123 | pulmonary edema only / nothing | T everywhere / F everywhere |
| C23 | E159 | LDH and platelets, enzymes normal / schistocytes, ALT, platelets | F / T |
| C24 | E171 (and-or, and-and, or-or, or-and) | HELLP, platelets 40,000 only / all but ALT / all without HELLP | F,F,T,T / T,F,T,T / F,F,F,F |
| C25 | E181 | coma not new-onset, preeclampsia, no other cause / coma new-onset | F‖T / T‖T |
| C26 | E183 (and-category, and-listed, or-category, or-listed) | seizures, preeclampsia, a cause outside the three | F,T,T,T |
| C27 | E201 | chronic hypertension, sudden increase of controlled BP, no escalation | T exactly in the 209/210 `or` readings |
| C28 | E201 | ratio ≥0.3 present before 20 weeks, nothing else / no chronic hypertension, everything else | F / F everywhere |
| C29 | E201 | a severe feature outside the listed five (stroke) | T exactly in the category readings |
| C30 | E248 | gestational diabetes only / pregestational diabetes only / creatinine 1.2 only, no CKD diagnosis | F / T / T exactly in the CKD-criteria readings |
| C31 | prior outcome (300) | SGA only | T‖F |
| C32 | E317 | socioeconomic disadvantage, considered / judgment absent | T / F |
| C33 | E350 (any-category, any-listed, all-category, all-listed) | peptic ulcer without recent bleeding / aspirin allergy only / hemophilia as a bleeding disorder only | F×4 / T,T,F,F / T,T,F,F |
| C34 | E353 | warfarin, not therapeutic-dose / heparin, not therapeutic-dose | F‖T / F‖F |
| C35 | E371 | notching at 12 weeks / notching, not at 11–14 weeks | T / F |
| C36 | E381a, E381b | research setting / clinical use to decide aspirin | F / T |

### E.7 Expected groups, relations and patterns

- **Groups (16):** terms 13–18; equipment 38–40; technique 43–47; line 50; 78–83; 123–149; classes 171–173 (shared: HELLP heading); differential 229–236 (shared: the lead-in's two conditions); moderate factors 280–317; prescription 332–336; steps 342–347; contraindications 349–353; special populations 356–358; serum biomarkers 365–366; ratio 375–378; line 381 biomarkers/Doppler (shared: both conditions).
- **alternative-to (3):** E40b→E40a, E335b→E335a, step 4 over-the-counter→prescribe.
- **exception-to (4):** E46b→E46a; E317→E280; E350→E332; E353→E332.
- **refines (19):** E63→E60, E76→E13, E79→E76, E83b→E60, E121→E113, E123→E15, E127→E46b, E157→E16, E159→E157, E181→E17, E183→E181, E199→E18, E201→E199, E333b→E333a, E334b→E334a, step 1→E244, and both step-4 records→E332; E381a→E362.
- **depends-on (62):** hypertension (E49) from E13, E14, E60, E76, E93, E113; severe-range (E50a) from E46a, E46b, E50b; preeclampsia (E14) from E17, E18, E121, E181, E183, E199; chronic hypertension (E60, E63) from E18, E199, E201, E248; severe features (E123) from E79, E93, E121, E201, and E15 from E201; gestational hypertension (E13, E76, E79) from E83b; HELLP (E16, E157, E159) from the three classes; superimposed (E18, E199, E201) from E223; the eight factor records from E280 and from E356, the eighth also from E317; eligibility (E248, E280) from step 3.
- **follows: none. shares-evidence-with: none. restates: none. conflicts-with: none definitive.** Candidates examined: 126/127/46 intervals (reading-dependent); class boundaries (reading-dependent); class 3 against 162 (unreachable class, not incompatible actions); ≥3 "consideration" against ≥2 eligibility (compatible); 357 "decline" (no earlier action is named, so no `follows`).
- **repeated-assessment (exactly 4):** E46a, E46b, E127, step 6 (347). Not: 126 (a criterion), 49, 79, 98 (criteria), 244/342 (one assessment), 336 (dosing).
- **other:** `procedure-specification` on exactly 8: E38, E39, E40a, E40b, E43, E44, E45, E47.
- **provider-judgment (10):** E229–E236, E317, E356.
- **required-prerequisites (3):** E45, E95 (dipstick), E280.
- **Sequences.** Steps 1–6 (342–347) are numbered; the text states no entry condition between them, so no step depends on or follows another. Aspirin windows are ordered 12 < 16 weeks < labor onset/delivery.

### E.8 Expected interpretations and omissions

- **Interpretation:** E50a and the nine moderate-factor records (their definitional cue is carried by position from 49 and 246); the anchor "prior" in E45; the subject and the postpartum anchor of E83b; "this single moderate risk factor" in E317.
- **Omissions: none expected.** Examined: creatinine and transaminases exactly at the threshold (93 gives an outcome); severe-range BP without proteinuria or end-organ dysfunction (76 gives an outcome although 82 does not); the case after a contraindication (the prohibition is the outcome); "suspected HDP" (a clinical term, not a coined category).

### E.9 Expected cross-part dependencies (opened, not resolved)

No condition of this range cites a later line, so no `forward-citation` row is expected. Candidate `relation` rows, each because a later line names the same defined term or action: 223 ↔ 1484 (coding); 83 ↔ 1210, 1274 (postpartum reclassification); 50 ↔ 570–575, 668 (severe-range treatment) and 50 parenthetical ↔ 668, 673 (single measurement against 15 minutes); 123 ↔ 430–444 (laboratory severe features); 159–162 ↔ 450, 507 (HELLP thresholds); 101–103 ↔ 463, 475 (ratio, dipstick); the classifications ↔ 400–406, 485–522 (surveillance), 560–565, 806–817 (treatment, magnesium), 992–1013 (delivery timing); aspirin ↔ 1397–1400 (preconception) and 1664 (summary). Their type stays open until the later record exists.

## Cross-part dependencies

Rows are opened after extraction, once their anchor records exist.

| ID | From part | Kind | Source lines | Anchor record | Anchor condition | Cited lines | Expected target | Relation | Evidence | Why not final | Status | Origin record | Target record | Rationale | Gate |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| XD-7a-01 | K1b.7a | relation | 223 | HDP-R041 | — | — | K1b.7e, line 1484 | refines | 223 directs 'Also code underlying chronic hypertension with O10.xx series'; 1484 repeats the coding instruction with 'Must' | the later record does not exist; its modality differs ('Must') | open | — | — | — | K1b.7e |
| XD-7a-02 | K1b.7a | relation | 83 | HDP-R024 | — | — | K1b.7d, lines 1210 and 1274 | refines | 83 'if persistent beyond 12 weeks, reclassified as chronic hypertension'; 1210 and 1274 state the same reclassification for BP elevated >12 weeks postpartum | the later records do not exist; 1210 and 1274 name BP, not gestational hypertension | open | — | — | — | K1b.7d |
| XD-7a-03 | K1b.7a | relation | 44 | HDP-R012 | — | — | K1b.7b, line 416 | refines | 44 lists back supported, feet flat, arm at heart level; 416 'Proper technique' repeats these for home measurement | home measurement by the patient may be a different action; examine with 43 | open | — | — | — | K1b.7b |
| XD-7a-04 | K1b.7a | relation | 101–103 | HDP-R026 | — | — | K1b.7b, lines 463, 469 and 474–475 | refines | 101-103 give the ratio, 24-hour and dipstick criteria; 463, 469 and 474-475 give the same tests, and 475 adds 'requires confirmation' for the dipstick | the later records do not exist; whether they restate a criterion or a test result is not examined | open | — | — | — | K1b.7b |
| XD-7a-05 | K1b.7a | relation | 123–149 | HDP-R029 | — | — | K1b.7b, lines 430–444 | refines | 126-149 list the severe features; 430, 436, 443 and 444 call platelet, creatinine, AST and ALT thresholds a 'severe feature' | the later records do not exist | open | — | — | — | K1b.7b |
| XD-7a-06 | K1b.7a | relation | 159–162 | HDP-R033 | — | — | K1b.7b, lines 450 and 507 | refines | 160 gives LDH ≥600 IU/L as a HELLP criterion; 450 calls it a 'diagnostic criterion' and 507 names it with HELLP | the later records do not exist; 507 is a delivery indication, possibly depends-on | open | — | — | — | K1b.7b |
| XD-7a-07 | K1b.7a | relation | 60 | HDP-R020 | — | — | K1b.7b, lines 395–398 | depends-on | 60 defines chronic hypertension; 395 heads a visit schedule 'Chronic Hypertension (Well-Controlled)' | the later records do not exist; the edge belongs on them | open | — | — | — | K1b.7b |
| XD-7a-08 | K1b.7a | relation | 76 | HDP-R022 | — | — | K1b.7b, lines 400–404, 485–488 and 516–520 | depends-on | 76 defines gestational hypertension; 400, 485 and 516 head schedules for it | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7b |
| XD-7a-09 | K1b.7a | relation | 93 | HDP-R025 | — | — | K1b.7b, lines 400–404, 490–493 and 516–520 | depends-on | 93 defines preeclampsia without severe features; 400, 490 and 516 head schedules for it | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7b |
| XD-7a-10 | K1b.7a | relation | 121 | HDP-R028 | — | — | K1b.7b, lines 406–410, 495–498 and 522–527 | depends-on | 121 defines preeclampsia with severe features; 406, 495 and 522 head schedules for it | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7b |
| XD-7a-11 | K1b.7a | relation | 50 | HDP-R018 | — | — | K1b.7c, lines 570–575 and 668–673 | depends-on | 50 defines severe-range BP; 570 and 668 direct treatment of 'severe-range BP' | the later records restate their own threshold (≥160/110, with a slash); whether they read the definition is not examined | open | — | — | — | K1b.7c |
| XD-7a-12 | K1b.7a | relation | 50 | HDP-R019 | — | — | K1b.7c, lines 668 and 673 | conflicts-with | 50 'single measurement sufficient for treatment initiation'; 668 'sustained for 15 minutes requires immediate treatment' and 673 'repeat after 15 minutes' | possible conflict only: sufficiency for initiation and a required repeat may be compatible | open | — | — | — | K1b.7c |
| XD-7a-13 | K1b.7a | relation | 60 | HDP-R020 | — | — | K1b.7c, lines 565–568 and 816 | depends-on | 60 defines chronic hypertension; 565 directs its treatment and 816 excludes it from magnesium | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7c |
| XD-7a-14 | K1b.7a | relation | 76 | HDP-R022 | — | — | K1b.7c, lines 560 and 815 | depends-on | 76 defines gestational hypertension; 560 and 815 name it in treatment rules | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7c |
| XD-7a-15 | K1b.7a | relation | 93 | HDP-R025 | — | — | K1b.7c, lines 561, 811 and 817 | depends-on | 93 defines preeclampsia without severe features; 561 and 811 name it in treatment rules, 817 says 'Mild preeclampsia' | the later records do not exist; 'Mild preeclampsia' is a different term | open | — | — | — | K1b.7c |
| XD-7a-16 | K1b.7a | relation | 121 | HDP-R028 | — | — | K1b.7c, line 806 | depends-on | 121 defines preeclampsia with severe features; 806 makes it a magnesium indication | the later record does not exist; the edge belongs on it | open | — | — | — | K1b.7c |
| XD-7a-17 | K1b.7a | relation | 157 | HDP-R032 | — | — | K1b.7c, line 808 | depends-on | 157 defines HELLP syndrome; 808 makes it a magnesium indication | the later record does not exist; the edge belongs on it | open | — | — | — | K1b.7c |
| XD-7a-18 | K1b.7a | relation | 181 | HDP-R037 | — | — | K1b.7c, lines 807 and 981–982 | depends-on | 181 defines eclampsia; 807 makes it a magnesium indication and 982 a delivery indication | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7c |
| XD-7a-19 | K1b.7a | relation | 76 | HDP-R022 | — | — | K1b.7d, lines 992–996 | depends-on | 76 defines gestational hypertension; 992 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-20 | K1b.7a | relation | 93 | HDP-R025 | — | — | K1b.7d, lines 998–1002 | depends-on | 93 defines preeclampsia without severe features; 998 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-21 | K1b.7a | relation | 121 | HDP-R028 | — | — | K1b.7d, lines 1004–1009 and 1013–1014 | depends-on | 121 defines preeclampsia with severe features; 1004 and 1013 head its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-22 | K1b.7a | relation | 157 | HDP-R032 | — | — | K1b.7d, lines 1069–1072 | depends-on | 157 defines HELLP syndrome; 1069 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-23 | K1b.7a | relation | 181 | HDP-R037 | — | — | K1b.7d, lines 1074–1079 | depends-on | 181 defines eclampsia; 1074 heads its delivery timing | the later records do not exist; the edges belong on them | open | — | — | — | K1b.7d |
| XD-7a-24 | K1b.7a | relation | 50 | HDP-R018 | — | — | K1b.7d, line 1125 | depends-on | 50 defines severe-range BP; 1125 'Treat severe-range BP (≥160/110) immediately' | the later record restates its own threshold; whether it reads the definition is not examined | open | — | — | — | K1b.7d |
| XD-7a-25 | K1b.7a | relation | 332 | HDP-R062 | — | — | K1b.7d, lines 1398–1399 | refines | 332-334 give 81 mg daily, after 12 weeks, until delivery; 1398-1399 give 81 mg daily starting 12-16 weeks, until delivery | the later records do not exist; they concern a future pregnancy | open | — | — | — | K1b.7d |
| XD-7a-26 | K1b.7a | relation | 248–250 | HDP-R051 | — | — | K1b.7d, line 1400 | refines | 248-250 make prior preeclampsia qualify for aspirin prophylaxis; 1400 'MANDATORY for all women with prior preeclampsia' | eligibility and a mandate may be different actions | open | — | — | — | K1b.7d |
| XD-7a-27 | K1b.7a | relation | 244 | HDP-R050 | — | — | K1b.7e, line 1664 | refines | 244 universal risk assessment at the first prenatal visit; 1664 'should be screened … by 12 weeks' gestation' | the later record does not exist; compare with 342 (end of first trimester) | open | — | — | — | K1b.7e |
| XD-7a-28 | K1b.7a | relation | 248–280 | HDP-R052 | — | — | K1b.7e, line 1664 | refines | 248 and 280 state 'Any ONE' and '≥2'; 1664 'high-risk factors or multiple moderate-risk factors should receive low-dose aspirin' | the later record does not exist; it recommends the treatment, so it may depend on the eligibility records instead | open | — | — | — | K1b.7e |
| XD-7a-29 | K1b.7a | relation | 50 | HDP-R018 | — | — | K1b.7e, line 1666 | depends-on | 50 defines severe-range BP; 1666 requires urgent treatment at ≥160/110 mmHg | the later record states its own threshold; whether it reads the definition is not examined | open | — | — | — | K1b.7e |

## Earlier-part changes

| Change | XD | Record | Field | Added value |
|---|---|---|---|---|

## Later-reference updates

| Change | Record | Relation | Old target | New target |
|---|---|---|---|---|

## 1. Reviewer navigation

Range: lines 1–382 of 1678, the diagnostic and risk-assessment part of the source. Three dense regions: the definitions and criteria of the disorders (49–215, records R017–R040), the risk factors (244–317, R050–R061) and the aspirin protocol (332–358, R062–R082). The rest is measurement technique (R007–R016), the differential (R042–R049) and emerging screening (R083–R093).

Most likely to be wrong, and why:

1. **R029 (123–149, severe features):** 30 conditions and 16 readings, crossing four independent questions.
2. **R023 (78–83) and R026 (95–111):** slash pairs inside conditions; R023's list has no connective, R026's exclusions are negated.
3. **R040 (201–215):** a population condition over three `OR` branches, one of which is an unconnected pair.
4. **R051, R052 and R053–R060:** `≥2` is one verbatim prerequisite, not logic, and each factor is its own record.
5. **The relation set (89 edges):** 62 are `depends-on` from a named category to the records that define it.

The glossary at 13–18 and the later definitions state several terms twice in different words. Both are recorded and joined by `refines`, never `restates`, because each later text adds or changes a condition.

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|
| 1–4 | excluded | title-metadata | title | — |
| 5–11 | excluded | background | epidemiology; line 10 narrates how outcomes improved through three interventions and directs nothing | — |
| 12–19 | analyzed | — | — | R001–R006 |
| 20–28 | excluded | terminology-reference | SNOMED CT codes | — |
| 29–51 | analyzed | — | — | R007–R019 |
| 52–56 | excluded | terminology-reference | LOINC codes | — |
| 57–66 | analyzed | — | — | R020–R021 |
| 67–72 | excluded | terminology-reference | ICD-10-CM codes | — |
| 73–74 | excluded | background | frequency and comparative risk | — |
| 75–83 | analyzed | — | — | R022–R024 |
| 84–86 | excluded | background | progression statistics | — |
| 87–91 | excluded | terminology-reference | ICD-10-CM codes | — |
| 92–114 | analyzed | — | — | R025–R027 |
| 115–119 | excluded | terminology-reference | ICD-10-CM codes | — |
| 120–150 | analyzed | — | — | R028–R031 |
| 151–155 | excluded | terminology-reference | ICD-10-CM codes | — |
| 156–163 | analyzed | — | — | R032–R033 |
| 164–169 | excluded | background | frequencies, timing of presentation and mortality figures | — |
| 170–174 | analyzed | — | — | R034–R036 |
| 175–179 | excluded | terminology-reference | ICD-10-CM codes | — |
| 180–187 | analyzed | — | — | R037–R038 |
| 188–192 | excluded | background | timing statistics | — |
| 193–197 | excluded | terminology-reference | ICD-10-CM codes | — |
| 198–216 | analyzed | — | — | R039–R040 |
| 217–218 | excluded | background | frequency and comparative outcomes | — |
| 219–222 | excluded | terminology-reference | ICD-10-CM codes; the coding directive at 223 is analyzed | — |
| 223–224 | analyzed | — | — | R041 |
| 225–237 | analyzed | — | — | R042–R049 |
| 238–321 | analyzed | — | — | R050–R061 |
| 322–330 | excluded | rationale-evidence | USPSTF 2021 review results and safety findings | — |
| 331–337 | analyzed | — | — | R062–R069 |
| 338–340 | excluded | terminology-reference | RxNorm and CPT codes | — |
| 341–359 | analyzed | — | — | R070–R082 |
| 360–382 | analyzed | — | — | R083–R093 |

Totals: 292 analyzed + 90 excluded = 382 lines = 382, each line exactly once. Lines 383–1678 are not extracted.

**Analyzed lines without a record.** Structural headings and lead-ins: 12, 29–31, 33, 35, 37, 42, 57, 59, 75, 92, 120, 156, 170, 180, 198, 225, 227, 238–240, 242, 246, 320, 331, 341, 349, 355, 360, 364, 370, 374. Several of these carry an inherited condition or a cue and are cited that way. Text read and not a requirement: 278 (statistic), 318 (a note on what race represents), 367, 368, 379 (codes), 372 ("May have role in further risk stratification": a possibility without an action).

**Excluded passages reread for embedded directives.** Every excluded line was searched for directive words (verifier code `DIRECTIVE`) and read. Four lines contain one: 8, 166 and 189 ("can": possibility or frequency), and 10 ("treatment", in a sentence reporting how outcomes improved). None directs an action. The directive hidden in the code list, line 223, is recorded (R041).

## 3. Counts

`check-records.py` prints no summary while coverage ends before the file does, so its output is given in §13 and the counts below are computed from the records file. The table repeats the format of earlier batches.

| Measure | Value |
|---|---|
| Records / distinct (not restating) | 93 / 93 |
| Conditions (in every reading / in some readings only) | 241 (209 / 32) |
| Condition roles | indication 181, exclusion 45, judgment 10, prerequisite 4, earlier-action 1 |
| Modalities | definitional 45, instructed 18, permitted 15, required 4, recommended 4, discouraged 4, prohibited 2, descriptive 1 |
| Record provenance | explicit 83, interpretation 10 |
| Condition provenance | explicit 235, interpretation 6 |
| Groups / grouped records / records with `modalitySource` | 16 / 73 / 32 |
| Ambiguities / structural / absent readings / unconditional readings | 29 / 17 / 0 / 0 |
| Relations | 89 |
| Omission records (`unstated-clinical`) | 0 |
| Cumulative over the source | the same: this is the first part. IDs used R001–R093 of R001–R229; groups G01–G16 |

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|
| repeated-assessment | 4 | 0 |
| shared-evidence | 0 | 0 |
| conditional-follow-up | 0 | 0 |
| multiple-indications | 19 | 5 |
| alternative-recommendations | 6 | 0 |
| conjunctions-alternatives | 43 | 3 |
| exclusions-contraindications | 18 | 0 |
| required-prerequisites | 3 | 0 |
| completion-of-earlier-actions | 1 | 0 |
| temporal-conditions | 44 | 0 |
| dependent-decisions | 27 | 0 |
| mixed-evidence-scope | 4 | 0 |
| conflicting-recommendations | 0 | 0 |
| provider-judgment | 10 | 0 |
| missing-source-information | 0 | 0 |
| other | 8 | 0 |

`other` is `procedure-specification` on all 8 records. The reading-dependent column is not added to the definitive one.

## 4. Ambiguities and competing readings

Structural ambiguities decide a record's logic. The others change no logic.

| Record | Lines | Kind | Structural? | Open point | Readings (logic) | Patterns that differ |
|---|---|---|---|---|---|---|
| R002 | 14 | qualifier-scope | yes | 'after 20 weeks' follows the second of two findings joined by 'or' (§5.1 rule 3): it may govern the whole description or only the end-organ dysfunction. | 'after 20 weeks' governs the whole description: `c1 and (c2 or c3) and c4`; 'after 20 weeks' governs end-organ dysfunction only: `c1 and (c2 or (c3 and c4))` | — |
| R004 | 16 | enumeration | yes | 'Hemolysis, Elevated Liver enzymes, Low Platelets' lists three findings without a connective (§6.4). Lines 157 and 159 state the connective for their own statements, not for this one. | the listed findings together: `c1 and c2 and c3`; any listed finding: `c1 or c2 or c3` | multiple-indications, conjunctions-alternatives |
| R008 | 39 | reference | no | The three equipment bullets (38-40) are listed without a connective, and the last two name different device types. The words leave open whether an automated device and a manual device are alternatives or are both part of the required equipment. No condition changes; under the first reading this record would be an alternative to the other device records, which is described here and not recorded as a relation. | automated and manual devices are alternatives; each bullet is an equipment requirement of its own | — |
| R009 | 40 | reference | no | The three equipment bullets (38-40) are listed without a connective, and the last two name different device types. The words leave open whether an automated device and a manual device are alternatives or are both part of the required equipment. No condition changes; under the first reading this record would be an alternative to the other device records, which is described here and not recorded as a relation. | automated and manual devices are alternatives; each bullet is an equipment requirement of its own | — |
| R009 | 40 | qualifier-scope | no | 'calibrated within past 6 months' follows the second of two device types joined by 'or'; whether it also governs the mercury device is open. It is an equipment specification, not a condition, so the readings change no condition. | the calibration requirement governs both device types; the calibration requirement governs aneroid devices only | — |
| R010 | 40 | reference | no | The three equipment bullets (38-40) are listed without a connective, and the last two name different device types. The words leave open whether an automated device and a manual device are alternatives or are both part of the required equipment. No condition changes; under the first reading this record would be an alternative to the other device records, which is described here and not recorded as a relation. | automated and manual devices are alternatives; each bullet is an equipment requirement of its own | — |
| R017 | 49 | qualifier-scope | yes | 'on two occasions' follows the second of two values joined by 'OR' (§5.1 rule 3). | 'on two occasions' governs both values: `(c1 or c2) and c3`; 'on two occasions' governs the diastolic value only: `c1 or (c2 and c3)` | — |
| R020 | 60 | qualifier-scope | yes | 'persisting >12 weeks postpartum' follows two onsets joined by 'OR' (§5.1 rule 3). | persistence governs both onsets: `(c1 or c2) and c3`; persistence governs onset before 20 weeks only: `c1 or (c2 and c3)` | — |
| R021 | 62–65 | connective | yes | '≥140/90 mmHg' joins systolic and diastolic pressure with a slash, which admits either connective (§6.4). Lines 49 and 50 write 'OR' for their own statements, which does not settle this one. | '/' read as 'or': `(c1 or c2) and (c3 or c4) and not (c5 and c6)`; '/' read as 'and': `(c1 and c2) and (c3 or c4) and not (c5 and c6)` | — |
| R023 | 78–83 | enumeration | yes | The criteria are listed without a connective or a count (contrast lines 95 and 123), and '≥140/90' joins two values with a slash. The two open points are crossed in this one structural ambiguity. | list: all items together; '/' as 'or': `((c1 or c2) and c3) and c4 and (not c5 or not c6) and not c7 and c8`; list: all items together; '/' as 'and': `((c1 and c2) and c3) and c4 and (not c5 or not c6) and not c7 and c8`; list: any listed item; '/' as 'or': `((c1 or c2) and c3) or c4 or (not c5 or not c6) or not c7 or c8`; list: any listed item; '/' as 'and': `((c1 and c2) and c3) or c4 or (not c5 or not c6) or not c7 or c8` | multiple-indications |
| R026 | 95–111 | connective | yes | 'ALL of the following required' settles the list. Three slashes join two values each: '≥140/90' (98), '≥160/110' (106) and 'AST/ALT' (109). Each admits either connective (§6.4) and each is read independently; the 'and'/'or' names how the two raised values combine before 'No' negates them at 106 and 109. | 8 readings, in the records file and hand-written in §16 (`C` table) | — |
| R027 | 113 | reference | yes | 'end-organ dysfunction (…, or neurologic symptoms)' names a category with a parenthetical list; the words leave open whether the category or its listed items decide. | the category end-organ dysfunction, with the items as examples: `c1 and c2 and not c8`; the listed items as the criteria: `c1 and (c3 or c4 or c5 or c6 or c7) and not c8` | multiple-indications |
| R029 | 123–149 | qualifier-scope | yes | 'ANY ONE constitutes severe features' settles 'or' across the criteria. Four open points are crossed in this one structural ambiguity: the qualifier after the second of two values joined by 'OR' (126); whether 'Persistent despite antihypertensive therapy' (128), which has no subject, is a criterion of its own or qualifies the severe blood pressure of line 126; the three hemolysis findings listed without a connective (132); and whether the symptom category or its parenthetical list decides (147). | 16 readings, in the records file and hand-written in §16 (`C` table) | — |
| R030 | 127 | reference | no | 'minutes apart' does not say whether an interval shorter than the 'at least 15 minutes apart' of line 126 is meant. No condition changes. Under the first reading this permission departs from the interval of the line 126 criterion; that possible exception is described here and not recorded. | any interval of minutes, including less than 15; an interval of minutes that still meets line 126 | — |
| R034 | 171 | enumeration | yes | Three values are listed without a connective, and 'AST/ALT' joins two tests with a slash. The two open points are crossed in this one structural ambiguity. | list: all values together; 'AST/ALT' as 'or': `c1 and (c2 and (c3 or c4) and c5)`; list: all values together; 'AST/ALT' as 'and': `c1 and (c2 and (c3 and c4) and c5)`; list: any listed value; 'AST/ALT' as 'or': `c1 and (c2 or (c3 or c4) or c5)`; list: any listed value; 'AST/ALT' as 'and': `c1 and (c2 or (c3 and c4) or c5)` | multiple-indications |
| R035 | 172 | reference | no | Whether the range '50,000-100,000' includes its endpoints is not settled. The neighbouring class shares the values 50,000 (Class 1) and 100,000 (Class 3), so at that value the classes overlap under the inclusive reading only; no conflict is recorded. The condition keeps the words in both readings. | endpoints included; endpoints not both included | — |
| R036 | 173 | reference | no | Whether the range '100,000-150,000' includes its endpoints is not settled. The neighbouring class shares the value 100,000 (Class 2), so at that value the classes overlap under the inclusive reading only; no conflict is recorded. The condition keeps the words in both readings. | endpoints included; endpoints not both included | — |
| R037 | 181 | qualifier-scope | yes | 'New-onset' precedes two separate nouns joined by 'or' (§5.1 rule 3). | 'New-onset' governs seizures and coma: `c1 and (c2 or c3) and c4 and not c5`; 'New-onset' governs seizures only: `((c1 and c2) or c3) and c4 and not c5` | — |
| R038 | 183–186 | enumeration | yes | The criteria are listed without a connective or a count, and '(epilepsy, metabolic disorder, intracranial pathology)' may give examples of the category or its whole content. The two open points are crossed in this one structural ambiguity. | list: all items together; the category other identifiable cause: `c1 and c2 and not c3`; list: all items together; the listed causes: `c1 and c2 and not (c4 or c5 or c6)`; list: any listed item; the category other identifiable cause: `c1 or c2 or not c3`; list: any listed item; the listed causes: `c1 or c2 or not (c4 or c5 or c6)` | multiple-indications, conjunctions-alternatives |
| R040 | 201–215 | enumeration | yes | 'OR' (206, 212) settles the three branches. Two open points inside them are crossed in this one structural ambiguity: lines 209-210 list two items without a connective, and line 215 refers to 'any severe feature as defined above' but lists five, fewer than lines 123-149. | lines 209-210 either item; line 215 any severe feature as defined above: `c1 and ((c2 and c3 and not c4) or ((c5 and c6) or c7) or c8)`; lines 209-210 either item; line 215 the listed severe features: `c1 and ((c2 and c3 and not c4) or ((c5 and c6) or c7) or (c9 or c10 or c11 or c12 or c13))`; lines 209-210 both items; line 215 any severe feature as defined above: `c1 and ((c2 and c3 and not c4) or ((c5 and c6) and c7) or c8)`; lines 209-210 both items; line 215 the listed severe features: `c1 and ((c2 and c3 and not c4) or ((c5 and c6) and c7) or (c9 or c10 or c11 or c12 or c13))` | — |
| R051 | 248–277 | reference | yes | 'Any ONE' settles 'or' across the factors. Two factors name a category followed by listed criteria or diseases (270-271, 275-277); the words leave open whether the category or its listed content decides. | chronic kidney disease as the category; autoimmune disease as the category: `c1 or c2 or (c3 or c4) or (c5 and not c6) or c7 or c10`; chronic kidney disease as the category; autoimmune disease as the two named diseases: `c1 or c2 or (c3 or c4) or (c5 and not c6) or c7 or (c11 or c12)`; chronic kidney disease by its two criteria; autoimmune disease as the category: `c1 or c2 or (c3 or c4) or (c5 and not c6) or (c8 or c9) or c10`; chronic kidney disease by its two criteria; autoimmune disease as the two named diseases: `c1 or c2 or (c3 or c4) or (c5 and not c6) or (c8 or c9) or (c11 or c12)` | — |
| R052 | 280–316 | reference | no | The text does not say what counts as one factor when a numbered item names several (items 5 and 8). The count is one verbatim condition, so no condition changes. | a numbered item counts once; each named factor counts | — |
| R057 | 300–303 | enumeration | yes | The outcomes at 301-303 are listed without a connective (only stillbirth and abruption are joined by 'or'). | any listed outcome: `c1 or c2 or (c3 or c4)`; the listed outcomes together: `c1 and c2 and (c3 or c4)` | conjunctions-alternatives |
| R066 | 334 | modality | no | 'typically stopped' may direct the stop or report usual practice; it also places the stop at onset of labor, before the 'delivery' named in the same line. No condition changes. | an instruction to stop at the named event; a report of usual practice under the instruction to continue until delivery | — |
| R072 | 344 | reference | no | 'qualifying' repeats the word of line 248 and also fits the ≥2 rule of line 280. Whether it includes patients for whom aspirin is only considered (317, 356) is not said. | patients who meet line 248 or line 280; also patients for whom aspirin is considered | — |
| R077 | 350–352 | enumeration | yes | The contraindications are listed without a connective, and '(hemophilia, severe thrombocytopenia)' may give examples or the whole content of 'bleeding disorder'. The two open points are crossed in this one structural ambiguity. | any listed item; bleeding disorder as the category: `(c1 or c2) or (c3 and c4) or c5`; any listed item; the two listed bleeding disorders: `(c1 or c2) or (c3 and c4) or (c6 or c7)`; the listed items together; bleeding disorder as the category: `(c1 or c2) and (c3 and c4) and c5`; the listed items together; the two listed bleeding disorders: `(c1 or c2) and (c3 and c4) and (c6 or c7)` | — |
| R078 | 353 | qualifier-scope | yes | 'therapeutic-dose' precedes two separate nouns joined by 'or' (§5.1 rule 3). | 'therapeutic-dose' governs heparin and warfarin: `c1 and (c2 or c3)`; 'therapeutic-dose' governs heparin only: `(c1 and c2) or c3` | — |
| R079 | 356 | reference | no | The text does not say what counts as one factor when a numbered item names several (items 5 and 8). The count is one verbatim condition, so no condition changes. | a numbered item counts once; each named factor counts | — |
| R090 | 378 | modality | no | 'Currently used …, not for screening' may report present use or restrict it. No condition changes. | a report of current use; a restriction: not to be used for screening | — |

**Reading order of the large ones.** R026 crosses the slash at 98 × 106 × 109, each `or` then `and` (8). R029 crosses four questions (16): the occasions and rest qualifier governs both values or only the diastolic one; line 128 is a separate criterion or a qualifier of 126; the three signs at 132 are any or all; at 147 the category or its listed items decide.

**No reading removes a record or all its conditions.** Each structural ambiguity was tested for `absent` and `unconditional`. Every reading keeps at least one condition, and R035, R036 and R042–R049 also inherit a heading or lead-in condition, so an unconditional reading is excluded there (r3).

## 5. Repeated and refined requirements

No record restates another. The twenty `refines` edges:

| Record | Relation | Target | What is added or changed |
|---|---|---|---|
| R021 (62) | refines | R020 | thresholds ≥140/90, the etiologies, and the white-coat exclusion |
| R022 (76) | refines | R001 | normalization by 12 weeks postpartum; 'signs of' |
| R023 (78) | refines | R022 | thresholds, two occasions, interval, proteinuria limits |
| R024 (83) | refines | R020 | the case found by persistence beyond 12 weeks |
| R026 (95) | refines | R025 | the measurable criteria behind each term |
| R028 (121) | refines | R027 | the single-criterion rule |
| R029 (123) | refines | R003 | the list of findings |
| R030 (127) | refines | R015 | two readings, minutes apart, to expedite treatment |
| R032 (157) | refines | R004 | the connective 'and' and 'characterized by' |
| R033 (159) | refines | R032 | thresholds for each of the three |
| R037 (181) | refines | R005 | grand mal seizures or coma; other causes excluded |
| R038 (183) | refines | R037 | tonic-clonic; no other identifiable cause |
| R039 (199) | refines | R006 | 'development of preeclampsia', 'pre-existing' |
| R040 (201) | refines | R039 | the three ways it is recognized |
| R064 (333) | refines | R063 | the preferred limit for the same initiation |
| R066 (334) | refines | R065 | the usual stopping point for the same course |
| R070 (342) | refines | R050 | the latest time for the same assessment |
| R073 (345) | refines | R062 | dose of the same regimen, as a prescription |
| R074 (345) | refines | R062 | the same regimen, over the counter |
| R091 (381) | refines | R083 | the research exception and the purpose |

## 6. Shared conditions and relationships

| Group | Members | Shared citations |
|---|---|---|
| G01 | R001, R002, R003, R004, R005, R006 | — |
| G02 | R007, R008, R009, R010 | — |
| G03 | R011, R012, R013, R014, R015, R016 | — |
| G04 | R018, R019 | — |
| G05 | R023, R024 | — |
| G06 | R029, R030, R031 | — |
| G07 | R034, R035, R036 | 156 “HELLP SYNDROME” |
| G08 | R042, R043, R044, R045, R046, R047, R048, R049 | 227 “When evaluating suspected HDP”; 227 “consider” |
| G09 | R052, R053, R054, R055, R056, R057, R058, R059, R060, R061 | — |
| G10 | R062, R063, R064, R065, R066, R067, R068, R069 | — |
| G11 | R070, R071, R072, R073, R074, R075, R076 | — |
| G12 | R077, R078 | — |
| G13 | R079, R080, R081, R082 | — |
| G14 | R084, R085 | — |
| G15 | R087, R088, R089, R090 | — |
| G16 | R091, R092 | 381 “outside research settings”; 381 “for determining aspirin initiation” |

**Inherited guard polarity.** The three groups with shared citations inherit positive indications (156 HELLP syndrome; 227 evaluating suspected HDP) and, at 381, one exclusion (research settings) that every member negates, with one shared exclusion naming the use. A `discouraged` record's exclusion is written positively for what is discouraged and negated for what lifts it: `not c1 and c2`. The negated exclusions elsewhere are R001, R014, R021, R022, R023, R025, R026, R027, R037, R038, R040 (none before 20 weeks) and R051 (gestational diabetes). Positive exclusions occur only in prohibited or discouraged records: R077, R078, R082, R083, R091, R092.

| Relation | Edges |
|---|---|
| alternative-to (3) | R010→R009; R068→R067; R074→R073 |
| exception-to (4) | R015→R014; R061→R052; R077→R062; R078→R062 |
| depends-on (62) | R001→R017; R002→R017; R005→R002; R006→R002, R020, R021; R014→R018; R015→R018; R019→R018; R020→R017; R022→R017; R023→R029; R024→R001, R022, R023; R025→R017, R029; R027→R017; R028→R002, R029; R034→R004, R032, R033; R035→R004, R032, R033; R036→R004, R032, R033; R037→R002; R038→R002; R039→R002, R020, R021; R040→R020, R021, R003, R029; R041→R006, R039, R040; R051→R020, R021; R052→R053, R054, R055, R056, R057, R058, R059, R060; R061→R060; R072→R051, R052; R079→R053, R054, R055, R056, R057, R058, R059, R060 |
| refines (20) | §5 |
| restates, follows, shares-evidence-with, conflicts-with, about | none |

**Examined and not recorded.**

- **Conflict:** 46, 126 and 127 give three intervals (4 hours, 15 minutes, "minutes"). They serve different purposes or are reconciled by the exception at 46, so no reading makes them incompatible actions with certainty. Class 3 (platelets 100,000–150,000) cannot be reached under the HELLP criterion at 162 (<100,000): an inconsistency between definitions, reported in §10, not incompatible actions.
- **Order:** steps 1–6 (342–347) are numbered, and the text states no entry condition between them. No `follows` or `depends-on` is recorded between steps.
- **357 "decline aspirin":** a patient's choice, not an earlier action that the source directs, so no `follows`.
- **280 → 317:** R061 is an exception to the count, not evidence that factor 8 satisfies it.

## 7. Missing-information contribution (K-014)

| Record / condition | Surrounding text (lines, excerpt) | What the source does not state |
|---|---|---|
| none | — | no omission record is made in this range |

Three gaps were examined and are not omissions under the method, because another line gives an outcome: a creatinine of exactly 1.1 mg/dL and transaminases of exactly 2× the limit (108/109 against 135/140; the definition at 93 still classifies the patient), and severe-range pressure without proteinuria (82 against 76). No missing content is proposed.

## 8. Self-review and audits

**Pass A (source → records).** Lines 1–382 were reread in order against the records. Every analyzed line is cited by a record, listed in §2 as without a record, or blank. **Pass B (records → source).** Each of the 93 statements and its logic was read back against its cited lines. **Pass C** covered the high-risk constructs below. **Pass D** covered all 89 relations and 29 ledger rows.

Corrections made before submission:

| When | Correction |
|---|---|
| First read-back | R063's citation was narrowed to the initiation clause of 333, so that it no longer covers the "optimally" clause that belongs to R064 |
| First read-back | R066's ambiguity kind changed from `reference` to `modality`: the open point is whether "typically stopped" instructs or reports |
| First read-back | R015 gained a note on the 15-minute interval at 126 |
| Pass D | ledger row XD-7a-04 cited line 470, a caveat; the 24-hour threshold is at 469 |

Passes A–C, repeated in full after these changes, found nothing further. The verifier's clean baseline found no error in the records on its first run. Its one failure was in the verifier: an unreviewed "can" in excluded line 8.

**PROTOCOL §13 questions.**

1. **Reproducible?** Yes, from the text and the protocol. Where the text leaves a choice there is an ambiguity entry (29).
2. **Interpretations labelled?** Yes: 10 records and 6 conditions (§10, last item).
3. **Requirements dropped?** No. Line 372 is a possibility without an action; line 10 narrates.
4. **Restatements linked, splits grouped?** No restatement exists. Every split instruction is grouped (R009/R010, R014/R015, R018/R019, R023/R024, R063–R068, R073/R074, R081/R082, R091–R092). R093 is a separate sentence with its own subject.
5. **Omission proposes content?** There is none.
6. **Scope or temporal flag inferred?** Flags follow the words. "after 20 weeks" is `current-episode`; "before pregnancy" is `before-current-episode`; "suspected HDP" is `point-of-care`.
7. **New `other` label?** No; `procedure-specification` is used in accepted batches.
8. **Unstated connective?** No. Lists without one, and slashes in conditions, are structural ambiguities. "or" and "OR" are read as inclusive throughout; no exclusivity is added.
9. **Splits keep shared conditions?** Yes (`GROUP` check).
10. **Condition only to carry a cue?** No; 32 records use `modalitySource` instead.
11. **Reference event added?** No event is added as explicit. The two anchors supplied by reading ("before the measurement" in R013, "postpartum" in R024) are marked `interpretation`.

**EXECUTE §9.2 audits.**

- **A, statement neutrality:** the 17 structurally ambiguous records and the 12 non-structural entries were reread. Slash pairs, unconnected lists and trailing qualifiers keep the source's words in the statement.
- **B, inherited applicability and polarity:** headings that define a term are not conditions of the definition. They are conditions of statements about patients who have the disorder (R024, R034–R036, R041). Polarity is listed in §6.
- **C, necessary and sufficient:** "only if quantitative methods unavailable" (103) and "≥2 required" (280) are prerequisites. "Any ONE qualifies" (248) is an indication. "ALL … required" (95) and "all three required" (159) are conjunctions.
- **D, modality:** "Consider" and "strong consideration" are permitted with judgment. "relative contraindication" is discouraged. "Currently used … not for screening" is descriptive. "acceptable" is permitted. "typically" and "optimally" stay in the statements.
- **E, relationships:** §5 and §6; every edge was tested against its two texts and none is based on vocabulary alone.
- **F, repeated assessment:** exactly R014, R015, R030, R076. "On two occasions" at 49, 79, 98 and 126 is a criterion, not an instruction to repeat. 244 and 342 are one assessment. 336 is dosing.
- **G, excluded passages:** §2.
- **H, omissions:** §7.

## 9. Case contribution

| Case | Contribution of this part | Evidence |
|---|---|---|
| K-012 | lines 1–382 covered once each; citations checked. The whole-file claim belongs to K1b.7e | §2, §13 |
| K-013 | one provenance class per record and condition; no interpretation labelled explicit; no inferred clinical rule | §3, §8 |
| K-014 | none | §7 |

## 10. Findings and methodological limitations

**Source findings (reported; nothing corrected).**

1. **Unreachable class.** 173 puts class 3 at 100,000–150,000/μL, while 162 requires <100,000 for HELLP. Classes 1 and 2 also share the endpoint 50,000, and classes 2 and 3 share 100,000.
2. **Boundary mismatch.** Creatinine <1.1 excludes and >1.1 includes, so exactly 1.1 meets neither (108, 140; the same for 2× at 109, 135).
3. **"or" in a negative threshold.** 81 calls either "<0.3" or "<300 mg" no proteinuria, while 101–102 call either raised value proteinuria. A patient with discordant tests meets both.
4. **Severe pressure without proteinuria.** 76 classifies it as gestational hypertension; 82 excludes it.
5. **Confirmation intervals.** 46, 126 and 127 differ (§6).
6. **Aspirin with one factor.** 317 allows aspirin for factor 8 alone, and 280 requires two.

**Method observations (no blocker).**

- **M-a.** A k-of-n count is one verbatim condition (accepted GDM precedent), so the records cannot compute it from the eight factors. The link is the `depends-on` edges.
- **M-b.** Criteria headings, "Terminology", "qualifies", "reclassified", "concerning", "suggests", "FDA-approved" and similar are cues outside the §4 table. E.1 item 10 lists them. "Definition", "Criteria" and "Classification" are read as `is defined as`; for the less usual words the record's notes give the closest synonym.
- **M-c.** The partial diagnostic of the accepted checker hides its summary, so counts are computed separately (§3).

**Judgments to challenge.**

| # | Records | Lines | Judgment |
|---|---|---|---|
| 1 | — | 10 | excluded as a narration, although it names three interventions |
| 2 | R001–R006 | 13–18 | the glossary is recorded, not excluded as terminology |
| 3 | R029 | 123–149 | 16 readings; 128 may be a separate criterion |
| 4 | R023, R026 | 79, 98, 106, 109 | the slash is open even in "≥140/90 mmHg" |
| 5 | R052 | 280 | "required" as a prerequisite: two factors are necessary, and the text does not say sufficient |
| 6 | R053–R060 | 282–314 | one record per factor, definitional by interpretation |
| 7 | R042–R049 | 229–236 | listed findings are descriptions, not triggers |
| 8 | R077, R078 → R062 | 350–353 | the exception targets the dose record only, not each step or eligibility rule |
| 9 | R084–R086, R088, R089 | 365–377 | "associated with", "predictive of", "suggests" recorded as definitional interpretation rules |
| 10 | R081 | 358 | "NOT substitutes" recorded as definitional |
| 11 | R069 | 336 | the bedtime clause stays in the statement and is not its own record |
| 12 | R051 | 261 | chronic hypertension is recorded by its two stated forms |
| 13 | the `depends-on` edges to R017, R020/R021 and R029 | — | every record that defines the named category is a producer |

**Interpretations.** Records R018, R052 and R053–R060: a definitional cue read across from 49 and 246. Conditions: R013 c1, c2 ("prior" to the measurement); R024 c1, c2 (the heading as subject; "beyond 12 weeks" as postpartum); R061 c1, c2 ("this single moderate risk factor" as the two named in 314).

**Limitations.** Mechanical checks establish that citations, structure and derived patterns are right. The verifier establishes agreement with expected meanings that the same analyst wrote. Neither proves clinical or interpretive accuracy; the independent review does that.

## 11. Verification

| Check | Command | Result |
|---|---|---|
| Corpus hashes | `check-records.py --corpus-hashes` | `RESULT: pass (0 problems)` |
| Checker self-test | `check-records.py --self-test` | `self-test: 180/180 controls behaved as intended` |
| Oracle and method controls | `artifacts/K1a/semantic-controls.py` | RESULT: pass |
| Seven accepted records files | `check-records.py <file>` each | each `RESULT: pass (0 problems)`; none modified |
| Partial validation | `check-batches.py --partial K1b.7a` | `partial: 0 error(s)`; verbatim in §13 |
| Digest | `check-batches.py --digest K1b.7a` | §13 |
| Batch pack | `check-batches.py`, `--self-test` | `0 error(s)`; `self-test: all controls passed` |
| Composition pack | `check-pack.py`, `--self-test` | 0 errors; all controls passed |
| Protected files | `node artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| Whitespace | `git diff --check`; `.github/scripts/ppl-whitespace.sh` | clean; pass |
| Semantic verifier | §16, `python3 -I` and `python3 -I -O`, `--faults` | pass in both modes with identical output (§15) |
| Clean checkout | §16 extracted from an archive of the candidate commit | pass, same output |
| Expectations | section compared with commit `0231b06` | byte-identical |
| Method lock | PROTOCOL.md, records.schema.md, check-records.py | unchanged from the base commit |

**Not run, with reason.** `check-batches.py --controls` and a full `check-records.py` pass need a complete file and belong to K1b.7e. The batch `--lifecycle` suite tests the planning machinery, which this part does not change. No Node package suite applies: documentation only.

## 12. Handoff

Independent review of K1b.7a under K1b/REVIEW.md. The aggregate K1b.7 stays `subdivided`; K1b.7b–e and K1b.8 stay queued.

## 13. Partial validation and acceptance digest (§P4)

`check-batches.py --partial K1b.7a`, verbatim:

```
partial K1b.7a: extracted extent lines 1-382 of 1678 (accepted checker diagnostics classified; this is not a full K1a checker pass)
accepted checker: E-COVER hypertensive-disorders-pregnancy-care-pathway.json.coverage: coverage ends at 382, file has 1678 lines
partial: 0 error(s)
```

`check-records.py` on the same file, verbatim (exit 1):

```
E-COVER hypertensive-disorders-pregnancy-care-pathway.json.coverage: coverage ends at 382, file has 1678 lines
RESULT: fail (1 problems)
```

That `E-COVER` line is the only diagnostic, and it is the one permitted for an unfinished cumulative file. **This is not a checker pass.**

| Performed by | Checks |
|---|---|
| Accepted checker | schema, hashes, excerpts, cues, roles, logic syntax, derived patterns, groups, relation targets |
| `check-batches.py` | part boundary, ID block, ledger schema, permitted diagnostics, digest |
| Semantic verifier (§16) | the meanings listed in §15 |
| Human review | the judgments in §10 and the truth of the expected values |
| Deferred to K1b.7e | coverage to line 1678, `--controls`, source-wide reconciliation, resolution of the ledger |

Acceptance digest (`--digest K1b.7a`): `b72d36987100710548a1582ef8241e1eb9e67e36dec0c542657d1528c21da2ae`

**Ledger summary.** 29 rows, all `relation`, all open; no `forward-citation`, because no condition of this range cites a later line. By destination: K1b.7b 8, K1b.7c 8, K1b.7d 9, K1b.7e 4. By candidate type: depends-on 18, refines 10, conflicts-with 1. A candidate type is a proposal for the part that extracts the later line, not a recorded relation.

## 14. Prediction deviations (§P5)

Expectations were committed at `0231b06b18ac0df025959b88bdc20e536d92534a`. All 36 truth-case groups (C1–C36; the verifier adds sub-cases and C37), the numeric inventory, the 17 structural ambiguities, the group list and every pattern membership predicted there hold. The differences:

| # | Predicted | Actual | Evidence and explanation |
|---|---|---|---|
| 1 | 19 `refines` (E.7) | 20 | R026→R025 was missed: 95–111 give the criteria for the term defined at 93, exactly as 79 does for 76 |
| 2 | 88 relations in all (sum of E.7; the expectations commit message) | 89 | follows from 1 |
| 3 | contraindications cited at 349–352 | R077 cites 350–352; line 349 is its `modalitySource` | 349 is a heading that carries the cue; PROTOCOL §4 cites it separately |
| 4 | chronic hypertension as one condition of the high-risk list | two: "Pre-existing" and "diagnosed <20 weeks" | 261 joins them with "or"; one condition would hide a stated threshold |
| 5 | "typically stopped" (E.4) without a kind | kind `modality` | the open point is whether the words instruct |
| 6 | ledger candidates of E.9 | four additions and one exact line: 44↔416, 50↔1125, 50↔1666, 60↔395–398; 101–103 also ↔469 | later lines were read only to locate the shared term or action |
| 7 | 1397–1400 | 1398–1399 for the dose, 1400 for the mandate | 1397 is a heading; the two statements may take different relations |
| 8 | 32 coverage segments (the commit message only) | 34 | a miscount in the message; the table E.2 lists 34 |

The K1b.7 assessment projected 123–160 records and this part has 93, as E.3 predicted: a criteria list that defines one term is one record.

## 15. Semantic verification results

Clean baseline, verbatim:

```
baseline: 93 anchors, 241 conditions, 120 expected readings/expressions, 93 truth cases (Boolean); 106 numeric boundary checks, 58 unit/time-anchor checks, 13 action timings, 60 statement checks (text); 89 relations, 16 groups, 29 ambiguities, 29 ledger rows; 0 failure(s)
```

- **Boolean:** 93 hand-written situations giving 395 absolute values over all readings, evaluated by the accepted `logic_oracle.py`. Every reading's structure is also compared, in order, with a hand-written expression.
- **Numeric:** 106 values below, at and above the stated limits, compared with the comparator parsed from the condition's text.
- **Text only:** 58 units and time anchors, 13 action timings, 60 statement phrases. These test wording, not meaning.
- **Sequence:** step order 342–347, and no invented gate between steps.
- **Location:** records are found by cited lines, excerpt prefix and order in the file, never by the statement or condition words under test.

Exit codes: 0 pass; 2 invalid input (tested with a missing and an unparsable file); 3 failed clean baseline; 4 failed fault or weakening control.

**Faults.** 59 semantic (checker-admissible), 5 mechanical/structural, 5 ledger/declaration caught; 0 problem(s); clean control after the faults: 0 failure(s). The clean control passes before and after. "Checker-admissible" means that the unchanged accepted checker reports only the permitted `E-COVER`. Mechanical/structural controls are those that the accepted checker also rejects.

Diagnostics use the neutral names of E.3. Names and IDs: E13 R001, E14 R002, E15 R003, E16 R004, E17 R005, E18 R006, E38 R007, E39 R008, E40a R009, E40b R010, E43 R011, E44 R012, E45 R013, E46a R014, E46b R015, E47 R016, E49 R017, E50a R018, E50b R019, E60 R020, E63 R021, E76 R022, E79 R023, E83b R024, E93 R025, E95 R026, E113 R027, E121 R028, E123 R029, E127 R030, E131b R031, E157 R032, E159 R033, E171 R034, E172 R035, E173 R036, E181 R037, E183 R038, E199 R039, E201 R040, E223 R041, E229 R042, E230 R043, E231 R044, E232 R045, E233 R046, E234 R047, E235 R048, E236 R049, E244 R050, E248 R051, E280 R052, E282 R053, E286 R054, E291 R055, E296 R056, E300 R057, E306 R058, E310 R059, E314 R060, E317 R061, E332 R062, E333a R063, E333b R064, E334a R065, E334b R066, E335a R067, E335b R068, E336 R069, E342 R070, E343 R071, E344 R072, E345a R073, E345b R074, E346 R075, E347 R076, E350 R077, E353 R078, E356 R079, E357 R080, E358a R081, E358b R082, E362 R083, E365 R084, E366 R085, E371 R086, E375 R087, E376 R088, E377 R089, E378 R090, E381a R091, E381b R092, E381c R093.

| Fault | Category | Accepted checker | Failing assertion and diagnostic |
|---|---|---|---|
| F01 | dropped record | checker-admissible | `LOCATE` E131b 131-131 'progressive': 0 records, expected 1 |
| F02 | extra record | checker-admissible | `EXTRA` HDP-R094 [381, 381] matches no expected statement |
| F03 | wrong excerpt | checker reports E-EXCERPT | `EXCERPT` HDP-R017: 'Hypertension Definition: Systolic BP ≥130 mmHg' is not at 49-49 |
| F04 | wrong condition line | checker-admissible | `CONDITION` E317.blk: ('indication', 315, 'unspecified', False, 'interpretation') 'Black', expected ('indication', 314, 'unspecified', False, 'interpretation') 'B |
| F05 | guard polarity inverted | checker-admissible | `TRUTH` C5a E46a [sr]: T, expected F |
| F06 | polarity: white coat exclusion dropped to one part | checker-admissible | `TRUTH` C9d E63 [S D bp wc]: FF, expected TT |
| F07 | modality: instruction made a report | checker-admissible | `MODALITY` E334b@334: descriptive/None, expected instructed/None |
| F08 | modality: consideration made a recommendation | checker-admissible | `MODALITY` E356@356: recommended/consideration, expected permitted/consideration |
| F09 | modality: relative contraindication made a prohibition | checker-admissible | `MODALITY` E353@353: prohibited/relative contraindication, expected discouraged/relative contraindication |
| F10 | inherited condition dropped | checker-admissible | `CONDITION` E172: 1 conditions, expected 2 |
| F11 | ambiguity reading chosen (E49) | checker-admissible | `AMBIGUITY` missing [('E49', 'qualifier-scope', 'S')] unexpected [] |
| F12 | ambiguity reading chosen (slash E63) | checker-admissible | `AMBIGUITY` missing [('E63', 'connective', 'S')] unexpected [] |
| F13 | one reading lost (E123) | checker-admissible | `LOGIC` E123: 15 reading(s) differ from the 16 expected, first at 5 |
| F14 | necessary condition made sufficient | checker-admissible | `CONDITION` E95.nq: ('indication', 103, 'unspecified', False, 'explicit') 'quantitative methods unavailable', expected ('prerequisite', 103, 'unspecified', False, |
| F15 | comparator: ≥140 to >140 | checker-admissible | `NUMBER` E49.S at 140: False, expected True ('systolic BP >140 mmHg') |
| F16 | comparator: <100,000 to ≤100,000 | checker-admissible | `NUMBER` E123.plt at 100000: True, expected False ('platelets ≤100,000/μL') |
| F17 | threshold: 1.1 to 1.2 | checker-admissible | `NUMBER` E123.cr at 1.2: False, expected True ('serum creatinine >1.2 mg/dL') |
| F18 | threshold: BMI 30 to 35 | checker-admissible | `NUMBER` E286.pre at 30: False, expected True ('BMI ≥35 kg/m² pre-pregnancy') |
| F19 | unit: IU/L to U/mL | checker-admissible | `UNIT` E159.ldh: 'IU/L' not in 'LDH ≥600 U/mL' |
| F20 | unit: mg/dL dropped | checker-admissible | `UNIT` E159.bil: 'mg/dL' not in 'indirect bilirubin >1.2' |
| F21 | time anchor: after to before 20 weeks | checker-admissible | `UNIT` E93.w20: 'after 20 weeks' not in 'before 20 weeks' |
| F22 | time anchor: postpartum dropped | checker-admissible | `UNIT` E60.per: 'weeks postpartum' not in 'persisting >12 weeks' |
| F23 | interval: 15 to 5 minutes | checker-admissible | `NUMBER` E123.two at 14: True, expected False ('on two occasions at least 5 minutes apart') |
| F24 | action interval changed | checker-admissible | `TIMING` E46a@46: action timing 'at least 4 hours apart' stated as 'at least 6 hours apart', expected 'at least 4 hours apart' |
| F25 | asserted quantity: 81 mg to 100 mg | checker-admissible | `STATED` E332: the statement says '100', the cited text does not |
| F26 | asserted timing: 12 to 10 weeks | checker-admissible | `STATED` E333a: the statement says '10', the cited text does not |
| F27 | AND/OR swap in settled logic | checker-admissible | `TRUTH` C23b E159 [sch alt plt]: F, expected T |
| F28 | AND/OR swap in one reading | checker-admissible | `LOGIC` E201: 4 reading(s) differ from the 4 expected, first at 0 |
| F29 | risk count ≥2 to ≥3 | checker-admissible | `NUMBER` E280.n at 2: False, expected True ('≥3 moderate-risk factors (of the numbered factors 1-8 at lines 282-316)') |
| F30 | risk count ≥3 to ≥2 | checker-admissible | `NUMBER` E356.n at 2: True, expected False ('≥2 moderate risk factors') |
| F31 | risk count: necessary count made sufficient | checker-admissible | `CONDITION` E280.n: ('indication', 280, 'unspecified', False, 'explicit') '≥2', expected ('prerequisite', 280, 'unspecified', False, 'explicit') '≥2' |
| F32 | artificial exclusivity: 'alone' as absence of others | checker-admissible | `STATEMENT` E317: must keep 'even with this single moderate risk factor alone' |
| F33 | artificial conflict between classes | checker-admissible | `RELATION` conflicts-with: missing [] unexpected [('E172', 'E171')] |
| F34 | sequence: steps 2 and 5 swapped | checker-admissible | `SEQUENCE` step E343 does not say 'document risk' |
| F35 | sequence: gate invented between steps | checker-admissible | `SEQUENCE` E347 follows another step: the source states no such gate |
| F36 | relation dropped | checker-admissible | `RELATION` refines: missing [('E79', 'E76')] unexpected [] |
| F37 | relation reversed | checker-admissible | `RELATION` exception-to: missing [('E317', 'E280')] unexpected [('E280', 'E317')] |
| F38 | relation retargeted | checker-admissible | `RELATION` depends-on: missing [('E121', 'E123')] unexpected [('E121', 'E15')] |
| F39 | same count: refines member replaced | checker-admissible | `RELATION` refines: missing [('E342', 'E244')] unexpected [('E343', 'E244')] |
| F40 | same count: exception target replaced | checker-admissible | `RELATION` exception-to: missing [('E353', 'E332')] unexpected [('E353', 'E345a')] |
| F41 | same count: alternative pair replaced | checker-admissible | `RELATION` alternative-to: missing [('E335b', 'E335a')] unexpected [('E333b', 'E333a')] |
| F42 | same count: repeated-assessment member replaced | checker-admissible | `PATTERN` repeated-assessment: missing [E347] unexpected [E342] |
| F43 | same count: procedure-specification member replaced | checker-admissible | `PATTERN` other: missing [E47] unexpected [E336] |
| F44 | same count: dependent decision replaced | checker-admissible | `PATTERN` dependent-decisions: missing [E46a] unexpected [E127] |
| F45 | excluded line hides a directive | checker-admissible | `DIRECTIVE` excluded line 223 holds unreviewed directive words ['Also code']: - (Also code underlying chronic hypertension with O10.xx series) |
| F46 | invented unconditional reading | checker reports E-PATTERN | `EXISTENCE` E16: no absent or unconditional reading is stated by the source |
| F47 | invented omission | checker-admissible | `OMISSION` omission records: missing [] unexpected [E343] |
| F48 | interpretation labelled explicit | checker-admissible | `INTERPRETATION` interpreted records: missing [E50a] unexpected [] |
| F49 | group membership changed | checker-admissible | `GROUP` HDP-G11: missing [E347] unexpected [] |
| F50 | judgment dropped | checker-admissible | `CONDITION` E356: 1 conditions, expected 2 |
| F51 | eligibility made a recommendation | checker-admissible | `STATEMENT` E248: must keep 'qualifies for aspirin prophylaxis' |
| F52 | descriptive use made a recommendation | checker-admissible | `MODALITY` E378@378: instructed/None, expected descriptive/None |
| F53 | action replaced: coding target | checker-admissible | `STATEMENT` E223: must keep 'also code the underlying chronic hypertension with the O10.xx series' |
| F54 | alternatives merged: formulation | checker-admissible | `STATEMENT` E335b: must keep 'uncoated formulation acceptable' and not say 'enteric' |
| F55 | record beyond the ID block | checker-admissible | `BOUND` HDP-R230 lies outside HDP-R001..R229 or lines 1-382: 381 |
| F56 | interpreted anchor made explicit | checker-admissible | `CONDITION` E45.caf: ('prerequisite', 45, 'unspecified', True, 'explicit') 'No caffeine', expected ('prerequisite', 45, 'unspecified', True, 'interpretation') 'No |
| F57 | cue source moved | checker-admissible | `CUESOURCE` E50a@50: cue source differs from line 49 |
| F58 | section changed | checker-admissible | `SECTION` E127@127: section line 123, expected 125 |
| F59 | scope of evidence changed | checker-admissible | `CONDITION` E76.w20: ('indication', 76, 'unspecified', True, 'explicit') 'after 20 weeks' gestation', expected ('indication', 76, 'current-episode', True, 'explic |
| F60 | mapping: cited range shortened | checker-admissible | `MAP` analyzed lines without a record: missing [] unexpected [162] |
| F61 | relation to a later part | checker reports E-REF | `CROSSPART` HDP-R041 refines HDP-R920: relation to a later part |
| F62 | reading-dependent pattern made certain | checker reports E-PATTERN | `READINGPATTERN` multiple-indications: missing [E113] unexpected [] |
| F63 | condition excerpt altered | checker reports E-EXCERPT | `EXCERPT` HDP-R088: 'Ratio <83' is not at 376-376 |
| F64 | coverage reason changed | checker-admissible | `COVER` coverage differs: missing [((5, 11), 'background')] unexpected [((5, 11), 'rationale-evidence')] |
| L1 | ledger row dropped | records unchanged | `LEDGER` row ids: missing [XD-7a-12] unexpected [] |
| L2 | ledger row retargeted | records unchanged | `LEDGER` XD-7a-01: ['K1b.7a', 'relation', '223', 'HDP-R041', '—', '—', 'K1b.7e, line 1400', 'refines'] ['open', '—', '—'] K1b.7e, expected ['K1b.7a', 'relation |
| L3 | ledger row misclassified | records unchanged | `LEDGER` XD-7a-05: ['K1b.7a', 'relation', '123–149', 'HDP-R029', '—', '—', 'K1b.7b, lines 430–444', 'refines'] ['recorded', '—', '—'] K1b.7b, expected ['K1b.7a |
| L4 | ledger anchor replaced | records unchanged | `LEDGER` XD-7a-16: ['K1b.7a', 'relation', '121', 'HDP-R025', '—', '—', 'K1b.7c, line 806', 'depends-on'] ['open', '—', '—'] K1b.7c, expected ['K1b.7a', 'relati |
| L5 | undeclared earlier-part change | records unchanged | `DECLARED` 'Earlier-part changes' must be an empty table |

**Weakening.** For each code below, its assertion was disabled in a temporary copy of the verifier's source, and the matching fault then escaped (exit 4, `MISSED`): `LOCATE` (F01), `EXTRA` (F02), `CONDITION` (F14), `TRUTH` (F27), `LOGIC` (F13), `MODALITY` (F08), `AMBIGUITY` (F11), `NUMBER` (F15), `UNIT` (F19), `TIMING` (F24), `STATED` (F25), `STATEMENT` (F32), `SEQUENCE` (F34), `RELATION` (F39), `PATTERN` (F42), `DIRECTIVE` (F45), `MAP` (F60), `OMISSION` (F47), `INTERPRETATION` (F48), `GROUP` (F49), `EXISTENCE` (F46), `BOUND` (F55), `CUESOURCE` (F57), `SECTION` (F58), `CROSSPART` (F61), `READINGPATTERN` (F62), `EXCERPT` (F63), `COVER` (F64), `LEDGER` (L1), `DECLARED` (L5). Result: 30/30.

**Categories that do not apply.**

- *Lost absent or unconditional reading:* the range has none. F46 tests the opposite, an invented one.
- *Predecessor gate removed:* the source states no gate between the steps. F35 tests the opposite, an invented gate.
- *Earlier-part change misapplied:* this is the first part. L5 tests an undeclared row.

## 16. Verifier

Run from the repository root. `K` is `docs/superpowers/records/pathway-language/composition`.

```
awk '/^```python k1b7a-verify$/{f=1;next} /^```$/{f=0} f' $K/artifacts/K1b/K1b.7a.md > "$TMP/k1b7a_verify.py"
python3 -I "$TMP/k1b7a_verify.py" $K --faults
python3 -I -O "$TMP/k1b7a_verify.py" $K --faults
```

```python k1b7a-verify
# K1b.7a semantic verification (hypertensive disorders, lines 1-382, HDP). Self-contained: needs only the repository.
# usage (from the repository root): python3 -I k1b7a_verify.py K [--faults] [--records PATH] [--artifact PATH] [--fault-ids ID,...]
#   K = docs/superpowers/records/pathway-language/composition
# exit: 0 pass | 2 invalid input (missing/unparsable file, wrong hash) | 3 clean baseline fails | 4 a fault or weakening control fails
# Records are located by cited lines, excerpt prefix and order in the file, never by statement or condition text.
# Expected values are hand-written from the source and artifact section "Expectations"; no assert, no eval.
import copy, hashlib, importlib.util, json, os, re, subprocess, sys, tempfile
sys.dont_write_bytecode = True
def opt(n, d):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d
def die(code, msg):
    print(msg); sys.exit(code)
if len(sys.argv) < 2: die(2, "INVALID INPUT: usage: k1b7a_verify.py K [--faults]")
K = sys.argv[1]
NAME = "hypertensive-disorders-pregnancy-care-pathway"
RECORDS = opt("--records", os.path.join(K, "artifacts", "K1", "records", NAME + ".json"))
ARTIFACT = opt("--artifact", os.path.join(K, "artifacts", "K1b", "K1b.7a.md"))
CHECKER = os.path.join(K, "artifacts", "K1", "check-records.py")
SOURCE = os.path.join(K, "..", "corpus", NAME + ".txt")
SHA = "43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e"
END, IDS = 382, 229
try:
    raw = open(SOURCE, "rb").read()
    if hashlib.sha256(raw).hexdigest() != SHA: die(2, "INVALID INPUT: source hash differs")
    LINES = [x.rstrip("\r") for x in raw.decode("utf-8-sig").split("\n")]
    DOC = json.load(open(RECORDS, encoding="utf-8"))
    ART = open(ARTIFACT, encoding="utf-8").read()
    sp = importlib.util.spec_from_file_location("logic_oracle", os.path.join(K, "artifacts", "K1a", "logic_oracle.py"))
    O = importlib.util.module_from_spec(sp); sp.loader.exec_module(O)
    if not os.path.isfile(CHECKER): die(2, "INVALID INPUT: checker missing")
    # The whole file may hold later parts; only this part's records and coverage are verified.
    if not isinstance(DOC["requirements"], list) or not isinstance(DOC["coverage"], list): raise ValueError("shape")
except (OSError, ValueError, KeyError, UnicodeDecodeError) as e:
    die(2, f"INVALID INPUT: {e}")
norm = lambda s: " ".join(s.split())
W = lambda s: set(s.split())

# ---- 1. Anchors: name -> first line, last line, excerpt prefix, order among records with that citation, section line, modality, cue
A = {}
for row in """
E13|13|13|- Gestational|0|12|definitional|Terminology
E14|14|14|- Preeclampsia|0|12|definitional|Terminology
E15|15|15|- Severe|0|12|definitional|Terminology
E16|16|16|- HELLP|0|12|definitional|Terminology
E17|17|17|- Eclampsia|0|12|definitional|Terminology
E18|18|18|- Superimposed|0|12|definitional|Terminology
E38|38|38|- Appropriately|0|37|required|Requirements
E39|39|39|- Automated|0|37|required|Requirements
E40a|40|40|- Mercury|0|37|required|Requirements
E40b|40|40|- Mercury|1|37|required|Requirements
E43|43|43|- Patient|0|42|instructed|
E44|44|44|- Back|0|42|instructed|
E45|45|45|- No caffeine|0|42|instructed|
E46a|46|46|Two measurements|0|42|instructed|
E46b|46|46|severe-range|0|42|permitted|can
E47|47|47|- Use|0|42|instructed|
E49|49|49|Hypertension Definition|0|42|definitional|Definition
E50a|50|50|Severe-range BP|0|42|definitional|Definition
E50b|50|50|single measurement|0|42|definitional|sufficient
E60|60|60|Definition|0|59|definitional|Definition
E63|62|65|Diagnostic Criteria|0|62|definitional|Criteria
E76|76|76|Definition|0|75|definitional|Definition
E79|78|83|Diagnostic Criteria|0|78|definitional|Criteria
E83b|83|83|if persistent|0|78|definitional|reclassified
E93|93|93|Definition|0|92|definitional|Definition
E95|95|111|Diagnostic Criteria|0|95|definitional|Criteria
E113|113|113|If hypertension|0|105|definitional|constitutes
E121|121|121|Definition|0|120|definitional|Definition
E123|123|149|Diagnostic Criteria|0|123|definitional|constitutes
E127|127|127|- Can be|0|125|permitted|Can
E131b|131|131|progressive|0|130|definitional|concerning
E157|157|157|Definition|0|156|definitional|Definition
E159|159|162|Diagnostic Criteria|0|159|definitional|Criteria
E171|171|171|- Class 1|0|170|definitional|Classification
E172|172|172|- Class 2|0|170|definitional|Classification
E173|173|173|- Class 3|0|170|definitional|Classification
E181|181|181|Definition|0|180|definitional|Definition
E183|183|186|Diagnostic Criteria|0|183|definitional|Criteria
E199|199|199|Definition|0|198|definitional|Definition
E201|201|215|Diagnostic Criteria|0|201|definitional|Criteria
E223|223|223|Also code|0|219|instructed|
E229|229|229|- Acute fatty|0|225|permitted|consider
E230|230|230|- Thrombotic|0|225|permitted|consider
E231|231|231|- Hemolytic|0|225|permitted|consider
E232|232|232|- Systemic|0|225|permitted|consider
E233|233|233|- Acute exacerbation|0|225|permitted|consider
E234|234|234|- Pheochromocytoma|0|225|permitted|consider
E235|235|235|- Nephrolithiasis|0|225|permitted|consider
E236|236|236|- Gastroenteritis|0|225|permitted|consider
E244|244|244|All pregnant|0|242|recommended|should
E248|248|277|HIGH-RISK FACTORS|0|248|definitional|qualifies
E280|280|316|MODERATE-RISK FACTORS|0|280|definitional|Classification
E282|282|283|1.|0|280|definitional|Classification
E286|286|287|2.|0|280|definitional|Classification
E291|291|292|3.|0|280|definitional|Classification
E296|296|297|4.|0|280|definitional|Classification
E300|300|303|5.|0|280|definitional|Classification
E306|306|307|6.|0|280|definitional|Classification
E310|310|311|7.|0|280|definitional|Classification
E314|314|314|8.|0|280|definitional|Classification
E317|317|317|- Consider|0|280|permitted|Consider
E332|332|332|- Dose|0|331|instructed|
E333a|333|333|Timing to initiate|0|331|instructed|
E333b|333|333|optimally|0|331|recommended|optimally
E334a|334|334|Continue until|0|331|instructed|
E334b|334|334|typically|0|331|instructed|
E335a|335|335|- Formulation|0|331|permitted|acceptable
E335b|335|335|- Formulation|1|331|permitted|acceptable
E336|336|336|- Patient counseling|0|331|instructed|
E342|342|342|1.|0|341|instructed|
E343|343|343|2.|0|341|instructed|
E344|344|344|3.|0|341|instructed|
E345a|345|345|4.|0|341|instructed|
E345b|345|345|4.|1|341|instructed|
E346|346|346|5.|0|341|instructed|
E347|347|347|6.|0|341|instructed|
E350|350|352|- Known|0|349|prohibited|Contraindications
E353|353|353|- Concurrent|0|349|discouraged|relative contraindication
E356|356|356|Patients with|0|355|permitted|consideration
E357|357|357|- Patients who|0|355|recommended|should
E358a|358|358|Non-aspirin|0|355|definitional|are NOT
E358b|358|358|contraindicated|0|355|prohibited|contraindicated
E362|362|362|First-Trimester|0|362|discouraged|Not Currently Recommended
E365|365|365|- Pregnancy-associated|0|364|definitional|associated with
E366|366|366|- Placental|0|364|definitional|predictive of
E371|371|371|- Uterine|0|370|definitional|suggests
E375|375|375|- FDA-approved|0|374|permitted|FDA-approved
E376|376|376|Ratio <38|0|374|definitional|unlikely
E377|377|377|- Ratio ≥38|0|374|definitional|Increased risk
E378|378|378|- Currently|0|374|descriptive|
E381a|381|381|First-trimester|0|374|discouraged|not recommended
E381b|381|381|First-trimester|1|374|discouraged|not recommended
E381c|381|381|Clinical risk factors|0|374|recommended|standard approach
""".strip().split("\n"):
    n, a, b, x, k, s, m, q = row.split("|"); A[n] = (int(a), int(b), x, int(k), int(s), m, q or None)

# ---- 2. Conditions and logic. "key role line flags words": I/P/X/E/J; flags t temporal, c current, b before-current, p point-of-care,
# i interpretation. The words are the source words the condition must cite. Then one expected expression per reading.
C = {}
def spec(n, conds, *logic):
    out = []
    for r in [x for x in conds.strip().split("\n") if x.strip()]:
        k, role, ln, fl, w = r.strip().split(" ", 4); out.append((k, role, int(ln), fl.strip("-"), w))
    C[n] = (out, list(logic))
spec("E13", "ht I 13 - New-onset hypertension\nw20 I 13 tc after 20 weeks\npu X 13 - proteinuria\need X 13 - end-organ dysfunction", "ht and w20 and not (pu or eed)")
spec("E14", "ht I 14 - Hypertension\npu I 14 - proteinuria\need I 14 - end-organ dysfunction\nw20 I 14 tc after 20 weeks", "ht and (pu or eed) and w20", "ht and (pu or (eed and w20))")
spec("E15", "cl I 15 - clinical\nlab I 15 - laboratory findings\nhi I 15 - high-risk disease", "(cl or lab) and hi")
spec("E16", "h I 16 - Hemolysis\ne I 16 - Elevated Liver enzymes\np I 16 - Low Platelets", "h and e and p", "h or e or p")
spec("E17", "s I 17 - New-onset seizures\npe I 17 - setting of preeclampsia", "s and pe")
spec("E18", "f I 18 - New preeclampsia features developing\nch I 18 - chronic hypertension", "f and ch")
spec("E45", "caf P 45 ti No caffeine\ntob P 45 ti tobacco use for 30 minutes prior", "not (caf or tob)")
spec("E46a", "sr X 46 - severe-range BP", "not sr")
spec("E46b", "sr I 46 - severe-range BP", "sr")
spec("E49", "S I 49 - Systolic BP ≥140 mmHg\nD I 49 - diastolic BP ≥90 mmHg\ntwo I 49 - on two occasions", "(S or D) and two", "S or (D and two)")
spec("E50a", "S I 50 - Systolic ≥160 mmHg\nD I 50 - diastolic ≥110 mmHg", "S or D")
spec("E50b", "sr I 50 - Severe-range BP\none I 50 - single measurement", "sr and one")
spec("E60", "bp I 60 tb diagnosed before pregnancy\nb20 I 60 tc before 20 weeks' gestation\nper I 60 t persisting >12 weeks postpartum", "(bp or b20) and per", "bp or (b20 and per)")
spec("E63", "S I 63 - ≥140\nD I 63 - /90 mmHg\nbp I 63 tb before pregnancy\nb20 I 63 tc <20 weeks\nwc X 65 - elevated in clinic\nhm X 65 - normal on home monitoring",
     "(S or D) and (bp or b20) and not (wc and hm)", "(S and D) and (bp or b20) and not (wc and hm)")
spec("E76", "ht I 76 - New-onset hypertension\nw20 I 76 tc after 20 weeks' gestation\npu X 76 - proteinuria\need X 76 - signs of end-organ dysfunction\nres I 76 t normalization of BP by 12 weeks postpartum", "ht and w20 and not (pu or eed) and res")
spec("E79", "S I 79 - ≥140\nD I 79 - /90 mmHg\ntwo I 79 t on two occasions ≥4 hours apart\nw20 I 80 tc after 20 weeks' gestation\nr X 81 - ratio <0.3\nu X 81 - <300 mg in 24-hour collection\nsev X 82 - features of severe disease\nres I 83 t Resolution by 12 weeks postpartum",
     "((S or D) and two) and w20 and (not r or not u) and not sev and res", "((S and D) and two) and w20 and (not r or not u) and not sev and res",
     "((S or D) and two) or w20 or (not r or not u) or not sev or res", "((S and D) and two) or w20 or (not r or not u) or not sev or res")
spec("E83b", "gh I 75 i GESTATIONAL HYPERTENSION\nper I 83 ti persistent beyond 12 weeks", "gh and per")
spec("E93", "ht I 93 - New-onset hypertension\nw20 I 93 tc after 20 weeks\npu I 93 - proteinuria\nsev X 93 - criteria for severe disease", "ht and w20 and pu and not sev")
E95 = "(S {0} D) and two and w20 and (r or u or (dip and nq)) and not (S2 {1} D2) and not plt and not ren and not (ast {2} alt) and not ed and not (ha or vis or ruq)"
spec("E95", """S I 98 - ≥140
D I 98 - /90 mmHg
two I 98 t on two occasions at least 4 hours apart
w20 I 98 tc after 20 weeks' gestation
r I 101 - ratio ≥0.3
u I 102 - 24-hour urine protein ≥300 mg
dip I 103 - dipstick 2+ or greater
nq P 103 - quantitative methods unavailable
S2 X 106 - ≥160
D2 X 106 - /110 mmHg
plt X 107 - platelets ≥100,000/μL
ren X 108 - creatinine <1.1 mg/dL
ast X 109 - AST
alt X 109 - ALT <2× upper limit normal
ed X 110 - pulmonary edema
ha X 111 - severe headache
vis X 111 - visual disturbances
ruq X 111 - RUQ pain""", *[E95.format(a, b, c) for a in ("or", "and") for b in ("or", "and") for c in ("or", "and")])
spec("E113", """ht I 113 - hypertension is present
eed I 113 - end-organ dysfunction
plt I 113 - thrombocytopenia
ren I 113 - renal insufficiency
liv I 113 - elevated liver enzymes
ed I 113 - pulmonary edema
neu I 113 - neurologic symptoms
pu X 113 - WITHOUT proteinuria""", "ht and eed and not pu", "ht and (plt or ren or liv or ed or neu) and not pu")
spec("E121", "pe I 121 - Preeclampsia\nsev I 121 - criterion indicating severe disease\nmat I 121 - significant maternal risk", "pe and (sev or mat)")
E123 = []
for q in ("((S or D) and two and rest)", "(S or (D and two and rest))"):
    for own in (True, False):
        for m in ("or", "and"):
            for s in ("(new and per and (cer or vis))", "(new and per and (ha or sco or cb or ams or clo))"):
                b = f"{q} or (pers and tx)" if own else f"({q} and pers and tx)"
                E123.append(f"{b} or plt or (ldh {m} sch {m} bil) or trans or (pain and unr) or (hem or rup) or (cr or dbl) or olig or ed or {s} or str or pres")
spec("E123", """S I 126 - Systolic BP ≥160 mmHg
D I 126 - diastolic BP ≥110 mmHg
two I 126 t on two occasions at least 15 minutes apart
rest I 126 - while at rest
pers I 128 t Persistent
tx E 128 - antihypertensive therapy
plt I 131 - Platelets <100,000/μL
ldh I 132 - elevated LDH
sch I 132 - schistocytes on blood smear
bil I 132 - elevated indirect bilirubin
trans I 135 - transaminases >2× upper limit of normal
pain I 136 t Severe persistent right upper quadrant or epigastric pain
unr I 136 - unresponsive to medication
hem I 137 - Subcapsular liver hematoma
rup I 137 - rupture
cr I 140 - creatinine >1.1 mg/dL
dbl I 140 - doubling of baseline serum creatinine
olig I 141 - Oliguria <500 mL in 24 hours
ed I 144 - Pulmonary edema
new I 147 - New-onset
per I 147 t persistent
cer I 147 - cerebral
vis I 147 - visual symptoms
ha I 147 - severe headache
sco I 147 - visual scotomata
cb I 147 - cortical blindness
ams I 147 - altered mental status
clo I 147 - hyperreflexia with clonus
str I 148 - Stroke
pres I 149 - (PRES)""", *E123)
spec("E127", "sbp I 125 - Severe Blood Pressure", "sbp")
spec("E131b", "dec I 131 t progressive decline", "dec")
spec("E157", "h I 157 - Hemolysis\ne I 157 - Elevated Liver enzymes\np I 157 - Low Platelets", "h and e and p")
spec("E159", "ldh I 160 - LDH ≥600 IU/L\nsch I 160 - schistocytes on peripheral smear\nbil I 160 - indirect bilirubin >1.2 mg/dL\nast I 161 - AST\nalt I 161 - ALT >2× upper limit of normal\nplt I 162 - Platelet count <100,000/μL", "(ldh or sch or bil) and (ast or alt) and plt")
spec("E171", "hellp I 156 - HELLP SYNDROME\nplt I 171 - ≤50,000/μL\nast I 171 - AST\nalt I 171 - ALT >70 IU/L\nldh I 171 - LDH >600 IU/L",
     "hellp and (plt and (ast or alt) and ldh)", "hellp and (plt and (ast and alt) and ldh)", "hellp and (plt or (ast or alt) or ldh)", "hellp and (plt or (ast and alt) or ldh)")
spec("E172", "hellp I 156 - HELLP SYNDROME\nplt I 172 - 50,000-100,000/μL", "hellp and plt")
spec("E173", "hellp I 156 - HELLP SYNDROME\nplt I 173 - 100,000-150,000/μL", "hellp and plt")
spec("E181", "new I 181 - New-onset\nsz I 181 - grand mal seizures\ncoma I 181 - coma\npe I 181 - preeclampsia\noth X 181 - cannot be attributed to other causes",
     "new and (sz or coma) and pe and not oth", "((new and sz) or coma) and pe and not oth")
spec("E183", "sz I 184 - Generalized tonic-clonic seizures\npe I 185 - setting of preeclampsia\noth X 186 - No other identifiable cause\nepi X 186 - epilepsy\nmet X 186 - metabolic disorder\nic X 186 - intracranial pathology",
     "sz and pe and not oth", "sz and pe and not (epi or met or ic)", "sz or pe or not oth", "sz or pe or not (epi or met or ic)")
spec("E199", "pe I 199 - Development of preeclampsia\nch I 199 - chronic hypertension", "pe and ch")
E201 = "ch and ((r and w20 and not base) or ((sud and wc) {0} esc) or {1})"
spec("E201", """ch I 201 - chronic hypertension
r I 204 - ratio ≥0.3
w20 I 203 tc after 20 weeks
base X 204 tc none was present before 20 weeks
sud I 209 t Sudden increase in BP
wc I 209 t previously well-controlled
esc I 210 - escalating antihypertensive therapy
any I 215 - Any severe feature as defined above
plt I 215 - thrombocytopenia
liv I 215 - elevated liver enzymes
ren I 215 - renal insufficiency
ed I 215 - pulmonary edema
neu I 215 - neurologic symptoms""", *[E201.format(m, s) for m in ("or", "and") for s in ("any", "(plt or liv or ren or ed or neu)")])
spec("E223", "sip I 198 - SUPERIMPOSED PREECLAMPSIA", "sip")
for i in range(229, 237): spec(f"E{i}", "ev I 227 tp evaluating suspected HDP\nj J 227 - consider", "ev and j")
spec("E244", "pt I 244 - pregnant patients", "pt")
E248 = "hpe or mult or (chp or ch20) or (dm and not gdm) or {0} or {1}"
spec("E248", """hpe I 250 - History of preeclampsia
mult I 255 - Multifetal gestation
chp I 260 t Pre-existing
ch20 I 261 tc diagnosed <20 weeks
dm I 265 b Pregestational diabetes mellitus (Type 1 or Type 2)
gdm X 266 c gestational diabetes diagnosed in current pregnancy
ckd I 270 - Chronic kidney disease
cr I 271 - creatinine >1.1 mg/dL
ren I 271 - known renal disease
ai I 275 - Autoimmune disease
sle I 276 - (SLE)
aps I 277 - (APS)""", *[E248.format(k, a) for k in ("ckd", "(cr or ren)") for a in ("ai", "(sle or aps)")])
spec("E280", "n P 280 - ≥2", "n")
spec("E282", "np I 282 - Nulliparity - First pregnancy", "np")
spec("E286", "pre I 287 tb Pre-pregnancy\nft I 287 tc first-trimester BMI ≥30 kg/m²", "pre or ft")
spec("E291", "fh I 292 - Mother or sister", "fh")
spec("E296", "age I 297 t ≥35 years at delivery", "age")
spec("E300", "lbw I 301 b Low birth weight infant (<5th percentile)\nsga I 302 b (SGA) infant\nsb I 303 b Stillbirth\nab I 303 b placental abruption", "lbw or sga or (sb or ab)", "lbw and sga and (sb or ab)")
spec("E306", "ipi I 307 tb >10 years since last pregnancy", "ipi")
spec("E310", "ivf I 310 - (IVF) conception", "ivf")
spec("E314", "blk I 314 - Black race\nses I 314 - socioeconomic disadvantage", "blk or ses")
spec("E317", "blk I 314 i Black race\nses I 314 i socioeconomic disadvantage\nj J 317 - Consider", "(blk or ses) and j")
spec("E334b", "lab I 334 tp onset of labor\ncs I 334 tp time of scheduled cesarean", "lab or cs")
spec("E344", "q I 344 - qualifying patients", "q")
E350 = "(al or hs) {0} (pud and bl) {0} {1}"
spec("E350", """al X 350 - aspirin allergy
hs X 350 - hypersensitivity
pud X 351 - Active peptic ulcer disease
bl X 351 t recent bleeding
bd X 352 - Bleeding disorder
hemo X 352 - hemophilia
tcp X 352 - severe thrombocytopenia""", *[E350.format(m, s) for m in ("or", "and") for s in ("bd", "(hemo or tcp)")])
spec("E353", "th X 353 - therapeutic-dose\nhep X 353 - heparin\nwar X 353 - warfarin", "th and (hep or war)", "(th and hep) or war")
spec("E356", "n I 356 - ≥3 moderate risk factors\nj J 356 - consideration", "n and j")
spec("E357", "dec I 357 - decline aspirin", "dec")
spec("E358b", "w20 X 358 tp after 20 weeks", "w20")
spec("E362", "rou X 362 - Routine Clinical Use", "rou")
spec("E365", "low I 365 - (<0.4 MoM)", "low")
spec("E366", "low I 366 tc Low first-trimester levels", "low")
spec("E371", "wk I 371 tp at 11-14 weeks\npi I 371 - Elevated pulsatility index\nno I 371 - bilateral notching", "wk and (pi or no)")
spec("E375", "sy I 375 - symptomatic patients\nwk I 375 tp 23-35 weeks", "sy and wk")
spec("E376", "r I 376 - Ratio <38", "r")
spec("E377", "r I 377 - Ratio ≥38", "r")
spec("E378", "hos I 378 - hospitalized patients", "hos")
for n in ("E381a", "E381b"): spec(n, "rs X 381 - research settings\nasa X 381 - for determining aspirin initiation", "not rs and asa")
for n in A: C.setdefault(n, ([], []))

# ---- 3. Truth cases: id, anchor, the findings that are true (all others false), expected value per reading (hand-written).
B95 = "S D two w20 "
TRUTH = [x.split("|") for x in f"""
C1a|E13|ht w20|T
C1b|E13|ht w20 eed|F
C2|E14|ht pu|FT
C3|E16|h|FT
C4a|E45|tob|F
C4b|E45||T
C5a|E46a|sr|F
C5b|E46a||T
C6a|E49|S|FT
C6b|E49|D|FF
C6c|E49|D two|TT
C6d|E49|two|FF
C7a|E50a||F
C7b|E50a|S|T
C7c|E50a|D|T
C7d|E50a|S D|T
C8a|E60|bp|FT
C8b|E60|b20|FF
C8c|E60|b20 per|TT
C9a|E63|S bp|TF
C9b|E63|S D bp|TT
C9c|E63|S D bp wc hm|FF
C9d|E63|S D bp wc|TT
C10|E76|ht w20|F
C10b|E76|ht w20 res|T
C11a|E79|S two w20 res|TFTT
C11b|E79|S D two w20 res|TTTT
C11c|E79|S D two w20 res sev|FFTT
C11d|E79|S D two w20 res r u|FFTT
C11e|E79|S D two w20 res r|TTTT
C12a|E95|{B95}dip|FFFFFFFF
C12b|E95|{B95}dip nq|TTTTTTTT
C13|E95|{B95}r S2|FFTTFFTT
C14|E95|{B95}r ast|FTFTFTFT
C15|E95|S two w20 r|TTTTFFFF
C15b|E95|{B95}r vis|FFFFFFFF
C16a|E113|ht eed plt|TT
C16b|E113|ht eed plt pu|FF
C16c|E113|ht eed|TF
C17|E121|sev|F
C17b|E121|pe mat|T
C18a|E123|S|FFFFFFFFTTTTFFFF
C18b|E123|D|FFFFFFFFFFFFFFFF
C18c|E123|D two rest pers tx|TTTTTTTTTTTTTTTT
C18d|E123|D two rest|TTTTFFFFTTTTFFFF
C19|E123|sch|TTFFTTFFTTFFTTFF
C20|E123|pers tx|TTTTFFFFTTTTFFFF
C21|E123|new per vis|TFTFTFTFTFTFTFTF
C21b|E123|new vis cb|FFFFFFFFFFFFFFFF
C22a|E123|ed|TTTTTTTTTTTTTTTT
C22b|E123||FFFFFFFFFFFFFFFF
C22c|E123|pain|FFFFFFFFFFFFFFFF
C23a|E159|ldh plt|F
C23b|E159|sch alt plt|T
C23c|E159|ldh sch bil ast alt|F
C24a|E171|hellp plt|FFTT
C24b|E171|hellp plt ast ldh|TFTT
C24c|E171|plt ast alt ldh|FFFF
C24d|E173|plt|F
C25a|E181|coma pe|FT
C25b|E181|new coma pe|TT
C25c|E181|new sz pe oth|FF
C26|E183|sz pe oth|FTTT
C27|E201|ch sud wc|TTFF
C27b|E201|ch sud wc esc|TTTT
C28a|E201|ch r w20 base|FFFF
C28b|E201|r w20 sud wc esc any plt|FFFF
C28c|E201|ch r w20|TTTT
C29|E201|ch any|TFTF
C30a|E248|gdm|FFFF
C30b|E248|dm|TTTT
C30c|E248|cr|FFTT
C30d|E248|aps|FTFT
C30e|E248||FFFF
C31|E300|sga|TF
C32a|E317|ses j|T
C32b|E317|ses|F
C33a|E350|pud|FFFF
C33b|E350|al|TTFF
C33c|E350|bd hemo|TTFF
C33d|E350|bd|TFFF
C34a|E353|war|FT
C34b|E353|hep|FF
C34c|E353|th war|TT
C35a|E371|wk no|T
C35b|E371|no|F
C36a|E381a|rs asa|F
C36b|E381a|asa|T
C36c|E381b|rs asa|F
C36d|E381b|asa|T
C37a|E375|sy|F
C37b|E334b|lab|T
C37c|E356|n|F
""".strip().split("\n")]

# ---- 4. Numeric boundaries: anchor, condition key, value, does the value lie in the range the condition states.
NUM = [x.split("|") for x in """
E49|S|139|F
E49|S|140|T
E49|D|89|F
E49|D|90|T
E50a|S|159|F
E50a|S|160|T
E50a|D|109|F
E50a|D|110|T
E63|S|140|T
E63|D|90|T
E63|b20|20|F
E63|b20|19|T
E60|per|12|F
E60|per|13|T
E79|S|139|F
E79|S|140|T
E79|D|90|T
E79|two|3|F
E79|two|4|T
E79|r|0.3|F
E79|r|0.29|T
E79|u|300|F
E79|u|299|T
E95|S|140|T
E95|D|89|F
E95|two|4|T
E95|two|3|F
E95|r|0.3|T
E95|r|0.29|F
E95|u|300|T
E95|u|299|F
E95|S2|160|T
E95|S2|159|F
E95|D2|110|T
E95|D2|109|F
E95|plt|100000|T
E95|plt|99999|F
E95|ren|1.1|F
E95|ren|1.0|T
E95|ast|2|F
E95|alt|2|F
E123|S|160|T
E123|S|159|F
E123|D|110|T
E123|two|14|F
E123|two|15|T
E123|plt|100000|F
E123|plt|99999|T
E123|trans|2|F
E123|trans|2.1|T
E123|cr|1.1|F
E123|cr|1.2|T
E123|olig|500|F
E123|olig|499|T
E159|ldh|600|T
E159|ldh|599|F
E159|bil|1.2|F
E159|bil|1.3|T
E159|ast|2|F
E159|alt|2|F
E159|plt|100000|F
E171|plt|50000|T
E171|plt|50001|F
E171|ast|70|F
E171|alt|71|T
E171|ldh|600|F
E171|ldh|601|T
E172|plt|75000|T
E172|plt|49999|F
E172|plt|100001|F
E173|plt|125000|T
E173|plt|99999|F
E173|plt|150001|F
E201|r|0.3|T
E201|r|0.29|F
E248|ch20|20|F
E248|cr|1.1|F
E248|cr|1.2|T
E280|n|1|F
E280|n|2|T
E280|n|3|T
E286|pre|29.9|F
E286|pre|30|T
E286|ft|30|T
E296|age|34|F
E296|age|35|T
E300|lbw|5|F
E300|lbw|4|T
E306|ipi|10|F
E306|ipi|11|T
E356|n|2|F
E356|n|3|T
E365|low|0.4|F
E365|low|0.39|T
E371|wk|10|F
E371|wk|11|T
E371|wk|14|T
E371|wk|15|F
E375|wk|22|F
E375|wk|23|T
E375|wk|35|T
E375|wk|36|F
E376|r|38|F
E376|r|37|T
E377|r|38|T
E377|r|37|F
""".strip().split("\n")]
# Units and time anchors each condition text must state (anchor, key, words).
UNIT = [x.split("|") for x in """
E49|S|mmHg
E49|D|mmHg
E50a|S|mmHg
E50a|D|mmHg
E63|S|mmHg
E79|two|two occasions ≥4 hours apart
E79|u|24-hour
E79|u|mg
E95|two|two occasions at least 4 hours apart
E95|u|24-hour
E95|u|mg
E95|plt|/μL
E95|ren|mg/dL
E95|ast|upper limit normal
E123|two|two occasions at least 15 minutes apart
E123|cr|mg/dL
E123|dbl|baseline
E123|olig|mL in 24 hours
E123|plt|/μL
E159|ldh|IU/L
E159|bil|mg/dL
E159|plt|/μL
E171|ast|IU/L
E171|alt|IU/L
E171|ldh|IU/L
E171|plt|/μL
E172|plt|/μL
E173|plt|/μL
E286|pre|kg/m²
E286|ft|kg/m²
E365|low|MoM
E13|w20|after 20 weeks
E14|w20|after 20 weeks
E76|w20|after 20 weeks
E93|w20|after 20 weeks
E79|w20|after 20 weeks
E95|w20|after 20 weeks
E201|w20|after 20 weeks
E358b|w20|after 20 weeks
E201|base|before 20 weeks
E60|bp|before pregnancy
E60|b20|before 20 weeks
E60|per|weeks postpartum
E63|bp|before pregnancy
E63|b20|weeks
E76|res|by 12 weeks postpartum
E79|res|by 12 weeks postpartum
E83b|per|beyond 12 weeks postpartum
E45|caf|within 30 minutes before the measurement
E45|tob|within 30 minutes before the measurement
E286|pre|pre-pregnancy
E286|ft|first trimester
E296|age|at delivery
E306|ipi|since last pregnancy
E334b|lab|onset of labor
E334b|cs|scheduled cesarean
E371|wk|weeks
E375|wk|weeks
""".strip().split("\n")]
# Action timing: exactly these records, with exactly these words.
TIMING = dict(x.split("|") for x in """
E46a|at least 4 hours apart
E46b|within minutes
E127|two readings minutes apart
E244|at the first prenatal visit (ideally 8-12 weeks' gestation)
E332|once daily
E333a|After 12 weeks' gestation
E333b|optimally before 16 weeks
E334a|until delivery
E336|at consistent time daily
E342|by end of first trimester
E345a|daily
E345b|daily
E347|at each prenatal visit
""".strip().split("\n"))
# Words each statement must keep (quantities of the action, qualifiers, action identity) and must not contain.
KEEP = [x.split("|") for x in """
E38|≥80% of upper arm circumference|
E39|automated devices validated for pregnancy and preeclampsia|mercury
E40a|equipment: mercury|
E40b|equipment: aneroid devices calibrated within past 6 months|
E43|seated after a 10-minute rest|
E44|back supported, feet flat on floor, arm at heart level|
E45|no caffeine or tobacco use for 30 minutes prior|
E46a|two measurements at least 4 hours apart for diagnosis|
E46b|can be confirmed within minutes|
E47|phase V (disappearance of sound) for the diastolic|
E50b|sufficient for treatment initiation|
E63|not include "white coat hypertension"|
E63|primary (essential) or secondary|
E95|only if quantitative methods unavailable|
E113|WITH severe features|
E123|any one constitutes|
E127|can be confirmed with two readings minutes apart to expedite treatment|
E131b|concerning even if the count is >100,000|severe feature
E159|all three required|
E171|Class 1 (severe)|
E172|Class 2 (moderate)|
E173|Class 3 (mild)|
E223|also code the underlying chronic hypertension with the O10.xx series|
E244|comprehensive risk assessment for preeclampsia|
E248|qualifies for aspirin prophylaxis|
E280|≥2 required for aspirin prophylaxis|qualif
E317|even with this single moderate risk factor alone|
E332|81 mg once daily|
E333a|initiate aspirin after 12 weeks|16 weeks
E333b|optimally before 16 weeks|
E334a|continue aspirin until delivery|
E334b|typically stopped|must
E335a|enteric-coated formulation acceptable|uncoated
E335b|uncoated formulation acceptable|enteric
E336|patient counseling|
E342|complete risk assessment|
E343|document risk factors|
E344|counsel qualifying patients on benefits and minimal risks|
E345a|prescribe aspirin 81 mg daily|
E345b|recommend over-the-counter aspirin 81 mg daily|
E346|document aspirin initiation in the medication list and problem list|
E347|verify compliance|
E350|contraindicated with|absolute
E353|relative contraindication|
E353|therapeutic-dose heparin or warfarin|
E356|strong consideration|
E357|discussion documented|
E358a|not substitutes|
E358b|non-aspirin nsaids are contraindicated after 20 weeks|
E362|not currently recommended for routine clinical use|
E365|associated with increased preeclampsia risk|
E366|predictive of early-onset preeclampsia|
E371|suggests abnormal placentation|
E375|short-term prediction|
E376|unlikely in next 1 week|
E377|increased risk of preeclampsia|
E378|currently used for risk stratification in hospitalized patients, not for screening|recommended
E381a|screening with biomarkers is not recommended outside research settings|
E381b|screening with uterine artery doppler is not recommended outside research settings|
E381c|clinical risk factors remain the standard approach|
""".strip().split("\n")]

# ---- 5. Exact memberships.
MFS = "E282 E286 E291 E296 E300 E306 E310 E314"
DDX = "E229 E230 E231 E232 E233 E234 E235 E236"
PAT = {
 "repeated-assessment": W("E46a E46b E127 E347"),
 "other": W("E38 E39 E40a E40b E43 E44 E45 E47"),
 "provider-judgment": W(DDX + " E317 E356"),
 "required-prerequisites": W("E45 E95 E280"),
 "completion-of-earlier-actions": W("E123"),
 "alternative-recommendations": W("E40a E40b E335a E335b E345a E345b"),
 "mixed-evidence-scope": W("E60 E63 E248 E286"),
 "multiple-indications": W("E14 E15 E49 E50a E60 E63 E95 E121 E123 E159 E181 E201 E248 E286 E300 E314 E317 E334b E371"),
 "conjunctions-alternatives": W("E13 E14 E15 E17 E18 E45 E49 E50b E60 E63 E76 E79 E83b E93 E95 E113 E121 E123 E157 E159 E171 E172 E173 E181 E199 E201 E248 E317 E350 E353 E356 E371 E375 E381a E381b " + DDX),
 "exclusions-contraindications": W("E13 E46a E63 E76 E79 E93 E95 E113 E181 E183 E201 E248 E350 E353 E358b E362 E381a E381b"),
 "dependent-decisions": W("E13 E14 E17 E18 E46a E46b E50b E60 E76 E79 E83b E93 E113 E121 E171 E172 E173 E181 E183 E199 E201 E223 E248 E280 E317 E344 E356"),
 "temporal-conditions": W("E13 E14 E45 E46a E46b E60 E63 E76 E79 E83b E93 E95 E123 E127 E131b E201 E244 E248 E286 E296 E306 E332 E333a E333b E334a E334b E336 E342 E345a E345b E347 E350 E358b E366 E371 E375 " + DDX),
 "shared-evidence": set(), "conditional-follow-up": set(), "conflicting-recommendations": set(), "missing-source-information": set(),
}
RDP = {"multiple-indications": W("E16 E79 E113 E171 E183"), "conjunctions-alternatives": W("E16 E183 E300")}
P2 = lambda s: [tuple(x.split(">")) for x in s.split()]
REL = {
 "refines": P2("E63>E60 E76>E13 E79>E76 E83b>E60 E95>E93 E121>E113 E123>E15 E127>E46b E157>E16 E159>E157 E181>E17 E183>E181 E199>E18 E201>E199 E333b>E333a E334b>E334a E342>E244 E345a>E332 E345b>E332 E381a>E362"),
 "alternative-to": P2("E40b>E40a E335b>E335a E345b>E345a"),
 "exception-to": P2("E46b>E46a E317>E280 E350>E332 E353>E332"),
 "depends-on": P2("E13>E49 E14>E49 E60>E49 E76>E49 E93>E49 E113>E49 E46a>E50a E46b>E50a E50b>E50a E17>E14 E18>E14 E121>E14 E181>E14 E183>E14 E199>E14 "
                  "E18>E60 E18>E63 E199>E60 E199>E63 E201>E60 E201>E63 E248>E60 E248>E63 E79>E123 E93>E123 E121>E123 E201>E123 E201>E15 E83b>E13 E83b>E76 E83b>E79 "
                  "E171>E16 E171>E157 E171>E159 E172>E16 E172>E157 E172>E159 E173>E16 E173>E157 E173>E159 E223>E18 E223>E199 E223>E201 E317>E314 E344>E248 E344>E280 "
                  + " ".join(f"{a}>{m}" for a in ("E280", "E356") for m in MFS.split())),
 "restates": [], "follows": [], "shares-evidence-with": [], "conflicts-with": [], "about": [],
}
GROUPS = [W(x) for x in ("E13 E14 E15 E16 E17 E18", "E38 E39 E40a E40b", "E43 E44 E45 E46a E46b E47", "E50a E50b", "E79 E83b", "E123 E127 E131b", "E171 E172 E173", DDX,
                         "E280 E317 " + MFS, "E332 E333a E333b E334a E334b E335a E335b E336", "E342 E343 E344 E345a E345b E346 E347", "E350 E353", "E356 E357 E358a E358b", "E365 E366",
                         "E375 E376 E377 E378", "E381a E381b")]
SHARED = {6: [(156, "HELLP SYNDROME")], 7: [(227, "When evaluating suspected HDP"), (227, "consider")], 15: [(381, "outside research settings"), (381, "for determining aspirin initiation")]}
AMB = sorted(tuple(x.split(":")) for x in """E14:qualifier-scope:S E16:enumeration:S E49:qualifier-scope:S E60:qualifier-scope:S E63:connective:S E79:enumeration:S E95:connective:S
 E113:reference:S E123:qualifier-scope:S E171:enumeration:S E181:qualifier-scope:S E183:enumeration:S E201:enumeration:S E248:reference:S E300:enumeration:S E350:enumeration:S E353:qualifier-scope:S
 E39:reference:N E40a:reference:N E40a:qualifier-scope:N E40b:reference:N E127:reference:N E172:reference:N E173:reference:N E280:reference:N E356:reference:N E344:reference:N E334b:modality:N E378:modality:N""".split())
INTERP = W("E50a E280 " + MFS)
MSRC = {**{f"E{i}": 12 for i in range(13, 19)}, **{n: 37 for n in ("E38", "E39", "E40a", "E40b")}, "E50a": 49, "E171": 170, "E172": 170, "E173": 170,
        **{f"E{i}": 227 for i in range(229, 237)}, **{n: 246 for n in ["E280"] + MFS.split()}, "E350": 349}
COV = """1-4 title-metadata;5-11 background;12-19;20-28 terminology-reference;29-51;52-56 terminology-reference;57-66;67-72 terminology-reference;73-74 background;75-83;84-86 background;
87-91 terminology-reference;92-114;115-119 terminology-reference;120-150;151-155 terminology-reference;156-163;164-169 background;170-174;175-179 terminology-reference;180-187;188-192 background;
193-197 terminology-reference;198-216;217-218 background;219-222 terminology-reference;223-224;225-237;238-321;322-330 rationale-evidence;331-337;338-340 terminology-reference;341-359;360-382"""
COV = [((int(x.split()[0].split("-")[0]), int(x.split()[0].split("-")[1])), (x.split() + [None])[1]) for x in COV.replace("\n", "").split(";")]
# Directive words found by scanning every excluded line; each hit was read and is not a directive.
DIRECTIVE = re.compile(r"\b(should|must|recommend\w*|consider|avoid|contraindicat\w*|do not|requir\w*|ensure|also code|prescribe|obtain|monitor\w*|initiated?|treatment|may|can)\b", re.I)
EXCL_HITS = {8: "complications that can arise", 10: "narrates the three interventions that improved outcomes", 166: "timing frequencies", 189: "timing frequency"}
# Analyzed text lines outside every record's citation: headings/labels, or read and not a requirement.
UNMAPPED = W("29 30 31 238 239 240 12 33 35 37 42 57 59 75 92 120 156 170 180 198 225 227 242 246 320 331 341 349 355 360 364 370 374") | W("278 318 367 368 372 379")

# ---- 6. Cross-part ledger: id, source lines, anchor, relation, target part, target lines (the gate is the target part).
LEDGER = [x.split("|") for x in """
01|223|E223|refines|K1b.7e|1484
02|83|E83b|refines|K1b.7d|1210 and 1274
03|44|E44|refines|K1b.7b|416
04|101–103|E95|refines|K1b.7b|463, 469 and 474–475
05|123–149|E123|refines|K1b.7b|430–444
06|159–162|E159|refines|K1b.7b|450 and 507
07|60|E60|depends-on|K1b.7b|395–398
08|76|E76|depends-on|K1b.7b|400–404, 485–488 and 516–520
09|93|E93|depends-on|K1b.7b|400–404, 490–493 and 516–520
10|121|E121|depends-on|K1b.7b|406–410, 495–498 and 522–527
11|50|E50a|depends-on|K1b.7c|570–575 and 668–673
12|50|E50b|conflicts-with|K1b.7c|668 and 673
13|60|E60|depends-on|K1b.7c|565–568 and 816
14|76|E76|depends-on|K1b.7c|560 and 815
15|93|E93|depends-on|K1b.7c|561, 811 and 817
16|121|E121|depends-on|K1b.7c|806
17|157|E157|depends-on|K1b.7c|808
18|181|E181|depends-on|K1b.7c|807 and 981–982
19|76|E76|depends-on|K1b.7d|992–996
20|93|E93|depends-on|K1b.7d|998–1002
21|121|E121|depends-on|K1b.7d|1004–1009 and 1013–1014
22|157|E157|depends-on|K1b.7d|1069–1072
23|181|E181|depends-on|K1b.7d|1074–1079
24|50|E50a|depends-on|K1b.7d|1125
25|332|E332|refines|K1b.7d|1398–1399
26|248–250|E248|refines|K1b.7d|1400
27|244|E244|refines|K1b.7e|1664
28|248–280|E280|refines|K1b.7e|1664
29|50|E50a|depends-on|K1b.7e|1666
""".strip().split("\n")]

ROLE = {"I": "indication", "P": "prerequisite", "X": "exclusion", "E": "earlier-action", "J": "judgment"}
SCOPE = {"c": "current-episode", "b": "before-current-episode", "p": "point-of-care"}

def table(text, word):
    m = re.search(r"^## [^\n]*" + word + r"[^\n]*\n(.*?)(?=^## |\Z)", text, re.S | re.M)
    rows = [[c.strip() for c in l.strip().strip("|").split("|")] for l in (m.group(1) if m else "").split("\n") if l.startswith("|")]
    return rows[2:] if len(rows) >= 2 else None

def holds(text, value):
    """Does value lie in the range the condition text states? None when the text states no comparator."""
    t = text.replace(",", "").split("(of '")[0]
    m = re.search(r"at least (\d+) (?:hours|minutes)", t)
    if m: return value >= float(m.group(1))
    m = re.search(r"([≥≤<>])\s*(\d+(?:\.\d+)?)", t)
    if m:
        x = float(m.group(2)); return {"≥": value >= x, "≤": value <= x, "<": value < x, ">": value > x}[m.group(1)]
    m = re.search(r"\b(\d+)-(\d+)(?=\s*(?:weeks|/μL))", t)
    return float(m.group(1)) <= value <= float(m.group(2)) if m else None

def verify(doc, art=ART):
    """Every violated expectation as (code, message)."""
    F = []
    def fail(code, msg): F.append((code, msg))
    def skip(code, msg): pass  # used only by the weakening controls
    recs = [r for r in doc["requirements"] if int(r["id"][-3:]) <= IDS or r["source"]["lines"][0] <= END]
    # boundary
    for r in recs:
        ends = [r["source"]["lines"][1]] + [c["source"]["lines"][1] for c in r["conditions"]]
        if int(r["id"][-3:]) > IDS or max(ends) > END: fail("BOUND", f"{r['id']} lies outside HDP-R001..R{IDS} or lines 1-{END}: {max(ends)}")
    # locate
    N, used = {}, set()
    for n, (a, b, x, k, *_) in A.items():
        hit = [r for r in recs if r["source"]["lines"] == [a, b] and r["source"]["excerpt"].startswith(x)]
        want = 1 + max(v[3] for v in A.values() if v[:3] == (a, b, x))
        if len(hit) != want: fail("LOCATE", f"{n} {a}-{b} '{x}': {len(hit)} records, expected {want}")
        if k < len(hit): N[n] = hit[k]; used.add(id(hit[k]))
    for r in recs:
        if id(r) not in used: fail("EXTRA", f"{r['id']} {r['source']['lines']} matches no expected statement")
    inv = {r["id"]: n for n, r in N.items()}
    who = lambda s: " ".join(sorted(s))
    def diff(code, what, want, got):
        if want != got: fail(code, f"{what}: missing [{who(map(str, want - got))}] unexpected [{who(map(str, got - want))}]")
    # excerpts, coverage, line mapping
    for r in recs:
        for c in [r["source"]] + [k["source"] for k in r["conditions"]]:
            a, b = c["lines"]
            if norm(c["excerpt"]) not in norm(" ".join(LINES[a - 1:b])): fail("EXCERPT", f"{r['id']}: '{c['excerpt'][:50]}' is not at {a}-{b}")
    cov = [((s["lines"][0], s["lines"][1]), s.get("reason")) for s in doc["coverage"] if s["lines"][0] <= END]
    if cov != COV: fail("COVER", f"coverage differs: missing {[c for c in COV if c not in cov]} unexpected {[c for c in cov if c not in COV]}")
    exc = {i for (a, b), why in cov if why for i in range(a, b + 1)}
    for i in sorted(exc):
        hits = DIRECTIVE.findall(LINES[i - 1])
        if hits and i not in EXCL_HITS: fail("DIRECTIVE", f"excluded line {i} holds unreviewed directive words {hits}: {LINES[i - 1][:70]}")
    mapped = {i for r in recs for i in range(r["source"]["lines"][0], r["source"]["lines"][1] + 1)}
    un = {str(i) for i in range(1, END + 1) if LINES[i - 1].strip() and i not in exc and i not in mapped}
    diff("MAP", "analyzed lines without a record", UNMAPPED, un)
    # record fields
    for n, r in N.items():
        a, b, x, k, sec, mod, cue = A[n]
        if (r["modality"], r["modalityCue"]) != (mod, cue): fail("MODALITY", f"{n}@{a}: {r['modality']}/{r['modalityCue']}, expected {mod}/{cue}")
        if r["section"]["line"] != sec: fail("SECTION", f"{n}@{a}: section line {r['section']['line']}, expected {sec}")
        if (r["modalitySource"]["lines"][0] if "modalitySource" in r else None) != MSRC.get(n): fail("CUESOURCE", f"{n}@{a}: cue source differs from line {MSRC.get(n)}")
        got = r["actionTiming"]["source"]["excerpt"] if "actionTiming" in r else None
        if got != TIMING.get(n) or (got and r["actionTiming"]["text"] != got): fail("TIMING", f"{n}@{a}: action timing {got!r} stated as {r['actionTiming']['text'] if got else None!r}, expected {TIMING.get(n)!r}")
    for n, w, no in KEEP:
        s = N[n]["statement"].lower() if n in N else ""
        if n in N and (w.lower() not in s or (no and no.lower() in s)): fail("STATEMENT", f"{n}: must keep '{w}'" + (f" and not say '{no}'" if no else ""))
    # conditions: role, flags, provenance, citation; keyed by line and cited words
    keyed = {}
    for n, r in N.items():
        want, _ = C[n]; got = r["conditions"]; m = {}
        if len(want) != len(got): fail("CONDITION", f"{n}: {len(got)} conditions, expected {len(want)}")
        for (key, role, ln, fl, w), c in zip(want, got):
            m[c["id"]] = key
            g = (c["role"], c["source"]["lines"][0], c["scope"], c["temporal"], c["provenance"])
            e = (ROLE[role], ln, next((SCOPE[f] for f in fl if f in SCOPE), "unspecified"), "t" in fl, "interpretation" if "i" in fl else "explicit")
            if g != e or w not in c["source"]["excerpt"]: fail("CONDITION", f"{n}.{key}: {g} '{c['source']['excerpt'][:40]}', expected {e} '{w}'")
        keyed[n] = (m, {m[c["id"]]: c for c in got if c["id"] in m})
    # logic: every reading in order, structure compared by the accepted oracle's parser; then absolute truth cases
    trees = {}
    for n, r in N.items():
        m = keyed[n][0]; st = [a for a in r.get("ambiguities", []) if any(len(x) > 1 for x in a["readings"])]
        rd = st[0]["readings"] if st else [{"logic": r["logic"]} if "logic" in r else ({"logic": r["conditions"][0]["id"]} if r["conditions"] else {})]
        if any("absent" in x or "unconditional" in x for x in rd): fail("EXISTENCE", f"{n}: no absent or unconditional reading is stated by the source")
        try: t = [O.rename(O.parse(x["logic"]), m) if "logic" in x else None for x in rd]
        except O.OracleError as e: t = None; fail("LOGIC", f"{n}: {e}")
        if t is None: continue
        t = [x for x in t if x is not None]; trees[n] = t
        want = [O.parse(x) for x in C[n][1]]
        if t != want: fail("LOGIC", f"{n}: {len(t)} reading(s) differ from the {len(want)} expected, first at {next((i for i, (p, q) in enumerate(zip(t, want)) if p != q), 'count')}")
    for cid, n, on, want in TRUTH:
        if n not in trees: continue
        env = {k: False for k in keyed[n][1]}; env.update({k: True for k in on.split()})
        try: got = "".join("T" if O.evaluate(t, env) else "F" for t in trees[n])
        except KeyError as e: got = f"unknown finding {e}"
        if got != want: fail("TRUTH", f"{cid} {n} [{on}]: {got}, expected {want}")
    # numbers, units, time anchors
    for n, k, v, want in NUM:
        c = keyed.get(n, ({}, {}))[1].get(k); got = holds(c["text"], float(v)) if c else None
        if got is not (want == "T"): fail("NUMBER", f"{n}.{k} at {v}: {got}, expected {want == 'T'} ('{c['text'] if c else None}')")
    for n, k, w in UNIT:
        c = keyed.get(n, ({}, {}))[1].get(k)
        if not c or w not in c["text"]: fail("UNIT", f"{n}.{k}: '{w}' not in '{c['text'] if c else None}'")
    for n, r in N.items():  # every number stated by a record occurs in the text it cites
        src = norm(" ".join([r["source"]["excerpt"]] + [c["source"]["excerpt"] for c in r["conditions"]] + [LINES[c["source"]["lines"][0] - 1] for c in r["conditions"]]))
        for t in re.findall(r"[≥≤<>]?\d[\d,.]*\d|[≥≤<>]\d", r["statement"]):
            if t not in src: fail("STATED", f"{n}: the statement says '{t}', the cited text does not")
    # patterns, relations, groups, ambiguities, provenance
    for p, want in PAT.items(): diff("PATTERN", p, want, {inv.get(r["id"], r["id"]) for r in recs if p in r["patterns"]})
    for p in PAT: diff("READINGPATTERN", p, RDP.get(p, set()), {inv.get(r["id"], r["id"]) for r in recs if p in r.get("readingDependentPatterns", [])})
    own = {r["id"] for r in recs}
    for t, want in REL.items():
        got = [(inv.get(r["id"], r["id"]), inv.get(x["target"], x["target"])) for r in recs for x in r["relations"] if x["type"] == t and x["target"] in own]
        if len(got) != len(set(got)): fail("RELATION", f"{t}: duplicate edge")
        diff("RELATION", t, set(want), set(got))
    for r in recs:
        for x in r["relations"]:
            if x["target"] not in own: fail("CROSSPART", f"{r['id']} {x['type']} {x['target']}: relation to a later part")
    gr = {}
    for r in recs:
        if "group" in r: gr.setdefault(r["group"], set()).add(inv.get(r["id"], r["id"]))
    for i, want in enumerate(GROUPS):
        gid = f"HDP-G{i + 1:02d}"; diff("GROUP", gid, want, gr.get(gid, set()))
        sh = [(s["lines"][0], s["excerpt"]) for g in doc["groups"] if g["id"] == gid for s in g["shared"]]
        if sh != SHARED.get(i, []): fail("GROUP", f"{gid} shared: {sh}, expected {SHARED.get(i, [])}")
    amb = sorted((inv.get(r["id"], r["id"]), a["kind"], "S" if any(len(x) > 1 for x in a["readings"]) else "N") for r in recs for a in r.get("ambiguities", []))
    if amb != AMB: fail("AMBIGUITY", f"missing {[x for x in AMB if x not in amb]} unexpected {[x for x in amb if x not in AMB]}")
    diff("INTERPRETATION", "interpreted records", INTERP, {inv.get(r["id"], r["id"]) for r in recs if r["provenance"] == "interpretation"})
    diff("OMISSION", "omission records", set(), {inv.get(r["id"], r["id"]) for r in recs if r["provenance"] == "unstated-clinical"})
    # sequence: the numbered steps and the aspirin windows keep the source order; no step gates another
    seq = "E342 E343 E344 E345a E345b E346 E347".split()
    words = ["complete risk", "document risk", "counsel", "prescribe", "recommend", "document aspirin", "verify"]
    for i, (n, w) in enumerate(zip(seq, words)):
        if n in N and (not N[n]["statement"].lower().startswith(w) or not N[n]["source"]["excerpt"].startswith(f"{[1, 2, 3, 4, 4, 5, 6][i]}.")): fail("SEQUENCE", f"step {n} does not say '{w}'")
    steps = {N[n]["id"] for n in seq if n in N}
    for n in seq:
        for x in N[n]["relations"] if n in N else []:
            if x["target"] in steps and x["type"] in ("depends-on", "follows"): fail("SEQUENCE", f"{n} {x['type']} another step: the source states no such gate")
    # ledger and earlier-part changes
    rows = table(art, "Cross-part dependencies")
    if rows is None: fail("LEDGER", "cross-part table missing")
    else:
        got = {r[0]: r for r in rows}
        if len(got) != len(rows): fail("LEDGER", "duplicate row")
        diff("LEDGER", "row ids", {f"XD-7a-{x[0]}" for x in LEDGER}, set(got))
        for i, ln, n, rel, part, tl in LEDGER:
            r = got.get(f"XD-7a-{i}")
            if not r: continue
            want = ["K1b.7a", "relation", ln, N[n]["id"] if n in N else "?", "—", "—", f"{part}, lines {tl}" if re.search(r"\D", tl) else f"{part}, line {tl}", rel]
            if r[1:9] != want or r[11:14] != ["open", "—", "—"] or r[15] != part: fail("LEDGER", f"XD-7a-{i}: {r[1:9]} {r[11:14]} {r[15]}, expected {want} open {part}")
            if not r[9] or not r[10] or r[10] == "—": fail("LEDGER", f"XD-7a-{i}: evidence or reason missing")
    for w in ("Earlier-part changes", "Later-reference updates"):
        if table(art, w) != []: fail("DECLARED", f"'{w}' must be an empty table")
    return F

def checker(doc):
    """Problems of the unchanged accepted checker other than the permitted end-of-coverage diagnostic."""
    fd, p = tempfile.mkstemp(suffix=".json"); os.close(fd)
    try:
        json.dump(doc, open(p, "w", encoding="utf-8"), ensure_ascii=False)
        out = subprocess.run([sys.executable, "-I", CHECKER, p], capture_output=True, text=True).stdout
    finally: os.unlink(p)
    ok = "coverage ends at 382, file has 1678 lines"
    return [l for l in out.split("\n") if l.startswith("E-") and ok not in l] + ([] if "RESULT" in out else ["checker crashed"])

base = verify(DOC)
for c, m in base: print(f"FAIL {c}: {m}")
extra = checker(DOC)
for m in extra: print("CHECKER", m)
nconds = sum(len(v[0]) for v in C.values())
print(f"baseline: {len(A)} anchors, {nconds} conditions, {sum(len(v[1]) for v in C.values())} expected readings/expressions, {len(TRUTH)} truth cases (Boolean); "
      f"{len(NUM)} numeric boundary checks, {len(UNIT)} unit/time-anchor checks, {len(TIMING)} action timings, {len(KEEP)} statement checks (text); "
      f"{sum(map(len, REL.values()))} relations, {len(GROUPS)} groups, {len(AMB)} ambiguities, {len(LEDGER)} ledger rows; {len(base) + len(extra)} failure(s)")
if base or extra: die(3, "RESULT: BASELINE FAILED")
if "--faults" not in sys.argv: die(0, "RESULT: PASS (semantic baseline; this is not a K1a checker pass)")

# ---- 7. Faults: id, category, intended code, mutation. S = the checker still accepts the file (semantic); M = mechanical/structural control.
inv0 = {}
for n, (a, b, x, k, *_) in A.items(): inv0[n] = [r["id"] for r in DOC["requirements"] if r["source"]["lines"] == [a, b] and r["source"]["excerpt"].startswith(x)][k]
def g(d, n): return next(r for r in d["requirements"] if r["id"] == inv0[n])
def cond(d, n, key): return g(d, n)["conditions"][[c[0] for c in C[n][0]].index(key)]
def setc(n, key, **kw): return lambda d: cond(d, n, key).update(kw)
def sub(n, key, a, b):
    def f(d): c = cond(d, n, key); c["text"] = c["text"].replace(a, b)
    return f
def stm(n, a, b):
    def f(d): r = g(d, n); r["statement"] = r["statement"].replace(a, b)
    return f
def field(n, **kw): return lambda d: g(d, n).update(kw)
def readings(n, a, b, only=None):
    def f(d):
        for i, x in enumerate(next(z for z in g(d, n)["ambiguities"] if "logic" in z["readings"][0])["readings"]):
            if only is None or i in only: x["logic"] = x["logic"].replace(a, b)
    return f
def droprel(d, n, t, m): r = g(d, n); r["relations"] = [x for x in r["relations"] if (x["type"], x["target"]) != (t, inv0[m])]
def addrel(d, n, t, m): g(d, n)["relations"].append({"type": t, "target": inv0[m]})
def pat(d, n, p, on):
    r = g(d, n); r["patterns"] = [x for x in r["patterns"] if x != p] + ([p] if on else [])
def many(*fs):
    def f(d):
        for x in fs: x(d)
    return f
def dropred(d, n):
    i = inv0[n]; d["requirements"] = [r for r in d["requirements"] if r["id"] != i]
    for r in d["requirements"]: r["relations"] = [x for x in r["relations"] if x["target"] != i]
def dropreading(n, i):
    def f(d): del next(z for z in g(d, n)["ambiguities"] if "logic" in z["readings"][0])["readings"][i]
    return f
def choose(n, i):
    def f(d):
        r = g(d, n); z = next(z for z in r["ambiguities"] if "logic" in z["readings"][0]); r["logic"] = z["readings"][i]["logic"]; r["ambiguities"].remove(z)
        if not r["ambiguities"]: del r["ambiguities"]
        r.pop("readingDependentPatterns", None)
    return f
def extra_record(d):
    r = copy.deepcopy(g(d, "E343")); r.update(id="HDP-R094", statement="Follow the ACOG position.", source=dict(r["source"], lines=[381, 381], excerpt="ACOG Position"), section={"line": 374, "heading": LINES[373]}); r.pop("group")
    d["requirements"].append(r)
def hide(d):
    i = [s["lines"] for s in d["coverage"]].index([219, 222]); d["coverage"][i]["lines"] = [219, 224]; del d["coverage"][i + 1]; dropred(d, "E223")
def swapsteps(d):
    a, b = g(d, "E343"), g(d, "E346"); a["statement"], b["statement"] = b["statement"], a["statement"]
def gate(d): addrel(d, "E347", "follows", "E346"); pat(d, "E347", "conditional-follow-up", True)
def beyond(d): g(d, "E381c").update(id="HDP-R230")
def absent(n, i):
    def f(d):
        z = next(z for z in g(d, n)["ambiguities"] if "logic" in z["readings"][0]); z["readings"][i].pop("logic"); z["readings"][i]["unconditional"] = True
        z["kind"] = "reference"
    return f
def permission(d):  # 'only if' becomes a sufficient indication
    cond(d, "E95", "nq")["role"] = "indication"; pat(d, "E95", "required-prerequisites", False)
def edge(n, t, m):
    def f(d): droprel(d, n, t, m)
    return f
def reversed_edge(d):
    droprel(d, "E317", "exception-to", "E280"); addrel(d, "E280", "exception-to", "E317")
def polarity(d): g(d, "E46a").pop("logic"); cond(d, "E46a", "sr")["role"] = "indication"; pat(d, "E46a", "exclusions-contraindications", False)
def nocond(d):  # the HELLP heading condition of class 2 is lost with its shared citation
    r = g(d, "E172"); r["conditions"] = [dict(r["conditions"][1], id="c1")]; r.pop("logic"); pat(d, "E172", "conjunctions-alternatives", False)
    r["ambiguities"][0]["conditions"] = ["c1"]; next(x for x in d["groups"] if x["id"] == r["group"])["shared"] = []
def row(i, a, b): return lambda t: re.sub(rf"^\| XD-7a-{i} .*$", lambda m: m.group(0).replace(a, b), t, flags=re.M)
FAULTS = [
 ("F01", "dropped record", "LOCATE", "S", lambda d: dropred(d, "E131b")),
 ("F02", "extra record", "EXTRA", "S", extra_record),
 ("F03", "wrong excerpt", "EXCERPT", "M", lambda d: g(d, "E49")["source"].update(excerpt="Hypertension Definition: Systolic BP ≥130 mmHg")),
 ("F04", "wrong condition line", "CONDITION", "S", lambda d: cond(d, "E317", "blk")["source"].update(lines=[315, 315], excerpt="Black")),
 ("F05", "guard polarity inverted", "TRUTH", "S", polarity),
 ("F06", "polarity: white coat exclusion dropped to one part", "TRUTH", "S", readings("E63", "not (c5 and c6)", "not (c5 or c6)")),
 ("F07", "modality: instruction made a report", "MODALITY", "S", field("E334b", modality="descriptive")),
 ("F08", "modality: consideration made a recommendation", "MODALITY", "S", field("E356", modality="recommended")),
 ("F09", "modality: relative contraindication made a prohibition", "MODALITY", "S", field("E353", modality="prohibited")),
 ("F10", "inherited condition dropped", "CONDITION", "S", nocond),
 ("F11", "ambiguity reading chosen (E49)", "AMBIGUITY", "S", choose("E49", 0)),
 ("F12", "ambiguity reading chosen (slash E63)", "AMBIGUITY", "S", choose("E63", 0)),
 ("F13", "one reading lost (E123)", "LOGIC", "S", dropreading("E123", 5)),
 ("F14", "necessary condition made sufficient", "CONDITION", "S", permission),
 ("F15", "comparator: ≥140 to >140", "NUMBER", "S", sub("E49", "S", "≥140", ">140")),
 ("F16", "comparator: <100,000 to ≤100,000", "NUMBER", "S", sub("E123", "plt", "<100,000", "≤100,000")),
 ("F17", "threshold: 1.1 to 1.2", "NUMBER", "S", sub("E123", "cr", "1.1", "1.2")),
 ("F18", "threshold: BMI 30 to 35", "NUMBER", "S", sub("E286", "pre", "30", "35")),
 ("F19", "unit: IU/L to U/mL", "UNIT", "S", sub("E159", "ldh", "IU/L", "U/mL")),
 ("F20", "unit: mg/dL dropped", "UNIT", "S", sub("E159", "bil", " mg/dL", "")),
 ("F21", "time anchor: after to before 20 weeks", "UNIT", "S", sub("E93", "w20", "after", "before")),
 ("F22", "time anchor: postpartum dropped", "UNIT", "S", sub("E60", "per", " postpartum", "")),
 ("F23", "interval: 15 to 5 minutes", "NUMBER", "S", sub("E123", "two", "15 minutes", "5 minutes")),
 ("F24", "action interval changed", "TIMING", "S", lambda d: g(d, "E46a")["actionTiming"].update(text="at least 6 hours apart")),
 ("F25", "asserted quantity: 81 mg to 100 mg", "STATED", "S", stm("E332", "81 mg", "100 mg")),
 ("F26", "asserted timing: 12 to 10 weeks", "STATED", "S", stm("E333a", "12 weeks", "10 weeks")),
 ("F27", "AND/OR swap in settled logic", "TRUTH", "S", field("E159", logic="(c1 and c2 and c3) and (c4 or c5) and c6")),
 ("F28", "AND/OR swap in one reading", "LOGIC", "S", readings("E201", "or c8)", "or (c8 and c9))", only=[0])),
 ("F29", "risk count ≥2 to ≥3", "NUMBER", "S", sub("E280", "n", "≥2", "≥3")),
 ("F30", "risk count ≥3 to ≥2", "NUMBER", "S", sub("E356", "n", "≥3", "≥2")),
 ("F31", "risk count: necessary count made sufficient", "CONDITION", "S", many(setc("E280", "n", role="indication"), lambda d: pat(d, "E280", "required-prerequisites", False))),
 ("F32", "artificial exclusivity: 'alone' as absence of others", "STATEMENT", "S", stm("E317", "even with this single moderate risk factor alone", "only when this is the single moderate risk factor")),
 ("F33", "artificial conflict between classes", "RELATION", "S", many(lambda d: addrel(d, "E172", "conflicts-with", "E171"), lambda d: pat(d, "E172", "conflicting-recommendations", True), lambda d: pat(d, "E171", "conflicting-recommendations", True))),
 ("F34", "sequence: steps 2 and 5 swapped", "SEQUENCE", "S", swapsteps),
 ("F35", "sequence: gate invented between steps", "SEQUENCE", "S", gate),
 ("F36", "relation dropped", "RELATION", "S", edge("E79", "refines", "E76")),
 ("F37", "relation reversed", "RELATION", "S", reversed_edge),
 ("F38", "relation retargeted", "RELATION", "S", many(edge("E121", "depends-on", "E123"), lambda d: addrel(d, "E121", "depends-on", "E15"))),
 ("F39", "same count: refines member replaced", "RELATION", "S", many(edge("E342", "refines", "E244"), lambda d: addrel(d, "E343", "refines", "E244"))),
 ("F40", "same count: exception target replaced", "RELATION", "S", many(edge("E353", "exception-to", "E332"), lambda d: addrel(d, "E353", "exception-to", "E345a"))),
 ("F41", "same count: alternative pair replaced", "RELATION", "S", many(edge("E335b", "alternative-to", "E335a"), lambda d: addrel(d, "E333b", "alternative-to", "E333a"), lambda d: [pat(d, x, "alternative-recommendations", x[:4] == "E333") for x in ("E335a", "E335b", "E333a", "E333b")])),
 ("F42", "same count: repeated-assessment member replaced", "PATTERN", "S", many(lambda d: pat(d, "E347", "repeated-assessment", False), lambda d: pat(d, "E342", "repeated-assessment", True))),
 ("F43", "same count: procedure-specification member replaced", "PATTERN", "S", many(lambda d: g(d, "E336").update(other=g(d, "E47").pop("other")), lambda d: pat(d, "E47", "other", False), lambda d: pat(d, "E336", "other", True))),
 ("F44", "same count: dependent decision replaced", "PATTERN", "S", many(edge("E46a", "depends-on", "E50a"), lambda d: pat(d, "E46a", "dependent-decisions", False), lambda d: addrel(d, "E127", "depends-on", "E50a"), lambda d: pat(d, "E127", "dependent-decisions", True))),
 ("F45", "excluded line hides a directive", "DIRECTIVE", "S", hide),
 ("F46", "invented unconditional reading", "EXISTENCE", "M", absent("E16", 1)),
 ("F47", "invented omission", "OMISSION", "S", lambda d: g(d, "E343").update(provenance="unstated-clinical", modality="unspecified", patterns=["missing-source-information"])),
 ("F48", "interpretation labelled explicit", "INTERPRETATION", "S", field("E50a", provenance="explicit")),
 ("F49", "group membership changed", "GROUP", "S", lambda d: g(d, "E347").pop("group")),
 ("F50", "judgment dropped", "CONDITION", "S", many(lambda d: g(d, "E356")["conditions"].pop(), lambda d: g(d, "E356").pop("logic"), lambda d: pat(d, "E356", "provider-judgment", False), lambda d: pat(d, "E356", "conjunctions-alternatives", False))),
 ("F51", "eligibility made a recommendation", "STATEMENT", "S", stm("E248", "qualifies for", "requires")),
 ("F52", "descriptive use made a recommendation", "MODALITY", "S", field("E378", modality="instructed")),
 ("F53", "action replaced: coding target", "STATEMENT", "S", stm("E223", "underlying chronic hypertension", "superimposed preeclampsia")),
 ("F54", "alternatives merged: formulation", "STATEMENT", "S", stm("E335b", "uncoated", "enteric-coated")),
 ("F55", "record beyond the ID block", "BOUND", "S", beyond),
 ("F56", "interpreted anchor made explicit", "CONDITION", "S", setc("E45", "caf", provenance="explicit")),
 ("F57", "cue source moved", "CUESOURCE", "S", lambda d: g(d, "E50a").pop("modalitySource") and g(d, "E50a").update(modalitySource={"lines": [60, 60], "excerpt": "Definition"})),
 ("F58", "section changed", "SECTION", "S", lambda d: g(d, "E127").update(section={"line": 123, "heading": norm(LINES[122])})),
 ("F59", "scope of evidence changed", "CONDITION", "S", setc("E76", "w20", scope="unspecified")),
 ("F60", "mapping: cited range shortened", "MAP", "S", lambda d: g(d, "E159")["source"].update(lines=[159, 161], excerpt=norm(" ".join(LINES[158:161])))),
 ("F61", "relation to a later part", "CROSSPART", "M", lambda d: g(d, "E223")["relations"].append({"type": "refines", "target": "HDP-R920"})),
 ("F62", "reading-dependent pattern made certain", "READINGPATTERN", "M", lambda d: (g(d, "E113").pop("readingDependentPatterns"), pat(d, "E113", "multiple-indications", True))),
 ("F63", "condition excerpt altered", "EXCERPT", "M", lambda d: cond(d, "E376", "r")["source"].update(excerpt="Ratio <83")),
 ("F64", "coverage reason changed", "COVER", "S", lambda d: d["coverage"][1].update(reason="rationale-evidence")),
 ("L1", "ledger row dropped", "LEDGER", "A", lambda t: re.sub(r"^\| XD-7a-12 .*\n", "", t, flags=re.M)),
 ("L2", "ledger row retargeted", "LEDGER", "A", row("01", "K1b.7e, line 1484", "K1b.7e, line 1400")),
 ("L3", "ledger row misclassified", "LEDGER", "A", row("05", "| open |", "| recorded |")),
 ("L4", "ledger anchor replaced", "LEDGER", "A", row("16", inv0["E121"], inv0["E93"])),
 ("L5", "undeclared earlier-part change", "DECLARED", "A", lambda t: t.replace("| Change | XD | Record | Field | Added value |\n|---|---|---|---|---|\n", "| Change | XD | Record | Field | Added value |\n|---|---|---|---|---|\n| C-7a-01 | XD-7a-01 | HDP-R001 | patterns | `other` |\n")),
]
only = opt("--fault-ids", None); only = only.split(",") if only else None
bad = 0; tally = {"S": 0, "M": 0, "A": 0}
for fid, what, code, kind, mut in FAULTS:
    if only and fid not in only: continue
    if kind == "A":
        t = mut(ART); changed = t != ART; probs = verify(DOC, t); adm = "records unchanged"
    else:
        d = copy.deepcopy(DOC); mut(d); changed = d != DOC; probs = verify(d); ck = checker(d) if not only else []
        adm = "checker-admissible" if not ck else "checker reports " + "/".join(sorted({x.split()[0] for x in ck}))
        if kind == "S" and ck: bad += 1; print(f"NOT ADMISSIBLE {fid}: {ck[:3]}")
        if kind == "M" and not ck and not only: bad += 1; print(f"MISLABELLED {fid}: the checker accepts it")
    hit = [m for c, m in probs if c == code]
    if not changed or not hit: bad += 1; print(f"MISSED {fid} [{what}] changed={changed} expected {code}, got {sorted({c for c, _ in probs})}")
    else: tally[kind] += 1; print(f"caught {fid} [{what}] {adm}; {code}: {hit[0][:150]}")
again = verify(DOC)
print(f"faults: {tally['S']} semantic (checker-admissible), {tally['M']} mechanical/structural, {tally['A']} ledger/declaration caught; {bad} problem(s); clean control after the faults: {len(again)} failure(s)")
if bad or again: die(4, "RESULT: FAULT CONTROL FAILED")
if only: die(0, "RESULT: PASS (selected faults)")

# ---- 8. Weakening: the assertion of one code is disabled in a temporary copy of this source; its fault must then escape.
me = open(__file__, encoding="utf-8").read(); HEAD, TAIL = me.split("# ---- 7. " + "Faults", 1)
WEAK = [("LOCATE", "F01"), ("EXTRA", "F02"), ("CONDITION", "F14"), ("TRUTH", "F27"), ("LOGIC", "F13"), ("MODALITY", "F08"), ("AMBIGUITY", "F11"), ("NUMBER", "F15"), ("UNIT", "F19"), ("TIMING", "F24"), ("STATED", "F25"),
        ("STATEMENT", "F32"), ("SEQUENCE", "F34"), ("RELATION", "F39"), ("PATTERN", "F42"), ("DIRECTIVE", "F45"), ("MAP", "F60"), ("OMISSION", "F47"), ("INTERPRETATION", "F48"), ("GROUP", "F49"), ("EXISTENCE", "F46"), ("BOUND", "F55"),
        ("CUESOURCE", "F57"), ("SECTION", "F58"), ("CROSSPART", "F61"), ("READINGPATTERN", "F62"), ("EXCERPT", "F63"), ("COVER", "F64"), ("LEDGER", "L1"), ("DECLARED", "L5")]
wbad = 0
for code, fid in WEAK:
    q = '"' + code + '",'; new = HEAD.replace("fail(" + q, "skip(" + q).replace("diff(" + q, "(lambda *z: None)(" + q); n = HEAD.count("fail(" + q) + HEAD.count("diff(" + q)
    fd, p = tempfile.mkstemp(suffix=".py"); os.close(fd)
    try:
        open(p, "w", encoding="utf-8").write(new + "# ---- 7. " + "Faults" + TAIL)
        flags = ["-I"] + (["-O"] if sys.flags.optimize else [])
        out = subprocess.run([sys.executable, *flags, p, K, "--faults", "--fault-ids", fid, "--records", RECORDS, "--artifact", ARTIFACT], capture_output=True, text=True)
    finally: os.unlink(p)
    ok = n > 0 and out.returncode == 4 and f"MISSED {fid} " in out.stdout
    if not ok: wbad += 1
    print(f"weakened {code} ({n} site(s)): {fid} {'escapes as intended' if ok else 'DOES NOT ESCAPE ' + out.stdout[-200:] + out.stderr[-200:]}")
print(f"weakening controls: {len(WEAK) - wbad}/{len(WEAK)}")
die(4 if wbad else 0, "RESULT: WEAKENING CONTROL FAILED" if wbad else "RESULT: PASS (semantic verifier, faults and weakening controls; this is not a K1a checker pass)")
```

## 17. Repair 1 (2026-12-21)

Repair of review F1–F5 and O1 ([review](../../reviews/K1b/K1b.7a.md)) at base `603acb30c48b1e65f1ec78dcd834c8fb5a8bded6`, claim `41a476a7970b5ec3a29beaeec4ae354ad3dab0d0`. Sections 1–16 are the original submission's and keep its record IDs; the `## Cross-part dependencies` table is the live ledger and carries the repaired IDs.

### 17.1 Findings reproduced

On an unchanged copy of submission `9159697`. The accepted checker reports nothing beyond the permitted end-of-coverage line for any of them, and the original verifier (§16) passes with exit 0.

| Finding | Source, original record | Rule | Found | Required | Counterexample |
|---|---|---|---|---|---|
| F1 | 15, R003 | PROTOCOL §§2, 4, 5.1 | the only record citing 15 is the definition; its note dismisses "requiring intensive monitoring" | a second record with modality `required`, cue "requiring" | a patient with the described high-risk disease has no monitoring requirement |
| F2 | 352, R077 | §§5.2, 6.4, 9 | listed disorders always `c6 or c7` | also the two together | hemophilia alone: `F T F F`; no reading in which the listed disorders decide and one alone does not suffice |
| F2 | 186, R038 | the same | `not (c4 or c5 or c6)` | also `not (c4 and c5 and c6)` | seizures, preeclampsia and epilepsy only: `T F T T`; the first `T` is the category reading, so no listed-together reading exists |
| F2 | 147, R029 | the same | the five manifestations always `or` | also the five together | new-onset persistent severe headache alone satisfies every listed reading |
| F2 | 275–277, R051 | the same | `c11 or c12` | also `c11 and c12` | SLE alone satisfies every listed reading |
| F3 | 365, 366, 371, R084–R086 | §§2, 4 | associations recorded as definitions | a concrete consumer, or no record | no line of the source uses any of these results |
| F3 | 131, 376, 377, R031, R088, R089 | the same | the same | the same test | as above (17.2, eligibility) |
| F4 | 15, 93, 280, 356 | EXECUTE §9.4 item 5 | Boolean cases: E15 0, E93 0, E280 0, E356 1 (judgment absent) | a positive and an isolating negative case for each | — |

F5 (EXECUTE §9.4 items 5–6): each mutation was applied to its own copy of the original records file and changed exactly one condition text.

| Mutation | Text before → after | Accepted checker | Original verifier |
|---|---|---|---|
| R026 c2 | `diastolic ≥90 mmHg …` → `≥91` | nothing new | exit 0 |
| R026 c7 | `urine dipstick 2+ or greater` → `3+` | nothing new | exit 0 |
| R029 c2 | `diastolic BP ≥110 mmHg` → `kPa` | nothing new | exit 0 |
| R035 c2 | `platelets 50,000-100,000/μL` → `60,000-` | nothing new | exit 0 |
| R026 c8 | `quantitative methods unavailable` → `available` | nothing new | exit 0 |
| R029 c13 | `unresponsive to medication` → `responsive` | nothing new | exit 0 |
| R029 c4 | `while at rest` → `while walking` | nothing new | exit 0 |
| control R079 c1 | `≥3` → `>3` | nothing new | exit 3, `NUMBER` |

**Underlying classes of error.** (1) An action inside a definition was judged by the sentence's main purpose, not clause by clause. (2) "Category or examples" was treated as the whole question about a parenthetical list, so the list's own connective was never asked about. (3) A cue-like word was taken as enough for a requirement. (4) Truth cases were chosen by interest, with no inventory of what must be covered. (5) Condition texts were checked only where a check had been thought of, with no accounting for the rest of the text.

### 17.2 Repair expectations

Written from source lines 1–382 before any repaired record exists. Immutable after its commit. The original expectations (top of this file, commit `0231b06`) are unchanged; where the two differ, the original was wrong and the reason is given here. Names are the neutral ones of E.3. New: `E15b` (15) and the condition `E300.cat`.

**Changed records.**

| Exp. | Lines | Expected |
|---|---|---|
| E15 | 15 | unchanged definition; its note no longer dismisses the action |
| E15b | 15 | **new.** Intensive monitoring, `required`, cue "requiring", in the group of 13–18. "requiring" follows two nouns ("findings" and "high-risk disease"), so one `qualifier-scope` ambiguity: the disease requires it (`hi`) ‖ the findings that indicate it require it (`(cl or lab) and hi`). `repeated-assessment` (monitoring continues over time). No frequency, duration, method or threshold, because the source gives none. No omission: the source does not leave a branch without an outcome. No `depends-on`: its conditions are the words of its own line |
| E123 | 123–149 | 24 readings: the last question becomes category ‖ any listed symptom ‖ the listed symptoms together |
| E183 | 183–186 | 6 readings: category ‖ any listed cause ‖ the listed causes together, each under the negation that "No" states |
| E248 | 248–277 | 6 readings: SLE/APS category ‖ either ‖ both together. "Any ONE" (248) joins the numbered factors only |
| E350 | 350–352 | 6 readings: category ‖ either ‖ both together |
| E300 | 300–303 | 3 readings (analogous case, not named by the review): any ‖ together ‖ the category "Prior adverse pregnancy outcome". Its form, a numbered category with an unconnected list beneath, is that of 275–277 |
| E131b, E171, E172, E173, E365, E366, E371, E376, E377 | 131, 171–173, 365, 366, 371, 376, 377 | **no record** (eligibility below) |

**Lists examined and left as they are.** 16 has both readings. 113 and 111 state "or". 132, 160: a label with a colon introduces the criterion's content; 132 has both list readings and 160 states "OR". 171: no longer a requirement. 209–210 has both readings. 215: "Any severe feature … (…)": "Any" itself governs the listed features, so the list is settled as "any one"; only whether features outside the list count is open. 79–83, 184–186 and 350–352 have both outer readings. 255–256, 301–303 ("Stillbirth or placental abruption"), 350, 353 state "or". 271 states "or" between its two criteria. 272 names examples of a category and adds no criterion. 64 names causes and adds no condition. 229–236 describe diagnoses and are not conditions. 251 emphasises. Slashes (63, 79, 98, 106, 109) keep both readings.

**Expected totals.** 85 records (93 + 1 − 9); 228 conditions (241 + 4 − 17); 14 groups (G07 and G14 have no members left); 80 relations (89 − 9 `depends-on` of the classes): depends-on 53, refines 20, exception-to 4, alternative-to 3; 27 ambiguities (17 structural, 10 not); no absent or unconditional reading; no omission. `repeated-assessment` 5. `multiple-indications` 17 definitive, 6 reading-dependent (E15b, E16, E79, E113, E183, E300). `conjunctions-alternatives` 39 and 4 (E15b, E16, E183, E300). `dependent-decisions` 24, `temporal-conditions` 41, others unchanged.

**Coverage.** 170–174 excluded, `background`. 360–382 becomes 360–363 analyzed, 364–366 `background`, 367–368 `terminology-reference`, 369–373 `background`, 374–375 analyzed, 376–377 `background`, 378 analyzed, 379–380 `terminology-reference`, 381–382 analyzed. 273 analyzed and 109 excluded lines.

**IDs.** R001–R003 keep their IDs. E15b takes the first unused ID, R094. Records must follow source order, so every later record gets a fresh ID: old Rn becomes R(n + 91). The nine removed records have no successor, and their places stay unused.

**Ledger.** The 29 rows keep their identity; anchors follow the crosswalk. Two new rows: XD-7a-30, line 50 (E50b) `depends-on` candidate for K1b.7c lines 570–573, the consumer of the sufficiency rule; XD-7a-31, line 15 (E15b) `refines` candidate for K1b.7b lines 406–410, which give monitoring intervals for preeclampsia with severe features.

**O1.** Findings 1, 4 and 6 of §10 are to be restated: shared printed limits are not proven overlap; 76 also requires the absence of end-organ signs; 317 says "consider".

#### Eligibility of every definitional record

A definition is kept only with a concrete use of its result: `direct` (a record of this part has a `depends-on` edge to it), `term` (it states the same term as the named record, which is used), `later` (ledger row, with the consuming lines) or `restriction` (it restricts an action itself). Columns: record, kind, link, using lines, how the result is used.

```text k1b7a-r1-eligible
E13|direct|E83b|83|the reclassified patient is one who has gestational hypertension
E14|direct|E17|17, 121, 181, 185, 199|eclampsia, severe preeclampsia and superimposed preeclampsia each require preeclampsia
E15|direct|E201|215|'any severe feature as defined above' decides superimposed preeclampsia
E16|term|E157|157, then 808 and 1069|first statement of the term HELLP syndrome that the later treatment and delivery rules name
E17|term|E181|181, then 807 and 1074|first statement of the term eclampsia that the later magnesium and delivery rules name
E18|direct|E223|223|the coding instruction applies to superimposed preeclampsia
E49|direct|E13|13, 14, 60, 76, 93, 113|each disorder definition requires hypertension
E50a|direct|E46a|46|severe-range BP decides whether the 4-hour repeat applies
E50b|later|30|570-573|the source directs treatment of confirmed severe-range BP; this rule says what measurement suffices to start it
E60|direct|E18|18, 199, 201, 260|the category chronic hypertension decides superimposed preeclampsia and the high-risk factor
E63|direct|E18|18, 199, 201, 260|the measurable form of the same category
E76|direct|E83b|83, then 560 and 992|reclassification, treatment and delivery rules name gestational hypertension
E79|direct|E83b|83|the reclassified patient met these criteria
E83b|term|E60|83, then 565|assigns the category chronic hypertension that the treatment rule names
E93|later|09|400, 490, 516|monitoring schedules apply to preeclampsia without severe features
E95|term|E93|95, then 400|the measurable form of the category at 93
E113|term|E121|113, then 406|assigns the category preeclampsia with severe features
E121|later|10|406, 495, 522|monitoring schedules apply to preeclampsia with severe features
E123|direct|E79|82, 93, 121, 215|each names severe features or severe disease as a criterion
E157|later|17|808|magnesium is mandatory for HELLP syndrome
E159|term|E157|159, then 808|the measurable form of the category at 157
E181|later|18|807|magnesium is mandatory for eclampsia
E183|term|E181|183, then 807|the measurable form of the category at 181
E199|direct|E223|223|the coding instruction applies to superimposed preeclampsia
E201|direct|E223|223|the coding instruction applies to superimposed preeclampsia
E248|direct|E344|344|'qualifying patients' are counseled
E280|direct|E344|344|'qualifying patients' are counseled
E282|direct|E280|280, 356|counted in the number of moderate-risk factors
E286|direct|E280|280, 356|counted in the number of moderate-risk factors
E291|direct|E280|280, 356|counted in the number of moderate-risk factors
E296|direct|E280|280, 356|counted in the number of moderate-risk factors
E300|direct|E280|280, 356|counted in the number of moderate-risk factors
E306|direct|E280|280, 356|counted in the number of moderate-risk factors
E310|direct|E280|280, 356|counted in the number of moderate-risk factors
E314|direct|E317|317|the factor whose single presence allows aspirin to be considered
E358a|restriction|-|332, 345|says that another drug does not satisfy the aspirin instruction: a restriction on that action, not a finding that needs a consumer
```

Not eligible. Columns: line, statement, why.

```text k1b7a-r1-rejected
131|progressive decline … concerning|a comment on the criterion. 500-504 direct delivery on their own statements of falling platelets and use no "concerning" result
171-173|Tennessee classes 1-3|no line of the source uses a class to decide or act: 382 lines read here, and a search of 383-1678 finds neither "Tennessee" nor "Class 1/2/3"
365|low PAPP-A|association with risk. 381 decides about the screening as a whole and uses no PAPP-A result
366|low PlGF|prediction. As 365
371|Doppler finding|"suggests" a mechanism. 381 decides about the examination and uses no finding; later Doppler rules (520, 527, 546) concern the umbilical artery
376|ratio <38|prediction (NPV). 375 and 378 state who the test is used for; neither reads the value 38
377|ratio ≥38|risk statement. As 376
```

#### Directive and cue words, all 382 lines

Every occurrence of a §4 cue word, a synonym used here or an imperative verb. `=E…` names the record that carries it; other text says why it directs nothing.

```text k1b7a-r1-cues
8|appropriate can|outcome sentence: what happens without management
10|initiated treatment recommendations provide|narrates the interventions that improved outcomes and what the document integrates
15|indicating|=E15
15|requiring monitoring|=E15b
35|proper|lead-in of the technique list, inherited by 43-47
37|requirements|label that carries the cue of 38-40
38|appropriately|=E38
39|validated|=E39
45|no use|=E45
46|can confirmed|=E46b
47|use|=E47
49|definition|=E49
50|sufficient treatment initiation|=E50b
52|documentation|title of a code list
60|definition|=E60
63|documented|=E63
64|may|either cause belongs to the category: a possibility that adds no condition
65|not monitoring|=E63
76|definition|=E76
81|no|=E79
82|no|=E79
93|definition|=E93
95|required|=E95
103|only|=E95
106|no|=E95
107|no|=E95
108|no|=E95
109|no|=E95
110|no|=E95
111|no|=E95
113|constitutes|=E113
121|definition indicating|=E121
123|constitutes|=E123
127|can confirmed treatment|=E127
141|used|remark on how often the criterion is used; the criterion stays in E123
157|definition|=E157
159|required|=E159
166|can|timing frequencies
181|definition cannot|=E181
185|may|the preeclampsia need not have been diagnosed earlier: adds no condition
186|no|=E183
189|can|timing frequency
199|definition|=E199
210|need|=E201
215|defined|=E201
223|code|=E223
225|considerations|section title
227|consider|lead-in inherited by 229-236
232|may|describes the alternative diagnosis
233|may|describes the alternative diagnosis
236|may|describes the alternative diagnosis
244|should|=E244
244|identify initiated|goal of the assessment; the aspirin instruction is at 333
246|recommendations|title of the factor lists
248|qualifies|=E248
266|not|=E248
280|required|=E280
304|may|explains the factor
308|may|explains the factor
317|consider|=E317
329|no|trial safety result
333|initiate|=E333a
333|avoid|rationale of the start time
333|optimally|=E333b
334|discontinue stopped|=E334b
334|continue|=E334a
335|standard acceptable|=E335a
336|counseling take|=E336
336|may|possible effect of bedtime dosing, kept in the statement
338|code|code line
339|counseling code|code line
342|complete|=E342
343|document|=E343
344|counsel qualifying|=E344
345|prescribe|=E345a
345|recommend|=E345b
346|document initiation|=E346
347|verify|=E347
349|contraindications|label that carries the cue of 350-352
353|contraindication|=E353
356|consideration|=E356
357|should documented|=E357
358|not|=E358a
358|contraindicated|=E358b
362|not recommended use|=E362
372|may|possibility, not a permission; names no patient-level condition
378|used not|=E378
381|not recommended determining initiation|=E381a
381|standard|=E381c
```

#### Expressions and readings

Columns: record, template, then one column per open question (`phrase=text / …`). Readings are the product of the questions, in order. In E123 a second-question value starting with `+` is conjoined with the first.

```text k1b7a-r1-expressions
E13|ht and w20 and not (pu or eed)
E14|{0}|whole description=ht and (pu or eed) and w20 / end-organ dysfunction only=ht and (pu or (eed and w20))
E15|(cl or lab) and hi
E15b|{0}|the disease=hi / the findings=(cl or lab) and hi
E16|h {0} e {0} p|together=and / any listed=or
E17|s and pe
E18|f and ch
E45|not (caf or tob)
E46a|not sr
E46b|sr
E49|{0}|both values=(S or D) and two / diastolic value only=S or (D and two)
E50a|S or D
E50b|sr and one
E60|{0}|both onsets=(bp or b20) and per / onset before 20 weeks only=bp or (b20 and per)
E63|(S {0} D) and (bp or b20) and not (wc and hm)|'/' read as 'or'=or / '/' read as 'and'=and
E76|ht and w20 and not (pu or eed) and res
E79|((S {1} D) and two) {0} w20 {0} (not r or not u) {0} not sev {0} res|all items together=and / any listed item=or|'/' as 'or'=or / '/' as 'and'=and
E83b|gh and per
E93|ht and w20 and pu and not sev
E95|(S {0} D) and two and w20 and (r or u or (dip and nq)) and not (S2 {1} D2) and not plt and not ren and not (ast {2} alt) and not ed and not (ha or vis or ruq)|line 98 '/' as 'or'=or / line 98 '/' as 'and'=and|line 106 '/' as 'or'=or / line 106 '/' as 'and'=and|line 109 '/' as 'or'=or / line 109 '/' as 'and'=and
E113|{0}|category=ht and eed and not pu / the listed items as the criteria=ht and (plt or ren or liv or ed or neu) and not pu
E121|pe and (sev or mat)
E123|{0}{1} or plt or (ldh {2} sch {2} bil) or trans or (pain and unr) or (hem or rup) or (cr or dbl) or olig or ed or (new and per and {3}) or str or pres|both values=((S or D) and two and rest) / diastolic value only=(S or (D and two and rest))|criterion of its own= or (pers and tx) / qualifier of the line 126 criterion=+(pers and tx)|any listed finding=or / the listed findings together=and|the symptom category=(cer or vis) / any listed symptom=(ha or sco or cb or ams or clo) / the listed symptoms together=(ha and sco and cb and ams and clo)
E127|sbp
E157|h and e and p
E159|(ldh or sch or bil) and (ast or alt) and plt
E181|{0}|seizures and coma=new and (sz or coma) and pe and not oth / seizures only=((new and sz) or coma) and pe and not oth
E183|sz {0} pe {0} {1}|all items together=and / any listed item=or|the category=not oth / any listed cause=not (epi or met or ic) / the listed causes together=not (epi and met and ic)
E199|pe and ch
E201|ch and ((r and w20 and not base) or ((sud and wc) {0} esc) or {1})|either item=or / both items=and|any severe feature=any / the listed severe features=(plt or liv or ren or ed or neu)
E223|sip
E229|ev and j
E230|ev and j
E231|ev and j
E232|ev and j
E233|ev and j
E234|ev and j
E235|ev and j
E236|ev and j
E244|pt
E248|hpe or mult or (chp or ch20) or (dm and not gdm) or {0} or {1}|chronic kidney disease as the category=ckd / chronic kidney disease by its two criteria=(cr or ren)|autoimmune disease as the category=ai / either named disease=(sle or aps) / both named diseases together=(sle and aps)
E280|n
E282|np
E286|pre or ft
E291|fh
E296|age
E300|{0}|any listed outcome=lbw or sga or (sb or ab) / the listed outcomes together=lbw and sga and (sb or ab) / the category=cat
E306|ipi
E310|ivf
E314|blk or ses
E317|(blk or ses) and j
E334b|lab or cs
E344|q
E350|(al or hs) {0} (pud and bl) {0} {1}|any listed item=or / the listed items together=and|the category=bd / either listed bleeding disorder=(hemo or tcp) / both listed bleeding disorders together=(hemo and tcp)
E353|{0}|heparin and warfarin=th and (hep or war) / heparin only=(th and hep) or war
E356|n and j
E357|dec
E358b|w20
E362|rou
E375|sy and wk
E378|hos
E381a|not rs and asa
E381b|not rs and asa
```

#### Truth cases

Columns: record, findings present, expected value, then single-finding changes (`-x` removed, `+x` added) each with its own expected value. A value is one letter for every reading, one letter per reading, or `A:…` for the open questions named (A first). Each value was written from the source reading, not computed.

```text k1b7a-r1-truth
E13|ht w20|T|-ht:F -w20:F +pu:F +eed:F
E14|ht pu w20|T|-ht:F -pu:F -w20:FT
E14|ht eed w20|T|-eed:F -w20:F
E15|cl hi|T|-cl:F -hi:F
E15|lab hi|T|-lab:F
E15b||F|+hi:TF +cl:F +lab:F
E15b|cl hi|T|-cl:TF -hi:F
E15b|lab hi|T|-lab:TF
E16|h e p|T|-h:FT -e:FT -p:FT
E16||F|+h:FT +e:FT +p:FT
E17|s pe|T|-s:F -pe:F
E18|f ch|T|-f:F -ch:F
E45||T|+caf:F +tob:F
E46a||T|+sr:F
E46b|sr|T|-sr:F
E49|S two|T|-S:F -two:FT
E49|D two|T|-D:F -two:F
E50a||F|+S:T +D:T
E50a|S D|T|
E50b|sr one|T|-sr:F -one:F
E60|bp per|T|-bp:F -per:FT
E60|b20 per|T|-b20:F -per:F
E63|S D bp|T|-S:TF -D:TF -bp:F
E63|S bp|TF|-S:F
E63|D bp|TF|-D:F
E63|S D b20|T|-b20:F
E63|S D bp wc|T|+hm:F
E63|S D bp hm|T|+wc:F
E76|ht w20 res|T|-ht:F -w20:F -res:F +pu:F +eed:F
E79|S D two w20 res|T|-S:TFTT -D:TFTT -two:FFTT -w20:FFTT -res:FFTT +sev:FFTT
E79|S two w20 res|TFTT|-S:FFTT
E79|D two w20 res|TFTT|-D:FFTT
E79|S D two w20 res r|T|+u:FFTT
E79|S D two w20 res u|T|+r:FFTT
E79|r u sev|F|+w20:FFTT +res:FFTT -sev:FFTT -r:FFTT -u:FFTT
E79|r u sev S two|FFTF|-S:F -two:F
E79|r u sev D two|FFTF|-D:F
E79|r u sev S D two|FFTT|-S:FFTF -D:FFTF -two:F
E83b|gh per|T|-gh:F -per:F
E93|ht w20 pu|T|-ht:F -w20:F -pu:F +sev:F
E95|S D two w20 r|T|-S:A:TF -D:A:TF -two:F -w20:F -r:F +S2:B:FT +D2:B:FT +plt:F +ren:F +ast:C:FT +alt:C:FT +ed:F +ha:F +vis:F +ruq:F
E95|S two w20 r|A:TF|-S:F
E95|D two w20 r|A:TF|-D:F
E95|S D two w20 u|T|-u:F
E95|S D two w20 dip nq|T|-dip:F -nq:F
E95|S D two w20 r D2|B:FT|+S2:F
E95|S D two w20 r S2|B:FT|+D2:F
E95|S D two w20 r ast|C:FT|+alt:F
E95|S D two w20 r alt|C:FT|+ast:F
E113|ht eed|TF|-ht:F -eed:F +plt:T +ren:T +liv:T +ed:T +neu:T
E113|ht eed plt|T|+pu:F
E113|ht plt|FT|-ht:F -plt:F +pu:F
E121|pe sev|T|-pe:F -sev:F
E121|pe mat|T|-mat:F
E123||F|+S:AB:FFTF +plt:T +trans:T +hem:T +rup:T +cr:T +dbl:T +olig:T +ed:T +str:T +pres:T +ldh:C:TF +sch:C:TF +bil:C:TF
E123|S two rest|AB:TFTF|-S:F -two:AB:FFTF -rest:AB:FFTF
E123|D two rest|AB:TFTF|-D:F -two:F -rest:F
E123|S two rest pers tx|T|-S:B:TF -two:AB:TFTT -rest:AB:TFTT -pers:B:TF -tx:B:TF
E123|D two rest pers tx|T|-D:B:TF -two:B:TF -rest:B:TF
E123|pers tx|B:TF|-pers:F -tx:F
E123|ldh sch bil|T|-ldh:C:TF -sch:C:TF -bil:C:TF
E123|pain unr|T|-pain:F -unr:F
E123|new per cer|D:TFF|-new:F -per:F -cer:F
E123|new per vis|D:TFF|-vis:F
E123|new per ha|D:FTF|-new:F -per:F -ha:F
E123|new per|F|+sco:D:FTF +cb:D:FTF +ams:D:FTF +clo:D:FTF
E123|new per ha sco cb ams clo|D:FTT|-new:F -per:F -ha:D:FTF -sco:D:FTF -cb:D:FTF -ams:D:FTF -clo:D:FTF
E127|sbp|T|-sbp:F
E157|h e p|T|-h:F -e:F -p:F
E159|ldh ast plt|T|-ldh:F -ast:F -plt:F
E159|sch alt plt|T|-sch:F -alt:F
E159|bil ast plt|T|-bil:F
E159|ldh sch bil ast alt|F|
E181|new sz pe|T|-new:F -sz:F -pe:F +oth:F
E181|new coma pe|T|-coma:F -new:FT
E183|sz pe|T|-sz:A:FT -pe:A:FT +oth:FTTTTT +epi:TFTTTT +met:TFTTTT +ic:TFTTTT
E183|sz pe epi met ic|TFFTTT|-epi:TFTTTT -met:TFTTTT -ic:TFTTTT
E183|oth epi met ic|F|+sz:A:FT +pe:A:FT -oth:FFFTFF -epi:FFFFFT -met:FFFFFT -ic:FFFFFT
E183|oth epi|FFFFFT|-epi:FFFFTT
E183|oth met|FFFFFT|-met:FFFFTT
E183|oth ic|FFFFFT|-ic:FFFFTT
E199|pe ch|T|-pe:F -ch:F
E201|ch r w20|T|-ch:F -r:F -w20:F +base:F
E201|ch sud wc|A:TF|-sud:F -wc:F +esc:T
E201|ch sud wc esc|T|-ch:F -sud:A:TF -wc:A:TF
E201|ch esc|A:TF|-esc:F
E201|ch|F|+any:B:TF +plt:B:FT +liv:B:FT +ren:B:FT +ed:B:FT +neu:B:FT
E223|sip|T|-sip:F
E229|ev j|T|-ev:F -j:F
E230|ev j|T|-ev:F -j:F
E231|ev j|T|-ev:F -j:F
E232|ev j|T|-ev:F -j:F
E233|ev j|T|-ev:F -j:F
E234|ev j|T|-ev:F -j:F
E235|ev j|T|-ev:F -j:F
E236|ev j|T|-ev:F -j:F
E244|pt|T|-pt:F
E248||F|+hpe:T +mult:T +chp:T +ch20:T +dm:T +gdm:F +ckd:A:TF +cr:A:FT +ren:A:FT +ai:B:TFF +sle:B:FTF +aps:B:FTF
E248|dm|T|+gdm:F
E248|sle aps|B:FTT|-sle:B:FTF -aps:B:FTF
E280|n|T|-n:F
E282|np|T|-np:F
E286||F|+pre:T +ft:T
E291|fh|T|-fh:F
E296|age|T|-age:F
E300||F|+lbw:TFF +sga:TFF +sb:TFF +ab:TFF +cat:FFT
E300|lbw sga sb|TTF|-lbw:TFF -sga:TFF -sb:TFF
E300|lbw sga ab|TTF|-ab:TFF
E306|ipi|T|-ipi:F
E310|ivf|T|-ivf:F
E314||F|+blk:T +ses:T
E317|blk j|T|-blk:F -j:F
E317|ses j|T|-ses:F
E334b||F|+lab:T +cs:T
E344|q|T|-q:F
E350||F|+al:A:TF +hs:A:TF +bd:TFFFFF +hemo:FTFFFF +tcp:FTFFFF
E350|pud bl|A:TF|-pud:F -bl:F
E350|hemo tcp|FTTFFF|-hemo:FTFFFF -tcp:FTFFFF
E350|al pud bl bd|TTTTFF|-al:TTTFFF -pud:TTTFFF -bl:TTTFFF -bd:TTTFFF
E350|hs pud bl bd|TTTTFF|-hs:TTTFFF
E350|al pud bl hemo|TTTFTF|-hemo:TTTFFF
E350|al pud bl tcp|TTTFTF|-tcp:TTTFFF
E350|al pud bl hemo tcp|TTTFTT|-al:TTTFFF -pud:TTTFFF -bl:TTTFFF -hemo:TTTFTF -tcp:TTTFTF
E350|hs pud bl hemo tcp|TTTFTT|-hs:TTTFFF
E353|th hep|T|-th:F -hep:F
E353|th war|T|-th:FT -war:F
E356|n j|T|-n:F -j:F
E357|dec|T|-dec:F
E358b|w20|T|-w20:F
E362|rou|T|-rou:F
E375|sy wk|T|-sy:F -wk:F
E378|hos|T|-hos:F
E381a|asa|T|-asa:F +rs:F
E381b|asa|T|-asa:F +rs:F
```

#### Condition inventory

Columns: condition, role (I indication, P prerequisite, X exclusion, E earlier-action, J judgment), expected sign in the logic, line, flags (t temporal, c current episode, b before it, p point of care, i interpretation), words the citation must contain, meaning. The meaning is every part of the condition: `c` concept, `q` quantity with comparator and unit, `a` the absent state as the source prints it, `t` time, anchor or repetition, `m` material qualifier, `j` judgment, `i` words supplied by reading, `g` a pointer to the source's own words. `x~y` gives the source form `y` where it differs from `x`, with `line:` in front when it stands on another line. A dimension not listed for a condition is expected to be absent from it.

```text k1b7a-r1-conditions
E13.ht|I|+|13|-|New-onset hypertension|m new-onset ; c hypertension
E13.w20|I|+|13|tc|after 20 weeks|t after 20 weeks
E13.pu|X|-|13|-|proteinuria|c proteinuria
E13.eed|X|-|13|-|end-organ dysfunction|c end-organ dysfunction
E14.ht|I|+|14|-|Hypertension|c hypertension
E14.pu|I|+|14|-|proteinuria|c proteinuria
E14.eed|I|+|14|-|end-organ dysfunction|c end-organ dysfunction
E14.w20|I|+|14|tc|after 20 weeks|t after 20 weeks
E15.cl|I|+|15|-|clinical|m specific ; c clinical ; c findings
E15.lab|I|+|15|-|laboratory findings|m specific ; c laboratory findings
E15.hi|I|+|15|-|high-risk disease|c the findings indicate~findings indicating ; m high-risk ; c disease
E15b.cl|I|+|15|-|clinical|m specific ; c clinical ; c findings
E15b.lab|I|+|15|-|laboratory findings|m specific ; c laboratory findings
E15b.hi|I|+|15|-|high-risk disease|m high-risk ; c disease
E16.h|I|+|16|-|Hemolysis|c hemolysis
E16.e|I|+|16|-|Elevated Liver enzymes|m elevated ; c liver enzymes
E16.p|I|+|16|-|Low Platelets|m low ; c platelets
E17.s|I|+|17|-|New-onset seizures|m new-onset ; c seizures
E17.pe|I|+|17|-|setting of preeclampsia|c preeclampsia
E18.f|I|+|18|-|New preeclampsia features developing|m new ; c preeclampsia features ; m developing
E18.ch|I|+|18|-|chronic hypertension|c chronic hypertension
E45.caf|P|-|45|ti|No caffeine|c caffeine ; c use ; t within 30 minutes~for 30 minutes prior ; i before the measurement
E45.tob|P|-|45|ti|tobacco use for 30 minutes prior|c tobacco ; c use ; t within 30 minutes~for 30 minutes prior ; i before the measurement
E46a.sr|X|-|46|-|severe-range BP|m severe-range ; c BP
E46b.sr|I|+|46|-|severe-range BP|m severe-range ; c BP
E49.S|I|+|49|-|Systolic BP ≥140 mmHg|c systolic BP ; q ≥140 mmHg
E49.D|I|+|49|-|diastolic BP ≥90 mmHg|c diastolic BP ; q ≥90 mmHg
E49.two|I|+|49|-|on two occasions|t on two occasions
E50a.S|I|+|50|-|Systolic ≥160 mmHg|c systolic ; q ≥160 mmHg
E50a.D|I|+|50|-|diastolic ≥110 mmHg|c diastolic ; q ≥110 mmHg
E50b.sr|I|+|50|-|Severe-range BP|m severe-range ; c BP
E50b.one|I|+|50|-|single measurement|m a single~single ; c measurement
E60.bp|I|+|60|tb|diagnosed before pregnancy|c hypertension diagnosed ; t before pregnancy
E60.b20|I|+|60|tc|before 20 weeks' gestation|c hypertension diagnosed ; t before 20 weeks' gestation
E60.per|I|+|60|t|persisting >12 weeks postpartum|m persisting ; t >12 weeks postpartum
E63.S|I|+|63|-|≥140|c systolic~BP ; q ≥140 mmHg~≥140/90 mmHg ; g (of '≥140/90 mmHg')
E63.D|I|+|63|-|/90 mmHg|c diastolic~BP ; q ≥90 mmHg~≥140/90 mmHg ; g (of '≥140/90 mmHg')
E63.bp|I|+|63|tb|before pregnancy|c documented ; t before pregnancy
E63.b20|I|+|63|tc|<20 weeks|c documented ; t <20 weeks
E63.wc|X|-|65|-|elevated in clinic|c BP~hypertension ; m elevated in clinic ; g ('white coat hypertension', first part)
E63.hm|X|-|65|-|normal on home monitoring|c BP~hypertension ; m normal on home monitoring ; g ('white coat hypertension', second part)
E76.ht|I|+|76|-|New-onset hypertension|m new-onset ; c hypertension
E76.w20|I|+|76|tc|after 20 weeks' gestation|t after 20 weeks' gestation
E76.pu|X|-|76|-|proteinuria|c proteinuria
E76.eed|X|-|76|-|signs of end-organ dysfunction|m signs of ; c end-organ dysfunction
E76.res|I|+|76|t|normalization of BP by 12 weeks postpartum|m normalization of ; c BP ; t by 12 weeks postpartum
E79.S|I|+|79|-|≥140|c systolic~BP ; q ≥140 mmHg~≥140/90 mmHg ; g (of '≥140/90 mmHg')
E79.D|I|+|79|-|/90 mmHg|c diastolic~BP ; q ≥90 mmHg~≥140/90 mmHg ; g (of '≥140/90 mmHg')
E79.two|I|+|79|t|on two occasions ≥4 hours apart|t on two occasions ; t ≥4 hours apart
E79.w20|I|+|80|tc|after 20 weeks' gestation|c onset ; t after 20 weeks' gestation
E79.r|X|-|81|-|ratio <0.3|c proteinuria ; c by urine protein/creatinine ratio~urine protein/creatinine ratio ; a (its absence is stated as ratio <0.3)~no proteinuria (urine protein/creatinine ratio <0.3
E79.u|X|-|81|-|<300 mg in 24-hour collection|c proteinuria ; t by 24-hour collection~24-hour collection ; a (its absence is stated as <300 mg)~<300 mg
E79.sev|X|-|82|-|features of severe disease|c features of ; m severe ; c disease
E79.res|I|+|83|t|Resolution by 12 weeks postpartum|m resolution ; t by 12 weeks postpartum
E83b.gh|I|+|75|i|GESTATIONAL HYPERTENSION|c gestational hypertension
E83b.per|I|+|83|ti|persistent beyond 12 weeks|m persistent ; t beyond 12 weeks ; i postpartum
E93.ht|I|+|93|-|New-onset hypertension|m new-onset ; c hypertension
E93.w20|I|+|93|tc|after 20 weeks|t after 20 weeks
E93.pu|I|+|93|-|proteinuria|c proteinuria
E93.sev|X|-|93|-|criteria for severe disease|c criteria for ; m severe ; c disease
E95.S|I|+|98|-|≥140|c systolic~BP ; q ≥140 mmHg~≥140/90 mmHg ; g (of '≥140/90 mmHg')
E95.D|I|+|98|-|/90 mmHg|c diastolic~BP ; q ≥90 mmHg~≥140/90 mmHg ; g (of '≥140/90 mmHg')
E95.two|I|+|98|t|on two occasions at least 4 hours apart|t on two occasions ; t at least 4 hours apart
E95.w20|I|+|98|tc|after 20 weeks' gestation|t after 20 weeks' gestation
E95.r|I|+|101|-|ratio ≥0.3|c urine protein/creatinine ratio ; q ≥0.3
E95.u|I|+|102|-|24-hour urine protein ≥300 mg|t 24-hour ; c urine protein ; q ≥300 mg
E95.dip|I|+|103|-|dipstick 2+ or greater|c urine dipstick ; q 2+ or greater
E95.nq|P|+|103|-|quantitative methods unavailable|c quantitative methods ; m unavailable
E95.S2|X|-|106|-|≥160|c systolic~BP ; q ≥160 mmHg~≥160/110 mmHg ; g (of '≥160/110 mmHg')
E95.D2|X|-|106|-|/110 mmHg|c diastolic~BP ; q ≥110 mmHg~≥160/110 mmHg ; g (of '≥160/110 mmHg')
E95.plt|X|-|107|-|platelets ≥100,000/μL|c thrombocytopenia ; a (its absence is stated as platelets ≥100,000/μL)~no thrombocytopenia (platelets ≥100,000/μL)
E95.ren|X|-|108|-|creatinine <1.1 mg/dL|c renal insufficiency ; a (its absence is stated as creatinine <1.1 mg/dL)~no renal insufficiency (creatinine <1.1 mg/dL)
E95.ast|X|-|109|-|AST|m elevated ; c AST ; a (its absence is stated as <2× upper limit normal)~<2× upper limit normal
E95.alt|X|-|109|-|ALT <2× upper limit normal|m elevated ; c ALT ; a (its absence is stated as <2× upper limit normal)~<2× upper limit normal
E95.ed|X|-|110|-|pulmonary edema|c pulmonary edema
E95.ha|X|-|111|-|severe headache|m severe ; c headache
E95.vis|X|-|111|-|visual disturbances|c visual disturbances
E95.ruq|X|-|111|-|RUQ pain|c RUQ pain
E113.ht|I|+|113|-|hypertension is present|c hypertension
E113.eed|I|+|113|-|end-organ dysfunction|c end-organ dysfunction
E113.plt|I|+|113|-|thrombocytopenia|c thrombocytopenia
E113.ren|I|+|113|-|renal insufficiency|c renal insufficiency
E113.liv|I|+|113|-|elevated liver enzymes|m elevated ; c liver enzymes
E113.ed|I|+|113|-|pulmonary edema|c pulmonary edema
E113.neu|I|+|113|-|neurologic symptoms|c neurologic symptoms
E113.pu|X|-|113|-|WITHOUT proteinuria|c proteinuria
E121.pe|I|+|121|-|Preeclampsia|c preeclampsia
E121.sev|I|+|121|-|criterion indicating severe disease|m a criterion~any single criterion ; c indicating ; m severe ; c disease
E121.mat|I|+|121|-|significant maternal risk|m a criterion~any single criterion ; c indicating ; m significant ; c maternal risk
E123.S|I|+|126|-|Systolic BP ≥160 mmHg|c systolic BP ; q ≥160 mmHg
E123.D|I|+|126|-|diastolic BP ≥110 mmHg|c diastolic BP ; q ≥110 mmHg
E123.two|I|+|126|t|on two occasions at least 15 minutes apart|t on two occasions ; t at least 15 minutes apart
E123.rest|I|+|126|-|while at rest|m while at rest
E123.pers|I|+|128|t|Persistent|m persistent ; g (severe blood pressure)
E123.tx|E|+|128|-|antihypertensive therapy|c antihypertensive therapy ; m given~despite
E123.plt|I|+|131|-|Platelets <100,000/μL|c platelets ; q <100,000/μL
E123.ldh|I|+|132|-|elevated LDH|m elevated ; c LDH
E123.sch|I|+|132|-|schistocytes on blood smear|c schistocytes on blood smear
E123.bil|I|+|132|-|elevated indirect bilirubin|m elevated ; m indirect ; c bilirubin
E123.trans|I|+|135|-|transaminases >2× upper limit of normal|c serum transaminases ; q >2× upper limit of normal
E123.pain|I|+|136|t|Severe persistent right upper quadrant or epigastric pain|m severe ; m persistent ; c right upper quadrant or epigastric pain
E123.unr|I|+|136|-|unresponsive to medication|m unresponsive to medication
E123.hem|I|+|137|-|Subcapsular liver hematoma|m subcapsular ; c liver hematoma
E123.rup|I|+|137|-|rupture|m subcapsular ; c liver ; c rupture
E123.cr|I|+|140|-|creatinine >1.1 mg/dL|c serum creatinine ; q >1.1 mg/dL
E123.dbl|I|+|140|-|doubling of baseline serum creatinine|q doubling of baseline ; c serum creatinine
E123.olig|I|+|141|-|Oliguria <500 mL in 24 hours|c oliguria ; q <500 mL ; t in 24 hours
E123.ed|I|+|144|-|Pulmonary edema|c pulmonary edema
E123.new|I|+|147|-|New-onset|m new-onset
E123.per|I|+|147|t|persistent|m persistent
E123.cer|I|+|147|-|cerebral|c cerebral ; c symptoms
E123.vis|I|+|147|-|visual symptoms|c visual symptoms
E123.ha|I|+|147|-|severe headache|m severe ; c headache
E123.sco|I|+|147|-|visual scotomata|c visual scotomata
E123.cb|I|+|147|-|cortical blindness|c cortical blindness
E123.ams|I|+|147|-|altered mental status|m altered ; c mental status
E123.clo|I|+|147|-|hyperreflexia with clonus|c hyperreflexia ; m with clonus
E123.str|I|+|148|-|Stroke|c stroke
E123.pres|I|+|149|-|(PRES)|c posterior reversible encephalopathy syndrome (PRES)
E127.sbp|I|+|125|-|Severe Blood Pressure|m severe ; c blood pressure
E157.h|I|+|157|-|Hemolysis|c hemolysis
E157.e|I|+|157|-|Elevated Liver enzymes|m elevated ; c liver enzymes
E157.p|I|+|157|-|Low Platelets|m low ; c platelets
E159.ldh|I|+|160|-|LDH ≥600 IU/L|c LDH ; q ≥600 IU/L
E159.sch|I|+|160|-|schistocytes on peripheral smear|c schistocytes on peripheral smear
E159.bil|I|+|160|-|indirect bilirubin >1.2 mg/dL|m indirect ; c bilirubin ; q >1.2 mg/dL
E159.ast|I|+|161|-|AST|c AST ; q >2× upper limit of normal
E159.alt|I|+|161|-|ALT >2× upper limit of normal|c ALT ; q >2× upper limit of normal
E159.plt|I|+|162|-|Platelet count <100,000/μL|c platelet count ; q <100,000/μL
E181.new|I|+|181|-|New-onset|m new-onset
E181.sz|I|+|181|-|grand mal seizures|c grand mal seizures
E181.coma|I|+|181|-|coma|c coma
E181.pe|I|+|181|-|preeclampsia|c preeclampsia
E181.oth|X|-|181|-|cannot be attributed to other causes|m attributable to~cannot be attributed to ; m other ; c causes
E183.sz|I|+|184|-|Generalized tonic-clonic seizures|m generalized ; c tonic-clonic seizures
E183.pe|I|+|185|-|setting of preeclampsia|c preeclampsia
E183.oth|X|-|186|-|No other identifiable cause|m another~no other ; m identifiable ; c cause
E183.epi|X|-|186|-|epilepsy|c epilepsy
E183.met|X|-|186|-|metabolic disorder|c metabolic disorder
E183.ic|X|-|186|-|intracranial pathology|c intracranial pathology
E199.pe|I|+|199|-|Development of preeclampsia|m development of ; c preeclampsia
E199.ch|I|+|199|-|chronic hypertension|m pre-existing ; c chronic hypertension
E201.ch|I|+|201|-|chronic hypertension|c chronic hypertension
E201.r|I|+|204|-|ratio ≥0.3|c protein/creatinine ratio ; q ≥0.3
E201.w20|I|+|203|tc|after 20 weeks|t after 20 weeks
E201.base|X|-|204|tc|none was present before 20 weeks|c proteinuria~protein ; m present~none was present ; t before 20 weeks
E201.sud|I|+|209|t|Sudden increase in BP|m sudden ; m increase in ; c BP
E201.wc|I|+|209|t|previously well-controlled|c BP ; t previously ; m well-controlled
E201.esc|I|+|210|-|escalating antihypertensive therapy|m need for ; m escalating ; c antihypertensive therapy
E201.any|I|+|215|-|Any severe feature as defined above|m any severe ; c feature as defined above
E201.plt|I|+|215|-|thrombocytopenia|c thrombocytopenia
E201.liv|I|+|215|-|elevated liver enzymes|m elevated ; c liver enzymes
E201.ren|I|+|215|-|renal insufficiency|c renal insufficiency
E201.ed|I|+|215|-|pulmonary edema|c pulmonary edema
E201.neu|I|+|215|-|neurologic symptoms|c neurologic symptoms
E223.sip|I|+|198|-|SUPERIMPOSED PREECLAMPSIA|c superimposed preeclampsia
E229.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E229.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E230.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E230.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E231.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E231.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E232.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E232.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E233.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E233.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E234.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E234.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E235.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E235.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E236.ev|I|+|227|tp|evaluating suspected HDP|c evaluating ; m suspected ; c HDP
E236.j|J|+|227|-|consider|j clinician judgment ('consider')~consider
E244.pt|I|+|244|-|pregnant patients|c pregnant patient
E248.hpe|I|+|250|-|History of preeclampsia|m history of ; c preeclampsia
E248.mult|I|+|255|-|Multifetal gestation|c multifetal gestation ; m (twins, triplets, or higher-order multiples)~256:twins, triplets, or higher-order multiples
E248.chp|I|+|260|t|Pre-existing|c chronic hypertension ; g , ; t pre-existing~261:pre-existing
E248.ch20|I|+|261|tc|diagnosed <20 weeks|c chronic hypertension~260:chronic hypertension ; g , ; c diagnosed ; t <20 weeks
E248.dm|I|+|265|b|Pregestational diabetes mellitus (Type 1 or Type 2)|t pregestational ; c diabetes mellitus ; m (type 1 or type 2)
E248.gdm|X|-|266|c|gestational diabetes diagnosed in current pregnancy|c gestational diabetes ; c diagnosed ; t in current pregnancy
E248.ckd|I|+|270|-|Chronic kidney disease|c chronic kidney disease
E248.cr|I|+|271|-|creatinine >1.1 mg/dL|m baseline ; c creatinine ; q >1.1 mg/dL
E248.ren|I|+|271|-|known renal disease|m known ; c renal disease
E248.ai|I|+|275|-|Autoimmune disease|c autoimmune disease
E248.sle|I|+|276|-|(SLE)|c systemic lupus erythematosus (SLE)
E248.aps|I|+|277|-|(APS)|c antiphospholipid syndrome (APS)
E280.n|P|+|280|-|≥2|q ≥2 ; c moderate-risk factors ; g (of the numbered factors 1-8 at lines 282-316)
E282.np|I|+|282|-|Nulliparity - First pregnancy|c nulliparity ; m (first pregnancy)~283:first pregnancy
E286.pre|I|+|287|tb|Pre-pregnancy|c BMI ; q ≥30 kg/m² ; t pre-pregnancy
E286.ft|I|+|287|tc|first-trimester BMI ≥30 kg/m²|c BMI ; q ≥30 kg/m² ; t in the first trimester~first-trimester
E291.fh|I|+|292|-|Mother or sister|m mother or sister ; c with history of preeclampsia
E296.age|I|+|297|t|≥35 years at delivery|c maternal age~296:maternal age ; q ≥35 years ; t at delivery
E300.lbw|I|+|301|b|Low birth weight infant (<5th percentile)|m low ; c birth weight infant ; q (<5th percentile)
E300.sga|I|+|302|b|(SGA) infant|m small-for-gestational-age (SGA) ; c infant
E300.sb|I|+|303|b|Stillbirth|c stillbirth ; t in prior pregnancy
E300.ab|I|+|303|b|placental abruption|c placental abruption ; t in prior pregnancy
E300.cat|I|+|300|b|Prior adverse pregnancy outcome|t prior ; m adverse ; c pregnancy outcome
E306.ipi|I|+|307|tb|>10 years since last pregnancy|q >10 years ; t since last pregnancy
E310.ivf|I|+|310|-|(IVF) conception|c IVF~(IVF) ; c conception ; m (fresh or frozen embryo transfer)~311:fresh or frozen embryo transfer
E314.blk|I|+|314|-|Black race|c Black race
E314.ses|I|+|314|-|socioeconomic disadvantage|c socioeconomic disadvantage
E317.blk|I|+|314|i|Black race|c Black race
E317.ses|I|+|314|i|socioeconomic disadvantage|c socioeconomic disadvantage
E317.j|J|+|317|-|Consider|j clinician judgment ('Consider')~Consider
E334b.lab|I|+|334|tp|onset of labor|t onset of ; c labor
E334b.cs|I|+|334|tp|time of scheduled cesarean|m scheduled ; c cesarean
E344.q|I|+|344|-|qualifying patients|m qualifying ; c patient ; c (for aspirin)~aspirin
E350.al|X|+|350|-|aspirin allergy|m known ; c aspirin ; c allergy
E350.hs|X|+|350|-|hypersensitivity|m known ; c aspirin ; c hypersensitivity
E350.pud|X|+|351|-|Active peptic ulcer disease|m active ; c peptic ulcer disease
E350.bl|X|+|351|t|recent bleeding|t recent ; c bleeding
E350.bd|X|+|352|-|Bleeding disorder|c bleeding disorder
E350.hemo|X|+|352|-|hemophilia|c hemophilia
E350.tcp|X|+|352|-|severe thrombocytopenia|m severe ; c thrombocytopenia
E353.th|X|+|353|-|therapeutic-dose|m therapeutic dose~therapeutic-dose
E353.hep|X|+|353|-|heparin|m concurrent ; c anticoagulation with ; c heparin
E353.war|X|+|353|-|warfarin|m concurrent ; c anticoagulation with ; c warfarin
E356.n|I|+|356|-|≥3 moderate risk factors|q ≥3 ; c moderate risk factors
E356.j|J|+|356|-|consideration|j clinician judgment ('strong consideration')~strong consideration
E357.dec|I|+|357|-|decline aspirin|c the patient~patients who ; m declines~decline ; c aspirin
E358b.w20|X|+|358|tp|after 20 weeks|t after 20 weeks
E362.rou|X|+|362|-|Routine Clinical Use|c use ; g for ; m routine ; c clinical ; g purposes
E375.sy|I|+|375|-|symptomatic patients|m symptomatic ; c patient
E375.wk|I|+|375|tp|23-35 weeks|t 23-35 weeks
E378.hos|I|+|378|-|hospitalized patients|m hospitalized ; c patient
E381a.rs|X|-|381|-|research settings|m research ; c setting
E381a.asa|X|+|381|-|for determining aspirin initiation|c use for~for ; c determining aspirin initiation
E381b.rs|X|-|381|-|research settings|m research ; c setting
E381b.asa|X|+|381|-|for determining aspirin initiation|c use for~for ; c determining aspirin initiation
```

#### Numeric boundaries

Each value below, at and above a stated limit: `T` inside, `F` outside, `O` the source does not say (exactly 20 weeks for "after 20 weeks"; the ends of "23-35 weeks").

```text k1b7a-r1-numbers
E13.w20|19:F 20:O 21:T
E14.w20|19:F 20:O 21:T
E45.caf|29:T 30:T 31:F
E45.tob|29:T 30:T 31:F
E49.S|139:F 140:T 141:T
E49.D|89:F 90:T 91:T
E50a.S|159:F 160:T 161:T
E50a.D|109:F 110:T 111:T
E60.b20|19:T 20:F 21:F
E60.per|11:F 12:F 13:T
E63.S|139:F 140:T 141:T
E63.D|89:F 90:T 91:T
E63.b20|19:T 20:F 21:F
E76.w20|19:F 20:O 21:T
E76.res|11:T 12:T 13:F
E79.S|139:F 140:T 141:T
E79.D|89:F 90:T 91:T
E79.two|3:F 4:T 5:T
E79.w20|19:F 20:O 21:T
E79.r|0.29:T 0.3:F 0.31:F
E79.u|299:T 300:F 301:F
E79.res|11:T 12:T 13:F
E83b.per|11:F 12:F 13:T
E93.w20|19:F 20:O 21:T
E95.S|139:F 140:T 141:T
E95.D|89:F 90:T 91:T
E95.two|3:F 4:T 5:T
E95.w20|19:F 20:O 21:T
E95.r|0.29:F 0.3:T 0.31:T
E95.u|299:F 300:T 301:T
E95.dip|1:F 2:T 3:T
E95.S2|159:F 160:T 161:T
E95.D2|109:F 110:T 111:T
E95.plt|99999:F 100000:T 100001:T
E95.ren|1.0:T 1.1:F 1.2:F
E95.ast|1.9:T 2:F 2.1:F
E95.alt|1.9:T 2:F 2.1:F
E123.S|159:F 160:T 161:T
E123.D|109:F 110:T 111:T
E123.two|14:F 15:T 16:T
E123.plt|99999:T 100000:F 100001:F
E123.trans|1.9:F 2:F 2.1:T
E123.cr|1.0:F 1.1:F 1.2:T
E123.olig|499:T 500:F 501:F
E159.ldh|599:F 600:T 601:T
E159.bil|1.1:F 1.2:F 1.3:T
E159.ast|1.9:F 2:F 2.1:T
E159.alt|1.9:F 2:F 2.1:T
E159.plt|99999:T 100000:F 100001:F
E201.r|0.29:F 0.3:T 0.31:T
E201.w20|19:F 20:O 21:T
E201.base|19:T 20:F 21:F
E248.ch20|19:T 20:F 21:F
E248.cr|1.0:F 1.1:F 1.2:T
E280.n|1:F 2:T 3:T
E286.pre|29.9:F 30:T 30.1:T
E286.ft|29.9:F 30:T 30.1:T
E296.age|34:F 35:T 36:T
E300.lbw|4:T 5:F 6:F
E306.ipi|9:F 10:F 11:T
E356.n|2:F 3:T 4:T
E358b.w20|19:F 20:O 21:T
E375.wk|22:F 23:O 30:T 35:O 36:F
```
