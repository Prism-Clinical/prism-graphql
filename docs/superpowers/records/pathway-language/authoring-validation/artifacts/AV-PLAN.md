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
