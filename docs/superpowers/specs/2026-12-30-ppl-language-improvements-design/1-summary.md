## 1. Summary

| # | Improvement | Where |
|---|---|---|
| 1 | Numbers with units, dates, the latest of several measurements, and time after an event | VOCAB |
| 2 | A recommendation says whether it is advice **for** or **against**, how strongly the source words it, and who decides | Section 3 |
| 3 | One recommendation can **override** another. If the first cannot be decided, neither can the second | Section 4 |
| 4 | A plan can say what to do when a fact is **not known**, without an unknown ever turning into "no" by accident | Section 5 |
| 5 | The checks made before any patient is seen are updated for 1 to 4 | Section 6 |
| 6 | A smaller first version of the care-plan shape | Section 7 |
| 7 | Facts of which only one can be true; shared definitions for a field of medicine | Section 8 |
| 8 | The clinician's view covers all of this, and every source sentence is accounted for | Section 9 |

Three things came out of trying the design by hand on the group B strep plan (TRIAL):

- **Overrides are needed, not just convenient.** Without them the plan proposed "give antibiotics" together with "observe" or "do not give antibiotics" in 2,880 of 174,960 patient states. With them, in none.
- **The "not known" rule changed.** The first idea, a test for "is unknown", left the plan stuck whenever a fact was missing. The rule in section 5 is the second idea.
- **Two existing engine rules must change with it.** Without that, the compiler would call some working rules impossible, and the engine would stop asking questions that still matter.

