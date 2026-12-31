## 11. Tests

For each, also undo the rule and confirm the test fails.

| ID | Test | Requirement |
|---|---|---|
| I1 | Each outcome for `for` and `against`, with its wording | R-DIR-2 |
| I2 | For and against one action, both possible: error. With an override: none | R-DIR-3 |
| I3 | Advice against a drug is still given to a patient allergic to it | R-DIR-4 |
| I4 | Strength words that are not in the cited lines are refused. Changing strength or `review` changes no outcome | R-STR-1, 2, R-DEC-1 |
| I5 | Each row of R-OVR-2; a chain of three; a loop; the overriding one stopped by an allergy | R-OVR-2 to 5 |
| I6 | `known` for each cause of unknown, alone and in pairs. A disagreement or a gap never makes it false | R-KNOWN-1 to 3 |
| I7 | A matching record with an empty answer is not `missing` | R-KNOWN-8 |
| I8 | On random rules, the engine passes checks C1 to C5 of TRIAL | R-KNOWN-5, R-CHK-1, 2, R-OVR-2, 3 |
| I9 | A result reached because a fact is not known is shown, and its question is still asked | R-KNOWN-6 |
| I10 | Two established members of `only one` give a question; one established and one missing does not | R-ONE-1, 4 |
| I11 | The group B strep section, flat and as routes, gives the results in TRIAL | Section 7 |
| I12 | A deleted rule leaves its source line reported | R-VIEW-2 |

