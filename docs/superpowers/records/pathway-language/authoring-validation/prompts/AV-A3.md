# AV-A3 — Synthetic case and expected-outcome contracts

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A3
- **Kind:** specification
- **Requires:** AV-A0
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-03
- **Cases owned:** AVC-P03

## Objective

Specify the formats for the source attachment manifest, the synthetic case collection, the expected-outcome collection and the execution configuration, so that expectations are logically and physically separable from executor input.

## Prerequisites

AV-A0 accepted. Independent of the grammar: cases reference declaration IDs, not syntax.

## Required reading

[SPEC.md](../SPEC.md) §§ 2.3, 4, 6; `artifacts/AV-A0.md`; `libs/pathway-language/try/README.md` (scenario format) and `src/try/try-ppl.ts`; `src/execute/types.ts`, `src/recommendation.ts`, `src/need.ts`; one EA fixture and one PPL-xx example (their `expected` shapes).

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
3. **Expectation collection:** format version; binding to program fingerprint and case fingerprints; per-target expectations (SPEC § 6.3); declared scope (`exact` or a named subset); `provenance` (`author-before-execution` or `generated-from-actual`); optional rationale and source line citations (source-first expectations).
4. **Execution configuration:** compiler/evaluator version pin, mode, resource limits; fingerprint.
5. **Separation:** show that an expectation cannot be placed in the case file (schema rejects unknown fields), and how a combined convenience file would be split and fingerprinted before execution.
6. One worked example per outcome class in SPEC § 6.4.
7. Revision model: how a corrected submission links to its predecessor.

## Expected behavior

A physician can write a case and its expectations by hand from the documented formats, and a tool can validate them without the program.

## Positive controls

Worked examples, validated against the schema with a recorded command if schemas are JSON Schema (use only standard library or tools already in the repository).

## Negative controls

At least eight invalid documents (duplicate ID, positional ID, expectation inside a case, unknown target kind, missing provenance, …) with the rule each violates.

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-P03.

## Verification

`check-pack.py`; `git diff --check`; validation commands for examples if applicable.

## Required evidence

Format definitions, examples by outcome class, invalid documents, D-AV-03 proposal.

## Stop conditions

Stop with `awaiting-decision` if a target the author needs cannot be read from existing evaluator output (record as a gap; do not invent output).

## Handoff

Commit `docs: AV-A3 case and expectation contracts`; row `in-review`; stop.
