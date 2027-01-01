## I6 slice: raw-input preview

> **Since card P5.8** this function is the engine's own and is no longer exported. The public functions take typed records: `experimentalExecuteFromRecords`, `experimentalExecutePreviewFromRecords` and `experimentalQueryNeedFromRecords` (`src/execute/from-records.ts`). What this page says about evaluation is unchanged.

`experimentalExecutePreviewFromRawRecords` previews a program with one or more EvidenceQueries, each holed or complete, from raw records (first-program contract §8, “Raw-input preview boundary”). It is part of I6 (program execution and preview, complete as an experimental increment).

```ts
const r = experimentalExecutePreviewFromRawRecords(previewPkg, {
  subject: 'P1', revisions, retractions,
  contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' },
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems },
});
if (r.queryAuthoring === 'Incomplete') {
  // the query has an authoring hole
  // r.outputs['q']:  { marker: { holes: ['H-E'] }, stagesRun: ['S1','S2','S3','S4','S5'] }   (whole-contract hole: stagesRun [])
  // r.previewQuery: the experimentalEvaluatePreviewQuery result of the same inputs, unchanged
  // r.snapshotStatements 'ValidatedNotRead'; r.notRun: missing evidence stages, Classification, PossibleClasses, S6, QueryEvidence, Needs, Acquisition, MultiQuery
} else {
  // 'Complete': the query has no hole, whatever holes the rest of the program has
  // r.outputs['q']:  { evidence: Known | Unresolved (with provenance when Known), origin: 'computed' }
  // r.queryEvidence: the full S6 result, unchanged; r.snapshotStatements 'ReadByS6'
  // r.stagesRun ['S1','S2','S3','S4','S5','S6']; r.notRun ['Needs','Acquisition','MultiQuery']
}
// Both: dependents of any hole keep its marker; r.publication 'Blocked'; r.markers / r.inspectable from the compiler; r.remainingScope
```

With several queries the result has `scope: 'multi-query-program-preview-from-raw-records'` and one entry per query instead of the one-query fields:

```ts
// r.queries:              ['qa', 'qb']   (code-point order)
// r.queryPreviewResults:  [{ query: 'qa', queryAuthoring: 'Complete',   snapshotStatements: 'ReadByS6',         stagesRun: ['S1',…,'S6'], notRun: [], queryEvidence },
//                          { query: 'qb', queryAuthoring: 'Incomplete', snapshotStatements: 'ValidatedNotRead', stagesRun: ['S1',…,'S5'] or [], notRun: [...], previewQuery }]
// r.notRun ['Needs','Acquisition']; outputs, trace, markers, inspectable and publication as above
```

**Several queries.** The input is captured once (below), then each query runs its own branch from its own compiled contract over that one copy: a fresh selection per query, nothing reused. A hole in one query never stops an independent complete query, and an independent Finding stays `True`, `False` or `Unknown` beside another query's hole. The program evaluator runs once with every complete query's evidence and every holed query's stages. Stages and snapshot-statement handling are reported per query, since a mixed program has no single value for either. A configuration error in any query fails the whole call. The one-query result shape is unchanged; only its `remainingScope` text was updated.

**Branch.** Read per query from its compiled contract: no contract hole means `Complete`. Holes elsewhere (applicability, a Finding urgency, another query) never make the query holed, and the branch is never inferred from the evidence: `Unresolved` patient evidence is still `Complete`.

**Supported shapes.** A whole-contract hole (no stage runs; nothing is read), a holed `establishes` or `refutes`, or both (S1–S4 from the query's complete settings, S5 for each complete sibling criterion, a `Marker` per hole slot; nothing classified, no S6 or `Evidence<Boolean>`). Or a complete query (S1–S6 unchanged). Normal compiled packages, copies, relabelled objects, packages with no query, and any caller-supplied query, results, markers, decisions, stage results, token maps or settings throw `RawPreviewConfigurationError`.

**Ownership of a complete query.** The query pipeline accepts only a `CompiledPackage`, and its public entry points still reject every preview package. An internal selection function, `selectForPreviewCompleteQuery` in `bound.ts` (not exported), accepts an authentic `PreviewPackage` and the ID of a query whose compiled contract is complete, rejecting any holed one. It runs the same S1–S4 selection, binds the S4 result to that exact package object and query ID, and records it in a private set. `queryContract`, the contract check shared by S5 and S6, accepts a `PreviewPackage` only with an S4 result from that set bound to the same package and query. A normal, copied or foreign S4 result, or one for another query, leaves the package rejected as before. The bound S4 result never leaves the call. Nothing is relabelled or recompiled, no `CompiledPackage` is fabricated, and S5/S6 code is unchanged apart from passing `s4` to that check.

**Two evaluators, connected.** Holed: the preview-query evaluator runs unchanged, then the one program evaluator (I2's) runs with no query evidence, told which stages ran, so the query's trace entry states them. Complete: the normal S5/S6 pipeline produces the query evidence, which the same program evaluator reads unchanged. Every other output, trace entry and Finding attribute equals isolated preview of the same package with that evidence supplied.

**Authoring incompleteness versus patient uncertainty.** A marker says the program is incomplete; it survives every dependent expression (Kleene `all` never removes it, so `all(False, marker)` is the marker) and any patient input. `Unknown` and `Unresolved` say patient data is insufficient. A Finding whose status reads no hole keeps its evaluated status (`True`, `False` or `Unknown`) when only its urgency is holed.

**Ownership.** The preview-query or query-evidence result is computed inside the call and returned unchanged, so interleaved normal and preview evaluations never share results.

