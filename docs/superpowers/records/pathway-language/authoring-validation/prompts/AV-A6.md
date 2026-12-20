# AV-A6 — Reconciliation with the K1c capability matrix

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-A6
- **Kind:** specification
- **Requires:** AV-A2b, AV-A4
- **External gates:** EXT-K1C (start)
- **Decisions gating this slice:** none
- **Decisions settled here:** D-AV-10
- **Cases owned:** AVC-P07

## Objective

At the reconciliation checkpoint, map Composition's accepted capability matrix onto the AV language and testing scope, and propose the author-facing scope for the guide and the trial (D-AV-10).

## Prerequisites

AV-A2b and AV-A4 accepted. EXT-K1C `satisfied` in [DEPENDENCIES.md](../DEPENDENCIES.md): K1c accepted in the Composition tracker, with the accepted commit recorded.

## Required reading

At the K1c accepted commit, by `git show`: `composition/artifacts/K1c.md`, `composition/artifacts/K1/matrix.md`, `composition/prompts/K1c.md`, `composition/CASES.md` (K-015, K-016), `composition/prompts/K9.md` (K-110). Locally: `artifacts/AV-A2a.md`, `artifacts/AV-A2b.md`, `artifacts/AV-A4.md`.

## Authorized inputs

Composition by pinned commit only; this repository.

## Authorized outputs

`artifacts/AV-A6.md`, the D-AV-10 row and log entry (never `approved`), tracker row.

## Exclusions

No edits to Composition files. No new pattern extraction or capability classification (that is K1c's). No grammar for unsupported constructs. No completeness claim beyond K1c's evidence.

## Applicable decisions

OD-6, R-SEM-3, R-SEM-4. Settles (proposes) D-AV-10.

## Required work

1. For each K1c pattern: K1c classification (with row reference), AV status (`in-language`, `gap-recorded`, `deferred-to-Composition`), and the grammar production or diagnostic that applies.
2. Patterns K1c marks `supported` that A2a lacks: list as A2a amendment candidates (amendment needs reopening A2a and owner approval).
3. Patterns `partial`/`unsupported`/`unknown`: confirm the language rejects them visibly; record author-facing wording for the guide's limitations section.
4. Testing impact: any outcome type the A3/A4 contracts cannot express.
5. Statement for Composition K9 (K-110): AV is the authoring-validation workstream; K9 should reference it rather than restart it.
6. Proposed author-facing scope (D-AV-10).

## Expected behavior

The guide (C1) and trial (D1) can state exactly what authors can and cannot express, traceable to K1c evidence.

## Positive controls

Spot-check three `supported` patterns by writing them in native syntax per A2a and lowering by hand per A2b.

## Negative controls

Spot-check three `unsupported` patterns and show the diagnostic an author would get.

## Fault injection

Not applicable: specification slice.

## Regression

None.

## Acceptance cases

AVC-P07.

## Verification

`check-pack.py`; `git diff --check`; record the Composition commit read.

## Required evidence

Mapping table, amendment candidates, limitations wording, K9 statement, D-AV-10 proposal.

## Stop conditions

Stop and report if K1c is not accepted (do not claim this slice). Stop with `awaiting-decision` if a `supported` pattern needs an A2a amendment before C1 can proceed.

## Handoff

Commit `docs: AV-A6 K1c reconciliation`; row `in-review`; stop.
