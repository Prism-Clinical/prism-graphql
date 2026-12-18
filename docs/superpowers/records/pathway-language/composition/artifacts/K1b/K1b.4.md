# K1b.4 — GERD in pregnancy (`GERD-Pregnancy-Care-Pathway.txt`)

Status requested: in-review (completed extraction). *Expectations commit: only §13 exists at this stage; the other sections follow with the records.*
Batch: K1b.4. Source: `GERD-Pregnancy-Care-Pathway.txt` SHA-256 `937859b9b22f672e4d212cdd99b188f1e1d12b6cd4217459155d2c34a8f67032` (equals the inventory and the manifest; 615 lines). Prefix: `GERD`. Records: `artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json`.
Base commit: `453102527154f175175bb9ee010de93154c1e6a3`. Claim commit: `923343154ad3878d789652b0d653019354d96860`. Date: 2026-12-18.

**Method version.** PROTOCOL.md r3, `k1-records/3`, the locked `check-records.py` (self-test 180 controls), all as pinned in the [method lock](../../K1b/TRACKER.md#method-lock) (hashes verified at claim). The batch prompt (`K1b/prompts/K1b.4.md`) and parts of `K1b/EXECUTE.md` still name PROTOCOL r2, `k1-records/2` and 89 checker controls. Those references predate the accepted K1a r3 repair (accepted at `164c31b`, lock refreshed at `b3bf3ad`). The owner's execution instruction for this batch directs the locked r3 method, which supersedes them. No planning document or checker was edited to correct them.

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
