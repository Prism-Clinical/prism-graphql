## README rows to apply [DF]

Only the coordinator edits the README table. These are the rows it needs for the definitions section, which the owner decided on 2027-01-01. P2.12 comes after P2.11. The others come after the rows [NT], where the row for P6.7n has changed too.

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P2.12 | One section for the definitions, and every program changed to it | P2.11 | R | ready |
| P6.7s | `enum`, read and checked | P2.12, P3.11b, P6.7g | R | locked |
| P6.7t | Results in words, in a care plan, without the provider's answers | P6.7m, P6.7s | R | locked |
| P6.7u | The provider answers with a value of an enum | P6.5, P6.7, P6.7t | R | locked |
| P6.7v | A result that is not final is a question for the provider, by default | P6.7m, P6.7u, P6.11 | R | locked |
| P6.7w | A care plan accepts a result that is not final | P6.7v | R | locked |
| P6.7x | Several questions for one item | P6.5, P6.7 | R | locked |

P6.5 and P6.7 no longer wait for R-FIX-4 points a to d. Their rows should say so.

---

