# K1b batch pack — subdivision specification

Parent slice [K1b](../prompts/K1b.md) (structural records for every care-plan source) is executed as eight small batches; the largest source, K1b.7, is executed as five parts (§8.1). Each batch is claimed, executed and independently reviewed on its own. Everything not stated here follows the Composition [SPEC](../SPEC.md), [EXECUTE](../EXECUTE.md) and [REVIEW](../REVIEW.md); this pack adds only what batching needs.

## 1. Authority

Owner authorization [D-K1b-1](../DECISIONS.md#4-raised-decisions) (2026-12-16): subdivide K1b into individually reviewable care-plan batches, preserving the accepted K1a methodology, every existing K1b acceptance criterion and the existing K1c gate. It covers planning and subdivision only. It does **not** authorize new language semantics, clinical interpretations, changes to accepted extraction rules or execution of any batch; executing a batch needs the batch to be `ready` under §6 in the ordinary way.

## 2. Files

| File | Purpose |
|---|---|
| [TRACKER.md](TRACKER.md) | Batch status, source inventory and method lock (single source for all three) |
| [EXECUTE.md](EXECUTE.md) | Common batch execution protocol, including the K1a lessons |
| [REVIEW.md](REVIEW.md) | Common batch review protocol and the planning-package review |
| [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md) | Batch artifact template |
| [prompts/](prompts/) | `K1b.1.md`–`K1b.6.md` (one source each), `K1b.7.md` (aggregate of the subdivided source) and `K1b.7a.md`–`K1b.7e.md` (its parts, §8.1), `K1b.8.md` (consolidation) |
| [check-batches.py](check-batches.py) | Completeness, serial-order, state and method-lock checks; `--next` (dispatch), `--scope` (change scope, §6.1), `--self-test` and `--lifecycle` (synthetic fixtures), `--controls` and `--sample`; for K1b.7 parts `--partial`, `--digest` and `--part-sample` (§8.1.5) |

Outputs live in the existing Composition locations:

| Item | Path |
|---|---|
| Records of batch K1b.n (n = 1–7) | `artifacts/K1/records/<stem>.json`, the path in the inventory; `<stem>` is the manifest file name without `.txt` (and `.docx`), as for the pilot. The K1b.7 parts share one cumulative file (§8.1.3) |
| Batch artifact (n = 1–7) | `artifacts/K1b/K1b.n.md`; K1b.7 parts `artifacts/K1b/K1b.7a.md`–`K1b.7e.md` (the K1b.7 artifact keeps the reviewability assessment) |
| Batch review (n = 1–7) | `reviews/K1b/K1b.n.md`; K1b.7 parts `reviews/K1b/K1b.7a.md`–`K1b.7e.md`; the final source acceptance is also recorded in `reviews/K1b/K1b.7.md` |
| Planning record / review | [`artifacts/K1b/PLAN.md`](../artifacts/K1b/PLAN.md) / `reviews/K1b/PLAN.md` |
| K1b.8 artifact = parent artifact | `artifacts/K1b.md`, plus `artifacts/K1/missing-information.md` |
| K1b.8 review = parent review | `reviews/K1b.md` |

No record, artifact or consolidation output exists before its batch is claimed (`check-batches.py` enforces this).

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
| [K1b.7a](prompts/K1b.7a.md) | `hypertensive-disorders-pregnancy-care-pathway.txt` | `HDP` |
| [K1b.7b](prompts/K1b.7b.md) | `hypertensive-disorders-pregnancy-care-pathway.txt` | `HDP` |
| [K1b.7c](prompts/K1b.7c.md) | `hypertensive-disorders-pregnancy-care-pathway.txt` | `HDP` |
| [K1b.7d](prompts/K1b.7d.md) | `hypertensive-disorders-pregnancy-care-pathway.txt` | `HDP` |
| [K1b.7e](prompts/K1b.7e.md) | `hypertensive-disorders-pregnancy-care-pathway.txt` | `HDP` |
| [K1b.8](prompts/K1b.8.md) | all eight care-plan sources (consolidation; extracts nothing) | — |

Hashes, record paths and the remaining manifest entries are in the [inventory](TRACKER.md#source-inventory); this table is a reading aid and is checked against it. K1b.7 is one source, counted once in the inventory and in every corpus total; K1b.7a–K1b.7e are its parts (§8.1), not further sources. The accepted GBS pilot (prefix `GBS`, K1a) is the eighth care-plan source: it is consolidated by K1b.8 and never re-extracted or edited. The two design discussions are not extracted (SPEC [§6](../SPEC.md#6-source-grounding-and-provenance)). The order runs from the smallest source to the largest, so methodology problems surface on short documents first.

## 4. Case and criteria preservation

K-012, K-013 and K-014 stay with their primary owner, parent K1b ([CASES](../CASES.md)). Every extraction batch contributes evidence for all three for its source; K1b.8 accounts for them across the eight sources. The K1b acceptance criteria in [prompts/K1b.md](../prompts/K1b.md) are unchanged and are verified at the parent review (K1b.8). The K1c gate is unchanged: K1c requires K1b `accepted`.

## 5. Parent and child status

The parent row K1b in the [Composition tracker](../TRACKER.md) is derived from K1b.8:

| K1b.8 state | Parent K1b state |
|---|---|
| `in-review`, `changes-requested`, `awaiting-decision`, `accepted` | the same |
| any other | `in-progress` |

- The parent's `in-progress` is **not an active claim**. The active claim, if any, is the one nested row that is `in-progress`. The parent row blocks every other Composition slice from being claimed, which is correct: K1c and later need K1b, and only a K1a repair (§7) can be worked on meanwhile.
- Whoever changes K1b.8's state changes the parent row in the same commit. `check-batches.py` rejects any disagreement. The parent therefore cannot be accepted without a currently accepted K1b.8, and K1b.8 cannot be `ready`, `in-progress`, `in-review` or `accepted` unless all seven extraction batches are currently accepted. K1c cannot leave `queued` unless the parent is accepted.
- The K1b.8 review is the parent review. It is recorded in `reviews/K1b.md` and checks the batch criteria and the original K1b acceptance criteria together.

## 6. Transitions

The Composition states and transition table apply ([tracker](../TRACKER.md#allowed-transitions)). `check-batches.py` enforces the rules below on the real pack; `--next` prints the single next action; `--self-test` and `--lifecycle` exercise them on synthetic fixtures. Batch-specific rules:

1. **Dispatch** (`check-batches.py --next`). In order, the first that applies:
   - K0 or K1a not `accepted`: its repair, claim, review or decision comes first. A confirmed method defect (§7) therefore has priority. The parent row is not an active claim;
   - a nested row `in-progress`: that claim continues, and nothing else is claimed;
   - else take the **earliest** nested row (tracker order PLAN, K1b.1 … K1b.6, K1b.7, K1b.7a … K1b.7e, K1b.8) that is not `accepted`. The aggregate K1b.7 is skipped while `subdivided` (§8.1.2); its parts are the rows that are acted on. If it is `changes-requested`, repair it; if `in-review`, review it; if `awaiting-decision`, wait for the owner; if `ready`, claim it; if `queued`, promote it (rule 2).

   A later row is never claimed or repaired while an earlier row needs action. Exactly one action is next, and at most one row is claimable.
2. **Promotion and serial order** (`queued → ready`). Promotion happens by the reviewer who accepts the predecessor, or by an executor at dispatch. Conditions:
   - PLAN `accepted`, K1a `accepted`;
   - every earlier batch **currently accepted** (rule 5);
   - no nested row `changes-requested` or `in-progress`;
   - no other row `ready`.

   For K1b.8, "every earlier batch" means all seven sources, with K1b.7 finally accepted (§8.1.2): the aggregate and every part. For a K1b.7 part, "every earlier batch" means K1b.1–K1b.6 and the earlier parts. A batch that is beyond `queued`, in any state, requires every earlier batch to be currently accepted or **reopened** (rule 9). A batch that was never accepted cannot be stepped over in any state.
3. **Claim.** As EXECUTE §2. Change only that row to `in-progress`, add a dated log entry with the base SHA, and commit and push before any work. Claiming is refused while K1a is not `accepted`.
4. **Return for repair.** The reviewer sets `changes-requested` and records the findings in the batch review. The executor repairs under EXECUTE §9 (a dated `Repair` section in the batch artifact) and returns the row to `in-review`. Later batches stay as they are.
5. **Acceptance.** Only an independent reviewer sets `accepted`, with the evidence cell linking the batch review. A batch is **currently accepted** when all of these hold:
   - its row is `accepted`;
   - the row links its review;
   - the **last** verdict line in that review is `**Verdict — accepted**`;
   - the row is not a blocker submission.

   `check-batches.py` cannot verify that the reviewer is independent; REVIEW §1 governs that. The reviewer then promotes the successor under rule 2.
6. **Blocked submission.** An executor who cannot complete the batch (EXECUTE §7) submits for blocker confirmation:
   - the row goes to `in-review`, with `blocker requested` in its evidence cell;
   - the artifact contains a `## Blocker` section with every field in EXECUTE §7.

   A blocked submission needs no records file and never fabricates one. Any partial work stays as it is. It can never be accepted, satisfy a successor, enable consolidation or K1c, or count as a completed source. The reviewer then does one of three things (REVIEW §5):
   - **confirms** the blocker (`**Verdict — blocker confirmed**`). The row becomes `changes-requested`, and the owner decision or method repair (§7) runs first;
   - **rejects** it (`**Verdict — blocker rejected**`). The row becomes `changes-requested` and the executor completes the batch;
   - requests a bounded repair of the submission (`changes-requested`).

   The reviewer replaces `blocker requested` in the evidence cell in the same commit.
7. **Owner decision.** The executor adds a pending `D-K1b-n` row to [DECISIONS §4](../DECISIONS.md#4-raised-decisions) and sets the batch `awaiting-decision` (gate types as SPEC §4.1). Later batches wait under rules 1–2.
8. **Abandoned claim.** `in-progress → ready` with a dated entry that preserves the earlier claim text (no commit for the claim, or the owner says so).
9. **Reopening an accepted batch.** When later evidence shows an accepted batch is wrong, an independent reviewer reopens it. The evidence may come from its own re-review, a later batch, consolidation or a K1a repair. The reviewer:
   - sets it `accepted → changes-requested`;
   - appends `**Verdict — reopened** Reason: …` to that batch's review, below the earlier acceptance (preserved);
   - adds `reopened` to its evidence cell;
   - writes a dated log entry.

   Only a batch whose review shows an earlier acceptance can be reopened. A label on a never-accepted row is rejected. Other effects:
   - a later batch that is `ready` returns to `queued`;
   - a later batch that is `in-progress` or `in-review` finishes its cycle;
   - **other accepted batches stay accepted** unless the evidence names them;
   - K1b.8, if beyond `queued`, is set `changes-requested` in the same review, so the parent follows. Its artifact is preserved.
10. **Revalidation and resumption.** A reopened batch is repaired and re-reviewed under REVIEW.md as a re-review, limited to the findings and their effect on its counts. A new `**Verdict — accepted**` line makes it currently accepted again; the `reopened` word may stay in its evidence. Dispatch then resumes at the next earliest row: another reopened batch, a blocked batch's repair, or K1b.8. K1b.8 recomputes every count from the records, so stale numbers cannot pass.

11. **Initial planning and a reopened PLAN.** PLAN has two kinds of "not accepted":
   - **Initial planning.** PLAN has never been independently accepted. Every batch stays `queued`: no claim, submission or acceptance.
   - **A documented reopening of the accepted PLAN.** Evidence of the earlier acceptance and of the reopening is required: a tracker label alone does not count. The PLAN row is open (`changes-requested`, `in-progress`, `in-review` or `awaiting-decision`) and contains `reopened`. In `reviews/K1b/PLAN.md`, the latest `**Verdict — accepted**` is followed by `**Verdict — reopened** Reason: …`, citing the evidence (a batch review, consolidation finding or approved `D-K1b-n`).

   Any PLAN repair round, initial or reopened, appends its verdicts below.

   **Reopening.** An independent reviewer reopens the accepted PLAN when evidence shows a planning defect, or when the owner approves a planning amendment (§8). Before reopening:
   - the active claim, if any, is stopped first. The executor submits a blocked submission (rule 6), sets `awaiting-decision` (rule 7) or abandons the claim (rule 8). PLAN is never reopened while a batch row is `in-progress`.

   Then, in one commit, the reviewer:
   - sets the stopped batch `changes-requested` with its `**Verdict — blocker confirmed**` (or keeps it `awaiting-decision`). Its records, artifact and blocker evidence stay as they are;
   - appends the `reopened` verdict to `reviews/K1b/PLAN.md`, sets PLAN `accepted → changes-requested` and adds `reopened` to the PLAN row;
   - returns a `ready` row to `queued`. It was paused before any work, so nothing is lost;
   - sets K1b.8 `changes-requested` if it is `in-review`;
   - writes a dated log entry.

   **During the PLAN repair.** History is preserved and nothing new starts:
   - accepted batches stay accepted, with their records, artifacts and verdicts;
   - paused rows may stay `changes-requested`, `in-review` or `awaiting-decision`;
   - no row may be `ready` or `in-progress`, so there is no promotion, new claim, batch repair or consolidation;
   - K1b.8 cannot be `in-review` or `accepted`, and K1c stays `queued`;
   - the serial chain, review-evidence and one-claim rules still apply in full;
   - dispatch names the PLAN action (rule 1: PLAN is the earliest row);
   - no batch verdict is given while PLAN is under repair, other than the reopening itself.

   **Re-acceptance.** The PLAN reviewer appends `**Verdict — accepted**` and sets PLAN `accepted`. In the same review the reviewer names any accepted batch that the amendment actually invalidates, and reopens each under rule 9. Unaffected batches stay accepted.

   **Resumption.** Dispatch takes the earliest row needing action:
   - normally the stopped batch's repair (`repair K1b.n`);
   - or an earlier reopened batch;
   - or, if a paused `ready` row returned to `queued`, its promotion.

   | Phase | PLAN | Accepted batches | Stopped batch | Later batches | K1b.8 / parent / K1c | `--next` |
   |---|---|---|---|---|---|---|
   | before | `accepted` | `accepted` | `in-progress` → `in-review` (blocker) or `awaiting-decision` | `queued` (a `ready` row only if no batch is active) | `queued` / `in-progress` / `queued` | review K1b.n (blocker confirmation) or wait: decision |
   | reopening (reviewer) | `changes-requested`, `reopened` verdict | unchanged | `changes-requested` (`blocker confirmed`) | `ready` → `queued` | unchanged; K1b.8 `in-review` → `changes-requested` | repair PLAN |
   | during | `in-progress` → `in-review` (→ `changes-requested` per round) | unchanged | unchanged | `queued` | unchanged | continue PLAN / review PLAN / repair PLAN |
   | re-acceptance (reviewer) | `accepted` | unchanged, unless named and reopened (rule 9) | unchanged | unchanged | unchanged | earliest repair |
   | after | `accepted` | `accepted` | `in-progress` → `in-review` → `accepted` | promoted in order | as rule 2 | repair K1b.n, then claim the successor |

### 6.1 Work types and change scope

Each work item changes only its own files. The executor checks a submission with `check-batches.py --scope <ID> <claim base> HEAD`; the reviewer reruns it. Reviewer commits (verdicts, promotions, reopening, method-lock updates) are outside this check and follow REVIEW §5.

| | Planning (PLAN and its repairs) | Extraction (K1b.1–K1b.6, K1b.7 parts) | Consolidation (K1b.8) |
|---|---|---|---|
| Authorized inputs | D-K1b-1, D-K1b-2, the K1a artifact and review, the manifest, the classification, the pack | its source, the method-lock files, the K1a artifact and review, earlier accepted batches (a K1b.7 part also the earlier parts' artifacts and reviews) | all eight records files (read-only), every batch artifact and review, the manifest, the classification, the method-lock files |
| May change | any file under `K1b/`; `artifacts/K1b/PLAN.md`; the top-level `TRACKER.md` (K1b row only), `DECISIONS.md`, `README.md`, `EXECUTE.md`, `REVIEW.md`, `SPEC.md`, `prompts/K1b.md`. In the batch tracker it may add rows that are `queued` with no evidence and change Requires cells, never another row's state or evidence | its records file, `artifacts/K1b/K1b.n.md`, its own batch row and log entry, `DECISIONS.md`. A K1b.7 part: the cumulative records file within §8.1.3 (and, in a repair of that part, later parts' relation targets by declared later-reference updates, §8.1.7), its own artifact, its own row, its own row of the [K1b.7 parts](TRACKER.md#k1b7-parts) ledger and its log entry | `artifacts/K1b.md`, `artifacts/K1/missing-information.md`, the K1b.8 row and parent row with log entries, `DECISIONS.md` |
| Never | the method-lock files or table, records, reviews, `CASES.md`, the corpus; in the K1b.7 parts ledger, a part's source lines, any cell of a row that carries a region SHA-256, a region SHA-256 cell even when empty, or an existing row; a new row never carries a region SHA-256 (only unexecuted parts' record blocks may be reallocated; PLAN repairs 8–9) | other batches' records or rows, the method lock, the inventory, the parent row, reviews. A K1b.7 part: the K1b.7 aggregate row and artifact, other parts' artifacts and ledger rows, any earlier part's content beyond the declared additions of §8.1.3, and any later part's content beyond declared later-reference updates | any records file (all eight are read-only), other batch rows, the method lock, the inventory, reviews |
| Required in review | the planning record section for the round | completed: records and artifact; blocked: artifact with `## Blocker` | completed: both outputs; blocked: `artifacts/K1b.md` with `## Blocker` |
| Verification | `check-batches.py`, `--self-test`, `--lifecycle`, `check-pack.py` and its `--self-test`, `--scope PLAN`, the K1a and protected-input checks | EXECUTE §6 with `--scope K1b.n` | EXECUTE §6 on all eight files with `--scope K1b.8` |
| Review | REVIEW §6 | REVIEW §§1–5 | REVIEW §§1, 3–5 and "K1b.8 and the parent" |
| Stop conditions | a needed change outside the table, or one that needs owner authorization (raise `D-K1b-n`) | EXECUTE §7 | EXECUTE §7, or any defect in a batch's records (blocker naming the batch, for rule 9) |
| Acceptance evidence | `reviews/K1b/PLAN.md` | `reviews/K1b/K1b.n.md` | `reviews/K1b.md` (the parent review) |

## 7. Methodology defects

A batch may expose a genuine limitation of the accepted method (PROTOCOL r2, `k1-records/2`, `check-records.py`). It is handled as follows:

1. **Evidence and stop.** The executor stops at once with a blocked submission (rule 6). The `## Blocker` section gives:
   - a minimal source-grounded example: the file, lines, excerpt and the record that cannot be written correctly;
   - the exact protocol or schema rule;
   - the work completed and not completed;
   - the accepted batches, and the GBS pilot, that the same rule could affect.

   There is no private exception, new pattern, extra field or diagnosis-specific rule.
2. **Review.** The reviewer confirms or rejects the limitation (REVIEW §5).
3. **Invalidation.** If it is confirmed, the same review sets the batch `changes-requested` and K1a `accepted → changes-requested` in the Composition tracker, as a Composition REVIEW §6 invalidation with a K1a review entry.
4. **Priority.** The K1a repair is claimable at once. Dispatch puts it first (rule 1), and the parent's derived `in-progress` is not a claim.
5. **Gate.** Every batch stays gated: no batch can be `ready` or `in-progress` while K1a is not `accepted`.
6. **Method files.** While K1a is under repair, the method-lock files may differ from the pinned hashes. `check-batches.py` reports a lock difference as an error only while K1a is `accepted`.
7. **Re-review.** K1a is re-reviewed at top level.
8. **Lock update.** In the same commit that re-accepts K1a, its reviewer updates the [method lock](TRACKER.md#method-lock) hashes. That is the only authorized change to the lock.
9. **Revalidation.** The same reviewer names the accepted batches that the change affects and reopens each under rule 9. Unaffected batches stay accepted.
10. **Resumption.** Dispatch then takes the earliest repair, which may be a reopened batch before the blocked one. The blocked batch resumes in repair mode when it becomes the earliest.

A source-hash or method-lock failure found at claim or during work is a blocker of this kind. Its recovery is a corpus or K1a review, never a local edit of the pinned hashes.

## 8. Further subdivision of a large source

K1b.7 (1678 lines) and possibly K1b.6 (895) may be too large to review well in one pass. This plan does not split them. An executor who finds a source too large, after claiming the batch and before extracting:

1. proposes parts at top-level section headings, as `K1b.na`, `K1b.nb`…, each with exact line ranges that together cover the source once;
2. keeps one record file per source. Only the final part makes it complete, and the accepted checker (which requires full coverage) runs then. An earlier part is reviewed on its records and line range only, and its acceptance is provisional until the final part passes;
3. preserves every batch criterion, the case contributions and the method lock;
4. records the proposal as `D-K1b-n` (scope deviation, type `acceptance`) and sets the batch `awaiting-decision`.

Only the owner's decision approves the split. Once the owner approves, an independent reviewer reopens the accepted PLAN (§6 rule 11), citing the decision. The batch becomes `changes-requested` and the earlier accepted batches stay accepted. The amended inventory, prompts and checker data (new part rows and their scope) are then made and reviewed as a PLAN repair, before any part is claimed. No other change of scope is authorized; this plan authorizes no split beyond §8.1.

### 8.1 The subdivided source (K1b.7)

**Authority.** Owner decision [D-K1b-2](../DECISIONS.md#4-raised-decisions) (2026-12-20, option A) subdivides K1b.7 into five individually reviewable parts at the banner-aligned boundaries below. It requires one cumulative records file, the accepted K1a r3 method, cross-section dependency tracking, provisional acceptance of individual parts, a mandatory source-wide reconciliation before final acceptance, every existing K1b acceptance criterion and the existing K1c gate; K1b.8 stays gated on complete K1b.7 acceptance. It approves no clinical interpretation, method change, extraction result or implementation change. The reviewability assessment that led to it is in [artifacts/K1b/K1b.7.md](../artifacts/K1b/K1b.7.md).

#### 8.1.1 Parts and boundaries

| Part | Lines | Source content | Record IDs |
|---|---|---|---|
| [K1b.7a](prompts/K1b.7a.md) | 1–382 | title, background, §1 diagnostic criteria and classification, §2 risk assessment and aspirin prophylaxis | `HDP-R001`–`HDP-R229` |
| [K1b.7b](prompts/K1b.7b.md) | 383–550 | §3 prenatal monitoring and laboratory surveillance | `HDP-R230`–`HDP-R599` |
| [K1b.7c](prompts/K1b.7c.md) | 551–983 | §4 antihypertensive therapy, §5 magnesium sulfate | `HDP-R600`–`HDP-R1399` |
| [K1b.7d](prompts/K1b.7d.md) | 984–1428 | §6 delivery timing and intrapartum management, §7 postpartum care and long-term follow-up | `HDP-R1400`–`HDP-R2299` |
| [K1b.7e](prompts/K1b.7e.md) | 1429–1678 | §8 coding reference, §9 references, conclusion; the source-wide reconciliation (§8.1.6) | `HDP-R2300`–`HDP-R2599` |

Every top-level section opens with a three-line banner (rule, `SECTION n` title, rule). Each part after the first starts at the opening rule of its first section's banner, so each banner belongs to the section it opens. The ranges partition lines 1–1678 exactly once. The [K1b.7 parts](TRACKER.md#k1b7-parts) ledger in the tracker is the single source for ranges, record-ID blocks and acceptance digests; `check-batches.py` checks the partition, the banner positions, the block order and every prompt against it. The source stays one inventory row and counts once in every corpus total.

#### 8.1.2 Rows, states and acceptance

- **Aggregate row K1b.7.** It keeps its history (claim, assessment, decision request, blocker confirmation) and requires the five parts. It is never claimed, executed or reviewed as one batch. Its states: `changes-requested` (blocker confirmed) while the amending PLAN repair runs; `subdivided` from the PLAN re-acceptance until the final source acceptance; `accepted` after it. `check-batches.py` rejects the aggregate `ready`, `in-progress`, `in-review` or `awaiting-decision`, any part beyond `queued` while the aggregate is not `subdivided` or `accepted`, and the aggregate `changes-requested` under an accepted PLAN.
- **Part rows.** K1b.7a–K1b.7e are ordinary extraction rows with the full lifecycle of §6 (claim, review, repair, blocked submission, owner decision, method blocker, reopening). The serial chain is K1b.6 → K1b.7a → K1b.7b → K1b.7c → K1b.7d → K1b.7e. Only one nested row is `in-progress` at a time, and a later part is never claimed or repaired while an earlier part needs action.
- **Provisional acceptance.** A part whose row is currently accepted (rule 5) while the aggregate is `subdivided` is **provisionally accepted**. It unlocks only the next part. It never unlocks K1b.8 or K1c.
- **Final source acceptance.** The K1b.7e reviewer, in one commit: accepts K1b.7e; appends `**Verdict — accepted**` to `reviews/K1b/K1b.7.md` citing the K1b.7e review; sets the aggregate `accepted`; promotes K1b.8. The aggregate `accepted` makes every part's acceptance final. `check-batches.py` rejects the aggregate `accepted` while any part is not currently accepted (premature aggregate acceptance) and K1b.7e accepted while the aggregate is not (incomplete final acceptance). K1b.8 can leave `queued` only when K1b.1–K1b.6, every part and the aggregate are currently accepted.
- **Promotion.** The PLAN reviewer who accepts the amendment sets the aggregate `subdivided` and promotes K1b.7a. The reviewer who accepts part n promotes part n+1 under rule 2.

#### 8.1.3 The cumulative records file

There is exactly one records file, `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json`, in `k1-records/3` under PROTOCOL r3. K1b.7a creates it; each later part extends it.

- **Document identity.** The file carries exactly: `schema` `k1-records/3`, `protocol` `PROTOCOL.md r3`, `idPrefix` `HDP`, `source.file` `hypertensive-disorders-pregnancy-care-pathway.txt` and `source.sha256` `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e`. The values come from the method lock and the inventory. Every record ID is `HDP-Rnnn`, every group ID `HDP-Gnn`, and every record's `source` names the same file and hash. `check-batches.py` enforces this (`identity:`) in every run: initial extraction, partial validation, the ordinary check, digests, repair and final acceptance. The accepted checker (`check-records.py`) and its r2 support are unchanged; identity is a pack rule for this file only.
- **Region.** A part's region is the coverage segments and records that start in its line range, plus the groups with a member record there.
- **Acceptance digest (the one authoritative digest).** A part's ledger value is the SHA-256 of the canonical JSON of `{identity, region}`, where identity is the five document-identity members above and region is the part's region. Two exact adjustments are made, and nothing else is normalized:
  - each *authorized* declared earlier-part addition on the part's records (§8.1.3 change classes) is removed once;
  - for the pre-update view only, each pending later-reference update (§8.1.7) is put back to its old target.

  `check-batches.py --digest <part>` prints this value; the ordinary check, `--partial` and the review instructions use the same function. It is authoritative only when the file passes the identity, change-authorization and later-reference update checks: on any `identity:`, `changes:` or `updates:` error it prints the errors on stderr, prints no digest and exits 1 (repair 5, O1). It never compares the part's own ledger value, so an executor computes a first or repaired digest before entering it. `--digest <part> --raw` prints the unadjusted `{identity, region}` digest, as a diagnostic only; it is never written to the ledger. An unauthorized change is never removed: it stays in the region, so the digest fails (`preserve:`) and the declaration is reported (`changes:`). Because identity is inside every digest, a header change between parts fails every recorded digest even when no region changed.
- **Source order and IDs.** Each part appends coverage segments, groups and records for its own range only, after the earlier parts' content, in source order. Its record IDs come from its own block in the ledger. The schema allows gaps, so later parts never depend on earlier counts. Group IDs continue sequentially (`HDP-G01` upward, the next unused number); a group never spans parts.
- **Change classes.**

  | Change to the file | Class | Authorized by | How the reviewer identifies it |
  |---|---|---|---|
  | coverage, groups and records inside the part's own range and block | ordinary append | the part's review | `--partial` and the part's acceptance digest |
  | adding a relation, or the pattern it implies, to an earlier part's record, to complete a recorded cross-part dependency whose correct direction places it on the earlier record (§8.1.4 case 2); or adding to an earlier record the participation pattern that a later part's relation targeting it derives (`alternative-to`, `conflicts-with`, `shares-evidence-with`) | explicit reconciliation | the reviewer of the declaring part | a row in the declaring artifact's `## Earlier-part changes` table bound to one exact obligation (below); `check-batches.py` validates the binding, removes each authorized addition once and recomputes the earlier part's acceptance digest, which must equal its ledger value |
  | any other change to an earlier part: a condition, statement, logic, modality, ambiguity, coverage segment, group, ID, record insertion or removal, or relation removal | reopening of that part | an independent reviewer (rule 9) | the reopened verdict; until then the changed region fails its digest (`preserve:`) |

  A relation's direction is never reversed to avoid editing an earlier record.

- **Exact change authorization.** The `## Earlier-part changes` table has the columns `Change | XD | Record | Field | Added value`. Each row adds one value and is bound to one obligation:
  - `Change` is `C-7x-` plus a canonical ASCII number (`01`–`99`, then `100` upward; never `00`, an extra leading zero or a non-ASCII digit), where x is the declaring part (the artifact the row is in); IDs and (record, field, value) triples are unique.
  - `Field` is `relations` or `patterns`; nothing else is ever added to an earlier record.
  - `Record` belongs to a part earlier than the declaring part.
  - `XD` names a `relation` row whose status is `recorded`; its triple (Origin record, Relation, Target record) exists in the file. The changed record is an endpoint of that triple, and the declaring part holds the *other* endpoint: only the part that extracts the later endpoint completes the obligation.
  - A **relation write** goes only on the origin, the record that stores the relation (PROTOCOL §8.1). Its value is exactly `{"type": <row Relation>, "target": <row Target record>}`, optionally with a `note`, present exactly once on the record. A relation is never written on its target and never reversed to fit this rule.
  - A **pattern addition** goes on an endpoint where r3 derives the pattern from that relation. The endpoints come from the locked checker (`check-records.py` `part` and `src_of`, read by `check-batches.py` without running it):

    | Relation | Stored on | Pattern | Derived on | Earlier-part change needed | XD row that may authorize it |
    |---|---|---|---|---|---|
    | `depends-on` | origin (consumer) | `dependent-decisions` | origin only | origin earlier: relation write + pattern | the recorded row; its target is in the declaring part |
    | `follows` | origin (follow-up) | `conditional-follow-up` | origin only | origin earlier: relation write + pattern | the same |
    | `alternative-to` | origin (alternative) | `alternative-recommendations` | both endpoints | origin earlier: relation write + pattern on the origin; target earlier: the pattern on the target only (the relation stays on the later origin) | the recorded row; the other endpoint is in the declaring part |
    | `conflicts-with` | one endpoint, stored once | `conflicting-recommendations` | both endpoints | as `alternative-to` | the same |
    | `shares-evidence-with` | one endpoint, stored once | `shared-evidence` | both endpoints | as `alternative-to` | the same |
    | `restates` | the later occurrence; target: the earlier first occurrence(s) | none | — | none: the later record stores it | — |
    | `refines` | the later occurrence; target: the earlier occurrence | none | — | none: the later record stores it | — |
    | `exception-to` | the exception; target: the rule | none | — | exception earlier, rule later: relation write only; exception later: none | the recorded row; the rule is in the declaring part |
    | `about` | the omission; target: the record it concerns | none | — | omission earlier, concerned record later: relation write only; omission later: none | the recorded row; the concerned record is in the declaring part |

    Direction comes from PROTOCOL §8.1, never from which part is being written: an earlier record never `restates` or `refines` a later one. A pattern is never added to the target of `depends-on` or `follows`.
  - **Omissions across parts.** An omission is a record (PROTOCOL §10) with `unstated-clinical` provenance, `unspecified` modality, a null cue, a citation of the text that creates the gap and `missing-source-information`. That pattern comes from the omission's own provenance, not from `about`. Where the record it concerns exists, the omission stores `about` to it, in the same part or another; a cross-part `about` has one `recorded` row like any other relation. The statement never supplies the missing requirement, threshold, timing, action or authority.
  - **Records absent under a reading.** A record with an `absent` reading stores no relation, and no relation of any type targets it (PROTOCOL §9, §16.4; checker `E-REF`). A possible link to or from it is described, not recorded: the ledger row gets status `reading-dependent`, with a Rationale that names the ambiguity and the reading under which the link would hold; an ambiguity on the current part's own record also describes it. Nothing is stored, so no participation pattern follows, in `patterns` or in `readingDependentPatterns` (which is never an earlier-part change), and the earlier part is not reopened for it. The cases differ:

    | Situation | Treatment |
    |---|---|
    | the record exists under every reading, only its conditions differ | a relation that holds under every reading is recorded as usual, with its pattern where the table derives one |
    | the record is absent under at least one reading | no stored relation to or from it: `reading-dependent` row |
    | both records exist, but the relation holds only under some readings | `reading-dependent` row |
    | the examination shows the earlier extraction is wrong (e.g. an incorrect ambiguity, or a wrongly represented record) | `defect` row; reopening by a reviewer (§8.1.4 case 7) |

    *Synthetic example.* Earlier R001 reads "it governs A" / `absent`; later R230 offers an alternative to A. R230 stores no `alternative-to`, R001 gains no pattern, and the row is `reading-dependent`. If R001 instead existed under both readings, with different conditions, and the alternative held under both, R230 would store `alternative-to` R001 and declare `alternative-recommendations` on R001.
  - A pattern value must be a pattern the accepted checker derives (`ANALYST_PATTERNS` `repeated-assessment` and `other` are never added this way), present exactly once on the record. **Exact attribution** is proved with three runs of the unchanged accepted checker on the file with the declared pattern removed from the record: (A) without every relation between the record and a part later than its own, the checker must *not* report `structure requires '<pattern>'` for the record (the pattern is new); (B) with only the cited XD row's relation restored to A, at whichever endpoint stores it, the checker *must* report it (the named relation derives it by itself); (C) on the full file it must report it (the final document still requires it). A fails an existing value declared as new; B fails a borrowed obligation, including one on the same record (`wrong obligation`); C fails an unrelated pattern. Several relations that each derive the pattern need one pattern row, citing any one of them; removing one relation from the final file is not the test, because another may still derive it. On the origin, the pattern row's XD row also adds the relation to the same record.
  - Every failure is reported by change ID (borrowed XD, wrong record, target, direction or declaring part, duplicate, absent value, removal, any other field). The value is then *not* removed from the digest, so the earlier part also fails `preserve:`. No new pattern taxonomy is introduced.
- **Reproducible earlier evidence.** Each accepted part keeps its ledger digest, and its review names the accepted commit. `git show <commit>:<records path>` with `--digest` reproduces the value, and every `check-batches.py` run recomputes the current regions against the ledger.
- **Renumbering.** A repair that inserts a record renumbers only within its own part's block, with fresh IDs (retired IDs are not reused). The crosswalk goes in its artifact. A later record whose relation targets a retired ID is updated to the new ID in the same repair. Each such update is declared in the repairing part's `## Later-reference updates` table (`Change | Record | Relation | Old target | New target`). An update is valid only if all of the following hold:
  - the record is in a later part;
  - the old target is a retired ID of the repairing part's block, absent from the file;
  - the new target is a record of the repairing part;
  - the record carries exactly one such relation to the new target and none to the old one.

  The affected later part is then revalidated (§8.1.7).
- **Identifiers and capacity** (PLAN repair 8, [D-K1b-4](../DECISIONS.md#4-raised-decisions) items 6–7). Record IDs are `HDP-R` plus a canonical ASCII number: `R001`–`R999`, then `R1000` upward without a leading zero (K1a PROTOCOL r3 §17). Group IDs are `HDP-G01`–`HDP-G99`, then `HDP-G100` upward. Change IDs are as above, and `XD-7x-` IDs as in §8.1.4. Nothing is normalized: `R000`, `R01`, `R0999`, `R01000`, `G00`, `G0100` and non-ASCII digits are errors. IDs compare by digit count, then digits. A check or verifier never converts an unbounded suffix with `int()` and never reads a fixed-width slice of an ID. The accepted K1b.7a verifier's `int(id[-3:])` reads `HDP-R1100` as 100: it stays as accepted evidence and is not copied ([PLAN Repair 8](../artifacts/K1b/PLAN.md) gives the replacement). A canonical ID outside the part's own block is an error (`hdp:`). Capacity: K1b.7a 229 (R001–R229, unchanged), K1b.7b 370, K1b.7c 800, K1b.7d 900, K1b.7e 300; `HDP-R2600` upward belongs to no part. A part that would overflow its block stops with a blocked submission naming a planning defect (PLAN repair). Record or group numbers beyond `R999` or `G99` are not a stop condition.
- **Never.** Placeholder requirements, fake coverage, dummy conditions or fictional future records to satisfy a check. An earlier part is never covered or represented by a later one.

#### 8.1.4 Cross-part dependency ledger

Every part artifact contains a `## Cross-part dependencies` table with the columns:

| ID | From part | Kind | Source lines | Anchor record | Anchor condition | Cited lines | Expected target | Relation | Evidence | Why not final | Status | Origin record | Target record | Rationale | Gate |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|

- **IDs** are `XD-7x-n`, where x is the part that discovered the obligation (`From part`) and n is a positive ASCII decimal number with one spelling: `01`–`09` with exactly one leading zero, then `10` upward with none (`XD-7b-99`, `XD-7b-100`, `XD-7b-1000`; never `XD-7b-1`, `XD-7b-001`, `XD-7b-0100` or non-ASCII digits). There is no upper bound, and IDs need not be contiguous or ordered. They are stable for the life of the source, unique within every table, and never reused for another obligation. Every ID written before repair 7 (`XD-7a-01`–`XD-7a-31`) is already canonical and stays byte-identical ([D-K1b-3](../DECISIONS.md#4-raised-decisions)).
- **Kind** is `relation` (a relation between records of different parts) or `forward-citation` (a condition whose cited lines lie in a later part).
- **The discovering part is not the semantic origin.** `Anchor record` is the record where the obligation was found. `Origin record` and `Target record` are the relation's actual endpoints once it is recorded, in the direction PROTOCOL r3 gives. They may differ from the anchor; for example, a candidate found on R001 may be resolved as R340 depends-on R001.
- **Relation** is a PROTOCOL r3 relation type (no new vocabulary); `—` for a forward citation.
- **Status by kind:**

  | Status | relation | forward-citation | Meaning |
  |---|---|---|---|
  | `open` | yes | yes | not yet examinable |
  | `recorded` | yes | no | the Origin record carries the relation to the Target record |
  | `unsupported` | yes | no | examined and not supported; the rationale is kept |
  | `reading-dependent` | yes | no | the relation exists only under an unresolved reading: described, not recorded (PROTOCOL §7.17, §9) |
  | `citation-verified` | no | yes | the cited lines are analyzed, the condition and its citation are unchanged, and the accepted checker reports nothing for that condition |
  | `defect` | yes | yes | it reveals a defect in an earlier part (case 7) |

  Every status other than `open` needs a `Rationale`. A verified citation is not a dependency and creates no relation.
- **Gate** names the part or the final reconciliation that must resolve the row.

**Exact matching.** A recorded row is matched on the directed triple (Origin record, Relation, Target record), after the later-reference crosswalk (§8.1.7), never on the whole relation object. A relation's optional `note` therefore never breaks matching, and the full object, note included, stays protected by the acceptance digest. `check-batches.py` requires:
- unique IDs in every table;
- both records exist and lie in different parts;
- the triple exists in the file, in the recorded direction and with the recorded type (a reversed relation, a wrong origin, target or type, and a row without a relation are rejected);
- exactly one recorded row for each cross-part relation in the file (an omitted dependency and two rows with the same triple are rejected). Duplicates are counted, never hidden by a set conversion.

A same-part relation is never recorded in the ledger.

**Carry-forward identity.** Each part artifact carries every row of the previous part's table with its current disposition; a row that disappears is rejected. The fields `From part`, `Kind`, `Source lines`, `Anchor condition`, `Cited lines`, `Expected target` and `Evidence` are fixed for the life of the ID. `Anchor record` is fixed once it is set. A change to any of these is rejected as a reused ID, and the original evidence is never rewritten. Resolution changes only `Relation`, `Why not final`, `Status`, `Origin record`, `Target record`, `Rationale` and `Gate`:
- an unknown target resolved: Status `recorded`, with Origin, Target and Relation set (in either direction);
- a candidate found unsupported or reading-dependent: Status and Rationale;
- a forward citation verified: Status `citation-verified` and Rationale;
- a defect: Status `defect`, with the finding cited in Rationale.

**Cases.**
1. *A later record depends on an earlier record.* The later part records the relation on its own record (ordinary append), with a `recorded` row.
2. *An earlier record refers to a later definition.* The earlier part opens a row naming the expected target section. The part that extracts the target examines it. If the relation is supported and its direction places it on the earlier record, that part adds it as a declared earlier-part change and marks the row `recorded`. Otherwise it records the disposition.
3. *A later section refines an earlier instruction.* The relation is recorded on the later record in the direction PROTOCOL r3 gives, with a `recorded` row, after the same-action, population, occasion and timing tests.
4. *A potential conflict between parts.* The later part examines it: `recorded` (`conflicts-with`, both sides cited, overlap demonstrated), `unsupported` (complementary, different population, timing or scope), or `reading-dependent`.
5. *An apparent relationship proves unsupported.* The row stays, with status `unsupported` and the rationale. Shared terminology alone never creates a dependency.
6. *A relationship depends on an unresolved reading*, or one of its records is absent under a reading. Status `reading-dependent`: described, not recorded, with no pattern and no reopening (§8.1.3). The source ambiguity itself stays represented under r3.
7. *A cross-part reference reveals a defect in an earlier part.* Status `defect`, with a finding in the current artifact. If the current part can still be extracted faithfully, it continues and its reviewer reopens the earlier part (rule 9). Otherwise the executor submits a blocked submission naming the earlier part in `Affects`. The current executor never edits the earlier part beyond §8.1.3.

**Forward citations.** A condition whose cited lines lie in a later part gets one `forward-citation` row. The row names the originating part (`From part`), the record (`Anchor record`), the condition (`Anchor condition`), the exact cited line range (`Cited lines`, as in the condition's `source.lines`), the expected later part (`Expected target`) and the evidence.
- While the row is `open` and its lines lie beyond the extracted extent, it excuses exactly one accepted-checker diagnostic: E-EXCLUDED for that record, that condition and those lines. Any other condition, or any other line, is not excused.
- An `open` row whose cited lines lie in a part that is submitted (accepted, or in review and not blocked) is an error. The part that extracts the lines verifies the citation or reports a defect.
- `citation-verified` requires all of the following:
  - the record and condition exist;
  - the condition's `source.lines` still equal `Cited lines`;
  - every cited line lies in an `analyzed` coverage segment;
  - the unchanged accepted checker reports no diagnostic for that condition.

  A premature verification (lines not yet analyzed), a citation into excluded material, a removed condition and a citation changed after verification all fail. The last three are not verifiable at all: the part reports them under case 7 (status `defect`).
- At final acceptance no row is `open` or `defect`, and the full checker passes with nothing excused.

#### 8.1.5 Partial and final validation

The accepted checker requires full coverage, and it is not changed. These concepts govern every run:

- **(A) The current part.** The part being submitted or validated (`--partial <part>`), or none for the ordinary check.
- **(B) The extracted extent.** Lines 1 to the end of the last part *with content*, where content means a state other than `queued` or `ready`. In an initial extraction this is the current part's end. During an earlier part's repair it includes every later part that already has content, so the repair is validated with the later content still in the file. Records, coverage segments and groups are allowed only in parts with content. A record, segment or group in a `queued` or `ready` part is unauthorized future coverage (`hdp:`).
- **(C) The protected regions.** Every part that is accepted, or in review and not blocked, keeps its ledger digest, which must equal its current acceptance digest (§8.1.3). During an earlier part's repair, a later part returned to `changes-requested` keeps the digest recorded at its last submission; the reopening reviewer records it if absent. A later part still being written (`in-progress`, `awaiting-decision`) has no submitted region yet; its digest is recorded at its submission. A part's partial validation never stands for its acceptance; only its row state does.
- **(D) The authorized changes.** These are the current part's own region; declared earlier-part additions (§8.1.3); and, for a repair, declared later-reference updates (§8.1.7). Anything else in a protected region fails its digest: a later record deleted or renumbered, a later condition edited, a later relation retargeted without a declaration, a header change.

| Check | Performed by | When |
|---|---|---|
| source identity and excerpts, IDs and source order, condition references, logic, groups, patterns, relations to existing records, ambiguity rules, modality cues | the unchanged accepted checker, run by `check-batches.py` on the whole cumulative file. While the extent ends before line 1678, the only permitted diagnostics are the single `E-COVER … coverage ends at <extent end>, file has 1678 lines` and the E-EXCLUDED of an open forward citation, matched exactly (§8.1.4). With the extent at line 1678 nothing is permitted. | `--partial <part>` always; the ordinary check whenever every part with content is a complete submission |
| document identity; coverage ends exactly at the extent; nothing in a `queued` or `ready` part; records inside their part's range and ID block; no segment, record or group across a boundary; duplicate source occurrence; protected regions unchanged except authorized changes; declared additions and updates valid; cross-part ledger matching, uniqueness and carry-forward identity; forward-citation status | `check-batches.py --partial` and every plain `check-batches.py` run (stateless, from the tracker, ledger, artifacts and file) | every part, and on every later run |
| semantic correctness: statements, conditions, polarity, modality, ambiguity readings, relation support, pattern membership, omissions, interpretations | the part's semantic verifier (executor) and the independent reviewer reading the source | every part |
| full coverage, `--controls`, every pattern total over the whole file, the full semantic verifier over the whole file | the unchanged accepted checker and `check-batches.py --controls`, with no classification | K1b.7e only (and any validation whose extent reaches line 1678) |

The current part's own ledger digest is not compared during its own `--partial` run: the executor writes it at submission from `--digest`. A partial pass is never reported as an accepted-checker pass. Only a run whose extent is line 1678 and which permits no diagnostic (K1b.7e's `--partial`, and the ordinary check once every part is submitted) is a K1a checker acceptance of the file.

#### 8.1.6 Final source-wide reconciliation (K1b.7e)

Besides extracting lines 1429–1678, K1b.7e writes a dedicated `## Source-wide reconciliation` section in its artifact covering:
1. complete coverage of lines 1–1678;
2. exact record and group inventories;
3. reconciliation of each part's provisional counts with the final checker summary;
4. a disposition for every cross-part ledger row;
5. verification of every cross-part relation;
6. cross-part contradiction and overlap review;
7. repeated and refined requirement review across parts;
8. consistent handling of classifications and references;
9. timing and numeric boundary consistency;
10. requirements lost at section boundaries;
11. duplicate records introduced by subdivision;
12. reconciliation of omissions and unstated conditions;
13. the full semantic verifier results;
14. the full accepted checker and controls;
15. verification of every earlier part's accepted content (acceptance digests at the accepted commits and now; every part currently accepted);
16. an exact explanation of every authorized earlier-part change and later-reference update;
17. every forward citation `citation-verified` (or `defect` resolved by a reopening), with no exemption left;
18. the document identity unchanged since K1b.7a (every recorded digest reproduces).

Its fault set includes:
- a missing boundary line;
- an overlapping boundary;
- an omitted cross-part dependency;
- an incorrect cross-part target;
- a reversed relation;
- an unauthorized change to an earlier part;
- a duplicate source occurrence;
- a change to a previously accepted condition;
- a stale provisional acceptance;
- a premature aggregate acceptance;
- a full-file checker failure hidden by an earlier partial success;
- a duplicate ledger row for one relation;
- a borrowed dependency ID in an earlier-part change;
- an analyst or underived pattern added to an earlier record;
- a pattern attributed to an obligation whose relation does not derive it (borrowed obligation);
- a participation pattern missing on an earlier target, or an origin-only pattern added to a target;
- a header changed after a part's acceptance;
- an unverified forward citation at final acceptance.

K-012, K-013 and K-014 receive their source-level contribution here.

#### 8.1.7 Reopening and revalidation

- **Reopening a part.** An earlier part is reopened by an independent reviewer under rule 9, citing the evidence (for example a later part's `defect` row). Then:
  - a later part that is `ready` returns to `queued`, and one that is `in-progress` or `in-review` finishes its cycle;
  - dispatch takes the earliest repair;
  - other parts stay accepted unless the evidence names them.
- **Revalidating later parts.** A later part whose region changes because of the repair (a declared later-reference update) keeps its ledger digest, which matches its pre-update view, while the repair is open. Once the repaired part is re-accepted, `check-batches.py` rejects the later part as currently accepted until it is reopened (`changes-requested`) and resubmitted with the digest of its updated region. Its re-review is limited to the change. Any undeclared change to a later region fails its digest at once.
- **Order.** The order avoids circular dependency because each step relies only on evidence fixed in an earlier step:
  1. **Reopen.** An independent reviewer reopens the earlier part (rule 9). Later parts in `ready` return to `queued`; later parts in progress or in review finish their cycle.
  2. **Preserve the baseline.** Every later part with submitted content keeps its ledger digest as the protected baseline. The reopening reviewer records one for a returned part that lacks it.
  3. **Repair.** The executor changes only the earlier part's region, with fresh IDs from its block and a crosswalk.
  4. **Identify affected later references.** Every later relation whose target was retired; every ledger row whose origin or target changed.
  5. **Update or mark them.** Each update is declared in `## Later-reference updates`. A later relation that would need any other change (statement, condition, a different target) is not edited: the later part is reopened under rule 9.
  6. **Revalidate.** `--partial <earlier part>` validates the whole extent with every protected later region; the reviewer re-reviews the repair.
  7. **Restore acceptance.** The repaired part is re-accepted. Each later part holding an updated reference is reopened in the same review, resubmitted with its new digest and re-reviewed for that change only. No dependency becomes valid silently: until then, the check reports it as not currently accepted.
  8. **Resume.** Dispatch continues with the earliest open item (`--next`).
- **Historical and current acceptance.** An `accepted` verdict in a review file is historical and is never erased. A part is *currently* accepted only when its row is `accepted`, its acceptance digest matches the ledger, and no accepted repair has updated a reference in it since. Final acceptance requires every part to be currently accepted.
- **After final acceptance.** If any part is reopened after the aggregate was accepted, the same review appends `**Verdict — reopened** Reason: …` to `reviews/K1b/K1b.7.md`, sets the aggregate `subdivided` and reopens K1b.7e, because the source-wide reconciliation must be redone. K1b.8, if beyond `queued`, is set `changes-requested` as rule 9 requires.
- **Evidence.** Verdict history is append-only. A later discovery never erases an earlier verdict and never silently invalidates an unrelated accepted part.

## 9. Not changed

The accepted K1a protocol, schema, checker, classification and pilot; the corpus; the Composition SPEC boundaries; K1c and later slices; C3; every earlier artifact, review and tracker entry.
