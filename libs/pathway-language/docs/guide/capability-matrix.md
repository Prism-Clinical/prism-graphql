## Capability matrix

This is the authoritative implementation-status table. **Implemented** means implemented and verified *within the experimental subset*, by the named code, tests and accepted reviews. It never means clinically approved or production-ready.

| Capability | Status | Evidence |
|---|---|---|
| Program compilation (first subset) | Implemented | `experimentalCompile`, `src/compile/`; `compile.test.ts`, `program-examples.test.ts`; [first-program contract](../../../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) I1 |
| Preview compilation | Implemented | `experimentalCompilePreview`; same tests; I1 |
| Authoring holes | Implemented for whole positions only | For example: a whole applicability expression, a whole criterion or query contract, a Finding attribute, a whole Recommendation component. A hole inside an expression is a compile error (I1; R1 §2) |
| Execution over supplied query results | Implemented | `experimentalExecuteWithSuppliedQueryResults` and the preview variant; `execute.test.ts`; I2 |
| Raw-record execution | Implemented | `experimentalExecuteFromRecords` (typed records; the raw function is internal since card P5.8); `raw-execution.test.ts`; I6 |
| Raw-record preview | Implemented | `experimentalExecutePreviewFromRecords` (typed records; the raw function is internal since card P5.8); `raw-preview*.test.ts`; I6 |
| Multiple EvidenceQueries | Implemented | `raw-multi-query*.test.ts`; PPL-07a–d, PPL-08a–c. Zero-query raw execution is rejected |
| Revision and retraction handling (S1) | Implemented, with a known limitation | One schematic authority rule; the EA-083/EA-092 fork-fallback asymmetry is accepted and retained |
| Evidence coverage and gaps (S6) | Implemented | `src/s6/gaps.ts`; `s6-gaps.test.ts`; EQ §4.1 |
| Same-encounter admissibility | Implemented (one rule shape) | `src/s3/encounter.ts`; `s3-encounter.test.ts`; EQ §2.4 |
| Same-episode admissibility | Implemented (one rule shape) | `src/s3/episode.ts`; `s3-episode.test.ts`; EQ §2.5 |
| `assertionKind` admissibility | Implemented (`in` over pinned kinds) | `src/s3/assertion-kind.ts`; EQ §2.6 |
| Episode-only admissibility | **R8a merged**: language, S3, identity and Need. **R8b in review**: origin capture, B4 steps 1/6/12/12a, B5–B7 and the runner ([R8b](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R8b.md); `assessment-origin.test.ts`) | `admissible.encounter: {"anyInEpisode": true}`; [R7](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R7.md) (D-R7-1..4 provisional); [R8a](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R8a.md); `episode-scope.test.ts`; fixtures EA-150..155b, EA-160 |
| Evidence-to-Decision projection (S7) | Implemented | `experimentalQueryDecision`; `s7-decision.test.ts` |
| Need identity (contract digest and Need key) | Implemented | `experimentalNeedIdentity`; `identity.test.ts`; [need-identity proposal](../../../../docs/superpowers/records/pathway-language/need-identity-proposal.md) §1–§4 |
| Query-level Needs (single-query existence and deferral) | Partially implemented | `experimentalQueryNeedFromRecords` (typed records; `queryNeed` is internal since card P5.8); `query-need.test.ts`. Gives none, evidence or deferred. No obligations |
| Need lifecycle, obligations, fulfillment, program-level materiality | Proposed; not implemented | I7 sub-slices in the first-program contract §8 |
| Provider assessment: response validation | Implemented (harness) | `experimentalValidateAssessmentResponse`; `assessment-validate.test.ts`; B4 |
| Provider assessment: evidence conversion | Implemented (harness) | `experimentalConvertAcceptedAssessment`; `assessment-record.test.ts`; B5 |
| Provider assessment: next snapshot | Implemented (harness) | `experimentalNextAssessmentInput`; `assessment-snapshot.test.ts`; B6 |
| Provider assessment: reevaluation | Implemented (harness) | `experimentalReevaluateAssessmentTransition`; `assessment-reevaluation.test.ts`; B7. Runner: B8 |
| Findings | Implemented | Status, label, heading, cites; program trace |
| Education Recommendations | Implemented (one fixed action kind) | `src/recommendation.ts`; `compile-recommendation.test.ts`, `recommendation-reducer.test.ts`, `recommendation-execution.test.ts`; R2–R4 |
| Recommendation preview | Implemented | `recommendation-preview.test.ts`; R5 |
| Recommendation-level Needs | Not supported | R1 §3: the contract adds no Needs |
| Acquisition and conflict resolution | Not supported | Blocked on cause completeness (EA-083/EA-092) |
| Temporal rules and recency | Not supported | No clock and no recency rule in this subset |
| Clinical overrides or precedence | Not supported | No authority or precedence policy beyond S1's correction rule |
| Authentication and persistence | Not supported | The harness uses an unauthenticated actor file and plain JSON files |
| Production service integration | Not supported | No consumer outside this package ([M1](../../../../docs/superpowers/records/pathway-language/merge-readiness/artifacts/M1.md)) |
| Clinical review and approval | Not supported | `finalization: "NotSupported"`. No clinical question in the GERD or UTI material has been adjudicated |
| Human usability validation | Prepared; awaiting a human participant | [C3](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C3.md) is `awaiting-human-review` |
| Textual syntax, visual editor, serialized IR | Not supported | JSON source only. No stable IR, manifest, signing or persistence |

