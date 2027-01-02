# B3a — Compiler support if required

Read [the specification](../SPEC.md), [execution protocol](../EXECUTE.md) and [tracker](../TRACKER.md) first. This file is the slice-specific executable prompt; the shared protocol is part of it.

**Kind:** conditional-code. **Requires:** B2b

## Problem statement

Given the accepted authored/model contract, produce validated compiled representation for both examples.

## Work

1. First confirm A4 requires this slice. Otherwise record a reviewed skip with code/example evidence.
2. Implement only the accepted construct/model representation, types, diagnostics and dependency representation.
3. Reject unknown/unsupported fields and constructs; preserve immutable authentic package ownership. Add normal/preview cases without inventing hole semantics.

## Acceptance

- Positive authored examples compile to independently specified structures.
- Invalid types/references and unsupported forms give precise diagnostics; existing examples remain unchanged.
- Record exact acceptance IDs exercised (once assigned in A3; earlier slices cite source requirements), decisions used and checks not run. No unreviewed semantic changes.

## Output and stop

Write `artifacts/B3a.md` with the result, references, acceptance mapping, verification evidence and open decisions. Add code/example files only where this prompt authorizes them. Update the tracker to `in-review` after the artifact is ready.

**Excluded:** No evaluator, response processing, or unrelated language features.

Stop after this slice. Do not execute its successor or mark your own work accepted. Use the shared review protocol for the next handoff.
