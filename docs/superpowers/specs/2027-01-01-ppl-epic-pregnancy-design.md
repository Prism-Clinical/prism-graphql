# Named timeframes in a care plan, with pregnancy on Epic records as the first use

Date: 2027-01-01. Status: **approved by the owner on 2027-01-01 (section 9). The cards are written. Nothing is built.** Branch `docs/ppl-epic-pregnancy`, on top of `docs/ppl-epic-use`. Short name: PREG. Rules: R-PREG, numbered afresh in this version.

**Verified** means run or read for this design. **Documented** means Epic's own published description says so, and nobody has seen it in data. **Judgement** means my view. Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md); EPIC is the [full Epic records design](2026-12-31-ppl-epic-full-records-design.md), EUSE the [use of Epic records](2027-01-01-ppl-epic-use-design.md). All patients are invented. Nothing here is clinical advice.

## 1. Summary

- Some care plan items ask for something from a certain time, such as this pregnancy or an earlier one. Epic's labs, vital signs and problems do not say which pregnancy they are from, so such an item is unknown today.
- **The proposal:** the care plan describes the timeframe and gives it a name. Each item says which kind of record it looks for and, where timing matters, how the record's date must lie to that timeframe.
- **Neither the language nor the service knows anything about pregnancy.** When it starts, when it ends and how long it can last are lines in the care plan. The same words describe any other timeframe.
- No approved rule changes. Two things are new: a `period` statement and a `during` clause.
- **None of it has been tried on pregnancy data.** Epic's test patients have none (section 8).

## 2. The model

**Approved by the owner on 2027-01-01:** a record is never part of a pregnancy. It has a date, and a timeframe is only a stretch of time. A broken toe three weeks after a birth is used only by a care plan item that looks for fractures. The owner added that a pregnancy-related part of a condition "will be written in the care plan and have a timeframe added to it. But that doesn't need to be overarching."

Two earlier versions did not do this. The first gave every record to a pregnancy. The second took that out, but still had rules about pregnancy in the service: 280 days, a limit of 44 weeks, an order of sources for the first day, a special unconfirmed pregnancy, and a way to pick the present one. Section 5 shows where each of them has gone.

## 3. What an author writes

Card P6.7n fixes the exact words.

```
definitions {
  period "Pregnancy"
    one for each pregnancy
    starts 40 weeks before "Chosen due date" settles
    starts 40 weeks before "Other due date"
    starts on "Last period"
    ends on "Birth or other end"
    lasts at most 44 weeks
}

evidence "Positive culture in an earlier pregnancy"
  …
  admit episode any, encounter any, kind 'Measured'
  during earlier "Pregnancy"

evidence "Preeclampsia in an earlier pregnancy"
  …
  admit episode any, encounter any, kind 'ClinicianDocumented'
  during earlier "Pregnancy" through 12 weeks after

evidence "Chronic hypertension"
  …
  admit episode any, encounter any, kind 'ClinicianDocumented'
```

Every number here is the author's, and a clinician reviews it with the plan. The last item has no timeframe and says so with `episode any`, which an author must already write (SPEC R-LANG-6).

With a birth on 2024-03-10 and a pregnancy from 2026-07-14, run on 2027-01-01:

| Date of the record | `during current` | `during earlier` | `during earlier … through 12 weeks after` |
|---|---|---|---|
| 2026-12-10 | Counts | Set aside | Set aside |
| 2026-08-20, before Epic's entry was opened | Counts | Set aside | Set aside |
| 2025-05-06, 14 months after the birth | Set aside | Set aside | Set aside |
| 2024-03-17, a week after the birth | Set aside | Set aside | Counts |
| 2024-02-12 | Set aside | Counts | Counts |
| 2023-03-01 | Set aside | Set aside | Set aside |
| `2026-07`, the month this one began | In doubt | Set aside | Set aside |
| `2023`, the year the earlier one began | Set aside | In doubt | In doubt |
| None | In doubt | In doubt | In doubt |

**Verified** by [`epic-pregnancy-check.mjs`](../records/pathway-language/foundation/epic-pregnancy-check.mjs).

## 4. The rules

All of them hold for any timeframe.

- **R-PREG-1 `period`.** A statement at the top of a plan. It has one or more `starts` lines, at most one `ends` line, and `lasts at most`. Each start and end names an `event` that the plan declares in the usual way, with its own codes, sources and `use`. A start lies on the event, or a length before or after it. The length is a quantity the author writes, or a field of the event's record, such as how long a pregnancy lasted. A line may also say `settles` (R-PREG-18), `by date` (R-PREG-20) and `note` (R-PREG-21), and the period may have `current …` (R-PREG-22) and `disagreement …` (R-PREG-19): [AGE](2027-01-02-ppl-timeframe-age-design.md). A due date lies in the future, and a period accepts that. VOCAB R-EVT-6, which makes an event after the run unknown, is about `elapsed` and stays.
- **R-PREG-2 Which `starts` line counts.** *(Changed on 2027-01-02, after the owner's "yes to all" on gestational age. It took the first line with a date, whether or not anyone had chosen it.)* The first line marked `settles` with a date on file is used. Without one, every line with a date counts, and each start is tried. The result says which were used and always shows every start that differs. **Where the starts differ and none settles, the provider is asked only where the answer could change a result for this patient.** This is an exception to the default for records that disagree (FLEX R-FLEX-21), and it holds for the start of any timeframe, wherever that start is used. The plan can say otherwise on the period. A line that settles and whose records disagree or can't be read does not fall through to the next. Neither does one whose read failed. In full: AGE R-PREG-18 and R-PREG-19.
- **R-PREG-3 `lasts at most` is required.** It has no default. Without it, an entry that nobody closed would go on for years. A timeframe with no end on file is going on if it can have started no longer ago than this, unless the plan knows that it isn't (`current while`, AGE R-PREG-22). Otherwise it is over, and its last day is unknown within that length.
- **R-PREG-4 `one for each <field>`.** For a timeframe that can happen more than once. The field is the one by which records name theirs, as an Epic due date and a birth name their pregnancy. Without the line there is one timeframe.
- **R-PREG-5 `during current` and `during earlier`.** The current one holds the run date, unless the plan knows that it isn't going on (`current while`, AGE R-PREG-22). An earlier one ended before the current one began or, if there is none, before the run date. If two could be current, the provider picks. `through <n> days or weeks after` lets the stretch end that much later, but never into the current one. With `during current … through <n> after` *(2027-01-02)*, a timeframe that has ended stays the current one for that item until that long after its end, or until the next one begins, whichever is first. Without `through`, nothing is current once the timeframe has ended. The clause is optional and is part of the contract's identity. `evidence` takes both forms. `reading` and `event` take `current` only, because two earlier timeframes would give two values (TIME R-HIST-7). It goes with `episode any` and `encounter any`.
- **R-PREG-6 The record's own date decides.** `observed` is compared with the stretch. For an `event` it is the date that `dated by` names, because that is when the event happened *(2027-01-02)*: a course ordered on 10 July that ended on 17 July belongs to a pregnancy that began on 14 July. An event that lies ahead (VOCAB R-EVT-9) is inside a timeframe that is going on. `recorded` and `storedAt` are never used. The result is for one item in one run. Nothing is stored and the record does not change.
- **R-PREG-7 Dates that are not exact.** A date of the record, the start or the end that is missing, or only a year or month, is tried on every day it could be. The same outcome for every day is the outcome (VOCAB R-TIME-8, DATES R-PDATE-5). Otherwise the record is in doubt.
- **R-PREG-8 No start on file.** The start can then be any day that `lasts at most` allows. So an old record is still set aside with certainty, and only a recent one is in doubt. The provider is asked for the missing date, and may also answer that there is none now.
- **R-PREG-9 Questions.** Asked only if the answer could change this patient's result (SPEC R-FIX-6). For a record in doubt the provider gives its date, or says that it was during the timeframe or not. That answer is about when. It is kept beside the record, never in it, and the date stays blank.
- **R-PREG-10 Several earlier ones.** Each is judged by itself, and one that establishes the fact is enough. The rules are those of TIME R-HIST-4 and 5, so `during earlier` never gives a "no" from records.
- **R-PREG-11 A visit that says otherwise.** A period may have the line `check visits`. A record dated during one timeframe, whose visit is linked only to another, is then in doubt. A visit with no link says nothing.
- **R-PREG-12 What is shown.** The result prints each timeframe with its first and last day and what they came from, and for a record set aside, why: "14 months after the birth of 10 March 2024". The clinician who reviews the plan reads each item in words: "During an earlier pregnancy. Care after it does not count."

### Ways considered

| Option | For | Against |
|---|---|---|
| A. The service works out the pregnancies and hands them over (the second version) | Short plans | Rules for all care plans, in a place where neither the author nor the clinician sees them |
| **B. The plan describes a named timeframe** (recommended) | Visible, reviewed, different for each plan, and good for other conditions | A new statement |
| C. Each item writes its own start and end, with no named timeframe | No new statement | The same lines in every item, and "an earlier one" cannot be written |
| D. Only `current within <n> weeks` | Works today | At 10 weeks of pregnancy it still takes 30 weeks from before |

**Sharing.** The language has no way to use one definition in several plans. For now each plan has its own copy. Sharing comes with shared files ([FILES](2027-01-01-ppl-shared-files-design.md), cards P6.26 to P6.30). *(Judgement.)*

**`admit episode same` and `earlier` stay as approved,** for sources whose records name their episode. Epic's do not, so a plan on Epic uses `during`. `episode earlier` is not built yet. I would leave it unbuilt until a source needs it.

## 5. Where the earlier answers have gone

| The owner's decision | Where it is now |
|---|---|
| 1. The record's date decides; a visit linked to another pregnancy means asking | R-PREG-6 for every timeframe. The visit check is a line the plan writes (R-PREG-11) |
| 2. Chosen due date less 40 weeks, else the last period, else ask | Two `starts` lines in the plan, the first marked `settles`. Asking is the general rule (R-PREG-8) |
| 3. Care after a birth counts as history | `through … after`, on the items that want it |
| 4. An old pregnancy is never the present one; if none fits, a conditional one or ask | `lasts at most` in the plan, then ask for the date |
| 5. A provider may say "in this pregnancy" without a date | R-PREG-9, for every timeframe |
| 6. Trust the clinic's choice of due date | The plan marks that line with `settles`. The others are on file and stay visible |

| Question that was open | Why it is gone |
|---|---|
| How an unconfirmed pregnancy works | It is not a special thing. A missing start is a missing fact: what is certain is used, the provider is asked for the rest, and a recommendation that depends on it stays unresolved, as today. Whether she is pregnant is an item of its own in the plan |
| The 44 weeks | A number in the plan |
| Several due dates and none chosen | The plan's second `starts` line finds them, they disagree, and the provider is asked where it could change a result, unless the plan says otherwise (R-PREG-2) |
| Counting back from a birth when the length of the pregnancy is on file | One more `starts` line, if the author wants it |

**Example for the unconfirmed pregnancy.** She comes in pregnant on 1 January 2027. The only entry on file was due on 17 March 2024 and was never closed. With "at most 44 weeks" it is over. A current pregnancy can have begun on 27 February 2026 at the earliest. So a culture of 6 May 2025 is set aside at once, one of 10 December 2026 is in doubt, and the provider is asked for the due date. With 20 April 2027, the December culture counts.

## 6. What Epic sends

Read on 2027-01-01 in Epic's published API descriptions and in the list of abilities of its public test system (version November 2026).

| Record | What it says about a pregnancy | Status |
|---|---|---|
| Episode of care (`EpisodeOfCare`) | One for each pregnancy, also for earlier ones entered as history. Status active, finished or cancelled (deleted). Its start date is when the entry was opened, not when the pregnancy began | Documented. Searching needs a type code that differs from clinic to clinic, perhaps another one for history |
| Due date (`Observation`, obstetrics) | Names its pregnancy in `focus`. Several can exist. The one the clinic chose points to all the others in `derivedFrom`. The last period is a part of such a record | Documented |
| Birth or other end (`Observation`, obstetrics) | Names its pregnancy in `focus`. Has the date, which may be only a year or month, and can have the length of the pregnancy in days | Documented |
| Visit (`Encounter`) | `episodeOfCare`: none, one or several | Documented |
| Lab result, vital sign | Names a visit. For a lab it is the visit of the **order**. No pregnancy | Documented |
| Problem-list entry | Neither a visit nor a pregnancy | Documented |

## 7. What the Epic service does

It reads and stores what Epic says, and works nothing out.

- **R-PREG-13** New record types, each naming its pregnancy as Epic states it: the due date the clinic chose, every other due date, the last period, and the birth or other end with its date and the length of the pregnancy. A visit's link is kept with it.
- **R-PREG-14** The clinic's type codes are a required setting with no default. If it is missing or a request fails, the read has a gap and items that need it are unknown.
- **R-PREG-15** A cancelled entry is a deleted one and is left out, with its due dates. A due date of a pregnancy in progress is documented to have the status `preliminary`. For this type that means "current" and not "not final yet", so the doubt of R-EPIC-24 does not apply to it.
- **R-PREG-16** How a pregnancy ended is not a field and is never shown. *That is the default. Since 2027-01-01 a plan may name it, and the owner has decided who may see it ([FLEX](2027-01-01-ppl-plan-defaults-design.md) section 8, card P6.23).* Prism holds such a record only when a care plan asks for it (EPIC section 5.1). Then it is in the stored text, which is kept whole. Who may see it is part of the access decision that must come before any real record is stored.

| Design | Fit |
|---|---|
| TIME R-HIST-1 to 7, SPEC R-LANG-6, EUSE section 2 | Unchanged. SPEC R-LANG-5 gains `during` in its list of optional clauses, and the order of the `starts` lines that settle is an exception to R-LANG-11 |
| TIME section 4, GBS:81 | It could not be written safely, because a culture between two pregnancies would count. With `during earlier` it can |
| TIME section 5, gestational age from a due date | Unchanged. It is already a line in the plan. Since 2027-01-02 a plan can also take the age from the timeframe it names (AGE R-PREG-17) |
| EPIC R-EPIC-18 | Kept. A record never gets a pregnancy that Epic did not state |

## 8. Checks made, and what is untested

- **Verified:** the table in section 3, the example in section 5, and that comparing by first and last possible day gives the same answer as trying every day (20,000 random cases). R-PREG-2, 4, 9, 10 and 11, and two timeframes that overlap, were not modeled. The new words have not been tried in the parser. In the second version the provider confirmed a pregnancy before a result could be accepted. Now a plan that needs to know whether the patient is pregnant asks that in an item of its own.
- **Untested, because no test patient has a pregnancy:** everything marked Documented. In particular:
  1. whether the chosen due date can be told apart by `derivedFrom`;
  2. whether a due date comes as a plain date. If it came as midnight UTC, the first day would be one day off;
  3. how many visits are linked to a pregnancy, and how many wrongly;
  4. whether earlier pregnancies entered as history have a date and a length;
  5. whether history entries have a type code of their own;
  6. whether the last period can be found when there is no due date;
  7. whether Prism's Epic app is allowed to read these records.
- These can be checked on a clinic's own test system with one invented pregnant patient. **That check should come before the Epic part is built.** The language part does not depend on it.

## 9. The owner's decision

**Approved on 2027-01-01** ("Let's go with both your recommendations", to a message that asked this and one other question). The question was: **may a care plan describe a timeframe and give it a name, in place of any built-in idea of pregnancy?** Yes.

- The care plan says when it starts, when it ends and how long it can last at most.
- Each item then says "during this one", "during an earlier one", or "up to so many weeks after".
- The language and the Epic service hold no rule and no number about pregnancy.
- The cost is a new statement in the language, and that each plan has its own copy for now.

Nothing else is open. The numbers and the order of the `starts` lines are for the author of each plan and the clinician who reviews it.

## 10. The cards

| Card | Delivers | Can it be built now? |
|---|---|---|
| [P6.7n](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.7n.md) | `period` and `during`, read and checked | Once phase 2 is merged |
| [P6.7o](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.7o.md) | When a timeframe starts and ends | After its slices of phase 6, with invented records |
| [P6.7p](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.7p.md) | The effect of `during` | The same |
| [P6.7q](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.7q.md) | The provider's answers | The same |
| [P6.7r](../plans/2026-12-24-ppl-foundation/phases-1-7/P6.7r.md) | `check visits` | Last, after the check |
| [P3.1f](../plans/2026-12-24-ppl-foundation/phases-1-7/P3.1f.md) | The seven points of section 8, on a clinic's test system | Waits for access |
| [P3.11c](../plans/2026-12-24-ppl-foundation/phases-1-7/P3.11c.md) | Epic's pregnancy record types | Waits for P3.1f |
| [P3.1g](../plans/2026-12-24-ppl-foundation/phases-1-7/P3.1g.md) | Epic's pregnancy records read and built | Waits for P3.1f |

P6.7o and the cards after it come after P6.7i, which waits for SPEC R-FIX-4 points a and b.

## Sources

- Epic's API descriptions, read 2027-01-01: [episodes of care](https://fhir.epic.com/Specifications?api=10157), [obstetrics](https://fhir.epic.com/Specifications?api=10294), [visits](https://fhir.epic.com/Specifications?api=909), [labs](https://fhir.epic.com/Specifications?api=999), [vital signs](https://fhir.epic.com/Specifications?api=973), [problems](https://fhir.epic.com/Specifications?api=953).
- Epic's [episode table](https://open.epic.com/EHITables/GetTable/EPISODE.htm), for the start date and for linking visits, and its [statement of abilities](https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4/metadata).
