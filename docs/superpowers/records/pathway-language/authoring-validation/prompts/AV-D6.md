# AV-D6 — Readiness assessment and next development recommendations

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-D6
- **Kind:** specification
- **Requires:** AV-D5
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-09
- **Cases owned:** AVC-H08

## Objective

Assess readiness of native PPL authoring and testing per evidence class, recommend next development, and propose the JSON-authoring deprecation decision (D-AV-09) with evidence.

## Prerequisites

AV-D5 accepted.

## Required reading

All accepted AV artifacts and reviews; [SPEC.md § 5](../SPEC.md#5-evidence-classes); [ROADMAP.md § Migration gates](../ROADMAP.md#migration-and-readiness-gates); D-AV-09.

## Authorized inputs

Accepted records.

## Authorized outputs

`artifacts/AV-D6.md`, the D-AV-09 row and log entry (never `approved`), tracker row.

## Exclusions

No clinical-validity or production-readiness claim. No production-migration plan beyond naming it as a separate gated workstream.

## Applicable decisions

OD-3, OD-7, OD-8; D-AV-09 (proposed here).

## Required work

1. Conclusions table by evidence class E1–E7 (AVC-H08).
2. Status of G-EQUIV, G-AUTHOR, G-UI, G-TRIAL.
3. Prioritized next work from D5.
4. D-AV-09 proposal: whether G-DEPRECATE conditions are met.

## Expected behavior

The owner can decide on deprecation and next work from this artifact.

## Positive controls

Every conclusion cites an accepted artifact.

## Negative controls

No conclusion in E5–E7 cites only agent work.

## Fault injection

Not applicable.

## Regression

None.

## Acceptance cases

AVC-H08.

## Verification

`check-pack.py`; `git diff --check`.

## Required evidence

Conclusions table; gate status; recommendations; D-AV-09 proposal.

## Stop conditions

Stop with `awaiting-decision` for D-AV-09.

## Handoff

Commit `docs: AV-D6 readiness assessment`; row `in-review`; stop.
