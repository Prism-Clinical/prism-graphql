## S5: classification for one record (part of I4)

`experimentalClassifyRecord` classifies **one** possibility of a query-bound S4 result (contract §3.3, §3.6, case 133). It never combines possibilities, computes possible classes (below) or materiality, or resolves the query.

```ts
const r = experimentalClassifyRecord({ package: pkg, query: 'q.demo', s4, possibility });
// r.outcome === 'Evaluated': r.classification = { class: 'Supporting' } | … | { class: 'Unclassified', causes: ['Missing'] }
```

**Input and ownership.** Exactly the input of `experimentalEvaluateCriteria`, which it calls: an authentic `CompiledPackage`, a query ID, an S4 result of `experimentalSelectForQuery` for that exact package object and query, and one of that result’s own possibilities. Every check is the evaluator’s (same `CriteriaConfigurationError`), and the payload still comes only from the handoff. There is no field for criterion values or results, so a caller cannot supply them.

**Table** (contract §3.3, meanings unchanged):

| `establishes` | `refutes` | Class | Through I1 compiled criteria |
|---|---|---|---|
| True | False | `Supporting` | reachable (`Affirmed`) |
| False | True | `Refuting` | reachable (`Denied`) |
| False | False | `NonInformative` | reachable (`Indeterminate`) |
| Unknown | Unknown | `Unclassified`, with causes | reachable (absent → `Missing`; malformed → `Invalid`) |
| Unknown | True/False, or the reverse | `Unclassified`, with the `Unknown` criterion’s causes | unreachable: both I1 criteria read `c.assertion` |
| True | True | throws `invariant: …` (an engine defect, not a class or patient conflict) | unreachable: the compiler rejects overlapping criteria (`EXCLUSIVE_BRANCH_OVERLAP`) |

`causes` are the deduplicated causes of every `Unknown` criterion, in Stage A order; the findings with origin and reason stay in the criterion results. The unreachable rows are tested on the internal table function only, never by fabricating a public criterion result.

**Result.** The criteria result unchanged (key, `node` with revision and digest, S4 `disposition`, `establishes` and `refutes` with their traces and findings), tagged `nonclinical-s5-classification-v0` / `one-possibility-classification`, plus `classification`. A `NotEvaluated` possibility keeps its reason (`Inadmissible`, `OutOfDomain`, `ExcludedMarker`, `UnknownMarker`) and has **no** `classification`: an excluded possibility is not `NonInformative`. A `Supporting` alternative of an unresolved key stays `NotSelected` and its key `Unresolved`. Detached and deep-frozen.

