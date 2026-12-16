# K1b.1 — Hyperthyroidism (`hyperthyroidism-pregnancy-structured.txt`)

Status requested: in-review (repair 1 of review F1–F3, see §13; repair 2 of re-review F4, see §14).

> **Record IDs changed in repair 1.** Sections 1–12 are the submission at `130d537` and use the submitted IDs (`THY-R001`–`R128`), as does the [review](../../reviews/K1b/K1b.1.md). The repaired records use `THY-R001`–`R002` and `THY-R129`–`R258`. No submitted ID was reused for a different record. §13.2 gives the crosswalk, and §13.9 gives the current counts, segment mapping, relations and groups.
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

## 13. Repair 1 (2026-12-16): review F1–F3 and the optional shared-evidence clarification

The [review](../../reviews/K1b/K1b.1.md) at `230b005` requested changes on three findings. The repair was claimed at `1d013a1`. Its repair baseline is review commit `230b005bbce3812a9e2e78c8eaca0768a4c7b01d`, and the submitted records are those of `130d537`. The method, the source, K1a, the protocol, the schema, the checker and the method-lock hashes are unchanged. This section uses repaired IDs and gives submitted IDs as "old R0nn" where helpful.

### 13.1 Reproduction against the submitted records (`130d537`)

The submitted records file was regenerated byte-identically from the scratch generator before any edit (`cmp` equal). It was then queried:

| Finding | Submitted behaviour (old IDs) | Intended correction |
|---|---|---|
| F1 | Three records each joined two actions: R003 "Identify and monitor fetuses at risk" (101–103), R009 "Screen and manage at-risk neonates" (115–117) and R012 "Reassess and adjust therapy postpartum" (129–131). Each attached its goal's Target Value and Target Days to the combined action. R003 and R009 also carried `repeated-assessment`. Referrers: omissions R004 and R010 (`about`); refinements R005 and R006 of R003, and R072 and R075 of R012. | One record per action (§2, §5.1), grouped, with the shared population on each. Target value, timing and `repeated-assessment` go only on the action they describe, and any open scope becomes a §9 ambiguity. All referrers are retargeted. |
| F2 | The file had 0 `depends-on` relations and 0 `dependent-decisions` patterns. R024, R046 and R092 had empty relations, although each condition is the category defined in the same clause by R023, R045 and R091. | Add consumer → producer edges, derive the pattern, and audit every producer (§13.4). |
| F3 | R031 (160) `restates` R026 (154–157), but only R031 names methimazole as the comparator. The distinct count was 119. | R031 → `refines`. Re-audit all nine restatements (§13.5). |
| Optional | R023 and R054 both cite "TRAb-positive". R054 carries a modality ambiguity, and no relation is recorded. | Apply the §7.6 test and §9, and document the result (§13.6). |

### 13.2 ID crosswalk (old → new)

Ids must increase in file order, and retired ids are not reused (schema). The first split inserts a record at line 101, so no submitted id after R002 can keep its place. Every record from the third onward therefore takes a fresh id, starting at R129. Renumbering in place would instead have given 126 submitted ids to different records, which conflicts with the review's citations.

| Old | New |
|---|---|
| R001–R002 | R001–R002 (unchanged) |
| R003 | R129 (identify) + R130 (monitor) |
| R004–R008 | R131–R135 |
| R009 | R136 (screen) + R137 (manage) |
| R010–R011 | R138–R139 |
| R012 | R140 (reassess) + R141 (adjust therapy) |
| R013–R070 | R142–R199 |
| R071 | R200 (methimazole) + R201 (propranolol) |
| R072–R128 | R202–R258 |

**Verification.**
- **Same content.** Each kept record was compared with its old counterpart after mapping old relation targets through the crosswalk. Only the 15 records in §13.8 differ.
- **References.** No relation targets a missing id (0 orphans), and every old id appears exactly once in the crosswalk.

### 13.3 F1: action splitting

| New | Action | Group (shared guard) | Target value / timing | Repeated | Notes |
|---|---|---|---|---|---|
| R129 | identify fetuses at risk (101) | G22 (101 "fetuses at risk for thyrotoxicosis", positive) | none | no | non-structural `qualifier-scope`: the Target Days may also time the identification |
| R130 | monitor fetuses at risk (101–102) | G22 | target value "TRAb monitoring per protocol"; timing "18-22 weeks initial" (103) | yes | |
| R136 | screen at-risk neonates (115–116) | G23 (115 "at-risk neonates", positive) | target value: cord blood TRAb, TSH/T4 at days 3-7 and 10-14; timing "Target Days: Birth through 14 days" (117) | yes | the test list and days are the content of one screening action |
| R137 | manage at-risk neonates (115) | G23 | none | no | non-structural `qualifier-scope`: the Target Days may also time the management |
| R140 | reassess (129–130) | G24 (no shared guard: the goal states no population) | target value: thyroid function testing at 6-12 weeks postpartum; timing "Target Days: 42-84 days postpartum" (131) | no | the 42–84-day window is the 6–12 weeks of the target value |
| R141 | adjust therapy postpartum for immune rebound (129) | G24 | timing "postpartum", from its own clause | no | non-structural `qualifier-scope`: the Target Days may also time the adjustment |
| R200 | treatment includes methimazole 0.5-1mg/kg/day (231) | G25 (227 "neonatal thyrotoxicosis", interpretation, as on the old R071) | — | no | found by the compound-entry audit |
| R201 | treatment includes propranolol 2mg/kg/day (231) | G25 | — | no | |

**Why the timing goes where it does.** Each goal's Target Value names the test schedule (TRAb monitoring, screening tests, thyroid function testing), and its Target Days give the times of that schedule:
- GOAL-003: an initial time and a TRAb-conditional repeat;
- GOAL-005: birth through day 14, covering the cord-blood and day 3–14 tests;
- GOAL-007: 42–84 days, equal to 6–12 weeks.

So the timing holds for the monitoring, screening and reassessment actions in every reading. Whether it also reaches the other action of each pair is open. Action timing is common to all readings (§7.17), so the second action gets no timing and its record carries a `qualifier-scope` ambiguity (§9). No condition differs between readings, so these ambiguities are non-structural.

**What carried over unchanged.**
- **Guards.** Positive population guards are unchanged. The `other-subject` label is on every fetal and neonatal record.
- **Omissions.** R131 is `about` R129, R130, R132 and R133. R138 is `about` R136, R137 and the six neonatal records.

**Refinements retargeted.**
- R132 ("monthly ultrasound if elevated") and R133 ("28-32 weeks if high TRAb", old R006) now refine the monitoring record R130, since both are monitoring schedule items. R133's statement now names "GOAL-003 monitoring" instead of "identification and monitoring". Its conditions, polarity and timing are unchanged.
- R202, the postpartum reassessment entry, refines R140.
- R205, "Expect need for increased ATD doses (immune rebound)", refines R141. It adds the direction of the adjustment, and both state immune rebound.

**Compound-entry audit.** I searched all 132 statements for "and", "then", "with", "plus" and ";", and checked every Description record. Each hit was classed either as several care actions or as one action with parameters (dose, route, frequency, technique, measurement list, schedule):

| Record (line) | Wording | Disposition |
|---|---|---|
| old R071 → R200, R201 (231) | "Treatment includes methimazole 0.5-1mg/kg/day and propranolol 2mg/kg/day" | **split**: two medications, each with its own dose, are separate actions. This matches the per-drug records of the storm list R241–R244. |
| R002 (94) | "during pregnancy and delivery" | one action; a time-window list |
| R148 (146) | "Confirmatory testing with free T4 and TRAb" | one action with a measurement list. Borderline: the two tests serve different purposes, but the Instructions records R149–R151 already split them and refine R148. |
| R165, R166 (176) | "Check TSH and free T4 …" | one action; measurement list |
| R196, R239 (222, 291) | "TSH/free T4/free T3 at days 3-7 and 10-14" | one action; panel and schedule |
| R237 (286) | "assess fetal thyroid size, heart rate, growth …" | one action; measurement list |
| R188, R241 (215, 296) | "load then … q4h" | one regimen; loading and maintenance dose are parameters |
| R232 (279) | "switch …; conversion ratio …" | one action; the ratio parameterizes the switch |
| R245 (296) | "ICU admission with supportive care" | one action, borderline: "with" attaches the care to the admission (M3), and there is no stated second instruction |
| R207 (244) | "Reassure that both PTU … and methimazole … are compatible" | one counseling action whose content names two drugs. The separate compatibility statements are R252/R253 (306). |
| R181, R182, R186, R214, R215, R220, R221, R224, R235, R236, R251 | — | one action (or definition) each; the conjunction joins content, conditions or attribution |
| R134 (108–109) | GOAL-004 "Transition from PTU to methimazole" | one action |

### 13.4 F2: decision dependencies

The audit covered every record that produces a category:
- the nine `definitional` records;
- the two differentiation instructions (237, 303);
- the classification inside the R181 counseling content;
- the trimester reference ranges.

For each, I looked for requirements that **use the produced category as a condition** (§7.7), and kept that separate from four other things:
- reuse of the same observation (§7.6);
- follow-up on a test result (§7.10);
- common origin (groups);
- matching terminology.

| Producer (line) | Category produced | Consumer (line) | Disposition | Basis |
|---|---|---|---|---|
| R152 (150) | Graves' disease (TRAb-positive) | R153 (150) | **recorded** (review) | one clause: "indicates Graves' disease requiring treatment" |
| R174 (184) | high fetal risk | R175 (184) | **recorded** (review) | one clause: "indicates high fetal risk requiring intensive surveillance" |
| R221 (272) | subclinical hyperthyroidism | R222 (272) | **recorded** (review) | one sentence: the defined category is the subject of "does not require treatment" |
| R226 (274) | Graves' disease (TRAb-positive) | R223 (274) | **recorded** (audit) | The paragraph states that "the distinction between Graves' disease and GTT fundamentally changes management" and that TRAb testing makes the distinction ("TRAb-positive indicates Graves' disease"). The ATD requirement is the management of the Graves' arm. R226 restates R152, and the edge points to the producer in the same paragraph. |
| R227 (274) | GTT (TRAb-negative suggests) | R224 (274) | **recorded** (audit) | same paragraph; "requires only supportive care" is the management of the GTT arm |
| R249 (303) | postpartum thyroiditis vs Graves' disease recurrence (instructed differentiation) | R250 (303) | **recorded** (audit) | Same sentence: "requires treatment" is the parenthetical on the Graves'-recurrence arm. It consumes the differentiation's result, not a raw test result. |
| R152 (150) | Graves' disease | R170–R173 (181–183) "Graves' disease patients" | excluded: terminology | The population label of TRAb monitoring, which begins "at diagnosis". The source does not say the label is the TRAb classification's result. |
| R152, R226 | Graves' disease | R236 (286) "history of Graves' disease"; R251 (303) "Women with Graves' disease" | excluded: terminology | a past history, and a postpartum statement with no stated link to the classification |
| R154 (150) | gestational thyrotoxicosis | none at 150 | excluded: no consumer | Line 150 states no requirement on the category. R224 consumes the restated producer R227 (above). |
| R154 / R181 content (198) | "likely gestational" | R182 (198) "TRAb-negative thyrotoxicosis with hyperemesis: no treatment needed" | excluded: same observation | R182's condition is the raw result plus the finding. "Likely gestational" appears only inside the explanation content of R181, which is not a decision record. |
| R169 (177), R235 (281) | (potential) overtreatment | none | excluded: no consumer | The free T4 targets (R001, R168, R213, R234) are not conditioned on overtreatment. |
| R220 (272) | overt hyperthyroidism | none | excluded: no consumer | no record uses the category |
| R174 (184) | high fetal risk | R176, R179 (188–191) "high-risk pregnancies" | excluded: terminology | A different term. Omission R177 records that it is undefined, and equating the two would supply the missing definition. |
| R174 (184) | high fetal risk | R173 (183) "if >3x upper limit" | excluded: same observation | R173 reads the TRAb value, not the category. Shared evidence is weighed in §13.6. |
| R204 (237) | postpartum thyroiditis vs Graves' flare | none | excluded: no consumer | R205 is not conditioned on either category |
| R143–R145 (141), R217–R219 (270) | trimester TSH ranges | R142, R216 "using trimester-specific reference ranges"; R220 "below the trimester-specific lower limit"; R139 target value | excluded: parameter, not decision | The ranges are reference values of a measurement (procedure specification). R220 is itself a definition, and R139 uses the range as a target, not a condition. |
| — (183, 191, 198) | TRAb result | R173, R178, R183 | excluded: test result, not classification | These read a raw result (follow-up territory, §7.10). R183's possible follow-up depends on its modality reading (§13.6). |

**Result.** Six `depends-on` edges, and six records carry `dependent-decisions`: R153, R175, R222, R223, R224, R250. The review named three; the audit found three more, at 274 (two) and 303.

**Unchanged by the new edges.** G03, G08, G13, G14, G15 and G20 still record only common origin, and no group changed.

### 13.5 F3: restatement audit (all nine submitted `restates`)

Each pair was compared on:
- action;
- modality;
- conditions and applicability;
- timing;
- restrictions;
- comparison or preference;
- added details.

`restates` was kept only where the target covers the later record completely.

| Later (old) | Target (old) | Action / modality | Conditions | Timing / restrictions | Comparison / detail | Verdict |
|---|---|---|---|---|---|---|
| R160 (R031, 160) | R155 (R026) | same / recommended | "in first trimester" = "during first trimester" | none / none | **adds "over methimazole"** (the target names no comparator) | **refines** (F3) |
| R163 (R034, 170) | R135 (R008, 112) | same / recommended | "after organogenesis" equal | none | identical | restates |
| R168 (R039, 177) | R001 (87–88) | target free T4 at upper limit / instructed | none ⊆ none | target has "throughout pregnancy"; later has none | later is less specific (no range %, no trimester-specific) | restates |
| R214 (R084, 258) | R147 (R018, 142) | same / recommended | none | none | **adds ACOG as a second recommending body** (target: "ATA 2017") | **refines** (audit) |
| R226 (R096, 274) | R152 (R023, 150) | same / definitional | "TRAb-positive" equal | none | identical | restates |
| R229 (R099, 277) | R156 (R027, 159) | same / instructed | {mild} ⊆ {mild, first trimester (interp.)} | none | "Mild"/"mild" only | restates |
| R230 (R100, 277) | R157 (R028) | same / instructed | {moderate} ⊆ target's | none | identical | restates |
| R231 (R101, 277) | R158 (R029) | same / instructed | {severe} ⊆ target's | "maximum 450mg/day" = "max 450mg/day" | identical | restates |
| R248 (R118, 303) | R203 (R073, 237) | reassess = check thyroid function / instructed | "at 6-12 weeks postpartum" equal | none | none | restates |

Restatements: 9 → 7. Refines relations: 73 → 75. Distinct records: + 2 from this finding.

### 13.6 Optional clarification: shared evidence (§7.6)

*Corrected in repair 2 (§14, re-review F4).*

**R152 (150) and R183 (198).** R152 is in INT-002, the confirmatory-testing entry. R183 is in INT-008 (194–199), the education entry on differentiating Graves' disease from gestational thyrotoxicosis. Both cite "TRAb-positive". R183 carries a `modality` ambiguity: counseling content, or a direct requirement.
- **Counseling reading.** R183 is content to be explained. It does not itself use a TRAb-positive result as input to a care decision, so nothing is shared.
- **Direct-requirement reading.** R152 and R183 both name "TRAb-positive" as a decision input, in the same terms. That meets the second branch of the §7.6 definition: "both decisions name the item as an input in the same terms". So in this reading they share evidence.

**Outcome: shared evidence in one reading only.** Under §9, a relation that holds in some readings but not all is described in the ambiguity, not recorded. No `shares-evidence-with` relation is recorded, and no record carries the `shared-evidence` pattern. The definitive count stays 0. R183's ambiguity description states this.

**What this does not establish.** Neither line 150 nor line 198 names the test, measurement or encounter that produced the result. INT-008 contains no instruction to perform a TRAb check. The shared input is therefore the stated term, not a shown reuse of one physical measurement. The same applies to the possible conditional follow-up on a TRAb result (§7.10) in the direct-requirement reading. The source does not say which earlier action produced that result, so no producer is assigned and no `follows` relation is recorded.

Other repeated evidence examined; none recorded:

| Records | Shared words | Conclusion |
|---|---|---|
| R173 / R174 (183, 184; INT-006) | ">3x upper limit" | The closest candidate. R173 has a `reference` ambiguity about which TRAb result it compares, and R174 is a definition naming no particular check. The relation would depend on R173's reading and on a link the source does not state. Not recorded. |
| R133 / R174 | "high TRAb" vs ">3x upper limit" | different words; equating them would be an inference |
| R132 / R236 | "elevated" (interpretation: TRAb) vs "elevated maternal TRAb" | different entries; one side is an interpretation |
| R178 / R152 | "TRAb-positive mothers" vs "TRAb-positive" | Different decisions and subjects (fetal surveillance start vs maternal classification). Identical terms are not equated. |

### 13.7 Preserved decisions

All of the following are unchanged:
- **The M1 convention.** Description conditions on field records stay labelled `interpretation`. The split R200/R201 both carry the old R071 interpretation, so carry-overs are 25 → 26.
- **Patterns.** The definitive / reading-dependent split.
- **Ambiguities.** All seven structural ambiguities and their neutral statements: R179, R185, R186, R199, R215, R232, R247 (old R050, R056, R057, R070, R085, R102, R117). Also the five submitted non-structural ones: R173, R183 (description extended, §13.6; corrected in §14), R197, R240, R251.
- **The switch conflict.** R212 `conflicts-with` R134, R162, R232. Still unresolved.
- **The three omissions,** R131, R138 and R177.
- **Source facts.** Hashes, line references, coverage segments and exclusion reasons.

Nothing was resolved, and no requirement was invented.

### 13.8 Changed records other than the eight split records (new IDs)

| Record (old) | What changed |
|---|---|
| R131 (R004), R138 (R010) | `about` targets for the split records |
| R132 (R005), R133 (R006) | `refines` R130; R133's statement names "GOAL-003 monitoring" |
| R153 (R024), R175 (R046), R222 (R092), R223 (R093), R224 (R094), R250 (R120) | `depends-on` added; `dependent-decisions` derived |
| R160 (R031), R214 (R084) | `restates` → `refines` (with notes) |
| R183 (R054) | ambiguity description extended (§13.6; wording corrected in repair 2, §14); readings unchanged |
| R202 (R072) | `refines` R140 |
| R205 (R075) | `refines` R141 (notes) |

Every other kept record is identical apart from the id, mapped relation targets included.

### 13.9 Current counts (repaired records)

Checker summary, verbatim:

```
docs/superpowers/records/pathway-language/composition/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json: 132 records (125 not restating), 165 conditions, 25 groups, 5 records with modalitySource
  record provenance: {'explicit': 128, 'interpretation': 1, 'unstated-clinical': 3}
  condition provenance: {'explicit': 130, 'interpretation': 35}
  patterns (records, certain): {'alternative-recommendations': 2, 'conditional-follow-up': 2, 'conflicting-recommendations': 4, 'conjunctions-alternatives': 22, 'dependent-decisions': 6, 'exclusions-contraindications': 3, 'missing-source-information': 3, 'multiple-indications': 4, 'other': 37, 'repeated-assessment': 20, 'required-prerequisites': 2, 'temporal-conditions': 75}
  reading-dependent patterns (records): {'conjunctions-alternatives': 5, 'multiple-indications': 4}
  ambiguities by kind: {'connective (structural)': 1, 'enumeration (structural)': 3, 'modality': 2, 'qualifier-scope': 3, 'qualifier-scope (structural)': 2, 'reference': 3, 'reference (structural)': 1}
RESULT: pass (0 problems)
```

| Measure | Submitted | Repaired | Explanation |
|---|---|---|---|
| Records | 128 | 132 | + 4: three goal splits and the R071 split |
| Distinct (not restating) | 119 | 125 | + 4 splits; + 2 restates → refines |
| Restating records | 9 | 7 | R160 and R214 now refine (§13.5) |
| Conditions (all readings / some only) | 162 (157 / 5) | 165 (160 / 5) | + 1 each for R129, R137 and R201 (the split twin's copy of the population guard). Some-only: R179 c2–c4, R232 c1, R247 c2 (unchanged). |
| Condition provenance explicit / interpretation | 128 / 34 | 130 / 35 | R129 and R137 explicit; R201 interpretation (M1 carry-over) |
| Record provenance explicit / interpretation / unstated-clinical | 124 / 1 / 3 | 128 / 1 / 3 | four new explicit records; interpretation R186 (old R057) |
| Groups / with shared guards | 21 / 10 | 25 / 13 | G22–G25 added; G24 has no shared guard |
| Records with `modalitySource` | 5 | 5 | R241–R245 |
| Modality: instructed | 77 | 81 | the four new records; all other modalities unchanged (required 14, recommended 13, definitional 9, permitted 5, not-required 4, unspecified 3, prohibited 2, discouraged 1) |
| `actionTiming` records | 42 | 43 | R141 "postpartum" (R140 keeps the goal's Target Days) |
| dependent-decisions | 0 | 6 | §13.4 |
| other | 34 | 37 | other-subject 22 → 25 (R129, R137, R201); procedure-specification 8, action-precedence 4 |
| temporal-conditions | 74 | 75 | R140 and R141 both timed (old R012 was one record) |
| repeated-assessment | 20 | 20 | on R130 and R136 only, as before on old R003 and R009 |
| conjunctions 22, multiple-indications 4, conflicting 4, exclusions 3, missing-source 3, alternatives 2, follow-up 2, prerequisites 2 | — | unchanged | — |
| Reading-dependent | conjunctions 5, multiple-indications 4 | unchanged | records R179, R185, R186, R199, R232, R247 |
| Ambiguity records (structural / non-structural) | 12 (7 / 5) | 15 (7 / 8) | + 3 non-structural `qualifier-scope`: R129, R137, R141 |
| Omissions | 3 | 3 | R131, R138, R177 |
| Relations | refines 73, restates 9, about 12, conflicts-with 3, follows 2, alternative-to 1 | refines 75, restates 7, depends-on 6, about 14, conflicts-with 3, follows 2, alternative-to 1 | about + 2: the omissions now cite both halves of a split |

**Current definitive pattern records**, where they changed:
- `dependent-decisions`: R153, R175, R222, R223, R224, R250.
- `conflicting-recommendations`: R134, R162, R212, R232.
- `exclusions-contraindications`: R210, R246, R258.
- `alternative-recommendations`: R149, R150.
- `conditional-follow-up`: R197, R240.
- `required-prerequisites`: R193, R247.

**Segment-to-record mapping** (coverage unchanged: 218 analyzed lines, 103 excluded):

| Lines | Records |
|---|---|
| 85–134 | R001–R002, R129–R141 (15; was 12) |
| 135–246 | R142–R210 (69; was 68) |
| 247–251 | R211–R213 (3) |
| 257–268 | R214–R215 (2) |
| 269–275 | R216–R227 (12) |
| 276–282 | R228–R235 (8) |
| 283–287 | R236–R237 (2) |
| 288–292 | R238–R240 (3) |
| 293–299 | R241–R247 (7) |
| 300–304 | R248–R251 (4) |
| 305–307 | R252–R258 (7) |

**Other tables in sections 1–12, in repaired IDs.**
- **§4 ambiguities.** The rows are unchanged under the crosswalk. Three non-structural rows are added: R129, R137 and R141, all `qualifier-scope`, with the readings "the Target Days also time this action" and "the Target Days time the monitoring / screening / reassessment only".
- **§5 restatements.** See §13.5.
- **§5 refinements.** Unchanged under the crosswalk, except:
  - R132 and R133 now refine R130;
  - R202 refines R140, and R205 refines R141;
  - R160 and R214 are added.
- **§6 groups.** G01–G21 have the crosswalked members. G22–G25 are added (§13.3).
- **§6 other relations.** `follows` R197 → R196 and R240 → R239. `alternative-to` R150 → R149. `conflicts-with` R212 → R134, R162, R232. `about` as in §13.3.
- **§7 omissions.** R131, R138 and R177, with the same statements.

### 13.10 Verification

Run from the repository root. `$K` = `docs/superpowers/records/pathway-language/composition`.

| Check | Command | Result |
|---|---|---|
| Corpus hashes | `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; `RESULT: pass (0 problems)` |
| Repaired records | `python3 -I $K/artifacts/K1/check-records.py $K/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` | `RESULT: pass (0 problems)`; summary in §13.9 |
| Pilot, unchanged | `… check-records.py $K/artifacts/K1/records/GBS-Pregnancy-Care-Plan.json`; `git diff 2974d3b --` pilot records, checker, PROTOCOL, schema | pass; no diff |
| Checker self-test | `… check-records.py --self-test` | `self-test: 89/89 controls behaved as intended` |
| Negative controls | `python3 -I $K/K1b/check-batches.py --controls <repaired records>` | all 8 behaved as intended: positive copy passes; E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP, E-CUE caught |
| Batch pack and dispatcher | `python3 $K/K1b/check-batches.py`; `--next` | 0 errors; `review K1b.1` |
| Change scope | `python3 $K/K1b/check-batches.py --scope K1b.1 230b005bbce3812a9e2e78c8eaca0768a4c7b01d HEAD` | 0 errors; 3 files (records, this artifact, batch tracker) |
| Composition pack | `python3 $K/check-pack.py` | 0 errors |
| Protected inputs | `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean; PASS |

**Semantic fault checks.** Each fault was reintroduced in a temporary copy of the repaired records, with the checker unchanged:

| Fault reintroduced | Variant | Checker |
|---|---|---|
| 1. combined action (R129 removed, R130 "Identify and monitor …", G22 dropped, `about` adjusted) | consistent | **pass**: not caught |
| 1b. R130 statement only made compound | — | **pass**: not caught |
| 2. R153 `depends-on` removed | pattern left | `E-PATTERN` caught (pattern no longer supported) |
| 2b. R153 `depends-on` and `dependent-decisions` both removed | consistent | **pass**: not caught |
| 3. R160 back to `restates` R155 | — | **pass**: not caught |
| 4. unconditional `shares-evidence-with` R183 → R152 | patterns left | `E-PATTERN` on both records |
| 4b. same, with `shared-evidence` added to both | consistent | **pass**: not caught |
| submitted file at `130d537` (all three findings present) | — | **pass** |

The checker verifies that patterns are consistent with the relations supplied. It cannot tell whether an action is compound, whether a dependency is missing, whether a restatement adds detail, or whether shared evidence is supported. Those four classes need semantic review against the source, which the audits in §§13.3–13.6 supply. As the review instructed, no checker rule was added.

**Other confirmations.**
- **References and unrelated records.** No orphaned reference, and no unintended change to unrelated records (§13.2, §13.8).
- **Guards and readings.** Applicability and guard polarity are kept on every split: the shared guards are positive and on every member. No reading was promoted to definitive: the new timings are attached only where every reading holds, and the reading-dependent counts are unchanged.
- **Excerpts and counts.** Every excerpt is checked by the checker. Every count in §13.9 was recomputed from the records file.

### 13.11 Remaining uncertainties and limitations

- **Audit-found dependencies.** The three edges at 274 and 303 are a judgement that "the distinction … fundamentally changes management" and the differentiation parenthetical state consumption explicitly. A reviewer may prefer the narrower reading, which would remove R223 and R224, and possibly R250.
- **Borderline compound entries.** R148 ("free T4 and TRAb") and R245 ("ICU admission with supportive care") are kept as one action each (§13.3).
- **R214.** A second recommending body is treated as added detail (`refines`). The case for `restates` would be that attribution is not care content.
- **Timing scope.** Timing for the second action of each goal pair stays open (qualifier-scope), not attached.
- **Process limits.** One analyst, with the records regenerated by the uncommitted scratch generator and revalidated by the checker. Semantic classes still rely on review, as above.

### 13.12 Handoff

K1b.1 returns to `in-review` for re-review under [K1b/REVIEW.md](../../K1b/REVIEW.md). The review file is unchanged. K1b.2–K1b.8 stay queued. No `D-K1b-n` decision is raised, and no blocker was needed.

## 14. Repair 2 (2026-12-16): re-review F4, source attribution in R183

The [re-review](../../reviews/K1b/K1b.1.md) at `857e9a43` closed F1–F3 and raised F4: the R183 clarification added in repair 1 attributes its result to a test the source does not name. The repair was claimed at `0e383a3`, and its baseline is `857e9a4334e9329fb8cbe67b4d9581b6a424a27f`. F1–F3 and their records are not reopened.

### 14.1 Reproduction

The pinned source (`ea4a6cea…`) was checked against the re-review:

| Fact | Source | Confirmed |
|---|---|---|
| INT-002 instructs a TRAb check | 149 "Check TRAb to differentiate Graves' from gestational thyrotoxicosis" | yes |
| INT-007 is the fetal ultrasound entry | 186–192, "Description: Fetal ultrasound surveillance for high-risk pregnancies" | yes |
| INT-008 is the counseling entry that contains line 198 | 194–199, "Type: EDUCATION", "Description: Differentiation of Graves' disease vs gestational thyrotoxicosis counseling" | yes |
| INT-008 instructs no TRAb check | 198 instructs only "Explain that …"; there is no "check", "obtain" or test instruction in 194–199 | yes |
| Line 198 does not say which measurement produced "TRAb-positive" | 198 "TRAb-positive requires ongoing antithyroid therapy" names no test, time or entry | yes |

Repair 1 got this wrong in three places:

- **R183's ambiguity** said "the result it reads would be the TRAb check of this entry's own Instructions or of INT-002 (line 149)". That invents a check in INT-008, and it asserts that the result must come from one of two checks. Neither is supported by the source.
- **§13.6** called R183's entry INT-007. It is INT-008.
- **§13.6 outcome.** It concluded "insufficient evidence in either reading". That overlooked the second branch of §7.6: shared evidence also holds when "both decisions name the item as an input in the same terms".

### 14.2 Correction

There is one change in the records: THY-R183 `ambiguities[0].description`. The statement, citations, modality, both readings, conditions, provenance, relations and patterns are unchanged.

Before (`857e9a4`):

> The sentence follows 'Explain that …' in the same Instructions field; the words leave open whether it continues the content to be explained (counseling) or states a care requirement directly. Shared evidence (§7.6): only under the direct-requirement reading would this record read a patient's TRAb-positive result as a decision input, as the line 150 definition does; even then the source does not state that both read the same measurement (different entries, no stated reuse), so no shares-evidence-with relation is recorded under either reading. Under the direct-requirement reading the sentence would also be a conditional follow-up on a TRAb result (§7.10), and the result it reads would be the TRAb check of this entry's own Instructions or of INT-002 (line 149); that follow-up exists only in one reading and is described here, not recorded (§9).

After:

> The sentence follows 'Explain that …' in the same Instructions field (INT-008, an education entry); the words leave open whether it continues the content to be explained (counseling) or states a care requirement directly. Shared evidence (§7.6) depends on the reading. Under the counseling reading this record is explanation content and does not itself use a TRAb-positive result as input to a care decision, so nothing is shared. Under the direct-requirement reading this record and the line 150 definition (THY-R152) both name 'TRAb-positive' as a decision input in the same terms, which meets the same-terms branch of §7.6; the relation therefore holds in that reading only and is described here, not recorded (§9). Neither line identifies a particular test, measurement or encounter as the source of the result, so the shared input is the stated term, not a shown reuse of one physical measurement. Under the direct-requirement reading the sentence could also be read as a conditional follow-up on a TRAb result (§7.10); the source does not say which earlier action produced that result, so no producer is assigned and no follows relation is recorded.

**Artifact changes.**
- §13.6 is rewritten in place and marked as corrected here. It now gives:
  - the right entry, INT-008;
  - no local test;
  - the same-terms branch of §7.6;
  - the reading-dependent outcome;
  - the distinction between the shared stated term and reuse of one physical measurement.
- §13.7 and §13.8 point to this section.
- §13.4 already said only that R183 reads a raw result and that its possible follow-up depends on the modality reading. It names no test, so it is consistent and unchanged.

**Provisions applied.**
- **§7.6.** The same-terms branch: R152 and R183 both name "TRAb-positive" as a decision input under the direct-requirement reading.
- **§9.**
  - The relation holds in one reading only, so it is described in the ambiguity and not recorded.
  - No reading is chosen, and both readings keep their wording.
  - "A reading never supplies content the source lacks", and that includes a producing test.
- **§7.10.** The possible conditional follow-up would need a `follows` relation to the earlier action. The source names no such action, so none is assigned.
- **§11.** Linking a result to a test the text does not name would be adding a link. Under the interpretation class, that is done only where the text supports a single candidate. Here there is no stated candidate, so no link is made.

**Why no count changes.**
- **No relation was added.** The `shares-evidence-with` relation would be reading-dependent, and §9 keeps reading-dependent relations out of `relations`.
- **No pattern changed.** `shared-evidence` is derived from that relation (§7.17). It is not among the reading-dependent patterns that come from per-reading logic, since R183's ambiguity is non-structural and has no logic. The definitive `shared-evidence` count stays 0, so the conservative count is preserved.

### 14.3 Verification

**JSON comparison with the baseline.** A field-by-field walk of the records at `857e9a4` and at the repair found:
- `changed values: 1`: `$.requirements[THY-R183].ambiguities[0].description`;
- the same ids in the same order;
- identical counts.

The walk was probed first: a copy with one added relation was reported as a second changed value.

| Measure | Baseline `857e9a4` | Repaired |
|---|---|---|
| Records / distinct | 132 / 125 | 132 / 125 |
| Conditions / groups | 165 / 25 | 165 / 25 |
| dependent-decisions / other / temporal | 6 / 37 / 75 | 6 / 37 / 75 |
| restates / refines / depends-on | 7 / 75 / 6 | 7 / 75 / 6 |
| Ambiguity records (structural) / omissions | 15 (7) / 3 | 15 (7) / 3 |
| Definitive patterns | alternatives 2, follow-up 2, conflicting 4, conjunctions 22, dependent 6, exclusions 3, missing-source 3, multiple-indications 4, other 37, repeated 20, prerequisites 2, temporal 75 | identical |
| Reading-dependent patterns | conjunctions 5, multiple-indications 4 | identical |

| Check | Command | Result |
|---|---|---|
| Corpus hashes | `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK; `RESULT: pass (0 problems)` |
| Repaired records | `… check-records.py $K/artifacts/K1/records/hyperthyroidism-pregnancy-structured.json` | `RESULT: pass (0 problems)`; summary identical to §13.9 |
| Pilot, unchanged | `… check-records.py $K/artifacts/K1/records/GBS-Pregnancy-Care-Plan.json` | pass; no diff since `857e9a4` in pilot, protocol, schema, checkers, corpus or reviews |
| Checker self-test | `… check-records.py --self-test` | 89/89 |
| Negative controls | `python3 -I $K/K1b/check-batches.py --controls <records>` | all 8 behaved as intended |
| Batch pack and dispatcher | `python3 $K/K1b/check-batches.py`; `--next` | 0 errors; `review K1b.1` |
| Change scope | `python3 $K/K1b/check-batches.py --scope K1b.1 857e9a4334e9329fb8cbe67b4d9581b6a424a27f HEAD` | 0 errors; 3 files (records, this artifact, batch tracker) |
| Composition pack | `python3 $K/check-pack.py` | 0 errors |
| Protected inputs | `node $K/artifacts/K0/check-protected.js` | 450 protected files; 0 problems |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean; PASS |

**Source grounding of each assertion added in this repair:**

| Assertion | Support |
|---|---|
| Line 198 is in INT-008, an education entry | 194 "INT-008:", 195 "Type: EDUCATION" |
| It follows "Explain that …" in the same Instructions field | 198 |
| R152 names "TRAb-positive" as a decision input | 150 "TRAb-positive indicates Graves' disease" |
| Under the direct reading, R183 names it as a decision input | 198 "TRAb-positive requires ongoing antithyroid therapy"; reading-dependent, carried by R183's existing readings |
| Neither line names a test, measurement or encounter | 150 and 198; neither contains one |
| INT-008 contains no instruction to check TRAb | 194–199 |
| The source does not say which earlier action produced the result | 198; no reference to an earlier test |
| Same-terms branch, one-reading relation, no producer | PROTOCOL §7.6 and §9 (method, not source claims) |

No factual assertion relies on clinical knowledge. The readings remain the source's own words.

### 14.4 Limitations

- **Shared input.** Under the direct-requirement reading, the shared input is the stated term "TRAb-positive". Whether R152 and R183 refer to the same patient's same result is not established by the source and is not claimed.
- **No checker check.** The checker cannot verify prose in an ambiguity description. This repair is verified by the JSON comparison and the grounding table above, and needs semantic re-review.
- **Earlier artifact prose.** §13.6's other examined pairs and the repair 1 tracker log entry ("insufficient in either reading") are left as history. The tracker entry for this repair records the correction.

### 14.5 Handoff

K1b.1 returns to `in-review` for re-review of F4. The review file is unchanged. K1b.2–K1b.8 stay queued, and no decision or blocker is raised.
