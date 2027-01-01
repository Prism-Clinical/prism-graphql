## Public boundary

```ts
import { experimentalResolveRevisionHistory, DEMO_AUTHORITY_RULE } from '@prism/pathway-language';

const result = experimentalResolveRevisionHistory({
  envelope: { recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s1', 's2'] },
  authorityRule: DEMO_AUTHORITY_RULE, // the only supported rule: demo-policy/same-source-amend@1
  revisions,   // raw revision occurrences (JSON), exactly as in the fixtures' `input.records`
  retractions, // raw retraction occurrences (JSON)
});
```

The function is pure: no I/O, no clock and no input mutation. For each record key in the envelope it returns a `KeyResolution` (`src/s1/types.ts`):

| Field | Meaning |
|---|---|
| `status` | `Current`, `Retracted`, `NoRecord` or `UnresolvedRevision` |
| `current` | The current `NodeRef`, for `Current` only |
| `causes` | Active S1 causes in Stage A order, for `UnresolvedRevision` only |
| `possibleCurrent` | *H* ∪ *X*: nodes (with a variant digest for a conflicted revision), `excluded`, `unknown` |
| `activeDefects` / `historicalDefects` | Defects with cause, reason, subject, involved revisions and active additions. Historical defects are trace diagnostics (`HistoricalDefect`), never causes. A step 7 fallback fork (contract §2.1) is an active `Fork` whose subject is the key and whose `involves` are the remaining heads |
| `revisions` | Every revision with its state (`head`, `superseded`, `retracted`, `rejected`, `outOfEnvelope`) and its variants: digest, canonical payload, membership, and occurrences. Each occurrence has its provenance, `undeclaredPaths` and `undeclaredFields` (path and verbatim value) |
| `diagnostics` | Target-side traces (`CrossKeyCorrection`, `CrossKeyRetraction`, retractions of out-of-envelope, rejected or superseded revisions) |

The `S1Result` also lists:

- `retractions`: one `RetractionInfo` per retraction identity from a declared source (below);
- `rejections` (unauthorized and cross-boundary items);
- `outsideEnvelope`;
- `unidentified` occurrences, which lack identity, are not RFC 8785 representable (a lone surrogate or non-finite number anywhere in the occurrence, member names included), or are cyclic or nested more than `MAX_JSON_DEPTH` (32) levels deep. Depth counts the occurrence as level 1 and covers everything S1 canonicalizes or retains (identity, payload, provenance, undeclared fields). The reason names the path, and nothing past the limit is visited. Such an occurrence is never a configuration error. It is not attached to its key, so a rejected correction or retraction does not apply, and S6 reports it as a relevant `Invalid` gap;
- `unattributableRetractions`.

**Retraction trace.** Each `RetractionInfo` (`src/s1/types.ts`) has:

| Field | Meaning |
|---|---|
| `ref` | Retraction identity (`key.source`, `id`) |
| `key` | The retraction’s own `key` when every variant names the same one, else `Disagreed`. `key` is payload, so no single occurrence speaks for the group |
| `variants` | Each distinct payload: the `key` it names, `digest`, `canonicalPayload` (`key`, `target`, `author`), `target` as received (`RevisionRef`, or `Absent` / `Malformed`; never inferred) and every `occurrence` with provenance and undeclared fields |
| `authority` | `Authorized`, `Unauthorized`, `Missing` or `Malformed` (contract §1.3), or `NotEvaluated` when an earlier step 6 row (conflict, unattributable target, cross-key, target outside the envelope, out-of-envelope, rejected or absent target) decided the effect |
| `effect` | `Removed`; `NoEffect` (`TargetSuperseded`, `TargetRejected`, `TargetOutOfEnvelope`, `TargetKeyOutsideEnvelope`); `Rejected` (`Unauthorized`, `CrossKeyRetraction`); `Defect` (cause and reason: `RetractionTargetAbsent`, `RetractionAuthorityMissing`, `RetractionAuthorityMalformed`, `RetractionConflict`); or `Unattributable` (`Missing` / `Invalid`) |

A `Defect` effect says only that the defect was recorded. Whether it is still active is in the target key’s `activeDefects` / `historicalDefects`, under subject `{kind: 'retraction', ref}`. Retractions from undeclared sources are not traced here; like revisions, they appear only in `outsideEnvelope` and are never evaluated. Their content is auditable only from the original frozen snapshot, which callers must retain.

Identity tuples (`RecordKey`, `RevisionRef`, `RetractionRef`, `NodeRef`) are objects. Display strings exist only in the tests, for comparing with the fixtures’ notation.

**Determinism.** Every decision is taken over sets keyed by identity. Input order, revision-ID order and timestamps never choose a revision. Output lists are sorted canonically (contract §5.3) for representation only. Occurrences with identical provenance are ordered by their remaining content. The only field that follows input positions is `Occurrence.inputIndex`, which is kept for traceability.

**Undeclared fields.** Declared fields are looked up in a `Map`, never with `in` or indexing on an object literal, so a JSON property named `constructor`, `__proto__`, `toString` and so on is an ordinary undeclared field. It is excluded from the payload and digest, reported in `undeclaredPaths`, and kept verbatim in `undeclaredFields`.

**Payload identity.** Which fields are payload, and which payloads are equal, follows CANONICALIZATION.md. Since card P4.4 the digest is `idHash` (SHA-256 of deterministic CBOR, `src/identity/encode.ts`) of `{ scheme, payload }`. The scheme is `ppl-record-payload/1` for a record and `ppl-retraction-payload/1` for a retraction. Digests from before P4.4 have no scheme name and are never compared with these. Inside a field an object is hashed as `{ members: … }` and a number as `{ number: text }`, so no two different values share a digest. The text of a number is its normal form (R-REC-2), so a number that 64 bits cannot hold is neither rounded nor refused. `canonicalPayload` is the payload's RFC 8785 text with the numbers in that form. Outside the payload, in provenance and undeclared fields, a result shows a number that 64 bits cannot hold exactly as its text. The same holds for a snapshot statement, whose digest has the scheme `ppl-statement/1` (card P4.6).

**Identities of the assessment loop.** Since card P4.5 the provider's question, the content of a snapshot, an answer and the record made from it also have `idHash` digests, in the same form. The schemes are `ppl-assessment-descriptor-digest/1`, `ppl-snapshot-content/1`, `ppl-assessment-response/1` (also the envelope an answer is sent in) and `ppl-assessment-response-record/1`. An answer in the envelope `/0` is refused as `WrongEnvelope`. What must share an identity and what must not is in the tables of `src/__tests__/identity/`.

**The text of a payload.** `payloadText` in `src/s1/payload.ts` writes it: members in the order of their names by UTF-16 code unit, no spaces, and each number bare and exact. That is the form of RFC 8785 but for the numbers, which RFC 8785 rounds to 64 bits. Until card P5.9 the library `canonicalize` wrote it. It is kept in a result to be read and to order results whose own fields are equal. It is never hashed.
- **Test:** `src/__tests__/canonical-json.test.ts` checks it against all 24 RFC 8785 Appendix B number vectors and the §3.2.3 sample, with expected strings copied from the RFC. It also checks that members named `toJSON`, `__proto__` and `constructor` are ordinary.
- **Lone surrogates** are refused before the text is written (`dataProblem`).

