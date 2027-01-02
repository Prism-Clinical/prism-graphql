# The length of a named timeframe so far, and starts that differ

Date: 2027-01-02. Status: **the defaults were approved by the owner on 2027-01-02** ("ok for gestational age: yes to all"). The words that carry them, and the points marked Judgement, are this document's. Nothing is built. Branch `docs/ppl-timeframe-age`, on top of `docs/ppl-time-since-event`. Short name: AGE. It adds R-PREG-17 to R-PREG-23 to [PREG](2027-01-01-ppl-epic-pregnancy-design.md), whose other rules stay unless section 6 says so.

Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md). All patients are invented. Nothing here is clinical advice, and a clinician should confirm the defaults.

## 1. What was missing

The owner approved that a plan takes a gestational age from the pregnancy timeframe it names, and how the careful cases go. The language could not say four things that this needs:

1. Which start stands for the clinic's choice. R-PREG-2 took the first `starts` line with a date. With nothing chosen, an unchosen due date silently won over a written-down age that differed.
2. What to tell the provider about a start that is weaker than the others. The engine may not know the words.
3. That the plan knows the timeframe isn't going on now, although no end is on file.
4. That a written-down age belongs to a timeframe. In Epic it names no pregnancy, and P6.7n refuses a record type without the field of `one for each`.

## 2. What an author writes

```
definitions {
  period "Pregnancy"
    one for each pregnancy
    starts 40 weeks before "Chosen due date" settles
    starts 40 weeks before "Other due date"
    starts "value" before "Recorded gestational age" by date
    starts on "Last period"
      note 'from the last period only, no confirming ultrasound on file'
        when missing "Chosen due date", "Other due date", "Recorded gestational age", "Dating ultrasound"
    ends on "Birth or other end"
    lasts at most 44 weeks
    current while "Patient is pregnant"
}

reading "Gestational age": days of "Pregnancy"

reading "Age at delivery": "Gestational age" at "Delivery" from own start
```

Every name, number and text here is the author's. The same words describe any other timeframe.

## 3. The rules

- **R-PREG-17 `days of`.** `reading "N": days of "Period"` is a short form of `reading`. Its value is the number of calendar days from the first day of the current timeframe to the run date, counted as in R-ADV-1. It takes no other clause, and its unit is days. It has no value when no timeframe is current: Unknown(Inadmissible), reason "no current <name>".

  **It keeps every possible number.** When the first day could be one of several (R-PREG-19), or is known only to a month or year (R-PREG-7), the reading holds the number for each. A limit on it is true if it holds for every one, false if it fails for every one, and otherwise unknown, as R-PDATE-6 judges an event. So R-READ-6 makes a limit unknown only when the reading has no number at all, or when one of the possible starts would leave no current timeframe. The result prints the numbers: "178 or 172 days".

  If the timeframe or its first day is not known for another reason, such as a failed read, neither is the value, with the same causes. A plan that wants another way writes `advances daily` or `reaches` instead, and a plan that wants no such number doesn't write the reading. The result prints the first day, what it came from, the run date and the number.
- **R-PREG-18 `settles` on a `starts` line.** It marks a start that ends the matter.
  - The first line with `settles` that has a record in the timeframe gives the start, wherever it stands among the lines. The others are only compared with it.
  - If no such line has a record, and every read was complete, **every** other `starts` line counts, and so does every record that the `use` of its event leaves. The order of the unmarked lines has no meaning.
  - An author who wants one start to go before another marks both, in that order. With every line marked, the first that is on file is used, as R-PREG-2 had it.
  - Records that differ within the line that settles are several possible starts. A line that settles and can't be read makes the start unknown. Neither falls through to another line.
  - A record whose date can't be read, on an unmarked line, makes the start unknown too, Unknown(Invalid), because it may hold a different date. Beside a line that settles it changes nothing, and it is shown as a date that could not be compared.
  - If a read behind any event of the period failed or isn't complete, the start is unknown with that gap as its cause, and no other line takes its place. The clinic's choice may be what wasn't read.
- **R-PREG-19 Starts that differ.** Starts differ when two of them cannot be the same day (DATES R-PDATE-7). If they could be, they don't differ, and the possible days are all that any of them allows.
  - Where a line settles: its start is used. Each other start is shown with its source and the number of days between them. No question.
  - Where none settles: each start is tried, in every item that uses the timeframe, `during` included. The same outcome for all is the outcome. Otherwise the item is Unknown(Conflicting), kind `dates-differ`. For a `days of` reading the outcome is that of each limit on it, and not the number.
  - **The provider is asked only where the answer could change a result for this patient.** That is the default for the start of a timeframe, and the exception to R-FLEX-21's default. The period takes the clause `disagreement`, with its three forms, to say otherwise.
  - The difference is always shown, asked or not.
  - The clause on the period covers its start, within one line and between lines. What an event gives to anything else keeps the event's own `disagreement`, and so does the event of `ends on`. An event that writes `disagreement` and is used for nothing but a start is an error, which says to write it on the period.
  - The question lists every start with its source, its record's date and the first day it gives. The answer is one of them, or another date for one of the events. It settles the records it lists (R-FIX-1).
- **R-PREG-20 `by date` on a `starts` line.** For an event whose record type lacks the field of `one for each`. Such a record is never given a timeframe (R-EPIC-18). Its start counts for the timeframe that its own `observed` date lies in. If that could be more than one, each is tried. If it lies in none, it makes a timeframe of its own, and two such that overlap are one timeframe with two possible starts. Without `by date`, the missing field is the error of P6.7n, and the message names these words. With a record type that has the field, or without `one for each`, `by date` is an error.
- **R-PREG-21 `note` on a `starts` line.** The author's own text, shown with the start and with every result that rests on it, when that line gives the start or one of the possible ones.
  - `when missing` names events. The note is then shown only if each of them has no record in this timeframe **and every read was complete**. A named event counts by the field of `one for each` or, if its record type lacks it, by its date.
  - If the read of a named event failed, or it isn't certain whether a record belongs to the timeframe, the note is not shown. In its place stands "could not check whether <event> is on file".
  - A note changes no value and no question. It is part of the identity of every item that uses the timeframe, because it says what a result rests on.
  - The engine doesn't understand the text. So a note without `when missing` gets a warning: "This text is always shown with this start. If it says that something isn't on file, name it after `when missing`." The clinician who reviews the plan sees each note beside its condition.
- **R-PREG-22 `current while "Name"`.** An optional clause of `period` that names one `define`. It can only take the current timeframe away. It never makes one, and never brings back one that has ended.

| The `define` is | What happens |
|---|---|
| Yes | The dates decide, as without the clause |
| No | The timeframe is not current. It is over, and its last day is any day from its first day to the run date. So there is no current number, and nothing is `during current` |
| Not known, because nothing about it is on file (`missing`, `inadmissible`) | The dates decide. The result says which: "Nothing about <Name> is on file", or "There are records about <Name> that this plan does not use". Then: "The dates alone say that <period> is going on" |
| Not known for any other reason: records disagree, are unclear or can't be read | It is not known whether the timeframe is current. Both are tried, and a `days of` reading is unknown, with these causes. Each question is asked by its own rules |

  - `current while "Name" or when <causes>` lists the causes that leave it to the dates, in place of `missing, inadmissible`. The words are those of `settles`.
  - `current only while "Name"`: every cause makes it unknown.
  - `current without check`: the plan doesn't look. The dates decide, and the result says "This plan does not check whether <period> is still going on".
  - A read that failed or isn't complete is never "nothing on file". It can't be listed, and it makes the answer unknown. This is a fixed rule already (FLEX section 2).
  - A `days of` reading needs one of these on its period. Without it, `MISSING_CLAUSE` at the period says why: a number that nobody ended would go on growing (the reason of R-ADV-0). Any other use of the period works without it.
  - The `define` may not rest on an item that uses the same period. That is an error, and it makes a circle impossible.
  - **An old "no".** So that item can't say `during` this timeframe, and a negative test from before it would still take the number away. The plan limits the age of the record with `current within`. An item beneath the clause that has `admit episode any` and no `current within` gets a warning: "An old record could say that <period> is not going on. Add `current within`." `use latest` isn't enough for that: it lets a later "yes" win, but with no later record the old "no" still stands. *(Judgement.)*
- **R-PREG-23 The number at a past event.** `reading "N": "Reading" at "Event"` (R-AT-1) also takes a `days of` reading. Two timeframes can be meant, so the plan may say which:

| The plan writes | Counted from | For |
|---|---|---|
| `… at "Event" from own start` | The first day of the timeframe that the event lies in, earlier or current. In none: Unknown(Inadmissible), reason "not during any <name>". More than one possible: each is tried at the limit | The age at a delivery |
| `… at "Event" from current start` | The first day of the current timeframe or, if none is current, of the latest one. An event before it gives a number below zero (R-AT-4) | "Diagnosed before 20 weeks of this one" |
| Nothing | As `from current start`, but only if the event certainly lies in no earlier timeframe. If it does or may, the number is not known: Unknown(Inadmissible), reason "<Event> may belong to an earlier <name>. The plan does not say which is meant" | |

  - The first and last day of a timeframe are inside it, so a delivery lies in the timeframe that it ends.
  - R-PREG-22 doesn't take this number away: that is about today, and the age at a delivery is still a fact (R-AT-3). For "the current timeframe" the dates decide here.
  - Possible starts that differ are kept, as in R-PREG-17. R-AT-5 and R-AT-6 hold unchanged.
  - On a base reading with `advances daily` or `reaches`, `from …` is an error: there is only one start.
  - The result names the timeframe it counted from. The clinician reads "counted from the start of the <name> it lies in" or "counted from the start of the current <name>, also for an event before it".

**No rule holds a word or a number about pregnancy,** and no message does.

## 4. Examples

"From 38 weeks" is 266 days. **Verified** by [`timeframe-age-check.mjs`](../records/pathway-language/foundation/timeframe-age-check.mjs), which works these examples out by the rules of section 3 and is not an engine.

| Patient | Run on | Result |
|---|---|---|
| Lena: due 14 and 20 April 2027, none chosen | 2 January 2027 | 178 or 172 days. No either way. Both dates shown, no question |
| The same | 2 April 2027 | 268 or 262 days. Not known, and the provider is asked |
| The same, with 14 April chosen | 2 April 2027 | 268 days: yes. "Other due date would begin it 6 days later" |
| Due 14 April, not chosen, and "24 weeks" written down on 1 December 2026 | 15 March 2027 | 250 or 272 days. Not known, and asked. Before, the due date won and the answer was a silent no |
| The same, with 14 April chosen | 15 March 2027 | 250 days: no. The written-down age would begin it 22 days earlier |
| Ana: only a last period, 14 July 2026. "Patient is pregnant" is yes | 8 April 2027 | 268 days: yes, with the note |
| The same, and nothing says whether she is pregnant | 8 April 2027 | The same, and "Patient is pregnant is not known" |
| The same, and the plan knows that she isn't | 8 April 2027 | No current number. Nothing is during the current pregnancy |
| The same, and two records differ on whether she is | 8 April 2027 | Not known, and the provider is asked |
| Mia: due 17 March 2026, gave birth on 10 March 2026, pregnant again since 14 July 2026. Age at delivery, `from own start` | 2 January 2027 | 273 days: "before 37 weeks" is no |
| The same, with nothing written | 2 January 2027 | Not known. Counted from the current pregnancy it would be 126 days below zero, and "before 37 weeks" a wrong yes |

## 5. Is the exception right for every timeframe?

The language can't say "for pregnancy dates", so the exception covers the start of any named timeframe. **I agree with that reading.** *(Judgement.)* Nothing is hidden, because the difference is always shown, and no result of the day rests on a guess, because each start is tried. Two kinds of timeframe exist for which an author should write `disagreement asked always`:

- **The two dates may be two events.** "Three months after a clot", with clots dated 3 March and 3 May: perhaps one clot with a wrong date, perhaps two. No result differs today, but the chart may lack a whole event.
- **The plan is run once, and acts later.** "Seven days of an antibiotic" with starts of 1 and 3 May, seen on 4 May: both say "still going on", so nobody is asked. On 9 May they differ, and nobody runs the plan again. For a pregnancy this matters less, because the plan is run at each visit.

The author's guide should name both. Neither needs a rule for every plan.

## 6. What this changes

| Text | Change |
|---|---|
| PREG R-PREG-2 | Rewritten: `settles`, every start tried, and the question only where it matters |
| PREG R-PREG-1, R-PREG-3 and R-PREG-5, the example, and the tables of section 5 and 7 | Pointers and the new clauses |
| FLEX R-FLEX-21 | Its table gets the default for the start of a timeframe, and `period` takes the clause |
| SPEC R-FIX-6 | Names the exception. R-FIX-4 points to it, and so do T13 and T15 |
| SPEC R-LANG-5, R-LANG-11 | The new optional clauses. The order of `starts` lines has a meaning only among those that settle |
| VOCAB R-ADV-3, R-READ-6, TIME R-AT-1 | One more calculation that exists, a reading that keeps several numbers, and one more reading that `at` takes, with `from …` |
| REVIEW 8.2 | The clinician's sentences for `settles`, for the default and for `current while` |
| Cards P6.7o, P6.7q, P6.11, P6.24 | Each has a line marked [AG] where its text said otherwise |

**No program changes its meaning,** because nothing that uses `period` has an effect yet. P6.7n is built: its example needs `settles` on the first line once the word exists.

**For the small cards** of `docs/ppl-uti-road`:

| Card | Gets |
|---|---|
| P6.83 | R-PREG-18, without trying several starts: with none settled and two that differ, the start is Unknown(Conflicting) |
| P6.84 to P6.87 | Nothing of this |
| P6.112 | R-PREG-22 |
| P6.88 | R-PREG-17, with one number |
| P6.89 | The difference from a start that wasn't used (R-PREG-19, its first point), and R-PREG-20 |
| P6.110 | R-PREG-21 |
| P6.111 | The rest of R-PREG-19, and the several numbers of R-PREG-17 |
| P6.113 | R-PREG-23 |

## 7. Ways considered

| Point | Taken | Not taken, and why |
|---|---|---|
| The chosen start | `settles` on a line | Levels, or "first with a date, but ask": two mechanisms. With `settles` on several lines, one word gives both an order and a level |
| The note | The author's text, with `when missing` | A fixed sentence of the engine: it would have to know what an ultrasound is. Text alone: nothing would stop a plan from claiming that something isn't on file when it never looked |
| Not going on now | On the `period` | `while` on the reading: the age would be gone, and `during current` would still take records as being from the current pregnancy |
| Not known whether it is going on | The dates decide only when nothing is on file | The dates decide for every cause: with one record that says she miscarried and one that says she is pregnant, the plan would go on with 38 weeks. Evidence that disagrees decides nothing (R-FIX-4) |
| A written-down age | A `starts` line, `by date` | A second check that compares two readings: a second place for the same rule |

## 8. Checks, and what is untested

- **Verified:** the program of section 2, and each other form of section 3, were read by the parser of `feat/ppl-trial` (1aade905) with these words added in a throwaway copy. There was no error and no second reading. The other 1,555 tests of `src/__tests__/text` passed unchanged. The one new word in the clauses is `note`; `disagreement` and its words are those of P6.24. No record type has a field called `note`.
- **Not verified:** the rules were not built. R-PREG-20, the note's condition and `or when` were not modeled.
- **Not known:** whether a clinic's Epic sends a written-down age as a measurement, and under which code; and which record says that an ultrasound confirmed the dates. P3.1f should look for both. Until then a plan on Epic can leave those lines out. Its note must then not speak of an ultrasound.
- An age that was written down in whole weeks is up to 6 days short, so it will often differ from a due date. It is shown and mostly not asked. How many days apart still counts as the same is not designed.
- A second reading on 2027-01-02 found that the first version contradicted Lena's example, and that it gave Mia a wrong yes. Both are corrected, with five smaller points. `from own start` and `from current start` were read by the same parser afterwards.
- "During an earlier pregnancy, at 30 weeks" needs the event to pick a record of that pregnancy. An `event` takes `during current` only (R-PREG-5), so a plan can't yet ask for the number at each of several earlier events.
