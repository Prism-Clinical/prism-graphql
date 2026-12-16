# K1b batch execution protocol

Use with exactly one batch prompt in [prompts/](prompts/). The owner instruction can be as short as:

> Execute the next eligible K1b batch under composition/K1b/EXECUTE.md.

Composition [EXECUTE.md](../EXECUTE.md) applies in full (claim, blockers, decisions, repair mode, commit rules). This file adds what every batch needs. If the two disagree, the stricter rule applies, and the disagreement is a planning defect to report.

## 1. Find the batch

Fetch `origin`. Read the [batch tracker](TRACKER.md) and the [Composition tracker](../TRACKER.md) on the latest pushed branch. Apply the dispatch rule ([README §6](README.md#6-transitions) rule 1); `check-batches.py --next` prints it. Never rely on a status reported in chat. Run `python3 docs/superpowers/records/pathway-language/composition/K1b/check-batches.py` before claiming:

- **0 errors:** claim the item `--next` names, and only that item.
- **Errors, and the next action is a batch:** do not claim it. Report the errors as a planning defect (the reviewer returns PLAN for repair) and stop.
- **Errors, and the next action is a PLAN or K1a repair whose subject is those errors:** claim the repair anyway and name the errors in the claim entry. A defect in the planning machinery must not block its own repair. The repair must end with 0 errors.
- **A source-hash or method-lock error:** stop and report it as a blocker (§7). Never update a pinned hash yourself.

## 2. Claim

Verify a clean worktree and record `git rev-parse HEAD`. Change only the batch row to `in-progress`, add a dated log entry (batch, branch, base SHA) in the batch tracker, commit (`docs: claim K1b.n …`) and push **before** any analysis.

## 3. Read

1. The batch prompt and this file.
2. [PROTOCOL.md](../artifacts/K1/PROTOCOL.md) r2 in full, [records.schema.md](../artifacts/K1/records.schema.md), and the [K1a artifact](../artifacts/K1a.md) §§8–9 with the [K1a review](../reviews/K1a.md) (all rounds).
3. The accepted pilot [records](../artifacts/K1/records/GBS-Pregnancy-Care-Plan.json) as a worked example of every structure.
4. The artifacts and reviews of earlier accepted batches: their findings are lessons, not precedents that override the protocol.
5. The source file named in the prompt, in full. Do not read the other unassigned sources; consult earlier batches' sources only to check a cross-reference that a review requires.

## 4. Locked method and K1a lessons

Use PROTOCOL r2, `k1-records/2` and `check-records.py` exactly as pinned in the [method lock](TRACKER.md#method-lock). The checker proves mechanical consistency only; semantic accuracy is for the independent review. Apply these lessons from both K1a reviews to every record:

| # | Lesson | Rule |
|---|---|---|
| L1 | Preserve ambiguity; never choose a reading the text does not settle. Record-level logic only for stated connectives, counts or fixed rules. | PROTOCOL [§6.4](../artifacts/K1/PROTOCOL.md#64-logic), [§9](../artifacts/K1/PROTOCOL.md#9-ambiguity) |
| L2 | Keep reading-dependent patterns in `readingDependentPatterns`, never in definitive counts. | §7.17, §12 |
| L3 | Audit every `statement` as well as the logic: it holds under every recorded reading, adds no connective, qualifier, anchor or condition, and keeps the words that carry an ambiguity (K1a §9). | §2, §9 |
| L4 | When splitting a compound instruction, carry applicability, exclusions and prerequisites into every part; declare the group with its `shared` conditions. | §5.1, §8.3 |
| L5 | Check the **polarity** of inherited guards, not just their presence (an "Otherwise" branch is `not` the earlier branch). The checker verifies presence only. | §5.1, §5.3 |
| L6 | Modality evidence is not a condition: cite a cue in `modalitySource`; never create a condition to carry it. | §4 |
| L7 | Historical guideline changes, background and descriptive text are not active requirements (`guideline-history` and the other exclusions). | §2, §3 |
| L8 | Keep `explicit` and `interpretation` apart; an anchor or scope that you supply is an interpretation or an ambiguity, never explicit. | §6.4, §11 |
| L9 | Record missing information as an omission citing the surrounding text; never state the missing content. | §7.15, §10 |
| L10 | Never infer clinical meaning to complete a record. | SPEC [§6](../SPEC.md#6-source-grounding-and-provenance) |
| L11 | Keep what the source says separate from whether the language can express it; capability belongs to K1c. | K1c prompt |

No batch introduces a private exception, a new classification rule, a new pattern or `other` label used as a rule, or a diagnosis-specific field. A genuine method limitation stops the batch ([README §7](README.md#7-methodology-defects)).

## 5. Produce

1. `artifacts/K1/records/<stem>.json` (path from the prompt): `schema` `k1-records/2`, `protocol` `PROTOCOL.md r2`, the prompt's `idPrefix`, coverage partitioning every line, groups, records.
2. Run the PROTOCOL [§13](../artifacts/K1/PROTOCOL.md#13-self-review-before-submitting-records) self-review questions and the L3/L5 audits on every record; list the outcome in the artifact.
3. `artifacts/K1b/K1b.n.md` from [ARTIFACT-TEMPLATE.md](ARTIFACT-TEMPLATE.md), with all required sections. Counts come from the checker summary, never from hand counting.

## 6. Verify

Run from the repository root (`$K` = `docs/superpowers/records/pathway-language/composition`):

| Check | Command | Expected |
|---|---|---|
| Corpus hashes and classification | `python3 -I $K/artifacts/K1/check-records.py --corpus-hashes` | 10 OK, pass |
| This batch's records | `python3 -I $K/artifacts/K1/check-records.py <records>` | pass; summary copied into the artifact |
| Pilot and earlier accepted records, unchanged | `python3 -I $K/artifacts/K1/check-records.py <every accepted records file>` | pass |
| Checker self-test | `python3 -I $K/artifacts/K1/check-records.py --self-test` | 89/89 |
| Negative controls on this batch's records | `python3 -I $K/K1b/check-batches.py --controls <records>` | each applicable control fails with its code; the unmodified copy passes; not-applicable controls are named with a reason |
| Batch pack | `python3 $K/K1b/check-batches.py` | 0 errors |
| Change scope | `python3 $K/K1b/check-batches.py --scope K1b.n <claim base> HEAD` | 0 errors ([README §6.1](README.md#61-work-types-and-change-scope)) |
| Composition pack | `python3 $K/check-pack.py` | 0 errors |
| Protected inputs | `node $K/artifacts/K0/check-protected.js` | 0 problems |
| Whitespace | `git diff --check`; `bash .github/scripts/ppl-whitespace.sh` | clean |

Record exact commands and results. A blocked submission runs the checks that still apply (always `--corpus-hashes`, `check-batches.py`, `--scope`, `check-pack.py`, protected inputs, whitespace) and names each check it could not run, with the reason. No Node package suite is needed (documentation-only, Composition EXECUTE §5).

## 7. Stop conditions and blocked submissions

Stop when any of these occurs. Submit the batch for blocker confirmation (below), or set it `awaiting-decision` for an owner question:
- the source hash differs from the inventory;
- any method-lock hash differs;
- the pilot or an earlier accepted record file fails the checker;
- a method limitation arises (README §7);
- the source seems to need further subdivision (README §8);
- finishing would require reading or changing anything outside the prompt's authorized files.

Do not fake partial success: a batch is complete only when every line of its source is covered.

**Blocked submission** ([README §6](README.md#6-transitions) rule 6):
1. Set the row `in-review` and add `blocker requested` to its evidence cell.
2. Add a `## Blocker` section to the batch artifact (K1b.8: `artifacts/K1b.md`) with every field below, as `- **Field:** value` lines. `check-batches.py` requires each one:
   - **Batch:** the batch ID;
   - **Source:** the manifest file in backticks (K1b.8: all eight care-plan sources);
   - **Blocker:** the exact blocker;
   - **Location:** file and lines, or the check and its output;
   - **Evidence:** the minimal reproducible evidence (excerpt, command and output);
   - **Provision:** the PROTOCOL, schema, README or EXECUTE rule that stops the work;
   - **Completed:** the work completed;
   - **Incomplete:** the work not completed;
   - **Affects:** whether K1a, the GBS pilot or earlier accepted batches are affected, and which;
   - **Recovery:** the proposed recovery (K1a repair, owner decision, corpus correction, PLAN repair, rejection and completion).
3. Leave partial records as they are, or absent. Do not create placeholder records. Do not weaken or bypass a check.
4. Run `check-batches.py` and `--scope`. Commit and push.

The submission waits for the reviewer's confirmation (REVIEW §5); it never unlocks a successor.

## 8. Commit, hand off, stop

Commit the files your work type allows ([README §6.1](README.md#61-work-types-and-change-scope)): for an extraction, the records file, the batch artifact, the batch row and its log entry (`docs: execute K1b.n …`). The description carries the full outcome report (counts, checks, findings, open decisions, tracker change, next handoff), per the repository CLAUDE.md. Push. Set the row `in-review`, never `accepted`. Report the commit, artifact, counts, checks and decisions, then stop. The next step is independent review under [REVIEW.md](REVIEW.md); do not start the next batch.
