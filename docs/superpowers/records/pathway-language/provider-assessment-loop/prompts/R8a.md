# R8a — Episode-scoped admissibility: language, S3, identity and Need

Use with [EXECUTE.md](../EXECUTE.md). Requires accepted [R7](../artifacts/R7.md) (re-review accepted at `bfb0a61`). This prompt only restates the scope R7 §7 assigns to R8a, so that an executor can work without the earlier conversation. **R7 is authoritative.** If this prompt and R7 disagree, follow R7 and report the discrepancy.

**Release gate met on 2026-12-14.** [M5b independent acceptance](https://github.com/Prism-Clinical/prism-graphql/blob/06433ff49b657ab27cd07ab0cf12cbb3c0589116/docs/superpowers/records/pathway-language/merge-readiness/reviews/M5b.md) is on the historical branch. The local merge tracker predates closeout.

C3 stays awaiting-human-review and is not a prerequisite.

## 1. Objective and rationale

Under `explicit-assertion-v0`, a record counts only if it comes from the current episode **and** the current encounter. A clinician's documentation from an earlier visit in the same pregnancy is therefore `Inadmissible` (R6 C5b; R7 §1 B1), and every realistic program has to re-ask standing facts at every visit (R6 gap G2).

R8a adds the approved per-question opt-out to the language, S3, contract identity and Need, and nothing else.

**Given:**
- approved D-R7-1..4 (provisional; R7 §3.0);
- the R7 §2 form, §4 amendment text, §5 cases 150–159 and §7 R8a row.

**Produce:**
- `{"anyInEpisode": true}` compiled and digested;
- the S3 encounter rule `NotConsulted`;
- four-member episode-only Need keys;
- Need existence and deferral per D-R7-3(ii);
- the amended contract text;
- fixtures for cases 150–158 plus the derived EA-104 analogue;
- an artifact with the evidence.

Same-encounter behavior is unchanged in every byte.

## 2. Read first

- **Work pack:** [SPEC.md](../SPEC.md), [TRACKER.md](../TRACKER.md), [EXECUTE.md](../EXECUTE.md), [REVIEW.md](../REVIEW.md).
- **R7 and R6:**
  - [R7 artifact](../artifacts/R7.md): all of it, especially §1, §2, §3.0–§3.4, §4, §5 and §7;
  - [R7 review](../reviews/R7.md), including the 2026-12-13 re-review's **nonblocking implementation notes**;
  - [R7/baseline.js](../artifacts/R7/baseline.js) and [R7/repair-checks.js](../artifacts/R7/repair-checks.js);
  - [R6 artifact](../artifacts/R6.md) and [R6/mapping.md](../artifacts/R6/mapping.md) (C5b, L-1).
- **Contracts:**
  - [evidence-query contract](../../evidence-query-to-predicate-contract.md) (EQ): §1.6, §2.1, §2.2, §2.4, §2.5, §2.7, §6.2–§6.3 and the case table (cases 101–107, 104 in particular);
  - [first-program contract](../../first-program-implementation-contract.md) (FP): §2 subset, I3, I7;
  - [Need identity proposal](../../need-identity-proposal.md) (NI): §1, §2.1, §3, O1, O3, §7.4.
- **Conformance:** [explicit-assertion-v0 README](../../conformance/explicit-assertion-v0/README.md), `index.json`, `query/q.demo.json`, `fixtures/EA-104.json`, `validate.py`.
- **Code:** `libs/pathway-language/README.md`, plus the files in §6.

## 3. Accepted decisions (do not reinterpret or extend)

| ID | Approved (R7 §3.0) | Meaning for R8a |
|---|---|---|
| D-R7-1 (c) + 1′ | Explicit authored `admissible.encounter: {"anyInEpisode": true}`, set per EvidenceQuery. Identifiers unchanged: policy `explicit-assertion-v0`, digest scheme `ppl-query-contract-digest/0`, profile `ppl-core-v0` | Exactly two legal encounter forms. All three admissible rules remain mandatory. No implicit default |
| D-R7-2 (b) + 2(b)-i | The episode-only Need key omits `encounter`: `{query, contractDigest, subject, episode}`. Never `null` or a placeholder. 2(b)-i (the record's encounter comes from a trusted request-time origin) is **R8b** | Four-member keys from identity and Need. Same-encounter keys byte-identical |
| D-R7-3 (ii) | Under episode-only, the context encounter is ignored for admissibility **and** for deferral. Only `episode` can be an unresolved binding. A malformed `Known` context encounter is still a configuration error | `unresolvedBindings` lists only consulted bindings |
| D-R7-4 | Admissible cross-encounter disagreement gives `Unresolved(Conflicting)` with both candidates. No recency or last-writer precedence | No new conflict semantics |
| D-R7-5 (a) | Same-context response acceptance (`OriginEncounterChanged`) | **R8b only.** Not implemented here |

All of D-R7-1..4 are **provisional** (owner, 2026-12-11), to be revisited after practical testing. Implement them exactly as approved; do not anticipate a revision.

## 4. Current baseline (recorded 2026-12-14)

- **Base:** `main` at merge commit `bc087c2222a6054f06b8bd0a3c971a6d004c5774` (PR #64), branch `feat/ppl-r8a-episode-scope`.
- **Results on Node 24.24.0:**
  - `npm ci`, typecheck and build pass;
  - **1,795/1,795 tests in 43/43 suites**, and the inventory guard passes;
  - 171 fixtures and 149 contract cases validate, and the self-test passes;
  - canonicalization cross-check passes with its negative control detected;
  - `programs/check.py` (2 programs, 16 examples, 10 corpus files) and `R1/check.js` pass;
  - whitespace is clean and the CI helper tests pass 49/49.
- **Current behavior** (R7 §1, reproducible with `node docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R7/baseline.js`):
  - **B1:** C5b `Inadmissible [OtherEncounter]`;
  - **B2:** an omitted encounter rule is `SOURCE_INVALID`; `{"any": true}` and `null` are `UNSUPPORTED_CONSTRUCT`;
  - **B3:** an unknown context encounter defers the Need with `["encounter"]`;
  - **B4:** keys at N1 and N2 differ only in `encounter`.

Re-establish this baseline on your own base before editing, and record any difference.

## 5. Boundaries

**Permitted** (R7 §7, R8a row):
- the compiler, S3, identity and Need code in §6, and their tests;
- new conformance files: the twin query, fixtures EA-150..158 and the EA-104 analogue, and `index.json` entries;
- **additive** support in `validate.py` and `__tests__/support/fixture-runner.ts`, only if the new fixtures need it (for example a second symbolic digest `d-eo`);
- contract text: EQ §2.2, §2.4, §2.7, §6.2 and the case table; NI §1, §2.1, §3; FP §2 subset and I7. Follow R7 §4 rows 1–6;
- the package README capability matrix, one line;
- `artifacts/R8a.md` and the tracker.

**Excluded** (any of these is a scope defect):
- request-origin capture (`originEncounter`), and any change to the B4 (`assessment.ts`), B5 (`assessment-record.ts`), B6 (`assessment-snapshot.ts`) or B7 (`assessment-reevaluation.ts`) behavior beyond the explicit fail-closed guard in step 7 below. These all belong to R8b;
- provider-response validation changes, including step 12a and `OriginEncounterChanged`;
- `try/try-assess.ts` and runner integration (R8b);
- episode-only companion programs or trials, and R6 re-runs (R9);
- the B2a and B2b contract text rows of R7 §4 (R8b);
- new clinical interpretations or clinical content edits; any corpus, program, example or retained-result change;
- Recommendation functionality unrelated to encounter scope;
- acquisition, obligations (`ResolveConflict` stays as specified, not implemented in I7), conflict-resolution or override policies;
- recency, current-status, clock or validity-window semantics;
- production application integration, and any change to dependencies, workflows or Docker.

## 6. File-level implementation map

Paths are under `libs/pathway-language/src/` unless stated. Line numbers are as of the base.

| File | Today | R8a change |
|---|---|---|
| `compile/compile.ts` (about lines 412–425; `SAME_ENCOUNTER` at line 89) | The encounter rule must canonically equal `eq(c.encounter, ctx.encounter)`, otherwise `UNSUPPORTED_CONSTRUCT` with "this subset supports only eq(c.encounter, ctx.encounter) for the encounter rule"; a missing rule is `SOURCE_INVALID` | Also accept exactly `{"anyInEpisode": true}` for `encounter` only. Diagnostic message per R7 §4 (FP row); code and pointer unchanged. `episode` stays `eq`-only. The compiled contract carries the authored JSON verbatim (line 491 already passes it through), so digests need no projection change |
| `compile/types.ts` | Compiled admissible holds `encounter: JsonValue` | Expose a typed discriminator for S3 if it helps, without changing serialized output |
| `s3/types.ts` | Encounter outcomes: `Matches`, `DoesNotMatch`, `Unresolved` (with findings) and `NotEvaluated` | Add the outcome `NotConsulted`, with no findings and no record or context encounter fields |
| `s3/encounter.ts` (`checkEncounterScope`, `checkContext`) | Reads the record's and the context's encounter | Under episode-only, return `NotConsulted` **without reading** either. The out-of-domain path (`NotEvaluated`) is unchanged. `checkContext` remains the configuration-error check for a malformed `Known` context, in every mode |
| `s3/admissibility.ts` (`combine`, `checkAdmissibility`) | Combines three rule outcomes | `NotConsulted` is neutral: Admissible requires episode and assertionKind to match (EQ §2.7 amendment) |
| `identity.ts` (`needIdentity`, `NeedKey`; lines 42, 56, 140–200) | Key has five members; unknown encounter is pushed into `unresolvedBindings` | For an episode-only contract: omit `encounter`, never push it as unresolved, still validate a malformed `Known` context encounter as a configuration error. The digest projection is unchanged (NI §2.1) |
| `need.ts` | `deferred` from `unresolvedBindings` | No logic change beyond the identity result. Verify cases 151, 153b and 155 |
| `assessment.ts`, `assessment-record.ts`, `assessment-snapshot.ts`, `assessment-reevaluation.ts` | Assume a five-member key (`assessment-record.ts:98` writes `encounter: needKey.encounter`; `assessment-reevaluation.ts:106` compares `needKey.encounter`) | **No feature change.** Step 7: preserve the five-member invariant at each consumer as described in §7 step 7, using an existing error class. Never cast an absent encounter to a string. Never accept, convert or append an episode-only response. If `NeedKey` becomes a union, narrow it at these legacy boundaries (R7 re-review note). R8b replaces the refusals with the real behavior |
| `docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/` (repository root) | `query/q.demo.json` (`d1`); fixtures up to EA-149 | Add `query/q.demo-eo.json`, identical except the encounter rule. Add fixtures EA-150..EA-158 and the EA-104 analogue at the next free number after 158 (cases 159a–c are R7's GERD-pair cases, not EA fixtures; see §8). Map them in `index.json`. **Edit no existing fixture** |
| `__tests__/` | `compile.test.ts`, `s3-encounter.test.ts`, `s3-admissibility.test.ts`, `identity.test.ts`, `query-need.test.ts`, `fixtures.test.ts` | Add focused tests (§8) next to the existing ones |

If the code differs from this map, follow the code and record the difference in the artifact.

## 7. Ordered steps

1. **Claim and baseline.**
   - Claim R8a per EXECUTE.md on the prepared branch `feat/ppl-r8a-episode-scope`. Fetch and verify the latest `main` is an ancestor before claiming. Record the base and handoff head.
   - Reproduce §4, including `R7/baseline.js` (4/4) and `R7/repair-checks.js` (7/7).
   - Record the compiled output of every tracked program, normal and preview, for byte comparison (the R2 practice).
2. **Derive the EA-104 analogue before any code** (R7 §5, "Deliberately not derived here").
   - Input: two payload variants of one revision `s1/r104@1` that differ only in `encounter` (N1 and N0), under `d-eo`, with the context at N1.
   - Work out S1 (variant analysis), S2, S3 (both variants `NotConsulted`, so each possibility is Admissible), and then S4–S7, the Need key and obligations, from EQ §2.1, §2.7, the rule 5 decision table and cases 27, 28 and 104. Write the expected values in the artifact **before** running new code.
   - Note what differs from EA-104 under `d1`: there, the N0 variant is `excluded` and the possible classes are {Supporting, excluded}. Expect the S1 `PayloadConflict` to remain whatever S3 does, but derive this rather than assume it.
   - If the derivation needs a semantic choice the contracts do not settle, stop and record it as **awaiting-decision**. Do not encode a guess.
3. **Write contract-derived expectations for every case in §8** in the artifact, then commit them **before** running any new implementation. They come from R7 §5 and the contracts, never from engine output. Record that commit's SHA.
4. **Contract text.** Apply R7 §4 rows 1–6 (EQ §2.2, §2.4, §2.7, §6.2; NI §1, §2.1, §3; FP subset and diagnostic). Add case rows 150–158 and the analogue to the EQ case table. Leave the B2a, B2b, B6 and B7 rows for R8b.
5. **Fixtures.** Add the twin query and the fixtures with the expected values from steps 2–3. Run `validate.py` and its self-test. Any validator change must be additive, and the self-test must still detect its existing faults.
6. **Implement** compiler, S3, admissibility, identity and Need as in §6.
7. **Fail-closed legacy boundaries.** Prove that episode-only keys cannot produce an acceptance, record, snapshot or transition. R7 §7 reserves loop behavior for R8b. Preserve the existing five-member types and guards wherever sufficient. Only narrow the new union where needed for safety. Test reachable public refusals and document downstream paths excluded by ownership or types. Never bypass ownership or expose a test-only acceptance factory. Same-encounter behavior is unchanged.
8. **Verify** (§9) and run the **fault checks** (§10).
9. **Artifact** `artifacts/R8a.md` (per ARTIFACT-TEMPLATE.md) and tracker update (§12). Commit, push, stop.

## 8. Acceptance cases (expected values come from R7 §5; the `(b)` options apply because D-R7-2(b) and D-R7-3(ii) are approved)

Base: `q.demo` and its twin `q.demo-eo` (symbolic digest `d-eo`). Context P1/E1/N1. Coverage `Complete {s1, s2}` unless stated.

| Case | Input | Expected |
|---|---|---|
| 150 | `s1/r1@1` E1/**N0**, Affirmed, ClinicianDocumented | S3 encounter `NotConsulted`, Admissible. `Known(true, [s1/r1@1])`. No Need |
| 151 | `s1/r1@1` **E2**/N1 | Episode `DoesNotMatch` (`OtherEpisode`), encounter `NotConsulted`. `Unresolved(Inadmissible)`, candidate `s1/r1@1`. Evidence Need key `{q.demo-eo, d-eo, P1, E1}` |
| 152a | E1, encounter field **absent** | No `FieldAbsent:encounter`. `Known(true)`. Contrast under `d1`: `Missing` (EA-010 pattern) |
| 152b | E1, encounter **`7`** | No `FieldMalformed:encounter`. `Known(true)`. Contrast EA-101 (`Invalid`) |
| 153a | E1/N1 record; context encounter `Unknown(Conflicting)` | No `ContextUnknown:encounter`. `Known(true)`. No Need. Contrast EA-102 |
| 153b | No records; context encounter `Unknown(Conflicting)` | `Unresolved(Missing)`. **Evidence Need** `{q.demo-eo, d-eo, P1, E1}`, not deferred (D-R7-3(ii)) |
| 154 | `s1/r1@1` E1/N0 Affirmed; `s2/r2@1` E1/N1 Denied | Both Admissible. `Unresolved(Conflicting)`, candidates `[s1/r1@1, s2/r2@1]`. Evidence Need with cause Conflicting; `ResolveConflict` represented exactly as in EA-007. No recency |
| 155 | 153b's input at context N1, then N2 | **Byte-identical** key `{query, d-eo, P1, E1}` both times |
| 156 | Projection of `d1` versus `d-eo` | The projections differ only in the encounter member; `d1 ≠ d-eo`. Episode-only projection as R7 §5 case 156 |
| 157 | `admissible.encounter` set to each of: `{"anyInEpisodes": true}`, `{"anyInEpisode": false}`, `{"anyInEpisode": true, "x": 1}`, `"anyInEpisode"`, `{"any": true}`, `null`; and separately `admissible.episode: {"anyInEpisode": true}` | `UNSUPPORTED_CONSTRUCT` at the rule pointer, in **normal and preview** compilation. An omitted encounter rule stays `SOURCE_INVALID` |
| 158 | All 149 existing cases and 171 fixtures, unchanged | Identical outcomes, traces, digests (`d1`, `d-ak1`) and keys, including EA-009/010/101–107/119–128 and case 149 (`deferred {bindings: [episode, encounter]}`). **No fixture edited** |
| EA-104 analogue | Step 2 | As derived and committed in step 3 |
| 159 (R8a part only) | R6 GERD companion twin `gerd-eo` (in memory or as a test input; no program file is added) | Compiles; contract digest **`8a9b5a124b86c21f78fa6ef49227b9803825ec278df65f04922a388ba7310817`**. The companion's own digest stays `b42fb95e42eae70794cc5a0550d0b899a3c9f4aa49c06996b860f4c512869fd0`. 159a stays as executed in R7. **159b as an ordinary evaluation** of the R7 snap-2 content at P1/E1/N2 under `gerd-eo`: S3 `NotConsulted`, `Known(true, [s-assess/ANSWER@1])`, no Need. 159c unchanged. The provider loop around 159 is R8b |

Fixture IDs: use EA-150..EA-158 for cases 150–158, with a/b sub-cases as the existing a/b convention, and the next free ID for the analogue. Do not renumber anything. Map each case to its executable evidence. For 155–158 include the paired comparisons, compiler rejection tests and complete regression run as appropriate. A single evaluation file cannot demonstrate these properties. Preserve case 159 for the GERD pair and use EA-160 for the analogue.

## 9. Required compatibility checks

- **Package:** full suite, typecheck and build. Expected: 1,795 plus the new tests; every existing test passes **unmodified**.
- **Conformance:** `validate.py` and `--self-test`. The 171 existing fixtures are byte-identical (`git diff --stat` on `fixtures/` shows additions only).
- **Programs:** `programs/check.py` and `R1/check.js` pass. Every tracked program compiles **byte-identically** (normal and preview) to the step 1 record.
- **Digests and keys:** `d1`, `d-ak1`, the R6 companion digest `b42fb95e…`, and every existing Need key are unchanged.
- **R7 scripts:** `R7/baseline.js` and `R7/repair-checks.js` still pass. Their same-encounter facts are unchanged.
- **Hygiene:** canonicalization cross-check; whitespace; `git diff --check`.
- **Hosted:** PPL CI green on the pushed commit.

## 10. Deliberate fault checks

Each fault is applied temporarily to a copy or a scratch edit, run, and then reverted. Record which test failed for each:

1. **The not-consulted rule reads the record encounter:** 152a/152b now produce `FieldAbsent` or `FieldMalformed`.
2. **The not-consulted rule reads the context encounter:** 153a/153b produce `ContextUnknown:encounter` or defer.
3. **An omitted encounter rule is accepted:** the existing B2 behavior and 157 catch it.
4. **`{"anyInEpisode": false}` or extra members are accepted:** 157 catches it.
5. **Encounter leaks into an episode-only key** (present, or `null`): 151, 153b and 155 catch it.
6. **An unknown encounter still defers under episode-only:** 153b catches it.
7. **Same-encounter accidentally treated as episode-only:** 158 and EA-101–104 catch it.
8. **The B5 boundary casts an absent encounter to a string** (or B4 accepts a four-member key): the step 7 fail-closed tests catch it.
9. **Projection drops the encounter member:** 156 and the `8a9b…` digest check catch it.

A fault that no test detects is a gap: add a test, or report it.

## 11. Independent review requirements

The reviewer follows [REVIEW.md](../REVIEW.md). Specifically:
- recompute `d-eo` and `8a9b…` independently;
- confirm the step 3 expectations commit precedes the implementation commit;
- rerun at least faults 1, 5 and 8;
- confirm no excluded file changed (§5);
- confirm the legacy boundaries refuse episode-only keys rather than accepting them;
- confirm no existing fixture, program or retained result changed.

## 12. Completion report and tracker transitions

- **Tracker transitions:** R8a `ready → in-progress` (claim, base SHA), then `→ in-review` with the artifact. R8b and R9 stay `queued`. C3 stays `awaiting-human-review`.
- **Report:**
  - commits (the expectations commit, then implementation);
  - files changed;
  - the EA-104 analogue derivation and its outcome;
  - per-case expected versus observed;
  - compatibility results with counts;
  - fault-check table;
  - hosted CI run;
  - open decisions;
  - the exact next handoff (independent review of R8a).
- **PR:** one PR for R8a, from `feat/ppl-r8a-episode-scope` to `main`, containing only R8a. Opening or merging it needs the owner's instruction. Do not start R8b.

## 13. Known open points (questions, not decisions)

Each is to be handled inside the accepted contracts, or escalated:
- **Q1. EA-104 analogue outcome** (step 2). If S1 variant analysis plus `NotConsulted` leaves anything unspecified, escalate as awaiting-decision.
- **Q2. Trace representation of `NotConsulted`** in fixture `traceAssertions` and in `admissibilityEvidence`. This is a routine representation choice within EQ §2.7 output contract. Keep same-encounter traces byte-identical.
- **Q3. Exact error class of the step 7 fail-closed refusals.** Use an existing class (configuration error or an existing rejection reason). A new public reason code would be new semantics; avoid it.
- **Q4. B7 with an unknown context and an episode-only response** (R7 §3.6: `undefined === undefined` wrongly passes). It is unreachable while B4 refuses episode-only keys. Show where the five-member invariant is enforced before comparison. Keep the real episode-only transition rule in R8b.
