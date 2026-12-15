# R8a — Episode-scoped admissibility: language, S3, identity and Need

Status: **ready for re-review** (in-review) after the 2026-12-15 repair of review findings F1 and F2 ([§9](#9-repair-of-review-findings-f1-and-f2-2026-12-15)). Sections 1–3 (claim, baseline, EA-104 analogue derivation and contract-derived expectations) were committed **before** any implementation, at `37afc60`; sections 4–8 report the implementation. D-R7-1..4 remain provisional. No self-acceptance.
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

## 4. Result

**Commits.** Expectations `37afc60` (claim, baseline, §§2–3; no code). Implementation, contract text, fixtures, tests and this report: the commit that follows it on `feat/ppl-r8a-episode-scope`.

**Engine** (`libs/pathway-language/src/`):

| File | Change |
|---|---|
| `s3/types.ts` | `EPISODE_ONLY_ENCOUNTER_RULE = {anyInEpisode: true}`; encounter outcome `NotConsulted` (no fields); `EncounterCheckResult.check` is `'same-encounter'` or `'episode-only'` |
| `s3/encounter.ts` | Accepts exactly one of the two rule forms. Episode-only: `NotConsulted` without reading the payload or the context encounter. `checkContext` still validates the context in every mode. Out-of-domain (`NotEvaluated`) unchanged |
| `s3/admissibility.ts` | **No change**: `combine` already counts only `DoesNotMatch` and `Unresolved`, so `NotConsulted` is neutral as EQ §2.7 now states (map said "change"; the code made it unnecessary) |
| `compile/compile.ts`, `compile/types.ts` | `encounter` accepts the `eq` form or exactly `{"anyInEpisode": true}`; `episode` stays `eq`-only; new diagnostic text for the encounter rule only; code and pointer unchanged. The authored rule passes through verbatim (no projection change) |
| `identity.ts` | `EpisodeOnlyNeedKey` (four members) and `isEpisodeOnly`. Episode-only: key without `encounter`; `encounter` never pushed to `unresolvedBindings`; the context encounter is still validated first. `NeedKey` stays the five-member type. Projection unchanged |
| `need.ts` | Evidence Need key typed `NeedKey \| EpisodeOnlyNeedKey`; no logic change |
| `assessment.ts` (B4) | Step 12 narrows the current key: an episode-only current key is refused with `AssessmentValidationConfigurationError` before any member comparison (§3.4). No other change |
| `index.ts` | Exports `EPISODE_ONLY_ENCOUNTER_RULE`, type `EpisodeOnlyNeedKey` |

Untouched: `assessment-record.ts` (B5), `assessment-snapshot.ts` (B6), `assessment-reevaluation.ts` (B7), `try/`, every program, example, corpus file, retained result, dependency and workflow.

**Conformance.** `query/q.demo-eo.json` (differs from `q.demo.json` only in `admissible.encounter` and the digest symbol); fixtures EA-150, EA-151, EA-152a/b, EA-153a/b, EA-154, EA-155a/b, EA-160; `index.json`: cases 150–155 and 160 mapped, pair EA-155a/EA-155b (`result`), four contrasts (EA-009/150, EA-101/152b, EA-102/153a/153b, EA-104/160), and `casesOutsideFixtures` naming the evidence of 156–158. `validate.py` (additive): required case set 1–158 plus 160, each mapped once (fixtures or named evidence); the twin must equal `q.demo.json` except `admissible.encounter` and its digest; Need-key members must include `encounter` exactly when the contract is same-encounter. Seven new self-test faults. `fixture-runner.ts` (additive): loads the twin, runs the encounter check for either form, implies `NotConsulted` from `Admissible` under episode-only, and compares Need keys by exact member set.

**Contract text** (R7 §4 rows 1–6): EQ §2.2 (`encounter` bullet), §2.4 (two authored forms; `NotConsulted`; D-R7-4 note), §2.7 (neutral `NotConsulted`; output contract), §6.2 (identity sentence; "only bindings present in the key can defer"), case group U (150–158, 160) and the fixture-range sentence; NI §1, §2.1 row, §3; FP §2 subset and diagnostic, the "what the compiler can vary" note, I7 identity and the deferral row. B2a, B2b, B6 and B7 rows left for R8b. Conformance README and the package README (capability row and the status line that said "paused") updated.

**Tests.** New `src/__tests__/episode-scope.test.ts` (49 tests): cases 155, 156, 157 (normal and preview), 159 (R8a part), identity and Need, S3, same-encounter contrasts for 150/152b/153a/153b/154, and step 7 boundaries.

## 5. Decisions and deviations

**Routine choices within the accepted contracts** (no new semantics; prompt §13):
- **Q1** EA-104 analogue: derived without a decision (§2).
- **Q2** `NotConsulted` representation: S3 rule outcome `{outcome: 'NotConsulted'}`; fixture trace `encounterScope` value `NotConsulted`, combined `admissibility` `Admissible`. Same-encounter traces unchanged (case 158).
- **Q3** Error class of the refusals: existing classes only. Four-member trusted request → `AssessmentValidationConfigurationError` (existing structure check); four-member submission binding → `malformed MissingMember` (existing); five-member request claiming the episode-only digest → `AssessmentValidationConfigurationError` at step 12 (new guard, existing class). No new reason code.
- **Q4** B7 with an unknown context: unreachable. The five-member invariant is enforced before any B7 comparison at (1) B4 step 1 and B6 `parseRequests` (request records must have five members), (2) B4 step 12 (episode-only current keys refused), and (3) ownership: B5, B6 and B7 accept only acceptances and transitions produced in-process, typed with the five-member `NeedKey`. The real episode-only transition rule stays in R8b.

**Deviations, reported:**
1. **Existing test files edited (type-only).** The required public type additions (`NotConsulted` in the encounter outcome union; the key union in `NeedIdentityResult` and `QueryNeed`) make three existing test files fail to type-check under ts-jest, which would fail their suites before any assertion runs. Edits, with no assertion added, removed or changed: `s3-admissibility.test.ts` (a `NotConsulted` entry in a letter lookup table no row reaches), `identity.test.ts` and `query-need.test.ts` (a narrowing `'encounter' in key` guard in three key helpers that throws if a key had no encounter). The prompt's "every existing test passes unmodified" cannot hold literally with the prescribed types; the alternative, typing a four-member key as five-member, is exactly the "cast an absent encounter" defect R7's review forbids.
2. **R7 retained-result scripts.** `R7/baseline.js` and `R7/repair-checks.js` still pass (4/4, 7/7). Rerunning them rewrites their JSON; the only differences are the Node version and the B2 diagnostic text, which now includes "or {anyInEpisode: true}" as R7 §4 (FP row) specifies. The retained files were restored, not committed.
3. **Package README.** Besides the one capability-matrix row, the status line saying R8a/R8b were "paused" was corrected, since it had become false.

No awaiting-decision.

## 6. Acceptance accounting (expected vs observed)

Expected values are §3's, committed at `37afc60`. "Observed" means the named test or fixture compares the engine result with them exactly and passes.

| Case | Expected (§3) | Evidence | Observed |
|---|---|---|---|
| 150 | `Known(true, [s1/r1@1])`, encounter `NotConsulted`, no Need | EA-150; contrast test (d1: `Inadmissible`) | as expected |
| 151 | `Unresolved{Inadmissible}`, `OtherEpisode`, K4 | EA-151 | as expected |
| 152a / 152b | `Known(true)`, no encounter finding | EA-152a/b; S3 unit tests; contrast (d1 152b: `Invalid`) | as expected |
| 153a / 153b | `Known(true)` / `Unresolved{Missing}` + evidence Need K4, not deferred | EA-153a/b; identity unit tests; contrasts (d1: deferred `[encounter]`) | as expected |
| 154 | `Unresolved{Conflicting}` (`AssertionConflict`), K4; `ResolveConflict` as EA-007 | EA-154 (obligation: structural only, see limitations); contrast (d1: `Known(false)`) | as expected |
| 155 | Byte-identical K4 at N1 and N2, no `encounter` member | EA-155a/b + `index.json` pair; `episode-scope.test.ts` (RFC 8785 bytes, member list) | as expected |
| 156 | Projections differ only at `admissible.encounter`; `d1` `c1c3715f…`, `d-eo` `f0150da9…` | `episode-scope.test.ts` (proposal §4 text); fixture digest map `d-eo -> f0150da9fc72` | as expected |
| 157 | `UNSUPPORTED_CONSTRUCT` at the rule for the 6 encounter forms and the episode form, normal and preview; omitted → `SOURCE_INVALID` | `episode-scope.test.ts` (18 tests) | as expected |
| 158 | 149 cases / 171 fixtures unchanged | Full suite; `validate.py`; `fixtures/` diff additions only; digest map `d1 -> c1c3715f5f52`, `d-ak1 -> 6ae535671eb4` unchanged | as expected |
| 159 (R8a part) | `gerd-eo` `8a9b5a12…`; companion `b42fb95e…`; 159b `Known(true, [s-assess/ANSWER@1])`, Need none, `NotConsulted`; 159a unchanged | `episode-scope.test.ts` (built from the genuine same-encounter loop of R7 RF2) | as expected |
| 160 | As §2 | EA-160 | as expected |
| Step 7 | No acceptance, record, snapshot or transition from an episode-only key | `episode-scope.test.ts` (4 B4 tests; B5/B6 forged-acceptance refusals) | as expected |

**Limitations.** Obligations (`ResolveConflict`, `CorrectRecord`) are checked structurally by `validate.py` only; the engine does not emit them (I7, unchanged). The B5 fault (8c) cannot be reached by a public input (ownership); see §8. No clinical validation of any kind.

## 7. Verification

Node 24.24.0, npm 11.21.3, Python 3, on the implementation working tree:

| Check | Result |
|---|---|
| `npm ci`, typecheck, build | pass |
| Package suite | **1,854/1,854** in **44/44** suites (1,795 + 10 fixture tests + 49 in `episode-scope.test.ts`), 0 pending/todo; inventory guard pass |
| Fixture coverage | 181 fixtures; encounterScope facts 24/24 (+9); Need checks 134/134 (+10); symbolic digests `d1 -> c1c3715f5f52`, `d-ak1 -> 6ae535671eb4`, `d-eo -> f0150da9fc72` |
| `validate.py` | `OK: 181 fixtures, 156 contract cases, 7 pairs, 3 history-resolution groups`; `--self-test` 35/35 (28 existing + 7 new) |
| Canonicalization cross-check | pass |
| `programs/check.py`, `R1/check.js` | pass |
| Compiled output, 29 tracked programs, normal and preview | **byte-identical** to the §1 record (SHA-256 `8f614dc8…` both) |
| `R7/baseline.js`, `R7/repair-checks.js` | 4/4, 7/7 (JSON diff: §5 deviation 2) |
| Whitespace; `git diff --check`; CI helpers | clean; clean; 49/49 |
| Existing fixtures | `git diff` on `fixtures/`: additions only |
| Hosted PPL CI | run after push; reported in the handoff, not in this file |

## 8. Fault checks

Each fault was applied to the working tree by a script, the full suite run, and the file restored (`git diff` afterwards identical).

| # | Fault | Detected by |
|---|---|---|
| 1 | Not-consulted rule reads the record encounter | 6 tests: S3 absent/malformed units, EA-152a, EA-152b, 152b contrast, fixture totals |
| 2 | Not-consulted rule reads the context encounter | 4 tests: S3 unknown-context unit, EA-153a, 153a contrast, fixture totals |
| 3 | Omitted encounter rule accepted | 2 tests: case 157 omitted rule, normal and preview |
| 4 | `{"anyInEpisode": false}` / extra members accepted | 4 tests: case 157 `false` and extra member, normal and preview |
| 5a / 5b | Encounter leaks into an episode-only key (present / `null`) | 10 tests each: case 155, identity unit, B4 step 12, EA-151, EA-153b, EA-154, EA-155a, EA-155b, EA-160, fixture totals |
| 6 | Unknown encounter still defers under episode-only | 4 tests: identity unit, EA-153b, 153b contrast, fixture totals |
| 7 | Same-encounter treated as episode-only | 176 tests, including EA-009/010/101–107 and the contrasts |
| 8a | B4 step-12 guard removed | Type check fails in every suite (the unguarded comparison does not compile); with a cast past the type system, the B4 step-12 test fails |
| 8b | B4 accepts four-member request keys | 153 tests, including the four-member request test |
| 8c | B5 casts an absent encounter to a string | **Not detected.** Unreachable by any public input: B5 accepts only authentic in-process acceptances, which B4 produces only for five-member keys (8a/8b detected). A test would need a test-only acceptance factory, which the prompt forbids |
| 9 | Projection drops the encounter member | 51 tests: case 156, `8a9b…` digest, case 155, B4 tests, assessment suites |

## Remaining work and handoff

- **Next:** independent review of R8a per [REVIEW.md](../REVIEW.md) (prompt §11: recompute `d-eo` and `8a9b…`; confirm `37afc60` precedes the implementation commit; rerun faults 1, 5 and 8; confirm no excluded file changed and the legacy boundaries refuse episode-only keys).
- **R8b** (queued): request-origin capture and the real B4–B7 episode-only behavior, replacing the step 7 refusals; the B2a step 6 numbering correction (R7 review note).
- **R9** (queued). C3 remains awaiting-human-review. No PR opened.

## 9. Repair of review findings F1 and F2 (2026-12-15)

Repair mode per [EXECUTE.md](../EXECUTE.md), against the [independent review](../reviews/R8a.md) at `5bc7534` (reviewed commit `4db7077`). Bounded: no semantic decision reopened, no digest input, Need key format, encounter-rule interpretation or provider-response contract changed, episode-only provider responses still refused, R8b and R9 not started. Sections 1–8 above are unchanged and keep the original predictions and implementation report. The review record is unchanged.

### 9.1 F1 (High): the exported rule could change identity and pass B4

**Reproduction (unrepaired engine, public API only).** A temporary Jest file (not committed) compiled the R6 GERD companion and its episode-only twin `gerd-eo`. It issued the genuine same-encounter request at N1 through `try:ppl request` and rewrote the trusted request's contract digest to `gerd-eo`'s (the existing step-12 test input). Then it called `experimentalValidateAssessmentResponse`:

| Step | Observed |
|---|---|
| Before any mutation | `AssessmentValidationConfigurationError: … the current Need key is episode-only …` (correct) |
| `Object.assign(EPISODE_ONLY_ENCOUNTER_RULE, {anyInEpisode: false})` | did **not** throw; rule now `{"anyInEpisode": false}` |
| Same validation call | **`outcome: "accepted"`**, needKey with digest `8a9b5a12…` **and** `encounter: "N1"` |
| `experimentalConvertAcceptedAssessment` on it | **a record** with episode E1, encounter N1, assertion Affirmed |
| Rule contents replaced by the same-encounter rule; identity with an unknown encounter | companion (`b42fb95e…`) → **four-member key**; `gerd-eo` → **deferred `["encounter"]`** (inverted) |

The new regression tests (§9.3) also fail at the reviewed engine: 14 of 19.

**Root cause.** `identity.ts` `isEpisodeOnly` serialized the exported `EPISODE_ONLY_ENCOUNTER_RULE` on every call. The compiler (`compile.ts:91`) and S3 (`encounter.ts:26`, via `exactRule`) capture canonical bytes once at module load. A caller who mutated the exported object therefore changed how identity read an already-compiled contract, without changing that contract's digest or its S3 interpretation. B4 step 12 decides from the identity key, so a five-member key then matched.

**Repair.**
- `s3/types.ts`: `EPISODE_ONLY_ENCOUNTER_RULE = Object.freeze({ anyInEpisode: true } as const)`. The public type (`Readonly<{ anyInEpisode: true }>`, same as the previous `as const`) and the authored representation are unchanged.
- `identity.ts`: `isEpisodeOnly` compares against `EPISODE_ONLY_BYTES = canonicalJson({ anyInEpisode: true })`, a private literal. It no longer imports the exported value. This is the same exact-bytes recognition the compiler and S3 use, so all three agree on any contract.
- B4 step 12 (`assessment.ts`) and the B5–B7 ownership checks are untouched.

The two layers are independent: freezing stops the mutation, and the private bytes make identity unaffected even if it succeeded (fault checks 1 and 2, §9.5).

**Other exported rule constants (same defect class).** `SAME_ENCOUNTER_RULE` and `SAME_EPISODE_RULE` are exported and remain mutable. Every behavioral recognizer captures their bytes at module load: `compile.ts:89`, `encounter.ts:25` and `episode.ts:26`. No code path reads their live contents for a decision. The only live read is diagnostic text in the S3 unsupported-rule message (`encounter.ts:31`), which is not a decision. **No analogous reachable behavioral issue**, so they were not changed (no broad hardening). The other exported object constants (`EXIT`, `ASSESS_EXIT` in `try/`) are exit-code tables, not rules.

**Before → after.**

| Input | Before | After |
|---|---|---|
| Mutation attempts on the exported rule | succeed silently | throw `TypeError` (strict mode); the rule stays `{"anyInEpisode": true}` |
| The review counterexample at step 12 | `accepted`, B5 record at N1 | `AssessmentValidationConfigurationError` (step 12), no record, no snapshot, no transition |
| Identity after a content swap | deferral inverted between the two compiled programs | unchanged: `d-eo` four-member, `d1` deferred on `encounter` |

### 9.2 F2 (Medium): the conformance validator accepted numeric true

**Reproduction.** In a scratch copy of `conformance/explicit-assertion-v0/`, only the twin query's `"anyInEpisode": true` was changed to `1`. The unrepaired `validate.py` printed `OK: 181 fixtures, 156 contract cases …` and exited 0. With the built package, both `experimentalCompile` and `experimentalCompilePreview` reject `{"anyInEpisode": v}` with `UNSUPPORTED_CONSTRUCT` for `1`, `1.0`, `false`, `0`, `"true"` and `null`, and accept only `true`. No committed inline fixture uses the episode-only form.

**Root cause.** `validate.py` compared with `== {"anyInEpisode": True}` for the twin (old line 180) and for inline classification (old line 347). Python's `1 == True` and `1.0 == True` make those dictionaries equal.

**Repair.** One predicate, `is_episode_only(rule)`: a `dict` whose members are exactly `["anyInEpisode"]` and whose value `is True`. The `EPISODE_ONLY` constant is removed, so no other comparison remains. Both the twin check and inline classification use it. Inline classification now also rejects any encounter rule that is neither exactly episode-only nor the shared query's same-encounter rule ("inline query admissible.encounter must be the shared query's rule or exactly {anyInEpisode: true}"). A malformed form therefore cannot fall through to same-encounter classification. All committed fixtures, the twin query and every existing check are unchanged.

**After.** The scratch twin with `1`, and again with `1.0`, now fails: `q.demo-eo.json: twin query must equal …`, exit 1.

### 9.3 Regression coverage

**TypeScript.** A new block, `repair F1`, is nested in the case-159 describe of `episode-scope.test.ts` so it can reuse the genuine R7 RF2 request loop. It adds 19 tests, all through public entry points with authentic compiled packages:
- **1 test:** the exported rule is frozen and equals `{"anyInEpisode": true}`.
- **6 attempts:** the review's `Object.assign` false, assignment of false, `delete`, adding a member, `defineProperty` false, and replacing the rule with the same-encounter rule. Each attempt's error is swallowed, so the behavioral checks always run; a pass never depends on the mutation throwing. Each attempt runs in three tests:
  - **Identity, deferral and digests.** Already-compiled `d-eo` gives a four-member key with `f0150da9…`. `d1` gives a five-member key with `c1c3715f…` and defers `["encounter"]` when the encounter is unknown. Need with an unknown encounter is `evidence` under `d-eo` and deferred under `d1`. The companion and `gerd-eo` keep `b42fb95e…` (five members) and `8a9b5a12…` (four members). Subsequent compilations give the same digests and deferral, and `false`, extra-member and empty forms still fail to compile. S3 still reports `NotConsulted`. Last, the exported rule is checked unchanged.
  - **Step 12.** The five-member request claiming `8a9b5a12…` still raises `AssessmentValidationConfigurationError`, and B5 conversion and B6/B7 `experimentalNextAssessmentInput` both refuse the result.
  - **Same-encounter control.** A legitimate same-encounter response is still `accepted` and converts to a record at E1/N1.
- **Contamination guard:** an `afterEach` restores the rule if it is ever found unfrozen (reachable only at an unrepaired engine). The block passes alone (`-t "repair F1"`: 19/19), within its file and in the full suite.

**Python.** 18 new `validate.py --self-test` checks: the twin with `true` accepted; the twin with `1`, `1.0`, `false`, `0`, `"true"`, `null`, an extra member or a misspelled member each rejected; on inline query EA-115a, `true` classified as episode-only (shown by the four-member key check firing against its five-member expectation); and on EA-115a, the same 8 malformed forms each rejected by the new inline check. The real twin and every committed fixture still pass.

### 9.4 Verification

The CI-equivalent script was run on Node 24.24.0 and on Node 22.24.0. All steps exit 0 on both.

| Check | Result |
|---|---|
| `npm ci`, typecheck, build | pass (both Node versions) |
| Package suite (`--ci --json`) and test inventory | **1873/1873 in 44/44 suites**, 0 pending, 0 todo (both). 1854 before + 19 new; no existing assertion removed or weakened |
| `validate.py` | OK: 181 fixtures, 156 contract cases, 7 pairs, 3 history-resolution groups (unchanged) |
| `validate.py --self-test` | **53/53** (35 before + 18 new) |
| Canonicalization cross-check (`M1/canonical-crosscheck.cjs`) | OK (24 RFC 8785 vectors, 31 occurrences, 21 assertions); negative control detected (exit 3) |
| `programs/check.py`, `R1/check.js` | pass |
| CI helper tests | 49/49 |
| Whitespace script; `git diff --check` | clean; clean |
| `R7/baseline.js`, `R7/repair-checks.js` | exit 0. The retained JSON differs only in the known §5 deviation 2 lines (Node version, compiler diagnostic text), as at `4db7077`; restored, not committed |
| Compiled output, 29 tracked programs, normal and preview | byte-identical to the §1 baseline (SHA-256 `8f614dc8…`) |
| Digests | `d-eo` `f0150da9fc7221087703eda47e450ef4dec8cf81bd7644f385952e1fbea8baec`; `gerd-eo` `8a9b5a124b86c21f78fa6ef49227b9803825ec278df65f04922a388ba7310817`; `d1` `c1c3715f…`; companion `b42fb95e…`. All asserted exactly, before and after every mutation attempt |
| Existing fixtures, twin query, programs, corpus, retained results, review record | unchanged (`git status`: only the four files in §9.7 plus this report and the tracker) |

### 9.5 Deliberate fault checks

A script applied each fault, ran the typecheck and the full Jest suite (TypeScript faults) or `validate.py --self-test` (Python faults), then restored each file from a saved copy. The SHA-256 of `git diff` was identical before and after the whole run. None of the faults caused a compilation failure: the typecheck exited 0 for every TypeScript fault, and every detection is a failing runtime assertion.

| # | Fault | Result | Detected by |
|---|---|---|---|
| 1 | Exported rule mutable again (no `Object.freeze`) | 7 failed | "is frozen at runtime" plus the 6 identity tests, at their final rule-shape assertions. Every behavioral assertion before those still passes, because identity uses the private bytes |
| 2 | Identity reads the live exported rule again | 0 failed: **unreachable alone** | The frozen rule prevents every mutation, so live and private bytes always agree. Protection shown by fault 1+2 |
| 1+2 | Both (the unrepaired engine) | 14 failed | 6 identity tests at the four-member-key assertion; 6 step-12 tests (the result is `accepted`); "is frozen"; the same-encounter control after the rule is replaced with the same-encounter rule (the companion is then refused at step 12) |
| 3 | B4 step-12 episode-only guard bypassed (typed with a cast) | 7 failed | the existing step-12 test plus the 6 new step-12 tests (now `NoCurrentNeed` rejections instead of the configuration error) |
| 4 | Python `==` restored for the twin | self-test exit 1, 2 FAIL | twin with `1`, twin with `1.0` |
| 5 | Python `==` restored for inline classification | self-test exit 1, 2 FAIL | inline with `1`, inline with `1.0` |
| 6 | Predicate allows extra members | self-test exit 1, 2 FAIL | twin with an extra member, inline with an extra member |

The TypeScript recognizers (compiler, S3, identity) all use exact canonical bytes, so an extra-member fault in identity alone is unreachable: such a contract never compiles. Case 157 (§8 fault 4) covers that at the compiler.

### 9.6 Remaining limitations

- `SAME_ENCOUNTER_RULE` and `SAME_EPISODE_RULE` remain mutable exports. No decision path reads them live (§9.1), but a consumer can still change their displayed value and the S3 diagnostic text that quotes `SAME_ENCOUNTER_RULE`. They were left unchanged because freezing them is broader hardening than F1 asks for.
- §8 fault 8c (B5 casting an absent encounter) remains unreachable through public inputs, as the review confirmed. F1 was a separate path to a genuine five-member acceptance, and that path is now closed.
- Hosted PPL CI does not run on feature-branch pushes. The local Node 22 and 24 runs above are the evidence.

### 9.7 Files changed

- `libs/pathway-language/src/s3/types.ts`: freeze the exported rule.
- `libs/pathway-language/src/identity.ts`: private canonical bytes; the exported value is no longer imported.
- `libs/pathway-language/src/__tests__/episode-scope.test.ts`: the `repair F1` block (19 tests).
- `docs/…/conformance/explicit-assertion-v0/validate.py`: `is_episode_only`, the inline rule check and 18 self-tests.
- This report (§9 and the status line); `TRACKER.md` (R8a row, dated entry).
