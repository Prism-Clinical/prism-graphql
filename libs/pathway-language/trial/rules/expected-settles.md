<!-- Copied from expected-raw.md without change. Fixed before any rule code existed. Do not edit. -->

# Part 2: questions to the provider

## Cases S1 to S8b

Where a cell says "asked", every current cause is listed in `settles`, there is no gap, and the evidence matters, so nothing in R-FIX-1 or R-FIX-6 stops the question.

| Case | L1 | L2 | L3 | L4 | L5 | L6 | L7 | Sentences relied on |
|---|---|---|---|---|---|---|---|---|
| S1 | asked | not asked | not asked | not asked | not asked | asked | asked | Row: "`missing` \| No record matches, and coverage is complete". "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." |
| S2a | not asked | not asked | not asked | asked | not asked | asked | asked | Row: "`inadmissible` \| Records exist, but from another episode or encounter, or of a kind not admitted". "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." |
| S2b | not asked | not asked | not asked | asked | not asked | asked | asked | Row: "`inadmissible` \| Records exist, but from another episode or encounter, or of a kind not admitted". "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." |
| S2c | not asked | not asked | not asked | asked | not asked | asked | asked | Row: "`inadmissible` \| Records exist, but from another episode or encounter, or of a kind not admitted". "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." |
| S3 | not asked | not asked | not asked | not asked | asked | asked | asked | Row: "`indeterminate` \| A record neither establishes nor refutes. The engine reports this as InsufficientEvidence with reason `NonInformativeSeen`". "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." Both records are in the same class, so they do not disagree. |
| S4 | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "It never settles a **gap**: incomplete coverage, a failed source or a rejected item." "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." |
| S5a | not asked | not asked | the spec does not say | not asked | not asked | the spec does not say | not asked | Row: "`invalid` \| A matching record has a missing or unreadable field". A record matches, so this is not `missing`, although the engine reports "Missing". L1, L2, L4, L5, L7: "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." L3, L6: "Whether an answer may settle an `invalid` record stays open as well (section 13, call 3)." See the note below. |
| S5b | not asked | not asked | the spec does not say | not asked | not asked | the spec does not say | not asked | Row: "`invalid` \| A matching record has a missing or unreadable field". L1, L2, L4, L5, L7: "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." L3, L6: "Whether an answer may settle an `invalid` record stays open as well (section 13, call 3)." See the note below. |
| S6 | not asked | not asked | not asked | not asked | not asked | asked | asked | "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." Both `inadmissible` and `indeterminate` must be listed. There is no disagreement: "Records outside the evidence item's episode or encounter are not admitted, so they never disagree with records inside it." |
| S7a | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "It never settles a **gap**: incomplete coverage, a failed source or a rejected item." "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." The gap is the failed source. |
| S7b | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "It never settles a **gap**: incomplete coverage, a failed source or a rejected item." "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." The gap is the rejected item, although the engine reports "Invalid". |
| S7c | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "It never settles a **gap**: incomplete coverage, a failed source or a rejected item." "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." The gap is the failed source. |
| S7d | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "It never settles a **gap**: incomplete coverage, a failed source or a rejected item." "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." The gap is the rejected item. |
| S7e | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "It never settles a **gap**: incomplete coverage, a failed source or a rejected item." "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." The gap is the failed source. |
| S7f | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "It never settles a **gap**: incomplete coverage, a failed source or a rejected item." "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." The gap is the rejected item. |
| S8a | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." None of the five words covers a record whose match cannot be told, so no list contains this cause. The spec does not name it as a gap either, but the result is the same. |
| S8b | not asked | not asked | not asked | not asked | not asked | not asked | not asked | "If a gap exists, or a current cause is not listed in `settles`, the question is not asked." The engine reports "Missing", but the row says "`missing` \| No record matches, and coverage is complete". Here a record exists, and the cause is its absent earlier version. No other word covers that. Also: "An answer settles only records, or their complete absence." |

**Note on S5a and S5b, L3 and L6.** The specification pulls two ways. R-FIX-1 lists `invalid` as a cause that `settles` may name, which on its own would give "asked". R-FIX-4 point (d) says that whether an answer may settle an `invalid` record is still open, and that section says "Until each is decided, nothing here presumes an answer." I followed the explicit statement that the point is open.

## Cases S9 to S12b

| Case | Asked, not asked, or the spec does not say | Sentence relied on |
|---|---|---|
| S9 | asked | "For every evidence item whose definitely admitted records disagree, the engine asks the provider a disagreement question." |
| S10a | asked | "It needs no `conflicting` word in `settles`, and it is asked whether or not the evidence has an `ask`." |
| S10b | asked | "It needs no `conflicting` word in `settles`, and it is asked whether or not the evidence has an `ask`." What the question says and who it is addressed to are open (point b), but not whether it is asked. |
| S11 | asked | "It is asked whether or not the evidence matters to this patient's result." |
| S12a | the spec does not say | Open point (d): "When the same evidence also has another cause, such as a missing or unreadable record, or a gap: whether the disagreement question is still asked, and whether its answer settles only the disagreement." The other cause is the unreadable record. |
| S12b | the spec does not say | "How that exception meets a gap or another cause on the same evidence is open (R-FIX-4, point d)." The gap is the incomplete coverage for source s2. |
