## Documentation map

**Authoritative for current implemented behavior:** this guide, especially the [capability matrix](capability-matrix.md#capability-matrix), and the code and tests it cites. Contract documents keep their own statuses: they say what is *specified*, and this page says what is *implemented*.

| Need | Document | Status |
|---|---|---|
| Architecture decision | [PPL RFC](../../../../docs/superpowers/specs/2026-09-28-pathway-language-rfc.md) | Accepted architecture (not clinical approval) |
| Language semantics (Decision, Evidence, causes, dispositions) | [Stage A specification](../../../../docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md) | Draft implementation specification |
| Evidence pipeline S1–S7 | [Evidence-query-to-predicate contract](../../../../docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md) | Proposed. Its sections are implemented experimentally as listed above |
| Compiler subset, execution increments I1–I7 | [First-program implementation contract](../../../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) | Proposed; P1–P8 approved for the subset |
| Need identity | [Need identity proposal](../../../../docs/superpowers/records/pathway-language/need-identity-proposal.md) | §1–§4 implemented experimentally |
| Provider assessment and Recommendation contracts | [provider-assessment-loop](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/README.md): [TRACKER](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/TRACKER.md); B1, B2a, B2b, R1, R7 artifacts | Accepted slice records (see the tracker) |
| Conformance fixtures | [explicit-assertion-v0](../../../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md), [CANONICALIZATION.md](../../../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/CANONICALIZATION.md) | The original JSON, kept as history. The tests run from typed data: [src/__tests__/conformance](../../src/__tests__/conformance/README.md) |
| Executable programs and examples | [programs/](../../../../docs/superpowers/records/pathway-language/programs/README.md) (PPL-01…PPL-08c), [try/](../../try/README.md), [GERD trial](../../try/gerd/README.md), [assessment loop](../../try/assess/README.md) | Proposed source syntax; checked by tests and `check.py` |
| Trials with predictions and results | provider-assessment-loop C1, C2 and R6 artifacts | Historical execution evidence |
| Clinical source material | [corpus/](../../../../docs/superpowers/records/pathway-language/corpus/README.md) | Pinned source documents, not approved rules. Merge authorization is open (D-M1-1) |
| Delivery planning | Level 1–3 slice specs in `docs/superpowers/specs/`, provider-assessment-loop SPEC | Proposed plans. Not implementation status |
| History | [Direction record](../../../../docs/superpowers/records/pathway-language/2026-09-28-direction.md), independent reviews under each work pack's `reviews/` | Historical; not specifications |
| Merge readiness of PR #64 | [merge-readiness/](../../../../docs/superpowers/records/pathway-language/merge-readiness/README.md), [reviewer guide](../../../../docs/superpowers/records/pathway-language/merge-readiness/artifacts/M3/reviewer-guide.md) | M1–M5 slice records |

