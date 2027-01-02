## S7: the query `Decision`

`experimentalQueryDecision` computes one query's final evidence with `experimentalQueryEvidence` and projects it to a `Decision` (contract §5.2, “Query decision boundary”). It emits no Need, evaluates no program expression or graph and runs no preview.

```ts
const d = experimentalQueryDecision({ package: pkg, query: 'q.demo', s4 });
// d.stage 'S7', d.scope 'query-decision', d.packageId, d.query, d.snapshot
// d.decision: { value: 'True' } | { value: 'False' } | { value: 'Unknown', causes: ['Missing', 'Conflicting'] }
// d.queryEvidence: the experimentalQueryEvidence result, unchanged (evidence, provenance, trace)
// d.notRun ['Needs', 'ProgramExecution']
```

| `Evidence<Boolean>` | `Decision` |
|---|---|
| `Known(true, …)` | `{ value: 'True' }` |
| `Known(false, …)` | `{ value: 'False' }` |
| `Unresolved(causes, …)` | `{ value: 'Unknown', causes }`, the same causes in the same order |

**Representation.** The isolated executor's `DecisionValue`, from the same internal pure projection its `evidenceValue` uses (`src/execute/project.ts`, not exported). Only the status, value and causes are read: candidate counts, supporting references, provenance and attribution never decide it. `Unknown` never becomes `False`, and no `Missing` is added as a fallback. The supporting or candidate references stay in `d.queryEvidence.evidence`; they are not copied.

**Ownership.** Exactly `{ package, query, s4 }`, as for the query evidence. Evidence, a decision, causes, stage results, snapshots and query settings are never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `QueryDecisionConfigurationError`.

**Known S1 limitation.** As for the query evidence: the decision reports the current S1 contract (EA-083/EA-092) and must not drive acquisition or conflict resolution.

**Not implemented.** Needs, preview evidence and acquisition. Program execution over computed evidence is the raw-input execution below (one query only).

