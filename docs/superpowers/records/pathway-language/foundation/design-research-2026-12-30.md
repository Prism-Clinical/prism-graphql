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

<!-- SUMMARY-PLACEHOLDER -->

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

<!-- PART-2-PLACEHOLDER -->
