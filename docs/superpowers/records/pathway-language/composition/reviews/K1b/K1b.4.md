# K1b.4 GERD independent review

## 2026-12-18 — completed extraction

Target `0aac47b890d471c8ca7a624ea30cb052269c13cf`, base `453102527154f175175bb9ee010de93154c1e6a3`, claim 9233431, expectations 77a6901. The pushed head matched the target. Inspected the three-file diff, locked r3 protocol and schema, source, batch instructions, records and artifact. §13 was present before the records and its predictions are preserved.

### Blocking findings

1. **F1 — seven alternatives lack a common group.** PROTOCOL §§5.1, 7.13 and 8.3. In the GERD JSON, follow each `alternative-to` and compare the two group IDs. Both must name the same group for a split set of alternatives. R020/021 (G02) and R030 (none) point to R018 (none), R037 (none) to R033 (G03), and R048 (G06), R050 and R052 (none) to R046 (G05). These seven of 18 edges assert a choice without that shared origin. See lines 126–174, 177–211 and 234–257 and artifact §§6, 8. Distinguish separate listings under a common heading from an actual offer of interchangeable actions. For example, 143–144 explicitly list two magnesium agents together, but neither points to the other. Re-derive the sets from the text and link each supported set to its first alternative in one group. Do not assume all agents in a treatment step substitute for one another or force unrelated records together. Moving R037 alone into G03 gives E-GROUP for noncontiguity. If a genuinely required choice cannot be represented, document the minimal blocker. Recheck all edges, group counts and pattern totals.

2. **F2 — education content linked as the same action as evaluation or referral.** PROTOCOL §§2, 8.1–2. Compare R164 and R165 at 595–601 with R003 at 95 and R143 at 448. G24's notes identify the action as educating the patient. Its last two members nevertheless assert `refines` links to performing an urgent evaluation and referring for evaluation. Educating a patient about when evaluation is needed does not perform that evaluation. The subjects overlap but the action identity required by §8.1 fails. Remove these two edges under the submitted education reading, retain the source comparison in prose and update §§5–6 and counts. In a scratch copy removing both edges passes the checker. Test that shared subject matter alone cannot create such a link.

3. **F3 — the H2RA follow-up is missing from R096.** PROTOCOL §§7.10, 8.1 and artifact §§4, 6.2. At 344 the assessment reads response to antacids/H2RAs. Its own time-anchor reading names both, yet R096 has only `follows R093` (antacids). Compare R042, which traces H2RA response to R033 and R037. A consumer traversing H2RA follow-ups finds R042 but cannot find the 4–8 week assessment. Account for both therapies in the structured dependencies on source-supported producers, without asserting both were given, selecting a drug, or introducing a mandatory escalation. If the slash changes which action exists, preserve the readings under r3. Test both paths and recompute edge counts separately from counts of records carrying the pattern.

### Verification clarifications

- **O1.** §15 fault 19 reverses R002's own enumerations. R002 has no group. The only unconditional reading belongs to R156 and no sibling carries its matching open construct. The reversal passes the checker as expected. Describe this as a substitute for the inapplicable matching-group mutation, not a direct test of it.
- **O2.** §14's two commands reference unavailable scratch files. The compact excerpt omits the concept map and inputs. Label these as historical commands and include enough self-contained verification code in the authorized artifact to rerun the repaired relationship checks. No extra tracked scripts needed.

### Sample and result

K is the Composition directory. This is the target-based sample.

```text
python3 -I "$K/K1b/check-batches.py" --sample "$K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json" 0aac47b890d471c8ca7a624ea30cb052269c13cf
sample seed 0aac47b890d471c8ca7a624ea30cb052269c13cf from GERD-Pregnancy-Care-Pathway.json (165 records)
records: GERD-R008, GERD-R035, GERD-R066, GERD-R072, GERD-R105, GERD-R111, GERD-R115, GERD-R131, GERD-R136, GERD-R165
analyzed segments (source-to-record): [[67, 99], [283, 362], [578, 608]]
excluded segments: [[36, 66], [225, 233]]
```

**Record to source.** R008 (108) retains the dietary cue. R035 (185) and R066 (281) restate preference and safety respectively. R072 (308) and R136 (430) identify gaps without filling them. R105 (348) retains recurrence. R111 (354) preserves the strict threshold. R115 (356) retains discretion and referral timing. R131 (425) preserves the postpartum condition. These nine pass the sample. R165 (601) preserves education content but fails the relation check in F2.

**Source to record.** 67–99 maps empiric therapy to R001, alarm evaluation to R002, urgent evaluation and three components to R003–006. 283–362 maps referral and procedure indications to R067–068, timing to R069–070, safeguards to R071–083, contraindications and deferral to R084–086, follow-up rows to R087–110 (F3), response bands to R111–115 and dosing strategy to R116–118. 578–608 maps screening, recognition, stepped care and preference to R151–154, safety principles to R155–159 and education to R160–165 (F2). The quality metric at 606 is distinguished from a patient instruction. No additional missing action identified in the sample.

**Exclusions and targeted review.** Sampled 36–66 and 225–233 contain risk descriptions and study results. Checked the remaining exclusion reasons including 261–263 historical labeling and 458–537 code reference, with conditional labels distinguished from instructions. Reviewed the three omissions, interpreted conditions (including time anchor and positional topic), four other patterns and potential tensions in §6.2. No clinical resolution inferred. The §4 cue table supports retaining the stated relative qualifier in R085. The exception in 304/325 removes only the relevant restriction. R086 preserves the elective scope and negated alarm condition.

**Independent logic checks.** Parsed actual expressions as restricted Boolean syntax and compared with independently constructed functions. R002, R067, R068 and R084 yielded 102,208 matching reading/assignment pairs. An additional 86 matched across R001, R003–006, R031, R070, R085, R086, R093 and R156. This verifies the encoded connectives for those readings, not the completeness of the relations. Reversing the urgency polarity on R070 still passes the generic checker.

**Mechanics.** Scope 3 files, 0 errors. All 10 hashes, five records files, 180/180 self-tests, unmodified GERD control and all seven negative controls passed (E-HASH, E-EXCERPT, E-COVER, E-PATTERN, E-AMBIG, E-GROUP with E-LOGIC, E-CUE). Checker summary agrees with §3 including 165 records, 153 distinct, 153 conditions, 24 groups and 20 ambiguities. Batch checks, self-test, lifecycle, pack checks and self-test passed. Protected 450/450, whitespace 641 files and diff clean.

No full re-extraction, clinical adjudication, runtime test or independent rerun of the unavailable scratch suite. No owner decision. Repair K1b.4 only. Keep K1b.5 queued.

**Verdict — changes-requested**

## 2026-12-19 — Independent re-review of repair 1

**Verdict — accepted**

Completed extraction at `20e065d2ae56db294a01affe42f285d7a96a530b`, fetched and matched to the submission. Claim base `734b5cb2c7ba75fbda66d581439ec55fc21d22e4`, claim `09e83e0b`, expectations `0c4e0421`. Only the batch tracker and GERD artifact changed before the records edit. Reviewed the three-file delta against the GERD source, locked r3 protocol, prior review and accepted comparison records.

### Findings

- **F1 resolved.** I applied §5.1 too broadly in round one. Its group rule applies to splitting a common instruction. §8.3 makes the group identify common origin, while §§7.13 and 8.1 separately require support for a choice. Separate regimen entries can be linked without manufacturing a contiguous group. GBS-R011/017 and UTI-R035/039/040/059/061/098 provide comparable accepted examples. GERD 196 and 200 support R037 → R033. Lines 234–257 give separate regimens and 514–519 independently label the first-line PPI and all three alternatives, corroborating R048/050/052 → R046. The coding table supplies no new instruction here. No method change needed.
- R021 → R020 stays within G02, with a single agents list and shared dose at 143–144. Neither the broader step nor a preference alone warrants the three prior arrows to R018. Removing the edges for 311 and 441 preserves the named items without assigning an unstated choice. Nine of 13 remaining alternatives share a group.
- **F2 resolved.** R164 and R165 retain education content without identifying it with evaluation or referral. R081 also preserves the distinct avoidance action. Counts now give 19 refinements and 12 restatements.
- **F3 resolved.** R096 follows R093, R033 and R037. Its sole temporal condition and both anchor readings are unchanged. The links add no joint treatment requirement. There are 13 follows edges and 10 records carrying conditional follow-up.
- **O1 and O2 resolved.** §15 identifies the original substitute and untested group case. §17.7 is independently runnable. Its new fault 19 tests the R096 anchor, a separate check.

### Target sample

K denotes the Composition directory.

```text
python3 -I "$K/K1b/check-batches.py" --sample "$K/artifacts/K1/records/GERD-Pregnancy-Care-Pathway.json" 20e065d2ae56db294a01affe42f285d7a96a530b
sample seed 20e065d2ae56db294a01affe42f285d7a96a530b from GERD-Pregnancy-Care-Pathway.json (165 records)
records: GERD-R002, GERD-R007, GERD-R048, GERD-R055, GERD-R071, GERD-R072, GERD-R098, GERD-R106, GERD-R110, GERD-R133
analyzed segments (source-to-record): [[67, 99], [264, 282], [283, 362]]
excluded segments: [[1, 2], [36, 66]]
```

**Record to source.** All ten pass. R002 preserves the alarm enumeration readings, R007 the dietary avoidance cue, R048 the interpreted preference and split dose, R055 the agent-specific table qualification. R071 keeps the strong-indication requirement and R072 records its missing definition. R098 retains the discretionary escalation choice and time uncertainty. R106 retains trimester recurrence, R110 the third-trimester scope and R133 the earlier therapy, sequence and duration.

**Source to record.** 67–99 maps empiric treatment, alarms and urgent evaluation with its three components to R001–006. 264–282 maps all twelve safety rows to R054–066 (R055–056 separate the two magnesium hydroxide statements at 271). 283–362 maps referral and procedure indications to R067–068, timing and safeguards to R069–083, contraindications and deferral to R084–086, monitoring and follow-up to R087–110, response bands and dosing strategy to R111–118. No new missing action found. Excluded 1–2 is the title and 36–66 describes risk factors and triggers. The previous exclusions audit stands, including evidence lines 225–233 and the code table 458–537.

**Targeted regression.** Independently compared every record with the reviewed base. Only relations, notes and patterns changed on 17 records. The prior review of six structural ambiguities, three omissions, 14 interpreted conditions, four other patterns, potential conflicts and compound branches still applies. The §17.7 baseline comparison reproduced 11,478 assignments across 15 records with reading order preserved. The earlier independent truth-table audit was not repeated.

**Checks.** Scope and dispatch pass. GERD is a care-plan source with the pinned hash. All ten hashes and five record files pass. The checker reports 165 records, 153 distinct, 153 conditions, 24 groups and 20 ambiguities. I counted 63 relations and confirmed 20 records with alternatives. Checker self-test 180/180, positive and seven applicable batch controls pass. The extracted §17.7 block passes all 20 mutations and the baseline comparison, and rejects the archived original submission with exit 1. Batch and pack checks, both self-tests, lifecycle, protected inputs (450), repository whitespace and diff checks pass. No engine suite, clinical adjudication or full independent re-extraction. K1b.5 is ready for a separate claim.
