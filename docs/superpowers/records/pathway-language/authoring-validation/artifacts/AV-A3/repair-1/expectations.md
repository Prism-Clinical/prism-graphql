# AV-A3 Repair 1: expectations before the repair

Committed before the schemas, the checker or the artifact were changed and before any revised check ran. Review commit `52adc30deeeaf941ac0d58fe00aa96a93337096d`; repair claim `603034222838c061b8296cb25a7189d3736604e2`. These predictions are kept as written; differences are reported in [AV-A3.md § Repair 1](../../AV-A3.md).

## 1. Submitted behaviour, reproduced first (already observed)

Python 3.12.3, `jsonschema` 4.10.3, Node 20.20.0, submitted `check-formats.py` and `schemas.json`, unmodified.

| Input | Observed | Where |
|---|---|---|
| F1: `worked/cases.json` with `records[0].assertion` = `{"expected":{"value":"True"}}` | Accepted by the checker and by `jsonschema` | `schemas.json` `$defs/record`: `"assertion": {}` allows anything |
| Same object, or a list holding it, at other positions | `snapshot`, `context` (list), `records` and `coverage` (object), `episode`, `encounter`, `key` (list), `permissions`, `concept.code`, `appliesTo`, `sources`, `status`: accepted by both | Same cause: `{}`, and `if object then …` with no rule for the other types |
| F2 A: `worked/history.json` entries 1–3, supplied disclosure and facilitator record | `verified`; `q0` is null | `check_history`: `git_ok = True` at the start, tested only `if lock and q0` |
| F2 B: full history, `facilitator-record.json` in both positions | `verified` | `independence`: `author not in said` is list membership, not a role |
| Audit: author disclosure in both positions | Crash, `KeyError: lockBeforeProgramWork` | Same line |
| Audit: no facilitator document | `verified` (listed as correct in `examples.json`) | Absence was read as "none took part" |

Of the 21 new invalid documents (§ 2), the submitted files accept 18. `case-actor-expectation`, `case-grant-expectation` and `configuration-limit-expectation` were already refused and are controls. The original totals reproduce: 85/85, 39/39, 71/71, four probes as predicted.

## 2. Structural separation (F1)

**Rule to be implemented.** At a position where the evaluator reads one value, a case may hold text, an integer, true, false, null, an empty object or an empty list. The two empty containers stand for "wrong container" and hold no data. Everything else that is an object or a list has a fixed member list or a fixed item rule.

- Every `invalid` row added to [examples.json](../examples.json) with rule `N27` is refused with exactly its `expect` string, by the checker and structurally by `jsonschema`. 21 documents.
- [cases.all-members.json](cases.all-members.json) (every admitted member) and [cases.malformed-values.json](cases.malformed-values.json) (15 malformed inputs) are accepted by both.
- Sweep: at **every** position of `cases.all-members.json`, replacing the content by an object or list with prediction content, and adding an unknown member to every object, is refused by both. No exception.
- No position reachable from `$defs/cases` or `$defs/configuration` admits an arbitrary object or list. The submitted schema has such positions; the check must list them.
- The reviewer's exact mutation of `worked/cases.json` is refused at `/cases/0/input/records/0/assertion enum`.
- All original examples keep their verdict and all fingerprints, with one exception in § 3.

**Kinds of bad input kept apart.** In `cases.malformed-values.json`: `records-not-a-list` is `invalid-case`; `episode-context-empty` and `unknown-reason-number` are `configuration-error` from the engine; `answer-*`, `code-number`, `concept-text`, `episode-number`, `visit-empty-object` and `kind-number` evaluate normally and give `q.veltry-step` Unresolved with `Invalid` as the only cause; the two `coverage-*` cases evaluate normally, cause not predicted. Program: `worked/program-2.json`.

**Nothing is lost for the evaluator.** At each value position, the engine gives the same result class, outputs and causes for `{"expected":{"value":"True"}}` as for `{}`, and inside a list of plain values the same for that object as for `7`. So refusing the first removes no testable evaluator behaviour.

**Not claimed.** Text can still hint at an answer. No check looks at the content of text.

## 3. Independence (F2)

Predictions per combination: [matrix.json](matrix.json), 56 rows, with history validity, status and one reason that must be reported. One existing row of `examples.json` changes: full history, author disclosure `/1`, no facilitator document, from `verified` to `unverified`, because nothing states that no facilitator took part. The other five existing rows keep their status.

**From SPEC § 6.10 directly:** one baseline, locked before Q₀; status needs git ancestry of the lock before every recorded program artifact, an author disclosure with no earlier authorship, and a consistent facilitator record where one was present; a disclosure or facilitator record of earlier work gives `not-independent` even if git looks right; missing or contradictory evidence gives `unverified`; a timestamp never places an item earlier; only category A under `verified` counts; the first **execution record** is one of the ordering points.

**Read into SPEC by this repair, for the reviewer to judge:**

1. "Every recorded program artifact" cannot be satisfied by an empty set. No Q₀ evidence means `unverified`.
2. Whether a facilitator took part must be stated. The author's disclosure gets a second version for this, `ppl-av-independence/2` = `/1` plus `facilitatorPresent` (`yes`, `no`, `unknown`). Version 1 stays valid and says nothing on the point.
3. If the author says no facilitator took part, but someone else recorded an entry up to Q₀, that is a contradiction.
4. An adverse statement about this baseline counts wherever it was filed.
5. An execution record alone already ends category B.

**Open, not decided here:** the category of a revision between lock and Q₀ (§ 4).

## 4. Revision after the lock, before authorship (O1)

[pre-q0/](pre-q0/) is a second fictional submission. This commit is the lock of its baseline P1 (`glim-p1`):

`{"scheme": "ppl-av-predictions/1", "sha256": "2959617b01bfdbf42c49a91746e0455e30a2fb83f4bdd9d1672b098c0d2af2ed"}`

No program for `glim-plan.txt` exists in this repository at this commit. Next, one commit each: P2, the program, the binding, the run.

| Item | P1 (baseline) | P2 | Predicted actual | Original record | Revised record |
|---|---|---|---|---|---|
| `nod-affirmed/f.glim-nod` | True | — | True | same | — |
| `nod-not-recorded/f.glim-nod` | False | Unknown {Missing} | Unknown {Missing} | different | same |

The original record stays one same, one different, of two items. P2 changes neither number. P2 names no program and no binding. **Agent dry run**: the disagreement is planned.

## 5. Totals expected after the repair

| Command | Submitted | Expected |
|---|---|---|
| `check` | 85 | 124 = 85 + 10 valid + 21 invalid + 1 independence row + 1 case-input row + 6 properties |
| `check --stage-1` | 39 | 70 = 39 + 5 valid + 20 invalid + 6 properties |
| `cross` | 71 | 103 = 71 + 31 documents + 1 sweep |
| matrix | — | 56 |
| `probe-outcomes.cjs` (4 modes) | as predicted | unchanged output |

Fault checks: putting back each original defect alone (open values; `git_ok = True` without Q₀; membership instead of role; absence read as "none") must make the matching new checks fail and leave the unrelated ones passing.
