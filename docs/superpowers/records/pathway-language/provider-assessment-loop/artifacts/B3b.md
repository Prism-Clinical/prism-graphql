# B3b — Evaluator support: conditional assessment

Status: ready for review. **Recommendation: skip (no evaluator change needed).** Not self-accepted, and not marked skipped: only the independent reviewer can move B3b to `skipped`.
Base commit: `8cdf2e7` (B3a accepted at `84768e4`). **Date:** 2026-12-07.

## Given → produced

**Given:** the accepted B3a-compiled programs G (`libs/pathway-language/try/gerd/synthetic.ppl.json`) and H (`artifacts/A1/uti-synthetic.ppl.json`), with their descriptors. Also the hand-derived B2b §8 walkthrough and the B2b §3/§4 record and coverage shapes.

**Produced:** evidence that the existing evaluator already gives the contracted results for an answer represented as an ordinary `s-assess` DemoAssessment record. The evaluator never reads the descriptor, so B3b needs no code. No source, test, program or scenario file changed in this slice.

**Not in scope, and not done:** response validation, conversion, the registry, next-snapshot production, B4. W6–W8 (rejection, duplicate, stale snapshot content) belong to B4–B6 and were not run.

## Authority and decisions

- **Contracts:**
  - B2b-P1: the `s-assess` source;
  - B2b-P3: the record mapping and provenance;
  - B2b-P4: coverage, from the chart adapter and the harness;
  - B2b §8 W0–W5: the expected outcomes;
  - B2b §9: "B3b looks skippable … the reviewer decides";
  - B1-P1/P2: the descriptor is authoring data and carries no evaluation meaning.
- **Reviews used:** B2b (walkthrough recorded, no B3b skip decided) and B3a (accepted at `84768e4`, "B3b … is not skipped").
- **No new semantics proposed.** The only proposal is the skip itself, which needs the reviewer's decision under the tracker's "conditional B3a/B3b → skipped" transition.

## Result

**Why no evaluator work is needed:**

1. **The answer is ordinary evidence.** An accepted answer becomes a DemoAssessment revision with source `s-assess` (B2b-P3). The query admits it through the source list that B3a added. S1–S7 then handle it exactly like a chart record: selection, admissibility, criteria, coverage, conflict and provenance. No new operator, value or result kind exists.
2. **The evaluator does not read the descriptor.** Only `src/compile/compile.ts` and `src/compile/types.ts` mention `assessment`. Adding or removing the descriptor gives byte-identical execution results and Needs, including the contract digest inside the Need key (Verification §2).
3. **There is one path with no diagnosis-specific branch.** G and H run through the same `experimentalExecuteFromRawRecords` and `experimentalQueryNeed` calls. A word-boundary search of `src/` outside the tests and runner finds no `gerd`, `uti`, `dysphagia`, `urinary`, `s-assess` or `item-x`. The only match is the compiler's pre-existing pin to the `DemoAssessment` record type.
4. **The source declaration is what admits the answer, not the descriptor.** In a control without `s-assess` in the sources, the same answer record is ignored: `Unresolved{Missing}`.

**What a later slice would need instead:** nothing in the evaluator. B4–B7 own validation, the record converter, the next input and reevaluation. Those slices call the existing evaluator.

## Acceptance accounting

Evidence comes from scratch script runs against the built `dist/`. The expectations were transcribed from B2b §8 before running, and the script asserts them. H is G with the Affirmed/Denied roles reversed: its Finding is the synthetic absence finding.

| Row / PA | Input (snap, records, coverage) | Expected (B2b §8) | G actual | H actual | Status |
|---|---|---|---|---|---|
| W0 / PA-001 | snap-1; none; chart + harness | `Unresolved{Missing}`, Finding Unknown(Missing), evidence Need with contract digest `5177d1e2…` / `0168a0b2…` | as expected | as expected | Exact |
| N without harness statement (B2b §4 consequence) | snap-1; none; chart only | Unknown(InsufficientEvidence, Missing) | as expected | as expected | Exact |
| W1 / PA-002 | snap-2; answer Affirmed; full coverage | G Known(true)/True; H Known(false)/False; no Need | as expected | as expected | Exact |
| W2 / PA-003 | snap-2; answer Denied; full coverage | G Known(false)/False; H Known(true)/True; no Need | as expected | as expected | Exact |
| W3 / PA-005 (incomplete coverage) | snap-2; answer; harness only | `Unresolved{InsufficientEvidence}`, 1 candidate, Need key identical to W0's | as expected | as expected | Exact |
| W4 / PA-006 (stale coverage) | snap-2; answer; snap-1 chart statement + snap-2 harness | Same as W3; the old statement does not apply | as expected | as expected | Exact |
| W5 base | snap-1; chart record Affirmed; chart Incomplete + harness | `Unresolved{InsufficientEvidence}`, 1 candidate | as expected | as expected | Exact |
| W5 / PA-008 (conflict) | snap-2; chart Affirmed + answer Denied; full coverage | `Unresolved{Conflicting}`, 2 candidates, Finding Unknown(Conflicting); the answer overrides nothing | as expected | as expected | Exact |
| Extra: missing harness statement at snap-2 | snap-2; answer; chart only | Answer channel uncovered → `Unresolved{InsufficientEvidence}` | as expected | as expected | Exact |
| Provenance (B2b-P3) | W1/W2 | Support is exactly the `s-assess` record (`localId` `983e0a0d…` / `253d4ccd…`, revision 1); provenance occurrence `{acquisition: req-*-1, sourceRecordRef: resp-*-1}` | as expected | as expected | Exact, deep equality |
| Finding behavior | All rows | The Finding follows record → query → predicate → `all(applicability, …)` in both programs, with Kleene propagation of causes | Shown above | Shown above | Exact on status; trace inspected for W0 |
| Descriptor-only invariance (B1-P2) | Every row above, with and without the descriptor | Identical execution and QueryNeed, including the contract digest | 18/18 + 18/18 | (included) | Exact, canonical JSON |
| Existing conformance | Full suite and GERD trial | Unchanged | 1223/1223 | — | Exact |

**Not exercised:** W6–W8 and R1–R25, because no validator, converter or registry exists. PA-013 shared-snapshot reading was also not run.

## Verification

Run on Node v20.20.0 and npm 10.8.2, in `libs/pathway-language` at `8cdf2e7`, after `npm run build`.

1. **Walkthrough:** the scratch `walk.js` builds the B2b §3 records and §4 coverage statements by hand and runs the real `experimentalExecuteFromRawRecords` and `experimentalQueryNeed` on the repository G and H. Result: **86 expectation assertions pass**, covering the table above. The record `localId` values were recomputed by the B2b-P3 rule and match B2b §3.
2. **Descriptor invariance:** each program compiles with its descriptor and again with only `nodes[0].assessment` deleted. The script asserts that the descriptor is present in one compiled declaration and absent in the other. **54/54 comparisons are identical:**
   - 9 rows × 2 programs × (full execution result + full QueryNeed result) = 36;
   - the nine GERD scenarios through the `try:ppl` runner, in normal and `--preview` mode, with only the program path normalized = 18.
3. **Negative controls:**
   - swapping G's criteria changes the W1 execution, and the Finding becomes False, so the comparison detects real changes;
   - removing `s-assess` from the sources makes the same answer record ignored: `Unresolved{Missing}`.
4. **Static check:** `assessment` appears only in `src/compile/`, and there are no diagnosis-specific identifiers in the evaluator (Result 2–3).
5. **Conformance:**
   - `npm run typecheck` passes;
   - `npm test` passes: 34 suites, 1223 tests;
   - `compile-assessment.test.ts` and `gerd-trial.test.ts` pass 54/54;
   - `programs/check.py` passes;
   - `git diff --check` is clean.

This is a parity check against the existing evaluator, not an independent oracle. Its expectations come from the accepted B2b contract, which is itself hand-derived.

**Not run:**
- repository-wide prism-graphql lint and tests;
- Node 18;
- clinical or human review;
- W6–W8 (no code exists yet).

The scratch scripts are not committed.

## Remaining work and handoff

- **Reviewer decision needed:** accept the skip (`skipped`) or request evaluator work. If the reviewer accepts it, B4 becomes ready.
- **Open, unchanged:** the replay `payloadDigest` format (B2a O2 / B2b O4, settled in B4), and B2a O4/O6.
- **Next:** independent review under `REVIEW.md`. B4 is not started.
