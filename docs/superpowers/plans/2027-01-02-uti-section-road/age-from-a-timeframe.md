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
| P6.83 | The start of a timeframe, with `settles` (R-PREG-18). With none settled and two that differ, the start is Unknown(Conflicting) until P6.111 | P6.7n |
| P6.112 | `current while`, `current only while` and `current without check` (R-PREG-22): default 2, second part | 83 to 86 |
| P6.88 | `days of`: the number of days of the current timeframe (R-PREG-17), and default 2, first part. Leaving the reading out is how an author turns it off | 44, 112 |
| P6.110 | Default 1: the author's `note` on a start, with `when missing` (R-PREG-21) | 88 |
| P6.89 | Default 3: the difference from a start that wasn't used is shown (R-PREG-19, first point), and `by date` (R-PREG-20) | 88 |
| P6.111 | Default 4: every start is tried, and the provider is asked only where they give different results (rest of R-PREG-19, with `disagreement` on a period) | 69, 89, P6.11 |
| P6.113 | The number at a past event (R-PREG-23). Waits for point 2 below | 88, 90 |

P6.112 comes before P6.88, because a `days of` reading without one of its three forms is an error. So no age can be given before a plan says whether it checks that the patient is still pregnant. Most of these cards add words to the language. Where reading the words and giving them their effect is more than a page, they are two cards.

P6.84 to P6.87 get nothing new from AGE. In P6.86 and P6.87, `during` follows P6.112 and P6.111 once those are built.

## Read with fresh eyes on 2027-01-02

The design holds, and it fits the approved rules and the defaults above. Its "not pregnant now" is narrower than what this list first suggested, and better: records that disagree decide nothing (R-FIX-4), so the age is then not known. Its text needs these corrections before the cards named are written:

1. **A limit is judged for each start, not the reading (P6.111).** R-PREG-17 says that the number isn't known when the first day isn't. R-PREG-19 says that an item is unknown when its starts give different outcomes. For Lena on 2 January the number is 178 or 172, so by both rules the reading is unknown and with it "from 38 weeks" (R-READ-6). Yet the design's own example, and the owner's, say a clear no. The reading must keep all its possible numbers, and each limit is judged for all of them, as R-PDATE-6 does for an event with an inexact date.
2. **The number at an event in an earlier timeframe can be a wrong yes (P6.113).** R-PREG-23 counts from the current timeframe when there is one. Example: Mia gave birth at term on 10 March 2026, and her current pregnancy began on 14 July 2026. Her "age at delivery" is then 126 days below zero, and "before 37 weeks" is yes. R-AT-4 wants that for a diagnosis made years before, and not for an event that belongs to an earlier timeframe. The design names the limit but not this danger. An author must be able to say which of the two is meant. Until then the number should be not known when the event lies, or may lie, in an earlier timeframe.
3. **A start that can't be read, on a line without `settles` (P6.83).** Nothing says what happens. It should make the start not known, as it did before, because that record may hold a different date.
4. **A read that failed (P6.83).** R-PREG-18 goes on to the other lines when no settling line "has a record". It should say: and every read behind those lines was complete. Card P6.7o has this, and the rule doesn't.
5. **An old "not pregnant" (P6.112).** The fact behind `current while` may not use `during` the same timeframe. So a negative test from before this pregnancy still counts, and takes the age away or makes it not known. That errs on the safe side, but it would happen often. An author needs `use latest` or `current within` there, and the compiler should warn when neither is written.
6. **R-PREG-3** still says that a timeframe with no end on file is going on if it isn't too long ago. It needs a pointer to R-PREG-22.
7. **"Nothing about it is on file"** is also said for `inadmissible`, where records exist but don't count. The sentence in the result should then say that there are records which this plan doesn't use.
