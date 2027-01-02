# Design research: what a care-plan language must be, and whether the current direction is right

Date: 2026-12-30. Branch: `docs/ppl-design-research`. Status: research record, not a specification. Nothing here is approved design.

**Who wrote this and what it is worth.** This report was written by a language model asked to reason as an experienced obstetrician and as a programming-language researcher. It is neither. Every clinical reading below is an informed interpretation of the supplied care plans. It is not clinical confirmation and not clinical advice. Where a design choice rests on a clinical judgement, the judgement is named and left for a real clinician. No example in this report is a rule the language should hard-code.

**How claims are labelled.**

- **Verified** — read in this session, with file and line, or a web page opened in this session.
- **Reported** — a document or a search-result summary says so; the underlying page was not opened (several journal sites refused automated reading).
- **Judgement** — the author's own reasoning.

**Order of work.** Part 1 was written and saved before the two current design specifications were opened, so that it would not be anchored on them. Part 2 was written afterwards. The one-page summary at the top was written last.

**Short names for the care plans** (all under `docs/`):

| Short name | File |
|---|---|
| CHTN | `superpowers/records/pathway-language/corpus/Chronic_Hypertension_Pregnancy_Care_Pathway.txt` |
| GBS | `superpowers/records/pathway-language/corpus/GBS-Pregnancy-Care-Plan.docx.txt` |
| GERD-C | `superpowers/records/pathway-language/corpus/GERD-Pregnancy-Care-Pathway.txt` |
| GDM | `superpowers/records/pathway-language/corpus/gestational-diabetes-care-plan.txt` |
| HDP | `superpowers/records/pathway-language/corpus/hypertensive-disorders-pregnancy-care-pathway.txt` |
| THY | `superpowers/records/pathway-language/corpus/hyperthyroidism-pregnancy-structured.txt` |
| PUS | `superpowers/records/pathway-language/corpus/pregnancy-prior-uterine-surgery-care-pathway.txt` |
| UTI-C | `superpowers/records/pathway-language/corpus/UTI_Pregnancy_Care_Pathway.txt` |
| TL | `superpowers/records/pathway-language/corpus/temporal-logic-in-prism-node-pathway.txt` (design note) |
| TA | `superpowers/records/pathway-language/corpus/time-acuity-reading-of-data.txt` (design note) |
| GERD-D | `care-plans/gerd-pregnancy-care-plan.txt` |
| RH | `care-plans/rh-negative-pregnancy-care-plan.txt` |
| STREP | `care-plans/strep-throat-care-plan.txt` |
| UTI-D | `care-plans/uti-pregnancy-care-plan.txt` |

A citation such as "HDP L570" means line 570 of that file. All fourteen files, the corpus README and the manifest were read in full.

---

# One-page summary

**The question.** What is the best way to build a system like this, with a language that is flexible, yet type safe, and able to handle sensitive and nuanced clinical instructions?

**The answer** (Judgement).

Build it in three layers. *Facts* that say what was recorded, about whom, when, how, and whether it can be trusted. *Definitions* that work things out from facts, never guess, and say "unknown, because …" when they cannot. *Recommendations*, each written once, that say how strongly, who decides, when, and why — plus explicit statements of which recommendation overrides which. Keep a small fixed core that knows logic, unknown, quantities, time and explanation, and nothing about medicine. Put each field of medicine in a library written in that same language. Let clinicians review a generated plain-English read-back, not the code.

**How the current direction compares.**

- **The foundation is right, and better than the standards it borrows from.** Flat rules that do not depend on order. Unknown that keeps its reasons and can never quietly become "no". Disagreeing records go to the provider. Unclear source text becomes a marked hole that blocks release. The engine remembers nothing and recomputes from records. I reached the same choices independently in Part 1 before reading the design.
- **The content is missing.** The language cannot say a number, a unit, a date, a gestational age, a dose or a drug. In the care plans those appear on hundreds of lines, in every document, and in every high-risk rule. Of 63 things the care plans need, the approved language can say 11 cleanly, 12 partly, 40 not at all. Of the 22 about time and quantities, 19 are "not at all" and none of the rest involves the language holding a date or a number.
- **The recommendation is too thin.** "Consider, by shared decision" and "required" look the same. There is no "do not", no timing, and no way to say one recommendation overrides or needs another.
- **The graph is a good way to write and explain "many reasons, one recommendation". It is not the centre.** Most care-plan content is "classify, then look up the care for that class". The design already compiles the graph to flat rules; that is the right way round.
- **"Restating" a fact differently inside a route should wait.** It lets one fact have two answers for one patient, and it cannot express the context-dependence the care plans actually have.
- **The primary objective — English to code, with the meaning checked — has no planned work.** The plan says so itself. The ban on numbers makes it harder: thresholds end up in invented question wording, and one word changed three results in the trial.

**The three most important recommendations**

| # | Recommendation | Confidence |
|---|---|---|
| 1 | **Design numbers, units, dates, gestational age, time windows and "valid for" now**, as a small first cut, before the record formats and the graph are built. A threshold can still be answered by the provider; the point is that it is typed, checkable and matched to the source. | **High** that it is needed and that it is the largest gap. **Medium** on how small the first cut can be. |
| 2 | **Give recommendations strength, a decider, "do / do not", timing, a structured action, and named relations to each other** (overrides, alternative, requires). | **High** for strength and "do not". **Medium** on the exact scale, which a clinician must set. |
| 3 | **Specify and build the checking of translations**: an inventory of every source sentence, a generated plain-English read-back, numbers and codes matched to the source, test patients written by a different model that never sees the code, and a clinician's signature on the bundle. | **High** that it is required. **Medium** that the proposed parts are sufficient; the first trial showed how easily such checks miss things. |

**Where I disagree with the current direction, and how strongly**

| Point | Strength |
|---|---|
| Building about sixty slices before numbers and time are designed | Strong |
| No strength, decider or "do not" on recommendations | Strong |
| `restate` | Fairly strong: defer it |
| Format work (JSON removal, identities) ahead of content | Moderate: an ordering point, not a reversal |
| Interrupting the provider for disagreements that change nothing | Moderate, and only a clinician can settle it |
| The graph itself | Mild: keep it small; do not describe it as the plan's memory |

**What this report cannot tell you.** No clinician has checked it. The care plans were taken as given, and they contradict themselves and each other in places listed in Part 1. No code was read. Section 2.10 gives the strongest case against these recommendations; the best of it is that richer guideline languages have been built before and nobody could write in them.

---

# Part 1 — An independent view, formed before reading the current design

## 1.1 What the care plans are, read as a clinician would read them

Judgement, from reading all twelve care plans:

A care plan is not one thing. Each document mixes five kinds of content, and each kind has a different logical shape.

1. **A classification.** "Which condition, and how bad?" Gestational hypertension, preeclampsia with or without severe features, HELLP, eclampsia, superimposed preeclampsia (HDP L57–223). GDMA1 or GDMA2 (GDM L286–298). Bacteriuria, cystitis, pyelonephritis (UTI-C L57–83). Scar risk tiers (PUS L57–89). The classes are defined by thresholds, counts, timing and exclusions.
2. **A bundle of care for each class.** Monitoring frequency, tests, drugs, delivery timing, each given as a table keyed on the class (CHTN L271–277, L305–311, L343–351; GDM L345–351; PUS L244–299). This is the bulk of every document.
3. **A calendar.** Things that fall due at a point in the pregnancy or a fixed time after an event, whatever else is happening (GBS L13; RH L221; HDP L1178–1211; GDM L257–261).
4. **A few true step-by-step ladders.** Give this; reassess in ten minutes; if still high give more (HDP L687–694). Treat; test of cure; if it failed, change drug and test again (UTI-C L286–301). Lifestyle, then antacid, then H2 blocker, then PPI (GERD-C L101–216).
5. **Rules that cut across everything.** "ALWAYS TREAT SEVERE-RANGE BP … In ANY pregnancy, regardless of underlying diagnosis" (HDP L570–571). "Maternal Indications for IMMEDIATE Delivery Regardless of Gestational Age" (CHTN L353). "Medical interventions … should never be delayed solely to achieve 4 hours of coverage" (GBS L46).

A clinician holds all five in mind at once. The patient is *in* a class, *at* a point in pregnancy, *part-way through* at most one or two ladders, and *always* subject to the cross-cutting rules. And she usually has more than one care plan running.

## 1.2 What the language must be able to say

Each requirement has an ID so Part 2 can refer to it. "How often" is a rough count over the twelve care plans (plus the two design notes where they add a requirement). "Risk" is the author's judgement of harm if the language gets it wrong; a clinician must confirm the ranking.

Rough word counts over all fourteen files, to give scale (Verified by a line count in this session): lines mentioning a dose or measurement unit (mg, mcg, units, mEq, mmHg, CFU) 342, in all 14 files; "weeks" 257 lines in 14 files; "trimester" 156 in 12; "postpartum" 139 in 12; "may" 119 in 14; "consider" 83 in 14; "avoid" 73 in 11; "contraindicat…" 56 in 9; "must / required / mandatory" 56 in 10; "should" 50 in 11; hedges such as "typically", "approximately", "some experts", "most centers" 64 in 10; "unless / except / regardless" 35 in 8; "unknown / unavailable / pending" 29 in 7; patient-choice words (shared decision, preference, declined, consent, desires, request) 19 in 9.

### A. The shape of the logic

| ID | Requirement | Evidence (Verified) | How often | Risk |
|---|---|---|---|---|
| S1 | **Classify first, then act on the class.** Classes are defined by criteria; some are exclusive, some overlap. | HDP L57–223; GDM L286–298; UTI-C L57–83; PUS L57–89. Exclusive against overlapping classes: TA L52, L60. | Every plan | High |
| S2 | **Many reasons, one recommendation.** The recommendation must be written once and reachable from every reason. | Intrapartum antibiotics from: bacteriuria or prior affected infant (GBS L14–16), positive culture (GBS L123), unknown status plus any of five risk factors (GBS L76–81). Aspirin from any one high-risk factor or two moderate ones (HDP L248, L280). Immediate delivery lists (HDP L1016–1033). Magnesium (HDP L805–808). Admission (UTI-C L387–398). | At least 10 plans, usually several times each | High |
| S3 | **A later step depends on an earlier one having happened, or on its result.** | Test of cure 1–2 weeks after treatment ends (UTI-C L289). "If Patient ALREADY on Magnesium" (HDP L961). "Repeat PAS evaluation if initially concerning" (PUS L175). Repeat antibody screen before the 28-week dose (RH L106, L222). "> 12 weeks since last RhIG" (RH L224). Step down "if symptoms controlled for 4–8 weeks" (GERD-C L361). | Every plan | High |
| S4 | **Bounded ladders and loops.** Escalate, reassess, repeat, with a stated limit and an exit to a person. | HDP L690–694; UTI-C L297–301; GERD-C L425–429; CHTN L150–152. | About 8 plans | High |
| S5 | **Cross-cutting overrides.** One rule defeats others whatever branch the patient is on. | HDP L570–575; CHTN L353–364; GBS L46; "DO NOT delay delivery for steroid completion if unstable" (HDP L1053); "DO NOT transfer patient before initiating treatment" (HDP L670). | Most plans | Highest |
| S6 | **Several things at once.** Surveillance, drugs, labs and teaching run in parallel, not in sequence. | "STEP 2 … (Concurrent)" (PUS L509); every monitoring table. | Every plan | Medium |
| S7 | **Several care plans for one patient, which interact.** | Group B strep bacteriuria found in the urinary plan decides labour antibiotics months later (UTI-C L276–279; UTI-D L305). Reflux symptoms with epigastric pain in the third trimester must trigger a preeclampsia work-up (GERD-C L95–98). Misoprostol is allowed for induction in the hypertension plan (HDP L1094) and contraindicated with a uterine scar (PUS L415). Methylergonovine is to be avoided in hypertension (HDP L1135; PUS L578). Metformin is contraindicated with preeclampsia (GDM L200). | 7 or more cross-references found | Highest |
| S8 | **Phases of the episode change the rules.** Antenatal, labour, postpartum, the next pregnancy. | Postpartum treatment threshold differs (CHTN L429; HDP L1268). ACE inhibitors forbidden in pregnancy, preferred after (CHTN L198, L443; HDP L1234–1236). Postpartum glucose test "using NON-PREGNANCY criteria" (GDM L375). | All obstetric plans | High |
| S9 | **Minute-by-minute emergency protocols.** | HDP L687–694, L944–964; PUS L497–519. | 3–4 plans | Highest, and the least suited to this kind of system |
| S10 | **Checklists and prerequisites that gate an action**, including facts about the hospital, not the patient. | PUS L304–322; HDP L1035–1054; reflexes "MUST be present before each bolus" (HDP L853). Facility capability: PUS L137–142; HDP L1037–1041. | 4–5 plans | High |
| S11 | **Scores, counts of factors, and outside calculators.** | Centor points, including a negative point (STREP L281–287). "≥2 required" (HDP L280). "diagnose if >=2 abnormal values" of four (GDM L151). A calculator that must *not* gate eligibility (PUS L113–114). | About 6 plans | Medium to high |
| S12 | **Decision tables**, and what to do when a patient fits more than one row. | GBS L57–73; CHTN L343–351; GDM L345–351; PUS L244–299 (a patient can have two prior cesareans *and* suspected accreta; the document does not say which timing wins). | Nearly every plan | High |

**Answer to "tree, graph, rules, workflow or state machine?"** Judgement: a mixture, and the mixture has a clear centre of gravity. Most content is S1 + S2 + S12: *classify, then look up care for the class*. That is rules and tables over a small set of derived states. A minority is true sequence (S3, S4). A small, very dangerous part is cross-cutting override (S5, S7). Very little of it is a tree: wherever the documents draw an "algorithm" (GBS L116–134; STREP L294–300) the branches re-join at shared recommendations and are cut across by exceptions written elsewhere in the same document (for example GBS L22 qualifies GBS L124).

### B. Time

| ID | Requirement | Evidence (Verified) | How often | Risk |
|---|---|---|---|---|
| T1 | **Gestational age in weeks and days, and windows of it.** | "36 0/7–37 6/7 weeks" (GBS L13); GDM L345–350; PUS L252–293; CHTN L345–351. | All obstetric plans; hundreds of mentions | Highest (delivery timing) |
| T2 | **Trimester, which the documents do not define the same way.** | 0–13 / 14–27 / 28+ (UTI-D L254–264) against <12 / 12–27 / 28+ (RH L206–220). "At term (38–42 weeks)" (UTI-C L176). | 12 files | Medium to high: a drug is "avoided in the first trimester" in one and timed by weeks in another |
| T3 | **Intervals anchored on an event**, with different anchors. | After treatment ends (UTI-C L289); after delivery (RH L113; GDM L257); after discharge (HDP L1184); after the last seizure (HDP L839); after diagnosis (GDM L156); after a dose (THY L215). | Every plan | High |
| T4 | **Recurrence whose rhythm changes.** | Visits every 4 weeks to 28, every 2 to 36, then weekly (HDP L392). Titres every 4 weeks to 24 weeks then every 2 (RH L165). "Continue weekly until TRAb normalizes" (THY L222). Lifelong every 1–3 years (GDM L268). | Every plan | Medium |
| T5 | **Deadlines.** | Treat within 30–60 minutes (HDP L572). Decision to delivery ≤30 minutes (PUS L494). Within 72 hours of delivery (RH L228). | Most plans | High |
| T6 | **Facts that expire.** | Culture "valid if ≤5 weeks old" (GBS L122). Type and screen "<72 hours if high risk" (PUS L319). TA L118–134. | 4–5 plans | High; silent |
| T7 | **Facts that are not yet valid, or are distorted by an earlier treatment.** | TA L92–114 (drug level before steady state). "Passive anti-D from RhIG may cause positive screen for 2–3 months" (RH L243), where a positive screen otherwise means "do NOT give RhIG" (RH L195). | 3 plans plus TA | High; silent |
| T8 | **Windows that close hard and windows that close soft.** | Aspirin after 28 weeks "is unlikely to provide … benefit" (CHTN L134): hard. "Give within 72 hours of event; partial benefit up to 28 days" (RH L218): soft with a tail. TL L72 proposes every end point is soft; the care plans show that is not always so. | Most plans | Medium to high |
| T9 | **Sustained or separated readings.** | Two readings at least 4 hours apart (CHTN L14). "Persistent … for ≥15 minutes" (CHTN L217). "Afebrile for 48 hours" (UTI-C L249). "Hemodynamically stable × 24 hours" (PUS L675). | About 7 plans | High |
| T10 | **Labels that depend on the future, or are revised afterwards.** | Hypertension persisting past 12 weeks postpartum "is reclassified retrospectively as chronic" (CHTN L14; HDP L83, L1210). Culture validity runs to a delivery date not yet known (TA L132). "≥35 years at delivery" (HDP L297). | 3 plans plus TA | Medium |
| T11 | **Order between actions, with a minimum gap.** | "iodine 1–2h AFTER PTU" (THY L215). Two steroid doses "24 hours apart" (HDP L1051). Culture "before starting antibiotics (do not delay treatment)" (UTI-D L242). | About 5 plans | High |
| T12 | **Dates that are themselves revised; the boundary between pregnancies.** | TL L47–48. | Design note only, but it applies to T1 everywhere | High |
| T13 | **Totals across a course.** | "Total Duration: 14 Days IV + Oral" (UTI-C L254). "(max 8 doses)" (PUS L580). | About 6 plans | Medium |

### C. Quantities

| ID | Requirement | Evidence (Verified) | How often | Risk |
|---|---|---|---|---|
| Q1 | **Thresholds with units**, in many units. | mmHg, mg/dL, per µL, CFU/mL, mEq/L, IU/L, multiples of the median, titres such as 1:16. Every plan. Unit confusion already present in the sources: magnesium "4.8–8.4 mg/dL (4–7 mEq/L)" (HDP L842) against "Therapeutic range 4–8 mEq/L" (CHTN L393); toxicity given in mg/dL in one (HDP L882) and mEq/L in the other (CHTN L393). | Every plan | Highest |
| Q2 | **Paired values whose notation is ambiguous.** "≥140/90" means systolic ≥140 *or* diastolic ≥90 (CHTN L14). "<140/90" as a target means both below. The slash hides the connective. | CHTN L14, L142–143; HDP L49, L568. | Both hypertension plans, dozens of times | High |
| Q3 | **Ranges that mean different things.** A dose range the clinician chooses within (CHTN L150). A threshold "130–140 mg/dL per institution" (GDM L143). A hedged threshold: "≥32–34 weeks" (CHTN L334); "typically 1:16–1:32" (RH L165). | Every plan | High: a translator must not silently pick one end |
| Q4 | **Doses computed from the patient.** | "20 mg/kg IV … (maximum 2 g per dose)" (GBS L41). "0.7–1.0 units/kg/day total, 50% basal/50% prandial" (GDM L187). "50mg/kg … (max 1000mg)" (STREP L307). Renal adjustment (HDP L927). Conversion ratio 20:1 (THY L169). | About 7 plans | Highest |
| Q5 | **Thresholds relative to something else.** | ">2× ULN" (CHTN L50), the laboratory's own upper limit. "Doubling of baseline serum creatinine" (HDP L140). "Free T4 at 90–100% of upper limit" (THY L88). Trimester-specific ranges, "when laboratory-specific ranges are unavailable" (THY L270). | About 6 plans | High |
| Q6 | **Trends and rates.** | "drop from 150,000 to 100,000 within 24–48 hours" (HDP L504). "progressive decline is concerning even if >100,000" (HDP L131). TA L70–88. | About 5 plans plus TA | High |
| Q7 | **Counts and proportions over a window.** | "≥2 UTI episodes during current pregnancy" (UTI-C L306). ">20% of glucose values … after 1–2 weeks" (GDM L297). "7+ episodes per year, 5+/year for 2 years" (STREP L236). "<6 movements in 2 hours" (CHTN L267). Too little data must lower confidence and be shown (TL L44). | About 7 plans | Medium to high |
| Q8 | **Running totals and ceilings.** | "Maximum cumulative dose: 300 mg" (HDP L696). "Maximum 3000mg per day … do not exceed 5 doses in 24 hours" (STREP L182). A source arithmetic slip that a typed quantity would catch: "500 mg three times daily (3,000 mg/day …)" (HDP L624). | About 6 plans | High |
| Q9 | **Subjective quantities.** ">50% symptom improvement" (GERD-C L354). | 2 plans | Low |

### D. Facts, and how they are known

| ID | Requirement | Evidence (Verified) | How often | Risk |
|---|---|---|---|---|
| F1 | **History against the present, and this pregnancy against earlier ones.** | "History of preeclampsia" (HDP L250). "GBS colonization in previous pregnancy" (GBS L81). Pregestational diabetes "Does NOT include gestational diabetes diagnosed in current pregnancy" (HDP L266). Counters that reset: "during current pregnancy" (UTI-C L306). Leakage between pregnancies must be prevented (TL L48). | Every obstetric plan | High |
| F2 | **What the patient reports against what a clinician or laboratory records.** | Home blood pressure (HDP L402, L418). White-coat hypertension excluded from the definition (HDP L65). Kick counts (CHTN L267). Glucose logs (GDM L173). A *reported* penicillin allergy, where "up to 90% of patients with reported allergy are tolerant" (GBS L43). | About 8 plans | High |
| F3 | **Not known yet, or cannot be known.** The documents often say what to do in that case. | "When culture results are unavailable at delivery" (GBS L76). "Vancomycin (for clindamycin-resistant or unknown susceptibility)" (GBS L40). Incision type "unknown" as a listed value (PUS L25), with its own rule (PUS L63). "when paternal status unknown" (RH L154). Dipstick "only if quantitative methods unavailable" (HDP L103). | 7 files | Highest |
| F4 | **A negative finding that does not rule the thing out.** | "absence of findings does NOT exclude PAS" (PUS L183–185). Negative rapid test results "do not override clinical risk factors" (GBS L22). "15% of HELLP patients lack hypertension or proteinuria" (HDP L165). | About 5 plans | High |
| F5 | **The absence of a record used as a trigger.** | "AND no aspirin prescription on medication list" (CHTN L583); "AND no NST orders placed" (CHTN L598); "AND no BP follow-up appointment scheduled" (CHTN L603). | 1 plan states it; every "due and not done" reminder implies it | High: "not in the record" is not "not done" |
| F6 | **Facts about someone or something other than the patient.** | The infant's blood group (RH L228). The newborn's own tests (THY L222). Sister or mother (HDP L291). The father (RH L198). The hospital (PUS L137–142). More than one fetus (HDP L255). | About 6 plans | Medium to high |
| F7 | **How a fact was obtained changes what it is worth.** | Culture against rapid test (GBS L21). Unacceptable specimens (GBS L18). Collection time against result time (TL L45). Different assays (TL L49). Device validated for pregnancy (HDP L39). | About 5 plans plus TL | Medium to high |
| F8 | **Baselines.** | Proteinuria "where none was present before 20 weeks" (HDP L204). Baseline creatinine (HDP L140). "Previously well-controlled" (CHTN L288). | 8 files | High |
| F9 | **Findings that count only if nothing else explains them.** | "not accounted for by alternative diagnoses" (CHTN L54). "No other identifiable cause" (HDP L186). | 3 plans | High; needs a person |
| F10 | **An earlier treatment changes the meaning of a later reading.** | "unless antihypertensive therapy initiated before this time" (CHTN L45). Treating mild pressure "may mask disease progression" (HDP L563). RH L243. TA L88. | 4 plans plus TA | High |

### E. How evidence is weighed

| ID | Requirement | Evidence (Verified) | How often | Risk |
|---|---|---|---|---|
| E1 | **The care plan itself ranks kinds of evidence, for one question at a time.** | Quantitative protein over dipstick (HDP L103, L473–476). Culture over rapid test (GBS L21–22). Laboratory-specific range over the generic one (THY L270). Backup culture after a negative rapid test in children but not adults (STREP L298–299). Collection time, not result time (TL L45). | About 6 plans | High |
| E2 | **Clinical risk can outrank a negative test.** | GBS L22; "GBS negative → no IAP unless chorioamnionitis develops" (GBS L124); PUS L183. | 3 plans | High |
| E3 | **A newer record replaces an older one only inside its validity**, and a change must be shown, not silently applied. | GBS L122; TL L46–47. | 2 plans plus TL | High |
| E4 | **A standing fact changes how a reading is read.** | The same pressure means "do not treat", "treat" or "emergency" depending on the diagnosis (HDP L559–575; TA L50, L58). | Both hypertension plans; TA | Highest |
| E5 | **When records disagree and the document is silent.** | The care plans almost never address it. The two design notes do: thin data must be "a visible flag requesting interpretation" (TL L44); "The right owner of this judgment is the provider, not the system" (TA L114). | Silent in 12 of 12 care plans | High |

Judgement on E1–E5: the documents do not contain a general theory of evidence. They contain *local* rulings, each tied to one clinical question. That argues for writing the weighing next to the question it serves, and for a default of "ask a person" everywhere the plan is silent.

### F. Strength, exceptions, choice and judgement

| ID | Requirement | Evidence (Verified) | How often | Risk |
|---|---|---|---|---|
| D1 | **Graded strength of recommendation.** At least: must; should; preferred; acceptable; may; consider; avoid if possible; not recommended; contraindicated. Sometimes with a formal evidence grade. | "MANDATORY Indications … OPTIONAL Indications (Clinical Judgment) … NOT Indicated" (HDP L805–817). "strong consideration" (HDP L356). "is reasonable" (GBS L82). "AVOID IF POSSIBLE" (PUS L404). Evidence grades (GBS L231–245; PUS L814–830). | Every plan; see word counts above | Highest: a "consider" shown as a "must" is the classic way decision support insults and misleads |
| D2 | **Contraindication belongs to a drug *for a purpose in a phase*, not to the drug.** Absolute and relative are different. | Misoprostol "CONTRAINDICATED for induction at term … May be used for postpartum hemorrhage management only" (PUS L415–418). ACE inhibitors by phase (CHTN L198, L443). Absolute against relative (GERD-C L318–326; HDP L353). | 9 files | Highest |
| D3 | **Allergy, graded by the kind of reaction.** | GBS L31–35; STREP L309–315; UTI-C L240. | 3–4 plans | Highest |
| D4 | **Lines of therapy and alternatives.** First line, second line, "if first unsuitable", "choose ONE", "only if no alternatives". | CHTN L147, L169, L220; HDP L641; UTI-C L195; GDM L215. | Every plan with drugs | High |
| D5 | **Shared decisions and the patient's choice.** | "(consider via shared decision-making)" (GBS L81). "if insulin declined" (GDM L195). "Patients who decline aspirin should have shared decision-making discussion documented" (HDP L357). "Maternal exhaustion or request" (PUS L438). "Patient desires future fertility" (PUS L559). "patient preference" (RH L208). "discuss if patient has religious concerns" (RH L251). Informed consent elements (PUS L116–143). | 9 files | High |
| D6 | **Explicit hand-off to clinical judgement.** | "as clinically indicated" (CHTN L273). "Individualized" (HDP L1014; GDM L351). "based on clinical judgment" (HDP L840). "anesthesiologist comfortable" (HDP L1110). "without high clinical suspicion" (PUS L63). | 11 files, about 50 lines | High |
| D7 | **Recommendations *not* to do something.** | "DO NOT TREAT MILD-RANGE BP" in two diagnoses (HDP L559). "Do not repeat protein quantification once diagnosis is established" (HDP L479). "Routine antenatal testing: NOT indicated" (GDM L326). "do NOT give RhIG" (RH L195). | Most plans | High |
| D8 | **Local variation the document expects.** | "per institution" (GDM L143). Three equivalent approaches "allowing institutions to choose" (GBS L85). "Most centers use 2 g/hour" (HDP L833). "some centers may attempt …" (HDP L1072). | 4–6 plans | Medium |
| D9 | **Sensitive attributes.** | Race listed as a risk factor with the note "Race is a social construct; disparities reflect systemic racism" and an instruction to "Consider aspirin even with this single moderate risk factor alone" (HDP L314–318). Race-free calculator (PUS L96). "Social factors preventing outpatient compliance" (UTI-C L398). | 5 plans | High: clinical, ethical and reputational |
| D10 | **Reasons travel with recommendations.** Rationale and source are given beside almost every instruction (for example HDP L563; GDM L328). | Every plan | Medium: needed for trust |

### G. Hedged, ambiguous and conflicting instructions

These were found by reading; each is Verified by the cited lines. They matter because a translator, human or machine, will meet them on every care plan.

**Conflicts inside one document**

- Two prior low-transverse cesareans appear under LOW RISK (PUS L62) and "Two or more prior cesareans" under HIGH RISK (PUS L75).
- Severe-range pressure: "single measurement sufficient for treatment initiation" (HDP L50); "sustained for 15 minutes requires immediate treatment" (HDP L668); "on two occasions at least 15 minutes apart" (HDP L126); "Never delay treatment to 'observe' or 'confirm'" (HDP L575).
- Reversed end-diastolic flow: delivery "regardless of gestational age" (HDP L541) and "especially if ≥32 weeks" (HDP L1032); in the other document "regardless of gestational age if ≥32–34 weeks" (CHTN L334).
- Aspirin window: 12–28 weeks (CHTN L122) but the alert fires at 12–16 weeks (CHTN L583).
- Surveillance: "Weekly" or "Once to twice weekly" in the table (CHTN L307–308) but "Order twice-weekly" in the alert (CHTN L599).
- Metformin contraindications: "preeclampsia/IUGR risk" (GDM L200) against "preeclampsia, hypertension, IUGR risk" (GDM L369).
- Fasting glucose: target <95 (GDM L90) but diet-controlled class defined at <105 (GDM L289).
- A delivery-timing row for "GDMA2 suboptimally ctrl" exists in the table (GDM L349) and not in the intervention (GDM L238).
- Nitrofurantoin in the second trimester: "only if no alternatives" (UTI-C L178) against "All standard agents acceptable" (UTI-C L199).
- Drug switch: "at 12–16 weeks" (THY L169), "after 16 weeks" (THY L250), "Complete transition by 16 weeks" (THY L109); schedule days 0–112 and 84–280 overlap (THY L158, L168).
- ACE inhibitors "CONTRAINDICATED in second and third trimesters" yet "DISCONTINUE IMMEDIATELY upon pregnancy confirmation" (CHTN L198, L201).
- The same code for two concepts: 15938005 is "Preeclampsia" (CHTN L35) and "Eclampsia" (CHTN L528). Severe preeclampsia is 7154007 (HDP L23) and 71578004 (HDP L1490).
- "Schedule Days" has no stated anchor: 7 and 14 read as days from diagnosis (GDM L150, L179), 224 reads as days of gestation (GDM L206), 301 as something else (GDM L259).

**Conflicts between documents about the same thing**

- Immediate-release nifedipine: "capsule may be punctured and liquid administered sublingually" (CHTN L235) against "CRITICAL: Never use sublingual nifedipine (risk of severe hypotension and stroke)" (HDP L757).
- Magnesium in renal impairment: creatinine >1.1, reduce to 1 g/hour (CHTN L383) against >1.2, reduce to 0.5–1 g/hour (HDP L927).
- Laboratory monitoring in well-controlled chronic hypertension: "Baseline, then at 28–32 weeks" (CHTN L273) against "Weekly laboratory monitoring" (HDP L398).
- Group B strep bacteriuria treatment threshold: ≥10⁵ (GBS L62; UTI-C L277) against "≥ 10,000 CFU/mL requires treatment" (UTI-D L238).
- Combined hormonal contraception: "relatively or absolutely contraindicated" with chronic hypertension (CHTN L455) against "NOT contraindicated" after hypertensive disorders (HDP L1419). A patient can be in both groups.
- Drug codes for the same drug differ: labetalol 6154 (CHTN L155) and 6185 (HDP L599); betamethasone 1346 (HDP L1051) and 1514 (PUS L269); oxytocin 7731 (HDP L1561) and 7052 (PUS L402).
- Two versions of the same plan differ: screening grade "B" (UTI-C L17) and "A" (UTI-D L66); cephalexin twice daily for 5–7 days (UTI-C L166) and four times daily for 7 days (UTI-D L116).

**Hedges that cannot be made exact without a clinician**

"Some experts advise avoiding …" (GERD-C L148). "Critical titer is typically 1:16–1:32" (RH L165). "most proceed with delivery" (HDP L1072). "potentially 4–6 weeks postpartum" (UTI-C L311). "Controversial" (STREP L338).

Judgement: three consequences follow.

1. The source documents are not consistent enough to be translated faithfully into anything exact. A faithful translation must be able to say "the source is ambiguous here" or "the source contradicts itself here" as a first-class result, and stop for a clinician.
2. Terminology codes copied from these documents cannot be trusted. They must be checked against the terminology, not against the document.
3. Two care plans, each internally fine, can still disagree about one patient. Detecting that is a system requirement, not a property of any one plan.

### H. What is specific to obstetrics, and what would change elsewhere

Judgement, with the strep plan (STREP) as the one non-obstetric comparison in the set.

| Obstetrics | Another field, for example dermatology or general acute care |
|---|---|
| One dominant clock, gestational age, which is itself an estimate that gets revised (TL L47) | Several clocks: age (STREP L285–287), time since symptom onset (STREP L333), time on a drug, body-surface area, season |
| A bounded episode with a known end, then a postpartum tail, then "the next pregnancy" (F1, S8) | Open-ended chronic disease with flares; no natural reset |
| Two or more patients in one: mother, each fetus, then the newborn (F6) | Usually one patient; lesions or body sites become the "many" |
| Almost every drug rule is conditioned on the phase of pregnancy (D2) | Drug rules conditioned on age, weight (STREP L305–307), organ function, pregnancy *potential*, cumulative dose |
| Reference ranges move with the clock (THY L141; TL L26) | Reference ranges move with age or sex |
| Delivery is both a treatment and a deadline | No equivalent |

What does *not* change (Verified in STREP as well as the obstetric plans): scores (STREP L280–292), allergy tiers (STREP L309–315), weight-based doses with ceilings (STREP L307), counts over windows (STREP L236), "consider" against "not routinely recommended" (STREP L350–353), reassess after a fixed interval (STREP L220), return-to-activity conditions joined by AND (STREP L206).

So the split is: **time anchors, episode boundaries, subjects and reference contexts are field-specific; logic, quantities, unknowns, strength of recommendation, evidence reading and explanation are not.** TL L14 and L28–30 reach the same conclusion from the product side.

## 1.3 Prior art: what was tried, what happened, what it teaches

Sourcing note. Journal sites (PubMed, PubMed Central) refused automated page reads in this session, so most findings from the research literature are **Reported** from search-result summaries, not opened papers. Four primary pages were opened and are **Verified**: the CQL Author's Guide, the HL7 Clinical Practice Guidelines guide's knowledge-level page, the CDS Hooks 2.0 specification, and Fowler's event-sourcing article. Where neither applies, the entry is marked **Judgement (general knowledge)** and should be checked before anyone relies on it. All searches used generic terms only.

| Approach | What it got right | What went wrong | Lesson for us | Source and label |
|---|---|---|---|---|
| **Arden Syntax** (1990s on) | One self-contained, readable rule per file ("medical logic module"); clinicians could review them; still in use. | The "curly braces problem": every reference to local data sat inside braces and had to be rewritten per hospital, so rules did not travel. A fix via a standard data model arrived about three decades later (version 3.0 on FHIR). No model of multi-step care over time. | Logic is the easy part; the binding to data is where sharing dies. Bind to a standard data model from day one and keep the binding out of the rule text. | Reported: [PMC1479901](https://pmc.ncbi.nlm.nih.gov/articles/PMC1479901), [PMC7220797](https://pmc.ncbi.nlm.nih.gov/articles/PMC7220797), [vendor note on v3.0](https://medexter.com/company/news-2022/820/amia-2022-annual-symposium-washington-d-c-adressing-the-curly-braces-problem) |
| **GLIF** (GLIF3) | Three explicit levels: a flowchart for people, a computable form that can be checked for consistency, an implementable form bound to a site. | Flowchart-centred; local binding again the hard part; little uptake outside its authors. | Keep the human view and the executable form as two renderings of one thing; make "checked for consistency and completeness" a real, automatic step. | Reported: [GLIF3](https://pmc.ncbi.nlm.nih.gov/articles/PMC2243832) |
| **PROforma** | Four task types only (plan, decision, action, enquiry). Decisions made by collecting *arguments for and against* each option, not by a single yes/no test. Safety treated as a design goal. | Small community; tools tied to one group. | Argument-style decisions fit "consider", competing reasons and explanation better than branch conditions do. A tiny fixed vocabulary can go a long way. | Reported: [syntax and semantics paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC212780), [Fox et al.](https://www.doc.gold.ac.uk/aisb50/AISB50-S05/AISB50-S5-Fox-paper.pdf) |
| **Asbru** | Time is central: every plan has time annotations (earliest and latest start, earliest and latest finish, minimum and maximum duration) relative to a reference point. *Intentions* — states to achieve, maintain or avoid — are written down, so a deviation can still be judged acceptable. | Hard to author; its own papers say protocols are "partly vague and incomplete concerning their intentions and their temporal structure". | Our requirements T3–T11 need exactly this kind of time annotation. But the source text will not supply all the parts; the language must allow "not stated" for each part. | Reported: [Asbru overview](https://www.cvast.tuwien.ac.at/bibcite/reference/220), [design and execution](https://cvast.tuwien.ac.at/bibcite/reference/218) |
| **EON, GUIDE, PRODIGY** | EON and PRODIGY organised a guideline around *patient scenarios / states* from which management choices follow. GUIDE used Petri nets for care flow. | Research systems; not sustained. | "State first, then choices" (our S1) is an old and repeatedly rediscovered shape. | Reported, via the comparison paper below; details are Judgement (general knowledge) |
| **The six-model comparison** (Peleg and others, 2003) | Found the groups *agreed* on plan organisation, an expression language, a patient-data model and data abstractions, and *differed* on decision models, goals, use of scenarios, and structured actions. | — | The parts everyone converges on are safe to fix in the core. The parts they disagree on (how a decision is made; whether goals are explicit) are real design choices and deserve deliberate decisions. | Reported: [PubMed 12509357](https://pubmed.ncbi.nlm.nih.gov/12509357/), [JAMIA](https://academic.oup.com/jamia/article/10/1/52/816551) |
| **Workflow-pattern analysis** of guideline languages (2007) | — | Guideline languages supported at most about half of 43 standard control-flow patterns; they offered "limited additional flexibility" over ordinary business-process languages. A follow-up proposed a *declarative, constraint-based* language instead. | Flowchart control flow is not what made guideline languages special, and it is not where they were strong. Constraints ("B only after A", "never X with Y") may fit better than arrows. | Reported: [PMC2213484](https://pmc.ncbi.nlm.nih.gov/articles/PMC2213484) |
| **SAGE** | Bound everything to standard terminologies and a standard information model; tied recommendations to workflow *contexts* (who, where, what event) and delivered them through the host system's order sets. | Standards of the day did not cover what was needed; ended with the project. | A recommendation needs a delivery context, not only a patient condition. | Reported: [SAGE model](https://pmc.ncbi.nlm.nih.gov/articles/PMC1975799) |
| **openEHR GDL / GDL2** | Rules bound to shared clinical data definitions (archetypes), so they travel between systems that share them. Production rules with preconditions. | Stored as serialised object data (ODIN or JSON), not text people read. A case study on checklists found it "cannot completely meet requirements"; point-of-care use was unproven in an early study. No model of process over time. | Shared data definitions solve the curly-braces problem. Plain rules without time and process fall short on care plans. | Reported: [GDL2 specification](https://specifications.openehr.org/releases/CDS/latest/GDL2.html), [stroke study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4052843/), [checklist study](https://ebooks.iospress.nl/pdf/doi/10.3233/SHTI190611) |
| **HL7 CQL** | A typed expression language for clinical logic. Three-valued logic with `null`; quantities with standard units; date-time precision treated as uncertainty; intervals with timing phrases ("within 3 days of", "starts", "overlaps"); retrieval by value set over a standard data model. | Unknown is easy to lose: "only elements where the condition evaluates to true are included", so unknown is silently dropped by a filter. Incompatible units give `null` plus a run-time warning, not a compile-time error. No model of recommendations, strength or process; it needs PlanDefinition around it. Clinicians do not write it. | Take the expression core, the types and the time phrases. Do not take its treatment of unknown as it stands: add a rule that unknown can never be filtered away unseen, and make unit mismatches compile-time errors. | **Verified**: [CQL Author's Guide](https://cql.hl7.org/02-authorsguide.html) — "nulls will in general propagate"; "the result of evaluating any given boolean-valued condition may be unknown (null)"; a conforming implementation "must respect units and return null if it is not capable of normalizing"; date values of limited precision are treated "as an uncertainty" |
| **FHIR PlanDefinition, ActivityDefinition, and the Clinical Practice Guidelines guide** | Names four levels of knowledge: L1 narrative, L2 semi-structured, L3 structured/computable, L4 executable in a clinical system. Separates *pathway*, *strategy* and *recommendation*. Local adaptation is placed at L4. | The page opened says nothing about loss of fidelity between levels or how a translation is validated; it only notes that "tooling capabilities may afford translation across levels". The format is nested data (JSON/XML), heavy to read. | The L1→L3 step is exactly the owner's primary objective, and the standard leaves its verification open. That gap is where this project could add something real. Keep "recommendation" as its own first-class thing. | **Verified**: [knowledge levels page](https://hl7.org/fhir/uv/cpg/documentation-approach-06-01-levels-of-knowledge-representation.html) |
| **CDS Hooks** | A recommendation arrives as a *card* with an urgency ("info", "warning", "critical"), a named source, suggestions the clinician may accept, and coded *override reasons*; the service gets feedback on what was accepted or overridden. The clinician's system decides whether anything is auto-applied. After answering, "the service has no further interaction". | Only three urgency levels; nothing about strength of evidence or shared decisions. | Model the output as "suggestion + source + reason + ways to decline", and record the decline reason. That record is also the memory (see 1.4). | **Verified**: [CDS Hooks 2.0](https://cds-hooks.hl7.org/2.0/) |
| **Alert fatigue evidence** | — | Reviews report that clinicians override roughly half to nearly all medication alerts (ranges of 46–96% and 49–96% in two reviews); one hospital study found 73% overridden with about 60% of overrides appropriate. Measurement is inconsistent across studies. | The dominant failure of decision support in practice is not wrong logic. It is too many low-value, over-strong, context-blind prompts. Strength (D1), context (E4) and "do not" rules (D7) are safety features. | Reported: [Poly et al. 2020](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7400042/), [inpatient study](https://pmc.ncbi.nlm.nih.gov/articles/PMC4187095) |
| **BPMN + DMN + CMMN ("BPM+ Health")** | BPMN draws sequence; DMN gives decision tables people can read, with explicit *hit policies* (only one row may match; first match wins; collect all) and tools that detect overlapping and missing rows; CMMN models case work where tasks are enabled by conditions ("sentries") and some are discretionary. | Case studies report that defining the data elements was "the biggest challenge", that evidence for combined use is thin, and that BPMN struggles in highly variable care. BPMN alone "cannot express the required flexibility" (one CMMN proponent). Graphical models are hard to diff, review and generate. | Take DMN's idea of a table with a declared hit policy and automatic overlap/gap checks (our S12). Take CMMN's idea that care items are *enabled by conditions* rather than reached by arrows. Do not adopt the notations themselves. | Reported: [contraception case study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8075494), [ischemic heart disease case](https://www.osti.gov/biblio/1731061), [2026 review](https://www.jmir.org/2026/1/e78506/XML), [DMN table analysis](https://www.inf.unibz.it/montali/papers/calvanese-etal-BPM2016-dmn.pdf), [CMMN/DCR study](https://arxiv.org/pdf/2103.11218) |
| **Production rule systems (Rete, OPS5, Drools)** | Fast matching over many rules and facts. | Behaviour depends on firing order, "salience" numbers and rules that change the facts other rules read; large rule bases became hard to maintain (one well-known configurator grew from about 1,000 to over 10,000 rules in six years, and its maintenance problems were written up at the time). | Never let one rule change what another rule sees during a run. No priorities by number. Evaluation must be order-independent. | Reported: [overview](https://www.wikipedia.org/wiki/Production_system_(computer_science)), search summary of the XCON maintenance literature (papers not opened) |
| **Datalog** | Rules as pure logical definitions; with *stratified* negation (no rule defined through its own negation) every program has one meaning and evaluation always ends. Order of rules is irrelevant. | Classical Datalog has no unknown (anything not derivable is false — the closed-world assumption), and adding arithmetic can break the termination guarantee. | The right backbone for definitions, *provided* the closed-world assumption is replaced. In medicine "not derivable" must mean "unknown", not "no". | Reported: [Datalog primer](https://web.umons.ac.be/app/uploads/sites/84/2024/06/primerDatalog.pdf) |
| **Answer-set programming; default and defeasible logic; argumentation** | A formal account of "normally do X, unless Y": defaults, exceptions (weak: the default does not apply; strong: the opposite holds), and an explicit *superiority relation* saying which rule wins when two conflict. Used for law and regulations. Applied to conflicting guidelines for patients with several diseases (assumption-based argumentation; the "TMR" interaction model, which detects contradictory, repeated and alternative recommendations across guidelines). | Full answer-set programming can have several answers or none; harder to explain to a non-specialist. Guideline-interaction work has stayed academic. | Our S5 and S7 are textbook defeasible reasoning. Use the *simple* end of it: named rules, explicit "A overrides B", conflicts with no declared winner are errors or go to a person. | Reported: [defeasible logic](https://arxiv.org/pdf/cs/0003082), [argumentation for guideline conflicts](https://arxiv.org/pdf/1902.07526), [TMR](https://journals.sagepub.com/doi/full/10.3233/SW-150212), [ASP primer](https://web.umons.ac.be/app/uploads/sites/84/2026/02/Answer_Set_Programming_A_Primer.pdf) |
| **Statecharts** | States inside states, and independent regions side by side, which avoids the explosion of a flat state machine. | A stored "current state" drifts from reality when facts are corrected after the event. | Phases (S8) and parallel tracks (S6) are naturally hierarchical and side-by-side states. Derive the state from the record each time; do not store it. | Reported: [Harel 1987](https://www.inf.ed.ac.uk/teaching/courses/seoc/2006_2007/resources/statecharts.pdf) |
| **Workflow engines** | Durable waiting, timers, retries. | They hold a stored position ("token") per case. Clinical records get amended, back-dated and corrected (TL L46), which a stored position cannot follow. Changing the definition while cases are in flight is a known hard problem. | Use timers for *reminding*, never as the source of truth about where a patient is. | Judgement (general knowledge) |
| **Event sourcing** | "Capture all changes to an application state as a sequence of events"; state can be rebuilt, queried as of any past time, and replayed when a past event turns out wrong. | Hard with outside systems that do not work this way; code changes and two time axes get "very messy". | Fits "memory as records read back". Budget for two time axes (when it happened; when we learned it) because amendments (TL L46) require both. | **Verified**: [Fowler](https://martinfowler.com/eaaDev/EventSourcing.html) |
| **Three- and four-valued logic** | Kleene's three-valued logic (true, false, unknown) is what SQL and CQL use. Belnap's four-valued logic adds "both" for contradictory information. | Three values cannot tell "no data" from "data disagree", and those need different handling (F3 against E5). | Keep three truth values but attach a *reason* to unknown — missing, pending, stale, too early, conflicting — or adopt the fourth value. Either way, "conflicting" must be distinguishable. | Judgement (general knowledge); CQL behaviour Verified above |
| **Option / unknown types** | Force every reader of a possibly-absent value to handle absence explicitly, at compile time. | — | The cheapest strong guarantee available for F3 and F4. | Judgement (general knowledge) |
| **Units-of-measure types** | Unit errors rejected at compile time with no run-time cost; the standard cautionary tale is a spacecraft lost to a metric/imperial mix-up. | Clinical units include "arbitrary" ones that cannot be converted (CQL: such units "cannot be converted to or compared with any other unit"). | Check dimensions at compile time; refuse to compare or convert arbitrary units unless they match exactly. Would catch Q1's mg/dL-against-mEq/L and Q8's 500 mg × 3. | Reported: [F# units](https://learn.microsoft.com/en-us/archive/blogs/andrewkennedy/units-of-measure-in-f-part-one-introducing-units); CQL statement Verified |
| **Refinement types** | Types carrying a simple predicate ("a dose between 0 and the maximum"; "a gestational age between 0 and 45 weeks"). | Full versions need a theorem prover. | Use only the trivial form: declared ranges on named quantities, checked on literals at compile time and on data at run time. | Judgement (general knowledge) |
| **Interval algebra and temporal abstraction** | Allen's thirteen relations between intervals; knowledge-based temporal abstraction turns time-stamped readings into intervals such as "controlled for 4 weeks", *within an interpretation context*. | Full temporal constraint solving is expensive; full temporal logic is unreadable to clinicians. | Offer a small set of named time phrases (CQL's), plus "sustained for", "at least n readings, each at least d apart", "within d of anchor". Not a general temporal logic. "Interpretation context" is precedent for E4. | Reported: [Allen 1983](https://dx.doi.org/10.1145/182.358434), [Shahar 1997](https://dblp.uni-trier.de/rec/journals/ai/Shahar97.html) |
| **Effect systems** | Types that record what a piece of code may *do* (read the record, write an order). | Complexity. | One coarse distinction is enough: definitions are pure; only a recommendation proposes an action; nothing in the language performs one. | Judgement (general knowledge) |
| **Gradual typing** | Lets typed and untyped parts coexist while a codebase migrates. | Untyped parts are where errors hide. | Tempting for "translate first, tighten later". In a safety setting the untyped part must be a *visibly marked hole that blocks release*, not something that runs. | Reported: [Siek and Taha 2006](https://www.schemeworkshop.org/2006/13-siek.pdf) |
| **Language workbenches and modular language extension** | One project built 81 small languages, 34 of them modular extensions of a base language, including units of measure, without changing the base. | Its own lessons-learned paper lists real limits; needs special editors. | Extension without touching the base is achievable if the base was designed for it; it needs tooling and discipline. | Reported: [mbeddr evaluation](https://pure.tudelft.nl/ws/files/22371604/TUD_SERG_2016_025.pdf) |
| **Dialects and local extensions in health standards** | — | HL7 version 2 allowed local "Z-segments"; the standard's own successor says their meaning "is opaque without prior manual explanation by the sender", and same-named segments could mean different things at different sites. | Extensions that add *meaning the core cannot check* fragment a language. Extensions written *in* the core language do not. Names must be globally unique and owned. | Reported: [HL7 comparison page](https://www.hl7.org/fhir/comparison-v2.html) |
| **Guideline wording research** | People rank "must" as the strongest obligation and read different levels of obligation into different verbs; clinicians follow vague recommendations less. | Guideline authors use the verbs inconsistently. | Strength must be a declared, small, ordered scale chosen by the translator *and confirmed by the clinician*, not inferred mechanically from the verb. | Reported: [Lomotan et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC2982946), [Shiffman et al.](https://pmc.ncbi.nlm.nih.gov/articles/PMC516249) |
| **Language models translating guidelines or requirements into formal text** | Round-trip checking (formalise, translate back, formalise again, compare mechanically) can localise errors without a reference answer. | Reported failure types: invented code identifiers; a single finding treated as sufficient where repeated findings over time were required; negation and temporal reasoning errors; a passing round trip does not prove faithfulness; a model acting as judge "catches obvious fabrication but misses subtle manipulation"; coverage-based scoring "cannot tell a faithful rule from one that fills a gap with a default". | Exactly the failure types our care plans invite (T9, D7, F3, codes). Design the language so these are *mechanically* visible: no codes typed by the agent; persistence and counts as explicit constructs; no defaults; every gap declared. | Reported: [round-trip verification](https://arxiv.org/abs/2604.25031), [gaming formalization](https://arxiv.org/pdf/2604.19459), [guideline-to-decision-tree](https://arxiv.org/html/2601.03475v1), [guideline-to-CQL with declared refusals](https://neurips.cc/virtual/2026/177622), [criteria-to-query study](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12530336/) |

**What the history says, in five sentences.** Judgement:

1. Every generation solved the logic and was stopped by data binding, local adaptation, or the cost of hand translation by scarce experts.
2. The systems that modelled care as arrows between boxes were not notably more expressive than ordinary workflow tools, and the field's own analysis pointed toward declarative constraints and states instead.
3. The features the care plans most need — time annotations, intentions, arguments for and against, graded strength — were each invented at least once and then lost because no single system combined them with a readable text and a standard data model.
4. In practice decision support fails by nagging, not by miscalculating.
5. Translation from narrative to computable form has always been the bottleneck; the current standards name the step and leave its verification open.

## 1.4 The design I would recommend from first principles

Everything in this section is **Judgement**.

### The core model: derived states, enabled recommendations, explicit overrides

Three layers, each a plain-text file a person can read.

**Layer 1 — Facts.** A typed view of the record. Every fact carries: what it is (a coded concept from a checked terminology); a value with a unit, or a coded value; *who it is about* (the patient, fetus A, the newborn, a relative, the facility); *when it was true* (an instant or interval, with its precision) and *when it was recorded*; *how it is known* (laboratory, clinician observation, device, patient report, imported history); *its status* (final, preliminary, pending, amended, entered in error); and *which episode* it belongs to (this pregnancy, an earlier one, none).

**Layer 2 — Definitions.** Named, typed, pure statements that work something out from facts or from other definitions. "Severe-range pressure." "Gestational age today." "Group B strep status at labour." They are flat, order-independent and never refer to themselves through a negation (the Datalog discipline). Each definition that reads facts states its **reading rule** in the same place: which kinds of source count, how fresh the fact must be, how many readings and how far apart, what an earlier treatment does to it, and which source wins if they disagree. A definition gives one of: a value with the facts that support it; or *unknown* with a reason from a fixed list — nothing recorded, result pending, expired, too early to be valid, sources conflict, not determinable until a future event.

**Layer 3 — Recommendations.** Each recommendation is written once. It has:

- *when it is enabled* — a condition over definitions (this is the CMMN idea: enabled by conditions, not reached by an arrow);
- *strength* — from a small fixed scale: required; recommended; option to consider; not recommended; contraindicated;
- *who decides* — the clinician alone; the clinician with the patient (a shared decision); or informational;
- *timing* — opens; preferred by; closes; and whether the close is hard (no benefit after) or soft (still worth doing late); recurrence and its end condition;
- *prerequisites* — things that must be true or done first, and what to offer instead if they are not;
- *what counts as done, declined or deferred* — the records that close it;
- *reasons* — the rationale and the source passage, carried to the clinician.

Alongside them, two more kinds of statement:

- **Overrides.** "When A and B are both enabled, A wins", by name, with a reason. Nothing wins by position in the file or by a number. Two enabled recommendations that contradict each other with no declared override are a *compile-time error* inside one plan and a *run-time conflict for a person* across plans.
- **Ladders.** For the true sequences (S4), a small ordered construct: steps, the reassessment interval, the exit condition, the maximum number of rounds, and where it hands off to a person. A ladder is a recommendation whose "what to do next" depends on the record of its own earlier steps. It is deliberately the only sequential construct.

Phases and classes (S1, S8) are ordinary definitions. "Postpartum" is derived from a delivery record, not stored.

Why this and not a graph. The care plans are mostly "classify, then look up" (1.2 A). In that shape the important questions are "which recommendations are enabled for this patient today, how strongly, and which defeat which". Those are questions about a *set*, not about a *position*. A graph is a fine way to *draw* a ladder or an algorithm, and a generated diagram is valuable for review. But making position-in-a-graph the meaning forces every cross-cutting rule (S5), every calendar item (1.1 kind 3) and every interaction between plans (S7) to be routed through arrows they do not naturally have. This is also what the workflow-pattern analysis and the declarative follow-up in the literature concluded.

### Time and quantities

- **Quantities** always carry a unit from the standard unit system. Comparing or adding incompatible dimensions is a compile-time error. Arbitrary units compare only when identical. Paired readings are written per component with the connective spelled out: no "140/90".
- **Named quantity kinds with declared plausible ranges** (a light refinement type): a gestational age outside 0–45 weeks or a dose above the declared ceiling is rejected in the text and flagged in data.
- **A range must say what kind it is**: a clinician's choice within bounds; a site-set parameter with allowed bounds and *no default*; or a hedge in the source, which is not a value at all but an open question recorded for the clinician.
- **Relative thresholds** name what they are relative to: the reporting laboratory's limit; a defined baseline; a reference table keyed on a context such as gestational age. Missing reference means unknown, never a silent fallback, unless the plan states the fallback (as THY L270 does).
- **Time types**: instant with precision; calendar duration and exact duration kept apart (as CQL does); interval; and *anchored windows* "from anchor + a to anchor + b" where the anchor is a defined event. If the anchor has not happened the window is "not yet determinable", with an optional projected value clearly marked as projected.
- **Field clocks** such as gestational age are definitions in a field library, recomputed at each evaluation from the current best dating, never stored (TL L47).
- **A small set of time phrases**, not a temporal logic: before, after, within, during, overlaps; "sustained for d"; "at least n, each at least d apart, within w"; "every d from A until C"; "no more than n in w"; "change of at least x within d".
- **Every fact read has a validity window** with both edges available: not before (too early) and not after (expired). Outside the window the fact is not "false", it is unknown with that reason.

### Unknown, missing and contradictory

- Three truth values, with unknown always carrying a reason. "Conflict" is one of the reasons and is never resolved by the engine unless the reading rule at that definition says how.
- **No construct may drop an unknown unseen.** A filter, a count, an "if" or a "not" over something unknown yields unknown, or the author must write what unknown means *there*. This is the specific place to depart from CQL.
- **Absence of a record is unknown by default.** A definition may declare "for this source, absence means no" only by naming a completeness condition (for example a medication list reconciled at this visit). This makes F5 an explicit, reviewable choice.
- **A recommendation whose enabling condition is unknown is shown as "cannot tell — needs …"**, with the missing item named and, where the plan provides one, the plan's own rule for the unknown case (GBS L76–82 is such a rule). It is never silently absent.
- **A negative test is a fact, not a conclusion.** "Ruled out" must be its own definition with its own stated grounds (F4).

### Where evidence is weighed

At the definition that asks the question, in its reading rule, in words a clinician can check. Reading rules that recur ("a diagnostic pair of pressure readings") are named once in a field library and reused. There is no global ranking of sources inside the engine. Where neither the plan nor the library says, a disagreement is a conflict and goes to the provider with both records shown. The provider's ruling is itself a record, with author, time and scope, and later evaluations read it back.

### Reading back

The formal text is not the clinician's review surface. From it the tooling generates, deterministically and without a language model:

1. **A plain-English read-back**, sentence per rule, in a controlled phrasing, side by side with the source passage it came from.
2. **A "roads to" view** per recommendation: every combination of reasons that enables it, and everything that overrides or blocks it.
3. **Tables** for classes against care, with gaps and overlaps marked.
4. **A timeline** for one synthetic patient.
5. **An open-questions list**: every ambiguity, hedge, conflict and unstated part the translator found.

The clinician approves the read-back and closes the open questions. Because the read-back is generated mechanically, approving it is approving the code.

### Extension without fragmentation

- **Fixed core, small and slow-moving:** logic and unknown; the type system; quantities and units; time types and the time phrases; fact, definition, recommendation, override, ladder; strength and who-decides scales; explanation. No clinical concept lives here — not "pregnancy", not "trimester".
- **Field libraries, written in the language:** anchors and clocks (gestational age, postpartum day); episode boundaries; subjects (fetus, newborn); reference tables; named reading rules; value sets. A library can define and name; it cannot add an operator, change what unknown means, or redefine a core word or another library's name.
- **Who may add what:** a care-plan author adds definitions local to the plan. A field library is owned by a named clinical lead and a language maintainer, versioned, and released with its own tests. A new core word needs evidence from at least two unrelated care plans that no library can express it, a written semantics, and conformance tests; it is rare by design.
- **Checks:** every library passes the same conformance suite; names are namespaced and globally unique; a plan pins the library versions it was approved against; a dictionary check prevents two libraries defining "trimester" differently without a visible qualifier (the T2 problem).

### Memory across visits

The engine is a pure function: (plan version, library versions, facts as known at time T, the log) → (recommendations, unknowns, conflicts, explanations). The log is an append-only record of what was shown and what the provider did with it — accepted, declined with a reason, deferred, ruled on a conflict. "Where the patient is" is recomputed from facts and log every time. Two time axes are kept (when it was true; when it was recorded) so that a change caused by an amended record can be shown as such (TL L46). A plan version is pinned for an episode; moving an episode to a new version is an explicit, logged step with a difference report.

### Explanation

Every output carries its derivation: the rule, the definitions it used, the facts (identifier, value, time, source) behind each, the reading rule applied, what was unknown and why, what it overrode and what overrode it. There is an equally complete answer to "why was X *not* recommended". Explanations are generated from the same evaluation that produced the answer, not reconstructed afterwards.

### Testing a care plan

- **Scenario tests** written by clinicians as stories with dates: these facts on these days; expect these recommendations, strengths, unknowns.
- **Automatic boundary cases** from every threshold and window in the text (one below, at, one above; the day before and the day of).
- **Unknown injection:** remove each fact in turn; the result may become "cannot tell" but must never silently become "not recommended".
- **Table checks:** gaps and overlaps against the declared hit policy.
- **Invariance checks:** the same scenario in different units, or shifted in calendar time, gives the same answer.
- **Cross-plan checks:** run every pair of plans over shared scenarios and report contradictory enabled recommendations.
- **Mutation checks:** change a threshold or delete an exception and confirm some test fails; if none does, the tests are too weak.

### From a clinician's English to checked code

1. **Inventory.** Every sentence of the source is classed: rule; definition; rationale only; out of scope; ambiguous; contradicts line N. Nothing is left unclassed.
2. **Translate.** An agent writes the formal text. Every statement links to source lines. The agent may not type a terminology code or invent a number: codes come from a terminology lookup by name and are confirmed; every number in the formal text must be matched mechanically to a number in its linked source lines.
3. **Compile.** Types, units, unknown handling, override completeness, table checks. Most careless errors stop here.
4. **Read back** (generated, as above) to the clinician, with the open-questions list.
5. **Independent scenarios.** A second agent, which sees the English and not the formal text, writes scenarios with expected outcomes. They are run. Every disagreement is shown to the clinician as a question about meaning.
6. **Clinician sign-off** on read-back, open questions and scenarios; recorded with the versions signed.

The independent check is therefore three different things that do not share a failure mode: a mechanical compiler; a mechanical read-back judged by a human; and behaviour on scenarios written without sight of the code.

### Trade-offs, and what to leave out of a first version

- **Verbosity.** Spelling out reading rules, kinds of range and unknown handling makes the text longer than the care plan. Accepted: the read-back, not the text, is what people review.
- **More "cannot tell".** A system that refuses to guess will say "needs information" often. That is honest, and it will annoy. It needs good presentation and good defaults *written by clinicians in the plan*.
- **No general workflow.** Ladders only. Complex parallel-then-join processes are not expressible. Accepted for now.
- **Leave out of version one:** minute-by-minute emergency protocols (S9) — recommend "start the unit's protocol" and stop; computed doses as orders (Q4) — carry the dose rule as typed, displayed content and compute only for display with the working shown; trend analytics beyond a simple change over an interval (Q6); automatic resolution of conflicts between plans (detect and show only); the newborn as a second full patient; probabilistic risk models; anything that writes an order without a clinician.

---

# Part 2 — The current direction, tested against Part 1

Written after Part 1 was saved (commit `88f9d51f`). Documents read in full for this part:

| Short name | File | Status it gives itself |
|---|---|---|
| SPEC | `docs/superpowers/specs/2026-12-24-ppl-text-cql-foundation-design.md` | Approved 2026-12-24; nothing built |
| SHAPE | `docs/superpowers/specs/2026-12-30-ppl-care-plan-shape-design.md` | Proposal; not approved; nothing built |
| RES | `docs/superpowers/records/pathway-language/foundation/earlier-engine-research.md` | Read-only research |
| TRIAL | `docs/superpowers/records/pathway-language/foundation/trial-report.md` | Trial report, 2026-12-28 |
| PLAN | `docs/superpowers/plans/2026-12-24-ppl-foundation/README.md` | Plan and tracker |

Not read: the plan's slice cards (`phase-0-trial.md`, `phases-1-7.md`), the library code, the trial branch, the "second design" on tiers and packs (it does not exist yet; SHAPE L602–609 gives only its hooks). So everything below about packs is an assessment of an intention, not of a design.

"Today" below means "in the approved SPEC". "Planned" means named in SHAPE or reserved in SPEC section 6.3. Neither is built in text form (Verified, SPEC L3; SHAPE L3).

## 2.0 The short version of the assessment

**Right, and better than most prior art** (Judgement, on Verified text):

- The flat core: one definition per name, no order dependence, no loops, a derivation for every result (SPEC L305–311). This is the Datalog discipline Part 1 arrived at independently.
- Unknown: three-valued, always with its reasons, and the CQL features that silently turn unknown into an answer are refused — `exists`, `is null`, `is true`, `Coalesce`, retrieve-as-list (SPEC L275–278). Part 1 said "this is the specific place to depart from CQL". The SPEC had already done it.
- Record fields are present, absent or malformed, and bad data must reach the engine rather than vanish (SPEC L89, L93). Every record is accounted for as used, contributed-to-unknown or set aside (SPEC L370).
- `undecided`: a first-class way to say "the source is unclear here", which blocks publication (SPEC L232–250). The SPEC's own example is one of the source conflicts Part 1 found independently (UTI-C L178 against L199).
- Citations with quotes checked against the source text (SPEC L454).
- The engine as a pure function with memory as records (SHAPE L478, L498–515), and the earlier-engine lessons (RES L248–259). These match the event-sourcing reading in Part 1.
- "No hard-coded clinical cases"; evidence handling written in the care plan at the item it concerns (SPEC L403).
- The honesty of the trial report about its own weak evidence (TRIAL L44, L129).

**Wrong, or at least in the wrong order** (Judgement):

- The language cannot say a number, a unit, a date, a gestational age, a dose or a drug (Verified, SPEC L43; PLAN L40). Part 1 found these in every care plan and at the centre of every high-risk decision. About sixty further slices are planned on the foundation (PLAN L132–206) and none adds them.
- A recommendation has no strength, no "who decides", no "do not", no timing. "Consider via shared decision-making" and "required" look the same.
- `restate` (a fact worked out differently depending on where you are in the graph) solves a problem the care plans rarely show and cannot solve the one they show constantly.
- Effort is going into the format (JSON removal, identities: phases 3–5) before the content the care plans need.

**Missing** (Verified as absent from SPEC, SHAPE and PLAN, except where a line is cited):

- Any way to check the translation that a clinician can read. The plan itself says so (PLAN L87, L97).
- Any relation *between* recommendations: overrides, alternatives, conflicts, across care plans (named as future work only, SHAPE L611–617).
- A way for a care plan to say what to do *when something is unknown*, which the care plans do say.
- Subjects other than the patient (fetus, newborn, facility); site parameters; sensitive attributes.

## 2.1 Question 1 — Can it say what the care plans say?

Key: **Yes** = expressible in the approved SPEC. **Partly** = only by turning it into a yes/no fact that a provider or a record must supply, or only in a degraded form. **Planned** = named in SHAPE or reserved by SPEC 6.3, not designed in detail. **No** = not expressible and not planned anywhere read.

All "Yes/Partly/No" entries are Judgement about Verified text; the line cited is where the relevant rule is.

| ID | Requirement | Today | With planned additions | Comment |
|---|---|---|---|---|
| S1 | Classify, then act | Partly | Partly | A class is a Boolean `define` (SPEC L193). Any class defined by a threshold is not computable; it becomes a question. Nothing says two classes are exclusive (TRIAL L184, finding E7). |
| S2 | Many reasons, one recommendation | Yes | Yes, better | `or` in `indicated when` (SPEC L273); SHAPE makes it explicit and traceable (SHAPE L314–326). No engine has run `or` yet (TRIAL L127). |
| S3 | Later step depends on earlier step or its result | No | Partly | `sequence` gives before/after only; no "1–2 weeks after" (SHAPE L489–491). Plan events give "already proposed/accepted/declined/done" (SHAPE L498–513). |
| S4 | Bounded ladders | No | Partly | Loops are ruled out by decision (SHAPE L23). `again when` re-arms one recommendation (SHAPE L513). No count of rounds, no interval, no exit. |
| S5 | Cross-cutting overrides | Partly | Partly | An exclusion on a recommendation always applies (SHAPE L327). But "always do X regardless" against "do not do X" in another rule is two unrelated recommendations; nothing relates or checks them. |
| S6 | Several things at once | Yes | Yes | Every rule and every root is evaluated for every patient (SHAPE L246). |
| S7 | Interaction between care plans | No | No | "Merging several care plans" is named future work (SHAPE L617). |
| S8 | Phases change the rules | Partly | Partly | Only as yes/no facts ("is postpartum"). |
| S9 | Minute-by-minute protocols | No | No | Correctly absent (Part 1 would also leave them out). |
| S10 | Prerequisites and checklists | Partly | Partly | `requires` exists (SPEC L199). Facts about the facility have no home in the record model shown. |
| S11 | Scores, "at least 2 of" | No | Planned | `Count` is reserved (SPEC L281). Today "2 of 6" would be fifteen pairs joined by `or`. |
| S12 | Decision tables with overlap rules | No | Partly | `choice … one of` with an overlap warning is the nearest thing (SHAPE L340–346). No gap check. |
| T1 | Gestational age, windows | **No** | Planned, undesigned | SPEC L43, L285. The trial wrote one gestational age as four yes/no questions (TRIAL L184). |
| T2 | Trimester, defined consistently | No | — | Nothing to define it with. |
| T3 | Intervals anchored on events | **No** | No | SHAPE L491 explicitly excludes durations, "within", "now". |
| T4 | Recurrence with changing rhythm | No | No | Schedules are out (SPEC L43). |
| T5 | Deadlines | No | No | |
| T6 | Facts that expire | No | No | The only freshness control is "same episode / same encounter" (SPEC L174). |
| T7 | Facts not yet valid | No | No | |
| T8 | Hard and soft window ends | No | No | |
| T9 | Sustained or separated readings | No | No | "At least N apart" is explicitly excluded (SHAPE L491). |
| T10 | Labels revised later | Partly | Partly | Recomputing from records each run handles revision well in principle (SHAPE L478). No dates to revise on. |
| T11 | Order with a minimum gap | No | Partly | `sequence` gives order; no gap. |
| T12 | Revised dating; pregnancy boundary | Partly | Partly | Episode admission is a real strength (SPEC L174, L407). Dating is absent. |
| T13 | Totals over a course | No | No | |
| Q1 | Thresholds with units | **No** | Planned, undesigned | SPEC L43, L281–285. |
| Q2 | Paired values | No | — | |
| Q3 | Ranges of different kinds | No | No | No site parameter (`parameter` is left out, SPEC L280); a hedge can be an `undecided` item, which is right. |
| Q4 | Doses computed from the patient | **No** | No | The action is text (SPEC L197); `medication` is a reserved word with no fields (SHAPE L137). |
| Q5 | Relative thresholds | No | No | |
| Q6 | Trends | No | No | |
| Q7 | Counts over windows | No | Planned (`Count`), no windows | |
| Q8 | Ceilings and running totals | No | No | |
| Q9 | Subjective quantities | Partly | Partly | As a provider question. |
| F1 | History against present; this pregnancy against others | Yes | Yes | `admit episode same, encounter same` or `encounter any` (SPEC L174, L219). How a rule admits an *earlier* episode on purpose is not shown. |
| F2 | Patient report against clinician record | **Yes** | Yes | `kind 'ClinicianDocumented', 'PatientReport'` per fact (SPEC L184). A genuine strength. |
| F3 | Unknown as a first-class result | **Yes** | Yes | The strongest part of the design. But see the next row. |
| F3b | A care-plan rule *for* the unknown case ("when results are unavailable, then …") | **No** | No | No condition can test "is unknown": `is null` is refused (SPEC L276) and nothing replaces it. The only route is a separate provider question "is the result unavailable?". The care plans state such rules (GBS L76; PUS L63; RH L154). |
| F4 | Negative is not absent | Yes | Yes | Refuting needs a record that refutes (SPEC L176). |
| F5 | Absence of a record as a trigger | No (by design) | No | Missing with complete coverage is still unknown and goes to a question (SPEC L331). Safe; but "due and not done" reminders will always need a person or a plan event. |
| F6 | Other subjects | No | No | |
| F7 | How a fact was obtained | Partly | Planned | Sources and kinds per fact today; "tiers" in the second design. |
| F8 | Baselines | No | No | |
| F9 | Diagnosis by exclusion | Partly | Partly | As a provider question, which is the right owner. |
| F10 | Earlier treatment changes a reading | No | Partly | Would need plan events plus time. |
| E1 | Plan ranks kinds of evidence | No | Planned | "A care plan may say otherwise, one evidence item at a time … not designed yet" (SPEC L408; PLAN slice P6.7a). |
| E2 | Clinical risk outranks a negative test | Yes | Yes | Ordinary rule logic. |
| E3 | Newer replaces older within validity | No | Planned | "No record wins for being newer" by default (SPEC L378). |
| E4 | A standing fact changes the reading | Partly | Partly | As rule logic over yes/no facts. `restate` cannot do it: it may not change what establishes a fact (SHAPE L274). |
| E5 | Disagreement goes to a person | **Yes** | Yes | SPEC L387–395. Stronger than the care plans themselves. |
| D1 | Strength of recommendation | **No** | No | Nothing in SPEC or SHAPE. `urgency` exists only on findings and can only be written as undecided (SPEC L245). |
| D2 | Contraindication scoped to action, purpose, phase | Partly | Partly | Because an exclusion sits on one recommendation it is naturally scoped (SPEC L200). No absolute/relative distinction. |
| D3 | Allergy grading | Partly | Partly | As separate yes/no facts. |
| D4 | Lines of therapy, alternatives | No | Planned | "Alternative if unsuitable" as a future named relation (SHAPE L614). |
| D5 | Shared decision, patient choice | No | Partly | `Declined` as a plan event (SHAPE L506). No way to mark a recommendation as the patient's decision. |
| D6 | Hand-off to judgement | Yes | Yes | `ask clinician` (SPEC L187). |
| D7 | "Do not" recommendations | No | No | Only as the text of an `education` action; nothing knows it is a prohibition. |
| D8 | Site variation | No | No | |
| D9 | Sensitive attributes | No | No | |
| D10 | Reasons travel with the recommendation | **Yes** | Yes | Checked citations and `rationale` (SPEC L164–166, L454). |
| G | Source ambiguity and self-contradiction | **Yes** | Yes | `undecided` (SPEC L232–250). |
| G | Conflict between two documents | No | No | |
| G | Wrong codes in the source | No | No | Codes are typed in by the author or agent (SPEC L157–162); nothing checks them against a terminology. |

**Count** (counted from the "Today" column; the verdicts are Judgement): of 63 rows, 11 are Yes, 12 are Partly, 40 are No. Every Yes is about facts and how they are known, unknown, reasons, source ambiguity, hand-off to a person, or plain rule logic (many reasons for one recommendation; several things at once). Of the 22 rows on time and quantities, 19 are No and 3 are Partly; none of the 3 involves the language holding a date or a number (two are helped by recomputation and episode handling, one is a provider question).

**On the ban on numbers, units, dates and medications.** This is the most important finding of the report.

- *Verified:* the ban is deliberate and the spelling is reserved for later (SPEC L43, L285). The plan repeats it as a global constraint (PLAN L40) and admits the consequence: "an agent must turn each one into a yes/no question or text" (PLAN L86).
- *Verified:* the trial already showed the cost. 132 of 303 lines of one section were near-identical evidence rules; one gestational age became four questions that nothing keeps consistent (TRIAL L184). Both translations then failed mostly by over-caution (25 of 45, TRIAL L39).
- *Judgement:* the workaround moves the clinical content out of the checked language and into English question text. A threshold inside a question string cannot be type-checked, cannot be matched mechanically to the source, cannot generate boundary test patients, and cannot be read from the record — the provider must answer it each time. The trial found that one word in a question ("a" or "the") changed three results (TRIAL L47). That fragility is a direct consequence of the ban, not an accident of the trial.
- *Judgement:* the ban was a reasonable way to shrink a first trial. It is not a reasonable base for sixty slices of construction, because the record types (PLAN slice P3.1), the case-file format (P3.3–P3.5) and the identity encoding ("Numbers are rejected until PPL has numbers", SPEC L99) will all have to be reopened when numbers and dates arrive.

## 2.2 Question 2 — Two sections written in the current design

Both are written in the syntax of SPEC 5.1 and SHAPE section 6. `evidence`, code and citation statements are abbreviated to keep the page readable; each `define` stands on an `evidence` statement like the SPEC's. These are illustrations of what the language can hold. They are not clinical advice and not proposed rules.

### A simple section: alarm symptoms in pregnancy reflux (GERD-C L85–98)

Why simple: a list of findings, any one of which leads to the same action; one pregnancy-specific side rule. No sequence, no drugs.

```
define "Progressive dysphagia":   "Dysphagia".value
define "Painful swallowing":      "Odynophagia".value
define "Weight loss over limit":  "Unintentional weight loss over 5 percent in 6 months".value
define "GI bleeding":             "Gastrointestinal bleeding".value
define "Unexplained iron deficiency anemia": "Iron deficiency anemia, unexplained".value
define "Persistent vomiting":     "Persistent or intractable vomiting".value
define "Early satiety":           "Early satiety".value
define "Third trimester":         "In third trimester".value
define "New reflux symptoms":     "New-onset reflux symptoms".value
define "Epigastric pain":         "Epigastric pain".value

recommendation "Evaluate alarm symptom"
  action education 'Alarm symptom present: immediate evaluation'
  indicated by routes
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
  cites "GERD 85-92"

recommendation "Evaluate for preeclampsia"
  action education 'Urgent evaluation for preeclampsia/HELLP: blood pressure, urine protein, hepatic function'
  indicated by routes
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
  cites "GERD 95-98"

root "Alarm symptom" when "Progressive dysphagia" or "Painful swallowing"
    or "Weight loss over limit" or "GI bleeding" or "Unexplained iron deficiency anemia"
    or "Persistent vomiting" or "Early satiety" {
  recommend "Evaluate alarm symptom"
}

root "Third-trimester epigastric pain" when "Third trimester" and "New reflux symptoms" and "Epigastric pain" {
  recommend "Evaluate for preeclampsia"
}
```

What this shows (Judgement):

- **It fits.** Any-of logic, two independent roots, one recommendation each, citations. Unknown behaves well: if six findings are recorded as absent and one is not recorded, the root is "cannot decide" and names the missing one.
- **Even here, three things are lost.**
  1. ">5% in 6 months" is a number and a time window. It becomes the *name* of a yes/no fact. Nothing computes it from two weights; nothing checks the 5 or the 6 against the source.
  2. "Third trimester" is a yes/no fact. Part 1 found the documents define it two ways (T2). Nothing here can say which.
  3. "IMMEDIATE" and "urgent" (GERD-C L85, L96) have nowhere to go. Urgency can only be written as undecided (SPEC L245), and recommendations have no strength.
- **The cross-plan hand-off is text.** "Evaluate for preeclampsia" should start another care plan. Here it is an education string.

### A hard section: who receives antibiotics in labour for group B strep (GBS L13–16, L21–22, L31–41, L76–82, L117–125)

Why hard: five different reasons lead to one action (good for the graph); a test result that expires; a rule for the unknown case; a negative test that does not overrule risk; a "consider via shared decision-making"; a choice of drug by allergy grade and laboratory result; a dose computed from weight.

```
define "Bacteriuria this pregnancy": "GBS bacteriuria, current pregnancy".value
define "Previous affected infant":   "Previous infant with invasive GBS disease".value
define "Screen positive and valid":  "GBS culture positive, collected within 5 weeks".value
define "Screen negative and valid":  "GBS culture negative, collected within 5 weeks".value
define "Status unavailable":         "GBS result unavailable at delivery".value      // must be asked
define "Under 37 weeks":             "Gestational age under 37 weeks".value
define "Membranes 18 hours":         "Membrane rupture 18 hours or more".value
define "Fever at threshold":         "Maternal temperature 100.4 F or more".value
define "Intrapartum NAAT positive":  "Positive intrapartum NAAT".value
define "Colonised last pregnancy":   "GBS colonization in previous pregnancy".value
define "Chorioamnionitis":           "Chorioamnionitis".value
define "No penicillin allergy":      "Penicillin allergy absent".value
define "Low-risk allergy":           "Penicillin allergy, low risk".value
define "High-risk allergy":          "Penicillin allergy, high risk".value
define "Clindamycin susceptible":    "Isolate susceptible to clindamycin, inducible resistance excluded".value

recommendation "Give intrapartum antibiotics"
  action education 'Intrapartum antibiotic prophylaxis indicated'
  indicated by routes
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician

recommendation "Discuss intrapartum antibiotics"
  action education 'Consider intrapartum antibiotic prophylaxis via shared decision-making'
  indicated by routes
  ...

recommendation "Cefazolin regimen"    action education '2 g IV load, then 1 g IV every 8 hours until delivery' ...
recommendation "Clindamycin regimen"  action education '900 mg IV every 8 hours until delivery' ...
recommendation "Vancomycin regimen"   action education '20 mg/kg IV every 8 hours, maximum 2 g per dose' ...

root "Automatic" when "Bacteriuria this pregnancy" or "Previous affected infant" {
  recommend "Give intrapartum antibiotics"
}
root "Screen positive" when "Screen positive and valid" {
  recommend "Give intrapartum antibiotics"
}
root "Screen negative" when "Screen negative and valid" {
  step "Infection develops" when "Chorioamnionitis" { recommend "Give intrapartum antibiotics" }
}
root "Status unavailable" when "Status unavailable" {
  step "Risk factor" when "Under 37 weeks" or "Membranes 18 hours"
      or "Fever at threshold" or "Intrapartum NAAT positive" {
    recommend "Give intrapartum antibiotics"
  }
  step "Prior colonisation" when "Colonised last pregnancy" {
    recommend "Discuss intrapartum antibiotics"
  }
}

root "Drug choice" when "High-risk allergy" {
  choice "High-risk drug" one of {
    option "Susceptible"     when "Clindamycin susceptible"     { recommend "Clindamycin regimen" }
    option "Not susceptible" when not "Clindamycin susceptible" { recommend "Vancomycin regimen" }
  }
}
root "Drug choice, low risk" when "Low-risk allergy" { recommend "Cefazolin regimen" }
```

What this shows (Judgement, each point on Verified text):

| # | What the source says | What happened to it |
|---|---|---|
| 1 | Five reasons, one action | **Fits well.** This is exactly what SHAPE was designed for, and the trace would list each open route (SHAPE L326). |
| 2 | Culture "valid if ≤5 weeks old" (GBS L122) | Folded into the *name* of a fact. Someone must answer "was it within 5 weeks?" by hand. The engine cannot notice a culture going stale. The future-anchored version in TA L132 is out of reach. |
| 3 | "When culture results are unavailable at delivery …" (GBS L76) | Cannot be written as "the culture fact is unknown". It needs a separate provider question. The engine *knows* the culture is unknown and cannot use that knowledge in a rule (row F3b). |
| 4 | "<37 weeks", "≥18 hours", "≥100.4°F (38°C)" | Three yes/no facts with the number in the name. The unit conversion in the source is not checkable. A patient at 36 weeks 6 days and one at 37 weeks 0 days cannot be generated as test cases. |
| 5 | "(consider via shared decision-making)" (GBS L81) | A second recommendation whose strength exists only in its English text. To the engine it is the same kind of thing as "Give". Note the source lists it *inside* the "administer IAP if ANY" list (GBS L76–81): a faithful translator should raise that as an `undecided` item, which the language handles well. |
| 6 | "negative results do not override clinical risk factors" (GBS L22) against "GBS negative → no IAP unless chorioamnionitis develops" (GBS L124) | The example follows L124. Whether a negative screen plus fever in labour leads to antibiotics is a source question the translator must not settle. Again `undecided` is the right tool and exists. |
| 7 | "GBS negative → no IAP" | A "do not" recommendation cannot be written as such. It is simply the absence of an open route, indistinguishable in the result from "not applicable". |
| 8 | Drug by allergy grade and susceptibility | The `choice` works. But "unknown susceptibility → vancomycin" (GBS L40) is the unknown-case problem again: `not "Clindamycin susceptible"` is *unknown*, not true, when the test was never done, so neither option opens. The source's rule for the unknown case is lost unless it becomes one more provider question. |
| 9 | "20 mg/kg … (maximum 2 g per dose)" (GBS L41) | Free text inside `education`. `medication` is refused (SHAPE L137). Nothing checks the unit, the ceiling, or that this is a drug. |
| 10 | Drug choice applies only if antibiotics are indicated | The drug roots cannot depend on "Give intrapartum antibiotics" being proposed: a node may not read a recommendation's result (SHAPE L139). The author must repeat the five reasons as a `define`, or accept drug advice appearing for a woman who needs no antibiotics. This is the missing prerequisite relation (SHAPE L614). |
| 11 | The bacteriuria fact comes from another care plan (UTI-C L276–279) | No link between plans. |

Summary of the two examples (Judgement): **the logical skeleton fits, and fits pleasantly. Almost everything a clinician would call the content of the section — the 5 weeks, the 37 weeks, the 18 hours, the temperature, the dose, the "consider" — ends up in strings.**

## 2.3 Question 3 — Is "a graph of routes, compiled to flat rules" the right core model?

**For the graph** (Judgement, with evidence):

- The owner and the authors picture care plans as graphs, and the existing admin tool is built around a graph (Reported, RES L55). A surface people recognise matters.
- "Many reasons, one recommendation" is the commonest structure in the corpus (S2), and SHAPE's route join states it exactly, independent of order (SHAPE L314). The hard example above shows it fits.
- The drawn "algorithms" in the documents (GBS L117–125; STREP L294–300) are small forward graphs.
- Nesting as the only structural relation removes the earlier engine's worst defect class — two parents, first writer wins (RES L169–170; SHAPE L118).
- A route is a ready-made explanation.

**Against the graph** (Judgement, with evidence):

- Most content in the corpus is "classify, then look up the care for the class" plus calendar items plus cross-cutting rules (Part 1, 1.1 and 1.2 A). Those are tables and independent rules. Written as routes, each becomes a one-step root, which SHAPE allows (SHAPE L30) — so the graph adds nothing for the bulk of the content.
- The owner's picture says "where the patient has travelled decides what is recommended" (SHAPE L13). The compiled meaning says something different: nothing travels; every node is recomputed from today's facts (SHAPE L478). If a fact that opened an early step is no longer true at a later visit, the whole route closes behind the patient. Real sequences over visits (S3, S4) therefore do not come from the graph at all. They come from plan events and time, which are stage 2 and absent respectively.
- "Nothing loops back" (SHAPE L23) excludes the ladders (S4) that are the most graph-like content in the corpus.
- The literature's own analysis found flowchart control flow was not where guideline languages were strong, and pointed to declarative, state-based alternatives (Reported, Part 1, 1.3).
- A graph gives an agent translator freedom to choose between many equivalent shapes for the same meaning. More freedom means harder verification.

**My view** (Judgement). The current direction gets the important thing right, and it is the coordinator's call, not the owner's picture, that gets it right: **the flat, order-independent rule set is the core model, and the graph is a way of writing and showing some of it** (SHAPE L33, L80). I would keep exactly that, and say it more plainly to the owner:

- The graph is authoring convenience and explanation. It is not memory, and it is not sequence.
- It should stay as small as it is in SHAPE without `restate` and without `all of` / `any of` (which SHAPE's own writer says decide nothing, SHAPE L144).
- The next unit of design effort should not go into more graph. It should go into what a node's condition can *say* (numbers, time) and what a recommendation *is* (strength, timing, relations).

So: not wrong, but oversold as the centre, and the wrong place to spend the next month.

## 2.4 Question 4 — "A child inherits its parent's facts and may restate them"

There are two different things under this heading in SHAPE, and they deserve different verdicts.

**Inheriting conditions** — a node is open only if every node before it is (SHAPE L254). *Sound* (Judgement). It is ordinary nesting: the same as nested "if"s, as a stage guarding its tasks in case-management notations, or as a plan's filter conditions applying to its sub-plans in older guideline languages. It compiles to a conjunction and has no surprises.

**Restating a fact** — inside a node, the same fact name is worked out from a different set of records (different sources, admitted encounters or kinds, or correction rules), and that version applies from there inward (SHAPE L272–277).

Precedent (Judgement, general knowledge except where cited): cascading settings, where the nearest level wins — the earlier engine had this for time windows and it worked (Reported, RES L132); "interpretation contexts" in temporal-abstraction research, where the same reading means different things in different clinical contexts (Reported, Part 1, 1.3); and dynamic scoping in programming languages, which was largely abandoned because a name's meaning depended on where you were called from.

Failure modes (Judgement; the first three are acknowledged in SHAPE itself):

1. **One name, two answers, one patient.** SHAPE says so (L310, L622): "counting different records can turn 'yes' into 'no'". A reader, a clinician or a checking agent can no longer know what `"A holds"` means without knowing where it is read.
2. **Route and exclusion can disagree about the same fact.** A recommendation's own exclusions always use the plan-level version (SHAPE L276). So a route can be open because "A" is yes as restated, while the exclusion on the same recommendation sees "A" as unknown or no at plan level. SHAPE's own sample trace shows the mixed state (SHAPE L300–302).
3. **Extra questions.** The plan-level version can be in conflict, and so is put to the provider (SPEC L391), even when the only route that reads the fact uses a restated version that is not in conflict. That is a question that cannot change anything.
4. **The whole-plan checks weaken.** Versions count as separate items, so the 20-item analysis limit arrives sooner and contradictions between versions can be missed (SHAPE L446–447).
5. **Verification gets harder.** The meaning of a line now depends on its enclosing lines. A line-by-line read-back to a clinician, and line-by-line linkage to the source, both stop being possible for restated facts.
6. **It does not match the need.** What changes with context in the care plans is *how a reading is interpreted*: the same blood pressure is "do not treat", "treat" or "emergency" by diagnosis (HDP L559–575); the treatment threshold changes after delivery (CHTN L429); reference ranges move with the trimester (THY L141). `restate` is forbidden from changing what establishes a fact (SHAPE L274), so it cannot express any of these. What it *can* change — which sources and encounters count — I did not find varying within one care plan anywhere in the twelve documents. (That is an absence in my reading, not a proof.) And by SHAPE's own test — "if a provider could truthfully give different answers for the two versions, they are two facts" (SHAPE L288) — the cases I can imagine are two facts.

**Verdict** (Judgement, held fairly strongly). Inheritance of conditions: keep. `restate`: defer. Use SHAPE's own listed alternative — a second, separately named fact (SHAPE L290) — until a real care plan shows a case that two named facts cannot handle. Context-dependent *reading* is a real requirement, but it belongs with numbers and time: one definition that names its context explicitly ("severe range, given the diagnosis"), not a scoped change to which records count.

The owner's intent, as I read it, is "do not make me repeat myself down a route". Inherited conditions already deliver that. The principle can be kept without the mechanism.

## 2.5 Question 5 — Type safety: where it is real and where it only looks real

**Real** (Judgement on Verified text):

| Guarantee | Where |
|---|---|
| A condition is Boolean; a fact must be read through `.value`; anything else is a type error | SPEC L264 |
| Unknown cannot be discarded by an author; the operations that would do it are not in the language | SPEC L275–278, L315 |
| A record field is present, absent or malformed — never "any value" | SPEC L89, L94 |
| Every clause is required or explicitly `none`; repeats are errors | SPEC L217 |
| One definition per name; all references resolve; no loops | SPEC L305–307 |
| A rule that can never fire is a compile-time error | SPEC L351–356 |
| An unfinished or ambiguous point is a typed hole that blocks publication | SPEC L242–248 |
| Closed lists for node kinds, modes, action kinds | SHAPE L103, L137 |

This is a careful, strict shell. It is the correct reading of "gradual typing in a safety setting" from Part 1: the hole is visible and blocks release.

**Only apparent** (Judgement):

1. **There is one data type.** Everything is Boolean, or a choice from a short list. A system with one type cannot have a type error about the things that go wrong in medicine: wrong unit, wrong magnitude, wrong date, wrong drug.
2. **The clinical content sits in strings.** Thresholds are in fact names and question text; doses are in `education` text. Strings are not checked. The trial's "a/the" result (TRIAL L47) is what untyped content looks like.
3. **Nothing says facts are related.** Four yes/no facts that partition one gestational age can all be "yes" (TRIAL L184).
4. **Codes are not checked against a terminology.** A value set is whatever the author typed (SPEC L158–162). Part 1 found the source documents assign one code to two concepts and two codes to one drug.
5. **A planned default is unsafe.** SPEC L285 correctly notes that in CQL comparing 5 mg with 3 cm gives unknown with no error, and leaves it "for decision at that time". That decision should be made now, and the answer should be "compile-time error".

**The three or four features that would buy the most** (Judgement, in order):

1. **Quantities with units, checked by dimension at compile time.** Catches the magnesium unit mix-up and the "500 mg × 3 = 3,000 mg" slip found in the sources (Part 1, Q1 and Q8). Turns every threshold into something that can be matched to the source and used to generate boundary patients.
2. **Time as types:** instant with precision, duration, window anchored on a named event, validity period on every fact read; gestational age as a field-library definition. Without this none of the thirteen T-rows is reachable.
3. **Closed classifications and tables:** "exactly one of these classes", with a table from class to care that is checked for gaps and overlaps. Removes the four-questions problem and covers S1 and S12, which are the bulk of the corpus.
4. **A typed recommendation:** strength, who decides, do or do-not, and a structured action (coded drug, dose as a quantity with a ceiling, route) instead of text. Makes "consider" and "must" different to the machine, and makes doses checkable even if never computed.

A smaller fifth: a way to write the care plan's own rule for the unknown case, explicitly and visibly ("when this is unknown because no result exists, then …"). It must not be a general "is unknown" test — the SPEC is right to refuse that — but a named, traceable clause.

## 2.6 Question 6 — Flexibility without fragmentation: packs and extension

What exists (Verified): a statement of intent. "The language may later be extended per field of medicine" (SHAPE L17). A second design will define "tiers, packs of rules per field of medicine written in PPL, what a lower-tier record may do" (SHAPE L604). Settings will resolve "nearest … then the care plan, then the pack" (SHAPE L607). A setting may never state a fact's answer or change how an exclusion is worked out (SHAPE L608). The language itself is "closed in any one version … open over time: a new kind is a SPEC change with a meaning, a consumer and a test" (SHAPE L658). There is no `include` or library mechanism yet (SPEC L280).

Assessment (Judgement):

- **Right:** packs "written in PPL". That is the single most important property. An extension written in the core language can be read, checked and tested by the core tools. Prior art: the local "Z-segments" of an older health messaging standard were opaque additions and fragmented it; extensions that must be formally defined in the standard's own terms, and "profiles" that only constrain, were the correction (Reported, Part 1, 1.3).
- **Right:** new language constructs only by a specification change with a meaning, a consumer and a test. That is the "fixed core, slow-moving" rule.
- **Risky:** packs as carriers of *settings that cascade*. A four-level cascade (pack → plan → root → node) of rules about which records count means the same care-plan text can behave differently under a different pack or pack version, and the reason is not visible in the text. That is action at a distance, and it is how dialects start.
- **Missing:** what a field actually needs first. From Part 1 (1.2 H) a field needs its clocks and anchors (gestational age, postpartum day), episode boundaries, subjects (fetus, newborn), reference tables, named reading rules, and value sets. Those are *definitions*, not *settings*. None is expressible until time and quantities exist.

What I would recommend (Judgement):

| Question | Recommendation |
|---|---|
| What is a pack? | A versioned library of named definitions, written in the core language, that a care plan imports by name and version. Not an ambient layer of settings. |
| What may it add? | Names: clocks, anchors, classifications, reading rules, reference tables, value sets. |
| What may it never do? | Add an operator; change what unknown, `and`, `or`, `not` or a core word means; redefine a name from another pack; change a care plan's behaviour without the plan naming what it uses. |
| Who may add? | A care-plan author: local definitions. A pack: a named clinical lead plus a language maintainer, with its own tests and a release. The core: only on evidence from two unrelated care plans that no pack can express the need. |
| How checked? | One conformance suite for all packs; globally unique, namespaced names; a care plan is approved against pinned pack versions; a dictionary check that flags two packs defining the same everyday word ("trimester") differently. |
| When? | After a second field is actually attempted. One field cannot show where the boundary is. The strep plan is in the corpus and is a cheap first test. |

## 2.7 Question 7 — Sensitive and nuanced instructions

How the current design does (Judgement on Verified text):

| Nuance | Current design | Assessment |
|---|---|---|
| Uncertainty about the patient | Unknown with reasons; question to the provider; nothing guessed (SPEC L315, L327–345) | Strong. The best part. |
| Uncertainty in the source text | `undecided`, blocks publication (SPEC L248) | Strong. |
| Records disagree | Always a decision for the provider; the engine never picks (SPEC L378–395) | Right default. One concern below. |
| Clinical judgement | `ask clinician`; `review clinician` on every recommendation (SPEC L187, L202) | Adequate. Every recommendation is advisory, which is correct. |
| Strength of recommendation | Nothing | **Gap.** The most frequent nuance in the corpus (D1). |
| Shared decision, patient preference | `Declined` as a future plan event (SHAPE L506) | **Gap.** No way to say "this one is the patient's decision", "offer, do not push", or "document the discussion". |
| "Do not" | Nothing | **Gap.** |
| Reasons and evidence grade | Checked citation and rationale (SPEC L454) | Good for the reason. No field for the grade. |
| Sensitive attributes | Nothing | **Gap.** See below. |
| Institutional choice | Nothing | Gap. |

**One concern about the disagreement rule** (Judgement; a clinician must decide). Every disagreement is asked "whether or not the evidence matters to this patient's result" (SPEC L391), and a record that establishes together with one that is indeterminate now counts as a disagreement (SPEC L384, L412). The SPEC itself notes this "sends more cases to the provider than today" (SPEC L412). The safety literature's main finding is that clinicians override most prompts once there are too many (Reported, Part 1, 1.3). I do not disagree with "only the provider settles a conflict". I do think "interrupt the provider for conflicts that cannot change anything" needs a clinician's eyes and real record data before it is fixed. A middle path that keeps the owner's principle: every disagreement is *recorded and shown* and remains *unsettled until the provider settles it*; it *blocks* only what depends on it; and it *interrupts* only when something depends on it.

**What should never be automated** (Judgement; for clinician confirmation):

1. Placing or changing an order. Output is always a proposal to a named clinician.
2. Settling a disagreement between records. (Current design agrees.)
3. Turning missing information into "no". (Current design agrees.)
4. A computed dose presented as an instruction. At most, shown with its working.
5. Diagnoses that hold only "if nothing else explains it" (F9).
6. Any step in a minute-by-minute emergency (S9).
7. A decision the source gives to the patient: accepting or declining, consent, a trial of labour, future fertility, religious objection to a blood product (D5).
8. The choice among "any of these is acceptable" options the source leaves open.
9. The use of race, ethnicity or socioeconomic status as a reason. The sources do list them (HDP L314–318; CHTN L116; UTI-C L128), one with an explicit caution. A translator should carry such a factor only as a marked, clinician-approved item, never silently, and the language should make the marking mandatory.
10. Resolving a contradiction or hedge in the source. (Current design agrees: `undecided`.)

## 2.8 Question 8 — English → agent → code, with the meaning checked independently

This is the owner's primary objective (SPEC L29). The trial's own verdict is that translation and meaning check are "not yet shown to work" (TRIAL L5), and the plan lists five missing pieces with no slice and no specification: a real translation agent, a real meaning check, a plain-English view a clinician can read, a guard on question wording, and clinician-confirmed patients (PLAN L93–99). I agree with that list (Judgement) and regard it as the most important table in the plan.

Trial facts that bear on language design (Verified in TRIAL at the cited lines):

- Both translations scored 17 and 20 of 45, with 25 over-cautious results each; "0 unsafe" was an artefact of a question nothing could answer (L34–44).
- One word of question wording changed three results (L47).
- The meaning check found 3 of 4 easy planted mistakes and none of the translation's real silent decisions (L54–55).
- Changing a patient answer changed the score in only 13 and 7 of 336 tries (L65).
- All roles were played by one model (L45, L148).

**Which language properties make verification easier or harder** (Judgement):

| Property | Effect | Current design |
|---|---|---|
| Few ways to say one thing | Two translators converge; differences mean something | Good in SPEC. SHAPE adds a second way for everything (flat or routed), plus three choice modes. |
| No defaults; everything stated or `none` | Omissions are visible | Good (SPEC L217). |
| A typed hole for "source unclear" | The agent need not guess | Good (SPEC L232). Both trial translations used it on the same four points (TRIAL L46). |
| Statements linked to source lines, with checked quotes | Coverage can be measured both ways: every rule has a source; every source sentence has a fate | Half there: rules cite sources (SPEC L454). Nothing checks that every source sentence was accounted for — which is how the trial's "avoid at term" rule was lost unnoticed (TRIAL L63). |
| Numbers as typed values | Can be matched mechanically to the source; generate boundary patients | **Absent.** Numbers live in English strings. |
| Meaning of a line independent of its position | Line-by-line read-back and review | Flat rules: yes. Nested steps: mostly. `restate`: no. |
| Facts read from records, not from ad-hoc questions | Results do not depend on phrasing | **Weak** while thresholds must be questions. |
| A deterministic read-back in controlled English | The clinician reviews the code without reading code; no model in the loop | **Absent**; the plan says so (PLAN L97). |
| Codes chosen from a terminology, not typed | No invented or copied-wrong codes | Absent. |

The uncomfortable conclusion (Judgement): **the ban on numbers and dates makes the primary objective harder, not easier.** It was meant to keep the language small while translation was proven. But it forces the translating agent to *invent* questions, and invented question wording is exactly what cannot be checked.

What I would build for the meaning check, in order (Judgement; detail in Part 1, 1.4):

1. A sentence inventory of the source, so that omission is measurable.
2. A deterministic read-back, shown beside the source sentence.
3. Mechanical matching of every number, unit and code to the linked source lines (possible only once numbers are in the language).
4. Scenarios written by a second, different model that never sees the code, including one on each side of every threshold; then unknown-injection.
5. Only then a model as critic, as the last line, not the first.
6. A clinician signs the read-back, the open questions and the scenarios together, and that bundle is recorded (the plan notes this record does not exist, PLAN L89).

## 2.9 Question 9 — Ranked recommendations

All Judgement. "Evidence" points to Verified or Reported material in this report. Cost is a rough guess by someone who has not read the code.

| Rank | Verb | Recommendation | Reason | Evidence | Cost | If not done |
|---|---|---|---|---|---|---|
| **1** | **Change** | **Design quantities, units, dates, gestational age, anchored windows and validity periods now — before the record types (P3.1) and before the shape slices.** Start from CQL's spelling as the SPEC already requires. Make a unit mismatch a compile-time error. Decide the first cut small: compare a measured quantity with a literal threshold; "within / at least d after an anchor"; "valid for d"; gestational age as a library definition. | Every time and quantity row in 2.1 is "No". They are in every care plan and in every high-risk rule. The workaround damages the primary objective. Record types and identities built without them will be reopened. | 2.1; TRIAL L184, L47; SPEC L43, L99, L285; PLAN L86 | A specification of perhaps the SPEC's size, and a trial slice. Delays P1.4–P1.8, which are already on hold. | Sixty slices are built on a language that cannot hold the content. Translation stays over-cautious and wording-fragile. A later retrofit touches records, cases, identities and every converted program. |
| **2** | **Change** | **Make the recommendation a richer first-class thing:** strength (a short closed scale), who decides (clinician / clinician with patient / information), do or do-not, a timing window with hard or soft close, and a structured action. Add named relations between recommendations: "overrides", "alternative if unsuitable", "requires first". | The most frequent nuance in the corpus has no place to go. Cross-cutting safety rules and drug choice depend on relations that are only future work. | 2.1 rows D1, D4, D5, D7, S5; 2.2 hard example rows 5, 7, 10; SHAPE L611–617; alert-override literature (Reported) | Moderate. Mostly closed lists and checks; no new evaluation machinery except conflict detection. | "Consider" and "must" look alike; decision support that over-states is ignored. Drug advice appears without its indication. |
| **3** | **Change** | **Specify and build the verification surface before scaling translation:** sentence inventory, deterministic plain-English read-back, source-matched numbers and codes, independent scenario writer with a different model, unknown-injection, signed bundle. Make it a named plan with slices. | It is the primary objective, and the plan lists it as having no slice and no specification. | PLAN L87–99; TRIAL L5, L54–71 | Moderate to large; but the read-back generator is plain code over the compiled program. | The objective cannot be met however good the language is. |
| 4 | Defer | `restate`. Use two named facts. | 2.4. | SHAPE L288–290, L310 | Saves work. | Little lost; the listed alternative covers known cases. |
| 5 | Defer | `choice … all of / any of`; mid-route merging; packs as cascading settings. | Decide nothing new (SHAPE L144); action at a distance (2.6). | SHAPE L144; 2.6 | Saves work. | Nothing in the corpus needs them yet. |
| 6 | Keep | The flat, order-independent, three-valued core with reasons for unknown; the refusal of unknown-hiding CQL features; typed record fields; every record accounted for. | It is the part prior art got wrong and this design gets right. | 2.0; Part 1, 1.3 (CQL, Datalog, production rules) | — | — |
| 7 | Keep | Engine as a pure function; memory as records read back; plan events. Add the second time axis (when recorded) when dates arrive. | Matches the amendment requirement (TL L46) and the earlier engine's hardest-won lesson. | SHAPE L478–515; RES L139–140 | — | — |
| 8 | Keep | `undecided`, checked citations, "no hard-coded clinical cases", provider settles conflicts. | 2.7. | SPEC L232–250, L403, L454 | — | — |
| 9 | Keep, small | The graph as an authoring and explanation surface that compiles to flat rules: roots, steps, stops, shared recommendations, `one of`. | 2.3. | SHAPE L33, L80 | As planned, minus items 4–5. | — |
| 10 | Change | Give care plans a visible, traceable clause for "when this is unknown, the plan says …". | The care plans state such rules; the engine has the information and cannot use it. | 2.1 row F3b; 2.2 rows 3, 8 | Small, but delicate: it must not become a general escape hatch. | Each such rule becomes an extra provider question. |
| 11 | Change | Closed classifications ("exactly one of") and tables with gap and overlap checks. | The bulk of the corpus. | 2.1 rows S1, S12; TRIAL L184 | Moderate. | Long, repetitive programs; contradictory answers possible. |
| 12 | Change | Re-order the plan: phases 3–5 (typed records, case files, identities, JSON removal — about 45 slices, PLAN L152–186) should follow rank 1, not precede it. | They fix the format before the content is known. | PLAN L61–72; SPEC L99 | A re-plan. | Rework. |
| 13 | Change (clinician first) | Disagreement questions: always record and block what depends on them; interrupt only when something depends on them. | Alert burden. | SPEC L391, L412; 2.7 | Small. | Possible question fatigue. This reverses part of an owner decision, so it needs a clinician's view and data, not this report's say-so. |
| 14 | Change | Codes come from a terminology lookup and are confirmed; never copied from the source document or typed by an agent. | Source codes are wrong in verifiable ways. | Part 1, section G | Small in the language; needs a terminology source. | Wrong concept silently matched. |
| 15 | Defer | Cross-plan conflict *resolution*. Do build cross-plan conflict *detection* once two plans exist. | S7 is real and dangerous, but resolution is a clinical act. | Part 1, section G (conflicts between documents) | — | — |
| 16 | Stop | Treating "numbers as yes/no questions" as anything but a stopgap; quoting "0 unsafe" from the first trial; describing the route graph to the owner as the plan's memory. | Each is misleading. | TRIAL L44; SHAPE L478 | None. | Wrong confidence. |
| 17 | Stop (leave out) | Minute-by-minute protocols, computed doses as orders, automatic conflict resolution, risk models. | Part 1, 1.4. | — | — | — |

**The three I would act on first: ranks 1, 2 and 3.**

On JSON removal specifically (Judgement, low confidence because I did not read the code): the reasons given for it are real (silent duplicate keys, no line numbers; SPEC L21) and a text source solves them. Removing JSON from records, cases, identities and tools as well is a large cost whose benefit is internal consistency, not expressiveness. It is the owner's decision and I would not reopen it; I would only move it later.

## 2.10 Question 10 — Questions for a clinician, and the case against this report

### Clinical questions the design depends on (listed, not answered)

These need a practising clinician. Several also need the care plans' author.

**About how recommendations should be expressed**

1. How many levels of strength do clinicians actually distinguish in practice, and what should each be called? Should strength follow the source's verb, the evidence grade, or the author's stated intent?
2. Which recommendations are the patient's decision, and how should the system show an "offer" differently from an "instruction"?
3. Is a "do not do X" recommendation useful to see, or is it noise unless someone is about to do X?
4. When a patient or provider declines, when — if ever — should the recommendation come back?
5. What counts as "given": shown, accepted, or done? (SHAPE asks this too, L623.)

**About unknown and conflicting information**

6. When two records disagree and nothing that is recommended depends on it, should the provider be interrupted, merely shown it, or neither?
7. Is "a record that says yes plus one that says indeterminate" a disagreement a clinician would want to rule on?
8. For which kinds of fact may absence from the record be taken as "no" (for example, a reconciled medication list)? Under what completeness condition?
9. May a patient-reported value ever stand in for a clinician-measured one, and for which decisions?
10. For how long is each kind of fact valid, and who should set that: the care plan, the field library, or the site?

**About time and numbers**

11. Which single definition of trimester and of "term" should a field library carry, and should care plans be allowed to differ?
12. When the estimated due date is revised, should earlier recommendations be re-opened, and how should the change be shown?
13. For windows that close: which are hard ("no benefit after") and which are soft ("still worth doing late")? Can that be stated per recommendation by the author?
14. Is it acceptable for the system to *display* a computed dose with its working, or should it only display the rule?
15. For "sustained" or "two readings apart" rules, what should happen when there is only one reading?

**About the source documents (for the author)**

16. Each within-document and between-document conflict listed in Part 1, section G. In particular: the two-prior-cesareans risk tier (PUS L62, L75); sublingual nifedipine (CHTN L235 against HDP L757); the magnesium renal threshold and therapeutic range; one reading or two for severe-range pressure (HDP L50, L126, L668); contraception after hypertension (CHTN L455 against HDP L1419); the group B strep bacteriuria treatment threshold.
17. Whether "consider via shared decision-making" inside an "administer if ANY" list (GBS L76–81) is a trigger or an option.
18. Whether a negative screen plus a risk factor arising in labour changes management (GBS L22 against L124).
19. How race and socioeconomic factors listed as risk factors should be carried, if at all.
20. The two questions the trial already raised: whether the urinary section applies only to outpatients, and whether one drug may be used before a culture result (TRIAL L85).

**About scope**

21. Which content should the system refuse to handle and hand to a unit protocol (emergencies, titration)?
22. When two care plans give opposing advice for one patient, who should see it, and when?
23. What must be true of a hospital (not the patient) before certain recommendations are shown, and where would that information come from?

### The strongest argument against my own recommendations

A fair opponent would say this (Judgement):

1. **"You are asking for the cathedral."** The owner's strategy is deliberate: open architecture, one care plan at a time, do not try to get everything right up front (SHAPE L17). The history in Part 1 is a graveyard of systems that modelled time, intentions, strength and argument beautifully and were too hard to author. Asbru had everything rank 1 and rank 2 ask for, and nobody could write it. A small language that ships beats a rich one that does not.
2. **"The reservation already protects you."** SPEC 6.3 reserves CQL's spelling for numbers, units and dates precisely so they can be added "without changing the design" (SPEC L43). If that holds, adding them later is cheap and my re-ordering buys nothing. I have not read the code and cannot show that it does not hold.
3. **"Yes/no questions to the provider are the safe version."** Reading a threshold automatically from a real record means trusting units, assays, timestamps and device quality that the design notes themselves call unreliable (TL L45, L49). A clinician answering "is it 37 weeks or more?" is a human check on every threshold. Automating that reading is where a quiet, serious error could enter. The trial failed by over-caution, not by harm.
4. **"The foundation was barely proven on the easy case."** The trial showed text can hold today's programs and little more (TRIAL L127–129). Widening the language before the narrow one is solid adds risk on risk.
5. **"The graph is how the people who must use it think."** A model that authors recognise and will actually write in is worth more than a tidier one they will not.
6. **"Your evidence is twelve unvalidated documents read by a language model."** The corpus is "not approved clinical guidance" by its own manifest. Requirements drawn from flawed documents may be requirements for flaws. No clinician has confirmed one line of Part 1.

What I concede: points 1 and 6 fully, and point 3 in part. The right response to point 3 is that numbers in the language do not oblige the engine to *read* them from the record: a typed threshold can still be answered by a provider, and then the question text is generated from the typed rule instead of invented by an agent. That keeps the human check and removes the wording problem. The right response to point 1 is to keep rank 1 small — one comparison, one window, one validity period — and prove it on one section before going further. Where I do not concede is point 2: "reserved spelling" protects the grammar, not the record types, case files, identities, question generation and test patients that are about to be built without it.

## 2.11 What was not checked

- **No clinician** reviewed anything here. Every clinical reading is a language model's interpretation.
- **The care plans' clinical content and codes were not validated.** Conflicts were found by comparing the documents with themselves and each other, not with any guideline.
- **No code was read or run.** Not the library, the trial branch, the slice cards, or the earlier engine. Statements about them are Reported from RES, TRIAL and PLAN. Cost estimates are guesses.
- **The second design (tiers and packs) does not exist yet**, so 2.6 assesses an intention.
- **Prior art:** journal sites refused automated reading, so most literature findings are from search-result summaries (labelled Reported). Only four primary pages were opened. Details of EON and GUIDE, refinement types, effect systems, four-valued logic, workflow-engine behaviour and option types are from general knowledge and were not looked up. Override-rate figures were not traced to the original studies.
- **Frequencies** in Part 1 are rough counts from reading and one word count, not a systematic coding of the corpus.
- **The worked examples** in 2.2 were not compiled; no compiler for this syntax exists. They may contain syntax the SPEC would reject.
- Whether SHAPE's new words clash with CQL keywords, and whether records carry a typed date today — both flagged as unchecked by SHAPE itself (L236, L490) and not checked here either.
