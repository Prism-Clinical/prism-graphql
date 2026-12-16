# K1b — Structural records for every care-plan source

Follow [EXECUTE.md](../EXECUTE.md); this prompt is part of it. Part of parent slice K1.

**Kind:** analysis. **Requires:** K1a. **Conditional:** no. **Start gates:** none. **Raises:** none. **Cases (primary):** K-012, K-013, K-014.

## Given → produce

Given the accepted K1a protocol and checker, produce structural records for every care-plan source classified in K1a, and a missing-information catalogue.

## Work

1. Apply the protocol unchanged to each remaining care-plan source (the pilot records stand unless K1a's review required changes). If the protocol proves inadequate, stop and record the gap; protocol changes return to a K1a repair, not an ad hoc edit.
2. For each record: patterns, provenance class, citation, and — where a condition is not stated — a `missing source information` note citing the surrounding text (K-014).
3. Record per source: requirement count, records per pattern, and any section deliberately excluded with reason (e.g. reference lists, patient-education prose without a conditional rule).

## Subdivision (D-K1b-1)

Executed as batches under the [K1b batch pack](../K1b/README.md) ([D-K1b-1](../DECISIONS.md#4-raised-decisions)): K1b.1–K1b.7 each extract one source with the locked K1a method, and K1b.8 consolidates all eight sources and produces the outputs below. Claim, execute and review batches from [K1b/TRACKER.md](../K1b/TRACKER.md); this row's state follows K1b.8. The work and acceptance criteria in this prompt are unchanged and are checked at the K1b.8 (parent) review.

## Acceptance

- Records for every care-plan source; `check-records.py` passes on all of them (K-012).
- Every record has exactly one provenance class; interpretations are not labelled explicit; no executable translation, no inferred clinical rule (K-013).
- Missing-information catalogue present (K-014).
- A reviewer sample of 10 records per source (or all, if fewer) can be verified against the source.

## Output and stop

`artifacts/K1b.md`, `artifacts/K1/records/*.json`, `artifacts/K1/missing-information.md`. `in-review`; stop. Do not build the matrix.
