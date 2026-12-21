# AV-A0 supporting file: expected-outcome inventory

Added by Repair 1 (F2), 2026-12-21, at the inspected tree `adca6bbf` (library, programs and conformance trees identical to `origin/main` `6a7be52`).

**Reproduce:** `node artifacts/AV-A0/repair-1/av-a0-repro.cjs`. It groups every tracked `programs/examples/*.json` and `conformance/explicit-assertion-v0/fixtures/*.json` by family and exact `expected` key set, counts field frequencies and the declared `comparison` value, and fails if any of them differs from this page.

This page describes what exists and how it is compared today. It does not design an author-facing case or expectation format, comparison contract or scoring policy. Those belong to AV-A3, AV-A4, AV-B5–B7 and D-AV-03 / D-AV-08.

Paths are abbreviated as follows:
- `runner` is `libs/pathway-language/src/__tests__/support/fixture-runner.ts`.
- `prunner` is `…/support/program-runner.ts`.
- `EA/` is `docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/`.

## 1. Distinct shapes (exact top-level `expected` key set)

| Family | `comparison` | `kind` | `expected` keys | Files | Representative |
|---|---|---|---|---|---|
| EA | `evaluation-v1` | evaluation | `causeAttribution, decision, evidence, needs, traceAssertions` | 134 | `EA/fixtures/EA-001.json` |
| EA | `stage-v1` | stage | `stages, traceAssertions` | 26 | `EA-119.json` |
| EA | `stage-v1` | stage (S1–S6) | `evidence, stages, traceAssertions` | 4 | `EA-145.json` |
| EA | `preview-v1` | preview | `evidence, markers, needs, outcome, publication, traceAssertions` | 3 | `EA-050.json`, `EA-052a/b.json` |
| EA | `compilation-v1` | compilation | `diagnostics, needs, outcome, preview` | 2 | `EA-051a.json`, `EA-051b.json` |
| CAN | `canonicalization-v1` | canonicalization | `equalPayload, undeclaredFields, variants` | 12 | `EA/fixtures/CAN-01.json` |
| PPL | — | example | `causeAttribution, compile, outputs, preview, state, trace` | 13 | `programs/examples/PPL-01.json` |
| PPL | — | example | the same plus `queryPreview` | 3 | `PPL-08a/b/c.json` |

That is 8 distinct shapes across 197 files: EA 5 shapes in 169 files, CAN 1 shape in 12 files, PPL 2 shapes in 16 files.

## 2. Field frequencies (files containing each key)

| Family | Field: files |
|---|---|
| EA (169) | `traceAssertions` 167 · `evidence` 141 · `needs` 139 · `causeAttribution` 134 · `decision` 134 · `stages` 30 · `outcome` 5 · `markers` 3 · `publication` 3 · `diagnostics` 2 · `preview` 2 |
| CAN (12) | `equalPayload` 12 · `variants` 12 · `undeclaredFields` 12 |
| PPL (16) | `causeAttribution` 16 · `compile` 16 · `outputs` 16 · `preview` 16 · `state` 16 · `trace` 16 · `queryPreview` 3 |

Frequencies are not shapes. For example, `evidence` appears in three different EA shapes: 134 + 4 + 3 = 141.

## 3. Consumers and comparison behaviour

All comparisons below were read in the implementation. None is inferred from a field name.

### 3.1 EA fixtures

**Writers.** The fixtures are authored with the conformance contract.
- `validate.py:4-6` states that it "is NOT an evaluator: it never computes an expected evidence result, cause, Need or trace fact".
- Beyond that statement, the repository does not establish how each value was derived.

**Consumers.**

| Consumer | What it does | Affects exit status |
|---|---|---|
| Jest `fixtures.test.ts` via `runner` | Runs the engine and compares per assertion | Yes: `fixtures.test.ts:154` `expect(report.failures).toEqual([])` per fixture; `npm test` and CI `ppl-ci.yml:61` |
| `EA/validate.py` | Structure, references, case coverage, canonical ordering, pairs; recomputes variant and canonical identities, but defers payloads containing numbers | Yes: CI `ppl-ci.yml:84`; `--self-test` `:87` |
| `EA/check-canonical.cjs` via `merge-readiness/artifacts/M1/canonical-crosscheck.cjs` | Canonical bytes, digests and variant IDs with `canonicalize@5.1.0`, including payloads with numbers | Yes: CI `ppl-ci.yml:67` |

**How `runner` compares each field.** Line numbers are in `runner`.

| Field | Rule | Exact / partial |
|---|---|---|
| `evidence` (evaluation, S1–S6 stage) | `isDeepStrictEqual(got, exp.evidence)` | exact (`:840`) |
| `evidence` (Known) also | base result value and supporting IDs (`:795-799`); each supporting ID selected in S4 (`:899-903`); candidate IDs InDomain/Unresolved in S2 (`:908-911`) | consistency checks |
| `decision` (evaluation) | `isDeepStrictEqual(d.decision, exp.decision)`, and the decision's evidence equals the query evidence | exact (`:848`) |
| `causeAttribution` (evaluation) | Tuples `[cause, origin, stage, reason, refs]` deduplicated and sorted on both sides, then deep-equal; the causes list must also match (`:824-826`) | **order-insensitive set** |
| `needs.evidence` / `needs.deferred` (evaluation) | Need key (package fixed to `'fixture'`), member names and causes; deferred bindings (`:852-888`) | exact after projection |
| `needs.obligations` | **Not compared.** Counted in `obligationsUnchecked` (`:854`) | ignored |
| `traceAssertions` | One check function per `fact`, among them S1 facts (`:224-`), admissibility, selection, criterion, classification, possibleClasses, gap, material, rule/baseCauses (`:560-711`). Several are **one-way** (`*OneWay` counters, e.g. `:680-756`): engine findings must appear, but extra engine output is not an error | per-fact; some one-way |
| `stages` | Declares the stage scope only; "not an expectation" (`:1130-1131`). `validate.py:271-297` restricts which facts a stage fixture may assert | informational and structural |
| `outcome`, `markers`, `publication` (preview) | `outcome` must be `PreviewOnly` with normal compilation blocked by holes only; `markers` deep-equal; `publication` equal on both run and result (`:1018-1031`) | exact |
| `evidence: null`, `needs` (preview) | Must be null/empty, and the preview result must have no `evidence` or `needs` member (`:1032-1040`) | exact |
| `diagnostics`, `outcome`, `preview` (compilation, EA-051a/b) | **Not run by `runner`**: `notRun = 'compilation fixture: no evidence input'` (`:436-438`). `validate.py:264-266` checks only that the query is inlined. No tracked test compares these fields with compiler output (searched `src/__tests__` for `EA-051`, `051a`, `'compilation'`) | not compared |

Fields a runner does not check are counted in `outOfScope` (`:913`, `countExpected` `:1129-1132`). Each passing Jest test is titled "not a whole-fixture pass" (`fixtures.test.ts:153`).

### 3.2 CAN fixtures

| Field | Jest `runner` `checkCanonicalization` (`:1104-1127`) | `validate.py` (`:237-262`) |
|---|---|---|
| `variants` | `canonicalBytes` and `digest` per occurrence; the number of distinct digests equals the number of variants | recomputes canonical bytes, defers numbers; occurrences partitioned |
| `undeclaredFields` | Paths per occurrence, sorted, compared as JSON strings | the same |
| `equalPayload` | **Not compared by Jest** | must equal `variants.length == 1` (`:258-259`) |

### 3.3 Program examples (PPL)

**Writers.** Written by hand.
- Each example is a base program file plus a JSON Patch (`replace` only, `check.py:58`), with an `expected` block.
- `check.py:4` states that it "never computes an expected" result.

**Consumers.**
- Jest `program-examples.test.ts:35` (`expect(r.failures).toEqual([])`), via `prunner.runProgramExamples` (`:295-`). CI `ppl-ci.yml:61`.
- `check.py`, which:
  - checks that trace sources resolve (`:198-202`);
  - checks that the state is consistent with holes (`:217-220`);
  - cross-checks example outputs against the EA fixture they cite for evidence, decision and causeAttribution (`:231-262`).

  CI `ppl-ci.yml:90`.

**How `prunner` compares each field.**

| Field | Rule |
|---|---|
| `compile` | `outcome` and `wellFormed` equal; diagnostics compared as a **set** of keys; `dependencyEdges` as a set when present (`:309-318`) |
| `preview` | `null` means out of scope; otherwise `outcome`, `publication` and `inspectable` deep-equal, or `sameDiagnostics` (`:320-335`) |
| `outputs` | `isDeepStrictEqual` per named output (`:111`, `:153`, `:181`, `:216`, `:270`) |
| `trace` | Per output: the entry is located by `output`, then compared (`:113-115`, `:154-155`, `:183-184`, `:218`) |
| `state` | Asserted only on the preview branches: `IncompleteAuthoring` with publication Blocked (`:163`, `:189`). Otherwise checked mechanically by `check.py:217-220` |
| `causeAttribution` | Attribution keys sorted on both sides (`:187`, `:239`, `:283`); `[]` required in incomplete-query preview (`:162`) |
| `queryPreview` (PPL-08a–c) | Per query: `queryAuthoring`, `stagesRun`, `snapshotStatements`, marker and status, criteria, attribution; the query list must equal the keys (`:198-240`) |

### 3.4 Hand-written Jest assertions

Many suites assert literal values directly instead of reading a fixture. The headers of several suites state where the expectations came from:
- `episode-scope.test.ts:4`: from `artifacts/R8a.md §3`, "committed before implementation, never from engine output";
- `compile-recommendation.test.ts:4`, `recommendation-execution.test.ts:4`, `recommendation-preview.test.ts:4`: from accepted R1;
- `assessment-origin.test.ts:3`: from `R8b.md §3`.

These assertions are code, not a reusable data format.

### 3.5 Historical PAL predictions, observations and deviations

| Artifact | Format | Compared by | Rule | Exit status |
|---|---|---|---|---|
| `R6/predictions.json` (`status, basis, notation, cases, edits`) | JSON | `R6/trial.js` (hand-run) | Verifies the predictions are unchanged since commit `a7c484a` (`:30, 77`) before comparing | harness exit; not in CI |
| `R9/predictions.json` (`status, basis, arms, appliesTo, notation, digests, descriptor, assumptions, cases, loops, LD, edits`) | JSON, committed at `72c4134` "contract-derived expectations before execution" | `R9/trial.js` (hand-run) | `compare()`: every predicted field must exist and be `same`; any **unpredicted** output field is a coverage problem (`:480-486`) | exit 1 on an unexplained or stale deviation (`:15-16`) |
| `R9/deviations.json` (`status, explanations`) | Each explanation is pinned to one exact expected/observed pair; a stale explanation is an error (`:618-630`) | `R9/trial.js` + `deviation-check.js` | structural validity required | as above |
| `C2/predictions.js` | JS module, written "BEFORE either modified program copy was compiled or run" (`:1-3`) | `C2/verify.js` (hand-run) | Every observation compared; post-run corrections reported separately (`:7, 14-15, 200`) | 0/1/2 |
| `R6/results.json`, `C2/results.json`, `R9/results.json` | Captured observations | none (records) | — | — |

PAL paths are under `docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/`. None of these harnesses runs in CI or `npm test` (inventory-programs.md § Consumers).

## 4. Distinctions relevant to AV-A3 / AV-A4

| Category | Exists today? | Where |
|---|---|---|
| Fixture-embedded expectations | yes | EA, CAN `expected` blocks (§ 3.1, 3.2) |
| Hand-written Jest assertions | yes | `src/__tests__/*.test.ts` (§ 3.4) |
| Program examples expressed through JSON Patch | yes | `programs/examples/*.json` (§ 3.3) |
| Historical predictions, committed before execution | yes | R6, R9, C2 (§ 3.5) |
| Historical observed results | yes | `results.json` files |
| Historical deviation explanations | yes, R9 only | `R9/deviations.json` |
| A physician-authored expectation format | **no** | — (gap G05; AV-A3 / D-AV-03) |

**Behaviours a future comparison has to decide about.** These are recorded only, not decided:
- order-insensitive sets for `causeAttribution` and diagnostics;
- one-way trace facts;
- unchecked `needs.obligations`;
- uncompared EA compilation fixtures and CAN `equalPayload`;
- R9's rejection of unpredicted output fields, compared with the Jest runners' `outOfScope` counting.
