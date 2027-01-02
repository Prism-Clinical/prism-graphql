## 7. Results taken too early to trust

**Sources.** `time-acuity-reading-of-data.txt`, example 4: a lithium level is misleading until about five days after a dose change, and also if drawn sooner than about twelve hours after the last dose. The research review names a second case: an antibody screen soon after an anti-D injection. The figures are the sources', not settled here.

These run on different clocks and need two forms.

| Form | A record counts if it was observed | For |
|---|---|---|
| `counts from 5 days after "Dose changed"` | at least that long after the event | A result that must describe the situation **since** the event. An older one is about the old dose |
| `not within 12 weeks after "Anti-D given"` | before the event, or at least that long after it | A result that is unreliable for a while. One from before the event is still good |

The lithium level takes both: `counts from 5 days after "Dose changed"` and `not within 12 hours after "Dose taken"`.

- **R-EARLY-1** Both are optional clauses of `evidence` and `reading`. Each names an `event`. `not within` may be written more than once, for different events. The quantity is in hours, days or weeks. Days and weeks count by calendar date; hours compare moments. A record exactly at the far edge counts.
- **R-EARLY-2** `counts from` uses the event's own date, as its `use` chooses it. A record from before the event is set aside as "before the event", and one that is too soon as "too early".
- **R-EARLY-3** `not within` looks at **every** admitted record of the event, not only the one `use` chose. Each dose has its own window. In the model, looking only at the latest event would have trusted 8,824 of 100,000 random results that were too early (Verified). An event that can happen more than once should be written with `use latest`: with `agreed`, two doses are a disagreement, and the item waits for the provider. `counts from` with an event that says `use first` would ignore later changes, so the compiler warns about it. An event record settled by a provider's answer opens no window; the date in the answer does.
- **R-EARLY-4** **No date, no guess.** These rules are applied to each record that is left after `current within`.
  - A record with no usable date, or dated after the run, makes the item Unknown(Invalid), unless its date is missing and every possible date gives the same outcome (VOCAB R-TIME-8). This is stricter than R-TIME-6, which uses an undated record where no clause needs its date.
  - With days or weeks, if the record and the event fall on the same calendar date, their moments decide which came first. Under `not within`, if either has no time, the order is not known and the item is Unknown(Invalid). Under `counts from` the record is set aside either way.
  - With hours, a record or an event without a time stands for every moment R-AGE-3 gives it. If all of them give the same answer, that is the answer. Otherwise the item is Unknown(Invalid).
  - If the event is unknown, so is the item (R-CAUSE-1). A missing event is not proof that nothing happened. A plan that wants to accept that risk adds `counts when missing` at the end of the clause. It applies only when no event record matches and coverage is complete (IMPROVE R-KNOWN-8). The compiler puts it on the clinician's list of IMPROVE R-KNOWN-5.
  - If the item has no record left to judge, the event is not looked at, and the item keeps its own cause.
- **R-EARLY-5** *No longer needed since 2026-12-31: no `event` may have `current within` at all (VOCAB R-TIME-5, R-EVT-1).* The rule was that an event named by one of these clauses may not have it. Its reason still holds: otherwise an old dose could drop out while its window still covers the result, or a dose unchanged for a year would make the level unknown.
- **R-EARLY-6** The record is never deleted. It is listed as set aside, with its value, its date and the first date outside every known window, from which a sample would count: "too early; a sample from 2026-12-06 on would count". A result that was too early does not become reliable by waiting.
- **R-EARLY-7** If all records are set aside this way, the item is Unknown(Inadmissible). An `ask` that settles `inadmissible` lets the provider decide. So the plan says what is normally too early, and the provider judges this patient.
- **R-EARLY-8** These clauses act before `use` (section 8). So with `use latest`, a result that came too early does not replace an earlier reliable one. The reader sees both, with the reason.

