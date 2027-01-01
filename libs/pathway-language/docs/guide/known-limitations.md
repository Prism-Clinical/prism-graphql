## Known limitations

These are the current limits of the experimental subset. Part 2's [Limitations](limitations.md#limitations) section gives stage-level detail.

- **Policy:** one evidence policy (`explicit-assertion-v0`), one fictional record model (`demo-model/DemoAssessment@0.1`) and one correction-authority rule.
- **Language:** only the first compiler subset: `evidenceValue`, `all`, Predicates, Findings and one Education Recommendation kind. There is no `any` or `not` as an authored form, no Choice and no other action kinds.
- **Admissibility:** each rule recognizes exactly one authored shape. Episode-only admissibility is implemented (corrected under R-FIX-9; this sentence said it was not).
- **Terminology:** flat pinned value-set expansions only, with no terminology service.
- **No clock:** no temporal rules or recency.
- **Needs:** query-level identity, existence and deferral only, with no lifecycle, obligations, program-level materiality or acquisition.
- **S1 causes:** the EA-083/EA-092 asymmetry is retained, so no cause-driven acquisition or conflict resolution.
- **Provider harness:** unauthenticated, file-based, one request per trial state, with no refusal or unable-to-assess answer.
- **Clinical status:** no clinical adjudication, review or finalization, no production integration, and no human usability feedback yet.

