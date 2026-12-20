# AV-C1 — Native PPL authoring guide and reference

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-C1
- **Kind:** specification
- **Requires:** AV-A6, AV-B10
- **External gates:** none
- **Decisions gating this slice:** D-AV-02 (start), D-AV-10 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-P08

## Objective

Write the guide and reference a physician uses to translate a care plan into native PPL and to write cases and expectations, covering exactly the approved author-facing scope, with every example verified by script.

## Prerequisites

AV-A6 and AV-B10 accepted (B10 implies B4b and the native testing pipeline); D-AV-02 and D-AV-10 approved.

## Required reading

Accepted A1, A2a, A2b, A3, A4, A6, B3, B4b, B9 and B10 artifacts; approved decisions.

## Authorized inputs

The accepted language, the approved scope, the native fixtures from B4b.

## Authorized outputs

`libs/pathway-language/docs/authoring/` (guide, reference, examples as `.ppl` files and case/expectation files), `libs/pathway-language/src/__tests__/native/guide-examples.test.ts`, `artifacts/AV-C1.md`, tracker row. Branch `feat/ppl-av-c1`.

## Exclusions

No examples drawn from the care plan selected for the trial (D1), and no example that would reveal it. No capability outside D-AV-10. No clinical advice: examples are labelled synthetic and nonclinical unless an accepted program already carries a different label.

## Applicable decisions

D-AV-02, D-AV-10 (start gates); R-UI-4; R-SEM-4.

## Required work

1. Tutorial from a short English plan to a compiled program and a passing test.
2. Reference: every production, with syntax, meaning, an example and common diagnostics.
3. Cases and predictions: how to draft predictions and lock the baseline before beginning PPL authorship ([SPEC.md § 6.10](../SPEC.md#610-prediction-eligibility-and-accuracy-accounting)), how to bind them to the program (stage 2, explicit mappings), scopes, revisions, and how to read a report.
4. Limitations from A6 in author terms.
5. Diagnostic catalogue: each code, what it means, how to fix it.
6. Script test compiling every example (or checking its documented diagnostic).

## Expected behavior

An author can find how to write each supported construct, and learns what cannot be expressed.

## Positive controls

Script output: every example compiles or yields its documented diagnostic.

## Negative controls

Each limitation in the guide has an example showing the diagnostic an author would see.

## Fault injection

Break one example in a copy; show the script test fails. Revert.

## Regression

`npm test --prefix libs/pathway-language` passes with the added test; nothing else changes.

## Acceptance cases

AVC-P08.

## Verification

`npm test --prefix libs/pathway-language -- native/guide-examples`; `check-pack.py`; `git diff --check`.

## Required evidence

Production-to-section table; script output; fault result.

## Stop conditions

Stop with `awaiting-decision` if a construct cannot be explained without exposing JSON internals (that is a language usability gap to record).

## Handoff

Commit `docs: AV-C1 native PPL authoring guide`; row `in-review`; stop.
