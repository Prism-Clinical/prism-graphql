# K1b.6 — Prior uterine surgery

Follow [K1b/EXECUTE.md](../EXECUTE.md) and Composition [EXECUTE.md](../../EXECUTE.md); this prompt is part of them. Batch of parent slice [K1b](../../prompts/K1b.md) ([batch pack](../README.md)).

- **Batch:** K1b.6
- **Requires:** K1b.5
- **Source:** `pregnancy-prior-uterine-surgery-care-pathway.txt`
- **SHA-256:** `bccd0c26c9a871fb7f00ee6e64bae586bf393f89b8c74d9b58d8065ee3f52b40`
- **Prefix:** `UTSURG`
- **Records:** `artifacts/K1/records/pregnancy-prior-uterine-surgery-care-pathway.json`
- **Artifact:** `artifacts/K1b/K1b.6.md`
- **Review:** `reviews/K1b/K1b.6.md`
- **Method:** PROTOCOL.md r2, `k1-records/2`, `check-records.py` as pinned in the [method lock](../TRACKER.md#method-lock)
- **Contributes to:** K-012, K-013, K-014

## Given → produce

Given the accepted K1a method and the pinned source above (895 lines), produce that source's structural records and a batch artifact that an independent reviewer can verify on its own. At 895 lines this source may justify a further split; if so, propose it under [README §8](../README.md#8-further-subdivision-of-a-large-source) before extracting, never midway.

## Authorized inputs

The source file above; [manifest](../../../corpus/manifest.json); the method-lock files; the [K1a artifact](../../artifacts/K1a.md) and [review](../../reviews/K1a.md); the GBS pilot records; earlier accepted batch artifacts, records and reviews. No other corpus file.

## Work

1. Claim (EXECUTE §2) and run `check-batches.py`; stop on any error.
2. Verify the source hash against the inventory.
3. Write the records file: coverage for every line (exclusions with reasons), records in source order with ids `UTSURG-Rnnn`, groups `UTSURG-Gnn` with their shared conditions, ambiguities with readings, omission records, relations.
4. Apply lessons L1–L11 (EXECUTE §4) and the PROTOCOL §13 self-review to every record; audit every statement (L3) and every inherited guard's polarity (L5).
5. Write `artifacts/K1b/K1b.6.md` from the [template](../ARTIFACT-TEMPLATE.md):
   - coverage inventory;
   - counts from the checker summary: records and distinct requirements, conditions, provenance distributions, definitive and reading-dependent patterns;
   - ambiguities with their readings;
   - repeated and refined requirements;
   - groups and relations;
   - excluded segments;
   - missing-information contribution;
   - self-review and audits;
   - case contribution;
   - findings and limitations;
   - verification;
   - navigation guide.

## Scope

Only the records file, the batch artifact, this batch's tracker row and log entry, and any `D-K1b-n` row this batch raises. Do not edit the pilot, earlier batches' records, the method-lock files, the corpus, prompts or other trackers. Do not assess language support (K1c), select examples (K2), or infer clinical meaning.

## Checks

Every row of [EXECUTE §6](../EXECUTE.md#6-verify), including `check-batches.py --controls artifacts/K1/records/pregnancy-prior-uterine-surgery-care-pathway.json`. The applicable controls must each fail with their own code, and the unmodified copy must pass.

## Review criteria

[K1b/REVIEW.md](../REVIEW.md) §§1–5:
- a sample seeded by the review target commit (10 records, or all if fewer);
- the record-to-source and source-to-record checks;
- the targeted review of every structural ambiguity, omission, interpretation, `other` use and conflict;
- representative compound branches and excluded passages;
- totals equal to the checker.

## Stop conditions

[EXECUTE §7](../EXECUTE.md#7-stop-conditions-and-blocked-submissions): stop with a blocked submission (no placeholder records). A method limitation follows [README §7](../README.md#7-methodology-defects); a request to split the source follows [README §8](../README.md#8-further-subdivision-of-a-large-source).

## Handoff report

Commit SHA, records path, counts (records, distinct, conditions, definitive and reading-dependent patterns, ambiguities, omissions), checks with results, controls, findings, decisions requested, tracker change. Then stop: the next step is independent review of K1b.6; K1b.7 stays queued until K1b.6 is accepted.
