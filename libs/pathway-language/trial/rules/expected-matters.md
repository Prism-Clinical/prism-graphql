<!-- Copied from expected-raw.md without change. Fixed before any rule code existed. Do not edit. -->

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
