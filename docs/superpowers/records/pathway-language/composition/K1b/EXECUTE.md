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

## 9. K1b.7 parts (D-K1b-2)

This section applies to K1b.7a–K1b.7e. [README §8.1](README.md#81-the-subdivided-source-k1b7) defines the parts, the cumulative records file, the cross-part ledger and the split of validation responsibility. Sections 1–8 apply unchanged, except where this section adds or replaces something.

### 9.1 Claim and inputs

- Claim exactly as §2. The predecessor is the previous part (K1b.6 for K1b.7a); its acceptance is provisional, and `check-batches.py` must still report 0 errors, so its region digest still matches.
- Read the whole part range, every line. Read the earlier parts' artifacts, their reviews (all rounds) and their regions of the cumulative file. Read lines outside the range only to examine a cross-part reference, and cite each such read in the ledger row.
- Never claim the aggregate K1b.7. No part is claimable while the aggregate is not `subdivided`.

### 9.2 K1b lessons carried into every part

Besides L1–L11 and the r3 amendments (§4):
- **K1b.3:** a record that exists under one reading only uses the r3 `absent:true` / `unconditional:true` readings; alternatives are negated prerequisites.
- **K1b.4:** alternatives need a common group (or/option/comparison/shared regimen); cross-entry alternatives stay ungrouped; branch-specific follows.
- **K1b.5:** a schedule instruction is not the scheduled event; never locate a record by the words the check verifies; keep hand-written absolute truth values (a symmetric oracle bug cancels); a group cannot span blank lines between entries; a cue word must not appear inside a condition excerpt; every factual claim added in a repair needs a line-cited grounding check.
- **K1b.6:** exact repeated-assessment membership; follows and depends-on audits; embedded directives in excluded or evidence material; fault mutations must stay checker-valid; an inherited stage or group condition forbids an unconditional reading.

### 9.3 Expectations first

Before the first record of the part is written, commit and push an `## Expectations` section in the part artifact (template §P1). It lists, with neutral identifiers and source lines:
- the expected segments and record-producing sentences;
- expected splits, groups and conditions with polarity;
- ambiguity sites and readings, absent or unconditional readings;
- repeated-assessment, sequence and escalation candidates;
- relation candidates, including cross-part ones;
- exclusions with reasons;
- omissions.

It is immutable afterwards. The submission reports every deviation with a source-grounded explanation (template §P5). The reviewer checks the commit order with `git log`.

### 9.4 Semantic verifier

Each part artifact contains a self-contained verifier block. It is fenced as `python k1b7x-verify` and runs with `python3 -I` on the committed artifact plus the records file and the source. It requires:

1. **Source-to-record:** every analyzed line of the part maps to records or is explained.
2. **Record-to-source:** every record of the part maps back to its excerpt at its lines.
3. **Locating:** records are found by line, excerpt or timing, never by the words a check verifies.
4. **Exact memberships:** the exact member set of every pattern, relation type, group, ambiguity, interpretation, omission and exclusion in the part, plus the cross-part ledger rows and the declared earlier-part changes.
5. **Truth cases:** hand-written absolute truth values for each structural ambiguity reading and each logic tree with negation, count or nesting, evaluated by an independent oracle (no `eval`, no `assert`).
6. **Numeric and temporal checks:** every threshold, comparator, unit and time anchor in the part, against the source text.
7. **Sequence checks:** where the part has stepwise protocols, each step's entry condition, reassessment, result gate, alternative, limit and stop. A step never becomes applicable on its threshold alone unless the source says so.
8. **Fault injection:** faults applied to temporary copies, one at a time. Each fault must be checker-valid (the accepted checker or `--partial` accepts it), so it fails at its intended semantic assertion. The set includes same-count substitution faults (one member swapped for another, so totals are unchanged) for each pattern and relation membership.
9. **Weakening controls:** run on temporary copies of the verifier's own source; each disabled assertion must make its fault pass. Search strings must not also occur in the control table.
10. **Clean baseline and result codes:** a positive control on the clean baseline before and after the faults. The verifier exits with distinct results for invalid input (a missing or unparsable file, or a wrong hash), a failed clean-baseline control, and a failed fault or weakening control.
11. **Reproducibility:** the reviewer reproduces it from a clean checkout under `python3 -I` and `python3 -I -O`.

**Fault categories** (each applies where the part's source has the construct; a category that does not apply is named with the reason):
- a dropped or extra record;
- a wrong excerpt line;
- a polarity flip;
- a modality change;
- a dropped inherited condition;
- a chosen ambiguity reading;
- a wrong comparator or boundary;
- a wrong unit or time anchor;
- a swapped sequence step;
- a step made applicable without its predecessor;
- a relation reversed, retargeted or dropped;
- a pattern membership substituted at the same count;
- an excluded line hiding a directive;
- a cross-part ledger row dropped, retargeted or given a wrong status;
- an undeclared earlier-part change;
- a record beyond the boundary.

K1b.7e adds the reconciliation faults of README §8.1.6.

### 9.4a Situations every part handles

- **Initial extraction.** The part appends coverage, groups and records for its own range only, IDs from its own block. Nothing may appear in a `queued` or `ready` part (`hdp:` unauthorized future coverage). `--partial <part>` validates the extent ending at the part's end.
- **Earlier repair (the part was reopened).** The later parts' content stays in the file, untouched. Change only this part's region (fresh IDs, crosswalk). `--partial <part>` validates the whole extent, through the last part with content, with every later region protected by its ledger digest. Declare each later relation retargeted from a retired ID in `## Later-reference updates`. Any other change a later part would need stops the repair (§9.7). Write the new digest with `--digest <part>` at resubmission.
- **Declared additions.** Write a relation on an earlier record only when that record is the origin of a `recorded` row whose target is in this part; add with it the pattern the relation derives on its origin. When this part's record holds a relation to an earlier record (`alternative-to`, `conflicts-with`, `shares-evidence-with`), add the participation pattern r3 derives on the earlier target, and only that pattern; never add a pattern to the target of `depends-on` or `follows`. Declare one `## Earlier-part changes` row per added value, citing the XD row whose relation derives it (README §8.1.3 exact change authorization and endpoint table). A pattern already present is not declared again. Analyst patterns (`repeated-assessment`, `other`) are never added. Nothing else is changed on an earlier record.
- **Forward citations.** A condition citing lines in a later part gets one `forward-citation` row (record, condition, exact lines, expected part). When this part analyzes lines cited by an earlier `open` row, verify the citation and set `citation-verified` with the evidence, or report a defect. Never leave an open row whose lines this part covers.
- **Cross-section relationships.** Record each relation on the record and in the direction PROTOCOL r3 gives. Give it exactly one `recorded` row (matched on origin, type and target), carried forward in every later artifact with its identity fields unchanged. A relation's optional note is allowed and protected by the digest.
- **Missing or stale dependencies.** A relation without a row, a row without a relation, a duplicate row, a retired target and a dropped row are errors. Fix them in this part only where they are this part's own; otherwise record a `defect` row (README §8.1.4 case 7).
- **Final reconciliation (K1b.7e).** Every row has a non-open disposition; every forward citation is `citation-verified`; the full accepted checker passes with nothing excused; every recorded digest reproduces (README §8.1.6).

### 9.5 Self-review

Run self-review in both directions (record to source, then source to record) before submission. Document every correction in the artifact. The expectations section stays unchanged.

### 9.6 Verify (replaces the §6 rows for the records file)

| Check | Command | Expected |
|---|---|---|
| Partial validation (K1b.7a–K1b.7d) | `python3 -I $K/K1b/check-batches.py --partial <part>` | 0 errors over the extracted extent it prints (the part's end for an initial extraction; the last part with content for a repair). The accepted checker's raw output is reported verbatim, and it is not called a checker pass |
| Final validation (K1b.7e) | `python3 -I $K/K1b/check-batches.py --partial K1b.7e`, `python3 -I $K/artifacts/K1/check-records.py <records>`, `python3 -I $K/K1b/check-batches.py --controls <records>` | pass with no diagnostic; each applicable control fails with its code |
| Acceptance digest | `python3 -I $K/K1b/check-batches.py --digest <part>` | the authoritative value (README §8.1.3), copied into the part's ledger row; `check-batches.py` 0 errors. On an identity, change or update error it prints no value and exits 1: fix the error first. `--digest <part> --raw` is a diagnostic and is never copied |
| Semantic verifier | the artifact's verifier block | clean baseline passes, every fault and weakening control is caught |

The remaining §6 rows apply unchanged: corpus hashes, the seven accepted records files, the checker self-test, `check-batches.py`, `--scope <part>`, `check-pack.py`, protected inputs and whitespace.

### 9.7 Stop conditions (in addition to §7)

- The part's record block would overflow: blocked submission naming a planning defect (`Recovery:` PLAN repair).
- A record ID outside the part's block, or a non-canonical record, group or change ID: correct it before submission (README §8.1.3). `HDP-G100` and IDs beyond `HDP-R999` are valid under D-K1b-4 and are not a stop condition (PLAN repair 8).
- A defect in an earlier part prevents faithful extraction: blocked submission whose `Affects` names that part (README §8.1.4 case 7).
- Any change to an earlier part outside README §8.1.3 would be needed: stop; that part needs reopening by a reviewer.
- During a repair, a later part would need anything other than a declared later-reference update: stop; that later part needs reopening by a reviewer.
- A forward citation cannot be verified (excluded material, a removed or changed condition): record a `defect` row; do not mark it verified.

### 9.8 Commit and hand off

As §8, plus the part's ledger row (`Region SHA-256`). The commit is `docs: execute K1b.7x …`. The next part stays queued until this part is provisionally accepted. After K1b.7e, K1b.8 stays queued until the final source acceptance.
