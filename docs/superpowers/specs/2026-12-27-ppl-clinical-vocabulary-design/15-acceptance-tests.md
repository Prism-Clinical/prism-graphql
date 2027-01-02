## 15. Acceptance tests

| ID | Test | Requirement |
|---|---|---|
| V1 | For each of `<`, `<=`, `>`, `>=` and each interval form, PPL and the official CQL engine agree at the limit, one step below and one step above, and on unknown | R-CQL-4, R-LIM-1 |
| V2 | A bare number, a low-above-high interval, a mixed-unit interval, `months`, a ratio, `+` and `Today()` each give their named error and position | R-LIM-4, section 9 |
| V3 | A limit outside a limit define, and two comparisons in one define, are errors | R-LIM-2 |
| V4 | The limit table for the UTI program lists every limit with the values in R-LIM-7; `38 weeks` and `266 days` give one identity | R-LIM-7, 8.1 row 4 |
| V5 | Each row of R-READ-4 gives its cause; none gives true or false | R-READ-4 |
| V6 | Advancing: 224 days on 2026-12-01 run on 2026-12-27 gives 250 days; a missing, partial or future date gives Unknown(Invalid) | R-ADV-1, R-ADV-2 |
| V7 | A run with no run date is refused. Two runs with the same inputs and run date give the same result on different days | R-TIME-1 |
| V8 | With `current within 14 days`, a record of 14 days counts and one of 15 is set aside as "too old"; without the clause a 1999 record counts and its date is printed | R-TIME-4 to R-TIME-6 |
| V9 | A medication with `'nonclinical-no-safety-checks'`, or with no `allergy` clause, does not compile | R-ALG-1, R-ALG-2 |
| V10 | Each row of R-ALG-3 and R-ALG-4. No input gives `Proposed` unless every allergy item is Refuted | R-ALG-3, R-ALG-4 |
| V11 | Each planted mistake of GAPS:74–81 that touches a dose, a duration or the 38-week limit changes a stated result for at least one case | R-MED-6, GAPS:191 |
| V12 | A rule requiring two limits that exclude each other gives `RECOMMENDATION_NEVER_PROPOSED`; a limit true in every segment gives `CONDITION_CONSTANT` | R-ANA-1, R-ANA-3 |
| V13 | 300 shuffles of declarations and records give identical results, including readings | R-DL-4 |
| V14 | Every supplied record of a reading or allergy item appears exactly once, with its date | R-READ-5, R-TIME-4 |
| V15 | UTI lines 161–210 written with this design give the 45 expected results with gestational age and medications as data | GAPS:191 |
| V16 | `use latest`: the latest value wins; two different values at the same latest time are Conflicting and raise a question; a record with no usable date makes the reading unknown, unless every possible date gives the same outcome, and is never skipped; an unreadable latest record never falls back to an older one | R-READ-4, R-TIME-8 |
| V17 | Systolic and diastolic readings always come from one record, including when one field is unreadable | R-READ-8 |
| V18 | `while` true, false and unknown; leaving `while` out is an error | R-ADV-0 |
| V19 | `elapsed days` and `elapsed hours` agree with the official CQL engine, which is given the exact length, one unit below, at and above each limit, across a clock change and with different offsets | R-EVT-3, R-EVT-5 |
| V19a | `elapsed hours` at one minute before, at, and one minute after the limit, for each operator; 72 hours 59 minutes is outside `<= 72 hours`, as it is outside `current within 72 hours`; a date without a time that is certain, and one that is not | R-EVT-5 |
| V20 | An event after the run, with no date, with two dates under `agreed`, and with no record each give their cause; none reads as "did not happen" | R-EVT-4, R-EVT-6 |
| V21 | A culture collected 35 days before the run counts under `current within 5 weeks`; at 36 days it is "too old" | R-TIME-5 |
| V22 | `current within` on an event is an error, and the message names `.elapsed` | R-TIME-5, R-EVT-1 |
| V23 | A planned date with and without `accepts later dates`; "not yet" on the day it was given, a few days later while every possible day still gives one result, and later when they differ and the provider is asked again; each operator on an event that lies ahead; each `use` with one that lies ahead beside one that has passed | R-EVT-9 |
| V24 | Every row of the table in 6.4 | R-EVT-1 to R-EVT-9 |
| V25 | Every cell of the table in TIME 3.1, and with `current within <n> hours`; each `missing time` form beside `elapsed days` is refused; a supplied time that is corrected, taken back, after the run, skipped by the clock, and doubled by it | TIME R-AGE-6 to R-AGE-8 |

For each, also undo the change and confirm the test fails.

