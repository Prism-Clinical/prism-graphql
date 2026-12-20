# AV-A3 — Synthetic case and expected-outcome contracts

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A3
- **Kind:** specification
- **Requires:** AV-A0
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-03
- **Cases owned:** AVC-P03, AVC-C01, AVC-C31

## Objective

Specify the formats for the source attachment manifest, the synthetic case collection, the stage-1 prediction commitment, the stage-2 submission binding and the execution configuration ([SPEC.md §§ 4.4, 6.7–6.9](../SPEC.md#67-prediction-commitment-stage-1)), so that the original baseline is designated and locked before PPL authorship begins ([§ 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting)) and predictions are logically and physically separable from executor input.

## Prerequisites

AV-A0 accepted. Independent of the grammar: cases reference declaration IDs, not syntax.

## Required reading

[SPEC.md](../SPEC.md) §§ 2.3, 4 (including 4.4), 6 (including 6.7–6.9); `artifacts/AV-A0.md`; `libs/pathway-language/try/README.md` (scenario format) and `src/try/try-ppl.ts`; `src/execute/types.ts`, `src/recommendation.ts`, `src/need.ts`; one EA fixture and one PPL-xx example (their `expected` shapes).

## Authorized inputs

Repository at the claim base; accepted A0.

## Authorized outputs

`artifacts/AV-A3.md`, `artifacts/AV-A3/` (format definitions as JSON Schema or precise prose, and examples), the D-AV-03 row and log entry in `DECISIONS.md` (never `approved`), tracker row.

## Exclusions

No code. No comparison rules (A4). No new evidence model: case inputs reuse the existing raw-execution and scenario fields. No time fields (the evaluator has no clock).

## Applicable decisions

OD-5; R-TEST-1, R-TEST-2, R-TEST-4, R-TEST-5, R-TEST-8; R-IND-1, R-IND-4, R-IND-5. Settles (proposes) D-AV-03.

## Required work

1. **Source attachment manifest:** file name, media type, SHA-256, author, date. Never parsed for rules.
2. **Case collection:** format version; case ID rules (author-assigned, unique, not positional); per case the inputs (subject, context bindings, records, retractions, snapshot coverage, failures, rejected items), compile mode (normal/preview), and optional provider assessment responses passed through the existing validate→convert→reevaluate path; case input fingerprint (RFC 8785 + SHA-256).
3. **Prediction commitment (stage 1, SPEC § 6.7):** format version; author-chosen case IDs and target IDs; per-target expected outcomes (SPEC § 6.3); declared scope (`exact` or a named subset); `provenance` (`author-before-execution` or `generated-from-actual`); source citations and rationale; content fingerprint; ordering evidence (git ancestry or an append-only lock record; a timestamp alone is not proof). It contains **no** program, package, program fingerprint, result or compiler/runtime-generated ID (AVC-C01).
3a. **Submission binding (stage 2, SPEC § 6.8):** source, prediction, case, program and configuration fingerprints; target→declaration mappings (direct ID match or author-written explicit mapping only); binding fingerprint and revision; one documented outcome for each row of the SPEC § 6.8 table.
4. **Execution configuration:** compiler/evaluator version pin, mode, resource limits; fingerprint.
5. **Separation:** show that an expectation cannot be placed in the case file (schema rejects unknown fields), and how a combined convenience file would be split and fingerprinted before execution.
6. One worked example per outcome class in SPEC § 6.4.
7. Revision model per SPEC § 6.9: source, case, prediction, program, binding, execution and report revisions; expectation correction vs changed interpretation vs program correction vs changed case vs mapping change; how each links to its predecessor.
7a. Eligibility per [SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting) (Repair 2): baseline designation and lock before Q₀; drafts; categories A/B/C; revision identity, predecessor, category, reason, program and case versions, binding revision, `resultsObserved`, `originalEligible`; author disclosure and facilitator record formats; independence status inputs. One worked example per category (AVC-C31).
8. D-AV-03 settles physical formats only; the logical guarantees of SPEC §§ 4.4 and 6.7–6.9 are fixed and are not offered as options.

## Expected behavior

A physician can write cases, prediction drafts and a locked baseline by hand before beginning PPL authorship, and a tool can validate the commitment without the program.

## Positive controls

Worked examples, validated against the schema with a recorded command if schemas are JSON Schema (use only standard library or tools already in the repository).

## Negative controls

At least eight invalid documents (duplicate ID, positional ID, expectation inside a case, unknown target kind, missing provenance, a commitment carrying a program fingerprint, a binding that alters a prediction, a fuzzy mapping, …) with the rule each violates.

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-P03, AVC-C01, AVC-C31.

## Verification

`check-pack.py`; `git diff --check`; validation commands for examples if applicable.

## Required evidence

Format definitions, examples by outcome class, invalid documents, D-AV-03 proposal.

## Stop conditions

Stop with `awaiting-decision` if a target the author needs cannot be read from existing evaluator output (record as a gap; do not invent output).

## Handoff

Commit `docs: AV-A3 case and expectation contracts`; row `in-review`; stop.
