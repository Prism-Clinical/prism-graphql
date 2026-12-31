### R-FIX-2 Rules that can never work

**Today:** these compile with no message: the same condition as indication and exclusion, or as requirement and exclusion; an exclusion that is always true; no admitted assertion kind; an empty value set; opposite conditions; unused evidence.

**Rule:** the compiler reports

| Code | Severity | When |
|---|---|---|
| `RECOMMENDATION_NEVER_PROPOSED` | Error | No combination of evidence answers allows it |
| `EVIDENCE_NEVER_MATCHES` | Error | Its value set or admitted kinds are empty |
| `CONDITION_CONSTANT` | Warning | A `define` with evidence in it is always true or always false |
| `CLAUSE_NO_EFFECT` | Warning | Removing one listed condition never changes the outcome |
| `UNUSED_DECLARATION` | Warning | No recommendation or finding depends on it. This covers every kind of declaration, including `codesystem`, `valueset`, `expansion` and `citation` |
| `ANALYSIS_LIMIT` | Warning | More than 20 evidence items feed one result, so it was not checked |

**Method.** Try every true/false combination of the evidence items feeding a result. Unknown need not be tried: with `and`, `or` and `not`, filling in an unknown never undoes a settled result, so anything reachable with unknowns is reachable without them. Evidence items with the same contract identity count as one. An undecided item may go either way, so it never causes a false error. An error message names the clauses that conflict.

Stage A section 6.5 treats contradictions as reviewable messages. Making the first two rows errors is stricter. *(Judgement)*

