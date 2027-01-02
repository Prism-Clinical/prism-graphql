## README rows to apply [PD]

Only the coordinator edits the README table. These are the rows it needs for partial dates, which the owner approved on 2027-01-01 (DATES is [the partial dates design](../../../specs/2026-12-31-ppl-partial-dates-design.md)).

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P3.0c | A year, or a year and month, read as what it is [PD] | P3.0a | R | locked |
| P3.1 | As now | As now, and P3.0c | As now | locked |
| P6.7f | A provider answers with a year or month, or gives a closer date [PD] | P3.0c, P6.7e | R | locked |
| P7.1 | As now | As now, and P6.7f | | locked |

**Later slices, which have no cards yet.** Events, and the age at an event, take DATES R-PDATE-6, R-PDATE-7 and R-PDATE-10: each limit is judged from the first and last possible day, for a missing date too. `sequence` takes R-PDATE-8. `current within`, `counts from`, `not within` and `episode earlier` take R-PDATE-5. The acceptance tests PD2, PD5 and PD6 belong to those slices.
