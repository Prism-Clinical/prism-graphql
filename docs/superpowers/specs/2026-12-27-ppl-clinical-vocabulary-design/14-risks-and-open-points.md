## 14. Risks and open points

| Risk or open point | Response |
|---|---|
| Stale evidence still passes when no age limit is written (section 6) | Dates are always shown. The owner may revisit Q4 after the first clinician review |
| An advancing reading has no end; gestational age keeps growing after delivery | Closed on 2026-12-30 by the required `while` (R-ADV-0) |
| The author picks `use latest` where `agreed` was meant, and a real disagreement is never raised | The clinician's view states the choice in words beside every reading and event (section 11). It cannot be caught by a rule. Since 2026-12-30 the compiler lists every such item, and a clinician confirms each one before publication (R-DIS-14) |
| A record in another unit, such as °F, is unreadable to PPL | The service around PPL converts, and must round the same way every time. Not designed. Open |
| A sensible-looking but wrong dose | Only cases and review catch it (7.2) |
| Most medications are `Unresolved` for patients with no explicit allergy statement | Intended by Q3. `ask … settles missing` lets a clinician answer. Clinical question 9 may change it |
| PPL drifts from CQL | R-CQL-4 tests at every boundary value (V1) |
| Two regimens as two recommendations may read as two proposals | Task D groups them; preference order is G15 |
| The reading's record policy `'single-quantity' version '1'` and allergy policy `'allergy-list' version '1'` are new contracts | Each needs its own contract text before it is built |

