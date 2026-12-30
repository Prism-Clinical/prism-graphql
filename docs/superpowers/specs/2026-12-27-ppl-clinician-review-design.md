# PPL clinician review and approval

Date: 2026-12-27. Status: **draft. Not approved. Nothing here is built.**

Labels: **Verified** (read in the named file at the named line, on `origin/docs/ppl-gap-analysis` `bbda74f3` unless another place is given), **Reported** (stated in a document or by another task, not confirmed by me), **Judgement** (a design call the owner can change). All patients are synthetic. Nothing here is clinical advice, and no clinical question is settled here.

Short names used below:

| Name | File |
|---|---|
| SPEC | [`2026-12-24-ppl-text-cql-foundation-design.md`](2026-12-24-ppl-text-cql-foundation-design.md) |
| PLAN | [`../plans/2026-12-24-ppl-foundation/README.md`](../plans/2026-12-24-ppl-foundation/README.md), with `phase-0-trial.md` and `phases-1-7.md` beside it |
| GAPS | [`../records/pathway-language/gap-analysis/README.md`](../records/pathway-language/gap-analysis/README.md) |
| UTI | `../records/pathway-language/corpus/UTI_Pregnancy_Care_Pathway.txt`, lines 161–210 |
| Task C | The clinical vocabulary draft, written in parallel on branch `docs/ppl-clinical-vocabulary` |

## 1. Summary

A clinician who does not read PPL reviews a translated care plan on a screen in the admin dashboard. The review is **patients first**: the clinician is shown example patients and what the plan does for each, and confirms the results. It is split into small parts that are confirmed one at a time, followed by one approval of the whole.

It closes three gaps: no view of what a plan does (G02), no example patients around limits (G09) and no approval record (G14) (GAPS:94, :101, :106). It covers the four items that the PLAN table lists as covered by no slice (PLAN README:84–89), except the translation agent and the meaning check, which slice P0.9 tries first.

1. **Parts.** One part for each outcome, such as one drug. Then three short parts: questions for the author, items checked by reading only, and the final approval.
2. **Patients.** A tool, not an agent, makes patients on each side of every limit, changing one thing at a time. A limit that changes no shown result is reported.
3. **Why.** From any result the clinician can open the rule in fixed plain English beside the source lines it cites.
4. **Questions.** Every undecided point goes to the author. The answer is recorded outside the program.
5. **Approval.** One stored record names, by fingerprint, the English, the program, the meaning check, the patients and every confirmation. Any change voids it.

A patients-first review cannot see everything. Section 9 says what it misses and offers small additions. The owner regards this approach as needing more work; section 15 lists what is open.

## 2. Decisions by the owner, 2026-12-27

These are the owner's answers, as passed on by the coordinator. Everything else in this document is my proposal.

| # | Question | Owner's answer |
|---|---|---|
| Approach | Rule by rule, patients first, or source line by line? | **Patients first.** "For D approach we need more work on this, but B makes the most sense, we should focus on outcomes and also take clinicians through different parts and confirm separately, so it is not overwhelming clinicians." I had recommended source line by line. |
| Q1 | Does the clinician state the expected result first, or confirm a shown result? | **The clinician chooses.** "They can choose, if they add an expectation doc that we define, then they want the expected results confirmed first, otherwise we can confirm the result as shown. Lets worry about the expectation doc later." |
| Q2 | Who approves? | **The author alone, for now.** "Right now just the author, but we can change it later." |
| Q3 | Where is the review done in the first version? | **A screen in the admin dashboard**, with stored approvals. I had recommended a generated document. |
| Q4 | What is reviewed again after a change? | **Any change voids the approval; the view marks what changed since the last approved version; the clinician signs the whole again.** |
| Q5 | May a version be approved while a limit, dose or duration exists only as text no patient can test? | **Yes, with a separate tick for each and a list in the record headed "checked by reading only".** |

Decisions on Task C that this design relies on (Reported by the coordinator; Task C's syntax is provisional):

- Every limit sits in a named `define` with a typed reading and a CQL comparison, so limits can be found mechanically.
- PPL does one gestational-age calculation: it advances the recorded age by whole days to the run date. The caller supplies "now" for each run.
- A dose, frequency or duration keeps its range as written, in a structured medication action.
- The allergy check is automatic for every medication. When it cannot run, the medication is withheld as unresolved.
- A maximum record age is optional. The record's date is always shown.

Two decisions remain the owner's and are **not assumed** here: confirming SPEC section 14, and whether a provider answer may settle an unreadable record. Section 13 says how the design stays neutral on both.

## 3. Scope

**In**

- What the clinician sees and confirms, part by part.
- How example patients are chosen and shown.
- The plain-English view of a rule beside its source.
- Taking undecided points to the author and recording the answers.
- The approval record, and what voids it.
- What the PPL library must provide, what a service must store, and what the screen records. These are requirements, not a database design or a page layout.

**Out**

- The translation agent and the meaning check (SPEC:45). The meaning check is treated as a file and a verdict.
- How a limit, dose or date is written in PPL. That is Task C.
- The expectation document's format (owner: later).
- Login. Section 12 lists it as open.
- The live pathway engine and its JSON authoring format. PPL does not use them (SPEC:47).

## 4. Words the clinician sees

The clinician never sees PPL or engine names. Every result is one of four words, with a reason.

| Clinician sees | Engine result | Reason shown |
|---|---|---|
| **Offered** | `Proposed` | — |
| **Not offered** | `NotApplicable` | "Does not apply to this patient", naming the condition that is not met |
| **Not offered** | `Withheld` | "Stopped by", naming the exclusion that is met |
| **Cannot tell** | `Unresolved` | The cause: information missing, records conflict, a record cannot be read, or a safety check could not run |
| **Not decided** | An undecided marker in place of a result | The question for the author, by number |

- **R-WORD-1** The four engine values are those of `RecommendationDisposition` (Verified: `libs/pathway-language/src/recommendation.ts:37`). A result can instead be an undecided marker (Verified: `libs/pathway-language/src/execute/types.ts:74`).
- **R-WORD-2** "Not offered" always shows which of its two reasons applies. "Cannot tell" and "Not decided" are never shown as "Not offered".
- **R-WORD-3** A finding is shown as **Shown** (true), **Not shown** (false), **Cannot tell** or **Not decided**.
- **R-WORD-4** The words and their mapping are fixed in the library, so the screen cannot choose different ones.

The UTI test used `OFFER`, `NO` and `UNDECIDED`. Those were derived by the test script from findings named "offer" and "avoid", and are not engine results (Verified: `gap-analysis/uti-treatment/run.js:10`; PLAN `phase-0-trial.md:214`). This table replaces that. It needs recommendations with medication actions, which Task C supplies. "Preferred" has no meaning until an ordered choice exists (G15, GAPS:107), so the screen shows no order between drugs.

## 5. The review in parts

**R-PART-1** A review is made of parts. Each is small enough to finish in one sitting and is confirmed on its own.

| Part | Holds | The clinician does |
|---|---|---|
| Outcome part, one for each outcome | The example patients for that outcome and the result for each | Confirms or disputes each result, then confirms the part |
| Questions for the author | Every undecided point (section 8) | Answers each, or deliberately leaves it open |
| Checked by reading only | Every limit, dose, duration or instruction that no patient can test (section 7.3) | Ticks each one after comparing it with the source |
| Approval | A summary of all parts, what is still open, and what changed since the last approval | Approves the whole, or cannot (section 10) |

- **R-PART-2** An **outcome** is one recommendation, or several recommendations for the same medication, grouped by the medication in Task C's structured action. Until that exists, each recommendation is its own outcome. (Judgement)
- **R-PART-3** Parts can be done in any order and on different days. A confirmation records who, when, and the part's fingerprint (section 10.2).
- **R-PART-4** A part with more than 12 patients is split by limit, so no screen asks for more than 12 confirmations. (Judgement; the number is a guess to be tested with clinicians.)
- **R-PART-5** Disputing a result does not edit anything. It records the patient, the result shown, what the clinician expected, and a note. A part with a dispute cannot be confirmed. The dispute goes back for the program or the English to be changed, which makes a new version.

### Worked example: the nitrofurantoin part

Illustrative only. Nothing was run; the results stand for what a program might give. Limits come from UTI lines 176–178, 195, 199 and 205–206.

```
Nitrofurantoin                                                 Part 4 of 8
Starting patient: 20 weeks 0 days, bacteriuria, G6PD not deficient,
                  no suitable alternative.  Result: Offered.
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

 Suitable alternative (source lines 178, 195)
  I  alternatives available     Not decided - Question 1
```

Patient C tests the one calculation PPL does: her record is three days old and crosses the limit on the run date.

## 6. Example patients

### 6.1 Who makes them

- **R-PAT-1** A tool in the PPL library makes the patients from the compiled program. It uses fixed rules and no model. The translation agent does not make them, so a mistake in the translation cannot shape the patients that test it. (Judgement. GAPS recommends that an agent may only suggest patients and the doctor confirms the results, GAPS:226; that recommendation has no recorded answer.)
- **R-PAT-2** The clinician can add patients to any part. Added patients are kept with the generated ones and are part of what is approved.
- **R-PAT-3** Every patient is a `.pplcase` file (SPEC:105–127), so the review runs exactly what the tests run (`runCase`, PLAN `phases-1-7.md:148–151`).

### 6.2 How they are chosen

- **R-PAT-4 Starting patient.** For each outcome, one patient for whom it is offered, chosen by a fixed order so that the same program always gives the same patient. Once slice P6.12 is built, a recommendation that can never be proposed is a compile error (SPEC:346), so such a patient normally exists. If none does, for example because every route to "Offered" passes through an undecided item, the starting patient is the one closest to offered, and the part says so.
- **R-PAT-5 One change at a time.** Every other patient differs from the starting patient in one condition. The screen says which.
- **R-PAT-6 For each limit** that feeds the outcome: one patient one step below it, one exactly at it, and one whose value cannot be used (not recorded). A range has two limits and gets both sets. "One step" is the smallest unit of that quantity; for gestational age it is one day.
- **R-PAT-7 For each limit on gestational age,** one more patient whose record is older than the run date and who crosses the limit only after the days are added.
- **R-PAT-8 For each yes/no fact** that feeds the outcome: yes, no, and not recorded.
- **R-PAT-9 For each compulsory safety check,** one patient for whom it cannot run.
- **R-PAT-10 A limit must show.** For every limit, the patient just below and the patient at the limit must get different results for at least one outcome. If they do not, the limit is listed as "changes nothing for these patients" in the reading part (section 7.3) and needs its own tick. This is the check that would have caught the term limit set to 36 weeks, which no patient showed (GAPS:81, :118).
- **R-PAT-11** Every case states a run date. Results never depend on the day the review happens.
- **R-PAT-12** Patients whose records conflict are not generated for every condition. One is generated for each outcome, on its first limit. (Judgement, to keep parts small.)

What this does not do: it does not try combinations of two changes. Section 9 covers that.

### 6.3 How results are confirmed

- **R-CONF-1 Default: shown, then confirmed.** The screen shows each patient with the result, and the clinician agrees or disputes (owner, Q1).
- **R-CONF-2 With an expectation document.** If the clinician supplies one, its expected results are compared first, and the screen shows where they agree and differ before anything is confirmed. Every difference is kept in the record, including those later resolved.
- **R-CONF-3** The record says, for every confirmed result, which of the two ways was used.
- **R-CONF-4** A confirmed result is the case's `expect` line from then on. A later version that gives a different result for that patient fails the case, and the part shows as changed.

**The expectation document is not designed here** (owner: later). The design needs four things from it:

1. It describes patients in plain words and values, never by rule names from the program.
2. It gives one of the four result words for each patient and outcome.
3. It is fixed, with a fingerprint and a time, before any result for that version is shown to its author.
4. Its patients can be turned into `.pplcase` files without a person choosing which side of a limit a patient is on.

Open: an expectation document is written without seeing the generated patients, so its patients will not be the same ones. Whether it adds patients, or must be matched to generated ones, is undecided.

## 7. Plain-English view of a rule beside its source

### 7.1 The "why" view

- **R-WHY-1** Every result has a "why?" that opens the rule behind it. It shows: when the rule applies, what stops it, what it does, which condition decided this patient's result, and the cited source lines with their numbers, side by side.
- **R-WHY-2** The English is produced by fixed templates from the compiled program. No model writes it, so the view cannot itself mistranslate. The cost is stiff wording. (Judgement)
- **R-WHY-3** Names come from the program's quoted names and labels. A limit is written with its unit and whether the end is included, such as "38 weeks 0 days or more".
- **R-WHY-4** The view lists the patient's records as used, contributed to "cannot tell", or set aside with the reason (SPEC:361), and always shows each record's date.
- **R-WHY-5** A rule with no citation shows "No source line is cited for this rule" in place of the source.
- **R-WHY-6** The view states that the citation check proves only that the quoted text exists, not that it supports the rule (SPEC:409). Judging support is the clinician's job here.

```
Why is patient B "Not offered"?

Rule: Nitrofurantoin                       Source
 Applies when:                              172  - Dose: 50-100 mg PO 2-4 times daily (BID-QID)
   bacteriuria or cystitis                  176  * Avoid at term (38-42 weeks gestation) - risk
 Stopped when any of:                            of neonatal hemolytic anemia
 > gestational age is from 38 weeks 0 days  177  * Avoid with G6PD deficiency
   to 42 weeks 0 days       <- this decided
   G6PD deficiency
 Does: propose nitrofurantoin 50 to 100 mg,
   by mouth, 2 to 4 times daily, 5 to 7 days

Records for this patient
 Used:      gestational age 38 weeks 0 days, recorded 2026-01-10 (run date 2026-01-10)
 Set aside: none
```

### 7.2 Every rule, in one place

The owner chose patients first, so the rule view is opened from a result and is not the main walk. The same rendering of **every** rule is also available as one read-only list, reached from the approval part. Nothing in it needs a tick. It closes the "plain list of every rule" asked for in G02 (GAPS:94) without adding a part. (Judgement)

### 7.3 Checked by reading only

Required by the owner's answer to Q5.

- **R-READ-1** An item belongs in this part if no generated patient can show whether it is right. That means:
  - a limit, dose, frequency, duration or route that exists only inside free text, such as a label or a question's wording;
  - a structured dose, frequency, duration or route. It is the same for every patient, so no patient result depends on it;
  - education text;
  - a limit reported by R-PAT-10.
- **R-READ-2** Each item is shown beside its cited source line and has its own tick: "I compared this with the source."
- **R-READ-3** The approval record lists every such item under the heading "Checked by reading only".
- **R-READ-4** The tool finds number-like text in free text with a fixed pattern (digits followed by a unit word, or a range). Text it does not recognise is still listed as education text, so nothing is left out; the pattern only decides the label. (Judgement)

```
Checked by reading only                                        Part 7 of 8
 [ ] Cephalexin: 250 to 500 mg, by mouth, twice daily, 5 to 7 days
       166  - Dose: 250-500 mg PO twice daily (BID)
       167  - Duration: 5-7 days
 [ ] Nitrofurantoin: 50 to 100 mg, by mouth, 2 to 4 times daily, 5 to 7 days
       172  - Dose: 50-100 mg PO 2-4 times daily (BID-QID)
```

A dose ten times too high and a three-day course both passed all 16 patients in the UTI test (GAPS:80). This part is where they are caught, and only by reading.

Option for later (Judgement, not decided): once Task C's structured form exists for a kind of item, free text holding that kind of item could block approval instead of needing a tick.

## 8. Undecided points and the author

- **R-Q-1** Every `undecided` item in the program is one question (R-UND-8, SPEC:235). The question shows the item's `explains` text and its cited lines side by side (SPEC:224–226).
- **R-Q-2** A question can also exist with no undecided item, for something the source never mentions, such as allergies (GAPS:72). These come from the translation agent's question list. Its format is P0.9's to settle (PLAN `phase-0-trial.md:199`); this design needs each question to have a stable number, a text, and the source lines it concerns, if any.
- **R-Q-3** The author gives each question one of three answers:
  - **Answered:** the author's words, in English.
  - **Left open on purpose:** the item stays undecided, and the version cannot be approved for publication (R-UND-2, SPEC:239).
  - **Not for this plan:** the author says the point is outside the plan's scope, with a reason.
- **R-Q-4** An answer is recorded with who, when, the question, the answer, and the fingerprint of the English it was asked about. The **question log** is kept outside the program, because approval and its history do not belong in source (R-LANG-3, SPEC:209), and because an answered item is deleted from the program and would take its reason with it.
- **R-Q-5** An answer does not change the program. It becomes new English: either the source is revised, or the answer is added to it as an addendum that the program can cite. Either way the English fingerprint changes and a new translation is made. The log links the answer to the version that first reflects it. (Judgement: this keeps one rule, "the program cites the English", with no second path by which an answer reaches the program.)
- **R-Q-6** The screen never suggests an answer. GAPS recommends that the agent may not choose when the English is unclear (GAPS:225).
- **R-Q-7** Results that depend on an open question show "Not decided - Question N", so the clinician sees which patients each question affects.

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

## 9. What a patients-first review cannot catch

The UTI test planted 21 mistakes (Verified: GAPS:76–81).

| Outcome in the test | Count | In this design |
|---|---|---|
| Rejected by the compiler | 4 | Never reaches review |
| Changed a drug result for some patient | 11 | Visible in an outcome part, if the clinician notices the wrong result |
| Changed displayed text only | 3 | Caught only in "Checked by reading only" |
| Silent for all 16 patients | 3 | Term limit set to 36 weeks: caught by R-PAT-6 and R-PAT-10 once limits are data. Missing citation: shown by R-WHY-5. False citation: caught only if the clinician opens "why?" and reads the source |

Holes that remain, each with the smallest addition I can see. **These are options for the owner (Judgement, not decided).**

| Hole | Why patients miss it | Option |
|---|---|---|
| **H1. A rule the translation left out.** | No rule means no outcome, no part and no patient. "Rule left out" is one of the mistakes P0.9 plants (PLAN `phase-0-trial.md:225`) | **O1.** One more short part: "Source lines nothing uses". It lists each line of the reviewed section that no rule cites, and the clinician marks each "not a rule" or "should be a rule", the second becoming a question. Needs the review to know which lines the program claims to cover (section 14, change 1) |
| **H2. Two conditions that go wrong only together.** | Patients change one thing at a time (R-PAT-5) | **O2.** In each outcome part, a line: "N other combinations exist; M give Offered", which opens a table of every combination of conditions and its result. Read-only unless the clinician adds one as a patient. Possible up to the 20-item limit SPEC already sets for its analysis (SPEC:351) |
| **H3. A rule that cites the wrong lines.** | Results are right; only the "why?" view shows the mismatch, and opening it is optional | **O3.** Require "why?" to be opened once for each rule before its part can be confirmed |
| **H4. A rule with no citation.** | Only a compile warning (SPEC:409) | **O4.** A rule with no citation blocks the start of review. Compilation is unchanged |
| **H5. Agreeing by habit.** | The default shows the result first (owner, Q1) | The owner's expectation document is the answer for those who choose it. No further option proposed |

My order of value: O1, then O4, then O2, then O3. O1 and O4 are small and fit "small parts confirmed separately". O3 adds reading to every part and works against the owner's aim of not overwhelming clinicians.

## 10. Approval

### 10.1 What the record holds

One stored record for each approved version. It ties together the four things the PLAN table names (PLAN README:89).

| Field | Content |
|---|---|
| English | File name, SHA-256, the line range reviewed, and any addenda (R-Q-5), each with its SHA-256 |
| Program | SHA-256 of the PPL source text, the library name and version, and the compiler's and engine's versions |
| Meaning check | SHA-256 of its output file, its verdict as given, and the fingerprints of the English and program it says it checked. Opaque until P0.9 shows what a meaning check produces |
| Patients | For each case: SHA-256 of the case file, the part it belongs to, the result shown, and how it was confirmed (R-CONF-3) |
| Expectation document | SHA-256 and time, if one was supplied; every difference found |
| Questions | Each question, its answer and who answered |
| Checked by reading only | Each item and its tick |
| Part confirmations | For each part: fingerprint, who, when |
| Open points | Anything the reviewer saw as not reviewed, such as results a case does not check (R-CASE-4, SPEC:125) |
| Signatures | A list. Each has a person, a role, a time, and the fingerprint of everything above |
| Previous approval | The record this one follows, if any |

- **R-APP-1** The list of signatures has one entry today, with the role "author" (owner, Q2). More entries and other roles can be added later without changing the record's shape. Which roles are required is a setting outside the record.
- **R-APP-2** The record says "approved by", never "safe" or "correct". PLAN already forbids those words in the blocker list (`phases-1-7.md:383`).
- **R-APP-3** The record is never edited. A correction is a new record.
- **R-APP-4** Fingerprints of files are SHA-256 of the file's bytes. A change of spacing in the program therefore voids the approval. That is stricter than the contract identity rule (R-ID-6, SPEC:103) and is deliberate: what was approved is the exact text. (Judgement)

### 10.2 Confirmed separately, approved once

- **R-APP-5** A part's fingerprint covers: the rules of that outcome, their cited source lines, the part's case files, the result for each case, and the engine version.
- **R-APP-6** A part confirmation is valid only while the part's fingerprint is unchanged. It is not an approval and makes nothing publishable.
- **R-APP-7** The approval can be given only when: every part is confirmed with its current fingerprint; no result is disputed; every reading item is ticked; every question has an answer; and the meaning check's fingerprints match the English and program being approved.
- **R-APP-8** Two outcomes are possible at the end:
  - **Approved:** all of R-APP-7 holds and the program has no publication blocker (errors, undecided items, unchecked citations; PLAN `phases-1-7.md:379–382`).
  - **Reviewed, open points remain:** R-APP-7 holds but a question was left open on purpose, so an undecided item remains. This records the review and is never treated as approval.
- **R-APP-9** A failing meaning-check verdict does not by itself prevent approval in this design; it is shown at the approval part and recorded. Whether it must block is for the meaning-check specification. (Judgement, and an open point.)

### 10.3 After a change

Owner, Q4: any change voids the approval; the view marks what changed; the clinician signs the whole again.

- **R-CHG-1** If any fingerprint in the record differs from the current one, the version is not approved. There is no partial approval.
- **R-CHG-2** The review of the new version marks each part **changed**, **new**, **removed** or **unchanged** against the last approved record, by comparing part fingerprints. Inside a changed part it marks which patients' results differ and which rule text differs.
- **R-CHG-3** Because a part's fingerprint includes the results of its patients on the new program, a part whose own rules are untouched but whose results moved is marked changed.
- **R-CHG-4** The final signature covers the whole new version.
- **R-CHG-5 Open.** Whether an **unchanged** part must be confirmed again, or is shown as "unchanged since approval of <date>" and needs no new confirmation before the single signature. I propose the second, since the fingerprint proves the same patients give the same results. It is still a form of carrying work over, and results for patients nobody generated could differ, so the owner should decide. (Judgement)

## 11. What must exist, and where

### 11.1 The PPL library provides

Typed values only. The library reads no files and holds no JSON, as today.

1. **A review model** for a compiled or preview program and its source documents: the parts; for each outcome its rules in fixed English with their cited lines; every limit with its quantity, value, unit, whether the end is included, and where it is; every reading-only item; every undecided item; every rule with no citation; and, if option O1 is taken, the source lines nothing cites.
2. **Generated patients** as case values, following section 6.2.
3. **Result words** for each case and outcome (section 4), with the "why" content for each (section 7.1).
4. **Fingerprints** for a part and for a whole review (section 10).
5. **A comparison** of two review models, giving the marks in R-CHG-2.

How I read SPEC's JSON rule here. SPEC removes JSON from the parts of PPL it lists (SPEC:69–84) and allows systems around PPL to use JSON by their own standards, converting before they call PPL (R-EDGE-1, SPEC:131). So: the library returns typed values; the service that hosts the review turns them into GraphQL types; GraphQL's own wire format is the service's business. The library gains no "to JSON" function, and no library type means "any value" (R-REC-4, SPEC:94). (Judgement on a rule SPEC does not state for new parts.)

### 11.2 A service stores

Requirements, not a schema.

- Program source, case files, source documents and addenda as **text** (R-EDGE-2, SPEC:132), each findable by its SHA-256.
- The question log, part confirmations, disputes and approval records, each never changed after it is written.
- Enough to rebuild any past review exactly: the library version that produced it is part of the record.
- Nothing about real patients. Every patient in a review is synthetic.

Facts that make this new work:

- No backend service imports the PPL library today (Verified in SPEC:21). The first one to do so is created by this design.
- SPEC puts storage, login and screens outside itself (SPEC:46), so no slice in PLAN builds any of this.
- Which service hosts it is open. `pathway-service` is what the admin dashboard talks to today, but it runs the separate live engine that PPL does not use (SPEC:47).

### 11.3 The screen

- Lives in the admin dashboard (repository `prism-admin-dashboard`, default branch `master`), as a new area beside the existing pathway pages. It does not reuse the JSON pathway editor.
- Shows the parts in section 5, the "why" view, the questions, the reading items and the approval summary. It computes nothing: every word, result and mark comes from the service.
- Records: agree or dispute for each result; a part confirmation; an answer for each question; a tick for each reading item; the approval.
- Shows on every page that the patients are synthetic.

## 12. Open: who the approver is

The admin dashboard has no login. (Verified: on `master` of `prism-admin-dashboard`, no file under `src/` mentions authorization, a sign-in or a login library, and `src/lib/apollo-client.ts` builds its link with no credentials in the lines I read, 1–30. The workspace notes also say resolvers do not receive the signed-in user.)

An approval record that names a person is worth little if anyone can type any name. Options, for the owner:

| Option | Effect |
|---|---|
| Wait for login in the admin dashboard before any approval is recorded | Approval is delayed by unrelated work |
| Record a typed name, marked "identity not verified", for trials only | Usable now; not acceptable for clinical use |
| A per-reviewer link or code issued by an operator | Small to build; weak, but better than a typed name |

Also open: who may see a review; whether an approver must be shown to be a clinician; and how a second signature (R-APP-1) would be invited.

## 13. What this depends on

**On Task C** (all Reported, and provisional until its draft is accepted)

| Need | Used by |
|---|---|
| Limits as data in a named `define`, with quantity, value, unit and whether each end is included | R-PAT-6, R-PAT-10, R-WHY-3 |
| The smallest step of each quantity | R-PAT-6 |
| How a value, a run date and a record date are written in a case file | R-PAT-3, R-PAT-7, R-PAT-11 |
| What a missing, unreadable or conflicting value gives | R-PAT-6, R-PAT-12 |
| Structured dose, frequency, duration and route | R-READ-1, R-PART-2 |
| The result of a safety check that cannot run | R-PAT-9, section 4 |

Until Task C's vocabulary is built, every limit is wording inside a yes/no question (Verified: `gap-analysis/uti-treatment/uti.ppl.json:814`), and the side of a limit a patient falls on is decided by whoever writes the patient (Verified: `gap-analysis/uti-treatment/run.js:6`). In that state R-PAT-6 cannot be met, and every limit falls into "Checked by reading only".

**On phase 6 of PLAN**

| Needs | For |
|---|---|
| R-FIX-3, set-aside records (P6.1, P6.2) | R-WHY-4 |
| R-FIX-5, undecided shown only where it matters (P6.9, P6.10) | Without it, "Not decided" appears for patients the question cannot affect; in the UTI test that was 4 of 45 results (GAPS:63) |
| R-FIX-7, citations checked (P6.15) | The source column, and the reviewed line range |
| The blocker list (P6.16) | R-APP-8 |

**On phase 3:** case files and the runner (P3.3 to P3.5).

**On P0.9:** what a meaning check and a question list look like.

**The two reserved decisions.** R-FIX-5's rule for what "matters" is one of the changes in SPEC section 14. The screen shows whatever the engine returns and adds no rule of its own, so it works either way. No generated patient depends on a provider answer; R-PAT-6 uses "not recorded", never a record settled by an answer. If the owner later allows an answer to settle an unreadable record, a patient kind can be added to section 6.2.

## 14. Changes this would need in SPEC and PLAN

Proposals only. Neither document was edited.

| # | Where | Proposal | Why |
|---|---|---|---|
| 1 | SPEC 5 | A way for a program to state which source lines it claims to cover, such as lines 161 to 210 of one file. Or, with no language change, the review takes the range as its own input | Needed for the record's "English" field and for option O1. Citations name ranges per rule only (SPEC:157–159) |
| 2 | SPEC R-FIX-7 | No change to compilation. Note that a review may treat a rule with no citation as blocking (option O4) | Citations are optional (SPEC:211) and their absence is a warning (SPEC:409) |
| 3 | SPEC 5.3 | Note that an answer to an undecided item is recorded outside the program | No place for the answer exists (SPEC:221–241) |
| 4 | SPEC 4.4 | A case states a run date; optionally, a one-line plain description of the patient | Task C's calculation needs the date; the screen needs words. Today's cases have neither (SPEC:107–127) |
| 5 | SPEC 4.1 | Say whether the question log and approval record are "parts of PPL" under the no-JSON rule | Section 11.1 gives my reading |
| 6 | SPEC 2 | "Screens" and "storage" stay out of SPEC; name this document as where the review screen and its stored records are specified | SPEC:46 |
| 7 | PLAN README table, lines 84–89 | Point the four "not covered" cells at this design once accepted | They are the reason for it |
| 8 | PLAN, new slices after phase 6 | Review model; patient generator; result words; fingerprints and comparison; service storage; screen | No slice covers any of them |
| 9 | PLAN `phases-1-7.md` P6.16 | Leave `publicationBlockers` as it is. Approval is a separate gate after it, because the function takes only a compile result (`phases-1-7.md:381`) | Keeps the library free of stored state |
| 10 | PLAN global constraints | "No medications, doses, numbers, units or dates" (PLAN README:40) must be lifted for Task C's work before section 6 can be built | Stated dependency |

## 15. Open points

For the owner, most pressing first:

1. Which of options O1 to O4 to take (section 9). Without O1, a rule the translation left out is not shown to the clinician by this review.
2. How the approver is identified (section 12).
3. Whether unchanged parts must be confirmed again (R-CHG-5).
4. Which service hosts the review and stores the records (section 11.2).
5. The expectation document: its format, and how its patients relate to generated ones (section 6.3).
6. Whether a failing meaning check blocks approval (R-APP-9).
7. Whether the patient generator may ever be the agent. I propose never (R-PAT-1).

Not yet known:

- Whether clinicians notice wrong results shown this way. GAPS asks for a trial with planted mistakes and at least two doctors (GAPS:194). No clinical reviewer is assigned (GAPS:134).
- Whether 12 patients to a part is the right size (R-PART-4).
- Whether fixed-template English is readable enough (R-WHY-2).

Clinical questions met while writing this. **Listed, not settled:**

- The six in GAPS:65–72: second-trimester nitrofurantoin; weeks 28 to 37; TMP-SMX dose and whether it is a "standard agent"; fosfomycin before the culture result; unknown G6PD status; allergies.
- Whether "42 weeks" in lines 176 and 205 is a limit, and what applies after it.
- Whether "Preferred First-Line" (line 165) means an order between drugs.

## 16. Acceptance tests

For the slices that would build this. Each is also run with the feature undone, to see the test fail.

| ID | Test | Requirement |
|---|---|---|
| V1 | Each engine result gives its word and reason; unknown and undecided never give "Not offered" | R-WORD-1 to 4 |
| V2 | For a program with one range limit, the generator gives the patients in R-PAT-6 and R-PAT-7, each differing from the starting patient in one condition; the same program gives the same patients twice | R-PAT-4 to 7 |
| V3 | Moving a limit by one step changes at least one generated patient's result or raises the R-PAT-10 report. Run on the UTI term limit moved to 36 weeks | R-PAT-10 |
| V4 | A dose changed tenfold changes no patient result and does change one reading item | R-READ-1, R-READ-2 |
| V5 | A rule's English names every condition in the rule and every cited line; a rule with no citation says so | R-WHY-1, R-WHY-5 |
| V6 | Changing one character of the English, the program, a case, the meaning-check file or an answer makes the approval invalid | R-CHG-1 |
| V7 | A change to one rule marks its part changed and leaves a part with identical rules, patients and results unchanged; a change that moves another part's results marks that part changed | R-CHG-2, R-CHG-3 |
| V8 | A program with an undecided item can reach "Reviewed, open points remain" and never "Approved" | R-APP-8 |
| V9 | An approval cannot be recorded with an unconfirmed part, an open dispute, an unticked reading item or an unanswered question | R-APP-7 |
| V10 | With an expectation document, a differing expectation is shown before confirmation and stays in the record | R-CONF-2 |
