# What the trial of five small cards showed

Trial: P6.31 to P6.35 on `feat/ppl-trial` (a3d2b184). Before: P6.3, P6.2a, P6.4, P6.6a and P6.27. Measured on 2027-01-02. How it was measured is in the README of `2027-01-02-small-card-trial`.

| | Five cards before | Five small cards |
|---|---|---|
| Faults that had to be repaired before joining | not recorded | 0 |
| Found by the card's own reviewer | 1 (only one card is known to have had one) | 6 small |
| **Found after joining** | **4 small; the review of one card wasn't finished** | **1 medium, 5 small (one is a missing test)** |
| Rounds of repair | not recorded; one card was itself a repair of earlier ones | 0 |
| Stopped because the card was wrong | not recorded | 1 |
| Work, without waiting | about 97 minutes | about 69 minutes |
| Lines of source | 833 | 300 |
| Lines of tests | 1,016 | 1,149 |
| Minutes for 100 lines of source | about 12 | about 23 |

The minutes of the trial include the example writer and a separate reviewer. For the cards before, a separate review is mostly not recorded, so their minutes are probably too low. Writing the cards took time too, and was not measured on either side. Tokens were counted in different ways and are left out.

**The medium fault.** P6.33 adds days, while P6.31 and P6.32 count in the steps of the plan. With a step of one week, 32 weeks on 1 December would become 58 on 27 December, where 35 weeks 5 days is right. Each card did what its text said. The fault lay between two cards, and the card's own reviewer didn't see it. The reviewer of the next card did. Nothing uses the sum yet, so no result was ever wrong.

**What five cards can't show.** Four of them are new files that touch little other code, so they were easier than most. The last review looked harder than the one before it, which finds more. And faults that only show when the parts are connected can't have appeared yet.

## If the way of working is kept

Two changes, both aimed at faults between cards:

1. **Every card names the cards that will use its result, and has one example worked through with them.** The reviewer checks that example first. In the message for the reviewer, point 4 becomes: "Work one example through this card and the cards it names as its users. Use a unit, a date or a code that isn't the usual one."
2. **The joined branch is reviewed by a fresh session after every five cards,** and always before a card that connects earlier ones to a plan's result.

A card stays small, but a sum and the place that uses it may be one card if that is still one behavior and five files.
