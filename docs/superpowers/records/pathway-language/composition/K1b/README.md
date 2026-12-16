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
| [check-batches.py](check-batches.py) | Completeness, serial-order, state and method-lock checks; `--next` (dispatch), `--scope` (change scope, §6.1), `--self-test` and `--lifecycle` (synthetic fixtures), `--controls` and `--sample` |

Outputs live in the existing Composition locations:

| Item | Path |
|---|---|
| Records of batch K1b.n (n = 1–7) | `artifacts/K1/records/<stem>.json`, the path in the inventory; `<stem>` is the manifest file name without `.txt` (and `.docx`), as for the pilot |
| Batch artifact (n = 1–7) | `artifacts/K1b/K1b.n.md` |
| Batch review (n = 1–7) | `reviews/K1b/K1b.n.md` |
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
- Whoever changes K1b.8's state changes the parent row in the same commit. `check-batches.py` rejects any disagreement. The parent therefore cannot be accepted without a currently accepted K1b.8, and K1b.8 cannot be `ready`, `in-progress`, `in-review` or `accepted` unless all seven extraction batches are currently accepted. K1c cannot leave `queued` unless the parent is accepted.
- The K1b.8 review is the parent review. It is recorded in `reviews/K1b.md` and checks the batch criteria and the original K1b acceptance criteria together.

## 6. Transitions

The Composition states and transition table apply ([tracker](../TRACKER.md#allowed-transitions)). `check-batches.py` enforces the rules below on the real pack; `--next` prints the single next action; `--self-test` and `--lifecycle` exercise them on synthetic fixtures. Batch-specific rules:

1. **Dispatch** (`check-batches.py --next`). In order, the first that applies:
   - K0 or K1a not `accepted`: its repair, claim, review or decision comes first. A confirmed method defect (§7) therefore has priority. The parent row is not an active claim;
   - a nested row `in-progress`: that claim continues, and nothing else is claimed;
   - else take the **earliest** nested row (tracker order PLAN, K1b.1 … K1b.8) that is not `accepted`. If it is `changes-requested`, repair it; if `in-review`, review it; if `awaiting-decision`, wait for the owner; if `ready`, claim it; if `queued`, promote it (rule 2).

   A later row is never claimed or repaired while an earlier row needs action. Exactly one action is next, and at most one row is claimable.
2. **Promotion and serial order** (`queued → ready`). Promotion happens by the reviewer who accepts the predecessor, or by an executor at dispatch. Conditions:
   - PLAN `accepted`, K1a `accepted`;
   - every earlier batch **currently accepted** (rule 5);
   - no nested row `changes-requested` or `in-progress`;
   - no other row `ready`.

   For K1b.8, "every earlier batch" means all seven. A batch that is beyond `queued`, in any state, requires every earlier batch to be currently accepted or **reopened** (rule 9). A batch that was never accepted cannot be stepped over in any state.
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

| | Planning (PLAN and its repairs) | Extraction (K1b.1–K1b.7) | Consolidation (K1b.8) |
|---|---|---|---|
| Authorized inputs | D-K1b-1, the K1a artifact and review, the manifest, the classification, the pack | its source, the method-lock files, the K1a artifact and review, earlier accepted batches | all eight records files (read-only), every batch artifact and review, the manifest, the classification, the method-lock files |
| May change | any file under `K1b/`; `artifacts/K1b/PLAN.md`; the top-level `TRACKER.md` (K1b row only), `DECISIONS.md`, `README.md`, `EXECUTE.md`, `REVIEW.md`, `SPEC.md`, `prompts/K1b.md` | its records file, `artifacts/K1b/K1b.n.md`, its own batch row and log entry, `DECISIONS.md` | `artifacts/K1b.md`, `artifacts/K1/missing-information.md`, the K1b.8 row and parent row with log entries, `DECISIONS.md` |
| Never | the method-lock files or table, records, reviews, `CASES.md`, the corpus | other batches' records or rows, the method lock, the inventory, the parent row, reviews | any records file (all eight are read-only), other batch rows, the method lock, the inventory, reviews |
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

Only the owner's decision approves the split. Once the owner approves, an independent reviewer reopens the accepted PLAN (§6 rule 11), citing the decision. The batch becomes `changes-requested` and the earlier accepted batches stay accepted. The amended inventory, prompts and checker data (new part rows and their scope) are then made and reviewed as a PLAN repair, before any part is claimed. No other change of scope is authorized; this plan authorizes no split.

## 9. Not changed

The accepted K1a protocol, schema, checker, classification and pilot; the corpus; the Composition SPEC boundaries; K1c and later slices; C3; every earlier artifact, review and tracker entry.
