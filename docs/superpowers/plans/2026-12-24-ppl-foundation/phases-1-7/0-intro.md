# Phases 1–7: slice cards

**Locked** until the owner accepts the trial (P0.8). The coordinator then updates any card the trial report names.

**Updated 2026-12-29** from the trial report, which the owner accepted that day. Sources: the report's Appendix C and Appendix B (E1 to E14), its section 9 (Decision 1 to 4), and the "Cards:" lines of the proposed spec corrections (PSC A1 to D7, in `proposed-spec-corrections.md` on branch `docs/ppl-spec-trial-findings`). Each changed line names its finding in brackets. The cards stay locked until the coordinator unlocks phase 1.

**Open owner decisions.** Where a card says "as the owner decides (open: …)", that choice is not made. Do not pick one. If your slice cannot finish without it, stop and report.

**Rewritten 2026-12-30** (branch `docs/ppl-language-improvements`). P1.4 to P1.8 and P3.1 are rewritten, and P1.8a, P1.8b and P2.7a are new, after the owner's six answers of 2026-12-30. Changed lines are marked [LI]. Two more specs apply: IMPROVE = [`2026-12-30-ppl-language-improvements-design.md`](../../../specs/2026-12-30-ppl-language-improvements-design.md) and VOCAB = [`2026-12-27-ppl-clinical-vocabulary-design.md`](../../../specs/2026-12-27-ppl-clinical-vocabulary-design.md); SHAPE = [`2026-12-30-ppl-care-plan-shape-design.md`](../../../specs/2026-12-30-ppl-care-plan-shape-design.md), as cut down by IMPROVE section 7. The owner approved these designs on 2026-12-30, which ends the hold on P1.4 to P1.8. The rows the README table needs are at the end of this file.

**Time addendum 2026-12-30** (branch `docs/ppl-time-addendum`). Lines marked [TA] in P1.6, P1.7, P1.8b, P2.5, P3.1 and P3.3 come from TIME = [`2026-12-30-ppl-time-addendum-design.md`](../../../specs/2026-12-30-ppl-time-addendum-design.md). The owner approved them on 2026-12-30 (TIME section 11). The lines on due dates (`reaches`) may still change after the Epic sandbox check.

**Record storage 2026-12-31** (branch `docs/ppl-record-storage-options`). Lines marked [RS] in P3.1, P3.2, P3.3, P3.10, P3.16, P4.2 and P5.11 come from the owner's decisions of 2026-12-31 on numbers and on unreadable lists and objects. They are written into SPEC R-REC-2, R-CASE-1 and R-EDGE-1, and they close the open points PSC B1, D1 and B4. RSO = [`record-storage-options.md`](../../../records/pathway-language/foundation/record-storage-options.md).

**Clinic dates 2026-12-31** (branch `docs/ppl-clinic-dates`). Lines marked [CD] in P3.1, and the new card P3.1a, come from the owner's decision of 2026-12-31 on whose day counts as "today". Each record with a time keeps the UTC time, the clinic's time zone, and the clinic's local date, worked out once when the record is read. Hours and the order of events use UTC. "Today", gestational age and other day counts use the clinic's local date. The screen shows clinic local time. The engine never converts between time zones. A record that has only a date keeps that date. The owner's words: "anything where we aren't using the UTC timestamp we need to convert to the timezone timestamp and then grab the time and date". The same day the owner answered what a vital sign stamped exactly midnight UTC means: "that is not our problem, they should not be storing in UTC if they are just guessing the dates or timestamps, they should be doing the date itself with no timezone". So it is read as a real time, with no special case. And the owner said yes to this question: "if a plan needs a date the chart doesn't have, may the provider supply it, with the original record still visible?" That is card P6.7d, with open points 5 and 6 after P3.1a.

**Updated 2026-12-30 for card P6.7a** (branch `docs/ppl-disagreement-handling`). The owner approved the design for records that disagree that day, with its six decisions. DIS = [`disagreement-handling.md`](../../../records/pathway-language/foundation/disagreement-handling.md). It changes P1.4, P1.6, P1.7, P1.8b, P2.5, P4.2, P6.1 to P6.3, P6.7, P6.8 and P6.16, and adds P6.7b and P6.7c. Each change is a line of its own, marked [DH], so that it can be combined with other changes to the same card.


**Added 2026-12-30: sources on nodes** (branch `docs/ppl-node-sources`). The owner approved `rationale` and `cites` on the nodes of a care plan, written before the opening brace (SHAPE R-SHAPE-5a). Lines marked [NS] in P1.8a, P2.7a, P6.2 and P6.15 come from it. The [NS] line in P1.8b only adds tests that keep the two uses of the word `step` apart.

**Strictness rules 2026-12-31** (branch `docs/ppl-strictness-rules`). Lines marked [SR] come from four rules that the owner approved that day, after the phase 1 review: SPEC R-LANG-6, R-LANG-7, R-LANG-16 and R-LANG-17, with R-CASE-12, and VOCAB R-TIME-5 and R-EVT-1. The earlier phase 1 cards were already built, so their part is one new card, P1.10. Where an older line in a phase 1 card differs, P1.10 wins.

**`NOT_AVAILABLE_YET` [LI].** The spec says "not available yet" without a code. This is that code (IMPROVE section 10). The parser reads a new form into the tree. The compiler refuses it with this code, at the form, until the slice that gives it effect. A form is never accepted and ignored.

Each card follows the same steps: write the listed tests, see them fail, build, see them pass, run the full suite and typecheck, commit, push, stop. Needs and review marks are in the [README table](../README.md#slices-and-status). New test files go in `src/__tests__/`, under a folder matching the source.

---

