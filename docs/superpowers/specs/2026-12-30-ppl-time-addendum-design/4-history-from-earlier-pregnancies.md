## 4. History from earlier pregnancies

**Sources.** GBS:16 "a previous infant with invasive GBS disease". GBS:81 "GBS colonization in previous pregnancy". HDP:250 "History of preeclampsia".

Such a fact reaches PPL in one of two ways, and they need different clauses.

| How it is recorded | Clause |
|---|---|
| A statement made in this pregnancy, such as a "history of" code | `admit episode same`. Works today |
| The original record, held in the earlier pregnancy | One of the two below |

- **R-HIST-1** `admit episode any` admits records from every episode and treats them as one set. Records that differ are a disagreement, as in SPEC R-FIX-4. It is for facts about the person that do not belong to one pregnancy. VOCAB already uses it for allergies. Card P1.7 left it out by mistake.
- **R-HIST-2** `admit episode earlier` (new) admits a record only if it belongs to a different episode **and** its `observed` date is before the date the current episode started. Only the record's date is compared. Whether the other episode is still open does not matter. A record from another episode on or after that date is set aside as "not from before this episode". Without this form, a positive culture from this pregnancy would count as colonization in a previous one.
- **R-HIST-3** The run context gains the date the current episode started. The caller supplies it. A program that uses `episode earlier` is refused without it, as a program is without a run date. A record from another episode with no usable date is one that *might* be admitted, and SPEC's rule for such records applies.
- **R-HIST-4** Under `episode earlier` each episode is judged by itself, with the item's other clauses. Two pregnancies that went differently are two facts, not a disagreement. If any one episode establishes the fact, it is established, whichever episode is newer. Records that differ **inside** one episode still go to the provider, even when another episode has established the fact. P6.7a's `use`, `only when`, "the latest records" (R-DIS-2a) and the record of what was set aside (R-DIS-6) all work inside one episode. A gap, such as a failed source, belongs to no episode and blocks the item as it does today.
- **R-HIST-5** `episode earlier` never gives "no" from records. Only a provider's answer can (R-ANS-2). A "no" about one pregnancy says nothing about another, and PPL cannot tell whether every pregnancy is on file. If no episode establishes the fact, the item is unknown with the causes of all its episodes together. An episode adds `indeterminate` only if its records, after `use`, all refute or all do neither. One whose records conflict or cannot be read adds `Conflicting` or `Invalid`. With no records at all the cause is `missing`. If the only matching records belong to this episode, the cause is `inadmissible`, as today. So `known … false when missing, inadmissible, indeterminate` lets a plan go on without the history, but never past an open disagreement or an unreadable record (IMPROVE R-KNOWN-1, R-KNOWN-3). A "no history of" statement made in this pregnancy belongs in a second item with `episode same`.
- **R-HIST-6** `episode any` and `episode earlier` go with `encounter any` only. With `encounter same`, `earlier` could match nothing, and `any` would say no more than `episode same`. Both are errors.
- **R-HIST-7** `earlier` is for `evidence` only. On a `reading` or an `event` it is an error, because two pregnancies would give two values and no rule says how to join them.

`earlier` says "an earlier episode", not "an earlier pregnancy". PPL does not know what kind of episode a record came from. The clinician's view therefore reads "recorded in an earlier episode of care". Where the code itself is about a pregnancy, as for preeclampsia, that is enough. A GBS culture code is not: a culture from an ordinary visit before this pregnancy would count. So GBS:81 cannot be written safely this way unless the service supplies only pregnancy episodes, or the plan uses a "history of" statement.

R-HIST-4 applies only where the author writes `earlier`. It does not decide the point P6.7a leaves for later, "any record that establishes it is enough".

**What this rests on outside PPL.** The service that calls PPL must give each pregnancy its own episode, with a start date. Whether care after the birth belongs to the same episode decides whether a postpartum plan can see the pregnancy's records with `episode same`. This design assumes it does. *(Judgement; question 2 in section 10.)* The start date must not be later than the day the pregnancy began. If a service sent the date of the first prenatal visit, a culture from week 6 would count as history.

**Added 2027-01-01.** Epic's records do not name their episode. For them, and for GBS:81, a care plan describes the timeframe itself and writes `during earlier` ([PREG](../2027-01-01-ppl-epic-pregnancy-design.md), approved by the owner). The rules above are unchanged, for sources whose records do name one.

