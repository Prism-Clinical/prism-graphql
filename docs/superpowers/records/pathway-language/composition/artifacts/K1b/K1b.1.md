# K1b.1 — Hyperthyroidism (`hyperthyroidism-pregnancy-structured.txt`)

Status requested: in-review (completed).
Batch: K1b.1. Source: `hyperthyroidism-pregnancy-structured.txt` SHA-256 `ea4a6cea16d84e8080f08a07af1665d18428c504431690f15ba5b4110f5d5737` (equals the inventory). Prefix: `THY`. Records: `artifacts/K1/records/hyperthyroidism-pregnancy-structured.json`.
Base commit: `2974d3bb18d9a7317eb837f8fda3ede41289d584`. Claim commit: `541ba00`. Date: 2026-12-16. Method: PROTOCOL.md r2, `k1-records/2`, method-lock hashes verified (`check-batches.py` 0 errors at claim and at submission).

## 1. Reviewer navigation

**Size and structure.** 321 lines in three parts:
- code tables (lines 14–84, excluded);
- structured `[GOALS]` and `[INTERVENTIONS]` entries (lines 85–246), with `Description` / `Target Value` / `Target Days` / `Instructions` / `Schedule Days` / `Guideline` fields;
- `[CLINICAL CONTENT]` prose (lines 247–307), which largely restates the entries.

**Where the records are.**
- Lines 135–246 (`INT-001`–`INT-014`) give 68 of the 128 records.
- The prose sections give 46 records, mostly `refines`/`restates` links back to the entries.

**Most likely to be wrong, and why.**
1. **The structured-entry convention** (finding M1): 25 `interpretation` conditions copy an entry's Description condition onto its field records. Examples: G07, G10, `THY-R020`–`R022`, `R027`–`R030`.
2. **The timing conflict** `THY-R082` (finding F1).
3. **The three omissions** `THY-R004`, `R010`, `R048`.
4. **`THY-R085`**: 20 conditions, with an enumeration inside one risk-factor bullet.
5. **The open scopes** on `THY-R102` and `R117`.

**Unusual features.**
- Explicit heading levels: `[BRACKETED]` sections, `GOAL-nnn:` / `INT-nnn:` entry labels, `--- X ---` prose headings. This is the first use of the marked-level branch of PROTOCOL §5.3.
- Inline paragraph labels ("First trimester:", "Treatment target:").
- No tables inside the analyzed segments.

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|
| 1–13 | excluded | title-metadata | document banner and metadata block (title, category, version, date, author, guideline source, evidence grade) | — |
| 14–84 | excluded | terminology-reference | condition, medication, lab and procedure code tables (ICD-10, SNOMED, RxNorm, LOINC, CPT) | — |
| 85–134 | analyzed | | `[GOALS]` GOAL-001–007 | THY-R001–R012 (12) |
| 135–246 | analyzed | | `[INTERVENTIONS]` INT-001–014 | THY-R013–R080 (68) |
| 247–251 | analyzed | | `[CLINICAL CONTENT]`, OVERVIEW | THY-R081–R083 (3) |
| 252–256 | excluded | background | pathophysiology: pregnancy thyroid physiology and placental transfer; "can treat" / "may cause" describe drug effects, not care instructions | — |
| 257–268 | analyzed | | RISK FACTORS | THY-R084–R085 (2) |
| 269–275 | analyzed | | DIAGNOSIS | THY-R086–R097 (12) |
| 276–282 | analyzed | | TREATMENT | THY-R098–R105 (8) |
| 283–287 | analyzed | | FETAL MONITORING | THY-R106–R107 (2) |
| 288–292 | analyzed | | NEONATAL CONSIDERATIONS | THY-R108–R110 (3) |
| 293–299 | analyzed | | COMPLICATIONS | THY-R111–R117 (7) |
| 300–304 | analyzed | | POSTPARTUM MANAGEMENT | THY-R118–R121 (4) |
| 305–307 | analyzed | | BREASTFEEDING | THY-R122–R128 (7) |
| 308–318 | excluded | reference-list | bibliography (five references) | — |
| 319–321 | excluded | title-metadata | end-of-document banner | — |

**Totals:** 218 analyzed lines, 103 excluded lines, 321 file lines.

**Lines inside analyzed segments that were examined and not recorded** (§2 non-requirements):
- **Rationale and background in `Guideline:` fields:** lines 91, 98, 105, 119, 126, 133, 199, 208, 223, 238; and the rationale parts of 112, 160, 170, 216 and 245.
- **Line 192**, "Doppler thyroid vascularity: central flow = hyperthyroidism, peripheral = hypothyroidism". It is an interpretation key, and no requirement of this source uses fetal hyper- or hypothyroidism as a criterion, so it is not a §2 definition. It has no cue.
- **Line 250, first sentence.** A program-level statement ("requires carefully orchestrated management").
- **Line 250, last sentence**, and lines 274 (first and last sentences), 277 (second sentence), 284, 289, 294, 298 and 301. Outcome statistics, mechanisms and risk statements.
- **"Type:", code, "Priority:" and "Referral Specialty:" fields.** Entry attributes. Where code, dosage or frequency lines sit inside a Description record's citation, they are action content (§2).

## 3. Counts (from the checker summary)

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json: 128 records (119 not restating), 162 conditions, 21 groups, 5 records with modalitySource
  record provenance: {'explicit': 124, 'interpretation': 1, 'unstated-clinical': 3}
  condition provenance: {'explicit': 128, 'interpretation': 34}
  patterns (records, certain): {'alternative-recommendations': 2, 'conditional-follow-up': 2, 'conflicting-recommendations': 4, 'conjunctions-alternatives': 22, 'exclusions-contraindications': 3, 'missing-source-information': 3, 'multiple-indications': 4, 'other': 34, 'repeated-assessment': 20, 'required-prerequisites': 2, 'temporal-conditions': 74}
  reading-dependent patterns (records): {'conjunctions-alternatives': 5, 'multiple-indications': 4}
  ambiguities by kind: {'connective (structural)': 1, 'enumeration (structural)': 3, 'modality': 2, 'qualifier-scope (structural)': 2, 'reference': 3, 'reference (structural)': 1}
RESULT: pass (0 problems)
```

| Measure | Value |
|---|---|
| Records / distinct (not restating) | 128 / 119 (restating: R031, R034, R039, R084, R096, R099, R100, R101, R118) |
| Conditions (in every reading / in some readings only) | 162 (157 / 5: R050 c2–c4, R102 c1, R117 c2) |
| Record provenance | explicit 124 · interpretation 1 (R057) · unstated-clinical 3 |
| Condition provenance | explicit 128 · interpretation 34 |
| Groups / records with `modalitySource` | 21 / 5 (R111–R115) |
| Omission records (`unstated-clinical`) | 3 (R004, R010, R048) |

Modality distribution, counted from the records file (not in the checker summary):
- instructed 77;
- required 14;
- recommended 13;
- definitional 9;
- permitted 5;
- not-required 4;
- unspecified 3;
- prohibited 2;
- discouraged 1.

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|
| temporal-conditions | 74 | — |
| other | 34 (other-subject 22, procedure-specification 8, action-precedence 4; one label per record) | — |
| conjunctions-alternatives | 22 | 5 (R056, R057, R070, R102, R117) |
| repeated-assessment | 20 | — |
| multiple-indications | 4 | 4 (R050, R056, R057, R070) |
| conflicting-recommendations | 4 (R007, R033, R082, R102) | — |
| exclusions-contraindications | 3 (R080, R116, R128) | — |
| missing-source-information | 3 | — |
| alternative-recommendations | 2 (R020, R021) | — |
| conditional-follow-up | 2 (R068, R110) | — |
| required-prerequisites | 2 (R064, R117) | — |
| mixed-evidence-scope, shared-evidence, dependent-decisions, provider-judgment, completion-of-earlier-actions | 0 | — |

The reading-dependent column is never added into the definitive one.

## 4. Ambiguities and competing readings

| Record | Kind | Structural? | Source words (line) | Readings (logic) | Patterns that differ |
|---|---|---|---|---|---|
| R044 | reference | no | "repeat at 28-32 weeks if >3x upper limit" (183) | the result of the check at diagnosis/initial visit; the result of the 18-22 week repeat | — (no `follows` recorded: its target depends on the reading, §9) |
| R050 | reference | yes | "Monthly from 22 weeks: assess …" (191), with no population | entry Description's "high-risk pregnancies" (`c1 and c2`); preceding sentence's population (`c1 and (c3 or c4)`) | multiple-indications |
| R054 | modality | no | "TRAb-positive requires ongoing antithyroid therapy" after "Explain that …" (198) | content of the counseling explanation; a direct requirement | — |
| R056 | enumeration | yes | "severe symptoms (tachycardia, tremor)" (207) | any (`c1 or c2`); together (`c1 and c2`) | multiple-indications, conjunctions-alternatives |
| R057 | connective | yes | "Safe during pregnancy and breastfeeding" (207) | either state (`c1 or c2`); both together (`c1 and c2`) | multiple-indications, conjunctions-alternatives |
| R068 | reference | no | "until TRAb normalizes" (222) | the infant's TRAb; the mother's TRAb | — |
| R070 | enumeration | yes | "develops symptoms: irritability, …, exophthalmos" (230) | any (6-way `or`); together (6-way `and`) | multiple-indications, conjunctions-alternatives |
| R085 | enumeration | yes | "Symptoms suggestive of thyroid dysfunction (tremor, palpitations, heat intolerance, unexplained weight loss)" (265) inside the "any of the following" list | the symptom item as `or` of its four symptoms; as their `and` (all other bullets `or`, `c1` the first-visit time point) | — (both readings give the same patterns) |
| R102 | qualifier-scope | yes | "Second and third trimester: At 12-16 weeks gestation, switch …" (279) | the label restricts the sentence (`c1 and c2`); the sentence's own time point only (`c2`) | conjunctions-alternatives |
| R110 | reference | no | "until TRAb normalizes" (291) | the infant's TRAb; the mother's TRAb | — |
| R117 | qualifier-scope | yes | "Delivery should be avoided during active thyroid storm—stabilize the mother for 24-48 hours before delivery if possible" (296) | the dash clause is governed by "during active thyroid storm" (`c1 and c2`); not governed (`c1`) | conjunctions-alternatives |
| R121 | modality | no | "typically require increased antithyroid drug doses postpartum" (303) | a requirement; a description of the usual course | — |

Twelve records carry ambiguities:
- 7 structural: R050, R056, R057, R070, R085, R102, R117;
- 5 non-structural: R044, R054, R068, R110, R121.

No record has more than one ambiguity.

## 5. Repeated and refined requirements

**Restatements** (9; excluded from the distinct count). Each has the same action, the same modality, and conditions equal to or a subset of the target's:

| Record | Relation | Target | Note |
|---|---|---|---|
| R031 (160) | restates | R026 | PTU preferred in first trimester (INT-003 Guideline) |
| R034 (170) | restates | R008 | methimazole preferred after organogenesis |
| R039 (177) | restates | R001 | free T4 target |
| R084 (258) | restates | R018 | case-finding rather than universal screening |
| R096 (274) | restates | R023 | TRAb-positive indicates Graves' disease |
| R099–R101 (277) | restates | R027–R029 | PTU dose by severity; the targets also carry the INT-003 first-trimester interpretation condition |
| R118 (303) | restates | R073 | thyroid function at 6–12 weeks postpartum |

**Refinements** (prose → entries, and entry fields → Description):

| Record | Relation | Target | What is added or changed |
|---|---|---|---|
| R005, R006 | refines | R003 | GOAL-003 target value/days with their own conditions |
| R014–R017 | refines | R013 | trimester ranges; screening population and time point |
| R020–R022 | refines | R019 | the confirmatory tests (alternatives R020/R021) |
| R027–R030 | refines | R026 | PTU dose by severity; titration target |
| R033 | refines | R007 | switch window 12–16 weeks and conversion ratio |
| R036–R038 | refines | R035 | testing intervals |
| R042–R044 | refines | R041 | TRAb schedule |
| R049, R050 | refines | R047 | start and monthly assessment |
| R052 | refines | R051 | the explanation's content and condition |
| R056, R057 | refines | R055 | propranolol criterion; safety statement |
| R059–R063 | refines | R058 | storm protocol actions |
| R066–R068 | refines | R065 | neonatal tests |
| R070 | refines | R069 | referral trigger and timing |
| R072, R075 | refines | R012 | postpartum reassessment; dose expectation |
| R073 | refines | R072 | 6–12 weeks postpartum |
| R077 | refines | R076 | the reassurance |
| R081 | refines | R026 | instructed statement of practice (modality differs) |
| R083, R104 | refines | R001 | "rather than normalizing TSH"; R083 recommended |
| R085 | refines | R017 | the risk-factor list defines the population |
| R086 | refines | R013 | required modality for diagnosis |
| R087–R089 | refines | R014–R016 | "when laboratory-specific ranges are unavailable" |
| R093 | refines | R024 | antithyroid drug therapy as the treatment |
| R095 | refines | R022 | required modality ("essential"), no TSH condition |
| R097 | refines | R025 | names GTT where line 150 says "gestational thyrotoxicosis" |
| R098 | refines | R026 | "only recommended" |
| R102 | refines | R033 | label and wording of the switch |
| R103 | refines | R032 | "for most patients", no condition |
| R105 | refines | R040 | "during treatment", fetal hypothyroidism risk |
| R106, R107 | refines | R049, R050 | adds history of Graves' disease; recommended modality |
| R108–R110 | refines | R066–R068 | states explicitly the population that line 222 carries only as interpretation |
| R111–R115 | refines | R059–R063 | required modality, "begin immediately" |
| R116, R117 | refines | R064 | delivery during active thyroid storm |
| R119 | refines | R074 | postpartum heading condition |
| R120 | refines | R024 | Graves' disease recurrence, postpartum |
| R121 | refines | R075 | Graves' disease and required modality |
| R124, R125 | refines | R122, R123 | dose limits |
| R126–R128 | refines | R078–R080 | explicit breastfeeding condition and wording |

## 6. Shared conditions and relationships

| Group | Members | Shared citation(s) | Origin |
|---|---|---|---|
| G01 | R014–R016 | — | line 141 trimester ranges |
| G02 | R020, R021 | 146 "if TSH suppressed" (interpretation) | line 149 free T4 / total T4 alternatives |
| G03 | R023–R025 | — | line 150 clauses (definition, requirement, definition) |
| G04 | R027–R029 | 154 "during first trimester" (interpretation) | line 159 PTU dose by severity |
| G05 | R036, R037 | — | line 176 intervals |
| G06 | R039, R040 | — | line 177 clauses |
| G07 | R042–R044 | 181 "Graves' disease patients" (interpretation) | line 183 TRAb schedule |
| G08 | R045, R046 | — | line 184 definition and requirement |
| G09 | R052, R053 | 198 "TRAb-negative thyrotoxicosis with hyperemesis" | line 198 explanation and its "no treatment needed" |
| G10 | R059–R063 | 212 "Thyroid storm" (interpretation) | line 215 storm actions |
| G11 | R081, R082 | — | line 250 PTU-then-methimazole sentence |
| G12 | R087–R089 | 270 "when laboratory-specific ranges are unavailable" | line 270 practical ranges |
| G13 | R091, R092 | — | line 272 subclinical definition and no-treatment clause |
| G14 | R093, R094 | — | line 274 Graves' vs GTT |
| G15 | R095–R097 | — | line 274 TRAb testing sentence |
| G16 | R099–R101 | — | line 277 PTU dosing |
| G17 | R108–R110 | 291 "at-risk neonates" | line 291 testing protocol |
| G18 | R111–R115 | 294 "Thyroid storm in pregnancy" (interpretation) | line 296 emergency list; cue via `modalitySource` "Emergency treatment must begin immediately" |
| G19 | R116, R117 | — | line 296 sentence; R117's dash clause has an open scope (§4) |
| G20 | R119, R120 | 300 "POSTPARTUM" (heading) | line 303 differentiation and its "requires treatment" parenthetical |
| G21 | R122, R123 | 306 "with breastfeeding" | line 306 "Both PTU and methimazole" |

**Inherited guard polarity checked.** Every shared and inherited condition is positive. The source has no "unless", "otherwise" or "without" in an analyzed segment, and no record logic contains `not`.

The three prohibition and discouragement records hold their applicability condition as an un-negated `exclusion`: breastfeeding for R080 and R128, active thyroid storm for R116. In each, the prohibition or discouragement applies when the condition is present, which matches the source.

**Other relations:**
- `alternative-to`: R021 → R020 (total T4 x1.5 vs free T4).
- `follows`: R068 → R067 and R110 → R109 ("continue weekly").
- `conflicts-with`: R082 → R007, R033 and R102 (finding F1).
- `about`: R004 → R003, R005, R006; R010 → R009, R065, R067, R068, R108, R109, R110; R048 → R047, R050.

## 7. Missing-information contribution (K-014)

| Record | Surrounding text (lines, excerpt) | What the source does not state |
|---|---|---|
| R004 | 101 "Identify and monitor fetuses at risk for thyrotoxicosis" | which fetuses are "at risk for thyrotoxicosis". Line 184 defines a differently worded category, "high fetal risk"; the source does not link the two |
| R010 | 115 "Screen and manage at-risk neonates for thyrotoxicosis" (also 220 "at-risk infants", 291 "at-risk neonates") | which neonates or infants are "at-risk" |
| R048 | 188 "Fetal ultrasound surveillance for high-risk pregnancies" | which pregnancies are "high-risk pregnancies". Line 191 names a population for starting surveillance but does not say it is this category |

All three use omission trigger (b) of §7.15: a category the source coins and uses as a criterion without defining it. No missing content is proposed.

Examined and not recorded as omissions (§7.15, "exclude"):
- "once stable" (176) and "if needed" (203), which is resolved by line 207;
- "if possible" (216, 296);
- "for most patients" (279);
- "Schedule Days" with no stated day 0 (finding M2).

## 8. Self-review and audits

**PROTOCOL §13:**

1. **Reproducibility.** Most records follow from §§2–6. Where the text allowed two or more readings, the record carries an ambiguity (§4). The convention most likely to differ between analysts is the field-record rule (M1). It is stated in every affected record's notes.
2. **Interpretations labelled.** Yes:
   - 34 interpretation conditions: 25 from entry Descriptions (M1); R005 c1, where "elevated" is read as TRAb; R107 c2–c4 and R111–R115 c1, preceding-sentence links with one candidate.
   - one interpretation record, R057, whose elided subject is propranolol.

   No interpretation is labelled explicit.
3. **Requirements dropped.** None knowingly. §2 lists every examined non-record, with its reason.
4. **Restatements linked, splits grouped.** 9 `restates` and 73 `refines` relations. Every split sentence or list is grouped (G01–G21). The same-line records not grouped (R017, R022, R030, R038) come from different sentences.
5. **Omissions proposing content.** None. Each statement says only what is not stated.
6. **Scope and temporal flags inferred.**
   - Scopes come from stated words: "at …", "during …", "current", heading time points. Everything else is `unspecified`.
   - "during pregnancy" and "during breastfeeding" are recorded as point-of-care states, not time windows (`temporal: false`).
   - "postpartum" is temporal: it is anchored to delivery by the word itself.
7. **New `other` labels.** None. The labels used are `other-subject`, `procedure-specification` and `action-precedence`.
8. **Record-level logic without a stated connective.** The `or` logic comes from stated "or" and "any of" (R049, R085, R106, R107).

   The `and` logic comes from three sources:
   - inherited heading and lead-in conditions (§5.3), in R087–R089, R108 and R120;
   - restrictive modifiers of one clause (population with time point or "if" clause), in R005, R006, R017, R027–R029, R042–R044, R049, R064, R092, R106, R107 and R121;
   - interpretation conditions conjoined with a field's own condition.

   The second follows the accepted pilot's practice (GBS-R054, R030). A reviewer should check it against §6.4, which lists no rule for it.

   Findings joined by "with" are kept as one condition (M3). Lists without a connective are enumerations (R056, R070, R085).
9. **Shared conditions on split records.** Yes, checked on every member and reading. Rule 6 was applied: sentences do not share conditions, so links across sentences are interpretation conditions or relations.
10. **Cue-only conditions.** None. R111–R115 take their cue through `modalitySource`. No non-judgment condition quotes its record's cue; the checker enforces this (`E-CUECOND`).
11. **Reference events added.** None:
    - "Schedule Days" and "Target Days" keep the source words in `actionTiming`;
    - R044's comparison result is left open as an ambiguity;
    - R005's referent is TRAb (one candidate, interpretation);
    - no condition text names an event the excerpt lacks.

**L3, statement neutrality.** I audited all 12 ambiguity statements and all records whose statement is not the verbatim excerpt.

- **One correction before submission.** R117 first read "Stabilize the mother for 24-48 hours before delivery if possible." That dropped "during active thyroid storm", a qualifier with an open scope, which asserts one reading. The statement is now the verbatim sentence, as K1a §9 required for GBS-R070.
- **Statements that keep the source wording:** R044, R050, R054, R056, R057, R068, R070, R102, R110, R121.
- **R085** keeps "any of the listed risk factors" and quotes the symptom list without a connective.

**L5, guard polarity.**
- No record logic uses `not`.
- Every inherited or shared guard is positive (§6).
- The three exclusion-role conditions are not negated, which is correct for prohibition and discouragement records.

No correction was needed.

## 9. Case contribution

| Case | Contribution of this batch | Evidence |
|---|---|---|
| K-012 | Every line of the source is covered: 218 analyzed and 103 excluded, with a reason for each exclusion. All citations are checked. | checker summary (§3), coverage (§2) |
| K-013 | One provenance class per record and condition. 35 interpretations are labelled, 3 omissions are `unstated-clinical`, and no interpretation is labelled explicit. No clinical rule is inferred, and the timing conflict is recorded unresolved. | §3, §8, F1 |
| K-014 | Three undefined coined categories (fetuses at risk, at-risk neonates and infants, high-risk pregnancies). | §7 |

## 10. Findings and methodological limitations

**Findings** (SPEC §8.4):

- **F1 — `clinical interpretation requiring review`.** The source states three different times for the PTU-to-methimazole switch:
  - line 250, "then switching to methimazole after 16 weeks" (R082);
  - line 109, "Complete transition by 16 weeks gestation" (R007);
  - lines 169 and 279, "switch from PTU at 12-16 weeks" (R033, R102).

  Under the literal text these are incompatible for the same situation, and the source does not say which governs. They are recorded as `conflicts-with` (§7.14). No precedence is chosen.

  Examined and **not** recorded as conflicts:
  - **"PTU only recommended in the first trimester" (277) vs "switch at 12–16 weeks".** The source states no week boundary for the first trimester, so incompatibility would need clinical knowledge.
  - **"No routine infant monitoring needed" (244, 306) vs neonatal screening of at-risk infants (220–222, 291).** The stated situations differ.
- **F2 — `missing source information`.** The three omissions in §7.

**Method observations.** README §7 was not triggered: every record could be written under r2 without a new field, pattern or rule. They are reported for the reviewer and a later protocol revision, and none is a SPEC finding.

- **M1 — Structured entries.**
  - **Gap.** §5.3 has no rule for field-structured entries.
  - **Applied:**
    - `GOAL-nnn:` and `INT-nnn:` are organizational headings, one level below the `[BRACKETED]` sections;
    - each `Description` (with its code, dosage and frequency fields) is one record;
    - other fields are records under §2 and §5.1.
  - **Condition carry-over.** A field record that states no population of its own, and that specifies the Description's action, carries the Description's restricting condition as an `interpretation` (§5.1 rule 6, §11). This happens 25 times. Where a field states its own population or time, nothing is carried: R033, R049, R066.
  - **Two candidates.** R050 has two candidate populations and records a structural `reference` ambiguity.
  - **Alternative convention.** Treating a Description as a heading would make these 25 conditions explicit and change no structure.
- **M2 — Schedule Days and Target Days.** These fields give a day or week value without a reference day. They are kept as `actionTiming` in the source's words (19 records). No anchor is added, and §7.15 does not make them omissions.
- **M3 — "with".** §6.4 lists no connective for "with". Findings joined by "with" are kept as one condition: line 198 "TRAb-negative thyrotoxicosis with hyperemesis" and line 272 (R090, R091). This affects condition granularity, not patterns.
- **M4 — Inline paragraph labels.** "First trimester:", "Second and third trimester:", "PTU dosing:" and "Treatment target:" begin a line of prose. Under §5.3 they are neither headings (which are whole lines) nor lead-ins (complete sentences), so each is read as part of its own sentence. R098's label is its condition. R102's label has an open scope (a `qualifier-scope` ambiguity).
- **M5 — Cues not in the §4 table** (closest listed synonym used, as §4 directs):
  - "suggests" → definitional (R025, R040, R097);
  - "Safe" / "safe" and "compatible" → permitted (R057, R122–R125);
  - "involves" → definitional (R091);
  - "essential" → required (R095).
- **M6 — Marked heading levels.** This is the first use of the level branch of §5.3. Only "--- POSTPARTUM MANAGEMENT ---" and "--- BREASTFEEDING ---" state an applicability (time point or status) and are inherited (R119, R120, R124–R126). The other prose headings and the entry labels are organizational. Where the text restates a heading's condition, the text is cited.
- **M7 — Discouraged record.** §6.1 gives an exclusion role for prohibition records only. R116 ("Delivery should be avoided during active thyroid storm") applies that role by analogy and says so in its notes.

**Limitations of this extraction.**
- The checker proves citations, structure, coverage and pattern consistency. It does not prove:
  - that the M1 convention is the right one;
  - that every requirement in an analyzed segment was recorded;
  - role, scope and modality choices;
  - that an excluded line holds no requirement (schema §8).
- One analyst, no second extraction and no agreement measure. The records were generated by a scratch script (not committed) that locates every citation and derives patterns by the §7.17 rules; the checker then re-validated everything independently.
- `repeated-assessment` and `other` are analyst-assigned.

## 11. Verification

Run from the repository root. `$K` = `docs/superpowers/records/pathway-language/composition`.

| Check | Command | Result |
|---|---|---|
| Corpus hashes and classification | `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; `RESULT: pass (0 problems)` |
| This batch's records | `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` | `RESULT: pass (0 problems)`; summary in §3 |
| Pilot, unchanged | `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/GBS-Pregnancy-Care-Plan.json` | `RESULT: pass (0 problems)` (no earlier accepted batch) |
| Checker self-test | `python3 -I $K/artifacts/K1/check-records.py --self-test` | 89/89 |
| Negative controls | `python3 -I $K/K1b/check-batches.py --controls $K/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` | all applicable controls behaved as intended (below) |
| Batch pack | `python3 $K/K1b/check-batches.py` | `check-batches: 0 error(s)` |
| Change scope | `python3 $K/K1b/check-batches.py --scope K1b.1 2974d3bb18d9a7317eb837f8fda3ede41289d584 HEAD` | `scope K1b.1 (extraction) …..HEAD: 3 file(s) changed`; `scope: 0 error(s)` (records file, this artifact, tracker) |
| Composition pack | `python3 $K/check-pack.py` | `check-pack: 0 error(s)` |
| Protected inputs | `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | `git diff --check` clean; `PASS: no whitespace errors` (621 tracked PPL files) |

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

Every control applied; none was named not applicable. The scope and HEAD-whitespace checks were run on the submission commit and re-run after this table was filled in. No Node package suite was run (documentation only, Composition EXECUTE §5).

## 12. Handoff

Independent review under [K1b/REVIEW.md](../../K1b/REVIEW.md), recorded in `reviews/K1b/K1b.1.md`. Points needing a decision at review:
- the M1 field-record convention;
- the F1 conflict, recorded and not resolved;
- the three omissions.

K1b.2 stays queued until K1b.1 is accepted. No `D-K1b-n` decision is raised.
