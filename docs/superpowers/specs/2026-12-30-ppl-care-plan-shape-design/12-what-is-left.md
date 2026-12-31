## 12. What is left

**To the builder**

- The exact grammar rules and the spelling of compiler-made names.
- How origins are stored in the compiled program.
- A method for the joined never-proposed check beyond 20 evidence items (8.3).
- The data shape of a choice question and its answer (8.4).
- How the trace is printed; section 7.3 shows only what it must contain.

**To the second design: how records are weighed**

Tiers, packs of rules per field of medicine written in PPL, what a lower-tier record may do, and the per-item handling of records that disagree. This design fixes only the hooks:

- **Where a setting can be attached:** the pack, the care plan (the library and its plan-level `evidence`), a root, a step or option (a branch), and a `restate` inside a node (one fact at one node).
- **How "most specific wins" is resolved:** R-SHAPE-15. Nearest on the single way out to the root, then the care plan, then the pack. It is unambiguous because a node has one node before it. The earlier engine resolved settings the same way, default → pathway → node, and that part worked (Reported, RES:132).
- **What a setting may never do:** state a fact's answer (R-SHAPE-14), or change how a recommendation's own exclusion is worked out (R-SHAPE-16).
- No weighing rule is defined here.

**Future work, named only**

- Merging in the middle (D7), with a join and precedence rule for a node with two nodes before it.
- "Alternative if unsuitable" (the earlier ESCALATES_TO) and "prerequisite" (REQUIRES) as named relations between recommendations, never as routes (RES:239-240).
- Action kinds beyond `education`, with their fields. Schedules and quality measures as content of a recommendation.
- A drawn view of the graph, generated from the compiled program.
- Merging several care plans for one patient.

