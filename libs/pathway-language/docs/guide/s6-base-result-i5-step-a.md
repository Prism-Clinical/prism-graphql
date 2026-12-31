## S6: base result (I5, step A)

`experimentalBaseResult` computes the **intermediate base result** of contract §4.2 step A for one query-bound evaluation (“Step A boundary”). It is not an `Evidence<Boolean>`: a provisional `Known` can still become `Unresolved` in step B (materiality), and an `Unresolved` base gets its final causes in step C. Neither step runs, nothing reaches the program executor, and no Need is emitted.

```ts
const s4 = experimentalSelectForQuery({ package: pkg, query: 'q.demo', subject: 'P1', revisions, retractions, contextEncounter, contextEpisode,
  snapshot: { id: 'snap-1', coverage, failures, rejectedItems } });
const b = experimentalBaseResult({ package: pkg, query: 'q.demo', s4 });
// b.stage 'S6', b.step 'A', b.scope 'base-result'
// b.rule 2; b.base { status: 'Known', value: true } (provisional)
// b.supporting [{ revision: { source: 's1', localId: 'r1', revision: '1' } }]; b.refuting []
// b.relevantGaps / b.irrelevantGaps: gap references from the same evaluation
// b.baseCauses []; b.causes 'NoneForKnown'
// b.keys: per S4 key, its role and the three rule 5 columns
// b.notRun ['StepB:Materiality', 'StepC:Causes', 'Evidence', 'Needs']
```

**Ownership.** The input is exactly `{ package, query, s4 }`, as for gap relevance. Classifications (§3.6), possible classes (§3.7) and gaps (§4.1) are all computed internally from that bound S4 result and its recorded snapshot. Classifications, possible classes, gap decisions, payloads or query settings are never accepted. A copied, fabricated, standalone or foreign selection, another query, a selection without a snapshot and a preview package are rejected with `BaseResultConfigurationError`.

**Rules.** *S* and *R* are the `Supporting` and `Refuting` current revisions of **selected** keys (exact revision and variant identity, `RevisionRef` then digest order). *G* is the relevant gaps.

| Rule | When | `base` | `baseCauses` | `causes` |
|---|---|---|---|---|
| 1 | *S* and *R* nonempty | `Unresolved` | `Conflicting` (`AssertionConflict`, refs *S* ∪ *R*) | `Conflict` |
| 2 | *S* only, *G* empty | `Known(true)`, provisional | none | `NoneForKnown` |
| 3 | *R* only, *G* empty | `Known(false)`, provisional | none | `NoneForKnown` |
| 4 | *S* or *R* only, *G* nonempty | `Unresolved` | **none yet** | `DeferredToStepC` |
| 5 | *S* and *R* empty | `Unresolved` | `Missing` (`NoInDomainRecord`), `Inadmissible` (`InadmissibleSeen`), `InsufficientEvidence` (`NonInformativeSeen`), as decided below | `Rule5` |

Gap causes are never base causes. Repeated consistent assertions keep every distinct reference, with no count or weight.

**Rule 5 per key** (the contract's decision table):

| S4 key | Role | In-domain seen | Inadmissible seen | Non-informative seen |
|---|---|---|---|---|
| Selected `NonInformative` | `NonInformative` | yes | no | yes |
| Selected `Unclassified` | `Unclassified` (an unresolved record; never in *S*/*R*) | yes | no | no |
| `Inadmissible` | `InadmissibleCandidate` | yes | yes | no |
| `Unresolved`, S2 key candidate | `UnresolvedCandidate` | yes | no | possible classes ⊆ {`NonInformative`, `excluded`} |
| `Unresolved`, not a candidate | `UnresolvedNotCandidate` | no | no | no |
| `Unresolved` by candidacy only, current revision `Inadmissible` (§2.8) | `CandidacyUnresolvedBesideInadmissible` | yes (potentially in domain) | no (not a confirmed in-domain candidate) | yes: possible classes {`excluded`} |
| `OutOfDomain`, `Retracted`, `NoRecord` | same | no | no | no |

Possible classes are read only for these conditions; materiality is never decided. The §2.8 case is an unresolved candidate with no exception (decided on review, 2026-11-02); its own role keeps the candidacy uncertainty and the mismatch visible, and beside a supporting or refuting record it cannot oppose the base. An `unknown` marker likewise counts as potentially in domain, so it prevents a base `Missing`.

**Result.** Discriminators, rule, provisional `base`, *S*, *R*, relevant and irrelevant gap references (collision-safe identities), `baseCauses`, `causes`, and per key its S4 status, S2 candidacy, role, selected revision or possible classes, and the three columns. Detached and deep-frozen.

**Not implemented here.** Materiality, cause attribution and the final `Evidence<Boolean>` are the next sections; Needs are not implemented.

