# AV-B4b — Native translations of accepted programs and equivalence run

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B4b
- **Kind:** implementation
- **Requires:** AV-B4a, AV-B3
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-S01, AVC-S02, AVC-S03, AVC-S04, AVC-S06, AVC-S07

## Objective

Hand-write native translations of every accepted JSON program in scope and prove each equivalent to its historical source with the B4a harness. This is migration evidence (E3), not author validation.

## Prerequisites

AV-B4a and AV-B3 accepted.

## Required reading

`artifacts/AV-A0.md` § program inventory; `artifacts/AV-A2b.md`; the harness; `programs/README.md`; PAL artifacts containing programs (read only).

## Authorized inputs

Existing `*.ppl.json` programs, scenarios and examples (read only).

## Authorized outputs

`libs/pathway-language/src/__tests__/native/fixtures/<name>.ppl` (one per program), `src/__tests__/native/equivalence.test.ts`, `artifacts/AV-B4b.md` and `artifacts/AV-B4b/predictions.json`, tracker row. Branch `feat/ppl-av-b4b`.

## Exclusions

No change to any historical program, fixture, example or PAL artifact. No automatic converter shipped as a product feature (a throwaway script may help drafting, but each translation is reviewed by hand and the artifact says so). JSON input stays.

## Applicable decisions

R-SEM-1, R-PROD-3; G-EQUIV definition in [ROADMAP.md](../ROADMAP.md#migration-and-readiness-gates).

## Required work

1. One native translation per in-scope program (the 15 `*.ppl.json` files AV-A0 lists, unless A0 finds otherwise).
2. Equivalence for each: canonical lowering equality (AVC-S01), digests (AVC-S04), preview equality (AVC-S06), differential execution over every existing scenario/example for it (AVC-S07). Examples defined as JSON Patches over a base program are applied to the lowered base.
3. Invariance edits: comments, whitespace, independent declaration order (AVC-S03).
4. Predicted change: one meaningful condition edit per two programs, with predictions committed before running (AVC-S02).

## Expected behavior

G-EQUIV met: every in-scope program equivalent by every A2b criterion.

## Positive controls

The equivalence table.

## Negative controls

The AVC-S02 edits produce exactly the predicted differences and no others.

## Fault injection

Introduce one wrong translation (e.g. swapped establishes/refutes); show the harness reports it; revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts. Also run `programs/check.py` and `conformance/explicit-assertion-v0/validate.py` unchanged.

## Acceptance cases

AVC-S01, AVC-S02, AVC-S03, AVC-S04, AVC-S06, AVC-S07.

## Verification

`npm test --prefix libs/pathway-language -- native/equivalence`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Per-program table (canonical, digests, preview, execution); predictions commit; fault result; suite counts.

## Stop conditions

Stop with `awaiting-decision` if a program cannot be translated without new syntax (record the gap; this blocks G-EQUIV for that program and needs an A2a amendment).

## Handoff

Commit `test: AV-B4b native equivalence of accepted programs`; row `in-review`; stop.
