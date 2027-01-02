## 7. A smaller first version of the care-plan shape

Proposals against SHAPE. That document was not edited.

| Part of SHAPE | Proposal | Why |
|---|---|---|
| `root`, `step`, `stop`, shared recommendations, `indicated by routes` | Keep as designed | The group B strep section became routes with no change to them, and gave the same results as the flat form (TRIAL) |
| `choice … one of` | Keep | It is the only mode with behavior of its own |
| `all of`, `any of` | Put off | They decide nothing that plain steps do not (SHAPE 5.1, point 2) |
| `restate` (R-SHAPE-14 to 17) | Put off (owner, 2026-12-30) | The largest cost in the design: versions of facts, one question across versions, and open question 2 about opposite answers. No line in the trial section needed it. Until then, two facts with two names. What a node inherits stays: every condition before it |
| `sequence` | Replace with R-SEQ-1 | Once events exist it needs no rule of its own for sets of records |
| Plan events, `again when` | Keep for stage 2 | "Due again" can then be a limit on an event: `"Last offered".elapsed >= 4 weeks` |
| `overrides`, `direction`, `known` | Add; they work the same in flat rules and routes | Sections 3 to 5 |

- **R-SEQ-1** `sequence "Name": "Event Q" after "Event P"` compares the two events' own dates (VOCAB R-EVT-1). Later is true, earlier is false. Equal dates are Unknown(OrderUnclear), unless both have a time. So are dates known only to the year or month whose possible days overlap ([DATES](../2026-12-31-ppl-partial-dates-design.md) R-PDATE-8; owner, 2027-01-01). If either event is unknown, so is the sequence, with its causes. It names events only, not evidence.
- **R-SEQ-2** An override applies to the recommendation, whichever route reached it.
- **R-SEQ-3** A stop and an exclusion are not interchangeable in what is shown. The same condition as a stop gives "does not apply", and as an exclusion gives "withheld". In the trial this was the only difference between the two forms. Never what was proposed.

**One question for the owner is already answered here.** SHAPE's open question 5 asks whether to try a section as routes before the parser is written. This was that trial, by hand and small. It found nothing that needs the shape to change. It does not replace a run on the engine.

