# AV-D3 — Author-led submission and execution

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-D3
- **Kind:** human
- **Requires:** AV-D2, AV-C5
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-H01, AVC-H03

## Objective

The author submits the D2 artifacts through the testing page (or CLI, as D1 specifies), executes, and records every revision, without implementation assistance.

## Prerequisites

AV-D2 and AV-C5 accepted.

## Required reading

Facilitator: `artifacts/AV-D1/`, `artifacts/AV-D2.md`.

## Authorized inputs

The author's D2 artifacts; the testing surface on a non-live environment approved by D-AV-05.

## Authorized outputs

`artifacts/AV-D3.md`, `artifacts/AV-D3/` (reports per revision, revision chain, assistance log), tracker row.

## Exclusions

No one fixes the author's program or expectations. Engine or UI defects found are recorded, not fixed in-session.

## Applicable decisions

OD-9; R-TRIAL-2, R-TRIAL-3; R-IND-5.

## Required work

1. Submission and runs through the AV-B9 pipeline; every report saved with fingerprints and binding revision; each correction recorded with its revision kind (SPEC § 6.9) and category ([SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting)); category B revisions run only in the revised track, labelled exploratory.
2. Each correction a new revision linked to its predecessor; earlier mismatches kept (AVC-H03).
3. Assistance log; unassisted operation observed (AVC-H01).

## Expected behavior

The revision chain shows what the author changed after seeing actuals.

## Positive controls

Report fingerprints match the committed inputs.

## Negative controls

Any assistance on meaning is logged as a deviation.

## Fault injection

Not applicable: human session.

## Regression

None.

## Acceptance cases

AVC-H01, AVC-H03.

## Verification

Reviewer recomputes fingerprints and re-runs one revision with the CLI to confirm identical reports.

## Required evidence

Reports, revision chain, assistance log.

## Stop conditions

Without a real session: `awaiting-human-review`. Never simulate.

## Handoff

`in-review` with genuine records; human reviewer required.
