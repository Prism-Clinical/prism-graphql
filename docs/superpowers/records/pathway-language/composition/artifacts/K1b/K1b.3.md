# K1b.3 — UTI in pregnancy (`UTI_Pregnancy_Care_Pathway.txt`)

Status requested: in-review (repair 1 of review F1–F4 and O1, see §13).

> **Record IDs changed in repair 1.** Sections 1–12 are the submission at `5d33a64` and use the submitted IDs (`UTI-R001`–`R146`) and counts, as does the [review](../../reviews/K1b/K1b.3.md). The repaired records are `UTI-R001`–`R149`: one record was inserted at line 17 and two at line 511, so submitted R001–R133 are now R002–R134 and submitted R134–R146 are now R137–R149. §13.2 gives the crosswalk, §13.9 the current counts, and §13.10 the cross-record audits in repaired IDs. Statements in sections 1–12 that the repair made untrue carry a *Superseded* note.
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

*Superseded (repair 1, F1):* lines 16–18 are now analyzed; line 17's attributed USPSTF recommendation is repaired R001 (§13.3). Totals are now 358 analyzed / 227 excluded.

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

*Superseded in part (repair 1):* the rows for line 511 (R132/R133), line 504 (R129), lines 409–421 (R119/R120) and the 16–18 exclusion are replaced by §13.4–§13.6 and §13.10.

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

- *Superseded wording (repair 1, O1):* the heading does contain a connective word, 'and'; see §13.7 for the corrected explanation. The modelling choice is unchanged.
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

## 13. Repair 1 (2026-12-17): review F1–F4 and O1

Review commit `2e65030c8048462b596f88363f1e35d550ece84c` (changes-requested at `5d33a64`). Repair claim `9792e95` at that review commit. Method unchanged: PROTOCOL.md r2, `k1-records/2`, locked checker. In this section, IDs written `old R…` are submitted IDs and plain `R…` are repaired IDs.

### 13.1 Reproduction against the submitted records (`5d33a64`)

| Finding | Reproduction | Expected correction |
|---|---|---|
| F1 | Coverage `[16, 18]` is `excluded`, `rationale-evidence`. Line 17's first sentence reads "The U.S. Preventive Services Task Force (USPSTF) issues a Grade B recommendation for universal screening with urine culture at the first prenatal visit." That is an action (screening), a method (urine culture) and a time (first prenatal visit). No record cites line 17. Old R001 (line 34) is the first recorded occurrence. | Analyze 16–18. Record the line-17 recommendation as the first occurrence. Leave the outcome statistics and the ACOG/IDSA concordance sentence unrecorded. Link 34 and 149 under §8.2. |
| F2 | Old R132 and R133 (line 511) each have one condition, `first trimester`. Old R132's qualifier-scope readings carry text only. Old R133 keeps "(use only if no alternatives)" in its statement only. With the trimester fixed, flipping alternatives present/absent changes nothing in either record. | Keep the avoidance. Add separate use-restriction records with `alternatives available` as an exclusion, negated. Nitrofurantoin is restricted in every reading; TMP-SMX only under the reading in which the parenthetical covers it. |
| F3 | Old R120 c7 is `complex medical comorbidities (diabetes, renal disease)`, one atom. Its readings are `… or c7` / `… and c7`. Diabetes and renal disease are not separate conditions, and no reading distinguishes examples from defining criteria. | Category and the two findings become separate conditions. Readings: category only / both findings / either finding, crossed with the outer any/all list. |
| F4 | Old R129 statement: "Acute pyelonephritis: then oral antibiotics for total 14 days ('Action: …')". Read without the quotation, it assigns the 14 days to the oral therapy, but its own qualifier-scope ambiguity keeps the IV-plus-oral total open. The actionTiming text "for total 14 days" sits beside it. Old R128/R129's ambiguity description cited line 254 inside the reading text. | A statement that names the oral step and does not assign the duration. ActionTiming that says its scope is open. A description that does not lean on line 254. |
| O1 | Old R032 note and §10 M1: "states no connective between them". Line 161 reads "Treatment of Asymptomatic Bacteriuria and Acute Cystitis", which contains "and". | Correct the wording and explain the difference between topic-level and patient-level "and". Keep the single interpretation condition and add no new structural ambiguity. |

### 13.2 ID crosswalk (old → new)

| Submitted IDs | Repaired IDs | Change |
|---|---|---|
| — | R001 | new: line 17 USPSTF recommendation (F1) |
| old R001–R133 | R002–R134 | +1 (mechanical, except the records listed in §13.8) |
| — | R135, R136 | new: line 511 use restrictions, TMP-SMX and nitrofurantoin (F2) |
| old R134–R146 | R137–R149 | +3 (mechanical) |

No submitted ID was dropped. Every relation, group note, ambiguity description and note was regenerated from source-location keys, so references follow the requirement rather than the number. Groups keep their IDs (G01–G34). G30 (line 508 first-trimester summary) now has six members: R131–R136.

Review IDs used in the findings map as follows:
- R007 → R008; R009 → R010; R012 → R013;
- R032 → R033; R035 → R036; R037 → R038; R042 → R043; R043 → R044;
- R064 → R065; R068 → R069;
- R093 → R094; R110 → R111;
- R117 → R118; R119 → R120; R120 → R121;
- R123 → R124; R128 → R129; R129 → R130;
- R132 → R133; R133 → R134; R146 → R149.

### 13.3 F1: the line-17 recommendation

**Coverage.** `[16, 18]` is now `analyzed` (a mixed segment, §3). The segment contains:
- line 16, an organizational heading;
- line 17, sentence 1: the recommendation, recorded;
- line 17, sentence 2: outcome evidence (pyelonephritis incidence 20-35% → 1-4%), left unrecorded (§2);
- line 17, sentence 3: "ACOG and IDSA provide concordant recommendations". It attributes the recommendation to two more bodies without adding content, so it is left unrecorded and named in R001's note;
- line 18, blank.

**R001 (new).**
- Statement: the verbatim first sentence, keeping the USPSTF attribution and grade.
- Modality: `recommended`, cue "recommendation" (not in the §4 table; closest "recommend(s/ed)"; reported).
- `actionTiming` "at the first prenatal visit"; no conditions ("universal" is the plan's whole population).

This is the same treatment as the attributed IDSA recommendation at line 44 (R010, recommended, cue "recommends", attribution kept in the statement).

**Screening occurrences in source order (§8.2).**

| Line | Record | What it states | Relation | Why not `restates` |
|---|---|---|---|---|
| 17 | R001 | USPSTF Grade B recommendation: universal screening with urine culture at the first prenatal visit (recommended) | first occurrence | — |
| 34 | R002 | plan's "should": screen for ASB with urine culture at the first prenatal visit, optimally 12–16 weeks or at initial presentation if later | `refines` R001 | adds the target (ASB), the 12–16 week preference and the late-presentation fallback |
| 34 | R003 | "must use quantitative urine culture … clean-catch midstream" | `refines` R002 (unchanged) | adds the method (required) |
| 149 | R026 | "Universal screening at first prenatal visit" (mitigation list, instructed) | `refines` R001 (was old R001, now R002) | modality differs (instructed vs recommended) and it omits the urine-culture method. It repeats line 17's wording "universal screening … at the first prenatal visit", so it is linked to the first occurrence. |

Distinct records rise by one, as the source-order analysis requires: no occurrence is fully covered by an earlier one with the same modality.

### 13.4 F2: line 511, avoidance and restriction on use

> *Superseded by §15 (repair 3, r3 method): R135 and R136 are `instructed` with a negated prerequisite, and R135 is absent under the narrow reading.* *Superseded in part by §14 (repair 2).* The re-review (`8a45091`) found that R135's second reading yields a TMP-SMX permission, and that "use is permitted" in the polarity discussion below derives permission from a satisfied necessary condition. §14 shows that the locked method cannot represent this line faithfully and submits a blocker.

Source: "- Avoid when possible: TMP-SMX, Nitrofurantoin (use only if no alternatives)" under "First Trimester:" (line 508).

The line is split (§5.1) into two agents × two modalities, all in G30 with the shared citation 508 "First Trimester":

| Record | Modality (cue) | Conditions | Logic |
|---|---|---|---|
| R133 avoid TMP-SMX when possible | discouraged ("Avoid") | c1 first trimester | `c1` |
| R134 avoid nitrofurantoin when possible | discouraged ("Avoid") | c1 first trimester | `c1` |
| R135 permissible use of TMP-SMX | permitted ("only if") | c1 first trimester; c2 alternatives available (exclusion) | qualifier-scope (structural): parenthetical covers both agents `c1 and not c2` / covers nitrofurantoin only `c1` |
| R136 nitrofurantoin may be used only if no alternatives | permitted ("only if") | c1 first trimester; c2 alternatives available (exclusion) | `c1 and not c2` |

**Why these records.**
- **"Avoid when possible" is kept as worded** on both agents and carries only the trimester. The source gives no condition for "when possible", and the absence of alternatives is never a reason to avoid.
- **The parenthetical** states when use is permissible: a different modality from "Avoid", so separate records.
- **Nitrofurantoin.** The parenthetical directly follows "Nitrofurantoin", so it restricts nitrofurantoin in every reading (§5.1 rule 2).
- **TMP-SMX.** Whether the restriction also reaches TMP-SMX is open (§5.1 rule 3). R135 therefore carries the open scope as a structural qualifier-scope ambiguity (§5.1 rule 4). Under the second reading R135 carries the trimester alone: the line places no alternatives condition on TMP-SMX use, and the avoidance R133 is its only constraint.
- **Modality.** "use only if" is not a §4 cue. The closest listed synonym is "acceptable", as in R038 ("Acceptable in first/second trimester only if no alternatives", permitted). The body's R043/R044 ("Use ONLY if …") are `instructed`; §13.14 flags this difference for review.
- **Relations.**
  - R133 refines R045 (line 196).
  - R136 refines R043 (line 195).
  - R135 → R044 holds in the first reading only, so it is described in R135's ambiguity, not recorded (§9).
  - R134 has no body counterpart worded "avoid … when possible".

**Polarity, trimester fixed (first trimester true).** Evaluated by machine from the records' logic:

| Record | Modality | Reading | Logic | Alternatives available | No alternatives |
|---|---|---|---|---|---|
| R133 | discouraged | definitive | `c1` | applies | applies |
| R134 | discouraged | definitive | `c1` | applies | applies |
| R135 | permitted | the parenthetical covers TMP-SMX and nitrofurantoin | `c1 and not c2` | does not apply | applies |
| R135 | permitted | the parenthetical covers nitrofurantoin only | `c1` | applies | applies |
| R136 | permitted | definitive | `c1 and not c2` | does not apply | applies |

How the representation keeps the distinctions:
- With alternatives available, use is not permitted for nitrofurantoin in any reading, nor for TMP-SMX under the first reading.
- With no alternatives, use is permitted.
- The avoidance is the same in both columns: absence of alternatives is never a trigger to avoid.
- The second reading of R135 keeps TMP-SMX use free of an alternatives condition.

**Pattern effect.**
- R136: `exclusions-contraindications` and `conjunctions-alternatives` (definitive).
- R135: both are reading-dependent.
- R133/R134: `temporal-conditions` only.
- Old R132's text-only qualifier-scope ambiguity is gone; R133's conditions do not change by reading.

### 13.5 F3: line 421 and the parenthetical audit

**R121 (old R120).**
- c7 complex medical comorbidities;
- c8 diabetes;
- c9 renal disease;
- c1–c6 unchanged.

One structural enumeration ambiguity, six readings: the outer list (any/all, unchanged) crossed with the inner parenthetical:
- **illustrative:** the category is the criterion, `c7`;
- **defining, both needed:** `(c8 and c9)`;
- **defining, either suffices:** `(c8 or c9)`.

The category and its named findings never appear in the same reading, so neither becomes a concurrent mandatory criterion. This follows the accepted line-250 treatment in R065 (old R064: together / either / examples) and the K1b.2 F5 repair (nested combination kept open inside one structural ambiguity). No reading is preferred.

**Audit of analogous parentheticals, slashes and inner lists** (every analyzed line with a parenthetical or slash that carries a condition):

| Line | Text | Classification | Treatment |
|---|---|---|---|
| 67 | "Dysuria (painful urination)" | gloss of one finding | one condition (unchanged) |
| 72, 497 | "(no fever, no flank pain)" | distinct findings defining "systemic signs" | separate negated conditions (unchanged) |
| 78 | "≥38.0°C (100.4°F)" | threshold parameter (unit equivalent) | one condition (unchanged) |
| 176, 205, 517, 521 | "(38-42 weeks …)", "(Before 38 Weeks)" | threshold / parameter of a period | one condition (unchanged) |
| 178 | "first/second trimester" | alternative values of one attribute | one condition (unchanged) |
| 250 | "Clinical improvement (decreased flank pain, stable vital signs)" | unresolved combination: examples or defining | three readings (accepted; unchanged) |
| 295 | "Persistent bacteriuria (non-negative culture)" | gloss of one finding | one condition (unchanged) |
| 329 | "each trimester (second and third trimester)" | parameter of the action's timing | actionTiming (unchanged) |
| 390, 391 | "(HR >100 bpm)", "(SBP <90 mmHg)" | thresholds | one condition each (unchanged) |
| 392, 412, 425 | "X or Y" inside a list item | distinct findings with a stated "or" | separate conditions, inner `or` (unchanged) |
| 395 | "Inability to tolerate oral intake (severe nausea/vomiting)" | gloss of one finding: states its manifestation; not a list of members of a category | one condition (unchanged; review question §13.14) |
| 404, 405 | "renal or perinephric abscess", "urinary tract obstruction" | alternative values of one attribute (location) | one condition (unchanged) |
| **411** | "Multi-drug resistant organisms (ESBL, carbapenem-resistant)" | **unresolved combination: a category followed by a list of two distinct kinds, the same structure as 421** | **repaired: R120 c3 category, c4 ESBL, c5 carbapenem-resistant; inner illustrative / both / either crossed with outer any/all (6 readings)** |
| 414 | "Unusual or atypical organisms" | two near-synonymous descriptors of one finding | one condition (unchanged) |
| **421** | "Complex medical comorbidities (diabetes, renal disease)" | unresolved combination (F3) | repaired as above |
| 502 | "flank pain/CVA tenderness" | slash: `or`/`and` open | readings (unchanged) |
| 511 | "TMP-SMX, Nitrofurantoin" | two agents | split (F2) |

Line 411 shows the same violation as F3: a category with a parenthetical list of distinct members, combined into one atom. It is repaired in the same way. Line 395 is a different structure (one finding and its manifestation), so it is not changed and is listed for review.

### 13.6 F4: line 504 duration scope

**R130 (old R129).**
- Statement: "Acute pyelonephritis: the oral step ('then oral') of 'Action: Hospitalize, IV antibiotics, then oral for total 14 days'."
  - Read without its quotation, it names only the oral step and makes no claim about duration.
  - It is true under both readings: the 14-day total counts IV + oral, or the oral therapy only.
- ActionTiming text: "'for total 14 days' (whether the total counts the IV antibiotics is open; see ambiguity)".
- Refines-note to R025: "adds 'for total 14 days', whose scope is open".

**R129 (old R128), the IV step.** The statement was already neutral. Both records' qualifier-scope description now reads: "Line 254 ('Total Duration: 14 Days IV + Oral') is a different statement about the step-down regimens and does not settle line 504." The earlier parenthetical "(as line 254 … states)" sat inside the description of the IV-inclusive reading and could be read as support for it.

R128 (hospitalize) carries no duration.

### 13.7 O1: line 161 heading

The heading "Treatment of Asymptomatic Bacteriuria and Acute Cystitis" contains the word "and". That "and" joins the names of two topics the section treats. Three things must be kept apart:
1. **A heading naming two topics.** The section is about both categories.
2. **A patient-level conjunction.** A record applies only to a patient with both diagnoses.
3. **A patient-level disjunction.** Either diagnosis suffices.

The heading alone establishes neither 2 nor 3. The records therefore keep one `interpretation` condition with the heading's words, carried by position (§5.3, §11), and no new structural ambiguity is added across the 23 records.

The corrected explanation is in the population note (R033, the record that carries it; it applies to every record with the "section topic, line 161" condition) and replaces the M1 wording (§10, marked superseded).

### 13.8 Semantic changes (beyond renumbering)

Machine comparison of each submitted record with its repaired counterpart:
- the record is renumbered through the crosswalk;
- matching is by source-location key, not ID;
- fields are compared after the ID mapping.

Of 146 submitted records, 133 differ only by renumbered IDs. Three records are new. The 13 changed records:

| Repaired (submitted) | Fields | Change | Finding |
|---|---|---|---|
| R001 (new) | all | line-17 recommendation | F1 |
| R002 (old R001) | relations, notes | `refines` R001; note no longer says 16–18 is excluded | F1 |
| R026 (old R025) | relations, notes | `refines` R001 (was old R001 = line 34) | F1 |
| R033 (old R032) | notes | heading-"and" explanation | O1 |
| R006, R007 (old R005, R006) | statement | "Order: LOINC …" → "Item of 'Order the following tests:': LOINC …". The old wording presupposed the reading in which each code is a separately orderable test. | Audit E (same L3 class as F4) |
| R100, R101 (old R099, R100) | statement | "urine culture monthly ('monthly or as symptoms warrant')" → "urine culture, 'monthly' term of 'Urine culture monthly or as symptoms warrant'" (and the 'as symptoms warrant' term). The old leading assertion presented each schedule as the instruction, although the alternatives reading is open (K1b.2 R175/R176 lesson). | Audit E (same L3 class as F4) |
| R120 (old R119) | conditions, ambiguities | line 411 category + ESBL + carbapenem-resistant; 6 readings | F3 audit |
| R121 (old R120) | conditions, ambiguities | line 421 category + diabetes + renal disease; 6 readings | F3 |
| R129 (old R128) | ambiguities | description no longer leans on line 254 | F4 |
| R130 (old R129) | statement, actionTiming, ambiguities, relations (note) | neutral oral-step statement and timing | F4 |
| R133 (old R132) | ambiguities (removed), notes | avoidance only; the open scope moved to R135 | F2 |
| R134 (old R133) | statement, notes, relations | avoidance only; `refines` R043 moved to R136 | F2 |
| R135, R136 (new) | all | use restrictions | F2 |

Coverage: `[16, 18]` excluded → analyzed. Groups: only G30's membership grew. Group notes changed by renumbering only.

### 13.9 Current counts (repaired records)

Checker summary, verbatim:

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json: 149 records (149 not restating), 262 conditions, 34 groups, 12 records with modalitySource
  record provenance: {'explicit': 147, 'unstated-clinical': 2}
  condition provenance: {'explicit': 216, 'interpretation': 46}
  patterns (records, certain): {'alternative-recommendations': 21, 'completion-of-earlier-actions': 14, 'conditional-follow-up': 8, 'conjunctions-alternatives': 54, 'dependent-decisions': 80, 'exclusions-contraindications': 18, 'missing-source-information': 2, 'multiple-indications': 5, 'other': 4, 'provider-judgment': 3, 'repeated-assessment': 10, 'required-prerequisites': 5, 'shared-evidence': 16, 'temporal-conditions': 85}
  reading-dependent patterns (records): {'conjunctions-alternatives': 8, 'exclusions-contraindications': 1, 'multiple-indications': 9}
  ambiguities by kind: {'enumeration (structural)': 16, 'modality': 2, 'qualifier-scope': 2, 'qualifier-scope (structural)': 4, 'reference': 10}
RESULT: pass (0 problems)
```

Recomputed directly from both files:

| Measure | Submitted (`5d33a64`) | Repaired |
|---|---|---|
| Records / distinct (not restating) | 146 / 146 | 149 / 149 |
| Conditions (every reading / some readings only) | 254 (248 / 6) | 262 (249 / 13) |
| Condition provenance | explicit 208, interpretation 46 | explicit 216, interpretation 46 |
| Record provenance | explicit 144, unstated-clinical 2 | explicit 147, unstated-clinical 2 |
| Groups / records with modalitySource | 34 / 12 | 34 / 12 |
| Omission records | 2 | 2 |
| Coverage analyzed / excluded lines | 355 / 230 | 358 / 227 |
| Ambiguities (structural) | 34 (19) | 34 (20) |
| Ambiguities by kind | enumeration (structural) 16, modality 2, qualifier-scope 3, qualifier-scope (structural) 3, reference 10 | enumeration (structural) 16, modality 2, qualifier-scope 2, qualifier-scope (structural) 4, reference 10 |
| Relations | about 2, alternative-to 13, depends-on 107, exception-to 6, follows 8, refines 57, shares-evidence-with 9 | about 2, alternative-to 13, depends-on 107, exception-to 6, follows 8, refines 58, shares-evidence-with 9 |
| Modalities | definitional 16, discouraged 14, instructed 74, not-required 1, permitted 15, recommended 14, required 10, unspecified 2 | definitional 16, discouraged 14, instructed 74, not-required 1, permitted 17, recommended 15, required 10, unspecified 2 |

| Pattern | Definitive: submitted → repaired | Reading-dependent: submitted → repaired |
|---|---|---|
| multiple-indications | 5 → 5 | 9 → 9 |
| conjunctions-alternatives | 53 → 54 | 7 → 8 |
| required-prerequisites | 5 → 5 | 0 → 0 |
| exclusions-contraindications | 17 → 18 | 0 → 1 |
| mixed-evidence-scope | 0 → 0 | 0 → 0 |
| shared-evidence | 16 → 16 | 0 → 0 |
| dependent-decisions | 80 → 80 | 0 → 0 |
| temporal-conditions | 82 → 85 | 0 → 0 |
| provider-judgment | 3 → 3 | 0 → 0 |
| conditional-follow-up | 8 → 8 | 0 → 0 |
| repeated-assessment | 10 → 10 | 0 → 0 |
| completion-of-earlier-actions | 14 → 14 | 0 → 0 |
| alternative-recommendations | 21 → 21 | 0 → 0 |
| conflicting-recommendations | 0 → 0 | 0 → 0 |
| missing-source-information | 2 → 2 | 0 → 0 |
| other | 4 → 4 | 0 → 0 |

The reading-dependent column is never added into the definitive one. Changes: `temporal-conditions` +3 (R001 timing; R135/R136 trimester); `exclusions-contraindications` +1 definitive (R136) and +1 reading-dependent (R135); `conjunctions-alternatives` +1 definitive (R136) and +1 reading-dependent (R135).

### 13.10 Cross-record regression audits (repaired IDs)

**A. Mixed-content exclusions.** Every excluded segment was scanned for modal or instruction words. Each hit was then read in context:

| Hit | Why the segment stays excluded |
|---|---|
| 14 "necessitating careful antibiotic selection" | population-level consequence of resistance data, no patient-level action; the instructions are at 191–212 |
| 141–146 "Without treatment of ASB … if untreated" | progression statistics |
| 217–222 "Reasons for admission" (need for IV hydration, monitoring for complications) | rationale for 216 (R056); adds no condition or action of its own |
| 363 "Usually reversible with appropriate treatment" | outcome statement |
| 383 "requiring ICU admission" | mortality statistic |
| 467–481 "First-Line Oral Antibiotics", "Second-Line/Alternative Agents" | code-table labels (terminology) |
| 541–546 "Recommendations", "Grade B recommendation", "Strong recommendation …" | reference titles and grades inside the reference list |
| 585 "should be verified against current code sets" | program-level implementation statement, not patient-level (§2) |

Only 16–18 contained an active recommendation (F1).

**B. Restriction preservation.** Every analyzed occurrence of only if / unless / except / avoid / contraindicated / no alternatives / no appropriate / when possible / not recommended / discontinue was mapped to its records:

| Line | Wording | Where it survives in structure |
|---|---|---|
| 175–177 | CRITICAL CONTRAINDICATIONS, Avoid | R036 c3 at term, R037 c3 G6PD (exclusion, positive in a discouraged record); modality ambiguity |
| 178 | only if no alternatives | R038 c4 alternatives available, `not c4` |
| 195 | ONLY if no appropriate alternatives | R043/R044 c3, `not c3` |
| 196 | Avoid … when possible | R045 c2 first trimester (exclusion); "when possible" in the statement |
| 205 | AVOID at term | R050/R051 c3 (exclusion) |
| 210, 211 | NOT recommended, Avoid | R052, R054 (no condition: the plan's population) |
| 229 | Avoid peripartum | R058 c2 (exclusion) |
| 262 | only if culture-directed and no alternatives | R069 c2 prerequisite, c3 `not c3` in both readings |
| 263 | Avoid in first trimester and at term | R070/R071 c2 (exclusion) |
| 315 | Discontinue at 38 weeks (avoid at term) | R097 actionTiming; "(avoid at term)" is the stated reason |
| 342 | Avoid holding urine | education content (R114) |
| 511 | Avoid when possible; use only if no alternatives | R133–R136 (§13.4) |
| 524 | AVOID | R144/R145 |

No other restriction is present only in prose.

**C. Polarity.** Every negated condition was checked against its action:
- In permissions and instructions, the absence of alternatives (R038, R043, R044, R069, R136; R135 in one reading) and the absence of symptoms or signs (R013, R014, R018, R123, R125) are exclusions with `not`.
- In discouraged records, the condition that makes the avoidance apply is a positive exclusion (R036, R037, R045, R050, R051, R058, R070, R071).
- No missing-evidence state is recorded as `not X`.
- The waiver R081 is `not-required`.

An independent assertion checks that no prohibition-type exclusion is negated and no other exclusion is left positive.

*Observation, not changed:* the summary avoid records R133, R134, R144 and R145 carry their heading period (508 "First Trimester", 521 "At Term (38-42 Weeks)") as an **indication**. The body records R045 and R050/R051 cite the period from the item or lead-in as an **exclusion**. The logic is positive either way, so no reading changes. Only `exclusions-contraindications` differs, which keeps these records out of that pattern. This was the submitted treatment, was not raised by the review, and is not the polarity defect of F2, so it is reported for review (§13.14) rather than repaired.

**D. Nested enumerations.** §13.5. Only line 411 needed the F3 repair.

**E. Statement neutrality.** Each statement of the 34 records carrying an ambiguity was read without notes or quotation, against every reading:
- R130 was rewritten (F4).
- R006/R007 and R100/R101 were rewritten (§13.8).
- The others hold in every reading. Enumeration statements list the items with semicolons. R053 "Use 5-7 day courses." is true in both readings. R070/R071 name only the period. R094 "continue for remainder of pregnancy" keeps "Continue". R046/R138, R079 and R088 quote the undefined term. R135 states that the scope is open.

**F. Timing scope.** Durations and intervals on coordinated or sequential actions were reviewed:
- 83 "initially / then" (R024/R025): per action.
- 254 "Total Duration: 14 Days IV + Oral" (R066–R068): stated on the heading.
- 259–263 (R069–R071): the 14-day total is described in the qualifier-scope ambiguity, not attached.
- 311 (R094/R095): separate modalities.
- 322 (R100/R101): split.
- 504 (R128–R130): F4.
- 231–233 (R059): one combined regimen with per-component intervals.

No other timing is attached to a coordinated action whose scope is open.

**G. Referential integrity.** IDs are assigned from source-location keys, and relation targets are resolved from the same keys. After generation, a source-derived check locates records by line, not ID, and confirms the expected target lines:
- 17 ← 34 (refines);
- 17 ← 149 (refines);
- 60 ← 62 (depends-on);
- 65 ← 73 (depends-on);
- 195 ← 511 (nitrofurantoin restriction);
- 295 ← 298–301;
- every `follows` pair against a source-derived allow-list.

The structural assertion confirms there are no stale or unknown IDs in any note, description or relation. The 13 changed records and 133 renumbered records are listed in §13.8.

**H. Change isolation.** See §13.8. Mechanical renumbering touched 133 records (IDs in their relations, notes and descriptions only). Substantive changes touched 13 records, 3 new records, 1 coverage segment and 1 group's membership. Every substantive change maps to F1, F2, F3 (including the line-411 instance), F4, O1 or audit E.

### 13.11 Targeted fault verification

Each fault was applied to a temporary copy in the scratch directory, then checked with the locked `check-records.py` (unmodified) and with the source-derived specification. The specification locates records by source line and evaluates their logic. No temporary copy remains.

| # | Mutation | Checker | Source-based assertion | Manual |
|---|---|---|---|---|
| 1 | re-exclude the line-17 recommendation (segment 16-18 back to rationale-evidence, record removed, links dropped) | no | yes (R1; R5) | no |
| 2 | line-34 screening link to the line-17 occurrence lost after renumbering (refines removed) | no | yes (R1; R5) | no |
| 3 | drop the no-alternatives condition from the nitrofurantoin use record | no | yes (R2) | no |
| 4 | reverse its polarity (use when alternatives are available) | no | yes (R2) | no |
| 5 | TMP-SMX restriction definitive in every reading | yes (E-AMBIG) | yes (R2) | no |
| 6 | nitrofurantoin restriction removed from a reading (nitrofurantoin use record given the TMP-SMX readings) | no | yes (R2) | no |
| 7 | diabetes and renal disease collapsed back into one criterion | yes (E-AMBIG) | yes (R3) | no |
| 8 | category-only (illustrative) reading dropped at line 421 | yes (E-LOGIC) | yes (R3) | no |
| 9 | an outer consultation-list reading dropped at line 421 (the all-indications readings) | yes (E-PATTERN) | yes (R3) | no |
| 10 | original R129 duration assertion reintroduced | no | yes (R4) | no |
| 11 | stale relationship to a valid but wrong id (line-34 refines -> UTI-R003, the line-38 order) | no | yes (R1; R5) | no |
| — | unmodified repaired copy | pass | pass | — |

Four faults are caught by the locked checker (5, 7, 8, 9). All 11 are caught by the source-based semantic checks. Those checks were written by the executor from the source and protocol: they are not an independent review and do not replace one. The 18 checks of the submission (§11), re-run inside the same specification, still pass on the repaired file.

### 13.12 Verification

| Check (EXECUTE §6) | Result |
|---|---|
| `check-records.py --corpus-hashes` | 10 OK |
| `check-records.py` repaired UTI records | pass (0 problems) |
| `check-records.py` GBS, THY, GDM records (unchanged) | pass, pass, pass |
| `check-records.py --self-test` | 89/89 |
| `check-batches.py --controls` UTI records | output below |
| `check-batches.py` | 0 errors |
| `check-batches.py --next` | `review K1b.3` |
| `check-batches.py --scope K1b.3 2e65030c… HEAD` | 0 errors; re-run after commit |
| `python3 $K/check-pack.py` | 0 errors |
| `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean; PASS |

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

### 13.13 Source grounding of each claim added in this repair

| Claim | Source |
|---|---|
| line 17 states a recommendation with action, method and time | 17: "issues a Grade B recommendation for universal screening with urine culture at the first prenatal visit" |
| outcome sentence and concordance sentence add no action | 17: "This is based on evidence that treating … reduces pyelonephritis incidence from 20-35% to 1-4%." / "… provide concordant recommendations." |
| line 34 adds the target, the preference and the fallback | 34: "for asymptomatic bacteriuria", "optimally at 12-16 weeks gestation or at initial presentation if later" |
| line 149 repeats line 17's wording | 149: "Universal screening at first prenatal visit" |
| line 511 is under the first-trimester heading | 508: "First Trimester:" |
| the parenthetical directly follows nitrofurantoin | 511: "Nitrofurantoin (use only if no alternatives)" |
| line 421 is a category with two named findings | 421: "Complex medical comorbidities (diabetes, renal disease)" |
| line 411 has the same structure | 411: "Multi-drug resistant organisms (ESBL, carbapenem-resistant)" |
| line 395's parenthetical is not a member list | 395: "Inability to tolerate oral intake (severe nausea/vomiting)" |
| line 254 is a different statement | 254: "Oral Step-Down Regimens (Total Duration: 14 Days IV + Oral)" |
| line 161 contains "and" | 161: "Treatment of Asymptomatic Bacteriuria and Acute Cystitis" |

### 13.14 Remaining limitations and review questions

> *Superseded in part by §14.* Item 1 is confirmed as a method limitation (§14.3, `## Blocker`). Item 2 is answered in §14.6. Item 4 (O2) is resolved in §14.7. The sentence "No method limitation was triggered" no longer holds.

1. **R135 second reading.** Under the reading in which the parenthetical covers nitrofurantoin only, R135 carries the trimester alone and its statement says the scope is open. A reviewer may prefer that the TMP-SMX use restriction be described rather than recorded in that reading. The protocol has no device for a record that exists in one reading only; the structural qualifier-scope is the closest form §5.1 rule 4 provides.
2. **Modality of R135/R136.** These are `permitted` (cue "only if", closest "acceptable", as R038). The body's "Use ONLY if" records R043/R044 and R069 are `instructed`. Both are defensible. The choice affects only modality counts.
3. **Line 395** is kept as one condition (§13.5).
4. **Summary avoid records** R133, R134, R144 and R145 carry the heading period as an indication, not an exclusion (§13.10 C). Unchanged.
5. **R001's cue** "recommendation" and R135/R136's "only if" are outside the §4 table (reported).
6. **Line 411** was repaired as an additional instance of the F3 violation. Line 414 "Unusual or atypical organisms" is kept as one condition.
7. **The semantic checks** in §13.11 are the executor's own. Independent review remains required.

No method limitation was triggered and no `D-K1b-n` is raised.

### 13.15 Handoff

Independent re-review of K1b.3 under K1b/REVIEW.md. K1b.4–K1b.8 stay queued. The TRACKER row is set to in-review, and the log records the repair submission.

## 14. Repair 2 (2026-12-17): re-review F2 and O2 — blocker requested

> *Historical (superseded by §15).* This round submitted a blocker under PROTOCOL r2. The blocker was confirmed at `e8504fb`, and K1a r3 was accepted at `164c31b`. §14.3's "cannot represent" conclusion applies to r2 only; §15 implements the repair under r3.

Re-review `8a45091b` (of repair 1, `10703b4`). Repair 2 claimed at `e339296`; repair base `8a45091ba1d1f0a94a51d7e688dcbb220dbbc67a`. F1, F3, F4 and O1 were resolved in the re-review and are untouched here: **the records file is byte-identical to `10703b4`**. This repair:

- reproduces F2;
- shows that the locked method (PROTOCOL r2, `k1-records/2`, `check-records.py`) cannot represent line 511 faithfully;
- submits a blocker (README §7, EXECUTE §7; `## Blocker` below);
- resolves O2 by explanation, with no record change.

IDs are repair-1 IDs throughout.

### 14.1 Source and facts each reading must preserve

Line 511, under "First Trimester:" (line 508) in the quick reference that starts at line 483:

> - Avoid when possible: TMP-SMX, Nitrofurantoin (use only if no alternatives)

The trailing parenthetical follows the last of two listed agents. Its scope is open (§5.1 rule 3): it covers both agents (reading A) or nitrofurantoin only (reading B).

| Fact | Reading A | Reading B |
|---|---|---|
| TMP-SMX: "avoid when possible", first trimester (discouraged) | holds | holds |
| Nitrofurantoin: "avoid when possible", first trimester (discouraged) | holds | holds |
| Nitrofurantoin: use only if no alternatives, first trimester (necessary condition on use) | holds | holds |
| TMP-SMX: use only if no alternatives, first trimester (necessary condition on use) | holds | **the clause says nothing**: no TMP-SMX use instruction, permission or restriction |

The four kinds of statement must stay distinct:
- A, explicit permission: "acceptable" (R038, line 178).
- B, a necessary condition on use: "use only if".
- C, discouragement: "avoid when possible".
- D, no statement.

A satisfied necessary condition is not a permission. The absence of a restriction is not a permission. The absence of alternatives is never a reason to avoid.

### 14.2 F2 reproduced (before any change)

From R133–R136 at `10703b4`. R135 is `permitted`, cue "only if". Its conditions are c1 "first trimester" (indication) and c2 "alternatives available" (exclusion). Its readings are A `c1 and not c2` and B `c1`. R136 is `permitted` (cue "only if") with logic `c1 and not c2`.

Machine evaluation, first trimester true. The expected columns are written from §14.1 and the source. The actual columns come from the structured fields.

## Matrix: expected (source) vs current records (10703b4), first trimester true

| Reading | Alternatives available | TMP-SMX expected | TMP-SMX R135 actual | Nitrofurantoin expected | R136 actual | Match |
|---|---|---|---|---|---|---|
| both agents | yes | restriction applies, condition unmet | record present, logic false | restriction applies, condition unmet | record present, logic false | yes |
| both agents | no | restriction applies, condition met | permitted record applies | restriction applies, condition met | permitted record applies | yes |
| nitrofurantoin only | yes | no restriction from this clause | permitted record applies | restriction applies, condition unmet | record present, logic false | NO |
| nitrofurantoin only | no | no restriction from this clause | permitted record applies | restriction applies, condition met | permitted record applies | NO |

## Read-once check: 17460 logic expressions over 1-4 conditions (each condition at most once); unsatisfiable: 0

| Candidate (applied to R135 on a temporary copy) | Checker | Codes |
|---|---|---|
| unmodified (control) | exit 0 | pass |
| reading B carries no logic (empty reading) | exit 1 | E-AMBIG |
| reading B logic 'c1 and not c1' (impossible) | exit 1 | E-LOGIC |
| modality instructed, trimester-only reading B kept | exit 0 | pass |
| non-structural ambiguity, record-level logic 'c1 and not c2' | exit 1 | E-PATTERN |
| R135 removed (TMP-SMX restriction left to prose) | exit 0 | pass |
| parenthetical folded into avoidance R133 (avoid only when alternatives) | exit 1 | E-PATTERN |

How to read the evidence above:

- **Matrix.** The "Match" column compares applicability only. In reading B, R135 makes TMP-SMX use applicable whether or not alternatives exist, which reproduces the reviewer's counterexample. In the reading-A rows, the record structure has the right shape. However, `permitted` derives a permission from a satisfied "only if", and "only if" is not a §4 permission cue (§14.6).
- **Candidate table.** Each candidate was applied to R135 on a temporary copy. The non-structural and folded candidates fail only `E-PATTERN`, because their patterns were not recomputed. With recomputed patterns the checker would accept them; §14.4 rejects them on semantics. No temporary copy remains.

### 14.3 Why the locked method cannot represent reading B

1. **One record per action** (§2: "one action … one combination of conditions … one modality"; §5.1). The TMP-SMX restriction and the nitrofurantoin restriction are different actions, and the body splits them the same way (R043/R044, line 195). The TMP-SMX restriction therefore needs its own record.
2. **An open scope becomes per-reading logic** (§5.1 rule 4, §9). A structural ambiguity requires that "every reading carries its own `logic`" and that "the record carries no record-level `logic`" (`records.schema.md`; checker `E-AMBIG`).
3. **Logic is read-once** (§6.4: "each condition appears exactly once" at record level; per reading, "references existing conditions at most once each"; checker `E-LOGIC`). Such an expression uses `and`, `or`, `not` and parentheses over distinct conditions, with no constants. It is always satisfiable: the evidence above enumerates all 17,460 forms over one to four conditions and finds 0 unsatisfiable.
4. **No other device exists.**
   - A reading without logic is rejected (`E-AMBIG`).
   - A contradiction is rejected (`E-LOGIC`).
   - A condition that is not in the source would be a fabricated condition (§11).
   - §9's "described, not recorded" device covers reading-dependent **relations** and incompatibilities only, not records.
   - §9 also says that "a reading never supplies content the source lacks (… an action …)". The method has no converse device for a reading in which the source supplies no action.

So every record for the TMP-SMX restriction applies, in reading B, to some patient state. It thereby asserts a TMP-SMX use requirement that the clause does not make in that reading. Repair 1's §13.14 item 1 suspected this. It is confirmed: **the protocol has no device for a record that exists in one reading only.**

### 14.4 Representations considered

| # | Representation | Result |
|---|---|---|
| 1 | Current R135: `permitted`, reading B `c1` | Asserts a TMP-SMX permission in reading B (matrix rows 3–4). Rejected (F2). |
| 2 | Same branch with `instructed` or another affirmative modality | The checker passes (evidence). The same unsupported applicability remains. Rejected. |
| 3 | Reading B over a fabricated condition (e.g. "the parenthetical governs TMP-SMX") | The condition is about the text, not the patient, and has no source finding (§6, §11). Rejected. |
| 4 | Reading B `c1 and not c1` | `E-LOGIC`. It is also an impossible expression standing in for an absent requirement. Rejected. |
| 5 | Reading B with no logic (empty reading) | `E-AMBIG`. Not an approved device. Rejected. |
| 6 | Non-structural ambiguity with record-level `c1 and not c2` | Makes the TMP-SMX restriction definitive in every reading; prose would carry the doubt. Rejected. |
| 7 | Drop R135 and describe the TMP-SMX restriction in R133's or R136's ambiguity | The checker passes (evidence). Reading A's restriction is then absent from the structured data; prose compensates, and §9's device does not extend to records. Rejected. |
| 8 | Fold the parenthetical into the avoidance records (R133 readings `c1 and c2` / `c1`) | Makes avoidance depend on alternatives, turns the necessary condition on use into discouragement (B → C) and loses the restriction's force. Rejected. |
| 9 | One merged restriction record for "the agent(s) the parenthetical governs" | Two actions in one record in reading A (§2, §5.1). Inconsistent with the R043/R044 split. Rejected. |
| 10 | Rewrite as a prohibition ("do not use when alternatives are available") | "only if" is not a prohibition cue (§4), and reading B would still need logic. Rejected. |
| 11 | A `modality` ambiguity on R135 | That kind is "prohibition vs lack of requirement"; its readings carry no logic and cannot be tied to the qualifier-scope reading. The record still applies. Rejected. |
| 12 | An omission record | §9: "uncertainty is not omission". The source states the parenthetical. Rejected. |

None of the twelve preserves all four facts of §14.1 without asserting an action in reading B.

### 14.5 Smallest capability that appears necessary (for the reviewer and K1a; not implemented)

**A structural reading that may state that the record does not arise under it.** One possible form is a reading marked "no requirement in this reading", carrying no logic. It would be allowed only in a `qualifier-scope` or `reference` ambiguity where at least one other reading carries logic.

Checker rules would make every pattern of such a record reading-dependent. Its relations would then be described, not recorded, as §9 already requires for reading-dependent relations.

This is a general device: an open-scope qualifier that itself contains the action. It is not a UTI-specific rule. Its form, name and checker rules are the K1a reviewer's decision. A narrower alternative is to extend §9's "described, not recorded" device from relations to records. That would make reading A's restriction prose-only, so it does not meet the structured-preservation requirement.

### 14.6 Necessary condition versus permission (secondary observation; no record changed)

- R038 (line 178) says "Acceptable … only if no alternatives". The cue "acceptable" is a §4 permission cue, so `permitted` is grounded.
- R043/R044 (line 195, "Use ONLY if …") and R069 (line 262, "use only if culture-directed and no alternatives") are `instructed` with no cue. They record the imperative "use" as worded (§4), restricted by the negated exclusion.
- R135/R136 took `permitted` with cue "only if". That phrase is not a §4 cue, and the record has no permission word. On resumption, R136 (nitrofurantoin, every reading) should follow R043: `instructed`, cue `null`, logic `c1 and not c2`. R135 depends on the blocker's recovery. Neither is changed now: EXECUTE §7 step 3 says to leave partial records as they are.

**Focused search across the accepted batches.**
- Positive "only if X" / "reserve for X" uses role `prerequisite`, which the protocol defines as "necessary but not sufficient": GBS-R022, GBS-R090, GDM-R053, GDM-R069, GDM-R079, GDM-R204.
- Negated "only if no X" occurs only in UTI (R038, R043, R044, R069, R135, R136). There §6.1's rule ("no X" → X as an exclusion, negated) applies, so the condition's role cannot also mark it as necessary rather than sufficient. "use only if no X" and "if no X, use" therefore have the same structure.
- No accepted record outside UTI shows the F2 defect.
- Whether the role gap for negated necessary conditions needs a method change is a question for the K1a reviewer. It is not part of the blocker, and the blocker does not depend on it.

### 14.7 O2 — condition roles in avoidance records (resolved by explanation; no record change)

| Records | Source | Where the period is stated | Role |
|---|---|---|---|
| R045 | 196 "Avoid TMP-SMX in first trimester when possible" | in the avoidance statement | exclusion |
| R050/R051 | 205 "- AVOID at term (38-42 weeks):" over 206–207 | in the lead-in that carries the cue | exclusion (third trimester, heading 202: indication) |
| R133/R134 | 508 heading "First Trimester:" over 509–511 | in a heading that scopes a block of preferred, alternative and avoided items | indication |
| R144/R145 | 521 heading "At Term (38-42 Weeks):" over 522–524 | likewise | indication |

**Criterion.** §6.1 does not fix the role of the trigger of a *discouraged* record. Its sentence on prohibition records names prohibitions only, and discouraged is not prohibited. The batch decides by what the text states:

- **Stated with the avoidance (exclusion).** When the avoidance itself, or the lead-in carrying its cue, names the period, the text states that period as the circumstance in which the agent is to be avoided. That fits the §6.1/§7.4 definition of an exclusion as a contraindication-like finding.
- **Supplied by a heading (indication).** When only a heading supplies the period, and the same heading scopes first-choice and alternative items, the period is an inherited applicability condition of the block (§4 heading table, "establishes applicability only"; §5.3). It makes each requirement under it apply, which is the §6.1 indication test.

The UTI records apply this to all 28 conditions on discouraged records: 20 heading conditions are indications, and 8 are inline or cue-lead-in exclusions. In the accepted batches, 7 of the 9 heading or earlier-line conditions on prohibited or discouraged records are indications. GDM-R184 ("GDMA1") and THY-R210 ("breastfeeding") are exclusions. They are reported here, not changed.

This is not a blanket rule. A discouraged action is not treated as a prohibition, and a heading condition is not automatically an indication. The role follows whether the text states the condition as the ground of the avoidance.

**Effect.** Neither role is negated in logic, so applicability is identical: no polarity reversal. The only effect is on patterns. R045, R050 and R051 carry `exclusions-contraindications`; R133, R134, R144 and R145 do not. This difference is legitimate: the summary lines state no contraindicating finding with the avoidance.

### 14.8 Counts and change isolation

- **Records.** The records file is byte-identical to `10703b4`, so every count in §13.9 stands, recomputed by the checker below: 149 records (149 distinct), 262 conditions (216 explicit, 46 interpretation), 34 groups, 34 ambiguities (20 structural), 2 omissions, coverage 358 analyzed / 227 excluded.
- **Unchanged by construction.** F1 (R001, R002/R026 refine R001), F3 (R120/R121, six readings each), F4 (R130 neutral, timing scope open), O1 (R033), and R006/R007 and R100/R101.
- **Files.** This repair changes only this artifact (§13.4 and §13.14 superseded notes, §14, `## Blocker`) and `K1b/TRACKER.md`.

If the blocker is confirmed and the method is amended, the counts expected to move on resumption are:
- R135's patterns, which become wholly reading-dependent;
- the R135/R136 modalities (§14.6);
- the modality, pattern and group totals derived from them.

The other 147 records are not expected to change.

### 14.9 Fault checks

The §8 fault list in the repair-2 prompt applies to an implemented repair. No repair is implemented, so there is nothing to fault-test.

The evidence in §14.2 serves as the controls of the blocker claim:
- **Positive control:** the unmodified copy passes the checker.
- **Faults detected by the checker:** an empty reading (`E-AMBIG`) and an impossible expression (`E-LOGIC`).
- **Faults the checker does not detect** (only the source-based matrix detects them): the current reading-B branch, the same branch as `instructed`, and dropping R135.

These checks are the executor's own and are not independent review.

### 14.10 Verification (blocked submission)

Run at the submission commit. Outputs are in the commit message and summarised here:

- corpus hashes 10 OK;
- the UTI, GBS, THY and GDM record checks pass;
- self-test 89/89;
- `--controls` on UTI: all applicable controls behaved as intended;
- `check-batches.py` 0 errors;
- `check-pack.py` 0 errors;
- protected inputs 0 problems;
- `git diff --check` and the repository whitespace check clean;
- `--scope K1b.3 8a45091b… HEAD` after commit.

Not completable while blocked: the F2 repair itself and its fault table (prompt §8).

### 14.11 Questions for the reviewer

1. Confirm or reject the limitation (§14.3). If confirmed, decide the K1a repair (§14.5) under README §7.
2. The secondary observation in §14.6: is a role or force device for negated necessary conditions within the K1a repair's scope?
3. Confirm the O2 criterion (§14.7), and say whether GDM-R184 and THY-R210 need attention.

K1b.4–K1b.8 stay queued. No `D-K1b-n` is raised.

## Blocker

> *Historical.* Repair 2 submitted this section as a blocker request, and it was confirmed at `e8504fb`. The recovery it proposes, a K1a repair, was completed and accepted at `164c31b`. Repair 3 (§15) is a completed submission, not a blocker request. The fields below are preserved unchanged as evidence.

- **Batch:** K1b.3
- **Source:** `UTI_Pregnancy_Care_Pathway.txt`
- **Blocker:** The locked method cannot record a requirement that exists under one structural reading only. At line 511 the trailing "(use only if no alternatives)" restricts nitrofurantoin in every reading and TMP-SMX only if its scope covers both agents. Every TMP-SMX restriction record the schema admits applies, under the nitrofurantoin-only reading, to some patient state, so it asserts a TMP-SMX use requirement the clause does not make (F2, re-review `8a45091`).
- **Location:** `UTI_Pregnancy_Care_Pathway.txt` lines 508–511; records UTI-R133–R136 (R135 defective) in `artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json`; checker codes `E-AMBIG`, `E-LOGIC`.
- **Evidence:** §14.2. The matrix shows R135 applying `permitted` in reading B with and without alternatives (rows 3–4). All 17,460 read-once logic forms over 1–4 conditions are satisfiable (0 unsatisfiable). On temporary copies, an empty reading gives `E-AMBIG` and `c1 and not c1` gives `E-LOGIC`, while dropping R135 or relabelling it `instructed` passes the checker but loses or misstates a reading (executor scratch script, not committed; its output is quoted verbatim in §14.2).
- **Provision:** PROTOCOL §2 (one action per record) and §5.1 rules 3–4 (an open scope becomes per-reading logic); §6.4 and `records.schema.md` (logic references each condition at most once; every structural reading carries logic, with no record-level logic); §9 (only relations and incompatibilities may be described rather than recorded; a reading never supplies an action); §11 (no fabricated condition).
- **Completed:** F2 reproduced; facts per reading (§14.1); twelve representations evaluated (§14.4); smallest capability identified (§14.5); necessary-versus-permission search across all four batches (§14.6); O2 resolved by explanation (§14.7); all EXECUTE §6 checks run. F1, F3, F4 and O1 stay resolved; the records file is unchanged from `10703b4`.
- **Incomplete:** The F2 record repair for R135 (and the planned R136 modality alignment with R043, §14.6), the §13.4 polarity table, the repair fault table, and the K1b.3 acceptance.
- **Affects:** K1a method (PROTOCOL r2 §9, schema, checker) if confirmed. In the GBS pilot, K1b.1 (hyperthyroidism) and K1b.2 (gestational diabetes), the search in §14.6 and the open-scope records listed there (GBS-R014/R015/R070, GDM-R072/R221, THY-R232/R247) found no record whose action exists in one reading only: in each, the action is stated outside the open qualifier. No accepted batch is known to need reopening; the reviewer decides under README §7 rule 9. Future batches with a parenthetical action of open scope would hit the same limit.
- **Recovery:** K1a repair (README §7): add a general device for a structural reading under which the record does not arise (§14.5), with checker rules and pattern derivation; then resume K1b.3 in repair mode to rewrite R135 (and align R136 with R043, §14.6). If the reviewer rejects the blocker, the executor completes the batch with the representation the reviewer identifies.

## 15. Repair 3 (2026-12-18): F2 under the accepted r3 method

Blocker confirmed at `e8504fb`; K1a r3 accepted at `164c31b` ([review](../../reviews/K1a.md)), with the method lock refreshed at `b3bf3ad`. Repair 3 was claimed at `bb965a4`, from base `b3bf3ad39f07d360c6c75a4862dcad759b6aef37`.

**Method.** This repair applies PROTOCOL r3, `k1-records/3` and the checker pinned in the refreshed [method lock](../../K1b/TRACKER.md#method-lock), whose self-test has 180 controls.

The [batch prompt](../../K1b/prompts/K1b.3.md) and [K1b/EXECUTE.md](../../K1b/EXECUTE.md) §§3–6 still name the earlier method: "PROTOCOL.md r2", `k1-records/2` and an 89-control self-test. Those are historical version references. The accepted r3 method and the refreshed lock supersede them. The planning documents are not edited here.

**Scope.** This repair resolves the confirmed F2 (line 511), migrates the records to `/3` and audits the six r3 candidates. F1, F3, F4, O1 and O2 are closed and preserved.

Sections 15.1–15.4 were committed **before any record changed**. The results follow from §15.5 onward.

IDs are repair-1 IDs, which are unchanged.

### 15.1 F2 reproduced at `b3bf3ad` (temporary copies; executor scratch script, not committed)

**Source check.** `UTI_Pregnancy_Care_Pathway.txt` has SHA-256 `f8b6ed55…4173188`, equal to the inventory. Lines 508–511 read:

> First Trimester: … - Avoid when possible: TMP-SMX, Nitrofurantoin (use only if no alternatives)

**Records as submitted** (`k1-records/2`, "PROTOCOL.md r2"). The checker passes them with 0 problems.
- R135 is `permitted` with cue "only if".
- Its condition c2, "alternatives available", has role `exclusion`.
- Its readings are `c1 and not c2` (broad) and `c1` (narrow).
- R136 is `permitted` with cue "only if" and logic `c1 and not c2`.

**Matrix.** Each cell was classified by the accepted oracle (`K1a/logic_oracle.py`) from the actual fields. T is the first trimester; ALT is alternatives available.

| Interpretation | T | ALT | R133 | R134 | R135 | R136 |
|---|---|---|---|---|---|---|
| both agents | yes | yes | applies | applies | does not hold (permitted) | does not hold (permitted) |
| both agents | yes | no | applies | applies | **applies (permitted)** | **applies (permitted)** |
| nitrofurantoin only | yes | yes | applies | applies | **applies (permitted)** | does not hold (permitted) |
| nitrofurantoin only | yes | no | applies | applies | **applies (permitted)** | **applies (permitted)** |
| either | no | either | out of scope | out of scope | out of scope | out of scope |

The three defects the prompt names are reproduced.
1. **Unsupported TMP-SMX requirement.** R135's narrow reading is a present expression over a patient condition (`T`). It holds with alternatives available, so the record states a TMP-SMX permission that the clause does not make in that reading.
2. **Permission from a necessary condition.** R135 and R136 are `permitted` from the cue "only if". A satisfied "only if" becomes a permission.
3. **Absence and failure cannot be distinguished.** `/2` has no way to mark a reading as stating nothing. A temporary copy with `absent: true` on R135's narrow reading fails `E-FIELD` (an unknown field under `/2`) and `E-AMBIG`. A copy whose narrow reading is `c1 and not c1` fails `E-LOGIC`. The only valid readings are expressions over patient conditions. Under `/2`, therefore, "the source says nothing about TMP-SMX" can only be written as a patient condition that holds or fails.

**Schema-only `/3` trial.** On a copy, only `schema` was changed, to `"k1-records/3"`. The checker exits 1 with `RESULT: fail (2 problems)` and no traceback:
- `E-CUE …requirements[134].modalityCue` (UTI-R135);
- `E-CUE …requirements[135].modalityCue` (UTI-R136).

This is the result established by the K1a compatibility review (K1a §11.5).

### 15.2 Expectations: the line 508–511 matrix (derived from the source and r3; not from records)

The two readings of "(use only if no alternatives)" are preserved:
- **A**: it covers both agents.
- **B**: it covers nitrofurantoin only.

Neither reading is chosen.

**Expected representation.**
- **R133 and R134** (avoidance) are unchanged. Each is `discouraged`, cue "Avoid", with c1 "first trimester" (line 508 heading) as an indication and no alternatives condition (O2 criterion, §14.7).
- **R135** (TMP-SMX use restriction):
  - `instructed`, cue `null`. The imperative is "use" (§4 r3; "only if" sets no force).
  - c2 "alternatives available" is a `prerequisite`, negated (§6.1 r3, §16.5 row C).
  - Its `qualifier-scope` ambiguity has reading A `c1 and not c2` and reading B `absent: true` (§16.1), in that order.
  - It has no relations, and nothing targets it (§16.4).
  - Its certain patterns are none. Its reading-dependent patterns are `conjunctions-alternatives`, `required-prerequisites` and `temporal-conditions`.
- **R136** (nitrofurantoin use restriction): `instructed`, cue `null`, c2 a negated prerequisite, logic `c1 and not c2`. Its patterns are `conjunctions-alternatives`, `required-prerequisites` and `temporal-conditions`, all certain. It keeps `refines` R043.

**The concepts kept distinct.**

| Concept | Meaning |
|---|---|
| absent | the reading states no such requirement |
| out of scope | the requirement exists, but no value of its prerequisite makes it hold for this patient state |
| met / unmet | the requirement exists and is in scope; its necessary condition holds or fails |
| applies | an avoidance record (no prerequisite) holds |
| permission | an explicit permission cue |
| independent instruction | the record directs use whenever its conditions hold |

No row may show a permission or an independent instruction for R135 or R136. A met prerequisite is necessary, not sufficient (§16.5).

**Expected matrix.**

| Interp. | First trimester | Alternatives available | R133 avoid TMP-SMX | R134 avoid nitrofurantoin | R135 TMP-SMX use | R136 nitrofurantoin use | Permission or independent instruction from R135/R136 |
|---|---|---|---|---|---|---|---|
| A | yes | yes | applies | applies | unmet | unmet | none |
| A | yes | no | applies | applies | met | met | none |
| B | yes | yes | applies | applies | absent | unmet | none |
| B | yes | no | applies | applies | absent | met | none |
| A | no | yes | out of scope | out of scope | out of scope | out of scope | none |
| A | no | no | out of scope | out of scope | out of scope | out of scope | none |
| B | no | yes | out of scope | out of scope | absent | out of scope | none |
| B | no | no | out of scope | out of scope | absent | out of scope | none |

In every row, the avoidance results do not depend on alternatives. R135 is absent in both reading-B rows, whatever the patient state: absence is a property of the reading, not of the patient.

**Expected truth tables.** These were written by hand for the verifier, as values of the record's own expression in each (T, ALT) state, in the order TT, TF, FT, FF:

| Expression | Values |
|---|---|
| R135 reading A, R136 | F, T, F, F |
| R133, R134 | T, T, F, F |

### 15.3 Expectations: the six r3 migration candidates

| Record (line) | Source words | Expected action, modality, cue | Alternatives condition | Expected change |
|---|---|---|---|---|
| R038 (178) | "Acceptable in first/second trimester only if no alternatives" | nitrofurantoin; `permitted`; "Acceptable" (a §4 permission cue, kept) | c4 → `prerequisite`, negated (§16.5 row E) | role only. Pattern `exclusions-contraindications` → `required-prerequisites`. Logic, relations and modality unchanged |
| R043 (195) | "Nitrofurantoin and Trimethoprim-sulfamethoxazole: Use ONLY if no appropriate alternatives exist" | nitrofurantoin; `instructed`; `null` | c3 → `prerequisite`, negated (row C) | role only. `exclusions-contraindications` → `required-prerequisites` |
| R044 (195) | same | TMP-SMX; `instructed`; `null` | c3 → `prerequisite`, negated | as R043 |
| R069 (262) | "Use only if culture-directed and no alternatives" | TMP-SMX for pyelonephritis; `instructed`; `null` | c3 → `prerequisite`, negated ("only if" governs both conjuncts joined by "and"; c2 already a positive prerequisite) | role only. `exclusions-contraindications` removed. `required-prerequisites` already certain. Both structural readings keep their logic |
| R135 (511) | see §15.2 | TMP-SMX; `instructed`; `null` | c2 → `prerequisite`, negated | modality, cue, role, reading B absent, patterns, statement |
| R136 (511) | see §15.2 | nitrofurantoin; `instructed`; `null` | c2 → `prerequisite`, negated | modality, cue, role, patterns, statement ("may be used" removed) |

**Every candidate:**
- keeps its positive finding text and citation, scope `unspecified` and `temporal: false`;
- keeps every other condition, its logic connectives and parentheses;
- keeps its relations, except that R135 has none.

**The necessity scan beyond the lexical list.** It covered "only", "unless", "except", "reserve", "absence", "provided", "if no", "without", "if/when available" and "as needed".
- **Expected:** no further record changes.
- **Lines with no record:** lines 8, 141, 456, 457 and 585 are excluded background, evidence or coding text.
- **Definitional features:** R013, R014, R018, R123 and R125 use definitional "no X" or "without" features (§16.5 row D, exclusion negated). They are not "only if".
- **Positive prerequisites:** R039, R055, R065 and R090 are already positive prerequisites.
- **Line 267:** "as needed" (R073) states no necessary condition.

### 15.4 Expectations: counts, checker and faults

**Changed records.** R038, R043, R044, R069, R135 and R136 change in the ways listed in §15.3. R133 and R134 change in `notes` only, because their notes describe R135/R136 as "permitted" with an "exclusion". The document changes `schema` to `k1-records/3` and `protocol` to `PROTOCOL.md r3`. Nothing else changes:
- no record is added or removed;
- no ID changes;
- no condition is added, removed or re-cited;
- groups, coverage, omissions and ambiguity counts are unchanged.

**Expected checker summary.** The repaired file passes with 0 problems.
- 149 records (149 not restating);
- 262 conditions (216 explicit, 46 interpretation);
- 34 groups;
- 12 records with `modalitySource`;
- certain patterns:
  - `exclusions-contraindications` 18 → 13 (R038, R043, R044, R069, R136);
  - `required-prerequisites` 5 → 9 (R038, R043, R044, R136);
  - `temporal-conditions` 85 → 84 (R135);
  - all others unchanged;
- reading-dependent patterns: `conjunctions-alternatives` 8 and `multiple-indications` 9 unchanged; `exclusions-contraindications` 1 → 0; `required-prerequisites` 0 → 1 and `temporal-conditions` 0 → 1 (both R135);
- ambiguities by kind unchanged (34; `qualifier-scope (structural)` 4);
- new line: "records absent under some reading: 1";
- modality: `permitted` 17 → 15 and `instructed` 74 → 76.

**Fault expectations.** Each fault is applied alone to a temporary copy of the repaired file. Where a mutation would otherwise leave stale derived patterns, they are recomputed by hand. The point is that a checker failure must come from the intended defect, not from an unrelated malformation.

"Checker" is the expected `check-records.py` result. "Semantic" is the expected result of the source-derived oracle verification.

| # | Fault | Checker | Semantic |
|---|---|---|---|
| 1a | Original R135 restored whole (`permitted`/"only if", exclusion, narrow `c1`) | fail `E-CUE` | detected |
| 1b | Only R135's narrow reading restored to `c1` (patterns recomputed) | pass | detected (source check only) |
| 2 | R135 deleted | pass | detected (source check only) |
| 3 | Absent reading → `unconditional` | fail `E-GROUP` (shared trimester missing from a present reading) | detected |
| 4 | Absent reading → an invented condition (patterns recomputed) | pass | detected (source check only) |
| 5 | R135 negated prerequisite → exclusion (patterns recomputed) | pass | detected (source check only) |
| 6 | R136 negated prerequisite → exclusion (patterns recomputed) | pass | detected (source check only) |
| 7 | Negation removed from R136's prerequisite (`c1 and c2`) | pass | detected (source check only) |
| 8a/8b | `and` → `or` in R135 reading A / in R136 | pass | detected (source check only) |
| 9a | "only if" as a permission cue on R136 | fail `E-CUE` | detected |
| 9b | R136 `permitted` with cue "use" | pass | detected (source check only) |
| 10 | R133 avoidance made to depend on alternatives (patterns recomputed) | pass | detected (source check only) |
| 11 | R038 permission removed (`instructed`, cue `null`) | pass | detected (source check only) |
| 12 | Incompatible reading order across matching group ambiguities | see below | — |
| 13 | A relation from R135 (`refines` R044) | fail `E-REF` | detected |
| 14 | A relation targeting R135 | fail `E-REF` | — (checker) |
| 15 | A certain pattern on R135 | fail `E-PATTERN` | detected |
| 16 | R135 reading order swapped (absent first) | pass | detected (source check only) |
| 17 | R038, R043, R044 or R069 negated prerequisite → exclusion (patterns recomputed) | pass | detected (source check only) |

**Fault 12.** The r3 consistency rule applies only when grouped members share a construct and at least one of them is marked.
- In the expected representation, R135 is the only G30 member with the line-511 construct.
- G15's shared ambiguity (R069/R070) has no marked reading.
- So the fault, as worded, has no target.

**Substitute 12.** R136 gets the same `qualifier-scope` description as a non-structural (text-only) ambiguity.
- In R135's order, the expected checker result is a pass.
- In reversed order, it is `E-AMBIG` at R136.

**Expected positive.** The unmodified repaired file passes after every fault.

### 15.5 Implementation: exact representation changes

**Document.** `schema` changes from `k1-records/2` to `k1-records/3`. `protocol` changes from "PROTOCOL.md r2" to "PROTOCOL.md r3". Coverage, groups, record IDs and order, citations, and condition texts, scopes, temporal flags and provenance are all unchanged (machine comparison, §15.11).

| Record | Before (`10703b4` = `b3bf3ad`) | After |
|---|---|---|
| R038 | c4 "alternatives available" `exclusion`, negated; patterns include `exclusions-contraindications` | c4 `prerequisite`, negated; `exclusions-contraindications` → `required-prerequisites`. Still `permitted`/"Acceptable"; logic and relations unchanged; notes updated |
| R043, R044 | c3 "appropriate alternatives exist" `exclusion`, negated | c3 `prerequisite`, negated; `exclusions-contraindications` → `required-prerequisites`; notes updated |
| R069 | c3 "alternatives available" `exclusion`, negated; patterns include `exclusions-contraindications` | c3 `prerequisite`, negated; `exclusions-contraindications` removed (`required-prerequisites` already certain from c2). Both structural readings unchanged; notes updated |
| R133, R134 | notes call R135/R136 "permitted" and their alternatives an "exclusion" | notes only, corrected to "instructed" and "prerequisite, negated". Conditions, logic, modality, patterns and relations unchanged |
| R135 | `permitted`/"only if"; c2 `exclusion`; readings `c1 and not c2` / `c1`; certain `temporal-conditions`; reading-dependent `conjunctions-alternatives`, `exclusions-contraindications` | `instructed`/`null`; c2 `prerequisite`; readings `c1 and not c2` / **`absent: true`**; certain: none; reading-dependent `conjunctions-alternatives`, `required-prerequisites`, `temporal-conditions`; relations `[]`, and no relation targets it. Statement and ambiguity description rewritten; notes updated |
| R136 | `permitted`/"only if"; c2 `exclusion`; logic `c1 and not c2`; statement "may be used only if" | `instructed`/`null`; c2 `prerequisite`; logic unchanged; patterns `conjunctions-alternatives`, `required-prerequisites`, `temporal-conditions`; statement "use nitrofurantoin only if no alternatives"; `refines` R043 kept; notes updated |

**R135 statement (after).** "First trimester: use of TMP-SMX only if no alternatives, if '(use only if no alternatives)' covers TMP-SMX; whether it does is open ('Avoid when possible: TMP-SMX, Nitrofurantoin (use only if no alternatives)')."
- It states the restriction conditionally on the open scope, so it holds under both readings (L3).
- It adds no permission and no condition.

**R135 ambiguity description (after).**
- Under the narrow reading, the line states no TMP-SMX use requirement. The record is absent (§16.1), not a requirement whose condition fails.
- In neither reading does the absence of alternatives trigger avoidance, permit use or direct use.
- The link to R044 holds in the broad reading only, so it is described, not recorded (§16.4).

**Prohibited representations.** No patient condition was invented, and no reading was chosen. The G30 shared trimester governs R135's present reading only (§16.2). No other group holds the line-511 construct, so the r3 reading-order rule has no second member to compare.

### 15.6 Six-candidate migration audit (before and after)

Source wording, read in context:
- **178:** under "Nitrofurantoin" (171) and "- CRITICAL CONTRAINDICATIONS:" (175).
- **195:** under "First Trimester Considerations:" (193).
- **262:** under "Trimethoprim-sulfamethoxazole for Pyelonephritis:" (259), within "Oral Step-Down Regimens (Total Duration: 14 Days IV + Oral)" (254).
- **511:** under "First Trimester:" (508).

| Candidate | Exact wording (line) | Action | Modality, cue (before → after) | Positive condition | Role (before → after) | Negation, logic | Necessary / sufficient | Change required? |
|---|---|---|---|---|---|---|---|---|
| R038 c4 | "Acceptable in first/second trimester only if no alternatives" (178) | nitrofurantoin use (regimen at 171–173) | `permitted`, "Acceptable" → unchanged (a genuine §4 permission cue, independently stated) | "alternatives available" | `exclusion` → `prerequisite` | `not c4`, unchanged; `c1 and c2 and c3 and not c4` | absence of alternatives is necessary for the permission, not sufficient (§16.5 row E) | yes, role only |
| R043 c3 | "Nitrofurantoin and Trimethoprim-sulfamethoxazole: Use ONLY if no appropriate alternatives exist (per ACOG)" (195) | nitrofurantoin use | `instructed`, `null` → unchanged (imperative "Use"; "ONLY if" is not a cue) | "appropriate alternatives exist" | `exclusion` → `prerequisite` | `not c3`, unchanged; `c1 and c2 and not c3` | necessary, not sufficient (row C) | yes, role only |
| R044 c3 | same line (195) | TMP-SMX use | `instructed`, `null` → unchanged | "appropriate alternatives exist" | `exclusion` → `prerequisite` | `not c3`, unchanged | necessary, not sufficient (row C) | yes, role only |
| R069 c3 | "Use only if culture-directed and no alternatives" (262) | TMP-SMX regimen for pyelonephritis | `instructed`, `null` → unchanged | "alternatives available" (c2 "culture-directed" is already a positive prerequisite) | `exclusion` → `prerequisite` | `not c3`, unchanged in both readings (`c1 and c2 and not c3 and c4` / `c1 and c2 and not c3`) | "only if" governs both conjuncts: each is necessary, together not sufficient (row C) | yes, role only |
| R135 c2 | "Avoid when possible: TMP-SMX, Nitrofurantoin (use only if no alternatives)" (511) | TMP-SMX use | `permitted`, "only if" → `instructed`, `null` (E-CUE under `/3`; §4 r3) | "alternatives available" | `exclusion` → `prerequisite` | reading A `c1 and not c2`; reading B `c1` → `absent` | necessary, not sufficient, under reading A; under reading B there is no requirement | yes (F2) |
| R136 c2 | same line (511) | nitrofurantoin use | `permitted`, "only if" → `instructed`, `null` | "alternatives available" | `exclusion` → `prerequisite` | `c1 and not c2`, unchanged | necessary, not sufficient (row C) | yes |

**Conclusions from the audit.**
- **R038.** Its permission is preserved, because "Acceptable" states it independently. "Only if" is never used as a cue, and no permission is inferred from it.
- **Ordinary negative triggers.** None was converted. Each of the four non-511 candidates says "only (if) … no alternatives", so all four are necessity wording and none is an "if no X" trigger.
- **Avoidance records.** R133, R134, R045 and R070 have no alternatives condition, so avoidance never depends on alternatives.

### 15.7 Bounded scan beyond the lexical list

**Scan terms.** "only", "unless", "except", "reserve", "absence", "provided", "if no", "without", "if/when available", "as needed" and "no alternative"/"no appropriate". The scan also listed every negated condition and every prerequisite in the 149 records.

**Results:**
- **Lines with no record:** 8 and 141 (excluded background and evidence), 456–457 (coding table) and 585 (implementation note).
- **R014 (61).** "Screen-detected only; patient reports no urinary symptoms" is a definitional key feature. The "only" restricts the detection mode, and "no urinary symptoms" is a "no X" feature (exclusion, negated; §16.5 row D). It is unchanged.
- **R013, R018, R123, R125.** Their definitional "no"/"without"/"NONE" features are negated exclusions. None says "only if". Unchanged.
- **R039 (183), R055 (212), R065 (247–252), R090 (299).** Positive prerequisites ("use if culture shows sensitivity", "when available", "must meet ALL"), already valid under r3. Unchanged.
- **R073 (267).** "as needed" states no necessary condition. Unchanged.
- **Mechanical r3 rules on the whole file.** The `/3` checker applies `E-POLARITY` and `E-CUE` to the whole file, and the repaired file passes. So no indication or judgment is negated anywhere, no positive exclusion occurs outside prohibited, discouraged or not-required records, and no cue is a necessity qualifier.

**Conclusion.** No instance beyond the six exists, so no further record changed.

### 15.8 Semantic verification: line 508–511 matrix (actual vs expected)

**Method.**
- The executor's scratch verifier (`verify.py`, not committed) reads each record's actual structured fields through the accepted oracle (`K1a/logic_oracle.py`).
- It maps condition texts to source concepts and parses each reading's logic.
- It compares each reading by truth table with the §15.2 expression.
- It cross-checks every expression with a second evaluator written separately (precedence `not` > `and` > `or`).
- It compares the results with hand-written truth values (§15.2, plus R038, R043/R044 and R069 states).
- It classifies each matrix cell from the actual expression and roles.
- The expected values are the §15.2 table, committed in `cb7f1a7` before the records changed.

| Interpretation | First trimester | Alternatives available | Expected R133 / R134 / R135 / R136 | Actual | Permission or independent instruction | Match |
|---|---|---|---|---|---|---|
| A (both agents) | yes | yes | applies / applies / unmet / unmet | applies / applies / unmet / unmet | none | yes |
| A | yes | no | applies / applies / met / met | applies / applies / met / met | none | yes |
| A | no | yes | out of scope ×4 | out of scope ×4 | none | yes |
| A | no | no | out of scope ×4 | out of scope ×4 | none | yes |
| B (nitrofurantoin only) | yes | yes | applies / applies / absent / unmet | applies / applies / absent / unmet | none | yes |
| B | yes | no | applies / applies / absent / met | applies / applies / absent / met | none | yes |
| B | no | yes | out of scope / out of scope / absent / out of scope | same | none | yes |
| B | no | no | out of scope / out of scope / absent / out of scope | same | none | yes |

All eight rows match; no difference needs explanation.

**Individual checks**, all passing:
- **Modality and cue:** R038 `permitted`/"Acceptable"; R043, R044, R069, R135 and R136 `instructed`/`null`; R045, R070, R133 and R134 `discouraged`/"Avoid".
- **Roles:** the alternatives concept is `prerequisite` in all six candidates. The trimester is `indication` in R133–R136 and `exclusion` in R045/R070 (O2).
- **Connectives, grouping and negation:** every reading equals its expected expression on all assignments, and agrees with the hand-written values and with both evaluators.
- **Existence:** R135 is present in reading A and `absent` in reading B. R136 and R133/R134 are single-reading.
- **Reading order:** R135 [A, B]. G15's shared R069/R070 construct is in the same order in both.
- **Patterns:** certain and reading-dependent patterns are as §15.2/§15.3.
- **Relations:** R135 has none and is targeted by none. R136 `refines` R043. Every other relation is unchanged.
- **Statements:** R043, R044, R069, R135 and R136 contain no permission word ("may", "permitted", "acceptable", "allowed", "can"). R135 keeps the open scope.
- **Avoidance:** R045, R070, R133 and R134 have no alternatives condition.

**Together.** In every row the line says the following:
- TMP-SMX is avoided whenever the trimester holds. Its use restriction either exists and is met or unmet (A), or is absent (B).
- Nitrofurantoin is avoided, and its use restriction exists in both readings.
- No combination yields a permission. A met restriction leaves R133/R134 in force.

**Sensitivity.** The same verifier on the pre-repair file fails all eight rows: R135/R136 are `permitted`, so the "permission or independent instruction" column is non-empty, and reading B "applies". It also flags the R038/R043/R044/R069 roles. The checker passes that file under `/2`.

### 15.9 Polarity and role analysis (updated)

| Construct | Role, polarity | Example records | Effect |
|---|---|---|---|
| "use only if no X" | X `prerequisite`, negated | R043, R044, R069, R135, R136 | absence of X is necessary and never sufficient. Pattern `required-prerequisites`, not `exclusions-contraindications` (§7.17 r3) |
| "acceptable only if no X" | X `prerequisite`, negated; `permitted` from "Acceptable" | R038 | the permission is stated by "Acceptable"; the prerequisite only restricts it |
| "avoid … when possible" with period in the line | period `exclusion`, positive, `discouraged` | R045, R070 | unchanged (O2) |
| "avoid when possible" under a period heading | period `indication`, positive | R133, R134 (also R144/R145) | unchanged (O2) |
| definitional "no X" | X `exclusion`, negated | R013, R014, R018, R123, R125 | unchanged |

**Guard polarity (L5).** No `logic` string changed except R135 reading B, which became absent. So every negation is where repair 1 put it, and the accepted L5 audit stands. The `/3` checker now enforces mechanically that no indication or judgment is negated (`E-POLARITY`, pass).

### 15.10 Counts (checker summary, before → after)

| Count | Before (`b3bf3ad`) | After |
|---|---|---|
| Records (not restating) | 149 (149) | 149 (149) |
| Conditions (explicit / interpretation) | 262 (216 / 46) | 262 (216 / 46) |
| Groups; records with `modalitySource` | 34; 12 | 34; 12 |
| Record provenance | explicit 147, unstated-clinical 2 | unchanged |
| Omissions | 2 | 2 |
| Ambiguities (records) | 34 (34): enumeration (structural) 16, modality 2, qualifier-scope 2, qualifier-scope (structural) 4, reference 10 | unchanged |
| Certain `exclusions-contraindications` | 18 | 13 (−R038, R043, R044, R069, R136) |
| Certain `required-prerequisites` | 5 | 9 (+R038, R043, R044, R136) |
| Certain `temporal-conditions` | 85 | 84 (−R135) |
| Other certain patterns | CA 54, DD 80, alt-rec 21, compl 14, cond-fu 8, MI 5, other 4, judgment 3, rep-assess 10, shared-ev 16, missing-info 2 | unchanged |
| Reading-dependent | CA 8, EX 1, MI 9 | CA 8, MI 9, PR 1, TC 1 |
| Records absent under some reading | (not applicable, `/2`) | 1 (R135) |
| Modality | permitted 17, instructed 74, others unchanged | permitted 15, instructed 76 |
| Condition roles | prerequisite 9, exclusion 21 | prerequisite 15, exclusion 15 |
| Coverage | 358 analyzed / 227 excluded lines | unchanged |

**Why the counts move.**
- Five records move from `exclusions-contraindications` to `required-prerequisites`. R069 already had the latter, so it only loses the former.
- R135's patterns all become reading-dependent, because the record is absent under one reading (§7.17 r3).

No count was kept to match the earlier submission, and all moves equal the §15.4 prediction.

### 15.11 Regression and change isolation (machine comparison against `b3bf3ad`)

**Changes:**
- **Document fields:** only `schema` and `protocol`.
- **Records:** no record added or removed; IDs and order are identical.
- **Changed records:** R038, R043, R044, R069, R133, R134, R135 and R136 (fields as in §15.5).
- **Unchanged records:** the other 141 are byte-identical as JSON values.
- **Condition-level changes:** six role changes, `exclusion` → `prerequisite`: R038.c4, R043.c3, R044.c3, R069.c3, R135.c2 and R136.c2. No condition was added, removed or re-cited.
- **Logic and structural readings:** only R135 reading B changed (`c1` → `absent`).
- **Modality and cue:** only R135 and R136 changed (`permitted`/"only if" → `instructed`/`null`).
- **Unchanged structure:** groups and group declarations, the relation set and relation notes, coverage, omission records, ambiguity counts, citations, and condition texts, scopes, temporal flags and provenance.

**Earlier accepted fixes intact.** These records are among the 141 unchanged:
- F1: R001 (line 17), with R002 and R026 refining it, and R003's link;
- F3: R120 and R121, six readings each;
- F4: R130;
- O1: R033;
- the earlier audit edits: R006/R007 and R100/R101.

**Source accounting.**
- Every source line is still accounted for (coverage unchanged; the checker passes `E-COVER`).
- No action or qualification disappeared. R135 keeps the TMP-SMX restriction under reading A, and its absence under reading B is a reading of the same words.
- No clinical assertion was added, no ambiguity was resolved, and no patient condition was invented.

### 15.12 Deliberate faults

**Method.**
- Each fault was applied alone to a temporary copy of the repaired file.
- Derived patterns were recomputed by hand where the mutation would otherwise leave them stale. This stops an unrelated `E-PATTERN` from standing in for the intended defect.
- For every checker failure, the diagnostic path was mapped back to its record and confirmed to be the mutated one. For fault 14 that is the relation's owner, R136, at `relations[1].target`.
- "Semantic" is the verifier of §15.8.

| # | Exact mutation | Expected (§15.4) | Checker | Semantic | Caught by |
|---|---|---|---|---|---|
| 1a | R135 replaced by its `b3bf3ad` version (`permitted`/"only if", c2 exclusion, readings `c1 and not c2` / `c1`) | E-CUE; detected | fail `E-CUE` at R135 | modality `permitted`/"only if", source gives `instructed`/`null` | both |
| 1b | R135 reading B → `{"logic": "c1"}`; patterns `[temporal-conditions]` / `[CA, PR]` | pass; detected | pass | reading 2: source gives absent, record gives present, conditional | semantic only |
| 2 | R135 deleted | pass; detected | pass | R135 missing | semantic only |
| 3 | R135 reading B → `unconditional: true` | E-GROUP; detected | fail `E-GROUP` at R135 | reading 2: absent expected, unconditional recorded | both |
| 4 | R135: added c3 "the parenthetical does not cover TMP-SMX" (indication, interpretation, cites "TMP-SMX"); reading B `c1 and c3`; patterns recomputed | pass; detected | pass | condition has no source concept | semantic only |
| 5 | R135 c2 role → `exclusion`; patterns recomputed | pass; detected | pass | roles: ALT exclusion, source gives prerequisite | semantic only |
| 6 | R136 c2 role → `exclusion`; patterns recomputed | pass; detected | pass | same, R136 | semantic only |
| 7 | R136 logic → `c1 and c2` | pass; detected | pass | logic differs at T=true, ALT=false | semantic only |
| 8a | R135 reading A → `c1 or not c2` | pass; detected | pass | logic differs at T=false, ALT=false | semantic only |
| 8b | R136 logic → `c1 or not c2` | pass; detected | pass | same, R136 | semantic only |
| 9a | R136 `permitted`, cue "only if" | E-CUE; detected | fail `E-CUE` at R136 | modality differs | both |
| 9b | R136 `permitted`, cue "use" | pass; detected | pass | modality differs | semantic only |
| 10 | R133: added c2 "alternatives available" (exclusion, cites "no alternatives"); logic `c1 and c2`; patterns recomputed | pass; detected | pass | roles: avoidance carries ALT | semantic only |
| 11 | R038 → `instructed`, cue `null` | pass; detected | pass | modality differs from `permitted`/"Acceptable" | semantic only |
| 12+ | (substitute control) R136 gets R135's construct as text-only readings, same order | pass | pass | no problem | — |
| 12 | (substitute) the same, readings reversed | E-AMBIG | fail `E-AMBIG` at R136 | reading order differs from R135 in G30 | both |
| 12g | (as worded, G15) R070 readings reversed against R069; the construct is unmarked | rule not applicable | pass (r3 rule needs a marked member) | reading order differs from R069 in G15 | semantic only |
| 13 | R135 relations `[refines R044]` | E-REF; detected | fail `E-REF` at R135 | absent-reading record carries a relation | both |
| 14 | R136 adds `refines R135` | E-REF | fail `E-REF` at R136 `relations[1].target` | R135 targeted although absent under a reading | both |
| 15 | R135 patterns `[TC]` / reading-dependent `[CA, PR]` | E-PATTERN; detected | fail `E-PATTERN` at R135 | patterns differ | both |
| 16 | R135 readings reversed (absent first) | pass; detected | pass | reading order differs from expected | semantic only |
| 17a–d | R038.c4, R043.c3, R044.c3 or R069.c3 → `exclusion`; patterns recomputed (each alone) | pass; detected | pass ×4 | roles differ ×4 | semantic only |

**Summary.** All 24 faults were caught by the intended layer, each naming the mutated record. Control 12+ passed both layers. 12g passed the checker, because the r3 rule does not apply to an unmarked construct, but the semantic layer caught it.
- **Source-based (semantic) checks only:** faults 1b, 2, 4–8b, 9b, 10, 11, 12g, 16 and 17a–d (17 of 24). These records are structurally valid but semantically wrong. The checker alone would accept them.
- **Checker and semantic layer both:** faults 1a, 3, 9a, 12, 13, 14 and 15.
- **After all faults:** the unmodified repaired file passes both layers.

**Fault 12 applicability.**
- **As worded.** The r3 rule fires only for grouped members that share a construct with a marked reading. In the repaired records, R135 is the only G30 member with the line-511 construct, and G15's shared construct is unmarked. That is why 12g passes the checker.
- **Substitute.** 12/12+ gives R136 a text-only copy of R135's construct. That is a legitimate encoding, so the substitute exercises the rule on the actual group.

### 15.13 Verification

Commands were run from the repository root, with `K` set to the Composition directory, on the working tree before the commit; they were repeated on the commit (§15.16).

| Check | Command | Result |
|---|---|---|
| Corpus hashes | `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK, pass |
| Checker self-test | `… --self-test` | 180/180 |
| UTI records | `… $K/artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json` | pass (0 problems); summary §15.10 |
| GBS, THY, GDM records (unchanged) | `…` each file | pass (0 problems) each: 95 (93), 132 (125), 155 (139) |
| UTI negative controls | `python3 -I $K/K1b/check-batches.py --controls <UTI>` | unmodified copy passes; E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP, E-CUE each caught; all applicable |
| Batch pack | `python3 $K/K1b/check-batches.py`; `--self-test`; `--lifecycle` | 0 errors; all controls passed; all states passed |
| Composition pack | `python3 $K/check-pack.py`; `--self-test` | 0 errors; all controls passed |
| Protected inputs | `node $K/artifacts/K0/check-protected.js` | 450 files, 0 problems |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean; PASS |
| Semantic matrix and faults | executor scratch `verify.py` (not committed) | matrix 8/8; 24/24 faults caught; control 12+ clean; repaired file clean afterwards |
| Accepted K1a regressions | `python3 -I $K/artifacts/K1a/uti-recovery.py`; `semantic-controls.py` | pass; pass |

**Historical versus current compatibility evidence.** `K1a/compat.py` fixes the pre-migration expectations of K1a §11.5: UTI `/2` passes under both checkers, and the `/3` schema-only copy shows exactly two E-CUE.
- **On the `b3bf3ad` records archive** (`--records` on a `git archive`), it reproduces that historical evidence: 10/10 mandatory checks, RESULT pass.
- **On the migrated file,** its two UTI rows fail by construction. The r2 base checker rejects `/3` (exit 1, 3 problems), and the expected E-CUE negative no longer occurs because this repair resolved it.

This is not a regression. The current validation is the `/3` checker pass and §§15.8–15.12.

### 15.14 Prediction deviations (against §§15.2–15.4, commit `cb7f1a7`)

Every structural prediction held: the representation, counts, matrix, checker summary and checker result of every fault.

The semantic column deviated, in the direction of extra detection:
- **Faults 12, 12g and 14** were predicted as checker-only or "no target". They are also caught by the semantic layer. The verifier compares reading order across every matching group construct (marked or not) and checks relations that target R135.

**Harness corrections during the run** (no prediction was edited):
- control 12g was first wired as "no semantic problem expected" and was reclassified as a fault aimed at R070;
- the location filter now accepts fault 14's E-REF on the relation's owner.

### 15.15 Limitations, superseded conclusions and review questions

**Superseded by r3.** The following earlier conclusions no longer hold:
- §13.4's R135/R136 "permitted (cue 'only if')" design and its polarity table;
- §13.14 items 1–2;
- §14.3's conclusion that the method cannot represent reading B (true of r2; r3 §16.1 now provides `absent`);
- §14.6's planned R136 alignment (now done);
- the Blocker's request for a K1a repair (completed and accepted at `164c31b`).

§14's reproduction, rejected representations and O2 rationale remain as history. The Blocker section is historical. This submission is a completed repair, not a blocker request.

**Limitations:**
- The semantic verifier is the executor's own. It covers lines 178, 193–196, 254–263 and 508–511, not the whole file. Independent review is still required.
- Reading texts are compared exactly. The oracle needs explicit parentheses when operators are mixed; no checked record mixes them.
- The necessity scan is lexical plus a structural listing. Wording that expresses necessity without any listed word could be missed. The listing of every negated condition and prerequisite bounds that risk for this file.
- Cue "recommendation" (R001) is outside the §4 table (reported in §13.14 item 5, unchanged). R135/R136 no longer use "only if".

**Questions for the reviewer:**
1. Is the R135 statement acceptable as neutral? It states the restriction conditionally ("if '(use only if no alternatives)' covers TMP-SMX") so that it holds under the absent reading.
2. R038 keeps `permitted` while its alternatives condition becomes a prerequisite (§16.5 row E). Confirm that this is the intended reading of an item under "CRITICAL CONTRAINDICATIONS:".

No open decision. No `D-K1b-n` is raised.

### 15.16 Handoff

The K1b.3 row is set to `in-review` as a completed submission: no `blocker requested`, and the records file is present.
- **Next step:** independent re-review of K1b.3 under K1b/REVIEW.md, including the `--scope K1b.3 b3bf3ad HEAD` check on the target.
- **Not changed:** the method lock and K1a files.
- **Queued:** K1b.4–K1b.8.
