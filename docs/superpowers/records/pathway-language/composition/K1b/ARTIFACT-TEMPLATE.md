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

## K1b.7 part sections

A K1b.7 part artifact (`artifacts/K1b/K1b.7x.md`, title `# K1b.7x — <part title> (lines a–b of \`hypertensive-disorders-pregnancy-care-pathway.txt\`)`) uses sections 1–12 for its own range and adds the sections below. [README §8.1](README.md#81-the-subdivided-source-k1b7) and EXECUTE §9 define them; `check-batches.py` parses the three tables.

### §P1 Expectations

Committed and pushed before the part's first record, and immutable afterwards (EXECUTE §9.3). Give the commit SHA.

### §P2 Cross-part dependencies

The level-2 heading must contain `Cross-part dependencies`. Carry forward every row of the previous part's table. The identity fields (`From part`, `Kind`, `Source lines`, `Anchor condition`, `Cited lines`, `Expected target`, `Evidence`, and `Anchor record` once set) never change (README §8.1.4).

| ID | From part | Kind | Source lines | Anchor record | Anchor condition | Cited lines | Expected target | Relation | Evidence | Why not final | Status | Origin record | Target record | Rationale | Gate |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| XD-7x-01 | K1b.7x | relation | a–b | HDP-R… (where found) | — | — | <section or record> | <PROTOCOL r3 relation> | <line-cited evidence> | <why not final, or —> | open / recorded / unsupported / reading-dependent / defect | HDP-R… or — | HDP-R… or — | <required unless open> | K1b.7y |
| XD-7x-02 | K1b.7x | forward-citation | a–b | HDP-R… | c… (the condition id) | n or n–m (exactly the condition's `source.lines`) | K1b.7y line n | — | <line-cited evidence> | <why not final, or —> | open / citation-verified / defect | — | — | <required unless open> | K1b.7y |

### §P3 Earlier-part changes

The level-2 heading must contain `Earlier-part changes`. Keep the table even when it has no rows.

| Change | XD | Record | Field | Added value |
|---|---|---|---|---|
| C-7x-01 | XD-7y-nn (the recorded relation row whose relation derives this value: the record is its origin for a relation write; for a pattern, an endpoint where r3 derives it, README §8.1.3; its other endpoint is in this part) | HDP-R… (an earlier part's record) | relations / patterns | `<the exact JSON value added: {"type": …, "target": …} (optional "note"), or a derived pattern name>` |

### §P3a Later-reference updates

The level-2 heading must contain `Later-reference updates`. Keep the table even when it has no rows; only a repair that retires IDs uses it (README §8.1.3 renumbering, §8.1.7).

| Change | Record | Relation | Old target | New target |
|---|---|---|---|---|
| U-7x-01 | HDP-R… (a later part's record) | <relation type> | HDP-R… (retired ID of this part) | HDP-R… (its replacement in this part) |

### §P4 Partial validation and acceptance digest

The `--partial <part>` output, verbatim, including the extracted extent it prints and the accepted checker's raw diagnostics, with a statement of which checks were performed by the accepted checker, by `check-batches.py`, by the semantic verifier and by human review, and which are deferred to K1b.7e (README §8.1.5). Then the `--digest <part>` value (the acceptance digest; never the `--raw` diagnostic).

### §P5 Prediction deviations

Each difference from §P1, with its source-grounded explanation.

### §P6 Source-wide reconciliation (K1b.7e only)

The level-2 heading must contain `Source-wide reconciliation`. It covers README §8.1.6 items 1–18 in order, and the reconciliation fault results.
