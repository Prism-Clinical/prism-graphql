## 3. Record age in hours

**Source.** PUS:319: "Blood type and screen current (<72 hours if high risk)". R-TIME-5 allows only `days` and `weeks`, and card P1.7 makes hours an error. Three days is not the same: by calendar date, a sample from 00:01 on the 24th still counts at 23:59 on the 27th, almost 96 hours later.

- **R-AGE-1** `current within <n> hours` is allowed wherever `current within` is. A record counts when its observed moment plus the hours is at or after the moment of the run. Both are compared as moments, using their UTC times.
- **R-AGE-2** The test compares moments. It does **not** count whole hours. `elapsed hours` works the same way since 2027-01-02 (R-EVT-5). Whole hours would let a sample of 72 hours 59 minutes pass a 72-hour limit (Verified: official CQL gives `hours between` = 72 there, while `observed + 72 hours >= run` is false).
- **R-AGE-3** First, a record whose date is after the run date, or whose moment is after the run, is Unknown(Invalid) (R-TIME-5). Then a record with a date and no time is judged by every moment it could stand for. If all of them are inside the limit, it counts. If all are outside, it is "too old". Otherwise the item is Unknown(Invalid). So one old record without a time does not block a plan for ever, and a doubtful one is never waved through. The possible moments run from the start of that date at UTC+14 to its end at UTC-12, and never past the run. *(Judgement.)* The price: such a record covers up to 50 hours, so under a limit of about two days or less it is often in doubt. Authors should use an hours limit only where records carry a time.
- **R-AGE-4** `days` and `weeks` keep counting by calendar date (R-TIME-5). `72 hours` and `3 days` are different limits and neither is converted to the other. The clinician's view says "72 hours" or "3 calendar days".
- **R-AGE-5** A program with an hours limit needs the run's time of day, as R-TIME-2 says for `elapsed hours`.

The limit includes its own edge: a sample exactly 72 hours old counts. PUS writes "<72". The difference is one instant, so no second form is added. *(Judgement.)*
### 3.1 When the chart has the date but not the time (new, 2027-01-02)

**Decided by the owner on 2027-01-02:** the care plan decides whether a missing time matters. By default the provider is asked for it. Asking only when the time could change the answer is the owner's rule for a missing date, used here too. The words of the clause and the calls marked Judgement are not the owner's.

Example: the chart says that the waters broke yesterday, with no time, and the plan acts at 18 hours.

```
event "Waters broke"
  …
  elapsed hours
  missing time asked where it matters
```

- **R-AGE-6** `missing time` is an optional clause on any item with a limit in hours: an `event` with `elapsed hours`, and an item with `current within <n> hours`. Elsewhere it is an error, because nothing there uses a time. It has the form of `disagreement` (R-FLEX-21), and is part of the contract's identity:

| The plan writes | When the record has a date and no time |
|---|---|
| `missing time asked always` | The provider is asked, also when no time could change the answer. For a plan where the time itself should be known |
| Nothing, or `missing time asked where it matters` | The engine tries every time that the day allows (R-AGE-3). If all give the same answer, that is the answer. If not, the provider is asked |
| `missing time not asked` | No question. If all give the same answer, that is the answer. If not, the limit stays not known, and the provider is told why |

- **Where the time does not matter at all**, the author counts days and not hours: `elapsed days`, with `>= 1 day`. No time is then needed, asked for or mentioned. A plan that needs both counts writes two events over the same records.
- **R-AGE-7 What no plan changes.** A time is never filled in by the engine: not midnight, not noon, and not the time at which the record was entered or stored. An answer that rests on a date alone says so: "date only; every time that day gives the same answer". A limit left open says "time of day not in the chart; it could change this result". This is the flag to the provider, and it is shown with each recommendation that it could change.
- **R-AGE-8 The provider's time.** It stands beside the chart's date, and the record does not change. It is an entry like a supplied date, with the same acts and checks (P6.7d, P6.7e): it can be corrected, taken back, and replaced by a second provider with a reason. It is a time at the clinic. One that would lie after the run is refused. So is one that the clock skipped that day; for one that came twice, the provider picks which. It counts for every item that uses that date of that record. It cannot change the date, which the chart gives. *(Judgement, from the owner's rules for dates.)*
  - Where the date is missing too, one question asks for the date and offers the time. If only a date is given and the time still matters, the time is asked for next, by the same rule.
  - A provider who does not know the time leaves it out. The limit then stays not known. It never becomes "no".

On 2027-01-02 at 09:00 in New York, with `>= 18 hours`:

| The chart says | `asked always` | Nothing written | `not asked` |
|---|---|---|---|
| 2027-01-01, no time | Asked | Asked | Not known, with the reason |
| The same, and the provider says 14:00 (19 hours) | Yes | Yes | |
| The same, and the provider says 16:00 (17 hours) | No | No | |
| 2026-12-31, no time | Yes, and still asked | Yes | Yes |
| 2027-01-01 at 14:00 | Yes | Yes | Yes |

**Not covered.** An answer such as "before noon". And a plan cannot yet say "if the time stays unknown, act as if 18 hours had passed"; it can only leave the limit not known. That would be a choice about the plan's safety, so it needs its own words and a place on the list that the clinician confirms.

The words `missing time …` have not been tried in the parser. There is no card yet.
