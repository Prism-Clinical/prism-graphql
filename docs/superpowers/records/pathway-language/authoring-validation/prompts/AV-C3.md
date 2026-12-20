# AV-C3 — Import and compilation feedback

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-C3
- **Kind:** implementation
- **Requires:** AV-C2b
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-X01, AVC-X10

## Objective

Implement the Import and Validate steps: file selection for the four artifacts, structure validation, compilation, and source-located diagnostics shown on a read-only source view.

## Prerequisites

AV-C2b accepted.

## Required reading

`artifacts/AV-A5b.md` (states, copy); C2a operations; admin UI `JsonEditor.tsx` (marker pattern).

## Authorized inputs

C2a and C2b.

## Authorized outputs

Admin repository, branch `feat/ppl-av-c3`: components under the C2b route and their checks. prism-graphql: `artifacts/AV-C3.md`, tracker row.

## Exclusions

No editing of the PPL source in the page (read-only view with markers). No execution step. No AI features.

## Applicable decisions

R-UI-1, R-UI-2, R-IND-3.

## Required work

1. Import source, PPL program, cases and prediction commitment; show each fingerprint; create or show the binding before execution is enabled.
2. Validate: structure errors per file; compile; diagnostics listed and marked at their line (AVC-X10); holes shown as authoring incomplete.
3. Invalid inputs block the Execute step (AVC-X01).

## Expected behavior

The author sees exactly what is wrong and where, and cannot proceed with an invalid submission.

## Positive controls

A valid submission reaches "validated".

## Negative controls

Bad PPL, malformed cases, expectations naming unknown IDs, a holed program in normal mode.

## Fault injection

Allow Execute despite a failed validation; show AVC-X01's check fails. Revert.

## Regression

Admin build, lint and self-checks; C2b checks still pass.

## Acceptance cases

AVC-X01, AVC-X10.

## Verification

Checks; screenshots per state; `check-pack.py`.

## Required evidence

State screenshots; check output; fault result.

## Stop conditions

Stop and ask for C2a to be reopened if a needed diagnostic field is missing from the operation.

## Handoff

Commit in both repositories; row `in-review`; stop.
