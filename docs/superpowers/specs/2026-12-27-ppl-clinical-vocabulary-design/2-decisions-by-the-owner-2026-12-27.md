## 2. Decisions by the owner, 2026-12-27

These are the owner's answers, relayed by the coordinator. Everything else in this document is the author's proposal.

| # | Question | Owner's decision |
|---|---|---|
| Approach | How are numbers and limits written? | Typed readings with CQL comparisons; a structured `action medication`; every limit in a named `define` |
| Q1 | May a proposal carry a range? | Yes. A proposal keeps the range as written, and the prescriber chooses |
| Q2 | Is the allergy check automatic? | Yes, automatic and compulsory. A program with a medication and no allergy policy does not compile. *On 2027-01-01 the owner said that there should be no hard and fast rules: it is now the default ([FLEX](../2027-01-01-ppl-plan-defaults-design.md) section 5)* |
| Q3 | What if the allergy check cannot run? | By default the medication is withheld as unresolved |
| Q4 | Must every rule state a maximum record age? | **No.** The limit is optional, the default is no limit, and the record's date is always shown. (The author had recommended a required clause) |
| Q5 | May PPL calculate? | One calculation only: gestational age advanced by whole days to the run date. No other arithmetic. **Widened by the owner on 2026-12-30 by one more: the time since an event (6.2)** |

Decided by the owner on 2026-12-29 (SPEC R-FIX-4), and applied here in this revision: PPL never picks a winner between records that disagree; the provider is always asked to settle it, whether or not it matters to a recommendation; and how a care plan handles its own records is written in the care plan, at the item it concerns. Changed by the owner on 2027-01-01: asking the provider is the default, and the care plan may say otherwise ([FLEX](../2027-01-01-ppl-plan-defaults-design.md) section 9).

Not objected to by the owner, so still the author's Judgement: the run date is supplied by the caller for each run (R-TIME-1), and trimester and term are named `define`s in each program (R-LIM-5).

Still the owner's, and assumed neither way here: whether a provider answer may settle an unreadable record (SPEC section 13, call 3). Section 7.3 writes both branches.

