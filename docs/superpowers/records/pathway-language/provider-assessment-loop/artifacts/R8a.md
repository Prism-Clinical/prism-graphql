# R8a — Episode-scoped admissibility: language, S3, identity and Need

Status: **in progress**. Sections 1–3 (claim, baseline, EA-104 analogue derivation and contract-derived expectations) are committed **before** any implementation. Results are added after implementation.
Base commit: `main` at `bc087c2222a6054f06b8bd0a3c971a6d004c5774` (PR #64 merge). Handoff head: `090ca747e3a3021ee29510e160087080f56ed539` on `feat/ppl-r8a-episode-scope`; `origin/main` verified as an ancestor on 2026-12-14.

## Given → produced

**Given:** accepted [R7](R7.md) (D-R7-1 (c) + 1′, D-R7-2 (b), D-R7-3 (ii), D-R7-4; all provisional), its §2 form, §4 amendment rows 1–6, §5 cases 150–159 and §7 R8a row; the [R7 review](../reviews/R7.md) implementation notes; [prompts/R8a.md](../prompts/R8a.md).

**To produce:** `{"anyInEpisode": true}` compiled and digested; S3 encounter outcome `NotConsulted`; four-member episode-only Need keys; Need existence and deferral per D-R7-3(ii); amended contract text; fixtures for cases 150–158 and the EA-104 analogue (EA-160); fail-closed legacy boundaries.

**Not in scope** (R8b/R9): request-origin capture, B4–B7 episode-only behavior, runner integration, companion programs and trials.

## 1. Claim and baseline (step 1)

Claimed 2026-12-14 on `feat/ppl-r8a-episode-scope` (base and handoff head above).

Baseline on Node 24.24.0 / npm 11.21.3, before any edit:

| Check | Result |
|---|---|
| `npm ci`, typecheck, build | pass |
| Package suite | 1,795/1,795 tests, 43/43 suites, 0 pending, 0 todo; inventory guard pass |
| `validate.py` / `--self-test` | `OK: 171 fixtures, 149 contract cases, 6 pairs, 3 history-resolution groups` / pass |
| Canonicalization cross-check | pass (negative control detected) |
| `programs/check.py`, `R1/check.js` | pass (2 programs, 16 examples, 10 corpus files) / pass |
| Whitespace; CI helper tests | clean; 49/49 |
| `R7/baseline.js` | 4/4 (B1–B4 as R7 §1) |
| `R7/repair-checks.js` | 7/7 |

Both R7 scripts rewrite their retained JSON. Rerun output differed from the committed files only in the `node` version line (v20.20.0 → v24.24.0). The retained files were restored, not committed.

**Compiled-output record.** All 29 tracked programs (every `*.ppl.json` plus the program of each `programs/examples/PPL-*.json`) compiled with `experimentalCompile` and `experimentalCompilePreview`: 8 compile normally, 13 give a PreviewPackage, the rest are recorded failures. The full serialized results are the byte-comparison base for §9 (SHA-256 of the record `8f614dc87a23a7db27da01f59091d3b43470558ffed3769850b4773950ebc4fe`).

## 2. EA-104 analogue, derived (step 2; case 160, fixture EA-160)

**Input.** EA-104's input unchanged: two occurrences of `s1/r104@1`, both E1, Affirmed, ClinicianDocumented, concept `demo-cs#item-x`, one with encounter N1 (acquisition a0) and one with N0 (a1). Context P1/E1/N1, coverage `Complete {s1, s2}`. Query `q.demo-eo` (`d-eo`) instead of `q.demo` (`d1`).

| Stage | Derivation | Source |
|---|---|---|
| S1 | The payloads differ (encounter), so `s1/r104@1` is a **conflicted revision** with two variants; key cause `Conflicting` (`PayloadConflict`). S1 is query-independent: the variant IDs are EA-104's, `…#b9f5d4d1…` (N1) and `…#e2bbe0bb…` (N0). Key `UnresolvedRevision`, possible currents both variants | EQ §2.1 step 1; EA-104 |
| S2 | Both variants in domain (`item-x`) | EQ §2.3 |
| S3 | Episode `Matches` and assertionKind `Matches` for both. Encounter `NotConsulted` for both (the record encounter is not read). Both **Admissible** | EQ §2.7 as amended (R7 §2, §4) |
| S4 | Key `Unresolved` (S1 unresolved revision) | EQ §2.8 |
| S5 | Both variants Affirmed → `Supporting`. Key possible classes **{Supporting}** (no `excluded`: no possibility is inadmissible) | EQ §3.6–3.7 |
| S6 step A | *S* and *R* empty (an unresolved key never enters them): rule 5. In-domain record seen: yes (no `Missing`). Inadmissible candidate: no. Non-informative: {Supporting} ⊄ {NonInformative, excluded}, so no. Base `Unresolved`, **no base cause** | EQ §4.2 step A, rule 5 table row "Unresolved, S2 key candidate" |
| S6 step B | `Unresolved` row; possible classes include `Supporting`: **material** | EQ §4.2 step B |
| S6 step C | Causes: the key's active S1 defect `Conflicting` (`PayloadConflict`, origin `s1/r104`, stage S1). Each variant's S2/S3/S5 findings: none (`NotConsulted` carries no findings) | EQ §4.2 step C |
| Evidence / S7 | `Unresolved{Conflicting}`, candidates both variants; decision `Unknown(Conflicting)` | EQ §5.1–5.2 |
| Need | Evidence Need, causes `[Conflicting]`, key `{q.demo-eo, d-eo, P1, E1}` (D-R7-2(b)); no deferral | EQ §6.2 as amended |
| Obligations | `CorrectRecord` `s1/r104`, with the same four-member key (as cases 27, 104: a payload conflict needs a correction of that record) | EQ §6.2; cases 27, 104 |

**Difference from EA-104.** Evidence, decision, cause attribution and obligation kind are identical. What differs: the N0 variant's encounter outcome (`DoesNotMatch` → `NotConsulted`), its admissibility (Inadmissible → Admissible), the key's possible classes ({Supporting, excluded} → {Supporting}), and the Need key (digest `d-eo`, no `encounter`). Materiality is unchanged (material through `Supporting` in both). The prompt's expectation that `PayloadConflict` remains is **derived**, not assumed: S1 groups variants by payload before S3 runs, and S3 cannot merge variants.

**Q1 outcome:** no semantic choice was needed; every row follows an existing rule. No awaiting-decision.

## 3. Contract-derived expectations (step 3; committed before implementation)

Notation: query `q.demo-eo` = `query/q.demo.json` with only `admissible.encounter` replaced by `{"anyInEpisode": true}`; symbolic digest `d-eo`. Context P1/E1/N1, clock and mode as EA-001, coverage `Complete {s1, s2}` by `demo-adapter@1` unless stated. Four-member key `K4 = {query: q.demo-eo, contractDigest: d-eo, subject: P1, episode: E1}` (no `encounter` member).

### 3.1 Evaluation fixtures (all under `d-eo`)

| Fixture (case) | Records | Evidence / decision | Cause attribution | Needs | Trace facts |
|---|---|---|---|---|---|
| EA-150 (150) | `s1/r1@1` E1/**N0** Affirmed ClinicianDocumented | `Known(true, [s1/r1@1])` / True | none | none | encounterScope `NotConsulted`; admissibility `Admissible`; rule 2 |
| EA-151 (151) | `s1/r1@1` **E2**/N1 Affirmed | `Unresolved{Inadmissible}`, candidates `[s1/r1@1]` / Unknown(Inadmissible) | `{Inadmissible, query, S6, InadmissibleSeen}` (as EA-009, EA-112) | evidence `K4` `[Inadmissible]`; no deferral; no obligation | episodeScope `DoesNotMatch`; encounterScope `NotConsulted`; admissibility `Inadmissible` reason `OtherEpisode`; rule 5 |
| EA-152a (152a) | `s1/r1@1` E1, **encounter absent**, Affirmed | `Known(true, [s1/r1@1])` / True | none (no `FieldAbsent:encounter`) | none | encounterScope `NotConsulted`; admissibility `Admissible`; rule 2 |
| EA-152b (152b) | `s1/r1@1` E1, encounter **`7`**, Affirmed | `Known(true, [s1/r1@1])` / True | none (no `FieldMalformed:encounter`) | none | encounterScope `NotConsulted`; admissibility `Admissible`; rule 2 |
| EA-153a (153a) | `s1/r1@1` E1/N1 Affirmed; context encounter `{unknown: [Conflicting]}` | `Known(true, [s1/r1@1])` / True | none (no `ContextUnknown:encounter`) | none (not deferred) | encounterScope `NotConsulted`; admissibility `Admissible`; rule 2 |
| EA-153b (153b) | none; context encounter `{unknown: [Conflicting]}` | `Unresolved{Missing}`, candidates `[]` / Unknown(Missing) | `{Missing, query, S6, NoInDomainRecord}` (as EA-005) | evidence `K4` `[Missing]`; **deferred null**; no obligation | rule 5; no `needDeferred` |
| EA-154 (154) | `s1/r1@1` E1/**N0** Affirmed; `s2/r2@1` E1/N1 Denied | `Unresolved{Conflicting}`, candidates `[s1/r1@1, s2/r2@1]` / Unknown(Conflicting) | `{Conflicting, query, S6, AssertionConflict, refs [s1/r1@1, s2/r2@1]}` (as EA-007) | evidence `K4` `[Conflicting]`; obligation `ResolveConflict` with `needKey K4`, `records [s1/r1@1, s2/r2@1]` (as EA-007) | encounterScope `NotConsulted` (both); rule 1 |
| EA-155a (155) | none; context encounter **N1** | as EA-153b | as EA-153b | evidence `K4` `[Missing]` | rule 5 |
| EA-155b (155) | none; context encounter **N2** | as EA-153b | as EA-153b | evidence `K4` `[Missing]` (**same** key as EA-155a) | rule 5 |
| EA-160 (160) | EA-104's input | `Unresolved{Conflicting}`, candidates `[s1/r104@1#b9f5…, s1/r104@1#e2bb…]` / Unknown(Conflicting) | `{Conflicting, s1/r104, S1, PayloadConflict}` | evidence `K4` `[Conflicting]`; obligation `CorrectRecord` `s1/r104`, `needKey K4` | keyResult `UnresolvedRevision` [Conflicting], possibleCurrent both; variants both; encounterScope `NotConsulted` (both variants); possibleClasses `s1/r104` [Supporting]; material `s1/r104` true; rule 5 |

**Same-encounter contrasts (existing behavior, unchanged, asserted by tests):** the EA-150 input under `d1` is `Inadmissible [OtherEncounter]` (B1, EA-009 pattern); EA-152a under `d1` gives a `FieldAbsent:encounter` finding (`Missing`, EA-010 pattern); EA-152b under `d1` gives `FieldMalformed:encounter` (`Invalid`, EA-101); EA-153a under `d1` gives `ContextUnknown:encounter` and `deferred [encounter]` (EA-102); EA-153b under `d1` is deferred `[encounter]` (B3); EA-154 under `d1` admits only `s2/r2@1`: `Known(false, [s2/r2@1])`.

### 3.2 Cases with non-fixture evidence

| Case | Expected | Executable evidence (planned) |
|---|---|---|
| 155 | The EA-155a and EA-155b keys are **byte-identical** RFC 8785 objects with members exactly `query, contractDigest, subject, episode` | `index.json` pair EA-155a/EA-155b, compare `result` (evidence, decision, Needs equal); unit test comparing `canonicalize` bytes of both computed keys, and checking no `encounter` member (not `null`, not `undefined`) |
| 156 | `d1` and `d-eo` projections differ **only** at `admissible.encounter`. The `d-eo` projection is NI §4's text with that member replaced by `{"anyInEpisode":true}`. Hand-computed from that text (Python `hashlib`, no engine): `d1` = `c1c3715f5f52f162d82415ffcea4c3374b6ce82f5be580822fe239f65bcd9e93` (equal to the existing fixture mapping), **`d-eo` = `f0150da9fc7221087703eda47e450ef4dec8cf81bd7644f385952e1fbea8baec`** | `identity.test.ts`: projection equality except the member, exact `d-eo` projection bytes, both digests pinned |
| 157 | Each of `{"anyInEpisodes": true}`, `{"anyInEpisode": false}`, `{"anyInEpisode": true, "x": 1}`, `"anyInEpisode"`, `{"any": true}`, `null` as `admissible.encounter`, and `{"anyInEpisode": true}` as `admissible.episode`: `UNSUPPORTED_CONSTRUCT` at that rule's pointer, in `compile` and `compilePreview`. The encounter message becomes "this subset supports only eq(c.encounter, ctx.encounter) or {anyInEpisode: true} for the encounter rule"; the episode message is unchanged. Omitted encounter rule: `SOURCE_INVALID` at `…/admissible` ("missing admissible rule 'encounter'") | `compile.test.ts` (normal and preview, table-driven) |
| 158 | All 149 existing cases and 171 existing fixtures: identical outcomes, traces, digests (`d1` → `c1c3715f…`, `d-ak1` → `6ae535671eb4…`) and keys, including EA-009/010/101–107/119–128 and case 149 (`deferred {bindings: [episode, encounter]}`). `git diff` on `fixtures/` shows additions only | Full package suite with the existing fixture suite unmodified; `validate.py`; diff stat |
| 159 (R8a part) | `gerd-eo` (R6 GERD companion with only `admissible.encounter` replaced, in memory) compiles; contract digest **`8a9b5a124b86c21f78fa6ef49227b9803825ec278df65f04922a388ba7310817`**; companion digest stays **`b42fb95e42eae70794cc5a0550d0b899a3c9f4aa49c06996b860f4c512869fd0`**. **159b** as an ordinary evaluation (`experimentalQueryNeed`) of the R7 snap-2 content (one `s-assess/ANSWER@1`, E1/N1, Affirmed, ClinicianDocumented; coverage Complete for s1/s2 by demo-adapter@1 and for s-assess by assessment-harness@1) at P1/E1/**N2**: S3 encounter `NotConsulted`, Admissible; `Known(true, [s-assess/ANSWER@1])`; Need `none`. 159a unchanged (same input under the companion at N2: `Unresolved(Inadmissible)`, Need keyed N2). 159c unchanged | New unit test (in memory; no program file added) |

### 3.3 Identity and Need expectations (unit level)

- `experimentalNeedIdentity` on `q.demo-eo`: known episode → `{key: K4}` (exactly four members, `encounter` absent); encounter `{unknown}` → still `{key: K4}`; episode `{unknown}` → `unresolvedBindings: ["episode"]`; both unknown → `["episode"]` only. A malformed `Known` context encounter (e.g. `{known: ""}`, `{known: 7}`) → `NeedIdentityConfigurationError`, as today (D-R7-3: validation does not depend on the contract).
- `q.demo` (same-encounter) results unchanged, including `["episode", "encounter"]` for both unknown.
- `experimentalQueryNeed`: deferral lists only bindings present in the key.

### 3.4 Legacy boundaries (step 7)

No episode-only key can produce an acceptance, record, snapshot or transition:
- **B4** (`validateAssessmentResponse`): a trusted request record or registry request with a four-member key is a configuration error at step 1 (the existing five-member structure check; no change). A submission `binding.needKey` without `encounter` is `malformed MissingMember` at `/binding/needKey/encounter` (existing). A five-member request whose contract digest equals the current episode-only query's digest reaches step 12 with an episode-only current key: it must be refused with `AssessmentValidationConfigurationError` (existing class), never compared member by member, never accepted.
- **B5/B6/B7** accept only acceptances and transitions produced in-process by B4/B6 (ownership), whose keys stay the five-member `NeedKey` type. B6 parses requests with the same five-member check. These are documented as excluded by ownership and types; no test-only acceptance factory is added.

## 4. Results

Pending implementation.
