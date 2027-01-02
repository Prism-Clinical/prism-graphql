# Every clinical choice is a default that a care plan can change

Date: 2027-01-01. Status: **the principle is the owner's (section 1). Sections 3 to 8 apply it to choices 2 to 7 of the review of fixed choices, and have cards. The list of what stays fixed (section 2) was approved by the owner the same day. On that day the owner also decided that the care plan says what happens when records disagree (section 9), and who may see how a pregnancy ended (section 8). The owner also decided what happens when information is withheld (section 8.5). No privacy question is open with the owner. No lawyer is needed yet; the legal questions there wait until before real patient data. Nothing is built.** Branch `docs/ppl-plan-defaults`, on top of `docs/ppl-results-in-words` at 40e92102. Short name: FLEX. Rules: R-FLEX.

**Verified** means run or read for this design. **Judgement** means my view. WORDS is [results in words](2027-01-01-ppl-results-in-words-design.md), EUSE [using Epic records](2027-01-01-ppl-epic-use-design.md), PREG [named timeframes](2027-01-01-ppl-epic-pregnancy-design.md), EPIC [full Epic records](2026-12-31-ppl-epic-full-records-design.md). Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md). Every code list, word and number in an example is a placeholder for a clinician.

## 1. The principle

The owner, 2027-01-01: "we should have the option to do anything. To make any type of care plan at any time because like the reality is that data can change, right? Studies are constantly coming out. Like we should never be having any hard and fast rules. [...] the flexibility of this language is the most important point here."

- **R-FLEX-1** Every clinical choice belongs to the care plan. The language and the engine give a default, on the safe side, and the plan can change it at the item it concerns. Words that several items share are in the plan's `definitions` (WORDS R-DEF-1). A design or a card that adds a default also adds the words that change it.

| # | Choice | If the plan says nothing | How the plan changes it | Section |
|---|---|---|---|---|
| 1 | Results that are not final | Unknown, and the provider is asked | `status` in a criterion, `accepts status` | WORDS, done |
| 2 | How long a provider's answer holds | For the named episode, or else for that visit | `holds …` | 3 |
| 3 | Diagnoses recorded at a visit | Not looked at. A missing status is unknown | `records 'epic/VisitDiagnosis'`, and `absent` as a word | 4 |
| 4 | Allergies | Any active entry for the drug stops it. Nothing on file, or a failed read, holds it back | Criteria on the allergy, with the reaction; `goes on when …`; `safety none because '…'` | 5 |
| 5 | Routes and dose units | None: the closed lists are gone | Any route and any unit, or `as written '…'` | 6 |
| 6 | Sentences that name pregnancy | None: they are gone | The engine uses the plan's own names | 7 |
| 7 | How a pregnancy ended | Not read and not shown | An item that names the field | 8 |
| 8 | Records that disagree | The provider is asked | `use …`, `disagreement …`, and `known … false when conflicting` | 9 |
| 9 | Information that is withheld | No recommendation that it could change, and the provider is told why | `known … false when undisclosed`, `goes on when undisclosed`. The notice stays | 8.5 |

## 2. What stays fixed

**Approved by the owner on 2027-01-01** ("Yes", to "can the seven honest-data rules, such as never making up a date, stay the same for every care plan?"). A new fixed rule needs the owner's approval too.

These seven are about honest data. None holds a clinical choice. The four of WORDS section 3.2 are in this list, so that there is one list.

| # | The same for every plan | Why a plan may not change it |
|---|---|---|
| 1 | A date, a number or a unit is never made up | An invented date looks exactly like a real one. Nobody could find the mistake later |
| 2 | "Not known" never turns into "no" by itself | A missing test would read as a negative one. A plan may still say what to do when something is not known |
| 3 | A read that failed or is incomplete is never shown as "nothing on file", and no provider's answer covers it | The provider was not shown what is missing, so cannot have judged it. A plan may still say what to do meanwhile |
| 4 | A result or an answer to which the plan gives no meaning is never a yes or a no | Otherwise the engine would be making the clinical choice, where nobody can see it |
| 5 | A plan cannot contradict itself, such as one result meaning both yes and no | It would have no single answer for that patient |
| 6 | The patient's record is never changed, and an entry that its source withdrew does not count. What a provider adds is kept beside it, with name and time | Anyone must be able to see what the chart said and who said otherwise |
| 7 | Everything shows what it rests on: records set aside and why, a result that is not final, a provider's answer, a fact that is not known, a check the plan left out | This is what makes the freedom safe. A plan may choose any of these, but not hide it |

## 3. How long a provider's answer holds (choice 2)

Example: a provider says that a patient has chronic hypertension. On Epic records no episode is named, so today's rule asks again at every visit.

```
  ask clinician 'Does the patient have chronic hypertension?'
    answers "Yes or no" establishes "Yes" refutes "No"
    settles missing, conflicting
    holds without limit
```

- **R-FLEX-2** `holds` is an optional part of an `ask`, after `settles`:

| The plan writes | The answer is used |
|---|---|
| Nothing, or `holds this episode` | In the episode that the run named, or else at that visit (R-EUSE-2, now the default) |
| `holds this visit` | At that visit only |
| `holds 4 weeks` (hours, days or weeks) | Until that long after it was given |
| `holds during current "Pregnancy"` | While the timeframe in which it was given is the current one. The name is a `period` of the plan |
| `holds without limit` | Until one of the things in R-FLEX-3 |

- **R-FLEX-3** Whatever `holds` says:
  - An answer covers only the records that its question listed (SPEC R-FIX-1). A new or changed record counts beside it.
  - It never reaches further than the item looks. Under `admit episode same` an answer from another episode is not used, and under `encounter same` none from another visit, as records are not.
  - The provider who gave it can correct it or take it back at any time. Another provider can doubt it, or replace it with a reason. The acts are those of a date entry (P6.7e). Without this, an answer that holds for years could not be put right.
  - The result shows who gave it, when, and until when it holds.
- If it is not certain whether the time has passed, the answer is not used and the question is asked again. *(Judgement)*
- `holds` is part of the item's identity, as `settles` is. So an answer given "for this visit" never grows into one without limit when the plan is changed.
- The caller must give a run every answer on file for the patient, and not only those of this visit.

This settles SPEC R-FIX-4 point e for every item. Two more points were left to this review:

- **R-FLEX-4 A later record that differs from the answer (point h).** By default the provider is asked again, and the question shows the new record and the earlier answer. The new answer covers both. Where the plan says `use latest`, a record dated after the day of the answer takes its place without a question, because the plan said that later records count. `use latest only when …` does so for the pairs it lists. A record dated on or before that day, which the provider was not shown, always leads to the question.
- **R-FLEX-5 Records that may not belong, and two versions of one record (point f).** By default both are put to the provider like any disagreement. A record that only might be admitted is marked with the reason, such as "its visit is not known".

## 4. Diagnoses recorded at a visit (choice 3)

`records` already lets a plan name `epic/VisitDiagnosis`, and a rule forbids its use. The rule goes. But that alone would not help. In the saved test data 53 of 54 visit diagnoses have no clinical status (EUSE section 3.2), and most have no verification status either (EPIC section 2). By R-EUSE-6 each would be unknown.

```
evidence "Asthma coded at a visit"
  …
  records 'epic/VisitDiagnosis' version '0.1'
  established when verificationStatus in { absent, 'confirmed' }
  refuted when verificationStatus = 'refuted'

define "Has asthma": "Asthma on the problem list".value or "Asthma coded at a visit".value
```

- **R-FLEX-6** `absent` may stand in a criterion where a word of the field stands. It matches a field that the source did not send. Without it, a missing field is unknown, as now. A field that was sent and cannot be read is never `absent`. For the overlap check it is one more word, so that check does not change. It works on every field with a list of words, on every record type. The result shows "no status stated, which this plan accepts".
- **R-FLEX-7** A plan may name `epic/VisitDiagnosis`. An item reads only the type that it names, so a plan that names the problem list never uses a visit diagnosis by accident. A visit diagnosis can be a condition that was being ruled out. That is a warning for the clinician who reviews the plan, and no longer a rule.

## 5. Allergies (choice 4)

Example: an author wants to hold cefazolin back from a patient whose reaction to penicillin was severe, and to offer it to one whose only reaction was a mild rash. That cannot be written today: any active entry stops the drug, the reaction is not read, and no condition may look at the check.

### 5.1 The reaction

- **R-FLEX-8** `epic/Allergy` gains `reaction` and `severity`. Both hold a list, with one place for each reaction in the record: the reaction's codes and text, as `valueCodes` and `valueText` hold them, and its severity, `mild`, `moderate` or `severe`. These are FHIR's own fields and words (**Verified** in the R4 definition, 2027-01-01). How often Epic sends them is not known.
- **R-FLEX-9** A test on a field that holds a list starts with `any` or `every`: `any reaction = "Reaction"."Severe"`, `every severity in { 'mild' }`. `reaction` is tested with an `enum`, as `result` is (R-RES-2 to 5). A reaction that no value lists leaves the test unknown, unless the others already decide it. `absent` matches a place with nothing in it, and a record without any reaction counts as one such place. Two criteria on such a field exclude each other when they share no word and at least one says `every`. *(**Verified** on a model, [`plan-defaults-check.mjs`](../records/pathway-language/foundation/plan-defaults-check.mjs): this refuses exactly the pairs that one record could satisfy both of, and a decided test stays decided whatever an unread reaction turns out to be.)*

These work on `evidence` too. So a plan can choose a drug by the reaction with an ordinary fact.

### 5.2 The check

```
allergy "Penicillin reaction that stops cefazolin"
  policy 'allergy-list' version '1'
  records 'epic/Allergy' version '0.1'
  sources 'epic-main'
  substance in "Penicillin allergy codes"
  none known in "No known allergy codes"
  corrections 'epic/current-version' version '1'
  admit episode any, encounter any, kind 'ClinicianDocumented', 'PatientReport'
  established when any reaction in { "Reaction"."Severe", absent }
  refuted when every reaction = "Reaction"."Mild"
  goes on when missing
```

| Question | If the plan says nothing | How the plan changes it |
|---|---|---|
| Which entries stop the drug? | Every active one for a substance on the list that is not refuted, whatever the reaction (R-ALG-3) | `established when` and `refuted when` on the allergy |
| What if nothing is known about this drug? | The drug is held back as unresolved (R-ALG-4) | `goes on when` with the causes |
| May other rules look at the check? | They may (R-ALG-7 is lifted) | `"Name".value` in a `define`, and `known` |
| Is there a check at all? | The plan must say so, either way (R-ALG-1) | `safety none because '<reason>'` |

- **R-FLEX-10** `established when` and `refuted when` are optional on `allergy`, and are written together or not at all. Established means "stops the drug". A line that does not name `clinicalStatus` counts active entries only, and one that does not name `verificationStatus` leaves out refuted entries. One entry that stops the drug is enough, also beside entries that do not. An entry that is neither leaves the check unknown.
- **R-FLEX-11** `goes on when` lists the causes for which the plan offers the drug although the check has no answer: `missing`, `inadmissible`, `indeterminate`, `conflicting`, `invalid`, `gap` for a read that failed or is incomplete, and `undisclosed` for a record that is withheld (section 8.5). Nothing is listed by default. The result never says that the allergy was checked. It says what is not known: "The allergy list could not be read. This plan goes on without it." A plan for an emergency may need that. An open question stays open.
- **R-FLEX-12** An `allergy` may be read with `.value` in a `define`, and named by `known`. It is true when it stops the drug.
- **R-FLEX-13** `safety none because '<reason>'` is allowed on any recommendation. For a medication the result says "This plan does not check allergies for this drug", with the reason as the author's words. Leaving `safety` out stays an error, because the author may have forgotten it.
- Before a plan is published, the clinician confirms each item with `goes on when` or `safety none because`, on the list of rules that act on something not known (REVIEW 8.1).

On 2026-12-27 the owner made the check compulsory (Q2 and Q3). By the principle of section 1 it is now the default. The owner was told so on 2027-01-01.

## 6. Routes and doses (choice 5)

Example: terbutaline is given under the skin (uterine surgery plan, line 519). The language knows only by mouth, into a vein and into a muscle.

- **R-FLEX-14** `route '<words>'` takes any words. A dose unit is any UCUM unit, written as text, such as `'mg'`, `'mg/kg'` or `'{puff}'`. Lengths of time in `frequency` and `duration` may be from `seconds` to `years`, because nothing is worked out from them. Two ends of a range have the same unit.
- **R-FLEX-15** `dose`, `frequency` and `duration` may each be `as written '<text>'`. The prescriber sees the text as the author's words. So a regimen that the structured forms cannot hold can always be stated, such as a loading dose and then another dose "every 4 hours until delivery" (GBS:25 and 26).
- What the closed lists were good for is kept in another way: the compiler prints every route, unit and `as written` text of the plan once, so that a reviewer sees a misspelling. It does not refuse one. *(Judgement: both `mg` and `Mg` are real UCUM units, so a list would not catch the dangerous mistake.)*
- Nothing multiplies a dose by a weight. `20 'mg/kg'` is shown as that, and the result says that it is not worked out for the patient.

A route is words and not a value of an `enum`, because no rule reads it (R-MED-5). If orders are ever sent to another system, an `enum` with codes can take its place.

## 7. Sentences that name pregnancy (choice 6)

- **R-FLEX-16** No message, label or sentence of the language, the engine or the clinician's view names a condition, a drug or a life event. Where a name is needed, it is the plan's own, such as the name of its `period` or `reading`.

| Rule | Was | Is |
|---|---|---|
| R-EUSE-3 | "Records from any time count, including earlier pregnancies." | "Records from any time count." |
| R-AT-4, R-PDATE-10 | "before this pregnancy's dating starts" | "before <name of the reading> starts" |
| R-AT-6, R-WHY-9 | "counted from this pregnancy's dating, also after birth" | "counted from the same start as <name of the reading>, also after that has ended" |

The texts are changed in those documents. No card is needed: P6.7i and P6.7n already change the built sentences, and P6.7n now has the test for this rule.

## 8. How a pregnancy ended (choice 7)

- **R-FLEX-17** How a pregnancy ended becomes a field of `epic/PregnancyEnd`, `outcome`, with codes and text as Epic states them. A plan reads it with an `enum`, like any result in words. If no item of the plan names it, it is not read and not shown.

### 8.1 Who may see it

**Decided by the owner on 2027-01-01.** On who may see it: "I would say let's go with the industry standard." On saving it with the results, keeping it out of technical logs, and letting a clinic restrict it further: "That makes sense."

- **R-FLEX-18** Everyone who treats the patient and may open the patient's chart may see it. Every view is recorded. What the clinic or its record system has marked as restricted stays restricted.
- **R-FLEX-19** It is saved with the results of the care plan. It is never in a technical log, an error message or a measurement. A clinic can restrict it further, or switch it off for every plan. A plan that needs it then gets "not known: this clinic does not allow this field", and never "nothing on file" (section 2, rule 3).

A result can give the outcome away without naming it: a recommendation that is made only after a loss says that there was one. So whatever rests on the field carries a mark, and where a clinic's restriction is on, a service that hides the field hides what carries the mark too, and says that something is withheld. Without a restriction the mark changes nothing that a provider sees.

### 8.2 Is this the industry standard?

Checked on 2027-01-01, in the sources named. In general yes, with one large exception: some states ask for more.

| Part of the reading | What the sources say |
|---|---|
| Everyone who treats the patient may see it | Supported. The "minimum necessary" rule does not apply to disclosures to a provider for treatment ([45 CFR 164.502(b)(2)](https://www.law.cornell.edu/cfr/text/45/164.502)). Inside a clinic, the clinic must name the groups of staff who need access, and to what ([164.514(d)(2)](https://www.law.cornell.edu/cfr/text/45/164.514)). So "may open the chart" is a policy that each clinic writes |
| Every view is recorded | Supported. Systems must "record and examine activity" ([164.312(b)](https://www.law.cornell.edu/cfr/text/45/164.312)). Recording each view is the usual way to meet that. Somebody must also look at the record |
| What is marked stays restricted | Supported. A patient may ask for a restriction. The clinic need not agree, but if it does it is bound, except in an emergency ([164.522(a)](https://www.law.cornell.edu/cfr/text/45/164.522)). Epic has such a mark with "break the glass" for at least one kind of episode ([Epic's table](https://open.epic.com/EHITables/GetTable/EPISODE_2.htm)). No public source was found that says how Epic treats the outcome of a pregnancy |
| A special federal rule for reproductive health | There is none now. A court set most of the rule of 2024 aside in June 2025, for the whole country, and the appeals ended (law firms' summaries: [Quarles](https://www.quarles.com/newsroom/publications/hipaa-reproductive-health-rule-vacated-nationally), [Health Law Diagnosis](https://www.healthlawdiagnosis.com/2025/09/appeals-dropped-of-decision-vacating-hipaa-reproductive-health-privacy-rule-confirming-apparent-end-of-the-rule-and-attestation-requirement/); the page of HHS could not be opened) |

**The exception: states.** These three were found. It is not a full list.

| State | What it asks |
|---|---|
| California | Some businesses that store medical records for others must be able to limit who sees information about abortion and related services, keep it apart from the rest of the record, and close it to people outside the state. Since 1 July 2024 ([Civil Code 56.101](https://california.public.law/codes/civil_code_section_56.101)) |
| Maryland | An information exchange or electronic health network may not pass on certain abortion codes, **not even to a treating provider**, unless the patient consents in writing ([Health-General 4-302.5](https://mgaleg.maryland.gov/mgawebsite/Laws/StatuteText?article=ghg&section=4-302.5); codes in [COMAR 10.11.08.03](https://regs.maryland.gov/us/md/exec/comar/10.11.08.03)) |
| Illinois | Much like California, from 1 July 2027 ([governor's office](https://gov-pritzker-newsroom.prezly.com/gov-pritzker-signs-reproductive-health-records-privacy-act)) |

So the owner's answer holds as the default, and R-FLEX-19 is not an extra: in some states a clinic will need it. The Maryland codes are about terminations and not about miscarriages. A chart does not always tell the two apart, because "abortion" is also the medical word for a miscarriage. So the whole field is treated alike. *(Judgement)*

### 8.3 The privacy questions, and who answers them

The owner, 2027-01-01: "right now this is not production ready at all. Right? So it doesn't need a privacy lawyer yet, but we want to make sure we are building out an application that will be HIPAA compliant and compliant with any additional restrictions." So no lawyer is needed now, and the design must let the stricter state rules of section 8.2 be met. This sorting was made by somebody who is not a lawyer.

**Answered by the owner on 2027-01-01.**

| # | Question | Answer |
|---|---|---|
| 1 | Is the outcome kept when no plan uses it? | No, and that is not a rule about pregnancy. Prism reads and keeps the records of every kind that a care plan asks for, and leaves the rest in Epic: "it's not a call that we need to make at all because the authorship will be asking for it. Not us." ([EPIC](2026-12-31-ppl-epic-full-records-design.md) section 5.1, cards P3.11d and P3.1h) |
| 2 | May a viewer in another state see it, or a result that rests on it? | Yes. Nothing is hidden because of the state that a provider is in. "If we are giving a recommendation and that record is necessary for a given recommendation, then we shouldn't hide it." A clinic can switch on a restriction where a law requires one. The provider is then told that something is withheld |
| 3 | What happens to saved results when the patient asks for a restriction, or the chart is corrected? | Restricted: "we can certainly hide it. But we should be informing the provider". It is hidden at once, in old results too, and one locked copy is kept. The provider is told that information was withheld and that the recommendation, or the lack of one, may be different because of it. Corrected: the old result stays, marked as out of date. Section 8.5 |

A record that a plan asks for is kept whole. So a plan that asks when a pregnancy ended, and not how, leaves the outcome in the encrypted text of that record. Nothing reads or shows it.

**Settled by building the stricter option.** Each can be relaxed later. None can be added easily once data is stored.

| # | Question | What is built |
|---|---|---|
| 4 | Must the outcome be kept apart from the rest of a saved result? | Yes. It is stored apart, and not only hidden on a screen |
| 5 | Is a recommendation that gives the outcome away the same information? | Yes, where a clinic's restriction is on: it is then restricted like the outcome itself. Otherwise it is shown in full (answer 2). The mark of R-FLEX-19 is always there, so that a restriction can be switched on later |
| 6 | Do other rules apply to a minor, or to what a parent may see? | Only people who treat the patient, at a clinic that uses Prism, can open a result. There is no access for patients or parents. A lawyer is asked before either is added |

**Purely legal. They wait until before any real patient data.**

| # | Question |
|---|---|
| 7 | Which state laws apply, by where the clinic, the patient and the viewer are? Is Prism one of the businesses or networks that these laws name? |
| 8 | Who answers a subpoena or another demand for it, and how? |
| 9 | What must each clinic's own access policy and its agreement with Prism say? |

How long a result and its locked copy must be kept, who may open that copy, the exact rules for minors, and whether the notice of section 8.5 itself counts as giving information away, belong to these too. So does this: **where a state's law requires a restriction, the clinic needs it on from its first day.** Somebody must know for each clinic whether that is so, because Prism's default is to show. A lawyer says which clinics, and for which viewers.

### 8.4 For the rebuild of the services

These belong to the services and not to the language. Nothing is changed there now.

- Only a person who may open the patient's chart can open a result of that patient. Today the services check no such thing.
- Every view of a result is recorded, with who, when and which patient, and the clinic can look at that record.
- A record that its source marks as restricted keeps its mark, and so does everything that rests on it.
- A clinic's setting for a marked field: normal, restricted to named groups, closed to other states, or off. The default is normal. Setting up a clinic asks for this setting, and it cannot be skipped, so that a clinic in a state with a stricter law does not start with the default by accident. What is withheld is shown as withheld, also when it is a whole recommendation. So the service knows the state of the clinic and of the viewer.
- Whatever carries the mark is stored apart from the rest of a result, so that it can be closed or restricted by itself.
- Only people who treat the patient, at a clinic that uses Prism, can open a result. That can be another clinic than the one that made it, such as a specialist's.
- Today's clinical snapshots copy whole parts of a chart, whether or not a care plan asks for them. The rebuilt services read and keep only what the care plans ask for (EPIC section 5.1). Before a run they check that the read covers the plan, and read again if it does not.
- A restricted record that a plan asks for is not passed to the engine. The service passes the statement of R-FLEX-23 in its place. It compares the codes only, with `mayAnswer` (P3.11d). A record whose codes cannot be read counts as asked for.
- When a restriction applies to one viewer and not to another, the run uses everything and the result is stored whole. The service shows that viewer the form in which the record is withheld (`forProvider`, P6.25).
- A restriction takes effect at once in every saved result (R-FLEX-28). One locked copy is kept apart, and every opening is recorded with who, when and why.
- No screen, message, export or log builds its own text about what was withheld. They use `forProvider`.
- In an emergency a provider may need to open what is restricted. The law allows for that (section 8.2), and the way to do it is built with the access rules.
- A clinic's setting: the notice names the recommendations, which is the default, or the plan only.
- The outcome is in no log and no error message of any service.
- Not about pregnancy, but for the same rebuild (card P3.15, 2027-01-01): save each record's stored-at time with the snapshot and send it back exactly as saved; never work it out again. A re-import or a migration makes a new snapshot. The engine refuses a snapshot sent again under the same ID with different dates.

### 8.5 When information is withheld

**Decided by the owner on 2027-01-01**, for every kind of record and not only for pregnancy: "the provider needs to be told that that is what happened, because that could have unexpected consequences." And, when a piece of data that exists could change a recommendation and is withheld: "just say there's no recommendation because a specific piece of data was withheld. That might be the thing that makes the most sense."

The result already has a state `Withheld` for a drug that is not offered, for example because of an allergy. So the engine and the language use another word here, `undisclosed`. The provider reads "withheld".

- **R-FLEX-23 Its own state.** When Prism knows that a record exists that a plan asks for, and may not show it, the engine is told so in a statement of its own. It names the patient, the source, the record type and the list of codes that the record may answer (P3.11d). It has no value, date, status, number of records or reason. An item that asks for such a record is unknown with the cause `Undisclosed`. That is never "nothing on file", never "no", and not the same as a failed read. Like a failed read it holds back a "yes" and a "no" from the other records, because those may not be all. No provider's answer covers it and no question is asked about that item, because the read is not complete (section 2, rule 3).
- **R-FLEX-24 The default: no recommendation.** A recommendation that the withheld record could change is not given. The result says that there is none because some information was withheld. Recommendations that it could not change are shown as usual. The same holds for findings.
- **R-FLEX-25 "Could change" looks at every value the record could have, and never at the real one.** The engine is not given the real one. It uses the path rule of SPEC R-FIX-5 (card P6.9): in `false and X`, X could change nothing. A notice that came only when the real value makes a difference would give the value away. So the notice sometimes comes although nothing would have changed. That is intended.
- **R-FLEX-26 A plan can say otherwise.** `undisclosed` is one more cause that `known … false when` and the `goes on when` of an allergy may list. Then the recommendation is given, with the notice that it may be different. Listing `gap` does not cover it, because an author who allowed for a failed read did not think of this. Such an item is on the list that a clinician confirms before publication.
- **R-FLEX-27 The provider is always told.** This holds for every reason for which a record is withheld, and no plan and no clinic can switch it off (section 2, rule 7). The result names the recommendations that could be different. What the provider reads does not say what was withheld, which item asked for it, its kind, its source, its date or why. The full result holds the item, for those who may see it.

| Case | The provider reads |
|---|---|
| The default | "No recommendation is given here, because some information was withheld. With it there might be one." |
| The plan goes on | "Some information was withheld. This recommendation might be different with it." |
| It could change nothing here | "Some information that this plan asks for was withheld. It could not change any recommendation shown here." |

The provider can then talk with the patient, who may choose to share it. *(The wording is a judgement, for a clinician to read.)*

**A question for the author of each plan.** The clinician review asks it with the others (REVIEW R-Q-8): "If something this plan asks for is withheld, and it could change a recommendation, should the plan give no recommendation, or give it with a notice that it may be different?" The author can answer for each recommendation. With no answer the default stands, and nothing is blocked.

**Saved results.** *(Question 3 of section 8.3.)*

- **R-FLEX-28** When a patient's restriction is agreed, it holds at once for old results too. The withheld record, every item that asks for it, and every finding and recommendation that rests on such an item are replaced by the notice. One locked copy keeps what the provider saw. Opening it is recorded. This may hide a recommendation that the record did not decide, because showing that one could give the record away. The plan can be run again for a recommendation that holds today.
- A corrected chart is another case. The old result stays and is marked as out of date.

**The notice cannot always keep the secret.** This is a limit and not something left to build:

- A plan about one subject gives the subject away by its name. "Some information was withheld" on a plan for care after a pregnancy loss says much.
- A recommendation that depends on one thing gives that thing away to anyone who knows the plan, and plans can be read by those who use them.
- A notice says that a matching record exists. The codes of a withheld record are compared with what the plan asks for, because otherwise one restricted record would stop every plan. Its value, date and status are not looked at.
- Somebody who saw an earlier result can compare.

What lessens it: the notice says as little as the table above, and a clinic can choose that it names the plan and not the recommendations. Then no recommendation of that plan is shown, because those left out would point to the ones affected. Showing the notice to every patient would hide more, but then it would tell the provider nothing, so it was not chosen. Whether the notice itself counts as giving information away is a legal question (section 8.3).

**Prism can only tell what it knows.** If Epic leaves a restricted record out without a word, the read looks complete and the plan sees nothing on file. Card P3.1f looks at whether Epic says so. If it does not, no design of ours can give the notice.

A field that a clinic has switched off for every plan (R-FLEX-19) says nothing about one patient. It keeps its own sentence, which names the field. A recommendation that it could change is not given by default either.

## 9. Records that disagree (choice 8)

**Decided by the owner on 2027-01-01**, asked whether a plan may leave a disagreement unasked: "my answer to that would be it depends. Right. And the care plan should specify that. [...] there shouldn't be just a complete uh broad rule that says that providers have to settle disagreements."

This replaces the answer of 2026-12-29, by which only the provider could settle a disagreement, and always had to be asked. That is now what happens when the plan says nothing. *(My reading: the answer is about how a disagreement is settled, and not only about whether a question is put. So a plan may also settle one itself.)*

Two examples. Two old notes disagree about a family history that the plan only mentions in passing: no question is worth the provider's time. Or one note of a severe reaction should be enough, whatever the other notes say.

```
evidence "Family history of diabetes"
  …
  disagreement not asked

evidence "Severe reaction to penicillin"
  …
  use any established
```

- **R-FLEX-20** `use any established` is a further choice of `use` on `evidence`. One record that certainly belongs and says yes makes the fact "yes", whatever the others say, also beside one that cannot be read. With no such record the others are judged as under `use agreed`. `use any refuted` is the same for "no". A provider's answer counts as one more record. Readings and events have no yes or no, so there it is an error.
- **R-FLEX-21** `disagreement` is an optional clause on `evidence`, `reading`, `event` and `allergy`, and on `period` for its start:

| The plan writes | When the records disagree |
|---|---|
| Nothing, on a `period`, for starts that differ *(owner, 2027-01-02)* | As `disagreement asked where it matters` |
| Nothing anywhere else, or `disagreement asked always` | The provider is asked, also when the answer would change nothing for this patient |
| `disagreement asked where it matters` | The provider is asked only when the answer could change something, as for every other question (SPEC R-FIX-6) |
| `disagreement not asked` | No question. The fact stays not known |

  **The exception for the start of a timeframe.** The owner approved it for pregnancy dates: with due dates of 14 and 20 April, "from 38 weeks" is no on 2 January by either, so nobody is asked; on 2 April the dates give different answers, and the provider is. The language knows no pregnancy, so the exception holds for the start of any named timeframe, wherever it is used. It covers records of one event and `starts` lines that differ ([AGE](2027-01-02-ppl-timeframe-age-design.md) R-PREG-19, with the timeframes for which an author should write `asked always`). The end of a timeframe, and an event used for anything else, keep the default of the other row.

- **R-FLEX-22** `known … false when` may list `conflicting`. So a plan that leaves a disagreement open can also say what to do then. This lifts a part of IMPROVE R-KNOWN-3. With the default, the question is still asked and stays open beside the recommendation, as IMPROVE R-KNOWN-6 has it for a missing fact.
- What no plan changes, by section 2: the records that disagree are always shown, with what the plan did about them. "These records disagree. This plan does not ask about it", or "One record says yes, and this plan takes that as enough", with the others listed. A disagreement that the plan leaves open is never a "no" by itself. A read that failed still holds a "yes" back (section 10.1).
- `disagreement not asked` together with an `ask` that lists `conflicting` is an error, because the plan would contradict itself.
- While `disagreement not asked` leaves a fact open, no other question is asked about its value, because no answer could settle it. A question for a missing date is still asked when the date could end the disagreement.
- Before a plan is published, the clinician confirms each item that settles or leaves a disagreement without the provider. They join the list of REVIEW section 8.2. A `known` that lists `conflicting` is on the list of 8.1, as every `known` is.

Not taken: a clause for each of the three kinds of disagreement. `use latest only when …`, `use any …` and the criteria of the item already cover the cases found.

## 10. The rest of the language

Read: the designs and cards, and the built code on `feat/ppl-phase2-decisions` and `feat/ppl-phase3-cases`. **The built code has no rule about a condition.** Two built messages name a pregnancy, and P6.7n rewords them. No card is written for this section and no built code changes. Each row is a proposal, and its words are only an idea.

### 10.1 Rules that still decide for every plan

Rows marked † change something that the owner decided earlier.

| Rule | Proposed default | How a plan would change it |
|---|---|---|
| Readings that differ at one time (R-READ-4) | Ask the provider | `use highest` or `use lowest` |
| No source or kind of record comes before another (DIS section 8) | All count alike | `use source 'a' before 'b'`, and the same for kinds |
| A question is asked only where it matters (R-FIX-6) | As now | `ask always` |
| `known` may not list an unreadable record or a failed read † (R-KNOWN-3, R-HIST-5) | The plan waits | All causes may be listed, `gap` among them, as in R-FLEX-11. The result says which it was |
| A step whose condition is unknown never opens (R-SHAPE-12) | As now | No new words: `known` in the condition |
| A "yes" does not count while the read is incomplete (SPEC, "Kept on purpose") | It waits | `yes stands when incomplete`. The result says that the read was incomplete |
| A second choice never comes back when the first is stopped by an allergy † (R-OVR-4) | Nothing is offered | A relation of its own, `instead of "X" when stopped` |
| A recommendation already given is not given again (R-SHAPE-37) | Once | `again when`, which is designed, and `given when` for what counts as given |
| A record dated after the run leaves the item unknown (R-TIME-6, R-EVT-6) | As now | `accepts later dates`, for a planned event: designed on 2027-01-02 (VOCAB R-EVT-9), no card yet. A `period` has it already |
| A record with a date and no time, under a limit in hours (R-AGE-3) | The provider is asked for the time where it could change the result | `missing time asked always`, or `not asked`: decided on 2027-01-02 (TIME R-AGE-6), no card yet |
| A code that is not on the list does not match, also when the record's text names the condition (P3.11a) | No match | `texts` on a value set, as an `enum` has them |
| Earlier episodes never give a "no", and one "yes" is enough (R-HIST-4, R-HIST-5) | As now | `refuted when every earlier one is refuted` |
| A unit must be the plan's own, character for character (R-READ-2, R-EUSE-15) | Unknown | A conversion that the plan writes in `definitions`, with its numbers |
| `<0.5`, and a number sent as text, cannot be read (R-EPIC-22, R-EPIC-23) | Ask the provider | `texts` of an `enum`, or a clause that says how such a text counts |
| The strength must be a quotation from the source (R-STR-1) | An error | `strength '<words>' in the author's words`, shown as that |
| Only a clinician, or a clinician with the patient, reviews (R-DEC-1) | Clinician | `review '<words>'` for any role |

### 10.2 Things that cannot be written yet

These are gaps and not rules, but an author meets them as a wall all the same. Until they exist, a plan can use a fact that the provider answers, or `as written` in a medication.

| Missing | Example |
|---|---|
| Any action but `education`, and `medication` once P6.21 is built | Order a test, refer, schedule |
| Counting, and a time between two records | "Two occasions at least 4 hours apart" (CHTN:14) |
| Comparing two readings | A rise since the last visit |
| Arithmetic † (Q5 allowed two sums) | A dose by weight with a maximum (GBS:41) |
| Changing a treatment in steps | "Increase by 100-200 mg increments every 2-3 days" (CHTN:151) |
| Calendar months and years in a limit (R-LIM-4) | Within the last 12 months |
| Urgency of a finding. It can only be `undecided` | Same day |
| `restate`, `any of`, `all of` | Put off on 2026-12-30 |
| Files shared by several plans | Asked for by the owner on 2027-01-01: [FILES](2027-01-01-ppl-shared-files-design.md), definitions first |

**Judgement on the order:** actions and counting first.

### 10.3 Checked and left alone

- Already the plan's: age limits, timeframes, which record counts by date, trimester and term, when a missing fact counts as "not known", which answers exist and what they mean.
- Not clinical: how names and texts are written, the sizes of a program, required clauses (the plan must say it, but may say anything), identity, the corrections rule of each source, and who settles a date that two providers gave (P6.7e).
- About approval and not about the language: what a clinician confirms, source lines for each rule, what blocks publication. The owner decided these on 2026-12-31.

## 11. Decisions by the owner

1. *Approved on 2027-01-01: "Yes".* **Do the seven rules of section 2 stay fixed for every plan?** Recommended: yes.
2. *Decided on 2027-01-01: "it depends", and "the care plan should specify that".* **May a plan say "leave this disagreement unknown and do not ask"?** Section 9.
3. *Decided on 2027-01-01: the industry standard; saved with the results, in no technical log, and a clinic can restrict it further.* **Who may see how a pregnancy ended?** Sections 8.1 to 8.3.
4. *Decided on 2027-01-01: no recommendation that it could change, unless the plan says otherwise, and the provider is always told.* **What happens when information is withheld?** Section 8.5.

Section 10.1 needs no answer now. A row becomes a card when a plan needs it, or sooner if the owner says so.

## 12. Cards

| Card | Delivers | Needs |
|---|---|---|
| [P6.18](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.18.md) | `holds`, and a later record that differs (R-FLEX-2 to 4) | P6.7c, P6.7e, P6.7i, P6.7j, P6.7p, P6.7x |
| [P6.19](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.19.md) | `absent`, and visit diagnoses in a plan (R-FLEX-6, 7) | P6.7m |
| [P6.20](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.20.md) | `any` and `every`, and the reaction of an allergy (R-FLEX-8, 9) | P6.7t, P6.19 |
| [P6.21](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.21.md) | `action medication`, with the plan's own routes, units and words (R-FLEX-14, 15) | P3.0b, P6.8 |
| [P6.22](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.22.md) | The allergy check as a default (R-FLEX-10 to 13) | P6.11, P6.16, P6.20, P6.21 |
| [P6.23](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.23.md) | How a pregnancy ended (R-FLEX-17 to 19) | P3.1g, P6.7t |
| [P6.24](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.24.md) | The plan decides about a disagreement (R-FLEX-20 to 22) | P6.7c, P6.7k, P6.7o, P6.7x, P6.11, P6.16 |
| [P6.25](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.25.md) | Information that is withheld, in the library (R-FLEX-23 to 28) | P3.11d, P6.9, P6.10, P6.11, P6.16, P6.24 |
| P3.11b and P3.1e, changed | The fields `reaction` and `severity` | As before |
| P6.5, P6.7 and P6.7n, changed | R-FLEX-5 (point f), where points e and h went, and the test of R-FLEX-16 | As before |

P6.21 and P6.22 are the first cards for medications. VOCAB section 7 was approved on 2026-12-27 and had none.

## 13. Checks made

- **Verified:** the model of section 5.1, for every pair of tests against every list of up to three reactions.
- **Verified:** the two FHIR fields and their words, in the published R4 definition.
- **Not verified:** the new words have not been through a parser. Each card stops if the grammar would read a program of today in two ways. Whether Epic fills `reaction` is not known.
- **Verified:** the regulations and the two state codes of section 8.2 were read on the pages linked there. The Illinois act was read only in the governor's summary, and the court ruling only in law firms' summaries.
- No clinician and no lawyer has read this.
