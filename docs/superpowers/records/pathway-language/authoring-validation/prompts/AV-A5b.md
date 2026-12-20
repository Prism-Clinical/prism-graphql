# AV-A5b — Testing experience specification

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A5b
- **Kind:** specification
- **Requires:** AV-A4, AV-A5a
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-06
- **Cases owned:** AVC-P06

## Objective

Specify the four-step page (Import, Validate, Execute, Review): screen states, what is shown per state, stale-result invalidation, report download and retention.

## Prerequisites

AV-A4 and AV-A5a accepted.

## Required reading

[SPEC.md](../SPEC.md) § 7; `artifacts/AV-A4.md` (verdicts and report format); `artifacts/AV-A5a.md`; admin UI `src/app/encounter/page.tsx`, `src/components/editor/JsonEditor.tsx` (marker pattern), `src/components/dashboard/UploadPathwayButton.tsx`.

## Authorized inputs

Both repositories read-only.

## Authorized outputs

`artifacts/AV-A5b.md` (with optional low-fidelity wireframes as text or images under `artifacts/AV-A5b/`), the D-AV-06 row and log entry (never `approved`), tracker row.

## Exclusions

No code. No editor beyond read-only source display with diagnostic markers. No AI features. No clinical workflow changes.

## Applicable decisions

OD-9, OD-10; R-UI-1…R-UI-3; D-AV-04/05 as proposed. Settles (proposes) D-AV-06.

## Required work

1. State machine for a submission: empty → imported → validated / invalid → executed / failed → reviewed; transitions on any input change (results invalidated).
2. The eight distinguished states of SPEC § 7, each with label text, visual treatment and the data shown.
3. Review screen: Recommendations first; per case expected vs actual; unresolved causes; supporting/refuting evidence IDs; source spans; mismatches and untested fields; submission fingerprints always visible.
4. Accessibility basics (keyboard navigation, no colour-only distinctions).
5. Retention options (D-AV-06) and the report download format (the A4 report plus inputs).
6. Error copy written for a physician, not an engineer, for the ten most likely errors.

## Expected behavior

An implementer can build the page without inventing states, and no state can display a passed result for an invalid, stale or incomplete submission.

## Positive controls

Walk two A4 worked examples (one pass, one mismatch) through the state machine.

## Negative controls

Walk an invalid program, a stale result after editing cases, and an incomplete expectation set through the state machine and show none reaches "passed".

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-P06.

## Verification

`check-pack.py`; `git diff --check`.

## Required evidence

State machine, state table, review layout, error copy, retention options.

## Stop conditions

Stop with `awaiting-decision` if a display requirement needs data the A4 report does not contain (raise an A4 reopening instead of adding data here).

## Handoff

Commit `docs: AV-A5b testing experience specification`; row `in-review`; stop.
