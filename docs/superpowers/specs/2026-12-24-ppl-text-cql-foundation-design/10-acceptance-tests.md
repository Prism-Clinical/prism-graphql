## 10. Acceptance tests

| ID | Test | Requirement |
|---|---|---|
| T1 | Converted programs and cases match their JSON results, comparing outcomes, diagnostic codes (6.5), outputs, causes, supporting records and undecided markers. Traces, positions and the fields listed in R-LANG-9 are not compared. A one-item `all` has no text form and becomes the item itself. Contract digests are compared directly until step 4 | Steps 2, 3 |
| T2 | `and`, `or`, `not` match an official CQL engine on all combinations of true, false and unknown, nested two deep | R-CQL-4 |
| T3 | Each rejected or reserved CQL feature gives its named error and position | R-CQL-2 |
| T4 | A repeated clause, field and name are each rejected, naming both lines. So are a missing part of `admit`, an empty name or text, and something listed twice, each at its place. A case file with an empty chart text is accepted | R-LANG-4, R-LANG-6, R-LANG-16, R-LANG-17, R-DL-1, R-CASE-2, R-CASE-12 |
| T5 | Three errors in three statements give three positioned diagnostics in one run | R-FIX-8 |
| T6 | Random and truncated input never throws or hangs | R-FIX-8 |
| T7 | 300 shuffles of declarations and records give identical results | R-DL-4 |
| T8 | Every malformed record field gives Unknown, never yes or no | R-REC-2 |
| T9 | Contracts that share or differ in identity today still do | R-ID-5 |
| T10 | Provider answers settle each listed cause; a later disagreeing or changed record reopens the conflict; a gap or unlisted cause raises no question, except a disagreement (T13) or a missing date (R-FIX-1); changing `settles` changes the contract identity | R-FIX-1 |
| T11 | Each example under R-FIX-2 "Today" gives its code; an undecided item gives no false error; 21 evidence items give `ANALYSIS_LIMIT` | R-FIX-2 |
| T12 | For each evidence item, used + contributed-to-unknown + set-aside records equals supplied records, in every case | R-FIX-3 |
| T13 | Each kind of disagreement gives Unknown(Conflicting) with that kind, whichever class the rule calls established; a possible disagreeing record does too; records outside the episode or encounter never disagree; the records are listed earliest first; a care plan that says nothing about disagreement still compiles. Every disagreement between definitely admitted records is put to the provider as a question (a possible disagreeing record: open point f): for each kind, with and without an `ask`, with and without `conflicting` in `settles`, and where the evidence does not matter to the patient's result. Until the answer, results that need the evidence are not decided; after it they evaluate as usual; a result that does not depend on the evidence is the same before and after. With `use latest`, `use first` and the limited form: every row of the tables in DIS sections 4, 5 and 6. All of this is for a plan that says nothing else; the other choices of FLEX section 9 are tested by card P6.24, and starts of a named timeframe that differ have their own default (R-PREG-2) | R-FIX-4, DIS R-DIS-1 to R-DIS-10 |
| T14 | Each row of the R-FIX-5 table; publication stays blocked in all of them | R-FIX-5, R-UND-2 |
| T15 | No question is raised when no answer could change a result, except a disagreement question (T13; the default, which a plan can change, R-FLEX-21, and which does not cover the start of a named timeframe) and the question which of two supplied dates is right (R-FIX-1); one is raised when it could, including for `A or not A` with A unknown. The path rule is compared with trying every combination on random formulas | R-FIX-6 |
| T16 | Wrong hash, wrong lines, wrong quote and a missing document each give their diagnostic | R-FIX-7 |
| T17 | The JSON guard fails when a JSON use is planted, and passes on the final tree | R-GUARD-1 |
| T18 | One character of each refused kind is rejected in a name and in text, at its exact place; written as an escape, it is rejected in a name and accepted in text | R-LANG-7 |

For each fix, also undo the fix and confirm its test fails.

