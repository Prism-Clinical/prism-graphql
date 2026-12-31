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
