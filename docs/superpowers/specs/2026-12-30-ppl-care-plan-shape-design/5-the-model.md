## 5. The model

Each term is defined once.

| Term | Meaning |
|---|---|
| **Care plan** | One PPL library: its facts, rules, recommendations and roots |
| **Root** | A named starting point with its own condition. A care plan has a fixed, written set of roots. Every root is checked for every patient (D6) |
| **Node** | A named place on the way from a root to a recommendation. A root is a node. Each node has exactly one node before it, except a root, which has none |
| **Node kind** | One of a closed list (5.1). Each kind has one meaning and one piece of code that gives it effect |
| **Step** | The ordinary node: a guard. It has a condition with three outcomes: open, closed, cannot decide |
| **Stop** | A condition written inside a node that closes that node, and everything after it, when it holds |
| **Route** | One path from a root, node by node, to one `recommend` line. A route is **open** when every node on it is open |
| **Recommendation** | An action the plan proposes. It is written once, at the top level, with its own exclusions. Routes point to it by name |
| **Group** | A label around part of a plan. It never affects whether anything is reached |
| **Attachment** | A citation, rationale or code on any node. It never affects whether anything is reached |

**What a route is: it is implied by nesting, not written as a list.** A node is written inside the node before it. A route is the chain of nodes that encloses a `recommend` line. *(Judgement.)* Reasons:

- **D1.** A loop cannot be written: nothing inside a node can enclose it.
- **D7.** Merging in the middle cannot be written either: a node has one enclosing node. The only thing two routes can share is a recommendation, which they name.
- **D2.** The recommendation is declared once at the top level, and `recommend "Name"` only points to it. It is never copied to the leaves.
- **D3.** "The nodes before it" is exactly "the nodes it is written inside". The reader sees what is inherited by looking outward.
- **D8.** A flat rule needs no nesting at all.
- **Research.** There is one structural relation, "is inside", with one meaning. The earlier engine's containment edge and guard edge were both just "an edge", which caused its worst defect (Reported, RES:169, 248). No edge list is written, so SPEC R-DL-2 still holds.

The cost: when merging in the middle is wanted later, nesting cannot express it. It will need named nodes that other nodes point to, and a new join and precedence rule for them. That is why R-SHAPE-9 gives every node a plan-wide name now.

### 5.1 Node kinds (D10)

Each row is a **coordinator's call, for the owner to confirm**, unless marked. "Now" means usable under today's SPEC.

| Kind | In this design | From the earlier engine | When |
|---|---|---|---|
| Guard | `step … when` with open, closed, cannot decide | Gate (RES:43, 225) | Now |
| Fact read from records | `evidence`, unchanged, read through a `define` | patient_attribute gate (RES:91, 192) | Now |
| Question to the provider | `ask` on the evidence, one question per fact (R-SHAPE-17) | question gate, merged per datum (RES:105, 226) | Now |
| Choice | `choice` with a mode and `option`s; the provider is asked where the plan cannot decide | DecisionPoint (RES:42, 227) | `one of` needs engine work (8.4) |
| Recommendation | `recommendation`, with an action kind | Action nodes (RES:45-46) | `education` now |
| Constraint that only vetoes | `excluded when` on the recommendation. Not a node | Medication with role avoid (RES:54, 228) | Now |
| Citations and codes | Attachments: `cites`, `rationale`, code declarations | EvidenceCitation, CodeEntry (RES:48-49) | Now |
| Group | `group`, replacing Stage and Step | Stage, Step (RES:40-41, 234) | Now |

**Action kinds.** The intended list is `education`, `medication`, `lab test`, `imaging`, `procedure`. Only `education` is usable now (Verified, SPEC:197, 43). The other four are reserved words: the parser names them and refuses them with "not available yet". Their fields are not designed here. `monitoring`, `lifestyle` and `referral` existed only in engine code (Reported, RES:53) and are not reserved.

**Not carried as decision-makers (coordinator's calls).** Confidence scores deciding inclusion. A model choosing a branch. One node reading another node's status (`prior_node_result`): both places name the same `define` instead. Criterion nodes, which were display only. Escalation and prerequisite as walkable edges: the ideas stay as named relations, as future work (section 12). Schedule and quality measure as nodes.

**Where the writer differs from the coordinator's calls**

1. **"A stated behaviour when it cannot decide" should not be the author's to set.** The earlier engine let an author write `on_unresolved: default`, which turned "cannot decide" into an answer (Reported, RES:104). That breaks "unknown never becomes no". This design states one behaviour for every guard: the node is unknown, with its causes, and everything after it is unknown (R-SHAPE-12). Alternative: an author-set default. Not recommended.
2. **`all of` and `any of` decide nothing that sibling steps do not.** Only `one of` has behaviour of its own. All three are kept, because the call asks for an explicit mode, and each is given a check so that it is consumed (R-SHAPE-22). Alternative: carry only `one of`. The writer would accept either.

