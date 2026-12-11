# B2b — Evidence representation and next-input contract

Read [the specification](../SPEC.md), [execution protocol](../EXECUTE.md) and [tracker](../TRACKER.md) first. This file is the slice-specific executable prompt; the shared protocol is part of it.

**Kind:** contract. **Requires:** B2a

## Problem statement

Given the response contract and existing evidence model, produce an exact evidence mapping and bounded update specification.

## Work

1. Classify the response under Stage A §9.1 and F05.1.a: distinguish scoped attestation, resulting observation and correction. Record required owner decisions. Name A3’s accepted source and coverage decisions; do not implement a provisional alternative.
2. Specify how validated answers map to existing typed evidence, including identity, assertion, actor/provenance and source. If the demo model is insufficient, document the smallest model change and feed B3a/B3b; do not disguise clinical data as demo facts.
3. Define evidence append and effects of B2a validation outcomes: exact replay adds no evidence; changed-payload replay rejection adds none. Preserve original records/retractions. Corrections are separate unless explicitly supported.
4. Specify new snapshot identity and parent linkage, scope and coverage handling. Never relabel an old attestation as covering a new snapshot or claim the provider completed all chart coverage.
5. Specify which missing information remains unknown after the response. Include the source in the authored query only through its accepted contract.

## Acceptance

- A reviewer can construct expected evidence and next-input documents by hand for G and H.
- No input history or conflicting evidence is silently deleted; no accepted response manufactures coverage.
- An independent engineering reviewer records the SPEC §4 walkthrough in reviews/B2b.md for both named programs, with source/coverage basis, one rejection and one unresolved outcome. Accepted review plus recorded owner decisions gates B3a; no extra human walkthrough is required. C3 remains a human gate.
- Record exact acceptance IDs exercised (once assigned in A3; earlier slices cite source requirements), decisions used and checks not run. No unreviewed semantic changes.

## Output and stop

Write `artifacts/B2b.md` with the result, references, acceptance mapping, verification evidence and open decisions. Add code/example files only where this prompt authorizes them. Update the tracker to `in-review` after the artifact is ready.

**Excluded:** No adapter code, persistence, acquisition or blanket full-model redesign.

Stop after this slice. Do not execute its successor or mark your own work accepted. Use the shared review protocol for the next handoff.
