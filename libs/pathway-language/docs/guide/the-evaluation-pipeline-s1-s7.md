## The evaluation pipeline (S1–S7)

Each stage is specified in the proposed [evidence-query-to-predicate contract](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md) (*EQ* below) and checked by the conformance fixtures and the named tests. The stage names are the contract's.

| Stage | Purpose | Input → output | Example of what can go wrong | Code | Contract · tests |
|---|---|---|---|---|---|
| **S1** Revision history | Resolve each record key's revisions, amendments and retractions | Raw revisions and retractions → per key `Current`, `Retracted`, `NoRecord` or `UnresolvedRevision` | Two heads that the authority rule cannot order give `UnresolvedRevision` with an active `Fork`, never a guess | `src/s1/` | [EQ §2.1](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#21-s1-revision-history-deterministically) · `s1.test.ts` |
| **S2** Candidate identification | Decide whether each current revision is about the query's concept | Revision → candidacy `InDomain`, `OutOfDomain` or `Unresolved` | A code absent from the pinned expansion is out of domain. A malformed code is unresolved, not out of domain | `src/s2/` | [EQ §2.3](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#23-s2-concept-presence-identifier-syntax-and-membership) · `s2.test.ts` |
| **S3** Admissibility | Apply the authored encounter, episode and `assertionKind` rules to each possible revision | Possibility → `Admissible`, `Inadmissible` or unresolved, with each rule's outcome | A record from another encounter `DoesNotMatch`, so it is inadmissible, not a negative. A record with no encounter is `Unresolved{Missing}` | `src/s3/` | [EQ §2.4–§2.7](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#24-s3-the-encounter-rule-on-its-own) · `s3-*.test.ts` |
| **S4** Selection | Choose the usable revision per key | S1–S3 per key → `Selected`, `Unresolved`, `Inadmissible`, `OutOfDomain`, `Retracted` or `NoRecord` | Unresolved history whose alternatives are all inadmissible stays `Unresolved` (EA-126, EA-127) | `src/s4/`, `src/bound.ts` | [EQ §2.8](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#28-s4-selection) · `s4-*.test.ts` |
| **S5** Criteria and classification | Evaluate `establishes` and `refutes` per record, classify it, and list a key's possible classes | Selected possibility → criterion values, then class `Supporting`, `Refuting`, `NonInformative` or `Unclassified` | A record that satisfies neither criterion is `NonInformative`. An absent field is Unknown, not False | `src/s5/` | [EQ §3.5–§3.7](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#35-s5-per-record-criterion-evaluation-one-possibility) · `s5-*.test.ts` |
| **S6** Evidence resolution | Coverage gaps and their relevance; the base result; materiality of unresolved records; cause union and attribution; the final `Evidence<Boolean>` | S4/S5 results + snapshot → `Evidence<Boolean>` with an S6 trace | A relevant uncovered source gives `InsufficientEvidence`. Affirmed and Denied together give `Conflicting`, never "latest wins" | `src/s6/` | [EQ §4.1–§4.2, §5.1](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#4-one-strict-demonstration-policy-explicit-assertion-v0) · `s6-*.test.ts` |
| **S7** Decision | Project the query's evidence to a Decision | `Evidence<Boolean>` → True / False / Unknown(causes) | `Unresolved` becomes `Unknown` with the same causes and candidates. No default value is introduced | `src/s7/` | [EQ §5.2](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md#52-projection-to-decision-s7) · `s7-decision.test.ts` |

**One record through the pipeline.** This uses scenario `try/scenarios/established.pplcase` (the input of fixture EA-001). The S1–S5 values were observed with the stage entry points `experimentalSelectForQuery` and `experimentalClassifyRecord`; the runner prints only the final result and the S6 summary for a complete query.

| Stage | `s1/r1@1`: Affirmed, ClinicianDocumented, episode E1, encounter N1, code `item-x` |
|---|---|
| S1 | One revision, no amendment or retraction → current revision `s1/r1@1` |
| S2 | `demo-cs#item-x` is in `demo-vs/item-x@1` → `InDomain` |
| S3 | episode `Matches` (E1 = E1), encounter `Matches` (N1 = N1), assertionKind `Matches` → `Admissible` |
| S4 | → `Selected` |
| S5 | establishes `True`, refutes `False` → `Supporting` |
| S6 | Coverage `Complete` for `s1` and `s2`, no relevant gap → `Known(true, [s1/r1@1])` |
| S7 and program | `p.demo` True → `f.demo = all(True, True)` = **True**, supported by `s1/r1@1` |

