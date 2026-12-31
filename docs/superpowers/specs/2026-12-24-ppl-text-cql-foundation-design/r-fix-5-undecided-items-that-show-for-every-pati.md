### R-FIX-5 Undecided items that show for every patient

**Today:** `false and undecided` is undecided, so an item shows as undecided even for a patient it cannot apply to. This follows the current contract (line 173).

**Rule:** an undecided item affects a patient's result only if it **matters** (defined below).

| What matters for this patient | Result |
|---|---|
| Nothing | The normal result, listing the item as "undecided, no effect for this patient" |
| Unknown evidence only | Unresolved, with its causes |
| An undecided item only | Undecided, naming the item |
| Both | Undecided, naming the item and listing the unknown causes |

R-UND-2 is unchanged, so publication stays blocked in every row.

**"Matters".** An item is *open* if it is unknown or undecided. A condition is open if its result is not settled yet.

- An open item matters to a condition if there is a path from the item up to that condition on which every condition is open. So X does not matter in `false and X`, and does in `true and X`.
- For a recommendation, take the first row that fits:

| State | What matters |
|---|---|
| Indication is false | Nothing |
| An exclusion is true | Open items in the indication |
| Otherwise | Open items in the indication, requirements and exclusions |

- An undecided safety policy matters unless the recommendation is already not applicable or withheld. Undecided urgency affects only the urgency, as today.

This never misses an item that could change the result. In 20,000 random formulas it missed none, and in 721 it listed an extra item (Verified). An extra question is the safer error. It needs no limit on the number of items.

