## 1. Intent and why

The approved language is a flat list of named rules. Every recommendation carries its own complete conditions, and nothing is inside anything else (Verified, SPEC:152-204, 305-311).

The owner pictures a care plan as a graph. It has a set of roots. Each root leads through nodes (patient data, decisions, actions) to recommendations. Where the patient has travelled decides what is recommended. A fact written early applies later, and is restated only where something changes it. A recommendation may be reached for many reasons and is still one recommendation. On 2026-12-29 and 2026-12-30 the owner chose to add this picture to the language.

This document says what that graph is, how it is written, what it means, and how it runs on the engine that is already approved.

**The owner's strategy.** Keep the language and architecture open. Go care plan by care plan, in narrow domains, and expand outward. Do not try to get everything right up front. The language may later be extended per field of medicine. So this design adds the smallest shape that fits the owner's picture, names what waits, and keeps every later addition a matter of adding a node kind or a clause, not changing the engine.

**Decisions this design stands on**

| # | Decision | By |
|---|---|---|
| D1 | A care plan can be written as a graph that only flows forward: roots, routes through nodes, recommendations at the ends. Routes may share a recommendation. Nothing loops back | Owner |
| D2 | A recommendation is written once and given at most once for a patient, however many routes reach it. It shows every route that reached it, with its reasons | Owner |
| D3 | A node inherits the facts of the nodes before it. It restates a fact only when something at that node changes it; the restated fact applies to the nodes after it | Owner |
| D4 | A restatement may change only how the fact is worked out, never its answer. The answer comes from records or from the provider | Owner |
| D5 | An exclusion written on a recommendation always applies; no route can bypass it. A route may carry its own stop, which closes only that route | Owner |
| D6 | Every root is checked for every patient. Each root has its own condition. No single entry point picks one root | Owner |
| D7 | Routes merge only at a recommendation to start with. Merging in the middle may come later | Owner |
| D8 | Flat rules stay valid. A flat rule is a route with one step. Both ways of writing can sit in one plan | Owner |
| D9 | A route is a sequence over visits, but the plan's memory is kept as records it reads back, never as a hidden stored position. The service around the engine writes them. The engine stays a pure function. Two stages: (1) conditions over records, including order in time; (2) the plan's own steps as records | Owner |
| D10 | Node kinds are taken from the engine that existed before PPL, and made reliable | Owner |
| D11 | The compiler turns the graph into the flat rules the approved engine runs | **Coordinator's call** |
| D12 | Across visits, a recommendation that has been given is not given again unless the plan says, on that recommendation, what makes it due again | **Coordinator's reading; not confirmed by the owner** |

Earlier owner decisions still hold: disagreeing records go to the provider to settle when the care plan says nothing; how disagreement is handled otherwise belongs to the care plan, at the item it concerns; no hard-coded clinical cases; no JSON; unknown never becomes "no"; a `define` is Boolean (Verified, SPEC:372-412, 264).

