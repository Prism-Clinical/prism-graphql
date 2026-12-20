# AV-B10 — Native test-execution convergence

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B10
- **Kind:** implementation
- **Requires:** AV-B4b, AV-B9
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-N01, AVC-N02, AVC-N03, AVC-R05

## Objective

Join the language lane and the testing lane: native `.ppl` programs enter the testing pipeline through the approved native compiler and the existing evaluator, with the native program fingerprint, spans and provenance preserved end to end. Added by Repair 1 (F5). No K1c dependency. The UI (C2a) and the guide (C1), and through them the trial, require this slice.

## Prerequisites

AV-B4b accepted (native parser, lowering, diagnostics and equivalence proven; D-AV-01 and D-AV-02 approved by then) and AV-B9 accepted (the full JSON-input testing pipeline). Either lane may have finished first ([ROADMAP.md § Parallel work](../ROADMAP.md#parallel-work)).

## Required reading

[SPEC.md](../SPEC.md) §§ 4.4, 6.1, 6.7–6.9; artifacts of B2, B3, B4b, B6, B8, B9.

## Authorized inputs

Accepted B1a–B9.

## Authorized outputs

Changes confined to `libs/pathway-language/src/testing/**` and its CLI scripts to accept native input via B2's exported entry point; `src/__tests__/testing/native.test.ts`; `artifacts/AV-B10.md`; tracker row. Branch `feat/ppl-av-b10`.

## Exclusions

No evaluator change. No change to the parser, lowering or source map (defects there: EXECUTE § 8, reopen the owner). No fabricated compiler output: spans and IDs in tests come from running the native compiler. No UI.

## Applicable decisions

D-AV-01, D-AV-02 (approved by the time this starts); R-PROD-1, R-SEM-2, R-SEM-5.

## Required work

1. Native `.ppl` input to the executor and CLI through B2's entry point (normal and preview).
2. Program identity is the native program fingerprint; the lowered-JSON fingerprint is recorded separately and never substituted (AVC-N02).
3. Show native-vs-lowering identity: the same cases give equal actuals for the native file and its lowered JSON (AVC-N01).
4. Span propagation into diagnostics, explanations and provenance in the rendered report; comparison over native submissions; native-vs-historical equivalence controls through the whole pipeline (AVC-N03).
5. Native span verification (AVC-R05): file, declaration, line/column, evidence IDs, program binding; no stale spans after a program edit.

## Expected behavior

An author's native file and the JSON it lowers to are indistinguishable to the evaluator and to comparison; the report points at the author's native text.

## Positive controls

AVC-N01 and AVC-N03 over every program in G-EQUIV scope.

## Negative controls

A native program edited after binding: results `incompatible` and spans not reused.

## Fault injection

Each AVC-R05 fault (wrong span, wrong evidence ID, wrong declaration with a matching label, wrong source revision, swapped fingerprints, stale compiled program) seeded in a test-only variant and shown detected; revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`; record before and after counts; no pre-existing test or fixture modified.

## Acceptance cases

AVC-N01, AVC-N02, AVC-N03, AVC-R05.

## Verification

`npm test --prefix libs/pathway-language -- testing/native`; full suite; one native CLI submission with exact commands; `check-pack.py`; `git diff --check`.

## Required evidence

Native-vs-lowered and native-vs-historical tables; fault results; suite counts.

## Stop conditions

Stop and request reopening of the owning slice if a span or identity defect originates in B1a–B4b or B5–B9.

## Handoff

Commit `feat: AV-B10 native test-execution convergence`; row `in-review`; stop.
