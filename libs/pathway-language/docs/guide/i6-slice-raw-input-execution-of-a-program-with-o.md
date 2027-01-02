## I6 slice: raw-input execution of a program with one or more queries

> **Since card P5.8** this function is the engine's own and is no longer exported. The public functions take typed records: `experimentalExecuteFromRecords`, `experimentalExecutePreviewFromRecords` and `experimentalQueryNeedFromRecords` (`src/execute/from-records.ts`). What this page says about evaluation is unchanged.

`experimentalExecuteFromRawRecords` executes a compiled program over the evidence of its EvidenceQueries, each computed from the same raw records (first-program contract §8, “Raw-input execution boundary”). It is part of I6 (program execution and preview, complete as an experimental increment). A one-query program returns the shape below, unchanged; a program with several queries returns the multi-query shape further down.

```ts
const r = experimentalExecuteFromRawRecords(pkg, {
  subject: 'P1', revisions, retractions,
  contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' },
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems },
});
// r.outcome 'Executed', r.scope 'one-query-program-from-raw-records', r.query (from the package), r.snapshot
// r.outputs['q.demo']: { evidence: <the computed Evidence<Boolean>, provenance included>, origin: 'computed' }
// r.outputs['p.demo']: { decision: { value: 'True' }, supportingEvidenceIds: [NodeRef s1/r1@1] }
// r.outputs['f.demo']: { status: …, supportingEvidenceIds | candidateEvidenceIds: [NodeRef, …] }
// r.trace: the I2 program trace; r.queryEvidence: the experimentalQueryEvidence result, unchanged
// r.notRun ['Needs', 'Acquisition', 'Preview', 'MultiQuery']
```

**Scope.** An authentic `CompiledPackage` with one or more EvidenceQueries; none, preview packages and copies throw `RawExecutionConfigurationError`. The input is exactly the runtime part of `experimentalSelectForQuery` (snapshot required), shared by every query. A query ID, supplied results, evidence, decisions, stage results, evidence IDs, identity or token maps, per-query snapshots or contexts, and overrides of authored settings are rejected.

**Errors.** Every expected input or configuration failure throws `RawExecutionConfigurationError`, whichever stage detects it. A stage's own configuration error (query selection, query evidence, or the S3 encounter and episode checks, which validate the caller's context bindings) is wrapped with the same message and the original error as `cause`. Errors of the boundary type pass through unchanged. Any other error, including a stage configuration error that only engine-built input could cause, is an engine defect and propagates as the same object. `experimentalExecutePreviewFromRawRecords` gives the same guarantees with `RawPreviewConfigurationError`, and also wraps `PreviewEvaluationConfigurationError`. A whole-contract hole still runs no stage, so it does not read the context bindings.

**Stable input.** Before any query runs, the runtime input is read once: the snapshot is validated and detached, and every record, retraction and context is copied from its own data properties. Accessors, non-plain prototypes and function values (a function-valued `toJSON` would be called by canonicalization) are rejected with `RawExecutionConfigurationError` without being invoked (one-query programs included); a data member named `toJSON` is ordinary data. Raw-input preview captures its input the same way, in every branch, and throws `RawPreviewConfigurationError`. The copy keeps holes, non-enumerable members, `null` prototypes and cycles, and empties containers deeper than S1’s limit, so S1 rejects the same malformed occurrences with the same reasons. Caller objects are never frozen.

**Several queries.** Each query then runs its own `experimentalSelectForQuery` and `experimentalQueryEvidence` from its own compiled contract (sources, value set, admissibility, criteria), with nothing reused between queries, not even for the same value-set pin. Every query is computed; a configuration error in any query fails the whole call, and an engine error propagates (no partial program, never patient `Unknown`). The evaluator then runs once over a `Map` of all the evidence. The result is discriminated by `scope`:

```ts
// r.scope 'multi-query-program-from-raw-records' (one query: 'one-query-program-from-raw-records', shape above, unchanged)
// r.queries ['qa', 'qb']                       every query ID, code-point order
// r.queryEvidenceResults [<qa result>, <qb result>]  each experimentalQueryEvidence result unchanged: its own query, evidence, provenance, S6 trace
// r.outputs, r.findingAttributes, r.trace, r.snapshot   as for one query; no singular r.query or r.queryEvidence
// r.notRun ['Needs', 'Acquisition', 'Preview']
```

`queryEvidenceResults` is a list, so query IDs such as `__proto__` are ordinary values. When two queries cite the same revision, an expression over both lists it once (structured identity); each query result keeps its own copy and trace. The S6 trace holds the step A, B and C summaries and the attribution, not per-record `establishes`/`refutes` values. The compiler lets queries differ in source scope, value-set pin, `assertionKind` admissibility and criteria; the record type, correction authority rule and episode/encounter rules have one supported value each.

**One evaluator.** S1–S4 run in `experimentalSelectForQuery`, S6 in `experimentalQueryEvidence`, and the program in the I2 evaluator itself (`evaluateProgram`, internal), given that evidence object unchanged. `evidenceValue`, `all`, applicability and Findings behave exactly as in I2; a parity test runs the same packages through both paths. The program subset has no proposal construct, so none is executed.

**Identity.** The evaluator is generic over its reference type (`RefOps`: an identity comparator and a display label). I2 passes fixture-notation strings, compared by their §5.3 tuple as before, so its API and results are unchanged. This entry point passes `NodeRef`s compared by `compareNodes`, so references are deduplicated and ordered by structured identity, digest included. Two references that both display as `s1/a@1@1` stay two references through `evidenceValue`, `all` and the Finding. Labels appear only in trace text. No string conversion or token map exists, and `NodeRef` components are not narrowed to the I2 notation.

**Ownership.** Evidence is computed within the call from the given package object and inputs, per query. Nothing is cached, so interleaved evaluations never share evidence, references or traces.

**Known S1 limitation.** As for the query evidence (EA-083/EA-092): the result must not drive acquisition or conflict resolution.

**Not implemented.** Needs (I7, first-program contract §8 “Needs generation (I7)”), acquisition and conflict resolution. Preview from raw inputs is the next section.

