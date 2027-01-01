## S6: cause union and attribution (I5, step C)

`experimentalCauseAttribution` computes steps A and B internally and then, when the status after step B is `Unresolved`, says why: the deduplicated cause set and one attribution entry per distinct origin (contract §4.2 step C, “Step C boundary”). It is still intermediate: no `Evidence<Boolean>`, `candidateEvidenceIds` or Need, and nothing reaches the program executor.

```ts
const c = experimentalCauseAttribution({ package: pkg, query: 'q.demo', s4 });
// c.stage 'S6', c.step 'C', c.scope 'cause-attribution'
// c.stepB: the step B result, unchanged (step A inside it); c.status: step B's status, unchanged
// c.aggregation 'Applies' (status Unresolved) or 'NotApplicable' (status Known: no causes, no entries)
// c.causes ['Missing', 'Conflicting', 'Unavailable']                         distinct, Stage A order
// c.attribution: [
//   { cause: 'Missing', stage: 'S3', reason: 'FieldAbsent:encounter', origin: { kind: 'revision', node }, label: 's1/r4@1', id },
//   { cause: 'Conflicting', stage: 'S6', reason: 'AssertionConflict', origin: { kind: 'query' }, refs: [s1/r1@1, s1/r2@1], label: 'query', id },
//   { cause: 'Unavailable', stage: 'gap', reason: 'AcquisitionFailed', origin: { kind: 'gap', gap: <GapId> }, label: 'f1', id } ]
// c.notRun ['Evidence', 'CandidateEvidenceIds', 'Needs']
```

**Ownership.** Exactly `{ package, query, s4 }`, as for steps A and B. Materiality, causes, base or stage results, snapshots and query settings are never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `CauseAttributionConfigurationError`. Gap findings are read from `experimentalGapRelevance` over the same S4 result, and origin causes from the bound S4 keys and `experimentalPossibleClasses`; no evidence is looked up by record ID.

**Sources.** The union of:

| Source | Origin (`origin.kind`, label) | Stage | Reasons |
|---|---|---|---|
| Step A base causes | `query`, `query` (`refs` for rule 1, `keys` for `InadmissibleSeen` / `NonInformativeSeen`) | `S6` | `AssertionConflict`, `NoInDomainRecord`, `InadmissibleSeen`, `NonInformativeSeen` |
| Relevant gap findings | `gap` (structured `GapId`), the gap’s label | `coverage` (cells), `gap` (failures, rejected items, S1 unidentified occurrences and unattributable retractions) | `Cell*`, `AcquisitionFailed`, `ItemRejected` |
| Material record: active S1 defects | `record` (key, defect subject and involved revisions), `s1/r1` | `S1` | the defect reason |
| Material record: each possible current revision or variant | `revision` (exact `NodeRef`), `s1/r1@1` or `s1/r1@1#<digest>` | `S2`, `S3`, `S5` | S2 findings; S3 record findings, including those retained beside a definite mismatch (confirmed on review: they explain the key’s uncertainty, not a separate correction need); each `Unknown` criterion’s findings |
| Material record: context findings | `context` (binding), `context.episode`, the affected revisions of material keys in sorted, deduplicated `refs` (confirmed on review) | `S3` | `ContextUnknown:<binding>` |

**Rules.** Immaterial records, irrelevant gaps and historical S1 defects add nothing. A material record contributes **all** its possible currents, not only the one that made it material. `Conflicting` is never removed and no cause is replaced by a generic one. Step C never changes the step B status or recomputes materiality.

**Identity, deduplication and order.** An entry’s `id` is the `valueKey` (`idHash`, card P4.6) of its cause, stage, reason, structured origin, `refs` and `keys`; only identical entries merge, except that a context finding is one entry per binding, cause and reason. The `label` is derived from the origin (a gap’s is its own label) and is for display only; two entries can share one (a stated rejected item named `unidentified:revision#1` and S1’s own unidentified occurrence #1). Entries are ordered by cause (Stage A order), label, reason, then the text of those same members. The cause set is the distinct causes, so two failures give one `Unavailable` and two entries.

**Not implemented here.** The final `Evidence<Boolean>` is the next section.

