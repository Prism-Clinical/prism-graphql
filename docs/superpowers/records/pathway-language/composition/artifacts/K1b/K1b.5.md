# K1b.5 — Chronic hypertension in pregnancy (`Chronic_Hypertension_Pregnancy_Care_Pathway.txt`)

Status requested: **in-review** (repair 2 of the completed extraction). Expectations commit `9328eb6` (§13, committed before any record existed). Repair 1: claim `d98c40d` at base `3991c3e` ([review](../../reviews/K1b/K1b.5.md), F1–F4), repair expectations `bf1cdb6` (§22.1–22.5, committed before the records changed). Repair 2: claim `c5a08bf` at base `10f0a4c` ([re-review](../../reviews/K1b/K1b.5.md), R1 and O1), repair expectations `21b701e` (§23.1–23.4).

**Repair 1 notice.** §§1–21 are the original submission (`6018c78`) and are kept as submitted. Where they disagree with §22, §22 is current; §22.6 lists every superseded claim. The verification block of record is now §22.9 (`python k1b5-verify-r1`); the §20 block verifies the submitted records only and fails on the repaired ones by design.

**Repair 2 notice.** §22 is kept as the Repair 1 record. Where it disagrees with §23, §23 is current; §23.5 lists the superseded claims. The verification block of record is now §23.8 (`python k1b5-verify-r2`); the §22.9 block requires the removed R242 → R175 edge and fails on the repaired records by design.
Batch: K1b.5. Source: `Chronic_Hypertension_Pregnancy_Care_Pathway.txt` SHA-256 `15382949c3ab4f651c7eb8b68d934b1bd9b4c448cac4869448e293f2ea3f77e4` (equals the inventory and the manifest). Prefix: `CHTN`. Records: `artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json`.
Base commit: `5f862f049fc80b58491e69bad83243045bcc9a6f`. Claim commit: `544bd6bf02cde9c262dd3278e53ff3409d4a99d7`. Date: 2026-12-19.

**Method version.** PROTOCOL.md r3, `k1-records/3`, the locked `check-records.py` (self-test 180 controls), as pinned in the [method lock](../../K1b/TRACKER.md#method-lock). The batch prompt (`K1b/prompts/K1b.5.md`) and parts of `K1b/EXECUTE.md` still name PROTOCOL r2, `k1-records/2` and 89 checker controls. Those references predate the accepted K1a r3 repair, and the owner's execution instruction for this batch directs the locked r3 method, which supersedes them. No planning document or checker was edited to correct them.

**Line count.** The file has no final newline. PROTOCOL §12 counts the last line as a line, so the file has **644** lines and coverage ends at 644. `wc -l` and the inventory row (`K1b/TRACKER.md`, 643) count newline characters. K1a.md notes the same convention for files without a final newline.

**Layout.** §§1–12 follow `K1b/ARTIFACT-TEMPLATE.md`. §13 is the Pass B expectations exactly as committed at `9328eb6`. §§14–20 are Pass D and E: semantic verification, faults, deviations from §13, the relationship inventory, the existence/boundary/neutrality/polarity audits, the lessons applied, and the self-contained verification code.

## 1. Reviewer navigation

**Source.** 644 lines with no heading-level markers. The analyzed parts are:
- background definition (7);
- definitions and classification (11–56);
- baseline evaluation and secondary hypertension (57–98);
- aspirin (99–126, 134);
- treatment threshold (142–143);
- medications, acute treatment, warning signs, surveillance, delivery and intrapartum care (147–409);
- postpartum, breastfeeding, contraception and long-term follow-up (416–475);
- one coding note (518);
- the LOINC "Clinical Significance" cells (530–546);
- the five CDS alerts (578–606).

The code tables, references and evidence are excluded (§2).

**Dense regions:**
- the disorder profiles and severe features (22–55, CHTN-R006–R010);
- the medications (147–213, R036–R065);
- the laboratory surveillance table (271–277, G07–G11, 27 records);
- the superimposed-preeclampsia criteria (281–299, R105–R107);
- antenatal testing and Doppler tables (305–334, G12–G20);
- delivery timing (343–371, R141–R154);
- breastfeeding table (434–441, G31, 14 records);
- CDS alerts (580–604, G36–G40).

**Most likely to be wrong, and why:**
- **Slash thresholds.** "≥140/90", "≥160/110" and "≥150/100" in conditions are structural `connective` ambiguities (R034, R076, R105, R184, R233–R235). The slash targets ("<140/90", "<160/110", "<130/80") are non-structural `reference` ambiguities, because they are action content (§10 F3).
- **Crossed readings.** R002 (3), R008 (8), R010 (8), R029 (4), R105 (4), R154 (4).
- **Existence readings (r3 §16).** There are 4 `unconditional` readings: R057, R058, R061 and R065. There are 5 `absent` readings: R142 at 345, and R176, R177, R182 and R183 for the Purpose cells at 421 and 423 (§18.1).
- **Conflicts recorded.**
  - R005 conflicts with R004: the literal mild/severe overlap.
  - R240 (CDS #4, twice-weekly NST) conflicts with R108 (weekly at 307).
  - R241 (CDS #4, biweekly growth ultrasound) conflicts with R122 (every 3–4 weeks).
- **Table splitting.** One record per test and row (lab table), one per cell action (Doppler table), and a separate record for each "or at diagnosis if presenting later" clause (348–350). Comma qualifiers in a scenario cell are conjoined (§13.1 item 7).
- **Acute treatment options ungrouped.** R068–R070 are linked by `alternative-to` but are not grouped. Blank lines 227 and 233 separate the entries, so no group can cite one contiguous block (§10 F4).
- **Dependencies.** 320 `depends-on` edges from 17 producers. The verifier derives them independently from condition wording, with 5 justified exception classes (§14.3).

**Unusual features:**
- The source repeats its own body as CDS alerts (580–604), and those alerts both refine and contradict body records.
- The LOINC table's "Clinical Significance" column carries rules: the severe-feature producers R225/R226 and the suspicion producer R230.
- Postpartum and breastfeeding tables mix requirements with "Purpose" text.

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|
| 1–4 | excluded | title-metadata | Title, subtitle and framing lines. | — |
| 5–7 | analyzed |  |  | R001 (1) |
| 8–10 | excluded | guideline-history | Guideline update history (2019 bulletin, 2022 CHAP advisory). | — |
| 11–126 | analyzed |  |  | R002–R031 (30) |
| 127–133 | excluded | rationale-evidence | Aspirin evidence and rationale; line 134 is analyzed. | — |
| 134–143 | analyzed |  |  | R032–R035 (4) |
| 144–146 | excluded | guideline-history | History of the treatment threshold (CHAP). | — |
| 147–409 | analyzed |  |  | R036–R173 (138) |
| 410–415 | excluded | background | Postpartum risk background (heading and statistics). | — |
| 416–475 | analyzed |  |  | R174–R219 (46) |
| 476–516 | excluded | terminology-reference | ICD-10-CM code tables. | — |
| 517–519 | analyzed |  |  | R220 (1) |
| 520–529 | excluded | terminology-reference | SNOMED CT code table. | — |
| 530–546 | analyzed |  |  | R221–R230 (10) |
| 547–577 | excluded | terminology-reference | RxNorm and CPT code tables. | — |
| 578–606 | analyzed |  |  | R231–R244 (14) |
| 607–637 | excluded | reference-list | References and terminology sources. | — |
| 638–640 | excluded | title-metadata | End-of-document marker. | — |
| 641–642 | excluded | background | Closing summary paragraph. | — |
| 643–644 | excluded | title-metadata | Preparation date and basis. | — |

Totals: 501 analyzed / 143 excluded / 644 lines.

Every excluded segment was read line by line before exclusion. The analyzed segments contain lines that start no record: headings, blank lines, code lines such as 25/30/35/40 and 124–125, rationale clauses, and the interpretation cells listed in §13.2 "Expected non-records". §8.3 lists each kind.

## 3. Counts (from the checker summary)

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json: 244 records (244 not restating), 507 conditions, 40 groups, 67 records with modalitySource
  record provenance: {'explicit': 220, 'interpretation': 16, 'unstated-clinical': 8}
  condition provenance: {'explicit': 478, 'interpretation': 29}
  patterns (records, certain): {'alternative-recommendations': 26, 'completion-of-earlier-actions': 20, 'conditional-follow-up': 8, 'conflicting-recommendations': 6, 'conjunctions-alternatives': 106, 'dependent-decisions': 87, 'exclusions-contraindications': 31, 'missing-source-information': 8, 'mixed-evidence-scope': 7, 'multiple-indications': 40, 'other': 37, 'provider-judgment': 9, 'repeated-assessment': 54, 'required-prerequisites': 2, 'temporal-conditions': 134}
  reading-dependent patterns (records): {'conjunctions-alternatives': 7, 'exclusions-contraindications': 2, 'mixed-evidence-scope': 2, 'multiple-indications': 10, 'temporal-conditions': 8}
  ambiguities by kind: {'connective (structural)': 7, 'enumeration (structural)': 9, 'modality': 4, 'qualifier-scope (structural)': 9, 'reference': 17, 'reference (structural)': 9}
  records absent under some reading (all their patterns reading-dependent): 5
RESULT: pass (0 problems)
```

| Measure | Value |
|---|---|
| Records / distinct (not restating) | 244 / 244 (no `restates`) |
| Conditions | 507 in total. A condition is used either in every reading or only in some; the checker does not split them, and the oracle shows no condition is unused in every reading |
| Record provenance | explicit 220, interpretation 16, unstated-clinical 8 |
| Condition provenance | explicit 478, interpretation 29 |
| Groups / records with `modalitySource` | 40 / 67 |
| Omission records (`unstated-clinical`) | 8 |
| Ambiguities | 55: 34 structural (connective 7, enumeration 9, qualifier-scope 9, reference 9) and 21 non-structural (reference 17, modality 4) |
| Records with an `unconditional` / `absent` reading | 4 / 5 |
| Relations (edges) | depends-on 320, refines 111, alternative-to 15, follows 12, about 17, conflicts-with 3 (478 in total) |

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|
| alternative-recommendations | 26 | 0 |
| completion-of-earlier-actions | 20 | 0 |
| conditional-follow-up | 8 | 0 |
| conflicting-recommendations | 6 | 0 |
| conjunctions-alternatives | 106 | 7 |
| dependent-decisions | 87 | 0 |
| exclusions-contraindications | 31 | 2 |
| missing-source-information | 8 | 0 |
| mixed-evidence-scope | 7 | 2 |
| multiple-indications | 40 | 10 |
| other | 37 | 0 |
| provider-judgment | 9 | 0 |
| repeated-assessment | 54 | 0 |
| required-prerequisites | 2 | 0 |
| temporal-conditions | 134 | 8 |

The reading-dependent column is never added into the definitive one.

Record counts and edge counts are different measures. `conditional-follow-up` is carried by 8 records, while there are 12 `follows` edges (R075 alone has 4). `alternative-recommendations` is carried by 26 records (both ends of the 15 `alternative-to` edges). `conflicting-recommendations` is carried by 6 records (both ends of the 3 `conflicts-with` edges).

## 4. Ambiguities and competing readings

Every ambiguity, from the records (descriptions abridged; the full text is in each record). Structural ambiguities give one logic per reading; non-structural ones change action content or modality, not the conditions. "Patterns that differ" is the record's `readingDependentPatterns` field, which the checker derives.

| Record | Kind | Structural? | Source words (description, abridged) | Readings |
|---|---|---|---|---|
| R002 (14) | qualifier-scope | yes | 'documented on at least two occasions at least 4 hours apart' follows the second of two findings joined by 'OR', and the clause 'either documented before pregna… | `(c1 or c2) and c3 and (c4 or c5)`; `(c1 or (c2 and c3)) and (c4 or c5)`; `c1 or (c2 and c3 and (c4 or c5))` |
| R006 (23) | enumeration | yes | The two attributes are listed without a connective (§6.4): together or each on its own. Each attribute joins its two values with 'or'. 'no proteinuria required … | `(c1 or c2) and (c3 or c4)`; `(c1 or c2) or (c3 or c4)` |
| R007 (28) | enumeration | yes | The onset attribute and the two feature clauses are listed without a connective (§6.4): together or each on its own. 'in previously normotensive patient' attach… | `c1 and (c2 and c3) and not c4 and not c5`; `c1 or (c2 and c3) or (not c4 and not c5)` |
| R008 (33) | enumeration | yes | Three open points, crossed in one structural ambiguity: the two attributes are listed without a connective (together or each on its own, §6.4); the parenthetica… | `c1 and ((c2 and c3) or (c6 and not c7))`; `c1 and (c2 and (c3 or (c6 and not c7)))`; `c1 and ((c2 and (c4 or c5)) or (c6 and not c7))`; `c1 and (c2 and ((c4 or c5) or (c6 and not c7)))`; `c1 or ((c2 and c3) or (c6 and not c7))`; `c1 or (c2 and (c3 or (c6 and not c7)))`; `c1 or ((c2 and (c4 or c5)) or (c6 and not c7))`; `c1 or (c2 and ((c4 or c5) or (c6 and not c7)))` |
| R009 (38) | enumeration | yes | The two attributes are listed without a connective (§6.4): together or each on its own. In the features attribute, 'in patient with chronic hypertension' follow… | `(c1 and c2) and ((c3 or c4) and c5)`; `(c1 and c2) and (c3 or (c4 and c5))`; `(c1 and c2) or ((c3 or c4) and c5)`; `(c1 and c2) or (c3 or (c4 and c5))` |
| R010 (42) | qualifier-scope | yes | 'Any Single Feature Qualifies' settles `or` across the features. Three open scopes are crossed in this one structural ambiguity: 'on two occasions at least 4 ho… | `((c1 or c2) and (c3 or c4)) or c5 or ((c6 or c7) and not c8) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15`; `((c1 or c2) and (c3 or c4)) or c5 or (c6 or (c7 and not c8)) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15`; `((c1 or c2) and c3 and not c4) or c5 or ((c6 or c7) and not c8) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15`; `((c1 or c2) and c3 and not c4) or c5 or (c6 or (c7 and not c8)) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15`; `(c1 or (c2 and (c3 or c4))) or c5 or ((c6 or c7) and not c8) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15`; `(c1 or (c2 and (c3 or c4))) or c5 or (c6 or (c7 and not c8)) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15`; `(c1 or (c2 and c3 and not c4)) or c5 or ((c6 or c7) and not c8) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15`; `(c1 or (c2 and c3 and not c4)) or c5 or (c6 or (c7 and not c8)) or (c9 or c10) or c11 or (c12 and c13 and not c14) or c15` |
| R010 (42) | reference | no | Line 50 states the hepatic threshold twice: 'elevated to twice the upper limit of normal' (at least 2× ULN) and '(AST or ALT >2× ULN)' (more than 2× ULN). The t… | at least twice the upper limit of normal; more than twice the upper limit of normal |
| R026 (87) | enumeration | yes | 'ANY of the following' settles `or` across the bullets. Two bullets list findings after a colon without a connective: 'Episodic symptoms: palpitations, headache… | `c1 and (c2 or c3 or c4 or c5 or c11 or (c6 or c7 or c8) or (c9 or c10))`; `c1 and (c2 or c3 or c4 or c5 or c11 or (c6 or c7 or c8) or (c9 and c10))`; `c1 and (c2 or c3 or c4 or c5 or c11 or (c6 and c7 and c8) or (c9 or c10))`; `c1 and (c2 or c3 or c4 or c5 or c11 or (c6 and c7 and c8) or (c9 and c10))` |
| R029 (103) | reference | yes | 'Any Single Factor' settles `or`. Two items name a category with listed criteria: 'Chronic kidney disease (baseline creatinine >1.1 mg/dL or known renal disease… | `c1 or c2 or c3 or c4 or c5 or c8`; `c1 or c2 or c3 or c4 or c5 or (c9 or c10)`; `c1 or c2 or c3 or c4 or (c6 or c7) or c8`; `c1 or c2 or c3 or c4 or (c6 or c7) or (c9 or c10)` |
| R030 (111) | reference | no | The count '≥2 Factors' is kept as one verbatim condition (accepted GDM M3 convention for k-of-n criteria). Lines 116 and 117 each name two factors under one bul… | a bullet counts as one factor; each named factor counts |
| R034 (142) | connective | yes | '≥140/90 mmHg' joins two findings, systolic and diastolic pressure, with a slash, which admits either connective (§6.4; accepted GDM-R048/R189). The source writ… | `c1 or c2`; `c1 and c2` |
| R035 (143) | reference | no | The target '<140/90 mmHg' joins systolic and diastolic pressure with a slash. It is action content, not a condition, so the two readings change no condition; a … | both values below the target; either value below the target |
| R038 (154) | enumeration | yes | The contraindications are listed without a connective (§6.4): any one, or all together (as GERD abs_ci). | `c1 or c2 or c3 or c4`; `c1 and c2 and c3 and c4` |
| R053 (192) | modality | no | 'typically' ('Not typically initiated de novo') leaves open whether the source describes usual practice or gives an instruction (as THY-R251 'typically require'… | describes usual practice; instructs |
| R057 (201) | qualifier-scope | yes | 'DISCONTINUE IMMEDIATELY upon pregnancy confirmation; switch to …': the words leave open whether 'upon pregnancy confirmation' also governs the switch after the… | `c1`; **unconditional** |
| R058 (201) | qualifier-scope | yes | 'DISCONTINUE IMMEDIATELY upon pregnancy confirmation; switch to …': the words leave open whether 'upon pregnancy confirmation' also governs the switch after the… | `c1`; **unconditional** |
| R061 (207) | qualifier-scope | yes | 'DISCONTINUE IMMEDIATELY upon pregnancy confirmation; switch to …': the words leave open whether 'upon pregnancy confirmation' also governs the switch after the… | `c1`; **unconditional** |
| R061 (207) | reference | no | 'pregnancy-compatible agent' is not defined. The first-line heading says 'Safe in Pregnancy' (line 147); line 201 names labetalol or nifedipine for the same swi… | the first-line agents ('Safe in Pregnancy', line 147); any agent not listed as contraindicated; labetalol or nifedipine, as at line 201 |
| R065 (213) | qualifier-scope | yes | The item states its rationale, 'Risk of fetal cyanide toxicity with prolonged infusion'. The words leave open whether the contraindication is limited to prolong… | `c1`; **unconditional** |
| R066 (217) | qualifier-scope | yes | 'Persistent' precedes the first value and 'for ≥15 minutes' follows the second (§5.1 rule 3). The words leave open whether both qualifiers govern both values, o… | `(c1 or c2) and c3 and c4`; `(c1 and c3) or (c2 and c4)` |
| R068 (222) | reference | no | The target '<160/110 mmHg' joins systolic and diastolic pressure with a slash. It is action content, not a condition, so the two readings change no condition; a… | both values below the target; either value below the target |
| R073 (241) | reference | no | The target '<160/110 mmHg' joins systolic and diastolic pressure with a slash. It is action content, not a condition, so the two readings change no condition; a… | both values below the target; either value below the target |
| R076 (245) | connective | yes | '≥160/110 mmHg' joins two findings, systolic and diastolic pressure, with a slash, which admits either connective (§6.4; accepted GDM-R048/R189). The source wri… | `c1 and (c2 or c3 or c4 or c5 or c6 or c7 or c8 or ((c9 or c10) and c11) or c12 or (c13 and c14))`; `c1 and (c2 or c3 or c4 or c5 or c6 or c7 or c8 or ((c9 and c10) and c11) or c12 or (c13 and c14))` |
| R080 (273) | reference | no | 'AST/ALT' joins two tests with a slash in an action. The readings change no condition (action content), so this is a non-structural reference ambiguity. | both tests; either test |
| R085 (274) | reference | no | 'AST/ALT' joins two tests with a slash in an action. The readings change no condition (action content), so this is a non-structural reference ambiguity. | both tests; either test |
| R089 (275) | reference | no | 'AST/ALT' joins two tests with a slash in an action. The readings change no condition (action content), so this is a non-structural reference ambiguity. | both tests; either test |
| R093 (276) | reference | no | 'AST/ALT' joins two tests with a slash in an action. The readings change no condition (action content), so this is a non-structural reference ambiguity. | both tests; either test |
| R097 (277) | reference | no | 'AST/ALT' joins two tests with a slash in an action. The readings change no condition (action content), so this is a non-structural reference ambiguity. | both tests; either test |
| R102 (277) | reference | no | 'AST/ALT' joins two tests with a slash in an action. The readings change no condition (action content), so this is a non-structural reference ambiguity. | both tests; either test |
| R105 (281) | connective | yes | 'ANY of the following' settles `or` across the leaf criteria (the capitalized labels group them). Two open points are crossed in this one structural ambiguity: … | `c1 and c2 and (((c3 or c4) and not c5) or c6 or (c7 and (c8 or c9) and c10) or c11 or (c12 or c13) or (c14 or c15) or c16 or ((c17 or c18) and c19))`; `c1 and c2 and (((c3 or c4) and not c5) or c6 or (c7 and (c8 or c9) and c10) or c11 or (c12 or c13) or (c14 or c15) or c16 or (c17 or (c18 and c19)))`; `c1 and c2 and (((c3 or c4) and not c5) or c6 or (c7 and (c8 and c9) and c10) or c11 or (c12 or c13) or (c14 or c15) or c16 or ((c17 or c18) and c19))`; `c1 and c2 and (((c3 or c4) and not c5) or c6 or (c7 and (c8 and c9) and c10) or c11 or (c12 or c13) or (c14 or c15) or c16 or (c17 or (c18 and c19)))` |
| R115 (310) | qualifier-scope | yes | 'without severe features' follows the second of two disorders joined by 'or' (§5.1 rule 3): it may govern both or preeclampsia only. | `(c1 or c2) and not c3`; `c1 or (c2 and not c3)` |
| R116 (310) | qualifier-scope | yes | 'without severe features' follows the second of two disorders joined by 'or' (§5.1 rule 3): it may govern both or preeclampsia only. | `(c1 or c2) and not c3`; `c1 or (c2 and not c3)` |
| R127 (331) | modality | no | 'typically' ('typically ≥37 weeks') leaves open whether the source describes usual practice or gives an instruction (as THY-R251 'typically require'). The condi… | describes usual practice; instructs |
| R133 (333) | modality | no | 'typically' ('Delivery typically at 34-37 weeks') leaves open whether the source describes usual practice or gives an instruction (as THY-R251 'typically requir… | describes usual practice; instructs |
| R137 (334) | modality | no | 'typically' ('typically recommended') leaves open whether the source describes usual practice or gives an instruction (as THY-R251 'typically require'). The con… | describes usual practice; instructs |
| R137 (334) | reference | no | '≥32-34 weeks' gives a range as a lower bound: at or after 32 weeks, or at or after 34 weeks. The condition is the same in both readings (its text is kept). | ≥32 weeks; ≥34 weeks |
| R142 (345) | reference | yes | 'Low-risk scenario; await spontaneous labor or favorable cervix' is the Rationale cell of the row. The words leave open whether the cell states an instruction o… | `c1 and c2 and not c3`; **absent** |
| R153 (355) | enumeration | yes | 'The following maternal conditions warrant delivery' lists eight items without a connective and without 'any' (§6.4): any one, or the items together. 'with', 'd… | `(c1) or (c2 and c3) or (c4 and c5) or (c6 and c7) or (c8 or c9 or c10) or (c11 or c12) or (c13 and c14) or c15`; `(c1) and (c2 and c3) and (c4 and c5) and (c6 and c7) and (c8 or c9 or c10) and (c11 or c12) and (c13 and c14) and c15` |
| R154 (366) | enumeration | yes | The four indications are listed without a connective (§6.4): any one, or together. The first names a category with its criteria in a parenthetical ('Category II… | `c1 or (c4 and c5) or c6 or c7`; `(c2 or c3) or (c4 and c5) or c6 or c7`; `c1 and (c4 and c5) and c6 and c7`; `(c2 or c3) and (c4 and c5) and c6 and c7` |
| R164 (396) | enumeration | yes | The parenthetical lists two manifestations of the category without a connective (§6.4, §5.2): the category applies, or any listed manifestation, or both togethe… | `c1`; `c2 or c3`; `c2 and c3` |
| R165 (400) | reference | no | The target '<140/90 mmHg' joins systolic and diastolic pressure with a slash. It is action content, not a condition, so the two readings change no condition; a … | both values below the target; either value below the target |
| R168 (403) | reference | yes | 'For acute severe hypertension during labor (≥160/110 mmHg):' names the category and a parenthetical threshold with a slash. The words leave open whether the ca… | `c1 and c2`; `c2 and (c3 or c4)`; `c2 and (c3 and c4)` |
| R169 (403) | reference | yes | 'For acute severe hypertension during labor (≥160/110 mmHg):' names the category and a parenthetical threshold with a slash. The words leave open whether the ca… | `c1 and c2`; `c2 and (c3 or c4)`; `c2 and (c3 and c4)` |
| R170 (404) | reference | yes | 'For acute severe hypertension during labor (≥160/110 mmHg):' names the category and a parenthetical threshold with a slash. The words leave open whether the ca… | `c1 and c2`; `c2 and (c3 or c4)`; `c2 and (c3 and c4)` |
| R176 (421) | reference | yes | The row's Purpose cell reads 'Comprehensive evaluation; medication adjustment'. The words leave open whether the cell names actions of its own or states the aim… | `c1 and c2`; **absent** |
| R177 (421) | reference | yes | The row's Purpose cell reads 'Comprehensive evaluation; medication adjustment'. The words leave open whether the cell names actions of its own or states the aim… | `c1 and c2`; **absent** |
| R182 (423) | reference | yes | The row's Purpose cell reads 'Ensure BP normalizing; evaluate for chronic hypertension if persistent'. The words leave open whether 'Ensure BP normalizing' is a… | `c1`; **absent** |
| R183 (423) | reference | yes | The row's Purpose cell reads 'Ensure BP normalizing; evaluate for chronic hypertension if persistent'. The words leave open whether 'evaluate for chronic hypert… | `c1 and c2`; **absent** |
| R184 (429) | connective | yes | '≥150/100 mmHg' joins two findings, systolic and diastolic pressure, with a slash, which admits either connective (§6.4; accepted GDM-R048/R189). The source wri… | `c1 and (c2 or c3)`; `c1 and (c2 and c3)` |
| R185 (430) | reference | no | The target '<130/80 mmHg' joins systolic and diastolic pressure with a slash. It is action content, not a condition, so the two readings change no condition; a … | both values below the target; either value below the target |
| R233 (589) | connective | yes | '≥140/90 mmHg' joins two findings, systolic and diastolic pressure, with a slash, which admits either connective (§6.4; accepted GDM-R048/R189). The source writ… | `(c1 or c2) and c3`; `(c1 and c2) and c3` |
| R234 (589) | connective | yes | '≥140/90 mmHg' joins two findings, systolic and diastolic pressure, with a slash, which admits either connective (§6.4; accepted GDM-R048/R189). The source writ… | `(c1 or c2) and c3`; `(c1 and c2) and c3` |
| R235 (589) | connective | yes | '≥140/90 mmHg' joins two findings, systolic and diastolic pressure, with a slash, which admits either connective (§6.4; accepted GDM-R048/R189). The source writ… | `(c1 or c2) and c3`; `(c1 and c2) and c3` |
| R235 (589) | reference | no | The target '<140/90 mmHg' joins systolic and diastolic pressure with a slash. It is action content, not a condition, so the two readings change no condition; a … | both values below the target; either value below the target |
| R241 (599) | reference | no | 'biweekly' means twice a week or every two weeks. The conditions are the same in both readings; under both it differs from 'every 3-4 weeks' (line 322). | twice a week; every two weeks |

## 5. Repeated and refined requirements

No record `restates` another: every later occurrence adds something (a row, a time, an agent, a population, or a different modality). There are 111 `refines` edges. The rules followed are:
- the target is the first occurrence of the same action (§8.2);
- refines never crosses classification and action (verified in §14.2);
- education, counseling, scheduling and switching are actions different from the clinical action they concern (GERD F2).

| Record | Relation | Target | What is added or changed |
|---|---|---|---|
| R002 (14) | refines | R001 (7) | adds the pressure thresholds and the two-occasion rule to the same classification |
| R003 (14) | refines | R002 (14) | a second, retrospective route to the same classification |
| R006 (23) | refines | R001 (7) | the same classification as an attribute profile |
| R030 (111) | refines | R029 (103) | the same prophylaxis for a different combination of risk factors |
| R031 (122) | refines | R029 (103) | dose, route and timing of the aspirin prophylaxis; stated without the risk conditions |
| R033 (134) | refines | R029 (103) | the timing of the same prophylaxis |
| R035 (143) | refines | R034 (142) | the target of the same treatment |
| R037 (151) | refines | R036 (149) | a dose increase of the same agent |
| R041 (161) | refines | R040 (159) | a higher dose of the same agent |
| R045 (167) | refines | R044 (164) | the same formulation, stated as a product line restricted to acute use |
| R047 (173) | refines | R046 (171) | a dose increase of the same agent |
| R049 (181) | refines | R048 (179) | a dose increase of the same agent |
| R054 (192) | refines | R052 (190) | the same continuation, for any established thiazide rather than one taken before pregnancy |
| R068 (222) | refines | R039 (157) | the IV formulation's acute regimen |
| R069 (228) | refines | R050 (186) | the IV formulation's acute regimen |
| R070 (234) | refines | R044 (164) | the acute regimen of the formulation permitted only for acute severe hypertension |
| R071 (235) | refines | R070 (234) | a way of giving the same dose |
| R072 (236) | refines | R070 (234) | a repeat of the same dose |
| R078 (273) | refines | R017 (73) | the same test under a surveillance row |
| R079 (273) | refines | R012 (64) | the same test under a surveillance row |
| R080 (273) | refines | R015 (69) | the same test under a surveillance row |
| R080 (273) | refines | R016 (70) | the same test under a surveillance row |
| R081 (273) | refines | R019 (77) | the same test under a surveillance row |
| R083 (274) | refines | R017 (73) | the same test under a surveillance row |
| R084 (274) | refines | R012 (64) | the same test under a surveillance row |
| R085 (274) | refines | R015 (69) | the same test under a surveillance row |
| R085 (274) | refines | R016 (70) | the same test under a surveillance row |
| R086 (274) | refines | R019 (77) | the same test under a surveillance row |
| R087 (275) | refines | R017 (73) | the same test under a surveillance row |
| R088 (275) | refines | R012 (64) | the same test under a surveillance row |
| R089 (275) | refines | R015 (69) | the same test under a surveillance row |
| R089 (275) | refines | R016 (70) | the same test under a surveillance row |
| R090 (275) | refines | R019 (77) | the same test under a surveillance row |
| R091 (276) | refines | R017 (73) | the same test under a surveillance row |
| R092 (276) | refines | R012 (64) | the same test under a surveillance row |
| R093 (276) | refines | R015 (69) | the same test under a surveillance row |
| R093 (276) | refines | R016 (70) | the same test under a surveillance row |
| R094 (276) | refines | R019 (77) | the same test under a surveillance row |
| R095 (277) | refines | R017 (73) | the same test under a surveillance row |
| R096 (277) | refines | R012 (64) | the same test under a surveillance row |
| R097 (277) | refines | R015 (69) | the same test under a surveillance row |
| R097 (277) | refines | R016 (70) | the same test under a surveillance row |
| R099 (277) | refines | R019 (77) | the same test under a surveillance row |
| R100 (277) | refines | R095 (277) | the same test, daily when inpatient |
| R101 (277) | refines | R096 (277) | the same test, daily when inpatient |
| R102 (277) | refines | R097 (277) | the same test, daily when inpatient |
| R103 (277) | refines | R098 (277) | the same test, daily when inpatient |
| R104 (277) | refines | R099 (277) | the same test, daily when inpatient |
| R105 (281) | refines | R009 (38) | the same classification with its criteria |
| R106 (299) | refines | R105 (281) | the platelet criterion alone, stated as particularly diagnostic |
| R107 (299) | refines | R106 (299) | the same platelet evidence, with population and timing |
| R110 (308) | refines | R108 (307) | the same test for another row |
| R111 (308) | refines | R109 (307) | the same test for another row |
| R112 (309) | refines | R108 (307) | the same test for another row |
| R113 (309) | refines | R109 (307) | the same test for another row |
| R115 (310) | refines | R108 (307) | the same test for another row |
| R116 (310) | refines | R109 (307) | the same test for another row |
| R117 (311) | refines | R108 (307) | the same test for another row |
| R122 (322) | refines | R120 (318) | the interval and start of the serial ultrasounds |
| R123 (323) | refines | R120 (318) | a changed interval when growth restriction is diagnosed |
| R125 (331) | refines | R124 (327) | the interval of the Doppler surveillance for this finding |
| R126 (331) | refines | R125 (331) | a longer interval when stable |
| R128 (332) | refines | R124 (327) | the interval of the Doppler surveillance for this finding |
| R129 (332) | refines | R127 (331) | delivery timing for this finding |
| R130 (333) | refines | R124 (327) | the interval of the Doppler surveillance for this finding |
| R133 (333) | refines | R127 (331) | delivery timing for this finding |
| R134 (334) | refines | R131 (333) | admission, required rather than considered, for this finding |
| R136 (334) | refines | R118 (311) | continuous monitoring, directed rather than considered, for this finding |
| R137 (334) | refines | R127 (331) | delivery timing for this finding |
| R141 (345) | refines | R127 (331) | delivery timing for this row |
| R143 (346) | refines | R141 (345) | delivery timing for another row |
| R144 (347) | refines | R141 (345) | delivery timing for another row |
| R146 (348) | refines | R141 (345) | delivery timing for another row |
| R147 (348) | refines | R146 (348) | the same delivery, at diagnosis when presenting later |
| R148 (349) | refines | R141 (345) | delivery timing for another row |
| R149 (349) | refines | R148 (349) | the same delivery, at diagnosis when presenting later |
| R150 (350) | refines | R141 (345) | delivery timing for another row |
| R151 (350) | refines | R150 (350) | the same delivery, at diagnosis when presenting later |
| R152 (351) | refines | R141 (345) | delivery timing for another row |
| R153 (355) | refines | R127 (331) | delivery, immediately and regardless of gestational age, for these conditions |
| R154 (366) | refines | R127 (331) | delivery, immediate or expedited, for these fetal indications |
| R156 (383) | refines | R155 (378) | a lower maintenance rate when creatinine is raised |
| R166 (400) | refines | R165 (400) | the same continuation, oral, permitted |
| R168 (403) | refines | R068 (222) | the same acute regimen during labor |
| R169 (403) | refines | R069 (228) | the same acute regimen during labor |
| R180 (423) | refines | R174 (420) | a later blood pressure assessment |
| R184 (429) | refines | R034 (142) | the same treatment initiation, postpartum, at a different threshold |
| R185 (430) | refines | R035 (143) | the treatment target, postpartum and long-term |
| R186 (436) | refines | R040 (159) | the same agent while breastfeeding |
| R187 (437) | refines | R036 (149) | the same agent while breastfeeding |
| R189 (437) | refines | R064 (212) | the same agent while breastfeeding, with caution rather than contraindicated |
| R192 (438) | refines | R055 (198) | an ACE inhibitor while breastfeeding |
| R193 (438) | refines | R055 (198) | an ACE inhibitor while breastfeeding |
| R194 (438) | refines | R055 (198) | ACE inhibitors while breastfeeding |
| R195 (439) | refines | R059 (204) | ARBs while breastfeeding |
| R196 (440) | refines | R046 (171) | the same agent while breastfeeding |
| R200 (443) | refines | R192 (438) | the same preference, postpartum, when the class is needed |
| R201 (443) | refines | R055 (198) | the same class, postpartum |
| R208 (468) | refines | R174 (420) | a later, annual blood pressure assessment |
| R229 (545) | refines | R014 (66) | the potassium of the baseline electrolytes, monitored during treatment |
| R231 (584) | refines | R029 (103) | the same prophylaxis, ordered at 12-16 weeks |
| R233 (589) | refines | R034 (142) | the same treatment at the same threshold, with the agent named |
| R234 (589) | refines | R034 (142) | the same treatment at the same threshold, with the agent named |
| R235 (589) | refines | R035 (143) | the same target under the alert's trigger |
| R236 (594) | refines | R056 (201) | the same discontinuation |
| R236 (594) | refines | R060 (207) | the same discontinuation |
| R237 (594) | refines | R057 (201) | the same switch |
| R238 (594) | refines | R058 (201) | the same switch |
| R240 (599) | refines | R108 (307) | the same test, ordered by the alert |
| R241 (599) | refines | R120 (318) | the same serial ultrasounds at another interval |
| R242 (604) | refines | R175 (421) | the same visit, scheduled by the alert |

## 6. Shared conditions and relationships

### 6.1 Groups

Each group's shared citations are cited identically by every non-omission member and are used in every non-absent reading. The checker enforces this, and the verifier rechecks it (§14.2). Guard polarity is inherited without change: the shared conditions are positive indications in every group. Exclusions such as "no medications" (307) and "without severe features" (275, 276, 310, 348, 349) are member conditions, negated in each member's own logic.

| Group | Members | Shared citations | Note |
|---|---|---|---|
| G01 | R027, R028 | — | line 97: consultation with Maternal-Fetal Medicine and with medical specialists |
| G02 | R042, R043, R044 | — | line 164: nifedipine contraindication, immediate-release avoidance and its acute-only permission |
| G03 | R053, R054 | — | line 192: thiazide initiation statement and continuation permission |
| G04 | R056, R057, R058 | — | line 201: ACE-inhibitor discontinuation and the two alternative switches (the switch's scope is open, so nothing is shared) |
| G05 | R060, R061 | — | line 207: ARB discontinuation and switch |
| G06 | R076, R077 | 247 “all patients with chronic hypertension” | lines 245-267: warning signs requiring immediate evaluation and the education about them |
| G07 | R078, R079, R080, R081 | 273 “Chronic HTN”; 273 “well-controlled on stable medications” | line 273: laboratory surveillance row 'Chronic HTN, well-controlled on stable medications' |
| G08 | R083, R084, R085, R086 | 274 “Chronic HTN”; 274 “requiring medication titration”; 274 “new symptoms” | line 274: laboratory surveillance row 'Chronic HTN, requiring medication titration or new symptoms' |
| G09 | R087, R088, R089, R090 | 275 “Gestational hypertension”; 275 “severe features” | line 275: laboratory surveillance row 'Gestational hypertension without severe features' |
| G10 | R091, R092, R093, R094 | 276 “Preeclampsia”; 276 “severe features” | line 276: laboratory surveillance row 'Preeclampsia without severe features' |
| G11 | R095, R096, R097, R098, R099, R100, R101, R102, R103, R104 | 277 “Preeclampsia”; 277 “with severe features”; 277 “superimposed preeclampsia” | line 277: laboratory surveillance row 'Preeclampsia with severe features or superimposed preeclampsia' (twice weekly and daily if inpatient) |
| G12 | R108, R109 | 307 “Chronic HTN”; 307 “well-controlled”; 307 “no medications” | line 307: antenatal testing row 'chronic HTN, well-controlled, no medications' |
| G13 | R110, R111 | 308 “Chronic HTN”; 308 “controlled on medications” | line 308: antenatal testing row 'chronic HTN, controlled on medications' |
| G14 | R112, R113 | 309 “Chronic HTN”; 309 “poorly controlled”; 309 “requiring frequent medication adjustments” | line 309: antenatal testing row 'chronic HTN, poorly controlled or requiring frequent medication adjustments' |
| G15 | R115, R116 | 310 “Gestational hypertension”; 310 “preeclampsia”; 310 “severe features” | line 310: antenatal testing row 'gestational hypertension or preeclampsia without severe features' |
| G16 | R117, R118, R119 | 311 “Preeclampsia”; 311 “with severe features”; 311 “superimposed preeclampsia” | line 311: antenatal testing row 'preeclampsia with severe features or superimposed preeclampsia' |
| G17 | R125, R126, R127 | 331 “Normal UA Doppler”; 331 “with FGR” | line 331: UA Doppler row 'normal UA Doppler with FGR' |
| G18 | R128, R129 | 332 “Elevated systolic/diastolic (S/D) ratio >95th percentile”; 325 “Fetal Growth Restriction” | line 332: UA Doppler row 'elevated S/D ratio >95th percentile' |
| G19 | R130, R131, R132, R133 | 333 “Absent end-diastolic velocity (AEDV)”; 325 “Fetal Growth Restriction” | line 333: UA Doppler row 'absent end-diastolic velocity' |
| G20 | R134, R135, R136, R137, R138, R139 | 334 “Reversed end-diastolic velocity (REDV)”; 325 “Fetal Growth Restriction” | line 334: UA Doppler row 'reversed end-diastolic velocity' |
| G21 | R141, R142 | 345 “Chronic HTN”; 345 “well-controlled”; 345 “without medications” | line 345: delivery row and its rationale cell |
| G22 | R146, R147 | 348 “Gestational hypertension”; 348 “severe features” | line 348: delivery row 'gestational hypertension without severe features' and its 'or at diagnosis if presenting later' branch |
| G23 | R148, R149 | 349 “Preeclampsia”; 349 “severe features” | line 349: delivery row 'preeclampsia without severe features' and its 'or at diagnosis if presenting later' branch |
| G24 | R150, R151 | 350 “Preeclampsia”; 350 “with severe features”; 350 “(stable)” | line 350: delivery row 'preeclampsia with severe features (stable)' and its 'or at diagnosis if presenting later' branch |
| G25 | R157, R158 | — | line 390: reflex monitoring and what absent reflexes may indicate |
| G26 | R159, R160, R161 | — | line 391: respiratory-rate target, the toxicity threshold, and the omission at exactly 12 |
| G27 | R166, R167 | 398 “During Labor” | line 400 (second sentence): continue oral medications or transition to IV |
| G28 | R168, R169, R170 | 402 “during labor” | lines 402-404: actions for acute severe hypertension during labor |
| G29 | R175, R176, R177 | 416 “Postpartum”; 421 “all women with hypertensive disorders of pregnancy” | line 421: postpartum visit row and its purpose cell |
| G30 | R179, R180, R181, R182, R183 | 416 “Postpartum” | line 423: six-week postpartum row and its purpose cell |
| G31 | R186, R187, R188, R189, R190, R191, R192, R193, R194, R195, R196, R197, R198, R199 | — | lines 436-441: breastfeeding medication table cells (the ARB cell restates breastfeeding in its own words, cited instead, so nothing is cited by every member) |
| G32 | R202, R203, R204, R205, R206 | 447 “Women with chronic hypertension” | lines 450-452: safe contraceptive options |
| G33 | R209, R210, R211 | 459 “Women with hypertensive disorders of pregnancy” | line 469: three lifestyle modifications |
| G34 | R213, R214, R215 | 459 “Women with hypertensive disorders of pregnancy” | line 471: management of three other cardiovascular risk factors |
| G35 | R216, R217 | 459 “Women with hypertensive disorders of pregnancy”; 472 “if 10-year ASCVD risk ≥10%” | line 472: aspirin for primary prevention and the discussion with primary care |
| G36 | R231, R232 | 583 “Pregnant patient with chronic hypertension (ICD-10 O10.x)”; 583 “reaches 12-16 weeks gestation”; 583 “no aspirin prescription on medication list” | CDS Alert #1 (lines 583-584): aspirin prophylaxis initiation |
| G37 | R233, R234, R235 | 588 “in pregnant patient with chronic hypertension” | CDS Alert #2 (lines 588-589): blood pressure treatment threshold |
| G38 | R236, R237, R238, R239 | 593 “Pregnant patient prescribed ACE inhibitor”; 593 “ARB” | CDS Alert #3 (lines 593-594): ACE inhibitor/ARB contraindication |
| G39 | R240, R241 | 598 “Pregnant patient with chronic hypertension (ICD-10 O10.x)”; 598 “reaches 32 weeks gestation (or earlier based on control status)”; 598 “no NST orders placed” | CDS Alert #4 (lines 598-599): antenatal surveillance initiation |
| G40 | R242, R243, R244 | 603 “Patient with hypertensive disorder during pregnancy (ICD-10 O10.x, O11.x, O13.x, O14.x, O15.x)”; 603 “discharged postpartum”; 603 “no BP follow-up appointment scheduled within 7-10 days” | CDS Alert #5 (lines 603-604): postpartum blood pressure follow-up |

### 6.2 Other relations

| Record | Relation | Target | Note |
|---|---|---|---|
| R005 (18) | conflicts-with | R004 (17) | a patient with SBP 140-159 and DBP ≥110 (or SBP ≥160 and DBP 90-109) satisfies both definitions under their literal 'OR'; 'MILD (NON-SEVERE)' and 'SEVERE' are incompatible classes and the source does not say which governs (7.14) |
| R020 (78) | follows | R019 (77) | acts on the spot P:Cr result |
| R023 (82) | about | R022 (82) |  |
| R025 (83) | about | R024 (83) |  |
| R058 (201) | alternative-to | R057 (201) | 'or': two agents offered for the same switch |
| R069 (228) | alternative-to | R068 (222) | 'Choose ONE' |
| R070 (234) | alternative-to | R068 (222) | 'Choose ONE' |
| R075 (241) | follows | R067 (218) | acts on the course of the acute treatment |
| R075 (241) | follows | R068 (222) | acts on the course of the acute treatment |
| R075 (241) | follows | R069 (228) | acts on the course of the acute treatment |
| R075 (241) | follows | R070 (234) | acts on the course of the acute treatment |
| R082 (273) | about | R079 (273) |  |
| R109 (307) | alternative-to | R108 (307) | 'NST or BPP' |
| R111 (308) | alternative-to | R110 (308) | 'NST or BPP' |
| R113 (309) | alternative-to | R112 (309) | 'NST or BPP' |
| R114 (309) | about | R108 (307) |  |
| R114 (309) | about | R110 (308) |  |
| R114 (309) | about | R112 (309) |  |
| R114 (309) | about | R079 (273) |  |
| R114 (309) | about | R084 (274) |  |
| R114 (309) | about | R141 (345) |  |
| R114 (309) | about | R143 (346) |  |
| R114 (309) | about | R144 (347) |  |
| R116 (310) | alternative-to | R115 (310) | 'NST or BPP' |
| R123 (323) | follows | R122 (322) | acts on the growth ultrasound result |
| R123 (323) | follows | R120 (318) | acts on the growth ultrasound result |
| R126 (331) | follows | R125 (331) | acts on the course of the weekly surveillance |
| R139 (334) | about | R138 (334) |  |
| R139 (334) | about | R137 (334) |  |
| R145 (347) | about | R144 (347) |  |
| R161 (391) | about | R159 (391) |  |
| R161 (391) | about | R160 (391) |  |
| R167 (400) | alternative-to | R166 (400) | 'may be continued or temporarily transitioned' |
| R169 (403) | alternative-to | R168 (403) | 'or' |
| R199 (441) | about | R198 (441) |  |
| R203 (450) | alternative-to | R202 (450) | options under 'SAFE OPTIONS' |
| R204 (450) | alternative-to | R202 (450) | options under 'SAFE OPTIONS' |
| R205 (451) | alternative-to | R202 (450) | options under 'SAFE OPTIONS' |
| R206 (452) | alternative-to | R202 (450) | options under 'SAFE OPTIONS' |
| R216 (472) | follows | R212 (470) | acts on the computed 10-year ASCVD risk |
| R217 (472) | follows | R212 (470) | acts on the computed 10-year ASCVD risk |
| R219 (474) | follows | R218 (474) | communicates the information documented by the preceding sentence |
| R223 (537) | follows | R021 (79) | acts on the dipstick result |
| R234 (589) | alternative-to | R233 (589) | 'labetalol or nifedipine XL' |
| R238 (594) | alternative-to | R237 (594) | 'or' |
| R240 (599) | conflicts-with | R108 (307) | twice weekly here; weekly for chronic hypertension well-controlled without medications (line 307), and both apply at 32-34 weeks |
| R241 (599) | conflicts-with | R122 (322) | every 3-4 weeks at line 322; 'biweekly' here in either reading |

The direction and producers of every `follows` edge are listed in §17.2. The `depends-on` edges, grouped by producer, are:

| Producer | Consumers |
|---|---|
| R001 (7) | 39: R009, R011, R029, R076, R077, R078, R079, R080, R081, R083, R084, R085, R086, R105, R107, R108, R109, R110, R111, R112, R113, R120, R141, R143, R144, R171, R202, R203, R204, R205, R206, R207, R231, R232, R233, R234, R235, R240, R241 |
| R002 (14) | 39: R009, R011, R029, R076, R077, R078, R079, R080, R081, R083, R084, R085, R086, R105, R107, R108, R109, R110, R111, R112, R113, R120, R141, R143, R144, R171, R202, R203, R204, R205, R206, R207, R231, R232, R233, R234, R235, R240, R241 |
| R003 (14) | 6: R202, R203, R204, R205, R206, R207 |
| R004 (17) | 1: R105 |
| R006 (23) | 39: R009, R011, R029, R076, R077, R078, R079, R080, R081, R083, R084, R085, R086, R105, R107, R108, R109, R110, R111, R112, R113, R120, R141, R143, R144, R171, R202, R203, R204, R205, R206, R207, R231, R232, R233, R234, R235, R240, R241 |
| R007 (28) | 8: R087, R088, R089, R090, R115, R116, R146, R147 |
| R008 (33) | 24: R091, R092, R093, R094, R095, R096, R097, R098, R099, R100, R101, R102, R103, R104, R115, R116, R117, R118, R119, R148, R149, R150, R151, R155 |
| R009 (38) | 15: R095, R096, R097, R098, R099, R100, R101, R102, R103, R104, R117, R118, R119, R152, R155 |
| R010 (42) | 34: R007, R008, R009, R087, R088, R089, R090, R091, R092, R093, R094, R095, R096, R097, R098, R099, R100, R101, R102, R103, R104, R115, R116, R117, R118, R119, R146, R147, R148, R149, R150, R151, R152, R155 |
| R066 (217) | 11: R039, R044, R067, R068, R069, R070, R071, R072, R073, R074, R075 |
| R105 (281) | 15: R095, R096, R097, R098, R099, R100, R101, R102, R103, R104, R117, R118, R119, R152, R155 |
| R106 (299) | 15: R095, R096, R097, R098, R099, R100, R101, R102, R103, R104, R117, R118, R119, R152, R155 |
| R158 (390) | 2: R163, R164 |
| R160 (391) | 2: R163, R164 |
| R225 (539) | 34: R007, R008, R009, R087, R088, R089, R090, R091, R092, R093, R094, R095, R096, R097, R098, R099, R100, R101, R102, R103, R104, R115, R116, R117, R118, R119, R146, R147, R148, R149, R150, R151, R152, R155 |
| R226 (540) | 34: R007, R008, R009, R087, R088, R089, R090, R091, R092, R093, R094, R095, R096, R097, R098, R099, R100, R101, R102, R103, R104, R115, R116, R117, R118, R119, R146, R147, R148, R149, R150, R151, R152, R155 |
| R230 (545) | 2: R027, R028 |

## 7. Missing-information contribution (K-014)

| Record | Surrounding text (lines, excerpt) | What the source does not state |
|---|---|---|
| R023 | 82 “additional cardiac risk factors present” | The source does not state which 'additional cardiac risk factors' make the electrocardiogram recommended. |
| R025 | 83 “long-standing hypertension” | The source does not state what duration makes hypertension 'long-standing' for the echocardiogram decision. |
| R082 | 273 “Chronic HTN, well-controlled on stable medications” | The source does not state the laboratory surveillance frequency for chronic hypertension that is well-controlled without medications. |
| R114 | 309 “poorly controlled” | The source does not state what blood pressure control makes chronic hypertension 'well-controlled', 'controlled' or 'poorly controlled'. |
| R139 | 334 “early preterm” | The source does not state what gestational age 'early preterm' denotes, or what applies between it and 32-34 weeks. |
| R145 | 347 “poorly controlled despite maximum medical therapy” | The source does not state the delivery timing for poorly controlled chronic hypertension that is not on maximum medical therapy. |
| R161 | 391 “Maintain >12 breaths/minute; <12 is concerning for toxicity” | The source does not state how a respiratory rate of exactly 12 breaths/minute is treated: it is neither above the maintained '>12' nor in the '<12' range concerning for toxicity. |
| R199 | 441 “High-dose diuretics” | The source does not state what dose of a diuretic counts as 'high-dose' for the caution while breastfeeding. |

No missing content is proposed. The eight records match the omissions expected in §13.2. Seven were present in the first generated draft. The BP-control-category omission (R114) was added in self-review, when the draft was compared with §13 (§8.4).

## 8. Self-review and audits

### 8.1 PROTOCOL §13 questions (answered for this source)

1. **Every analyzed line covered?** Yes. 501 analyzed lines in 9 segments, each starting at least one record. The checker verifies E-COVER and the excerpts. §8.3 lists analyzed lines that start no record and why.
2. **One action, one condition combination and one modality per record?** Yes.
   - Split lines: 164 (3 records), 192 (2), 201 (3), 207 (2), 241 (3), 247/245 (2), 277 (10), 311 (3), each Doppler row, 400 (3), 403/404 (3), 408 (3), 423 (5), 437/438/440 (one record per agent), 469 (3), 471 (3), 472 (2), 474 (2), 545 (2), and every CDS ACTION line.
   - Kept whole: regimens with their parameter bullets (§2), "initiate or resume" (429) and "initiate or titrate" (589), each one action for patients with or without current therapy, and magnesium dosing with its indication (378–384).
3. **Conditions cited, not paraphrased?** Every condition excerpt is a substring of its lines (checker). Condition texts add only disambiguation in parentheses, such as "(of '≥140/90 mmHg')" or "(section heading)".
4. **Connectives taken from the words?**
   - "ANY" (87, 247, 281), "Any Single Factor" (103) and "Any Single Feature" (42) settle `or`.
   - "OR" settles `or` at 14, 17, 18, 45 and 217.
   - Lists with no connective are `enumeration` ambiguities.
   - Slashes in conditions are `connective` ambiguities.
5. **Open scopes kept open?** Yes, as structural readings: R002, R010, R057/R058/R061 ("upon pregnancy confirmation"), R065, R066, R105 (296), R115/R116 (310) and R168–R170 (402).
6. **Modality from a cue in the cited text or `modalitySource`?** Yes (checker E-CUE, E-CUECOND). Cues outside the §4 table are listed in §10 F1.
7. **Interpretation labelled?** Record provenance is `interpretation` for 16 records:
   - the baseline heading cue and topic carried across headings 63/68/72/76 (R012–R021);
   - the first-line cue carried across the agent headings (R036, R040);
   - 'The condition' (R001);
   - 'Early initiation' (R033, object by position);
   - 'increase frequency' (R123, object by position);
   - '2-3 times weekly' (R130, object by position).

   29 conditions are `interpretation`, for example "presenting later" (348–350) and the lead-ins at 447 and 459 reached across headings. Each gives its basis in the notes.
8. **Necessary vs sufficient?**
   - Prerequisite only where the words make the condition necessary: "acceptable only for" (R044) and "for acute use only" (R045).
   - "Required"/"essential" are required modality, not prerequisites.
   - "despite" (R144, R153) is a positive earlier-action.
   - §18.2 covers every necessity word.
9. **Negation from the words?** Negations come from "no" (307 "no medications"), "without" (275, 276, 310, 345, 348, 349), "if not present at baseline" (281), "alone" (408), "de novo" (192) and the CDS triggers "no aspirin prescription", "no NST orders" and "no BP follow-up appointment".
   - None is negated on an indication or judgment condition (checker E-POLARITY).
   - Exclusions on prohibited and discouraged records are positive.
10. **Relations justified by text?** Yes, per type in §17. Every alternative cites its choice words. Every `follows` has its producer and direction. Every `conflicts-with` cites both texts.
11. **No inferred clinical rule?**
    - No threshold, interval or category was supplied. The 8 omissions say what is missing and propose nothing.
    - The "≥32-34 weeks" range, "biweekly", "pregnancy-compatible agent" and "AST/ALT" are kept as reference ambiguities and not resolved.

### 8.2 Mandatory lesson audits (L1–L11)

See §19, which gives each lesson, where it applied in this source, and the evidence.

### 8.3 Reverse source-to-record audit

A script listed every non-blank analyzed line that no record cites: not in a record source, condition, `modalitySource` or `actionTiming`. Each was read again and has one of these reasons:

- **Headings, labels and table header/rule rows:** 5, 11, 13, 22, 27, 32, 37, 57, 63, 68, 72, 76, 81, 85, 99, 119, 136, 138, 169, 195, 197, 203, 243, 269, 271–272, 279, 298, 301, 303, 305–306, 316, 320, 329–330, 336, 339, 341, 344, 373, 375, 377, 395, 406, 419, 435, 445, 454, 457, 461, 530, 532–533, 578, 582, 587, 592, 597, 602. Where a heading carries applicability, it reaches the records through their `section` field or a condition cited at its line (for example 215, 220, 240, 325, 398, 416, 425, 432).
- **Code and abbreviation lines:** 25, 30, 35, 40, 124–125, 155–156, 165–166, 176–177, 184–185, 193, 313–314, 386–387.
- **Background, rationale and examples:** 101 (risk figure), 175 and 191 (notes and concerns), 183 (finding §10 F2), 199–200 and 205–206 (examples and fetal effects), 427 (rationale for the postpartum threshold), 462–465 (risk list under the 459 lead-in).
- **Program-level and evidence lines:** 580 (the alerts' triggering, §10 F6), 585, 590, 595, 600, 605 (EVIDENCE).
- **LOINC rows whose Clinical Significance states no rule:** 535 (BUN "Elevated in renal insufficiency"), 542 (CBC "Comprehensive hematologic assessment"), 544 (LDH "Elevated in HELLP syndrome, hemolysis").

Some text sits on cited lines but is deliberately not recorded:
- the Interpretation column of the Doppler table (331–334) and the MCA PSV sentence (337 s2), which define findings no requirement uses;
- the Rationale column of the delivery table (346–351), except the 345 cell (R142, with an absent reading);
- 299 s2 (mechanism);
- the 392 risk clause;
- the 393 range and associations;
- 443 s1 (safety data).

### 8.4 Defects found in self-review and corrected before submission

1. **E-CUECOND on the disorder profiles.** The cue "Features" appeared inside the condition excerpt "severe features". The cue for R006–R009 is now "Differentiation" from the section heading (line 20, `modalitySource`), the closest definitional cue being "Classification".
2. **E-CUE on R027.** "recommended" was outside the record's excerpt, so `modalitySource` now cites line 97 "is recommended".
3. **Acute options group.** CHTN-G06 (220–238) failed E-GROUP because blank lines separate the entries. It was removed, and the options are now cross-entry alternatives (§10 F4).
4. **R008 duplicate condition text.** "proteinuria" appeared once as an indication and once as an exclusion. The exclusion is now "proteinuria (with the severe features: 'without proteinuria')", so the oracle sees two concepts.
5. **Missing omission.** The BP-control-category omission expected in §13.2 had no record. R114 was added at line 309 about the three tables that use the categories.
6. **Statement neutrality, R168–R170.** "for acute severe hypertension:" dropped the parenthetical "(≥160/110 mmHg)", so the statement asserted the category reading. The parenthetical is restored (§18.4).
7. **Statement neutrality, R029.** The statement added the gloss "(the population addressed by this pathway)". The gloss is removed from the statement and kept in the notes.

### 8.5 Necessary-versus-sufficient, negative-prerequisite and exception audit (r3 §6)

See §18.2.

### 8.6 Statement neutrality (L3) and guard polarity (L5)

See §18.4 and §18.5.

## 9. Case contribution

| Case | Contribution of this batch | Evidence |
|---|---|---|
| K-012 | Every one of 644 lines covered (501 analyzed, 143 excluded). Every excerpt checked against its lines. The reverse audit read every analyzed line that starts no record. | checker summary, §2, §8.3 |
| K-013 | One provenance class per record (220 explicit, 16 interpretation, 8 unstated-clinical). Position-carried cues and objects labelled `interpretation`. 29 interpreted conditions, each with its basis in the notes. No inferred clinical rule; boundaries kept verbatim (§18.3). | §3, §8.1 Q7, Q11 |
| K-014 | 8 omissions: additional cardiac risk factors, long-standing hypertension, a lab row for well-controlled without medications, BP-control categories, early preterm, a delivery row for poor control not on maximum therapy, respiratory rate exactly 12, high-dose diuretics. None proposed. | §7 |

## 10. Findings and methodological limitations

Findings (SPEC §8.4 classes):

- **F1, cue vocabulary (method observation).** These cues are outside the §4 table and were mapped to the closest synonym:
  - "Differentiation" → definitional (R006–R009);
  - "diagnostic", "not diagnostic", "concerning for", "particularly diagnostic" → definitional;
  - "primary" (R124), "of choice" (R200), "critical" (R033), "warrant" (R153) → recommended;
  - "Requirement" (postpartum table header) → required;
  - "safe" (R201) → permitted (UTI R034 precedent).

  "Second-Line" (169) is not treated as a cue, so those regimens are `instructed`.
- **F2, line 183 ranking.** "Third-line agent" sits under the "Second-Line" heading. "often combined with beta-blocker" describes practice with no instruction or patient condition. Neither is recorded.
- **F3, slash in action content (method observation).** A slash target in an action ("goal <140/90") raises the same either/both question as a slash threshold. It has no structural home, because a `connective` ambiguity must change conditions. It is kept as a non-structural `reference` ambiguity on 7 records.
- **F4, cross-entry alternatives.** The acute options (220–238) are offered as "Choose ONE" but are separate entries split by blank lines. A group must cite one contiguous block (E-GROUP), so they stay ungrouped, as in GERD repair 1 and UTI/GBS. A reviewer who reads §5.1 as requiring one group for every split alternative would make this a method question.
- **F5, conflicts recorded vs reported.**
  - **Recorded:** mild/severe overlap (R005–R004); CDS #4 NST frequency (R240–R108); CDS #4 growth ultrasound interval (R241–R122).
  - **Reported only, reading-dependent or not contradictory:**
    - "maintain BP <140/90 during labor" (R165) vs "Do NOT aim to normalize BP acutely" (R074): whether <140/90 is "normalizing" is not stated (F-NORM);
    - REDV delivery "regardless of gestational age if ≥32-34 weeks" (R137): a single clause (F-REDV);
    - the fetal immediate-delivery list (R154) vs individualizing before 32–34 weeks (R138): one action can satisfy both (F-REDV2);
    - "increase frequency to every 2-4 weeks" (R123) contains the current 3–4 weeks (F-FGR);
    - the 6-week postpartum evaluation (R183) precedes the 12-week reclassification bound (R003) (F-RECLASS);
    - "were contraindicated during pregnancy" (R201) vs "second and third trimesters" (R055) (F-ACE);
    - the treatment threshold (R034) does not say how many readings are needed, unlike the two-occasion definition (F-BP).
- **F6, program-level content not recorded.** That a CDS alert fires is not recorded; only its ACTION items are. Line 580 "should trigger automatically" governs the alerts, not the care actions.
- **F7, the 518 coding note.** It is recorded as a requirement (R220) because it states one with a condition. It is documentation, not care, and the review may prefer exclusion.

Limitations (what the checker does not establish):
- **Cue, role and split choices are judgements.** The checker verifies only that the cue is a word in the cited text and that polarity is lawful. The verifier checks the roles it lists (§14.2 ROLES), not every role.
- **Refines inventory.** The verifier requires 21 named `refines` edges and the total of 111, and forbids classification/action crossings. It does not hand-check every one of the 111 targets.
- **Dependencies.** The keyword rule (§14.3) is written from the category names. A consumer whose condition names a category in other words would escape it in both directions.
- **The verifier is written by the executor.** It is not a second extraction. It shows that the submitted expressions match the §13 expectations and the stated rules, not that the expectations are complete.

No method limitation stopped the work (README §7), and no D-K1b-n decision was needed.

## 11. Verification

Commands run from the repository root with `K=docs/superpowers/records/pathway-language/composition`:

| Command | Result |
|---|---|
| `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py --self-test` | self-test: 180/180 controls behaved as intended |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/GBS-Pregnancy-Care-Plan.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/gestational-diabetes-care-plan.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json` | RESULT: pass (0 problems); summary in §3 |
| `python3 -I $K/K1b/check-batches.py --controls $K/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json` | controls: all applicable controls behaved as intended (verbatim below) |
| `python3 -I $K/K1b/check-batches.py` | check-batches: 0 error(s) |
| `python3 -I $K/K1b/check-batches.py --self-test` | self-test: all controls passed |
| `python3 -I $K/K1b/check-batches.py --lifecycle` | lifecycle: all states passed |
| `python3 -I $K/K1b/check-batches.py --next` | review K1b.5 |
| `python3 -I $K/check-pack.py` | check-pack: 0 error(s) |
| `python3 -I $K/check-pack.py --self-test` | self-test: all controls passed |
| `node $K/artifacts/K0/check-protected.js` | check-protected: 450 protected files; 0 problem(s) |
| `git diff --check` and `git diff --cached --check` (records staged) | no output (clean) |
| `bash .github/scripts/ppl-whitespace.sh` | PASS: no whitespace errors |
| §20 block, `python3 -I k1b5_verify.py "$K" --faults` (extracted from this artifact) | positive control clean before and after; 3/3 negative controls caught; 26/26 faults detected; RESULT: pass; exit 0 |
| `python3 -I $K/K1b/check-batches.py --scope K1b.5 5f862f0 HEAD` | run after the submission commit (commit description) |

`--controls` output (verbatim):

```
PASS: unmodified copy (positive): exit 0, codes []
PASS: wrong document hash: exit 1, codes ['E-HASH'], expected E-HASH
PASS: excerpt not at its lines: exit 1, codes ['E-EXCERPT'], expected E-EXCERPT
PASS: coverage short of the last line: exit 1, codes ['E-COVER'], expected E-COVER
PASS: pattern not supported by the record: exit 1, codes ['E-PATTERN'], expected E-PATTERN
PASS: definitive logic beside structural readings: exit 1, codes ['E-AMBIG'], expected E-AMBIG
PASS: shared group condition dropped: exit 1, codes ['E-GROUP', 'E-LOGIC'], expected E-GROUP
PASS: modality evidence removed: exit 1, codes ['E-CUE'], expected E-CUE
controls: all applicable controls behaved as intended
```

These results were produced on the working tree before the submission commit. The post-commit checks are recorded in the commit description:
- `check-batches.py --scope K1b.5 5f862f0 HEAD`;
- `--next`;
- the §20 block run from a fresh clone of the pushed commit.

Historical K1a compatibility expectations are not used as current checks.

## 12. Handoff

Independent review under K1b/REVIEW.md. K1b.6–K1b.8 stay queued until this batch is accepted. The parent tracker is unchanged.

Suggested starting points for the reviewer are §21 (the hardest judgments), §18.1 (existence readings) and §14.3 (the dependency rule and its exceptions).

## 13. Source-derived expectations (Pass B; written before any record)

These expectations come from the source text and PROTOCOL r3 only. They were written and committed before the records file existed, and they use no checker output or record expression. Pass D compares the submitted records with them. Later corrections go in a separate section; this one stays as committed.

Notation: "applies" means the record's statement holds; for a prerequisite, "met"/"unmet" (necessary, never sufficient); "absent" means that under a reading the source states no such requirement; "UNCOND" means the requirement holds without condition under that reading. `S`/`D` are systolic/diastolic pressure in mmHg. Readings are only the structures the words leave open (§6.4, §9, §16).

### 13.1 Structural conventions expected for this source

1. **Slash thresholds.** "≥140/90", "≥160/110", "≥150/100" in a **condition** join two findings (S, D) with a slash, which admits either connective (accepted GDM-R048/R189 precedent): a structural `connective` ambiguity, readings `S or D` / `S and D`. A slash **target** in an action ("goal <140/90", "<160/110", "<130/80") is action content, not a condition; its two readings (both values below / either value below) are a non-structural `reference` ambiguity, because a `connective` ambiguity must be structural (checker). Lines 14, 17, 18, 45, 217 write "SBP … OR DBP …" and settle `or`.
2. **Trailing and leading qualifiers** after the last of two coordinated findings, or clauses set off after them, have an open scope (§5.1 rule 3): structural `qualifier-scope` readings.
3. **Lists without a connective** (attribute profiles at 22–39, contraindication lists, the immediate-delivery list) are `enumeration` ambiguities (any / all), as in UTI-R125/R127 and GERD-R002. "ANY" (87, 247, 281), "Any Single Factor" (103) and "Any Single Feature" (42) settle `or`.
4. **Parenthetical or colon lists that define a category** ("Chronic kidney disease (baseline creatinine >1.1 mg/dL or known renal disease)", "Autoimmune disease: SLE or APS", "magnesium toxicity (respiratory depression, cardiac arrhythmia)", "Non-reassuring fetal heart rate tracing (Category II … or Category III)") give the category and its criteria as separate conditions; whether the category or its listed criteria apply is open (GERD-R067 precedent). Lists of **values of one attribute** (types of visual disturbance; twins, triplets; type 1 or type 2; second and third trimesters; pills, patch, ring) stay one condition (§5.2).
5. **"X alone", "without X", "no X", "unless X", "not accounted for by X", "if not present at baseline"** give `not` (§6.1). "despite X" names an earlier action that was given (earlier-action, positive; UTI R119, GERD E17).
6. **Headings** carry no level markers in this source (capitals are not a §5.3 marker), so every heading is one level and its scope ends at the next heading. A cue or condition that reaches items only across an intervening heading is carried by position (`interpretation`), as in GERD FL_NOTE/PREF_NOTE. A lead-in whose own words name the following list ("ANY of the following symptoms", "The following maternal conditions") governs it explicitly.
7. **Tables.** One record per action per row (§5.3); one record per test where a cell lists several tests (one action per record; GERD E3 split the listed tests). The row is a group; its scenario cell gives the shared conditions. Comma-separated qualifiers in one scenario cell ("Chronic HTN, well-controlled, no medications") qualify one row scenario and are conjoined; this is a judgment the review should test. Time cells ("Timeframe", "When to Start", "Frequency", "Recommended Delivery Timing") are action timing (§6.5).
8. **Every later occurrence of an action links to an earlier one** (§8.2): `refines` to the first occurrence when anything changes, `restates` when fully covered. Education, counseling, scheduling and switching are actions different from the clinical action they concern (GERD F2).
9. **"typically"** ("Not typically initiated", "typically ≥37 weeks", "typically at 34-37 weeks", "typically recommended") leaves open whether usual practice is described or an instruction given: a non-structural `modality` ambiguity, as in THY-R251.
10. **Producers for `depends-on`.** A consumer depends on every record that states the classification it reads, in the same terms: chronic hypertension (7, 14 definition, 22–25 profile; the retrospective reclassification at 14 only for postpartum and long-term consumers, since it can hold only beyond 12 weeks postpartum); gestational hypertension (27–30); preeclampsia (32–35); superimposed preeclampsia (37–40, 281, 299 "particularly diagnostic"); severe features (42–55, 539, 540 "(severe feature)"); mild hypertension (17); acute severe hypertension (217); magnesium toxicity (390, 391). "suggests"/"concerning for" statements produce a *suspicion* and feed only consumers that read a suspicion ("if toxicity suspected", "When secondary hypertension is suspected"). "Hypertensive disorders of pregnancy" is never defined as such (line 20 is a heading), so it has no producer.

### 13.2 Expected structure of the difficult passages

| # | Lines | Independent actions (records) | Conditions, roles, connective | Open readings | Necessary vs sufficient, negation, existence, relations |
|---|---|---|---|---|---|
| E1 | 7, 14 | Definition (7); definition (14 s1); retrospective reclassification (14 s2) | 7: predates pregnancy **or** diagnosed before 20 weeks. 14 s1: S≥140 **or** D≥90; documented on ≥2 occasions ≥4 h apart; documented before pregnancy **or** diagnosed before 20 weeks. 14 s2: first identified during pregnancy **and** persists beyond 12 weeks postpartum | 14 s1 `qualifier-scope`: (a) both trailing clauses govern both values; (b) the occasions clause governs D only, the timing clause both; (c) both govern D only | Definitional. 14 s1 refines 7; 14 s2 refines 14 s1 (a second route to the same classification). Must not add "consecutive" or "confirmed". |
| E2 | 17–18 | Mild (definition); severe (definition) | 17: S 140–159 **or** D 90–109. 18: S≥160 **or** D≥110 | none | Literal overlap: S 150, D 112 satisfies both, and the labels "MILD (NON-SEVERE)" and "SEVERE" are incompatible. Expected: `conflicts-with` (7.14), not resolved by the source. |
| E3 | 22–39 | Four disorder profiles (definitional, cue "Features") | Attributes Onset / Features without connective. GH: "NO proteinuria or severe features" = neither. PE: "WITH proteinuria (≥300 mg/24 h or P:Cr ≥0.3) OR severe features without proteinuria". SIPE: "≥20 weeks in patient with pre-existing chronic hypertension"; "New-onset proteinuria OR severe features in patient with chronic hypertension" | `enumeration` (any/all attributes). PE also: proteinuria category vs its criteria; "new-onset hypertension" governs the first alternative only or both. SIPE also: the trailing "in patient with chronic hypertension" governs both alternatives or "severe features" only | Profiles depend on severe features (42–55, 539, 540). Chronic profile refines 7. The SNOMED line 40 labels superimposed preeclampsia with a hypertensive-heart-disease concept: a finding, not a record. |
| E4 | 42–55 | Severe features (one definition, "Any Single Feature Qualifies") | `or` over all items. 45: S≥160 **or** D≥110 on two occasions ≥4 h apart "(unless antihypertensive therapy initiated before this time)". 49: creatinine >1.1 **or** doubling, "in absence of other renal disease". 50: "elevated to twice the upper limit of normal (AST or ALT >2× ULN)". 54: new-onset persistent headache **and** unresponsive to medication **and not** accounted for by alternative diagnoses | One structural ambiguity crossing: occasions clause (both values / D only) × "unless" (excepts the two-occasion interval / excepts the whole criterion) × renal qualifier (both / doubling only) = 8 readings. Non-structural `reference`: "to twice" (≥2×) vs ">2×" | "unless" is an earlier-action condition (therapy initiated), negated under the criterion reading and an alternative to the interval under the interval reading. Boundary: exactly 2× ULN differs between the wordings. |
| E5 | 59–79 | Baseline evaluation (59, required, cue "essential"); one record per baseline test (64, 65, 66, 69, 70, 73, 74, 77, 78, 79) | 59: first prenatal visit **and** (known **or** suspected chronic hypertension). Tests: heading 61 "Required Baseline" reaches them only across headings 63/68/72/76 → cue and "baseline" by position (`interpretation`). 78: P:Cr >0.15 (indication) | none | 78 follows 77 (P:Cr result). 0.15 → not; 0.16 → applies. Must not introduce the 0.3 threshold here. |
| E6 | 81–83 | ECG (recommended); echocardiogram (permitted, judgment) | ECG: duration >4 years **or** age >30 **or** additional cardiac risk factors. Echo: long-standing hypertension **or** symptoms suggesting cardiac involvement | none | Heading "(When Indicated)" is specified by each item's own conditions (not duplicated). Expected omissions (§7.15 b): "long-standing hypertension", "additional cardiac risk factors". Boundaries: 4 years / 30 years exclusive. |
| E7 | 87–97 | Consider comprehensive evaluation (permitted, judgment); MFM consultation; specialist consultation (97, recommended, split) | 87: ANY → `or` over 89–95. 89 ≥2 medications; 90 age <30; 92 hypokalemia (<3.5); 93 creatinine >1.1; 94 palpitations, headaches, diaphoresis; 95 striae obesity, renal bruit. 97: secondary hypertension suspected | 94 and 95 list findings without connective: one `enumeration` ambiguity crossing both (any/all × any/all) | 97 depends on 545 ("low K+ may suggest secondary HTN", a suspicion producer). Boundaries: 3.5 → not; 3.4 → applies; 1 medication → not; 2 → applies. |
| E8 | 103–122, 134 | Aspirin, any high-risk factor (recommended, "Warrants"); aspirin, ≥2 moderate factors (recommended); aspirin regimen 122 (recommended via lead-in 121 "Recommendation"); 134 s1 (descriptive); 134 s2 "Early initiation is critical" (recommended) | High: six items, `or` ("Any Single Factor"); CKD and autoimmune items are category + criteria. Moderate: one verbatim k-of-n condition (accepted GDM M3 convention). 122: no condition; action timing "between 12-28 weeks (optimal before 16 weeks) and continued until delivery". 134 s1: aspirin initiated after 28 weeks (earlier-action) | High: `reference` (CKD category/criteria × autoimmune category/criteria = 4). Moderate: non-structural `reference` on the counting unit (116 and 117 each name two factors) | Chronic hypertension is itself a listed high-risk factor (106), so the high-risk record applies to the whole population; recorded as written. 122 refines 103; moderate refines 103. Boundaries: 1 moderate factor → not; 2 → applies; inclusiveness of "12-28" kept as text. |
| E9 | 142–143 | Initiate antihypertensive treatment (recommended via 140 "recommendations"); treatment goal | 142: S≥140, D≥90 | 142 `connective` (or/and). 143 target: non-structural `reference` | Cases in §13.3. Single reading vs the two-occasion definition: finding only. |
| E10 | 147–193 | Regimens (labetalol, nifedipine ER: recommended by position from 147; methyldopa, hydralazine, HCTZ: instructed — "Second-Line" is not a §4 cue); titrations separate (instructed, nifedipine permitted "May"); labetalol contraindications (prohibited); nifedipine 164 split three ways; IV/IR formulation lines 157, 167, 186; thiazide 190, 192 a/b | 154: four contraindications without connective. 164: tachycardia (exclusion); IR avoided for chronic management (exclusion, discouraged); IR "acceptable only for acute severe hypertension" (**prerequisite**, permitted). 167 "for acute use only" (prerequisite, instructed). 190: taking before pregnancy (earlier-action). 192a: in pregnancy **and not** already established; 192b: already established | 154 `enumeration`. 192a non-structural `modality` ("Not typically") | 164c/167: acute severe hypertension **met** does not direct nifedipine IR (it is one option at 234). 192b refines 190. Not recorded: 183 "often combined with beta-blocker" (no instruction, no patient condition) and "Third-line agent" (ranking under a "Second-Line" heading: finding). |
| E11 | 195–213 | ACE-I prohibited; ARB prohibited; discontinue ACE-I / ARB (instructed, IMMEDIATELY); switch to labetalol / nifedipine (alternatives); switch to pregnancy-compatible agent; four other prohibited agents | 198/204: second or third trimester (one condition, values of one attribute; exclusion). 201/207: upon pregnancy confirmation | Switch records: `qualifier-scope` — "upon pregnancy confirmation" governs the switch, or the switch is stated without it (**UNCOND**, r3 §16.1). 207 also non-structural `reference` ("pregnancy-compatible agent"). 213: `qualifier-scope` — prolonged infusion (exclusion) / UNCOND | First trimester: prohibition does not apply; discontinuation still applies. No `absent` reading. |
| E12 | 215–241 | Definition 217; administer within 30–60 min (required); options IV labetalol / IV hydralazine / oral nifedipine IR (Choose ONE: alternatives, one group); nifedipine repeat (permitted "May"); sublingual (permitted "may"); reduce to <160/110; do NOT normalize (prohibited); transition to oral therapy once controlled | 217: S≥160 **or** D≥110; "Persistent … for ≥15 minutes". 218: heading 215 condition. 241c: acute hypertension controlled | 217 `qualifier-scope`: persistence ≥15 min governs both / "Persistent" with S and "for ≥15 minutes" with D. Targets: non-structural `reference` | 218 and the options depend on 217. 241c follows 218 and the three options. 14 min → not; 15 min → applies. Time bound "30-60 minutes" kept as text (deadline open). |
| E13 | 245–267 | Educate patients (instructed); warning signs require immediate evaluation (required, heading cue "Requiring") | Chronic hypertension (247). ANY → `or` over the signs. 263: home S≥160 / D≥110 on two occasions. 267: <6 movements in 2 hours **and** after 28 weeks | `connective` on 263 (2 readings) | Visual disturbance types and breathing items are values of one attribute. 5 movements → applies; 6 → not. |
| E14 | 271–277 | One record per test per row; row 277 also "daily if inpatient" per test | 273: chronic HTN **and** well-controlled on stable medications. 274: chronic HTN **and** (titration **or** new symptoms). 275: GH **and not** severe features. 276: PE **and not** SF. 277: (PE **and** SF) **or** SIPE | "AST/ALT" in an action: non-structural `reference` (both / either) | Each test refines its first occurrence (64, 69/70, 73, 77). Expected omission (c): no row for chronic hypertension well-controlled without medications, a case the source's own tables 307 and 345 state. |
| E15 | 281–299 | Diagnose superimposed preeclampsia (instructed); 299 s1 thrombocytopenia "particularly diagnostic" (definitional); 299 s3 "strongly suggests" (definitional) | Chronic HTN **and** after 20 weeks **and** ANY of: ((P:Cr ≥0.3 **or** 24-h ≥300 mg) **and not** proteinuria at baseline); sudden need for additional medications; progression to severe-range BP (S≥160 / D≥110) **and** previously mild; platelets <100,000; creatinine >1.1 **or** doubling; AST **or** ALT >2× ULN; pulmonary edema; (new-onset severe headache **or** visual disturbances) "unresponsive to medication" | One structural ambiguity crossing the 289 slash (or/and) × the 296 trailing qualifier (both / visual only) = 4 | "if not present at baseline" scopes the proteinuria items only (§5.1 rule 2). Refines the SIPE profile. 289 depends on mild (17). Boundaries: P:Cr 0.29 → not, 0.30 → applies; platelets 99,999 → applies, 100,000 → not. |
| E16 | 305–311 | Per row: NST and BPP (alternatives, "or"); 311: daily NST, ultrasound assessment, consider continuous monitoring if inpatient | 307: chronic HTN **and** well-controlled **and not** medications. 308: chronic HTN **and** controlled on medications. 309: chronic HTN **and** (poorly controlled **or** frequent adjustments). 310: GH or PE, "without severe features". 311: (PE **and** SF) **or** SIPE | 310 `qualifier-scope`: "without severe features" governs both / PE only | 309 "individualized" start is action timing (when), not a condition. Expected conflict with CDS #4 (598–599, twice-weekly NST at 32 weeks) for 307 (weekly). |
| E17 | 318–323 | Serial third-trimester growth US (recommended); anatomy scan 18–22 weeks; growth US every 3–4 weeks from 28–32; increase to every 2–4 weeks if FGR diagnosed | 318: chronic HTN. 323: FGR diagnosed | none | 323 follows 322; 322/323 refine 318. Finding: "increase … to every 2-4 weeks" includes the existing 3–4-week interval. |
| E18 | 325–337 | UA Doppler primary tool (recommended, "primary"); per row: interpretation (definitional), surveillance actions, delivery considerations; MCA Doppler (permitted); MCA PSV <5th (definitional) | FGR from heading 325 on the rows (331 restates it). 334: "Delivery typically recommended regardless of gestational age if ≥32-34 weeks; if previable or early preterm, individualize with MFM consultation" | 334: `reference` on "≥32-34 weeks" (≥32 / ≥34) non-structural; "typically": `modality` | Expected omission (b): "early preterm". 333 b/c: two "strongly consider" actions (admission, corticosteroids). 334a refines 333b (admission). |
| E19 | 343–351 | Delivery timing per row (recommended, column "Recommended"); "or at diagnosis if presenting later" separate records (348–350); 345 "await spontaneous labor or favorable cervix" | Row conditions as written; 347 "despite maximum medical therapy" (earlier-action) | 345 rationale cell: `reference` — the Rationale column explains the row (no requirement: **absent**) or instructs (present) | Records with an absent reading carry no relations. Expected omission (c): poorly controlled chronic hypertension not on maximum therapy. |
| E20 | 353–371 | Delivery regardless of gestational age (maternal list); immediate or expedited delivery (fetal list) | Lists without connective ("The following maternal conditions warrant") | `enumeration` (any/all); fetal list crossed with 368 category vs its criteria | BPP ≤4/10: 4 → applies, 5 → not. |
| E21 | 377–396 | Magnesium (instructed; indication 378, dosing 381–382, duration 384 as timing); renal reduction; DTR monitoring; absent reflexes may indicate toxicity; maintain RR >12; RR <12 concerning; maintain urine output >30; serum magnesium if toxicity suspected; calcium gluconate | 378: (PE **and** SF) **or** (SIPE **and** SF). 383: creatinine >1.1 | 396: `enumeration` (toxicity category / any / all manifestations) | Expected omission (c): respiratory rate exactly 12 is neither ">12" nor "<12". 1.1 → no reduction; 1.2 → reduction. |
| E22 | 398–408 | Continue antihypertensives in labor; may continue oral / may transition to IV (alternatives); IV labetalol / IV hydralazine in labor (alternatives); avoid excessive reduction; CHTN alone not an indication for cesarean (definitional); vaginal preferred; cesarean for standard indications | 402: acute severe hypertension during labor (≥160/110) | 402 lead-in: `reference` — the category of 217, or S≥160 or D≥110, or both values (3 readings), shared by 403a, 403b, 404 | 408 s1: chronic HTN **and not** another indication ("alone"). 402's parenthetical has no 15-minute persistence: finding. |
| E23 | 416–443 | Postpartum monitoring actions with timing; 423 purpose cells; initiate or resume therapy ≥150/100; long-term goal <130/80; breastfeeding table cells; 443 enalapril of choice; ACE-I safe postpartum | 420/421: hypertensive disorders (no producer). 429: S≥150 / D≥100 | 423 "Ensure BP normalizing" and "evaluate for chronic hypertension if persistent" (Purpose column): `reference` with an **absent** reading. 429 `connective`. Targets non-structural | Breastfeeding cells refine earlier records for the same agent (labetalol, nifedipine, methyldopa, atenolol, ACE inhibitors, ARBs). |
| E24 | 447–474 | Five safe contraceptive options (permitted "OPTIONS", alternatives); combined hormonal contraceptives contraindicated; preventive recommendations (split per action); consider aspirin for primary prevention if ASCVD ≥10%; discuss with PCP; document; communicate | Options: chronic HTN by position (lead-in 447 across heading 449). 472: ASCVD ≥10% (9.9 → not; 10 → applies) | none | "relatively or absolutely contraindicated" kept in a prohibited statement (GERD rel_ci precedent). 472 follows 470. Expected omission (b): "High-dose diuretics" (441). |
| E25 | 530–546 | LOINC "Clinical Significance" cells that state a rule: 534, 536, 537 ("should trigger quantitative testing"), 538, 539, 540, 541, 543, 545 (monitor potassium; low K+ may suggest secondary HTN) | 537: dipstick ≥1+ | none | 537 follows 79. The code tables at 476–529 and 547–577 are terminology. 518 "O11 codes require an additional code" is a documentation requirement (recorded). |
| E26 | 580–604 | CDS ACTION items with their TRIGGER conditions: order aspirin; educate to continue; initiate/titrate (labetalol / nifedipine XL); discontinue ACE-I/ARB; switch (labetalol / nifedipine); counsel; order twice-weekly NST; consider biweekly growth US; schedule visit; home BP instructions; BP cuff if needed | Triggers: 583 chronic HTN **and** 12–16 weeks **and not** aspirin prescribed; 588 S≥140 / D≥90 **and** chronic HTN; 593 ACE-I **or** ARB; 598 chronic HTN **and** 32 weeks **and not** NST ordered; 603 HDP **and** discharged postpartum **and not** follow-up scheduled | 588 `connective`; "biweekly" non-structural `reference` | Alert firing itself is program-level (§2), not recorded. Expected conflicts: 599 NST twice weekly vs 307 weekly; 599 biweekly growth US vs 322 every 3–4 weeks (both readings of "biweekly"). Refines: aspirin (103), initiation (142), discontinuation (201, 207), switch (201), visit (421). |

**Existence (r3 §16.1).** Expected `unconditional` readings: 201 and 207 switch records, 213. Expected `absent` readings: 345 rationale cell, 423 purpose cells. These are the only places found where an open scope or reference decides whether the words attach a condition or an action.

**Expected omissions.** (b) long-standing hypertension (83); additional cardiac risk factors (82); BP-control categories ("well-controlled", "controlled", "poorly controlled") used by three tables and never defined; early preterm (334); high-dose diuretics (441). (c) no lab-surveillance row for chronic hypertension well-controlled without medications; no delivery-timing row for poorly controlled chronic hypertension not on maximum therapy; respiratory rate exactly 12.

**Expected non-records** (inspected, §2): background and statistics (7 except the definition, 101, 414, 459–465); guideline history (9, 145); evidence (127–133, 585, 590, 595, 600, 605, 610–636); code lines inside analyzed segments (25, 30, 35, 40, 124–125, 155–156, 165–166, 176–177, 184–185, 193, 386–387, 313–314 abbreviations); rationale clauses (175, 191, 200, 206, 210–213 rationales, 232, 238, 327 s2, 443 s1); 183 "often combined"; 299 s2 (mechanism); 392 "oliguria increases toxicity risk"; 393 ranges and associations (no other requirement uses them); LOINC normal ranges and 535/544 associations; 641 summary.

### 13.3 Expected truth values (hand-written; checked against the submitted expressions in Pass D)

| Case | Record | State | Expected |
|---|---|---|---|
| T1 | 14 s1 | S 140, D 80, two occasions 4 h apart, diagnosed at 12 weeks | applies in (a), (b) and (c) |
| T2 | 14 s1 | S 150, one occasion, diagnosed at 12 weeks | (a) not; (b) applies; (c) applies |
| T3 | 14 s1 | D 95, one occasion, before pregnancy | (a) not; (b) not; (c) not |
| T4 | 17 / 18 | S 159, D 85 | mild applies; severe not |
| T5 | 17 / 18 | S 160, D 85 | mild not; severe applies |
| T6 | 17 / 18 | S 150, D 112 | both apply (overlap) |
| T7 | 142 | S 140, D 85 | `or`: applies; `and`: not |
| T8 | 142 | S 140, D 90 | applies in both readings |
| T9 | 142 | S 139, D 89 | not in either reading |
| T10 | 164c | acute severe hypertension T | met (permitted, necessary only) |
| T11 | 164c | acute severe hypertension F | unmet |
| T12 | 198 | first trimester | prohibition does not apply |
| T13 | 198 | third trimester | prohibition applies |
| T14 | 201b | pregnancy confirmed F | reading "governs": not; UNCOND: applies |
| T15 | 213 | prolonged infusion F | reading "prolonged": not; UNCOND: applies |
| T16 | 217 | S 160 sustained 15 min | applies in both readings |
| T17 | 217 | S 165 persistent, D 100, duration 10 min | (a) not; (b) applies (S persistent with no duration bound) |
| T18 | 263 item (245 record) | home S 165, D 100 twice, no other sign | `or`: applies; `and`: not |
| T19 | 267 item | 5 movements in 2 h, 30 weeks | applies |
| T20 | 267 item | 6 movements in 2 h, 30 weeks | not |
| T21 | 281 | chronic HTN, 24 weeks, P:Cr 0.3, no baseline proteinuria | applies (all readings) |
| T22 | 281 | same, baseline proteinuria present, no other finding | not (all readings) |
| T23 | 281 | chronic HTN, 24 weeks, new-onset severe headache that responds to medication, no other finding | qualifier governs both findings: not; qualifier governs visual disturbances only: applies (both 289 readings) |
| T24 | 310 | GH with severe features | reading "both": not; reading "PE only": applies |
| T25 | 378 | PE without SF | not |
| T26 | 383 | creatinine 1.1 / 1.2 | not / applies |
| T27 | 429 | S 150, D 95 | `or`: applies; `and`: not |
| T28 | 103 | chronic HTN only | applies (every reading) |
| T29 | 111 | one moderate factor / two | not / applies |
| T30 | 345 await | any state | absent under the rationale reading |

## 14. Semantic verification (Pass D)

### 14.1 Method

The §20 block reads the committed records and checks them against values written by hand from the source and §13. It does not use the generator, and it reads no expectation from the records.

- **Checker.** The locked `check-records.py` runs as a subprocess on a temporary copy with the same file name. The block requires its exit status to agree with its `RESULT` line.
- **Oracle.** The accepted `artifacts/K1a/logic_oracle.py` (`record_meaning`, `evaluate`, `classify`) evaluates each record's logic in every reading. Each expected value is a hand-written Boolean per reading. Concepts are found by hand-written substrings of the condition texts. A missing or duplicated concept is a failure, not a skip.
- **Numeric and temporal text preservation is kept separate from Boolean evaluation.**
  - Each threshold row names the condition and the exact operator and number that its text must keep, for example "≥140" or "<100,000".
  - It then gives hand-written outcomes below, at and above the boundary.
  - The block reads the operator from the record text and compares the outcomes.
  - The Boolean truth cases never see numbers; they take the concept truth values as given.
- **Exit status.** Every check feeds one exit code. The block does not rely on `assert`, and it exits non-zero on any failure, missed control or undetected fault.

### 14.2 Structural checks

| Check | Rule (hand-written) | Result |
|---|---|---|
| Anchors | 108 anchors (first line, statement words, modality), each matching exactly one record | all unique |
| Alternatives | exact inventory of 15 `alternative-to` edges. Split alternatives share a group, except the two named cross-entry pairs (R069/R070→R068). The target is the first alternative. | 15/15, no extra |
| Follows | exact inventory of 12 edges with direction | 12/12, no extra |
| About | exact inventory of 17 edges (8 omissions) | 17/17 |
| Conflicts | exact inventory of 3 `conflicts-with` edges | 3/3 |
| Refines | 21 named edges must exist; total 111; refines/restates never cross classification (definitional, or "Diagnose" R105) and action | 21/21; no crossing |
| Existence | `unconditional` readings exactly on R057, R058, R061, R065; `absent` readings exactly on R142, R176, R177, R182, R183 | exact |
| Roles | prerequisite R044; exclusions R055, R065, R170, R105 (baseline); earlier-action R144, R231; judgment R216 | exact |
| Groups | 40 group sizes; every shared citation present in every non-omission member | exact |
| Timing | 11 `actionTiming` texts (for example "within 30-60 minutes", "38 0/7 to 39 6/7 weeks", "IMMEDIATELY", "twice-weekly") | exact |
| Temporal conditions | 5 temporal conditions keep their words ("12 weeks postpartum", "after 28 weeks", "after 20 weeks of gestation", "12-16 weeks", "for ≥15 minutes") | exact |
| Counts | records 244, distinct 244, conditions 507, groups 40, ambiguities 55 (34 structural), omissions 8, relations per type, patterns per type; the `conditional-follow-up` record count must not equal the `follows` edge count | exact |

### 14.3 Dependency rule (independent of the records' relations)

The block derives each record's expected `depends-on` targets from the category names in its condition texts. The producers are hand-written anchors (§13.1 item 10).

| Pattern in a condition text | Category | Producers |
|---|---|---|
| "superimposed preeclampsia" | SIPE | R009, R105, R106 |
| "preeclampsia" (not after "superimposed ") | PE | R008 |
| "severe features" | SF | R010, R225, R226 |
| "gestational hypertension" | GH | R007 |
| "chronic hypertension" / "chronic HTN" | CHTN | R001, R002, R006 |
| "acute severe hypertension" | ASH | R066 |
| "mild hypertension" | MILD | R004 |
| "toxicity" | MGTOX | R158, R160 |
| "secondary hypertension suspected" | SECSUSP | R230 |

Justified exceptions, each named in the block:
1. **History of preeclampsia is not the current class.** R029 "history of preeclampsia in prior pregnancy" and R030 "family history of preeclampsia" do not depend on R008.
2. **Absent reading.** R142 has no relations (r3, E-REF).
3. **Line 402 reference ambiguity.** The 217 category applies under one reading only, so R168–R170 do not depend on R066. The dependency is described in the ambiguity instead.
4. **Section heading.** R068–R075 depend on R066 because they sit under the "ACUTE SEVERE HYPERTENSION" heading and its options heading (§5.3). Their condition texts say "acute treatment".
5. **Postpartum and long-term consumers.** R202–R207 also depend on the retrospective reclassification R003, which can hold only beyond 12 weeks postpartum.

Result: 0 mismatches over 244 records.

### 14.4 Semantic matrix (truth cases)

Hand-written expectations per reading, in the order the record lists its readings. "absent" means that under that reading there is no requirement. The oracle's results equal the expected values in every row.

| Case | Record | State | Expected per reading | Oracle |
|---|---|---|---|---|
| T1 | R002 | S≥140 T, D≥90 F, two occasions T, before pregnancy F, before 20 weeks T | T, T, T | = |
| T2 | R002 | as T1 but one occasion | F, T, T | = |
| T3 | R002 | D≥90 T only, one occasion, before pregnancy T, before 20 weeks F | F, F, F | = |
| T4 | R004 / R005 | S 159, D 85 | mild T / severe F | = |
| T5 | R004 / R005 | S 160, D 85 | mild F / severe T | = |
| T6 | R004 / R005 | S 150, D 112 | mild T / severe T (recorded conflict) | = |
| T7 | R034 | S≥140 T, D≥90 F | or T, and F | = |
| T8 | R034 | both T | T, T | = |
| T9 | R034 | both F | F, F | = |
| T10 | R044 | acute severe hypertension T | met (prerequisite; not directed) | = |
| T11 | R044 | acute severe hypertension F | unmet | = |
| T12 | R055 | first trimester (2nd/3rd F) | prohibition F | = |
| T13 | R055 | third trimester | prohibition T | = |
| T14 | R057 | pregnancy confirmed F | governs: F; unconditional: T | = |
| T15 | R065 | prolonged infusion F | prolonged: F; unconditional: T | = |
| T16 | R066 | S≥160 T, persistent T, ≥15 min T | T, T | = |
| T17 | R066 | S≥160 T persistent, D F, 10 min | F, T | = |
| T18 | R076 | chronic HTN, home S≥160 twice only | or T, and F | = |
| T19 | R076 | <6 movements in 2 h, after 28 weeks | T, T | = |
| T20 | R076 | ≥6 movements (fm F), after 28 weeks | F, F | = |
| T21 | R105 | chronic HTN, after 20 weeks, P:Cr≥0.3, no baseline proteinuria | T, T, T, T | = |
| T22 | R105 | as T21 with baseline proteinuria | F, F, F, F | = |
| T23 | R105 | new-onset severe headache, responds to medication | F, T, F, T | = |
| T23b | R105 | progression, S≥160 only, previously mild | T, T, F, F | = |
| T24 | R115 | GH with severe features | both: F; PE only: T | = |
| T25 | R155 | preeclampsia without severe features | F | = |
| T27 | R184 | postpartum, S≥150 T, D≥100 F | or T, and F | = |
| T28 | R029 | chronic hypertension only | T, T, T, T | = |
| T30 | R142 | chronic HTN, well-controlled, no medications | applies; absent | = |

T26 (creatinine 1.1 / 1.2) and T29 (one / two moderate factors) are threshold questions. They are checked in §14.5 as text preservation (rows `mg_renal >1.1` and `asp_mod ≥2`), not as Boolean cases, because R156 and R030 each keep the threshold as one verbatim condition.

### 14.5 Numeric boundary audit (text preservation; values below / at / above)

| Record (anchor) | Condition | Kept bound | Below | At | Above |
|---|---|---|---|---|---|
| R034 thr | systolic | ≥140 | 139 F | 140 T | 141 T |
| R034 thr | diastolic | ≥90 | 89 F | 90 T | 91 T |
| R005 severe | SBP | ≥160 | 159 F | 160 T | 161 T |
| R005 severe | DBP | ≥110 | 109 F | 110 T | 111 T |
| R184 thr_pp | systolic / diastolic | ≥150 / ≥100 | 149 / 99 F | 150 / 100 T | 151 / 101 T |
| R020 u24 | P:Cr | >0.15 | 0.14 F | 0.15 F | 0.16 T |
| R156 mg_renal | creatinine | >1.1 | 1.0 F | 1.1 F | 1.2 T |
| R227 l541 | platelets | <100,000 | 99,999 T | 100,000 F | 100,001 F |
| R216 asp_cv | ASCVD | ≥10 (%) | 9.9 F | 10 T | 10.1 T |
| R160 rr_tox | respiratory rate | <12 | 11 T | 12 F | 13 F |
| R159 rr (target, statement) | respiratory rate | >12 | — | 12 is in neither, so omission R161 | — |
| R223 l537 | dipstick | ≥1(+) | 0 F | 1 T | 2 T |
| R076 warn | fetal movement | <6 | 5 T | 6 F | 7 F |
| R066 acute_def | minutes | ≥15 | 14 F | 15 T | 16 T |
| R030 asp_mod | moderate factors | ≥2 | 1 F | 2 T | 3 T |
| R022 ecg | duration / age | >4 / >30 | 3 / 29 F | 4 / 30 F | 5 / 31 T |
| R026 sec_eval | medications / age / potassium | ≥2 / <30 / <3.5 | 1 F / 29 T / 3.4 T | 2 T / 30 F / 3.5 F | 3 T / 31 F / 3.6 F |
| R105 diag_si | P:Cr / platelets | ≥0.3 / <100,000 | 0.29 F / 99,999 T | 0.3 T / 100,000 F | 0.31 T / 100,001 F |
| R010 sevfeat | platelets / creatinine | <100,000 / >1.1 | T / F | F / F | F / T |

Ranges whose ends the source leaves open are not given a boundary rule. They are kept verbatim in the record text (not given a boundary rule): "140-159", "90-109" (R004), "12-28 weeks" (R031), "within 30-60 minutes" (R067), "≥32-34 weeks" (R137, reference ambiguity), "37 0/7 to 39 6/7 weeks" (R143) and "7-10 days" (R175, R242).

## 15. Deliberate faults (Pass D)

26 faults on real targets, each run on a deep copy. Each row gives the locked checker's result and the semantic categories, and states whether the intended category was detected. A positive control on the unmodified records ran before and after the faults. Faults 3–5, 8, 14, 15, 17, 19, 21 and 23–26 pass the checker: the verifier alone detects them. No fault is inapplicable and none is a substitute; every target is a record of this source. Fault 25 is a reporting fault: the report claims a pattern count equal to an edge count, and the data stays unchanged.

```
positive control (records under test): checker pass []; semantic problems 0
truth cases 32; numeric rows 72; timing 11; anchors 108
negative control truth: T7 slash: semantic ['COUNT', 'TRUTH'] -> caught
negative control numeric: R005: semantic ['NUMERIC', 'TRUTH'] -> caught
negative control existence: R142: semantic ['EXIST', 'TRUTH'] -> caught
fault | intended | checker | semantic categories | detected
 1 slash R034 '/' fixed to 'and' (connective ambiguity removed) | TRUTH | fail ['E-PATTERN'] | ['COUNT', 'TRUTH'] | yes
 2 qualifier R002 reading (a) loses 'diagnosed before 20 weeks' | TRUTH | fail ['E-PATTERN'] | ['TRUTH'] | yes
 3 boundary R005 'SBP ≥160' becomes 'SBP >160' | NUMERIC | pass [] | ['NUMERIC', 'TRUTH'] | yes
 4 boundary R160 '<12' becomes '≤12' (the exact-12 omission disappears) | NUMERIC | pass [] | ['NUMERIC'] | yes
 5 boundary R216 'ASCVD risk ≥10%' becomes '>10%' | NUMERIC | pass [] | ['NUMERIC'] | yes
 6 guard R105 drops 'not c5' (baseline proteinuria) in every reading | TRUTH | fail ['E-LOGIC'] | ['TRUTH'] | yes
 7 qualifier R105 headache scope collapsed to 'governs both' | TRUTH | fail ['E-AMBIG'] | ['TRUTH'] | yes
 8 qualifier R115 'without severe features' fixed to govern both | TRUTH | pass [] | ['COUNT', 'TRUTH'] | yes
 9 existence R057 unconditional reading replaced by the condition | EXIST | fail ['E-AMBIG'] | ['EXIST', 'TRUTH'] | yes
10 existence R142 absent reading replaced by a present reading | EXIST | fail ['E-GROUP', 'E-PATTERN'] | ['EXIST', 'TRUTH'] | yes
11 necessity R044 'only for' prerequisite recorded as indication | POLARITY | fail ['E-PATTERN'] | ['POLARITY', 'TRUTH'] | yes
12 polarity R055 trimester exclusion recorded as indication | POLARITY | fail ['E-PATTERN'] | ['POLARITY'] | yes
13 alternatives R058 loses alternative-to R057 | ALT | fail ['E-PATTERN'] | ['ALT', 'COUNT'] | yes
14 alternatives R069 alternative-to R070 (not the first alternative) | ALT | pass [] | ['ALT'] | yes
15 follows R075 loses its IV hydralazine producer | FOLLOWS | pass [] | ['COUNT', 'FOLLOWS'] | yes
16 follows direction reversed: R122 follows R123 instead of R123 follows R122 | FOLLOWS | fail ['E-PATTERN'] | ['FOLLOWS'] | yes
17 omission R161 (exactly 12) loses about R159 | ABOUT | pass [] | ['ABOUT', 'COUNT'] | yes
18 conflict R240 loses conflicts-with R108 | CONFLICT | fail ['E-PATTERN'] | ['CONFLICT', 'COUNT'] | yes
19 identity R106 (classification) refines R125 (Doppler surveillance) | IDENTITY | pass [] | ['IDENTITY'] | yes
20 dependency R168 depends-on R066 (category applies under one 402 reading only) | DEP | fail ['E-PATTERN'] | ['COUNT', 'DEP'] | yes
21 dependency R155 (magnesium) loses depends-on R009 (superimposed preeclampsia) | DEP | pass [] | ['COUNT', 'DEP'] | yes
22 group R079 loses its row's shared condition | GROUP | fail ['E-GROUP', 'E-PATTERN'] | ['COUNT', 'GROUP'] | yes
23 temporal R141 delivery window starts at 37 0/7 | TEMPORAL | pass [] | ['TEMPORAL'] | yes
24 temporal R066 '≥15 minutes' becomes '≥10 minutes' | NUMERIC | pass [] | ['NUMERIC', 'TEMPORAL', 'TRUTH'] | yes
25 count report conditional-follow-up = 12 records (the follows edge count) | COUNT | pass [] | ['COUNT'] | yes
26 modality R223 'should trigger' recorded as required | ANCHOR | pass [] | ['ANCHOR', 'FOLLOWS'] | yes
positive control after faults: checker pass []; semantic problems 0
RESULT: pass
```

## 16. Deviations from the source-derived expectations (§13)

§13 stays as committed. Every difference between it and the submission:

1. **E3 cue.** §13 expected cue "Features" for the four profiles. The submitted cue is "Differentiation" (line 20, `modalitySource`), because "Features" occurs inside the condition "severe features" (E-CUECOND).
2. **E12 options group.** §13 expected one group for the three acute options. They are ungrouped `alternative-to` edges because blank lines separate the entries (E-GROUP; §10 F4).
3. **E18 interpretation cells.** §13 listed a definitional record per Doppler-table Interpretation cell and for MCA PSV <5th. They are not recorded: they define findings that no requirement uses (§2, the same reasoning §13 applied to the LOINC associations).
4. **E23 Purpose cells at 421.** §13 expected `absent` readings for the 423 Purpose cells only. The 421 Purpose cell ("Comprehensive evaluation; medication adjustment") has the same construct, so R176 and R177 carry the same reference ambiguity with an `absent` reading. That makes 5 absent records, not 3.
5. **E25 rows not recorded.** §13 listed 534, 536–541, 543 and 545. All are recorded. 535, 542 and 544 state associations without a rule, as §13's non-record list said.
6. **E11/E10 IV and IR product lines.** These are separate instructed records (R039, R045, R050), as §13 said. R039 depends on R066 ("for acute severe hypertension"). R050 ("for acute use") depends on nothing, because "acute use" names no category.
7. **Omissions.** The first draft lacked the BP-control-category omission. R114 was added before submission (§8.4), so all eight expected omissions are recorded.
8. **Truth cases.** T26 and T29 are verified as numeric text-preservation rows, not Boolean cases (§14.4). T23b was added: severe-range progression with only the systolic value.

No expectation was weakened to match the records. Every truth value in §13.3 holds as written.

## 17. Relationship inventory

### 17.1 Alternatives (15 edges)

| From → to | Choice words in the text | Grouped? |
|---|---|---|
| R058 → R057 (201) | "switch to labetalol or nifedipine" | G04 |
| R069 → R068, R070 → R068 (220–238) | "Acute Treatment Options (Choose ONE)" | no: cross-entry (separate label + bullet entries split by blank lines 227 and 233; E-GROUP) |
| R109 → R108, R111 → R110, R113 → R112, R116 → R115 (307–310) | "NST or BPP" in each row | row groups G12–G15 |
| R167 → R166 (400) | "may be continued or temporarily transitioned" | G27 |
| R169 → R168 (403) | "IV labetalol or IV hydralazine" | G28 |
| R203–R206 → R202 (450–452) | "SAFE OPTIONS:" | G32 |
| R234 → R233 (589) | "labetalol or nifedipine XL" | G37 |
| R238 → R237 (594) | "switch to labetalol or nifedipine" | G38 |

The exact pairs are listed in §6.2 and the verifier (ALT). Class membership is not an alternative: the breastfeeding table lists safe agents but does not offer a choice among them for one use, and the second-line agents are a ranking. Neither is linked as alternatives.

### 17.2 Follows (12 edges; producer → consumer)

- R019 → R020: the 24-hour urine acts on the spot P:Cr result (">0.15").
- R067, R068, R069, R070 → R075: transition once acute hypertension is controlled. The producers are the required administration and the three options. The sublingual and repeat permissions (R071, R072) refine R070 and are covered through it.
- R122, R120 → R123: increased frequency once FGR is diagnosed by the growth ultrasounds.
- R125 → R126: extend the interval if stable on the weekly Doppler.
- R212 → R216, R212 → R217: both act on the computed 10-year ASCVD risk.
- R218 → R219: communicate the documented information.
- R021 → R223: quantitative testing acts on the dipstick result.

Checked and not linked:
- R164 (calcium gluconate) reads magnesium toxicity, a classification (`depends-on` R158/R160), not the result of an action.
- The delivery timing rows do not follow the testing rows: no text makes delivery act on a test result except the Doppler rows, which carry their finding as a condition.

### 17.3 Refines and restates

There are 111 refines edges (§5) and no restates. Same-action rules:
- table rows refine the first occurrence of the same test (lab table → R012/R015/R016/R017/R019);
- the same test in another row refines the first row (NST/BPP → R108/R109; delivery → R127 and R141);
- breastfeeding cells refine the same agent's earlier record;
- CDS ACTIONs refine the body action they repeat.

Different actions are not linked:
- education (R077, R232) vs evaluation or prescribing;
- counseling (R239);
- the long-term aspirin for primary prevention (R216) vs aspirin prophylaxis (R029);
- excessive reduction (R170) vs normalizing (R074).

### 17.4 Conflicts (3 edges)

| From → to | Texts | Why recorded |
|---|---|---|
| R005 → R004 | 17 "SBP 140-159 mmHg OR DBP 90-109 mmHg"; 18 "SBP ≥160 mmHg OR DBP ≥110 mmHg" | S 150, D 112 satisfies both incompatible classes (T6) |
| R240 → R108 | 599 "Order twice-weekly non-stress tests"; 307 "Weekly" for well-controlled without medications | both apply at 32–34 weeks with different frequencies |
| R241 → R122 | 599 "consider biweekly growth ultrasounds"; 322 "every 3-4 weeks" | differs under both readings of "biweekly" |

## 18. Audits

### 18.1 r3 existence and prerequisite audit (§16)

| Record | Construct | Readings | Why the record may not exist or may be unconditional |
|---|---|---|---|
| R057, R058 (201) | "DISCONTINUE IMMEDIATELY upon pregnancy confirmation; switch to …" | c1 / unconditional | the qualifier may not reach past the semicolon (§16.1) |
| R061 (207) | same construct for ARBs | c1 / unconditional | same |
| R065 (213) | "Risk of fetal cyanide toxicity with prolonged infusion" | prolonged infusion / unconditional | the qualifier may belong to the risk statement only |
| R142 (345) | Rationale cell "await spontaneous labor or favorable cervix" | instruction / absent | a Rationale column may explain the row's timing rather than instruct |
| R176, R177 (421) | Purpose cell "Comprehensive evaluation; medication adjustment" | action / absent | a Purpose column may state aims |
| R182, R183 (423) | Purpose cell "Ensure BP normalizing; evaluate for chronic hypertension if persistent" | action / absent | same |

- **Relations.** The absent records carry no relations, and none targets them. The link each would have under its present reading is described in its ambiguity (R142 → R141).
- **Groups.** The group members with an absent reading are R142 (G21), R176/R177 (G29) and R182/R183 (G30). Their siblings have no matching construct, so the r3 matching-reading rule has no target. G04 and G05 also hold unconditional members: the R057/R058 siblings share one description and the same readings in the same order. They carry no shared conditions, because an unconditional reading uses none.

### 18.2 Necessary versus sufficient

- **"acceptable only for acute severe hypertension" (R044).** A prerequisite under `permitted`. Met does not direct the formulation, which is one of three options at 220 (T10/T11).
- **"for acute use only" (R045).** A prerequisite under `instructed`. "only" is a necessity word, not a cue (r3 §4).
- **"Required" (218, R067), "essential" (59), "REQUIREMENTS" (389).** These are modality. They add no necessity condition.
- **"despite maximum medical therapy" (R144), "despite maximum antihypertensive therapy" (R153).** A positive earlier-action: the therapy was given. Not a prerequisite.
- **"alone" (R171).** `not` on another indication for cesarean.
- **"de novo" (R053).** `not` on an established thiazide.
- **CDS triggers ("no aspirin prescription", "no NST orders placed", "no BP follow-up appointment scheduled").** A negated earlier-action. The absence is part of the trigger. It is not an exception.
- **"if not present at baseline" (R105).** An exclusion, negated and scoped to the two proteinuria criteria only (T22).
- **Exceptions.** No "except"/"unless" text grants a permission. "unless antihypertensive therapy initiated before this time" (R010) is crossed in its readings as an earlier-action condition.

### 18.3 Numeric and temporal boundary audit

- **Every threshold keeps its operator and number verbatim** (§14.5, 72 rows). Inclusive and exclusive bounds come from the symbols: "≥" is inclusive; ">" and "<" are exclusive.
- **Two gaps the source's own partition leaves are recorded as omissions:**
  - respiratory rate exactly 12 (R161);
  - poor control on less than maximum therapy (R145).
- **Two ranges whose interpretation is open are kept as reference ambiguities:**
  - "≥32-34 weeks" (R137);
  - "biweekly" (R241).
- **Temporal anchors:**
  - "within 30-60 minutes" (R067) names no reference event; it is kept as text;
  - "presenting later" (R147, R149, R151) is anchored to the row's own timing as an interpretation;
  - "after 28 weeks" (R076) and "after 20 weeks" (R105, R107) are point-of-care temporal conditions;
  - "beyond 12 weeks postpartum" (R003) is a temporal condition in a definitional record;
  - delivery windows and postpartum timeframes are `actionTiming`.
- **Repeated measurement.** "on two occasions at least 4 hours apart" (R002, R010) and "on two occasions" (R076, no interval) are conditions with their words kept. The verifier's T1–T3 and T18 cases depend on them.

### 18.4 Statement neutrality (L3)

All 51 records with an ambiguity were reread: 34 with a structural one and 20 with a non-structural one (3 have both). The audit asked whether the statement holds under every recorded reading and keeps the words that carry the ambiguity. Corrections made before submission:
- **R168–R170.** "During labor, for acute severe hypertension:" dropped the parenthetical "(≥160/110 mmHg)", which states the category reading only. The parenthetical is restored.
- **R029.** An added gloss "(the population addressed by this pathway)" was removed from the statement. The fact stays in the notes.

Kept deliberately:
- The switch statements (R057, R058, R061) do not mention pregnancy confirmation, so they hold under both readings.
- The absent-reading records (R142, R176, R177, R182, R183) end with "(Rationale column)" or "(Purpose column)". The statement names where the words sit, not that they instruct.

### 18.5 Guard polarity (L5)

- **Inherited guards.**
  - Every split record carries its source sentence's applicability: G02 nifedipine; G03 "in pregnancy" in the first clause only (§5.1 rule 2); G04/G05 pregnancy confirmation under the scope readings.
  - Group shared conditions are positive in every group.
  - Row exclusions are negated per member: "no medications" (307, 345), "without severe features" (275, 276, 310, 348, 349), "without proteinuria" (34).
  - No "Otherwise" branch occurs in this source.
- **Prohibited and discouraged records carry positive exclusions:** R038, R042, R043, R055, R059, R065, R074, R170, R195, R207.
- **The 164 split.** "avoid … for chronic management" (discouraged, exclusion "chronic management") and "acceptable only for acute severe hypertension" (permitted, prerequisite) are not the negation of each other. Both are recorded as written.

## 19. Lessons applied (L1–L11)

| Lesson | Where it applied in this source | Evidence |
|---|---|---|
| L1 preserve ambiguity | slash thresholds, qualifier scopes (R002, R010, R066, R105, R115/R116), enumerations (R006–R009, R038, R153, R154, R164), category vs criteria (R029, R154, R164) | §4; T7, T14–T24 |
| L2 reading-dependent patterns separate | 20 records carry reading-dependent patterns; none is counted as definitive | §3 table |
| L3 statement neutrality | 51 ambiguous records reread; R168–R170 and R029 corrected | §18.4 |
| L4 carry applicability into splits | 164, 192, 201, 207, 241, 277, 311, 333/334, 400, 403/404, 423, 469, 471, 472 | §6.1; GROUP check |
| L5 guard polarity | row exclusions negated, prohibited exclusions positive | §18.5; faults 11, 12 |
| L6 modality evidence not a condition | cues via `modalitySource` (67 records); E-CUECOND defect on R006–R009 fixed | §8.4 |
| L7 history and background excluded | 8–10, 144–146 (guideline history); 127–133, 410–415 and the 585–605 EVIDENCE lines | §2, §8.3 |
| L8 explicit vs interpretation | 16 interpretation records, 29 interpretation conditions, each with its basis | §8.1 Q7 |
| L9 omissions cite context, add nothing | 8 omissions | §7 |
| L10 no inferred clinical meaning | open ranges and categories kept verbatim; no producer for "hypertensive disorders" | §18.3, §13.1 item 10 |
| L11 source vs capability | k-of-n counts (R030) and slash targets are recorded as the source states them; no language-capability judgment is made here (K1c) | §10 F3 |

The PROTOCOL §13 self-review is in §8.1, and the relationship audit is in §17.

## 20. Reproduction (self-contained verification code)

From a clean checkout of the submission commit, with `K=docs/superpowers/records/pathway-language/composition`:

```bash
T=$(mktemp -d)
python3 -I -c 'import re,sys; s=open(sys.argv[1],encoding="utf-8").read(); sys.stdout.write(re.search(r"```python k1b5-verify\n(.*?)```", s, re.S).group(1))' "$K/artifacts/K1b/K1b.5.md" > "$T/k1b5_verify.py"
python3 -I "$T/k1b5_verify.py" "$K" --faults; echo "exit $?"
```

Expected output: the positive control shows "checker pass [] … semantic problems 0", the 3 negative controls are caught, the 26 faults read "yes", the positive control after the faults is clean, the last line is "RESULT: pass", and the exit status is 0. The block uses only the standard library, the locked checker and the accepted oracle. It writes only to temporary directories.

```python k1b5-verify
# K1b.5 verification (chronic hypertension, CHTN). Self-contained: needs only the repository.
# usage: python3 -I k1b5_verify.py K [--faults] [--records PATH]
#   K = docs/superpowers/records/pathway-language/composition (from the repository root)
# Exit 0 only if the checker passes, every semantic check holds, every negative control is caught and
# (with --faults) every fault is detected in its intended category, with a positive control before and after.
import copy, importlib.util, json, os, re, subprocess, sys, tempfile

K = sys.argv[1]
NAME = "Chronic_Hypertension_Pregnancy_Care_Pathway.json"
RECORDS = sys.argv[sys.argv.index("--records") + 1] if "--records" in sys.argv else os.path.join(K, "artifacts", "K1", "records", NAME)
CHECKER = os.path.join(K, "artifacts", "K1", "check-records.py")
_spec = importlib.util.spec_from_file_location("logic_oracle", os.path.join(K, "artifacts", "K1a", "logic_oracle.py"))
oracle = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(oracle)

# ---- Anchors, hand-written from the source: name -> (first cited line, words of the statement, modality).
# Each must match exactly one record (statement compared in lower case).
A = {
 "def7": (7, "predates pregnancy", "definitional"), "def14": (14, "acog practice bulletin 203", "definitional"),
 "reclass": (14, "reclassified", "definitional"), "mild": (17, "mild (non-severe)", "definitional"),
 "severe": (18, "severe is sbp", "definitional"), "p_chtn": (23, "chronic hypertension: onset", "definitional"),
 "p_gh": (28, "gestational hypertension: onset", "definitional"), "p_pe": (33, "preeclampsia: onset", "definitional"),
 "p_si": (38, "superimposed preeclampsia: onset", "definitional"), "sevfeat": (42, "severe features (any single", "definitional"),
 "pcr77": (77, "protein:creatinine ratio", "required"), "u24": (78, "24-hour urine", "required"),
 "dip79": (79, "dipstick", "required"), "ecg": (82, "electrocardiogram", "recommended"), "sec_eval": (87, "comprehensive evaluation", "permitted"),
 "om_rf": (82, "does not state", "unspecified"), "echo": (83, "echocardiogram", "permitted"),
 "om_ls": (83, "does not state", "unspecified"), "asp_high": (103, "high-risk factors", "recommended"),
 "asp_mod": (111, "moderate-risk factors", "recommended"), "thr": (142, "initiation threshold", "recommended"),
 "goal": (143, "treatment goal", "recommended"), "nif_ir_ok": (164, "acceptable only", "permitted"),
 "ace_ci": (198, "ace inhibitors are contraindicated", "prohibited"), "ace_stop": (201, "discontinue", "instructed"),
 "ace_lab": (201, "switch to labetalol (", "instructed"), "ace_nif": (201, "switch to nifedipine (", "instructed"),
 "arb_stop": (207, "discontinue", "instructed"), "arb_sw": (207, "pregnancy-compatible", "instructed"),
 "nitro": (213, "nitroprusside", "prohibited"), "acute_def": (217, "definition", "definitional"),
 "admin": (218, "within 30-60 minutes", "required"), "lab_iv": (222, "iv labetalol", "recommended"),
 "hyd_iv": (228, "iv hydralazine", "permitted"), "nif_ir": (234, "oral nifedipine", "permitted"),
 "trans": (241, "transition to oral", "instructed"), "warn": (245, "warning signs", "required"),
 "lab273_cr": (273, "serum creatinine", "instructed"), "lab274_cr": (274, "serum creatinine", "instructed"),
 "om_ctl": (309, "poorly controlled", "unspecified"), "d346": (346, "37 0/7 to 39 6/7", "recommended"), "om_lab": (273, "does not state", "unspecified"),
 "diag_si": (281, "diagnose superimposed", "instructed"), "pearl1": (299, "particularly diagnostic", "definitional"),
 "nst307": (307, "nst, start", "instructed"), "bpp307": (307, "bpp, start", "instructed"),
 "nst308": (308, "nst, start", "instructed"), "bpp308": (308, "bpp, start", "instructed"),
 "nst309": (309, "nst, start", "instructed"), "bpp309": (309, "bpp, start", "instructed"),
 "nst310": (310, "nst, start", "instructed"), "bpp310": (310, "bpp, start", "instructed"),
 "gus": (318, "serial third-trimester", "recommended"), "gus322": (322, "every 3-4 weeks", "instructed"),
 "gus323": (323, "growth restriction diagnosed", "instructed"), "dop331": (331, "weekly doppler", "instructed"),
 "dop331x": (331, "may extend", "permitted"), "del334": (334, "typically recommended", "recommended"),
 "ind334": (334, "individualize", "instructed"), "om_ep": (334, "early preterm", "unspecified"),
 "d345": (345, "38 0/7", "recommended"), "await345": (345, "await spontaneous", "instructed"),
 "d347": (347, "despite maximum", "recommended"), "om_del": (347, "does not state", "unspecified"),
 "d348": (348, "gestational hypertension without severe features: 37", "recommended"),
 "d350": (350, "34 0/7", "recommended"), "imm_fet": (366, "fetal indications", "instructed"),
 "mg": (378, "magnesium sulfate for seizure", "instructed"), "mg_renal": (383, "renal adjustment", "instructed"),
 "dtr_tox": (390, "absent reflexes", "definitional"), "rr": (391, "maintain respiratory", "required"),
 "rr_tox": (391, "concerning for", "definitional"), "om_rr": (391, "exactly 12", "unspecified"),
 "oral_cont": (400, "may be continued", "permitted"), "iv_tr": (400, "transitioned to iv", "permitted"),
 "ivlab_lab": (403, "iv labetalol per", "instructed"), "ivhyd_lab": (403, "iv hydralazine per", "instructed"),
 "excess": (404, "excessive", "discouraged"), "eval421": (421, "comprehensive evaluation", "instructed"),
 "adj421": (421, "medication adjustment", "instructed"), "ens6": (423, "ensure bp", "recommended"),
 "evc6": (423, "evaluate for chronic", "instructed"), "thr_pp": (429, "initiate or resume", "instructed"),
 "bf_diur": (441, "high-dose diuretics", "instructed"), "om_hd": (441, "does not state", "unspecified"),
 "c_impl": (450, "implant", "permitted"), "c_lng": (450, "levonorgestrel", "permitted"),
 "c_dmpa": (450, "medroxyprogesterone", "permitted"), "c_cu": (451, "copper", "permitted"),
 "c_bar": (452, "barrier", "permitted"), "cvra": (470, "pooled cohort", "recommended"),
 "asp_cv": (472, "consider low-dose aspirin", "permitted"), "pcp": (472, "primary care provider", "recommended"),
 "doc474": (474, "document hypertensive", "instructed"), "comm474": (474, "communicated", "recommended"),
 "l537": (537, "should trigger", "recommended"), "l539": (539, "ast >2", "definitional"),
 "l540": (540, "alt >2", "definitional"), "l541": (541, "platelet count <100,000", "definitional"),
 "k_sec": (545, "low potassium", "definitional"), "cds1_asp": (584, "order aspirin", "instructed"),
 "cds2_lab": (589, "labetalol (", "instructed"), "cds2_nif": (589, "nifedipine xl (", "instructed"),
 "cds3_lab": (594, "switch to labetalol (", "instructed"), "cds3_nif": (594, "switch to nifedipine (", "instructed"),
 "cds4_nst": (599, "twice-weekly", "instructed"), "cds4_us": (599, "biweekly", "permitted"),
 "cds5_visit": (604, "schedule postpartum", "instructed"),
}

# ---- Exact inventories (hand-written): alternatives, follows, about, conflicts-with.
ALT = [("ace_nif", "ace_lab"), ("hyd_iv", "lab_iv"), ("nif_ir", "lab_iv"), ("bpp307", "nst307"), ("bpp308", "nst308"),
       ("bpp309", "nst309"), ("bpp310", "nst310"), ("iv_tr", "oral_cont"), ("ivhyd_lab", "ivlab_lab"),
       ("c_lng", "c_impl"), ("c_dmpa", "c_impl"), ("c_cu", "c_impl"), ("c_bar", "c_impl"), ("cds2_nif", "cds2_lab"),
       ("cds3_nif", "cds3_lab")]
CROSS_ENTRY = {("hyd_iv", "lab_iv"), ("nif_ir", "lab_iv")}  # separate label+bullet entries split by blank lines
FOLLOWS = [("u24", "pcr77"), ("trans", "admin"), ("trans", "lab_iv"), ("trans", "hyd_iv"), ("trans", "nif_ir"),
           ("gus323", "gus322"), ("gus323", "gus"), ("dop331x", "dop331"), ("asp_cv", "cvra"), ("pcp", "cvra"),
           ("comm474", "doc474"), ("l537", "dip79")]
ABOUT = [("om_rf", "ecg"), ("om_ls", "echo"), ("om_lab", "lab273_cr"), ("om_ep", "ind334"), ("om_ep", "del334"),
         ("om_del", "d347"), ("om_rr", "rr"), ("om_rr", "rr_tox"), ("om_hd", "bf_diur"),
         ("om_ctl", "nst307"), ("om_ctl", "nst308"), ("om_ctl", "nst309"), ("om_ctl", "lab273_cr"), ("om_ctl", "lab274_cr"),
         ("om_ctl", "d345"), ("om_ctl", "d346"), ("om_ctl", "d347")]
CONFLICTS = [("severe", "mild"), ("cds4_nst", "nst307"), ("cds4_us", "gus322")]
# Refines that must be present (a subset; the total is counted). Each pair is the same action.
REFINES_REQUIRED = [("def14", "def7"), ("reclass", "def14"), ("goal", "thr"), ("thr_pp", "thr"), ("cds2_lab", "thr"),
                    ("cds2_nif", "thr"), ("nif_ir", "nif_ir_ok"),
                    ("diag_si", "p_si"), ("pearl1", "diag_si"), ("ivlab_lab", "lab_iv"), ("ivhyd_lab", "hyd_iv"),
                    ("cds1_asp", "asp_high"), ("asp_mod", "asp_high"), ("cds3_lab", "ace_lab"), ("cds3_nif", "ace_nif"),
                    ("nst308", "nst307"), ("bpp308", "bpp307"), ("gus322", "gus"), ("cds4_us", "gus"), ("cds4_nst", "nst307"),
                    ("d347", "d345")]
CLASSIFICATION_EXTRA = {"diag_si"}  # 'Diagnose …' classifies; refines may not cross classification/action
# ---- Dependencies: producers per category (anchors), and a keyword rule over condition texts.
PROD = {"CHTN": {"def7", "def14", "p_chtn"}, "GH": {"p_gh"}, "PE": {"p_pe"}, "SIPE": {"p_si", "diag_si", "pearl1"},
        "SF": {"sevfeat", "l539", "l540"}, "MILD": {"mild"}, "ASH": {"acute_def"}, "MGTOX": {"dtr_tox", "rr_tox"},
        "SECSUSP": {"k_sec"}}
RULES = [("SIPE", r"superimposed preeclampsia"), ("PE", r"(?<!superimposed )preeclampsia"), ("SF", r"severe features"),
         ("GH", r"gestational hypertension"), ("CHTN", r"chronic (hypertension|htn)"), ("ASH", r"acute severe hypertension"),
         ("MILD", r"mild hypertension"), ("MGTOX", r"toxicity"), ("SECSUSP", r"secondary hypertension suspected")]
# Justified deviations from the keyword rule: anchor -> (producers rule-expected but absent, producers present beyond rule)
DEP_EXCEPTIONS = {
 "asp_high": ({"p_pe"}, set()),   # 'history of preeclampsia in prior pregnancy': history, not the current class
 "asp_mod": ({"p_pe"}, set()),    # 'family history of preeclampsia' inside the factor list
 "await345": ({"def7", "def14", "p_chtn"}, set()),  # absent under one reading: no relations (r3)
 "ivlab_lab": ({"acute_def"}, set()), "ivhyd_lab": ({"acute_def"}, set()), "excess": ({"acute_def"}, set()),
 # line 402 reference ambiguity: the category of line 217 applies under one reading only (described, not recorded)
 "lab_iv": (set(), {"acute_def"}), "hyd_iv": (set(), {"acute_def"}), "nif_ir": (set(), {"acute_def"}),
 "trans": (set(), {"acute_def"}),  # under the acute severe hypertension section heading
 "c_impl": (set(), {"reclass"}), "c_lng": (set(), {"reclass"}), "c_dmpa": (set(), {"reclass"}),
 "c_cu": (set(), {"reclass"}), "c_bar": (set(), {"reclass"}),  # postpartum/long-term: retrospective class applies
}
DEP_EXCEPTION_LINES = {(222, 241): {"acute_def"}, (450, 455): {"reclass"}}  # unanchored records in these spans

# ---- r3 existence: exactly these records have an unconditional / absent reading.
UNCOND = {"ace_lab", "ace_nif", "arb_sw", "nitro"}
ABSENT_SET = {"await345", "eval421", "adj421", "ens6", "evc6"}

# ---- Truth cases (hand-written, expectations §13.3). concept keys are substrings of condition texts.
CASES = [
 ("T1", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": True, "d": False, "two": True, "pre": False, "b20": True}, [True, True, True]),
 ("T2", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": True, "d": False, "two": False, "pre": False, "b20": True}, [False, True, True]),
 ("T3", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": False, "d": True, "two": False, "pre": True, "b20": False}, [False, False, False]),
 ("T4m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False}, [True]),
 ("T4s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": False}, [False]),
 ("T5m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": False, "d": False}, [False]),
 ("T5s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": True, "d": False}, [True]),
 ("T6m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False}, [True]),
 ("T6s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": True}, [True]),
 ("T7", "thr", {"systolic": "s", "diastolic": "d"}, {"s": True, "d": False}, [True, False]),
 ("T8", "thr", {"systolic": "s", "diastolic": "d"}, {"s": True, "d": True}, [True, True]),
 ("T9", "thr", {"systolic": "s", "diastolic": "d"}, {"s": False, "d": False}, [False, False]),
 ("T12", "ace_ci", {"trimester": "t23"}, {"t23": False}, [False]),
 ("T13", "ace_ci", {"trimester": "t23"}, {"t23": True}, [True]),
 ("T14", "ace_lab", {"pregnancy confirmed": "pc"}, {"pc": False}, [False, True]),
 ("T15", "nitro", {"prolonged": "pi"}, {"pi": False}, [False, True]),
 ("T16", "acute_def", {"SBP": "s", "DBP": "d", "persistent": "p", "15 minutes": "m"}, {"s": True, "d": False, "p": True, "m": True}, [True, True]),
 ("T17", "acute_def", {"SBP": "s", "DBP": "d", "persistent": "p", "15 minutes": "m"}, {"s": True, "d": False, "p": True, "m": False}, [False, True]),
]
WARN = {"chronic": "ch", "headache": "ha", "visual": "vi", "right upper": "ruq", "epigastric": "epi", "nausea": "nv",
        "breath": "sob", "chest": "cp", "home systolic": "hs", "home diastolic": "hd", "two occasions": "two",
        "swelling": "sw", "fetal movement": "fm", "28 weeks": "w28"}
W0 = {v: False for v in WARN.values()}
CASES += [
 ("T18", "warn", WARN, dict(W0, ch=True, hs=True, two=True), [True, False]),
 ("T19", "warn", WARN, dict(W0, ch=True, fm=True, w28=True), [True, True]),
 ("T20", "warn", WARN, dict(W0, ch=True, w28=True), [False, False]),
]
SI = {"chronic": "ch", "20 weeks": "w20", "ratio": "pcr", "24-hour": "u24", "baseline": "bl", "additional medications": "add",
      "progression": "prog", "systolic": "s", "diastolic": "d", "previously mild": "pm", "platelet": "plt",
      "creatinine >1.1": "cr", "doubling": "dbl", "AST": "ast", "ALT": "alt", "pulmonary": "pe", "headache": "ha",
      "visual": "vi", "unresponsive": "un"}
S0 = {v: False for v in SI.values()}
CASES += [
 ("T21", "diag_si", SI, dict(S0, ch=True, w20=True, pcr=True), [True] * 4),
 ("T22", "diag_si", SI, dict(S0, ch=True, w20=True, pcr=True, bl=True), [False] * 4),
 ("T23", "diag_si", SI, dict(S0, ch=True, w20=True, ha=True), [False, True, False, True]),
 ("T23b", "diag_si", SI, dict(S0, ch=True, w20=True, prog=True, s=True, pm=True), [True, True, False, False]),
 ("T24", "nst310", {"gestational": "gh", "preeclampsia": "pe", "severe": "sf"}, {"gh": True, "pe": False, "sf": True}, [False, True]),
 ("T25", "mg", {"preeclampsia": "pe", "severe features (of the preeclampsia)": "sf1", "superimposed preeclampsia": "si", "severe features (of the superimposed": "sf2"},
  {"pe": True, "sf1": False, "si": False, "sf2": False}, [False]),
 ("T27", "thr_pp", {"postpartum": "pp", "systolic": "s", "diastolic": "d"}, {"pp": True, "s": True, "d": False}, [True, False]),
 ("T28", "asp_high", {"history of preeclampsia": "hp", "multifetal": "mf", "chronic": "ch", "diabetes": "dm",
                      "chronic kidney": "ckd", "creatinine": "cr", "renal disease": "rd", "autoimmune": "ai", "lupus": "sle",
                      "antiphospholipid": "aps"},
  {"hp": False, "mf": False, "ch": True, "dm": False, "ckd": False, "cr": False, "rd": False, "ai": False, "sle": False, "aps": False},
  [True] * 4),
]
# T10/T11: necessary-only condition (prerequisite) -> 'met' / 'unmet'; T30: absent reading.
CLASSIFY = [("T10", "nif_ir_ok", {"acute severe": "ash"}, {"ash": True}, ["met"]),
            ("T11", "nif_ir_ok", {"acute severe": "ash"}, {"ash": False}, ["unmet"]),
            ("T30", "await345", {"chronic": "ch", "well-controlled": "wc", "medications": "med"},
             {"ch": True, "wc": True, "med": False}, ["applies", "absent"])]
# Necessity/role audit (hand-written): anchor -> {condition substring: role}
ROLES = {"nif_ir_ok": {"acute severe": "prerequisite"}, "ace_ci": {"trimester": "exclusion"}, "nitro": {"prolonged": "exclusion"},
         "excess": {"during labor": "exclusion"}, "diag_si": {"baseline": "exclusion"}, "d347": {"maximum": "earlier-action"},
         "cds1_asp": {"aspirin prescription": "earlier-action"}, "asp_cv": {"consideration": "judgment"}}

# ---- Numeric text preservation (separate from Boolean evaluation): anchor, condition substring, the
# operator+number the text must hold, and (value, applies?) rows below / at / above, hand-written.
NUMERIC = [
 ("thr", "systolic", "≥140", [(139, False), (140, True), (141, True)]),
 ("thr", "diastolic", "≥90", [(89, False), (90, True), (91, True)]),
 ("severe", "SBP", "≥160", [(159, False), (160, True), (161, True)]),
 ("severe", "DBP", "≥110", [(109, False), (110, True), (111, True)]),
 ("thr_pp", "systolic", "≥150", [(149, False), (150, True), (151, True)]),
 ("thr_pp", "diastolic", "≥100", [(99, False), (100, True), (101, True)]),
 ("u24", "0.15", ">0.15", [(0.14, False), (0.15, False), (0.16, True)]),
 ("mg_renal", "creatinine", ">1.1", [(1.0, False), (1.1, False), (1.2, True)]),
 ("l541", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("asp_cv", "ASCVD", "≥10", [(9.9, False), (10, True), (10.1, True)]),
 ("rr_tox", "respiratory", "<12", [(11, True), (12, False), (13, False)]),
 ("l537", "dipstick", "≥1", [(0, False), (1, True), (2, True)]),
 ("warn", "fetal movement", "<6", [(5, True), (6, False), (7, False)]),
 ("acute_def", "minutes", "≥15", [(14, False), (15, True), (16, True)]),
 ("asp_mod", "moderate-risk", "≥2", [(1, False), (2, True), (3, True)]),
 ("ecg", "duration", ">4", [(3, False), (4, False), (5, True)]),
 ("ecg", "age", ">30", [(29, False), (30, False), (31, True)]),
 ("sec_eval", "resistant", "≥2", [(1, False), (2, True), (3, True)]),
 ("sec_eval", "age", "<30", [(29, True), (30, False), (31, False)]),
 ("sec_eval", "potassium", "<3.5", [(3.4, True), (3.5, False), (3.6, False)]),
 ("diag_si", "protein:creatinine ratio", "≥0.3", [(0.29, False), (0.3, True), (0.31, True)]),
 ("diag_si", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("sevfeat", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("sevfeat", "creatinine >", ">1.1", [(1.0, False), (1.1, False), (1.2, True)]),
]
# 'rr' maintains '>12' as a target (no condition): its statement must keep the bound, and 12 falls in neither.
RR_TARGET = ("rr", ">12")
# Temporal text preservation (actionTiming text, hand-written).
TIMING = {"admin": "within 30-60 minutes", "nst307": "32-34 weeks | Weekly", "d345": "38 0/7 to 39 6/7 weeks",
          "d347": "36 0/7 to 37 6/7 weeks", "d348": "37 0/7 weeks", "d350": "34 0/7 weeks", "ace_stop": "IMMEDIATELY",
          "gus322": "every 3-4 weeks beginning at 28-32 weeks", "cds4_nst": "twice-weekly", "cds5_visit": "within 7-10 days",
          "mg": "Continue during labor and for 24 hours postpartum"}
TEMPORAL_CONDS = {"reclass": "12 weeks postpartum", "warn": "after 28 weeks", "diag_si": "after 20 weeks of gestation",
                  "cds1_asp": "12-16 weeks", "acute_def": "for ≥15 minutes"}

GROUP_SIZES = {"G01": 2, "G02": 3, "G03": 2, "G04": 3, "G05": 2, "G06": 2, "G07": 4, "G08": 4, "G09": 4, "G10": 4,
               "G11": 10, "G12": 2, "G13": 2, "G14": 2, "G15": 2, "G16": 3, "G17": 3, "G18": 2, "G19": 4, "G20": 6,
               "G21": 2, "G22": 2, "G23": 2, "G24": 2, "G25": 2, "G26": 3, "G27": 2, "G28": 3, "G29": 3, "G30": 5,
               "G31": 14, "G32": 5, "G33": 3, "G34": 3, "G35": 2, "G36": 2, "G37": 3, "G38": 4, "G39": 2, "G40": 3}
COUNTS = {"records": 244, "distinct": 244, "conditions": 507, "groups": 40, "ambiguities": 55, "structural": 34,
          "omissions": 8}
REL_COUNTS = {"depends-on": 320, "refines": 111, "alternative-to": 15, "follows": 12, "about": 17, "conflicts-with": 3}
PATTERNS = {"alternative-recommendations": 26, "completion-of-earlier-actions": 20, "conditional-follow-up": 8,
            "conflicting-recommendations": 6, "conjunctions-alternatives": 106, "dependent-decisions": 87,
            "exclusions-contraindications": 31, "missing-source-information": 8, "mixed-evidence-scope": 7,
            "multiple-indications": 40, "other": 37, "provider-judgment": 9, "repeated-assessment": 54,
            "required-prerequisites": 2, "temporal-conditions": 134}


def locate(recs, P):
    ids = {}
    for name, (line, words, modality) in A.items():
        hits = [r["id"] for r in recs if r["source"]["lines"][0] == line and words in r["statement"].lower()
                and r["modality"] == modality]
        if len(hits) != 1:
            P.append(("ANCHOR", f"{name}: {len(hits)} records at line {line} with {words!r} ({modality})"))
        else:
            ids[name] = hits[0]
    return ids


def concepts(r, keys):
    """condition text -> concept: the longest key that is a substring of the text (must exist)."""
    out = {}
    for c in r["conditions"]:
        m = sorted((k for k in keys if k in c["text"]), key=len, reverse=True)
        if not m:
            raise oracle.OracleError(f"{r['id']}: no concept for condition {c['text']!r}")
        out[c["text"]] = keys[m[0]]
    return out


def verify(d, claims=None):
    P = []
    recs = d["requirements"]
    by = {r["id"]: r for r in recs}
    ids = locate(recs, P)
    name = {v: k for k, v in ids.items()}
    nm = lambda i: name.get(i, i)
    seen = {(x["type"], nm(r["id"]), nm(x["target"])) for r in recs for x in r.get("relations", [])}
    for t, pairs, cat in (("alternative-to", ALT, "ALT"), ("follows", FOLLOWS, "FOLLOWS"), ("about", ABOUT, "ABOUT"),
                          ("conflicts-with", CONFLICTS, "CONFLICT")):
        want = {(t, a, b) for a, b in pairs}
        got = {x for x in seen if x[0] == t}
        for x in sorted(want - got):
            P.append((cat, f"missing {x}"))
        for x in sorted(got - want):
            P.append((cat, f"unexpected {x}"))
    for a, b in REFINES_REQUIRED:
        if ("refines", a, b) not in seen:
            P.append(("IDENTITY", f"missing refines {a} -> {b}"))
    for t, a, b in seen:  # alternatives: same group unless cross-entry; target is a first alternative
        if t == "alternative-to" and a in ids and b in ids:
            ra, rb = by[ids[a]], by[ids[b]]
            if (a, b) not in CROSS_ENTRY and (ra.get("group") is None or ra.get("group") != rb.get("group")):
                P.append(("ALT", f"{a} -> {b}: split alternatives without one group"))
            if any(x["type"] == "alternative-to" for x in rb.get("relations", [])):
                P.append(("ALT", f"{a} -> {b}: target is not a first alternative"))
    cls = lambda i: by[i]["modality"] == "definitional" or nm(i) in CLASSIFICATION_EXTRA
    for r in recs:  # refines/restates never cross classification vs action
        for x in r.get("relations", []):
            if x["type"] in ("refines", "restates") and x["target"] in by and cls(r["id"]) != cls(x["target"]):
                P.append(("IDENTITY", f"{nm(r['id'])} {x['type']} {nm(x['target'])}: classification versus action"))
    # dependencies: keyword rule over condition texts, with justified exceptions
    prod_ids = {k: {ids.get(a) for a in v} for k, v in PROD.items()}
    span_extra = {}
    for (lo, hi), extra in DEP_EXCEPTION_LINES.items():
        for r in recs:
            if lo <= r["source"]["lines"][0] <= hi:
                span_extra[r["id"]] = {ids.get(a) for a in extra}
    for r in recs:
        if r["provenance"] == "unstated-clinical":
            continue
        cats = {k for c in r["conditions"] for k, pat in RULES if re.search(pat, c["text"], re.I)}
        exp = set().union(*(prod_ids[k] for k in cats)) - {r["id"]} if cats else set()
        miss_ok, extra_ok = DEP_EXCEPTIONS.get(nm(r["id"]), (set(), set()))
        miss_ok = {ids.get(a) for a in miss_ok}; extra_ok = {ids.get(a) for a in extra_ok} | span_extra.get(r["id"], set())
        got = {x["target"] for x in r.get("relations", []) if x["type"] == "depends-on"}
        if exp - got - miss_ok or got - exp - extra_ok or (miss_ok & got):
            P.append(("DEP", f"{nm(r['id'])}: depends-on {sorted(nm(i) for i in got)}, rule {sorted(nm(i) for i in exp)}"))
    # r3 existence
    unc = {nm(r["id"]) for r in recs for a in r.get("ambiguities", []) for x in a["readings"] if x.get("unconditional")}
    ab = {nm(r["id"]) for r in recs for a in r.get("ambiguities", []) for x in a["readings"] if x.get("absent")}
    if unc != UNCOND:
        P.append(("EXIST", f"unconditional readings {sorted(unc)}"))
    if ab != ABSENT_SET:
        P.append(("EXIST", f"absent readings {sorted(ab)}"))
    # roles (necessity / polarity)
    for a, want in ROLES.items():
        r = by.get(ids.get(a))
        for sub, role in (want.items() if r else []):
            got = [c["role"] for c in r["conditions"] if sub in c["text"]]
            if got != [role]:
                P.append(("POLARITY", f"{a}: condition {sub!r} roles {got}, expected {role}"))
    # truth cases (oracle, hand-written expected values)
    for label, a, keys, env, want in CASES:
        r = by.get(ids.get(a))
        if r is None:
            continue
        try:
            readings, _ = oracle.record_meaning(r, concepts(r, keys))
            got = [True if t == oracle.UNCONDITIONAL else None if t == oracle.ABSENT else oracle.evaluate(t, env) for t in readings]
        except oracle.OracleError as e:
            P.append(("TRUTH", f"{label} {a}: {e}")); continue
        if got != want:
            P.append(("TRUTH", f"{label} {a}: {got}, expected {want}"))
    for label, a, keys, env, want in CLASSIFY:
        r = by.get(ids.get(a))
        if r is None:
            continue
        try:
            readings, roles = oracle.record_meaning(r, concepts(r, keys))
            got = [oracle.classify(t, roles, env) for t in readings]
        except oracle.OracleError as e:
            P.append(("TRUTH", f"{label} {a}: {e}")); continue
        if got != want:
            P.append(("TRUTH", f"{label} {a}: {got}, expected {want}"))
    # numeric text preservation: the condition keeps the operator+number; rows evaluated from the text's operator
    ops = {"≥": lambda v, t: v >= t, ">": lambda v, t: v > t, "<": lambda v, t: v < t, "≤": lambda v, t: v <= t}
    for a, sub, bound, rows in NUMERIC:
        r = by.get(ids.get(a))
        if r is None:
            continue
        cs = [c for c in r["conditions"] if sub in c["text"]]
        if len(cs) != 1 or bound not in cs[0]["text"]:
            P.append(("NUMERIC", f"{a}: condition {sub!r} does not keep {bound!r} ({[c['text'] for c in cs]})")); continue
        m = re.search(r"(≥|≤|>|<)\s*([\d,.]+)", cs[0]["text"][cs[0]["text"].index(bound):])
        op, val = m.group(1), float(m.group(2).replace(",", "").rstrip("."))
        for v, want in rows:
            if ops[op](v, val) != want:
                P.append(("NUMERIC", f"{a} {sub}: value {v} -> {ops[op](v, val)} under {op}{val}, expected {want}"))
    r = by.get(ids.get(RR_TARGET[0]))
    if r is not None and RR_TARGET[1] not in r["statement"]:
        P.append(("NUMERIC", f"rr: statement lost {RR_TARGET[1]!r}"))
    for a, txt in TIMING.items():
        r = by.get(ids.get(a))
        if r is not None and (r.get("actionTiming") or {}).get("text") != txt:
            P.append(("TEMPORAL", f"{a}: actionTiming {(r.get('actionTiming') or {}).get('text')!r}, expected {txt!r}"))
    for a, txt in TEMPORAL_CONDS.items():
        r = by.get(ids.get(a))
        if r is not None and not any(txt in c["text"] and c["temporal"] for c in r["conditions"]):
            P.append(("TEMPORAL", f"{a}: no temporal condition with {txt!r}"))
    # groups: sizes and shared conditions on every member (omission members carry none)
    gs = {}
    for r in recs:
        if r.get("group"):
            gs.setdefault(r["group"].split("-")[1], []).append(r)
    if {g: len(m) for g, m in gs.items()} != GROUP_SIZES:
        P.append(("GROUP", f"group sizes {dict(sorted((g, len(m)) for g, m in gs.items()))}"))
    for g in d["groups"]:
        for m in gs.get(g["id"].split("-")[1], []):
            if m["provenance"] == "unstated-clinical":
                continue
            have = {(c["source"]["lines"][0], c["source"]["excerpt"]) for c in m["conditions"]}
            for s in g["shared"]:
                if (s["lines"][0], s["excerpt"]) not in have:
                    P.append(("GROUP", f"{nm(m['id'])} ({g['id']}) lacks shared {s['excerpt']!r}"))
    # counts
    rel_counts = {}
    for r in recs:
        for x in r.get("relations", []):
            rel_counts[x["type"]] = rel_counts.get(x["type"], 0) + 1
    restating = {r["id"] for r in recs if any(x["type"] == "restates" for x in r.get("relations", []))}
    got = {"records": len(recs), "distinct": len(recs) - len(restating), "conditions": sum(len(r["conditions"]) for r in recs),
           "groups": len(d["groups"]), "ambiguities": sum(len(r.get("ambiguities", [])) for r in recs),
           "structural": sum(1 for r in recs for a in r.get("ambiguities", [])
                             if any({"logic", "absent", "unconditional"} & set(x) for x in a["readings"])),
           "omissions": sum(1 for r in recs if r["provenance"] == "unstated-clinical")}
    for k in COUNTS:
        if got[k] != COUNTS[k]:
            P.append(("COUNT", f"{k}: {got[k]}, expected {COUNTS[k]}"))
    if rel_counts != REL_COUNTS:
        P.append(("COUNT", f"relations {dict(sorted(rel_counts.items()))}"))
    pats = {}
    for r in recs:
        for p in r["patterns"]:
            pats[p] = pats.get(p, 0) + 1
    want_p = dict(PATTERNS, **(claims or {}))
    if pats != want_p:
        P.append(("COUNT", f"patterns differ from report: {sorted(set(pats.items()) ^ set(want_p.items()))}"))
    if want_p.get("conditional-follow-up") == rel_counts.get("follows"):
        P.append(("COUNT", "conditional-follow-up records reported equal to follows edges (edges counted as records)"))
    return P


def checker(d):
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, NAME)
        with open(p, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        cp = subprocess.run([sys.executable, "-I", CHECKER, p], capture_output=True, text=True)
    out = cp.stdout
    codes = sorted({w for line in out.splitlines() for w in line.split() if w.startswith("E-") and w[2:].isupper()})
    passed = "RESULT: pass" in out
    if passed != (cp.returncode == 0):
        raise SystemExit(f"checker exit status {cp.returncode} disagrees with its RESULT line")
    return ("pass" if passed else "fail"), codes


# ---- mutations (deep copies)
def rec(d, rid):
    return next(r for r in d["requirements"] if r["id"] == "CHTN-" + rid)


def rels(d, rid, f):
    r = rec(d, rid); r["relations"] = f(r["relations"])


def cond(d, rid, sub, **kw):
    for c in rec(d, rid)["conditions"]:
        if sub in c["text"]:
            c.update(kw)


def amb_logic(d, rid, f):
    a = next(a for a in rec(d, rid)["ambiguities"] if any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"]))
    f(a["readings"])


def drop_amb(d, rid, logic):
    r = rec(d, rid)
    r["ambiguities"] = [a for a in r["ambiguities"] if not any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"])]
    if not r["ambiguities"]:
        r.pop("ambiguities")
    r["logic"] = logic


def f_shared(d):  # R079 loses its row's shared condition
    r = rec(d, "R079"); r["conditions"] = [c for c in r["conditions"] if "stable" not in c["text"]]; r.pop("logic", None)


FAULTS = [
 (1, "slash", "R034 '/' fixed to 'and' (connective ambiguity removed)", "TRUTH", lambda d: drop_amb(d, "R034", "c1 and c2")),
 (2, "qualifier", "R002 reading (a) loses 'diagnosed before 20 weeks'", "TRUTH",
  lambda d: amb_logic(d, "R002", lambda rs: rs[0].update(logic="(c1 or c2) and c3 and c4"))),
 (3, "boundary", "R005 'SBP ≥160' becomes 'SBP >160'", "NUMERIC", lambda d: cond(d, "R005", "SBP", text="SBP >160 mmHg")),
 (4, "boundary", "R160 '<12' becomes '≤12' (the exact-12 omission disappears)", "NUMERIC",
  lambda d: cond(d, "R160", "respiratory", text="respiratory rate ≤12 breaths/minute")),
 (5, "boundary", "R216 'ASCVD risk ≥10%' becomes '>10%'", "NUMERIC", lambda d: cond(d, "R216", "ASCVD", text="10-year ASCVD risk >10%")),
 (6, "guard", "R105 drops 'not c5' (baseline proteinuria) in every reading", "TRUTH",
  lambda d: amb_logic(d, "R105", lambda rs: [x.update(logic=x["logic"].replace(" and not c5", "")) for x in rs])),
 (7, "qualifier", "R105 headache scope collapsed to 'governs both'", "TRUTH",
  lambda d: amb_logic(d, "R105", lambda rs: [x.update(logic=x["logic"].replace("(c17 or (c18 and c19))", "((c17 or c18) and c19)")) for x in rs])),
 (8, "qualifier", "R115 'without severe features' fixed to govern both", "TRUTH", lambda d: drop_amb(d, "R115", "(c1 or c2) and not c3")),
 (9, "existence", "R057 unconditional reading replaced by the condition", "EXIST",
  lambda d: amb_logic(d, "R057", lambda rs: (rs[1].pop("unconditional"), rs[1].update(logic="c1")))),
 (10, "existence", "R142 absent reading replaced by a present reading", "EXIST",
  lambda d: amb_logic(d, "R142", lambda rs: (rs[1].pop("absent"), rs[1].update(logic="c1 and c2")))),
 (11, "necessity", "R044 'only for' prerequisite recorded as indication", "POLARITY", lambda d: cond(d, "R044", "acute", role="indication")),
 (12, "polarity", "R055 trimester exclusion recorded as indication", "POLARITY", lambda d: cond(d, "R055", "trimester", role="indication")),
 (13, "alternatives", "R058 loses alternative-to R057", "ALT", lambda d: rels(d, "R058", lambda xs: [x for x in xs if x["type"] != "alternative-to"])),
 (14, "alternatives", "R069 alternative-to R070 (not the first alternative)", "ALT",
  lambda d: rels(d, "R069", lambda xs: [dict(x, target="CHTN-R070") if x["type"] == "alternative-to" else x for x in xs])),
 (15, "follows", "R075 loses its IV hydralazine producer", "FOLLOWS", lambda d: rels(d, "R075", lambda xs: [x for x in xs if x["target"] != "CHTN-R069"])),
 (16, "follows", "direction reversed: R122 follows R123 instead of R123 follows R122", "FOLLOWS",
  lambda d: (rels(d, "R123", lambda xs: [x for x in xs if x["target"] != "CHTN-R122"]),
             rels(d, "R122", lambda xs: xs + [{"type": "follows", "target": "CHTN-R123"}]))),
 (17, "omission", "R161 (exactly 12) loses about R159", "ABOUT", lambda d: rels(d, "R161", lambda xs: [x for x in xs if x["target"] != "CHTN-R159"])),
 (18, "conflict", "R240 loses conflicts-with R108", "CONFLICT", lambda d: rels(d, "R240", lambda xs: [x for x in xs if x["type"] != "conflicts-with"])),
 (19, "identity", "R106 (classification) refines R125 (Doppler surveillance)", "IDENTITY",
  lambda d: rels(d, "R106", lambda xs: [{"type": "refines", "target": "CHTN-R125"}])),
 (20, "dependency", "R168 depends-on R066 (category applies under one 402 reading only)", "DEP",
  lambda d: rels(d, "R168", lambda xs: xs + [{"type": "depends-on", "target": "CHTN-R066"}])),
 (21, "dependency", "R155 (magnesium) loses depends-on R009 (superimposed preeclampsia)", "DEP",
  lambda d: rels(d, "R155", lambda xs: [x for x in xs if x["target"] != "CHTN-R009"])),
 (22, "group", "R079 loses its row's shared condition", "GROUP", f_shared),
 (23, "temporal", "R141 delivery window starts at 37 0/7", "TEMPORAL",
  lambda d: rec(d, "R141")["actionTiming"].update(text="37 0/7 to 39 6/7 weeks")),
 (24, "temporal", "R066 '≥15 minutes' becomes '≥10 minutes'", "NUMERIC", lambda d: cond(d, "R066", "minutes", text="for ≥10 minutes")),
 (25, "count", "report conditional-follow-up = 12 records (the follows edge count)", "COUNT", lambda d: {"conditional-follow-up": 12}),
 (26, "modality", "R223 'should trigger' recorded as required", "ANCHOR", lambda d: rec(d, "R223").update(modality="required")),
]
CONTROLS = [("truth: T7 slash", FAULTS[0][4], "TRUTH"), ("numeric: R005", FAULTS[2][4], "NUMERIC"),
            ("existence: R142", FAULTS[9][4], "EXIST")]


def main():
    d = json.load(open(RECORDS, encoding="utf-8"))
    bad = 0
    st, codes = checker(d); probs = verify(d)
    print(f"positive control (records under test): checker {st} {codes}; semantic problems {len(probs)}")
    for p in probs:
        print("   ", p)
    bad += st != "pass" or bool(probs)
    n_cases = len(CASES) + len(CLASSIFY)
    print(f"truth cases {n_cases}; numeric rows {sum(len(r) for *_, r in NUMERIC)}; timing {len(TIMING)}; anchors {len(A)}")
    for label, mut, cat in CONTROLS:
        m = copy.deepcopy(d); mut(m); cats = {c for c, _ in verify(m)}
        print(f"negative control {label}: semantic {sorted(cats)} -> {'caught' if cat in cats else 'MISSED'}")
        bad += cat not in cats
    if "--faults" in sys.argv:
        print("fault | intended | checker | semantic categories | detected")
        for n, area, what, cat, mut in FAULTS:
            m = copy.deepcopy(d); claims = mut(m)
            claims = claims if isinstance(claims, dict) else None
            st2, codes2 = checker(m); cats = sorted({c for c, _ in verify(m, claims)})
            ok = cat in cats
            print(f"{n:2} {area} {what} | {cat} | {st2} {codes2} | {cats} | {'yes' if ok else 'NO'}")
            bad += not ok
        st, codes = checker(d); probs = verify(d)
        print(f"positive control after faults: checker {st} {codes}; semantic problems {len(probs)}")
        bad += st != "pass" or bool(probs)
    print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
    sys.exit(1 if bad else 0)


main()
```

## 21. Limitations, unresolved interpretations and the hardest judgments

**Judgments for the reviewer to challenge:**
1. **Mild/severe overlap as `conflicts-with` (R005 → R004).** The literal "OR" definitions overlap. Recording a conflict, rather than reading "MILD (NON-SEVERE)" as "and not severe", follows the words. The source does not say which governs.
2. **CDS #4 against the body (R240 → R108, R241 → R122).** Both are recorded as conflicts. R240 also refines R108 (the same test). A reviewer might prefer to report rather than record, or to read the CDS trigger "32 weeks (or earlier based on control status)" as a different scope.
3. **Per-test table splitting** (lab table, 27 records) **and conjoined comma qualifiers** in scenario cells (§13.1 item 7).
4. **Slash targets as non-structural `reference`** (7 records). A method observation; the alternative would be a new ambiguity kind.
5. **"suggests" and "concerning for" as suspicion producers only.** R221 (creatinine >1.1 suggests renal dysfunction or preeclampsia) is not a producer for preeclampsia consumers. R230 is a producer only for "When secondary hypertension is suspected".
6. **R003 as a producer only for postpartum and long-term consumers.** "Hypertensive disorders" (420, 421, 474, CDS #5) has no producer.
7. **Alert firing not recorded; ACTION items recorded.** The 518 coding note is recorded (R220).
8. **Existence readings.** `absent` for the 345 Rationale cell and the 421/423 Purpose cells; `unconditional` for the 201/207 switches and 213. In particular, whether a "Purpose" column can instruct.
9. **309 "Earlier (individualized, possibly 28-30 weeks)"** is recorded as timing, not as a judgment condition.
10. **The acute options left ungrouped** (§10 F4).
11. **Cue choices outside §4** (§10 F1), especially "Differentiation" for the profiles and "Requirement" for the postpartum table.

**Unresolved interpretations (kept open, not chosen):**
- the either/both reading of every slash threshold and target;
- "biweekly";
- "≥32-34 weeks";
- "pregnancy-compatible agent";
- "AST/ALT" in actions;
- the counting unit for the moderate risk factors (R030);
- "to twice" vs ">2×" ULN (R010);
- "typically" on four records.

**Checks not run:**
- No Node package suite: documentation-only (Composition EXECUTE §5).
- No clinical validation of content: out of scope.
- The K1a compatibility scripts are historical and were not used as current checks.

## 22. Repair 1 (2026-12-19)

Assignment: [independent review](../../reviews/K1b/K1b.5.md) of `6018c78`, verdict changes-requested, F1–F4. Repair claim `d98c40d` at base `3991c3e`. This section is appended; §§1–21 are the original submission and stay as submitted, except for the status lines in the header. §13 is unchanged byte for byte. Where §22 supersedes an earlier claim, §22.6 lists it.

Sections 22.1–22.5 are the **source-derived repair expectations**. They were committed before any record changed, and the records were then repaired to them. Later subsections report the changes, the verification and the faults.

### 22.1 Reproduction against the submitted records (`6018c78`)

These were run on temporary copies with the accepted oracle (`artifacts/K1a/logic_oracle.py`), the locked checker and the original §20 verifier, extracted byte-identical from `6018c78`. Output:

```
F1 (oracle, population satisfied)
  R146 logic 'c1 and not c2' / R147 logic '(c1 and not c2) and c3'; presenting later=False: fixed=True at-diagnosis=False
  R146 logic 'c1 and not c2' / R147 logic '(c1 and not c2) and c3'; presenting later=True: fixed=True at-diagnosis=True
  R148 logic 'c1 and not c2' / R149 logic '(c1 and not c2) and c3'; presenting later=False: fixed=True at-diagnosis=False
  R148 logic 'c1 and not c2' / R149 logic '(c1 and not c2) and c3'; presenting later=True: fixed=True at-diagnosis=True
  R150 logic 'c1 and c2 and c3' / R151 logic '(c1 and c2 and c3) and c4'; presenting later=False: fixed=True at-diagnosis=False
  R150 logic 'c1 and c2 and c3' / R151 logic '(c1 and c2 and c3) and c4'; presenting later=True: fixed=True at-diagnosis=True
F2 CDS #3: discontinue the ACE inhibitor or ARB immediately (medication discontinuation alert). | timing IMMEDIATE | refines ['R056', 'R060']
F3 [('conflicts-with', 'R122')] R241 modality permitted judgment ['clinician consideration'] | R122 modality instructed every 3-4 weeks beginning at 28-32 weeks
F4 [('refines', 'R034', 'the target of the same treatment')]
unchanged: checker exit 0 RESULT: pass (0 problems); original verifier exit 0; problems []
A R236 'immediately' -> 'at the next visit' (statement + actionTiming): checker exit 0 RESULT: pass (0 problems); original verifier exit 0; problems []
B R112 statement drops 'individualized': checker exit 0 RESULT: pass (0 problems); original verifier exit 0; problems []
F4 corrected (R035 refines R034 removed): checker exit 0 RESULT: pass (0 problems); original verifier exit 1; problems ["('IDENTITY', 'missing refines goal -> thr')", '(\'COUNT\', "relations {\'about\': 17, \'alternative-to\': 15, \'conflicts-with\': 3, \'depends-on\': 320, \'follows\': 12, \'refines\': 110}")']
F3 corrected (R241 conflicts-with R122 removed): checker exit 1 RESULT: fail (2 problems); original verifier exit 1; problems ['(\'CONFLICT\', "missing (\'conflicts-with\', \'cds4_us\', \'gus322\')")', '(\'COUNT\', "relations {\'about\': 17, \'alternative-to\': 15, \'conflicts-with\': 2, \'depends-on\': 320, \'follows\': 12, \'refines\': 111}")']
```

| | F1 | F2 | F3 | F4 |
|---|---|---|---|---|
| Source | 348–350 "37 0/7 weeks (or at diagnosis if presenting later)", "34 0/7 weeks (or …)" | 594 "ACTION: IMMEDIATE medication discontinuation alert; switch to labetalol or nifedipine; counsel patient on fetal risks"; compare 201, 207 | 599 "consider biweekly growth ultrasounds (CPT 76816)"; 322 "Growth ultrasounds every 3-4 weeks beginning at 28-32 weeks" | 142 "TREATMENT INITIATION THRESHOLD: ≥140/90 mmHg"; 143 "TREATMENT GOAL: <140/90 mmHg" |
| Records | R146/R147 (G22), R148/R149 (G23), R150/R151 (G24) | R236 → refines R056, R060 | R241 conflicts-with R122 | R035 refines R034 |
| Provisions | §2, §5.1 rule 1 (branch conditions; "otherwise" as negation, `interpretation` when identified by position), §6.1 (role and polarity), §6.4, L5 | §2 (one action; program-level statements not records), §4, §8.1 (refines = same action), §10 F6 of this artifact, L3 | §4 (consider = permitted with judgment), §7.14 (literal incompatibility; exclude what a single course satisfies) | §8.1–8.2 (refines = same action) |
| Submitted | the fixed-time record has only the population guard (`c1 and not c2`; `c1 and c2 and c3`), and its statement drops the branch | the statement directs "discontinue … immediately", with refines to the two body discontinuations | definitive `conflicts-with`; `conflicting-recommendations` on both endpoints | refines, note "the target of the same treatment" |
| Expected | the population holds and the patient presents later: only the at-diagnosis branch applies | the alert is not a discontinuation, and no body action is supplied to it | no definitive conflict: considering and declining keeps 3–4 weeks, which satisfies both | no refines: a goal is not an initiation decision |
| Actual | (true, true) on all three pairs (above) | as submitted | as submitted | as submitted |
| Why the checker accepted it | the logic is well formed, and a missing branch condition is a meaning question | statements and relations are not compared with action identity | conflicts need only both endpoints' patterns | refines endpoints need only source order |
| Why §20 missed or enforced it | no truth case on 348–350; TIMING checked only `37 0/7 weeks` | anchors match words, not action identity; no relation check on R236 | §20 **enforced** the edge (CONFLICTS inventory) | §20 **enforced** the edge (REFINES_REQUIRED) |

Counterexamples from the review, reproduced (output above):
- **A.** Changing R236's "immediately" to "at the next visit", in both the statement and `actionTiming`, passes the checker (exit 0) and the original §20 (exit 0, no problem).
- **B.** Removing "individualized, " from R112's statement passes both.

Removing only the F4 edge fails §20 with "missing refines goal -> thr". Removing only the F3 edge fails §20 with "missing ('conflicts-with', 'cds4_us', 'gus322')", and fails the checker because the endpoint patterns are stale. So for F3 and F4 the original verifier enforced the defect.

### 22.2 Repair expectations

**RE1 (F1), lines 348–350.** Each fixed-time record (R146, R148, R150) gains one condition:

| Field | Value |
|---|---|
| text | "presenting later than 37 0/7 weeks" (R146, R148) / "presenting later than 34 0/7 weeks" (R150) |
| role | `exclusion`, negated in logic |
| scope / temporal | `point-of-care`, `temporal: true` |
| provenance | `interpretation` |
| citation | 348/349/350 "if presenting later" |

Logic becomes `(c1 and not c2) and not c3` (R146, R148) and `(c1 and c2 and c3) and not c4` (R150).

- **Why `not`.** The parenthesis makes the stated timing the default and "if presenting later" the case that replaces it. This is §5.1 rule 1's branch structure: the other branch takes the negation, with `interpretation` provenance because the negated item is identified by position, not written as "unless". The §6.1 table maps "do A unless X" to an exclusion with `not X`.
- **Why "later than" the row's timing.** The anchor is the row's own timing, interpreted as before (§6.4). It is now stated in the condition text of both members, so the boundary is checkable. "Later" is strict: presenting exactly at the stated timing selects the stated timing.
- **The branch records.** R147, R149 and R151 keep role `indication` and positive polarity, with the same condition text.
- **Statements.** The fixed-time statements name the qualification: "…, when not presenting later than 37 0/7 weeks: 37 0/7 weeks ('37 0/7 weeks (or at diagnosis if presenting later)')." The branch statements keep "at diagnosis if presenting later" and name the bound.
- **Unchanged.** Groups G22–G24 and their shared conditions (the population), and the refines edges R147→R146, R149→R148 and R151→R150: same delivery, changed condition and timing. No relation stands in for the condition.

Expected matrix, the same for each pair:

| Population | Presentation | Fixed-time | At-diagnosis |
|---|---|---|---|
| holds | before the stated timing (36 6/7; 33 6/7) | applies | — |
| holds | exactly at it (37 0/7; 34 0/7) | applies | — |
| holds | after it (37 1/7; 34 1/7) | — | applies |
| does not hold (each population condition toggled) | any | — | — |
| holds | unknown | undetermined | undetermined |

The oracle is two-valued. The unknown row is checked by enumerating both completions of the unknown condition: each record must be true in one completion and false in the other, so neither record settles the question. The structure is checked separately: the condition is the positive finding, with no "unknown" or "not presenting later" wording as a positive condition. No three-valued evaluation is claimed.

**Same-class audit (conditional timing alternatives, overrides, exceptions, fallbacks).** Only 348–350 put an override ("or … if …") inside one instruction. The other candidates:

| Line | Text | Why it is not this defect |
|---|---|---|
| 277 | "At least twice weekly; daily if inpatient" (R095/R100) | additive: daily satisfies "at least twice weekly" |
| 311 | "Daily NST; consider continuous monitoring if inpatient" (R117/R118) | additive permission |
| 331 | "Weekly Doppler initially; may extend to every 2-4 weeks if stable" (R125/R126) | the extension is a permission ("may"); "initially" is kept in R125 |
| 323 | "If fetal growth restriction diagnosed: Increase frequency to every 2-4 weeks" (R123) vs 322 (R122) | a separate bullet, so §5.1 rule 6 forbids carrying `not FGR` into R122; every 3 weeks satisfies both texts; linked by `follows` and reported as F-FGR (§10) |
| 334 | "if ≥32-34 weeks; if previable or early preterm, individualize with MFM" (R137/R138) | both branches carry their own explicit condition; the gap between them is omission R139 |
| 598 | "reaches 32 weeks gestation (or earlier based on control status)" | one trigger condition kept verbatim, not two actions |
| 45, 283 | "unless antihypertensive therapy initiated before this time", "if not present at baseline" | already an earlier-action condition (R010) and a negated exclusion (R105) |
| 164, 192 | "acceptable only for acute severe hypertension", "may continue if already established" | already a prerequisite (R044) and an indication (R054) |

No further record changes.

**RE2 (F2), line 594.**
- **Exclusion.** R236 is excluded and its id retired; the schema allows gaps and never reuses retired ids. "IMMEDIATE medication discontinuation alert" is the alert itself: what CDS Alert #3 shows when its trigger holds. This artifact already leaves alert firing unrecorded (§10 F6: "That a CDS alert fires is not recorded; only its ACTION items are"). PROTOCOL §2 likewise leaves program-level implementation statements unrecorded. The item names neither a care action nor who performs it. Recording it as "discontinue" supplied the body actions at 201/207, which 594 does not state.
- **What stays.** Line 594 stays analyzed. Its two care actions stay recorded: R237/R238 ("switch to labetalol or nifedipine", alternatives) and R239 ("counsel patient on fetal risks"). All three keep their trigger ("Pregnant patient prescribed ACE inhibitor or ARB") and get no new relation.
- **Body records.** R056 and R060 ("DISCONTINUE IMMEDIATELY upon pregnancy confirmation") are unchanged, with `actionTiming` "IMMEDIATELY".
- **Relations and group.** The refines R236→R056 and R236→R060 go with R236. G38 keeps 3 members.
- **Rejected alternative.** A record "issue an IMMEDIATE medication discontinuation alert" was considered. It would record alert firing for one alert only, contrary to F6. It is listed for challenge in §22.12.

**Same-class audit (alerts, orders, scheduling, referrals, education, counselling, discussion, recommendations, monitoring, consideration).** Every record whose excerpt carries such a verb was compared with its statement: 46 records (R002 … R244). Three apparent mismatches are citation spans that cover a neighbour's words:
- R029 "higher-order";
- R070, whose span includes R071's sublingual sentence;
- R076, whose span includes R077's education sentence.

Each statement keeps its own verb: "order" (R231, R240), "schedule" (R242), "provide … instructions" (R243), "prescribe … if needed" (R244), "educate" (R077, R232), "counsel" (R239), "discuss" (R217), "document" (R218), "communicated" (R219), "monitor" (R229) and "consider" (R024, R026, R118, R129, R131, R132, R216, R241; all `permitted` with a judgment condition). Only R236 converted one action into another. No record converts an order into administered treatment, a recommendation into completed care, education into an intervention, scheduling into an attended visit, or consideration into an unconditional action.

**RE3 (F3) and the conflict audit.** For each candidate pair, the seven questions are:
1. Are the actions or classes comparable?
2. Can the populations or conditions overlap?
3. Can the timing overlap?
4. Do both apply in the same reading?
5. What are the two modalities?
6. Can one course satisfy both?
7. Does the source resolve which governs?

| Pair | 1 | 2 | 3 | 4 | 5 | 6 | 7 | Decision |
|---|---|---|---|---|---|---|---|---|
| R005 ↔ R004 | yes: "MILD (NON-SEVERE)" vs "SEVERE", explicitly opposed classes | yes: SBP 150 and DBP 112 satisfies "SBP 140-159" and "DBP ≥110" | n/a (classification) | yes: both literal, no ambiguity | definitional / definitional | no: one reading cannot be both non-severe and severe | no | **keep** |
| R240 ↔ R108 | yes: NST frequency | yes: chronic HTN, well-controlled, no medications, no NST orders placed | yes: R108 starts 32–34 weeks; R240 at 32 weeks | yes: R240 has one reading; at 32 weeks its trigger holds under any reading of "(or earlier …)" | instructed / instructed | no: on row 307's NST branch, NST cannot be both weekly and twice weekly | no | **keep**, on R108 only |
| R241 ↔ R122 | yes: growth-ultrasound interval | yes | yes: 32 weeks and beyond | yes, in both "biweekly" readings | permitted with judgment ("consider") / instructed | **yes**: consider, decline, keep every 3–4 weeks | — | **remove** |
| R165 ↔ R074 (F-NORM) | yes | yes | yes | only if "<140/90" counts as "normalizing" | instructed / prohibited | yes under the other reading | no | reported (reading-dependent) |
| R137 (F-REDV) | — | single clause | — | — | — | — | — | not a pair |
| R154 ↔ R138 (F-REDV2) | yes | yes | yes | yes | instructed / instructed | yes: MFM individualization can conclude in delivery | — | reported |
| R123 ↔ R122 (F-FGR) | yes | yes | yes | yes | instructed / instructed | yes: every 3 weeks | — | reported |
| R183 ↔ R003 (F-RECLASS) | no: evaluation vs classification bound | — | — | — | — | — | — | reported |
| R201 ↔ R055 (F-ACE) | yes | no: postpartum vs 2nd/3rd trimester | no | — | permitted / prohibited | yes | — | reported |
| R034 (F-BP) | — | single record | — | — | — | — | — | not a pair |
| R240 ↔ R110, R112 (308, 309) | yes | yes | yes | yes | instructed / instructed | yes: "once to twice weekly" / "twice weekly" include twice weekly | — | none |
| R241 ↔ R123 | yes | yes (FGR) | yes | yes | permitted / instructed | yes: every two weeks is within 2–4 weeks; declining is allowed | — | none |
| R184 ↔ R034 | yes: initiation threshold | R034 states no period; R184 is postpartum | yes | yes | instructed / recommended | yes: R184 does not prohibit treating below 150/100 | — | reported (new, §22.12) |

R240 ↔ R108 detail:
- The conflict is with the NST alternative R108 only. The BPP alternative R109 prescribes weekly BPP, not weekly NST, and carries no conflict.
- A course that takes row 307's BPP branch avoids R108. The conflict is about the two records, not the row as a whole; this is listed for challenge in §22.12.
- No definitive conflict is added.

Changes for R241 ↔ R122:
- Remove the edge and `conflicting-recommendations` from both endpoints.
- Keep both "biweekly" readings.
- Reword R241's ambiguity to say that both readings differ from "every 3-4 weeks" and that "consider" leaves the choice open, so no conflict is recorded (§7.14).

Definitive conflicts drop from 3 to 2. `conflicting-recommendations` drops from 6 to 4 records.

**RE4 (F4) and the full refines audit (111 edges).**
- Remove R035→R034. R034 says when to start; R035 says what to reach.
- Keep goal→goal: R185→R035 (postpartum/long-term goal) and R235→R035 (CDS #2 goal).
- Keep initiation→initiation: R184→R034 (postpartum threshold) and R233/R234→R034 (CDS #2 "initiate or titrate" at the same threshold, with the agent named).

The table in §22.3 classes every submitted edge by the action and object both endpoints share. Eleven edges are removed:
- F4.
- R186, R187, R189, R192, R193, R194, R195 and R196 to R040, R036, R064, R055 (×3), R059 and R046. Each breastfeeding-table cell rates lactation compatibility (safe/caution/avoid) for a breastfeeding patient. Its target is a pregnancy dosing regimen or a fetal contraindication. Only the agent's name links them.
- R236→R056 and R236→R060 (RE2).

Retained edges in the classes the assignment names, with the reason:
- **Titration vs regimen (TITR).** R036/R040/R046/R048 state the agent's start and maximum dose. The titration lines (R037, R041, R047, R049) state the step between them, for the same regimen.
- **Formulation vs administration (FORM).** R039 and R050 state the IV product *for acute use*. R068 and R069 give the regimen of that same use. R044 and R045 are the IR formulation's restricted use, and R070 its acute regimen.
- **Admission vs considered admission (ADM).** R134 (REDV "Hospitalization required") refines R131 (AEDV "strongly consider admission"): the same action with a different finding and modality.
- **Ordering and scheduling (NSTCDS, VISIT, ASP R231).** These are kept as the plan-level means of providing the target care. This is not an alert: an order or a schedule directs that the care happen. R240's conflict with R108 relies on the same comparability. Listed for challenge.
- **R201→R055 (ACEPP).** Kept because line 443 itself sets postpartum use against the pregnancy contraindication ("safe postpartum but were contraindicated during pregnancy").
- **R200→R192 (ENAL).** The same choice of enalapril as the ACE inhibitor.
- **Laboratory rows (LAB).** Kept as the same test. "CBC with platelets" and "CBC with differential" are both a complete blood count.

Restatement review:
- No later occurrence is fully covered.
- R237/R238 vs R057/R058: different trigger.
- R235 vs R035: different modality, instructed vs recommended.
- R168/R169 vs R068/R069: labor condition added.
- R100–R104 vs R095–R099: different frequency.
- R242 vs R175: different modality.

Zero `restates` stands. Refines: 111 → 100.

### 22.3 Refines audit (all 111 submitted edges)

Classes are assigned by hand from the source lines. Each class gives the action and object both endpoints share, and what the later record changes. "remove" marks the 11 edges that share no action.

| # | Edge (from → to, first lines) | Class | Shared action and object | What changes | Decision |
|---|---|---|---|---|---|
| 1 | R002 (14) → R001 (7) | DEF | the same classification (chronic hypertension / superimposed preeclampsia) | adds or restates criteria, a route or one criterion | retain |
| 2 | R003 (14) → R002 (14) | DEF | the same classification (chronic hypertension / superimposed preeclampsia) | adds or restates criteria, a route or one criterion | retain |
| 3 | R006 (23) → R001 (7) | DEF | the same classification (chronic hypertension / superimposed preeclampsia) | adds or restates criteria, a route or one criterion | retain |
| 4 | R030 (111) → R029 (103) | ASP | aspirin prophylaxis for preeclampsia (prescribe/order aspirin) | risk-factor combination, dose, timing or trigger | retain |
| 5 | R031 (122) → R029 (103) | ASP | aspirin prophylaxis for preeclampsia (prescribe/order aspirin) | risk-factor combination, dose, timing or trigger | retain |
| 6 | R033 (134) → R029 (103) | ASP | aspirin prophylaxis for preeclampsia (prescribe/order aspirin) | risk-factor combination, dose, timing or trigger | retain |
| 7 | R035 (143) → R034 (142) | X-F4 | none: initiation threshold vs treatment goal | different decisions (when to start vs what to reach) | **remove** |
| 8 | R037 (151) → R036 (149) | TITR | the dosing regimen of the same oral agent (target gives start and maximum dose) | the dose-increase step within that regimen | retain |
| 9 | R041 (161) → R040 (159) | TITR | the dosing regimen of the same oral agent (target gives start and maximum dose) | the dose-increase step within that regimen | retain |
| 10 | R045 (167) → R044 (164) | FORM | use of the same product for the same restricted acute use | product detail, dose regimen, modality | retain |
| 11 | R047 (173) → R046 (171) | TITR | the dosing regimen of the same oral agent (target gives start and maximum dose) | the dose-increase step within that regimen | retain |
| 12 | R049 (181) → R048 (179) | TITR | the dosing regimen of the same oral agent (target gives start and maximum dose) | the dose-increase step within that regimen | retain |
| 13 | R054 (192) → R052 (190) | THZ | continuation of an established thiazide | any established thiazide instead of one taken before pregnancy | retain |
| 14 | R068 (222) → R039 (157) | FORM | use of the same product for the same restricted acute use | product detail, dose regimen, modality | retain |
| 15 | R069 (228) → R050 (186) | FORM | use of the same product for the same restricted acute use | product detail, dose regimen, modality | retain |
| 16 | R070 (234) → R044 (164) | FORM | use of the same product for the same restricted acute use | product detail, dose regimen, modality | retain |
| 17 | R071 (235) → R070 (234) | DOSE | the same oral nifedipine IR dose | route (sublingual) or repeat | retain |
| 18 | R072 (236) → R070 (234) | DOSE | the same oral nifedipine IR dose | route (sublingual) or repeat | retain |
| 19 | R078 (273) → R017 (73) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 20 | R079 (273) → R012 (64) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 21 | R080 (273) → R015 (69) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 22 | R080 (273) → R016 (70) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 23 | R081 (273) → R019 (77) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 24 | R083 (274) → R017 (73) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 25 | R084 (274) → R012 (64) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 26 | R085 (274) → R015 (69) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 27 | R085 (274) → R016 (70) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 28 | R086 (274) → R019 (77) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 29 | R087 (275) → R017 (73) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 30 | R088 (275) → R012 (64) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 31 | R089 (275) → R015 (69) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 32 | R089 (275) → R016 (70) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 33 | R090 (275) → R019 (77) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 34 | R091 (276) → R017 (73) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 35 | R092 (276) → R012 (64) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 36 | R093 (276) → R015 (69) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 37 | R093 (276) → R016 (70) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 38 | R094 (276) → R019 (77) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 39 | R095 (277) → R017 (73) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 40 | R096 (277) → R012 (64) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 41 | R097 (277) → R015 (69) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 42 | R097 (277) → R016 (70) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 43 | R099 (277) → R019 (77) | LAB | the same laboratory test | baseline -> surveillance row: population and frequency | retain |
| 44 | R100 (277) → R095 (277) | LABIN | the same laboratory test in the same row | frequency when inpatient (daily) | retain |
| 45 | R101 (277) → R096 (277) | LABIN | the same laboratory test in the same row | frequency when inpatient (daily) | retain |
| 46 | R102 (277) → R097 (277) | LABIN | the same laboratory test in the same row | frequency when inpatient (daily) | retain |
| 47 | R103 (277) → R098 (277) | LABIN | the same laboratory test in the same row | frequency when inpatient (daily) | retain |
| 48 | R104 (277) → R099 (277) | LABIN | the same laboratory test in the same row | frequency when inpatient (daily) | retain |
| 49 | R105 (281) → R009 (38) | DEF | the same classification (chronic hypertension / superimposed preeclampsia) | adds or restates criteria, a route or one criterion | retain |
| 50 | R106 (299) → R105 (281) | DEF | the same classification (chronic hypertension / superimposed preeclampsia) | adds or restates criteria, a route or one criterion | retain |
| 51 | R107 (299) → R106 (299) | DEF | the same classification (chronic hypertension / superimposed preeclampsia) | adds or restates criteria, a route or one criterion | retain |
| 52 | R110 (308) → R108 (307) | NSTROW | the same antenatal test (NST, or BPP) | row population, start and frequency | retain |
| 53 | R111 (308) → R109 (307) | NSTROW | the same antenatal test (NST, or BPP) | row population, start and frequency | retain |
| 54 | R112 (309) → R108 (307) | NSTROW | the same antenatal test (NST, or BPP) | row population, start and frequency | retain |
| 55 | R113 (309) → R109 (307) | NSTROW | the same antenatal test (NST, or BPP) | row population, start and frequency | retain |
| 56 | R115 (310) → R108 (307) | NSTROW | the same antenatal test (NST, or BPP) | row population, start and frequency | retain |
| 57 | R116 (310) → R109 (307) | NSTROW | the same antenatal test (NST, or BPP) | row population, start and frequency | retain |
| 58 | R117 (311) → R108 (307) | NSTROW | the same antenatal test (NST, or BPP) | row population, start and frequency | retain |
| 59 | R122 (322) → R120 (318) | GUS | serial growth ultrasounds | interval, start, FGR condition or consideration | retain |
| 60 | R123 (323) → R120 (318) | GUS | serial growth ultrasounds | interval, start, FGR condition or consideration | retain |
| 61 | R125 (331) → R124 (327) | DOP | UA Doppler surveillance in FGR | finding and interval | retain |
| 62 | R126 (331) → R125 (331) | DOP | UA Doppler surveillance in FGR | finding and interval | retain |
| 63 | R128 (332) → R124 (327) | DOP | UA Doppler surveillance in FGR | finding and interval | retain |
| 64 | R129 (332) → R127 (331) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 65 | R130 (333) → R124 (327) | DOP | UA Doppler surveillance in FGR | finding and interval | retain |
| 66 | R133 (333) → R127 (331) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 67 | R134 (334) → R131 (333) | ADM | admission / hospitalization | finding (REDV vs AEDV) and modality (required vs considered) | retain |
| 68 | R136 (334) → R118 (311) | CFM | continuous fetal monitoring | population/finding and modality | retain |
| 69 | R137 (334) → R127 (331) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 70 | R141 (345) → R127 (331) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 71 | R143 (346) → R141 (345) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 72 | R144 (347) → R141 (345) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 73 | R146 (348) → R141 (345) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 74 | R147 (348) → R146 (348) | DELBR | delivery for the same row population | the 'if presenting later' branch: condition and timing | retain |
| 75 | R148 (349) → R141 (345) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 76 | R149 (349) → R148 (349) | DELBR | delivery for the same row population | the 'if presenting later' branch: condition and timing | retain |
| 77 | R150 (350) → R141 (345) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 78 | R151 (350) → R150 (350) | DELBR | delivery for the same row population | the 'if presenting later' branch: condition and timing | retain |
| 79 | R152 (351) → R141 (345) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 80 | R153 (355) → R127 (331) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 81 | R154 (366) → R127 (331) | DEL | delivery (timing of delivery) | population/finding and timing | retain |
| 82 | R156 (383) → R155 (378) | MG | the magnesium sulfate maintenance infusion | a lower maintenance rate when serum creatinine >1.1 mg/dL | retain |
| 83 | R166 (400) → R165 (400) | LABOR | the same intrapartum antihypertensive action | labor condition, route or modality | retain |
| 84 | R168 (403) → R068 (222) | LABOR | the same intrapartum antihypertensive action | labor condition, route or modality | retain |
| 85 | R169 (403) → R069 (228) | LABOR | the same intrapartum antihypertensive action | labor condition, route or modality | retain |
| 86 | R180 (423) → R174 (420) | BP | blood pressure assessment | timing (6 weeks, annual) | retain |
| 87 | R184 (429) → R034 (142) | THR | initiation of antihypertensive treatment at a BP threshold | postpartum threshold, or agent named and 'or titrate' added | retain |
| 88 | R185 (430) → R035 (143) | GOAL | the antihypertensive treatment goal | postpartum/long-term target, or the alert's trigger | retain |
| 89 | R186 (436) → R040 (159) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 90 | R187 (437) → R036 (149) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 91 | R189 (437) → R064 (212) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 92 | R192 (438) → R055 (198) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 93 | R193 (438) → R055 (198) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 94 | R194 (438) → R055 (198) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 95 | R195 (439) → R059 (204) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 96 | R196 (440) → R046 (171) | X-BF | none: lactation-compatibility rating vs pregnancy dosing regimen or fetal contraindication | agent name is the only link | **remove** |
| 97 | R200 (443) → R192 (438) | ENAL | choice of enalapril as the ACE inhibitor | postpartum need instead of breastfeeding | retain |
| 98 | R201 (443) → R055 (198) | ACEPP | use of ACE inhibitors (line 443 itself contrasts postpartum with pregnancy) | period (postpartum) and modality | retain |
| 99 | R208 (468) → R174 (420) | BP | blood pressure assessment | timing (6 weeks, annual) | retain |
| 100 | R229 (545) → R014 (66) | K | serum potassium measurement | baseline -> monitoring on antihypertensives | retain |
| 101 | R231 (584) → R029 (103) | ASP | aspirin prophylaxis for preeclampsia (prescribe/order aspirin) | risk-factor combination, dose, timing or trigger | retain |
| 102 | R233 (589) → R034 (142) | THR | initiation of antihypertensive treatment at a BP threshold | postpartum threshold, or agent named and 'or titrate' added | retain |
| 103 | R234 (589) → R034 (142) | THR | initiation of antihypertensive treatment at a BP threshold | postpartum threshold, or agent named and 'or titrate' added | retain |
| 104 | R235 (589) → R035 (143) | GOAL | the antihypertensive treatment goal | postpartum/long-term target, or the alert's trigger | retain |
| 105 | R236 (594) → R056 (201) | X-ALERT | none: R236 is excluded (alert firing, F6); an alert is not the discontinuation | - | **remove** |
| 106 | R236 (594) → R060 (207) | X-ALERT | none: R236 is excluded (alert firing, F6); an alert is not the discontinuation | - | **remove** |
| 107 | R237 (594) → R057 (201) | SWITCH | switching from an ACE inhibitor to the same named agent | trigger (prescribed ACE-I/ARB) instead of pregnancy confirmation | retain |
| 108 | R238 (594) → R058 (201) | SWITCH | switching from an ACE inhibitor to the same named agent | trigger (prescribed ACE-I/ARB) instead of pregnancy confirmation | retain |
| 109 | R240 (599) → R108 (307) | NSTCDS | non-stress testing (ordering it is the plan-level means of providing it) | trigger and frequency | retain |
| 110 | R241 (599) → R120 (318) | GUS | serial growth ultrasounds | interval, start, FGR condition or consideration | retain |
| 111 | R242 (604) → R175 (421) | VISIT | the postpartum visit within 7-10 days (scheduling it is the plan-level means of providing it) | trigger; verb 'schedule' | retain |

### 22.4 Predicted counts after repair

| Measure | Submitted | Predicted |
|---|---|---|
| Records / distinct | 244 / 244 | 243 / 243 (R236 retired) |
| Conditions | 507 | 508 (+3 F1, −2 with R236) |
| Condition provenance explicit / interpretation | 478 / 29 | 476 / 32 |
| Record provenance explicit / interpretation / unstated-clinical | 220 / 16 / 8 | 219 / 16 / 8 |
| Groups | 40 | 40 (G38 3 members) |
| Ambiguities (structural) | 55 (34) | 55 (34) |
| Omissions | 8 | 8 |
| depends-on / refines / alternative-to / follows / about / conflicts-with / restates | 320 / 111 / 15 / 12 / 17 / 3 / 0 | 320 / 100 / 15 / 12 / 17 / 2 / 0 |
| Patterns changed | | `conflicting-recommendations` 6→4; `exclusions-contraindications` 31→32 (R150 gains an exclusion); `conjunctions-alternatives` 106→105, `temporal-conditions` 134→133, `completion-of-earlier-actions` 20→19 (R236) |
| Reading-dependent patterns | unchanged | unchanged |

### 22.5 Verification plan (written before the repair)

The §20 block is kept as the submission's record. A new self-contained block (§22.9, `python k1b5-verify-r1`) supersedes it. It keeps every §20 check, with inventories updated to RE1–RE4, and adds:
- **V1 BRANCH.** Each pair is located by line and `actionTiming`, not by statement. Both members are evaluated with the oracle against independent expected functions (`pop and not later`, `pop and later`), exhaustively over their concepts. The checks are:
  - no assignment where both apply;
  - no applicable assignment where neither applies;
  - out-of-population assignments;
  - boundary rows parsed from the "later than …" text (strict);
  - unknown "later" undetermined in both;
  - structural role, polarity and provenance;
  - the statements.
- **V2 ACTION.**
  - Line 594 holds exactly the switch, switch and counsel actions, with no discontinuation and no alert record.
  - The verbs of the CDS and education records are listed.
  - Every `actionTiming` text must occur in its own excerpt.
  - R056 and R060 keep "immediately".
- **V3 CONFLICT.**
  - An exact inventory, with a hand-written witness assignment for each pair, evaluated by the oracle.
  - No endpoint is `permitted` or carries a judgment condition.
  - `conflicting-recommendations` sits exactly on the endpoints.
  - The listed "consider" records stay `permitted` with a judgment condition.
- **V4 REFINES.** An exact 100-edge inventory, located by line and statement words and written from §22.3, not from the repaired records. Missing, unexpected, redirected and reversed edges, and any `restates`, are failures.
- **V5 QUALIFIER.** Source-specific statement qualifiers for 348–350, 309, 201/207, 331, 333, 334, 277, 273, 151/161/173/181, 236, 604 and the "consider" records.
- **V6 counts.** Edges per type, records per relation type, and definitive and reading-dependent patterns, all set to the predicted values in §22.4.
- **Original-records mode.** `--original 6018c78` loads the submitted records with `git show` and requires identifiable F1–F4 evidence, not a count mismatch.
- **Verifier failure controls.** A missing record, a wrong target, a failing or inconsistent checker subprocess, invalid oracle input, a removed expectation and a wrong expected result.
- **Deliberate faults.** The original 26 plus B1–B8, A1–A6, C1–C5 and R1–R6. Each runs on a deep copy, confirms that the mutation took effect, and records both the checker result and the semantic result.

### 22.6 Superseded claims in §§1–21

These are current only as amended here:

- **Counts.**
  - Header, §3, §11, §12 and the §20 COUNTS: 244 → 243 records and distinct requirements; 507 → 508 conditions.
  - Record provenance explicit 220 → 219; condition provenance explicit / interpretation 478 / 29 → 476 / 32.
  - Relations: refines 111 → 100, conflicts-with 3 → 2.
  - Certain patterns: completion-of-earlier-actions 20 → 19; conflicting-recommendations 6 → 4; conjunctions-alternatives 106 → 105; exclusions-contraindications 31 → 32; temporal-conditions 134 → 133.
- **R236.** It appears in §§6, 14, 17.3 and 20 and in the tracker submission entry. It is retired (RE2), and 594 now has 3 records in G38, not 4.
- **§5, §6 and §17.3 refines.** Remove R035→R034 and the breastfeeding links ("breastfeeding cells refine the same agent's earlier record"). §22.3 is the current audit.
- **§10 F5 and §17.4 conflicts.** Two are recorded: R005↔R004 and R240↔R108. R241↔R122 is a reported tension, and R184↔R034 is newly reported (§22.2 RE3).
- **§10 F6.** It now also covers line 594's first ACTION item (RE2).
- **§14.2.**
  - "Conflicts: exact inventory of 3" → 2, each with a witness.
  - "Refines: 21 named edges must exist" → an exact 100-edge inventory.
  - Group G38: 4 → 3 members.
- **§15 and §20.** The 26-fault run and its block verify the submitted records. §22.10 and §22.9 are current.
- **§21, judgment 2.** "CDS #4 against the body … Both are recorded as conflicts" → only R240↔R108 is recorded (§22.2).
- **§13.** It stays as committed. E26 predicted "discontinue ACE-I/ARB" as an ACTION item; RE2 supersedes that prediction, and the reason is given there.

### 22.7 Changes made (exact)

No renumbering. CHTN-R236 is retired and not reused (schema: "gaps allowed: retired ids are not reused"). Every other id and its content are unchanged except as listed below. The corpus file is byte-identical: SHA-256 `15382949…77e4`, 643 LF separators and 644 logical lines. Coverage (644 lines), groups and their shared conditions are unchanged; no document-level field changed.

| Record | Fields changed | Finding |
|---|---|---|
| R146, R148 | conditions (+c3 "presenting later than 37 0/7 weeks", exclusion, negated), logic, statement, notes | F1 |
| R150 | conditions (+c4 "presenting later than 34 0/7 weeks"), logic, statement, notes, patterns (+exclusions-contraindications) | F1 |
| R147, R149, R151 | condition text ("presenting later (than the row's timing)" → "presenting later than …"), statement, notes | F1 |
| R236 | removed (retired) | F2 |
| R241 | relations (−conflicts-with R122), patterns (−conflicting-recommendations), biweekly ambiguity description, notes | F3 |
| R122 | patterns (−conflicting-recommendations) | F3 (endpoint) |
| R035 | relations (−refines R034), notes | F4 |
| R186, R187, R189, R192, R193, R194, R195, R196 | relations (−refines to R040, R036, R064, R055, R055, R055, R059, R046), notes | refines audit (§22.3) |

Additional corrections outside the four findings' records:
- **R122.** It is the other endpoint of the removed conflict.
- **The eight breastfeeding records.** The full audit asked for by F4 found that the agent's name was their only link. The review's identity audit named R186 for this check.

No other record changed.

Before and after, per finding:
- **F1, R146** (likewise R148, and R150 with c4).
  - Before: `c1 gestational hypertension` (indication), `c2 severe features` (exclusion), logic `c1 and not c2`, statement "Delivery timing, gestational hypertension without severe features: 37 0/7 weeks."
  - After: adds `c3 "presenting later than 37 0/7 weeks"`: exclusion, point-of-care, temporal, interpretation, citing 348 "if presenting later". Logic `(c1 and not c2) and not c3`. Statement "Delivery timing, gestational hypertension without severe features, when not presenting later than 37 0/7 weeks: 37 0/7 weeks ('37 0/7 weeks (or at diagnosis if presenting later)')."
  - R147: logic unchanged `(c1 and not c2) and c3`. Its condition text now names the bound; its statement ends "at diagnosis if presenting later (later than 37 0/7 weeks)".
- **F2.**
  - Before: R236 "CDS #3: discontinue the ACE inhibitor or ARB immediately (medication discontinuation alert)", timing "IMMEDIATE", refines R056 and R060.
  - After: no record of the alert. 594 holds R237 "switch to labetalol", R238 "switch to nifedipine" (alternative-to R237) and R239 "counsel patient on fetal risks", all unchanged. R056 and R060 are unchanged.
- **F3.**
  - Before: R241 (permitted, judgment "consider") conflicts-with R122 (instructed); both carried `conflicting-recommendations`.
  - After: no edge, no pattern on either. Both "biweekly" readings are kept, and the ambiguity explains why no conflict is recorded.
- **F4.**
  - Before: R035 refines R034, "the target of the same treatment".
  - After: no relation from R035. R185→R035 and R235→R035 (goal→goal), and R184→R034, R233→R034 and R234→R034 (initiation), stay.

How each detecting check improved:
- **F1 → V1 BRANCH.** Exhaustive oracle comparison with independent expected functions, plus polarity, the unknown completion, boundary and structure checks, plus statement words.
- **F2 → V2 ACTION.** The 594 inventory, verbs located by excerpt, and timing provenance. Counterexample A is now detected (fault A2).
- **F3 → V3.** An exact two-edge inventory with oracle witnesses, plus the optional-consideration rule, the endpoint-pattern rule and the "consider" modality rule.
- **F4 → V4.** An exact 100-edge inventory replaces the 21-edge subset that required the defect.
- **Counterexample B → V5 QUALIFIER.** 35 rows, including both 309 records.

### 22.8 Counts before and after (checker summaries)

Repaired records (`check-records.py`):

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json: 243 records (243 not restating), 508 conditions, 40 groups, 67 records with modalitySource
  record provenance: {'explicit': 219, 'interpretation': 16, 'unstated-clinical': 8}
  condition provenance: {'explicit': 476, 'interpretation': 32}
  patterns (records, certain): {'alternative-recommendations': 26, 'completion-of-earlier-actions': 19, 'conditional-follow-up': 8, 'conflicting-recommendations': 4, 'conjunctions-alternatives': 105, 'dependent-decisions': 87, 'exclusions-contraindications': 32, 'missing-source-information': 8, 'mixed-evidence-scope': 7, 'multiple-indications': 40, 'other': 37, 'provider-judgment': 9, 'repeated-assessment': 54, 'required-prerequisites': 2, 'temporal-conditions': 133}
  reading-dependent patterns (records): {'conjunctions-alternatives': 7, 'exclusions-contraindications': 2, 'mixed-evidence-scope': 2, 'multiple-indications': 10, 'temporal-conditions': 8}
  ambiguities by kind: {'connective (structural)': 7, 'enumeration (structural)': 9, 'modality': 4, 'qualifier-scope (structural)': 9, 'reference': 17, 'reference (structural)': 9}
  records absent under some reading (all their patterns reading-dependent): 5
RESULT: pass (0 problems)
```

| Measure | Submitted (`6018c78`) | Repair 1 |
|---|---|---|
| Records / distinct | 244 / 244 | 243 / 243 |
| Conditions | 507 | 508 |
| Groups | 40 | 40 |
| Record provenance explicit / interpretation / unstated-clinical | 220 / 16 / 8 | 219 / 16 / 8 |
| Condition provenance explicit / interpretation | 478 / 29 | 476 / 32 |
| Ambiguities (structural; by kind) | 55 (34; connective 7, enumeration 9, qualifier-scope 9, reference 9 + 17, modality 4) | unchanged |
| Records absent under some reading | 5 | 5 |
| Omissions | 8 | 8 |
| depends-on / refines / alternative-to / follows / about / conflicts-with / restates | 320 / 111 / 15 / 12 / 17 / 3 / 0 | 320 / 100 / 15 / 12 / 17 / 2 / 0 |
| Records participating: alternative-to / follows (from) / depends-on (from) / conflicts-with | 26 / 8 / 87 / 6 | 26 / 8 / 87 / 4 |
| Definitive patterns changed | completion-of-earlier-actions 20, conflicting-recommendations 6, conjunctions-alternatives 106, exclusions-contraindications 31, temporal-conditions 134 | 19, 4, 105, 32, 133 (the other ten unchanged) |
| Reading-dependent patterns | conjunctions-alternatives 7, exclusions-contraindications 2, mixed-evidence-scope 2, multiple-indications 10, temporal-conditions 8 | unchanged |

The counts equal the predictions committed in §22.4. Edge counts and participating records differ by design: 15 alternative edges span 26 records; 2 conflict edges span 4 records. V6 checks that each relation-derived pattern sits on exactly the participating records.

### 22.9 Reproduction (self-contained verification code, repair 1)

From a clean checkout of the submission commit, at the repository root, with `K=docs/superpowers/records/pathway-language/composition`:

```bash
T=$(mktemp -d)
python3 -I -c 'import re,sys; s=open(sys.argv[1],encoding="utf-8").read(); sys.stdout.write(re.search(r"```python k1b5-verify-r1\n(.*?)```", s, re.S).group(1))' "$K/artifacts/K1b/K1b.5.md" > "$T/k1b5_verify_r1.py"
python3 -I "$T/k1b5_verify_r1.py" "$K" --faults --original 6018c7818b696833de055857f4201181367767c5; echo "exit $?"
python3 -O -I "$T/k1b5_verify_r1.py" "$K" --faults --original 6018c7818b696833de055857f4201181367767c5; echo "exit $?"
```

Expected: the last line is "RESULT: pass" and the exit status is 0, under both `-I` and `-O -I`. The block:
- uses only the standard library, the locked checker (run as a subprocess, whose exit status must agree with its RESULT line) and the accepted oracle;
- with `--original`, uses `git show` to read the submitted records;
- writes only to temporary directories and never modifies tracked files.

A run exits non-zero in any of these cases:
- the positive control finds a problem;
- a control is missed;
- a fault is not detected in its intended category with its evidence, or its mutation raises, crashes or has no effect;
- the submitted records are not rejected with every listed F1–F4 evidence line.

Qualifiers. V5 checks the 35 rows in `QUAL`, and V1 checks the 348–350 statements. Together they cover:
- "immediately" (201, 207);
- "individualized" and "possibly 28-30 weeks" (both 309 records);
- "if presenting later" (348–350);
- "consider" (8 records);
- "typically" (149, 331, 333, 334);
- "as clinically indicated" (273);
- "as needed" and "if needed" (151, 161, 181, 236, 604);
- "unless" (42);
- "only" (164, 167);
- "before" and "after" (122, 134);
- "maximum" (149, 347);
- intervals and gestational bounds (277, 309, 331, 333, 334, 420, 421, 604).

Every other qualifier and paraphrase is left to human review. The check is source-specific, not a blanket keyword rule, so neutral paraphrase elsewhere stays allowed.

```python k1b5-verify-r1
# K1b.5 repair 1 verification (chronic hypertension, CHTN). Self-contained: needs only the repository (and git for --original).
# usage: python3 -I k1b5_verify_r1.py K [--faults] [--records PATH] [--original SHA]
#   K = docs/superpowers/records/pathway-language/composition (relative to the repository root, run from the root)
# Exit 0 only if: the locked checker passes (exit status agreeing with its RESULT line); every semantic check holds;
# every negative control and verifier failure control fails for its intended reason; with --faults, every fault is detected
# in its intended category with its evidence, its mutation took effect, and positive controls pass before and after;
# with --original SHA, the submitted records at SHA are rejected with identifiable evidence for review findings F1-F4.
# No check uses `assert`, so `python3 -O` gives the same result.
import copy, importlib.util, json, os, re, subprocess, sys, tempfile

K = sys.argv[1]
NAME = "Chronic_Hypertension_Pregnancy_Care_Pathway.json"
REL_RECORDS = os.path.join(K, "artifacts", "K1", "records", NAME)
RECORDS = sys.argv[sys.argv.index("--records") + 1] if "--records" in sys.argv else REL_RECORDS
CHECKER = os.path.join(K, "artifacts", "K1", "check-records.py")
try:
    _spec = importlib.util.spec_from_file_location("logic_oracle", os.path.join(K, "artifacts", "K1a", "logic_oracle.py"))
    oracle = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(oracle)
except Exception as e:  # the accepted oracle is required; never continue without it
    print(f"cannot load the accepted oracle: {e}"); sys.exit(2)


class CheckerDisagreement(Exception):
    pass


# ---- Anchors, hand-written from the source: name -> (first cited line, words of the statement, modality).
A = {
 "def7": (7, "predates pregnancy", "definitional"), "def14": (14, "acog practice bulletin 203", "definitional"),
 "reclass": (14, "reclassified", "definitional"), "mild": (17, "mild (non-severe)", "definitional"),
 "severe": (18, "severe is sbp", "definitional"), "p_chtn": (23, "chronic hypertension: onset", "definitional"),
 "p_gh": (28, "gestational hypertension: onset", "definitional"), "p_pe": (33, "preeclampsia: onset", "definitional"),
 "p_si": (38, "superimposed preeclampsia: onset", "definitional"), "sevfeat": (42, "severe features (any single", "definitional"),
 "pcr77": (77, "protein:creatinine ratio", "required"), "u24": (78, "24-hour urine", "required"),
 "dip79": (79, "dipstick", "required"), "ecg": (82, "electrocardiogram", "recommended"), "sec_eval": (87, "comprehensive evaluation", "permitted"),
 "om_rf": (82, "does not state", "unspecified"), "echo": (83, "echocardiogram", "permitted"),
 "om_ls": (83, "does not state", "unspecified"), "asp_high": (103, "high-risk factors", "recommended"),
 "asp_mod": (111, "moderate-risk factors", "recommended"), "thr": (142, "initiation threshold", "recommended"),
 "goal": (143, "treatment goal", "recommended"), "nif_ir_ok": (164, "acceptable only", "permitted"),
 "ace_ci": (198, "ace inhibitors are contraindicated", "prohibited"), "ace_stop": (201, "discontinue", "instructed"),
 "ace_lab": (201, "switch to labetalol (", "instructed"), "ace_nif": (201, "switch to nifedipine (", "instructed"),
 "arb_stop": (207, "discontinue", "instructed"), "arb_sw": (207, "pregnancy-compatible", "instructed"),
 "nitro": (213, "nitroprusside", "prohibited"), "acute_def": (217, "definition", "definitional"),
 "admin": (218, "within 30-60 minutes", "required"), "lab_iv": (222, "iv labetalol", "recommended"),
 "hyd_iv": (228, "iv hydralazine", "permitted"), "nif_ir": (234, "oral nifedipine", "permitted"),
 "trans": (241, "transition to oral", "instructed"), "warn": (245, "warning signs", "required"),
 "edu247": (247, "educate all patients", "instructed"),
 "lab273_cr": (273, "serum creatinine", "instructed"), "lab274_cr": (274, "serum creatinine", "instructed"),
 "om_ctl": (309, "poorly controlled", "unspecified"), "d346": (346, "37 0/7 to 39 6/7", "recommended"), "om_lab": (273, "does not state", "unspecified"),
 "diag_si": (281, "diagnose superimposed", "instructed"), "pearl1": (299, "particularly diagnostic", "definitional"),
 "nst307": (307, "nst, start", "instructed"), "bpp307": (307, "bpp, start", "instructed"),
 "nst308": (308, "nst, start", "instructed"), "bpp308": (308, "bpp, start", "instructed"),
 "nst309": (309, "nst, start", "instructed"), "bpp309": (309, "bpp, start", "instructed"),
 "nst310": (310, "nst, start", "instructed"), "bpp310": (310, "bpp, start", "instructed"),
 "gus": (318, "serial third-trimester", "recommended"), "gus322": (322, "every 3-4 weeks", "instructed"),
 "gus323": (323, "growth restriction diagnosed", "instructed"), "dop331": (331, "weekly doppler", "instructed"),
 "dop331x": (331, "may extend", "permitted"), "del334": (334, "typically recommended", "recommended"),
 "ind334": (334, "individualize", "instructed"), "om_ep": (334, "early preterm", "unspecified"),
 "d345": (345, "38 0/7", "recommended"), "await345": (345, "await spontaneous", "instructed"),
 "d347": (347, "despite maximum", "recommended"), "om_del": (347, "does not state", "unspecified"),
 "d348": (348, "when not presenting later than 37 0/7 weeks", "recommended"),
 "d348L": (348, "at diagnosis if presenting later (later than", "recommended"),
 "d349": (349, "when not presenting later than 37 0/7 weeks", "recommended"),
 "d349L": (349, "at diagnosis if presenting later (later than", "recommended"),
 "d350": (350, "when not presenting later than 34 0/7 weeks", "recommended"),
 "d350L": (350, "at diagnosis if presenting later (later than", "recommended"), "imm_fet": (366, "fetal indications", "instructed"),
 "mg": (378, "magnesium sulfate for seizure", "instructed"), "mg_renal": (383, "renal adjustment", "instructed"),
 "dtr_tox": (390, "absent reflexes", "definitional"), "rr": (391, "maintain respiratory", "required"),
 "rr_tox": (391, "concerning for", "definitional"), "om_rr": (391, "exactly 12", "unspecified"),
 "oral_cont": (400, "may be continued", "permitted"), "iv_tr": (400, "transitioned to iv", "permitted"),
 "ivlab_lab": (403, "iv labetalol per", "instructed"), "ivhyd_lab": (403, "iv hydralazine per", "instructed"),
 "excess": (404, "excessive", "discouraged"), "eval421": (421, "comprehensive evaluation", "instructed"),
 "adj421": (421, "medication adjustment", "instructed"), "ens6": (423, "ensure bp", "recommended"),
 "evc6": (423, "evaluate for chronic", "instructed"), "thr_pp": (429, "initiate or resume", "instructed"),
 "bf_diur": (441, "high-dose diuretics", "instructed"), "om_hd": (441, "does not state", "unspecified"),
 "c_impl": (450, "implant", "permitted"), "c_lng": (450, "levonorgestrel", "permitted"),
 "c_dmpa": (450, "medroxyprogesterone", "permitted"), "c_cu": (451, "copper", "permitted"),
 "c_bar": (452, "barrier", "permitted"), "cvra": (470, "pooled cohort", "recommended"),
 "asp_cv": (472, "consider low-dose aspirin", "permitted"), "pcp": (472, "primary care provider", "recommended"),
 "doc474": (474, "document hypertensive", "instructed"), "comm474": (474, "communicated", "recommended"),
 "l537": (537, "should trigger", "recommended"), "l539": (539, "ast >2", "definitional"),
 "l540": (540, "alt >2", "definitional"), "l541": (541, "platelet count <100,000", "definitional"),
 "k_sec": (545, "low potassium", "definitional"), "cds1_asp": (584, "order aspirin", "instructed"),
 "cds1_edu": (584, "educate patient", "instructed"),
 "cds2_lab": (589, "labetalol (", "instructed"), "cds2_nif": (589, "nifedipine xl (", "instructed"),
 "cds3_lab": (594, "switch to labetalol (", "instructed"), "cds3_nif": (594, "switch to nifedipine (", "instructed"),
 "cds3_cou": (594, "counsel patient", "instructed"),
 "cds4_nst": (599, "twice-weekly", "instructed"), "cds4_us": (599, "biweekly", "permitted"),
 "cds5_visit": (604, "schedule postpartum", "instructed"), "cds5_inst": (604, "monitoring instructions", "instructed"),
 "cds5_cuff": (604, "bp cuff", "instructed"),
}

# ---- Exact inventories (hand-written): alternatives, follows, about, conflicts-with (repair 1: R241-R122 removed).
ALT = [("ace_nif", "ace_lab"), ("hyd_iv", "lab_iv"), ("nif_ir", "lab_iv"), ("bpp307", "nst307"), ("bpp308", "nst308"),
       ("bpp309", "nst309"), ("bpp310", "nst310"), ("iv_tr", "oral_cont"), ("ivhyd_lab", "ivlab_lab"),
       ("c_lng", "c_impl"), ("c_dmpa", "c_impl"), ("c_cu", "c_impl"), ("c_bar", "c_impl"), ("cds2_nif", "cds2_lab"),
       ("cds3_nif", "cds3_lab")]
CROSS_ENTRY = {("hyd_iv", "lab_iv"), ("nif_ir", "lab_iv")}  # separate label+bullet entries split by blank lines
FOLLOWS = [("u24", "pcr77"), ("trans", "admin"), ("trans", "lab_iv"), ("trans", "hyd_iv"), ("trans", "nif_ir"),
           ("gus323", "gus322"), ("gus323", "gus"), ("dop331x", "dop331"), ("asp_cv", "cvra"), ("pcp", "cvra"),
           ("comm474", "doc474"), ("l537", "dip79")]
ABOUT = [("om_rf", "ecg"), ("om_ls", "echo"), ("om_lab", "lab273_cr"), ("om_ep", "ind334"), ("om_ep", "del334"),
         ("om_del", "d347"), ("om_rr", "rr"), ("om_rr", "rr_tox"), ("om_hd", "bf_diur"),
         ("om_ctl", "nst307"), ("om_ctl", "nst308"), ("om_ctl", "nst309"), ("om_ctl", "lab273_cr"), ("om_ctl", "lab274_cr"),
         ("om_ctl", "d345"), ("om_ctl", "d346"), ("om_ctl", "d347")]
CONFLICTS = [("severe", "mild"), ("cds4_nst", "nst307")]
# V3: hand-written witness for each conflict: per endpoint, concept keys and one assignment under which it applies.
# S 150 / D 112 satisfies 'SBP 140-159' (mild) and 'DBP >=110' (severe); chronic HTN, well-controlled, no medications,
# 32 weeks, no NST orders placed satisfies both NST records.
WITNESS = {
 ("severe", "mild"): (({"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": True}),
                      ({"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False})),
 ("cds4_nst", "nst307"): (({"chronic hypertension": "ch", "32 weeks": "w32", "NST orders": "ord"}, {"ch": True, "w32": True, "ord": False}),
                          ({"chronic hypertension": "ch", "well-controlled": "wc", "medications": "med"}, {"ch": True, "wc": True, "med": False})),
}
# 'consider' records: (line, statement words) -> must stay permitted with a judgment condition (V3 / §4).
CONSIDER = [(83, "echocardiogram (cpt"), (87, "consider comprehensive evaluation"), (311, "consider continuous monitoring"),
            (332, "consider delivery"), (333, "strongly consider admission"), (333, "strongly consider corticosteroid"),
            (472, "consider low-dose aspirin"), (599, "biweekly")]
# ---- V4: the complete refines inventory (repair 1, §22.3): ((from line, statement words), (to line, statement words)).
# Written from the audit of the 111 submitted edges (11 removed), not read from the repaired records.
REFINES = [
 ((14, 'hypertension in'), (7, 'hypertension')),
 ((14, 'reclassified'), (14, 'hypertension in')),
 ((23, 'hypertension:'), (7, 'hypertension')),
 ((111, 'moderate-risk'), (103, 'superimposed')),
 ((122, 'prescribe low-dose'), (103, 'superimposed')),
 ((134, 'prophylaxis)'), (103, 'superimposed')),
 ((151, 'labetalol titration:'), (149, '(first-line):')),
 ((161, 'extended-release:'), (159, 'extended-release')),
 ((167, 'immediate-release:'), (164, 'formulation:')),
 ((173, 'methyldopa titration:'), (171, 'methyldopa: starting')),
 ((181, 'hydralazine oral'), (179, 'hydralazine oral:')),
 ((192, 'established.'), (190, 'pre-pregnancy')),
 ((222, 'first-line):'), (157, 'formulation:')),
 ((228, 'hydralazine:'), (186, 'formulation:')),
 ((234, 'immediate-release:'), (164, 'formulation:')),
 ((235, 'immediate-release:'), (234, 'immediate-release:')),
 ((236, 'immediate-release:'), (234, 'immediate-release:')),
 ((273, 'medications: cbc'), (73, 'differential')),
 ((273, 'medications: serum'), (64, 'baseline renal')),
 ((273, 'medications: ast/alt'), (69, 'aminotransferase/ast')),
 ((273, 'medications: ast/alt'), (70, 'aminotransferase/alt')),
 ((273, 'medications: urine'), (77, 'protein:creatinine')),
 ((274, 'symptoms: cbc'), (73, 'differential')),
 ((274, 'symptoms: serum'), (64, 'baseline renal')),
 ((274, 'symptoms: ast/alt'), (69, 'aminotransferase/ast')),
 ((274, 'symptoms: ast/alt'), (70, 'aminotransferase/alt')),
 ((274, 'symptoms: urine'), (77, 'protein:creatinine')),
 ((275, 'features: cbc'), (73, 'differential')),
 ((275, 'features: serum'), (64, 'baseline renal')),
 ((275, 'features: ast/alt'), (69, 'aminotransferase/ast')),
 ((275, 'features: ast/alt'), (70, 'aminotransferase/alt')),
 ((275, 'features: urine'), (77, 'protein:creatinine')),
 ((276, 'features: cbc'), (73, 'differential')),
 ((276, 'features: serum'), (64, 'baseline renal')),
 ((276, 'features: ast/alt'), (69, 'aminotransferase/ast')),
 ((276, 'features: ast/alt'), (70, 'aminotransferase/alt')),
 ((276, 'features: urine'), (77, 'protein:creatinine')),
 ((277, 'platelets — at'), (73, 'differential')),
 ((277, 'creatinine — at'), (64, 'baseline renal')),
 ((277, 'ast/alt — at'), (69, 'aminotransferase/ast')),
 ((277, 'ast/alt — at'), (70, 'aminotransferase/alt')),
 ((277, 'p:cr ratio — at'), (77, 'protein:creatinine')),
 ((277, 'platelets — daily'), (277, 'platelets — at')),
 ((277, 'creatinine — daily'), (277, 'creatinine — at')),
 ((277, 'ast/alt — daily'), (277, 'ast/alt — at')),
 ((277, 'preeclampsia: ldh — daily'), (277, 'preeclampsia: ldh — at')),
 ((277, 'ratio — daily'), (277, 'p:cr ratio — at')),
 ((281, 'superimposed'), (38, 'superimposed')),
 ((299, 'thrombocytopenia'), (281, 'superimposed')),
 ((299, '(<100,000/µl)'), (299, 'thrombocytopenia')),
 ((308, 'medications: nst,'), (307, 'medications: nst,')),
 ((308, 'medications: bpp,'), (307, 'medications: bpp,')),
 ((309, 'adjustments: nst,'), (307, 'medications: nst,')),
 ((309, 'adjustments: bpp,'), (307, 'medications: bpp,')),
 ((310, 'features: nst,'), (307, 'medications: nst,')),
 ((310, 'features: bpp,'), (307, 'medications: bpp,')),
 ((311, 'preeclampsia: daily'), (307, 'medications: nst,')),
 ((322, 'growth ultrasounds'), (318, 'hypertension')),
 ((323, 'ultrasounds)'), (318, 'hypertension')),
 ((331, 'weekly doppler'), (327, 'surveillance')),
 ((331, 'with fgr: may'), (331, 'weekly doppler')),
 ((332, 'percentile: weekly'), (327, 'surveillance')),
 ((332, 'percentile: consider'), (331, 'fgr: delivery')),
 ((333, 'velocity: (doppler)'), (327, 'surveillance')),
 ((333, 'velocity: delivery'), (331, 'fgr: delivery')),
 ((334, 'hospitalization'), (333, 'consider admission.')),
 ((334, 'velocity: continuous'), (311, 'preeclampsia: consider')),
 ((334, 'velocity: delivery'), (331, 'fgr: delivery')),
 ((345, 'delivery timing,'), (331, 'fgr: delivery')),
 ((346, 'medications:'), (345, 'delivery timing,')),
 ((347, 'delivery timing,'), (345, 'delivery timing,')),
 ((348, 'when not presenting later than 37'), (345, 'delivery timing,')),
 ((348, 'at diagnosis if presenting later (later than'), (348, 'when not presenting later than 37')),
 ((349, 'when not presenting later than 37'), (345, 'delivery timing,')),
 ((349, 'at diagnosis if presenting later (later than'), (349, 'when not presenting later than 37')),
 ((350, 'when not presenting later than 34'), (345, 'delivery timing,')),
 ((350, 'at diagnosis if presenting later (later than'), (350, 'when not presenting later than 34')),
 ((351, 'superimposed'), (345, 'delivery timing,')),
 ((355, 'uncontrolled'), (331, 'fgr: delivery')),
 ((366, 'non-reassuring'), (331, 'fgr: delivery')),
 ((383, '(maintenance)'), (378, 'prophylaxis,')),
 ((400, '(antihypertensive)'), (400, 'continue antihypertensive')),
 ((403, 'labetalol per'), (222, 'first-line):')),
 ((403, 'hydralazine per'), (228, 'hydralazine:')),
 ((423, 'weeks: blood'), (420, 'hypertensive')),
 ((429, 'antihypertensive'), (142, 'antihypertensive')),
 ((430, 'non-pregnant'), (143, 'antihypertensive')),
 ((443, 'enalapril is'), (438, 'breastfeeding)')),
 ((443, 'contraindicated'), (198, 'contraindicated')),
 ((468, 'long-term prevention:'), (420, 'hypertensive')),
 ((545, 'antihypertensives.'), (66, 'electrolytes')),
 ((584, 'order aspirin'), (103, 'superimposed')),
 ((589, 'medication: labetalol'), (142, 'antihypertensive')),
 ((589, 'medication: nifedipine'), (142, 'antihypertensive')),
 ((589, '<140/90 mmhg.'), (143, 'antihypertensive')),
 ((594, "labetalol ('switch"), (201, "labetalol ('switch")),
 ((594, 'to nifedipine'), (201, 'to nifedipine')),
 ((599, 'twice-weekly'), (307, 'medications: nst,')),
 ((599, '#4: consider'), (318, 'hypertension')),
 ((604, '#5: schedule'), (421, 'hypertensive')),
]
CLASSIFICATION_EXTRA = {"diag_si"}  # 'Diagnose …' classifies; refines may not cross classification/action
# ---- Dependencies: producers per category (anchors), and a keyword rule over condition texts.
PROD = {"CHTN": {"def7", "def14", "p_chtn"}, "GH": {"p_gh"}, "PE": {"p_pe"}, "SIPE": {"p_si", "diag_si", "pearl1"},
        "SF": {"sevfeat", "l539", "l540"}, "MILD": {"mild"}, "ASH": {"acute_def"}, "MGTOX": {"dtr_tox", "rr_tox"},
        "SECSUSP": {"k_sec"}}
RULES = [("SIPE", r"superimposed preeclampsia"), ("PE", r"(?<!superimposed )preeclampsia"), ("SF", r"severe features"),
         ("GH", r"gestational hypertension"), ("CHTN", r"chronic (hypertension|htn)"), ("ASH", r"acute severe hypertension"),
         ("MILD", r"mild hypertension"), ("MGTOX", r"toxicity"), ("SECSUSP", r"secondary hypertension suspected")]
# Justified deviations from the keyword rule: anchor -> (producers rule-expected but absent, producers present beyond rule)
DEP_EXCEPTIONS = {
 "asp_high": ({"p_pe"}, set()),   # 'history of preeclampsia in prior pregnancy': history, not the current class
 "asp_mod": ({"p_pe"}, set()),    # 'family history of preeclampsia' inside the factor list
 "await345": ({"def7", "def14", "p_chtn"}, set()),  # absent under one reading: no relations (r3)
 "ivlab_lab": ({"acute_def"}, set()), "ivhyd_lab": ({"acute_def"}, set()), "excess": ({"acute_def"}, set()),
 # line 402 reference ambiguity: the category of line 217 applies under one reading only (described, not recorded)
 "lab_iv": (set(), {"acute_def"}), "hyd_iv": (set(), {"acute_def"}), "nif_ir": (set(), {"acute_def"}),
 "trans": (set(), {"acute_def"}),  # under the acute severe hypertension section heading
 "c_impl": (set(), {"reclass"}), "c_lng": (set(), {"reclass"}), "c_dmpa": (set(), {"reclass"}),
 "c_cu": (set(), {"reclass"}), "c_bar": (set(), {"reclass"}),  # postpartum/long-term: retrospective class applies
}
DEP_EXCEPTION_LINES = {(222, 241): {"acute_def"}, (450, 455): {"reclass"}}  # unanchored records in these spans

# ---- r3 existence: exactly these records have an unconditional / absent reading.
UNCOND = {"ace_lab", "ace_nif", "arb_sw", "nitro"}
ABSENT_SET = {"await345", "eval421", "adj421", "ens6", "evc6"}

# ---- Truth cases (hand-written, expectations §13.3). concept keys are substrings of condition texts.
CASES = [
 ("T1", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": True, "d": False, "two": True, "pre": False, "b20": True}, [True, True, True]),
 ("T2", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": True, "d": False, "two": False, "pre": False, "b20": True}, [False, True, True]),
 ("T3", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": False, "d": True, "two": False, "pre": True, "b20": False}, [False, False, False]),
 ("T4m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False}, [True]),
 ("T4s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": False}, [False]),
 ("T5m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": False, "d": False}, [False]),
 ("T5s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": True, "d": False}, [True]),
 ("T6m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False}, [True]),
 ("T6s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": True}, [True]),
 ("T7", "thr", {"systolic": "s", "diastolic": "d"}, {"s": True, "d": False}, [True, False]),
 ("T8", "thr", {"systolic": "s", "diastolic": "d"}, {"s": True, "d": True}, [True, True]),
 ("T9", "thr", {"systolic": "s", "diastolic": "d"}, {"s": False, "d": False}, [False, False]),
 ("T12", "ace_ci", {"trimester": "t23"}, {"t23": False}, [False]),
 ("T13", "ace_ci", {"trimester": "t23"}, {"t23": True}, [True]),
 ("T14", "ace_lab", {"pregnancy confirmed": "pc"}, {"pc": False}, [False, True]),
 ("T15", "nitro", {"prolonged": "pi"}, {"pi": False}, [False, True]),
 ("T16", "acute_def", {"SBP": "s", "DBP": "d", "persistent": "p", "15 minutes": "m"}, {"s": True, "d": False, "p": True, "m": True}, [True, True]),
 ("T17", "acute_def", {"SBP": "s", "DBP": "d", "persistent": "p", "15 minutes": "m"}, {"s": True, "d": False, "p": True, "m": False}, [False, True]),
]
WARN = {"chronic": "ch", "headache": "ha", "visual": "vi", "right upper": "ruq", "epigastric": "epi", "nausea": "nv",
        "breath": "sob", "chest": "cp", "home systolic": "hs", "home diastolic": "hd", "two occasions": "two",
        "swelling": "sw", "fetal movement": "fm", "28 weeks": "w28"}
W0 = {v: False for v in WARN.values()}
CASES += [
 ("T18", "warn", WARN, dict(W0, ch=True, hs=True, two=True), [True, False]),
 ("T19", "warn", WARN, dict(W0, ch=True, fm=True, w28=True), [True, True]),
 ("T20", "warn", WARN, dict(W0, ch=True, w28=True), [False, False]),
]
SI = {"chronic": "ch", "20 weeks": "w20", "ratio": "pcr", "24-hour": "u24", "baseline": "bl", "additional medications": "add",
      "progression": "prog", "systolic": "s", "diastolic": "d", "previously mild": "pm", "platelet": "plt",
      "creatinine >1.1": "cr", "doubling": "dbl", "AST": "ast", "ALT": "alt", "pulmonary": "pe", "headache": "ha",
      "visual": "vi", "unresponsive": "un"}
S0 = {v: False for v in SI.values()}
CASES += [
 ("T21", "diag_si", SI, dict(S0, ch=True, w20=True, pcr=True), [True] * 4),
 ("T22", "diag_si", SI, dict(S0, ch=True, w20=True, pcr=True, bl=True), [False] * 4),
 ("T23", "diag_si", SI, dict(S0, ch=True, w20=True, ha=True), [False, True, False, True]),
 ("T23b", "diag_si", SI, dict(S0, ch=True, w20=True, prog=True, s=True, pm=True), [True, True, False, False]),
 ("T24", "nst310", {"gestational": "gh", "preeclampsia": "pe", "severe": "sf"}, {"gh": True, "pe": False, "sf": True}, [False, True]),
 ("T25", "mg", {"preeclampsia": "pe", "severe features (of the preeclampsia)": "sf1", "superimposed preeclampsia": "si", "severe features (of the superimposed": "sf2"},
  {"pe": True, "sf1": False, "si": False, "sf2": False}, [False]),
 ("T27", "thr_pp", {"postpartum": "pp", "systolic": "s", "diastolic": "d"}, {"pp": True, "s": True, "d": False}, [True, False]),
 ("T28", "asp_high", {"history of preeclampsia": "hp", "multifetal": "mf", "chronic": "ch", "diabetes": "dm",
                      "chronic kidney": "ckd", "creatinine": "cr", "renal disease": "rd", "autoimmune": "ai", "lupus": "sle",
                      "antiphospholipid": "aps"},
  {"hp": False, "mf": False, "ch": True, "dm": False, "ckd": False, "cr": False, "rd": False, "ai": False, "sle": False, "aps": False},
  [True] * 4),
]
# T10/T11: necessary-only condition (prerequisite) -> 'met' / 'unmet'; T30: absent reading.
CLASSIFY = [("T10", "nif_ir_ok", {"acute severe": "ash"}, {"ash": True}, ["met"]),
            ("T11", "nif_ir_ok", {"acute severe": "ash"}, {"ash": False}, ["unmet"]),
            ("T30", "await345", {"chronic": "ch", "well-controlled": "wc", "medications": "med"},
             {"ch": True, "wc": True, "med": False}, ["applies", "absent"])]
# Necessity/role audit (hand-written): anchor -> {condition substring: role}
ROLES = {"nif_ir_ok": {"acute severe": "prerequisite"}, "ace_ci": {"trimester": "exclusion"}, "nitro": {"prolonged": "exclusion"},
         "excess": {"during labor": "exclusion"}, "diag_si": {"baseline": "exclusion"}, "d347": {"maximum": "earlier-action"},
         "cds1_asp": {"aspirin prescription": "earlier-action"}, "asp_cv": {"consideration": "judgment"}}

# ---- Numeric text preservation (separate from Boolean evaluation): anchor, condition substring, the
# operator+number the text must hold, and (value, applies?) rows below / at / above, hand-written.
NUMERIC = [
 ("thr", "systolic", "≥140", [(139, False), (140, True), (141, True)]),
 ("thr", "diastolic", "≥90", [(89, False), (90, True), (91, True)]),
 ("severe", "SBP", "≥160", [(159, False), (160, True), (161, True)]),
 ("severe", "DBP", "≥110", [(109, False), (110, True), (111, True)]),
 ("thr_pp", "systolic", "≥150", [(149, False), (150, True), (151, True)]),
 ("thr_pp", "diastolic", "≥100", [(99, False), (100, True), (101, True)]),
 ("u24", "0.15", ">0.15", [(0.14, False), (0.15, False), (0.16, True)]),
 ("mg_renal", "creatinine", ">1.1", [(1.0, False), (1.1, False), (1.2, True)]),
 ("l541", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("asp_cv", "ASCVD", "≥10", [(9.9, False), (10, True), (10.1, True)]),
 ("rr_tox", "respiratory", "<12", [(11, True), (12, False), (13, False)]),
 ("l537", "dipstick", "≥1", [(0, False), (1, True), (2, True)]),
 ("warn", "fetal movement", "<6", [(5, True), (6, False), (7, False)]),
 ("acute_def", "minutes", "≥15", [(14, False), (15, True), (16, True)]),
 ("asp_mod", "moderate-risk", "≥2", [(1, False), (2, True), (3, True)]),
 ("ecg", "duration", ">4", [(3, False), (4, False), (5, True)]),
 ("ecg", "age", ">30", [(29, False), (30, False), (31, True)]),
 ("sec_eval", "resistant", "≥2", [(1, False), (2, True), (3, True)]),
 ("sec_eval", "age", "<30", [(29, True), (30, False), (31, False)]),
 ("sec_eval", "potassium", "<3.5", [(3.4, True), (3.5, False), (3.6, False)]),
 ("diag_si", "protein:creatinine ratio", "≥0.3", [(0.29, False), (0.3, True), (0.31, True)]),
 ("diag_si", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("sevfeat", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("sevfeat", "creatinine >", ">1.1", [(1.0, False), (1.1, False), (1.2, True)]),
]
# 'rr' maintains '>12' as a target (no condition): its statement must keep the bound, and 12 falls in neither.
RR_TARGET = ("rr", ">12")
# Temporal text preservation (actionTiming text, hand-written).
TIMING = {"admin": "within 30-60 minutes", "nst307": "32-34 weeks | Weekly", "d345": "38 0/7 to 39 6/7 weeks",
          "d347": "36 0/7 to 37 6/7 weeks", "d348": "37 0/7 weeks", "d350": "34 0/7 weeks", "ace_stop": "IMMEDIATELY",
          "gus322": "every 3-4 weeks beginning at 28-32 weeks", "cds4_nst": "twice-weekly", "cds5_visit": "within 7-10 days",
          "mg": "Continue during labor and for 24 hours postpartum"}
TEMPORAL_CONDS = {"reclass": "12 weeks postpartum", "warn": "after 28 weeks", "diag_si": "after 20 weeks of gestation",
                  "cds1_asp": "12-16 weeks", "acute_def": "for ≥15 minutes"}

TIMING.update({"arb_stop": "IMMEDIATELY", "d348L": "at diagnosis", "d349": "37 0/7 weeks", "d349L": "at diagnosis",
               "d350L": "at diagnosis", "cds4_us": "biweekly"})

# ---- V1: branch pairs at 348-350, located by line and actionTiming (not by statement).
# (line, fixed timing, concept keys, independent population function, bound (weeks, days), fixed statement words, branch words)
BRANCHES = [
 (348, "37 0/7 weeks", {"gestational hypertension": "a", "severe features": "sf", "presenting later": "lt"},
  lambda e: e["a"] and not e["sf"], (37, 0)),
 (349, "37 0/7 weeks", {"preeclampsia": "a", "severe features": "sf", "presenting later": "lt"},
  lambda e: e["a"] and not e["sf"], (37, 0)),
 (350, "34 0/7 weeks", {"preeclampsia": "a", "severe features": "sf", "stable": "st", "presenting later": "lt"},
  lambda e: e["a"] and e["sf"] and e["st"], (34, 0)),
]
# expected per branch, independent of the records: fixed = pop and not later; at diagnosis = pop and later
EXPECT_FIXED = lambda pop, lt: pop and not lt
EXPECT_LATER = lambda pop, lt: pop and lt
# boundary rows: presentation (weeks, days) relative to the bound, and whether it is 'later' (hand-written: strict)
BOUNDARY = [(-1, False), (0, False), (1, True)]  # one day before, exactly at, one day after

# ---- V2: action identity. Line 594 holds exactly these actions (the alert is excluded, F6); statement verbs per anchor.
LINE594 = ["switch to labetalol (", "switch to nifedipine (", "counsel patient on fetal risks"]
# VERBS: (line, words of the source excerpt, words every such record's statement keeps). Located by excerpt, which a
# statement edit cannot move, so an action replaced in the statement cannot hide the record from this check.
VERBS = [(584, "order aspirin", "order aspirin 81 mg"), (584, "educate patient", "educate patient to continue"),
         (589, "initiate or titrate", "initiate or titrate"), (594, "switch to labetalol or nifedipine", "switch to"),
         (594, "counsel patient", "counsel patient on fetal risks"), (599, "order twice-weekly", "order twice-weekly non-stress tests"),
         (599, "consider biweekly", "consider biweekly growth ultrasounds"), (604, "schedule postpartum", "schedule postpartum visit"),
         (604, "provide home bp", "provide home bp monitoring instructions"), (604, "prescribe bp cuff", "prescribe bp cuff if needed"),
         (247, "educate all patients", "educate all patients"), (474, "document hypertensive", "document hypertensive"),
         (474, "should be communicated", "communicated"), (472, "discuss with primary", "discuss with primary care provider"),
         (201, "discontinue immediately", "discontinue immediately"), (207, "discontinue immediately", "discontinue immediately")]

# ---- V5: source-specific statement qualifiers: (line, statement words locating one record, required words).
# Checked: the words below. Left to human review: every other wording choice (paraphrase is allowed).
QUAL = [
 (309, "nst, start", ["earlier", "individualized", "possibly 28-30 weeks", "twice weekly"]),
 (309, "bpp, start", ["earlier", "individualized", "possibly 28-30 weeks", "twice weekly"]),
 (201, "discontinue", ["immediately", "upon pregnancy confirmation"]),
 (207, "discontinue", ["immediately", "upon pregnancy confirmation"]),
 (331, "weekly doppler", ["initially"]), (331, "may extend", ["may extend", "every 2-4 weeks", "if stable"]),
 (331, "growth trajectory", ["typically", "≥37 weeks"]), (333, "delivery typically", ["typically", "34-37 weeks", "depending on stability"]),
 (334, "typically recommended", ["typically", "regardless of gestational age", "if ≥32-34 weeks"]),
 (334, "individualize", ["if previable or early preterm", "individualize", "mfm"]),
 (277, "cbc with platelets — at least", ["at least twice weekly"]), (277, "cbc with platelets — daily", ["daily if inpatient"]),
 (273, "cbc with platelets", ["baseline, then at 28-32 weeks, then as clinically indicated"]),
 (151, "labetalol titration", ["100-200 mg increments", "every 2-3 days", "as needed"]),
 (149, "labetalol (first-line)", ["maximum dose 2,400 mg/day", "typically divided"]),
 (161, "may increase", ["may increase to 90-120 mg", "as needed"]), (173, "methyldopa titration", ["gradually", "every 2-3 days"]),
 (181, "hydralazine oral titration", ["10-25 mg increments", "as needed"]),
 (164, "acceptable only", ["acceptable only for acute severe hypertension"]), (167, "acute use only", ["for acute use only"]),
 (236, "may repeat", ["may repeat", "every 20-30 minutes", "if needed"]),
 (42, "severe features (any single", ["unless antihypertensive therapy initiated before this time", "at least 4 hours apart"]),
 (122, "prescribe low-dose aspirin", ["between 12-28 weeks", "before 16 weeks", "until delivery"]),
 (134, "after 28 weeks", ["after 28 weeks", "unlikely"]), (347, "despite maximum", ["despite maximum medical therapy"]),
 (83, "echocardiogram (cpt", ["consider"]), (599, "biweekly", ["consider", "biweekly"]), (472, "consider low-dose", ["consider", "≥10%"]),
 (332, "consider delivery", ["consider", "37-38 weeks"]), (333, "admission", ["strongly consider"]),
 (311, "continuous monitoring", ["consider", "if inpatient"]), (604, "bp cuff", ["if needed"]), (604, "schedule", ["within 7-10 days"]),
 (420, "blood pressure check", ["within 72 hours of discharge"]), (421, "in-person office visit", ["within 7-10 days"]),
]

GROUP_SIZES = {"G01": 2, "G02": 3, "G03": 2, "G04": 3, "G05": 2, "G06": 2, "G07": 4, "G08": 4, "G09": 4, "G10": 4,
               "G11": 10, "G12": 2, "G13": 2, "G14": 2, "G15": 2, "G16": 3, "G17": 3, "G18": 2, "G19": 4, "G20": 6,
               "G21": 2, "G22": 2, "G23": 2, "G24": 2, "G25": 2, "G26": 3, "G27": 2, "G28": 3, "G29": 3, "G30": 5,
               "G31": 14, "G32": 5, "G33": 3, "G34": 3, "G35": 2, "G36": 2, "G37": 3, "G38": 3, "G39": 2, "G40": 3}
# ---- V6: counts after repair 1 (predicted in §22.4 before the records changed).
COUNTS = {"records": 243, "distinct": 243, "conditions": 508, "groups": 40, "ambiguities": 55, "structural": 34,
          "omissions": 8}
REL_COUNTS = {"depends-on": 320, "refines": 100, "alternative-to": 15, "follows": 12, "about": 17, "conflicts-with": 2}
PATTERNS = {"alternative-recommendations": 26, "completion-of-earlier-actions": 19, "conditional-follow-up": 8,
            "conflicting-recommendations": 4, "conjunctions-alternatives": 105, "dependent-decisions": 87,
            "exclusions-contraindications": 32, "missing-source-information": 8, "mixed-evidence-scope": 7,
            "multiple-indications": 40, "other": 37, "provider-judgment": 9, "repeated-assessment": 54,
            "required-prerequisites": 2, "temporal-conditions": 133}
READING_DEPENDENT = {"conjunctions-alternatives": 7, "exclusions-contraindications": 2, "mixed-evidence-scope": 2,
                     "multiple-indications": 10, "temporal-conditions": 8}
# relation-derived patterns (PROTOCOL §7.17): pattern -> (relation type, which ends participate)
DERIVED = {"alternative-recommendations": ("alternative-to", "both"), "conditional-follow-up": ("follows", "from"),
           "dependent-decisions": ("depends-on", "from"), "conflicting-recommendations": ("conflicts-with", "both")}

SPEC = {"REFINES": REFINES, "CASES": None}  # verifier failure controls replace entries here


def locate(recs, P):
    ids = {}
    for name, (line, words, modality) in A.items():
        hits = [r["id"] for r in recs if r["source"]["lines"][0] == line and words in r["statement"].lower()
                and r["modality"] == modality]
        if len(hits) != 1:
            P.append(("ANCHOR", f"{name}: {len(hits)} records at line {line} with {words!r} ({modality})"))
        else:
            ids[name] = hits[0]
    return ids


def find(recs, line, words):
    """records at a first line whose statement contains the words (lower case)."""
    return [r for r in recs if r["source"]["lines"][0] == line and words in r["statement"].lower()]


def concepts(r, keys):
    """condition text -> concept: the longest key that is a substring of the text (must exist)."""
    out = {}
    for c in r["conditions"]:
        m = sorted((k for k in keys if k in c["text"]), key=len, reverse=True)
        if not m:
            raise oracle.OracleError(f"{r['id']}: no concept for condition {c['text']!r}")
        out[c["text"]] = keys[m[0]]
    return out


def truths(r, keys, env):
    readings, _ = oracle.record_meaning(r, concepts(r, keys))
    return [True if t == oracle.UNCONDITIONAL else None if t == oracle.ABSENT else oracle.evaluate(t, env) for t in readings]


def envs(names):
    names = sorted(names)
    for bits in range(2 ** len(names)):
        yield {n: bool(bits >> i & 1) for i, n in enumerate(names)}


def v_branch(recs, P):
    """V1: the 'or at diagnosis if presenting later' pairs (F1)."""
    for line, timing, keys, popf, (bw, bd) in BRANCHES:
        fx = [r for r in recs if r["source"]["lines"][0] == line and (r.get("actionTiming") or {}).get("text") == timing]
        lt = [r for r in recs if r["source"]["lines"][0] == line and (r.get("actionTiming") or {}).get("text") == "at diagnosis"]
        if len(fx) != 1 or len(lt) != 1:
            P.append(("BRANCH", f"{line}: {len(fx)} fixed-time and {len(lt)} at-diagnosis records")); continue
        f, l = fx[0], lt[0]
        try:
            both = neither = outside = 0
            for e in envs(set(keys.values())):
                gf, gl = truths(f, keys, e), truths(l, keys, e)
                pop = popf(e)
                if gf != [EXPECT_FIXED(pop, e["lt"])] or gl != [EXPECT_LATER(pop, e["lt"])]:
                    P.append(("BRANCH", f"{line}: {f['id']}/{l['id']} at {e}: fixed {gf} at-diagnosis {gl}, expected "
                                        f"{EXPECT_FIXED(pop, e['lt'])}/{EXPECT_LATER(pop, e['lt'])}"))
                both += gf == [True] and gl == [True]
                neither += pop and gf == [False] and gl == [False]
                outside += not pop and (gf != [False] or gl != [False])
            if both:
                P.append(("BRANCH", f"{line}: both branches apply on {both} assignments ({f['id']}, {l['id']})"))
            if neither:
                P.append(("BRANCH", f"{line}: neither branch applies on {neither} in-population assignments"))
            if outside:
                P.append(("BRANCH", f"{line}: a branch applies outside the population on {outside} assignments"))
            # polarity: with the population holding, the at-diagnosis branch follows 'later' and the fixed one its negation
            pe = next(e for e in envs(set(keys.values())) if popf(e))
            for r, want in ((f, (True, False)), (l, (False, True))):
                got = (truths(r, keys, dict(pe, lt=False)), truths(r, keys, dict(pe, lt=True)))
                if got != ([want[0]], [want[1]]):
                    P.append(("BRANCH", f"{line}: {r['id']} polarity on 'presenting later' is {got}, expected {want}"))
                # unknown presentation: both completions must differ (the record does not settle it)
                if got[0] == got[1]:
                    P.append(("BRANCH", f"{line}: {r['id']} is determined when presentation timing is unknown ({got[0]})"))
        except oracle.OracleError as err:
            P.append(("BRANCH", f"{line}: oracle error {err}")); continue
        # structure of the 'later' condition: positive finding, roles, provenance, temporal, citation, strict bound
        for r, role in ((f, "exclusion"), (l, "indication")):
            cs = [c for c in r["conditions"] if "presenting later" in c["text"]]
            if len(cs) != 1:
                P.append(("BRANCH", f"{line}: {r['id']} has {len(cs)} 'presenting later' conditions")); continue
            c = cs[0]
            bad = [k for k, v in (("role", role), ("provenance", "interpretation"), ("temporal", True), ("scope", "point-of-care"))
                   if c.get(k) != v]
            if bad or c["source"]["excerpt"] != "if presenting later" or re.search(r"\b(unknown|not|no)\b", c["text"]):
                P.append(("BRANCH", f"{line}: {r['id']} 'presenting later' condition fields {bad} / text {c['text']!r}"))
            m = re.search(r"later than (\d+) (\d)/7 weeks", c["text"])
            if not m:
                P.append(("BRANCH", f"{line}: {r['id']} boundary: no 'later than N d/7 weeks' in {c['text']!r}")); continue
            bound = int(m.group(1)) * 7 + int(m.group(2))
            if bound != bw * 7 + bd:
                P.append(("BRANCH", f"{line}: {r['id']} boundary {m.group(0)!r} differs from the row's {bw} {bd}/7 weeks"))
            for delta, want in BOUNDARY:
                if (bw * 7 + bd + delta > bound) != want:
                    P.append(("BRANCH", f"{line}: {r['id']} boundary row {delta:+d} day: later={not want}, expected {want}"))
        # statements keep the qualification (V5)
        t = timing
        for r, words in ((f, [f"when not presenting later than {t}", "(or at diagnosis if presenting later)"]),
                         (l, ["at diagnosis if presenting later", f"later than {t}"])):
            for w in words:
                if w not in r["statement"].lower():
                    P.append(("QUALIFIER", f"{line}: {r['id']} statement lost {w!r}"))


def v_action(recs, ids, P):
    """V2: action identity, the 594 inventory and timing provenance (F2)."""
    at594 = [r for r in recs if r["source"]["lines"][0] == 594]
    for r in at594:
        s, ex = r["statement"].lower(), r["source"]["excerpt"].lower()
        if "discontinu" in s or "alert" in s or "alert" in ex:
            P.append(("ACTION", f"594: {r['id']} records the alert or a discontinuation: {r['statement']!r}"))
    if sorted(sum(1 for r in at594 if w in r["statement"].lower()) for w in LINE594) != [1, 1, 1] or len(at594) != 3:
        P.append(("ACTION", f"594: {len(at594)} records, expected exactly {LINE594}"))
    for line, ex, verb in VERBS:
        hits = [r for r in recs if r["source"]["lines"][0] == line and ex in r["source"]["excerpt"].lower()]
        if not hits:
            P.append(("ACTION", f"{line}: no record cites {ex!r}"))
        for r in hits:
            if verb not in r["statement"].lower():
                P.append(("ACTION", f"{line} {r['id']}: statement lost the action {verb!r}: {r['statement']!r}"))
    for r in recs:
        t = r.get("actionTiming")
        if t and t["text"].lower() not in t["source"]["excerpt"].lower():
            P.append(("ACTION", f"{r['id']}: actionTiming {t['text']!r} is not in its own excerpt {t['source']['excerpt']!r}"))


def v_conflict(recs, ids, nm, P):
    """V3: conflicts need comparable, non-optional, overlapping requirements; patterns on exactly the endpoints (F3)."""
    by = {r["id"]: r for r in recs}
    ends = set()
    for r in recs:
        for x in r.get("relations", []):
            if x["type"] != "conflicts-with":
                continue
            ends |= {r["id"], x["target"]}
            for e in (r, by.get(x["target"])):
                if e is not None and (e["modality"] == "permitted" or any(c["role"] == "judgment" for c in e["conditions"])):
                    P.append(("CONFLICT", f"{nm(r['id'])} conflicts-with {nm(x['target'])}: {nm(e['id'])} is an optional consideration"))
    for (a, b), sides in WITNESS.items():
        for name, (keys, env) in zip((a, b), sides):
            r = by.get(ids.get(name))
            if r is None:
                continue
            try:
                got = truths(r, keys, env)
            except oracle.OracleError as err:
                P.append(("CONFLICT", f"witness {name}: oracle error {err}")); continue
            if any(g is not True for g in got):
                P.append(("CONFLICT", f"witness {name}: does not apply on the shared assignment ({got})"))
    pat = {r["id"] for r in recs if "conflicting-recommendations" in r["patterns"]}
    for i in sorted(pat ^ ends):
        P.append(("CONFLICT", f"pattern conflicting-recommendations on {nm(i)} does not match conflict endpoints"))
    for line, words in CONSIDER:
        hits = find(recs, line, words)
        if len(hits) != 1:
            P.append(("MODALITY", f"{line} {words!r}: {len(hits)} records")); continue
        r = hits[0]
        if r["modality"] != "permitted" or not any(c["role"] == "judgment" for c in r["conditions"]):
            P.append(("MODALITY", f"{line}: {r['id']} 'consider' recorded as {r['modality']} without a judgment condition"))


def v_refines(recs, P):
    """V4: exact refines inventory; no restates; direction from the inventory."""
    want = set()
    for (la, wa), (lb, wb) in SPEC["REFINES"]:
        ha, hb = find(recs, la, wa), find(recs, lb, wb)
        if len(ha) != 1 or len(hb) != 1:
            P.append(("REFINES", f"locator {la}:{wa!r} ({len(ha)}) -> {lb}:{wb!r} ({len(hb)}) is not one record each")); continue
        want.add((ha[0]["id"], hb[0]["id"]))
    line = {r["id"]: r["source"]["lines"][0] for r in recs}
    got = {(r["id"], x["target"]) for r in recs for x in r.get("relations", []) if x["type"] == "refines"}
    fmt = lambda e: f"{e[0]}@{line.get(e[0])} -> {e[1]}@{line.get(e[1])}"
    for e in sorted(want - got):
        P.append(("REFINES", f"missing refines {fmt(e)}"))
    for e in sorted(got - want):
        P.append(("REFINES", f"unexpected refines {fmt(e)}"))
    n = sum(1 for r in recs for x in r.get("relations", []) if x["type"] == "refines")
    if n != len(got):
        P.append(("REFINES", f"duplicate refines edges ({n} edges, {len(got)} distinct)"))
    for r in recs:
        for x in r.get("relations", []):
            if x["type"] == "restates":
                P.append(("REFINES", f"unexpected restates {r['id']} -> {x['target']}"))


def v_qualifier(recs, P):
    """V5: source-specific qualifiers in statements."""
    for line, words, req in QUAL:
        hits = find(recs, line, words)
        if len(hits) != 1:
            P.append(("QUALIFIER", f"{line} {words!r}: {len(hits)} records")); continue
        for w in req:
            if w not in hits[0]["statement"].lower():
                P.append(("QUALIFIER", f"{line}: {hits[0]['id']} statement lost {w!r}"))


def verify(d, claims=None):
    P = []
    recs = d["requirements"]
    by = {r["id"]: r for r in recs}
    ids = locate(recs, P)
    name = {v: k for k, v in ids.items()}
    nm = lambda i: name.get(i, i)
    seen = [(x["type"], nm(r["id"]), nm(x["target"])) for r in recs for x in r.get("relations", [])]
    if len(seen) != len(set(seen)):
        P.append(("COUNT", f"duplicate relations: {sorted(x for x in set(seen) if seen.count(x) > 1)}"))
    seen = set(seen)
    for t, pairs, cat in (("alternative-to", ALT, "ALT"), ("follows", FOLLOWS, "FOLLOWS"), ("about", ABOUT, "ABOUT"),
                          ("conflicts-with", CONFLICTS, "CONFLICT")):
        want = {(t, a, b) for a, b in pairs}
        got = {x for x in seen if x[0] == t}
        for x in sorted(want - got):
            P.append((cat, f"missing {x}"))
        for x in sorted(got - want):
            P.append((cat, f"unexpected {x}"))
    for t, a, b in seen:  # alternatives: same group unless cross-entry; target is a first alternative
        if t == "alternative-to" and a in ids and b in ids:
            ra, rb = by[ids[a]], by[ids[b]]
            if (a, b) not in CROSS_ENTRY and (ra.get("group") is None or ra.get("group") != rb.get("group")):
                P.append(("ALT", f"{a} -> {b}: split alternatives without one group"))
            if any(x["type"] == "alternative-to" for x in rb.get("relations", [])):
                P.append(("ALT", f"{a} -> {b}: target is not a first alternative"))
    cls = lambda i: by[i]["modality"] == "definitional" or nm(i) in CLASSIFICATION_EXTRA
    for r in recs:  # refines/restates never cross classification vs action
        for x in r.get("relations", []):
            if x["type"] in ("refines", "restates") and x["target"] in by and cls(r["id"]) != cls(x["target"]):
                P.append(("IDENTITY", f"{nm(r['id'])} {x['type']} {nm(x['target'])}: classification versus action"))
    v_branch(recs, P)
    v_action(recs, ids, P)
    v_conflict(recs, ids, nm, P)
    v_refines(recs, P)
    v_qualifier(recs, P)
    # dependencies: keyword rule over condition texts, with justified exceptions (limitation: wording-based, §14.3)
    prod_ids = {k: {ids.get(a) for a in v} for k, v in PROD.items()}
    span_extra = {}
    for (lo, hi), extra in DEP_EXCEPTION_LINES.items():
        for r in recs:
            if lo <= r["source"]["lines"][0] <= hi:
                span_extra[r["id"]] = {ids.get(a) for a in extra}
    for r in recs:
        if r["provenance"] == "unstated-clinical":
            continue
        cats = {k for c in r["conditions"] for k, pat in RULES if re.search(pat, c["text"], re.I)}
        exp = set().union(*(prod_ids[k] for k in cats)) - {r["id"]} if cats else set()
        miss_ok, extra_ok = DEP_EXCEPTIONS.get(nm(r["id"]), (set(), set()))
        miss_ok = {ids.get(a) for a in miss_ok}; extra_ok = {ids.get(a) for a in extra_ok} | span_extra.get(r["id"], set())
        got = {x["target"] for x in r.get("relations", []) if x["type"] == "depends-on"}
        if exp - got - miss_ok or got - exp - extra_ok or (miss_ok & got):
            P.append(("DEP", f"{nm(r['id'])}: depends-on {sorted(nm(i) for i in got)}, rule {sorted(nm(i) for i in exp)}"))
    # r3 existence
    unc = {nm(r["id"]) for r in recs for a in r.get("ambiguities", []) for x in a["readings"] if x.get("unconditional")}
    ab = {nm(r["id"]) for r in recs for a in r.get("ambiguities", []) for x in a["readings"] if x.get("absent")}
    if unc != UNCOND:
        P.append(("EXIST", f"unconditional readings {sorted(unc)}"))
    if ab != ABSENT_SET:
        P.append(("EXIST", f"absent readings {sorted(ab)}"))
    for a, want in ROLES.items():
        r = by.get(ids.get(a))
        for sub, role in (want.items() if r else []):
            got = [c["role"] for c in r["conditions"] if sub in c["text"]]
            if got != [role]:
                P.append(("POLARITY", f"{a}: condition {sub!r} roles {got}, expected {role}"))
    # truth cases (oracle, hand-written expected values)
    for label, a, keys, env, want in (SPEC["CASES"] or CASES):
        r = by.get(ids.get(a))
        if r is None:
            P.append(("TRUTH", f"{label} {a}: record not located")); continue
        try:
            got = truths(r, keys, env)
        except oracle.OracleError as e:
            P.append(("TRUTH", f"{label} {a}: {e}")); continue
        if got != want:
            P.append(("TRUTH", f"{label} {a}: {got}, expected {want}"))
    for label, a, keys, env, want in CLASSIFY:
        r = by.get(ids.get(a))
        if r is None:
            P.append(("TRUTH", f"{label} {a}: record not located")); continue
        try:
            readings, roles = oracle.record_meaning(r, concepts(r, keys))
            got = [oracle.classify(t, roles, env) for t in readings]
        except oracle.OracleError as e:
            P.append(("TRUTH", f"{label} {a}: {e}")); continue
        if got != want:
            P.append(("TRUTH", f"{label} {a}: {got}, expected {want}"))
    # numeric text preservation (separate from Boolean evaluation)
    ops = {"≥": lambda v, t: v >= t, ">": lambda v, t: v > t, "<": lambda v, t: v < t, "≤": lambda v, t: v <= t}
    for a, sub, bound, rows in NUMERIC:
        r = by.get(ids.get(a))
        if r is None:
            continue  # reported as ANCHOR
        cs = [c for c in r["conditions"] if sub in c["text"]]
        if len(cs) != 1 or bound not in cs[0]["text"]:
            P.append(("NUMERIC", f"{a}: condition {sub!r} does not keep {bound!r} ({[c['text'] for c in cs]})")); continue
        m = re.search(r"(≥|≤|>|<)\s*([\d,.]+)", cs[0]["text"][cs[0]["text"].index(bound):])
        op, val = m.group(1), float(m.group(2).replace(",", "").rstrip("."))
        for v, want in rows:
            if ops[op](v, val) != want:
                P.append(("NUMERIC", f"{a} {sub}: value {v} -> {ops[op](v, val)} under {op}{val}, expected {want}"))
    r = by.get(ids.get(RR_TARGET[0]))
    if r is not None and RR_TARGET[1] not in r["statement"]:
        P.append(("NUMERIC", f"rr: statement lost {RR_TARGET[1]!r}"))
    for a, txt in TIMING.items():
        r = by.get(ids.get(a))
        if r is not None and (r.get("actionTiming") or {}).get("text") != txt:
            P.append(("TEMPORAL", f"{a}: actionTiming {(r.get('actionTiming') or {}).get('text')!r}, expected {txt!r}"))
    for a, txt in TEMPORAL_CONDS.items():
        r = by.get(ids.get(a))
        if r is not None and not any(txt in c["text"] and c["temporal"] for c in r["conditions"]):
            P.append(("TEMPORAL", f"{a}: no temporal condition with {txt!r}"))
    # groups: sizes and shared conditions on every member (omission members carry none)
    gs = {}
    for r in recs:
        if r.get("group"):
            gs.setdefault(r["group"].split("-")[1], []).append(r)
    if {g: len(m) for g, m in gs.items()} != GROUP_SIZES:
        P.append(("GROUP", f"group sizes {dict(sorted((g, len(m)) for g, m in gs.items()))}"))
    for g in d["groups"]:
        for m in gs.get(g["id"].split("-")[1], []):
            if m["provenance"] == "unstated-clinical":
                continue
            have = {(c["source"]["lines"][0], c["source"]["excerpt"]) for c in m["conditions"]}
            for s in g["shared"]:
                if (s["lines"][0], s["excerpt"]) not in have:
                    P.append(("GROUP", f"{nm(m['id'])} ({g['id']}) lacks shared {s['excerpt']!r}"))
    # V6 counts: edges, participating records and patterns (certain and reading-dependent) kept apart
    rel_counts = {}
    for r in recs:
        for x in r.get("relations", []):
            rel_counts[x["type"]] = rel_counts.get(x["type"], 0) + 1
    restating = {r["id"] for r in recs if any(x["type"] == "restates" for x in r.get("relations", []))}
    got = {"records": len(recs), "distinct": len(recs) - len(restating), "conditions": sum(len(r["conditions"]) for r in recs),
           "groups": len(d["groups"]), "ambiguities": sum(len(r.get("ambiguities", [])) for r in recs),
           "structural": sum(1 for r in recs for a in r.get("ambiguities", [])
                             if any({"logic", "absent", "unconditional"} & set(x) for x in a["readings"])),
           "omissions": sum(1 for r in recs if r["provenance"] == "unstated-clinical")}
    for k in COUNTS:
        if got[k] != COUNTS[k]:
            P.append(("COUNT", f"{k}: {got[k]}, expected {COUNTS[k]}"))
    if rel_counts != REL_COUNTS:
        P.append(("COUNT", f"relations {dict(sorted(rel_counts.items()))}, expected {REL_COUNTS}"))
    pats, rdp = {}, {}
    for r in recs:
        for p in r["patterns"]:
            pats[p] = pats.get(p, 0) + 1
        for p in r.get("readingDependentPatterns", []):
            rdp[p] = rdp.get(p, 0) + 1
    want_p = dict(PATTERNS, **(claims or {}))
    if pats != want_p:
        P.append(("COUNT", f"patterns differ from report: {sorted(set(pats.items()) ^ set(want_p.items()))}"))
    if rdp != READING_DEPENDENT:
        P.append(("COUNT", f"reading-dependent patterns {dict(sorted(rdp.items()))}"))
    for p, (t, side) in DERIVED.items():  # pattern records = participating records, whatever the edge count
        part = {r["id"] for r in recs for x in r.get("relations", []) if x["type"] == t}
        if side == "both":
            part |= {x["target"] for r in recs for x in r.get("relations", []) if x["type"] == t}
        holders = {r["id"] for r in recs if p in r["patterns"]}
        if part != holders:
            P.append(("COUNT", f"{p}: {len(holders)} records, {len(part)} participate in {t}"))
    if want_p.get("conditional-follow-up") == rel_counts.get("follows"):
        P.append(("COUNT", "conditional-follow-up records reported equal to follows edges (edges counted as records)"))
    return P


def checker(d, path=None):
    """Run the locked checker on a temporary copy; its exit status must agree with its RESULT line."""
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, NAME)
        with open(p, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        cp = subprocess.run([sys.executable, "-I", path or CHECKER, p], capture_output=True, text=True)
    out = cp.stdout
    codes = sorted({w for line in out.splitlines() for w in line.split() if w.startswith("E-") and w[2:].isupper()})
    has_pass, has_fail = "RESULT: pass" in out, "RESULT: fail" in out
    if has_pass == has_fail or has_pass != (cp.returncode == 0):
        raise CheckerDisagreement(f"checker exit status {cp.returncode} disagrees with its output (pass line {has_pass}, fail line {has_fail})")
    return ("pass" if has_pass else "fail"), codes


# ---- mutations (deep copies). Every helper raises if its target is missing; a setup error is never a detection.
def rec(d, rid):
    hits = [r for r in d["requirements"] if r["id"] == "CHTN-" + rid]
    if len(hits) != 1:
        raise LookupError(f"mutation target {rid}: {len(hits)} records")
    return hits[0]


def rels(d, rid, f):
    r = rec(d, rid); r["relations"] = f(r["relations"])


def cond(d, rid, sub, **kw):
    cs = [c for c in rec(d, rid)["conditions"] if sub in c["text"]]
    if not cs:
        raise LookupError(f"{rid}: no condition {sub!r}")
    for c in cs:
        c.update(kw)


def amb_logic(d, rid, f):
    a = next(a for a in rec(d, rid)["ambiguities"] if any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"]))
    f(a["readings"])


def drop_amb(d, rid, logic):
    r = rec(d, rid)
    r["ambiguities"] = [a for a in r["ambiguities"] if not any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"])]
    if not r["ambiguities"]:
        r.pop("ambiguities")
    r["logic"] = logic


def f_shared(d):  # R079 loses its row's shared condition
    r = rec(d, "R079"); r["conditions"] = [c for c in r["conditions"] if "stable" not in c["text"]]; r.pop("logic", None)


def pat(d, rid, add=None, drop=None):
    r = rec(d, rid)
    if drop:
        r["patterns"] = [p for p in r["patterns"] if p != drop]
    if add and add not in r["patterns"]:
        r["patterns"].append(add)


def drop_later(d, rid, logic):  # restore the submitted fixed-time guard (F1)
    r = rec(d, rid)
    r["conditions"] = [c for c in r["conditions"] if "presenting later" not in c["text"]]
    r["logic"] = logic


def statement(d, rid, old, new):
    r = rec(d, rid)
    if old not in r["statement"]:
        raise LookupError(f"{rid}: statement lacks {old!r}")
    r["statement"] = r["statement"].replace(old, new)


def alert_record(d, timing="IMMEDIATE", words="immediately"):
    """The submitted R236 (6018c78), rebuilt from its submitted fields; optionally with another timing (counterexample A)."""
    base = rec(d, "R237")
    r = copy.deepcopy(base)
    r.update(id="CHTN-R236", statement=f"CDS #3: discontinue the ACE inhibitor or ARB {words} (medication discontinuation alert).",
             source=dict(base["source"], excerpt="IMMEDIATE medication discontinuation alert"),
             actionTiming={"text": timing, "source": {"lines": [594, 594], "excerpt": "IMMEDIATE"}},
             relations=[{"type": "refines", "target": "CHTN-R056", "note": "the same discontinuation"},
                        {"type": "refines", "target": "CHTN-R060", "note": "the same discontinuation"}],
             patterns=["conjunctions-alternatives", "temporal-conditions", "completion-of-earlier-actions"])
    r.pop("notes", None)
    i = d["requirements"].index(base)
    d["requirements"].insert(i, r)


def conflict(d, a, b, add=True):
    if add:
        rels(d, a, lambda xs: xs + [{"type": "conflicts-with", "target": "CHTN-" + b}])
        pat(d, a, add="conflicting-recommendations"); pat(d, b, add="conflicting-recommendations")
    else:
        rels(d, a, lambda xs: [x for x in xs if not (x["type"] == "conflicts-with" and x["target"] == "CHTN-" + b)])
        pat(d, a, drop="conflicting-recommendations"); pat(d, b, drop="conflicting-recommendations")


def consider_mandatory(d):  # C3: R241 'consider' recorded as an instruction
    r = rec(d, "R241")
    r.update(modality="instructed", modalityCue=None, statement="CDS #4: order biweekly growth ultrasounds (CPT 76816).",
             logic="c1 and c2 and not c3")
    r["conditions"] = [c for c in r["conditions"] if c["role"] != "judgment"]
    pat(d, "R241", drop="provider-judgment")


def redirect(d, rid, t, old, new):
    rels(d, rid, lambda xs: [dict(x, target="CHTN-" + new) if x["type"] == t and x["target"] == "CHTN-" + old else x for x in xs])


# (id, area, mutation, intended category, function, evidence substring or None). Original faults 1-26 keep their purpose.
FAULTS = [
 ("1", "slash", "R034 '/' fixed to 'and' (connective ambiguity removed)", "TRUTH", lambda d: drop_amb(d, "R034", "c1 and c2"), None),
 ("2", "qualifier", "R002 reading (a) loses 'diagnosed before 20 weeks'", "TRUTH",
  lambda d: amb_logic(d, "R002", lambda rs: rs[0].update(logic="(c1 or c2) and c3 and c4")), None),
 ("3", "boundary", "R005 'SBP ≥160' becomes 'SBP >160'", "NUMERIC", lambda d: cond(d, "R005", "SBP", text="SBP >160 mmHg"), None),
 ("4", "boundary", "R160 '<12' becomes '≤12' (the exact-12 omission disappears)", "NUMERIC",
  lambda d: cond(d, "R160", "respiratory", text="respiratory rate ≤12 breaths/minute"), None),
 ("5", "boundary", "R216 'ASCVD risk ≥10%' becomes '>10%'", "NUMERIC", lambda d: cond(d, "R216", "ASCVD", text="10-year ASCVD risk >10%"), None),
 ("6", "guard", "R105 drops 'not c5' (baseline proteinuria) in every reading", "TRUTH",
  lambda d: amb_logic(d, "R105", lambda rs: [x.update(logic=x["logic"].replace(" and not c5", "")) for x in rs]), None),
 ("7", "qualifier", "R105 headache scope collapsed to 'governs both'", "TRUTH",
  lambda d: amb_logic(d, "R105", lambda rs: [x.update(logic=x["logic"].replace("(c17 or (c18 and c19))", "((c17 or c18) and c19)")) for x in rs]), None),
 ("8", "qualifier", "R115 'without severe features' fixed to govern both", "TRUTH", lambda d: drop_amb(d, "R115", "(c1 or c2) and not c3"), None),
 ("9", "existence", "R057 unconditional reading replaced by the condition", "EXIST",
  lambda d: amb_logic(d, "R057", lambda rs: (rs[1].pop("unconditional"), rs[1].update(logic="c1"))), None),
 ("10", "existence", "R142 absent reading replaced by a present reading", "EXIST",
  lambda d: amb_logic(d, "R142", lambda rs: (rs[1].pop("absent"), rs[1].update(logic="c1 and c2"))), None),
 ("11", "necessity", "R044 'only for' prerequisite recorded as indication", "POLARITY", lambda d: cond(d, "R044", "acute", role="indication"), None),
 ("12", "polarity", "R055 trimester exclusion recorded as indication", "POLARITY", lambda d: cond(d, "R055", "trimester", role="indication"), None),
 ("13", "alternatives", "R058 loses alternative-to R057", "ALT", lambda d: rels(d, "R058", lambda xs: [x for x in xs if x["type"] != "alternative-to"]), None),
 ("14", "alternatives", "R069 alternative-to R070 (not the first alternative)", "ALT",
  lambda d: redirect(d, "R069", "alternative-to", "R068", "R070"), None),
 ("15", "follows", "R075 loses its IV hydralazine producer", "FOLLOWS", lambda d: rels(d, "R075", lambda xs: [x for x in xs if x["target"] != "CHTN-R069"]), None),
 ("16", "follows", "direction reversed: R122 follows R123 instead of R123 follows R122", "FOLLOWS",
  lambda d: (rels(d, "R123", lambda xs: [x for x in xs if not (x["type"] == "follows" and x["target"] == "CHTN-R122")]),
             rels(d, "R122", lambda xs: xs + [{"type": "follows", "target": "CHTN-R123"}])), None),
 ("17", "omission", "R161 (exactly 12) loses about R159", "ABOUT", lambda d: rels(d, "R161", lambda xs: [x for x in xs if x["target"] != "CHTN-R159"]), None),
 ("18", "conflict", "R240 loses conflicts-with R108", "CONFLICT", lambda d: rels(d, "R240", lambda xs: [x for x in xs if x["type"] != "conflicts-with"]), None),
 ("19", "identity", "R106 (classification) refines R125 (Doppler surveillance)", "IDENTITY",
  lambda d: rels(d, "R106", lambda xs: [{"type": "refines", "target": "CHTN-R125"}]), None),
 ("20", "dependency", "R168 depends-on R066 (category applies under one 402 reading only)", "DEP",
  lambda d: rels(d, "R168", lambda xs: xs + [{"type": "depends-on", "target": "CHTN-R066"}]), None),
 ("21", "dependency", "R155 (magnesium) loses depends-on R009 (superimposed preeclampsia)", "DEP",
  lambda d: rels(d, "R155", lambda xs: [x for x in xs if x["target"] != "CHTN-R009"]), None),
 ("22", "group", "R079 loses its row's shared condition", "GROUP", f_shared, None),
 ("23", "temporal", "R141 delivery window starts at 37 0/7", "TEMPORAL", lambda d: rec(d, "R141")["actionTiming"].update(text="37 0/7 to 39 6/7 weeks"), None),
 ("24", "temporal", "R066 '≥15 minutes' becomes '≥10 minutes'", "NUMERIC", lambda d: cond(d, "R066", "minutes", text="for ≥10 minutes"), None),
 ("25", "count", "report conditional-follow-up = 12 records (the follows edge count)", "COUNT", lambda d: {"conditional-follow-up": 12}, None),
 ("26", "modality", "R223 'should trigger' recorded as required", "ANCHOR", lambda d: rec(d, "R223").update(modality="required"), None),
 # repair 1: branch controls (F1)
 ("B1", "branch", "restore the submitted R146 guard (no 'presenting later')", "BRANCH", lambda d: drop_later(d, "R146", "c1 and not c2"), "348: both branches apply"),
 ("B2", "branch", "restore the submitted R148 guard", "BRANCH", lambda d: drop_later(d, "R148", "c1 and not c2"), "349: both branches apply"),
 ("B3", "branch", "restore the submitted R150 guard", "BRANCH", lambda d: drop_later(d, "R150", "c1 and c2 and c3"), "350: both branches apply"),
 ("B4", "branch", "reverse the later-presentation guard of R147", "BRANCH",
  lambda d: rec(d, "R147").update(logic="(c1 and not c2) and not c3"), "CHTN-R147 polarity"),
 ("B5", "branch", "R151 loses its population restriction 'stable'", "BRANCH",
  lambda d: rec(d, "R151").update(logic="(c1 and c2) and c4"), "350: a branch applies outside the population"),
 ("B6", "branch", "R147 logic lets both branches apply ('or')", "BRANCH",
  lambda d: rec(d, "R147").update(logic="(c1 and not c2) or c3"), "348: both branches apply"),
 ("B7", "branch", "R151 copies the fixed guard: neither applies when presenting later", "BRANCH",
  lambda d: rec(d, "R151").update(logic="(c1 and c2 and c3) and not c4"), "350: neither branch applies"),
 ("B8", "branch", "R147 bound becomes 'later than 36 0/7 weeks'", "BRANCH",
  lambda d: cond(d, "R147", "presenting later", text="presenting later than 36 0/7 weeks"), "CHTN-R147 boundary"),
 # action controls (F2, counterexample A and B)
 ("A1", "action", "restore the submitted R236 (discontinuation, refines R056/R060)", "ACTION", lambda d: alert_record(d), "594: CHTN-R236"),
 ("A2", "action", "R236 restored with 'immediately' -> 'at the next visit' (counterexample A)", "ACTION",
  lambda d: alert_record(d, "at the next visit", "at the next visit"), "'at the next visit' is not in its own excerpt"),
 ("A3", "action", "R237 (switch) refines R056 (discontinue)", "REFINES",
  lambda d: rels(d, "R237", lambda xs: xs + [{"type": "refines", "target": "CHTN-R056"}]), "unexpected refines CHTN-R237@594 -> CHTN-R056@201"),
 ("A4", "action", "R232 education replaced by the action it describes", "ACTION",
  lambda d: statement(d, "R232", "educate patient to continue (aspirin)", "continue aspirin"), "lost the action 'educate patient to continue'"),
 ("A5", "qualifier", "R112 statement drops 'individualized' (counterexample B)", "QUALIFIER",
  lambda d: statement(d, "R112", "individualized, ", ""), "CHTN-R112 statement lost 'individualized'"),
 ("A6", "qualifier", "R113 (paired BPP alternative) drops 'individualized'", "QUALIFIER",
  lambda d: statement(d, "R113", "individualized, ", ""), "CHTN-R113 statement lost 'individualized'"),
 # conflict controls (F3)
 ("C1", "conflict", "restore R241 conflicts-with R122 (with endpoint patterns)", "CONFLICT",
  lambda d: conflict(d, "R241", "R122"), "cds4_us conflicts-with gus322: cds4_us is an optional consideration"),
 ("C2", "conflict", "remove the justified R005 -> R004 conflict (with patterns)", "CONFLICT",
  lambda d: conflict(d, "R005", "R004", add=False), "missing ('conflicts-with', 'severe', 'mild')"),
 ("C3", "conflict", "R241 'consider' recorded as a mandatory order", "MODALITY", consider_mandatory,
  "599: CHTN-R241 'consider' recorded as instructed"),
 ("C4", "conflict", "the NST conflict attached to the BPP alternative R109", "CONFLICT",
  lambda d: (redirect(d, "R240", "conflicts-with", "R108", "R109"), pat(d, "R108", drop="conflicting-recommendations"),
             pat(d, "R109", add="conflicting-recommendations")), "unexpected ('conflicts-with', 'cds4_nst', 'bpp307')"),
 ("C5", "conflict", "obsolete conflicting-recommendations pattern left on R122", "CONFLICT",
  lambda d: pat(d, "R122", add="conflicting-recommendations"), "pattern conflicting-recommendations on gus322"),
 # refinement controls (F4 and the audit)
 ("R1", "refines", "restore R035 refines R034 (goal -> threshold)", "REFINES",
  lambda d: rels(d, "R035", lambda xs: xs + [{"type": "refines", "target": "CHTN-R034"}]), "unexpected refines CHTN-R035@143 -> CHTN-R034@142"),
 ("R2", "refines", "remove the goal -> goal refinement R235 -> R035", "REFINES",
  lambda d: rels(d, "R235", lambda xs: [x for x in xs if x["type"] != "refines"]), "missing refines CHTN-R235@589 -> CHTN-R035@143"),
 ("R3", "refines", "remove the initiation -> initiation refinement R184 -> R034", "REFINES",
  lambda d: rels(d, "R184", lambda xs: [x for x in xs if x["type"] != "refines"]), "missing refines CHTN-R184@429 -> CHTN-R034@142"),
 ("R4", "refines", "R057 (switch to labetalol) refines R036 (labetalol regimen)", "REFINES",
  lambda d: rels(d, "R057", lambda xs: xs + [{"type": "refines", "target": "CHTN-R036"}]), "unexpected refines CHTN-R057@201 -> CHTN-R036@149"),
 ("R5", "refines", "R110 (NST, 308) refines R109 (BPP, 307) instead of R108", "REFINES",
  lambda d: redirect(d, "R110", "refines", "R108", "R109"), "unexpected refines CHTN-R110@308 -> CHTN-R109@307"),
 ("R6", "refines", "reversed: R120 refines R123", "REFINES",
  lambda d: (rels(d, "R123", lambda xs: [x for x in xs if not (x["type"] == "refines" and x["target"] == "CHTN-R120")]),
             rels(d, "R120", lambda xs: xs + [{"type": "refines", "target": "CHTN-R123"}])), "unexpected refines CHTN-R120@318 -> CHTN-R123@323"),
]
CONTROLS = [("truth: T7 slash", FAULTS[0][4], "TRUTH"), ("numeric: R005", FAULTS[2][4], "NUMERIC"),
            ("existence: R142", FAULTS[9][4], "EXIST")]
# Evidence the strengthened verifier must give on the submitted records (6018c78), one per review finding.
ORIGINAL_EVIDENCE = {
 "F1": ["348: both branches apply", "349: both branches apply", "350: both branches apply"],
 "F2": ["594: CHTN-R236 records the alert or a discontinuation"],
 "F3": ["unexpected ('conflicts-with', 'cds4_us', 'gus322')", "cds4_us conflicts-with gus322: cds4_us is an optional consideration"],
 "F4": ["unexpected refines CHTN-R035@143 -> CHTN-R034@142"],
}


def run_fault(d, fid, area, what, cat, mut, ev):
    m = copy.deepcopy(d); before = json.dumps(m, sort_keys=True)
    try:
        claims = mut(m)
    except Exception as e:  # a broken setup is never a detection
        print(f"{fid} {area} {what} | SETUP ERROR {type(e).__name__}: {e} | NO"); return False
    claims = claims if isinstance(claims, dict) else None
    if json.dumps(m, sort_keys=True) == before and not claims:
        print(f"{fid} {area} {what} | mutation had no effect | NO"); return False
    try:
        st2, codes2 = checker(m)
        probs = verify(m, claims)
    except Exception as e:
        print(f"{fid} {area} {what} | CRASH {type(e).__name__}: {e} | NO"); return False
    cats = sorted({c for c, _ in probs})
    hit = [msg for c, msg in probs if c == cat and (ev is None or ev in msg)]
    print(f"{fid} {area} {what} | {cat} | checker {st2} {codes2} | {cats} | {'yes' if hit else 'NO'}")
    if hit and ev:
        print(f"     evidence: {hit[0][:150]}")
    return bool(hit)


def verifier_controls(d):
    """Each control breaks the input or the verifier's own expectations; it must fail for the intended reason."""
    ok = 0; n = 0

    def expect(label, probs, cat, ev):
        nonlocal ok, n
        n += 1
        hit = [m for c, m in probs if c == cat and ev in m]
        print(f"verifier control {label}: {'fails as intended' if hit else 'MISSED'}" + (f" ({hit[0][:110]})" if hit else ""))
        ok += bool(hit)

    m = copy.deepcopy(d); m["requirements"].remove(rec(m, "R237"))
    expect("1 missing expected record (R237 deleted)", verify(m), "ANCHOR", "cds3_lab: 0 records")
    m = copy.deepcopy(d); redirect(m, "R238", "alternative-to", "R237", "R239")
    expect("2 incorrect relationship target (R238 alternative-to R239)", verify(m), "ALT", "unexpected ('alternative-to', 'cds3_nif', 'cds3_cou')")
    with tempfile.TemporaryDirectory() as t:
        cases = [("3a checker missing (exit 2, no RESULT line)", os.path.join(t, "missing.py"), "disagree"),
                 ("3b checker says pass but exits 1", os.path.join(t, "lie.py"), "disagree"),
                 ("3c checker exits 0 without a RESULT line", os.path.join(t, "silent.py"), "disagree")]
        open(cases[1][1], "w").write("import sys\nprint('RESULT: pass (0 problems)')\nsys.exit(1)\n")
        open(cases[2][1], "w").write("print('nothing')\n")
        for label, path, want in cases:
            n += 1
            try:
                st, _ = checker(d, path); got = st
            except CheckerDisagreement:
                got = "disagree"
            print(f"verifier control {label}: {'fails as intended' if got == want else 'MISSED'} ({got})")
            ok += got == want
    m = copy.deepcopy(d); cond(m, "R146", "gestational", text="xyz")
    expect("4a invalid oracle input (unmapped condition text)", verify(m), "BRANCH", "no concept for condition 'xyz'")
    m = copy.deepcopy(d); rec(m, "R147")["logic"] = "c1 and and c3"
    expect("4b invalid oracle input (malformed logic)", verify(m), "BRANCH", "348: oracle error")
    saved = SPEC["REFINES"]
    SPEC["REFINES"] = [e for e in saved if e != ((589, "<140/90 mmhg."), (143, "antihypertensive"))]
    try:
        expect("5 removed required expectation (goal -> goal edge dropped from the spec)", verify(d), "REFINES",
               "unexpected refines CHTN-R235@589 -> CHTN-R035@143")
    finally:
        SPEC["REFINES"] = saved
    SPEC["CASES"] = [c if c[0] != "T8" else (c[0], c[1], c[2], c[3], [True, False]) for c in CASES]
    try:
        expect("6 deliberately incorrect expected result (T8)", verify(d), "TRUTH", "T8 thr")
    finally:
        SPEC["CASES"] = None
    return ok == n


def original(sha):
    """Run on the submitted records at SHA; require identifiable evidence for F1-F4."""
    top = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True)
    if top.returncode != 0:
        print("--original needs a git checkout"); return False
    rel = os.path.relpath(os.path.abspath(REL_RECORDS), top.stdout.strip())
    cp = subprocess.run(["git", "show", f"{sha}:{rel}"], capture_output=True, text=True)
    if cp.returncode != 0:
        print(f"git show {sha}:{rel} failed: {cp.stderr.strip()}"); return False
    d0 = json.loads(cp.stdout)
    st, codes = checker(d0); probs = verify(d0)
    print(f"original records {sha}: checker {st} {codes}; semantic problems {len(probs)}; categories {sorted({c for c, _ in probs})}")
    good = True
    for f, evs in ORIGINAL_EVIDENCE.items():
        for ev in evs:
            hit = [f"{c}: {m}" for c, m in probs if ev in m]
            print(f"  {f}: {'rejected' if hit else 'NOT REJECTED'}: {hit[0][:160] if hit else ev}")
            good &= bool(hit)
    return good


def main():
    d = json.load(open(RECORDS, encoding="utf-8"))
    bad = 0
    st, codes = checker(d); probs = verify(d)
    print(f"positive control (records under test): checker {st} {codes}; semantic problems {len(probs)}")
    for p in probs:
        print("   ", p)
    bad += st != "pass" or bool(probs)
    print(f"truth cases {len(CASES) + len(CLASSIFY)}; numeric rows {sum(len(r) for *_, r in NUMERIC)}; timing {len(TIMING)}; "
          f"anchors {len(A)}; branch pairs {len(BRANCHES)}; refines inventory {len(REFINES)}; qualifier rows {len(QUAL)}")
    for label, mut, cat in CONTROLS:
        m = copy.deepcopy(d); mut(m); cats = {c for c, _ in verify(m)}
        print(f"negative control {label}: semantic {sorted(cats)} -> {'caught' if cat in cats else 'MISSED'}")
        bad += cat not in cats
    bad += not verifier_controls(d)
    if "--faults" in sys.argv:
        print("fault | intended | checker | semantic categories | detected")
        for f in FAULTS:
            bad += not run_fault(d, *f)
        st, codes = checker(d); probs = verify(d)
        print(f"positive control after faults: checker {st} {codes}; semantic problems {len(probs)}")
        bad += st != "pass" or bool(probs)
    if "--original" in sys.argv:
        bad += not original(sys.argv[sys.argv.index("--original") + 1])
    print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
    sys.exit(1 if bad else 0)


main()
```

### 22.10 Verification results (repair 1)

Output of the run above on the repaired records. It covers:
- the positive control;
- the 3 negative controls;
- the 9 verifier failure-control runs (six categories; control 3 has three cases: a missing checker, a checker whose exit status contradicts its RESULT line, and a checker with no RESULT line);
- all 51 faults: 26 original, which keep their targets and purpose, plus 25 for the repair, each with the checker result, the semantic categories and the evidence;
- the positive control after the faults;
- the original-records mode.

```
positive control (records under test): checker pass []; semantic problems 0
truth cases 32; numeric rows 72; timing 17; anchors 117; branch pairs 3; refines inventory 100; qualifier rows 35
negative control truth: T7 slash: semantic ['COUNT', 'TRUTH'] -> caught
negative control numeric: R005: semantic ['CONFLICT', 'NUMERIC', 'TRUTH'] -> caught
negative control existence: R142: semantic ['EXIST', 'TRUTH'] -> caught
verifier control 1 missing expected record (R237 deleted): fails as intended (cds3_lab: 0 records at line 594 with 'switch to labetalol (' (instructed))
verifier control 2 incorrect relationship target (R238 alternative-to R239): fails as intended (unexpected ('alternative-to', 'cds3_nif', 'cds3_cou'))
verifier control 3a checker missing (exit 2, no RESULT line): fails as intended (disagree)
verifier control 3b checker says pass but exits 1: fails as intended (disagree)
verifier control 3c checker exits 0 without a RESULT line: fails as intended (disagree)
verifier control 4a invalid oracle input (unmapped condition text): fails as intended (348: oracle error CHTN-R146: no concept for condition 'xyz')
verifier control 4b invalid oracle input (malformed logic): fails as intended (348: oracle error expected an operand, found 'and' in 'c1 and and c3')
verifier control 5 removed required expectation (goal -> goal edge dropped from the spec): fails as intended (unexpected refines CHTN-R235@589 -> CHTN-R035@143)
verifier control 6 deliberately incorrect expected result (T8): fails as intended (T8 thr: [True, True], expected [True, False])
fault | intended | checker | semantic categories | detected
1 slash R034 '/' fixed to 'and' (connective ambiguity removed) | TRUTH | checker fail ['E-PATTERN'] | ['COUNT', 'TRUTH'] | yes
2 qualifier R002 reading (a) loses 'diagnosed before 20 weeks' | TRUTH | checker fail ['E-PATTERN'] | ['TRUTH'] | yes
3 boundary R005 'SBP ≥160' becomes 'SBP >160' | NUMERIC | checker pass [] | ['CONFLICT', 'NUMERIC', 'TRUTH'] | yes
4 boundary R160 '<12' becomes '≤12' (the exact-12 omission disappears) | NUMERIC | checker pass [] | ['NUMERIC'] | yes
5 boundary R216 'ASCVD risk ≥10%' becomes '>10%' | NUMERIC | checker pass [] | ['NUMERIC'] | yes
6 guard R105 drops 'not c5' (baseline proteinuria) in every reading | TRUTH | checker fail ['E-LOGIC'] | ['TRUTH'] | yes
7 qualifier R105 headache scope collapsed to 'governs both' | TRUTH | checker fail ['E-AMBIG'] | ['TRUTH'] | yes
8 qualifier R115 'without severe features' fixed to govern both | TRUTH | checker pass [] | ['COUNT', 'TRUTH'] | yes
9 existence R057 unconditional reading replaced by the condition | EXIST | checker fail ['E-AMBIG'] | ['EXIST', 'TRUTH'] | yes
10 existence R142 absent reading replaced by a present reading | EXIST | checker fail ['E-GROUP', 'E-PATTERN'] | ['EXIST', 'TRUTH'] | yes
11 necessity R044 'only for' prerequisite recorded as indication | POLARITY | checker fail ['E-PATTERN'] | ['POLARITY', 'TRUTH'] | yes
12 polarity R055 trimester exclusion recorded as indication | POLARITY | checker fail ['E-PATTERN'] | ['POLARITY'] | yes
13 alternatives R058 loses alternative-to R057 | ALT | checker fail ['E-PATTERN'] | ['ALT', 'COUNT'] | yes
14 alternatives R069 alternative-to R070 (not the first alternative) | ALT | checker pass [] | ['ALT'] | yes
15 follows R075 loses its IV hydralazine producer | FOLLOWS | checker pass [] | ['COUNT', 'FOLLOWS'] | yes
16 follows direction reversed: R122 follows R123 instead of R123 follows R122 | FOLLOWS | checker fail ['E-PATTERN'] | ['COUNT', 'FOLLOWS'] | yes
17 omission R161 (exactly 12) loses about R159 | ABOUT | checker pass [] | ['ABOUT', 'COUNT'] | yes
18 conflict R240 loses conflicts-with R108 | CONFLICT | checker fail ['E-PATTERN'] | ['CONFLICT', 'COUNT'] | yes
19 identity R106 (classification) refines R125 (Doppler surveillance) | IDENTITY | checker pass [] | ['IDENTITY', 'REFINES'] | yes
20 dependency R168 depends-on R066 (category applies under one 402 reading only) | DEP | checker fail ['E-PATTERN'] | ['COUNT', 'DEP'] | yes
21 dependency R155 (magnesium) loses depends-on R009 (superimposed preeclampsia) | DEP | checker pass [] | ['COUNT', 'DEP'] | yes
22 group R079 loses its row's shared condition | GROUP | checker fail ['E-GROUP', 'E-PATTERN'] | ['COUNT', 'GROUP'] | yes
23 temporal R141 delivery window starts at 37 0/7 | TEMPORAL | checker pass [] | ['ACTION', 'TEMPORAL'] | yes
24 temporal R066 '≥15 minutes' becomes '≥10 minutes' | NUMERIC | checker pass [] | ['NUMERIC', 'TEMPORAL', 'TRUTH'] | yes
25 count report conditional-follow-up = 12 records (the follows edge count) | COUNT | checker pass [] | ['COUNT'] | yes
26 modality R223 'should trigger' recorded as required | ANCHOR | checker pass [] | ['ANCHOR', 'FOLLOWS'] | yes
B1 branch restore the submitted R146 guard (no 'presenting later') | BRANCH | checker pass [] | ['BRANCH', 'COUNT'] | yes
     evidence: 348: both branches apply on 1 assignments (CHTN-R146, CHTN-R147)
B2 branch restore the submitted R148 guard | BRANCH | checker pass [] | ['BRANCH', 'COUNT'] | yes
     evidence: 349: both branches apply on 1 assignments (CHTN-R148, CHTN-R149)
B3 branch restore the submitted R150 guard | BRANCH | checker fail ['E-PATTERN'] | ['BRANCH', 'COUNT'] | yes
     evidence: 350: both branches apply on 1 assignments (CHTN-R150, CHTN-R151)
B4 branch reverse the later-presentation guard of R147 | BRANCH | checker fail ['E-POLARITY'] | ['BRANCH'] | yes
     evidence: 348: CHTN-R147 polarity on 'presenting later' is ([True], [False]), expected (False, True)
B5 branch R151 loses its population restriction 'stable' | BRANCH | checker fail ['E-LOGIC'] | ['BRANCH'] | yes
     evidence: 350: a branch applies outside the population on 1 assignments
B6 branch R147 logic lets both branches apply ('or') | BRANCH | checker fail ['E-PATTERN'] | ['BRANCH'] | yes
     evidence: 348: both branches apply on 1 assignments (CHTN-R146, CHTN-R147)
B7 branch R151 copies the fixed guard: neither applies when presenting later | BRANCH | checker fail ['E-POLARITY'] | ['BRANCH'] | yes
     evidence: 350: neither branch applies on 1 in-population assignments
B8 branch R147 bound becomes 'later than 36 0/7 weeks' | BRANCH | checker pass [] | ['BRANCH'] | yes
     evidence: 348: CHTN-R147 boundary 'later than 36 0/7 weeks' differs from the row's 37 0/7 weeks
A1 action restore the submitted R236 (discontinuation, refines R056/R060) | ACTION | checker pass [] | ['ACTION', 'COUNT', 'GROUP', 'REFINES'] | yes
     evidence: 594: CHTN-R236 records the alert or a discontinuation: 'CDS #3: discontinue the ACE inhibitor or ARB immediately (medication discontinuation alert).'
A2 action R236 restored with 'immediately' -> 'at the next visit' (counterexample A) | ACTION | checker pass [] | ['ACTION', 'COUNT', 'GROUP', 'REFINES'] | yes
     evidence: CHTN-R236: actionTiming 'at the next visit' is not in its own excerpt 'IMMEDIATE'
A3 action R237 (switch) refines R056 (discontinue) | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     evidence: unexpected refines CHTN-R237@594 -> CHTN-R056@201
A4 action R232 education replaced by the action it describes | ACTION | checker pass [] | ['ACTION', 'ANCHOR'] | yes
     evidence: 584 CHTN-R232: statement lost the action 'educate patient to continue': 'CDS #1: continue aspirin until delivery.'
A5 qualifier R112 statement drops 'individualized' (counterexample B) | QUALIFIER | checker pass [] | ['QUALIFIER'] | yes
     evidence: 309: CHTN-R112 statement lost 'individualized'
A6 qualifier R113 (paired BPP alternative) drops 'individualized' | QUALIFIER | checker pass [] | ['QUALIFIER'] | yes
     evidence: 309: CHTN-R113 statement lost 'individualized'
C1 conflict restore R241 conflicts-with R122 (with endpoint patterns) | CONFLICT | checker pass [] | ['CONFLICT', 'COUNT'] | yes
     evidence: cds4_us conflicts-with gus322: cds4_us is an optional consideration
C2 conflict remove the justified R005 -> R004 conflict (with patterns) | CONFLICT | checker pass [] | ['CONFLICT', 'COUNT'] | yes
     evidence: missing ('conflicts-with', 'severe', 'mild')
C3 conflict R241 'consider' recorded as a mandatory order | MODALITY | checker pass [] | ['ACTION', 'ANCHOR', 'COUNT', 'MODALITY', 'QUALIFIER', 'REFINES'] | yes
     evidence: 599: CHTN-R241 'consider' recorded as instructed without a judgment condition
C4 conflict the NST conflict attached to the BPP alternative R109 | CONFLICT | checker pass [] | ['CONFLICT'] | yes
     evidence: unexpected ('conflicts-with', 'cds4_nst', 'bpp307')
C5 conflict obsolete conflicting-recommendations pattern left on R122 | CONFLICT | checker fail ['E-PATTERN'] | ['CONFLICT', 'COUNT'] | yes
     evidence: pattern conflicting-recommendations on gus322 does not match conflict endpoints
R1 refines restore R035 refines R034 (goal -> threshold) | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     evidence: unexpected refines CHTN-R035@143 -> CHTN-R034@142
R2 refines remove the goal -> goal refinement R235 -> R035 | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     evidence: missing refines CHTN-R235@589 -> CHTN-R035@143
R3 refines remove the initiation -> initiation refinement R184 -> R034 | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     evidence: missing refines CHTN-R184@429 -> CHTN-R034@142
R4 refines R057 (switch to labetalol) refines R036 (labetalol regimen) | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     evidence: unexpected refines CHTN-R057@201 -> CHTN-R036@149
R5 refines R110 (NST, 308) refines R109 (BPP, 307) instead of R108 | REFINES | checker pass [] | ['REFINES'] | yes
     evidence: unexpected refines CHTN-R110@308 -> CHTN-R109@307
R6 refines reversed: R120 refines R123 | REFINES | checker pass [] | ['REFINES'] | yes
     evidence: unexpected refines CHTN-R120@318 -> CHTN-R123@323
positive control after faults: checker pass []; semantic problems 0
original records 6018c78: checker pass []; semantic problems 66; categories ['ACTION', 'ANCHOR', 'BRANCH', 'CONFLICT', 'COUNT', 'GROUP', 'QUALIFIER', 'REFINES']
  F1: rejected: BRANCH: 348: both branches apply on 1 assignments (CHTN-R146, CHTN-R147)
  F1: rejected: BRANCH: 349: both branches apply on 1 assignments (CHTN-R148, CHTN-R149)
  F1: rejected: BRANCH: 350: both branches apply on 1 assignments (CHTN-R150, CHTN-R151)
  F2: rejected: ACTION: 594: CHTN-R236 records the alert or a discontinuation: 'CDS #3: discontinue the ACE inhibitor or ARB immediately (medication discontinuation alert).'
  F3: rejected: CONFLICT: unexpected ('conflicts-with', 'cds4_us', 'gus322')
  F3: rejected: CONFLICT: cds4_us conflicts-with gus322: cds4_us is an optional consideration
  F4: rejected: REFINES: unexpected refines CHTN-R035@143 -> CHTN-R034@142
RESULT: pass
```

Summary:
- **Faults.** 51/51 detected in the intended category with the intended evidence. 32 of them pass the locked checker: 13 of the original 26 and 19 of the 25 new.
- **Original faults.** No target became inapplicable, and none targeted R236. Fault 14 now uses the `redirect` helper, the same mutation. Fault 16 removes only R123's `follows` to R122, which was its only relation to R122, so the mutation is identical. Fault 19 is now also reported by V4.
- **Original records.** Against `6018c78`, the strengthened verifier rejects all four findings with identifiable evidence, not a count: BRANCH "both branches apply" at 348, 349 and 350; ACTION "594: CHTN-R236 records the alert or a discontinuation"; CONFLICT "unexpected ('conflicts-with', 'cds4_us', 'gus322')" and "optional consideration"; REFINES "unexpected refines CHTN-R035@143 -> CHTN-R034@142".
- **`-O` run.** Identical output.

Batch controls on the repaired records (`check-batches.py --controls`):

```
PASS: unmodified copy (positive): exit 0, codes []
PASS: wrong document hash: exit 1, codes ['E-HASH'], expected E-HASH
PASS: excerpt not at its lines: exit 1, codes ['E-EXCERPT'], expected E-EXCERPT
PASS: coverage short of the last line: exit 1, codes ['E-COVER'], expected E-COVER
PASS: pattern not supported by the record: exit 1, codes ['E-PATTERN'], expected E-PATTERN
PASS: definitive logic beside structural readings: exit 1, codes ['E-AMBIG'], expected E-AMBIG
PASS: shared group condition dropped: exit 1, codes ['E-GROUP', 'E-LOGIC'], expected E-GROUP
PASS: modality evidence removed: exit 1, codes ['E-CUE'], expected E-CUE
controls: all applicable controls behaved as intended
```

### 22.11 Mechanical checks (repair 1)

| Command | Result |
|---|---|
| `python3 -I $C --corpus-hashes` | 10 OK; RESULT: pass (0 problems) |
| `python3 -I $C $R` (CHTN) | RESULT: pass (0 problems); summary §22.8 |
| `python3 -I $C` on GBS, hyperthyroidism, GDM, UTI, GERD records | each RESULT: pass (0 problems) |
| `python3 -I $C --self-test` | self-test: 180/180 controls behaved as intended |
| `python3 -I $B --controls $R` | controls: all applicable controls behaved as intended |
| `python3 -I $B` / `--self-test` / `--lifecycle` | 0 error(s) / all controls passed / all states passed |
| `python3 -I $B --next` | "continue K1b.5 (active claim)" before submission; "review K1b.5" after |
| `python3 -I $B --scope K1b.5 3991c3e22ec070cec05acecd5b31732f7dfbbd63 HEAD` | scope: 0 error(s) (rerun after the submission commit; see commit description) |
| `python3 -I $K/check-pack.py` / `--self-test` | 0 error(s) / all controls passed |
| `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problem(s) |
| `git diff --check`; `git diff --check 3991c3e HEAD` | clean |
| `bash .github/scripts/ppl-whitespace.sh` | PASS: no whitespace errors |
| §22.9 block, `-I` and `-O -I`, `--faults --original 6018c78` | RESULT: pass, exit 0 |
| corpus file | SHA-256 unchanged, 643 LF, 644 logical lines |

The package test suite is not run: this is documentation-only extraction work.

### 22.12 Remaining limitations and judgments to challenge

Judgments the reviewer should challenge:

1. **R236 excluded rather than recorded as "issue an IMMEDIATE medication discontinuation alert".**
   - The exclusion follows F6 (alert firing is not recorded) and PROTOCOL §2 (program-level implementation).
   - The rejected alternative would keep the alert wording and its timing, with no refines.
   - If the review prefers retention, the change is one record. The verifier's 594 inventory would change, and A1/A2 would still apply.
2. **Ordering and scheduling share action identity with the body instruction.**
   - Retained: R231→R029 (order aspirin / aspirin prophylaxis), R240→R108 (order NST / NST) and R242→R175 (schedule visit / visit).
   - An alert is excluded, because it directs nothing to happen to the patient.
   - R240↔R108's conflict rests on the same comparability. Treating ordering as a separate action would remove three refines, and it would also question that conflict.
3. **R240↔R108 is kept although a course through row 307's BPP branch avoids R108.**
   - The conflict is between the two records, and it sits on the NST alternative only.
   - On that branch, NST cannot be both weekly and twice weekly.
4. **The F1 complementary guard is recorded as an `exclusion` with `interpretation` provenance.**
   - Basis: the §6.1 "unless" form plus §5.1 rule 1's branch structure.
   - "Later" is read strictly, so presenting exactly at 37 0/7 or 34 0/7 selects the stated timing.
   - "At diagnosis" stays action timing.
5. **No complementary guard on R122 for FGR (323).** It is a separate bullet (§5.1 rule 6), and every 3 weeks satisfies both texts. It stays reported as F-FGR.
6. **Breastfeeding links.**
   - Removed: the 8 refines from the breastfeeding table to pregnancy regimens and contraindications.
   - Kept: R201→R055, because line 443 itself sets postpartum use against the pregnancy contraindication.
   - Kept: R200→R192, the same choice of enalapril.
7. **Titration and formulation links.** Titration→regimen (R037, R041, R047, R049) and formulation→regimen (R068→R039, R069→R050, R070→R044) are kept as the same regimen or use. §22.3 gives the basis.
8. **R184↔R034 is reported, not recorded.** R034 states no period, and R184 does not prohibit treatment below 150/100.

Limitations:
- **Executor-written verifier.** The repaired inventories (refines 100, conflicts 2, 594 actions) come from my audit, so this is not a second extraction. Its value is that every defect class the review found now fails a specific, reproducible check.
- **Refines locators.** The refines inventory locates records by line and statement words. A statement edit that removes those words is reported as a locator failure: still a failure, but less specific than "missing edge".
- **Unknown values.** The oracle is Boolean, so the unknown-presentation check is a two-completion enumeration, not three-valued evaluation.
- **Dependencies.** The rule is still wording-based, with named exceptions (§14.3).
- **Qualifiers.** Only the listed ones are checked.
- **What the checker can see.** The locked checker cannot see any of F1–F4. 32 of 51 faults pass it.
- **The §20 block.** It verifies the submitted records and fails on the repaired ones by design: anchors on rewritten statements, removed edges, new counts.
- **Scope.** No clinical validation. No K1a change. No owner decision needed. No blocker.

## 23. Repair 2 (2026-12-20)

Independent re-review target `2a27ac12a994fcb7b1a72261e11c1fad9002417c` ([review](../../reviews/K1b/K1b.5.md), round 2): changes-requested, R1 blocking, O1 optional (requested by the owner as part of this repair). Claim base `10f0a4c24d5ec13346ba602198572673680f5f7f`, claim `c5a08bf`. §§23.1–23.4 are committed before any record or verifier change. §13 and §§22.1–22.5 are unchanged.

### 23.1 Reproduction against the Repair 1 records (`2a27ac1`)

Both mutations were applied to temporary copies of the records; the tracked file was not touched. The verifier is the §22.9 block extracted from the artifact at `2a27ac1`, run with `--records <copy>`.

| Finding | Mutation (only) | Locked checker | §22.9 verifier |
|---|---|---|---|
| R1 | remove `CHTN-R242 → CHTN-R175` refines (R242 relations 1 → 0) | `RESULT: pass (0 problems)`, exit 0 | exit 1; 2 problems: `('REFINES', 'missing refines CHTN-R242@604 -> CHTN-R175@421')` and `('COUNT', "relations {… 'refines': 99}, expected {… 'refines': 100 …}")` |
| O1 | R146 statement `.replace(": 37 0/7 weeks", ": 38 0/7 weeks")`; only `statement` changes (structural diff: `[('CHTN-R146', 'statement')]`) | `RESULT: pass (0 problems)`, exit 0 | exit 0, `RESULT: pass`; 0 semantic problems |

O1 mutated statement: "Delivery timing, gestational hypertension without severe features, when not presenting later than 37 0/7 weeks: **38 0/7 weeks** ('37 0/7 weeks (or at diagnosis if presenting later)')." The guard ("when not presenting later than 37 0/7 weeks"), the quotation, `actionTiming` ("37 0/7 weeks"), the condition text and the citation still say 37 0/7, so V1's word checks (§22.9) all find the expected text somewhere in the statement and pass.

Why each layer missed or enforced it:
- **R1.** The checker does not judge action identity. §22.9's exact inventory *required* the edge, because §22.3 row 111 retained it as "VISIT" (scheduling as the plan-level means of providing the visit).
- **O1.** The checker does not read statements. V1 checks that words occur in the statement, not which timing the statement asserts.

Same-class check (R1): every refines edge whose source or target statement mentions scheduling, appointments, booking, arranging or referral. Only R242 → R175 is a scheduling-to-care edge; the other three hits (R068→R039, R168→R068, R200→R192) match only "preferred". The ordering edges R231→R029 and R240→R108 were accepted by the re-review and are not reopened.

### 23.2 Source-derived expected corrections

**R1 (lines 418–421, 602–604).** Line 421 is the requirement itself: an in-person office visit within 7–10 days postpartum (R175, required). Line 604 is a CDS ACTION: schedule a postpartum visit within 7–10 days (R242, instructed), fired when no follow-up appointment is scheduled (603). The actions differ in what completes them. Scheduling an appointment for day eight satisfies 604 and clears the 603 trigger, while the 421 visit is still outstanding and may be missed or cancelled; 604 does not even state an in-person modality. PROTOCOL §8.1 requires the same action for refines, so the edge is unsupported.
- Expected record change: remove the single `refines CHTN-R175` relation from R242. R242's relations become empty.
- R175 and R242 otherwise unchanged: statements, conditions (including R242's negated c3 "BP follow-up appointment scheduled within 7-10 days"), logic, timing, modality, patterns, group (G29, G40), citations, notes. R242's note does not mention R175, so it needs no change.
- No replacement edge. `follows` needs a stated completion order (PROTOCOL §8) and `depends-on` a condition read from another record; neither is stated by 604 or 421. The workflow relation (scheduling is how the alert tries to get the visit to happen) stays as prose in this section only.
- §22.3 row 111 ("retain") and §22.12 judgment 2's inclusion of R242→R175 are superseded by the re-review; the row stays in §22.3 as the record of the Repair 1 audit.

**O1 (lines 348–350).** Each fixed-time cell reads "<T> (or at diagnosis if presenting later)". Expected values, hand-written from the source and cross-checked at run time against the pinned source line:

| Line | Population (source cell) | Fixed timing (R146, R148, R150) | Later-presentation timing (R147, R149, R151) |
|---|---|---|---|
| 348 | Gestational hypertension without severe features | 37 0/7 weeks | at diagnosis |
| 349 | Preeclampsia without severe features | 37 0/7 weeks | at diagnosis |
| 350 | Preeclampsia with severe features (stable) | 34 0/7 weeks | at diagnosis |

The submitted statements are correct and do not change.

### 23.3 Predicted counts after repair

Only `refines` changes: 100 → 99. Everything else as at `2a27ac1`: 243 records (243 distinct), 508 conditions, 40 groups, 55 ambiguities (34 structural), 8 omissions, 5 absent and 4 unconditional records; depends-on 320, alternative-to 15, follows 12, about 17, conflicts-with 2, restates 0. Refines derives no pattern, so all definitive and reading-dependent pattern totals stay unchanged. Structural diff against `2a27ac1`: one record (R242), one field (`relations`), one removed relation.

### 23.4 Verification plan

Extend the §22.9 verifier (new block `python k1b5-verify-r2`, the r1 code plus these changes; not a rewrite):

1. **Inventory.** Drop `((604, '#5: schedule'), (421, 'hypertensive'))` from REFINES (100 → 99 entries) and set `refines` to 99. Exact-set comparison and duplicate detection stay.
2. **V7 asserted timing (O1).** For each of 348–350, locate the two records by source line and source excerpt (never by statement words or `actionTiming`). Parse each statement with one fixed pattern:
   - fixed: `Delivery timing, <population>, when not presenting later than <guard>: <asserted> ('<quotation>').`
   - later: `Delivery timing, <population>: <asserted> if presenting later (<reference>).`
   Then require separately: population = source cell; guard / reference = "later than" the fixed timing; quotation = the source cell; asserted = exactly one timing token and nothing else, equal to the expected value; `actionTiming` = expected value; asserted = `actionTiming`; the "presenting later" condition text = "presenting later than <fixed timing>". Report missing, multiple, malformed and wrong asserted timings with distinct messages. An unparseable statement is a failure, never a pass.
3. **Faults.** Rerun all 51. Add S1 (restore R242→R175 only), S2 (restore it and remove the valid R235→R035, so the refines total is unchanged), S3 (reversed: R175→R242), S4 (R242 follows R175), S4b (R242 depends-on R175), S5 (remove the accepted NST ordering edge R240→R108), and T1–T10 as listed in the repair assignment (T1 = the review's mutation). Each must be detected in its intended category with a specific evidence string; a setup error, no-effect mutation or crash is not a detection.
4. **Regression modes.** `--original 6018c78` keeps the F1–F4 evidence. New `--repair1 2a27ac1`: the Repair 1 records must fail with `unexpected refines CHTN-R242@604 -> CHTN-R175@421`, and every problem reported must be that edge or the refines count.
5. **Verifier-weakening experiments**, on temporary copies of the verifier's own source, each confirming the substitution happened exactly once:
   - remove the V7 call → T1 must escape (copy exits non-zero, T1 "NO");
   - weaken V7's comparison to "the expected timing appears in the statement" → T1 must escape;
   - reintroduce the R242→R175 inventory entry and the 100 count → the repaired records fail with `missing refines CHTN-R242@604 -> CHTN-R175@421` and S1 escapes.
6. Everything runs under `python3 -I` and `python3 -O -I` with identical output, from a clean clone.

### 23.5 Changes made (exact) and superseded claims

Structural JSON comparison of the repaired records against `2a27ac1` (same ids, same order, no document-level field changed):

| Record | Field | Change |
|---|---|---|
| CHTN-R242 | `relations` | removed `{"type": "refines", "target": "CHTN-R175", "note": "the same visit, scheduled by the alert"}`; relations now `[]` |

No other record and no other field changed:
- no condition, logic, statement, `actionTiming`, modality, cue, pattern, reading-dependent pattern, ambiguity, group, citation or note;
- no relation added.

R242's note does not mention R175 and stays as it was. R175 has no relations, as before. The corpus file is byte-identical (SHA-256 `15382949…77e4`, 643 LF, 644 logical lines).

**Relationship rationale (prose only, no edge).** The CDS #5 action at 604 is the system's way of getting the line-421 visit onto the calendar when the 603 trigger finds no appointment. That is a workflow link, not action identity:
- scheduling is complete when an appointment exists;
- the visit is complete when the patient is seen in person within 7–10 days.

An appointment for day eight satisfies 604 and clears 603 while 421 is still outstanding, and the appointment can be missed or cancelled. No `follows` edge is recorded, because no completion order is stated. No `depends-on` edge either, because neither record reads a condition the other states.

Superseded by this repair (the original text stays in place):

| Where | Claim | Now |
|---|---|---|
| §22.3 row 111 | R242 → R175 "VISIT … retain" | removed (re-review R1); the row stays as the Repair 1 audit record |
| §22.4, §22.6, §22.8, §22.10 output, §22.12 limitations, tracker Repair 1 entry | refines 100 | 99 |
| §22.12 judgment 2 | "Retained: … R242→R175 (schedule visit / visit)" | R231→R029 and R240→R108 retained (accepted by the re-review); R242→R175 removed |
| §5 relation table (row "R242 (604) refines R175 (421)") | the same visit, scheduled by the alert | no relation |
| §22.9 / §22.10 | verification block of record; 51 faults | §23.8 block `python k1b5-verify-r2`; 67 faults (§23.9). The §22.9 block requires the removed edge and now fails on the repaired records by design (`missing refines CHTN-R242@604 -> CHTN-R175@421`, refines 99 vs 100) |

### 23.6 Counts before and after

Repaired records (`check-records.py`):

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/Chronic_Hypertension_Pregnancy_Care_Pathway.json: 243 records (243 not restating), 508 conditions, 40 groups, 67 records with modalitySource
  record provenance: {'explicit': 219, 'interpretation': 16, 'unstated-clinical': 8}
  condition provenance: {'explicit': 476, 'interpretation': 32}
  patterns (records, certain): {'alternative-recommendations': 26, 'completion-of-earlier-actions': 19, 'conditional-follow-up': 8, 'conflicting-recommendations': 4, 'conjunctions-alternatives': 105, 'dependent-decisions': 87, 'exclusions-contraindications': 32, 'missing-source-information': 8, 'mixed-evidence-scope': 7, 'multiple-indications': 40, 'other': 37, 'provider-judgment': 9, 'repeated-assessment': 54, 'required-prerequisites': 2, 'temporal-conditions': 133}
  reading-dependent patterns (records): {'conjunctions-alternatives': 7, 'exclusions-contraindications': 2, 'mixed-evidence-scope': 2, 'multiple-indications': 10, 'temporal-conditions': 8}
  ambiguities by kind: {'connective (structural)': 7, 'enumeration (structural)': 9, 'modality': 4, 'qualifier-scope (structural)': 9, 'reference': 17, 'reference (structural)': 9}
  records absent under some reading (all their patterns reading-dependent): 5
RESULT: pass (0 problems)
```

| Measure | Repair 1 (`2a27ac1`) | Repair 2 |
|---|---|---|
| Records / distinct | 243 / 243 | 243 / 243 |
| Conditions / groups | 508 / 40 | 508 / 40 |
| Ambiguities (structural) / omissions | 55 (34) / 8 | 55 (34) / 8 |
| depends-on / refines / alternative-to / follows / about / conflicts-with / restates | 320 / 100 / 15 / 12 / 17 / 2 / 0 | 320 / **99** / 15 / 12 / 17 / 2 / 0 |
| Definitive and reading-dependent patterns | as §22.8 | unchanged (checker summary identical line for line) |

Recounted from the records (relation types counted directly) and from the checker. They equal the §23.3 predictions.

### 23.7 New semantic checks

**Updated refines inventory (V4).** It has 99 entries: the §22.9 list without `((604, '#5: schedule'), (421, 'hypertensive'))`, which is left as a comment in its place. The comparison is still an exact set, with duplicate detection.
- A restored R242 → R175 is reported as `unexpected refines CHTN-R242@604 -> CHTN-R175@421`.
- S2 shows this does not rely on the total: restoring the edge while removing a valid one leaves the refines count at 99, and the verifier still names the edge, with no COUNT problem.
- The accepted nearby edges stay required:
  - goal→goal R235→R035 (fault R2);
  - initiation→initiation R184→R034 (R3);
  - NST ordering R240→R108 (new S5);
  - the follow-up inventory (faults 15, 16, S4).

A main-run line also confirms that the line-604 scheduling record has no refines target.

**V7 asserted timing (O1).** For 348, 349 and 350:

1. **Expected values.** Hand-written: population, fixed timing (37 0/7, 37 0/7, 34 0/7 weeks), and "at diagnosis" for the later rows. The verifier re-reads the pinned source line and requires its first two cells to equal the expected population and "<T> (or at diagnosis if presenting later)". A typo in the expectations is therefore reported, not trusted.
2. **Locating.** Records are found by source line and source excerpt: "<population> | <T>" for the fixed record, "or at diagnosis if presenting later" for the later one. It never uses statement words or `actionTiming`, so a statement or timing mutation cannot move the check to another record or hide the record from it.
3. **Parsing.** One fixed pattern per row kind, with no general language parsing. A statement that does not fit is a failure.
   - fixed: `Delivery timing, <population>, when not presenting later than <guard>: <asserted> ('<quotation>').`
   - later: `Delivery timing, <population>: <asserted> if presenting later (<reference>).`
4. **Separate comparisons:**
   - population = source cell;
   - guard (fixed) / reference (later) = the fixed timing / "later than" it;
   - quotation = the source cell;
   - asserted clause = exactly one timing token and nothing else. Missing, multiple (contradictory) and malformed (extra words, a day fraction above 6/7, or no timing) each have their own message;
   - asserted = expected value (strict equality);
   - `actionTiming.text` = expected value;
   - asserted = `actionTiming.text`;
   - the "presenting later" condition text = "presenting later than <T>".

   A timing in the guard, reference or quotation is never taken as the asserted one.

### 23.8 Reproduction (self-contained verification code, repair 2)

From a clean checkout of the submission commit, at the repository root:

```bash
K=docs/superpowers/records/pathway-language/composition
T=$(mktemp -d)
python3 -I -c 'import re,sys; s=open(sys.argv[1],encoding="utf-8").read(); sys.stdout.write(re.search(r"```python k1b5-verify-r2\n(.*?)```", s, re.S).group(1))' "$K/artifacts/K1b/K1b.5.md" > "$T/k1b5_verify_r2.py"
python3 -I "$T/k1b5_verify_r2.py" "$K" --faults --original 6018c7818b696833de055857f4201181367767c5 --repair1 2a27ac12a994fcb7b1a72261e11c1fad9002417c > "$T/out.txt"; echo "exit $?"
python3 -O -I "$T/k1b5_verify_r2.py" "$K" --faults --original 6018c7818b696833de055857f4201181367767c5 --repair1 2a27ac12a994fcb7b1a72261e11c1fad9002417c > "$T/outO.txt"; echo "exit $?"
cmp "$T/out.txt" "$T/outO.txt" && tail -1 "$T/out.txt"
```

Expected:
- both runs exit 0 and their output is byte-identical;
- the last line is `RESULT: pass`.

Runtime is about 15 seconds.

Inputs:
- the standard library;
- the locked checker, run as a subprocess whose exit status must agree with its RESULT line;
- the accepted oracle;
- the pinned source file;
- `git show` for `--original` and `--repair1`.

Controls 7–9 write a modified copy of the verifier's own source to a temporary directory and run it as a subprocess. They check its exit status and require each text substitution to apply exactly once. No tracked file is written. Any of the following makes the run exit non-zero:
- a positive-control problem;
- a missed control;
- an undetected fault, a mutation with no effect, a setup error or a crash;
- a missing F1–F4 or R1 evidence line;
- a Repair 1 problem other than the R1 edge and its count.

The block is the §22.9 code with these changes only:
- header;
- REFINES entry and refines count;
- `v_asserted` and its call;
- `changed_fields`;
- faults S1–S5 and T1–T10;
- the WEAKEN controls;
- `at_commit` and `repair1`;
- `--fault-ids`;
- the R1 positive line.

```python k1b5-verify-r2
# K1b.5 repair 2 verification (chronic hypertension, CHTN): the repair 1 verifier (artifact 22.9) with the R1 inventory
# correction, V7 asserted timing, faults S1-S5/T1-T10, --repair1 and the verifier-weakening controls (artifact 23).
# Self-contained: needs only the repository (and git for --original / --repair1).
# usage: python3 -I k1b5_verify_r2.py K [--faults] [--records PATH] [--original SHA] [--repair1 SHA] [--fault-ids ID,...]
#   K = docs/superpowers/records/pathway-language/composition (relative to the repository root, run from the root)
# Exit 0 only if: the locked checker passes (exit status agreeing with its RESULT line); every semantic check holds;
# every negative control and verifier failure control fails for its intended reason; with --faults, every fault is detected
# in its intended category with its evidence, its mutation took effect, and positive controls pass before and after;
# with --original SHA, the submitted records at SHA are rejected with identifiable evidence for review findings F1-F4;
# with --repair1 SHA, the repair 1 records at SHA are rejected for the R242 -> R175 refinement and nothing else.
# --fault-ids runs only the positive control and the named faults (used by the verifier-weakening controls).
# No check uses `assert`, so `python3 -O` gives the same result.
import copy, importlib.util, json, os, re, subprocess, sys, tempfile

K = sys.argv[1]
NAME = "Chronic_Hypertension_Pregnancy_Care_Pathway.json"
REL_RECORDS = os.path.join(K, "artifacts", "K1", "records", NAME)
RECORDS = sys.argv[sys.argv.index("--records") + 1] if "--records" in sys.argv else REL_RECORDS
CHECKER = os.path.join(K, "artifacts", "K1", "check-records.py")
try:
    _spec = importlib.util.spec_from_file_location("logic_oracle", os.path.join(K, "artifacts", "K1a", "logic_oracle.py"))
    oracle = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(oracle)
except Exception as e:  # the accepted oracle is required; never continue without it
    print(f"cannot load the accepted oracle: {e}"); sys.exit(2)


class CheckerDisagreement(Exception):
    pass


# ---- Anchors, hand-written from the source: name -> (first cited line, words of the statement, modality).
A = {
 "def7": (7, "predates pregnancy", "definitional"), "def14": (14, "acog practice bulletin 203", "definitional"),
 "reclass": (14, "reclassified", "definitional"), "mild": (17, "mild (non-severe)", "definitional"),
 "severe": (18, "severe is sbp", "definitional"), "p_chtn": (23, "chronic hypertension: onset", "definitional"),
 "p_gh": (28, "gestational hypertension: onset", "definitional"), "p_pe": (33, "preeclampsia: onset", "definitional"),
 "p_si": (38, "superimposed preeclampsia: onset", "definitional"), "sevfeat": (42, "severe features (any single", "definitional"),
 "pcr77": (77, "protein:creatinine ratio", "required"), "u24": (78, "24-hour urine", "required"),
 "dip79": (79, "dipstick", "required"), "ecg": (82, "electrocardiogram", "recommended"), "sec_eval": (87, "comprehensive evaluation", "permitted"),
 "om_rf": (82, "does not state", "unspecified"), "echo": (83, "echocardiogram", "permitted"),
 "om_ls": (83, "does not state", "unspecified"), "asp_high": (103, "high-risk factors", "recommended"),
 "asp_mod": (111, "moderate-risk factors", "recommended"), "thr": (142, "initiation threshold", "recommended"),
 "goal": (143, "treatment goal", "recommended"), "nif_ir_ok": (164, "acceptable only", "permitted"),
 "ace_ci": (198, "ace inhibitors are contraindicated", "prohibited"), "ace_stop": (201, "discontinue", "instructed"),
 "ace_lab": (201, "switch to labetalol (", "instructed"), "ace_nif": (201, "switch to nifedipine (", "instructed"),
 "arb_stop": (207, "discontinue", "instructed"), "arb_sw": (207, "pregnancy-compatible", "instructed"),
 "nitro": (213, "nitroprusside", "prohibited"), "acute_def": (217, "definition", "definitional"),
 "admin": (218, "within 30-60 minutes", "required"), "lab_iv": (222, "iv labetalol", "recommended"),
 "hyd_iv": (228, "iv hydralazine", "permitted"), "nif_ir": (234, "oral nifedipine", "permitted"),
 "trans": (241, "transition to oral", "instructed"), "warn": (245, "warning signs", "required"),
 "edu247": (247, "educate all patients", "instructed"),
 "lab273_cr": (273, "serum creatinine", "instructed"), "lab274_cr": (274, "serum creatinine", "instructed"),
 "om_ctl": (309, "poorly controlled", "unspecified"), "d346": (346, "37 0/7 to 39 6/7", "recommended"), "om_lab": (273, "does not state", "unspecified"),
 "diag_si": (281, "diagnose superimposed", "instructed"), "pearl1": (299, "particularly diagnostic", "definitional"),
 "nst307": (307, "nst, start", "instructed"), "bpp307": (307, "bpp, start", "instructed"),
 "nst308": (308, "nst, start", "instructed"), "bpp308": (308, "bpp, start", "instructed"),
 "nst309": (309, "nst, start", "instructed"), "bpp309": (309, "bpp, start", "instructed"),
 "nst310": (310, "nst, start", "instructed"), "bpp310": (310, "bpp, start", "instructed"),
 "gus": (318, "serial third-trimester", "recommended"), "gus322": (322, "every 3-4 weeks", "instructed"),
 "gus323": (323, "growth restriction diagnosed", "instructed"), "dop331": (331, "weekly doppler", "instructed"),
 "dop331x": (331, "may extend", "permitted"), "del334": (334, "typically recommended", "recommended"),
 "ind334": (334, "individualize", "instructed"), "om_ep": (334, "early preterm", "unspecified"),
 "d345": (345, "38 0/7", "recommended"), "await345": (345, "await spontaneous", "instructed"),
 "d347": (347, "despite maximum", "recommended"), "om_del": (347, "does not state", "unspecified"),
 "d348": (348, "when not presenting later than 37 0/7 weeks", "recommended"),
 "d348L": (348, "at diagnosis if presenting later (later than", "recommended"),
 "d349": (349, "when not presenting later than 37 0/7 weeks", "recommended"),
 "d349L": (349, "at diagnosis if presenting later (later than", "recommended"),
 "d350": (350, "when not presenting later than 34 0/7 weeks", "recommended"),
 "d350L": (350, "at diagnosis if presenting later (later than", "recommended"), "imm_fet": (366, "fetal indications", "instructed"),
 "mg": (378, "magnesium sulfate for seizure", "instructed"), "mg_renal": (383, "renal adjustment", "instructed"),
 "dtr_tox": (390, "absent reflexes", "definitional"), "rr": (391, "maintain respiratory", "required"),
 "rr_tox": (391, "concerning for", "definitional"), "om_rr": (391, "exactly 12", "unspecified"),
 "oral_cont": (400, "may be continued", "permitted"), "iv_tr": (400, "transitioned to iv", "permitted"),
 "ivlab_lab": (403, "iv labetalol per", "instructed"), "ivhyd_lab": (403, "iv hydralazine per", "instructed"),
 "excess": (404, "excessive", "discouraged"), "eval421": (421, "comprehensive evaluation", "instructed"),
 "adj421": (421, "medication adjustment", "instructed"), "ens6": (423, "ensure bp", "recommended"),
 "evc6": (423, "evaluate for chronic", "instructed"), "thr_pp": (429, "initiate or resume", "instructed"),
 "bf_diur": (441, "high-dose diuretics", "instructed"), "om_hd": (441, "does not state", "unspecified"),
 "c_impl": (450, "implant", "permitted"), "c_lng": (450, "levonorgestrel", "permitted"),
 "c_dmpa": (450, "medroxyprogesterone", "permitted"), "c_cu": (451, "copper", "permitted"),
 "c_bar": (452, "barrier", "permitted"), "cvra": (470, "pooled cohort", "recommended"),
 "asp_cv": (472, "consider low-dose aspirin", "permitted"), "pcp": (472, "primary care provider", "recommended"),
 "doc474": (474, "document hypertensive", "instructed"), "comm474": (474, "communicated", "recommended"),
 "l537": (537, "should trigger", "recommended"), "l539": (539, "ast >2", "definitional"),
 "l540": (540, "alt >2", "definitional"), "l541": (541, "platelet count <100,000", "definitional"),
 "k_sec": (545, "low potassium", "definitional"), "cds1_asp": (584, "order aspirin", "instructed"),
 "cds1_edu": (584, "educate patient", "instructed"),
 "cds2_lab": (589, "labetalol (", "instructed"), "cds2_nif": (589, "nifedipine xl (", "instructed"),
 "cds3_lab": (594, "switch to labetalol (", "instructed"), "cds3_nif": (594, "switch to nifedipine (", "instructed"),
 "cds3_cou": (594, "counsel patient", "instructed"),
 "cds4_nst": (599, "twice-weekly", "instructed"), "cds4_us": (599, "biweekly", "permitted"),
 "cds5_visit": (604, "schedule postpartum", "instructed"), "cds5_inst": (604, "monitoring instructions", "instructed"),
 "cds5_cuff": (604, "bp cuff", "instructed"),
}

# ---- Exact inventories (hand-written): alternatives, follows, about, conflicts-with (repair 1: R241-R122 removed).
ALT = [("ace_nif", "ace_lab"), ("hyd_iv", "lab_iv"), ("nif_ir", "lab_iv"), ("bpp307", "nst307"), ("bpp308", "nst308"),
       ("bpp309", "nst309"), ("bpp310", "nst310"), ("iv_tr", "oral_cont"), ("ivhyd_lab", "ivlab_lab"),
       ("c_lng", "c_impl"), ("c_dmpa", "c_impl"), ("c_cu", "c_impl"), ("c_bar", "c_impl"), ("cds2_nif", "cds2_lab"),
       ("cds3_nif", "cds3_lab")]
CROSS_ENTRY = {("hyd_iv", "lab_iv"), ("nif_ir", "lab_iv")}  # separate label+bullet entries split by blank lines
FOLLOWS = [("u24", "pcr77"), ("trans", "admin"), ("trans", "lab_iv"), ("trans", "hyd_iv"), ("trans", "nif_ir"),
           ("gus323", "gus322"), ("gus323", "gus"), ("dop331x", "dop331"), ("asp_cv", "cvra"), ("pcp", "cvra"),
           ("comm474", "doc474"), ("l537", "dip79")]
ABOUT = [("om_rf", "ecg"), ("om_ls", "echo"), ("om_lab", "lab273_cr"), ("om_ep", "ind334"), ("om_ep", "del334"),
         ("om_del", "d347"), ("om_rr", "rr"), ("om_rr", "rr_tox"), ("om_hd", "bf_diur"),
         ("om_ctl", "nst307"), ("om_ctl", "nst308"), ("om_ctl", "nst309"), ("om_ctl", "lab273_cr"), ("om_ctl", "lab274_cr"),
         ("om_ctl", "d345"), ("om_ctl", "d346"), ("om_ctl", "d347")]
CONFLICTS = [("severe", "mild"), ("cds4_nst", "nst307")]
# V3: hand-written witness for each conflict: per endpoint, concept keys and one assignment under which it applies.
# S 150 / D 112 satisfies 'SBP 140-159' (mild) and 'DBP >=110' (severe); chronic HTN, well-controlled, no medications,
# 32 weeks, no NST orders placed satisfies both NST records.
WITNESS = {
 ("severe", "mild"): (({"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": True}),
                      ({"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False})),
 ("cds4_nst", "nst307"): (({"chronic hypertension": "ch", "32 weeks": "w32", "NST orders": "ord"}, {"ch": True, "w32": True, "ord": False}),
                          ({"chronic hypertension": "ch", "well-controlled": "wc", "medications": "med"}, {"ch": True, "wc": True, "med": False})),
}
# 'consider' records: (line, statement words) -> must stay permitted with a judgment condition (V3 / §4).
CONSIDER = [(83, "echocardiogram (cpt"), (87, "consider comprehensive evaluation"), (311, "consider continuous monitoring"),
            (332, "consider delivery"), (333, "strongly consider admission"), (333, "strongly consider corticosteroid"),
            (472, "consider low-dose aspirin"), (599, "biweekly")]
# ---- V4: the complete refines inventory (repair 1, §22.3): ((from line, statement words), (to line, statement words)).
# Written from the audit of the 111 submitted edges (11 removed), not read from the repaired records.
REFINES = [
 ((14, 'hypertension in'), (7, 'hypertension')),
 ((14, 'reclassified'), (14, 'hypertension in')),
 ((23, 'hypertension:'), (7, 'hypertension')),
 ((111, 'moderate-risk'), (103, 'superimposed')),
 ((122, 'prescribe low-dose'), (103, 'superimposed')),
 ((134, 'prophylaxis)'), (103, 'superimposed')),
 ((151, 'labetalol titration:'), (149, '(first-line):')),
 ((161, 'extended-release:'), (159, 'extended-release')),
 ((167, 'immediate-release:'), (164, 'formulation:')),
 ((173, 'methyldopa titration:'), (171, 'methyldopa: starting')),
 ((181, 'hydralazine oral'), (179, 'hydralazine oral:')),
 ((192, 'established.'), (190, 'pre-pregnancy')),
 ((222, 'first-line):'), (157, 'formulation:')),
 ((228, 'hydralazine:'), (186, 'formulation:')),
 ((234, 'immediate-release:'), (164, 'formulation:')),
 ((235, 'immediate-release:'), (234, 'immediate-release:')),
 ((236, 'immediate-release:'), (234, 'immediate-release:')),
 ((273, 'medications: cbc'), (73, 'differential')),
 ((273, 'medications: serum'), (64, 'baseline renal')),
 ((273, 'medications: ast/alt'), (69, 'aminotransferase/ast')),
 ((273, 'medications: ast/alt'), (70, 'aminotransferase/alt')),
 ((273, 'medications: urine'), (77, 'protein:creatinine')),
 ((274, 'symptoms: cbc'), (73, 'differential')),
 ((274, 'symptoms: serum'), (64, 'baseline renal')),
 ((274, 'symptoms: ast/alt'), (69, 'aminotransferase/ast')),
 ((274, 'symptoms: ast/alt'), (70, 'aminotransferase/alt')),
 ((274, 'symptoms: urine'), (77, 'protein:creatinine')),
 ((275, 'features: cbc'), (73, 'differential')),
 ((275, 'features: serum'), (64, 'baseline renal')),
 ((275, 'features: ast/alt'), (69, 'aminotransferase/ast')),
 ((275, 'features: ast/alt'), (70, 'aminotransferase/alt')),
 ((275, 'features: urine'), (77, 'protein:creatinine')),
 ((276, 'features: cbc'), (73, 'differential')),
 ((276, 'features: serum'), (64, 'baseline renal')),
 ((276, 'features: ast/alt'), (69, 'aminotransferase/ast')),
 ((276, 'features: ast/alt'), (70, 'aminotransferase/alt')),
 ((276, 'features: urine'), (77, 'protein:creatinine')),
 ((277, 'platelets — at'), (73, 'differential')),
 ((277, 'creatinine — at'), (64, 'baseline renal')),
 ((277, 'ast/alt — at'), (69, 'aminotransferase/ast')),
 ((277, 'ast/alt — at'), (70, 'aminotransferase/alt')),
 ((277, 'p:cr ratio — at'), (77, 'protein:creatinine')),
 ((277, 'platelets — daily'), (277, 'platelets — at')),
 ((277, 'creatinine — daily'), (277, 'creatinine — at')),
 ((277, 'ast/alt — daily'), (277, 'ast/alt — at')),
 ((277, 'preeclampsia: ldh — daily'), (277, 'preeclampsia: ldh — at')),
 ((277, 'ratio — daily'), (277, 'p:cr ratio — at')),
 ((281, 'superimposed'), (38, 'superimposed')),
 ((299, 'thrombocytopenia'), (281, 'superimposed')),
 ((299, '(<100,000/µl)'), (299, 'thrombocytopenia')),
 ((308, 'medications: nst,'), (307, 'medications: nst,')),
 ((308, 'medications: bpp,'), (307, 'medications: bpp,')),
 ((309, 'adjustments: nst,'), (307, 'medications: nst,')),
 ((309, 'adjustments: bpp,'), (307, 'medications: bpp,')),
 ((310, 'features: nst,'), (307, 'medications: nst,')),
 ((310, 'features: bpp,'), (307, 'medications: bpp,')),
 ((311, 'preeclampsia: daily'), (307, 'medications: nst,')),
 ((322, 'growth ultrasounds'), (318, 'hypertension')),
 ((323, 'ultrasounds)'), (318, 'hypertension')),
 ((331, 'weekly doppler'), (327, 'surveillance')),
 ((331, 'with fgr: may'), (331, 'weekly doppler')),
 ((332, 'percentile: weekly'), (327, 'surveillance')),
 ((332, 'percentile: consider'), (331, 'fgr: delivery')),
 ((333, 'velocity: (doppler)'), (327, 'surveillance')),
 ((333, 'velocity: delivery'), (331, 'fgr: delivery')),
 ((334, 'hospitalization'), (333, 'consider admission.')),
 ((334, 'velocity: continuous'), (311, 'preeclampsia: consider')),
 ((334, 'velocity: delivery'), (331, 'fgr: delivery')),
 ((345, 'delivery timing,'), (331, 'fgr: delivery')),
 ((346, 'medications:'), (345, 'delivery timing,')),
 ((347, 'delivery timing,'), (345, 'delivery timing,')),
 ((348, 'when not presenting later than 37'), (345, 'delivery timing,')),
 ((348, 'at diagnosis if presenting later (later than'), (348, 'when not presenting later than 37')),
 ((349, 'when not presenting later than 37'), (345, 'delivery timing,')),
 ((349, 'at diagnosis if presenting later (later than'), (349, 'when not presenting later than 37')),
 ((350, 'when not presenting later than 34'), (345, 'delivery timing,')),
 ((350, 'at diagnosis if presenting later (later than'), (350, 'when not presenting later than 34')),
 ((351, 'superimposed'), (345, 'delivery timing,')),
 ((355, 'uncontrolled'), (331, 'fgr: delivery')),
 ((366, 'non-reassuring'), (331, 'fgr: delivery')),
 ((383, '(maintenance)'), (378, 'prophylaxis,')),
 ((400, '(antihypertensive)'), (400, 'continue antihypertensive')),
 ((403, 'labetalol per'), (222, 'first-line):')),
 ((403, 'hydralazine per'), (228, 'hydralazine:')),
 ((423, 'weeks: blood'), (420, 'hypertensive')),
 ((429, 'antihypertensive'), (142, 'antihypertensive')),
 ((430, 'non-pregnant'), (143, 'antihypertensive')),
 ((443, 'enalapril is'), (438, 'breastfeeding)')),
 ((443, 'contraindicated'), (198, 'contraindicated')),
 ((468, 'long-term prevention:'), (420, 'hypertensive')),
 ((545, 'antihypertensives.'), (66, 'electrolytes')),
 ((584, 'order aspirin'), (103, 'superimposed')),
 ((589, 'medication: labetalol'), (142, 'antihypertensive')),
 ((589, 'medication: nifedipine'), (142, 'antihypertensive')),
 ((589, '<140/90 mmhg.'), (143, 'antihypertensive')),
 ((594, "labetalol ('switch"), (201, "labetalol ('switch")),
 ((594, 'to nifedipine'), (201, 'to nifedipine')),
 ((599, 'twice-weekly'), (307, 'medications: nst,')),
 ((599, '#4: consider'), (318, 'hypertension')),
 # repair 2 (R1): ((604, '#5: schedule'), (421, 'hypertensive')) removed: scheduling a visit is not receiving it
]
CLASSIFICATION_EXTRA = {"diag_si"}  # 'Diagnose …' classifies; refines may not cross classification/action
# ---- Dependencies: producers per category (anchors), and a keyword rule over condition texts.
PROD = {"CHTN": {"def7", "def14", "p_chtn"}, "GH": {"p_gh"}, "PE": {"p_pe"}, "SIPE": {"p_si", "diag_si", "pearl1"},
        "SF": {"sevfeat", "l539", "l540"}, "MILD": {"mild"}, "ASH": {"acute_def"}, "MGTOX": {"dtr_tox", "rr_tox"},
        "SECSUSP": {"k_sec"}}
RULES = [("SIPE", r"superimposed preeclampsia"), ("PE", r"(?<!superimposed )preeclampsia"), ("SF", r"severe features"),
         ("GH", r"gestational hypertension"), ("CHTN", r"chronic (hypertension|htn)"), ("ASH", r"acute severe hypertension"),
         ("MILD", r"mild hypertension"), ("MGTOX", r"toxicity"), ("SECSUSP", r"secondary hypertension suspected")]
# Justified deviations from the keyword rule: anchor -> (producers rule-expected but absent, producers present beyond rule)
DEP_EXCEPTIONS = {
 "asp_high": ({"p_pe"}, set()),   # 'history of preeclampsia in prior pregnancy': history, not the current class
 "asp_mod": ({"p_pe"}, set()),    # 'family history of preeclampsia' inside the factor list
 "await345": ({"def7", "def14", "p_chtn"}, set()),  # absent under one reading: no relations (r3)
 "ivlab_lab": ({"acute_def"}, set()), "ivhyd_lab": ({"acute_def"}, set()), "excess": ({"acute_def"}, set()),
 # line 402 reference ambiguity: the category of line 217 applies under one reading only (described, not recorded)
 "lab_iv": (set(), {"acute_def"}), "hyd_iv": (set(), {"acute_def"}), "nif_ir": (set(), {"acute_def"}),
 "trans": (set(), {"acute_def"}),  # under the acute severe hypertension section heading
 "c_impl": (set(), {"reclass"}), "c_lng": (set(), {"reclass"}), "c_dmpa": (set(), {"reclass"}),
 "c_cu": (set(), {"reclass"}), "c_bar": (set(), {"reclass"}),  # postpartum/long-term: retrospective class applies
}
DEP_EXCEPTION_LINES = {(222, 241): {"acute_def"}, (450, 455): {"reclass"}}  # unanchored records in these spans

# ---- r3 existence: exactly these records have an unconditional / absent reading.
UNCOND = {"ace_lab", "ace_nif", "arb_sw", "nitro"}
ABSENT_SET = {"await345", "eval421", "adj421", "ens6", "evc6"}

# ---- Truth cases (hand-written, expectations §13.3). concept keys are substrings of condition texts.
CASES = [
 ("T1", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": True, "d": False, "two": True, "pre": False, "b20": True}, [True, True, True]),
 ("T2", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": True, "d": False, "two": False, "pre": False, "b20": True}, [False, True, True]),
 ("T3", "def14", {"SBP ≥140": "s", "DBP ≥90": "d", "two occasions": "two", "before pregnancy": "pre", "before 20 weeks": "b20"},
  {"s": False, "d": True, "two": False, "pre": True, "b20": False}, [False, False, False]),
 ("T4m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False}, [True]),
 ("T4s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": False}, [False]),
 ("T5m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": False, "d": False}, [False]),
 ("T5s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": True, "d": False}, [True]),
 ("T6m", "mild", {"SBP 140-159": "s", "DBP 90-109": "d"}, {"s": True, "d": False}, [True]),
 ("T6s", "severe", {"SBP ≥160": "s", "DBP ≥110": "d"}, {"s": False, "d": True}, [True]),
 ("T7", "thr", {"systolic": "s", "diastolic": "d"}, {"s": True, "d": False}, [True, False]),
 ("T8", "thr", {"systolic": "s", "diastolic": "d"}, {"s": True, "d": True}, [True, True]),
 ("T9", "thr", {"systolic": "s", "diastolic": "d"}, {"s": False, "d": False}, [False, False]),
 ("T12", "ace_ci", {"trimester": "t23"}, {"t23": False}, [False]),
 ("T13", "ace_ci", {"trimester": "t23"}, {"t23": True}, [True]),
 ("T14", "ace_lab", {"pregnancy confirmed": "pc"}, {"pc": False}, [False, True]),
 ("T15", "nitro", {"prolonged": "pi"}, {"pi": False}, [False, True]),
 ("T16", "acute_def", {"SBP": "s", "DBP": "d", "persistent": "p", "15 minutes": "m"}, {"s": True, "d": False, "p": True, "m": True}, [True, True]),
 ("T17", "acute_def", {"SBP": "s", "DBP": "d", "persistent": "p", "15 minutes": "m"}, {"s": True, "d": False, "p": True, "m": False}, [False, True]),
]
WARN = {"chronic": "ch", "headache": "ha", "visual": "vi", "right upper": "ruq", "epigastric": "epi", "nausea": "nv",
        "breath": "sob", "chest": "cp", "home systolic": "hs", "home diastolic": "hd", "two occasions": "two",
        "swelling": "sw", "fetal movement": "fm", "28 weeks": "w28"}
W0 = {v: False for v in WARN.values()}
CASES += [
 ("T18", "warn", WARN, dict(W0, ch=True, hs=True, two=True), [True, False]),
 ("T19", "warn", WARN, dict(W0, ch=True, fm=True, w28=True), [True, True]),
 ("T20", "warn", WARN, dict(W0, ch=True, w28=True), [False, False]),
]
SI = {"chronic": "ch", "20 weeks": "w20", "ratio": "pcr", "24-hour": "u24", "baseline": "bl", "additional medications": "add",
      "progression": "prog", "systolic": "s", "diastolic": "d", "previously mild": "pm", "platelet": "plt",
      "creatinine >1.1": "cr", "doubling": "dbl", "AST": "ast", "ALT": "alt", "pulmonary": "pe", "headache": "ha",
      "visual": "vi", "unresponsive": "un"}
S0 = {v: False for v in SI.values()}
CASES += [
 ("T21", "diag_si", SI, dict(S0, ch=True, w20=True, pcr=True), [True] * 4),
 ("T22", "diag_si", SI, dict(S0, ch=True, w20=True, pcr=True, bl=True), [False] * 4),
 ("T23", "diag_si", SI, dict(S0, ch=True, w20=True, ha=True), [False, True, False, True]),
 ("T23b", "diag_si", SI, dict(S0, ch=True, w20=True, prog=True, s=True, pm=True), [True, True, False, False]),
 ("T24", "nst310", {"gestational": "gh", "preeclampsia": "pe", "severe": "sf"}, {"gh": True, "pe": False, "sf": True}, [False, True]),
 ("T25", "mg", {"preeclampsia": "pe", "severe features (of the preeclampsia)": "sf1", "superimposed preeclampsia": "si", "severe features (of the superimposed": "sf2"},
  {"pe": True, "sf1": False, "si": False, "sf2": False}, [False]),
 ("T27", "thr_pp", {"postpartum": "pp", "systolic": "s", "diastolic": "d"}, {"pp": True, "s": True, "d": False}, [True, False]),
 ("T28", "asp_high", {"history of preeclampsia": "hp", "multifetal": "mf", "chronic": "ch", "diabetes": "dm",
                      "chronic kidney": "ckd", "creatinine": "cr", "renal disease": "rd", "autoimmune": "ai", "lupus": "sle",
                      "antiphospholipid": "aps"},
  {"hp": False, "mf": False, "ch": True, "dm": False, "ckd": False, "cr": False, "rd": False, "ai": False, "sle": False, "aps": False},
  [True] * 4),
]
# T10/T11: necessary-only condition (prerequisite) -> 'met' / 'unmet'; T30: absent reading.
CLASSIFY = [("T10", "nif_ir_ok", {"acute severe": "ash"}, {"ash": True}, ["met"]),
            ("T11", "nif_ir_ok", {"acute severe": "ash"}, {"ash": False}, ["unmet"]),
            ("T30", "await345", {"chronic": "ch", "well-controlled": "wc", "medications": "med"},
             {"ch": True, "wc": True, "med": False}, ["applies", "absent"])]
# Necessity/role audit (hand-written): anchor -> {condition substring: role}
ROLES = {"nif_ir_ok": {"acute severe": "prerequisite"}, "ace_ci": {"trimester": "exclusion"}, "nitro": {"prolonged": "exclusion"},
         "excess": {"during labor": "exclusion"}, "diag_si": {"baseline": "exclusion"}, "d347": {"maximum": "earlier-action"},
         "cds1_asp": {"aspirin prescription": "earlier-action"}, "asp_cv": {"consideration": "judgment"}}

# ---- Numeric text preservation (separate from Boolean evaluation): anchor, condition substring, the
# operator+number the text must hold, and (value, applies?) rows below / at / above, hand-written.
NUMERIC = [
 ("thr", "systolic", "≥140", [(139, False), (140, True), (141, True)]),
 ("thr", "diastolic", "≥90", [(89, False), (90, True), (91, True)]),
 ("severe", "SBP", "≥160", [(159, False), (160, True), (161, True)]),
 ("severe", "DBP", "≥110", [(109, False), (110, True), (111, True)]),
 ("thr_pp", "systolic", "≥150", [(149, False), (150, True), (151, True)]),
 ("thr_pp", "diastolic", "≥100", [(99, False), (100, True), (101, True)]),
 ("u24", "0.15", ">0.15", [(0.14, False), (0.15, False), (0.16, True)]),
 ("mg_renal", "creatinine", ">1.1", [(1.0, False), (1.1, False), (1.2, True)]),
 ("l541", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("asp_cv", "ASCVD", "≥10", [(9.9, False), (10, True), (10.1, True)]),
 ("rr_tox", "respiratory", "<12", [(11, True), (12, False), (13, False)]),
 ("l537", "dipstick", "≥1", [(0, False), (1, True), (2, True)]),
 ("warn", "fetal movement", "<6", [(5, True), (6, False), (7, False)]),
 ("acute_def", "minutes", "≥15", [(14, False), (15, True), (16, True)]),
 ("asp_mod", "moderate-risk", "≥2", [(1, False), (2, True), (3, True)]),
 ("ecg", "duration", ">4", [(3, False), (4, False), (5, True)]),
 ("ecg", "age", ">30", [(29, False), (30, False), (31, True)]),
 ("sec_eval", "resistant", "≥2", [(1, False), (2, True), (3, True)]),
 ("sec_eval", "age", "<30", [(29, True), (30, False), (31, False)]),
 ("sec_eval", "potassium", "<3.5", [(3.4, True), (3.5, False), (3.6, False)]),
 ("diag_si", "protein:creatinine ratio", "≥0.3", [(0.29, False), (0.3, True), (0.31, True)]),
 ("diag_si", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("sevfeat", "platelet", "<100,000", [(99999, True), (100000, False), (100001, False)]),
 ("sevfeat", "creatinine >", ">1.1", [(1.0, False), (1.1, False), (1.2, True)]),
]
# 'rr' maintains '>12' as a target (no condition): its statement must keep the bound, and 12 falls in neither.
RR_TARGET = ("rr", ">12")
# Temporal text preservation (actionTiming text, hand-written).
TIMING = {"admin": "within 30-60 minutes", "nst307": "32-34 weeks | Weekly", "d345": "38 0/7 to 39 6/7 weeks",
          "d347": "36 0/7 to 37 6/7 weeks", "d348": "37 0/7 weeks", "d350": "34 0/7 weeks", "ace_stop": "IMMEDIATELY",
          "gus322": "every 3-4 weeks beginning at 28-32 weeks", "cds4_nst": "twice-weekly", "cds5_visit": "within 7-10 days",
          "mg": "Continue during labor and for 24 hours postpartum"}
TEMPORAL_CONDS = {"reclass": "12 weeks postpartum", "warn": "after 28 weeks", "diag_si": "after 20 weeks of gestation",
                  "cds1_asp": "12-16 weeks", "acute_def": "for ≥15 minutes"}

TIMING.update({"arb_stop": "IMMEDIATELY", "d348L": "at diagnosis", "d349": "37 0/7 weeks", "d349L": "at diagnosis",
               "d350L": "at diagnosis", "cds4_us": "biweekly"})

# ---- V1: branch pairs at 348-350, located by line and actionTiming (not by statement).
# (line, fixed timing, concept keys, independent population function, bound (weeks, days), fixed statement words, branch words)
BRANCHES = [
 (348, "37 0/7 weeks", {"gestational hypertension": "a", "severe features": "sf", "presenting later": "lt"},
  lambda e: e["a"] and not e["sf"], (37, 0)),
 (349, "37 0/7 weeks", {"preeclampsia": "a", "severe features": "sf", "presenting later": "lt"},
  lambda e: e["a"] and not e["sf"], (37, 0)),
 (350, "34 0/7 weeks", {"preeclampsia": "a", "severe features": "sf", "stable": "st", "presenting later": "lt"},
  lambda e: e["a"] and e["sf"] and e["st"], (34, 0)),
]
# expected per branch, independent of the records: fixed = pop and not later; at diagnosis = pop and later
EXPECT_FIXED = lambda pop, lt: pop and not lt
EXPECT_LATER = lambda pop, lt: pop and lt
# boundary rows: presentation (weeks, days) relative to the bound, and whether it is 'later' (hand-written: strict)
BOUNDARY = [(-1, False), (0, False), (1, True)]  # one day before, exactly at, one day after

# ---- V2: action identity. Line 594 holds exactly these actions (the alert is excluded, F6); statement verbs per anchor.
LINE594 = ["switch to labetalol (", "switch to nifedipine (", "counsel patient on fetal risks"]
# VERBS: (line, words of the source excerpt, words every such record's statement keeps). Located by excerpt, which a
# statement edit cannot move, so an action replaced in the statement cannot hide the record from this check.
VERBS = [(584, "order aspirin", "order aspirin 81 mg"), (584, "educate patient", "educate patient to continue"),
         (589, "initiate or titrate", "initiate or titrate"), (594, "switch to labetalol or nifedipine", "switch to"),
         (594, "counsel patient", "counsel patient on fetal risks"), (599, "order twice-weekly", "order twice-weekly non-stress tests"),
         (599, "consider biweekly", "consider biweekly growth ultrasounds"), (604, "schedule postpartum", "schedule postpartum visit"),
         (604, "provide home bp", "provide home bp monitoring instructions"), (604, "prescribe bp cuff", "prescribe bp cuff if needed"),
         (247, "educate all patients", "educate all patients"), (474, "document hypertensive", "document hypertensive"),
         (474, "should be communicated", "communicated"), (472, "discuss with primary", "discuss with primary care provider"),
         (201, "discontinue immediately", "discontinue immediately"), (207, "discontinue immediately", "discontinue immediately")]

# ---- V5: source-specific statement qualifiers: (line, statement words locating one record, required words).
# Checked: the words below. Left to human review: every other wording choice (paraphrase is allowed).
QUAL = [
 (309, "nst, start", ["earlier", "individualized", "possibly 28-30 weeks", "twice weekly"]),
 (309, "bpp, start", ["earlier", "individualized", "possibly 28-30 weeks", "twice weekly"]),
 (201, "discontinue", ["immediately", "upon pregnancy confirmation"]),
 (207, "discontinue", ["immediately", "upon pregnancy confirmation"]),
 (331, "weekly doppler", ["initially"]), (331, "may extend", ["may extend", "every 2-4 weeks", "if stable"]),
 (331, "growth trajectory", ["typically", "≥37 weeks"]), (333, "delivery typically", ["typically", "34-37 weeks", "depending on stability"]),
 (334, "typically recommended", ["typically", "regardless of gestational age", "if ≥32-34 weeks"]),
 (334, "individualize", ["if previable or early preterm", "individualize", "mfm"]),
 (277, "cbc with platelets — at least", ["at least twice weekly"]), (277, "cbc with platelets — daily", ["daily if inpatient"]),
 (273, "cbc with platelets", ["baseline, then at 28-32 weeks, then as clinically indicated"]),
 (151, "labetalol titration", ["100-200 mg increments", "every 2-3 days", "as needed"]),
 (149, "labetalol (first-line)", ["maximum dose 2,400 mg/day", "typically divided"]),
 (161, "may increase", ["may increase to 90-120 mg", "as needed"]), (173, "methyldopa titration", ["gradually", "every 2-3 days"]),
 (181, "hydralazine oral titration", ["10-25 mg increments", "as needed"]),
 (164, "acceptable only", ["acceptable only for acute severe hypertension"]), (167, "acute use only", ["for acute use only"]),
 (236, "may repeat", ["may repeat", "every 20-30 minutes", "if needed"]),
 (42, "severe features (any single", ["unless antihypertensive therapy initiated before this time", "at least 4 hours apart"]),
 (122, "prescribe low-dose aspirin", ["between 12-28 weeks", "before 16 weeks", "until delivery"]),
 (134, "after 28 weeks", ["after 28 weeks", "unlikely"]), (347, "despite maximum", ["despite maximum medical therapy"]),
 (83, "echocardiogram (cpt", ["consider"]), (599, "biweekly", ["consider", "biweekly"]), (472, "consider low-dose", ["consider", "≥10%"]),
 (332, "consider delivery", ["consider", "37-38 weeks"]), (333, "admission", ["strongly consider"]),
 (311, "continuous monitoring", ["consider", "if inpatient"]), (604, "bp cuff", ["if needed"]), (604, "schedule", ["within 7-10 days"]),
 (420, "blood pressure check", ["within 72 hours of discharge"]), (421, "in-person office visit", ["within 7-10 days"]),
]

GROUP_SIZES = {"G01": 2, "G02": 3, "G03": 2, "G04": 3, "G05": 2, "G06": 2, "G07": 4, "G08": 4, "G09": 4, "G10": 4,
               "G11": 10, "G12": 2, "G13": 2, "G14": 2, "G15": 2, "G16": 3, "G17": 3, "G18": 2, "G19": 4, "G20": 6,
               "G21": 2, "G22": 2, "G23": 2, "G24": 2, "G25": 2, "G26": 3, "G27": 2, "G28": 3, "G29": 3, "G30": 5,
               "G31": 14, "G32": 5, "G33": 3, "G34": 3, "G35": 2, "G36": 2, "G37": 3, "G38": 3, "G39": 2, "G40": 3}
# ---- V6: counts after repair 1 (predicted in §22.4 before the records changed).
COUNTS = {"records": 243, "distinct": 243, "conditions": 508, "groups": 40, "ambiguities": 55, "structural": 34,
          "omissions": 8}
REL_COUNTS = {"depends-on": 320, "refines": 99, "alternative-to": 15, "follows": 12, "about": 17, "conflicts-with": 2}
PATTERNS = {"alternative-recommendations": 26, "completion-of-earlier-actions": 19, "conditional-follow-up": 8,
            "conflicting-recommendations": 4, "conjunctions-alternatives": 105, "dependent-decisions": 87,
            "exclusions-contraindications": 32, "missing-source-information": 8, "mixed-evidence-scope": 7,
            "multiple-indications": 40, "other": 37, "provider-judgment": 9, "repeated-assessment": 54,
            "required-prerequisites": 2, "temporal-conditions": 133}
READING_DEPENDENT = {"conjunctions-alternatives": 7, "exclusions-contraindications": 2, "mixed-evidence-scope": 2,
                     "multiple-indications": 10, "temporal-conditions": 8}
# relation-derived patterns (PROTOCOL §7.17): pattern -> (relation type, which ends participate)
DERIVED = {"alternative-recommendations": ("alternative-to", "both"), "conditional-follow-up": ("follows", "from"),
           "dependent-decisions": ("depends-on", "from"), "conflicting-recommendations": ("conflicts-with", "both")}

SPEC = {"REFINES": REFINES, "CASES": None}  # verifier failure controls replace entries here


def locate(recs, P):
    ids = {}
    for name, (line, words, modality) in A.items():
        hits = [r["id"] for r in recs if r["source"]["lines"][0] == line and words in r["statement"].lower()
                and r["modality"] == modality]
        if len(hits) != 1:
            P.append(("ANCHOR", f"{name}: {len(hits)} records at line {line} with {words!r} ({modality})"))
        else:
            ids[name] = hits[0]
    return ids


def find(recs, line, words):
    """records at a first line whose statement contains the words (lower case)."""
    return [r for r in recs if r["source"]["lines"][0] == line and words in r["statement"].lower()]


def concepts(r, keys):
    """condition text -> concept: the longest key that is a substring of the text (must exist)."""
    out = {}
    for c in r["conditions"]:
        m = sorted((k for k in keys if k in c["text"]), key=len, reverse=True)
        if not m:
            raise oracle.OracleError(f"{r['id']}: no concept for condition {c['text']!r}")
        out[c["text"]] = keys[m[0]]
    return out


def truths(r, keys, env):
    readings, _ = oracle.record_meaning(r, concepts(r, keys))
    return [True if t == oracle.UNCONDITIONAL else None if t == oracle.ABSENT else oracle.evaluate(t, env) for t in readings]


def envs(names):
    names = sorted(names)
    for bits in range(2 ** len(names)):
        yield {n: bool(bits >> i & 1) for i, n in enumerate(names)}


def v_branch(recs, P):
    """V1: the 'or at diagnosis if presenting later' pairs (F1)."""
    for line, timing, keys, popf, (bw, bd) in BRANCHES:
        fx = [r for r in recs if r["source"]["lines"][0] == line and (r.get("actionTiming") or {}).get("text") == timing]
        lt = [r for r in recs if r["source"]["lines"][0] == line and (r.get("actionTiming") or {}).get("text") == "at diagnosis"]
        if len(fx) != 1 or len(lt) != 1:
            P.append(("BRANCH", f"{line}: {len(fx)} fixed-time and {len(lt)} at-diagnosis records")); continue
        f, l = fx[0], lt[0]
        try:
            both = neither = outside = 0
            for e in envs(set(keys.values())):
                gf, gl = truths(f, keys, e), truths(l, keys, e)
                pop = popf(e)
                if gf != [EXPECT_FIXED(pop, e["lt"])] or gl != [EXPECT_LATER(pop, e["lt"])]:
                    P.append(("BRANCH", f"{line}: {f['id']}/{l['id']} at {e}: fixed {gf} at-diagnosis {gl}, expected "
                                        f"{EXPECT_FIXED(pop, e['lt'])}/{EXPECT_LATER(pop, e['lt'])}"))
                both += gf == [True] and gl == [True]
                neither += pop and gf == [False] and gl == [False]
                outside += not pop and (gf != [False] or gl != [False])
            if both:
                P.append(("BRANCH", f"{line}: both branches apply on {both} assignments ({f['id']}, {l['id']})"))
            if neither:
                P.append(("BRANCH", f"{line}: neither branch applies on {neither} in-population assignments"))
            if outside:
                P.append(("BRANCH", f"{line}: a branch applies outside the population on {outside} assignments"))
            # polarity: with the population holding, the at-diagnosis branch follows 'later' and the fixed one its negation
            pe = next(e for e in envs(set(keys.values())) if popf(e))
            for r, want in ((f, (True, False)), (l, (False, True))):
                got = (truths(r, keys, dict(pe, lt=False)), truths(r, keys, dict(pe, lt=True)))
                if got != ([want[0]], [want[1]]):
                    P.append(("BRANCH", f"{line}: {r['id']} polarity on 'presenting later' is {got}, expected {want}"))
                # unknown presentation: both completions must differ (the record does not settle it)
                if got[0] == got[1]:
                    P.append(("BRANCH", f"{line}: {r['id']} is determined when presentation timing is unknown ({got[0]})"))
        except oracle.OracleError as err:
            P.append(("BRANCH", f"{line}: oracle error {err}")); continue
        # structure of the 'later' condition: positive finding, roles, provenance, temporal, citation, strict bound
        for r, role in ((f, "exclusion"), (l, "indication")):
            cs = [c for c in r["conditions"] if "presenting later" in c["text"]]
            if len(cs) != 1:
                P.append(("BRANCH", f"{line}: {r['id']} has {len(cs)} 'presenting later' conditions")); continue
            c = cs[0]
            bad = [k for k, v in (("role", role), ("provenance", "interpretation"), ("temporal", True), ("scope", "point-of-care"))
                   if c.get(k) != v]
            if bad or c["source"]["excerpt"] != "if presenting later" or re.search(r"\b(unknown|not|no)\b", c["text"]):
                P.append(("BRANCH", f"{line}: {r['id']} 'presenting later' condition fields {bad} / text {c['text']!r}"))
            m = re.search(r"later than (\d+) (\d)/7 weeks", c["text"])
            if not m:
                P.append(("BRANCH", f"{line}: {r['id']} boundary: no 'later than N d/7 weeks' in {c['text']!r}")); continue
            bound = int(m.group(1)) * 7 + int(m.group(2))
            if bound != bw * 7 + bd:
                P.append(("BRANCH", f"{line}: {r['id']} boundary {m.group(0)!r} differs from the row's {bw} {bd}/7 weeks"))
            for delta, want in BOUNDARY:
                if (bw * 7 + bd + delta > bound) != want:
                    P.append(("BRANCH", f"{line}: {r['id']} boundary row {delta:+d} day: later={not want}, expected {want}"))
        # statements keep the qualification (V5)
        t = timing
        for r, words in ((f, [f"when not presenting later than {t}", "(or at diagnosis if presenting later)"]),
                         (l, ["at diagnosis if presenting later", f"later than {t}"])):
            for w in words:
                if w not in r["statement"].lower():
                    P.append(("QUALIFIER", f"{line}: {r['id']} statement lost {w!r}"))


def v_action(recs, ids, P):
    """V2: action identity, the 594 inventory and timing provenance (F2)."""
    at594 = [r for r in recs if r["source"]["lines"][0] == 594]
    for r in at594:
        s, ex = r["statement"].lower(), r["source"]["excerpt"].lower()
        if "discontinu" in s or "alert" in s or "alert" in ex:
            P.append(("ACTION", f"594: {r['id']} records the alert or a discontinuation: {r['statement']!r}"))
    if sorted(sum(1 for r in at594 if w in r["statement"].lower()) for w in LINE594) != [1, 1, 1] or len(at594) != 3:
        P.append(("ACTION", f"594: {len(at594)} records, expected exactly {LINE594}"))
    for line, ex, verb in VERBS:
        hits = [r for r in recs if r["source"]["lines"][0] == line and ex in r["source"]["excerpt"].lower()]
        if not hits:
            P.append(("ACTION", f"{line}: no record cites {ex!r}"))
        for r in hits:
            if verb not in r["statement"].lower():
                P.append(("ACTION", f"{line} {r['id']}: statement lost the action {verb!r}: {r['statement']!r}"))
    for r in recs:
        t = r.get("actionTiming")
        if t and t["text"].lower() not in t["source"]["excerpt"].lower():
            P.append(("ACTION", f"{r['id']}: actionTiming {t['text']!r} is not in its own excerpt {t['source']['excerpt']!r}"))


def v_conflict(recs, ids, nm, P):
    """V3: conflicts need comparable, non-optional, overlapping requirements; patterns on exactly the endpoints (F3)."""
    by = {r["id"]: r for r in recs}
    ends = set()
    for r in recs:
        for x in r.get("relations", []):
            if x["type"] != "conflicts-with":
                continue
            ends |= {r["id"], x["target"]}
            for e in (r, by.get(x["target"])):
                if e is not None and (e["modality"] == "permitted" or any(c["role"] == "judgment" for c in e["conditions"])):
                    P.append(("CONFLICT", f"{nm(r['id'])} conflicts-with {nm(x['target'])}: {nm(e['id'])} is an optional consideration"))
    for (a, b), sides in WITNESS.items():
        for name, (keys, env) in zip((a, b), sides):
            r = by.get(ids.get(name))
            if r is None:
                continue
            try:
                got = truths(r, keys, env)
            except oracle.OracleError as err:
                P.append(("CONFLICT", f"witness {name}: oracle error {err}")); continue
            if any(g is not True for g in got):
                P.append(("CONFLICT", f"witness {name}: does not apply on the shared assignment ({got})"))
    pat = {r["id"] for r in recs if "conflicting-recommendations" in r["patterns"]}
    for i in sorted(pat ^ ends):
        P.append(("CONFLICT", f"pattern conflicting-recommendations on {nm(i)} does not match conflict endpoints"))
    for line, words in CONSIDER:
        hits = find(recs, line, words)
        if len(hits) != 1:
            P.append(("MODALITY", f"{line} {words!r}: {len(hits)} records")); continue
        r = hits[0]
        if r["modality"] != "permitted" or not any(c["role"] == "judgment" for c in r["conditions"]):
            P.append(("MODALITY", f"{line}: {r['id']} 'consider' recorded as {r['modality']} without a judgment condition"))


def v_refines(recs, P):
    """V4: exact refines inventory; no restates; direction from the inventory."""
    want = set()
    for (la, wa), (lb, wb) in SPEC["REFINES"]:
        ha, hb = find(recs, la, wa), find(recs, lb, wb)
        if len(ha) != 1 or len(hb) != 1:
            P.append(("REFINES", f"locator {la}:{wa!r} ({len(ha)}) -> {lb}:{wb!r} ({len(hb)}) is not one record each")); continue
        want.add((ha[0]["id"], hb[0]["id"]))
    line = {r["id"]: r["source"]["lines"][0] for r in recs}
    got = {(r["id"], x["target"]) for r in recs for x in r.get("relations", []) if x["type"] == "refines"}
    fmt = lambda e: f"{e[0]}@{line.get(e[0])} -> {e[1]}@{line.get(e[1])}"
    for e in sorted(want - got):
        P.append(("REFINES", f"missing refines {fmt(e)}"))
    for e in sorted(got - want):
        P.append(("REFINES", f"unexpected refines {fmt(e)}"))
    n = sum(1 for r in recs for x in r.get("relations", []) if x["type"] == "refines")
    if n != len(got):
        P.append(("REFINES", f"duplicate refines edges ({n} edges, {len(got)} distinct)"))
    for r in recs:
        for x in r.get("relations", []):
            if x["type"] == "restates":
                P.append(("REFINES", f"unexpected restates {r['id']} -> {x['target']}"))


def v_qualifier(recs, P):
    """V5: source-specific qualifiers in statements."""
    for line, words, req in QUAL:
        hits = find(recs, line, words)
        if len(hits) != 1:
            P.append(("QUALIFIER", f"{line} {words!r}: {len(hits)} records")); continue
        for w in req:
            if w not in hits[0]["statement"].lower():
                P.append(("QUALIFIER", f"{line}: {hits[0]['id']} statement lost {w!r}"))


# ---- V7 (repair 2, O1): the timing each 348-350 statement asserts, apart from its guard, reference and quotation.
# Expected values are hand-written from the source; the pinned source line is re-read and must agree with them.
# Records are located by source line and excerpt, never by statement words or actionTiming.
SOURCE = os.path.join(K, "..", "corpus", "Chronic_Hypertension_Pregnancy_Care_Pathway.txt")
ASSERTED = [(348, "Gestational hypertension without severe features", "37 0/7 weeks"),
            (349, "Preeclampsia without severe features", "37 0/7 weeks"),
            (350, "Preeclampsia with severe features (stable)", "34 0/7 weeks")]
LATER = "at diagnosis"
TOKEN = re.compile(r"\d+ \d+/7 weeks|at diagnosis")
FIXED_RE = re.compile(r"Delivery timing, (?P<pop>.+?), when not presenting later than (?P<guard>[^:]+):\s*(?P<op>.*?)\s*"
                      r"\('(?P<quote>[^']*)'\)\.")
LATER_RE = re.compile(r"Delivery timing, (?P<pop>[^:]+):\s*(?P<op>.*?)\s*\((?P<ref>[^()]*)\)\.")
IF_LATER = " if presenting later"


def asserted_ok(op, want, statement):
    return op == want  # strict: the operative clause is exactly one timing, equal to the expected one


def operative(line, rid, op, P):
    """The single timing an operative clause asserts, or None (missing, multiple or malformed: reported)."""
    toks = TOKEN.findall(op)
    if not op:
        P.append(("ASSERTED", f"{line}: {rid} asserted timing missing")); return None
    if len(toks) > 1:
        P.append(("ASSERTED", f"{line}: {rid} multiple asserted timings {toks} in {op!r}")); return None
    frac = re.fullmatch(r"\d+ (\d+)/7 weeks", toks[0]) if toks else None
    if not toks or op != toks[0] or (frac and int(frac.group(1)) > 6):
        P.append(("ASSERTED", f"{line}: {rid} malformed asserted timing {op!r}")); return None
    return op


def v_asserted(recs, P):
    """V7: asserted timing vs source, vs actionTiming, and the guard/reference and quotation, each separately."""
    try:
        src = open(SOURCE, encoding="utf-8").read().split("\n")
    except OSError as e:
        P.append(("ASSERTED", f"source unreadable: {e}")); return
    for line, pop, fixed in ASSERTED:
        cell = f"{fixed} (or at diagnosis if presenting later)"
        cells = [c.strip() for c in src[line - 1].split("|")]
        if cells[:2] != [pop, cell]:
            P.append(("ASSERTED", f"{line}: source cells {cells[:2]} differ from the expected {[pop, cell]}")); continue
        here = [r for r in recs if r["source"]["lines"] == [line, line]]
        fx = [r for r in here if r["source"]["excerpt"] == f"{pop} | {fixed}"]
        lt = [r for r in here if r["source"]["excerpt"] == "or at diagnosis if presenting later"]
        if len(fx) != 1 or len(lt) != 1:
            P.append(("ASSERTED", f"{line}: {len(fx)} fixed-time and {len(lt)} later-presentation records by excerpt")); continue
        for r, fixed_row in ((fx[0], True), (lt[0], False)):
            rid, st = r["id"], r["statement"]
            want = fixed if fixed_row else LATER
            m = (FIXED_RE if fixed_row else LATER_RE).fullmatch(st)
            if not m:
                P.append(("ASSERTED", f"{line}: {rid} statement cannot be read as population, "
                                      f"{'guard, asserted timing, quotation' if fixed_row else 'asserted timing, reference'}: {st!r}"))
                continue
            if m["pop"] != pop.lower():
                P.append(("ASSERTED", f"{line}: {rid} population {m['pop']!r}, source {pop.lower()!r}"))
            if fixed_row:
                if m["guard"] != fixed:
                    P.append(("ASSERTED", f"{line}: {rid} guard timing {m['guard']!r}, source {fixed!r}"))
                if m["quote"] != cell:
                    P.append(("ASSERTED", f"{line}: {rid} quotation {m['quote']!r}, source {cell!r}"))
                op = m["op"]
            else:
                if m["ref"] != f"later than {fixed}":
                    P.append(("ASSERTED", f"{line}: {rid} reference timing {m['ref']!r}, source 'later than {fixed}'"))
                op = m["op"]
                if op != IF_LATER.strip() and not op.endswith(IF_LATER):
                    P.append(("ASSERTED", f"{line}: {rid} operative clause {op!r} lacks {IF_LATER.strip()!r}")); op = None
                else:
                    op = op[:-len(IF_LATER)] if op.endswith(IF_LATER) else ""
            a = operative(line, rid, op, P) if op is not None else None
            if a is not None and not asserted_ok(a, want, st):
                P.append(("ASSERTED", f"{line}: {rid} asserted timing {a!r}, source {want!r}"))
            at = (r.get("actionTiming") or {}).get("text")
            if at != want:
                P.append(("ASSERTED", f"{line}: {rid} actionTiming {at!r}, source {want!r}"))
            if a is not None and not asserted_ok(a, at, st):
                P.append(("ASSERTED", f"{line}: {rid} statement asserts {a!r} but actionTiming is {at!r}"))
            cs = [c["text"] for c in r["conditions"] if "presenting later" in c["text"]]
            if cs != [f"presenting later than {fixed}"]:
                P.append(("ASSERTED", f"{line}: {rid} guard condition {cs}, expected ['presenting later than {fixed}']"))


def verify(d, claims=None):
    P = []
    recs = d["requirements"]
    by = {r["id"]: r for r in recs}
    ids = locate(recs, P)
    name = {v: k for k, v in ids.items()}
    nm = lambda i: name.get(i, i)
    seen = [(x["type"], nm(r["id"]), nm(x["target"])) for r in recs for x in r.get("relations", [])]
    if len(seen) != len(set(seen)):
        P.append(("COUNT", f"duplicate relations: {sorted(x for x in set(seen) if seen.count(x) > 1)}"))
    seen = set(seen)
    for t, pairs, cat in (("alternative-to", ALT, "ALT"), ("follows", FOLLOWS, "FOLLOWS"), ("about", ABOUT, "ABOUT"),
                          ("conflicts-with", CONFLICTS, "CONFLICT")):
        want = {(t, a, b) for a, b in pairs}
        got = {x for x in seen if x[0] == t}
        for x in sorted(want - got):
            P.append((cat, f"missing {x}"))
        for x in sorted(got - want):
            P.append((cat, f"unexpected {x}"))
    for t, a, b in seen:  # alternatives: same group unless cross-entry; target is a first alternative
        if t == "alternative-to" and a in ids and b in ids:
            ra, rb = by[ids[a]], by[ids[b]]
            if (a, b) not in CROSS_ENTRY and (ra.get("group") is None or ra.get("group") != rb.get("group")):
                P.append(("ALT", f"{a} -> {b}: split alternatives without one group"))
            if any(x["type"] == "alternative-to" for x in rb.get("relations", [])):
                P.append(("ALT", f"{a} -> {b}: target is not a first alternative"))
    cls = lambda i: by[i]["modality"] == "definitional" or nm(i) in CLASSIFICATION_EXTRA
    for r in recs:  # refines/restates never cross classification vs action
        for x in r.get("relations", []):
            if x["type"] in ("refines", "restates") and x["target"] in by and cls(r["id"]) != cls(x["target"]):
                P.append(("IDENTITY", f"{nm(r['id'])} {x['type']} {nm(x['target'])}: classification versus action"))
    v_branch(recs, P)
    v_action(recs, ids, P)
    v_conflict(recs, ids, nm, P)
    v_refines(recs, P)
    v_qualifier(recs, P)
    v_asserted(recs, P)
    # dependencies: keyword rule over condition texts, with justified exceptions (limitation: wording-based, §14.3)
    prod_ids = {k: {ids.get(a) for a in v} for k, v in PROD.items()}
    span_extra = {}
    for (lo, hi), extra in DEP_EXCEPTION_LINES.items():
        for r in recs:
            if lo <= r["source"]["lines"][0] <= hi:
                span_extra[r["id"]] = {ids.get(a) for a in extra}
    for r in recs:
        if r["provenance"] == "unstated-clinical":
            continue
        cats = {k for c in r["conditions"] for k, pat in RULES if re.search(pat, c["text"], re.I)}
        exp = set().union(*(prod_ids[k] for k in cats)) - {r["id"]} if cats else set()
        miss_ok, extra_ok = DEP_EXCEPTIONS.get(nm(r["id"]), (set(), set()))
        miss_ok = {ids.get(a) for a in miss_ok}; extra_ok = {ids.get(a) for a in extra_ok} | span_extra.get(r["id"], set())
        got = {x["target"] for x in r.get("relations", []) if x["type"] == "depends-on"}
        if exp - got - miss_ok or got - exp - extra_ok or (miss_ok & got):
            P.append(("DEP", f"{nm(r['id'])}: depends-on {sorted(nm(i) for i in got)}, rule {sorted(nm(i) for i in exp)}"))
    # r3 existence
    unc = {nm(r["id"]) for r in recs for a in r.get("ambiguities", []) for x in a["readings"] if x.get("unconditional")}
    ab = {nm(r["id"]) for r in recs for a in r.get("ambiguities", []) for x in a["readings"] if x.get("absent")}
    if unc != UNCOND:
        P.append(("EXIST", f"unconditional readings {sorted(unc)}"))
    if ab != ABSENT_SET:
        P.append(("EXIST", f"absent readings {sorted(ab)}"))
    for a, want in ROLES.items():
        r = by.get(ids.get(a))
        for sub, role in (want.items() if r else []):
            got = [c["role"] for c in r["conditions"] if sub in c["text"]]
            if got != [role]:
                P.append(("POLARITY", f"{a}: condition {sub!r} roles {got}, expected {role}"))
    # truth cases (oracle, hand-written expected values)
    for label, a, keys, env, want in (SPEC["CASES"] or CASES):
        r = by.get(ids.get(a))
        if r is None:
            P.append(("TRUTH", f"{label} {a}: record not located")); continue
        try:
            got = truths(r, keys, env)
        except oracle.OracleError as e:
            P.append(("TRUTH", f"{label} {a}: {e}")); continue
        if got != want:
            P.append(("TRUTH", f"{label} {a}: {got}, expected {want}"))
    for label, a, keys, env, want in CLASSIFY:
        r = by.get(ids.get(a))
        if r is None:
            P.append(("TRUTH", f"{label} {a}: record not located")); continue
        try:
            readings, roles = oracle.record_meaning(r, concepts(r, keys))
            got = [oracle.classify(t, roles, env) for t in readings]
        except oracle.OracleError as e:
            P.append(("TRUTH", f"{label} {a}: {e}")); continue
        if got != want:
            P.append(("TRUTH", f"{label} {a}: {got}, expected {want}"))
    # numeric text preservation (separate from Boolean evaluation)
    ops = {"≥": lambda v, t: v >= t, ">": lambda v, t: v > t, "<": lambda v, t: v < t, "≤": lambda v, t: v <= t}
    for a, sub, bound, rows in NUMERIC:
        r = by.get(ids.get(a))
        if r is None:
            continue  # reported as ANCHOR
        cs = [c for c in r["conditions"] if sub in c["text"]]
        if len(cs) != 1 or bound not in cs[0]["text"]:
            P.append(("NUMERIC", f"{a}: condition {sub!r} does not keep {bound!r} ({[c['text'] for c in cs]})")); continue
        m = re.search(r"(≥|≤|>|<)\s*([\d,.]+)", cs[0]["text"][cs[0]["text"].index(bound):])
        op, val = m.group(1), float(m.group(2).replace(",", "").rstrip("."))
        for v, want in rows:
            if ops[op](v, val) != want:
                P.append(("NUMERIC", f"{a} {sub}: value {v} -> {ops[op](v, val)} under {op}{val}, expected {want}"))
    r = by.get(ids.get(RR_TARGET[0]))
    if r is not None and RR_TARGET[1] not in r["statement"]:
        P.append(("NUMERIC", f"rr: statement lost {RR_TARGET[1]!r}"))
    for a, txt in TIMING.items():
        r = by.get(ids.get(a))
        if r is not None and (r.get("actionTiming") or {}).get("text") != txt:
            P.append(("TEMPORAL", f"{a}: actionTiming {(r.get('actionTiming') or {}).get('text')!r}, expected {txt!r}"))
    for a, txt in TEMPORAL_CONDS.items():
        r = by.get(ids.get(a))
        if r is not None and not any(txt in c["text"] and c["temporal"] for c in r["conditions"]):
            P.append(("TEMPORAL", f"{a}: no temporal condition with {txt!r}"))
    # groups: sizes and shared conditions on every member (omission members carry none)
    gs = {}
    for r in recs:
        if r.get("group"):
            gs.setdefault(r["group"].split("-")[1], []).append(r)
    if {g: len(m) for g, m in gs.items()} != GROUP_SIZES:
        P.append(("GROUP", f"group sizes {dict(sorted((g, len(m)) for g, m in gs.items()))}"))
    for g in d["groups"]:
        for m in gs.get(g["id"].split("-")[1], []):
            if m["provenance"] == "unstated-clinical":
                continue
            have = {(c["source"]["lines"][0], c["source"]["excerpt"]) for c in m["conditions"]}
            for s in g["shared"]:
                if (s["lines"][0], s["excerpt"]) not in have:
                    P.append(("GROUP", f"{nm(m['id'])} ({g['id']}) lacks shared {s['excerpt']!r}"))
    # V6 counts: edges, participating records and patterns (certain and reading-dependent) kept apart
    rel_counts = {}
    for r in recs:
        for x in r.get("relations", []):
            rel_counts[x["type"]] = rel_counts.get(x["type"], 0) + 1
    restating = {r["id"] for r in recs if any(x["type"] == "restates" for x in r.get("relations", []))}
    got = {"records": len(recs), "distinct": len(recs) - len(restating), "conditions": sum(len(r["conditions"]) for r in recs),
           "groups": len(d["groups"]), "ambiguities": sum(len(r.get("ambiguities", [])) for r in recs),
           "structural": sum(1 for r in recs for a in r.get("ambiguities", [])
                             if any({"logic", "absent", "unconditional"} & set(x) for x in a["readings"])),
           "omissions": sum(1 for r in recs if r["provenance"] == "unstated-clinical")}
    for k in COUNTS:
        if got[k] != COUNTS[k]:
            P.append(("COUNT", f"{k}: {got[k]}, expected {COUNTS[k]}"))
    if rel_counts != REL_COUNTS:
        P.append(("COUNT", f"relations {dict(sorted(rel_counts.items()))}, expected {REL_COUNTS}"))
    pats, rdp = {}, {}
    for r in recs:
        for p in r["patterns"]:
            pats[p] = pats.get(p, 0) + 1
        for p in r.get("readingDependentPatterns", []):
            rdp[p] = rdp.get(p, 0) + 1
    want_p = dict(PATTERNS, **(claims or {}))
    if pats != want_p:
        P.append(("COUNT", f"patterns differ from report: {sorted(set(pats.items()) ^ set(want_p.items()))}"))
    if rdp != READING_DEPENDENT:
        P.append(("COUNT", f"reading-dependent patterns {dict(sorted(rdp.items()))}"))
    for p, (t, side) in DERIVED.items():  # pattern records = participating records, whatever the edge count
        part = {r["id"] for r in recs for x in r.get("relations", []) if x["type"] == t}
        if side == "both":
            part |= {x["target"] for r in recs for x in r.get("relations", []) if x["type"] == t}
        holders = {r["id"] for r in recs if p in r["patterns"]}
        if part != holders:
            P.append(("COUNT", f"{p}: {len(holders)} records, {len(part)} participate in {t}"))
    if want_p.get("conditional-follow-up") == rel_counts.get("follows"):
        P.append(("COUNT", "conditional-follow-up records reported equal to follows edges (edges counted as records)"))
    return P


def checker(d, path=None):
    """Run the locked checker on a temporary copy; its exit status must agree with its RESULT line."""
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, NAME)
        with open(p, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        cp = subprocess.run([sys.executable, "-I", path or CHECKER, p], capture_output=True, text=True)
    out = cp.stdout
    codes = sorted({w for line in out.splitlines() for w in line.split() if w.startswith("E-") and w[2:].isupper()})
    has_pass, has_fail = "RESULT: pass" in out, "RESULT: fail" in out
    if has_pass == has_fail or has_pass != (cp.returncode == 0):
        raise CheckerDisagreement(f"checker exit status {cp.returncode} disagrees with its output (pass line {has_pass}, fail line {has_fail})")
    return ("pass" if has_pass else "fail"), codes


# ---- mutations (deep copies). Every helper raises if its target is missing; a setup error is never a detection.
def rec(d, rid):
    hits = [r for r in d["requirements"] if r["id"] == "CHTN-" + rid]
    if len(hits) != 1:
        raise LookupError(f"mutation target {rid}: {len(hits)} records")
    return hits[0]


def rels(d, rid, f):
    r = rec(d, rid); r["relations"] = f(r["relations"])


def cond(d, rid, sub, **kw):
    cs = [c for c in rec(d, rid)["conditions"] if sub in c["text"]]
    if not cs:
        raise LookupError(f"{rid}: no condition {sub!r}")
    for c in cs:
        c.update(kw)


def amb_logic(d, rid, f):
    a = next(a for a in rec(d, rid)["ambiguities"] if any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"]))
    f(a["readings"])


def drop_amb(d, rid, logic):
    r = rec(d, rid)
    r["ambiguities"] = [a for a in r["ambiguities"] if not any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"])]
    if not r["ambiguities"]:
        r.pop("ambiguities")
    r["logic"] = logic


def f_shared(d):  # R079 loses its row's shared condition
    r = rec(d, "R079"); r["conditions"] = [c for c in r["conditions"] if "stable" not in c["text"]]; r.pop("logic", None)


def pat(d, rid, add=None, drop=None):
    r = rec(d, rid)
    if drop:
        r["patterns"] = [p for p in r["patterns"] if p != drop]
    if add and add not in r["patterns"]:
        r["patterns"].append(add)


def drop_later(d, rid, logic):  # restore the submitted fixed-time guard (F1)
    r = rec(d, rid)
    r["conditions"] = [c for c in r["conditions"] if "presenting later" not in c["text"]]
    r["logic"] = logic


def statement(d, rid, old, new):
    r = rec(d, rid)
    if old not in r["statement"]:
        raise LookupError(f"{rid}: statement lacks {old!r}")
    r["statement"] = r["statement"].replace(old, new)


def alert_record(d, timing="IMMEDIATE", words="immediately"):
    """The submitted R236 (6018c78), rebuilt from its submitted fields; optionally with another timing (counterexample A)."""
    base = rec(d, "R237")
    r = copy.deepcopy(base)
    r.update(id="CHTN-R236", statement=f"CDS #3: discontinue the ACE inhibitor or ARB {words} (medication discontinuation alert).",
             source=dict(base["source"], excerpt="IMMEDIATE medication discontinuation alert"),
             actionTiming={"text": timing, "source": {"lines": [594, 594], "excerpt": "IMMEDIATE"}},
             relations=[{"type": "refines", "target": "CHTN-R056", "note": "the same discontinuation"},
                        {"type": "refines", "target": "CHTN-R060", "note": "the same discontinuation"}],
             patterns=["conjunctions-alternatives", "temporal-conditions", "completion-of-earlier-actions"])
    r.pop("notes", None)
    i = d["requirements"].index(base)
    d["requirements"].insert(i, r)


def conflict(d, a, b, add=True):
    if add:
        rels(d, a, lambda xs: xs + [{"type": "conflicts-with", "target": "CHTN-" + b}])
        pat(d, a, add="conflicting-recommendations"); pat(d, b, add="conflicting-recommendations")
    else:
        rels(d, a, lambda xs: [x for x in xs if not (x["type"] == "conflicts-with" and x["target"] == "CHTN-" + b)])
        pat(d, a, drop="conflicting-recommendations"); pat(d, b, drop="conflicting-recommendations")


def consider_mandatory(d):  # C3: R241 'consider' recorded as an instruction
    r = rec(d, "R241")
    r.update(modality="instructed", modalityCue=None, statement="CDS #4: order biweekly growth ultrasounds (CPT 76816).",
             logic="c1 and c2 and not c3")
    r["conditions"] = [c for c in r["conditions"] if c["role"] != "judgment"]
    pat(d, "R241", drop="provider-judgment")


def redirect(d, rid, t, old, new):
    rels(d, rid, lambda xs: [dict(x, target="CHTN-" + new) if x["type"] == t and x["target"] == "CHTN-" + old else x for x in xs])


# (id, area, mutation, intended category, function, evidence substring or None). Original faults 1-26 keep their purpose.
FAULTS = [
 ("1", "slash", "R034 '/' fixed to 'and' (connective ambiguity removed)", "TRUTH", lambda d: drop_amb(d, "R034", "c1 and c2"), None),
 ("2", "qualifier", "R002 reading (a) loses 'diagnosed before 20 weeks'", "TRUTH",
  lambda d: amb_logic(d, "R002", lambda rs: rs[0].update(logic="(c1 or c2) and c3 and c4")), None),
 ("3", "boundary", "R005 'SBP ≥160' becomes 'SBP >160'", "NUMERIC", lambda d: cond(d, "R005", "SBP", text="SBP >160 mmHg"), None),
 ("4", "boundary", "R160 '<12' becomes '≤12' (the exact-12 omission disappears)", "NUMERIC",
  lambda d: cond(d, "R160", "respiratory", text="respiratory rate ≤12 breaths/minute"), None),
 ("5", "boundary", "R216 'ASCVD risk ≥10%' becomes '>10%'", "NUMERIC", lambda d: cond(d, "R216", "ASCVD", text="10-year ASCVD risk >10%"), None),
 ("6", "guard", "R105 drops 'not c5' (baseline proteinuria) in every reading", "TRUTH",
  lambda d: amb_logic(d, "R105", lambda rs: [x.update(logic=x["logic"].replace(" and not c5", "")) for x in rs]), None),
 ("7", "qualifier", "R105 headache scope collapsed to 'governs both'", "TRUTH",
  lambda d: amb_logic(d, "R105", lambda rs: [x.update(logic=x["logic"].replace("(c17 or (c18 and c19))", "((c17 or c18) and c19)")) for x in rs]), None),
 ("8", "qualifier", "R115 'without severe features' fixed to govern both", "TRUTH", lambda d: drop_amb(d, "R115", "(c1 or c2) and not c3"), None),
 ("9", "existence", "R057 unconditional reading replaced by the condition", "EXIST",
  lambda d: amb_logic(d, "R057", lambda rs: (rs[1].pop("unconditional"), rs[1].update(logic="c1"))), None),
 ("10", "existence", "R142 absent reading replaced by a present reading", "EXIST",
  lambda d: amb_logic(d, "R142", lambda rs: (rs[1].pop("absent"), rs[1].update(logic="c1 and c2"))), None),
 ("11", "necessity", "R044 'only for' prerequisite recorded as indication", "POLARITY", lambda d: cond(d, "R044", "acute", role="indication"), None),
 ("12", "polarity", "R055 trimester exclusion recorded as indication", "POLARITY", lambda d: cond(d, "R055", "trimester", role="indication"), None),
 ("13", "alternatives", "R058 loses alternative-to R057", "ALT", lambda d: rels(d, "R058", lambda xs: [x for x in xs if x["type"] != "alternative-to"]), None),
 ("14", "alternatives", "R069 alternative-to R070 (not the first alternative)", "ALT",
  lambda d: redirect(d, "R069", "alternative-to", "R068", "R070"), None),
 ("15", "follows", "R075 loses its IV hydralazine producer", "FOLLOWS", lambda d: rels(d, "R075", lambda xs: [x for x in xs if x["target"] != "CHTN-R069"]), None),
 ("16", "follows", "direction reversed: R122 follows R123 instead of R123 follows R122", "FOLLOWS",
  lambda d: (rels(d, "R123", lambda xs: [x for x in xs if not (x["type"] == "follows" and x["target"] == "CHTN-R122")]),
             rels(d, "R122", lambda xs: xs + [{"type": "follows", "target": "CHTN-R123"}])), None),
 ("17", "omission", "R161 (exactly 12) loses about R159", "ABOUT", lambda d: rels(d, "R161", lambda xs: [x for x in xs if x["target"] != "CHTN-R159"]), None),
 ("18", "conflict", "R240 loses conflicts-with R108", "CONFLICT", lambda d: rels(d, "R240", lambda xs: [x for x in xs if x["type"] != "conflicts-with"]), None),
 ("19", "identity", "R106 (classification) refines R125 (Doppler surveillance)", "IDENTITY",
  lambda d: rels(d, "R106", lambda xs: [{"type": "refines", "target": "CHTN-R125"}]), None),
 ("20", "dependency", "R168 depends-on R066 (category applies under one 402 reading only)", "DEP",
  lambda d: rels(d, "R168", lambda xs: xs + [{"type": "depends-on", "target": "CHTN-R066"}]), None),
 ("21", "dependency", "R155 (magnesium) loses depends-on R009 (superimposed preeclampsia)", "DEP",
  lambda d: rels(d, "R155", lambda xs: [x for x in xs if x["target"] != "CHTN-R009"]), None),
 ("22", "group", "R079 loses its row's shared condition", "GROUP", f_shared, None),
 ("23", "temporal", "R141 delivery window starts at 37 0/7", "TEMPORAL", lambda d: rec(d, "R141")["actionTiming"].update(text="37 0/7 to 39 6/7 weeks"), None),
 ("24", "temporal", "R066 '≥15 minutes' becomes '≥10 minutes'", "NUMERIC", lambda d: cond(d, "R066", "minutes", text="for ≥10 minutes"), None),
 ("25", "count", "report conditional-follow-up = 12 records (the follows edge count)", "COUNT", lambda d: {"conditional-follow-up": 12}, None),
 ("26", "modality", "R223 'should trigger' recorded as required", "ANCHOR", lambda d: rec(d, "R223").update(modality="required"), None),
 # repair 1: branch controls (F1)
 ("B1", "branch", "restore the submitted R146 guard (no 'presenting later')", "BRANCH", lambda d: drop_later(d, "R146", "c1 and not c2"), "348: both branches apply"),
 ("B2", "branch", "restore the submitted R148 guard", "BRANCH", lambda d: drop_later(d, "R148", "c1 and not c2"), "349: both branches apply"),
 ("B3", "branch", "restore the submitted R150 guard", "BRANCH", lambda d: drop_later(d, "R150", "c1 and c2 and c3"), "350: both branches apply"),
 ("B4", "branch", "reverse the later-presentation guard of R147", "BRANCH",
  lambda d: rec(d, "R147").update(logic="(c1 and not c2) and not c3"), "CHTN-R147 polarity"),
 ("B5", "branch", "R151 loses its population restriction 'stable'", "BRANCH",
  lambda d: rec(d, "R151").update(logic="(c1 and c2) and c4"), "350: a branch applies outside the population"),
 ("B6", "branch", "R147 logic lets both branches apply ('or')", "BRANCH",
  lambda d: rec(d, "R147").update(logic="(c1 and not c2) or c3"), "348: both branches apply"),
 ("B7", "branch", "R151 copies the fixed guard: neither applies when presenting later", "BRANCH",
  lambda d: rec(d, "R151").update(logic="(c1 and c2 and c3) and not c4"), "350: neither branch applies"),
 ("B8", "branch", "R147 bound becomes 'later than 36 0/7 weeks'", "BRANCH",
  lambda d: cond(d, "R147", "presenting later", text="presenting later than 36 0/7 weeks"), "CHTN-R147 boundary"),
 # action controls (F2, counterexample A and B)
 ("A1", "action", "restore the submitted R236 (discontinuation, refines R056/R060)", "ACTION", lambda d: alert_record(d), "594: CHTN-R236"),
 ("A2", "action", "R236 restored with 'immediately' -> 'at the next visit' (counterexample A)", "ACTION",
  lambda d: alert_record(d, "at the next visit", "at the next visit"), "'at the next visit' is not in its own excerpt"),
 ("A3", "action", "R237 (switch) refines R056 (discontinue)", "REFINES",
  lambda d: rels(d, "R237", lambda xs: xs + [{"type": "refines", "target": "CHTN-R056"}]), "unexpected refines CHTN-R237@594 -> CHTN-R056@201"),
 ("A4", "action", "R232 education replaced by the action it describes", "ACTION",
  lambda d: statement(d, "R232", "educate patient to continue (aspirin)", "continue aspirin"), "lost the action 'educate patient to continue'"),
 ("A5", "qualifier", "R112 statement drops 'individualized' (counterexample B)", "QUALIFIER",
  lambda d: statement(d, "R112", "individualized, ", ""), "CHTN-R112 statement lost 'individualized'"),
 ("A6", "qualifier", "R113 (paired BPP alternative) drops 'individualized'", "QUALIFIER",
  lambda d: statement(d, "R113", "individualized, ", ""), "CHTN-R113 statement lost 'individualized'"),
 # conflict controls (F3)
 ("C1", "conflict", "restore R241 conflicts-with R122 (with endpoint patterns)", "CONFLICT",
  lambda d: conflict(d, "R241", "R122"), "cds4_us conflicts-with gus322: cds4_us is an optional consideration"),
 ("C2", "conflict", "remove the justified R005 -> R004 conflict (with patterns)", "CONFLICT",
  lambda d: conflict(d, "R005", "R004", add=False), "missing ('conflicts-with', 'severe', 'mild')"),
 ("C3", "conflict", "R241 'consider' recorded as a mandatory order", "MODALITY", consider_mandatory,
  "599: CHTN-R241 'consider' recorded as instructed"),
 ("C4", "conflict", "the NST conflict attached to the BPP alternative R109", "CONFLICT",
  lambda d: (redirect(d, "R240", "conflicts-with", "R108", "R109"), pat(d, "R108", drop="conflicting-recommendations"),
             pat(d, "R109", add="conflicting-recommendations")), "unexpected ('conflicts-with', 'cds4_nst', 'bpp307')"),
 ("C5", "conflict", "obsolete conflicting-recommendations pattern left on R122", "CONFLICT",
  lambda d: pat(d, "R122", add="conflicting-recommendations"), "pattern conflicting-recommendations on gus322"),
 # refinement controls (F4 and the audit)
 ("R1", "refines", "restore R035 refines R034 (goal -> threshold)", "REFINES",
  lambda d: rels(d, "R035", lambda xs: xs + [{"type": "refines", "target": "CHTN-R034"}]), "unexpected refines CHTN-R035@143 -> CHTN-R034@142"),
 ("R2", "refines", "remove the goal -> goal refinement R235 -> R035", "REFINES",
  lambda d: rels(d, "R235", lambda xs: [x for x in xs if x["type"] != "refines"]), "missing refines CHTN-R235@589 -> CHTN-R035@143"),
 ("R3", "refines", "remove the initiation -> initiation refinement R184 -> R034", "REFINES",
  lambda d: rels(d, "R184", lambda xs: [x for x in xs if x["type"] != "refines"]), "missing refines CHTN-R184@429 -> CHTN-R034@142"),
 ("R4", "refines", "R057 (switch to labetalol) refines R036 (labetalol regimen)", "REFINES",
  lambda d: rels(d, "R057", lambda xs: xs + [{"type": "refines", "target": "CHTN-R036"}]), "unexpected refines CHTN-R057@201 -> CHTN-R036@149"),
 ("R5", "refines", "R110 (NST, 308) refines R109 (BPP, 307) instead of R108", "REFINES",
  lambda d: redirect(d, "R110", "refines", "R108", "R109"), "unexpected refines CHTN-R110@308 -> CHTN-R109@307"),
 ("R6", "refines", "reversed: R120 refines R123", "REFINES",
  lambda d: (rels(d, "R123", lambda xs: [x for x in xs if not (x["type"] == "refines" and x["target"] == "CHTN-R120")]),
             rels(d, "R120", lambda xs: xs + [{"type": "refines", "target": "CHTN-R123"}])), "unexpected refines CHTN-R120@318 -> CHTN-R123@323"),
 # repair 2 relationship controls (R1): scheduling a visit is not receiving it; nearby accepted edges stay protected
 ("S1", "refines", "restore only R242 (schedule visit) refines R175 (in-person visit)", "REFINES",
  lambda d: rels(d, "R242", lambda xs: xs + [{"type": "refines", "target": "CHTN-R175"}]), "unexpected refines CHTN-R242@604 -> CHTN-R175@421"),
 ("S2", "refines", "restore R242 -> R175 and remove the valid R235 -> R035 (refines total unchanged)", "REFINES",
  lambda d: (rels(d, "R242", lambda xs: xs + [{"type": "refines", "target": "CHTN-R175"}]),
             rels(d, "R235", lambda xs: [x for x in xs if x["type"] != "refines"])), "unexpected refines CHTN-R242@604 -> CHTN-R175@421"),
 ("S3", "refines", "reversed: R175 refines R242", "REFINES",
  lambda d: rels(d, "R175", lambda xs: xs + [{"type": "refines", "target": "CHTN-R242"}]), "unexpected refines CHTN-R175@421 -> CHTN-R242@604"),
 ("S4", "follows", "removed edge replaced by R242 follows R175 (with its pattern)", "FOLLOWS",
  lambda d: (rels(d, "R242", lambda xs: xs + [{"type": "follows", "target": "CHTN-R175"}]), pat(d, "R242", add="conditional-follow-up")),
  "unexpected ('follows', 'cds5_visit', 'CHTN-R175')"),
 ("S4b", "dependency", "removed edge replaced by R242 depends-on R175", "DEP",
  lambda d: rels(d, "R242", lambda xs: xs + [{"type": "depends-on", "target": "CHTN-R175"}]), "cds5_visit: depends-on"),
 ("S5", "refines", "remove the accepted NST ordering refinement R240 -> R108", "REFINES",
  lambda d: rels(d, "R240", lambda xs: [x for x in xs if x["type"] != "refines"]), "missing refines CHTN-R240@599 -> CHTN-R108@307"),
 # repair 2 asserted-timing controls (O1): only the named field changes; guard, actionTiming and quotation stay correct
 ("T1", "timing", "R146 asserted 37 -> 38 weeks (the review's .replace(': 37 0/7 weeks', ': 38 0/7 weeks'))", "ASSERTED",
  lambda d: statement(d, "R146", ": 37 0/7 weeks", ": 38 0/7 weeks"), "348: CHTN-R146 asserted timing '38 0/7 weeks', source '37 0/7 weeks'"),
 ("T2", "timing", "R148 asserted 37 -> 36 weeks", "ASSERTED",
  lambda d: statement(d, "R148", ": 37 0/7 weeks", ": 36 0/7 weeks"), "349: CHTN-R148 asserted timing '36 0/7 weeks', source '37 0/7 weeks'"),
 ("T3", "timing", "R150 asserted 34 -> 37 weeks", "ASSERTED",
  lambda d: statement(d, "R150", ": 34 0/7 weeks", ": 37 0/7 weeks"), "350: CHTN-R150 asserted timing '37 0/7 weeks', source '34 0/7 weeks'"),
 ("T4", "timing", "R146 asserted timing removed", "ASSERTED",
  lambda d: statement(d, "R146", ": 37 0/7 weeks (", ": ("), "348: CHTN-R146 asserted timing missing"),
 ("T5", "timing", "R146 contradictory second asserted timing added", "ASSERTED",
  lambda d: statement(d, "R146", ": 37 0/7 weeks (", ": 37 0/7 weeks or 38 0/7 weeks ("), "348: CHTN-R146 multiple asserted timings"),
 ("T6", "timing", "R146 asserted 37 0/7 -> 37 1/7 weeks", "ASSERTED",
  lambda d: statement(d, "R146", ": 37 0/7 weeks", ": 37 1/7 weeks"), "348: CHTN-R146 asserted timing '37 1/7 weeks'"),
 ("T7", "timing", "R146 actionTiming 37 -> 38 weeks, statement kept", "ASSERTED",
  lambda d: rec(d, "R146")["actionTiming"].update(text="38 0/7 weeks"), "348: CHTN-R146 actionTiming '38 0/7 weeks', source '37 0/7 weeks'"),
 ("T8", "timing", "R146 statement guard 37 -> 36 weeks, asserted timing kept", "ASSERTED",
  lambda d: statement(d, "R146", "later than 37 0/7 weeks:", "later than 36 0/7 weeks:"), "348: CHTN-R146 guard timing '36 0/7 weeks'"),
 ("T9", "timing", "R147 at diagnosis -> 37 0/7 weeks, reference kept", "ASSERTED",
  lambda d: statement(d, "R147", ": at diagnosis if", ": 37 0/7 weeks if"), "348: CHTN-R147 asserted timing '37 0/7 weeks', source 'at diagnosis'"),
 ("T10", "timing", "R151 operative 'at diagnosis' replaced, kept only inside a quotation", "ASSERTED",
  lambda d: statement(d, "R151", ": at diagnosis if presenting later (later than 34 0/7 weeks).",
                      ": promptly if presenting later (later than 34 0/7 weeks; 'or at diagnosis if presenting later')."),
  "350: CHTN-R151 malformed asserted timing 'promptly'"),
]
CONTROLS = [("truth: T7 slash", FAULTS[0][4], "TRUTH"), ("numeric: R005", FAULTS[2][4], "NUMERIC"),
            ("existence: R142", FAULTS[9][4], "EXIST")]
# Evidence the strengthened verifier must give on the submitted records (6018c78), one per review finding.
ORIGINAL_EVIDENCE = {
 "F1": ["348: both branches apply", "349: both branches apply", "350: both branches apply"],
 "F2": ["594: CHTN-R236 records the alert or a discontinuation"],
 "F3": ["unexpected ('conflicts-with', 'cds4_us', 'gus322')", "cds4_us conflicts-with gus322: cds4_us is an optional consideration"],
 "F4": ["unexpected refines CHTN-R035@143 -> CHTN-R034@142"],
}


def changed_fields(a, b):
    """record.field pairs that differ between two record sets (and top-level fields)."""
    ra, rb = {r["id"]: r for r in a["requirements"]}, {r["id"]: r for r in b["requirements"]}
    out = [k for k in sorted(set(a) | set(b)) if k != "requirements" and a.get(k) != b.get(k)]
    for i in sorted(set(ra) | set(rb)):
        if i not in ra or i not in rb:
            out.append(f"{i} {'added' if i in rb else 'removed'}")
        else:
            out += [f"{i}.{k}" for k in sorted(set(ra[i]) | set(rb[i])) if ra[i].get(k) != rb[i].get(k)]
    return out


# Verifier-weakening controls (repair 2): (label, source substitutions, fault ids to run, output the weakened copy must show).
WEAKEN = [
 ("7 V7 removed (call deleted): T1 escapes", [("    v_asserted(recs, P)\n", "")], "T1",
  ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("8 V7 weakened to 'expected timing appears in the statement': T1 escapes",
  [("    return op == want" "  # strict:", "    return want in statement  # weakened:")], "T1", ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("9 R1 expectation reintroduced (R242 -> R175 back in the inventory, refines 100): repaired records fail, S1 escapes",
  [(" # repair 2 (R1): ((604, '#5: schedule'), (421, 'hypertensive')) removed: scheduling a visit is not receiving it\n",
    " ((604, '#5: schedule'), (421, 'hypertensive')),\n"), ('REL_COUNTS = {"depends-on": 320, ' '"refines": 99,', 'REL_COUNTS = {"depends-on": 320, "refines": 100,')], "S1",
  ["missing refines CHTN-R242@604 -> CHTN-R175@421", "| NO", "RESULT: FAIL"]),
]


def run_fault(d, fid, area, what, cat, mut, ev):
    m = copy.deepcopy(d); before = json.dumps(m, sort_keys=True)
    try:
        claims = mut(m)
    except Exception as e:  # a broken setup is never a detection
        print(f"{fid} {area} {what} | SETUP ERROR {type(e).__name__}: {e} | NO"); return False
    claims = claims if isinstance(claims, dict) else None
    if json.dumps(m, sort_keys=True) == before and not claims:
        print(f"{fid} {area} {what} | mutation had no effect | NO"); return False
    try:
        st2, codes2 = checker(m)
        probs = verify(m, claims)
    except Exception as e:
        print(f"{fid} {area} {what} | CRASH {type(e).__name__}: {e} | NO"); return False
    cats = sorted({c for c, _ in probs})
    hit = [msg for c, msg in probs if c == cat and (ev is None or ev in msg)]
    print(f"{fid} {area} {what} | {cat} | checker {st2} {codes2} | {cats} | {'yes' if hit else 'NO'}")
    print(f"     changed: {', '.join(changed_fields(d, m)) or '(report claim only)'}")
    if hit and ev:
        print(f"     evidence: {hit[0][:150]}")
    return bool(hit)


def verifier_controls(d):
    """Each control breaks the input or the verifier's own expectations; it must fail for the intended reason."""
    ok = 0; n = 0

    def expect(label, probs, cat, ev):
        nonlocal ok, n
        n += 1
        hit = [m for c, m in probs if c == cat and ev in m]
        print(f"verifier control {label}: {'fails as intended' if hit else 'MISSED'}" + (f" ({hit[0][:110]})" if hit else ""))
        ok += bool(hit)

    m = copy.deepcopy(d); m["requirements"].remove(rec(m, "R237"))
    expect("1 missing expected record (R237 deleted)", verify(m), "ANCHOR", "cds3_lab: 0 records")
    m = copy.deepcopy(d); redirect(m, "R238", "alternative-to", "R237", "R239")
    expect("2 incorrect relationship target (R238 alternative-to R239)", verify(m), "ALT", "unexpected ('alternative-to', 'cds3_nif', 'cds3_cou')")
    with tempfile.TemporaryDirectory() as t:
        cases = [("3a checker missing (exit 2, no RESULT line)", os.path.join(t, "missing.py"), "disagree"),
                 ("3b checker says pass but exits 1", os.path.join(t, "lie.py"), "disagree"),
                 ("3c checker exits 0 without a RESULT line", os.path.join(t, "silent.py"), "disagree")]
        open(cases[1][1], "w").write("import sys\nprint('RESULT: pass (0 problems)')\nsys.exit(1)\n")
        open(cases[2][1], "w").write("print('nothing')\n")
        for label, path, want in cases:
            n += 1
            try:
                st, _ = checker(d, path); got = st
            except CheckerDisagreement:
                got = "disagree"
            print(f"verifier control {label}: {'fails as intended' if got == want else 'MISSED'} ({got})")
            ok += got == want
    m = copy.deepcopy(d); cond(m, "R146", "gestational", text="xyz")
    expect("4a invalid oracle input (unmapped condition text)", verify(m), "BRANCH", "no concept for condition 'xyz'")
    m = copy.deepcopy(d); rec(m, "R147")["logic"] = "c1 and and c3"
    expect("4b invalid oracle input (malformed logic)", verify(m), "BRANCH", "348: oracle error")
    saved = SPEC["REFINES"]
    SPEC["REFINES"] = [e for e in saved if e != ((589, "<140/90 mmhg."), (143, "antihypertensive"))]
    try:
        expect("5 removed required expectation (goal -> goal edge dropped from the spec)", verify(d), "REFINES",
               "unexpected refines CHTN-R235@589 -> CHTN-R035@143")
    finally:
        SPEC["REFINES"] = saved
    SPEC["CASES"] = [c if c[0] != "T8" else (c[0], c[1], c[2], c[3], [True, False]) for c in CASES]
    try:
        expect("6 deliberately incorrect expected result (T8)", verify(d), "TRUTH", "T8 thr")
    finally:
        SPEC["CASES"] = None
    # 7-9 (repair 2): weaken or revert this verifier in a temporary copy of its own source; the targeted faults must escape
    me = open(os.path.abspath(__file__), encoding="utf-8").read()
    for label, edits, ids, need in WEAKEN:
        n += 1
        src = me; applied = True
        for old, new in edits:
            applied &= src.count(old) == 1
            src = src.replace(old, new)
        if not applied:
            print(f"verifier control {label}: MISSED (substitution not applied exactly once)"); continue
        with tempfile.TemporaryDirectory() as t:
            p = os.path.join(t, "weakened.py")
            open(p, "w", encoding="utf-8").write(src)
            cp = subprocess.run([sys.executable, "-I"] + (["-O"] if sys.flags.optimize else []) +
                                [p, K, "--records", RECORDS, "--fault-ids", ids], capture_output=True, text=True)
        out = cp.stdout
        good = cp.returncode == 1 and all(x in out for x in need) and "Traceback" not in cp.stderr
        print(f"verifier control {label}: {'fails as intended' if good else 'MISSED'} (exit {cp.returncode}; "
              + "; ".join([f"fault {l.split()[0]} detected: {l.rsplit('|', 1)[1].strip()}" for l in out.splitlines()
                           if l.startswith(tuple(i + " " for i in ids.split(",")))]
                          + [l.strip()[:80] for l in out.splitlines() if "missing refines" in l]) + ")")
        ok += good
    return ok == n


def at_commit(sha):
    """The records file at SHA (git show), or None."""
    top = subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True)
    if top.returncode != 0:
        print("--original needs a git checkout"); return False
    rel = os.path.relpath(os.path.abspath(REL_RECORDS), top.stdout.strip())
    cp = subprocess.run(["git", "show", f"{sha}:{rel}"], capture_output=True, text=True)
    if cp.returncode != 0:
        print(f"git show {sha}:{rel} failed: {cp.stderr.strip()}"); return False
    return json.loads(cp.stdout)


def original(sha):
    """Run on the submitted records at SHA; require identifiable evidence for F1-F4."""
    d0 = at_commit(sha)
    if d0 is None:
        return False
    st, codes = checker(d0); probs = verify(d0)
    print(f"original records {sha}: checker {st} {codes}; semantic problems {len(probs)}; categories {sorted({c for c, _ in probs})}")
    good = True
    for f, evs in ORIGINAL_EVIDENCE.items():
        for ev in evs:
            hit = [f"{c}: {m}" for c, m in probs if ev in m]
            print(f"  {f}: {'rejected' if hit else 'NOT REJECTED'}: {hit[0][:160] if hit else ev}")
            good &= bool(hit)
    return good


REPAIR1_EVIDENCE = "unexpected refines CHTN-R242@604 -> CHTN-R175@421"


def repair1(sha):
    """Run on the repair 1 records at SHA: rejected for the R242 -> R175 refinement, and for nothing else but its count."""
    d0 = at_commit(sha)
    if d0 is None:
        return False
    st, codes = checker(d0); probs = verify(d0)
    print(f"repair 1 records {sha}: checker {st} {codes}; semantic problems {len(probs)}")
    for p in probs:
        print("   ", p)
    hit = any(c == "REFINES" and REPAIR1_EVIDENCE in m for c, m in probs)
    other = [p for p in probs if REPAIR1_EVIDENCE not in p[1]
             and not (p[0] == "COUNT" and p[1].startswith("relations ") and "'refines': 100" in p[1])]
    print(f"  R1: {'rejected' if hit else 'NOT REJECTED'}: {REPAIR1_EVIDENCE}; other problems {len(other)}")
    return st == "pass" and hit and not other


def main():
    d = json.load(open(RECORDS, encoding="utf-8"))
    bad = 0
    st, codes = checker(d); probs = verify(d)
    print(f"positive control (records under test): checker {st} {codes}; semantic problems {len(probs)}")
    for p in probs:
        print("   ", p)
    bad += st != "pass" or bool(probs)
    if "--fault-ids" in sys.argv:  # weakening controls: positive control and the named faults only
        ids = sys.argv[sys.argv.index("--fault-ids") + 1].split(",")
        sel = [f for f in FAULTS if f[0] in ids]
        bad += len(sel) != len(ids)
        for f in sel:
            bad += not run_fault(d, *f)
        print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
        sys.exit(1 if bad else 0)
    r1 = [x["target"] for r in d["requirements"] if r["source"]["lines"][0] == 604 and "schedule postpartum" in r["statement"].lower()
          for x in r.get("relations", []) if x["type"] == "refines"]
    print(f"positive control R1: the line-604 scheduling record has refines targets {r1} (expected none)")
    bad += bool(r1)
    print(f"truth cases {len(CASES) + len(CLASSIFY)}; numeric rows {sum(len(r) for *_, r in NUMERIC)}; timing {len(TIMING)}; "
          f"anchors {len(A)}; branch pairs {len(BRANCHES)}; refines inventory {sum(1 for e in REFINES)}; qualifier rows {len(QUAL)}; asserted-timing rows {len(ASSERTED)}")
    for label, mut, cat in CONTROLS:
        m = copy.deepcopy(d); mut(m); cats = {c for c, _ in verify(m)}
        print(f"negative control {label}: semantic {sorted(cats)} -> {'caught' if cat in cats else 'MISSED'}")
        bad += cat not in cats
    bad += not verifier_controls(d)
    if "--faults" in sys.argv:
        print("fault | intended | checker | semantic categories | detected")
        for f in FAULTS:
            bad += not run_fault(d, *f)
        st, codes = checker(d); probs = verify(d)
        print(f"positive control after faults: checker {st} {codes}; semantic problems {len(probs)}")
        bad += st != "pass" or bool(probs)
    if "--original" in sys.argv:
        bad += not original(sys.argv[sys.argv.index("--original") + 1])
    if "--repair1" in sys.argv:
        bad += not repair1(sys.argv[sys.argv.index("--repair1") + 1])
    print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
    sys.exit(1 if bad else 0)


main()
```

### 23.9 Verification results (repair 2)

Output of the run above:

```
positive control (records under test): checker pass []; semantic problems 0
positive control R1: the line-604 scheduling record has refines targets [] (expected none)
truth cases 32; numeric rows 72; timing 17; anchors 117; branch pairs 3; refines inventory 99; qualifier rows 35; asserted-timing rows 3
negative control truth: T7 slash: semantic ['COUNT', 'TRUTH'] -> caught
negative control numeric: R005: semantic ['CONFLICT', 'NUMERIC', 'TRUTH'] -> caught
negative control existence: R142: semantic ['EXIST', 'TRUTH'] -> caught
verifier control 1 missing expected record (R237 deleted): fails as intended (cds3_lab: 0 records at line 594 with 'switch to labetalol (' (instructed))
verifier control 2 incorrect relationship target (R238 alternative-to R239): fails as intended (unexpected ('alternative-to', 'cds3_nif', 'cds3_cou'))
verifier control 3a checker missing (exit 2, no RESULT line): fails as intended (disagree)
verifier control 3b checker says pass but exits 1: fails as intended (disagree)
verifier control 3c checker exits 0 without a RESULT line: fails as intended (disagree)
verifier control 4a invalid oracle input (unmapped condition text): fails as intended (348: oracle error CHTN-R146: no concept for condition 'xyz')
verifier control 4b invalid oracle input (malformed logic): fails as intended (348: oracle error expected an operand, found 'and' in 'c1 and and c3')
verifier control 5 removed required expectation (goal -> goal edge dropped from the spec): fails as intended (unexpected refines CHTN-R235@589 -> CHTN-R035@143)
verifier control 6 deliberately incorrect expected result (T8): fails as intended (T8 thr: [True, True], expected [True, False])
verifier control 7 V7 removed (call deleted): T1 escapes: fails as intended (exit 1; fault T1 detected: NO)
verifier control 8 V7 weakened to 'expected timing appears in the statement': T1 escapes: fails as intended (exit 1; fault T1 detected: NO)
verifier control 9 R1 expectation reintroduced (R242 -> R175 back in the inventory, refines 100): repaired records fail, S1 escapes: fails as intended (exit 1; fault S1 detected: NO; ('REFINES', 'missing refines CHTN-R242@604 -> CHTN-R175@421'))
fault | intended | checker | semantic categories | detected
1 slash R034 '/' fixed to 'and' (connective ambiguity removed) | TRUTH | checker fail ['E-PATTERN'] | ['COUNT', 'TRUTH'] | yes
     changed: CHTN-R034.ambiguities, CHTN-R034.logic
2 qualifier R002 reading (a) loses 'diagnosed before 20 weeks' | TRUTH | checker fail ['E-PATTERN'] | ['TRUTH'] | yes
     changed: CHTN-R002.ambiguities
3 boundary R005 'SBP ≥160' becomes 'SBP >160' | NUMERIC | checker pass [] | ['CONFLICT', 'NUMERIC', 'TRUTH'] | yes
     changed: CHTN-R005.conditions
4 boundary R160 '<12' becomes '≤12' (the exact-12 omission disappears) | NUMERIC | checker pass [] | ['NUMERIC'] | yes
     changed: CHTN-R160.conditions
5 boundary R216 'ASCVD risk ≥10%' becomes '>10%' | NUMERIC | checker pass [] | ['NUMERIC'] | yes
     changed: CHTN-R216.conditions
6 guard R105 drops 'not c5' (baseline proteinuria) in every reading | TRUTH | checker fail ['E-LOGIC'] | ['TRUTH'] | yes
     changed: CHTN-R105.ambiguities
7 qualifier R105 headache scope collapsed to 'governs both' | TRUTH | checker fail ['E-AMBIG'] | ['TRUTH'] | yes
     changed: CHTN-R105.ambiguities
8 qualifier R115 'without severe features' fixed to govern both | TRUTH | checker pass [] | ['COUNT', 'TRUTH'] | yes
     changed: CHTN-R115.ambiguities, CHTN-R115.logic
9 existence R057 unconditional reading replaced by the condition | EXIST | checker fail ['E-AMBIG'] | ['EXIST', 'TRUTH'] | yes
     changed: CHTN-R057.ambiguities
10 existence R142 absent reading replaced by a present reading | EXIST | checker fail ['E-GROUP', 'E-PATTERN'] | ['EXIST', 'TRUTH'] | yes
     changed: CHTN-R142.ambiguities
11 necessity R044 'only for' prerequisite recorded as indication | POLARITY | checker fail ['E-PATTERN'] | ['POLARITY', 'TRUTH'] | yes
     changed: CHTN-R044.conditions
12 polarity R055 trimester exclusion recorded as indication | POLARITY | checker fail ['E-PATTERN'] | ['POLARITY'] | yes
     changed: CHTN-R055.conditions
13 alternatives R058 loses alternative-to R057 | ALT | checker fail ['E-PATTERN'] | ['ALT', 'COUNT'] | yes
     changed: CHTN-R058.relations
14 alternatives R069 alternative-to R070 (not the first alternative) | ALT | checker pass [] | ['ALT'] | yes
     changed: CHTN-R069.relations
15 follows R075 loses its IV hydralazine producer | FOLLOWS | checker pass [] | ['COUNT', 'FOLLOWS'] | yes
     changed: CHTN-R075.relations
16 follows direction reversed: R122 follows R123 instead of R123 follows R122 | FOLLOWS | checker fail ['E-PATTERN'] | ['COUNT', 'FOLLOWS'] | yes
     changed: CHTN-R122.relations, CHTN-R123.relations
17 omission R161 (exactly 12) loses about R159 | ABOUT | checker pass [] | ['ABOUT', 'COUNT'] | yes
     changed: CHTN-R161.relations
18 conflict R240 loses conflicts-with R108 | CONFLICT | checker fail ['E-PATTERN'] | ['CONFLICT', 'COUNT'] | yes
     changed: CHTN-R240.relations
19 identity R106 (classification) refines R125 (Doppler surveillance) | IDENTITY | checker pass [] | ['IDENTITY', 'REFINES'] | yes
     changed: CHTN-R106.relations
20 dependency R168 depends-on R066 (category applies under one 402 reading only) | DEP | checker fail ['E-PATTERN'] | ['COUNT', 'DEP'] | yes
     changed: CHTN-R168.relations
21 dependency R155 (magnesium) loses depends-on R009 (superimposed preeclampsia) | DEP | checker pass [] | ['COUNT', 'DEP'] | yes
     changed: CHTN-R155.relations
22 group R079 loses its row's shared condition | GROUP | checker fail ['E-GROUP', 'E-PATTERN'] | ['COUNT', 'GROUP'] | yes
     changed: CHTN-R079.conditions, CHTN-R079.logic
23 temporal R141 delivery window starts at 37 0/7 | TEMPORAL | checker pass [] | ['ACTION', 'TEMPORAL'] | yes
     changed: CHTN-R141.actionTiming
24 temporal R066 '≥15 minutes' becomes '≥10 minutes' | NUMERIC | checker pass [] | ['NUMERIC', 'TEMPORAL', 'TRUTH'] | yes
     changed: CHTN-R066.conditions
25 count report conditional-follow-up = 12 records (the follows edge count) | COUNT | checker pass [] | ['COUNT'] | yes
     changed: (report claim only)
26 modality R223 'should trigger' recorded as required | ANCHOR | checker pass [] | ['ANCHOR', 'FOLLOWS'] | yes
     changed: CHTN-R223.modality
B1 branch restore the submitted R146 guard (no 'presenting later') | BRANCH | checker pass [] | ['ASSERTED', 'BRANCH', 'COUNT'] | yes
     changed: CHTN-R146.conditions, CHTN-R146.logic
     evidence: 348: both branches apply on 1 assignments (CHTN-R146, CHTN-R147)
B2 branch restore the submitted R148 guard | BRANCH | checker pass [] | ['ASSERTED', 'BRANCH', 'COUNT'] | yes
     changed: CHTN-R148.conditions, CHTN-R148.logic
     evidence: 349: both branches apply on 1 assignments (CHTN-R148, CHTN-R149)
B3 branch restore the submitted R150 guard | BRANCH | checker fail ['E-PATTERN'] | ['ASSERTED', 'BRANCH', 'COUNT'] | yes
     changed: CHTN-R150.conditions, CHTN-R150.logic
     evidence: 350: both branches apply on 1 assignments (CHTN-R150, CHTN-R151)
B4 branch reverse the later-presentation guard of R147 | BRANCH | checker fail ['E-POLARITY'] | ['BRANCH'] | yes
     changed: CHTN-R147.logic
     evidence: 348: CHTN-R147 polarity on 'presenting later' is ([True], [False]), expected (False, True)
B5 branch R151 loses its population restriction 'stable' | BRANCH | checker fail ['E-LOGIC'] | ['BRANCH'] | yes
     changed: CHTN-R151.logic
     evidence: 350: a branch applies outside the population on 1 assignments
B6 branch R147 logic lets both branches apply ('or') | BRANCH | checker fail ['E-PATTERN'] | ['BRANCH'] | yes
     changed: CHTN-R147.logic
     evidence: 348: both branches apply on 1 assignments (CHTN-R146, CHTN-R147)
B7 branch R151 copies the fixed guard: neither applies when presenting later | BRANCH | checker fail ['E-POLARITY'] | ['BRANCH'] | yes
     changed: CHTN-R151.logic
     evidence: 350: neither branch applies on 1 in-population assignments
B8 branch R147 bound becomes 'later than 36 0/7 weeks' | BRANCH | checker pass [] | ['ASSERTED', 'BRANCH'] | yes
     changed: CHTN-R147.conditions
     evidence: 348: CHTN-R147 boundary 'later than 36 0/7 weeks' differs from the row's 37 0/7 weeks
A1 action restore the submitted R236 (discontinuation, refines R056/R060) | ACTION | checker pass [] | ['ACTION', 'COUNT', 'GROUP', 'REFINES'] | yes
     changed: CHTN-R236 added
     evidence: 594: CHTN-R236 records the alert or a discontinuation: 'CDS #3: discontinue the ACE inhibitor or ARB immediately (medication discontinuation alert).'
A2 action R236 restored with 'immediately' -> 'at the next visit' (counterexample A) | ACTION | checker pass [] | ['ACTION', 'COUNT', 'GROUP', 'REFINES'] | yes
     changed: CHTN-R236 added
     evidence: CHTN-R236: actionTiming 'at the next visit' is not in its own excerpt 'IMMEDIATE'
A3 action R237 (switch) refines R056 (discontinue) | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R237.relations
     evidence: unexpected refines CHTN-R237@594 -> CHTN-R056@201
A4 action R232 education replaced by the action it describes | ACTION | checker pass [] | ['ACTION', 'ANCHOR'] | yes
     changed: CHTN-R232.statement
     evidence: 584 CHTN-R232: statement lost the action 'educate patient to continue': 'CDS #1: continue aspirin until delivery.'
A5 qualifier R112 statement drops 'individualized' (counterexample B) | QUALIFIER | checker pass [] | ['QUALIFIER'] | yes
     changed: CHTN-R112.statement
     evidence: 309: CHTN-R112 statement lost 'individualized'
A6 qualifier R113 (paired BPP alternative) drops 'individualized' | QUALIFIER | checker pass [] | ['QUALIFIER'] | yes
     changed: CHTN-R113.statement
     evidence: 309: CHTN-R113 statement lost 'individualized'
C1 conflict restore R241 conflicts-with R122 (with endpoint patterns) | CONFLICT | checker pass [] | ['CONFLICT', 'COUNT'] | yes
     changed: CHTN-R122.patterns, CHTN-R241.patterns, CHTN-R241.relations
     evidence: cds4_us conflicts-with gus322: cds4_us is an optional consideration
C2 conflict remove the justified R005 -> R004 conflict (with patterns) | CONFLICT | checker pass [] | ['CONFLICT', 'COUNT'] | yes
     changed: CHTN-R004.patterns, CHTN-R005.patterns, CHTN-R005.relations
     evidence: missing ('conflicts-with', 'severe', 'mild')
C3 conflict R241 'consider' recorded as a mandatory order | MODALITY | checker pass [] | ['ACTION', 'ANCHOR', 'COUNT', 'MODALITY', 'QUALIFIER', 'REFINES'] | yes
     changed: CHTN-R241.conditions, CHTN-R241.logic, CHTN-R241.modality, CHTN-R241.modalityCue, CHTN-R241.patterns, CHTN-R241.statement
     evidence: 599: CHTN-R241 'consider' recorded as instructed without a judgment condition
C4 conflict the NST conflict attached to the BPP alternative R109 | CONFLICT | checker pass [] | ['CONFLICT'] | yes
     changed: CHTN-R108.patterns, CHTN-R109.patterns, CHTN-R240.relations
     evidence: unexpected ('conflicts-with', 'cds4_nst', 'bpp307')
C5 conflict obsolete conflicting-recommendations pattern left on R122 | CONFLICT | checker fail ['E-PATTERN'] | ['CONFLICT', 'COUNT'] | yes
     changed: CHTN-R122.patterns
     evidence: pattern conflicting-recommendations on gus322 does not match conflict endpoints
R1 refines restore R035 refines R034 (goal -> threshold) | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R035.relations
     evidence: unexpected refines CHTN-R035@143 -> CHTN-R034@142
R2 refines remove the goal -> goal refinement R235 -> R035 | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R235.relations
     evidence: missing refines CHTN-R235@589 -> CHTN-R035@143
R3 refines remove the initiation -> initiation refinement R184 -> R034 | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R184.relations
     evidence: missing refines CHTN-R184@429 -> CHTN-R034@142
R4 refines R057 (switch to labetalol) refines R036 (labetalol regimen) | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R057.relations
     evidence: unexpected refines CHTN-R057@201 -> CHTN-R036@149
R5 refines R110 (NST, 308) refines R109 (BPP, 307) instead of R108 | REFINES | checker pass [] | ['REFINES'] | yes
     changed: CHTN-R110.relations
     evidence: unexpected refines CHTN-R110@308 -> CHTN-R109@307
R6 refines reversed: R120 refines R123 | REFINES | checker pass [] | ['REFINES'] | yes
     changed: CHTN-R120.relations, CHTN-R123.relations
     evidence: unexpected refines CHTN-R120@318 -> CHTN-R123@323
S1 refines restore only R242 (schedule visit) refines R175 (in-person visit) | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R242.relations
     evidence: unexpected refines CHTN-R242@604 -> CHTN-R175@421
S2 refines restore R242 -> R175 and remove the valid R235 -> R035 (refines total unchanged) | REFINES | checker pass [] | ['REFINES'] | yes
     changed: CHTN-R235.relations, CHTN-R242.relations
     evidence: unexpected refines CHTN-R242@604 -> CHTN-R175@421
S3 refines reversed: R175 refines R242 | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R175.relations
     evidence: unexpected refines CHTN-R175@421 -> CHTN-R242@604
S4 follows removed edge replaced by R242 follows R175 (with its pattern) | FOLLOWS | checker pass [] | ['COUNT', 'FOLLOWS'] | yes
     changed: CHTN-R242.patterns, CHTN-R242.relations
     evidence: unexpected ('follows', 'cds5_visit', 'CHTN-R175')
S4b dependency removed edge replaced by R242 depends-on R175 | DEP | checker fail ['E-PATTERN'] | ['COUNT', 'DEP'] | yes
     changed: CHTN-R242.relations
     evidence: cds5_visit: depends-on ['CHTN-R175'], rule []
S5 refines remove the accepted NST ordering refinement R240 -> R108 | REFINES | checker pass [] | ['COUNT', 'REFINES'] | yes
     changed: CHTN-R240.relations
     evidence: missing refines CHTN-R240@599 -> CHTN-R108@307
T1 timing R146 asserted 37 -> 38 weeks (the review's .replace(': 37 0/7 weeks', ': 38 0/7 weeks')) | ASSERTED | checker pass [] | ['ASSERTED'] | yes
     changed: CHTN-R146.statement
     evidence: 348: CHTN-R146 asserted timing '38 0/7 weeks', source '37 0/7 weeks'
T2 timing R148 asserted 37 -> 36 weeks | ASSERTED | checker pass [] | ['ASSERTED'] | yes
     changed: CHTN-R148.statement
     evidence: 349: CHTN-R148 asserted timing '36 0/7 weeks', source '37 0/7 weeks'
T3 timing R150 asserted 34 -> 37 weeks | ASSERTED | checker pass [] | ['ASSERTED'] | yes
     changed: CHTN-R150.statement
     evidence: 350: CHTN-R150 asserted timing '37 0/7 weeks', source '34 0/7 weeks'
T4 timing R146 asserted timing removed | ASSERTED | checker pass [] | ['ASSERTED'] | yes
     changed: CHTN-R146.statement
     evidence: 348: CHTN-R146 asserted timing missing
T5 timing R146 contradictory second asserted timing added | ASSERTED | checker pass [] | ['ASSERTED'] | yes
     changed: CHTN-R146.statement
     evidence: 348: CHTN-R146 multiple asserted timings ['37 0/7 weeks', '38 0/7 weeks'] in '37 0/7 weeks or 38 0/7 weeks'
T6 timing R146 asserted 37 0/7 -> 37 1/7 weeks | ASSERTED | checker pass [] | ['ASSERTED'] | yes
     changed: CHTN-R146.statement
     evidence: 348: CHTN-R146 asserted timing '37 1/7 weeks', source '37 0/7 weeks'
T7 timing R146 actionTiming 37 -> 38 weeks, statement kept | ASSERTED | checker pass [] | ['ACTION', 'ASSERTED', 'BRANCH', 'TEMPORAL'] | yes
     changed: CHTN-R146.actionTiming
     evidence: 348: CHTN-R146 actionTiming '38 0/7 weeks', source '37 0/7 weeks'
T8 timing R146 statement guard 37 -> 36 weeks, asserted timing kept | ASSERTED | checker pass [] | ['ANCHOR', 'ASSERTED', 'QUALIFIER', 'REFINES'] | yes
     changed: CHTN-R146.statement
     evidence: 348: CHTN-R146 guard timing '36 0/7 weeks', source '37 0/7 weeks'
T9 timing R147 at diagnosis -> 37 0/7 weeks, reference kept | ASSERTED | checker pass [] | ['ANCHOR', 'ASSERTED', 'QUALIFIER', 'REFINES'] | yes
     changed: CHTN-R147.statement
     evidence: 348: CHTN-R147 asserted timing '37 0/7 weeks', source 'at diagnosis'
T10 timing R151 operative 'at diagnosis' replaced, kept only inside a quotation | ASSERTED | checker pass [] | ['ANCHOR', 'ASSERTED', 'REFINES'] | yes
     changed: CHTN-R151.statement
     evidence: 350: CHTN-R151 malformed asserted timing 'promptly'
positive control after faults: checker pass []; semantic problems 0
original records 6018c78: checker pass []; semantic problems 73; categories ['ACTION', 'ANCHOR', 'ASSERTED', 'BRANCH', 'CONFLICT', 'COUNT', 'GROUP', 'QUALIFIER', 'REFINES']
  F1: rejected: BRANCH: 348: both branches apply on 1 assignments (CHTN-R146, CHTN-R147)
  F1: rejected: BRANCH: 349: both branches apply on 1 assignments (CHTN-R148, CHTN-R149)
  F1: rejected: BRANCH: 350: both branches apply on 1 assignments (CHTN-R150, CHTN-R151)
  F2: rejected: ACTION: 594: CHTN-R236 records the alert or a discontinuation: 'CDS #3: discontinue the ACE inhibitor or ARB immediately (medication discontinuation alert).'
  F3: rejected: CONFLICT: unexpected ('conflicts-with', 'cds4_us', 'gus322')
  F3: rejected: CONFLICT: cds4_us conflicts-with gus322: cds4_us is an optional consideration
  F4: rejected: REFINES: unexpected refines CHTN-R035@143 -> CHTN-R034@142
repair 1 records 2a27ac1: checker pass []; semantic problems 2
    ('REFINES', 'unexpected refines CHTN-R242@604 -> CHTN-R175@421')
    ('COUNT', "relations {'about': 17, 'alternative-to': 15, 'conflicts-with': 2, 'depends-on': 320, 'follows': 12, 'refines': 100}, expected {'depends-on': 320, 'refines': 99, 'alternative-to': 15, 'follows': 12, 'about': 17, 'conflicts-with': 2}")
  R1: rejected: unexpected refines CHTN-R242@604 -> CHTN-R175@421; other problems 0
RESULT: pass
```

Summary:
- **Faults.** 67/67 detected in their intended category, each with its evidence and the precise changed field. That is the 51 earlier faults, rerun unchanged, plus 16 new: S1–S5, S4b and T1–T10. 47 of them pass the locked checker.
  - The 51 earlier fault lines are identical to the §22.10 run, except B1, B2, B3 and B8, which are now also reported by V7 (ASSERTED), because their mutations change the guard condition.
  - S4b additionally fails the checker (E-PATTERN: a depends-on without `dependent-decisions`). Its semantic detection is the DEP rule.
- **Verifier controls.** 12/12 fail as intended: controls 1–6 as before (3 has three cases), plus 7–9:
  - **7 (H, removed).** Deleting the `v_asserted` call lets T1 through. The weakened copy's positive control passes, T1 is "NO" and the copy exits 1.
  - **8 (H, weakened).** Replacing the strict comparison with "expected timing appears in the statement" (the pre-repair behaviour) lets T1 through the same way.
  - **9 (I, reintroduced).** Restoring the R242 → R175 inventory entry and the 100 count makes the repaired records fail with `missing refines CHTN-R242@604 -> CHTN-R175@421`, and S1 is no longer detected.
- **Regression A–I:**
  - **A.** The repaired records pass.
  - **B.** `2a27ac1` fails with `unexpected refines CHTN-R242@604 -> CHTN-R175@421` plus the refines count, and "other problems 0".
  - **C.** `6018c78` keeps all seven F1–F4 evidence lines. V7 also reports its statements as unparseable, because they predate the guard.
  - **D.** T1 (the review's mutation) gives `348: CHTN-R146 asserted timing '38 0/7 weeks', source '37 0/7 weeks'`.
  - **E.** A5 (R112 "individualized") is still detected.
  - **F.** Controls 1–6 are unchanged.
  - **G.** The `-O` output is identical.
  - **H.** Controls 7 and 8.
  - **I.** Control 9.

Batch controls on the repaired records (`check-batches.py --controls`):

```
PASS: unmodified copy (positive): exit 0, codes []
PASS: wrong document hash: exit 1, codes ['E-HASH'], expected E-HASH
PASS: excerpt not at its lines: exit 1, codes ['E-EXCERPT'], expected E-EXCERPT
PASS: coverage short of the last line: exit 1, codes ['E-COVER'], expected E-COVER
PASS: pattern not supported by the record: exit 1, codes ['E-PATTERN'], expected E-PATTERN
PASS: definitive logic beside structural readings: exit 1, codes ['E-AMBIG'], expected E-AMBIG
PASS: shared group condition dropped: exit 1, codes ['E-GROUP', 'E-LOGIC'], expected E-GROUP
PASS: modality evidence removed: exit 1, codes ['E-CUE'], expected E-CUE
controls: all applicable controls behaved as intended
```

### 23.10 Mechanical checks (repair 2)

| Command | Result |
|---|---|
| `python3 -I $C --corpus-hashes` | 10 OK; RESULT: pass (0 problems) |
| `python3 -I $C $R` (CHTN) | RESULT: pass (0 problems); summary §23.6 |
| `python3 -I $C` on GBS, hyperthyroidism, GDM, UTI, GERD records | each RESULT: pass (0 problems) |
| `python3 -I $C --self-test` | self-test: 180/180 controls behaved as intended |
| `python3 -I $B --controls $R` | controls: all applicable controls behaved as intended |
| `python3 -I $B` / `--self-test` / `--lifecycle` | 0 error(s) / all controls passed / all states passed |
| `python3 -I $B --scope K1b.5 10f0a4c24d5ec13346ba602198572673680f5f7f HEAD` | scope: 0 error(s), rerun after the submission commit |
| `python3 -I $K/check-pack.py` / `--self-test` | 0 error(s) / all controls passed |
| `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problem(s) |
| `git diff --check`; `git diff --check 10f0a4c HEAD`; `bash .github/scripts/ppl-whitespace.sh` | clean; clean; PASS |
| §23.8 block, `-I` and `-O -I` | RESULT: pass, exit 0, identical output |
| §13, §§22.1–22.5 | byte-identical to `9328eb6` / `bf1cdb6` |
| corpus file | SHA-256 unchanged, 643 LF, 644 logical lines |
| method lock | no file under `artifacts/K1` (except records) or `artifacts/K1a` changed since `3991c3e` |

The Node package suite is not run: this is a documentation-only repair.

### 23.11 Remaining limitations

- **V7 is source-specific and format-bound.** It checks three rows against one statement pattern per row kind. A correct statement reworded into another pattern would be rejected, not misread. It is not a general timing parser, and it adds no methodology rule.
- **Other timing statements** (rows 345–347, 351, the postpartum table) are still covered only by `actionTiming` (TIMING) and the V5 qualifier words. The same class of statement-only timing error there is not checked.
- **Unknown presentation timing** is still checked by enumerating both Boolean completions, not by three-valued evaluation.
- **The inventories are executor-written.** The verifier detects departures from my audit and from the reviews' findings. It does not establish clinical validity or completeness.
- **The refines inventory** still locates records by line and statement words. A statement edit can surface as a locator failure (as T8–T10 also show) beside the specific message.
- **Decisions.** No owner decision, no methodology amendment, no blocker.
