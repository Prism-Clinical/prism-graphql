# The age from a plan's named timeframe: what the cards must hold

The owner confirmed these defaults on 2027-01-02 ("ok for gestational age: yes to all"), as a second, independent review had changed them. Each is a default that a plan can change. A clinician should still confirm them. The examples are made up. This is not yet card text. The rules are in the design AGE, `docs/superpowers/specs/2027-01-02-ppl-timeframe-age-design.md` on `docs/ppl-timeframe-age` (R-PREG-17 to R-PREG-23).

## The defaults

1. **Only a last period on file.** The age is used, with the note "from the last period only, no confirming ultrasound on file".
2. **An old or ended pregnancy gives no age.** Nor is there a current age when the plan knows that the patient isn't pregnant now. Example: Ana's last period was 14 July 2026. She miscarried in September, and nobody recorded the end. On 8 April 2027 the sum would still say 38 weeks 2 days (268 days). Her age at a past event still works.
3. **Dates that disagree, and the clinic chose a due date.** The chosen date is used, and the difference is shown, also for a written-down age that differs.
4. **Dates that disagree, and nothing was chosen.** The disagreement is always shown. The provider is asked only where the dates would change the answer. Example: Lena has due dates of 14 and 20 April 2027. On 2 January she is at 178 or 172 days, so "from 38 weeks" (266) is no either way. On 2 April she is at 268 or 262 days, so the provider is asked.

## The cards

| Card | Holds | Needs |
|---|---|---|
| P6.83 | The start of a timeframe, with `settles` (R-PREG-18). With none settled and two that differ, the start is Unknown(Conflicting) until P6.111. A date on a counting line that can't be read, or a read that failed, makes the start unknown, and no other line takes its place | P6.7n |
| P6.112 | `current while`, `current only while` and `current without check` (R-PREG-22): default 2, second part. The compiler warns about an evidence item or a reading beneath it that has `admit episode any` and no `current within`, because an old "no" would still count. `use latest` doesn't help: with a negative test on 1 July, a last period on 14 July and no later record, the old "no" is still the latest | 83 to 86 |
| P6.88 | `days of`: the number of days of the current timeframe (R-PREG-17, with one number), and default 2, first part. Leaving the reading out is how an author turns it off | 44, 112 |
| P6.110 | Default 1: the author's `note` on a start, with `when missing` (R-PREG-21) | 88 |
| P6.89 | Default 3: the difference from a start that wasn't used is shown (R-PREG-19, first point), and `by date` (R-PREG-20) | 88 |
| P6.111 | Default 4: every start is tried, and the provider is asked only where they give different results (rest of R-PREG-19, with `disagreement` on a period). The reading keeps each possible number, and a limit is judged for all of them (R-PREG-17) | 69, 89, P6.11 |
| P6.113 | The number at a past event, counted `from own start` or `from current start` (R-PREG-23). With neither written, the number is not known when the event lies, or may lie, in an earlier timeframe. Where several starts are possible it is not known until P6.111 | 84, 88, 90 |

P6.112 comes before P6.88, because a `days of` reading without one of its three forms is an error. So no age can be given before a plan says whether it checks that the patient is still pregnant. Most of these cards add words to the language. Where reading the words and giving them their effect is more than a page, they are two cards.

P6.84 to P6.87 get nothing new from AGE. In P6.86 and P6.87, `during` follows P6.112 and P6.111 once those are built.

## Read with fresh eyes on 2027-01-02

A first reading found seven points, among them a limit that went against the design's own example and a birth at term that counted as "before 37 weeks". The design is corrected for all seven. A second reading of the corrected text found no contradiction with the approved rules, the defaults above or these cards. One small point is left, for P6.112:

- The warning says "Add `current within`". On an `event` that clause is an error (R-TIME-5), and a limit on `.elapsed` does the same work there. So the warning is for `evidence` and `reading` only. R-PREG-22 speaks of any "item beneath the clause" and should say so.
