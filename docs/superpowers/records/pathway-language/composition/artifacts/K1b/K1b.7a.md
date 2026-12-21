# K1b.7a — Diagnostic criteria, classification, risk assessment and prophylaxis (lines 1–382 of `hypertensive-disorders-pregnancy-care-pathway.txt`)

Status: in-progress. Batch: K1b.7a (part of the subdivided source K1b.7). Source: `hypertensive-disorders-pregnancy-care-pathway.txt`, SHA-256 `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e`. Prefix: `HDP`, IDs `HDP-R001`–`HDP-R229`. Records: `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json`.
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

## Earlier-part changes

| Change | XD | Record | Field | Added value |
|---|---|---|---|---|

## Later-reference updates

| Change | Record | Relation | Old target | New target |
|---|---|---|---|---|
