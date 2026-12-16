# K1c — Capability matrix and frequency analysis

Follow [EXECUTE.md](../EXECUTE.md); this prompt is part of it. Completes parent slice K1.

**Kind:** analysis. **Requires:** K1b. **Conditional:** no. **Start gates:** none. **Raises:** none. **Cases (primary):** K-015, K-016.

## Given → produce

Given the accepted K1b records, produce a structural capability matrix and frequency/co-occurrence analysis that K2 can select from.

## Work

1. **Capability matrix (K-015).** For each pattern, classify current support as `supported`, `partial`, `unsupported` or `unknown`, each with an evidence reference: contract section, README section, conformance case, or an accepted PAL artifact. `unknown` is honest when no evidence exists; do not probe the engine with new programs here. Cite SPEC §2.3 limitations where they apply.
2. **Frequency (K-016).** A stdlib script `artifacts/K1/frequency.py` computes from the records: sources and occurrences per pattern, pattern co-occurrence within one requirement and within one section, and per-source pattern profiles. Commit its output; rerunning must reproduce it byte-identically.
3. **Candidate sections.** List sections whose records combine at least three patterns, with their profile, as K2 input. Do not rank or select.

## Acceptance

- Every matrix cell has a reference or is `unknown` with reason (K-015).
- Frequency output reproducible from the records (K-016).
- No clinical interpretation or support claim beyond the cited evidence.

## Output and stop

`artifacts/K1c.md`, `artifacts/K1/matrix.md`, `artifacts/K1/frequency.py` and its output. `in-review`; stop.
