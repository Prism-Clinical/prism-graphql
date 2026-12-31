## 14. What this depends on

**On the approved language designs.** Each need of the first version is now an approved rule. None is built.

| Need | Now given by | Used by |
|---|---|---|
| Limits as data, with value, unit, whether each end is included, and the nearest value on each side | VOCAB R-LIM-7, R-LIM-8 | R-PAT-6, R-PAT-10, R-WHY-3 |
| The smallest step of each quantity | VOCAB R-READ-2 | R-PAT-6 |
| How a value, a run date, a time of day, an episode start and a record date are written in a case | VOCAB R-CASE-V1 to V3; TIME section 9.2 | R-PAT-3, R-PAT-7, R-PAT-11 |
| What a missing, unreadable or disagreeing value gives | VOCAB section 11, point 5; SPEC R-FIX-4 | R-PAT-6, R-PAT-12 |
| Structured dose, frequency, duration and route | VOCAB R-MED-1 | R-READ-1, R-PART-2 |
| The result of an allergy check that cannot run | VOCAB R-ALG-4 | R-PAT-9, section 4 |
| The list of rules that may act because a fact is not known | IMPROVE R-KNOWN-5 | Section 8.1 |
| The list of facts decided by date | DIS R-DIS-14; PLAN card P6.7b and later slices | Section 8.2 |
| The lines a plan covers, and `not a rule` | IMPROVE R-VIEW-2 | Section 8.3 |
| Routes, steps and their attachments in the full explanation | SHAPE R-SHAPE-5a; PLAN card P2.7a | R-WHY-7 |

A plan with no numbers has no limit table, and every limit in it is wording inside a yes/no question. In that state R-PAT-6 cannot be met, and every limit falls into "Checked by reading only".

**On the order of building.** VOCAB section 8 brings numbers in by three steps, the last after PLAN phase 6. The review can be built for the constructs that exist and grow with them: each rule in section 6.2 and each list in section 8 takes effect when the slice that gives its construct effect is built. Nothing here needs a construct before the language has it.

**On phase 6 of PLAN**

| Needs | For |
|---|---|
| R-FIX-3, set-aside records (P6.1, P6.2) | R-WHY-4 |
| R-FIX-5, undecided shown only where it matters (P6.9, P6.10) | Without it, "Not decided" appears for patients the question cannot affect; in the UTI test that was 4 of 45 results (GAPS:63) |
| R-FIX-7, citations checked (P6.15) | The source column |
| The blocker list (P6.16) | R-APP-8, R-APP-10 |

**On phase 3:** case files and the runner (P3.3 to P3.5).

**On a meaning check and a translation agent for real use.** Neither is specified, and the trial did not show that they work (PLAN README, "Planned work with no slice yet"). This design treats the meaning check as a file with findings, and needs a question list with stable numbers (R-Q-2).

**The reserved decision.** The screen shows whatever the engine returns and adds no rule of its own. No generated patient depends on a provider's answer settling a record that cannot be read. If the owner later allows that, a patient kind can be added to section 6.2.

