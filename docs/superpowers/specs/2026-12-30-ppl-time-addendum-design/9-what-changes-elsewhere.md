## 9. What changes elsewhere

### 9.1 Specification

| Place | Change |
|---|---|
| VOCAB R-TIME-5 | Units become `hours`, `days` and `weeks` (section 3) |
| VOCAB R-TIME-2 | `current within … hours`, `counts from`, `not within`, `reaches` and `at` join the forms that use the run or event date |
| VOCAB R-READ-1 | Adds `reaches`, `counts from`, `not within`, and the short form of R-AT-1 |
| VOCAB R-ADV-3 | "Beside this and the time since an event" adds "and the due-date count of R-DUE-2" |
| VOCAB section 9, `+`, `-` | Still reserved. R-DUE-2 is defined by `difference in days between` and tested against it |
| SPEC R-LANG-6 | Adds `admit episode any` and `admit episode earlier` |
| SPEC R-LANG-5 | `counts from`, `not within` and, on a `reading`, `reaches` join the optional clauses |
| SPEC R-LANG-4 | `not within` may repeat, once for each event |
| SPEC R-FIX-1 | How a provider's answer meets the new clauses (R-ANS-1 to R-ANS-3) |
| VOCAB R-TIME-6 | A record with no date is used if no `counts from`, `not within` or `earlier` needs its date, or if every date it could have gives the same outcome (VOCAB R-TIME-8) |
| VOCAB R-TIME-7 | `counts from`, `not within`, `reaches`, `counts when missing`, the two names in the `at` form and the `episode` word are part of the contract's identity, and so is the contract of the event they name, so an answer given under one rule is not used under another |
| VOCAB R-READ-9 | On a `reaches` reading, the provider's answer is a due date |
| VOCAB R-LIM-8 | The segments of a reading made with `at` start below zero |
| P6.7a R-DIS-14 | For an `earlier` item the list says "decided by date within each earlier episode", and shows that a yes in one episode and a no in another is not asked about |
| SPEC R-FIX-3 | New set-aside reasons: "too early", "before the event", "not from before this episode" |
| SPEC R-FIX-4 | R-HIST-4: under `episode earlier`, records of different episodes do not disagree |

### 9.2 Cards

Made on this branch, marked [TA]:

| Card | Change |
|---|---|
| P1.6 | Three words for the keyword script |
| P1.7 | Hours; `admit episode any` and `earlier`; `counts from` and `not within`; tests. `current within 5 hours` was listed as an error and is now accepted |
| P1.8b | `reaches`; the short form of `reading` with `at`; `earlier` refused on readings and events; tests |
| P3.1 | The run context gains the time of day and the episode's start date |
| P3.3 | A case can state the episode's start |

The forms are parsed in phase 1 and refused by the compiler with `NOT_AVAILABLE_YET` until the slice that gives them effect. So parsing them early commits the owner to the words, not to a date.

### 9.3 Rows for the coordinator

No new README row is needed for phases 1 to 3. The list of later slices gains three, after readings and events:

| Later slice | Rules | Needs |
|---|---|---|
| Record age in hours, and too early | R-AGE, R-EARLY | Readings and events |
| Earlier episodes | R-HIST | Dates in results |
| Due dates and age at an event | R-DUE, R-AT | Readings and events; the sandbox check |

