# Results that arrive as words

Date: 2027-01-01. Status: **decision 1 (section 5) approved by the owner on 2027-01-01, and written into cards P3.1c to P3.1e. Decisions 2 to 4 wait for the owner and have no cards. Nothing is built.** Branch `docs/ppl-results-in-words`, on top of `docs/ppl-epic-use` at 35668e6b. Short name: WORDS. Rules: R-RES.

**Verified** means run or read for this design. **Judgement** means my view. EPIC is the [full Epic records design](2026-12-31-ppl-epic-full-records-design.md) and EUSE is [using Epic records](2027-01-01-ppl-epic-use-design.md). Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md).

## 1. Summary

A culture that comes back as "Positive" cannot be used by any care plan. EUSE left this for a design of its own. The proposal: **the care plan lists the exact results that mean yes and the exact results that mean no. Anything else is unknown, and the provider is asked and sees the result as the lab wrote it.** The engine never works out what a word means.

```
results "GBS found"
  codes in "Positive result codes"
  texts 'Positive', 'Detected', 'Positive for Group B Streptococcus' ignoring capitals
  cites "GBS 142"

results "GBS not found"
  codes in "Negative result codes"
  texts 'Negative', 'neg', 'Not detected' ignoring capitals
  cites "GBS 142"

evidence "GBS culture is positive"
  policy 'explicit-assertion' version '1'
  records 'epic/Measurement' version '0.1'
  sources 'epic-main'
  concept in "GBS culture codes"
  corrections 'epic/current-version' version '1'
  admit episode any, encounter any, kind 'Measured'
  current within 5 weeks
  use latest
  established when result in "GBS found"
  refuted when result in "GBS not found"
  ask clinician 'The GBS results disagree. Does she carry GBS in this pregnancy?'
    answers 'Yes' establishes, 'No' refutes, 'Cannot tell' leaves open
    settles conflicting
  ask clinician 'The lab wrote this GBS result in its own words. What does it say?'
    answers 'GBS found' establishes, 'GBS not found' refutes
    settles invalid

define "GBS status cannot be told": "GBS culture is positive".cannotTell
```

The words and the 5 weeks are placeholders for a clinician. The new words (`results`, `result`, `ignoring`, `establishes`, `refutes`, `leaves open`, `cannotTell`) are proposals. The grammar does not know them yet.

Looking for test data also turned up a gap in the approved Epic reading cards: **Epic's search for lab results can leave results out without saying so** (section 5). It matters beyond this design.

Section 6 answers three older questions that these pieces wait for. Section 7 lists the four decisions that are left.

**Changed on 2027-01-01, after the owner's remark** that the design kept adding rules for every care plan: think first about "how something could be added to a care plan rather than be written into the basis of a condition". Each rule was tested with one question: could the care plan say this instead? Section 3.2 shows the outcome.

## 2. What arrives

**Verified** in the FHIR standard: a result with a code for "Negative" has the form `valueCodeableConcept`. It can hold a SNOMED code, the lab's own code and a text together. The standard says to use the same form for plain text when a code would be usual but none fits. So one result can have codes, text, or both ([FHIR R4, sections 10.1.4.4](https://hl7.org/fhir/R4/observation.html)). US labs should send a SNOMED code when one exists ([US Core](https://hl7.org/fhir/us/core/StructureDefinition-us-core-observation-lab.html)).

**Verified** in Epic's public test system on 2027-01-01, by reading only. No test patient has a culture. Two urine tests gave 13 results as text and none with a code:

| Text sent | Times |
|---|---|
| `none` | 3 |
| `None` | 1 |
| `neg` | 3 |
| `0`, `0-1`, `1-2` | 6 |

- One lab wrote the same result as `none` and as `None`, for one patient.
- Nothing said `Negative`. An author could not have guessed `neg`. The words must come from the clinic's own results.
- Epic also has a field that flags a result, `interpretation`. It was empty on all 13. Elsewhere it said "Abnormal", which is not "positive".
- Test data shows what can happen, not how often. How many real results have a code is not known.

## 3. Who says what a word means

### 3.1 The lists

| Option | For | Against |
|---|---|---|
| A. Codes only | Exact, and the same everywhere | None of the 13 results had one |
| **B. The care plan lists codes and exact texts** (recommended) | Visible, reviewed with the plan, same result every time | The list must be made from the clinic's own results, and grows |
| C. The engine knows common words | Nothing to list | A hidden clinical choice, which R-EPIC-17 forbids. "Not detected" contains "detected" |
| D. A language model reads the text | Handles long texts | The same record could give two results, and nobody has approved the reading |
| E. Always ask the provider | Nothing can be misread | A question for every culture of every patient |

- **R-RES-1** `results "Name"` names a list of results: value sets of codes, exact texts, or both. At least one is required. It means nothing by itself. An item says with `result in "Name"` whether the list means yes or no. The list is part of the care plan, is reviewed and approved with it, and is part of the item's identity. Another clinic that words its results differently needs its own version of the list.
- **R-RES-2** A result is on a list when one of its codes is in the value set, or its whole text is one of the texts. Codes are compared exactly, with the address of the code system. The name that comes with a code is never read.
- **R-RES-3** Texts are compared whole and exactly as written, unless the list says otherwise. After its texts a list may say `ignoring capitals`, `ignoring outer spaces` (spaces and line breaks at either end), or both. Different lists may choose differently. *(**Verified** on a small model, [`results-in-words-check.mjs`](../records/pathway-language/foundation/results-in-words-check.mjs): of the 7 results in words above, a list with `none` and `neg` matches 6 exactly and 7 when it ignores capitals.)*
- **R-RES-4** The two lists of an item may not share a code or a text, compared with everything that either of the two lists ignores. Otherwise the compiler refuses with `EXCLUSIVE_BRANCH_OVERLAP`. A result whose code is on one list and whose text is on the other contradicts itself and is unknown.
- **R-RES-5** A result on neither list makes the item Unknown(Invalid), with the reason "result not on a list", when its record counts. It is not "no", and an older result never takes its place. So "Contaminated" holds the plan back until the care plan or a provider says what it means. The result shows the text exactly as sent.
- **R-RES-6** `result in` is a test like those of R-EUSE-4 and may be joined to others with `and`. It is allowed for `epic/Measurement` only.
- A culture that is not final is unknown, whatever its text says (R-EPIC-24). "No growth to date" on a preliminary culture is never "no".
- The flag in `interpretation` is shown. A list cannot name it yet, because no result seen so far needs it. If real charts carry "positive" only there, it becomes one more thing a list may name.

### 3.2 What the care plan says, and what is the same for every plan

| Subject | The care plan says | If it says nothing |
|---|---|---|
| Which results mean yes and no | The two lists | It does not compile |
| How closely a text must match | `ignoring …` on the list | Exactly as written |
| What the provider is asked, for each problem | One `ask` for each, in its own words | For a disagreement, one plain sentence. For anything else, no question |
| Which answers there are, and what each means | `answers`, with a meaning for each | For a disagreement: Yes, No, Cannot tell |
| What happens after "Cannot tell" | Any recommendation that uses `.cannotTell` | The fact stays unknown |
| Which problems an answer settles | `settles` | Only the disagreement |

Five things stay the same for every plan. Each one stops a wrong yes or no that an author could not see:

1. A result that no list covers is unknown, and never "no". A new wording from the lab would otherwise turn into a missed positive.
2. One result cannot be on both lists. The plan would contradict itself.
3. "Cannot tell" is never a yes or a no.
4. An answer never covers a read that failed or is incomplete. The provider was not shown what is missing.
5. A disagreement is always put to the provider (the owner, 2026-12-29).

Matching a part of a text is not offered. "Not detected" contains "detected". It is left out, not ruled out: if the lists from a real clinic become too long, a list could say `starting with`.

**Not covered.** A text that looks like a number stays a text (R-EPIC-23); a reading of `0-1` is unknown. Long reports, and cultures whose text holds several organisms or a count of bacteria, match no list, so the provider is asked. Which antibiotics a culture resists comes as separate results. They can use these rules, but nothing ties them to their culture yet.

## 4. What changes in the unbuilt cards

- **R-RES-7** `epic/Measurement` gains one field, `valueCodes`, a list of codes like `concept`. `valueText` holds the text of a `valueString` or of a `valueCodeableConcept`. In both cases `value` stays unreadable as a number, as now. Without this, a coded "Negative" would be thrown away as malformed: P3.1e reads only `valueQuantity` and `valueString`.
- This changes P3.11b and P3.1e before they are built, so it is cheap now. The language part comes after P6.7m, which today allows `epic/Measurement` only in a reading.

## 5. Lab results that Epic's search leaves out

**Verified** on 2027-01-01 for one test patient. The search for lab results gave 32 results, one page and no warning. By the approved rule (R-EPIC-25) that read is complete. But the patient's lab reports name 35 more final results: 22 numbers, among them platelets and triglycerides, and the 13 texts of section 2. Each can be read by its ID. Searching by date, by code or with a larger page did not find any of them. Why is not known. It may be only the test system.

**The danger.** "No result on file" would be wrong, and a plan may act on it: `known … false when missing` turns a missing result into "no".

| Option | For | Against |
|---|---|---|
| A. Trust the search | Nothing to build | Known to be wrong in the only system we can test |
| **B. Also read every result that a lab report names** (recommended) | Found all 35 | More requests for each patient. A result that is in neither place still goes unseen |
| C. Never call labs complete | Cannot be wrong | "No culture on file" could never be said, so every patient without one is held back |

- *Approved by the owner on 2027-01-01, option B, the same for every care plan.*
- **R-RES-8** A read of labs is complete only when the search for lab results and the search for reports are both complete, and every result that a lab report names has been read, by ID if the search did not give it. One that cannot be read makes the read not complete. A result that comes back as entered in error is kept and set aside as usual. This is a change to P3.1c to P3.1e, and R-EPIC-25 gains it.
- Ask Epic, or the first clinic, why the search leaves them out. Until that is known, "complete" means "all that Epic shows us in two ways".

## 6. Three older questions about records that disagree

SPEC R-FIX-4 left points a, b and d open. Cards P6.5 and P6.7, and all seven new EUSE cards, wait for them. These are recommendations. Nothing is decided.

All three get the same answer: **the care plan says it, in its `ask`.** Prism needs its own behaviour only for a plan that says nothing, because a disagreement is always asked.

- **R-RES-9** An item may have several `ask` clauses. Each lists in `settles` the problems it is for, and a problem may be in one clause only. The clause that lists `conflicting` is the plan's own question for records that disagree.
- **R-RES-10** The plan gives each answer its text and its meaning: `establishes`, `refutes` or `leaves open`. At least one of each of the first two is required. For a reading, the answer is a value and its date, and the plan may add one that `leaves open`. The demo type's two fixed answers keep today's meaning.
- **R-RES-11** An answer that `leaves open` settles nothing. It is kept with the provider's name, and the question is not put again while the records stay the same and the answer holds. `"Name".cannotTell` is true when such an answer holds, and false otherwise. So a plan can act on it, for example by recommending a new culture.
- **R-RES-12** With no clause for `conflicting`, the question is: "The records disagree about: GBS culture is positive." It lists the records and offers Yes, No and Cannot tell. So an item's name should read as a statement.

**Point a, what the provider may answer.** What the plan lists (R-RES-10). Example: a patient has a positive and a negative GBS culture from the same day, and the provider does not know which is right. Without "Cannot tell" they must invent a yes or a no. With it, this plan can recommend a new culture. Another plan may leave it out.

**Point b, what the question says.** What the plan wrote for a disagreement (R-RES-9), and the plain sentence otherwise (R-RES-12). It goes to the provider running the care plan. A question written for another problem is never borrowed. Example: "No GBS result is on file. Did she bring one?" makes no sense to a provider who has two results in front of them.

**Point d, when something else is wrong as well.** No new rule is needed. The question is asked, because a disagreement always is, and its answer settles what that `ask` lists. Example: two cultures disagree and a third says "Positive for strep B, light growth", which is on no list.

- A plan that writes `settles conflicting, invalid` lets one answer settle all three records.
- A plan that writes only `settles conflicting` lets the answer settle the two. The third still holds the fact back, until the plan's question for `invalid` is answered.
- Two answers about one item that differ leave it unknown, as SPEC R-FIX-1 says.
- When a missing date could end the disagreement, the same question also offers to fill in the date. The provider chooses. Prism sets no order.
- A settled record without a date is treated like any other missing date (P6.7d).
- This also answers call 3 in section 13 of SPEC: an answer may settle an unreadable record when the plan lists `invalid`, and not otherwise.

It gives `conflicting` in `settles` a meaning as well, which is point c.

## 7. Decisions for the owner

1. *Approved on 2027-01-01: "Yes".* **Should Prism also read every result that a lab report names, before it says that a result is missing?** Recommended: yes. It is the same for every plan, because a plan cannot know how Epic's search works. Example: a patient's GBS culture is named in her lab report, but the lab search leaves it out. Prism says "no culture on file", and the plan recommends one she has already had.
2. **Should each care plan list the exact results that mean yes and no, and say how closely they must match?** Recommended: yes. Example: the lab sends "neg". One plan lists it as "no". A plan that does not list it gets "unknown".
3. **Should each care plan write its own questions for the provider, with the answers and what each means, also for records that disagree?** Recommended: yes, with one plain question for a plan that writes none. Example: point a above.
4. **Should each care plan say which problems one answer settles, including a result nobody could read?** Recommended: yes. Example: point d above.

Questions 3 and 4 together settle points a, b, c and d.

**Approved rules that fail the same test.** They are not changed here. Two are written for every plan, and a plan could say them instead:

- A lab result that is not final is always unknown (R-EPIC-24, R-EUSE-16). A plan for a patient in labor might want to act on a preliminary positive culture.
- A provider's answer holds for the named episode, or else for that visit (R-EUSE-2). A plan might want an answer about a lifelong condition to hold for longer.

## 8. If approved

| Card | Delivers | Needs |
|---|---|---|
| P3.1c to P3.1e, changed (written) | R-RES-8: results named by reports are read | As now |
| P3.11b and P3.1e, changed | R-RES-7: codes and text of a coded result | As now |
| `results` lists in the language | R-RES-1, 4 and 6, in the grammar and compiler | P6.7g |
| Results in words, in a care plan | R-RES-2, 3 and 5, in the engine; `epic/Measurement` in `evidence` | The card above, P6.7m |
| P6.5 to P6.7, completed | Points a to d: R-RES-9 to 12 | As now |

## 9. Checks made

- **Verified:** the matching rules on a small model, `results-in-words-check.mjs`.
- **Verified:** sections 2 and 5, with read-only requests to Epic's public test system on 2027-01-01. Three test patients' reports name 113 results. 75 were not in the earlier searches: 35 final lab results, 28 entered in error, 11 texts of imaging, heart, pathology and endoscopy reports, and one that Epic refused to show. The 35 belong to one patient. Every report that names one has the standard category code `LAB`. The one that Epic refused belongs to a heart scan, so it does not make labs incomplete. No reply is in the repository.
- **Not verified:** how Epic sends a culture, because the test system has none; how often real results carry a code.
- No clinician has read this.
