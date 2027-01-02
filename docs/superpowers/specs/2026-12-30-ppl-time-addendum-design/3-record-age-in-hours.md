## 3. Record age in hours

**Source.** PUS:319: "Blood type and screen current (<72 hours if high risk)". R-TIME-5 allows only `days` and `weeks`, and card P1.7 makes hours an error. Three days is not the same: by calendar date, a sample from 00:01 on the 24th still counts at 23:59 on the 27th, almost 96 hours later.

- **R-AGE-1** `current within <n> hours` is allowed wherever `current within` is. A record counts when its observed moment plus the hours is at or after the moment of the run. Both are compared as moments, using their UTC times.
- **R-AGE-2** The test compares moments. It does **not** count whole hours. `elapsed hours` works the same way since 2027-01-02 (R-EVT-5). Whole hours would let a sample of 72 hours 59 minutes pass a 72-hour limit (Verified: official CQL gives `hours between` = 72 there, while `observed + 72 hours >= run` is false).
- **R-AGE-3** First, a record whose date is after the run date, or whose moment is after the run, is Unknown(Invalid) (R-TIME-5). Then a record with a date and no time is judged by every moment it could stand for. If all of them are inside the limit, it counts. If all are outside, it is "too old". Otherwise the item is Unknown(Invalid). So one old record without a time does not block a plan for ever, and a doubtful one is never waved through. The possible moments run from the start of that date at UTC+14 to its end at UTC-12, and never past the run. *(Judgement.)* The price: such a record covers up to 50 hours, so under a limit of about two days or less it is often in doubt. Authors should use an hours limit only where records carry a time.
- **R-AGE-4** `days` and `weeks` keep counting by calendar date (R-TIME-5). `72 hours` and `3 days` are different limits and neither is converted to the other. The clinician's view says "72 hours" or "3 calendar days".
- **R-AGE-5** A program with an hours limit needs the run's time of day, as R-TIME-2 says for `elapsed hours`.

The limit includes its own edge: a sample exactly 72 hours old counts. PUS writes "<72". The difference is one instant, so no second form is added. *(Judgement.)*

