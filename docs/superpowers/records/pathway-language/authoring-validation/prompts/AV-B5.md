# AV-B5 — Case import and validation

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B5
- **Kind:** implementation
- **Requires:** AV-A3
- **External gates:** none
- **Decisions gating this slice:** D-AV-03 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-I07, AVC-I09

## Objective

Implement strict import and validation of the A3 formats (source manifest, case collection, prediction commitment, execution configuration), with fingerprints, as pure library functions.

## Prerequisites

AV-A3 accepted; D-AV-03 approved.

## Required reading

`artifacts/AV-A3.md` and its formats; `src/s1/payload.ts` (existing canonical fingerprint helpers); `src/try/try-ppl.ts` (scenario validation to reuse).

## Authorized inputs

Accepted A3.

## Authorized outputs

`libs/pathway-language/src/testing/import.ts`, `src/testing/fingerprint.ts` (reusing existing helpers where present), `src/__tests__/testing/import.test.ts`, `artifacts/AV-B5.md`, tracker row. Branch `feat/ppl-av-b5`.

## Exclusions

No execution or comparison. No public export yet (B6/B7 add it). No new dependency.

## Applicable decisions

D-AV-03 (start gate); R-TEST-1, R-TEST-2, R-IND-5.

## Required work

1. Validators for each format; unknown fields rejected; nothing defaulted.
2. Fingerprints exactly as A3 specifies.
3. Case identity by author ID only (AVC-I07); duplicate/empty/unknown ID diagnostics (AVC-I09).
4. Prediction-commitment import validates the stage-1 rules (no program-dependent field) and returns a value no executor function accepts (separate type), so the type system enforces R-TEST-2.

## Expected behavior

Every A3 valid example imports; every A3 invalid example is rejected with its rule.

## Positive controls

All A3 examples.

## Negative controls

All A3 invalid documents; AVC-I09 inputs.

## Fault injection

Make the case fingerprint depend on array position; show AVC-I07 fails (AVC-I07 here covers import identity only; execution-result invariance by case ID is AVC-I13 in AV-B6). Accept an unknown field; show a test fails. Revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-I07, AVC-I09.

## Verification

`npm test --prefix libs/pathway-language -- testing/import`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Rule-to-test table; fault results; suite counts.

## Stop conditions

Stop with `awaiting-decision` if A3 is ambiguous.

## Handoff

Commit `feat: AV-B5 test artifact import`; row `in-review`; stop.
