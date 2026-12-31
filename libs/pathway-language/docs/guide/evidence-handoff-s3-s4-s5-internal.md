### Evidence handoff (S3 → S4 → S5; internal)

Mechanism: an **internal immutable association**, not payloads in the output (`src/handoff.ts`).

- **Binding in S3.** For each checked possibility, S3 binds a deep-frozen copy of the payload S1 retained for that exact revision, and for that exact digest when a revision is conflicted. It is parsed from the variant’s canonical bytes with the existing `retainedPayload`, while S3 reads the same `s1` as its rule checks. A private `WeakMap` keys it by the possibility object of the result that owns it.
- **Rebinding in S4.** `experimentalSelect` binds the same payloads to its own result’s possibility objects, position for position.
- **Reading it back.** S5 criterion evaluation (below) uses the internal accessor `selectionEvidence(s4, possibility)` (`src/s4/select.ts`); `admissibilityEvidence(s3, possibility)` is its S3 counterpart. Neither is exported from the package index.

Guarantees:

- **One snapshot.** There is no lookup by record identity and no snapshot parameter, so the binding is never reconstructed from IDs. An accessor accepts only a result its stage produced in this process, and only that result’s own possibility objects.
- **Exact revision and variant.** Distinct variants keep distinct payloads. A corrected key supplies its current revision’s payload.
- **Explicit failure.** A copy (`JSON.parse(JSON.stringify(r))`), a spread or a fabricated object, or a possibility of another result, even one with identical identity and content, throws `EvidenceHandoffError`. So does any missing binding. It is never patient uncertainty, and another payload is never substituted.
- **Scope.** Every checked possibility has a payload, including inadmissible ones and the alternatives of unresolved keys. `excluded`, `unknown` and out-of-domain possibilities have none. Reading a payload never changes a disposition.
- **Immutability.** Payloads are deep-frozen copies. Editing the original records, the S1 result or a returned payload changes nothing.
- **Unchanged output.** No result field or ordering changed, and serialized S3 and S4 results are exactly as before.

**Lifetime and serialization limit.** A binding lives as long as its in-process result object. Serializing a result drops it by design, so evidence cannot be read from a stored or transmitted result. S5 must run on the in-process result of the same evaluation, or evaluation must start again from the snapshot.

