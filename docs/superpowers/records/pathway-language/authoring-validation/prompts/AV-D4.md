# AV-D4 — Author assessment of actual outcomes

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-D4
- **Kind:** human
- **Requires:** AV-D3
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-H04, AVC-H10

## Objective

The author independently assesses whether the actual outcomes match the original care plan's intended meaning, case by case, and records unsupported requirements and difficulties in their own words.

## Prerequisites

AV-D3 accepted.

## Required reading

Author: their source, reports and guide. Facilitator: D1 materials.

## Authorized inputs

D3 reports.

## Authorized outputs

`artifacts/AV-D4.md`, `artifacts/AV-D4/` (author assessment per case, unsupported-requirements list, difficulty notes), tracker row.

## Exclusions

No AI or implementer judgment of clinical correctness. No program changes in this slice.

## Applicable decisions

R-IND-6; R-TRIAL-3.

## Required work

1. Per case: author's judgment (matches intent / does not / unsure), with reason.
2. Unsupported requirements and authoring difficulties in the author's words (AVC-H04).
3. Note where the report or guide was confusing.
4. Report the four measures of [SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting) separately (AVC-H10): original independent agreement, after-correction agreement, revised-expectation agreement, execution history; fixed denominator; every non-scored item with status and reason; category B and C revisions listed and excluded from original independent accuracy; if independence is not `verified`, state that no original independent accuracy is claimed.

## Expected behavior

Every case has an author judgment; every gap is recorded without being resolved.

## Positive controls

Every case in D3's final report appears in the assessment.

## Negative controls

Agent-written assessment text is invalid evidence.

## Fault injection

Not applicable: human session.

## Regression

None.

## Acceptance cases

AVC-H04, AVC-H10.

## Verification

Reviewer checks case coverage against D3's final report.

## Required evidence

Assessment, gaps, notes.

## Stop conditions

Without a real session: `awaiting-human-review`.

## Handoff

`in-review` with genuine records; human reviewer required.
