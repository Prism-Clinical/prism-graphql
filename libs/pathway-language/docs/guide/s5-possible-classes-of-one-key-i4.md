## S5: possible classes of one key (I4)

`experimentalPossibleClasses` says what **one** key of a query-bound S4 result could contribute (contract §4.2 step B, §3.7, case 134): a set of `Supporting`, `Refuting`, `NonInformative` and `excluded`, each explained. It does not decide whether that matters (materiality), compute base causes or an evidence result (S6), choose a current revision, or change a selection status.

```ts
const r = experimentalPossibleClasses({ package: pkg, query: 'q.demo', s4, key: s4.keys[0] });
// r.possibleClasses: e.g. ['Supporting', 'excluded']; r.possibilities[i].contributes: [{ class, basis }]
```

**Input and ownership.** Exactly `{ package, query, s4, key }`, with the same checks as criterion evaluation (authentic package, `EvidenceQuery`, S4 result bound to that exact package object and query), plus: `key` must be one of that result’s own key objects, by identity. The key check runs even when the key has no possibilities or only markers. Each possibility is classified through `experimentalClassifyRecord`; there is no field for classes, classifications, criterion values, possibilities or evidence. Failures throw `CriteriaConfigurationError`, never a class.

**Contribution table** (contract §3.7; canonical class order `Supporting`, `Refuting`, `NonInformative`, `excluded`):

| Possibility | Contributes | Basis |
|---|---|---|
| Classified `Supporting` / `Refuting` / `NonInformative` | that class | `Classified` |
| `Unclassified` (assertion absent or malformed) | `Supporting`, `Refuting`, `NonInformative`, **not** `excluded` (EA-004) | `Unclassified` |
| … with blocker `CandidacyUnresolved` | also `excluded` (confirmed on review) | `CandidacyUnresolved` |
| … with blocker `AdmissibilityUnresolved` | also `excluded` (EA-010, EA-011) | `AdmissibilityUnresolved` |
| Definitely inadmissible (also beside unresolved candidacy) | `excluded` only | `Inadmissible` |
| Out of domain | `excluded` | `OutOfDomain` |
| `excluded` marker | `excluded` | `ExcludedMarker` |
| `unknown` marker (“any content”, contract §2.1) | every class, **including** `excluded` (confirmed on review) | `UnknownMarker` |

`HistoryUnresolved` adds nothing: the key’s alternatives are its represented possibilities. The key’s set is the union, deduplicated; `Retracted` and `NoRecord` keys give `[]`. `Unclassified` and `unknown` differ deliberately: an `Unclassified` record exists and qualifies, only its assertion is unknown; an `unknown` possible current could hold anything, including content that does not qualify.

**Result.** The key, its S1 status, inherited S1 causes and defects, S4 `status` and `unresolvedBy` (all unchanged), `possibleClasses`, and per possibility in S4 order: the S4 possibility unchanged (candidacy, S2 findings, S3 rule outcomes and findings, disposition), its classification result (criteria, traces and findings, or `NotEvaluated` with its reason) and `contributes`, each `{ class, basis }`. So every class is traced to a revision, variant or marker and the uncertainty that added it, and S1, S2–S3 and S5 causes stay apart. A singleton set resolves nothing: an `Unresolved` key whose alternatives agree stays `Unresolved`, and `{Supporting, Refuting}` means either could be current, not that both occurred. Detached and deep-frozen.

