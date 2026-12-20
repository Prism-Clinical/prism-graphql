# AV-D1 — Trial design, unseen plan selection and exposure controls

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-D1
- **Kind:** specification
- **Requires:** AV-A4
- **External gates:** EXT-K1B8 (accept)
- **Decisions gating this slice:** D-AV-10 (accept)
- **Decisions settled here:** D-AV-07
- **Cases owned:** AVC-H06

## Objective

Design the independent author-validation trial: protocol, roles, materials, recording, common-mode controls, and the procedure for selecting a care plan that has not informed the language, extraction, fixtures or demonstrations. Present participant and plan choices to the owner (D-AV-07).

## Prerequisites

AV-A4 accepted. Acceptance also needs EXT-K1B8 satisfied (final corpus inventory) and D-AV-10 approved.

## Required reading

[SPEC.md](../SPEC.md) §§ 2.5, 4, 5; `artifacts/AV-A3.md`, `artifacts/AV-A4.md`; PAL `prompts/C3.md` and `artifacts/C3/` (as a separate prior exercise; read only); `corpus/manifest.json`; Composition `corpus-classification.json` and K1b inventory at the pinned commit.

## Authorized inputs

Repository; Composition by pinned commit.

## Authorized outputs

`artifacts/AV-D1.md`, `artifacts/AV-D1/` (participant instructions, facilitator script, disclosure form, recording templates), the D-AV-07 row and log entry (never `approved`), tracker row.

## Exclusions

Do not select, read or circulate the trial care plan's content in this repository before D-AV-07 is approved; record only the selection procedure and the exposure check. Do not modify PAL C3. No human session.

## Applicable decisions

OD-9; R-TRIAL-1…3; D-AV-10 (accept gate). Settles (proposes) D-AV-07.

## Required work

1. Roles: author, facilitator (observes, does not assist), optional second clinician (sample review of source→expectation mappings or held-out cases), owner.
2. Procedure: D2 authorship order (source → cases → prediction drafts → designated baseline locked before PPL authorship begins (Q₀, [SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting)) → PPL → submission binding, stage 2, before any execution); the participant instructions state what counts as authorship and what is preparation; D3 submission and runs; D4 assessment; D5 classification; time limits; what assistance is allowed and how it is logged.
3. Recording: revisions by kind (SPEC § 6.9), fingerprints, ordering evidence (git ancestry and binding records, not timestamps alone), assistance log, disclosure of prior exposure; category B and C revisions excluded from original independent accuracy; the disclosure form and facilitator record that decide independence status (`verified`, `not-independent`, `unverified`).
4. Unseen-plan procedure: who selects (not the author, not an implementer of A–C); the exposure check against the corpus manifest, K1b inventory, fixtures, PAL artifacts, guide examples and accepted demonstrations (AVC-H06).
5. Common-mode controls chosen from SPEC § 4.3, with their limits.
6. Success and failure criteria per evidence class, with no clinical-validity claim.

## Expected behavior

A facilitator can run D2–D5 from the materials alone, and a reviewer can verify independence from the records.

## Positive controls

An agent walkthrough of the materials (labelled agent dry run) finds every step executable.

## Negative controls

The protocol states what invalidates a session (assistance on meaning, viewing actuals before committing expectations, prior exposure to the plan).

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-H06.

## Verification

`check-pack.py`; `git diff --check`.

## Required evidence

Protocol, materials, exposure-check procedure, D-AV-07 proposal.

## Stop conditions

Submit `in-review`. Acceptance waits for EXT-K1B8 and D-AV-10.

## Handoff

Commit `docs: AV-D1 trial design`; row `in-review`; stop.
