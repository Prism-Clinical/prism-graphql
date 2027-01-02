# Trial: five small cards, each in fresh sessions

The owner chose this on 2027-01-01: "Try it on the next 5 cards." Each card is built by a session that has done nothing else, and is reviewed before anything builds on it. Afterwards the numbers below are compared with the last five cards, and the owner decides whether to keep working this way.

The cards follow the order the owner agreed on 2027-01-02: numbers, gestational age, medications, and then one UTI treatment section that uses all three. They build rules that are already approved. None of them changes the result of a program that compiles today, none waits for the Epic service, and all patients are made up.

| Card | What it does | Lane | Needs | Source files |
|---|---|---|---|---|
| [P6.31](P6.31.md) | A measured value as whole steps | Numbers | nothing | 1 new |
| [P6.32](P6.32.md) | A limit as whole numbers | Numbers | P6.31 | 1 new |
| [P6.33](P6.33.md) | A value that grows by one day each day | Gestational age | nothing | 1 new |
| [P6.34](P6.34.md) | A value worked out from a due date | Gestational age | P6.33 | 1 new |
| [P6.35](P6.35.md) | The parser reads a medication with its dose and route | Medications | the grammar | 9, three of them by a few lines |

P6.35 changes nine source files, which is over the trial's own limit of five for a card. Take that into account in the comparison.

## What runs side by side

The three lanes share no source file, so they can run at the same time.

1. **First:** P6.31, P6.33 and P6.35.
2. **Then:** P6.32 as soon as P6.31 has passed and joined, and P6.34 as soon as P6.33 has. Neither waits for the other lanes.

Run one full test suite at a time on the server.

## Branches

- **Start:** `feat/ppl-trial`, made from `feat/ppl-phase6-next` once that is pushed and frozen, with this docs branch merged in. So every card's text is on the branch it is built on.
- **Each card:** its own branch from the newest `feat/ppl-trial`, named `feat/ppl-trial-p6-31` and so on. The example writer makes it.
- **Join:** the reviewer merges a card into `feat/ppl-trial` after it has passed. Nothing else goes onto that branch during the trial, and nobody builds on a card that hasn't joined.
- **At the end:** one reviewed branch for the owner to merge.
- The grammar file `Ppl.g4` belongs to P6.35 until it has joined.

The messages for each role are in [roles.md](roles.md).

The examples in P6.31 to P6.34 were tried on 2027-01-02 with a throwaway version on `feat/ppl-record-selection` (aa6f5290), and came out as written. That version isn't kept, so that it can't steer a builder. For P6.35 only the grammar was tried: it reads, and the existing tests that then fail are ones the card names. The rows in `CLAUSES` were not tried, and the example writer found one more test that they change; the card names it since 2027-01-02.

## Where the three lanes meet

- Numbers and gestational age meet when a care plan's `reading` is given its effect. Only then can a plan say "from 38 weeks". The sums of both can be built and tested before that.
- Medications don't depend on either. They meet them in the UTI section, where "from 38 weeks" stops a drug.
- A plan can offer a drug only after later cards build the rest of the medication, `safety none because`, and the result.

These cards take a part out of three older ones. Before P6.7k, P6.7l or P6.21 is built, it must be cut down to what is left:

| Older card | Done here | What is left |
|---|---|---|
| P6.7k, readings | Value to steps (P6.31) | Compile a `reading`, choose its records, and give its result |
| P6.7l, limits | Limit to whole numbers (P6.32) | Report errors to the author, unknown readings, and the limit table |
| P6.21, medications | Name, dose, route and note are read (P6.35) | `drug in`, `frequency`, `duration`, `as written`, the identity and the result |

P6.21 says that it needs P6.8. Nothing in the part taken here depends on it, because the compiler still refuses every medication.

**Under the old order** the next cards would have been P6.6, P6.7, the second part of P6.7b, P6.7c and P6.7g. Those are still needed before a real record type can be used in a plan. They come after the trial, cut to the same size.

## What is measured

One line for each card, filled in by the reviewer and the coordinator.

1. Words in the card, source files changed, source lines changed (added and removed, without generated files) and test lines changed.
2. Minutes of work from start to push, waiting left out: example writer, builder and reviewer apart.
3. Faults found by the card's own reviewer, blocking and small.
4. **Faults found after the card had joined**, by a later card or by one last review of the whole branch. This is the number that matters most.
5. Rounds of repair, and lines changed in them.
6. Times a session stopped because the card was unclear.
7. Tokens used by each session, where the session shows them.

To make the fourth number fair, the same review thread that checked the last five cards reviews the whole trial branch once at the end, in the same way.

## The last five cards, for comparison

The last five cards that changed how the language or the engine behaves. The removal of old files (P5.10, P5.11) is left out. Measured on 2027-01-02 from git and the threads.

| Card | Words | Source files | Source lines | Test lines | Minutes, about | Own separate reviewer | Found by it | Found by a later review |
|---|---|---|---|---|---|---|---|---|
| P6.3 | 238 | 9 | 107 | 224 | 34 | not recorded | – | see below |
| P6.2a | 545 | 3 | 129 | 84 | 14 | not recorded | – | see below |
| P6.4 | 220 | 3 | 28 | 154 | 12 | not recorded | – | 0 |
| P6.6a | 1,095 | 6 | 237 | 169 | 10 | not recorded | – | 1 small, when joined with another branch |
| P6.27 | 534 | 12 | 332 | 385 | 27 | yes | 1 | review not finished |

- The later review found three small display faults in P6.3 and P6.2a together. The record doesn't say which card each came from.
- P6.2a was itself a repair: it closes three gaps found in the review of earlier cards.
- Minutes are read from the times of pushes and checklists, with the pause for the usage limit taken out. They can be off by several minutes. P6.3 includes joining a new base, and P6.27 a small repair on another branch.
- Tokens were not recorded for these cards, so use can't be compared directly. Minutes and the number of sessions stand in for it.
- Five cards on each side is a small sample, and four of the trial cards are new files that touch little else. Those are easier than most cards. So a good result says that the method works on cards like these, and P6.32, P6.34 and P6.35, which meet other code, say the most.
