## 8. Order of the clauses

The engine applies them in this order: `sources`, `concept in`, `corrections`, `admit`, `during` ([PREG](../2027-01-01-ppl-epic-pregnancy-design.md) R-PREG-5, 2027-01-01), `current within`, `counts from`, `not within`, then `use`. A date that a provider supplied is put in first, before `admit` looks at any date (SPEC R-FIX-1). Only after `use` do records settled by a provider's answer stop counting. This is R-DIS-4 of P6.7a with two clauses added. A record set aside by one clause is not looked at by the next, so a record that is too early is never "the latest", and an answer never brings a replaced record back. This is the order of evaluation. The author may write the clauses in any order (R-LANG-11).

P6.7a and this addendum both change cards P1.7 and P1.8b. The two sets are combined on this branch, marked [DH] and [TA].

