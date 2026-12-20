# AV-B9 — Prediction commitment, submission binding and report assembly

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B9
- **Kind:** implementation
- **Requires:** AV-B8
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-C02, AVC-C03, AVC-C04, AVC-C05, AVC-C06, AVC-C07, AVC-C09, AVC-C10, AVC-C13, AVC-C14, AVC-C15, AVC-C16, AVC-I03, AVC-C17, AVC-C18, AVC-C19, AVC-C20, AVC-C21, AVC-C22, AVC-C23, AVC-C24, AVC-C25, AVC-C26, AVC-C27, AVC-C28, AVC-C29, AVC-C30

## Objective

Implement the submission step around the existing executor, comparator and renderer: validate a stage-1 prediction commitment, create and validate the stage-2 submission binding, refuse execution until both exist, attach submission provenance (including the source fingerprint) to the report, and keep the revision chain. Added by Repair 1 of the planning package (F1, O2).

## Prerequisites

AV-B8 accepted (and through it B5–B7). Works on JSON-input programs; native input arrives in AV-B10.

## Required reading

[SPEC.md](../SPEC.md) §§ 4.4, 6.7–6.9; `artifacts/AV-A3.md` (commitment and binding formats), `artifacts/AV-A4.md` (binding validation, revision kinds); artifacts of B5–B8.

## Authorized inputs

Accepted A3/A4 and B5–B8.

## Authorized outputs

`libs/pathway-language/src/testing/submission.ts`, `src/testing/binding.ts`, one CLI script (`test:submit` or the name A4 specifies), one delimited export block in `src/index.ts`, `src/__tests__/testing/submission.test.ts`, `src/__tests__/testing/binding.test.ts`, `artifacts/AV-B9.md`, tracker row. Branch `feat/ppl-av-b9`.

## Exclusions

No change to the executor's API or inputs (B6): the source, predictions and binding are never passed to it. No evaluator change. No AI, fuzzy, similarity or label-based mapping. No editing of a committed prediction. No native parser use (B10).

## Applicable decisions

D-AV-03 (formats, as approved), D-AV-08; R-TEST-1, R-TEST-5; R-IND-2, R-IND-5; R-TRIAL-2.

## Required work

1. Validate a prediction commitment: format version, fingerprint, absence of program-dependent fields, ordering evidence as A3 specifies (a timestamp alone is rejected).
2. Create a binding: direct ID matches plus author-written explicit mappings; record source, prediction, case, program and configuration fingerprints; fingerprint the binding. Handle every situation in the SPEC § 6.8 table with its stated outcome.
3. Refuse execution unless a valid commitment and a binding for exactly the program, cases and configuration exist (AVC-C15). Invoke B6 with execution inputs only.
4. Compare via B7 using the binding; render via B8; attach submission provenance (source fingerprint, prediction and binding fingerprints, comparison policy) to the report. The source fingerprint is attached here, not by the executor.
4a. Eligibility per [SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting) (Repair 2): classify every expectation item as draft or category A, B or C by the placement rule (earliest category with complete, uncontradicted evidence, else the later one; never by timestamp alone); derive the baseline independence status from ordering evidence, disclosure and facilitator records; keep original and revised binding tracks; report the four measures separately with the fixed denominator (AVC-C17–C30).
5. Revisions per SPEC § 6.9: link predecessors, mark stale results, retain earlier reports, record revision kinds, exclude post-execution expectation corrections from original-prediction accuracy.

## Expected behavior

The author can lock a baseline before authorship, write the program later, revise expectations in a separate track, bind, and run; original independent accuracy always uses the baseline only; nothing in the binding or source can alter an actual result, and nothing after execution can silently change what was predicted.

## Positive controls

AVC-C02 on an existing program and its scenarios; AVC-C13 revision chain.

## Negative controls

AVC-C05, C06, C07, C09, C10, C14, C15, C16, I03, each with its distinct report line.

## Fault injection

A binder that rewrites one expected value (AVC-C04 must fail); a binder that drops an unbound expectation (AVC-C07 must fail); a pipeline that executes without a binding (AVC-C15 must fail); a report assembler that reads the source into actual results (AVC-I03 byte-equality must fail); a report variant counting a category B or C item in measure 1 (AVC-C30 must fail); a binder accepting a replacement baseline after Q₀ (AVC-C22 must fail). Revert each.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes and no pre-existing test or fixture file is modified. Record before and after counts.

## Acceptance cases

AVC-C02, AVC-C03, AVC-C04, AVC-C05, AVC-C06, AVC-C07, AVC-C09, AVC-C10, AVC-C13, AVC-C14, AVC-C15, AVC-C16, AVC-I03, AVC-C17, AVC-C18, AVC-C19, AVC-C20, AVC-C21, AVC-C22, AVC-C23, AVC-C24, AVC-C25, AVC-C26, AVC-C27, AVC-C28, AVC-C29, AVC-C30.

## Verification

`npm test --prefix libs/pathway-language -- testing/submission testing/binding`; full suite; one CLI submission with exact commands; `check-pack.py`; `git diff --check`.

## Required evidence

Binding examples for every SPEC § 6.8 row; revision chain example; fault results; suite counts.

## Stop conditions

Stop with `awaiting-decision` if a SPEC § 6.8 situation cannot be decided deterministically from the A3/A4 formats.

## Handoff

Commit `feat: AV-B9 prediction commitment and submission binding`; row `in-review`; stop.
