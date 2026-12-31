# PPL clinician review and approval

Date: 2026-12-27. **Revised 2026-12-31** on branch `docs/ppl-clinician-review-update`, from `docs/ppl-gap-analysis` at `efb22121`; section 19 lists every change. Status: **approved by the owner on 2026-12-31, with the eleven decisions of section 16 and the calls of section 17. Nothing here is built.** A separate review on 2026-12-31 found five blocking gaps; this version repairs them, and the repairs were not reviewed again (section 19). No clinician has read it.

Labels: **Verified** (read in the named file), **Reported** (stated in a document or by another task, not confirmed by me), **Judgement** (a design call the owner can change). All patients are synthetic. Nothing here is clinical advice, and no clinical question is settled here.

**About line numbers.** Text kept from the first version cites files by line, as read on `bbda74f3` on 2026-12-27. Those files have changed since and the line numbers were not read again. Text added on 2026-12-31 cites rules by their IDs, read at `efb22121`.

Short names used below:

| Name | File |
|---|---|
| SPEC | [`2026-12-24-ppl-text-cql-foundation-design.md`](2026-12-24-ppl-text-cql-foundation-design.md) |
| VOCAB | [`2026-12-27-ppl-clinical-vocabulary-design.md`](2026-12-27-ppl-clinical-vocabulary-design.md). Approved 2026-12-30. The first version of this document called it "Task C", and it calls this document "Task D" |
| IMPROVE | [`2026-12-30-ppl-language-improvements-design.md`](2026-12-30-ppl-language-improvements-design.md). Approved 2026-12-30. It calls this document REVIEW |
| SHAPE | [`2026-12-30-ppl-care-plan-shape-design.md`](2026-12-30-ppl-care-plan-shape-design.md). Approved 2026-12-30 in the smaller version of IMPROVE section 7 |
| DIS | [`../records/pathway-language/foundation/disagreement-handling.md`](../records/pathway-language/foundation/disagreement-handling.md). Plan card P6.7a. Approved 2026-12-30 |
| TIME | [`2026-12-30-ppl-time-addendum-design.md`](2026-12-30-ppl-time-addendum-design.md). Approved 2026-12-30 |
| PLAN | [`../plans/2026-12-24-ppl-foundation/README.md`](../plans/2026-12-24-ppl-foundation/README.md), with `phase-0-trial.md` and `phases-1-7.md` beside it |
| GAPS | [`../records/pathway-language/gap-analysis/README.md`](../records/pathway-language/gap-analysis/README.md) |
| UTI, GBS | Care plans in `../records/pathway-language/corpus/` |

## 1. Summary

A clinician who does not read PPL reviews a translated care plan on a screen in the admin dashboard. The review is **patients first**: the clinician is shown example patients and what the plan does for each, and confirms the results. It is split into small parts that are confirmed one at a time, followed by one approval of the whole.

It closes three gaps: no view of what a plan does (G02), no example patients around limits (G09) and no approval record (G14) (GAPS:94, :101, :106). It covers the items that the PLAN table lists as covered by no slice, except the translation agent and the meaning check.

1. **Parts.** One part for each outcome, such as one drug. Then short parts: three lists that are confirmed item by item, questions for the author, items checked by reading only, and the final approval.
2. **Patients.** A tool, not an agent, makes patients on each side of every limit, changing one thing at a time. A limit that changes no shown result is reported.
3. **Why.** From any result the clinician can open the rule in fixed plain English beside the source lines it cites. A rule reached by steps shows each step with its own source and reason.
4. **Lists confirmed one by one.** Three things no example patient can settle are put to the clinician as lists: what the plan does when a fact is **not known**; every fact that is **decided by date, without asking the provider**; and every **source line that is not used as a rule**. The first two were approved on 2026-12-30 as things a clinician must confirm. This document says where the confirmation is made and recorded.
5. **Questions.** Every undecided point goes to the author. The answer is recorded outside the program.
6. **Approval.** One stored record names, by fingerprint, the English, the program, the meaning check, the patients and every confirmation. Any change voids it.

A patients-first review cannot see everything. Section 10 says what it misses and offers small additions.

## 2. Decisions this rests on

### 2.1 By the owner on this design, 2026-12-27

These are the owner's answers, as passed on by the coordinator.

| # | Question | Owner's answer |
|---|---|---|
| Approach | Rule by rule, patients first, or source line by line? | **Patients first.** "For D approach we need more work on this, but B makes the most sense, we should focus on outcomes and also take clinicians through different parts and confirm separately, so it is not overwhelming clinicians." I had recommended source line by line. |
| Q1 | Does the clinician state the expected result first, or confirm a shown result? | **The clinician chooses.** "They can choose, if they add an expectation doc that we define, then they want the expected results confirmed first, otherwise we can confirm the result as shown. Lets worry about the expectation doc later." |
| Q2 | Who approves? | **The author alone, for now.** "Right now just the author, but we can change it later." |
| Q3 | Where is the review done in the first version? | **A screen in the admin dashboard**, with stored approvals. I had recommended a generated document. |
| Q4 | What is reviewed again after a change? | **Any change voids the approval; the view marks what changed since the last approved version; the clinician signs the whole again.** |
| Q5 | May a version be approved while a limit, dose or duration exists only as text no patient can test? | **Yes, with a separate tick for each and a list in the record headed "checked by reading only".** |

### 2.2 Approved by the owner since, and applied here

All approved on 2026-12-29 or 2026-12-30. Each is taken as given. The last column says what it changes in this design.

| Approved | Rule | Effect here |
|---|---|---|
| Every source line is accounted for. This was this document's option O1 | IMPROVE R-VIEW-2 | The plan states the lines it covers. A covered line that nothing cites, and that is not marked `not a rule`, blocks publication. Section 8.3 |
| A plan may act on a fact that is not known, if it says how. The compiler lists every rule that may do so, and the clinician confirms each | IMPROVE R-KNOWN-5, R-VIEW-3 | A new part. Section 8.1 |
| A plan may let the date decide between records. Before publication a clinician confirms every such item, and an unconfirmed one blocks publication. Where the confirmation is recorded was left to this document | DIS R-DIS-14, decision 4; TIME section 9.1 | A new part, and new fields in the approval record. Sections 8.2 and 11 |
| When records disagree and the plan says nothing, the provider is asked, and only the provider settles it | SPEC R-FIX-4, 2026-12-29 | The words in section 4 |
| Advice for or against, the source's own strength wording, and who decides | IMPROVE R-DIR-1 to R-DEC-1 | More result words. Section 4 |
| One recommendation can override another | IMPROVE R-OVR-1 to R-OVR-6 | Wording, and one more patient. Sections 4 and 6.2 |
| Roots, steps, stops, groups and `one of`. A step may carry its own `cites` and `rationale` | SHAPE as cut down in IMPROVE section 7; SHAPE R-SHAPE-5a | The "why" view shows the route. Sections 6.2 and 7.1 |
| Numbers, units, dates, readings, events, medications and the allergy check | VOCAB | The first version's assumptions about "Task C" are now approved rules. Section 14 |
| Record age in hours, earlier episodes, due dates, age at an event, results taken too early | TIME | More example patients and wording. Sections 6.2 and 7.1 |
| The extra example patients and the fixed wording for all of the above | IMPROVE R-VIEW-4, R-VIEW-5; DIS section 12; VOCAB section 11 | Section 6.2 and section 7.1 take them as written |
| Shared definitions for a field of medicine ("packs"): direction only | IMPROVE R-PACK-1 to R-PACK-4 | A pack's fingerprint is part of the approval. Section 11.1 |

**Still the owner's, and not assumed here:** whether a provider's answer may settle a record that cannot be read (SPEC section 13, call 3). No generated patient depends on it.

## 3. Scope

**In**

- What the clinician sees and confirms, part by part.
- How example patients are chosen and shown.
- The plain-English view of a rule beside its source.
- The three lists confirmed item by item, and where each confirmation is recorded.
- Taking undecided points to the author and recording the answers.
- The approval record, and what voids it.
- What the PPL library must provide, what a service must store, and what the screen records. These are requirements, not a database design or a page layout.

**Out**

- The translation agent and the meaning check (SPEC:45). The meaning check is treated as a file and a verdict.
- How anything is written in PPL. That is SPEC, VOCAB, IMPROVE, SHAPE, DIS and TIME.
- The expectation document's format (owner: later).
- Login. Section 13 says what is done until it exists.
- A guard on the wording of questions to the provider (trial finding E12). Section 7.3 puts the wording in front of the clinician. It does not replace that guard, which is still to be designed.
- The live pathway engine and its JSON authoring format. PPL does not use them (SPEC:47).

## 4. Words the clinician sees

The clinician never sees PPL or engine names. Every result is one of the words below, with a reason. Advice **for** an action and advice **against** it read differently (IMPROVE R-DIR-2).

| Clinician sees | Engine result | Advice is | Reason shown |
|---|---|---|---|
| **Offered** | `Proposed` | for | — |
| **Advised against** | `Proposed` | against | — |
| **Not offered** | `NotApplicable` | for | "Does not apply to this patient", naming the condition that is not met |
| **Not offered** | `Withheld` | for | "Stopped by", naming the exclusion that is met. If it is overridden: "because … applies instead". If an allergy is recorded, the check says so |
| **No advice against it** | `NotApplicable`, `Withheld` | against | The same two reasons |
| **Cannot tell** | `Unresolved` | for | The cause, from the list below |
| **Cannot tell whether to advise against it** | `Unresolved` | against | The same |
| **Not decided** | An undecided marker in place of a result | either | The question for the author, by number |

Causes shown with "Cannot tell":

| Cause | Wording |
|---|---|
| Nothing recorded | "information missing" |
| Records disagree | "records disagree; the provider is asked" |
| Records establish two facts of an `only one` | "Records say both … and …. Only one can be true" (IMPROVE R-VIEW-5) |
| A record cannot be read | "a record cannot be read" |
| The records that count neither establish nor refute it | "the record is unclear" |
| A source of records failed or is incomplete | "a source of records could not be read in full" |
| The order of two events is not clear | "it is not clear which of … and … came first" (IMPROVE R-SEQ-1) |
| An event the fact depends on is not known | "the date of '…' is not known", with the event's own cause (TIME R-CAUSE-1) |
| Every record is too old, too early, or from the wrong episode | "no record counts", with each record's reason (section 7.1) |
| A safety check could not run | "the allergy check could not run" |
| An overriding recommendation cannot be decided | The whole result reads "Cannot tell yet, because … may apply instead" (IMPROVE R-VIEW-5) |
| Two options of a `one of` are open | "the provider is asked to choose between …" (SHAPE R-SHAPE-23) |

The wording of the rows that name no approved rule is new here. (Judgement)

- **R-WORD-1** The four engine values are those of `RecommendationDisposition` (Verified: `libs/pathway-language/src/recommendation.ts:37`). A result can instead be an undecided marker (Verified: `libs/pathway-language/src/execute/types.ts:74`).
- **R-WORD-2** "Not offered" always shows which of its reasons applies. "Cannot tell" and "Not decided" are never shown as "Not offered".
- **R-WORD-3** A finding is shown as **Shown** (true), **Not shown** (false), **Cannot tell** or **Not decided**.
- **R-WORD-4** The words and their mapping are fixed in the library, so the screen cannot choose different ones.
- **R-WORD-5** "No advice against it" is never shown as approval of the action, and never as "Offered" (IMPROVE R-DIR-2).
- **R-WORD-6** Beside every result the screen shows, in the fixed wording of IMPROVE R-VIEW-5: how strongly the source words it ("The source says: 'consider'", or "The source does not say how strongly"), and "To be decided with the patient" where the plan says so. Neither ever changes a result (IMPROVE R-STR-2, R-DEC-1).
- **R-WORD-7** A result reached **because a fact is not known** says so, and shows the question to the provider that is still open: "Offered, because GBS status is not known. The provider is still asked for it" (IMPROVE R-KNOWN-6).
- **R-WORD-8** Every result for a medication with advice **for** carries VOCAB's statement of what was checked: "Allergy only. Interactions, duplicate treatment, dose and organ function were not checked" (VOCAB R-ALG-5). Advice against a drug has no allergy check (IMPROVE R-DIR-4), and its result says "No safety check applies to advice against".

The screen shows no order of preference between drugs. An override is not a preference: it is shown as "Not offered, because … applies instead". When the preferred one is stopped by an allergy, the one it replaced stays off, and the result says so (IMPROVE R-OVR-4).

## 5. The review in parts

**R-PART-1** A review is made of parts. Each is small enough to finish in one sitting and is confirmed on its own.

| Part | Holds | The clinician does |
|---|---|---|
| Outcome part, one for each outcome | The example patients for that outcome and the result for each | Confirms or disputes each result, then confirms the part |
| What this plan does when something is not known | Every rule that may act because a fact is not known (section 8.1) | Confirms or rejects each |
| Decided by date, without asking the provider | Every fact where the plan lets the date decide between records (section 8.2) | Confirms or rejects each |
| Source lines not used as rules | Every covered source line the plan marks `not a rule` (section 8.3) | Confirms the list, or marks a line "should be a rule" |
| Questions for the author | Every undecided point (section 9) | Answers each, or deliberately leaves it open |
| Checked by reading only | Every limit, dose, duration or wording that no patient can test (section 7.3) | Ticks each one after comparing it with the source |
| Approval | A summary of all parts, what is still open, and what changed since the last approval | Approves the whole, or cannot (section 11) |

- **R-PART-2** An **outcome** is one action, or one finding. Two groupings apply, and nothing else is grouped. (Judgement)
  - Recommendations for and against the same action are one outcome, so the clinician sees "offered", "advised against" and "neither" for it side by side. "The same action" is the action key of SHAPE R-SHAPE-25, which leaves direction out.
  - Medication recommendations that name the same coded drug are one outcome, even when dose or wording differ. VOCAB section 14 leaves this grouping to this document.
  - A finding is an outcome of its own, with the words of R-WORD-3.
- **R-PART-3** Parts can be done in any order and on different days. A confirmation records who, when, and the part's fingerprint (section 11.2).
- **R-PART-4** A part with more than 12 patients is split, by limit or by route, so no screen asks for more than 12 confirmations. (Judgement; the number is a guess to be tested with clinicians. The designs approved since add many patients, so most outcomes will be split.)
- **R-PART-5** Disputing a result does not edit anything. It records the patient, the result shown, what the clinician expected, and a note. A part with a dispute cannot be confirmed. The dispute goes back for the program or the English to be changed, which makes a new version.
- **R-PART-6** A part that would be empty is not shown. The approval summary says "none in this plan" for it.

### Worked example: the nitrofurantoin part

Illustrative only. Nothing was run; the results stand for what a program might give. Limits come from UTI lines 176–178, 195, 199 and 205–206.

```
Nitrofurantoin                                                 Part 4 of 11
Advice for.  The source does not say how strongly.
Starting patient: 20 weeks 0 days, bacteriuria, G6PD not deficient,
                  no allergy recorded to it, no suitable alternative.
                  Result: Offered.
Each patient below differs from her in one way.

 Around "38 weeks" (source line 176)
  A  37 weeks 6 days            Not decided - Question 2            [agree] [dispute] [why?]
  B  38 weeks 0 days            Not offered - stopped by "at term"  [agree] [dispute] [why?]
  C  recorded 37 weeks 4 days, three days before the run date
                                Not offered - stopped by "at term"  [agree] [dispute] [why?]
  D  gestational age not recorded
                                Cannot tell - information missing   [agree] [dispute] [why?]

 Around "42 weeks" (source line 176)
  E  42 weeks 0 days            Not offered - stopped by "at term"  [agree] [dispute] [why?]
  F  42 weeks 1 day             Not decided - Question 3            [agree] [dispute] [why?]

 G6PD deficiency (source line 177)
  G  G6PD deficient             Not offered - stopped by "G6PD deficiency"
  H  G6PD not recorded          Not decided - Question 5

 Allergy check
  I  allergy to it recorded     Not offered - an allergy to nitrofurantoin is recorded
  J  allergy list could not be read
                                Cannot tell - the allergy check could not run
```

Patient C tests the one calculation PPL does on a recorded age: her record is three days old and crosses the limit on the run date.

## 6. Example patients

### 6.1 Who makes them

- **R-PAT-1** A tool in the PPL library makes the patients from the compiled program. It uses fixed rules and no model. No agent ever makes them, so a mistake in the translation cannot shape the patients that test it. An agent may suggest a patient. A suggestion counts only once the clinician adds it under R-PAT-2, and the record marks it as suggested by an agent. (Owner, 2026-12-31, decision 9.)
- **R-PAT-2** The clinician can add patients to any part. Added patients are kept with the generated ones and are part of what is approved.
- **R-PAT-3** Every patient is a `.pplcase` file (SPEC 4.4, VOCAB 8.3, SHAPE 8.5), so the review runs exactly what the tests run.

### 6.2 How they are chosen

- **R-PAT-4 Starting patient.** For each outcome, one patient for whom it is offered (or, for advice against, advised against), chosen by a fixed order so that the same program always gives the same patient. If none exists, for example because every way to "Offered" passes through an undecided item, the starting patient is the one closest to offered, and the part says so.
- **R-PAT-5 One change at a time.** Every other patient differs from the starting patient in one condition. The screen says which.
- **R-PAT-6 For each limit** that feeds the outcome: one patient at the nearest value on each side of it, and one whose value cannot be used (not recorded). The compiler's limit table gives both values exactly (VOCAB R-LIM-7). A range has two limits and gets both sets. For a limit on the time since an event: the last unit before it and the first at it (IMPROVE R-VIEW-4).
- **R-PAT-7 For each limit on a reading that moves with the date,** one more patient whose record is older than the run date and who crosses the limit only after the days are counted (VOCAB 5.3).
- **R-PAT-8 For each yes/no fact** that feeds the outcome: yes, no, and not recorded.
- **R-PAT-9 For each allergy check,** one patient with the allergy recorded, and one for whom the check cannot run.
- **R-PAT-10 A limit must show.** For every limit, the patient just below and the patient at the limit must get different results for at least one outcome. If they do not, the limit is listed as "changes nothing for these patients" in the reading part (section 7.3) and needs its own tick. This is the check that would have caught the term limit set to 36 weeks, which no patient showed (GAPS:81, :118).
- **R-PAT-11** Every case states its run date, and where the program needs them, the run's time of day and the date the current episode started (VOCAB R-CASE-V1; TIME R-AGE-5, R-HIST-3). Results never depend on the day the review happens.
- **R-PAT-12** Patients whose records disagree are generated where a rule below asks for one, and otherwise once for each outcome, on its first fact. (Judgement, to keep parts small.)

**R-PAT-13 Patients added by the designs approved on 2026-12-30.** The first table is IMPROVE R-VIEW-4 and DIS section 12, as approved.

| For each | The generator adds |
|---|---|
| `known` statement | One patient with the fact missing, and one whose records disagree |
| Override | One patient for whom both recommendations would apply |
| `use latest` on a reading | One patient whose older and newer values fall on different sides of a limit |
| `use latest` on evidence | One patient whose earlier and later records differ, and one with two different records at the same latest time |
| Pair after `only when` | One patient with the records in that order, and one in the reverse order |

The second table is this document's proposal for constructs whose designs name no patients. (Judgement)

| For each | The generator adds |
|---|---|
| `use first` on evidence, a reading or an event | The mirror of the `use latest` patients: earlier and later records that differ, and two different records at the same earliest time |
| `use latest` on an event | One patient whose earlier and later dates fall on different sides of a limit |
| Route to a recommendation that several routes reach | One patient for whom only that route is open (SHAPE 7.4) |
| `stop when` | One patient for whom the stop holds and the route would otherwise be open. Shown as "does not apply", not "stopped by" (IMPROVE R-SEQ-3) |
| `choice … one of` | One patient with exactly one option open, and one with two open, for whom the provider is asked to choose |
| `only one` | One patient whose records establish two of the facts |
| `current within <n> hours` | One record just inside the limit, one just outside, and one with a date and no time that is in doubt (TIME R-AGE-3) |
| `admit episode earlier` | Yes in one earlier episode and no in another; yes and no inside one earlier episode; the only record in the current episode; and a provider's "no" about all earlier episodes (TIME R-HIST-4, R-HIST-5, R-ANS-2) |
| `reaches … on dueDate` | The limit patients of R-PAT-6 made from due dates, and one patient with two different due dates (TIME R-DUE-4) |
| Reading `at` an event | An event on each side of the limit, and one from before the dating starts (TIME R-AT-4) |
| `counts from`, `not within` | A record just inside the window, one just outside it, and one patient with no record of the event (TIME R-EARLY-4) |
| Fact that asks the provider | One patient whose records disagreed and whose provider has answered, once for each outcome |

What this does not do: it does not try combinations of two changes. Section 10 covers that.

### 6.3 How results are confirmed

- **R-CONF-1 Default: shown, then confirmed.** The screen shows each patient with the result, and the clinician agrees or disputes (owner, Q1).
- **R-CONF-2 With an expectation document.** If the clinician supplies one, its expected results are compared first, and the screen shows where they agree and differ before anything is confirmed. Every difference is kept in the record, including those later resolved.
- **R-CONF-3** The record says, for every confirmed result, which of the two ways was used.
- **R-CONF-4** A confirmed result is the case's `expect` line from then on. A later version that gives a different result for that patient fails the case, and the part shows as changed.

**The expectation document is not designed here** (owner: later). The design needs four things from it:

1. It describes patients in plain words and values, never by rule names from the program.
2. It gives one of the result words of section 4 for each patient and outcome.
3. It is fixed, with a fingerprint and a time, before any result for that version is shown to its author.
4. Its patients can be turned into `.pplcase` files without a person choosing which side of a limit a patient is on.

Open, with the document itself: an expectation document is written without seeing the generated patients, so its patients will not be the same ones. Whether it adds patients, or must be matched to generated ones, is undecided.

## 7. Plain-English view of a rule beside its source

### 7.1 The "why" view

- **R-WHY-1** Every result has a "why?" that opens the rule behind it. It shows: when the rule applies, what stops it, what it does, which condition decided this patient's result, and the cited source lines with their numbers, side by side.
- **R-WHY-2** The English is produced by fixed templates from the compiled program. No model writes it, so the view cannot itself mistranslate. The cost is stiff wording. (Judgement; IMPROVE R-VIEW-1 has since made this a rule.) The templates are those of VOCAB section 11 and IMPROVE R-VIEW-5. This document adds none that they give.
- **R-WHY-3** Names come from the program's quoted names and labels. A limit is written with its unit and whether the end is included, such as "38 weeks 0 days or more".
- **R-WHY-4** The view lists every one of the patient's records exactly once, as used, contributed to "cannot tell", or set aside with the reason (SPEC R-FIX-3), and always shows each record's date. The reasons now include "not the latest", "not the first", "too old", "too early", "before the event" and "not from before this episode" (DIS R-DIS-6; TIME section 9.1). A record that was too early shows the first date from which a sample would count (TIME R-EARLY-6).
- **R-WHY-5** A rule with no citation shows "No source line is cited for this rule" in place of the source. A step with no citation shows "No source line is cited for this step".
- **R-WHY-6** The view states that the citation check proves only that the quoted text exists, not that it supports the rule (SPEC:409). Judging support is the clinician's job here.
- **R-WHY-7 Routes.** Where a recommendation is reached by steps, the view shows each open route from its root, step by step. Each step shows its condition in fixed English, its own cited source lines, and its `rationale` (SHAPE R-SHAPE-5a). A closed route shows the step or stop that closed it. Groups are shown as headings only.
- **R-WHY-8 The author's own words are marked.** A `rationale`, an action's text and a `not a rule` reason are quoted as written and labelled "the author's words". They are never mixed into a template sentence (IMPROVE R-VIEW-1).
- **R-WHY-9 Dates that move a result.** Where a gestational age comes from a due date, the view shows the due date, the date it was made, the run date and the age (TIME R-DUE-5). An age at an event after the birth is labelled "counted from this pregnancy's dating, also after birth", and one from before the dating starts is never shown as a negative age (TIME R-AT-4, R-AT-6). A record admitted from an earlier episode reads "recorded in an earlier episode of care" (TIME section 4).

```
Why is patient B "Not offered"?

Rule: Nitrofurantoin                       Source
 Applies when:                              172  - Dose: 50-100 mg PO 2-4 times daily (BID-QID)
   bacteriuria or cystitis                  176  * Avoid at term (38-42 weeks gestation) - risk
 Stopped when any of:                            of neonatal hemolytic anemia
 > gestational age is from 38 weeks 0 days  177  * Avoid with G6PD deficiency
   to 42 weeks 0 days, both included
                            <- this decided
   G6PD deficiency
 Does: propose nitrofurantoin 50 to 100 mg
   each dose, by mouth, 2 to 4 times a day,
   for 5 to 7 days
 Not offered if an allergy to nitrofurantoin is recorded.
 Not offered until it has been checked.

Records for this patient
 Used:      gestational age 38 weeks 0 days, recorded 2026-01-10 (run date 2026-01-10)
 Set aside: none
```

A route, with a step's own source and reason. Illustrative; the wording of the plan lines is invented.

```
Why is patient M "Offered"?   Give prophylaxis

 Reached by:
  In labor                                   Source: GBS 122
   > Status not known                        Source: GBS 125
       GBS status is not known                 The author's words: 'Why this branch exists'
       (nothing recorded / the record is too old)
     > Has a risk factor                     Source: GBS 125
 Not reached by:
  In labor > Known positive                  closed: GBS status is not known
```

### 7.2 Every rule, in one place

The owner chose patients first, so the rule view is opened from a result and is not the main walk. The same rendering of **every** rule and every route is also available as one read-only list, reached from the approval part. Nothing in it needs a tick. It closes the "plain list of every rule" asked for in G02 (GAPS:94) without adding a part. (Judgement)

### 7.3 Checked by reading only

Required by the owner's answer to Q5.

- **R-READ-1** An item belongs in this part if no generated patient can show whether it is right. That means:
  - a limit, dose, frequency, duration or route that exists only inside free text, such as a label, a `note` or a question's wording;
  - a structured dose, frequency, duration or route. It is the same for every patient, so no patient result depends on it;
  - education text, and every other action text;
  - a step's or a stop's `rationale`. It changes no result (SHAPE R-SHAPE-30), and the provider will read it;
  - the wording of every question the plan asks the provider. One word changed three results in the trial, and nothing checks wording (trial finding E12);
  - a step or a stop with no citation (R-HOLE-1);
  - a limit reported by R-PAT-10.
- **R-READ-2** Each item is shown beside its cited source line and has its own tick: "I compared this with the source."
- **R-READ-3** The approval record lists every such item under the heading "Checked by reading only".
- **R-READ-4** The tool finds number-like text in free text with a fixed pattern (digits followed by a unit word, or a range). Text it does not recognise is still listed, so nothing is left out; the pattern only decides the label. (Judgement)
- **R-READ-5** Quoted strength wording is not in this part. The compiler already refuses words that are not in the cited lines (IMPROVE R-STR-1). `strength none` is in it: the compiler cannot tell that the source does give a strength, so the item reads "The source does not say how strongly" beside the cited lines.

```
Checked by reading only                                        Part 9 of 11
 [ ] Cephalexin: 250 to 500 mg each dose, by mouth, 2 times a day, for 5 to 7 days
       166  - Dose: 250-500 mg PO twice daily (BID)
       167  - Duration: 5-7 days
 [ ] Nitrofurantoin: 50 to 100 mg each dose, by mouth, 2 to 4 times a day, for 5 to 7 days
       172  - Dose: 50-100 mg PO 2-4 times daily (BID-QID)
```

A dose ten times too high and a three-day course both passed all 16 patients in the UTI test (GAPS:80). This part is where they are caught, and only by reading. VOCAB says the same: nothing in PPL judges whether a dose is sensible (VOCAB 7.2).

## 8. Lists the clinician confirms one by one

Three lists come from the compiler. Each item is a statement about what the plan does, in fixed words, and the clinician says whether the plan should do that. They are separate parts so that none is lost among patients.

Rules for all three:

- **R-LIST-1** The compiler makes the list. The screen adds and removes nothing.
- **R-LIST-2** Each item shows its sentence in fixed wording, the source lines its statement cites, and the example patients that show it at work, with a link to each.
- **R-LIST-3** The clinician gives each item one of two answers: "This is what the plan should do", or "It is not", with a note. The second is a dispute (R-PART-5): it blocks the part and goes back to the author.
- **R-LIST-4** A confirmation is tied to the item's own fingerprint. It covers everything the item's meaning rests on, and every word shown to the clinician for it. (Judgement)
  - **A "decided by date" item (8.2):** the contract identity of the `evidence`, `reading` or `event`; all text shown for the item; and its cited lines. The `use` clause, `current within`, `counts from`, `not within` and the `episode` word are already part of that identity (DIS R-DIS-5; VOCAB R-TIME-7 as changed by TIME section 9.1). So changing any of them makes the item unconfirmed again.
  - **A "not known" item (8.1):** the identity of the rule that acts (the recommendation, step, stop or override); the `known` statement with its `false when` list; the contract identity of the fact that the `known` names, and so its `use` and `current within`; all text shown; and the cited lines of each. So adding a cause to the list, changing what "too old" means, or adding `use latest` to the fact (the case DIS R-DIS-13 warns of) makes the item unconfirmed again.
  - **A `counts when missing` item (8.1):** the contract identity of the item that carries the clause and of the event it names, all text shown, and the cited lines.
  - **The list of 8.3:** the covered range, and each `not a rule` line with its text and reason.
- **R-LIST-5** A confirmation is stored by the service when it is made, with who, when, the fingerprint and whether the identity was verified (section 13). A later "It is not" for the same fingerprint withdraws it. The approval record (section 11.1) copies the confirmations that stand. The program holds none of it (SPEC R-LANG-3).

### 8.1 What this plan does when something is not known

Approved as IMPROVE R-VIEW-3.

- **R-NK-1** The list holds every rule that the compiler reports as "may act because this is not known" (IMPROVE R-KNOWN-5), and every `counts when missing` (TIME R-EARLY-4).
- **R-NK-2** Each is written as what the plan does, such as: "Offers prophylaxis when GBS status is not known and a risk factor is present." Under it, in the wording of IMPROVE R-VIEW-5: what "not known" covers for that fact, from its `false when` list, such as "GBS status is not known (nothing recorded / the record is too old)". The cause `indeterminate` reads "the record is unclear". All of it is part of the text the clinician confirms.
- **R-NK-2a** The sentence begins with what the rule does. A recommendation: "Offers …" or "Advises against …". An exclusion: "Does not offer … when …". A stop: "Closes the step … when …". An override: "Lets … replace … when …". A `counts when missing`: "Counts a result of … when no record of … is found". (Judgement: IMPROVE gives one example sentence and no rule for the others.)
- **R-NK-3** Records that disagree never make a fact "not known" in this sense. The provider is asked instead (IMPROVE R-KNOWN-3). The item says so, and one of its patients shows it.
- **R-NK-4** An item that no clinician has confirmed blocks publication, as for the list in 8.2. (Owner, 2026-12-31, decision 2.)

### 8.2 Decided by date, without asking the provider

Approved as DIS R-DIS-14, for evidence, readings and events.

- **R-DATE-1** The list holds every `evidence`, `reading` and `event` whose `use` is not `agreed`. That is the compiler's list of DIS R-DIS-14, built by PLAN card P6.7b for evidence and by later slices for readings and events.
- **R-DATE-2** Each item reads in fixed wording, followed by the item's other record rules in the wording of VOCAB section 11. The sentence depends on the kind of statement, because "unclear" exists only for yes/no evidence (DIS R-DIS-2).

| The plan writes | On | The item reads | Wording from |
|---|---|---|---|
| `use latest` | evidence | "Only the most recent record counts. An earlier, different result is not treated as a disagreement. If the most recent record is unclear, the fact is not known" | IMPROVE R-VIEW-5 |
| `use first` | evidence | "Only the earliest record counts. A later, different result is not treated as a disagreement" | IMPROVE R-VIEW-5 |
| `use latest only when established follows indeterminate` | evidence | "A later 'yes' replaces an earlier unclear record. Any other difference goes to the provider" | IMPROVE R-VIEW-5 |
| `use latest` | a reading | "Only the most recent measurement counts. An earlier, different value is not treated as a disagreement" | First sentence VOCAB section 11; second new here |
| `use first` | a reading | "Only the earliest measurement counts. A later, different value is not treated as a disagreement" | New here |
| `use latest` | an event | "Only the most recent record of the event counts. An earlier, different date is not treated as a disagreement" | New here |
| `use first` | an event | "Only the earliest record of the event counts. A later, different date is not treated as a disagreement" | New here |
| `admit episode earlier` | evidence | "Decided by date within each earlier episode of care. A yes in one earlier episode and a no in another is not asked about. Records that differ inside one episode go to the provider" | First sentence TIME section 9.1; the rest new here, from TIME R-HIST-4 |

The sentences marked "new here" are this document's. (Judgement)

- **R-DATE-2a Every `admit episode earlier` item is on the list, whatever its `use`.** *(Owner, 2026-12-31, decision 11.)* Under `earlier`, two episodes that went differently are never put to the provider, even with `use agreed` (TIME R-HIST-4). DIS R-DIS-14 read word for word lists only items whose `use` is not `agreed`, which would leave such an item off the list while its differences are settled without the provider. Its "why" view uses the `earlier` sentence above, and never "If the records differ, the provider is asked".

- **R-DATE-3** An item that no clinician has confirmed blocks publication (DIS R-DIS-14; PLAN card P6.16). Section 11.2 says how the publication check learns of a confirmation.
- **R-DATE-4** A fact with `use agreed`, or with no `use` clause, and without `admit episode earlier`, is not on the list. It needs no confirmation: the provider is asked whenever its records differ. The "why" view still says so.

Worked example. Illustrative; nothing was run.

```
Decided by date, without asking the provider                   Part 7 of 11
 1 of 2   "Screening culture positive"                source line GBS 53
   Only the most recent record counts. An earlier, different result is not
   treated as a disagreement. If the most recent record is unclear, the fact
   is not known.
   Only records from the last 5 weeks count.

   Patients that show it:
     P  negative, then positive four weeks later      Offered
     Q  positive and negative at the same time        Cannot tell - records disagree;
                                                      the provider is asked
   ( ) This is what the plan should do
   ( ) It is not: ______________________
```

### 8.3 Source lines not used as rules

Approved as IMPROVE R-VIEW-2. It was option O1 of this document's first version, and is the only check that can see a rule the translation left out.

- **R-SRC-1** The plan states the lines it covers. A covered line that nothing cites and that is not marked `not a rule` is reported as `SOURCE_LINE_NOT_USED`, which blocks publication. A review may still be done on such a program. The part then lists those lines first, headed "Not accounted for", and the version cannot be approved (R-APP-8). The author must cite each or mark it.
- **R-SRC-2** This part shows what is left for a person to judge: every covered line marked `not a rule`, in source order, with the author's reason.
- **R-SRC-3** The clinician confirms the whole list once, and can mark any line "should be a rule". A marked line is a dispute (R-PART-5). One confirmation for the list, and not one tick a line, because most such lines are headings and blank lines. (Judgement)
- **R-SRC-4** The part also shows the covered range itself, such as "lines 75 to 82 of gbs.txt", so the clinician can see whether the range is the whole of what they wrote.

## 9. Undecided points and the author

- **R-Q-1** Every `undecided` item in the program is one question (R-UND-8, SPEC:235). The question shows the item's `explains` text and its cited lines side by side (SPEC:224–226).
- **R-Q-2** A question can also exist with no undecided item, for something the source never mentions, such as allergies (GAPS:72). These come from the translation agent's question list. Its format is not settled; this design needs each question to have a stable number, a text, and the source lines it concerns, if any.
- **R-Q-3** The author gives each question one of three answers:
  - **Answered:** the author's words, in English.
  - **Left open on purpose:** the item stays undecided, and the version cannot be approved for publication (R-UND-2, SPEC:239).
  - **Not for this plan:** the author says the point is outside the plan's scope, with a reason.
- **R-Q-4** An answer is recorded with who, when, the question, the answer, and the fingerprint of the English it was asked about. The **question log** is kept outside the program, because approval and its history do not belong in source (R-LANG-3, SPEC:209), and because an answered item is deleted from the program and would take its reason with it.
- **R-Q-5** An answer does not change the program. It becomes new English: either the source is revised, or the answer is added to it as an addendum that the program can cite. Either way the English fingerprint changes and a new translation is made. The log links the answer to the version that first reflects it. (Judgement: this keeps one rule, "the program cites the English", with no second path by which an answer reaches the program.)
- **R-Q-6** The screen never suggests an answer. GAPS recommends that the agent may not choose when the English is unclear (GAPS:225).
- **R-Q-7** Results that depend on an open question show "Not decided - Question N", so the clinician sees which patients each question affects.

These are questions to the **author** about the care plan. They are not the questions a plan asks a **provider** about one patient, which appear in results (section 4).

Worked example, from the UTI section:

```
Question 1                                                 affects 3 patients
 The source allows it in one line and restricts it in another.
   178  * Acceptable in first/second trimester only if no alternatives
   199  - All standard agents acceptable
 ( ) Answer: ______________________
 ( ) Leave open on purpose
 ( ) Not for this plan, because: ______
```

## 10. What a patients-first review cannot catch

The UTI test planted 21 mistakes (Verified: GAPS:76–81).

| Outcome in the test | Count | In this design |
|---|---|---|
| Rejected by the compiler | 4 | Never reaches review |
| Changed a drug result for some patient | 11 | Visible in an outcome part, if the clinician notices the wrong result |
| Changed displayed text only | 3 | Caught only in "Checked by reading only" |
| Silent for all 16 patients | 3 | Term limit set to 36 weeks: caught by R-PAT-6 and R-PAT-10. Missing citation: shown by R-WHY-5. False citation: caught only if the clinician opens "why?" and reads the source |

Holes, each with the smallest addition I can see. The owner decided each option on 2026-12-30 or 2026-12-31.

| Hole | Why patients miss it | Option |
|---|---|---|
| **H1. A rule the translation left out.** | No rule means no outcome, no part and no patient | **Closed on 2026-12-30.** O1 was taken as IMPROVE R-VIEW-2. Section 8.3 |
| **H2. Two conditions that go wrong only together.** | Patients change one thing at a time (R-PAT-5). Overrides and "not known" rules make this more likely than it was | **O2, taken.** In each outcome part, a line: "N other combinations exist; M give Offered", which opens a table of every combination of conditions and its result. Read-only unless the clinician adds one as a patient. Possible up to the limit the compiler already sets for its own checks (IMPROVE R-CHK-3) |
| **H3. A rule or step that cites the wrong lines.** | Results are right; only the "why?" view shows the mismatch, and opening it is optional | **O3, not taken.** Requiring "why?" to be opened once for each rule before its part can be confirmed. It would add reading to every part. Opening "why?" stays optional |
| **H4. A rule or step with no citation.** | Only a compile warning (SPEC:409). `covers` makes sure every line is used by something. It does not make sure every rule has a line | **O4, taken.** A recommendation with no citation blocks the start of review. A step or stop with no citation does not block; it is listed in "Checked by reading only" with its own tick. Compilation is unchanged |
| **H5. Agreeing by habit.** | The default shows the result first (owner, Q1) | The owner's expectation document is the answer for those who choose it. No further option proposed |
| **H6. A date rule that is right in words and wrong in medicine.** | Whether "the latest result wins" is right for a fact is a clinical judgement no patient proves | Closed as far as a review can: section 8.2 puts each one to the clinician |

- **R-HOLE-1 (O4)** The review of a program in which a recommendation has no citation does not start. The screen names the recommendation. A step or a stop with no citation is a reading item (R-READ-1).
- **R-HOLE-2 (O2)** Each outcome part has a read-only table of every combination of the conditions that feed the outcome, with the result for each. Nothing in it is confirmed. The clinician can add any row as a patient (R-PAT-2). Above the compiler's limit the table is not shown, and the part says so.

What stays open after these: a rule or step that cites the wrong lines (H3) is seen only by a clinician who opens "why?".

## 11. Approval

### 11.1 What the record holds

One stored record for each approved version. It ties together what the PLAN table names: which English, which program, which check and which patients were approved together.

| Field | Content |
|---|---|
| English | File name, SHA-256, the lines the plan says it covers (IMPROVE R-VIEW-2), and any addenda (R-Q-5), each with its SHA-256 |
| Program | SHA-256 of the PPL source text, the library name and version, and the compiler's and engine's versions |
| Packs | For each pack the plan includes: name, version and fingerprint (IMPROVE R-PACK-1). None exist yet |
| Meaning check | SHA-256 of its output file, its verdict as given, each finding and the approver's answer to it, and the fingerprints of the English and program it says it checked. Opaque until a meaning check for real use is specified |
| Patients | For each case: SHA-256 of the case file, the part it belongs to, the result shown, and how it was confirmed (R-CONF-3) |
| Expectation document | SHA-256 and time, if one was supplied; every difference found |
| Not known | Each item of section 8.1: its fingerprint, the sentence shown, who confirmed it and when |
| Decided by date | Each item of section 8.2: the same |
| Source lines not used as rules | The list of section 8.3 and its one confirmation |
| Questions | Each question, its answer and who answered |
| Checked by reading only | Each item and its tick |
| Part confirmations | For each part: fingerprint, who, when |
| Open points | Anything the reviewer saw as not reviewed, such as results a case does not check (R-CASE-4, SPEC:125) |
| Signatures | A list. Each has a person, a role, a time, and the fingerprint of everything above |
| Previous approval | The record this one follows, if any |

- **R-APP-1** The list of signatures has one entry today, with the role "author" (owner, Q2). More entries and other roles can be added later without changing the record's shape. Which roles are required is a setting outside the record.
- **R-APP-2** The record says "approved by", never "safe" or "correct". PLAN already forbids those words in the blocker list (`phases-1-7.md:383`).
- **R-APP-3** The record is never edited. A correction is a new record.
- **R-APP-4** Fingerprints of files are SHA-256 of the file's bytes. A change of spacing in the program therefore voids the approval. That is stricter than the contract identity rule (R-ID-6, SPEC:103) and is deliberate: what was approved is the exact text. It also means a changed `rationale` or citation voids the approval, although neither changes a contract identity (SHAPE R-SHAPE-30). (Judgement)
- **R-APP-4a** A new version of a pack changes nothing until the plan names it, and then the plan's approval is void (IMPROVE R-PACK-4).

### 11.2 Confirmed separately, approved once

- **R-APP-5** An outcome part's fingerprint covers: the recommendations of that outcome, with their direction, strength and decider; the steps and stops on every route to them, with their citations and `rationale`; the recommendations that override them or that they override; the cited source lines; the part's case files; the result for each case; and the engine version.
- **R-APP-5a** The other parts have fingerprints too. A reading item: its text as shown and its cited lines. The reading part: its items. A question: its number, text and cited lines, and its answer. The questions part: its questions. The lists of section 8: R-LIST-4.
- **R-APP-6** A part confirmation is valid only while the part's fingerprint is unchanged. It is not an approval and makes nothing publishable.
- **R-APP-7** The approval can be given only when: every part is confirmed with its current fingerprint; no result or list item is disputed; every item of sections 8.1 and 8.2 is confirmed; the list of section 8.3 is confirmed; every reading item is ticked; every question has an answer; every meaning-check finding has an answer (R-APP-9); and the meaning check's fingerprints match the English and program being approved.
- **R-APP-8** Two outcomes are possible at the end. Either way a record is stored.
  - **Approved:** all of R-APP-7 holds, and the list of what blocks publication (R-APP-10) is empty.
  - **Reviewed, open points remain:** R-APP-7 holds and that list is not empty. Examples: a question left open on purpose; an undecided item whose answer has not yet become new English (R-Q-5); a source line not accounted for. The record names each blocker. It is never treated as approval.
- **R-APP-9** A failing meaning-check verdict does not by itself prevent approval. Every finding it reports is shown at the approval part, and the approver records an answer to each: fixed, or set aside with a reason. A finding with no answer prevents approval. (Owner, 2026-12-31, decision 8.)
- **R-APP-10 How the publication check learns of a confirmation.** The library's list of what blocks publication (PLAN card P6.16) takes one more input beside the compiled program: the fingerprints of the confirmed items, as typed values. The service supplies the confirmations that stand for this version (R-LIST-5): stored, not withdrawn, and with the item's current fingerprint. Every item of section 8.2 whose fingerprint is not among them is a blocker, and so is every item of section 8.1 (R-NK-4). With no input, every such item blocks, which is what the card says today. The library still reads no stored state. (Judgement)
- **R-APP-11 Publication needs an approval.** A version is published only if both hold: the blocker list of R-APP-10 is empty, and a stored record with the outcome **Approved** exists whose every fingerprint matches this version. The blocker list sees only the program and the two lists. The record is what proves the rest of R-APP-7: parts confirmed, no dispute, reading items ticked, meaning-check findings answered. The service that publishes enforces this, not the library. (Judgement; it restores the "separate gate" of the first version.)
- **R-APP-12 Trial only.** A record that holds any signature or confirmation marked "identity not verified" carries the mark **trial only**. Publication for clinical use refuses a trial-only record (R-WHO-2). Until login exists every record is trial only.

### 11.3 After a change

Owner, Q4: any change voids the approval; the view marks what changed; the clinician signs the whole again.

- **R-CHG-1** If any fingerprint in the record differs from the current one, the version is not approved. There is no partial approval.
- **R-CHG-2** The review of the new version marks each part and each list item **changed**, **new**, **removed** or **unchanged** against the last stored record of this plan, by comparing fingerprints. Inside a changed part it marks which patients' results differ and which rule text differs. A change that touches no part, such as spacing or a comment, still voids the approval (R-APP-4). The approval part shows it as "text changed, no part affected", with the changed lines.
- **R-CHG-3** Because a part's fingerprint includes the results of its patients on the new program, a part whose own rules are untouched but whose results moved is marked changed.
- **R-CHG-4** The final signature covers the whole new version.
- **R-CHG-5** An **unchanged** part, and an unchanged item of section 8, is shown as "unchanged since approval of <date>" and needs no new confirmation before the single signature. Its earlier confirmation is copied into the new record, with its original person and time. The fingerprint proves the same patients give the same results and the same sentence was confirmed. (Owner, 2026-12-31, decision 7.) What this accepts: results for patients nobody generated could differ.
- **R-CHG-6** The earlier record may be one that ended "Reviewed, open points remain". Answering a question makes new English and a new version (R-Q-5), so a first review usually ends that way, and its confirmations would otherwise all be lost. (Judgement: the owner's answer spoke of approved versions.)

## 12. What must exist, and where

### 12.1 The PPL library provides

Typed values only. The library reads no files and holds no JSON, as today.

1. **A review model** for a compiled or preview program and its source documents: the parts; for each outcome its rules and routes in fixed English with their cited lines; every limit, from the compiler's limit table (VOCAB R-LIM-7); the three lists of section 8; every reading-only item; every undecided item; every rule and step with no citation.
2. **Generated patients** as case values, following section 6.2.
3. **Result words** for each case and outcome (section 4), with the "why" content for each (section 7.1).
4. **Fingerprints** for a part, a list item and a whole review (sections 8 and 11).
5. **A comparison** of two review models, giving the marks in R-CHG-2.
6. **The publication check** with confirmed items as an input (R-APP-10).

How I read SPEC's JSON rule here. SPEC removes JSON from the parts of PPL it lists (SPEC:69–84) and allows systems around PPL to use JSON by their own standards, converting before they call PPL (R-EDGE-1, SPEC:131). So: the library returns typed values; the service that hosts the review turns them into GraphQL types; GraphQL's own wire format is the service's business. The library gains no "to JSON" function, and no library type means "any value" (R-REC-4, SPEC:94). (Judgement on a rule SPEC does not state for new parts.)

### 12.2 A service stores

Requirements, not a schema.

- Program source, case files, source documents and addenda as **text** (R-EDGE-2, SPEC:132), each findable by its SHA-256.
- The question log, part confirmations, list confirmations, disputes and approval records, each never changed after it is written.
- Enough to rebuild any past review exactly: the library version that produced it is part of the record.
- Nothing about real patients. Every patient in a review is synthetic.

Facts that make this new work:

- No backend service imports the PPL library today (Verified in SPEC:21). The first one to do so is created by this design.
- SPEC puts storage, login and screens outside itself (SPEC:46), so no slice in PLAN builds any of this.
- Which service hosts it is decided when the building slices are written (owner, 2026-12-31, decision 10). `pathway-service` is what the admin dashboard talks to today, but it runs the separate live engine that PPL does not use (SPEC:47).

### 12.3 The screen

- Lives in the admin dashboard (repository `prism-admin-dashboard`, default branch `master`), as a new area beside the existing pathway pages. It does not reuse the JSON pathway editor.
- Shows the parts in section 5, the "why" view, the lists, the questions, the reading items and the approval summary. It computes nothing: every word, result and mark comes from the service.
- Records: agree or dispute for each result; a part confirmation; an answer for each list item; an answer for each question; a tick for each reading item; the approval.
- Shows on every page that the patients are synthetic.

## 13. Who the approver is

The admin dashboard has no login. (Verified on 2026-12-27: on `master` of `prism-admin-dashboard`, no file under `src/` mentions authorization, a sign-in or a login library, and `src/lib/apollo-client.ts` builds its link with no credentials in the lines I read, 1–30. The workspace notes also say resolvers do not receive the signed-in user. Not read again for this revision.)

An approval record that names a person is worth little if anyone can type any name. The options were:

| Option | Effect |
|---|---|
| Wait for login in the admin dashboard before any approval is recorded | Approval is delayed by unrelated work |
| Record a typed name, marked "identity not verified", for trials only | Usable now; not acceptable for clinical use |
| A per-reviewer link or code issued by an operator | Small to build; weak, but better than a typed name |

Decided by the owner on 2026-12-31:

- **R-WHO-1** The approver types their name. The record marks every signature and confirmation made this way "identity not verified". (Decision 6.)
- **R-WHO-2** A version whose approval holds any signature or confirmation marked "identity not verified" is for trials only. It is never published for clinical use: R-APP-12 marks the record and the publication gate of R-APP-11 refuses it. Real approval waits for login in the admin dashboard. (Decision 6.)
- **R-WHO-3** DIS R-DIS-14 says "a clinician confirms each one", and the owner's Q2 says the approver is the author alone, for now. The author's confirmation counts, for both lists of sections 8.1 and 8.2. The record states the role as "author", so such confirmations can be told apart later. Nothing checks that the author is a clinician; requiring a named clinician waits for login. (Decision 1.)

Still open: who may see a review, and how a second signature (R-APP-1) would be invited.

## 14. What this depends on

**On the approved language designs.** Each need of the first version is now an approved rule. None is built.

| Need | Now given by | Used by |
|---|---|---|
| Limits as data, with value, unit, whether each end is included, and the nearest value on each side | VOCAB R-LIM-7, R-LIM-8 | R-PAT-6, R-PAT-10, R-WHY-3 |
| The smallest step of each quantity | VOCAB R-READ-2 | R-PAT-6 |
| How a value, a run date, a time of day, an episode start and a record date are written in a case | VOCAB R-CASE-V1 to V3; TIME section 9.2 | R-PAT-3, R-PAT-7, R-PAT-11 |
| What a missing, unreadable or disagreeing value gives | VOCAB section 11, point 5; SPEC R-FIX-4 | R-PAT-6, R-PAT-12 |
| Structured dose, frequency, duration and route | VOCAB R-MED-1 | R-READ-1, R-PART-2 |
| The result of an allergy check that cannot run | VOCAB R-ALG-4 | R-PAT-9, section 4 |
| The list of rules that may act because a fact is not known | IMPROVE R-KNOWN-5 | Section 8.1 |
| The list of facts decided by date | DIS R-DIS-14; PLAN card P6.7b and later slices | Section 8.2 |
| The lines a plan covers, and `not a rule` | IMPROVE R-VIEW-2 | Section 8.3 |
| Routes, steps and their attachments in the full explanation | SHAPE R-SHAPE-5a; PLAN card P2.7a | R-WHY-7 |

A plan with no numbers has no limit table, and every limit in it is wording inside a yes/no question. In that state R-PAT-6 cannot be met, and every limit falls into "Checked by reading only".

**On the order of building.** VOCAB section 8 brings numbers in by three steps, the last after PLAN phase 6. The review can be built for the constructs that exist and grow with them: each rule in section 6.2 and each list in section 8 takes effect when the slice that gives its construct effect is built. Nothing here needs a construct before the language has it.

**On phase 6 of PLAN**

| Needs | For |
|---|---|
| R-FIX-3, set-aside records (P6.1, P6.2) | R-WHY-4 |
| R-FIX-5, undecided shown only where it matters (P6.9, P6.10) | Without it, "Not decided" appears for patients the question cannot affect; in the UTI test that was 4 of 45 results (GAPS:63) |
| R-FIX-7, citations checked (P6.15) | The source column |
| The blocker list (P6.16) | R-APP-8, R-APP-10 |

**On phase 3:** case files and the runner (P3.3 to P3.5).

**On a meaning check and a translation agent for real use.** Neither is specified, and the trial did not show that they work (PLAN README, "Planned work with no slice yet"). This design treats the meaning check as a file with findings, and needs a question list with stable numbers (R-Q-2).

**The reserved decision.** The screen shows whatever the engine returns and adds no rule of its own. No generated patient depends on a provider's answer settling a record that cannot be read. If the owner later allows that, a patient kind can be added to section 6.2.

## 15. Changes this would need in SPEC and PLAN

Proposals only. Approving this design did not apply them: apart from two cells of the PLAN README table (row 7), no other document was edited, and each change to another approved document still needs the owner's permission.

| # | Where | Proposal | State |
|---|---|---|---|
| 1 | SPEC 5 | A way for a program to state which source lines it covers | **Done** by IMPROVE R-VIEW-2 (`covers`) |
| 2 | SPEC R-FIX-7 | No change to compilation. Note that a review does not start while a recommendation has no citation (R-HOLE-1) | Proposed |
| 3 | SPEC 5.3 | Note that an answer to an undecided item is recorded outside the program | Proposed |
| 4 | SPEC 4.4 | A case states a run date; optionally, a one-line plain description of the patient | Run date **done** (VOCAB R-CASE-V1). The description line is still proposed |
| 5 | SPEC 4.1 | Say whether the question log and approval record are "parts of PPL" under the no-JSON rule | Proposed. Section 12.1 gives my reading |
| 6 | SPEC 2 | "Screens" and "storage" stay out of SPEC; name this document as where the review screen and its stored records are specified | Proposed |
| 7 | PLAN README, the table of what no slice covers | Point its cells at this design once accepted | **Done** 2026-12-31 for the two rows this design specifies, with the owner's permission |
| 8 | PLAN, new slices after phase 6 | Review model; patient generator; result words; the three lists; fingerprints and comparison; service storage; screen | Proposed. No slice covers any of them |
| 9 | PLAN `phases-1-7.md` P6.16 | The blocker list takes the confirmed items as an input (R-APP-10). Approval stays a separate gate after it (R-APP-11) | Proposed |
| 10 | PLAN global constraints | Lift "No medications, doses, numbers, units or dates" | **Done** on 2026-12-30, in three steps (VOCAB section 8) |
| 11 | DIS R-DIS-14 and P6.16, "Where a confirmation is recorded belongs to the clinician-review design, which is not approved yet" | Point both at sections 8.2 and 11 of this document | Not yet applied. Needs the owner's permission for that document |
| 12 | IMPROVE R-KNOWN-5; PLAN card P6.16 | An unconfirmed "not known" rule blocks publication (R-NK-4) | Decided 2026-12-31. Not yet written into either |
| 13 | IMPROVE R-VIEW-4, R-VIEW-5 | Add the second table of R-PAT-13, and the new sentences of section 4, R-NK-2a and R-DATE-2 | Not yet applied. Needs the owner's permission for that document |
| 14 | DIS R-DIS-14; TIME section 9.1 | Say that every `admit episode earlier` item is on the list (R-DATE-2a) | Decided 2026-12-31. Not yet written into either |

## 16. Decisions by the owner, 2026-12-31

**Answered on 2026-12-31: "yes to all recommendations".** The ten were put to the owner in the project chat, each with the recommendation below, and the owner took every one. The answer covered these ten.

| # | Decision | Decided, as recommended |
|---|---|---|
| 1 | The approved rule says a **clinician** confirms every fact decided by date. You also decided that, for now, the **author alone** approves. Does the author's confirmation count? | Yes, for now. The record states the role as "author", so it can be told apart later. Requiring a named clinician waits for login (decision 6) |
| 2 | A rule that acts on a fact that is **not known** must be confirmed by the clinician. Should an unconfirmed one **block publication**, as an unconfirmed "decided by date" item already does? | Yes. The two lists guard the same kind of risk, and one rule for both is simpler to explain |
| 3 | Should a recommendation with **no source line** block the start of a review (O4)? Steps with no source line would not block; each is listed and ticked by hand | Yes |
| 4 | Should each outcome show a read-only table of **every combination** of conditions and its result (O2)? | Yes, read-only. It is the only view of two conditions going wrong together, and it adds nothing to confirm |
| 5 | Should the clinician be **made to open "why?"** once for every rule before confirming its part (O3)? | No. It adds reading to every part, against your aim of not overwhelming clinicians |
| 6 | With no login in the admin dashboard, how is the approver identified? | A typed name, marked "identity not verified", for trials only. No plan is published for clinical use on such a record. Real approval waits for login |
| 7 | After a change, must **unchanged** parts and list items be confirmed again? | No. They are shown as "unchanged since approval of <date>", and the one signature still covers the whole new version |
| 8 | Does a failing **meaning check** block approval? | Not by itself. Every finding must get a recorded answer from the approver. The trial showed the check is not reliable enough to be a hard gate, and too useful to ignore |
| 9 | May the **agent** ever make the example patients? | Never. A fixed tool makes them. An agent may suggest patients, which count only once the clinician adds them |
| 10 | Which **service** hosts the review and stores the records? | Decide when the building slices are written. It changes nothing in this design. I lean to a small service of its own, since `pathway-service` runs the engine PPL replaces |

**Decision 11 and the approval, 2026-12-31: "Yes to all".** After the separate review the owner was asked three things in the project chat: decision 11 below; whether they approve the whole design, including the ten calls of section 17; and whether it may be added to the main plan. The owner's words: "Yes to all".

| # | Decision | Decided, as recommended |
|---|---|---|
| 11 | A fact taken from **earlier episodes of care** treats a yes in one episode and a no in another as two facts, and never asks the provider about them. Should every such fact be on the "decided by date" list for the clinician to confirm, even when the plan otherwise says "ask the provider"? The approved wording lists only facts that say "use the latest" or "use the first" | Yes. Otherwise a difference is settled without the provider and no clinician is ever shown it (R-DATE-2a) |

Left for later, as the owner said: the expectation document, its format, and how its patients relate to generated ones (section 6.3).

Not yet known:

- Whether clinicians notice wrong results shown this way. GAPS asks for a trial with planted mistakes and at least two doctors (GAPS:194).
- Whether 12 patients to a part is the right size (R-PART-4), now that the approved designs add many patients to each outcome.
- Whether fixed-template English is readable enough (R-WHY-2).
- Whether a clinician can judge a "decided by date" sentence from its words and two patients.

Clinical questions met while writing this are **listed, not settled**, in the one document that holds all clinician questions. From the first version: the six in GAPS:65–72; whether "42 weeks" in UTI lines 176 and 205 is a limit, and what applies after it; whether "Preferred First-Line" (UTI line 165) means an order between drugs. From the approved designs: DIS section 12, TIME section 10 and VOCAB section 12.

## 17. Calls made by the writer

Approved by the owner with the design on 2026-12-31. Each is marked Judgement where it appears.

1. An outcome is one action; advice for and against it share a part, and so do medication recommendations for the same drug (R-PART-2).
2. The extra example patients in the second table of R-PAT-13, including one patient per outcome whose provider has already settled a disagreement.
3. A step's `rationale`, every action text and the wording of every question to the provider are "checked by reading only" (R-READ-1).
4. A confirmation of a list item is tied to the item's contract identity, its sentence and its cited lines (R-LIST-4).
5. The "not a rule" lines get one confirmation for the whole list, with any line open to challenge (R-SRC-3).
6. The publication check is told which items are confirmed; the library stores nothing (R-APP-10). Publishing also needs an Approved record for exactly that version (R-APP-11).
7. Sentences that no approved design gives are written here: some causes of "Cannot tell" (section 4), the forms of a "not known" sentence (R-NK-2a), and the "decided by date" sentences for readings and events (R-DATE-2).
8. Confirmations carry over from an earlier review that was not approved, as long as the fingerprint is unchanged (R-CHG-6).
9. `strength none` is a reading item, since the compiler cannot tell that the source does give a strength (R-READ-5).
10. From the first version, unchanged: fixed-template English (R-WHY-2); file fingerprints over exact bytes (R-APP-4); at most 12 confirmations a screen (R-PART-4); an author's answer becomes new English and never edits the program (R-Q-5).

## 18. Acceptance tests

For the slices that would build this. Each is also run with the feature undone, to see the test fail.

| ID | Test | Requirement |
|---|---|---|
| V1 | Each engine result gives its word and reason, for advice for and against; unknown and undecided never give "Not offered"; "No advice against it" is never shown as "Offered" | R-WORD-1 to 5 |
| V2 | For a program with one range limit, the generator gives the patients in R-PAT-6 and R-PAT-7, each differing from the starting patient in one condition; the same program gives the same patients twice | R-PAT-4 to 7 |
| V3 | Moving a limit by one step changes at least one generated patient's result or raises the R-PAT-10 report. Run on the UTI term limit moved to 36 weeks | R-PAT-10 |
| V4 | A dose changed tenfold changes no patient result and does change one reading item | R-READ-1, R-READ-2 |
| V5 | A rule's English names every condition in the rule and every cited line; a rule with no citation says so | R-WHY-1, R-WHY-5 |
| V6 | Changing one character of the English, the program, a case, the meaning-check file or an answer makes the approval invalid | R-CHG-1 |
| V7 | A change to one rule marks its part changed and leaves a part with identical rules, patients and results unchanged; a change that moves another part's results marks that part changed | R-CHG-2, R-CHG-3 |
| V8 | A program with an undecided item can reach "Reviewed, open points remain" and never "Approved" | R-APP-8 |
| V9 | An approval cannot be recorded with an unconfirmed part, an open dispute, an unconfirmed list item, an unticked reading item, an unanswered question or an unanswered meaning-check finding | R-APP-7 |
| V10 | With an expectation document, a differing expectation is shown before confirmation and stays in the record | R-CONF-2 |
| V11 | Each row of both tables in R-PAT-13 gives its patients, for a program with that construct and no other | R-PAT-13 |
| V12 | Every `use latest`, `use first` and `only when` item is on the "decided by date" list with its fixed sentence; an item with `use agreed` or no clause is not | R-DATE-1, R-DATE-2, R-DATE-4 |
| V13 | With one "decided by date" item unconfirmed, the publication check lists it; confirmed, it does not; changing its `use` clause or its `current within` lists it again; an "It is not" after a confirmation lists it again. The same four for a "not known" item, where the changes are a cause added to `false when`, the fact's `current within`, and `use latest` added to the fact | R-DATE-3, R-NK-4, R-LIST-4, R-LIST-5, R-APP-10 |
| V14 | Every rule the compiler reports under IMPROVE R-KNOWN-5, and every `counts when missing`, is on the "not known" list. A rule that reads no `known` is not | R-NK-1 |
| V15 | A covered line marked `not a rule` is on the list of section 8.3 with its reason. Removing the mark gives `SOURCE_LINE_NOT_USED`, the line is shown as "Not accounted for", and the review can end only as "Reviewed, open points remain". Marking one line "should be a rule" blocks the part | R-SRC-1 to R-SRC-3, R-APP-8 |
| V16 | For a recommendation reached by two routes, "why?" shows each open route with every step's citation and `rationale`, and names the step that closed the other. Changing a `rationale` changes no result, marks the part changed and voids the approval | R-WHY-7, R-APP-4, R-APP-5 |
| V17 | Every record of a patient appears exactly once in "why?", with its reason where it was set aside | R-WHY-4 |
| V18 | A version with an empty blocker list and no Approved record is not published. Nor is one whose Approved record differs in any fingerprint. A trial-only record is refused for clinical use, and every record made with a typed name is trial only | R-APP-11, R-APP-12, R-WHO-1, R-WHO-2 |
| V19 | A recommendation with no citation stops the review from starting and is named. A step with no citation does not, and is a reading item | R-HOLE-1 |
| V20 | The combinations table has one row for each combination with the engine's result, and confirms nothing. Above the compiler's limit it is absent and the part says so | R-HOLE-2 |
| V21 | After a change to one rule, an unchanged part and an unchanged list item need no new confirmation and keep their original person and time, also when the earlier record was not approved. A changed one needs a new confirmation | R-CHG-5, R-CHG-6 |
| V22 | A new pack version named by the plan voids the approval | R-APP-4a |
| V23 | Strength and decider are shown and change no result. A result reached because a fact is not known says so and shows the open question. Advice against a drug carries no allergy statement | R-WORD-6 to 8 |
| V24 | A `rationale` and a `not a rule` reason appear only as marked quotes. A due date, an age from before the dating starts and an age after birth are shown as R-WHY-9 says | R-WHY-8, R-WHY-9 |
| V25 | A patient suggested by an agent is absent from the review until the clinician adds it, and is then marked as suggested by an agent | R-PAT-1 |
| V26 | An `admit episode earlier` item never reads "If the records differ, the provider is asked" | R-DATE-2a |

## 19. Changes on 2026-12-31

The first version was written on 2026-12-27 against `bbda74f3`. This revision fits it to what the owner approved on 2026-12-29 and 2026-12-30. No decision of the owner's in section 2.1 was changed.

| Section | Change |
|---|---|
| Header | Short names for the approved designs. "Task C" is VOCAB. A note on line numbers |
| All | Old sections 8 to 16 are now 9 to 18, because section 8 is new |
| 1, 3 | Summary and scope name the three lists. Question wording (E12) is named as out of scope |
| 2 | Split in two. 2.2 lists what was approved since. Of the two reserved decisions, SPEC section 14 was confirmed on 2026-12-29; the other stays reserved |
| 4 | Words for advice against, strength, decider, overrides, a provider's choice and "because not known". Causes of "Cannot tell" listed |
| 5 | Three new parts. An outcome is one action, for and against together |
| 6.2 | R-PAT-6, 7, 9, 11 and 12 use the approved rules. New R-PAT-13 |
| 7.1 | Set-aside reasons. Routes, with each step's source and reason. The author's words are marked. Dates that move a result |
| 7.3 | `rationale`, action text and question wording join the reading items |
| 8 | New. The three lists, and where a confirmation is recorded |
| 9 | R-Q-2 no longer names P0.9 as settling the question list. A note keeps questions to the author apart from questions to a provider |
| 10 | O1 is closed, as approved. O4 extended to steps. H6 added |
| 11 | Record fields for packs, the three lists and meaning-check findings. R-APP-10: how the publication check learns of a confirmation |
| 12 | The library gives the three lists, list fingerprints and the publication check; the service stores list confirmations; the screen records an answer for each list item |
| 13 | The owner's answers on who approves (R-WHO-1 to 3) |
| 14 | Rewritten: the needs are now approved rules |
| 15 | States added; rows 11 to 13 new; row 9 changed |
| 16 | The open points became ten decisions, each with a recommendation. Two were new (1 and 2). The owner answered all ten on 2026-12-31, and the answers are written into R-PAT-1, R-NK-4, R-HOLE-1, R-HOLE-2, R-APP-9, R-CHG-5 and R-WHO-1 to 3 |
| 17 | New |
| 18 | V11 to V17 new |

**After the separate review, 2026-12-31.** A separate agent read this revision against the approved designs. It found no cited rule that does not exist and no put-off construct used. It found five blocking gaps and ten smaller ones. All are repaired here; one became decision 11, which the owner answered the same day, together with approving the design.

| Finding | Repair |
|---|---|
| Nothing tied publication to an approval, and "Approved" could not be reached the first time | R-LIST-5 stores a confirmation when it is made. R-APP-8, R-APP-10 and the new R-APP-11 |
| "Never published for clinical use" had no mechanism | R-APP-12 |
| A "not known" confirmation could survive a change to its cause list or to the fact under it | R-LIST-4 defines each fingerprint. R-NK-2, R-NK-2a |
| A fact from earlier episodes with `use agreed` settled differences unseen | R-DATE-2a, R-DATE-4. **Decision 11** |
| The evidence sentences were used for readings and events | R-DATE-2 is split by kind |
| Smaller: fingerprints for the other parts; carry-over from an unapproved review; missing causes of "Cannot tell"; wording drift; `use first` patients; the allergy statement on advice against; two definitions of an outcome; a third end state; missing tests; this list | R-APP-5a; R-CHG-6; section 4; R-NK-2; R-PAT-13; R-WORD-8; R-PART-2; R-APP-8 and R-SRC-1; V18 to V26; the rows above |

The reviewer did not check the old line-number citations, the gap analysis, the trial records or the engine code.
