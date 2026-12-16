# Evidence-query-to-predicate contract (draft)

**Status:** Proposed design draft. **Not** accepted, not finalized syntax, not a schema and not implemented. It contains no clinical content: the record type, enum values, codes, sources and permission below are fictional and illustrate language behavior only. They do not map to dysphagia, progression, urgency or any other clinical definition.

**Implementation note (2026-12-14, M3; descriptive only, no semantic change).** The words "not implemented" above were written before implementation began. S1–S7 as specified here are now implemented experimentally in `libs/pathway-language`; see the [capability matrix](../../../../libs/pathway-language/README.md#capability-matrix) there. This contract's status remains Proposed.

**Date:** 2026-10-03. **Revised:** 2026-10-03, nine times, 2026-10-04, once, 2026-10-05, three times, 2026-10-09, three times, 2026-10-28, three times, and 2026-10-29, eight times, 2026-10-31, once, and 2026-11-02, eight times, and 2026-11-03, once, and 2026-11-05, once, and 2026-11-06, once, and 2026-11-09, once, and 2026-11-11, twice, and 2026-11-13, once, after review. The third revision fixed three things:

- revision-chain boundaries: source-scoped identity, same-source corrections and one fully specified schematic authority rule;
- deterministic outcomes for malformed history;
- a coverage-combination rule over a declared finite source set, with a minimal fixture format and canonical ordering.

The fourth revision made three changes:

- Proven cross-boundary corrections and retractions are now rejected without changing their target. This keeps gap irrelevance consistent with S1.
- Payload identity for duplicate detection is defined.
- An unsupported justification about coverage attestations is removed.

The forty-third revision records the second I7 sub-slice, single-query Need existence and deferral (first-program contract section 8, *Single-query existence and deferral*, 2026-11-13), implemented experimentally. It adds case 149: both key bindings unknown, with no evidence Need and both bindings deferred. The fixture format gains `deferred: {"bindings": [...]}` for more than one unresolved binding; `{"binding": …}` keeps its meaning for one. 6.2 gets a status pointer. No evidence-query semantics change: case 149 applies the existing context-cause rules (cases 12, 102) to both bindings at once.

The forty-second revision records the first-program milestone split (first-program contract section 8, “I6 split” and “Needs generation (I7)”, 2026-11-11). Program execution and preview from raw records (I6) are closed as an experimental increment. Needs generation is planned as I7 from 6.1–6.3 and the acceptance cases, unimplemented, with its open parts and its dependency on the EA-083/EA-092 S1 question listed there. A pointer is added to 6.2; no evidence-query semantics change.

The forty-first revision records multi-query raw-input preview (first-program contract section 8, “Raw-input preview boundary”): a `PreviewPackage` with several EvidenceQueries reads one captured runtime input, and each query is evaluated under its own authoring state, a holed query through the 3.5 preview entry point, a complete one through the bound pipeline. A bullet is added to 3.5 “Preview evaluation”; no evidence-query semantics change.

The fortieth revision records multi-query normal execution from raw records (first-program contract section 8, “Raw-input execution boundary”): a compiled program with several complete queries reads one shared runtime input, and each query runs its own query-bound selection and query evidence under its own contract. A bullet is added to 5.1 “Query evidence boundary”; no evidence-query semantics change.

The thirty-ninth revision records the complete-query branch of raw-input preview (first-program contract section 8): a complete query inside a `PreviewPackage` runs S1–S6 unchanged through a private selection bound to that exact package and query, while every public entry point keeps rejecting preview packages. The preview entry point of 3.5 is unchanged, its scope restriction included. A bullet is added to 3.5 “Preview evaluation”; no evidence-query semantics change.

The thirty-eighth revision records a second bounded I6 slice (first-program contract section 8, “Raw-input preview boundary”): preview evaluation (3.5) runs unchanged for a program's only, holed query, and only its marker reaches the program evaluator. A bullet is added to 3.5 “Preview evaluation”; no evidence-query semantics change.

The thirty-seventh revision records a bounded I6 slice (first-program contract section 8, “Raw-input execution boundary”): the final evidence of a one-query program's query is now passed, with its structured references, to the isolated executor's evaluator. The 5.1 “Executor input” and 5.2 “Not here” notes are updated; no evidence-query semantics change.

The thirty-sixth revision specifies the query decision boundary (5.2 "Query decision boundary", decision 31):

- One query's `Decision` is projected from its final `Evidence<Boolean>`, computed from the same query-bound evaluation; nothing is accepted from the caller.
- The projection is the isolated executor's own (`evidenceValue`): `Known(true)` → `True`, `Known(false)` → `False`, `Unresolved(causes)` → `Unknown(causes)`, causes unchanged and in order. It reads nothing else.
- Every evaluation fixture's `decision` is reproduced exactly (123). No expected decision was changed.
- Needs, program execution, preview evidence and end-to-end integration (I6) are still not implemented.

The thirty-fifth revision records the review of the thirty-fourth (2026-11-02). The proposed shape of `Known` `provenance` is confirmed: each supporting reference carries the distinct acquisition provenance values S1 retained, in deterministic order. Missing provenance is kept explicitly, never manufactured. Provenance says where supporting evidence came from; the evaluation reasoning stays in the trace. Candidate membership is confirmed against 5.1. I5 is complete as an experimental increment, with the S1 fork-fallback limitation (EA-083/EA-092) retained.

The thirty-fourth revision specifies the query evidence boundary (5.1 "Query evidence boundary", cases 145–148, decision 30):

- The final `Evidence<Boolean>` reads one query-bound evaluation: step C's status and causes, step A's *S* or *R*, and candidate membership over the same S4 keys; nothing is accepted from the caller.
- References are structured revision or variant identities. The fixture notation `source/localId@revision[#digest]` is a display projection, not an identity: S1 accepts components that contain `/`, `@` or `#`, or are empty.
- `provenance` on `Known` is not given a shape by Stage A or this contract. The smallest clarification is proposed: per supporting reference, the distinct acquisition provenance values S1 retained for its occurrences (1.2), in 5.3 order. It is outside the fixture format.
- Every evaluation fixture's `evidence` is reproduced exactly (123). Group S adds four partial-stage fixtures for candidate membership, and the `stage-v1` S1–S6 vocabulary may now state `evidence`, never a decision, attribution or Needs.
- Needs, predicate projection and program execution are still not implemented.

The thirty-third revision records the review of the thirty-second (2026-11-02). Its two readings are confirmed: S3 findings retained beside a definite mismatch are attributed when the key is material (they explain that key's uncertainty; an attributed problem does not by itself need correction), and context findings are combined by binding, cause and reason with sorted, deduplicated `refs` from material keys only. The fixture coverage is restated precisely: the 91 comparisons cover the fixture-format projection, not every structured field. The EA-083/EA-092 limitation stays open; reproducing those fixtures does not show that S1 captures every underlying conflict.

The thirty-second revision specifies the step C boundary of S6 (4.2 "Step C boundary", decision 29):

- The cause union reads one query-bound evaluation: steps A and B, the relevant gaps and every material record's origin causes are derived from the same S4 result; nothing is accepted from the caller.
- Each cause keeps its own origin, stage, reason and references; distinct origins of the same cause stay distinct. Attribution identity and order are stated exactly.
- A material record contributes the causes of **all** its possible current revisions or variants, including S3 findings retained beside a definite mismatch (2.7), not only the possibility that made it material.
- For every `Unresolved` evaluation fixture (91), the fixture-format projection of each entry (cause, origin label, stage, reason and `refs` as labels) equals its `causeAttribution` as a set, and the cause set equals `evidence.causes`; every `Known` one reports no aggregation (32). The richer structured fields (origin identities, `keys`, entry `id`) are not in the fixture format and are covered by unit tests only. No fixture is changed or added. The final `Evidence<Boolean>`, `candidateEvidenceIds` and Needs remain unimplemented.
- The S1 fork-fallback asymmetry (EA-083 versus EA-092) is reproduced as S1 decides it, and stays an open S1 question.

The thirty-first revision specifies the step B boundary of S6 (4.2 "Step B boundary", cases 142–144, decision 28):

- Materiality reads one query-bound evaluation: step A and the possible classes of its unresolved records are derived from the same S4 result; nothing is accepted from the caller.
- Every unresolved record is assessed against the **original** step A base. The comparison row is fixed once from that base, so a record that demotes `Known` does not change how any other record is judged.
- A material record can only demote a `Known` base to `Unresolved`; nothing promotes, flips or resolves a conflict. Step C, the final evidence result and Needs remain unimplemented.
- Group R adds three partial-stage fixtures. The `stage-v1` S1–S6 vocabulary gains `material`, which needs the step A `rule` it is relative to.

The thirtieth revision records the review of the twenty-ninth (2026-11-02). Unresolved candidacy beside inadmissibility (2.8) is decided as an **unresolved candidate**: potentially in domain (no `Missing`), not a confirmed in-domain inadmissible candidate (no base `Inadmissible`), and, with possible classes {`excluded`}, `InsufficientEvidence`. Its candidacy uncertainty and mismatch stay in the trace. Nothing in step A is undecided any more. The `unknown`-marker reading (potentially in domain, so no base `Missing`) is confirmed. Case 141 is added.

The twenty-ninth revision specifies the step A boundary of S6 (4.2 "Step A boundary", cases 137–140, decision 27):

- The base result reads one query-bound evaluation: classifications, possible classes and gap relevance are derived from the same S4 result; nothing is accepted from the caller.
- A rule 5 decision table states, per S4 key, whether it is an in-domain record seen, an inadmissible candidate seen or a non-informative record seen, from 2.3, 2.8, 3.7, 7.5 and cases 4, 6, 9, 13, 24, 25, 27, 28, 32, 33, 104 and 127.
- Unresolved candidacy beside inadmissibility (2.8) stays open: its rule 5 contribution is reported as undecided, never chosen (decided in the thirtieth revision).
- Rule 4 has no base cause; its causes come only from step C. The base result is intermediate: no materiality, final cause set, attribution, `Evidence<Boolean>` or Need.
- Group Q adds four partial-stage fixtures. The `stage-v1` S1–S6 vocabulary gains the step A facts `rule` and `baseCauses`.

The twenty-eighth revision fixes two defects found on review of the twenty-seventh and records the review of its clarifications (4.1 "Gap relevance boundary"):

- **Input validity.** Snapshot statements must be plain JSON values, checked before canonicalization and deduplication: a sparse array slot, an extra array member, an accessor, a symbol key, `undefined`, a non-finite number, a lone surrogate, a non-plain object, a cycle (detected on the current ancestor chain, reported with its path; added on a further review, 2026-10-31) or nesting deeper than 32 levels is a configuration error. Depth is counted below each snapshot list: the statement is level 1 and each nested array or object adds one, so level 32 is accepted and level 33 is rejected with the path of the first container past the limit, before anything deeper is visited (added on review of f8801bf, 2026-10-31; before, very deep acyclic input could overflow the stack). Before, a sparse `sources` array passed as valid disjoint sources and could make a failure irrelevant, and it canonicalized like `[]`, so input order chose between two decisions.
- **S1 occurrence nesting** (review of 055552f, 2026-10-31). A cyclic occurrence, or one nested more than 32 levels deep (the occurrence is level 1, and each nested array or object adds one), is handled the same way. The check covers the whole occurrence: identity, payload, provenance and undeclared fields, everything S1 canonicalizes or retains. It runs before any of it is read, so nothing past the limit is visited. The occurrence is an unidentified rejected item whose reason names the path (for a cycle, both ends), never a configuration error and never silently dropped. With no identity, it is not attached to its key: S1 resolves that key from its other occurrences, so a rejected correction or retraction does not apply. Its effect on completeness is carried by S6, where it is a relevant `Invalid` gap with no stated dimension. Objects shared by separate branches or occurrences, forming no cycle, are accepted. Before, such an occurrence overflowed the stack in standalone S1 and in query-bound selection. See CANONICALIZATION.md §7.
- **S1 representability across the whole occurrence** (review of c75b2e9, 2026-10-31). The lone-surrogate and non-finite-number checks now cover the whole occurrence, member names included, before anything is retained or canonicalized. The rejected-item behaviour is unchanged. Before, such values in provenance or undeclared fields were retained with no rejected item, contrary to CANONICALIZATION.md §7.
- **Identity.** Gaps and statements have structured identities (kind, origin, original ID, payload digest) with a collision-safe key; display labels are separate. Before, a failure named `cell:s1` and the coverage cell for s1 shared one reference.
- **Clarifications.** 1–3 and 6–8 accepted for this experimental contract; 4 accepted with unambiguous identities; 5 reversed: unrecognized members make a statement malformed.

The twenty-seventh revision specifies the gap-relevance boundary of S6, the first I5 slice (4.1 "Gap relevance boundary", cases 135–136, decision 26):

- Gap relevance reads one query-bound evaluation: the query scope and correction rule from the compiled query; the subject, the current snapshot's coverage, failure and rejected-item statements, and S1's own rejected items from the selection that produced the S4 result.
- Each gap is `Relevant` or `Irrelevant` with its dimension checks; nothing here computes a base result, materiality, final causes, an evidence result or a Need.
- Eight smaller points the contract left open are stated as proposed clarifications, not settled rules.
- Group P adds two partial-stage fixtures for rejected items, an unattributable retraction, a malformed coverage statement and simultaneous failures. The `stage-v1` vocabulary is extended to stages S1–S6 with S6 facts `cell`, `gap` and `notCurrent` only.

The twenty-sixth revision records the review of the twenty-fifth: rejecting a complete query in the preview entry point is a scope restriction (per-record preview would need no S6; only the final query result does), and `Evaluated` with two markers means the slots were processed, not that evidence established anything. I4 is confirmed complete as an experimental increment.

The twenty-fifth revision specifies query-bound preview evaluation for whole-criterion holes (3.5 Preview evaluation, cases 50 and 52; decision 25):

- A dedicated preview entry point runs S1–S4 from an incomplete query’s complete settings, evaluates the complete sibling criterion over eligible possibilities from each one’s own bound payload, and reports a `Marker` for each hole. A whole-contract hole runs no stage.
- The query stays incomplete: no classification, possible classes, evidence result, materiality or Need; publication stays blocked; disjointness stays `Pending`.
- EA-050’s whole-contract hole gains the required `explains`; its expected outcomes are unchanged.

The twenty-fourth revision corrects the case 52 fixtures (EA-052a, EA-052b) to the hole syntax of decision 24: their `establishes` hole loses its `over` member and gains the required `explains`. Expected outcomes are unchanged, and the fixtures now compile as written; no runner rewrites them.

The twenty-third revision lets preview compilation represent a whole-criterion hole (3.5 Preview, case 52); it changes compilation only:

- `establishes` or `refutes` (or both) may be a typed `Decision` hole replacing the whole criterion. A hole inside a criterion stays unsupported.
- The preview contract is a distinct incomplete kind that keeps the complete sibling criterion and marks its disjointness obligation `Pending`. Normal compilation and every S4–S5 entry point still reject it, and preview evaluation is not specified as implemented.

The twenty-second revision specifies key-level possible classes (3.7, case 134), step B of 4.2 as a per-possibility contribution table, and records the review confirmation of 3.6’s two decisions. Both new rules of 3.7 (`unknown` includes `excluded`; unresolved candidacy adds `excluded`) were then confirmed on review.

- An `Unclassified` record contributes every assertion class but **not** `excluded` (case 4); an `unknown` marker, a possible current with any content (2.1), contributes every class **including** `excluded`.
- Unresolved candidacy or admissibility adds `excluded` beside the record’s class; unresolved history adds nothing beyond the represented possibilities.
- Possible classes say what a key could contribute, never whether that matters (S6).

The twenty-first revision specifies per-record S5 classification (3.6, case 133): the 3.3 table applied to one evaluated possibility, through the same boundary as 3.5.

- `Unclassified` carries the causes of every `Unknown` criterion, in Stage A order; the findings and their attribution stay in the criterion results.
- `True`/`True` is an engine invariant violation, unreachable through compiled criteria.
- `NotEvaluated` possibilities get no class: an `excluded` marker is not `NonInformative`.

The twentieth revision closes the query-to-evidence gap left open by the nineteenth (3.5). A selection made under one query’s admissibility rules was accepted for another query with the same value-set pin: a `ClinicianDocumented` record selected where that kind is allowed gave `establishes = True` for a query that allows no kind.

- Query-bound selection derives every authored setting (record type, sources, authority rule, value-set expansion, admissibility rules) from one compiled query, and takes only runtime inputs. It constructs S1 itself, because an S1 result retains no envelope or authority provenance to verify.
- Its S4 result is privately bound to the exact package object and query ID. S5 evaluates only bound results for the identical package and query; anything else is a configuration error.

The nineteenth revision specifies per-record S5 criterion evaluation (3.5, cases 130–132): `establishes` and `refutes` over one possibility’s exact payload, with no classification.

- Selected possibilities and those blocked only by history, candidacy or admissibility uncertainty are evaluated; inadmissible, out-of-domain, `excluded` and `unknown` possibilities are `NotEvaluated`, which is not a criterion value.
- Criterion traces are defined per sub-expression.
- The association between an S4 result and the query whose criteria are evaluated was **not** verified, and a binding was proposed (3.5). The twentieth revision implements it.

The eighteenth revision follows review of the S4 implementation.

- S4’s output carries record references, not payloads. Two snapshots that differ only in `assertion` gave identical selections, with no way to read `c.assertion` for S5. An evidence handoff (2.8) now binds each checked revision’s or variant’s exact payload to the result of the evaluation that produced it.
- The rule for unresolved candidacy beside inadmissibility is confirmed (2.8): the key is unresolved by candidacy, and its mismatch prevents it from supplying `Supporting` or `Refuting` evidence.

The seventeenth revision specifies S4 selection (2.8, cases 125–129) as a decision table over the combined S3 result.

- Only a key whose single current revision is in domain and `Admissible` is selected. An admissible possibility never resolves uncertain history.
- A key with unresolved history stays unresolved even when every represented possibility is inadmissible or out of domain; S6 decides whether that uncertainty matters.
- A current, in-domain, `Inadmissible` revision is retained as inadmissible; its other rules’ unresolved findings stay attached and are not a separate blocker.
- A current revision with unresolved candidacy is unresolved even when it is also `Inadmissible`; the inadmissibility stays on the possibility (confirmed in the eighteenth revision).

The sixteenth revision settles how the three S3 rules combine for one possible revision (2.7, cases 119–124), replacing the deferral recorded in 2.4.

- All rules match: `Admissible`. Any rule definitely mismatches: `Inadmissible`, even if another rule is unresolved. Otherwise, with at least one rule unresolved: `UnresolvedAdmissibility`.
- Rules combine only within one revision or variant, never across possibilities.
- Every rule outcome, every mismatch reason and every unresolved finding with its origin is kept; an `Inadmissible` result does not erase or relabel unresolved findings.
- Materiality, selection and the evidence result are unchanged and stay with S4–S6.

The fifteenth revision specifies the S3 `assertionKind` rule on its own (2.6, cases 114–118).

- `assertionKind` is `Field<AssertionKind>`: absence is `Missing` (`FieldAbsent:assertionKind`), never a default kind.
- A present value that is not exactly one of the pinned `AssertionKind` codes is malformed, `Invalid` (`FieldMalformed:assertionKind`), and never a disallowed kind.
- A recognized kind outside the authored set is a mismatch, `AssertionKindNotAllowed`.
- The authored set is validated against the pinned enum; an invalid rule is a program error. Duplicates have no effect, and an explicitly authored empty set allows no kind.
- Combining several admissibility rules stays deferred.

The fourteenth revision specifies the S3 `episode` rule on its own (2.5, cases 108–113), closing the gap left when it was first implemented: the contract typed the field as `Field<EpisodeRef>` but did not define `EpisodeRef`.

- `EpisodeRef` syntax is defined, for episodes on their own: nonempty, not whitespace-only, never trimmed.
- An absent record episode is `Missing` (`FieldAbsent:episode`); a present malformed one is `Invalid` (`FieldMalformed:episode`).
- A malformed or blank `Known` evaluation episode is an invalid configuration.
- The reason labels `FieldAbsent:episode`, `FieldMalformed:episode`, `ContextUnknown:episode` and `OtherEpisode` are part of the contract.
- Obligations that depend on an evidence Need are not emitted while a key binding is unresolved; reevaluation after the binding is resolved emits them if still material (6.2).
- Combining several admissibility rules stays deferred.

The thirteenth revision follows review of the first encounter-check implementation. That implementation accepted S1 and S2 results from different snapshots and checked a superseded revision.

- All stages of one evaluation must read one snapshot (section 2).
- `EncounterRef` syntax is defined: nonempty, not whitespace-only, never trimmed (2.4, cases 105–107).
- Accumulating record and context findings within the rule is confirmed.
- Combining several admissibility rules is deferred to a separate slice.

The twelfth revision specifies the S3 `encounter` rule on its own (2.4, cases 101–104). This is so that one admissibility check can be implemented and tested in isolation.

- A malformed record encounter is `Invalid` (`FieldMalformed:encounter`).
- An unknown evaluation encounter keeps its own causes, even against a known record encounter.
- Out-of-domain possibilities are not evaluated.
- Two decisions stay open: encounter-identifier syntax beyond “a JSON string”, and how one rule’s mismatch combines with another rule’s unresolved outcome.

The eleventh revision settles S2’s input rules (2.3, cases 93–100). It came from review of the first S2 implementation, where an empty code was classified as established nonmembership.

- Absent concept information is `Missing`, with the field path as the reason.
- A present but malformed concept component is `Invalid`.
- Fictional identifiers must contain at least one non-whitespace character, and they are never trimmed.
- The same syntax binds the supplied expansion; a violation there is a configuration error, not patient evidence.

The tenth revision closes a gap in step 7. A step 5 fork can be suppressed by a defect that step 7 later makes historical, which left several heads with no cause. If several heads remain and no defect is current-affecting, step 7 now records a fork (cases 88–92).

The ninth revision corrects one condition from the eighth. An undeterminable correction stays active while its target remains a head, even after the correcting revision is retracted (cases 85–87).

The eighth revision resolves each S1 defect by its own condition against the final heads, rather than by whether any revision it involves survives. For example, a fork whose competing branch is validly retracted becomes historical (cases 81–84).

The seventh revision made three changes:

- History resolution is defined explicitly, with before/after and control fixtures (cases 76–80).
- Canonical bytes are verified with a maintained RFC 8785 implementation, and the Python helper is restricted to a documented subset.
- Pair comparison scopes are enforced by self-tests.

The sixth revision made three changes:

- S1 defects are scoped. A defect that no longer involves a possible current revision becomes a historical diagnostic, so a valid correction can resolve an earlier conflict.
- The canonicalizer conforms to RFC 8785, including numbers.
- Permutation pairs are validated on their whole expected output.

The fifth revision made five changes:

- Gap dimensions are now key-closed, so a gap proven irrelevant cannot affect the result at all.
- Conflicting payload variants under one `RevisionRef` remain conflicts and are never treated as boundary rejections.
- Payload equality is defined in [CANONICALIZATION.md](conformance/explicit-assertion-v0/CANONICALIZATION.md).
- `candidateEvidenceIds` and `CorrectRecord` emission are defined.
- Structured conformance fixtures are added under [conformance/explicit-assertion-v0/](conformance/explicit-assertion-v0/README.md).

**Authority:** [RFC](../../specs/2026-09-28-pathway-language-rfc.md) (accepted architecture) and [Stage A](../../specs/2026-09-30-pathway-language-stage-a-spec.md) §§2–7 (draft contracts). This document builds on the [minimal GERD language model](gerd-minimal-language-model.md), including its settled behavior for an established alarm with unknown applicability (its §6.1). Where this draft and Stage A disagree, Stage A governs until amended (section 8).

**Problem:** Given a finite frozen evidence snapshot, coverage information, an explicit evaluation context and a declared query contract, specify how PPL produces `Evidence<Boolean>` and how a Predicate consumes it as a `Decision`. Every step that affects the answer must be inspectable and deterministic enough that independent implementations derive the same expected result.

## 1. Evidence entering the boundary

The core receives frozen inputs only (RFC §3; Stage A §4.8, §11.2). Retrieval, pagination, retries and terminology lookups happen in adapters and the orchestrator before evaluation. This section states what the inputs must contain, not how adapters obtain them.

### 1.1 Identity

| Concept | Definition |
|---|---|
| `RecordKey` | `(source, localId)`. Local identifiers are scoped to their source, so `(s1, r30)` and `(s2, r30)` are **unrelated records** |
| `RevisionRef` | `(source, localId, revision)`. All three parts are required. Revision identifiers are opaque: they carry no ordering or recency meaning |
| Revision chain | All revisions and retractions carrying the same `RecordKey` |

**Chain boundary for this demonstration policy:**

- Record type, subject and source are immutable within a chain.
- Corrections and retractions are same-source only: a `supersedes` or retraction target must name the item’s own `RecordKey`.
- An authorized correction may change concept, assertion, episode and encounter.
- Cross-source correction and movement between subjects or record types are unsupported. When identity and the violation are both established, the violating item is rejected and kept as a diagnostic, and its target is unchanged (2.1). When identity or authority cannot be established, the record stays unresolved.

### 1.2 Per-record evidence

Records are instances of a record type declared in a pinned evidence-model library (here the fictional `demo-model@0.1`). A `DemoAssessment` revision has these fields:

| Field | Type | Notes |
|---|---|---|
| `key`, `revision` | `RecordKey`, revision ID | Together they form the `RevisionRef` |
| `recordType`, `subject` | type ID, `SubjectRef` | Required; immutable within a chain |
| `supersedes` | optional `RevisionRef` | A correction of the referenced revision |
| `episode`, `encounter` | `Field<EpisodeRef>`, `Field<EncounterRef>` | Absence is explicit, never defaulted |
| `concept` | `Code` (`system`, `code`) | Matched against a pinned value-set expansion (2.3) |
| `assertion` | `Field<AssertionValue>` | `Affirmed \| Denied \| Indeterminate` (fictional) |
| `assertionKind` | `Field<AssertionKind>` | Fictional: `ClinicianDocumented \| PatientReport`. Absence is explicit, never defaulted (2.6) |
| `author` | `{ actor, permissions: Field<Set<Permission>> }` | Permissions are read only for corrections and retractions (1.3) |
| `provenance` | acquisition ID, source record reference | Retained in every trace |

`Field<T> = Present(T) | Absent`. In the fixture notation (7.1), an omitted optional field is `Absent`. A present value of the wrong type, or an enum code outside the pinned enum, is **malformed**.

**Payload equality.** Each row received is an *occurrence*. Whether two occurrences with the same `RevisionRef` are one revision (identical duplicates) or contradictory data (distinct *variants*, `Conflicting`) is semantic. [CANONICALIZATION.md](conformance/explicit-assertion-v0/CANONICALIZATION.md) defines it normatively. In summary:

- **Payload:** every declared field except `key`, `revision` and `provenance`.
- **Not payload:** acquisition provenance is occurrence metadata. Undeclared fields are kept with a diagnostic but are not payload.
- **Set fields:** `author.permissions` is compared as a set. Every other array is ordered.
- **Absent, `null`, malformed:** `Absent` is distinct from `null`, and both are distinct from other malformed values.
- **Strings:** compared exactly.
- **Digest:** a SHA-256 over RFC 8785 canonical bytes. It *identifies* variants; equality is defined first, and the digest never selects a winner.

Retractions are separate items: `Retraction { id, key, target: RevisionRef, author, provenance }`.

### 1.3 Schematic authority rule `demo-policy/same-source-amend@1`

This is a nonclinical demonstration permission, not a production authorization design. A correction or retraction must first pass the structural checks in 2.1, including that its target names its own `RecordKey`. Its authority is then judged from `author.permissions`:

| `author.permissions` | Outcome |
|---|---|
| `Present(set)` containing `demo.permission.amend-record` | **Authorized** |
| `Present(set)` not containing it (including the empty set) | **Unauthorized** (proven) |
| `Absent` | **Authority missing**: undeterminable, cause `Missing` |
| Present but not a set of permission codes | **Authority malformed**: undeterminable, cause `Invalid` |

Unknown permission codes inside a well-formed set are ignored; they neither grant nor block. `demo.permission.amend-record` is declared in `demo-model@0.1` as a fictional, nonclinical permission.

### 1.4 Input envelope

The query contract declares a **finite source set**; the fixture uses `sources: ["s1", "s2"]`. This is a schematic test boundary, not a claim of complete clinical coverage.

The **input envelope** consists of the record type × the context subject × the declared sources, closed over keys. The snapshot must contain every revision and retraction of every `RecordKey` in a declared source that has at least one revision with this record type and subject. Revisions are not pre-filtered by concept, episode or encounter, because an authorized correction may change those. Revisions of an enveloped key that carry another subject or record type are included, so S1 can recognize and reject boundary violations.

Items from undeclared sources are outside the envelope and never enter evaluation.

### 1.5 Coverage, failures and snapshots

Every evaluation reads exactly one **current snapshot**. A snapshot may name the snapshot it replaces (`supersedesSnapshot`). That replacement is explicit and is the only form of supersession for coverage and failures: statements inside one snapshot never supersede one another, and input order never decides.

**Statement format** (all statements carry `appliesTo.snapshot`):

| Item | Fields | Dimension semantics |
|---|---|---|
| Coverage statement | `id`, `appliesTo.snapshot`, `recordType`, `subject`, `sources` (nonempty array), `status ∈ {Complete, Incomplete, Unknown}`, `attestedBy` | An omitted or `null` dimension is **unstated (unknown)** |
| Acquisition failure | `id`, `attempt`, `appliesTo.snapshot`, `outcome ∈ {Failed, TimedOut, Refused}`; optional `recordType`, `subject`, `sources`, `valueSet`, `episode`, `encounter` | Omitted means unknown |
| Rejected item | `id`, `appliesTo.snapshot`, `reason`; optional `recordType`, `subject`, `sources` | Omitted means unknown |

**What a dimension describes (key-closed).** Gap and coverage dimensions describe **envelope membership**, not an occurrence’s own fields. Every occurrence of a `RecordKey` that has at least one revision with record type *T* and subject *P* in a declared source counts as content of (*T*, *P*, that source), whatever its own `recordType` or `subject` field says. This covers revisions, payload variants, out-of-envelope revisions and retractions alike.

A failure or rejected item stated for another record type or subject therefore asserts that it contains **no** occurrence of a key in this query’s envelope. An adapter that cannot establish that must leave the dimension unstated, which makes the item relevant (4.1).

A statement whose `appliesTo.snapshot` is not the current snapshot is **not current**: it is traced and ignored. A coverage statement with an unrecognized `status`, or otherwise malformed, is **malformed**: it is treated as `Unknown` for every cell it might affect, and it adds `Invalid`.

**Combination per cell.** Each declared source *s* defines a cell *c* = (record type, context subject, *s*).

- A current statement **establishes** *c* if its status is `Complete` and all three dimensions are stated and match *c*.
- A current statement **affects** *c* if its status is `Incomplete` or `Unknown` (or it is malformed) and no stated dimension excludes *c*.

The cell status is the first rule that applies:

1. Any affecting `Incomplete`: **Incomplete**.
2. Otherwise, any affecting `Unknown` or malformed statement: **Unknown**.
3. Otherwise, any establishing statement: **Complete**.
4. Otherwise: **Absent**, treated exactly as `Unknown`.

A `Complete` statement therefore never overrides a contradiction or a known gap. When rules 1 or 2 apply while an establishing statement also exists, the trace records a **contradictory-attestation** diagnostic. A `Complete` statement with an unstated dimension establishes nothing and is traced as insufficiently scoped.

| Combination for one source | Cell status |
|---|---|
| `Complete` + `Incomplete` | Incomplete (contradiction traced) |
| `Complete` + `Unknown` | Unknown (contradiction traced) |
| Broad `Complete {s1, s2}` + narrower `Incomplete {s2}` | s1 Complete, s2 Incomplete |
| Narrower `Complete {s1}` + broad `Unknown {s1, s2}` | s1 Unknown, s2 Unknown |
| Declared source with no statement | Absent (= Unknown) |
| `Complete` + current failure for that source | Cell Complete, but the failure is its own gap (4.1) |

**Current gaps versus attempt history.** Only failures listed in the current snapshot are current gaps. A failure from an earlier snapshot is **attempt history**. It is retained in the earlier session revision and in the Need state (6.3) and is never deleted, but it is not a gap in a later snapshot that supersedes it. A failure stops representing a current gap only when a new snapshot replaces the one that listed it; a later `Complete` statement alone does not remove it.

**Acquisition completeness is not an explicit negative.** Cells being `Complete` with no supporting or refuting record means only that nothing relevant was recorded. Under this policy that yields `Unresolved{Missing}`, never `false` (4.2, rule 5).

### 1.6 Evaluation context

`subject`, `episode: Known(EpisodeRef) | Unknown(causes)`, `encounter: Known(EncounterRef) | Unknown(causes)`, the pinned evaluation clock and the execution mode (`clinical | preview | nonclinical`), supplied by the orchestrator and recorded in the session revision.

An `episode` may come from an evaluated declaration through an explicit, acyclic reference. In that case its `Unknown` causes, e.g. `Conflicting`, carry through unchanged. Pathway applicability *A* is a separate `Decision`. The query never reads *A* unless the author writes an explicit reference and *A* does not depend on the query.

### 1.7 Data problems versus program problems

| Problem | Example | Class | Cause |
|---|---|---|---|
| Field absent | `assertion` missing | Patient evidence | `Missing` (3.4) |
| Field malformed | `assertion = "Maybe"`; a syntactically invalid code, e.g. empty or whitespace-only (2.3) | Patient evidence | `Invalid` |
| Terminology information unavailable | A well-formed code from a system the pinned expansion does not cover | Patient evidence | `Unavailable` (S2) |
| Malformed or contradictory revision history | Missing target, fork, self-supersession, cycle, undeterminable identity or authority | Patient evidence | Per 2.1 (`Missing`, `Conflicting`, `Invalid`) |
| Proven cross-boundary correction or retraction | Subject or record-type change; correction or retraction naming another key | Patient evidence | No cause: rejected, kept as a diagnostic, target unchanged (2.1) |
| Unparseable item or uninterpretable type version | No key; `demo-model@0.2`; a cyclic or more than 32-level-deep occurrence | Patient evidence (snapshot) | Rejected item; `Invalid` if relevant |
| Wrong-type expression, unknown field, executable-dependency cycle | Section 7, case 51 | **Invalid program** | Compilation fails |

A cycle in patient revision history is malformed *data*, handled in S1. A cycle in the authored executable dependency graph is a compile error (§6.3). No stage invents a default for missing patient information.

## 2. Processing boundaries

The stages follow Stage A §4.4’s order: identities and correction/retraction authority and history first, then concept and scope admissibility, then precedence and sufficiency. Authored criterion evaluation sits between selection and resolution. Every stage is a function of *sets* keyed by identity, and every item keeps a recorded stage and reason in the trace. All stages of one evaluation read **one snapshot**. A stage result computed from another snapshot, such as an S2 classification of a revision a later correction superseded, must never be combined with this snapshot’s results. An implementation enforces this structurally, not by checking that identities exist somewhere in history.

| # | Stage | Inputs | Outputs | Kind |
|---|---|---|---|---|
| S1 | Identity and revision history | The whole envelope (revisions and retractions), before any semantic filter; authority rule 1.3 | Per `RecordKey`: `Current(rev) \| Retracted \| NoRecord \| UnresolvedRevision(causes, possibleCurrent)`, plus rejected items with reasons (2.1) | Fixed behavior; authority is a versioned schematic rule |
| S2 | Candidate identification | S1; pinned value-set expansion | For each possible current revision: in domain, out of domain, or candidacy unresolved (`Unavailable` for an uncovered code system, `Invalid` for a malformed code). `excluded` stays excluded; `unknown` stays possible-in-domain. A key is a candidate if any possible current could be in domain (2.3) | Fixed behavior over pinned parameters |
| S3 | Admissibility | Candidates; context; authored rules (2.2) | Per candidate revision: `Admissible \| Inadmissible(reasons) \| UnresolvedAdmissibility(causes)` with origin causes | Fixed semantics over authored rules |
| S4 | Selection | S3 | `selected` = keys whose single current revision is in domain and `Admissible`; `unresolved` = keys with unresolved history, candidacy or admissibility; inadmissible keys retained (decision table: 2.8) | Policy `explicit-assertion-v0` |
| S5 | Criterion evaluation | `selected`, `unresolved`; `establishes`, `refutes` | Classification per revision (3.3); unresolved keys are classified only to judge materiality | Authored expressions; fixed rule |
| S6 | Sufficiency and resolution | S5; coverage cells; current failures; rejected items | `Evidence<Boolean>` (§4.1); Need state (6.3) | Policy `explicit-assertion-v0` |
| S7 | Projection | `Evidence<Boolean>` | `Decision` (5.2) | Fixed |

### 2.1 S1: revision history, deterministically

S1 runs per `RecordKey` over a finite graph and always terminates. Its cycle detection is a strongly-connected-component analysis bounded by the snapshot size limits of §11.3.

**Step 1 — occurrences and variants.** Group occurrences by `RevisionRef`. Within a group, occurrences with equal payloads (1.2) form one *variant*, which keeps every occurrence’s provenance.

- **One variant:** the group is an ordinary revision.
- **Two or more variants:** the group is a **conflicted revision**, and the key gets cause `Conflicting` (reason `PayloadConflict`). This is genuine contradictory data, **not** a boundary violation, even if variants differ in subject or record type.
  - Its in-envelope variants are its possible contents, and any out-of-envelope variant adds `excluded`.
  - Its own `supersedes` edges are not applied, because they are contradictory.
  - A valid correction that names its `RevisionRef` supersedes all its variants.
  - Variants are named `RevisionRef#digest`.

**Step 2 — out-of-envelope revisions.** Step 2 applies to ordinary (single-variant) revisions only.

- **Record type or subject present and different from the envelope’s:** the revision is not a node for this query. It is preserved with reason `OutOfEnvelopeRevision`, adds no cause and no addition, and cannot form a fork. It is still available as a *target* in step 3, so a correction of it is recognized as a boundary violation.
- **Record type or subject absent or malformed:** membership is **undeterminable**. The revision stays a node, the key gets `Missing` or `Invalid` (`EnvelopeFieldAbsent` / `EnvelopeFieldMalformed`), and the addition `excluded` is recorded. A correction edge *from* it is treated as undeterminable: it is ignored, and both its target and the revision remain possible.

**Step 3 — correction edges.** Each node with `supersedes` produces an edge; out-of-envelope revisions (step 2) produce none. Each edge is classified by the first row that matches:

| Edge condition | Classification | Effect |
|---|---|---|
| `supersedes` absent fields (e.g. no `source`) | Defective, `Missing` | Edge ignored; the correcting revision stays a node |
| `supersedes` malformed | Defective, `Invalid` | Edge ignored |
| Names another `RecordKey` (cross-source or other local ID), with all `RevisionRef` fields present | Proven cross-boundary | The correcting revision is rejected and preserved (`CrossKeyCorrection`) and is no longer a node of its own key. No cause. The target key is **unchanged**; the diagnostic is also attached to its trace |
| Target is an ordinary revision present in the snapshot with a different record type or subject | Proven cross-boundary | The correcting revision is rejected and preserved (`SubjectChanged` / `RecordTypeChanged`). No cause. The target is unchanged |
| Target is a conflicted revision whose variants disagree on record type or subject | Undeterminable, `Conflicting` (`CorrectionBoundaryUndeterminable`) | Edge ignored; both remain possible |
| Names itself | Defective, `Invalid` | Edge ignored |
| Target revision absent from the snapshot | Defective, `Missing` | Edge ignored; addition `unknown` (the unseen chain could hold anything) |
| Authority unauthorized (1.3) | Proven unauthorized | The correcting revision is rejected and preserved (`Unauthorized`); no cause; the target is unaffected |
| Authority missing / malformed (1.3) | Undeterminable, `Missing` / `Invalid` | Edge ignored; both target and correction remain possible |
| Otherwise | **Valid** | Target is superseded |

**Step 4 — cycles.** Valid edges lying on a cycle, i.e. inside a strongly connected component with more than one node, are reclassified as defective, `Invalid`, and ignored.

**Step 5 — heads.** Heads are the non-rejected nodes not superseded by any valid edge. More than one head without any other defect means a fork, with cause `Conflicting`. If another defect suppresses the fork here, step 7 may still record one (fork fallback).

**Step 6 — retractions.** Retraction occurrences are grouped by (`key.source`, `id`), and their payload is `key`, `target` and `author` (CANONICALIZATION.md).

- If a group has two or more variants, the retraction is **conflicted**: each in-envelope key that any variant targets gets `Conflicting` (`RetractionConflict`) plus `excluded`.
- Otherwise, each retraction is judged against the same checks:

| Retraction condition | Effect |
|---|---|
| Target fields absent / malformed | The retraction cannot be attributed; it is a rejected item (`Missing` / `Invalid` gap) whose dimensions are its known fields |
| Target in another key than the retraction’s own `key` (all fields present) | Proven cross-boundary. Rejected and preserved (`CrossKeyRetraction`); no cause; target unchanged, diagnostic attached |
| Target is an out-of-envelope revision (step 2) | No effect on this query; traced |
| Target is a rejected revision (unauthorized or cross-boundary, step 3) | No effect; traced |
| Target key not in the envelope | Traced only |
| Target revision absent | `Missing` + `excluded` |
| Unauthorized | Rejected, preserved, no effect |
| Authority missing / malformed | `Missing` / `Invalid` + `excluded` |
| Valid, target is a head | That head is removed (no reinstatement of earlier revisions) |
| Valid, target is superseded | No effect; traced |

**Step 7 — scope defects, then decide the result.** Write *H* for the heads remaining after steps 5 and 6. Each defect recorded in steps 1–6 (a cause and any addition `excluded`/`unknown`) is **current-affecting** while its own ambiguity can still affect which revision is current. That is judged against *H*:

| Defect | Current-affecting while… |
|---|---|
| `PayloadConflict` | The conflicted revision is in *H* |
| Fork (recorded at step 5) | At least two of the fork’s branch heads are still in *H* |
| Fork (fork fallback, below) | Always: it is recorded only when it holds |
| Undeterminable correction edge (authority or boundary undeterminable) | Its **target** is in *H* (computed with this edge ignored). The open question is whether the target was superseded, and removing the source does not answer it: if the correction was valid, the target stays superseded even after the source is retracted, because a retraction never reinstates. If the source was removed by a valid retraction, the defect also adds `excluded`, for the branch in which the target was superseded and nothing remains. If the source was superseded by a valid later correction, that successor is already in *H* |
| Correction edge whose target cannot be identified (absent or malformed reference) or is absent from the snapshot (`unknown`) | Its source is in *H* |
| Self-supersession | The revision is in *H* |
| Cycle | Any revision of the cycle is in *H*. Which member superseded which is unknown, and a retraction never reinstates, so one surviving member is still ambiguous |
| Undeterminable envelope membership | The revision is in *H* |
| Undeterminable or conflicted retraction | Its target is in *H* (for an absent target: any revision of the key is in *H*) |

Otherwise a defect is **historical**: it stays in the trace as a diagnostic (`HistoricalDefect`, with its original cause and reason) but adds no cause and no addition.

*H* depends only on **valid** edges and valid retractions (steps 3–6). A defect therefore becomes historical only when an explicit, authorized, boundary-valid correction or retraction removes the condition above. A later revision alone never resolves anything.

| Situation | Effect on an earlier defect | Case |
|---|---|---|
| Valid, unambiguous correction supersedes the conflicted `RevisionRef` (all variants share subject, type and source) | Historical; the result can be `Current` | 72 (before: 76) |
| Correction with undeterminable authority | Still active: both revisions remain heads | 73 |
| Valid correction resolves the conflict, but another defect involves the new head (e.g. a retraction of it with missing authority) | The conflict is historical; the other defect stays active | 77 |
| Later revision without a valid `supersedes` | Still active: the conflicted revision stays a head | 78 |
| Correction of a conflicted revision whose variants disagree on subject (ownership) | Still active: the edge is undeterminable (step 3), so the existing ownership behavior is unchanged | 79 |
| Authorized retraction of the conflicted `RevisionRef` | Historical; the key is `Retracted` | 80 |
| Fork (`Affirmed` vs `Denied` branches); authorized retraction removes the `Denied` branch | The fork is historical: one branch head remains, so the result can be `Current` | 81 (before: 84) |
| As 81, but the retraction is unauthorized | Still active: the retraction is rejected and both branches remain | 82 |
| As 81, but the retraction’s authority is missing | Still active: both branches remain, and the retraction defect is active too | 83 |
| Correction with unknown authority; the correcting revision is then validly retracted | Still active: if the correction was authorized, the target stays superseded (no reinstatement); if not, the target is current. Possible {target, excluded} | 85 |
| As 85, but the correction is known to be authorized | No defect: the target was superseded and its successor retracted, so the key is `Retracted` | 86 |
| As 85, but the correction is known to be unauthorized | No defect: the correction is rejected (and its retraction has no effect), so the target is `Current` | 87 |
| Conflicted revision superseded by two authorized corrections (no fork at step 5) | `PayloadConflict` historical; the two heads are a fallback fork | 88 |
| As 88, plus an authorized retraction of one head | Both historical: one head remains, so the result can be `Current` | 89 |
| As 88, plus authorized retractions of both heads | Both historical; the key is `Retracted` (the conflicted revision is not reinstated) | 90 |
| As 89, but the retraction is unauthorized | The fallback fork stays: the retraction is rejected and both heads remain | 91 |
| As 89, but the retraction’s authority is missing | The retraction defect is active, so no fallback fork is recorded | 92 |

Historical defects remain in the trace as `HistoricalDefect` diagnostics, with their variants, original cause and reason. They are never listed among the result’s causes or attributions.

**Fork fallback.** If, after scoping, |*H*| > 1 and no defect is current-affecting, record a fork over *H* with cause `Conflicting` (reason `Fork`). It is current-affecting. This happens only when a step 5 fork was suppressed by a defect that is now historical (case 88). The fallback is not applied while any defect is current-affecting, even one that does not concern the heads’ multiplicity (case 92). It never replaces a recorded step 5 fork, which is still current-affecting whenever |*H*| > 1.

Write *C* for the causes and *X* for the additions of current-affecting defects only, including a fallback fork. After the fallback, *C* and *X* cannot both be empty while |*H*| > 1, so the table below always yields a result with a nonempty cause set when unresolved.

| Condition | Result |
|---|---|
| No non-rejected node, *C* empty, *X* empty (e.g. the key’s only revision was a rejected cross-key correction) | **No record**: not a candidate; traced only |
| *C* empty, *X* empty, \|*H*\| = 1 | `Current(h)` |
| *C* empty, *X* empty, nodes exist, *H* empty (all heads retracted) | `Retracted` |
| Otherwise | `UnresolvedRevision(C, possibleCurrent = H ∪ X)` |

`excluded` means “possibly not a current record for this query”; `unknown` means “possibly a current revision with any content”. No current revision is ever chosen by input order, revision-ID order or recency.

Rejected and superseded revisions and historical defects are kept in the trace with reasons. A `Complete` cell claim alongside a missing target in that cell is also traced as a contradictory attestation.

### 2.2 S3 admissibility rules in this example

- `subject` equals the context subject, else `Inadmissible(WrongSubject)`. This cannot arise after S1 step 2 (out-of-envelope revisions), but the rule is kept for completeness.
- `episode` equals the context episode, with no prior-episode history (§4.7).
  - The record’s field is absent: `UnresolvedAdmissibility(Missing)`.
  - The record’s field is present but not a well-formed `EpisodeRef`: `UnresolvedAdmissibility(Invalid)`.
  - The context episode is `Unknown(causes)`: `UnresolvedAdmissibility(causes)`.
  - A different known episode: `Inadmissible(OtherEpisode)`.
  - Section 2.5 specifies this rule on its own.
- `encounter`: the same rule, with reason `OtherEncounter`, unless the authored rule is `{"anyInEpisode": true}`, in which case the rule is not consulted (2.4). Section 2.4 specifies this rule on its own.
- `assertionKind` must be in the authored set, else `Inadmissible(AssertionKindNotAllowed)`. An absent field is `UnresolvedAdmissibility(Missing)`, and a malformed one, including a string outside the pinned enum, is `UnresolvedAdmissibility(Invalid)`. Section 2.6 specifies this rule on its own.

Causes from several unresolved rules accumulate. “Unresolved admissibility” is a stage outcome; the causes stay those of the underlying input. Section 2.7 specifies how the rules’ outcomes combine for one revision, including a mismatch beside an unresolved rule.

### 2.3 S2: concept presence, identifier syntax and membership

S2 classifies each possible current revision or variant from S1 (2.1). `Current(rev)` contributes its revision. `UnresolvedRevision` contributes every node in *H*, each conflicted variant separately. `Retracted` and no-record keys contribute nothing, which is not a negative conclusion. S2 never reconsiders superseded or rejected revisions and never chooses among possible currents.

**Identifier syntax (fictional, `demo-model@0.1` only).** A code-system identifier or code is **well-formed** if and only if it is a JSON string containing at least one character without the Unicode `White_Space` property. That property has been stable since Unicode 6.3.

- The empty string and whitespace-only strings (e.g. `"   "`, `"\u00a0\u2003"`) are malformed.
- No trimming, case folding or other normalization is applied. `" item-x"` is well-formed and is a different code from `item-x`.
- Code-system-specific syntax for real terminologies is out of scope.

**Concept rules.** Components are judged independently, and every resulting finding is kept:

| Input | Cause | Reason |
|---|---|---|
| `concept` absent | `Missing` | `FieldAbsent:concept` |
| `concept` present but not an object (including `null`) | `Invalid` | `CodeMalformed` |
| `concept.system` / `concept.code` absent | `Missing` | `FieldAbsent:concept.system` / `FieldAbsent:concept.code` |
| `concept.system` / `concept.code` present but not a well-formed identifier (non-string, `null`, empty, whitespace-only) | `Invalid` | `CodeMalformed` |

An absent component and a malformed one give both causes (case 97). Two malformed components give one `CodeMalformed` finding, since attribution entries form a set. Any finding makes candidacy unresolved. Undeclared members of `concept`, such as a display text, are not payload (CANONICALIZATION.md) and are never read.

**Membership.** Only when both components are well-formed:

| Condition | Candidacy |
|---|---|
| `system` not in the expansion’s covered systems | Unresolved: `Unavailable`, `TerminologyUnavailable` |
| (`system`, `code`) in the expansion, compared exactly | In domain |
| Otherwise | Out of domain: nonmembership established within declared coverage |

**Expansion binding.** The contract pins `retrieve.valueSet` (here `demo-vs/item-x@1`; the version is part of the identifier). The supplied expansion must carry exactly that identity, a list of codes and a list of covered systems. Every identifier in it must be well-formed under the syntax above, and every code’s system must be covered. Any violation, a missing expansion or a mismatched identity is an **invalid configuration**. Evaluation does not proceed, and the problem is never patient-evidence uncertainty or an empty expansion. An explicitly supplied empty code list is valid. There is no terminology lookup, version resolution or code-system conversion.

**Key-level candidacy.** A key is a candidate if any possible current is in domain, has unresolved candidacy, or is `unknown`. `excluded` never makes a key a candidate. Candidacy includes unresolved possibilities, so it does not mean membership is established. S2 discards no inherited S1 cause; materiality is decided in S6 (4.2).

### 2.4 S3: the `encounter` rule on its own

This section isolates one rule of 2.2, so it can be checked before the rest of S3 exists. Its result is **not** an admissibility result. A match says only that this rule is satisfied: the episode and `assertionKind` rules, and anything else S3 adds, still apply.

**The authored rule.** The check consumes the contract’s `admissible.encounter` exactly as written (7.1):

`{ "eq": [{ "field": ["c", "encounter"] }, { "ref": "ctx.encounter" }] }`

Exactly one of two authored forms: the `eq` form above (same-encounter), or `{"anyInEpisode": true}` (episode-only: an object whose only member is `anyInEpisode` with the JSON value `true`). There is no implicit default; an omitted rule is an invalid program (2.7), and any other expression in that position is an unsupported construct. Under episode-only the rule is **not consulted**: outcome `NotConsulted`, no findings, and neither the record’s nor the context’s encounter is read. Admitting an earlier encounter’s assertion says nothing about whether it is still true: two admissible assertions from different encounters of the episode that disagree are `Conflicting`, with no recency or last-writer precedence (D-R7-4, R7). The rest of this section, including the comparison table, describes the `eq` form. (Episode-only added in R8a, 2026-12-14; R7 D-R7-1(c), finalized as an experimental decision, OD-K-1, 2026-12-15.)

**What is checked.** Each S2 possibility (2.3):

- In domain, or with unresolved candidacy: checked. S2 findings stay attached and separate, and a match does not clear them.
- Out of domain: **not evaluated**. This is not a mismatch.
- `excluded` and `unknown`: carried unchanged.
- Keys that are `Retracted` or have no record contribute nothing.

S1 causes stay with the key.

**EncounterRef syntax (fictional model).** An `EncounterRef` is well-formed if and only if it is a JSON string containing at least one character without the Unicode `White_Space` property.

- `""`, `"   "` and `"  "` are malformed.
- Nothing is trimmed or otherwise normalized, so `" N1"` is well-formed and is not `N1`.
- This rule is stated for encounters on its own. It is not inherited from the identifier syntax for terminology codes (2.3), although its content is the same today.
- A malformed record encounter is patient evidence (`Invalid`). A malformed `Known` evaluation encounter is an invalid configuration.

**Comparison.** Well-formed `EncounterRef`s are compared exactly. The record field is `Field<EncounterRef>` (1.2), and the evaluation encounter is `Known(EncounterRef) | Unknown(causes)` (1.6).

| Record `encounter` | Evaluation encounter | Outcome | Findings (cause, origin, reason) |
|---|---|---|---|
| Well-formed *e* | `Known(e)` | **Matches** | — |
| Well-formed *e* | `Known(f)`, *f* ≠ *e* | **DoesNotMatch** | reason `OtherEncounter` (S3 makes this `Inadmissible`) |
| Well-formed | `Unknown(C)` | **Unresolved** | each *c* ∈ *C*, `context.encounter`, `ContextUnknown:encounter` |
| Absent | any | **Unresolved** | `Missing`, the record, `FieldAbsent:encounter`; plus the context findings if `Unknown` |
| Present, not a well-formed `EncounterRef` (non-string, `null`, empty, whitespace-only) | any | **Unresolved** | `Invalid`, the record, `FieldMalformed:encounter`; plus the context findings if `Unknown` |

A known record encounter never decides against an unknown evaluation encounter, and context causes are never relabelled. Record and context findings accumulate. 2.2 states accumulation across rules; this section applies the same principle to the two inputs of one rule, and is the source of that decision (confirmed in review, 2026-10-05).

A malformed evaluation context, such as a `known` value that is not a well-formed `EncounterRef` or an `Unknown` with no causes, is an invalid program input from the orchestrator. It is not patient uncertainty.

**Combining rule outcomes.** This section does not combine rules. Section 2.7 does, including the case it once left open: one rule’s mismatch beside another rule’s unresolved outcome (for example, encounter N0 with the episode field absent).

### 2.5 S3: the `episode` rule on its own

This section isolates the `episode` rule of 2.2, as 2.4 does for `encounter`. Its result is **not** an admissibility result. A match says only that this rule is satisfied: the encounter and `assertionKind` rules, and anything else S3 adds, still apply. Section 2.7 combines the rules’ outcomes.

**The authored rule.** The check consumes the contract’s `admissible.episode` exactly as written (7.1):

`{ "eq": [{ "field": ["c", "episode"] }, { "ref": "ctx.episode" }] }`

There is no implicit default. A query without this rule has no episode check, and any other expression in that position is out of this section’s scope.

**What is checked.** As in 2.4: each S2 possibility that is in domain or has unresolved candidacy is checked, with its S2 findings kept separate; out-of-domain possibilities are **not evaluated**, which is not a mismatch; `excluded` and `unknown` are carried unchanged; `Retracted` and no-record keys contribute nothing; S1 causes stay with the key. A match on one possible current neither resolves its history nor makes it current.

**EpisodeRef syntax (fictional model).** An `EpisodeRef` is well-formed if and only if it is a JSON string containing at least one character without the Unicode `White_Space` property.

- `""`, `"   "` and `"\u00a0\u2003"` are malformed.
- Nothing is trimmed or otherwise normalized, so `" E1"` is well-formed and is not `E1`.
- This rule is stated for episodes on their own. It is not inherited from `EncounterRef` (2.4) or from the identifier syntax for terminology codes (2.3), although its content is the same today.
- A malformed record episode is patient evidence (`Invalid`). A malformed `Known` evaluation episode is an invalid configuration.

**Comparison.** Well-formed `EpisodeRef`s are compared exactly. The record field is `Field<EpisodeRef>` (1.2), and the evaluation episode is `Known(EpisodeRef) | Unknown(causes)` (1.6). Episode membership is read only from the record’s `episode` field: it is never inferred from dates, encounters or proximity.

| Record `episode` | Evaluation episode | Outcome | Findings (cause, origin, reason) |
|---|---|---|---|
| Well-formed *e* | `Known(e)` | **Matches** | — |
| Well-formed *e* | `Known(f)`, *f* ≠ *e* | **DoesNotMatch** | reason `OtherEpisode` (S3 makes this `Inadmissible`) |
| Well-formed | `Unknown(C)` | **Unresolved** | each *c* ∈ *C*, `context.episode`, `ContextUnknown:episode` |
| Absent | any | **Unresolved** | `Missing`, the record, `FieldAbsent:episode`; plus the context findings if `Unknown` |
| Present, not a well-formed `EpisodeRef` (non-string, `null`, empty, whitespace-only) | any | **Unresolved** | `Invalid`, the record, `FieldMalformed:episode`; plus the context findings if `Unknown` |

**Reason labels.** These are the contract’s labels for this rule, used in attributions and traces: `FieldAbsent:episode` and `FieldMalformed:episode` (origin: the record’s revision or variant), `ContextUnknown:episode` (origin `context.episode`, with the affected revisions as `refs`), and `OtherEpisode` (the `Inadmissible` reason).

A known record episode never decides against an unknown evaluation episode, and context causes are never relabelled. Record and context findings accumulate, as in 2.4.

A malformed evaluation context is an invalid program input from the orchestrator, never patient uncertainty: an evaluation episode that is neither `Known` nor `Unknown`, a `known` value that is not a well-formed `EpisodeRef` (including a blank string), or an `Unknown` with no causes or an unrecognized cause. Evaluation does not proceed.

**Needs when record and context problems coincide.** In case 113, the record is material under the policy’s materiality rules (4.2). Its defect and the context’s causes remain attributed in the result. While the episode binding is unresolved, no evidence Need or dependent `CorrectRecord` obligation is emitted, and the scope’s source declaration supplies the binding-resolution Need. Once the binding is resolved, reevaluation determines whether an evidence Need and `CorrectRecord` are required. Section 6.2 states this rule generally.

### 2.6 S3: the `assertionKind` rule on its own

This section isolates the `assertionKind` rule of 2.2, as 2.4 and 2.5 do for `encounter` and `episode`. Its result is **not** an admissibility result. A match says only that this rule is satisfied: the other admissibility rules still apply, and section 2.7 combines the rules’ outcomes. The rule checks *what kind of assertion* the record makes. It never decides whether the assertion supports or refutes anything (that is S5).

**The authored rule.** The check consumes the contract’s `admissible.assertionKind` exactly as written (7.1): `{ "in": [k₁, …, kₙ] }`, an array of pinned `AssertionKind` codes. There is no implicit default and no default set. A query without this rule has no assertion-kind check, and any other expression in that position is out of this section’s scope.

**Rule validity (program input).** The rule must be an object whose only member is `in`, holding an array of `AssertionKind` codes (`ClinicianDocumented`, `PatientReport` in `demo-model@0.1`), each compared exactly. Any other shape or element is an invalid program (the compiler reports `UNSUPPORTED_CONSTRUCT` or `TYPE_MISMATCH`, first-program contract §2) and never patient uncertainty. The array is read as a set: a repeated code has no further effect. An explicitly authored empty array is valid and allows no kind; it is never a default for an omitted rule (compare `all()`, first-program contract P2).

**What is checked.** As in 2.4: each S2 possibility that is in domain or has unresolved candidacy is checked, with its S2 findings kept separate; out-of-domain possibilities are **not evaluated**; `excluded` and `unknown` are carried unchanged; `Retracted` and no-record keys contribute nothing; S1 causes stay with the key. A match on one possible current neither resolves its history nor makes it current.

**Field rules.** The record field is `Field<AssertionKind>` (1.2). A value is a *recognized kind* if and only if it is a JSON string exactly equal to one of the pinned codes. Nothing is trimmed, case-folded or otherwise normalized, so `"patientReport"`, `" PatientReport"` and `""` are not recognized kinds.

| Record `assertionKind` | Outcome | Findings (cause, origin, reason) |
|---|---|---|
| Recognized kind *k*, *k* in the authored set | **Matches** | — |
| Recognized kind *k*, *k* not in the authored set | **DoesNotMatch** | reason `AssertionKindNotAllowed` (S3 makes this `Inadmissible`) |
| Absent | **Unresolved** | `Missing`, the record, `FieldAbsent:assertionKind` |
| Present, not a recognized kind (non-string, `null`, empty, whitespace, a code with different case or spacing, any other string) | **Unresolved** | `Invalid`, the record, `FieldMalformed:assertionKind` |

An unrecognized string is malformed patient data (1.2, 1.7), **never** a disallowed kind: its true kind is unknown, so it could be an allowed one. There is no context binding, so findings come from the record only.

**Reason labels.** `FieldAbsent:assertionKind` and `FieldMalformed:assertionKind` (origin: the record’s revision or variant) and `AssertionKindNotAllowed` (the `Inadmissible` reason) are the contract’s labels for this rule.

**Contract identity.** The authored set is part of the admissibility rules, so it is covered by the contract digest (6.2). A query with a different set is a different contract with its own (symbolic) digest and Need key; cases 115a/b use `d-ak1`.

### 2.7 S3: combined admissibility of one possible revision

The S3 result per possible revision or variant combines the three authored rules of 2.2 (`encounter` 2.4, `episode` 2.5, `assertionKind` 2.6). The `subject` rule cannot fail after S1 step 2 and is not evaluated separately. All three rules must be authored; a missing, extra or invalid rule, or a malformed context, is an invalid program or configuration, never unresolved admissibility.

**Combination.** For one revision or digest-qualified variant, with each rule’s outcome `Matches`, `DoesNotMatch` or `Unresolved`. `NotConsulted` (encounter rule, episode-only form, 2.4) is neutral: Admissible requires the other two rules to match, and it contributes no reason or finding.

| Rule outcomes | Combined admissibility |
|---|---|
| All three `Matches` | **Admissible** |
| At least one `DoesNotMatch` | **Inadmissible**, with every mismatch reason; any unresolved findings stay attached |
| No `DoesNotMatch`, at least one `Unresolved` | **UnresolvedAdmissibility**, with the union of the unresolved findings |

**Rationale.** Each rule is a required condition. If one definitely fails, resolving another cannot make *that revision* admissible while the failure remains, so a mismatch decides the revision’s combined admissibility. That is all it decides. It does not settle which revision is current, whether the key is material or what the query concludes (S4–S6).

**Scope of the combination.**

- Rules combine only within one possibility: one revision, or one digest-qualified variant. An outcome of one possibility never combines with another’s, and a mismatch on one possibility never removes another.
- Out-of-domain possibilities are **not evaluated** (2.4); they are never `Inadmissible`. `excluded` and `unknown` are carried unchanged. `Retracted` and no-record keys contribute no assessment.
- S1 causes and defects stay with the key, and S2 findings with the possibility, separately from S3 findings. A possibility being `Admissible` does not make it current while history is unresolved.
- No key-level outcome and no evidence result is produced.

**Output contract.** For each checked possibility:

| Element | Content | Order |
|---|---|---|
| Rule outcomes | The `encounter`, `episode` and `assertionKind` outcomes of 2.4–2.6, unchanged; the encounter outcome may be `NotConsulted` (episode-only form) | — |
| Combined admissibility | `Admissible`, `Inadmissible` or `UnresolvedAdmissibility` | — |
| Mismatch reasons (`Inadmissible` only) | Every reason: `OtherEncounter`, `OtherEpisode`, `AssertionKindNotAllowed`; nonempty | By code point |
| Unresolved findings | Every finding of every unresolved rule: `rule`, cause, origin (`record` or `context.<binding>`) and reason. Kept under `Inadmissible` too, never relabelled as `Inadmissible` | By cause (5.3), then rule, origin and reason by code point |
| Causes | The set of the unresolved findings’ causes (empty when there are none) | Stage A order (5.3) |

No reason or finding is chosen by evaluation order. Under `Inadmissible`, retained unresolved findings are diagnostics of that revision; whether any of them is material to the query is decided in S6 (4.2), not here.

### 2.8 S4: selection

S4 reads one combined S3 result (2.7) and decides, per key, whether its record is **selected** for criterion evaluation (S5). It evaluates no criterion, decides no materiality and computes no evidence result. Every decision is explained by facts already in S1–S3, which are carried unchanged: S1 causes and defects, S2 findings, every rule outcome, mismatch reason and unresolved finding.

**Key selection status.** A key’s S1 result and its possibilities decide it:

| S1 | The key’s possibilities (S2 candidacy; S3 admissibility) | Key status | `unresolvedBy` |
|---|---|---|---|
| `Current` | The current revision: in domain, `Admissible` | **Selected** | — |
| `Current` | In domain, `UnresolvedAdmissibility` | **Unresolved** | `AdmissibilityUnresolved` |
| `Current` | In domain, `Inadmissible` (any other rules’ unresolved findings stay attached) | **Inadmissible** | — |
| `Current` | Candidacy unresolved, `Admissible` | **Unresolved** | `CandidacyUnresolved` |
| `Current` | Candidacy unresolved, `UnresolvedAdmissibility` | **Unresolved** | `AdmissibilityUnresolved`, `CandidacyUnresolved` |
| `Current` | Candidacy unresolved, `Inadmissible` | **Unresolved** (below) | `CandidacyUnresolved` |
| `Current` | Out of domain (S3 not evaluated) | **OutOfDomain** | — |
| `UnresolvedRevision` | Any possibilities: revisions, variants, `excluded`, `unknown`, whatever their candidacy and admissibility | **Unresolved** | `HistoryUnresolved` |
| `Retracted` | None | **Retracted** | — |
| No record | None | **NoRecord** | — |

`selected` is the set of `Selected` keys with their current revision, `unresolved` the `Unresolved` keys and `inadmissible` the `Inadmissible` keys. `OutOfDomain`, `Retracted` and `NoRecord` keys are retained for inspection only.

**Possibility disposition.** Each checked revision or variant is either `Selected` (only the current revision of a `Selected` key) or `NotSelected` with every applicable **blocker**:

| Blocker | When |
|---|---|
| `HistoryUnresolved` | The key is `UnresolvedRevision` |
| `CandidacyUnresolved` | The possibility’s S2 candidacy is unresolved |
| `AdmissibilityUnresolved` | Its combined S3 result is `UnresolvedAdmissibility` |
| `Inadmissible` | Its combined S3 result is `Inadmissible` |
| `OutOfDomain` | It is out of domain |

Blockers are a set, listed by code point; none is chosen by evaluation order. `excluded` and `unknown` are carried unchanged.

**Rules this table encodes.**

- Only a **definite** current, in-domain, admissible revision is selected. Nothing is selected by position, lexical order, digest, recency or apparent usefulness, and no outcomes of different possibilities are combined (2.7).
- **An admissible possibility does not resolve history.** An `UnresolvedRevision` key is `Unresolved` even if exactly one of its possibilities is admissible.
- **Selection uncertainty is not materiality.** An `UnresolvedRevision` key stays `Unresolved` even when every represented possibility is inadmissible, out of domain or `excluded`. Whether the uncertainty can affect the query is decided in S6 (4.2, step B), not here.
- **A definite mismatch stays decisive** for a current, in-domain revision (2.7). Its other rules’ unresolved findings stay attached for S6, but they do not make the key unresolved.

**Unresolved candidacy beside inadmissibility** (confirmed on review, 2026-10-28). A current revision whose S2 candidacy is unresolved (for example, a code from an uncovered system) and whose combined S3 result is `Inadmissible` is in neither definite category: in domain it would be an inadmissible candidate, out of domain no candidate at all.

- The key is `Unresolved` by `CandidacyUnresolved`.
- Both facts stay attached to its possibility: the blockers `CandidacyUnresolved` and `Inadmissible`, with every S3 reason and finding.
- Its definite mismatch prevents it from supplying `Supporting` or `Refuting` evidence, whatever its candidacy turns out to be (its possible classes in 4.2 step B are `{excluded}`).
- Unresolved selection alone neither establishes materiality nor blocks the query.
- How it contributes to S6’s base causes (4.2 rule 5: `Inadmissible` for an inadmissible candidate seen, `Missing` when no in-domain record was seen) was deferred to S6, and is decided there (review, 2026-11-02): it is an unresolved candidate (4.2 "Step A boundary", case 141), giving neither `Missing` nor a base `Inadmissible`, and `InsufficientEvidence` from its possible classes {`excluded`}.

Case 125 (r6) shows this outcome.

**Output contract.** Per key: its identity, S1 status, S2 key candidacy, inherited S1 causes and defects, status, `unresolvedBy` (code point order; empty unless `Unresolved`), and its possibilities with their S2 findings, rule outcomes, combined admissibility and disposition. The result also lists `selected` (key and current revision), `unresolved` and `inadmissible`, each in `RecordKey` order (5.3). These lists are summaries of the per-key statuses and add no information.

**Evidence handoff.** S5 evaluates criteria over each record’s fields (`c.assertion`), which no stage result carries. Results hold record references only, so two snapshots that differ only in content can give identical selections. The exact payload therefore travels with the evaluation, not with its serialized output:

- **Origin.** S3 binds, for each checked possibility, the payload S1 retained for that exact revision and, for a conflicted revision, that exact digest. It is parsed from the variant’s canonical bytes (CANONICALIZATION.md) and taken while S3 reads the same S1 result as its rule checks. It is never reconstructed afterwards from record identifiers, and there is no lookup by identity, so a payload cannot come from another snapshot or another variant.
- **Survival.** S4 binds the same payload to its own result’s possibilities, position for position. The binding belongs to the result object of the stage that made it. A copied, fabricated or foreign result, or a possibility of another result, has none, and asking for one is an error.
- **Scope.** Every checked possibility, including inadmissible ones and those of unresolved keys, has a payload, so S5 can classify what step B needs. `excluded`, `unknown` and out-of-domain possibilities have none. A payload never makes a possibility eligible: its S4 disposition decides that.
- **Immutability.** Payloads are deep-frozen copies. Later edits to the original records, the S1 result or a returned payload change nothing.
- **Failure.** A missing or mismatched binding is a defect of the handoff, never patient uncertainty, and is never replaced by another payload.
- **Lifetime.** A binding lives as long as its in-process result. A serialized result keeps its references but not its evidence. Evaluation continues from the in-process result of the same evaluation, or starts again from the snapshot.

## 3. Where the clinical expression lives

### 3.1 Criteria are expressions in source

The contract carries two authored criteria, each a `Decision` over one candidate revision:

- `establishes(c)`: the revision is positive evidence.
- `refutes(c)`: the revision is an explicit negative.

Both are typed expression trees in the canonical source (Stage A §2.2). Prose, callbacks and opaque classifiers are compile errors. The supported fragment for this contract is typed field access `c.f`, enum literals, `==` between the same enum type (§6.5, §12), `all`/`any`/`not` (§4.3), and `call` of a pinned library expression.

### 3.2 Binding environment and result type

| Name | Type | Source |
|---|---|---|
| `c` | `DemoAssessment` (read-only) | The candidate revision |
| Enum literals | e.g. `AssertionValue.Affirmed` | Pinned evidence-model library |
| Library expressions | Declared signature, e.g. `(DemoAssessment) → Decision` | Pinned library version |

The criteria cannot read the context, other candidates, other queries or *A*. Result type: `Decision`.

**Library references.** `{ "call": "lib.demo.isAffirmed", "version": "1.2.0", "args": [{ "var": "c" }] }` resolves at compile time to a non-recursive declaration (§2.1) with a declared signature and *read set*. The manifest pins its version and digest (§12.1). Traces name both the call site and the definition. A version change changes the reviewed artifact identity.

**Compiler-visible dependencies.** The query’s data requirement is the envelope plus the union of field read sets of S1 (`key`, `revision`, `supersedes`, `recordType`, `subject`, `author.permissions`), the admissibility rules, both criteria and every called library expression. A criterion that reads an undeclared field fails compilation.

### 3.3 Classification rule (S5)

| `establishes(c)` | `refutes(c)` | Classification |
|---|---|---|
| True | False | `Supporting` |
| False | True | `Refuting` |
| False | False | `NonInformative` |
| Unknown (either) | — | `Unclassified(causes)` |
| True | True | Prevented by a compile-time obligation |

For this policy only, the contract declares `disjoint(establishes, refutes)`. With enum-equality criteria it is decided by the v0 finite-enum disjointness analysis (§6.5). An `INCONCLUSIVE` result blocks publication, and a runtime overlap is an engine invariant violation, never patient conflict. This obligation is not proposed as a universal requirement for future evidence contracts.

### 3.4 Absent fields versus false comparisons

| `assertion` | `== Affirmed` | `== Denied` | Classification |
|---|---|---|---|
| `Present(Affirmed)` | True | False | Supporting |
| `Present(Denied)` | False | True | Refuting |
| `Present(Indeterminate)` | False | False | NonInformative |
| `Absent` | Unknown(Missing) | Unknown(Missing) | Unclassified(Missing) |
| Malformed | Unknown(Invalid) | Unknown(Invalid) | Unclassified(Invalid) |

**Failing the positive criterion is not a negative.** `not(c.assertion == Affirmed)` is True for `Indeterminate` and Unknown for `Absent`. An explicit negative is therefore authored separately as `refutes`, and only `Refuting` contributes to `Known(false)`.

### 3.5 S5 per-record criterion evaluation (one possibility)

This section fixes the boundary for evaluating a query’s two criteria over **one** possibility. It classifies nothing (3.3), computes no possible classes or materiality (4.2 step B) and no evidence result.

**Input.** Exactly four items, and no payload, snapshot or S1–S3 result:

- a `CompiledPackage` produced by the compiler in the same process (a copy, a fabrication or a `PreviewPackage` is rejected; authentication reuses the compiler’s private registry);
- the ID of an `EvidenceQuery` declaration in it (in a `CompiledPackage` its contract is always complete);
- an S4 result produced in the same process by query-bound selection for exactly that package object and query ID (see “Query-to-evidence association” below);
- one possibility object of that S4 result, by identity (a copy, or an identical possibility of another result, is rejected).

Every rejection is an input error, never a criterion value or patient uncertainty.

**Criteria.** The compiled representation: `eq(c.<field>, <Enum>.<value>)`, which I1 accepts only for `c.assertion` and `AssertionValue` literals (first-program contract §2). `all`, `any`, `not`, `call` and holes inside a criterion are compile errors. A hole replacing a whole criterion compiles only in preview (Preview below), and S5 rejects preview packages, so S5 receives no other tree. Boolean composition inside criteria is therefore not exercised. When the compiler widens the criterion fragment, S5 follows Stage A §4.3’s Kleene tables, with causes accumulated as in 3.4.

**Evidence.** The payload is read only through the evidence handoff (2.8), from the possibility’s own binding.

**Eligibility.** By the possibility’s S4 disposition, which evaluation never changes:

| Possibility | S5 |
|---|---|
| `Selected` | Evaluated |
| `NotSelected`, blockers only from `HistoryUnresolved`, `CandidacyUnresolved`, `AdmissibilityUnresolved` | Evaluated: its class may be needed to judge materiality (4.2 step B). It stays `NotSelected` and its key stays `Unresolved` |
| Blockers include `Inadmissible` (also beside unresolved candidacy, 2.8) | `NotEvaluated(Inadmissible)` |
| Out of domain | `NotEvaluated(OutOfDomain)` |
| `excluded`, `unknown` | `NotEvaluated(ExcludedMarker)`, `NotEvaluated(UnknownMarker)` |

`NotEvaluated` is not a criterion value: it is neither `False` nor `Unknown` and carries no cause. Evaluating an unresolved possibility selects nothing, resolves no history and establishes no materiality.

**Values** (3.4). Each criterion is evaluated on its own; `refutes` is never derived from `establishes`.

| `c.<field>` in the payload | Value |
|---|---|
| A declared code of the criterion’s enum, exactly | `True` if it equals the literal, else `False` |
| Absent | `Unknown`, finding `Missing` (`FieldAbsent:<field>`, origin `record`) |
| Present but not exactly a declared code (`null`, another JSON type, an undeclared, differently cased or padded string) | `Unknown`, finding `Invalid` (`FieldMalformed:<field>`, origin `record`) |

No value is normalized or defaulted.

**Trace.** Per criterion: its name, its JSON Pointer in the package source, its value, and one step per sub-expression in evaluation order (operands before their operator):

1. `field`: pointer `<criterion>/eq/0`, path `c.<field>`, and what was read: `Present` with the code, `Absent`, or `Malformed` with the value verbatim;
2. `enum`: pointer `<criterion>/eq/1` and the literal;
3. `eq`: the criterion’s pointer and its value, with findings when `Unknown`.

The result also names the package, the query, the key, the possibility’s revision (and digest) and its unchanged S4 disposition.

**Query-to-evidence association.** A query’s criteria are evaluated only over that query’s own evaluation, and this is enforced, not assumed. Matching record identifiers prove nothing (2.8), and neither do a matching package ID or value-set pin: two queries with the same pin can differ in their admissibility rules.

- **Origin.** Query-bound selection takes an authentic `CompiledPackage`, the ID of one of its `EvidenceQuery` declarations, and runtime inputs only: the patient subject, the raw revisions and retractions, and the evaluation encounter and episode. Everything authored comes from the compiled contract: record type and sources (the S1 envelope), the correction authority rule, the value-set pin and its compiled expansion, and the three admissibility rules. A caller-supplied value set, expansion, rule, envelope, authority rule or earlier-stage result is a configuration error, never an override.
- **Upstream S1 boundary.** An S1 result does not retain the envelope or authority rule it was resolved under, and S1 keeps no registry of its results, so an existing S1 result cannot be verified against a query. Query-bound selection therefore **constructs** S1 from the query’s configuration; it never accepts an S1 result. Records from undeclared sources or about another subject stay outside the envelope, as in 2.1.
- **Survival.** The produced S4 result is recorded, privately and in process, against the exact package object and query ID, in the same way as the evidence handoff. The record belongs to that result object: a copy, a fabrication, or an S4 result produced through the standalone stage entry points has none.
- **Enforcement.** S5 requires the identical package object (a recompilation of the same source is a different package) and the identical query ID. A missing or different association is a configuration error, never `False`, `Unknown` or patient uncertainty.

The standalone S1–S4 entry points remain for isolated stage testing. Their results are never evaluated by S5.

**Preview.** A nested criterion hole (case 52, 6.1) is outside this boundary.

- **Normal compilation** fails with `UNRESOLVED_AUTHORING_HOLE`.
- **Preview compilation** represents the hole: `establishes` or `refutes` (or both) is a `Decision` hole replacing the whole criterion (first-program contract §2). The hole’s type is the criterion’s result type over the bound candidate `c` (3.1–3.2), and the position fixes the binding.
- **Incomplete contract.** The query’s contract is a distinct `explicit-assertion-v0-incomplete` kind with the complete contract’s validated settings. Each criterion is either `complete` (the same criterion object a complete contract holds) or a `hole`.
- **Pending disjointness.** `disjoint(establishes, refutes)` is `Pending`: not proved, not an overlap, and no value is assumed for the hole.
- **Rejection.** The normal entry points (bound selection, criteria, classification, possible classes and normal execution) reject preview packages, so a hole never becomes `Missing`, `False` or `Unknown`. Preview packages are evaluated only by the preview entry point below.

**Preview evaluation** (cases 50 and 52, 6.1). A dedicated entry point, separate from the normal ones and never loosening them.

- **Input.** An authentic `PreviewPackage` (compiler registry; a `CompiledPackage`, copy or fabrication is rejected), the ID of one of its `EvidenceQuery` declarations, and the same runtime inputs as query-bound selection: subject, raw revisions and retractions, encounter and episode. Any other field (a value set, expansion, rule, envelope, authority rule, criterion, payload, possibility or stage result) is a configuration error.
- **Whole-contract hole** (case 50). No stage runs (`stagesRun` empty): the query’s marker only.
- **Incomplete contract** (case 52). Retrieval, correction authority, value set and admissibility are complete, so S1 is constructed from them and S2–S4 run exactly as in query-bound selection. The S4 result never leaves the entry point, so no foreign, copied or fabricated stage result or possibility can enter; payloads are read only through the evidence handoff (2.8), from each possibility’s own binding.
- **Slots, per possibility.** Eligibility is the S5 table above, unchanged. For an eligible possibility each criterion slot is evaluated on its own: a complete slot gives its 3.4 value and trace, exactly as in S5; a hole slot gives `Marker` with the hole ID and the pointer of its `hole` member, never `True`, `False`, `Unknown`, a finding or a Need. An ineligible possibility is `NotEvaluated` and gets no slot value of either kind. `Evaluated` means the slots were processed, not that patient evidence established anything: with both criteria holed, an eligible possibility is `Evaluated` with two markers and no patient value; the marker values and the incomplete query status keep that distinction (confirmed on review, 2026-10-29).
- **Query level.** The query’s marker is reported whatever the snapshot holds and whatever is eligible: an empty snapshot keeps it. Disjointness stays `Pending`: evaluating the sibling proves nothing. S4 facts (key statuses, dispositions, blockers and findings) are reported unchanged.
- **Not produced.** No classification (3.3), possible classes (3.7), materiality, `Evidence<Boolean>` or Need. The query stays incomplete and publication blocked.
- **A complete query in a preview package** is rejected by this entry point. This is a **scope restriction** of the slice, not a semantic limit (confirmed on review, 2026-10-29): per-record preview of a complete query could be supported without S6; only its final query result needs S6. Until then its per-record S5 values are available only after normal compilation of a hole-free program.
- **Program use.** The raw-input preview boundary (first-program contract section 8) calls this entry point unchanged for a program whose only query is holed. It returns this result with the program preview and passes only the query’s marker to the program evaluator; no per-record value reaches a program output.
- **Complete query in a preview program.** The raw-input preview boundary does not call this entry point for a complete query. It runs the normal pipeline (S1–S4 selection, S5, S6 and the `Evidence<Boolean>` of 5.1) through an internal selection bound to the exact `PreviewPackage` object and query ID; S5 and S6 accept the preview package only with that bound selection. Its result is the query evidence of 5.1, whose trace holds the step A, B and C summaries and the attribution, not per-record `establishes` and `refutes` values. This entry point still rejects a complete query, and `experimentalSelectForQuery` and the other public stages still reject every preview package.
- **Several queries of one preview program** (2026-11-11). Raw-input preview of a `PreviewPackage` with several EvidenceQueries (first-program contract section 8) evaluates each query on its own: a holed query through this entry point, a complete one through the bound pipeline above, each from its own compiled contract and the one captured runtime input. Nothing is shared between queries (no S1, S4, preview or evidence result), and a hole in one query never changes how another is evaluated. This entry point and its results are unchanged.

### 3.6 S5 per-record classification (one possibility)

This section applies the 3.3 table to **one** possibility. It computes no possible classes, materiality or evidence result (4.2), and never combines possibilities.

**Boundary.** The same four inputs as 3.5, with every check of 3.5: an authentic compiled package, a query ID, an S4 result of query-bound selection for exactly that package and query, and one of its own possibilities. The criterion values are computed by 3.5 from the handoff payload; criterion values or results are never accepted from the caller.

**Table** (3.3, unchanged in meaning):

| `establishes` | `refutes` | Classification | Reachable through I1 compiled criteria |
|---|---|---|---|
| True | False | `Supporting` | Yes |
| False | True | `Refuting` | Yes |
| False | False | `NonInformative` | Yes |
| Unknown | Unknown | `Unclassified(causes)` | Yes: both criteria read `c.assertion`, so an absent or malformed field makes both `Unknown` with the same cause |
| Unknown | True or False, or the reverse | `Unclassified(causes)` | No (criteria on different fields are outside I1) |
| True | True | Engine invariant violation: no class, no patient conflict | No: the compiler proves `disjoint(establishes, refutes)` and rejects an overlap (`EXCLUSIVE_BRANCH_OVERLAP`) |

`causes` are the causes of every `Unknown` criterion’s findings, without duplicates, in Stage A order. The findings themselves, with origin and reason, stay in the criterion results; S1 history and S2–S3 eligibility causes stay with the key and the possibility, never in `causes`. `Unknown` is never read as `False`. True/True stops evaluation with an internal invariant failure; in this experimental subset a plain error suffices, since it signals an engine defect, not patient data. (Both decisions confirmed on review, 2026-10-29.)

**Result.** The 3.5 result unchanged (key, revision and digest, S4 disposition, both criterion results with their traces and findings) plus the class. A `NotEvaluated` possibility keeps its reason (`Inadmissible`, `OutOfDomain`, `ExcludedMarker`, `UnknownMarker`) and gets **no** class: it is not `NonInformative` and not `Unclassified`. A `Supporting` possibility of an unresolved key is not made current or selected, and its class alone never establishes the query.

### 3.7 S5 key-level possible classes (one key)

This section makes 4.2 step B executable for **one** key of a query-bound S4 result: the set of classes its possible current record could contribute, and why. It decides no materiality, base cause or evidence result (4.2), chooses no current revision and changes no selection status.

**Boundary.** As 3.5, with a key in place of a possibility: an authentic compiled package, a query ID, an S4 result of query-bound selection for exactly that package and query, and one key object of that result, by identity. The key’s ownership is checked directly, so a key with no possibilities, or only markers, is validated too. Each possibility is classified by 3.6; classifications, criterion values and class sets are never accepted from the caller.

**Contribution of one possibility.** Classes are `Supporting`, `Refuting`, `NonInformative` and `excluded`, in that canonical order. `Unclassified` is an intermediate per-record class, never a possible class.

| Possibility | Contributes | Basis |
|---|---|---|
| Classified `Supporting`, `Refuting` or `NonInformative`, selected or blocked only by history | That class | `Classified` |
| `Unclassified` (assertion absent or malformed) | `Supporting`, `Refuting`, `NonInformative`; **not** `excluded`: only the assertion is unknown, the record’s existence and eligibility are not (case 4) | `Unclassified` |
| Either of the above with blocker `CandidacyUnresolved` | Also `excluded`: the record could be out of domain (confirmed on review) | `CandidacyUnresolved` |
| Either of the above with blocker `AdmissibilityUnresolved` | Also `excluded`: the record could be inadmissible (cases 10, 11) | `AdmissibilityUnresolved` |
| Definitely `Inadmissible`, also beside `CandidacyUnresolved` (2.8) | `excluded` only | `Inadmissible` |
| Out of domain | `excluded` | `OutOfDomain` |
| `excluded` marker | `excluded` | `ExcludedMarker` |
| `unknown` marker | Every class, **including** `excluded`: “possibly a current revision with any content” (2.1), including content out of domain or inadmissible (confirmed on review) | `UnknownMarker` |

`HistoryUnresolved` adds nothing: a key’s alternatives are exactly its represented possibilities, so history uncertainty alone never invents `excluded` (cases 18, 30, 84). Step B’s “rejected” alternative reaches S4 only as an `excluded` or `unknown` marker (2.1 step 7).

**Key.** The possible classes are the union of its possibilities’ contributions, deduplicated, in canonical order. `Retracted` and `NoRecord` keys have no possibilities and no possible classes. The same table applies to every key status. A `Selected` key with a definite class has a singleton set, and so may an `Unresolved` key whose alternatives agree. A singleton never selects a revision or resolves history: the key’s S4 status is reported unchanged. `{Supporting, Refuting}` means either could be current, not that both occurred.

**Explanation.** Per possibility, in S4 order: the S4 possibility unchanged (candidacy and S2 findings, S3 rule outcomes and findings, disposition and blockers), its 3.6 result (classification, both criteria with traces and findings, or `NotEvaluated` with its reason) and its contributions, each with its basis. The key carries its S1 status, inherited S1 causes and defects, S4 status and `unresolvedBy`. S1, S2–S3 and S5 causes therefore stay apart, and each added `excluded` names the uncertainty that added it.

## 4. One strict demonstration policy: `explicit-assertion-v0`

`explicit-assertion-v0` is **one strict demonstration policy**. It is not the default for clinical queries, and other queries may need other, separately specified policies.

**Question it answers:** do the admissible assertions in scope establish a value *without contradiction*? It is not an existence query. It has no authority precedence and no authoritative-assertion exception; those would need a separate policy.

**Selection.** Every admissible candidate counts equally. There is no “latest wins”, no source or author precedence and no frequency weighting.

### 4.1 Gaps and relevance

**Gaps** are:

- every envelope cell whose combined status is not `Complete` (1.5): `InsufficientEvidence`, plus `Invalid` if a malformed statement contributed;
- every current acquisition failure: `Unavailable`;
- every current rejected item, including unattributable retractions: `Invalid`, or `Missing` for an unattributable retraction with absent target fields.

Coverage-cell gaps lie inside the envelope and are always relevant. A failure or rejected item is **irrelevant** only if a stated dimension proves it disjoint from the envelope:

| Dimension | Proves irrelevance when… |
|---|---|
| Record type | Stated and different |
| Subject | Stated and different |
| Sources | Stated and disjoint from the declared source set |
| Value set, episode, encounter | **Never**: an authorized correction may move a record across them |

An unstated dimension proves nothing. Everything not proven irrelevant is relevant, and irrelevant items are traced only.

**Why this is consistent with S1.** Dimensions are key-closed (1.5). A gap proven irrelevant by record type, subject or source therefore contains no occurrence of any key in the envelope. Its content cannot change any S1 result, candidate, admissibility or classification, so it **cannot change the result** (cases 53 and 47).

**Gap relevance boundary** (implemented experimentally; cases 26, 35–49, 53, 55, 135, 136). An entry point separate from resolution decides relevance only.

- **Input.** An authentic `CompiledPackage`, one `EvidenceQuery` ID, and an S4 result that query-bound selection (3.5) produced for exactly that package object and query, **with** the current snapshot: its ID and its coverage, failure and rejected-item statements in the 1.5 format. Selection records those statements, detached, privately against its S4 result, together with the subject and its own S1 result; gap relevance accepts no statement, subject or stage result of its own. A selection made without a snapshot is rejected: no information is never complete coverage. Each statement must be an object with a string `id`, all three lists must be stated (an empty list is allowed), and every list must be a plain JSON value: no sparse slot, extra array member, accessor, symbol key, `undefined`, non-finite number, lone surrogate, non-plain object or cycle (a container that contains itself, directly or indirectly; an object shared by separate branches is not a cycle). This is checked before any canonicalization or deduplication, because serialization is not validation. Anything else is a configuration error.
- **Scope.** Record type, declared sources and correction rule come from the compiled query; the subject from the evaluation. Source disjointness proves irrelevance only under a correction rule that accepts corrections and retractions from the record's own source alone, as `demo-policy/same-source-amend@1` does (1.1, 1.3); under any other rule it proves nothing.
- **Cells.** One per declared source, combined as in 1.5. `Absent` is detected per declared source: no current statement establishes or affects that cell. A missing statement never establishes anything. `Incomplete`, `Unknown` and `Absent` cells are equally relevant gaps (`InsufficientEvidence`), with the original status and the statements behind it kept.
- **Failures and rejected items.**

| Dimension | Verdict | Proves irrelevance |
|---|---|---|
| Record type, subject: stated, equal | `Matches` | No |
| Record type, subject: stated, different | `Differs` | **Yes** |
| Sources: stated, sharing a declared source | `Overlaps` | No |
| Sources: stated, disjoint, same-source correction rule | `Disjoint` | **Yes** |
| Sources: stated, disjoint, another correction rule | `DisjointCorrectionPossible` | No |
| Value set, episode, encounter: stated | `NeverProves` | No |
| Any dimension omitted or `null` | `Unstated` | No |
| Any dimension present but malformed | `Malformed` | No; adds `Invalid` |

  One proving dimension suffices, and every proving dimension is reported. A gap that no dimension proves disjoint stays `Relevant`, with every check recorded. Irrelevant gaps stay in the result.
- **S1's rejected items.** An unattributable retraction (2.1 step 6) is a rejected item with its S1 cause (`Missing` or `Invalid`); its known dimension is its source, so it is relevant. An occurrence S1 could not identify states no dimension (`Invalid`, relevant). S1 correction-history defects and proven boundary rejections are **not** gaps.
- **Identity.** A statement's identity is (list, original `id`, SHA-256 of its RFC 8785 bytes). A gap's identity is structured: a coverage cell by source; a stated failure or rejected item by its statement identity; an S1 unattributable retraction by its `RetractionRef`; an unidentified occurrence by kind and input position. Each identity has a collision-safe key (its own RFC 8785 bytes) and a separate display label (`cell:s1`, `f1`, `f1#<digest>` when another statement shares the `id`, `s2:x60`). Labels may coincide (a failure named `cell:s1`); keys never do.
- **Output.** Cells, gaps (cells, then failures, then rejected items; label, then key, within each), the relevant and irrelevant identity sets, every received statement with currency and malformed members, the not-current references and the coverage diagnostics. Detached and deep-frozen. No base result, materiality, final cause set, `Evidence<Boolean>` or Need. A relevant gap is not itself `Missing` or `Conflicting`.

**Clarifications** (the contract did not settle these; each is the smallest choice that never makes a gap irrelevant without proof). Reviewed 2026-10-31: 1–3 and 6–8 accepted for this experimental contract, subject to the input validation above; 4 accepted with unambiguous identities; 5 revised as below.

1. **Structure versus content.** A statement that is not an object or has no string `id` is a configuration error (it has no identity to trace). Malformed content (status, outcome, attempt, reason, a dimension, `appliesTo`) is kept and judged.
2. **Malformed failures and rejected items** stay gaps; a malformed member counts as unstated and adds `Invalid`, as a malformed coverage statement does.
3. **Unreadable currency.** A statement whose `appliesTo.snapshot` is absent or malformed is treated as current and malformed, never dropped.
4. **Duplicate statement IDs.** Identical statements (RFC 8785 bytes) merge, with an occurrence count; statements sharing an `id` with different content are all kept, each with its own digest in its identity, as payload variants are. Input order never chooses.
5. **Unrecognized members are rejected** (revised on review): any member outside the 1.5 format, including one inside `appliesTo`, makes the statement malformed (a coverage statement then counts as `Unknown` for every cell it might affect; a failure or rejected item adds `Invalid`). Ignoring an unrecognized scope restriction on a `Complete` attestation could accept a broader completeness claim than intended. The format's own metadata members `attestedBy`, `attempt` and `reason` are non-semantic; no other member is designated metadata yet.
6. **Unidentified occurrences** state no dimension; their reference is positional (`unidentified:<kind>#<input index>`) because they have no identity. Their relevance does not depend on order.
7. **Missing-target attestation** (2.1). A contradictory attestation is traced when a current, fully scoped `Complete` statement claims a cell whose source has a key with a `CorrectionTargetAbsent` or `RetractionTargetAbsent` defect, active or historical. The cell's status is unchanged.
8. **Source disjointness and correction rules** as stated under Scope above.

Occurrences that *are* envelope content but cross a boundary are handled separately by S1. A correction or retraction naming another key, or one targeting a revision of another subject or type, is rejected without changing its target (steps 3 and 6). An out-of-envelope revision of an enveloped key is ignored (step 2). A proven boundary attempt therefore never changes its valid target, whether it arrives through a relevant gap or is present from the start (pairs 64/20, 64/21, 1/22, 1/63, 53/54). Undeterminable identity, target or authority stays unresolved and goes through materiality (cases 18, 58, 65).

### 4.2 Resolution

*S* and *R* are the `Supporting` and `Refuting` revisions among `selected`, and *G* is the set of relevant gaps. **Unresolved records** are the S4 `unresolved` keys plus any selected key classified `Unclassified`.

**Step A — base result.** Unresolved records are excluded from *S* and *R*, but they count as seen.

1. *S* and *R* both nonempty: `Unresolved{Conflicting}`.
2. *S* nonempty, *R* empty, *G* empty: `Known(true, S)`.
3. *R* nonempty, *S* empty, *G* empty: `Known(false, R)`.
4. Exactly one of *S*, *R* nonempty, and *G* nonempty: `Unresolved` (causes from step C).
5. *S* and *R* both empty: `Unresolved`, with base causes:
   - `Missing` if no in-domain record was seen at all: no current or possible-current revision in domain. This covers an empty snapshot, everything retracted and everything corrected out of domain.
   - `Inadmissible` if an inadmissible candidate was seen.
   - `InsufficientEvidence` if a non-informative record was seen, or an unresolved record that could only be non-informative or excluded.

**Step B — unresolved records.** A record *u*’s possible classes are:

- `excluded`, if a possible current is out of domain, inadmissible, rejected or `excluded`;
- the S5 class of each possible current that could be selected;
- every class, if any possible current is `unknown` or `Unclassified`.

| Base result | *u* is material when its possible classes include… | Effect |
|---|---|---|
| `Known(true)` | `Refuting` | Result becomes `Unresolved` |
| `Known(false)` | `Supporting` | Result becomes `Unresolved` |
| `Unresolved` (including `Conflicting`) | `Supporting` or `Refuting` | Stays `Unresolved`; *u*’s causes added |

**Step C — causes.** An `Unresolved` result’s cause set is the union of:

- the base causes;
- every relevant gap’s causes;
- every material *u*’s origin causes, attributed to its record and stage. These are its S1 causes plus the S2, S3 and S5 causes of each of its possible current revisions or variants.

An established conflict stays `Conflicting`, with the other causes added. Immaterial records and irrelevant gaps add nothing and stay in the trace.

**Why symmetric.** An unread relevant source could hold the opposing assertion and turn either result into `Conflicting`. So a relevant gap blocks both `Known(true)` and `Known(false)`. Stage A §4.2’s statement about positive existence describes existence queries and is not used here. For negatives, this policy requires an explicit `Refuting` record **and** no relevant gap, which is within §4.2’s requirement of sufficient coverage or an authorized explicit negative.

Consequence: a `Known` result requires every declared source’s cell to be `Complete` and no relevant failure or rejected item.

**Step A boundary** (implemented experimentally; the `rule` facts and `query`-origin attributions of the evaluation fixtures, and cases 137–141). A separate entry point computes the **base result** only. It is intermediate: step B (materiality) and step C (cause union and attribution) have not run, so it is never an `Evidence<Boolean>`.

- **Input.** As gap relevance (4.1): an authentic `CompiledPackage`, one `EvidenceQuery` ID, and an S4 result of query-bound selection for exactly that package object and query, made with a snapshot. Classifications (3.6), possible classes (3.7) and gap relevance (4.1) are computed internally from that S4 result. No classification, gap decision, payload or query setting is accepted from the caller. Preview packages are rejected.
- **Rules.** *S* and *R* are the selected keys' `Supporting` and `Refuting` current revisions (exact revision and variant identity); *G* is the relevant gaps of the same evaluation. Rule 1 (`Conflicting`, reason `AssertionConflict`, with *S* ∪ *R*), rule 2 (`Known(true)`, provisional), rule 3 (`Known(false)`, provisional), rule 4 (`Unresolved`, **no** base cause: its causes come only from step C), rule 5 (below). Repeated consistent assertions keep every distinct reference; nothing is counted or weighted.
- **Rule 5 decision table.** Per S4 key; the three columns decide `Missing` (`NoInDomainRecord`: no key in the first column), `Inadmissible` (`InadmissibleSeen`) and `InsufficientEvidence` (`NonInformativeSeen`).

| S4 key | In-domain record seen | Inadmissible candidate seen | Non-informative seen | Source |
|---|---|---|---|---|
| `Selected`, `Supporting` / `Refuting` | (in *S* / *R*; rule 5 does not apply) | | | 4.2 |
| `Selected`, `NonInformative` | Yes | No | Yes | Case 6 |
| `Selected`, `Unclassified` (an unresolved record) | Yes | No | No: possible classes {`Supporting`, `Refuting`, `NonInformative`} | 3.7, case 4 |
| `Inadmissible` (current, in domain) | Yes | **Yes** | No | Cases 9, 25 |
| `Unresolved`, S2 key candidate (some possibility could be in domain: in domain, candidacy unresolved, or an `unknown` marker, 2.3) | Yes | No: an inadmissible possibility of an unresolved key adds `excluded`, not a base `Inadmissible` | Yes exactly when its possible classes ⊆ {`NonInformative`, `excluded`} (also {`excluded`} alone) | 2.3; case 13 (unresolved candidacy: no `Missing`); cases 27, 28, 104; case 127 shape |
| `Unresolved`, not a candidate (every possible current out of domain or `excluded`) | No | No | No: not seen | 7.5 ("a key whose every possible current is out of domain": unchanged result), case 33 |
| `Unresolved` by `CandidacyUnresolved` only, current revision `Inadmissible` (2.8, case 125 r6) | Yes: potentially in domain | No: not a confirmed in-domain inadmissible candidate | Yes: possible classes {`excluded`} | As the row above, an unresolved candidate (decided on review, 2026-11-02; case 141) |
| `OutOfDomain` (including corrected out of domain), `Retracted`, `NoRecord` | No | No | No | Cases 5, 24, 32 |

  `possibleClasses` are read only for these seen-record conditions; no materiality is decided. Unresolved keys and selected `Unclassified` records never enter *S* or *R*.
- **Unresolved candidacy beside inadmissibility** (decided on review, 2026-11-02). The record is an unresolved candidate like any other, with no exception: potentially in domain, so no `Missing`; not a confirmed in-domain inadmissible candidate, so no base `Inadmissible`; possible classes {`excluded`}, so `InsufficientEvidence`. Its candidacy uncertainty and definite mismatch stay visible (S4 blockers, its own role in the base trace). Beside a `Supporting` or `Refuting` record it cannot oppose the base, since it can only be excluded. An `unknown` marker likewise counts as potentially in domain and prevents a base `Missing`; the uncertainty behind it keeps its own cause and attribution.
- **Output.** A base-stage discriminator, the rule, the provisional base (`Known(value)` or `Unresolved`), *S* and *R* in `RevisionRef`-then-digest order, the base causes only (never gap causes), the relevant and irrelevant gap references (collision-safe identities, 4.1), and per key: S4 status, S2 key candidacy, role, the selected revision or the possible classes read, and the three rule 5 columns. Detached and deep-frozen. No materiality, final cause set, attribution, `Evidence<Boolean>` or Need.

**Step B boundary** (implemented experimentally; the `material` facts of cases 4, 10, 11 and 55a, and cases 142–144). A separate entry point computes step A internally and then decides materiality only. It is intermediate: step C (the cause union and attribution) has not run, so it is never an `Evidence<Boolean>`.

- **Input.** As step A: an authentic `CompiledPackage`, one `EvidenceQuery` ID and an S4 result of query-bound selection for exactly that package object and query, made with a snapshot. The base result, possible classes and gaps are computed internally; no base, materiality decision, classification, possible class, gap, payload or query setting is accepted. Preview packages are rejected.
- **Unresolved records.** Each S4 `Unresolved` key and each selected key classified `Unclassified`, with the possible classes of 3.7 as step A read them. Nothing is reclassified and no history is reinterpreted.
- **Table, fixed by the original step A base.**

| Original step A base | Row | A record is material when its possible classes include | After step B |
|---|---|---|---|
| `Known(true)` | `KnownTrue` | `Refuting` | `Unresolved` if any record is material, else `Known(true)` |
| `Known(false)` | `KnownFalse` | `Supporting` | `Unresolved` if any record is material, else `Known(false)` |
| `Unresolved` (rules 1, 4, 5; including an established conflict) | `Unresolved` | `Supporting` or `Refuting` | `Unresolved` |

- **Original-base rule.** The row is chosen once from the step A base and every record is judged against it. A record that demotes `Known(true)` does not make the next record judged against `Unresolved`: a record that could only support stays immaterial under `Known(true)` whatever order records are considered in (cases 142, 143). Otherwise input or key order would change materiality and, later, cause attribution.
- **Never.** No record promotes an `Unresolved` base to `Known`, flips `Known(true)` to `Known(false)` or the reverse, or removes an established conflict. `NonInformative` and `excluded` never make a record material by themselves; an `excluded`-only record (including unresolved candidacy beside inadmissibility) is immaterial. A base made `Unresolved` by a relevant gap (rule 4) uses the `Unresolved` row; gaps are not reinterpreted and their causes are not copied.
- **Output.** A step B discriminator, the original step A result unchanged, the row and its opposing classes, one entry per unresolved record (structured `RecordKey`, kind, S4 status, step A role, possible classes, material, the classes satisfying the row, and for an immaterial record the reason `NoRefutingPossibility`, `NoSupportingPossibility` or `NoSupportingOrRefutingPossibility`), the material and immaterial keys in `RecordKey` order, the provisional status after step B, and what has not run. Detached and deep-frozen. No cause union, attribution, `Evidence<Boolean>`, `candidateEvidenceIds` or Need.

**Step C boundary** (implemented experimentally; the `causeAttribution` and `causes` of every `Unresolved` evaluation fixture). A separate entry point computes steps A and B internally and then the cause union and its attribution. It is intermediate: it is never an `Evidence<Boolean>`, lists no `candidateEvidenceIds` and emits no Need.

- **Input.** As steps A and B: an authentic `CompiledPackage`, one `EvidenceQuery` ID and an S4 result of query-bound selection for exactly that package object and query, made with a snapshot. No materiality decision, cause, base or stage result, snapshot or query setting is accepted. Preview packages are rejected.
- **Applicability.** Exactly when the status after step B is `Unresolved`. A status still `Known` after step B has no cause aggregation (`NotApplicable`, no causes): agreeing uncertainty and irrelevant gaps add nothing to it. Step C never changes the step B status and never recomputes materiality.
- **Sources.** The union of: (1) the step A base causes, origin `query`, stage `S6` (rule 1 with *S* ∪ *R* as `refs`; `InadmissibleSeen` and `NonInformativeSeen` with the keys seen); (2) every finding of every relevant gap (4.1), stage `coverage` for a coverage cell and `gap` for a failure or rejected item, including S1's unidentified occurrences and unattributable retractions; (3) for every **material** record (step B), its key's active S1 defects (stage `S1`, origin the key) and, for **each** of its possible current revisions or variants checked by S2 (out of domain, `excluded` and `unknown` carry none), its S2 findings, its S3 findings (record findings on the revision; context findings on `context.<binding>` with the revision in `refs`), including findings retained beside a definite mismatch (2.7; confirmed on review, 2026-11-02: they explain the material key's uncertainty, and an attributed problem does not by itself need correction), and the findings of each `Unknown` S5 criterion. Materiality is decided per record: attribution is not restricted to the possibility or class that satisfied the step B row.
- **Never added.** Immaterial records, irrelevant gaps, historical (resolved) S1 defects, and the definite mismatch of an inadmissible possibility, which is never a cause. A cause is never replaced by a generic `Missing` or `Invalid`, and an established `Conflicting` stays beside every other cause.
- **Attribution entry.** Cause, stage, reason, structured origin (`query`; `record`: the `RecordKey` with the defect's subject and involved revisions; `revision`: the exact `NodeRef`, digest included for a variant; `context`: the binding; `gap`: the collision-safe gap identity of 4.1), and, where they apply, `refs` (`NodeRef` order) and `keys` (`RecordKey` order). Its identity is the RFC 8785 bytes of those fields. Its label (README notation) is derived from the origin, or is the gap's own label, and is for display only: two entries may share a label.
- **Deduplication.** Only entries with identical identity merge. The one deliberate grouping is a context finding: one entry per binding, cause and reason, with every affected revision in `refs`. `refs` are sorted and deduplicated, and come from material keys only. This is the fixtures' form (cases 12, 102, 103, 113), each of which has one affected revision; grouping several revisions in one entry is covered by unit tests only (confirmed on review, 2026-11-02). The cause set is the distinct causes of all entries, in Stage A order (5.3); a cause reached from several origins appears once, with each origin kept as its own entry.
- **Order.** Cause (5.3), then label by code point, then reason, then identity bytes (a deterministic tie-break between entries whose labels coincide). Input order, key order and evaluation order have no effect.
- **Fixture projection.** An entry projects to the README's `{cause, origin, stage, reason, refs?}` as label, `refs` as labels; `keys` is not part of the fixture format. The projection of every `Unresolved` evaluation fixture's result equals its `causeAttribution` as a set, and its cause set equals `evidence.causes`. These comparisons cover only the projected fields: structured origins, `keys` and `id` are checked by unit tests, not by fixtures.
- **Known S1 limitation, reproduced.** Step C attributes exactly S1's active defects. With retraction authority missing on one of two heads, EA-083 (a fork recorded at step 5) is `Missing` and `Conflicting`, while EA-092 (the fork suppressed by a now-historical conflict, so the step 7 fallback does not apply) is `Missing` only, with the same possible currents (README "Fork fallback"). Both fixtures state these results, so they are reproduced exactly. Whether EA-092 should also be `Conflicting` is an open S1 question, not a step C question: answering it needs a rule for whether an active defect explains several heads, which this revision does not define. Matching EA-083 and EA-092 shows only that step C reports the current S1 contract faithfully, **not** that S1 captures every underlying conflict. This must be settled before any behavior driven by causes, such as acquisition or conflict resolution.
- **Output.** A step C discriminator, the step B result unchanged (with step A inside it), the status after step B, whether aggregation applies, the cause set, the attribution entries, and what has not run (`Evidence`, `CandidateEvidenceIds`, `Needs`). Detached and deep-frozen.

**Determinism.** Every rule reads sets keyed by identity, classifications, cell statuses and stated gap dimensions. No rule reads input order or revision-ID order. Section 7.4 lists the invariance checks.

### 4.3 Cases the policy answers

| Situation | Result |
|---|---|
| One supporting assertion, no relevant gap | `Known(true)` |
| One explicit negative, no relevant gap | `Known(false)` |
| Repeated consistent assertions | `Known` with every distinct ID; count adds no weight |
| Contradictory admissible assertions | `Unresolved{Conflicting}` plus other relevant causes |
| No supporting or refuting assertion, even with `Complete` coverage | `Unresolved` (rule 5), never `false` |
| Material unresolved record (including malformed history) | `Unresolved` with its origin causes |
| Relevant gap | Blocks either `Known` result |
| Proven-irrelevant gap or out-of-envelope item | No effect |

**Unsupported by this policy** (rejected at compile time if requested): temporal windows and freshness; latest selection; source or authority tiers; decisive authoritative assertions; provider precedence requests (§4.4); tie rules; counts over multiple assertions; scoped absence from coverage; cross-source corrections; subject or record-type moves; terminology mapping beyond the pinned expansion; partial dates; pairing; related subjects; model-extracted observations.

## 5. Typed outputs and traces

### 5.1 `Evidence<Boolean>` (Stage A §4.1, unchanged)

`Known(value, supportingEvidenceIds, provenance) | Unresolved(causes, candidateEvidenceIds)`. No new cause is introduced.

- `supportingEvidenceIds` is *S* for `Known(true)` and *R* for `Known(false)`.
- `candidateEvidenceIds` is the set of every current or possible-current revision or variant ID, of every key seen in S2–S4 (selected, unresolved or inadmissible), whose candidacy is in domain or unresolved. Markers `excluded` and `unknown`, out-of-domain revisions and retracted keys are not listed. Each cause is attributed in the trace to its origin: a revision, key, cell, failure, rejected item or context input, together with the stage and reason. The trace records:

- the envelope, retrieve parameters and pinned versions;
- per key: nodes, edges and their classification, rejections, heads, additions and the S1 result;
- per revision: candidacy, admissibility and reasons, selection, criterion values with sub-expressions, classification, possible classes and materiality;
- per cell: contributing statements, combined status and contradiction diagnostics;
- every failure and rejected item, with its relevance decision and the proving dimension;
- the rule applied.

**Query evidence boundary** (implemented experimentally; the `evidence` of every evaluation fixture and cases 145–148). A separate entry point computes step C (with steps A and B) and assembles the final `Evidence<Boolean>`. It emits no Need, runs no predicate projection (5.2) and executes no program.

- **Input.** As steps A–C: an authentic `CompiledPackage`, one `EvidenceQuery` ID and an S4 result of query-bound selection for exactly that package object and query, made with a snapshot. No status, cause, attribution, supporting or candidate reference, stage result, snapshot or query setting is accepted. Preview packages are rejected.
- **Owners.**

| Field | Owner |
|---|---|
| Status and value | Step C's status, which is step B's, unchanged |
| `supportingEvidenceIds` (`Known`) | Step A's *S* (`true`) or *R* (`false`): definitely selected revisions only, never a possible one |
| `provenance` (`Known`) | The evaluation's own S1 result: the occurrences of each supporting revision (decided on review, below) |
| `causes` (`Unresolved`) | Step C's cause set, unchanged; its attribution stays in the trace |
| `candidateEvidenceIds` (`Unresolved`) | The membership rule below, over the S4 keys; independent of materiality, classification, admissibility and causes |

- **Candidate membership.** For each S4 key that is `Selected`, `Unresolved` or `Inadmissible`, each node possibility (the current revision, or each possible current revision or variant) whose S2 candidacy is `InDomain` or `Unresolved`. Excluded: `excluded` and `unknown` markers (not identities), out-of-domain possibilities (also within an unresolved key), `OutOfDomain`, `Retracted` and no-record keys, superseded revisions that are no longer possible current, and S1-unidentified occurrences (no identity; their effect is an `Invalid` gap).
- **Identity, order, deduplication.** References are `NodeRef`s: `RevisionRef`, plus the digest for a variant of a conflicted revision. Lists are in 5.3 order (by `source`, `localId`, `revision`, then digest, as a tuple, never by display string) and deduplicated by that structured identity. The fixture string is a projection for display and comparison; it is not unique for every valid identity (`s1`/`a@1`@`1` and `s1`/`a`@`1@1` both display as `s1/a@1@1`), so nothing is keyed by it.
- **Invariants, never repaired.** A `Known` status with no supporting reference on its side, or with references on both sides, and an `Unresolved` status without a cause, are engine defects (errors), never patched with a default cause or reference. Every context binding marked unknown carries at least one cause, so the second cannot arise from valid input.
- **`provenance`** (decided on review, 2026-11-02). Stage A §4.1 lists `provenance` on `Known` without a shape, and the fixture format omits it. For each supporting reference, the distinct acquisition provenance values S1 retained for its occurrences (1.2; RFC 8785 equality), in 5.3 occurrence order. Identical duplicate occurrences add nothing; occurrences differing only in provenance keep both (case 59). An occurrence without provenance contributes an explicit `null`: it is never dropped or manufactured. S1 retains an absent `provenance` and an explicit `null` alike as `null`, so the two are not distinguished. Provenance describes where the supporting evidence came from; the reasoning that produced the result is in the trace, not here.
- **Executor input.** The isolated executor (first-program contract, I2) takes `SuppliedEvidence` with string IDs in fixture notation and validates them against that notation. That API is unchanged. For a program with exactly one complete query, the raw-input execution boundary (first-program contract section 8) passes this result to the same evaluator with structured references, compared by their 5.3 tuple and never by display string; no string conversion or token is used.
- **Several queries of one program** (2026-11-09). Raw-input execution of a program with several complete queries (first-program contract section 8) calls this boundary once per query, each with its own query-bound selection made from that query’s own contract and the one shared runtime input and snapshot. No S1, S4 or evidence result is shared between queries, even with the same value-set pin, and each result keeps its own evidence, provenance and S6 trace. A gap statement is judged by each query’s own S6 against that query’s scope. Results are combined only by the program’s expressions (5.2 and the I2 evaluator), never pooled here.
- **Known S1 limitation.** The result reports the current S1 contract (EA-083/EA-092, 4.2 "Step C boundary"). It does not show that S1 captures every underlying conflict, so it must not drive acquisition or conflict resolution until that is settled.
- **Output.** A discriminator, the evidence, the step C result unchanged as the S6 trace (step B, step A and the attribution inside), and what has not run (`Needs`, `PredicateProjection`, `ProgramExecution`). Detached and deep-frozen.

### 5.2 Projection to `Decision` (S7)

| `Evidence<Boolean>` | `Decision` |
|---|---|
| `Known(true, ids, prov)` | `True`, supported by `ids` |
| `Known(false, ids, prov)` | `False`, supported by `ids` |
| `Unresolved(causes, ids)` | `Unknown(causes)`, with `ids` and the same attribution |

`p = evidenceValue(ref q)` adds and removes nothing. Composition such as `finding = all(A, p)` keeps `p`’s value, causes and trace (§4.3; minimal model §6.1).

**Query decision boundary** (implemented experimentally; the `decision` of every evaluation fixture). A separate entry point computes one query's final evidence (5.1) and projects it to `Decision`. It emits no Need, evaluates no program expression or graph and runs no preview.

- **Input.** As 5.1: an authentic `CompiledPackage`, one `EvidenceQuery` ID and an S4 result of query-bound selection for exactly that package object and query, made with a snapshot. No evidence, decision, cause, stage result, snapshot or query setting is accepted. Preview packages are rejected.
- **Projection.** The table above, applied to the status, value and causes only: `Known(true)` → `True`, `Known(false)` → `False`, `Unresolved(causes)` → `Unknown(causes)`, the causes unchanged and in their 5.3 order. Supporting and candidate references, provenance and attribution are never read to decide it. `Unknown` is never turned into `False`, and no cause (such as `Missing`) is added as a fallback.
- **Representation.** The isolated executor's `Decision` value (`{value: 'True' | 'False'}` or `{value: 'Unknown', causes}`), produced by the same pure projection its `evidenceValue` uses. The references that support or are candidates for the decision stay in the retained evidence; they are not copied.
- **Output.** A discriminator, the package, query and snapshot, the `Decision`, the 5.1 query-evidence result unchanged (with its S6 trace), and what has not run (`Needs`, `ProgramExecution`). Detached and deep-frozen.
- **Not here.** Program-level predicates, `all`, Findings and graph execution; Needs; preview evidence. Program execution over computed evidence is the separate raw-input execution boundary (first-program contract section 8), a bounded I6 slice. The EA-083/EA-092 S1 limitation (5.1) applies unchanged.

### 5.3 Canonical ordering (representation only)

These orderings exist only so expected traces and lists compare byte-for-byte. They never influence candidacy, selection, classification or resolution, and no variant is ever preferred because of its digest or lexical position.

| Item | Order |
|---|---|
| `RecordKey` | `(source, localId)`, by Unicode code point |
| `RevisionRef` | `(source, localId, revision)`, by code point. Revision order is **not** recency |
| Payload variants | `RevisionRef#digest` (1.2), ordered by `RevisionRef` then digest |
| Occurrences within a variant | By `provenance.acquisition`, then `provenance.sourceRecordRef`, by code point |
| Causes | Stage A §4.1 order: `Missing`, `Conflicting`, `Unavailable`, `Invalid`, `Inadmissible`, `InsufficientEvidence` |
| Attribution entries | By cause order, then origin reference, then reason |
| Gaps | Coverage cells (by source), then failures (by `id`), then rejected items (by `id`) |
| Trace records | By stage (S1–S7), then by key or revision reference |

## 6. Authoring holes versus patient uncertainty

### 6.1 By boundary

| Situation | S1–S2 | S3–S4 | S5 | S6–S7 | Preview | Need | Publication |
|---|---|---|---|---|---|---|---|
| Complete contract, missing patient evidence | Run | Run | Run | `Unresolved` → `Unknown` | Normal result | Yes, when material | Allowed |
| Whole-contract hole | — | — | — | Marker on `q` and dependents; independent outputs computed | Marker | None | Blocked |
| Nested criterion hole | Run | Run | `refutes` runs; `establishes` gives a marker | Marker, not `Unresolved` | S1–S4 and `refutes` traces inspectable | None | Blocked |
| Nested policy hole (e.g. the `episode` rule) | Run | Marker from S3 | Marker | Marker | S1–S2 traces inspectable | None | Blocked |
| Invalid binding or unsupported expression | — | — | — | — | No preview; located diagnostic | None | Blocked |

Holes propagate to dependents only (Stage A §2.3), and markers name their hole IDs. A partly authored query never reports patient uncertainty for its undefined part. A hole never becomes a Need or a provider-facing field.

### 6.2 Needs

**Identity.** The evidence Need for an `Unresolved` complete query has the key (query ID, contract digest, subject, episode binding, and the encounter binding iff the contract’s encounter rule is same-encounter). For a same-encounter contract, as in this example, the encounter binding is the anchor. An episode-only contract (2.4) has one Need per episode: its key has no encounter member at all, never a `null` or placeholder (D-R7-2(b), R7; R8a). The contract digest covers the envelope, declared sources, value-set version, authority rule, admissibility rules, criteria and policy version. The cause is **not** part of the key.

Causes, contributing records, gap diagnostics and the orchestrator’s recorded attempts and outcomes are the Need’s evolving state (Stage A §7). Attempt history from superseded snapshots stays in that state.

**Separate obligations exist only for a different fulfillment requirement.** The explicit example is conflict: a further assessment can never remove an established conflict under this policy, so fulfillment needs an authorized correction or retraction of an existing record. That is a `ResolveConflict` obligation (Need key + kind). `CorrectRecord` (Need key + kind + `RecordKey`) is emitted for each material unresolved record whose attributed causes include one from that record’s own data or history. That means an S1 cause, or `FieldAbsent`, `FieldMalformed` or `CodeMalformed` on one of its revisions. It is *not* emitted for `TerminologyUnavailable`, `ContextUnknown`, an inadmissible record or a gap. Its fulfillment validation (`fulfilled_by`, §7) remains **deferred**: cases below verify only that it is emitted.

**Unresolved scope.** Only bindings present in the key can defer. If a key binding is unresolved, as with a context episode `Unknown(Conflicting)`, no evidence Need is emitted. Under an episode-only contract the context encounter is not read, so an unknown encounter never defers the Need; a malformed `Known` context encounter is still an invalid configuration (D-R7-3(ii), R7; R8a). The scope’s source declaration emits its own Need, linked through the trace.

**Dependent obligations under an unresolved scope.** Every obligation is keyed by an evidence Need (`ResolveConflict` and `CorrectRecord` above). While a key binding is unresolved, that Need cannot be identified, so no dependent obligation is emitted either, even for a material record whose own data is defective. Nothing is lost:

1. The record’s defect and the context’s causes stay attributed in the result and the trace.
2. The binding is resolved through the Need of the scope’s source declaration.
3. Each outcome creates a new evaluation revision, which reevaluates the query.
4. If the record’s defect is still material and an evidence Need now exists, that revision emits the `CorrectRecord` (or `ResolveConflict`) obligation under the Need’s key.

There is no separate correction obligation for an unidentifiable Need (case 113).

**Implementation status.** Mostly not implemented. Two sub-slices of I7 exist experimentally: the Need key (contract digest and structured key) and, for one explicitly requested complete query, current Need existence and deferral (no obligations, lifecycle or program-level materiality). The first-program contract plans the rest as increment I7 (section 8, “Needs generation (I7)”), which takes its acceptance from this section, 6.1, 6.3 and the acceptance cases unchanged, and lists the parts left unspecified here.

**Ownership.** The core emits Needs only where backward dependency tracing shows materiality (§4.3, §7). The orchestrator chooses the fulfiller, dispatches it, retries, enforces deadlines and records outcomes, and each outcome creates a new evaluation revision.

### 6.3 Reevaluation sequence

K1 = (`q.demo`, d1, P1, E1, N1).

| Revision | Snapshot | Result | K1 state | Other |
|---|---|---|---|---|
| 1 | snap-1: no records; no coverage statement | `Unresolved{Missing, InsufficientEvidence}` | Opened | — |
| 2 | snap-2 supersedes snap-1: failure f1 (attempt a1, DemoAssessment, P1, s2); still no statement | `Unresolved{Missing, Unavailable, InsufficientEvidence}` | **Same K1**; attempts [a1 Failed] | — |
| 3 | snap-3 supersedes snap-2: a2 succeeds; s1/r1 `Affirmed`, s2/r2 `Denied`; `Complete {s1, s2}`; f1 not listed | `Unresolved{Conflicting}` | **Same K1**; attempts [a1 Failed (history), a2 Succeeded] | `ResolveConflict` opened [s1/r1@1, s2/r2@1] |
| 4 | snap-4: authorized retraction of s2/r2@1 | `Known(true, [s1/r1@1])` | Satisfied | `ResolveConflict` satisfied |
| 5 | Package revised: contract digest d2 | Reevaluated | K1 not reused | A new Need would have key K2 = (`q.demo`, d2, P1, E1, N1) |
| 6 | Encounter N2 under d2 | — | — | Key K3 = (`q.demo`, d2, P1, E1, N2) |

## 7. Fixture format, traces and acceptance cases

### 7.1 Minimal fixture format (proposed notation, not a schema)

The machine-readable, fully expanded fixtures for every case below are in [conformance/explicit-assertion-v0/](conformance/explicit-assertion-v0/README.md). This section shows the notation they use.

```jsonc
// Query contract
{
  "id": "q.demo", "kind": "EvidenceQuery", "output": "Evidence<Boolean>",
  "contract": {
    "retrieve":    { "type": "demo-model/DemoAssessment@0.1", "sources": ["s1", "s2"],
                     "valueSet": "demo-vs/item-x@1" },
    "corrections": { "authority": "demo-policy/same-source-amend@1" },
    "admissible": {
      "episode":   { "eq": [{ "field": ["c", "episode"] },   { "ref": "ctx.episode" }] },
      "encounter": { "eq": [{ "field": ["c", "encounter"] }, { "ref": "ctx.encounter" }] },
      "assertionKind": { "in": ["ClinicianDocumented", "PatientReport"] }
    },
    "policy":      "explicit-assertion-v0",
    "establishes": { "eq": [{ "field": ["c", "assertion"] }, { "enum": "AssertionValue.Affirmed" }] },
    "refutes":     { "eq": [{ "field": ["c", "assertion"] }, { "enum": "AssertionValue.Denied" }] },
    "obligations": [{ "disjoint": ["establishes", "refutes"] }]
  }
}
{ "id": "p.demo", "kind": "Predicate", "expr": { "evidenceValue": { "ref": "q.demo" } } }

// Snapshot fixture
{
  "snapshot": "snap-1", "supersedesSnapshot": null,
  "context": { "subject": "P1", "episode": { "known": "E1" }, "encounter": { "known": "N1" },
               "clock": "2026-01-01T00:00:00Z", "mode": "nonclinical" },
  "records": [{
    "key": { "source": "s1", "localId": "r1" }, "revision": "1",
    "recordType": "demo-model/DemoAssessment@0.1", "subject": "P1",
    "episode": "E1", "encounter": "N1",
    "concept": { "system": "demo-cs", "code": "item-x" },
    "assertion": "Affirmed", "assertionKind": "ClinicianDocumented",
    "author": { "actor": "u1", "permissions": [] },
    "provenance": { "acquisition": "a0" }
    // optional: "supersedes": { "source": "s1", "localId": "r1", "revision": "0" }
  }],
  "retractions": [],   // { "id", "key", "target": RevisionRef, "author", "provenance" }
  "coverage": [{ "id": "cov-all", "appliesTo": { "snapshot": "snap-1" },
                 "recordType": "demo-model/DemoAssessment@0.1", "subject": "P1",
                 "sources": ["s1", "s2"], "status": "Complete", "attestedBy": "demo-adapter@1" }],
  "failures": [],      // { "id", "attempt", "appliesTo", "outcome", ...stated dimensions }
  "rejectedItems": []  // { "id", "appliesTo", "reason", ...stated dimensions }
}
// Context unknowns: "episode": { "unknown": ["Conflicting"] }
```

Shorthand in the tables: `s1/r1@2` is `RevisionRef(s1, r1, 2)`. `+amend` means `permissions: ["demo.permission.amend-record"]`; `perm: []` means `Present({})`; `perm omitted` means `Absent`.

### 7.2 Fixture defaults (D0)

Unless a case says otherwise:

- the query and contract are as in 7.1 (digest d1);
- the context is P1/E1/N1, known, nonclinical, snapshot `snap-1`;
- coverage is **exactly** `cov-all` (`Complete`, DemoAssessment, P1, {s1, s2});
- there are no failures, rejected items or retractions;
- each listed record has source s1, revision `1`, type DemoAssessment, subject P1, E1/N1, concept `demo-cs#item-x`, `ClinicianDocumented`, `perm: []` and no `supersedes`;
- K1 = (`q.demo`, d1, P1, E1, N1).

Coverage-group cases (C) **replace** the coverage list entirely; they never add to `cov-all`.

### 7.3 Manual traces

**Trace A — authorized correction plus an immaterial unresolved record (case 16 variant).**

Records:

| Record | Contents |
|---|---|
| s1/r1@1 | `Denied` |
| s1/r1@2 | `Affirmed`, supersedes s1/r1@1, `+amend` |
| s1/r4@1 | `Affirmed`, encounter omitted |

| Stage | Result |
|---|---|
| S1 | r1: one edge, valid, so `Current(@2)` with @1 superseded. r4: `Current(@1)` |
| S2 | Both in domain |
| S3 | r1@2 `Admissible`; r4@1 `UnresolvedAdmissibility(Missing)` |
| S4 | `selected` {r1}; `unresolved` {r4} |
| S5 | r1 Supporting; r4 possible {excluded, Supporting} |
| S6 | Cells s1 and s2 `Complete`; *G* = ∅. Rule 2 gives `Known(true, [s1/r1@2])`. r4 is immaterial |
| S7 | `True` |

**Trace B — cycle (case 30).**

Records:

| Record | Contents |
|---|---|
| s1/r41@1 | `Affirmed` |
| s1/r41@2 | `Denied`, supersedes @3, `+amend` |
| s1/r41@3 | `Affirmed`, supersedes @2, `+amend` |

| Stage | Result |
|---|---|
| S1 | Edges @2→@3 and @3→@2 pass step 3 but form an SCC, so both become defective (`Invalid`). Heads {@1, @2, @3}; result `UnresolvedRevision({Invalid}, {@1, @2, @3})` |
| S2–S3 | All in domain and admissible |
| S5 | Possible classes {Supporting, Refuting} |
| S6 | Base: no selected record and r41 seen, so rule 5 adds no base cause. r41 is relevant, adding `Invalid` |
| Result | `Unresolved{Invalid}` attributed to s1/r41 history; Decision `Unknown(Invalid)`; K1 plus `CorrectRecord` s1/r41 |

**Trace C — coverage contradiction (case 36).**

Coverage is exactly: `covA = Complete {s1, s2}` and `covB = Incomplete {s2}`. Record: s1/r1@1 `Affirmed`.

| Stage | Result |
|---|---|
| 1.5 | Cell s1: establishes covA, no affecting statement, so `Complete`. Cell s2: affected by covB `Incomplete`, so `Incomplete`, with a contradiction diagnostic against covA |
| S6 | *S* = {r1}; *G* = {cell s2}. Rule 4 gives `Unresolved{InsufficientEvidence}` attributed to cell s2 |

### 7.4 Acceptance cases

All cases start from D0. Every row was traced manually through 1.5, 2.1 and 4.

**A. Assertions and admissibility**

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 1 | Affirmed | s1/r1 `Affirmed` | `Known(true, [s1/r1@1])` | True | Rule 2 | None |
| 2 | Denied | s1/r2 `Denied` | `Known(false, [s1/r2@1])` | False | Rule 3 | None |
| 3 | Repeated consistent + duplicate | s1/r1, s1/r6 `Affirmed`; an identical second row of s1/r1@1 | `Known(true, [s1/r1@1, s1/r6@1])` | True | One node for r1@1 | None |
| 4 | Missing assertion | s1/r3 `assertion` omitted | `Unresolved{Missing}` @s1/r3@1 | Unknown(Missing) | `Unclassified`; all classes | K1; `CorrectRecord` s1/r3 |
| 5 | Empty snapshot | none | `Unresolved{Missing}` | Unknown(Missing) | Coverage `Complete` ≠ negative | K1 |
| 6 | Only non-informative | s1/r7 `Indeterminate` | `Unresolved{InsufficientEvidence}` | Unknown | Rule 5 | K1 |
| 7 | Conflict | s1/r1 `Affirmed`, s2/r2 `Denied` | `Unresolved{Conflicting}` | Unknown(Conflicting) | Rule 1 | K1; `ResolveConflict` |
| 8 | Conflict + relevant failure | Case 7 + failure f1 (DemoAssessment, P1, sources omitted) | `Unresolved{Conflicting, Unavailable}` | Unknown | f1 relevant (sources unstated) | K1; `ResolveConflict` |
| 9 | Only inadmissible | s1/r5 `Denied`, encounter N0 | `Unresolved{Inadmissible}` | Unknown | `OtherEncounter` | K1 |
| 10 | Material unresolved admissibility | s1/r1 `Affirmed`; s1/r4 `Denied`, encounter omitted | `Unresolved{Missing}` @s1/r4@1 | Unknown(Missing) | r4 possible {excluded, Refuting} | K1; `CorrectRecord` s1/r4 |
| 11 | Immaterial unresolved | s1/r1 `Affirmed`; s1/r4 `Affirmed`, encounter omitted | `Known(true, [s1/r1@1])` | True | r4 immaterial | None |
| 12 | Context episode conflicting | s1/r1 `Affirmed`; context episode `{unknown: [Conflicting]}` | `Unresolved{Conflicting}` @context episode | Unknown(Conflicting) | Not rewritten as `Missing`; minimal model §6.1(b) | **No** evidence Need; the episode source’s Need is linked |
| 13 | Terminology unavailable | s1/r10 `Affirmed`, concept system `other-cs` | `Unresolved{Unavailable}` @s1/r10@1 | Unknown | Not `Invalid` | K1 |
| 14 | Malformed code | s1/r15 `Affirmed`, concept code malformed | `Unresolved{Invalid}` @s1/r15@1 | Unknown | Not `Unavailable` | K1; `CorrectRecord` s1/r15 |
| 15 | Multiple causes | Coverage exactly `Complete {s1}` + `Incomplete {s2}`; s1/r1 `Affirmed`; s1/r11 `assertion: "Maybe"`; s1/r4 `Denied`, encounter omitted | `Unresolved{Missing, Invalid, InsufficientEvidence}` | Unknown (same) | `InsufficientEvidence` @cell s2; `Invalid` @r11; `Missing` @r4 | K1; `CorrectRecord` s1/r4, s1/r11 |

**B. Revision history**

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 16 | Authorized same-source correction | s1/r1@1 `Denied`; s1/r1@2 `Affirmed`, supersedes @1, `+amend` | `Known(true, [s1/r1@2])` | True | @1 superseded | None |
| 17 | Proven unauthorized correction | s1/r1@1 `Affirmed`; s1/r1@2 `Denied`, supersedes @1, `perm: []` | `Known(true, [s1/r1@1])` | True | @2 rejected `Unauthorized` | None |
| 18 | Authority missing | As 17, but @2 `perm omitted` | `Unresolved{Missing}` @s1/r1 history | Unknown | Heads {@1, @2}; classes {Supporting, Refuting} | K1; `CorrectRecord` s1/r1 |
| 19 | Authority malformed | As 17, but @2 `permissions: "yes"` | `Unresolved{Invalid}` @s1/r1 history | Unknown | Undeterminable, not unauthorized | K1; `CorrectRecord` s1/r1 |
| 20 | Subject change attempted | s1/r20@1 `Affirmed`; s1/r20@2 supersedes @1, subject P2, `+amend` | `Known(true, [s1/r20@1])` | True | @2 `OutOfEnvelopeRevision`, diagnostic on s1/r20; @1 unchanged | None |
| 21 | Record-type change attempted | As 20, but @2 recordType `demo-model/OtherAssessment@0.1` | `Known(true, [s1/r20@1])` | True | @2 `OutOfEnvelopeRevision`; @1 unchanged | None |
| 22 | Cross-source correction | s1/r1@1 `Affirmed`; s2/r21@1 supersedes s1/r1@1, `+amend` | `Known(true, [s1/r1@1])` | True | s2/r21@1 rejected `CrossKeyCorrection` (key s2/r21: no record); diagnostic on s1/r1; s1/r1 unchanged | None |
| 23 | Same local ID, different sources | s1/r30@1 `Affirmed`; s2/r30@1 `Indeterminate` | `Known(true, [s1/r30@1])` | True | Two unrelated keys; no duplicate or payload conflict | None |
| 24 | Corrected to another concept | s1/r8@1 `Affirmed`; s1/r8@2 supersedes @1, concept `item-y`, `+amend` | `Unresolved{Missing}` | Unknown(Missing) | r8 “corrected out of domain”; @1 is **not** evidence | K1 |
| 25 | Correction changes scope | s1/r16@1 `Affirmed`; s1/r16@2 supersedes @1, `Affirmed`, encounter N0, `+amend` | `Unresolved{Inadmissible}` | Unknown | @2 `OtherEncounter` | K1 |
| 26 | Missing correction target | s1/r9@2 `Affirmed`, supersedes s1/r9@1 (absent), `+amend` | `Unresolved{Missing}` @s1/r9 history | Unknown(Missing) | Addition `unknown`; contradictory attestation for cell s1 | K1; `CorrectRecord` s1/r9 |
| 27 | Same identity, conflicting payloads | Two rows s1/r14@1: `Affirmed` and `Denied` | `Unresolved{Conflicting}` @s1/r14 | Unknown(Conflicting) | Nodes `s1/r14@1#<digest>` ×2; independent of row order | K1; `CorrectRecord` s1/r14 |
| 28 | Fork | s1/r12@1 `Affirmed`; @2a (`Affirmed`, N1) and @2b (`Affirmed`, N0) both supersede @1, both `+amend` | `Unresolved{Conflicting}` @s1/r12 | Unknown(Conflicting) | Heads {@2a, @2b}; possible {Supporting, excluded} | K1; `CorrectRecord` s1/r12 |
| 29 | Self-supersession | s1/r40@1 `Affirmed`, supersedes s1/r40@1, `+amend` | `Unresolved{Invalid}` @s1/r40 | Unknown(Invalid) | Edge defective; heads {@1}; not used as support | K1; `CorrectRecord` s1/r40 |
| 30 | Correction cycle | Trace B | `Unresolved{Invalid}` @s1/r41 | Unknown(Invalid) | SCC {@2, @3} | K1; `CorrectRecord` s1/r41 |
| 31 | Retraction authority unresolved | s1/r42@1 `Affirmed`; retraction x42 of @1, `perm omitted` | `Unresolved{Missing}` @s1/r42 | Unknown(Missing) | Possible {@1, excluded} | K1; `CorrectRecord` s1/r42 |
| 32 | Retracted only | s1/r1@1 `Affirmed`; retraction x1 of @1, `+amend` | `Unresolved{Missing}` | Unknown | `Retracted`; no reinstatement | K1 |
| 33 | Unrelated malformed history | s1/r1 `Affirmed`; s1/r43 @1/@2/@3 all concept `item-y`, with @2↔@3 cycle | `Known(true, [s1/r1@1])` | True | r43 `UnresolvedRevision(Invalid)`, every possible current out of domain, so not a candidate | None |
| 34 | Unrelated key in undeclared source | s1/r1 `Affirmed`; s3/r1@1 `Denied` | `Known(true, [s1/r1@1])` | True | s3 outside the envelope | None |

**C. Coverage and failures** (coverage listed exactly; snapshot `snap-1` unless stated)

| # | Case | Coverage / failures | Records | `Evidence<Boolean>` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 35 | `Complete` + `Incomplete`, same source | covA `Complete {s1}`, covB `Complete {s2}`, covC `Incomplete {s2}` | s1/r1 `Affirmed` | `Unresolved{InsufficientEvidence}` @cell s2 | Cell s2 Incomplete; contradiction diagnostic | K1 |
| 36 | Broad `Complete` + narrower `Incomplete` | Trace C | s1/r1 `Affirmed` | `Unresolved{InsufficientEvidence}` @cell s2 | Cell s1 Complete | K1 |
| 37 | `Complete` + `Unknown`, same source | covA `Complete {s1, s2}`, covB `Unknown {s2}` | s1/r2 `Denied` | `Unresolved{InsufficientEvidence}` @cell s2 | Negative blocked symmetrically | K1 |
| 38 | Narrower `Complete` + broad `Unknown` | covA `Complete {s1}`, covB `Unknown {s1, s2}` | s1/r1 `Affirmed` | `Unresolved{InsufficientEvidence}` @cells s1, s2 | Both cells Unknown | K1 |
| 39 | Absent coverage for a declared source | covA `Complete {s1}` only | s1/r2 `Denied` | `Unresolved{InsufficientEvidence}` @cell s2 | s2 Absent (= Unknown) | K1 |
| 40 | `Complete` statement with unstated subject | covA `Complete {s1, s2}`, subject omitted | s1/r1 `Affirmed` | `Unresolved{InsufficientEvidence}` @cells s1, s2 | covA insufficiently scoped; both cells Absent | K1 |
| 41 | Failure alongside `Complete` | `cov-all`; failure f1 (DemoAssessment, P1, {s2}) | s1/r1 `Affirmed` | `Unresolved{Unavailable}` @f1 | Cell s2 Complete, but f1 is a current gap | K1, attempt recorded |
| 42 | Negative with relevant failure | As 41 | s1/r2 `Denied` | `Unresolved{Unavailable}` @f1 | Symmetric | K1 (same key as 41) |
| 43 | Historical failure, then success | snap-2 supersedes snap-1 (which listed f1); snap-2 has `cov-all` re-attested for snap-2 and no failures | s1/r1 `Affirmed` | `Known(true, [s1/r1@1])` | f1 is attempt history only | K1 (if previously open) satisfied; f1 retained in its state |
| 44 | Statement for a non-current snapshot | Current snap-2; only coverage statement has `appliesTo: snap-1` | s1/r1 `Affirmed` | `Unresolved{InsufficientEvidence}` @cells s1, s2 | Statement “not current”; cells Absent | K1 |
| 45 | Failure for an undeclared source | `cov-all`; failure (DemoAssessment, P1, {s3}) | s1/r1 `Affirmed` | `Known(true, [s1/r1@1])` | Irrelevant: sources disjoint | None |
| 46 | Failure for another record type | `cov-all`; failure (OtherAssessment, P1, {s1}) | s1/r1 `Affirmed` | `Known(true, [s1/r1@1])` | Irrelevant: record type | None |
| 47 | Failure for another subject | `cov-all`; failure (DemoAssessment, P2, {s1}) | s1/r1 `Affirmed` | `Known(true, [s1/r1@1])` | Irrelevant: subject | None |
| 48 | Failure narrowed to another value set | `cov-all`; failure (DemoAssessment, P1, {s1}, valueSet `item-y`) | s1/r1 `Affirmed` | `Unresolved{Unavailable}` | Value set cannot prove irrelevance | K1 |
| 49 | Failure with unstated subject | `cov-all`; failure (DemoAssessment, subject omitted, {s1}) | s1/r1 `Affirmed` | `Unresolved{Unavailable}` | Not disproved | K1 |

**D. Authoring**

| # | Case | Expected |
|---|---|---|
| 50 | Whole-contract hole | Preview marker on `q.demo` and `p.demo`; no stage runs; no Need; publication blocked |
| 51 | Wrong-type reference: `establishes` is `c.assertion == AssertionKind.PatientReport`, or the predicate references a non-`Evidence<Boolean>` output | Compile error (cross-enum equality or binding type mismatch; §6.5, §10.4); no preview |
| 52 | Nested criterion hole (`establishes` is a hole) | Preview marker; S1–S4 and `refutes` traces shown; no Need even with an empty snapshot; publication blocked |

**E. Boundary consistency and payload identity** (D0 unless stated)

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 53 | Subject-labelled gap, revision absent | s1/r1@1 `Affirmed` (P1); failure f1 (DemoAssessment, P2, {s1}) | `Known(true, [s1/r1@1])` | True | f1 irrelevant (subject) | None |
| 54 | The same gap’s revision present | s1/r1@1 `Affirmed` (P1); s1/r1@2 supersedes @1, subject P2, `+amend` | `Known(true, [s1/r1@1])` | True | @2 `OutOfEnvelopeRevision`. Same result as case 53: the irrelevance claim holds | None |
| 55 | Missing target, then found out of envelope | s1/r9@2 `Affirmed` (P1), supersedes s1/r9@1, which is absent; s1/r1@1 `Affirmed`; failure (DemoAssessment, P2, {s1}). Variant 55b: s1/r9@1 present with subject P2 | 55: `Unresolved{Missing}` @s1/r9 history. 55b: `Known(true, [s1/r1@1])` | 55: Unknown; 55b: True | The P2 failure is irrelevant in both. s1/r9@1 is envelope content (key-closed), so it was never inside that failure. 55b: @1 `OutOfEnvelopeRevision`; @2 rejected `SubjectChanged`; s1/r9 no record | 55: K1, `CorrectRecord` s1/r9 |
| 56 | Other-subject original in the same key | s1/r50@1 `Affirmed` (P1); s1/r50@x original (no `supersedes`), subject P2, `Denied` | `Known(true, [s1/r50@1])` | True | @x `OutOfEnvelopeRevision`; no fork | None |
| 57 | Cross-source retraction | s1/r1@1 `Affirmed`; retraction (key s2/r60) targeting s1/r1@1, `+amend` | `Known(true, [s1/r1@1])` | True | `CrossKeyRetraction`; target unchanged | None |
| 58 | Correction identity undeterminable | s1/r1@1 `Affirmed`; s1/r1@2 `Denied`, `supersedes` with `source` omitted, `+amend` | `Unresolved{Missing}` @s1/r1 history | Unknown(Missing) | Edge defective; heads {@1, @2}; not treated as cross-boundary | K1; `CorrectRecord` s1/r1 |
| 59 | Duplicate rows differing only in acquisition provenance | Two rows s1/r1@1 `Affirmed`, acquisitions a1 and a2 | `Known(true, [s1/r1@1])` | True | One node; both provenances retained | None |
| 60 | Same identity, payloads differ only in `author.permissions` | Two rows s1/r1@1 `Affirmed`: `perm: []` and `+amend` | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | Two digests; `author` participates in payload identity | K1; `CorrectRecord` s1/r1 |
| 61 | Same identity, permissions in different order or repeated | Two rows s1/r1@1 `Affirmed`: permissions `[p, amend]` and `[amend, p, amend]` | `Known(true, [s1/r1@1])` | True | Same digest after set canonicalization | None |

**F. Variants, undeterminable membership, pairs and canonicalization** (D0 unless stated)

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 62 | Conflicting variants differing in subject | Two occurrences of s1/r1@1, both `Affirmed`: one P1, one P2 | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | Conflicted revision, **not** a boundary rejection; possible {P1 variant, excluded} | K1; `CorrectRecord` s1/r1 |
| 63 | Cross-local-ID correction, same source | s1/r1@1 `Affirmed`; s1/r70@1 supersedes s1/r1@1, `+amend` | `Known(true, [s1/r1@1])` | True | s1/r70@1 rejected `CrossKeyCorrection`; s1/r70 no record; s1/r1 unchanged | None |
| 64 | Before-state for cases 20 and 21 | s1/r20@1 `Affirmed` only | `Known(true, [s1/r20@1])` | True | No diagnostic on s1/r20. Paired with 20/21: same result, trace differs only by the rejection | None |
| 65 | Subject undeterminable | s1/r1@1 `Affirmed`; s1/r1@2 `Denied`, supersedes @1, `subject` omitted, `+amend` | `Unresolved{Missing}` @s1/r1 | Unknown(Missing) | `EnvelopeFieldAbsent`; possible {@1, @2, excluded}; contrast with proven case 20 | K1; `CorrectRecord` s1/r1 |
| 66 | Conflicting retraction occurrences | s1/r1@1 `Affirmed`; retraction x1 targeting @1 received twice, once `+amend` and once `perm: []` | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | `RetractionConflict`; possible {@1, excluded} | K1; `CorrectRecord` s1/r1 |
| 67 | Same payload, different object-key order | Canonicalization only | — | — | Equal payloads, one digest | — |
| 68 | Absent versus `null` | Two occurrences of s1/r1@1: `assertion` omitted, and `assertion: null` | `Unresolved{Missing, Conflicting, Invalid}` @s1/r1 | Unknown (same) | Two variants; `FieldAbsent` vs `FieldMalformed` | K1; `CorrectRecord` s1/r1 |
| 69 | Undeclared field | Two occurrences of s1/r1@1 `Affirmed`; one adds an undeclared `note` | `Known(true, [s1/r1@1])` | True | One variant; `UndeclaredField` diagnostic | None |
| 70 | Three variants, order A,B,C | s1/r14@1 as `Affirmed`, `Denied`, `Indeterminate` | `Unresolved{Conflicting}` @s1/r14 | Unknown(Conflicting) | Three variant IDs | K1; `CorrectRecord` s1/r14 |
| 71 | Case 70 permuted (C,A,B) | Same occurrences, different order | Identical to case 70, including variant IDs and order | Same | Same | Same |
| 72 | Conflict resolved by a valid correction | Two occurrences of s1/r1@1 (`Affirmed`, `Denied`); s1/r1@2 `Affirmed`, supersedes @1, `+amend` | `Known(true, [s1/r1@2])` | True | s1/r1 `Current(@2)`; `PayloadConflict` at s1/r1@1 is a historical diagnostic | None |
| 73 | Conflict with an undeterminable correction | As 72, but @2 `perm omitted` | `Unresolved{Missing, Conflicting}` @s1/r1 | Unknown | Heads {@1 variants, @2}; both defects current-affecting | K1; `CorrectRecord` s1/r1 |
| 74 | Numeric malformed values equal under RFC 8785 | Two occurrences of s1/r1@1, `assertion: 1` and `assertion: 1.0` | `Unresolved{Invalid}` @s1/r1@1 | Unknown(Invalid) | One variant (identical canonical bytes); `FieldMalformed:assertion` | K1; `CorrectRecord` s1/r1 |
| 75 | Numeric canonicalization | Canonicalization only. Equal: `1`/`1.0`/`1E0`; `0`/`-0.0`; `1e21`/`1000000000000000000000`. Distinct: `1`/`2`; `999999999999999900000`/`1e21`; `1e23`/`9.999999999999997e+22`; `1`/`"1"` | — | — | Equal or distinct exactly as listed (RFC 8785 Appendix B values) | — |
| 76 | Before-state for case 72 | Two occurrences of s1/r1@1 (`Affirmed`, `Denied`) | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | Conflicted revision | K1; `CorrectRecord` s1/r1 |
| 77 | Conflict resolved, independent defect remains | As 72, plus retraction x2 of s1/r1@2 with `perm omitted` | `Unresolved{Missing}` @s1/r1 | Unknown(Missing) | `PayloadConflict` historical; possible {@2, excluded} | K1; `CorrectRecord` s1/r1 |
| 78 | Later revision without `supersedes` | Two occurrences of s1/r1@1 (`Affirmed`, `Denied`); s1/r1@2 `Affirmed` with no `supersedes` | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | Heads {@1 variants, @2}; conflict active | K1; `CorrectRecord` s1/r1 |
| 79 | Correction of an ownership-conflicted revision | Case 62’s variants (P1, P2) plus s1/r1@2 `Affirmed`, supersedes @1, `+amend` | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | Edge undeterminable (`CorrectionBoundaryUndeterminable`); possible {P1 variant, @2, excluded} | K1; `CorrectRecord` s1/r1 |
| 80 | Conflict removed by an authorized retraction | Two occurrences of s1/r1@1 (`Affirmed`, `Denied`); retraction x1 of s1/r1@1, `+amend` | `Unresolved{Missing}` | Unknown(Missing) | Key `Retracted`; `PayloadConflict` historical | K1 |
| 81 | Fork resolved by an authorized retraction | s1/r1@1 `Affirmed`; @2a `Affirmed` and @2b `Denied` both supersede @1, `+amend`; retraction x1 of @2b, `+amend` | `Known(true, [s1/r1@2a])` | True | s1/r1 `Current(@2a)`; `Fork` is a historical diagnostic | None |
| 82 | Fork with an unauthorized retraction | As 81, but x1 `perm: []` | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | x1 rejected `Unauthorized`; heads {@2a, @2b}; `Fork` active | K1; `CorrectRecord` s1/r1 |
| 83 | Fork with retraction authority missing | As 81, but x1 `perm omitted` | `Unresolved{Missing, Conflicting}` @s1/r1 | Unknown | `Fork` and `RetractionAuthorityMissing` both active; possible {@2a, @2b, excluded} | K1; `CorrectRecord` s1/r1 |
| 84 | Before-state for case 81 | As 81 without the retraction | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | `Fork`; possible classes {Supporting, Refuting} | K1; `CorrectRecord` s1/r1 |
| 85 | Retracted correction with unknown authority | s1/r1@1 `Affirmed`; s1/r1@2 `Denied`, supersedes @1, `perm omitted`; retraction x2 of @2, `+amend` | `Unresolved{Missing}` @s1/r1 | Unknown(Missing) | `CorrectionAuthorityMissing` active; possible {@1, excluded}. **Not** `Known(true)` | K1; `CorrectRecord` s1/r1 |
| 86 | Control: known-authorized correction, then retracted | As 85, but @2 `+amend` | `Unresolved{Missing}` | Unknown(Missing) | @1 superseded; @2 retracted; key `Retracted`; no reinstatement | K1 |
| 87 | Control: known-unauthorized correction, then retracted | As 85, but @2 `perm: []` | `Known(true, [s1/r1@1])` | True | @2 rejected `Unauthorized`; x2 has no effect | None |
| 88 | Fork fallback after a historical conflict | Two occurrences of s1/r1@1 (`Affirmed`, `Denied`); @2a `Affirmed` and @2b `Denied` both supersede @1, `+amend` | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | `Fork` active over {@2a, @2b}; `PayloadConflict` at s1/r1@1 historical | K1; `CorrectRecord` s1/r1 |
| 89 | Fork fallback resolved by an authorized retraction | As 88, plus retraction x1 of @2b, `+amend` | `Known(true, [s1/r1@2a])` | True | s1/r1 `Current(@2a)`; `PayloadConflict` historical; no fork | None |
| 90 | Both surviving heads retracted | As 88, plus retractions x1 of @2b and x2 of @2a, both `+amend` | `Unresolved{Missing}` | Unknown(Missing) | Key `Retracted`; @1 not reinstated | K1 |
| 91 | Fork fallback with an unauthorized retraction | As 89, but x1 `perm: []` | `Unresolved{Conflicting}` @s1/r1 | Unknown(Conflicting) | x1 rejected `Unauthorized`; fallback `Fork` active | K1; `CorrectRecord` s1/r1 |
| 92 | Retraction authority missing after a historical conflict | As 89, but x1 `perm omitted` | `Unresolved{Missing}` @s1/r1 | Unknown(Missing) | `RetractionAuthorityMissing` active; no fallback fork; possible {@2a, @2b, excluded} | K1; `CorrectRecord` s1/r1 |

**G. Concept presence and identifier syntax (2.3)** (D0 unless stated; each record `Affirmed`)

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 93 | Concept absent | s1/r93, `concept` omitted | `Unresolved{Missing}` @s1/r93@1 (`FieldAbsent:concept`) | Unknown(Missing) | Candidacy unresolved | K1; `CorrectRecord` s1/r93 |
| 94 | System absent | s1/r94, concept `{code: item-x}` | `Unresolved{Missing}` @s1/r94@1 (`FieldAbsent:concept.system`) | Unknown(Missing) | Candidacy unresolved | K1; `CorrectRecord` s1/r94 |
| 95 | Code absent | s1/r95, concept `{system: demo-cs}` | `Unresolved{Missing}` @s1/r95@1 (`FieldAbsent:concept.code`) | Unknown(Missing) | Candidacy unresolved | K1; `CorrectRecord` s1/r95 |
| 96 | Component `null` | s1/r96, concept `{system: null, code: item-x}` | `Unresolved{Invalid}` @s1/r96@1 (`CodeMalformed`) | Unknown(Invalid) | `null` is malformed, not absent | K1; `CorrectRecord` s1/r96 |
| 97 | Absent and malformed components | s1/r97, concept `{code: 7}` | `Unresolved{Missing, Invalid}` @s1/r97@1 (`FieldAbsent:concept.system`, `CodeMalformed`) | Unknown (same) | Both causes kept | K1; `CorrectRecord` s1/r97 |
| 98 | Empty identifier | (a) s1/r98, code `""`; (b) s1/r98, system `""` | `Unresolved{Invalid}` @s1/r98@1 (`CodeMalformed`) | Unknown(Invalid) | **Not** out of domain | K1; `CorrectRecord` s1/r98 |
| 99 | Whitespace-only identifier | (a) s1/r99, code `"   "`; (b) code `"\u00a0\u2003"` | `Unresolved{Invalid}` @s1/r99@1 (`CodeMalformed`) | Unknown(Invalid) | Unicode `White_Space`, not only ASCII | K1; `CorrectRecord` s1/r99 |
| 100 | Surrounding whitespace is not trimmed | s1/r100, code `" item-x"` | `Unresolved{Missing}` | Unknown(Missing) | Well-formed; out of domain; base cause `NoInDomainRecord` | K1 |

In cases 93–99 the record is admissible and `Supporting` if selected, so it is material. Its S2 causes are attributed, and its own-data reason emits `CorrectRecord` (6.2). Invalid expansions are configuration errors (2.3). They have no evaluation fixture, because the fixture format has no configuration-failure kind.

**H. The `encounter` rule on its own (2.4)** (D0 unless stated; each record `Affirmed`)

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 101 | Malformed record encounter | s1/r101, `encounter: 7` | `Unresolved{Invalid}` @s1/r101@1 (S3, `FieldMalformed:encounter`) | Unknown(Invalid) | Encounter check unresolved (`Invalid`); admissibility unresolved | K1; `CorrectRecord` s1/r101 |
| 102 | Evaluation encounter unknown | s1/r102 (N1); context encounter `{unknown: [Conflicting]}` | `Unresolved{Conflicting}` @context encounter | Unknown(Conflicting) | Not rewritten as `Missing`; as case 12, for the encounter binding | **No** evidence Need; deferred (encounter) |
| 103 | Known record encounter, unknown evaluation encounter | As 102, but s1/r103 encounter N0 | `Unresolved{Conflicting}` @context encounter | Unknown(Conflicting) | Encounter check unresolved, **not** a mismatch; never `Inadmissible` | As 102 |
| 104 | Payload variants that differ in encounter | Two occurrences of s1/r104@1: N1 and N0 | `Unresolved{Conflicting}` @s1/r104 (`PayloadConflict`) | Unknown(Conflicting) | N1 variant matches, N0 variant does not; possible classes {Supporting, excluded}, as case 28 | K1; `CorrectRecord` s1/r104 |

| 105 | Empty record encounter | s1/r105, `encounter: ""` | `Unresolved{Invalid}` @s1/r105@1 (S3, `FieldMalformed:encounter`) | Unknown(Invalid) | Malformed, **not** a mismatch | K1; `CorrectRecord` s1/r105 |
| 106 | Whitespace-only record encounter | (a) s1/r106, `"   "`; (b) `"  "` | `Unresolved{Invalid}` @s1/r106@1 (S3, `FieldMalformed:encounter`) | Unknown(Invalid) | Unicode `White_Space`, not only ASCII | K1; `CorrectRecord` s1/r106 |
| 107 | Surrounding whitespace is not trimmed | s1/r107, `encounter: " N1"` | `Unresolved{Inadmissible}` | Unknown | Encounter check `DoesNotMatch`; `OtherEncounter`, as case 9 | K1 |

In cases 101–103, 105 and 106 the record is `Supporting` if admitted, so it is material. 104 follows cases 27 and 28: an inadmissible possibility of an unresolved key adds `excluded`, not a base `Inadmissible` cause.

**I. The `episode` rule on its own (2.5)** (D0 unless stated; each record `Affirmed`)

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 108 | Absent record episode | s1/r108, `episode` omitted | `Unresolved{Missing}` @s1/r108@1 (S3, `FieldAbsent:episode`) | Unknown(Missing) | Episode check unresolved (`Missing`), **not** a mismatch | K1; `CorrectRecord` s1/r108 |
| 109 | `null` record episode | s1/r109, `episode: null` | `Unresolved{Invalid}` @s1/r109@1 (S3, `FieldMalformed:episode`) | Unknown(Invalid) | `null` is malformed, not absent | K1; `CorrectRecord` s1/r109 |
| 110 | Empty record episode | s1/r110, `episode: ""` | `Unresolved{Invalid}` @s1/r110@1 (S3, `FieldMalformed:episode`) | Unknown(Invalid) | Malformed, **not** a mismatch | K1; `CorrectRecord` s1/r110 |
| 111 | Whitespace-only record episode | (a) s1/r111, `"   "`; (b) `"\u00a0\u2003"` | `Unresolved{Invalid}` @s1/r111@1 (S3, `FieldMalformed:episode`) | Unknown(Invalid) | Unicode `White_Space`, not only ASCII | K1; `CorrectRecord` s1/r111 |
| 112 | Surrounding whitespace is not trimmed | s1/r112, `episode: " E1"` | `Unresolved{Inadmissible}` | Unknown | Episode check `DoesNotMatch`; `Inadmissible(OtherEpisode)`; the encounter and `assertionKind` rules hold | K1 |
| 113 | Record and context problems together | (a) s1/r113, `episode` omitted; context episode `{unknown: [Conflicting]}`. (b) s1/r113, `episode: "   "`; context episode `{unknown: [Missing, Conflicting]}` | (a) `Unresolved{Missing, Conflicting}`; (b) `Unresolved{Missing, Conflicting, Invalid}`; record finding @s1/r113@1, context causes @context episode | Unknown (same) | Both origins kept; context causes not relabelled; in (b) the context’s `Missing` is not the record’s | **No** evidence Need; deferred (episode); no `CorrectRecord` (2.5) |

In cases 108–111 and 113 the record is the only candidate and its possible classes include `Supporting`, so it is material under 4.2. This is a property of these cases, not a general rule: another sufficient supporting record can make it immaterial (Trace A). 112 follows 107: the record is inadmissible on this rule alone.

**J. The `assertionKind` rule on its own (2.6)** (D0 unless stated; each record `Affirmed`)

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 114 | Second recognized kind allowed | s1/r114, `PatientReport` | `Known(true, [s1/r114@1])` | True | Check `Matches`; admissible; rule 2 | None |
| 115 | Authored set without `PatientReport` | Query as 7.1 but `assertionKind: {in: [ClinicianDocumented]}`, digest `d-ak1`. (a) s1/r115, `PatientReport`; (b) s1/r115, `ClinicianDocumented` | (a) `Unresolved{Inadmissible}`; (b) `Known(true, [s1/r115@1])` | (a) Unknown; (b) True | (a) `DoesNotMatch`, `Inadmissible(AssertionKindNotAllowed)`; (b) `Matches`. Contrast with 114: the authored set decides membership | (a) (`q.demo`, d-ak1, P1, E1, N1); (b) None |
| 116 | Absent kind | s1/r116, `assertionKind` omitted | `Unresolved{Missing}` @s1/r116@1 (S3, `FieldAbsent:assertionKind`) | Unknown(Missing) | Unresolved, **not** a mismatch and no default kind | K1; `CorrectRecord` s1/r116 |
| 117 | `null` kind | s1/r117, `assertionKind: null` | `Unresolved{Invalid}` @s1/r117@1 (S3, `FieldMalformed:assertionKind`) | Unknown(Invalid) | `null` is malformed, not absent | K1; `CorrectRecord` s1/r117 |
| 118 | Unrecognized kind | (a) s1/r118, `"patientReport"`; (b) `" PatientReport"`; (c) `""`; (d) `"PhoneCall"` | `Unresolved{Invalid}` @s1/r118@1 (S3, `FieldMalformed:assertionKind`) | Unknown(Invalid) | Malformed, **not** `AssertionKindNotAllowed`; no case folding or trimming | K1; `CorrectRecord` s1/r118 |

In cases 114, 115b and 116–118 the record is the only candidate and its possible classes include `Supporting`, so it is material under 4.2 where unresolved. In 115a the encounter and episode rules hold, so the record is inadmissible on this rule alone, as in 107 and 112.

**K. Combined admissibility of one possibility (2.7)** (D0 unless stated; each record `Affirmed`). These are **partial-stage** cases: they assert S1–S3 only. The S4–S6 outcome of a revision that is `Inadmissible` while another rule is unresolved is not specified here.

| # | Case | Records / changes | Combined S3 (and retained findings) |
|---|---|---|---|
| 119 | Mismatch beside an unresolved rule | s1/r119: encounter N0, `episode` omitted | `Inadmissible [OtherEncounter]`; finding `Missing` (record, `FieldAbsent:episode`) kept |
| 120 | Every rule mismatches | Query as 115 (digest `d-ak1`); s1/r120: encounter N0, episode E0, `PatientReport` | `Inadmissible [AssertionKindNotAllowed, OtherEncounter, OtherEpisode]` |
| 121 | One mismatch, two malformed fields | s1/r121: episode E0, `encounter: 7`, `assertionKind: "x"` | `Inadmissible [OtherEpisode]`; findings `Invalid` (`FieldMalformed:assertionKind`), `Invalid` (`FieldMalformed:encounter`) kept |
| 122 | Several unresolved rules, no mismatch | s1/r122: `encounter` omitted, `assertionKind: null`; context episode `{unknown: [Conflicting]}` | `UnresolvedAdmissibility {Missing, Conflicting, Invalid}`, three findings with their origins |
| 123 | Possibilities with different outcomes | s1/r123@1 (D0); s1/r123@2 supersedes @1 with `perm omitted`, encounter N0, `episode` omitted | Key `UnresolvedRevision [Missing]`, possible {@1, @2}. @1 `Admissible`, @2 `Inadmissible [OtherEncounter]` with the `Missing` episode finding. @1 being admissible does not make it current |
| 124 | Variants assessed independently | Two occurrences of s1/r124@1: D0, and one with `assertionKind: "x"` | Key `UnresolvedRevision [Conflicting]`. The D0 variant `Admissible`; the other `UnresolvedAdmissibility {Invalid}` |

**L. S4 selection (2.8)** (D0 unless stated; each record `Affirmed`). **Partial-stage** cases: they assert S1–S4 only, and state no criterion, materiality or evidence result.

| # | Case | Records / changes | Selection |
|---|---|---|---|
| 125 | One key per current-revision row | s1/r1 (D0); s1/r2 encounter N0, `episode` omitted; s1/r3 `episode` omitted; s1/r4 concept `demo-cs#item-y`; s1/r5 concept `other-cs#item-x`; s1/r6 concept `other-cs#item-x`, encounter N0; s1/r7 retracted (`+amend`); s2/r8 a correction of s1/r1@1 (cross-key, rejected) | r1 `Selected` (@1); r2 `Inadmissible` (finding `Missing` kept); r3 `Unresolved` [`AdmissibilityUnresolved`]; r4 `OutOfDomain`; r5 `Unresolved` [`CandidacyUnresolved`]; r6 `Unresolved` [`CandidacyUnresolved`], possibility blockers [`CandidacyUnresolved`, `Inadmissible`]; r7 `Retracted`; s2/r8 `NoRecord` |
| 126 | Unresolved history, admissible and inadmissible alternatives | s1/r126@1 (D0); @2 supersedes @1, `perm omitted`, encounter N0 | `Unresolved` [`HistoryUnresolved`]; @1 `NotSelected` [`HistoryUnresolved`]; @2 `NotSelected` [`HistoryUnresolved`, `Inadmissible`] |
| 127 | Unresolved history, every alternative inadmissible | As 126, but @1 has episode E0 | `Unresolved` [`HistoryUnresolved`], **not** resolved or `Inadmissible`; @1 and @2 `NotSelected` [`HistoryUnresolved`, `Inadmissible`] |
| 128 | Variants with different outcomes | Two occurrences of s1/r128@1: D0, and encounter N0 | `Unresolved` [`HistoryUnresolved`]; the D0 variant [`HistoryUnresolved`], the N0 variant [`HistoryUnresolved`, `Inadmissible`] |
| 129 | `excluded` and `unknown` | s1/r129a@1 with a retraction of @1, `perm omitted`; s1/r129b@2 supersedes absent @1, `+amend` | Both `Unresolved` [`HistoryUnresolved`]; `excluded` and `unknown` carried; @1 and @2 `NotSelected` [`HistoryUnresolved`] |

**M. S5 criteria per possibility (3.5)** (D0 unless stated; the shared query: `establishes` is `== Affirmed`, `refutes` is `== Denied`). **Partial-stage** cases: they assert S1–S4 facts and per-revision `criterion` values only, and state no classification, possible classes, materiality or evidence result.

| # | Case | Records / changes | Criteria (`establishes`, `refutes`) |
|---|---|---|---|
| 130 | Declared values | s1/r130a `Affirmed`; s1/r130b `Denied`; s1/r130c `Indeterminate`; each `Selected` | r130a (True, False); r130b (False, True); r130c (False, False): failing `establishes` is not refuting |
| 131 | Absent and malformed | s1/r131a `assertion` omitted; s1/r131b `null`; s1/r131c `true`; s1/r131d `"affirmed"`; each `Selected` | r131a (Unknown{Missing}, Unknown{Missing}); r131b–d (Unknown{Invalid}, Unknown{Invalid}); never False |
| 132 | Unresolved possibilities | Two occurrences of s1/r132a@1: `Affirmed`, and `Denied`; s1/r132b `encounter` omitted; s1/r132c concept `other-cs#z`, `Denied` | r132a `Unresolved` [`HistoryUnresolved`], each variant on its own payload: `Affirmed` (True, False), `Denied` (False, True); r132b `Unresolved` [`AdmissibilityUnresolved`], (True, False); r132c `Unresolved` [`CandidacyUnresolved`], (False, True). Every disposition stays `NotSelected` |

**N. S5 classification per possibility (3.6)** (D0 unless stated; the shared query). **Partial-stage**: S1–S4 facts and per-revision `classification` only; no possible classes, materiality or evidence result.

| # | Case | Records / changes | Classification |
|---|---|---|---|
| 133 | The four classes, and variants | s1/r133a `Affirmed`; s1/r133b `Denied`; s1/r133c `Indeterminate`; s1/r133d `assertion` omitted; s1/r133e `"affirmed"`; each `Selected`. Two occurrences of s1/r133f@1: `Affirmed`, and `Denied` | r133a `Supporting`; r133b `Refuting`; r133c `NonInformative`; r133d `Unclassified{Missing}`; r133e `Unclassified{Invalid}`; r133f `Unresolved` [`HistoryUnresolved`], the `Affirmed` variant `Supporting` and the `Denied` variant `Refuting`, both still `NotSelected` |

**O. S5 possible classes per key (3.7)** (D0 unless stated; the shared query). **Partial-stage**: S1–S4 facts and key-level `possibleClasses` only; no materiality, base cause or evidence result. Cases 4, 10, 11, 18, 28, 30, 62, 78, 84, 85, 88 and 104 already state possible classes for definite, unclassified, variant, inadmissible-variant, unresolved-admissibility and `excluded`-marker keys.

| # | Case | Records / changes | Possible classes |
|---|---|---|---|
| 134 | Eligibility uncertainty, `unknown`, deduplication, all excluded, retracted | s1/r134a concept `other-cs#z`; s1/r134b concept `other-cs#z`, encounter N0; s1/r134c@2 `Denied`, supersedes absent @1, `+amend`; s1/r134d@1 and @2 (supersedes @1, `perm omitted`), both `Affirmed`; s1/r134e@1 encounter N0 and @2 concept `demo-cs#item-y` (supersedes @1, `perm omitted`); s1/r134f@1 with a retraction of @1, `+amend` | r134a `Unresolved` [`CandidacyUnresolved`], {Supporting, excluded}; r134b `Unresolved` [`CandidacyUnresolved`], {excluded}; r134c `Unresolved` [`HistoryUnresolved`] with `unknown`, {Supporting, Refuting, NonInformative, excluded}; r134d `Unresolved` [`HistoryUnresolved`], {Supporting}, still unresolved; r134e `Unresolved` [`HistoryUnresolved`], {excluded}; r134f `Retracted`, {} |


**P. S6 gap relevance (4.1)** (D0 unless stated; the shared query). **Partial-stage**: stages S1–S6 with S6 facts `cell`, `gap` and `notCurrent` only (and coverage diagnostics); no base result, `rule`, materiality, cause attribution or evidence result. Cases 26, 35–49, 53 and 55 already state cells, failure relevance, not-current statements and coverage diagnostics.

| # | Case | Records / snapshot | Gap relevance |
|---|---|---|---|
| 135 | Stated rejected items and an unattributable retraction | s1/r135a `Affirmed`; `cov-all`; retraction s2:x135 of key s2/r135b whose target lacks `revision`; rejected items x1 (DemoAssessment, P2, {s1}), x2 (no dimension), x3 (DemoAssessment@0.2, P1), x4 (DemoAssessment, P1, {s3}), x5 (DemoAssessment, P1, {s1}) | Cells s1, s2 Complete. s2:x135 relevant (`Missing`, S1); x1 irrelevant by subject; x2 relevant (nothing stated); x3 irrelevant by record type; x4 irrelevant by sources; x5 relevant |
| 136 | Malformed coverage statement, simultaneous failures | s1/r136a `Affirmed`; `cov-all` and covB {s2} with status `Partial`; failures f1 (DemoAssessment, P1, {s1}), f2 (DemoAssessment, P2, {s2}), f3 (DemoAssessment, P1, {s1}, value set `item-y`, episode E9, encounter N9), f4 for snap-0 | Cell s1 Complete; cell s2 Unknown (malformed statement), contradictory attestation for cell s2; f1 relevant; f2 irrelevant by subject; f3 relevant (value set, episode and encounter never prove); f4 not current |

**Q. S6 step A base result (4.2 step A)** (D0 unless stated; the shared query; `cov-all`). **Partial-stage**: stages S1–S6 with the step A facts `rule` and `baseCauses` (and earlier-stage facts); no materiality, final cause set, attribution or evidence result. Evaluation fixtures already state `rule` for cases 1–3, 5–8, 10, 15, 35, 37, 41, 42, 55a, 114 and 115b, and their `query`-origin attributions are the base causes.

| # | Case | Records / changes | Base result |
|---|---|---|---|
| 137 | In-domain unresolved record that could only be excluded | s1/r137@1 encounter N0; @2 supersedes @1, `perm omitted`, encounter N0 (case 127 shape) | Key `Unresolved` [`HistoryUnresolved`], possible {excluded}; rule 5, base causes {`InsufficientEvidence`}: an in-domain record was seen, and an inadmissible possibility of an unresolved key is not an inadmissible candidate (case 104) |
| 138 | Nothing in domain seen | s1/r138a@1 and @2 (supersedes @1, `perm omitted`) both concept `item-y`; s1/r138b retracted (`+amend`); s1/r138c@2 corrects @1 to `item-y` (`+amend`) | r138a `Unresolved`, not a candidate; r138b `Retracted`; r138c `OutOfDomain`; rule 5, base causes {`Missing`} |
| 139 | Supporting revision beside an occurrence S1 could not identify | s1/r139@1 `Affirmed`; a second occurrence (a `Denied` correction of @1, `+amend`) without `key` | r139 `Selected`, `Supporting`; gap `unidentified:revision#1` relevant; rule 4, no base cause |
| 140 | Inadmissible, non-informative and unclassified together | s1/r140a `Indeterminate`; s1/r140b encounter N0; s1/r140c `assertion` omitted | rule 5, base causes {`Inadmissible`, `InsufficientEvidence`}; the `Unclassified` record adds none and blocks `Missing` |
| 141 | Unresolved candidacy beside definite inadmissibility (2.8) | s1/r141 concept `other-cs#item-x`, encounter N0 | `Unresolved` [`CandidacyUnresolved`]; @1 blockers [`CandidacyUnresolved`, `Inadmissible`]; possible {excluded}; rule 5, base causes {`InsufficientEvidence`}: no `Missing`, no base `Inadmissible` |

**R. S6 step B materiality (4.2 step B)** (D0 unless stated; the shared query; `cov-all`). **Partial-stage**: stages S1–S6 with `material`, relative to the stated step A `rule`; no cause union, attribution or evidence result. Evaluation fixtures already state `material` for cases 4, 10, 11 and 55a.

| # | Case | Records / changes | Materiality |
|---|---|---|---|
| 142 | Original `Known(true)` base, demoting record first | s1/r142a `Affirmed`; s1/r142b `Denied`, encounter omitted; s1/r142c `Affirmed`, encounter omitted | Rule 2. r142b {Refuting, excluded} material; r142c {Supporting, excluded} **immaterial**: judged against `Known(true)`, not the `Unresolved` status r142b produces |
| 143 | Original `Known(false)` base, demoting record first | s1/r143a `Denied`; s1/r143b `Affirmed`, encounter omitted; s1/r143c `Denied`, encounter omitted | Rule 3. r143b {Supporting, excluded} material; r143c {Refuting, excluded} immaterial |
| 144 | `Unresolved` base, non-supporting possibilities | s1/r144a `Indeterminate`; s1/r144b `Affirmed`, encounter omitted; s1/r144c `Indeterminate`, encounter omitted; s1/r144d concept `other-cs#item-x`, encounter N0 | Rule 5 {`InsufficientEvidence`}. r144b material; r144c {NonInformative, excluded} and r144d {excluded} immaterial |

**S. Final evidence: candidate membership (5.1)** (D0 unless stated; the shared query; `cov-all`). **Partial-stage**: stages S1–S6 with the step A `rule`, `baseCauses`, step B facts and the final `evidence`; no decision, attribution or Needs. Evaluation fixtures already state `evidence` for every other case.

| # | Case | Records / changes | Evidence |
|---|---|---|---|
| 145 | Out-of-domain possibility of an unresolved key | s1/r145@1 `Affirmed`; @2 supersedes @1, concept `demo-cs#item-y`, author `u2` with `permissions` absent (authority missing) | Rule 5, no base cause; r145 {Supporting, excluded} material. `Unresolved{Missing}`, candidates [s1/r145@1]: @2 is out of domain |
| 146 | Unresolved candidacy beside a definite mismatch | s1/r146 concept `other-cs#item-x`, encounter N0 | Rule 5 {`InsufficientEvidence`}; {excluded}, immaterial. `Unresolved{InsufficientEvidence}`, candidates [s1/r146@1] |
| 147 | Non-informative and immaterial unresolved records | s1/r147a `Indeterminate`; s1/r147b `Indeterminate`, encounter omitted | Rule 5 {`InsufficientEvidence`}; r147b immaterial. `Unresolved{InsufficientEvidence}`, candidates [s1/r147a@1, s1/r147b@1] |
| 148 | Unidentified rejected occurrence beside a supporting revision | s1/r148 `Affirmed`; a second occurrence with no `key` | Rule 4; relevant gap `unidentified:revision#1`. `Unresolved{Invalid}`, candidates [s1/r148@1]: the occurrence has no identity |

**T. Need deferral (6.2)** (D0; the shared query; `cov-all`).

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 149 | Both key bindings unknown | s1/r1 `Affirmed`; context episode `{unknown: [Conflicting]}`, context encounter `{unknown: [Missing]}` | `Unresolved{Missing, Conflicting}`: `Missing` @context encounter (S3, `ContextUnknown:encounter`), `Conflicting` @context episode (S3, `ContextUnknown:episode`) | Unknown(Missing, Conflicting) | Both context causes kept with their own origins, neither relabelled (cases 12, 102); `needDeferred` for each binding | **No** evidence Need; deferred (episode, encounter) |

**U. Episode-only admissibility (2.4, 6.2)** (R7 §5, implemented in R8a; D-R7-1..4 finalized (experimental), OD-K-1, 2026-12-15). D0, `cov-all`, but the query is the twin `q.demo-eo` (`query/q.demo-eo.json`): identical to `q.demo` except `admissible.encounter: {"anyInEpisode": true}`, contract digest `d-eo`. K4 = (`q.demo-eo`, d-eo, P1, E1), with no encounter member. Cases 156–158 are not single-fixture cases; their evidence is named in `index.json` (`casesOutsideFixtures`). Case 159 is R7's GERD-pair case (unit tests), not an EA case.

| # | Case | Records / changes | `Evidence<Boolean>` | `Decision` | Trace must show | Need |
|---|---|---|---|---|---|---|
| 150 | Another encounter of the same episode | s1/r1 `Affirmed`, encounter N0 | `Known(true, [s1/r1@1])` | True | encounter `NotConsulted`; Admissible (contrast case 9 pattern under d1) | None |
| 151 | Another episode | s1/r1 `Affirmed`, episode E2 | `Unresolved{Inadmissible}`, candidates [s1/r1@1] | Unknown(Inadmissible) | episode `DoesNotMatch` (`OtherEpisode`), encounter `NotConsulted` | Evidence Need K4 |
| 152a | Record encounter absent | s1/r1 `Affirmed`, `encounter` omitted | `Known(true, [s1/r1@1])` | True | No `FieldAbsent:encounter` (contrast EA-010 pattern under d1) | None |
| 152b | Record encounter malformed | s1/r1 `Affirmed`, encounter `7` | `Known(true, [s1/r1@1])` | True | No `FieldMalformed:encounter` (contrast case 101) | None |
| 153a | Evaluation encounter unknown | s1/r1 `Affirmed`; context encounter `{unknown: [Conflicting]}` | `Known(true, [s1/r1@1])` | True | No `ContextUnknown:encounter` (contrast case 102) | None |
| 153b | Evaluation encounter unknown, no records | No records; context encounter `{unknown: [Conflicting]}` | `Unresolved{Missing}` | Unknown(Missing) | Rule 5 | Evidence Need K4; **not** deferred |
| 154 | Disagreement across encounters | s1/r1 `Affirmed` N0; s2/r2 `Denied` N1 | `Unresolved{Conflicting}`, candidates [s1/r1@1, s2/r2@1] | Unknown(Conflicting) | Rule 1 (`AssertionConflict`); no recency (D-R7-4) | Evidence Need K4; `ResolveConflict` as case 7 |
| 155 | One Need per episode | No records; context encounter N1, then N2 | `Unresolved{Missing}` both times | Unknown(Missing) | — | Byte-identical K4 both times |
| 156 | Projection | d1 versus d-eo | — | — | The projections differ only in `admissible.encounter`; d1 ≠ d-eo | Keys never collide |
| 157 | Other encounter forms | `{"anyInEpisodes": true}`, `{"anyInEpisode": false}`, `{"anyInEpisode": true, "x": 1}`, `"anyInEpisode"`, `{"any": true}`, `null`; `admissible.episode: {"anyInEpisode": true}` | — | — | `UNSUPPORTED_CONSTRUCT` at the rule, normal and preview; an omitted rule stays `SOURCE_INVALID` | — |
| 158 | Same-encounter regression | Cases 1–149 and their fixtures, unchanged | Unchanged | Unchanged | Unchanged digests (d1, d-ak1) and keys | Unchanged |
| 160 | Payload variants differing only in encounter (episode-only analogue of case 104) | Two occurrences of s1/r104@1: N1 and N0 | `Unresolved{Conflicting}` @s1/r104 (`PayloadConflict`) | Unknown(Conflicting) | Both variants encounter `NotConsulted` and Admissible; possible classes {Supporting}; material | Evidence Need K4; `CorrectRecord` s1/r104 |

### 7.5 Invariance checks

These must hold for every case:

| Change | Expected |
|---|---|
| Permute records, retractions, coverage statements, failures or rejected items | Identical result, causes, attribution and canonical trace (5.3) |
| Add an identical duplicate row of an existing `RevisionRef` | Unchanged |
| Add a row with an existing `RevisionRef` but a different payload | **Changes** that key to `Conflicting` (case 27). Correct: it is new contradictory data, not a duplicate |
| Add records of an undeclared source, another subject (not key-linked) or another record type | Unchanged; outside the envelope |
| Add a failure proven irrelevant by a stated dimension | Unchanged result; one more irrelevant-gap trace entry |
| Add the content of a gap proven irrelevant | Unchanged result: by the key-closed definition it holds no envelope occurrence (4.1) |
| Make a proven cross-boundary attempt available | Unchanged result; only the rejection diagnostic is added (pairs 64/20, 64/21, 1/22, 1/63) |
| Permute occurrences of a conflicted revision | Identical variant IDs, order and result (cases 70/71) |
| Add a duplicate row differing only in acquisition provenance | Unchanged result (case 59) |
| Add a key whose every possible current is out of domain, even with malformed history | Unchanged result (case 33) |
| Rename revision IDs consistently within a key | Unchanged result; only the canonical order may differ |
| Add a failure or statement with an unstated dimension inside the envelope | **May** block a `Known` result (cases 8, 40, 49). Correct: relevance or completeness is not established |

## 8. Decisions and remaining work

**Existing Stage A requirements applied.**

| Requirement | Stage A |
|---|---|
| Frozen inputs, no core I/O | §11.2 |
| Selection order: identity and correction history before scope | §4.4 |
| Per-query admissibility, with unresolved candidates kept | §4.6 |
| Absence is not falsity; negatives need sufficient coverage or explicit negatives | §4.1, §4.2 |
| Cause sets and Kleene composition | §4.1, §4.3 |
| No input-order winners | §4.4 |
| Bounded execution | §11.3 |
| Typed holes, preview-only, no Need from a hole | §2.3 |
| Typed finite-enum equality and disjointness | §6.5 |
| Stable Need identity, attempts as state, orchestrator ownership | §7 |
| Executable-graph cycles are compile errors | §6.3 |
| Pinned versions | §12.1 |

**Decisions proposed here.**

1. Source-scoped identity: `RecordKey` = (source, localId); `RevisionRef` = (source, localId, revision), with opaque revision IDs.
2. Chain boundary for this policy: type, subject and source are immutable; corrections and retractions are same-source only. A proven violation is rejected without changing its target, keeps its diagnostic and adds no cause. Undeterminable identity or authority stays unresolved. Gap irrelevance by type, subject or source is consistent with S1, with the one residual effect stated in 4.1.
3. The schematic authority rule `demo-policy/same-source-amend@1`, distinguishing authorized, proven unauthorized (rejected, no effect) and undeterminable authority (missing → `Missing`, malformed → `Invalid`, both outcomes possible).
4. Deterministic S1: duplicate and payload-conflict handling, edge classification, cycle detection by strongly connected component, heads, retractions, and possible currents `H ∪ {excluded, unknown}`. No current revision is invented.
5. A key-closed input envelope over a declared finite source set.
6. Coverage combination per cell (`Incomplete` > `Unknown`/malformed > `Complete` > Absent = Unknown), with no intra-snapshot supersession, explicit snapshot replacement, and current gaps distinct from attempt history.
7. Gap relevance: record type, subject or a disjoint source can prove irrelevance; value set, episode and encounter never do; unstated dimensions never do.
8. `explicit-assertion-v0` as one strict demonstration policy, with symmetric gap blocking and the materiality and cause-accumulation rules.
9. Need identity, the `ResolveConflict` example, deferred `CorrectRecord` fulfillment and no Need under unresolved scope.
10. Canonical ordering for representation only.
11. Payload equality, normative in [CANONICALIZATION.md](conformance/explicit-assertion-v0/CANONICALIZATION.md). Equality is defined over normalized payload values. The SHA-256 digest of RFC 8785 bytes only identifies variants.
12. Key-closed gap dimensions, under which irrelevance is exact. Conflicted revisions stay conflicts, and undeterminable envelope membership stays unresolved.
13. S1 defect scoping: only defects involving a possible current revision affect the result; others are historical diagnostics.
14. Fork fallback: several remaining heads with no current-affecting defect are a fork (`Conflicting`), so an unresolved S1 result never has an empty cause set.
15. S2 input rules (2.3):
    - Absent concept information is `Missing`, with a field-path reason.
    - A malformed component is `Invalid` (`CodeMalformed`).
    - Findings from different components accumulate.
    - Fictional identifiers must contain a non-`White_Space` character and are never normalized.
    - The same syntax binds the supplied expansion, where a violation is an invalid configuration.
16. The `encounter` rule on its own (2.4):
    - Outcomes are Matches, DoesNotMatch or Unresolved per possibility, and out-of-domain possibilities are not evaluated.
    - A malformed record encounter is `Invalid` (`FieldMalformed:encounter`).
    - `EncounterRef` syntax: nonempty, not whitespace-only, never normalized.
    - Context causes are kept unchanged, and record and context findings accumulate.
    - All stages read one snapshot.
    - How rules combine for one revision: 2.7.
17. The `episode` rule on its own (2.5):
    - The same outcome structure as 16, with `EpisodeRef` syntax stated for episodes on their own: nonempty, not whitespace-only, never normalized.
    - Absent is `Missing` (`FieldAbsent:episode`); malformed is `Invalid` (`FieldMalformed:episode`); an unknown context keeps its causes (`ContextUnknown:episode`); a mismatch is `OtherEpisode`.
    - A malformed or blank `Known` evaluation episode is an invalid configuration.
    - With record and context problems together, causes from both stay attributed; no evidence Need and no dependent `CorrectRecord` while the binding is unresolved (6.2, dependent obligations); the episode binding is deferred and resolved through its source declaration’s Need before reevaluation.
18. The `assertionKind` rule on its own (2.6):
    - `assertionKind` is `Field<AssertionKind>`. Absent is `Missing` (`FieldAbsent:assertionKind`); any present value that is not exactly a pinned code is `Invalid` (`FieldMalformed:assertionKind`); a recognized kind outside the authored set is `AssertionKindNotAllowed`.
    - The authored `in` set is validated against the pinned enum as program input; duplicates have no effect; an explicitly authored empty set allows no kind.
    - How rules combine for one revision: 2.7.
19. Combined S3 admissibility per possibility (2.7):
    - All rules match: `Admissible`; any definite mismatch: `Inadmissible`, even beside an unresolved rule; otherwise `UnresolvedAdmissibility`.
    - Within one revision or variant only. Every rule outcome, every mismatch reason and every unresolved finding with its origin is kept, in a fixed order.
    - No key-level outcome; materiality and the evidence result stay with S4–S6.
20. S4 selection (2.8):
    - Only a definite current, in-domain, admissible revision is selected; an admissible possibility never resolves history.
    - Unresolved history stays unresolved whatever its possibilities’ outcomes; materiality stays with S6.
    - A current, in-domain, inadmissible revision is retained as inadmissible; its other unresolved findings stay attached.
    - Unresolved candidacy beside inadmissibility is unresolved by candidacy, with both facts kept; its mismatch prevents `Supporting`/`Refuting` evidence; its S6 base-cause contribution is deferred.
    - Evidence handoff: each checked possibility’s exact payload is bound in S3 from S1’s retained variant and carried, by binding, to S4’s result for S5.
21. Per-record S5 criterion evaluation (3.5):
    - Input: an authenticated compiled package, a query ID, an S4 result produced by query-bound selection for exactly that package and query, and one of its own possibilities; the payload only through the handoff.
    - Selected possibilities and those blocked only by uncertainty are evaluated; inadmissible, out-of-domain and marker possibilities are `NotEvaluated`, which is not a value.
    - Absent is `Unknown{Missing}`, any other non-code value `Unknown{Invalid}`; codes compare exactly; the criteria are independent; traces have one step per sub-expression.
    - The query-to-evidence association is enforced: query-bound selection takes only runtime inputs, constructs S1 from the query’s configuration, and binds its S4 result to the exact package object and query ID; S5 rejects any other result as a configuration error.

22. Per-record S5 classification (3.6):
    - Same boundary and checks as 3.5; criterion values are computed, never supplied.
    - True/False `Supporting`, False/True `Refuting`, False/False `NonInformative`, any `Unknown` `Unclassified` with the deduplicated union of the `Unknown` criteria’s causes in Stage A order (confirmed on review); detailed attribution stays in the criterion findings, and history and admissibility causes stay separate. True/True is an internal invariant failure, unreachable through compiled criteria; a plain error suffices for this subset (confirmed on review).
    - `NotEvaluated` possibilities get no class; classification never selects, resolves history or establishes the query.

23. Key-level possible classes (3.7):
    - Same boundary as 3.5 with a key object of the bound S4 result; the key’s ownership is checked even when it has no possibilities.
    - Per possibility: its definite class; `Unclassified` adds every assertion class but not `excluded`; unresolved candidacy or admissibility adds `excluded`; inadmissible, out-of-domain and `excluded` possibilities add only `excluded`; `unknown` adds every class including `excluded`; unresolved history adds nothing. The key’s set is the union, in canonical order.
    - Each contribution names its basis; the key’s S4 status is unchanged; a singleton resolves nothing; no materiality is decided.
    - Confirmed on review (2026-10-29): `unknown` includes `excluded`, since its content could be out of domain or inadmissible; unresolved candidacy adds `excluded`, since the record could fail domain membership; an unknown assertion alone does not imply exclusion.
24. Whole-criterion holes in preview compilation (3.5 Preview, case 52):
    - Syntax: the existing typed hole, `type: "Decision"`, replacing an entire `establishes` or `refutes`; holes inside criteria remain `UNSUPPORTED_CONSTRUCT`; no `over` member (the position fixes the binding `c`).
    - The sibling criterion and every other setting are validated as in a complete contract; normal compilation reports `UNRESOLVED_AUTHORING_HOLE` per hole and produces no `CompiledPackage`.
    - Preview representation: kind `explicit-assertion-v0-incomplete`, criteria as `complete` or `hole` slots, disjointness `Pending` with the hole IDs and obligation locations; the query and its dependents carry markers.
    - Compilation only: preview evaluation, and EA-052a’s `Marker` and `refutes` True facts, remain outstanding.
    - Fixtures EA-052a and EA-052b corrected to this syntax (2026-10-29, confirmed on review): `over` removed, `explains` added, expected outcomes unchanged.
25. Query-bound preview evaluation (3.5 Preview evaluation, cases 50 and 52):
    - A separate entry point taking an authentic `PreviewPackage`, a query ID and runtime inputs only; the normal entry points keep rejecting preview packages.
    - A whole-contract hole runs no stage. An incomplete contract runs S1–S4 from its complete settings; each eligible possibility gets the complete criterion’s 3.4 value and a `Marker` per hole slot; eligibility as in 3.5.
    - The query marker survives an empty snapshot; disjointness stays `Pending`; no classification, possible classes, materiality, evidence result or Need; publication blocked.
    - A complete query inside a `PreviewPackage` is rejected by this entry point: a scope restriction, since per-record preview would need no S6 and only the final query result does.
    - `Evaluated` with two markers (both criteria holed) means the slots were processed, not that evidence established anything.
    - Confirmed on review (2026-10-29), with I4 complete as an experimental increment.
    - EA-050’s hole gains the required `explains` (P6); expected outcomes unchanged.
26. S6 gap relevance, the first I5 slice (4.1 "Gap relevance boundary", cases 135–136):
    - Snapshot statements enter with query-bound selection and are recorded privately against its S4 result, with the subject and that run's S1 result; gap relevance takes only the package, query and that S4 result.
    - Cells per declared source (`Absent` when nothing establishes or affects a cell); every non-`Complete` cell is a relevant gap.
    - Failures and rejected items: irrelevant only by a stated, well-formed, different record type or subject, or by stated sources disjoint from the declared set under a same-source correction rule; value set, episode, encounter and unstated dimensions never prove.
    - S1's unattributable retractions and unidentified occurrences are rejected items of the same evaluation; S1 history defects and boundary rejections are not gaps.
    - Clarifications reviewed 2026-10-31 (1–4, 6–8 accepted; 5 revised to reject unrecognized members). Snapshot statements are validated as plain JSON before canonicalization; gap and statement identities are structured and collision-safe. Base results, materiality of unresolved records, cause attribution and the final evidence result remain unimplemented.
27. S6 step A base result (4.2 "Step A boundary", cases 137–141), proposed:
    - Same boundary as gap relevance; classifications, possible classes and gaps are derived from the bound S4 result, never supplied.
    - *S* and *R* only from selected keys' classifications; unresolved keys and selected `Unclassified` records never enter them.
    - Rule 1 `Conflicting` with both sides; rules 2–3 provisional `Known`; rule 4 with no base cause; rule 5 by the decision table, with S2 key candidacy deciding "seen".
    - Unresolved candidacy beside inadmissibility (2.8) is an unresolved candidate: no `Missing`, no base `Inadmissible`, `InsufficientEvidence` from {`excluded`} (decided on review, 2026-11-02; case 141). An `unknown` marker is potentially in domain (confirmed).
    - Materiality (step B), the cause union and attribution (step C), the final evidence result and Needs remain unimplemented.
28. S6 step B materiality (4.2 "Step B boundary", cases 142–144), proposed:
    - Same boundary as step A; the base and possible classes are derived from the bound S4 result, never supplied.
    - Unresolved records are the S4 `Unresolved` keys and the selected `Unclassified` keys; their 3.7 possible classes decide materiality by the 4.2 table.
    - Every record is judged against the original step A base (the row is fixed once); only a `Known` base can change, and only to `Unresolved`.
    - The cause union and attribution (step C), the final evidence result and Needs remain unimplemented.
29. S6 step C cause union and attribution (4.2 "Step C boundary"), proposed; its two readings confirmed on review (2026-11-02):
    - Same boundary as steps A and B; base causes, relevant gaps, materiality and every origin cause are derived from the bound S4 result, never supplied.
    - The union of base causes, relevant gap findings and every material record's origin causes over all its possible current revisions or variants; nothing from immaterial records or irrelevant gaps; no aggregation for a `Known` status.
    - Each cause keeps a structured, collision-safe origin; only identical entries merge, apart from one entry per context binding, cause and reason.
    - Confirmed (no fixture exercises it): S3 findings retained beside a definite mismatch (2.7) on a possible current of a material record are attributed. They explain the key's uncertainty; an attributed problem does not by itself need correction.
    - Confirmed (no fixture has two affected revisions): a context finding is one entry per binding, cause and reason, with the affected revisions of material keys only in sorted, deduplicated `refs`.
    - Fixture coverage is the projection (cause, origin label, stage, reason, `refs`); the EA-083/EA-092 S1 limitation stays open and is not settled by step C.
    - The final evidence result, `candidateEvidenceIds` and Needs remain unimplemented.
30. Final query evidence (5.1 "Query evidence boundary", cases 145–148), proposed; confirmed on review (2026-11-02):
    - Same boundary as steps A–C; status, causes, *S*/*R* and candidate membership are derived from the bound S4 result, never supplied.
    - `Known` lists only definitely selected *S* or *R*; `Unresolved` keeps step C's causes unchanged and lists candidates by 5.1 membership, independent of materiality.
    - References are structured `NodeRef`s in 5.3 tuple order; the fixture string is a display projection.
    - Confirmed: `Known` `provenance` is the distinct acquisition provenance of each supporting reference's occurrences, in deterministic order; missing provenance is an explicit `null`, never manufactured.
    - Needs, predicate projection (5.2) and program execution remain unimplemented; the result is not passed to the isolated executor.
31. Query decision (5.2 "Query decision boundary"), proposed:
    - Same boundary as 5.1; the evidence is computed from the bound evaluation, never supplied.
    - The 5.2 table on status, value and causes only, through the isolated executor's own projection, so the two cannot diverge; references stay in the retained evidence.
    - Every evaluation fixture's `decision` matches exactly (123); no expectation was changed.
    - Needs, program execution, preview evidence and I6 remain unimplemented.

**Possible conflicts needing a Stage A amendment.** None found. Items to confirm:

- (a) The disjointness obligation relies on §6.5’s enum analysis being mandatory for this policy.
- (b) Using `ref` for every dependency follows the minimal model’s proposed narrowing of §2.2, which is not yet accepted.
- (c) Bounded policy choice: coverage status drives sufficiency. A cell that cannot be established `Complete`, including one with contradictory statements, is a gap with cause `InsufficientEvidence`. Contradictory statements remain explicit diagnostics. Underlying causes are retained where they apply (e.g. `Invalid` from a malformed statement). No new cause is introduced and Stage A semantics are not broadened.

**Query/predicate split.** The query carries the reasoning. A projection-only Predicate is optional naming and composition structure. No node kind is added or removed.

**Conformance fixtures.** [conformance/explicit-assertion-v0/](conformance/explicit-assertion-v0/README.md) holds machine-readable fixtures for cases 1–155 and 160 (156–158 are named in `index.json` with their non-fixture evidence), mapped by case number, with expected outputs written from this contract. They are proposed, like this document.

**Remaining items.**

1. **`CorrectRecord` fulfillment (`fulfilled_by`, §7)** remains deferred. Fixtures verify emission only.
2. **The contract digest `d1`** is a symbolic label. Computing a contract digest needs the canonical source/IR schema (Stage A §17 item 7).
3. **Numeric payload fields.** `DemoAssessment` has none. A future record type with numeric fields would need a numeric-equality rule beyond RFC 8785 serialization.
4. **The reevaluation sequence (6.3)** spans orchestrator attempt events, which have no fixture format yet. It is not part of the fixture set.

**Next smallest task.** Specify the minimal orchestrator-event format, so the 6.3 Need sequence can become a multi-revision fixture.
