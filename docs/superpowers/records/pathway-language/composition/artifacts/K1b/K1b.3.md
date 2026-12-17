# K1b.3 — UTI in pregnancy (`UTI_Pregnancy_Care_Pathway.txt`)

Status requested: in-review (completed).
Batch: K1b.3. Source: `UTI_Pregnancy_Care_Pathway.txt` SHA-256 `f8b6ed55c0b5100bf2f69db9ce7264fa8b3ffc3375551d947fe9add7d4173188` (equals the inventory and the manifest; 585 lines). Prefix: `UTI`. Records: `artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json`.
Base commit: `08d409e59037f7d84e0727b4d6b559b386eefe79`. Claim commit: `7dea138f11a4ba2fc2b3b60b02d86f010e190049`. Date: 2026-12-17. Method: PROTOCOL.md r2, `k1-records/2`, method-lock hashes verified (`check-batches.py` 0 errors at claim and at submission).

## 1. Reviewer navigation

The source has 585 lines. It is a narrative care pathway with banner sections:
- background (3–26);
- screening and diagnosis (27–111, with ICD-10 code lists at 84–111);
- risk factors (112–156);
- treatment protocols (157–281);
- monitoring and follow-up (282–345);
- complications and referral (346–428);
- terminology tables (429–481);
- a decision-support summary (482–536);
- references and version control (537–585).

No heading levels are marked, so every heading's scope ends at the next heading (§5.3).

**Dense regions.**
- Treatment of ASB/cystitis (161–212): R032–R054.
- Pyelonephritis treatment (214–271): R055–R076.
- Test of cure, failure and suppression (286–332): R082–R107.
- The hospitalization and consultation lists (385–427): R117–R121.
- The summary (483–536): R122–R146.

**Most likely to be wrong, and why.**
1. **The topic-heading populations** (46 `interpretation` conditions).
   - Headings 161, 214 and 326 are each followed directly by another heading, so by §5.3 their scope ends there. Their populations are carried to the content by position.
   - The 161 heading's population is one condition that keeps its words, "Asymptomatic Bacteriuria and Acute Cystitis" (23 records). It is not two conditions joined by a chosen connective. This is borderline: see §10 M1.
2. **The TMP-SMX block (R068–R070).** Line 259 may be a regimen label under heading 254 or a heading of its own. This is a qualifier-scope structural ambiguity, and the step-down dependency is left out of the relations.
3. **The criteria lists with no connective.** These are R016, R020, R092, R117–R121 and summary R122/R124/R126/R143/R145/R146. They are kept open (any/all readings). The "ALL" in lines 388 and 527 makes the pyelonephritis item sufficient in every reading.
4. **Line 77 "must include"** (R020). Lines 80–81, under the same lead-in, are not made criteria.
5. **Restatements.** The summary is analyzed and linked: 0 `restates`, 57 `refines`. Every summary record differs from its body record in condition or modality, mostly because the summary names no population.

**Unusual features.**
- A decision-support summary that repeats the body.
- An "IDSA two consecutive specimens" rule beside single-specimen definitions.
- A trimester quick reference whose ranking differs from the body.
- Several potential conflicts, reported in §10 and none recorded.

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|
| 1–2 | excluded | title-metadata | document title | — |
| 3–15 | excluded | background | BACKGROUND banner; clinical significance and epidemiology, pathophysiology and microbiology prose. Line 14's 'necessitating careful antibiotic selection' is a population-level consequence of resistance rates, not a patient-level instruction; the specific instructions are at lines 191-212. | — |
| 16–18 | excluded | rationale-evidence | 'Evidence Base for Screening': reports the USPSTF Grade B recommendation, its outcome evidence and concordant ACOG/IDSA recommendations. The plan's own screening instruction is line 34 (analyzed); this paragraph is the evidence for it. | — |
| 19–26 | excluded | terminology-reference | SNOMED CT code list | — |
| 27–83 | analyzed |  |  | R001–R024 (24) |
| 84–111 | excluded | terminology-reference | ICD-10-CM code lists for pyelonephritis, cystitis, unspecified UTI/ASB and organisms; the trimester labels are code descriptions | — |
| 112–147 | excluded | background | RISK FACTOR ASSESSMENT banner; pregnancy-related mechanisms (lines 116-123), patient-specific risk factors including the 'High-Risk Populations' list (lines 125-138) and progression statistics (lines 140-146). No requirement of the source uses the 'High-Risk' list as a criterion (line 331's 'very high risk' is a different, undefined term). | — |
| 148–156 | analyzed |  |  | R025–R031 (7) |
| 157–216 | analyzed |  |  | R032–R055 (24) |
| 217–222 | excluded | rationale-evidence | 'Reasons for admission:' lists why the universal admission of line 216 is required (sepsis risk, needs, monitoring purposes, symptom control); it adds no condition and states no action of its own | — |
| 223–281 | analyzed |  |  | R056–R081 (26) |
| 282–345 | analyzed |  |  | R082–R115 (34) |
| 346–369 | excluded | background | COMPLICATIONS banner; maternal complication rates of pyelonephritis (infectious, hematologic, renal, pulmonary); 'Usually reversible with appropriate treatment' (line 363) is an outcome statement | — |
| 370–376 | analyzed |  |  | R116–R116 (1) |
| 377–384 | excluded | background | fetal growth, birth weight and perinatal mortality statistics | — |
| 385–428 | analyzed |  |  | R117–R121 (5) |
| 429–481 | excluded | terminology-reference | LOINC, CPT and RxNorm code tables. The table group labels 'First-Line Oral Antibiotics', 'Second-Line/Alternative Agents' and 'IV Antibiotics for Pyelonephritis' label codes; the instructions about these agents are in the treatment sections (analyzed). 'Second-Line/Alternative' for TMP-SMX appears only here. | — |
| 482–536 | analyzed |  |  | R122–R146 (25) |
| 537–573 | excluded | reference-list | REFERENCES banner and fourteen references, some with evidence grades | — |
| 574–585 | excluded | title-metadata | DOCUMENT VERSION CONTROL block; line 585 is a document-level note on EHR integration and verifying codes at implementation, a program-level statement (§2), not a patient-level requirement | — |

Totals: analyzed 355 / excluded 230 / file 585.

Every non-blank analyzed line not cited by a record, condition or `modalitySource` was listed by machine and classified:
- **Organizational headings:** 28, 31, 33, 36, 37, 43, 46, 57, 148, 158, 191, 209, 224, 273, 283, 286, 288, 303, 334, 336, 370, 372, 385, 400, 483, 506, 532.
- **Test-performance data:** 48–49 (dipstick characteristics).
- **Accompaniment and epidemiology under the line-77 lead-in:** 80–81 (see R020).
- **Rationale:** 238 ("Notes: Broader spectrum coverage").
- **Statistics:** 373–374 (preterm-birth statistics in the analyzed segment 370–376).

## 3. Counts (from the checker summary)

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json: 146 records (146 not restating), 254 conditions, 34 groups, 12 records with modalitySource
  record provenance: {'explicit': 144, 'unstated-clinical': 2}
  condition provenance: {'explicit': 208, 'interpretation': 46}
  patterns (records, certain): {'alternative-recommendations': 21, 'completion-of-earlier-actions': 14, 'conditional-follow-up': 8, 'conjunctions-alternatives': 53, 'dependent-decisions': 80, 'exclusions-contraindications': 17, 'missing-source-information': 2, 'multiple-indications': 5, 'other': 4, 'provider-judgment': 3, 'repeated-assessment': 10, 'required-prerequisites': 5, 'shared-evidence': 16, 'temporal-conditions': 82}
  reading-dependent patterns (records): {'conjunctions-alternatives': 7, 'multiple-indications': 9}
  ambiguities by kind: {'enumeration (structural)': 16, 'modality': 2, 'qualifier-scope': 3, 'qualifier-scope (structural)': 3, 'reference': 10}
RESULT: pass (0 problems)
```

| Measure | Value |
|---|---|
| Records / distinct (not restating) | 146 / 146 |
| Conditions (in every reading / in some readings only) | 254 (248 in every reading / 6 in some readings only) |
| Record provenance | explicit 144, unstated-clinical 2 |
| Condition provenance | explicit 208, interpretation 46 |
| Groups / records with `modalitySource` | 34 / 12 |
| Omission records (`unstated-clinical`) | 2 (R008, R106) |
| Ambiguities | 34 (structural 19: enumeration 16, qualifier-scope 3; non-structural 15: reference 10, modality 2, qualifier-scope 3) |
| Relations | {refines: 57, about: 2, shares-evidence-with: 9, depends-on: 107, follows: 8, alternative-to: 13, exception-to: 6} |

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|
| multiple-indications | 5 | 9 |
| conjunctions-alternatives | 53 | 7 |
| required-prerequisites | 5 | 0 |
| exclusions-contraindications | 17 | 0 |
| mixed-evidence-scope | 0 | 0 |
| shared-evidence | 16 | 0 |
| dependent-decisions | 80 | 0 |
| temporal-conditions | 82 | 0 |
| provider-judgment | 3 | 0 |
| conditional-follow-up | 8 | 0 |
| repeated-assessment | 10 | 0 |
| completion-of-earlier-actions | 14 | 0 |
| alternative-recommendations | 21 | 0 |
| conflicting-recommendations | 0 | 0 |
| missing-source-information | 2 | 0 |
| other | 4 | 0 |

The reading-dependent column is never added into the definitive one. No `conflicting-recommendations` and no `mixed-evidence-scope` pattern was derived.

## 4. Ambiguities and competing readings

| Record | Kind | Structural? | Source words | Readings (logic) | Patterns that differ |
|---|---|---|---|---|---|
| R005 | reference | no | lines 40–40 | a further test ordered with lines 38-39; the result code of a culture already ordered at lines 38-39 | — |
| R006 | reference | no | lines 41–41 | a further test ordered with lines 38-39; the result code of a culture already ordered at lines 38-39 | — |
| R013 | enumeration | yes | lines 61–61 | both features together: `c1 and not c2`; either feature: `c1 or not c2` | — |
| R016 | enumeration | yes | lines 66–71 | any listed feature; frequency and urgency each count: `c1 or c2 or c3 or c4 or c5 or c6`; any listed feature; 'frequency and urgency' needs both: `c1 or (c2 and c3) or c4 or c5 or c6`; all listed features: `c1 and c2 and c3 and c4 and c5 and c6` | multiple-indications, conjunctions-alternatives |
| R020 | enumeration | yes | lines 77–79 | all listed items: `c1 and (c2 or c3)`; any listed item: `c1 or c2 or c3` | conjunctions-alternatives |
| R035 | modality | no | lines 175–176 | contraindicated (prohibited), as the heading states; discouraged ('Avoid'), as the item states | — |
| R036 | modality | no | lines 177–177 | contraindicated (prohibited), as the heading states; discouraged ('Avoid'), as the item states | — |
| R045 | reference | no | lines 199–199 | every agent of the first-line list, nitrofurantoin included; only agents without a stated restriction | — |
| R052 | reference | no | lines 210–210 | every course in the section lasts 5-7 days; 5-7 day courses replace three-day regimens; single-dose therapy is not addressed | — |
| R064 | enumeration | yes | lines 247–252 | ALL criteria; the parenthetical findings together make clinical improvement: `c1 and c2 and (c4 and c5) and c6 and c7`; ALL criteria; either parenthetical finding shows clinical improvement: `c1 and c2 and (c4 or c5) and c6 and c7`; ALL criteria; the parenthetical findings are examples and clinical improvement is the criterion: `c1 and c2 and c3 and c6 and c7` | — |
| R068 | qualifier-scope | yes | lines 259–262 | line 254 governs line 259 (regimen label under the oral step-down heading): `c1 and c2 and not c3 and c4`; line 259 is a heading of its own (§5.3): `c1 and c2 and not c3` | — |
| R069 | qualifier-scope | yes | lines 263–263 | line 254 governs line 259 (regimen label under the oral step-down heading): `c1 and c2 and c3`; line 259 is a heading of its own (§5.3): `c1 and c2` | — |
| R070 | qualifier-scope | yes | lines 263–263 | line 254 governs line 259 (regimen label under the oral step-down heading): `c1 and c2 and c3`; line 259 is a heading of its own (§5.3): `c1 and c2` | — |
| R078 | reference | no | lines 277–277 | the 5-7 day course of lines 167-210; the duration of whichever UTI regimen is chosen, single-dose fosfomycin included | — |
| R087 | reference | no | lines 295–295 | any growth is non-negative; a count at or above the diagnostic threshold of line 44 is non-negative | — |
| R092 | enumeration | yes | lines 305–308 | any listed criterion: `c1 or c2 or (c3 and c4)`; all listed criteria: `c1 and c2 and c3 and c4` | multiple-indications |
| R093 | reference | no | lines 311–311 | continue suppressive therapy, whatever the agent; continue the regimen in use | — |
| R099 | reference | no | lines 322–322 | both apply; alternative approaches | — |
| R100 | reference | no | lines 322–322 | both apply; alternative approaches | — |
| R117 | enumeration | yes | lines 387–398 | any criterion; any sign of sepsis: `(c1 or c2) or (c3 or c4 or (c5 or c6) or c7 or c8) or c9 or (c10 or c11) or c12 or c13`; any criterion; all signs of sepsis: `(c1 or c2) or (c3 and c4 and (c5 or c6) and c7 and c8) or c9 or (c10 or c11) or c12 or c13`; pyelonephritis, or all other criteria; any sign of sepsis: `(c1 or c2) or ((c3 or c4 or (c5 or c6) or c7 or c8) and c9 and (c10 or c11) and c12 and c13)`; pyelonephritis, or all other criteria; all signs of sepsis: `(c1 or c2) or ((c3 and c4 and (c5 or c6) and c7 and c8) and c9 and (c10 or c11) and c12 and c13)` | conjunctions-alternatives |
| R118 | enumeration | yes | lines 402–407 | any listed indication: `(c1 and c2) or c3 or c4 or c5 or c6`; all listed indications: `c1 and c2 and c3 and c4 and c5 and c6` | multiple-indications |
| R119 | enumeration | yes | lines 409–414 | any listed indication: `(c1 and c2) or c3 or (c4 or c5) or c6 or c7`; all listed indications: `c1 and c2 and c3 and (c4 or c5) and c6 and c7` | — |
| R120 | enumeration | yes | lines 416–421 | any listed indication: `c1 or (c2 and c3) or c4 or (c5 and c6) or c7`; all listed indications: `c1 and c2 and c3 and c4 and c5 and c6 and c7` | multiple-indications |
| R121 | enumeration | yes | lines 423–427 | any listed indication: `c1 or (c2 or c3) or c4 or c5`; all listed indications: `c1 and (c2 or c3) and c4 and c5` | conjunctions-alternatives |
| R122 | enumeration | yes | lines 488–491 | all listed attributes: `c1 and not c2 and c3`; any listed attribute: `c1 or not c2 or c3` | multiple-indications, conjunctions-alternatives |
| R124 | enumeration | yes | lines 494–497 | all attributes; any symptom: `c1 and (c2 or c3 or c4 or c5) and not c6 and not c7`; all attributes; all symptoms: `c1 and (c2 and c3 and c4 and c5) and not c6 and not c7`; any attribute; any symptom: `c1 or (c2 or c3 or c4 or c5) or (not c6 and not c7)`; any attribute; all symptoms: `c1 or (c2 and c3 and c4 and c5) or (not c6 and not c7)` | multiple-indications |
| R126 | enumeration | yes | lines 500–503 | all attributes; any symptom; 'flank pain/CVA tenderness' as 'or': `c1 and c2 and (c3 or (c4 or c5)) and c6`; all attributes; any symptom; 'flank pain/CVA tenderness' as 'and': `c1 and c2 and (c3 or (c4 and c5)) and c6`; all attributes; all symptom; 'flank pain/CVA tenderness' as 'or': `c1 and c2 and (c3 and (c4 or c5)) and c6`; all attributes; all symptom; 'flank pain/CVA tenderness' as 'and': `c1 and c2 and (c3 and (c4 and c5)) and c6`; any attributes; any symptom; 'flank pain/CVA tenderness' as 'or': `(c1 and c2) or (c3 or (c4 or c5)) or c6`; any attributes; any symptom; 'flank pain/CVA tenderness' as 'and': `(c1 and c2) or (c3 or (c4 and c5)) or c6`; any attributes; all symptom; 'flank pain/CVA tenderness' as 'or': `(c1 and c2) or (c3 and (c4 or c5)) or c6`; any attributes; all symptom; 'flank pain/CVA tenderness' as 'and': `(c1 and c2) or (c3 and (c4 and c5)) or c6` | multiple-indications |
| R128 | qualifier-scope | no | lines 504–504 | the 14 days include the IV antibiotics; the 14 days concern only the oral therapy | — |
| R129 | qualifier-scope | no | lines 504–504 | the 14 days include the IV antibiotics; the 14 days concern only the oral therapy | — |
| R132 | qualifier-scope | no | lines 511–511 | covers TMP-SMX and nitrofurantoin; covers nitrofurantoin only | — |
| R135 | reference | no | lines 515–515 | every agent of the first-line list, nitrofurantoin included; only agents without a stated restriction | — |
| R143 | enumeration | yes | lines 526–530 | any listed item: `c1 or c2 or c3 or c4`; pyelonephritis, or all other items together: `c1 or (c2 and c3 and c4)` | conjunctions-alternatives |
| R145 | enumeration | yes | lines 534–534 | any listed indication: `c1 or c2 or c3`; all listed indications: `c1 and c2 and c3` | multiple-indications, conjunctions-alternatives |
| R146 | enumeration | yes | lines 535–535 | either indication: `c1 or (c2 and c3)`; both indications: `c1 and c2 and c3` | multiple-indications |

## 5. Repeated and refined requirements

No record restates another. The PROTOCOL `restates` relation requires full coverage with the same modality. Every candidate differs in at least one condition (mostly because the summary names no population) or in modality, so each is linked with `refines`, and the note names the difference. The table includes `exception-to`.

| Record | Relation | Target | What is added or changed |
|---|---|---|---|
| R002 (line 34) | refines | R001 (line 34) | adds the specimen and laboratory method to the screening culture |
| R013 (line 61) | refines | R012 (line 60) | adds detection by screening and the patient's report to the definition |
| R016 (line 66) | refines | R015 (line 65) | lists the clinical features of the category |
| R017 (line 72) | refines | R015 (line 65) | adds the absence of systemic signs |
| R020 (line 77) | refines | R019 (line 76) | states the clinical features the definition's 'clinical … evidence' must include |
| R021 (line 82) | refines | R019 (line 76) | adds the key distinction 'systemic illness' |
| R025 (line 149) | refines | R001 (line 34) | same screening, listed without the 'should' cue, the culture method and the 12-16 week preference |
| R026 (line 150) | refines | R014 (line 62) | adds 'prompt' |
| R035 (line 175) | exception-to | R034 (line 171) | carves the term period out of the nitrofurantoin regimen |
| R036 (line 177) | exception-to | R034 (line 171) | carves G6PD deficiency out of the nitrofurantoin regimen |
| R037 (line 178) | exception-to | R034 (line 171) | restricts the regimen in the first and second trimester to the absence of alternatives |
| R040 (line 194) | refines | R032 (line 165) | adds the first-trimester condition |
| R041 (line 194) | refines | R039 (line 185) | adds the first-trimester condition; preferred here, first-line in UTI-R039 |
| R042 (line 195) | refines | R037 (line 178) | first trimester only; 'appropriate alternatives'; 'Use ONLY if' instead of 'Acceptable … only if' |
| R044 (line 196) | refines | R043 (line 195) | the same first-trimester restriction of TMP-SMX, worded 'Avoid … when possible' |
| R046 (line 200) | refines | R032 (line 165) | adds the second-trimester condition; 'Continue' refers back to the earlier preference |
| R047 (line 203) | refines | R033 (line 169) | the same permission stated for the third trimester; UTI-R033 carries the inherited outpatient setting, this record the trimester |
| R048 (line 204) | refines | R039 (line 185) | a third-trimester permission for the agent UTI-R039 lists as first-line |
| R049 (line 205) | refines | R035 (line 175) | the same avoidance at term, under the third-trimester heading instead of the outpatient list |
| R055 (line 216) | refines | R022 (line 82) | adds 'ALL' cases and that the inpatient management is initial |
| R057 (line 229) | exception-to | R056 (line 226) | carves the peripartum period out of the preferred regimen |
| R064 (line 247) | refines | R024 (line 83) | adds the four step-down criteria to the transition to oral therapy |
| R069 (line 263) | exception-to | R068 (line 259) | carves this period out of the regimen |
| R069 (line 263) | refines | R044 (line 196) | the same avoidance of TMP-SMX, here for pyelonephritis |
| R070 (line 263) | exception-to | R068 (line 259) | carves this period out of the regimen |
| R070 (line 263) | refines | R050 (line 207) | the same avoidance of TMP-SMX, here for pyelonephritis |
| R082 (line 289) | refines | R027 (line 151) | adds the urine culture and the interval of 1-2 weeks after completing treatment |
| R083 (line 290) | refines | R082 (line 289) | adds the method, which is the screening method of UTI-R002 |
| R084 (line 291) | refines | R082 (line 289) | adds the order code of the test-of-cure culture |
| R089 (line 299) | refines | R054 (line 212) | the same tailoring to sensitivity results, for treatment failure |
| R090 (line 300) | refines | R082 (line 289) | repeats the test of cure, anchored to the second treatment course |
| R098 (line 319) | refines | R033 (line 169) | adds the postpartum period, for the suppressive regimen |
| R110 (line 339) | refines | R029 (line 153) | adds the amount (8-10 glasses water daily) |
| R111 (line 340) | refines | R030 (line 154) | adds the technique (wipe front to back) |
| R116 (line 375) | refines | R076 (line 271) | the same monitoring, bounded to 'during acute illness' |
| R117 (line 387) | refines | R055 (line 216) | adds suspected pyelonephritis and further hospitalization criteria; 'Mandatory' |
| R118 (line 402) | refines | R091 (line 301) | urology consultation: adds the 24-48 hour window of IV antibiotics and further indications; no 'Consider' |
| R119 (line 409) | refines | R063 (line 245) | infectious disease consultation: adds indications beyond ESBL organisms; no 'Consider' |
| R122 (line 488) | refines | R012 (line 60) | summary profile: adds detection by screening culture |
| R123 (line 492) | refines | R014 (line 62) | adds the 5-7 day oral course |
| R124 (line 494) | refines | R015 (line 65) | summary profile: names four symptoms and the absent systemic signs |
| R125 (line 498) | refines | R018 (line 73) | adds the 5-7 day course; no 'Outpatient' |
| R126 (line 500) | refines | R019 (line 76) | summary profile: adds clinical diagnosis with bacteriuria and the symptoms |
| R127 (line 504) | refines | R022 (line 82) | 'Hospitalize' as an instruction in the summary |
| R128 (line 504) | refines | R023 (line 83) | the IV antibiotics in the summary |
| R129 (line 504) | refines | R024 (line 83) | adds the total of 14 days |
| R130 (line 509) | refines | R040 (line 194) | names cephalexin alone as first choice; line 194 prefers cephalexin or amoxicillin-clavulanate |
| R131 (line 510) | refines | R041 (line 194) | line 510 calls amoxicillin-clavulanate an alternative; line 194 calls it preferred |
| R132 (line 511) | refines | R044 (line 196) | the same avoidance in the summary, without the body's population |
| R133 (line 511) | refines | R042 (line 195) | the same restriction, worded 'Avoid when possible … (use only if no alternatives)' |
| R134 (line 514) | refines | R046 (line 200) | the same preference in the summary, without the body's population |
| R135 (line 515) | refines | R045 (line 199) | the same permission in the summary, without the body's population |
| R136 (line 518) | refines | R047 (line 203) | first choice instead of 'Safe throughout'; before 38 weeks |
| R137 (line 519) | refines | R048 (line 204) | an alternative instead of 'Safe throughout'; before 38 weeks |
| R138 (line 519) | refines | R038 (line 180) | third trimester before 38 weeks; listed without line 183's 'use if culture shows sensitivity' |
| R139 (line 522) | refines | R047 (line 203) | first choice at term; UTI-R047 says 'Safe throughout' for the third trimester |
| R140 (line 523) | refines | R048 (line 204) | an alternative at term |
| R141 (line 524) | refines | R049 (line 205) | the same avoidance in the summary, without the body's population |
| R142 (line 524) | refines | R050 (line 207) | the same avoidance in the summary, without the body's population |
| R143 (line 526) | refines | R117 (line 387) | summary of lines 387-398: omits 'suspected', the sepsis signs, threatened preterm labor, severe dehydration and social factors; no 'Mandatory' |
| R144 (line 533) | refines | R118 (line 402) | '48h appropriate antibiotics'; line 403 says '24-48 hours of appropriate IV antibiotics' |
| R145 (line 534) | refines | R119 (line 409) | summary of lines 409-414 |
| R146 (line 535) | refines | R120 (line 416) | summary of lines 416-421: 'preterm labor with infection' where line 418 says 'Pyelonephritis with preterm labor' |

## 6. Shared conditions and relationships

**Groups.** Each shared citation is a condition of every member. Polarity was checked for each group: every inherited guard is an indication except the "AVOID at term" lead-in of G09. There, R049/R050 carry the at-term condition as a positive exclusion, as their prohibition-style modality requires (§6.1 table).

| Group | Members | Shared citations | Note |
|---|---|---|---|
| G01 | R003, R004, R005, R006 | none | lines 38-41: items of 'Order the following tests:' |
| G02 | R021, R022 | none | line 82: key distinction and hospitalization requirement |
| G03 | R023, R024 | 75 "Acute Pyelonephritis" | line 83: initial IV antibiotics, then transition to oral |
| G04 | R025, R026, R027, R028, R029, R030, R031 | none | lines 149-155: mitigation strategies |
| G05 | R032, R033 | 161 "Asymptomatic Bacteriuria and Acute Cystitis"; 163 "Outpatient" | lines 165-169: cephalexin entry (regimen, safety note) |
| G06 | R034, R035, R036, R037 | 161 "Asymptomatic Bacteriuria and Acute Cystitis"; 163 "Outpatient" | lines 171-178: nitrofurantoin entry (regimen, three restrictions) |
| G07 | R040, R041, R042, R043, R044 | 161 "Asymptomatic Bacteriuria and Acute Cystitis" | lines 194-196: first-trimester list; UTI-R044 states the trimester in its own words (§5.3), so the heading's trimester is not a shared citation |
| G08 | R045, R046 | 161 "Asymptomatic Bacteriuria and Acute Cystitis"; 198 "Second Trimester" | lines 199-200: second-trimester list |
| G09 | R047, R048, R049, R050 | 161 "Asymptomatic Bacteriuria and Acute Cystitis"; 202 "Third Trimester" | lines 203-207: third-trimester list |
| G10 | R051, R052, R053, R054 | 161 "Asymptomatic Bacteriuria and Acute Cystitis" | lines 210-212: important treatment principles |
| G11 | R056, R057 | 214 "Acute Pyelonephritis" | lines 226-229: ceftriaxone entry (regimen, caution) |
| G12 | R058, R059 | 214 "Acute Pyelonephritis" | lines 231-234: ampicillin + gentamicin entry (regimen, monitoring) |
| G13 | R062, R063 | 214 "Acute Pyelonephritis"; 243 "ESBL-Producing Organisms" | lines 244-245: ESBL branch (regimen, consultation) |
| G14 | R065, R066, R067 | 214 "Acute Pyelonephritis"; 254 "Oral Step-Down" | lines 255-257: oral step-down regimens |
| G15 | R068, R069, R070 | 259 "for Pyelonephritis" | lines 259-263: TMP-SMX for pyelonephritis (regimen, two avoidances) |
| G16 | R071, R072, R073, R074, R075, R076 | 265 "for Pyelonephritis" | lines 266-271: supportive care for pyelonephritis |
| G17 | R077, R078, R079, R080, R081 | none | lines 276-280: GBS bacteriuria management; items carry the heading condition or restate it in their own words (§5.3) |
| G18 | R082, R083, R084 | none | lines 289-291: test of cure timing and method |
| G19 | R085, R086 | 294 "Negative culture" | line 294: classification and instruction for a negative culture |
| G20 | R088, R089, R090, R091 | 297 "Treatment Failure" | lines 298-301: management of treatment failure |
| G21 | R093, R094 | 310 "Suppressive Regimens" | line 311: duration of suppressive therapy (two modalities) |
| G22 | R095, R096 | 310 "Suppressive Regimens" | lines 313-315: nitrofurantoin suppression (regimen, discontinuation) |
| G23 | R097, R098 | 310 "Suppressive Regimens" | lines 317-319: cephalexin suppression (regimen, safety note) |
| G24 | R099, R100, R101, R102 | 321 "During Suppressive Therapy" | lines 322-324: monitoring during suppressive therapy |
| G25 | R103, R104, R105, R106, R107 | 326 "After Pyelonephritis" | lines 329-332: enhanced monitoring after pyelonephritis and the 'very high risk' omission |
| G26 | R108, R109, R110, R111, R112, R113, R114, R115 | none | lines 337-344: key patient education points |
| G27 | R122, R123 | none | lines 488-492: summary profile and action, asymptomatic bacteriuria |
| G28 | R124, R125 | none | lines 494-498: summary profile and action, acute cystitis |
| G29 | R126, R127, R128, R129 | none | lines 500-504: summary profile and three actions, acute pyelonephritis |
| G30 | R130, R131, R132, R133 | 508 "First Trimester" | lines 509-511: summary, first trimester |
| G31 | R134, R135 | 513 "Second Trimester" | lines 514-515: summary, second trimester |
| G32 | R136, R137, R138 | 517 "Third Trimester (Before 38 Weeks)" | lines 518-519: summary, third trimester before 38 weeks |
| G33 | R139, R140, R141, R142 | 521 "At Term (38-42 Weeks)" | lines 522-524: summary, at term |
| G34 | R144, R145, R146 | none | lines 533-535: summary, when to consult specialists |

**depends-on** (category or decision consumption; consumer → producer):

| Record | Target | Basis |
|---|---|---|
| R014 (line 62) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R018 (line 73) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R022 (line 82) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R023 (line 83) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R024 (line 83) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R026 (line 150) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R028 (line 152) | R092 (line 305) | 'Recurrent UTI' is defined among the suppressive-therapy criteria at line 306 (≥2 UTI episodes during current pregnancy) |
| R032 (line 165) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R032 (line 165) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R033 (line 169) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R033 (line 169) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R034 (line 171) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R034 (line 171) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R035 (line 175) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R035 (line 175) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R036 (line 177) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R036 (line 177) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R037 (line 178) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R037 (line 178) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R038 (line 180) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R038 (line 180) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R039 (line 185) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R039 (line 185) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R040 (line 194) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R040 (line 194) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R041 (line 194) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R041 (line 194) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R042 (line 195) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R042 (line 195) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R043 (line 195) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R043 (line 195) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R044 (line 196) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R044 (line 196) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R045 (line 199) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R045 (line 199) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R046 (line 200) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R046 (line 200) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R047 (line 203) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R047 (line 203) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R048 (line 204) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R048 (line 204) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R049 (line 205) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R049 (line 205) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R050 (line 207) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R050 (line 207) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R051 (line 210) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R051 (line 210) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R052 (line 210) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R052 (line 210) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R053 (line 211) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R053 (line 211) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R054 (line 212) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R054 (line 212) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R055 (line 216) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R056 (line 226) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R057 (line 229) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R058 (line 231) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R059 (line 234) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R060 (line 236) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R061 (line 241) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R062 (line 244) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R063 (line 245) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R064 (line 247) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R065 (line 255) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R065 (line 255) | R064 (line 247) | 'Oral Step-Down' is the step-down that lines 247-252 make conditional on their criteria |
| R066 (line 256) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R066 (line 256) | R064 (line 247) | 'Oral Step-Down' is the step-down that lines 247-252 make conditional on their criteria |
| R067 (line 257) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R067 (line 257) | R064 (line 247) | 'Oral Step-Down' is the step-down that lines 247-252 make conditional on their criteria |
| R068 (line 259) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R069 (line 263) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R070 (line 263) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R071 (line 266) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R072 (line 267) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R073 (line 268) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R074 (line 269) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R075 (line 270) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R076 (line 271) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R081 (line 280) | R077 (line 276) | the label 'Intrapartum prophylaxis' names the prophylaxis whose need line 276 states |
| R088 (line 298) | R087 (line 295) | 'treatment failure' is the test-of-cure interpretation at line 295 |
| R089 (line 299) | R087 (line 295) | 'treatment failure' is the test-of-cure interpretation at line 295 |
| R090 (line 300) | R087 (line 295) | 'treatment failure' is the test-of-cure interpretation at line 295 |
| R091 (line 301) | R087 (line 295) | 'treatment failure' is the test-of-cure interpretation at line 295 |
| R092 (line 305) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R093 (line 311) | R092 (line 305) | suppressive therapy is the decision whose criteria lines 305-308 list |
| R094 (line 311) | R092 (line 305) | suppressive therapy is the decision whose criteria lines 305-308 list |
| R095 (line 313) | R092 (line 305) | suppressive therapy is the decision whose criteria lines 305-308 list |
| R096 (line 315) | R092 (line 305) | suppressive therapy is the decision whose criteria lines 305-308 list |
| R097 (line 317) | R092 (line 305) | suppressive therapy is the decision whose criteria lines 305-308 list |
| R098 (line 319) | R092 (line 305) | suppressive therapy is the decision whose criteria lines 305-308 list |
| R103 (line 329) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R104 (line 330) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R105 (line 331) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R107 (line 332) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R117 (line 387) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R118 (line 402) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R119 (line 409) | R087 (line 295) | 'Treatment failure' is the classification stated at line 295, the only definition of the term in the source |
| R120 (line 416) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R120 (line 416) | R092 (line 305) | suppressive therapy is the decision whose criteria lines 305-308 list |
| R123 (line 492) | R012 (line 60) | 'asymptomatic bacteriuria' is the category defined at line 60 (refined at lines 61 and 488-491) |
| R125 (line 498) | R015 (line 65) | 'acute cystitis' is the category defined at line 65 (refined at lines 66-72 and 494-497) |
| R127 (line 504) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R128 (line 504) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R129 (line 504) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R143 (line 526) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |
| R145 (line 534) | R087 (line 295) | 'Treatment failure' is the classification stated at line 295 |
| R146 (line 535) | R019 (line 76) | 'acute pyelonephritis' is the category defined at line 76 (refined at lines 77-82 and 500-503) |

**follows** (outcome or occurrence of a named earlier action):

| Record | Target | Basis |
|---|---|---|
| R024 (line 83) | R023 (line 83) | 'then' places the transition after the initial IV antibiotics of the same line |
| R059 (line 234) | R058 (line 231) | monitors the gentamicin given in this regimen |
| R064 (line 247) | R023 (line 83) | the criteria read the course of the initial IV antibiotics of line 83 ('Inpatient IV antibiotics initially, then transition to oral') |
| R085 (line 294) | R082 (line 289) | reads the result of the test-of-cure culture of line 289 (by position under 'Test of Cure Protocol') |
| R086 (line 294) | R082 (line 289) | reads the result of the test-of-cure culture of line 289 (by position under 'Test of Cure Protocol') |
| R087 (line 295) | R082 (line 289) | reads the result of the test-of-cure culture of line 289 (by position under 'Test of Cure Protocol') |
| R096 (line 315) | R095 (line 313) | discontinues the nitrofurantoin suppression of line 314 |
| R129 (line 504) | R128 (line 504) | 'then' places the oral therapy after the IV antibiotics of the same line |

**alternative-to** (target is the first alternative):

| Record | Target | Basis |
|---|---|---|
| R034 (line 171) | R032 (line 165) | one of the first-line regimens offered for the same situation (§7.13) |
| R038 (line 180) | R032 (line 165) | one of the first-line regimens offered for the same situation (§7.13) |
| R039 (line 185) | R032 (line 165) | one of the first-line regimens offered for the same situation (§7.13) |
| R041 (line 194) | R040 (line 194) | the two agents offered by 'or' for the same situation |
| R058 (line 231) | R056 (line 226) | one of the initial IV regimens offered for the same situation (§7.13) |
| R060 (line 236) | R056 (line 226) | one of the initial IV regimens offered for the same situation (§7.13) |
| R066 (line 256) | R065 (line 255) | one of the oral step-down regimens offered for the same situation |
| R067 (line 257) | R065 (line 255) | one of the oral step-down regimens offered for the same situation |
| R097 (line 317) | R095 (line 313) | the two suppressive regimens are offered for the same situation (§7.13) |
| R131 (line 510) | R130 (line 509) | offered for the same situation |
| R137 (line 519) | R136 (line 518) | offered for the same situation |
| R138 (line 519) | R136 (line 518) | offered for the same situation |
| R140 (line 523) | R139 (line 522) | offered for the same situation |

**shares-evidence-with** (explicit reuse or the same terms, §7.6):

| Record | Target | Basis |
|---|---|---|
| R012 (line 60) | R015 (line 65) | both definitions name 'Bacteriuria ≥10⁵ CFU/mL' as an input in the same terms (lines 60 and 65, §7.6) |
| R017 (line 72) | R020 (line 77) | both name 'flank pain' as an input in the same terms (lines 72 and 79, §7.6) |
| R064 (line 247) | R089 (line 299) | both name 'culture sensitivities' as an input in the same terms (lines 252 and 299, §7.6) |
| R064 (line 247) | R117 (line 387) | both name tolerance of oral intake as an input ('Tolerating oral intake', line 251; 'Inability to tolerate oral intake', line 395, §7.6) |
| R092 (line 305) | R087 (line 295) | both name 'persistent bacteriuria' as an input in the same terms (lines 295 and 308, §7.6) |
| R118 (line 402) | R120 (line 416) | both name 'Recurrent pyelonephritis' as an input in the same terms (lines 406 and 417, §7.6) |
| R119 (line 409) | R121 (line 423) | both name 'septic shock' as an input in the same terms (lines 412 and 424, §7.6) |
| R122 (line 488) | R124 (line 494) | both name 'Colony count: ≥100,000 CFU/mL' as an input in the same terms (lines 489 and 495, §7.6) |
| R124 (line 494) | R126 (line 500) | both name 'flank pain' as an input in the same terms (lines 497 and 502, §7.6) |

**about** (omissions):

| Record | Target | Basis |
|---|---|---|
| R008 (line 44) | R007 (line 44) |  |
| R106 (line 331) | R105 (line 331) |  |

## 7. Missing-information contribution (K-014)

| Record / condition | Surrounding text (lines, excerpt) | What the source does not state |
|---|---|---|
| R008 | 44 "Lower colony counts may represent contamination or inadequate specimen collection." | what action follows a culture below the diagnostic threshold (§7.15(a)) |
| R106 | 331 "if patient at very high risk" | what makes a patient "very high risk" for the monthly-culture decision (§7.15(b)) |

Further unstated content is recorded inside ambiguities rather than as omissions, because the source does state an action. Examples:
- "standard duration therapy" (R078);
- "standard agents" (R045, R135);
- "non-negative" (R087);
- the LOINC lines (R005/R006).

No missing content is proposed.

## 8. Self-review and audits

### 8.1 PROTOCOL §13 questions

1. **Is every line accounted for once?** Yes. The coverage segments tile 1–585 (checker E-COVER, independent assertion). Uncited analyzed lines are classified in §2.

2. **One action, one condition set, one modality per record?** Yes, after Audit A.

3. **Are cues verbatim, and is a cue never a condition?** E-CUE and E-CUECOND pass.
   - Cues outside the §4 table are reported here with the closest entry: "diagnostic threshold is" (is defined as), "cannot rule out" (is NOT a), "Definition", "Key Feature", "Key Distinction", "Clinical Features", "Criteria", "Classification", "Interpretation" (is defined as / indicates), "Safe" (acceptable; THY precedent), "potentially" (may), "First choice" (first-line), "Requirements" (required) and "No repeat GBS screening needed" (GBS-pilot precedent).
   - "Alternatives" and "Acceptable" are also outside the table and are covered under question 3 of Audit F.

4. **Roles.**
   - "only if" / "ONLY if" + "no alternatives" are recorded as an exclusion "alternatives available", negated (R037, R042, R043, R068).
   - "if culture shows sensitivity", "culture-directed", "when available" and the step-down criteria are prerequisites.
   - "despite …" and "after …" anchors, "documented" and "culture sensitivities available" are earlier-actions.
   - "Consider" is a judgment (R063, R091, R105).
   - In avoid/AVOID records, the condition that makes the avoidance apply is a positive exclusion (R035, R036, R044, R049, R050, R057, R069, R070).

5. **Is logic taken only from stated connectives or fixed rules?** Yes.
   - "with", "WITH", "with NO" and "despite" join a finding to its qualifier (conjunction). This is the GBS-R063/GDM-R184/THY-R236 precedent; see §10 M2.
   - Every list without a connective has a structural enumeration ambiguity.

6. **Temporal anchors.** Named anchors:
   - "after completing antibiotic treatment" (R082);
   - "after second treatment course" (R090);
   - "after treatment" (R027);
   - "After one episode of pyelonephritis" (R092);
   - "despite 24-48 hours of appropriate IV antibiotics" (R118);
   - "despite 48h appropriate antibiotics" (R144).

   Gestational windows (term 38–42 weeks, trimesters, ≥24 weeks, 36–37 weeks, 38 weeks) are point-of-care or actionTiming, in the source's words.

7. **Inheritance.**
   - Headings that govern their items: 59, 64, 75, 163, 175, 193, 198, 202, 205, 209, 224, 240, 243, 254, 265, 275, 293, 297, 310, 321, 328, 336, 400–423, 486–532.
   - Topic headings ending at a sub-heading (161, 214, 326) are carried by position (`interpretation`).
   - Items that restate their heading in their own words cite the item: R044 "in first trimester", R077 "ANY GBS colony count".
   - The "Universal Screening Protocol" heading (31) ends at line 33, so the lab orders (R003–R006) carry no occasion (noted on each).

8. **Does each interpretation have one candidate?**
   - The 161/214/326 populations are the topic each heading names.
   - "Suppressive Regimens" → the criteria at 305–308, the only criteria for suppressive therapy.
   - "Intrapartum prophylaxis" (280) → the need stated at 276.

9. **Are relations supported?** Every relation carries a note naming its source basis (Audits B–G).

10. **Omissions only under §7.15 triggers?** Yes (§7).

11. **Is no clinical rule supplied?** Yes. No threshold, duration, ranking or precedence was supplied. The differences between the summary and the body, and between line 44's IDSA rule and the definitions, are reported, not resolved (§10).

### 8.2 Mandatory audits

**Audit A: compound actions.**

Split:
- line 82 (key distinction / hospitalization requirement, R021/R022);
- 83 (IV initially / then oral, R023/R024);
- 194 (two preferred agents);
- 195 (one restriction for two agents);
- 210 ("NOT recommended" / "use 5-7 day courses": different modality);
- 263 ("Avoid in first trimester and at term": two periods that cannot hold together);
- 294 (classification / instruction);
- 311 (continue for remainder / potentially postpartum: different modality);
- 322 ("monthly or as symptoms warrant");
- 504 (hospitalize / IV / then oral);
- 511, 519 and 524 (two agents each).

Separate actions within one entry were also given their own records:
- 169 (safety note);
- 176–178 (three restrictions);
- 229 (caution);
- 234 (gentamicin monitoring);
- 245 (ID consultation);
- 315 (discontinuation);
- 319 (safety note).

Kept together:

| Line | Text | Why one record |
|---|---|---|
| 47 | "insufficient sensitivity … and cannot rule out infection" | the second clause states the consequence of the first for the same test |
| 51–55 | urinalysis CPT "or" codes + LOINC components | alternative codes of one test and its panel |
| 185–189 | "500/125 mg … OR 875/125 mg" | alternative dose values of one action (§5.1) |
| 211 | "amoxicillin/ampicillin monotherapy" | one class named as a pair (line 14 uses the same pair) |
| 231–233 | "Ampicillin + Gentamicin" | one explicitly combined regimen |
| 247–252 | step-down criteria | one decision with a criteria list |
| 266–271 | supportive care items | already one item per line, one record each |
| 338 | "medication adherence and completing full antibiotic course" | one education point (borderline) |
| 387–398, 402–427 | hospitalization and consultation lists | one action each, with the criteria as conditions |

**Audit B: groups and excluded gaps.** Every set of records split from one citation shares one group (34 groups; the checker's E-DUPCITE passes). Shared citations are on every member.

No UTI group spans an excluded segment, so the GDM-G33 situation (a group bridging excluded lines) does not arise. This was checked by machine: no group's member range strictly contains an excluded segment.

The lead-in 37 "Order the following tests:" governs R003–R006 (G01) and supplies no condition.

**Audit C: classification producer → consumer.**

| Producer (category or decision) | Consumers (depends-on) |
|---|---|
| R012 ASB definition (60) | R014, R026, R032–R054 (section population), R123 |
| R015 cystitis definition (65) | R018, R032–R054, R125 |
| R019 pyelonephritis definition (76) | R022–R024, R055–R076, R092, R103–R105, R107, R117, R118, R120, R127–R129, R143, R146 |
| R064 step-down criteria | R065–R067 (heading "Oral Step-Down") |
| R077 GBS need for prophylaxis | R081 |
| R087 treatment failure (295) | R088–R091, R119, R145 |
| R092 suppressive-therapy criteria | R028, R093–R098, R120 |

Raw thresholds are read directly:
- Line 44 (R007) is not consumed by the definitions. They restate the count in their own words.
- Culture results feeding R038/R054/R089 have no identified producer, so no edge is recorded.

The summary profiles (R122/R124/R126) refine the definitions. The summary actions depend on the body definitions only (Audit E).

**Audit D: reading-dependent relations.** These are described in ambiguities and kept out of the relations:
- R068–R070 → R064 (step-down), only if heading 254 governs line 259.
- R045/R135 versus R037 (nitrofurantoin in the 2nd trimester), only if "standard agents" includes nitrofurantoin.
- R052 versus R038 (5–7 days versus single dose), only if line 210 covers every course.
- R093 versus R096 (continue versus discontinue at 38 weeks), only if "Continue" means the regimen in use.
- R100 alternative-to R099, only if "monthly or as symptoms warrant" offers alternatives.
- R005/R006 versus R003/R004 (LOINC result code or separate test).

**Audit E: double counting.**
- Records with both depends-on and follows have distinct inputs: R024 (category R019 + IV course R023), R064 (R019 + R023), R096 (R092 + R095), R129 (R019 + R128) and R059 (R019 + R058).
- R086 follows the culture (R082) and does not also depend on the classification R085, which reads the same result.
- R123/R125 depend on the definition, not also on the summary profile.
- An independent assertion checks that no record has depends-on and follows to the same target.

**Audit F: statement neutrality.** Each statement was read alone against its excerpt, with three questions.
1. **Split alternatives** (R040/R041, R099/R100, R127–R129, R132/R133, R137/R138, R141/R142). Each statement names its own term and quotes the intact source phrase. None asserts that its alternative is required.
2. **Preferences.** "is a preferred option" (R040/R041) and "is an alternative" (R131, R137, R138, R140) state only the source's ranking word.
3. **Non-action readings.** Definitional records say "is defined as", "key feature", "clinical features" or "interpretation". They do not instruct. Avoid records say "avoid".

The GDM-R175/R176 label-term precedent was applied wherever a statement quotes the shared phrase.

**Audit G: shared evidence and attribution.** Nine shares-evidence pairs are listed in §6, each naming both line numbers and the shared words.

Attribution names record IDs explicitly. "Preceding record" and similar phrases are absent; this is checked by machine.

Plausible producers were not recorded:
- R038 "culture shows sensitivity", R054 and R089: which culture is not stated.
- R080 "GBS bacteriuria documented" versus R079 "Document GBS-positive status": different words.
- R091 "persistent infection" versus R090: not stated.
- R082 completion of "antibiotic treatment": no single treatment record; a completion condition, §7.10.

**Audit H: restates versus refines, and the summary (483–536).** Every summary item was reconciled.

| Summary line(s) | Record(s) | Body record | Relation |
|---|---|---|---|
| 488–491 | R122 | R012 | refines |
| 492 | R123 | R014 | refines |
| 494–497 | R124 | R015 | refines |
| 498 | R125 | R018 | refines |
| 500–503 | R126 | R019 | refines |
| 504 | R127/R128/R129 | R022/R023/R024 | refines |
| 509–511 | R130–R133 | R040, R041, R044, R042 | refines |
| 514–515 | R134/R135 | R046/R045 | refines |
| 518–519 | R136–R138 | R047, R048, R038 | refines |
| 522–524 | R139–R142 | R047, R048, R049, R050 | refines |
| 526–530 | R143 | R117 | refines |
| 533–535 | R144/R145/R146 | R118/R119/R120 | refines |

Restates was rejected because:
- the body records carry the 161 population or the trimester/outpatient heading;
- or the summary changes wording ("First choice" for "Preferred"; "48h" for "24-48 hours"; "Alternatives" for "Preferred").

Fault 16 checks that a summary `restates` is caught by assertion.

**Audit I: nested connectives.**

| Record | Nesting | Treatment |
|---|---|---|
| R016 | "frequency and urgency" inside an unconnected list | 3 readings (any, each finding / any, pair as one / all) |
| R020 | "Flank pain or CVA tenderness" inside "must include" | `c1 and (c2 or c3)` / `c1 or c2 or c3` |
| R117 | sepsis sub-list inside the hospitalization list; "or" items | 4 readings (outer any/all × sepsis any/all); inner `or` kept (GDM-R204 precedent) |
| R124 | symptom sub-list inside the profile | 4 readings |
| R126 | comma list + slash pair inside the profile | 8 readings (outer × comma × slash) |
| R092 | "despite" inside the third criterion | `(c3 and c4)` in every reading |
| R118–R121, R145, R146 | "despite", "with", "requiring" or "or" inside an item | kept inside the item in both readings |
| R053 | "amoxicillin/ampicillin" | one class (Audit A) |

**Audit J: provenance and guard polarity.**
- **Negative observation:** "NO signs or symptoms" (R012), "no urinary symptoms" (R013), "no fever, no flank pain" (R017, R124) and "Symptoms: NONE" (R122) are exclusions with `not`.
- **Absence of alternatives:** "no alternatives" and "no appropriate alternatives exist" are exclusions with `not` (R037, R042, R043, R068). They are not recorded as "alternatives unknown".
- **Missing evidence:** none acted on by the source.
- **Prohibition:** avoid/AVOID with a positive exclusion.
- **Waiver:** R080 `not-required` "No repeat GBS screening needed" with an earlier-action condition.
- **Explicit versus interpretation:** the 46 interpretation conditions each say what they are linked to.

Fault checks 3 and 4 confirm that the assertions catch a reversed guard and absence turned into missing evidence.

**Audit K: numerical and temporal preservation.**
- An independent assertion checks that every comparator (≥, >, <) in a condition excerpt appears in the condition text.
- Counts kept verbatim:
  - ≥10⁵ / ≥100,000 CFU/mL;
  - ≥38.0°C (100.4°F);
  - HR >100 bpm, SBP <90 mmHg, lactic acid >4 mmol/L;
  - ≥24 weeks;
  - "≥2 UTI episodes during current pregnancy" (one condition, the K1b.2 M3 convention; scope current-episode);
  - "Afebrile for 48 hours";
  - "24-48 hours", "48h";
  - "1-2 weeks after completing …" and "1-2 weeks after second treatment course".
- Durations and frequencies are `actionTiming` in the source's words:
  - "5-7 days" and "for 10-14 days";
  - "once (single dose)";
  - "every N hours";
  - "Total Duration: 14 Days IV + Oral";
  - "for total 14 days";
  - "for remainder of pregnancy" and "4-6 weeks postpartum";
  - "monthly" and "each trimester".

### 8.3 Statement neutrality (L3) and guard polarity (L5)

All 146 statements and all 34 ambiguity descriptions were read against their source lines in a separate final pass.

Corrections made before submission:
- **The R069/R070 logic** referenced a fourth condition that did not exist. The checker caught it with E-LOGIC, and it was fixed.
- **One coverage note** gave the wrong line range for the "High-Risk Populations" list. It was rewritten to name the patient-specific risk factor section at 125–138.
- **An independent assertion** first required every exclusion to be negated. That contradicts the §6.1 rule for prohibition records, so the assertion was corrected and now also checks that prohibition exclusions stay positive. No record changed.

## 9. Case contribution

| Case | Contribution of this batch | Evidence |
|---|---|---|
| K-012 | every line of the 585-line source covered (355 analyzed, 230 excluded); citations checked | checker summary, §2 |
| K-013 | one provenance class per record; 46 interpretation conditions each state their basis; no inferred clinical rule | §3, §8 |
| K-014 | two omissions; four undefined terms carried as reference ambiguities | §7 |

## 10. Findings and methodological limitations

Classifications follow SPEC §8.4. No method limitation stops the work; no D-K1b-n decision is requested.

- **M1 (observation, method application).** The topic heading at 161 names two categories ("Asymptomatic Bacteriuria and Acute Cystitis") and is followed directly by a sub-heading. Two choices follow from this:
  - §5.3 ends its scope, so its population is carried by position as one `interpretation` condition that keeps the heading's words.
  - The heading states no connective between the categories, and the records it governs depend on both definitions (R012, R015).

  A reviewer may prefer two conditions with an any-of reading. That would add a structural ambiguity to 23 records. The same position-carrying is used for 214 and 326 (single category).
- **M2 (observation, precedent).** "with", "WITH", "with NO" and "despite" are read as conjunction, following the accepted GBS-R063, GDM-R184 and THY-R236/R251 records.
- **M3 (observation).** R020 "must include" is a required-modality definitional list. Lines 80–81 under the same lead-in ("Often accompanied by", "predominates") are not treated as criteria in any reading.
- **M4 (observation).** The R009 IDSA rule (two consecutive specimens for definitive diagnosis) sits beside single-count definitions (R012, R015). No incompatible action, so no conflict.

**Potential conflicts** (reported, not recorded; §7.14):
- R052 versus R038 (5–7 day courses versus single-dose fosfomycin), reading-dependent.
- R045/R135 versus R037 (all standard agents acceptable versus nitrofurantoin only if no alternatives), reading-dependent.
- R093 versus R096 (continue for the remainder versus discontinue nitrofurantoin at 38 weeks), reading-dependent.
- R041 versus R131 (amoxicillin-clavulanate preferred versus alternative): one action satisfies both.
- R118 versus R144 (24–48 hours versus 48h): a consultation after 48 hours satisfies both.
- R120 versus R146 ("Pyelonephritis with preterm labor" versus "preterm labor with infection").
- R138 versus R038 (fosfomycin without line 183's prerequisite).

**Limitations: what the checker does not prove.** Role, scope, relation basis, the choice of `refines` over `restates`, and statement neutrality are review questions. The source-derived assertions in §11 cover 18 targeted fault classes only. Their expectations were written from the source and protocol by the same analyst, so they are not an independent extraction.

## 11. Verification

All checks were run on the working tree with the records file in place, and again after the commit where the check reads HEAD.

| Check (EXECUTE §6) | Result |
|---|---|
| `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK |
| `check-records.py artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json` | pass (0 problems) |
| `check-records.py` on the GBS, THY and GDM records | pass, pass, pass (unchanged) |
| `check-records.py --self-test` | 89/89 |
| `python3 -I $K/K1b/check-batches.py` | 0 errors |
| `check-batches.py --next` | `review K1b.3` |
| `check-batches.py --scope K1b.3 08d409e… HEAD` | 0 errors, re-run after commit (§12) |
| `python3 $K/check-pack.py` | 0 errors |
| `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean; PASS |

`--controls` output, verbatim:

```
PASS: unmodified copy (positive): exit 0, codes []
PASS: wrong document hash: exit 1, codes ['E-HASH'], expected E-HASH
PASS: excerpt not at its lines: exit 1, codes ['E-EXCERPT'], expected E-EXCERPT
PASS: coverage short of the last line: exit 1, codes ['E-COVER'], expected E-COVER
PASS: pattern not supported by the record: exit 1, codes ['E-PATTERN'], expected E-PATTERN
PASS: definitive logic beside structural readings: exit 1, codes ['E-AMBIG'], expected E-AMBIG
PASS: shared group condition dropped: exit 1, codes ['E-GROUP'], expected E-GROUP
PASS: modality evidence removed: exit 1, codes ['E-CUE'], expected E-CUE
controls: all applicable controls behaved as intended
```

**Independent assertions** (scratch scripts, not committed):
- A structural assertion checks: token replacement, stale IDs, positional attribution phrases, sequential IDs, alternative-to targets as first alternatives, no depends-on and follows to one target, omission shape, condition excerpts on their lines, exclusion polarity (negated in non-prohibitions, positive in prohibitions), cue occurrence, group sizes and declarations, the coverage partition, and the list of uncited analyzed lines.
- A source-derived specification locates records by source line, never by ID. It encodes 18 expectations, one per fault class.

Both pass on the submitted file.

**Semantic fault checks.** Each fault was applied to a temporary copy, then checked with the locked `check-records.py` and with the source-derived specification. The checker was not modified. No temporary copy remains.

| # | Mutation | Checker | Assertion | Manual |
|---|---|---|---|---|
| 1 | combine line 83 IV-then-oral into one record (second record dropped, group dropped) | no | yes (1, 17) | no |
| 2 | remove inherited third-trimester condition from line 206 item (logic adjusted) | yes (E-GROUP) | yes (2) | no |
| 3 | reverse the 'NO signs or symptoms' guard at line 60 | no | yes (3) | no |
| 4 | 'no alternatives' (178) recorded as missing evidence: indication 'alternatives unknown' | no | yes (4) | no |
| 5 | line 76 conjunction replaced by disjunction (pattern updated) | no | yes (5) | no |
| 6 | suppressive criteria list (305-308) closed as any-of | yes (E-TYPE) | yes (6) | no |
| 7 | 'Tachypnea or respiratory distress' flattened into the all-of reading | yes (E-PATTERN) | yes (7) | no |
| 8 | remove line 73 depends-on the cystitis definition (pattern removed) | no | yes (8) | no |
| 9 | TMP-SMX (259) depends-on step-down promoted to unconditional | no | yes (9) | no |
| 10 | line 294 instruction also depends-on the 'treatment successful' classification | no | yes (10) | no |
| 11 | nitrofurantoin first-line regimen (171) made required | no | yes (11) | no |
| 12 | fosfomycin (180) follows the screening culture order (38) | no | yes (12) | no |
| 13 | colony-count comparator ≥ changed to > (line 60 condition) | no | yes (13) | no |
| 14 | recurrence count and episode scope dropped (306) | no | yes (13, 14) | no |
| 15 | test-of-cure anchor 'after completing' replaced by 'after starting' | no | yes (15) | no |
| 16 | summary 'AVOID: Nitrofurantoin' (524) restates the body avoidance (206) | no | yes (16) | no |
| 17 | remove group of the two line-194 records (no excluded gap exists inside any UTI group) | yes (E-DUPCITE) | yes (17) | no |
| 18 | wrong record id in the 'standard agents' ambiguity (names line 177 record, not 178) | no | yes (18) | no |

"Manual" says whether manual semantic inspection was needed to *detect* the mutated file. Every expectation in the specification came from manual semantic analysis of the source. Only the checker column is detection by the locked tool.

**Final confirmations:**
- every line is accounted for once;
- IDs are R001–R146, sequential in file order;
- group IDs are consistent;
- every interpretation states its basis;
- relations carry their source basis;
- citations were verified by the checker;
- no ambiguity was silently resolved;
- §3 counts are the checker's;
- accepted inputs are unchanged (check-protected; GBS, THY and GDM records pass).

## 12. Handoff

Independent review is to be done under K1b/REVIEW.md. K1b.4–K1b.8 stay queued until this batch is accepted. The TRACKER row is set to in-review, and the log records the submission.
