# K1b.n — <source title> (`<manifest file>`)

Status requested: in-review (completed or blocked) / awaiting-decision (never "accepted").
Batch: K1b.n. Source: `<file>` SHA-256 `<hash>` (equals the inventory). Prefix: `<PREFIX>`. Records: `artifacts/K1/records/<stem>.json`.
Base commit: <full SHA at claim>. Claim commit: <SHA>. Date: <YYYY-MM-DD>. Method: PROTOCOL.md r2, `k1-records/2`, method-lock hashes verified.

## 1. Reviewer navigation

Source size and structure in three lines; where the dense requirement regions are; which records or groups are most likely to be wrong and why; anything unusual (tables, algorithms, summaries that restate).

## 2. Coverage inventory

| Lines | Disposition | Reason (excluded) | Note | Records |
|---|---|---|---|---|

Totals: analyzed lines / excluded lines / file lines (must equal the file).

## 3. Counts (from the checker summary)

Paste the `check-records.py` summary verbatim, then:

| Measure | Value |
|---|---|
| Records / distinct (not restating) | |
| Conditions (in every reading / in some readings only) | |
| Record provenance | |
| Condition provenance | |
| Groups / records with `modalitySource` | |
| Omission records (`unstated-clinical`) | |

| Pattern | Definitive records | Reading-dependent records |
|---|---|---|

The reading-dependent column is never added into the definitive one.

## 4. Ambiguities and competing readings

| Record | Kind | Structural? | Source words | Readings (logic) | Patterns that differ |
|---|---|---|---|---|---|

## 5. Repeated and refined requirements

| Record | Relation | Target | What is added or changed (refines) |
|---|---|---|---|

## 6. Shared conditions and relationships

Groups (id, members, shared citations, inherited guard polarity checked), then other relations that matter for review (`follows`, `alternative-to`, `about`, …).

## 7. Missing-information contribution (K-014)

| Record / condition | Surrounding text (lines, excerpt) | What the source does not state |
|---|---|---|

No missing content is proposed.

## 8. Self-review and audits

PROTOCOL §13 questions 1–11, answered for this source. Then the statement neutrality audit (L3) and the guard polarity audit (L5): the records examined and any corrections made before submission.

## 9. Case contribution

| Case | Contribution of this batch | Evidence |
|---|---|---|
| K-012 | every line of the source covered; citations checked | checker summary |
| K-013 | one provenance class per record; no interpretation labelled explicit; no inferred clinical rule | §3, §8 |
| K-014 | missing information for this source | §7 |

## 10. Findings and methodological limitations

Findings use SPEC §8.4 classifications. A method limitation follows README §7 (minimal example, rule, stop). Limitations of this extraction (what a reviewer cannot rely on the checker for).

## 11. Verification

Each EXECUTE §6 check: command, result. The `--controls` output verbatim. Checks not run, with reason.

## 12. Handoff

Independent review under K1b/REVIEW.md. The next batch stays queued until this batch is accepted.

## Blocker

Only in a blocked submission (EXECUTE §7). The row's evidence cell then contains `blocker requested`, and sections 2–11 describe only the work completed. Each field is one line; `check-batches.py` requires all ten:

- **Batch:** K1b.n
- **Source:** `<manifest file>`
- **Blocker:** <the exact blocker>
- **Location:** <file and lines, or check and output>
- **Evidence:** <minimal reproducible evidence>
- **Provision:** <the rule that stops the work>
- **Completed:** <work completed>
- **Incomplete:** <work not completed>
- **Affects:** <K1a, the GBS pilot or earlier accepted batches affected, or none>
- **Recovery:** <proposed recovery>
