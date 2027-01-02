### R-FIX-1 Provider answers that change nothing

**Today:** an answer is accepted, but a conflict or invalid record stays unresolved.

**Rule**

- `ask … settles …` names which causes an answer may settle: `missing`, `conflicting`, `invalid`, `inadmissible`, `indeterminate`. At least one is required.

| Word | What it covers |
|---|---|
| `missing` | No record matches, and coverage is complete |
| `conflicting` | Records disagree, or versions of one record do |
| `invalid` | A matching record has a missing or unreadable field |
| `inadmissible` | Records exist, but from another episode or encounter, or of a kind not admitted |
| `indeterminate` | A record neither establishes nor refutes. The engine reports this as InsufficientEvidence with reason `NonInformativeSeen`, or `DeniesPartOfList` for a "no" about only some codes of the list (P6.116) |

InsufficientEvidence caused by coverage is a gap, not `indeterminate`.

- The engine lists the records the question is about, by key, revision and digest, when it asks. The answer carries that list. Those records stop counting toward the value and stay visible as "settled by provider answer".
- A record that is not on the list, including a changed version of one that is, still counts. If it disagrees with the answer, the result is Unknown(Conflicting) again.
- An answer settles only records, or their complete absence. It never settles a **gap**: incomplete coverage, a failed source or a rejected item. Nor does it settle a record that is withheld (FLEX R-FLEX-23). This matches the rule kept at the end of this section.
- If a gap exists, or a current cause is not listed in `settles`, the question is not asked. The result says what must be corrected instead. Records that disagree are the exception: by default R-FIX-4 puts every disagreement to the provider, whatever `settles` lists (owner, 2026-12-29), and a plan can say otherwise (owner, 2027-01-01; R-FLEX-21). How that exception meets a gap or another cause on the same evidence is open (R-FIX-4, point d).
- **An answer that supplies a date** (owner, 2026-12-31). When an item needs the date of a record and the chart has none, the provider may supply it. This is a second kind of answer. It fills in the date and nothing else: the record is not replaced, keeps its value and goes on counting, and the ordinary rules run as if the chart had held that date. The record itself is unchanged, and it is shown with "no date in the chart" and the date the provider supplied. No `ask` and no word in `settles` is needed. R-FIX-6 says when it is asked for. It holds for that version of the record only, and for every evidence item, reading or event of that plan that reads the same date of it, so the provider is asked once (owner, 2026-12-31). In this it differs from an answer that gives a value, which belongs to one item. It covers a date that is missing and, since 2027-01-01, one known only to the year or month, which the provider can make more exact; not one that is there but cannot be read. The provider may answer with a day, a month or a year, and a closer date inside another provider's year or month is neither a doubt nor a replacement ([DATES](../2026-12-31-ppl-partial-dates-design.md) R-PDATE-11 to R-PDATE-15; owner, 2027-01-01; card P6.7f). A provider can correct a date they supplied themselves at any time: the newest counts, and the earlier ones stay visible (owner, 2026-12-31). They can also take it back without giving another. A different provider who is sure it is wrong can replace it, with a reason; the new date counts at once, the first stays visible, and the first provider is told. One who only doubts it marks it as possibly wrong: no date is preferred, the item stands only if the dates lead to the same outcome, and the provider running the care plan settles it unless the first provider fixes their own entry (owner, 2026-12-31; card P6.7e). An answer that settled records and rested on a supplied date stops settling, for good, when that date is changed or doubted. Cards P6.7d and P6.7e build it.
- **A result that is not exact enough** (owner, 2027-01-02). A lab value may be a range, such as `>100,000`. When a limit stays unknown only because of that, the provider is asked by default whether a more exact result is available, although no `ask` lists `invalid`. It is asked only where the answer could change a result (R-FIX-6). A plan's own `ask` that lists `invalid` takes its place, and a plan can say that nothing is asked ([RANGES](../2027-01-02-ppl-number-ranges-design.md) R-RNG-7, R-RNG-8).
- `settles` is part of the evidence contract's identity, so an answer given under one rule cannot be used under another.

**Needs a new policy.** The current policy, `explicit-assertion-v0`, forbids giving any source precedence (evidence contract section 4 and its list of unsupported features). R-FIX-1 and R-FIX-4 therefore define `explicit-assertion` version `1`. Every `evidence` statement names its policy. Steps 1–5 use version `0`, which rejects `settles`; step 6 adds version `1`, converts the active programs and removes version `0`. This follows Stage A lines 225 and 485, which allow provider precedence only through the query's own contract.

