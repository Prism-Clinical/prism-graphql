# K1b.2 — Gestational diabetes (`gestational-diabetes-care-plan.txt`)

Status requested: in-review (completed).
Batch: K1b.2. Source: `gestational-diabetes-care-plan.txt` SHA-256 `def603cdb765ccbc777b559e03b4e8d33b2582e23041e45c2613e209e45693bd` (equals the inventory and the manifest; 420 lines). Prefix: `GDM`. Records: `artifacts/K1/records/gestational-diabetes-care-plan.json`.
Base commit: `165952d4648eded9a656aa20d22462e4fd4e1cb7`. Claim commit: `0977ae9d0e633301a700832686af38d3b8ada52f`. Date: 2026-12-16. Method: PROTOCOL.md r2, `k1-records/2`, method-lock hashes verified (`check-batches.py` 0 errors at claim and at submission).

## 1. Reviewer navigation

**Size and structure.** 420 lines in three parts:
- code tables (lines 14–86, excluded);
- structured `[GOALS]` (GOAL-001–007) and `[INTERVENTIONS]` (INT-001–019) entries, lines 87–284;
- `[CLINICAL CONTENT]` (lines 285–381): classification lists, control definitions, escalation triggers, class-specific fetal surveillance, a delivery timing table, pharmacotherapy and postpartum screening. Much of it restates or refines the entries.

**Where the records are.** INT-001–019 give 90 of the 154 records (GDM-R015–R104). The clinical-content sections give 50 records (R105–R154), 15 of them `restates`.

**Most likely to be wrong, and why.**
1. **Aggregate and count criteria** (finding M3, §10). Line 151's ">=2 abnormal values", the percentages at 180/223/291/297/304/313/317/322, and the occasion counts at 302/307/320/321 are each kept as **one verbatim condition**. Record-level `logic` cannot say "k of n", so nothing was split. This is the main method question for review; see §8.3.
2. **The class and control definitions** GDM-R105 (GDMA1), R107 (GDMA2), R110 (Well-Controlled), R113 (Poorly Controlled). Each has a structural enumeration ambiguity (bullets without a connective). R105 and R107 have four readings each, because a management bullet may or may not be a criterion.
3. **Dependencies on class and control categories.** There are 210 `depends-on` relations from 81 consumer records. A consumer of "GDMA1" depends on both stated definitions (R035 at line 180, R105 at 287–291); the same pattern holds for GDMA2, Poorly Controlled, Normal, Prediabetes and T2DM. See §8.2.
4. **The entry convention** (K1b.1 M1). 55 `interpretation` conditions copy an entry Description's condition onto its field records.
5. **Six omissions**: R018, R038, R050, R066, R070, R111.
6. **Reading-dependent relations described, not recorded.**
   - R009 ("GDMA2 good": Well-Controlled or not-poor).
   - R072 (whether "GDMA2:" excludes "GDMA2 poor").
   - R119 (whether "Not routine" covers the baseline scan).
   - R148 (metformin start frequency).
   - The incompatibilities between the definitions at 180 and 287–297.

**Unusual features.**
- A two-column delivery-timing table (345–351), one record per row.
- An SMFM Choosing Wisely quotation used as an instruction (327–328).
- Class blocks whose bullets mix criteria with management (290, 296).
- The open "1-2 weeks" anchor at 173/178, which has two candidates.
- "AND/OR" (295).

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|
| 1–13 | excluded | title-metadata | document banner and metadata block | — |
| 14–86 | excluded | terminology-reference | code tables (ICD-10, SNOMED, RxNorm, LOINC, CPT). Description cells such as "preferred rapid-acting" and "alternative oral agent" label codes; analyzed lines 185–200 and 360–366 state the same preferences. | — |
| 87–136 | analyzed | | `[GOALS]` GOAL-001–007 | R001–R014 (14) |
| 137–284 | analyzed | | `[INTERVENTIONS]` INT-001–019 | R015–R104 (90) |
| 285–291 | analyzed | | `[CLINICAL CONTENT]`, CLASSIFICATION, GDMA1 | R105–R106 (2) |
| 292–293 | excluded | terminology-reference | ICD-10-CM line for GDMA1 | — |
| 294–297 | analyzed | | GDMA2 | R107–R109 (3) |
| 298–299 | excluded | terminology-reference | ICD-10-CM line for GDMA2 | — |
| 300–315 | analyzed | | GLYCEMIC CONTROL DEFINITIONS | R110–R113 (4) |
| 316–323 | analyzed | | A1 TO A2 ESCALATION TRIGGERS | R114–R115 (2) |
| 324–343 | analyzed | | FETAL SURVEILLANCE BY CLASS | R116–R131 (16) |
| 344–358 | analyzed | | DELIVERY TIMING (table and "reserved for" list) | R132–R137 (6) |
| 359–373 | analyzed | | PHARMACOTHERAPY | R138–R149 (12) |
| 374–381 | analyzed | | POSTPARTUM SCREENING | R150–R154 (5) |
| 382–417 | excluded | reference-list | ten references. Reference 4 is the title of the SMFM Choosing Wisely item; its plan-text quotation at 327–328 is analyzed. | — |
| 418–420 | excluded | title-metadata | end-of-document banner | — |

**Totals:** 291 analyzed lines, 129 excluded lines, 420 file lines.

**Lines inside analyzed segments that were examined and not recorded** (§2 non-requirements). Every non-blank analyzed line not cited by a record was listed mechanically and each one was classified:
- **Entry attributes.** `Priority:`, `Type:` and `Guideline:` fields; the latter name sources only.
- **`Schedule Days:` lines 158, 172, 214, 222, 267.** The record already has an action timing; each value is quoted in that record's notes (one action timing per record, K1b.1 M2).
- **Headings:** 87, 137, 285, 324, plus the table header 345–346.
- **Background, mechanism and statistics** (§2):
  - 252: "reduces neonatal hypoglycemia; may reduce maternal T2DM risk";
  - 275: "reduces T2DM risk 58%";
  - 282: "40-84% GDM recurrence risk";
  - 200: "50% will need supplemental insulin";
  - 308, 314, 367, 368.
  - Line 367 contains "cord levels = maternal levels". The "=" there states a pharmacological fact, not a definition used by any decision.
- **Rationale inside recorded lines:**
  - 268 "given >50% lifetime T2DM risk";
  - 360 "does not cross placenta";
  - 372 "(inferior outcomes)";
  - 380 "(>50% lifetime T2DM risk)".

## 3. Counts (from the checker summary)

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/gestational-diabetes-care-plan.json: 154 records (138 not restating), 277 conditions, 33 groups, 7 records with modalitySource
  record provenance: {'explicit': 147, 'interpretation': 1, 'unstated-clinical': 6}
  condition provenance: {'explicit': 222, 'interpretation': 55}
  patterns (records, certain): {'alternative-recommendations': 18, 'completion-of-earlier-actions': 8, 'conditional-follow-up': 10, 'conjunctions-alternatives': 74, 'dependent-decisions': 81, 'exclusions-contraindications': 5, 'missing-source-information': 6, 'mixed-evidence-scope': 2, 'multiple-indications': 8, 'other': 45, 'provider-judgment': 7, 'repeated-assessment': 37, 'required-prerequisites': 4, 'shared-evidence': 12, 'temporal-conditions': 105}
  reading-dependent patterns (records): {'conjunctions-alternatives': 3, 'exclusions-contraindications': 2, 'multiple-indications': 5}
  ambiguities by kind: {'connective (structural)': 2, 'enumeration (structural)': 8, 'modality': 7, 'qualifier-scope': 5, 'qualifier-scope (structural)': 1, 'reference': 3, 'reference (structural)': 1, 'temporal-anchor': 6}
RESULT: pass (0 problems)
```

| Measure | Value |
|---|---|
| Records / distinct (not restating) | 154 / 138. Restating (16): R057, R116, R120, R121, R127, R128, R129, R130, R132, R133, R135, R138, R141, R145, R146, R150. |
| Conditions (in every reading / in some readings only) | 277 (271 / 6: R072 c2, R105 c4–c5, R107 c4–c5, R154 c2) |
| Record provenance | explicit 147 · interpretation 1 (R037) · unstated-clinical 6 |
| Condition provenance | explicit 222 · interpretation 55 |
| Groups / records with `modalitySource` | 33 / 7 (R105, R107, R110, R112, R113, R114, R115) |
| Omission records (`unstated-clinical`) | 6 (R018, R038, R050, R066, R070, R111) |

Modality distribution, counted from the records file (not in the checker summary):

| Modality | Records |
|---|---|
| instructed | 112 |
| definitional | 11 |
| permitted | 8 |
| unspecified | 6 |
| not-required | 5 |
| recommended | 4 |
| prohibited | 3 |
| required | 3 |
| discouraged | 2 |

Relations: depends-on 210, refines 103, about 22, restates 17, follows 11, alternative-to 10, shares-evidence-with 9, exception-to 1, conflicts-with 0.

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|
| temporal-conditions | 105 | — |
| dependent-decisions | 81 | — |
| conjunctions-alternatives | 74 | 3 (R072, R110, R154) |
| other | 45 (other-subject 40, procedure-specification 5, institutional-policy 1; R017 carries two labels) | — |
| repeated-assessment | 37 | — |
| alternative-recommendations | 18 (R040–R043, R055, R056, R058–R060, R085, R086, R108, R109, R139–R143) | — |
| shared-evidence | 12 (R035, R036, R093–R095, R105, R107, R110, R112, R151–R153) | — |
| conditional-follow-up | 10 (R019–R021, R035, R036, R049, R079, R097, R098, R137) | — |
| completion-of-earlier-actions | 8 (R002, R085–R088, R107, R113, R114) | — |
| multiple-indications | 8 (R062, R094, R095, R107, R115, R122, R152, R153) | 5 (R037, R105, R110, R113, R118) |
| provider-judgment | 7 (R064, R071, R100, R120, R128, R131, R136) | — |
| missing-source-information | 6 | — |
| exclusions-contraindications | 5 (R028, R048, R051, R117, R147) | 2 (R072, R105) |
| required-prerequisites | 4 (R053, R069, R079, R137) | — |
| mixed-evidence-scope | 2 (R053, R118) | — |
| conflicting-recommendations | 0 | — |

The reading-dependent column is never added into the definitive one.

## 4. Ambiguities and competing readings

33 ambiguities on 29 records; 12 are structural.

| Record | Kind | Structural? | Source words | Readings (logic) | Patterns that differ |
|---|---|---|---|---|---|
| R009 | reference | no | 118 "GDMA2 good 39wk" | "good" = Well-Controlled; "good" = any status other than poor | — |
| R032–R036 | temporal-anchor | no | 173 "after 1-2 weeks"; 178 "at 1-2 weeks" | after SMBG starts (INT-005); after 1-2 weeks of MNT (97, 297, 317) | — |
| R037 | enumeration | yes | 180 "alternative triggers: >5 abnormal in 7 days, >2 elevated at same meal over 2 weeks" | either alone `c3 and (c1 or c2)`; both `c3 and c1 and c2` | multiple-indications |
| R037 | temporal-anchor | no | 178 "at 1-2 weeks" | as R032 | — |
| R048 | connective | yes | 200 "preeclampsia/IUGR risk" | either `c1 and c2 and (c3 or c4)`; both `c1 and c2 and c3 and c4` | — |
| R048 | qualifier-scope | no | 200 "risk" | qualifies IUGR only; qualifies both | — |
| R053 | qualifier-scope | no | 207 "develops" | qualifies suboptimal control only; every finding | — |
| R072 | reference | yes | 231 "GDMA2: initial at 28-32wk…" then "GDMA2 poor: …" | every GDMA2 `c1`; GDMA2 other than poor `c1 and not c2` | conjunctions-alternatives, exclusions-contraindications |
| R100, R101, R103, R104 | modality | no | Instructions of EDUCATION entries 275, 282 | counseling content; direct requirement (THY-R183 precedent) | — |
| R105 | enumeration | yes | 288–291, four bullets | any/all × management bullet a criterion or not (4 readings, §3 of the record) | multiple-indications, exclusions-contraindications |
| R105 | qualifier-scope | no | 289 "on lifestyle alone" | 2-hour value only; both values | — |
| R106 | modality | no | 290 | management statement; class criterion only | — |
| R107 | enumeration | yes | 295–297, three bullets | any/all × medication bullet a criterion or not (4 readings) | — (multiple-indications is certain) |
| R108, R109 | modality | no | 296 "Requires" | requirement for GDMA2; class criterion only | — |
| R110 | enumeration | yes | 302–304 | any `c1 or c2 or c3`; all `c1 and c2 and c3` | multiple-indications, conjunctions-alternatives |
| R110, R112 | qualifier-scope | no | 302/307 "occasion of FPG >=95 OR 2-hr PP >=120" | one count over either value; separate counts | — |
| R113 | enumeration | yes | 311–313 | any `c1 or (c2 and c3) or c4`; all `c1 and c2 and c3 and c4` | multiple-indications |
| R118 | enumeration | yes | 329–330 (no "or", unlike 207) | any; all | multiple-indications |
| R119 | reference | no | 331 "Growth US: Not routine" vs 231 baseline at diagnosis | serial scans only; any scan incl. baseline | — |
| R122 | connective | yes | 334 "renal/vascular disease or IUGR" | `c1 and c2 and (c3 or c4 or c5)`; `c1 and c2 and ((c3 and c4) or c5)` | — |
| R137 | enumeration | yes | 354–357 | any; all | — |
| R147 | enumeration | yes | 369 | any; all | — |
| R148 | reference | no | 370 "Start 500mg daily" vs 197–198 "Start 500mg … Frequency: BID" | BID only after titration; BID from start | — |
| R154 | qualifier-scope | yes | 375 heading vs 380 "Long-term" | 375 governs `c1 and c2`; it does not `c1` | conjunctions-alternatives |

No ambiguity is resolved in a record. Where only one reading would create a relation (a dependency, a conflict or an incompatibility), the relation is described in the ambiguity and not recorded (§9; K1b.1 F4 lesson).

## 5. Repeated and refined requirements

**Restates (17 relations, 16 records).** Each target was checked for full coverage: same action, same modality, and the later record's conditions equal to or a subset of the target's (§8.1, THY-R229 precedent):

| Record | Target | Coverage check |
|---|---|---|
| R057 (215 "frequency 1-2x weekly") | R054 | same conditions (carried), same timing |
| R116 (326 "NOT indicated") | R005 (111 "GDMA1 no routine testing") | GDMA1; not-required in both |
| R120 (331 "consider 36-37 weeks if any concerns") | R071 (231) | same four conditions; "any" adds none |
| R121 (334 "Start testing: 32 weeks") | R054 (212) | GDMA2, WC, 32 weeks |
| R127, R128 (340) | R063, R064 (223) | same frequency, same "consider … if severe" |
| R129, R130 (341) | R073, R074 (231) | q4wk; targeted scans 32/36/37+ |
| R132, R133, R135 (347, 348, 350) | R076, R077, R078 (238) | same class, control and window (day-level) |
| R138 (360 "First-Line: INSULIN (preferred …)") | R039 (185) | recommended; no condition ⊆ {GDMA2}. "preferred" read as covered by "first-line" (borderline, §8.3) |
| R141 (362 "Basal: NPH") | R042 | ⊆ conditions |
| R145 (364 "Titrate…") | R044 | same words |
| R146 (366 "Alternative: METFORMIN (if insulin declined)") | R046 (195) | permitted; {declined} ⊆ {GDMA2, declined} |
| R150 (375) | R091 + R092 taken together | test, window and criteria set |

**Refines (103).** The main families:
- Entry field records refine their Description.
- Clinical content refines entries:
  - R105→R035;
  - R107→R036;
  - R113→R062;
  - R114→R036;
  - R115→R037;
  - R117→R005 (prohibited rather than not-required, and adds dietary control);
  - R118→R053 ("requiring" rather than "ONLY if", no "or" and no "develops");
  - R119→R067;
  - R122→R121;
  - R123→R054 and R124→R072, the WC schedule; R124 has no initial 28–32 week scan;
  - R125→R061;
  - R126→R065 (names the 32-week reference start);
  - R136→R079;
  - R137→R079 (FGR and preeclampsia/severe hypertension in place of "complications");
  - R139/R140/R142→R040/R041/R043 (brand names, "rapid-acting");
  - R144→R039 ("starting" dose);
  - R147→R048 (adds hypertension);
  - R148→R046;
  - R151–R153→R093–R095 (units);
  - R154→R013.
- Goals refined by entries:
  - R032→R002;
  - R033→R032;
  - R051→R005;
  - R054/R061→R006;
  - R075→R007;
  - R076–R078→R008–R010;
  - R091→R011;
  - R096→R013;
  - R101→R013 (annual frequency for prediabetes).

Clinical-content records with no earlier occurrence (no refines or restates): R106, R108, R109 (management bullets), R110, R112 (control definitions), R111 (omission), R131 (hospitalization), R134 (suboptimal delivery row), R143 (detemir), R149 (glyburide).

## 6. Shared conditions and relationships

**Groups (33).** All members are contiguous. Each shared citation is present on every member. Inherited guards keep their polarity: for example, G26 "GDMA1" is an indication on R119/R120. The exclusion role is used only where §6.1 or M10 gives it ("unless" in R051; prohibited or discouraged records R028, R048, R117, R147; the reading-2 `not` of R072; "without" in R105).

| Group | Members | Shared citations | Note |
|---|---|---|---|
| G01 | R005–R006 | — | 111 GOAL-004 class branches |
| G02 | R008–R010 | — | 118 GOAL-005 class/control branches |
| G03 | R013–R014 | — | 132 screening + lifestyle |
| G04 | R016–R018 | 140 "at 24-28 weeks" | INT-001 Instructions + threshold omission |
| G05 | R020–R021 | 148 "if screening positive" | INT-002 Instructions |
| G06 | R023–R024 | — | INT-003 |
| G07 | R026–R028 | — | INT-004 |
| G08 | R030–R032 | — | INT-005 |
| G09 | R034–R037 | 178 "at 1-2 weeks" | INT-006 |
| G10 | R040–R045 | 185 "for GDMA2" | INT-007 |
| G11 | R047–R050 | 195 "for GDMA2"; 195 "if insulin declined" | INT-008 + "inadequate" omission |
| G12 | R052–R053 | — | INT-009 (each clause states or carries GDMA1 itself) |
| G13 | R055–R060 | 212 "GDMA2"; 212 "well-controlled" | INT-010 |
| G14 | R062–R066 | — | INT-011 (definition R062 carries no surveillance guard) |
| G15 | R068–R074 | — | INT-012 (class per clause) |
| G16 | R081–R082 | — | 245 first sentence |
| G17–G19 | R083–R088 | 243 "Intrapartum" + 245 class label | 245 class branches |
| G20 | R092–R095 | 257 "at 4-12 weeks" | INT-016 |
| G21 | R097–R098 | 268 "If postpartum OGTT normal" | split by modality |
| G22, G23 | R100–R101, R103–R104 | — | INT-018, INT-019 |
| G24, G25 | R105–R106, R107–R109 | — | class lists + management bullets |
| G26 | R119–R120 | 325 "GDMA1" | 331 |
| G27 | R121–R122 | 333 "GDMA2"; "Well-Controlled" | 334 |
| G28–G30 | R125–R130 | 338 "GDMA2"; "Poorly Controlled" | 339, 340, 341 |
| G31 | R132–R136 | — | table rows |
| G32 | R138–R145 | — | insulin label + bullets |
| G34 | R150–R153 | 375 "at 4-12 weeks postpartum" | category list |

G33 (metformin, 366–370) was planned and then removed. Lines 367–368 lie between its members and are analyzed but unrecorded, so the group would not be contiguous. Each of R146–R148 therefore carries "if insulin declined" (366) itself; R147's note states the rule (§5.1 rule 1). No condition was lost.

**`follows` (11).**
- R019, R020, R021 → R015 (screening positive is the screening test's result).
- R021 → R019 (the abnormal values come from the diagnostic OGTT).
- R035, R036 → R034 (the percentage is the result of "Calculate % values out of range").
- R049 → R046 ("inadequate" metformin course).
- R079, R137 → R131 ("failed in-hospital optimization": the only instruction for hospital optimization is line 342's "Consider hospitalization for optimization").
- R097, R098 → R091 (postpartum OGTT result "normal").

**Not linked as `follows` (no producing record identified):**
- "abnormal surveillance" (238, 355), which several surveillance records could produce;
- "hyperglycemia" (245);
- "concerns" (231, 331), within judgment;
- "complications".

**`alternative-to` (10):** lispro/aspart, NPH/glargine, NST/BPP, the three INT-010 options, IV protocol/sliding scale, insulin/oral agents (296), and the 361–362 insulin alternatives.

Not alternatives:
- Metformin (R046, R146) is a **conditional branch** ("if insulin declined"). The declining is recorded as the patient's decision (indication), never as the absence of a clinical condition.
- Glyburide (R149) is discouraged.

**`exception-to` (1):** R118 → R116 ("Exceptions requiring testing").

**`about` (22):** the six omissions.

## 7. Missing-information contribution (K-014)

| Record | Surrounding text (lines, excerpt) | What the source does not state |
|---|---|---|
| R018 | 143 "threshold 130-140 mg/dL per institution" | the comparison that makes screening "positive" (148), including equality |
| R038 | 180 "% values out of range"; also 97, 223, 291, 297, 304, 313, 317, 320–322 | the glucose range or values against which readings are "out of range", "at target", "abnormal", "elevated" or "above target". GOAL-001's targets (90) are not referenced by these criteria. |
| R050 | 200 "expeditious transition to insulin if inadequate" | what makes metformin "inadequate" |
| R066 | 223 "earlier start if complications"; 238, 339, 351 | which complications |
| R070 | 231 "repeat only if indicated" | when a repeat growth scan is indicated |
| R111 | 302 "during monitoring period" | the start and length of the monitoring period; 307 states no period |

No missing content is proposed.

Considered and not recorded as omissions:
- "severe" (223, 340), "concerns" (231, 331) and "Individualized" (351) are stated delegations (§7.15 exclusion).
- "risk factors" (205) is listed by its own Instructions (207).
- "good" (118) is a reference ambiguity, not an undefined criterion.
- "suboptimal control" (207, 330) is defined at 306–307.

## 8. Self-review and audits

### 8.1 PROTOCOL §13 questions

1. **Every line accounted for once?** Yes. The coverage segments tile 1–420 (checker E-COVER). Every non-blank analyzed line not cited by a record was listed and classified in §2.
2. **One action, one condition set, one modality per record?** Yes, after Audit A (§8.2). Same-sentence splits: R097/R098 (modality differs), R108/R109 (alternative agents).
3. **Cues verbatim, and is a cue never a condition?** Checker E-CUE passes. Cues outside the §4 table are listed in §10 M4 with the closest table entry.
4. **Roles.** "ONLY if", "only if", "only for" and "reserved for" → prerequisite (R053, R069, R079, R137). "unless" → exclusion with `not` (R051). Prohibited and discouraged applicability → exclusion (R028, R048, R117, R147; M10). "despite" and "after … MNT" → earlier-action.
5. **Logic only from stated connectives or fixed rules?** Yes. Unconnected lists get a structural enumeration ambiguity (R037, R105, R107, R110, R113, R118, R137, R147). "AND/OR" is read as inclusive `or` (M5).
6. **Temporal anchors.** Explicit anchors: postpartum, diagnosis, MNT, 32 weeks. Open: "1-2 weeks" (173, 178, 180), with six temporal-anchor ambiguities whose condition text equals the excerpt. Unanchored windows ("in 7 days", "any 7-day period", "a given week") are kept in the source words.
7. **Inheritance.** Explicit headings: 286, 300, 316, 325, 333, 338, 374, 375. The entry convention (Description → field records, `interpretation`) is kept distinct from headings. A Description is never treated as a heading. Field records that state their own population or time carry nothing from the Description (R052, R081, R101); the definition R062 carries nothing because a definition does not specify the entry's action (K1b.1 M1). One multiple-antecedent case → ambiguity (R154).
8. **Interpretations have one candidate?**
   - R037: the triggers' outcome, by position.
   - "poor" = Poorly Controlled (R010, R073, R074): the only category the source names with that word.
   - "GDMA2 insulin" → "on insulin" (R085–R088): earlier-action.
   - Where two candidates exist, an ambiguity is recorded (R009, R032–R037).
9. **Relations supported?** Every depends-on, follows and shares-evidence-with carries a note naming the source basis (Audits B and D).
10. **Omissions only under §7.15 triggers?** Yes (§7).
11. **No clinical rule supplied?** No range, comparator, period, complication list or precedence was supplied. Ordering questions (R068 "at diagnosis" before class assignment) are reported in §10, not resolved.

### 8.2 Mandatory audits

**Audit A: compound actions.** Split:
- 111, 118 and 132 (Target Value lists);
- 143, 151, 159, 166, 173, 180;
- 190 (prandial/basal components, then agents);
- 200, 207, 215, 223, 231 ("plus" targeted scans: R074 separate from R073);
- 245 (five clauses → R081–R088);
- 260, 268, 275, 282, 296, 334, 339, 340, 341, 361–362.

Kept together as parameters of one action:

| Line | Text | Why one record |
|---|---|---|
| 89–90 | four glucose targets | values of one target |
| 143 | "Non-fasting; draw blood 1 hour post" | preparation and sampling of one test |
| 159 | "carb counting 175-200g/day; 3 meals + 2-3 snacks; individualized plan" | parameters of one nutrition plan |
| 166 | "30 min moderate activity 5 days/wk" | amount of the prescribed activity |
| 185–188, 195–198 | dosage/frequency in a Description | action content (§2) |
| 215 | "weekly NST + weekly modified BPP" | one option is defined as the pair; splitting would turn it into two alternatives |
| 231 | "initial at 28-32wk, every 4 weeks, final 36-37wk" | one serial schedule (THY-R196 precedent) |
| 282 | "optimize weight and metabolic health" | one optimization with two aspects (borderline) |
| 363 | "0.7-1.0 units/kg/day, divided 50% basal/50% prandial" | one dose |

Borderline, recorded as written: R045 "anticipate increasing requirements" (an expectation in an imperative list).

**Audit B: classifications and dependencies.** Producer inventory and search for consumers:

| Producer (line) | Category | Consumers (line) | Recorded / excluded | Rationale |
|---|---|---|---|---|
| R017 (143) | screening threshold (1) | R019, R020, R021 (148) | depends-on | "screening positive" is read against the threshold |
| R021 (151) | diagnosis (1) | R068 (231 "at diagnosis"), R105 (288 "meeting diagnostic criteria") | depends-on | consumes the diagnosis |
| R035, R105 | GDMA1 (1) | 20 records, e.g. R005 (111), R051 (205), R116 (326), R132 (347) | depends-on to both definitions | both are stated definitions of one category; the consumer reads the category |
| R036, R107 | GDMA2 (1) | 50 records, e.g. R039 (185), R061 (220), R125 (339) | depends-on to both | as above |
| R110 (301–304) | Well-Controlled (1) | 16 records with "well-controlled" (207, 212, 238, 333, 347–348) | depends-on | — |
| R110 | "good" (118) | R009 | excluded | reading-dependent (R009 ambiguity) |
| R110 | "appropriate glucose control" (328) | R117 | excluded | different words; not the defined term (5, common terminology) |
| R112 (307) | Suboptimal (1) | R053 (207), R118 (330), R134 (349) | depends-on | — |
| R062, R113 | Poorly Controlled (1) | 16 records (118 "poor", 220, 231 "GDMA2 poor", 238, 338–342, 350) | depends-on | — |
| R062, R113 | poor (231 "GDMA2:" clause) | R072 c2 | excluded | second reading only |
| R093, R151 / R094, R152 / R095, R153 | postpartum Normal / Prediabetes / T2DM (1) | R097, R098 (268); R014, R099, R100, R101 (132, 273, 275); R104 (282) | depends-on | — |
| R034 (180 calculation) | percentage (3, follow-up on a result) | R035, R036 | follows | result of a stated action, not a classification |
| R034 | percentage in 291, 297, 317 | R105, R107, R114 | excluded | these do not name the calculation (2/4: same observation, terminology) |
| R035/R036 vs R114/R115 | escalation | — | refines, not depends-on | the same decision stated again (A1→A2) |
| any (180, 245, 312) | "hyperglycemia", "out of range" | — | excluded | an observation read by several decisions (2), with no classification producer |
| headings 286, 300, 316 | — | — | not dependencies | a shared heading is not a dependency (5); class-heading guards are conditions |

All `depends-on` relations run consumer → producer. Group membership is never used as a dependency.

**Audit C: restates vs refines.** All 17 restates are checked in §5.

Candidates for restates that were recorded as refines, because the later text adds or changes something:
- R123 (335): it drops the 32-week point and adds the test names.
- R124 (336): it has no initial scan.
- R117 (327–328): its modality differs.
- R144 (363): "Starting dose".
- R139/R140/R142: brand names and "rapid-acting".
- R151–R153: units.

Borderline restates kept:
- R138, where "preferred" is taken as covered by "first-line";
- R150, covered by two targets together (§8.1 allows "target(s)").

**Audit D: shared evidence.** Recorded pairs (9 relations, 12 records):

| Pair | Route | Basis |
|---|---|---|
| R035–R036 (180) | explicit reuse | one calculated percentage decides both classes |
| R105–R107 (289, 295) | same terms | fasting and 2-hour postprandial glucose in both class lists |
| R110–R112 (302, 307) | same terms | "FPG >=95 OR 2-hr PP >=120" occasions |
| R093–R094–R095 (260) | same terms | "FPG", "2hr" of the one postpartum OGTT |
| R151–R152–R153 (376–378) | same terms | "FPG", "2-hr" |

None claims the same physical measurement, and none names a producing test that the source does not state.

Excluded:
- the same decision stated twice (R062/R113, R036/R114, R093/R151): these are refines;
- the OGTT values at 151 vs SMBG values at 173: different tests;
- HbA1c in R062/R113 vs R104 (a target, not a decision input).

**Audit E: inheritance and interpretation.**

| Case | Records | Treatment |
|---|---|---|
| explicit heading condition | 325→R116–R120; 333→R121–R124; 338→R125–R131; 316→R114–R115; 374/375→R150–R154 | `explicit`, cited at the heading |
| entry interpretation carry-over | 55 conditions (G04, G05, G09–G11, G13, G14, G17–G20, …) | `interpretation`, note cites K1b.1 M1 |
| multiple antecedents | R154 (375 vs "Long-term") | structural qualifier-scope ambiguity |
| unstated condition | none supplied | — |
| fronted conditional | R098 (268, "If postpartum OGTT normal, …; lifelong recommended") | §5.1 rule 1: carried to the second clause; borderline against rule 3 (open scope), §10 M7 |
| Description not a heading | entry Descriptions | never inherited as a heading; carried only by the entry convention |

### 8.3 Numerical and temporal preservation

A token check compared operators (`<`, `<=`, `>`, `>=`), numbers, percentages and connectives in each condition's `text` and its `excerpt`, and each action timing's text and excerpt. Every difference is a class label (GDMA1/GDMA2/A1 in the excerpt and not in the text), never a comparator or number. No ">" became ">=", and no window was dropped or collapsed.

Aggregate, count and percentage criteria (M3), each one condition with the source words:

| Record.cond | Line | Text | Structure |
|---|---|---|---|
| R021.c1 | 151 | ">=2 abnormal values (FPG>=95, 1hr>=180, 2hr>=155, 3hr>=140)" | k-of-4 count |
| R035.c1 / R036.c1 | 180 | "<=20% out of range" / ">20% out of range" | proportion |
| R037.c1, c2 | 180 | ">5 abnormal in 7 days"; ">2 elevated at same meal over 2 weeks" | count in a window; same-meal count |
| R062.c2 | 223 | ">20% values out of range on meds" | proportion under treatment |
| R105.c6, R107.c6 | 291, 297 | "<=20% … out of target range"; ">20% … remain out of range" | proportion |
| R110.c1–c3 | 302–304 | "<=1 occasion … during monitoring period"; "<25% time above range (>140 mg/dL) if using CGM"; ">=80% … at target" | count in a period; time proportion; proportion |
| R112.c1 | 307 | ">1 occasion of FPG >=95 OR 2-hr PP >=120" | count |
| R113.c4 | 313 | ">20% values out of range on current regimen" | proportion |
| R114.c2 | 317 | ">20% … out of target range" | proportion |
| R115.c2–c4 | 320–322 | ">5 … in any 7-day period"; ">2 … at same meal during 2-week period (>10 mg/dL above target)"; ">=50% … in a given week" | windowed counts and proportion |

The source does not state how missing measurements affect a percentage, and no assumption is made. Whether a single condition is a faithful representation is put to review (§10 M3). The accepted protocol has no structure for k-of-n or proportions. §5.2 permits one condition for alternative values of one attribute of one event, and these criteria are read as one attribute of the monitoring record (a count or a share). This is the reading under which the protocol represents them. If review rejects it, the README §7 blocker procedure applies.

### 8.4 Statement neutrality (L3) and guard polarity (L5)

- **L3.** Statements were compared with their excerpts. Words added in parentheses only name the elided object, for example "(delivery)", "(insulin)", "(growth ultrasound)". No statement adds a clinical claim.
- **L3 attribution.** R117 keeps the attribution "SMFM Choosing Wisely" and the quotation. Entry IDs, headings and lines named in notes were re-read against the source (verified: 72, 90, 97, 132, 158, 165, 172, 214, 222, 237, 244, 251, 252, 259, 267, 274, 275, 281, 282, 292, 298, 308, 314, 360, 367, 368, 372, 380).
- **L5.** Every record with `not`, the exclusion role or a prohibited, discouraged or not-required modality was checked: R005, R028, R048, R051, R052, R072 (reading 2), R105/R107 (pharmacotherapy `not`), R116, R117, R119, R147, R149. Guards inherited from 325/333/338 are indications on every record except R117 (prohibition, exclusion role). The "insulin declined" guard is never negated.

## 9. Case contribution

| Case | Contribution of this batch | Evidence |
|---|---|---|
| K-012 | all 420 lines covered: 291 analyzed, 129 excluded with reasons; every citation verified by the checker; uncited analyzed lines classified | §2, §3, §11 |
| K-013 | one provenance class per record; 55 interpretation conditions with stated basis; one interpretation record (R037); no inferred clinical rule; reading-dependent relations described, not recorded | §3, §4, §8 |
| K-014 | six omissions, including the out-of-range basis that underlies the classification, control and escalation criteria | §7 |

## 10. Findings and methodological limitations

Classifications follow SPEC §8.4.

**M1 (observation).** The K1b.1 entry convention is applied unchanged.

**M2 (observation).** Gestational-age points and windows are point-of-care temporal conditions (GBS-R001). This includes the delivery windows. Frequencies and deadlines are recorded as `actionTiming`. "Schedule Days" and "Target Days" values are used as timing only when no other timing exists; otherwise they go in the notes.

**M3 (method question for review).** The protocol has no structure for k-of-n counts, proportions or windowed counts. These are kept as one verbatim condition each, under the §5.2 one-attribute rule (§8.3). No private counting convention and no new `other` label was introduced. If review decides §5.2 does not cover them, this is a README §7 method limitation:
- **minimal example:** 151 ">=2 abnormal values (FPG>=95, 1hr>=180, 2hr>=155, 3hr>=140)";
- **rule:** §6.4 logic over once-used conditions cannot express 2-of-4;
- **stop:** the blocker procedure.

**M4 (observation): cues outside the §4 table**, each with the closest table entry:

| Cue | Lines | Modality | Closest table entry |
|---|---|---|---|
| "=" | 180, 223 | definitional | "is defined as" |
| "CLASSIFICATION", "DEFINITIONS", "TRIGGERS" (via `modalitySource`) | 286, 300, 316 | definitional | — |
| "triggers" | 180 | definitional | — |
| "alternative", "Alternative" | 195, 366 | permitted | — |
| "NOT indicated" | 326 | not-required | — |
| "Not routine" | 331 | not-required | — |
| "reserved for" | 353 | recommended | "reserve for" |
| "NOT Recommended" | 372 | discouraged | — |
| "Requires" | 296 | required | — |
| "requiring" | 329 | required | — |
| "First-Line" | 360 | recommended | — |

**M5 (observation).** "AND/OR" (295) is read as inclusive `or`.

**M6 (observation).** The class lists (287–297) mix criteria with management. Each list is one definitional record with four readings. The management bullets are also separate records with a `modality` ambiguity (R106, R108, R109).

**M7 (borderline).** For the fronted "If postpartum OGTT normal, …; lifelong recommended" (268), §5.1 rule 1 carries the condition to R098. Rule 3 (open scope) is the alternative reading. §9 cannot record a reading without the condition when the record has only one condition, so that reading is reported here.

**M8 (observation).** "+" and "/" inside list items stay inside the condition or statement text. A slash between two findings in a decision gets a connective ambiguity (R048, R122).

**M9 (observation).** Restates is allowed when the later record's conditions are a subset of the target's (THY-R229).

**M10 (observation).** For discouraged and prohibited records, the applicability conditions take the exclusion role.

**Source-level observations (not §7.14 conflicts, recorded nowhere as relations):**
- **The two GDMA1/GDMA2 definitions** (180 vs 287–297) can disagree under some readings, for example ≤20% out of range with fasting glucose ≥105. R105/R107 describe this.
- **Well-Controlled and Poorly Controlled** are not stated to be exclusive, and the two GDMA2 delivery windows (348, 350) do not overlap. R110 describes this.
- **The alternative triggers** at 180 (no connective, two triggers) differ from those at 319–322 ("any one", three triggers). R037 describes this.
- **"Not routine" growth ultrasound (331)** vs the GDMA1 baseline at diagnosis (231). R119 describes this.
- **Metformin start:** "500mg daily" (370) vs "Start 500mg … BID" (197–198). R148 describes this.
- **Postpartum Prediabetes and T2DM** can both be met by one result (FPG 100–125 with 2-hour ≥200). The source states no precedence (R095 note).
- **Table row 351** ("Any GDM + complications") overlaps the class rows. These are different stated situations (R136 note).
- **R068 timing:** the GDMA1 baseline is due "at diagnosis", but the class is assigned 1–2 weeks later. Recorded as written.
- **INT-016 code:** INT-016 uses code 82951 for a 75-gram postpartum OGTT, while the code table (72) labels 82951 "(100g OGTT)". The codes are terminology and the code is copied as written.

**Limitations the checker cannot detect** (from the fault checks, §11). A reviewer must rely on the manual audits for:
- combining actions inside a group that keeps two or more members;
- dropping a dependency together with its pattern;
- refines → restates;
- a changed comparator or a dropped window in condition text when the excerpt is unchanged;
- a reversed `unless` guard in logic when the patterns do not change;
- a `follows` to an unsupported test;
- a promoted reading-dependent relation.

No owner decision is raised.

## 11. Verification

All checks were run at submission on the working tree, with the records file in place.

| Check (EXECUTE §6) | Result |
|---|---|
| `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK |
| `check-records.py artifacts/K1/records/gestational-diabetes-care-plan.json` | pass (0 problems) |
| `check-records.py` on the GBS and THY records | pass, pass (unchanged) |
| `check-records.py --self-test` | 89/89 |
| `python3 -I $K/K1b/check-batches.py` | 0 errors |
| `check-batches.py --scope K1b.2 165952d… HEAD` | 0 errors, re-run after commit (§12) |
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
PASS: shared group condition dropped: exit 1, codes ['E-GROUP', 'E-PATTERN'], expected E-GROUP
PASS: modality evidence removed: exit 1, codes ['E-CUE'], expected E-CUE
controls: all applicable controls behaved as intended
```

**Semantic fault checks.** Each fault was applied to a temporary copy outside the repository and checked with `check-records.py`. The checker was not modified.

| # | Fault | Checker | Manual audit needed |
|---|---|---|---|
| 1 | combine R013+R014 (group falls to one member) | E-GROUP | — |
| 1b | combine R026+R027 (group keeps 2 members) | pass (not caught) | Audit A |
| 2a | remove R019 → R017 depends-on (relation only) | E-PATTERN | — |
| 2b | remove the relation and its pattern | pass (not caught) | Audit B |
| 3 | R105 refines → restates | pass (not caught) | Audit C |
| 4 | R035.c1 "<=20%" → ">20%" in text | pass (not caught) | §8.3 token check |
| 5 | R093 AND → OR (logic only) | E-PATTERN | — |
| 5b | AND → OR with patterns updated | pass (not caught) | §8.3 token check / L5 |
| 6 | drop "during monitoring period" from R110.c1 text | pass (not caught) | §8.3 token check |
| 6c | the same, excerpt also cut, temporal kept | pass (not caught) | §8.3 / Audit E |
| 6b | the same, temporal flag also cleared | E-PATTERN | — |
| 7 | R051 "c1 and not c2" → "c1 and c2" | pass (not caught) | L5 |
| 7b | R053 carried GDMA1 made exclusion and negated | E-PATTERN | — |
| 8 | R079 follows R063 (abnormal surveillance assigned to NST/BPP) | pass (not caught) | Audit B/D (never invent a producer) |
| 9 | R009 depends-on R110 (the "good" = WC reading promoted) | pass (not caught) | Audit B, §4 |

**Final confirmations:**
- every line is accounted for once;
- IDs are R001–R154, sequential in file order;
- group IDs are consistent and contiguous;
- every interpretation states its basis;
- relations carry their source basis;
- citations were verified by the checker;
- no ambiguity was silently resolved;
- §3 counts are the checker's;
- accepted inputs are unchanged (check-protected 0 problems; GBS/THY records pass).

## 12. Handoff

Independent review is to be done under K1b/REVIEW.md. K1b.3–K1b.8 stay queued until this batch is accepted. The TRACKER row is set to in-review, and the log records the submission.
