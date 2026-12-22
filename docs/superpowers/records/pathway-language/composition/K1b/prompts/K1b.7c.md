# K1b.7c — Antihypertensive therapy and magnesium sulfate

Follow [K1b/EXECUTE.md](../EXECUTE.md) (including §9, the K1b.7 parts) and Composition [EXECUTE.md](../../EXECUTE.md); this prompt is part of them. Part of the subdivided source K1b.7 ([README §8.1](../README.md#81-the-subdivided-source-k1b7), owner decision [D-K1b-2](../../DECISIONS.md#4-raised-decisions)); aggregate prompt [K1b.7](K1b.7.md).

- **Batch:** K1b.7c
- **Part of:** K1b.7 (aggregate; never claimed itself)
- **Requires:** K1b.7b
- **Source:** `hypertensive-disorders-pregnancy-care-pathway.txt`
- **SHA-256:** `43c31b56a4eaddd99e98852d9f7c78a99425ef8e8ad7c405d3ccfff87fdd807e`
- **Lines:** 551–983
- **Record IDs:** `HDP-R600–HDP-R1399`
- **Prefix:** `HDP`
- **Records:** `artifacts/K1/records/hypertensive-disorders-pregnancy-care-pathway.json`
- **Artifact:** `artifacts/K1b/K1b.7c.md`
- **Review:** `reviews/K1b/K1b.7c.md`
- **Method:** PROTOCOL.md r3, `k1-records/3`, `check-records.py` as pinned in the [method lock](../TRACKER.md#method-lock) (K1a r3, accepted at `164c31b`). Older pack wording that names r2 is superseded by the lock.
- **Contributes to:** K-012, K-013, K-014

## Purpose

Produce the structural records for source lines 551–983 — §4 (treatment thresholds and principles, oral agents, medications to avoid, acute management of severe-range hypertension, post-acute monitoring, refractory hypertension) and §5 (magnesium sulfate indications, administration, monitoring, toxicity and antidote, eclamptic seizure management) — in the single cumulative records file, and a part artifact that an independent reviewer can verify on its own. The work must be source-faithful, reproducible and reviewable. Do not implement language features, assess language support, resolve clinical ambiguity or consolidate.

## Predecessors

- K1b.7b currently accepted (provisional acceptance of the previous part; its acceptance digest in the [K1b.7 parts](../TRACKER.md#k1b7-parts) ledger still matches).
- This row `ready`; `check-batches.py` 0 errors and `--next` "claim K1b.7c".
- No other nested row `in-progress`.

## Authorized inputs

The source above (read lines 551–983 in full; read other lines of the same source only to examine a cross-part reference), the [manifest](../../../corpus/manifest.json), the method-lock files, the [K1a artifact](../../artifacts/K1a.md) and [review](../../reviews/K1a.md) (all rounds), the GBS pilot records, the earlier accepted batches' artifacts, records and reviews (K1b.1–K1b.6, all rounds), the [K1b.7 assessment](../../artifacts/K1b/K1b.7.md), and the earlier parts' artifacts, reviews and regions of the cumulative file. No other corpus file. No external medical knowledge to complete, correct or reinterpret the source, and no import from another care plan (in particular not from the chronic hypertension source).

## Authorized outputs

1. The cumulative records file: append this part's coverage, groups and records after the earlier parts', IDs from `HDP-R600–HDP-R1399`, group IDs continuing sequentially. Earlier parts' content changes only by the declared additions of README §8.1.3, each bound to one exact obligation; during a repair of this part, later parts' content changes only by declared later-reference updates (§8.1.7).
2. `artifacts/K1b/K1b.7c.md` from the [template](../ARTIFACT-TEMPLATE.md), including the part sections (§P1–§P5).
3. This part's row and dated log entries in the [batch tracker](../TRACKER.md), and this part's `Region SHA-256` in the K1b.7 parts ledger.
4. A `D-K1b-n` row only if genuinely required (EXECUTE §7).

## Method and lessons

PROTOCOL r3 in full; lessons L1–L11 (EXECUTE §4) and the r3 amendments; the K1b lessons in EXECUTE §9.2, in particular:
- K1b.3's methodology blocker and the accepted r3 repair (absent versus unconditional readings, negated prerequisites);
- K1b.4's relation and branch corrections;
- K1b.5's semantic verification and scheduling-link repairs;
- K1b.6 repair 1 (exact repeated-assessment membership, follows and depends-on audits, embedded directives in excluded material).

Earlier batches are lessons, not precedents that override the protocol.

## Part-specific extraction risks

These are risks to investigate against the source, not predetermined clinical conclusions:

- sequential medication protocols: for each sequence identify the entry condition, initial action, reassessment action and timing, the result required to proceed, the next action, the alternative branch, the maximum dose or repetition limit, the escalation or consultation instruction and any explicit stopping condition;
- entry and escalation conditions: a later step must not become applicable merely because its threshold holds independently of the preceding step, and no prior-action requirement may be invented where the source neither states nor structurally establishes one;
- reassessment after treatment, persistence and resolution at each step;
- alternative branches ("OR", "switch to", "consider") versus sequential steps;
- treatment repetition versus repeated assessment: another dose is not a repeated assessment; a reassessment after a dose may be (PROTOCOL §§6.5, 7.11);
- maximum cumulative dose versus dosing interval versus infusion duration versus reassessment interval; time parameters internal to a technique are not action timing;
- hold, stop and restart conditions, and complement branches (for example "not already on" versus "already on");
- necessary conditions, contraindications (absolute and relative as worded) and drug-interaction statements;
- cross-part consumers of K1b.7a classifications and producers for later delivery and postpartum sections, each with a cross-part ledger row.

## Work

1. Claim (EXECUTE §2). Record the pre-claim SHA, commit and push before any analysis.
2. Verify the source hash. Read every line of 551–983, including tables, headings, code lists and evidence text.
3. Commit an **expectations section** (EXECUTE §9.3) in the part artifact **before any record of this part exists**. Use neutral identifiers and source lines. Push it. It is immutable afterwards: a wrong prediction stays visible, with the observed difference and a source-grounded explanation.
4. Extract under PROTOCOL r3 into the cumulative file (README §8.1.3). Every line of 551–983 is covered exactly once.
5. Maintain the cross-part ledger (README §8.1.4): carry forward every earlier row with its current disposition; open, record or dispose rows for this part; declare every earlier-part addition in `## Earlier-part changes`.
6. Self-review both directions (EXECUTE §9.5). Document the corrections and keep the expectations unchanged.
7. Build the self-contained semantic verifier in the artifact (EXECUTE §9.4) and run its faults and weakening controls.
8. Run the checks below. Fill the part's `Region SHA-256` from `check-batches.py --digest K1b.7c`. Set the row `in-review`. Commit and push fast-forward only.

## Situations (README §8.1, EXECUTE §9.4a)

- **Initial extraction.** Append only this part's range and block; nothing in a later part (`hdp:` future coverage is rejected). `--partial K1b.7c` validates the extent ending at line 983.
- **Earlier repair (if this part is reopened).** Leave every later part's content in place and untouched. Change only this part's region, with fresh IDs and a crosswalk. `--partial K1b.7c` then validates the whole extent with each later region protected by its ledger digest. Declare every later relation retargeted from a retired ID in `## Later-reference updates`. Anything else a later part would need stops the repair (EXECUTE §9.7). Rewrite this part's digest at resubmission.
- **Declared additions.** Write a relation on an earlier record only when that record is the origin of a `recorded` row whose target is in this part, with the pattern it derives there. When one of this part's records holds `alternative-to`, `conflicts-with` or `shares-evidence-with` to an earlier record, add the participation pattern on the earlier target (nothing for `depends-on` or `follows` targets). Declare one `## Earlier-part changes` row per value, citing the XD row whose relation derives it (README §8.1.3); a pattern already present is not declared. Never add `repeated-assessment` or `other`, and never change anything else on an earlier record.
- **Forward citations.** A condition citing lines of a later part gets one `forward-citation` row naming the record, the condition and the exact lines. Verify every earlier `open` row whose cited lines fall in this part (`citation-verified`, with the evidence), or record a `defect`; none may stay open.
- **Cross-section relationships.** Record each relation on the record and in the direction PROTOCOL r3 gives, with exactly one `recorded` row matching origin, type and target. Carry every earlier row forward with its identity fields unchanged. An optional relation note is allowed.
- **Missing or stale dependencies.** A relation without a row, a row without a relation, a duplicate row, a retired target or a dropped row is an error. Fix those that belong to this part; for those that belong to an earlier part, record a `defect` row (README §8.1.4 case 7).
- **Final reconciliation.** Not this part's task: rows gated to K1b.7e stay `open` with their evidence. K1b.7e reconciles the whole source (README §8.1.6).
- **Document identity.** `schema` `k1-records/3`, `protocol` `PROTOCOL.md r3`, `idPrefix` `HDP` and the pinned source file and hash, unchanged in every part (`identity:`).

## Expected evidence

The template's sections for this part's range. Counts come from the partial run and the region (the accepted checker's summary of the partial file is reported as diagnostic output, not as a pass). Also:
- the part sections of the template: expectations; cross-part ledger; earlier-part changes; partial-validation output; acceptance digest;
- the verifier block and its reproduction command;
- the fault table;
- self-review corrections;
- prediction deviations;
- findings, limitations and judgments for review.

## Cross-part dependency obligations

- Record every relation between this part's records and earlier parts' records, in its correct direction, with a `recorded` ledger row.
- Examine every `open` row whose Gate is this part, and give each a disposition.
- Open a row for each reference from this part to later material, naming the expected target section. Never infer a dependency from shared terminology.
- A defect found in an earlier part follows README §8.1.4 case 7.

## Validation

- `python3 -I $K/K1b/check-batches.py --partial K1b.7c`: the unchanged accepted checker with only the permitted coverage-end diagnostic (and any ledgered forward citation), plus boundary, block, preservation and ledger checks. This is not a full K1a checker pass and must not be reported as one.
- Report the accepted checker's raw partial output verbatim.
- Every row of EXECUTE §6 that applies (the full-file record check and `--controls` run at K1b.7e), including `--scope K1b.7c <claim base> HEAD`, all seven accepted records files, the K1a self-test, `check-pack.py`, protected inputs and whitespace.
- Reproduce the verifier from the committed artifact in a clean checkout, under `python3 -I` and `python3 -I -O`.

## Fault injection

Apply deliberate faults one at a time to temporary copies:
- cover every applicable category in EXECUTE §9.4, the part-specific risks above;
- for each category that does not occur in this range, say so and explain why; never manufacture records to meet a quota;
- each fault must fail at its intended semantic assertion, and the checker must accept the mutated file (or the classified partial run must show only permitted diagnostics), so that detection is not incidental;
- include same-count substitution faults for pattern and relation memberships;
- run a clean positive control before and after the faults, and weakening controls on temporary copies of the verifier's own source.

## Scope

Only the outputs above (`--scope K1b.7c`). Never change:
- another part's region beyond declared additions, artifact or ledger row;
- the K1b.7 aggregate row or artifact;
- earlier batches' records, artifacts or reviews;
- the method-lock files or table, the corpus, `CASES.md`, prompts or other trackers.

## Stop conditions

EXECUTE §7, plus README §8.1.3:
- an overflow of `HDP-R600–HDP-R1399` stops with a planning blocker;
- record and group IDs are canonical (README §8.1.3 *Identifiers and capacity*): `HDP-G100` and IDs beyond `HDP-R999` are valid, not a stop condition. A verifier compares IDs by digit count and then digits, never by a fixed-width slice.

A defect in an earlier part that prevents faithful extraction follows README §8.1.4 case 7. No placeholder records, fake coverage or private semantics.

## Review criteria

[K1b/REVIEW.md](../REVIEW.md) §§1–5 and §7 (parts):
- the part sample from `check-batches.py --part-sample K1b.7c <target-sha>`;
- record-to-source and source-to-record checks on the part's range;
- the targeted review of every structural ambiguity, interpretation, omission, `other` use and conflict in the part;
- cross-part ledger and declared-change review;
- region preservation.

## Handoff report

1. Pre-claim SHA, claim, expectations and submission commits.
2. Files changed.
3. Records, groups and conditions in the part, plus file totals.
4. Definitive and reading-dependent patterns.
5. Ambiguities, absent and unconditional readings, omissions.
6. Relations, including cross-part ones, with the ledger summary.
7. Semantic verification; numeric, temporal and sequence results; faults.
8. Partial or full validation output.
9. Acceptance digest (`--digest`, never `--raw`).
10. Mechanical checks.
11. Self-review corrections.
12. Method observations.
13. Owner decisions.
14. Judgments to challenge.
15. Local and remote heads.

Then stop. The next step is independent review of K1b.7c; K1b.7d stays queued until K1b.7c is provisionally accepted.
