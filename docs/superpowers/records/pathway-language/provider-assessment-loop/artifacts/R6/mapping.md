# R6 — Source-to-model mapping and experimental assumptions

Written before the companions were compiled or any trial case was run. EXPERIMENTAL and NONCLINICAL. These tables separate three kinds of content:
- what the source states;
- what a labelled companion assumes so that it can run;
- what stays unresolved.

The accepted R1 sketches ([GERD](../R1/gerd-education.sketch.ppl.json), [UTI](../R1/uti-education.sketch.ppl.json)) are the source models and are not edited. The companions ([GERD](gerd-education.companion.ppl.json), [UTI](uti-education.companion.ppl.json)) are separate labelled copies.

## Source pins

| Example | Corpus file | SHA-256 (matches `corpus/manifest.json`) | Action line | Companion context passage |
|---|---|---|---|---|
| GERD | `GERD-Pregnancy-Care-Pathway.txt` | `937859b9b22f672e4d212cdd99b188f1e1d12b6cd4217459155d2c34a8f67032` | 109 "Eat smaller, more frequent meals (4-6 small meals vs 3 large meals)", under 104 "FIRST-LINE: LIFESTYLE AND DIETARY MODIFICATIONS (Grade B-C Evidence)" and 106 "Dietary Recommendations:" | 68 "CLINICAL DIAGNOSIS", 71 "Symptom-Based Diagnosis:", 72 "GERD diagnosis in pregnancy is primarily clinical. …" |
| UTI | `UTI_Pregnancy_Care_Pathway.txt` | `f8b6ed55c0b5100bf2f69db9ce7264fa8b3ffc3375551d947fe9add7d4173188` | 153 "- Patient education on adequate hydration", under 148 "Mitigation Strategies" | 140 "Risk Stratification for Progression", 141 "Without treatment of ASB:", 145 "With acute cystitis:" |

Each companion carries the sketch's action reference unchanged, plus one context reference (`src.gerd.l68-72`, `src.uti.l140-146`) cited by its query. The context reference is cited only for the wording of the assumption; the source does not state it as the indication. The trial script checks every quoted line in both companions against the corpus files.

## Assumption register (companions only)

| ID | Companion element | Assumption | Status and limit |
|---|---|---|---|
| A-SCOPE | `applicability: {all: []}` | Unconditional trial scope | Experimental. Does not answer `H-SCOPE` |
| A-IND | `indication: {ref: p.*.clinician-reported}`. The predicate is `evidenceValue(q.*.clinician-reported)` | The education is considered when a clinician has documented the trial concept (GERD: clinically diagnosed GERD; UTI: current UTI, meaning asymptomatic bacteriuria or acute cystitis) | Experimental (R1-G1). Does not answer `H-EDU-INDICATION`. The engine does not derive the concept; it evaluates a recorded assertion |
| A-ADM | `admissible`: same episode, same encounter, `assertionKind in [ClinicianDocumented]` | Only a clinician-documented assertion in the current encounter counts | Experimental. Same-encounter is forced by the subset (L-1). Patient reports are excluded by choice |
| A-SRC | `sources: [s1, s2, s-assess]`; record type `demo-model/DemoAssessment@0.1`; correction authority `demo-policy/same-source-amend@1`; value set `trial-vs/r6-*@0` with one code in `trial-r6-cs` | Fictional chart sources, the B2b-P1 answer channel, and reused fictional record type and policy. The new code system is fictional | Experimental. Reused so that the existing coverage fixtures (`try/assess/*.json`) apply unchanged |
| A-PRE | `prerequisites: []` | An intentional trial assumption that nothing is required first | Experimental. The source's silence does not prove none; the sketch keeps `H-EDU-PREREQUISITES` |
| A-EXC | `exclusions: []` | An intentional trial assumption of no exclusion | Experimental. The source's silence does not prove none; the sketch keeps `H-EDU-EXCLUSIONS` |
| A-SAFE | `safety: {policy: "nonclinical-no-safety-checks@0"}` | A trial setting (D-R1-3) | Not a clinical exemption or safety assessment; the sketch keeps `H-EDU-SAFETY` |

`review: clinician_required` is engineering (D-R1-4) in both the sketch and the companion. It is not an assumption.

## GERD (line 109)

| Source passage | Authored element | Kind | Citation or rationale |
|---|---|---|---|
| 109 "Eat smaller, more frequent meals (4-6 small meals vs 3 large meals)" | `action.text` in sketch and companion, verbatim | Source-explicit | `src.gerd.l104-110` |
| 104 "FIRST-LINE … (Grade B-C Evidence)", 106 "Dietary Recommendations:" | Citation quote only | Source-explicit context | The grade is not an executable field (Stage A §8; R1 §1) |
| Who the advice is for (not stated in 104–110) | Sketch: `H-EDU-INDICATION`. Companion: A-IND | Unresolved in the source; experimental assumption in the companion | Context 68–72: diagnosis is "primarily clinical", so a clinician-documented assertion is the trial stand-in |
| "FIRST-LINE" in a stepped-care approach (101–104) | Not modeled | Unresolved | A treatment-history condition cannot be expressed (R1-G1) |
| 72 "without alarm features"; alarm symptoms 85–92; third-trimester consideration 94–98 | Not modeled; companion `exclusions: []` (A-EXC) | Unresolved (source); experimental assumption of none (companion) | The source attaches these to empiric therapy and to evaluation, not to line 109. Whether they exclude dietary advice is a clinical question |
| No prerequisite stated | Sketch: `H-EDU-PREREQUISITES`. Companion: A-PRE | Unresolved / experimental | R1 §5 |
| Pregnancy population and encounter scope | Sketch: `H-SCOPE`. Companion: A-SCOPE | Unresolved / experimental | Q14 remains open |
| No safety requirement stated | Sketch: `H-EDU-SAFETY`. Companion: A-SAFE | Unresolved / trial setting | Stage A §8.1; D-R1-3 |
| Lines 107, 108 and 110 (other dietary bullets) | Not modeled | Out of scope | One action per Recommendation (C4) |

## UTI (line 153)

| Source passage | Authored element | Kind | Citation or rationale |
|---|---|---|---|
| 153 "- Patient education on adequate hydration" | `action.text` in sketch and companion, verbatim | Source-explicit | `src.uti.l148-155` |
| 148 "Mitigation Strategies", within 140 "Risk Stratification for Progression" | Citation quote only | Source-explicit context | — |
| Who it is for. 149 "Universal screening at first prenatal visit" is in the same list, so the list mixes universal and condition-targeted strategies; 141 ASB and 145 acute cystitis are the progression contexts | Sketch: `H-EDU-INDICATION`. Companion: A-IND (current ASB or cystitis, clinician-documented) | Unresolved in the source; experimental assumption in the companion | Alternatives not chosen: universal (`indication: {all: []}`), which would leave nothing to ask; risk-factor-based (127–138), which would need several assertions or derivation |
| Risk factors 127–138 | Not modeled | Unresolved | R1-G1 |
| No exclusion stated | Sketch: `H-EDU-EXCLUSIONS`. Companion: A-EXC | Unresolved / experimental assumption of none | Silence is not proof of none |
| No prerequisite stated | Sketch: `H-EDU-PREREQUISITES`. Companion: A-PRE | Unresolved / experimental | — |
| Scope | Sketch: `H-SCOPE`. Companion: A-SCOPE | Unresolved / experimental | — |
| No safety requirement stated | Sketch: `H-EDU-SAFETY`. Companion: A-SAFE | Unresolved / trial setting | — |

## The provider question and its effect (both companions, same mechanism)

| | GERD companion | UTI companion |
|---|---|---|
| Asked to affirm or deny | "does the clinician report a clinical diagnosis of GERD for this patient?" in this episode and encounter | "does the clinician report a current urinary tract infection (asymptomatic bacteriuria or acute cystitis) for this patient?" in this episode and encounter |
| `affirmed` | Recorded as a ClinicianDocumented Affirmed record on `s-assess`. With complete coverage and no admissible Denied record, the query is Known(true) and the predicate True | Same |
| `denied` | Known(false), so the predicate is False. This refutes the trial concept for this evaluation only | Same |
| What it does not establish | A diagnosis, clinical eligibility, safety, approval, an order or delivery | Same |
| Effect on the Recommendation | `I = all(applicability, p)`, with `P = True` (A-PRE) and `X = False` (A-EXC):<br>• I True → `Proposed / ELIGIBLE`;<br>• I False → `NotApplicable / NOT_INDICATED`;<br>• I Unknown → `Unresolved / ELIGIBILITY_UNRESOLVED` | Same |
| Required assumptions | A-SCOPE, A-IND, A-ADM, A-SRC, A-PRE, A-EXC, A-SAFE | Same |

## Reuse of prior approvals

- **D-R1-1..7** (declaration, groups, action and identity, nonclinical safety statement, review, output, preview marking, applicability edge) cover the Recommendation constructs used here.
- **B1, B2a and B2b** (authored assessment, response binding, evidence and coverage) cover the request → answer → evidence → next-snapshot mechanism for an explicit-assertion-v0 query with an authored assessment. They are reused for the mechanism only.
- **Not reused:** the synthetic `q.demo` / `p.demo` alarm and symptom predicates and their scenarios' meaning. No prior approval covers using any predicate as education eligibility. The companions' concepts are new and only experimental.

## Decisions

**No owner decision is requested.** Accepted R1-G1 states that the trial companion "must state explicitly which reported assertion it uses as a labelled experimental assumption". A-IND does exactly that, confined to labelled nonclinical copies. It fills no sketch hole, and the engine is unchanged.

**Review point.** If the owner or reviewer judges that the wording of A-IND (naming GERD or UTI) is itself a clinical interpretation needing sign-off, the alternatives are:
- (a) keep the wording, as now;
- (b) replace both concepts with a neutral fictional item, as in the existing synthetic trials. This loses the source link of the condition but changes no case outcome.

The trial results do not depend on that choice.

## Language limitations met while mapping

| ID | Limitation | Minimal example | Effect here |
|---|---|---|---|
| L-1 | explicit-assertion-v0 requires both the same-episode and the same-encounter rule (`compile.ts`, admissible checks) | "Any clinician documentation of GERD in this pregnancy episode" cannot omit the encounter rule | A-ADM includes same-encounter by necessity. A same-episode assertion from an earlier encounter is inadmissible (case C5b) |
| L-2 | One explicit Affirmed/Denied assertion per query. No derivation, temporal window or treatment history (R1-G1) | "first-line" (no prior therapy) or "symptoms without alarm features" | Kept unresolved, not modeled |
| L-3 | Raw execution and raw preview need at least one query (R1-G2) | Raw preview of either sketch | The sketch runs only through supplied-results preview; no dummy query is added |
| L-4 | No authored `any`/`not` in an indication | "GERD and not an alarm symptom" as one indication | Would need the exclusion group instead; not modeled |
| L-5 | Needs are query-level only, with no recommendation-level Need (D-R1-5) | "What would make this education proposable?" | Case C1 shows the query Need; the Recommendation reports `unresolvedComponents` |
