# B2b — Independent review

**Target commit:** `5563564` (`docs: record owner approval of B2b evidence and snapshot decisions`). It sits on the proposal `9b24ac0` and its revisions `bb66ab0` and `72f4013`; the executor's base was `39da4b2`. Nothing newer is reviewed.
**Date:** 2026-12-06. **Verdict:** `changes-requested`.

**Independence:** this reviewer did not write B2b and was not given the author's conclusions beyond the artifact itself. Every expected value below was derived from the accepted contracts (B1, B2a, evidence-query §1.5, need-identity §2.4) before being compared with the engine, and every engine claim was re-run. Nothing was fixed in this pass.

## Owner decisions

B2b-P1 to P7 as revised in `72f4013`, including both amendments (P3 one-code / `ClinicianDocumented` authoring constraint; P7 every request `originSnapshot` registered), are owner-approved. This is recorded in §13 by commit `5563564`. This review neither grants nor extends those decisions, and does not re-open them. The blocking finding below is a consequence-accounting gap inside approved P1/P4; its recommended repair needs no new decision.

## Inspected

- `artifacts/B2b.md` at `9b24ac0`, `bb66ab0`, `72f4013` and `5563564`, and the `TRACKER.md` edits. `git diff --stat 39da4b2 5563564` touches only these two files.
- `SPEC.md` (§§3–8), `REVIEW.md`, `prompts/B2b.md`, `prompts/B3a.md`, `prompts/B3b.md`, `artifacts/B1.md`, `artifacts/B2a.md`, `reviews/B1.md`, `reviews/B2a.md`.
- `evidence-query-to-predicate-contract.md` §1.5 (lines 284–296) and the statement-format rule at line 948; `need-identity-proposal.md`; Stage A §7/§9.1 and Level 3 F05.1.a (anchor `f05-1-a`, line 555).
- Engine: `src/need.ts`, `src/identity.ts`, `src/handoff.ts`, `src/s1/payload.ts` (`canonicalJson`, `jsonValueProblem`, `MAX_JSON_DEPTH = 32`), `src/s6/gaps.ts`, `src/try/try-ppl.ts`, `src/__tests__/gerd-trial.test.ts`, `try/gerd/README.md` and its nine scenarios.
- Programs: G = `libs/pathway-language/try/gerd/synthetic.ppl.json`; H = `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json`.

## Checks run

**Executed** (Node v20.20.0, built `dist/`, which is newer than every file in `src/`; engine unchanged since `6950cfa`). All probes ran on scratch copies outside the repository, with only `q.demo.contract.retrieve.sources` extended to `["s1","s2","s-assess"]` unless stated. Snapshots were built by hand from B2b §3 (record mapping) and §4 (statement texts). Entry points: `experimentalCompile`, `experimentalExecuteFromRawRecords` (Finding) and `experimentalQueryNeed` (query evidence, Need key, provenance).

1. **Quoted digests reproduce exactly** (`canonicalJson` from `dist/s1/payload.js` + SHA-256):
   - contract digests (inside the Need key): G `5177d1e2e0d6e7802651ac29d7fb313e60732a497d9dac034d7ed4581e363929`, H `0168a0b2e038e460becfe1ad0ee81e74a94b7ee6ecbb08b66457750cbb9c639e`; the unextended programs still give `c1c3715f…` / `194fdf84…` (B2a's values);
   - record `localId`s: G (`req-g-1`/`resp-g-1`) `983e0a0d…951066328`, H (`req-h-1`/`resp-h-1`) `253d4ccd…a5242d3ba7`;
   - content digests: N `5e4913a5…c06c5e7d`; G snap-2 with the W1 Affirmed record `918849ab…474e8089`; H snap-2 with the Denied record `414424b8…6115b9c4`. (H snap-2 with an Affirmed record, not quoted by B2b: `3f3d6ee5a3c1c5f15138fec62cf616146b340c9765ec813bbbe3050c1230bad8`; see O1.)
2. **Walkthrough outcomes** for W0–W5, both programs: table below. Every executed outcome equals the independently derived expectation and the artifact's §8/§Verification claim.
3. **Controls:**
   - N without the harness `s-assess` statement → `Unresolved(Missing, InsufficientEvidence)` for G and H (B2b §4 claim).
   - snap-2 with the chart statement but no harness statement → `Unresolved(InsufficientEvidence)` (the answer channel is a coverage requirement in its own right).
   - The **unextended** programs with the same snap-2 → `Unresolved(Missing)`: the `s-assess` record is ignored (PA-007 control).
4. **Revision probes reproduce:** `canonicalJson` writes `"a\ud800"` unchanged, `-0` as `0`, `{a: undefined}` as `{}`, and throws on `NaN`; `jsonValueProblem` rejects the lone surrogate but accepts `-0` (so the §7 `-0` rule is correctly stated as an *additional* harness check). On the `established` scenario, assertion `"Maybe"` → `Unknown(Invalid)`, lone-surrogate code → `Unknown(Missing, Invalid)`, exit 0.
5. **Compiler probe (B3a trigger):** adding B1's `assessment` fragment to `q.demo` gives `CompileFailure` `UNKNOWN_EXECUTABLE_PROPERTY` at `/nodes/0/assessment`, in both `experimentalCompile` and `experimentalCompilePreview`, for G and H.
6. **Consumer probe (F1):** the nine `try/gerd/scenarios` against the original G and against G with `s-assess` added; then again with one harness `s-assess` Complete statement added to each scenario's coverage.
7. **Mechanics:** all 3 JSON blocks in `artifacts/B2b.md` parse; no broken local link in the artifact or tracker; the §7 / §9.1 / `f05-1-a` anchors exist; `python3 docs/superpowers/records/pathway-language/programs/check.py` → `OK: 2 programs, 16 examples, 10 corpus files unchanged`; `git diff --check 39da4b2 5563564` and `git diff --check` clean.

**Paper only** (no validator, converter, next-input operation or registry code exists): the B2a validation outcome for each answer (accepted / rejected / duplicate), B6 snapshot construction, registry consistency, the answer-channel check, W6–W8 and R1–R25. They were walked against B2a §3's 15 steps and B2b §§5–7 by hand.

## SPEC §4 walkthrough

Common setup (B2b §8): subject P1, episode E1, encounter N1; actor `synthetic-provider-1` with a P1 grant; snap-1 = N (no records, adapter chart statement Complete over `s1`,`s2`, harness statement Complete over `s-assess`); "full coverage at snap-2" = both statements re-issued for snap-2. Expected values were derived from the query contracts (G: `establishes` = Affirmed, `refutes` = Denied; H reversed), the coverage cells (evidence-query §1.5 / `gaps.ts`) and B2b P3/P4, then checked by execution where marked **E**; **P** = paper.

### G — `trial.gerd.synthetic-assessment`

| # | Authored request | Validated answer (B2a) | Evidence record / source | New-snapshot coverage | Expected result | Basis |
|---|---|---|---|---|---|---|
| W0 | `q.demo` selected at N; Need key `{query:{trial.gerd.synthetic-assessment, q.demo}, contractDigest 5177d1e2…, P1, E1, N1}`; request `req-g-1`, origin snap-1 | — | none | snap-1: chart + harness Complete | `Unresolved(Missing)`; Finding `Unknown(Missing)`; evidence Need | **E** |
| W1 | `req-g-1` | `resp-g-1` `affirmed` → `accepted` | `s-assess`/`983e0a0d…`, rev 1, Affirmed, `ClinicianDocumented`, provenance `req-g-1`/`resp-g-1` | snap-2: chart + harness Complete; content `918849ab…` | `Known(true)`, supporting ID the `s-assess` record, provenance `{acquisition: req-g-1, sourceRecordRef: resp-g-1}`; Finding **True**; Need `none` | **E** (validation **P**) |
| W2 | `req-g-1` | `denied` → `accepted` | as W1, Denied | as W1 | `Known(false)`; Finding **False** | **E** (validation **P**) |
| W3 — **unresolved** | `req-g-1` | `affirmed` → `accepted` | as W1 | snap-2: harness statement only, no chart attestation | `Unresolved(InsufficientEvidence)`, 1 candidate (the answer); Finding `Unknown(InsufficientEvidence)`; Need key unchanged (`5177d1e2…`) | **E** |
| W4 | as W3 | as W3 | as W3 | snap-2 carries the old snap-1 chart statement + harness snap-2 | `Unresolved(InsufficientEvidence)`; the old statement does not count | **E** (see O5) |
| W5 — conflict | snap-1: `s1` Affirmed, chart Incomplete → `Unresolved(InsufficientEvidence)`, request issued | `denied` → `accepted` | `s1` record kept + `s-assess` Denied | snap-2 full | `Unresolved(Conflicting)`; Finding `Unknown(Conflicting)`; nothing overridden | **E** |
| W6 — **rejection** | `req-h-1` record exists; G harness at snap-1 | H envelope bound to G → `rejected{BindingMismatch,[query,contractDigest,descriptorDigest]}` | none | no snap-2; N unchanged | Finding still `Unknown(Missing)` | **P** (B2a ex. 4) |
| W7 | after W1 | exact resubmission → `duplicate` | none added | no snap-3; harness reports snap-2 + `983e0a0d…` | unchanged W1 result | **P** |
| W8 | after W1 | any | — | snap-2 re-presented with an extra record | configuration error at step 1 (digest ≠ `918849ab…`) | **P** (digest **E**) |

### H — `trial.uti.synthetic-symptom-absence`

| # | Authored request | Validated answer | Evidence record / source | New-snapshot coverage | Expected result | Basis |
|---|---|---|---|---|---|---|
| W0 | Need key with `contractDigest 0168a0b2…`; request `req-h-1`, origin snap-1 | — | none | snap-1 chart + harness | `Unresolved(Missing)`; Finding `Unknown(Missing)` | **E** |
| W1 | `req-h-1` | `affirmed` → `accepted` | `s-assess`/`253d4ccd…`, Affirmed, provenance `req-h-1`/`resp-h-1` | snap-2 full (content `3f3d6ee5…`) | `Known(false)`; Finding **False** (Affirmed refutes H) | **E** |
| W2 | `req-h-1` | `denied` → `accepted` | as W1, Denied | snap-2 full (content `414424b8…`) | `Known(true)`; Finding **True** — synthetic absence only, by explicit denial, never by empty chart | **E** |
| W3 — **unresolved** | `req-h-1` | either → `accepted` | as W1/W2 | harness statement only | `Unresolved(InsufficientEvidence)`, 1 candidate; Need key unchanged (`0168a0b2…`) | **E** |
| W4 | as W3 | | | old snap-1 chart statement present | `Unresolved(InsufficientEvidence)` | **E** |
| W5 — conflict | `s1` Affirmed (a refuting candidate for H), chart Incomplete | `denied` → `accepted` | both kept | snap-2 full | `Unresolved(Conflicting)` | **E** |
| W6 — **rejection** | G envelope against H's `req-h-1` | `rejected{BindingMismatch,…}` | none | none | unchanged | **P** |
| W7/W8 | as G | | | | as G; digest depends on which H history (O1) | **P** |

The answer reaches the Finding only through record → admissibility → query → applicability in every row; no row lets a response set a Finding. Neither table is clinical validation: Affirmed/Denied are fictional, and the synthetic sources stay labelled.

## Against the B2b prompt

1. **§9.1 / F05.1.a classification:** Attestation whose only evidence effect is one Observation; not a Correction, exception or Choice (§2). Met. A3's source and coverage decisions are named (P1, P4), not provisional.
2. **Mapping to existing typed evidence:** every field has a source (§3 table); the record is an ordinary DemoAssessment record and the engine accepts it unchanged (check 2). No clinical data disguised as demo facts. Met.
3. **Append and outcome effects:** duplicate / rejected / malformed / configuration error add nothing (§5); append-once keys; retractions preserved; corrections out of scope. Met.
4. **New snapshot identity and coverage:** harness-assigned IDs, parent link, content fingerprint, registry; old statements never re-targeted; answers never add coverage. Met.
5. **What stays unknown:** §8 list. Met.

**Acceptance bullets:**

- Hand-constructible evidence and next inputs for G and H: met (check 1 reproduced every quoted value from hand-built documents).
- No silent deletion; no manufactured coverage: met for the new loop. **Not met for existing consumers of G** — the approved P1 edit silently changes nine existing GERD regression outcomes, which B2b's consequence list does not record (F1).
- SPEC §4 walkthrough by the reviewer: recorded above, with one rejection (W6) and unresolved outcomes (W3, W5).
- PA mapping, decisions used and checks not run: recorded (Acceptance accounting, Verification).

## Against REVIEW.md

1. **Scope:** contract only; no adapter, persistence or acquisition. Met.
2. **Grounding:** expectations derive from the query contracts and coverage rules; engine use is labelled parity. Clinical status unchanged. Met.
3. **Binding:** subject/episode/encounter come from the request's Need key, actor from trusted context, concept/type only from the bound query (P3 ownership). Provenance carries `requestId`/`responseId` (check 2). Met.
4. **Replay, conflict, unknown bindings, coverage:** as agreed (W5, W7, §8, P4). Met.
5. **Patient truth:** malformed input never becomes a record; no response sets a Finding. Met.
6. No code; paper parts are labelled paper.
7. **Decisions:** owner-approved in `5563564`; none self-approved.
8. **Consumer compatibility:** **gap** (F1). Error behaviour and negative cases (R1–R25) are otherwise thorough.
9. **Honesty:** no clinical or milestone claim; I7/F04/F05 not closed.

## Findings

### Blocking

- **F1. The approved `s-assess` edit to G changes every existing GERD synthetic regression outcome, and B2b does not account for it.**
  - **Location:** `artifacts/B2b.md:39-43` (§1 *Consequence*: lists only the contract-digest and Need-key change) and `:152` (§4: draws the consequence for N only). Consumers: `libs/pathway-language/src/__tests__/gerd-trial.test.ts:11,46` (`expected` matrix), `libs/pathway-language/try/gerd/README.md:41-48` (expected-outcome table) and the nine files in `try/gerd/scenarios/`, whose coverage statements cover only `["s1","s2"]`.
  - **Input:** G with `q.demo.retrieve.sources = ["s1","s2","s-assess"]` (exactly P1), each existing GERD scenario unchanged (check 6).
  - **Actual:** `affirmed`, `corrected`, `patient-report` True → `Unknown(InsufficientEvidence)`; `denied` False → `Unknown(InsufficientEvidence)`; `missing`/`retracted` → `Unknown(Missing, InsufficientEvidence)`; `conflicting` → `Unknown(Conflicting, InsufficientEvidence)`; both `other-*` → `Unknown(Inadmissible, InsufficientEvidence)`. 9/9 change.
  - **Expected:** a contract that states the consequences of an approved program edit must name every affected existing consumer, as REVIEW.md item 8 and the prompt's "no history … silently deleted" require; and it must not hand B3a an edit that contradicts B3a's own acceptance ("existing examples remain unchanged", `prompts/B3a.md`).
  - **Repair (within approved P1/P4, no new decision):** add the consequence to §1/§4 and name B3a's handling. Recommended: each existing G scenario gains the harness `s-assess` Complete statement for its own snapshot — the statement P4 already says the harness issues for every snapshot, true here because those snapshots contain no `s-assess` records. Check 6 shows this restores all nine outcomes exactly (9/9 identical `f.demo` outputs). If the executor prefers instead to change the regression expectations, or to keep an unextended copy of G, that is a different choice and should go back to the owner.

### Optional

- **O1. W7/W8 for H are ambiguous.** `:305-306` define W7 as a resubmission "of W1" and W8 as snap-2 re-presented, with H "Same with `414424b8…`". `414424b8…` is H's snap-2 with the **Denied** record (W2, `:216`); H's W1 (Affirmed) snap-2 is `3f3d6ee5…` (check 1). Say which H history W7/W8 use, or quote both digests.
- **O2. "key digest" wording.** `:298` W0 says "key digest `5177d1e2…`"; that is the contract digest inside the Need key (`:41` correctly says contract digest). The Need key is a structured value, not a digest.
- **O3. Citation.** `:25` cites evidence-query §1.5 "line 292" for "`attestedBy` is non-semantic metadata". Line 292 only lists the field; the non-semantic rule is at line 948 (statement-format rule 5) and in `src/s6/gaps.ts:208`.
- **O4. Registry `payloadDigest` placeholder.** `:225` uses `"<B2a-P5 digest>"`, so the registry example is not fully hand-constructible. B4 should fix the form together with B2a's open O2 (structured `{scheme, sha256}`).
- **O5. W4 is an evaluator control, not a B6 output.** §6 (`:191`) says B6 writes only the new snapshot's statements, so a B6-built snap-2 can never carry the snap-1 statement. W4 is still the right PA-006 control, but B4/C1 fixtures should label it as a directly supplied evaluator input, not a registered snapshot.

## B3a / B3b trigger assessment

- **B3a is required.** Evidence: check 5 — the B1 `assessment` member is rejected by both compilers with `UNKNOWN_EXECUTABLE_PROPERTY` for G and H. P3's two authoring checks (exactly one value-set code; admissibility admits `ClinicianDocumented`) are compile-time diagnostics that do not exist today. Adding `s-assess` itself needs no compiler change (checks 1–2 compile the extended programs). B3a also owns the program edits, and therefore F1's fixture handling.
- **B3b — engineering evidence only, no skip.** Every W0–W5 expectation for both programs is produced by the existing evaluator from ordinary DemoAssessment records in a declared source (check 2), and the provenance already carries the fulfillment link. No new operator, cause or evaluation path appeared necessary. However, this evidence was gathered on programs **without** the compiled `assessment` member, because it does not compile yet. Whether B3b can be skipped must be decided by B3b's own review after B3a is accepted, by re-running W0–W5 against the B3a-compiled programs and confirming the descriptor does not change evaluation or the contract digest. This review does not mark B3b skipped.

## Decisions carried forward

- **Approved:** D-A1-1; B1-P1/P2/P3; B2a-P1 to P6 as revised; B2b-P1 to P7 as revised in `72f4013`, with both amendments (recorded `5563564`).
- **Open:** none required by this slice. F1's recommended repair needs none; the alternatives named in F1 would.
- Optional notes still open: B2a O2, O4, O6; B2b O1–O5.

## Tracker

- B2b is `changes-requested`. Repair F1 under EXECUTE.md repair mode and return the slice to `in-review`; the optional findings may be folded in.
- B3a stays `queued` until B2b is accepted. B3b stays `queued`; no skip is approved.

Next handoff: repair B2b (F1). I did not repair it and did not execute B3a.

## Re-review — 2026-12-06

**Target commit:** `3c5cccd` (`docs: account for GERD coverage compatibility in B2b`), repair base `56aa8fe`. Nothing newer is reviewed. **Verdict:** `accepted`.

The original review above is preserved unchanged. `git diff --stat 56aa8fe 3c5cccd` touches only `artifacts/B2b.md` and `TRACKER.md`. No program, scenario, test, README or engine file changed. B2b-P1 to P7 and both amendments remain approved as recorded in `5563564`.

### Findings verified

- **F1, resolved.**
  - §1 now names every affected consumer: the nine `try/gerd/scenarios/*.json` files, the matrix in `gerd-trial.test.ts` and the README outcome table. The before/after effect it states matches check 6 of the original review.
  - It requires B3a to add a **separate** harness `s-assess` Complete statement to each of the nine files: bound to that file's own snapshot ID, subject and DemoAssessment record type, with `attestedBy: "assessment-harness@1"` and a non-colliding ID, and with chart statements and records unchanged.
  - The nine scenarios all use snapshot `snap-1`, subject `P1`, record type `demo-model/DemoAssessment@0.1`, one chart statement `cov-all` over `["s1","s2"]`, and no `s-assess` record. The required statement is therefore fully determined, and P4's empty-channel assertion is true for each.
  - The test matrix and README outcome table must stay unchanged. Changing expectations, or keeping an unextended G, is explicitly sent back to the owner. §4 and §9 point to the requirement.
  - This is a data consequence of approved P1/P4, not a new semantic.
- **O1, resolved.** W7/W8 now say G uses the W1 (Affirmed) history and H the W2 (Denied) history. The quoted digests match (independently recomputed in the original review): G `918849ab…474e8089`, H `414424b8…6115b9c4`.
- **O2, resolved.** W0 now names the value "contract digest inside the Need key".
- **O3, resolved, with a residual nit.** The fragile line-number citation is gone. The rule now cited as "the statement-format rules" is at evidence-query line 948, in §4.1 *Gaps and relevance*, rule 5 ("Unrecognized members are rejected"). Naming §4.1 rule 5 would make it locatable. This is optional wording only.
- **O4, open and reported honestly.** The `payloadDigest` placeholder is kept and explicitly tied to B2a's open O2. It is not blocking: B4 fixes the representation.
- **O5, resolved.** W4 is labelled a direct evaluator control, not a B6-produced or registered snapshot.

### Checks run

**Executed** on Node v20.20.0 against the built `dist/` (no `src/` file is newer), on scratch copies outside the repository (script `review-b2b/rereview.js`). For each of the nine GERD scenarios:

1. **Inputs compared:** each scenario ran three ways:
   - the original G with the scenario as-is;
   - G with `s-assess` added and one separate statement `{id: "cov-assess-harness", appliesTo: {snapshot}, recordType, subject, sources: ["s-assess"], status: "Complete", attestedBy: "assessment-harness@1"}` added to the scenario;
   - G with `s-assess` added and the scenario unchanged.
2. **Compared on the whole result:** the entire `experimentalExecuteFromRawRecords` result (all outputs, Finding statuses, supporting/candidate IDs and attributes, not just `f.demo` status), the full `experimentalQueryNeed` `queryEvidence` (evidence and S6 trace), and the Need kind and causes. The Need key's contract digest changes by design (`5177d1e2…`), so it was not compared.
3. **Results:**

   | Case | With the required statement | Without it |
   |---|---|---|
   | baseline G | 9/9 full execution identical; 9/9 `queryEvidence` identical; 9/9 Need kind/causes identical | 9/9 differ |
   | swap-criteria edit (test line 55–57) | the same 9/9/9 identical | 9/9 differ |
   | restrict-`assertionKind` edit (test line 58–61) | the same 9/9/9 identical | 9/9 differ |
   | clinical preview (`source-preview.ppl.json`) | 9/9 full output identical with the added statement | — |

   So the required companion edit preserves the GERD regression matrix, the two authored-edit controls and the clinical-preview control.
4. **Mechanics:** all 3 JSON blocks in the artifact parse; no broken local link in the artifact or tracker; `programs/check.py` → `OK: 2 programs, 16 examples, 10 corpus files unchanged`; `git diff --check 56aa8fe 3c5cccd` and `git diff --check` clean.

**Not run:** `gerd-trial.test.ts` itself, because the repository files are unchanged and it would only re-test the current programs. B3a must run it after making the edits. No validator, converter, B6 or registry exists, so W6–W8 and R1–R25 remain paper, as before.

### Observations (optional, non-blocking)

- §1 reads B3a's acceptance "existing examples remain unchanged" as "preserve their expected behaviour", with the coverage-input edit as a required companion. That is consistent with approved P1/P4, and the check above shows behaviour is preserved. B3a's reviewer should confirm the edits are limited to the one added statement per scenario plus the README setup sentence.
- The O3 nit above.

### Findings

No blocking findings. Still open, all optional: O4 (with B2a O2); B2a O4 and O6; the O3 citation nit.

### Decisions carried forward

- **Approved:** D-A1-1; B1-P1/P2/P3; B2a-P1 to P6 as revised; B2b-P1 to P7 as revised in `72f4013`, with both amendments (recorded `5563564`).
- **Open (owner):** none required. Changing GERD expectations or keeping an unextended G would need one.

### B3a / B3b

- The original assessment stands. B3a is required: the `assessment` member is rejected with `UNKNOWN_EXECUTABLE_PROPERTY`, P3 needs two compile checks, and B3a also owns the program edits and the nine companion scenario edits.
- B3b is not skipped. Its own review decides, after B3a is accepted, by re-running W0–W5 and the GERD matrix against the B3a-compiled programs.

### Tracker

- B2b is `accepted`.
- B3a is promoted to `ready`. Its prerequisite B2b is accepted, and the semantic decisions it depends on are owner-recorded (B1-P1..P3; B2b-P1..P7 with both amendments).
- B3b stays `queued`, and no skip is approved.

Next handoff: execute B3a under `EXECUTE.md`. I did not execute it.
