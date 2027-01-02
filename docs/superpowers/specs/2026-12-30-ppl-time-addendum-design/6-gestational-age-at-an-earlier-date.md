## 6. Gestational age at an earlier date

**Sources.** HDP:60 "Hypertension diagnosed before pregnancy OR before 20 weeks' gestation, persisting >12 weeks postpartum" (only the first part is about age). CHTN:14 uses the same cut-off.

```
reading "Age at diagnosis": "Gestational age" at "Hypertension diagnosed"

define "Diagnosed before 20 weeks":
  "Age at diagnosis".quantity < 20 weeks
```

- **R-AT-1** `reading "N": "Reading" at "Event"` is a short form of `reading`. The first name must be a reading with `advances daily` or `reaches`, or a `days of` reading ([AGE](../2027-01-02-ppl-timeframe-age-design.md) R-PREG-23), and the second an `event`. It takes no other clause, except that on a `days of` reading it may say `from own start` or `from current start`, because two timeframes can be meant. It is read as `.quantity` in a limit define, like any reading, so the condition stays plain CQL.
- **R-AT-2** The value is the reading's value worked out for the event's calendar date instead of the run date. A recorded age is counted backwards or forwards from the day it was recorded. For one reading, the age at an event plus the days since the event is the age now (Verified: model).
- **R-AT-3** The base reading's `while` is not applied. It asks whether the pregnancy is going on today, and an age at delivery is still a fact afterwards. Every other clause of the base reading applies unchanged, `current within` included: a limit the author wrote is never dropped in silence. A plan that needs the age at a date long past names a reading with no such limit.
- **R-AT-4** The value may be below zero, which means the event came before the dating starts. So a diagnosis five years earlier is "before 20 weeks", which is what HDP:60 asks. The result prints it as "before <name of the reading> starts" and never as a negative age (wording: [FLEX](../2027-01-01-ppl-plan-defaults-design.md) R-FLEX-16). To see such an event, its statement must admit other episodes.
- **R-AT-5** If the reading's records or the event are unknown, so is the value, with the causes of both. Each cause from the event says that it is the event's (R-CAUSE-1). An event known only to the year or month gives a span of ages, judged at the limit: "2019" can be "before 20 weeks" ([DATES](../2026-12-31-ppl-partial-dates-design.md) R-PDATE-6; owner, 2027-01-01).
- **R-AT-6** An event after the birth gives an age that keeps growing. A plan that means "during pregnancy" also needs `sequence` with the delivery (R-SEQ-1). The compiler cannot know this, so the clinician's view shows the age as "counted from the same start as <name of the reading>, also after that has ended" (R-FLEX-16).

A culture taken in a gestational window works the same way: an `event` dated by collection, and an age at that event. The evidence item and the event choose the same record only if their selecting clauses and `use` are the same (compare R-READ-8). So the author writes both alike.

