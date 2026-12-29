# AV-B1a — Lexer and source positions

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B1a
- **Kind:** implementation
- **Requires:** AV-A2a
- **External gates:** EXT-FOUNDATION (start)
- **Decisions gating this slice:** D-AV-02 (accept)
- **Decisions settled here:** none
- **Cases owned:** AVC-L07

## Objective

Implement the native PPL lexer exactly as specified in AV-A2a: tokens with exact source spans, and lexical diagnostics.

## Prerequisites

**Retired by the owner on 2026-12-29. Do not execute this prompt.** See [TRACKER.md § Current work](../TRACKER.md#current-work). The text below is kept as history.

AV-A2a accepted. D-AV-02 may still be open: B1a is the only slice allowed to proceed provisionally, because a lexer over A2a's token set is engineering that does not settle syntax. The artifact must state `Provisional on: D-AV-02`; the slice cannot be *accepted* until D-AV-02 is approved, and B1b/B1c cannot start until B1a is accepted.

## Required reading

`artifacts/AV-A2a.md` and `grammar.ebnf`; `libs/pathway-language/tsconfig.json`, `package.json`, an existing test file for conventions.

## Authorized inputs

The accepted grammar; the repository at the claim base.

## Authorized outputs

`libs/pathway-language/src/native/lexer.ts` (and `src/native/span.ts` if needed), `libs/pathway-language/src/__tests__/native/lexer.test.ts`, `artifacts/AV-B1a.md`, tracker row. Branch `feat/ppl-av-b1a`.

## Exclusions

No parser, lowering or exports from `src/index.ts`. No new runtime dependency. No edits to existing `src/` files.

## Applicable decisions

D-AV-02 (accept gate); R-SEM-5, R-SEM-7.

## Required work

1. Tokenize per A2a: identifiers, keywords, reserved words, strings with escapes, comments, punctuation; reject invalid characters.
2. Spans: file, start/end line and column per A2a's column rule.
3. Diagnostics: native lexical codes from A2a, with spans; size limit enforced before tokenizing.
4. Pure function, no I/O; deterministic.

## Expected behavior

Same input → same tokens and diagnostics. Each lexical error is reported once with an exact span.

## Positive controls

Tokenize every example in `artifacts/AV-A2a/examples/` with zero diagnostics; snapshot the token kinds.

## Negative controls

AVC-L07 inputs: unterminated string, invalid character, reserved word as identifier, invalid UTF-8, oversize input.

## Fault injection

Break column counting (off by one) and keyword recognition (treat one keyword as an identifier); show tests fail; revert.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-L07.

## Verification

`npm test --prefix libs/pathway-language -- native/lexer`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Test list mapped to A2a lexical rules; fault results; suite counts.

## Stop conditions

Stop with `awaiting-decision` if A2a is ambiguous for some input (raise an A2a clarification, do not choose).

## Handoff

Commit `feat: AV-B1a native PPL lexer`; row `in-review`; stop.
