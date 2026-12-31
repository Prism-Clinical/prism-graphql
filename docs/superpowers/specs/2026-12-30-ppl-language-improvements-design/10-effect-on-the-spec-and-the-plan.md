## 10. Effect on the spec and the plan

Approved with this design. SPEC section 15 points here; the README table is the coordinator's to change.

| Place | Change |
|---|---|
| SPEC section 2, "not in this specification" | Numbers, units and dates come in by the steps of VOCAB section 8 |
| SPEC R-LANG-4, 5 | Required on a recommendation: `direction`, `strength`. Optional: `overrides`. New statements: `known`, `only one`, `covers`, and VOCAB's `reading`, `event`, `allergy` |
| SPEC R-FIX-2 method | R-CHK-1. The sentence about filling in unknowns gets its exception |
| SPEC R-FIX-4 | New kinds `values-differ`, `dates-differ`, `only-one` |
| SPEC R-FIX-5, R-FIX-6 | R-CHK-2 |
| SPEC 6.5 | New codes: `NOT_AVAILABLE_YET`, `LIMIT_NOT_ALONE`, `OPPOSITE_ADVICE`, `OVERRIDE_LOOP`, `STRENGTH_NOT_IN_SOURCE`, `SOURCE_LINE_NOT_USED`, `LIMIT_ENDS_A_RECOMMENDATION` |

| Card | Change |
|---|---|
| P1.1 to P1.3 | None. They can go on now |
| P1.4 to P1.8 (on hold) | Rewritten once on this branch, for the smaller shape and the statements above, with new cards P1.8a and P1.8b |
| P0.11, P2.3 | None. They become more important, and should finish before the graph is built |
| P3.1 | Every record gets an `observed` date. Quantity and date field types |
| P6.5, P6.6 | Questions about readings and dates |
| P6.7a | `use latest` is one way a plan handles its own records. The card should reuse it, or say why not |
| P6.9, P6.12 | R-CHK-2 and R-CHK-1 |
| New: P2.7a | Lowering of routes and overrides. Card written on this branch |
| New, in phase 6 or after | `known`; `only one`; readings and events; then medications |
| P0.10 | None. It tests the flat language, and its sections were not used here |

**Suggested order:** build the parser cards; prove `or`, `not` and "what matters" in the engine; overrides and routes; `known`; readings and events; medications.

