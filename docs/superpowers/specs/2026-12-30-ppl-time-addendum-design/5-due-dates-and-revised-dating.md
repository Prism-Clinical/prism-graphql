## 5. Due dates and revised dating

**The gap.** VOCAB 5.3 starts from a recorded gestational age and moves it forward. It cannot start from a due date, and a due date appears nowhere in the approved designs. If records mostly hold due dates, no current plan could work out a gestational age.

### 5.1 Who does the sum

| Option | For | Against |
|---|---|---|
| A. The service turns a due date into a gestational-age record | No change to PPL | The sum happens where neither the clinician nor the result can show it. Each service must get it right. A revised due date needs every derived record rewritten |
| **B. PPL reads the due date (recommended)** | One sum, tested against CQL and printed in the result. A revision takes effect by itself. Section 6 comes with little more work | A third permitted calculation, beside counting days forward and time since an event |

Option B is a step past what the owner has allowed so far, so it was decision 1 in section 11. The sum itself is the one already approved, counted from the other end. A recorded age and the matching due date gave the same result at every date tried (Verified: model, 100,000 random cases).

### 5.2 The clause

```
reading "Gestational age"
  …
  unit days step 1 day
  use agreed
  reaches 40 weeks on dueDate while "Currently pregnant"
```

- **R-DUE-1** `reaches <quantity> on <field> while "Name"` is an optional clause of `reading`. The field is a date field of the record model. A reading has `advances daily` or `reaches`, or neither, never both. With `reaches`, `value` is an error and the unit must be days.
- **R-DUE-2** The value on a date is the quantity less the calendar days from that date to the due date. With a due date of 2027-01-26, the value on 2026-12-27 is 250 days, which is 35 weeks 5 days (Verified in CQL). It equals VOCAB's own example, 224 days recorded on 2026-12-01. After the due date the value goes on past 40 weeks.
- **R-DUE-3** `while` has the meaning of R-ADV-0. A due date that is absent, partial or malformed makes the reading Unknown(Invalid). So does a value below zero on the run date. A due date after the run is normal; an `observed` date after the run is still invalid.
- **R-DUE-4** **Revised dating.** `use` decides which record counts, by `observed`, the date the dating was made. With `agreed`, two different due dates are Unknown(Conflicting), kind `values-differ`, and the provider chooses. The answer is a due date, not an age, and R-READ-9 is read that way for a `reaches` reading; an `ask` on it also asks for a due date. With `latest`, a revision replaces what came before. Either way every gestational age in the plan, including those at past dates, is worked out again from the dating now in force. Nothing is stored from an earlier run.
- **R-DUE-5** The result prints the due date, the date it was made, the run date and the age, so a reader can see that a revision, and not the patient, moved a recommendation. In the model, revisions of up to 14 days changed "before 20 weeks" for about 2 in 100 random past dates. Showing that a result differs from one shown at an earlier visit belongs to the application.

The recommended starting point for authors is `use agreed`. A later scan does not always replace an earlier dating, and which one wins is a clinician's question (VOCAB section 12, question 6). If the source marks one due date as the working one, `concept in` can select it and the question does not come up.

**Limit.** A recorded age and a due date sit in two readings, and PPL does not notice if the two disagree. Until that is designed, a plan should use one of them. This matters because the owner wants every disagreement put to the provider. The sandbox check will show whether both forms occur for the same patient.

