## 11. What this changes

Listed only. Nothing below has been edited.

**In the SPEC**

| Place | Change |
|---|---|
| Section 1, point 3; section 5.2 | The structure is flat rules **plus** a forward graph that lowers to them. New Prism words join the table |
| Section 2, primary objective (SPEC:29) | The wording stands. "Executable PPL" now includes routes, so the translation agent has a second, larger target |
| Section 2, failure "two ways of writing PPL are kept for long" (SPEC:54) | **Needs rewording.** D8 keeps flat rules beside routes for good. Proposed: "two languages or two evaluators". A flat rule is the one-step form of the same thing |
| Section 2, not in this specification (SPEC:43) | Action kinds are named and reserved. Order in time is added by `sequence`; dates and numbers stay out |
| R-DL-1 | Nodes share the namespace. A restatement is a scoped version, not a second definition |
| R-DL-2 | Add: nesting is not an edge list |
| R-DL-4, R-LANG-11, T7 | Order is free among siblings at every level; the shuffle test shuffles inside nodes too |
| R-DL-6 | The explanation chain gains route and node |
| R-LANG-1, R-LANG-12 | New starting words; they become PPL's own reserved words |
| R-LANG-4, R-LANG-5 | `indicated when` or `indicated by routes`; `again when`, `stop when`, `restate`, `rationale` and `cites` on nodes are optional; three clauses may repeat (R-SHAPE-5) |
| R-LANG-7 | Node braces count toward nesting |
| R-LANG-8 | Roots are bound to applicability (R-SHAPE-7) |
| 4.4, R-CASE-3, R-CASE-4 | `expect step`, `Proposed by` |
| 5.1 | `action` takes a kind from a closed list; four are reserved |
| 6.3 | Loosened by exactly R-SHAPE-33 |
| 6.5 | New codes (7.7). *Not checked:* what today's `EXCLUSIVE_BRANCH_OVERLAP` covers, and whether `one of` should reuse it |
| R-FIX-1 | One question per fact across versions; a choice question (8.4) |
| R-FIX-2 | New codes; per-route method; the limit of 20 |
| R-FIX-3 | Every record is accounted for once **per version** |
| R-FIX-4, points b, c, g | A disagreement is per version. Where a node says how a fact's records are handled is the `restate` (hook for the second design) |
| R-ID-6 | Extended by R-SHAPE-30 |
| R-REC-1 | Stage 2 adds the plan-event record kind |
| Section 9 | The new forms are additive, like `or` and `not`: no JSON result exists to compare them with |

**In the plan**

| Card or phase | Effect |
|---|---|
| P1.1 (ready) | The grammar gains about ten rules. Additive |
| P1.2 | The nesting count already counts braces; add a test with nodes |
| P1.4 to P1.8 (**on hold for this design**, README:135) | P1.4: the clause list gains the new clauses and the three that may repeat. P1.6: the keyword script checks the new words; reserved action kinds. P1.8: `indicated by routes`, `again when`. **New slice** after P1.8: tree for roots, steps, stops, choices, options, groups, `restate`, `recommend` |
| P1.9 | Robustness inputs include nested nodes |
| P2.2 | Node names in the namespace |
| **New slices** in phase 2, before P2.8 | (a) Lowering of nodes and shared recommendations, with origins (R-SHAPE-27, 29). (b) Fact versions (R-SHAPE-14 to 16), after P2.5. (c) The codes of 7.7 that need no analysis |
| P2.8 | T7 shuffles inside nodes |
| P2.9, P2.10 | Unaffected: no existing program has routes |
| P3.1 | Whether a record has a typed date; later, the plan-event kind |
| P3.5 | `expect step`, `Proposed by` |
| P4.2, P4.3 | Identities of versions and of nodes (R-SHAPE-30) |
| P6.5, P6.6 | One question per fact across versions |
| P6.7a | Per-item disagreement handling belongs with the second design; `restate` is where it attaches |
| P6.9 to P6.11 | "Matters" with `or` from joins |
| P6.12 to P6.14 | `ROUTE_NEVER_PROPOSES`, `ROUTE_NO_EFFECT`, the limit |
| **New slices** in phase 6 or after | `one of` with a provider's choice; `sequence`; stage 2 (plan events, `again when`, "already given") |
| P0.10 (second translation trial) | Written against the flat language. Either it stays a test of flat PPL and says so, or its card gains a section written as routes |
| P0.11 (early rules trial) | Written against the flat language and still valid: the lowered form is flat. Its `or` cases matter more now |
| **New trial slice**, proposed | Before P1.4 to P1.8 are rewritten: write one section of a real care plan as routes, lower it by hand, and compare with its flat form. Open question 5 |

