# Part 1: what matters

"Path rule" is the R-FIX-5 sentence: "An open item matters to a condition if there is a path from the item up to that condition on which every condition is open."

| Case | Items that matter, or "nothing" | Sentence relied on |
|---|---|---|
| M1 | nothing | "So X does not matter in `false and X`, and does in `true and X`." |
| M2 | "X" | "So X does not matter in `false and X`, and does in `true and X`." |
| M3 | "X" | Path rule: "An open item matters to a condition if there is a path from the item up to that condition on which every condition is open." T15 agrees: "one is raised when it could, including for `A or not A` with A unknown". |
| M4 | "A", "B" | Path rule: "An open item matters to a condition if there is a path from the item up to that condition on which every condition is open." Both inner `or` conditions and the outer one are open. |
| M5 | "X" | Path rule: "An open item matters to a condition if there is a path from the item up to that condition on which every condition is open." "Inner" (`true and unknown`) and "Outer" (`unknown or false`) are both open. |
| M6 | nothing | Row: "Indication is false \| Nothing" |
| M7 | "Indication" | Row: "An exclusion is true \| Open items in the indication" |
| M8 | "Indication", "Requirement", "Exclusion" | Row: "Otherwise \| Open items in the indication, requirements and exclusions" |
| M9 | "Exclusion" | Row: "Otherwise \| Open items in the indication, requirements and exclusions". No row covers a false requirement, so "Otherwise" is the first that fits. "Exclusion" is the only open item. |
| M10 | nothing. **Result:** the normal result, listing "U" as "undecided, no effect for this patient" | "So X does not matter in `false and X`, and does in `true and X`." Result row: "Nothing \| The normal result, listing the item as "undecided, no effect for this patient"" |
| M11 | "X". **Result:** Unresolved, with the causes of "X" | Path rule: "An open item matters to a condition if there is a path from the item up to that condition on which every condition is open." `"B" and "Rule U"` is false, so "U" has no such path. Result row: "Unknown evidence only \| Unresolved, with its causes" |
| M12 | "U". **Result:** Undecided, naming "U" | Path rule: "An open item matters to a condition if there is a path from the item up to that condition on which every condition is open." `"A" and "X"` is false, so "X" has no such path. Result row: "An undecided item only \| Undecided, naming the item" |
| M13 | "X", "U". **Result:** Undecided, naming "U" and listing the causes of "X" | Path rule: "An open item matters to a condition if there is a path from the item up to that condition on which every condition is open." Result row: "Both \| Undecided, naming the item and listing the unknown causes" |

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
