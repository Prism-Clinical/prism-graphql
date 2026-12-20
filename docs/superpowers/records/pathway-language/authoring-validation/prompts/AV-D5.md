# AV-D5 — Discrepancy classification and prioritized findings

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-D5
- **Kind:** human
- **Requires:** AV-D4
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-H07

## Objective

Classify every discrepancy found in D3–D4 as authoring error, language limitation, engine defect, ambiguous source requirement or presentation problem, and prioritize the findings. The author makes the classification; an engineer may supply technical facts (for example, a reproduction showing an engine defect), labelled as such.

## Prerequisites

AV-D4 accepted.

## Required reading

D2–D4 records.

## Authorized inputs

D2–D4 records; engineering reproductions where needed.

## Authorized outputs

`artifacts/AV-D5.md` (classification table, priorities, reproductions), tracker row.

## Exclusions

No fixes. No reclassification by an agent. No clinical-validity conclusions.

## Applicable decisions

R-IND-6.

## Required work

1. Table: discrepancy, evidence, the measure it belongs to (original, after-correction or revised, [SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting)), author classification, engineering facts, priority (AVC-H07). A discrepancy resolved only by a category B or C revision stays listed under the original measure.
2. For each engine defect: minimal reproduction, and the slice that should be reopened.
3. For each language limitation: link to A6 status (gap-recorded or new).

## Expected behavior

Every discrepancy has one classification by the author.

## Positive controls

Discrepancy count equals mismatches plus author-reported issues from D3–D4.

## Negative controls

An unclassified discrepancy blocks acceptance.

## Fault injection

Not applicable.

## Regression

None.

## Acceptance cases

AVC-H07.

## Verification

Reviewer cross-checks counts.

## Required evidence

Classification table; reproductions.

## Stop conditions

Without the author: `awaiting-human-review`.

## Handoff

`in-review`; human reviewer required.
