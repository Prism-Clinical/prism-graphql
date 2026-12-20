# AV-B6 — Deterministic test execution

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B6
- **Kind:** implementation
- **Requires:** AV-B5, AV-A4
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-I01, AVC-I02, AVC-I04, AVC-U05, AVC-I13, AVC-C11, AVC-C12

## Objective

Implement the A4 executor contract: program (JSON or, once B2 is accepted, native) + case collection + configuration → actual-results artifact, using only existing evaluator entry points, with no access to source, predictions, binding or comparison (SPEC § 4.4). Add a CLI script.

## Prerequisites

AV-B5 and AV-A4 accepted.

## Required reading

`artifacts/AV-A4.md` § executor; `src/execute/raw.ts`, `src/need.ts`, `src/assessment*.ts`; `src/try/try-ppl.ts` (exit-code classes to mirror).

## Authorized inputs

Accepted A3/A4/B5.

## Authorized outputs

`libs/pathway-language/src/testing/execute.ts`, `src/try/ppl-test-run.ts`, one `package.json` script (`test:run` or the name A4 specifies), one delimited export block in `src/index.ts`, `src/__tests__/testing/execute.test.ts`, `artifacts/AV-B6.md`, tracker row. Branch `feat/ppl-av-b6`.

## Exclusions

No comparator. No evaluator change. The executor function and CLI take no expectations, prediction, binding or source argument. JSON-input programs only: native input is added by AV-B10 after both lanes converge.

## Applicable decisions

R-TEST-2, R-TEST-6, R-TEST-8; R-IND-1, R-IND-2; D-AV-08 as proposed.

## Required work

1. Per-case isolated execution per A4, normal and preview.
2. Error classification: invalid program, invalid case, configuration error, engine defect.
3. Actual-results artifact with execution identity only (SPEC § 6.1: program fingerprint, compiler/evaluator version and git SHA, case fingerprints, configuration fingerprint). It carries **no** source fingerprint; AV-B9 attaches submission provenance after execution (Repair 1, O2).
3a. Results keyed by stable case ID, never by position (AVC-I13).
4. Provider assessment responses only through existing validate→convert→reevaluate (AVC-U05).
5. CLI: reads files, writes actual results; exit codes per A4.

## Expected behavior

Deterministic actual results that depend only on program, cases and configuration.

## Positive controls

Existing `try/` scenarios as cases: actual results agree with `try:ppl --json` output for the same inputs.

## Negative controls

AVC-I04: a configuration naming an expectation file is rejected; the CLI has no flag for it.

## Fault injection

Inject expectation content into the execution path (a test-only variant) and show AVC-I01's byte-equality test fails; make the executor read the system clock and show the determinism test fails; key results by positional index and show AVC-I13 fails; read a source attachment into the results and show AVC-C12 fails. Revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-I01, AVC-I02, AVC-I04, AVC-U05, AVC-I13, AVC-C11, AVC-C12.

## Verification

`npm test --prefix libs/pathway-language -- testing/execute`; full suite; CLI run on one example with exact command; `check-pack.py`; `git diff --check`.

## Required evidence

Executor API; agreement with `try:ppl`; fault results; suite counts.

## Stop conditions

Stop with `awaiting-decision` if a target A3 promises is not obtainable from existing entry points.

## Handoff

Commit `feat: AV-B6 deterministic test execution`; row `in-review`; stop.
