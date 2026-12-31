# B2b — Evidence representation and next-input contract (proposal)

Status: in-review. B2b-P1 to P7, including both amendments, owner-approved on 2026-12-06 as revised in `72f4013` (§13). Independent acceptance and the formal walkthrough remain pending.
Base commit: `39da4b2` (B2a accepted at `03275a3`). **Date:** 2026-12-03. No code, program, corpus or engine change. B3a not executed.

## Given → produced

Given the accepted B2a validator contract and the existing DemoAssessment evidence model, this slice specifies what happens to an `accepted` or `duplicate` outcome:

- which source and §9.1 action the answer becomes, and the exact record it produces with its provenance;
- which coverage the next snapshot may carry, and from whom;
- how the next snapshot is identified, linked to its parent and bound to immutable content, including the representation and comparison B2a's step 1 needs.

A reviewer can build every expected evidence record and next input below by hand. The engine was used only as a parity check, on scratch copies of the programs (Verification). The recommended options marked **P** are owner-approved as recorded in §13; alternatives remain unselected.

## Authority and decisions

- **Approved, preserved unchanged:**
  - D-A1-1;
  - B1-P1/P2/P3 (descriptor; answers map to `AssertionValue` only);
  - B2a-P1 to P6 as revised (request record, envelope, trusted actor context, 15-step order, stale and old-question rejection, `(requestId, responseId)` replay identity, exact origin snapshot plus snapshot-content binding).

  Nothing here changes a B2a outcome or step.
- **Contracts reused:**
  - DemoAssessment record and coverage-statement formats ([evidence-query contract](../../evidence-query-to-predicate-contract.md) §1.5 for statement fields and the statement-format rules for non-semantic `attestedBy` metadata);
  - per-source coverage cells (`src/s6/gaps.ts`);
  - `demo-policy/same-source-amend@1`, where `author.permissions` controls only amendment authority (`src/s1/resolve.ts`);
  - RFC 8785 + SHA-256 structured digests ([need-identity](../../need-identity-proposal.md) §2.4);
  - Stage A [§7](../../../../specs/2026-09-30-pathway-language-stage-a-spec.md#7-data-acquisition-needs-and-external-models) and [§9.1](../../../../specs/2026-09-30-pathway-language-stage-a-spec.md#91-distinct-input-actions);
  - [F05.1.a](../../../../specs/archive/2026-10-01-pathway-language-level-3-story-spec.md#f05-1-a): "authorized same-scope attestation → accepted observation with provenance and fulfillment link".
- **Owner-approved decisions (§13):** B2b-P1 to P7. Owner: project owner. They close D-A3-1, D-A3-2, the D-A3-3 action type, the D-A3-5/6 effects and B2a's binding representation. No clinical meaning changes. The synthetic wording and the A1 programs' clinical status stay as they are.

## Result

### 1. Response evidence source — B2b-P1 (D-A3-2)

**P.** Add one authored source, `s-assess`, to `q.demo`'s `retrieve.sources` in both programs, giving `["s1", "s2", "s-assess"]`. Provider answers are written only to `s-assess`; chart sources `s1` and `s2` never receive them.

- **Consequence:**
  - The contract digest and every Need key change once, when the programs are edited in B3a, before any request exists.
  - Recomputed on scratch copies: G `5177d1e2e0d6e7802651ac29d7fb313e60732a497d9dac034d7ed4581e363929`, H `0168a0b2e038e460becfe1ad0ee81e74a94b7ee6ecbb08b66457750cbb9c639e`.
  - The descriptor digests (B2a-P1) do not change.
  - **Existing GERD consumers (F1):** adding `s-assess` without updating snapshot coverage changes all nine existing synthetic scenario outcomes. Affirmed, corrected and patient-report change from True, and denied from False, to Unknown(InsufficientEvidence). Missing/retracted, conflicting and other-encounter/other-episode each gain InsufficientEvidence. This affects the scenario files, the expected matrix in `libs/pathway-language/src/__tests__/gerd-trial.test.ts` and the expected-outcome table in `libs/pathway-language/try/gerd/README.md`.
  - **Required B3a companion edit under P4:** when extending G's sources, add a separate harness `s-assess` Complete statement to each of its nine `try/gerd/scenarios/*.json` files, bound to that file's own snapshot ID, subject and DemoAssessment record type, with `attestedBy: "assessment-harness@1"` and a non-colliding statement ID. Leave chart statements and records unchanged. These snapshots have no answer-channel records or accepted answers, so the empty-channel completeness assertion is valid.
  - Preserve the existing test expectation matrix and README outcome table. Update the README's setup explanation to describe the separate harness coverage. B3a must verify all nine full `f.demo` outputs remain equal to their pre-extension outputs, and run the GERD regression suite (including clinical preview and authored-edit controls). “Existing examples remain unchanged” means preserving their expected behavior; this explicitly required coverage-input edit accompanies the approved source addition. Do not change expected outcomes or retain a separate unextended G program as a workaround; either would require a new owner decision.
  - B2a's quoted example keys describe the current programs; B4 fixtures use the recomputed keys. This changes no B2a rule.
- **Why:**
  - Answers stay distinguishable from chart evidence in every trace.
  - Coverage of the answer channel can be stated separately from chart completeness (P4).
  - The response source becomes part of the authored contract, which is what A3 asked for. PA-007 remains the control: a record with any undeclared source is still ignored.
- **Alternative:** reuse `s2` as the answer channel with a documented adapter meaning. This keeps the current digests, but mixes chart and answer records under one source and one coverage cell. Not recommended.

### 2. Action type — B2b-P2 (D-A3-3, action part)

**P.** An `accepted` response is an §9.1 **Attestation**: a scoped statement by the trusted actor, about one request's subject and scope. Its only evidence effect is **one Observation** record: a reported assertion with provenance and a fulfillment link. This is the F05.1.a reading.

- It is not a **Correction**. It supersedes and retracts nothing, and it carries no amendment permission (`author.permissions: []`).
- It is not a **Clinical exception** or a **Choice**.
- A provider who wants to change an earlier answer needs a new request (B2a-P5) or a future correction action, which is out of scope.

**Alternative:** treat the answer as a direct Observation with no attestation framing. This gives the same record, but loses the F05.1.a link between an authorized actor and a request. Not recommended.

### 3. Evidence record mapping and provenance — B2b-P3

**P.** The converter (B5) reads only a genuine B2a `accepted` value (the WeakMap brand from B2a §3). It reads nothing from the raw envelope.

**Ownership requirement (revision 1).** Each genuine `accepted` value stays bound to the exact compiled package **object** and query ID that the validator used. The converter may take `concept`, `recordType` and the answer mapping only from that bound query. If the caller supplies a package or query, it must be the bound one. Each of these is a configuration error, and no record is produced:

- a foreign package;
- an identical recompilation of the same source: a different object, even with an equal package ID and contract digest;
- another query in the bound package;
- an unbranded or copied `accepted` value.

This reuses the existing owner-binding pattern:

- `src/handoff.ts`: `boundEvidence` throws "this possibility belongs to another result";
- the S5 tests that reject "another package with the same ID, another query, unbound and copied selections";
- raw-preview test 15: the same source compiled again is another package object.

B4/B5 implement it; nothing is implemented here.

| Record field | Value | Taken from |
|---|---|---|
| `key.source` | `"s-assess"` | P1 |
| `key.localId` | Hex SHA-256 of RFC 8785 `{"scheme":"ppl-assessment-response-record/0","requestId","responseId"}` | Response identity (B2a-P5); deterministic, no delimiter |
| `revision` | `"1"` | Fixed; one accepted response per request (B2a-P5) |
| `recordType` | `demo-model/DemoAssessment@0.1` | Query `retrieve.type` |
| `subject`, `episode`, `encounter` | From the request's `needKey`. Episode-only key (no `encounter`; R7 §3.5, R8b): `encounter` is the request's known `originEncounter`, and the member is omitted when that origin is unknown (never `null` or a placeholder). Never the validation or a later context | Trusted request record, never from the envelope |
| `concept` | The single code of the query's value-set expansion (`demo-cs` / `item-x`) | Query contract; see the constraint below |
| `assertion` | `reportedAssertion`: `Affirmed` or `Denied` | B1-P1 mapping, via `accepted` |
| `assertionKind` | `"ClinicianDocumented"` | Fixed for provider responses. Admissibility only, never authority (B2a-P2) |
| `author` | `{ "actor": <actorId>, "permissions": [] }` | Trusted actor context; no amendment authority |
| `provenance` | `{ "acquisition": <requestId>, "sourceRecordRef": <responseId> }` | Fulfillment link; appears in Known provenance (Verification §2) |

**Authoring constraint (P, input to B3a; this experimental subset only).** In the single-assertion DemoAssessment subset of this increment, a query may carry an `assessment` member only if both of these hold:

- its value-set expansion has exactly one code, so that no code is inferred from the prompt or the answer;
- its admissibility admits `ClinicianDocumented`, so that an accepted answer is never structurally Inadmissible.

Otherwise compilation fails. The one-code rule is a limit of this subset, not a language-wide rule: a later accepted contract may let the descriptor name a concept, or support multi-code value sets. This adds two compile checks to B1-P1's validity rules, which the owner approved explicitly in §13. Both G and H meet them. **Alternative:** let the descriptor name the concept explicitly. More general, but it changes the approved descriptor shape. Not recommended now.

- **Not represented:** recorded time, effective time and expiry. The model has no time fields, and there is no clock input (PA-025 stays unsupported, T01.1.b).
- **Converter limits:** it never sets a query result or a Finding, never edits another record and never adds coverage.

**G record**, for the A2 story: `req-g-1`/`resp-g-1`, answer `affirmed`, actor `synthetic-provider-1`.

```json
{ "key": { "source": "s-assess", "localId": "983e0a0dc628214a8d2e8505ec88a4ef515e7947dd49d925e92c34a951066328" }, "revision": "1",
  "recordType": "demo-model/DemoAssessment@0.1", "subject": "P1", "episode": "E1", "encounter": "N1",
  "concept": { "system": "demo-cs", "code": "item-x" }, "assertion": "Affirmed", "assertionKind": "ClinicianDocumented",
  "author": { "actor": "synthetic-provider-1", "permissions": [] },
  "provenance": { "acquisition": "req-g-1", "sourceRecordRef": "resp-g-1" } }
```

The **H record** is the same except: `localId` `253d4ccde0f92f2b9be8185bfe2dac7174e01e9128865e68ab876ea5242d3ba7`, `assertion` `Denied`, `acquisition` `req-h-1`, `sourceRecordRef` `resp-h-1`.

### 4. Coverage basis — B2b-P4 (D-A3-1)

**P.** Each snapshot's coverage statements are recorded input, bound to that snapshot's ID only. There are two kinds:

| Cell | Who states it | When | Meaning |
|---|---|---|---|
| `s1`, `s2` (chart) | Trusted synthetic adapter, `attestedBy: "demo-adapter@1"` | Only if the adapter input for that snapshot supplies it | Chart retrieval for this snapshot is complete. Never derived from an answer |
| `s-assess` (answer channel) | Harness, `attestedBy: "assessment-harness@1"` | Every snapshot, including snap-1 with no answers | The `s-assess` records in this snapshot are exactly the accepted responses recorded in the ledger so far |

**Rules:**

- An answer contributes a record, never a coverage statement.
- The `s-assess` statement is about the harness's own channel. It is issued whether or not an answer arrived, and it says nothing about the chart.
- **Verification before attesting (revision).** Before the harness issues the `s-assess` Complete statement for a snapshot, it verifies the snapshot's `s-assess` revisions against the acceptance ledger, at registration (§7, *answer-channel check*): inherited records through the parent's fingerprint and the ancestor ledger, new records through their genuine acceptances. If the check fails, the harness issues no statement and registers no snapshot; the failure is a configuration error.
- Statements from an earlier snapshot are never copied, re-targeted or rewritten (PA-006). Without a new adapter statement, the chart cells are uncovered, and a valid answer leaves the result `Unknown(InsufficientEvidence)` (PA-005).

`attestedBy` is non-semantic in the evaluator. Trust in the attestor is purely a harness assumption, as for B2a-P2. There is no real adapter and no authentication.

**Alternatives:**

- (a) The adapter also attests the answer channel. This mixes a chart component into the harness's own ledger.
- (b) Accept `Unknown` as the designed after-result. This never demonstrates the definitive transition the milestone requires.

Neither is recommended.

The exact statements used for snap-2 in §8 and in the digests (snap-1 is the same with `snap-1` in `id` and `appliesTo`):

```json
[
  { "id": "cov-chart-snap-2", "appliesTo": { "snapshot": "snap-2" }, "recordType": "demo-model/DemoAssessment@0.1", "subject": "P1",
    "sources": ["s1", "s2"], "status": "Complete", "attestedBy": "demo-adapter@1" },
  { "id": "cov-resp-snap-2", "appliesTo": { "snapshot": "snap-2" }, "recordType": "demo-model/DemoAssessment@0.1", "subject": "P1",
    "sources": ["s-assess"], "status": "Complete", "attestedBy": "assessment-harness@1" }
]
```

Content digests in §7 use these statements in this order, with empty `retractions`, `failures` and `rejectedItems`, and the W1 or W2 record as the only revision.

**Consequence for A2's starting input N:** with three declared sources, N needs both kinds of statement for snap-1. Without the `s-assess` statement the baseline is `Unknown(Missing, InsufficientEvidence)`, not A2's `Unknown(Missing)` (Verification §2). The answer channel itself is empty at snap-1, so the harness's statement is true. The same requirement applies to all nine existing GERD synthetic scenarios, not only N; §1 assigns the companion coverage edits and regression checks to B3a.

### 5. Duplicate and rejected effects — B2b-P5 (D-A3-5, effects)

**P.**

- **`duplicate`:** no record, no new snapshot and no registry change. The harness reports the existing record key, which is recomputable from the identity, and the snapshot ID whose registry entry lists the acceptance (P7).
- **Generated record identity (revision 3).**
  - A deterministic record ID does **not** guarantee identical record content, so B2b claims no idempotence from it.
  - The rule is instead: a generated `s-assess` key is appended at most once in a snapshot history, and it is never overwritten or re-appended.
  - If B6 receives an `accepted` value whose generated key already exists in the parent, that is a configuration error, whatever the content. An identical record means the duplicate path was bypassed. A different record means the history is corrupt.
  - The answer-channel check at registration (§7) independently catches a new record whose content differs from its acceptance. Inherited records are not re-derived; the parent's registered fingerprint protects them. After registration, the content digest makes any change a step-1 configuration error.
  - Exact replay goes only through B2a's `duplicate` outcome, which never reaches B6.
- **`rejected` or `malformed`:** no record, no snapshot and no ledger entry. The Need stays open, and the current snapshot and its history are untouched.
- **Configuration error:** nothing happens.

The harness may keep rejected submissions in its own log, but that log is not evidence and not part of snapshot content.

### 6. Next snapshot and parent linkage — B2b-P6 (D-A3-6, effects)

**P.** The next-input operation (B6) takes:

- the parent snapshot (its ID and bound content);
- one or more `accepted` values whose `originSnapshot` is that parent (B2a-P6 guarantees this);
- a harness-assigned new snapshot ID that is not already registered;
- **batch rules (revision 2/3):**
  - Every value in the batch is genuine and bound to the same package object (§3).
  - Its `originSnapshot` equals the parent.
  - No `(requestId, responseId)` appears twice, and no `requestId` appears twice (one accepted response per request, B2a-P5): two values validated separately against the same ledger would both be `accepted`.
  - No acceptance is already in the ledger.
  - No generated key already exists in the parent.

  Any violation is a configuration error. The batch is atomic: no record, snapshot or registry entry is produced;
- the new snapshot's statements: the adapter's chart coverage, failures and rejected items for the new ID, possibly none, plus the harness's `s-assess` coverage.

It produces:

- **Revisions:** the parent's revisions, unchanged and in the same order (after the parent's content has matched its registered fingerprint, §7), followed by the converted response records in `(requestId, responseId)` order by UTF-16 code units. Nothing is removed, replaced or reordered. Conflicting chart records stay (PA-008).
- **Retractions:** the parent's, unchanged. Answers add none.
- **Coverage, failures and rejected items:** only the new snapshot's statements. The parent's statements are not carried; they remain in the parent's immutable content.
- **Registry:** a new entry (P7) with the parent link and the accepted entries.
- **Parent:** never modified.

New chart records from a re-fetch are outside this increment. Context (subject, episode, encounter) is not snapshot content (B2a §6); reevaluation uses the same P1/E1/N1. B7 matches query, subject, episode and encounter on the same accepted response; the encounter test is by key shape: a five-member key's `encounter` equals the known context, an episode-only response's `originEncounter` equals the context under D-R7-5(a) equality. Two absent values never match (R7 §3.6; R8b).

- **Snapshot IDs:** harness-assigned strings. Content-addressed IDs are not possible, because coverage statements inside the content name their own snapshot (`appliesTo.snapshot`).
- **History is linear:** each snapshot has at most one child. A fork is a configuration error. Concurrent sessions are F05.2.a (PA-027).

**Alternative:** allow branches, with a ledger per ancestor chain. More general, but it needs fork-aware replay rules. Not recommended.

### 7. Snapshot-content binding for B2a step 1 — B2b-P7

**P.**

**Content digest:**

- `{"scheme":"ppl-snapshot-content/0","sha256":…}` over RFC 8785 of `{"scheme","revisions","retractions","coverage","failures","rejectedItems"}`, exactly as captured for evaluation.
- Arrays are ordered, and strings are not normalized. A reordered or edited array is different content, which is conservative, as in need-identity §2.3.
- The snapshot ID and the context are excluded.
- **Fingerprint input validity (revision 4, harness restriction).**
  - **What the fingerprint covers.** The digest is SHA-256 over the UTF-8 bytes of the RFC 8785 serialization of the content object above. The harness compares SHA-256 fingerprints of canonical JSON content. Equal fingerprints are treated as a content match under the collision-resistance assumption; they are not a mathematical guarantee of byte equality. Object member order is not content identity. The input restrictions below prevent unsupported values from being silently dropped or normalized into different JSON values.
  - **Accepted content.** Registration therefore accepts only canonical JSON content that passes the existing `jsonValueProblem` check: `null`, booleans, finite numbers, strings of well-formed UTF-16 (no lone surrogates), arrays without holes, and plain objects with own data properties only. There must be no `undefined`, functions, accessors or cycles, and nesting is at most 32 levels deep. Numeric `-0` is also rejected, because RFC 8785 writes it as `0`, so it would share a fingerprint with `0`.
  - Such input fails before hashing, as a configuration error. The digest is never computed over silently rewritten bytes: today `canonicalJson` writes a lone surrogate unchanged, `-0` as `0`, and drops `undefined` members.
  - This restricts only what the file harness will register. It does not change S1: a representable record with malformed fields is still registered and still reaches the existing evaluator with its rejection behavior (assertion `"Maybe"` → `Unresolved{Invalid}`; Verification §4). S1's own handling of a non-representable record (today, `Unresolved{Missing,Invalid}` for a lone-surrogate code) is untouched; the harness simply never registers such a snapshot.
- Values: N (§4) `5e4913a5…c06c5e7d`; G snap-2 (§8 W1) `918849ab…474e8089`; H snap-2 (W2) `414424b8…115b9c4`.

**Registry.** A harness file, trusted and append-only:

```json
[
  { "snapshotId": "snap-1", "contentDigest": { "scheme": "ppl-snapshot-content/0", "sha256": "5e4913a508d209a2e159343682e0d8fa92461b2d99ff6bd30cc6d066c06c5e7d" },
    "parent": null, "accepted": [] },
  { "snapshotId": "snap-2", "contentDigest": { "scheme": "ppl-snapshot-content/0", "sha256": "918849ab3de2e5f0a6d9857883eee0002f468eac0b89020c62c36e40474e8089" },
    "parent": "snap-1", "accepted": [ { "requestId": "req-g-1", "responseId": "resp-g-1", "payloadDigest": "<B2a-P5 digest>" } ] }
]
```

**Consistency rules, checked in B2a step 1 (query-independent; revision 2):**

- **One complete entry per snapshot ID.** An entry has exactly the members `snapshotId`, `contentDigest`, `parent` and `accepted`. Two entries with one ID are deduplicated only if they are equal: equal `contentDigest` bytes, equal `parent`, and equal acceptance lists. Any difference is a configuration error, including same ID and digest with a different parent or acceptance list.
- **Acceptance-list equality.** A list is a set of `(requestId, responseId, payloadDigest)` triples. Its canonical form is the triples sorted by `requestId`, then `responseId`, by UTF-16 code units, serialized with RFC 8785. Two lists are equal if and only if their canonical forms are byte-equal, so list order never changes the result.
- **No duplicates within a list.** One list may not contain the same `(requestId, responseId)` twice, even with an identical triple. A batch cannot introduce the same acceptance twice; this is the registry form of the batch rule in §6.
- **Introduced exactly once.** Each `(requestId, responseId)` appears in exactly one entry's `accepted` list across the registry.
- **Origin matches the parent.** For every acceptance in an entry's list, the request's `originSnapshot` equals that entry's `parent`. A root entry therefore has an empty list.
- **Linear history (unchanged):** there is exactly one root (`parent: null`); every parent is registered; no snapshot has two children; there are no cycles.
- **Ledger:** the B2a ledger is the union of all `accepted` lists. B2a's ledger rules (same identity with different digests, or two responses for one request, are configuration errors) still apply. The rules above are stricter about where an entry may appear; they do not change B2a's replay identity or outcomes.
- **Request records:** every request's `originSnapshot` is registered (flagged addition within B2a's "request-set structure").
**Answer-channel check (at registration, not step 1; revised 2026-12-06).**

A snapshot's `s-assess` records are of two kinds, and each is checked differently. Old branded acceptances and old compiled package objects exist only in the process that validated them. They are gone after a restart or a recompilation, and the registry does not recreate them. The check therefore never needs them for historical records.

1. **Inherited records**, meaning the parent's revisions:
   - B6 computes the content digest of the supplied parent content. It must equal the parent's registered `contentDigest`; otherwise it is a configuration error.
   - The parent's revisions are then copied into the child exactly, in the same order (§6).
   - An inherited record is never rebuilt, re-mapped or compared against the current package or query. A record whose query has since changed keeps its original concept and type, and the evaluator reads it as it would any other record.
2. **New records**, meaning those converted from the batch:
   - Each new record must equal the P3 mapping of a genuine `accepted` value (§3). That value must be bound to the exact package object and query that validated it in the current process.
   - P3's ownership checks apply unchanged: a foreign package, a recompiled object, another query, or a copied or unbranded value is a configuration error.
   - The batch rules in §6 apply unchanged: no duplicate pair or request in the batch, no acceptance already in the ledger, and no generated key already present in the parent. The batch is atomic.
3. **Combined answer channel.**
   - The ancestor ledger is the union of the `accepted` lists of the parent and its ancestors.
   - The inherited `s-assess` records must match the ancestor ledger one-to-one. The match uses only query-independent fields: `key.localId` must equal the P3 identity digest of the acceptance's `(requestId, responseId)`, and `provenance` must equal `{acquisition: requestId, sourceRecordRef: responseId}`.
   - The new records must match the batch acceptances one-to-one, in the same way, and additionally satisfy rule 2.
   - A missing, extra or repeated record on either side, or a record matching two acceptances, is a configuration error, and nothing is registered.
   - Every `s-assess` record, inherited or new, carries exactly the `encounter` derived from its request record (§3 mapping), including its absence for an unknown origin (R7 §3.5; R8b). Each accepted result must equal its request record, including `originEncounter`; the transition's responses carry it.
4. **Root case.** The root snapshot (N, snap-1) has no ancestors, no batch and an empty `accepted` list. There are no historical acceptances and no answer-channel records to check. The check reduces to "no `s-assess` records", and any `s-assess` record in a root is a configuration error.

This check is what entitles the harness to state `s-assess` Complete (§4). Only rule 2 is query-dependent, which is why the whole check runs at registration rather than in B2a's query-independent step 1. Step 1 then relies on the content digest, which makes any later change to registered content a configuration error.

**Inputs for registration, with owners and consumers:**

| Input | Owner | Consumer | Used for |
|---|---|---|---|
| Registry (entries, including `accepted` lists) | Harness (trusted file) | B2a step 1; B6 | Parent digest, ancestor ledger, consistency rules |
| Parent snapshot content | Harness (trusted file) | B6 | Digest against the registry; inherited records copied exactly |
| Request records | Harness (trusted file, B2a-P1) | B2a; B6 | `originSnapshot` equals parent; `subject`/`episode`/`encounter` for new records |
| Batch of genuine `accepted` values | B2a validator, current process | B5 converter; B6 | New records and batch acceptances |
| Compiled package object and query bound to each value | Current compilation, captured by the validator | B5 converter | `concept`, `recordType` and answer mapping for new records only |
| New snapshot ID and new statements | Harness (ID, `s-assess` statement); adapter (chart statements) | B6 | Child entry and content |

**Trust after restart.** The registry and the registered parent content are trusted harness state, as the request records and actor context are (B2a-P2):

- B6 and step 1 verify that this state is internally consistent and that the content matches its fingerprint.
- This does not authenticate where that state came from. A registry and content rewritten together, consistently, would pass, and B2b does not claim otherwise.
- It does not recreate branded acceptances. The `accepted` lists are ledger data, not `accepted` values, and they cannot be fed to the converter.
- Every new response must still pass B2a validation in the current process, against the current compiled package.

Storage, authentication of harness files and wider persistence are out of scope.

**Comparison:**

1. Compute the content digest of the current input.
2. Look up the registry entry for the current snapshot ID.
3. A missing entry or a different digest is a configuration error.

The Need key is not used for this (B2a §6).

### 8. Walkthroughs (SPEC §4 inputs; hand-derived)

**Common setup:**

- Each program runs its own history: G with `req-g-1` and `resp-g-1`, H with `req-h-1` and `resp-h-1`. Programs include `s-assess`, P1/E1/N1, actor `synthetic-provider-1` with a P1 grant.
- snap-1 = N: no records; adapter chart statement Complete for snap-1; harness `s-assess` statement for snap-1.
- **Full coverage at snap-2** means both an adapter chart statement and a harness `s-assess` statement for snap-2.

| # | Path | G expected | H expected | PA |
|---|---|---|---|---|
| W0 | N; select q.demo | `Unknown(Missing)`; evidence Need, contract digest inside the Need key `5177d1e2…`; candidate issued as `req-g-1` | Same, `0168a0b2…`, `req-h-1` | 001 |
| W1 | Answer `affirmed` → accepted → record (§3) → snap-2, full coverage → reevaluate | q.demo Known(true), supported by the `s-assess` record, provenance `req-g-1`/`resp-g-1`; Finding **True** | q.demo Known(false); Finding **False** (H with Affirmed) | 002 |
| W2 | Answer `denied`, otherwise as W1 | Known(false); Finding **False** | Known(true); Finding **True**, synthetic absence only | 003 |
| W3 | Valid answer (either), snap-2 has only the harness `s-assess` statement: no chart attestation | `Unknown(InsufficientEvidence)`, response record kept as a candidate; Need unchanged with cause InsufficientEvidence | Same | 005 |
| W4 | Direct evaluator control: as W3, but supply the old snap-1 chart statement in snap-2; this is not a B6-produced or registered snapshot | Same as W3; the old statement is not current and is not rewritten | Same | 006 |
| W5 | Conflict. snap-1: chart record s1 Affirmed, chart statement Incomplete → `Unknown(InsufficientEvidence)` with a candidate, request issued. Answer `denied` → snap-2 with full coverage | `Unknown(Conflicting)`, both candidates kept; the answer overrides nothing | Same | 008 |
| W6 | Rejection: H envelope with G binding, at snap-1 | `rejected{BindingMismatch,[query,contractDigest,descriptorDigest]}`; no record, no snap-2, N unchanged | Same | 012 |
| W7 | Exact resubmission after snap-2 exists: G uses W1 (Affirmed); H uses W2 (Denied) | `duplicate`; no record, no snap-3; the harness reports snap-2 and the existing record key | Same | 018 |
| W8 | snap-2 re-presented with an extra record: G uses W1; H uses W2 | Configuration error at B2a step 1 (digest ≠ `918849ab…`) | Same with `414424b8…` | 020 boundary |

In W1–W5 the answer reaches the Finding only through record → admissibility → query → applicability. W3 and W5 are the required "valid answer, unresolved Finding" outcomes, and W6 is the rejection. If G and H ever read one shared snapshot, each legitimately reads the other's `s-assess` record as evidence (PA-013); request isolation governs acceptance, not later reading.

**What stays unknown after an answer:**

- chart completeness, unless the adapter attests it;
- contradiction with other admissible records;
- any context binding that is unknown;
- time and expiry;
- refusal and unable-to-assess events (F05.2.b).

The answer resolves none of these.

### 9. B3a/B3b triggers (evidence for B2b's reviewer)

- **B3a is required:** the `assessment` member is still rejected (B1 review check 2), and P3 adds two compile checks. Adding `s-assess` and the companion coverage statements in all nine GERD scenarios are program/scenario-data edits owned by B3a, not compiler behavior. Preserve their existing expected outputs as required in §1.
- **B3b looks skippable:** answers become ordinary DemoAssessment records under existing semantics. The walkthrough reproduced every expected outcome with the current evaluator on scratch programs, and no new operator or evaluator behavior is needed. The reviewer decides; nothing is skipped here.

### 10. Revision contrasts (paper examples; not executed)

All of these use the §8 setup: G with `req-g-1`/`resp-g-1` accepted at snap-1, and snap-2 registered as in §7. "Config error" means a thrown configuration error with no record, snapshot or registry change.

| # | Repair | Input | Outcome |
|---|---|---|---|
| R1 | 1 | The genuine `accepted` value for G `q.demo`, given to the converter with the H package | Config error: foreign package |
| R2 | 1 | The same value, with G recompiled from identical source (equal ID and contract digest, new object) | Config error: not the bound package object |
| R3 | 1 | The same value, with the bound G package but another EvidenceQuery ID | Config error: not the bound query; no concept or type is read from it |
| R4 | 1 | The same value with the bound package and `q.demo` | The W1 record (§3) |
| R5 | 2 | Two `snap-2` entries, same digest, parents `snap-1` and `snap-0` | Config error |
| R6 | 2 | Two `snap-2` entries, same digest and parent, `accepted` lists `[]` and `[g]` | Config error |
| R7 | 2 | Two `snap-2` entries whose lists hold the same triples in a different order | Equal canonical form; deduplicated |
| R8 | 2 | The `g` acceptance listed in both `snap-2` and `snap-3` | Config error: introduced twice |
| R9 | 2 | One `snap-2` list holding the identical `g` triple twice, or a B6 batch `[g, g]` | Config error |
| R10 | 2 | A B6 batch with `resp-g-1` and `resp-g-2`, both for `req-g-1` | Config error: two responses for one request |
| R11 | 2 | `g` (origin `snap-1`) listed in `snap-3`, whose parent is `snap-2` | Config error: origin is not the parent |
| R12 | 3 | B6 receives an `accepted` value whose generated key `983e0a0d…` is already in the parent, with identical content | Config error: the duplicate path was bypassed |
| R13 | 3 | The same, but the stored record says `Denied` | Config error; the answer-channel check also fails |
| R14 | 3 | Exact resubmission of `resp-g-1` | B2a `duplicate`; B6 is never called |
| R15 | 4 | Snapshot content whose record has code `"item-x\ud800"` (a lone surrogate) | Config error at registration; no digest is computed |
| R16 | 4 | Snapshot content containing numeric `-0` | Config error at registration |
| R17 | 4 | A representable record with `"assertion": "Maybe"` | Registered. The evaluator gives `Unresolved{Invalid}`, unchanged S1 behavior |
| R18 | `s-assess` check | An `s-assess` record with no matching acceptance in the ledger | No Complete statement; config error at registration |

**Inherited and new records (revision 2026-12-06).** These start from the W3 history: G snap-2 holds the `resp-g-1` record, no chart statement, and q.demo is still `Unknown(InsufficientEvidence)`, so the Need is open.

| # | Input | Outcome |
|---|---|---|
| R19 | The process restarts and G is recompiled from identical source (new object). The harness issues `req-g-2` for the open Need (origin `snap-2`). `resp-g-2` is validated in the current process → `accepted`, bound to the new object. B6 builds `snap-3` | Registered. The parent digest matches `918849ab…`. `snap-3` revisions are the `resp-g-1` record byte for byte, then the `resp-g-2` record. `snap-3`'s `accepted` list is `[req-g-2/resp-g-2]`. The old `accepted` value for `resp-g-1` is neither needed nor recreated |
| R20 | As R19, but B6 rebuilds the inherited `resp-g-1` record from the current query, or replaces it with that mapping | Config error: the child's inherited revisions differ from the parent's. Comparing an inherited record with the current query's mapping is not part of the check, so a later query change neither rejects nor rewrites it |
| R21 | As R19, but the supplied `snap-2` content has the `resp-g-1` assertion changed to `Denied`, and the registry still says `918849ab…` | Config error: parent digest mismatch. Nothing is registered (step 1 also rejects `snap-2` itself) |
| R22 | As R19, but the batch holds a structural copy of the `resp-g-2` `accepted` value | Config error: not a genuine value (P3). The registry entry cannot stand in for it either |
| R23 | As R19, but `snap-3` omits the `resp-g-2` record, or adds a second record with the `resp-g-1` key, or adds an `s-assess` record whose key matches no acceptance in the ancestor ledger or the batch | Config error in each case: the combined channel is not one-to-one. No Complete statement, no `snap-3` |
| R24 | A registered parent whose `s-assess` records do not match the ancestor ledger, for example a registry and content rewritten consistently outside B6 | Config error at the next registration (combined check). Step 1 alone cannot see it, because the digest matches; B2b does not claim to authenticate harness files |
| R25 | A root snapshot (`parent: null`, empty `accepted`) containing an `s-assess` record | Config error: a root has no acceptances, so it has no answer records |

### 11. Revision record, 2026-12-04

Review feedback on `9b24ac0` asked for four repairs plus two clarifications. They are made above:

1. Conversion is bound to the validator's package object and query (§3).
2. Registry consistency is complete, with set-based acceptance-list equality (§7, §6).
3. The record-idempotency claim is replaced by an append-once rule for generated keys (§5).
4. Fingerprint input must be representable, as a harness-only restriction (§7).

The clarifications: the answer channel is verified before the harness attests it (§4, §7), and the one-code constraint is scoped to this subset (§3). Contrasts R1–R18 are in §10.

The new rules belong to the existing proposals: P3 (binding), P5 (append-once), P6 (batch) and P7 (registry, representability, answer-channel check). They were recommendations awaiting owner approval at that revision; the subsequent owner decision is recorded in §13. All approved B1/B2a decisions and the §8 walkthroughs are unchanged.

### 12. Revision record, 2026-12-06

Review feedback on `bb66ab0`: registration required historical answer records to be checked against their original branded acceptance and compiled package object. Those objects do not survive a restart or a recompilation, and the registry does not recreate them. Changes:

1. §7 separates **inherited** records (parent fingerprint verified, records preserved exactly, never re-derived from the current query) from **new** records (genuine acceptances bound to the validating package object and query; P3 ownership and §6 batch rules unchanged).
2. The combined answer channel matches inherited records to the ancestor ledger and new records to the batch, one-to-one, on query-independent identity and provenance. The ledger `payloadDigest` is no longer recomputed from stored records; for new records it comes from the genuine `accepted` value.
3. The inputs, their owners and consumers are tabulated, and the root case (no acceptances, no answer records) is stated.
4. Trust after restart: the registry and registered parent content are trusted harness state. B2b checks their consistency and fingerprint, but does not claim to authenticate their origin or to recreate branded acceptances.
5. The fingerprint wording now describes canonical JSON content precisely, instead of "represents one-to-one". The `-0` rejection and the other input restrictions are kept.

Examples R19–R25 are in §10. All of this was proposed within P5–P7; the feedback itself was not approval. Subsequent owner approval is recorded in §13. B1/B2a decisions and the §8 walkthroughs are unchanged.

## Acceptance accounting

| Requirement / PA | Expected | Evidence | Status / limitation |
|---|---|---|---|
| Hand-constructible evidence and next inputs, G and H | Records, statements, registry and digests given | §§3–8 | Specified |
| No history or conflict deleted; no manufactured coverage | Append only; old statements stay in the parent; chart cells only from the adapter | §§4, 6; W4, W5 | P4/P6 owner-approved |
| PA-002/003 | Definitive only under full coverage | W1/W2 | P1–P4 owner-approved |
| PA-005/006 | `Unknown(InsufficientEvidence)` | W3/W4 | P4 owner-approved |
| PA-007 | Undeclared source ignored | §1; A2 review control | Unchanged |
| PA-008 | `Unknown(Conflicting)`, both kept | W5 | P2/P6 owner-approved |
| PA-011 | Scope taken from the request, so an N2 record is only possible as a converter defect | §3 | B5 fault control |
| PA-018/019/020 | No effect from duplicate or rejected; stale content is a configuration error | §5, §7; W7, W8 | P5/P7 owner-approved |
| PA-031 | Parent unchanged; provenance and request link present; no forged coverage | §§3, 6 | P3/P6 owner-approved |
| PA-032 | Forged, foreign or recompiled-package acceptance cannot convert | §3; R1–R3 | P3 owner-approved; B4/B5 |
| PA-018/019 (registry) | Each acceptance introduced once; order-independent equality; append-once keys | §§5–7; R5–R14 | P5–P7 owner-approved |
| Restart / recompile | Prior answers preserved exactly without old acceptance objects; new answers still validated in the current process; altered parent content rejected | §7; R19–R25 | P6/P7 owner-approved; paper only |
| SPEC §4 walkthrough | Recorded by B2b's reviewer in `reviews/B2b.md` | §8 supplies the inputs | Not done by the executor |

## Verification

Run on Node v20.20.0 at `39da4b2` with the built dist, through the real `try:ppl` `run()` and `experimentalQueryNeed`. The scratch programs are G and H with only `q.demo`'s `retrieve.sources` extended by `s-assess`. They are not repository files.

**1. Parity check of §8.** This uses the existing evaluator, so it is not an independent oracle. The expectations were derived first from the accepted contracts. For **both** G and H:

- **W0:** `Unresolved{Missing}` / Finding `Unknown(Missing)`, evidence Need.
- **W1 and W2, full snap-2 coverage:**

  | Answer | G | H |
  |---|---|---|
  | Affirmed | Known(true) / True | Known(false) / False |
  | Denied | Known(false) / False | Known(true) / True |

- **W3 and W4:** `Unresolved{InsufficientEvidence}`, 1 candidate, with the Need key unchanged.
- **W5:** the base is `Unresolved{InsufficientEvidence}` with 1 candidate; after the answer it is `Unresolved{Conflicting}` with 2 candidates.

**2. Details:**

- Known provenance carries `{acquisition: req-g-1, sourceRecordRef: resp-g-1}` (H: `req-h-1`/`resp-h-1`), with supporting IDs naming the `s-assess` records.
- N without the `s-assess` statement gives `Unknown(Missing, InsufficientEvidence)`.

**3. Digests:**

- The new contract digests, record `localId` values and content digests quoted above were computed with `canonicalJson` + SHA-256.
- The descriptor digests are unaffected, because they depend on the descriptor only.

**4. Revision probes (2026-12-04, Node v20.20.0):**

- `canonicalJson` writes a lone surrogate unchanged, `-0` as `0` and `{a: undefined}` as `{}`. It throws on `NaN` and `Infinity`. So hashing is not validation, which is why §7 requires the existing `jsonValueProblem` check first.
- The evaluator, on the `established` scenario with one record altered:
  - assertion `"Maybe"` → `Unresolved{Invalid}`;
  - concept code with a lone surrogate → `Unresolved{Missing,Invalid}`;
  - in both cases exit 0, with no configuration error.

  So S1 already treats these as invalid evidence, and the R15 refusal is a harness restriction only.
- The owner-binding precedents cited in §3 exist (`handoff.ts` line 38; S5 classify test; raw-preview test 15).

R1–R25 are paper examples; nothing in them was executed. The 2026-12-06 revision ran no new probe: it changes which records the answer-channel check re-derives, and no validator, converter or B6 code exists to run it against.

**5. Mechanics:**

- The JSON blocks parse.
- Links resolve, and `git diff --check` is clean.
- `programs/check.py` passes.

**Not run (also for the revision):**

- No validator, converter or next-input code exists, so W6–W8 are contract walkthroughs only.
- The `assessment` member is not compilable.
- No clinical or human review.

## Remaining work and handoff

**Owner decisions recorded:** B2b-P1 to P7 as revised in `72f4013`, including the 2026-12-04 repairs and 2026-12-06 historical-record clarification, are approved. Recommended options marked **P** are selected. The two amendments are explicitly included:

- the experimental P3 authoring constraint: exactly one code and admissibility of clinician-documented records (B1-P1 validity);
- every request's `originSnapshot` must be registered (B2a request-set structure).

**Next:** independent review records the SPEC §4 walkthrough for both programs and the B3a/B3b trigger in `reviews/B2b.md`. B2b is `in-review`; B3a stays queued until acceptance. No B3b skip is approved. The optional B2a notes O2, O4 and O6 are unchanged.

### 13. Owner approval — 2026-12-06

After the recommendation to approve P1–P7 as revised in `72f4013`, the owner was asked explicitly whether approval included the experimental authoring restrictions and origin-snapshot registration requirement, and replied “yes”. This records approval of all seven recommended options and both amendments, including the registry trust boundary after restart. It does not grant independent acceptance, complete the formal walkthrough, authorize a conditional-slice skip or confer clinical approval.

The fingerprint wording in §7 is clarified to describe comparison of SHA-256 fingerprints of canonical JSON content, rather than a guarantee of identical bytes. No hashing algorithm, projection or input restriction changed.

Approval-record checks: the JSON blocks parse, local file links resolve, `programs/check.py` and `git diff --check` pass. No runtime tests or link-anchor checks were run for this documentation-only update; no implementation changed.

## Repair after independent review at `5563564`

Repair base: `56aa8fe`, 2026-12-06. The original [review](../reviews/B2b.md) is preserved; this is not self-acceptance.

- **F1:** reproduced on freshly built dist with Node v24.4.1 using scratch copies outside the repository. Compared each existing scenario under original G, G with only `s-assess` added, and extended G with a separate snapshot-specific harness Complete statement. All nine changed in the source-only control; all nine full `f.demo` outputs (including evidence references) matched the baseline after the coverage addition. §1 now names the affected consumers and assigns the companion edits and regression checks to B3a; §4 and §9 point to this requirement. No scenario, expectation or program was edited in this documentation repair.
- **O1/O2/O3/O5:** clarified that W7/W8 use G's W1 and H's W2 history, called the W0 value a contract digest inside the Need key, replaced the fragile line-number citation with the statement-format rule, and labelled W4 as a directly supplied evaluator control rather than B6 output.
- **O4:** the registry payloadDigest placeholder remains open with B2a's digest-format note. No digest representation decision is silently changed here.

Checks: package build passed; the 27-run scratch comparison reproduced and resolved F1 as above; all three JSON blocks parse; artifact/tracker local file links resolve; `programs/check.py` and `git diff --check` pass. No full runtime suite, Node 18/20 run or link-anchor check was performed for this documentation repair. No validator, converter or registry exists, so their examples remain paper only. All owner approvals remain unchanged. B2b returns to independent review; B3a and B3b remain queued, and no skip is granted.
