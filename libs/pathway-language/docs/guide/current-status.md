## Current status

As of the M3 documentation baseline (2026-12-14, base `6d46757`):

- **Implemented experimentally:**
  - the first compiler subset, with preview compilation of authoring holes;
  - the S1–S7 evidence pipeline for the one strict demonstration policy `explicit-assertion-v0`;
  - program execution and preview from raw records, with one or more EvidenceQueries;
  - query-level Need identity, plus single-query Need existence and deferral;
  - a provider-assessment harness: response validation, conversion of an accepted answer to an evidence record, an immutable next snapshot, and reevaluation;
  - one fixed **Education** Recommendation with a disposition reducer, in normal and preview execution.
- **Implemented experimentally (R8a merged; R8b in review):** episode-only admissibility ([R7](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R7.md)) in the compiler, S3, Need identity and Need (R8a), and through the provider-assessment loop (R8b): an episode-only request records its encounter of origin, is answerable only in that encounter context (D-R7-5(a)), and the saved answer counts at later encounters of the episode when the reader's contract admits it. D-R7-1..4 remain provisional.
- **Not implemented:**
  - the Need lifecycle and obligations;
  - program-level Need materiality;
  - acquisition and conflict resolution;
  - Recommendation-level Needs;
  - temporal rules or recency;
  - clinical overrides;
  - authentication and persistence;
  - clinical review or finalization;
  - any production integration.
- **Human review:** the C3 human usability session is prepared but **awaiting a human participant**. No human feedback has been recorded.

The [capability matrix](capability-matrix.md#capability-matrix) is the single detailed status table.

