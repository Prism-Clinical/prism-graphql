# K1b subdivision planning record

Status requested: in-review (never "accepted"). Planning only: no batch executed, no source extracted.
Base commit: `7be2e3c162cedd8bdcfc2ccf465b84ac39b1c426` (K1a accepted). Date: 2026-12-16. Branch: `feat/ppl-composition-workstream`. `main` unchanged at `6a7be52` since the previous accepted slice.

## 1. Authority and starting state

Owner authorization recorded verbatim as [D-K1b-1](../../DECISIONS.md#4-raised-decisions): a scope deviation under the OG-NEW process, covering planning and subdivision only. It does not authorize semantics, clinical interpretations, changes to extraction rules or execution of any batch; this package uses nothing beyond it.

Verified at the base:
- the worktree is clean;
- PLAN, K0 and K1a are `accepted`;
- K1b is `ready` and unclaimed;
- K1c–K9 are `queued`;
- no slice is `in-progress`.

## 2. What was created or changed

| File | Change |
|---|---|
| [K1b/README.md](../../K1b/README.md) | Subdivision specification: authority, files, outputs, case preservation, parent/child rule, transitions, methodology defects, further subdivision |
| [K1b/TRACKER.md](../../K1b/TRACKER.md) | Method lock, source inventory and batch status (single source for all three) |
| [K1b/EXECUTE.md](../../K1b/EXECUTE.md), [K1b/REVIEW.md](../../K1b/REVIEW.md) | Common batch execution and review protocols; planning-package review (REVIEW §6) |
| [K1b/ARTIFACT-TEMPLATE.md](../../K1b/ARTIFACT-TEMPLATE.md) | Batch artifact template |
| [K1b/prompts/](../../K1b/prompts/) | `K1b.1.md`–`K1b.7.md` (one per source, from one template), `K1b.8.md` (consolidation) |
| [K1b/check-batches.py](../../K1b/check-batches.py) | Completeness, dependency, state and method-lock checks; `--self-test`; `--controls`; `--sample` |
| `TRACKER.md` | K1b row → `in-progress` (derived, not a claim) with a link to the batch tracker; routing note; dated log entry |
| `DECISIONS.md` §4 | D-K1b-1 row (approved, verbatim) |
| `prompts/K1b.md` | New "Subdivision" section; Requires, cases, work and acceptance unchanged |
| `EXECUTE.md` §1, `REVIEW.md` preamble, `README.md`, `SPEC.md` §4 | One routing sentence or line each |

Unchanged:
- the K1a protocol, schema, checker, classification and pilot (hash-pinned);
- the corpus and manifest;
- CASES.md;
- every artifact, review and earlier tracker entry;
- K1c–K9 prompts;
- C3.

## 3. Batch structure and dependencies

| ID | Content | Requires | State now |
|---|---|---|---|
| PLAN | this subdivision | K1a | in-review |
| K1b.1 | hyperthyroidism (321 lines) | PLAN, K1a | queued |
| K1b.2 | gestational diabetes (420) | K1b.1 | queued |
| K1b.3 | UTI (585) | K1b.2 | queued |
| K1b.4 | GERD (615) | K1b.3 | queued |
| K1b.5 | chronic hypertension (643) | K1b.4 | queued |
| K1b.6 | prior uterine surgery (895) | K1b.5 | queued |
| K1b.7 | hypertensive disorders (1678) | K1b.6 | queued |
| K1b.8 | consolidation of all eight sources; produces `artifacts/K1b.md` and `artifacts/K1/missing-information.md`; its review is the parent review | K1b.1–K1b.7 | queued |

The proposed decomposition was kept, and its order already runs from the smallest source to the largest. A method problem therefore shows up on the shortest documents first. The chain is serial: one batch is eligible at a time. K1c still requires parent K1b, which follows K1b.8.

## 4. Source inventory verification

All 10 manifest entries were verified with `sha256sum` against [manifest.json](../../../corpus/manifest.json) and against `corpus-classification.json` (K1a): 10/10 match. Each entry appears exactly once in the [inventory](../../K1b/TRACKER.md#source-inventory):
- seven care-plan sources are assigned for extraction, one per batch;
- the GBS care plan is the accepted pilot (K1a), consolidated by K1b.8 and never re-extracted;
- the two design discussions are not extracted.

Prefixes are `THY`, `GDM`, `UTI`, `GERD`, `CHTN`, `UTSURG` and `HDP`, plus the pilot's `GBS`: all unique and valid for the checker's `idPrefix` rule. Record paths follow the pilot's convention (`artifacts/K1/records/<stem>.json`, the stem being the manifest name without `.txt`), as K1c expects. No records or batch artifacts were created.

Source inspection was limited to hashes and line counts; no clinical content was read.

## 5. Parent and child trackers

The parent K1b row is derived from K1b.8 ([README §5](../../K1b/README.md#5-parent-and-child-status)): it stays `in-progress` until K1b.8 reaches `in-review`, then takes K1b.8's state. Consequences:
- **No premature parent acceptance or K1c:** the parent can be accepted only with an accepted K1b.8, and K1c can leave `queued` only after that.
- **No deadlock:** the parent row is not an active claim, so a K1a methodology repair can still be claimed while batches wait.
- **No competing work:** the parent blocks every other top-level slice.

`check-batches.py` enforces all three points, and scenario T5 replays the deadlock case.

## 6. Decisions made in planning (for review)

1. **A nested pack** (`composition/K1b/`) instead of top-level rows. `check-pack.py` and the accepted top-level workflow are unchanged except for one routing sentence each.
2. **The K1b.8 review is the parent review** (`reviews/K1b.md`), so the parent gets no separate review step that could disagree with K1b.8.
3. **The parent's `in-progress` is derived, not claimed.** The other options were leaving the parent `ready` (an executor could then claim K1b as one slice under the old prompt) or adding a state (which would change the top-level state machine).
4. **Reviewer samples are seeded by the review target commit** (`check-batches.py --sample`). The executor cannot choose the sample before committing, and anyone can reproduce it.
5. **Each batch reuses one negative-control set** (`check-batches.py --controls`) built on the accepted checker. Controls that do not apply to a source are reported as N/A with a reason.
6. **The method is locked by hash.** Only an accepted K1a repair can change the lock, and it names the batches to revalidate (README §7).
7. **Reopening is local.** A reopened batch does not reopen other accepted batches unless the evidence names them (README §6 rule 9).

## 7. Verification

| Check | Result |
|---|---|
| `python3 K1b/check-batches.py` | 0 errors |
| `python3 K1b/check-batches.py --self-test` | all controls passed: 2 positive controls (the pack as committed; PLAN accepted with a review record and K1b.1 ready), 30 file mutations, 16 transition scenarios |
| `--controls` on the accepted GBS pilot (read-only use of the accepted checker) | 7/7 applicable controls fail with their code (E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP with E-LOGIC, E-CUE); the unmodified copy passes |
| `--sample` | deterministic for a given commit SHA; a non-SHA seed is a usage error (exit 2) |
| `check-pack.py`; `--self-test` | 0 errors (all links and anchors, including the new pack); all controls passed |
| `check-records.py --corpus-hashes`; on the GBS pilot; `--self-test` | 10 OK, pass; pass (0 problems), pilot unchanged; 89/89 |
| `node artifacts/K0/check-protected.js` (system Node 20.20.0) | 450 protected files, 0 problems |
| `git diff --cached --check` (new files included); `.github/scripts/ppl-whitespace.sh` | clean; PASS |

**Transition scenarios (self-test):**
- T1: a valid initial planning state;
- T2: K1b.1 eligible after planning acceptance;
- T3: normal progression through the seven batches, with one eligible step at a time;
- T4: repair and re-review of K1b.4, with K1b.5 waiting;
- T5: a blocked methodology issue. K1a is reopened and repaired first, batches are refused meanwhile, affected K1b.1 is revalidated and unaffected K1b.2 stays accepted;
- T6: premature consolidation refused;
- T7: parent completion and K1c readiness;
- N1–N8: isolated invariant violations.

**Fault injection** (disposable copies with the corpus alongside; the checker was byte-identical afterwards). Each of 16 invariants was disabled in turn. Every fault made its named control fail, the positive controls kept passing, and no fault produced a traceback.

| Fault | Caught by |
|---|---|
| parent derivation unchecked | mutation "parent accepted early"; T6 |
| self-acceptance allowed | mutation "self-accepted planning"; T7; N2 |
| several batches in progress | N1 |
| premature consolidation allowed | N7 |
| K1c gate unchecked | mutation "K1c promoted early"; T7 |
| records before claim allowed | mutation "records file before a claim"; N3 |
| method lock not compared | mutation "method lock changed" |
| inventory hash not compared | mutation "inventory hash differs from the manifest" |
| prefix uniqueness unchecked | mutations "duplicate prefix", "prefix equal to the pilot" |
| prerequisite structure unchecked | mutation "bypass" |
| batches before planning acceptance | mutation "batch active before planning acceptance" |
| batch work while K1a not accepted | T5; N4 |
| several ready rows | N6 |
| prerequisites of ready/in-progress unchecked | N8 |
| case owner unchecked | mutation "case owner changed" |
| original criteria unchecked | mutation "original K1b criterion removed" |

**Deviation during verification.** The first fault run exited 2 for every fault, because the disposable copy lacked the sibling corpus directory. That run was not counted. In the second run, 6 of 16 faults went undetected, because their controls also violated another invariant that masked them. Those controls (N1, N6, N7, N8, the hash, prefix and planning-acceptance mutations) were rebuilt so that each violates only its own invariant. The third run is the one in the table above.

## 8. Limitations

- **Independence is a process check.** The self-acceptance check proves that a linked review file with an accepted verdict exists. It cannot prove that the reviewer was independent; REVIEW §1 governs that.
- **The cycle detector is unreachable while the exact-prerequisite rule holds.** The "cycle" mutation is caught by that rule.
- **The sample seed is weak against a determined executor.** The executor makes the target commit, so they could in principle regenerate commits until the sample suits them. Reviewers may add records but never remove any.
- **Splitting a large source is only a procedure here.** Its mechanics (provisional part acceptance, one record file per source) are defined, but nothing has exercised them.
- **Parts of the parent/child rule are written convention.** The rule that the reviewer updates the parent row in the same commit is written down; the checker only detects a disagreement after the fact.

## 9. Handoffs

**Independent planning review:**

> Review the K1b subdivision planning package under docs/superpowers/records/pathway-language/composition/K1b/REVIEW.md §6. Record the verdict in reviews/K1b/PLAN.md. Do not execute any batch.

**After planning acceptance (K1b.1 ready):**

> Execute the next eligible K1b batch under composition/K1b/EXECUTE.md.

## Repair 1 — 2026-12-16 (review F1–F4)

Repair of the [planning review](../../reviews/K1b/PLAN.md) (changes-requested at `2df4b11`, review commit `d179fe9`), claimed at `57048f4` under Composition EXECUTE §9. The review and §§1–9 above are preserved; where this section differs from them, this section governs. Planning only: no source was extracted, no record created, and the K1a method, pilot, corpus, cases and accepted decisions are unchanged.

### R1. Reproduction (before any change)

Each finding was reproduced on disposable copies of `composition/` plus the sibling corpus, using the `2df4b11` checker and synthetic tracker states:

| Finding | Start state | Transition or mutation | Expected | Actual (2df4b11) |
|---|---|---|---|---|
| F1 | the K1b.8 required diff (`artifacts/K1b.md`, `artifacts/K1/missing-information.md`, `K1b/TRACKER.md`, `TRACKER.md`), and a planning-repair diff | apply REVIEW §1's allowed-file list | both allowed | both outputs, and four planning files, fall outside the list (blocking); the checker had no scope mode |
| F2 | PLAN accepted with a review | K1b.1 `in-review` with no records file (an early blocker) | a reviewable blocker | exit 1: `K1b.1 is in-review but its records file is missing`; no blocker path existed |
| F3 | PLAN accepted; K1b.1 queued | K1b.2 accepted (linked review, file), K1b.3 ready | rejected | exit 0, 0 errors; `eligible()` = `['K1b.3']` |
| F3 | PLAN accepted; K1b.1 queued | K1b.2 `changes-requested` | rejected | exit 0, 0 errors |
| F3 | T5 | two repairs | one eligible | T5 asserted `eligible(st) == ["K1b.1", "K1b.3"]` |
| F4 | PLAN accepted with a review, K1b.1 ready (valid; plain check exit 0) | `--self-test` | exit 0 | exit 1: three pre-acceptance mutations now valid; "two batches in progress" and "premature consolidation" have no anchor |
| F4 | the actual changes-requested trackers at `d179fe9` | `--self-test` | exit 0 | exit 1: the same two missing-anchor failures |

### R2. Previous and corrected behaviour

| Finding | Previous | Corrected | Files | Tests |
|---|---|---|---|---|
| F1 | one extraction file list applied to every review | three work types with their own inputs, outputs, tracker rows, checks, review, stop conditions and evidence ([README §6.1](../../K1b/README.md#61-work-types-and-change-scope)). `--scope ID BASE [TARGET]` checks a submission. K1b.8 may write both outputs; all eight records files are read-only. A planning repair may change many planning files | README §6.1, REVIEW §1 and "K1b.8 and the parent", EXECUTE §§6, 8, prompts/K1b.8, check-batches.py `scope_errors`, `scope_cli` | 21 `scope` controls |
| F2 | an in-review batch had to have records, so an early blocker could not be handed over | a blocked submission: `in-review` plus `blocker requested` in the row, and a `## Blocker` section with ten required fields. Records are not required and are never fabricated. The submission is never accepted, never satisfies a successor or consolidation, and never counts as complete. The reviewer confirms, rejects or requests a bounded repair (`blocker confirmed`/`blocker rejected`/`changes-requested`). The method-repair lifecycle is README §7 steps 1–10. The lock is enforced only while K1a is accepted, and is updated only by the K1a re-acceptance review. Pre-claim errors do not block the repair whose subject they are | README §6 rules 6, 10 and §7, EXECUTE §§1, 6, 7, REVIEW §5 "Blocked submissions", ARTIFACT-TEMPLATE `## Blocker`, prompts K1b.1–K1b.8 stop conditions, check-batches.py `invariants` (files/blocker) | 15 `F2` controls, lifecycle 8 and 9 |
| F3 | prerequisites checked only for ready/in-progress; two repairs eligible | for every state beyond `queued`, each earlier batch must be **currently accepted** (row accepted, linked review, last verdict accepted, not blocked) or **reopened** (an accepted verdict followed by `reopened` with a Reason, plus `reopened` in the row). `ready` and K1b.8 (`ready`/`in-progress`/`in-review`/`accepted`) need every earlier batch currently accepted. A later repair cannot run while an earlier one waits. Dispatch (`--next`) gives exactly one action: K0/K1a first, then an active claim, then the earliest row needing action. Unaffected accepted batches stay accepted. Reopening during consolidation sets K1b.8 `changes-requested` instead of `queued` | README §5, §6 rules 1, 2, 5, 9, 10, top-level EXECUTE §1.5 and REVIEW "Current", check-batches.py `invariants` (serial, repair-order, consolidation, k1c), `next_action`, `claimable` | 18 `F3` controls, lifecycle 1–13 |
| F4 | mutations were text replacements on the live tracker | (A) a positive check of the real pack; (B) fixtures generated from structured state (`build`): trackers, reviews, records, artifacts and outputs are written from a state dictionary, with only planning files copied. Each mutation starts from a fixture that is first shown valid, asserts its own setup (anchor exactly once, else "fixture setup failed"), and must produce its expected diagnostic. An unexpected exception fails the control. `--lifecycle` builds the 13 states as complete packs and runs the copied checker's full self-test in each | check-batches.py `build`, `self_test`, `lifecycle_run`, `run_control`, `expect`, `valid` | 25 `planning` controls, lifecycle 1–13 |

### R3. Final transition rules

README §6 rules 1–10 and §6.1, README §7 steps 1–10, EXECUTE §§1, 7 and REVIEW §§1, 5 are the rules. The state invariants enforced by `check-batches.py` are:
- no skipped row;
- nothing beyond `queued` before PLAN is accepted;
- at most one `in-progress` and one `ready` row;
- no `ready`/`in-progress` row while K1a is not accepted, or while another row is in repair or in progress;
- `accepted` only with current acceptance; `changes-requested` only with a linked returning verdict;
- `reopened` only after an acceptance;
- `blocker requested` only in review;
- the serial chain, repair order and consolidation gate;
- records, artifacts and outputs only in claimed states, and required in completed submissions;
- a complete `## Blocker` section in blocked submissions;
- the parent derived from K1b.8;
- K1c gated on parent and K1b.8 acceptance.

### R4. Lifecycle results

`check-batches.py --lifecycle`: all 13 states pass. In each, the plain check exits 0, `--next` prints the expected single action, and the copied checker's full self-test exits 0 (102 controls each).

| # | State | Next action | Waits for |
|---|---|---|---|
| 1 | planning in review | review PLAN | reviewer |
| 2 | planning changes-requested | repair PLAN | executor |
| 3 | planning repair in progress | continue PLAN (active claim) | executor |
| 4 | planning accepted, K1b.1 ready | claim K1b.1 | executor |
| 5 | K1b.1 in progress | continue K1b.1 | executor |
| 6 | K1b.3 in review | review K1b.3 | reviewer |
| 7 | K1b.3 changes-requested | repair K1b.3 | executor |
| 8 | K1b.3 blocked submission, no records | review K1b.3 (blocker confirmation) | reviewer |
| 9 | K1a repair in progress, method files edited, lock pending | continue K1a (active claim) | K1a executor, then K1a reviewer (lock update, revalidation list) |
| 10 | four accepted, K1b.5 ready | claim K1b.5 | executor |
| 11 | seven accepted, K1b.8 ready | claim K1b.8 | executor |
| 12 | K1b.8 in review | review K1b.8 (parent review) | reviewer |
| 13 | parent accepted, K1c ready | continue with K1c at top level | top-level executor |

An `awaiting-decision` row prints `wait: decision for <ID>`, which waits for the owner (control "K1b.1 awaiting-decision" and rule 7).

### R5. Controls

`check-batches.py --self-test`: 102/102 pass.
- **Real pack:** 2 controls (0 errors; one next action).
- **Lifecycle:** 13 states.
- **State:** 43 controls:
  - F3: 18, including every case the review listed and the requested set (illegal skips; missing, unlinked and superseded reviews; a never-accepted row labelled reopened; an empty review; a legitimate reopening after four acceptances; two repairs with only the earliest eligible; a later repair claimed during an earlier one; reopening during consolidation; re-acceptance and resumption; premature parent; premature K1c; normal completion);
  - F2: 15 (a blocker with no records and one after partial work; a missing section, field or source; a completed submission without records; a blocked submission accepted; a blocked batch unlocking its successor; a K1b.8 blocker; a confirmed method defect giving K1a priority; a claim during the K1a repair; a rejected blocker; method-lock and source-hash failures; revalidation after K1a re-acceptance; recovery complete);
  - 10 other invariants.
- **Planning content:** 1 base plus 24 mutations (inventory, prompts, bypass and cycle, the consolidation prompt's outputs, an unauthorized K1a method change, case ownership, the criteria, D-K1b-1, the README table, records, a missing row).
- **Scope:** 21 controls:
  - valid diffs: planning repair, extraction, extraction repair round, blocked extraction, consolidation with both outputs, blocked consolidation;
  - negative controls: consolidation editing an accepted record or the pilot; a missing consolidation output; consolidation changing an extraction row; extraction editing another batch's records; an unauthorized K1a method change by extraction or planning; `CASES.md`; another row; the parent row; the lock table; the inventory; missing records; a review edit; a file outside the pack.

### R6. Fault injection

Each fault was applied to the checker inside a disposable copy of `composition/` and the corpus. Each anchor was confirmed to occur exactly once before replacement, and the copied checker's `--self-test` was run. The real checker was never edited for a fault: its sha256 was recorded before the runs and verified `OK` after (`sha256sum -c`).

| Fault | Exit | Detecting control(s) and reason |
|---|---|---|
| 1 extraction-only consolidation scope | 1 | scope "valid consolidation with both outputs": may not change `missing-information.md`, `TRACKER.md`; "valid blocked consolidation" |
| 2 records required for an early blocker | 1 | lifecycle 8 and "F2 blocker before any records file exists": `files: K1b.3 is in-review as a completed submission but its records file is missing` |
| 3 completed batch without records permitted | 1 | "F2 completed submission without its records file": no `files:` error |
| 4 blocked batch unlocks its successor | 1 | "F2 blocked batch unlocking its successor" (no `serial:`), "F2 blocked submission marked accepted" (no `accept:`) |
| 5 prerequisite bypass restored | 1 | "F3 K1b.1 queued, K1b.2 changes-requested", "F3 K1b.1 awaiting-decision, K1b.2 in review": no `serial:` |
| 6 two eligible repairs | 1 | "F3 two required repairs", "reopening during consolidation", "after K1a re-acceptance": claimable has two rows |
| 7 never-accepted vs reopened removed | 1 | "F3 never-accepted predecessor labelled reopened", "… empty review file": no `reopen:` |
| 8 premature consolidation | 1 | "F3 consolidation claimed while K1b.3 is reopened": no `consolidation:` |
| 9 premature K1c | 1 | "F3 premature K1c": no `k1c:` |
| 10 live-state-dependent fixtures | 1 | 41 controls, starting with lifecycle 1, 2 and 4: the next action follows the live tracker (`continue PLAN`), not the fixture |

### R7. Verification

On the repaired tree:

| Check | Result |
|---|---|
| `check-batches.py` | 0 errors |
| `check-batches.py --next` | `continue PLAN (active claim)` before this commit; `review PLAN` after it |
| `check-batches.py --self-test` | 102/102 controls pass |
| `check-batches.py --lifecycle` | all 13 states pass |
| `check-batches.py --scope PLAN 57048f4 HEAD` | 0 errors |
| `check-pack.py`, `--self-test` | 0 errors, all controls passed (links and anchors included) |
| `check-batches.py --controls` on the GBS pilot | all applicable controls behaved as intended |
| `check-records.py --corpus-hashes` | pass (0 problems) |
| `check-records.py` on the pilot | pass (0 problems) |
| `check-records.py --self-test` | 89/89 |
| `check-protected.js` | 450 protected files, 0 problems |
| `git diff --check`, `ppl-whitespace.sh` | clean |

`git diff d179fe9 -- artifacts/K1 ../corpus CASES.md` is empty, and `check-batches.py` confirms the five method-lock hashes. The source assignments, prefixes and hashes in the inventory are unchanged. The case ownership (K-012–014 → K1b), the four original K1b criteria and D-K1b-1 are confirmed by the checker. The earlier review records are unchanged.

### R8. Limitations and decisions for review

1. The checker cannot prove reviewer independence or the truth of a verdict. It checks that the verdict exists, is linked and is the last one; REVIEW §1 governs independence.
2. `--scope` checks executor submissions. Reviewer commits (verdicts, promotion, reopening, the lock update) are governed by REVIEW §5, not by a scope check. A planning repair that adds rows (an approved README §8 split) would need the scope table extended in that repair.
3. The serial rule is strictly sequential. A later in-progress or in-review batch finishes its cycle after an earlier batch is reopened (rule 9), but dispatch takes the earlier repair first.
4. **Decision for review:** when consolidation exposes a defect, K1b.8 now goes to `changes-requested` instead of back to `queued` (README §6 rule 9). This keeps its review history and the parent derivation consistent. A K1b.8 blocker submission is how the consolidator reports such a defect.
5. **Decision for review:** while K1a is not accepted, a method-lock difference is not an error. Rule 5 prevents batch work in that state, and the K1a re-acceptance review must update the lock or the check fails again.
6. Fixtures copy the current planning files (README, prompts, CASES, DECISIONS, `prompts/K1b.md` and the method files) from the pack they run in. They do not depend on the tracker state or review history. A deliberate change to those planning files is checked by the real-pack positive control.

No owner decision is required.

### R9. Re-review handoff

> Re-review the K1b subdivision planning repair under docs/superpowers/records/pathway-language/composition/K1b/REVIEW.md §6 against the findings in reviews/K1b/PLAN.md. Target: the repair commit on feat/ppl-composition-workstream; claim base 57048f4. Append the verdict to reviews/K1b/PLAN.md. Do not execute any batch.

## Repair 2 — 2026-12-16 (re-review F2: reopening an accepted PLAN)

Repair of the remaining F2 finding in the [re-review](../../reviews/K1b/PLAN.md#independent-re-review--2026-12-16) (changes-requested at `6f9b8cf`, review commit `29b5ca9`). Claimed at `d066054` under Composition EXECUTE §9. F1, F3 and F4 are unchanged, and their controls are retained. This section, Repair 1 and the original record are all preserved. Planning only: no extraction, no records, and no change to K1a, the pilot, the corpus, assignments, criteria, reviews or decisions.

### S1. Reproduction (before any change)

Both re-review scenarios were run on a disposable copy of the actual pack, with the `6f9b8cf` checker. Setup:
- a synthetic accepted verdict was appended to `reviews/K1b/PLAN.md`;
- the stopped batch got a linked `blocker confirmed` review and was set `changes-requested`;
- a reopening verdict (the re-review's `changes-requested`) was appended;
- PLAN was then moved through each state.

| Scenario | PLAN state | `--next` | Ordinary check | Errors |
|---|---|---|---|---|
| A (K1b.1 stopped) | `changes-requested` | repair PLAN | exit 1 | `K1b.1 is changes-requested but the subdivision planning is not accepted` |
| A | `in-progress` | continue PLAN (active claim) | exit 1 | same |
| A | `in-review` | review PLAN | exit 1 | same |
| B (K1b.1, K1b.2 accepted; K1b.3 stopped) | `changes-requested` | repair PLAN | exit 1 | `K1b.1 is accepted …`, `K1b.2 is accepted …`, `K1b.3 is changes-requested … but the subdivision planning is not accepted` |
| B | `in-progress` | continue PLAN (active claim) | exit 1 | same three |
| B | `in-review` | review PLAN | exit 1 | same three |

So dispatch was correct, but the ordinary check rejected every repair state. A PLAN repair could therefore never submit with 0 errors without resetting real progress.

### S2. Root cause

`invariants` required every batch to be `queued` whenever PLAN was not `accepted` (6f9b8cf lines 229–232). That is correct only for **initial** planning. The checker had no notion of an accepted PLAN being reopened, although README §6 rule 9 already defined documented reopening for batches. REVIEW §5 sent a confirmed planning defect to PLAN without saying how.

### S3. The rule: initial planning versus documented reopening

[README §6 rule 11](../../K1b/README.md#6-transitions) separates the two cases.

**Initial planning.** PLAN has no current acceptance and no documented reopening, so every batch stays `queued`. This is the original gate, unchanged; its controls are lifecycle 1–3, "batch active before planning acceptance" and "F2R initial planning".

**Documented reopening.** It requires all of the following:
- the PLAN row is open;
- the row contains `reopened`;
- in `reviews/K1b/PLAN.md`, the **latest** `**Verdict — accepted**` is followed by `**Verdict — reopened** Reason: …`.

This is the batch reopening convention (rule 9), applied to PLAN. A label without that history is rejected (`reopen: PLAN …`). So is a `changes-requested` verdict without a `reopened` one. A `reopened` verdict without the row label leaves the initial-planning gate in force. Using the latest acceptance means a later reopening needs a new `reopened` verdict.

**During a reopening:**
- accepted batches keep their records, artifacts and verdicts;
- `changes-requested`, `in-review` and `awaiting-decision` rows are kept as paused;
- no row may be `ready` or `in-progress` (diagnostic `plan-repair:`), so there is no promotion, new claim, batch repair or consolidation;
- K1b.8 cannot be `in-review` or `accepted`;
- K1c needs PLAN currently accepted, as well as parent and K1b.8 acceptance;
- every other invariant still applies: serial chain, review evidence, files, one active claim.

**Pausing and stopping.** A `ready` successor returns to `queued`; it was paused before any work. An active claim is stopped before the reopening, by:
- a blocked submission (rule 6);
- `awaiting-decision` (rule 7); or
- abandonment (rule 8).

A PLAN repair alongside an `in-progress` batch is rejected (`more than one row in-progress`).

**Re-acceptance.** The reviewer appends `accepted` and names, and reopens under rule 9, only the batches the amendment actually invalidates. Dispatch then resumes the earliest repair: normally the stopped batch.

**Large sources ([README §8](../../K1b/README.md#8-further-subdivision-of-a-large-source)).** After the owner approves a split, the reviewer reopens PLAN under rule 11, citing the decision, with earlier batches still accepted. The amendment is made and reviewed as a PLAN repair (sequence C). No split is authorized or made here.

### S4. Recovery transition table

| Phase | Actor | PLAN | Accepted batches | Stopped batch | Later rows | K1b.8 / parent / K1c | `check-batches.py` | `--next` |
|---|---|---|---|---|---|---|---|---|
| 1 defect exposed | executor | `accepted` | `accepted` | `in-progress` → `in-review` + `blocker requested` (or `awaiting-decision`) | `queued` | unchanged | 0 errors | review K1b.n (blocker confirmation) |
| 2–4 confirm, reopen, pause | reviewer (one commit) | `changes-requested`; `reopened` verdict + Reason; `reopened` in row | unchanged | `changes-requested` (`blocker confirmed`); records and artifact kept | `ready` → `queued` | K1b.8 `in-review` → `changes-requested`; K1c `queued` | 0 errors | repair PLAN |
| 5 claim | executor | `in-progress` | unchanged | unchanged | `queued` | unchanged | 0 errors | continue PLAN (active claim) |
| 6 submit | executor | `in-review` (rounds may return it to `changes-requested`) | unchanged | unchanged | `queued` | unchanged | 0 errors | review PLAN |
| 7 re-accept | reviewer | `accepted` (new verdict) | unchanged, or named and reopened (rule 9) | unchanged | unchanged | unchanged | 0 errors | earliest repair |
| 8–10 resume | executor, reviewer | `accepted` | `accepted` | `in-progress` → `in-review` → `accepted` | successor promoted | rule 2 | 0 errors | repair K1b.n, then claim K1b.n+1 |

### S5. Regression controls

`--self-test` now has **156** controls, up from 102 (none removed):

| Group | Before | Now | Added |
|---|---|---|---|
| Real pack | 2 | 2 | — |
| Lifecycle | 13 | 17 | 14–16: PLAN `changes-requested`, `in-progress` and `in-review` with K1b.1 and K1b.2 accepted and K1b.3 stopped; 17: PLAN re-accepted, `repair K1b.3` |
| State | 43 | 59 | 16 `F2R` |
| Sequences | — | 34 steps | A 10, B 12, C 7, D 5 |
| Planning content | 25 | 25 | — |
| Scope | 19 | 19 | — |

The 16 `F2R` state controls:
- **Positive (5):**
  - a planning blocker during K1b.1;
  - a paused owner decision kept during repair;
  - a paused submission kept during repair;
  - a README §8 amendment during K1b.7 after six acceptances.
- **Negative (11):**
  - a never-accepted PLAN with a non-queued batch;
  - a fabricated `reopened` label;
  - a reopening without a `reopened` verdict;
  - a `reopened` verdict without the row label;
  - a new claim during repair;
  - a successor promoted before re-acceptance;
  - the stopped batch repaired before PLAN;
  - a PLAN repair and a batch claim at once;
  - consolidation started during repair;
  - consolidation accepted during repair;
  - K1c ready during repair;
  - a broken prerequisite chain hidden by a reopening.

The four sequences rebuild a real tracker, linked reviews and batch files at every step. Each step must give 0 errors and the exact `--next` action:
- **A, first extraction blocked:** claim, blocker with no records, confirmation and reopening, PLAN repair, re-acceptance, K1b.1 repair and acceptance, K1b.2 promoted.
- **B, after two acceptances:** a blocker after partial work, one returned PLAN round, re-acceptance, K1b.3 resumed and accepted, K1b.4 promoted. Unaffected K1b.1 and K1b.2 evidence is checked byte-for-verdict at the reopening, re-acceptance and final steps.
- **C, README §8 amendment during K1b.7:** an owner decision, then the reopening and amendment. All six earlier acceptances are verified after re-acceptance, and K1b.7 resumes.
- **D, a `ready` successor paused:** returned to `queued`, then promoted again after re-acceptance.

`--lifecycle` builds all 17 states as complete packs and runs the copied checker in each. In every state the plain check exits 0, `--next` agrees with the expected action, and the full self-test passes 156/156.

### S6. Fault injection

Each fault was applied, one at a time, to the checker inside a disposable copy of the pack and corpus, after confirming its anchor occurs exactly once. The real checker's sha256 was recorded before and verified `OK` after.

| Fault | Exit | Detecting control(s) and reason |
|---|---|---|
| 1 the unconditional all-queued rule restored | 1 | 26 controls, e.g. lifecycle 14–16 and "F2R confirmed planning blocker during K1b.1": `state: K1b.1 is accepted but the subdivision planning is not accepted` |
| 2 every non-accepted PLAN treated as reopened | 1 | "F2R initial planning", "F2R reopened verdict without the row label", "batch active before planning acceptance": no `state:` error |
| 3 the prior-acceptance requirement removed | 1 | "F2R reopening label without a prior PLAN acceptance": no `reopen: PLAN` error |
| 4 batch claim allowed during PLAN repair | 1 | "F2R new extraction claim", "F2R stopped batch repaired before PLAN", "F2R consolidation started": no `plan-repair:` error |
| 5 premature successor promotion allowed | 1 | "F2R successor promoted before PLAN re-acceptance": no `plan-repair:` error. Another error appears, but it is not the expected diagnostic, so the control fails |
| 6 the wrong batch resumed after PLAN acceptance | 1 | lifecycle 17 and sequences A step 6, B step 8, C step 6: `--next` gives `promote K1b.4` / `promote K1b.2` / `promote K1b.8` instead of the stopped batch's repair |

No setup failure or exception was counted as a detection.

### S7. Verification

| Check | Result |
|---|---|
| `check-batches.py` | 0 errors |
| `--next` | `continue PLAN (active claim)` before this commit; `review PLAN` after it |
| `--self-test` | 156/156 |
| `--lifecycle` | 17/17 states; each nested self-test 156/156 |
| `--scope PLAN d066054 HEAD` | 0 errors |
| `check-pack.py`, `--self-test` | 0 errors; pass (links and anchors) |
| `--controls` on the unchanged GBS pilot | pass |
| `check-records.py --corpus-hashes`, on the pilot, `--self-test` | pass, pass, 89/89 |
| `check-protected.js` | 450 files, 0 problems |
| `git diff --check`, `ppl-whitespace.sh` | clean |

`git diff 29b5ca9` for `artifacts/K1`, the corpus, `CASES.md`, `DECISIONS.md`, `reviews/` and the top-level `prompts/` is empty. The earlier repairs are intact:
- the consolidation scope controls still pass;
- blocked submissions without records still pass;
- never-accepted prerequisites are still rejected;
- reopening still keeps unaffected acceptances;
- the earliest repair still has priority;
- fixtures are still independent of the live tracker (lifecycle 1–17 run the copied checker in generated packs);
- the planning scope is still checked.

### S8. Limitations and decisions for review

1. The checker cannot tell when a verdict was written. "No batch verdict during a PLAN repair" (rule 11) is a review rule, checked by the PLAN reviewer, not a mechanical one.
2. A real README §8 split adds batch rows. NESTED, the prompts and the scope table are part of that future PLAN amendment. Sequence C proves only that the reopening and amendment path is open while earlier work is accepted.
3. **Decision for review:** a PLAN repair after reopening runs as a PLAN repair under the existing authorization (D-K1b-1). There is no new owner gate. A README §8 split still needs its own owner decision first, as before.
4. **Decision for review:** reopening evidence uses the batch convention (`reopened` verdict with a Reason, after the latest acceptance, plus the row label). The re-review's own probe used a `changes-requested` verdict after the acceptance. Under this rule that state is rejected as an undocumented reopening.

No owner decision is required.

### S9. Re-review handoff

> Re-review K1b subdivision planning repair 2 (PLAN reopening, re-review F2) under docs/superpowers/records/pathway-language/composition/K1b/REVIEW.md §6, against reviews/K1b/PLAN.md. Target: the repair commit on feat/ppl-composition-workstream; claim base d066054. Append the verdict to reviews/K1b/PLAN.md. Do not execute any batch.

## Repair 3 — 2026-12-20 (D-K1b-2: subdivision of K1b.7)

This amends the accepted subdivision plan to implement owner decision [D-K1b-2](../../DECISIONS.md#4-raised-decisions) (approved 2026-12-20, option A). Context:
- An independent reviewer reopened PLAN at `f2d19d4` (README §8, §6 rule 11; [reopening round](../../reviews/K1b/PLAN.md)).
- The repair was claimed at `6f21e95` (pre-claim SHA `f2d19d4d635890815027f80573e2051ffb621864`, clean tree, local = origin). The claim's tracker log entry spells this SHA without its eighth character (`f2d19d46…`); the entry is left as committed and corrected in the submission entry.
- Repair 1, Repair 2 and the original record are preserved.

This is planning only:
- no HDP requirement extracted, no records file created, K1b.7a not executed;
- K1b.8 and K1c not started;
- no change to the method lock, PROTOCOL, the schema, `check-records.py`, the corpus, `CASES.md`, accepted records, earlier artifacts or reviews, the K1b.7 assessment, runtime code, CI or the Authoring/Testing workstream.

### T1. Decision implemented

The owner's approval is recorded verbatim in the D-K1b-2 row by the reopening reviewer. Option A: five parts at the banner-aligned boundaries of the [K1b.7 assessment](K1b.7.md) §3. Five versus seven is not reopened: no technical incompatibility was found. The G99 group format (T8 item 1) is a method limit that applies to either split equally.

| Part | Lines | Content | Record IDs |
|---|---|---|---|
| K1b.7a | 1–382 | title, background, §1 diagnosis and classification, §2 risk assessment and aspirin prophylaxis | `HDP-R001`–`HDP-R229` |
| K1b.7b | 383–550 | §3 prenatal monitoring and laboratory surveillance | `HDP-R230`–`HDP-R339` |
| K1b.7c | 551–983 | §4 antihypertensives, §5 magnesium sulfate | `HDP-R340`–`HDP-R609` |
| K1b.7d | 984–1428 | §6 delivery and intrapartum, §7 postpartum and long-term | `HDP-R610`–`HDP-R919` |
| K1b.7e | 1429–1678 | §8 coding, §9 references, conclusion; source-wide reconciliation | `HDP-R920`–`HDP-R999` |

Source `hypertensive-disorders-pregnancy-care-pathway.txt`, SHA-256 `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e`, 1678 lines, prefix `HDP`. The ranges total 1678 lines (382 + 168 + 433 + 445 + 250) with no gap or overlap. Lines 383, 551, 984 and 1429 are each the opening rule of a `SECTION` banner (checked by `check-batches.py`).

**Record-ID blocks.**
- The schema allows ID gaps, so each part draws from a fixed block and later parts never depend on earlier counts.
- Each block is 1.37–1.9 times the assessment's upper projection for that part (block sizes 229 / 110 / 270 / 310 / 80 against projections of 160 / 73 / 192 / 226 / 42 records, [K1b.7 assessment](K1b.7.md) §2.3; 693 in total).
- Renumbering happens only inside a part's own block. An overflow is a planning blocker.

### T2. Files changed

| File | Change |
|---|---|
| `K1b/TRACKER.md` | rows K1b.7a–K1b.7e added `queued` with no evidence; the K1b.7 Requires cell changed to its parts and its prompt label to "aggregate"; new [K1b.7 parts](../../K1b/TRACKER.md#k1b7-parts) ledger (ranges, blocks, digests `—`); PLAN `in-progress → in-review`; log entry |
| `K1b/README.md` | §2 file and path rows; §3 part rows; dispatch (rule 1) skips a `subdivided` aggregate; "every earlier batch" for parts and K1b.8; §6.1 part scope and planning row additions; new **§8.1**: authority, parts, rows/states/acceptance, cumulative file (regions, digests, change classes, renumbering, format limits), cross-part ledger (columns, statuses, carry-forward, seven cases), partial/final validation split, final reconciliation (16 items and 11 faults), reopening and revalidation |
| `K1b/EXECUTE.md` | new §9: part claim and inputs, K1b lessons, expectations first, semantic-verifier requirements and fault categories, self-review, verification table, stop conditions, commit |
| `K1b/REVIEW.md` | §6 item 1 names D-K1b-2, and re-acceptance sets K1b.7 `subdivided` and promotes K1b.7a; new §7: part review (`--part-sample`, `--partial`, ledger, declared changes, digest, verifier), provisional acceptance, cross-section defects, reopening and revalidation, final source acceptance. Every existing review requirement for each item is kept |
| `K1b/ARTIFACT-TEMPLATE.md` | part sections §P1–§P6 (expectations, cross-part ledger, earlier-part changes, partial output and digest, deviations, reconciliation) |
| `K1b/prompts/K1b.7a.md`–`K1b.7e.md` | new, one per part (fields below) |
| `K1b/prompts/K1b.7.md` | rewritten for the aggregate role. History is kept (claim `4c6b8d3`, assessment `5d8840b`, reopening `f2d19d4`; the earlier text is in git history). Method r3 |
| `K1b/check-batches.py` | part model, invariants, ledger and cumulative-file checks, `--partial`, `--digest`, `--part-sample`, scope, fixtures, lifecycle 18–27, sequences C (rewritten) and E, controls |
| `artifacts/K1b/PLAN.md` | this section |

Each prompt has these fields:
- **Header:** Batch, Part of, Requires, Source, SHA-256, Lines, Record IDs, Prefix, Records, Artifact, Review, Method (r3, `k1-records/3`), Contributes to (K-012, K-013, K-014).
- **Body:** purpose, predecessors, authorized inputs and outputs, method and lessons, part-specific risks (as risks, not conclusions), work steps, expected evidence, cross-part obligations, validation, fault injection, scope, stop conditions, review criteria, handoff report.

The part-specific emphasis follows the request: diagnostic and classification and boundary semantics for 7a; monitoring and Boolean surveillance (line 418) for 7b; sequential medication protocols for 7c; gestational and postpartum anchors for 7d; embedded directives, repeated requirements and reconciliation for 7e.

### T3. States and lifecycle

- **Aggregate K1b.7:**
  - it keeps its history and its review;
  - it is `changes-requested` now; the PLAN reviewer sets it `subdivided` on re-acceptance; it becomes `accepted` only in the final source acceptance;
  - it is never claimed: `check-batches.py` rejects it as `ready`, `in-progress`, `in-review` or `awaiting-decision`;
  - `subdivided` is a new state, used only by the aggregate.
- **Parts** are ordinary extraction rows (claim, review, changes, repair, blocker, awaiting-decision, reopening) in the serial chain K1b.6 → 7a → 7b → 7c → 7d → 7e. One active claim, no bypass, one next action.
- **Provisional versus final:** a part accepted while the aggregate is `subdivided` is provisional. Final acceptance requires the aggregate `accepted`, set in the K1b.7e review together with K1b.7e.
- **K1b.8** requires K1b.1–K1b.7 currently accepted and, through the aggregate rule, every part. A provisional acceptance never unlocks K1b.8 or K1c.
- **While the repair runs** no part can be `ready` or `in-progress` (a part beyond `queued` with the aggregate not `subdivided` is an error).

Lifecycle states 1–17 are unchanged. New states 18–27 each give exactly one next action:

| # | State | `--next` |
|---|---|---|
| 18 | amendment in review, K1b.7 blocker confirmed | review PLAN |
| 19 | amended PLAN accepted, K1b.7 subdivided, 7a ready | claim K1b.7a |
| 20 | 7a in progress | continue K1b.7a (active claim) |
| 21 | 7a provisional, 7b in review | review K1b.7b |
| 22 | 7c changes-requested | repair K1b.7c |
| 23 | 7d awaiting decision | wait: decision for K1b.7d |
| 24 | 7b reopened after a 7d discovery (7c accepted, 7d in review) | repair K1b.7b |
| 25 | 7e (reconciliation) in review | review K1b.7e |
| 26 | final acceptance (7e and aggregate), K1b.8 ready | claim K1b.8 |
| 27 | methodology blocker submitted on 7c | review K1b.7c (blocker confirmation) |

**Sequences.**
- **C** (intended change): the old sequence C exercised a single-batch K1b.7 (ready, claim, awaiting-decision, then "repair K1b.7" after re-acceptance). Those steps are now history and are rejected by design. C now starts from the actual reopened state and runs claim → submit → accept. The last step sets K1b.7 `subdivided` and K1b.7a `ready`, and `--next` is "claim K1b.7a". K1b.1–K1b.6 stay accepted throughout.
- **E** (new, 26 steps) runs the full part flow:
  - 7a claimed, returned, repaired, provisionally accepted;
  - 7b, 7c (with a declared earlier-part addition), 7d (with an owner decision);
  - a 7d defect row reopens 7b, which is repaired and revalidated while 7d's review waits;
  - 7d accepted; 7e reconciliation returned and repaired;
  - final acceptance of 7e and the aggregate together, then K1b.8 promoted.
- Sequences A, B and D are unchanged.

**Hypothetical accepted state, checked only on a disposable copy of the real pack (acceptance is not granted).** On the copy, PLAN was set `accepted` with a synthetic accepted verdict appended, K1b.7 set `subdivided` and K1b.7a set `ready`. The result: `check-batches.py` 0 errors, `--next` "claim K1b.7a", claimable `['K1b.7a']` only.

### T4. Cumulative records and cross-part mechanism (README §8.1.3–§8.1.4)

**Region digests.**
- Each part's region is the coverage segments and records starting in its range, plus their groups. Its region SHA-256 is computed over canonical JSON (`--digest`).
- The digest is fixed in the ledger at submission and recomputed on every `check-batches.py` run.
- A mismatch is `preserve: … stale provisional acceptance`. That catches any unauthorized change to an earlier part, including edited statements and conditions.

**Change classes.**
- *Ordinary append:* own range and own block.
- *Explicit reconciliation:* only adding a relation, or its implied pattern, to an earlier record, declared in `## Earlier-part changes` against a `recorded` ledger row. The checker removes each declared addition before comparing digests.
- *Reopening:* anything else, by an independent reviewer under rule 9.

**Cross-part ledger.**
- It has 12 columns, IDs `XD-7x-nn`, and the statuses open, recorded, unsupported, reading-dependent and defect. It is carried forward in every part artifact.
- The checker requires every relation between records of different parts to have a `recorded` row whose origin record carries that relation to that target. A missing row, a wrong target and a reversed relation are all detected.
- No row may disappear between artifacts, and non-final dispositions need a rationale.
- At the final gate no row may be `open` or `defect`, and the K1b.7e artifact must have its reconciliation section.
- `forward-citation` rows are the only way a partial run may accept the checker's E-EXCLUDED diagnostic, and only for that record and those lines.

**Seven cases.** README §8.1.4 handles each in turn: later depends on earlier; earlier refers to a later definition; later refines earlier; potential conflict; unsupported; reading-dependent; reveals an earlier defect. Relation direction is preserved and nothing is inferred from terminology.

### T5. Partial validation (README §8.1.5)

The accepted checker is run unchanged. `--partial <part>` runs it on the cumulative file and classifies its output:
- through K1b.7d, exactly one `E-COVER … coverage ends at <part end>, file has 1678 lines` is permitted, plus E-EXCLUDED for a ledgered `forward-citation`;
- any other diagnostic is an error;
- for K1b.7e no diagnostic is permitted, which makes it the full checker.

`--partial` also runs the boundary, block, region, preservation and ledger checks. It never reports a partial pass as a checker pass.

Responsibility is split four ways in the README §8.1.5 table: accepted checker, `check-batches.py`, semantic verifier and human review, and checks deferred to K1b.7e (full coverage, `--controls`, whole-file pattern totals, full-file verifier).

**Tests (synthetic only; no HDP extraction).** Accepted records of other sources were truncated at a coverage boundary: UTSURG at 300, GERD at 282, UTI at 281.
- **UTSURG and GERD:** only the permitted diagnostics appear, and the UTSURG forward citation to line 818 is accepted only when ledgered.
- **All three:**
  - the full checker on the cut file fails (a partial success never hides a full-file failure);
  - the uncut file passes;
  - a ledger boundary one line later is rejected;
  - an injected broken excerpt surfaces.
- **UTI:** the truncated file shows that a relation to a not-yet-extracted record (E-REF) and a deferred relation left without its pattern (E-PATTERN) are both rejected. This confirms the case-2 rule that the later part adds the relation and its pattern together.

### T6. Checker controls

| Group | Count | Content |
|---|---|---|
| real pack | 2 | 0 errors; one next action |
| planning base fixture | 1 | lifecycle 6 fixture valid |
| lifecycle | 27 | 1–17 unchanged, 18–27 new |
| state | 57 | unchanged |
| part state/ledger/file | 34 | see the fault table below |
| sequences | 57 steps | A 10, B 12, C 4 (rewritten), D 5, E 26 (new) |
| planning | 37 | 24 unchanged + 13 new (part row missing; part bypasses; first part bypasses K1b.6; aggregate lacks a part; K1b.8 lacks the aggregate; prompt range, block, method or contribution mismatch; prompt missing; README part row missing; D-K1b-2 missing; ledger row missing) |
| partial | 17 | T5 |
| scope | 32 | 21 unchanged + 11 new (valid part, blocked part, valid planning amendment; part changes another part's ledger row, the aggregate row, the aggregate artifact, an earlier part's artifact, a Requires cell; part without records; part edits another source's records; planning sets a part ready) |

Fault cases required by the request, each detected at its intended diagnostic:

| Fault | Control | Diagnostic |
|---|---|---|
| missing boundary line | P missing boundary line (7b at 384) | `parts: K1b.7b starts at line 384, expected 383` |
| overlapping boundary | P overlapping boundary (7c at 550) | `parts: … starts at line 550, expected 551` |
| omitted cross-section dependency | P omitted (ledger row removed) | `xd: … (omitted cross-section dependency)` |
| incorrect cross-part target | P incorrect target | `xd: XD-7b-01 is recorded but HDP-R230 has no depends-on relation to HDP-R001` |
| reversed relation | P reversed relation | same `xd:` diagnostic |
| unauthorized change to an earlier part | P statement edited | `preserve: K1b.7a … stale provisional acceptance` |
| duplicate source occurrence | P duplicate | `hdp: … duplicate source occurrence` |
| changed accepted condition | P condition added | `preserve: K1b.7b …` |
| stale provisional acceptance | P digest out of step | `preserve: …` |
| premature aggregate acceptance | P aggregate accepted, 7e in review | `aggregate: premature final acceptance` |
| full-file failure hidden by partial success | partial "full accepted checker fails" ×3 | `partial: accepted checker (full file): E-COVER` |
| provisional acceptance unlocks K1b.8 / K1c | P K1b.8 ready / K1c ready | `consolidation: … never unlocks K1b.8` / `k1c:` |
| records beyond the authorized boundary | P record in queued 7e | `hdp: … no records beyond the authorized boundary` |

`--controls` is not extended. It applies unchanged to the complete HDP file at K1b.7e, and the part-specific negative checks are in `--self-test` (part, partial and scope groups).

### T7. Verification

| Check | Result |
|---|---|
| `check-records.py --corpus-hashes` | pass (0 problems) |
| `check-records.py` on the seven accepted records files | each pass (0 problems) |
| `check-records.py --self-test` | 180/180 |
| K1a scripts `semantic-controls`, `faults`, `uti-recovery`, `logic_oracle` | each exit 0 |
| K1a `compat.py` (documented `git archive 33036ef9` procedure) | not applicable to the current record set: RESULT fail, 7/10. Its inventory check expects exactly the four files present at K1a acceptance (K1b.2–K1b.6 have since added three), and its UTI checks expect the pre-migration `/2` UTI file (the accepted K1b.3 repair 3 migrated UTI to `/3`). The K1a artifacts and every records file are byte-identical to `f2d19d4`, so this repair does not affect it |
| `check-batches.py` | 0 errors |
| `--next` | review PLAN |
| `--self-test` | 264/264 (156 at the claim commit) |
| `--lifecycle` | 27/27 states; each generated pack: check exit 0, expected `--next`, nested self-test 248 controls (the 17 partial controls run in the real pack only and collapse to one skip line in a fixture pack) |
| `--scope PLAN f2d19d4d635890815027f80573e2051ffb621864 <submission>` | 0 errors, 13 files (checked against a temporary commit object of this tree, then re-run on the submission commit) |
| `check-pack.py`; `--self-test` | 0 errors; self-test pass (links and anchors) |
| `check-protected.js` | 450 protected files, 0 problems |
| `git diff --check`; `ppl-whitespace.sh` | clean; pass |
| `git diff f2d19d4 --` `artifacts/K1`, `artifacts/K1a`, corpus, `CASES.md`, `reviews/`, `artifacts/K1b/K1b.7.md`, `DECISIONS.md` | empty |
| Method lock | unchanged (`check-batches.py` lock check, 0 errors) |
| Ranges | 1678 lines, contiguous, banner-aligned; every part has a prompt that agrees with the ledger |

### T8. Limitations, risks and decisions for review

1. **Group-ID ceiling (open; owner/K1a question).**
   - The pinned checker allows group IDs up to `HDP-G99` for the whole file.
   - Accepted sources use 0.145–0.228 groups per record, which projects about 77–157 HDP groups.
   - That would probably exceed 99 regardless of the split, so it is not a reason to reopen five versus seven.
   - The plan does not work around it. A part that would need `HDP-G100` stops with a method-limitation blocker (README §7, §8.1.3; EXECUTE §9.7), and the recovery is a K1a decision.
   - **Decision for review:** accept this stop-and-escalate handling, or ask for an owner decision before K1b.7a starts.
2. **Record ceiling.** `HDP-R999` covers the five blocks (999 IDs against the projected upper bound of 693 records). An overflow of a part's block is a planning blocker (PLAN repair), not a renumbering of other parts.
3. **Reviewer independence.** The reopening at `f2d19d4` was written by a reviewer agent spawned from the executor's session with only the repository and the owner's text. The owner's approval itself cannot be verified from the repository. The PLAN reviewer should confirm the D-K1b-2 row with the owner.
4. **Word trap.** Any `reopened` substring in K1b.7's evidence cell is read as a reopening claim, so the aggregate's evidence must never contain that word. Its history is in its prompt and review instead.
5. **Mechanical limits.**
   - `check-batches.py` cannot tell when a verdict or expectations commit was written. Commit order is checked by the reviewer with `git log`.
   - Region digests prove preservation only from the submitted digest onward. The reviewer verifies the digest at the accepted commit (REVIEW §7.1).
6. **Decision for review:** K1b.7e and the aggregate are accepted in one review (REVIEW §7.4). This avoids a separate aggregate review cycle while keeping the full reconciliation gate.
7. **Decision for review:** groups never span parts. A group that the source structure would carry across a part boundary is split at the boundary, with each side recorded in its own part.

No owner decision is required by this repair beyond confirming D-K1b-2 (item 3). Item 1 may need one later.

### T9. Re-review handoff

> Review K1b subdivision planning repair 3 (D-K1b-2 subdivision of K1b.7) under docs/superpowers/records/pathway-language/composition/K1b/REVIEW.md §6 and README §8.1. Target: the submission commit on feat/ppl-composition-workstream; claim base f2d19d4 (claim 6f21e95). On acceptance set K1b.7 `subdivided` and promote K1b.7a; do not execute it. Append the verdict to reviews/K1b/PLAN.md.

## Repair 4 — 2026-12-20 (review F1–F5 of repair 3)

This repairs the K1b.7 subdivision planning package after the independent review at `22ae205553ed647b70653a49fcae3d2e432ef050` ([review](../../reviews/K1b/PLAN.md), changes-requested, F1–F5). Context:
- Claimed at `5e7fd6a7be7ef51d03c5f4d584e0793187088133`. The pre-claim SHA was `22ae205553ed647b70653a49fcae3d2e432ef050`: clean tree, local = origin, PLAN changes-requested, `--next` "repair PLAN", K1b.1–K1b.6 accepted, K1b.7 `changes-requested` with parts K1b.7a–e queued, K1b.8 queued, K1c queued at top level, no HDP records file.
- Unchanged: the approved five-part subdivision (D-K1b-2 option A; boundaries 1–382, 383–550, 551–983, 984–1428, 1429–1678; ID blocks R001/230/340/610/920), the K1a r3 method, and Repairs 1–3 above.

This is planning only:
- no HDP requirement extracted, no records file created, no part claimed or executed;
- K1b.8 and K1c not started;
- no change to the method lock, PROTOCOL, the schema, `check-records.py`, the corpus, `CASES.md`, accepted records, earlier artifacts or reviews, the K1b.7 assessment, runtime code, CI or the Authoring/Testing workstream.

Executable evidence (the controls in `check-batches.py --self-test`, the scripts in `K1b/repair4/`, and the outputs quoted below) is kept separate from the paper examples in U4. The paper examples illustrate the rules; they prove nothing on their own.

### U1. Reproduction on the unrepaired checker

The five findings were reproduced against the checker at the claim commit (identical to the reviewed target), using its own fixtures. Command: `python3 -I K1b/repair4/reproduce-unrepaired.py <extracted 5e7fd6a copy>/…/K1b/check-batches.py` (the extraction procedure is in the script's docstring). Order of work, stated plainly: the repaired core was drafted in a scratch file, and spliced into `check-batches.py`, before this script was run. The script runs only against a preserved copy of the unrepaired file (`git archive 5e7fd6a`; byte-identical, checked with `cmp`), so the reproduction is of the unrepaired behaviour.

| Case | Expected | Unrepaired behaviour |
|---|---|---|
| baselines: lifecycle 21, 24, 26 unmodified | 0 errors | 0 errors each |
| F1a lifecycle 24, `--partial K1b.7b` (7b reopened, 7c accepted, 7d in review) | the valid 7b repair passes with the later content kept | exit 1: `partial: records beyond line 550: ['HDP-R340', 'HDP-R341', 'HDP-R610', 'HDP-R611']` (validates lines 1–550 only) |
| F1b lifecycle 26, `--digest K1b.7a` | the ledger value | `8b1ce72b…` versus ledger `7d05d06b…`: `--digest` prints the raw region, while preservation strips the declared addition |
| F2a note on R230 depends-on R001 (state 21) | accepted (r3 allows `note`) | rejected: `xd: XD-7b-01 is recorded but HDP-R230 has no depends-on relation to HDP-R001` |
| F2b duplicate row XD-7b-02 (state 21), and carried to 7e (state 26) | rejected | 0 errors in both |
| F2c XD-7a-01 lines, evidence and target replaced from 7c on (state 26) | rejected (ID reused) | 0 errors |
| F3 `repeated-assessment` on R001 declared against XD-7b-01 (states 21 and 26) | rejected (analyst pattern; XD-7b-01 is R230 depends-on R001) | 0 errors in both |
| F4a `k1-records/2` + `PROTOCOL.md r2` (states 21 and 26) | rejected | 0 errors in both |
| F4b consistent `XXX` prefix in the records file and artifacts (states 21 and 26) | rejected | 0 errors in both |
| F5a status set | a successful closure for a forward citation | `XD_STATUS = defect, open, reading-dependent, recorded, unsupported`: none fits |
| F5b forward citation marked `citation-verified` (state 26) | accepted once verified | rejected: `status 'citation-verified' not in […]` |
| F5c forward citation left `open` at final (state 26) | rejected, with a valid alternative | rejected, with no valid alternative (`final reconciliation with rows still ['XD-7a-02'] open`) |

### U2. Findings and dispositions

**F1: reopening an earlier part while later content exists. Disposition: fixed.**
- *Defect.* Partial validation assumed the extracted extent was the submitting part's end. A legitimate earlier repair, with later parts in the file, therefore failed. Separately, `--digest` printed the raw region while preservation compared a stripped one, so the documented ledger procedure was inconsistent.
- *Counterexample.* U1 F1a and F1b.
- *Root cause.* Three concepts were collapsed into one boundary: the current part, the extracted extent and the protected regions. The digest had two implementations.
- *Corrected rule.* README §8.1.5 (A)–(D):
  - the extent runs to the end of the last part with content;
  - initial extraction still rejects anything in a `queued` or `ready` part;
  - a repair is validated over the whole extent, with each later submitted region protected by its digest.

  The one authoritative acceptance digest (README §8.1.3) is used by `--digest`, the ordinary check, `--partial` and the review instructions; `--raw` is diagnostic only. Retired IDs referenced by later parts are retargeted only by declared `## Later-reference updates`, and the affected later parts are reopened and resubmitted after the repair is re-accepted (README §8.1.7 order, steps 1–8). Historical acceptance is distinct from current acceptance.
- *Files.* `check-batches.py` (`hdp_context`, `acceptance_digest`, `raw_digest`, `partial_check`, `digest_cli`, `classify`); README §6.1, §8.1.3, §8.1.5, §8.1.7; EXECUTE §9.4a, §9.6, §9.7; REVIEW §7.1, §7.3; ARTIFACT-TEMPLATE §P3a, §P4; the TRACKER ledger text; the prompts.
- *Controls.* 21 `repair4 F1` controls (U6), the 6 digest controls, and end-to-end steps 8–12.
- *Fault evidence.* Restoring the old boundary assumption fails "earlier repair with multiple later parts" (U7).
- *Limitations.* A later part still being written (`in-progress`, `awaiting-decision`) when an earlier part is reopened has no submitted region to protect. It is protected from its own submission onward (U10 item 2).

**F2: exact cross-part relationship matching. Disposition: fixed.**
- *Defect.* Recorded rows were matched on whole relation objects, so an allowed `note` broke matching. Rows were collected into a set, so duplicates were hidden. Carry-forward checked IDs only, so an ID could be reused for other evidence.
- *Counterexample.* U1 F2a–F2c.
- *Root cause.* Relation identity was not defined separately from the relation object, and no ledger field was immutable.
- *Corrected rule.* README §8.1.4:
  - matching is on the directed triple (origin, type, target) after the crosswalk; the full object, note included, stays protected by the digest;
  - IDs are unique; there is exactly one recorded row per cross-part relation; both records must exist in different parts;
  - the new columns `Kind`, `Anchor record`, `Anchor condition` and `Cited lines` separate the discovering part and anchor from the semantic origin;
  - identity fields are fixed for the life of the ID, and only the resolution fields change.
- *Files.* `check-batches.py` (`XD_COLS`, `XD_IDENTITY`, `KIND_STATUS`, `hdp_context`); README §8.1.4; ARTIFACT-TEMPLATE §P2; EXECUTE §9.4a; REVIEW §7.1, §7.4; the prompts.
- *Controls.* 19 `repair4 F2` controls.
- *Fault evidence.* Whole-object comparison, set semantics and disabled identity protection each fail their intended control (U7).
- *Limitations.* Whether a relation is semantically supported remains a review judgement; the checker verifies only accounting and identity.

**F3: earlier-part change authorization. Disposition: fixed.**
- *Defect.* Any `recorded` XD row authorized any addition to any earlier record, and the addition was then removed from the digest. An analyst pattern could therefore be added to R001 under XD-7b-01 (R230 depends-on R001) and be accepted.
- *Counterexample.* U1 F3.
- *Root cause.* The declaration was not bound to the obligation's record, direction, target or declaring part, and patterns were not tied to derivation.
- *Corrected rule.* README §8.1.3 "Exact change authorization". Each `C-7x-nn` row adds one value, bound to an XD relation row:
  - that row is `recorded`, its origin is the changed record, and its target lies in the declaring part;
  - a relation value equals that relation (an optional note is allowed);
  - a pattern is derived by the unchanged accepted checker (it requires the pattern without it), and was not derived before the declared relation (it does not require it once the pattern and those relations are removed);
  - analyst patterns are excluded, using `ANALYST_PATTERNS` read from the pinned checker with `ast`, without running it;
  - duplicates, absent values, borrowed IDs, other fields and removals are rejected by change ID.

  An unauthorized value is never removed from the digest. No new pattern taxonomy was introduced.
- *Files.* `check-batches.py` (`locked_patterns`, `DERIVED_PATTERNS`, the change section of `hdp_context`); README §8.1.3; ARTIFACT-TEMPLATE §P3; EXECUTE §9.4a; REVIEW §7.1; the prompts.
- *Controls.* 23 `repair4 F3` controls, plus the digest-reproducibility control.
- *Fault evidence.* Removing the origin binding and permitting unrelated patterns each fail their intended control. In the second case the digest still rejects the value as a second layer; that is not counted as the detection.
- *Limitations.* The pattern proof relies on the accepted checker's own derivation diagnostics. If the method changed those, the proof would change with it; the method is locked.

**F4: r3 document identity. Disposition: fixed.**
- *Defect.* The records file's schema, protocol, prefix and source were not enforced. An r2 header, or a consistently replaced prefix, passed.
- *Counterexample.* U1 F4a and F4b.
- *Root cause.* The pack relied on the accepted checker, which by design accepts r2 and any self-consistent prefix.
- *Corrected rule.* README §8.1.3 "Document identity". It is enforced in every run (`identity:`), with values from the method lock and the inventory, and it covers the record IDs (`HDP-R`), group IDs (`HDP-G`) and record sources. The identity is part of every acceptance digest, so a header change between parts fails every recorded digest even when no region changed. `check-records.py` and its r2 support are unchanged.
- *Files.* `check-batches.py` (`DOC_SCHEMA`, `DOC_PROTOCOL`, `pinned_identity`, `doc_header`); README §8.1.3; REVIEW §7.1; the prompts.
- *Controls.* 14 `repair4 F4` controls. The seven accepted records files, including the historical GBS r2 file, still pass the accepted checker (U8). The identity rule applies only to the HDP file.
- *Fault evidence.* Removing header enforcement, and permitting a self-consistent prefix, each fail the intended control.
- *Limitations.* None known.

**F5: forward-citation resolution. Disposition: fixed.**
- *Defect.* An `open` forward citation had no valid successful closure, and its exemption was keyed by record and lines rather than by the specific condition.
- *Counterexample.* U1 F5a–F5c.
- *Root cause.* Forward citations were folded into the relation status set.
- *Corrected rule.* README §8.1.4 "Forward citations":
  - Kind `forward-citation`, with status `citation-verified` in the ledger only (no record-schema change);
  - an `open` row excuses exactly one E-EXCLUDED, for that record, condition and lines, beyond the extent;
  - an `open` row into a submitted part is an error;
  - verification requires the record and condition, unchanged lines, analyzed coverage, and a silent accepted checker for that condition;
  - excluded material, a removed condition and a changed citation go to the defect process;
  - a verified citation is not a dependency;
  - at final acceptance the unchanged checker passes with nothing excused.
- *Files.* `check-batches.py` (`classify`, the forward-citation section of `hdp_context`); README §8.1.4–§8.1.6; ARTIFACT-TEMPLATE §P2; EXECUTE §9.4a, §9.7; REVIEW §7.1, §7.4; the prompts.
- *Controls.* 16 `repair4 F5` controls.
- *Fault evidence.* Removing `citation-verified`, and excusing any citation beyond the extent, each fail the intended control.
- *Limitations.* None known.

### U3. Validation and digest rules (summary)

| Concept | Rule (README) | Enforced by |
|---|---|---|
| (A) current part | `--partial <part>` treats the part as a complete submission; its own ledger digest is written at submission, not compared | `partial_check`, `hdp_context(submitting=…)` |
| (B) extracted extent | lines 1 to the end of the last part with content; nothing in `queued` or `ready` parts | `hdp_context` (`hdp:`) |
| (C) protected regions | accepted or in-review parts: ledger = acceptance digest. During an earlier repair, returned (`changes-requested`) later parts keep their baseline | `hdp_context` (`preserve:`) |
| (D) authorized changes | own region; exactly bound earlier-part additions; declared later-reference updates | `hdp_context` (`changes:`, `updates:`) |
| acceptance digest | `sha256(canon({identity, region}))`, authorized additions removed once; pre-update view for pending updates | `acceptance_digest` (`--digest`); `--raw` diagnostic only |
| accepted checker | run on the whole file: E-COVER at the extent end plus exact open-citation E-EXCLUDED permitted only while the extent is short of line 1678 | `classify` (`records:`) |
| current acceptance | row `accepted`, digest matches, no accepted repair has updated a reference in it since | `hdp_context`, aggregate check |

### U4. Worked examples (paper; each mirrors an executable control named in brackets)

1. **Earlier repair lifecycle** [end-to-end steps 8–12; `repair4 F1 later reference …`].
   - K1b.7c is accepted, and its R341 depends on K1b.7b's R231. A reviewer reopens K1b.7b (rule 9); K1b.7d, which was `ready`, returns to `queued`.
   - The repair retires R231 as R232 and updates R341's target, declared as `U-7b-01`. While the repair is open, K1b.7c's ledger digest still equals its pre-update view, so nothing fails.
   - `--partial K1b.7b` validates lines 1–983. The repair is resubmitted with a new 7b digest.
   - On re-acceptance, K1b.7c is reported as not currently accepted until it is reopened. It is then resubmitted with the digest of its updated region and re-accepted. Dispatch resumes at K1b.7d.
2. **Cross-section reconciliation** [`repair4 F2 …`].
   - R230 depends-on R001 carries the note "optional analyst note". Row XD-7b-01 (relation, R230 → R001) matches on the triple, and the note is covered by K1b.7b's digest.
   - A second row recording the same triple, a reversed row, a row naming R231, a row of type `follows`, or a dropped carried row is each rejected.
3. **Authorized and unauthorized change** [`repair4 F3 …`].
   - K1b.7c resolves XD-7a-01 (anchor R001) as R001 depends-on R340. It declares `C-7c-01` (the relation) and `C-7c-02` (`dependent-decisions`, which the accepted checker requires once the relation exists and does not require without it).
   - K1b.7a's historical digest, recorded before K1b.7c existed, still validates.
   - `repeated-assessment` declared against XD-7b-01 is rejected twice over: XD-7b-01's origin is R230, not R001, and the pattern is analyst-assigned.
4. **Forward citation** [`repair4 F5 …`; end-to-end steps 3–5].
   - R001's condition c1 cites line 384. XD-7a-02 (forward-citation, R001, c1, 384, expected K1b.7b) is `open` in K1b.7a. Through K1b.7a, `--partial` excuses exactly that E-EXCLUDED.
   - K1b.7b analyzes line 384; the accepted checker is silent for c1; the row becomes `citation-verified`.
   - A citation to line 552, from another condition, is not excused.

### U5. End-to-end synthetic lifecycle (executable: `e2e` controls)

The steps run as one sequence. Each part's digest is recorded at its submission and written back in every later step, so reproducibility is checked against stored values, not recomputed symmetrically. At each step the control asserts: the state; the exact `--next`; that the files changed since the previous step all lie in the acting work item's scope; the digests (every recorded digest equals `--digest`); the dependency row statuses; and the partial and full validation outcomes.

| Step | State and assertion | Result |
|---|---|---|
| 1 | amended PLAN accepted; `claim K1b.7a` | pass |
| 2 | K1b.7a the only eligible part, claimed; 1 file changed | pass |
| 3 | K1b.7a content with open forward citation; `--partial K1b.7a` extent 382, 0 errors; XD-7a-01 and XD-7a-02 open | pass |
| 4a–4b | K1b.7a submitted (digest written), then provisionally accepted; `claim K1b.7b` | pass |
| 5 | K1b.7b appends records and R230→R001; XD-7b-01 recorded; XD-7a-02 citation-verified; extent 550 | pass |
| 6 | K1b.7b accepted; optional note preserved; `claim K1b.7c` | pass |
| 7 | K1b.7c resolves XD-7a-01 by declared additions; historical 7a digest still valid; extent 983 | pass |
| 8 | K1b.7b reopened (7c accepted, 7d queued); `repair K1b.7b` | pass |
| 9 | repair in progress: R231→R232, update U-7b-01 pending, later content intact; extent 983 | pass |
| 10 | repair submitted (new 7b digest; 7c pending); `review K1b.7b` | pass |
| 11– | skip variant: 7b re-accepted with 7c kept accepted | rejected: `preserve: K1b.7c is accepted with a reference updated by the accepted repair of ['K1b.7b']` |
| 11a–11b | 7c reopened, then resubmitted with the digest of its updated region | pass |
| 12 | 7c re-accepted; every recorded digest reproduces; `claim K1b.7d` | pass |
| 13 | K1b.7d appends; XD-7d-01 recorded; extent 1428 | pass |
| 14 | K1b.7e resolves every row; `--partial K1b.7e` extent 1678 (full checker, no exemption) | pass |
| 15–17 | aggregate accepted; accepted checker on the whole file 0 diagnostics; claimable exactly `K1b.8` | pass |

Negative skip variants, each rejected for its stated reason:
- K1b.7b claimed while K1b.7a is in review (`serial:`);
- K1b.7a accepted without a digest (`parts:`);
- K1b.7c submitted with K1b.7b skipped (`serial:`);
- aggregate accepted while K1b.7e is in review (`aggregate: premature final acceptance`);
- K1b.8 claimed early (`serial:`);
- K1b.7d left `ready` during a K1b.7b repair (`serial:`).

### U6. Checker controls

- **Counts.** `--self-test` grows from 264 to 387 controls: 93 `repair4` controls (F1 21, F2 19, F3 23, F4 14, F5 16), 6 digest controls, 18 end-to-end steps and 6 skip variants. The 27 lifecycle states are unchanged in purpose and number.
- **Nothing removed.** All 264 earlier control names are still present and pass.
- **Rebuilt fixtures.** The synthetic HDP fixtures are now checker-valid (structural lines only, the statement "synthetic planning-test record"), so the accepted checker runs on every fixture state.
- **No `assert`.** The five fixture `assert` statements were replaced by an explicit `FixtureError`, which is never counted as a detection. `--self-test` gives the same 387/387 under `python3 -I` and `python3 -I -O`.

Changed expectations, documented as the request requires:

| Control | Original expectation | New expectation | Reason |
|---|---|---|---|
| state P ledger row disappears between parts | `xd: ['XD-7a-01'] recorded in … disappeared from …` (drops XD-7a-01 from 7c) | `xd: ['XD-7a-02'] in …K1b.7b.md are missing from …K1b.7c.md` (drops XD-7a-02) | XD-7a-01 is now recorded by 7c itself; the carry-forward purpose is unchanged, tested on a row 7c must carry |
| state P final reconciliation with an open ledger row | `xd:` after changing `unsupported` to `open` | `xd: final reconciliation with rows still ['XD-7a-02'] open` after changing `citation-verified` to `open` | the fixture's final dispositions changed; same purpose |
| state P final reconciliation leaves a row undisposed without rationale | `xd:` | `xd: XD-7a-01 is unsupported without a rationale` (fixture without the declared change) | the expectation is now exact; same purpose |
| 12 partial controls on truncated GERD, UTSURG and UTI files | messages prefixed `partial: accepted checker …` / `partial: coverage does not end exactly …` | the same diagnostics prefixed `records: …` | one classification function now serves `--partial` and the ordinary check; same diagnostics, same purposes |

Seven further controls pass with different detail text (new digest values, longer messages) and unchanged expectations.

### U7. Fault injection

Command: `python3 -I K1b/repair4/faults.py docs/superpowers/records/pathway-language`. Each fault is applied to an isolated temporary copy of `composition/` plus `corpus/`, and checked as follows:
- the copy must compile;
- under each of `-I` and `-I -O`, the intended control must report FAIL through its assertion; exit 1 with a Traceback, an unexpected exception or a fixture-setup error does not count;
- the unmodified copy must then pass the same control.

Result: **22/22 runs detected and restored.**

| # | Fault | Intended control | With the fault (both modes) |
|---|---|---|---|
| 1 | restore the old boundary assumption | F1 earlier repair with multiple later parts | extent 550 (expected 1428); E-COVER classified as an error |
| 2 | whole-object relationship comparison | F2 relation with an optional note | `xd: XD-7b-01 is recorded but HDP-R230 has no depends-on relation to HDP-R001` |
| 3 | duplicate detection disabled (set semantics) | F2 two rows record the same relation | no error |
| 4 | carry-forward identity disabled | F2 reused ID with unrelated evidence | no error |
| 5 | exact change authorization removed (origin binding) | F3 wrong record | the binding error is missing (only an absent-value error remains) |
| 6 | unrelated patterns permitted | F3 unrelated derived pattern | the derivation error is missing; only the digest (second layer) still fails |
| 7 | header enforcement removed | F4 wrong schema and protocol (r2) | no `identity:` error; only the digest still fails |
| 8 | self-consistent wrong prefix permitted | F4 consistently replaced prefix | no `identity:` error; only the digest still fails |
| 9 | `citation-verified` removed | F5 successful verification | `status 'citation-verified' is not a disposition …` |
| 10 | unrelated citation error suppressed | F5 another condition with an invalid citation | no error |
| 11 | premature final acceptance permitted | e2e skip aggregate accepted while K1b.7e is in review | no error |

### U8. Verification

| Check | Result |
|---|---|
| `check-records.py --corpus-hashes` | pass (0 problems) |
| `check-records.py` on the seven accepted records files (including the historical GBS file) | each pass (0 problems) |
| `check-records.py --self-test` | 180/180 |
| K1a `semantic-controls`, `faults`, `uti-recovery`, `logic_oracle`, `oracle-faults` | each exit 0 |
| K1a `compat.py` with the `33036ef9` base checker | known historical discrepancy, not modified: RESULT fail 7/10 (inventory expects the four K1a-time files; UTI checks expect the pre-migration `/2` file). `compat-controls.py` 16/17; the one failure is control 1 (the real baseline must pass), for the same reason. Output identical at the claim commit |
| `check-batches.py` | 0 errors |
| `--next` | review PLAN (after submission) |
| `--self-test` | 387/387 under `-I`; 387/387 under `-I -O` |
| `--lifecycle` | see U9 |
| `--scope PLAN 22ae205553ed647b70653a49fcae3d2e432ef050 <submission>` | see U9 |
| `check-pack.py`; `--self-test` | 0 errors; all controls passed (links and anchors) |
| `check-protected.js` | 450 protected files, 0 problems |
| `git diff --check`; `ppl-whitespace.sh` | clean; pass |
| fault injection | 22/22 (U7) |

### U9. Lifecycle, scope, clean-checkout reproduction and immutable evidence

| Check | Result |
|---|---|
| `--lifecycle` | 27/27 states. In each generated pack: check exit 0, the expected `--next`, nested self-test 371 controls (the 17 real-pack partial controls collapse to one skip line in a fixture pack: 387 − 17 + 1) |
| `--scope PLAN 22ae205553ed647b70653a49fcae3d2e432ef050 <submission>` | 0 errors, 15 files. Checked against a temporary commit object of this tree, then re-run on the submission commit |
| Clean-checkout reproduction | candidate tree `af36004ba6655b10c42d3bc37ab2f01b29511911`, extracted with `git archive` into an empty directory. It differs from the submission only in the two result cells of this table. Results there: `check-batches.py` 0 errors; `--next` review PLAN; corpus hashes and all seven records files pass; checker self-test 180/180; K1a scripts exit 0; `check-pack.py` and its self-test pass; `--self-test` 387/387 under `-I` and under `-I -O`; faults 22/22; `--lifecycle` 27/27 |
| `git diff 22ae2055 --` `artifacts/K1`, `artifacts/K1a`, corpus, `CASES.md`, `reviews/`, `DECISIONS.md`, `artifacts/K1b/K1b.1–6.md`, `artifacts/K1b/K1b.7.md` | empty: the method-lock files, the seven records files, the review files (including the review at `22ae2055`), accepted decisions, earlier artifacts and the original K1b.7 assessment are byte-identical |
| Method lock | unchanged (`check-batches.py` lock check, 0 errors; the lock table rows are not in the diff) |
| Boundaries and blocks | the five K1b.7 parts ledger rows are unchanged: 1–382, 383–550, 551–983, 984–1428, 1429–1678; `HDP-R001`/`R230`/`R340`/`R610`/`R920` |
| Rows | PLAN `in-review`; K1b.1–K1b.6 `accepted`; K1b.7 `changes-requested`; K1b.7a–e and K1b.8 `queued`; K1c `queued` (top level). No part claimed; no HDP records file |
| Other workstreams | not modified (every changed path is under `composition/K1b/` or is `composition/artifacts/K1b/PLAN.md`) |

Earlier acceptances stand: K1b.1–K1b.6 are accepted, with their records and artifacts unchanged, and every accepted records file passes the accepted checker. The planning acceptances of Repairs 1–2 and the D-K1b-2 decision are not touched; Repair 4 changes only Repair 3's subdivision mechanism.

**Totals (original → updated).**

| Item | Repair 3 | Repair 4 |
|---|---|---|
| `check-batches.py --self-test` controls | 264 | 387 (+93 `repair4`, +6 digest, +18 end-to-end steps, +6 skip variants; none removed) |
| lifecycle states | 27 | 27 (same states and purposes) |
| cross-part ledger columns | 12 | 16 (`Kind`, `Anchor record`, `Anchor condition`, `Cited lines` added; `Origin record` now the resolved endpoint) |
| ledger statuses | 5 (`forward-citation` was a relation value) | 6, by kind (`citation-verified` added; `forward-citation` is a kind) |
| part artifact tables parsed | 2 | 3 (`Later-reference updates` added) |
| README §8.1.6 reconciliation items / faults | 16 / 11 | 18 / 16 |
| fault injections (this repair) | — | 11 faults, 22 runs (`-I`, `-I -O`), 22 detected and restored |
| `check-batches.py` lines | 2197 | about 3400 |

### U10. Limitations and decisions for review

1. **Group-ID ceiling (unchanged, not a new finding).** `HDP-G01`–`HDP-G99` for the whole file. A part that would need `HDP-G100` stops with a method-limitation blocker; there is no merging, suppression or reuse of groups, no renumbering and no file split. The record-block overflow procedure is unchanged.
2. **Later parts being written at a reopening.** A later part that is `in-progress` or `awaiting-decision` when an earlier part is reopened has no submitted region yet. Its content is protected from its own submission onward, not before (README §8.1.5 (C)). The alternative, forbidding any later work during a repair, contradicts README §8.1.7 ("finishes its cycle"). **Decision for review:** accept this boundary.
3. **Snapshot limits.** `check-batches.py` validates states, not the time order of commits. It cannot tell whether a later part was claimed before or after a reopening; `--next` never dispatches such a claim, and the reviewer checks order with `git log` (as in Repair 3, T8 item 5).
4. **Later-reference updates cover retargeting from retired IDs only.** Any other change to a later part during an earlier repair requires that part to be reopened (README §8.1.7 step 5). This is deliberate.
5. **Pattern proof.** Derived-pattern authorization relies on the accepted checker's own `structure requires` diagnostics, which the locked method fixes.
6. **K1a `compat.py`.** The 7/10 result is the known historical discrepancy (U8). It was not modified.
7. **Order of work.** The repaired core was drafted before the reproduction script ran (U1). The reproduction is nevertheless of the unrepaired checker, from a byte-identical preserved copy.

No owner decision is required. Items 1 and 2 are decisions for the reviewer.

### U11. Re-review handoff

> Re-review K1b subdivision planning repair 4 (repair of review F1–F5 at 22ae2055) under docs/superpowers/records/pathway-language/composition/K1b/REVIEW.md §6 and README §8.1. Target: the submission commit on feat/ppl-composition-workstream; claim base 22ae205553ed647b70653a49fcae3d2e432ef050 (claim 5e7fd6a). Reproduce U1 with K1b/repair4/reproduce-unrepaired.py on an extracted 5e7fd6a copy, `check-batches.py --self-test` (387) under -I and -I -O, `--lifecycle` (27), `--scope PLAN <base> <target>`, and K1b/repair4/faults.py (22/22). On acceptance set K1b.7 `subdivided` and promote K1b.7a; do not execute it. Append the verdict to reviews/K1b/PLAN.md.

## Repair 5 — 2026-12-21 (re-review R1, R2 and O1 of repair 4)

This repairs the K1b.7 subdivision verification machinery after the independent re-review at `137f8985cb1d3579c51a762826cac7a6c5734f89` ([review](../../reviews/K1b/PLAN.md), changes-requested at 3061134: R1, R2 blocking; O1 optional). Context:
- Claimed at `0e739d91fccbcce3be3e7f97267276815268b285`. Pre-claim SHA `137f8985cb1d3579c51a762826cac7a6c5734f89`: clean tree, local = origin, PLAN changes-requested, `--next` "repair PLAN", K1b.1–K1b.6 accepted, K1b.7 `changes-requested` with K1b.7a–e queued, K1b.8 queued, K1c queued at top level, method lock intact, no HDP records file.
- Expectations and reproductions committed **before** any implementation change, at `c39316e004ab3e76562d76c852b8afea60eb0f7c` (`K1b/repair5/EXPECTATIONS.md`, `reproduce-unrepaired.py`, `reproduce-unrepaired.txt`). Nothing in that commit was edited afterwards.
- Unchanged: D-K1b-2 and its five boundaries and ID blocks, the G99 ceiling, the aggregate and consolidation gates, the K1a r3 method (PROTOCOL, schema, `check-records.py`), all records, the corpus, K1b.1–K1b.6, every review file, the parent Composition tracker, engine code and the Authoring/Testing workstream. No extraction; no part claimed.

### V1. Reproduction on the unrepaired checker (before implementation)

`python3 -I K1b/repair5/reproduce-unrepaired.py <git archive of 0e739d9>/…/K1b/check-batches.py`. The claim-commit checker is byte-identical to the reviewed 3061134 (same SHA-256). Fixtures are built by that checker's own builders; each check runs the checker copy placed inside the fixture as a subprocess; accepted parts keep their historical ledger digest. Full output: `K1b/repair5/reproduce-unrepaired.txt`.

| Case | Expected | Unrepaired behaviour |
|---|---|---|
| baselines L21 (lifecycle 21) and P2 (`parts(2, "in-review")`) | 0 errors | 0 errors, exit 0 |
| R1-A ×3: R230 `alternative-to` / `conflicts-with` / `shares-evidence-with` R001, R001 unchanged | accepted checker E-PATTERN on R001 | exit 1: `E-PATTERN … requirements[0].patterns: structure requires 'alternative-recommendations'` (resp. `conflicting-recommendations`, `shared-evidence`) |
| R1-B ×3: the pattern added to R001 and declared C-7b-01 against XD-7b-01 | accepted; K1b.7a digest still the ledger value | exit 1 in `--partial K1b.7b` and the ordinary check: `C-7b-01: XD-7b-01 records HDP-R230 alternative-to HDP-R001: its relation does not belong on HDP-R001` plus `preserve: K1b.7a` |
| R2: R001 refines R341 (XD-7c-01, C-7c-03); C-7c-02 (`dependent-decisions`) re-pointed at XD-7c-01 | rejected (refines derives no pattern) | `--partial K1b.7c` exit 0; ordinary check exit 0 |
| O1: schema `k1-records/2`, `--partial K1b.7b` | exit 1 | exit 1, `identity: schema` |
| O1: same, `--digest K1b.7b` | exit ≠ 0, no digest on stdout | exit 0; stdout `c1ea3ca9…`; stderr `ERROR: identity: schema …` |

All three findings reproduced as reported. The reproduction script stays unchanged; run against the repaired checker its R1 cases pass, and its R2 step stops because the repaired `--digest` withholds the value for the borrowed obligation (O1 working). The repaired behaviour is covered by the controls in V4.

### V2. Findings and dispositions

**R1 — participation-derived pattern on an earlier target. Disposition: fixed.**
- *Defect.* The authorization rule required the changed record to be the XD relation's origin for a pattern as well as for a relation write. r3 derives `alternative-recommendations`, `conflicting-recommendations` and `shared-evidence` on both endpoints (PROTOCOL §7.17; `check-records.py` `part`, lines 1009–1016, `derive`, 1061–1068), so a correct earlier target could neither omit the pattern (E-PATTERN) nor declare it.
- *Repair.* Relation writes and pattern additions are authorized separately (README §8.1.3). A relation write stays origin-only, with the exact type, target and optional note. A pattern addition is allowed on any endpoint where r3 derives it. The changed record must be an endpoint of the cited recorded triple, and the declaring part must hold the other endpoint. Which relations derive on both endpoints is read from the locked checker's `part` / `src_of` dictionaries with `ast` (`locked_endpoint_rules()`), so `check-batches.py` holds no pattern semantics of its own. A pattern on the target of `depends-on` or `follows` is rejected (`derives no pattern on its target`). The relation is never reversed. No earlier part is reopened for a correct new participation pattern; its acceptance digest is reproduced by removing exactly the authorized addition.

**R2 — a pattern could cite the wrong obligation. Disposition: fixed.**
- *Defect.* The proof removed all declared relation additions on the record together, so it showed that *some* addition derived the pattern, not the cited one.
- *Repair.* Exact attribution uses three runs of the unchanged accepted checker on the file with the declared pattern removed from the record:
  - A: without every relation between the record and a part later than its own;
  - B: A plus only the cited XD relation, at whichever endpoint stores it;
  - C: the full file.

  The pattern must be not required in A (else `an existing value declared as new`), required in B (else `wrong obligation`) and required in C (else `unrelated or incorrect pattern`). It must also be present exactly once and declared once. Redundant relations deriving one pattern remain valid with one declaration. Removing a single relation from the final file is not the test.

**O1 — authoritative `--digest`. Disposition: implemented.**
- `--digest <part>` prints the `identity:`, `changes:` and `updates:` errors on stderr, prints no digest, adds `digest: withheld for <part> (n error(s))` and exits 1. It never compares the part's own ledger value, so a first or repaired digest is computed before it is entered: there is no circular dependency. `--raw` is unchanged and diagnostic, and the acceptance-digest algorithm is unchanged.

### V3. Relationship and endpoint authorization matrix

Derived from PROTOCOL §7.17 and §8.1 and the locked checker; the same table is in README §8.1.3 and `K1b/repair5/EXPECTATIONS.md`.

| Relation | Stored on | Pattern | Derived on | Earlier-part change needed | XD row that may authorize it |
|---|---|---|---|---|---|
| `depends-on` | origin | `dependent-decisions` | origin only | origin earlier: relation write + pattern | recorded row; target in the declaring part |
| `follows` | origin | `conditional-follow-up` | origin only | origin earlier: relation write + pattern | the same |
| `alternative-to` | origin | `alternative-recommendations` | both | origin earlier: write + pattern on origin; target earlier: pattern on target only | recorded row; other endpoint in the declaring part |
| `conflicts-with` | one endpoint, once | `conflicting-recommendations` | both | as `alternative-to` | the same |
| `shares-evidence-with` | one endpoint, once | `shared-evidence` | both | as `alternative-to` | the same |
| `restates`, `refines`, `exception-to` | origin | none | — | origin earlier: write only | recorded row; target in the declaring part |
| `about` | omission | none | — | never cross-part | — |

> **Superseded in part by [Repair 6](#repair-6--2026-12-21-re-review-r3-and-r4-of-repair-5) (R4).** The `about` row is wrong: an omission is a record and its `about` relation may cross parts. The grouped `restates`/`refines`/`exception-to` row is also superseded: `restates` and `refines` always run from the later record to the earlier one. README §8.1.3 holds the current table.

### V4. Controls (rows of EXPECTATIONS.md; every row gave its pre-committed outcome)

Each R1/R2 control runs the ordinary check and `--partial` of the submitting part. Each clean case also checks that K1b.7a's acceptance digest equals its historical ledger value. Each O1 control runs the fixture's checker as a subprocess and checks the exit code, the exact stdout and stderr.

| Group | Controls | Outcome |
|---|---|---|
| R1 (earlier targets) | R1-1…R1-16: the three participation relations pass; earlier origin passes; missing, wrong, analyst, origin-only and existing patterns; wrong record, wrong declaring part, reversed row, relation write on the target and an unrelated edit all fail with their tagged reason; `--digest K1b.7a` equals the historical ledger value | 16/16 |
| R2 (attribution) | R2-1…R2-17 including the a/b variants of 13 and 14: one relation; redundant relations; two patterns; refines and depends-on mis-attributions; unrelated relation; borrowed on the same record, another record and another part; existing pattern; duplicate declaration; note; relation and declaration order permuted (valid and borrowed); two participation relations on one target; combined R1/R2 valid and swapped | 19/19 |
| O1 (`--digest`) | O1-1…O1-12: valid; schema; protocol; prefix with IDs rewritten consistently; source file; source hash; invalid change; invalid attribution; invalid update; earlier repair with later content; initial submission before its first ledger value; `--raw` | 12/12 |
| Repair 5 end-to-end | E2E-1…E2E-9 (V5) | 9/9 |

The combined R1/R2 cases (R2-16, R2-17, E2E-3/4) use one earlier record, R001, that is the origin of R001 `depends-on` R340 (relation write and `dependent-decisions`) and the target of R341 `alternative-to` (or `conflicts-with`) R001 (pattern only). With the obligations correct they pass. With the XD cells of the two pattern declarations swapped, both declarations fail `wrong obligation`.

### V5. End-to-end synthetic lifecycle (executable: `repair5 E2E` controls; no HDP extraction data)

| Step | State | Content | Result |
|---|---|---|---|
| 1 | K1b.7a in review | R001, forward citation open | pass; `--partial K1b.7a` extent 382; digest recorded |
| 2 | 7a accepted, 7b in review | R230 `alternative-to` R001; `alternative-recommendations` on R230 and, declared C-7b-01, on R001 | pass; `--partial K1b.7b` extent 550 (accepted checker: extent E-COVER only); 7a historical digest validates |
| 3 | 7c in review | R341 `conflicts-with` R001 (XD-7c-01, C-7c-03) beside R001 `depends-on` R340 (C-7c-01/02) | pass; extent 983; 7a and 7b historical digests validate |
| 4 | same | XD cells of C-7c-02 and C-7c-03 swapped | `wrong obligation` |
| 5 | same | restored | pass; digests validate |
| 6 | 7d in review | R610 `alternative-to` R001; pattern already on R001; nothing declared | pass; extent 1428 |
| 7 | same | redundant C-7d-01 for the existing pattern | `the same addition is declared twice` |
| 8 | 7e in review | final reconciliation | pass; extent 1678; accepted checker on the whole file: 0 diagnostics |
| 9 | aggregate accepted | — | pass; `--next` claim K1b.8; only K1b.8 claimable |

The Repair 4 end-to-end lifecycle (18 steps, 6 skip variants) is unchanged and passes. It covers reopened earlier parts, later-reference updates, immutable obligation identity, forward citations and their verification, duplicate obligations, optional notes, final reconciliation, premature aggregate acceptance and K1b.8 eligibility.

### V6. Changed existing assertions

`--self-test` grows from 387 to 443 controls (+56 `repair5`: R1 16, R2 19, O1 12, E2E 9); none removed. Four existing controls changed their expected message. Each still rejects the same input, now with the exact reason:

| Control | Old expected message | New expected message | Why the contract is preserved or strengthened |
|---|---|---|---|
| repair4 F3 wrong record | `XD-7a-01 records HDP-R001 depends-on HDP-R340: its relation does not belong on HDP-R002` | `HDP-R002 is not an endpoint of XD-7a-01's HDP-R001 depends-on HDP-R340` | R002 is neither endpoint; the endpoint test now runs before the origin-only relation-write test |
| repair4 F3 borrowed dependency ID (review reproduction) | `XD-7b-01 records HDP-R230 depends-on HDP-R001` | `HDP-R001 is the target of XD-7b-01's depends-on, which derives no pattern on its target` | R001 is the target of an origin-only relation: no pattern can be authorized there (the analyst check would also reject it) |
| repair4 F3 borrowed dependency ID in the final state | same as above | same as above | same |
| repair4 F3 wrong declaring part | `K1b.7d is not the part of XD-7a-01's target` | `K1b.7d is not the part of XD-7a-01's other endpoint HDP-R340 and may not complete it` | either endpoint may now be the earlier one; the rule is the other endpoint |

Two Repair 4 fault definitions were retargeted to the code that now carries the same safeguard, with the same intended controls: fault 5 (origin binding) from `if cw(row["Origin record"]) != rid` to `if rid not in (o, t)`, and fault 6 (unrelated patterns) from `if not derived_now:` to `if not required(full):`.

### V7. Fault injection

Command: `python3 -I K1b/repair5/faults.py docs/superpowers/records/pathway-language` (same harness as Repair 4: isolated copy of `composition/` + `corpus/`, the copy compiles, the intended control must report FAIL through its own assertion with no Traceback, unexpected exception or fixture-setup error, then the unmodified copy must pass it; under `-I` and `-I -O`). Result: **24/24 runs detected and restored**. The Repair 4 suite: **22/22**.

| Fault | Broken | Detecting control | Actual failure (both modes) |
|---|---|---|---|
| F01 | origin-only rule restored for patterns | R1-1 | valid target pattern rejected `its relation does not belong on HDP-R001` |
| F02 | any target pattern accepted (no endpoint proof) | R1-6 | `(unrelated or incorrect pattern)` missing |
| F03 | origin-only pattern permitted on a target | R1-10 | `derives no pattern on its target` missing |
| F04 | exact attribution run (B) removed | R2-4 | `(wrong obligation` missing; no error at all |
| F05 | collective-only proof (B built from the full file) | R2-17 | `(wrong obligation` missing; no error |
| F06 | naive rule: removing the cited relation alone must remove the pattern | R2-2 | valid redundant case rejected `wrong obligation` |
| F07 | before-additions run (A) removed | R2-10 | `(an existing value declared as new)` missing; no error |
| F08 | attribution skipped when the record has several declarations | R2-7 | `(wrong obligation` missing; no error |
| F09 | unauthorized pattern stripped before digest comparison | R1-10 | `preserve: K1b.7a … region SHA-256` missing |
| F10 | `--digest` exits 0 on an identity error | O1-2 | exit 0 |
| F11 | `--digest` prints the digest despite the error | O1-2 | stdout `c1ea3ca9…` |
| F12 | `--digest` withheld while the ledger value is not yet written | O1-11 | exit 1, `ledger digest not yet recorded` |

### V8. Verification

| Check | Result |
|---|---|
| `check-records.py --corpus-hashes` | pass (0 problems) |
| `check-records.py` on the seven accepted records files | each pass (0 problems) |
| `check-records.py --self-test` | 180/180 |
| K1a `semantic-controls`, `faults`, `uti-recovery`, `logic_oracle`, `oracle-faults` | each exit 0 |
| K1a `compat.py` with the `33036ef9` base checker | known historical discrepancy, not modified: 7/10, RESULT fail; `compat-controls.py` 16/17 (control 1, same reason). Identical to Repair 4 |
| `check-batches.py` | 0 errors |
| `--next` | review PLAN (after submission) |
| `--self-test` | 443/443 under `-I`; 443/443 under `-I -O`; per-control verdicts identical |
| `--lifecycle` | 27/27 states passed (complete run with nested self-test in each generated pack: 427 controls passed in each; 4082 s on the clean checkout) |
| `--scope PLAN 137f8985cb1d3579c51a762826cac7a6c5734f89 <submission>` | 17 files, 0 errors (checked on candidate `5a498f6` and re-run on the submission commit) |
| faults | Repair 5 24/24; Repair 4 22/22 |
| `check-pack.py`; `--self-test` | 0 errors; all controls passed |
| `check-protected.js` | 450 protected files, 0 problems |
| `git diff --check`; `ppl-whitespace.sh` | clean; PASS |
| Clean, complete repository checkout | candidate commit `5a498f6` (tree `c8551b18`, identical to the submission except these four result cells) extracted with `git archive` into an empty directory, 1689 files: `--self-test` 443/443 under `-I` and `-I -O` (verdicts identical); `--lifecycle` 27/27; faults 24/24 and 22/22; records/corpus/K1a/check-pack/check-protected results as above; compat 7/10 and 16/17 as above |

Immutable inputs against `137f8985`: `git diff` is empty for `artifacts/K1`, `artifacts/K1a`, the corpus, `CASES.md`, `reviews/`, `DECISIONS.md`, the parent `TRACKER.md`, `artifacts/K1b/K1b.1–6.md` and `artifacts/K1b/K1b.7.md`. The K1b.7 parts ledger rows (boundaries, blocks, digests `—`) and the method-lock table are unchanged. Every changed path is under `composition/K1b/` or is `composition/artifacts/K1b/PLAN.md`.

### V9. Limitations and judgments for review

1. **Pattern semantics come from the accepted checker.** The endpoint table is read from `check-records.py` literals, and attribution uses its `structure requires` diagnostics. If a later method revision moved those literals, `locked_endpoint_rules()` would fail loudly (KeyError) rather than guess.
2. **Definition of "new".** Run A removes every relation between the record and *any part later than the record's own part*, not only the declaring part. A pattern first derived by an earlier later part is therefore still "new" relative to the record's acceptance, and one declaration (the first) covers it. A second declaration in a later part is rejected as `declared twice` (E2E-7). *Judgment to challenge:* whether the baseline should instead be the record's state before the declaring part.
3. **Reading-dependent participation patterns.** If an earlier target has an absent reading (r3 §9), its participation pattern belongs in `readingDependentPatterns`. That field is not an authorized earlier-part change, so the earlier part is reopened (README §8.1.3). No synthetic case exercises it. *Judgment to challenge:* reopening rather than a third authorized field. **Superseded by [Repair 6](#repair-6--2026-12-21-re-review-r3-and-r4-of-repair-5) (R3):** r3 forbids the relation itself, so there is no pattern to add and no reopening for it.
4. **Withholding scope.** `--digest` withholds on any `identity:`, `changes:` or `updates:` error in the file, including one declared by another part. A `preserve:` mismatch does not withhold, so a part can be re-digested during its own repair.
5. **Runtime.** Each pattern declaration costs three accepted-checker runs; `--self-test` and `--lifecycle` take longer (V8).
6. **Unchanged from Repair 4:** G99 ceiling; later parts being written at a reopening are protected from their own submission; snapshot checks cannot order claims; updates cover retargeting only; compat 7/10.

No owner decision is required.

### V10. Re-review handoff

> Re-review K1b subdivision planning repair 5 (repair of re-review R1, R2 and O1 at 137f8985) under composition/K1b/REVIEW.md §6 and README §8.1. Target: the submission commit on feat/ppl-composition-workstream; claim base 137f8985cb1d3579c51a762826cac7a6c5734f89 (claim 0e739d9; expectations c39316e, committed before implementation). Reproduce V1 with K1b/repair5/reproduce-unrepaired.py on an extracted 0e739d9 copy; run `check-batches.py --self-test` (443) under -I and -I -O, `--lifecycle` (27), `--scope PLAN <base> <target>`, K1b/repair5/faults.py (24/24) and K1b/repair4/faults.py (22/22). Challenge V9 items 2 and 3. On acceptance set K1b.7 `subdivided` and promote K1b.7a; do not execute it. Append the verdict to reviews/K1b/PLAN.md.

## Repair 6 — 2026-12-21 (re-review R3 and R4 of repair 5)

Documentation-only repair after the independent re-review at `cf22a3891aead648980e97b5449b9b29374ed204` ([review](../../reviews/K1b/PLAN.md), changes-requested at 5854d61). R1, R2 and O1 are resolved there and are not reopened here.
- Claimed at `82241adfc07b09fef175a341b117e3b97e649b98`. Pre-claim SHA `cf22a3891aead648980e97b5449b9b29374ed204`: clean tree, local = origin, PLAN changes-requested, `--next` "repair PLAN", K1b.1–K1b.6 accepted, K1b.7 `changes-requested`, K1b.7a–e and K1b.8 queued, method lock unchanged, no HDP records file.
- Unchanged: every Python and JavaScript file, the r3 method and its lock, Repair 4 and 5 predictions, scripts and captured results, records, corpus, reviews, D-K1b-2, boundaries, ID blocks and gates.

### W1. Verification of the findings before editing

The unchanged checkers were run on disposable fixture copies with temporary commands; no script or test was committed.

| Finding | Evidence | Result |
|---|---|---|
| R3 | PROTOCOL §9 and §16.4; `check-records.py` 927–935 | a record absent under some reading carries no relation, and no relation of any type, `about` included, targets it |
| R3 | accepted self-test controls r3 14a (relation from) and 14b (relation to) | both `E-REF` |
| R3 | lifecycle 21 fixture, R001 with an `absent` reading; R230 `alternative-to` R001 stored, pattern added to R001's `readingDependentPatterns` (what the old guidance led to) | rejected: `E-REF` on the relation, and `preserve: K1b.7a` |
| R3 | same fixture; nothing stored, XD-7b-01 `reading-dependent` with a rationale | `--partial K1b.7b` and the ordinary check: 0 errors; 7a digest equals its ledger value, so no reopening |
| R4 | PROTOCOL §8.1 (`about`: omission → record) and §10 ("An omission is a record …") | omissions are records; no part-boundary exception |
| R4 | reviewer's example, lifecycle 21: R230 `unstated-clinical`, `unspecified`, null cue, `missing-source-information`, "The source does not state a synthetic detail.", `about` R001; XD-7b-01 Relation `about` | `--partial K1b.7b` 0 errors; after refreshing only the 7b digest, the ordinary check 0 errors; no pattern required on R001; 7a digest unchanged |
| R4 | opposite direction, K1b.7c submitted: earlier omission R001 `about` later R340, C-7c-01 declares the relation write only, XD-7a-01 Relation `about` | `--partial K1b.7c` and the ordinary check 0 errors; 7a digest equals its ledger value; no derived pattern |

These show mechanical eligibility only. In extraction, the source must support each link.

### W2. Dispositions

**R3 — fixed (README §8.1.3, §8.1.4 case 6).** The reopening instruction is removed. A record absent under any reading stores no relation and is never a target. A possible link gets a `reading-dependent` ledger row with a rationale naming the ambiguity and reading, and is also described in the current part's own ambiguity where that is the ambiguous record. No relation, no participation pattern and no reopening follow. A table separates a record that exists under every reading with different conditions, a record absent under a reading, a relation that holds only under some readings, and an actual extraction defect (still `defect` and reopening). A short synthetic contrast is included. `readingDependentPatterns` is still not an earlier-part change.

**R4 — fixed (README §8.1.3).** `about` runs from the omission to the concerned record and may cross parts under the ordinary ledger rules. A later omission stores it itself; an earlier omission is completed by a declared relation write. It derives no pattern, and `missing-source-information` comes from the omission's own provenance. An omission never supplies the missing content. `restates`, `refines`, `exception-to` and `about` now have separate rows with their PROTOCOL §8.1 directions. The earlier-origin procedure cannot apply to `restates` or `refines`, whose origin is always the later record.

### W3. Corrected prediction and superseded statements

- **Prediction (preserved, wrong).** [`K1b/repair5/EXPECTATIONS.md`](../../K1b/repair5/EXPECTATIONS.md) line 22, committed at `c39316e`, says of `about`: "never cross-part (omissions are not records)". Both halves are wrong. An omission is a record (PROTOCOL §10), and `about` to a record of another part is valid. No Repair 5 control tested this row, so no Repair 5 result depended on it. The checker already handled it correctly (W1). The file is not edited.
- **Superseded in this artifact**, marked in place with the original text kept: the Repair 5 V3 rows for `about` and for `restates`/`refines`/`exception-to`, and V9 item 3. The V10 request to challenge V9 item 3 is closed by R3.

### W4. Consistency audit

Searched for absent readings, reading-dependent relations and patterns, reopening, omissions, `about`, cross-part relations and direction.

| File | Result |
|---|---|
| `K1b/README.md` | the two contradictions above, and case 6 extended to match; no other conflict |
| `K1b/EXECUTE.md` (L2, L9, §9.4a, §9.7) | consistent: participation patterns are tied to a relation the part's record *holds*; relation writes to a `recorded` origin row; the reopening stop applies only when a change outside §8.1.3 is needed. No change |
| `K1b/REVIEW.md` (§4, §7) | consistent: refers to the README rules and endpoint table. No change |
| `K1b/ARTIFACT-TEMPLATE.md` | consistent: `reading-dependent` is an allowed status and `about` a listed relation. No change |
| `K1b/prompts/K1b.7.md`, `K1b.7a.md`–`K1b.7e.md` | consistent: relations follow the PROTOCOL r3 direction, and the prompts defer to README §8.1.3. No change |
| this artifact | the three statements marked in W3; Repair 3's T4 text is consistent |

An executor finds each answer in README §8.1.3–§8.1.4:

| Question | Answer |
|---|---|
| when to record a relation | the source supports it under every reading and both records exist under every reading |
| when to describe instead | either record is absent under a reading, or the relation holds only under some readings: `reading-dependent` row |
| when an earlier part needs an addition | the earlier record is the origin of a recorded relation (write, plus any pattern), or the target of a recorded participation relation (pattern only) |
| when an earlier part is reopened | only for a real defect in its extraction |
| how an omission crosses parts | an omission record with `about` to the concerned record; one `recorded` row; no pattern on the target |

### W5. Verification

Rerun in this repair, on a clean `git archive` checkout (1689 files) of candidate `9fe3baf`, which differs from the submission only in this section's results:

| Check | Result |
|---|---|
| `check-batches.py`; `--next` | 0 errors; review PLAN (after submission) |
| `check-batches.py --self-test` (`-I`) | 443/443 |
| `check-batches.py --lifecycle` states | 27/27, nested self-test 427 controls in each. Each state ran in its own process through the unchanged `lifecycle_run`, five at a time, instead of one serial `--lifecycle` command |
| `--scope PLAN cf22a3891aead648980e97b5449b9b29374ed204 <submission>` | 0 errors, 3 files (candidate `9fe3baf`; re-run on the submission commit) |
| `check-pack.py` (links and anchors); `--self-test` | 0 errors; all controls passed |
| `check-records.py --corpus-hashes`; the seven records files; `--self-test` | pass; each of the seven pass; 180/180 (including r3 14a and 14b) |
| K1a `semantic-controls`, `faults`, `uti-recovery`, `logic_oracle`, `oracle-faults` | each exit 0. `compat.py` 7/10 and `compat-controls.py` 16/17, RESULT fail: the known historical discrepancy, output identical to Repair 5 |
| `check-protected.js` | 450 protected files, 0 problems |
| `git diff --check`; `ppl-whitespace.sh` | clean; PASS (re-run on the submission commit) |
| byte identity against the pre-claim SHA | `git diff` is empty for every `*.py` and `*.js` file, `artifacts/K1`, `artifacts/K1a`, `K1b/repair4`, `K1b/repair5`, `reviews/`, the corpus, `CASES.md`, `DECISIONS.md`, the parent `TRACKER.md` and `artifacts/K1b/K1b.*.md`. Only `K1b/README.md`, `K1b/TRACKER.md` (PLAN row and log) and this file changed |

Inherited from Repair 5 and its independent re-review at 5854d61, **not rerun**: `--self-test` under `-I -O` (443/443), Repair 5 faults 24/24 and Repair 4 faults 22/22. The files that produce them are byte-identical.

### W6. Limitations and judgment for review

1. **Where a link to an earlier absent record is described.** r3 asks for the description in the ambiguity. When the ambiguous record is in an accepted earlier part, its text is protected, so the description goes in the `reading-dependent` row's Rationale and cites that ambiguity. *Judgment to challenge:* that this satisfies PROTOCOL §16.4 without reopening the earlier part.
2. The limitations of Repair 5 (V9 items 1, 2, 4–6) are unchanged. No owner decision is required.

### W7. Re-review handoff

> Re-review K1b subdivision planning repair 6 (documentation-only repair of re-review R3 and R4 at cf22a389) under composition/K1b/REVIEW.md §6 and README §8.1. Target: the submission commit on feat/ppl-composition-workstream; claim base cf22a3891aead648980e97b5449b9b29374ed204 (claim 82241ad). Check README §8.1.3 and §8.1.4 case 6 against PROTOCOL §§8.1, 9, 10 and 16.4, that repair5/EXPECTATIONS.md and every executable file are byte-identical, and `--scope PLAN <base> <target>`. Challenge W6 item 1. On acceptance set K1b.7 `subdivided` and promote K1b.7a; do not execute it. Append the verdict to reviews/K1b/PLAN.md.

## Repair 7 — 2026-12-21 (cross-part ledger identifier expansion and identifier-capacity assessment)

This repairs the planning defect confirmed by the [K1b.7b blocker review](../../reviews/K1b/K1b.7b.md) (F1) at `050b2b1442b93ffd2379fb099aa2a9a7bbc8f93f`, for which PLAN was [reopened](../../reviews/K1b/PLAN.md) at `d1893cf1`. Context:
- Pre-claim SHA `d1893cf1724d554aa3b7fee631fe5fff3a849e3f`: clean tree, local = origin, PLAN changes-requested with `reopened`, no row in progress, `check-batches.py` 0 errors, `--next` "repair PLAN", `check-pack.py` 0 errors, method lock intact, K1b.7a digest `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e` equal to the parts ledger. Claim `cdd56658`.
- **Authority.** Owner approval 2026-12-21, verbatim: "Great, I approve R1 with your refinements." Recorded as [D-K1b-3](../../DECISIONS.md#4-raised-decisions). It authorizes: ledger IDs beyond two digits; one canonical decimal spelling per identifier; every existing ledger ID and relationship preserved; exactly one recorded row per cross-part relation retained; an assessment of record, group and ledger capacity for K1b.7b–7e. It does **not** authorize: combining relationships in one row, exempting a relation type, any r3 change, any change to record or group ID formats, reallocating record blocks, renumbering accepted records, changing accepted requirements or resuming K1b.7b. The capacity assessment below is analytical; every option in it waits for a separate owner decision.
- Sections X1–X9 are the **expectations**, committed before any change to `check-batches.py`, README or the self-test, and not edited afterwards. Results and deviations follow in later sections.

### X1. Reproduction of the confirmed blocker (before any change)

Reproduced independently at the claim, from the immutable K1b.7b expectations at `0fadafb9` and the accepted K1b.7a records at `d1893cf1`, without the withdrawn draft (`K1b/repair7/reproduce-blocker.py`, committed with the results).

| Quantity | Method | Blocker figure | Reproduced |
|---|---|---|---|
| cross-part triples | `k1b7b-relations`: split on `|`, expand whitespace-separated origins × targets, keep targets starting `HDP-R` | 161 | 161, all distinct |
| by type | the same | depends-on 155, refines 5, restates 1 | 155 / 5 / 1 |
| targets in accepted K1b.7a | each target against the 85 records at `d1893cf1` | all exist | 0 missing |
| inherited recorded obligations | `k1b7b-ledger` rows with status `recorded` | 7 (XD-7a-03, 05–10) | 7, every triple in the 161 |
| new recorded rows | 161 − 7 | 154 (E.9 predicted 155, disclosed deviation) | 154 |
| reading-dependent | A3/D1 records (9) × {R003, R120} + E507 × {R095, R123, R124} + E432d × R120 | 22 | 18 + 3 + 1 = 22 |
| unsupported | E443d/E444d → R120; E403/E418 → R109 | 4 | 4 |
| open (gated K1b.7d) | E.9 item 4 bullets, the last bullet holding five pairs | 17 | 12 + 5 = 17 |
| new rows | sum | 197 | 197 |
| cumulative rows | 31 inherited + 197 | 228 | 228 |

**Reviewer's temporary-copy control**, rerun on a scratch clone at `d1893cf1` (`K1b/repair7/dup-rows.py`): the first inherited row of the K1b.7b ledger duplicated 197 times as `XD-7b-01`…`XD-7b-197` (From part `K1b.7b`, Source lines `383`, Anchor `—`). `python3 -I K1b/check-batches.py --partial K1b.7b`:

| Copy | Exit | Errors |
|---|---|---|
| untouched | 1 | 2: `records: accepted checker: E-COVER … coverage ends at 382, file has 1678 lines` and `records: coverage does not end exactly at line 550 …` |
| 197 rows added | 1 | the same 2, plus exactly 98 `xd: XD-7b-nnn has a malformed id or originating part 'K1b.7b'`, nnn = 100…197 |

The two coverage errors come from the absent K1b.7b records (coverage ends at 382, the K1b.7a state) and are not identifier diagnostics. They stay separate in every run below. The unrepaired grammar `XD-7[a-e]-\d{2}` also accepts `XD-7a-00` and non-ASCII decimal digits (`XD-7a-١٢`, `XD-7a-0１`), shown with Python `re` at the claim.

### X2. Identifier grammar (expected)

One full-string match, ASCII only, with the originating part checked as before:

`XD-7` part `-` suffix, where part is one of `a`–`e` and equals `From part` (`K1b.7` + part), and suffix is `0[1-9]` or `[1-9][0-9]+` (character classes, never `\d`).

- 1–9 are written with exactly one leading zero (`01`–`09`); 10 and above with none. Each number has exactly one spelling, so string equality is number equality and the existing duplicate check needs no numeric conversion.
- No upper bound: no ceiling at 99, 999 or any other width. No `int()` or `float()` conversion of the suffix.
- No ordering, contiguity or sequence rule is introduced. IDs are never sorted for validation.
- The earlier-part change ID `C-7x-nn` and every record (`HDP-Rnnn`) and group (`HDP-Gnn`) format are **unchanged** (not authorized).

### X3. Acceptance and rejection matrix (self-test `repair7 G…` controls)

Each case renames one existing synthetic row (`XD-7a-01` in the K1b.7a and K1b.7b artifacts for part-a forms; `XD-7b-01`, the recorded row, for part-b forms) in the fixture of lifecycle state 21 (K1b.7a accepted, K1b.7b in review). An accepted ID gives 0 errors and `--next` "review K1b.7b". A rejected ID gives the error `xd: <id> has a malformed id or originating part '<From part>'` (substring match).

| Accepted | Rejected |
|---|---|
| `XD-7a-01`, `XD-7a-09`, `XD-7a-10`, `XD-7a-99`, `XD-7b-100`, `XD-7b-197`, `XD-7c-999`, `XD-7d-1000`, `XD-7e-10001` (the c/d/e forms in their own parts' tables, X5) | `XD-7a-00`, `XD-7a-0`, `XD-7a-1`, `XD-7a-001`, `XD-7a-010`, `XD-7a-099`, `XD-7b-0100`, `XD-7b-000197`, `XD-7b--100`, `XD-7b-+100`, `XD-7b-100.0`, `XD-7b-1e2`, `XD-7f-100`, `XD-7B-100` |
| | non-ASCII digits: `XD-7b-١٠٠` (Arabic-Indic), `XD-7b-１００` (fullwidth), `XD-7b-१००` (Devanagari); mixed `XD-7b-1٠0`, `XD-7b-10０` |
| | whitespace inside the code span: `` ` XD-7b-100` ``, `` `XD-7b-100 ` `` (the cell is stripped outside the backticks, as before) |
| | empty suffix `XD-7b-`; embedded separators and extra suffixes `XD-7b-1-00`, `XD-7b-100-1`, `XD-7b-100a`, `XD-7b-1_00`, `XD7b-100` |
| | wrong originating part: `XD-7c-100` and `XD-7a-100` in a `From part` `K1b.7b` row |

### X4. Compatibility and semantics (self-test `repair7 P…` and `repair7 N…` controls)

| Control | Fixture | Expected |
|---|---|---|
| P01 | state 21, `XD-7b-01` → `XD-7b-100` | 0 errors; `--partial K1b.7b` passes (extent 550) |
| P02 | state 21, `XD-7b-01` → `XD-7b-10001` | 0 errors |
| P03 | state 25 (7a–7d accepted, 7e in review): `XD-7b-01` → `XD-7b-100` in 7b–7e, `XD-7d-01` → `XD-7d-1000` in 7d–7e, beside two-digit `XD-7a-01`/`XD-7a-02` | 0 errors; `--next` "review K1b.7e" (mixed widths carried forward across four parts) |
| P04 | state 3c (7c submits declared changes C-7c-01/02 bound to `XD-7a-01`): `XD-7a-01` → `XD-7a-100` in every table and in both change rows' XD cell | 0 errors (earlier-part change resolved through a three-digit ledger ID; K1b.7a digest unchanged) |
| P05 | state 0 (7a in review): forward citation `XD-7a-02` → `XD-7a-102`, open | 0 errors; `--partial K1b.7a` passes (the one excused E-EXCLUDED still matched) |
| P06 | state 21: `XD-7a-02` → `XD-7a-102`, citation-verified | 0 errors |
| P07 | state 21: new row `XD-7b-150` `reading-dependent` with a rationale | 0 errors |
| P08 | state 21: unsupported rows `XD-7b-09`, `-10`, `-99`, `-100`, `-101`, `-999`, `-1000`, `-10001` beside `XD-7b-01` | 0 errors (all widths in one table) |
| P09 | state 21: K1b.7a table gains `XD-7a-03`…`XD-7a-31` (unsupported), carried into K1b.7b, which adds `XD-7b-02`…`XD-7b-197` (unsupported): 31 inherited + 197 new = 228 rows | 0 errors |
| N01 | P01 plus a second row `XD-7b-100` | `dependency ID XD-7b-100 appears 2 times` |
| N02 | P01 plus `XD-7b-101` recording the same triple | `['XD-7b-100', 'XD-7b-101'] record the same relation HDP-R230 depends-on HDP-R001` |
| N03 | P01 plus an alias row `XD-7b-0100` | `XD-7b-0100 has a malformed id` |
| N04 | P03 with `XD-7b-100` dropped from K1b.7d | `['XD-7b-100'] in artifacts/K1b/K1b.7c.md are missing from artifacts/K1b/K1b.7d.md` |
| N05 | P03 with `XD-7b-100`'s Evidence changed in 7c–7e | `XD-7b-100 changes its identity field 'Evidence'` |
| N06 | P01 with R230's relation to R001 removed after the digest | `XD-7b-100 is recorded but HDP-R230 has no depends-on relation to HDP-R001` |
| N07 | P01 with the `XD-7b-100` row dropped | `cross-part relation HDP-R230 depends-on HDP-R001 (K1b.7b -> K1b.7a) has no recorded row` |
| N08 | P04 with both change rows citing `XD-7a-101` (absent) | `C-7c-01: XD-7a-101 is not a recorded relation obligation` |
| N09 | P09 with one row renamed `XD-7b-0150` | `XD-7b-0150 has a malformed id` |
| N10 | P09 with `XD-7b-150` duplicated | `dependency ID XD-7b-150 appears 2 times` |
| N11 | state 0: forward citation `XD-7a-02` → `XD-7b-102` (From part K1b.7a) | `XD-7b-102 has a malformed id or originating part 'K1b.7a'` |

Every existing self-test control, lifecycle state and sequence keeps its expected outcome unchanged; no assertion is removed or weakened. Expected totals: the 443 existing self-test controls plus the new `repair7` controls; `--lifecycle` 27/27.

### X5. Carry-forward, duplicates, aliases and lifecycle (expected behaviour)

- Carry-forward identity is keyed by the exact ID string, as before. Because each number has one spelling, an alias (`XD-7b-0100` for `XD-7b-100`) can never satisfy carry-forward or escape the duplicate check: it is rejected as malformed, and the canonical row it shadows still has to be present.
- Duplicates stay counted per table (never hidden by a set). Duplicate recorded triples stay rejected whatever the IDs' widths.
- `XD-7c-999`, `XD-7d-1000` and `XD-7e-10001` are exercised in their own parts' tables by the scale runs (X8), where each part adds rows.
- Lifecycle: no state, transition, dispatch or gate changes. PLAN stays reopened until independent re-acceptance; K1b.7b stays changes-requested; nothing is claimable during the repair (`--next` "continue PLAN" while claimed, "review PLAN" after submission).

### X6. Fault-injection plan (`K1b/repair7/faults.py`)

Each fault patches an isolated temporary copy of `check-batches.py` (composition/ and corpus/ copied). Then the named control runs alone through `--self-test <name>`. A fault counts as detected only if the run exits 1, the intended control prints `FAIL`, and no traceback, syntax error or fixture-setup failure occurs. The unpatched copy must pass the same control (positive control before and after). Runs under `-I` and `-I -O`.

| Fault | Mutation | Intended failing control |
|---|---|---|
| F01 | restore `XD-7[a-e]-\d{2}` | P01 |
| F02 | accept `00` | G rejects `XD-7a-00` |
| F03 | accept `001` | G rejects `XD-7a-001` |
| F04 | accept `0100` | G rejects `XD-7b-0100` |
| F05 | Unicode decimal digits (`\d` classes) | G rejects `XD-7b-١٠٠` |
| F06 | mixed digits (ASCII first digit, `\d` after) | G rejects `XD-7b-1٠0` |
| F07 | originating part not compared | G rejects `XD-7c-100` in a K1b.7b row |
| F08 | duplicate IDs ignored | N01 |
| F09 | an inherited row may disappear | N04 |
| F10 | identity fields not compared | N05 |
| F11 | recorded triple not required in the file | N06 |
| F12 | cross-part relation without a row not reported | N07 |
| F13 | duplicate recorded triples accepted | N02 |
| F14 | a change row citing a three-digit XD ID not resolved | P04 |

### X7. Scope and protected inputs (expected)

- `--scope PLAN d1893cf1724d554aa3b7fee631fe5fff3a849e3f HEAD`: 0 errors. Files changed: `K1b/README.md` (§8.1.4 ID rule; §8.1.3 format-limits sentence), `K1b/check-batches.py` (the ID test and the new controls), `K1b/TRACKER.md` (PLAN row, log), `K1b/repair7/` (reproduction, fault and capacity scripts), this file, and `DECISIONS.md` (D-K1b-3, and any capacity decision raised by X9).
- Byte-identical to the pre-claim SHA: the method-lock files, `artifacts/K1`, `artifacts/K1a`, every records file, `artifacts/K1b/K1b.*.md` (K1b.7a and K1b.7b included), every review, the corpus, `CASES.md`, the parent `TRACKER.md`, `K1b/repair4`, `K1b/repair5`, the prompts, EXECUTE, REVIEW and ARTIFACT-TEMPLATE (their `XD-7x-01`/`-02` examples remain valid; `XD-7y-nn` there is a placeholder, and the definition is in README §8.1.4).
- K1b.7a digest stays `db3a7cae…`. All 31 `XD-7a-01`…`XD-7a-31` rows stay byte-identical in the K1b.7a and K1b.7b artifacts. On the real pack: `check-batches.py` 0 errors, and `--partial K1b.7b` exactly the two coverage errors of X1. The reviewer's 197-row control gives those two errors and no `xd:` error.

### X8. Ledger scale (observation, not an acceptance requirement)

`K1b/repair7/scale.py` builds disposable fixtures with the checker's own builders. They add synthetic records (the existing neutral planning-test record) and real `depends-on` relations, so recorded rows are matched against the file. Expected for clean ledgers of 99, 100, 199 (197 new + 2), 228, 500, 1000 and 2000 rows, including a multi-part ledger carried through K1b.7b–7e with every part adding rows (`XD-7c-999`, `XD-7d-1000` and `XD-7e-10001` among them): 0 errors. With one injected fault each (duplicate ID, duplicate triple, malformed alias, dropped carried row, changed identity), exactly that fault's message, and none from a clean neighbour. Runtime and peak memory (`tracemalloc`) are reported as observations.

### X9. Capacity assessment method (analytical)

- Record IDs, per part: the allocated block, IDs consumed historically (every ID ever committed), retired IDs (consumed, now absent), the high-water mark, never-assigned interior positions, and **IDs available under the current rules**. Under the current rules, fresh IDs only, no reuse, IDs increasing in file order (`check-records.py` E-ID) and renumbering inside the own block, availability is block end − high-water mark. A never-assigned interior position serves only an insertion at exactly that point.
- Repair cost model (simulation): inserting m records after position k of n consecutively numbered records consumes (n − k) + m fresh IDs; a withdrawal consumes none.
- Measured inputs: K1b.7a at `9159697`, `f7815a7b` and `635fa049`; the accepted earlier files; the K1b.7b expectations counts (108 records, 21 groups, as a draft). Projections use the D-K1b-2 assessment (records per content line 0.50–0.65) and the K1b.7b draft density, and are labelled as projections.
- Groups: the high-water mark, retired IDs and density per record from the accepted files, projected cumulatively against `HDP-G99`.
- Ledger: an analytical bound per part (the new grammar has no ceiling) plus the X8 observations.
- Options A–D (request §10) with their effects; the smallest sufficient change identified; no option implemented. A likely near-term exhaustion is raised as a pending owner decision under DECISIONS §4.

### X10. Results: implementation (after the expectations commit `9a526832`)

| File | Change |
|---|---|
| `K1b/check-batches.py` | `XD_ID = re.compile(r"XD-7([a-e])-(?:0[1-9]|[1-9][0-9]+)")`, used with `fullmatch` in the ledger loop; the originating part is compared as `"K1b.7" + m.group(1)` (it was `xid[3:5]`). Nothing else in the checking path changed. Test code: `xd_unsup`, `xd_rows`, `repair7_controls()` (58 controls); `run_repair4` takes a label so the new controls print as `repair7 …`; one line wires them into `_self_test` after the Repair 5 suites |
| `K1b/README.md` | §8.1.4 **IDs**: the canonical grammar, no upper bound, no ordering rule, the existing 31 IDs canonical and unchanged; §8.1.3 **Format limits**: one sentence saying ledger IDs have no format limit since repair 7 |
| `K1b/repair7/` | `reproduce-blocker.py`, `dup-rows.py` (X1); `faults.py` and its output `faults.txt` (X6); `scale.py` and `scale.txt` (X8); `capacity.py` and `capacity.txt` (X9) |
| `DECISIONS.md` §4 | D-K1b-3 (approved, verbatim) at the expectations commit; D-K1b-4 (pending, X15) |
| `K1b/TRACKER.md` | PLAN row and dated log only |

**Audit of every place the ID format is assumed.** Each place below was checked, and only the first two changed.
- **Changed:** `check-batches.py` line 967 (the only ledger-ID test) and README §8.1.4.
- **Unchanged, with the reason:**
  - The ledger parser (`ledger_rows`, `code`): it still strips outer whitespace, then backticks, so whitespace inside a code span stays in the value and is rejected.
  - Duplicate detection (exact strings, counted per table): with one spelling per number, string equality is number equality.
  - Carry-forward identity and anchors: keyed by the exact ID string.
  - Earlier-part change binding (`current.get(c["XD"])`): any canonical ID resolves (P04), and an absent one is reported (N08).
  - Forward citations: keyed by row, not by ID width (P05, P06, N11).
  - Later-reference updates: they carry record IDs, not XD IDs.
  - Lifecycle, sequence, e2e and Repair 4/5 fixtures: they use `XD-7a-01`, `-02`, `XD-7b-01`, `XD-7c-01`, `XD-7d-01`, all still canonical.
  - `sorted()` of IDs appears only in error-message text, never in validation.
  - ARTIFACT-TEMPLATE, EXECUTE, REVIEW and the prompts: they define no grammar. Their `XD-7x-01`/`-02` examples stay valid, and `XD-7y-nn` in the template is a placeholder.
- **Not changed and not authorized:** the earlier-part change ID `C-7x-nn` (`\d{2}`, line 1006) keeps the old grammar, which also admits `00` and non-ASCII digits (X15).

### X11. Results: boundaries, compatibility and semantics

`--self-test repair7`: **58/58**, every outcome as pre-committed in X3–X4. The groups:
- G accepts: 9 IDs (`XD-7a-01`, `-09`, `-10`, `-99`, `XD-7b-100`, `-197`, `XD-7c-999`, `XD-7d-1000`, `XD-7e-10001`).
- G rejects: 29 IDs, every rejected form in X3, each with `xd: <id> has a malformed id or originating part '<part>'`.
- P01–P09 (P01 and P05 also pass `--partial` with extents 550 and 382).
- N01–N11, each with its exact message.

Whole suite: **501/501** (`-I`), the 443 earlier controls unchanged plus 58. No earlier control, assertion or expected message was changed or removed.

Real pack after the change:
- `check-batches.py`: 0 errors. `--next`: "continue PLAN (active claim)".
- `--digest K1b.7a`: `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`.
- `--partial K1b.7b`: exactly the two coverage errors of X1, and no `xd:` error.
- The reviewer's 197-row temporary copy (X1), rerun with the repaired checker, gives the same two coverage errors and **no** malformed-ID error. The original identifier failure is gone, and no other diagnostic changed.

### X12. Results: fault injection

`python3 -I K1b/repair7/faults.py docs/superpowers/records/pathway-language`: **28/28** runs (14 faults × `-I` and `-I -O`). Each fault was detected by its intended control's own assertion (exit 1, a `FAIL: <control> ` line), with no crash line. The same control passed on the unpatched copy both before and after. Full output: `K1b/repair7/faults.txt`.

| Fault | Intended control | Failure observed |
|---|---|---|
| F01 two-digit grammar | P01 | `xd: XD-7b-100 has a malformed id` |
| F02 `00` / F03 `001` / F04 `0100` | G rejects `XD-7a-00` / `XD-7a-001` / `XD-7b-0100` | expected malformed-ID error, got none |
| F05 Unicode digits / F06 mixed digits | G rejects `XD-7b-١٠٠` / `XD-7b-1٠0` | the same |
| F07 originating part not compared | G rejects `XD-7c-100` in a K1b.7b row | the same |
| F08 duplicate IDs ignored | N01 | `appears 2 times` missing |
| F09 inherited row may disappear | N04 | carry-forward error missing |
| F10 identity not compared | N05 | identity error missing |
| F11 triple not required | N06 | `is recorded but … has no depends-on` missing (only the unrelated `preserve:` remained, which the control does not credit) |
| F12 omitted relation not reported | N07 | `has no recorded row` missing |
| F13 duplicate triples accepted | N02 | `record the same relation` missing |
| F14 three-digit XD in a change row not resolved | P04 | `C-7c-01: XD-7a-100 is not a recorded relation obligation` |

### X13. Results: ledger scale (observation)

`python3 -I K1b/repair7/scale.py`, output `K1b/repair7/scale.txt`. Every recorded row is matched against a real relation in the synthetic file. Times are for one `check()` call; peak is Python `tracemalloc` (the accepted checker's subprocess is not included).

| Ledger | Recorded | Errors | Time | Peak |
|---|---|---|---|---|
| K1b.7b table 99 rows (+2 in K1b.7a) | 76 | 0 | 0.13 s | 1.2 MiB |
| 100 | 77 | 0 | 0.13 s | 1.2 MiB |
| 199 (197 new + 2 inherited) | 154 | 0 | 0.16 s | 1.6 MiB |
| 228 | 177 | 0 | 0.17 s | 1.7 MiB |
| 500 | 390 | 0 | 0.24 s | 2.6 MiB |
| 1000 | 780 | 0 | 0.31 s | 3.9 MiB |
| 2000 | 1562 | 0 | 0.51 s | 7.1 MiB |
| multi-part, K1b.7b–7e (228 carried through 7e; 7c +400 incl. `XD-7c-999`; 7d +700 incl. `XD-7d-1000`; 7e +200 incl. `XD-7e-10001`), 3714 rows in all tables | 177 | 0 | 0.91 s | 9.9 MiB |

Faults on the 1000-row and multi-part ledgers each gave exactly the expected messages and nothing from clean rows:
- duplicate ID;
- duplicate recorded triple;
- malformed alias;
- a recorded row retargeted, which gives its two messages: the mismatch, and the omitted relation;
- a carried row dropped from 7d;
- a carried identity changed in 7d.

Growth is roughly linear in this range, and the per-table `count()` loops are quadratic in principle. This is a scalability observation, not an acceptance requirement.

### X14. Results: identifier capacity (analytical; `K1b/repair7/capacity.py`, output `capacity.txt`)

Labels: **M** measured from the repository; **S** simulated with the repair cost model of X9; **P** projected. Projections use records per "other content" line, the basis of the D-K1b-2 assessment (K1b.7 artifact §2.3): low 0.50 and mid 0.65 (the calibration), high 0.956 (the K1b.7b draft, 108/113). Projections are estimates, not certainty.

**Record IDs.** The parts ledger agrees with the request figures (M):

| Part | Lines | Projected records (D-K1b-2) | Block | Slots | Active / projected | Highest used / projected | Retired | Never-assigned interior | Available under current rules | Risk | Recommended action |
|---|---|---|---|---|---|---|---|---|---|---|---|
| K1b.7a | 1–382 | 123–160 | R001–R229 | 229 | 85 active (M) | R184 (M) | 90: R004–R093 (M) | 9: R122, R125–R127, R175–R177, R179, R180 (M) | 45: R185–R229 | moderate: an early insertion in a repair needs up to 85 fresh IDs | none now; covered by D-K1b-4 |
| K1b.7b | 383–550 | 56–73 | R230–R339 | 110 | 108 draft (P, not accepted) | R337 (P) | 0 | 0 | 2 | **high**: any insertion before the last record overflows (S) | decide D-K1b-4 before K1b.7b resumes |
| K1b.7c | 551–983 | 148–192 | R340–R609 | 270 | 148 / 193 / 283 (P) | R487 / R532 / R622 (P) | 0 | 0 | 122 / 77 / **−13** | high: the high scenario overflows at first extraction; mid overflows on one mid-block insertion (S) | D-K1b-4 |
| K1b.7d | 984–1428 | 174–226 | R610–R919 | 310 | 175 / 227 / 334 (P) | R784 / R836 / R943 (P) | 0 | 0 | 135 / 83 / **−24** | high: as K1b.7c | D-K1b-4 |
| K1b.7e | 1429–1678 | 33–42 | R920–R999 | 80 | 33 / 43 / 64 (P) | R952 / R962 / R983 (P) | 0 | 0 | 47 / 37 / 16 | moderate: mid overflows on an insertion at 20% (S) | D-K1b-4 |

Distinctions for K1b.7a (M):
- 85 active records;
- 175 IDs consumed historically: R001–R093 at `9159697`, then R094–R184 less the nine never-assigned positions at `f7815a7b`, unchanged at `635fa049`;
- 90 retired;
- high-water R184;
- 45 IDs available above it.

The nine interior positions serve only an insertion at exactly that point, because `check-records.py` E-ID requires IDs to increase in file order and README §8.1.3 forbids reuse. Remaining capacity is therefore block end minus high-water, not slots minus active records.

**K1b.7a repair history (M).** It was submitted with 93 records (R001–R093, 16 groups). Repair 1 withdrew 9 records and added 1 new record (R094, line 15). Because R094 was inserted after R003, the 81 surviving records after it were renumbered to fresh IDs (R095–R184, with the nine withdrawn records' places left unassigned), and R004–R093 were retired. The crosswalk is K1b.7a §17.6. That gives 85 active, 91 fresh IDs for one repair (0.98 × the initial count) and 45 left. Groups went from 16 to 14 active (G07 and G14 retired), with high-water G16. Repair 2 changed the verifier only. This is the "early insertion" pattern below, and it is common: 4 of the 7 accepted files renumbered, ending at 1.43–2.16 × their active count (GDM 1.43, UTSURG 1.48, THY 1.95, HDP 2.16; M).

**Repair simulations (S).** "fits, k left" or "overflow +k":

| Scenario | K1b.7b (108) | K1b.7c low / mid / high | K1b.7d low / mid / high | K1b.7e low / mid / high |
|---|---|---|---|---|
| original extraction | 2 left | 122 / 77 / **+13** | 135 / 83 / **+24** | 47 / 37 / 16 |
| +1 record at the end | 1 left | 121 / 76 / +14 | 134 / 82 / +25 | 46 / 36 / 15 |
| +1 record in the middle | **+53** | 47 / **+21** / +156 | 46 / **+32** / +192 | 29 / 14 / **+17** |
| +3 records, first at 20% | **+88** | 0 / +81 / +243 | **+8** / +102 / +295 | 17 / **+1** / +39 |
| early insertion after record 3 (K1b.7a pattern) | **+104** | **+24** / +114 / +294 | **+38** / +142 / +356 | 16 / **+4** / +46 |
| K1b.7a-scale repair (0.98 n fresh) | **+104** | **+23** / +112 / +290 | **+37** / +140 / +351 | 14 / **+6** / +47 |

The K1b.7b draft's two spare IDs suffice only for an addition after its last record. Any insertion or split anywhere else, as in the K1b.7a, K1b.2, K1b.6 and K1b.1 repairs, overflows the block and forces a blocked submission. Across K1b.7b–7e the projected initial demand is 464 / 571 / 789 IDs against the 770 in R230–R999 (P), so even reallocating every unexecuted ID cannot absorb the high scenario or a K1b.7a-scale repair in K1b.7c or K1b.7d.

**Group IDs.** Measured high-water: G16 after K1b.7a, G37 after the K1b.7b draft (21 groups, P). Measured density 0.15–0.23 groups per record (median 0.19). Projections pair low / mid / high records with 0.15 / 0.19 / 0.23 (P):

| Scenario | After K1b.7c | After K1b.7d | After K1b.7e | With K1b.7a's repair consumption (16 per 14) | G100 first needed |
|---|---|---|---|---|---|
| low | G60 | G87 | G92 | G100 | after repairs, late in the source |
| mid | G74 | **G118** | G127 | G140 | about 57% through K1b.7d (near line 1236, §7 postpartum) |
| high | **G103** | G180 | G195 | G218 | about 94% through K1b.7c (near line 957, §5) |

`HDP-G99` is likely to be inadequate. This rests on the measured densities and is not a certainty. Some HDP structures raise group demand: the large laboratory and monitoring lists of §3, the three escalation sequences of §4.3, the magnesium hold/stop and toxicity branches of §5, and the delivery-criteria lists and postpartum windows of §§6–7. The coding tables of §8 lower it. Reaching G100 is a method-limitation blocker (README §8.1.3, §7). It stops the part, reopens K1a, and pauses every batch until the method repair is accepted.

**Ledger IDs.** With repair 7 there is no format ceiling. Projected new rows, at 1.82 per record as in the K1b.7b draft (P): K1b.7c 270–517, K1b.7d 320–610, K1b.7e 61–117. That is up to about 1470 cumulative rows, inside the observed 2000-row and 3714-row scale runs (X13). The two-digit `C-7x-nn` change ID (not authorized here) holds 99 declared earlier-part changes per part. K1b.7a and K1b.7b needed 0, so the risk is low, but it is noted in D-K1b-4.

**Earliest plausible exhaustion.** In order of likelihood:
1. **Records, K1b.7b's first substantive repair.** Any record inserted or split before its last record overflows (+53 to +104). Every batch so far needed at least one repair round. This is plausible in the next review cycle, not certain.
2. **Records, K1b.7c's first extraction** under the high density (+13).
3. **Groups, late in K1b.7c (high) or in K1b.7d (mid).**

### X15. Recovery options for other capacity risks (analysis; none implemented) and the decision raised

| | A. Keep blocks; act on overflow | B. Reallocate unexecuted blocks | C. Widen record and group formats (methodology) | D. Change allocation or repair strategy |
|---|---|---|---|---|
| Problem addressed | none in advance | K1b.7b's 2-ID headroom, by moving the unexecuted K1b.7c–7e blocks up | the R999 and G99 ceilings themselves | renumbering pressure (D1: sparse initial numbering; D2: allow a repair to renumber its part from the block start, reusing retired IDs) |
| Concrete proposal | as now | within R230–R999, e.g. 7b R230–R379 (150), 7c R380–R659 (280), 7d R660–R949 (290), 7e R950–R999 (50) | canonical `HDP-R` suffix `00[1-9]`, `0[1-9][0-9]` or `[1-9][0-9]{2,}` (R001–R999 unchanged, then R1000 upward) and `HDP-G` suffix `0[1-9]` or `[1-9][0-9]+` (G01–G99 unchanged, then G100 upward); with it the B allocation 7b R230–R599 (370), 7c R600–R1399 (800), 7d R1400–R2299 (900), 7e R2300–R2599 (300), R2600 upward unallocated | D1: number with gaps (e.g. every third ID); D2: dense renumbering with a crosswalk |
| Capacity before → after | 770 IDs for 7b–7e, G99 | 770 → 770, redistributed; G99 unchanged | 770 → 2370 allocated (each block ≥ 1.98 × its high projection, the K1b.7a consumption ratio); groups unbounded | D1: none gained (needs C's space); D2: consumption falls to the active count |
| Accepted records | none changed | none (K1b.7a block unchanged) | none: every accepted record and group ID already matches the canonical widened grammar (checked on all eight files) | D2 would let one ID name different records in different versions |
| Checks and digests | unchanged | parts ledger, prompts K1b.7b–7e and README §8.1.1 updated; digests unchanged (blocks are not in the digest) | `check-records.py` (ID and group patterns), schema text, K1a self-test fixtures, method-lock hashes; pack ID regexes in `check-batches.py` (`id_block`, identity, block tests) and fixtures. Digests unchanged **if** the `k1-records/3` and `PROTOCOL.md r3` labels stay. A label bump changes the document identity, so K1b.7a's digest would be re-recorded after an identity-only revalidation | README §8.1.3 renumbering rule; D2 weakens crosswalk and evidence traceability |
| Future repairs | each overflow is a blocked submission and a PLAN or K1a repair cycle, possibly after the extraction work is done (as for K1b.7b) | 7b gains 40 IDs, still short of an early-insertion repair (≈106); 7c gains 10 while 7d and 7e lose 20 and 30, and the high scenario still overflows 7c and 7d | absorbs a K1b.7a-scale repair in every part in the high scenario | D2: repairs fit if the block holds the active count plus insertions |
| Amendments | none | PLAN repair (block reallocation is outside D-K1b-3) | K1a methodology repair (README §7: K1a reopened, independently re-reviewed, lock updated) plus a PLAN repair | PLAN repair (D2) or C first (D1) |
| Migration | none | none (no records in 7b–7e) | none for records if labels stay; the K1a reviewer confirms that every accepted file still passes | D2: crosswalks for every repair |
| Risks | repeated mid-part stops; G100 reopens K1a mid-source | insufficient under the high scenario | a method change, so K1b pauses while K1a is under repair; regex errors are mitigated by rerunning all eight files and the K1a self-test | D2: ID ambiguity across versions; D1 alone infeasible within R999 |
| Owner decision | yes (implicit default) | yes | yes | yes |

**Smallest sufficient change.**
- B alone cannot meet the high projection (789 > 770) or a K1b.7a-scale repair in K1b.7c or K1b.7d.
- D does not add space.
- G99 needs C under the mid or high projection.
- The smallest change that removes all three risks is **C with the B allocation**, decided once, before K1b.7b resumes. Block reallocation is cheapest while K1b.7b–7e have no records, and K1b.7b's block can grow only while K1b.7c's is empty.
- If the owner prefers to defer the methodology question, the minimal interim step is B alone. It buys K1b.7b about 40 IDs and leaves G99 and the high scenario open.

Raised as **D-K1b-4 (pending)** in DECISIONS §4. It blocks nothing now. If it is not decided, K1b.7b resumes under the current blocks (option A), and any overflow follows README §8.1.3. Nothing in this table is implemented. No unused ID of the accepted K1b.7a block is treated as available for reassignment.

### X16. Deviations from the expectations (X1–X9, unchanged)

1. **Extra coverage.** X3 put the accepted `XD-7c-999`, `XD-7d-1000` and `XD-7e-10001` in the scale runs only. They are also self-test controls (`G accepts …`, state 25). The scale runs include them as predicted.
2. **Totals.** X4 gave "443 + the new controls". The figure is 501 = 443 + 58.
3. **Fault script.** The first `faults.py` run reported 12/28: its outcome matcher required `<control> -> ` exactly, so controls with descriptive names (P01, N01, …) never matched. This was a defect in the script, not the checker. The fix matches `<control> ` (name then a space, so `XD-7a-00` cannot match `XD-7a-001`). No fault or control changed. Result: 28/28.
4. **Scale fixtures.** The first trial placed the extra synthetic records on one source line, and the accepted checker correctly reported `E-DUPCITE`. The fixture now gives each record its own non-blank line. Two fault cases expect two messages, each caused by the fault: a retargeted recorded row also leaves its relation without a row; the identity change is applied in 7d only, so it is reported once. X8 said "exactly that fault's message"; the observed messages are exactly the fault's.
5. **Files.** Besides X7's list, `K1b/repair7/faults.txt`, `scale.txt` and `capacity.txt` record outputs, and DECISIONS also gains D-K1b-4.

### X17. Verification

Run on a clean clone of candidate `0a856772fb6039cf0c308eeaa5bedbb4461ba176`, which differs from the submission only in this section, X18–X19 and the tracker PLAN row and log:

| Check | Result |
|---|---|
| `check-batches.py`; `--next` | 0 errors; "continue PLAN (active claim)" (candidate), "review PLAN" (submission) |
| `check-batches.py --self-test` (`-I`; also `-I -O` on the identical worktree checker) | 501/501 (443 + 58 `repair7`); 501/501 |
| `check-batches.py --lifecycle` states | 27/27. Each state ran in its own process through the unchanged `lifecycle_run`, five at a time, with the nested self-test at 485 controls (427 + 58) |
| `--scope PLAN d1893cf1724d554aa3b7fee631fe5fff3a849e3f <commit>` | 0 errors, 13 files (candidate); rerun on the submission |
| `--digest K1b.7a` | `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`, unchanged |
| `--partial K1b.7b` | exit 1, exactly the two coverage errors of X1 (no records; coverage ends at 382); no `xd:` error |
| reviewer's 197-row control | original checker: 2 + 98 malformed IDs; repaired: the same 2 only |
| `K1b/repair7/faults.py` | 28/28 |
| `K1b/repair7/scale.py` | all observations as expected (timings within 0.15 s of X13) |
| `K1b/repair7/reproduce-blocker.py`; `capacity.py` | X1 figures; output byte-identical to `capacity.txt` |
| `check-pack.py`; `--self-test` | 0 errors; all controls passed |
| `check-records.py --corpus-hashes`; `--self-test`; the seven accepted files | pass; 180/180; each pass. The HDP file fails only its expected E-COVER at 382, the K1b.7a partial state |
| K1a `semantic-controls`, `faults`, `uti-recovery`, `logic_oracle`, `oracle-faults` | each exit 0 (worktree, byte-identical K1a files). `compat.py` 7/10 and `compat-controls.py` 16/17 (control 1) with the `33036ef9` base checker: the known historical discrepancy, unchanged |
| `check-protected.js` | 450 protected files, 0 problems |
| `ppl-whitespace.sh` (from the repository root); `git diff --check d1893cf1 HEAD` | PASS; clean |
| byte identity against the pre-claim SHA | `git diff` empty for `artifacts/K1`, `artifacts/K1a`, `artifacts/K1b/K1b.7.md`, `K1b.7a.md`, `K1b.7b.md`, `reviews/`, the corpus, `CASES.md`, the parent `TRACKER.md`, `SPEC.md`, the top-level `README`, `EXECUTE` and `REVIEW`, `K1b/repair4`, `K1b/repair5`, `K1b/prompts`, `K1b/EXECUTE.md`, `K1b/REVIEW.md`, `K1b/ARTIFACT-TEMPLATE.md` and `libs/`. The 31 `XD-7a-01`…`XD-7a-31` rows are identical in both part artifacts. The only `*.py` change outside `K1b/repair7/` is `check-batches.py` |

State checks on the real pack:
- PLAN is in-review with `reopened` kept.
- K1b.7a is accepted (provisional), and K1b.7b is changes-requested with its confirmed blocker and evidence unchanged.
- K1b.7 is `subdivided`, K1b.7c–e and K1b.8 are queued, and K1c is queued at top level.
- No accepted batch is invalidated, and no extraction action is eligible.

### X18. Limitations, assumptions and items for independent review

1. **Not authorized, so not changed:** the `C-7x-nn` change-ID grammar (two digits; it admits `00` and non-ASCII digits), and every record- and group-ID rule. The C-ID question is in D-K1b-4.
2. **Capacity figures.** Each figure is labelled measured, simulated or projected (X14). The high scenario assumes K1b.7b's draft density, which is not an accepted extraction. The repair model assumes insertions renumber the tail (E-ID plus no reuse) and ignores never-assigned interior positions, which help only exact-position insertions. Group projections pair record and group densities. *Challenge:* whether the high scenario is a reasonable planning case.
3. **Scale timings** come from one machine and are observations only. Peak memory excludes the accepted checker's subprocess.
4. **The lifecycle ran state by state in parallel processes**, not as one serial `--lifecycle` command; the code path is the unchanged `lifecycle_run`, as in Repair 6. `-I -O` self-test and K1a controls ran on the worktree with byte-identical files.
5. **D-K1b-4** is raised as a non-blocking pending decision. *Judgment to challenge:* whether the reviewer considers the K1b.7b repair-headroom risk near-term enough to require the decision before K1b.7b resumes, rather than recommending it.
6. **No self-acceptance.** K1b.7b is unchanged and was not resumed.

### X19. Re-review handoff

> Re-review K1b PLAN repair 7 (owner-approved R1, D-K1b-3) under composition/K1b/REVIEW.md §6 and README §8.1.4. Target: the submission commit on feat/ppl-composition-workstream; pre-claim d1893cf1724d554aa3b7fee631fe5fff3a849e3f, claim cdd56658, expectations 9a526832 (X1–X9, unchanged), candidate 0a856772. Check:
> - the X3 grammar against the request's examples, with `--self-test repair7` (58) and `K1b/repair7/faults.py` (28/28);
> - that only the ledger-ID test changed in the checking path, and every existing ID is byte-identical;
> - the X1 reproduction, X14 capacity figures and X15 options (`capacity.py`);
> - `--scope PLAN <base> <target>`.
>
> Decide whether D-K1b-4 must precede K1b.7b's resumption. On re-acceptance, name any invalidated accepted batch (none is expected), and leave K1b.7b changes-requested so dispatch gives "repair K1b.7b". Append the verdict to reviews/K1b/PLAN.md.

## Repair 8 — 2026-12-22 (D-K1b-4 items 6–7: widened allocations and identifier consumers)

Owner decision [D-K1b-4](../../DECISIONS.md#4-raised-decisions) Option C (approved 2026-12-22) has two parts. Items 1–5 are the K1a identifier amendment, accepted at `5c7f4209` with the method lock updated. Items 6–7 are this planning repair, opened by the [reopening](../../reviews/K1b/PLAN.md) at `0f014d47`. Pre-claim head: `0f014d475afd0361b4bf4afc96f6db0a3db0a249`. Claim: `0e7f4f08`. Expectations: `4aac8c3f` ([`K1b/repair8/EXPECTATIONS.md`](../../K1b/repair8/EXPECTATIONS.md), unchanged since). No extraction was performed, and K1b.7b was not resumed.

### Y1. Reproduction of the fixed-width limits (before any change)

[`K1b/repair8/reproduce-limits.py`](../../K1b/repair8/reproduce-limits.py) runs the pre-claim checker, taken from git at `0f014d47`, on a disposable copy. Its output is [`reproduce-limits.txt`](../../K1b/repair8/reproduce-limits.txt):

| # | Limit | Observation on the base checker |
|---|---|---|
| L1 | ledger block parser `R(\d{3})` (base line 187) | `HDP-R600–HDP-R1399`, `HDP-R1400–HDP-R2299` and `HDP-R2300–HDP-R2599` parse as `None`. `HDP-R230–HDP-R599` parses |
| L2 | the real checker on the approved ledger and prompts | 3 errors: `parts: K1b.7c/7d/7e record block … is malformed, has the wrong prefix or does not follow the previous block` |
| L3 | records-file identity `-R\d{3}` / `-G\d{2}` (base 899, 906) | rejects R1000, R1100, R2599 and G100. Accepts **R000**, **G00** and Arabic-Indic digits (latent; no such ID exists in any file) |
| L4 | block membership and part ownership (base 920, 952, 1184) | `part_of_id` returns `None` for R600, R1000, R1100 and R2300. A widened ID was simply not matched, so the block check was skipped for it |
| L5 | change ID `C-7x-\d{2}` (base 1010) | rejects C-7c-100 and C-7c-1000. Accepts **C-7c-00** and non-ASCII digits (as D-K1b-4 recorded) |
| L6 | fixture builder `f"{lo:03d}"` (base 1374–1378) | lifecycle fixture 21 fails on the widened ledger |
| L7 | plain string order | `['HDP-R1000', 'HDP-R230', 'HDP-R999']` |
| L8 | the accepted K1b.7a verifier `int(r["id"][-3:]) <= IDS` (3 occurrences in [`K1b.7a.md`](K1b.7a.md)) | counts HDP-R1100, HDP-R2001 and HDP-R1229 inside R001–R229 |

### Y2. Requirement-to-change mapping

| D-K1b-4 / reopening requirement | Change | Evidence |
|---|---|---|
| item 6: 7b R230–R599, 7c R600–R1399, 7d R1400–R2299, 7e R2300–R2599; R2600+ unallocated; 7a unchanged | four `Record IDs` cells of the parts ledger ([TRACKER](../../K1b/TRACKER.md#k1b7-parts)); prompt `Record IDs` fields and overflow lines of K1b.7b–7e; [K1b.7 prompt](../../K1b/prompts/K1b.7.md) table; README §8.1 table | `repair8 C01`; `unit owner …` (21); `resume-sim.py` |
| canonical widened record IDs (R1000+), aliases rejected | `REC_NUM`, `rec_key`, `in_block`; `id_block`; records-file identity; block membership; update membership; `part_of_id` | `unit record …` (50); P01–P10; N01–N05, N11 |
| canonical widened group IDs (G100+) | `GRP_NUM` in records-file identity | `unit group …` (19); P11, P11b; N06 |
| item 7: `C-7x-01`…`C-7x-99`, then `C-7x-100` upward, one spelling | `CHG_NUM` with the declaring part's letter | `unit change …` (23); P12 (4); N07 (4), N08 |
| numeric order by digit count, then digits; no `int()`, no slice | `id_key` (`(len, digits)`); `succ` for fixture numbering | `unit order`; `unit int-limit` (limit 640, 5,001 digits) |
| syntactically valid but outside block = allocation error | unchanged message `hdp: <id> lies in <part> but outside its record block`, now reached for widened IDs | N01–N04, N11 |
| test boundary references, change links, earlier-part protection, partial validation, consolidation, dispatch | new controls; existing controls with the moved fixture IDs | P09 (`--partial K1b.7c`), P10, P13, N09–N11; lifecycle 27; `resume-sim.py` |
| the approved allocation-cell amendment, with unauthorized edits still failing | planning scope: a row's `Lines` cell and any cell of a row with a region SHA-256 are frozen | `repair8 scope …` (6); F15, F16 |
| obsolete "G100 = method blocker" instructions | README §8.1.3 *Identifiers and capacity*; `Change` rule; §6.1 planning "Never"; [EXECUTE](../../K1b/EXECUTE.md) §9.7; stop conditions of the K1b.7a–7e prompts | text |
| historical K1b.7a verifier not copied | unchanged artifact; README §8.1.3 names the defect and the replacement (Y5) | L8; `unit owner HDP-R1100/R1229/R2001` |

### Y3. Identifier-consumer audit (complete)

The audit is a search of `K1b/` and `artifacts/K1b/` for `\d{`, `int(`, `[-3:]`, `:03d`, `:02d`, `R999`, `G99`, `C-7x-nn`, block literals, `sort`/`sorted` and `key=`, followed by a read of every hit. Line numbers are those at the base.

| Location (base) | Consumer | Assumption | Disposition |
|---|---|---|---|
| `check-batches.py` 187 `id_block` | allocation-table parsing | `R(\d{3})`, `int()` | canonical `REC_NUM`, returns `id_key` tuples |
| 690–696 `parts_shape` | block order and overlap | integers, `prev = 0` | tuple order, `prev = (0, "")`. Message unchanged |
| 899 | records-file record identity | `\d{3}` (admitted R000 and Unicode) | `REC_NUM`. The message keeps its prefix and adds the canonical-number clause |
| 906 | records-file group identity | `\d{2}` (admitted G00 and Unicode) | `GRP_NUM`. Message prefix kept |
| 920–921 | record inside its part's block | `\d{3}` + `int()`; widened IDs skipped | `rec_key`/`in_block` |
| 952–955 | later-reference update: retired old target in the repairing part's block | as above | `in_block` |
| 1010 (the reopening's "1006") | earlier-part change ID | `\d{2}` (admitted 00 and Unicode) | `CHG_NUM` with the declaring part's letter. Message names the grammar |
| 1157, 1183–1185 `part_of_id` | part ownership of a retired target (protected-region revalidation) | `\d{3}` + `int()` | `in_block` |
| 1374–1378 `synth_hdp` | synthetic fixture numbering | `lo:03d`, `lo + k` | the block's first digit string and `succ` |
| 1431–1434 `synth_hdp` | synthetic relations | literal `R610`, `R340` | the parts' computed first IDs |
| controls (73 literals) | synthetic record IDs of moved blocks | R340/341/610/611/612/919/920 | remapped to R600/601/1400/1401/1402/2299/2300. Control **labels** keep the historical IDs, because the repair 5 fault harness selects controls by label |
| 68 `XD_ID` | cross-part ledger IDs | none (Repair 7) | unchanged |
| 802 | accepted-checker diagnostics | `int()` on array indices and line numbers | not an ID. Unchanged |
| digest (`region`, `acceptance_digest`) | protected regions | selects by source lines and string record IDs | no width assumption. K1b.7a digest unchanged |
| cross-part joins (`current`, `recorded`, `edge_count`, `cw`) | XD ⇄ file | exact string equality | no width assumption. P10 and N10 exercise widened IDs |
| consolidation and K1b.8 gating | dispatch | none on IDs | lifecycle states 26–27; `resume-sim.py` |
| `sample` (`--part-sample`) | review sampling | shuffles positions, not IDs | none |
| README §8.1 table, §8.1.3 format limits and change rule; EXECUTE §9.7; prompts K1b.7, 7a–7e | instructions | "three digits", "`HDP-G100` stops with a method-limitation blocker", `C-7x-nn`, old blocks | rewritten |
| `ARTIFACT-TEMPLATE.md` (`C-7x-01`, `XD-7y-nn` example row) | example | example only | unchanged. The rule lives in README |
| `K1b/repair4`, `repair5`, `repair7` helpers | historical evidence | old fixture IDs in labels and texts | unchanged. Their campaigns still pass (Y8) |
| `artifacts/K1b/K1b.7a.md` verifier blocks (3 × `int(r["id"][-3:])`) | historical K1b.7a verification | last three digits | **unchanged** (accepted evidence). Not reusable: Y5 |
| `artifacts/K1b/K1b.7b.md` | frozen K1b.7b expectations and blocker | blocks `HDP-R230`–`HDP-R339` in prose; draft IDs R230–R337 | unchanged. Reconciliation is in Y9 |

No other fixed-width consumer exists in the K1b planning layer. The accepted checker (`check-records.py`, K1a §17) already uses the same grammar, and its E-ID file-order check uses `id_key`.

### Y4. Capacity (updated)

Blocks after this repair, with the D-K1b-2 projections and the Repair 7 X14 scenarios. P = projected; M = measured.

| Part | Block | Slots | Projected records low / mid / high (P) | Slack at first extraction, high (P) | K1b.7a-scale repair at high (needs about 0.98 n fresh IDs) |
|---|---|---|---|---|---|
| K1b.7a | R001–R229 | 229 | — (85 active, high-water R184, M) | 45 above the high-water mark (M) | unchanged |
| K1b.7b | R230–R599 | 370 | 108 draft (P) | 262 | fits (108 + 106 = 214 ≤ 370) |
| K1b.7c | R600–R1399 | 800 | 148 / 193 / 283 | 517 | fits (283 + 277 = 560) |
| K1b.7d | R1400–R2299 | 900 | 175 / 227 / 334 | 566 | fits (334 + 327 = 661) |
| K1b.7e | R2300–R2599 | 300 | 33 / 43 / 64 | 236 | fits (64 + 63 = 127) |

R2600 upward (unbounded) is held in reserve, owned by no part. Groups have no ceiling: the projected highest group is G218, from X14's high scenario with repairs. Change IDs have no ceiling, and neither do ledger IDs (Repair 7). Every Repair 7 X14 overflow scenario, including the K1b.7a-pattern early insertion at the high density, now fits.

### Y5. Replacement for the K1b.7a verifier's suffix slice

Never write `int(rid[-3:])` or `rid[-3:]` for an ID test in a later part's verifier. Use the checker's tested functions, or this equivalent (same grammar as K1a §17):

```python
REC_NUM = r"(?:00[1-9]|0[1-9][0-9]|[1-9][0-9]{2,})"
def rec_key(rid, prefix="HDP"):
    m = re.fullmatch(rf"{prefix}-R({REC_NUM})", rid) if isinstance(rid, str) else None
    return (len(m.group(1)), m.group(1)) if m else None          # None = not canonical: an error, never normalized
def in_block(lo, hi, rid):                                       # lo, hi: block ends, e.g. "HDP-R600", "HDP-R1399"
    k = rec_key(rid)
    return k is not None and rec_key(lo) <= k <= rec_key(hi)
```

It is tested as `check-batches.py` `rec_key`/`in_block` by `repair8 unit owner …` (HDP-R1100 → K1b.7c, HDP-R1229 → K1b.7c, HDP-R2001 → K1b.7d), `unit int-limit` and fault F12, which reintroduces the last-three-digits slice and is detected. The K1b.7a verifier blocks are accepted evidence for K1b.7a alone. That file contains no ID at or above R230, so the slice never misfired on accepted data. They remain unchanged.

### Y6. Expected and observed results

| Expectation (EXPECTATIONS.md) | Observed |
|---|---|
| A grammar | `unit record accepts` 20/20, `rejects` 30/30; `unit group` 8 + 11; `unit change` 8 + 15 |
| B order, no `int()`, no slice | `unit order` passes (10 seeded shuffles, groups, change IDs); `unit int-limit` passes under limit 640 |
| C allocation and ownership | C01 and C02 pass; 21 ownership units (14 owned, 7 none); 3 block parses, 7 block rejects |
| D P01–P13 | 17 positive pack controls pass (P11 has two variants, P12 four) |
| D N01–N12 | 27 negative pack controls pass with the expected message; N12b (gap) is valid as expected |
| D N13 | the existing `repair7 P09` (31 + 197 = 228 rows) passes unchanged |
| E compatibility | `compat.py` output byte-identical to `compat-base.txt` (Y8) |
| F scope | 6 scope controls pass; `--scope PLAN 0f014d47… HEAD` 0 errors |
| G faults | 20 faults × 2 interpreters = 40/40 detected (Y7) |
| H simulation | 21/21 checks pass (Y9) |

**Discrepancies from the frozen expectations.** None in an expected outcome. Implementation-level corrections made while writing controls:

1. Three of my first control drafts were wrong, not the checker:
   - `HPD-R100` was tested against the any-prefix `rec_key`. The pinned-prefix check is the one that rejects it, so the unit now passes the `HDP` prefix.
   - P10 renamed R1400 to R1999 without moving R1401, which breaks the accepted checker's file order. R1401 now becomes R2000.
   - N12b's gap fixture also needs the part prompt's `Record IDs` field changed.
2. F10's planned mutation `return digits` crashed the real-pack check before the control ran (a str/tuple comparison), which does not count as detection. The mutation is now `return (0, digits)`, which gives the same plain string order without a type error.
3. F18 and F19 named N12 controls whose labels contained the en dash, which `r8_label` escapes. N12 labels now use `..`.
4. Ownership units for R1229 and R2001 (expectation B, reproduced in L8) were added after the first full run. The repair 8 count is therefore 178, not 176.
5. **Lifecycle failure in the first candidate.** The clean-checkout `--lifecycle` of candidate `d30630ab` failed 27/27. In every state, the nested self-test failed only `repair8 C01` and `C02`. Those controls read the pack under test, which in `--lifecycle` is a generated fixture with its own ledger (no digest in states 1–10, a fixture digest from state 11). Candidate 2, `ad2f9ae9`, adds the fixture test that `partial_controls` already uses: accepted UTI/GERD records stub or absent. With it, C01/C02 report one "skipped" control in a fixture pack and still run in the real pack, which keeps the real-pack count at 679. No other lifecycle assertion failed in `d30630ab`. All results in Y7–Y8 are from a clean clone of `ad2f9ae9`.
6. **Repair 7 fault harness anchors.** The unchanged `K1b/repair7/faults.py` stops before injecting: "target occurs 2 times". `GRP_NUM` now spells the canonical group suffix that four of its mutation anchors searched for, so those anchors also match the new helper. [`K1b/repair8/repair7-faults-rerun.py`](../../K1b/repair8/repair7-faults-rerun.py) executes that harness unchanged, with only those four anchors qualified so each occurs once: F02 and F03 by the `XD-7([a-e])-` prefix, F04 and F06 by their `")` suffix. The mutations and expected detections are unchanged. The historical harness file is kept unchanged.

### Y7. Fault injection (`K1b/repair8/faults.py`, output `faults.txt`)

All 20 planned faults F01–F20 (EXPECTATIONS G) were detected under `-I` and `-I -O`: 40/40. Each failed its named control by that control's own assertion, with no traceback, syntax error or fixture-setup failure. The unpatched copy passed the same control before and after every fault.

| Fault | Intended control | Result |
|---|---|---|
| F01 three-digit ledger parser | unit block parses `HDP-R600–HDP-R1399` | detected |
| F02 R000 | unit record rejects HDP-R000 | detected |
| F03 R0999 | unit record rejects HDP-R0999 | detected |
| F04 Unicode digits | unit record rejects HDP-R١٢٣ | detected |
| F05 G00 | unit group rejects HDP-G00 | detected |
| F06 two-digit group identity | P11 | detected |
| F07 two-digit change ID | P12 C-7c-100 | detected |
| F08 C-7c-00 | unit change rejects C-7c-00 | detected |
| F09 change ID ignores part | N07 C-7d-100 | detected |
| F10 plain string order | unit order | detected |
| F11 `int()` comparison | unit int-limit | detected |
| F12 last-three-digit ownership | unit owner HDP-R1100 | detected |
| F13 block membership removed | N01 | detected |
| F14 three-digit record identity | P03 | detected |
| F15 frozen ledger-row scope rule removed | scope K1b.7a block | detected |
| F16 source-lines scope rule removed | scope Lines cell | detected |
| F17 update target by last three digits | N09 | detected |
| F18 overlap accepted | N12 overlap | detected |
| F19 alias block end accepted | N12 `HDP-R0600..` | detected |
| F20 duplicate change IDs accepted | N08 | detected |

### Y8. Compatibility and full verification

| Check | Result |
|---|---|
| `check-batches.py` (real pack) | 0 errors; `--next` `continue PLAN (active claim)` before submission, `review PLAN` after |
| `--self-test` | 679/679 under `python3 -I` and `-I -O` (501 pre-existing + 178 repair 8) |
| `--lifecycle` (27 states) | 27/27 under `-I` and `-I -O`; each state's nested self-test passes with 662 controls (generated fixture packs skip the real-pack-only controls, C01/C02 as one entry; Y6 discrepancy 5) |
| `--scope PLAN 0f014d475afd0361b4bf4afc96f6db0a3db0a249 <submission>` | 0 errors |
| K1b.7a digest | `--digest K1b.7a` `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e` (unchanged; ledger cell unchanged) |
| `compat.py` (corpus 10/10, pins 5/5, seven complete records files pass, HDP file only `E-COVER` at 382, `check-records --self-test` 198/198, K1a id-controls 140/140, check-batches, `--digest`/`--partial` K1b.7a and K1b.7b, check-pack) | byte-identical to [`compat-base.txt`](../../K1b/repair8/compat-base.txt) ([`compat-after.txt`](../../K1b/repair8/compat-after.txt)) |
| `--partial K1b.7b` | unchanged: the two coverage errors through line 550 (extraction ends at 382); not suppressed |
| prior fault campaigns | repair 4: 22/22; repair 5: 24/24; repair 7: 28/28 via [`repair7-faults-rerun.py`](../../K1b/repair8/repair7-faults-rerun.py) (output `repair7-faults-rerun.txt`; Y6 discrepancy 6) |
| `check-pack.py`, `--self-test` | 0 errors; self-test passes |
| K0 protected inputs | `check-protected.js --root`: 450 protected files, 0 problems |
| whitespace (`ppl-whitespace.sh`), `git diff --check` | PASS on all tracked files; `git diff --check 0f014d47… <submission>` clean |
| clean checkout of the candidate | every row of this table, plus `compat.py`, `reproduce-limits.py` (identical to `reproduce-limits.txt`) and `resume-sim.py`, rerun from a fresh clone of candidate 2 `ad2f9ae9839ad4aba257b5b59318ebeefc1ade8b` |
| environment | Python 3.12.3 (`int_info.default_max_str_digits` 4300, in force; no other Python installed); git 2.43.0; Node v20.20.0 (not used by these checks) |

The historical K1a compatibility limits (`artifacts/K1a/compat.py` 7/10, `compat-controls.py` 16/17, caused by later batches; K1a §12) are separate from this repair and were not rerun. They exercise only `check-records.py` and the records files. This repair changes neither, and all five pinned hashes match (`compat-after.txt`).

### Y9. Restart procedure for K1b.7b (after independent acceptance)

[`K1b/repair8/resume-sim.py`](../../K1b/repair8/resume-sim.py) (output `resume-sim.txt`) simulates the acceptance in a disposable copy only: 21/21 checks. It shows:
- `--next` = `repair K1b.7b`;
- `artifacts/K1b/K1b.7b.md` byte-identical (its `## Blocker` and expectation blocks present);
- the K1b.7b row still `changes-requested`;
- `--digest K1b.7a` unchanged;
- R230 and R599 → K1b.7b, the other blocks → 7c–7e, R2600 → none;
- claims of K1b.7c, 7d, 7e and K1b.8 rejected (`serial:`);
- a claim of K1b.7b valid;
- the real `reviews/` untouched.

The future K1b.7b repair agent:
1. Claims K1b.7b in repair mode (README §6 rule 10) after the reviewer's acceptance of PLAN.
2. Keeps every committed K1b.7b expectation (`0fadafb9`, artifact E.1–E.7) and the blocker section unchanged, as history.
3. Records one supplementary expectation, in its repair section and before extraction: the block is now `HDP-R230–HDP-R599` (370 IDs) per PLAN repair 8. The 108 draft IDs R230–R337 remain valid and in block, so no committed record expectation changes. The artifact's capacity observation ("110 IDs, 2 unused") is superseded by "370 IDs, 262 unused before any repair". The 161 cross-part relations and 228-row ledger are allowed by Repair 7 and unaffected.
4. Uses `rec_key`/`in_block` or Y5 for any ID test in its verifier, never the K1b.7a slice.
5. Does not reuse any retired K1b.7a ID, and keeps K1b.7a's region byte-identical, so its digest is unchanged.

### Y10. Limitations and items for independent review

1. **Gap rule unchanged.** The checker still accepts a gap between blocks, as before. The approved table is pinned by `repair8 C01`, not by a generic contiguity rule, because the decision authorized no new allocation policy. *Judgment to challenge:* whether a contiguity rule is wanted.
2. **Scope narrowing.** The new planning rule freezes `Lines` cells and rows that carry a region SHA-256, and it applies to every future PLAN repair. A later owner decision that moves a source boundary would need the reviewer to confirm a scope exception. *Judgment to challenge:* whether this is narrower than needed or too broad.
3. **Generic prefix in `rec_key`.** `rec_key` keeps the old `[A-Z0-9]+` prefix for ownership, as the base did. The pinned-prefix identity check rejects a wrong prefix separately.
4. **Group continuity** ("the next unused number") remains a README rule with no checker enforcement, as before.
5. **K1b.7a prompt.** Its obsolete G100 stop line was updated. That prompt governs only a future reopening of K1b.7a.
6. **Control labels** of earlier repairs keep historical IDs (R340, R341, R610), while their fixtures use the moved IDs.
7. **Only Python 3.12.3** is installed. The default-integer-limit requirement is met by that interpreter (limit 4300 in force), and the unit control tightens the limit to 640.
8. No owner decision is raised. D-K1b-4 is fully implemented by K1a (items 1–5) and this repair (items 6–7). No self-acceptance; K1b.7b is not resumed.

### Y11. Re-review handoff

> Re-review K1b PLAN repair 8 (D-K1b-4 items 6–7) under composition/K1b/REVIEW.md §6. Target: the submission commit on feat/ppl-composition-workstream. Pre-claim 0f014d475afd0361b4bf4afc96f6db0a3db0a249, claim 0e7f4f08, expectations 4aac8c3f (unchanged), candidate ad2f9ae9 (first candidate d30630ab; Y6 discrepancy 5). Rerun:
> - `check-batches.py --self-test repair8` (178) and `--self-test` (679);
> - `K1b/repair8/faults.py` (40/40), `reproduce-limits.py`, `compat.py` (diff against `compat-base.txt`) and `resume-sim.py`;
> - `--scope PLAN <pre-claim> <target>`.
>
> Confirm the allocation table, the K1b.7a digest and the Y3 audit. On acceptance, leave K1b.7b changes-requested so dispatch gives "repair K1b.7b". Append the verdict to reviews/K1b/PLAN.md.

## Repair 9 — 2026-12-22 (Repair 8 review F1–F2: block-endpoint prefixes and planning digest writes)

A narrow validation repair of the two blocking findings of the [independent Repair 8 review](../../reviews/K1b/PLAN.md) (ae18b8ef). The approved D-K1b-4 design is preserved exactly: the five allocations, the source boundaries, canonical widened identifiers, the gap and group-continuity rules, cross-part rules, all evidence, all earlier expectations, and the K1a methodology and lock. No owner decision is raised. K1b.7b is not resumed.

### Z1. Baseline and claim

| | |
|---|---|
| Pre-claim | `ae18b8efd1983c1bdf4395e0ac20156083ca5d32` (review, changes-requested; clean tree; local = remote) |
| States at claim | K1a accepted (lock matching; check-records self-test 198/198, id-controls 140/140); PLAN changes-requested (`reopened` history kept); K1b.7a accepted (provisional); K1b.7b changes-requested; K1b.7c–e and K1b.8 queued; nothing ready or in progress; `--next` `repair PLAN`; check-batches and check-pack 0 errors |
| Claim | `6347cc9f` |
| Frozen expectations | `a7856e7f` ([`K1b/repair9/EXPECTATIONS.md`](../../K1b/repair9/EXPECTATIONS.md) A–J, with `reproduce-findings.py` and `reproduce-before.txt`), committed before the checker changed |
| Candidate | `8bc1d9f3` |

### Z2. Reproductions, before and after

[`reproduce-findings.py`](../../K1b/repair9/reproduce-findings.py) `<repository> <commit>` clones the commit into a temporary directory and mutates only the clone. Outputs: [`reproduce-before.txt`](../../K1b/repair9/reproduce-before.txt) at `b4a0f322`, and [`reproduce-after.txt`](../../K1b/repair9/reproduce-after.txt) at the candidate.

| Case | Mechanism | b4a0f322 | candidate |
|---|---|---|---|
| F1a `HDP-R230–XYZ-R599` in tracker **and** prompt | ordinary parts check | exit 0, 0 errors | exit 1: `parts: K1b.7b record block '`HDP-R230–XYZ-R599`' is malformed or does not use the inventory prefix HDP at both ends …` |
| F1b same | C01 table pin | exit 1 (pin only) | exit 1 (unchanged) |
| F1c tracker only | prompt consistency | exit 1, only the prompts error | exit 1, prompts error **and** parts error |
| F2 K1b.7b digest `—` → 64 zeros, committed | `--scope PLAN 0f014d47 HEAD` | exit 0 | exit 1: `changes the region SHA-256 cell of K1b.7b in the K1b.7 parts ledger ('—' -> '000…'; planning never writes, replaces or erases region digests)` |
| F2 same | check, C01, C02 | exits 0, 0, 0 | exits 0, 0, 0 (expected: one tree cannot show who wrote a digest, so `--scope` is the enforcement point the review asked for) |

In the after run, the F2 scope range `0f014d47..HEAD` also contains the reviewer's own commit ae18b8ef, so it reports `reviews/K1b/PLAN.md` and `reviews/README.md` as well. Against the real pre-claim, `--scope PLAN ae18b8ef… HEAD` gives 0 errors.

### Z3. Root causes and corrections

**F1.**
- Root cause: `id_block` matched `[A-Z0-9]+-R…` at both ends and discarded both prefixes, and `parts_shape` tested only the lower end with `startswith`.
- Correction: `id_block(text, prefix)` requires the same pattern at both ends, and `load()` passes `re.escape(<inventory prefix of K1b.7>)`, so the inventory is the source of truth. A block with a wrong, lowercase, mixed-case, missing or extended prefix at either end parses to `None`, so no consumer (ownership, membership, update checks) can derive a position from its suffix.
- `parts_shape` reports a malformed block and an order or overlap problem separately; both begin `parts: <part> record block`. The `startswith` test is removed, leaving one validation boundary.
- Unchanged: both separators, whitespace, canonical suffixes, widths beyond R999, `id_key` order, overlap and gap behavior. The default pattern remains for raw-cell callers only.

**F2.**
- Root cause: the planning branch of `scope_errors` reported a changed ledger row only when its base digest was non-empty. It skipped rows missing on either side. The ordinary check's `queued`/`ready` digest guard does not cover a `changes-requested` part.
- Correction: the `Record IDs` cell is the only cell planning may change (README §6.1). For every existing row, the digest cell is compared as text whatever its base value. A changed digest gives `changes the region SHA-256 cell of <part> …`. A removed row gives `removes the K1b.7 parts ledger row of <part>`. A new row carrying a digest gives `adds the K1b.7 parts ledger row of <part> with a region SHA-256`. The Lines rule and the frozen-row rule are byte-identical.
- Each rule has its own message, so a combined change reports every violated rule. Extraction and consolidation scope are unchanged.
- README §6.1's planning "Never" cell now states the same rule in one clause: "a region SHA-256 cell even when empty, or an existing row; a new row never carries a region SHA-256".

### Z4. Focused related-defect audit

| Class | Path | Finding |
|---|---|---|
| F1: prefix discarded / first endpoint only | `id_block`, `parts_ledger`, `parts_shape` | F1, fixed |
| F1: ownership by suffix alone | later-reference update old target (`in_block` with the generic prefix) | **A1, repaired** (README §8.1.7: a retired ID is a record ID): `XYZ-R231` was accepted as a retired K1b.7b ID. The update check now requires the inventory prefix (Q13). The existing membership line is unchanged |
| F1 | records-file membership | none: wrong-prefix record IDs are rejected by the pinned identity check |
| F1 | `part_of_id` | none after F1: applied to records (pinned identity) and validated update targets |
| F1 | XD rows | none: resolved through the records, not suffixes |
| F1: matching prompt treated as proof | prompt consistency | a raw-text comparison, not grammar validation. It is no longer the only mechanism (Q01–Q10 report no prompts error, Q14 both) |
| F2: evidence protected only when populated | planning digest cell | F2, fixed |
| F2: row restructuring bypass | planning, existing row removed, renamed, malformed or table heading renamed | **A2, repaired** (S10, G10a–d) |
| F2: empty field acquires content | planning, new row with a digest | **A3, repaired** (S11, G23n); creation with `—` stays valid (S23, G23, real Repair 3 history) |
| F2: one field checked, another overlooked | planning row cells | the `Part` cell is the key (A2/A3), and Lines, digest and frozen rows are each checked |
| F2: bypass by an unrelated valid change | batch rows, Composition rows, lock, inventory | none: whole state/evidence or whole table compared |
| observation (not changed) | extraction may change any cell of its own ledger row (README §6.1) | an extraction changing its own Lines or block is still rejected by the ordinary check through prompt consistency and the partition, and it may not edit prompts. No accepted rule is violated, so this is documented only |

### Z5. Requirement-to-control traceability

| Requirement | Controls |
|---|---|
| both endpoints validated independently | units 1–2, Q01, Q02; faults F01, F02 |
| exact case-sensitive inventory prefix | units 3–10 and the literal `H.P` pair; Q03–Q10; C03; faults F03, F04, F05 |
| canonical suffix, widths beyond R999, R999/R1000 | units `HDP-R600–HDP-R1399`, `HDP-R998–HDP-R1001`, 9; Q09; Repair 8 units unchanged |
| both separators, whitespace | units (hyphen, spaces); Q11, Q12 |
| order, overlap, gap preserved | Repair 8 N12 / N12b unchanged; F18 of the Repair 8 rerun |
| parts error with identical malformed metadata | Q01–Q10 (`no prompt error` asserted); reviewer case Q01 and reproduce-after F1a |
| ownership not via suffix | A1 / Q13 / F13; `parts_ledger` unit |
| digest cell compared regardless of base | S01–S05, G01–G05; F06, F07, F09 |
| digest + allocation, + documentation, + boundary, + other batch | S06–S09, G06–G09; F08, F12 |
| row removal / restructuring | S10a–b, G10a–d; F14 |
| creation preserved, creation with digest rejected | S23, G23, real Repair 3 history; S11, G23n; F11, F15 |
| extraction and repair digest writes preserved | S24, S25, G24, G25, real K1b.7a history (3 cases); F10 |
| other parts / consolidation still rejected | S26, S27, G26, G27 |
| changes-requested part | G01 (K1b.7b is changes-requested); F09 detected only by the real `--scope` path |
| real `--scope` over git | G01–G27 (temporary repositories) and `scope-git.py` (real history) |

### Z6. Expected and observed

| Expectation | Observed |
|---|---|
| A reproductions | as frozen (Z2) |
| C F1 units 29, Q01–Q14, C03 | all pass |
| D audit: A1 is a defect | confirmed: Q13 fails with the A1 fix reverted (F13) |
| E direct scope S01–S27 (20), git G01–G27 (22) | all pass; the parts chosen at run time are E = K1b.7b and A = K1b.7a |
| E.3 real history 5/5 | 5/5 under `-I` and `-I -O` ([`scope-git.txt`](../../K1b/repair9/scope-git.txt)) |
| F audit: A2 and A3 are defects | confirmed (F14, F15) |
| H 86 new controls, self-test 765, fixture self-test 727 | PASS: 765/765 under `-I` and `-I -O` (679 earlier + 86 Repair 9); the nested fixture self-test in every lifecycle state passes 727/727 |
| H lifecycle 27/27 | PASS: 27/27 states under `-I` and `-I -O` |
| I restart simulation | 17/17 (Z10) |
| J faults 32/32, no detection outside the predicted families | PASS: 32/32 runs (F01–F16 under `-I` and `-I -O`) detected by the intended control, clean before and after; 176 additional detections, all inside the predicted families (output `faults.txt`) |

**Discrepancies.** No expected outcome differed. Implementation-level corrections:
1. G06 and G08 first failed at fixture setup: a second edit of the same ledger row looked the row up by its original text. Rows are now found by part name within the ledger section. This happened before the first full run and was a control defect, not a checker defect.
2. `resume-sim.py` first copied only `composition/` and `corpus/`, so `check-pack` failed on links into sibling directories. The K1c check then "passed" on a broken-link error rather than a K1c error. The simulation now copies the whole `pathway-language` directory. It records `check-pack`'s errors on the untouched copy as a baseline: five links that leave `pathway-language` for repository specs and libraries, broken in any partial copy. It then requires that acceptance adds no error and that K1c adds an error naming K1c. Its tree-untouched check now compares `reviews/` and both trackers, not uncommitted work in progress.
3. EXPECTATIONS H expected `--scope PLAN <pre-claim> HEAD`; with the review's `0f014d47` base the range includes the reviewer's commit (Z2).

### Z7. Fault sensitivity ([`faults.py`](../../K1b/repair9/faults.py), output [`faults.txt`](../../K1b/repair9/faults.txt))

Each fault runs on a disposable copy, under `-I` and `-I -O`:
1. Clean: `--self-test repair9`, plus intended controls outside it, exits 0.
2. Mutated: every FAIL line is recorded as an actual detector. The fault counts only when every intended control fails by its own assertion, with no traceback, fixture failure, unexpected exception or syntax error in the output.
3. Restored: the clean run passes again.

| Fault | Intended | Detected (each mode) |
|---|---|---|
| F01 lower endpoint only | unit `HDP-R230..XYZ-R599`, Q01 | yes; 12 detectors |
| F02 upper endpoint only | unit `XYZ-R230..HDP-R599`, Q02 | yes; 4 |
| F03 ends agree, inventory ignored | unit `XYZ-R230..XYZ-R599`, Q03 | yes; 4 |
| F04 case-insensitive | unit `hdp-…`, Q05 | yes; 6 |
| F05 prompt agreement only | Q01–Q03 | yes; 8 (Q14 still passes) |
| F06 F2 rule = Repair 8 (F2 fix reverted) | S01, G01 | yes; 26 |
| F07 creation allowed when empty | S01–S03, G01 | yes; 14 |
| F08 digest with allocation change | S06, G06 | yes; 2 |
| F09 changes-requested omitted | G01 | yes; 11 (all G; S01 still passes, as predicted) |
| F10 all digest writes prohibited | S24, S25, G24, G25 | yes; 4 |
| F11 creation impossible | S23, G23 | yes; 4 |
| F12 boundary rule removed | Repair 8 Lines control, S08, G08 | yes; 3 |
| F13 A1 reverted | Q13 | yes; 1 |
| F14 A2 reverted | S10a, G10a | yes; 6 |
| F15 A3 reverted | S11, G23n | yes; 2 |
| F16 F1 fix reverted | unit `HDP-R230..XYZ-R599`, Q01 | yes; 17 |

Prediction accuracy: 32/32 as predicted. Every additional detection is in the predicted family: the F1 units and Q controls for F01–F05 and F16, the S/G controls for the F2 faults, and Q13 alone for F13. F06 and F16 show that reverting either fix alone fails new controls.

### Z8. Historical compatibility

| Item | Result |
|---|---|
| `K1b/repair8/` | byte-identical (0 changed files since the pre-claim) |
| Repair 8 faults | the unchanged harness stops at F01 (`target occurs 0 times`), as predicted. [`repair8-faults-rerun.py`](../../K1b/repair9/repair8-faults-rerun.py) adapts only F01's and F19's anchor `[A-Z0-9]+-R` → `(?:{prefix})-R` (output `repair8-faults-rerun.txt`): 40/40 on Python 3.12.3. Python 3.10 lacks the integer digit limit and would miss F11 (the reviewer's 38/40); that environment was not used here |
| Repair 7 faults (via `repair8/repair7-faults-rerun.py`) | PASS: 28/28 |
| Repair 4 / Repair 5 faults | PASS: 22/22 (Repair 4) and 24/24 (Repair 5) |
| `repair8/compat.py` | byte-identical to `compat-base.txt`: corpus 10/10, pins 5/5, the seven records files, HDP `E-COVER` at 382, check-records self-test 198/198, K1a id-controls 140/140, check-pack, `--digest`/`--partial` |
| `repair8/reproduce-limits.py` | identical to `reproduce-limits.txt` |
| `repair8/resume-sim.py` | 21/21 |
| K1a self-test / id-controls (direct) | 198/198, 140/140 |

### Z9. Lifecycle, scope and full verification (clean clone of the candidate)

| Check | Result |
|---|---|
| `check-batches.py` | 0 errors; `--next` `continue PLAN (active claim)` before submission, `review PLAN` after |
| `--self-test` | PASS: 765/765 under `-I` and `-I -O` (679 earlier + 86 Repair 9); the nested fixture self-test in every lifecycle state passes 727/727 |
| `--lifecycle` (27 states) | PASS: 27/27 states under `-I` and `-I -O` |
| `--scope PLAN ae18b8efd1983c1bdf4395e0ac20156083ca5d32 <target>` | 0 errors (candidate: 10 files) |
| `check-pack.py`, `--self-test` | 0 errors; passes |
| K0 `check-protected.js --root` | 450 files, 0 problems |
| whitespace (`ppl-whitespace.sh`), `git diff --check ae18b8ef… <target>` | PASS; `git diff --check` clean |
| environment | Python 3.12.3 (`default_max_str_digits` 4300, in force; the only Python installed); git 2.43.0; Node v20.20.0 |

### Z10. K1b.7a digest and the K1b.7b restart simulation

`--digest K1b.7a` is `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`, and its ledger cell is unchanged.

[`resume-sim.py`](../../K1b/repair9/resume-sim.py) (output [`resume-sim.txt`](../../K1b/repair9/resume-sim.txt)) passes 17/17. It runs the unchanged Repair 8 simulation (21/21), then accepts PLAN in its own disposable copy and checks:
- `check-batches` 0 errors and `--next` `repair K1b.7b`;
- `check-pack` adds no error;
- K1b.7a accepted with digest `db3a7cae…`; K1b.7b changes-requested;
- K1b.7b's block parses with the inventory prefix to R230–R599;
- `artifacts/K1b/K1b.7b.md` is byte-identical to its blocker submission `050b2b14`;
- `--partial K1b.7b` keeps the two coverage errors through line 550;
- K1b.7c, 7d, 7e and K1b.8 in progress, and K1b.8 ready, are rejected;
- the top-level K1c in progress is rejected by `check-pack` (`more than one slice in-progress: ['K1b', 'K1c']`);
- K1b.7b claimed in repair mode is valid (`continue K1b.7b (active claim)`);
- the real `reviews/` and trackers are untouched.

The K1b.7b repair agent follows Repair 8 Y9 unchanged.

### Z11. Limitations and reviewer judgments

1. **Enforcement point for F2.** A planning-written digest is rejected by `--scope PLAN`, which the reviewer reruns. The ordinary check cannot tell who wrote a digest in a single tree, so it still accepts a digest on a changes-requested part (that is legitimate after a reopening). *Judgment:* whether that matches the review's intent.
2. **Strict digest-cell text.** `—` → empty is also a cell change, which planning has no reason to make.
3. **G controls follow the real ledger.** They pick the first empty-digest part and the first part with a digest at run time, so K1b.7b's later digest does not break them. When no part has an empty digest, the empty-digest cases report "not applicable". They are skipped in generated fixture packs, as C01–C03 are.
4. **Repair 8 C01** still pins today's table and the K1b.7a digest, unchanged. A future reopening of K1b.7a will need it updated, as before.
5. **Extraction's own row** may change any of its cells under README §6.1. Other checks cover it (Z4); no rule was added.
6. **Python 3.12.3 only.** The Repair 8 F11 probe needs the integer digit limit; Python 3.10.5 detects 38/40 (reviewer).
7. No owner decision, methodology change or allocation policy. No self-acceptance; K1b.7b is not resumed.

### Z12. Reproduction commands and re-review handoff

From the composition directory of a clone at the submission:

```
python3 -I K1b/check-batches.py; python3 -I K1b/check-batches.py --next
python3 -I K1b/check-batches.py --self-test repair9        # 86 controls
python3 -I K1b/check-batches.py --self-test                # 765
python3 -I K1b/check-batches.py --scope PLAN ae18b8efd1983c1bdf4395e0ac20156083ca5d32 HEAD
python3 -I K1b/repair9/reproduce-findings.py ../../../../.. b4a0f3228d133176f2907bd66464e220702bf389
python3 -I K1b/repair9/reproduce-findings.py ../../../../.. <submission>
python3 -I K1b/repair9/scope-git.py
python3 -I K1b/repair9/faults.py ..                        # 32/32 (Python 3.12)
python3 -I K1b/repair9/repair8-faults-rerun.py ..          # 40/40 (Python 3.12)
python3 -I K1b/repair9/resume-sim.py ..
python3 -I K1b/repair8/compat.py .. | diff K1b/repair8/compat-base.txt -
```

> Re-review K1b PLAN repair 9 (Repair 8 review F1–F2) under composition/K1b/REVIEW.md §6. Target: the submission commit on feat/ppl-composition-workstream. Pre-claim ae18b8efd1983c1bdf4395e0ac20156083ca5d32, claim 6347cc9f, expectations a7856e7f (unchanged), candidate 8bc1d9f3. Confirm:
> - F1 and F2 against the reproductions (Z2);
> - the audit (Z4);
> - the allocations and the K1b.7a digest unchanged;
> - `--scope PLAN <pre-claim> <target>`.
>
> On acceptance, leave K1b.7b changes-requested so dispatch gives "repair K1b.7b". Append the verdict to reviews/K1b/PLAN.md.

## Repair 10 — 2026-12-23 (Repair 9 review F3 + O1: Git scope paths under symlinks)

### R10-1. Baseline and claim

- **Pre-claim:** `2c2f81ac8992450cb58a97fb84b3e6f12d3613c0`, the Repair 9 review (F1–F2 resolved, F3 blocking, O1
  optional).
- **Preconditions:**
  - clean tree, local = remote, no other repair 10 claim;
  - PLAN changes-requested, K1a accepted, K1b.7a accepted (provisional), K1b.7b changes-requested, K1b.7c–e and
    K1b.8 queued;
  - `--next` `repair PLAN`.
- **Commits:** claim `72076a2a`; expectations
  [`K1b/repair10/EXPECTATIONS.md`](../../K1b/repair10/EXPECTATIONS.md) at `028d1667`, frozen before any checker
  change; candidate `19c0f5b8`.
- **Environment:** Python 3.12.3 on Linux 6.8.0. **macOS is not available.** The macOS `/var` → `/private/var` alias
  was reproduced with genuine `os.symlink` aliases. No native macOS run is claimed.

### R10-2. F3 reproduction and root cause

[`reproduce-f3.py`](../../K1b/repair10/reproduce-f3.py) runs the reviewer's four commands on genuine symlinks, then
the underlying Git call. All mutations go to a fresh temporary directory.

| Command | `f44065c1` ([before](../../K1b/repair10/reproduce-before.txt)) | candidate ([after](../../K1b/repair10/reproduce-after.txt)) |
|---|---|---|
| `TMPDIR=<alias> --self-test 'repair9 G01'` | FAIL: scope exit 2, "got no error" | PASS: exit 1, region-cell error |
| `TMPDIR=<physical> --self-test 'repair9 G01'` | PASS: exit 1 | PASS: exit 1 |
| `<pack symlink>/K1b/check-batches.py --scope PLAN ae18b8ef f44065c1` | exit 2 (`git ls-tree … exit status 128`) | exit 0: 16 files, 0 errors |
| `K1b/check-batches.py --scope PLAN ae18b8ef f44065c1` | exit 0: 16 files, 0 errors | identical |

**The Git call.** For an aliased pack, `os.path.relpath(<logical pack>, <physical top level>)` is
`../../…/r10-repro-*/pack`. `git ls-tree` on that path exits 128 with `fatal: … is outside repository`. The
physical pack path gives `docs/superpowers/records/pathway-language/composition` (142 paths, exit 0).

**Root cause.** `PACK` comes from `os.path.abspath(__file__)`, which keeps symlinks, while
`git rev-parse --show-toplevel` reports the physical path. `scope_cli` mixed the two. The temporary-history controls
run the copied checker from under `tempfile.mkdtemp()`, so a symlinked `TMPDIR` (the macOS default) breaks all 22
G cases.

### R10-3. Correction (F3)

One line in `scope_cli`:

```
rel = os.path.relpath(os.path.realpath(PACK), os.path.realpath(top))
```

- The temporary fixture runs the same `scope_cli`, so the one correction also covers it (expectations F02).
- Unchanged:
  - the Git commands, the `../` mapping of files outside the pack, every scope rule and the exit codes;
  - all other `PACK` consumers;
  - the Git configuration (none is read or written).
- The fix has no prefix, OS or `TMPDIR` dependency.

### R10-4. Diagnostics (O1)

- **CLI.** A failing Git call in `--scope` prints `error: Command … returned non-zero exit status N.`, followed by
  at most 3 lines of `  stderr: <git stderr>` (each at most 300 characters). Exit stays 2. Example:
  `stderr: fatal: bad object ffff…`.
- **Harness.** The new `r9_verdict` judges every temporary-history run:
  - exit 0 or 1 is a scope decision, judged by `scope_judge`, with the same detail text as before;
  - any other exit returns FAIL `harness failure: scope subprocess exited N (expected 0 or 1, so no scope decision
    was made); stderr: …` (the last 3 lines, each at most 200 characters);
  - a nonzero exit therefore never counts as a rejection.
- The output carries no environment or credentials, only the Git command and its stderr.

### R10-5. Controls (`--self-test repair10`, 9 new)

`repair9_git(via)` and `r9_scope_case(…, via)` choose the copied checker's path:
- `physical`;
- `alias`: `<tmp>/alias`, a symlink to the physical `<tmp>`;
- `combined`: `<tmp>/alias/pack`, where `<tmp>/pack` is a symlink to `repo/composition`.

Each alias is checked with `os.path.islink`.

| Control | Observed (candidate, `-I` and `-I -O`) |
|---|---|
| P1 physical, G21 permitted reallocation | exit 0, no errors |
| P2 alias, G21 | exit 0, no errors |
| P3 physical, G01 digest into the empty cell | exit 1, region-cell error |
| P4 alias, G01 | exit 1, region-cell error |
| P5 real checkout, physical, `--scope PLAN ae18b8ef… f44065c1…` | exit 0, 16 files, 0 errors |
| P6 real checkout, symlink to the pack, same range | exit 0, 16 files, 0 errors, output identical to P5 |
| P7 combined aliases, G01 | exit 1, region-cell error |
| P8 `CASES.md` changed under PLAN, alias and physical | both exit 1 `may not change CASES.md`, identical |
| P9 nonexistent revision | subprocess exit 2, stderr `fatal: bad object …`; judged FAIL `harness failure … exited 2 … fatal:` |

- All P controls are skipped in generated fixture packs, as G is.
- P5/P6 are "not applicable" without the Repair 9 commits in Git.

### R10-6. Targeted faults ([`faults.py`](../../K1b/repair10/faults.py), output [`faults.txt`](../../K1b/repair10/faults.txt))

The harness runs on a fresh clone of the candidate, under `-I` and `-I -O`. A detection counts only if:
- exactly the intended P controls fail and the other P controls pass;
- the run exits 1;
- no traceback or fixture failure appears;
- the clean run passes before and after.

| Fault | Mutation | Intended = observed FAIL | Result |
|---|---|---|---|
| F01 (covers F02) | `rel = os.path.relpath(PACK, top)` | P2, P4, P6, P7, P8 | detected (`-I`, `-I -O`); P1, P3, P5, P9 pass |
| F03a | CLI stderr loop removed | P9 | detected (`-I`, `-I -O`); P1–P8 pass |
| F03b | harness-failure branch disabled | P9 | detected (`-I`, `-I -O`); P1–P8 pass |

### R10-7. Required verification (clean clone of the candidate)

| Check | Result |
|---|---|
| `check-batches.py`; `--next` | 0 errors; `continue PLAN (active claim)` before submission, `review PLAN` after |
| `--self-test` | PASS: 774/774 (765 earlier + 9 Repair 10) under `-I`, `-I -O` and `-I` with a symlinked `TMPDIR`; the nested fixture self-test in every lifecycle state passes 736/736 |
| `--lifecycle` (27 states) | PASS: 27/27 under `-I` and `-I -O` |
| Repair 9 G01–G27 (22 controls, inside the self-test) | 22/22 in each self-test run above, including the symlinked `TMPDIR` |
| `--scope PLAN 2c2f81ac… <target>` | 0 errors (candidate: 6 files) |
| Repair 9 faults / scope-git / resume-sim | faults 32/32 (176 additional detections, the same as at Repair 9); scope-git 5/5 (`-I`, `-I -O`); resume-sim 17/17 |
| Repair 8 (rerun), 7, 4, 5 faults | 40/40 (via `repair9/repair8-faults-rerun.py`), 28/28, 22/22, 24/24 |
| `repair8/compat.py`, `reproduce-limits.py` | byte-identical to `compat-base.txt` and `reproduce-limits.txt` |
| K1a `check-records.py --self-test`, `id-controls.py` | 198/198, 140/140 |
| `check-pack.py`, `--self-test` | 0 errors; passes |
| K0 `check-protected.js --root` | 450 files, 0 problems |
| `--partial K1b.7b` | the two coverage errors through line 550, unchanged |
| whitespace (`ppl-whitespace.sh`), `git diff --check 2c2f81ac… <target>` | PASS; `git diff --check` clean |
| historical `repair4`–`repair9`, `reviews/`, `artifacts/K1b/K1b.7b.md` | unchanged (`K1b.7b.md` identical to its blocker submission `050b2b14`, which includes its frozen expectations) |

### R10-8. K1b.7a digest and restart readiness

`--digest K1b.7a` is `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`, and its ledger cell is
unchanged.

The Repair 9 [`resume-sim.py`](../../K1b/repair9/resume-sim.py) passes 17/17 on the clean clone. It accepts PLAN in
a disposable copy and checks:
- `--next` `repair K1b.7b`;
- the K1b.7a digest;
- the K1b.7b block R230–R599;
- the K1b.7b artifact identical to `050b2b14`;
- K1b.7c–e and K1b.8 still gated;
- no extraction or promotion;
- the real trackers and reviews untouched.

### R10-9. Limitations

1. No native macOS run. The alias is reproduced on Linux with real symlinks, which is the same mechanism as
   `/var` → `/private/var`.
2. P5/P6 pin the historical Repair 9 submission range. In a shallow clone without those commits they report "not
   applicable".
3. Unrelated observation, left out of scope: other `PACK` consumers (copying, reading) work with either form and
   were not changed.
4. No methodology, allocation, digest or scope-rule change. No self-acceptance; K1b.7b is not resumed.

### R10-10. Reproduction commands and re-review handoff

From the composition directory of a clone at the submission:

```
python3 -I K1b/check-batches.py; python3 -I K1b/check-batches.py --next
python3 -I K1b/check-batches.py --self-test repair10            # 9 controls (also with -I -O)
python3 -I K1b/check-batches.py --self-test                     # 774
d=$(mktemp -d); mkdir "$d/physical"; ln -s "$d/physical" "$d/alias"
TMPDIR="$d/alias" python3 -I K1b/check-batches.py --self-test   # 774 under a symlinked TMPDIR
python3 -I K1b/repair10/reproduce-f3.py "$PWD"                  # the review's F3 commands
python3 -I K1b/repair10/faults.py ../../../../..                # 6/6
python3 -I K1b/check-batches.py --scope PLAN 2c2f81ac8992450cb58a97fb84b3e6f12d3613c0 HEAD
```

> Re-review K1b PLAN repair 10 (Repair 9 review F3 + O1) under composition/K1b/REVIEW.md §6. Target: the submission
> commit on feat/ppl-composition-workstream. Pre-claim 2c2f81ac8992450cb58a97fb84b3e6f12d3613c0, claim 72076a2a,
> expectations 028d1667 (unchanged), candidate 19c0f5b8. Confirm:
> - F3 with the review's commands, physical and aliased (R10-2, R10-5);
> - O1 (R10-4);
> - the allocations and the K1b.7a digest unchanged;
> - `--scope PLAN <pre-claim> <target>`.
>
> On acceptance, leave K1b.7b changes-requested so dispatch gives "repair K1b.7b". Append the verdict to
> reviews/K1b/PLAN.md.
