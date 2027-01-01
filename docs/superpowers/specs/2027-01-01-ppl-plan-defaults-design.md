# Every clinical choice is a default that a care plan can change

Date: 2027-01-01. Status: **the principle is the owner's (section 1). Sections 3 to 8 apply it to choices 2 to 7 of the review of fixed choices, and have cards. The list of what stays fixed (section 2) was approved by the owner the same day. Two things wait for the owner: leaving a disagreement unasked (section 9), and who may see how a pregnancy ended (section 8). Nothing is built.** Branch `docs/ppl-plan-defaults`, on top of `docs/ppl-results-in-words` at 40e92102. Short name: FLEX. Rules: R-FLEX.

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
| 7 | How a pregnancy ended | Not read and not shown | An item that names the field. **Waits for the owner** | 8 |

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
- **R-FLEX-11** `goes on when` lists the causes for which the plan offers the drug although the check has no answer: `missing`, `inadmissible`, `indeterminate`, `conflicting`, `invalid`, and `gap` for a read that failed or is incomplete. Nothing is listed by default. The result never says that the allergy was checked. It says what is not known: "The allergy list could not be read. This plan goes on without it." A plan for an emergency may need that. An open question stays open.
- **R-FLEX-12** An `allergy` may be read with `.value` in a `define`, and named by `known`. It is true when it stops the drug.
- **R-FLEX-13** `safety none because '<reason>'` is allowed on any recommendation. For a medication the result says "This plan does not check allergies for this drug", with the reason as the author's words. Leaving `safety` out stays an error, because the author may have forgotten it.
- Before a plan is published, the clinician confirms each item with `goes on when` or `safety none because`, on the list of rules that act on something not known (REVIEW 8.1).

On 2026-12-27 the owner made the check compulsory (Q2 and Q3). By the principle of section 1 it is now the default. The owner is told so with the decisions of section 10.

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

**Who may see it is a privacy question and is not settled here.** A loss or a termination is among the most sensitive facts in a chart. Card P6.23 waits for the owner's answers:

1. When a plan uses it, may the result show it, and to whom: the provider running the plan, or everyone who can open the patient?
2. May it be stored in the result of a run, and in logs, or only shown?
3. Should a clinic be able to switch it off for every plan, for example because of the law where it works?

## 9. The rest of the language

Read: the designs and cards, and the built code on `feat/ppl-phase2-decisions` and `feat/ppl-phase3-cases`. **The built code has no rule about a condition.** Two built messages name a pregnancy, and P6.7n rewords them. No card is written for this section and no built code changes. Each row is a proposal, and its words are only an idea.

### 9.1 Rules that still decide for every plan

Rows marked † change something that the owner decided earlier.

| Rule | Proposed default | How a plan would change it |
|---|---|---|
| **A disagreement is always asked, also when it changes nothing † (R-FIX-4, P6.11)** | Ask, as now | `no question when conflicting`: the fact stays unknown, and the disagreement is still shown |
| Nothing but a date can settle a disagreement (DIS section 9) | Ask the provider | `use any established`: one record that says yes is enough, whatever the others say. Also `use any refuted` |
| No source or kind of record comes before another (DIS section 8) | All count alike | `use source 'a' before 'b'`, and the same for kinds |
| A question is asked only where it matters (R-FIX-6) | As now | `ask always` |
| `known` may not list a disagreement, an unreadable record or a failed read † (R-KNOWN-3, R-HIST-5) | The plan waits | All causes may be listed, `gap` among them, as in R-FLEX-11. The result says which it was |
| A step whose condition is unknown never opens (R-SHAPE-12) | As now | No new words: `known` in the condition |
| A "yes" does not count while the read is incomplete (SPEC, "Kept on purpose") | It waits | `yes stands when incomplete`. The result says that the read was incomplete |
| A second choice never comes back when the first is stopped by an allergy † (R-OVR-4) | Nothing is offered | A relation of its own, `instead of "X" when stopped` |
| A recommendation already given is not given again (R-SHAPE-37) | Once | `again when`, which is designed, and `given when` for what counts as given |
| A record dated after the run leaves the item unknown (R-TIME-6, R-EVT-6) | As now | `accepts later dates`, for a planned event. A `period` has it already |
| A code that is not on the list does not match, also when the record's text names the condition (P3.11a) | No match | `texts` on a value set, as an `enum` has them |
| Earlier episodes never give a "no", and one "yes" is enough (R-HIST-4, R-HIST-5) | As now | `refuted when every earlier one is refuted` |
| A unit must be the plan's own, character for character (R-READ-2, R-EUSE-15) | Unknown | A conversion that the plan writes in `definitions`, with its numbers |
| `<0.5`, and a number sent as text, cannot be read (R-EPIC-22, R-EPIC-23) | Ask the provider | `texts` of an `enum`, or a clause that says how such a text counts |
| The strength must be a quotation from the source (R-STR-1) | An error | `strength '<words>' in the author's words`, shown as that |
| Only a clinician, or a clinician with the patient, reviews (R-DEC-1) | Clinician | `review '<words>'` for any role |

### 9.2 Things that cannot be written yet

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
| `restate`, `any of`, `all of`, and packs shared by several plans | Put off on 2026-12-30 |

**Judgement on the order:** actions and counting first.

### 9.3 Checked and left alone

- Already the plan's: age limits, timeframes, which record counts by date, trimester and term, when a missing fact counts as "not known", which answers exist and what they mean.
- Not clinical: how names and texts are written, the sizes of a program, required clauses (the plan must say it, but may say anything), identity, the corrections rule of each source, and who settles a date that two providers gave (P6.7e).
- About approval and not about the language: what a clinician confirms, source lines for each rule, what blocks publication. The owner decided these on 2026-12-31.

## 10. Decisions for the owner

1. *Approved on 2027-01-01: "Yes".* **Do the seven rules of section 2 stay fixed for every plan?** Recommended: yes.
2. **May a plan say "leave this disagreement unknown and do not ask"?** On 2026-12-29 the owner said that a disagreement "should be resolved no matter what". Recommended: yes, as something a plan must write. Asking stays the default, and the disagreement is always shown. Example: two old notes disagree about a family history that the plan only mentions in passing.
3. **Who may see how a pregnancy ended?** The three questions of section 8. No recommendation: it is a privacy choice.

Section 9.1 needs no other answer now. A row becomes a card when a plan needs it, or sooner if the owner says so.

## 11. Cards

| Card | Delivers | Needs |
|---|---|---|
| [P6.18](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.18.md) | `holds`, and a later record that differs (R-FLEX-2 to 4) | P6.7c, P6.7e, P6.7i, P6.7j, P6.7p, P6.7x |
| [P6.19](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.19.md) | `absent`, and visit diagnoses in a plan (R-FLEX-6, 7) | P6.7m |
| [P6.20](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.20.md) | `any` and `every`, and the reaction of an allergy (R-FLEX-8, 9) | P6.7t, P6.19 |
| [P6.21](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.21.md) | `action medication`, with the plan's own routes, units and words (R-FLEX-14, 15) | P3.0b, P6.8 |
| [P6.22](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.22.md) | The allergy check as a default (R-FLEX-10 to 13) | P6.11, P6.16, P6.20, P6.21 |
| [P6.23](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.23.md) | How a pregnancy ended (R-FLEX-17). **Waits for decision 3** | P3.1g, P6.7t |
| P3.11b and P3.1e, changed | The fields `reaction` and `severity` | As before |
| P6.5, P6.7 and P6.7n, changed | R-FLEX-5 (point f), where points e and h went, and the test of R-FLEX-16 | As before |

P6.21 and P6.22 are the first cards for medications. VOCAB section 7 was approved on 2026-12-27 and had none.

## 12. Checks made

- **Verified:** the model of section 5.1, for every pair of tests against every list of up to three reactions.
- **Verified:** the two FHIR fields and their words, in the published R4 definition.
- **Not verified:** the new words have not been through a parser. Each card stops if the grammar would read a program of today in two ways. Whether Epic fills `reaction` is not known.
- No clinician has read this.
