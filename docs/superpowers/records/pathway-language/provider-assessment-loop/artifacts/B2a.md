# B2a — Response binding and trust contract (proposal)

Status: in-review. B2a-P1 to B2a-P6 owner-approved on 2026-12-03 as revised in `a1b697e` (§8); independent acceptance pending.
Base commit: `15be957` (B1 accepted). **Date:** 2026-12-03. No code, schema file, program, corpus or engine change.

## Given → produced

Given the approved B1 descriptor (B1-P1), its binding rule (B1-P2) and request scope (B1-P3), the existing Need key ([need-identity-proposal §3](../../need-identity-proposal.md)) and `experimentalQueryNeed`, this slice produces one proposed contract for a pure response validator:

- what a request record, a response envelope and a trusted actor context contain, and who owns each field;
- how a response is recognized as current, stale, replayed or wrongly bound;
- the outcome classes, rejection reasons and validation order.

B4 would implement it. B2b decides what an accepted or duplicate outcome does to evidence and the next input. The recommended options below marked **P** are owner-approved as recorded in §8. Nothing is implemented; independent review remains required.

## Authority and decisions

- **Approved, preserved unchanged:** D-A1-1; B1-P1 (descriptor, `ReportedAssertion`, tokens `affirmed`/`denied` → `AssertionValue.Affirmed`/`Denied`); B1-P2 (request binds Need key **and** exact descriptor; descriptor-only edits keep the Need digest); B1-P3 (explicit selection; Known → none; unknown scope → deferred; preview rejected; descriptor complete).
- **Contracts reused:** Need key and RFC 8785 + SHA-256 structured digests ([need-identity-proposal](../../need-identity-proposal.md) §§2.3–3); `experimentalQueryNeed` outcomes and configuration errors ([first-program contract](../../first-program-implementation-contract.md) §8); Stage A [§7](../../../../specs/2026-09-30-pathway-language-stage-a-spec.md#7-data-acquisition-needs-and-external-models) ("`fulfilled_by` validates subject, scope, type, … provenance and authority"; "idempotent by request identity") and [§9.1](../../../../specs/2026-09-30-pathway-language-stage-a-spec.md#91-distinct-input-actions).
- **Owner-approved decisions:** B2a-P1 to B2a-P6 below, owner: project owner; approval recorded in §8. Clinical adjudication is not needed: no proposal changes clinical meaning.

### What B2a decides versus what B2b decides

| Decision | B2a proposes (validation) | Left to B2b (evidence) |
|---|---|---|
| D-A3-3 | Trusted actor context and authority check (B2a-P2) | Action type under §9.1 (attestation vs observation), provenance mapping of the actor |
| D-A3-4a | Descriptor digest, request record, response binding (B2a-P1) | — |
| D-A3-4c | Outcome classes, reasons, order (B2a-P3) | — |
| D-A3-4e | Old contract and old descriptor recognized and rejected (B2a-P4) | — |
| D-A3-5 | Response identity, semantic equality, one answer per request (B2a-P5) | What a `duplicate` outcome returns and that it appends nothing |
| D-A3-6 | Stale submission rule (B2a-P6) | Next-snapshot identity, parent linkage, where accepted-response identities are recorded |
| D-A3-1, D-A3-2 | Not touched | Coverage basis and response source, in full |

## Result

### 1. Descriptor identity — B2a-P1 (D-A3-4a encoding)

**P.** The descriptor digest is a structured value computed the same way as the contract digest:

- **Projection:** `{"scheme":"ppl-assessment-descriptor-digest/0","prompt":…,"answerType":…,"answers":…}`, taken from the compiled descriptor exactly as B1-P2 retains it (no trimming, case folding or Unicode normalization).
- **Excluded:** the source pointer (navigation only, per B1-P2), the owning query (already in the Need key), and anything from runtime input.
- **Bytes and hash:** UTF-8 of RFC 8785 (existing `canonicalJson`), SHA-256, lower-case hex.
- **Value:** `{"scheme":"ppl-assessment-descriptor-digest/0","sha256":"<64 hex>"}`. Equality is byte equality of the RFC 8785 serialization, as for Need keys.

Values computed for the B1 fragments (Verification §1): G `7dcc3fde…309d07`, H `407d1a0c…1f3ee1`. Adding one trailing space to the G prompt gives `93f437c9…22a0f0`, so any wording edit is a different descriptor, as B1-P2 requires.

**Alternative considered:** carry the full descriptor text in every request and response and compare content. Same meaning, but larger envelopes and a second canonicalization rule for comparison. Not recommended.

**Request record (P).** The trusted harness issues a request from a B1-P3 request candidate. A request record is trusted, recorded input:

```json
{
  "requestId": "req-g-1",
  "needKey": {
    "query": { "package": "trial.gerd.synthetic-assessment", "id": "q.demo" },
    "contractDigest": { "scheme": "ppl-query-contract-digest/0", "sha256": "c1c3715f5f52f162d82415ffcea4c3374b6ce82f5be580822fe239f65bcd9e93" },
    "subject": "P1", "episode": "E1", "encounter": "N1"
  },
  "descriptorDigest": { "scheme": "ppl-assessment-descriptor-digest/0", "sha256": "7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07" },
  "originSnapshot": "snap-1"
}
```

`requestId` is an opaque string assigned by the harness, unique in the request set. It is a request-instance (dispatch) identity, not the Need key: the same key on reevaluation is not a new request, and a new request for the same key gets a new ID. **Alternative:** derive `requestId` as a digest of `{needKey, descriptorDigest, originSnapshot}`. That is deterministic but merges request instances into Need state, which Stage A §7 and the identity contract keep apart. Not recommended.

**Encounter of origin (R7 §3.5; R8b).** Under an episode-only contract (`admissible.encounter: {"anyInEpisode": true}`) the Need key has no `encounter` (R7 D-R7-2(b)). The request record then adds `originEncounter`: the encounter context it was issued in, an EncounterBinding (`{"known": EncounterRef}` or `{"unknown": [causes]}`) captured from the same input that produced the key, unknown causes included. It is present iff the key has no `encounter`; a same-encounter request never has it. It is trusted request state: never part of the key, the fingerprint or the response envelope.

### 2. Response envelope and trusted context — B2a-P2 (D-A3-3, trust part)

**Envelope (P).** Both examples use the same envelope; only the values differ.

```json
{
  "envelope": "ppl-assessment-response/0",
  "requestId": "req-g-1",
  "responseId": "resp-g-1",
  "binding": {
    "needKey": { "query": { "package": "trial.gerd.synthetic-assessment", "id": "q.demo" }, "contractDigest": { "scheme": "ppl-query-contract-digest/0", "sha256": "c1c3715f5f52f162d82415ffcea4c3374b6ce82f5be580822fe239f65bcd9e93" }, "subject": "P1", "episode": "E1", "encounter": "N1" },
    "descriptorDigest": { "scheme": "ppl-assessment-descriptor-digest/0", "sha256": "7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07" },
    "originSnapshot": "snap-1"
  },
  "answer": "affirmed"
}
```

H uses `requestId: "req-h-1"` and `responseId: "resp-h-1"`, with a corresponding trusted H request record at `snap-1`. H is otherwise identical in shape: `needKey.query.package` `trial.uti.synthetic-symptom-absence`, contract digest `194fdf840372a4f2883d5a8ab2ece55f58be2bfce98a71de1d67fb3bf2b5e5cb`, descriptor digest `407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1`, and, for the A2 story, `"answer": "denied"`.

`binding` echoes what the responder was asked. It is compared with the request record, so a misrouted answer is caught even when its `requestId` is valid (PA-009/010/012).

The envelope has **no** actor, role, permission, coverage, source, deadline, time or Finding member. Any extra member is malformed, so a self-declared `"role":"provider"` can never authorize anything.

**Trusted actor context (P).** Supplied separately by the harness, never by the responder:

```json
{ "actorId": "synthetic-provider-1", "grants": [ { "action": "respond-assessment", "subject": "P1" } ] }
```

The actor is authorized for a request if and only if a grant has `action` `respond-assessment` and `subject` equal to the request's `needKey.subject`.

**Synthetic harness trust assumptions:** whoever writes the context file is trusted. There is no authentication, credential, signature or production authorization. Real actor authentication remains later orchestration (SPEC §6). `ClinicianDocumented` or any other `assertionKind` never implies authority.

**Alternative:** grants scoped to a request ID or a package instead of a subject. Narrower, but the harness then has to mint a grant per request. Not recommended for this increment.

**Field ownership:**

| Field | Owner (who asserts it) | Consumer |
|---|---|---|
| Request `requestId`, `needKey`, `descriptorDigest`, `originSnapshot`, and `originEncounter` iff the key has no `encounter` (R8b) | Trusted harness, from a B1-P3 candidate | Validator (lookup, binding, currency); B2b (request link in provenance) |
| Envelope `envelope` | Responder (version tag) | Validator (structure) |
| Envelope `requestId` | Responder, copied from the request | Validator (lookup) |
| Envelope `responseId` | Responder | Validator (replay, P5); B2b (evidence identity) |
| Envelope `binding.*` | Responder, copied from the request | Validator (binding check only); never used as truth |
| Envelope `answer` | Responder (the provider's answer) | Validator (token check); B2b (mapped assertion) |
| Context `actorId` | Trusted harness | Validator (semantic payload, P5); B2b (provenance) |
| Context `grants` | Trusted harness | Validator (authority) |
| Current compiled package and current evaluation input | Trusted harness | Validator (currency, recomputed Need) |
| Snapshot-content bindings (representation defined by B2b) | Trusted harness, recorded before validation | Validator step 1: compare current content with its recorded snapshot-ID binding (§6) |
| Prior-acceptance ledger: `(requestId, responseId, payloadDigest)` | Recorded by the next-input step (B2b/B6 define where) | Validator (replay, one answer per request) |

### 3. Outcomes and validation order — B2a-P3 (D-A3-4c)

**Validator inputs:** a normal `CompiledPackage`, the current `QueryNeedInput` fields, the request set, the prior-acceptance ledger, the harness-owned snapshot-content bindings (§6; representation defined by B2b), the trusted actor context, and the submitted value, as untrusted JSON. There is no clock input.

**Outcome classes (P):**

| Class | Meaning | Effect |
|---|---|---|
| Configuration error (thrown) | Harness defect: preview or invalid package; malformed current input, request set or context; duplicate request IDs; a snapshot ID whose current content differs from the content bound to that ID (§6); or an inconsistent ledger (ledger rules below) | Abort at the step that detects the defect; no acceptance or evidence change. Step 12 may already have evaluated the query. Same class as `QueryNeedConfigurationError` |
| `malformed` (returned) | Submission is not a structurally valid envelope | No evidence, Need unchanged. Never False, Unknown or a rejection reason |
| `rejected{reason}` (returned) | Well-formed envelope, not acceptable | No evidence, Need not closed, input unchanged |
| `duplicate{requestId, responseId}` (returned) | Exact replay of an accepted response | B2b decides; required to append nothing |
| `accepted{…}` (returned) | Passes every check | Handed to B2b/B5 |

**Structure rules for `malformed`:**

- The envelope is a plain JSON object with exactly the members shown.
- `envelope` equals `ppl-assessment-response/0`.
- The IDs and `originSnapshot` are non-empty strings without lone surrogates, the same rule as the identity boundary.
- `needKey` has exactly the five Need-key members, or exactly the four without `encounter` (the responder may echo either shape; R7 §3.5, R8b); every scope component present is a string, so `{unknown}` is malformed. `binding` never has `originEncounter`: if present it is `malformed{UnexpectedMember}`.
- Each digest is `{scheme, sha256}` with 64 lower-case hex characters.
- `answer` is present. Any JSON value is structurally allowed: a wrong value is a rejection, not malformed input (PA-015 versus PA-016).

**Ledger consistency rules (P).** The ledger is a set, so the result never depends on entry order.

- Entries that are identical in `(requestId, responseId, payloadDigest)` are allowed and treated as one entry.
- An entry naming a request not in the request set is a configuration error.
- Two entries with the same `(requestId, responseId)` and different payload digests are a configuration error.
- Two entries for one `requestId` with different `responseId` values are a configuration error, because P5 allows one accepted response per request.

These are checked in step 1, before any submission is read.

**Order (P).** Checks run in the listed order; the first returning or throwing step decides the outcome. Step 1 is not a global preflight for every query-dependent defect. An earlier returned outcome prevents later checks from running; errors from a query-dependent operation throw when that operation is reached, including digest computation and the Need computation in step 12.

1. Query-independent configuration (throw): package authenticity/kind, input capture, request-set structure, ledger consistency, trusted actor context and snapshot-content bindings. Compare the current snapshot content against the harness-owned binding input (§6); this check does not infer content identity from a Need key. B2b defines the binding representation and comparison before B4 implements it. Each request record's `originEncounter` is present iff its key has no `encounter`, and is a well-formed EncounterBinding (R7 §3.5; R8b).
2. Structure → `malformed{path, problem}`.
3. `requestId` not in the request set → `rejected{UnknownRequest}`.
4. Replay: `(requestId, responseId)` is in the ledger. Equal payload digest → `duplicate`; different → `rejected{ResponseIdCollision}` (P5).
5. The request already has a different accepted `responseId` → `rejected{RequestAlreadyAnswered}` (P5).
6. `binding` differs from the request record → `rejected{BindingMismatch, components}`. Components are listed in fixed order: `query`, `contractDigest`, `subject`, `episode`, `encounter`, `descriptorDigest`, `originSnapshot`. `encounter` compares presence as well as value: present in one key and absent in the other is `[encounter]` (R8b).
7. The request's `needKey.query.package` is not the current package ID → `rejected{WrongPackage}`.
8. The current package has no declaration with the request's query ID, or that declaration is not an EvidenceQuery → `rejected{QueryNotInProgram}`. This covers a removed query, a renamed query (the old ID is gone) and a query replaced by another declaration kind. It is a legitimate program change, not a harness error, so it is a rejection. It is checked before any digest is computed.
9. The current compiled contract digest for that query differs from the request's → `rejected{StaleContract}` (P4).
10. The query has no assessment descriptor, or its digest differs from the request's → `rejected{StaleDescriptor}` (P4).
11. The current input snapshot ID is not `originSnapshot` → `rejected{StaleSnapshot}` (P6).
12. Recompute `experimentalQueryNeed` on the current input. Query-dependent configuration errors discovered here throw; they are never converted into malformed, rejected or patient-uncertainty outcomes. If it is not an evidence Need with a key byte-equal to the request's → `rejected{NoCurrentNeed, current: none | deferred(bindings) | key components}`. A request key whose shape (with or without `encounter`) contradicts the current key's, under an equal contract digest, is an inconsistent request record: a configuration error in either direction, never decided from the responder (R8b).
    **12a.** Episode-only requests only (R7 D-R7-5(a); R8b): if `originEncounter` and the current context encounter are not both known with the same EncounterRef, or both unknown (causes not compared) → `rejected{OriginEncounterChanged}`. Nothing is recorded or requested; a new request at the new encounter is a separate, explicit issue.
13. No matching grant → `rejected{Unauthorized}`.
14. `answer` is not exactly `"affirmed"` or `"denied"` → `rejected{AnswerNotInDescriptor}`. There is no case folding, no coercion of `true`, `1` or `"yes"`, and enum names such as `"Affirmed"` are not tokens.
15. Otherwise `accepted{requestId, responseId, needKey, descriptorDigest, originSnapshot, [originEncounter,] actorId, answer, reportedAssertion, payloadDigest}`; `originEncounter` is the request's, present only for an episode-only request (R8b). `reportedAssertion` is the B1-P1 enum target. It is not a Finding or query truth.

**Query-dependent defect contrast (F2):** with a well-formed snapshot binding and `contextEncounter: {known: "N\ud800"}`, input capture can pass while query-bound identity rejects the lone surrogate. A malformed envelope returns at step 2; a wrong-subject binding returns at step 6; an otherwise valid submission that reaches step 12 throws `QueryNeedConfigurationError`. These are intentional consequences of ordered validation, not a promise that step 1 diagnoses every defect. None produces accepted evidence.

**Why this order:**

- Replay (4–5) precedes the currency checks, so an exact resubmission after B6 forms snap-2 is still a `duplicate` with no effect, not a misleading `StaleSnapshot`.
- Identity (6–12) precedes authority (13) and answer (14). Because the first failing step decides, the result is deterministic. Reporting only the first failure is intentional.

**Unknown bindings (B1-P3, D-A3-4d).** No request record can exist for a deferred Need, so the harness never issues one. A submission whose current Need is deferred is rejected at step 12 with the ordered binding names. No partial key is formed (PA-021).

**Forged acceptance (PA-032).** `accepted` must be a value that B5 can verify came from the validator. B4 should reuse the existing internal WeakMap handoff pattern (`handoff.ts`, the S3→S4 evidence binding). That is a routine implementation choice under this contract, not a new semantic. A success-shaped plain object is a configuration error at B5.

### 4. Old contract and question-only edits — B2a-P4 (D-A3-4e, PA-014)

Two cases are recognized separately and rejected. Neither relabels the old answer as a response to the current question.

| Variant | What changed | How it is recognized | Outcome |
|---|---|---|---|
| PA-014c (A3's original) | Source, criteria or another digested contract member | Step 9: recomputed contract digest ≠ request `needKey.contractDigest`. The current Need key also differs, so key comparison alone would catch it too | `rejected{StaleContract}` |
| PA-014q (B1 review O1) | Prompt or answer mapping only | Need key **identical**: the contract digest does not cover the descriptor (B1-P2). Step 10 catches it: recomputed descriptor digest ≠ request `descriptorDigest`. A key-only check would wrongly accept here | `rejected{StaleDescriptor}` |

**PA-014q worked example:** a G request is issued with descriptor `7dcc3fde…`. The author then appends a space to the prompt. The program still compiles to Need key digest `c1c3715f…`, but the descriptor digest is now `93f437c9…`. The old response's `binding` still matches its request record (step 6 passes). Step 10 rejects it, because the question the provider answered is not the question the program now asks.

**Proposed handling (P):** reject; record nothing as evidence; leave the Need open. If still unresolved, the harness may issue a new request under the current descriptor and contract. The rejected submission remains in the harness's own record. Persisting it is not part of this contract.

**Alternatives:**

- **(b)** Accept old-descriptor answers when the author marks the edit "editorial". This contradicts approved B1-P2 ("even a wording edit believed harmless"). It would need that decision reopened; not recommended.
- **(c)** Keep the old answer as evidence bound to the old contract only. That is an evidence-conversion question for B2b and risks relabelling; not recommended.

### 5. Replay identity and equality — B2a-P5 (D-A3-5, validation part)

**P.**

- **Response identity:** `(requestId, responseId)`. `responseId` is supplied by the responder and is scoped to its request.
- **Semantic payload:** RFC 8785 of `{"requestId", "responseId", "binding", "answer", "actorId"}`. The actor is included, so the same ID resubmitted by a different trusted actor is a collision.
- **`payloadDigest`:** SHA-256 of those bytes. Member order and whitespace do not matter, because the envelope is canonicalized. The `envelope` tag is excluded; a new envelope version is a new contract.
- **Outcomes:**
  - same identity and same payload digest → `duplicate` (PA-018);
  - same identity and different digest → `ResponseIdCollision`, prior acceptance untouched, no last-write-wins (PA-019).
- **One accepted response per request:** a second, different `responseId` for an answered request → `RequestAlreadyAnswered`. A provider who wants to change an answer needs a new request (if the query is still unresolved) or a correction. Correction is a separate §9.1 action that is not in this increment.

**Alternatives:**

- A boundary-assigned response ID plus a stable retry token. This is equivalent for this harness, but adds a second identifier.
- Allow several responses per request and let them conflict as evidence. This makes "idempotent by request identity" (Stage A §7) depend on payload, and would push conflict creation into the response path. Not recommended.

### 6. Stale submission — B2a-P6 (D-A3-6, validation part)

**P:**

- A response is acceptable only against an input whose snapshot ID equals the request's `originSnapshot`.
- **Snapshot identity requirement (P).** The harness binds each snapshot ID to one immutable content: the revisions, retractions, coverage, failure and rejected-item statements of that input. Presenting different content under an ID already bound is a configuration error, not a rejection. The Need key cannot detect this: it deliberately stays the same when evidence or causes change, so records moving from missing to conflicting evidence keep the same key. B2b defines how the binding is recorded (for example a digest of the captured content); B4 checks it once that representation is accepted.
- Separately, the recomputed current Need must equal the request's key (step 12). This catches a changed subject, episode or encounter context, which is not snapshot content, and a deferred scope. It does not prove the records are unchanged; the binding above does that.
- Otherwise `StaleSnapshot` or `NoCurrentNeed`. The harness issues a new request from the newer evaluation if the query is still unresolved.
- Original inputs are never rebased (PA-020).
- This is not time expiry: there is no clock input, and PA-025 remains unsupported (T01.1.b).

**Alternative:** revalidate against a newer snapshot when the recomputed Need key and descriptor digest are unchanged. This is friendlier when unrelated evidence arrives. However, it makes acceptance depend on an evaluation the provider never saw, and it needs a rule for what "unrelated" means. Defer it to a later contract if C3 observes the friction.

**B2b decides** next-snapshot identity, parent linkage and how ledger entries enter the next input. The validator consumes the harness-owned snapshot-content bindings explicitly listed in §3 and the ownership table. Their representation is a B2b prerequisite for implementing step 1; an originSnapshot string alone cannot satisfy this check.

### 7. Contrasting examples (hand-derived, both programs)

Base: the G and H request records above, both issued at snap-1. Current input is A2's N (snap-1). The actor context grants P1. The ledger is empty unless stated.

| # | Submission or change | G outcome | H outcome | PA |
|---|---|---|---|---|
| 1 | G envelope, `affirmed` / H envelope, `denied` | `accepted`, reportedAssertion Affirmed | `accepted`, Denied | 002/003 acceptance part |
| 2 | Same as 1, binding `subject` P2 | `rejected{BindingMismatch,[subject]}` | same | 009 |
| 3 | Same as 1, binding `encounter` N2 (or `episode` E2) | `…[encounter]` (or `[episode]`) | same | 010 |
| 4 | H `requestId` with G `binding` (and the reverse) | `rejected{BindingMismatch,[query,contractDigest,descriptorDigest]}` | same | 012 |
| 5 | Sources/criteria edited after issue | `rejected{StaleContract}` | same | 014c |
| 6 | Prompt-only edit after issue | `rejected{StaleDescriptor}`; Need key unchanged | same | 014q |
| 7 | `"answer": true`, `"yes"` or `"Affirmed"` | `rejected{AnswerNotInDescriptor}` | same | 015 |
| 8 | Missing `answer`, extra `"role":"provider"`, or `episode: {"unknown":["Missing"]}` | `malformed` | same | 016, 017 variant |
| 9 | Context grants P2 only | `rejected{Unauthorized}` | same | 017 |
| 10 | Ledger holds #1 accepted; #1 resubmitted after snap-2 | `duplicate` | same | 018 |
| 11 | Ledger holds #1; same IDs, other answer | `rejected{ResponseIdCollision}` | same | 019 |
| 12 | Ledger holds #1; new `responseId` | `rejected{RequestAlreadyAnswered}` | same | 018/019 boundary |
| 13 | Current input snap-2, ledger empty | `rejected{StaleSnapshot}` | same | 020 |
| 14 | snap-1, but current encounter unknown | `rejected{NoCurrentNeed, deferred[encounter]}` | same | 021 |
| 15 | Preview package as the current package | Configuration error | Not applicable (no H preview) | 022 |
| 16 | Validate the valid submission against snap-1; only afterward B2b forms snap-2, which lacks coverage or holds conflict | Still `accepted` here; effect is B2b's | same | acceptance part of 005/008 |
| 17 | Current package successfully recompiled after q.demo is removed, renamed, or replaced by another declaration kind, with its dependents updated consistently | `rejected{QueryNotInProgram}` | same | 014 boundary |
| 18 | q.demo kept unchanged, its `assessment` member removed after issue | `rejected{StaleDescriptor}`; Need key unchanged | same | 014q boundary |
| 19 | snap-1 presented again with records changed from none to Affirmed + Denied | Configuration error (snapshot content differs from the snap-1 binding). The Need key alone would still match: the causes change from Missing to Conflicting, the key does not | same | 020 boundary |
| 20 | Ledger holds #1 twice, identically | Treated as one entry; #1 resubmitted → `duplicate` | same | 018 |
| 21 | Ledger holds `resp-g-1` and `resp-g-2` for `req-g-1`, or `resp-g-1` with two payload digests | Configuration error | same | 018/019 boundary |

### 8. Review feedback and owner approval, 2026-12-03

The assistant reviewed this proposal and recommended three specification fixes before owner approval. The review positions, quoted in substance:

- P1: agree; keep question meaning separate from the evidence Need key.
- P2: agree for this synthetic harness; it does not establish production authentication.
- P3: agree after removed-query and inconsistent-ledger behavior are specified.
- P4: agree; reject rather than reinterpret the answer.
- P5: agree for this bounded increment, with the ledger rules.
- P6: agree for this increment, after the snapshot-identity guarantee is corrected.

Fixes made in this revision:

1. **Snapshot identity.** The earlier text said the recomputed Need catches changed records under the same snapshot ID. That was wrong: the Need key is stable across changes in evidence and causes. §6 now requires the harness to bind each snapshot ID to one immutable content, with reuse as a configuration error. B2b records the binding. The Need comparison stays as a separate check (example 19).
2. **Removed or changed query.** New step 8, `QueryNotInProgram`, rejects a request whose query ID is no longer an EvidenceQuery, before any digest is computed (example 17). A removed descriptor stays `StaleDescriptor` (example 18).
3. **Ledger consistency.** Contradictory ledger state is a configuration error, and identical entries are deduplicated (§3 ledger rules; examples 20–21).
4. **Typo.** §1 now gives H's abbreviated descriptor digest as `407d1a0c…1f3ee1`, matching the full value.

After these fixes, the owner was asked, “Do you approve P1–P6 as revised?” with explicit reference to `a1b697e`, and replied “yes”. All six recommended options are therefore owner-approved. This approves the revised validation contract, including immutable snapshot identity, QueryNotInProgram and ledger consistency; it does not independently accept B2a, approve B2b decisions or authorize skipping later gates.

## Acceptance accounting

| Requirement / PA | Expected | Evidence | Status / limitation |
|---|---|---|---|
| Both examples fit one envelope | Same members, only values differ | §2, example 1; Need keys computed | Specified; not implemented |
| Every field has owner and consumer | Table in §2 | §2 | Specified |
| Wrong request/scope/authority/contract cannot be accepted | Rejected before `accepted` | Steps 3–13; examples 2–6, 9, 13–14, 17 | Specified; B4 tests |
| No implicit wall clock | No time input or member | §3 inputs; §6 | PA-025 unsupported, T01.1.b |
| PA-009, 010, 012 | Binding rejections | Examples 2–4 | P1/P3 owner-approved |
| PA-014c, PA-014q | Distinct stale reasons, no relabel | §4, examples 5–6 | P4 owner-approved. PA-014q is the appended variant from B1 review O1 |
| PA-015, 016 | Rejection versus malformed | §3 structure rules; examples 7–8 | P3 owner-approved |
| PA-017 | Self-claimed role never authorizes | §2; examples 8–9 | P2 owner-approved; action type is B2b |
| PA-018, 019 | Duplicate / collision | §5; examples 10–12 | P5 owner-approved; effects are B2b |
| PA-020 | Stale snapshot rejected, no rebase | §6; example 13 | P6 owner-approved; PA-027 persistence deferred |
| PA-021, 022 | Deferred and preview never accepted | Steps 1, 12; examples 14–15 | Reuses approved B1-P3 |
| PA-032 | Forged acceptance cannot reach B5 | §3, final paragraph | Implementation pattern named; B4/B5 |
| Acceptance part of 002/003/005/008 | Acceptance independent of later resolution | Examples 1, 16 | Conversion and coverage are B2b |

No PA case is executed here; B4 executes them. Expected values come from this contract, not from the engine.

## Verification

Run on Node v20.20.0 at base `15be957`, with dist built via `try:ppl`. The scratch script is outside the repository.

1. **Need keys:** `experimentalQueryNeed` on the shipped `missing` scenario, for G and H, gives an evidence Need with `[Missing]`. The keys are exactly those embedded in §§1–2: G contract digest `c1c3715f…bcd9e93`, H `194fdf84…bf2b5e5cb`.
2. **Descriptor digests:** computed with the existing `canonicalJson` + SHA-256 over the P1 projection of the B1 fragments: G `7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07`, H `407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1`.
   - Recomputed independently with Python `json.dumps(sort_keys, compact)` + `hashlib`, which equals RFC 8785 for these ASCII-only values: identical.
   - A one-space prompt edit gives G `93f437c9…`, H `d24747b3…`, while the programs and their Need keys are unchanged. This is the PA-014q premise.
3. **Owner-review checks (revision):**
   - With the shipped `established` scenario's snapshot and coverage, no records gives an evidence Need `[Missing]`; Affirmed + Denied records under the same snapshot ID give `[Conflicting]`. The canonical key bytes are identical, for G and H. So the Need key cannot detect changed content under one snapshot ID (§6, example 19).
   - `experimentalQueryNeed` with `q.nope` (absent) or `f.demo` (not an EvidenceQuery) throws `QueryNeedConfigurationError` today. So B4 must run step 8 (`QueryNotInProgram`) before recomputing the Need, or a legitimate program change would surface as a harness error.
4. **Mechanics:**
   - Every JSON block in this artifact parses.
   - All links resolve, and `git diff --check` is clean.
   - `programs/check.py` passes.

**Not run:**

- There is no validator, so no PA case is executed.
- The descriptor cannot be compiled; the compiler rejects `assessment` today (B1 review check 2), so the digests are over the B1 fragment text.
- No clinical or human review.

## Remaining work and handoff

**Owner decisions recorded:** B2a-P1 to B2a-P6 as revised in `a1b697e` are approved. The recommended options marked **P** are selected; alternatives remain unselected.

Still open and owned elsewhere: D-A3-1 and D-A3-2 in full, D-A3-3 action type, and the evidence and snapshot effects of D-A3-5 and D-A3-6, all for B2b. The A1 UTI line-range note is unchanged.

Next: independently review B2a with the owner decisions recorded in §8. B2a is `in-review`; B2b stays queued until acceptance. No B2b work was executed.

## Repair after independent review at `17aecd5`

Repair base: `7b96f7e`, 2026-12-03. The original [review](../reviews/B2a.md) is preserved; this repair does not grant acceptance.

- **F1:** reproduced by comparing §3's former input list and §2's ownership table with example 19: neither supplied the prior content binding. Added the harness-owned snapshot-content bindings to both, named step 1 as consumer and kept representation/comparison with B2b. Example 19 now has the required input for its specified check; it remains unexecuted until implementation.
- **F2:** confirmed the separate capture and identity calls in `src/need.ts` and the known-binding JSON validity check in `src/identity.ts`. Restricted step 1 to query-independent checks, documented query-dependent throws when reached, corrected the configuration-error effect and added the three-outcome contrast. This was a source inspection and contract walkthrough, not a new runtime probe.
- **O1/O3/O5:** clarified that example 16 validates at snap-1, example 17 requires a valid recompiled program with repaired dependents, and H uses explicit request/response IDs.
- **O2/O4/O6:** left open. This repair does not change the approved replay-digest representation or expand structure rules, and does not edit the separate A1 program. These optional notes are not claimed resolved.

Validation: all three JSON blocks parse; artifact/tracker local file links resolve; `programs/check.py` and `git diff --check` pass. No validator exists, so no validation case was executed; runtime suites and link-anchor checks were not run for this documentation-only repair. B2a returns to independent review; B2b remains queued and its owner decisions remain open.
