# AV-C4 — Execution and results review

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-C4
- **Kind:** implementation
- **Requires:** AV-C3, AV-B8
- **External gates:** none
- **Decisions gating this slice:** D-AV-06 (accept)
- **Decisions settled here:** none
- **Cases owned:** AVC-X02, AVC-X03, AVC-X04

## Objective

Implement the Execute and Review steps using the B8 view model: per-case status, Recommendations first, expected vs actual, causes, evidence IDs, spans, mismatches and untested fields, fingerprints, binding revision, original and revised tracks shown separately with revision categories, revision chain with original failures retained, and report download under the approved retention (D-AV-06).

## Prerequisites

AV-C3 and AV-B8 accepted. D-AV-06 must be approved before acceptance.

## Required reading

`artifacts/AV-A5b.md`; `artifacts/AV-B8.md`; C2a operations.

## Authorized inputs

C3; B8 view model via C2a.

## Authorized outputs

Admin repository, branch `feat/ppl-av-c4`: components and checks. prism-graphql: `artifacts/AV-C4.md`, tracker row.

## Exclusions

No server-side storage unless D-AV-06 approves it. No alteration of results in the UI. No clinical interpretation text.

## Applicable decisions

D-AV-06 (accept gate); R-UI-1, R-UI-2; R-TEST-6.

## Required work

1. Execute: calls execute then compare as separate operations; shows failures distinctly (AVC-X02).
2. Review: the eight states; fingerprints on every result (AVC-X03).
3. Any input change invalidates results (AVC-X04).
4. Download: report plus inputs.

## Expected behavior

No combination of inputs shows "passed" unless the comparator verdict is `passed` for the displayed fingerprints.

## Positive controls

Pass and mismatch submissions from B7 fixtures.

## Negative controls

Execution failure; stale result after editing; incomplete expectations.

## Fault injection

Keep results after an input change; render a failed execution as a mismatch. Show checks fail; revert.

## Regression

Admin build, lint, all checks from C2b–C3.

## Acceptance cases

AVC-X02, AVC-X03, AVC-X04.

## Verification

Checks; screenshots; `check-pack.py`.

## Required evidence

Screenshots per state; check output; fault results.

## Stop conditions

Stop with `awaiting-decision` if D-AV-06 is unapproved when retention behavior must be fixed.

## Handoff

Commit in both repositories; row `in-review`; stop.
