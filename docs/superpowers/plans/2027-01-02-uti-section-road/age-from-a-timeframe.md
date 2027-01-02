# The age from a plan's named timeframe: what the cards must hold

The owner confirmed these defaults on 2027-01-02 ("ok for gestational age: yes to all"), as a second, independent review had changed them. Each is a default that a plan can change. A clinician should still confirm them. The examples are made up. This is not yet card text.

## The defaults

1. **Only a last period on file.** The age is used, with the note "from the last period only, no confirming ultrasound on file".
2. **An old or ended pregnancy gives no age.** Nor is there a current age when the plan knows that the patient isn't pregnant now. Example: Ana's last period was 14 July 2026. She miscarried in September, and nobody recorded the end. On 8 April 2027 the sum would still say 38 weeks 2 days (268 days). Her age at a past event still works.
3. **Dates that disagree, and the clinic chose a due date.** The chosen date is used, and the difference is shown, also for a written-down age that differs.
4. **Dates that disagree, and nothing was chosen.** The disagreement is always shown. The provider is asked only where the dates would change the answer. Example: Lena has due dates of 14 and 20 April 2027. On 2 January she is at 178 or 172 days, so "from 38 weeks" (266) is no either way. On 2 April she is at 268 or 262 days, so the provider is asked.

## The cards

| Card | Holds | Needs |
|---|---|---|
| P6.88 | The age from the current timeframe, default 2 with both its parts, and the author's way to turn it off | 44, 83 to 86 |
| P6.110 | Default 1: the note on a start | 88 |
| P6.89 | Default 3: the difference from a start that wasn't used is shown | 88 |
| P6.111 | Default 4: every possible start is tried, and the provider is asked only where they differ | 69, 89, P6.11 |

**"Not pregnant now" belongs in P6.88 from the start.** Without it Ana gets a wrong age, and nothing in the result would show it. For the same reason P6.88 needs the end of a timeframe (P6.84), a missing start (P6.85) and the choice of the current one (P6.86), and not only the start.

## To settle when they are written

- **The engine knows no pregnancy, last period or ultrasound.** So the note of default 1 is the author's own text on a `starts` line, and the result shows it when that line is used. That is a small addition to `period` (P6.7n), and it changes the grammar. The engine itself can only say which line it used (R-PREG-2). A plan that doesn't look for ultrasounds must not claim that none is on file.
- **How a plan says "not pregnant now".** Suggested: the clause `while "Name"` that `advances daily` already has (R-ADV-0). One difference: here only a clear "no" takes the age away. When that fact is not known, the timeframe decides, because the owner's default speaks of what the plan knows. The compiler should insist that an author either writes `while` or says that the plan doesn't check. Otherwise a plan could leave it out without anyone noticing.
- **A written-down age** can be a `starts` line too: the day it was written down, less the age in its field. R-PREG-1 allows such a field. Then defaults 3 and 4 compare starts only, and need no second mechanism.
- **Which date the clinic chose.** R-PREG-2 takes the first `starts` line that has a date, and doesn't know which line stands for a choice. With nothing chosen, one unchosen due date would silently win over a written-down age that differs, and default 4 says that the difference can matter. So an author must be able to mark the line that settles it, or to put several starts on one level. This needs a small design before P6.89 and P6.111.

## Rules whose text must name the exception

Default 4 is an exception to "a disagreement is always asked". The language can't say "for pregnancy dates", so it has to be for **the start of any named timeframe**. It must hold wherever that start is used, also in `during`. Otherwise `during` would ask the question anyway.

1. **R-FLEX-21** (`docs/ppl-plan-defaults`) is the main place, because it holds the default. Its row "Nothing, or `disagreement asked always`" gets the exception: for the start of a named timeframe, writing nothing means `disagreement asked where it matters`.
2. **R-PREG-2** says "the provider is asked, as for every disagreement". That becomes "where it could change the result".
3. **R-FIX-6** lists a disagreement as asked whether or not it matters. It gets the same exception. R-FIX-4 states that default in full, so it needs a pointer.
4. **Cards P6.7o** (now P6.83) **and P6.11:** the test with due dates of 14 and 20 April expects a question always. P6.11 must not leave these questions alone.

None of these texts is edited here. Their newest versions are on `docs/ppl-plan-defaults` and `docs/ppl-time-since-event`, and a change on this branch would conflict with them.
