# R8b — Preserve encounter of origin through the provider-response loop

Status: **in progress**. Sections 1–3 (claim, baseline and contract-derived expectations) are committed **before** any implementation. D-R7-1..4 remain provisional; D-R7-5(a) is approved. No self-acceptance.
Merge: `main` at `9723bfe7ed67b680215505e09d721ecd311dc06f` (PR #65, R8a). Claim base: `9f54cb79111ea1fc84bc5186bb3c8a9fdf13ee20` on `feat/ppl-r8b-assessment-origin` (handoff commit kept; `origin/main` is its parent, unchanged at claim time).

## Given → produced

**Given:** accepted R7 (§§3.0, 3.5–3.6, 4, 5, 5.1, 7; D-R7-5(a) table), the [R7 review](../reviews/R7.md) implementation notes, accepted and merged [R8a](R8a.md) (four-member episode-only Need keys, the fail-closed B4 step-12 refusal, §9 mutation protection), [B2a](B2a.md) §3 order, [B2b](B2b.md) §§3–7, and the B4–B8 implementations.

**To produce:** a trusted `originEncounter` captured at request issue for episode-only keys; B4 step 1 pairing, step 6 presence comparison, step 12 exact key-shape validation, step 12a (D-R7-5(a)) and an accepted result carrying the origin; B5 record encounter from the origin (omitted when unknown); B6 request equality including the origin and record-encounter consistency for new and inherited answer records; the B7 key-shape-dependent encounter test; runner wiring; the remaining R7 §4 contract text; the two R7 step-reference corrections.

**Not in scope:** asynchronous cross-encounter acceptance (D-R7-5 options (b)/(c)), new lifecycle, acquisition, trial reruns (R9), C3, language semantics, Need keys, fingerprint schemes, the response envelope.

## 1. Claim and baseline

- Branch verified: local and remote at `9f54cb7`, clean worktree, `9723bfe` (the R8a merge) is its parent and equals `origin/main`. Changed paths since the merge: the tracker and `prompts/R8b.md` only.
- Package baseline (`libs/pathway-language`, `npm ci`, typecheck, build, complete Jest with `--ci --json` and the test inventory): **1873/1873 in 44/44 suites**, 0 pending, on Node 24.24.0 and Node 22.24.0.
- From the repository root, on both Node versions: `validate.py` 181 fixtures, 156 contract cases; self-test 53/53; canonicalization cross-check OK with its negative control detected; `programs/check.py`, `R1/check.js`, whitespace, CI helpers 49/49, R7 scripts exit 0 (retained JSON differs only by the known Node-version and diagnostic lines, as at R8a; restored, not committed).
- **Same-encounter controls captured for exact comparison** (built runner, `try/assess/start.json` at P1/E1/N1, answer `affirmed`, chart `try/assess/chart-snap-2.json`): `request`, `respond` and a duplicate `respond`, text and `--json`, for `try/gerd/synthetic.ppl.json` (`q.demo`) and the R6 GERD companion (`q.gerd.clinician-reported`), plus every state file (`requests.json`, `registry.json`, `response.json`, `snap-1.json`, `snap-2.json`). 32 files; every exit code as expected (0, 0, 4). Kept outside the repository; compared byte-for-byte after implementation (E-R3).

## 2. Decisions needed

None. Every row below follows from R7 §§3.5–3.6 and §5.1, D-R7-5(a), B2a §3 and B2b §§3–7. The routine choices are:

- **Inconsistent key shape at step 12** (a request key whose shape contradicts the current authored rule under an equal digest) is a configuration error in both directions, as the R8a guard already was. A genuine request cannot have it, because the contract digest determines the mode. It is never a member-by-member rejection, and never decided from the responder's echo.
- **Accepted result member order:** `originEncounter`, when present, follows `originSnapshot`; same-encounter results are unchanged.
- **Request record member order:** `originEncounter`, when present, is last; same-encounter records are unchanged.
- **B7 output:** unchanged in shape. The origin is checked, not echoed.

## 3. Contract-derived expectations (committed before implementation)

**Base.** `C` = the unchanged R6 GERD companion (`trial.r6.gerd.education-companion`, `q.gerd.clinician-reported`, digest `b42fb95e…`). `EO` = its twin with only `admissible.encounter: {"anyInEpisode": true}` (same package ID; digest `8a9b5a124b86c21f78fa6ef49227b9803825ec278df65f04922a388ba7310817`), compiled in memory or written to a temporary file. Descriptor digest `c914cab6e7b9ffba0693852501ec9a0d464179d910d1cd7f7a9a4adac2087812` (the assessment is unchanged, so it is equal for both). `key4` = `{query: {package, id}, contractDigest: {scheme: "ppl-query-contract-digest/0", sha256: 8a9b…}, subject: "P1", episode: "E1"}`. Request `req-1` at `snap-1` from `try/assess/start.json` (P1/E1/N1) unless stated; actor `synthetic-provider-1` with the P1 grant; answer `affirmed`.

**Hand-derived values** (Python `json.dumps(sort_keys, compact)` + SHA-256, never engine output; the method reproduces the engine's control payload digest `b324e7e1…` exactly):

| Value | Formula | Expected |
|---|---|---|
| Record `localId` for (req-1, resp-1) | B2b §3 | `32be7e568366ddcc76800f11e454dcd1b901da7911be5c16ff6df419d3d809fa` (equal to the same-encounter control's) |
| Record `localId` for (req-2, resp-2) | B2b §3 | `2e69ccfeaa5fedc2f80ed3b31c223a78e287429c754a18e949f45428155d5aec` |
| EO payload digest (req-1, resp-1, `key4`) | B2a-P5 | `e0e0f462e6165074475b12b8635b3624ebeb03277e142695db1c109f57fa6bdb` |
| EO payload digest (req-2, resp-2, `key4`) | B2a-P5 | `cdd3044d1aa66e8850815404ac8f6879fefa282de574a0b651dff7602a5b066d` |

"E" = engine test (public API, authentic compiled packages and genuine acceptances, no ownership bypass). "CLI" = runner test (`try:ppl request|respond`). "Rejected" always also means: no record, no snapshot, no registry or ledger entry, no new request, and every input left deep-equal to its pre-call copy.

### 3.1 Request issue (R7 §3.5 "Request issue")

| ID | Level | Input | Expected |
|---|---|---|---|
| E-R1 | CLI, E | EO at N1 | Exit 0. `requests.json` = `[{requestId: "req-1", needKey: key4, descriptorDigest, originSnapshot: "snap-1", originEncounter: {known: "N1"}}]`, members in that order. `response.json` binding = `{needKey: key4, descriptorDigest, originSnapshot}` (no `originEncounter`). Registry: root only |
| E-R2 | CLI, E | EO at encounter `{unknown: ["Conflicting"]}` | Exit 0 (no encounter deferral, D-R7-3(ii)). `originEncounter` = `{unknown: ["Conflicting"]}` exactly (causes preserved, never `known`, never defaulted) |
| E-R3 | CLI | C and `try/gerd/synthetic.ppl.json` at N1 (the §1 controls) | Every stdout (text and `--json`), exit code and state file **byte-identical** to the baseline controls: no `originEncounter` member anywhere |
| E-R4 | CLI | EO, episode `{unknown: ["Missing"]}` | Exit 4, `NeedDeferred`; nothing written (existing PA-021 path) |
| E-R5 | E | The origin is the context of the same captured input that produced the key | A request issued for EO at N2 has origin `{known: "N2"}` and the **same** `key4` as at N1 (case 155b) |

### 3.2 B4 (B2a §3 order; R7 §3.5 table; D-R7-5(a))

**Step 1: trusted pairing** (configuration error, `AssessmentValidationConfigurationError`, thrown before any submission is read: even a malformed submission is not reported):

| ID | Request record | Expected |
|---|---|---|
| L8(i) | `key4` without `originEncounter` | error naming `requests/0/originEncounter: MissingMember` |
| L8(ii) | five-member key with `originEncounter` | error naming `requests/0/originEncounter: UnexpectedMember` |
| L8(iii) | `key4` with `originEncounter` `{"known": ""}`, `{"known": " "}`, `{"known": 7}`, `{"unknown": []}`, `{"known": "N1", "unknown": ["Missing"]}` | error for each (existing EncounterRef and binding rules, `s3/encounter.ts` `checkContext`) |

The same request lists given to B6 raise `AssessmentSnapshotConfigurationError` (shared request parsing).

**Step 2: structure.**

| ID | Submission | Expected |
|---|---|---|
| L8(iv) | `binding` with an `originEncounter` member | `malformed`, path `/binding/originEncounter`, `UnexpectedMember` |
| S1 | `binding.needKey` = `key4` | structurally valid (either shape may be echoed) |
| S2 | `needKey` missing `episode` and `encounter` | `malformed`, `/binding/needKey/episode`, `MissingMember` (required members unchanged) |
| S3 | five-member `needKey` with `encounter: 7` | `malformed`, `/binding/needKey/encounter`, `NotString` (unchanged) |

**Step 6: encounter presence in either direction** (`rejected BindingMismatch`, components exactly `["encounter"]`):

| ID | Request / responder | Expected |
|---|---|---|
| K1 | `key4` request; responder adds `encounter: "N1"` | `BindingMismatch ["encounter"]` |
| K2 | C five-member request; responder drops `encounter` | `BindingMismatch ["encounter"]` (was `malformed MissingMember`; affected assertion A2, §3.7) |

**Precedence:**

| ID | Setup | Expected (first deciding step) |
|---|---|---|
| P1 | After L1 is accepted and registered (snap-2), resubmit `resp-1` with K1's changed binding | `rejected ResponseIdCollision` (step 4), not `BindingMismatch` |
| P2 | Same, exact original payload | `duplicate {req-1, resp-1}` (step 4) |
| P3 | Same, new `resp-9` with K1's binding | `rejected RequestAlreadyAnswered` (step 5) |
| L10a | `key4` request (digest 8a9b…) validated against C | `rejected StaleContract` (step 9) |
| L10b | C five-member request validated against EO | `rejected StaleContract` (step 9; existing R8a test) |
| P4 | Validation snapshot is a registered child (another request answered first), context N2 | `rejected StaleSnapshot` (step 11), not `OriginEncounterChanged` |
| P5 | Context N2, actor without a P1 grant | `rejected OriginEncounterChanged` (12a before 13) |
| P6 | Context N2, answer `"yes"` | `rejected OriginEncounterChanged` (12a before 14) |

**Step 12: exact key shape** (configuration error in both directions):

| ID | Setup | Expected |
|---|---|---|
| K3 | Five-member request claiming the EO digest, echoed by the responder, against EO | configuration error whose message still contains `current Need key is episode-only` (the R8a test and the 12 R8a §9 step-12 and same-encounter acceptance tests unchanged) |
| K4 | `key4` request with `originEncounter`, claiming C's digest `b42f…`, against C | configuration error (the current key has `encounter`, the request's has none) |

**L7** (episode-only, step 12 decides before 12a): validation P2 → `NoCurrentNeed {evidence, differs ["subject"]}`; E2 → `{evidence, differs ["episode"]}`; episode unknown → `{deferred, ["episode"]}`. Each also at N2, still `NoCurrentNeed`, never `OriginEncounterChanged`.

**Step 12a: the D-R7-5(a) table** (EO request; the step-12 key equals `key4` in every row):

| ID | Origin → validation | Expected B4 result |
|---|---|---|
| L1 | known N1 → known N1 | `accepted`; members exactly `experimental, outcome, requestId, responseId, needKey, descriptorDigest, originSnapshot, originEncounter, actorId, answer, reportedAssertion, payloadDigest`; `needKey` = `key4`; `originEncounter` = `{known: "N1"}`; `reportedAssertion` `Affirmed`; `payloadDigest` `e0e0f462…` |
| L2 | known N1 → known N2 | exactly `{experimental, outcome: "rejected", reason: "OriginEncounterChanged"}` |
| L3 | known N1 → unknown | `OriginEncounterChanged` |
| L4 | unknown → known N2 | `OriginEncounterChanged` (N2 is never substituted) |
| L5 | unknown `["Conflicting"]` → unknown `["Missing"]` | `accepted`; `originEncounter` = `{unknown: ["Conflicting"]}`: the **request's** binding, never the validation context's causes |
| L5c | After L2 | `requests`, `registry` (hence the ledger) and the evaluation input deep-equal to their pre-call copies; no `req-2`; no record or snapshot |
| L5b | After L2, an explicit fresh request `req-2` issued at N2 through the request facility, with the same `key4` and origin `{known: "N2"}`, answered `resp-2` at N2 | `req-1` still `OriginEncounterChanged`; `req-2` `accepted` with origin N2 and payload `cdd3044d…`; B5 record `localId` `2e69ccfe…`, encounter `N2`, provenance `req-2/resp-2` |
| L6 | C (same-encounter, five-member key, no `originEncounter`) at N1 / N2 / unknown | `accepted` (byte-identical to the control acceptance, no `originEncounter` member) / `NoCurrentNeed {evidence, differs ["encounter"]}` / `NoCurrentNeed {deferred, ["encounter"]}`: unchanged |

### 3.3 B5 (B2b §3; R7 §3.5)

| ID | Acceptance | Expected record |
|---|---|---|
| B5-1 | L1 | Byte-identical to the same-encounter control record: `localId` `32be7e…`, `encounter: "N1"`, `assertion: "Affirmed"`, `assertionKind: "ClinicianDocumented"`, provenance `req-1/resp-1` (R7 case 159: same record bytes) |
| B5-2 | L5 | The B5-1 record without the `encounter` member (`'encounter' in record` is false; never `null`, `""` or `"undefined"`); all other members and their order unchanged |
| B5-3 | L5b `req-2` | encounter `N2`, `localId` `2e69ccfe…` |
| L8(v) | A JSON copy of the L1 acceptance; a copy with `originEncounter` edited | `AssessmentConversionConfigurationError` (never bound) |

### 3.4 B6 (B2b §§5–7; R7 §3.5)

| ID | Setup | Expected |
|---|---|---|
| B6-1 | L1 appended as `snap-2` (`chart-snap-2.json` + the harness statement) | Child revisions = parent + B5-1; entry `accepted` = `[{req-1, resp-1, e0e0f462…}]`; the transition's internal response carries `originEncounter {known: "N1"}` |
| B6-2 | L5 appended | Child holds B5-2 (no `encounter`); accepted |
| L8(vi)a | The L1 acceptance with a request list whose `req-1` origin is `{known: "N2"}` (otherwise equal) | `AssessmentSnapshotConfigurationError`, "does not match the trusted request record" |
| L8(vi)b | The L1 acceptance with the request list swapped for C's five-member `req-1` | same error |
| L8(vii)a | Parent = B6-1's child, its `s-assess` record's `encounter` changed to `N2`, the registry re-fingerprinted consistently | configuration error naming the record and its expected encounter (inherited record) |
| L8(vii)b | Parent = B6-2's child with `encounter: "N1"` added to the record (unknown origin), re-fingerprinted | configuration error (present for an unknown origin) |
| L8(vii)c | Same-encounter control parent with its record's `encounter` changed, re-fingerprinted | configuration error (the check applies to every answer record) |
| B6-3 | Mixed batch: one package with both C's query and an EO twin query (`q.gerd.clinician-reported-eo`), requests `req-a` (five-member) and `req-b` (`key4`, origin N1), both accepted at N1, appended in one batch | One child with two records, both `encounter: "N1"`, appended in (requestId, responseId) order; registry entry lists both |
| B6-4 | Replay: the L1 acceptance appended again onto snap-2 | configuration error (already in the ledger; unchanged rule) |

### 3.5 B7 (R7 §3.6)

| ID | Transition | Context | Expected |
|---|---|---|---|
| L1-B7 | B6-1 | N1 | Ok: one response (`req-1`, `resp-1`, record `s-assess/32be7e…@1`, `Affirmed`); before: evidence Need; after: `Known(true)`, Need `none` |
| L1-B7x | B6-1 | N2; unknown | configuration error, "no accepted response" |
| L5-B7 | B6-2 | unknown `["Missing"]` (causes differ from the origin's) | Ok |
| L5-B7x | B6-2 | N1 | configuration error |
| L7-B7 | B6-1 | subject P2; episode E2 | configuration error (existing subject and episode tests) |
| B7-M | B6-3 | C query at N1; EO query at N1; EO query at N2 | Ok; Ok; configuration error |
| B7-C | A JSON copy of the B6-1 child | N1 | configuration error (never verified) |
| L6-B7 | Same-encounter control | N1 / N2 / unknown | Ok / error / error (unchanged) |

### 3.6 Case 159, later reuse and readers (R7 §5 case 159, L9)

| ID | Input | Expected |
|---|---|---|
| 159-chain | EO loop: L1 → B5 → B6 (snap-2) → B7 at N1 | As L1-B7. The child's revisions equal the same-encounter control's snap-2 revisions byte-for-byte |
| 159b | That child, `experimentalQueryNeed` under EO at **N2** | `Known(true)`, supporting `[s-assess/32be7e…@1]`, Need `none`; S3 encounter `NotConsulted`; the record still says `N1` |
| 159a | That child under C at N2 | `Unresolved(Inadmissible)`, candidates `[s-assess/32be7e…@1]`, evidence Need keyed `(…, b42f…, P1, E1, N2)` |
| 159-B7 | B7 for that transition at N2 | configuration error (B7 is not the gate for later reuse) |
| 159c(i) | That child under C with sources `[s1, s2]` (package `trial.r7.gerd.undeclared-s-assess-control`) at N1 | `Unresolved(Missing)`, candidates `[]`, evidence Need `[Missing]` |
| 159c(ii) | That child under the demo twin `d-eo` | `Unresolved(Missing)`, no candidate |
| U1 | B6-2's child (unknown-origin record) under C at N1 | `Unresolved(Missing)`, candidates `[s-assess/32be7e…@1]`, evidence Need `[Missing]` (absent encounter: the EA-010 pattern) |
| U2 | B6-2's child under EO at N2 | `Known(true)` |
| F1 | Answer versus Finding | The acceptance, record and B7 response carry `Affirmed` and no Finding member; Finding values appear only in B7's `before`/`after` executions, derived by the authored criteria |
| CHART | CLI, EO, `respond` with `no-chart-snap-2.json` | Accepted; after: Finding `Unknown(InsufficientEvidence)`, Need evidence `[InsufficientEvidence]`; snap-2 coverage attested only by the harness (as the same-encounter PA-005 test) |

### 3.7 CLI loop (try:ppl)

| ID | Expected |
|---|---|
| CLI-1 | EO at N1: `request` exit 0 (E-R1); `respond` exit 0, snap-2 `s-assess` record = B5-1, registry entry payload `e0e0f462…`, `--json` reevaluation after-Need `none`; repeated `respond` exit 4 `duplicate`, nothing written |
| CLI-2 | EO at unknown encounter: `request` exit 0 (E-R2); `respond` exit 0; snap-2 record = B5-2 |
| CLI-3 | `response.json` binding with `originEncounter` added: exit 4 `malformed` (`UnexpectedMember`); state files byte-identical before and after |
| CLI-4 | `requests.json` with `originEncounter` removed: exit 3 configuration error; nothing written |
| CLI-5 | E-R3 (same-encounter byte identity) |

The CLI validates in the context stored with the current snapshot (the origin context), so L2–L4, L5b and L7 are engine tests: the CLI cannot express a different validation context without editing trusted state.

### 3.8 Prior assertions affected by replacing the R8a refusal

| ID | Existing test (`episode-scope.test.ts`) | Change |
|---|---|---|
| A1 | "B4: a trusted request record with a four-member key is a configuration error" | Still a configuration error; the message now names `originEncounter: MissingMember` instead of `needKey/encounter: MissingMember` (L8(i)) |
| A2 | "B4: a submission binding without encounter is malformed MissingMember" | Now `rejected BindingMismatch ["encounter"]` (K2): the responder may echo either shape |
| A3 | "B4: a five-member request claiming the episode-only digest is refused at step 12" and the 12 R8a §9 step-12 and same-encounter acceptance tests | **Unchanged** (K3) |
| A4 | "B5 and B6: an acceptance edited to a four-member key is refused" | **Unchanged** (copies are never bound) |

No other existing assertion is expected to change. Any that does will be listed in §5 with its reason.

### 3.9 Deliberate faults (to be run on disposable copies)

| # | Fault | Expected to fail |
|---|---|---|
| 1 | B4 takes the origin from the responder (binding allowed to carry it) | L8(iv), CLI-3 |
| 2 | Step 12a skipped | L2, L3, L4, P5, P6 |
| 3 | Binding comparison moved ahead of replay | P1, P3 |
| 4 | Validation context substituted for the origin (acceptance and B5) | L5's preserved causes; B5 for L5 if the substitution invents a value; with equal known encounters (L1) observationally equivalent, so demonstrated with different unknown causes |
| 5 | Unknown origin invents a visit (record gets the validation or a placeholder encounter) | B5-2, U1, CLI-2 |
| 6 | Inherited record validation omitted in B6 | L8(vii)a–c |
| 7 | B7 encounter check dropped | L1-B7x, L5-B7x, B7-M, 159-B7 |
