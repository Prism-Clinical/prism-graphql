## 2. Goals, non-goals and anti-goals

**Goals**

- An author can write roots, routes and shared recommendations as text, and read them back as the graph they pictured.
- One recommendation, one result per patient, with every route that reached it and why.
- One rule for a node reached several ways, stated before anything is built, and independent of order.
- Every existing flat program still compiles and gives the same results.
- Every result can be followed back to the root, step and clause the author wrote.

**Non-goals**

- How records are weighed: tiers, packs per field of medicine, and per-item handling of records that disagree. That is the second design (section 12). This one leaves the hooks.
- Medication, lab, imaging and procedure fields; numbers, units, dates and schedules (Verified as out of scope, SPEC:43).
- Merging routes in the middle (D7), merging several care plans, provider override of one item, screens, storage and the service that writes plan records.

**Anti-goals: this is a failure, even if it works, when**

| Anti-goal | The earlier engine's defect it repeats (Reported) |
|---|---|
| A recommendation is given although its exclusion holds, or a node is reached although its guard is closed, because another path got there first | Defect 1 (RES:169) |
| A result changes when statements, siblings or records are reordered | Defect 2 (RES:170) |
| Something an author can write and the compiler accepts has no effect on any result or trace | Defect 6 (RES:174) |
| "Cannot decide" is treated as open or as closed anywhere | Defects 7, 8 (RES:175-176) |
| A score, a model, or another node's status decides whether something is reached | Defect 10 and `prior_node_result` (RES:178, 94) |
| A provider's answer or choice opens a path the plan's conditions closed | Defect 11 (RES:179) |
| The engine keeps a patient's position, or any result, as stored state | Defect 9 and the incremental re-traversal family (RES:177, 140) |
| The same action appears twice for one patient from one care plan | RES:149-153: never a rule before |
| The graph becomes a second language with its own evaluator beside the flat one | SPEC:54 |

