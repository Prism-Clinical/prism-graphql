## S6: the final `Evidence<Boolean>` (I5)

`experimentalQueryEvidence` computes step C (with steps A and B) and assembles the query's `Evidence<Boolean>` (contract §5.1, “Query evidence boundary”). It emits no Need and does not execute a program. `experimentalQueryDecision` (next section) projects it to a `Decision`.

```ts
const q = experimentalQueryEvidence({ package: pkg, query: 'q.demo', s4 });
// q.stage 'S6', q.scope 'query-evidence'
// q.evidence: { status: 'Known', value: true, supportingEvidenceIds: [NodeRef s1/r1@1],
//               provenance: [{ ref: NodeRef s1/r1@1, occurrences: [{ acquisition: 'a0', sourceRecordRef: 's1:r1' }] }] }
//          or { status: 'Unresolved', causes: ['Missing', 'Conflicting'], candidateEvidenceIds: [NodeRef, …] }
// q.trace: the step C result, unchanged (step B, step A and the cause attribution inside)
// q.notRun ['Needs', 'PredicateProjection', 'ProgramExecution']
```

**Ownership.** Exactly `{ package, query, s4 }`, as for steps A–C. A status, value, cause, attribution, supporting or candidate reference, stage result, snapshot or query setting is never accepted. Foreign, copied, standalone, other-query, snapshot-less and preview inputs are rejected with `QueryEvidenceConfigurationError`.

| Field | Owner |
|---|---|
| `status`, `value` | Step C’s status (step B’s, unchanged) |
| `supportingEvidenceIds` (`Known`) | Step A’s *S* (`true`) or *R* (`false`): definitely selected revisions, never a possible one |
| `provenance` (`Known`) | This evaluation’s own S1 result: the distinct acquisition provenance values of each supporting revision’s occurrences, §5.3 order; an occurrence without provenance gives an explicit `null`, never a manufactured value (decided on review). It says where the evidence came from; the reasoning is in `trace` |
| `causes` (`Unresolved`) | Step C’s cause set, unchanged; the attribution is in `trace` |
| `candidateEvidenceIds` (`Unresolved`) | The membership rule below, over the bound S4 keys |

**Candidate membership** (§5.1), independent of materiality, classification, admissibility and causes:

| Included | Excluded |
|---|---|
| The current revision of a `Selected` key, including `NonInformative` and `Unclassified` ones | `excluded` and `unknown` markers: not identities |
| The current revision of an `Inadmissible` key (definitely inadmissible, in domain) | Out-of-domain possibilities, also within an unresolved key; `OutOfDomain` keys |
| Every possible current revision or variant of an `Unresolved` key whose candidacy is `InDomain` or `Unresolved`, material or not, admissible or not (unresolved candidacy beside a definite mismatch included) | `Retracted` and no-record keys; superseded revisions no longer possible current |
| | S1-unidentified occurrences: no identity (their `Invalid` gap is a cause, not a candidate) |

**Identity.** References are `NodeRef`s (the `RevisionRef`, plus the digest of a variant of a conflicted revision), deduplicated by that structured identity and ordered by (`source`, `localId`, `revision`, digest) as a tuple (§5.3), so `s1/r1@1` precedes `s1/r12@1`. The fixture notation `source/localId@revision[#digest]` is a display projection only: S1 accepts components containing `/`, `@` or `#`, or empty ones, and `s1`/`a@1`@`1` and `s1`/`a`@`1@1` both display as `s1/a@1@1`.

**Relation to the isolated executor.** `experimentalExecuteWithSuppliedQueryResults` takes `SuppliedEvidence`: the same two cases with string IDs in fixture notation, validated against it, and no `provenance`. That API is unchanged. For a one-query program, `experimentalExecuteFromRawRecords` (below) passes this result, with its structured references, to the same evaluator.

**Invariants.** A `Known` status without exactly one nonempty side, or an `Unresolved` status without a cause, throws an engine error; nothing is patched with a default cause or reference.

**Known S1 limitation.** The result reports the current S1 contract, including the EA-083/EA-092 asymmetry (see Limitations). It does not show that S1 captures every underlying conflict, so it must not drive acquisition or conflict resolution yet.

**Not implemented.** Needs (§6.2), acquisition, preview evidence results and program-executor integration.

