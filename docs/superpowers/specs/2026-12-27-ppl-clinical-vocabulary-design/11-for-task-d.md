## 11. For Task D

Task D decides how patients around a limit are chosen and shown. This is what it can rely on.

1. **Finding every limit.** The limit table (R-LIM-7) gives, for each end of each limit: its define, reading, comparison, value and unit as written, value in steps, whether the end is included, and source position. No limit exists outside it, because a quantity can be compared only in a limit define (R-LIM-1, R-LIM-2). Limits inside `note` or other free text are not limits to the engine.
2. **Smallest step.** Each reading declares it (R-READ-2). For gestational age it is one day. "Just below 38 weeks" is exactly 265 days, and the table states that value.
3. **Ranges.** "38-42 weeks" is `Interval[38 weeks, 42 weeks]`. Both ends are limits, each with its own entry and its own included flag. `[` and `]` include the end; `(` and `)` exclude it. The segments (R-LIM-8) give one patient group per stretch between limits.
4. **Patients in case files.** `today @YYYY-MM-DD` fixes the run date. A record gives `observed: @…` and `quantity: 265 days` (R-CASE-V1, V2). The simplest boundary patient is observed on the run date. Weeks-and-days is a display form only (R-LIM-6).
5. **Missing, unreadable, conflicting.** Unknown(Missing), Unknown(Invalid), Unknown(Conflicting) (R-READ-4). The limit define is then unknown with the same causes, and a recommendation it matters to is `Unresolved`. Never yes or no.
6. **Doses and durations.** Structured: drug, dose, route, frequency, duration, allergy items. Text: display name and `note` (R-MED-1).
7. **Plain-English readings.** One fixed reading per construct. Task D owns the surrounding screen wording.

| Construct | Reading |
|---|---|
| `R.quantity >= 38 weeks` | "R is 38 weeks 0 days or more" |
| `R.quantity < 14 weeks` | "R is less than 14 weeks 0 days" |
| `R.quantity in Interval[38 weeks, 42 weeks]` | "R is from 38 weeks 0 days to 42 weeks 0 days, both included" |
| `Interval[36 weeks, 38 weeks)` | "from 36 weeks 0 days up to, but not including, 38 weeks 0 days" |
| `advances daily while "P"` | "R is counted forward one day for each day since it was recorded, as long as P" |
| `use latest` | "Only the most recent measurement counts" |
| `use agreed` | "All records must agree. If they do not, the provider is asked" |
| `E.elapsed >= 1 week` | "7 days or more since E" |
| `E.elapsed >= 18 hours` | "18 hours or more since E" |
| `E.elapsed <= 72 hours` | "At most 72 hours since E, to the minute" |
| `current within 14 days` | "Only records from the last 14 days count" |
| No `current within` | "Records of any age count" |
| `dose Interval[50 'mg', 100 'mg']` | "50 to 100 mg each dose" |
| `frequency Interval[2, 4] per 1 day` | "2 to 4 times a day" |
| `frequency 1 per 8 hours` | "every 8 hours" |
| `frequency once`, `duration none` | "one dose only" |
| `duration Interval[5 days, 7 days]` | "for 5 to 7 days" |
| `allergy "A"` on a medication | "Not offered if A is recorded. Not offered until A has been checked" |

