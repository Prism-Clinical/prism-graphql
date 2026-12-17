# K1b.2 — Gestational diabetes (`gestational-diabetes-care-plan.txt`)

Status requested: in-review (repair 1 of review F1–F5, see §13; repair 2 of the re-review F1 wording finding, see §14).

> **Record IDs changed in repair 1.** Sections 1–12 are the submission at `1afae8b` and use the submitted IDs (`GDM-R001`–`R154`) and counts, as does the [review](../../reviews/K1b/K1b.2.md). The repaired records use `GDM-R001`–`R088` and `GDM-R155`–`R221`. No submitted ID was reused for a different record. §13.2 gives the crosswalk, §13.9 the current counts, and §13.10 maps the affected tables of sections 1–12 to repaired IDs. Statements in sections 1–12 that the repair made untrue carry a *Superseded* note.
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
| 359–373 | analyzed | | PHARMACOTHERAPY | R138–R149 (12). *Superseded by repair 1: 359–366 analyzed, 367–368 excluded (rationale-evidence), 369–373 analyzed (§13.4).* |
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
  - 308, 314, 367, 368. *(367–368 are excluded in repair 1, §13.4.)*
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

*Superseded by repair 1 (§13.4): G33 is restored over a coverage partition that excludes 367–368.* G33 (metformin, 366–370) was planned and then removed. Lines 367–368 lie between its members and are analyzed but unrecorded, so the group would not be contiguous. Each of R146–R148 therefore carries "if insulin declined" (366) itself; R147's note states the rule (§5.1 rule 1). No condition was lost.

**`follows` (11).** *Superseded by repair 1 (§13.5): the R015 and R091 edges are removed; 6 remain.*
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

**M6 (observation).** The class lists (287–297) mix criteria with management. Each list is one definitional record with four readings. The management bullets are also separate records with a `modality` ambiguity (R106, R108, R109). *Repair 1 (§13.3): their dependencies and the R109 alternative hold only in the management or requirement reading and are now described in the ambiguity, not recorded.*

**M7 (borderline).** For the fronted "If postpartum OGTT normal, …; lifelong recommended" (268), §5.1 rule 1 carries the condition to R098. Rule 3 (open scope) is the alternative reading. §9 cannot record a reading without the condition when the record has only one condition, so that reading is reported here.

**M8 (observation).** "+" and "/" inside list items stay inside the condition or statement text. A slash between two findings in a decision gets a connective ambiguity (R048, R122). *Superseded in part by repair 1 (§13.7): the first sentence was wrong for R137, where the slash joins two findings in a list item; they are now two conditions. M8 now reads as in §13.7.*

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

## 13. Repair 1 (2026-12-17): review F1–F5

The [review](../../reviews/K1b/K1b.2.md) at `5ca4fb47` requested changes on five blocking findings. The repair was claimed at `12ce1e9`. Its baseline is review commit `5ca4fb47f1d4595d33cddf0ca947ffc9733e1200`, and the submitted records are those of `1afae8b`. The method, source, K1a, protocol, schema, checker and method-lock hashes are unchanged. The review's accepted decisions are not reopened: M3 (aggregate, count and percentage criteria as single conditions), the R098 fronted-condition scope, R138 as a restatement, and the class-timing and procedure-code source observations. This section uses repaired IDs and gives submitted IDs as "old R0nn" where helpful.

### 13.1 Reproduction against the submitted records (`1afae8b`)

The scratch generator regenerated the submitted records file byte-identically before any edit (`cmp` equal). It was then queried:

| Finding | Submitted behaviour (old IDs) | Correction |
|---|---|---|
| F1 | R106, R108 and R109 each carry a `modality` ambiguity whose second reading is "a criterion of the class only, not a separate requirement". All three nonetheless record `depends-on` both class producers (R035/R105, R036/R107), and R109 records `alternative-to` R108. Their ambiguity text says "Conditions and relations are the same in both readings". `dependent-decisions` (3) and `alternative-recommendations` (2) were derived from those edges. | Keep only relations common to every reading (§7.17, §9). Describe the rest in the ambiguity. Apply the same test to the counseling readings (§13.3). |
| F2 | R146–R148 (366, 369, 370) split one list but have no group. 359–373 is one analyzed segment. A temporary copy with G33 (shared 366 "if insulin declined") gave `E-GROUP` "member citations are not one contiguous block". Partitioning the segment into analyzed 359–366, excluded 367–368 and analyzed 369–373 then passed. | Restore G33 over that partition (§13.4). |
| F3 | R097 and R098 have one condition, "postpartum OGTT normal" (268). Each records `depends-on` R093/R151 (the Normal category) and `follows` R091 (the OGTT), so `conditional-follow-up` is derived from the same input as `dependent-decisions`. | Remove the `follows` edges. Audit every other record with both edge types (§13.5). |
| F4 | R089 records "Breastfeeding initiation and support." (250) as one instructed action with the Schedule Days 273 timing. R090 (252) refines it. | Split into two grouped records. Re-decide the timing and R090's refinement (§13.6). |
| F5 | R137 c5 is "preeclampsia/severe hypertension" (357): two findings in one prerequisite. The enumeration readings use c5 whole. | Two conditions, with the inner connective kept open inside the existing structural ambiguity (§13.7). |

### 13.2 ID crosswalk (old → new)

IDs must increase in file order, and retired IDs are not reused (schema). The F4 split inserts a record at line 250, so no submitted ID from R089 on can keep its place. Each record from R089 on therefore takes a fresh ID from R155, one above the submitted maximum (R154). F4 is the only finding that adds a record, and no other repair changes the number or order of records. As in K1b.1 repair 1, the split record gets two fresh IDs. Its old ID R089 is retired and not given to either half.

| Old | New |
|---|---|
| R001–R088 | R001–R088 (unchanged) |
| R089 | R155 (initiation) + R156 (support) |
| R090–R154 | R157–R221 (old + 67) |

**Verification** (`compare.py`, a scratch script):
- **Coverage of IDs.** 154 old IDs map to 155 new ones. 66 IDs are retired (R089–R154), and no old ID names a different record.
- **References.** No relation targets a missing ID (0 orphans). No text field (statement, note, ambiguity, group note) names a GDM record ID, so no prose needed translating.
- **Same content.** Each surviving record was compared field by field with its submitted counterpart, with old relation targets mapped through the crosswalk. 136 are identical apart from the ID. The 17 that differ are listed in §13.8. The old R089 is the split.

### 13.3 F1: reading-dependent decisions and relationships

**Rule applied.** Relations, action timing and analyst patterns are common to all readings (§7.17). A relation that holds in only one reading is described in the ambiguity, not recorded (§9). A classification criterion is not a downstream decision (§7.7). A criterion does not depend on the class it helps produce. An alternative exists only where the source offers alternative actions (§7.13). For each record below, every reading was enumerated, and each relation was kept only if it holds in all of them.

| Record (old) | Reading | What the record is in that reading | Relations supported in that reading | Recorded (common to all readings) | Described in the ambiguity only | Definitive-count change |
|---|---|---|---|---|---|---|
| R173 (R106), 290 | management | a statement for patients in GDMA1 | `depends-on` R035, R172 (GDMA1 at 180, 287–291) | none | `depends-on` R035, R172 | dependent-decisions −1 |
| | criterion | one input to the GDMA1 classification (R172 c4, c5); no separate requirement | none | | | |
| R175 (R108), 296 | requirement | insulin for patients in GDMA2; the bullet offers two agents | `depends-on` R036, R174; target of R176's `alternative-to` | none | both | dependent-decisions −1, alternative-recommendations −1 |
| | criterion | one input to the GDMA2 classification (R174 c4) | none | | | |
| R176 (R109), 296 | requirement | oral agents for patients in GDMA2 | `depends-on` R036, R174; `alternative-to` R175 | none | all three | dependent-decisions −1, alternative-recommendations −1 |
| | criterion | one input to the GDMA2 classification (R174 c5) | none | | | |
| R167 (R100), 275 | counseling | content of the counseling for prediabetes (R166, 273) | `depends-on` R161, R219 (c3 is the counseling's own population); `refines` R166 | `depends-on` R161, R219 | `refines` R166 | none |
| | direct | consider metformin, BMI ≥35, prediabetes | `depends-on` R161, R219 | | | |
| R168 (R101), 275 | counseling | content of the same counseling | `depends-on` R161, R219 (c1, and the counseling's population); `refines` R166 | `depends-on` R161, R219 | `refines` R166; `refines` R013; `repeated-assessment` | repeated-assessment −1 |
| | direct | annual screening for prediabetes | `depends-on` R161, R219; `refines` R013 (132, lifelong screening every 1–3 years); recurring assessment (§7.11) | | | |
| R170 (R103), 282 | counseling | content of preconception counseling (R169, 280) | `refines` R169 | none | `refines` R169 | none |
| | direct | optimize weight and metabolic health | none | | | |
| R171 (R104), 282 | counseling | content of counseling for future pregnancies; the Description names no diagnosis, so the counseling does not use the T2DM category as its input (as THY-R183) | `refines` R169 | none | `refines` R169; `depends-on` R162, R220 | dependent-decisions −1 |
| | direct | HbA1c target for patients with T2DM | `depends-on` R162, R220 (T2DM at 260, 378) | | | |

**Why R167 and R168 keep their dependencies and R171 does not.** The INT-018 Description restricts the counseling itself: "Diabetes prevention counseling for prediabetes" (273). Under the counseling reading the item is delivered only within counseling for prediabetes. Under the direct reading it applies to the same population. Prediabetes is an input in both readings, and the counseling record R166 (old R099) already depends on the same producers. The INT-019 Description, "Preconception counseling for future pregnancies" (280), names no diagnosis. "If T2DM diagnosed" in R171 is part of the content under the counseling reading, as "TRAb-positive" was in THY-R183 (accepted K1b.1 repair 2). Under the direct reading it is the requirement's own trigger.

**Statements and notes.** The R175 and R176 statements said "(alternatives: …)" and "alternative to insulin", which asserted the requirement reading. They now quote the bullet: "GDMA2: requires insulin (bullet: 'Requires insulin or oral hypoglycemic agents')." and the same for oral agents. *Superseded by repair 2 (§14): that wording still asserted each agent on its own, and the descriptions' "preceding record" did not name R174. The statements now label the term each record tracks inside the intact bullet.* Each ambiguity description now states which relations hold in which reading. The submitted sentences "Conditions and relations are the same in both readings" and "Conditions, timing and relations are the same in both readings" are removed. The heading conditions "GDMA1" and "GDMA2" stay, because §5.3 inherits them whatever the reading.

**Whole-batch search.** Each of the following was checked for the same defect:
- **Ambiguity kinds.** Every record with a `modality`, `reference` or classification-versus-management ambiguity: R009, R072, R167, R168, R170, R171, R172–R176, R186, R215.
- **Relation types.** Every `alternative-to`, `follows` and `depends-on` edge on a record that has a structural ambiguity.
- **Statements.** Every statement that names an alternative.

Results:
- **R172 and R174 (the class lists).** Their relations hold in all four readings:
  - R172 `depends-on` R021 comes from c1, which every reading uses.
  - The `shares-evidence-with` link uses fasting and 2-hour values: R172 c2–c3 and R174 c1–c2. Every reading uses them too.
  - Both `refines` (to R035, R036) concern the record as a whole.
- **R009 and R072.** Their reading-dependent dependencies were already described rather than recorded (submission §4).
- **R186 (old R119).** The baseline-scan incompatibility was already described.
- **R215 (old R148).** The start-frequency incompatibility was already described.
- **Other alternatives.** All are in records with no ambiguity about whether an action exists: G10, G13, G18 and G32 (R206–R210).
- **Structural records.** Every relation on the 12 structural records uses conditions common to all of their readings. R204 c2 is the one input of a `follows` edge, and every reading uses it.
- **Optional conditions.** No relation rests on a condition used only in some readings. The six such conditions (R072 c2, R172 c4–c5, R174 c4–c5, R221 c2) are the inputs of no relation.

No further instance was found.

**Unchanged.** All other class dependencies, including the 19 consumers of GDMA1 and the 48 of GDMA2.

### 13.4 F2: the metformin group

**Reproduction of the reviewer's solution** (temporary copy, checker unchanged):
- **Group on the submitted coverage.** Adding G33 (shared 366 "if insulin declined") to R146–R148 with 359–373 still analyzed gives `E-GROUP`: member citations are not one contiguous block.
- **Partitioned coverage.** Splitting the segment into analyzed 359–366, excluded 367–368 and analyzed 369–373 passes. Groups go from 33 to 34 here, and to 35 with F4's G35.

**Lines 367–368, re-read.** Neither contains an active requirement:
- **367** "- Crosses placenta (cord levels = maternal levels)" states a drug property. Line 360 states the opposite for insulin beside "preferred" ("preferred - does not cross placenta"), a clause the submission already classed as rationale (§2).
- **368** "- 50% will require supplemental insulin" is an outcome statistic. "require" there states an outcome, not an instruction (§2).

Both are justification or outcome data with no condition or action. The segment is excluded as `rationale-evidence` (§3). `background` is the other candidate, and the reviewer named it. `rationale-evidence` was chosen because §3 lists "outcome data" and "justification prose" under it. That describes 368 exactly, and 367 is the counterpart of line 360's rationale clause. Either reason is an exclusion, and the choice changes no record.

**Group G33** ("lines 366-370: alternative metformin and its bullets (367-368 excluded)"):

| Member (old) | Line | Shared guard 366 "if insulin declined" | Other content, unchanged |
|---|---|---|---|
| R213 (R146) | 366 | c1, indication, its own condition | permitted; `restates` R046 |
| R214 (R147) | 369 | c1, indication, carried by §5.1 rule 1 | prohibited; `enumeration` ambiguity over preeclampsia / hypertension / IUGR risk, c1 in both readings; `refines` R048 |
| R215 (R148) | 370 | c1, indication, carried | `reference` ambiguity on the start frequency (197–198 vs 370), unchanged; `refines` R046 |

**Checks.**
- **Guard.** Every member carries the shared guard. It is positive: no `not` in any logic or reading.
- **Gap.** The citation gap between R213 and R214 consists only of the excluded 367–368 (365 is blank and belongs to the analyzed 359–366).
- **Unchanged.** No condition, precedence or eligibility rule was added. The R213 note now names the exclusion.
- **Coverage.** The checker verifies that every line is covered exactly once: 18 segments, 289 analyzed lines and 131 excluded (was 16 segments, 291 and 129).

**Other lists audited for the same defect.** A list whose lead line is itself a record and whose bullets become separate records is grouped:
- 287–291 (G24), 294–297 (G25), 360–364 (G32), now 366–370 (G33), and 375–378 (G34).

The rest are not cases of this defect:
- **Lead line is one definitional record.** Its bullets are that record's conditions, so nothing is split: 301–304, 306–308, 310–314, 319–322, 353–357 and 369.
- **Bullets under a heading.** Each bullet is its own requirement, and the heading supplies inherited conditions (§5.3). These are 325–331, 333–336 and 338–342. They are grouped only where one bullet gives two or more records (G26–G30), as in the submission.
- **Separate sentences.** Line 238 has four sentences with one record each, so it needs no group. Line 245's sentences are grouped one sentence at a time (G16–G19).
- **Instructions fields.** Those split at semicolons are grouped (G04–G23).

No other ungrouped split was found.

**Submission statement superseded.** §6's "G33 was planned and then removed …" and the §2 row for 359–373 are marked as superseded in place.

### 13.5 F3: one decision input, one edge

**Correction.** R164 and R165 (old R097, R098) lose `follows` R158 (old R091) and with it `conditional-follow-up`. Their sole condition is the Normal category, so they keep `depends-on` R160 and R218 (old R093, R151). Each gains a note giving the reason (§7.10 excludes consuming another requirement's classification). The following are unchanged:
- the screening actions and their timings ("every 1-3 years for minimum 10 years"; "lifelong");
- the modalities (instructed; recommended);
- the fronted-condition treatment and M7;
- `repeated-assessment`, G21 and R165 `refines` R164.

**Every record with both `depends-on` and `follows` in the submission**, tested with the four questions (consumes a classification? independently consumes a raw result? separate inputs? source supports both?):

| Record (old) | Condition(s) | Classification consumed | Raw result or outcome consumed independently | Decision |
|---|---|---|---|---|
| R019 (148) | c1 "screening positive" | yes: the result read against the threshold stated at 143 (R017) | no: "positive" is that reading; no other result condition | **remove** `follows` R015; keep `depends-on` R017 |
| R020 (151) | c1 "screening positive" (carried) | yes, as R019 | no | **remove** `follows` R015 |
| R021 (151) | c1 ">=2 abnormal values (FPG>=95, …)"; c2 "screening positive" | c2: yes (R017) | c1: yes, the values of the diagnostic OGTT (R019); its thresholds are stated in c1 itself, not by another record | **keep** `follows` R019 and `depends-on` R017 (separate inputs, c1 and c2); **remove** `follows` R015 (c2 again) |
| R049 (200) | c1 "inadequate"; c2 "GDMA2"; c3 "insulin declined" | c2: yes (R036, R174) | c1: yes, the course of the metformin therapy (R046); no record defines "inadequate" (omission R050) | **keep both**: separate inputs |
| R097/R098 → R164/R165 (268) | c1 "postpartum OGTT normal" | yes (R093, R151) | no | **remove** `follows` (F3) |

**R019–R021 are an additional instance found by this audit.** They have the same structure as the finding. INT-001's Instructions state the threshold that decides the INT-001 test, and INT-016's state the categories that decide the INT-016 test. Line 148 uses the outcome of that threshold ("screening positive"), as line 268 uses the Normal category. The source does not state the comparison (omission R018, unchanged), but that does not create a second input. The other way round was considered: keep `follows` R015 and drop `depends-on` R017. It was rejected because that would treat line 143's threshold as no rule at all, unlike line 260's categories. R021 remains the positive control. Its diagnostic values are a separate input from the earlier screen, so it keeps a `follows` edge and `conditional-follow-up`.

**Records with `follows` only** were re-read as well, and kept:
- R035, R036 → R034: the percentage is the output of the calculation action, and no category record produces it.
- R079, R204 → R198: the course of the in-hospital optimization.

**Result.** `follows` 11 → 6, on 6 consumer records. `conditional-follow-up` 10 → 6: R021, R035, R036, R049, R079, R204.

### 13.6 F4: breastfeeding initiation and support

**Split.** Line 250, "Breastfeeding initiation and support", names two independently meaningful actions (§2, §5.1), as in K1b.1 F1:

| New | Statement | Citation | Modality, provenance | Conditions | Group |
|---|---|---|---|---|---|
| R155 | "Breastfeeding initiation." | 250 "Breastfeeding initiation" | instructed, explicit | none (the entry states no population) | G35 (no shared condition) |
| R156 | "Breastfeeding support." | 250 "support" | instructed, explicit | none | G35 |

No actor, deadline, content or instruction was added. The R156 note says that the source names no actor and no content for the support beyond line 252.

**Timing.** INT-015 has one "Schedule Days: 273" field (251) for a Description that names both actions. The words do not say whether the schedule times both actions or only one. That leaves three readings: both, initiation only, support only. Action timing is common to all readings (§7.17), and no action is timed in every reading. So neither record carries `actionTiming`. Each carries a non-structural `qualifier-scope` ambiguity that quotes the field and lists the three readings (as the goal Target Days in K1b.1 repair 1). The schedule is therefore described, not dropped. Line 251 is no longer cited by an action timing. `temporal-conditions` goes 105 → 104, because the old R089 had it through this timing.

**R157 (old R090), "Encourage early and frequent breastfeeding" (252).** This is one encouragement action. "early" and "frequent" are its parameters and are not split. It now `refines` each split action through a different word, and each relation note names the word:
- **R155:** "early" concerns when breastfeeding begins, which is the initiation.
- **R156:** "frequent" concerns breastfeeding once it has begun, which the support action covers.

The link was not copied to both by default. Each target has its own word in the instruction. The rationale "reduces neonatal hypoglycemia; may reduce maternal T2DM risk" stays unrecorded (§2), as before.

**Bounded second pass over compound Descriptions and noun phrases joined by "and".**

| Line | Text | Decision |
|---|---|---|
| 89 | "Achieve glycemic control meeting ACOG/ADA targets" | one action; the Target Value items are its parameters |
| 96 | "Classify GDM as GDMA1 or GDMA2 …" | one classification action; "or" names its two outcomes |
| 117, 236 | "… by GDM class and control status", "… based on GDM class and control" | one action; "and" joins the bases of the decision |
| 156 | "Medical nutrition therapy initiation within 1 week of diagnosis" | one action |
| 250 | "Breastfeeding initiation and support" | **split** (F4) |
| 252 | "Encourage early and frequent breastfeeding" | one action with two parameters |
| 282 | "optimize weight and metabolic health" | one verb with two objects. It is kept as one action, as THY-R165 kept "Check TSH and free T4" (borderline, submission Audit A) |
| 290 | "Managed with MNT + exercise" | one management regimen inside a condition. The "+" is a stated conjunction and leaves no connective open |
| 159, 173, 215 | "3 meals + 2-3 snacks", "Fasting + 1-2 hr post each meal", "weekly NST + weekly modified BPP" | parameters of one plan, one schedule and one stated option |

The other Descriptions (goals 103, 110, 124, 131; entries 140, 148, 164, 171, 178, 185, 195, 205, 212, 220, 228, 243, 257, 265, 273, 280) each name one action. No other combined action was found.

### 13.7 F5: the nested prerequisite in R204 (old R137)

**Conditions.** "Preeclampsia/severe hypertension" (357) names two distinct findings. They are not alternative values of one attribute (§5.2), so they become:
- **c5** "preeclampsia", cited at 357 "Preeclampsia";
- **c6** "severe hypertension", cited at 357 "severe hypertension".

Both are prerequisites ("reserved for", §6.1). Both are positive. "severe" is written inside the second finding and stays with it.

**Readings.** There is still one structural ambiguity, the existing `enumeration`, now with four readings. The outer list (§6.4, no connective) and the slash (either connective, as R048 at 200 and R189 at 334) are independent in the words. All four combinations therefore follow from the source, and none is added on clinical grounds:

| Reading | Logic |
|---|---|
| any listed reason; last item: either finding | `c1 and (c2 or c3 or c4 or (c5 or c6))` |
| any listed reason; last item: both findings | `c1 and (c2 or c3 or c4 or (c5 and c6))` |
| the listed reasons together; last item: either finding | `c1 and c2 and c3 and c4 and (c5 or c6)` |
| the listed reasons together; last item: both findings | `c1 and c2 and c3 and c4 and (c5 and c6)` |

Each reading:
- uses every condition exactly once;
- keeps the inner pair grouped explicitly;
- keeps the delivery window c1 "34-36 6/7 weeks" (temporal, point-of-care) and the other three prerequisites.

The relations are unchanged and independent of the ambiguity:
- `refines` R079;
- `follows` R198, whose input c2 every reading uses.

The modality "recommended" with cue "reserved for" is unchanged. No slash reading is chosen, and no second structural ambiguity is added. The patterns are unchanged and certain in all four readings: conjunctions-alternatives, required-prerequisites, temporal-conditions, conditional-follow-up.

**M8, reconciled.** M8 now reads:
- "+" and "/" stay inside the text when they join values of one attribute, parameters of one action, units, named bodies or named tests.
- A slash between two findings in a decision splits them into separate conditions. Its connective stays open as a structural ambiguity (R048, R189), nested inside an outer list's readings where there is one (R204).

**Slash audit across the batch.**

| Lines | Text | Kind | Treatment |
|---|---|---|---|
| 357 | "Preeclampsia/severe hypertension" | two patient findings | split; inner connective open (above) |
| 200 | "preeclampsia/IUGR risk" (R048) | two patient findings | split with `connective` ambiguity (submission, unchanged) |
| 334 | "renal/vascular disease" (R189) | two patient findings | split with `connective` ambiguity (submission, unchanged) |
| 295 | "AND/OR" (R174) | a connective the source states | inclusive `or` (M5) |
| 207, 223, 335, 340 | "NST/BPP" (R052, R063, R190, R194) | named tests inside the action, not a decision input | kept as action content (borderline, §13.11). Line 215 offers NST, BPP or both together as options, so the bare slash is not split into alternative actions |
| 187, 363 | "50% basal/50% prandial" | dose division of one regimen | action content |
| 166 | "5 days/wk" | unit | action content |
| 289, 295, 303, 321, 376–378 | "mg/dL" | units | inside the condition |
| 89, 100, 128, 174, 261 | "ACOG/ADA", "ACOG/SMFM" | named bodies (Description or Guideline field) | not decision inputs |

No other slash joins two findings in a condition.

### 13.8 Records changed (repaired IDs; submitted ID in brackets)

| Record | Finding | What changed |
|---|---|---|
| R019 (R019), R020 (R020) | F3 audit | `follows` R015 removed (and `conditional-follow-up`); R019 note rewritten |
| R021 (R021) | F3 audit | `follows` R015 removed; `follows` R019 and `depends-on` R017 kept; note names the two inputs |
| R155, R156 (R089) | F4 | split; G35; `qualifier-scope` ambiguity on the schedule; no action timing |
| R157 (R090) | F4 | `refines` R089 → `refines` R155 ("early") and R156 ("frequent"), with notes; note |
| R164 (R097), R165 (R098) | F3 | `follows` R158 removed (and `conditional-follow-up`); note |
| R167 (R100) | F1 audit | `refines` R166 removed; ambiguity description |
| R168 (R101) | F1 audit | `refines` R166 and R013 removed; `repeated-assessment` removed; ambiguity description |
| R170 (R103) | F1 audit | `refines` R169 removed; ambiguity description |
| R171 (R104) | F1 | `depends-on` R162, R220 and `refines` R169 removed (and `dependent-decisions`); ambiguity description |
| R173 (R106) | F1 | `depends-on` R035, R172 removed (and `dependent-decisions`); ambiguity description |
| R175 (R108) | F1 | `depends-on` R036, R174 removed (and `dependent-decisions`, `alternative-recommendations`); statement, note and ambiguity description |
| R176 (R109) | F1 | `alternative-to` R175 and `depends-on` R036, R174 removed (and both patterns); statement and ambiguity description |
| R204 (R137) | F5 | c5 split into c5, c6; four readings; ambiguity description; note |
| R213 (R146) | F2 | group G33; note |
| R214 (R147), R215 (R148) | F2 | group G33 |

**Relations.** 19 edges were removed. R157 → old R089 was replaced by 2 edges, one to each split record. Net change: 383 → 365.

- **Removed** (19):
  - `depends-on` (8): R171 → R162, R220; R173 → R035, R172; R175 → R036, R174; R176 → R036, R174.
  - `follows` (5): R019, R020, R021 → R015; R164, R165 → R158.
  - `alternative-to` (1): R176 → R175.
  - `refines` (5): R167, R168 → R166; R168 → R013; R170, R171 → R169.
- **Added** (2): `refines` R157 → R155 and R157 → R156, replacing `refines` → old R089.

**Unchanged.** Every other record is identical apart from its ID and its relation targets mapped through the crosswalk (136 records).

### 13.9 Current counts (repaired records)

Checker summary, verbatim:

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/gestational-diabetes-care-plan.json: 155 records (139 not restating), 278 conditions, 35 groups, 7 records with modalitySource
  record provenance: {'explicit': 148, 'interpretation': 1, 'unstated-clinical': 6}
  condition provenance: {'explicit': 223, 'interpretation': 55}
  patterns (records, certain): {'alternative-recommendations': 16, 'completion-of-earlier-actions': 8, 'conditional-follow-up': 6, 'conjunctions-alternatives': 74, 'dependent-decisions': 77, 'exclusions-contraindications': 5, 'missing-source-information': 6, 'mixed-evidence-scope': 2, 'multiple-indications': 8, 'other': 45, 'provider-judgment': 7, 'repeated-assessment': 36, 'required-prerequisites': 4, 'shared-evidence': 12, 'temporal-conditions': 104}
  reading-dependent patterns (records): {'conjunctions-alternatives': 3, 'exclusions-contraindications': 2, 'multiple-indications': 5}
  ambiguities by kind: {'connective (structural)': 2, 'enumeration (structural)': 8, 'modality': 7, 'qualifier-scope': 7, 'qualifier-scope (structural)': 1, 'reference': 3, 'reference (structural)': 1, 'temporal-anchor': 6}
RESULT: pass (0 problems)
```

| Measure | Submitted | Repaired | Explanation |
|---|---|---|---|
| Records | 154 | 155 | + 1: R089 split into two (F4) |
| Distinct (not restating) | 138 | 139 | + 1 split |
| Restating records | 16 | 16 | R057, R183, R187, R188, R194–R197, R199, R200, R202, R205, R208, R212, R213, R217 (crosswalk of the submitted list) |
| Conditions (all readings / some only) | 277 (271 / 6) | 278 (272 / 6) | + 1: R204 c6 (F5). Some-only: R072 c2, R172 c4–c5, R174 c4–c5, R221 c2 (unchanged) |
| Condition provenance explicit / interpretation | 222 / 55 | 223 / 55 | R204 c6 explicit |
| Record provenance explicit / interpretation / unstated-clinical | 147 / 1 / 6 | 148 / 1 / 6 | R155 and R156 explicit (old R089 was one); interpretation R037 |
| Groups / with shared conditions | 33 / 17 | 35 / 18 | G33 (shared 366) and G35 (none) added |
| Coverage | 16 segments; 291 analyzed, 129 excluded lines | 18 segments; 289 analyzed, 131 excluded | 359–373 partitioned (F2) |
| Modality | instructed 112 | instructed 113 | the split; all others unchanged (definitional 11, permitted 8, unspecified 6, not-required 5, recommended 4, prohibited 3, required 3, discouraged 2) |
| `actionTiming` records | 56 | 55 | the Schedule Days 273 of old R089 is now described, not attached (F4) |
| dependent-decisions | 81 | 77 | R171, R173, R175, R176 (F1) |
| conditional-follow-up | 10 | 6 | R019, R020, R164, R165 (F3 and its audit); now R021, R035, R036, R049, R079, R204 |
| alternative-recommendations | 18 | 16 | R175, R176 (F1) |
| repeated-assessment | 37 | 36 | R168 (F1 audit: direct reading only) |
| temporal-conditions | 105 | 104 | old R089 (F4 timing) |
| conjunctions 74, other 45, shared-evidence 12, completion 8, multiple-indications 8, provider-judgment 7, missing-source 6, exclusions 5, prerequisites 4, mixed-scope 2 | — | unchanged | — |
| Reading-dependent | multiple-indications 5, conjunctions 3, exclusions 2 | unchanged | R037, R072, R172, R177, R180, R185, R221 |
| Ambiguity records / entries | 29 / 33 | 31 / 35 | + R155, R156 `qualifier-scope` (non-structural). Structural 12 unchanged (enumeration 8, connective 2, qualifier-scope 1, reference 1); R204 now has four readings |
| Omissions | 6 | 6 | R018, R038, R050, R066, R070, R178 (old R111) |
| Relations (edges) | refines 103, depends-on 210, about 22, restates 17, follows 11, alternative-to 10, shares-evidence-with 9, exception-to 1, conflicts-with 0 (383) | refines 99, depends-on 202, about 22, restates 17, follows 6, alternative-to 9, shares-evidence-with 9, exception-to 1, conflicts-with 0 (365) | §13.8 |
| Records in relations | depends-on 81 consumers → 16 producers; follows 10 → 6; alternative-to 18 participants | depends-on 77 → 14; follows 6 → 4; alternative-to 16 | edge counts and record counts differ because one record can have several edges |

**Dependency producers (consumers each):**
- **Classes.** GDMA1 R035/R172 19 each (was 20); GDMA2 R036/R174 48 each (was 50).
- **Control categories.** Well-Controlled R177 16; Suboptimally Controlled R179 3; Poorly Controlled R062/R180 16 each.
- **Postpartum categories.** Normal R160/R218 2 each; Prediabetes R161/R219 4 each. T2DM R162/R220 now has no recorded consumer (was 1, old R104), and that dependency is described in R171.
- **Other.** Screening threshold R017 3; diagnosis R021 2.

**Shared evidence (unchanged pairs).** R035–R036, R172–R174, R177–R179, R160–R161–R162 and R218–R219–R220.

### 13.10 Tables of sections 1–12 in repaired IDs

**§2 segment-to-record mapping:**

| Lines | Records |
|---|---|
| 87–136 | R001–R014 (14) |
| 137–284 | R015–R088, R155–R171 (91; was 90) |
| 285–291 | R172–R173 (2) |
| 294–297 | R174–R176 (3) |
| 300–315 | R177–R180 (4) |
| 316–323 | R181–R182 (2) |
| 324–343 | R183–R198 (16) |
| 344–358 | R199–R204 (6) |
| 359–366 | R205–R213 (9) |
| 367–368 | excluded, `rationale-evidence` |
| 369–373 | R214–R216 (3) |
| 374–381 | R217–R221 (5) |

**Other submission tables:**
- **§2 uncited analyzed lines.** 367–368 are now excluded. Line 251 ("Schedule Days: 273") is now uncited; its value is quoted in the R155 and R156 ambiguities.
- **§4 ambiguities.** Rows map through the crosswalk, with these changes:
  - R167, R168, R170 and R171 (old R100–R104) now describe the reading-dependent relations (§13.3).
  - R173, R175 and R176 likewise.
  - R204 has four readings.
  - New rows R155 and R156: `qualifier-scope`, non-structural, readings "times both / initiation only / support only".
- **§5 refinements.** Under the crosswalk, with these changes:
  - R157 refines R155 and R156.
  - The refinements of R167, R168 (to R166 and R013), R170 and R171 are removed.
  - Restatements are unchanged.
- **§6 groups.** G01–G19 are unchanged. G20–G32 and G34 have their members +67. G33 is R213–R215 (shared 366), and G35 is R155–R156.
- **§6 other relations.**
  - `follows` as in §13.5.
  - `alternative-to`: R041 → R040, R043 → R042, R056 → R055, R059 and R060 → R058, R086 → R085, R207 → R206, R209 and R210 → R208.
  - `exception-to`: R185 → R183.
- **§7 omissions.** Same statements: R018, R038, R050, R066, R070 and R178 (old R111).
- **§8.2 Audit B dependency table.** These rows change:
  - R173 (GDMA1), R175 and R176 (GDMA2) and R171 (T2DM) are no longer recorded consumers.
  - R019–R021 → R017 is unchanged.
  - R164/R165 → R160/R218 remain the Normal consumers.

### 13.11 Verification

Run from the repository root. `$K` = `docs/superpowers/records/pathway-language/composition`. Python 3 with `-I`.

| Check | Command | Result |
|---|---|---|
| Corpus hashes | `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; `RESULT: pass (0 problems)` |
| Repaired records | `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/gestational-diabetes-care-plan.json` | `RESULT: pass (0 problems)`; summary in §13.9 |
| Accepted records | same command on `GBS-Pregnancy-Care-Plan.json` and `hyperthyroidism-pregnancy-structured.json` | both `RESULT: pass (0 problems)`; neither file is in the change set |
| Checker self-test | `… check-records.py --self-test` | `self-test: 89/89 controls behaved as intended` |
| Positive and negative controls | `python3 -I $K/K1b/check-batches.py --controls <repaired records>` | all 8 behaved as intended: positive copy passes; E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP (with E-PATTERN), E-CUE caught |
| Batch pack and dispatcher | `python3 -I $K/K1b/check-batches.py`; `--next` | 0 errors; `review K1b.2` |
| Change scope | `python3 -I $K/K1b/check-batches.py --scope K1b.2 5ca4fb47f1d4595d33cddf0ca947ffc9733e1200 HEAD` | 0 errors; 3 files (records, this artifact, batch tracker); run on the repair commit |
| Composition pack | `python3 $K/check-pack.py` | 0 errors |
| Protected inputs | `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean; PASS (run on the repair commit) |
| Independent assertions | `assert_r1.py` (scratch): 40 assertion statements (some in loops) for F1–F5, written from the source lines and the protocol, not from the generator | repaired records: all hold |
| Machine comparison | `compare.py` (scratch), submitted file at `1afae8b` against the repaired file | as §13.2 and §13.8; no unlisted difference |

**Targeted fault checks.** Each fault was applied to a temporary copy of the repaired records and run through the unchanged checker and `assert_r1.py`. "Consistent" means that the derived patterns were also updated, so the checker sees a self-consistent file.

| Fault | Mutation | Checker | Detected by |
|---|---|---|---|
| F1 | R173 `depends-on` R035 restored, pattern not updated | `E-PATTERN` | checker; assertion "reading-dependent class dependency" |
| F1 | same, consistent (R035 and R172, `dependent-decisions`) | **pass** (not caught) | assertion; §13.3 audit |
| F1 | R176 `alternative-to` R175 restored, consistent | **pass** (not caught) | assertion "reading-dependent alternative"; §13.3 |
| F1 | R167 prediabetes `depends-on` removed, consistent | **pass** (not caught) | assertion "lost the prediabetes dependency common to both readings"; §13.3 |
| F2 | G33 removed from the declaration and its members | **pass** (not caught) | assertion "G33 missing"; §13.4 list audit |
| F2 | 359–373 restored as one analyzed segment, G33 kept | `E-GROUP` | checker; assertion "coverage partition" |
| F2 | declined-insulin guard removed from R215 | `E-GROUP` | checker; assertion "lacks the positive declined-insulin guard" |
| F3 | R164 `follows` R158 restored, consistent | **pass** (not caught) | assertion "counts the Normal category twice"; §13.5 |
| F3 | R021 `follows` R019 removed (positive control), consistent | **pass** (not caught) | assertion "lost its raw-result follow-up"; §13.5 |
| F4 | initiation and support recombined, G35 dropped, R157 adjusted | **pass** (not caught) | assertions "split statements", "not grouped", "refinements wrong"; §13.6 |
| F4 | recombined but G35 kept (one member) | `E-GROUP` | checker; assertions |
| F4 | "Schedule Days: 273" attached to R156, consistent | **pass** (not caught) | assertion "carries the open-scope schedule"; §13.6 |
| F4 | R157's "early" refinement retargeted to R156 (duplicate edge) | `E-REF` (duplicate relation) | checker; assertion |
| F4 | R157's two targets swapped (no duplicate) | **pass** (not caught) | assertion "refinements wrong" (each note names its word) |
| F5 | c5 and c6 recombined into "preeclampsia/severe hypertension", two readings | **pass** (not caught) | assertions on condition count, findings, citations and readings; §13.7 |
| F5 | the "any; both findings" reading removed | **pass** (not caught) | assertion "readings" |
| F5 | inner connective flattened in reading 2 (`… or c5 or c6`) | **pass** (not caught) | assertion "readings" |
| F5 | inner connective reversed in reading 1 (duplicates reading 2) | `E-AMBIG` | checker; assertion |
| F5 | c6 prerequisite → indication | **pass** (not caught) | assertion "prerequisite roles" |
| F5 | delivery window c1 removed, pattern kept | `E-PATTERN` | checker; assertions |
| F5 | same, `temporal-conditions` also removed | **pass** (not caught) | assertions "delivery window", "readings" |

**What the checker can and cannot catch.** It caught 7 of the 21 mutations, each time through a structural side effect: a pattern left unsupported, a group with one member or a gap, a duplicate edge, or duplicate readings. It does not judge:
- whether a relation holds in every reading;
- whether two edges count one input;
- whether a list should be grouped;
- whether an action is compound;
- whether a schedule's scope is open;
- whether a slash hides two findings.

Those need the semantic audits of §§13.3–13.7, and the assertions only replay those audits. No checker rule was added. The temporary copies were deleted, and the commit contains only the records file, this artifact and the batch tracker.

**Other confirmations.**
- **Numbers.** Every comparator, number, unit and window in the changed records equals its excerpt: R204 c1 "34-36 6/7 weeks", c5 and c6 (lowercased only), and the R164/R165 timings, which are unchanged.
- **Polarity.** No guard changed polarity.
- **Readings.** No reading was promoted to a definitive relation, and the reading-dependent pattern counts are unchanged.

### 13.12 Source grounding of each assertion added in this repair

| Assertion (record) | Source | Kind |
|---|---|---|
| "screening positive" is read against the threshold stated at line 143 (R019, R021) | 143 "threshold 130-140 mg/dL per institution"; 148 "if screening positive" | explicit wording; the link is the submitted, reviewed R017 dependency |
| "normal" is defined at 260 and 376 (R164, R165) | 260 "Normal: FPG <100 AND 2hr <140"; 376 "Normal: FPG <100 mg/dL AND 2-hr <140 mg/dL" | explicit |
| one Schedule Days field for a Description naming two actions (R155, R156) | 250 "Breastfeeding initiation and support"; 251 "Schedule Days: 273" | explicit; the open scope is the reading question, not a fact |
| no actor and no support content beyond line 252 (R156) | 248–253 | absence, checked by reading the entry |
| "early" → initiation; "frequent" → support (R157) | 250, 252 "Encourage early and frequent breastfeeding" | interpretation, stated as the basis of each `refines` (§13.13) |
| the INT-018 counseling is for prediabetes (R167, R168) | 273 "Diabetes prevention counseling for prediabetes" | explicit |
| Prediabetes defined at 260 and 377; T2DM at 260 and 378 | 260, 377, 378 | explicit |
| annual screening vs lifelong screening every 1–3 years (R168) | 275 "annual screening if prediabetes"; 132 "Lifelong screening every 1-3 years" | explicit |
| the INT-019 Description names no diagnosis (R171) | 280 "Preconception counseling for future pregnancies" | explicit |
| GDMA1 at 180 and 287–291; GDMA2 at 180 and 294–297; the management or medication bullet is c4/c5 of the class list (R173, R175, R176) | 180, 287–291, 294–297 | explicit (positions) |
| slash precedents at 200 and 334; "or" at 238 (R204) | 200 "preeclampsia/IUGR risk"; 334 "renal/vascular disease"; 238 "… abnormal surveillance, or complications" | explicit |
| 367 states placental transfer, the opposite of what line 360 states for insulin; 368 is an outcome statistic (coverage note) | 360 "(preferred - does not cross placenta)"; 367; 368 | explicit wording; no causal link asserted |

No new actor, procedure, producer, measurement identity or precedence is asserted anywhere. The only new interpretive statements are R157's two `refines` bases, and each is labelled as such.

### 13.13 Remaining uncertainties and limitations

- **R157's refinement bases.** "early" → initiation and "frequent" → support is a word-level reading. A reviewer may prefer a non-structural `reference` ambiguity with no `refines` edge, or a single target.
- **The F4 schedule.** Both split records drop `actionTiming` because no action is timed in every reading. A reviewer may hold that an entry field governs the whole Description, as the M1 convention carries Description conditions. In that case both records would carry it, and `temporal-conditions` would be 105.
- **The F3 audit extension to R019–R021.** This rests on treating the line 143 threshold like the line 260 categories, even though the comparison is an omission. The alternative is `follows`-only. Both remove the double count.
- **R168's `repeated-assessment`.** It was removed because the analyst pattern cannot be reading-dependent and does not hold under the counseling reading. R168's action timing "annual" stays, because timing is common to readings by rule.
- **Kept as one.** "NST/BPP" in four action texts and "optimize weight and metabolic health" (R170) are borderline (§13.6, §13.7).
- **The 367–368 exclusion reason.** `rationale-evidence` is used, and `background` would equally exclude the lines.
- **Method limits.** One analyst. The records are regenerated by the uncommitted scratch generator and revalidated by the checker. The assertions and comparison are scratch scripts. Aggregate evaluation (M3) is not assessed here and remains for K1c.

### 13.14 Handoff

K1b.2 returns to `in-review` for re-review under [K1b/REVIEW.md](../../K1b/REVIEW.md). The review file is unchanged. K1b.3–K1b.8 stay queued, and the parent tracker is unchanged. No `D-K1b-n` is raised. No blocker was needed: every correction uses existing protocol constructs.

## 14. Repair 2 (2026-12-17): re-review F1, neutral wording for R175 and R176

**Finding.** The [re-review](../../reviews/K1b/K1b.2.md) at `5196a884` accepted F2–F5 and the F1 relation corrections. One F1 point remained, about wording only:
- **Statements.** Read alone, the statements of R175 and R176 assert "requires insulin" and "requires oral hypoglycemic agents". Line 296 says "Requires insulin or oral hypoglycemic agents". Under the treatment reading either agent alone satisfies the line, so each statement contradicts the other option. Under the criterion-only reading neither record is a directive. The parenthetical quotation does not undo either assertion (§9 neutrality, L3).
- **Cross-references.** Both ambiguity descriptions say "preceding record" for the class readings and for c4/c5. The class list is R174. For R176 the preceding record is R175, which has no c4 or c5.

Claim `21a921a`, baseline `5196a884dfca632e5c7be5e1b34c384a525a1463`. Nothing else is reopened.

**Reproduction** (records at `5196a884`, source 294–297). Both defects are present as described. Each record has one ambiguity, at index 0, of kind `modality`. R174 c4 is "insulin" and c5 is "oral hypoglycemic agents", both cited at 296.

**Correction.** Exactly four scalar values change.

| Field | Before | After |
|---|---|---|
| R175 `statement` | `GDMA2: requires insulin (bullet: 'Requires insulin or oral hypoglycemic agents').` | `GDMA2, insulin term in "Requires insulin or oral hypoglycemic agents"` |
| R176 `statement` | `GDMA2: requires oral hypoglycemic agents (bullet: 'Requires insulin or oral hypoglycemic agents').` | `GDMA2, oral hypoglycemic agents term in "Requires insulin or oral hypoglycemic agents"` |
| R175, R176 `ambiguities[0].description` | "… a criterion of the class (see the preceding record's readings)." / "… (c4 and c5 of the preceding record) …" | "… a criterion of the class (see the readings of GDM-R174, the GDMA2 class list)." / "… (GDM-R174 c4 'insulin' and c5 'oral hypoglycemic agents') …" |

**What the new statements do.**
- Each keeps the whole source disjunction, including its "or", and names the term the record tracks.
- Neither makes an agent individually mandatory, and neither directs treatment. Both statements are therefore true under both readings (§9).
- They add no preference, sequence or equivalence.

The rest of each description is unchanged:
- Under the requirement reading the two agents are alternatives (§7.13) and consume the GDMA2 class.
- Under the criterion reading the terms are inputs to the classification and no downstream decision exists.
- The relations that hold in one reading only stay described, not recorded (§7.7, §7.17).

The readings, modality and `modalitySource`, conditions, relations, patterns, notes and IDs are untouched. No `depends-on` or `alternative-to` edge is restored.

**Why no count changes.** Counts derive from conditions, logic, relations, groups, coverage, provenance and analyst patterns. Statements and description prose feed none of them, so every total in §13.9 stands: 155 records (139 distinct), 278 conditions, 35 groups, depends-on 202 edges from 77 records, follows 6, alternative-to 9, refines 99, and 6 omissions. The patterns are also unchanged: dependent-decisions 77, conditional-follow-up 6, alternative-recommendations 16, repeated-assessment 36 and temporal-conditions 104. The reading-dependent patterns stay at 5 / 3 / 2. The checker summary is identical line for line to the baseline's.

**Machine-readable comparison** (scratch `cmp4.py`, against `5196a884`):
- **Recursive diff.** A field-by-field walk of the whole document covers key order, field presence, array length and order, and scalar values. It finds exactly four differences: `requirements[108].statement`, `requirements[108].ambiguities[0].description`, `requirements[109].statement` and `requirements[109].ambiguities[0].description` (R175, R176).
- **Substitution.** The baseline with those four values substituted, serialized as the generator does, equals the repaired file byte for byte.
- **Negative test.** A temporary copy with one added `alternative-to` relation is rejected. The recursive diff reports an unauthorized `relations` length change, and the substitution check fails.
- **Generator.** Before editing, the scratch generator regenerated the baseline file byte-identically.

**Semantic regression.** These checks are manual unless stated otherwise:
- **Reading each statement alone.** Neither statement says that the other agent is also individually required:
  - (A) under the requirement reading with insulin selected;
  - (B) under the requirement reading with an oral agent selected.
- **(C) Criterion-only reading.** Neither statement directs treatment. Each only labels a term inside the quoted bullet.
- **Automated neutrality check** (scratch `neutral_r2.py`). It checks that:
  - the full disjunction is quoted intact;
  - no directive or requirement word appears outside the quotation;
  - each tracked term is labelled;
  - no preference, sequence or equivalence wording appears;
  - "preceding record" is absent and both R174 references are present;
  - R174 c4/c5 are the two agent terms;
  - no `depends-on` or `alternative-to` edge appears on R175 or R176;
  - the two statements differ.

  The repaired file passes. Restoring either original statement fails it, and so does the baseline file.

**Verification** (repair commit, from the repository root):
- **Checker.** `check-records` passes for GDM, GBS and THY; `--corpus-hashes` gives 10 OK; `--self-test` gives 89/89; `--controls` shows that all applicable controls behaved as intended.
- **Batches.** `check-batches` 0 errors, and `--next` gives `review K1b.2`. `--scope K1b.2 5196a884… HEAD` reports 3 files (records, this artifact, batch tracker) and 0 errors.
- **Pack and inputs.** `check-pack` 0 errors; `check-protected` 450 files, 0 problems.
- **Whitespace.** `git diff --check` is clean, and `ppl-whitespace.sh` passes.

The review files, the parent tracker, K1b.1 and the locked protocol, schema and checker are unchanged.

**Limitations.** The wording check is a targeted text test, and neutrality itself remains a semantic judgement for re-review. R173's description still says "c4 and c5 of the preceding record". For R173 that record is R172, the GDMA1 list, so the reference is correct and is out of scope here.

K1b.2 returns to `in-review`. K1b.3–K1b.8 stay queued. No `D-K1b-n` is raised.
