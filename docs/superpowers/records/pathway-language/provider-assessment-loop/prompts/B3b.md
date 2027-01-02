# B3b — Evaluator support if required

Read [the specification](../SPEC.md), [execution protocol](../EXECUTE.md) and [tracker](../TRACKER.md) first. This file is the slice-specific executable prompt; the shared protocol is part of it.

**Kind:** conditional-code. **Requires:** B3a

## Problem statement

Given the accepted compiled representation, produce the minimum executable assessment semantics.

## Work

1. First confirm this slice is required; a compiler-only change need not force evaluator work. Document an evidence-backed skip where appropriate.
2. Implement accepted semantics in the existing evaluator, not a second engine. Preserve provenance, uncertainty, ownership and marker distinctions.
3. Run hand-derived cases for both examples, including conflict and independent Finding behavior.

## Acceptance

- Both examples use the same evaluator path with no diagnosis-specific conditions.
- New behavior is tested independently and existing conformance remains intact.
- Record exact acceptance IDs exercised (once assigned in A3; earlier slices cite source requirements), decisions used and checks not run. No unreviewed semantic changes.

## Output and stop

Write `artifacts/B3b.md` with the result, references, acceptance mapping, verification evidence and open decisions. Add code/example files only where this prompt authorizes them. Update the tracker to `in-review` after the artifact is ready.

**Excluded:** No response validation, orchestration or full Needs lifecycle.

Stop after this slice. Do not execute its successor or mark your own work accepted. Use the shared review protocol for the next handoff.
