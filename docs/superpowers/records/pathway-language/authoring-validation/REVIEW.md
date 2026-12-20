# Independent review protocol

Review the requested slice, or the action `check-pack.py --next` names. The reviewer is a different agent session or person from the executor of the target slice and from the author of any repair under review. Review is read-only for the slice's work products. The reviewer writes only `reviews/<ID>.md`, its line in [reviews/README.md](reviews/README.md) and tracker updates.

## 1. Target verification

1. Record the exact target commit (40 characters) and the slice's claim base. Fetch, and confirm that the target commit is on the slice branch and that the tracker at the target shows `in-review` (or `awaiting-human-review` for kind `human`).
2. Run `git diff --name-only <claim base> <target>`. Every changed path must be inside the prompt's *Authorized outputs*. Any other change is a blocking finding.
3. Run `check-pack.py` at the target. A failure is a blocking finding unless it existed at the claim base and is unrelated to the slice.

## 2. Semantic checks

1. Does the artifact deliver the prompt's *Required work* and *Expected behavior* without absorbing *Exclusions*?
2. Are the prompt's acceptance cases each accounted for, with evidence that would fail if the behavior were wrong? A case marked `pass` without a failing counterpart (fault or negative control) is at most `partial`.
3. Does anything let an expectation, the original source document or a display label influence actual outcomes ([SPEC.md § Independence](SPEC.md#4-independence-and-validation-architecture))?
4. Does any change alter an accepted evaluation semantic, identity or digest without an approved amendment ([SPEC.md R-SEM-1](SPEC.md#r-sem-1))?
5. Can an authoring hole, invalid input, missing expectation or failed execution present as success?
6. Are claims labelled by evidence class ([SPEC.md § Evidence classes](SPEC.md#5-evidence-classes))? Success in one class is never presented as proof of another.
7. Are decisions used actually `approved` in [DECISIONS.md](DECISIONS.md), rather than merely proposed by the executor?
8. For implementation: do the tests use the real entry point, and do the fault injections show the checks failing? Rerun at least one fault injection yourself.

## 3. Mechanical checks

Rerun the prompt's verification commands at the target commit on a clean checkout. Record command, runtime version and result. Compare counts with the artifact. A discrepancy is a finding.

## 4. Findings

Each finding has an ID (`F1`…), severity, location (file and line or command), a reproducible input or command, the actual and expected outcomes, and the violated requirement, case or prompt line.

- **blocking**: violates an acceptance case, requirement, boundary, approved decision or evidence rule.
- **optional**: an improvement that no accepted requirement demands. It cannot block acceptance.

A missing feature is a defect only if an accepted requirement asks for it.

## 5. Verdicts

| Verdict | When | Tracker effect |
|---|---|---|
| `accepted` | No blocking finding. Every start and acceptance gate is satisfied (see `check-pack.py`). Required decisions are approved. | Row → `accepted`; promote successors whose gates are all satisfied (`queued → ready`) |
| `changes-requested` | At least one blocking finding | Row → `changes-requested` |
| `awaiting-decision` | Acceptance depends on an owner decision not yet approved | Row → `awaiting-decision`, naming the decision |
| `awaiting-human-review` | Kind `human` and genuine human observations are missing | Row unchanged or → `awaiting-human-review` |

The reviewer cannot approve owner decisions, give clinical approval or supply human observations. A slice of kind `human` can be accepted only by a review recording `Reviewer kind: human` and naming a person who did not execute the slice. The checker rejects self-acceptance by comparing the artifact's `Executor:` line with the review's `Reviewer:` line. That is a structural guard. Independence of judgment is the reviewer's own responsibility.

## 6. Re-review and reopening

- Re-reviews append a dated `## Re-review N` section with the new target commit. Never erase earlier findings. State for each earlier finding whether it is resolved, with evidence.
- Reopening an accepted slice (`accepted → reopened`) requires a reviewer or the owner to record the defect or upstream change, the commit where it was observed and the affected descendants. Then apply [EXECUTE.md § 9](EXECUTE.md#9-when-a-prerequisite-reopens): demote ready descendants, suspend active ones. Accepted descendants keep their historical acceptance but carry an outstanding recheck and cannot satisfy gates ([TRACKER.md § Historical acceptance](TRACKER.md#historical-acceptance-and-current-eligibility)).
- **Recheck.** When `--next` offers `RECHECK <ID>`, decide: *reaffirm* (append a review entry with `Verdict: reaffirmed` and the no-impact finding, then history `accepted → accepted — reaffirmed: <ancestors> (…)`), or *reopen* the descendant. A full re-review is needed whenever the reopened ancestor's repair changed an input the descendant consumed.

## 7. Planning-package review

The first review is of this package itself (tracker row `AV-PLAN`). Record it in `reviews/AV-PLAN.md`. Check:

1. The baseline in [README.md § Baseline](README.md#baseline) matches the repository: branch created from the recorded `origin/main`, no files changed outside the pack directory (`git diff --name-only <baseline> <target>`).
2. Requirement coverage: every requirement in SPEC has at least one owning slice or case, and every case has an owner and gate.
3. Dependency correctness: no slice can start before its inputs exist; K1c gates only what needs it ([DEPENDENCIES.md](DEPENDENCIES.md)).
4. Prompt sufficiency: each prompt can be executed and reviewed without the planning conversation.
5. Owner-decision gates are necessary and not avoidable.
6. The checker passes, its self-test passes, and you have independently confirmed at least two of its fault detections by editing a scratch copy.

On `accepted`, set `AV-PLAN → accepted` and promote `AV-A0 → ready` in the same commit. Do not execute A0. On `changes-requested`, the planner repairs under EXECUTE.md § 7 using row `AV-PLAN`.

**Re-review of a resubmission** (EXECUTE § 7.1 state D): append `## Re-review N` with the new target, claim base and verdict; state for each earlier finding whether it is resolved, with evidence. Never edit an earlier round. `check-pack.py --planning` must pass, and the repair diff since the claim base must be confined to the pack, with the original review byte-identical.

## 8. Commit

Commit the review record, index line and tracker change together (`docs: review AV-<ID> — <verdict>`), push normally, report the next eligible action from `check-pack.py --next`, and stop.
