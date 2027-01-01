# Epic records and the timeline of a pregnancy

Date: 2027-01-01. Status: **proposed. Reworked on 2027-01-01 after the owner questioned the model (section 4.1). The owner has decided 1 to 6 of section 10; 1, 3 and 5 are reworded to fit. Decisions 7, 8 and 9 are open. Nothing is built and no card is written.** Branch `docs/ppl-epic-pregnancy`, on top of `docs/ppl-epic-use`. Short name: PREG. Rules: R-PREG.

**Verified** means run or read for this design. **Documented** means Epic's own published description says so, and nobody has seen it in data. **Judgement** means my view. Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md); EPIC is the [full Epic records design](2026-12-31-ppl-epic-full-records-design.md), EUSE the [use of Epic records](2027-01-01-ppl-epic-use-design.md). All patients are invented. Nothing here is clinical advice.

## 1. Summary

- A care plan about a pregnancy must not count a culture from the last one. Today every Epic record gives "unknown" under `admit episode same`, because it names no pregnancy.
- **Epic knows more than EPIC section 9 assumed.** Its documentation describes a record for each pregnancy, and due dates and births that name theirs. A lab result names only its visit, and the visit may name a pregnancy.
- **The proposal in one sentence:** a record is never assigned to a pregnancy; it keeps its date, a pregnancy is only a stretch of time, and each item of a care plan says which kind of record it looks for and when.
- Nothing is written into the record and no date is invented. `episode same` and `episode earlier` start to work on Epic records. One optional ending is new, for the time after a birth.
- **None of it has been tried on data.** Epic's test patients have no pregnancies (section 9).

Nine decisions are for the owner (section 10), of which six are made. None waits for a clinician. Three points that are really clinical are marked in section 8, each with a safe choice meanwhile.

## 2. What it does for one patient

The plan runs on 2027-01-01. Her due date is 2027-04-20, so the pregnancy's first day is 2026-07-14, and she is 24 weeks 3 days. Epic's entry for this pregnancy was opened at her first visit, on 2026-09-08. An earlier pregnancy ended with a birth on 2024-03-10, at 39 weeks 0 days, so its first day was 2023-06-11.

| Date of the culture | `episode same`: during this pregnancy | `episode earlier`: during an earlier one | The same, `through 12 weeks after` |
|---|---|---|---|
| 2026-12-10 | Counts | Set aside | Set aside |
| 2026-08-20, before Epic's entry was opened | Counts | Set aside | Set aside |
| 2025-05-06, 14 months after the birth | Set aside | Set aside | Set aside |
| 2024-03-17, a week after the birth | Set aside | Set aside | Counts |
| 2024-02-12 | Set aside | Counts | Counts |
| 2023-03-01 | Set aside | Set aside | Set aside |
| `2026-07`, the month this pregnancy began | In doubt | Set aside | Set aside |
| `2023`, the year the earlier one began | Set aside | In doubt | In doubt |
| None | In doubt | In doubt | In doubt |

Under `episode any` every row counts. The 12 weeks are a placeholder that the author of a plan chooses. A broken toe on 31 March 2024 is in no row, because an item that looks for a culture never sees it.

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

## 4. Which records an item counts

### 4.1 A record is not part of a pregnancy

An earlier draft gave every record to one pregnancy by its date, care after a birth included. The owner, on 2027-01-01: "Wait why does medical data have to be part of a pregnancy based on time? It should be way more flexible. If someone breaks their toe 3 weeks after they give birth is that part of the pregnancy?"

It is not. Two questions were mixed up: **what kind of record** an item looks for, and **when** it must be from. The language already keeps them apart, and every item must answer both (**read in the approved rules**):

- `concept in` names the kind. It is required, so a toe fracture reaches only an item that looks for fractures.
- `admit episode …` says when. It is required too, and has no default (SPEC R-LANG-6).

| The author writes | It means |
|---|---|
| `admit episode any` | At any time. Approved (TIME R-HIST-1) |
| `admit episode same` | Dated during this pregnancy |
| `admit episode earlier` | Dated during an earlier pregnancy |
| `admit episode earlier through 12 weeks after` | During an earlier pregnancy or up to 12 weeks after it ended. **New.** Also allowed on `same`, for a plan used after a birth |
| `current within 5 weeks` | Not older than that. Approved (VOCAB R-TIME-5) |
| Nothing | Not allowed. The compiler refuses the plan and says what is missing, as today |

- **An item that states no timing** could mean "at any time". Recommended: keep the approved refusal. A fact that should be from this pregnancy and silently takes one from the last is the very error this design is for. "At any time" costs the author one word.
- **How "when" is decided:** by the record's own date (decision 1). A visit's link to a pregnancy is only a check, because it is often missing, and is not there at all for problems.

### 4.2 Where it is worked out

| Option | For | Against |
|---|---|---|
| A. The Epic service writes the pregnancy into each record | The engine does not change | Puts something into a record that Epic did not say (R-EPIC-18). A new due date would rewrite many records, and nobody could see why one moved |
| **B. The service gives the run a list of pregnancies, and the engine compares dates with it** (recommended; my call) | One place, printed with the result, worked out again in each run | The run context gains a list |

- **R-PREG-1** The run context has a list of episodes in place of the one date `episodeStarted` (TIME R-HIST-3). Each has its identity, its first day, and its last day if it has ended. Either may be a date, or a first and last possible day. The engine is not told that they are pregnancies. It holds no rule and no number about pregnancy.
- **R-PREG-2** A record is compared with these dates by its `observed` date. The result of the comparison is for one item in one run. It is not stored and the record does not change. `recorded` and `storedAt` are never used for it (SPEC R-REC-6). The exceptions are records that are about a pregnancy and name it, such as a due date or a birth (R-PREG-17).
- **R-PREG-3** With no list, everything works as today. So every existing program and test keeps its result.
- **R-PREG-4** Under `episode same` a record counts if it is dated from the first day of the run's pregnancy to its last day, or to the run date while it goes on.
- **R-PREG-5** Under `episode earlier` a record counts if it is dated from the first to the last day of an earlier pregnancy. With `through <n> days or weeks after`, the stretch ends that much later. Under `earlier` nothing from the run's own pregnancy ever counts. A record set aside says why: "14 months after the birth of 10 March 2024". The rules of TIME section 4 apply to each earlier stretch by itself.
- **R-PREG-6** A date that is missing, or only a year or month, is tried on every day it could be, and so are the possible first and last days. If every one gives the same outcome for the item, that is the outcome (VOCAB R-TIME-8, DATES R-PDATE-5, now also for `episode same`). Otherwise the record is in doubt (section 6).
- **R-PREG-7** A visit contradicts the date when the record is certainly dated during one pregnancy and its visit is linked only to another. The record is then in doubt, with the reason "its visit is linked to another pregnancy". A visit with no link contradicts nothing, and neither does a visit after a birth that is linked to the pregnancy just ended. Only records that an item looks for are checked.

## 5. The first and last day, and care after a birth

### 5.1 The first day

| Option | For | Against |
|---|---|---|
| A. Epic's start date | Always there | Weeks too late |
| B. The first day of the last period | The usual meaning | Often unknown, and replaced when an ultrasound moves the due date |
| **C. 40 weeks before the due date the clinic chose, and B only if there is none** (decided by the owner, 2027-01-01) | It is day 0 of the gestational age that the care plan shows, so the two can never differ. ACOG defines the due date as 280 days after that day | The first two weeks are before conception (section 8) |

- **R-PREG-8** The first day comes from the first of these that is on file (owner, 2027-01-01):
  1. the due date the clinic chose, less 280 days;
  2. the first day of the last period;
  3. neither: the provider is asked.

  The due date goes first because the clinic may have corrected it after an ultrasound, and then the last period is the one that is off. The Epic service works it out, and the result prints the first day and what it came from. *(The 280 days is the definition of a due date, not a limit that a plan may choose. TIME R-DUE-1 writes the same 40 weeks in the plan.)*
- For a pregnancy that has ended and has no due date on file, the end less its recorded gestational age is used before the last period. *(Judgement. Proposed, decision 9: that age already holds the clinic's own correction, which is the reason given for the order.)*
- **R-PREG-9** While the first day is not known, it was no later than the day Epic's entry was opened. So records from that day on count, older ones are in doubt, and anything up to the birth of an earlier pregnancy is certainly not in this one. Nor is anything from more than 44 weeks before the run (R-PREG-13). *(Judgement: it takes for granted that nobody opens an entry before the pregnancy.)*

### 5.2 Which due date

| Option | For | Against |
|---|---|---|
| **A. The one the clinic marked as the main one in Epic** (decided by the owner, 2027-01-01) | The clinic has already settled it. No second question | Rests on a mark that nobody has seen in data |
| B. Ask the provider whenever two due dates differ | Nothing taken for granted | Differing due dates are normal after an ultrasound, so it would ask about most patients |

- **R-PREG-10** The main due date is used for the first day and for the gestational age. The others are shown beside it. One that is there alone is used. If there are several and none is marked, nobody has settled it: the provider is asked which one to use. Until then the first day is a span, from the earliest due date less 280 days to the latest less 280, and the gestational age is not known. *(Proposed, decision 9. An earlier draft used the last period here.)*
- **R-PREG-11** One due date for one run. If a provider supplies or changes it (TIME R-DUE-4), the first day is worked out again from it. A new due date in Epic does the same at the next run. The result shows which records moved in or out because of it.

### 5.3 The last day, and care after a birth

- **R-PREG-12** A pregnancy's last day is the day of the birth or other end, with its date as Epic has it. If no end is on file for an earlier pregnancy, the last day is unknown, from its first day to 44 weeks later (R-PREG-13), and never later than the day before the next one began.
- **Care after a birth counts where an item asks for it, and for as long as that item says.** There is no limit for all plans, so nobody has to choose one number.
- **Decision 3 still holds, one item at a time.** The owner's example was a high blood pressure a week after a birth: "Yes count it as history". An item about preeclampsia writes `earlier through 12 weeks after`, and it counts. An item about a culture in an earlier pregnancy writes `earlier` alone.
- **The risk.** An author may forget the ending, and a finding five days after a birth is then not history. It never turns into a "no" (TIME R-HIST-5). The clinician who reviews the plan reads for each such item: "During an earlier pregnancy. Care after the birth does not count." The result lists what was set aside and why.
- **Gained.** TIME section 4 said that GBS:81, "colonization in previous pregnancy", could not be written safely, because a culture from an ordinary visit between pregnancies would count. Now it can.
- **Not covered:** only the time after an earlier birth, without the pregnancy itself. After the present birth, `counts from` a birth event does it. It waits for a plan that needs it.

## 6. The run's pregnancy, and records in doubt

### 6.1 Which pregnancy the run is about

An Epic entry can stay open for years when nobody closes it. So "the open one" is not proof.

**Decided by the owner on 2027-01-01 (decision 4):** a pregnancy is the present one only if its dates fit today. The owner's words: "No pregnancy is an example of a condition that is bound by a set period ~9 months before or after the current date. If someone comes in pregnant we should never assume that they have been pregnant since 2024. We would want to either create a conditional one or raise it to the provider". The draft only asked. The conditional pregnancy is new (section 6.2).

| Option | For | Against |
|---|---|---|
| A. Always the open one | No question | An old entry left open would make every record since then "this pregnancy" |
| B. The provider confirms at every run | Safest | A click that nearly always says yes |
| **C. Prism takes it when only one is possible, and otherwise uses a conditional one or asks** (decided by the owner, 2027-01-01) | Rarely asks, and asks in the cases that go wrong | One more rule |

- **R-PREG-13** A pregnancy on file **fits today** if it has no end on record, its first day can be today or earlier, and its first day can be no more than 44 weeks ago. One that does not fit is never the present one, however open it looks, and is not offered as such. Prism takes a pregnancy by itself only if it is the only one that fits and its due date has not passed. If one fits but its due date has passed, if several fit, or if one fits without a due date, the provider is asked. If none fits, section 6.2 applies. The choice holds for that visit and is always shown: "This pregnancy: due 20 April 2027". A care plan that uses neither `same` nor `earlier` never asks.
- **The 44 weeks** are 40 weeks to the due date and 4 more, so that a late birth is not ruled out. *(Judgement, for the owner's "about 9 months". Too long a limit costs a question. Too short a one gives a wrong answer. Section 8, point 3.)* The number is kept in the service, in one place, and never in the engine.
- **R-PREG-14** Two pregnancies on file whose days overlap cannot both be right. If one is the run's, the provider picks. A record in the overlap is in doubt.

### 6.2 A conditional pregnancy

**Proposed (decision 8).** It is for a patient who comes in pregnant when no pregnancy on file fits today.

| Option | For | Against |
|---|---|---|
| A. Only ask, and show nothing of `same` and `earlier` until the answer | Simple | Hides what is already certain, such as that a culture from 2025 is not from this pregnancy |
| **B. A conditional pregnancy that settles only what holds for every possible start, and must be confirmed before anyone acts on it** (recommended) | Useful at once, and nothing is guessed | One more state to show |
| C. A conditional pregnancy with a likely first day | Gives weeks at once | An invented date |

- **R-PREG-21 What creates it.** A provider starts a care plan that uses `same` or `earlier`, and no pregnancy on file fits today. Its first day is then a span: from 44 weeks ago, or the day after an earlier birth if that is later, up to today. Prism never creates one from a lab result, a visit or an old entry. It exists in that run only and is never written to Epic or to the record.
- **R-PREG-22 What a plan may use before it is confirmed.** Only what is the same for every first day in the span (R-PREG-6). An older record is certainly not from this pregnancy, and can be history from an earlier one. A record dated inside the span is in doubt. There is no due date and no number of weeks, and it is never evidence that the patient is pregnant. Each result that rests on it is marked "if she is pregnant now", and no recommendation that rests on it can be accepted until the pregnancy is confirmed.
- **R-PREG-23 What the provider can answer.**
  - *Confirm, with a due date or the first day of the last period:* the first day is known, the mark goes, and the plan runs again.
  - *Confirm, without a date:* the mark goes and the span stays. Records in doubt are asked about only if they matter (section 6.3).
  - *Correct:* it is a pregnancy on file whose due date is wrong. The provider gives the right one, and that pregnancy is used if it then fits.
  - *Care after a birth:* offered when the latest pregnancy on file has ended. The run is then about that pregnancy, and the conditional one is dropped.
  - *Reject, not pregnant:* it is dropped. `same` and `earlier` are unknown, with the reason "not in a pregnancy", and the results marked with it are withdrawn.
  - *No answer:* it stays conditional. The next run works it out afresh.
- **R-PREG-24** The answer is kept with who gave it and when. If Epic later has a pregnancy that fits, Epic's is used, and a due date that differs from the provider's is shown as a disagreement.

**Example.** She comes in pregnant on 1 January 2027. The only entry on file was due on 17 March 2024 and was never closed. It cannot be the present one. Prism starts a conditional pregnancy that began between 27 February 2026 and today.

| | Not confirmed | Confirmed, due 20 April 2027 |
|---|---|---|
| Culture of 6 May 2025 | Certainly not from this pregnancy | The same |
| Culture of 10 December 2026 | In doubt | Counts |
| Weeks | Not shown | 24 weeks 3 days |
| Recommendations that rest on it | Marked, cannot be accepted | As usual |

**A wider idea, noted and not designed.** A pregnancy is one example of a condition that can only last a set time. The engine sees only an episode with a first and last possible first day, so another such condition could use the same list with a limit of its own.

### 6.3 A record in doubt

| Option | For | Against |
|---|---|---|
| A. Leave it unknown and ask only for the date | Nothing new | A provider who knows it was "in this pregnancy" but not the day cannot say so. Nothing helps when the visit contradicts the date |
| **B. The provider says in which pregnancy it was, or gives the date** (decided by the owner, 2027-01-01) | One answer covers every kind of doubt | A third kind of answer, beside a value and a date |
| C. Count it when it is probably in | Fewest questions | A guess. Against every rule so far |

- **R-PREG-15** The question is asked only if the answer could change this patient's result (SPEC R-FIX-6). It shows the record, its date or "no date", its visit and the pregnancies on file. The answers are: during this pregnancy; during an earlier one; after one of them; at another time; or a date. If the doubt comes from a missing due date, that is asked for first.
- **R-PREG-16** The answer is kept beside the record and never in it. It is an answer about when, not a link to a pregnancy, so a clause that needs a date still lacks one. It holds for that version of the record and for every item of the plan that asks the question. Correcting it, doubting it and replacing it follow the rules for supplied dates (P6.7d, P6.7e).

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
| TIME R-HIST-2 | **Changed:** `earlier` is now "dated during an earlier episode". It was "of another episode, from before this one", which let in everything between two pregnancies |
| TIME section 4, last paragraph | **Changed:** it assumed that care after the birth is part of the episode. A plan used after a birth now writes `same through … after` |
| TIME R-HIST-1, 4 to 7; SPEC R-LANG-6; `concept in`; `current within` | Unchanged |
| EPIC R-EPIC-18 and section 9 | The record still names no pregnancy. "Epic's records do not say" holds for labs, vital signs and problems, and not for due dates, births and visits |
| SHAPE open question 4, "once in an episode" | Not decided here. It needs its own answer on whether the time after a birth is included |
| DATES decision 4 | Kept. "In no pregnancy" is not a date, and no gestational age is worked out from it |

## 8. Points that are really clinical

None holds anything up. Each can change later in one place.

1. **Do the two weeks before conception count as the pregnancy?** Meanwhile yes, as gestational age does. This is part of K31 in the [clinician's list](https://claude.ai/artifact/AJE7X98E6Fi2w2pJFB1XbC).
2. **For which facts does care after an earlier birth count, and for how long?** Each item says so, and its author and the clinician who reviews the plan decide. Nothing is fixed here (TIME section 10, questions 2 and 3).
3. **How long ago can a present pregnancy have started, at most?** Meanwhile 44 weeks (R-PREG-13). The same limit is used for an old pregnancy with no gestational age on file: it began no more than 44 weeks before its end.

## 9. Checks made, and what is untested

- **Verified:** the table in section 2, and that comparing by first and last possible day gives the same answer as trying every day (20,000 random cases of a record and a pregnancy). The example of a conditional pregnancy in section 6.2 was run with the same function. The contradiction rule (R-PREG-7), overlaps (R-PREG-14), the choice of the present pregnancy (R-PREG-13) and the provider's answers (R-PREG-23) were not modeled.
- **Verified:** Epic's test system lists read and search for episodes of care, and search of visits by episode. No search was made.
- **Untested, because no test patient has a pregnancy:** everything marked Documented in section 3. In particular:
  1. whether the main due date can be told apart by `derivedFrom`;
  2. whether a due date comes as a plain date. If it came as midnight UTC, the clinic's local day would be the day before, and the first day would be one day off;
  3. how many visits are linked to a pregnancy, and how many wrongly;
  4. whether earlier pregnancies entered as history have a date and a gestational age;
  5. whether history entries have a type code of their own;
  6. whether the last period can be found when there is no due date. Epic describes it as part of a due-date record;
  7. whether Prism's Epic app is allowed to read episodes and obstetric records.
- These seven can be checked on a clinic's own test system with one invented pregnant patient. **That check should come before the service part is built.** The engine part does not depend on it.

## 10. Decisions for the owner

1. **Does the record's date decide, with the visit's link only as a check?** **Decided 2027-01-01:** yes. If the visit is linked to a different pregnancy, the provider is asked. *Holds. Reworded: the date decides whether a record is from the time an item asks for, not which pregnancy it is part of.* Example: a culture taken on 20 August at an urgent-care visit that nobody linked to the pregnancy still counts.
2. **Where does a pregnancy start?** **Decided 2027-01-01:** 40 weeks before the due date the clinic chose; if there is none, on the first day of the last period; if neither is on file, the provider is asked. Example: due 20 April 2027, so a culture from 20 August 2026 counts, though Epic's entry was opened on 8 September.
3. **Does care after a birth count as history?** **Decided 2027-01-01:** yes. *Narrowed by the rework: where an item asks for it (section 5.3). Part of decision 7.*
4. **Which pregnancy is the present one?** **Decided 2027-01-01:** only one whose dates fit today, about nine months either way. If none fits, Prism uses a conditional one or asks the provider. Example: an entry from 2024 that nobody closed is never the present one.
5. **May a provider say in which pregnancy something happened, without knowing the date?** **Decided 2027-01-01:** yes, asked only when it matters. *Holds.* Example: gestational diabetes with no date, which the provider knows was in this pregnancy. The date stays blank.
6. **If Epic marks one due date as the main one, is that one used without asking?** **Decided 2027-01-01:** yes ("Trust the clinic's choice"), with the others shown. Example: 14 April by last period and 20 April by ultrasound, and the clinic chose 20 April.
7. **Reworked: does each care plan item say what kind of record it looks for and when, with no record ever part of a pregnancy?** Recommended: yes. An item that does not say when is refused, and "at any time" is one of the choices. This replaces the question of until when care after a birth counts. Examples, with a birth on 10 March 2024:
   - a toe broken on 31 March 2024: no pregnancy item looks for fractures, so it is never used or shown;
   - "culture positive in an earlier pregnancy": one from 12 February 2024 counts, one from 6 May 2025 does not;
   - "preeclampsia in an earlier pregnancy or up to 12 weeks after": a diagnosis on 17 March 2024 counts;
   - "chronic hypertension, at any time": a diagnosis on 6 May 2025 counts.
8. **New, from decision 4: how does a conditional pregnancy work?** Recommended: Prism starts one when a provider opens a pregnancy care plan and nothing on file fits. Until it is confirmed, the plan uses only what is certain for every possible start, and nothing that rests on it can be accepted. The example is in section 6.2.
9. **Two details of decisions 2 and 6.**
   - *Several due dates and none chosen: is the provider asked?* Recommended: yes, and not the last period, which the order of decision 2 would give. Example: 14 April and 20 April, and no mark.
   - *An ended pregnancy with no due date, but with its length at birth on file: is the first day counted back from the birth, before the last period is used?* Recommended: yes. Example: a birth on 10 March 2024 at 39 weeks 0 days gives 11 June 2023.

## 11. If approved

Cards, in this order. None is written.

| Card | Delivers | Needs |
|---|---|---|
| P3.1, P3.3, P3.10, changed | The list of episodes in the run and in a case file, in place of `episodeStarted` | As now |
| Comparing by date | R-PREG-2 to 7, for `same`, `earlier` and `through … after` | P6.7b, and the slice for earlier episodes |
| The provider says when a record was | R-PREG-15, 16 | P6.7d, P6.7e |
| Check on a clinic's test system | The seven points of section 9 | Access to one |
| Epic pregnancies read | R-PREG-8 to 12 and 17 to 20 | The check; P3.1e, P3.11b |
| The run's pregnancy, conditional ones included | R-PREG-13, 14, 21 to 24 | Epic pregnancies read |

## Sources

- Epic's API descriptions, read 2027-01-01: [episodes of care](https://fhir.epic.com/Specifications?api=10157), [obstetrics](https://fhir.epic.com/Specifications?api=10294), [visits](https://fhir.epic.com/Specifications?api=909), [labs](https://fhir.epic.com/Specifications?api=999), [vital signs](https://fhir.epic.com/Specifications?api=973), [problems](https://fhir.epic.com/Specifications?api=953), [outside pregnancy status](https://fhir.epic.com/Specifications?api=11392).
- Epic's [episode table](https://open.epic.com/EHITables/GetTable/EPISODE.htm), for the start date and for linking visits, and its [statement of abilities](https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4/metadata).
- ACOG Committee Opinion 700, [Methods for Estimating the Due Date](https://pubmed.ncbi.nlm.nih.gov/28426621/): 280 days from the first day of the last period.
