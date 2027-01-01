# Results that arrive as words, and a section for definitions

Date: 2027-01-01. Status: **decision 1 (section 5) approved by the owner on 2027-01-01, and written into cards P3.1c to P3.1e. On decision 2 the owner asked for a section of definitions that the logic refers to (section 3). That section, and what is left of decisions 3 and 4, wait for the owner and have no cards. Nothing is built.** Branch `docs/ppl-results-in-words`, on top of `docs/ppl-epic-use` at 35668e6b. Short name: WORDS. Rules: R-RES.

**Verified** means run or read for this design. **Judgement** means my view. EPIC is the [full Epic records design](2026-12-31-ppl-epic-full-records-design.md) and EUSE is [using Epic records](2027-01-01-ppl-epic-use-design.md). Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md).

## 1. Summary

A culture that comes back as "Positive" cannot be used by any care plan. EUSE left this for a design of its own. The proposal: **a care plan has one section of definitions. There it names the possible results of a GBS culture, and the exact codes and words that mean each one. The logic below uses only the names.** A result that no name covers is unknown, and the provider is asked and sees it as the lab wrote it. The engine never works out what a word means.

```
definitions {
  enum "GBS result" ignoring capitals cites "GBS 142" {
    "Found"              codes in "Positive result codes"  texts 'Positive', 'Detected'
    "Not found"          codes in "Negative result codes"  texts 'Negative', 'neg', 'Not detected'
    "Could not be read"  texts 'Contaminated'
    "Cannot tell"
  }
}

evidence "GBS culture is positive"
  policy 'explicit-assertion' version '1'
  records 'epic/Measurement' version '0.1'
  sources 'epic-main'
  concept in "GBS culture codes"
  corrections 'epic/current-version' version '1'
  admit episode any, encounter any, kind 'Measured'
  during current "Pregnancy"
  current within 5 weeks
  use latest
  established when result = "GBS result"."Found"
  refuted when result = "GBS result"."Not found"
  ask clinician 'The GBS results disagree, or the lab used words this plan does not know. What did the culture show?'
    answers "GBS result"
    settles conflicting, invalid

define "GBS needs a new culture":
  "GBS culture is positive".result = "GBS result"."Could not be read"
  or "GBS culture is positive".result = "GBS result"."Cannot tell"
```

The code lists, the citation and the timeframe "Pregnancy" are also in the section and are left out here. All words, the 5 weeks and the new culture are placeholders for a clinician. The new words (`definitions`, `enum`, `texts`, `ignoring`, `result`, `establishes`, `refutes`) are proposals. The grammar does not know them yet.

Looking for test data also turned up a gap in the approved Epic reading cards: **Epic's search for lab results can leave results out without saying so** (section 5). It matters beyond this design.

Section 6 answers three older questions that these pieces wait for. Section 7 lists the decisions.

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

## 3. The definitions section

**The owner, 2027-01-01:** "We should have a section in the language that has definitions such as enums that then are referenced in the care plan logic". This replaces the two `results` lists that each item named before.

### 3.0 What the language has already

| What | Today | In this design |
|---|---|---|
| Code lists, sources (`codesystem`, `valueset`, `expansion`, `citation`) | Named once and used by name, anywhere in the file | Move into the section, otherwise unchanged |
| Named timeframes (`period`, approved, not built) | Named once and used by name, anywhere in the file | Move into the section, otherwise unchanged |
| Words that mean something | Nothing. An item can only compare a field with one text | New: `enum` |
| Facts about the patient (`evidence`, `reading`, `event`, `known`, `define`) | Named once and used by name | Stay in the logic |
| Packs (IMPROVE section 8, later) | A file of definitions that several plans use | Unchanged. `enum` and `period` join what a pack may hold |

So only `enum` is new. Names, the way to refer to them, and the checks for unknown and unused names are those of today.

| Option for the section | For | Against |
|---|---|---|
| A. No section, only `enum` | No change to programs | Definitions stay scattered, which is not what the owner asked |
| **B. A section for everything that gives a name its meaning** (recommended) | One place to look. The logic below it holds only clinical reasoning | The 23 test programs are changed once |
| C. Facts about the patient in it too | The logic is shorter | `evidence` and `define` are the logic. Nearly the whole plan would be definitions |

- **R-DEF-1** A program has at most one `definitions { … }`. It holds `codesystem`, `valueset`, `expansion`, `citation`, `enum` and `period`, in any order. Outside it they are an error that says to move them, so there is one way to write them. Anything else inside it is an error as well.
- **R-DEF-2** The test for what belongs: it says what a name means, and neither picks a patient's records nor decides anything. A `period` passes. It names events of the logic, and they stay there, because an event picks records. *(**Judgement.** A period depends on the patient, so this is the closest case.)*
- **R-DEF-3** `enum "Name" { … }` lists the values that something can have, each with a name. A value may say which `codes in` value sets and which exact `texts` mean it. A value with neither can only be given by a provider. The language has no built-in values. At least two values are required.
- **R-DEF-4** The logic names a value with its enum, `"GBS result"."Found"`. Where a text may stand in `=` or `in { … }` (R-EUSE-4), a value may stand. A value that does not exist is `UNDEFINED_REFERENCE`.
- **R-DEF-5** The enum does not say which value is good, bad, yes or no. Each item says it. So another item can use the same enum the other way round, such as "GBS culture is negative".
- **R-DEF-6** An enum is part of the identity of every item that uses it. A changed word needs a new approval, like any other change to the plan. Moving a definition inside the section changes nothing.

Status words of Epic, such as `clinicalStatus in { 'active', 'recurrence' }`, stay as they are. They are a fixed list of the FHIR standard and already read as words. R-DEF-3 can name them later if plans repeat them.

**Verified** with a throwaway grammar: the example of section 1, with a timeframe, is read in one way only. So are the 23 programs on `feat/ppl-phase2-decisions` once their definitions are moved into a section.

### 3.1 Results in words

| Option | For | Against |
|---|---|---|
| A. Codes only | Exact, and the same everywhere | None of the 13 results had one |
| **B. The care plan names codes and exact texts** (recommended) | Visible, reviewed with the plan, same result every time | The words must come from the clinic's own results, and grow |
| C. The engine knows common words | Nothing to list | A hidden clinical choice, which R-EPIC-17 forbids. "Not detected" contains "detected" |
| D. A language model reads the text | Handles long texts | The same record could give two results, and nobody has approved the reading |
| E. Always ask the provider | Nothing can be misread | A question for every culture of every patient |

- **R-RES-1** An item on `epic/Measurement` says with `result` which values of one enum mean yes and which mean no. No value may be in both. Every value it uses needs codes or texts, or no record could ever have it. Another clinic that words its results differently needs its own version of the enum.
- **R-RES-2** A result has a value when one of its codes is in the value set, or its whole text is one of the texts. Codes are compared exactly, with the address of the code system. The name that comes with a code is never read.
- **R-RES-3** Texts are compared whole and exactly as written, unless the enum says otherwise, for all its values: `ignoring capitals`, `ignoring outer spaces` (spaces and line breaks at either end), or both. *(**Verified** on a small model, [`results-in-words-check.mjs`](../records/pathway-language/foundation/results-in-words-check.mjs): of the 7 results in words above, `none` and `neg` match 6 exactly and 7 when capitals are ignored.)*
- **R-RES-4** Two values of one enum may not share a code or a text, compared with what the enum ignores. Otherwise the compiler refuses with `EXCLUSIVE_BRANCH_OVERLAP`. A result whose code has one value and whose text has another contradicts itself and is unknown.
- **R-RES-5** A result with no value makes the item Unknown(Invalid), with the reason "result not in the definition", when its record counts. It is not "no", and an older result never takes its place. The same holds for a value that the item gives no meaning, such as "Could not be read", but there the reason is Unknown(Indeterminate) and names the value. The result shows the text exactly as sent.
- **R-RES-6** `"Item".result = "Enum"."Value"` in an expression asks which value the item has. It is true or false when the record that counts, or the provider's answer, has a value of that enum. Otherwise it is unknown. So a plan can act on a contaminated culture, for example by recommending a new one.
- A culture that is not final is unknown, whatever its text says (R-EPIC-24). "No growth to date" on a preliminary culture is never "no".
- The flag in `interpretation` is shown. An enum cannot name it yet, because no result seen so far needs it. If real charts carry "positive" only there, it becomes one more thing a value may name.

### 3.2 What the care plan says, and what is the same for every plan

| Subject | The care plan says | If it says nothing |
|---|---|---|
| Which words and codes mean each result | The enum | It does not compile |
| Which results mean yes and no | `established when`, `refuted when` | It does not compile |
| How closely a text must match | `ignoring …` on the enum | Exactly as written |
| What the provider is asked, for each problem | One `ask` for each, in its own words | For a disagreement, one plain sentence. For anything else, no question |
| Which answers there are, and what each means | `answers`, which names an enum | For a disagreement: Yes, No, Cannot tell |
| What happens after "Cannot tell" | Any recommendation that uses `.result` | The fact stays unknown |
| Which problems an answer settles | `settles` | Only the disagreement |

Five things stay the same for every plan. Each one stops a wrong yes or no that an author could not see:

1. A result that no value covers is unknown, and never "no". A new wording from the lab would otherwise turn into a missed positive.
2. One result cannot have two values, and one value cannot mean both yes and no. The plan would contradict itself.
3. An answer that the plan gives no meaning is never a yes or a no.
4. An answer never covers a read that failed or is incomplete. The provider was not shown what is missing.
5. A disagreement is always put to the provider (the owner, 2026-12-29).

Matching a part of a text is not offered. "Not detected" contains "detected". It is left out, not ruled out: if the words from a real clinic become too many, a value could say `starting with`.

**Not covered.** A text that looks like a number stays a text (R-EPIC-23); a reading of `0-1` is unknown. Long reports, and cultures whose text holds several organisms or a count of bacteria, match no value, so the provider is asked. Which antibiotics a culture resists comes as separate results. They can use these rules, but nothing ties them to their culture yet.

## 4. What changes in the unbuilt cards

- **R-RES-7** `epic/Measurement` gains one field, `valueCodes`, a list of codes like `concept`. `valueText` holds the text of a `valueString` or of a `valueCodeableConcept`. In both cases `value` stays unreadable as a number, as now. Without this, a coded "Negative" would be thrown away as malformed: P3.1e reads only `valueQuantity` and `valueString`.
- This changes P3.11b and P3.1e before they are built, so it is cheap now. The language part comes after P6.7m, which today allows `epic/Measurement` only in a reading, and after P6.7n, which brings `period`.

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
- **R-RES-10** `answers "GBS result"` offers the values of an enum. If the item's own `result` test uses that enum, each answer already has its meaning, and it is not written again. With any other enum, the plan says which value `establishes` and which `refutes`, at least one of each. Example: `answers "Yes or no" establishes "Yes" refutes "No"`. For a reading, the answer is a value and its date, and the plan may name one more answer that gives none. The demo type's two fixed answers keep today's form and meaning.
- **R-RES-11** An answer with no meaning, such as "Cannot tell", leaves the fact unknown. It is kept with the provider's name, and the question is not put again while the records stay the same and the answer holds. A plan can act on it with `.result` (R-RES-6). This replaces the `.cannotTell` of the earlier draft.
- **R-RES-12** With no clause for `conflicting`, the question is: "The records disagree about: GBS culture is positive." It lists the records and offers Yes, No and Cannot tell. So an item's name should read as a statement.

**Point a, what the provider may answer.** The values of the enum that the plan names (R-RES-10). Example: a patient has a positive and a negative GBS culture from the same day, and the provider does not know which is right. Without "Cannot tell" they must invent a yes or a no. With it, this plan can recommend a new culture. Another plan may leave it out.

**Point b, what the question says.** What the plan wrote for a disagreement (R-RES-9), and the plain sentence otherwise (R-RES-12). It goes to the provider running the care plan. A question written for another problem is never borrowed. Example: "No GBS result is on file. Did she bring one?" makes no sense to a provider who has two results in front of them.

**Point d, when something else is wrong as well.** No new rule is needed. The question is asked, because a disagreement always is, and its answer settles what that `ask` lists. Example: two cultures disagree and a third says "Positive for strep B, light growth", which has no value.

- A plan that writes `settles conflicting, invalid` lets one answer settle all three records.
- A plan that writes only `settles conflicting` lets the answer settle the two. The third still holds the fact back, until the plan's question for `invalid` is answered.
- Two answers about one item that differ leave it unknown, as SPEC R-FIX-1 says.
- When a missing date could end the disagreement, the same question also offers to fill in the date. The provider chooses. Prism sets no order.
- A settled record without a date is treated like any other missing date (P6.7d).
- This also answers call 3 in section 13 of SPEC: an answer may settle an unreadable record when the plan lists `invalid`, and not otherwise.

It gives `conflicting` in `settles` a meaning as well, which is point c.

## 7. Decisions for the owner

1. *Approved on 2027-01-01: "Yes".* **Should Prism also read every result that a lab report names, before it says that a result is missing?** Recommended: yes. It is the same for every plan, because a plan cannot know how Epic's search works. Example: a patient's GBS culture is named in her lab report, but the lab search leaves it out. Prism says "no culture on file", and the plan recommends one she has already had.
2. **Should a care plan start with one section of definitions that holds its code lists, sources, result words and timeframes, with the facts and the recommendations below it?** Recommended: yes (R-DEF-1 to 6, R-RES-1 to 6). Example: section 1. The owner asked for a section. What is left is whether this is the one meant, and what goes in it.
3. **Should the provider's answers come from the same definitions?** Recommended: yes (R-RES-9 to 12). Example: the lab results disagree. The provider is offered "Found", "Not found", "Could not be read" and "Cannot tell", the same four that the plan uses for lab results, and the plan says once what each means. A plan that writes no question gets one plain question when records disagree.
4. **Should each care plan say which problems one answer settles, including a result nobody could read?** Recommended: yes. Example: point d above. The definitions do not change this question.

Questions 3 and 4 together settle points a, b, c and d.

**Approved rules that fail the same test.** They are not changed here. Two are written for every plan, and a plan could say them instead:

- A lab result that is not final is always unknown (R-EPIC-24, R-EUSE-16). A plan for a patient in labor might want to act on a preliminary positive culture.
- A provider's answer holds for the named episode, or else for that visit (R-EUSE-2). A plan might want an answer about a lifelong condition to hold for longer.

## 8. If approved

| Card | Delivers | Needs |
|---|---|---|
| P3.1c to P3.1e, changed (written) | R-RES-8: results named by reports are read | As now |
| P3.11b and P3.1e, changed | R-RES-7: codes and text of a coded result | As now |
| The definitions section | R-DEF-1, 2 and 6: the section, and the existing definitions moved into it in every program and in the examples of SPEC | P2.11 |
| `enum` in the language | R-DEF-3 to 5, R-RES-1, 4 and 6, in the grammar and compiler | The card above, P6.7g |
| P6.7n, changed | `period` is read inside the section, not at the top of a program | The first card |
| Results in words, in a care plan | R-RES-2, 3, 5 and 6, in the engine; `epic/Measurement` in `evidence` | `enum`, P6.7m |
| P6.5 to P6.7, completed | Points a to d: R-RES-9 to 12 | As now |

## 9. Checks made

- **Verified:** the matching rules on a small model, `results-in-words-check.mjs`, for an enum with three values that have words.
- **Verified:** the new words in a throwaway grammar (section 3). It shows that they can be read, not that the compiler checks them.
- **Verified:** sections 2 and 5, with read-only requests to Epic's public test system on 2027-01-01. Three test patients' reports name 113 results. 75 were not in the earlier searches: 35 final lab results, 28 entered in error, 11 texts of imaging, heart, pathology and endoscopy reports, and one that Epic refused to show. The 35 belong to one patient. Every report that names one has the standard category code `LAB`. The one that Epic refused belongs to a heart scan, so it does not make labs incomplete. No reply is in the repository.
- **Not verified:** how Epic sends a culture, because the test system has none; how often real results carry a code.
- No clinician has read this.
