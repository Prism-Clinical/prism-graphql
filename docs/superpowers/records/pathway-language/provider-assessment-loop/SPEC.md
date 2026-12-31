# Provider-assessment loop: acceptance-driven next steps

**Status:** Proposed delivery specification for review, not accepted new language semantics. The owner requested this decomposition and prompts; that request is not clinical adjudication or acceptance of unspecified contracts. **Date:** 2026-12-02. **Baseline inspected:** `6950cfa` on `docs/pathway-language-direction`.

## 1. Problem and milestone

Given a supplied care-plan rule that needs a provider assessment, an initial evidence snapshot and a recorded provider response, produce a new explainable evaluation using the authored rule. Do this for two care-plan examples through the **same mechanism**, without diagnosis-specific engine logic.

The milestone is: **two different care-plan examples express an assessment request, accept an appropriately bound response as evidence, and reevaluate predictably with traceable before/after results.** A valid response may leave a Finding unresolved. This is an experimental, nonclinical language acceptance milestone, not a production acquisition loop.

## 2. Authority and current position

Read these existing documents before proposing a new contract:

- [Architecture RFC](../../../specs/2026-09-28-pathway-language-rfc.md).
- [Stage A specification](../../../specs/2026-09-30-pathway-language-stage-a-spec.md), especially §§4, 7, 9.1 (distinct input actions), 11–12, §14 rows B-04/B-15/B-26/B-28, and §15.1 (C-01).
- [Level 3 delivery stories](../../../specs/archive/2026-10-01-pathway-language-level-3-story-spec.md), F04/F05 and their acceptance gates.
- [First-program contract and I7](../first-program-implementation-contract.md).
- [Evidence-query contract](../evidence-query-to-predicate-contract.md).
- [Need identity decisions](../need-identity-proposal.md).
- [Corpus manifest](../corpus/manifest.json) and the [Stage A §14 capability-to-scenario matrix](../../../specs/2026-09-30-pathway-language-stage-a-spec.md#14-capability-to-scenario-matrix).
- [GERD trial](../../../../../libs/pathway-language/try/gerd/README.md).
- [Package implementation and APIs](../../../../../libs/pathway-language/README.md).

The implementation already supports experimental compilation, evidence evaluation, normal/preview program execution, Need identity, explicitly requested single-query Need existence/deferral, and a file-based runner. The GERD trial preserves clinical holes and uses a distinct synthetic companion. Its regression suite is useful, but does not validate the clinical interpretation or a provider-input loop.

I6 is complete as an experimental increment. I7 remains incomplete. This plan contributes bounded evidence to I7 and F04/F05; it does not close those stories or remove their wider gates. In particular, a file-based next-input operation is not F05.2.a's persisted session/concurrency workflow, and one explicitly requested assessment does not implement F04 program-wide materiality or deduplication.

If a newer branch contradicts this inventory, A0 records the discrepancy. Existing accepted contracts govern implementation. Proposed changes to them require a decision record; do not resolve conflicts by silently following whichever document is newest.

## 3. Stable scope and explicit unknowns

### Accepted direction for this workstream

- Use supplied care plans to drive reusable expressiveness; do not require autonomous inference of every clinical assessment.
- A provider may supply an explicitly requested assessment. That is evidence, not a command to change a Finding or rewrite a rule.
- Distinguish missing patient evidence from unfinished authored meaning. A provider answer cannot fill a source-language hole automatically.
- Use GERD plus a second source-backed example selected in A1. Preserve unreviewed clinical interpretation and source provenance.
- Begin with one explicitly selected query/assessment, outside program-level selection of material Needs.
- Keep engine conformance, language acceptance and clinical validation separate.
- No blanket provider precedence, last-writer-wins rule, implicit coverage completion or automatic correction.
- Keep S1 EA-083/EA-092 limitations visible. Do not use incomplete causes for acquisition or conflict-resolution decisions.

The clinical GERD preview has `H-EVIDENCE` and `H-SCOPE`; it cannot generate an executable query Need. A1 must identify a separate executable companion or labelled provisional program for each example, or explicitly select preview-only behavior. Preview-only evidence does not satisfy the executable-loop milestone. The clinical source program remains unchanged.

Current-engine probes reported in [the plan review](reviews/PLAN.md) show that Affirmed and Denied records with no new-snapshot coverage both remain Unknown(InsufficientEvidence); a response source absent from the authored query is ignored and can leave Unknown(Missing). A0 reproduces these baseline facts. A2 must make definitive after-results conditional on A3 decisions about coverage and response source. No answer alone manufactures coverage.

### Decisions still to specify

Authored assessment representation; answer states; request/response binding; trust inputs; evidence representation; response idempotency; next-input identity and coverage handling; stale request/contract behavior. Existing decisions must be reused where they answer these questions. A3/B1/B2 record remaining proposals for owner acceptance, not implementation-by-assumption.

No unspecified decision is approval. Clinical questions only gate work dependent on that clinical meaning. A nonclinical mechanism can proceed with explicit synthetic assumptions, but must not be described as a clinically validated pathway.

### Out of scope

Full care plans, diagnosis-specific classifiers, NLP extraction, production UI, Epic integration, new ingestion infrastructure, production authentication, persistence/concurrency, dispatch/retries, generic temporal reasoning, all Needs lifecycle transitions, automated conflict resolution, and clinical deployment. Do not promise arbitrary care-plan support.

## 4. Slice decomposition and dependencies

Each linked prompt specifies Given → produce, work, acceptance and stop boundaries. [TRACKER.md](TRACKER.md) is the sole operational status list. A0–C4 IDs are local workstream IDs, not replacement story numbers.

| Slice | Concrete result | Dependency |
|---|---|---|
| [A0](prompts/A0.md) | Existing requirement/API/test inventory, known limits and retained gates | None |
| [A1](prompts/A1.md) | Two pinned source-backed assessment examples | A0 |
| [A2](prompts/A2.md) | Initial/response/result stories with expectation provenance | A1 |
| [A3](prompts/A3.md) | Numbered acceptance cases and unresolved decision register | A2 |
| [A4](prompts/A4.md) | Gap-to-slice/story mapping and conditional implementation plan | A3 |
| [B1](prompts/B1.md) | Authored assessment boundary for both examples | A4 |
| [B2a](prompts/B2a.md) | Response binding, trust and validation contract | B1 |
| [B2b](prompts/B2b.md) | Evidence mapping, immutable update, replay and coverage contract | B2a |
| [B3a](prompts/B3a.md) | Compiler support, **only if required** | B2b |
| [B3b](prompts/B3b.md) | Evaluator support, **only if required** | B3a accepted or reviewed skip |
| [B4](prompts/B4.md) | Pure response validator | B3b accepted or reviewed skip |
| [B5](prompts/B5.md) | Accepted response → deterministic evidence | B4 |
| [B6](prompts/B6.md) | Evidence → next immutable evaluation input | B5 |
| [B7](prompts/B7.md) | Existing evaluator runs before/after inputs | B6 |
| [B8](prompts/B8.md) | Minimal runnable file-based interaction | B7 |
| [C1](prompts/C1.md) | Both acceptance packets, exact coverage report | B8 |
| [C2](prompts/C2.md) | Predicted versus actual rule-change effects | C1 |
| [C3](prompts/C3.md) | Independent human usability observations | C2 |
| [C4](prompts/C4.md) | One evidence-backed next capability | C2; incorporate C3 when available |

The B1/B2b paper walkthrough is an independent engineering-review task, not an additional human gate. The reviewer records, for both examples, authored request → validated answer → evidence/source → new-snapshot coverage → expected result, including one rejection and one unresolved result, in `reviews/B2b.md`. B3a cannot start until that review is accepted and required owner semantic decisions are recorded. The reviewer cannot approve new semantics. C3 remains the separate human usability gate. Feedback or decisions not yet received stay pending. A reviewer can confirm existing engineering contracts without requiring redundant owner approval.

The initial sequence is intentionally serial to minimize changing assumptions. Later independent work may be identified in A4, but this document does not launch agents or permit simultaneous edits to the same tracker. If a slice reveals two independent outcomes, propose a bounded split with preserved requirement coverage rather than absorbing adjacent work.

## 5. Acceptance portfolio requirements

A3 assigns stable `PA-001` etc. IDs and records for each:

- source example and passage, input snapshot/request/response;
- exact acceptance or rejection and resulting evidence/Finding or deferred behavior;
- basis: source-explicit, named clinical adjudication, accepted engineering contract, or provisional assumption;
- owning slice, implementation/test reference and verification status;
- known limitations and deferred destination.

Required families: affirmative, explicit negative, unanswered, malformed, wrong subject/scope, wrong assessment/contract, unauthorized actor, exact replay, changed-payload replay, stale request, unresolved bindings, existing conflicting evidence. Refusal is an explicit workflow event under Stage A §7, never a malformed response, False or Missing. Refusal and unable-to-assess event handling are deferred to F05.2.b for this workstream; inability to assess must not be conflated with refusal. Do not submit these events as Boolean answers. Register wrong-type and expired responses, unchanged-reevaluation Need identity, unavailability/exhaustion and review invalidation from C-01; classify each as exercised or explicitly deferred. Expired-response validation is unsupported without an explicit clock contract. Authorized provider precedence (B-15) remains deferred to the §4.4 selection-contract work; retaining conflict here does not fulfill B-15. Distinguish accepted response from resolved query and from persisted Need satisfaction.

Coverage is an independent evidence requirement. A provider assertion does not prove completeness of all retrieved sources. Every definitive expected result must name the coverage assumptions supporting it. A3 must register owner decisions for (1) a trusted synthetic adapter attesting the new snapshot, supported response-source-scoped coverage, or accepting Unknown; and (2) an explicitly authored response source or justified reuse of an existing source. Source-scoped coverage must still meet every coverage requirement of the query. These are alternatives to assess, not approved policies. Old snapshot attestations must not be silently rewritten to match a new snapshot.

Expected outputs precede implementation. An engine-produced result is not an independent oracle. Fixture reuse is allowed with a cited basis, and comparison against an existing stage is a parity check, not independent clinical validation.

## 6. Boundary ownership

| Boundary | Owns | Must not do |
|---|---|---|
| Authored program/compiler | Assessment meaning, answer type, evidence/authority requirements, executable dependencies | Hide logic in prose or callbacks |
| Controlled nonclinical harness | Explicit assessment selection, synthetic trusted actor context, recorded inputs | Claim real authentication or production authorization |
| Pure response validator | Contract/request/subject/scope/type/authority checks over recorded inputs | Trust a self-declared provider role or edit evidence |
| Converter | Accepted answer → typed evidence with provenance | Set a Finding, silently infer clinical progression, or broaden coverage |
| Next-input operation | Preserve history, append evidence, enforce agreed replay behavior | Overwrite conflicting records or fabricate new attestation claims |
| Evaluator | Apply authored contracts to new input, return traceable results | Treat response acceptance as proof the result is known |
| Later orchestration | Dispatch, retries, persistence, actual actor authentication and workflow lifecycle | Relax the evidence contract silently |

B2 makes exact schemas and ownership enforcement concrete. Keep patient uncertainty, authoring incompleteness, valid-but-rejected responses, invalid API input and unexpected engine defects distinct.

## 7. Testing and review policy

For specification slices, verify source citations, cross-references, schema examples and requirement accounting. Do not run runtime suites solely for Markdown changes.

For implementation slices, reproduce one meaningful failure or show the formerly unsupported behavior; use independently specified expected values. Add focused tests for the changed boundary and run package tests/typecheck/build plus affected fixture/program/document checks. Use a small fault check where it probes the claimed guarantee. Avoid implementation-mirroring tests and unrelated test expansion.

Each executor delivers `artifacts/<ID>.md`. Each independent reviewer records `reviews/<ID>.md` against the exact reviewed commit. Review the smallest diff plus its contracts and consumers; report concrete counterexamples, not hypothetical feature requests. A clean review does not guarantee absence of defects.

Review priorities: semantic contradiction and identity/evidence mismatch first; authority/scope/replay correctness next; trace fidelity and coverage claims next; wording last. Fixes remain in the same slice unless they change the accepted contract, in which case they return to an explicit decision gate.

## 8. Completion and next priority

The loop is ready for an experimental language trial when both examples have the specified before/after behavior, negative cases reject correctly, conflicts remain explicit, replay adds no duplicate effect, and controlled edits produce no unexplained changes in the acceptance packet.

Human review is complete only after real observations are recorded. Clinical validation is complete only through its separate named adjudication process; this workstream does not confer it. C4 chooses the next capability from observed gaps, rather than automatically resuming all deferred infrastructure tasks.

## 9. Parallel development amendment — 2026-12-09

The owner authorized starting the source-grounded recommendation workstream while C3 is pending. C4 now depends on accepted C2 and available corpus/implementation evidence, not completion of C3. Missing human observations must be reported as missing; they are not a waiver or acceptance of C3. Later C3 findings are triaged into a bounded repair or planning change and may block work whose assumptions they invalidate.

C4 may recommend and decompose the next capability. Independent review of C4 and explicit acceptance of any new semantics still precede dependent implementation. C3 remains awaiting-human-review. This amendment changes sequencing only, not clinical approval, language semantics or broader milestone status.
