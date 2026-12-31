## 10. Checked against two other care plans

UTI treatment needed every feature above. This table shows what GBS and chronic hypertension add. **Supported** = written with this design. **Later** = fits without redesign. **Out** = needs something this design excludes.

| Feature | Source | Verdict | Reason |
|---|---|---|---|
| Window "36 0/7 to 37 6/7 weeks" | GBS:13 | Supported | `Interval[36 weeks, 38 weeks)` (R-LIM-6) |
| Result "valid if ≤5 weeks old" | GBS:122 | Supported | `current within 5 weeks`, if `observed` is the collection date |
| "every 4 hours", "every 8 hours" | GBS:26, :34 | Supported | `1 per 4 hours` |
| "5 million units" | GBS:25 | Supported | `5000000 '[iU]'` |
| Drug chosen by allergy severity | GBS:31–41 | Later | Needs a `reaction in` clause on `allergy`, and R-ALG-7 lifted so a condition can read the item |
| "20 mg/kg … maximum 2 g" | GBS:41 | Out now; later without redesign | Needs a weight reading, multiplication and a cap. The owner's Q5 allows no arithmetic. CQL can do the sum (Verified: `20 'mg/kg' * 70 'kg'` is `1400 'mg'`), and `dose` could later accept a per-weight quantity and a `maximum` |
| Loading dose, then maintenance "until delivery" | GBS:25–26 | Out | Needs phases and an end event (G20) |
| "≥4 hours … before delivery" | GBS:45 | Later | The time between two events, neither of them the run. Events now exist; a length between two of them does not |
| "Membrane rupture ≥18 hours" | GBS:78 | Supported (2026-12-30) | `elapsed hours` |
| "urine culture 1-2 weeks after completing antibiotic treatment", again after a second course | UTI:289, :300 | Supported (2026-12-30) | `event` with `use latest` |
| "Within 7-10 days postpartum", "6 weeks postpartum" | CHTN:421, :423 | Supported (2026-12-30) | `event "Delivery"`, `elapsed days` |
| Aspirin "81 mg … between 12-28 weeks" | CHTN:122 | Supported | Dose, and `Interval[12 weeks, 28 weeks]`. "Continued until delivery" is out |
| A drug class "contraindicated in second and third trimesters" | CHTN:198 | Supported for a proposal | `excluded when` a trimester define. Warning about a drug the patient already takes needs a medication-list record model: Later |
| "Maximum dose: 2,400 mg/day" | CHTN:152 | Later | An optional `maximum … per …` clause |
| "Increase by 100-200 mg increments every 2-3 days" | CHTN:151 | Out | Treatment change (G20) |
| "Maximum cumulative dose: 300 mg" | CHTN:225 | Out | Needs a running total of doses given |
| "≥140/90 mmHg" | CHTN:142 | Supported (2026-12-30) | Two readings with `use latest` and `value systolic`, `value diastolic` (R-READ-8) |
| "two occasions at least 4 hours apart" | CHTN:14 | Out | Counting (G18). The time of day is no longer the obstacle |
| "diagnosed before 20 weeks" | CHTN:14 | Out | Gestational age at a past event. A reading gives the value on the run date only (STAGE-A:166 separates the two) |

Judgement: nothing in either plan needs a redesign of readings, limits or the medication action. The largest pieces the first version lacked, events and "take the latest", are now in. The largest still missing are counting, a value at a past event, and changes to a treatment already under way.

