# K1b batch pack — subdivision specification

Parent slice [K1b](../prompts/K1b.md) (structural records for every care-plan source) is executed as eight small batches. Each batch is claimed, executed and independently reviewed on its own. Everything not stated here follows the Composition [SPEC](../SPEC.md), [EXECUTE](../EXECUTE.md) and [REVIEW](../REVIEW.md); this pack adds only what batching needs.

## 1. Authority

Owner authorization [D-K1b-1](../DECISIONS.md#4-raised-decisions) (2026-12-16): subdivide K1b into individually reviewable care-plan batches, preserving the accepted K1a methodology, every existing K1b acceptance criterion and the existing K1c gate. It covers planning and subdivision only. It does **not** authorize new language semantics, clinical interpretations, changes to accepted extraction rules or execution of any batch; executing a batch needs the batch to be `ready` under §6 in the ordinary way.

## 2. Files

| File | Purpose |
|---|---|
| [TRACKER.md](TRACKER.md) | Batch status, source inventory and method lock (single source for all three) |
| [EXECUTE.md](EXECUTE.md) | Common batch execution protocol, including the K1a lessons |
| [REVIEW.md](REVIEW.md) | Common batch review protocol and the planning-package review |
| [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md) | Batch artifact template |
| [prompts/](prompts/) | `K1b.1.md`–`K1b.7.md` (one source each), `K1b.8.md` (consolidation) |
| [check-batches.py](check-batches.py) | Completeness, dependency, state and method-lock checks; `--self-test`; `--sample` for reviewers |

Outputs live in the existing Composition locations:

| Item | Path |
|---|---|
| Records of batch K1b.n (n = 1–7) | `artifacts/K1/records/<stem>.json`, the path in the inventory; `<stem>` is the manifest file name without `.txt` (and `.docx`), as for the pilot |
| Batch artifact (n = 1–7) | `artifacts/K1b/K1b.n.md` |
| Batch review (n = 1–7) | `reviews/K1b/K1b.n.md` |
| Planning record / review | [`artifacts/K1b/PLAN.md`](../artifacts/K1b/PLAN.md) / `reviews/K1b/PLAN.md` |
| K1b.8 artifact = parent artifact | `artifacts/K1b.md`, plus `artifacts/K1/missing-information.md` |
| K1b.8 review = parent review | `reviews/K1b.md` |

No record or artifact file exists before its batch is claimed (`check-batches.py` enforces this for record files).

## 3. Batches and sources

| Batch | Source | Prefix |
|---|---|---|
| [K1b.1](prompts/K1b.1.md) | `hyperthyroidism-pregnancy-structured.txt` | `THY` |
| [K1b.2](prompts/K1b.2.md) | `gestational-diabetes-care-plan.txt` | `GDM` |
| [K1b.3](prompts/K1b.3.md) | `UTI_Pregnancy_Care_Pathway.txt` | `UTI` |
| [K1b.4](prompts/K1b.4.md) | `GERD-Pregnancy-Care-Pathway.txt` | `GERD` |
| [K1b.5](prompts/K1b.5.md) | `Chronic_Hypertension_Pregnancy_Care_Pathway.txt` | `CHTN` |
| [K1b.6](prompts/K1b.6.md) | `pregnancy-prior-uterine-surgery-care-pathway.txt` | `UTSURG` |
| [K1b.7](prompts/K1b.7.md) | `hypertensive-disorders-pregnancy-care-pathway.txt` | `HDP` |
| [K1b.8](prompts/K1b.8.md) | all eight care-plan sources (consolidation; extracts nothing) | — |

Hashes, record paths and the remaining manifest entries are in the [inventory](TRACKER.md#source-inventory); this table is a reading aid and is checked against it. The accepted GBS pilot (prefix `GBS`, K1a) is the eighth care-plan source: it is consolidated by K1b.8 and never re-extracted or edited. The two design discussions are not extracted (SPEC [§6](../SPEC.md#6-source-grounding-and-provenance)). The order runs from the smallest source to the largest, so methodology problems surface on short documents first.

## 4. Case and criteria preservation

K-012, K-013 and K-014 stay with their primary owner, parent K1b ([CASES](../CASES.md)). Every extraction batch contributes evidence for all three for its source; K1b.8 accounts for them across the eight sources. The K1b acceptance criteria in [prompts/K1b.md](../prompts/K1b.md) are unchanged and are verified at the parent review (K1b.8). The K1c gate is unchanged: K1c requires K1b `accepted`.

## 5. Parent and child status

The parent row K1b in the [Composition tracker](../TRACKER.md) is derived from K1b.8:

| K1b.8 state | Parent K1b state |
|---|---|
| `in-review`, `changes-requested`, `awaiting-decision`, `accepted` | the same |
| any other | `in-progress` |

- The parent's `in-progress` is **not an active claim**. The active claim, if any, is the one nested row that is `in-progress`. The parent row blocks every other Composition slice from being claimed, which is correct: K1c and later need K1b, and only a K1a repair (§7) can be worked on meanwhile.
- Whoever changes K1b.8's state changes the parent row in the same commit. `check-batches.py` rejects any disagreement, so the parent cannot be accepted without an accepted K1b.8, K1b.8 cannot leave `queued` unless all seven extraction batches are accepted, and K1c cannot leave `queued` unless the parent is accepted.
- The K1b.8 review is the parent review. It is recorded in `reviews/K1b.md` and checks the batch criteria and the original K1b acceptance criteria together.

## 6. Transitions

The Composition states and transition table apply ([tracker](../TRACKER.md#allowed-transitions)). Batch-specific rules:

1. **Dispatch.** A top-level slice before K1b that is `changes-requested` or `in-progress` (a K1a repair) comes first. Otherwise, in nested tracker order: an `in-progress` row means stop and report the active claim; else the first `changes-requested` row is repaired; else the first `ready` row is claimed; else the next row is promoted if eligible (rule 2); else report the pending review or decision.
2. **Promotion** (`queued → ready`), by the reviewer who accepts the prerequisite or by an executor at dispatch: PLAN is `accepted`; K1a is `accepted`; every *Requires* entry is `accepted`; no nested row is `changes-requested` or `in-progress`; no other row is `ready`. Each batch requires its predecessor, so at most one batch is eligible at any time.
3. **Claim.** As EXECUTE §3: change only that row to `in-progress`, add a dated log entry with the base SHA, commit and push before any work. Claiming K1b.8 also needs all seven extraction batches `accepted`. A claim is refused while K1a is not `accepted`.
4. **Return for repair.** The reviewer sets `changes-requested` with findings in `reviews/K1b/K1b.n.md`. The executor repairs under EXECUTE §9 (a dated `Repair` section in the batch artifact) and returns the row to `in-review`. Later batches stay `queued`.
5. **Acceptance.** Only an independent reviewer sets `accepted`, with the evidence cell linking the batch review. That review must contain `**Verdict — accepted**`, which `check-batches.py` requires (it cannot verify that the reviewer is independent; REVIEW §1 governs that). The reviewer then promotes the successor under rule 2.
6. **Blocked batch.** The executor records the blocker in the artifact and sets `in-review` asking for a blocking-limitation verdict (EXECUTE §8). Nothing else moves.
7. **Owner decision.** The executor adds a pending `D-K1b-n` row to [DECISIONS §4](../DECISIONS.md#4-raised-decisions) and sets the batch `awaiting-decision` (gate types as SPEC §4.1). No later batch is promoted while it waits, because each requires its predecessor's acceptance.
8. **Abandoned claim.** `in-progress → ready` with a dated entry that preserves the earlier claim text (no commit for the claim, or the owner says so).
9. **Reopening an accepted batch.** When later evidence shows an accepted batch is wrong (found at review, in a later batch or at consolidation), an independent reviewer sets that batch `accepted → changes-requested` with a dated entry, preserving the earlier acceptance. A later batch that is `ready` returns to `queued`. A later batch that is `in-progress` or `in-review` finishes its cycle, because its records do not depend on the reopened one. **Other accepted batches stay accepted** unless the evidence names them. If K1b.8 is beyond `queued`, it returns to `queued` with its artifact preserved, and its next run revalidates the repaired batch.
10. **Revalidation.** A reopened batch is re-reviewed under REVIEW.md as a re-review, limited to the findings and their effect on its counts. K1b.8 recomputes every count from the records, so stale numbers cannot pass.

## 7. Methodology defects

A batch may expose a genuine limitation of the accepted method (PROTOCOL r2, `k1-records/2`, `check-records.py`). The executor:

1. demonstrates it with a minimal source-grounded example (file, lines, excerpt and the record that cannot be written correctly);
2. names the affected requirement and the exact protocol or schema rule;
3. stops the batch as a blocker (rule 6): no private exception, new pattern, extra field or diagnosis-specific rule;
4. lists accepted batches, and the GBS pilot, that the same rule could affect.

The reviewer who confirms it sets the batch `changes-requested` and K1a `accepted → changes-requested` in the Composition tracker (REVIEW §6 invalidation). The K1a repair runs as a top-level slice (rule 1 gives it priority; the parent row is not a claim). When K1a is accepted again, its reviewer updates the [method lock](TRACKER.md#method-lock) hashes and names the batches to revalidate (rule 9). The blocked batch then resumes in repair mode.

## 8. Further subdivision of a large source

K1b.7 (1678 lines) and possibly K1b.6 (895) may be too large to review well in one pass. This plan does not split them. An executor who finds a source too large, after claiming the batch and before extracting:

1. proposes parts at top-level section headings, as `K1b.na`, `K1b.nb`…, each with exact line ranges that together cover the source once;
2. keeps one record file per source. Only the final part makes it complete, and the accepted checker (which requires full coverage) runs then. An earlier part is reviewed on its records and line range only, and its acceptance is provisional until the final part passes;
3. preserves every batch criterion, the case contributions and the method lock;
4. records the proposal as `D-K1b-n` (scope deviation, type `acceptance`) and sets the batch `awaiting-decision`.

Only the owner's decision approves the split. The amended inventory, prompts and checker data are then reviewed as a PLAN repair before any part is claimed. No other change of scope is authorized.

## 9. Not changed

The accepted K1a protocol, schema, checker, classification and pilot; the corpus; the Composition SPEC boundaries; K1c and later slices; C3; every earlier artifact, review and tracker entry.
