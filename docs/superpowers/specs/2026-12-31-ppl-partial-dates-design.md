# PPL partial dates: a date known only to the year or the month

**Status:** approved by the owner on 2027-01-01, all four decisions of section 7 ("yes to all"). The rules are now named in the specs they change, and cards P3.0c and P6.7f are in the plan. Nothing is built.
**Branch:** `docs/ppl-partial-dates`, from `docs/ppl-clinic-date-cards` at `f5489a2c`.
**Fills the gap named in** TIME section 12 and card P6.7d ("this needs a design of its own").
**Short names:** SPEC = [text foundation](2026-12-24-ppl-text-cql-foundation-design.md). VOCAB = [clinical vocabulary](2026-12-27-ppl-clinical-vocabulary-design.md). TIME = [time addendum](2026-12-30-ppl-time-addendum-design.md). IMPROVE = [language improvements](2026-12-30-ppl-language-improvements-design.md). DIS = [records that disagree](../records/pathway-language/foundation/disagreement-handling.md). Cards are in the [foundation plan](../plans/2026-12-24-ppl-foundation/README.md).

Labels: **Verified** (run or read on 2026-12-31), **Reported** (a source says so), **Judgement** (a design call the owner can change). Examples are invented. Nothing here is clinical advice.

## 1. Summary

A chart may say only "2019" or "December 2026". Today PPL cannot read that, so the fact is unknown even when no day in 2019 could change the answer.

**The proposal in one sentence:** a year stays a year, it stands for every day in it, and the plan goes on when all of those days give the same answer.

The owner already decided this for a date that is missing altogether (VOCAB R-TIME-8). A partial date is the same case with fewer possible days, so this design extends that rule and adds no second one.

The owner's four decisions are in section 7. Four questions only a clinician can answer are in section 8.

## 2. What it does for one patient

An invented patient. The plan runs on 2026-12-31. Her due date is 2027-04-20, so she is 24 weeks 2 days today, and 20 weeks fell on 2026-12-01.

**"Was hypertension diagnosed before 20 weeks?"**

| The chart says | Possible days | Today's design | This design |
|---|---|---|---|
| `2019` | All of 2019 | Unknown | **Yes.** Nobody is asked |
| `2026-11` | 1 to 30 November | Unknown | **Yes.** Nobody is asked |
| `2026-12` | 1 to 31 December | Unknown | **No.** Nobody is asked |
| `2026` | 1 January to today | Unknown | Unknown. The provider is asked for a closer date |
| Nothing | Any day up to today | Unknown, and asked | The same |

**"Is there a culture from the last 5 weeks?"** (on or after 2026-11-26)

| The chart says | This design |
|---|---|
| `2019` | Too old, set aside |
| `2026-12` | Counts |
| `2026-11` | Unknown. The provider is asked for a closer date |

**"What does the latest record say?"** A dated "no" of 2026-03-05 beside a "yes" of `2019` gives "no". Beside a "yes" of `2026`, the answer depends on the day, so the provider is asked.

**How common it is.** In Epic's test patients one allergy start is a year only (`2010`), no value is a year and month, and 53 of 72 problems have no start date at all (Reported, [sandbox check](https://claude.ai/artifact/QqZ9oiwpM7Px3p9ixgghBt)). The test patients are few and hand-made, so a real clinic is likely to hold more. The larger use may be the provider's own answer: asked when an old diagnosis was made, a provider often knows only the year.

## 3. What stays as it is

- No date is ever invented. `2019` never becomes 1 January 2019, for storing, comparing or showing.
- A full date without a time stays a date. `2019` has no time and no time zone, and is never converted.
- "Today" is the clinic's local date, supplied by the caller. The run date, the start of the current episode and `today` in a case file must still be full dates.
- When the source entered a record, and when Prism stored it, never decide anything (SPEC R-REC-6). An entry date would show that a diagnosis was made no later than that day, which could settle a few more cases. This design does not use it, because the owner decided that no rule reads those dates.
- Counting days and gestational age works as approved. Only the date that goes in can be less exact.
- The recorded date of a gestational age (VOCAB R-ADV-2) and a due date (TIME R-DUE-3) must still be full. A year or month there leaves the reading unknown, as today. *(Judgement: every age in the plan hangs on that one date, and "due in April" is not a dating. It can be relaxed later.)*

## 4. The choices

### 4.1 How a partial date is stored

| Option | For | Against |
|---|---|---|
| A. As unreadable, with its text (today) | No change | The gap itself |
| B. As the first or middle day of the year | Simple | Invents a date. Ruled out by the owner's decision |
| C. As two dates, first and last possible | One form for any span | Loses how the date was known. "2019" and "1 January to 31 December 2019" look alike |
| **D. As what it is: a year, or a year and a month (recommended)** | Nothing added or lost. The possible days are worked out when needed | One more kind of date for each rule to handle, all in the time module |

### 4.2 Where "every possible day gives the same answer" is judged

VOCAB R-TIME-8 judges at the item. That is enough for "is this record too old" and "which record is the latest". It is not enough for the time since an event, or the age at an event, because those numbers differ for every day in 2019. The first example above would still be unknown.

| Option | For | Against |
|---|---|---|
| A. At the item only | Smallest change | "Diagnosed in 2019" still cannot be placed before 20 weeks, which is the case that raised the question |
| **B. At the item, and for an event at each limit that reads it (recommended)** | Solves that case. Official CQL gives the same answers (Verified, section 9). Every limit already stands alone under its own name (VOCAB R-LIM-2), so there is one clear place to judge | The result must show a span, such as "between 7 and 8 years" |
| C. Run the whole plan once for each possible day | Settles a few more cases, where two limits together cover every day | Much more work with several records, and hard to explain to a provider |

### 4.3 What a provider may answer

| Option | For | Against |
|---|---|---|
| A. A full date only (card P6.7d as written) | Simplest | A provider who knows only "2019" must leave it blank or invent a day |
| **B. A day, a month or a year (recommended)** | Honest, and often enough | The answer may not settle it, and the same question then stays open |
| C. Also "before" or "after" a date, or "before this pregnancy" | Covers the vaguest memory | Which day a pregnancy starts, for this purpose, is a clinician's question (section 8) |

Option B can grow into C later without changing anything stored.

### 4.4 A year beside a full date inside it

Two records of one diagnosis say `2019` and `2019-06-14`, and the plan says the records must agree (`use agreed`).

| Option | For | Against |
|---|---|---|
| A. They disagree; ask the provider | Never misses a real difference | Asks about two entries that fit. The owner's rule is for records that disagree, and these do not |
| B. They are the same; use 14 June | No question | Assumes something no record says. There may have been two events |
| **C. They fit: no disagreement, and no assumption either (recommended)** | Goes on if every day in 2019 gives the same answer. Otherwise asks for the date | A little harder to explain |

`2019` and `2020-06-14` cannot be the same day. That is a disagreement, and it goes to the provider as always.

## 5. The rules

### Stored

- **R-PDATE-1** A clinical date field of a record (`observed`, or a date field that `dated by` names) holds one of: a full date, with or without a time; a **partial date**; `Absent`; or `Malformed`. A partial date is a year (`2019`) or a year and a month (`2026-12`), kept exactly as that. A month without a year, a season, "about 2019", an age such as "at 30" and a span of dates are not partial dates. They stay `Malformed` with their text kept.
- **R-PDATE-2** `2019`, `2019-01` and `2019-01-01` are three different values and have three identities. A date sent as 1 January is 1 January: there is no guess that it stands for a year, as there is none for midnight UTC (P3.0a).
- **R-PDATE-3** `recorded` may be partial too. It is shown and decides nothing.

### Compared

- **R-PDATE-4** A partial date stands for every calendar day in it, up to and including the run date. If all of it is after the run date, it is a date after the run, and the item is Unknown(Invalid) as before (VOCAB R-TIME-6).
- **R-PDATE-5** VOCAB R-TIME-8 applies to it, with those days as the possible ones. The same outcome for every day is the item's outcome. If the outcomes differ, the item is Unknown(Invalid), with the new reason "date not exact enough". This holds for `current within`, `use latest`, `use first`, `counts from`, `not within` and `episode earlier`. Under an hours limit the possible moments run from the start of the first day to the end of the last, as TIME R-AGE-3 sets them for one day. Where no clause needs the date, the record is used and shown with its partial date.
- **R-PDATE-6** **An event is judged at each limit.** An event whose date is partial or missing has a first and a last possible day. With `use latest` these are the latest of its records' first days and the latest of their last days; with `use first`, the earliest of each. A limit on `.elapsed`, or on the age at that event (TIME R-AT-1), is true if it holds for every day between, false if it fails for every day, and otherwise Unknown(Invalid), "date not exact enough". This replaces the last sentence of R-TIME-8 for events. Under `elapsed hours` the possible moments run from the start of the first day to the end of the last, as R-PDATE-5 has it (VOCAB R-EVT-5, changed 2027-01-02).
- **R-PDATE-7** With `use agreed` on an event, records disagree if two of them cannot be the same day: Unknown(Conflicting), `dates-differ`. If all could be the same day, they do not disagree, and the possible days are all the days that any of them allows.
- **R-PDATE-8** `sequence` (IMPROVE R-SEQ-1) is true if every possible day of the later event is after every possible day of the earlier one, false if every one is before, and otherwise Unknown(OrderUnclear).

### Shown

- **R-PDATE-9** A partial date is always shown as what is known: "2019 (month and day not known)" or "December 2026 (day not known)". A first or last possible day is never printed as the record's date.
- **R-PDATE-10** A number worked out from a partial date is shown as a span: "between 7 and 8 years ago", "before <name of the reading> starts", or "20 weeks 0 days to 24 weeks 2 days". When a partial date was enough, the "why" view says so: "any day in 2019 gives the same answer".

### Asked about

- **R-PDATE-11** The date question of P6.7d also covers a record whose chart date is partial. The conditions are the same: it is asked only if the days still possible could change this patient's result (SPEC R-FIX-6). For an event that means a limit or a sequence that matters. The question shows what the chart says, "2019 in the chart", and asks for a closer date. It does not say which day would tip the answer, so that it does not lead the provider.
- **R-PDATE-12** A provider may answer with a day, a month or a year. If the answer still leaves the result open, the question stays open and shows what was given. A provider who knows no more leaves it so, and the item stays unknown. It never becomes "no".
- **R-PDATE-13** An answer to a partial chart date must lie inside it and be more exact. For `2019`, `2019-06` and `2019-06-14` are accepted, and `2020` is refused with "the chart says 2019". A chart date that is wrong is corrected in the chart. The result shows both: "2019 in the chart; 14 June 2019 supplied by Dr. Example".
- **R-PDATE-14** When a provider has supplied a year or month and the question is still open, any provider who may answer can give a closer date inside it. No reason is needed, because nothing is contradicted. The first entry stays visible, and its provider is told and can doubt the new one. A date outside what the first provider gave is still a doubt or a replacement, under the table of P6.7e. While a partial date is in doubt, the dates to try are all the days that each given date allows.
- **R-PDATE-15** A supplied day, month or year belongs to one version of the record, as the owner decided for every supplied date (SPEC R-FIX-1). When the record changes, the date stops counting, and the provider is asked again only if the date still matters. That question shows the date given for the earlier version, with who gave it and when, as history and never filled in, as P6.7d does for a date that was taken back. *(Judgement. It matters more with Epic: Epic sends no version numbers, so the full Epic records design, not approved yet, makes a version from the record's content, and any change to the record makes a new one. Carrying the date over by itself would be quicker for the provider, but could attach an old answer to changed facts, and would change the owner's decision.)*

## 6. What changes elsewhere

### 6.1 Earlier decisions this changes

Three of the owner's decisions of 2026-12-31 are widened, as the owner approved on 2027-01-01. None is reversed.

| Decided | Change |
|---|---|
| A provider supplies a date only where the chart has none, "not one that is there but cannot be read" (SPEC R-FIX-1) | Also where the chart has only a year or month. A date that truly cannot be read stays as decided |
| A different date from a different provider is a doubt, unless they say it replaces the first (P6.7e) | A closer date inside the first provider's year or month is neither |
| An undated event always leaves the item unknown, because its `elapsed` changes with the date (VOCAB R-TIME-8, last sentence) | Judged at the limit instead. This follows the owner's own rule, that a date which cannot change the answer does not block |

### 6.2 Rules and cards

Made on this branch on 2027-01-01; lines in cards are marked [PD]. Checked against finished phase 2 (`feat/ppl-phase2`, 3225b180): it reads no date, and refuses `use`, `current within`, readings and events by name, so nothing in it changes. Two cards are new. The draft had said that none was needed, but a card of its own keeps each change small and easy to review.

| Place | Change |
|---|---|
| VOCAB R-TIME-3, R-TIME-8, R-EVT-4, R-CASE-V2; TIME R-AT-5 and section 12; DIS R-DIS-2a; IMPROVE R-SEQ-1; SPEC R-FIX-1, R-FIX-6 | Point to the rules above. Every other rule that needs a date goes through R-TIME-8 |
| **P3.0c** (new) | Reads `2019` and `2026-12` as partial dates, and gives the first and last possible day up to the run date |
| P3.0a | Points to P3.0c. One more test file, added by phase 2, has to stop using `Date.now` |
| P3.1, P3.10 | The date fields of R-PDATE-1. The partial date is in the record's identity as written |
| P3.1b | A year or month from Epic is passed on as a partial date. How Epic is read belongs to the full Epic records design |
| P3.3 | A case may write `observed: @2019` or `@2026-12`, which are CQL's own forms |
| P6.7b | Its function takes a first and last possible day for a record, beside "every date" and "these dates". Its test that `2019` stays unknown on its own changes: one "yes" of `2019` is "yes" |
| **P6.7f** (new) | R-PDATE-9 to R-PDATE-15: answering with a year or month, and giving a closer date. P6.7d points to it |
| The later slices for events, ages and `sequence` | R-PDATE-6 to R-PDATE-8. They have no cards yet; the rows for the README say so |

## 7. Decisions by the owner, 2027-01-01

All four were decided as recommended.

1. **A year or month is used when it is enough.** "2019" stays "2019", and the plan goes on when every day in 2019 gives the same answer (4.1 D, 4.2 B).
2. **A provider may answer with only a year or a month, and may make a year more exact,** whether it is in the chart or from another provider. Both dates stay visible (4.3 B, R-PDATE-11 to R-PDATE-14).
3. **"2019" and "14 June 2019" do not disagree.** They fit. The plan does not assume they are the same event, and asks only if the day matters (4.4 C).
4. **"Before the pregnancy" is left out for now,** until a clinician answers question 2 below. It can be added later without changing stored records.

## 8. Questions only a clinician can answer

They are K30 to K33 in the [full list for a clinician](https://claude.ai/artifact/AJE7X98E6Fi2w2pJFB1XbC), in this order.

1. If a whole year lies before the cut-off, is the year enough to place a diagnosis before 20 weeks? Years are often remembered and not looked up, so should a year close to the cut-off be checked anyway? *(Adds to question 4 of the [diagnosis-date questions](../records/pathway-language/foundation/clinician-question-diagnosis-date.md).)*
2. Is "before the pregnancy" enough with no year? If so, from which day does the pregnancy count here: the first day of the dating, conception, or the first visit?
3. Are there facts for which a year or month must never be enough, even when it decides the rule? Examples to ask about are an anti-D dose, an antibiotic course and a severe allergic reaction.
4. When nobody can give a closer date and it does matter, what should the provider do: repeat the test, treat the fact as present, or decide case by case?

Question 4 matters most for daily use. This design leaves such a fact unknown, and the recommendation waits. Whether a provider may then answer the fact itself is already open as SPEC R-FIX-4, point d.

## 9. Checks made

- **Verified** in official CQL, with the project's CQL tools: `@2019 before @2026-05-10` is true, `@2026 before @2026-05-10` is null (unknown), and `@2027 before @2026-05-10` is false. A limit on the days since `2019` is true, and the same limit on the days since `2026-12` is null when the days fall on both sides. `@2019 = @2019-06-14` is null, and `@2019 = @2020-06-14` is false. So R-PDATE-5 to R-PDATE-8 agree with CQL. One difference: CQL does not cut a year off at today, and R-PDATE-4 does.
- **Verified** by a model: for 40,000 limits on random events with one or two records, `use latest` and `use first`, judging by the first and last possible day gave the same answer as trying every day.
- Not modeled: `use agreed`, `counts from`, `not within`, `episode earlier`, and two providers. The tests below cover them.
- **Reported:** FHIR, the format Epic sends, allows a year or a year and month wherever a problem's start date is given ([FHIR R4 data types](http://hl7.org/fhir/R4/datatypes.html)), and its own searches treat a date as the span it covers ([FHIR R4 search](https://hl7.org/fhir/R4/search.html)).

The check is [`partial-dates-check.mjs`](../records/pathway-language/foundation/partial-dates-check.mjs). It is throwaway and is not part of the library.

## 10. Acceptance tests

| Test | Shows | Rules |
|---|---|---|
| PD1 | `2019`, `2019-01` and `2019-01-01` are three values and come back as written. `2019-13`, `19`, "about 2019" and a year with a time are malformed, with their text | R-PDATE-1, 2 |
| PD2 | Every row of section 2 | R-PDATE-4 to 6 |
| PD3 | A year after the run is invalid. The year of the run stops at the run date | R-PDATE-4 |
| PD4 | For 1,000 small random items (fixed seed), every clause gives what trying every possible day gives, by a search that shares no helper | R-PDATE-5, 6 |
| PD5 | Under `agreed`: `2019` with `2019-06-14` goes on when the limit is certain for all of 2019, and asks when it is not; `2019` with `2020-06-14` conflicts | R-PDATE-7 |
| PD6 | A sequence of `2019` and `2020` is certain; of `2019` and `2019-06-14` it is unclear | R-PDATE-8 |
| PD7 | No output prints a first or last possible day as a record's date | R-PDATE-9, 10 |
| PD8 | Not asked when no possible day changes the result. Asked once when one does. An answer of `2026` that leaves it open keeps the question open | R-PDATE-11, 12 |
| PD9 | An answer outside the chart's year, or no more exact than it, is refused | R-PDATE-13 |
| PD10 | A second provider's closer date counts without a reason, and the first stays visible. One outside it is a doubt | R-PDATE-14 |
| PD10a | A changed record drops the supplied date. The new question shows it as history, and it is not used until a provider gives it again. Not asked if no day matters any more | R-PDATE-15 |
| PD11 | In an isolated copy, read `2019` as 1 January 2019, and confirm that PD2 and PD4 fail | R-PDATE-2, 5 |
