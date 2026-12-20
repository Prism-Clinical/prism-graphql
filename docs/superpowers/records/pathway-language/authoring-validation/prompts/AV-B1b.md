# AV-B1b — Expression parser

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B1b
- **Kind:** implementation
- **Requires:** AV-B1a
- **External gates:** none
- **Decisions gating this slice:** D-AV-02 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-L03

## Objective

Parse native PPL expressions (program-position and contract-position forms per AV-A2a) into a source-aware syntax tree, with the grammar's ambiguity rules enforced.

## Prerequisites

AV-B1a accepted. D-AV-02 approved: this slice depends on the grammar, so it does not start on an unapproved syntax (DECISIONS.md § D-AV-02).

## Required reading

`artifacts/AV-A2a.md` (expressions, ambiguity rules); `src/native/lexer.ts`.

## Authorized inputs

Accepted lexer and grammar.

## Authorized outputs

`libs/pathway-language/src/native/syntax.ts` (tree types with spans), `src/native/parse-expression.ts`, `src/__tests__/native/parse-expression.test.ts`, `artifacts/AV-B1b.md`, tracker row. Branch `feat/ppl-av-b1b`.

## Exclusions

No declaration parsing, lowering or public exports. No edits to the lexer except bug fixes recorded as such (if the lexer has a defect, stop and ask for B1a to be reopened).

## Applicable decisions

D-AV-02 (start gate; grammar-dependent work never proceeds on an unapproved syntax); R-SEM-3, R-SEM-6.

## Required work

1. Recursive-descent (or equivalent) parser for every expression production.
2. Each node carries its span.
3. Ambiguity rules from A2a produce diagnostics naming the rule; no "best guess".
4. Error recovery only as A2a specifies (if unspecified: stop at the first error in the expression).

## Expected behavior

Every expression production parses; every A2a rejection example is rejected with its rule.

## Positive controls

All expression examples in A2a parse; spans cover exactly the source text.

## Negative controls

AVC-L03 pair, plus every A2a rejection example that concerns expressions.

## Fault injection

Remove one ambiguity check; show AVC-L03 fails. Swap operand order in `all` tree construction; show a span/structure test fails. Revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-L03.

## Verification

`npm test --prefix libs/pathway-language -- native/parse-expression`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Production coverage table; fault results; suite counts.

## Stop conditions

As B1a.

## Handoff

Commit `feat: AV-B1b native PPL expression parser`; row `in-review`; stop.
