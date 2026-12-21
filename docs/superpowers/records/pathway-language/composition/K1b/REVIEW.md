# K1b batch review protocol

The owner instruction can be as short as:

> Review the current K1b batch under composition/K1b/REVIEW.md.

"Current" is the review that `check-batches.py --next` names ([README §6](README.md#6-transitions) rule 1). Composition [REVIEW.md](../REVIEW.md) §§1–2 and §§4–6 apply (independence, target commit, findings, verdicts, history). The reviewer never executed the batch and does not repair it.

## 1. Target and baseline

Fetch. Record the target commit and the claim base of the round. Identify the work type and the kind of submission:
- **completed:** no `blocker requested` in the row;
- **blocked:** `blocker requested` in the row, with a `## Blocker` section in the artifact.

Then run:

```
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --scope <ID> <claim base> <target>
```

Any scope error is blocking. The allowed files differ by work type ([README §6.1](README.md#61-work-types-and-change-scope)):
- an extraction changes only its records file, its artifact, its row and log entry, and decisions it raised;
- K1b.8 writes `artifacts/K1b.md` and `artifacts/K1/missing-information.md` and changes the K1b.8 and parent rows. All eight records files are read-only;
- a planning repair may change many planning files (§6).

Then run every check in [EXECUTE §6](EXECUTE.md#6-verify) that applies to the submission yourself, and compare with the artifact. For a blocked submission, go to §5 "Blocked submissions" after the checks; §§2–4 apply only to the work it completed.

## 2. Sample (not chosen by the executor)

```
python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --sample <records.json> <target-commit-sha>
```

The sample is seeded by the target commit SHA, so anyone can reproduce it and the executor cannot choose it. It lists:
- 10 records (all, if fewer), the existing minimum;
- three analyzed segments, for the source-to-record check;
- two excluded segments.

Paste the command and its output into the review. You may add records; never remove any.

## 3. What to verify

1. **Source and classification:** the source hash equals the inventory and the manifest; the class is `care-plan source`; the method-lock hashes are unchanged (`check-batches.py`).
2. **Line accounting:** the checker passes, so coverage is complete and non-overlapping. Read every excluded segment's reason against the text.
3. **Checker and controls:** reproduce the summary and `--controls` output. Each applicable control fails for its intended code.
4. **Record-to-source**, for each sampled record:
   - citation and excerpt at the lines;
   - the statement is neutral (lesson L3);
   - split and group;
   - inherited conditions present with the right polarity (L5; the checker verifies presence only);
   - role, scope, temporal flag;
   - provenance (L8);
   - modality and its evidence (L6);
   - relations;
   - patterns derived correctly.
5. **Source-to-record:** in each sampled analyzed segment, list every requirement you find in the source and match each to a record. An unmatched requirement is a missed record (blocking), unless an exclusion rule covers it. In each sampled excluded segment, confirm no active requirement is hidden there.
6. **Totals:** every count in the artifact equals the checker summary.

## 4. Targeted review (in addition to the sample)

- every structural ambiguity: are the readings complete, is no reading chosen in the logic or the statement, and are dependent patterns kept out of definitive counts?
- every `unstated-clinical` omission: does it cite the surrounding text without proposing content?
- every `interpretation` condition: is it labelled, with exactly one candidate where the protocol requires that?
- every `other` pattern, especially a new label: is it described, and not used as a private rule?
- any potential conflict, whether recorded or found by you (`conflicting-recommendations` needs both sides cited);
- at least two representative compound or nested branches, including any "otherwise/else" construct (L4, L5);
- at least two excluded passages beyond the sample, chosen for their risk of hiding a requirement (tables, summaries, "key points").

A complete independent re-extraction is not required. Recommend one only if the evidence shows a systematic error that sampling cannot bound, and record that evidence.

## 5. Record the verdict

Write `reviews/K1b/K1b.n.md` (K1b.8: `reviews/K1b.md`) with:
- the target commit, base and inspected files;
- the sample command and its output;
- every check with its result;
- the record-to-source and source-to-record results (record id or source line, verdict);
- the targeted-review results;
- findings in Composition REVIEW §4 form (severity, location, reproduction, actual vs expected, violated rule);
- what was not checked;
- one verdict line, appended below any earlier rounds, which are preserved:
  - `**Verdict — accepted**`;
  - `**Verdict — changes-requested**`;
  - `**Verdict — awaiting-decision**` (naming the `D-K1b-n`);
  - `**Verdict — blocker confirmed**`;
  - `**Verdict — blocker rejected**`;
  - `**Verdict — reopened** Reason: …` (README §6 rule 9; only below an earlier acceptance).

  `check-batches.py` reads the **last** verdict line.

Then:
- **update the trackers:** the batch row and a dated log entry in the batch tracker; the parent row too, if K1b.8 changed (README §5); one line in [reviews/README.md](../reviews/README.md);
- **on acceptance:** promote the next batch under README §6 rule 2;
- **on a blocker:** see "Blocked submissions" below;
- **on evidence against an accepted batch:** follow README §6 rule 9.

Run `check-batches.py` and `check-pack.py` on the result. Commit (`docs: review K1b.n …`), push, report the next handoff and stop.

### Blocked submissions

Check each `## Blocker` field (EXECUTE §7) against the evidence. Reproduce the evidence yourself (the excerpt at its lines, the command and its output) and read the cited provision. Then record one of three outcomes:
- **Confirmed.** Write `**Verdict — blocker confirmed**` and set the row `changes-requested`. Replace `blocker requested` in the evidence cell. Then act on the cause:
  - a method limitation: in the same commit, invalidate K1a (`accepted → changes-requested`, Composition REVIEW §6) and follow README §7;
  - an owner question: the executor's `D-K1b-n` row, with the batch `awaiting-decision`;
  - a source-hash failure: a corpus or manifest correction under Composition review, never a local hash edit;
  - a planning defect: reopen the accepted PLAN in the same commit (README §6 rule 11); if PLAN was never accepted, return it as an ordinary planning repair;
  - a defect in an accepted batch, found by K1b.8: reopen that batch under README §6 rule 9.
- **Rejected.** Write `**Verdict — blocker rejected**`, give the reason the method or plan already covers the case, and set the row `changes-requested`. Replace `blocker requested`. The executor completes the batch in repair mode.
- **Bounded repair of the submission.** Write `**Verdict — changes-requested**`, for example when evidence is missing or not reproducible. Replace `blocker requested`.

A blocked submission is never accepted, and it never promotes a successor.

### K1b.8 and the parent

The K1b.8 review is also the parent K1b review. Its scope is the consolidation (§1, README §6.1): no new source, no ninth records file, no extraction artifact path and no extraction-only controls are required. Apply §§3–4 to the consolidated records through the sample, and verify:
- the original K1b acceptance criteria ([prompts/K1b.md](../prompts/K1b.md)) and the accounting of K-012, K-013 and K-014;
- that every batch acceptance record exists and matches its batch's current records (`git log` of each records file since its acceptance commit is empty);
- that consolidation rewrote no accepted record (`--scope K1b.8` passes);
- that both outputs exist, and that the catalogue covers every `unstated-clinical` record and condition in all eight files.

On acceptance, set K1b.8 and the parent `accepted` in one commit, promote K1c under Composition REVIEW §6, and stop. A defect in a batch's records reopens that batch (README §6 rule 9), never a fix by the consolidator.

## 6. Planning-package review

When the batch tracker's PLAN row is `in-review`, review the subdivision (no batch is executed). Check:

1. the owner authorization [D-K1b-1](../DECISIONS.md#4-raised-decisions) (and, for the subdivision of K1b.7, [D-K1b-2](../DECISIONS.md#4-raised-decisions)) is recorded verbatim and nothing in the pack exceeds it;
2. every manifest entry appears exactly once in the inventory, in the right capacity, with the manifest hash. The GBS pilot is consolidated and not re-extracted; neither design discussion is extracted;
3. the prompts are self-contained with this pack and agree with the inventory (file, hash, prefix, paths, requires);
4. the dependency graph is serial, acyclic and satisfiable, with no bypass, no self-acceptance, no premature consolidation and no premature K1c;
5. the parent/child rule (README §5) cannot produce two eligible batches or a deadlock (including a K1a repair while the parent is `in-progress`);
6. the K1b acceptance criteria, K-012–K-014 ownership and the K1c gate are unchanged;
7. the K1a method is locked unchanged and the lessons are carried;
8. `check-batches.py`, `--self-test` and `--lifecycle` pass; `check-pack.py` and its `--self-test` pass; `--scope PLAN <claim base> <target>` passes; and at least one injected fault per checked invariant is caught (reuse or extend the self-test controls);
9. the work-type rules (README §6.1), the blocker path (rule 6, §7) and dispatch (rule 1) give exactly one next action in every lifecycle state, and say explicitly where a state waits for a reviewer or the owner.

Record the verdict in `reviews/K1b/PLAN.md`: append a new dated round and preserve the earlier ones. Then set the PLAN row. On a first acceptance, promote K1b.1 to `ready` (README §6 rule 2) and stop; do not execute it. On re-acceptance of the PLAN amended for D-K1b-2, also set the aggregate K1b.7 `subdivided` and promote K1b.7a (README §8.1.2), after verifying the part boundaries, prompts, ledger, cumulative-file procedure, cross-part ledger, partial-validation split and the `check-batches.py` part controls. On re-acceptance of a reopened PLAN, follow README §6 rule 11: name any accepted batch the amendment invalidates and reopen it under rule 9 (keep the others accepted), then stop. Dispatch resumes the stopped batch. A PLAN repair round under reopening also checks that the batch history is unchanged, and that no row became `ready` or `in-progress`.

## 7. K1b.7 parts (D-K1b-2)

[README §8.1](README.md#81-the-subdivided-source-k1b7) defines the subdivided source. Sections 1–5 apply to every part in full. This section adds to them and never reduces them: every requirement in §§1–5 to review every item of a kind (every structural ambiguity, every omission, every interpretation, every `other` pattern, every conflict) applies to every item of that kind in the part.

### 7.1 Part review

1. **Baseline (§1):**
   - the target is the part's submission commit; the predecessor part is currently accepted;
   - `check-batches.py` reports 0 errors, which means every earlier part's acceptance digest still matches;
   - `--scope <part> <claim base> <target>` passes.
2. **Sample (§2):** run on the part's range of the cumulative file:
   ```
   python3 -I docs/superpowers/records/pathway-language/composition/K1b/check-batches.py --part-sample <part> <target-commit-sha>
   ```
   It lists 10 records of the part (all, if fewer), three analyzed segments and two excluded segments, all inside the part's range. The executor cannot choose it. You may add items, never remove any.
3. **Validation (§3 items 2–3):**
   - reproduce `--partial <part>` and read the accepted checker's raw diagnostics;
   - the run prints the extracted extent (the part's end for an initial extraction; the last part with content for a repair). Until the extent reaches line 1678 the only permitted diagnostics are the single coverage-end line at the extent end and the E-EXCLUDED of an `open` forward citation matched exactly (record, condition, lines);
   - confirm the artifact does not present the partial run as a checker pass;
   - read every excluded segment of the part against the text.
4. **Record-to-source and source-to-record (§3 items 4–5):** on the sample, plus every boundary-adjacent segment (the first and last analyzed segment of the part), so that no requirement is lost at a boundary.
5. **Targeted review (§4):** every item of each kind in the part, plus:
   - **Expectations:** were they committed and pushed before the part's first record (check with `git log`)? Are they unchanged, with every deviation explained?
   - **Cross-part ledger:**
     - every earlier row is carried forward with its identity fields unchanged (README §8.1.4 carry-forward identity);
     - every relation between this part's records and another part's records has exactly one `recorded` row matching its origin, type and target; no two rows record one relation;
     - every row gated to this part has a source-grounded disposition, and every forward citation into this part's lines is `citation-verified` or a `defect`;
     - no dependency rests on shared terminology alone.
   - **Earlier-part changes:** each row is bound to one exact obligation (README §8.1.3 exact change authorization): the changed record is an endpoint of the recorded XD relation and the declaring part holds the other endpoint; a relation value is written only on the origin and equals that relation; a pattern is one r3 derives on that endpoint (README §8.1.3 endpoint table), not derived before the later relations, derived by the cited relation alone and still required by the full file (`wrong obligation` otherwise). Confirm the earlier part's acceptance digest equals its ledger value. Anything else is a defect that requires reopening that part, never acceptance.
   - **Later-reference updates (repairs):** each retargets a later relation from a retired ID of this part to its replacement, and nothing else in a later region changed (every later digest matches its baseline or pre-update view).
   - **Document identity:** `identity:` reports nothing (k1-records/3, PROTOCOL.md r3, HDP, the pinned source).
   - **Acceptance digest:** recompute it with `--digest <part>` at the target; it exits 0 and equals the ledger value. An exit of 1 (withheld digest) is a defect. Never accept a `--raw` value.
   - **Semantic verifier:**
     - reproduce it from a clean checkout under `python3 -I` and `python3 -I -O`;
     - confirm every fault fails at its intended assertion on a checker-valid mutation;
     - confirm the same-count substitutions are present;
     - confirm invalid input and failed clean baselines are reported separately.
6. **Totals (§3 item 6):** every count in the artifact equals the part's region and the partial run.

### 7.2 Verdicts on a part

- **Provisional acceptance.** Set the part `accepted`, verify its ledger digest and promote the next part (README §6 rule 2). The review names the accepted commit. The aggregate stays `subdivided`; K1b.8 and K1c stay where they are.
- **Changes requested.** As §5. The next part stays `queued`.
- **Blocked submission.** As §5 (Blocked submissions). A method limitation follows README §7; a planning defect (for example a block overflow) reopens PLAN under rule 11; an earlier-part defect reopens that part.

### 7.3 Cross-section defects, reopening and revalidation

- A defect found in an earlier accepted part — by any review, including a `defect` row in a later part — is recorded with its evidence. The reviewer reopens that part (README §6 rule 9; `**Verdict — reopened** Reason: …` appended to its review; row `changes-requested`). The verdict history stays append-only.
- Dispatch then takes the earliest repair. A later part that is `ready` returns to `queued`; one under review finishes its review.
- The re-review of the repaired part:
  - checks that only the reopened content changed: `--partial <part>` over the whole extent, with every other part's digest matching (apart from authorized additions and the pre-update view of declared later-reference updates);
  - updates the part's ledger digest;
  - names every later part holding a declared later-reference update, and reopens each in the same review (`changes-requested`) for a resubmission with its new digest and a re-review limited to the change. Until then `check-batches.py` reports it as not currently accepted;
  - follows the order in README §8.1.7, so that no dependency becomes valid silently.
- Unaffected parts stay accepted.
- If any part is reopened after the aggregate was accepted, that same review also appends `**Verdict — reopened**` to `reviews/K1b/K1b.7.md`, sets the aggregate `subdivided` and reopens K1b.7e for a new reconciliation (README §8.1.7).

### 7.4 Final source acceptance (K1b.7e)

The K1b.7e review is also the final review of the source. In addition to §7.1, verify the reconciliation section (README §8.1.6) item by item:
- **Coverage and the full checker:** reproduce the full accepted checker on the complete file (`--partial K1b.7e` with no permitted diagnostic, and `check-records.py`) and `--controls`; confirm coverage of lines 1–1678.
- **Inventories:** confirm the exact record and group inventories, and that each part's provisional counts reconcile with the final summary.
- **Cross-part ledger:** every row has a disposition, none is `open` or `defect`, every recorded relation is matched exactly once, and every forward citation is `citation-verified` with nothing excused by the full checker.
- **Cross-part review:** contradictions, repeated and refined requirements, classifications and references, timing and numeric boundaries, boundary losses, duplicates and omissions are all reviewed.
- **Earlier parts:** each earlier part's acceptance digest is reproducible at its accepted commit and now, and every part is currently accepted (README §8.1.7). Every authorized earlier-part change and later-reference update is explained. The document identity has not changed since K1b.7a.
- **Semantic verifier:** the full-file verifier passes, and the reconciliation faults are each caught at their intended assertion.
- **Cases:** K-012, K-013 and K-014 are credited for the source.

On acceptance, in one commit:
1. append `**Verdict — accepted**` to `reviews/K1b/K1b.7e.md` and to `reviews/K1b/K1b.7.md` (the latter citing the K1b.7e review);
2. set K1b.7e and the aggregate K1b.7 `accepted`;
3. promote K1b.8 under rule 2.

Setting the aggregate `accepted` while any part is not currently accepted is a premature aggregate acceptance, and `check-batches.py` rejects it. Accepting K1b.7e without the aggregate is also rejected. A provisional part acceptance never makes K1b.8 or K1c eligible.
