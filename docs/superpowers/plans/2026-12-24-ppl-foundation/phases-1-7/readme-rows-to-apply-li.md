## README rows to apply [LI]

Only the coordinator edits the README table. These are the rows it needs now that the owner has approved the designs.

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P1.4 to P1.8 | As now, with the new clauses | As now. The hold ended on 2026-12-30 | As now | locked |
| P1.8a | Tree: routes | P1.8 | R | locked |
| P1.8b | Tree: readings, events, `known`, `only one` | P1.8a | | locked |
| P1.9 | As now | P1.8b | | locked |
| P2.7a | Routes and overrides become flat rules | P2.3, P2.7 | R | locked |
| P2.8 | As now | P2.7a | | locked |
| P6.7d | A provider may supply a date the chart lacks [CD] | P6.6a, P6.7b, P6.7c, P6.11 | R | locked |
| P6.7e | Two providers and one supplied date [CD] | P6.7d | R | locked |
| P7.1 | As now | As now, and P6.7d and P6.7e [CD] | | locked |

README's constraint "No medications, doses, numbers, units or dates" becomes: "Numbers, units and dates are read by the parser from P1.5 and carried by records from P3.1. No program that uses them compiles until its phase 6 slice. No medications or doses before then."

**Later slices, named only.** They need cards after the parser is built, and come after P6.14: run date and record dates in results; `direction against`, quoted strength and `clinician with patient`; `known`, with its changes to P6.9 and P6.12; readings and limits; events and `sequence`; `only one`; `one of` with a provider's choice; medications and the allergy check. From TIME section 9.3, after readings and events [TA]: record age in hours, and results taken too early (R-AGE, R-EARLY, R-CAUSE, R-ANS-1); earlier episodes (R-HIST, R-ANS-2), after dates in results; due dates and the age at an event (R-DUE, R-AT), which also wait for the Epic sandbox check. R-DIS-14 for readings and events is built with those slices [DH]. So is the provider's date of P6.7d, for readings, events, `current within` and `episode earlier` [CD]. P6.9 and P6.12 should be built so that a fact can have a third value (IMPROVE R-CHK-1, R-CHK-2).

