# AV-D2 — Independent authorship of source, cases, expectations and PPL

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-D2
- **Kind:** human
- **Requires:** AV-D1, AV-C1
- **External gates:** none
- **Decisions gating this slice:** D-AV-07 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-H02, AVC-H05, AVC-H09

## Objective

The physician author independently writes the original source (or takes the selected plan as source), synthetic cases, expected outcomes (committed before any execution), and the native PPL program, using only the published guide.

## Prerequisites

AV-D1 and AV-C1 accepted; D-AV-07 approved (participants and plan).

## Required reading

For the facilitator: `artifacts/AV-D1/` materials. For the author: only the guide (`libs/pathway-language/docs/authoring/`) and the participant instructions.

## Authorized inputs

The selected plan; the guide; the page or CLI for compilation only (no execution against cases until expectations are committed).

## Authorized outputs

`artifacts/AV-D2.md` (facilitator record), `artifacts/AV-D2/` (the author's source, cases, expectations, PPL revisions, disclosure, assistance log), tracker row.

## Exclusions

No agent or implementer writes, corrects or interprets any of the author's files. Compilation feedback is allowed (it is part of the product); execution against cases is not, until expectations are committed. No fabricated observations.

## Applicable decisions

D-AV-07 (start gate); OD-9; R-TRIAL-2, R-TRIAL-3.

## Required work

1. The author may save prediction drafts, then designates and locks one baseline before beginning PPL authorship (Q₀ as defined in [SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting)); submission binding (stage 2) before any execution (AVC-H02). Predictions changed after Q₀ are recorded as category B revisions, never as the baseline.
1a. Disclosure of any PPL authorship for this source before the lock, and a facilitator record of whether the lock preceded program work (AVC-H09).
2. Disclosure of prior exposure and any assistance (AVC-H05).
3. Facilitator log of time and questions asked, and the answers (which must not be about meaning).

## Expected behavior

The record shows the order of events and that the work is the author's.

## Positive controls

Git ancestry and fingerprints show the commitment precedes the first program commit and the binding precedes the first execution; timestamps are supporting only.

## Negative controls

Any execution before the binding, or any baseline locked after Q₀, is recorded as a protocol deviation; the independence status is then `not-independent` or `unverified`, never `verified`.

## Fault injection

Not applicable: human session.

## Regression

None.

## Acceptance cases

AVC-H02, AVC-H05, AVC-H09.

## Verification

Commit order (`git log --format='%H %cI %s' -- artifacts/AV-D2/`); fingerprints recomputed by the reviewer.

## Required evidence

Author files, disclosure, facilitator log.

## Stop conditions

Without a real author session: prepare materials, set `awaiting-human-review`, stop. Never simulate the author.

## Handoff

`in-review` once genuine records exist; acceptance requires a human reviewer (REVIEW § 5).
