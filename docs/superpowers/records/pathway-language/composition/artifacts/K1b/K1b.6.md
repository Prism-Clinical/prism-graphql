# K1b.6 — Pregnancy with prior uterine surgery (`pregnancy-prior-uterine-surgery-care-pathway.txt`)

Status requested: in-review (completed).
Batch: K1b.6. Source: `pregnancy-prior-uterine-surgery-care-pathway.txt` SHA-256 `bccd0c26c9a871fb7f00ee6e64bae586bf393f89b8c74d9b58d8065ee3f52b40` (equals the inventory). Prefix: `UTSURG`. Records: `artifacts/K1/records/pregnancy-prior-uterine-surgery-care-pathway.json`.
Base commit: 278ce95fd8d4d9c49d8e15dc6ac00b0a2433ebc6. Claim commit: `ed88bff`. Date: 2026-12-20. Method: PROTOCOL.md r3, `k1-records/3`, method-lock hashes verified (the batch prompt's "r2, `k1-records/2`, 89 self-tests" wording is superseded by the accepted K1a r3 repair and the current lock).

Repair 1 (§27, 2026-12-20) renumbered R154–R293 to R295–R434 and added R294 (line 482); §§1–26 keep the submission's IDs (crosswalk §27.6).

Sections 1–12 follow the template. Sections 13 and 14 were committed at `5d79eaa`, before any record existed, and are unchanged; Pass D corrections to them are in §15. Sections 15–26 hold the audits, the semantic verification and the self-contained verifier (§26).

## 1. Reviewer navigation

**Source.** 895 lines in seven stages: risk assessment (1.1–1.3), counseling (2.1–2.2), antepartum surveillance (3.1–3.4), delivery planning (4.1 timing by scenario, 4.2 checklists), intrapartum TOLAC (5.1–5.5), uterine rupture (6.1 recognition, 6.2 six emergency steps, 6.3–6.4), postpartum (7.1–7.4). Then the RxNorm labels, an evidence-grade summary that restates earlier content (811–830), code tables and references.

**Dense regions.**
- 1.3 risk stratification (R018–R025): four category lists without connectives; an open negation scope at 65.
- 4.1 delivery timing (R062–R086): ten scenario labels; their overlaps are reported, not recorded.
- 4.2 checklists (R087–R102): r3 existence.
- 5.4 induction (R126–R138): necessity words and labels carried by position.
- 6.2 steps 1–6 (R154–R211): 73 records under the "suspected or confirmed rupture" reference ambiguity.
- 7.1–7.4 postpartum (R228–R277).

**Most likely to be wrong, and why.**
1. **R018 (low risk).** One enumeration ambiguity carries four readings that cross any/all with the scope of "without" at 65 (§14.2 E4). Check T1–T6.
2. **R087/R094 (checklists).** "Proceed" records are absent under one reading. Under the other, every item is a conjoined prerequisite.
3. **R030/R031 (137–142).** One record exists under each reading.
4. **R190–R192 (anesthesia branches) and omission R189.**
5. **R197/R198 (repair and hysterectomy).** "despite" is recorded as finding and earlier-action, conjoined within the item.
6. **R251 (686).** A deviation from the expectation: c1, not unconditional (§15 X1).
7. **The refines inventory.** Seven expected edges were not recorded under the K1b.5 decisions (§15 X2–X4).
8. **R293 (830).** Scope is open.

**Unusual features.**
- The RxNorm table carries three cue-bearing labels: R278–R281.
- 811–830 restate earlier rules: R282–R293, with 2 `restates` and 9 `refines`.
- Stage 6 has 73 records sharing one non-structural reference ambiguity.

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|
| 1–5 | excluded | title-metadata | document title block | 0 |
| 6–14 | excluded | background | pathway overview prose (8-11) and population statistics (13-14); the line-15 requirement s | 0 |
| 15–37 | analyzed |  |  | 9 (R001–R009) |
| 38–42 | excluded | terminology-reference | ICD-10 and SNOMED diagnostic codes | 0 |
| 43–90 | analyzed |  |  | 16 (R010–R025) |
| 91–115 | analyzed |  |  | 2 (R026–R027) |
| 116–146 | analyzed |  |  | 4 (R028–R031) |
| 147–237 | analyzed |  |  | 30 (R032–R061) |
| 238–300 | analyzed |  |  | 25 (R062–R086) |
| 301–324 | analyzed |  |  | 16 (R087–R102) |
| 325–449 | analyzed |  |  | 47 (R103–R149) |
| 450–473 | analyzed |  |  | 4 (R150–R153) |
| 474–487 | excluded | rationale-evidence | rupture risk by clinical scenario (statistics only; the misoprostol row's '(contraindicate | 0 |
| 488–490 | excluded | terminology-reference | uterine rupture ICD-10 and SNOMED codes | 0 |
| 491–618 | analyzed |  |  | 65 (R154–R218) |
| 619–631 | analyzed |  |  | 9 (R219–R227) |
| 632–636 | excluded | terminology-reference | CPT codes for VBAC and cesarean hysterectomy | 0 |
| 637–742 | analyzed |  |  | 50 (R228–R277) |
| 743–797 | excluded | terminology-reference | medical coding summary: ICD-10-CM, SNOMED CT, CPT and LOINC code tables | 0 |
| 798–810 | analyzed |  |  | 4 (R278–R281) |
| 811–832 | analyzed |  |  | 12 (R282–R293) |
| 833–891 | excluded | reference-list | references | 0 |
| 892–895 | excluded | title-metadata | end-of-document banner and version line | 0 |

Totals: 736 analyzed lines / 159 excluded lines / 895 file lines. The plan in §13 is followed exactly; the checker's E-COVER passes. Inside analyzed segments the statistics, rationale and code lines listed in §14.6 are inspected and carry no record.

## 3. Counts (from the checker summary)

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/pregnancy-prior-uterine-surgery-care-pathway.json: 293 records (291 not restating), 525 conditions, 55 groups, 54 records with modalitySource
  record provenance: {'explicit': 278, 'interpretation': 9, 'unstated-clinical': 6}
  condition provenance: {'explicit': 519, 'interpretation': 5, 'unstated-clinical': 1}
  patterns (records, certain): {'alternative-recommendations': 10, 'completion-of-earlier-actions': 4, 'conditional-follow-up': 8, 'conjunctions-alternatives': 127, 'dependent-decisions': 7, 'exclusions-contraindications': 16, 'missing-source-information': 7, 'mixed-evidence-scope': 36, 'multiple-indications': 3, 'other': 33, 'provider-judgment': 7, 'repeated-assessment': 20, 'required-prerequisites': 5, 'temporal-conditions': 182}
  reading-dependent patterns (records): {'conjunctions-alternatives': 10, 'mixed-evidence-scope': 2, 'multiple-indications': 14, 'other': 1, 'required-prerequisites': 2, 'temporal-conditions': 2}
  ambiguities by kind: {'connective (structural)': 1, 'enumeration (structural)': 15, 'modality': 2, 'qualifier-scope (structural)': 1, 'reference': 100, 'reference (structural)': 7, 'temporal-anchor': 5}
  records absent under some reading (all their patterns reading-dependent): 4
RESULT: pass (0 problems)
```

| Measure | Value |
|---|---|
| Records / distinct (not restating) | 293 / 291 |
| Conditions (in every reading / in some readings only) | 525 (509 / 16) |
| Record provenance | explicit 278, interpretation 9 (R024, R028, R029, R030, R031, R073, R087, R094, R134), unstated-clinical 6 (omissions) |
| Condition provenance | explicit 519, interpretation 5 (R004, R115, R136, R191, R277), unstated-clinical 1 (R282 "Most women") |
| Groups / records with `modalitySource` | 55 / 54 |
| Omission records (`unstated-clinical`) | 6 (R019, R020, R054, R059, R098, R189) |
| Relations | refines 32, restates 2, alternative-to 6, follows 13, depends-on 10, exception-to 2, about 8, conflicts-with 0 (73 edges) |
| Condition roles | indication 470, exclusion 25, prerequisite 17, judgment 7, earlier-action 6 |
| `other` labels | other-subject 16, facility-capability 9 (new label, §8 Q7), evidence-precedence 5, institutional-policy 3, computed-risk-model 1 |
| Ambiguities | 131: structural 24 (enumeration 15, reference 7, connective 1, qualifier-scope 1); non-structural 107 (reference 100, temporal-anchor 5, modality 2) |
| r3 existence | unconditional readings: R030, R031; absent readings: R030, R031, R087, R094 |

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|
| alternative-recommendations | 10 | — |
| completion-of-earlier-actions | 4 | — |
| conditional-follow-up | 8 | — |
| conjunctions-alternatives | 127 | 10 |
| dependent-decisions | 7 | — |
| exclusions-contraindications | 16 | — |
| missing-source-information | 7 | — |
| mixed-evidence-scope | 36 | 2 |
| multiple-indications | 3 | 14 |
| other | 33 | 1 |
| provider-judgment | 7 | — |
| repeated-assessment | 20 | — |
| required-prerequisites | 5 | 2 |
| temporal-conditions | 182 | 2 |

The reading-dependent column is never added into the definitive one. Relation-derived patterns count participating records, not edges:
- conditional-follow-up: 8 records, from 13 `follows` edges;
- dependent-decisions: 7 records, from 10 `depends-on` edges.

## 4. Ambiguities and competing readings

**Structural (24).** Each reading's logic is listed with the patterns that differ between readings.

| Record (lines) | Kind | Readings | Reading-dependent patterns |
|---|---|---|---|
| R018 (60–65) | enumeration | any item; 'without' governs cavity entry only (A): `c1 or c2 or (c3 and not c4) or c5 or (c6 and not c7 and c8)`; any item; 'without' governs both (B): `c1 or c2 or (c3 and not c4) or c5 or (c6 and not c7 and not c8)`; all items; 'without' governs cavity entry only (A): `c1 and c2 and c3 and not c4 and c5 and c6 and not c7 and c8`; all items; 'without' governs both (B): `c1 and c2 and c3 and not c4 and c5 and c6 and not c7 and not c8` | multiple-indications |
| R021 (67–72) | enumeration | any listed item: `c1 or c2 or c3 or c4 or c5`; the items together: `c1 and c2 and c3 and c4 and c5` | multiple-indications, conjunctions-alternatives |
| R023 (74–78) | enumeration | any listed item: `c1 or c2 or c3 or c4`; the items together: `c1 and c2 and c3 and c4` | multiple-indications, conjunctions-alternatives |
| R025 (80–88) | enumeration | any main item; any sub-list item: `c1 or c2 or c3 or c4 or (c5 or c6 or c7)`; any main item; the sub-list items together: `c1 or c2 or c3 or c4 or (c5 and c6 and c7)`; the main items together; any sub-list item: `c1 and c2 and c3 and c4 and (c5 or c6 or c7)`; the main items together; the sub-list items together: `c1 and c2 and c3 and c4 and c5 and c6 and c7` | — |
| R030 (137–142) | reference | (a) the items are a required discussion element: UNCOND; (b) the items are requirements on the facility: ABSENT | — |
| R031 (137–142) | reference | (a) the items are a required discussion element: ABSENT; (b) the items are requirements on the facility: UNCOND | other |
| R038 (163–169) | connective | '/' read as 'or': `c1 and c2 and (c3 or c4)`; '/' read as 'and': `c1 and c2 and c3 and c4` | multiple-indications |
| R049 (195–200) | enumeration | any listed item: `c1 and (c2 or c3 or c4 or c5 or c6)`; the items together: `c1 and c2 and c3 and c4 and c5 and c6` | multiple-indications |
| R058 (222–226) | enumeration | any listed item: `c1 and (c2 or c3 or c4 or c5)`; the items together: `c1 and c2 and c3 and c4 and c5` | multiple-indications |
| R060 (228–231) | enumeration | any listed item: `c1 and (c2 or c3 or c4)`; the items together: `c1 and c2 and c3 and c4` | multiple-indications |
| R061 (233–235) | enumeration | any listed item: `c1 and (c2 or c3)`; the items together: `c1 and c2 and c3` | multiple-indications |
| R066 (252–255) | reference | any low transverse scar: `c1`; a single prior low transverse cesarean: `c1 and c2` | conjunctions-alternatives |
| R067 (256) | reference | any low transverse scar: `c1`; a single prior low transverse cesarean: `c1 and c2` | conjunctions-alternatives |
| R087 (304–314) | reference | (a) checks performed when TOLAC proceeds: ABSENT; (b) every item must hold for TOLAC to proceed: `c1 and c2 and c3 and c4 and c5 and c6` | conjunctions-alternatives, required-prerequisites, temporal-conditions |
| R094 (316–322) | reference | (a) checks performed when the scheduled cesarean proceeds: ABSENT; (b) every item must hold for the scheduled cesarean to proceed: `c1 and c2 and c3 and c4 and c5 and c6` | conjunctions-alternatives, required-prerequisites, mixed-evidence-scope, temporal-conditions |
| R113 (348–353) | enumeration | any listed pattern: `c1 and (c2 or c3 or c4 or c5 or c6)`; the patterns together: `c1 and c2 and c3 and c4 and c5 and c6` | multiple-indications |
| R145 (434–439) | enumeration | any listed indicator: `c1 and (c2 or (c3 or c4) or c5 or (c6 or c7) or c8)`; the indicators together: `c1 and c2 and (c3 or c4) and c5 and (c6 or c7) and c8` | — |
| R151 (459–463) | enumeration | any listed pattern: `c1 or c2 or c3 or c4`; the patterns together: `c1 and c2 and c3 and c4` | multiple-indications, conjunctions-alternatives |
| R152 (465–472) | enumeration | any listed sign: `c1 or c2 or c3 or c4 or c5 or c6 or c7`; the signs together: `c1 and c2 and c3 and c4 and c5 and c6 and c7` | multiple-indications, conjunctions-alternatives |
| R197 (552–560) | enumeration | any listed item: `c1 and c2 and (c3 or c4 or c5 or c6 or not c7 or not c8 or c9 or c10)`; the items together: `c1 and c2 and c3 and c4 and c5 and c6 and not c7 and not c8 and c9 and c10` | multiple-indications |
| R198 (562–570) | enumeration | any listed item: `c1 and c2 and ((c3 and c4) or c5 or c6 or c7 or c8 or c9 or c10 or (c11 and c12))`; the items together: `c1 and c2 and c3 and c4 and c5 and c6 and c7 and c8 and c9 and c10 and c11 and c12` | multiple-indications |
| R249 (674–682) | enumeration | any listed criterion: `c1 and (c2 or c3 or c4 or c5 or c6 or not c7 or c8 or c9)`; the criteria together: `c1 and c2 and c3 and c4 and c5 and c6 and not c7 and c8 and c9` | multiple-indications |
| R251 (686) | qualifier-scope | 'for cesarean' governs the whole instruction: `c1 and c2`; 'for cesarean' governs only the 6-week recovery period: `c1` | conjunctions-alternatives, mixed-evidence-scope |
| R293 (830) | reference | every patient with two prior cesareans: `c1`; elective repeat cesarean with two prior cesareans (as at 258): `c1 and c2` | conjunctions-alternatives |

**Non-structural (107).** The readings change no condition, so they are recorded as described alternatives.

| Kind | Records | Description (start) |
|---|---|---|
| reference | 73 | The stage heading 'EMERGENCY MANAGEMENT OF UTERINE RUPTURE' (450) does… |
| reference | 6 | The 'Uterotonic Agents:' list (574) does not say whether all agents ar… |
| reference | 5 | The 'Surgical Hemostasis Techniques:' list (591) does not say whether … |
| reference | 5 | Items under 'Future Pregnancy Counseling:' (728) may be counseling top… |
| temporal-anchor | 3 | '<37 weeks' gives a gestational-age bound without naming its occasion:… |
| reference | 1 | 'biweekly' can mean twice a week or every two weeks; the frequency is … |
| reference | 1 | At 197, 'high-risk features' are not listed here. They may be the item… |
| reference | 1 | At 231, 'high-risk features' are not listed here. They may be the item… |
| reference | 1 | 'Fetal lung maturity' names no action: corticosteroids for fetal lung … |
| reference | 1 | 'Appropriate gestational age' is not defined here; by position it may … |
| reference | 1 | 'high risk' at 319 may be the HIGH RISK classification of 74-78 (UTSUR… |
| temporal-anchor | 1 | '<39 weeks' gives a gestational-age bound without naming its occasion:… |
| reference | 1 | 'TOLAC eligibility' is not defined here: the absence of the absolute c… |
| modality | 1 | 'may not be acceptable' can state a possibility (the delay is sometime… |
| temporal-anchor | 1 | 'after 12-24 hours' does not name the event the hours count from: by p… |
| reference | 1 | 'Warmed' may qualify both crystalloids or lactated Ringer's only; the … |
| reference | 1 | 'type and screen/crossmatch' names either test or both; the slash is i… |
| modality | 1 | 'typical' describes the usual stay (descriptive) or sets the expected … |
| reference | 1 | '≥18-24 months' can mean at least 18 months, at least 24 months, or 18… |
| reference | 1 | 'not absolute contraindication' does not name what it is not a contrai… |

Notes:
- **R018 crossing.** The protocol records one structural ambiguity per construct. The 65 `qualifier-scope` question is crossed into the enumeration's four readings, and the description names both questions. §14.2 E4 described them as two crossed questions; the crossing is the same, only the record's single `kind` differs (§25 J1).
- **R030 and R031.** They list the same readings in the same order (one group, r3 §16.1 rule 5).

## 5. Repeated and refined requirements

All 34 `refines`/`restates` edges are in §16.1, each with its counterexample test.

**Restates (2):**
- R283 (816) → R121 (366)
- R291 (828) → R077 (278)

**Refines (32).** Kinds of refinement:
- same action with a parameter: R132 → R130/R131 (dosing); R167 → R105 (two large-bore lines); R173 → R114 (q5min); R206 → R205 (repeat); R099 → R097 (currency bound);
- same action in a narrower situation: R107/R111/R286 → R065; R172 → R133; R190 → R124;
- evidence-summary restatements with a changed bound or modality: R284, R285, R288, R289, R290, R292 (§16.1);
- counseling topics under the postpartum-visit counseling: R273–R277 → R271.

**Not recorded although expected or tempting (decided, §15):**
- Disjoint occasions: lab R050 → R014; R183 → R014; R185 → R056; R180 → R100.
- Postpartum delivery-outcome labels (cross-population): R232 → R229; R234 → R230; stays → R231; R245 → R240.
- Classification versus action: R287 → R018.
- Lists that differ: R151 → R113.
- A reading-dependent relation: R293 → R068.

## 6. Shared conditions and relationships

**Groups (55).** Each member carries every shared citation, which the checker E-GROUP and verifier GROUP checks confirm. Polarity is checked by the checker's E-POLARITY and the verifier's ROLES and NEVER_NEGATED rows.

| Group | Members | Shared citations | Note |
|---|---|---|---|
| G01 | R002–R009 (8) | — | lines 24-36: 'Required Documentation:' history items (the lead-in supplies only  |
| G02 | R010–R013 (4) | — | lines 46-49: examinations under 'Assessments:' |
| G03 | R014–R017 (4) | 51 “Initial Visit” | lines 52-55: labs at the initial visit |
| G04 | R021–R022 (2) | — | lines 67-72: the moderate-risk classification and its counseling requirement (th |
| G05 | R023–R024 (2) | — | lines 74-78: the high-risk classification and the relative contraindication it n |
| G06 | R030–R031 (2) | — | lines 137-142: facility capabilities as a discussion element or as facility requ |
| G07 | R032–R034 (3) | 147 “ANTEPARTUM”; 153 “11-14 Weeks” | lines 154-156: ultrasound at 11-14 weeks |
| G08 | R035–R038 (4) | 147 “ANTEPARTUM”; 159 “18-22 Weeks” | lines 160-169: detailed anatomic survey at 18-22 weeks |
| G09 | R039–R041 (3) | 147 “ANTEPARTUM”; 172 “28-32 Weeks” | lines 173-175: ultrasound at 28-32 weeks |
| G10 | R042–R044 (3) | 147 “ANTEPARTUM”; 178 “32-34 Weeks”; 178 “If PAS Suspected” | lines 179-181: 32-34 weeks, if PAS suspected |
| G11 | R046–R048 (3) | 147 “ANTEPARTUM” | lines 191-193: fetal surveillance starting at 32-34 weeks (the label is action t |
| G12 | R050–R051 (2) | 147 “ANTEPARTUM” | lines 206-207: each trimester |
| G13 | R052–R053 (2) | 147 “ANTEPARTUM”; 209 “Third Trimester (36-37 weeks)” | lines 210-211: third trimester (36-37 weeks) |
| G14 | R055–R057 (3) | 147 “ANTEPARTUM”; 213 “If PAS Suspected” | lines 214-216: if PAS suspected |
| G15 | R062–R065 (4) | 244 “Planned Trial of Labor After Cesarean (TOLAC)” | lines 245-248: planned TOLAC |
| G16 | R066–R067 (2) | 251 “Elective Repeat Cesarean - Low Transverse Scar” | lines 252-256: elective repeat cesarean, low transverse scar |
| G17 | R069–R070 (2) | 261 “Elective Repeat Cesarean - ≥3 Prior Cesareans” | lines 262-263: elective repeat cesarean, ≥3 prior cesareans |
| G18 | R071–R073 (3) | 265 “Prior Classical Incision” | lines 266-269: prior classical incision |
| G19 | R074–R075 (2) | 271 “Prior Uterine Rupture” | lines 272-274: prior uterine rupture |
| G20 | R076–R077 (2) | 276 “Prior Myomectomy with Cavity Entry” | lines 277-278: prior myomectomy with cavity entry |
| G21 | R078–R080 (3) | 281 “Prior Myomectomy - Extensive Transfundal” | lines 282-284: prior myomectomy, extensive transfundal |
| G22 | R081–R082 (2) | 286 “Prior Myomectomy - Less Extensive”; 286 “Cavity Entry” | lines 287-288: prior myomectomy, less extensive, no cavity entry |
| G23 | R083–R086 (4) | 292 “Placenta Accreta Spectrum (PAS)” | lines 293-296: placenta accreta spectrum |
| G24 | R088–R093 (6) | 304 “TOLAC Proceeding” | lines 305-314: TOLAC proceeding checklist items |
| G25 | R095–R102 (7) | 316 “Scheduled Cesarean Proceeding” | lines 317-322: scheduled cesarean proceeding checklist items |
| G26 | R103–R110 (8) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC”; 328 “LABOR ADMISSION” | lines 332-340: labor admission initial assessment |
| G27 | R114–R119 (6) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC” | lines 356-360: maternal monitoring (cue: level-2 heading 342) |
| G28 | R120–R122 (3) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC” | lines 365-371: epidural analgesia |
| G29 | R123–R125 (3) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC” | lines 374-376: general anesthesia |
| G30 | R128–R129 (2) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC” | lines 390-392: amniotomy (cue 381 by position) |
| G31 | R130–R133 (4) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC” | lines 395-401: oxytocin |
| G32 | R134–R136 (3) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC” | lines 406-409: dinoprostone (cue 404 'AVOID IF POSSIBLE' by position) |
| G33 | R137–R138 (2) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC” | lines 415-418: misoprostol (412 'CONTRAINDICATED:' by position; the items carry  |
| G34 | R139–R141 (3) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC”; 424 “First Stage Labor” | lines 425-427: first stage labor |
| G35 | R142–R144 (3) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC”; 429 “Second Stage Labor” | lines 430-432: second stage labor |
| G36 | R146–R149 (4) | 325 “INTRAPARTUM MANAGEMENT FOR TOLAC”; 441 “Conversion to Cesarean” | lines 442-445: conversion to cesarean |
| G37 | R154–R155 (2) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 494-495: decision-to-delivery target and optimum |
| G38 | R156–R164 (9) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 498-507: step 1, recognition and alert (0-2 minutes) |
| G39 | R165–R174 (10) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 511-519: step 2, initial maternal resuscitation (concurrent) |
| G40 | R175–R187 (13) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 523-532: step 3, fluid and blood resuscitation |
| G41 | R188–R196 (8) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 535-548: step 4, surgical intervention |
| G42 | R199–R204 (6) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 575-583: uterotonic agents (with their contraindications) |
| G43 | R205–R206 (2) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 587-588: tranexamic acid |
| G44 | R207–R211 (5) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 592-596: surgical hemostasis techniques |
| G45 | R212–R217 (6) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE”; 601 “Immediate Postoperative” | lines 602-607: immediate postoperative care |
| G46 | R219–R227 (9) | 450 “EMERGENCY MANAGEMENT OF UTERINE RUPTURE” | lines 622-630: required documentation of uterine rupture |
| G47 | R228–R231 (4) | 637 “POSTPARTUM”; 640 “IMMEDIATE POSTPARTUM”; 643 “Vaginal Birth After Cesarean (Successful)” | lines 644-647: after successful VBAC |
| G48 | R232–R237 (6) | 637 “POSTPARTUM”; 640 “IMMEDIATE POSTPARTUM”; 651 “Failed TOLAC (Cesarean After Labor)” | lines 652-656: after failed TOLAC |
| G49 | R238–R242 (5) | 637 “POSTPARTUM”; 640 “IMMEDIATE POSTPARTUM”; 658 “Elective Repeat Cesarean” | lines 659-662: after elective repeat cesarean |
| G50 | R243–R248 (6) | 637 “POSTPARTUM”; 640 “IMMEDIATE POSTPARTUM”; 664 “Post-Rupture Management” | lines 665-669: after uterine rupture |
| G51 | R250–R255 (6) | 637 “POSTPARTUM” | lines 685-690: discharge instructions |
| G52 | R258–R260 (3) | 637 “POSTPARTUM”; 706 “6-18 months” | lines 706-708: interval 6-18 months |
| G53 | R261–R264 (4) | 637 “POSTPARTUM” | lines 712-715: contraception options |
| G54 | R265–R272 (8) | 637 “POSTPARTUM”; 717 “POSTPARTUM VISIT (6 WEEKS)” | lines 721-726: postpartum visit assessments |
| G55 | R273–R277 (5) | 637 “POSTPARTUM”; 717 “POSTPARTUM VISIT (6 WEEKS)” | lines 729-740: future pregnancy counseling |

**Ungrouped by rule.** Consultation items 222/228/233 are separated by blank lines (E-GROUP contiguity), so each carries its stage condition itself. Three things are also ungrouped:
- checklist "proceed" records R087 and R094: the proceed decision is not a member of the check list;
- R197/R198 (repair and hysterectomy);
- the RxNorm and evidence-summary records.

Other relations (`follows`, `alternative-to`, `depends-on`, `exception-to`, `about`) are in §16.

## 7. Missing-information contribution (K-014)

| Record (lines) | Surrounding text (excerpt) | What the source does not state | About |
|---|---|---|---|
| R019 (63) | “Unknown scar type without high clinical suspicion for classical” | The source does not state the risk classification for an unknown scar type when there is high clinical suspicion for a classical incision (the exception named at 63). | R018 |
| R020 (65) | “Prior myomectomy without cavity entry and complete documentation” | The source does not state the risk classification for a prior myomectomy without cavity entry whose documentation is not complete (the qualification named at 65, under reading A of UTSURG-R018). | R018 |
| R054 (211) | “high PAS risk” | The source does not state what constitutes 'high PAS risk' (131-135 give rates by number of cesareans and previa, with no threshold). | R053 |
| R059 (226) | “Complex myomectomy history” | The source does not state what constitutes a 'complex myomectomy history'. | R058 |
| R098 (319) | “Blood type and screen current (<72 hours if high risk)” | The source does not state what makes a blood type and screen 'current' for a patient who is not high risk (only the high-risk bound, <72 hours, is given). | R097 |
| R189 (536–538) | “- General anesthesia preferred if unstable - Epidural top-up if stable and adequate level achievable quickly - Spinal if no existing epidural and patient stable” | The source does not state the anesthesia for a stable patient with an existing epidural whose adequate level is not achievable quickly (537 and 538 both exclude it; 536 requires instability). | R190, R191, R192 |

Plus one `unstated-clinical` condition: R282 (815), "Most women", where the criteria are not stated.

No missing content is proposed. The omissions match §14.2 exactly:
- (a) R019, R020;
- (b) R054, R059, R098;
- (c) R189.

## 8. Self-review and audits

**8.1 PROTOCOL §13 questions.**
1. **Reproducible?** Yes, from the text and the protocol, except where an ambiguity entry names the open choice. The 131 ambiguities hold every choice found, including the stage-6 suspected/confirmed referent, which is non-structural.
2. **Interpretations labelled?** Yes: 9 interpretation records and 5 interpretation conditions, each with its basis in `notes`. Cues reaching across a label (118, 404) are interpretation; so are the object of the relative contraindication (TOLAC), the dexamethasone code line, and the two checklist "proceed" records. The interpretation conditions are:
   - the referent of 26 "(if applicable)";
   - 356 "if abnormal" read as abnormal vital signs;
   - 409 "if used" read as dinoprostone used;
   - 537 the presupposed existing epidural;
   - 740 "if applicable" read as smoking.
3. **Requirements dropped?** No. Every cue-bearing line in analyzed segments has a record. Statistics, rationale, code lines and the 338 strategy comparison are excluded by rule (§14.6).
4. **Restatements linked, splits grouped?** Restatements are linked (§16.1). Splits are grouped wherever their citations are contiguous; the exceptions are listed in §6.
5. **Omissions propose content?** No.
6. **Scope or temporal flags inferred?** Scopes follow the words:
   - `before-current-episode` for "prior …" history;
   - `point-of-care` for labels of the present state;
   - `current-episode` for delivery-outcome labels and earlier actions.

   Temporal is set only for time-stated conditions. One open anchor was found in Pass D (§15 X5) and corrected before submission.
7. **New `other` label?** Yes: `facility-capability` (9 records: 15, 137–142 (R031), 214, 294, 308, 313, 314, 340, 829). It is described in each record: "the requirement concerns a facility's resources, staffing or readiness rather than a care action for the patient". Reported for the protocol's next revision (§24 M2).
8. **Unstated connective?** No. "or"/"and" come from the text (387, 436, 438, 516, 524, 537, 538, 553, 596, 602). Lists without a connective are `enumeration` ambiguities.
9. **Splits keep shared conditions?** Yes (GROUP check, §21). The 395 "induction AND augmentation" split keeps the stage-5 condition on both; 723/724 keep stage 7 and the visit.
10. **Condition only to carry a cue?** No. E-CUECOND passes, and cues are carried by `modalitySource` (54 records).
11. **Reference event added?** One was found in Pass D and removed before submission (§15 X5: "12-24 hours (after placement)" became "after 12-24 hours", with a `temporal-anchor` ambiguity). No other condition text names an event the source does not name. Anchor-free bounds (268/284 "<37 weeks", 322 "<39 weeks", 387) carry `temporal-anchor` ambiguities.

**8.2 Statement neutrality audit (L3).** All 24 structurally ambiguous records and the 107 records with non-structural ambiguities were reread. The test is whether the statement picks a reading.

Statements of open constructs say "listed without a connective" and list every item:
- R018, R021, R023, R025, R049, R058, R060, R061, R113, R145, R151, R152, R197, R198, R249.

Statements state the open question rather than a reading:
- The checklist "proceed" records say "whether … only when every item holds is open".
- R030/R031 each state their reading in their own words, because r3 existence makes them reading-specific records.
- R066/R067 keep "low transverse scar"; the single-scar wording appears only in the condition the second reading uses.
- R293 keeps "Two prior cesareans".
- R251 keeps "(6-week recovery for cesarean)".

Corrections made before submission:
- R082 statement: "may be considered" kept verbatim.
- R287 kept as "may be candidates" (not "eligible").
- R274 says "counseling that TOLAC remains an option", not "TOLAC is an option".
- Every 4.1 statement keeps its source window (ASSERTED check, §19).

**8.3 Guard polarity audit (L5).**
- **Negated exclusions:**
  - 63 high suspicion (R018 c4);
  - 65 cavity entry (R018 c7);
  - 286 "No Cavity Entry" (R081/R082 c2);
  - 557/558 extension and broad ligament (R197 c7, c8);
  - 680 signs of infection (R249 c7);
  - 713 contraindications (R262 c2).
- **Negated earlier-action:** 538 existing epidural (R192 c2).
- **Positive exclusions (prohibited, discouraged or not-required only):**
  - R024 high risk (discouraged);
  - R025 contraindications (prohibited);
  - R062 planned TOLAC (not-required);
  - R067 (not-required);
  - R086 PAS (discouraged);
  - R137 "at term" (prohibited);
  - R201/R203 hypertension and asthma (prohibited);
  - R281 VBAC candidates (discouraged);
  - R284 scarred uterus (prohibited).
- **Prerequisites:**
  - R018 c8 (positive in A, negated in B);
  - R123 emergency;
  - R135 benefit outweighs risk;
  - R138 PPH management;
  - R279 PPH;
  - the twelve checklist items of R087/R094 under reading b.
- **Never negated:** unknown, unavailable and preference states (R018 c3, R179 c2, R145 c7, R197 c9, R264 c2), as the verifier's NEVER_NEGATED check confirms.

## 9. Case contribution

| Case | Contribution of this batch | Evidence |
|---|---|---|
| K-012 | every line of the 895-line source covered (736 analyzed, 159 excluded with reasons); 293 citations checked by the locked checker; asserted delivery windows checked against the pinned source lines | §2, §3, §19 |
| K-013 | one provenance class per record (278 / 9 / 6); interpretations labelled with their basis; no inferred clinical rule (no producer for "PAS suspected", "high-risk features", "TOLAC eligibility", "appropriate gestational age"; no refines across populations or occasions) | §3, §8, §15 |
| K-014 | 6 omission records and 1 unstated-clinical condition: two classification gaps named by their own exceptions (63, 65), three undefined criteria (211, 226, 319), one branch gap (536–538), and "Most women" (815) | §7 |

## 10. Findings and methodological limitations

**Findings (SPEC §8.4 classifications).**
- **F1 — source gap, classification (63, 65).** The low-risk list names an exception, and the source states no classification for the excepted case. Recorded as omissions R019 and R020.
- **F2 — source gap, criteria.** "high PAS risk", "Complex myomectomy history" and "current" (not high risk) are used as criteria without definition (R054, R059, R098).
- **F3 — source gap, branch (536–538).** Anesthesia for a stable patient with an existing epidural that cannot reach an adequate level quickly is not stated (R189).
- **F4 — source tension, reading-dependent (62/75).** Two prior low transverse cesareans are low risk (62) and high risk (75) under the "any" readings. Described in R018 and R023; no `conflicts-with`.
- **F5 — source tension, reading-dependent (252/259, 830/246).** Delivery windows for two prior LTCS differ under the "any low transverse scar" reading of 251 (R066/R067). The 830 summary conflicts with awaiting spontaneous labor only under its "every patient" reading (R293).
- **F6 — cross-feature overlaps.** These are unresolved tensions, not conflicts: the 4.1 scenario labels (scar type, rupture, myomectomy, PAS) can hold together for one patient and give different windows. Others:
  - 815 (offer TOLAC) versus the absolute contraindications;
  - 734/822 (TOLAC an option, candidates) versus the relative contraindication for ≥2 prior cesareans;
  - 517 (discontinue oxytocin) versus 575 (uterotonic oxytocin).

  The source never states the combination, so §7.14's same-situation test is not met.
- **F7 — evidence summary wording (825 vs 184).** "Ultrasound findings alone do not exclude PAS" versus "absence of findings does NOT exclude PAS". Recorded as refines with the difference stated (§16.1).

**Limitations of this extraction (what a reviewer cannot rely on the checker for).**
- Statement wording beyond the QUAL, VERBS and ASSERTED rows is checked only by human review.
- The 73 stage-6 records' suspected/confirmed referent is described, not resolved.
- The verifier's anchors and inventories are hand-written from the source and §14. They are independent of the records but not of my reading. A shared misreading in both would pass; this is why §15 lists every place my reading changed between Pass B and Pass D.
- Counts in V6 are the submission's own figures (regression only).

## 11. Verification

| Check | Command | Result |
|---|---|---|
| Corpus hashes | `python3 -I $C --corpus-hashes` | 10 OK; `RESULT: pass (0 problems)` |
| This batch's records | `python3 -I $C $R` | `RESULT: pass (0 problems)` (summary in §3) |
| Earlier records (6) | `python3 -I $C <file>` for the CHTN, GBS, GERD, GDM, hyperthyroidism and UTI records | each `RESULT: pass (0 problems)`; none modified |
| Checker self-test | `python3 -I $C --self-test` | `self-test: 180/180 controls behaved as intended` |
| Batch controls | `python3 -I $B --controls $R` | all applicable controls behaved as intended (verbatim below) |
| Batch pack | `python3 -I $B` | `check-batches: 0 error(s)`; `--next`: "review K1b.6" |
| Batch self-test | `python3 -I $B --self-test` | 156 controls passed |
| Batch lifecycle | `python3 -I $B --lifecycle` | all 17 states passed |
| Scope | `python3 -I $B --scope K1b.6 278ce95… HEAD` | 0 errors (run before and after the submission commit) |
| Composition pack | `$K/check-pack.py`, `--self-test` | 0 errors; self-test all controls passed (31) |
| Protected files | `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| Whitespace | `git diff --check` (worktree and `278ce95..HEAD`); `bash .github/scripts/ppl-whitespace.sh` | clean; PASS (repeated after the submission commit) |
| Semantic verification | §26 block, `--faults`, with and without `-O` | `RESULT: pass`; 63/63 faults; controls 1–10 as intended; identical output |
| Method lock | PROTOCOL.md, records.schema.md, check-records.py, corpus-classification.json, GBS records SHA-256 | all match the K1a r3 lock |

`check-batches.py --controls` output (verbatim):

```
PASS: unmodified copy (positive): exit 0, codes []
PASS: wrong document hash: exit 1, codes ['E-HASH'], expected E-HASH
PASS: excerpt not at its lines: exit 1, codes ['E-EXCERPT'], expected E-EXCERPT
PASS: coverage short of the last line: exit 1, codes ['E-COVER'], expected E-COVER
PASS: pattern not supported by the record: exit 1, codes ['E-PATTERN'], expected E-PATTERN
PASS: definitive logic beside structural readings: exit 1, codes ['E-AMBIG'], expected E-AMBIG
PASS: shared group condition dropped: exit 1, codes ['E-GROUP', 'E-PATTERN'], expected E-GROUP
PASS: modality evidence removed: exit 1, codes ['E-CUE'], expected E-CUE
controls: all applicable controls behaved as intended
```

Semantic verification (the §26 block, from the committed artifact): see §21–§22. Not run: nothing required was skipped.

## 12. Handoff

Independent review under K1b/REVIEW.md. K1b.7 and K1b.8 stay queued until this batch is accepted. The decisions requested are in §24. The judgments most open to challenge are in §25.

## 13. Source inventory (Pass A; written before any record)

**Lines.** 895 LF-terminated lines; the final line (895, `====…`) ends with LF, so there is no unterminated final line and the logical line count is 895 (PROTOCOL §12: the empty piece after the last LF is not a line).

**Heading levels (PROTOCOL §5.3, explicit markers only).** Four levels are marked: (1) `STAGE n:` titles underlined with `===`; (2) numbered `n.n` titles underlined with `---`; (3) numbered `STEP n:` titles inside 6.2; (4) plain label lines ending in `:` with no underline ("Required Documentation:", "11-14 Weeks:", "Planned Trial of Labor After Cesarean (TOLAC):", "Consider PRIMARY REPAIR if:"). Labels of level 4 are one level, so a label's scope ends at the next label or at any higher heading; a level-1–3 heading governs every label beneath it. `□`, `•` and `-` items are list items; an indented sub-list belongs to the item above it.

**Coverage plan.**

| Lines | Planned disposition | Content |
|---|---|---|
| 1–5 | excluded, title-metadata | title block |
| 6–14 | excluded, background | overview prose (8–11) and population statistics (13–14) |
| 15–37 | analyzed | 15 "30-minute decision-to-delivery capability required"; 1.1 history documentation checklist |
| 38–42 | excluded, terminology-reference | ICD-10 and SNOMED codes |
| 43–90 | analyzed | 1.2 examination and initial labs; 1.3 risk stratification (four category lists) |
| 91–115 | analyzed | 2.1 calculator instruction (96), its inputs and success statistics (98–111, not records), the calculator limit (113–114) |
| 116–146 | analyzed | 2.2 required discussion elements; risk tables and PAS figures are discussion content; facility capabilities (137–142); 144 code line |
| 147–237 | analyzed | 3.1 ultrasound schedule; 3.2 fetal surveillance; 3.3 laboratory monitoring; 3.4 consultations |
| 238–300 | analyzed | 4.1 delivery timing by scenario (ten scenario labels) |
| 301–324 | analyzed | 4.2 TOLAC and scheduled-cesarean proceeding checklists |
| 325–449 | analyzed | Stage 5 intrapartum TOLAC: admission, monitoring, anesthesia, induction methods, labor progress, failed-TOLAC indicators, conversion |
| 450–473 | analyzed | 6.1 recognition: FHR primary indicator, high-suspicion patterns, maternal signs |
| 474–487 | excluded, rationale-evidence | rupture risk by scenario table (statistics only) |
| 488–490 | excluded, terminology-reference | rupture ICD-10/SNOMED codes |
| 491–618 | analyzed | 6.2 emergency response steps 1–6; 6.3 post-resuscitation (609–617 statistics inside) |
| 619–631 | analyzed | 6.4 required documentation |
| 632–636 | excluded, terminology-reference | CPT codes |
| 637–742 | analyzed | Stage 7: immediate postpartum by delivery outcome, discharge criteria and instructions, interval counseling, contraception options, postpartum visit, future pregnancy counseling |
| 743–797 | excluded, terminology-reference | ICD-10, SNOMED, CPT, LOINC code tables |
| 798–810 | analyzed | RxNorm table: three labels carry their own cue (800 "use cautiously in TOLAC", 803 "PPH only; CONTRAINDICATED for induction", 804 "Avoid in VBAC candidates if possible"); the other labels are terminology annotations |
| 811–832 | analyzed | evidence-grade summary: each bullet restates or refines an earlier requirement, and 815 states one not stated elsewhere (offer TOLAC) |
| 833–891 | excluded, reference-list | references |
| 892–895 | excluded, title-metadata | end banner, version line |

**Batch size.** About 742 analyzed-or-mixed lines, of which roughly 150 are statistics, code lines and blank lines inside analyzed segments; the code tables and references (743–797, 833–891) are excluded wholesale. The expected record count (roughly 260–300) is of the order of K1b.5 (243 records, accepted as one batch). No formal subdivision under K1b README §8 is proposed: the source's dense regions (1.3, 4.1, 4.2, 5.4, 6.2) are each self-contained and reviewable, and splitting at stage headings would separate the summaries at 798–830 from the requirements they restate.

**Difficult passages identified before encoding.** 1.3 risk categories (lists without connectives, a negation whose scope is open at 65, overlap of "Two prior low transverse" (low risk) and "Two or more prior cesareans" (high risk), "Relative Contraindications" as a modality); 2.2 facility capabilities under "Required Discussion Elements" (discussion element or facility requirement); 3.2–3.4 undefined categories ("high-risk features", "complex myomectomy history", "high PAS risk"); 4.1 overlapping delivery-timing scenarios and the scope of "Low Transverse Scar"; 4.2 checklists (checks, or prerequisites for proceeding); 5.4 necessity wordings ("only if", "only", "reserved for"); 5.5 failed-TOLAC indicators with maternal request; 6.2 step 4 anesthesia branches (gap) and step 5 repair-versus-hysterectomy lists (patient preference, "despite"); 7.2–7.3 qualifier scope at 686 and the interval categories at 697–707; 830 "Two prior cesareans: deliver at 38 weeks" (scope).

## 14. Source-derived expectations (Pass B; written before any record)

These come from the source text and PROTOCOL r3 only, with no checker output or record expression. Pass D compares the submitted records with them. Notation as in K1b.5 §13: "applies" means the record's statement holds; "met"/"unmet" for a prerequisite (necessary, never sufficient); "absent" means that under a reading the source states no such requirement; "UNCOND" means it holds without condition under that reading.

### 14.1 Structural conventions expected for this source

1. **Document population.** The pathway's population (pregnancy after prior uterine surgery, 8–9) is the document's scope, not a condition: overview prose is not a heading that states applicability for later records (§5.3), and earlier batches likewise recorded a population only where the text states it.
2. **Stage headings.** STAGE 3 ("ANTEPARTUM"), STAGE 5 ("INTRAPARTUM MANAGEMENT FOR TOLAC"), STAGE 6 ("EMERGENCY MANAGEMENT OF UTERINE RUPTURE") and STAGE 7 ("POSTPARTUM") state a period, population or status and are inherited as conditions (§5.3). STAGE 1, 2 and 4 name activities (assessment, shared decision-making and counseling, planning) and are organizational. In 6.1 the records define the signs of rupture and name rupture as their own subject, so the stage-6 condition is not duplicated there; in 6.2–6.4 the heading does not say whether rupture is suspected or confirmed (a non-structural `reference` ambiguity on those records).
3. **Cues across labels.** A cue in a label or lead-in reaches the items directly beneath it explicitly (`modalitySource`). Where it reaches items only across another level-4 label (118 "Required Discussion Elements:" over 120/130/137; 381 "ACCEPTABLE METHODS:" over 383–402; 404 "AVOID IF POSSIBLE:" over 406–409; 412 "CONTRAINDICATED:" over 414–418), it is carried by position: record provenance `interpretation` (K1b.5 E5, GERD precedent), unless the item has its own cue. 241 "TIMING OF DELIVERY RECOMMENDATIONS" (level 2) governs all 4.1 labels: delivery-timing bullets without their own cue are `recommended`. 342 "LABOR MONITORING REQUIREMENTS" (level 2) governs 345–360: `required`.
4. **`□` items** are steps (`instructed`) unless a cue applies. One action per record: each listed test, documentation item, notification, consultation and assessment is its own record; parameters (dose, route, frequency, volume, gauge, units) stay inside the record. "Type and screen" (and "Blood type and antibody screen" at 207, which names the same pair of tests) is one named action.
5. **Lists of findings without a connective** (risk categories, contraindications, "if:" lists, indicators, criteria) are `enumeration` ambiguities (any / all), as in earlier batches; "or" (387, 437, 438, 602, 523) and "and" (537, 538, 596) settle the connective. A slash between two findings ("anterior/low-lying", "fundal/intramural", "type and screen/crossmatch") is a `connective` (in a condition) or a non-structural `reference` (in an action).
6. **Historical events and their attributes.** Where the source names an event together with its attribute ("Prior myomectomy with ≥3 fibroids removed", "Two prior low transverse cesareans", "Short interpregnancy interval (<6 months after myomectomy)"), the condition keeps them together in one text, so the attribute stays bound to that event. They are split only where a connective or negation combines them (65 "without cavity entry and complete documentation"; 286 "Less Extensive, No Cavity Entry"), and the condition texts then name the event ("at that myomectomy"). Unknown information is an `indication` on the unknown state ("Unknown scar type"), never `not X` (§6.1). Absent documentation is never recorded as evidence that a feature did not occur.
7. **Necessity words.** "only if" (408), "only" (418 "postpartum hemorrhage management only"), "Reserved for" (374) give `prerequisite` conditions; "if no …" (713), "no existing epidural" (538) give a negated `exclusion` or `earlier-action`; "unless" does not occur in a requirement. A satisfied prerequisite never directs or permits the action by itself.
8. **Judgment and preference.** "Consider" / "consideration" / "may be considered" / "(individualized)" delegate to the clinician (`judgment`; permitted where "consider" is the cue). Patient preference words ("Patient desires future fertility" 559, "Maternal exhaustion or request" 438, "if family complete" 715) are `indication` conditions about the patient, never `judgment` and never consent. Counseling, discussion, education, offering, scheduling, notification, consultation and documentation are each actions distinct from the clinical action they concern (K1b.4 F2, K1b.5 R1).
9. **Institutional and facility content.** Facility capabilities (15, 137–142, 308–314) are requirements or checks about the facility, not patient conditions; "per institutional protocol" / "institutional protocol" (386, 499, 662) gives `other` label `institutional-policy`. Fetal and neonatal subjects give `other-subject`.
10. **Feasibility hedges** ("if possible" 404/804, "when possible" 432) stay in the statement; they are not patient conditions.
11. **Delivery timing.** Each 4.1 scenario label supplies the conditions of its bullets; the timing goes in `actionTiming` and is restated in the statement. Scenario labels that describe different features (scar type, rupture, myomectomy, PAS) can hold for one patient; the source never states such a combination, so the overlaps are reported as unresolved tensions, not `conflicts-with` (§7.14 requires the same explicitly stated situation). Overlaps on the same attribute (number of low transverse cesareans) are examined record by record.
12. **Code tables** are excluded except RxNorm labels that carry their own cue (convention in §13). The evidence-grade summary (811–830) is analyzed: each bullet `restates` or `refines` its first occurrence (§8.2).
13. **Cue words not in the §4 table** (reported for the protocol's next revision, closest synonym used): "STRATIFICATION" (57, definitional, as "Classification"), "Relative Contraindications" (74, discouraged), "Indications"/"Indicators" (195, 434, definitional, as "indicates"), "INDICATOR" (347, 456), "OPTIMAL" (495, 697, recommended, as "preferred"), "consideration" (180, 211, permitted, as "consider"), "Pathognomonic" (470, definitional), "do NOT determine" (113, definitional), "does NOT exclude" (184, definitional), "not routinely indicated" (256, not-required).

### 14.2 Expected structure of the difficult passages

| # | Lines | Expected records | Conditions, roles, connective | Open readings | Necessity, existence, relations, must not infer |
|---|---|---|---|---|---|
| E1 | 15 | Facility 30-minute decision-to-delivery capability (required, "required") | none | none | Not a patient condition. Not the same action as the checklist item 314 (a check) or the delivery targets 445/494. |
| E2 | 23–36 | One documentation record per `□` item (required, "Required", explicit): number and type of prior cesareans; incision type (values include "unknown"); myomectomy details (sub-bullets 27–31 are parameters); prior rupture history; indication for prior cesarean; prior vaginal delivery history; interpregnancy interval; chronic conditions | 26 "(if applicable)": the only candidate referent is a prior myomectomy (`interpretation`) | none | Documentation records a history; it does not establish a positive or negative finding. "Unknown" is a documentable incision value (it feeds E4's unknown branch). |
| E3 | 45–55 | Four examinations (instructed); four initial-visit labs (instructed) | 51 "(Initial Visit)": point-of-care, temporal | none | "(for VBAC calculator)" is purpose, not a relation (one consumer only; §7.6 needs reuse by two decisions). |
| E4 | 60–65 | Low-risk classification (definitional, cue via 57) | 61 single prior LTCS; 62 two prior LTCS; 63 unknown scar type (indication on the unknown state) **and not** high clinical suspicion for classical (negated exclusion); 64 twin gestation with one prior LTCS (one condition); 65 prior myomectomy, cavity entry at that myomectomy, complete documentation | `enumeration` (any / all) crossed with 65 `qualifier-scope`: (A) "without" governs cavity entry only, documentation required; (B) "without" governs both | Complete documentation is a `prerequisite` (necessary for the myomectomy item, not its reason; negated in reading B). Expected omissions (§7.15 a): unknown scar type **with** high suspicion for classical; myomectomy without cavity entry but **without** complete documentation — the source names the exception and gives no classification. |
| E5 | 67–72 | Moderate-risk classification (definitional); enhanced counseling required (required, "Requires") | 68 interval <18 months; 69 GA >40 weeks; 70 EFW >4000 g; 71 need for labor induction; 72 arrest disorder as prior cesarean indication | `enumeration` | Counseling depends on the moderate-risk classification. Counseling is not a management change. |
| E6 | 74–78 | High-risk classification (definitional); TOLAC relatively contraindicated (discouraged, "Relative Contraindications"; TOLAC is the object by position, `interpretation`) | 75 ≥2 prior cesareans; 76 short interval (<6 months after myomectomy; anchor: the myomectomy, explicit); 77 myomectomy with ≥3 fibroids removed; 78 myomectomy with fundal/intramural location (slash: one condition of location values) | `enumeration` | "Relative" is not prohibition (contrast 80, 707 "not absolute contraindication"). Overlap 62 vs 75 (two prior LTCS both low and high risk) holds only under the any readings: described in both ambiguities, not a `conflicts-with`. |
| E7 | 80–88 | TOLAC not permitted (prohibited, "CONTRAINDICATIONS") | 81 prior classical incision; 82 prior T- or J-incision (one condition, incision values); 83 prior uterine rupture; 84 extensive transfundal surgery entering contractile myometrium; 85–88 standard contraindications to vaginal delivery: placenta previa, vasa previa, active genital herpes | `enumeration` crossing the main list and the 86–88 sub-list (any/any, any/all, all/any, all/all) | Positive exclusions in a prohibited record. Rupture-risk figures are not conditions. Consumers: 305 "eligibility criteria (no absolute contraindications)" depends on it. |
| E8 | 96–114 | Calculate VBAC probability (instructed); calculator scores do not determine eligibility or serve as barriers (definitional) | none | none | Inputs 98–105 are action content (`other` `computed-risk-model`); success figures are statistics. The calculator does not gate TOLAC. |
| E9 | 118–142 | Discuss risk-benefit comparison; discuss future-pregnancy PAS implications (required, cue 118 by position); facility capabilities 137–142 | none | `reference` on 137–142: (a) discussion element (by position under 118) / (b) a requirement on the facility (the items are capabilities). Expected r3 existence: a "discuss facility capabilities" record UNCOND/absent and a "facility capabilities" record absent/UNCOND, same readings in the same order, one group, no relations | The table and PAS figures are discussion content, not conditions. |
| E10 | 150–185 | 11–14 wk: three records; 18–22 wk: four records (163 PAS screening if placenta anterior/low-lying); 28–32 wk: three (175 repeat PAS evaluation if initially concerning); 32–34 wk if PAS suspected: three (180 MRI consideration, permitted, judgment, "if needed"); 183–185 absence of findings does not exclude PAS (definitional) | Stage 3 "antepartum" on every 3.x record; label GA windows on their items | 163 `connective` on "anterior/low-lying" | 175 follows 163. Markers 164–169 are screening content. 825 refines 184. |
| E11 | 190–200 | NST weekly or biweekly; BPP if indicated; fetal movement counting education; increased surveillance (definitional, "Indications") | 190 "Starting at 32-34 Weeks (Individualized Based on Risk)" is action timing (start), not a condition | 196–200 `enumeration`; "biweekly" non-structural `reference`; 197 "high-risk features" non-structural `reference` (the myomectomy items of 74–78, or a feature set the source does not list) | "Individualized" governs the start time, so it stays in the timing text. No depends-on to the high-risk classification (reading-dependent). |
| E12 | 205–216 | Each trimester: CBC; type and screen (timing "Each Trimester", repeated). 36–37 wk: type and screen update; consider crossmatch if high PAS risk (permitted, judgment). If PAS suspected: KB test availability; coagulation panel; blood bank notification | 213 "If PAS Suspected" (indication) | none | 210 refines 207. Expected omission (b): "high PAS risk" is used as a criterion and never defined (131–135 give rates, no threshold). |
| E13 | 221–235 | MFM consultation; anesthesia consultation (timing 32–34 weeks); neonatology consultation (required, "Required") | if-lists without connective | each `enumeration`; 231 "High-risk features" non-structural `reference` | Expected omission (b): "Complex myomectomy history" (226). |
| E14 | 244–299 | Per scenario label: delivery timing (recommended via 241) and the other bullets; 245 "No specific timing recommendation" (not-required, "No"); 247 may continue to 41+ weeks if otherwise uncomplicated (permitted); 248 continuous monitoring required when in labor; 256 lung maturity testing not routinely indicated; 263 consider PAS risk; 268 betamethasone if <37 weeks; 269 dexamethasone alternative; 274 close surveillance; 278/283 cesarean recommended; 284 "Fetal lung maturity if <37 weeks"; 287 may continue to 38 6/7; 288 TOLAM may be considered; 294 level III/IV facility required; 295 multidisciplinary coordination; 296 cell saver NOT recommended | Each label is one or more conditions about prior surgery or the planned mode; 286 "Less Extensive, No Cavity Entry" gives `not` cavity entry | 252 `reference`: "Low Transverse Scar" = any low transverse scar, or a single prior low transverse cesarean (818 says "single"); 268/284 "<37 weeks" open anchor (current gestational age or gestational age at delivery); 284 `reference` on the action (corticosteroids for lung maturity as at 268, or lung-maturity testing as at 256) | Dexamethasone `alternative-to` betamethasone (explicit "alternative"). 252 vs 259 incompatible windows only under the "any scar" reading: described, not recorded. Cross-feature overlaps (rupture with low transverse scar, PAS with any scenario, myomectomy with a cesarean scar): unresolved tensions, reported. Rationale and statistics (253–255, 267, 273, 279, 289–290) are not records. |
| E15 | 304–322 | TOLAC checklist: one check record per item (instructed); scheduled-cesarean checklist: one per item; 319 split: type and screen current, and within 72 hours if high risk | Heading conditions "TOLAC Proceeding", "Scheduled Cesarean Proceeding" | `reference` on each checklist heading: (a) checks performed when the mode proceeds / (b) conditions that must hold for the mode to proceed. Expected r3: one "proceed" record per checklist, absent under (a), under (b) with every item as a `prerequisite` (conjoined: a checklist requires every item); 319 "high risk" non-structural `reference` (the 74 category or another risk) | 305 depends on the absolute contraindications (E7). Satisfying the checklist never directs TOLAC or cesarean. 320 refines 211 (crossmatch). Expected omission (b): "current" is defined only for high risk (319). |
| E16 | 328–340 | Labor admission initial assessment items (instructed; 336 required "Required"); 337 external monitoring acceptable (permitted) | Stage 5 condition; 328 "labor admission" (point-of-care, temporal) | 333 "TOLAC eligibility" non-structural `reference` (absence of absolute contraindications as at 305, or the low-risk candidates of 60) | 338 "NOT superior" is a strategy comparison (§2): not a record. 334 (≥18-gauge, one line) and 513 (two lines, 14–16 gauge) are the same action with different parameters (refines). |
| E17 | 345–360 | EFM required throughout labor; FHR changes primary indicator (definitional); patterns concerning for rupture (definitional, `enumeration`); maternal monitoring items (required via 342), 356 split: every 1–2 hours, and more frequently if abnormal | 356b "if abnormal" (indication; follows 356a) | 348–353 `enumeration` | 357 depends on the maternal signs of rupture (465). EFM refinements: 336, 346, 821 refine 248. |
| E18 | 365–376 | Epidural recommended; epidural may be used without restriction (permitted, refines); standard protocols apply; general anesthesia reserved for emergency (recommended, "Reserved for": **prerequisite**); preferred if unstable (recommended); 376 delay may not be acceptable in rupture (descriptive) | 374 emergency situations: met / unmet only | 376 non-structural `modality` | 367–370 are evidence and rationale, not records. |
| E19 | 381–419 | Foley balloon (recommended, "First-Line"; volume per institutional protocol); Foley removal (follows placement); amniotomy acceptable with favorable cervix; standard indications apply; oxytocin for induction / for augmentation (two records, permitted "Acceptable"); lowest effective dosing; discontinue immediately if rupture suspected; dinoprostone avoid if possible (discouraged by position); use only if benefit outweighs risk (instructed, **prerequisite**); enhanced surveillance if used; misoprostol contraindicated for induction at term (prohibited); misoprostol may be used for PPH management only (permitted, **prerequisite**) | 387 "after 12-24 hours **or** when spontaneously expelled"; 395 "induction AND augmentation" distributes over two uses (split, no connective needed); 401 "rupture suspected" | none | 401 follows both oxytocin records; 409 follows 408. Avoid (404) and use-only-if (408) are compatible, not a conflict. 400 "No specific upper limit established by ACOG" is guideline content, not a requirement. 418 is necessary only: PPH management does not direct misoprostol. |
| E20 | 424–447 | First stage: cervical exams every 2–4 hours; partogram; assess for arrest disorders. Second stage: standard management; operative vaginal delivery acceptable if indicated; avoid prolonged second stage when possible. Failed-TOLAC indicators (definitional). Conversion: notify OR team immediately; continue EFM during transport; anesthesia assessment; target decision-to-delivery <30 minutes | 435 arrest of dilation 4+ h with adequate contractions; 436 arrest of descent 3+ h nulliparous **or** 2+ h multiparous; 437 non-reassuring fetal status; 438 maternal exhaustion **or** request (patient preference); 439 signs of uterine rupture | indicator list `enumeration` | 439 depends on the sign definitions (456, 465). Conversion is triggered by its own label; no rule in the source says that an indicator directs conversion (position only: no relation). |
| E21 | 456–472 | FHR abnormality is the primary indicator (definitional); high-suspicion patterns (definitional, `enumeration`); maternal signs (definitional, `enumeration`); loss of fetal station pathognomonic when present (definitional) | — | `enumeration` | Sensitivities are statistics. 456 refines 347 (the same indicator statement; 456 has no stage-5 condition). |
| E22 | 494–532 | D2D target ≤30 min (instructed); optimal 10–18 min (recommended); step 1 (0–2 min): recognize warning signs, activate emergency response (institutional protocol), six immediate notifications, massive hemorrhage protocol if indicated; step 2 (concurrent): A–E items, left lateral tilt / manual displacement (alternatives), discontinue oxytocin, vital signs q5min, consider terbutaline (permitted); step 3: LR / NS (alternatives), reassess after up to 2 L, MTP, O-negative if type-specific not immediately available, crossmatch 4–6 units, 1:1:1, anticipate 10–15 units in severe cases, four labs, urinary Foley | Stage 6 condition (rupture; suspected/confirmed open); 527 "type-specific not immediately available" is an indication on the unavailable state | 531 "type and screen/crossmatch" `reference` | 494 vs 445: "≤30" vs "<30" (different bound, different situation; refines). 513 refines 334. 517 refines 401. 518 refines 356a. 528 refines 320. 532 urinary Foley is a different action from the cervical Foley at 384. |
| E23 | 535–548 | Emergency cesarean; GA preferred if unstable; epidural top-up if stable and adequate level achievable quickly; spinal if no existing epidural and patient stable; neonatal team; locate site; assess extent; evaluate for listed injuries | 537: stable **and** adequate level achievable quickly; the top-up presupposes an existing epidural (`interpretation`, earlier-action). 538: **not** existing epidural (earlier-action, negated) **and** stable | none | Branches, not alternatives. Expected omission (c): stable, existing epidural, adequate level not achievable quickly: no anesthesia stated. 536 refines 375. |
| E24 | 552–570 | Consider primary repair (permitted, judgment); consider hysterectomy (permitted, judgment) | Repair: stable or stabilizing (one condition); small clean edges; single site; transverse; **not** cervical or vaginal extension; **not** broad ligament involvement; patient desires future fertility (indication, preference); adequate hemostasis achievable. Hysterectomy: intractable hemorrhage despite uterotonics (earlier-action positive "despite"); multiple sites; longitudinal tear to cervix; broad ligament hematoma with active bleeding; bladder injury requiring extensive repair; DIC developing; unable to achieve hemostasis with repair (earlier-action); unstable despite resuscitation (earlier-action) | each `enumeration` | Both are considerations: overlap is not a conflict, and they are not recorded as alternatives (different stated triggers; §5.1 branches). "despite uterotonics" follows the four uterotonic records (the course of that treatment); the repair item cites no repair record (the source records only its consideration). |
| E25 | 574–596 | Four uterotonics (instructed) with two contraindication records (prohibited, `exception-to`); TXA 1 g IV over 10 min (timing within 3 hours of delivery) and may repeat once (permitted); five hemostasis techniques; IR if time permits and patient stable | 578 hypertension; 581 asthma | non-structural `reference` on the uterotonic and technique lists (all, in sequence, or a choice: the source does not say) | No `alternative-to` among agents or techniques (no stated choice). 575 oxytocin vs 517 discontinue oxytocin: different purposes and times; one course satisfies both: tension, not conflict. |
| E26 | 601–630 | ICU if massive transfusion or instability; serial Hgb; coag monitoring; urine output (Foley to remain); vital signs schedule; DVT prophylaxis when hemostasis achieved; assess neonate; nine documentation items (required) | 602 `or`; 607 "when hemostasis achieved" (temporal) | none | 602 follows MTP activation. Statistics 610–617 are not records. |
| E27 | 643–669 | Per delivery outcome label: VBAC (standard care; monitor bleeding; endometritis surveillance; discharge 24–48 h if uncomplicated); failed TOLAC (enhanced PPH monitoring; endometritis prophylaxis; endometritis surveillance; stay 48–72 h "typical"; pain management; wound complications); ERCS (standard care; stay 48–72 h; wound care; infection surveillance; VTE prophylaxis per institutional protocol); post-rupture (ICU if indicated; serial labs until stable; wound care; psychological support; counseling; lactation support) | Stage 7 postpartum and 640 "immediate postpartum" on each; label condition per group | 654 "typical" non-structural `modality` | Refines: enhanced PPH monitoring → bleeding monitoring; endometritis surveillance; stays → discharge timing; wound care. |
| E28 | 674–690 | Discharge criteria (definitional, "Criteria", `enumeration`); six discharge instructions (instructed) | 680 "No signs of infection": negated exclusion; 685 "(if cesarean)" | 686 `qualifier-scope`: "for cesarean" governs the whole instruction / only the 6-week recovery period (UNCOND) | Scheduling a follow-up appointment (689) is not the postpartum visit (717). Contraception counseling (688) is not provision (724). |
| E29 | 697–715 | Interval optimal ≥18–24 months (recommended "OPTIMAL"); avoid <6 months (discouraged); counsel 6–18 months (instructed); not absolute contraindication (definitional); enhanced surveillance in next pregnancy; four contraception options (permitted "Options", alternatives to LARC) | Anchors explicit at 697 ("between delivery and next conception"); 713 "(if no contraindications)": negated exclusion; 715 "if family complete" (indication, preference) | 697 non-structural `reference` on "≥18-24" (≥18, ≥24, or 18–24); 707 `reference` (absolute contraindication to what) | Boundaries: 5 months → avoid; 6 → not avoid, counsel (inclusiveness of "6-18" not stated); 18 → counsel and optimal under ≥18; 20 → optimal only under ≥18 (under ≥24 neither: reported as a reading-dependent gap). 709 survey statistic is not a record. |
| E30 | 720–740 | Postpartum visit assessments (one per item; 723 split: depression screening, PTSD screening if rupture; 724 split: contraception review, provision); future-pregnancy counseling items (PAS risk, TOLAC remains option after two LTCS, early placentation ultrasound, optimize health; 740 smoking cessation if applicable) | 717 "(6 WEEKS)" point-of-care temporal; 721 "(if cesarean)"; 723 "if rupture" governs PTSD only (§5.1 rule 2) | non-structural `reference` on 728 items (counseling topic, or a direct instruction for the next pregnancy) | Counseling about early ultrasound is not the ultrasound. |
| E31 | 800–804 | Oxytocin: use cautiously in TOLAC (instructed); misoprostol PPH only / contraindicated for induction (refines 418 and 415); dinoprostone avoid in VBAC candidates if possible (refines 406) | — | none | Other RxNorm labels (6847, 19750, 10395, 1514, 3264, 202585) are terminology annotations, not records. |
| E32 | 814–830 | 815 offer TOLAC to most women with one prior LTCS (recommended "should"; new); 816 restates 366; 817 refines 415 ("in scarred uterus"); 818 refines 252; 821 refines 248; 822 two prior LTCS may be TOLAC candidates (permitted); 823 refines 384; 824 refines 266; 825 refines 184; 828 restates 278; 829 refines 294 (should vs required); 830 two prior cesareans: deliver at 38 weeks | 815 "Most women": which women is not stated → a condition with provenance `unstated-clinical` (§10) | 830 `reference`: applies to every patient with two prior cesareans, or only to elective repeat cesarean as at 258 | 830 vs planned TOLAC (246 await spontaneous labor) incompatible only under the "every patient" reading: described. Offering TOLAC is not performing it. |

**Existence (r3 §16.1).** Expected `unconditional` readings: 686 activity restrictions; the 137–142 pair (one record each way). Expected `absent` readings: the 137–142 pair; the two checklist "proceed" records. No other open construct found that decides whether words attach an action.

**Expected omission records (§7.15).** (a) unknown scar type with high suspicion for classical (63); myomectomy without cavity entry and without complete documentation (65). (b) "high PAS risk" (211); "Complex myomectomy history" (226); "current" type and screen for patients not at high risk (319). (c) stable patient with an existing epidural whose adequate level is not achievable quickly (536–538). Plus one `unstated-clinical` condition on 815 ("Most women"). No content is proposed for any of them.

### 14.3 Expected truth values (hand-written; checked against the submitted expressions in Pass D)

Low risk (E4) readings: any-A, any-B, all-A, all-B.

| Case | Record | State | Expected |
|---|---|---|---|
| T1 | low risk | single prior LTCS only | any-A, any-B apply; all-A, all-B not |
| T2 | low risk | unknown scar type, no high suspicion for classical | any readings apply |
| T3 | low risk | unknown scar type with high suspicion for classical (and nothing else) | no reading applies |
| T4 | low risk | prior myomectomy, no cavity entry, complete documentation | any-A applies; any-B not |
| T5 | low risk | prior myomectomy, no cavity entry, documentation incomplete | any-A not; any-B applies |
| T6 | low risk | prior myomectomy with cavity entry, complete documentation | no reading applies |
| T7 | low / high | two prior LTCS only | low any-readings apply and high any-reading applies (tension); all readings: neither |
| T8 | absolute | placenta previa only | (any, any) applies; (any, all) not; (all, ·) not |
| T9 | absolute | prior T-incision only | any readings apply |
| T10 | failed TOLAC | arrest of descent 2.5 h, nulliparous | not (any) |
| T11 | failed TOLAC | arrest of descent 2.5 h, multiparous | applies (any) |
| T12 | failed TOLAC | maternal request only | applies (any) |
| T13 | primary repair | patient desires future fertility only | any: applies (consider); all: not |
| T14 | primary repair | cervical extension present, everything else favourable | any: applies; all: not |
| T15 | 536 / 537 / 538 | unstable | 536 applies; 537, 538 not |
| T16 | 536 / 537 / 538 | stable, no existing epidural | 538 applies; 536, 537 not |
| T17 | 536 / 537 / 538 | stable, existing epidural, adequate level achievable quickly | 537 applies; 536, 538 not |
| T18 | 536 / 537 / 538 | stable, existing epidural, adequate level not achievable quickly | none applies (omission) |
| T19 | 527 | type-specific blood not immediately available | applies; available → not |
| T20 | 408 | benefit outweighs risk T / F | met / unmet (never sufficient) |
| T21 | 418 | PPH management T / F | met / unmet |
| T22 | 374 | emergency T / F | met / unmet |
| T23 | 713 | contraindications present / absent | not / applies |
| T24 | 686 | vaginal birth (no cesarean) | "governs" reading: not; UNCOND reading: applies |
| T25 | TOLAC proceed | all items hold / one item fails | (a) absent; (b) met / unmet |
| T26 | 137–142 pair | any state | discussion record: (a) UNCOND, (b) absent; facility record: (a) absent, (b) UNCOND |
| T27 | 252 | elective repeat cesarean, two prior LTCS | any-scar reading applies; single reading not |
| T28 | 830 | planned TOLAC, two prior cesareans | "every patient" reading applies; "ERCS" reading not |
| T29 | 723 | rupture T / F | PTSD record applies / not; depression record applies in both |
| T30 | 602 | massive transfusion only / neither | applies / not |
| T31 | 387 | 12–24 hours elapsed only / expelled only / neither | applies / applies / not |
| T32 | 163 | placenta anterior, not low-lying | `or`: applies; `and`: not |
| T33 | 65 reading A vs B | see T4–T5 | the documentation condition is positive in A, negated in B |

### 14.4 Numeric and temporal boundaries (text preservation; below / at / above)

| Line | Text the record must keep | Below | At | Above |
|---|---|---|---|---|
| 68 | interval <18 months | 17 → yes | 18 → no | 19 → no |
| 69 | GA >40 weeks | 40 0/7 → no | — | 40 1/7 → yes |
| 70 | EFW >4000g | 4000 → no | — | 4001 → yes |
| 76 | <6 months after myomectomy | 5 → yes | 6 → no | — |
| 77 | ≥3 fibroids removed | 2 → no | 3 → yes | — |
| 234 / 322 | <39 weeks | 38 6/7 → yes | 39 0/7 → no | — |
| 268 / 284 | <37 weeks | 36 6/7 → yes | 37 0/7 → no | — |
| 319 | <72 hours if high risk | 71 h → current | 72 h → not | — |
| 334 / 513 | minimum 18-gauge / 14-16 gauge | parameter text only | | |
| 435 | arrest of dilation 4+ hours | 3.9 h → no | 4 h → yes | — |
| 436 | 3+ hours (nulliparous) or 2+ hours (multiparous) | 2 h nulliparous → no | 3 h nulliparous → yes; 2 h multiparous → yes | — |
| 445 | decision-to-delivery <30 minutes | 29 → met | 30 → not met | — |
| 494 | ≤30 minutes | 29 → met | 30 → met | 31 → not |
| 697 / 701 / 706 | ≥18-24 months / <6 months / 6-18 months | see E29 | | |
| 252, 259, 262, 266, 272, 277, 282, 287, 293 | the delivery windows as written (e.g. "39 0/7 - 39 6/7 weeks", "37-38 weeks", "to 38 6/7 weeks", "34 0/7 - 35 6/7 weeks") | statement, `actionTiming` and source must agree | | |
| 588 | within 3 hours of delivery (anchor: delivery, explicit) | | | |

Inclusiveness of ranges written with a dash ("6-18", "37-38", "12-24 hours", "32-34 weeks") is not stated and stays as text.

### 14.5 Expected relations

- **alternative-to:** dexamethasone → betamethasone (269 → 268); manual uterine displacement → left lateral tilt (516); normal saline → lactated Ringer's (524); combined hormonal, barrier, sterilization → LARC (713–715 → 712). Six edges. No alternatives among uterotonics, hemostasis techniques, repair/hysterectomy, anesthesia branches, or await/induction.
- **follows:** 175 → 163; Foley removal → Foley placement; 356b → 356a; discontinue oxytocin (401) → both oxytocin records; 409 → 408; reassess after up to 2 L → both crystalloid records; 602 → MTP activation; hysterectomy "despite uterotonics" → the four uterotonic records.
- **depends-on:** enhanced counseling → moderate risk; relative contraindication → high risk; 305 → absolute contraindications; 357 → maternal signs; 401 → patterns concerning for rupture and high-suspicion patterns (suspicion producers); 439 → maternal signs and FHR primary indicator; 498 → maternal signs and FHR primary indicator. No depends-on where the referent is open (197, 231, 319, 333, 317).
- **refines / restates** (later → first occurrence, same action): as listed in E14–E32. Restates expected only 816 → 366 and 828 → 278.
- **exception-to:** methylergonovine contraindication → methylergonovine; carboprost contraindication → carboprost.
- **conflicts-with:** none expected definitively. Reading-dependent: 62/75; 252/259; 830/246. Cross-feature tensions: 4.1 scenario overlaps; 815 (offer TOLAC) with an absolute contraindication; 734/822 (TOLAC an option, candidates) with the relative contraindication of 75; 517 with 575.
- **about:** each omission → the record(s) it concerns.

### 14.6 Not records (inspected)

Overview and statistics (8–14); calculator inputs and success rates as figures (98–111, kept as action content of 96); outcome table and PAS rates as statistics (121–135, discussion content of their records); US markers' sensitivities (164–169, screening content); rationale and statistics in 4.1 (253–255, 267, 273, 279 survey, 289–290); 338 strategy comparison; 367–370 epidural evidence and advantage; 385, 391, 396–398, 407, 416–417 evidence; 400 guideline statement; 457–458, 466–472 sensitivities (signs recorded, figures not); 474–486 table; 610–611, 614–617 outcome statistics; 698–699, 702–704 rationale; 709 survey; all code lines.

### 14.7 What must not be inferred

A documented history is not a finding; unavailable documentation is not a negative finding; a risk category is not an instruction; eligibility ("candidates", "may be candidates") is not a recommendation; a satisfied checklist does not order the procedure; counseling, offering, discussing, scheduling and notifying are not performing; "consider" is not an instruction; a contraindication list does not order the alternative mode; the order of 6.2 steps and of listed agents is not an exclusivity or precedence rule; no anchor is supplied where the source gives none ("<37 weeks", "interpregnancy interval").

## 15. Deviations from the source-derived expectations (Pass D corrections)

§13 and §14 are unchanged since `5d79eaa` (verified by `git diff 5d79eaa -- <artifact>` showing additions only outside them). Where the records differ from §14, the difference and its reason are listed here. Each deviation is a correction of the expectation, made in Pass D or E from a protocol rule or an accepted decision. None was made to fit a checker result.

| # | §14 location | Expected | Recorded | Reason |
|---|---|---|---|---|
| X1 | E28, existence summary, T24 | 686 activity restrictions: an `unconditional` reading | R251's second reading is `c1` (the stage-7 condition); no unconditional reading | §14.1 item 2 inherits STAGE 7 as a condition on every 7.x record. An unconditional reading would drop that inherited condition (checker r3 U2 / E-GROUP: shared guards hold in every reading). The question is only whether "for cesarean" governs the whole instruction, so the readings are `c1 and c2` / `c1`. T24 holds: for a vaginal birth, the first reading does not apply and the second does. Consequence: the unconditional set is {R030, R031}, not {686, R030, R031}. |
| X2 | E27 | refines: enhanced PPH monitoring → bleeding monitoring; endometritis surveillance → surveillance; stays → discharge timing; wound care → wound care | none of these four | The labels describe different deliveries: successful VBAC, failed TOLAC, elective repeat cesarean, post-rupture. Counterexample test: a failed-TOLAC record does not narrow a successful-VBAC record, because the populations are disjoint. This is the K1b.5 decision that a record for another population does not refine by action name (breastfeeding cells vs pregnancy regimens). Notes on R232, R234, R245 state this. |
| X3 | E22 | refines: 528 → 320 (crossmatch), 531 CBC → 52, coagulation → 215 | none of these three | Different occasions: the scheduled-cesarean checklist, the initial visit and antepartum PAS suspicion, against rupture resuscitation. The same test at another occasion is a separate instruction, not a narrowing (same K1b.5 decision). R050 → R014 was not expected and is likewise not recorded. Edges kept where the situations overlap in one labor: R167 → R105, R172 → R133, R173 → R114, R190 → R124, R154 → R149. |
| X4 | E32 | 822 refines the low-risk definition | no relation | R287 is worded as a permission ("may be candidates"), R018 as a classification. A refinement never crosses classification and action (K1b.5 IDENTITY rule). The overlap with R018's item 62 is described in R287's notes. |
| X5 | — (Pass D self-review, §13 Q11) | — | 387 condition text "after 12-24 hours" with a `temporal-anchor` ambiguity | The first draft's condition "12-24 hours (after placement)" named an event the source does not name. Corrected before submission; the provenance returned to explicit. |
| X6 | E17–E19, E30, E25 | not listed | 9 further refines edges: R122 → R120 (standard dosing of the epidural), R132 → R130 and R131 (lowest effective oxytocin dosing), R206 → R205 (TXA repeat), R273–R277 → R271 (topics of the visit's future-pregnancy counseling) | Each is the same action with a parameter or topic added, in the same situation. Counterexample test: none can be satisfied in the target's situation without performing the target's action. Total refines: 32. |
| X7 | E4 | `enumeration` crossed with a `qualifier-scope` | one `enumeration` ambiguity with four readings; the description names both questions | The protocol takes one structural ambiguity per record construct. The four readings are exactly §14.2's four (T1–T6 pass). |
| X8 | §14.1 item 13 (cue list) | ten new cue words | also: "High suspicion" (459, definitional, as "concerning for"); "RECOGNITION" (heading 453 for the maternal signs, definitional); "Contraindication" (singular labels 578/581, prohibited); "not absolute contraindication" (707, definitional); "Reserved for" (374, the table's "reserve for"); "Options" (711, accepted precedent); "Criteria" (674, accepted precedent) | Reported for the protocol's next revision (§24 M3). |
| X9 | E16 | 338 not a record; 334/513 refines | as expected, and 337 "External monitoring acceptable" is its own permitted record (R108) | 337 is a cue-bearing sub-bullet. §14.2 E16 named it as permitted. |
| X10 | E29 boundary "20 months" | optimal only under "≥18" | the 697 interval is recorded as `actionTiming` (the action is the timing of conception), not as a condition | The ≥18 / ≥24 / 18–24 readings are a non-structural reference on R256, and the boundary rows are textual (§19). |

No other difference was found. Pass D checked §14.2 E1–E32 record by record (§21). Every E-row's records, conditions, roles and ambiguities are as expected, except X1–X10.

## 16. Relationship inventory and audit

**16.1 Complete inventory (73 edges).** Notes are the records' own; the test column is the Pass E result.

| From (lines) | Type | To (lines) | Note (from the record) |
|---|---|---|---|
| R052 (210) | refines | R051 (207) | the type and screen again, at 36-37 weeks |
| R099 (319) | refines | R097 (319) | the currency bound for high risk |
| R100 (320) | refines | R053 (211) | the crossmatch: instructed (not considered) when PAS is suspected, 4-6 units minimum |
| R107 (336) | refines | R065 (248) | initiates the continuous monitoring at labor admission |
| R111 (346) | refines | R065 (248) | the continuous monitoring, throughout labor, for TOLAC |
| R121 (366–370) | refines | R120 (365) | the same epidural, stated as usable without restriction |
| R122 (371) | refines | R120 (365) | the dosing and management of the same epidural |
| R132 (399–400) | refines | R130 (395) | the dosing of oxytocin for induction |
| R132 (399–400) | refines | R131 (395–398) | the dosing of oxytocin for augmentation |
| R150 (456–458) | refines | R112 (347) | the same indicator statement, outside labor monitoring |
| R154 (494) | refines | R149 (445) | the decision-to-delivery target in rupture (≤30, where conversion states <30) |
| R155 (495) | refines | R154 (494) | the optimal interval within the target |
| R167 (513) | refines | R105 (334) | the same IV access, two lines of 14-16 gauge (admission: one, minimum 18-gauge) |
| R172 (517) | refines | R133 (401) | the same discontinuation, in rupture (401: when rupture is suspected) |
| R173 (518) | refines | R114 (356) | the same vital-sign monitoring at a 5-minute interval |
| R190 (536) | refines | R124 (375) | general anesthesia when unstable, for the emergency cesarean in rupture |
| R206 (587) | refines | R205 (587–588) | a repeat of the same dose, once |
| R273 (729–733) | refines | R271 (725) | a topic of the same future pregnancy counseling |
| R274 (734) | refines | R271 (725) | a topic of the same counseling |
| R275 (735) | refines | R271 (725) | a topic of the same counseling |
| R276 (736–739) | refines | R271 (725) | a topic of the same counseling |
| R277 (740) | refines | R271 (725) | a topic of the same counseling |
| R279 (803) | refines | R138 (418) | the same restriction of misoprostol to PPH |
| R280 (803) | refines | R137 (415–417) | the same contraindication of misoprostol for induction |
| R281 (804) | refines | R134 (406–407) | the same avoidance of dinoprostone |
| R284 (817) | refines | R137 (415–417) | the same contraindication, stated for the scarred uterus without the 'at term' restriction |
| R285 (818) | refines | R066 (252–255) | the same delivery timing, for a single prior low transverse cesarean |
| R286 (821) | refines | R065 (248) | the same continuous monitoring, during TOLAC |
| R288 (823) | refines | R126 (384–386) | the same Foley ripening, for TOLAC induction |
| R289 (824) | refines | R071 (266–267) | the same delivery timing for prior classical incision |
| R290 (825) | refines | R045 (183–185) | the same evidence-precedence statement |
| R292 (829) | refines | R084 (294) | delivery at a Level III/IV facility for PAS (should; 294: required) |
| R283 (816) | restates | R121 (366–370) | the same permission of epidural analgesia in TOLAC |
| R291 (828) | restates | R077 (278) | the same recommendation of cesarean for myomectomy with cavity entry |
| R073 (269) | alternative-to | R072 (268) | 'Dexamethasone alternative' on the betamethasone code line |
| R171 (516) | alternative-to | R170 (516) | 'or' between the two positioning measures |
| R176 (524–525) | alternative-to | R175 (524–525) | 'or' between the two crystalloids |
| R262 (713) | alternative-to | R261 (712) | a listed contraception option |
| R263 (714) | alternative-to | R261 (712) | a listed contraception option |
| R264 (715) | alternative-to | R261 (712) | a listed contraception option |
| R041 (175) | follows | R038 (163–169) | repeats the PAS evaluation when the initial screening (UTSURG-R038) was concerning |
| R115 (356) | follows | R114 (356) | the increased frequency follows an abnormal reading from the 1-2-hourly vital signs |
| R127 (387) | follows | R126 (384–386) | removal of the placed balloon |
| R133 (401) | follows | R130 (395) | stops oxytocin started for induction |
| R133 (401) | follows | R131 (395–398) | stops oxytocin started for augmentation |
| R136 (409) | follows | R135 (408) | surveillance after dinoprostone is used |
| R177 (525) | follows | R175 (524–525) | reassessment after the crystalloid bolus |
| R177 (525) | follows | R176 (524–525) | reassessment after the crystalloid bolus |
| R198 (562–570) | follows | R199 (575–576) | 'despite uterotonics': after the uterotonic oxytocin |
| R198 (562–570) | follows | R200 (577) | 'despite uterotonics': after methylergonovine |
| R198 (562–570) | follows | R202 (580) | 'despite uterotonics': after carboprost |
| R198 (562–570) | follows | R204 (583–584) | 'despite uterotonics': after misoprostol |
| R212 (602) | follows | R178 (526) | admission after a massive transfusion, the protocol activated at 526 |
| R022 (67) | depends-on | R021 (67–72) | reads the moderate-risk classification of UTSURG-R021 |
| R024 (74) | depends-on | R023 (74–78) | reads the high-risk classification of UTSURG-R023 |
| R088 (305) | depends-on | R025 (80–88) | eligibility is stated as the absence of the absolute contraindications of UTSURG-R025 |
| R116 (357) | depends-on | R152 (465–472) | distinguishing rupture signs reads the maternal signs of rupture defined at 465-472 |
| R133 (401) | depends-on | R113 (348–353) | suspicion of rupture reads the patterns concerning for rupture |
| R133 (401) | depends-on | R151 (459–463) | suspicion of rupture reads the high-suspicion FHR patterns |
| R145 (434–439) | depends-on | R152 (465–472) | 'signs of uterine rupture' reads the maternal signs defined at 465-472 |
| R145 (434–439) | depends-on | R150 (456–458) | 'signs of uterine rupture' reads the primary FHR indicator defined at 456 |
| R156 (498) | depends-on | R152 (465–472) | the warning signs are the maternal signs defined at 465-472 |
| R156 (498) | depends-on | R150 (456–458) | the warning signs include the primary FHR indicator defined at 456 |
| R201 (578–579) | exception-to | R200 (577) | the stated contraindication of methylergonovine |
| R203 (581–582) | exception-to | R202 (580) | the stated contraindication of carboprost |
| R019 (63) | about | R018 (60–65) |  |
| R020 (65) | about | R018 (60–65) |  |
| R054 (211) | about | R053 (211) |  |
| R059 (226) | about | R058 (222–226) |  |
| R098 (319) | about | R097 (319) |  |
| R189 (536–538) | about | R190 (536) |  |
| R189 (536–538) | about | R191 (537) |  |
| R189 (536–538) | about | R192 (538) |  |

**Tests applied.**
- **refines / restates (34): counterexample test.** Could the later record be satisfied in the target's situation while the target's action is not performed? For all 34, no. Each edge's later situation equals, narrows or overlaps the target's in the same episode. The kinds are:
  - same EFM in labor: R107, R111, R286 → R065;
  - same discontinuation: R172 → R133;
  - same vital signs: R173 → R114;
  - same anesthesia choice: R190 → R124;
  - same target: R154 → R149;
  - same evidence statements: R150 → R112, R290 → R045.

  Rejected, with the decision in §15:
  - scheduling ≠ visit (R254 has no relation to the visit records);
  - alert ≠ action (no alerts in this source);
  - education ≠ intervention (R048 is education only, no relation to counting);
  - target ≠ threshold (R149 and R154 are targets; R001 is a capability, with no relation from either);
  - counseling ≠ performing (R022, R274, R275 have no relation to the counseled actions);
  - cross-population (X2), cross-occasion (X3), classification versus action (X4), differing lists (R151/R113).
- **restates (2).** R283 = R121: both permit epidural analgesia in TOLAC. R291 = R077: both recommend cesarean for myomectomy with cavity entry. Same action, same modality, same condition in substance.
- **alternative-to (6).** Each is an explicit "or" or "alternative" choice for one situation, in one group, pointing to the first alternative:
  - 269 "Dexamethasone alternative";
  - 516 "(or manual uterine displacement)";
  - 524 "lactated Ringer's or normal saline";
  - 711 "Contraception Options" (three edges to LARC).

  Not alternatives:
  - R190–R192 (branches with stated conditions);
  - R197/R198 (considerations with different triggers);
  - uterotonics and hemostasis techniques (no stated choice; non-structural reference);
  - R063 versus the induction methods (await versus permitted induction).
- **follows (13): producer → consumer, direction later → earlier.**
  - R041 → R038 (repeat PAS evaluation after the initial screening);
  - R127 → R126 (removal after placement);
  - R115 → R114 (more frequent vitals after an abnormal reading);
  - R133 → R130, R131 (stop oxytocin started for either use);
  - R136 → R135 (surveillance after dinoprostone use);
  - R177 → R175, R176 (reassess after the bolus);
  - R212 → R178 (ICU after massive transfusion);
  - R198 → R199, R200, R202, R204 ("despite uterotonics").

  Not recorded:
  - "despite resuscitation" (no single producer; earlier-action condition only);
  - "with repair" (the repair is recorded only as a consideration);
  - indicators → conversion (no stated rule).
- **depends-on (10).** Each consumer reads a category the producer defines:
  - R022 → R021;
  - R024 → R023;
  - R088 → R025;
  - R116 → R152;
  - R133 → R113, R151;
  - R145 → R152, R150;
  - R156 → R152, R150.

  Not recorded where the referent is open (§9): 197, 231, 317, 319, 333; and R087's dependence on R025 is described only, because R087 is absent under reading a.
- **exception-to (2).** R201 → R200 (methylergonovine, hypertension); R203 → R202 (carboprost, asthma).
- **about (8).** Each omission → the records it concerns (§7).

**16.2 Conflict analysis (seven questions, K1b.5 RE3).**

| Pair | 1 comparable | 2 conditions overlap | 3 timing overlaps | 4 same reading | 5 modalities | 6 one course satisfies both | 7 source resolves | Decision |
|---|---|---|---|---|---|---|---|---|
| R018 ↔ R023 (two prior LTCS) | yes: risk classes | yes | n/a (classification) | only under both "any" readings | definitional / definitional | no under those readings | no | reading-dependent: described in both ambiguities |
| R066 ↔ R068 (252/259 windows) | yes | only under "any low transverse scar" | yes | no in the single-scar reading | recommended / recommended | no under that reading | no | reading-dependent: described |
| R293 ↔ R063 (830 vs await labor) | yes | only under "every patient" | yes | no in the ERCS reading | instructed / recommended | no under that reading | no | reading-dependent: described |
| R071/R074/R076/R078/R083 ↔ each other and R066 | yes: delivery windows | yes: scar, rupture, myomectomy and PAS features can coexist | yes | yes | recommended | sometimes (overlapping windows), not always | no | cross-feature tension, reported (F6); the source never states the combined situation, so §7.14's "same explicitly stated situation" is not met |
| R282 ↔ R025 | yes: TOLAC | "Most women" is unstated | yes | yes | recommended (offer) / prohibited (TOLAC) | yes: offering is not performing, and "most" may exclude them | no | none (reported F6) |
| R274 / R287 ↔ R024 | yes | yes under R023's any reading | yes | reading-dependent | counseling / permitted / discouraged | yes: discouraged is not prohibited | no | none (reported) |
| R172 ↔ R199 (oxytocin) | no: discontinuing an infusion vs a uterotonic dose after delivery | yes | no: before vs after delivery | — | instructed / instructed | yes | — | none |
| R134 ↔ R135 (dinoprostone) | yes | yes | yes | yes | discouraged / instructed (prerequisite) | yes: avoid, and use only if benefit outweighs risk | — | none |
| R197 ↔ R198 | yes | yes (e.g. stable with multiple sites) | yes | yes | permitted / permitted | yes: both are considerations | — | none |
| R063 ↔ R130 (await labor vs oxytocin induction) | yes | yes | yes | yes | recommended / permitted | yes: a permission need not be used | — | none |
| R137/R284 ↔ R204/R138 (misoprostol) | no: induction vs hemorrhage | — | — | — | prohibited / instructed, permitted | yes | the source states the split (418) | none |

No `conflicts-with` is recorded, as §14.5 expected.

## 17. Historical-event, event-binding and risk audit (prompt §8.1–8.9)

| Topic | How the records treat it | Records | Checked by |
|---|---|---|---|
| 8.1 Historical events | "prior …" conditions are `before-current-episode`, with the event in the condition text; documentation records the history and asserts no finding | R002–R009, R018, R023, R025, R071–R082 | scope fields; VERBS |
| 8.2 Multiple events | counts stay inside one condition ("Two prior low transverse cesareans", "Two or more prior cesareans", "≥2 prior cesareans", "Multiple prior cesareans"); no count is split from its event | R018 c2, R023 c1, R049 c2, R058 c2 | BINDING rows |
| 8.3 Event binding | an attribute stays with its event ("with ≥3 fibroids removed", "<6 months after myomectomy", "with fundal/intramural location"). Where a connective splits them, the text binds the attribute to "that prior myomectomy" / "that myomectomy" (R018 c7/c8, R081/R082 c2). "despite X" conjoins finding and treatment within one item (R198) | R018, R023, R081, R082, R145, R198 | BINDING (12 rows); H1–H4 truth cases |
| 8.4 Documentation vs missing information | unknown scar type is an indication on the unknown state (never "not classical"). Complete documentation is a prerequisite (65). Incomplete documentation gives an omission (R020), never a negative finding. "Documenting cavity entry" is not cavity entry | R003, R004, R018, R020 | NEVER_NEGATED, ROLES, T2–T5 |
| 8.5 Eligibility | "Candidates" (60), "may be candidates" (822), "eligibility" (305, 333) and the calculator limit (113) are classifications or checks, never instructions; R027 keeps "do not determine" | R018, R027, R088, R104, R287 | QUAL, VERBS, IDENTITY |
| 8.6 Competing options | alternatives only for an explicit "or"/"alternative"; branches and considerations are not alternatives (§16.1) | R073, R171, R176, R262–R264 | ALT inventory; faults B3, B11 |
| 8.7 Counseling, consent, preference | counseling (R022, R253, R258, R271–R277), discussion (R028–R030), offering (R282), notification and scheduling (R254) are their own actions. Preference words are indications (R145 c7, R197 c9, R264 c2). Consent appears only as a checked completion (R089) and a prerequisite in R087 (b) | — | VERBS; ROLES |
| 8.8 Institutional capability | facility requirements and checks carry `facility-capability`; protocol delegation carries `institutional-policy`; neither is a patient condition | R001, R031, R055, R084, R091–R093, R110, R292; R126, R157, R242 | `other` labels |
| 8.9 Temporal anchors and changes in circumstances | delivery windows in `actionTiming` and statements (ASSERTED). Bounds without an occasion (<37, <39, 12–24 h) carry `temporal-anchor` ambiguities. Intervals keep their source anchors (697 explicit; 76 names the myomectomy; 68 names none). Changes in circumstances are their own labels: conversion (441), failed TOLAC indicators (434), rupture (450), "if abnormal" (356) | R072, R073, R080, R102, R127, R256, R257 | TIMING, ASSERTED, NUMERIC |

**Methodology observation (not a blocker).** Event identity is carried only in condition text: "that prior myomectomy" binds attributes by wording, and the protocol has no field linking two conditions to the same event. No requirement in this source binds attributes of two different events (e.g. "the incision of the most recent cesarean"), so nothing was lost here. A source that does will need such a device (§24 M1).

## 18. r3 existence and necessity audit

| Construct | Lines | Readings | Records |
|---|---|---|---|
| Facility capabilities: discussion element or facility requirement | 137–142 | (a) UNCOND / ABSENT; (b) ABSENT / UNCOND | R030, R031, one group, no relations, same readings in the same order |
| TOLAC proceeding checklist: checks or conditions for proceeding | 304–314 | (a) ABSENT; (b) six conjoined prerequisites | R087 (ungrouped, no relations) |
| Scheduled cesarean checklist | 316–322 | (a) ABSENT; (b) six conjoined prerequisites | R094 (as R087) |

Necessity:
- **Prerequisites.**
  - R018 c8 (65 "complete documentation": positive in A, negated in B);
  - R123 (374 "Reserved for": emergency);
  - R135 (408 "only if": benefit outweighs risk);
  - R138 (418 "only": PPH management);
  - R279 (803 "only": PPH);
  - R087/R094 items under (b).

  A satisfied prerequisite never directs the action: T20–T22 and T25 classify met/unmet, and no record's modality comes from a necessity word (E-CUE).
- **"if no" / "no existing".** R262 c2 and R192 c2 are negated `exclusion` / `earlier-action`.
- **Not existence constructs.** No other open construct decides whether words attach an action. The 4.1 scenario labels and the 6.2 steps attach actions in every reading. R251 (686) is a qualifier scope over conditions, not existence (X1).

## 19. Boundary, timing and asserted-timing inventory

| Line | Text kept | Where | Rows (hand-written) | Result |
|---|---|---|---|---|
| 68 | <18 months | R021 c1 | 17 yes / 18 no / 19 no | pass |
| 69 | >40 weeks | R021 c2 | 40 no / 40 1/7 yes | pass |
| 70 | >4000g | R021 c3 | 4000 no / 4001 yes | pass |
| 76 | <6 months after myomectomy | R023 c2 | 5 yes / 6 no | pass |
| 77 | ≥3 fibroids | R023 c3 | 2 no / 3 yes | pass |
| 234, 322 | <39 weeks | R061 c2, R102 c2 | 38 6/7 yes / 39 no | pass |
| 268, 284 | <37 weeks | R072/R073 c2, R080 c2 | 36 6/7 yes / 37 no | pass |
| 319 | <72 hours | R099 actionTiming and statement | 71 yes / 72 no | pass |
| 435 | 4+ hours | R145 c2 | 3.9 no / 4 yes | pass |
| 436 | 3+ (nulliparous) / 2+ (multiparous) | R145 c3, c4 | 2, 2.5 no / 3 yes; 1.9 no / 2, 2.5 yes | pass |
| 445 | <30 minutes | R149 | 29 yes / 30 no | pass |
| 494 | ≤30 minutes | R154 | 29 yes / 30 yes / 31 no | pass |
| 697, 701, 706 | ≥18-24 months, <6 months, 6-18 months | R256 timing, R257 timing, R258–R260 c2 | text only (X10) | pass |
| 588 | within 3 hours of delivery | R205 actionTiming | anchor explicit | pass |

**Asserted timing (O1 lesson).** For each delivery-timing statement, the verifier extracts every window token, independently of the guard, the condition text and the quoted source. Exactly one window must be present, and it must equal the window that the hand-written row places on the pinned source line. The `actionTiming` window must be the same. Rows:
- R064 41+ weeks;
- R066 39 0/7 - 39 6/7;
- R068 38 0/7 - 38 6/7;
- R069 37-38;
- R071, R074, R078 36 0/7 - 37 0/7;
- R076 37 0/7 - 38 6/7;
- R081 38 6/7;
- R083 34 0/7 - 35 6/7;
- R285 39 weeks;
- R289 36-37 weeks;
- R293 38 weeks.

All 13 pass. Faults D10–D14 change one field at a time: the statement only, the timing only, a removed window, a second window. The weakening controls 7–8 show the check is what catches them.

## 20. Action identity audit

| Pair | Same action? | Evidence |
|---|---|---|
| R126 transcervical Foley balloon (384) / R187 Foley catheter (532) | no: cervical ripening vs urinary catheter (532 states urine output and bladder decompression) | VERBS rows; fault C1, C8 |
| R254 follow-up appointment scheduling / R265–R272 postpartum visit | no: scheduling ≠ visit | VERBS; fault C2 |
| R253 contraception counseling / R269 review / R270 provision | three actions | VERBS; fault C9 |
| R275 counseling about early ultrasound / an ultrasound | counseling ≠ performing | VERBS |
| R282 offer TOLAC / TOLAC | offering ≠ performing | VERBS; fault C10 |
| R089 consent completed and documented / consent | a check of a completion, not the consent | note |
| R106 type and screen verification / R051, R052 type and screen | verification ≠ test | note |
| R093 capability check / R001 capability requirement | check ≠ requirement | note |
| R149, R154 targets / R001 capability | target ≠ threshold | no relation |
| R048 movement-counting education / counting | education ≠ intervention | statement |
| R022 enhanced counseling / management change | counseling only; the source states no management change for moderate risk | note |

## 21. Semantic matrix (Pass D results)

The §26 verifier on the submitted records (positive control) reports `checker pass []; semantic problems 0`, with:
- 169 anchors, all located exactly once by lines, excerpt prefix and modality;
- 56 truth and classification cases:
  - §14.3 T1–T32 as rows T1–T32 (some split a/b/c);
  - T33 through T4/T5 and the ROLES rows;
  - H1–H4: the "despite" binding;
- 34 numeric rows; 19 timing rows; 13 asserted-timing rows;
- the relation inventories: 32 refines, 2 restates, 6 alternatives, 13 follows, 10 depends-on, 2 exception-to, 8 about, 0 conflicts;
- 10 decided non-refinements;
- 20 action rows; 18 qualifier rows; 12 binding rows;
- role, never-negated and provenance rows;
- group shared conditions, counts and derived patterns.

| §14.3 case | Record | Expected | Actual |
|---|---|---|---|
| T1 single LTCS | R018 | any-A, any-B | [T, T, F, F] |
| T2 unknown, no suspicion | R018 | any readings | [T, T, F, F] |
| T3 unknown with suspicion | R018 | none | [F, F, F, F] |
| T4 myomectomy, no entry, documented | R018 | any-A only | [T, F, F, F] |
| T5 … documentation incomplete | R018 | any-B only | [F, T, F, F] |
| T6 cavity entry | R018 | none | [F, F, F, F] |
| T7 two LTCS | R018 / R023 | low any; high any | [T, T, F, F] / [T, F] |
| T8 placenta previa | R025 | (any, any) only | [T, F, F, F] |
| T9 T-incision | R025 | any main | [T, T, F, F] |
| T10–T12 | R145 | F / T / T under any | [F, F] / [T, F] / [T, F] |
| T13, T14 | R197 | any yes, all no | [T, F], [T, F]; all-favourable [T, T] |
| T15–T18 | R190–R192 | branch table | as expected (T18: none applies, omission R189) |
| T19 | R179 | T / F | [T] / [F] |
| T20–T22 | R135, R138, R123 | met / unmet | met / unmet |
| T23 | R262 | F / T | [F] / [T] |
| T24 | R251 | governs: F; other: T | [F, T] (X1: c1, not unconditional) |
| T25 | R087 | (a) absent; (b) met / unmet | [absent, met] / [absent, unmet] |
| T26 | R030 / R031 | UNCOND/absent; absent/UNCOND | [T, None] / [None, T] |
| T27 | R066 | any-scar T, single F | [T, F] |
| T28 | R293 | every T, ERCS F | [T, F] |
| T29 | R268 / R267 | T/F; depression both | [T] / [F]; [T] |
| T30 | R212 | T / F | [T] / [F] |
| T31 | R127 | T / T / F | [T] / [T] / [F] |
| T32 | R038 | or T, and F | [T, F] |
| H1–H4 | R198 | hemorrhage without uterotonics: not; with: any; instability without resuscitation: not; no judgment: not | [F, F] / [T, F] / [F, F] / [F, F] |

## 22. Deliberate faults and verifier integrity controls

**Faults (63, groups A–E; at least 40 required).** Each fault mutates a deep copy. It is detected only if the intended category reports the stated evidence. The positive control passes before and after the run. The mutation must change the records (or the reported claim), and a setup error counts as a miss. 40 of the 63 faults pass the locked checker and are caught only by the semantic checks.

| Fault | Group | Mutation | Intended | Checker | Detected |
|---|---|---|---|---|---|
| A1 | A | low: 65 qualifier scope collapsed to reading A (B dropped) | TRUTH | pass  | yes |
| A2 | A | low: reading B keeps documentation positive (B = A) | TRUTH | fail ['E-AMBIG'] | yes |
| A3 | A | low: 'unknown scar type' recorded as 'not classical' (negated) | POLARITY | fail ['E-POLARITY'] | yes |
| A4 | A | low: suspicion exception dropped from the any-A reading | TRUTH | pass  | yes |
| A5 | A | us163: '/' fixed to 'or' (connective ambiguity removed) | TRUTH | fail ['E-PATTERN'] | yes |
| A6 | A | fail: 'or' at 436 recorded as 'and' | TRUTH | pass  | yes |
| A7 | A | fail: patient request dropped (only 'maternal exhaustion' kept) | TRUTH | fail ['E-LOGIC'] | yes |
| A8 | A | abs: sub-list crossing collapsed (sub-list always 'any') | TRUTH | pass  | yes |
| A9 | A | rep: 'no cervical or vaginal extension' recorded positive | TRUTH | fail ['E-POLARITY'] | yes |
| A10 | A | cs538: 'no existing epidural' recorded positive | TRUTH | pass  | yes |
| A11 | A | cs537: 'adequate level achievable quickly' dropped | TRUTH | fail ['E-LOGIC'] | yes |
| A12 | A | chc: '(if no contraindications)' recorded positive | TRUTH | fail ['E-POLARITY'] | yes |
| A13 | A | t252: 'Low Transverse Scar' reference fixed to the single-scar reading | TRUTH | fail ['E-PATTERN'] | yes |
| A14 | A | ev830: scope fixed to 'every patient' | TRUTH | fail ['E-LOGIC'] | yes |
| A15 | A | po602: 'or' recorded as 'and' | TRUTH | fail ['E-PATTERN'] | yes |
| A16 | A | foleyrm: 'or when spontaneously expelled' dropped | TRUTH | fail ['E-LOGIC'] | yes |
| A17 | A | v723a: 'if rupture' extended to depression screening | TRUTH | fail ['E-PATTERN'] | yes |
| A18 | A | di686: qualifier scope collapsed to 'governs the whole instruction' | TRUTH | fail ['E-PATTERN'] | yes |
| B1 | B | ns loses alternative-to lr | ALT | fail ['E-FIELD', 'E-PATTERN'] | yes |
| B2 | B | barr alternative-to chc (not the first alternative) | ALT | pass  | yes |
| B3 | B | cs537 alternative-to cs536 (branches recorded as alternatives) | ALT | pass  | yes |
| B4 | B | hyst loses follows ut583 (despite uterotonics) | FOLLOWS | pass  | yes |
| B5 | B | direction reversed: foley follows foleyrm | FOLLOWS | fail ['E-FIELD'] | yes |
| B6 | B | oxy401 loses depends-on fhr459 | DEP | pass  | yes |
| B7 | B | incsurv depends-on high (open 'high-risk features' referent) | DEP | pass  | yes |
| B8 | B | ci581 exception-to ut577 (wrong agent) | EXCEPT | pass  | yes |
| B9 | B | om_anes loses about cs538 | ABOUT | pass  | yes |
| B10 | B | conflicts-with t259 added on t252 (reading-dependent incompatibility) | CONFLICT | pass  | yes |
| B11 | B | rep alternative-to hyst (both considerations, different triggers) | ALT | pass  | yes |
| C1 | C | ufoley (urinary) refines foley (cervical balloon) | REFINES | pass  | yes |
| C2 | C | di689 (scheduling) refines v725 (visit counseling) | REFINES | pass  | yes |
| C3 | C | ft652 refines vb645 (cross-population, decision §15) | REFINES | pass  | yes |
| C4 | C | lab_cbc refines lab52 (cross-occasion, decision §15) | REFINES | pass  | yes |
| C5 | C | ev822 (permission) refines low (classification) | IDENTITY | pass  | yes |
| C6 | C | remove the valid refinement d494 -> cv445 | REFINES | fail ['E-FIELD'] | yes |
| C7 | C | ev816 restates t246 instead of epi366 | REFINES | pass  | yes |
| C8 | C | ufoley statement names the cervical balloon | ACTION | pass  | yes |
| C9 | C | di688 counseling replaced by provision | ACTION | pass  | yes |
| C10 | C | ev815 'offered' replaced by performing TOLAC | ACTION | pass  | yes |
| D1 | D | fac absent reading replaced by a present reading | EXIST | fail ['E-AMBIG', 'E-PATTERN'] | yes |
| D2 | D | proc304 absent reading removed (checklist made to direct TOLAC) | EXIST | fail ['E-AMBIG'] | yes |
| D3 | D | dino408 'only if' prerequisite recorded as indication | POLARITY | fail ['E-PATTERN'] | yes |
| D4 | D | ga374 'Reserved for' emergency recorded as indication | POLARITY | fail ['E-PATTERN'] | yes |
| D5 | D | mod '<18 months' becomes '≤18 months' | NUMERIC | pass  | yes |
| D6 | D | high '≥3 fibroids' becomes '>3 fibroids' | NUMERIC | pass  | yes |
| D7 | D | fail '2+ hours (multiparous)' becomes '3+ hours (multiparous)' | NUMERIC | pass  | yes |
| D8 | D | d494 '≤30' becomes '<30' (statement and timing) | NUMERIC | pass  | yes |
| D9 | D | t268 '<37 weeks' becomes '<36 weeks' | NUMERIC | fail ['E-AMBIG'] | yes |
| D10 | D | t252 asserted window 39 -> 38 weeks (statement only) | ASSERTED | pass  | yes |
| D11 | D | t293 asserted window removed from the statement | ASSERTED | pass  | yes |
| D12 | D | t266 contradictory second window added | ASSERTED | pass  | yes |
| D13 | D | t277 actionTiming 37 -> 38 weeks, statement kept | ASSERTED | pass  | yes |
| D14 | D | ev830 asserted 38 -> 39 weeks (statement and timing) | ASSERTED | pass  | yes |
| D15 | D | txa anchor changed to 'within 3 hours of onset' | TEMPORAL | pass  | yes |
| E1 | E | t262 statement drops '(individualized)' | QUALIFIER | pass  | yes |
| E2 | E | dino406 statement drops 'if possible' | QUALIFIER | pass  | yes |
| E3 | E | high: '≥3 fibroids' split from its myomectomy (attribute unbound) | BINDING | pass  | yes |
| E4 | E | low: cavity entry no longer bound to 'that prior myomectomy' | BINDING | pass  | yes |
| E5 | E | ev815 'most women' recorded explicit (unstated criterion hidden) | PROVENANCE | fail ['E-PATTERN'] | yes |
| E6 | E | us175 loses the stage-3 shared condition | GROUP | fail ['E-GROUP'] | yes |
| E7 | E | report conditional-follow-up = 13 records (the follows edge count) | COUNT | pass  | yes |
| E8 | E | t269 'Dexamethasone alternative' recorded as required | ANCHOR | pass  | yes |
| E9 | E | omission om_cmyo removed (undefined criterion silently dropped) | ANCHOR | pass  | yes |

**Negative controls (3):** A5 (truth), D5 (numeric), D1 (existence): all caught.

**Verifier failure controls (1–10)**, verbatim:

```
negative control truth: A5 slash: semantic ['COUNT', 'TRUTH'] -> caught
negative control numeric: D5: semantic ['NUMERIC'] -> caught
negative control existence: D1: semantic ['EXIST', 'TRUTH'] -> caught
verifier control 1 missing expected record (ut577 deleted): fails as intended (ut577: 0 records at 577-577 with excerpt '□ Methylergonovine' (instructed))
verifier control 2 incorrect relationship target (lud alternative-to s517): fails as intended (unexpected alternative-to lud -> s517)
verifier control 3a checker missing (exit 2, no RESULT line): fails as intended (disagree)
verifier control 3b checker says pass but exits 1: fails as intended (disagree)
verifier control 3c checker exits 0 without a RESULT line: fails as intended (disagree)
verifier control 4a invalid oracle input (unmapped condition text): fails as intended (T15c cs538: UTSURG-R192: no concept for condition 'xyz')
verifier control 4b invalid oracle input (malformed logic): fails as intended (T15b cs537: expected an operand, found 'and' in 'c1 and and c3')
verifier control 5 removed required expectation (d495 -> d494 dropped from the spec): fails as intended (unexpected refines d495 -> d494)
verifier control 6 deliberately incorrect expected result (T4: reading B claimed to apply): fails as intended (T4 low: [True, False, False, False], expected [True, True, False, False])
verifier control 7 asserted-timing check removed (call deleted): D10 escapes: fails as intended (exit 1; fault D10 detected: NO)
verifier control 8 asserted-timing check weakened to 'expected window appears somewhere in the statement': D12 escapes: fails as intended (exit 1; fault D12 detected: NO)
verifier control 9 event-binding check removed (call deleted): E3 escapes: fails as intended (exit 1; fault E3 detected: NO)
verifier control 10 decided non-refinement list emptied and the cross-population edge accepted: C3 escapes: fails as intended (exit 1; fault C3 detected: NO; ('REFINES', 'missing refines ft652 -> vb645'))
```

Controls 7–10 edit a temporary copy of the verifier's own source. Each must then exit 1 with its targeted fault escaping ("| NO") and with the stated output. Each search string occurs exactly once in the source and nowhere in the WEAKEN table itself (K1b.5 lesson). Control 10 also shows that putting the cross-population edge back into the expectations makes the submitted records fail (`missing refines ft652 -> vb645`).

**`-O` parity.** `python3 -I -O … --faults` gives output byte-identical to `python3 -I … --faults`. No check uses `assert`.

## 23. Lessons applied (L1–L11)

| Lesson | Where it applied in this source | Evidence |
|---|---|---|
| L1 preserve ambiguity | 24 structural (enumerations, 65 scope, 163 slash, 252/256 and 830 references, 686 scope, existence constructs); 107 non-structural | §4; T1–T32 |
| L2 reading-dependent patterns separate | 31 reading-dependent pattern entries on 24 records; none counted as definitive | §3 |
| L3 statement neutrality | all ambiguous records reread; open constructs stated as open | §8.2 |
| L4 carry applicability into splits | stage conditions on every 3.x, 5.x, 6.2–6.4 and 7.x record; label conditions on group members; 395, 516, 524, 531, 653, 661, 668, 723, 724 splits | §6; GROUP check; fault E6 |
| L5 guard polarity | negated exclusions and earlier-actions; positive exclusions only in prohibited, discouraged or not-required records | §8.3; faults A3, A9–A12, D3, D4 |
| L6 modality evidence not a condition | 54 `modalitySource` citations; E-CUECOND passes; necessity words never cues | §8.1 Q10 |
| L7 history and background excluded | 6–14 overview, 474–487 table, statistics inside analyzed segments | §2, §14.6 |
| L8 explicit vs interpretation | 9 interpretation records, 5 interpretation conditions, each with its basis | §8.1 Q2 |
| L9 omissions cite context, add nothing | 6 omissions + 1 unstated-clinical condition | §7 |
| L10 no inferred clinical meaning | no producer for "PAS suspected", "high-risk features", "TOLAC eligibility", "appropriate gestational age", "high risk" at 319; no anchors supplied | §16.1, §15 X5 |
| L11 source vs capability | counts and binding kept as the source words them; no language-capability judgment (K1c) | §17 |

K1b.5 lessons also applied:
- Records are located by line and excerpt, never by the words checked.
- Absolute hand-written truth values are kept, not expected-versus-actual symmetry.
- Weakening controls run on temporary copies of the verifier.
- Every factual claim in this artifact cites a line.

## 24. Methodology observations and decisions requested

- **M1 — event identity (observation, not a blocker).** Conditions bind an attribute to its event only by wording ("that prior myomectomy"). Nothing in this source binds two different events (§17). A later source with attributes of two events of the same kind (e.g. "the most recent cesarean was classical and the earlier one low transverse") would need an event reference in the condition schema.
- **M2 — new `other` label `facility-capability`.** Nine records, described in each record. Requested decision: accept it as a §7.16 label, or name an existing label for facility requirements.
- **M3 — cue words not in the §4 table.** The ten words in §14.1 item 13, plus the seven in §15 X8, were used as closest synonyms. Requested decision: add the frequent ones ("Indicators", "Criteria", "Options", "OPTIMAL", "Contraindication" singular) to the table at the next revision.
- **M4 — repeated non-structural ambiguity.** 73 stage-6 records carry the same suspected/confirmed reference ambiguity. A heading-level ambiguity device would record it once. Observation only.
- **Decisions requested of the reviewer:** X1 (686 reading c1, not unconditional) and X2–X4 (expected refines not recorded). These apply accepted rules, but they differ from §14 as written.

## 25. Hardest judgments (to challenge)

1. **J1 — R018 as one structural ambiguity with four crossed readings (X7).** The alternative is two records, or two ambiguities, which the protocol does not allow on one construct.
2. **J2 — Checklist "proceed" records (R087, R094).** Reading (b) conjoins every item as a prerequisite. A reviewer may hold that a checklist is only ever a list of checks (no record), or that "proceeding" is an action the source never names.
3. **J3 — R030/R031.** The facility-capabilities items as both a discussion element and a facility requirement, one existing per reading.
4. **J4 — Stage-6 condition on 6.2–6.4 but not on 6.1.** In 6.1, rupture is the definitions' subject. The suspected/confirmed question is non-structural because both readings keep the heading's words.
5. **J5 — R198 "despite X" as finding plus `earlier-action`, conjoined within the item.** "despite resuscitation" has no follows edge, because no single producer exists.
6. **J6 — R191 "existing epidural" as an interpreted earlier-action.** The top-up presupposes it.
7. **J7 — No refines across delivery-outcome labels or occasions (X2, X3).** This is a stricter reading than §14.2 E22/E27.
8. **J8 — The 830 summary (R293).** No relation to R068, because the relation is reading-dependent.
9. **J9 — R251.** The stage-7 condition makes the second reading `c1` (X1).
10. **J10 — Interpregnancy intervals.** 697/701 put the interval in `actionTiming` (the timing of the next conception). 706–708 make it a condition (counseling when the interval is 6–18 months).
11. **J11 — RxNorm labels 800/803/804 as records.** Their table context is terminology; their cue words are requirements. 803 is split into a restriction (instructed, PPH a prerequisite) and a prohibition.
12. **J12 — "Relative Contraindications" (R024) as discouraged, with TOLAC supplied by position.**

## 26. Reproduction (self-contained verification code)

From the repository root of a clean checkout at the submission commit:

```bash
K=docs/superpowers/records/pathway-language/composition
T=$(mktemp -d)
python3 -I -c 'import re,sys; s=open(sys.argv[1],encoding="utf-8").read(); sys.stdout.write(re.search(r"```python k1b6-verify\n(.*?)```", s, re.S).group(1))' "$K/artifacts/K1b/K1b.6.md" > "$T/k1b6_verify.py"
python3 -I "$T/k1b6_verify.py" "$K" --faults      # exit 0, RESULT: pass
python3 -I -O "$T/k1b6_verify.py" "$K" --faults   # identical output
```

The block needs only the repository: the records, the locked checker, the K1a logic oracle and the pinned source, whose SHA it verifies.

```python k1b6-verify
# K1b.6 verification (pregnancy with prior uterine surgery, UTSURG). Self-contained: needs only the repository.
# usage: python3 -I k1b6_verify.py K [--faults] [--records PATH] [--fault-ids ID,...]
#   K = docs/superpowers/records/pathway-language/composition (relative to the repository root, run from the root)
# Exit 0 only if: the locked checker passes (exit status agreeing with its RESULT line); every semantic check holds;
# every negative control and verifier failure control fails for its intended reason; with --faults, every fault is
# detected in its intended category with its evidence, its mutation took effect, and the positive control passes
# before and after. --fault-ids runs only the positive control and the named faults (used by the weakening controls).
# Records are located by first/last cited line, excerpt prefix, modality (and modalitySource line where two records
# share a citation), never by statement words. No check uses `assert`, so `python3 -O` gives the same result.
import copy, importlib.util, json, os, re, subprocess, sys, tempfile

K = sys.argv[1]
NAME = "pregnancy-prior-uterine-surgery-care-pathway.json"
REL_RECORDS = os.path.join(K, "artifacts", "K1", "records", NAME)
RECORDS = sys.argv[sys.argv.index("--records") + 1] if "--records" in sys.argv else REL_RECORDS
CHECKER = os.path.join(K, "artifacts", "K1", "check-records.py")
SOURCE = os.path.join(K, "..", "corpus", "pregnancy-prior-uterine-surgery-care-pathway.txt")
SOURCE_SHA = "bccd0c26c9a871fb7f00ee6e64bae586bf393f89b8c74d9b58d8065ee3f52b40"
PFX = "UTSURG-"
try:
    _spec = importlib.util.spec_from_file_location("logic_oracle", os.path.join(K, "artifacts", "K1a", "logic_oracle.py"))
    oracle = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(oracle)
except Exception as e:  # the accepted oracle is required; never continue without it
    print(f"cannot load the accepted oracle: {e}"); sys.exit(2)


class CheckerDisagreement(Exception):
    pass


# ---- Anchors, hand-written from the source: name -> (first line, last line, excerpt prefix, modality[, modalitySource line]).
A = {
 "cap15": (15, 15, "Emergency Readiness", "required"),
 "doc25": (25, 25, "□ Incision type", "required"),
 "doc26": (26, 31, "□ Prior myomectomy details", "required"),
 "lab52": (52, 52, "- CBC with", "instructed"),
 "low": (60, 65, "LOW RISK", "definitional"),
 "om_unk": (63, 63, "Unknown scar type without", "unspecified"),
 "om_doc": (65, 65, "Prior myomectomy without", "unspecified"),
 "mod": (67, 72, "MODERATE RISK", "definitional"),
 "modc": (67, 67, "MODERATE RISK (Requires", "required"),
 "high": (74, 78, "HIGH RISK", "definitional"),
 "highrc": (74, 74, "HIGH RISK (Relative", "discouraged"),
 "abs": (80, 88, "ABSOLUTE", "prohibited"),
 "calc": (96, 105, "Calculate probability", "instructed"),
 "calcnot": (113, 114, "CRITICAL", "definitional"),
 "disc_fac": (137, 142, "Facility Capabilities", "required", 118),
 "fac": (137, 142, "Facility Capabilities", "required", 116),
 "us163": (163, 169, "□ Initial PAS screening", "instructed"),
 "us175": (175, 175, "□ Repeat PAS", "instructed"),
 "us180": (180, 180, "□ MRI consideration", "permitted"),
 "usnote": (183, 185, "Note:", "definitional"),
 "fs191": (191, 191, "□ Non-stress", "instructed"),
 "incsurv": (195, 200, "Increased Surveillance", "definitional"),
 "lab206": (206, 206, "□ CBC", "instructed"),
 "lab207": (207, 207, "□ Blood type and antibody", "instructed"),
 "lab210": (210, 210, "□ Type and screen update", "instructed"),
 "lab211": (211, 211, "□ Consideration for crossmatch", "permitted"),
 "om_hpas": (211, 211, "high PAS risk", "unspecified"),
 "lab215": (215, 215, "□ Coagulation panel", "instructed"),
 "con222": (222, 226, "□ Maternal-Fetal", "required"),
 "om_cmyo": (226, 226, "Complex myomectomy history", "unspecified"),
 "con228": (228, 231, "□ Anesthesia preoperative", "required"),
 "con233": (233, 235, "□ Neonatology consultation", "required"),
 "t245": (245, 245, "No specific timing", "not-required"),
 "t246": (246, 246, "Await spontaneous", "recommended"),
 "t247": (247, 247, "May continue to 41+", "permitted"),
 "t248": (248, 248, "Continuous monitoring required", "required"),
 "t252": (252, 255, "• Delivery at 39 0/7", "recommended"),
 "t256": (256, 256, "Fetal lung maturity testing", "not-required"),
 "t259": (259, 259, "Delivery at 38 0/7", "recommended"),
 "t262": (262, 262, "Delivery at 37-38", "recommended"),
 "t263": (263, 263, "Consider PAS risk", "permitted"),
 "t266": (266, 267, "• Delivery at 36 0/7", "recommended"),
 "t268": (268, 268, "Betamethasone", "recommended"),
 "t269": (269, 269, "3264 (Dexamethasone", "recommended"),
 "t272": (272, 273, "• Delivery at 36 0/7", "recommended"),
 "t277": (277, 277, "Delivery at 37 0/7", "recommended"),
 "t278": (278, 278, "Cesarean delivery recommended (ACOG)", "recommended"),
 "t282": (282, 282, "Delivery at 36 0/7", "recommended"),
 "t284": (284, 284, "Fetal lung maturity if", "recommended"),
 "t287": (287, 287, "May continue to 38 6/7", "permitted"),
 "t288": (288, 290, "• Trial of Labor After Myomectomy", "permitted"),
 "t293": (293, 293, "Delivery at 34 0/7", "recommended"),
 "t294": (294, 294, "Level III/IV", "required"),
 "t296": (296, 296, "Cell saver", "discouraged"),
 "proc304": (304, 314, "TOLAC Proceeding Checklist", "instructed"),
 "ck305": (305, 305, "Patient meets eligibility", "instructed"),
 "ck314": (314, 314, "□ Emergency cesarean capability", "instructed"),
 "proc316": (316, 322, "Scheduled Cesarean Proceeding Checklist", "instructed"),
 "sc319a": (319, 319, "Blood type and screen current", "instructed"),
 "om_cur": (319, 319, "Blood type and screen current (<72", "unspecified"),
 "sc319b": (319, 319, "(<72 hours", "instructed"),
 "sc320": (320, 320, "Crossmatch if PAS", "instructed"),
 "sc322": (322, 322, "Neonatology notified", "instructed"),
 "adm333": (333, 333, "□ Confirm TOLAC", "instructed"),
 "adm334": (334, 334, "□ Establish IV", "instructed"),
 "adm336": (336, 336, "□ Continuous electronic", "required"),
 "efm346": (346, 346, "• Required throughout", "required"),
 "efm347": (347, 347, "• FHR changes", "definitional"),
 "efm348": (348, 353, "• Patterns concerning", "definitional"),
 "mm356a": (356, 356, "□ Vital signs every", "required"),
 "mm356b": (356, 356, "(more frequently", "required"),
 "mm357": (357, 357, "□ Pain assessment", "required"),
 "epi365": (365, 365, "Epidural Analgesia", "recommended"),
 "epi366": (366, 370, "• May be used in TOLAC", "permitted"),
 "epi371": (371, 371, "Standard epidural", "instructed"),
 "ga374": (374, 374, "Reserved for", "recommended"),
 "ga375": (375, 375, "Preferred if", "recommended"),
 "ga376": (376, 376, "5-15 minute", "descriptive"),
 "foley": (384, 386, "• Transcervical Foley", "recommended"),
 "foleyrm": (387, 387, "• Remove after", "instructed"),
 "amn390": (390, 391, "• Acceptable with favorable", "permitted"),
 "oxy_i": (395, 395, "• Acceptable for induction", "permitted"),
 "oxy_a": (395, 398, "• Acceptable for induction", "permitted"),
 "oxy399": (399, 400, "• Use LOWEST", "instructed"),
 "oxy401": (401, 401, "• Discontinue immediately", "instructed"),
 "dino406": (406, 407, "Dinoprostone (Cervidil", "discouraged"),
 "dino408": (408, 408, "Use only if", "instructed"),
 "dino409": (409, 409, "Enhanced surveillance if used", "instructed"),
 "miso415": (415, 417, "• CONTRAINDICATED for induction at term", "prohibited"),
 "miso418": (418, 418, "May be used for postpartum", "permitted"),
 "ls432": (432, 432, "□ Avoid prolonged", "discouraged"),
 "fail": (434, 439, "Failed TOLAC Indicators", "definitional"),
 "cv445": (445, 445, "□ Target decision", "instructed"),
 "fhr456": (456, 458, "PRIMARY INDICATOR", "definitional"),
 "fhr459": (459, 463, "• High suspicion", "definitional"),
 "sign465": (465, 472, "MATERNAL SIGNS", "definitional"),
 "sign470": (470, 470, "Loss of fetal station", "definitional"),
 "d494": (494, 494, "TARGET", "instructed"),
 "d495": (495, 495, "OPTIMAL", "recommended"),
 "s498": (498, 498, "□ Recognize", "instructed"),
 "c513": (513, 513, "C - Establish", "instructed"),
 "tilt": (516, 516, "Left lateral tilt", "instructed"),
 "lud": (516, 516, "(or manual", "instructed"),
 "s517": (517, 517, "□ DISCONTINUE", "instructed"),
 "s518": (518, 518, "□ Vital signs q5min", "instructed"),
 "s519": (519, 520, "□ Consider terbutaline", "permitted"),
 "lr": (524, 525, "Warmed lactated", "instructed"),
 "ns": (524, 525, "normal saline", "instructed"),
 "reas": (525, 525, "(then reassess)", "instructed"),
 "mtp": (526, 526, "□ Activate MASSIVE", "instructed"),
 "oneg": (527, 527, "- O-negative", "instructed"),
 "xm528": (528, 528, "- Crossmatch 4-6", "instructed"),
 "lab_cbc": (531, 531, "Labs: CBC", "instructed"),
 "lab_coag": (531, 531, "coagulation panel", "instructed"),
 "ufoley": (532, 532, "□ Foley catheter", "instructed"),
 "om_anes": (536, 538, "- General anesthesia preferred", "unspecified"),
 "cs536": (536, 536, "General anesthesia preferred if unstable", "recommended"),
 "cs537": (537, 537, "Epidural top-up", "instructed"),
 "cs538": (538, 538, "Spinal if", "instructed"),
 "rep": (552, 560, "Consider PRIMARY REPAIR", "permitted"),
 "hyst": (562, 570, "Consider HYSTERECTOMY", "permitted"),
 "ut575": (575, 576, "□ Oxytocin 10-40", "instructed"),
 "ut577": (577, 577, "□ Methylergonovine", "instructed"),
 "ci578": (578, 579, "Contraindication: Hypertension", "prohibited"),
 "ut580": (580, 580, "□ Carboprost", "instructed"),
 "ci581": (581, 582, "Contraindication: Asthma", "prohibited"),
 "ut583": (583, 584, "□ Misoprostol 800", "instructed"),
 "txa": (587, 588, "□ 1g IV", "instructed"),
 "txa2": (587, 587, "may repeat once", "permitted"),
 "po602": (602, 602, "□ ICU admission", "instructed"),
 "vb645": (645, 645, "□ Monitor for bleeding", "instructed"),
 "vb646": (646, 646, "□ Endometritis surveillance", "instructed"),
 "ft652": (652, 652, "□ Enhanced PPH", "instructed"),
 "ft653b": (653, 653, "surveillance (7.7% rate)", "instructed"),
 "di686": (686, 686, "□ Activity restrictions", "instructed"),
 "di688": (688, 688, "□ Contraception counseling", "instructed"),
 "di689": (689, 689, "□ Follow-up appointment", "instructed"),
 "ipi697": (697, 699, "OPTIMAL", "recommended"),
 "ipi701": (701, 701, "AVOID", "discouraged"),
 "ipi706": (706, 706, "COUNSEL", "instructed"),
 "larc": (712, 712, "□ LARC", "permitted"),
 "chc": (713, 713, "Combined hormonal", "permitted"),
 "barr": (714, 714, "□ Barrier", "permitted"),
 "ster": (715, 715, "Permanent sterilization", "permitted"),
 "v723a": (723, 723, "Psychological screening (postpartum depression", "instructed"),
 "v723b": (723, 723, "PTSD if rupture", "instructed"),
 "v724b": (724, 724, "provision", "instructed"),
 "v725": (725, 725, "□ Future pregnancy", "instructed"),
 "fp729": (729, 733, "□ PAS risk increases", "instructed"),
 "fp734": (734, 734, "□ TOLAC remains", "instructed"),
 "fp735": (735, 735, "□ Early ultrasound", "instructed"),
 "fp736": (736, 739, "□ Optimize health", "instructed"),
 "fp740": (740, 740, "- Smoking cessation", "instructed"),
 "rx800": (800, 800, "7052", "instructed"),
 "rx803a": (803, 803, "Misoprostol (Cytotec) - PPH only", "instructed"),
 "rx803b": (803, 803, "CONTRAINDICATED for induction", "prohibited"),
 "rx804": (804, 804, "Dinoprostone (Cervidil) - Avoid", "discouraged"),
 "ev815": (815, 815, "Most women", "recommended"),
 "ev816": (816, 816, "Epidural analgesia may", "permitted"),
 "ev817": (817, 817, "Misoprostol contraindicated", "prohibited"),
 "ev818": (818, 818, "Elective repeat cesarean at 39", "instructed"),
 "ev821": (821, 821, "Continuous electronic", "required"),
 "ev822": (822, 822, "Two prior low transverse", "permitted"),
 "ev823": (823, 823, "Mechanical cervical", "permitted"),
 "ev824": (824, 824, "Prior classical", "instructed"),
 "ev825": (825, 825, "Ultrasound findings", "definitional"),
 "ev828": (828, 828, "Cesarean recommended", "recommended"),
 "ev829": (829, 829, "PAS patients", "recommended"),
 "ev830": (830, 830, "Two prior cesareans", "instructed"),
}

# ---- Exact relation inventories (hand-written from §14.5 and the Pass D corrections, §15).
ALT = [("t269", "t268"), ("lud", "tilt"), ("ns", "lr"), ("chc", "larc"), ("barr", "larc"), ("ster", "larc")]
FOLLOWS = [("us175", "us163"), ("foleyrm", "foley"), ("mm356b", "mm356a"), ("oxy401", "oxy_i"), ("oxy401", "oxy_a"),
           ("dino409", "dino408"), ("reas", "lr"), ("reas", "ns"), ("po602", "mtp"),
           ("hyst", "ut575"), ("hyst", "ut577"), ("hyst", "ut580"), ("hyst", "ut583")]
ABOUT = [("om_unk", "low"), ("om_doc", "low"), ("om_hpas", "lab211"), ("om_cmyo", "con222"), ("om_cur", "sc319a"),
         ("om_anes", "cs536"), ("om_anes", "cs537"), ("om_anes", "cs538")]
DEPENDS = [("modc", "mod"), ("highrc", "high"), ("ck305", "abs"), ("mm357", "sign465"), ("oxy401", "efm348"),
           ("oxy401", "fhr459"), ("fail", "sign465"), ("fail", "fhr456"), ("s498", "sign465"), ("s498", "fhr456")]
EXCEPTION = [("ci578", "ut577"), ("ci581", "ut580")]
RESTATES = [("ev816", "epi366"), ("ev828", "t278")]
CONFLICTS = []  # none definitive (§14.5); every tension is reading-dependent or cross-feature and described
REFINES = [
 ("lab210", "lab207"), ("sc319b", "sc319a"), ("sc320", "lab211"), ("adm336", "t248"), ("efm346", "t248"),
 ("epi366", "epi365"), ("epi371", "epi365"), ("oxy399", "oxy_i"), ("oxy399", "oxy_a"), ("fhr456", "efm347"),
 ("d494", "cv445"), ("d495", "d494"), ("c513", "adm334"), ("s517", "oxy401"), ("s518", "mm356a"), ("cs536", "ga375"),
 ("txa2", "txa"), ("fp729", "v725"), ("fp734", "v725"), ("fp735", "v725"), ("fp736", "v725"), ("fp740", "v725"),
 ("rx803a", "miso418"), ("rx803b", "miso415"), ("rx804", "dino406"), ("ev817", "miso415"), ("ev818", "t252"),
 ("ev821", "t248"), ("ev823", "foley"), ("ev824", "t266"), ("ev825", "usnote"), ("ev829", "t294"),
]
# Decisions recorded in §15 (Pass D corrections): these edges must stay absent (cross-occasion, cross-population,
# classification versus action, differing lists). The exact inventory also rejects them; these give named evidence.
NOT_REFINES = [("lab206", "lab52"), ("lab_cbc", "lab52"), ("lab_coag", "lab215"), ("xm528", "sc320"), ("ft652", "vb645"),
               ("ft653b", "vb646"), ("ev822", "low"), ("fhr459", "efm348"), ("ev830", "t259"), ("mm356b", "mm356a")]
SPEC = {"REFINES": REFINES, "CASES": None}  # verifier failure controls replace entries here

# ---- r3 existence: exactly these records have an unconditional / absent reading.
UNCOND = {"disc_fac", "fac"}
ABSENT_SET = {"disc_fac", "fac", "proc304", "proc316"}

# ---- Truth cases (hand-written, expectations §14.3, plus Pass D additions H1-H4). concept keys: substrings of condition
# texts (the longest matching key names the concept). Expected value lists follow the record's reading order.
LOWK = {"single prior": "single", "two prior low transverse": "two", "scar type unknown": "unk", "high clinical suspicion": "susp",
        "twin gestation": "twin", "prior myomectomy": "myo", "cavity entry at that prior myomectomy": "cav",
        "complete documentation of that prior myomectomy": "doc"}
HIGHK = {"two or more": "ge2", "short interpregnancy": "short", "≥3 fibroids": "f3", "fundal/intramural": "fund"}
ABSK = {"classical": "cl", "T-incision": "tj", "prior uterine rupture": "rup", "transfundal": "tf", "placenta previa": "pp",
        "vasa previa": "vp", "genital herpes": "hsv"}
FAILK = {"intrapartum": "ip", "arrest of dilation": "dil", "3+ hours (nulliparous)": "dn", "2+ hours (multiparous)": "dm",
         "non-reassuring": "nr", "maternal exhaustion": "ex", "maternal request": "req", "signs of uterine rupture": "sr"}
RUPK = {"uterine rupture (stage 6": "rupt"}
REPK = dict(RUPK, **{"consideration of primary repair": "j", "stable or stabilizing": "stab", "rupture edges": "edge",
                     "single rupture site": "single", "transverse direction": "trans", "cervical or vaginal": "ext",
                     "broad ligament involvement": "broad", "future fertility": "fert", "hemostasis achievable": "hemo"})
HYSK = dict(RUPK, **{"consideration of hysterectomy": "j", "intractable hemorrhage": "hem", "uterotonics given": "uto",
                     "multiple rupture sites": "multi", "longitudinal tear": "long", "broad ligament hematoma": "blh",
                     "bladder injury": "blad", "DIC developing": "dic", "unable to achieve hemostasis": "fail",
                     "hemodynamically unstable": "unst", "resuscitation given": "resus"})
ANK = dict(RUPK, **{"patient unstable": "unst", "existing epidural": "epi", "patient stable": "stab", "adequate level": "lvl"})
PROCK = {"eligibility": "a", "informed consent": "b", "VBAC calculator": "c", "facility capabilities": "d", "EFM capability": "e",
         "emergency cesarean capability": "f"}
REPAIR_FAV = {"rupt": True, "j": True, "stab": True, "edge": True, "single": True, "trans": True, "ext": False, "broad": False,
              "fert": True, "hemo": True}
F = False; T = True
CASES = [
 ("T1", "low", LOWK, dict(single=T, two=F, unk=F, susp=F, twin=F, myo=F, cav=F, doc=F), [T, T, F, F]),
 ("T2", "low", LOWK, dict(single=F, two=F, unk=T, susp=F, twin=F, myo=F, cav=F, doc=F), [T, T, F, F]),
 ("T3", "low", LOWK, dict(single=F, two=F, unk=T, susp=T, twin=F, myo=F, cav=F, doc=F), [F, F, F, F]),
 ("T4", "low", LOWK, dict(single=F, two=F, unk=F, susp=F, twin=F, myo=T, cav=F, doc=T), [T, F, F, F]),
 ("T5", "low", LOWK, dict(single=F, two=F, unk=F, susp=F, twin=F, myo=T, cav=F, doc=F), [F, T, F, F]),
 ("T6", "low", LOWK, dict(single=F, two=F, unk=F, susp=F, twin=F, myo=T, cav=T, doc=T), [F, F, F, F]),
 ("T7a", "low", LOWK, dict(single=F, two=T, unk=F, susp=F, twin=F, myo=F, cav=F, doc=F), [T, T, F, F]),
 ("T7b", "high", HIGHK, dict(ge2=T, short=F, f3=F, fund=F), [T, F]),
 ("T8", "abs", ABSK, dict(cl=F, tj=F, rup=F, tf=F, pp=T, vp=F, hsv=F), [T, F, F, F]),
 ("T9", "abs", ABSK, dict(cl=F, tj=T, rup=F, tf=F, pp=F, vp=F, hsv=F), [T, T, F, F]),
 ("T10", "fail", FAILK, dict(ip=T, dil=F, dn=F, dm=F, nr=F, ex=F, req=F, sr=F), [F, F]),
 ("T11", "fail", FAILK, dict(ip=T, dil=F, dn=F, dm=T, nr=F, ex=F, req=F, sr=F), [T, F]),
 ("T12", "fail", FAILK, dict(ip=T, dil=F, dn=F, dm=F, nr=F, ex=F, req=T, sr=F), [T, F]),
 ("T13", "rep", REPK, dict(rupt=T, j=T, stab=F, edge=F, single=F, trans=F, ext=T, broad=T, fert=T, hemo=F), [T, F]),
 ("T14", "rep", REPK, dict(REPAIR_FAV, ext=T), [T, F]),
 ("T14b", "rep", REPK, REPAIR_FAV, [T, T]),
 ("T15a", "cs536", ANK, dict(rupt=T, unst=T), [T]),
 ("T15b", "cs537", ANK, dict(rupt=T, epi=T, stab=F, lvl=T), [F]),
 ("T15c", "cs538", ANK, dict(rupt=T, epi=F, stab=F), [F]),
 ("T16a", "cs536", ANK, dict(rupt=T, unst=F), [F]),
 ("T16b", "cs537", ANK, dict(rupt=T, epi=F, stab=T, lvl=F), [F]),
 ("T16c", "cs538", ANK, dict(rupt=T, epi=F, stab=T), [T]),
 ("T17a", "cs537", ANK, dict(rupt=T, epi=T, stab=T, lvl=T), [T]),
 ("T17b", "cs538", ANK, dict(rupt=T, epi=T, stab=T), [F]),
 ("T18a", "cs537", ANK, dict(rupt=T, epi=T, stab=T, lvl=F), [F]),
 ("T18b", "cs538", ANK, dict(rupt=T, epi=T, stab=T), [F]),
 ("T19a", "oneg", dict(RUPK, **{"not immediately available": "na"}), dict(rupt=T, na=T), [T]),
 ("T19b", "oneg", dict(RUPK, **{"not immediately available": "na"}), dict(rupt=T, na=F), [F]),
 ("T23a", "chc", {"postpartum (stage 7": "pp", "contraindications": "ci"}, dict(pp=T, ci=T), [F]),
 ("T23b", "chc", {"postpartum (stage 7": "pp", "contraindications": "ci"}, dict(pp=T, ci=F), [T]),
 ("T24", "di686", {"postpartum (stage 7": "pp", "cesarean": "cs"}, dict(pp=T, cs=F), [F, T]),
 ("T26a", "disc_fac", {}, {}, [T, None]),
 ("T26b", "fac", {}, {}, [None, T]),
 ("T27", "t252", {"low transverse scar": "lts", "single prior": "single"}, dict(lts=T, single=F), [T, F]),
 ("T28", "ev830", {"two prior cesareans": "two", "elective repeat": "ercs"}, dict(two=T, ercs=F), [T, F]),
 ("T29a", "v723b", {"postpartum (stage 7": "pp", "postpartum visit": "v", "rupture": "r"}, dict(pp=T, v=T, r=T), [T]),
 ("T29b", "v723b", {"postpartum (stage 7": "pp", "postpartum visit": "v", "rupture": "r"}, dict(pp=T, v=T, r=F), [F]),
 ("T29c", "v723a", {"postpartum (stage 7": "pp", "postpartum visit": "v", "rupture": "r"}, dict(pp=T, v=T, r=F), [T]),
 ("T30a", "po602", dict(RUPK, **{"immediate postoperative": "io", "massive transfusion": "mt", "hemodynamic instability": "hi"}),
  dict(rupt=T, io=T, mt=T, hi=F), [T]),
 ("T30b", "po602", dict(RUPK, **{"immediate postoperative": "io", "massive transfusion": "mt", "hemodynamic instability": "hi"}),
  dict(rupt=T, io=T, mt=F, hi=F), [F]),
 ("T31a", "foleyrm", {"intrapartum": "ip", "12-24 hours": "h", "expelled": "x"}, dict(ip=T, h=T, x=F), [T]),
 ("T31b", "foleyrm", {"intrapartum": "ip", "12-24 hours": "h", "expelled": "x"}, dict(ip=T, h=F, x=T), [T]),
 ("T31c", "foleyrm", {"intrapartum": "ip", "12-24 hours": "h", "expelled": "x"}, dict(ip=T, h=F, x=F), [F]),
 ("T32", "us163", {"antepartum": "a", "18-22": "w", "placenta anterior": "ant", "placenta low-lying": "ll"},
  dict(a=T, w=T, ant=T, ll=F), [T, F]),
 # Pass D additions (event binding, §8.1-8.3): a finding and the treatment it persisted despite are conjoined in one item
 ("H1", "hyst", HYSK, dict(rupt=T, j=T, hem=T, uto=F, multi=F, long=F, blh=F, blad=F, dic=F, fail=F, unst=F, resus=F), [F, F]),
 ("H2", "hyst", HYSK, dict(rupt=T, j=T, hem=T, uto=T, multi=F, long=F, blh=F, blad=F, dic=F, fail=F, unst=F, resus=F), [T, F]),
 ("H3", "hyst", HYSK, dict(rupt=T, j=T, hem=F, uto=F, multi=F, long=F, blh=F, blad=F, dic=F, fail=F, unst=T, resus=F), [F, F]),
 ("H4", "hyst", HYSK, dict(rupt=T, j=F, hem=T, uto=T, multi=T, long=T, blh=T, blad=T, dic=T, fail=T, unst=T, resus=T), [F, F]),
]
# Necessary-only (prerequisite) cases -> 'met' / 'unmet'; absent readings -> 'absent' (T20-T22, T25).
PROC_ALL = dict(a=T, b=T, c=T, d=T, e=T, f=T)
CLASSIFY = [
 ("T20a", "dino408", {"intrapartum": "ip", "benefit outweighs": "b"}, dict(ip=T, b=T), ["met"]),
 ("T20b", "dino408", {"intrapartum": "ip", "benefit outweighs": "b"}, dict(ip=T, b=F), ["unmet"]),
 ("T21a", "miso418", {"intrapartum": "ip", "postpartum hemorrhage": "pph"}, dict(ip=T, pph=T), ["met"]),
 ("T21b", "miso418", {"intrapartum": "ip", "postpartum hemorrhage": "pph"}, dict(ip=T, pph=F), ["unmet"]),
 ("T22a", "ga374", {"intrapartum": "ip", "emergency": "em"}, dict(ip=T, em=T), ["met"]),
 ("T22b", "ga374", {"intrapartum": "ip", "emergency": "em"}, dict(ip=T, em=F), ["unmet"]),
 ("T25a", "proc304", PROCK, PROC_ALL, ["absent", "met"]),
 ("T25b", "proc304", PROCK, dict(PROC_ALL, c=F), ["absent", "unmet"]),
]
# Role audit (hand-written): anchor -> {condition substring: role}
ROLES = {
 "low": {"complete documentation": "prerequisite", "cavity entry at that": "exclusion", "high clinical suspicion": "exclusion",
         "scar type unknown": "indication"},
 "highrc": {"high risk": "exclusion"}, "dino408": {"benefit outweighs": "prerequisite"},
 "dino409": {"dinoprostone used": "earlier-action"}, "miso418": {"postpartum hemorrhage": "prerequisite"},
 "ga374": {"emergency": "prerequisite"}, "rx803a": {"PPH": "prerequisite"}, "chc": {"contraindications": "exclusion"},
 "cs537": {"existing epidural": "earlier-action"}, "cs538": {"existing epidural": "earlier-action"},
 "hyst": {"uterotonics given": "earlier-action", "resuscitation given": "earlier-action", "intractable hemorrhage": "indication"},
 "rep": {"future fertility": "indication", "cervical or vaginal": "exclusion"}, "ster": {"family complete": "indication"},
 "fail": {"maternal request": "indication"}, "t287": {"cavity entry": "exclusion"},
 "proc304": {"eligibility": "prerequisite", "informed consent": "prerequisite"}, "oneg": {"not immediately available": "indication"},
}
# Conditions that must never appear negated (unknown or unavailable states and preferences are indications, §6.1).
NEVER_NEGATED = [("low", "scar type unknown"), ("oneg", "not immediately available"), ("fail", "maternal request"),
                 ("rep", "future fertility"), ("ster", "family complete"), ("cs537", "existing epidural")]
PROVENANCE = [("ev815", "most women", "unstated-clinical"), ("cs537", "existing epidural", "interpretation"),
              ("doc26", "prior myomectomy", "interpretation")]

# ---- Numeric text preservation (separate from Boolean evaluation): anchor, condition substring, bound the text must hold,
# (value, holds?) rows below / at / above, hand-written (§14.4). "N+" is read as "≥N".
NUMERIC = [
 ("mod", "interpregnancy", "<18", [(17, T), (18, F), (19, F)]),
 ("mod", "gestational age", ">40", [(40, F), (40.14, T)]),
 ("mod", "fetal weight", ">4000", [(4000, F), (4001, T)]),
 ("high", "short interpregnancy", "<6", [(5, T), (6, F)]),
 ("high", "fibroids", "≥3", [(2, F), (3, T)]),
 ("con233", "early-term", "<39", [(38.86, T), (39, F)]),
 ("sc322", "weeks", "<39", [(38.86, T), (39, F)]),
 ("t268", "weeks", "<37", [(36.86, T), (37, F)]),
 ("t284", "weeks", "<37", [(36.86, T), (37, F)]),
 ("fail", "dilation", "4+", [(3.9, F), (4, T)]),
 ("fail", "nulliparous", "3+", [(2, F), (2.5, F), (3, T)]),
 ("fail", "multiparous", "2+", [(1.9, F), (2, T), (2.5, T)]),
]
NUM_TIMING = [("sc319b", "<72", [(71, T), (72, F)]), ("cv445", "<30", [(29, T), (30, F)]),
              ("d494", "≤30", [(29, T), (30, T), (31, F)])]
TIMING = {"t247": "to 41+ weeks", "t252": "39 0/7 - 39 6/7 weeks", "t259": "38 0/7 - 38 6/7 weeks",
          "t262": "37-38 weeks (individualized)", "t266": "36 0/7 - 37 0/7 weeks", "t272": "36 0/7 - 37 0/7 weeks",
          "t277": "37 0/7 - 38 6/7 weeks", "t282": "36 0/7 - 37 0/7 weeks", "t287": "to 38 6/7 weeks",
          "t293": "34 0/7 - 35 6/7 weeks", "ev818": "at 39 weeks", "ev824": "36-37 weeks", "ev830": "at 38 weeks",
          "txa": "within 3 hours of delivery", "con228": "32-34 weeks", "ipi701": "<6 months",
          "fs191": "weekly or biweekly, starting at 32-34 weeks (individualized based on risk)",
          "ipi697": "≥18-24 months between delivery and next conception", "s517": "IMMEDIATELY"}
# ---- Asserted timing (O1 lesson): the one window the statement asserts must equal the source window, which must also be
# the actionTiming text's window and occur on the pinned source line. Hand-written: anchor -> window.
ASSERTED = {"t247": "41+ weeks", "t252": "39 0/7 - 39 6/7 weeks", "t259": "38 0/7 - 38 6/7 weeks", "t262": "37-38 weeks",
            "t266": "36 0/7 - 37 0/7 weeks", "t272": "36 0/7 - 37 0/7 weeks", "t277": "37 0/7 - 38 6/7 weeks",
            "t282": "36 0/7 - 37 0/7 weeks", "t287": "38 6/7 weeks", "t293": "34 0/7 - 35 6/7 weeks", "ev818": "39 weeks",
            "ev824": "36-37 weeks", "ev830": "38 weeks"}
TOKEN = re.compile(r"\d+ \d/7 - \d+ \d/7 weeks|\d+-\d+ weeks|\d+ \d/7 weeks|\d+\+? weeks")
# ---- V2 action identity: anchor -> (words the statement keeps, words it must not contain). Located by excerpt.
VERBS = {
 "ufoley": (["urinary", "urine output"], ["transcervical", "balloon", "ripening"]),
 "foley": (["transcervical", "balloon"], ["urine", "bladder"]),
 "di689": (["scheduling"], ["visit (6"]), "di688": (["counseling"], ["provision"]), "v724b": (["provision"], ["counseling"]),
 "fp735": (["counseling", "ultrasound"], []), "fp734": (["counseling", "remains an option"], []),
 "ev815": (["offered"], []), "ck314": (["checklist"], []), "ck305": (["checklist", "confirm"], []),
 "modc": (["counseling"], []), "cap15": (["capability"], []), "cv445": (["target"], []), "d494": (["target"], []),
 "s498": (["recognize"], []), "dino409": (["surveillance"], []), "di686": (["activity restrictions"], []),
 "lab210": (["type and screen update"], []), "sc320": (["crossmatch"], []), "calcnot": (["do not determine"], []),
}
# ---- V5 statement qualifiers (hedges, delegations, restrictions) that must survive paraphrase.
QUAL = {"t262": ["(individualized)"], "fs191": ["individualized"], "dino406": ["if possible"], "ls432": ["when possible"],
        "rx804": ["if possible"], "ev815": ["most women"], "rx800": ["cautiously"], "t256": ["not routinely"],
        "s519": ["temporizing only"], "ev822": ["may be candidates"], "t247": ["if otherwise uncomplicated"],
        "us180": ["if needed"], "t288": ["may be considered"], "doc25": ["unknown"], "ipi697": ["≥18-24"],
        "miso418": ["only"], "dino408": ["only if"], "ga374": ["reserved for"]}
# ---- Event binding (§8.1-8.3): each word set must co-occur in exactly one condition text of the record.
BINDING = [("high", ("myomectomy", "≥3 fibroids")), ("high", ("myomectomy", "fundal/intramural")),
           ("high", ("<6 months", "after myomectomy")), ("low", ("twin", "one prior low transverse")),
           ("low", ("cavity entry", "that prior myomectomy")), ("low", ("complete documentation", "that prior myomectomy")),
           ("mod", ("arrest disorder", "prior cesarean indication")), ("t287", ("cavity entry", "that myomectomy")),
           ("fail", ("arrest of descent", "3+ hours", "nulliparous")), ("fail", ("arrest of descent", "2+ hours", "multiparous")),
           ("fail", ("arrest of dilation", "adequate contractions")), ("ev828", ("myomectomy", "cavity entry"))]

# ---- V6 counts (the submitted records; the checker reports the same figures).
COUNTS = {"records": 293, "distinct": 291, "conditions": 525, "groups": 55, "ambiguities": 131, "structural": 24, "omissions": 6}
REL_COUNTS = {"about": 8, "depends-on": 10, "follows": 13, "refines": 32, "alternative-to": 6, "exception-to": 2, "restates": 2}
PATTERNS = {"alternative-recommendations": 10, "completion-of-earlier-actions": 4, "conditional-follow-up": 8,
            "conjunctions-alternatives": 127, "dependent-decisions": 7, "exclusions-contraindications": 16,
            "missing-source-information": 7, "mixed-evidence-scope": 36, "multiple-indications": 3, "other": 33,
            "provider-judgment": 7, "repeated-assessment": 20, "required-prerequisites": 5, "temporal-conditions": 182}
READING_DEPENDENT = {"conjunctions-alternatives": 10, "mixed-evidence-scope": 2, "multiple-indications": 14, "other": 1,
                     "required-prerequisites": 2, "temporal-conditions": 2}
DERIVED = {"alternative-recommendations": ("alternative-to", "both"), "conditional-follow-up": ("follows", "from"),
           "dependent-decisions": ("depends-on", "from"), "conflicting-recommendations": ("conflicts-with", "both")}


def locate(recs, P):
    ids = {}
    for name, spec in A.items():
        first, last, pre, modality = spec[:4]
        ms = spec[4] if len(spec) > 4 else None
        hits = [r["id"] for r in recs if r["source"]["lines"] == [first, last] and r["source"]["excerpt"].startswith(pre)
                and r["modality"] == modality
                and (ms is None or (r.get("modalitySource") or {}).get("lines", [None])[0] == ms)]
        if len(hits) != 1:
            P.append(("ANCHOR", f"{name}: {len(hits)} records at {first}-{last} with excerpt {pre!r} ({modality})"))
        else:
            ids[name] = hits[0]
    return ids


def concepts(r, keys):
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


def all_logics(r):
    out = [r.get("logic")] if r.get("logic") else []
    out += [x["logic"] for a in r.get("ambiguities", []) for x in a["readings"] if x.get("logic")]
    return out


def v_relations(recs, ids, nm, by, P):
    seen = [(x["type"], nm(r["id"]), nm(x["target"])) for r in recs for x in r.get("relations", [])]
    if len(seen) != len(set(seen)):
        P.append(("COUNT", f"duplicate relations: {sorted(x for x in set(seen) if seen.count(x) > 1)}"))
    seen = set(seen)
    for t, pairs, cat in (("alternative-to", ALT, "ALT"), ("follows", FOLLOWS, "FOLLOWS"), ("about", ABOUT, "ABOUT"),
                          ("depends-on", DEPENDS, "DEP"), ("exception-to", EXCEPTION, "EXCEPT"),
                          ("restates", RESTATES, "REFINES"), ("refines", SPEC["REFINES"], "REFINES"),
                          ("conflicts-with", CONFLICTS, "CONFLICT")):
        want = {(t, a, b) for a, b in pairs}
        got = {x for x in seen if x[0] == t}
        for x in sorted(want - got):
            P.append((cat, f"missing {x[0]} {x[1]} -> {x[2]}"))
        for x in sorted(got - want):
            P.append((cat, f"unexpected {x[0]} {x[1]} -> {x[2]}"))
    for a, b in NOT_REFINES:
        if ("refines", a, b) in seen or ("restates", a, b) in seen:
            P.append(("REFINES", f"decided non-refinement recorded: {a} -> {b}"))
    for t, a, b in seen:
        if t == "alternative-to" and a in ids and b in ids:
            ra, rb = by[ids[a]], by[ids[b]]
            if ra.get("group") is None or ra.get("group") != rb.get("group"):
                P.append(("ALT", f"{a} -> {b}: split alternatives without one group"))
            if any(x["type"] == "alternative-to" for x in rb.get("relations", [])):
                P.append(("ALT", f"{a} -> {b}: target is not a first alternative"))
    cls = lambda i: by[i]["modality"] == "definitional"
    for r in recs:  # refines/restates never cross classification versus action
        for x in r.get("relations", []):
            if x["type"] in ("refines", "restates") and x["target"] in by and cls(r["id"]) != cls(x["target"]):
                P.append(("IDENTITY", f"{nm(r['id'])} {x['type']} {nm(x['target'])}: classification versus action"))


def v_asserted(recs, ids, by, P):
    """The statement asserts exactly one window, equal to the source window; actionTiming and the source line agree."""
    lines = open(SOURCE, encoding="utf-8").read().split("\n")
    for a, want in ASSERTED.items():
        r = by.get(ids.get(a))
        if r is None:
            continue  # reported as ANCHOR
        line = A[a][0]
        if want not in lines[line - 1]:
            P.append(("ASSERTED", f"{a}: expected window {want!r} is not on source line {line} (spec error)")); continue
        got = TOKEN.findall(r["statement"])
        if not got:
            P.append(("ASSERTED", f"{line}: {a} asserted timing missing"))
        elif len(got) > 1:
            P.append(("ASSERTED", f"{line}: {a} multiple asserted timings {got}"))
        elif got[0] != want:
            P.append(("ASSERTED", f"{line}: {a} asserted timing {got[0]!r}, source {want!r}"))
        tm = (r.get("actionTiming") or {}).get("text", "")
        if TOKEN.findall(tm) != [want]:
            P.append(("ASSERTED", f"{line}: {a} actionTiming {tm!r}, source {want!r}"))


def v_binding(recs, ids, by, P):
    for a, words in BINDING:
        r = by.get(ids.get(a))
        if r is None:
            continue
        hits = [c["text"] for c in r["conditions"] if all(w in c["text"] for w in words)]
        if len(hits) != 1:
            P.append(("BINDING", f"{a}: {words} bound in {len(hits)} condition texts"))


def verify(d, claims=None):
    P = []
    recs = d["requirements"]
    by = {r["id"]: r for r in recs}
    ids = locate(recs, P)
    name = {v: k for k, v in ids.items()}
    nm = lambda i: name.get(i, i)
    v_relations(recs, ids, nm, by, P)
    v_asserted(recs, ids, by, P)
    v_binding(recs, ids, by, P)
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
    for a, sub in NEVER_NEGATED:
        r = by.get(ids.get(a))
        if r is None:
            continue
        cids = [c["id"] for c in r["conditions"] if sub in c["text"]]
        for cid in cids:
            if any(re.search(rf"\bnot\s+{cid}\b", lg) for lg in all_logics(r)):
                P.append(("POLARITY", f"{a}: {sub!r} ({cid}) negated"))
    for a, sub, prov in PROVENANCE:
        r = by.get(ids.get(a))
        if r is not None and [c["provenance"] for c in r["conditions"] if sub in c["text"].lower()] != [prov]:
            P.append(("PROVENANCE", f"{a}: condition {sub!r} provenance is not {prov}"))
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
    ops = {"≥": lambda v, t: v >= t, ">": lambda v, t: v > t, "<": lambda v, t: v < t, "≤": lambda v, t: v <= t}

    def bound(text):
        """the first bound written in the text (the one the record actually holds), or None."""
        m = re.search(r"(≥|≤|>|<)\s*([\d,.]+)|([\d.]+)\+", text)
        if m is None:
            return None
        return ("≥", float(m.group(3))) if m.group(3) else (m.group(1), float(m.group(2).replace(",", "")))
    for a, sub, b, rows in NUMERIC:
        r = by.get(ids.get(a))
        if r is None:
            continue
        cs = [c for c in r["conditions"] if sub in c["text"]]
        if len(cs) != 1:
            P.append(("NUMERIC", f"{a}: {len(cs)} conditions with {sub!r}")); continue
        if b not in cs[0]["text"]:
            P.append(("NUMERIC", f"{a}: condition {cs[0]['text']!r} does not keep {b!r}"))
        if bound(cs[0]["text"]) is None:
            P.append(("NUMERIC", f"{a}: condition {cs[0]['text']!r} holds no bound")); continue
        op, val = bound(cs[0]["text"])
        for v, w in rows:
            if ops[op](v, val) != w:
                P.append(("NUMERIC", f"{a} {sub}: value {v} -> {ops[op](v, val)} under {op}{val:g}, expected {w}"))
    for a, b, rows in NUM_TIMING:
        r = by.get(ids.get(a))
        if r is None:
            continue
        tm = (r.get("actionTiming") or {}).get("text", "")
        if b not in tm or b not in r["statement"]:
            P.append(("NUMERIC", f"{a}: timing {tm!r} / statement does not keep {b!r}"))
        if bound(tm) is None:
            continue
        op, val = bound(tm)
        for v, w in rows:
            if ops[op](v, val) != w:
                P.append(("NUMERIC", f"{a}: value {v} -> {ops[op](v, val)} under {op}{val:g}, expected {w}"))
    for a, txt in TIMING.items():
        r = by.get(ids.get(a))
        if r is not None and (r.get("actionTiming") or {}).get("text") != txt:
            P.append(("TEMPORAL", f"{a}: actionTiming {(r.get('actionTiming') or {}).get('text')!r}, expected {txt!r}"))
    for a, (keep, never) in VERBS.items():
        r = by.get(ids.get(a))
        if r is None:
            continue
        s = r["statement"].lower()
        for w in keep:
            if w not in s:
                P.append(("ACTION", f"{a}: statement lost the action words {w!r}"))
        for w in never:
            if w in s:
                P.append(("ACTION", f"{a}: statement names another action ({w!r})"))
    for a, words in QUAL.items():
        r = by.get(ids.get(a))
        for w in (words if r else []):
            if w not in r["statement"].lower():
                P.append(("QUALIFIER", f"{a}: statement lost {w!r}"))
    # groups: shared conditions on every member (omission members carry none)
    gs = {}
    for r in recs:
        if r.get("group"):
            gs.setdefault(r["group"], []).append(r)
    for g in d["groups"]:
        for m in gs.get(g["id"], []):
            have = {(c["source"]["lines"][0], c["source"]["excerpt"]) for c in m["conditions"]}
            for s in g["shared"]:
                if (s["lines"][0], s["excerpt"]) not in have:
                    P.append(("GROUP", f"{nm(m['id'])} ({g['id']}) lacks shared {s['excerpt']!r}"))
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
    for p, (t, side) in DERIVED.items():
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


# ---- mutations (deep copies) by anchor name. Every helper raises if its target is missing; a setup error is never a detection.
IDS = {}


def rec(d, a):
    hits = [r for r in d["requirements"] if r["id"] == IDS[a]]
    if len(hits) != 1:
        raise LookupError(f"mutation target {a}: {len(hits)} records")
    return hits[0]


def rels(d, a, f):
    r = rec(d, a); r["relations"] = f(r.get("relations", []))
    if not r["relations"]:
        r.pop("relations")


def add_rel(d, a, t, b):
    rels(d, a, lambda xs: xs + [{"type": t, "target": IDS[b], "note": "fault"}])


def drop_rel(d, a, t, b=None):
    before = len(rec(d, a).get("relations", []))
    rels(d, a, lambda xs: [x for x in xs if not (x["type"] == t and (b is None or x["target"] == IDS[b]))])
    if len(rec(d, a).get("relations", [])) == before:
        raise LookupError(f"{a}: no {t} relation to drop")


def cond(d, a, sub, **kw):
    cs = [c for c in rec(d, a)["conditions"] if sub in c["text"]]
    if not cs:
        raise LookupError(f"{a}: no condition {sub!r}")
    for c in cs:
        c.update(kw)


def struct_amb(r):
    return next(a for a in r["ambiguities"] if any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"]))


def amb_logic(d, a, f):
    f(struct_amb(rec(d, a))["readings"])


def drop_amb(d, a, logic):
    r = rec(d, a)
    r["ambiguities"] = [x for x in r["ambiguities"] if x is not struct_amb(r)]
    if not r["ambiguities"]:
        r.pop("ambiguities")
    r["logic"] = logic


def statement(d, a, old, new):
    r = rec(d, a)
    if old not in r["statement"]:
        raise LookupError(f"{a}: statement lacks {old!r}")
    r["statement"] = r["statement"].replace(old, new)


def pat(d, a, add=None, drop=None):
    r = rec(d, a)
    if drop:
        r["patterns"] = [p for p in r["patterns"] if p != drop]
    if add and add not in r["patterns"]:
        r["patterns"].append(add)


def reading_logic(d, a, i, old, new):
    x = struct_amb(rec(d, a))["readings"][i]
    if old not in x["logic"]:
        raise LookupError(f"{a} reading {i}: logic lacks {old!r}")
    x["logic"] = x["logic"].replace(old, new)


def cid(d, a, sub):
    return next(c["id"] for c in rec(d, a)["conditions"] if sub in c["text"])


# (id, group, mutation, intended category, function, evidence substring or None)
FAULTS = [
 # A: logic, connectives, enumeration, qualifier scope, polarity
 ("A1", "A", "low: 65 qualifier scope collapsed to reading A (B dropped)", "TRUTH",
  lambda d: amb_logic(d, "low", lambda rs: [rs.pop(3), rs.pop(1)]), "T5 low"),
 ("A2", "A", "low: reading B keeps documentation positive (B = A)", "TRUTH",
  lambda d: reading_logic(d, "low", 1, "not c8", "c8"), "T5 low"),
 ("A3", "A", "low: 'unknown scar type' recorded as 'not classical' (negated)", "POLARITY",
  lambda d: [reading_logic(d, "low", i, "(c3 and not c4)" if i < 2 else "c3 and not c4", "(not c3 and not c4)" if i < 2 else "not c3 and not c4")
             for i in range(4)], "'scar type unknown'"),
 ("A4", "A", "low: suspicion exception dropped from the any-A reading", "TRUTH",
  lambda d: reading_logic(d, "low", 0, "(c3 and not c4)", "c3"), "T3 low"),
 ("A5", "A", "us163: '/' fixed to 'or' (connective ambiguity removed)", "TRUTH",
  lambda d: drop_amb(d, "us163", "c1 and c2 and (c3 or c4)"), "T32 us163"),
 ("A6", "A", "fail: 'or' at 436 recorded as 'and'", "TRUTH",
  lambda d: amb_logic(d, "fail", lambda rs: [x.update(logic=x["logic"].replace("(c3 or c4)", "(c3 and c4)")) for x in rs]), "T11 fail"),
 ("A7", "A", "fail: patient request dropped (only 'maternal exhaustion' kept)", "TRUTH",
  lambda d: amb_logic(d, "fail", lambda rs: [x.update(logic=x["logic"].replace("(c6 or c7)", "c6")) for x in rs]), "T12 fail"),
 ("A8", "A", "abs: sub-list crossing collapsed (sub-list always 'any')", "TRUTH",
  lambda d: amb_logic(d, "abs", lambda rs: [rs.pop(3), rs.pop(1)]), "T8 abs"),
 ("A9", "A", "rep: 'no cervical or vaginal extension' recorded positive", "TRUTH",
  lambda d: amb_logic(d, "rep", lambda rs: [x.update(logic=x["logic"].replace("not c7", "c7")) for x in rs]), "T14b rep"),
 ("A10", "A", "cs538: 'no existing epidural' recorded positive", "TRUTH",
  lambda d: rec(d, "cs538").update(logic="c1 and c2 and c3"), "T16c cs538"),
 ("A11", "A", "cs537: 'adequate level achievable quickly' dropped", "TRUTH",
  lambda d: rec(d, "cs537").update(logic="c1 and c2 and c3"), "T18a cs537"),
 ("A12", "A", "chc: '(if no contraindications)' recorded positive", "TRUTH",
  lambda d: rec(d, "chc").update(logic="c1 and c2"), "T23a chc"),
 ("A13", "A", "t252: 'Low Transverse Scar' reference fixed to the single-scar reading", "TRUTH",
  lambda d: drop_amb(d, "t252", "c1 and c2"), "T27 t252"),
 ("A14", "A", "ev830: scope fixed to 'every patient'", "TRUTH", lambda d: drop_amb(d, "ev830", "c1"), "T28 ev830"),
 ("A15", "A", "po602: 'or' recorded as 'and'", "TRUTH", lambda d: rec(d, "po602").update(logic="c1 and c2 and (c3 and c4)"), "T30a po602"),
 ("A16", "A", "foleyrm: 'or when spontaneously expelled' dropped", "TRUTH",
  lambda d: rec(d, "foleyrm").update(logic="c1 and c2"), "T31b foleyrm"),
 ("A17", "A", "v723a: 'if rupture' extended to depression screening", "TRUTH",
  lambda d: (rec(d, "v723a")["conditions"].append(copy.deepcopy(rec(d, "v723b")["conditions"][2])),
             rec(d, "v723a").update(logic="c1 and c2 and c3")), "T29c v723a"),
 ("A18", "A", "di686: qualifier scope collapsed to 'governs the whole instruction'", "TRUTH",
  lambda d: drop_amb(d, "di686", "c1 and c2"), "T24 di686"),
 # B: relations
 ("B1", "B", "ns loses alternative-to lr", "ALT", lambda d: drop_rel(d, "ns", "alternative-to"), "missing alternative-to ns -> lr"),
 ("B2", "B", "barr alternative-to chc (not the first alternative)", "ALT",
  lambda d: (drop_rel(d, "barr", "alternative-to"), add_rel(d, "barr", "alternative-to", "chc")), "target is not a first alternative"),
 ("B3", "B", "cs537 alternative-to cs536 (branches recorded as alternatives)", "ALT",
  lambda d: (add_rel(d, "cs537", "alternative-to", "cs536"), pat(d, "cs537", add="alternative-recommendations"),
             pat(d, "cs536", add="alternative-recommendations")), "unexpected alternative-to cs537 -> cs536"),
 ("B4", "B", "hyst loses follows ut583 (despite uterotonics)", "FOLLOWS", lambda d: drop_rel(d, "hyst", "follows", "ut583"),
  "missing follows hyst -> ut583"),
 ("B5", "B", "direction reversed: foley follows foleyrm", "FOLLOWS",
  lambda d: (drop_rel(d, "foleyrm", "follows"), add_rel(d, "foley", "follows", "foleyrm"), pat(d, "foleyrm", drop="conditional-follow-up"),
             pat(d, "foley", add="conditional-follow-up")), "unexpected follows foley -> foleyrm"),
 ("B6", "B", "oxy401 loses depends-on fhr459", "DEP", lambda d: drop_rel(d, "oxy401", "depends-on", "fhr459"),
  "missing depends-on oxy401 -> fhr459"),
 ("B7", "B", "incsurv depends-on high (open 'high-risk features' referent)", "DEP",
  lambda d: (add_rel(d, "incsurv", "depends-on", "high"), pat(d, "incsurv", add="dependent-decisions")), "unexpected depends-on incsurv -> high"),
 ("B8", "B", "ci581 exception-to ut577 (wrong agent)", "EXCEPT",
  lambda d: (drop_rel(d, "ci581", "exception-to"), add_rel(d, "ci581", "exception-to", "ut577")), "unexpected exception-to ci581 -> ut577"),
 ("B9", "B", "om_anes loses about cs538", "ABOUT", lambda d: drop_rel(d, "om_anes", "about", "cs538"), "missing about om_anes -> cs538"),
 ("B10", "B", "conflicts-with t259 added on t252 (reading-dependent incompatibility)", "CONFLICT",
  lambda d: (add_rel(d, "t252", "conflicts-with", "t259"), pat(d, "t252", add="conflicting-recommendations"),
             pat(d, "t259", add="conflicting-recommendations")), "unexpected conflicts-with t252 -> t259"),
 ("B11", "B", "rep alternative-to hyst (both considerations, different triggers)", "ALT",
  lambda d: (add_rel(d, "hyst", "alternative-to", "rep"), pat(d, "hyst", add="alternative-recommendations"),
             pat(d, "rep", add="alternative-recommendations")), "unexpected alternative-to hyst -> rep"),
 # C: refines / restates / identity
 ("C1", "C", "ufoley (urinary) refines foley (cervical balloon)", "REFINES", lambda d: add_rel(d, "ufoley", "refines", "foley"),
  "unexpected refines ufoley -> foley"),
 ("C2", "C", "di689 (scheduling) refines v725 (visit counseling)", "REFINES", lambda d: add_rel(d, "di689", "refines", "v725"),
  "unexpected refines di689 -> v725"),
 ("C3", "C", "ft652 refines vb645 (cross-population, decision §15)", "REFINES", lambda d: add_rel(d, "ft652", "refines", "vb645"),
  "decided non-refinement recorded: ft652 -> vb645"),
 ("C4", "C", "lab_cbc refines lab52 (cross-occasion, decision §15)", "REFINES", lambda d: add_rel(d, "lab_cbc", "refines", "lab52"),
  "decided non-refinement recorded: lab_cbc -> lab52"),
 ("C5", "C", "ev822 (permission) refines low (classification)", "IDENTITY", lambda d: add_rel(d, "ev822", "refines", "low"),
  "ev822 refines low: classification versus action"),
 ("C6", "C", "remove the valid refinement d494 -> cv445", "REFINES", lambda d: drop_rel(d, "d494", "refines"), "missing refines d494 -> cv445"),
 ("C7", "C", "ev816 restates t246 instead of epi366", "REFINES",
  lambda d: (drop_rel(d, "ev816", "restates"), add_rel(d, "ev816", "restates", "t246")), "unexpected restates ev816 -> t246"),
 ("C8", "C", "ufoley statement names the cervical balloon", "ACTION",
  lambda d: statement(d, "ufoley", "(urinary) Foley catheter", "transcervical Foley balloon"), "ufoley: statement"),
 ("C9", "C", "di688 counseling replaced by provision", "ACTION",
  lambda d: statement(d, "di688", "contraception counseling", "contraception provision"), "di688: statement"),
 ("C10", "C", "ev815 'offered' replaced by performing TOLAC", "ACTION",
  lambda d: statement(d, "ev815", "should be offered TOLAC", "should undergo TOLAC"), "ev815: statement lost"),
 # D: existence, necessity, numbers, timing, asserted timing
 ("D1", "D", "fac absent reading replaced by a present reading", "EXIST",
  lambda d: amb_logic(d, "fac", lambda rs: rs[0].pop("absent")), "absent readings"),
 ("D2", "D", "proc304 absent reading removed (checklist made to direct TOLAC)", "EXIST",
  lambda d: amb_logic(d, "proc304", lambda rs: (rs[0].pop("absent"), rs[0].update(logic="c1 and c2 and c3 and c4 and c5 and c6"))),
  "absent readings"),
 ("D3", "D", "dino408 'only if' prerequisite recorded as indication", "POLARITY", lambda d: cond(d, "dino408", "benefit", role="indication"),
  "dino408: condition 'benefit outweighs'"),
 ("D4", "D", "ga374 'Reserved for' emergency recorded as indication", "POLARITY", lambda d: cond(d, "ga374", "emergency", role="indication"),
  "ga374"),
 ("D5", "D", "mod '<18 months' becomes '≤18 months'", "NUMERIC",
  lambda d: cond(d, "mod", "interpregnancy", text="interpregnancy interval ≤18 months"), "mod interpregnancy: value 18"),
 ("D6", "D", "high '≥3 fibroids' becomes '>3 fibroids'", "NUMERIC",
  lambda d: cond(d, "high", "fibroids", text="prior myomectomy with >3 fibroids removed"), "high fibroids: value 3"),
 ("D7", "D", "fail '2+ hours (multiparous)' becomes '3+ hours (multiparous)'", "NUMERIC",
  lambda d: cond(d, "fail", "multiparous", text="arrest of descent: 3+ hours (multiparous)"), "fail multiparous"),
 ("D8", "D", "d494 '≤30' becomes '<30' (statement and timing)", "NUMERIC",
  lambda d: (statement(d, "d494", "≤30", "<30"), rec(d, "d494")["actionTiming"].update(text="decision-to-delivery <30 minutes")),
  "d494: timing"),
 ("D9", "D", "t268 '<37 weeks' becomes '<36 weeks'", "NUMERIC", lambda d: cond(d, "t268", "<37", text="<36 weeks"), "t268 weeks: value 36.86"),
 ("D10", "D", "t252 asserted window 39 -> 38 weeks (statement only)", "ASSERTED",
  lambda d: statement(d, "t252", "39 0/7 - 39 6/7 weeks", "38 0/7 - 38 6/7 weeks"), "252: t252 asserted timing '38 0/7 - 38 6/7 weeks'"),
 ("D11", "D", "t293 asserted window removed from the statement", "ASSERTED",
  lambda d: statement(d, "t293", "delivery at 34 0/7 - 35 6/7 weeks", "delivery as planned"), "293: t293 asserted timing missing"),
 ("D12", "D", "t266 contradictory second window added", "ASSERTED",
  lambda d: statement(d, "t266", "36 0/7 - 37 0/7 weeks", "36 0/7 - 37 0/7 weeks or 37 0/7 - 38 6/7 weeks"), "266: t266 multiple asserted timings"),
 ("D13", "D", "t277 actionTiming 37 -> 38 weeks, statement kept", "ASSERTED",
  lambda d: rec(d, "t277")["actionTiming"].update(text="38 0/7 - 38 6/7 weeks"), "277: t277 actionTiming"),
 ("D14", "D", "ev830 asserted 38 -> 39 weeks (statement and timing)", "ASSERTED",
  lambda d: (statement(d, "ev830", "at 38 weeks", "at 39 weeks"), rec(d, "ev830")["actionTiming"].update(text="at 39 weeks")),
  "830: ev830 asserted timing '39 weeks'"),
 ("D15", "D", "txa anchor changed to 'within 3 hours of onset'", "TEMPORAL",
  lambda d: rec(d, "txa")["actionTiming"].update(text="within 3 hours of onset"), "txa: actionTiming"),
 # E: qualifiers, binding, provenance, groups, counts
 ("E1", "E", "t262 statement drops '(individualized)'", "QUALIFIER", lambda d: statement(d, "t262", " (individualized)", ""),
  "t262: statement lost '(individualized)'"),
 ("E2", "E", "dino406 statement drops 'if possible'", "QUALIFIER", lambda d: statement(d, "dino406", " if possible", ""),
  "dino406: statement lost 'if possible'"),
 ("E3", "E", "high: '≥3 fibroids' split from its myomectomy (attribute unbound)", "BINDING",
  lambda d: cond(d, "high", "fibroids", text="≥3 fibroids removed"), "high: ('myomectomy', '≥3 fibroids')"),
 ("E4", "E", "low: cavity entry no longer bound to 'that prior myomectomy'", "BINDING",
  lambda d: cond(d, "low", "cavity entry", text="cavity entry"), "low: ('cavity entry', 'that prior myomectomy')"),
 ("E5", "E", "ev815 'most women' recorded explicit (unstated criterion hidden)", "PROVENANCE",
  lambda d: cond(d, "ev815", "most women", provenance="explicit"), "ev815"),
 ("E6", "E", "us175 loses the stage-3 shared condition", "GROUP",
  lambda d: (rec(d, "us175")["conditions"].pop(0), rec(d, "us175").update(logic="c2 and c3".replace("c2", "c1").replace("c3", "c2")),
             [c.update(id=f"c{i + 1}") for i, c in enumerate(rec(d, "us175")["conditions"])]), "lacks shared"),
 ("E7", "E", "report conditional-follow-up = 13 records (the follows edge count)", "COUNT", lambda d: {"conditional-follow-up": 13}, None),
 ("E8", "E", "t269 'Dexamethasone alternative' recorded as required", "ANCHOR", lambda d: rec(d, "t269").update(modality="required"),
  "t269: 0 records"),
 ("E9", "E", "omission om_cmyo removed (undefined criterion silently dropped)", "ANCHOR",
  lambda d: d["requirements"].remove(rec(d, "om_cmyo")), "om_cmyo: 0 records"),
]
CONTROLS = [("truth: A5 slash", "A5", "TRUTH"), ("numeric: D5", "D5", "NUMERIC"), ("existence: D1", "D1", "EXIST")]


def changed_fields(a, b):
    ra, rb = {r["id"]: r for r in a["requirements"]}, {r["id"]: r for r in b["requirements"]}
    out = [k for k in sorted(set(a) | set(b)) if k != "requirements" and a.get(k) != b.get(k)]
    for i in sorted(set(ra) | set(rb)):
        if i not in ra or i not in rb:
            out.append(f"{i} {'added' if i in rb else 'removed'}")
        else:
            out += [f"{i}.{k}" for k in sorted(set(ra[i]) | set(rb[i])) if ra[i].get(k) != rb[i].get(k)]
    return out


# Verifier-weakening controls: (label, source substitutions, fault ids, output the weakened copy must show).
# Search strings must not also occur in this table (each must match the source exactly once).
WEAKEN = [
 ("7 asserted-timing check removed (call deleted): D10 escapes", [("    v_asserted(recs, ids, by, P)\n", "")], "D10",
  ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("8 asserted-timing check weakened to 'expected window appears somewhere in the statement': D12 escapes",
  [("        elif len(got) > 1" ":\n", "        elif len(got) > 1 and want not in r[\"statement\"]:\n")], "D12",
  ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("9 event-binding check removed (call deleted): E3 escapes", [("    v_binding(recs, ids, by, P)\n", "")], "E3",
  ["| NO", "RESULT: FAIL"]),
 ("10 decided non-refinement list emptied and the cross-population edge accepted: C3 escapes",
  [("NOT_REFINES = [(\"lab206\"", "NOT_REFINES = [] and [(\"lab206\""), ("(\"ev829\", \"t294\"),\n]", "(\"ev829\", \"t294\"), (\"ft652\", \"vb645\"),\n]")],
  "C3", ["missing refines ft652 -> vb645", "| NO", "RESULT: FAIL"]),
]


def run_fault(d, fid, grp, what, cat, mut, ev):
    m = copy.deepcopy(d); before = json.dumps(m, sort_keys=True)
    try:
        claims = mut(m)
    except Exception as e:  # a broken setup is never a detection
        print(f"{fid} {grp} {what} | SETUP ERROR {type(e).__name__}: {e} | NO"); return False
    claims = claims if isinstance(claims, dict) else None
    if json.dumps(m, sort_keys=True) == before and not claims:
        print(f"{fid} {grp} {what} | mutation had no effect | NO"); return False
    try:
        st2, codes2 = checker(m)
        probs = verify(m, claims)
    except Exception as e:
        print(f"{fid} {grp} {what} | CRASH {type(e).__name__}: {e} | NO"); return False
    cats = sorted({c for c, _ in probs})
    hit = [msg for c, msg in probs if c == cat and (ev is None or ev in msg)]
    print(f"{fid} {grp} {what} | {cat} | checker {st2} {codes2} | {cats} | {'yes' if hit else 'NO'}")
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

    m = copy.deepcopy(d); m["requirements"].remove(rec(m, "ut577"))
    expect("1 missing expected record (ut577 deleted)", verify(m), "ANCHOR", "ut577: 0 records")
    m = copy.deepcopy(d); drop_rel(m, "lud", "alternative-to"); add_rel(m, "lud", "alternative-to", "s517")
    expect("2 incorrect relationship target (lud alternative-to s517)", verify(m), "ALT", "unexpected alternative-to lud -> s517")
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
    m = copy.deepcopy(d); cond(m, "cs538", "existing epidural", text="xyz")
    expect("4a invalid oracle input (unmapped condition text)", verify(m), "TRUTH", "no concept for condition 'xyz'")
    m = copy.deepcopy(d); rec(m, "cs537")["logic"] = "c1 and and c3"
    expect("4b invalid oracle input (malformed logic)", verify(m), "TRUTH", "cs537")
    saved = SPEC["REFINES"]
    SPEC["REFINES"] = [e for e in saved if e != ("d495", "d494")]
    try:
        expect("5 removed required expectation (d495 -> d494 dropped from the spec)", verify(d), "REFINES", "unexpected refines d495 -> d494")
    finally:
        SPEC["REFINES"] = saved
    SPEC["CASES"] = [c if c[0] != "T4" else (c[0], c[1], c[2], c[3], [T, T, F, F]) for c in CASES]
    try:
        expect("6 deliberately incorrect expected result (T4: reading B claimed to apply)", verify(d), "TRUTH", "T4 low")
    finally:
        SPEC["CASES"] = None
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


def main():
    import hashlib
    if hashlib.sha256(open(SOURCE, "rb").read()).hexdigest() != SOURCE_SHA:
        print("source SHA mismatch"); sys.exit(2)
    d = json.load(open(RECORDS, encoding="utf-8"))
    bad = 0
    st, codes = checker(d); probs = verify(d)
    print(f"positive control (records under test): checker {st} {codes}; semantic problems {len(probs)}")
    for p in probs:
        print("   ", p)
    bad += st != "pass" or bool(probs)
    IDS.update(locate(d["requirements"], []))
    if "--fault-ids" in sys.argv:
        ids = sys.argv[sys.argv.index("--fault-ids") + 1].split(",")
        sel = [f for f in FAULTS if f[0] in ids]
        bad += len(sel) != len(ids)
        for f in sel:
            bad += not run_fault(d, *f)
        print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
        sys.exit(1 if bad else 0)
    print(f"anchors {len(A)}; truth cases {len(CASES) + len(CLASSIFY)}; numeric rows {sum(len(r) for *_, r in NUMERIC + NUM_TIMING)}; "
          f"timing {len(TIMING)}; asserted-timing rows {len(ASSERTED)}; refines inventory {len(REFINES)}; decided non-refinements "
          f"{len(NOT_REFINES)}; action rows {len(VERBS)}; qualifier rows {len(QUAL)}; binding rows {len(BINDING)}; faults {len(FAULTS)}")
    fmap = {f[0]: f for f in FAULTS}
    for label, fid, cat in CONTROLS:
        m = copy.deepcopy(d); fmap[fid][4](m); cats = {c for c, _ in verify(m)}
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
    print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
    sys.exit(1 if bad else 0)


main()
```

## 27. Repair 1 (2026-12-20)

Repair of the [independent review](../../reviews/K1b/K1b.6.md) at `bbf218b` (changes-requested F1–F4, optional O1) of the submission `82ef062`. The claim is `29f1147`, with base `bbf218b0d2496bd1cce1d0d70fc909ea25ff24c7`. Sections 1–26 are the submission, kept as historical evidence. Where this section supersedes one of their conclusions, it says so (§27.12). §13 and §14 (the original predictions, `5d79eaa`) are unchanged.

§27.1–§27.9 were committed **before any record changed**. They hold the reproduction of each finding and the repair expectations, derived from the pinned source and PROTOCOL r3, not from repaired records. Corrections to them, if any, go in §27.13; the text above it stays as committed.

### 27.1 Findings reproduced at 82ef062 (scratch copies)

| Finding | Mutation of a scratch copy of the submitted records | Checker | Submitted §26 verifier |
|---|---|---|---|
| F1 | the `repeated-assessment` tag moved from R202 (580) to R286 (821); total stays 20 | pass | **pass** (0 semantic problems): membership not checked |
| F2 | `follows` R212→R178 and R198→R199/R200/R202/R204 removed, with `conditional-follow-up` on R212 and R198 | pass | fail, 8 problems: the old FOLLOWS inventory demands the unsupported links |
| F3 | `depends-on` R116→R152, R156→R150/R152 removed, with `dependent-decisions` | pass | fail, 5 problems: the old DEP inventory demands them |
| F4 | coverage of line 482 | segment 474–487 `excluded` (`rationale-evidence`); no record cites 482 | not checked |

### 27.2 F1 — repeated-assessment: expected exact membership (source-derived)

**Rule (PROTOCOL §7.11).** A requirement qualifies when it asks for an assessment, observation or test to **recur or continue over a period**:
- serial or scheduled assessments;
- continuous or ongoing monitoring;
- surveillance over a stated period;
- a repeat of an earlier assessment of the plan. §7.11 includes "repeat screening at 36–37 weeks" and "re-check on readmission".

It does not qualify for:
- repeated treatment doses, which are excluded expressly;
- a single assessment at a time point that repeats nothing;
- a check or confirmation of an existing result or capability, which performs no assessment again;
- the start of monitoring, documentation, education or device placement.

Each decision below rests on what the action asks for, never on a word alone. Old IDs are the submission's; new IDs follow the crosswalk in §27.6.

**Included (32 records).**

| Old ID (new) | Line | Source evidence | Reason | Status |
|---|---|---|---|---|
| R039 | 173 | "Third trimester reassessment" (28–32 weeks) | re-assessment: the ultrasound assessment of 18–22 weeks done again | **added** |
| R041 | 175 | "Repeat PAS evaluation if initially concerning" | repeat of the initial PAS screening (163) | kept |
| R046 | 191 | "Non-stress testing weekly or biweekly" | scheduled recurring test | kept |
| R050 | 206 | "Each Trimester: CBC" | test recurring each trimester | kept |
| R051 | 207 | "Each Trimester: Blood type and antibody screen" | test recurring each trimester | kept |
| R052 | 210 | "Type and screen update" (36–37 weeks) | repeat of the type and screen so that it is current | **added** |
| R065 | 248 | "Continuous monitoring required when in labor" | continuous observation through labor | kept |
| R075 | 274 | "Close surveillance in third trimester" | surveillance over a stated period | kept |
| R111 | 346 | "Required throughout labor" (continuous EFM) | continuous observation through labor | kept |
| R114 | 356 | "Vital signs every 1-2 hours" | scheduled recurring assessment | kept |
| R115 | 356 | "(more frequently if abnormal)" | the recurrence made more frequent | kept |
| R116 | 357 | "Pain assessment" under "Maternal Monitoring:" (355) in "LABOR MONITORING REQUIREMENTS" (342) | the source presents it as monitoring through labor, beside vital signs every 1–2 hours | kept |
| R117 | 358 | "Abdominal examination for tenderness" (same label) | as R116 | kept |
| R118 | 359 | "Vaginal bleeding assessment" (same label) | as R116 | kept |
| R119 | 360 | "Uterine activity pattern monitoring" | ongoing monitoring through labor | kept |
| R136 | 409 | "Enhanced surveillance if used" | surveillance continuing after dinoprostone use | **added** |
| R139 | 425 | "Cervical examinations every 2-4 hours" | scheduled recurring examination | kept |
| R147 | 443 | "Continue EFM during transport" | monitoring continued over the transport period | **added** |
| R173 (R314) | 518 | "Vital signs q5min minimum" | scheduled recurring assessment | kept |
| R177 (R318) | 525 | "Up to 2L rapidly (then reassess)" | re-assessment after the bolus (a re-check) | **added** |
| R213 (R354) | 603 | "Serial hemoglobin q4-6h × 24h" | serial test | kept |
| R214 (R355) | 604 | "Coagulation panel monitoring" (immediate postoperative) | the panel monitored, i.e. tested serially, over the period | **added** |
| R215 (R356) | 605 | "Urine output monitoring (Foley to remain)" | continuous observation | **added** |
| R216 (R357) | 606 | "Vital signs q15min × 4h, then q1h × 24h" | scheduled recurring assessment | kept |
| R229 (R370) | 645 | "Monitor for bleeding" (after successful VBAC) | ongoing observation postpartum | **added** |
| R230 (R371) | 646 | "Endometritis surveillance" | ongoing surveillance postpartum | **added** |
| R232 (R373) | 652 | "Enhanced PPH monitoring" | ongoing observation postpartum | **added** |
| R234 (R375) | 653 | "Endometritis … surveillance" | ongoing surveillance postpartum | **added** |
| R241 (R382) | 661 | "… infection surveillance" | ongoing surveillance postpartum | **added** |
| R244 (R385) | 666 | "Serial lab monitoring until stable" | serial testing until a state is reached | kept |
| R260 (R401) | 708 | "Enhanced surveillance in next pregnancy" | surveillance over the next pregnancy | **added** |
| R286 (R427) | 821 | "Continuous electronic fetal monitoring required during TOLAC" | continuous observation (as R065 and R111) | **added (F1)** |

**Excluded (examined; expected without the tag).**

| Old ID (new) | Line | Source evidence | Reason (§7.11) |
|---|---|---|---|
| R202 (R343) | 580 | "Carboprost (Hemabate) 250mcg IM q15-90min (max 8 doses)" | repeated **treatment** doses: excluded expressly (**removed, F1**) |
| R206 (R347) | 587 | "may repeat once" (tranexamic acid) | repeated **treatment** dose (**removed, F1**) |
| R199, R200, R204, R205 (R340, R341, R345, R346) | 575–588 | uterotonic and TXA doses | treatment |
| R166, R174, R175, R176, R217 (R307, R315, R316, R317, R358); R072, R073; R233 (R374) | 512–607; 268–269; 653 | oxygen, terbutaline, crystalloid, DVT prophylaxis, steroids, endometritis prophylaxis | treatment |
| R010–R017, R026 | 46–55, 96 | initial examinations, initial labs, calculator | single assessment at a time point |
| R032–R038, R040 | 154–169, 174 | single ultrasound items at 11–14, 18–22 and 28–32 weeks | single assessment at a time point; no repeat stated |
| R047 | 192 | "Biophysical profile if indicated" | no recurrence stated |
| R053, R055, R056 | 211, 214, 215 | crossmatch consideration; Kleihauer-Betke test availability; coagulation panel if PAS suspected | single test |
| R141, R148 | 427, 444 | "Assess for arrest disorders"; "Anesthesia assessment (epidural top-up vs general)" | single assessment for a decision |
| R156, R165, R168, R169 (R297, R306, R309, R310) | 498, 511–515 | recognize warning signs; ABCDE assessments | single assessment |
| R183–R186, R194–R196 (R324–R327, R335–R337) | 531, 540–548 | step-3 labs; intraoperative assessment | single |
| R218 (R359) | 612 | "Assess for HIE, birth trauma, need for therapeutic hypothermia" | one assessment; its label "Neonatal Outcomes Monitoring" heads outcome statistics (610–611), not a monitoring instruction |
| R237 (R378), R265–R268 (R406–R409) | 656, 721–723 | "Assess for wound complications"; postpartum-visit assessments and screening | single assessment at a time point |
| R088–R093, R095–R097, R099, R100, R104, R106, R110 | 305–340 | checklist confirmations; "type and screen verification"; "Confirm TOLAC eligibility" | check of an existing result or capability, not an assessment done again |
| R107, R108 | 336–338 | "continuous electronic fetal monitoring initiation"; "External monitoring acceptable" | the **start** of monitoring, and a permitted technique. Continuation is required by R065, R111, R147 and R286 |
| R140, R048, R219–R227 (R360–R368) | 426, 193, 622–630 | partogram documentation; patient education; rupture documentation | documentation or education, not assessment |
| R187 (R328) | 532 | "Foley catheter (monitor urine output, bladder decompression)" | the action is catheter placement; monitoring is its stated purpose. The monitoring instruction is 605 (R215) |

Expected `repeated-assessment` total: **32** (20 − 2 + 14).

**Timing (§6.5, checked separately).**
- R202's "q15-90min" is the interval between treatment doses. That is a time constraint on the action, like §6.5's "every 4 hours until delivery". **Expected: `actionTiming` "q15-90min"** (citation 580), so the record gains `temporal-conditions`.
- R202's "(max 8 doses)" is a repeat count, not a time interval. It stays in the statement as action content.
- R206's "may repeat once" is a repeat count with no interval: **no `actionTiming`**, and no temporal pattern.
- R205's "over 10 minutes" (infusion duration) stays action content. Its `actionTiming` "within 3 hours of delivery" is unchanged.
- No other treatment record carries an interval. "wide open" (575) is a rate and stays technique.
- Expected `temporal-conditions`: 182 + 1 (R202) = **183**.

### 27.3 F2 — follows: audit of all 13 submitted pairs

**Rule (§§7.10, 8.1).** A `follows` edge is recorded when all three hold:
- the consumer is triggered by the outcome or occurrence of an earlier action of the plan (a result, the course of a treatment, a change during it);
- the source identifies **that specific earlier action**;
- the edge runs later → earlier.

The following are not producers:
- a guard about prior treatment history that names only a treatment category;
- a protocol activated, read as the actions it may lead to;
- a record that shares a term with the trigger.

| Consumer (lines) | Producer (lines) | Triggering occurrence or outcome | Evidence that this producer is the earlier action | Direction | Expected |
|---|---|---|---|---|---|
| R041 (175) | R038 (163–169) | "if initially concerning": the result of the initial PAS evaluation | "initially" refers to the "Initial PAS screening" item (163), the only initial PAS evaluation | 175 repeats the 163 evaluation, later in pregnancy | **retain** |
| R115 (356) | R114 (356) | "if abnormal": the result of the vital-sign monitoring | the same item: "Vital signs every 1-2 hours (more frequently if abnormal)" | the abnormal reading comes from the R114 measurements | **retain** |
| R127 (387) | R126 (384–386) | "when spontaneously expelled" / "after 12-24 hours": the course of the balloon | 387 is a bullet of the "Transcervical Foley catheter balloon" block (383–387); the object of "Remove" is that balloon | removal ends the placement | **retain** |
| R133 (401) | R130 (395) | "if rupture suspected": a change during the infusion; the action discontinues it | 401 is a bullet of the "Oxytocin (Pitocin):" block (394–401), whose 395 permits induction | the infusion is started (395) before it is discontinued (401) | **retain** |
| R133 (401) | R131 (395) | as above | the same block; 395 permits augmentation | as above | **retain** |
| R136 (409) | R135 (408) | "if used": the occurrence of dinoprostone use | 409 follows 408 "Use only if …" in the "Dinoprostone" block (406–409); R135 is the record whose action is the use (R134 discourages it) | surveillance after use | **retain** |
| R177 (525) | R175 (524–525) | "(then reassess)": after the bolus | the same item "Crystalloid resuscitation: … Up to 2L rapidly (then reassess)"; "then" sequences the reassessment after that bolus | after | **retain** |
| R177 (525) | R176 (524–525) | as above (normal-saline alternative of the same bolus) | as above | after | **retain** |
| R212 (602) | R178 (526) | "if massive transfusion or hemodynamic instability" | R178 **activates a protocol**. Activation without transfusion and without instability satisfies neither trigger, and nothing identifies an R178 occurrence as the "massive transfusion". The transfusion steps (527–530) are not named either: "massive transfusion" is a patient state | — | **remove**; no replacement |
| R198 (563) | R199 (575–576) | "Intractable hemorrhage despite uterotonics": history of uterotonics given, a **category** | step 5 (562–570) names no agent. The step-6 regimen entries (575–584) come later in the source and are not identified as the uterotonics given before the step-5 decision | not established | **remove** |
| R198 (563) | R200 (577) | as above | as above | — | **remove** |
| R198 (563) | R202 (580) | as above | as above | — | **remove** |
| R198 (563) | R204 (583–584) | as above | as above | — | **remove** |

- R198 keeps its guards: c3 "intractable hemorrhage", c4 "uterotonics given" (`earlier-action`), c12 "resuscitation given" (`earlier-action`), and every reading's logic. "despite uterotonics" is now treated exactly like "despite resuscitation" in the submission: an earlier-action condition only. `completion-of-earlier-actions` stays.
- R212 keeps c1–c4 and the logic `c1 and c2 and (c3 or c4)` unchanged.
- **No missing producer was found.** Candidates examined and not recorded:
  - 607 "when hemostasis achieved" names no specific technique;
  - 605 "Foley to remain" is action content, not a trigger;
  - R172 "DISCONTINUE OXYTOCIN" (517) is already `refines` R133.
- Expected `follows`: **8** edges.
- Expected `conditional-follow-up`: exactly **R041, R115, R127, R133, R136, R177 (R318)**, i.e. 6 records (from 8).

### 27.4 F3 — depends-on: audit of all 10 submitted pairs

**Rule (§§7.7, 8.1).** An edge is recorded only when a **consumer condition** names the classification, definition or decision that the producer states. A shared term, a related subject or a mention inside the action text is not enough. An instruction to recognise, check, confirm or distinguish something has that thing as the content of its action, not as a condition. Checking for a classification does not require that it has been established.

| Consumer | Consumer condition | Producer | Producer result | Evidence that the condition reads it | Expected |
|---|---|---|---|---|---|
| R022 (67) | c1 "moderate risk" | R021 (67–72) | MODERATE RISK classification | the label itself: "MODERATE RISK (Requires Enhanced Counseling)". The condition is the classification R021 defines | **retain** |
| R024 (74) | c1 "high risk" | R023 (74–78) | HIGH RISK classification | the label "HIGH RISK (Relative Contraindications)" | **retain** |
| R145 (434–439) | c8 "signs of uterine rupture" | R152 (465–472) | maternal signs of rupture | 439 names the signs of rupture as an indicator; 6.1 defines them (465 "MATERNAL SIGNS") | **retain** (review's valid example) |
| R145 (434–439) | c8 | R150 (456–458) | FHR abnormality as the primary indicator, "May be ONLY sign" | 6.1 defines the FHR abnormality as a sign (458) | **retain** |
| R088 (305) | c1 "TOLAC proceeding (checklist heading)" only | R025 (80–88) | absolute contraindications | "no absolute contraindications" is the **content of the check** ("Patient meets eligibility criteria …"). No condition reads R025; R088 is a check performed whatever the result | **remove** |
| R116 (357) | c1 stage-5 heading only | R152 | maternal signs | "distinguish labor pain from rupture signs" is the content of the assessment; no condition reads R152 (review F3) | **remove** |
| R156 (498) | c1 stage-6 heading only | R150 | FHR primary indicator | "Recognize warning signs" is the content of the action (review F3) | **remove** |
| R156 (498) | c1 | R152 | maternal signs | as above | **remove** |
| R133 (401) | c2 "rupture suspected" | R113 (348–353) | "Patterns concerning for rupture" (an FHR pattern list) | "suspected" names a clinical state, not the category R113 defines. Suspicion may also arise from maternal signs (R152), which were never linked. Nothing at 401 refers to 348–353; the link rested on a related term ("concerning" / "suspicion") | **remove** (additional, found by this audit) |
| R133 (401) | c2 | R151 (459–463) | "High suspicion patterns" | as above: a related label, not the condition's category | **remove** (additional) |

- **Contrast.** R145's c8 names the very category 6.1 defines ("signs of uterine rupture"). R133's c2 names a state, suspicion, whose criteria the source never ties to a list. No condition is added anywhere to keep an edge.
- **No missing producer was found.** Examined and not recorded:
  - 211/319 "high (PAS) risk", which are undefined (omissions R054, R098);
  - 196/197 "high-risk features";
  - 333 "TOLAC eligibility", whose referent is open (§14.5);
  - stability conditions, which are clinical observations.
- Expected `depends-on`: **4** edges (R022→R021, R024→R023, R145→R152, R145→R150).
- Expected `dependent-decisions`: exactly **R022, R024, R145**, i.e. 3 records (from 7).
- Every other field of R088, R116, R133 and R156 is unchanged; only the edge and the derived pattern go.

### 27.5 F4 — line 482

**Source.**
- 474 "Rupture Risk by Scenario:" heads a two-column table, "Clinical Scenario" against "Rupture Risk" (476).
- Row 482 is "Misoprostol (contraindicated)" with "Up to 5.6%".
- The other rows name labor scenarios (spontaneous labor, oxytocin induction and augmentation, prostaglandin plus oxytocin), scar types and the elective-repeat baseline. None of them carries active wording.

**Expected record** (new ID **R294**, §27.6):

| Field | Expected | Basis |
|---|---|---|
| citation | 482–482, excerpt "Misoprostol (contraindicated)" | the occurrence. The statistic "Up to 5.6%" is not part of it |
| section | 474 "Rupture Risk by Scenario:" | nearest heading (§5.3) |
| statement | misoprostol is contraindicated, as a row of the rupture-risk table, with no use stated; no statistic, "at term", "induction" or TOLAC | the row's own words |
| modality / cue | `prohibited` / "contraindicated" | §4 (as R284 at 817) |
| provenance | explicit | |
| conditions | **none** | §14.1 convention 2: 6.1 records take rupture as their subject and do not inherit the stage-6 status. The row states no situation. "at term" (415), "for induction" (415, 803, 817) and "scarred uterus" (817) belong to other occurrences and are **not imported** |
| ambiguity | one non-structural `reference`: which use the row's "Misoprostol" names. (a) misoprostol as a labor scenario, since the other rows are labor-management scenarios; (b) misoprostol in any use, since the row states none. The readings change no condition | §9 |
| relations | **none** | below |
| patterns | none | none derivable |

**Relation judgment (exact wording).**

| Line | Occurrence | Expected relation from 482 |
|---|---|---|
| 415 | "CONTRAINDICATED for induction at term" | Not `restates`: 482 lacks "at term" and "for induction", so its scope is not equal to or a subset of 415's. `refines` holds only under reading (a), where the action is the same (misoprostol in labor). Under (b) the action is broader, so it is not the same action. Relations are common to all readings (§7.17), so the edge is **not recorded and is described** (precedent: R293 → R068, §15 X8 of the submission) |
| 803 | "CONTRAINDICATED for induction" (R280) | as 415: reading-dependent, not recorded |
| 817 | "contraindicated for induction in scarred uterus" (R284) | as 415: reading-dependent, not recorded |
| 418 / 803 | "May be used for postpartum hemorrhage management only" (R138), "PPH only" (R279) | under (b), a prohibition against a permission. Declining satisfies both, so no conflict |
| 583 | "Misoprostol 800-1000mcg rectally" (R204, step 6, instructed) | under (b), a literal incompatibility in the rupture-hemorrhage situation; under (a), none. A **reading-dependent tension**, described in the notes and as finding F8, not `conflicts-with` |

**Coverage.**
- 474–487 changes from `excluded` (`rationale-evidence`) to `analyzed`, keeping its boundaries.
- The statistics on 478–486 stay unrecorded (§2, background inside an analyzed segment).
- Expected coverage: analyzed **750** lines, excluded **145** (from 736 / 159). Segment count unchanged (23).

**Every excluded segment, reconciled.**

| Segment | Reason | Active wording found |
|---|---|---|
| 1–5 | title-metadata | none |
| 6–14 | background | none: overview prose (8–11) and statistics (13–14) |
| 38–42 | terminology-reference | none: code names |
| 474–487 | rationale-evidence | **yes, 482: now analyzed** |
| 488–490 | terminology-reference | none: codes |
| 632–636 | terminology-reference | none: CPT codes |
| 743–797 | terminology-reference | none. Code descriptors such as "Maternal care for …" and 787 "Office visits for counseling" name billing codes, not instructions |
| 833–891 | reference-list | none. 866 "Myomectomy Considerations:" heads a group of citations |
| 892–895 | title-metadata | none |

Inside analyzed segments, the lines that no record, condition, cue or timing cites and that carry directive-like words are 279, 615 and 709 (statistics), 649 (CPT line), and 381 "ACCEPTABLE METHODS:" and 412 "CONTRAINDICATED:". The last two are labels whose cue reaches the items by position (§14.1 convention 3; those items are `interpretation`). No other omission of this class exists.

### 27.6 ID crosswalk (expected)

IDs must increase in file order, and retired IDs are never reused (checker E-ID; K1b.1 repair precedent). The new record sits between R153 (470) and R154 (494), so the 140 records R154–R293 move to fresh IDs:
- **old Rn → new R(n+141)** for 154 ≤ n ≤ 293 (R154 → R295 … R293 → R434);
- **new record R294**;
- R001–R153 keep their IDs.

Every relation target and every `UTSURG-Rnnn` mention in notes and descriptions is mapped through the crosswalk. That includes the bare "R189" in one note. No other field changes except as listed in §27.8.

### 27.7 O1 — conditional checklist satisfaction (expected analysis and controls)

**What R094 represents.**
- Under reading (b), R094 ("proceed only when every item holds") conjoins six `prerequisite` conditions.
- Three keep the item's own conditional words:
  - c3 "blood type and screen current (<72 hours if high risk)";
  - c4 "crossmatch if PAS suspected (4-6 units minimum)";
  - c6 "neonatology notified if <39 weeks".
- Each condition is one atom: the checklist item as written holds, or does not.
- §6.4 admits connectives only from stated words, counts and fixed rules; "if" is none of these, and §6.1 has no role for "the applicability of a prerequisite". So r3 does **not** decompose an item into applicability and completion, and this repair does not either (no private rule).

**What it therefore captures, and what it does not.**

| Situation (item c4; c6 is analogous) | Atom value (from the item's words) | Distinguished by |
|---|---|---|
| 1. applicable and completed (PAS suspected, crossmatch done) | true | value only |
| 2. applicable and incomplete (PAS suspected, no crossmatch) | **false** | value: distinguishes 2 from 1 and 3 |
| 3. not applicable (no PAS suspicion; no crossmatch) | true, because an "if" item imposes nothing when its condition fails | **not** by R094's logic: 1 and 3 have the same value. They differ in the atom text and in the separate record **R100** (crossmatch, indication "PAS suspected"), which applies in 1 and not in 3 |
| 4. applicability unresolved (PAS suspicion unknown) | no value | not representable: the logic is two-valued, and the source states nothing for this case. Not a source requirement, so nothing is missing |

- **Validity window.** c3's "<72 hours if high risk" is checked against the separate record R099 (`actionTiming` "<72 hours", indication "high risk"):
  - high risk, 48 h old → holds;
  - high risk, 80 h old → fails.
- For a patient who is not high risk, "current" has no stated meaning: omission R098 (`about` R097). The atom's value is then not settled by the source.

**Expected contrasting controls.** R094 classified per reading (a, b); the other items hold; atom values are hand-written from the item words.

| # | Scenario | c4 | c6 | Expected [a, b] |
|---|---|---|---|---|
| O1-1 | no PAS suspicion, ≥39 weeks, no crossmatch, no notification | T | T | [absent, met] |
| O1-2 | PAS suspected, <39 weeks, neither done | F | F | [absent, unmet] |
| O1-3 | PAS suspected, <39 weeks, both done | T | T | [absent, met] |
| O1-4 | PAS suspected and crossmatched; ≥39 weeks, no notification | T | T | [absent, met] |
| O1-5 | PAS suspected, not crossmatched; <39 weeks, notified | F | T | [absent, unmet] |
| O1-6 | no PAS suspicion; <39 weeks, not notified | T | F | [absent, unmet] |
| O1-7 (window) | high risk, type and screen 80 h old | c3 F | — | [absent, unmet] |

Companion truth rows:
- R100 applies with PAS suspected and not without it;
- R102 applies <39 weeks and not ≥39;
- R099 applies with high risk and not without it.

Atom-text checks: c3/c4/c6 keep "<72 hours if high risk", "if PAS suspected" and "if <39 weeks". The absent reading (a) stays.

**Conclusion expected.** The representation is adequate for this source:
- every source-stated outcome (situations 1–3, and the window) gets the right value;
- the reason a true item is true is kept in the atom text and in R099/R100/R102.

It is reported as methodology observation M5, a K1c source feature: "conditional item inside a checklist prerequisite". It is not a blocker: no source meaning is lost.

### 27.8 Expected change set and counts

**Record changes (old IDs).**
- R202: `repeated-assessment` removed; `actionTiming` q15-90min added; `temporal-conditions` added; note.
- R206: `repeated-assessment` removed; note.
- 14 records gain `repeated-assessment` (§27.2).
- R212: `follows` R178 removed, `conditional-follow-up` removed, note.
- R198: four `follows` removed, `conditional-follow-up` removed, note.
- R088, R116, R156: `depends-on` removed, `dependent-decisions` removed, note.
- R133: two `depends-on` and `dependent-decisions` removed, note.
- New R294.
- Coverage 474–487 → analyzed.
- Crosswalk (§27.6).
- No condition, logic, ambiguity reading, statement (apart from R294), modality or provenance of an existing record changes.

| Measure | 82ef062 | Expected |
|---|---|---|
| records / distinct | 293 / 291 | 294 / 292 |
| conditions / groups / modalitySource | 525 / 55 / 54 | 525 / 55 / 54 |
| record provenance | explicit 278, interpretation 9, unstated-clinical 6 | explicit 279, 9, 6 |
| ambiguities (structural) | 131 (24); reference 100 | 132 (24); reference 101 |
| absent / unconditional readings | 4 / 2 | 4 / 2 |
| repeated-assessment | 20 | 32 |
| temporal-conditions | 182 | 183 |
| conditional-follow-up | 8 | 6 |
| dependent-decisions | 7 | 3 |
| other patterns and reading-dependent patterns | — | unchanged |
| relations | 73: refines 32, restates 2, alternative-to 6, follows 13, depends-on 10, exception-to 2, about 8 | 62: follows 8, depends-on 4, others unchanged |
| coverage | 736 analyzed / 159 excluded | 750 / 145 |

### 27.9 Expected verifier extension (k1b6-verify-r1)

- **New exact assertions.** All membership checks are by anchor; no expectation is computed from the records:
  - `repeated-assessment` membership: 32 in, every examined exclusion out;
  - `conditional-follow-up` and `dependent-decisions` membership;
  - every `follows` / `depends-on` pair, with its basis (consumer condition text) and direction;
  - guard texts and roles of R198/R212;
  - the timing rows for R202 and R206;
  - the line-482 record, its coverage and its relations;
  - the exact coverage partition;
  - the O1 rows.
- **Original faults.**
  - B4 ("hyst loses follows ut583") and B6 ("oxy401 loses depends-on fhr459") become invalid, because their edges are now unsupported. They are replaced by equivalent missing-valid-edge faults (reas loses follows ns; fail loses depends-on fhr456).
  - E7 claims `conditional-follow-up` = 8, the follows edge count after repair, with the same purpose.
  - The other 60 keep their mutation and purpose.
- **New faults**, one at a time on temporary copies:
  - same-total repeated-assessment swaps (R202↔R286; R229↔R107);
  - repeat-dose timing faults;
  - reintroduction of each unsupported follows and depends-on;
  - reversed, removed and substituted edges;
  - lost guards;
  - an added eligibility condition that keeps an edge;
  - same-count replacements for follows and depends-on;
  - line 482: re-excluded, lost under a merged analyzed segment, statistic treated as instruction, "at term" imported, restates/refines asserted, a related record dropped;
  - O1 atom and applicability faults.
- **Weakening controls** for the new checks, on temporary copies of the verifier's own source.

### 27.10 Repair results and reconciliation against 82ef062

Records were edited after §27.1–§27.9 had been committed (`83feb5f`). The edit implements §27.8 exactly. The reconciliation compares the submission (`git show 82ef062:…json`, IDs mapped through the crosswalk) with the repaired file, field by field.

**Change set (as applied).**
- **Added:** R294 (482). **Removed:** none.
- **Changed records:** 22. Every field listed is the only field changed in that record:

| Old ID (new) | Fields changed | Why |
|---|---|---|
| R039, R052, R136, R147 | patterns | `repeated-assessment` added (F1, §27.2) |
| R177 (R318) | patterns | `repeated-assessment` added (F1) |
| R214, R215, R229, R230, R232, R234, R241, R260 (R355, R356, R370, R371, R373, R375, R382, R401) | patterns | `repeated-assessment` added (F1) |
| R286 (R427) | notes, patterns | `repeated-assessment` added (F1, the review's example) |
| R202 (R343) | actionTiming, notes, patterns | `actionTiming` "q15-90min" (580) added; `repeated-assessment` → `temporal-conditions` (F1) |
| R206 (R347) | notes, patterns | `repeated-assessment` removed; no timing (F1) |
| R198 (R339) | notes, patterns, relations | four `follows` removed; `conditional-follow-up` removed (F2) |
| R212 (R353) | notes, patterns, relations | `follows` R178 (R319) removed; `conditional-follow-up` removed (F2) |
| R088, R116, R156 (R297) | notes, patterns, relations | `depends-on` removed; `dependent-decisions` removed (F3) |
| R133 | notes, patterns, relations | `depends-on` R113 and R151 removed; `dependent-decisions` removed (F3, additional defect) |

- **Coverage:** one segment changed: 474–487 `excluded` (`rationale-evidence`) → `analyzed`. Boundaries are unchanged.
- **Groups:** equal.
- **Conditions, logic, ambiguity readings, statements, modality, provenance of existing records:** unchanged.
- **Crosswalk:** applied as §27.6, except the bare "R189" (§27.13 C1).

**Counts.** All values come from the checker summary and the verifier. Every "expected" value is §27.8, committed before the edit.

| Measure | 82ef062 | Expected (§27.8) | Repaired |
|---|---|---|---|
| records / distinct | 293 / 291 | 294 / 292 | 294 / 292 |
| conditions / groups / modalitySource | 525 / 55 / 54 | 525 / 55 / 54 | 525 / 55 / 54 |
| record provenance | explicit 278, interpretation 9, unstated-clinical 6 | 279 / 9 / 6 | 279 / 9 / 6 |
| condition provenance | 519 / 5 / 1 | unchanged | 519 / 5 / 1 |
| ambiguities (structural); reference | 131 (24); 100 | 132 (24); 101 | 132 (24); 101 |
| absent / unconditional readings | 4 / 2 | 4 / 2 | 4 / 2 |
| repeated-assessment | 20 | 32 | 32 |
| temporal-conditions | 182 | 183 | 183 |
| conditional-follow-up | 8 | 6 | 6 |
| dependent-decisions | 7 | 3 | 3 |
| other patterns; reading-dependent patterns | — | unchanged | unchanged |
| relations | 73: refines 32, restates 2, alternative-to 6, follows 13, depends-on 10, exception-to 2, about 8 | 62 | 62: refines 32, restates 2, alternative-to 6, follows 8, depends-on 4, exception-to 2, about 8 |
| coverage analyzed / excluded (segments) | 736 / 159 (23) | 750 / 145 (23) | 750 / 145 (23) |

No measure deviates from the expectations.

**Exact memberships after repair (new IDs, start line).**
- `repeated-assessment` (32): R039@173, R041@175, R046@191, R050@206, R051@207, R052@210, R065@248, R075@274, R111@346, R114@356, R115@356, R116@357, R117@358, R118@359, R119@360, R136@409, R139@425, R147@443, R314@518, R318@525, R354@603, R355@604, R356@605, R357@606, R370@645, R371@646, R373@652, R375@653, R382@661, R385@666, R401@708, R427@821.
- `conditional-follow-up` (6): R041, R115, R127, R133, R136, R318.
- `dependent-decisions` (3): R022, R024, R145.

**Relationship pairs modified (new IDs; justification in §27.3 and §27.4).**

| Pair | Change | Justification |
|---|---|---|
| R353 follows R319 (was R212 → R178) | removed | Protocol activation is not the transfusion or the instability that triggers R353. R353 keeps c1–c4 and `c1 and c2 and (c3 or c4)` |
| R339 follows R340, R341, R343, R345 (was R198 → R199/R200/R202/R204) | removed (4) | "despite uterotonics" names a treatment category. No step-6 regimen entry is identified as the uterotonics given. R339 keeps c3 "intractable hemorrhage", c4 "uterotonics given" and c12 "resuscitation given" as `earlier-action` guards, and its logic in every reading |
| R088 depends-on R025 | removed | "no absolute contraindications" is the content of the eligibility check; no condition reads R025 |
| R116 depends-on R152 | removed | "rupture signs" is the content of the assessment, not a condition |
| R297 depends-on R150, R152 (was R156) | removed (2) | "Recognize warning signs" is the action's content |
| R133 depends-on R113, R151 | removed (2, additional) | "rupture suspected" names a state, not the category either producer defines |
| retained: R041→R038, R115→R114, R127→R126, R133→R130, R133→R131, R136→R135, R318→R316, R318→R317 (follows) | unchanged | §27.3: each trigger names the specific earlier action; direction later → earlier |
| retained: R022→R021, R024→R023, R145→R152, R145→R150 (depends-on) | unchanged | §27.4: consumer conditions c1 "moderate risk", c1 "high risk", c8 "signs of uterine rupture" (twice) name the producer's category |

No relation was added. In particular, R294 has none: every candidate relation is reading-dependent (§27.5).

### 27.11 Verification (repair 1)

**Checker.** `check-records.py` on the repaired file returns `RESULT: pass (0 problems)`, with the summary counts above. The same tool returns pass on every other records file (GBS, hyperthyroidism, GDM, UTI, GERD, CHTN). `--self-test` reports 180/180, `--corpus-hashes` passes, and `check-batches.py --controls` on the repaired file passes all applicable controls.

**Semantic verifier `k1b6-verify-r1` (§27.15).**
- It extends the §26 verifier. Every new expectation is hand-written from the source: anchors by line, excerpt prefix and modality; memberships, pairs, guards and coverage as literal tables. None is computed from the records under test.
- New checks:
  - `v_members`: exact `repeated-assessment`, `conditional-follow-up` and `dependent-decisions` membership, plus 39 examined exclusions;
  - `v_links`: the 5 decided-absent follows and 6 decided-absent depends-on pairs; follows direction; follows trigger (FOLLOW_BASIS); depends-on basis (the consumer condition naming the producer category, present in every reading's logic); guard condition counts, texts, roles and logic fragments for R353, R339, R116, R297, R088 and R133;
  - `v_line482`: the exact 23-segment coverage partition; no record citing a statistic line 474–481/483–487; R294 with no conditions, no relations in or out, the statement words, and one non-structural `reference` ambiguity;
  - `v_checklist`: R094's three conditional items each kept in exactly one `prerequisite` atom;
  - TIMING `ut580` "q15-90min"; NO_TIMING `txa2`; QUAL `ut580` "(max 8 doses)".
- New truth rows: DEP1–DEP5 (checking for a classification applies without it; acting on one needs it) and the O1 rows of §27.7.
- Original faults: 60 keep their mutation and purpose. They were compared line by line with the 82ef062 run: same intended category, same checker result, same detection. B4, B6 and E7 were replaced as §27.9 states, because their edges are now unsupported.
- **Positive controls:** before the fault run, the repaired records give checker pass and semantic problems 0; after the 100 faults, the same.
- **`-O`:** `python3 -I` and `python3 -I -O` produce byte-identical output. The verifier contains no `assert` statement.
- **Reverting each finding** on a scratch copy of the repaired records (the checker passes every one):

| Reverted | Checker | Verifier r1 | Categories reported |
|---|---|---|---|
| F1 (memberships and R343 timing as at 82ef062) | pass | FAIL | COUNT, MEMBER, TEMPORAL |
| F2 (5 follows restored) | pass | FAIL | COUNT, FOLLOWS, MEMBER |
| F3 (8 depends-on restored) | pass | FAIL | COUNT, DEP, MEMBER |
| F4 (474–487 excluded, R294 removed) | pass | FAIL | ANCHOR, COUNT, COVER |
| all four | pass | FAIL | ANCHOR, COUNT, COVER, DEP, FOLLOWS, MEMBER, TEMPORAL |

Run on the submitted 82ef062 records unchanged, the r1 verifier reports 59 problems: MEMBER 24, FOLLOWS 14, DEP 12, COUNT 5, COVER 2, ANCHOR 1, TEMPORAL 1. The §26 verifier passed those records.

**New and replaced faults.** Each runs one at a time on a deep copy. The checker runs on a temporary file and the verifier on the copy. "Reached" means the intended category is among the categories reported **and** the evidence line is the intended assertion's message. All 40 were reached. The mutations were written to keep the record valid where possible, so the semantic check is the one that catches them:
- removing a last relation keeps an empty `relations` list;
- a dropped condition also drops the patterns it supported.

The checker passes 39 of the 40 mutated files. It rejects only O1e (E-AMBIG), which removes an absent reading and so leaves definitive logic beside a structural ambiguity; original fault D2 has the same property. The verifier's own category is reached there too. A fault counts as detected only when a problem of the intended category contains the intended evidence text, so a detection by an unrelated check does not count.

| Fault | Mutation (one at a time, on a deep copy written to a temporary file for the checker) | Intended | Checker | Semantic categories | Actual failure reason (first evidence line) | Reached |
|---|---|---|---|---|---|---|
| B4 | reas loses follows ns (replaces 82ef062 B4: hyst -> ut583, removed in repair 1) | FOLLOWS | pass | [COUNT, FOLLOWS] | missing follows reas -> ns | yes |
| B6 | fail loses depends-on fhr456 (replaces 82ef062 B6: oxy401 -> fhr459, removed in repair 1) | DEP | pass | [COUNT, DEP] | missing depends-on fail -> fhr456 | yes |
| E7 | report conditional-follow-up = 8 records (the follows edge count after repair 1) | COUNT | pass | [COUNT] | report claim rejected (COUNT) | yes |
| F1a | tag moved from ev821 (continuous EFM) to ut580 (treatment doses): total unchanged | MEMBER | pass | [MEMBER] | repeated-assessment: unexpected ut580 | yes |
| F1b | tag moved from vb645 (monitor for bleeding) to adm336 (monitoring initiation): total unchanged | MEMBER | pass | [MEMBER] | repeated-assessment: unexpected adm336 | yes |
| F1c | txa2 'may repeat once' tagged repeated-assessment again | MEMBER | pass | [COUNT, MEMBER] | repeated-assessment: unexpected txa2 | yes |
| F1d | mm358 (monitoring examination) loses the tag | MEMBER | pass | [COUNT, MEMBER] | repeated-assessment: missing mm358 | yes |
| F1e | ut580 dosing interval dropped from actionTiming (pattern adjusted) | TEMPORAL | pass | [COUNT, TEMPORAL] | ut580: actionTiming None, expected 'q15-90min' | yes |
| F1f | txa2 repeat count recorded as actionTiming 'once' (pattern adjusted) | TEMPORAL | pass | [COUNT, TEMPORAL] | txa2: actionTiming 'may repeat once' (a repeat count is not a time) | yes |
| F1g | ut580 statement drops the repeat count '(max 8 doses)' | QUALIFIER | pass | [QUALIFIER] | ut580: statement lost '(max 8 doses)' | yes |
| F2a | po602 follows mtp reintroduced (protocol activation as transfusion) | FOLLOWS | pass | [COUNT, FOLLOWS, MEMBER] | unsupported follows reintroduced: po602 -> mtp | yes |
| F2b | hyst follows the four step-6 regimen entries reintroduced | FOLLOWS | pass | [COUNT, FOLLOWS, MEMBER] | unsupported follows reintroduced: hyst -> ut580 | yes |
| F2c | valid link reversed: mm356a follows mm356b | FOLLOWS | pass | [FOLLOWS, MEMBER] | unexpected follows mm356a -> mm356b | yes |
| F2d | valid link removed: us175 -> us163 (pattern adjusted) | FOLLOWS | pass | [COUNT, FOLLOWS, MEMBER] | missing follows us175 -> us163 | yes |
| F2e | related but unsupported producer substituted: po602 follows mtr529 (1:1:1 ratio) | FOLLOWS | pass | [COUNT, FOLLOWS, MEMBER] | unexpected follows po602 -> mtr529 | yes |
| F2f | guard lost while correcting the link: po602 'massive transfusion' dropped | GUARD | pass | [COUNT, GUARD, TRUTH] | po602: conditions 3, expected 4 | yes |
| F2g | guard lost while correcting the link: hyst 'uterotonics given' dropped | GUARD | pass | [COUNT, GUARD, POLARITY, TRUTH] | hyst: conditions 11, expected 12 | yes |
| F2h | same-count replacement: dino409 -> dino408 swapped for po602 -> mtp | FOLLOWS | pass | [FOLLOWS, MEMBER] | missing follows dino409 -> dino408 | yes |
| F3a | mm357 depends-on sign465 reintroduced (check content as condition) | DEP | pass | [COUNT, DEP, MEMBER] | unsupported depends-on reintroduced: mm357 -> sign465 | yes |
| F3b | s498 depends-on fhr456 and sign465 reintroduced | DEP | pass | [COUNT, DEP, MEMBER] | unsupported depends-on reintroduced: s498 -> fhr456 | yes |
| F3c | ck305 depends-on abs reintroduced (eligibility check) | DEP | pass | [COUNT, DEP, MEMBER] | unsupported depends-on reintroduced: ck305 -> abs | yes |
| F3d | oxy401 depends-on efm348 and fhr459 reintroduced (shared term) | DEP | pass | [COUNT, DEP, MEMBER] | unsupported depends-on reintroduced: oxy401 -> efm348 | yes |
| F3e | valid dependency removed: modc -> mod (pattern adjusted) | DEP | pass | [COUNT, DEP, MEMBER] | missing depends-on modc -> mod | yes |
| F3f | wrong producer substituted: modc depends-on high | DEP | pass | [DEP] | unexpected depends-on modc -> high | yes |
| F3g | eligibility condition added to keep an edge: mm357 'signs of uterine rupture' + depends-on sign465 | GUARD | pass | [COUNT, DEP, GUARD, MEMBER, TRUTH] | mm357: conditions 2, expected 1 | yes |
| F3h | same-count replacement: highrc -> high swapped for mm357 -> sign465 | DEP | pass | [DEP, MEMBER] | missing depends-on highrc -> high | yes |
| F3i | direction reversed: mod depends-on modc | DEP | pass | [DEP, MEMBER] | unexpected depends-on mod -> modc | yes |
| F4a | 474-487 excluded again and the 482 record removed | COVER | pass | [ANCHOR, COUNT, COVER] | coverage partition differs: [(474, 487, 'analyzed', None), (474, 487, 'excluded', 'rationale-evidence')] | yes |
| F4b | 482 record removed while 450-487 stays analyzed (segments merged) | COVER | pass | [ANCHOR, COUNT, COVER] | 482: the misoprostol occurrence is not recorded | yes |
| F4c | statistic treated as part of the instruction (statement adds 'rupture risk up to 5.6%') | SCOPE482 | pass | [SCOPE482] | risk482: statement 'Misoprostol: contraindicated: rupture risk up to 5.6% (row of the rupture-risk-by-scenario table; the row states no use).' | yes |
| F4d | 'at term' imported from 415 as a condition | SCOPE482 | pass | [COUNT, SCOPE482] | risk482: conditions ['at term'] (none stated) | yes |
| F4e | identical scope asserted: risk482 restates miso415 | REFINES | pass | [COUNT, REFINES, SCOPE482] | unexpected restates risk482 -> miso415 | yes |
| F4f | refinement of the 803 label asserted: risk482 refines rx803b | REFINES | pass | [COUNT, REFINES, SCOPE482] | unexpected refines risk482 -> rx803b | yes |
| F4g | related requirement dropped: the 803 misoprostol contraindication record removed | ANCHOR | pass | [ANCHOR, COUNT, REFINES] | rx803b: 0 records at 803-803 with excerpt 'CONTRAINDICATED for induction' (prohibited) | yes |
| F4h | the row's use fixed to one reading (ambiguity removed) | SCOPE482 | pass | [COUNT, SCOPE482] | risk482: ambiguity on the row's use missing or structural | yes |
| O1a | proc316 crossmatch item loses 'if PAS suspected' | CHECKLIST | pass | [CHECKLIST, TRUTH] | proc316: item 'if PAS suspected' not kept in exactly one prerequisite | yes |
| O1b | proc316 neonatology item loses 'if <39 weeks' | CHECKLIST | pass | [CHECKLIST] | proc316: item 'if <39 weeks' not kept in exactly one prerequisite | yes |
| O1c | proc316 type-and-screen item loses its validity window | CHECKLIST | pass | [CHECKLIST] | proc316: item '(<72 hours if high risk)' not kept in exactly one prerequisite | yes |
| O1d | sc320 crossmatch required without PAS suspicion (applicability dropped) | TRUTH | pass | [COUNT, TRUTH] | O1-R100b sc320: [True], expected [False] | yes |
| O1e | proc316 absent reading removed (checklist made to direct the cesarean) | EXIST | fail [E-AMBIG] | [EXIST, TRUTH] | absent readings ['disc_fac', 'fac', 'proc304'] | yes |

**O1 results.** The rows O1-1…O1-8 (R094 classified per reading) and O1-R099a/b, O1-R100a/b, O1-R102a/b (companion records) give the values of §27.7 in the positive control. In every row, reading (a) is `absent`. Under (b), a not-applicable item and a completed item both count as met; an applicable, incomplete item gives `unmet`. Faults O1a–O1c (an item loses its conditional words or its window), O1d (applicability dropped from R100) and O1e (absent reading removed) are each detected in their category.

**Verifier controls (verbatim output, `--faults` run).** Controls 1–10 are the §26 controls, unchanged. Controls 11–15 are new: each edits a temporary copy of the verifier's own source to weaken one repair-1 check, then runs the fault that check exists for. The control passes when that fault escapes (exit 1, "detected: NO").

```text
positive control (records under test): checker pass []; semantic problems 0
anchors 197; truth cases 76; numeric rows 34; timing 20; asserted-timing rows 13; refines inventory 32; decided non-refinements 13; action rows 20; qualifier rows 19; binding rows 12; faults 100
repair 1: membership {'repeated-assessment': 32, 'conditional-follow-up': 6, 'dependent-decisions': 3}; examined exclusions 39; follows 8 (+5 decided absent); depends-on 4 (+6 decided absent); guards 6; coverage segments 23; checklist atoms 3
negative control truth: A5 slash: semantic ['COUNT', 'TRUTH'] -> caught
negative control numeric: D5: semantic ['NUMERIC'] -> caught
negative control existence: D1: semantic ['EXIST', 'TRUTH'] -> caught
verifier control 1 missing expected record (ut577 deleted): fails as intended (ut577: 0 records at 577-577 with excerpt '□ Methylergonovine' (instructed))
verifier control 2 incorrect relationship target (lud alternative-to s517): fails as intended (unexpected alternative-to lud -> s517)
verifier control 3a checker missing (exit 2, no RESULT line): fails as intended (disagree)
verifier control 3b checker says pass but exits 1: fails as intended (disagree)
verifier control 3c checker exits 0 without a RESULT line: fails as intended (disagree)
verifier control 4a invalid oracle input (unmapped condition text): fails as intended (T15c cs538: UTSURG-R333: no concept for condition 'xyz')
verifier control 4b invalid oracle input (malformed logic): fails as intended (T15b cs537: expected an operand, found 'and' in 'c1 and and c3')
verifier control 5 removed required expectation (d495 -> d494 dropped from the spec): fails as intended (unexpected refines d495 -> d494)
verifier control 6 deliberately incorrect expected result (T4: reading B claimed to apply): fails as intended (T4 low: [True, False, False, False], expected [True, True, False, False])
verifier control 7 asserted-timing check removed (call deleted): D10 escapes: fails as intended (exit 1; fault D10 detected: NO)
verifier control 8 asserted-timing check weakened to 'expected window appears somewhere in the statement': D12 escapes: fails as intended (exit 1; fault D12 detected: NO)
verifier control 9 event-binding check removed (call deleted): E3 escapes: fails as intended (exit 1; fault E3 detected: NO)
verifier control 10 decided non-refinement list emptied and the cross-population edge accepted: C3 escapes: fails as intended (exit 1; fault C3 detected: NO; ('REFINES', 'missing refines ft652 -> vb645'))
verifier control 11 exact pattern-membership check removed (call deleted): the same-total swap F1a escapes: fails as intended (exit 1; fault F1a detected: NO)
verifier control 12 follows expectations widened to accept po602 -> mtp: F2a escapes: fails as intended (exit 1; fault F2a detected: NO)
verifier control 13 depends-on expectations widened to accept mm357 -> sign465: F3a escapes: fails as intended (exit 1; fault F3a detected: NO)
verifier control 14 line-482 statement check emptied: the statistic of F4c escapes: fails as intended (exit 1; fault F4c detected: NO)
verifier control 15 checklist atom check removed (call deleted): O1a escapes in its category: fails as intended (exit 1; fault O1a detected: NO)
positive control after faults: checker pass []; semantic problems 0
RESULT: pass
```

**Mechanical checks** (tree with the repair, before commit):
- `check-records.py`: `--corpus-hashes` pass; all 7 records files pass; `--self-test` 180/180.
- `check-batches.py`: `--controls <records>` all applicable controls pass; plain 0 errors; `--self-test` all controls passed; `--lifecycle` all states passed; `--scope K1b.6 bbf218b… HEAD` 0 errors.
- `check-pack.py` 0 errors, and its `--self-test` passes.
- `check-protected.js`: 450 protected files, 0 problems.
- `git diff --check` clean, both working tree and from `bbf218b`.
- `ppl-whitespace.sh` PASS.

### 27.12 Conclusions of §§1–26 superseded by repair 1

§§1–26 are kept as the submission's evidence, with the submission's IDs. Map them to the current file with §27.6: old R154–R293 are now R295–R434; R294 is new.

| Section | Superseded statement | Now |
|---|---|---|
| §2, §13 (474–487 row), §14.6, §23 L7 | 474–487 excluded as statistics | analyzed; 482 is a requirement (R294). The statistics stay unrecorded inside the analyzed segment |
| §3 | counts: 293/291 records; ambiguities 131; relations 73; patterns RA 20, TC 182, CF 8, DD 7; coverage 736/159 | §27.10 counts |
| §5, §6, §16 | `follows` 13 and `depends-on` 10 inventories, with their justifications for R198, R212, R088, R116, R133, R156 | 8 and 4 (§27.10). The removed edges' justifications are withdrawn |
| §8 audits, §19 timing | R202/R206 `repeated-assessment`; R202 without `actionTiming` | §27.2: R202 has `actionTiming` "q15-90min" and no RA; R206 has no RA and no timing |
| §10 | no finding on 482 | F8 below; M5 below |
| §21 | semantic matrix: no membership, pair-basis or coverage rows | §27.11 adds them; the §21 rows still hold |
| §22 | faults B4, B6, E7 as submitted; 63 faults; controls 1–10 | B4, B6, E7 replaced (§27.9); 100 faults; controls 1–15 |
| §26 | the self-contained verifier | pins the submission. It passes only on the 82ef062 records. The current verifier is §27.15 |

### 27.13 Corrections to §27.1–§27.9

- **C1.** §27.6 says the crosswalk maps "the bare 'R189' in one note". That mention is in R038's ambiguity text, "accepted GDM-R048/R189": it is **GDM**-R189 in the gestational-diabetes batch, not a UTSURG ID. It is correctly left unmapped. Only `UTSURG-Rnnn` strings were mapped.
- **C2 (addition, not a change).** §27.7 lists O1-1…O1-7. The verifier adds O1-8, the window met case (high risk, type and screen 48 h old → [absent, met]), which the §27.7 text already states as "48 h old → holds".
- **C3 (addition).** §27.9's fault list is implemented as follows:
  - F1a = R286↔R202 swap; F1b = R229↔R107 swap.
  - Faults added beyond the list: F3f (wrong producer), F3i (reversed dependency) and F4h (the row's reading fixed).
  - Guards are asserted for R116, R297, R088 and R133 as well as for R339 and R353, so that no edge removal could have dropped a condition.

No expectation in §27.2–§27.8 changed.

### 27.14 Dispositions, findings, limitations and judgments

**Dispositions.**
- **F1.** Fixed. Exact RA membership is 32. R343 (R202) has an interval `actionTiming`; its repeat count stays in the statement. R347 (R206) has no RA and no timing. Same-total swaps are caught (F1a, F1b).
- **F2.** Fixed. The 5 unsupported follows were removed with their guards preserved. All 13 pairs were audited (§27.3). CF is 6.
- **F3.** Fixed. The 4 required removals plus 2 additional (R133) were made. All 10 pairs were audited (§27.4). DD is 3. No condition was added.
- **F4.** Fixed. 482 is recorded as R294 with no imported qualifier and no reading-dependent relation. All excluded segments were reconciled (§27.5).
- **O1.** Answered (§27.7). The representation is adequate; it is not a blocker. Reported as M5.

**Additional defects found by the audits:** R133 depends-on R113 and R151 (§27.4). The audits found no other defect.

**Findings.**
- **F8 (source, reading-dependent tension).** Under reading (b) of R294 (misoprostol in any use), the rupture-risk table's "Misoprostol (contraindicated)" (482) is literally incompatible with step 6's "Misoprostol 800-1000mcg rectally" (583, R345) in the rupture-hemorrhage situation. Under reading (a), a labor-management scenario, there is no tension. It is not recorded as `conflicts-with`, because relations are common to all readings (§7.17). It is described in R294's notes.
- **M5 (methodology observation, K1c).** A conditional item inside a checklist prerequisite ("crossmatch if PAS suspected") is one atom, true when inapplicable or done. r3 cannot separate "not applicable" from "completed" inside R094's logic. The separate indication records (R099, R100, R102) and the atom text carry the distinction. An unresolved applicability has no value, because the logic is two-valued. The source states no such case, so no meaning is lost here. A source that did state one would need a representation for it.

**Limitations.**
- R294's relations to 415, 803 and 817 are described, not recorded, under §7.17.
- The RA boundary for "monitoring" items that name no interval (R355, R356, R370–R382, R401) rests on §7.11's "continuing" clause applied to the action. It does not rest on a stated frequency.
- O1 situation 4 is not representable (M5).

**Judgments for review (most open to challenge first).**
1. R133's depends-on removal (R113, R151): "rupture suspected" is read as a clinical state, not as the category of the "concerning"/"high suspicion" pattern lists.
2. RA inclusion of continuing surveillance or monitoring with no stated interval (R136, R147, R214, R215, R229, R230, R232, R234, R241, R260) and of the re-assessment items R039, R052 and R177.
3. RA exclusion of R218 (612, "Assess for HIE …" under the "Neonatal Outcomes Monitoring" label) and of R107 (monitoring **initiation**).
4. R294 has no stage-6 condition. 6.1 records take rupture as subject (§14.1 convention 2); the table row states no situation.
5. The crosswalk (140 IDs moved) rather than an out-of-order ID. The checker's E-ID rule and the K1b.1 precedent leave no other option.

### 27.15 Reproduction (k1b6-verify-r1)

From the repository root of a clean checkout at the repair commit:

```bash
K=docs/superpowers/records/pathway-language/composition
T=$(mktemp -d)
python3 -I -c 'import re,sys; s=open(sys.argv[1],encoding="utf-8").read(); sys.stdout.write(re.search(r"```python k1b6-verify-r1\n(.*?)```", s, re.S).group(1))' "$K/artifacts/K1b/K1b.6.md" > "$T/k1b6_verify_r1.py"
python3 -I "$T/k1b6_verify_r1.py" "$K" --faults      # exit 0, RESULT: pass
python3 -I -O "$T/k1b6_verify_r1.py" "$K" --faults   # identical output
python3 -I "$T/k1b6_verify_r1.py" "$K" --records <file>   # any records copy, e.g. the 82ef062 one: FAIL, 59 problems
```

The §26 block is unchanged: its extraction pattern `k1b6-verify\n` does not match this block.

```python k1b6-verify-r1
# K1b.6 verification, repair 1 (pregnancy with prior uterine surgery, UTSURG). Self-contained: needs only the repository.
# Extends the submitted verifier (§26) with the repair-1 expectations (§27.2-§27.9); hand-written from the source, never
# computed from the records under test.
# usage: python3 -I k1b6_verify_r1.py K [--faults] [--records PATH] [--fault-ids ID,...]
#   K = docs/superpowers/records/pathway-language/composition (relative to the repository root, run from the root)
# Exit 0 only if: the locked checker passes (exit status agreeing with its RESULT line); every semantic check holds;
# every negative control and verifier failure control fails for its intended reason; with --faults, every fault is
# detected in its intended category with its evidence, its mutation took effect, and the positive control passes
# before and after. --fault-ids runs only the positive control and the named faults (used by the weakening controls).
# Records are located by first/last cited line, excerpt prefix, modality (and modalitySource line where two records
# share a citation), never by statement words. No check uses `assert`, so `python3 -O` gives the same result.
import copy, importlib.util, json, os, re, subprocess, sys, tempfile

K = sys.argv[1]
NAME = "pregnancy-prior-uterine-surgery-care-pathway.json"
REL_RECORDS = os.path.join(K, "artifacts", "K1", "records", NAME)
RECORDS = sys.argv[sys.argv.index("--records") + 1] if "--records" in sys.argv else REL_RECORDS
CHECKER = os.path.join(K, "artifacts", "K1", "check-records.py")
SOURCE = os.path.join(K, "..", "corpus", "pregnancy-prior-uterine-surgery-care-pathway.txt")
SOURCE_SHA = "bccd0c26c9a871fb7f00ee6e64bae586bf393f89b8c74d9b58d8065ee3f52b40"
PFX = "UTSURG-"
try:
    _spec = importlib.util.spec_from_file_location("logic_oracle", os.path.join(K, "artifacts", "K1a", "logic_oracle.py"))
    oracle = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(oracle)
except Exception as e:  # the accepted oracle is required; never continue without it
    print(f"cannot load the accepted oracle: {e}"); sys.exit(2)


class CheckerDisagreement(Exception):
    pass


# ---- Anchors, hand-written from the source: name -> (first line, last line, excerpt prefix, modality[, modalitySource line]).
A = {
 "cap15": (15, 15, "Emergency Readiness", "required"),
 "doc25": (25, 25, "□ Incision type", "required"),
 "doc26": (26, 31, "□ Prior myomectomy details", "required"),
 "lab52": (52, 52, "- CBC with", "instructed"),
 "low": (60, 65, "LOW RISK", "definitional"),
 "om_unk": (63, 63, "Unknown scar type without", "unspecified"),
 "om_doc": (65, 65, "Prior myomectomy without", "unspecified"),
 "mod": (67, 72, "MODERATE RISK", "definitional"),
 "modc": (67, 67, "MODERATE RISK (Requires", "required"),
 "high": (74, 78, "HIGH RISK", "definitional"),
 "highrc": (74, 74, "HIGH RISK (Relative", "discouraged"),
 "abs": (80, 88, "ABSOLUTE", "prohibited"),
 "calc": (96, 105, "Calculate probability", "instructed"),
 "calcnot": (113, 114, "CRITICAL", "definitional"),
 "disc_fac": (137, 142, "Facility Capabilities", "required", 118),
 "fac": (137, 142, "Facility Capabilities", "required", 116),
 "us163": (163, 169, "□ Initial PAS screening", "instructed"),
 "us175": (175, 175, "□ Repeat PAS", "instructed"),
 "us180": (180, 180, "□ MRI consideration", "permitted"),
 "usnote": (183, 185, "Note:", "definitional"),
 "fs191": (191, 191, "□ Non-stress", "instructed"),
 "incsurv": (195, 200, "Increased Surveillance", "definitional"),
 "lab206": (206, 206, "□ CBC", "instructed"),
 "lab207": (207, 207, "□ Blood type and antibody", "instructed"),
 "lab210": (210, 210, "□ Type and screen update", "instructed"),
 "lab211": (211, 211, "□ Consideration for crossmatch", "permitted"),
 "om_hpas": (211, 211, "high PAS risk", "unspecified"),
 "lab215": (215, 215, "□ Coagulation panel", "instructed"),
 "con222": (222, 226, "□ Maternal-Fetal", "required"),
 "om_cmyo": (226, 226, "Complex myomectomy history", "unspecified"),
 "con228": (228, 231, "□ Anesthesia preoperative", "required"),
 "con233": (233, 235, "□ Neonatology consultation", "required"),
 "t245": (245, 245, "No specific timing", "not-required"),
 "t246": (246, 246, "Await spontaneous", "recommended"),
 "t247": (247, 247, "May continue to 41+", "permitted"),
 "t248": (248, 248, "Continuous monitoring required", "required"),
 "t252": (252, 255, "• Delivery at 39 0/7", "recommended"),
 "t256": (256, 256, "Fetal lung maturity testing", "not-required"),
 "t259": (259, 259, "Delivery at 38 0/7", "recommended"),
 "t262": (262, 262, "Delivery at 37-38", "recommended"),
 "t263": (263, 263, "Consider PAS risk", "permitted"),
 "t266": (266, 267, "• Delivery at 36 0/7", "recommended"),
 "t268": (268, 268, "Betamethasone", "recommended"),
 "t269": (269, 269, "3264 (Dexamethasone", "recommended"),
 "t272": (272, 273, "• Delivery at 36 0/7", "recommended"),
 "t277": (277, 277, "Delivery at 37 0/7", "recommended"),
 "t278": (278, 278, "Cesarean delivery recommended (ACOG)", "recommended"),
 "t282": (282, 282, "Delivery at 36 0/7", "recommended"),
 "t284": (284, 284, "Fetal lung maturity if", "recommended"),
 "t287": (287, 287, "May continue to 38 6/7", "permitted"),
 "t288": (288, 290, "• Trial of Labor After Myomectomy", "permitted"),
 "t293": (293, 293, "Delivery at 34 0/7", "recommended"),
 "t294": (294, 294, "Level III/IV", "required"),
 "t296": (296, 296, "Cell saver", "discouraged"),
 "proc304": (304, 314, "TOLAC Proceeding Checklist", "instructed"),
 "ck305": (305, 305, "Patient meets eligibility", "instructed"),
 "ck314": (314, 314, "□ Emergency cesarean capability", "instructed"),
 "proc316": (316, 322, "Scheduled Cesarean Proceeding Checklist", "instructed"),
 "sc319a": (319, 319, "Blood type and screen current", "instructed"),
 "om_cur": (319, 319, "Blood type and screen current (<72", "unspecified"),
 "sc319b": (319, 319, "(<72 hours", "instructed"),
 "sc320": (320, 320, "Crossmatch if PAS", "instructed"),
 "sc322": (322, 322, "Neonatology notified", "instructed"),
 "adm333": (333, 333, "□ Confirm TOLAC", "instructed"),
 "adm334": (334, 334, "□ Establish IV", "instructed"),
 "adm336": (336, 336, "□ Continuous electronic", "required"),
 "efm346": (346, 346, "• Required throughout", "required"),
 "efm347": (347, 347, "• FHR changes", "definitional"),
 "efm348": (348, 353, "• Patterns concerning", "definitional"),
 "mm356a": (356, 356, "□ Vital signs every", "required"),
 "mm356b": (356, 356, "(more frequently", "required"),
 "mm357": (357, 357, "□ Pain assessment", "required"),
 "epi365": (365, 365, "Epidural Analgesia", "recommended"),
 "epi366": (366, 370, "• May be used in TOLAC", "permitted"),
 "epi371": (371, 371, "Standard epidural", "instructed"),
 "ga374": (374, 374, "Reserved for", "recommended"),
 "ga375": (375, 375, "Preferred if", "recommended"),
 "ga376": (376, 376, "5-15 minute", "descriptive"),
 "foley": (384, 386, "• Transcervical Foley", "recommended"),
 "foleyrm": (387, 387, "• Remove after", "instructed"),
 "amn390": (390, 391, "• Acceptable with favorable", "permitted"),
 "oxy_i": (395, 395, "• Acceptable for induction", "permitted"),
 "oxy_a": (395, 398, "• Acceptable for induction", "permitted"),
 "oxy399": (399, 400, "• Use LOWEST", "instructed"),
 "oxy401": (401, 401, "• Discontinue immediately", "instructed"),
 "dino406": (406, 407, "Dinoprostone (Cervidil", "discouraged"),
 "dino408": (408, 408, "Use only if", "instructed"),
 "dino409": (409, 409, "Enhanced surveillance if used", "instructed"),
 "miso415": (415, 417, "• CONTRAINDICATED for induction at term", "prohibited"),
 "miso418": (418, 418, "May be used for postpartum", "permitted"),
 "ls432": (432, 432, "□ Avoid prolonged", "discouraged"),
 "fail": (434, 439, "Failed TOLAC Indicators", "definitional"),
 "cv445": (445, 445, "□ Target decision", "instructed"),
 "fhr456": (456, 458, "PRIMARY INDICATOR", "definitional"),
 "fhr459": (459, 463, "• High suspicion", "definitional"),
 "sign465": (465, 472, "MATERNAL SIGNS", "definitional"),
 "sign470": (470, 470, "Loss of fetal station", "definitional"),
 "d494": (494, 494, "TARGET", "instructed"),
 "d495": (495, 495, "OPTIMAL", "recommended"),
 "s498": (498, 498, "□ Recognize", "instructed"),
 "c513": (513, 513, "C - Establish", "instructed"),
 "tilt": (516, 516, "Left lateral tilt", "instructed"),
 "lud": (516, 516, "(or manual", "instructed"),
 "s517": (517, 517, "□ DISCONTINUE", "instructed"),
 "s518": (518, 518, "□ Vital signs q5min", "instructed"),
 "s519": (519, 520, "□ Consider terbutaline", "permitted"),
 "lr": (524, 525, "Warmed lactated", "instructed"),
 "ns": (524, 525, "normal saline", "instructed"),
 "reas": (525, 525, "(then reassess)", "instructed"),
 "mtp": (526, 526, "□ Activate MASSIVE", "instructed"),
 "oneg": (527, 527, "- O-negative", "instructed"),
 "xm528": (528, 528, "- Crossmatch 4-6", "instructed"),
 "lab_cbc": (531, 531, "Labs: CBC", "instructed"),
 "lab_coag": (531, 531, "coagulation panel", "instructed"),
 "ufoley": (532, 532, "□ Foley catheter", "instructed"),
 "om_anes": (536, 538, "- General anesthesia preferred", "unspecified"),
 "cs536": (536, 536, "General anesthesia preferred if unstable", "recommended"),
 "cs537": (537, 537, "Epidural top-up", "instructed"),
 "cs538": (538, 538, "Spinal if", "instructed"),
 "rep": (552, 560, "Consider PRIMARY REPAIR", "permitted"),
 "hyst": (562, 570, "Consider HYSTERECTOMY", "permitted"),
 "ut575": (575, 576, "□ Oxytocin 10-40", "instructed"),
 "ut577": (577, 577, "□ Methylergonovine", "instructed"),
 "ci578": (578, 579, "Contraindication: Hypertension", "prohibited"),
 "ut580": (580, 580, "□ Carboprost", "instructed"),
 "ci581": (581, 582, "Contraindication: Asthma", "prohibited"),
 "ut583": (583, 584, "□ Misoprostol 800", "instructed"),
 "txa": (587, 588, "□ 1g IV", "instructed"),
 "txa2": (587, 587, "may repeat once", "permitted"),
 "po602": (602, 602, "□ ICU admission", "instructed"),
 "vb645": (645, 645, "□ Monitor for bleeding", "instructed"),
 "vb646": (646, 646, "□ Endometritis surveillance", "instructed"),
 "ft652": (652, 652, "□ Enhanced PPH", "instructed"),
 "ft653b": (653, 653, "surveillance (7.7% rate)", "instructed"),
 "di686": (686, 686, "□ Activity restrictions", "instructed"),
 "di688": (688, 688, "□ Contraception counseling", "instructed"),
 "di689": (689, 689, "□ Follow-up appointment", "instructed"),
 "ipi697": (697, 699, "OPTIMAL", "recommended"),
 "ipi701": (701, 701, "AVOID", "discouraged"),
 "ipi706": (706, 706, "COUNSEL", "instructed"),
 "larc": (712, 712, "□ LARC", "permitted"),
 "chc": (713, 713, "Combined hormonal", "permitted"),
 "barr": (714, 714, "□ Barrier", "permitted"),
 "ster": (715, 715, "Permanent sterilization", "permitted"),
 "v723a": (723, 723, "Psychological screening (postpartum depression", "instructed"),
 "v723b": (723, 723, "PTSD if rupture", "instructed"),
 "v724b": (724, 724, "provision", "instructed"),
 "v725": (725, 725, "□ Future pregnancy", "instructed"),
 "fp729": (729, 733, "□ PAS risk increases", "instructed"),
 "fp734": (734, 734, "□ TOLAC remains", "instructed"),
 "fp735": (735, 735, "□ Early ultrasound", "instructed"),
 "fp736": (736, 739, "□ Optimize health", "instructed"),
 "fp740": (740, 740, "- Smoking cessation", "instructed"),
 "rx800": (800, 800, "7052", "instructed"),
 "rx803a": (803, 803, "Misoprostol (Cytotec) - PPH only", "instructed"),
 "rx803b": (803, 803, "CONTRAINDICATED for induction", "prohibited"),
 "rx804": (804, 804, "Dinoprostone (Cervidil) - Avoid", "discouraged"),
 "ev815": (815, 815, "Most women", "recommended"),
 "ev816": (816, 816, "Epidural analgesia may", "permitted"),
 "ev817": (817, 817, "Misoprostol contraindicated", "prohibited"),
 "ev818": (818, 818, "Elective repeat cesarean at 39", "instructed"),
 "ev821": (821, 821, "Continuous electronic", "required"),
 "ev822": (822, 822, "Two prior low transverse", "permitted"),
 "ev823": (823, 823, "Mechanical cervical", "permitted"),
 "ev824": (824, 824, "Prior classical", "instructed"),
 "ev825": (825, 825, "Ultrasound findings", "definitional"),
 "ev828": (828, 828, "Cesarean recommended", "recommended"),
 "ev829": (829, 829, "PAS patients", "recommended"),
 "ev830": (830, 830, "Two prior cesareans", "instructed"),
 # repair 1 anchors (§27.2-§27.7)
 "us173": (173, 173, "□ Third trimester reassessment", "instructed"), "us174": (174, 174, "□ Fetal growth assessment", "instructed"),
 "fs192": (192, 192, "□ Biophysical profile", "instructed"), "fs193": (193, 193, "□ Fetal movement counting", "instructed"),
 "t274": (274, 274, "Close surveillance", "recommended"),
 "mm358": (358, 358, "□ Abdominal examination", "required"), "mm359": (359, 359, "□ Vaginal bleeding assessment", "required"),
 "mm360": (360, 360, "□ Uterine activity pattern", "required"),
 "ls425": (425, 425, "□ Cervical examinations", "instructed"), "ls426": (426, 426, "□ Document labor progress", "instructed"),
 "ls427": (427, 427, "□ Assess for arrest", "instructed"),
 "cv443": (443, 443, "□ Continue EFM", "instructed"), "cv444": (444, 444, "□ Anesthesia assessment", "instructed"),
 "risk482": (482, 482, "Misoprostol (contraindicated)", "prohibited"),
 "s512": (512, 512, "B - High-flow oxygen", "instructed"), "mtr529": (529, 529, "- Maintain 1:1:1 ratio", "instructed"),
 "po603": (603, 603, "□ Serial hemoglobin", "instructed"), "po604": (604, 604, "□ Coagulation panel monitoring", "instructed"),
 "po605": (605, 605, "□ Urine output monitoring", "instructed"), "po606": (606, 606, "□ Vital signs q15min", "instructed"),
 "po607": (607, 607, "□ DVT prophylaxis", "instructed"), "neo612": (612, 612, "• Assess for HIE", "instructed"),
 "ft653a": (653, 653, "Endometritis prophylaxis", "instructed"), "ft656": (656, 656, "□ Assess for wound complications", "instructed"),
 "er661b": (661, 661, "infection surveillance", "instructed"), "pr666": (666, 666, "□ Serial lab monitoring", "instructed"),
 "ipi708": (708, 708, "• Enhanced surveillance", "instructed"), "v721": (721, 721, "□ Wound healing", "instructed"),
}

# ---- Exact relation inventories (hand-written from §14.5 and the Pass D corrections, §15).
ALT = [("t269", "t268"), ("lud", "tilt"), ("ns", "lr"), ("chc", "larc"), ("barr", "larc"), ("ster", "larc")]
# Repair 1 (§27.3): 8 supported follows pairs; po602 -> mtp and hyst -> step-6 regimen entries are unsupported.
FOLLOWS = [("us175", "us163"), ("foleyrm", "foley"), ("mm356b", "mm356a"), ("oxy401", "oxy_i"), ("oxy401", "oxy_a"),
           ("dino409", "dino408"), ("reas", "lr"), ("reas", "ns")]
NOT_FOLLOWS = [("po602", "mtp"), ("hyst", "ut575"), ("hyst", "ut577"), ("hyst", "ut580"), ("hyst", "ut583")]
# What triggers each follow-up (the consumer's own words): ("cond", condition substring) or ("stmt", statement substring).
FOLLOW_BASIS = {"us175": ("cond", "initial PAS evaluation concerning"), "mm356b": ("cond", "vital signs abnormal"),
                "foleyrm": ("cond", "spontaneously expelled"), "oxy401": ("cond", "rupture suspected"),
                "dino409": ("cond", "dinoprostone used"), "reas": ("stmt", "after up to 2L")}
ABOUT = [("om_unk", "low"), ("om_doc", "low"), ("om_hpas", "lab211"), ("om_cmyo", "con222"), ("om_cur", "sc319a"),
         ("om_anes", "cs536"), ("om_anes", "cs537"), ("om_anes", "cs538")]
# Repair 1 (§27.4): 4 supported depends-on pairs, each with the consumer condition that names the producer's category.
DEPENDS = [("modc", "mod"), ("highrc", "high"), ("fail", "sign465"), ("fail", "fhr456")]
DEP_BASIS = {("modc", "mod"): "moderate risk", ("highrc", "high"): "high risk",
             ("fail", "sign465"): "signs of uterine rupture", ("fail", "fhr456"): "signs of uterine rupture"}
NOT_DEPENDS = [("ck305", "abs"), ("mm357", "sign465"), ("oxy401", "efm348"), ("oxy401", "fhr459"), ("s498", "sign465"),
               ("s498", "fhr456")]
EXCEPTION = [("ci578", "ut577"), ("ci581", "ut580")]
RESTATES = [("ev816", "epi366"), ("ev828", "t278")]
CONFLICTS = []  # none definitive (§14.5); every tension is reading-dependent or cross-feature and described
REFINES = [
 ("lab210", "lab207"), ("sc319b", "sc319a"), ("sc320", "lab211"), ("adm336", "t248"), ("efm346", "t248"),
 ("epi366", "epi365"), ("epi371", "epi365"), ("oxy399", "oxy_i"), ("oxy399", "oxy_a"), ("fhr456", "efm347"),
 ("d494", "cv445"), ("d495", "d494"), ("c513", "adm334"), ("s517", "oxy401"), ("s518", "mm356a"), ("cs536", "ga375"),
 ("txa2", "txa"), ("fp729", "v725"), ("fp734", "v725"), ("fp735", "v725"), ("fp736", "v725"), ("fp740", "v725"),
 ("rx803a", "miso418"), ("rx803b", "miso415"), ("rx804", "dino406"), ("ev817", "miso415"), ("ev818", "t252"),
 ("ev821", "t248"), ("ev823", "foley"), ("ev824", "t266"), ("ev825", "usnote"), ("ev829", "t294"),
]
# Decisions recorded in §15 (Pass D corrections): these edges must stay absent (cross-occasion, cross-population,
# classification versus action, differing lists). The exact inventory also rejects them; these give named evidence.
NOT_REFINES = [("lab206", "lab52"), ("lab_cbc", "lab52"), ("lab_coag", "lab215"), ("xm528", "sc320"), ("ft652", "vb645"),
               ("ft653b", "vb646"), ("ev822", "low"), ("fhr459", "efm348"), ("ev830", "t259"), ("mm356b", "mm356a"),
               ("risk482", "miso415"), ("risk482", "rx803b"), ("risk482", "ev817")]  # §27.5: reading-dependent, not recorded

# ---- Repair 1 exact pattern membership (§27.2-§27.4), by anchor; never computed from the records under test.
RA_IN = {"us173", "us175", "fs191", "lab206", "lab207", "lab210", "t248", "t274", "efm346", "mm356a", "mm356b", "mm357",
         "mm358", "mm359", "mm360", "dino409", "ls425", "cv443", "s518", "reas", "po603", "po604", "po605", "po606",
         "vb645", "vb646", "ft652", "ft653b", "er661b", "pr666", "ipi708", "ev821"}
RA_OUT = {"ut580", "txa2", "ut575", "ut577", "ut583", "txa", "lr", "ns", "s512", "s519", "po607", "t268", "t269", "ft653a",
          "lab52", "calc", "us163", "us174", "fs192", "fs193", "lab211", "lab215", "ls426", "ls427", "cv444", "s498",
          "lab_cbc", "lab_coag", "neo612", "ft656", "v721", "ck305", "ck314", "sc319a", "sc319b", "sc320", "adm333",
          "adm336", "ufoley"}
MEMBERS = {"repeated-assessment": RA_IN, "conditional-follow-up": {"us175", "mm356b", "foleyrm", "oxy401", "dino409", "reas"},
           "dependent-decisions": {"modc", "highrc", "fail"}}
# Guards that a link correction must keep (§27.3, §27.4): exact condition count and role per substring; logic fragments.
GUARDS = {"po602": (4, {"immediate postoperative": "indication", "massive transfusion": "indication",
                        "hemodynamic instability": "indication"}),
          "hyst": (12, {"intractable hemorrhage": "indication", "uterotonics given": "earlier-action",
                        "unable to achieve hemostasis": "earlier-action", "resuscitation given": "earlier-action"}),
          "mm357": (1, {"intrapartum": "indication"}), "s498": (1, {"uterine rupture (stage 6": "indication"}),
          "ck305": (1, {"TOLAC proceeding": "indication"}), "oxy401": (2, {"rupture suspected": "indication"})}
GUARD_LOGIC = {"po602": "c1 and c2 and (c3 or c4)", "hyst": "(c3 and c4)"}
# Line 482 (§27.5): the exact coverage partition, and what the new record must not say.
COVERAGE = [(1, 5, "excluded", "title-metadata"), (6, 14, "excluded", "background"), (15, 37, "analyzed", None),
            (38, 42, "excluded", "terminology-reference"), (43, 90, "analyzed", None), (91, 115, "analyzed", None),
            (116, 146, "analyzed", None), (147, 237, "analyzed", None), (238, 300, "analyzed", None), (301, 324, "analyzed", None),
            (325, 449, "analyzed", None), (450, 473, "analyzed", None), (474, 487, "analyzed", None),
            (488, 490, "excluded", "terminology-reference"), (491, 618, "analyzed", None), (619, 631, "analyzed", None),
            (632, 636, "excluded", "terminology-reference"), (637, 742, "analyzed", None),
            (743, 797, "excluded", "terminology-reference"), (798, 810, "analyzed", None), (811, 832, "analyzed", None),
            (833, 891, "excluded", "reference-list"), (892, 895, "excluded", "title-metadata")]
STAT_LINES = set(range(474, 482)) | set(range(483, 488))  # table heading, frame and statistic rows: never a citation
NOT_IN_482 = ("5.6", "at term", "induction", "tolac", "scar")
# O1 (§27.7): the checklist atoms keep the item's own conditional words.
CHECKLIST = {"proc316": ["(<72 hours if high risk)", "if PAS suspected", "if <39 weeks"]}
SPEC = {"REFINES": REFINES, "CASES": None}  # verifier failure controls replace entries here

# ---- r3 existence: exactly these records have an unconditional / absent reading.
UNCOND = {"disc_fac", "fac"}
ABSENT_SET = {"disc_fac", "fac", "proc304", "proc316"}

# ---- Truth cases (hand-written, expectations §14.3, plus Pass D additions H1-H4). concept keys: substrings of condition
# texts (the longest matching key names the concept). Expected value lists follow the record's reading order.
LOWK = {"single prior": "single", "two prior low transverse": "two", "scar type unknown": "unk", "high clinical suspicion": "susp",
        "twin gestation": "twin", "prior myomectomy": "myo", "cavity entry at that prior myomectomy": "cav",
        "complete documentation of that prior myomectomy": "doc"}
HIGHK = {"two or more": "ge2", "short interpregnancy": "short", "≥3 fibroids": "f3", "fundal/intramural": "fund"}
ABSK = {"classical": "cl", "T-incision": "tj", "prior uterine rupture": "rup", "transfundal": "tf", "placenta previa": "pp",
        "vasa previa": "vp", "genital herpes": "hsv"}
FAILK = {"intrapartum": "ip", "arrest of dilation": "dil", "3+ hours (nulliparous)": "dn", "2+ hours (multiparous)": "dm",
         "non-reassuring": "nr", "maternal exhaustion": "ex", "maternal request": "req", "signs of uterine rupture": "sr"}
RUPK = {"uterine rupture (stage 6": "rupt"}
REPK = dict(RUPK, **{"consideration of primary repair": "j", "stable or stabilizing": "stab", "rupture edges": "edge",
                     "single rupture site": "single", "transverse direction": "trans", "cervical or vaginal": "ext",
                     "broad ligament involvement": "broad", "future fertility": "fert", "hemostasis achievable": "hemo"})
HYSK = dict(RUPK, **{"consideration of hysterectomy": "j", "intractable hemorrhage": "hem", "uterotonics given": "uto",
                     "multiple rupture sites": "multi", "longitudinal tear": "long", "broad ligament hematoma": "blh",
                     "bladder injury": "blad", "DIC developing": "dic", "unable to achieve hemostasis": "fail",
                     "hemodynamically unstable": "unst", "resuscitation given": "resus"})
ANK = dict(RUPK, **{"patient unstable": "unst", "existing epidural": "epi", "patient stable": "stab", "adequate level": "lvl"})
PROCK = {"eligibility": "a", "informed consent": "b", "VBAC calculator": "c", "facility capabilities": "d", "EFM capability": "e",
         "emergency cesarean capability": "f"}
REPAIR_FAV = {"rupt": True, "j": True, "stab": True, "edge": True, "single": True, "trans": True, "ext": False, "broad": False,
              "fert": True, "hemo": True}
F = False; T = True
CASES = [
 ("T1", "low", LOWK, dict(single=T, two=F, unk=F, susp=F, twin=F, myo=F, cav=F, doc=F), [T, T, F, F]),
 ("T2", "low", LOWK, dict(single=F, two=F, unk=T, susp=F, twin=F, myo=F, cav=F, doc=F), [T, T, F, F]),
 ("T3", "low", LOWK, dict(single=F, two=F, unk=T, susp=T, twin=F, myo=F, cav=F, doc=F), [F, F, F, F]),
 ("T4", "low", LOWK, dict(single=F, two=F, unk=F, susp=F, twin=F, myo=T, cav=F, doc=T), [T, F, F, F]),
 ("T5", "low", LOWK, dict(single=F, two=F, unk=F, susp=F, twin=F, myo=T, cav=F, doc=F), [F, T, F, F]),
 ("T6", "low", LOWK, dict(single=F, two=F, unk=F, susp=F, twin=F, myo=T, cav=T, doc=T), [F, F, F, F]),
 ("T7a", "low", LOWK, dict(single=F, two=T, unk=F, susp=F, twin=F, myo=F, cav=F, doc=F), [T, T, F, F]),
 ("T7b", "high", HIGHK, dict(ge2=T, short=F, f3=F, fund=F), [T, F]),
 ("T8", "abs", ABSK, dict(cl=F, tj=F, rup=F, tf=F, pp=T, vp=F, hsv=F), [T, F, F, F]),
 ("T9", "abs", ABSK, dict(cl=F, tj=T, rup=F, tf=F, pp=F, vp=F, hsv=F), [T, T, F, F]),
 ("T10", "fail", FAILK, dict(ip=T, dil=F, dn=F, dm=F, nr=F, ex=F, req=F, sr=F), [F, F]),
 ("T11", "fail", FAILK, dict(ip=T, dil=F, dn=F, dm=T, nr=F, ex=F, req=F, sr=F), [T, F]),
 ("T12", "fail", FAILK, dict(ip=T, dil=F, dn=F, dm=F, nr=F, ex=F, req=T, sr=F), [T, F]),
 ("T13", "rep", REPK, dict(rupt=T, j=T, stab=F, edge=F, single=F, trans=F, ext=T, broad=T, fert=T, hemo=F), [T, F]),
 ("T14", "rep", REPK, dict(REPAIR_FAV, ext=T), [T, F]),
 ("T14b", "rep", REPK, REPAIR_FAV, [T, T]),
 ("T15a", "cs536", ANK, dict(rupt=T, unst=T), [T]),
 ("T15b", "cs537", ANK, dict(rupt=T, epi=T, stab=F, lvl=T), [F]),
 ("T15c", "cs538", ANK, dict(rupt=T, epi=F, stab=F), [F]),
 ("T16a", "cs536", ANK, dict(rupt=T, unst=F), [F]),
 ("T16b", "cs537", ANK, dict(rupt=T, epi=F, stab=T, lvl=F), [F]),
 ("T16c", "cs538", ANK, dict(rupt=T, epi=F, stab=T), [T]),
 ("T17a", "cs537", ANK, dict(rupt=T, epi=T, stab=T, lvl=T), [T]),
 ("T17b", "cs538", ANK, dict(rupt=T, epi=T, stab=T), [F]),
 ("T18a", "cs537", ANK, dict(rupt=T, epi=T, stab=T, lvl=F), [F]),
 ("T18b", "cs538", ANK, dict(rupt=T, epi=T, stab=T), [F]),
 ("T19a", "oneg", dict(RUPK, **{"not immediately available": "na"}), dict(rupt=T, na=T), [T]),
 ("T19b", "oneg", dict(RUPK, **{"not immediately available": "na"}), dict(rupt=T, na=F), [F]),
 ("T23a", "chc", {"postpartum (stage 7": "pp", "contraindications": "ci"}, dict(pp=T, ci=T), [F]),
 ("T23b", "chc", {"postpartum (stage 7": "pp", "contraindications": "ci"}, dict(pp=T, ci=F), [T]),
 ("T24", "di686", {"postpartum (stage 7": "pp", "cesarean": "cs"}, dict(pp=T, cs=F), [F, T]),
 ("T26a", "disc_fac", {}, {}, [T, None]),
 ("T26b", "fac", {}, {}, [None, T]),
 ("T27", "t252", {"low transverse scar": "lts", "single prior": "single"}, dict(lts=T, single=F), [T, F]),
 ("T28", "ev830", {"two prior cesareans": "two", "elective repeat": "ercs"}, dict(two=T, ercs=F), [T, F]),
 ("T29a", "v723b", {"postpartum (stage 7": "pp", "postpartum visit": "v", "rupture": "r"}, dict(pp=T, v=T, r=T), [T]),
 ("T29b", "v723b", {"postpartum (stage 7": "pp", "postpartum visit": "v", "rupture": "r"}, dict(pp=T, v=T, r=F), [F]),
 ("T29c", "v723a", {"postpartum (stage 7": "pp", "postpartum visit": "v", "rupture": "r"}, dict(pp=T, v=T, r=F), [T]),
 ("T30a", "po602", dict(RUPK, **{"immediate postoperative": "io", "massive transfusion": "mt", "hemodynamic instability": "hi"}),
  dict(rupt=T, io=T, mt=T, hi=F), [T]),
 ("T30b", "po602", dict(RUPK, **{"immediate postoperative": "io", "massive transfusion": "mt", "hemodynamic instability": "hi"}),
  dict(rupt=T, io=T, mt=F, hi=F), [F]),
 ("T31a", "foleyrm", {"intrapartum": "ip", "12-24 hours": "h", "expelled": "x"}, dict(ip=T, h=T, x=F), [T]),
 ("T31b", "foleyrm", {"intrapartum": "ip", "12-24 hours": "h", "expelled": "x"}, dict(ip=T, h=F, x=T), [T]),
 ("T31c", "foleyrm", {"intrapartum": "ip", "12-24 hours": "h", "expelled": "x"}, dict(ip=T, h=F, x=F), [F]),
 ("T32", "us163", {"antepartum": "a", "18-22": "w", "placenta anterior": "ant", "placenta low-lying": "ll"},
  dict(a=T, w=T, ant=T, ll=F), [T, F]),
 # Pass D additions (event binding, §8.1-8.3): a finding and the treatment it persisted despite are conjoined in one item
 ("H1", "hyst", HYSK, dict(rupt=T, j=T, hem=T, uto=F, multi=F, long=F, blh=F, blad=F, dic=F, fail=F, unst=F, resus=F), [F, F]),
 ("H2", "hyst", HYSK, dict(rupt=T, j=T, hem=T, uto=T, multi=F, long=F, blh=F, blad=F, dic=F, fail=F, unst=F, resus=F), [T, F]),
 ("H3", "hyst", HYSK, dict(rupt=T, j=T, hem=F, uto=F, multi=F, long=F, blh=F, blad=F, dic=F, fail=F, unst=T, resus=F), [F, F]),
 ("H4", "hyst", HYSK, dict(rupt=T, j=F, hem=T, uto=T, multi=T, long=T, blh=T, blad=T, dic=T, fail=T, unst=T, resus=T), [F, F]),
 # repair 1, F3 (§27.4): checking for a classification applies without it being established; acting on one needs it.
 ("DEP1", "mm357", {"intrapartum": "ip"}, dict(ip=T), [T]),
 ("DEP2", "s498", RUPK, dict(rupt=T), [T]),
 ("DEP3", "ck305", {"TOLAC proceeding": "tp"}, dict(tp=T), [T]),
 ("DEP4a", "modc", {"moderate risk": "mr"}, dict(mr=T), [T]),
 ("DEP4b", "modc", {"moderate risk": "mr"}, dict(mr=F), [F]),
 ("DEP5", "fail", FAILK, dict(ip=T, dil=F, dn=F, dm=F, nr=F, ex=F, req=F, sr=T), [T, F]),
 # repair 1, O1 (§27.7): the separate checklist records carry each item's applicability as a condition.
 ("O1-R100a", "sc320", {"scheduled cesarean": "sc", "PAS suspected": "pas"}, dict(sc=T, pas=T), [T]),
 ("O1-R100b", "sc320", {"scheduled cesarean": "sc", "PAS suspected": "pas"}, dict(sc=T, pas=F), [F]),
 ("O1-R102a", "sc322", {"scheduled cesarean": "sc", "<39 weeks": "lt"}, dict(sc=T, lt=T), [T]),
 ("O1-R102b", "sc322", {"scheduled cesarean": "sc", "<39 weeks": "lt"}, dict(sc=T, lt=F), [F]),
 ("O1-R099a", "sc319b", {"scheduled cesarean": "sc", "high risk": "hr"}, dict(sc=T, hr=T), [T]),
 ("O1-R099b", "sc319b", {"scheduled cesarean": "sc", "high risk": "hr"}, dict(sc=T, hr=F), [F]),
]
# Necessary-only (prerequisite) cases -> 'met' / 'unmet'; absent readings -> 'absent' (T20-T22, T25).
PROC_ALL = dict(a=T, b=T, c=T, d=T, e=T, f=T)
CLASSIFY = [
 ("T20a", "dino408", {"intrapartum": "ip", "benefit outweighs": "b"}, dict(ip=T, b=T), ["met"]),
 ("T20b", "dino408", {"intrapartum": "ip", "benefit outweighs": "b"}, dict(ip=T, b=F), ["unmet"]),
 ("T21a", "miso418", {"intrapartum": "ip", "postpartum hemorrhage": "pph"}, dict(ip=T, pph=T), ["met"]),
 ("T21b", "miso418", {"intrapartum": "ip", "postpartum hemorrhage": "pph"}, dict(ip=T, pph=F), ["unmet"]),
 ("T22a", "ga374", {"intrapartum": "ip", "emergency": "em"}, dict(ip=T, em=T), ["met"]),
 ("T22b", "ga374", {"intrapartum": "ip", "emergency": "em"}, dict(ip=T, em=F), ["unmet"]),
 ("T25a", "proc304", PROCK, PROC_ALL, ["absent", "met"]),
 ("T25b", "proc304", PROCK, dict(PROC_ALL, c=F), ["absent", "unmet"]),
]
# O1 (§27.7): R094 (proc316) reading b conjoins the six checklist items as written. A conditional item ("crossmatch if PAS
# suspected") holds when its condition does not apply or when the action is done; it fails only when it applies and is not
# done. The scenario fields are hand-written; item() states that reading of the item words, nothing else.
SCHEDK = {"gestational age": "ga", "anesthesia consultation": "an", "blood type and screen current": "ts",
          "crossmatch if PAS": "xm", "surgical plan": "sp", "neonatology notified": "nn"}
item = lambda applies, done: (not applies) or done
# other items held fixed (holding); for a patient not at high risk "current" is undefined (omission R098), so the
# window rows O1-7/O1-8 use a high-risk patient.
def sched(pas, xm, lt39, nn, ts=T):
    return dict(ga=T, an=T, ts=ts, xm=item(pas, xm), sp=T, nn=item(lt39, nn))
CLASSIFY += [
 ("O1-1 no PAS, >=39 weeks, neither action", "proc316", SCHEDK, sched(pas=F, xm=F, lt39=F, nn=F), ["absent", "met"]),
 ("O1-2 PAS, <39 weeks, both actions incomplete", "proc316", SCHEDK, sched(pas=T, xm=F, lt39=T, nn=F), ["absent", "unmet"]),
 ("O1-3 PAS, <39 weeks, both actions completed", "proc316", SCHEDK, sched(pas=T, xm=T, lt39=T, nn=T), ["absent", "met"]),
 ("O1-4 PAS crossmatched; >=39 weeks not notified", "proc316", SCHEDK, sched(pas=T, xm=T, lt39=F, nn=F), ["absent", "met"]),
 ("O1-5 PAS not crossmatched; <39 weeks notified", "proc316", SCHEDK, sched(pas=T, xm=F, lt39=T, nn=T), ["absent", "unmet"]),
 ("O1-6 no PAS; <39 weeks not notified", "proc316", SCHEDK, sched(pas=F, xm=F, lt39=T, nn=F), ["absent", "unmet"]),
 ("O1-7 high risk, type and screen 80 h old", "proc316", SCHEDK, sched(pas=F, xm=F, lt39=F, nn=F, ts=item(T, 80 < 72)),
  ["absent", "unmet"]),
 ("O1-8 high risk, type and screen 48 h old", "proc316", SCHEDK, sched(pas=F, xm=F, lt39=F, nn=F, ts=item(T, 48 < 72)),
  ["absent", "met"]),
]
# Role audit (hand-written): anchor -> {condition substring: role}
ROLES = {
 "low": {"complete documentation": "prerequisite", "cavity entry at that": "exclusion", "high clinical suspicion": "exclusion",
         "scar type unknown": "indication"},
 "highrc": {"high risk": "exclusion"}, "dino408": {"benefit outweighs": "prerequisite"},
 "dino409": {"dinoprostone used": "earlier-action"}, "miso418": {"postpartum hemorrhage": "prerequisite"},
 "ga374": {"emergency": "prerequisite"}, "rx803a": {"PPH": "prerequisite"}, "chc": {"contraindications": "exclusion"},
 "cs537": {"existing epidural": "earlier-action"}, "cs538": {"existing epidural": "earlier-action"},
 "hyst": {"uterotonics given": "earlier-action", "resuscitation given": "earlier-action", "intractable hemorrhage": "indication"},
 "rep": {"future fertility": "indication", "cervical or vaginal": "exclusion"}, "ster": {"family complete": "indication"},
 "fail": {"maternal request": "indication"}, "t287": {"cavity entry": "exclusion"},
 "proc304": {"eligibility": "prerequisite", "informed consent": "prerequisite"}, "oneg": {"not immediately available": "indication"},
}
# Conditions that must never appear negated (unknown or unavailable states and preferences are indications, §6.1).
NEVER_NEGATED = [("low", "scar type unknown"), ("oneg", "not immediately available"), ("fail", "maternal request"),
                 ("rep", "future fertility"), ("ster", "family complete"), ("cs537", "existing epidural")]
PROVENANCE = [("ev815", "most women", "unstated-clinical"), ("cs537", "existing epidural", "interpretation"),
              ("doc26", "prior myomectomy", "interpretation")]

# ---- Numeric text preservation (separate from Boolean evaluation): anchor, condition substring, bound the text must hold,
# (value, holds?) rows below / at / above, hand-written (§14.4). "N+" is read as "≥N".
NUMERIC = [
 ("mod", "interpregnancy", "<18", [(17, T), (18, F), (19, F)]),
 ("mod", "gestational age", ">40", [(40, F), (40.14, T)]),
 ("mod", "fetal weight", ">4000", [(4000, F), (4001, T)]),
 ("high", "short interpregnancy", "<6", [(5, T), (6, F)]),
 ("high", "fibroids", "≥3", [(2, F), (3, T)]),
 ("con233", "early-term", "<39", [(38.86, T), (39, F)]),
 ("sc322", "weeks", "<39", [(38.86, T), (39, F)]),
 ("t268", "weeks", "<37", [(36.86, T), (37, F)]),
 ("t284", "weeks", "<37", [(36.86, T), (37, F)]),
 ("fail", "dilation", "4+", [(3.9, F), (4, T)]),
 ("fail", "nulliparous", "3+", [(2, F), (2.5, F), (3, T)]),
 ("fail", "multiparous", "2+", [(1.9, F), (2, T), (2.5, T)]),
]
NUM_TIMING = [("sc319b", "<72", [(71, T), (72, F)]), ("cv445", "<30", [(29, T), (30, F)]),
              ("d494", "≤30", [(29, T), (30, T), (31, F)])]
TIMING = {"ut580": "q15-90min", "t247": "to 41+ weeks", "t252": "39 0/7 - 39 6/7 weeks", "t259": "38 0/7 - 38 6/7 weeks",
          "t262": "37-38 weeks (individualized)", "t266": "36 0/7 - 37 0/7 weeks", "t272": "36 0/7 - 37 0/7 weeks",
          "t277": "37 0/7 - 38 6/7 weeks", "t282": "36 0/7 - 37 0/7 weeks", "t287": "to 38 6/7 weeks",
          "t293": "34 0/7 - 35 6/7 weeks", "ev818": "at 39 weeks", "ev824": "36-37 weeks", "ev830": "at 38 weeks",
          "txa": "within 3 hours of delivery", "con228": "32-34 weeks", "ipi701": "<6 months",
          "fs191": "weekly or biweekly, starting at 32-34 weeks (individualized based on risk)",
          "ipi697": "≥18-24 months between delivery and next conception", "s517": "IMMEDIATELY"}
# ---- Asserted timing (O1 lesson): the one window the statement asserts must equal the source window, which must also be
# the actionTiming text's window and occur on the pinned source line. Hand-written: anchor -> window.
ASSERTED = {"t247": "41+ weeks", "t252": "39 0/7 - 39 6/7 weeks", "t259": "38 0/7 - 38 6/7 weeks", "t262": "37-38 weeks",
            "t266": "36 0/7 - 37 0/7 weeks", "t272": "36 0/7 - 37 0/7 weeks", "t277": "37 0/7 - 38 6/7 weeks",
            "t282": "36 0/7 - 37 0/7 weeks", "t287": "38 6/7 weeks", "t293": "34 0/7 - 35 6/7 weeks", "ev818": "39 weeks",
            "ev824": "36-37 weeks", "ev830": "38 weeks"}
TOKEN = re.compile(r"\d+ \d/7 - \d+ \d/7 weeks|\d+-\d+ weeks|\d+ \d/7 weeks|\d+\+? weeks")
# ---- V2 action identity: anchor -> (words the statement keeps, words it must not contain). Located by excerpt.
VERBS = {
 "ufoley": (["urinary", "urine output"], ["transcervical", "balloon", "ripening"]),
 "foley": (["transcervical", "balloon"], ["urine", "bladder"]),
 "di689": (["scheduling"], ["visit (6"]), "di688": (["counseling"], ["provision"]), "v724b": (["provision"], ["counseling"]),
 "fp735": (["counseling", "ultrasound"], []), "fp734": (["counseling", "remains an option"], []),
 "ev815": (["offered"], []), "ck314": (["checklist"], []), "ck305": (["checklist", "confirm"], []),
 "modc": (["counseling"], []), "cap15": (["capability"], []), "cv445": (["target"], []), "d494": (["target"], []),
 "s498": (["recognize"], []), "dino409": (["surveillance"], []), "di686": (["activity restrictions"], []),
 "lab210": (["type and screen update"], []), "sc320": (["crossmatch"], []), "calcnot": (["do not determine"], []),
}
# ---- V5 statement qualifiers (hedges, delegations, restrictions) that must survive paraphrase.
NO_TIMING = {"txa2"}  # "may repeat once": a repeat count, no interval (§27.2)
QUAL = {"ut580": ["(max 8 doses)"], "t262": ["(individualized)"], "fs191": ["individualized"], "dino406": ["if possible"], "ls432": ["when possible"],
        "rx804": ["if possible"], "ev815": ["most women"], "rx800": ["cautiously"], "t256": ["not routinely"],
        "s519": ["temporizing only"], "ev822": ["may be candidates"], "t247": ["if otherwise uncomplicated"],
        "us180": ["if needed"], "t288": ["may be considered"], "doc25": ["unknown"], "ipi697": ["≥18-24"],
        "miso418": ["only"], "dino408": ["only if"], "ga374": ["reserved for"]}
# ---- Event binding (§8.1-8.3): each word set must co-occur in exactly one condition text of the record.
BINDING = [("high", ("myomectomy", "≥3 fibroids")), ("high", ("myomectomy", "fundal/intramural")),
           ("high", ("<6 months", "after myomectomy")), ("low", ("twin", "one prior low transverse")),
           ("low", ("cavity entry", "that prior myomectomy")), ("low", ("complete documentation", "that prior myomectomy")),
           ("mod", ("arrest disorder", "prior cesarean indication")), ("t287", ("cavity entry", "that myomectomy")),
           ("fail", ("arrest of descent", "3+ hours", "nulliparous")), ("fail", ("arrest of descent", "2+ hours", "multiparous")),
           ("fail", ("arrest of dilation", "adequate contractions")), ("ev828", ("myomectomy", "cavity entry"))]

# ---- V6 counts (the submitted records; the checker reports the same figures).
COUNTS = {"records": 294, "distinct": 292, "conditions": 525, "groups": 55, "ambiguities": 132, "structural": 24, "omissions": 6}
REL_COUNTS = {"about": 8, "depends-on": 4, "follows": 8, "refines": 32, "alternative-to": 6, "exception-to": 2, "restates": 2}
PATTERNS = {"alternative-recommendations": 10, "completion-of-earlier-actions": 4, "conditional-follow-up": 6,
            "conjunctions-alternatives": 127, "dependent-decisions": 3, "exclusions-contraindications": 16,
            "missing-source-information": 7, "mixed-evidence-scope": 36, "multiple-indications": 3, "other": 33,
            "provider-judgment": 7, "repeated-assessment": 32, "required-prerequisites": 5, "temporal-conditions": 183}
READING_DEPENDENT = {"conjunctions-alternatives": 10, "mixed-evidence-scope": 2, "multiple-indications": 14, "other": 1,
                     "required-prerequisites": 2, "temporal-conditions": 2}
DERIVED = {"alternative-recommendations": ("alternative-to", "both"), "conditional-follow-up": ("follows", "from"),
           "dependent-decisions": ("depends-on", "from"), "conflicting-recommendations": ("conflicts-with", "both")}


def locate(recs, P):
    ids = {}
    for name, spec in A.items():
        first, last, pre, modality = spec[:4]
        ms = spec[4] if len(spec) > 4 else None
        hits = [r["id"] for r in recs if r["source"]["lines"] == [first, last] and r["source"]["excerpt"].startswith(pre)
                and r["modality"] == modality
                and (ms is None or (r.get("modalitySource") or {}).get("lines", [None])[0] == ms)]
        if len(hits) != 1:
            P.append(("ANCHOR", f"{name}: {len(hits)} records at {first}-{last} with excerpt {pre!r} ({modality})"))
        else:
            ids[name] = hits[0]
    return ids


def concepts(r, keys):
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


def all_logics(r):
    out = [r.get("logic")] if r.get("logic") else []
    out += [x["logic"] for a in r.get("ambiguities", []) for x in a["readings"] if x.get("logic")]
    return out


def v_relations(recs, ids, nm, by, P):
    seen = [(x["type"], nm(r["id"]), nm(x["target"])) for r in recs for x in r.get("relations", [])]
    if len(seen) != len(set(seen)):
        P.append(("COUNT", f"duplicate relations: {sorted(x for x in set(seen) if seen.count(x) > 1)}"))
    seen = set(seen)
    for t, pairs, cat in (("alternative-to", ALT, "ALT"), ("follows", FOLLOWS, "FOLLOWS"), ("about", ABOUT, "ABOUT"),
                          ("depends-on", DEPENDS, "DEP"), ("exception-to", EXCEPTION, "EXCEPT"),
                          ("restates", RESTATES, "REFINES"), ("refines", SPEC["REFINES"], "REFINES"),
                          ("conflicts-with", CONFLICTS, "CONFLICT")):
        want = {(t, a, b) for a, b in pairs}
        got = {x for x in seen if x[0] == t}
        for x in sorted(want - got):
            P.append((cat, f"missing {x[0]} {x[1]} -> {x[2]}"))
        for x in sorted(got - want):
            P.append((cat, f"unexpected {x[0]} {x[1]} -> {x[2]}"))
    for a, b in NOT_REFINES:
        if ("refines", a, b) in seen or ("restates", a, b) in seen:
            P.append(("REFINES", f"decided non-refinement recorded: {a} -> {b}"))
    for t, a, b in seen:
        if t == "alternative-to" and a in ids and b in ids:
            ra, rb = by[ids[a]], by[ids[b]]
            if ra.get("group") is None or ra.get("group") != rb.get("group"):
                P.append(("ALT", f"{a} -> {b}: split alternatives without one group"))
            if any(x["type"] == "alternative-to" for x in rb.get("relations", [])):
                P.append(("ALT", f"{a} -> {b}: target is not a first alternative"))
    cls = lambda i: by[i]["modality"] == "definitional"
    for r in recs:  # refines/restates never cross classification versus action
        for x in r.get("relations", []):
            if x["type"] in ("refines", "restates") and x["target"] in by and cls(r["id"]) != cls(x["target"]):
                P.append(("IDENTITY", f"{nm(r['id'])} {x['type']} {nm(x['target'])}: classification versus action"))


def v_asserted(recs, ids, by, P):
    """The statement asserts exactly one window, equal to the source window; actionTiming and the source line agree."""
    lines = open(SOURCE, encoding="utf-8").read().split("\n")
    for a, want in ASSERTED.items():
        r = by.get(ids.get(a))
        if r is None:
            continue  # reported as ANCHOR
        line = A[a][0]
        if want not in lines[line - 1]:
            P.append(("ASSERTED", f"{a}: expected window {want!r} is not on source line {line} (spec error)")); continue
        got = TOKEN.findall(r["statement"])
        if not got:
            P.append(("ASSERTED", f"{line}: {a} asserted timing missing"))
        elif len(got) > 1:
            P.append(("ASSERTED", f"{line}: {a} multiple asserted timings {got}"))
        elif got[0] != want:
            P.append(("ASSERTED", f"{line}: {a} asserted timing {got[0]!r}, source {want!r}"))
        tm = (r.get("actionTiming") or {}).get("text", "")
        if TOKEN.findall(tm) != [want]:
            P.append(("ASSERTED", f"{line}: {a} actionTiming {tm!r}, source {want!r}"))


def v_binding(recs, ids, by, P):
    for a, words in BINDING:
        r = by.get(ids.get(a))
        if r is None:
            continue
        hits = [c["text"] for c in r["conditions"] if all(w in c["text"] for w in words)]
        if len(hits) != 1:
            P.append(("BINDING", f"{a}: {words} bound in {len(hits)} condition texts"))


def v_members(recs, ids, nm, P):
    """Exact pattern membership by anchor (catches same-total swaps); excluded records named with evidence."""
    for p, want in MEMBERS.items():
        got = {nm(r["id"]) for r in recs if p in r["patterns"]}
        for a in sorted(want - got):
            P.append(("MEMBER", f"{p}: missing {a}"))
        for a in sorted(got - want):
            P.append(("MEMBER", f"{p}: unexpected {a}"))
    for a in sorted(RA_OUT):
        if a in ids and "repeated-assessment" in next(r for r in recs if r["id"] == ids[a])["patterns"]:
            P.append(("MEMBER", f"repeated-assessment: excluded record {a} holds it"))


def v_links(recs, ids, nm, by, P):
    """Decided removals, follows direction and basis, depends-on basis, guards kept (§27.3, §27.4)."""
    seen = {(x["type"], nm(r["id"]), nm(x["target"])) for r in recs for x in r.get("relations", [])}
    for a, b in NOT_FOLLOWS:
        if ("follows", a, b) in seen:
            P.append(("FOLLOWS", f"unsupported follows reintroduced: {a} -> {b}"))
    for a, b in NOT_DEPENDS:
        if ("depends-on", a, b) in seen:
            P.append(("DEP", f"unsupported depends-on reintroduced: {a} -> {b}"))
    for r in recs:
        for x in r.get("relations", []):
            if x["type"] == "follows" and x["target"] in by and by[x["target"]]["source"]["lines"][0] > r["source"]["lines"][0]:
                P.append(("FOLLOWS", f"direction: {nm(r['id'])} follows the later {nm(x['target'])}"))
    for a, (where, words) in FOLLOW_BASIS.items():
        r = by.get(ids.get(a))
        if r is None:
            continue
        ok = words in r["statement"] if where == "stmt" else any(words in c["text"] for c in r["conditions"])
        if not ok:
            P.append(("FOLLOWS", f"{a}: trigger {words!r} not in the record"))
    for (a, b), words in DEP_BASIS.items():
        r = by.get(ids.get(a))
        if r is None:
            continue
        cs = [c["id"] for c in r["conditions"] if words in c["text"]]
        logics = all_logics(r) or [" ".join(c["id"] for c in r["conditions"])]
        if len(cs) != 1 or not all(re.search(rf"\b{cs[0]}\b", lg) for lg in logics):
            P.append(("DEP", f"{a} -> {b}: no condition naming {words!r} in every reading"))
    for a, (n, roles) in GUARDS.items():
        r = by.get(ids.get(a))
        if r is None:
            continue
        if len(r["conditions"]) != n:
            P.append(("GUARD", f"{a}: conditions {len(r['conditions'])}, expected {n}"))
        for sub_, role in roles.items():
            if [c["role"] for c in r["conditions"] if sub_ in c["text"]] != [role]:
                P.append(("GUARD", f"{a}: guard {sub_!r} lost or changed"))
    for a, frag in GUARD_LOGIC.items():
        r = by.get(ids.get(a))
        if r is not None and frag not in (all_logics(r) or [""])[0]:
            P.append(("GUARD", f"{a}: logic lacks {frag!r}"))


def v_line482(d, recs, ids, nm, P):
    """Coverage partition exact; the 482 occurrence recorded alone, without imported scope or relations (§27.5)."""
    got = [(s["lines"][0], s["lines"][1], s["disposition"], s.get("reason")) for s in d["coverage"]]
    if got != COVERAGE:
        P.append(("COVER", f"coverage partition differs: {sorted(set(got) ^ set(COVERAGE))}"))
    for r in recs:
        cited = [r["source"]] + [c["source"] for c in r["conditions"]]
        if any(set(range(s["lines"][0], s["lines"][1] + 1)) & STAT_LINES for s in cited):
            P.append(("COVER", f"{nm(r['id'])}: cites a rupture-risk statistic line (474-487)"))
    r = next((x for x in recs if x["id"] == ids.get("risk482")), None)
    if r is None:
        P.append(("COVER", "482: the misoprostol occurrence is not recorded")); return
    if r["conditions"]:
        P.append(("SCOPE482", f"risk482: conditions {[c['text'] for c in r['conditions']]} (none stated)"))
    if r.get("relations") or any(x["target"] == r["id"] for q in recs for x in q.get("relations", [])):
        P.append(("SCOPE482", "risk482: relations recorded (all reading-dependent)"))
    low = r["statement"].lower()
    if "contraindicated" not in low or any(w in low for w in NOT_IN_482):
        P.append(("SCOPE482", f"risk482: statement {r['statement']!r}"))
    am = r.get("ambiguities", [])
    if len(am) != 1 or am[0]["kind"] != "reference" or any({"logic", "absent", "unconditional"} & set(x) for x in am[0]["readings"]):
        P.append(("SCOPE482", "risk482: ambiguity on the row's use missing or structural"))


def v_checklist(by, ids, P):
    for a, words in CHECKLIST.items():
        r = by.get(ids.get(a))
        for w in (words if r else []):
            hits = [c for c in r["conditions"] if w in c["text"]]
            if len(hits) != 1 or hits[0]["role"] != "prerequisite":
                P.append(("CHECKLIST", f"{a}: item {w!r} not kept in exactly one prerequisite"))


def verify(d, claims=None):
    P = []
    recs = d["requirements"]
    by = {r["id"]: r for r in recs}
    ids = locate(recs, P)
    name = {v: k for k, v in ids.items()}
    nm = lambda i: name.get(i, i)
    v_relations(recs, ids, nm, by, P)
    v_asserted(recs, ids, by, P)
    v_binding(recs, ids, by, P)
    v_members(recs, ids, nm, P)
    v_links(recs, ids, nm, by, P)
    v_line482(d, recs, ids, nm, P)
    v_checklist(by, ids, P)
    for a in NO_TIMING:
        r = by.get(ids.get(a))
        if r is not None and r.get("actionTiming"):
            P.append(("TEMPORAL", f"{a}: actionTiming {r['actionTiming']['text']!r} (a repeat count is not a time)"))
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
    for a, sub in NEVER_NEGATED:
        r = by.get(ids.get(a))
        if r is None:
            continue
        cids = [c["id"] for c in r["conditions"] if sub in c["text"]]
        for cid in cids:
            if any(re.search(rf"\bnot\s+{cid}\b", lg) for lg in all_logics(r)):
                P.append(("POLARITY", f"{a}: {sub!r} ({cid}) negated"))
    for a, sub, prov in PROVENANCE:
        r = by.get(ids.get(a))
        if r is not None and [c["provenance"] for c in r["conditions"] if sub in c["text"].lower()] != [prov]:
            P.append(("PROVENANCE", f"{a}: condition {sub!r} provenance is not {prov}"))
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
    ops = {"≥": lambda v, t: v >= t, ">": lambda v, t: v > t, "<": lambda v, t: v < t, "≤": lambda v, t: v <= t}

    def bound(text):
        """the first bound written in the text (the one the record actually holds), or None."""
        m = re.search(r"(≥|≤|>|<)\s*([\d,.]+)|([\d.]+)\+", text)
        if m is None:
            return None
        return ("≥", float(m.group(3))) if m.group(3) else (m.group(1), float(m.group(2).replace(",", "")))
    for a, sub, b, rows in NUMERIC:
        r = by.get(ids.get(a))
        if r is None:
            continue
        cs = [c for c in r["conditions"] if sub in c["text"]]
        if len(cs) != 1:
            P.append(("NUMERIC", f"{a}: {len(cs)} conditions with {sub!r}")); continue
        if b not in cs[0]["text"]:
            P.append(("NUMERIC", f"{a}: condition {cs[0]['text']!r} does not keep {b!r}"))
        if bound(cs[0]["text"]) is None:
            P.append(("NUMERIC", f"{a}: condition {cs[0]['text']!r} holds no bound")); continue
        op, val = bound(cs[0]["text"])
        for v, w in rows:
            if ops[op](v, val) != w:
                P.append(("NUMERIC", f"{a} {sub}: value {v} -> {ops[op](v, val)} under {op}{val:g}, expected {w}"))
    for a, b, rows in NUM_TIMING:
        r = by.get(ids.get(a))
        if r is None:
            continue
        tm = (r.get("actionTiming") or {}).get("text", "")
        if b not in tm or b not in r["statement"]:
            P.append(("NUMERIC", f"{a}: timing {tm!r} / statement does not keep {b!r}"))
        if bound(tm) is None:
            continue
        op, val = bound(tm)
        for v, w in rows:
            if ops[op](v, val) != w:
                P.append(("NUMERIC", f"{a}: value {v} -> {ops[op](v, val)} under {op}{val:g}, expected {w}"))
    for a, txt in TIMING.items():
        r = by.get(ids.get(a))
        if r is not None and (r.get("actionTiming") or {}).get("text") != txt:
            P.append(("TEMPORAL", f"{a}: actionTiming {(r.get('actionTiming') or {}).get('text')!r}, expected {txt!r}"))
    for a, (keep, never) in VERBS.items():
        r = by.get(ids.get(a))
        if r is None:
            continue
        s = r["statement"].lower()
        for w in keep:
            if w not in s:
                P.append(("ACTION", f"{a}: statement lost the action words {w!r}"))
        for w in never:
            if w in s:
                P.append(("ACTION", f"{a}: statement names another action ({w!r})"))
    for a, words in QUAL.items():
        r = by.get(ids.get(a))
        for w in (words if r else []):
            if w not in r["statement"].lower():
                P.append(("QUALIFIER", f"{a}: statement lost {w!r}"))
    # groups: shared conditions on every member (omission members carry none)
    gs = {}
    for r in recs:
        if r.get("group"):
            gs.setdefault(r["group"], []).append(r)
    for g in d["groups"]:
        for m in gs.get(g["id"], []):
            have = {(c["source"]["lines"][0], c["source"]["excerpt"]) for c in m["conditions"]}
            for s in g["shared"]:
                if (s["lines"][0], s["excerpt"]) not in have:
                    P.append(("GROUP", f"{nm(m['id'])} ({g['id']}) lacks shared {s['excerpt']!r}"))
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
    for p, (t, side) in DERIVED.items():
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


# ---- mutations (deep copies) by anchor name. Every helper raises if its target is missing; a setup error is never a detection.
IDS = {}


def rec(d, a):
    hits = [r for r in d["requirements"] if r["id"] == IDS[a]]
    if len(hits) != 1:
        raise LookupError(f"mutation target {a}: {len(hits)} records")
    return hits[0]


def rels(d, a, f):
    r = rec(d, a); r["relations"] = f(r.get("relations", []))
    if not r["relations"]:
        r.pop("relations")


def add_rel(d, a, t, b):
    rels(d, a, lambda xs: xs + [{"type": t, "target": IDS[b], "note": "fault"}])


def drop_rel(d, a, t, b=None):
    before = len(rec(d, a).get("relations", []))
    rels(d, a, lambda xs: [x for x in xs if not (x["type"] == t and (b is None or x["target"] == IDS[b]))])
    if len(rec(d, a).get("relations", [])) == before:
        raise LookupError(f"{a}: no {t} relation to drop")


def cond(d, a, sub, **kw):
    cs = [c for c in rec(d, a)["conditions"] if sub in c["text"]]
    if not cs:
        raise LookupError(f"{a}: no condition {sub!r}")
    for c in cs:
        c.update(kw)


def struct_amb(r):
    return next(a for a in r["ambiguities"] if any("logic" in x or "absent" in x or "unconditional" in x for x in a["readings"]))


def amb_logic(d, a, f):
    f(struct_amb(rec(d, a))["readings"])


def drop_amb(d, a, logic):
    r = rec(d, a)
    r["ambiguities"] = [x for x in r["ambiguities"] if x is not struct_amb(r)]
    if not r["ambiguities"]:
        r.pop("ambiguities")
    r["logic"] = logic


def statement(d, a, old, new):
    r = rec(d, a)
    if old not in r["statement"]:
        raise LookupError(f"{a}: statement lacks {old!r}")
    r["statement"] = r["statement"].replace(old, new)


def pat(d, a, add=None, drop=None):
    r = rec(d, a)
    if drop:
        r["patterns"] = [p for p in r["patterns"] if p != drop]
    if add and add not in r["patterns"]:
        r["patterns"].append(add)


def reading_logic(d, a, i, old, new):
    x = struct_amb(rec(d, a))["readings"][i]
    if old not in x["logic"]:
        raise LookupError(f"{a} reading {i}: logic lacks {old!r}")
    x["logic"] = x["logic"].replace(old, new)


def drop_rel_k(d, a, t, b=None):
    """drop_rel, keeping an emptied relations list (a valid record), so detection cannot come from E-FIELD."""
    drop_rel(d, a, t, b); rec(d, a).setdefault("relations", [])


def cid(d, a, sub):
    return next(c["id"] for c in rec(d, a)["conditions"] if sub in c["text"])


# (id, group, mutation, intended category, function, evidence substring or None)
FAULTS = [
 # A: logic, connectives, enumeration, qualifier scope, polarity
 ("A1", "A", "low: 65 qualifier scope collapsed to reading A (B dropped)", "TRUTH",
  lambda d: amb_logic(d, "low", lambda rs: [rs.pop(3), rs.pop(1)]), "T5 low"),
 ("A2", "A", "low: reading B keeps documentation positive (B = A)", "TRUTH",
  lambda d: reading_logic(d, "low", 1, "not c8", "c8"), "T5 low"),
 ("A3", "A", "low: 'unknown scar type' recorded as 'not classical' (negated)", "POLARITY",
  lambda d: [reading_logic(d, "low", i, "(c3 and not c4)" if i < 2 else "c3 and not c4", "(not c3 and not c4)" if i < 2 else "not c3 and not c4")
             for i in range(4)], "'scar type unknown'"),
 ("A4", "A", "low: suspicion exception dropped from the any-A reading", "TRUTH",
  lambda d: reading_logic(d, "low", 0, "(c3 and not c4)", "c3"), "T3 low"),
 ("A5", "A", "us163: '/' fixed to 'or' (connective ambiguity removed)", "TRUTH",
  lambda d: drop_amb(d, "us163", "c1 and c2 and (c3 or c4)"), "T32 us163"),
 ("A6", "A", "fail: 'or' at 436 recorded as 'and'", "TRUTH",
  lambda d: amb_logic(d, "fail", lambda rs: [x.update(logic=x["logic"].replace("(c3 or c4)", "(c3 and c4)")) for x in rs]), "T11 fail"),
 ("A7", "A", "fail: patient request dropped (only 'maternal exhaustion' kept)", "TRUTH",
  lambda d: amb_logic(d, "fail", lambda rs: [x.update(logic=x["logic"].replace("(c6 or c7)", "c6")) for x in rs]), "T12 fail"),
 ("A8", "A", "abs: sub-list crossing collapsed (sub-list always 'any')", "TRUTH",
  lambda d: amb_logic(d, "abs", lambda rs: [rs.pop(3), rs.pop(1)]), "T8 abs"),
 ("A9", "A", "rep: 'no cervical or vaginal extension' recorded positive", "TRUTH",
  lambda d: amb_logic(d, "rep", lambda rs: [x.update(logic=x["logic"].replace("not c7", "c7")) for x in rs]), "T14b rep"),
 ("A10", "A", "cs538: 'no existing epidural' recorded positive", "TRUTH",
  lambda d: rec(d, "cs538").update(logic="c1 and c2 and c3"), "T16c cs538"),
 ("A11", "A", "cs537: 'adequate level achievable quickly' dropped", "TRUTH",
  lambda d: rec(d, "cs537").update(logic="c1 and c2 and c3"), "T18a cs537"),
 ("A12", "A", "chc: '(if no contraindications)' recorded positive", "TRUTH",
  lambda d: rec(d, "chc").update(logic="c1 and c2"), "T23a chc"),
 ("A13", "A", "t252: 'Low Transverse Scar' reference fixed to the single-scar reading", "TRUTH",
  lambda d: drop_amb(d, "t252", "c1 and c2"), "T27 t252"),
 ("A14", "A", "ev830: scope fixed to 'every patient'", "TRUTH", lambda d: drop_amb(d, "ev830", "c1"), "T28 ev830"),
 ("A15", "A", "po602: 'or' recorded as 'and'", "TRUTH", lambda d: rec(d, "po602").update(logic="c1 and c2 and (c3 and c4)"), "T30a po602"),
 ("A16", "A", "foleyrm: 'or when spontaneously expelled' dropped", "TRUTH",
  lambda d: rec(d, "foleyrm").update(logic="c1 and c2"), "T31b foleyrm"),
 ("A17", "A", "v723a: 'if rupture' extended to depression screening", "TRUTH",
  lambda d: (rec(d, "v723a")["conditions"].append(copy.deepcopy(rec(d, "v723b")["conditions"][2])),
             rec(d, "v723a").update(logic="c1 and c2 and c3")), "T29c v723a"),
 ("A18", "A", "di686: qualifier scope collapsed to 'governs the whole instruction'", "TRUTH",
  lambda d: drop_amb(d, "di686", "c1 and c2"), "T24 di686"),
 # B: relations
 ("B1", "B", "ns loses alternative-to lr", "ALT", lambda d: drop_rel(d, "ns", "alternative-to"), "missing alternative-to ns -> lr"),
 ("B2", "B", "barr alternative-to chc (not the first alternative)", "ALT",
  lambda d: (drop_rel(d, "barr", "alternative-to"), add_rel(d, "barr", "alternative-to", "chc")), "target is not a first alternative"),
 ("B3", "B", "cs537 alternative-to cs536 (branches recorded as alternatives)", "ALT",
  lambda d: (add_rel(d, "cs537", "alternative-to", "cs536"), pat(d, "cs537", add="alternative-recommendations"),
             pat(d, "cs536", add="alternative-recommendations")), "unexpected alternative-to cs537 -> cs536"),
 ("B4", "B", "reas loses follows ns (replaces 82ef062 B4: hyst -> ut583, removed in repair 1)", "FOLLOWS",
  lambda d: drop_rel(d, "reas", "follows", "ns"), "missing follows reas -> ns"),
 ("B5", "B", "direction reversed: foley follows foleyrm", "FOLLOWS",
  lambda d: (drop_rel(d, "foleyrm", "follows"), add_rel(d, "foley", "follows", "foleyrm"), pat(d, "foleyrm", drop="conditional-follow-up"),
             pat(d, "foley", add="conditional-follow-up")), "unexpected follows foley -> foleyrm"),
 ("B6", "B", "fail loses depends-on fhr456 (replaces 82ef062 B6: oxy401 -> fhr459, removed in repair 1)", "DEP",
  lambda d: drop_rel(d, "fail", "depends-on", "fhr456"), "missing depends-on fail -> fhr456"),
 ("B7", "B", "incsurv depends-on high (open 'high-risk features' referent)", "DEP",
  lambda d: (add_rel(d, "incsurv", "depends-on", "high"), pat(d, "incsurv", add="dependent-decisions")), "unexpected depends-on incsurv -> high"),
 ("B8", "B", "ci581 exception-to ut577 (wrong agent)", "EXCEPT",
  lambda d: (drop_rel(d, "ci581", "exception-to"), add_rel(d, "ci581", "exception-to", "ut577")), "unexpected exception-to ci581 -> ut577"),
 ("B9", "B", "om_anes loses about cs538", "ABOUT", lambda d: drop_rel(d, "om_anes", "about", "cs538"), "missing about om_anes -> cs538"),
 ("B10", "B", "conflicts-with t259 added on t252 (reading-dependent incompatibility)", "CONFLICT",
  lambda d: (add_rel(d, "t252", "conflicts-with", "t259"), pat(d, "t252", add="conflicting-recommendations"),
             pat(d, "t259", add="conflicting-recommendations")), "unexpected conflicts-with t252 -> t259"),
 ("B11", "B", "rep alternative-to hyst (both considerations, different triggers)", "ALT",
  lambda d: (add_rel(d, "hyst", "alternative-to", "rep"), pat(d, "hyst", add="alternative-recommendations"),
             pat(d, "rep", add="alternative-recommendations")), "unexpected alternative-to hyst -> rep"),
 # C: refines / restates / identity
 ("C1", "C", "ufoley (urinary) refines foley (cervical balloon)", "REFINES", lambda d: add_rel(d, "ufoley", "refines", "foley"),
  "unexpected refines ufoley -> foley"),
 ("C2", "C", "di689 (scheduling) refines v725 (visit counseling)", "REFINES", lambda d: add_rel(d, "di689", "refines", "v725"),
  "unexpected refines di689 -> v725"),
 ("C3", "C", "ft652 refines vb645 (cross-population, decision §15)", "REFINES", lambda d: add_rel(d, "ft652", "refines", "vb645"),
  "decided non-refinement recorded: ft652 -> vb645"),
 ("C4", "C", "lab_cbc refines lab52 (cross-occasion, decision §15)", "REFINES", lambda d: add_rel(d, "lab_cbc", "refines", "lab52"),
  "decided non-refinement recorded: lab_cbc -> lab52"),
 ("C5", "C", "ev822 (permission) refines low (classification)", "IDENTITY", lambda d: add_rel(d, "ev822", "refines", "low"),
  "ev822 refines low: classification versus action"),
 ("C6", "C", "remove the valid refinement d494 -> cv445", "REFINES", lambda d: drop_rel(d, "d494", "refines"), "missing refines d494 -> cv445"),
 ("C7", "C", "ev816 restates t246 instead of epi366", "REFINES",
  lambda d: (drop_rel(d, "ev816", "restates"), add_rel(d, "ev816", "restates", "t246")), "unexpected restates ev816 -> t246"),
 ("C8", "C", "ufoley statement names the cervical balloon", "ACTION",
  lambda d: statement(d, "ufoley", "(urinary) Foley catheter", "transcervical Foley balloon"), "ufoley: statement"),
 ("C9", "C", "di688 counseling replaced by provision", "ACTION",
  lambda d: statement(d, "di688", "contraception counseling", "contraception provision"), "di688: statement"),
 ("C10", "C", "ev815 'offered' replaced by performing TOLAC", "ACTION",
  lambda d: statement(d, "ev815", "should be offered TOLAC", "should undergo TOLAC"), "ev815: statement lost"),
 # D: existence, necessity, numbers, timing, asserted timing
 ("D1", "D", "fac absent reading replaced by a present reading", "EXIST",
  lambda d: amb_logic(d, "fac", lambda rs: rs[0].pop("absent")), "absent readings"),
 ("D2", "D", "proc304 absent reading removed (checklist made to direct TOLAC)", "EXIST",
  lambda d: amb_logic(d, "proc304", lambda rs: (rs[0].pop("absent"), rs[0].update(logic="c1 and c2 and c3 and c4 and c5 and c6"))),
  "absent readings"),
 ("D3", "D", "dino408 'only if' prerequisite recorded as indication", "POLARITY", lambda d: cond(d, "dino408", "benefit", role="indication"),
  "dino408: condition 'benefit outweighs'"),
 ("D4", "D", "ga374 'Reserved for' emergency recorded as indication", "POLARITY", lambda d: cond(d, "ga374", "emergency", role="indication"),
  "ga374"),
 ("D5", "D", "mod '<18 months' becomes '≤18 months'", "NUMERIC",
  lambda d: cond(d, "mod", "interpregnancy", text="interpregnancy interval ≤18 months"), "mod interpregnancy: value 18"),
 ("D6", "D", "high '≥3 fibroids' becomes '>3 fibroids'", "NUMERIC",
  lambda d: cond(d, "high", "fibroids", text="prior myomectomy with >3 fibroids removed"), "high fibroids: value 3"),
 ("D7", "D", "fail '2+ hours (multiparous)' becomes '3+ hours (multiparous)'", "NUMERIC",
  lambda d: cond(d, "fail", "multiparous", text="arrest of descent: 3+ hours (multiparous)"), "fail multiparous"),
 ("D8", "D", "d494 '≤30' becomes '<30' (statement and timing)", "NUMERIC",
  lambda d: (statement(d, "d494", "≤30", "<30"), rec(d, "d494")["actionTiming"].update(text="decision-to-delivery <30 minutes")),
  "d494: timing"),
 ("D9", "D", "t268 '<37 weeks' becomes '<36 weeks'", "NUMERIC", lambda d: cond(d, "t268", "<37", text="<36 weeks"), "t268 weeks: value 36.86"),
 ("D10", "D", "t252 asserted window 39 -> 38 weeks (statement only)", "ASSERTED",
  lambda d: statement(d, "t252", "39 0/7 - 39 6/7 weeks", "38 0/7 - 38 6/7 weeks"), "252: t252 asserted timing '38 0/7 - 38 6/7 weeks'"),
 ("D11", "D", "t293 asserted window removed from the statement", "ASSERTED",
  lambda d: statement(d, "t293", "delivery at 34 0/7 - 35 6/7 weeks", "delivery as planned"), "293: t293 asserted timing missing"),
 ("D12", "D", "t266 contradictory second window added", "ASSERTED",
  lambda d: statement(d, "t266", "36 0/7 - 37 0/7 weeks", "36 0/7 - 37 0/7 weeks or 37 0/7 - 38 6/7 weeks"), "266: t266 multiple asserted timings"),
 ("D13", "D", "t277 actionTiming 37 -> 38 weeks, statement kept", "ASSERTED",
  lambda d: rec(d, "t277")["actionTiming"].update(text="38 0/7 - 38 6/7 weeks"), "277: t277 actionTiming"),
 ("D14", "D", "ev830 asserted 38 -> 39 weeks (statement and timing)", "ASSERTED",
  lambda d: (statement(d, "ev830", "at 38 weeks", "at 39 weeks"), rec(d, "ev830")["actionTiming"].update(text="at 39 weeks")),
  "830: ev830 asserted timing '39 weeks'"),
 ("D15", "D", "txa anchor changed to 'within 3 hours of onset'", "TEMPORAL",
  lambda d: rec(d, "txa")["actionTiming"].update(text="within 3 hours of onset"), "txa: actionTiming"),
 # E: qualifiers, binding, provenance, groups, counts
 ("E1", "E", "t262 statement drops '(individualized)'", "QUALIFIER", lambda d: statement(d, "t262", " (individualized)", ""),
  "t262: statement lost '(individualized)'"),
 ("E2", "E", "dino406 statement drops 'if possible'", "QUALIFIER", lambda d: statement(d, "dino406", " if possible", ""),
  "dino406: statement lost 'if possible'"),
 ("E3", "E", "high: '≥3 fibroids' split from its myomectomy (attribute unbound)", "BINDING",
  lambda d: cond(d, "high", "fibroids", text="≥3 fibroids removed"), "high: ('myomectomy', '≥3 fibroids')"),
 ("E4", "E", "low: cavity entry no longer bound to 'that prior myomectomy'", "BINDING",
  lambda d: cond(d, "low", "cavity entry", text="cavity entry"), "low: ('cavity entry', 'that prior myomectomy')"),
 ("E5", "E", "ev815 'most women' recorded explicit (unstated criterion hidden)", "PROVENANCE",
  lambda d: cond(d, "ev815", "most women", provenance="explicit"), "ev815"),
 ("E6", "E", "us175 loses the stage-3 shared condition", "GROUP",
  lambda d: (rec(d, "us175")["conditions"].pop(0), rec(d, "us175").update(logic="c2 and c3".replace("c2", "c1").replace("c3", "c2")),
             [c.update(id=f"c{i + 1}") for i, c in enumerate(rec(d, "us175")["conditions"])]), "lacks shared"),
 ("E7", "E", "report conditional-follow-up = 8 records (the follows edge count after repair 1)", "COUNT",
  lambda d: {"conditional-follow-up": 8}, None),
 ("E8", "E", "t269 'Dexamethasone alternative' recorded as required", "ANCHOR", lambda d: rec(d, "t269").update(modality="required"),
  "t269: 0 records"),
 ("E9", "E", "omission om_cmyo removed (undefined criterion silently dropped)", "ANCHOR",
  lambda d: d["requirements"].remove(rec(d, "om_cmyo")), "om_cmyo: 0 records"),
 # F1 (repair 1, §27.2): repeated-assessment membership and timing
 ("F1a", "F1", "tag moved from ev821 (continuous EFM) to ut580 (treatment doses): total unchanged", "MEMBER",
  lambda d: (pat(d, "ev821", drop="repeated-assessment"), pat(d, "ut580", add="repeated-assessment")),
  "repeated-assessment: unexpected ut580"),
 ("F1b", "F1", "tag moved from vb645 (monitor for bleeding) to adm336 (monitoring initiation): total unchanged", "MEMBER",
  lambda d: (pat(d, "vb645", drop="repeated-assessment"), pat(d, "adm336", add="repeated-assessment")),
  "repeated-assessment: unexpected adm336"),
 ("F1c", "F1", "txa2 'may repeat once' tagged repeated-assessment again", "MEMBER",
  lambda d: pat(d, "txa2", add="repeated-assessment"), "repeated-assessment: unexpected txa2"),
 ("F1d", "F1", "mm358 (monitoring examination) loses the tag", "MEMBER",
  lambda d: pat(d, "mm358", drop="repeated-assessment"), "repeated-assessment: missing mm358"),
 ("F1e", "F1", "ut580 dosing interval dropped from actionTiming (pattern adjusted)", "TEMPORAL",
  lambda d: (rec(d, "ut580").pop("actionTiming"), pat(d, "ut580", drop="temporal-conditions")), "ut580: actionTiming None"),
 ("F1f", "F1", "txa2 repeat count recorded as actionTiming 'once' (pattern adjusted)", "TEMPORAL",
  lambda d: (rec(d, "txa2").update(actionTiming={"text": "may repeat once", "source": {"lines": [587, 587], "excerpt": "may repeat once"}}),
             pat(d, "txa2", add="temporal-conditions")), "txa2: actionTiming"),
 ("F1g", "F1", "ut580 statement drops the repeat count '(max 8 doses)'", "QUALIFIER",
  lambda d: statement(d, "ut580", " (max 8 doses)", ""), "ut580: statement lost"),
 # F2 (repair 1, §27.3): follows
 ("F2a", "F2", "po602 follows mtp reintroduced (protocol activation as transfusion)", "FOLLOWS",
  lambda d: (add_rel(d, "po602", "follows", "mtp"), pat(d, "po602", add="conditional-follow-up")),
  "unsupported follows reintroduced: po602 -> mtp"),
 ("F2b", "F2", "hyst follows the four step-6 regimen entries reintroduced", "FOLLOWS",
  lambda d: ([add_rel(d, "hyst", "follows", t) for t in ("ut575", "ut577", "ut580", "ut583")], pat(d, "hyst", add="conditional-follow-up")),
  "unsupported follows reintroduced: hyst -> ut580"),
 ("F2c", "F2", "valid link reversed: mm356a follows mm356b", "FOLLOWS",
  lambda d: (drop_rel_k(d, "mm356b", "follows"), add_rel(d, "mm356a", "follows", "mm356b"), pat(d, "mm356b", drop="conditional-follow-up"),
             pat(d, "mm356a", add="conditional-follow-up")), "unexpected follows mm356a -> mm356b"),
 ("F2d", "F2", "valid link removed: us175 -> us163 (pattern adjusted)", "FOLLOWS",
  lambda d: (drop_rel_k(d, "us175", "follows"), pat(d, "us175", drop="conditional-follow-up")), "missing follows us175 -> us163"),
 ("F2e", "F2", "related but unsupported producer substituted: po602 follows mtr529 (1:1:1 ratio)", "FOLLOWS",
  lambda d: (add_rel(d, "po602", "follows", "mtr529"), pat(d, "po602", add="conditional-follow-up")),
  "unexpected follows po602 -> mtr529"),
 ("F2f", "F2", "guard lost while correcting the link: po602 'massive transfusion' dropped", "GUARD",
  lambda d: (rec(d, "po602")["conditions"].pop(2), rec(d, "po602")["conditions"][2].update(id="c3"),
             rec(d, "po602").update(logic="c1 and c2 and c3"), pat(d, "po602", drop="multiple-indications"),
             pat(d, "po602", drop="mixed-evidence-scope")), "po602: conditions 3"),
 ("F2g", "F2", "guard lost while correcting the link: hyst 'uterotonics given' dropped", "GUARD",
  lambda d: (rec(d, "hyst").update(conditions=[c for c in rec(d, "hyst")["conditions"] if c["id"] != "c4"]),
             amb_logic(d, "hyst", lambda rs: [x.update(logic=x["logic"].replace("(c3 and c4)", "c3").replace("c3 and c4 and", "c3 and"))
                                              for x in rs])), "hyst: conditions 11"),
 ("F2h", "F2", "same-count replacement: dino409 -> dino408 swapped for po602 -> mtp", "FOLLOWS",
  lambda d: (drop_rel_k(d, "dino409", "follows"), pat(d, "dino409", drop="conditional-follow-up"), add_rel(d, "po602", "follows", "mtp"),
             pat(d, "po602", add="conditional-follow-up")), "missing follows dino409 -> dino408"),
 # F3 (repair 1, §27.4): depends-on
 ("F3a", "F3", "mm357 depends-on sign465 reintroduced (check content as condition)", "DEP",
  lambda d: (add_rel(d, "mm357", "depends-on", "sign465"), pat(d, "mm357", add="dependent-decisions")),
  "unsupported depends-on reintroduced: mm357 -> sign465"),
 ("F3b", "F3", "s498 depends-on fhr456 and sign465 reintroduced", "DEP",
  lambda d: (add_rel(d, "s498", "depends-on", "fhr456"), add_rel(d, "s498", "depends-on", "sign465"), pat(d, "s498", add="dependent-decisions")),
  "unsupported depends-on reintroduced: s498 -> fhr456"),
 ("F3c", "F3", "ck305 depends-on abs reintroduced (eligibility check)", "DEP",
  lambda d: (add_rel(d, "ck305", "depends-on", "abs"), pat(d, "ck305", add="dependent-decisions")),
  "unsupported depends-on reintroduced: ck305 -> abs"),
 ("F3d", "F3", "oxy401 depends-on efm348 and fhr459 reintroduced (shared term)", "DEP",
  lambda d: (add_rel(d, "oxy401", "depends-on", "efm348"), add_rel(d, "oxy401", "depends-on", "fhr459"),
             pat(d, "oxy401", add="dependent-decisions")), "unsupported depends-on reintroduced: oxy401 -> efm348"),
 ("F3e", "F3", "valid dependency removed: modc -> mod (pattern adjusted)", "DEP",
  lambda d: (drop_rel_k(d, "modc", "depends-on"), pat(d, "modc", drop="dependent-decisions")), "missing depends-on modc -> mod"),
 ("F3f", "F3", "wrong producer substituted: modc depends-on high", "DEP",
  lambda d: (drop_rel(d, "modc", "depends-on"), add_rel(d, "modc", "depends-on", "high")), "unexpected depends-on modc -> high"),
 ("F3g", "F3", "eligibility condition added to keep an edge: mm357 'signs of uterine rupture' + depends-on sign465", "GUARD",
  lambda d: (rec(d, "mm357")["conditions"].append(json.loads('{"id": "c2", "text": "signs of uterine rupture", "role": "indication", "scope": "unspecified", "temporal": false, "provenance": "explicit", "source": {"lines": [357, 357], "excerpt": "rupture signs"}}')), rec(d, "mm357").update(logic="c1 and c2"),
             add_rel(d, "mm357", "depends-on", "sign465"), pat(d, "mm357", add="dependent-decisions"),
             pat(d, "mm357", add="conjunctions-alternatives")), "mm357: conditions 2"),
 ("F3h", "F3", "same-count replacement: highrc -> high swapped for mm357 -> sign465", "DEP",
  lambda d: (drop_rel_k(d, "highrc", "depends-on"), pat(d, "highrc", drop="dependent-decisions"), add_rel(d, "mm357", "depends-on", "sign465"),
             pat(d, "mm357", add="dependent-decisions")), "missing depends-on highrc -> high"),
 ("F3i", "F3", "direction reversed: mod depends-on modc", "DEP",
  lambda d: (drop_rel_k(d, "modc", "depends-on"), pat(d, "modc", drop="dependent-decisions"), add_rel(d, "mod", "depends-on", "modc"),
             pat(d, "mod", add="dependent-decisions")), "unexpected depends-on mod -> modc"),
 # F4 (repair 1, §27.5): line 482
 ("F4a", "F4", "474-487 excluded again and the 482 record removed", "COVER",
  lambda d: (d["coverage"][12].update(disposition="excluded", reason="rationale-evidence", note="rupture risk statistics"), d["requirements"].remove(rec(d, "risk482"))),
  "coverage partition differs"),
 ("F4b", "F4", "482 record removed while 450-487 stays analyzed (segments merged)", "COVER",
  lambda d: (d["coverage"][11]["lines"].__setitem__(1, 487), d["coverage"].pop(12), d["requirements"].remove(rec(d, "risk482"))),
  "482: the misoprostol occurrence is not recorded"),
 ("F4c", "F4", "statistic treated as part of the instruction (statement adds 'rupture risk up to 5.6%')", "SCOPE482",
  lambda d: statement(d, "risk482", "contraindicated (", "contraindicated: rupture risk up to 5.6% ("), "risk482: statement"),
 ("F4d", "F4", "'at term' imported from 415 as a condition", "SCOPE482",
  lambda d: (rec(d, "risk482")["conditions"].append(json.loads('{"id": "c1", "text": "at term", "role": "exclusion", "scope": "point-of-care", "temporal": false, "provenance": "explicit", "source": {"lines": [415, 415], "excerpt": "at term"}}')), pat(d, "risk482", add="exclusions-contraindications")),
  "risk482: conditions"),
 ("F4e", "F4", "identical scope asserted: risk482 restates miso415", "REFINES",
  lambda d: add_rel(d, "risk482", "restates", "miso415"), "unexpected restates risk482 -> miso415"),
 ("F4f", "F4", "refinement of the 803 label asserted: risk482 refines rx803b", "REFINES",
  lambda d: add_rel(d, "risk482", "refines", "rx803b"), "unexpected refines risk482 -> rx803b"),
 ("F4g", "F4", "related requirement dropped: the 803 misoprostol contraindication record removed", "ANCHOR",
  lambda d: d["requirements"].remove(rec(d, "rx803b")), "rx803b: 0 records"),
 ("F4h", "F4", "the row's use fixed to one reading (ambiguity removed)", "SCOPE482",
  lambda d: rec(d, "risk482").pop("ambiguities"), "risk482: ambiguity"),
 # O1 (repair 1, §27.7): conditional checklist items
 ("O1a", "O1", "proc316 crossmatch item loses 'if PAS suspected'", "CHECKLIST",
  lambda d: cond(d, "proc316", "crossmatch if PAS", text="crossmatch (4-6 units minimum)"), "proc316: item 'if PAS suspected'"),
 ("O1b", "O1", "proc316 neonatology item loses 'if <39 weeks'", "CHECKLIST",
  lambda d: cond(d, "proc316", "neonatology notified", text="neonatology notified"), "proc316: item 'if <39 weeks'"),
 ("O1c", "O1", "proc316 type-and-screen item loses its validity window", "CHECKLIST",
  lambda d: cond(d, "proc316", "blood type and screen current", text="blood type and screen current"), "proc316: item '(<72 hours"),
 ("O1d", "O1", "sc320 crossmatch required without PAS suspicion (applicability dropped)", "TRUTH",
  lambda d: (rec(d, "sc320")["conditions"].pop(1), rec(d, "sc320").pop("logic"), pat(d, "sc320", drop="conjunctions-alternatives")),
  "O1-R100b sc320"),
 ("O1e", "O1", "proc316 absent reading removed (checklist made to direct the cesarean)", "EXIST",
  lambda d: amb_logic(d, "proc316", lambda rs: (rs[0].pop("absent"), rs[0].update(logic="c1 and c2 and c3 and c4 and c5 and c6"))),
  "absent readings"),
]
CONTROLS = [("truth: A5 slash", "A5", "TRUTH"), ("numeric: D5", "D5", "NUMERIC"), ("existence: D1", "D1", "EXIST")]


def changed_fields(a, b):
    ra, rb = {r["id"]: r for r in a["requirements"]}, {r["id"]: r for r in b["requirements"]}
    out = [k for k in sorted(set(a) | set(b)) if k != "requirements" and a.get(k) != b.get(k)]
    for i in sorted(set(ra) | set(rb)):
        if i not in ra or i not in rb:
            out.append(f"{i} {'added' if i in rb else 'removed'}")
        else:
            out += [f"{i}.{k}" for k in sorted(set(ra[i]) | set(rb[i])) if ra[i].get(k) != rb[i].get(k)]
    return out


# Verifier-weakening controls: (label, source substitutions, fault ids, output the weakened copy must show).
# Search strings must not also occur in this table (each must match the source exactly once).
WEAKEN = [
 ("7 asserted-timing check removed (call deleted): D10 escapes", [("    v_asserted(recs, ids, by, P)\n", "")], "D10",
  ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("8 asserted-timing check weakened to 'expected window appears somewhere in the statement': D12 escapes",
  [("        elif len(got) > 1" ":\n", "        elif len(got) > 1 and want not in r[\"statement\"]:\n")], "D12",
  ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("9 event-binding check removed (call deleted): E3 escapes", [("    v_binding(recs, ids, by, P)\n", "")], "E3",
  ["| NO", "RESULT: FAIL"]),
 ("10 decided non-refinement list emptied and the cross-population edge accepted: C3 escapes",
  [("NOT_REFINES = [(\"lab206\"", "NOT_REFINES = [] and [(\"lab206\""), ("(\"ev829\", \"t294\"),\n]", "(\"ev829\", \"t294\"), (\"ft652\", \"vb645\"),\n]")],
  "C3", ["missing refines ft652 -> vb645", "| NO", "RESULT: FAIL"]),
 ("11 exact pattern-membership check removed (call deleted): the same-total swap F1a escapes",
  [("    v_members(recs, ids, nm, P)" "\n", "")], "F1a", ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("12 follows expectations widened to accept po602 -> mtp: F2a escapes",
  [("NOT_FOLLOWS = [(\"po602\", \"mtp\"), " "(", "NOT_FOLLOWS = [("),
   ("FOLLOWS = [(\"us175\"" ", ", "FOLLOWS = [(\"po602\", \"mtp\"), (\"us175\", "),
   ("MEMBERS = {\"repeated-assessment\": RA_IN, \"conditional-follow-up\": {" "\"us175\"",
    "MEMBERS = {\"repeated-assessment\": RA_IN, \"conditional-follow-up\": {\"po602\", \"us175\"")],
  "F2a", ["missing follows po602 -> mtp", "| NO", "RESULT: FAIL"]),
 ("13 depends-on expectations widened to accept mm357 -> sign465: F3a escapes",
  [("NOT_DEPENDS = [(\"ck305\", \"abs\"), (\"mm357\", " "\"sign465\"), ", "NOT_DEPENDS = [(\"ck305\", \"abs\"), "),
   ("DEPENDS = [(\"modc\", \"mod\")" ", ", "DEPENDS = [(\"mm357\", \"sign465\"), (\"modc\", \"mod\"), "),
   ("\"dependent-decisions\": {\"modc\"" ", ", "\"dependent-decisions\": {\"mm357\", \"modc\", ")],
  "F3a", ["missing depends-on mm357 -> sign465", "| NO", "RESULT: FAIL"]),
 ("14 line-482 statement check emptied: the statistic of F4c escapes",
  [("NOT_IN_482 = (\"5.6\", " "\"at term\"", "NOT_IN_482 = (\"#\", \"at term\"")], "F4c", ["semantic problems 0", "| NO", "RESULT: FAIL"]),
 ("15 checklist atom check removed (call deleted): O1a escapes in its category",
  [("    v_checklist(by, ids, P)" "\n", "")], "O1a", ["semantic problems 0", "| NO", "RESULT: FAIL"]),
]


def run_fault(d, fid, grp, what, cat, mut, ev):
    m = copy.deepcopy(d); before = json.dumps(m, sort_keys=True)
    try:
        claims = mut(m)
    except Exception as e:  # a broken setup is never a detection
        print(f"{fid} {grp} {what} | SETUP ERROR {type(e).__name__}: {e} | NO"); return False
    claims = claims if isinstance(claims, dict) else None
    if json.dumps(m, sort_keys=True) == before and not claims:
        print(f"{fid} {grp} {what} | mutation had no effect | NO"); return False
    try:
        st2, codes2 = checker(m)
        probs = verify(m, claims)
    except Exception as e:
        print(f"{fid} {grp} {what} | CRASH {type(e).__name__}: {e} | NO"); return False
    cats = sorted({c for c, _ in probs})
    hit = [msg for c, msg in probs if c == cat and (ev is None or ev in msg)]
    print(f"{fid} {grp} {what} | {cat} | checker {st2} {codes2} | {cats} | {'yes' if hit else 'NO'}")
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

    m = copy.deepcopy(d); m["requirements"].remove(rec(m, "ut577"))
    expect("1 missing expected record (ut577 deleted)", verify(m), "ANCHOR", "ut577: 0 records")
    m = copy.deepcopy(d); drop_rel(m, "lud", "alternative-to"); add_rel(m, "lud", "alternative-to", "s517")
    expect("2 incorrect relationship target (lud alternative-to s517)", verify(m), "ALT", "unexpected alternative-to lud -> s517")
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
    m = copy.deepcopy(d); cond(m, "cs538", "existing epidural", text="xyz")
    expect("4a invalid oracle input (unmapped condition text)", verify(m), "TRUTH", "no concept for condition 'xyz'")
    m = copy.deepcopy(d); rec(m, "cs537")["logic"] = "c1 and and c3"
    expect("4b invalid oracle input (malformed logic)", verify(m), "TRUTH", "cs537")
    saved = SPEC["REFINES"]
    SPEC["REFINES"] = [e for e in saved if e != ("d495", "d494")]
    try:
        expect("5 removed required expectation (d495 -> d494 dropped from the spec)", verify(d), "REFINES", "unexpected refines d495 -> d494")
    finally:
        SPEC["REFINES"] = saved
    SPEC["CASES"] = [c if c[0] != "T4" else (c[0], c[1], c[2], c[3], [T, T, F, F]) for c in CASES]
    try:
        expect("6 deliberately incorrect expected result (T4: reading B claimed to apply)", verify(d), "TRUTH", "T4 low")
    finally:
        SPEC["CASES"] = None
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


def main():
    import hashlib
    if hashlib.sha256(open(SOURCE, "rb").read()).hexdigest() != SOURCE_SHA:
        print("source SHA mismatch"); sys.exit(2)
    d = json.load(open(RECORDS, encoding="utf-8"))
    bad = 0
    st, codes = checker(d); probs = verify(d)
    print(f"positive control (records under test): checker {st} {codes}; semantic problems {len(probs)}")
    for p in probs:
        print("   ", p)
    bad += st != "pass" or bool(probs)
    IDS.update(locate(d["requirements"], []))
    if "--fault-ids" in sys.argv:
        ids = sys.argv[sys.argv.index("--fault-ids") + 1].split(",")
        sel = [f for f in FAULTS if f[0] in ids]
        bad += len(sel) != len(ids)
        for f in sel:
            bad += not run_fault(d, *f)
        print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
        sys.exit(1 if bad else 0)
    print(f"anchors {len(A)}; truth cases {len(CASES) + len(CLASSIFY)}; numeric rows {sum(len(r) for *_, r in NUMERIC + NUM_TIMING)}; "
          f"timing {len(TIMING)}; asserted-timing rows {len(ASSERTED)}; refines inventory {len(REFINES)}; decided non-refinements "
          f"{len(NOT_REFINES)}; action rows {len(VERBS)}; qualifier rows {len(QUAL)}; binding rows {len(BINDING)}; faults {len(FAULTS)}")
    print(f"repair 1: membership {dict((p, len(s)) for p, s in MEMBERS.items())}; examined exclusions {len(RA_OUT)}; follows {len(FOLLOWS)} (+{len(NOT_FOLLOWS)} decided absent); depends-on {len(DEPENDS)} (+{len(NOT_DEPENDS)} decided absent); guards {len(GUARDS)}; coverage segments {len(COVERAGE)}; checklist atoms {sum(len(v) for v in CHECKLIST.values())}")
    fmap = {f[0]: f for f in FAULTS}
    for label, fid, cat in CONTROLS:
        m = copy.deepcopy(d); fmap[fid][4](m); cats = {c for c, _ in verify(m)}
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
    print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
    sys.exit(1 if bad else 0)


main()
```
