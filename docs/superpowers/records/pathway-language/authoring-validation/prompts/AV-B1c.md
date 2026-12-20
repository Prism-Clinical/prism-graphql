# AV-B1c — Declaration and program parser

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B1c
- **Kind:** implementation
- **Requires:** AV-B1b
- **External gates:** none
- **Decisions gating this slice:** D-AV-02 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-L08, AVC-L09

## Objective

Parse a whole native PPL file (header, package, source references, value sets, applicability and every declaration kind) into a source-aware program tree.

## Prerequisites

AV-B1b accepted. D-AV-02 approved: this slice depends on the grammar, so it does not start on an unapproved syntax (DECISIONS.md § D-AV-02).

## Required reading

`artifacts/AV-A2a.md` (declarations, header, versioning); `src/native/syntax.ts`, `parse-expression.ts`.

## Authorized inputs

Accepted lexer, expression parser and grammar.

## Authorized outputs

`libs/pathway-language/src/native/parse-program.ts`, additions to `src/native/syntax.ts`, `src/__tests__/native/parse-program.test.ts`, `artifacts/AV-B1c.md`, tracker row. Branch `feat/ppl-av-b1c`.

## Exclusions

No lowering, compilation or public exports. Semantic checks the compiler already performs (undefined references, types, cycles) are **not** duplicated here: they belong to the compiler and are mapped in B3. Only syntactic and declaration-structure checks.

## Applicable decisions

D-AV-02 (start gate; grammar-dependent work never proceeds on an unapproved syntax); R-SEM-2, R-SEM-7.

## Required work

1. Header and version check before declarations (AVC-L08).
2. Every declaration production; required and optional clauses per A2a.
3. Declaration-level diagnostics: unknown keyword, duplicate ID (if A2a assigns this to the parser), missing required clause (AVC-L09).
4. Program tree retains comments only if A2a says so; they never reach lowering.

## Expected behavior

A2a's full examples parse to trees with correct spans; structural errors are reported at the declaration's span.

## Positive controls

Parse all A1/A2a full-program examples.

## Negative controls

AVC-L08, AVC-L09 inputs.

## Fault injection

Disable the version check; disable one required-clause check; show tests fail; revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-L08, AVC-L09.

## Verification

`npm test --prefix libs/pathway-language -- native/parse-program`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Declaration coverage table; fault results; suite counts.

## Stop conditions

As B1a. Stop and report if a check seems to duplicate compiler semantics.

## Handoff

Commit `feat: AV-B1c native PPL program parser`; row `in-review`; stop.
