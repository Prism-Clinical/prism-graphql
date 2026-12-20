# AV-B7 — Expected-versus-actual comparison

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B7
- **Kind:** implementation
- **Requires:** AV-B6
- **External gates:** none
- **Decisions gating this slice:** D-AV-08 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-I05, AVC-I06, AVC-I08, AVC-I10, AVC-I11, AVC-I12, AVC-U01, AVC-R01, AVC-R02, AVC-R03, AVC-C08

## Objective

Implement comparison policy v1 exactly as approved: a submission binding (with its prediction commitment) + actual results → deterministic, versioned comparison report. Add a CLI script.

## Prerequisites

AV-B6 accepted; D-AV-08 approved.

## Required reading

`artifacts/AV-A4.md` § comparator and policy v1; `src/testing/*`.

## Authorized inputs

Accepted A4/B6; approved policy.

## Authorized outputs

`libs/pathway-language/src/testing/compare.ts`, `src/try/ppl-test-compare.ts`, one `package.json` script, one delimited export block in `src/index.ts`, `src/__tests__/testing/compare.test.ts`, test-only programs/cases under `src/__tests__/testing/fixtures/`, `artifacts/AV-B7.md` and `artifacts/AV-B7/predictions.json`, tracker row. Branch `feat/ppl-av-b7`.

## Exclusions

No tolerance, normalization or reordering beyond policy v1. No rendering (B8). No change to executor or evaluator.

## Applicable decisions

D-AV-08 (start gate); R-TEST-3…R-TEST-7; R-IND-4.

## Required work

1. Binding checks (`incompatible` for stale fingerprints, AVC-I08).
2. Per-target comparison with scopes; classification of every actual field.
3. Verdicts per case and submission; missing expectations never pass (AVC-I05); untested listed with declaration ID (AVC-I06, AVC-C08); incomplete when a declared Recommendation has no expectation (AVC-I12); `generated-from-actual` refused for author-validation submissions (AVC-I11).
4. Recommendation comparisons (AVC-R01…R03) on an existing Recommendation program; predictions for R03 committed first.
5. Byte-identical report across runs and Node 22/24 (AVC-I10).

## Expected behavior

Reports are a pure function of their inputs; no non-pass can appear as a pass.

## Positive controls

A4 worked examples reproduce byte for byte.

## Negative controls

AVC-U01 cross-expectations (Missing vs False); AVC-R02 wrong expected disposition.

## Fault injection

Comparator variants: treat missing as matched; ignore Recommendations; compare `Unknown` causes as a set ignoring a cause. Each must be caught by a test. Revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-I05, AVC-I06, AVC-I08, AVC-I10, AVC-I11, AVC-I12, AVC-U01, AVC-R01, AVC-R02, AVC-R03, AVC-C08.

## Verification

`npm test --prefix libs/pathway-language -- testing/compare`; full suite; report hash on Node 22 and 24; `check-pack.py`; `git diff --check`.

## Required evidence

Policy-rule-to-test table; worked-example reproduction; predictions commit; fault results; hashes; suite counts.

## Stop conditions

Stop with `awaiting-decision` for any comparison question policy v1 does not answer.

## Handoff

Commit `feat: AV-B7 expectation comparison`; row `in-review`; stop.
