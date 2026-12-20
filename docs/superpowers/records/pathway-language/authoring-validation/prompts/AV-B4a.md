# AV-B4a — Semantic-equivalence harness

Read [EXECUTE.md](../EXECUTE.md) first. It is part of this prompt.

- **Slice:** AV-B4a
- **Kind:** implementation
- **Requires:** AV-A2b
- **External gates:** none
- **Decisions gating this slice:** D-AV-01 (start)
- **Decisions settled here:** none
- **Cases owned:** AVC-S05

## Objective

Build a test-only harness that decides equivalence between two JSON program sources (historical vs lowered) by the A2b rule: canonical equality, digest equality, diagnostic equality on codes and pointers, and differential execution over given scenarios. Prove it can fail.

## Prerequisites

AV-A2b accepted; D-AV-01 approved. Does not need the parser: it compares JSON values.

## Required reading

`artifacts/AV-A2b.md` § equivalence rule; `src/identity.ts`, `src/assessment.ts` (digests); `src/__tests__/support/program-runner.ts`.

## Authorized inputs

Accepted A2b; existing programs and scenarios.

## Authorized outputs

`libs/pathway-language/src/__tests__/support/equivalence.ts`, `src/__tests__/native/equivalence-harness.test.ts`, `artifacts/AV-B4a.md`, tracker row. Branch `feat/ppl-av-b4a`.

## Exclusions

Test-only code; nothing exported from `src/index.ts`. No native translations (B4b).

## Applicable decisions

D-AV-01 (start gate); R-SEM-1.

## Required work

1. Canonical comparison (RFC 8785 via the existing `canonicalize` dependency) with a structured difference report.
2. Digest comparison: every query's Need contract digest; assessment descriptor digests.
3. Compile comparison in normal and preview modes (outcome, codes, pointers, markers).
4. Differential execution: given scenarios, compare evidence, causes, decisions, Findings, Recommendations and provenance IDs.

## Expected behavior

Equal inputs → equivalent; any seeded semantic difference → non-equivalent with a precise difference.

## Positive controls

Each existing program compared with an independently re-serialized copy (different key order and whitespace) → equivalent.

## Negative controls

Programs differing only in a citation quote → canonical difference reported, while outcomes are equal (shows the harness reports both levels).

## Fault injection

AVC-S05 seeded faults (changed enum value, dropped exclusion, changed admissibility rule); a harness variant ignoring Recommendations must be caught by a test.

## Regression

`npm ci --prefix libs/pathway-language && npm run typecheck --prefix libs/pathway-language && npm test --prefix libs/pathway-language`. Every pre-existing test still passes, and no pre-existing test or fixture file is modified. Record the before and after counts.

## Acceptance cases

AVC-S05.

## Verification

`npm test --prefix libs/pathway-language -- native/equivalence-harness`; full suite; `check-pack.py`; `git diff --check`.

## Required evidence

Harness API; fault matrix with outcomes; suite counts.

## Stop conditions

Stop with `awaiting-decision` if two programs are canonically different yet A2b's rule would call them equivalent (the rule needs owner review).

## Handoff

Commit `test: AV-B4a semantic-equivalence harness`; row `in-review`; stop.
