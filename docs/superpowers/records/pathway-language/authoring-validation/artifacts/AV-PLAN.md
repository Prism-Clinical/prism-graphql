# AV-PLAN — Planning package submission

Executor: Claude Opus 5.5 planning session, 2026-12-20, worktree features/feat-ppl-authoring-validation-workstream
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: 6a7be52c51899d0399cdef2a0675f2d4e94e76ee
Expectations commit: none

## Given → produced

**Given:** the owner's assignment of 2026-12-20 (recorded as OD-1…OD-10) and the repository at `origin/main` `6a7be52`.

**Produced:** this work pack only: README, SPEC, ROADMAP, EXECUTE, REVIEW, TRACKER, DECISIONS, DEPENDENCIES, CASES, ARTIFACT-TEMPLATE, 32 prompts, artifact and review indexes, and `check-pack.py`. No implementation, no slice executed, no file outside this directory changed.

## Authority and decisions

- OD-1…OD-10: approved owner direction.
- D-AV-01…D-AV-10: recorded as `proposed` or `open`. None is approved. Each names the slice that settles it and the slices it gates.
- The accepted RFC (2026-09-28) and Stage A specification already anticipate a textual syntax as "another projection" of the JSON AST, with spelling "deferred to an authoring specification". This pack is that authoring workstream. It needs no semantic amendment so long as D-AV-01 (lowering into the existing compiler input) is approved.

## Result

### Discovery (planning-time; AV-A0 re-verifies)

Planning used three read-only investigations plus direct reads, and spot-checked the load-bearing claims against code (`README.md:397`, `compile.ts:5`, `compile.ts:94-102`, `identity.ts:100-106`, `try-ppl.ts:82-86`, `compile/types.ts:11-30`). The results are recorded in [SPEC.md § 1](../SPEC.md#1-current-state-planning-time-discovery-av-a0-re-verifies). The main facts that shape the plan:

1. There is no textual syntax. The compiler takes parsed JSON, and diagnostics are JSON Pointers without line or column.
2. The Need contract digest excludes IDs, locations, cites and package namespace, so lowering to identical JSON preserves identity by construction.
3. Compiled packages are authenticated by object identity, so nothing can be serialized and reloaded. The test executor must compile in-process.
4. The evaluator takes no clock, so syntax must not offer time.
5. `try:ppl` prints results only. There is no expectation format or comparator.
6. The admin UI is a separate repository with no authentication; the gateway and pathway-service have none either (AD-1). The library is Node-only and used by no service.
7. Composition: K1a r3 accepted, K1b.1–K1b.6 accepted, K1b.7 awaiting-decision (D-K1b-2), K1b.8 and K1c queued, at `5d8840b`. Re-read at `6f21e95` before submission: D-K1b-2 approved (five parts), K1b PLAN reopened and repair 3 claimed, K1b.7 `changes-requested`; K1b.8 and K1c unchanged.

Discrepancy noted for A0, not resolved: `libs/pathway-language/README.md:495` says episode-only admissibility is "not implemented", contradicting the capability matrix (`:379`) and current status (`:37`). The Composition branch already changes these lines.

Missing documents: no PPL authoring RFC, capability update, clinical-author validation proposal, revised testing architecture or native-syntax roadmap exists on `origin/main` or the Composition branch (grep of both refs). The owner direction in the assignment is used instead.

### Plan

- 32 slices in four phases, plus the planning row. Subdivisions and rationale: [ROADMAP.md § Subdivision](../ROADMAP.md#subdivision-of-the-proposed-structure).
- 66 acceptance cases, each owned by one slice and assigned to one gate. None has passed; all are future work.
- 10 owner decisions proposed, typed as start or acceptance gates.
- 4 external dependencies. Only AV-A6 has a start gate on K1c.

## Claims by evidence class

| Claim | Class | Label | Evidence |
|---|---|---|---|
| The pack is structurally consistent | — (structural) | [code] | `check-pack.py --planning` |
| The checker detects the listed invariant violations | — (structural) | [code] | `check-pack.py --self-test` |
| The plan is sound and sufficient | — | [proposed] | Requires independent planning review |

No claim in E1–E7 is made: nothing has been built or validated.

## Acceptance accounting

| Assignment section | Where satisfied |
|---|---|
| §2 Branch preparation | README § Baseline; verification below |
| §3 Discovery | SPEC § 1 (labelled); this artifact § Discovery |
| §4–5 Objective, independence | SPEC §§ 4–5 |
| §6 Native architecture | ROADMAP § Architecture; A1, A2a, A2b prompts; D-AV-01, D-AV-02 |
| §7 Migration | ROADMAP § Migration gates; D-AV-09; B4a/B4b |
| §8 Test contracts | SPEC § 6; A3, A4, B5–B8 |
| §9 UI | SPEC § 7; A5a, A5b, C2a–C5; D-AV-04/05/06 |
| §10 Composition | DEPENDENCIES; ROADMAP § Convergence; A6, D1 |
| §11 Slices | TRACKER; ROADMAP |
| §12–13 Files, prompts | All present; prompt structure enforced by the checker |
| §14 Cases | CASES.md |
| §15 Checker | `check-pack.py` |
| §16 A0 | prompts/AV-A0.md; A0 `queued` |

## Verification

Run on 2026-12-20 in the worktree (Python 3, standard library only):

| Check | Command | Result |
|---|---|---|
| Branch base | `git rev-parse HEAD` before the first commit | `6a7be52c51899d0399cdef2a0675f2d4e94e76ee` = `origin/main` at fetch; tree clean at creation |
| Planning validation | `python3 check-pack.py --planning` | PASS. The protected-path check ran against `6a7be52`, and every changed path is inside this directory |
| Self-test | `python3 check-pack.py --self-test` | PASSED: 49 checks. 5 controls (unmodified pack valid; next action; PAL file change, Composition file change and library change detected), 22 structural faults, 22 lifecycle scenarios (repair, awaiting-decision, awaiting-human-review, reopen, re-review, human gate, K1c and K1b.8 gates, decision start/accept gates, self-acceptance) |
| Self-test can fail | Scratch copy with the self-acceptance rule and the external start-gate rule disabled | The two corresponding scenarios FAIL, as intended |
| Next action | `python3 check-pack.py --next` | `REVIEW AV-PLAN (REVIEW.md § 7)` |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | Clean (re-run on the commit) |
| Links and anchors | Part of `check-pack.py` | All resolve. The pack has no relative link outside its own directory; Composition files are cited only by `sha:path` |
| Composition worktree | Never written or switched; read only through `git show`/`git log` against refs | No write by this session. Its HEAD advanced `5d8840b` → `6f21e95` through the concurrent Composition agent's own commits (`f2d19d4`, `6f21e95`); its 2 uncommitted files belong to that agent and were not touched |

**Not run:** the library test suite. No library code changed; AV-A0 runs it. CI was not changed. `ppl-audit.cjs` (`npm audit` over library dependencies) is unrelated to this change and was not used as evidence.

**Structural versus semantic.** The checker proves consistency of identifiers, gates, states, history, review records and links. It cannot prove that a prompt is sufficient, a decision wise, a reviewer independent or a human observation genuine. Those remain for independent review.

## Remaining work and handoff

Independent planning review under [REVIEW.md § 7](../REVIEW.md#7-planning-package-review). On acceptance, the reviewer promotes AV-A0 to `ready`. Open owner decisions do not block A0–A5b from starting.

## Repair 1 — 2026-12-20

Repair of the planning package after the independent review [`reviews/AV-PLAN.md`](../reviews/AV-PLAN.md) at `da8ada12` (changes-requested, F1–F5, O1–O2). Executor: Claude Opus 5.5 planning session (same session as the original planning; not a reviewer). Pre-claim SHA `da8ada1253d6ae0a5bb938d956f6a41994363226`; claim commit `13bba20`. Planning-package repair only: no slice executed, no decision approved, the review record untouched.

**Superseded conclusions.** These statements in the sections above are superseded:

- The "66 cases", "self-test 49" and "32 slices" figures. They are now 88 cases, 164 self-test checks and 34 slices.
- "B1a–B1c may build provisionally", superseded by O1 below.
- "C2a needs B3 and B7" and "C1 needs B4b". Both now need B10.
- "B6 records the source fingerprint", superseded by O2.
- "AVC-I07 and AVC-R04 owned by one slice each", superseded by F5.

Everything else stands.

### F1: independent predictions and program binding

- **Defect.** The expectation contract required the program fingerprint, so predictions could not be committed before the program existed. Binding, revisions and evaluator independence were unspecified.
- **Reproduction (paper; quoted at `cff77d5`).**
  - `prompts/AV-A3.md` step 3: "Expectation collection: … binding to program fingerprint and case fingerprints".
  - `prompts/AV-D1.md` step 2: "source → cases → expectations committed → PPL", which is impossible when the expectations embed the PPL fingerprint.
  - `prompts/AV-D2.md`: "Commit timestamps and fingerprints show expectations precede…" accepts a timestamp as order evidence.
  - No artifact or case covered mapping a target to a declaration, nor revision kinds.
- **Expected.** Stage 1 commitment without any program-derived content. Stage 2 binding before execution. Typed revisions. The executor is independent of everything except execution inputs.
- **Requirement.** Review F1; SPEC R-IND-1/5, R-TRIAL-2.
- **Root cause.** One artifact ("expectations") conflated the prediction with its binding to a program.
- **Fix.**
  - SPEC § 4.1: rows D and D′.
  - New SPEC § 4.4 (evaluator independence, execution-fingerprint inputs).
  - § 6.1 identity split into execution identity and submission provenance.
  - New § 6.7 (stage-1 commitment, its evidence and forbidden content), § 6.8 (stage-2 binding, with a 12-row situation table, deterministic mapping only, refuse execution without commitments) and § 6.9 (eight revision kinds; post-execution expectation corrections excluded from original-prediction accuracy).
  - D-AV-03 stays an owner decision on *physical* formats only; its title is widened and its status is unchanged (`proposed`).
  - Prompts updated: A3, A4, B5, B6, B7, B8, C1, C2a, C3, C4, D1, D2, D3, D4. New AV-B9 owns the binding and the pipeline.
- **New cases (16 requested items).** Item → case:

  | # | Item | Case |
  |---|---|---|
  | 1 | Predictions committed before a program exists | AVC-C01 (A3) |
  | 2 | Successful late binding | AVC-C02 |
  | 3 | Predictions unchanged after binding | AVC-C03 |
  | 4 | Prediction altered during binding is detected | AVC-C04 |
  | 5 | Wrong program revision | AVC-C05 |
  | 6 | Changed case evidence | AVC-C06 |
  | 7 | Missing target | AVC-C07 |
  | 8 | Unexpected actual target | AVC-C08 (B7) |
  | 9 | Ambiguous or duplicate mappings | AVC-C09 |
  | 10 | Mapping revision after execution | AVC-C10 |
  | 11 | Changing predictions does not change actuals | AVC-C11 (B6) |
  | 12 | Changing the English source does not change actuals | AVC-C12 (B6) and AVC-I03 (B9) |
  | 13 | Original failure retained after correction | AVC-C13 |
  | 14 | Revised expectation distinguishable from a program correction | AVC-C14 |
  | 15 | Execution attempted before the required commitments | AVC-C15 |
  | 16 | Incomplete Recommendation expectations | AVC-C16 |

  Unlabelled cases are owned by B9. AVC-H02 is reworded to the two stages.
- **Limitation.** A process can still be bypassed by an author who writes the program first and backdates it. Git ancestry or a lock record makes that detectable, not impossible.

**Binding example (paper, labelled as a specification example, not a mechanical check):**

1. **Stage 1** (commit `P`, no `.ppl` file in the tree): source `hyperthyroid.pdf` sha256 `s1…`; cases `case-storm-high` and `case-storm-missing`. Predictions:
   - `case-storm-high` / `finding:storm-risk` → `True`;
   - `case-storm-missing` / `finding:storm-risk` → `Unknown{Missing}`;
   - `case-storm-high` / `recommendation:beta-blocker` → `Proposed/ELIGIBLE`.

   Commitment fingerprint `d1…`.
2. **Program written later** (commit `Q`, child of `P`). It declares `finding storm_risk` and `recommendation beta_blocker_education`. Its native fingerprint is `b1…`.
3. **Stage 2 binding** (commit `R`, before any execution):
   - Direct match: none, because the IDs differ.
   - Explicit mappings written by the author: `finding:storm-risk → storm_risk` and `recommendation:beta-blocker → beta_blocker_education`.
   - The binding records `s1, d1`, both case fingerprints, `b1`, the configuration and the compiler SHA. Binding fingerprint `n1…`, revision 1.
4. **Execution** gets the program, cases and configuration only. The comparator uses binding `n1`.
5. If the author then changes the mapping, binding revision 2 is created. The results under `n1` are marked stale and retained (AVC-C10).
6. If the author then edits a prediction, that is an expectation correction after execution. It is recorded and excluded from original-prediction accuracy (AVC-C14).

### F2: planning repair and re-review lifecycle

- **Defect.** `--planning` accepted only the initial submission. It rejected any review record, so a resubmission could never pass. `--self-test` copied the live tracker, so it failed in any state other than the initial one.
- **Reproduction (unrepaired checker at `13bba20`; script `repro_f2f3.py`, run on a disposable copy).**
  - `--planning` printed `E-PLAN AV-PLAN must be in-review…` and `E-PLAN review records exist at planning submission: ['AV-PLAN']`.
  - On a tracker seeded as a resubmission, `--planning` still printed `E-PLAN review records exist…`.
  - `--self-test` printed `FAILED`. Controls and 11 lifecycle scenarios failed with "AV-PLAN: history says from in-review but state was changes-requested".
- **Expected.** States A–G are each validated by a named mode, earlier reviews are preserved, and the self-test is independent of the live state.
- **Requirement.** Review F2.
- **Root cause.** The checker had no notion of review rounds, and its self-test fixture was the live pack.
- **Fix.**
  - Lifecycle table in EXECUTE § 7.1 (states A–G, with the mode and `--next` result for each).
  - `planning_state()` accepts A or D. D requires all earlier verdicts to be `changes-requested`.
  - The review verdict sequence must equal the tracker's review transitions, in order (E-REVIEW).
  - In planning mode, the repair scope since the claim base must leave review records untouched.
  - The self-test builds a controlled initial fixture (`make_initial_fixture`) and nine representative states: initial, changes-requested, repair in progress, resubmission, accepted, A0 ready, an implementation slice in progress, waiting for human review, and a reopened prerequisite.
  - Each state is checked for validity, for whether `--planning` applies, and against six broken copies.
- **Negative checks, each passing.**
  - Fabricated acceptance.
  - Missing original review.
  - Repair submission without a claim.
  - Erased verdict.
  - Premature A0 promotion.
  - Self-accepted plan.
  - Decision approved without an owner log entry.
  - Decision approved during planning.
  - Unrelated slice promoted during repair.
  - Verdicts inconsistent with the tracker.
  - A rewritten review in a planning repair (E-REVIEW in temporary git repositories).

### F3: reopening and dependency invalidation

- **Defect.** The checker treated any `accepted` row as satisfying a gate, even below a reopened prerequisite. Descendants of a reopened slice could be promoted.
- **Reproduction (unrepaired).**
  - After `AV-A0` was reopened with `AV-A1` accepted, validation passed and `--next` printed `['REPAIR AV-A0', 'PROMOTE AV-A2a to ready (reviewer)']`.
  - After the repair claim, validation printed `E-READY AV-A1 is accepted but prerequisite AV-A0 is in-progress`, an error on a legitimate state. `--next` still offered `PROMOTE AV-A2a`.
- **Expected.** Transitive invalidation; demote, suspend or recheck the descendants; leave unaffected lanes eligible; no silent reactivation. The dispatcher, checker and written rules agree.
- **Requirement.** Review F3.
- **Root cause.** Historical acceptance and current eligibility were not distinguished.
- **Fix.**
  - TRACKER § Historical acceptance and current eligibility: *effective acceptance*, *outstanding recheck*, reaffirmation (`accepted → accepted — reaffirmed: …` with `Verdict: reaffirmed`), and a new `suspended` state.
  - EXECUTE § 9 procedure; REVIEW § 6 recheck rule.
  - The checker replays the history to compute effective acceptance and pending rechecks. `--next` lists DEMOTE and SUSPEND first, and offers RECHECK top-down only once the ancestors are effective.
- **Tests (30 lifecycle scenarios).** Each asserts the validation result and the exact permitted and prohibited dispatcher actions, covering the 17 requested items:
  1. Direct invalidation.
  2. Two-level and three-level transitive invalidation, plus top-down resumption.
  3. Accepted descendant awaits recheck.
  4. Ready descendant: must be demoted, and is demoted.
  5. Active descendant: must be suspended, is suspended, and resumes after re-acceptance.
  6. Descendant in review: is suspended, and cannot be accepted.
  7. Unaffected parallel lane stays eligible.
  8. Shared descendant with two prerequisites.
  9. Two reopened prerequisites, through every stage.
  10. Repair claim of a reopened prerequisite (the original counterexample: now valid and offers nothing downstream).
  11. Awaiting re-review.
  12. Re-accepted.
  13. No-impact reaffirmation.
  14. Descendant needs its own repair.
  15. Premature promotion; reaffirmation before the prerequisite was re-accepted.
  16. Premature human-trial promotion; trial not offered while native integration is reopened.
  17. Reopened planning package, then the plan re-accepted and A0 rechecked.

Reopening examples (from those scenarios):

| Situation | Validation | `--next` permits | `--next` prohibits |
|---|---|---|---|
| A0 reopened, A1 accepted | valid | REPAIR AV-A0 | PROMOTE AV-A2a, RECHECK AV-A1 |
| A0 reopened, A1 ready | E-READY AV-A1 | DEMOTE AV-A1, REPAIR AV-A0 | EXECUTE AV-A1 |
| A0 re-accepted, A1 awaiting recheck | valid | RECHECK AV-A1 | PROMOTE AV-A2a |
| A4 and A5a reopened, then only A5a repaired | valid | REPAIR AV-A4 | RECHECK AV-A5b |
| B10 reopened after the full chain | valid | REPAIR AV-B10 | PROMOTE AV-D2, PROMOTE AV-C2a |

### F4: fail-closed Git and scope checks

- **Defect.** `changed_paths` swallowed git errors and skipped the protected-path check.
- **Reproduction (disposable clone, unrepaired at `cff77d5`, with an untracked `outside.txt`).**
  - `--planning --base nonexistent` printed `note: protected-path check skipped (… exit status 128.)` and then `check-pack: PASS`, exit 0.
  - A bare `--base` fell back to the stale clone `origin/main` (`16a2ffd`) and produced 444 spurious E-PROTECT findings.
- **Expected.** A non-zero exit with a diagnostic naming the operation; no fallback; distinct comparisons.
- **Requirement.** Review F4.
- **Root cause.** Errors fell back to a warning, and the base was inferred implicitly.
- **Fix.**
  - Every git call goes through `git()`, which raises `GitError` on a start failure or a non-zero exit, reported as `E-GIT` (exit 1).
  - `resolve_commit` requires a commit.
  - Inventories come from `git diff --name-status -z -M <base> --` (staged, unstaged, deletions, both sides of a rename) plus `ls-files -z --others --exclude-standard`. An unknown token fails closed.
  - Planning mode compares against the recorded baseline (`--base` may only restate it) and against the latest claim base.
  - Full mode uses an explicit `--base`, or a merge-base with `--upstream`, which must contain the recorded baseline (stale upstream → E-GIT).
  - Review records must be append-only.
  - `--offline` is structural only, labels itself, and is refused with `--planning`.
  - Usage errors (e.g. a bare `--base`) exit 2.
  - Base resolution is documented in EXECUTE § 6.1.
- **Scope tests (22, in temporary repositories with command substitution; no remote touched).**
  - Clean repository; planning-only change.
  - Out of scope: tracked modification, untracked file with spaces, staged file, deletion.
  - Rename across the boundary.
  - Protected path in full mode; full mode clean.
  - Invalid revision; base differing from the baseline.
  - git missing; `diff` fails; `ls-files` fails; uninterpretable output.
  - Stale `origin/main`; repository without the baseline; missing upstream ref.
  - Unexpected working directory.
  - Planning resubmission with an untouched review; review edited in a planning repair; review not append-only.
- **Evidence on the counterexample clone (repaired checker).**
  - `--base nonexistent` → `E-GIT revision 'nonexistent' does not resolve to a commit…`, exit 1.
  - Default with stale `origin/main` → `E-GIT inferred base 16a2ffd… does not contain the recorded planning baseline…`, exit 1.
  - `--planning` → `E-PLAN planning changed a file outside the pack: outside.txt`, plus the same against the claim base, exit 1.

### F5: executable ownership and convergence

- **Defect.**
  - AVC-I07 mixed import identity (B5, which excludes execution) with result invariance.
  - AVC-R04 asked B8 to check native spans, which B8 cannot produce.
  - No slice joined native input with the testing pipeline: B6 was "JSON only unless B2 accepted", and C2a/C1 depended on B3/B7/B4b separately.
- **Reproduction (paper; quoted at `cff77d5`).**
  - `prompts/AV-B5.md`: "No execution or comparison", against I07's "nor any case's results".
  - `prompts/AV-B6.md`: "otherwise JSON only".
  - CASES AVC-R04 is owned by AV-B8 and requires "source declaration spans".
- **Fix.**
  - I07 is now import-only (B5). The new AVC-I13 (B6) covers execution-result invariance by stable case ID, with a positional-index negative control.
  - R04 is now render-only (B8). The new AVC-R05 (B10) covers native span verification with the six requested faults.
  - New slices: **AV-B9** (prediction commitment, submission binding, report assembly; requires B8) and **AV-B10** (native test-execution convergence; requires B4b and B9; cases N01–N03 and R05; no K1c dependency).
  - C2a and C1 now require B10. The ROADMAP § Convergence table (B10 must precede C1, C2a, C5, D2 and D3) is enforced as E-CONVERGE.
  - Gate G-NATIVE added.
- **Schedules.**
  - Schedule A (language first) and Schedule B (testing first, JSON input) are each run by the self-test (6 scenarios).
  - B10 is offered only after both lanes are accepted.
  - C2a and D2 are never offered before B10.

**Rationale for the new slices.** B9 keeps the executor ignorant of predictions and source, as SPEC § 4.4 requires, by putting binding and provenance in a separate, reviewable step. B10 is the single point where native identity, spans and the testing pipeline are proven together; neither lane can prove that alone.

**Slice count:** 34 slices plus AV-PLAN (was 32).

**Dependency graph (tracker-authoritative summary):**

```text
AV-PLAN → A0 ─┬─ A1 → A2a ─┬─ A2b ─┬─ B4a ──────────────┐
              │            │       └────────┐            │
              │            └─ B1a → B1b → B1c → B2 → B3 ─┴─ B4b ─┐
              ├─ A3 ─┬─ B5 ─────────────┐                       │
              │      └─ A4 ─┬─ B6 → B7 → B8 → B9 ──────────────┴─ B10 ─┬─ C2a (+A5b) → C2b → C3 → C4 (+B8) → C5 (+C1)
              │             ├─ A6 (+A2b, EXT-K1C) ─────────────────────┼─ C1 (+A6)
              │             ├─ A5b (+A5a)                               │
              │             └─ D1 (EXT-K1B8 accept) ─── D2 (+C1) → D3 (+C5) → D4 → D5 → D6
              └─ A5a
```

### O1: D-AV-02

DECISIONS § D-AV-02 now reads that only B1a may proceed provisionally, as engineering that does not settle syntax. Its artifact declares `Provisional on: D-AV-02` (enforced as E-PROV), and B1a cannot be accepted until the decision is approved (gate `accept`). B1b, B1c and C1 have a `start` gate. EXECUTE § 4.2 states the exception, which reconciles it with "never code a proposal as if approved". The B1a, B1b and B1c prompts are updated. Nothing is approved. The 4 provisional scenarios pass.

### O2: traceability and source fingerprint

- New SPEC § 10 maps all 34 requirements (R-PROD, R-SEM, R-TEST, R-UI, R-TRIAL, R-IND) to owning slices and cases. It is enforced as E-TRACE: every case listed must be owned by a listed slice.
  - R-PROD-1 → A2a, B2, B10, C1.
  - R-PROD-2 → B10, C5, D3, D4.
  - R-PROD-4 → A3, B5.
  - R-IND-3 had no case, so AVC-L13 (B3) was added.
- The source fingerprint is no longer in actual results (B6 step 3). AV-B9 attaches it as submission provenance.
- AVC-I03 (B9) is the control: actual bytes are identical, provenance changes, the stale association is invalidated, and no rule changes. AVC-C12 (B6) proves the executor has no source input.

### Consistency audit

| Check | Result |
|---|---|
| Every slice has a prompt, owner cases, and headers matching tracker, decisions and cases | checker PASS |
| No cycles; every prerequisite exists | checker PASS |
| Dispatcher agrees with the roadmap (both schedules, convergence) | self-test PASS (schedules, E-CONVERGE) |
| Repairs executable; reopening cannot bypass gates | lifecycle 30/30 |
| Provisional work cannot pass as approved | provisional 4/4 |
| Native execution precedes UI and trial | E-CONVERGE; "16" scenarios |
| Human gate genuine (kind `human` needs a human reviewer) | unchanged rule, E-ACCEPT |
| UI bounded | unchanged (SPEC § 7, C2a–C5) |
| PAL C3 separate | unchanged; not referenced as done |
| A0 executable without K1c or any decision | A0 requires AV-PLAN only; no gates |

### Verification (Repair 1)

| Check | Result |
|---|---|
| `check-pack.py --planning` (after setting AV-PLAN `in-review`) | PASS, "resubmission after 1 review round(s)" |
| `check-pack.py` (full; merge-base with `origin/main` = baseline) | PASS |
| `check-pack.py --self-test` | 164 passed, 0 failed: states 72 (9 states × validity, planning applicability, 6 faults), structural faults 20, planning 10, lifecycle 30, provisional 4, schedules 6, scope 22 |
| Restoring each defect in a copy of the repaired checker (10 mutations: F2 ×2, F3 ×2, F4 ×3, F5 ×2, O1, O2 via trace) | 10/10 detected (self-test exit 1). The stale-upstream mutation is caught through the fail-closed `--is-ancestor` branch rather than the stale message |
| `--next` | REVIEW AV-PLAN (REVIEW.md § 7) |
| Links | PASS (part of the checker) |
| `git diff --check` and trailing-whitespace scan | clean |
| `reviews/AV-PLAN.md` vs `da8ada12` | byte-identical |
| Branch diff vs `6a7be52` | confined to the pack |
| Clean-checkout reproduction | see the commit description |

**Limitations.**
- The checker proves structure only.
- Paper examples (binding, schedules, graph) are specifications, not executions.
- Rechecks rely on reviewers recording `reaffirmed` honestly.
- Ordering evidence for predictions makes backdating detectable, not impossible.

## Repair 2 — 2026-12-20

Repair of the single blocking finding R1 from [Re-review 1](../reviews/AV-PLAN.md) at `4911c0ba` (changes-requested). Executor: Claude Opus 5.5 planning session (the same executor as the original plan and Repair 1, not a reviewer). Pre-claim SHA `4911c0bac6bb7a006218da5d08525aff2de1d51a`; claim commit `284a5ac`. This is a planning and specification repair only. No slice was executed, no decision was approved or widened, the checker is unchanged, the review record is untouched, and the historical Repair 1 binding example above is unchanged.

**Superseded conclusions.** In Repair 1, the SPEC § 6.9 row "Prediction revision: D, made before execution; counted: Yes", and every statement that a pre-execution prediction change counts as original, are superseded by SPEC § 6.10. Repair 1's F1 to F5 and O1 to O2 resolutions otherwise stand.

### R1 counterexample (reproduced on paper at `bcf6f67`)

- **P1:** the author locks a prediction of `True`.
- **Q:** the author writes and commits the first native program.
- **P2:** before any run, the author changes the prediction to `False`.
- **B:** P2 is bound to Q.
- **E:** first run.

Order: P1 → Q → P2 → B → E.

- **SPEC § 6.7 (at `bcf6f67`):** "The author commits predictions **before the PPL program exists**." P2 fails this.
- **SPEC § 6.9 (at `bcf6f67`), row "Prediction revision | D, made before execution | New commitment; old one kept | Yes (it is still pre-execution)":** P2 satisfies this.
- **Consequences:**
  - A change prompted by seeing one's own implementation could be counted as an independent prediction, which defeats the source-first control in § 4.3.
  - Alternatively, a reader applying § 6.7 strictly rejects a revision that § 6.9 promises to support.
  - Two readers reach different results from the same evidence.
- **Root cause.** The rule had one boundary (execution) where independence needs two: the start of PPL authorship, which ends independence, and the first observed result, which ends the post-authorship but pre-execution window. Original-prediction identity was also not separated from "latest prediction".

### Corrected rule (SPEC § 6.10, authoritative)

- **Boundary events.** Q₀ is the start of PPL authorship. X₀ is the first observed evaluation result.
- **Categories:**
  - **Draft:** before the lock and not designated. Retained, never counted.
  - **A. Original independent prediction:** in the single baseline designated and locked before Q₀. Counts only when independence is `verified`.
  - **B. Post-authorship, pre-execution revision:** at or after Q₀ and before X₀. Revised track only, never counted.
  - **C. Post-execution revision:** at or after X₀, with its reason. Revised track only, never counted.
- **Placement rule.** An item is placed in the earliest category whose ordering evidence is complete and uncontradicted; otherwise in the later one. The evidence is git ancestry, binding and execution records, the author's disclosure and the facilitator's record. A timestamp alone never places an item earlier.
- **Authorship boundary.** Each of these starts Q₀: the first declaration, a program draft (committed or not), translating any clinical condition, editing a template to represent the source, or the first compiler run on such a program. These do not: reading the guide, unrelated examples, learning syntax, preparing cases, writing predictions. The ban on AI and implementation-agent translation is unchanged.
- **Independence status:**
  - `verified`: git order, disclosure and facilitator record all agree.
  - `not-independent`: disclosed or observed earlier authorship, even when the git order looks correct.
  - `unverified`: evidence missing or contradictory.

  Only `verified` supports a claim of original independent accuracy. No invasive monitoring is required: a signed disclosure plus the facilitator's record is enough.
- **Multiple drafts.** The author designates exactly one baseline and locks it before Q₀. Drafts keep their provenance and add no observations. A second baseline, a baseline locked at or after Q₀, or a non-baseline item placed in the original track is refused or detected. Drafts need no owner approval.
- **Identity and binding.**
  - An original item's identity is `(baseline fingerprint, case ID, target ID)`, immutable.
  - A revision records its ID, predecessor, category, reason, program and case versions, binding revision, `resultsObserved`, and `originalEligible = false`.
  - The original track binds exactly the baseline items. It may be re-bound to corrected programs but never gains, loses or substitutes an item.
  - The revised track holds the revisions, and its runs are labelled exploratory.
  - Neither track reaches the executor (§ 4.4 is unchanged).
- **Measures**, reported separately:
  1. Original independent agreement on the first execution, fixed once observed.
  2. After-correction agreement, one series per program revision.
  3. Revised-expectation agreement.
  4. Execution history.

  The denominator of measures 1 and 2 is every baseline item. Unsupported, incomplete, failed, withdrawn, remapped or unverified items stay in it with an explicit status and reason, and are never matches. D-AV-08 keeps the rest of the scoring policy but cannot remove an item.

### Worked examples (specification evidence; no execution, no human observation)

The full table is in SPEC § 6.10. Summary:
- Drafts P1 (k1 True) and P2 (k1 False); baseline L: k1 = False, k2 = Unknown{Missing}.
- Program v1 written (Q₀); P3 (category B) sets k1 = True.
- E1 (X₀): k1 True, k2 Unknown{Missing}.
- P4 (category C) sets k2 = False.
- Program v2; E2: k1 False, k2 False.

| Measure | Result |
|---|---|
| 1. Original independent (E1 vs L) | 1/2: k1 mismatch, k2 match. Fixed |
| 2. After correction (E2 vs L) | 1/2 |
| 3. Revised: E1 vs P3 | k1 match |
| 3. Revised: E2 vs P3/P4 | k1 mismatch, k2 match |

**Contrasting example.** At E1, revision P3 passes k1 in the revised track, yet measure 1 stays 1/2 and the k1 mismatch remains visible.

**R1 counterexample under the rule.** P1 (True) is the baseline. P2 (False) is category B. The original track uses P1, and the revised track P2.

### Acceptance cases

New cases (88 → 106):

| # | Requested coverage | Case (owner) |
|---|---|---|
| 1 | Single prediction before authorship | AVC-C17 (B9) |
| 2 | Drafts, then a locked baseline | AVC-C18 (B9) |
| 3 | Changed after the first draft, before execution | AVC-C19 (B9) |
| 4 | Changed after compiler feedback | AVC-C20 (B9) |
| 5 | Changed after an observed outcome | AVC-C21 (B9) |
| 6 | Baseline replacement | AVC-C22 (B9, fault) |
| 7 | Program correction with an unchanged baseline | AVC-C13 (reworded) |
| 8 | Revision turns a mismatch into a match | AVC-C24 (B9, contrasting) |
| 9 | Case removed or remapped | AVC-C25 (B9) |
| 10 | Same target ID | AVC-C26 (B9) |
| 11 | Baseline committed after disclosed earlier authorship | AVC-C27 (B9) and AVC-H09 (D2, human) |
| 12 | Missing or contradictory evidence | AVC-C28 (B9) |
| 13 | Exploratory run of a category B revision | AVC-C29 (B9) |
| 14 | Re-binding to a corrected program | AVC-C23 (B9) |
| 15 | Revised item counted as original | AVC-C30 (B9, fault: negative control) |

Specification cases: AVC-C31 (A3 formats and a worked example per category) and AVC-C32 (A4 measures, denominator, contrasting example). Human case: AVC-H10 (D4, separate measures). Reworded: AVC-C14 (category C), AVC-H02 (lock before Q₀), AVC-H03 (revision categories). SPEC § 10 traceability rows R-TEST-1, R-TEST-6, R-TRIAL-2 and R-IND-5 are extended.

### Prompt ownership

| Prompt | Repair 2 change |
|---|---|
| AV-A3 | Formats for designation, drafts, categories, revision identity, disclosure and facilitator records (C31) |
| AV-A4 | Original vs revised tracks, the four measures, fixed denominator (C32); scoring stays D-AV-08 |
| AV-B9 | Classification, independence status, tracks, measures (C17–C30); faults C22 and C30 |
| AV-D1 | Authorship boundary in participant instructions; disclosure and facilitator forms |
| AV-D2 | Drafts, lock before Q₀, category B recording, disclosure and facilitator record (H09) |
| AV-D3 | Revision categories; category B runs labelled exploratory |
| AV-D4 | Four measures reported separately (H10) |
| AV-D5 | Discrepancies tagged by measure; discrepancies resolved by revision stay listed |
| AV-C1, AV-C4 | Guide teaches the lock before authorship; page shows both tracks |
| Also aligned | SPEC §§ 4.1, 4.3, 6.7, 6.9; EXECUTE § 4.3; ROADMAP diagram |

No new slice, no roadmap or dependency change, and no change to DECISIONS. D-AV-03 stays physical formats only; D-AV-08 keeps scoring beyond the fixed denominator.

### Verification (Repair 2)

| Check | Result |
|---|---|
| `check-pack.py --planning` | PASS, "resubmission after 2 review round(s)" |
| `check-pack.py` (full; merge-base = `6a7be52`) | PASS |
| `check-pack.py --self-test` | 164 passed, 0 failed (baseline set unchanged; no checker change) |
| `--next` | REVIEW AV-PLAN (REVIEW.md § 7) |
| Links and anchors | PASS (in the checker). A SPEC link into this artifact was replaced by plain text, because self-test fixtures stub the artifact |
| `git diff --check`, trailing-whitespace scan | clean |
| `reviews/AV-PLAN.md` vs `4911c0ba` | byte-identical |
| Branch diff vs `6a7be52` | confined to the pack |
| Clean-checkout reproduction | see the commit description |
| Semantic coverage | the worked examples above, not automated tests |

**Regression.**
- F1 to F5 and O1 to O2 resolutions are untouched: § 4.4 executor inputs, native convergence B10, both schedules (self-test), lifecycle and reopening (self-test), fail-closed scope (self-test), human gates, A0 requiring only AV-PLAN.
- No decision status, gate or text changed.

**Limitations.**
- Independence rests on recorded order plus honest disclosure. Git cannot prove that no draft existed elsewhere, so such cases are `not-independent` or `unverified`, never silently counted.
- The examples are planning evidence. The rule is enforced only once A3, A4 and B9 are implemented and reviewed.
