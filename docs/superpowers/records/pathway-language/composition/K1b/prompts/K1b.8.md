# K1b.8 — Consolidation and completeness

Follow [K1b/EXECUTE.md](../EXECUTE.md) §§1–3 and §§6–8 and Composition [EXECUTE.md](../../EXECUTE.md); this prompt is part of them. It completes parent slice [K1b](../../prompts/K1b.md), and its review is the parent review.

- **Batch:** K1b.8
- **Requires:** K1b.1, K1b.2, K1b.3, K1b.4, K1b.5, K1b.6, K1b.7
- **Source:** all eight care-plan sources in the [inventory](../TRACKER.md#source-inventory) (extracts nothing)
- **Records:** `artifacts/K1/records/*.json` (read-only here)
- **Artifact:** `artifacts/K1b.md`, `artifacts/K1/missing-information.md`
- **Review:** `reviews/K1b.md`
- **Method:** PROTOCOL.md r2, `k1-records/2`, `check-records.py` as pinned in the [method lock](../TRACKER.md#method-lock)
- **Cases (primary, via parent K1b):** K-012, K-013, K-014

## Given → produce

Given seven accepted extraction batches and the accepted GBS pilot, produce the original K1b deliverables and verify that they are complete and consistent. When you claim K1b.8, the parent K1b row changes with it ([README §5](../README.md#5-parent-and-child-status)): it stays `in-progress` while you work, then follows K1b.8 into review.

## Authorized inputs

All eight records files, every batch artifact and review, the K1a artifact and review, the manifest, the classification and the method-lock files. Source files only to check a citation a finding depends on.

## Work

1. **Inventory reconciliation:**
   - each of the eight care-plan sources in the manifest has exactly one records file, at the inventory path, with the manifest hash;
   - no records file exists for a design discussion;
   - no other file is in `artifacts/K1/records/`.
2. **Identity:**
   - `idPrefix` values are unique across files and equal the inventory;
   - record and group ids are unique within and across files;
   - every file declares `k1-records/2` and `PROTOCOL.md r2`;
   - the method-lock hashes are unchanged.
3. **Validation:**
   - `check-records.py` passes on each file separately and on all eight in one run;
   - `--corpus-hashes` passes;
   - the checker self-test is 89/89.
4. **Coverage:** each file's coverage partitions its source with no gap or overlap (checker). Tabulate per source the analyzed and excluded lines, and the exclusions by reason.
5. **Count reconciliation:**
   - recompute every per-source count from the records with the checker summary;
   - compare each with the accepted batch artifact, and with the K1a artifact for GBS;
   - any difference is a finding against that batch, never a silent correction.
6. **Missing-information catalogue (K-014):** write `artifacts/K1/missing-information.md`. Gather every `unstated-clinical` record and every `unstated-clinical` condition, per source, with its citation of the surrounding text and the statement of what is not stated. Include the GBS pilot. Propose no content.
7. **Classification consistency:**
   - compare how the same construct (for example "otherwise" branches, lists without a connective, heading guards, modality cues, guideline history) is recorded across sources;
   - report divergences as findings against the batch that departs from the protocol, or as method limitations (README §7);
   - list every `other` label with its description and sources;
   - list method gaps raised by batches and their disposition.
8. **Acceptance trail:** link each batch's acceptance review and commit. Confirm with `git log` that no records file changed after its acceptance, except through a reviewed repair.
9. **Cases:** account for K-012, K-013 and K-014 across the eight sources in `artifacts/K1b.md`, with the original K1b acceptance criteria checked one by one.

## Scope

Write only `artifacts/K1b.md`, `artifacts/K1/missing-information.md`, the K1b.8 and parent tracker rows with their log entries, and `D-K1b-n` rows if raised. Never edit a records file. A defect in a batch's records is reported for that batch to be reopened ([README §6](../README.md#6-transitions) rule 9). Stop with a blocked submission ([EXECUTE §7](../EXECUTE.md#7-stop-conditions-and-blocked-submissions)): the `## Blocker` section goes in `artifacts/K1b.md` and names the batch and the evidence. `missing-information.md` is then not required. Do not build the capability matrix, frequency or co-occurrence analysis, or rank sections (K1c).

## Checks

Every row of [EXECUTE §6](../EXECUTE.md#6-verify) applied to all eight records files, plus `check-batches.py` with K1b.8 `in-progress` and later `in-review`, and `check-batches.py --scope K1b.8 <claim base> HEAD` (consolidation scope, [README §6.1](../README.md#61-work-types-and-change-scope)). Negative controls:
- the consolidation checks you script (if any) each catch one injected fault on a disposable copy: a missing file, a duplicate prefix and a count mismatch;
- `--controls` is not rerun per batch.

## Review criteria

[K1b/REVIEW.md §5](../REVIEW.md#5-record-the-verdict) "K1b.8 and the parent". Sample: 10 records drawn across all eight files with `--sample` on each file and the target commit, plus every count-reconciliation finding.

## Stop conditions

[EXECUTE §7](../EXECUTE.md#7-stop-conditions-and-blocked-submissions), and any batch defect found by consolidation (above).

## Handoff report

Commit SHA, the reconciliation table (source, records, distinct, conditions, omissions, ambiguities, matching batch artifact yes/no), validation results, the catalogue size per source, findings, and the tracker change (K1b.8 and parent `in-review`). Stop: the next step is the independent parent review. K1c stays queued until parent K1b is accepted.
