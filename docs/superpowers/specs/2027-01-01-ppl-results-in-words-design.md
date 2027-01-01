# Results that arrive as words

Date: 2027-01-01. Status: **proposed. Waits for the owner's approval; nothing is built and no card is written.** Branch `docs/ppl-results-in-words`, on top of `docs/ppl-epic-use` at 35668e6b. Short name: WORDS. Rules: R-RES.

**Verified** means run or read for this design. **Judgement** means my view. EPIC is the [full Epic records design](2026-12-31-ppl-epic-full-records-design.md) and EUSE is [using Epic records](2027-01-01-ppl-epic-use-design.md). Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md).

## 1. Summary

A culture that comes back as "Positive" cannot be used by any care plan. EUSE left this for a design of its own. The proposal: **the care plan lists the exact results that mean yes and the exact results that mean no. Anything else is unknown, and the provider is asked and sees the result as the lab wrote it.** The engine never works out what a word means.

```
results "GBS found"
  codes in "Positive result codes"
  texts 'Positive', 'Detected', 'Positive for Group B Streptococcus'
  cites "GBS 142"

results "GBS not found"
  codes in "Negative result codes"
  texts 'Negative', 'Not detected', 'No Group B Streptococcus isolated'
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
```

The words and the 5 weeks are placeholders for a clinician. The names `results` and `result` are proposals. The grammar does not know them yet.

Looking for test data also turned up a gap in the approved Epic reading cards: **Epic's search for lab results can leave results out without saying so** (section 5). It matters beyond this design.

Section 7 lists four decisions. Section 6 recommends an answer to three older questions that these pieces wait for.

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

| Option | For | Against |
|---|---|---|
| A. Codes only | Exact, and the same everywhere | None of the 13 results had one |
| **B. The care plan lists codes and exact texts** (recommended) | Visible, reviewed with the plan, same result every time | The list must be made from the clinic's own results, and grows |
| C. The engine knows common words | Nothing to list | A hidden clinical choice, which R-EPIC-17 forbids. "Not detected" contains "detected" |
| D. A language model reads the text | Handles long texts | The same record could give two results, and nobody has approved the reading |
| E. Always ask the provider | Nothing can be misread | A question for every culture of every patient |

- **R-RES-1** `results "Name"` names a list of results: value sets of codes, exact texts, or both. At least one is required. It means nothing by itself. An item says with `result in "Name"` whether the list means yes or no. The list is part of the care plan, is reviewed and approved with it, and is part of the item's identity. Another clinic that words its results differently needs its own version of the list.
- **R-RES-2** A result is on a list when one of its codes is in the value set, or its whole text is one of the texts. Codes are compared exactly, with the address of the code system. The name that comes with a code is never read.
- **R-RES-3** Texts are compared whole. Only capital letters A to Z and spaces or line breaks at either end are ignored. Nothing else is: no part of a text, no spelling, no synonyms. *(**Verified** on a small model, [`results-in-words-check.mjs`](../records/pathway-language/foundation/results-in-words-check.mjs): "contains the word" reads "Not detected" and "Negative for A, positive for B" as yes. Ignoring capitals raises the matches for the two words above from 6 to 7 of 7.)*
- **R-RES-4** The two lists of an item may not share a code or a text, compared as in R-RES-3. Otherwise the compiler refuses with `EXCLUSIVE_BRANCH_OVERLAP`. A result whose code is on one list and whose text is on the other contradicts itself and is unknown.
- **R-RES-5** A result on neither list makes the item Unknown(Invalid), with the reason "result not on a list", when its record counts. It is not "no", and an older result never takes its place. So "Indeterminate" or "Contaminated" holds the plan back until someone decides. The result shows the text exactly as sent.
- **R-RES-6** `result in` is a test like those of R-EUSE-4 and may be joined to others with `and`. It is allowed for `epic/Measurement` only.
- A culture that is not final is unknown, whatever its text says (R-EPIC-24). "No growth to date" on a preliminary culture is never "no".
- The flag in `interpretation` is shown and never decides. *(Judgement. Look again if real charts carry "positive" only there.)*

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

- **R-RES-8** A read of labs is complete only when the search for lab results and the search for reports are both complete, and every result that a lab report names has been read, by ID if the search did not give it. One that cannot be read makes the read not complete. A result that comes back as entered in error is kept and set aside as usual. This is a change to P3.1c to P3.1e, and R-EPIC-25 gains it.
- Ask Epic, or the first clinic, why the search leaves them out. Until that is known, "complete" means "all that Epic shows us in two ways".

## 6. Three older questions about records that disagree

SPEC R-FIX-4 left points a, b and d open. Cards P6.5 and P6.7, and all seven new EUSE cards, wait for them. These are recommendations. Nothing is decided.

**Point a. What may the provider answer?** Recommended: **yes, no, or cannot tell.**

- "Yes" and "no" settle the listed records, as already decided. "Cannot tell" settles nothing: the fact stays unknown with the same cause, and the result says who could not tell.
- The same question is not put again while the records stay the same and the answer holds. The provider can change the answer at any time.
- Without a third answer, a provider who does not know must invent a yes or a no, and it would look like a fact. The cost: the plan stays undecided there.
- For a reading, "yes" and "no" are a value and its date. "Cannot tell" is the same.

**Point b. What does the question say when the care plan has no wording for it?** Recommended: **always the same wording, from Prism, for every disagreement.**

- "The records disagree about: Has chronic hypertension." Then the records, earliest first, and the answers "Yes", "No" and "Cannot tell".
- It goes to the provider who is running the care plan.
- The author's own question is not used here, even when there is one. It was written for a fact that is not known, and its answers can run the other way: a question "Does the patient have a deficiency?" on the item "No deficiency". The author's question is still used for every other cause.
- So the name of an item must read as a statement. That is a rule for the clinician's view, not a check the compiler can make.

**Point d. What if something else is wrong as well?** Recommended: **ask at once, and let the answer settle only the disagreement.**

- With an unreadable record, a missing result or a failed source beside the disagreement, the question is still asked. The answer settles the listed records. The other problem stays, keeps the fact unknown, and is shown with what must be corrected.
- Exception: a record without a date, where the date could end the disagreement. Ask for the date first. If the provider cannot tell, ask the disagreement question with all the records.
- A settled record without a date is treated like any other missing date: it is asked for only if it could change the result.
- **An unreadable result** (section 13, call 3 of SPEC). An answer may settle it when the care plan's `ask` lists `invalid`. This is what lets a provider settle "Positive for strep B, light growth". It stays off unless the author writes it, so no existing plan changes.
- An answer never stands in for a gap, such as an incomplete read. That is already decided.

## 7. Decisions for the owner

1. **Should the care plan list the exact results that mean yes and no, with everything else unknown and put to the provider?** Recommended: yes. The cost is a list that must be made from the clinic's own results.
2. **Should capital letters and outer spaces be ignored, and nothing else?** Recommended: yes. So "POSITIVE" is "Positive", and "Weakly positive" is not.
3. **Should Prism also read every result that a lab report names, before it says that a result is missing?** Recommended: yes. The cost is more requests to Epic.
4. **May a provider settle a result that no list covers, when the care plan allows it?** Recommended: yes. It is the last part of point d.

And the three older points: a (yes, no or cannot tell), b (one wording from Prism), d (ask at once, settle only the disagreement).

## 8. If approved

| Card | Delivers | Needs |
|---|---|---|
| P3.1c to P3.1e, changed | R-RES-8: results named by reports are read | As now |
| P3.11b and P3.1e, changed | R-RES-7: codes and text of a coded result | As now |
| `results` lists in the language | R-RES-1, 4 and 6, in the grammar and compiler | P6.7g |
| Results in words, in a care plan | R-RES-2, 3 and 5, in the engine; `epic/Measurement` in `evidence` | The card above, P6.7m |
| P6.5 to P6.7, completed | Points a, b and d | As now |

## 9. Checks made

- **Verified:** the matching rules on a small model, `results-in-words-check.mjs`.
- **Verified:** sections 2 and 5, with read-only requests to Epic's public test system on 2027-01-01. Three test patients' reports name 113 results. 75 were not in the earlier searches: 35 final lab results, 28 entered in error, 11 texts of imaging, heart, pathology and endoscopy reports, and one that Epic refused to show. The 35 belong to one patient. No reply is in the repository.
- **Not verified:** how Epic sends a culture, because the test system has none; how often real results carry a code.
- No clinician has read this.
