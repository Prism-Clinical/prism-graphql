# AV-C5 — End-to-end verification and fault testing

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-C5
- **Kind:** implementation
- **Requires:** AV-C4, AV-C1
- **External gates:** none
- **Decisions gating this slice:** D-AV-05 (accept)
- **Decisions settled here:** none
- **Cases owned:** AVC-X05, AVC-X06

## Objective

Verify the whole path (guide example → page → report) on a local, non-live stack, including seeded faults that must surface, and record an agent dry run of the trial procedure (labelled as such, not usability evidence).

## Prerequisites

AV-C4 and AV-C1 accepted. D-AV-05 approved before acceptance.

## Required reading

All accepted C artifacts; `artifacts/AV-C1.md`; CASES rows for G-UI.

## Authorized inputs

Local stack only (dev ports; never the live pm2 processes).

## Authorized outputs

End-to-end scripts or checks in the admin repository (branch `feat/ppl-av-c5`) and/or `libs/pathway-language/src/__tests__/testing/e2e.test.ts`; `artifacts/AV-C5.md`; tracker row.

## Exclusions

No live deployment, no pm2 restart, no production data. No fixes to earlier slices (reopen them instead).

## Applicable decisions

D-AV-05 (accept gate); OD-8.

## Required work

1. Run one guide example end to end: pass.
2. Wrong expectation → visible mismatch (AVC-X05).
3. Wrong program whose affected outcome is omitted from expectations → `incomplete` or mismatch, never pass (AVC-X06).
4. Invalid program, invalid cases, stale results, execution failure end to end.
5. Agent dry run of the D-phase procedure; record friction only as engineering observations.

## Expected behavior

Every seeded fault is visible to the author on the page.

## Positive controls

Item 1.

## Negative controls

Items 2–4.

## Fault injection

Items 2–3 are the faults; plus one comparator fault from B7 injected into a local build to confirm the page shows it.

## Regression

All suites touched by B and C slices.

## Acceptance cases

AVC-X05, AVC-X06.

## Verification

Exact commands; local ports; both repositories' SHAs; `check-pack.py`.

## Required evidence

End-to-end outputs and screenshots; fault results; dry-run notes labelled agent dry run.

## Stop conditions

Stop and report a reopening for any earlier slice that fails here.

## Handoff

Commit; row `in-review`; stop.
