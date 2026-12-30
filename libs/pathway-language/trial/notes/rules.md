# P0.11: early trial of two rules, "matters" and `settles`

Synthetic patients only; nothing here is clinical advice. Files are under `trial/rules/`. *Verified*: run, or read at the place cited. *Judgement*: the builder's opinion. Throwaway code under policy version `0`; never merged.

To rebuild: build the library, then in `trial/` run `npm run build` and `node dist/rules/rules.test.js`. Every record is in `rules/results/`.

## Result

For each rule: **no mechanical failure, awaiting the owner.** This is the most a builder may write. Neither rule "holds" until the owner, and a clinician where needed, have read the question list below and found no question wrong or useless.

| | "Matters" (R-FIX-5, T15) | `settles` (R-FIX-1, T10) |
|---|---|---|
| Agent's expectation, card's column and the run | Agree on all 13 hand cases. The card has no column for these, so two sides agree, not three | Agree on every asserted cell: 15 cases under seven lists, and S9, S10a, S10b, S11 |
| Stuck cases | 0 of 5,000 random, 0 of 9 hand findings, 0 of 240 UTI results | Not applicable |
| UTI score | 45 of 45 with the four-row table; 41 of 45 today | Not applicable |
| Left out of the verdict | Nothing | Rows 5 and 12, run both ways below |

The first run passed every check. **No code or expectation was changed after it** (Verified: commit `a1e782a9` holds the first run, and the rule files are the same in this commit). So there is no fix to list and no mismatch to list.

"45 of 45" means the trial code matches what the gap analysis expected. No clinician has confirmed those 45 results.

## How it ran

- **Expectations** were written by one new agent, `claude-opus-5-6`, with no tools, run once, before any rule code existed (commit `33e6fb6d`). It saw only `prompt.md`. It was started by the session the owner moved this step to on 2026-12-30, not by the step 1 builder. The same session then wrote the rule code, having seen the expectations. The card allows this, since the test asserts them; it does mean the rule code was not written blind.
- **The four pieces** were written from the spec text, after the test, which first failed because they did not exist.
- **The oracle** has its own evaluator and shares no logic with the rule.

## "Matters"

### Hand cases

| Case | Rule says matter | Agent | Oracle, both counts |
|---|---|---|---|
| M1 `false and "X"` | nothing | nothing | nothing needed |
| M2 `true and "X"` | X | X | X |
| M3 `"X" or not "X"` | X | X | X |
| M4 `("A" or "B") or (not "A" or not "B")` | A, B | A, B | A, B |
| M5 through two `define`s | X | X | X |
| M6 indication false | nothing | nothing | no oracle |
| M7 an exclusion true | Indication | Indication | no oracle |
| M8 all three unknown | all three | all three | no oracle |
| M9 requirement false, exclusion unknown | Exclusion | Exclusion | no oracle |
| M10 to M13, the four result rows | Nothing; Unknown only; Undecided only; Both | the same four | agrees |

### Random conditions

5,000 conditions, seed 20261229 (Verified).

| Count | |
|---|---|
| Open result | 1,668 |
| Stuck | **0** |
| Stuck with a planted rule that lists nothing | 1,668: every open result. This proves the "nothing listed" half of the detector only (see "What the review found") |
| Useless items, strict count | 124 items in 119 conditions (2.4%) |
| Useless items, other open items left open | 272 items in 225 conditions (4.5%) |

The spec reports 721 extra items in 20,000 formulas (3.6%). The rates are of the same order; the generators differ, so they are not expected to be equal. Useless items in random formulas do not fail the rule.

An example of a useless item: `not (((A or B) or not C) and ((B and C) and B))` with A and B unknown and C true. The rule lists A and B. Only B can change the result.

### The 13 UTI findings on the 16 patients

- 208 results. 38 are open. No stuck case and no useless item, by either count (Verified).
- With the four-row table, 47 results change from "undecided" to "false", and nothing else changes. All 47 are the four findings that hold an undecided rule (`f.nitro-t2-alt`, `f.nitro-t3`, `f.tmp-t2`, `f.tmp-t3`), for patients they cannot apply to. That moves the score from 41 to 45 of 45.
- This shows little about the rule. All 13 findings are `and` chains, so the rule only met `false and X` here.

### The `or` rewrite

`examples/uti-or.ppl`: four findings become two. **No clinician has checked this rewrite.**

- For all 16 patients, each new finding equals the three-valued `or` of the two it replaces, as today's engine gave them (Verified, 32 comparisons).
- Every drug result is unchanged, both on today's results and under the four-row table (Verified).
- The new findings are open for four patients (P10, P11, P12, P15). No stuck case and no useless item.

## `settles`

### Engine causes and the word each mapped to

Written from the R-FIX-1 word table (`askable.ts`).

| Engine cause / reason | Mapped to | Seen in |
|---|---|---|
| Missing / `NoInDomainRecord` | `missing` | S1, S4, S7a, S7b, UTI, GERD |
| Conflicting / `AssertionConflict` | `conflicting` | S9 to S12, UTI, GERD |
| Missing / `FieldAbsent:assertion` | `invalid` | S5a |
| Invalid / `FieldMalformed:assertion` | `invalid` | S5b, S12a |
| Inadmissible / `InadmissibleSeen` | `inadmissible` | S2a to S2c, S6, S7c, S7d, GERD |
| InsufficientEvidence / `NonInformativeSeen` | `indeterminate` | S3, S6, S7e, S7f |
| InsufficientEvidence / `CellIncomplete` | a gap | S4, S12b |
| Unavailable / `AcquisitionFailed` | a gap (failed source) | S7a, S7c, S7e |
| Invalid / `ItemRejected` | a gap (rejected item) | S7b, S7d, S7f |
| Unavailable / `TerminologyUnavailable` | no word | S8a |
| Missing / `CorrectionTargetAbsent` | no word (builder's reading; the card does not give it) | S8b |

**Not mapped, because the spec does not name them or they wait on open point f.** They occur only in the extra facts of step 1, in no case and for no real patient:
- InsufficientEvidence / `CellUnknown` and `CellAbsent` (coverage unknown, or no coverage statement).
- Missing / `FieldAbsent:encounter` and Missing / `ContextUnknown:encounter` (a record that only might be admitted).
- Conflicting / `PayloadConflict` (versions of one record that conflict).

### What the mapping shows *(Judgement)*

- **The engine's cause names and the spec's words do not line up one to one.** The engine's Missing covers three things the spec treats differently: no record (`missing`), a matching record with no assertion field (`invalid`), and a correction whose earlier version is absent (no word). The engine's Invalid covers an unreadable field (`invalid`) and a rejected item (a gap). The engine's Unavailable covers a failed source (a gap) and a code system that is not covered (no word). The phase 6 build must map by reason, not by cause.
- **Row 8 cases are never asked and the spec does not say why in its own words.** The agent got "not asked" for S8a and S8b from "a current cause is not listed", and added that the spec names neither as a gap. The result is the same either way.
- **Row 6 has one pair only.** The engine cannot give "no record" together with "inadmissible" or "indeterminate".

### Rows run both ways (not part of the verdict)

| Case | If the open point goes one way | If it goes the other | Agent |
|---|---|---|---|
| S5a, S5b under `invalid` alone, or all five words | An answer may settle `invalid`: asked | It may not: not asked | "the spec does not say" |
| S5a, S5b under any other list | not asked | not asked | not asked |
| S12a, S12b | A disagreement is still asked beside another cause: asked | It is not: not asked | "the spec does not say" |

The agent read S5a as `invalid` although the engine calls it Missing. Under `missing` alone it wrote "not asked", as the code does.

## The real patients: every question, in plain words

The list each `ask` was given is `missing, inadmissible, indeterminate`, which is what converted programs will get. A second run with all five words gave the same 29 outcomes (Verified).

29 evidence items are unknown across the 16 UTI patients and nine GERD scenarios. **27 are asked and 2 are not.** The oracle marked none of the 22 UTI questions as useless. The five GERD questions have no oracle record, because GERD is not run for "matters".

**Asked because no record exists (20)**

| Patients | Question |
|---|---|
| P01 to P12 and P15 (13 patients) | Does the urine culture show fosfomycin sensitivity? There is no culture on record. |
| P10 (G6PD unknown) | Does the patient have G6PD deficiency? **Asked twice**, once for `q.g6pd` and once for `q.not-g6pd`. The draft writes the two as separate evidence with the same question text. |
| P15 (gestational age unknown) | Second trimester? 28 to under 38 weeks? At term? Three questions. |
| GERD "missing" and "retracted" | The demonstration item. |

**Asked because the records disagree (5)**. Each is asked whatever `settles` lists.

| Patient | Question |
|---|---|
| P11 (G6PD records conflict) | G6PD deficiency, **asked twice** over the same two records, once for `q.g6pd` and once for `q.not-g6pd`. |
| P12 (two gestational ages on one day) | 28 to under 38 weeks, and at term. Two questions from one disagreement about gestational age. |
| GERD "conflicting" | The demonstration item. |

**Asked because the only records are from elsewhere (2)**: GERD "other-encounter" and "other-episode".

**Not asked (2)**. Both because no answer could change any result for the patient.

| Patient | Evidence | Why |
|---|---|---|
| P15 (gestational age unknown, alternatives available) | First trimester | Both first-trimester findings need "no suitable alternative", which is false for this patient. |
| P16 (no infection) | Fosfomycin culture | The section does not apply to this patient. |

### For the owner to judge *(the builder does not judge these)*

1. **The repeated G6PD question (P10, P11).** The draft has no `not`, so "no G6PD deficiency" is a second evidence item, and the provider is asked the same thing twice. This comes from the draft, not from either rule. `not` (phase 2) would remove it.
2. **Three or two questions about one fact (P15, P12).** Gestational age is written as four yes-or-no items, so one missing or disputed number becomes several questions. Numbers in records (phase 3) would change this.
3. **P15 is asked "second trimester?" and not "first trimester?"** Each is right by the rule, but a provider may find the set odd.
4. **M9: a question about an exclusion when a requirement is already false.** The rule and the agent both say the exclusion matters, because the recommendation table has no row for a false requirement. Whether that question is useful is the owner's call. No oracle covers recommendations.
5. **Open, from the card:** does a question that helps only after another answer count as useful? Both counts are reported above, and no verdict depends on it.

## Readings the builder had to take

Each is a place where the spec text could be read another way. None changed a result here, and none is proposed as new wording.

- **"Open items in the indication"** (R-FIX-5, recommendation table). Read as the items that matter to it by the path rule. It could mean every open item written in it. No hand case separates the two.
- **Missing / `CorrectionTargetAbsent`** has no word (above).
- **The oracle's "changes the result"** compares giving the item true or false with leaving it open. This is what makes X needed in `X or not X`.
- **The random generator.** The top is always an operator; below it a place is an item one time in four; at most four operators deep; two to four item names, not all of which need appear.
- **A finding's status under the four-row table**, for the UTI score: nothing matters, the settled value; unknown only, unknown; an undecided item, with or without unknown, undecided.
- **"Matters to a result"** for a real patient is taken over findings. Applicability is inside every finding by name, so it is covered.

## Departures from the card

- **Step 2 was started by this session,** which then also built steps 3 to 6. The card has the coordinator start the agent and a builder build. The owner moved the step here on 2026-12-30.
- **The agent ran from the command line with no tools,** as P0.9 did. Its log shows none available and none used. It could see its folder path, which contains "early-rules-trial".
- **S8b** stays in row 8, as step 1 added it.
- **Five commits, not four.** The card's four, and one more that corrects these notes after the review. No code, expectation or result changed in it.
- **The model's name is in the step 2 commit message and here,** not in a file of its own. The run log was not committed.
- `results/matters-random.jsonl` is 1.1 MB: one line for each random condition.

## What the review found

A separate reviewer reran the test in its own copy, got the same results byte for byte, and tried 43 changes to the code. It found no blocking problem. 32 changes were caught. These limits come from the ones that were not, and they narrow what "no mechanical failure" covers:

1. **"Ask only if the evidence matters" (R-FIX-6) is shown, not tested, for ordinary questions.** Removing that line from `askable.ts` leaves the test green. The only "does not matter" case in the table is S11, a disagreement, which tests the exception. The two "not asked" lines for real patients (P15 first trimester, P16 fosfomycin culture) rest on this line alone. The card's table has no such row.
2. **"No `ask` and no disagreement: not asked" is not tested.** No case and no real patient has unknown evidence without an `ask`.
3. **The planted rule proves only half of the stuck detector.** It lists nothing, so every open result counts as stuck without the oracle. The reviewer's own changes show the oracle half does catch faults: a `not` that does not negate gave 257 stuck cases, found only by the oracle.
4. **Rows 5 and 12 are left out whole,** including ten cells where the agent gave a firm "not asked". Mapping Missing / `FieldAbsent:assertion` to `missing` would contradict the agent on S5a and the test would stay green. This follows the card.
5. **"What must be corrected" is returned but never checked.** So the test cannot tell "a gap" from "no word": both give "not asked". The mapping table above is the only evidence for those two labels.
6. **That the card's column agrees with the agent on `settles`** was compared by reading, by the builder and by the reviewer. No check compares them.

Not checked by the reviewer: the step 1 facts were not regenerated, and git cannot show that the failing run of step 3 came before the rule files, because both are in one commit.

## What this trial does not show

The card's list stands unchanged. The points that matter most for reading the result:

- It runs trial code beside today's engine. P6.5 and P6.9 to P6.11 are still built and tested in full.
- "Matters" met almost no real text: `and` chains, and two `or`s in a rewrite no clinician has checked. No `not`, and no recommendation, on real text.
- Rows 9 to 11 pass by construction. Only Affirmed with Denied can be produced today.
- Nothing about what an answer settles, about the wording of any question, or about the safety-policy sentence of R-FIX-5.
- The agent read the same spec text as the builder, and the oracle is the builder's own code.
- `q.g6pd` and `q.not-g6pd` are treated as two independent items, by the rule and by the oracle. They are the same fact.
