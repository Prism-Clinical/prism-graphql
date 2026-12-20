# AV-B2 — Lowering into the compiler input

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B2
- **Kind:** implementation
- **Requires:** AV-B1c, AV-A2b
- **External gates:** none
- **Decisions gating this slice:** D-AV-01 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-L01, AVC-L04, AVC-L05

## Objective

Lower the native program tree into the JSON source value the existing compiler accepts, emit the source map, and expose `experimentalCompileNative` / `experimentalCompileNativePreview` that call the **existing** `compile` / `compilePreview`.

## Prerequisites

AV-B1c and AV-A2b accepted; D-AV-01 approved.

## Required reading

`artifacts/AV-A2b.md` (lowering table, source map, identity); `src/compile/compile.ts` entry points; `src/native/*`.

## Authorized inputs

Accepted parser and lowering spec.

## Authorized outputs

`libs/pathway-language/src/native/lower.ts`, `src/native/compile-native.ts`, one delimited export block in `src/index.ts`, `src/__tests__/native/lower.test.ts`, `artifacts/AV-B2.md`, tracker row. Branch `feat/ppl-av-b2`.

## Exclusions

No change to `src/compile/**`, `src/execute/**` or `s1`–`s7`. No diagnostic mapping beyond passing compiler diagnostics through unchanged (B3 maps them). No new compiler construct.

## Applicable decisions

D-AV-01 (start gate); R-SEM-1, R-SEM-2, R-SEM-3, R-SEM-8.

## Required work

1. Lowering per A2a/A2b tables; source map from JSON Pointer to span.
2. Native compile entry points returning the existing result plus the source map and source fingerprint.
3. Unsupported constructs reach the compiler (or a parse error) and are reported; never dropped (AVC-L04).
4. Holes lower to the existing hole JSON (AVC-L05).

## Expected behavior

A native program compiles to a package the existing executor accepts; its lowered JSON is exactly what A2b specifies.

## Positive controls

Native schematic program: compile and execute on `libs/pathway-language/try/scenarios/` scenarios, output identical to the JSON program's output (AVC-L01).

## Negative controls

Native GERD program: normal compile fails with three `UNRESOLVED_AUTHORING_HOLE`; preview `Blocked` (AVC-L05). Unsupported-construct inputs per AVC-L04.

## Fault injection

A lowering variant that silently omits one exclusion; a variant that drops an unsupported node. Show tests catch both; revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-L01, AVC-L04, AVC-L05.

## Verification

`npm test --prefix libs/pathway-language -- native/lower`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Lowering coverage table; execution comparison; fault results; suite counts.

## Stop conditions

Stop with `awaiting-decision` if lowering needs a compiler change.

## Handoff

Commit `feat: AV-B2 native PPL lowering`; row `in-review`; stop.
