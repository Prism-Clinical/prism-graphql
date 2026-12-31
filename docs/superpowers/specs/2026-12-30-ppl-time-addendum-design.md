# PPL time addendum: record age in hours, earlier pregnancies, due dates, and results taken too early

**Status:** the owner answered yes to all six decisions of section 11 on 2026-12-30. Section 5 may come back to the owner after the Epic sandbox check. A separate review the same day found seven blocking gaps in the wording; this version repairs them (section 13). Design only: no code and no grammar was changed.
**Branch:** `docs/ppl-time-addendum`, from `docs/ppl-gap-analysis` at `ab4a1f64`.
**Adds to:** [clinical vocabulary](2026-12-27-ppl-clinical-vocabulary-design.md) (VOCAB), sections 5, 6 and 8, which the owner approved on 2026-12-30.
**Other short names:** SPEC = [text foundation](2026-12-24-ppl-text-cql-foundation-design.md). IMPROVE = [language improvements](2026-12-30-ppl-language-improvements-design.md). P6.7a = the design for records that disagree, on `docs/ppl-disagreement-handling`, which the owner approved the same day. Care plans in `records/pathway-language/corpus/`: GBS, PUS (prior uterine surgery), HDP (hypertensive disorders), CHTN (chronic hypertension).

Labels: **Verified** (run or read on 2026-12-30), **Reported** (a source says so), **Judgement** (a design call the owner can change). Examples are synthetic and leave out clauses that do not matter to the point. Nothing here is clinical advice, and no clinical question is settled.

## 1. Summary

The approved time design covers dates, gestational age today, and time since an event. Five things that the care plans need are missing. This addendum adds them.

| Gap | What a care plan could write | Section |
|---|---|---|
| A record's age in hours | `current within 72 hours` | 3 |
| Something that happened in an earlier pregnancy | `admit episode earlier` | 4 |
| Gestational age from a due date | `reaches 40 weeks on dueDate while "Currently pregnant"` | 5 |
| Gestational age when something happened | `reading "Age at diagnosis": "Gestational age" at "Hypertension diagnosed"` | 6 |
| A result taken too early to trust | `counts from 5 days after "Dose changed"` and `not within 12 weeks after "Anti-D given"` | 7 |

The engine still holds no clinical number. Every quantity above, including the 40 weeks, is written in the care plan.

Section 5 is approved but may still change. A separate check of which dates the Epic sandbox carries is under way, and its result may change that section.

## 2. What stays as it is

- The caller supplies the run date, and the run's time of day when a program uses hours (R-TIME-1, R-TIME-2).
- An unknown never becomes "no". A record that cannot be placed in time is never skipped.
- Records that disagree go to the provider, who alone settles it.
- Authors write no arithmetic. `+`, `-`, `*` and `/` stay reserved (R-ADV-3).

## 3. Record age in hours

**Source.** PUS:319: "Blood type and screen current (<72 hours if high risk)". R-TIME-5 allows only `days` and `weeks`, and card P1.7 makes hours an error. Three days is not the same: by calendar date, a sample from 00:01 on the 24th still counts at 23:59 on the 27th, almost 96 hours later.

- **R-AGE-1** `current within <n> hours` is allowed wherever `current within` is. A record counts when its observed moment plus the hours is at or after the moment of the run. Both are compared as moments, using their offsets from UTC.
- **R-AGE-2** The test compares moments. It does **not** count whole hours, as `elapsed hours` does (R-EVT-5). Whole hours would let a sample of 72 hours 59 minutes pass a 72-hour limit (Verified: official CQL gives `hours between` = 72 there, while `observed + 72 hours >= run` is false).
- **R-AGE-3** First, a record whose date is after the run date, or whose moment is after the run, is Unknown(Invalid) (R-TIME-5). Then a record with a date and no time is judged by every moment it could stand for. If all of them are inside the limit, it counts. If all are outside, it is "too old". Otherwise the item is Unknown(Invalid). So one old record without a time does not block a plan for ever, and a doubtful one is never waved through. The possible moments run from the start of that date at UTC+14 to its end at UTC-12, and never past the run. *(Judgement.)* The price: such a record covers up to 50 hours, so under a limit of about two days or less it is often in doubt. Authors should use an hours limit only where records carry a time.
- **R-AGE-4** `days` and `weeks` keep counting by calendar date (R-TIME-5). `72 hours` and `3 days` are different limits and neither is converted to the other. The clinician's view says "72 hours" or "3 calendar days".
- **R-AGE-5** A program with an hours limit needs the run's time of day, as R-TIME-2 says for `elapsed hours`.

The limit includes its own edge: a sample exactly 72 hours old counts. PUS writes "<72". The difference is one instant, so no second form is added. *(Judgement.)*

## 4. History from earlier pregnancies

**Sources.** GBS:16 "a previous infant with invasive GBS disease". GBS:81 "GBS colonization in previous pregnancy". HDP:250 "History of preeclampsia".

Such a fact reaches PPL in one of two ways, and they need different clauses.

| How it is recorded | Clause |
|---|---|
| A statement made in this pregnancy, such as a "history of" code | `admit episode same`. Works today |
| The original record, held in the earlier pregnancy | One of the two below |

- **R-HIST-1** `admit episode any` admits records from every episode and treats them as one set. Records that differ are a disagreement, as in SPEC R-FIX-4. It is for facts about the person that do not belong to one pregnancy. VOCAB already uses it for allergies. Card P1.7 left it out by mistake.
- **R-HIST-2** `admit episode earlier` (new) admits a record only if it belongs to a different episode **and** its `observed` date is before the date the current episode started. Only the record's date is compared. Whether the other episode is still open does not matter. A record from another episode on or after that date is set aside as "not from before this episode". Without this form, a positive culture from this pregnancy would count as colonization in a previous one.
- **R-HIST-3** The run context gains the date the current episode started. The caller supplies it. A program that uses `episode earlier` is refused without it, as a program is without a run date. A record from another episode with no usable date is one that *might* be admitted, and SPEC's rule for such records applies.
- **R-HIST-4** Under `episode earlier` each episode is judged by itself, with the item's other clauses. Two pregnancies that went differently are two facts, not a disagreement. If any one episode establishes the fact, it is established, whichever episode is newer. Records that differ **inside** one episode still go to the provider, even when another episode has established the fact. P6.7a's `use`, `only when`, "the latest records" (R-DIS-2a) and the record of what was set aside (R-DIS-6) all work inside one episode. A gap, such as a failed source, belongs to no episode and blocks the item as it does today.
- **R-HIST-5** `episode earlier` never gives "no" from records. Only a provider's answer can (R-ANS-2). A "no" about one pregnancy says nothing about another, and PPL cannot tell whether every pregnancy is on file. If no episode establishes the fact, the item is unknown with the causes of all its episodes together. An episode adds `indeterminate` only if its records, after `use`, all refute or all do neither. One whose records conflict or cannot be read adds `Conflicting` or `Invalid`. With no records at all the cause is `missing`. If the only matching records belong to this episode, the cause is `inadmissible`, as today. So `known … false when missing, inadmissible, indeterminate` lets a plan go on without the history, but never past an open disagreement or an unreadable record (IMPROVE R-KNOWN-1, R-KNOWN-3). A "no history of" statement made in this pregnancy belongs in a second item with `episode same`.
- **R-HIST-6** `episode any` and `episode earlier` go with `encounter any` only. With `encounter same`, `earlier` could match nothing, and `any` would say no more than `episode same`. Both are errors.
- **R-HIST-7** `earlier` is for `evidence` only. On a `reading` or an `event` it is an error, because two pregnancies would give two values and no rule says how to join them.

`earlier` says "an earlier episode", not "an earlier pregnancy". PPL does not know what kind of episode a record came from. The clinician's view therefore reads "recorded in an earlier episode of care". Where the code itself is about a pregnancy, as for preeclampsia, that is enough. A GBS culture code is not: a culture from an ordinary visit before this pregnancy would count. So GBS:81 cannot be written safely this way unless the service supplies only pregnancy episodes, or the plan uses a "history of" statement.

R-HIST-4 applies only where the author writes `earlier`. It does not decide the point P6.7a leaves for later, "any record that establishes it is enough".

**What this rests on outside PPL.** The service that calls PPL must give each pregnancy its own episode, with a start date. Whether care after the birth belongs to the same episode decides whether a postpartum plan can see the pregnancy's records with `episode same`. This design assumes it does. *(Judgement; question 2 in section 10.)* The start date must not be later than the day the pregnancy began. If a service sent the date of the first prenatal visit, a culture from week 6 would count as history.

## 5. Due dates and revised dating

**The gap.** VOCAB 5.3 starts from a recorded gestational age and moves it forward. It cannot start from a due date, and a due date appears nowhere in the approved designs. If records mostly hold due dates, no current plan could work out a gestational age.

### 5.1 Who does the sum

| Option | For | Against |
|---|---|---|
| A. The service turns a due date into a gestational-age record | No change to PPL | The sum happens where neither the clinician nor the result can show it. Each service must get it right. A revised due date needs every derived record rewritten |
| **B. PPL reads the due date (recommended)** | One sum, tested against CQL and printed in the result. A revision takes effect by itself. Section 6 comes with little more work | A third permitted calculation, beside counting days forward and time since an event |

Option B is a step past what the owner has allowed so far, so it was decision 1 in section 11. The sum itself is the one already approved, counted from the other end. A recorded age and the matching due date gave the same result at every date tried (Verified: model, 100,000 random cases).

### 5.2 The clause

```
reading "Gestational age"
  …
  unit days step 1 day
  use agreed
  reaches 40 weeks on dueDate while "Currently pregnant"
```

- **R-DUE-1** `reaches <quantity> on <field> while "Name"` is an optional clause of `reading`. The field is a date field of the record model. A reading has `advances daily` or `reaches`, or neither, never both. With `reaches`, `value` is an error and the unit must be days.
- **R-DUE-2** The value on a date is the quantity less the calendar days from that date to the due date. With a due date of 2027-01-26, the value on 2026-12-27 is 250 days, which is 35 weeks 5 days (Verified in CQL). It equals VOCAB's own example, 224 days recorded on 2026-12-01. After the due date the value goes on past 40 weeks.
- **R-DUE-3** `while` has the meaning of R-ADV-0. A due date that is absent, partial or malformed makes the reading Unknown(Invalid). So does a value below zero on the run date. A due date after the run is normal; an `observed` date after the run is still invalid.
- **R-DUE-4** **Revised dating.** `use` decides which record counts, by `observed`, the date the dating was made. With `agreed`, two different due dates are Unknown(Conflicting), kind `values-differ`, and the provider chooses. The answer is a due date, not an age, and R-READ-9 is read that way for a `reaches` reading; an `ask` on it also asks for a due date. With `latest`, a revision replaces what came before. Either way every gestational age in the plan, including those at past dates, is worked out again from the dating now in force. Nothing is stored from an earlier run.
- **R-DUE-5** The result prints the due date, the date it was made, the run date and the age, so a reader can see that a revision, and not the patient, moved a recommendation. In the model, revisions of up to 14 days changed "before 20 weeks" for about 2 in 100 random past dates. Showing that a result differs from one shown at an earlier visit belongs to the application.

The recommended starting point for authors is `use agreed`. A later scan does not always replace an earlier dating, and which one wins is a clinician's question (VOCAB section 12, question 6). If the source marks one due date as the working one, `concept in` can select it and the question does not come up.

**Limit.** A recorded age and a due date sit in two readings, and PPL does not notice if the two disagree. Until that is designed, a plan should use one of them. This matters because the owner wants every disagreement put to the provider. The sandbox check will show whether both forms occur for the same patient.

## 6. Gestational age at an earlier date

**Sources.** HDP:60 "Hypertension diagnosed before pregnancy OR before 20 weeks' gestation, persisting >12 weeks postpartum" (only the first part is about age). CHTN:14 uses the same cut-off.

```
reading "Age at diagnosis": "Gestational age" at "Hypertension diagnosed"

define "Diagnosed before 20 weeks":
  "Age at diagnosis".quantity < 20 weeks
```

- **R-AT-1** `reading "N": "Reading" at "Event"` is a short form of `reading`. The first name must be a reading with `advances daily` or `reaches`, and the second an `event`. It takes no other clause. It is read as `.quantity` in a limit define, like any reading, so the condition stays plain CQL.
- **R-AT-2** The value is the reading's value worked out for the event's calendar date instead of the run date. A recorded age is counted backwards or forwards from the day it was recorded. For one reading, the age at an event plus the days since the event is the age now (Verified: model).
- **R-AT-3** The base reading's `while` is not applied. It asks whether the pregnancy is going on today, and an age at delivery is still a fact afterwards. Every other clause of the base reading applies unchanged, `current within` included: a limit the author wrote is never dropped in silence. A plan that needs the age at a date long past names a reading with no such limit.
- **R-AT-4** The value may be below zero, which means the event came before the dating starts. So a diagnosis five years earlier is "before 20 weeks", which is what HDP:60 asks. The result prints it as "before this pregnancy's dating starts" and never as a negative age. To see such an event, its statement must admit other episodes.
- **R-AT-5** If the reading's records or the event are unknown, so is the value, with the causes of both. Each cause from the event says that it is the event's (R-CAUSE-1).
- **R-AT-6** An event after the birth gives an age that keeps growing. A plan that means "during pregnancy" also needs `sequence` with the delivery (R-SEQ-1). The compiler cannot know this, so the clinician's view shows the age as "counted from this pregnancy's dating, also after birth".

A culture taken in a gestational window works the same way: an `event` dated by collection, and an age at that event. The evidence item and the event choose the same record only if their selecting clauses and `use` are the same (compare R-READ-8). So the author writes both alike.

## 7. Results taken too early to trust

**Sources.** `time-acuity-reading-of-data.txt`, example 4: a lithium level is misleading until about five days after a dose change, and also if drawn sooner than about twelve hours after the last dose. The research review names a second case: an antibody screen soon after an anti-D injection. The figures are the sources', not settled here.

These run on different clocks and need two forms.

| Form | A record counts if it was observed | For |
|---|---|---|
| `counts from 5 days after "Dose changed"` | at least that long after the event | A result that must describe the situation **since** the event. An older one is about the old dose |
| `not within 12 weeks after "Anti-D given"` | before the event, or at least that long after it | A result that is unreliable for a while. One from before the event is still good |

The lithium level takes both: `counts from 5 days after "Dose changed"` and `not within 12 hours after "Dose taken"`.

- **R-EARLY-1** Both are optional clauses of `evidence` and `reading`. Each names an `event`. `not within` may be written more than once, for different events. The quantity is in hours, days or weeks. Days and weeks count by calendar date; hours compare moments. A record exactly at the far edge counts.
- **R-EARLY-2** `counts from` uses the event's own date, as its `use` chooses it. A record from before the event is set aside as "before the event", and one that is too soon as "too early".
- **R-EARLY-3** `not within` looks at **every** admitted record of the event, not only the one `use` chose. Each dose has its own window. In the model, looking only at the latest event would have trusted 8,824 of 100,000 random results that were too early (Verified). An event that can happen more than once should be written with `use latest`: with `agreed`, two doses are a disagreement, and the item waits for the provider. `counts from` with an event that says `use first` would ignore later changes, so the compiler warns about it. An event record settled by a provider's answer opens no window; the date in the answer does.
- **R-EARLY-4** **No date, no guess.** These rules are applied to each record that is left after `current within`.
  - A record with no usable date, or dated after the run, makes the item Unknown(Invalid). This is stricter than R-TIME-6, which uses an undated record where no clause needs its date.
  - With days or weeks, if the record and the event fall on the same calendar date, their moments decide which came first. Under `not within`, if either has no time, the order is not known and the item is Unknown(Invalid). Under `counts from` the record is set aside either way.
  - With hours, a record or an event without a time stands for every moment R-AGE-3 gives it. If all of them give the same answer, that is the answer. Otherwise the item is Unknown(Invalid).
  - If the event is unknown, so is the item (R-CAUSE-1). A missing event is not proof that nothing happened. A plan that wants to accept that risk adds `counts when missing` at the end of the clause. It applies only when no event record matches and coverage is complete (IMPROVE R-KNOWN-8). The compiler puts it on the clinician's list of IMPROVE R-KNOWN-5.
  - If the item has no record left to judge, the event is not looked at, and the item keeps its own cause.
- **R-EARLY-5** *No longer needed since 2026-12-31: no `event` may have `current within` at all (VOCAB R-TIME-5, R-EVT-1).* The rule was that an event named by one of these clauses may not have it. Its reason still holds: otherwise an old dose could drop out while its window still covers the result, or a dose unchanged for a year would make the level unknown.
- **R-EARLY-6** The record is never deleted. It is listed as set aside, with its value, its date and the first date outside every known window, from which a sample would count: "too early; a sample from 2026-12-06 on would count". A result that was too early does not become reliable by waiting.
- **R-EARLY-7** If all records are set aside this way, the item is Unknown(Inadmissible). An `ask` that settles `inadmissible` lets the provider decide. So the plan says what is normally too early, and the provider judges this patient.
- **R-EARLY-8** These clauses act before `use` (section 8). So with `use latest`, a result that came too early does not replace an earlier reliable one. The reader sees both, with the reason.

### Causes and answers

- **R-CAUSE-1** When an item is unknown because of an event it names, the cause is shown as the event's: "the date of 'Anti-D given' is not known: missing". Such a cause never matches the list of a `known` over the item. So a plan cannot read "no dose on file" as "no result on file".
- **R-ANS-1** A provider's answer to an item's own question is not a chart record. `episode earlier`, `counts from` and `not within` are not applied to it. Without this, an answer given today would itself be "not from before this episode" or "too early". The exemption lasts only while the event stands as it did when the question was asked. If the event has a new or changed record since, such as another dose change, the answer no longer settles the item, and the question may be asked again.
- **R-ANS-2** Under `episode earlier` there are two questions, and each says which it is. A disagreement inside one episode is about the records listed in that question, and the answer takes the place of those records only (SPEC R-FIX-1). A question about the whole item, asked because nothing is on file or nothing establishes it, is about every earlier episode. There "yes" establishes the fact and "no" refutes it (owner, 2026-12-30, decision 6). The "no" is the provider's own statement, and the only way an `earlier` item becomes "no". A record not listed in the question that later establishes the fact disagrees with the answer: the item is Unknown(Conflicting), and it goes back to the provider. A later record that does not establish the fact, in an episode of its own, changes nothing.
- **R-ANS-2a** An event's cause does not match the item's `settles` list either. If the dose date is missing, the question to answer is the event's own.
- **R-ANS-3** On a `reaches` reading the answer is a due date (R-DUE-4).

**The question left open for the owner in the source.** It asks whether a provider should be able to mark one reading as premature, without deleting it, when no rule in the plan caught it. That is a different thing: a provider's statement about a record, made without being asked. It needs a place in the application to make it and a rule for how long it holds. Recommendation: build the plan's clauses first and leave the mark for later (decision 4).

**Not covered:** a level drawn too late, such as 20 hours after the last dose; and a sample collected with no result yet.

## 8. Order of the clauses

The engine applies them in this order: `sources`, `concept in`, `corrections`, `admit`, `current within`, `counts from`, `not within`, then `use`. Only after `use` do records settled by a provider's answer stop counting. This is R-DIS-4 of P6.7a with two clauses added. A record set aside by one clause is not looked at by the next, so a record that is too early is never "the latest", and an answer never brings a replaced record back. This is the order of evaluation. The author may write the clauses in any order (R-LANG-11).

P6.7a and this addendum both change cards P1.7 and P1.8b. The two sets are combined on this branch, marked [DH] and [TA].

## 9. What changes elsewhere

### 9.1 Specification

| Place | Change |
|---|---|
| VOCAB R-TIME-5 | Units become `hours`, `days` and `weeks` (section 3) |
| VOCAB R-TIME-2 | `current within … hours`, `counts from`, `not within`, `reaches` and `at` join the forms that use the run or event date |
| VOCAB R-READ-1 | Adds `reaches`, `counts from`, `not within`, and the short form of R-AT-1 |
| VOCAB R-ADV-3 | "Beside this and the time since an event" adds "and the due-date count of R-DUE-2" |
| VOCAB section 9, `+`, `-` | Still reserved. R-DUE-2 is defined by `difference in days between` and tested against it |
| SPEC R-LANG-6 | Adds `admit episode any` and `admit episode earlier` |
| SPEC R-LANG-5 | `counts from`, `not within` and, on a `reading`, `reaches` join the optional clauses |
| SPEC R-LANG-4 | `not within` may repeat, once for each event |
| SPEC R-FIX-1 | How a provider's answer meets the new clauses (R-ANS-1 to R-ANS-3) |
| VOCAB R-TIME-6 | A record with no date is used only if no `counts from`, `not within` or `earlier` needs its date |
| VOCAB R-TIME-7 | `counts from`, `not within`, `reaches`, `counts when missing`, the two names in the `at` form and the `episode` word are part of the contract's identity, and so is the contract of the event they name, so an answer given under one rule is not used under another |
| VOCAB R-READ-9 | On a `reaches` reading, the provider's answer is a due date |
| VOCAB R-LIM-8 | The segments of a reading made with `at` start below zero |
| P6.7a R-DIS-14 | For an `earlier` item the list says "decided by date within each earlier episode", and shows that a yes in one episode and a no in another is not asked about |
| SPEC R-FIX-3 | New set-aside reasons: "too early", "before the event", "not from before this episode" |
| SPEC R-FIX-4 | R-HIST-4: under `episode earlier`, records of different episodes do not disagree |

### 9.2 Cards

Made on this branch, marked [TA]:

| Card | Change |
|---|---|
| P1.6 | Three words for the keyword script |
| P1.7 | Hours; `admit episode any` and `earlier`; `counts from` and `not within`; tests. `current within 5 hours` was listed as an error and is now accepted |
| P1.8b | `reaches`; the short form of `reading` with `at`; `earlier` refused on readings and events; tests |
| P3.1 | The run context gains the time of day and the episode's start date |
| P3.3 | A case can state the episode's start |

The forms are parsed in phase 1 and refused by the compiler with `NOT_AVAILABLE_YET` until the slice that gives them effect. So parsing them early commits the owner to the words, not to a date.

### 9.3 Rows for the coordinator

No new README row is needed for phases 1 to 3. The list of later slices gains three, after readings and events:

| Later slice | Rules | Needs |
|---|---|---|
| Record age in hours, and too early | R-AGE, R-EARLY | Readings and events |
| Earlier episodes | R-HIST | Dates in results |
| Due dates and age at an event | R-DUE, R-AT | Readings and events; the sandbox check |

## 10. Questions for a clinician

1. Which dating wins when two differ, and is there one marked as the working due date? (Adds to VOCAB questions 6 and 16.)
2. Does a pregnancy's episode include care after the birth, and until when?
3. For each fact from an earlier pregnancy: is the original record needed, or is a "history of" statement in this pregnancy enough? For GBS:81, may a culture from outside any pregnancy count?
4. For which results does the care plan need a "too early" rule, how long is it, and from which event?
5. When no anti-D injection or dose change is recorded, may the result be trusted, or should the provider be asked?
6. For PUS:319, is the 72 hours counted from collection, and does it end at the start of surgery or when the plan is run?

## 11. Decisions by the owner, 2026-12-30

The owner said yes to all five, as recommended.

| # | Decision | Answer |
|---|---|---|
| 1 | PPL may work out gestational age from a due date, with the 40 weeks written in the plan | Yes. The sandbox findings may bring section 5 back to the owner |
| 2 | Record age may be limited in hours | Yes |
| 3 | `admit episode earlier`: different pregnancies are separate facts, one that establishes is enough, and records never give "no" | Yes. Decision 6 later limited "never" to records |
| 4 | A plan may say when a result is too early; the provider's own mark on a reading waits | Yes |
| 5 | Gestational age at the date of an event | Yes. It needs no new kind of sum |

The review raised a sixth question, which the owner answered later the same day.

| # | Decision | Answer |
|---|---|---|
| 6 | When the provider is asked about all earlier pregnancies and answers "no", does that count as "no"? | Yes. It is the provider's own statement, not a missing record read as "no" |

This changes no parser card. It takes effect in the slice that gives `earlier` its effect.

## 12. Still not covered

Named so that nobody assumes they are. Each waits for a care plan that needs it.

- Counting and spacing, such as "two occasions at least 4 hours apart". This is the next one worth designing.
- Time between two past events (GBS:45), trends and baselines, repeating schedules (HDP:392) and deadlines (HDP:572).
- Dates known only to the month or year. They are unreadable today. The original text is kept, so this can be relaxed later.
- Outside the language: what runs a plan again when only time has passed, and whose local date is "today".

## 13. Checks made

- **Verified:** 18 date expressions in the official CQL compiler and engine ([`time-addendum-cql-check.mjs`](../records/pathway-language/foundation/time-addendum-cql-check.mjs)): all as expected. They cover sections 3, 5 and 6 and the edges in section 7. `reaches`, `at`, `on`, `earlier`, `counts` and `missing` are free names in CQL. `from`, `not`, `within` and `after` are CQL keywords; PPL uses them only inside clauses, as SPEC R-LANG-1 allows. None starts a statement.
- **Verified:** a small model of the rules ([`time-addendum-check.mjs`](../records/pathway-language/foundation/time-addendum-check.mjs)) tests R-AGE-2, R-AGE-3 with dates after the run, R-EARLY-3 and R-EARLY-4 in days against every possible order on a day, and the values and causes of R-HIST-4 and R-HIST-5. For R-DUE-2, R-DUE-4 and R-AT-2 it only confirms that the sums agree with each other. T5b shows that no wrong answer is given while the order is open, not that the doubt is as small as it could be. The model does not cover an empty history, gaps, `inadmissible`, the hours form of R-EARLY-4, `use` on due dates, records that only might be admitted, provider's answers, or an unknown event. It is a model, not the engine.
- **Reviewed** by a separate agent on 2026-12-30. It found seven blocking gaps: undated results and results dated after the run got through; same-day order was undefined; a disagreement could be reported as `indeterminate`; provider's answers had no defined effect; and `earlier` had two readings and no meaning on readings and events. R-AGE-3, R-HIST-2, R-HIST-5, R-HIST-7, R-EARLY-4, R-CAUSE-1 and R-ANS-1 to R-ANS-3 are the repairs. A second review the same day confirmed most of them, and found three more points: an old answer could outlive a new event, a same-day rule was not limited to days and weeks, and what a provider's "no" does had been written in without the owner. The first two are repaired, and the owner decided the third (decision 6). Its smaller findings are applied. These last repairs have not been reviewed again.
- **Verified:** the care-plan lines quoted here were read in the corpus.
- **Not checked:** no program with these clauses has been parsed. No clinician has read this.

## 14. Acceptance tests

| ID | Test | Proves |
|---|---|---|
| TA1 | `current within 72 hours`: 72 h 0 min counts, 72 h 1 min and 72 h 59 min are "too old", also across a clock change and with different offsets | R-AGE-1, R-AGE-2 |
| TA2 | A record with a date and no time: surely inside, surely outside, in doubt, and dated 1, 2 and 30 days after the run | R-AGE-3 |
| TA3 | `earlier`: a record of this episode; of another episode dated the day before, of and after the start date; one with no date; no start date refuses the run; `earlier` on a reading or event is an error | R-HIST-2, R-HIST-3, R-HIST-7 |
| TA4 | Yes in one earlier episode and no in another is established with no question; yes and no in one episode raises a question; only "no" is unknown. Under `use latest`, two episodes in both orders give the same result. A conflict, an unreadable record or a failed source is never reported as `indeterminate`, and `known` stays unknown. Only a record of this episode gives `inadmissible`. An answer of "Affirmed", and of "Denied", to each kind of question, and a new record in the episode after the answer | R-HIST-4, R-HIST-5, R-ANS-1, R-ANS-2 |
| TA5 | A due date and the matching recorded age agree on the day before, of and after each limit | R-DUE-2 |
| TA6 | Two due dates under `agreed` and `latest`; partial, absent and malformed due dates; not pregnant | R-DUE-3, R-DUE-4 |
| TA7 | Age at an event at 139 and 140 days, before the dating starts, and after delivery; each unknown cause of the reading and the event | R-AT-2 to R-AT-5 |
| TA8 | Each form one unit before, at and after its edge; two doses with a result between them; event missing, undated, and missing with `counts when missing`; a result with no date, and one dated after the run; a result and an event on one date, with both times in each order, and with one or no time; a provider's answer given inside the window, and the same answer after a new dose | R-EARLY-1 to R-EARLY-4, R-ANS-1, R-CAUSE-1 |
| TA9 | Every supplied record appears exactly once, with its reason and, if too early, the date from which a sample would count | R-EARLY-6 |
| TA10 | In an isolated copy, make `not within` look only at the latest event and confirm that TA8 fails | R-EARLY-3 |
| TA11 | Replaced on 2026-12-31 by VOCAB V22: `current within` is refused on every event | VOCAB R-TIME-5 |
