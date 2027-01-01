## S5: criterion evaluation for one record (part of I4)

`experimentalEvaluateCriteria` evaluates a compiled query’s `establishes` and `refutes` over **one** possibility of an S4 result (contract §3.5, cases 130–132). It does not classify the record (§3.3), compute possible classes or materiality (§4.2 step B), or resolve the query.

```ts
const r = experimentalEvaluateCriteria({ package: pkg, query: 'q.demo', s4, possibility: s4.keys[0].possibilities[0] });
// r.outcome === 'Evaluated': r.establishes / r.refutes = { criterion, source, result, trace }
```

**Input.** Exactly `{ package, query, s4, possibility }`; anything else throws `CriteriaConfigurationError`, which is never a criterion value.

- `package`: a `CompiledPackage` from `experimentalCompile` in this process, authenticated through the compiler’s private registry. A copy is rejected, and so is a `PreviewPackage`, so holes are never turned into `Missing` or `False`.
- `query`: the ID of an `EvidenceQuery` declaration in that package.
- `s4`: an S4 result `experimentalSelectForQuery` produced in this process for exactly this `package` object and `query` ID (below).
- `possibility`: one of that result’s own possibility objects, by identity. A copy, or an identical possibility of another result, is rejected.

The payload comes only from `selectionEvidence(s4, possibility)`. There is no payload or snapshot parameter.

**Query-to-evidence association: enforced** (contract §3.5). Criteria are evaluated only over a selection made for the same query:

```ts
const s4 = experimentalSelectForQuery({
  package: pkg, query: 'q.demo',                                 // all authored configuration comes from here
  subject: 'P1', revisions, retractions,                         // runtime inputs only
  contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' },
});
```

- Record type, sources, correction authority, value-set pin and expansion, and the three admissibility rules all come from the compiled query. Any other input field (`valueSet`, `expansion`, `admissible`, `envelope`, `authorityRule`, `s1`, `s3`, …) throws `QuerySelectionConfigurationError`, so nothing authored can be overridden.
- **S1 is constructed, not verified.** An S1 result retains no envelope or authority provenance and S1 keeps no registry, so no S1 result could be checked against the query. The bound entry point resolves S1 itself from the query’s envelope and authority rule; it accepts no S1, S2 or S3 result.
- The S4 result is recorded privately (a `WeakMap`, `src/bound.ts`) against the exact package object and query ID. `experimentalEvaluateCriteria` throws `CriteriaConfigurationError` for an S4 result bound to another package (even one with the same `packageId`, or an identical recompilation), to another query of the same package, or not bound at all: a copy, a fabrication, or a result of the standalone `experimentalSelect`.
- The standalone stage functions are unchanged and remain for isolated tests; their results are never evaluated by S5.
- Optional `snapshot: { id, coverage, failures, rejectedItems }` (contract §1.5) attaches the current snapshot’s statements to this evaluation for gap relevance ([S6: gap relevance](s6-gap-relevance-i5-first-slice.md#s6-gap-relevance-i5-first-slice)). It does not change the S4 result.

Before this, only the value-set pin was compared. A `ClinicianDocumented` record selected under a query that allows that kind then gave `establishes = True` for a second query with the same pin that allows no kind; it is now rejected, and the second query’s own selection makes the record `Inadmissible` (`NotEvaluated`).

**Supported expressions.** Only what the I1 compiler accepts in criterion position: `eq(c.assertion, AssertionValue.<v>)`. `all`, `any`, `not`, `call` and holes inside a criterion are compile errors. A hole replacing a whole criterion compiles only in preview, and preview packages are rejected here (they are evaluated only by `experimentalEvaluatePreviewQuery`, below). So the evaluator never receives any of them, and Boolean composition inside criteria is untested here. The evaluator reads `EnumCriterion` (field, enum type, literal) from the compiled package, not a raw expression tree.

**Eligibility** (by the S4 disposition, which is copied unchanged into the result):

| Possibility | Result |
|---|---|
| `Selected` | `Evaluated` |
| `NotSelected`, only `HistoryUnresolved` / `CandidacyUnresolved` / `AdmissibilityUnresolved` | `Evaluated`. Still `NotSelected`; nothing is selected, resolved or made material |
| Any `Inadmissible` blocker (also beside `CandidacyUnresolved`) | `NotEvaluated`, reason `Inadmissible` |
| Out of domain | `NotEvaluated`, reason `OutOfDomain` |
| `excluded` / `unknown` | `NotEvaluated`, reason `ExcludedMarker` / `UnknownMarker` |

`NotEvaluated` has no `establishes` or `refutes`: it is not `False` and not `Unknown`, and no payload is read.

**Values** (contract §3.4). Each criterion is evaluated independently, so `refutes` is never inferred from `establishes` (an `Indeterminate` record is `False`, `False`).

| `c.assertion` | Criterion value |
|---|---|
| Exactly `Affirmed`, `Denied` or `Indeterminate` | `True` if equal to the literal, else `False` |
| Absent | `Unknown`, finding `{ cause: 'Missing', origin: 'record', reason: 'FieldAbsent:assertion' }` |
| Anything else present (`null`, a number, boolean, object, array, `"affirmed"`, `"Affirmed "`, `""`) | `Unknown`, finding `{ cause: 'Invalid', origin: 'record', reason: 'FieldMalformed:assertion' }` |

**Trace.** Each criterion has three steps in evaluation order: `field` (pointer `…/eq/0`, `path: 'c.assertion'`, and `read`: `Present` with the code, `Absent`, or `Malformed` with the `kind` of the value (`null`, `number`, `boolean`, `text` or `structure`) and its `text`, as the record builder writes them; card P3.12), `enum` (pointer `…/eq/1`, the literal), and `eq` (the criterion’s pointer and its value). Pointers are into the package source, e.g. `/nodes/0/contract/establishes`. The result names the package, query, key, `node` (revision and digest) and the S4 `disposition`. It is detached and deep-frozen, and the inputs are not mutated.

