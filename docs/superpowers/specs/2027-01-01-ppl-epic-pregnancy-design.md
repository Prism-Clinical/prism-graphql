# Which pregnancy an Epic record belongs to

Date: 2027-01-01. Status: **proposed. Waits for the owner's approval; nothing is built and no card is written.** Branch `docs/ppl-epic-pregnancy`, on top of `docs/ppl-epic-use` at d5b858ca. Short name: PREG. Rules: R-PREG.

**Verified** means run or read for this design. **Documented** means Epic's own published description says so, and nobody has seen it in data. **Judgement** means my view. Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md); EPIC is the [full Epic records design](2026-12-31-ppl-epic-full-records-design.md), EUSE the [use of Epic records](2027-01-01-ppl-epic-use-design.md). All patients are invented. Nothing here is clinical advice.

## 1. Summary

- A care plan about a pregnancy must not count a culture from the last one. Today every Epic record gives "unknown" under `admit episode same`, because it names no pregnancy.
- **Epic knows more than EPIC section 9 assumed.** Its documentation describes a record for each pregnancy, and due dates and births that name theirs. A lab result names only its visit, and the visit may name a pregnancy.
- **The proposal in one sentence:** Prism works out the first day and the end of each pregnancy on file, the record's own date decides which one it falls in, and the provider is asked when that is not certain.
- Nothing is written into the record, no date is invented, and no new word is needed in the language. `episode same` and `episode earlier` start to work on Epic records.
- **None of it has been tried on data.** Epic's test patients have no pregnancies (section 9).

Six decisions are for the owner (section 10). None waits for a clinician. Three points that are really clinical are marked in section 8, each with a safe choice meanwhile.

## 2. What it does for one patient

The plan runs on 2027-01-01. Her due date is 2027-04-20, so the pregnancy's first day is 2026-07-14, and she is 24 weeks 3 days. Epic's entry for this pregnancy was opened at her first visit, on 2026-09-08. An earlier pregnancy ended with a birth on 2024-03-10, at 39 weeks 0 days, so its first day was 2023-06-11.

| Date of the culture | `episode same` | `episode earlier` | Why |
|---|---|---|---|
| 2026-12-10 | Counts | Set aside | In this pregnancy |
| 2026-08-20 | Counts | Set aside | In this pregnancy, though before Epic's entry was opened |
| 2025-05-06 | Set aside | Set aside | Between the two |
| 2024-04-20 | Set aside | Set aside | After the earlier birth |
| 2024-02-12 | Set aside | Counts | In the earlier pregnancy |
| `2026-07` | In doubt | Set aside | The month began before the first day |
| `2024` | Set aside | In doubt | The year holds the birth |
| None | In doubt | In doubt | Any day is possible |

**Verified** by [`epic-pregnancy-check.mjs`](../records/pathway-language/foundation/epic-pregnancy-check.mjs). "In doubt" goes to the provider only if it could change this patient's result (section 6).

## 3. What Epic sends

Read on 2027-01-01 in Epic's published API descriptions and in the list of abilities of its public test system (version November 2026).

| Record | What it says about a pregnancy | Status |
|---|---|---|
| Episode of care (`EpisodeOfCare`) | One for each pregnancy, also for earlier ones entered as history. Status active, finished or cancelled (deleted). A start date, and an end date once it is closed | Documented. Searching needs a type code that differs from clinic to clinic. Epic's example shows history entries under another type name, so there may be two codes |
| Due date (`Observation`, obstetrics) | Names its pregnancy in `focus`. Several can exist, by last period, ultrasound and so on. The one the clinic chose as the main one points to all the others in `derivedFrom` | Documented |
| Birth or other end (`Observation`, obstetrics) | Names its pregnancy in `focus`. Has the date, which may be only a year or month, and can have the gestational age in days | Documented |
| Visit (`Encounter`) | `episodeOfCare`: "the episode associated with the encounter". None, one or several | Documented |
| Lab result, vital sign | Names a visit. For a lab it is the visit of the **order**. No pregnancy | Documented |
| Problem-list entry | Neither a visit nor a pregnancy in the description | Documented |
| Pregnancy status from outside records | Pregnant or not on a date. No pregnancy named | Documented |

Two things follow.

- **Epic's start date is not the start of the pregnancy.** Epic describes it as the date the episode was initiated. The culture of 20 August above would fall outside if it were used.
- **A link from a visit is made by people or by local set-up.** Epic says visits "can be linked". An emergency visit or an outside lab may well not be. A missing link therefore says nothing.

## 4. How a record is placed

### 4.1 What decides

| Option | For | Against |
|---|---|---|
| A. The visit's link to a pregnancy | Epic's own statement | Often missing, and not there at all for problems. A lab ordered before the pregnancy and taken during it has the wrong visit |
| B. The record's date | Every dated record can be placed. Easy to explain | A wrong due date moves the first day, and nothing would show it |
| **C. The date decides, and a visit's link that contradicts it puts the record in doubt** (recommended) | As B, and it catches a wrong due date, a wrong link or a wrong date | Visits must be read too |
| D. The author writes an age limit, such as `current within 40 weeks` | Works with EUSE alone | Wrong at both ends: at 10 weeks it still takes 30 weeks from before the pregnancy |
| E. The provider places every record | No rule to get wrong | Dozens of questions for each patient |

### 4.2 Where it is worked out

| Option | For | Against |
|---|---|---|
| A. The Epic service writes the pregnancy into each record | The engine does not change | Puts something into a record that Epic did not say (R-EPIC-18). A new due date would rewrite many records, and nobody could see why one moved |
| **B. The service gives the run a list of pregnancies, and the engine places the records** (recommended; my call) | One place, printed with the result, worked out again in each run | The run context gains a list |
| C. A new clause for authors | Each item could differ | A new word for what `episode same` already means |

- **R-PREG-1** The run context has a list of episodes in place of the one date `episodeStarted` (TIME R-HIST-3). Each has its identity, its first day and its end. A first day or an end may be a date, or a first and last possible day. An end may also be "none yet". The engine is not told that they are pregnancies. It holds no rule and no number about pregnancy.
- **R-PREG-2** A record that names its episode is used as it says. A record that names none is placed by its `observed` date and this list. The record itself does not change. `recorded` and `storedAt` are never used for it (SPEC R-REC-6).
- **R-PREG-3** With no list, everything works as today. So every existing program and test keeps its result.
- **R-PREG-4** Under `episode same` a record counts from the first day of the run's pregnancy on, and up to the day before the next pregnancy's first day if there is one.
- **R-PREG-5** Under `episode earlier` a record counts if it falls in an earlier pregnancy, from its first day to its end, both included. One between pregnancies is set aside as "not in a pregnancy on file". The rules of TIME section 4 then apply to each pregnancy by itself. This also closes the gap named there, where a culture from an ordinary visit between two pregnancies would have counted.
- **R-PREG-6** A date that is missing, or only a year or month, is tried on every day it could be, and so are the possible first days and ends. If every one gives the same outcome for the item, that is the outcome (VOCAB R-TIME-8, DATES R-PDATE-5, now also for `episode same`). Otherwise the record is in doubt (section 6).
- **R-PREG-7** A visit contradicts the date when it is linked to one or more pregnancies and the record's date is certainly outside all of them, counted as in R-PREG-4. The record is then in doubt, with the reason "its visit belongs to another pregnancy". A visit with no link contradicts nothing. The price is a needless question now and then, as for a lab ordered at a visit after one birth and taken in the next pregnancy.

## 5. The first day and the end

### 5.1 The first day

| Option | For | Against |
|---|---|---|
| A. Epic's start date | Always there | Weeks too late |
| B. The first day of the last period | The usual meaning | Often unknown, and replaced when an ultrasound moves the due date |
| **C. 40 weeks before the main due date** (recommended) | It is day 0 of the gestational age that the care plan shows, so the two can never differ. ACOG defines the due date as 280 days after that day | The first two weeks are before conception (section 8) |

- **R-PREG-8** The first day is the main due date less 280 days. For a pregnancy that has ended and has a recorded gestational age, it is the end less that age. The Epic service works it out, and the result prints the first day and what it came from. *(The 280 days is the definition of a due date, not a limit that a plan may choose. TIME R-DUE-1 writes the same 40 weeks in the plan.)*
- **R-PREG-9** With no due date, the first day is not known, but it was no later than the day Epic's entry was opened. So records from that day on count, older ones are in doubt, and anything up to the end of an earlier pregnancy is certainly not in this one. *(Judgement: it takes for granted that nobody opens an entry before the pregnancy.)*

### 5.2 Which due date

| Option | For | Against |
|---|---|---|
| **A. The one the clinic marked as the main one in Epic** (recommended) | The clinic has already settled it. No second question | Rests on a mark that nobody has seen in data |
| B. Ask the provider whenever two due dates differ | Nothing taken for granted | Differing due dates are normal after an ultrasound, so it would ask about most patients |

- **R-PREG-10** The main due date is used for the first day and for the gestational age. The others are shown beside it. If there are several and none is marked, the provider is asked. One that is there alone is used.
- **R-PREG-11** One due date for one run. If a provider supplies or changes it (TIME R-DUE-4), the first day is worked out again from it. A new due date in Epic does the same at the next run. The result shows which records moved in or out because of it.

### 5.3 The end

| Option | For | Against |
|---|---|---|
| A. The birth, for everything | Simple | A plan for the weeks after birth could not see that care |
| B. A number of weeks after birth | Matches how clinics speak | The number is clinical, and it cuts off at one day |
| **C. For "this pregnancy", no end until the next one starts. For "an earlier pregnancy", the birth** (recommended) | No number. Each use errs on the careful side | The same record after a birth counts for one and not the other |

- **R-PREG-12** The end is the date of the birth or other outcome. If Epic has none, the day the entry was closed is the last possible end, and the first day is the earliest possible one. If it was never closed either, every later day is possible until the next pregnancy's first day.
- A finding made after an earlier birth, such as preeclampsia five days later, is not counted by `episode earlier`. That gives "unknown", never "no". For a diagnosis whose code is itself about pregnancy, the author writes `episode any`.
- A plan for the time after birth limits itself with `current within` or a limit since the birth, as it must today.

## 6. The run's pregnancy, and records in doubt

### 6.1 Which pregnancy the run is about

An Epic entry can stay open for years when nobody closes it. So "the open one" is not proof.

| Option | For | Against |
|---|---|---|
| A. Always the open one | No question | An old entry left open would make every record since then "this pregnancy" |
| B. The provider confirms at every run | Safest | A click that nearly always says yes |
| **C. Prism takes it when only one is possible, and otherwise the provider picks** (recommended) | Rarely asks, and asks in the cases that go wrong | One more rule |

- **R-PREG-13** Prism takes a pregnancy by itself only if it is the one pregnancy that is open with no end on record, it is the latest, and it has a due date that has not passed. In every other case the provider picks from the list, or says "none of these". The choice holds for that visit. A care plan that uses neither `same` nor `earlier` never asks. The choice is always shown: "This pregnancy: due 20 April 2027".
- So a patient past her due date is asked about, and so is one seen after the birth. A patient with no pregnancy on file is never given one: `same` is then unknown.
- **R-PREG-14** Two pregnancies on file whose days overlap cannot both be right. If one is the run's, the provider picks. A record in the overlap is in doubt.

### 6.2 A record in doubt

| Option | For | Against |
|---|---|---|
| A. Leave it unknown and ask only for the date | Nothing new | A provider who knows it was "in this pregnancy" but not the day cannot say so. Nothing helps when the visit contradicts the date |
| **B. The provider says which pregnancy it belongs to, or gives the date** (recommended) | One answer covers every kind of doubt | A third kind of answer, beside a value and a date |
| C. Count it when it is probably in | Fewest questions | A guess. Against every rule so far |

- **R-PREG-15** The question is asked only if the answer could change this patient's result (SPEC R-FIX-6). It shows the record, its date or "no date", its visit and the pregnancies on file. The answers are: this pregnancy; one of the earlier ones; no pregnancy; or a date. If the doubt comes from a missing due date, that is asked for first.
- **R-PREG-16** The answer is kept beside the record and never in it. It says only which pregnancy, so a clause that needs a date still lacks one. It holds for that version of the record and for every item of the plan that asks the question. Correcting it, doubting it and replacing it follow the rules for supplied dates (P6.7d, P6.7e).

Problems will ask most. In the sandbox check, 53 of 72 problems had no start date. Most questions about a problem suit `episode any`, and then nothing is asked.

## 7. What it needs from Epic, and how it meets the other designs

- **R-PREG-17** Three new record types, each naming its pregnancy as Epic states it: `epic/Pregnancy` (status, opened, closed), `epic/DueDate` (the main one; field `dueDate`) and `epic/PregnancyEnd` (the date, and the gestational age in days). Visits are read for their link only.
- **R-PREG-18** The clinic's type codes for a pregnancy, present and entered as history, are a required setting with no default. If it is missing or a request fails, the read has a gap and `same` and `earlier` are unknown. So they are if a due date names a pregnancy that the list does not have, because the setting is then wrong. An empty and complete read means that no pregnancy is on file.
- **R-PREG-19** A cancelled entry is a deleted one and is left out, with its due dates. A due date of a pregnancy in progress is documented to have the status `preliminary`. For this type that means "current" and not "not final yet", so the doubt of R-EPIC-24 does not apply to it.
- **R-PREG-20** How a pregnancy ended (birth, miscarriage, abortion) is not a field and is never shown by these rules, which need only the date. It does remain in the stored whole record (EPIC decision 1). Who may see it belongs to the access decision that must come before any real record is stored.

| Design | Fit |
|---|---|
| EUSE section 2, `episode any` | Unchanged. A provider's answer now has a pregnancy to belong to (R-EUSE-2) whenever one is known |
| EUSE decision 5, gestational age | Epic is documented to send a due date for a pregnancy in progress, and a gestational age only for one that has ended. So a plan on Epic uses `reaches 40 weeks on dueDate` (TIME section 5), not `advances daily`. `use agreed` is enough, because there is one main due date |
| TIME R-HIST-3 | **Changed:** one start date becomes a list (R-PREG-1) |
| TIME section 4, `earlier` | Kept. The clinician's view can now say "in an earlier pregnancy on file", because the service supplies only pregnancies |
| EPIC R-EPIC-18 and section 9 | The record still names no pregnancy. "Epic's records do not say" holds for labs, vital signs and problems, and not for due dates, births and visits |
| DATES decision 4 | Kept. "In no pregnancy" is not a date, and no gestational age is worked out from it |

## 8. Points that are really clinical

None holds anything up. Each can change later in one place.

1. **Do the two weeks before conception count as the pregnancy?** Meanwhile yes, as gestational age does. This is part of K31 in the [clinician's list](https://claude.ai/artifact/AJE7X98E6Fi2w2pJFB1XbC).
2. **Does care after birth belong to the pregnancy, and for how long?** Meanwhile yes, with no end (TIME section 10, question 2).
3. **Is there a longest length after which a record is surely from before a pregnancy?** It matters for an old pregnancy with no gestational age on file, where every older record is in doubt. Meanwhile there is no such number, and the provider is asked.

## 9. Checks made, and what is untested

- **Verified:** the table in section 2, and that placing a record by first and last possible day never gave a certain answer that trying every day contradicts (20,000 random pairs of a record and a pregnancy). The contradiction rule (R-PREG-7) and overlaps (R-PREG-14) were not modeled.
- **Verified:** Epic's test system lists read and search for episodes of care, and search of visits by episode. No search was made.
- **Untested, because no test patient has a pregnancy:** everything marked Documented in section 3. In particular:
  1. whether the main due date can be told apart by `derivedFrom`;
  2. whether a due date comes as a plain date. If it came as midnight UTC, the clinic's local day would be the day before, and the first day would be one day off;
  3. how many visits are linked to a pregnancy, and how many wrongly;
  4. whether earlier pregnancies entered as history have a date and a gestational age;
  5. whether history entries have a type code of their own;
  6. whether Prism's Epic app is allowed to read episodes and obstetric records.
- These six can be checked on a clinic's own test system with one invented pregnant patient. **That check should come before the service part is built.** The engine part does not depend on it.

## 10. Decisions for the owner

1. **Does the record's date decide, with the visit's link only as a check?** Recommended: yes. Example: a culture taken on 20 August at an urgent-care visit that nobody linked to the pregnancy still counts.
2. **Is the first day 40 weeks before the due date the clinic chose in Epic, and not the day Epic's entry was opened?** Recommended: yes. Example: due 20 April 2027, so a culture from 20 August 2026 counts, though the entry was opened on 8 September.
3. **Does care after a birth count as "this pregnancy", but not as "an earlier pregnancy"?** Recommended: yes. Example: a blood pressure a week after the birth counts for the plan she is on now. Two years later, in her next pregnancy, it does not count as something from an earlier pregnancy.
4. **Does Prism pick the pregnancy only when a single one is possible, and otherwise ask?** Recommended: yes. Example: an entry from 2024 that nobody closed is the only one on file. Its due date has passed, so the provider is asked.
5. **May a provider say which pregnancy a record belongs to, without knowing the date?** Recommended: yes, asked only when it matters. Example: a diagnosis with no date, which the provider knows was made in this pregnancy.
6. **If Epic marks one due date as the main one, is that one used without asking?** Recommended: yes, with the others shown. Example: 14 April by last period and 20 April by ultrasound, and the clinic chose 20 April.

## 11. If approved

Cards, in this order. None is written.

| Card | Delivers | Needs |
|---|---|---|
| P3.1, P3.3, P3.10, changed | The list of episodes in the run and in a case file, in place of `episodeStarted` | As now |
| Placing by date | R-PREG-2 to 7, for `same` and `earlier` | P6.7b, and the slice for earlier episodes |
| The provider places a record | R-PREG-15, 16 | P6.7d, P6.7e |
| Check on a clinic's test system | The six points of section 9 | Access to one |
| Epic pregnancies read | R-PREG-8 to 12 and 17 to 20 | The check; P3.1e, P3.11b |
| The run's pregnancy | R-PREG-13, 14 | Epic pregnancies read |

## Sources

- Epic's API descriptions, read 2027-01-01: [episodes of care](https://fhir.epic.com/Specifications?api=10157), [obstetrics](https://fhir.epic.com/Specifications?api=10294), [visits](https://fhir.epic.com/Specifications?api=909), [labs](https://fhir.epic.com/Specifications?api=999), [vital signs](https://fhir.epic.com/Specifications?api=973), [problems](https://fhir.epic.com/Specifications?api=953), [outside pregnancy status](https://fhir.epic.com/Specifications?api=11392).
- Epic's [episode table](https://open.epic.com/EHITables/GetTable/EPISODE.htm), for the start date and for linking visits, and its [statement of abilities](https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4/metadata).
- ACOG Committee Opinion 700, [Methods for Estimating the Due Date](https://pubmed.ncbi.nlm.nih.gov/28426621/): 280 days from the first day of the last period.
