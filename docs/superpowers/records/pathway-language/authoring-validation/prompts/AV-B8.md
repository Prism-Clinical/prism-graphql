# AV-B8 — Explanations, provenance and report rendering

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B8
- **Kind:** implementation
- **Requires:** AV-B7
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-U02, AVC-U03, AVC-U04, AVC-R04

## Objective

Render the comparison report and actual results into an author-readable form (plain text and a structured view model the UI will use), with explanations drawn only from the evaluator's own traces: evidence IDs, causes, and declaration locations as supplied. AVC-R04 covers rendering from existing traces; verifying native spans against the native compiler is AV-B10 (AVC-R05).

## Prerequisites

AV-B7 accepted.

## Required reading

`artifacts/AV-A4.md` (report format), `artifacts/AV-A5b.md` if accepted (state labels); `src/execute/types.ts` (trace shape); `src/native/diagnostics.ts` if B3 is accepted.

## Authorized inputs

Accepted B7 outputs.

## Authorized outputs

`libs/pathway-language/src/testing/render.ts`, `src/__tests__/testing/render.test.ts`, an optional `--format text` flag on the B7 CLI, `artifacts/AV-B8.md`, tracker row. Branch `feat/ppl-av-b8`.

## Exclusions

No new explanation logic that infers clinical meaning. No natural-language generation by a model. Explanations only restate trace content.

## Applicable decisions

R-TEST-6, R-UI-2; R-IND-6.

## Required work

1. View model: submission identities; per case verdict, Recommendations first, then Findings, predicates and queries; causes; supporting/refuting IDs; spans.
2. Distinct presentation of conflict (AVC-U02), insufficient coverage (AVC-U03), authoring hole versus patient uncertainty (AVC-U04).
3. Explanation references checked against the trace (AVC-R04).

## Expected behavior

Every rendered statement can be traced to a field of the actual results or report.

## Positive controls

Render each B7 test report; snapshot text.

## Negative controls

A preview run with holes renders "authoring incomplete", never an uncertainty cause.

## Fault injection

Swap supporting and refuting IDs in the renderer; render a hole as `Missing`; show tests fail. Revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-U02, AVC-U03, AVC-U04, AVC-R04.

## Verification

`npm test --prefix libs/pathway-language -- testing/render`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

View-model schema; rendered samples; fault results; suite counts.

## Stop conditions

Stop and ask for B7 to be reopened if the report lacks data needed for an explanation.

## Handoff

Commit `feat: AV-B8 report rendering`; row `in-review`; stop.
