# AV-B3 — Source-aware diagnostics

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B3
- **Kind:** implementation
- **Requires:** AV-B2
- **External gates:** none
- **Decisions gating this slice:** none
- **Decisions settled here:** none
- **Cases owned:** AVC-L02, AVC-L06, AVC-L10, AVC-L13

## Objective

Map every compiler diagnostic on a native program to a source span through the source map, combine with lexical/parse diagnostics in one ordered list, and add a source-located diagnostic printer usable by the runner and the UI.

## Prerequisites

AV-B2 accepted.

## Required reading

`artifacts/AV-A2b.md` (diagnostic model, `unmapped` rule); `src/compile/types.ts` (codes); `src/native/*`.

## Authorized inputs

Accepted lowering and spec.

## Authorized outputs

`libs/pathway-language/src/native/diagnostics.ts`, `src/__tests__/native/diagnostics.test.ts`, changes inside `src/native/compile-native.ts`, `artifacts/AV-B3.md`, tracker row. Branch `feat/ppl-av-b3`.

## Exclusions

No compiler change. No new compiler diagnostic codes. No suggested-fix application (R-IND-3).

## Applicable decisions

R-SEM-5, R-SEM-6, R-IND-3.

## Required work

0. Diagnostics never modify the program; no API applies a fix (AVC-L13, R-IND-3).
1. Re-locate each compiler diagnostic: pointer → span; nearest ancestor pointer fallback flagged `unmapped`.
2. Merge and order per A2b.
3. Printer: `file:line:col  CODE  message` plus a source excerpt with a caret range.

## Expected behavior

Every compiler diagnostic code reachable from native source is reported with a span; none is dropped.

## Positive controls

For each reachable compiler code, a native program that triggers it, with the expected span (AVC-L02, AVC-L06).

## Negative controls

A valid program yields zero diagnostics.

## Fault injection

Delete one source-map entry (AVC-L10 must still report, flagged `unmapped`); break the ordering; revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-L02, AVC-L06, AVC-L10, AVC-L13.

## Verification

`npm test --prefix libs/pathway-language -- native/diagnostics`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Code-to-test table; printer output samples; fault results; suite counts.

## Stop conditions

Stop and ask for B2 to be reopened if the source map is missing entries by design.

## Handoff

Commit `feat: AV-B3 source-located diagnostics`; row `in-review`; stop.
