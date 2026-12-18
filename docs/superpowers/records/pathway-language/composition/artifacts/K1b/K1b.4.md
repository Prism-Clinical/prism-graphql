# K1b.4 — GERD in pregnancy (`GERD-Pregnancy-Care-Pathway.txt`)

Status requested: in-review (**repair 1**, §17). Original submission `0aac47b` (completed extraction); expectations commit `77a6901` (§13, committed before any record).
Repair 1: review at `734b5cb` (changes-requested, F1–F3, O1–O2); repair base `734b5cb2c7ba75fbda66d581439ec55fc21d22e4`; claim `09e83e0b6132a69b7d7cce92ff2e80939c06f108`; predictions `0c4e0421a5488aca299c478c4958f05ca8bba306` (§17.1–17.3, committed before any record change). Current counts and relations are in §3 and §6 (updated) and §17; §§8, 11, 14 and 15 are the original submission's evidence, kept as history.
Batch: K1b.4. Source: `GERD-Pregnancy-Care-Pathway.txt` SHA-256 `937859b9b22f672e4d212cdd99b188f1e1d12b6cd4217459155d2c34a8f67032` (equals the inventory and the manifest; 615 lines). Prefix: `GERD`. Records: `artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json`.
Base commit: `453102527154f175175bb9ee010de93154c1e6a3`. Claim commit: `923343154ad3878d789652b0d653019354d96860`. Date: 2026-12-18.

**Method version.** PROTOCOL.md r3, `k1-records/3`, the locked `check-records.py` (self-test 180 controls), all as pinned in the [method lock](../../K1b/TRACKER.md#method-lock) (hashes verified at claim). The batch prompt (`K1b/prompts/K1b.4.md`) and parts of `K1b/EXECUTE.md` still name PROTOCOL r2, `k1-records/2` and 89 checker controls. Those references predate the accepted K1a r3 repair (accepted at `164c31b`, lock refreshed at `b3bf3ad`). The owner's execution instruction for this batch directs the locked r3 method, which supersedes them. No planning document or checker was edited to correct them.

## 1. Reviewer navigation

**Source.** 615 lines. There are 13 underlined banners (§5.3: a higher level than the plain headings beneath them) and a version block. Diagnosis, treatment, referral, monitoring, complications and postpartum (lines 67–457) and the decision-support summary (578–608) are analyzed. The overview, epidemiology, risk factors, the PPI safety evidence, the FDA-category history, the coding tables and the references are excluded (§2).

**Dense regions:** the alarm list (85–92, GERD-R002); the stepped therapy (104–259, R007–R053); the medication safety table (268–281, G07); referral and endoscopy (287–329, R067–R086); the follow-up table (337–351, G10–G15); postpartum (424–457, R131–R150).

**Most likely to be wrong, and why:**
- **Cues carried by position** (record provenance `interpretation`). "FIRST-LINE" (104) reaches the lifestyle items R011–R013 and R015–R017. "Preferred Agents" (234) reaches R046, R048, R050 and R052. The endoscopy object from heading 294 reaches R068–R083, and the labor-and-delivery topic of line 379 reaches R124–R129.
- **Cue choices outside the §4 table.** These are "appropriate" (R001), "Options"/"options" (R125–R127, R146–R150), "Important" (R130), "compatible" (R142) and "warrants" (R155). "Relative Contraindications" is recorded as `prohibited` (R085).
- **Readings.** The 12 readings of the referral list (R067). The qualifier-scope ambiguity with an `unconditional` reading at line 592 (R156).
- **Table modelling.** The follow-up table (one record per cell action) and its open time anchors (R096–R104).
- **Alternatives (repair 1).** `alternative-to` is kept only where the text offers the actions for one use and shows that one suffices ("or", option wording, a direct comparison, or one regimen stated for the listed agents; §17.2). The H2RA and PPI alternatives join separate multi-line entries and are not grouped, as in the accepted UTI records; a reviewer who reads §5.1 as requiring one group for every alternative would turn this into a method question (§17.9).

**Unusual features:**
- Two tables carry recommendations: medication safety (268–281) and breastfeeding (437–441). The follow-up table (337–351) carries actions.
- The decision-support summary (578–608) restates and refines body requirements.
- Line 170 has an "EXCEPT during pregnancy" clause that removes a discouragement.
- Line 452 has a heading "(No Longer Contraindicated)".

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|
| 1–2 | excluded | title-metadata | document title | — |
| 3–9 | excluded | background | OVERVIEW: prevalence, the document's sources, and a description of management ('primarily managed through a stepped-care approach … as needed', line 8) with resolution statistics. Line 8 describes the plan's approach in overview prose; the stepped-care instruction itself is analyzed at line 585 and the step sections at lines 101-259. | — |
| 10–35 | excluded | background | EPIDEMIOLOGY AND PATHOPHYSIOLOGY: prevalence by trimester and hormonal and mechanical mechanisms | — |
| 36–66 | excluded | background | RISK FACTORS AND SCREENING: evidence-graded risk factors and dietary and positional precipitants. The banner names screening, but the segment states no screening instruction; no requirement uses these lists as criteria (the dietary and positional instructions are at lines 106-116). | — |
| 67–99 | analyzed |  |  | R001–R006 (6) |
| 100–224 | analyzed |  |  | R007–R045 (39) |
| 225–233 | excluded | rationale-evidence | 'Safety Evidence:' for PPIs: cohort and meta-analysis results | — |
| 234–260 | analyzed |  |  | R046–R053 (8) |
| 261–263 | excluded | guideline-history | 'Important Notes on FDA Pregnancy Categories': the replacement of the A-X letter categories by the PLLR (2015); the historical categories above are 'for reference only'. Labelling history, no current instruction. | — |
| 264–282 | analyzed |  |  | R054–R066 (13) |
| 283–362 | analyzed |  |  | R067–R118 (52) |
| 363–407 | analyzed |  |  | R119–R130 (12) |
| 408–457 | analyzed |  |  | R131–R150 (20) |
| 458–537 | excluded | terminology-reference | CLINICAL CODING REFERENCE: ICD-10-CM, SNOMED CT, LOINC, RxNorm and CPT tables. Their 'Usage'/'Clinical Indication' columns label codes. Two labels name content found nowhere else: 'If atypical symptoms' for the H. pylori tests (lines 496, 532) and creatinine for 'Preeclampsia evaluation' (line 502). As in the accepted UTI coverage (lines 429-481), code labels do not independently direct care (artifact §10). | — |
| 538–577 | excluded | reference-list | REFERENCES: fifteen references, one marked historical | — |
| 578–608 | analyzed |  |  | R151–R165 (15) |
| 609–615 | excluded | title-metadata | document version, update and review dates | — |

Totals: analyzed 410 / excluded 205 / file 615.

Analyzed segments are split at banners. An exception is 408–457: the postpartum banner (409) supplies the condition cited by records R132–R141, and condition citations must lie in analyzed lines. So the background block 412–422 (resolution timeline, risk factors for persistent symptoms) stays inside that segment and is cited by no record. The same applies to the background lines 380–385 and 397–405 inside 363–407, and to the evidence and statistics bullets inside the other analyzed segments (§8.3).

## 3. Counts (from the checker summary)

```
$K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json: 165 records (153 not restating), 153 conditions, 24 groups, 30 records with modalitySource
  record provenance: {'explicit': 131, 'interpretation': 31, 'unstated-clinical': 3}
  condition provenance: {'explicit': 139, 'interpretation': 14}
  patterns (records, certain): {'alternative-recommendations': 20, 'completion-of-earlier-actions': 5, 'conditional-follow-up': 10, 'conjunctions-alternatives': 31, 'dependent-decisions': 2, 'exclusions-contraindications': 12, 'missing-source-information': 3, 'other': 4, 'provider-judgment': 6, 'repeated-assessment': 6, 'required-prerequisites': 1, 'shared-evidence': 2, 'temporal-conditions': 83}
  reading-dependent patterns (records): {'conjunctions-alternatives': 2, 'exclusions-contraindications': 1, 'multiple-indications': 3, 'temporal-conditions': 1}
  ambiguities by kind: {'enumeration (structural)': 5, 'qualifier-scope (structural)': 1, 'reference': 5, 'temporal-anchor': 9}
RESULT: pass (0 problems)
```

Repair 1 output (current). At `0aac47b` the only difference was `'alternative-recommendations': 27`.

| Measure | Value |
|---|---|
| Records / distinct (not restating) | 165 / 153 |
| Conditions (in every reading / in some readings only) | 153 (137 / 16) |
| Record provenance | explicit 131, interpretation 31, unstated-clinical 3 |
| Condition provenance | explicit 139, interpretation 14 |
| Groups / records with `modalitySource` | 24 / 30 |
| Omission records (`unstated-clinical`) | 3 |
| Modalities | instructed 67, recommended 38, permitted 30, discouraged 17, prohibited 5, unspecified 3 (omissions), required 2, descriptive 2, definitional 1 |
| Condition roles | indication 120, exclusion 21, judgment 6, earlier-action 5, prerequisite 1 |
| Condition scope | unspecified 82, point-of-care 71; temporal conditions 78; records with `actionTiming` 30 |
| Relations (repair 1) | refines 19, restates 12, alternative-to 13, follows 13, about 3, depends-on 2, shares-evidence-with 1 (63 edges; at `0aac47b`: refines 22, alternative-to 18, follows 11, 69 edges) |
| Ambiguities | 20: enumeration 5 (structural), qualifier-scope 1 (structural), reference 5, temporal-anchor 9 |
| Readings | `absent` 0, `unconditional` 1 (R156) |

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|
| multiple-indications | 0 | 3 |
| conjunctions-alternatives | 31 | 2 |
| required-prerequisites | 1 | 0 |
| exclusions-contraindications | 12 | 1 |
| mixed-evidence-scope | 0 | 0 |
| shared-evidence | 2 | 0 |
| dependent-decisions | 2 | 0 |
| temporal-conditions | 83 | 1 |
| provider-judgment | 6 | 0 |
| conditional-follow-up | 10 | 0 |
| repeated-assessment | 6 | 0 |
| completion-of-earlier-actions | 5 | 0 |
| alternative-recommendations | 20 (27 at `0aac47b`, §17.6) | 0 |
| conflicting-recommendations | 0 | 0 |
| missing-source-information | 3 | 0 |
| other | 4 | 0 |

The reading-dependent column is never added into the definitive one.

**Definitive and reading-dependent patterns.** Six records carry structural readings: R002, R067, R068, R084, R085 and R156.
- Under the "any" reading, `multiple-indications` holds for the three open indication lists (R002, R067, R068). It is never counted as certain.
- `conjunctions-alternatives` is reading-dependent on R084 and R085 (the "together" reading). It is also certain on 31 other records whose logic always has more than one condition.
- R156's `exclusions-contraindications` and `temporal-conditions` hold only under the reading tied to the teratogenic period. The unconditional reading has neither.

## 4. Ambiguities and competing readings

| Record | Kind | Structural? | Source words | Readings (logic) | Patterns that differ |
|---|---|---|---|---|---|
| R001 | reference | no | lines 72–72 | classic symptoms are the hallmark symptoms of lines 74-76; classic symptoms are not further identified by the source | — |
| R002 | enumeration | yes | lines 85–92 | any listed item; gastrointestinal bleeding as the category: `c1 or c2 or c3 or c4 or c7 or c8 or c9`; any listed item; either named bleeding finding: `c1 or c2 or c3 or (c5 or c6) or c7 or c8 or c9`; any listed item; both named bleeding findings: `c1 or c2 or c3 or (c5 and c6) or c7 or c8 or c9`; the listed items together; gastrointestinal bleeding as the category: `c1 and c2 and c3 and c4 and c7 and c8 and c9`; the listed items together; either named bleeding finding: `c1 and c2 and c3 and (c5 or c6) and c7 and c8 and c9`; the listed items together; both named bleeding findings: `c1 and c2 and c3 and (c5 and c6) and c7 and c8 and c9` | multiple-indications, conjunctions-alternatives |
| R067 | enumeration | yes | lines 287–292 | any listed indication; 'alarm symptoms' as the category; 'suspected complications' as the category: `c1 or c7 or c8 or c9 or c13`; any listed indication; 'alarm symptoms' as the category; any named complication: `c1 or c7 or c8 or (c10 or c11 or c12) or c13`; any listed indication; 'alarm symptoms' as the category; all named complications: `c1 or c7 or c8 or (c10 and c11 and c12) or c13`; any listed indication; the five named alarm symptoms, any; 'suspected complications' as the category: `(c2 or c3 or c4 or c5 or c6) or c7 or c8 or c9 or c13`; any listed indication; the five named alarm symptoms, any; any named complication: `(c2 or c3 or c4 or c5 or c6) or c7 or c8 or (c10 or c11 or c12) or c13`; any listed indication; the five named alarm symptoms, any; all named complications: `(c2 or c3 or c4 or c5 or c6) or c7 or c8 or (c10 and c11 and c12) or c13`; the listed indications together; 'alarm symptoms' as the category; 'suspected complications' as the category: `c1 and c7 and c8 and c9 and c13`; the listed indications together; 'alarm symptoms' as the category; any named complication: `c1 and c7 and c8 and (c10 or c11 or c12) and c13`; the listed indications together; 'alarm symptoms' as the category; all named complications: `c1 and c7 and c8 and (c10 and c11 and c12) and c13`; the listed indications together; the five named alarm symptoms, any; 'suspected complications' as the category: `(c2 or c3 or c4 or c5 or c6) and c7 and c8 and c9 and c13`; the listed indications together; the five named alarm symptoms, any; any named complication: `(c2 or c3 or c4 or c5 or c6) and c7 and c8 and (c10 or c11 or c12) and c13`; the listed indications together; the five named alarm symptoms, any; all named complications: `(c2 or c3 or c4 or c5 or c6) and c7 and c8 and (c10 and c11 and c12) and c13` | multiple-indications, conjunctions-alternatives |
| R068 | enumeration | yes | lines 296–300 | any listed indication; 'suspected complications' as the category: `c1 or c2 or c3 or (c6 and c7)`; any listed indication; any named complication: `c1 or c2 or (c4 or c5) or (c6 and c7)`; any listed indication; both named complications: `c1 or c2 or (c4 and c5) or (c6 and c7)`; the listed indications together; 'suspected complications' as the category: `c1 and c2 and c3 and c6 and c7`; the listed indications together; any named complication: `c1 and c2 and (c4 or c5) and c6 and c7`; the listed indications together; both named complications: `c1 and c2 and (c4 and c5) and c6 and c7` | multiple-indications |
| R084 | enumeration | yes | lines 318–322 | any listed contraindication: `c1 or c2 or c3 or (c4 or c5)`; the listed contraindications together: `c1 and c2 and c3 and (c4 or c5)` | — |
| R085 | enumeration | yes | lines 324–326 | any listed relative contraindication: `(c1 and not c2) or (c3 or c4)`; the listed relative contraindications together: `(c1 and not c2) and (c3 or c4)` | — |
| R086 | reference | no | lines 329–329 | the seven alarm symptoms listed at lines 85-92; the shorter lists at line 288 or line 599 | — |
| R091 | reference | no | lines 341–341 | indicated by the presentation of line 95; indicated on grounds the source does not state here | — |
| R096 | temporal-anchor | no | lines 344–344 | 4-8 weeks after the initial visit; 4-8 weeks after the start of the antacids or H2RAs whose response the row assesses | — |
| R097 | temporal-anchor | no | lines 344–344 | 4-8 weeks after the initial visit; 4-8 weeks after the start of the antacids or H2RAs whose response the row assesses | — |
| R098 | temporal-anchor | no | lines 344–344 | 4-8 weeks after the initial visit; 4-8 weeks after the start of the antacids or H2RAs whose response the row assesses | — |
| R099 | temporal-anchor | no | lines 345–345 | 4-8 weeks after the initial visit; 4-8 weeks after the start of the antacids or H2RAs whose response the row assesses | — |
| R100 | temporal-anchor | no | lines 345–345 | 4-8 weeks after the initial visit; 4-8 weeks after the start of the antacids or H2RAs whose response the row assesses | — |
| R101 | temporal-anchor | no | lines 346–346 | 8 weeks after the initial visit; 8 weeks after the start of PPI therapy (the row names the standard PPI trial endpoint) | — |
| R102 | temporal-anchor | no | lines 346–346 | 8 weeks after the initial visit; 8 weeks after the start of PPI therapy (the row names the standard PPI trial endpoint) | — |
| R103 | temporal-anchor | no | lines 347–347 | 8 weeks after the initial visit; 8 weeks after the start of PPI therapy (the row names the standard PPI trial endpoint) | — |
| R104 | temporal-anchor | no | lines 347–347 | 8 weeks after the initial visit; 8 weeks after the start of PPI therapy (the row names the standard PPI trial endpoint) | — |
| R142 | reference | no | lines 445–445 | the antacids, which the breastfeeding table calls first-line; medications the source treats as first-line elsewhere, not listed here | — |
| R144 | reference | no | lines 449–449 | the seven alarm symptoms listed at lines 85-92; the shorter lists at line 288 or line 599 | — |
| R156 | qualifier-scope | yes | lines 592–592 | the prohibition is stated for the critical teratogenic period: `c1`; the prohibition is stated generally: `unconditional` | exclusions-contraindications, temporal-conditions |

Notes:
- **Structural records.** Each structural record has exactly one structural ambiguity (r3). The cross-products in R002, R067 and R068 combine the outer list with the inner parentheticals (UTI F3 treatment). Every record that takes readings orders them the same way: "any" before "together"; category, then any/either, then all/both. The verifier checks this order (fault 19).
- **Non-structural records.** Reference and temporal-anchor ambiguities carry text-only readings. Each temporal-anchor condition text equals its excerpt ("4-8 weeks", "8 weeks"). "2-4 weeks" is not an open anchor (deviation D1, §16).
- **No `absent` reading.** No open qualifier or reference was found that decides whether a whole requirement exists. The one existence-type case is R156, where the prohibition exists under both readings and the scope differs, so it is `unconditional`, not `absent` (§13.1 E19).

## 5. Repeated and refined requirements

| Record | Relation | Target | What is added or changed |
|---|---|---|---|
| R019 (line 138) | refines | R018 (line 128) | how the calcium carbonate doses are spaced from iron supplements |
| R032 (line 173) | refines | R030 (line 164) | spacing of the sucralfate doses from other medications |
| R034 (line 181) | refines | R033 (line 179) | a higher dose of the same agent |
| R035 (line 185) | restates | R033 (line 179) |  |
| R039 (line 200) | restates | R033 (line 179) |  |
| R047 (line 237) | refines | R046 (line 236) | a higher dose of the same agent |
| R049 (line 245) | refines | R048 (line 244) | a higher dose of the same agent |
| R054 (line 270) | restates | R018 (line 128) |  |
| R055 (line 271) | refines | R022 (line 145) |  |
| R056 (line 271) | refines | R020 (line 143) |  |
| R057 (line 272) | restates | R028 (line 157) |  |
| R058 (line 273) | refines | R030 (line 164) |  |
| R059 (line 274) | restates | R033 (line 179) |  |
| R060 (line 275) | restates | R038 (line 196) |  |
| R061 (line 276) | restates | R040 (line 206) |  |
| R062 (line 277) | restates | R041 (line 209) |  |
| R063 (line 278) | refines | R046 (line 236) |  |
| R064 (line 279) | restates | R051 (line 252) |  |
| R065 (line 280) | refines | R048 (line 244) |  |
| R066 (line 281) | restates | R053 (line 257) |  |
| R081 (line 314) | none (repair 1; was refines) | compared with R080 (line 314) | a different action (avoid supine) from the left lateral positioning; §17.4 |
| R085 (line 324) | refines | R070 (line 304) | the first-trimester restriction of line 304 restated as a relative contraindication |
| R094 (line 343) | refines | R089 (line 340) | the screening repeated at 2-4 weeks |
| R102 (line 346) | refines | R067 (line 287) | GI referral for refractory symptoms, as a consideration at 8 weeks |
| R105 (line 348) | refines | R087 (line 339) | the severity assessment repeated each trimester |
| R116 (line 359) | restates | R043 (line 221) |  |
| R117 (line 360) | refines | R109 (line 350) | PPI dose escalation in the third trimester, stated as a possible need |
| R144 (line 449) | refines | R067 (line 287) | GI referral for alarm symptoms, postpartum and urgent |
| R151 (line 582) | refines | R089 (line 340) | screening at every encounter rather than at the initial visit |
| R154 (line 586) | restates | R033 (line 179) |  |
| R158 (line 593) | refines | R153 (line 585) | the same order in every trimester |
| R159 (line 593) | refines | R024 (line 148) | stated without attribution, for products containing magnesium sulfate, near term rather than in the third trimester |
| R164 (line 600) | none (repair 1; was refines) | compared with R003 (line 95) | educates the patient about the urgent evaluation of line 95 (without 'new-onset GERD symptoms'); does not perform it; §17.4 |
| R165 (line 601) | none (repair 1; was refines) | compared with R143 (line 448) | educates the patient about follow-up for persisting postpartum symptoms; does not make the referral; §17.4 |

**Restatement versus refinement.** A record is `restates` only when it has the same action, the same modality and the same conditions as its first occurrence (the 12 rows above typed `restates`). The verifier checks the exact restates set (S3, fault 13).
- **Refines because the modality differs from the body:** R058, R063 and R065 (the table's "Safe"/"acceptable" against the body's preferred agent or regimen).
- **Refines because the object is narrower:** R055 (magnesium hydroxide against magnesium antacids in general). This was corrected in self-review; see §8.4.
- **Refines because the time words differ or the attribution is dropped:** R159.
- **Refines because the repetition differs:** R105 and R151.

## 6. Shared conditions and relationships

### 6.1 Groups

| Group | Members | Shared citations | Note |
|---|---|---|---|
| G01 | R003, R004, R005, R006 | 95 "New-onset GERD symptoms"; 95 "in the third trimester"; 95 "epigastric pain" | line 95-98: urgent preeclampsia/HELLP evaluation and the three tests it includes |
| G02 | R020, R021 | none | lines 143-144: two magnesium agents with one dosing line |
| G03 | R033, R034 | none | lines 179-181: famotidine regimen and permitted increase |
| G04 | R043, R044, R045 | none | lines 221-223: PPI general principles (dose, timing, duration) |
| G05 | R046, R047 | none | lines 236-237: omeprazole regimen and permitted increase |
| G06 | R048, R049 | none | lines 244-245: esomeprazole regimen and permitted increase |
| G07 | R054, R055, R056, R057, R058, R059, R060, R061, R062, R063, R064, R065, R066 | none | lines 270-281: medication safety summary table rows |
| G08 | R075, R076, R077 | none | line 311: three preferred sedation agents |
| G09 | R080, R081 | none | line 314: positioning and the supine avoidance |
| G10 | R087, R088, R089, R090, R091 | 339 "Initial visit" | lines 339-341: follow-up row 'Initial visit' |
| G11 | R092, R093, R094, R095 | 342 "2-4 weeks" | lines 342-343: follow-up row '2-4 weeks' |
| G12 | R096, R097, R098, R099, R100 | 344 "4-8 weeks" | lines 344-345: follow-up row '4-8 weeks' |
| G13 | R101, R102, R103, R104 | 346 "8 weeks" | lines 346-347: follow-up row '8 weeks' |
| G14 | R105, R106, R107 | none | lines 348-349: follow-up row 'Each trimester' (recurrence is action timing, not a condition) |
| G15 | R108, R109, R110 | 350 "Third trimester" | lines 350-351: follow-up row 'Third trimester' |
| G16 | R112, R113 | 355 "Partial response (25-50% improvement)" | line 355: partial response, two alternative actions |
| G17 | R114, R115 | 356 "No response (<25% improvement)" | line 356: no response, two actions |
| G18 | R125, R126, R127 | 379 "During Labor and Delivery" | lines 391-393: pharmacologic aspiration prophylaxis options |
| G19 | R132, R133, R134 | 409 "POSTPARTUM" | lines 427-429: postpartum step-down chain |
| G20 | R138, R139, R140, R141 | 409 "POSTPARTUM"; 435 "Breastfeeding" | lines 439-441: breastfeeding medication table rows |
| G21 | R146, R147, R148, R149, R150 | 452 "Postpartum" | lines 453-457: postpartum diagnostic options |
| G22 | R155, R156 | none | line 592: teratogenic-period attention and the prohibition on withholding (the prohibition's conditions differ by reading, so nothing is shared) |
| G23 | R158, R159 | none | line 593: stepped approach in every trimester and the magnesium sulfate avoidance |
| G24 | R160, R161, R162, R163, R164, R165 | none | lines 596-601: patient education points |

**Inherited guard polarity.** Every shared citation is a positive indication.
- G01: "new-onset", "third trimester" and "epigastric pain", combined with `and`.
- G10–G17: the table row's time point or response band.
- G18: labor and delivery (by position).
- G19–G21: the postpartum banner or heading, and "Breastfeeding".

No group inherits an exception or an "otherwise / if unsuccessful / unless / despite" guard. The guards that occur are carried on the record that states them:
- "unless": R070 and R085, where the excluded condition is negated, and R086;
- "except": R031;
- "despite": R143, as an earlier-action condition;
- "without": R001.

G02–G09, G14 (Each trimester) and G22–G24 share no condition. G22 shares nothing because the prohibition's condition differs by reading.

### 6.2 Other relations

**depends-on**

| Record | Target | Basis |
|---|---|---|
| R070 (line 304) | R121 (line 376) | 'urgently indicated' uses the category that line 376 applies to esophageal stricture |
| R085 (line 324) | R121 (line 376) | 'urgent indication' is the category line 376 applies to esophageal stricture |

**follows**

| Record | Target | Basis |
|---|---|---|
| R042 (line 219) | R033 (line 179) | refractoriness is the course of the H2RA therapy |
| R042 (line 219) | R037 (line 193) | refractoriness is the course of the H2RA therapy |
| R067 (line 287) | R042 (line 219) | lines 289-290 read the course of the PPI therapy |
| R092 (line 342) | R088 (line 339) | assesses the response to the modifications initiated at the initial visit |
| R093 (line 342) | R092 (line 342) | acts on the response assessed in the same row |
| R096 (line 344) | R093 (line 342) | assesses the response to the antacids added at 2-4 weeks |
| R096 (line 344) | R033 (line 179) | assesses the response to the H2RAs (repair 1, F3) |
| R096 (line 344) | R037 (line 193) | assesses the response to the H2RAs (repair 1, F3) |
| R101 (line 346) | R042 (line 219) | the endpoint of the PPI trial |
| R102 (line 346) | R101 (line 346) | acts on the result at the PPI trial endpoint |
| R118 (line 361) | R042 (line 219) | symptom control is the course of the PPI therapy |
| R133 (line 428) | R132 (line 427) |  |
| R134 (line 429) | R133 (line 428) |  |

**alternative-to** (repair 1, §17.2; 13 edges)

| Record | Target | Basis |
|---|---|---|
| R021 (line 143) | R020 (line 143) | one 'Agents:' line naming both agents with one dosing line (G02) |
| R037 (line 193) | R033 (line 179) | 'Safe option' (196) and 'Famotidine preferred due to fewer drug interactions' (200); separate entries, ungrouped |
| R048 (line 244) | R046 (line 236) | 'Preferred Agents:' (234), compared as substitutes (242, 247, 252, 257); separate entries |
| R050 (line 249) | R046 (line 236) | as above; 'safe option' (252) |
| R052 (line 254) | R046 (line 236) | as above |
| R098 (line 344) | R097 (line 344) | 'H2RA or PPI' (G12) |
| R113 (line 355) | R112 (line 355) | 'Optimize dose or step-up therapy' (G16) |
| R126 (line 392) | R125 (line 391) | 'Pharmacologic prophylaxis options' (G18) |
| R127 (line 393) | R125 (line 391) | as above |
| R147 (line 454) | R146 (line 453) | 'Postpartum Diagnostic Options' (G21) |
| R148 (line 455) | R146 (line 453) | as above |
| R149 (line 456) | R146 (line 453) | as above |
| R150 (line 457) | R146 (line 453) | as above |

Removed in repair 1 (§17.4): R020, R021 and R030 → R018 (separate entries with a preference label), R076 and R077 → R075 (sedation agents listed without a stated choice), R141 → R140 (two preferred PPIs in one cell).

**shares-evidence-with**

| Record | Target | Basis |
|---|---|---|
| R144 (line 449) | R086 (line 329) | both decisions read 'alarm symptoms' in the same terms (§7.6) |

**about**

| Record | Target | Basis |
|---|---|---|
| R072 (line 308) | R071 (line 308) |  |
| R136 (line 430) | R135 (line 430) |  |
| R157 (line 592) | R156 (line 592) |  |

**Dependencies.**
- R070 and R085 `depends-on` R121: line 376 defines esophageal stricture as an urgent indication, which is the category used by "unless urgent(ly) indicated".
- No `depends-on` is recorded for "alarm symptoms". The source lists them (85–92), but no record defines them as a classification; R067's ambiguity describes this.

**`follows`** is recorded only where the record reads an outcome or course of an earlier action:
- the course of a therapy: R042 on the H2RAs; R067, R101 and R118 on the PPI;
- the step-down chain: R133 and R134;
- the follow-up table cells: R092, R093, R096 and R102 (R096 follows the antacid step R093 and, since repair 1, the H2RA regimens R033 and R037).

"Current therapy" (R111–R113) and "maximum medical therapy" (R068) name no particular record, so they carry no `follows`.

**Potential conflicts, reported and not recorded (no `conflicts-with`; §10):**
1. R042 reserves PPIs for symptoms refractory to H2RA therapy. R098 allows "consider escalation to … PPI" at 4–8 weeks with no H2RA step stated. R153 orders lifestyle → antacids → H2RAs → PPIs.
2. GI referral timing. R067 has 8 weeks of optimized PPI therapy; R102 has "8 weeks … if refractory"; R115 has "after 4-8 weeks" on no response (destination unstated). The unrecorded quality metric (606) says within 8–12 weeks.
3. Endoscopy deferral. R069 defers endoscopy to the second trimester when possible. R086 (elective) and R120 (Barrett's surveillance) defer to postpartum. These are different populations, so they are compatible if read that way.
4. R024 (some experts, third trimester) against R159 (near term). These are recorded as a refinement, not a conflict.
5. R003 (new-onset GERD symptoms in the third trimester with epigastric pain) against R164 and R152 (third-trimester epigastric pain alone, no new-onset). No relation is recorded for either (R164's refinement was removed in repair 1: education is a different action, §17.4).
6. Omeprazole is "Preferred" (R046), "most data; acceptable" (R063), and preferred while breastfeeding (R140). These are recorded as refinements.

## 7. Missing-information contribution (K-014)

| Record / condition | Surrounding text (lines, excerpt) | What the source does not state |
|---|---|---|
| R072 (about R071) | 308 "Require strong indication, particularly in high-risk pregnancies" | what constitutes a strong indication for endoscopy |
| R136 (about R135) | 430 "For long-term PPI users: Consider gradual tapering" | what duration of PPI use is "long-term" |
| R157 (about R156) | 592 "though essential medications should not be withheld" | which medications are "essential" |

No missing content is proposed.

The following are not omissions (§7.15):
- "if needed" (R034, R109), "if indicated" (R091) and "dose adjustment" (R036): the decision is stated as the clinician's, or its detail is clinical content the structure does not call for.
- "urgent indication": line 376 defines one case (a dependency).

## 8. Self-review and audits

### 8.1 PROTOCOL §13 questions (answered for this source)

1. **Coverage.** Every line is covered once (checker E-COVER). The excluded reasons are background, rationale-evidence, guideline-history, terminology-reference, reference-list and title-metadata. Each excluded segment was read sentence by sentence (lesson from K1b.3): 3–9, 36–66, 225–233, 261–263 and 458–537 contain no instruction that is not also stated in an analyzed segment. The coding-table labels "If atypical symptoms" (H. pylori, 496/532) and "Preeclampsia evaluation" (creatinine, 502) are code labels (UTI precedent; §10 F4).
2. **One action per record (L1).** Lines that hold several actions are split:
   - 95 is split into four records; 179–181, 236–237, 244–245, 314, 344 ("H2RA or PPI"), 355, 356, 441, 592 and 593 into two each;
   - 143–144 into two agents; 311 into three; 453–457 into five options;
   - every follow-up table cell is its own record.

   The verifier checks the counts per line (S1, fault 1).
   Kept as one record: the food list at 107; the dose, frequency and maximum of one regimen; and the two schedules of cimetidine (alternative parameter values, UTI R040).
3. **One finding per condition (L2).** Each condition names one finding. Parenthetical lists are separate conditions (R002, R067, R068). A threshold stays with its finding ("(>5% in 6 months)", ">50%", "25-50%"). "Unstable maternal or fetal status" is two conditions joined by `or`. Fault 2 shows the checker and the verifier catch a merged condition.
4. **Modality and cue.** Every cue is a word in the cited text. Cues outside the §4 table are reported in §10 F1. No condition cites its record's cue except the judgment conditions ("Consider", "consider"). No cue is made only of necessity words (E-CUE). "Reserved for" (R042) keeps its accepted `recommended` cue with a prerequisite.
5. **Conditions and roles (r3 §6).** The one prerequisite is R042 (necessary, not sufficient; §8.5). Exclusions are positive in discouraged and prohibited records (R024, R027, R070, R078, R081, R084, R085, R119, R159, R156 present reading). They are negated where "unless", "except" or "without" removes the requirement (R001, R031, R070, R085, R086). E-POLARITY passes.
6. **Logic.** Record-level logic appears only where the words state the connective: "with", "and", "unless", "except", "if" with the heading, and the banner conjunction. Open lists take readings. No `and` is guessed for an open list.
7. **Headings (§5.3).** Banner scope (409 POSTPARTUM) runs to the next banner. Plain-heading scope ends at the next plain heading, so content reached only by position is `interpretation`: 104, 234, 216 to 219–223, 294 to 296–316, 379 to 389–395, 369 to 372.
8. **Tables.** A table cell is a record when its column states a decision (Recommendation, Actions, Assessment Focus, Preferred Agents). Evidence columns are not records, except "Use with caution" (R056).
9. **Relations.** These are listed in §5 and §6, and every relation target exists. No record with an `absent` reading exists, so none carries relations.
10. **Omissions.** The three omissions are in §7, each with an `about` relation.
11. **Provenance (K-013).** There is one class per record. No interpretation is labelled explicit, and no clinical rule is inferred: no "discontinuation failed" condition at 425–429, no trigger added to "Consider escalation", and no definition supplied for "long-term".

### 8.2 Mandatory lesson audits (§5)

| Lesson | Records examined | Outcome |
|---|---|---|
| One action per record | every multi-clause line, listed in 8.1 Q2 | split as listed; verifier S1 |
| One finding per condition | every condition containing "and", "or", "with" or a parenthesis (machine scan of the 153 condition texts: 30 hits) | R002 c8 "persistent or intractable vomiting" is one finding with two qualifiers. The other hits are parenthetical thresholds, carried context ("(section topic, line 379)", "(current therapy)") or judgment labels. Nothing merged; R003's "with" is split into three conditions |
| Group and inheritance integrity | 24 groups | members contiguous (checker); shared citations positive and identical across members; the verifier checks member counts of 8 groups (S6) |
| Inherited guard polarity | every record citing "unless", "except", "without", "despite", "otherwise", "if unsuccessful" or "persist" (scan of the whole source: guards at 72, 170, 304, 325, 329, 448; "persist" also 290 and 601; "despite" also 220 and 238, in evidence bullets) | "otherwise" and "if unsuccessful" do not occur. "persist" is a positive indication (R067 c8, R143 c1); 601 is an education point (R165, no conditions). The two evidence uses of "despite" are not guards |
| Statement neutrality | the 6 structural records and the 14 non-structural ones | no statement adds "any", "all", "either", "both", "only" or "together" beyond its excerpt (verifier S5, fault 10). R156's statement quotes "though" so the attachment stays open |
| Dependencies and relations | 2 depends-on, 11 follows | §6.2 |
| Restatement versus refinement | 34 restates and refines | §5; one correction (R055) |
| Historical and descriptive | 203–205 (ranitidine withdrawal), 220, 238, 246, 251, 256 (former categories), 261–263, 591 | no record cites them; the current instruction at 206 is R040; 261–263 is excluded as guideline-history (verifier S7, fault 16) |

### 8.3 Reverse source-to-record audit

A script listed every non-blank analyzed line not cited by a record, condition, cue, timing or shared citation; 145 lines. Each was read:
- **Headings and table rules:** e.g. 71, 74, 112, 126, 216, 268–269, 337–338.
- **Symptom descriptions and patterns:** 75–83.
- **Efficacy statistics:** 123, 213, 259.
- **Benefits, side effects and evidence bullets:** 132–136, 139–140, 149, 166–169, 172, 174, 182–190, 195–199, 210–211, 220, 238–242, 246–247, 251, 256, 432, 444.
- **History:** 203–205.
- **Risk statements:** 305, 370, 375.
- **Physiology and impact background:** 380–385, 397–405, 412–422.
- **Summary understanding and evidence statements:** 584, 587, 590, 591.
- **Quality metrics:** 603–608.

None states an instruction, permission, prohibition or classification that a decision uses, except two items reported as findings: 584 (§10 F3) and 606 (§10 F2). No record was added.

### 8.4 Defects found in self-review and corrected before submission

1. **R055 (table 271 magnesium hydroxide "Acceptable") was typed `restates` R022.** R022 is about magnesium-containing antacids in general, so R055's object is narrower. It is retyped as `refines` R022. Verifier S3 was updated from the source, not from the record.
2. **Verifier expectation errors, not record defects.** The per-line record counts I first wrote for lines 342, 344 and 592 were wrong:
   - 342 holds two cells, not three (source re-read);
   - 344 holds three records, not four;
   - 592's omission record was being counted as an action.

   I corrected the counts from the source text before any fault was run. The verifier also crashed when a fault removed a located record. It now reports the missing record as a problem; fault 1 first exposed this.

No other defects were found. The checker passed at the first generation.

### 8.5 Necessary-versus-sufficient, negative-prerequisite and exception audit (r3 §6)

| Record | Words | Representation | Grants or directs anything? |
|---|---|---|---|
| R042 | "Reserved for patients with symptoms refractory to H2RA therapy" | prerequisite, `recommended` (cue "Reserved for"); `required-prerequisites` | no. Refractory → met, not → unmet (E7); the verifier checks it stays non-permitted (S8, faults 8–9) |
| R031 | "not recommended … EXCEPT during pregnancy" | exclusion, negated | no. Removes the discouragement only; sucralfate use is R030/R058 |
| R070 | "AVOID first trimester unless urgently indicated" | exclusion t1 and not urgent | no. The verifier confirms no record makes urgency a trigger for any directing or permitting record (exception-as-trigger scan) |
| R085 | "(unless urgent indication)" | the same, inside the enumeration | no |
| R086 | "unless alarm symptoms present" | exclusion, negated | no. The deferral is removed; the procedure is not directed |
| R146–R150 | "(No Longer Contraindicated)" | permission from "Options" | the removal is not the cue (verifier E18, fault 20) |
| R150 | "(if breastfeeding, no contraindication to contrast)" | no condition | no |

No negative prerequisite ("only if not …") occurs in this source. Necessity words ("unless", "except", "if", "when", "whenever", "only") are never cues.

### 8.6 Statement neutrality (L3) and guard polarity (L5)

- **L3.** All 20 ambiguous records were checked. The statements of the six structural records keep the source's list form without "any" or "all". R067's "any alarm symptoms" is the source's own word, inside one item. The verifier enforces this (S5).
- **L5.** No polarity was corrected. The checker's E-POLARITY and the verifier's rows E1, E6, E10, E11 and E12 confirm the polarity of every guard examined.

## 9. Case contribution

| Case | Contribution of this batch | Evidence |
|---|---|---|
| K-012 | every one of 615 lines covered (410 analyzed, 205 excluded); every excerpt checked against its lines; the reverse audit read every uncited analyzed line | checker summary, §2, §8.3 |
| K-013 | one provenance class per record (131 explicit, 31 interpretation, 3 unstated-clinical); position-carried cues and topics labelled `interpretation`; 14 interpreted conditions, each with its basis in notes; no inferred clinical rule | §3, §8.1 Q7, Q11 |
| K-014 | 3 omissions (strong indication, long-term PPI use, essential medications); none proposed | §7 |

## 10. Findings and methodological limitations

Findings (SPEC §8.4 classes):

- **F1, cue vocabulary (method observation).** Six cues are outside the §4 table and were mapped to the closest synonym:
  - "appropriate" and "compatible" → permitted;
  - "Options"/"options" → permitted;
  - "Important" and "warrants" → recommended;
  - "Safe" → permitted (UTI R034 precedent).

  "Relative Contraindications" is recorded as `prohibited`, with "Relative" kept in the statement. The §4 table has no weaker form, so whether "relative" should map to discouraged is a review question. "Key Clinical Imperatives" (581) is not used as a cue, because the list mixes facts (584, 587) with actions. These choices are visible in `modalityCue` and in the notes.
- **F2, program-level content not recorded.** The quality metrics (603–608) state measurement targets, not care instructions (§2). Line 606 implies a GI referral window of 8–12 weeks that no body record states (potential conflict 2, §6.2).
- **F3, 584 "Understanding that most patients experience complete postpartum resolution without extensive diagnostic evaluation".** It sits in the imperatives list but states clinical knowledge with no action. It is not recorded. A reviewer may read it as advice against extensive evaluation postpartum, which would interact with R146–R150.
- **F4, coding-table-only content.** "If atypical symptoms" (H. pylori, 496/532) and "Preeclampsia evaluation" (creatinine, 502) appear only in code labels. They are excluded under the UTI precedent, so creatinine is not part of R003–R006.
- **F5, potential conflicts.** The six items in §6.2 are reported, not recorded.

Limitations (what the checker does not establish):
- **Cue and role choices** are judgements. The checker verifies only that the cue is a word in the cited text and that the polarity is lawful.
- **Splitting decisions** are checked only for the lines the verifier lists (S1). These are 107 (kept whole), the cimetidine schedules and the combination products.
- **Positional carry** (§5.3, provenance `interpretation`) rests on the reading that plain headings are all the same level. A different heading-level reading would change the record provenance of 31 records, but not their logic.
- **Reading cross-products** (R067, 12 readings) are complete over the questions identified. Another reader could identify a further question, for example whether "optimized" in 289 refers to the twice-daily trial at 290.
- **The verifier is written by the executor.** It checks the cases in §13 and §14 and the structural expectations S1–S9. It is not a second extraction. A reviewer should treat §14 as evidence that the submitted expressions match the stated expectations, not that the expectations are complete.

No method limitation stopped the work (README §7), and no D-K1b-n decision was needed.

## 11. Verification

*Original submission (`0aac47b`), kept as history. Repair 1 verification: §17.8.*

| Command | Result |
|---|---|
| `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py --self-test` | self-test: 180/180 controls behaved as intended |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/GBS-Pregnancy-Care-Plan.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/gestational-diabetes-care-plan.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/UTI_Pregnancy_Care_Pathway.json` | RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json` | RESULT: pass (0 problems) |
| `python3 -I $K/K1b/check-batches.py --controls $K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json` | controls: all applicable controls behaved as intended (verbatim output below) |
| `python3 -I $K/K1b/check-batches.py` | check-batches: 0 error(s) |
| `python3 -I $K/K1b/check-batches.py --self-test` | self-test: all controls passed |
| `python3 -I $K/K1b/check-batches.py --lifecycle` | lifecycle: all states passed |
| `python3 -I $K/check-pack.py` | check-pack: 0 error(s) |
| `python3 -I $K/check-pack.py --self-test` | self-test: all controls passed |
| `node $K/artifacts/K0/check-protected.js` | check-protected: 450 protected files; 0 problem(s) |
| `git diff --check` | no output (clean) |
| `bash .github/scripts/ppl-whitespace.sh` | PASS: no whitespace errors |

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

These results were produced on the working tree before the submission commit. The post-commit checks are recorded in the submission log entry and the commit description: `check-batches.py --scope K1b.4 <claim base> HEAD`, the re-run of all of the above on a clean `git archive` of the commit, and `--next`. Historical K1a compatibility expectations are not used as current checks.

## 12. Handoff

Independent re-review of repair 1 under K1b/REVIEW.md: see §17.10. K1b.5 stays queued until this batch is accepted.

## 13. Source-derived expectations (Pass B; written before any record)

These expectations come from the source text and PROTOCOL r3 only. They were written and committed before the records file existed, and they do not use checker output or record expressions. The semantic verification (§14) compares the submitted expressions with the truth values written here.

Notation: T/F are patient-state values, and "applies" means the record's statement holds. "Met"/"unmet" is used where the condition is a prerequisite, which is necessary but never sufficient. "Out of scope" means a non-prerequisite condition fails. "Absent" means that under a reading the source states no such requirement. "Readings" are only the structures the words leave open (§6.4, §9).

### 13.1 Expected structure of the difficult passages

| # | Lines | Independent actions (one record each) | Conditions, roles, connective | Open readings | Necessary vs sufficient, negation, dependencies, existence |
|---|---|---|---|---|---|
| E1 | 72 | Empiric therapy without additional diagnostic testing is appropriate. This is one permitted action: "without additional diagnostic testing" qualifies the therapy and waives no test separately. | classic symptoms present (indication) **and not** alarm features (exclusion, negated: "without", §6.1) | "classic symptoms" may refer to the hallmark list at 74–76. The term is not defined as such, so this is a non-structural `reference` ambiguity. | Permission cue "appropriate" (closest synonym, reported). Alarm features present → the permission does not apply. Nothing is directed when it fails. |
| E2 | 85–92 | Immediate evaluation (one action, list of triggers) | 7 listed alarm symptoms. "(hematemesis, melena)" names two findings under GI bleeding. "Persistent or intractable vomiting" is one finding with two alternative qualifiers (§5.2). "(>5% in 6 months)" is a threshold of one finding. | List with no connective → enumeration (any / all), crossed with the GI-bleeding parenthetical: the category only, either named finding, or both. | Required ("REQUIRING", heading cue). Timing "IMMEDIATE". No negation. |
| E3 | 95–98 | Urgent evaluation for preeclampsia/HELLP; BP measurement; urine protein assessment; hepatic function testing. The three listed tests are independently actionable parts named by "including". | new-onset GERD symptoms **and** third trimester **and** epigastric pain ("in … with"), shared by all four records | none | Recommended ("should"). All three conditions are indications, so dropping one changes applicability. |
| E4 | 107–121 | One record per bullet. A single bullet's food list is the object of one avoidance. | 120: "(if applicable)" is an interpreted indication (the patient smokes). | none | 107, 110, 116 are discouraged ("Avoid"). 108–109 are recommended (heading "Dietary Recommendations"). The 113–121 items without their own cue take "FIRST-LINE" (104) by position, which is an interpretation. |
| E5 | 147–148, 593 | Avoid Mg trisilicate long-term; some experts advise avoiding Mg sulfate in the third trimester (attributed); summary: avoid Mg sulfate-containing products near term | 148: third trimester (exclusion, positive, a discouraged record). 593: near term (exclusion). | none | 593 refines 148: different time words and no attribution. Not a conflict. |
| E6 | 170 | ACG statement: sucralfate is not recommended for GERD therapy, except during pregnancy | not (during pregnancy): an exclusion, negated ("EXCEPT") | none | Pregnant → the discouragement does not apply. That removal creates **no** permission or instruction. Sucralfate use is stated separately (164–165 regimen, 273 table cell). |
| E7 | 219 | PPIs: reserved for patients with symptoms refractory to H2RA therapy | refractory to H2RA therapy: **prerequisite** ("reserved for", §16.5 row A; cue "Reserved for" kept, as in the accepted K1a fixture 16) | none | Refractory → **met** (necessary only, not a sufficient trigger). Not refractory → unmet. Follows the H2RA regimens (famotidine, cimetidine). |
| E8 | 287–292 | Gastroenterology referral (one action, list of indications) | 288 "Any alarm symptoms (…)": "Any" settles `or` inside the item. 289 refractory to 8 weeks of optimized PPI therapy. 290 persisting after a twice-daily PPI trial. 291 suspected complications (3 named). 292 diagnostic uncertainty. | Outer enumeration any/all × 288 (category / the five named items, any) × 291 (category / any named / all named) = 12 readings | Instructed (no cue). 289–290 follow the PPI record. |
| E9 | 296–300 | Endoscopy (one action) | 297 significant upper GI bleeding. 298 refractory dysphagia. 299 suspected complications (2 named). 300 refractory to maximum medical therapy **and** concern for alternate diagnosis ("with"). | Outer any/all × 299 (category / any / all) = 6 readings | Instructed. The action "endoscopy" comes from heading 294, whose scope ends at 296 (§5.3) → record provenance `interpretation`. |
| E10 | 304 | Avoid (endoscopy in the) first trimester, unless urgently indicated | first trimester (exclusion, positive) **and not** urgently indicated (exclusion, negated: "unless") | none | First trimester and not urgent → the avoidance applies. Urgent → it does not apply, and **no** record directs or permits endoscopy because of the exception. Not first trimester → it does not apply. "Urgently indicated" depends on 376 (stricture "constitutes urgent indication"). |
| E11 | 318–326 | Absolute contraindications (prohibited); relative contraindications (prohibited by the table cue, "Relative" kept in the statement) | 319–322: four items, 322 "eclampsia **or** severe preeclampsia". 325: first trimester **and not** urgent indication. 326: unstable maternal **or** fetal status. | each list: enumeration any/all | Positive exclusions in prohibited records. The 325 exception removes the contraindication only. |
| E12 | 329 | Elective procedures: defer to postpartum (about 6 weeks) | elective procedure (indication, heading) **and not** alarm symptoms present (exclusion, negated: "unless") | none | Alarm symptoms → the deferral does not apply. Nothing directs the procedure because of the exception. |
| E13 | 337–351 | One record per cell action: every assessment and action of each row | Row time points: "Initial visit", "Third trimester" (explicit). "2-4 weeks", "4-8 weeks", "8 weeks" are relative times whose anchor is open (initial visit or start of the therapy being assessed): `temporal-anchor`, with the text kept. "Each trimester" is action timing (recurrence). 342 "inadequate response" is read in its row (response to lifestyle) → interpretation. | anchors only (non-structural) | 344 "Consider escalation to H2RA or PPI" gives two alternative records with judgment ("Consider"); no trigger is stated. 342 add antacids follows the 342 response assessment. 346 GI referral "if refractory" follows the 8-week assessment. |
| E14 | 354–356 | continue; optimize dose \| step-up (alternatives); reassess diagnosis; consider referral after 4–8 weeks | response bands >50 %, 25–50 %, <25 % (indications) | none | "Current therapy" names no particular record, so no `follows` is recorded (described). |
| E15 | 361 | Attempt step-down | symptoms controlled for 4–8 weeks (indication, temporal) | none | Follows the PPI record (PPI dosing heading). |
| E16 | 424–433 | 1 attempt discontinuation; 2 three step-down steps; 3 consider gradual tapering; 4 continue lifestyle | postpartum (banner 409, underlined, higher level: inherited, or restated in the item's own words). Each step's from-state is an `earlier-action` condition (PPI / H2RA / PRN antacid). 430 "long-term PPI users". | none | The numbered steps state **no** link between step 1's outcome and step 2: no condition "discontinuation failed" (that would supply content). The step chain is recorded as `follows` (from-state = the previous step's to-state). |
| E17 | 448–450 | Refer for evaluation; urgent GI referral; investigate alternate diagnoses | 448: symptoms persist >4–8 weeks postpartum **and** treatment given ("despite", earlier-action, as in UTI R119). 449: alarm symptoms develop **and** postpartum. 450: symptoms worsen **and** postpartum. | "alarm symptoms" list reference (non-structural) | Positive polarity throughout. "Despite treatment" means treatment was given, not "treatment failed". |
| E18 | 452–457 | Five diagnostic options (permitted, cue "Options", alternatives) | postpartum (452) | none | "(No Longer Contraindicated)" removes a prohibition. The permission comes from "Options", never from the removal. 457's "(if breastfeeding, no contraindication to contrast)" is not a condition: breastfeeding does not restrict the option. |
| E19 | 592 | "Critical teratogenic period … warrants particular attention" (recommended, closest-synonym cue); "essential medications should not be withheld" (prohibited) | critical teratogenic period (days 31–71 from LMP) | The prohibition's scope is open ("though"): within the period, or in general. This is a `qualifier-scope` ambiguity with a present reading (period → exclusion) and an **unconditional** reading (r3 §16.1). | Under the general reading the prohibition holds outside the period too. No absent reading: under both readings the clause states the prohibition. |
| E20 | 583, 600 | Recognition of third-trimester epigastric pain as a potential preeclampsia indicator; patient education point "Third-trimester epigastric pain requires urgent evaluation" | 583: third trimester **and** epigastric pain (an attributive "third-trimester" on one finding: both must hold) | none | Neither carries "new-onset GERD symptoms" (contrast E3). 600 is education content (UTI precedent). |

**Existence (r3 §16.1).** No passage was found in which an open qualifier or reference decides whether a whole requirement exists. So **no `absent` reading is expected**; this is reported, not engineered. One `unconditional` reading is expected (E19).

**Expected omissions (§7.15 b).** "strong indication" (308), "long-term PPI users" (430) and "essential medications" (592) are decision criteria that the source never defines. "Urgent indication" is partly defined (376: stricture), so it is a dependency, not an omission.

**Expected non-records** (inspected, §2): the symptom descriptions and patterns at 74–83; "Expected Response" at 123 and the efficacy lines 213 and 259; benefits and side-effect bullets; "Evidence:" study reports (a bare safety conclusion such as "Generally safe" or "safe option" **is** recorded, as `permitted`, following UTI R034); 305 (a risk statement); 584, 587, 590, 591 (understanding and evidence statements); 596 and 598 are education content (recorded as education points); the quality metrics at 604–608 (program-level, §2; their 8–12 week referral window is reported as a finding); code tables 460–536 (terminology, including the "If atypical symptoms" H. pylori label, which appears only there).

### 13.2 Expected truth values (hand-written; checked against the submitted expressions in §14)

`A` alarm symptom items, `GB` GI bleeding category, `HE` hematemesis, `ME` melena.

| Case | Patient state | Expected |
|---|---|---|
| E1-a | classic T, alarm F | permission applies |
| E1-b | classic T, alarm T | does not apply |
| E1-c | classic F, alarm F | does not apply |
| E2-any | only odynophagia T | applies (any reading); does not apply (all reading) |
| E2-gb | only HE T, GB F | applies in the any/item reading; does not apply in the any/category reading |
| E3-a | new-onset T, third trimester T, epigastric pain T | all four records apply |
| E3-b | each one of the three F, the others T | none of the four applies (3 rows × 4 records) |
| E6-a | pregnant T | the discouragement does not apply; no record permits sucralfate because of 170 |
| E6-b | pregnant F | discouraged |
| E7-a | refractory to H2RA T | met (recommended, the necessary condition satisfied) |
| E7-b | refractory F | unmet |
| E8-a | only "suspected Barrett's esophagus" T (category F) | any/item readings: apply; any/category: no; all readings: no |
| E8-b | only alarm category T (items F) | any/category reading: applies; any/item reading: no |
| E10-a | first trimester T, urgent F | avoidance applies |
| E10-b | first trimester T, urgent T | avoidance does not apply; no record makes endoscopy permitted or directed by urgency alone |
| E10-c | first trimester F | avoidance does not apply |
| E12-a | elective T, alarm F | deferral applies |
| E12-b | elective T, alarm T | deferral does not apply |
| E16 | on H2RA, postpartum T | the H2RA→PRN antacid step applies; the PPI→H2RA step does not (on PPI F) |
| E17-a | persist T, treatment T | refer applies |
| E17-b | persist T, treatment F | does not apply (the source states "despite treatment") |
| E19-a | in period T | prohibited under both readings |
| E19-b | in period F | prohibited under the general (unconditional) reading only |
| E20 | third trimester T, epigastric pain T, new-onset F | 583 and 600 unaffected by new-onset; the E3 records do not apply |

## 14. Semantic verification (Pass D)

**Method.** The verifier is a temporary executor script outside the pack, about 330 lines. It reads the submitted records file and the accepted oracle `artifacts/K1a/logic_oracle.py`, and uses the oracle's `parse`, `record_meaning`, `same_reading`, `classify` and `assignments`.
- **Locating records.** Records are found by source line and excerpt, never by ID.
- **Concept map.** A hand-written map takes each condition text to a concept name. Different texts for the same finding share a concept: "urgently indicated" (304) and "urgent indication" (325) both map to `urgent`.
- **(a) Expression check.** For every reading, the submitted expression is compared with the expression written from the source (§13), by full truth table.
- **(b) Absolute rows.** For a given patient state, the class expected in each reading (applies, out-of-scope, met, unmet) is written by hand, and the observed class is computed from the record. Expected and observed are compared as absolute values, not record against record (lesson from K1a round 2).
- **(c) Structural checks S1–S9.** These are taken from the source: actions per line, relations the source states, the exact restates set, qualifiers kept, statement neutrality, group sizes, history not recorded, necessity not turned into permission, and reading-dependent patterns kept out of the certain counts.

**Historical executor evidence (O2).** The two commands below ran the executor's scratch scripts `verify.py` and `faults.py`, which were never committed; they cannot be rerun from the repository, and the compact excerpt that follows omits the concept map and inputs. The results in this section and §15 are the executor's recorded output at `0aac47b`. The repair's checks are rerunnable from a clean checkout with the self-contained block in §17.7.

Original commands (not reproducible from the commit):

```
K=docs/superpowers/records/pathway-language/composition
python3 -I verify.py $K/artifacts/K1a $K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json
python3 -I faults.py $K/artifacts/K1/check-records.py $K/artifacts/K1a verify.py $K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json
```

Core of the absolute-row check (compact):

```python
import logic_oracle as O
readings, roles = O.record_meaning(record, CONCEPT)        # per-reading expressions over concepts
got = [O.classify(t, roles, env) if t in (O.ABSENT, O.UNCONDITIONAL)
       else O.classify(t, roles, {v: env.get(v, False) for v in O.variables(t)}) for t in readings]
assert got == expected                                     # expected written by hand from the source
for e, a in zip(source_expressions, readings):             # full truth-table equivalence
    assert not O.same_reading(O.parse(e), a)
```

**Construct coverage (§8 of the batch instruction; ten required, all covered):**

| Construct | Records | Cases |
|---|---|---|
| compound alarm feature | R002 | E2-any, E2-gb-item, E2-gb-both, E2-gb-cat, E2-all + 6-reading expression check |
| stepped-treatment escalation | R042, R093, R097/R098, R132–R134 | E7-a/b, E13-a/b, E13-esc, E16-a/b/c |
| conditional referral | R067, R068, R144 | E8-a/b (12 readings), E9-a/b (6 readings), E17-gi |
| avoidance with exception | R031, R070, R085, R086 | E6-a/b, E10-a/b/c, E11-rel, E12-a/b + exception-as-trigger scan over all records |
| temporal eligibility | R024, R082 | E5-so4, E5-fhm-a/b |
| repeated assessment | R094, R105, R151 | repeated-assessment pattern, action timing, E-rep-each |
| dependency on an earlier action | R143, R133, R134, R092, R093 | E17-a/b, `follows` checks, earlier-action role |
| shared condition across several actions | R003–R006, R152 | E3-a, E3-b-× (3 × 4), E20, E20-new-onset-F |
| structural ambiguity with multiple readings | R002, R067, R068, R084, R085, R156 | expression check per reading, E19-a/b |
| necessary condition that grants no permission | R042 | E7-a/b (met/unmet), role and modality check, S8 |

**Results:** 60 absolute rows, 0 mismatches; every per-reading expression equal; S1–S9 pass; RESULT: pass. Rows (expected | observed, one class per reading, in reading order):

```
case               record     modality     expected / observed
E2-any             GERD-R002  required     applies/applies/applies/out-of-scope/out-of-scope/out-of-scope | applies/applies/applies/out-of-scope/out-of-scope/out-of-scope ok
E2-gb-item         GERD-R002  required     out-of-scope/applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope | out-of-scope/applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope ok
E2-gb-both         GERD-R002  required     out-of-scope/applies/applies/out-of-scope/out-of-scope/out-of-scope | out-of-scope/applies/applies/out-of-scope/out-of-scope/out-of-scope ok
E2-gb-cat          GERD-R002  required     applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope | applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope ok
E2-all             GERD-R002  required     applies/applies/applies/applies/applies/applies | applies/applies/applies/applies/applies/applies ok
E1-a               GERD-R001  permitted    applies | applies ok
E1-b               GERD-R001  permitted    out-of-scope | out-of-scope ok
E1-c               GERD-R001  permitted    out-of-scope | out-of-scope ok
E3-a               GERD-R003  recommended  applies | applies ok
E3-b-newonset      GERD-R003  recommended  out-of-scope | out-of-scope ok
E3-b-t3            GERD-R003  recommended  out-of-scope | out-of-scope ok
E3-b-epi           GERD-R003  recommended  out-of-scope | out-of-scope ok
E20-new-onset-F    GERD-R003  recommended  out-of-scope | out-of-scope ok
E3-a               GERD-R004  recommended  applies | applies ok
E3-b-newonset      GERD-R004  recommended  out-of-scope | out-of-scope ok
E3-b-t3            GERD-R004  recommended  out-of-scope | out-of-scope ok
E3-b-epi           GERD-R004  recommended  out-of-scope | out-of-scope ok
E20-new-onset-F    GERD-R004  recommended  out-of-scope | out-of-scope ok
E3-a               GERD-R005  recommended  applies | applies ok
E3-b-newonset      GERD-R005  recommended  out-of-scope | out-of-scope ok
E3-b-t3            GERD-R005  recommended  out-of-scope | out-of-scope ok
E3-b-epi           GERD-R005  recommended  out-of-scope | out-of-scope ok
E20-new-onset-F    GERD-R005  recommended  out-of-scope | out-of-scope ok
E3-a               GERD-R006  recommended  applies | applies ok
E3-b-newonset      GERD-R006  recommended  out-of-scope | out-of-scope ok
E3-b-t3            GERD-R006  recommended  out-of-scope | out-of-scope ok
E3-b-epi           GERD-R006  recommended  out-of-scope | out-of-scope ok
E20-new-onset-F    GERD-R006  recommended  out-of-scope | out-of-scope ok
E20                GERD-R152  instructed   applies | applies ok
E6-a               GERD-R031  discouraged  out-of-scope | out-of-scope ok
E6-b               GERD-R031  discouraged  applies | applies ok
E10-a              GERD-R070  discouraged  applies | applies ok
E10-b              GERD-R070  discouraged  out-of-scope | out-of-scope ok
E10-c              GERD-R070  discouraged  out-of-scope | out-of-scope ok
E12-a              GERD-R086  instructed   applies | applies ok
E12-b              GERD-R086  instructed   out-of-scope | out-of-scope ok
E11-rel-urgent     GERD-R085  prohibited   out-of-scope/out-of-scope | out-of-scope/out-of-scope ok
E11-rel-t1         GERD-R085  prohibited   applies/out-of-scope | applies/out-of-scope ok
E11-abs-spe        GERD-R084  prohibited   applies/out-of-scope | applies/out-of-scope ok
E7-a               GERD-R042  recommended  met | met ok
E7-b               GERD-R042  recommended  unmet | unmet ok
E13-a              GERD-R093  instructed   applies | applies ok
E13-b              GERD-R093  instructed   out-of-scope | out-of-scope ok
E16-a              GERD-R133  instructed   applies | applies ok
E16-b              GERD-R132  instructed   out-of-scope | out-of-scope ok
E16-c              GERD-R133  instructed   out-of-scope | out-of-scope ok
E8-a               GERD-R067  instructed   out-of-scope/applies/out-of-scope/out-of-scope/applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope | out-of-scope/applies/out-of-scope/out-of-scope/applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope ok
E8-b               GERD-R067  instructed   applies/applies/applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope | applies/applies/applies/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope ok
E9-a               GERD-R068  instructed   out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope | out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope/out-of-scope ok
E9-b               GERD-R068  instructed   applies/applies/applies/out-of-scope/out-of-scope/out-of-scope | applies/applies/applies/out-of-scope/out-of-scope/out-of-scope ok
E17-gi             GERD-R144  instructed   applies | applies ok
E17-gi-b           GERD-R144  instructed   out-of-scope | out-of-scope ok
E17-a              GERD-R143  instructed   applies | applies ok
E17-b              GERD-R143  instructed   out-of-scope | out-of-scope ok
E5-fhm-a           GERD-R082  instructed   applies | applies ok
E5-fhm-b           GERD-R082  instructed   out-of-scope | out-of-scope ok
E5-so4             GERD-R024  discouraged  out-of-scope | out-of-scope ok
E-rep-each         GERD-R105  instructed   applies | applies ok
E19-a              GERD-R156  prohibited   applies/applies | applies/applies ok
E19-b              GERD-R156  prohibited   out-of-scope/applies | out-of-scope/applies ok
rows: 60, mismatches: 0
RESULT: pass
```

## 15. Deliberate faults (Pass D)

Each fault mutates a temporary copy of the submitted records. Faults use real GERD records and are located by line. The locked checker and the verifier are both run on each copy, and the copy is deleted afterwards. Fault 0 is the positive control. A fault "escapes" if both tools pass.

| # | Target | Mutation | Expected failure | Checker | Semantic verifier |
|---|---|---|---|---|---|
| 0 | none | positive control: unmodified copy | no failure | pass | pass |
| 1 | line 96-97 (BP, urine protein) | merge two actions: urine-protein record dropped, BP statement names both | S1 count / S6 group size | FAIL: E-GROUP GERD-G01: member citations are not one contiguous block | FAIL: locate 97 'Urine protein': 0 records; S6 group at line 95: 3 members, source gives 4 |
| 2 | line 95 evaluation | two findings in one condition: 'third trimester' and 'epigastric pain' merged | E3 expression (concept lost) | FAIL: E-GROUP <copy>.requirements[2].conditions: GERD-G01 shared c | FAIL: GERD-R003: GERD-R003: condition {'id': 'c2', 'text': 'third trimester ; GERD-R003: GERD-R003: condition {'id': 'c2', 'text': 'third trimester  (+5) |
| 3 | line 428 step-down H2RA | remove inherited banner condition 'postpartum' | E16 expression / E16-c row | FAIL: E-GROUP <copy>.requirements[132].conditions: GERD-G19 shared; E-PATTERN <copy>.requirements[132].patterns: 'conjunctions-a | FAIL: E16 GERD-R133 reading 1: logic differs: with {'onH2': True, 'pp': Fals; E16-c GERD-R133: expected ['out-of-scope'], got ['applies'] |
| 4 | line 304 avoid first trimester | reverse guard polarity of 'unless urgently indicated' | E10 expression and rows | pass | FAIL: E10 GERD-R070 reading 1: logic differs: with {'t1': True, 'urgent': Fa; E10-a GERD-R070: expected ['applies'], got ['out-of-scope'] (+1) |
| 5 | line 95-98 shared conditions | swap and/or in the evaluation's conjunction | E3 expression and rows | FAIL: E-PATTERN <copy>.requirements[2].patterns: 'conjunctions-alt; E-PATTERN <copy>.requirements[2].patterns: structure require | FAIL: E3 GERD-R003 reading 1: logic differs: with {'epi': False, 'newonset':; E3-b-newonset GERD-R003: expected ['out-of-scope'], got ['applies'] (+3) |
| 6 | line 287 referral | regroup: 'refractory' and 'persisting' items bracketed as one alternative | E8 expression | FAIL: E-PATTERN <copy>.requirements[66].patterns: structure requir; E-PATTERN <copy>.requirements[66].readingDependentPatterns:  | FAIL: E8 GERD-R067 reading 1: logic differs: with {'alarmcat': False, 'compc; E8 GERD-R067 reading 2: logic differs: with {'alarmcat': False, 'bar': (+4) |
| 7 | line 72 empiric therapy | remove the negation of 'without alarm features' | E1 expression / E1-b row (checker: positive exclusion in permitted) | FAIL: E-POLARITY <copy>.requirements[0].conditions[1].role: a posi | FAIL: E1 GERD-R001 reading 1: logic differs: with {'alarmF': False, 'classic; E1-a GERD-R001: expected ['applies'], got ['out-of-scope'] (+1) |
| 8 | line 219 PPIs reserved for refractory | prerequisite turned into an exclusion | E7 rows (met/unmet lost) | FAIL: E-PATTERN <copy>.requirements[41].patterns: 'required-prereq; E-PATTERN <copy>.requirements[41].patterns: structure requir | FAIL: E7 GERD-R042 reading 1: logic differs: with {'refrH2': False} the sour; E7-a GERD-R042: expected ['met'], got ['out-of-scope'] (+2) |
| 9 | line 219 PPIs reserved for refractory | necessary condition turned into a permission (permitted, indication) | S8 / E7 | FAIL: E-PATTERN <copy>.requirements[41].patterns: 'required-prereq | FAIL: E7-a GERD-R042: expected ['met'], got ['applies']; E7-b GERD-R042: expected ['unmet'], got ['out-of-scope'] (+2) |
| 10 | line 85-92 alarm list | resolve the enumeration in the statement only ('any one of') | S5 neutrality | pass | FAIL: S5 GERD-R002: statement resolves the ambiguity with ['any', 'one'] |
| 11 | line 88 weight loss | remove qualifier '(>5% in 6 months)' | S4 qualifier | pass | FAIL: GERD-R002: GERD-R002: condition {'id': 'c3', 'text': 'unintentional we; GERD-R002: GERD-R002: condition {'id': 'c3', 'text': 'unintentional we (+6) |
| 12 | line 304 depends-on line 376 | drop the dependency on the urgent-indication definition | S2 relation (checker: pattern list) | pass | FAIL: S2: GERD-R070 should depends-on GERD-R121 |
| 13 | line 278 omeprazole table row | refinement marked as restatement | S3 restates set | pass | FAIL: S3 restates: [(278, 236)] |
| 14 | line 287 referral | reading-dependent 'multiple-indications' counted as certain | checker pattern derivation / S9 | FAIL: E-PATTERN <copy>.requirements[66].patterns: 'multiple-indica; E-PATTERN <copy>.requirements[66].readingDependentPatterns:  | FAIL: S9 GERD-R067: reading-dependent pattern counted as certain |
| 15 | line 453-457 diagnostic options | omit a group member (manometry record ungrouped) | S6 group size | FAIL: E-GROUP GERD-G21: member citations are not one contiguous block | FAIL: S6 group at line 453: 4 members, source gives 5 |
| 16 | lines 261-263 FDA categories | history treated as an active rule (segment analyzed, record added) | S7 coverage/citation | FAIL: E-EXCERPT <copy>.requirements[165].source.excerpt: not found; E-FIELD <copy>.requirements[165].modalityCue: missing requir | FAIL: S7 coverage 261-263: ('analyzed', None); S7 GERD-R999: cites history/evidence lines 262-262 |
| 17 | line 592 prohibition | unconditional reading turned into absent | existence check / E19 | FAIL: E-REF <copy>.requirements[156].relations[0].target: GERD-R15 | FAIL: E19 GERD-R156 reading 2: source gives <unconditional>, record gives <a; E19-a GERD-R156: expected ['applies', 'applies'], got ['applies', 'abs (+2) |
| 18 | line 592 prohibition | absent reading plus a relation from the record | checker absent-relations rule | FAIL: E-REF <copy>.requirements[155].relations[0]: a record absent; E-REF <copy>.requirements[156].relations[0].target: GERD-R15 | FAIL: E19 GERD-R156 reading 2: source gives <unconditional>, record gives <a; E19-a GERD-R156: expected ['applies', 'applies'], got ['applies', 'abs (+2) |
| 19 | line 85-92 alarm list | reading order reversed (all-of first) | E2 expression order / rows | pass | FAIL: E2 GERD-R002 reading 1: logic differs: with {'dys': False, 'gb': False; E2 GERD-R002 reading 2: logic differs: with {'dys': False, 'he': False (+8) |
| 20 | line 452 'No Longer Contraindicated' | removal of a contraindication read as the permission cue | E18 | pass | FAIL: E18 GERD-R146: permission must come from 'Options'; E18 GERD-R147: permission must come from 'Options' (+3) |

All 20 faults are detected, and the positive control passes both tools.

**Repair 1 correction to fault 19 (O1).** The intended fault 19 was the r3 matching-group control: reverse the reading order of one group member that carries the same open construct as a sibling with an `absent` or `unconditional` reading (`E-AMBIG`, §16.2). It has no target in GERD: R156 (G22) is the only record with such a reading, and its sibling R155 does not carry the construct. The mutation actually run reversed R002's own readings; R002 has no group. It is a **substitute**: it tests the verifier's per-record reading order (detected by the verifier's expression check E2), not the group rule, which the checker correctly does not apply. The row above is kept as the original result. The group rule stays untested on GERD records; it is covered by the checker self-test and by K1b.3. Repair 1 rechecked after the record changes: still no target (§17.8).

**Checker and verifier coverage.**
- **Checker alone misses** faults 4, 10, 11, 12, 13, 19 and 20. These are structurally lawful changes of meaning (polarity of a lawful exclusion, statement-only resolution, a dropped qualifier, a dropped dependency together with its pattern, restates versus refines, reading order, cue choice). The verifier detects each of them.
- **Both detect** faults 1–3, 5–9 and 14–18.
- **Applicability of 17–20.**
  - Fault 17 (absent to unconditional) has no direct application, because no record has an `absent` reading. It was applied in reverse, unconditional to absent on R156.
  - Fault 18 (a relation to an absent record) was built on R156 by adding an absent reading together with a relation.
  - Fault 20 applies directly. Fault 19 is a substitute (see the repair 1 correction below); it does not test the matching-group rule.
- **Verifier improvements prompted by faults.** Fault 1 first crashed the verifier when a located record was missing. The verifier was corrected to report the missing record as a problem, and every fault was re-run. Fault 11 is reported by both the concept map and the S4 qualifier check.

## 16. Deviations from the source-derived expectations (§13)

| # | Expectation | Records | Reason |
|---|---|---|---|
| D1 | E13: "2-4 weeks" listed among the open anchors | R092–R095 carry "2-4 weeks after the initial visit" as an **interpreted** condition (not a temporal-anchor ambiguity) | Both candidate anchors are the same event for that row: the initial visit is where the lifestyle modifications are initiated (339), and the row assesses the response to them. So there is one reading; it is interpreted from position and labelled `interpretation`. "4-8 weeks" and "8 weeks" have two distinct candidates and keep the open anchor. |
| D2 | E13: "346 GI referral follows the 8-week assessment" | R102 follows R101 and also refines R067 | The refinement is an addition. R102 is the referral for refractoriness considered at 8 weeks. |
| D3 | verifier expectations for lines 342/344/592 (S1) | corrected before any fault (§8.4) | executor counting error in the verifier, not in the records |

No other deviation. Every E1–E20 structure, role, polarity, reading set and existence expectation holds in the submitted records (§14).

## 17. Repair 1 (2026-12-18)

Review: [reviews/K1b/K1b.4.md](../../reviews/K1b/K1b.4.md), 2026-12-18, changes-requested at `0aac47b` (F1–F3 blocking, O1–O2 clarifications). Repair base `734b5cb2c7ba75fbda66d581439ec55fc21d22e4`; claim `09e83e0b6132a69b7d7cce92ff2e80939c06f108`. Method unchanged: PROTOCOL r3, `k1-records/3`, locked checker. §§1–16 above are the original submission and are kept as history; where this section changes a current fact, §17.9 lists the superseded statements. §13 is unchanged.

### 17.1 Reproduction (submitted records, read-only; mutations on temporary copies)

Output of the executor's reproduction run on the submitted `0aac47b` records (temporary copies; the repaired-file checks in §17.7 restore these same original relations as negative controls):

```text
F1: alternative-to edges whose two records do not name one group
  R020 (GERD-G02) -> R018 (None)
  R021 (GERD-G02) -> R018 (None)
  R030 (None) -> R018 (None)
  R037 (None) -> R033 (GERD-G03)
  R048 (GERD-G06) -> R046 (GERD-G05)
  R050 (None) -> R046 (GERD-G05)
  R052 (None) -> R046 (GERD-G05)
  [R037 moved into G03]
    E-GROUP GERD-G03: member citations are not one contiguous block
F2: refines from G24 education records
  R164 refines R003: 'Patient education point: third-trimester epigastric pain requires urgent evaluation.'
  R165 refines R143: 'Patient education point: postpartum follow-up if symptoms persist beyond 4-8 weeks.'
  [both refines removed]  RESULT: pass (0 problems)
F3: records that follow the H2RA regimens R033/R037, and R096's producers
  R042 follows R033
  R042 follows R037
  R096 follows R093
  R096 anchor readings: ['4-8 weeks after the initial visit', '4-8 weeks after the start of the antacids or H2RAs whose response the row assesses']
O1: R156 group GERD-G22 kind qualifier-scope siblings with same construct: []; R002 group: None
```

| Item | Source | Protocol | Submitted records | Discrepancy | Why the checker is silent |
|---|---|---|---|---|---|
| F1 | 128–174 lists calcium (PREFERRED), magnesium, aluminum, sodium bicarbonate, combination products and sucralfate as separate entries under one step heading; 179–211 lists four H2RA entries; 234 "Preferred Agents:" introduces four PPI entries; 311 lists three sedation agents; 441 lists two PPIs in one table cell | §7.13: actions "offered for the same situation, any one of which satisfies the source"; §5.1: alternatives split from one construct are one group; §8.3: a group is records split from one sentence, list or table, contiguous | 18 `alternative-to`; seven join records that do not share a group | some edges rest on class, step or preference alone; the two magnesium agents, the one construct the source gives with one shared regimen, are not linked to each other | `alternative-to` only derives a pattern; no rule ties it to groups or to source wording |
| F2 | 600 and 601 are items under "Patient Education Points:" (595); 95 directs an urgent evaluation; 448 directs a referral | §8.1 `refines`: the same action as the target with a changed detail | R164 `refines` R003; R165 `refines` R143 | educating the patient is not performing the evaluation or making the referral | relation targets are checked for existence and order, not action identity |
| F3 | 344 "Response to antacids/H2RAs" | §7.10: a requirement triggered by the course of an earlier action `follows` that action | R096 follows R093 (antacids) only; R042 follows the H2RA regimens R033 and R037 | the H2RA path from R033/R037 does not reach R096 | `follows` targets are free; the checker cannot know which producers the text names |
| O1 | — | r3 §16.2 / `E-AMBIG`: matching readings inside a group, only where a member marks `absent` or `unconditional` | fault 19 reversed R002's own readings; R002 has no group; R156 (G22) is the only marked record and R155 does not carry its construct | the fault tested the verifier's per-record reading order, not the group rule | the group rule has no target in GERD |
| O2 | — | EXECUTE §9: reproducible verification | §14 runs `verify.py` and `faults.py` from the executor's scratch directory, which the commit does not contain | the reviewer cannot rerun them | — |

### 17.2 Source-derived expectations: alternatives (F1, full audit)

**Criterion, applied per edge before looking at the records.** Class membership, treatment step, a preference label on one entry, or a list of agents is not enough (§7.13 excludes nothing on these grounds, so the evidence must come from the text). An edge is expected only where the text offers the actions for one use **and** shows that one suffices: (a) an explicit disjunction ("or"); (b) option or choice wording for the set ("options", "option" with a direct comparison of the agents); (c) one regimen stated once for the listed agents, so the entry describes one administration of either agent. First alternative = the first one the source names (§5.1, §8.1).

**Groups.** §5.1/§8.3 put alternatives in one group when they are split from one construct (one line, sentence, list item or table row). Alternatives stated in separate multi-line entries are not split from one construct; each entry is its own source requirement and no group spans them. A group across such entries would contain analyzed lines that no member cites (evidence and category bullets), which the contiguity rule rejects, and pulling those lines into coverage exclusions or forcing unrelated records into the group is not allowed. This is the representation the accepted batches use: UTI R039, R040 and R061 (separate regimen entries at 180–189 and 236–237) are ungrouped alternatives, UTI R035, R059 and R098 point into other groups, and the GBS pilot has R017 → R016 ungrouped. The repair therefore expects: split alternatives in one group; cross-entry alternatives ungrouped or in their own split groups.

| Lines | Record → original target | Original groups | Source wording | Expected relation | Expected groups | Pattern impact | Explanation |
|---|---|---|---|---|---|---|---|
| 128, 142–144 | R020 → R018 | G02 / none | "Calcium-Based Antacids (PREFERRED)"; magnesium entry states dose and "Generally safe" | none to R018 | G02 | R018 loses `alternative-recommendations` | preference label on one entry and a shared step heading; no text offers magnesium in place of calcium (the table's "Acceptable" at 271 is recorded as R055) |
| 143–144 | R021 → R018 | G02 / none | "Agents: Magnesium hydroxide (Milk of Magnesia), magnesium oxide" with one "Dosing" line | **R021 alternative-to R020** (new target) | G02 | R020, R021 keep the pattern | rule (c): one entry, one regimen, two agents; R020 is named first |
| 128, 163–170 | R030 → R018 | none / none | sucralfate is a "MUCOSAL PROTECTANT" entry; the step heading names "ANTACIDS AND MUCOSAL PROTECTANTS" | none | none | R030 loses the pattern | different agents of one step; nothing offers one for the other |
| 179–200 | R037 → R033 | none / G03 | cimetidine "Safe option" (196); "Famotidine preferred due to fewer drug interactions" (200, inside the cimetidine entry) | keep | R033 in G03 (regimen + increase split at 181), R037 none | none | rule (b): the source calls cimetidine an option and ranks famotidine over it for the same use (§7.13 "A preferred; B acceptable") |
| 234–257 | R048 → R046 | G06 / G05 | "Preferred Agents:" (234) introduces four entries; "Same active compound as esomeprazole" (242); "similar safety profile" (247) | keep | G05, G06 unchanged (each a regimen + increase split) | none | rules (b) and (c): the source offers four PPI regimens as the preferred agents and compares them as substitutes |
| 249–252 | R050 → R046 | none / G05 | pantoprazole "safe option" (252) | keep | none / G05 | none | as above, and the option wording is explicit |
| 254–257 | R052 → R046 | none / G05 | lansoprazole "less pregnancy data than omeprazole" (257) | keep | none / G05 | none | as above |
| 311 | R076 → R075 | G08 / G08 | "Preferred agents: Fentanyl, meperidine, short-acting midazolam" | **none** | G08 | R075, R076, R077 lose the pattern | a list of agents with no "or", no option wording and no per-agent regimen; the text does not say one agent suffices, and nothing excludes using them together |
| 311 | R077 → R075 | G08 / G08 | same | **none** | G08 | as above | as above |
| 344 | R098 → R097 | G12 / G12 | "Consider escalation to H2RA or PPI" | keep | G12 | none | rule (a) |
| 355 | R113 → R112 | G16 / G16 | "Optimize dose or step-up therapy" | keep | G16 | none | rule (a) |
| 390–393 | R126 → R125 | G18 / G18 | "Pharmacologic prophylaxis options:" | keep | G18 | none | rule (b) |
| 390–393 | R127 → R125 | G18 / G18 | same | keep | G18 | none | rule (b) |
| 441 | R141 → R140 | G20 / G20 | "PPIs \| Omeprazole, Pantoprazole" under "Preferred Agent(s)" | **none** | G20 | R140, R141 lose the pattern | two preferred agents in one cell; no "or", option wording or shared regimen; that one PPI suffices is the class assumption the criterion excludes |
| 452–457 | R147, R148, R149, R150 → R146 | G21 | "Postpartum Diagnostic Options" | keep (4) | G21 | none | rule (b) |

**Scan for missing alternatives** (expected: one added, R021 → R020). Checked and not alternatives: 194 "400 mg twice daily or 800 mg at bedtime" (two schedules of one action, §2 parameters, kept in R037); 237/245 "may increase" (refinements); 289–292 and 297–300 (indications, conditions); 356 "Reassess diagnosis; consider referral" (two actions joined by ";", both directed); 389 "regional preferred over general" (one preference record, R124); 427–429 (a sequence); 439 "All agents" (one record); 585 (an order, not a choice).

**Expected F1 result.** `alternative-to` 18 → 13 (6 removed, 1 retargeted to R020 counted as removed + added, 12 kept): R021→R020, R037→R033, R048/R050/R052→R046, R098→R097, R113→R112, R126/R127→R125, R147–R150→R146. `alternative-recommendations` records 27 → 20 (loses R018, R030, R075, R076, R077, R140, R141). Groups unchanged (24, same members). No condition, logic, reading or other pattern changes.

### 17.3 Source-derived expectations: action identity (F2, full audit) and dependencies (F3, full audit)

**Refines and restates (34 edges).** For each, the action of the later record against the action of the target. Expected: 31 kept, 3 removed.

| Record → target | Later action | Target action | Same action? | Expected |
|---|---|---|---|---|
| R019 → R018 | give calcium carbonate, spaced from iron | give calcium carbonate | yes, timing added | keep refines |
| R032 → R030 | give sucralfate, apart from other drugs | give sucralfate | yes, timing added | keep refines |
| R034 → R033 | famotidine at 40 mg (may) | famotidine at 20 mg | yes, dose and modality | keep refines |
| R035, R039, R059, R154 → R033 | prefer famotidine (H2RA) | famotidine regimen, preferred | yes; the general preference is wholly inside the specific preferred regimen | keep restates |
| R047 → R046, R049 → R048 | higher dose (may) | same agent's regimen | yes | keep refines |
| R054 → R018 | calcium carbonate PREFERRED | calcium carbonate regimen, preferred | yes | keep restates |
| R055 → R022 | magnesium hydroxide acceptable | magnesium antacids generally safe | yes, narrower agent | keep refines |
| R056 → R020 | magnesium hydroxide, use with caution | magnesium hydroxide regimen | yes, caution added | keep refines |
| R057 → R028, R061 → R040, R062 → R041 | avoid / do not use the same agent | same | yes | keep restates |
| R058 → R030, R063 → R046, R065 → R048 | agent rated safe/acceptable (permitted) | agent regimen (instructed/recommended) | yes, modality differs | keep refines |
| R060 → R038, R064 → R051, R066 → R053 | agent acceptable/safe | agent safe option | yes | keep restates |
| R081 → R080 | avoid supine position after 20 weeks | place in left lateral decubitus | **no**: a different position is the object; the parenthetical is a separate restriction on the same procedure | **remove** (same-class defect; G09 kept) |
| R085 → R070 | endoscopy contraindicated in first trimester unless urgent; unstable status | avoid endoscopy in first trimester unless urgent | yes, modality and a condition | keep refines |
| R094 → R089, R151 → R089 | screen/reassess alarm symptoms (2–4 weeks; each encounter) | screen for alarm symptoms (initial visit) | yes, timing | keep refines |
| R102 → R067, R144 → R067 | GI referral (consider at 8 weeks if refractory; urgent postpartum for alarm symptoms) | GI referral on the listed indications | yes | keep refines |
| R105 → R087 | assess symptom severity each trimester | assess symptom severity at initial visit | yes, timing | keep refines |
| R116 → R043 | lowest effective dose, shortest duration | same | yes | keep restates |
| R117 → R109 | PPI dose escalation may be needed (third trimester) | consider dose escalation (third trimester) | yes, modality and agent class | keep refines |
| R158 → R153 | same stepped approach every trimester | stepped-care order | yes, scope | keep refines |
| R159 → R024 | avoid magnesium sulfate products near term | avoid magnesium sulfate in third trimester (some experts) | yes, time words and attribution | keep refines |
| R164 → R003 | educate the patient that third-trimester epigastric pain requires urgent evaluation | perform an urgent preeclampsia/HELLP evaluation | **no**: communication to the patient versus a clinical evaluation | **remove** (F2) |
| R165 → R143 | educate the patient about postpartum follow-up for persisting symptoms | refer for evaluation | **no**: communication versus referral | **remove** (F2) |

Expected: refines 22 → 19, restates 12 unchanged, distinct requirements 153 unchanged (removing a `refines` does not change the restates set). Patterns unchanged (`refines` derives none). The comparisons R164/R003 (no new-onset clause) and R165/R143 stay in prose (§17.4).

**Follows and depends-on (13 edges) and the response/follow-up requirements.** Expected: 13 kept, 2 added.

| Record | Producer(s) | Source basis | Expected |
|---|---|---|---|
| R042 | R033, R037 | 219 "refractory to H2RA therapy": the course of the H2RA regimens | keep both |
| R067 | R042 | 289–290 read the course of PPI therapy | keep |
| R092 | R088 | 342 response to lifestyle modifications initiated at 339 | keep |
| R093 | R092 | 342 acts on the response assessed in the same row | keep |
| R096 | R093 + **R033, R037** | 344 "Response to antacids/H2RAs": the antacids added at 342 (R093) and the H2RA regimens (179–181, 193–194), the same producers R042 uses for H2RA therapy | **add R033 and R037** (F3) |
| R101, R118 | R042 | "Standard PPI trial endpoint"; step-down after control on PPI | keep |
| R102 | R101 | acts on the result at the endpoint | keep |
| R133, R134 | R132, R133 | step-down chain | keep |
| R070, R085 (depends-on) | R121 | "urgent(ly) indicated" uses the category 376 defines | keep |

F3 producers excluded: R097 (escalation to H2RA at the same 4–8-week row, so not earlier than the assessment), R126 (famotidine for aspiration prophylaxis at delivery, another situation), R139 (breastfeeding preference), R040/R041 (ranitidine and nizatidine are not to be used), R018/R020/R021 (the antacid regimens: the schedule's own antacid action R093 is the direct producer, as now). R030 (sucralfate) is not an antacid or H2RA. No condition is added to R096: the three edges are independent links, not a conjunction, and R096 stays applicable on its time condition alone, so it does not require either therapy, choose an agent or assume failure or escalation. Its temporal-anchor ambiguity (two readings) is kept verbatim. The slash names the therapy whose response is assessed and does not change whether the assessment exists, so no new reading is needed.

Other response and follow-up requirements, checked and unchanged: R111–R115 ("current therapy", response bands) and R068 ("maximum medical therapy") name no particular producer; R143 ("despite treatment") is an earlier-action condition, not a follow-up (§7.10 exclude); R099, R100, R103, R104 are assessments of their row with no producer named in their cell; R097/R098 escalate without stating failure, so no edge to R096; R131 and R132 name no producer record (R132 carries its earlier-action condition); R109/R117 dose escalation names no earlier action.

Expected: `follows` 11 → 13; records with `conditional-follow-up` stay 10 (R096 already carries it; edges are not records). `depends-on` 2, `about` 3, `shares-evidence-with` 1 unchanged.

**Expected relationship inventory after repair (63 edges; 69 before).**
- alternative-to (13): R021→R020, R037→R033, R048→R046, R050→R046, R052→R046, R098→R097, R113→R112, R126→R125, R127→R125, R147→R146, R148→R146, R149→R146, R150→R146.
- refines (19): R019→R018, R032→R030, R034→R033, R047→R046, R049→R048, R055→R022, R056→R020, R058→R030, R063→R046, R065→R048, R085→R070, R094→R089, R102→R067, R105→R087, R117→R109, R144→R067, R151→R089, R158→R153, R159→R024.
- restates (12, unchanged): R035→R033, R039→R033, R054→R018, R057→R028, R059→R033, R060→R038, R061→R040, R062→R041, R064→R051, R066→R053, R116→R043, R154→R033.
- follows (13): R042→R033, R042→R037, R067→R042, R092→R088, R093→R092, R096→R093, R096→R033, R096→R037, R101→R042, R102→R101, R118→R042, R133→R132, R134→R133.
- depends-on (2, unchanged): R070→R121, R085→R121. about (3, unchanged): R072→R071, R136→R135, R157→R156. shares-evidence-with (1, unchanged): R144→R086.

**Expected unchanged:** 165 records, 153 distinct, 153 conditions, 24 groups and memberships, 20 ambiguities (6 structural), all logic and readings and their order, provenance counts, 3 omissions, every pattern except `alternative-recommendations` (27 → 20). Records whose fields change: relations on R020, R021, R030, R076, R077, R081, R096, R141, R164, R165; patterns on R018, R030, R075, R076, R077, R140, R141; notes where they describe a changed relation (R020, R021, R030, R037, R048, R050, R052, R075–R077, R081, R096, R140, R141, R164, R165). All other records byte-identical in content.

**O1 expectation.** No group change touches a structural ambiguity, so the r3 matching-group control stays inapplicable after repair; the limitation is kept and fault 19 is relabelled. **O2 expectation.** §14's commands are labelled historical; §17.7 holds a self-contained block that reruns the repair checks from a clean checkout.

### 17.4 Resolution of F1, F2 and F3

**F1 — resolved by removing unsupported alternatives and retargeting the magnesium pair.** The predictions in §17.2 held without deviation. Final table:

| Lines | Record → original target | Original groups | Choice wording | Repaired relation | Repaired groups | Pattern impact |
|---|---|---|---|---|---|---|
| 128/143 | R020 → R018 | G02 / — | preference label only | none | G02 | R018 −AR |
| 143–144 | R021 → R018 | G02 / — | "Agents: A, B" + one dosing line | R021 → R020 | G02 / G02 | — |
| 128/164 | R030 → R018 | — / — | none (other class) | none | — | R030 −AR |
| 193/179 | R037 → R033 | — / G03 | "Safe option" (196); "Famotidine preferred due to fewer drug interactions" (200) | kept | — / G03 | — |
| 244/236 | R048 → R046 | G06 / G05 | "Preferred Agents:" (234); 242, 247 | kept | G06 / G05 | — |
| 249/236 | R050 → R046 | — / G05 | 234; "safe option" (252) | kept | — / G05 | — |
| 254/236 | R052 → R046 | — / G05 | 234; 257 | kept | — / G05 | — |
| 311 | R076, R077 → R075 | G08 | a bare list of agents | none | G08 | R075, R076, R077 −AR |
| 344 | R098 → R097 | G12 | "or" | kept | G12 | — |
| 355 | R113 → R112 | G16 | "or" | kept | G16 | — |
| 390–393 | R126, R127 → R125 | G18 | "options" | kept | G18 | — |
| 441 | R141 → R140 | G20 | two agents in one cell | none | G20 | R140, R141 −AR |
| 452–457 | R147–R150 → R146 | G21 | "Options" | kept | G21 | — |

(AR = `alternative-recommendations`.) Every retained edge satisfies §7.13 (one use, one suffices, cited wording), §8.1 (target is the first-named alternative and itself points nowhere) and §8.3 (split alternatives share their group: G02, G12, G16, G18, G21). The four cross-entry edges (R037, R048, R050, R052) join separate multi-line drug entries that no single sentence, list item or table row produces, so §8.3 gives them no common group. The verifier checks each condition (`ALT`), with these four named explicitly as cross-entry. Moving R037 into G03 still gives `E-GROUP`, as the review found, because 182–192 hold analyzed lines no member cites. Any one group spanning 179–200 or 234–257 would fail the same way. The only ways to make it pass are forbidden: excluding the evidence bullets from coverage, or pulling R035, R036, R051 and R053 into a group whose origin they do not share. No relation, group or field was added to work around this. No action, statement or citation was removed: R018, R030 and R075–R077 keep their records, and the reason is in their notes.

**F2 — resolved by removing the two education refinements, plus one same-class defect.**

| Record | Action | Recipient | Content | Clinical action stated in the item? | Former target's action |
|---|---|---|---|---|---|
| R164 (600) | educate | the patient | third-trimester epigastric pain requires urgent evaluation | none: it tells the patient that evaluation is needed | R003 (95): the clinician performs an urgent preeclampsia/HELLP evaluation (also requires new-onset GERD symptoms) |
| R165 (601) | educate | the patient | postpartum follow-up if symptoms persist beyond 4–8 weeks | none | R143 (448): the clinician refers for evaluation when symptoms persist >4–8 weeks postpartum despite treatment |

The subjects match and the actions do not. Both edges are removed under the submitted education reading. No relation replaces them: `restates` and `refines` need the same action, and the other types do not fit either. The comparison stays in prose (§5, §6.2 conflict 5). **Full audit (§17.3):** 31 of the 34 `refines` and `restates` edges keep the same action. One more defect of this class was found: R081 (avoid the supine position after 20 weeks) `refines` R080 (left lateral decubitus). Both concern how the patient is positioned for endoscopy, but the actions are different, so that edge is removed too and G09 is kept. Screening/evaluation, assessment/intervention, the general preferences against the specific regimens (R035, R039, R059 and R154 → R033), the summary tables against the body records, and monitoring/acting were all checked with no further defect. Refines 22 → 19. Restates and distinct counts are unchanged.

**F3 — resolved: R096 follows the antacid step and both H2RA regimens.**

```text
R093  2-4 weeks: add antacids if inadequate response ──follows──┐
R033  famotidine regimen (179-181) ─────────────────────follows─┼──> R096  4-8 weeks: assess response to antacids/H2RAs   [c1 "4-8 weeks"; temporal-anchor ambiguity unchanged]
R037  cimetidine regimen (193-194) ─────────────────────follows─┘
R033, R037 ──follows──> R042 (PPIs reserved for H2RA-refractory symptoms)   [unchanged; same producers]
```

The three edges are independent links, not a conjunction. R096's conditions and logic are unchanged (c1 only), so the assessment does not require either therapy, choose an agent, or assume failure or escalation. The oracle confirms this for hand-written situations at 4–8 weeks. R096 applies under both anchor readings, with antacids only, H2RA only, both, neither, and an H2RA discussed but not given. Fault 18, which adds a both-therapies conjunction, flips four of the five. These are extraction links: whether a patient's history makes the follow-up relevant is runtime eligibility, which this batch does not model. The temporal-anchor ambiguity, with both readings and its `conditions: ["c1"]`, is unchanged. **Full audit (§17.3):** all 11 original `follows` edges and both `depends-on` edges are correct and point the right way. No requirement exists only under some reading, so no relation outlives its requirement. The response bands, "current therapy", "maximum medical therapy", "despite treatment" (an earlier-action condition) and the escalation cells correctly have no producer. Follows 11 → 13. Records with `conditional-follow-up` stay at 10: R096 carries the pattern once, whatever its edge count.

### 17.5 Resolution of O1 and O2

- **O1.** §15 now carries a correction paragraph. It names the intended group-consistency fault, says why it does not apply to GERD (R156 is the only marked record, and its G22 sibling R155 does not carry the construct), identifies the substitute that actually ran (R002's own readings reversed, caught by the verifier's expression check E2), and states what remains untested (the matching-group rule on GERD records). The original row is unchanged. After the repair the block reports again `group-rule targets: [('GERD-R156', 'GERD-G22', [])]`, so no real control can run and the limitation stands. No ambiguity or group was invented to make it apply.
- **O2.** §14 now labels its commands and results as historical executor evidence that cannot be rerun. §17.7 is self-contained, and §17.8 records it running from a clean export of the repository.

### 17.6 Relationship inventory and counts, before and after

| Type | `0aac47b` | Repair 1 | Removed | Added |
|---|---|---|---|---|
| alternative-to | 18 | 13 | R020→R018, R021→R018, R030→R018, R076→R075, R077→R075, R141→R140 | R021→R020 |
| refines | 22 | 19 | R081→R080, R164→R003, R165→R143 | — |
| restates | 12 | 12 | — | — |
| follows | 11 | 13 | — | R096→R033, R096→R037 |
| depends-on / about / shares-evidence-with | 2 / 3 / 1 | 2 / 3 / 1 | — | — |
| **total** | 69 | 63 | 10 | 3 |

The full after-repair inventory is the expected list in §17.3. It is encoded independently in §17.7, `EXPECTED_REL`, over source anchors, and matches the records exactly.

| Measure | `0aac47b` | Repair 1 |
|---|---|---|
| Records / distinct / conditions / groups | 165 / 153 / 153 / 24 | unchanged |
| Ambiguities (structural) / omissions | 20 (6) / 3 | unchanged |
| `alternative-recommendations` records | 27 | 20 (−R018, R030, R075, R076, R077, R140, R141) |
| `conditional-follow-up` records / `follows` edges | 10 / 11 | 10 / 13 |
| All other certain and reading-dependent patterns | as §3 | unchanged |
| Provenance, modalities, roles, scopes | as §3 | unchanged |

### 17.7 Self-contained verification code

Reproduce from the repository root of a clean checkout. The commands use only the repository, `python3` and `git`; no network, no environment variables and no generated expected-results file:

```sh
K=docs/superpowers/records/pathway-language/composition
T=$(mktemp -d)
python3 -I -c 'import re,sys; s=open(sys.argv[1],encoding="utf-8").read(); sys.stdout.write(re.search(r"```python k1b4-repair1\n(.*?)```", s, re.S).group(1))' "$K/artifacts/K1b/K1b.4.md" > "$T/k1b4_repair1.py"
python3 -I "$T/k1b4_repair1.py" "$K" --faults                         # checks, controls, 20 faults; exit 0 = all as expected
git show 0aac47b890d471c8ca7a624ea30cb052269c13cf:$K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json > "$T/base.json"
python3 -I "$T/k1b4_repair1.py" "$K" --baseline "$T/base.json"       # regression inventory against the submission
mkdir "$T/old" && git archive 0aac47b890d471c8ca7a624ea30cb052269c13cf docs/superpowers/records/pathway-language | tar -x -C "$T/old"
python3 -I "$T/k1b4_repair1.py" "$T/old/$K"; echo "exit $? (expected 1: the submitted records fail)"
```

The block loads the accepted oracle (`artifacts/K1a/logic_oracle.py`) and runs the locked checker as a subprocess. It finds records by first cited line and statement words, not by ID. Its expectations are written by hand from the source (§17.2–17.3) and never read from the fields being checked. Problems are reported in categories (`ALT`, `GROUP`, `IDENTITY`, `DEP`, `AMBIG`, `COUNT`, `ANCHOR`), and the block exits non-zero on any problem or missed control. It uses explicit checks, not `assert`.

```python k1b4-repair1
# K1b.4 repair 1 verification (GERD). Self-contained: needs only the repository.
# usage: python3 -I k1b4_repair1.py K [--faults] [--baseline BASE.json]
#   K = docs/superpowers/records/pathway-language/composition (from the repository root)
# Exit 0 only if every check, control and (with --faults) every fault result is as expected.
import copy, importlib.util, json, os, subprocess, sys, tempfile

K = sys.argv[1]
NAME = "GERD-Pregnancy-Care-Pathway.json"
RECORDS = os.path.join(K, "artifacts", "K1", "records", NAME)
CHECKER = os.path.join(K, "artifacts", "K1", "check-records.py")
_spec = importlib.util.spec_from_file_location("logic_oracle", os.path.join(K, "artifacts", "K1a", "logic_oracle.py"))
oracle = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(oracle)

# ---- Source anchors (hand-written from the source text, not from relations): name -> (first cited line,
# words of the statement, modality or None). Each must match exactly one record.
A = {
 "calcium": (128, "calcium carbonate", None), "mg_hydroxide": (143, "magnesium hydroxide", None),
 "mg_oxide": (143, "magnesium oxide", None), "mg_safe": (145, "generally safe", None),
 "mg_sulfate_3t": (148, "magnesium sulfate", None), "sodium_bicarb": (157, "sodium bicarbonate", None),
 "sucralfate": (164, "sucralfate", None), "famotidine": (179, "famotidine", None),
 "cimetidine": (193, "cimetidine", None), "cimetidine_safe": (196, "safe option", None),
 "ranitidine": (206, "ranitidine", None), "nizatidine": (209, "nizatidine", None),
 "ppi_reserved": (219, "reserved", None), "ppi_lowest": (221, "lowest effective", None),
 "omeprazole": (236, "omeprazole", None), "esomeprazole": (244, "esomeprazole", None),
 "pantoprazole": (249, "pantoprazole", None), "panto_safe": (252, "pantoprazole", None),
 "lansoprazole": (254, "lansoprazole", None), "lanso_safe": (257, "lansoprazole", None),
 "gi_referral": (287, "gastroenterology referral", None), "endo_avoid_t1": (304, "avoid first trimester", None),
 "strong_ind": (308, "require strong", None), "strong_ind_gap": (308, "does not state", "unspecified"),
 "sed_fentanyl": (311, "fentanyl", None), "sed_meperidine": (311, "meperidine", None),
 "sed_midazolam": (311, "midazolam", None), "pos_lateral": (314, "left lateral", None),
 "pos_supine": (314, "avoid supine", None), "rel_ci": (324, "relative contraindications", None),
 "elective": (329, "elective", None), "init_severity": (339, "symptom severity", None),
 "init_lifestyle": (339, "lifestyle", None), "init_alarm": (340, "screen for alarm", None),
 "w2_assess": (342, "assess response", None), "w2_antacids": (342, "add antacids", None),
 "w2_alarm": (343, "reassess alarm", None), "w4_assess": (344, "antacids/h2ras", None),
 "w4_esc_h2ra": (344, "escalation to h2ra (", None), "w4_esc_ppi": (344, "escalation to ppi (", None),
 "w8_endpoint": (346, "endpoint", None), "w8_referral": (346, "gi referral", None),
 "tri_severity": (348, "symptom severity", None), "t3_escalate": (350, "dose escalation", None),
 "partial_opt": (355, "): optimize dose", None), "partial_step": (355, "): step-up", None),
 "ppi_lowest_2": (359, "lowest effective", None), "ppi_t3_need": (360, "may require", None),
 "stepdown_ppi": (361, "step-down", None), "stricture": (376, "urgent indication", None),
 "asp_citrate": (391, "sodium citrate", None), "asp_famotidine": (392, "famotidine", None),
 "asp_metoclopramide": (393, "metoclopramide", None), "pp_ppi_h2ra": (427, "ppi →", None),
 "pp_h2ra_prn": (428, "h2ra →", None), "pp_prn_life": (429, "prn antacid →", None),
 "taper": (430, "tapering", None), "taper_gap": (430, "does not state", "unspecified"),
 "bf_antacids": (439, "antacids", None), "bf_famotidine": (440, "famotidine", None),
 "bf_omeprazole": (441, "omeprazole is", None), "bf_pantoprazole": (441, "pantoprazole is", None),
 "pp_refer": (448, "refer for evaluation", None), "pp_urgent_gi": (449, "urgent gi", None),
 "dx_egd": (453, "upper endoscopy", None), "dx_ph24": (454, "24-hour", None), "dx_bravo": (455, "wireless", None),
 "dx_mano": (456, "manometry", None), "dx_barium": (457, "barium", None),
 "every_encounter": (582, "systematic screening", None), "stepped": (585, "stepped-care", None),
 "famotidine_586": (586, "famotidine", None), "withhold": (592, "should not be withheld (", "prohibited"),
 "withhold_gap": (592, "does not state", "unspecified"), "same_steps": (593, "stepped approach", None),
 "mg_sulfate_term": (593, "magnesium sulfate", None), "urgent_eval_95": (95, "should prompt urgent", None),
 "edu_alarm": (599, "report alarm", None), "edu_epigastric": (600, "epigastric", None),
 "edu_postpartum": (601, "postpartum follow-up", None),
 "t_cal": (270, "calcium carbonate", None), "t_mg_ok": (271, "acceptable", None), "t_mg_caution": (271, "caution", None),
 "t_bicarb": (272, "sodium bicarbonate", None), "t_sucr": (273, "sucralfate", None), "t_famo": (274, "famotidine", None),
 "t_cime": (275, "cimetidine", None), "t_rani": (276, "ranitidine", None), "t_niza": (277, "nizatidine", None),
 "t_ome": (278, "omeprazole", None), "t_panto": (279, "pantoprazole", None), "t_eso": (280, "esomeprazole", None),
 "t_lanso": (281, "lansoprazole", None), "famo_increase": (181, "40 mg", None), "famo_now": (185, "ranitidine", None),
 "famo_fewer": (200, "fewer drug", None), "ome_increase": (237, "40 mg", None), "eso_increase": (245, "40 mg", None),
 "calcium_iron": (138, "iron", None), "sucr_apart": (173, "separately", None),
}

# ---- Expected relation inventory after repair (artifact §17.2-17.3), as (type, from, to) over anchors.
ALT = [("mg_oxide", "mg_hydroxide"), ("cimetidine", "famotidine"), ("esomeprazole", "omeprazole"),
       ("pantoprazole", "omeprazole"), ("lansoprazole", "omeprazole"), ("w4_esc_ppi", "w4_esc_h2ra"),
       ("partial_step", "partial_opt"), ("asp_famotidine", "asp_citrate"), ("asp_metoclopramide", "asp_citrate"),
       ("dx_ph24", "dx_egd"), ("dx_bravo", "dx_egd"), ("dx_mano", "dx_egd"), ("dx_barium", "dx_egd")]
CROSS_ENTRY = {("cimetidine", "famotidine"), ("esomeprazole", "omeprazole"), ("pantoprazole", "omeprazole"),
               ("lansoprazole", "omeprazole")}  # separate multi-line entries: no group spans them (§17.2)
REFINES = [("calcium_iron", "calcium"), ("sucr_apart", "sucralfate"), ("famo_increase", "famotidine"),
           ("ome_increase", "omeprazole"), ("eso_increase", "esomeprazole"), ("t_mg_ok", "mg_safe"),
           ("t_mg_caution", "mg_hydroxide"), ("t_sucr", "sucralfate"), ("t_ome", "omeprazole"), ("t_eso", "esomeprazole"),
           ("rel_ci", "endo_avoid_t1"), ("w2_alarm", "init_alarm"), ("w8_referral", "gi_referral"),
           ("tri_severity", "init_severity"), ("ppi_t3_need", "t3_escalate"), ("pp_urgent_gi", "gi_referral"),
           ("every_encounter", "init_alarm"), ("same_steps", "stepped"), ("mg_sulfate_term", "mg_sulfate_3t")]
RESTATES = [("famo_now", "famotidine"), ("famo_fewer", "famotidine"), ("t_cal", "calcium"), ("t_bicarb", "sodium_bicarb"),
            ("t_famo", "famotidine"), ("t_cime", "cimetidine_safe"), ("t_rani", "ranitidine"), ("t_niza", "nizatidine"),
            ("t_panto", "panto_safe"), ("t_lanso", "lanso_safe"), ("ppi_lowest_2", "ppi_lowest"), ("famotidine_586", "famotidine")]
FOLLOWS = [("ppi_reserved", "famotidine"), ("ppi_reserved", "cimetidine"), ("gi_referral", "ppi_reserved"),
           ("w2_assess", "init_lifestyle"), ("w2_antacids", "w2_assess"), ("w4_assess", "w2_antacids"),
           ("w4_assess", "famotidine"), ("w4_assess", "cimetidine"), ("w8_endpoint", "ppi_reserved"),
           ("w8_referral", "w8_endpoint"), ("stepdown_ppi", "ppi_reserved"), ("pp_h2ra_prn", "pp_ppi_h2ra"),
           ("pp_prn_life", "pp_h2ra_prn")]
OTHER = [("depends-on", "endo_avoid_t1", "stricture"), ("depends-on", "rel_ci", "stricture"),
         ("about", "strong_ind_gap", "strong_ind"), ("about", "taper_gap", "taper"), ("about", "withhold_gap", "withhold"),
         ("shares-evidence-with", "pp_urgent_gi", "elective")]
EXPECTED_REL = ({("alternative-to", a, b) for a, b in ALT} | {("refines", a, b) for a, b in REFINES}
                | {("restates", a, b) for a, b in RESTATES} | {("follows", a, b) for a, b in FOLLOWS} | set(OTHER))
# F3: the 4-8 week assessment's producers (antacids added at 342; the two H2RA regimens).
W4_PRODUCERS = {"w2_antacids", "famotidine", "cimetidine"}
# Groups: member counts (§6.1) and the members of every group that holds an alternative or a repaired record.
GROUP_SIZES = {"G01": 4, "G02": 2, "G03": 2, "G04": 3, "G05": 2, "G06": 2, "G07": 13, "G08": 3, "G09": 2, "G10": 5,
               "G11": 4, "G12": 5, "G13": 4, "G14": 3, "G15": 3, "G16": 2, "G17": 2, "G18": 3, "G19": 3, "G20": 4,
               "G21": 5, "G22": 2, "G23": 2, "G24": 6}
GROUP_MEMBERS = {"G02": {"mg_hydroxide", "mg_oxide"}, "G03": {"famotidine", "famo_increase"},
                 "G05": {"omeprazole", "ome_increase"}, "G06": {"esomeprazole", "eso_increase"},
                 "G08": {"sed_fentanyl", "sed_meperidine", "sed_midazolam"}, "G09": {"pos_lateral", "pos_supine"},
                 "G16": {"partial_opt", "partial_step"}, "G18": {"asp_citrate", "asp_famotidine", "asp_metoclopramide"},
                 "G20": {"bf_antacids", "bf_famotidine", "bf_omeprazole", "bf_pantoprazole"},
                 "G21": {"dx_egd", "dx_ph24", "dx_bravo", "dx_mano", "dx_barium"}}
GROUP_SHARED = {"G12": [(344, "4-8 weeks")], "G16": [(355, "Partial response (25-50% improvement)")],
                "G18": [(379, "During Labor and Delivery")], "G21": [(452, "Postpartum")]}
EDUCATION_SECTION_LINE = 595  # 'Patient Education Points:' — the action of its items is to educate
COUNTS = {"records": 165, "distinct": 153, "conditions": 153, "groups": 24, "ambiguities": 20, "structural": 6,
          "omissions": 3}
REL_COUNTS = {"alternative-to": 13, "refines": 19, "restates": 12, "follows": 13, "depends-on": 2, "about": 3,
              "shares-evidence-with": 1}
PATTERNS = {"alternative-recommendations": 20, "completion-of-earlier-actions": 5, "conditional-follow-up": 10,
            "conjunctions-alternatives": 31, "dependent-decisions": 2, "exclusions-contraindications": 12,
            "missing-source-information": 3, "other": 4, "provider-judgment": 6, "repeated-assessment": 6,
            "required-prerequisites": 1, "shared-evidence": 2, "temporal-conditions": 83}
READING_PATTERNS = {"conjunctions-alternatives": 2, "exclusions-contraindications": 1, "multiple-indications": 3,
                    "temporal-conditions": 1}
W4_READINGS = ["4-8 weeks after the initial visit",
               "4-8 weeks after the start of the antacids or H2RAs whose response the row assesses"]
# Five situations at 4-8 weeks (hand-written): the assessment applies in each; therapy history is not a condition.
W4_SITUATIONS = [("antacids only", {"antacid_given": True, "h2ra_given": False}, True),
                 ("H2RA only", {"antacid_given": False, "h2ra_given": True}, True),
                 ("both", {"antacid_given": True, "h2ra_given": True}, True),
                 ("neither", {"antacid_given": False, "h2ra_given": False}, True),
                 ("H2RA only discussed, not given", {"antacid_given": False, "h2ra_given": False}, True)]
W4_CONCEPTS = {"4-8 weeks": "at_4_8_weeks", "antacids": "antacid_given", "H2RAs": "h2ra_given"}
SEMANTIC_REVIEWED = ["R001", "R002", "R003", "R004", "R005", "R006", "R031", "R042", "R067", "R068", "R070", "R085",
                     "R086", "R093", "R156"]


def locate(recs, problems):
    ids = {}
    for name, (line, words, modality) in A.items():
        hits = [r["id"] for r in recs if r["source"]["lines"][0] == line and words in r["statement"].lower()
                and (modality is None or r["modality"] == modality)]
        if len(hits) != 1:
            problems.append(("ANCHOR", f"{name}: {len(hits)} records at line {line} with {words!r}"))
        else:
            ids[name] = hits[0]
    return ids


def verify(d, claims=None):
    """Return a list of (category, message). Empty means the repaired meaning holds."""
    P = []
    recs = d["requirements"]
    by = {r["id"]: r for r in recs}
    ids = locate(recs, P)
    name = {v: k for k, v in ids.items()}
    # relations: exact inventory
    seen = set()
    for r in recs:
        for x in r.get("relations", []):
            seen.add((x["type"], name.get(r["id"], r["id"]), name.get(x["target"], x["target"])))
    for t, a, b in sorted(EXPECTED_REL - seen):
        P.append(({"alternative-to": "ALT", "follows": "DEP", "depends-on": "DEP"}.get(t, "IDENTITY"),
                  f"missing {t}: {a} -> {b}"))
    for t, a, b in sorted(seen - EXPECTED_REL):
        P.append(({"alternative-to": "ALT", "follows": "DEP", "depends-on": "DEP"}.get(t, "IDENTITY"),
                  f"unexpected {t}: {a} -> {b}"))
    # alternatives: one group for split sets; first alternative is the target and the earliest named
    for (t, a, b) in seen:
        if t != "alternative-to" or a not in ids or b not in ids:
            continue
        ra, rb = by[ids[a]], by[ids[b]]
        if (a, b) not in CROSS_ENTRY and (ra.get("group") is None or ra.get("group") != rb.get("group")):
            P.append(("ALT", f"{a} -> {b}: split alternatives without one group"))
        if any(x["type"] == "alternative-to" for x in rb.get("relations", [])):
            P.append(("ALT", f"{a} -> {b}: target is not a first alternative"))
        if tuple(rb["source"]["lines"]) > tuple(ra["source"]["lines"]):
            P.append(("ALT", f"{a} -> {b}: target is named after the alternative"))
    # action identity: education items never refine or restate a clinical action (and vice versa)
    edu = {r["id"] for r in recs if r["section"]["line"] == EDUCATION_SECTION_LINE}
    for r in recs:
        for x in r.get("relations", []):
            if x["type"] in ("refines", "restates") and ((r["id"] in edu) != (x["target"] in edu)):
                P.append(("IDENTITY", f"{r['id']} {x['type']} {x['target']}: education versus clinical action"))
    # groups
    gs = {}
    for r in recs:
        if r.get("group"):
            gs.setdefault(r["group"].split("-")[1], set()).add(r["id"])
    if {g: len(m) for g, m in gs.items()} != GROUP_SIZES:
        P.append(("GROUP", f"group sizes {dict(sorted((g, len(m)) for g, m in gs.items()))}"))
    for g, members in GROUP_MEMBERS.items():
        if {name.get(i, i) for i in gs.get(g, set())} != members:
            P.append(("GROUP", f"{g} members {sorted(name.get(i, i) for i in gs.get(g, set()))}"))
    for g, shared in GROUP_SHARED.items():
        for i in sorted(gs.get(g, set())):
            have = {(c["source"]["lines"][0], c["source"]["excerpt"]) for c in by[i]["conditions"]}
            for s in shared:
                if s not in have:
                    P.append(("GROUP", f"{i} ({g}) lacks shared condition {s}"))
    # F3: the 4-8 week assessment
    w4 = by.get(ids.get("w4_assess"))
    if w4:
        prods = {name.get(x["target"], x["target"]) for x in w4["relations"] if x["type"] == "follows"}
        if prods != W4_PRODUCERS:
            P.append(("DEP", f"4-8 week assessment follows {sorted(prods)}"))
        other = [x for x in w4["relations"] if x["type"] != "follows"]
        if other:
            P.append(("DEP", f"4-8 week assessment has non-follows relations {other}"))
        if [c["text"] for c in w4["conditions"]] != ["4-8 weeks"] or w4.get("logic") not in (None, "c1"):
            P.append(("DEP", f"4-8 week assessment conditions {[c['text'] for c in w4['conditions']]}"))
        amb = [a for a in w4.get("ambiguities", []) if a["kind"] == "temporal-anchor"]
        if len(amb) != 1 or [x["text"] for x in amb[0]["readings"]] != W4_READINGS or amb[0].get("conditions") != ["c1"]:
            P.append(("AMBIG", "4-8 week assessment: temporal-anchor ambiguity missing or changed"))
        try:
            readings, _ = oracle.record_meaning(w4, W4_CONCEPTS)
            for label, env, want in W4_SITUATIONS:
                env = dict(env, at_4_8_weeks=True)
                for t in readings:
                    got = True if t == oracle.UNCONDITIONAL else oracle.evaluate(t, env)
                    if got != want:
                        P.append(("DEP", f"4-8 week assessment, {label}: applies={got}, expected {want}"))
        except oracle.OracleError as e:
            P.append(("DEP", f"4-8 week assessment: {e}"))
    # counts
    rel_counts = {}
    for r in recs:
        for x in r.get("relations", []):
            rel_counts[x["type"]] = rel_counts.get(x["type"], 0) + 1
    restating = {r["id"] for r in recs if any(x["type"] == "restates" for x in r.get("relations", []))}
    got = {"records": len(recs), "distinct": len(recs) - len(restating),
           "conditions": sum(len(r["conditions"]) for r in recs), "groups": len(d["groups"]),
           "ambiguities": sum(len(r.get("ambiguities", [])) for r in recs),
           "structural": sum(1 for r in recs for a in r.get("ambiguities", [])
                             if any({"logic", "absent", "unconditional"} & set(x) for x in a.get("readings", []))),
           "omissions": sum(1 for r in recs if r["provenance"] == "unstated-clinical")}
    pats, rpats = {}, {}
    for r in recs:
        for p in r["patterns"]:
            pats[p] = pats.get(p, 0) + 1
        for p in r.get("readingDependentPatterns", []):
            rpats[p] = rpats.get(p, 0) + 1
    want = dict(COUNTS, **(claims or {}))
    for k in COUNTS:
        if got[k] != want[k]:
            P.append(("COUNT", f"{k}: {got[k]}, expected {want[k]}"))
    if rel_counts != REL_COUNTS:
        P.append(("COUNT", f"relations {dict(sorted(rel_counts.items()))}"))
    want_p = dict(PATTERNS, **{k: v for k, v in (claims or {}).items() if k in PATTERNS})
    if pats != want_p:
        P.append(("COUNT", f"patterns {dict(sorted(pats.items()))}"))
    if rpats != READING_PATTERNS:
        P.append(("COUNT", f"reading-dependent patterns {dict(sorted(rpats.items()))}"))
    if pats.get("conditional-follow-up") == rel_counts.get("follows"):
        P.append(("COUNT", "conditional-follow-up records equal follows edges (edges counted as records)"))
    return P


def group_rule_targets(d):
    """r3 matching-group control targets: a group member with an absent/unconditional reading and a sibling
    carrying the same (kind, description)."""
    out = []
    for r in d["requirements"]:
        for a in r.get("ambiguities", []):
            if r.get("group") and any(x.get("absent") or x.get("unconditional") for x in a.get("readings", [])):
                sib = [q["id"] for q in d["requirements"] if q.get("group") == r["group"] and q["id"] != r["id"]
                       and any((b["kind"], b["description"]) == (a["kind"], a["description"])
                               for b in q.get("ambiguities", []))]
                out.append((r["id"], r["group"], sib))
    return out


def checker(d):
    with tempfile.TemporaryDirectory() as t:
        p = os.path.join(t, NAME)
        with open(p, "w", encoding="utf-8") as f:
            f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
        out = subprocess.run([sys.executable, "-I", CHECKER, p], capture_output=True, text=True).stdout
    codes = sorted({w for line in out.splitlines() for w in line.split() if w.startswith("E-") and w[2:].isupper()})
    return ("pass" if "RESULT: pass" in out else "fail"), codes


# ---- mutations (all on deep copies)
def rec(d, rid):
    return next(r for r in d["requirements"] if r["id"] == "GERD-" + rid)


def setrel(d, rid, rels):
    rec(d, rid)["relations"] = [{"type": t, "target": "GERD-" + x} for t, x in rels]


def addpat(d, rid, p):
    r = rec(d, rid)
    if p not in r["patterns"]:
        r["patterns"] = sorted(r["patterns"] + [p], key=lambda q: oracle_order.index(q))


def droppat(d, rid, p):
    rec(d, rid)["patterns"] = [q for q in rec(d, rid)["patterns"] if q != p]


oracle_order = ["multiple-indications", "conjunctions-alternatives", "required-prerequisites",
                "exclusions-contraindications", "mixed-evidence-scope", "shared-evidence", "dependent-decisions",
                "temporal-conditions", "provider-judgment", "conditional-follow-up", "repeated-assessment",
                "completion-of-earlier-actions", "alternative-recommendations", "conflicting-recommendations",
                "missing-source-information", "other"]
AR, CF = "alternative-recommendations", "conditional-follow-up"


def restore_original(d):  # the 0aac47b relations this repair changed (the review's findings plus same-class ones)
    setrel(d, "R020", [("alternative-to", "R018")]); setrel(d, "R021", [("alternative-to", "R018")])
    setrel(d, "R030", [("alternative-to", "R018")]); setrel(d, "R076", [("alternative-to", "R075")])
    setrel(d, "R077", [("alternative-to", "R075")]); setrel(d, "R141", [("alternative-to", "R140")])
    for x in ("R018", "R030", "R075", "R076", "R077", "R140", "R141"):
        addpat(d, x, AR)


def f6(d):  # drop the shared labor-and-delivery condition from R126
    r = rec(d, "R126"); r["conditions"] = [c for c in r["conditions"] if c["source"]["lines"][0] != 379]
    r.pop("logic", None); r["patterns"] = [p for p in r["patterns"] if p != "temporal-conditions"]


def f12(d):  # one extra record: a copy of the last education item, same citation and group, in source order
    x = copy.deepcopy(rec(d, "R165")); x["id"] = "GERD-R166"; d["requirements"].append(x)


def f17(d):
    setrel(d, "R096", [("follows", "R093"), ("follows", "R037"), ("depends-on", "R033")]); addpat(d, "R096", "dependent-decisions")


def f18(d):  # both therapies required
    r = rec(d, "R096")
    for cid, w in (("c2", "antacids"), ("c3", "H2RAs")):
        r["conditions"].append({"id": cid, "text": w, "role": "earlier-action", "scope": "unspecified", "temporal": False,
                                "provenance": "interpretation", "source": {"lines": [344, 344], "excerpt": w}})
    r["logic"] = "c1 and c2 and c3"
    for p in ("conjunctions-alternatives", "completion-of-earlier-actions"):
        addpat(d, "R096", p)


def f19(d):
    rec(d, "R096").pop("ambiguities")


def f20(d):  # the report counts follows edges (13) as conditional-follow-up records; the data is unchanged
    return {"conditional-follow-up": 13}


FAULTS = [
 (1, "F1", "restore the original alternatives (R020/R021/R030->R018, R076/R077->R075, R141->R140)", "ALT", restore_original),
 (2, "F1", "R098 alternative-to R112 (outside G12)", "ALT",
  lambda d: (setrel(d, "R098", [("alternative-to", "R112")]), droppat(d, "R097", AR))),
 (3, "F1", "remove R113 alternative-to R112", "ALT",
  lambda d: (setrel(d, "R113", []), droppat(d, "R112", AR), droppat(d, "R113", AR))),
 (4, "F1", "R149 alternative-to R148 (not the first alternative)", "ALT", lambda d: setrel(d, "R149", [("alternative-to", "R148")])),
 (5, "F1", "R029 (combination products) alternative-to R018 (shared class/step only)", "ALT",
  lambda d: (setrel(d, "R029", [("alternative-to", "R018")]), addpat(d, "R029", AR), addpat(d, "R018", AR))),
 (6, "F1", "drop the shared labor-and-delivery condition from R126 (G18)", "GROUP", f6),
 (7, "F2", "restore R164 refines R003", "IDENTITY", lambda d: setrel(d, "R164", [("refines", "R003")])),
 (8, "F2", "restore R165 refines R143", "IDENTITY", lambda d: setrel(d, "R165", [("refines", "R143")])),
 (9, "F2", "R163 (report alarm symptoms) refines R089 (screen for alarm symptoms)", "IDENTITY",
  lambda d: setrel(d, "R163", [("refines", "R089")])),
 (10, "F2", "R151 refines R089 typed restates", "IDENTITY", lambda d: setrel(d, "R151", [("restates", "R089")])),
 (11, "F2", "remove R019 refines R018", "IDENTITY", lambda d: setrel(d, "R019", [])),
 (12, "F2", "add a duplicate of R165 (166 records, 154 distinct)", "COUNT", f12),
 (13, "F3", "restore R096 follows R093 only", "DEP", lambda d: setrel(d, "R096", [("follows", "R093")])),
 (14, "F3", "remove the antacid producer R093 from R096", "DEP",
  lambda d: setrel(d, "R096", [("follows", "R033"), ("follows", "R037")])),
 (15, "F3", "remove the H2RA producer R037 from R096", "DEP",
  lambda d: setrel(d, "R096", [("follows", "R093"), ("follows", "R033")])),
 (16, "F3", "add R096 follows R126 (famotidine for aspiration prophylaxis)", "DEP",
  lambda d: setrel(d, "R096", [("follows", "R093"), ("follows", "R033"), ("follows", "R037"), ("follows", "R126")])),
 (17, "F3", "R096 depends-on R033 instead of follows", "DEP", f17),
 (18, "F3", "R096 requires antacids and H2RAs given (c1 and c2 and c3)", "DEP", f18),
 (19, "F3", "remove R096's temporal-anchor ambiguity", "AMBIG", f19),
 (20, "F3", "claim conditional-follow-up = 13 records (the follows edge count)", "COUNT", f20),
]
CONTROLS = [  # negative controls: each original defect alone must be reported
 ("F1 R020/R021->R018", lambda d: (setrel(d, "R020", [("alternative-to", "R018")]), setrel(d, "R021", [("alternative-to", "R018")]),
                                    addpat(d, "R018", AR)), "ALT"),
 ("F2 R164->R003", lambda d: setrel(d, "R164", [("refines", "R003")]), "IDENTITY"),
 ("F2 R165->R143", lambda d: setrel(d, "R165", [("refines", "R143")]), "IDENTITY"),
 ("same-class R081->R080", lambda d: setrel(d, "R081", [("refines", "R080")]), "IDENTITY"),
 ("F3 R096->R093 only", lambda d: setrel(d, "R096", [("follows", "R093")]), "DEP"),
]


def main():
    d = json.load(open(RECORDS, encoding="utf-8"))
    bad = 0
    st, codes = checker(d)
    probs = verify(d)
    print(f"positive control (records under test): checker {st} {codes}; semantic problems {len(probs)}")
    for p in probs:
        print("   ", p)
    bad += st != "pass" or bool(probs)
    for label, mut, cat in CONTROLS:
        m = copy.deepcopy(d); mut(m); cats = {c for c, _ in verify(m)}
        ok = cat in cats
        print(f"negative control {label}: semantic {sorted(cats)} -> {'caught' if ok else 'MISSED'}")
        bad += not ok
    print("group-rule targets (r3 matching readings):", group_rule_targets(d) or "none")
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
    if "--baseline" in sys.argv:
        bad += baseline(d, json.load(open(sys.argv[sys.argv.index("--baseline") + 1], encoding="utf-8")))
    print("RESULT:", "pass" if not bad else f"FAIL ({bad})")
    sys.exit(1 if bad else 0)


def baseline(d, b):
    """Structured comparison with the submitted records (git show 0aac47b:<records path>)."""
    bad = 0
    old = {r["id"]: r for r in b["requirements"]}; new = {r["id"]: r for r in d["requirements"]}
    print("added", sorted(set(new) - set(old)), "removed", sorted(set(old) - set(new)))
    for i in sorted(set(old) & set(new)):
        diff = [k for k in sorted(set(old[i]) | set(new[i])) if old[i].get(k) != new[i].get(k)]
        if diff:
            print(f"changed {i}: {diff}")
    for k in ("coverage", "groups", "source", "schema", "protocol", "idPrefix"):
        if b[k] != d[k]:
            print(f"document field {k} changed"); bad += 1
    for f in ("statement", "source", "section", "modality", "modalityCue", "modalitySource", "provenance",
              "conditions", "logic", "ambiguities", "group", "readingDependentPatterns", "actionTiming", "other"):
        ch = [i for i in sorted(set(old) & set(new)) if old[i].get(f) != new[i].get(f)]
        print(f"field {f}: {len(ch)} changed {ch}")
        bad += bool(ch)
    rel = lambda rs: {(r["id"], x["type"], x["target"]) for r in rs.values() for x in r.get("relations", [])}
    for t in sorted({x[1] for x in rel(old) | rel(new)}):
        print(f"relations {t}: removed {sorted((a, c) for a, k, c in rel(old) - rel(new) if k == t)}"
              f" added {sorted((a, c) for a, k, c in rel(new) - rel(old) if k == t)}")
    pch = [(i, sorted(set(old[i]["patterns"]) - set(new[i]["patterns"])), sorted(set(new[i]["patterns"]) - set(old[i]["patterns"])))
           for i in sorted(old) if old[i]["patterns"] != new[i]["patterns"]]
    print("pattern changes (record, removed, added):", pch)
    n = 0
    for i in SEMANTIC_REVIEWED:
        i = "GERD-" + i
        concept = {c["text"]: c["text"] for c in old[i]["conditions"]}
        ro, _ = oracle.record_meaning(old[i], concept); rn, _ = oracle.record_meaning(new[i], concept)
        if len(ro) != len(rn):
            print(f"{i}: reading count changed"); bad += 1; continue
        for a, c in zip(ro, rn):
            diff = oracle.same_reading(a, c)
            if diff:
                print(f"{i}: {diff}"); bad += 1
            if a not in (oracle.ABSENT, oracle.UNCONDITIONAL):
                n += 2 ** len(oracle.variables(a) | oracle.variables(c))
    print(f"oracle: {len(SEMANTIC_REVIEWED)} reviewed records, readings equal in order; {n} assignments compared")
    return bad


main()
```

### 17.8 Verification (repair 1)

**Clean-checkout reproduction.** The §17.7 commands were run verbatim, from the root of a fresh `git clone` of `feat/ppl-composition-workstream` at the predictions commit `0c4e042`, with the two repaired files copied in. Those files are byte-identical to the ones committed in the repair commit; the post-commit rerun from a fresh clone of `origin` is reported in the commit description and the handoff. Output, verbatim:

```text
positive control (records under test): checker pass []; semantic problems 0
negative control F1 R020/R021->R018: semantic ['ALT', 'COUNT'] -> caught
negative control F2 R164->R003: semantic ['COUNT', 'IDENTITY'] -> caught
negative control F2 R165->R143: semantic ['COUNT', 'IDENTITY'] -> caught
negative control same-class R081->R080: semantic ['COUNT', 'IDENTITY'] -> caught
negative control F3 R096->R093 only: semantic ['COUNT', 'DEP'] -> caught
group-rule targets (r3 matching readings): [('GERD-R156', 'GERD-G22', [])]
fault | intended | checker | semantic categories | detected
 1 F1 restore the original alternatives (R020/R021/R030->R018, R076/R077->R075, R141->R140) | ALT | pass [] | ['ALT', 'COUNT'] | yes
 2 F1 R098 alternative-to R112 (outside G12) | ALT | pass [] | ['ALT', 'COUNT'] | yes
 3 F1 remove R113 alternative-to R112 | ALT | pass [] | ['ALT', 'COUNT'] | yes
 4 F1 R149 alternative-to R148 (not the first alternative) | ALT | pass [] | ['ALT'] | yes
 5 F1 R029 (combination products) alternative-to R018 (shared class/step only) | ALT | pass [] | ['ALT', 'COUNT'] | yes
 6 F1 drop the shared labor-and-delivery condition from R126 (G18) | GROUP | fail ['E-GROUP'] | ['COUNT', 'GROUP'] | yes
 7 F2 restore R164 refines R003 | IDENTITY | pass [] | ['COUNT', 'IDENTITY'] | yes
 8 F2 restore R165 refines R143 | IDENTITY | pass [] | ['COUNT', 'IDENTITY'] | yes
 9 F2 R163 (report alarm symptoms) refines R089 (screen for alarm symptoms) | IDENTITY | pass [] | ['COUNT', 'IDENTITY'] | yes
10 F2 R151 refines R089 typed restates | IDENTITY | pass [] | ['COUNT', 'IDENTITY'] | yes
11 F2 remove R019 refines R018 | IDENTITY | pass [] | ['COUNT', 'IDENTITY'] | yes
12 F2 add a duplicate of R165 (166 records, 154 distinct) | COUNT | pass [] | ['ANCHOR', 'COUNT', 'GROUP'] | yes
13 F3 restore R096 follows R093 only | DEP | pass [] | ['COUNT', 'DEP'] | yes
14 F3 remove the antacid producer R093 from R096 | DEP | pass [] | ['COUNT', 'DEP'] | yes
15 F3 remove the H2RA producer R037 from R096 | DEP | pass [] | ['COUNT', 'DEP'] | yes
16 F3 add R096 follows R126 (famotidine for aspiration prophylaxis) | DEP | pass [] | ['COUNT', 'DEP'] | yes
17 F3 R096 depends-on R033 instead of follows | DEP | pass [] | ['COUNT', 'DEP'] | yes
18 F3 R096 requires antacids and H2RAs given (c1 and c2 and c3) | DEP | pass [] | ['COUNT', 'DEP'] | yes
19 F3 remove R096's temporal-anchor ambiguity | AMBIG | pass [] | ['AMBIG', 'COUNT'] | yes
20 F3 claim conditional-follow-up = 13 records (the follows edge count) | COUNT | pass [] | ['COUNT'] | yes
positive control after faults: checker pass []; semantic problems 0
RESULT: pass
exit 0
positive control (records under test): checker pass []; semantic problems 0
negative control F1 R020/R021->R018: semantic ['ALT', 'COUNT'] -> caught
negative control F2 R164->R003: semantic ['COUNT', 'IDENTITY'] -> caught
negative control F2 R165->R143: semantic ['COUNT', 'IDENTITY'] -> caught
negative control same-class R081->R080: semantic ['COUNT', 'IDENTITY'] -> caught
negative control F3 R096->R093 only: semantic ['COUNT', 'DEP'] -> caught
group-rule targets (r3 matching readings): [('GERD-R156', 'GERD-G22', [])]
added [] removed []
changed GERD-R018: ['patterns']
changed GERD-R020: ['notes', 'relations']
changed GERD-R021: ['notes', 'relations']
changed GERD-R030: ['notes', 'patterns', 'relations']
changed GERD-R037: ['relations']
changed GERD-R048: ['relations']
changed GERD-R050: ['relations']
changed GERD-R052: ['relations']
changed GERD-R075: ['notes', 'patterns']
changed GERD-R076: ['notes', 'patterns', 'relations']
changed GERD-R077: ['notes', 'patterns', 'relations']
changed GERD-R081: ['notes', 'relations']
changed GERD-R096: ['notes', 'relations']
changed GERD-R140: ['notes', 'patterns']
changed GERD-R141: ['notes', 'patterns', 'relations']
changed GERD-R164: ['notes', 'relations']
changed GERD-R165: ['notes', 'relations']
field statement: 0 changed []
field source: 0 changed []
field section: 0 changed []
field modality: 0 changed []
field modalityCue: 0 changed []
field modalitySource: 0 changed []
field provenance: 0 changed []
field conditions: 0 changed []
field logic: 0 changed []
field ambiguities: 0 changed []
field group: 0 changed []
field readingDependentPatterns: 0 changed []
field actionTiming: 0 changed []
field other: 0 changed []
relations about: removed [] added []
relations alternative-to: removed [('GERD-R020', 'GERD-R018'), ('GERD-R021', 'GERD-R018'), ('GERD-R030', 'GERD-R018'), ('GERD-R076', 'GERD-R075'), ('GERD-R077', 'GERD-R075'), ('GERD-R141', 'GERD-R140')] added [('GERD-R021', 'GERD-R020')]
relations depends-on: removed [] added []
relations follows: removed [] added [('GERD-R096', 'GERD-R033'), ('GERD-R096', 'GERD-R037')]
relations refines: removed [('GERD-R081', 'GERD-R080'), ('GERD-R164', 'GERD-R003'), ('GERD-R165', 'GERD-R143')] added []
relations restates: removed [] added []
relations shares-evidence-with: removed [] added []
pattern changes (record, removed, added): [('GERD-R018', ['alternative-recommendations'], []), ('GERD-R030', ['alternative-recommendations'], []), ('GERD-R075', ['alternative-recommendations'], []), ('GERD-R076', ['alternative-recommendations'], []), ('GERD-R077', ['alternative-recommendations'], []), ('GERD-R140', ['alternative-recommendations'], []), ('GERD-R141', ['alternative-recommendations'], [])]
oracle: 15 reviewed records, readings equal in order; 11478 assignments compared
RESULT: pass
exit 0
positive control (records under test): checker pass []; semantic problems 20
    ('ALT', 'missing alternative-to: mg_oxide -> mg_hydroxide')
    ('DEP', 'missing follows: w4_assess -> cimetidine')
    ('DEP', 'missing follows: w4_assess -> famotidine')
    ('ALT', 'unexpected alternative-to: bf_pantoprazole -> bf_omeprazole')
    ('ALT', 'unexpected alternative-to: mg_hydroxide -> calcium')
    ('ALT', 'unexpected alternative-to: mg_oxide -> calcium')
    ('ALT', 'unexpected alternative-to: sed_meperidine -> sed_fentanyl')
    ('ALT', 'unexpected alternative-to: sed_midazolam -> sed_fentanyl')
    ('ALT', 'unexpected alternative-to: sucralfate -> calcium')
    ('IDENTITY', 'unexpected refines: edu_epigastric -> urgent_eval_95')
    ('IDENTITY', 'unexpected refines: edu_postpartum -> pp_refer')
    ('IDENTITY', 'unexpected refines: pos_supine -> pos_lateral')
    ('ALT', 'sucralfate -> calcium: split alternatives without one group')
    ('ALT', 'mg_hydroxide -> calcium: split alternatives without one group')
    ('ALT', 'mg_oxide -> calcium: split alternatives without one group')
    ('IDENTITY', 'GERD-R164 refines GERD-R003: education versus clinical action')
    ('IDENTITY', 'GERD-R165 refines GERD-R143: education versus clinical action')
    ('DEP', "4-8 week assessment follows ['w2_antacids']")
    ('COUNT', "relations {'about': 3, 'alternative-to': 18, 'depends-on': 2, 'follows': 11, 'refines': 22, 'restates': 12, 'shares-evidence-with': 1}")
    ('COUNT', "patterns {'alternative-recommendations': 27, 'completion-of-earlier-actions': 5, 'conditional-follow-up': 10, 'conjunctions-alternatives': 31, 'dependent-decisions': 2, 'exclusions-contraindications': 12, 'missing-source-information': 3, 'other': 4, 'provider-judgment': 6, 'repeated-assessment': 6, 'required-prerequisites': 1, 'shared-evidence': 2, 'temporal-conditions': 83}")
negative control F1 R020/R021->R018: semantic ['ALT', 'COUNT', 'DEP', 'IDENTITY'] -> caught
negative control F2 R164->R003: semantic ['ALT', 'COUNT', 'DEP', 'IDENTITY'] -> caught
negative control F2 R165->R143: semantic ['ALT', 'COUNT', 'DEP', 'IDENTITY'] -> caught
negative control same-class R081->R080: semantic ['ALT', 'COUNT', 'DEP', 'IDENTITY'] -> caught
negative control F3 R096->R093 only: semantic ['ALT', 'COUNT', 'DEP', 'IDENTITY'] -> caught
group-rule targets (r3 matching readings): [('GERD-R156', 'GERD-G22', [])]
RESULT: FAIL (1)
exit 1 (expected 1: the submitted records fail)
```

The three runs:
1. **Repaired records.** Pass, with 0 semantic problems before and after the 20 faults. All five negative controls are caught: each original defect on its own (F1, F2 twice, the same-class R081 edge, F3).
2. **Regression against `0aac47b`.** It reports exactly the 17 changed records predicted in §17.3. Each changed only `relations`, `patterns` or `notes`. In every record, no statement, citation, section, modality, cue, provenance, condition, logic, ambiguity, group, reading-dependent pattern or action timing changed, and coverage and the group declarations are unchanged. On the 15 previously reviewed records (R001–R006, R031, R042, R067, R068, R070, R085, R086, R093, R156), the oracle finds every reading equal to the submission's, in the same order, over 11,478 assignments. This compares baseline to repair. It is not a rerun of the review's 102,294 source-to-record comparisons, which it does not claim to repeat; it shows that those expressions are unchanged.
3. **Submitted records (`0aac47b` tree).** The locked checker passes, as the review found. The repair verification fails with 20 problems naming F1, F2 and F3, and the block exits 1. So the verification command fails when the defects are present.

**Deliberate faults (direct and substituted).** All 20 run directly on the repaired GERD records. None needed a substitute target.

| # | Area | Target | Mutation | Intended error | Expected checker | Actual checker | Expected semantic | Actual semantic | Detected |
|---|---|---|---|---|---|---|---|---|---|
| 1 | F1 | R020, R021, R030, R076, R077, R141 | restore the original edges (patterns kept consistent) | unsupported alternatives | pass | pass | ALT | ALT, COUNT | yes |
| 2 | F1 | R098 | target R112 (G16) instead of R097 (G12) | alternative outside its group | pass | pass | ALT | ALT, COUNT | yes |
| 3 | F1 | R113 | remove the edge to R112 (and both patterns) | lost legitimate alternative | pass | pass | ALT | ALT, COUNT | yes |
| 4 | F1 | R149 | target R148 instead of R146 | wrong first alternative | pass | pass | ALT | ALT | yes |
| 5 | F1 | R029 | alternative-to R018 (shared class/step) | false alternative | pass | pass | ALT | ALT, COUNT | yes |
| 6 | F1 | R126 | drop the shared labor-and-delivery condition | group loses applicability | fail | fail E-GROUP | GROUP | GROUP, COUNT | yes |
| 7 | F2 | R164 | refines R003 | education as evaluation | pass | pass | IDENTITY | IDENTITY, COUNT | yes |
| 8 | F2 | R165 | refines R143 | education as referral | pass | pass | IDENTITY | IDENTITY, COUNT | yes |
| 9 | F2 | R163 | refines R089 (same topic: alarm symptoms) | education as screening | pass | pass | IDENTITY | IDENTITY, COUNT | yes |
| 10 | F2 | R151 | refines R089 typed restates | refinement as restatement | pass | pass | IDENTITY | IDENTITY, COUNT | yes |
| 11 | F2 | R019 | remove refines R018 | lost refinement | pass | pass | IDENTITY | IDENTITY, COUNT | yes |
| 12 | F2 | R166 (new) | copy of R165 in G24, in source order | wrong record/distinct count (166/154) | pass | pass | COUNT | COUNT, ANCHOR, GROUP | yes |
| 13 | F3 | R096 | follows R093 only | original antacid-only link | pass | pass | DEP | DEP, COUNT | yes |
| 14 | F3 | R096 | drop R093 | lost antacid producer | pass | pass | DEP | DEP, COUNT | yes |
| 15 | F3 | R096 | drop R037 | lost H2RA producer | pass | pass | DEP | DEP, COUNT | yes |
| 16 | F3 | R096 | also follows R126 (labor famotidine) | unrelated producer | pass | pass | DEP | DEP, COUNT | yes |
| 17 | F3 | R096 | depends-on R033 instead of follows | wrong relation type | pass | pass | DEP | DEP, COUNT | yes |
| 18 | F3 | R096 | add earlier-action c2 "antacids", c3 "H2RAs"; logic c1 and c2 and c3 | both therapies required | pass | pass | DEP | DEP (conditions; oracle: four of five situations flip to not applicable) | yes |
| 19 | F3 | R096 | remove the temporal-anchor ambiguity | anchor silently resolved | pass | pass | AMBIG | AMBIG, COUNT | yes |
| 20 | F3 | the claimed counts (data unchanged) | claim 13 `conditional-follow-up` records (the edge count) | edges counted as records | pass (data unchanged) | pass | COUNT | COUNT | yes |

Detection means the intended category is reported. The extra `COUNT` entries are consequences of the same mutation (for example a changed relation total), not unrelated structural errors. The checker catches only fault 6, as expected: the other 19 are structurally lawful changes of meaning.

**Required checks** (worktree, before the repair commit):

| Command | Result |
|---|---|
| `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; RESULT: pass (0 problems) |
| `python3 -I $K/artifacts/K1/check-records.py --self-test` | self-test: 180/180 controls behaved as intended |
| `check-records.py` on the GERD, GBS, hyperthyroidism, gestational diabetes and UTI records (separately) | RESULT: pass (0 problems), each |
| `python3 -I $K/K1b/check-batches.py --controls …/GERD-Pregnancy-Care-Pathway.json` | positive control and all seven negative controls PASS; "controls: all applicable controls behaved as intended" |
| `python3 $K/K1b/check-batches.py` / `--self-test` / `--lifecycle` | 0 error(s) / all controls passed / all states passed |
| `python3 $K/check-pack.py` / `--self-test` | 0 error(s) / all controls passed |
| `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problem(s) |
| `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean; PASS: no whitespace errors |
| `git diff --quiet 734b5cb -- ` the four other record files, PROTOCOL, schema, checker, K1a, corpus, parent tracker, reviews | no differences |

### 17.9 Deviations, superseded statements, limitations

**Prediction deviations.** None in the records. Two deviations occurred in the verification code before its first passing run:
- Two anchors at line 355 were ambiguous, because each statement quotes the whole source phrase. They were narrowed to the record's own action.
- Faults 12 and 20 first broke source/ID order (`E-ID`). Fault 12 was rebuilt in source order. Fault 20 became what the defect is: a claimed count that uses the edge count. The data is unchanged.

The negative-ancestor run first archived only the composition folder, so the checker lacked the corpus. The command now archives `pathway-language`.

**Superseded by repair 1** (the original text is kept):
- §3: the 27 `alternative-recommendations` and the relation totals.
- §5: the R081, R164 and R165 rows.
- §6.2: the alternative-to table, R096's follows rows and conflict 5.
- §8.1 item 9 and §8.3: wherever they list the removed edges.
- §11: the original-submission checks.
- §14: the commands, which were never reproducible (O2).
- §15: the fault 19 claim (O1).

**Limitations and questions for review.**
1. **Alternative criterion.** The rule in §17.2 (a disjunction, option wording, a direct comparison, or a shared regimen) is an executor rule applied to §7.13. The protocol does not spell it out.
  - The judgements closest to the line are the sedation list (311, no edge) and the magnesium pair (143–144, edge on the strength of a shared dosing line).
  - A reviewer reading 311 or 441 as menus, or calcium/magnesium as "A preferred, B acceptable" through the table at 270–271, would add those edges back. Each needs one relation and one pattern change.
2. **Cross-entry alternatives without a group.** R037 → R033 and R048, R050 and R052 → R046 are kept, joining separate entries without a common group.
  - This follows §5.1's wording (one group for alternatives *split* from one construct) and the accepted UTI (R039, R040, R061 ungrouped; R035, R059, R098 across groups) and GBS (R017) records.
  - If the review holds that every `alternative-to` needs one group, the case is a method limitation and goes to the blocker route. The minimal example is §17.1: R037 into G03 gives `E-GROUP`, and no compliant group spans 179–200.
  - That would also affect UTI and the GBS pilot. Neither was reopened here.
3. **R096 producers.** The antacid side keeps the schedule's own antacid action, R093. The H2RA side uses the regimen records R033 and R037, as R042 does. Linking the antacid regimens too (R018, R020, R021) would be an addition the text does not require.
4. **Group-rule coverage.** The r3 matching-group rule has no target in GERD and stays untested on these records (O1).
5. **The verifier is the executor's own.** The expected inventory in §17.3 is hand-written from the source. It is not an independent extraction.

No owner decision or D-K1b-n decision is needed. No blocker is submitted.

### 17.10 Handoff

Independent re-review of repair 1 under K1b/REVIEW.md:
- the F1 criterion and the four cross-entry alternatives (§17.2, §17.4; limitation 2);
- the removal of the sedation and breastfeeding PPI edges, and of R081 → R080 (same-class findings);
- the R096 graph (§17.4);
- the §17.7 block, which reruns from a clean checkout.

K1b.5 stays queued.
