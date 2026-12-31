## 10. Lessons from the earlier engine

Each lesson is from RES:248-259 (Judgement there).

| Lesson | What in this design prevents its repeat |
|---|---|
| Give every edge kind one meaning; separate "where it lives" from "when it applies" | One relation, "is inside", with one meaning (section 5). `group` is the only thing that says where something lives, and it has no effect (TS13) |
| Define the join for several routes, in one place, independent of order | R-SHAPE-18, stated before building; TS1, TS2 |
| One write per node, in dependency order | R-SHAPE-10: a node's state is one expression, evaluated once by the existing engine. Nothing "arrives" at a node |
| One compiler shared by authoring, activation and evaluation | R-SHAPE-27: one lowering, in the one compiler. **Open:** no service or screen uses PPL yet, so "shared" is not yet tested outside the library |
| What is authored and validated must be consumed, with a test that fails when the consumer is removed | Every mode and clause has a meaning or a check (R-SHAPE-11, 22); `ROUTE_NO_EFFECT`, `RESTATEMENT_NO_EFFECT`; TS14 |
| Unknown is never "no", and one evaluator decides it | R-SHAPE-12; no author-set default; the one engine and its `and`, `or`, `not` |
| Fail closed on anything unreadable, at authoring time | Text grammar with closed word lists; every code in 7.7 is a compile-time result |
| Store inputs, recompute results | R-SHAPE-32, 35, 36: memory is records; position is recomputed |
| Make "no recommendation twice" an explicit, checked rule with an identity key | R-SHAPE-24 to 26, 37. **Open:** the same action in different words is not caught (R-SHAPE-25) |
| A restated value needs one precedence rule and a visible trace | R-SHAPE-15, 16, 19. **Open:** opposite answers from two versions (question 2). This is new ground, as the research says (RES:134, 257) |
| Decide by rule, not by score | No confidence, no model and no node status decides anything (5.1) |
| Derive every type list from one source | **Open.** The requirement is stated here: node kinds, modes, action kinds and codes each come from one exported list, as plan card P1.4 does for clauses. A graph view or dashboard that reads it is not designed |

