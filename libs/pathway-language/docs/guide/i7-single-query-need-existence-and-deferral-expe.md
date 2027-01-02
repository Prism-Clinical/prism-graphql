## I7 single-query Need existence and deferral: `experimentalQueryNeed`

> **Since card P5.8** this function is the engine's own and is no longer exported. The public functions take typed records: `experimentalExecuteFromRecords`, `experimentalExecutePreviewFromRecords` and `experimentalQueryNeedFromRecords` (`src/execute/from-records.ts`). What this page says about evaluation is unchanged.

**Scope.** The second I7 sub-slice, implemented experimentally on 2026-11-13. It is specified in the [first-program contract](../../../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) §8, *Single-query existence and deferral*.
- **Unit:** one explicitly requested complete query of an authentic `CompiledPackage`, evaluated once.
- **Current state only:** an evidence Need is not labelled Opened, Reopened or Satisfied.
- **Not implemented:**
  - program-level backward materiality (G1);
  - `CorrectRecord` / `ResolveConflict` obligations;
  - lifecycle and attempt history;
  - `fulfilled_by`;
  - the scope source's own Need (G5);
  - fulfiller selection, acquisition and dispatch.
- **Obligations:** a missing obligation never means none is required.
- **Causes:** reported exactly as S6 attributes them, with the EA-083/EA-092 limitation. They must not drive acquisition or conflict resolution.
- I7 is still incomplete.

**Input.** Exactly `{ package, query, subject, revisions, retractions, contextEncounter, contextEpisode, snapshot }` (the snapshot is required).
- **Rejected input:** a `PreviewPackage`, a copied or fabricated package, an ID that is not one of the package's EvidenceQueries, and any other field (evidence, stage results, keys, digests, causes, namespaces). Each throws `QueryNeedConfigurationError`.
- **One evaluation:**
  - Each field is read once, and the runtime input is captured once (the raw-execution capture).
  - The key comes from `experimentalNeedIdentity` and the evidence from `experimentalSelectForQuery` + `experimentalQueryEvidence`, both computed inside the call from that one captured input and the same package object and query.
  - There is no cache or lookup across calls.
- **Validation order:** input shape, package kind, capture and snapshot, identity checks, selection and evidence checks, then the outcome.

**Result** (detached, deep-frozen): `{ experimental, query: { package, id }, snapshot, queryEvidence, need, notImplemented }`.
- `queryEvidence` is the unchanged query-evidence result: the evidence plus the S6 trace.
- `need` is one of:

| Evidence | Bindings | `need` |
|---|---|---|
| `Known(true/false)` | well-formed | `{ kind: 'none' }` |
| `Unresolved{causes}` | both `known` | `{ kind: 'evidence', key, causes }` (causes exactly the evidence's, in order) |
| `Unresolved{causes}` | any `unknown` | `{ kind: 'deferred', unresolvedBindings }` (`episode` before `encounter`; no key) |
| any | malformed | `QueryNeedConfigurationError` |

**Tests.**
- **Unit tests** (`src/__tests__/query-need.test.ts`, 11), with expectations from the outcome table and contract §6.3:
  - `Known(true)` and `Known(false)`;
  - rows 1–3: the causes `{Missing, InsufficientEvidence}`, then `{Missing, Unavailable, InsufficientEvidence}`, then `{Conflicting}`, all under one key with no state in it;
  - key changes by contract, namespace, query, subject, episode and encounter;
  - all three deferrals;
  - malformed bindings and rejected fields;
  - copied, fabricated, foreign-query and preview packages;
  - interleaved evaluations of identical query IDs in two packages, and two queries in one package;
  - frozen outputs and unchanged caller inputs.
- **Fixture runner:**
  - **Checked:** over the 124 evaluation fixtures, for each `needs` block:
    - evidence-Need existence (86 Needs; 32 `Known` with none);
    - key components, with the query in the runner's fixed namespace `fixture`;
    - causes;
    - deferrals (6, including case 149);
    - the 7 `needDeferred` trace facts.
  - **Digest mapping:** `d1` and `d-ak1` each map to exactly one computed digest, and to different ones.
  - **Unchecked:** the 62 obligations (60 `CorrectRecord`, 2 `ResolveConflict`), so no `needs` block is reported as passing whole.
- **Fault check** (not committed): 11 injected faults. Each made unit tests fail; the faults caught by fixtures as well are marked:
  - an Unresolved result treated as Known (fixtures too);
  - a deferral reported as no Need (fixtures too);
  - a Need emitted for a Known result (fixtures too);
  - causes dropped, reordered or one removed (fixtures too, each);
  - the snapshot, or the causes, in the key;
  - another query's key;
  - evidence reused by query ID across evaluations (fixtures too);
  - a key emitted for an unresolved binding (fixtures too).

