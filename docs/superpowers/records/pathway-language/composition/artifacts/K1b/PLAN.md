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
