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
