## S5: preview evaluation of whole-criterion holes (I4)

`experimentalEvaluatePreviewQuery` evaluates **one** EvidenceQuery of a `PreviewPackage` over a raw snapshot (contract §3.5 Preview evaluation, §6.1; cases 50 and 52). It shows what the complete parts of an incomplete query do with the snapshot, and marks the incomplete parts as authoring holes. It never classifies, resolves, decides materiality, computes `Evidence<Boolean>` or emits a Need, and the query stays incomplete with publication blocked.

```ts
const r = experimentalEvaluatePreviewQuery({ package: preview, query: 'q.demo', subject: 'P1', revisions, retractions, contextEncounter, contextEpisode });
// r.contract: 'IncompleteCriteria' | 'WholeContractHole'; r.marker.holes; r.stagesRun
// r.keys[i].possibilities[j].record.establishes: { result: { value: 'Marker', hole: 'H-CRITERION' }, source: '…/establishes/hole', because: 'AuthoringHole' }
// r.keys[i].possibilities[j].record.refutes:     { result: { value: 'True' }, trace: [field, enum, eq] }
```

**Input and ownership.**

- Exactly the query-bound selection fields: `package`, `query`, `subject`, `revisions`, `retractions`, `contextEncounter`, `contextEpisode`. Any other field (a value set, expansion, rule, envelope, authority rule, criterion, payload, possibility or stage result) is rejected.
- `package` must be a `PreviewPackage` from `experimentalCompilePreview` in this process (compiler registry). A `CompiledPackage` is directed to the normal entry points; copies and fabrications are rejected.
- `query` must be an `EvidenceQuery` of that package.
- All authored settings come from the preview query. S1 is constructed from them, and S2–S4 run through the same internal code as `experimentalSelectForQuery`, so the S4 facts are identical to a complete twin query’s.
- The S4 result stays inside the call. Payloads are read only through the evidence handoff, from each possibility’s own binding, so record IDs shared across snapshots or digest-qualified variants cannot be confused. The output is plain data: its copied possibilities are rejected by the normal S5 entry points.
- Failures throw `PreviewEvaluationConfigurationError`, never a criterion value.

**By contract kind.**

| Query contract | Result |
|---|---|
| Whole-contract hole (EA-050) | `contract: 'WholeContractHole'`, the query marker, `stagesRun: []`. No stage runs, whatever the snapshot holds |
| `establishes` and/or `refutes` holed (EA-052a/b) | `contract: 'IncompleteCriteria'`, `stagesRun: [S1…S5]`, the query marker, `Pending` disjointness, which slot is a hole, S4’s summary lists, and per key and possibility the S4 facts unchanged plus a preview record |
| Complete query inside a `PreviewPackage` | Rejected, as a **scope restriction** of this slice (confirmed on review). Per-record preview of a complete query could be supported without S6; only its final query result needs S6. Until then, its per-record values need a normally compiled, hole-free program. Raw-input program preview (I6 slice, below) does not use this entry point for a complete query: it computes that query's evidence with S1–S6, whose trace holds the step A, B and C summaries and attribution, not per-record `establishes`/`refutes` values |

**Slots, per possibility.** Eligibility is the S5 table above, unchanged. An ineligible possibility is `NotEvaluated` with its reason and has **no** slot value, marker or otherwise. For an eligible one, `outcome: 'Evaluated'` means its slots were processed, not that patient evidence established anything; with both criteria holed it carries two markers and no patient value (confirmed on review). The marker values and `queryStatus: 'Incomplete'` keep that distinction:

| Slot | Result |
|---|---|
| Complete | Its §3.4 value and trace, exactly as `experimentalEvaluateCriteria` gives: `True`, `False`, or `Unknown` with `Missing` (absent) or `Invalid` (malformed) findings |
| Hole | `{ value: 'Marker', hole }`, the pointer of its `hole` member and `because: 'AuthoringHole'`. No trace, finding or cause |

**Query level.** `marker.holes` is the compiler’s marker for the query, shown with an empty snapshot and when nothing is eligible. `disjointness` stays the compiled `Pending` obligation: evaluating a sibling proves nothing.

**Not produced.** No `classification`, `possibleClasses`, contributions, materiality, evidence result or Needs; no field of that name occurs anywhere in the output. Detached and deep-frozen.

