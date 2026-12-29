# AV-A4 — Execution and comparison specification

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A4
- **Kind:** specification
- **Requires:** AV-A3
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-08, D-AV-11
- **Cases owned:** AVC-P04, AVC-C32

## Objective

Specify deterministic test execution (program + cases + configuration → actual results) and comparison (expectations + actual results → report), including the comparison policy v1 and the five outcome classes.

## Prerequisites

AV-A3 accepted.

## Required reading

`artifacts/AV-A3.md`; [SPEC.md](../SPEC.md) §§ 2.3, 4, 6; `src/try/try-ppl.ts` (exit-code classes), `src/execute/raw.ts` (configuration errors versus defects), `src/compile/types.ts` (diagnostics).

## Authorized inputs

Repository at the claim base; accepted A3.

## Authorized outputs

`artifacts/AV-A4.md`, `artifacts/AV-A4/` (actual-result format, report format, worked examples), the D-AV-08 row and log entry in `DECISIONS.md` (never `approved`), tracker row.

## Exclusions

No code. No change to evaluator outputs. No numeric tolerance. No implicit normalization.

## Applicable decisions

R-TEST-2…R-TEST-8; R-IND-1…R-IND-5. Settles (proposes) D-AV-08. Uses D-AV-03 as proposed in A3.

## Required work

1. **Executor contract:** inputs (program source, case collection, configuration; **no** expectations); per-case procedure using existing entry points (`experimentalCompile`/`…Preview`, `experimentalExecuteFromRawRecords`/`…Preview`, `experimentalQueryNeed`, assessment functions); isolation between cases; error classification (invalid program, invalid case, configuration error, engine defect) mapped from existing error classes; deterministic ordering; actual-result format with all identities.
2. **Comparator contract:** inputs (submission binding with its prediction commitment, actual results); binding checks per SPEC § 6.8 (fingerprints match or `incompatible`; missing target, ambiguous/duplicate mapping, unknown case, missing output, untested declaration); per-target comparison; scopes; classification of every actual field (`matched`, `mismatched`, `untested`, `unsupported`); case and submission verdicts (`passed`, `mismatch`, `incomplete`, `failed-execution`, `invalid-submission`, `incompatible`); rule that a submission with any non-`passed` case is not passed.
3. **Comparison policy v1** with a version ID, in a form B7 can implement literally.
3a. **Execution independence** (SPEC § 4.4): the execution fingerprint covers execution inputs only; the executor API admits no source, prediction, binding, comparison or review input.
3b. **Submission pipeline** (owned by AV-B9): commitment check → binding → execution → comparison → report assembly with submission provenance; refusal when commitments are missing; revision kinds and their effect on original-prediction accuracy (SPEC § 6.9).
3c. **Original versus revised accounting** per [SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting): original and revised binding tracks; the four separate measures; fixed denominator with explicit status and reason for every non-scored item; worked example where a revised expectation passes but measure 1 does not improve (AVC-C32). Scoring ratios beyond this remain D-AV-08.
4. Worked examples for AVC-P04 (six), with report lines.
5. Determinism requirements: canonical serialization, no clock, no locale; Node 22 and 24 equal output.

## Expected behavior

Two implementations of the comparator would produce byte-identical reports for the worked examples.

## Positive controls

The worked examples are internally consistent: each report line follows from its inputs by the stated rules (reviewer recomputes two).

## Negative controls

Examples showing that an omitted expectation, a stale fingerprint and a `generated-from-actual` provenance never yield `passed`.

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-P04, AVC-C32.

## Verification

`check-pack.py`; `git diff --check`.

## Required evidence

Executor contract, comparator contract, policy v1, worked examples, determinism rules.

## Stop conditions

Stop with `awaiting-decision` for any rule that decides whether a clinical behavior is "close enough": such rules do not exist in v1.

## Handoff

Commit `docs: AV-A4 execution and comparison specification`; row `in-review`; stop.
