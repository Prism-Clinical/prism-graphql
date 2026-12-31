# The earlier pathway engine (before PPL): what it had and why it was unreliable

Read-only research done on 2026-12-30 for the care-plan shape design. Nothing was changed and no database was queried.

Corrections since the report was first sent: none of substance. Two line citations in section 8 are given as approximate ranges (`GE:1397-1414`), because the compound operator is read on one line and compared on another.

All examples are synthetic. Nothing here is clinical advice.

Labels: **V** = Verified (read in the code or document, file and line cited), **R** = Reported (a document says so; not re-run here), **J** = Judgement.

Sources were read from the main checkouts: `prism-graphql` at `main` (`16a2ffdc`) and `prism-admin-dashboard` at `master`.

Path prefixes:

- `PS` = `apps/pathway-service/src` (in `prism-graphql`)
- `AD` = `src` (in `prism-admin-dashboard`)
- `DOCS` = `docs` (in `prism-graphql`)

Key files:

- `IT` = `PS/services/import/types.ts`
- `VAL` = `PS/services/import/validator.ts`
- `TE` = `PS/services/resolution/traversal-engine.ts`
- `GE` = `PS/services/resolution/gate-evaluator.ts`
- `RT` = `PS/services/resolution/types.ts`
- compiler = `PS/services/compiler/*` (merged in PR #63)

The best single design source (R) is the interpreter specification. It exists only on a branch:
`git show origin/docs/evaluation-interpreter-design:docs/superpowers/specs/2026-09-26-evaluation-interpreter-design.md`. It is cited below as "IS §n".

## 1. Node kinds

There is one authored list of 14 types, plus a synthetic root. The list is `PathwayNodeType` (V, IT:97-111). Required fields are at IT:150-165 (V).

Nodes are stored as Apache AGE vertices labelled by type, in the graph `clinical_pathways`. Properties are free-form (V, `PS/services/import/graph-builder.ts:22-43`; migration `036_install_age_extension.sql:16`).

| Node | Meaning | Required fields (others seen) | What the engine did on arrival |
|---|---|---|---|
| Pathway (root) | One per pathway version; id `root` | logical_id, title, version, category | INCLUDED; enqueue all children (V, TE:450, 1196-1219) |
| Stage | Phase of care; becomes a care-plan goal | stage_number, title | Always INCLUDED; enqueue all children (V, TE:1196-1219) |
| Step | Unit of work inside a Stage | stage_number, step_number, display_number, title | Same as Stage |
| DecisionPoint | A fork | title, `branch_mode` one_of / all_of / any_of (V, VAL:639-657) | Scores each `BRANCHES_TO` target by confidence against a threshold. one_of with more than one qualifying branch asks the provider. all_of takes all and red-flags weak ones (V, TE:919-1193) |
| Gate | A condition guarding a subtree | title, gate_type, default_behavior (+ on_unresolved, condition(s), prompt, answer_type, options, depends_on, operator, branches, confidence_threshold) (V, RT:224-267) | See section 3 |
| Criterion | Text describing why a branch applies | description (+ code_system, code_value, base_rate, is_critical) | Never evaluated. Marked INCLUDED. Only supplies wording for an excluded branch (V, TE:926-944, 1279-1290) |
| Medication | Action | name, role (first_line … avoid, contraindicated) (+ dose, route, frequency, clinical_role) | Included if confidence ≥ suggest threshold, else EXCLUDED (V, TE:1222-1252) |
| LabTest, Imaging, Procedure, Guidance | Actions | name (Imaging adds modality; Guidance: topic, instructions) | Same as Medication |
| Schedule, QualityMetric | Plan content | interval, description / name, measure | Falls to "other": always INCLUDED, no decision (V, TE:1279-1290) |
| CodeEntry | A code attached to a node | system, code | "Other": INCLUDED. Read by scorers |
| EvidenceCitation | A citation | reference_number, title, evidence_level | "Other": INCLUDED. Display only |

Where the lists disagree:

- The engine's action set adds `Monitoring`, `Lifestyle` and `Referral`, which no pathway can contain (V, RT:572-575 against IT:97-111; `PS/services/resolution/care-plan-generator.ts:60-65`).
- The compiler regroups the 14 into 8 kinds: root, container, gate, choice, action, constraint (a Medication with role avoid or contraindicated), item, annotation (V, `PS/services/compiler/kinds.ts:4-18`). The live traversal does not use these kinds.
- The dashboard has the same 14 (V, `AD/types/index.ts:76-90`; `AD/components/graph/nodes/index.ts`). It draws CodeEntry and EvidenceCitation as chips, not nodes (V, `AD/components/graph/nodeConfig.ts`, the LAYOUT and ATTACHMENT sets).
- The dashboard's label function has no `Gate` case, so a gate's derived label is "Unknown Gate" (V, `AD/lib/pathway-json/deserializer.ts:14-36`).
- The dashboard's client validator checks only structure and required fields, not gate internals (V, `AD/lib/pathway-json/validator.ts:51-140`).

## 2. Edges and structure

There are 18 edge types, each with allowed endpoints (V, IT:120-138, 168-201; mirrored at `AD/types/index.ts:151-175`).

| Edge | From → To | Intended meaning | What the engine actually did |
|---|---|---|---|
| HAS_STAGE, HAS_STEP, HAS_DECISION_POINT, HAS_GATE | root→Stage, Stage→Step, Step→DecisionPoint, Step/Stage/DecisionPoint→Gate | Containment | Followed as "child" |
| USES_MEDICATION, HAS_LAB_TEST, HAS_IMAGING, HAS_PROCEDURE, HAS_GUIDANCE, HAS_SCHEDULE, HAS_QUALITY_METRIC | Step→item | Containment | Followed as "child" |
| BRANCHES_TO (optional `when`) | DecisionPoint/Gate→Step/Stage | Guard: the target applies only if the arm opens | Routed by gate or DecisionPoint logic |
| SELECTS_BRANCH | Criterion→Step/Stage | "If this criterion, go there" | Display wording only; decides nothing (V, TE:926-931) |
| HAS_CRITERION, CITES_EVIDENCE, HAS_CODE | owner→annotation | Attachment | Followed as "child" |
| ESCALATES_TO | Medication→Medication | Second line if the first is unsuitable | Followed as "child", so the second-line drug is reached whenever the first-line one is (R, IS §2.3 I-12; consistent with TE:1270-1275, V) |
| REQUIRES | Stage/Step→Stage/Step | Prerequisite (points backwards) | Followed forwards as "child" in the walk (R, IS I-13). Also used correctly by catch-up (V, `PS/services/resolution/prerequisites.ts:1-20`) |
| `depends_on` (a Gate property, not an edge) | Gate→any node | The gate reads another node's status | prior_node_result gates |

Shape:

- **A graph (a DAG), not a tree.** Cycles are rejected. Any cycle outside REQUIRES fails the depth check (V, VAL:694-697, 842-845). REQUIRES must be acyclic (V, VAL:706-713). The compiler also rejects cycles and unreachable nodes (V, `PS/services/compiler/structure.ts:80-94`).
- **Several parents were allowed.** Nothing forbids them. The engine's comments call this "diamond-shaped graphs" and settle it by first-writer-wins (V, TE:242-244, 540-541).
- **Sharing was possible but not designed.** Two Steps could point at one Medication, and two gates at one Step. In the only ACTIVE pathway every gated Step hangs off both its Stage and its gate (R, IS §1.2).
- **One root**, with several Stages under it (V, graph-builder.ts:22-26; VAL:716-719). Code sets can name an `entry_node_id` (V, IT:47-48), but the traversal never reads it. It always starts at the root (V, TE:450, 464).
- Limits: 500 nodes, 5000 edges, depth 50 (V, IT:255-257). Orphans are only warnings in the validator (V, VAL:730-740).
- The dashboard has its own cycle check when an author draws an edge (V, `AD/components/graph/EdgeConstraintValidator.ts:58-80`).

## 3. Traversal

- **Start:** the single `Pathway` node. Provider overrides are pre-seeded first (V, TE:449-484).
- **Order:** a breadth-first queue. A node already in the result is skipped (V, TE:487-552).
- **Non-gate nodes** enqueue every outgoing edge of every type (V, TE:1214-1218, 1271-1275, 1292-1296).

Gate kinds (V, GE:1721-1745; vocabulary at VAL:443-445):

- `patient_attribute`: one condition. The coded form is `{field: conditions|medications|allergies|labs|vitals, operator, value, threshold…}`. The attribute form is `{attribute: "lab.x"|"vitals.x"|"allergy.x"|"patient.x", operator, value}` (V, RT:120-190).
- `compound`: several conditions joined by AND or OR (V, GE:1385-1445).
- `question`: asks the provider. Boolean, numeric or select (V, GE:1225-1281).
- `prior_node_result`: open if the listed nodes have the listed statuses (V, GE:1283-1311). Dependencies not yet reached are evaluated early, out of order (V, TE:609-622, 1322-1344).
- `llm_text_analysis`: a model picks one declared branch from free text. Below a confidence threshold it routes the safe default and also asks the provider to confirm (V, GE:1518-1590; TE:699-717).

Gate outcome:

- **Open:** children are enqueued. A gate with several `BRANCHES_TO` arms routes on the answer through each arm's `when`. Exactly one arm must match; otherwise a red flag is raised and no arm is taken (V, TE:731-774).
- **Closed:** `default_behavior` applies. `skip` marks the whole subtree GATED_OUT. `traverse` opens it anyway (V, TE:874-913).

Missing information:

- An unanswered question, or a gate that could not decide (`indeterminate` or `dataUnavailable`), holds its subtree as PENDING_QUESTION and emits a pending question, unless the author set `on_unresolved: default` (V, TE:780-866).
- Questions for the same datum are merged into one (V, TE:849-866).
- An answer to a datum question is stored as a patient fact, not as a gate answer (V, `PS/resolvers/mutations/resolution.ts:194-220`).

Output:

- A status for every node: INCLUDED, EXCLUDED, GATED_OUT, PENDING_QUESTION, TIMEOUT, CASCADE_LIMIT or UNKNOWN. Each carries confidence, a breakdown, an exclude reason, parent, depth, any override and uncertainty flags (V, RT:62-104).
- Pending questions and red flags.
- Then medication safety (allergy, interactions), a split into eligibility and disposition, readiness blockers and a result hash (V, `PS/services/resolution/pipeline/evaluate.ts:30-108`).

Care plan:

- Each INCLUDED action node becomes an intervention with type, description, confidence, source (pathway or override), node id, pathway id and session id.
- Each INCLUDED Stage with an included action becomes a goal (V, `PS/services/resolution/care-plan-generator.ts:108-185`).
- The projection also attaches the gates that led to each item (V, `PS/services/resolution/care-plan-merge.ts:25-36`).

**Confidence was a second decision engine.** Actions and DecisionPoint branches were included by score, not by rule (V, TE:946-975, 1232-1235).

## 4. Inheritance and override

- **No fact or context inheritance between nodes.** Every gate reads the same whole-patient context (V, TE:410-427). Nodes carry no scope.
- **What a child inherited was only reachability.** A closed gate or unchosen branch stamps its whole subtree (V, `markSubtree`, TE:215-287).
- **A node could not restate or override an upstream fact.** The only node-to-node read is `prior_node_result`, and it reads a status, not a fact.

Overrides that did exist:

- A provider override of one node (INCLUDE or EXCLUDE). It holds that node only; sweeps continue beneath it (V, TE:466-484, 525-538).
- A provider-asserted datum, added to the patient context.
- Configuration cascades, where the nearest level wins. The time window and clinical status for a condition resolve SYSTEM_DEFAULT → PATHWAY → NODE (V, `PS/services/resolution/temporal/cascade.ts:175-256`). Confidence weights and thresholds cascade by scope (V, `PS/types/index.ts`, the `WeightScope` and `ThresholdScope` enums).

The owner's idea, that a child inherits facts and restates them when it changes them, has **no precedent** in this engine (J).

## 5. State over time

- **Sessions.** One row per run of a patient against a pathway version, with a status and an optimistic-lock `revision` (V, migrations `038:89-102`, `042:17-21`, `067:31-43`; `PS/services/resolution/session-store.ts:149-176`).
- **Since the evaluation pipeline, a session stores inputs:** the initial patient context, added context, gate answers, provider overrides, recorded LLM verdicts, the graph fingerprint and a pinned clock (V, `PS/services/resolution/pipeline/types.ts:24-35`). Every change re-runs the whole evaluation from those inputs (V, `pipeline/evaluate.ts:30-70`). The stored result is a cache.
- **Before that,** incremental re-traversal re-entered part of the graph. Five review rounds found seven defects of one family (R, `DOCS/incremental-resolution-invariant.md:1-10`). That code is gone from main (V: no `resolveIncrementally` in `PS/services`).
- **A pinned clock per session** makes replays reproducible (V, TE:362-369).
- **A graph change after the session started is refused** (V, `pipeline/evaluate.ts:37-39`).
- **Corrections.** A second answer for the same datum at the same clock has the same key and is dropped; the base entry wins (V, `PS/services/resolution/effective-context.ts`, the dedup key `code|system|date|sourceId`; R, IS F-4).
- **A stored branch choice that no longer qualifies** is re-asked, not silently swapped (V, TE:1021-1068).
- **No memory across sessions.** There is no notion of "already recommended at the last visit" (V: nothing in `SessionInputs`).

## 6. Duplicates

- **Within one pathway run:** a node is resolved once (V, TE:540-541), so one node gives at most one intervention. Two different nodes for the same drug or test are both emitted. Nothing de-duplicates them (V, `care-plan-generator.ts:170-176`).
- **Across pathways in one run:** de-duplicated. Medications by lower-cased name. Labs, procedures and imaging by system|code, else by name. Guidance by topic. Schedules by interval and description. The first one seen wins, and provenance lists every source pathway (V, `care-plan-merge.ts:449-456, 663-722`).
- **Across runs or time:** no rule (V: absent). Generation on a completed session returns the existing plan id (R, project memory note P3-7).

So "a care plan cannot make the same recommendation twice" was **never a rule**. It held only by accident of node identity (J).

## 7. Patient data

- **One flat context:** conditionCodes, medications, labResults, allergies (coded arrays), vitalSigns, freeformData and patientAttributes (V, `PS/services/confidence/types.ts:251-271`).
- **Two addressing schemes for the same datum:** a coded field plus a code, or a named attribute mapped through `pathway_attribute_code_map` (V, RT:142-204; migration 062). One datum could have two question keys (R, IS F-6).
- **Time.** Under policy version `v1`, each condition has a horizon (LIFETIME, QUARTER, ENCOUNTER or N days) and a clinical status. `legacy-v0` ignores time. The deployment default comes from `TEMPORAL_POLICY_VERSION` (V, `PS/services/resolution/temporal/policy-registry.ts:65-83`; `PS/index.ts:30`).
- **Encounter:** only as an anchor date for ENCOUNTER horizons. There is **no episode concept** (V: absent from `PatientContext`).
- **Missing data had two meanings.** In the `v1` kernel it is unknown, and is asked for. On the legacy path, which includes all `patient.*` attributes, it is a definite "no" (R, IS §1.1, F-1).
- **Conflicts.** Two candidate values where one is undated are ambiguous. The gate fails closed, and a provider answer could not resolve it (R, IS F-3).
- **Other readers bypass all of this.** Scorers, catch-up and safety read the raw arrays with their own matching (R, IS §2.1; V for scorers, `PS/services/confidence/scorers/patient-match-quality.ts:93-104`).

## 8. What was unreliable, and why

| # | Defect | Root cause | From the node/edge model? |
|---|---|---|---|
| 1 | A Step under a closed gate was still INCLUDED (the "transfusion" case), and both arms of a one_of fork could be included | No join. A node with two parents takes whichever write comes first, and the Stage edge is one hop shorter (V for the mechanism: TE:247, 541, 1214-1218; R for the live effect: IS §1.2) | **Yes.** Containment and guard were both just "an edge" |
| 2 | The result depended on edge and queue order | 17 or more sites write a node's status, each guarded by "skip if present" (R, IS §2.2; V sample: TE:141, 247, 541) | **Yes** |
| 3 | REQUIRES and ESCALATES_TO were walked as children | Edge types were not interpreted (R, IS I-12, I-13) | **Yes** |
| 4 | Two condition dialects: stored `{attribute, operator: "LT"}` against the engine's `{field, operator: "less_than"}`. Every such gate silently closed | No validation of condition internals at import; an unknown operator gave false (R, project memory and IS F-7; V for the fix: VAL:487-534) | No. Authoring boundary |
| 5 | `depends_on` as a bare string was iterated character by character | The validator accepted a shape the engine cannot read. This is still true of the engine and validator on main: VAL:250-254 accepts a string, and GE:1287-1297 and TE:609-612 loop with no array check (V). The compiler now refuses it (V, `PS/services/compiler/gates.ts:100-121`), and activation compiles first (V, `PS/resolvers/mutations/import.ts:41-49`) | No. Three layers, three shapes |
| 6 | "Validated is not consumed": `branch_mode`, `SELECTS_BRANCH`, the LLM gate's `branches` and the multi-arm `when` were authored and checked but ignored or half-used (R, project memory). Today `SELECTS_BRANCH` still decides nothing (V, TE:926-931), and `entry_node_id` is unread (V) | Each construct had separate author, validator and engine code | Partly. Too many constructs with no single owner |
| 7 | "No" looked like "unanswered" on a question gate | Routing ran only when the gate was `satisfied`. Fixed by separating the decision from satisfaction (V, TE:671-685; `PS/services/resolution/decision-value.ts`) | Yes. The gate mixed "whether" and "which" |
| 8 | Missing data was read as "no", which also suppressed the question for a sibling datum in an AND gate | Two evaluators (R, IS F-1) | No. Fact access |
| 9 | Red flags were appended on every re-traversal and never reconciled (R, `DOCS/superpowers/plans/2026-08-12-resolution-subsystem-gaps.md:39-88`). Today they are recomputed, but `acknowledged` is read (V, `PS/services/resolution/pipeline/readiness.ts:39`) and never written anywhere (V, by search), so a red-flag blocker cannot be cleared. The `contradiction` flag type is declared and never produced (V, RT:408) | State was kept as results, not inputs | No. Persistence design |
| 10 | Medications were almost never included | The scorer rates "patient is not already taking the drug" as a zero match (V, `patient-match-quality.ts:93-104`; R for the effect, IS Q8) | No. Confidence used as a decision rule |
| 11 | An override on a Gate or DecisionPoint opened every arm (R, IS I-3) | A held node enqueues all its edges (V, TE:527-537) | Yes |
| 12 | A lower-case compound `operator: "and"` passes validation and runs as OR (V: VAL:437 lower-cases before checking; GE:1397-1414 compares to `'AND'`; the compiler upper-cases, `compiler/gates.ts:79`) | Case is handled differently in each layer | No |
| 13 | The dashboard labels every gate "Unknown Gate" through `deriveLabel` (V, `AD/lib/pathway-json/deserializer.ts:14-36`) | A hand-kept switch per node type | No. Duplicate type lists |
| 14 | 4 of 14 stored pathways compile (R, `DOCS/superpowers/records/evaluation-interpreter/compiler-corpus.md`) | Old data was admitted before the rules existed | No |

Pattern (J): about half the defects came from the model itself: untyped edges, no join, and writes that depend on order. The other half came from the same rule being written in several places (validator, adapter, engine, dashboard) that drifted apart.

## 9. What PPL already replaces

The specification was read from `origin/docs/ppl-gap-analysis:docs/superpowers/specs/2026-12-24-ppl-text-cql-foundation-design.md` (R throughout).

| Earlier construct | PPL today |
|---|---|
| Gate: patient_attribute, compound | `evidence` plus `define` with and / or / not. Stronger: unknown keeps its reasons (§7) |
| Gate: question; pending datum question | `ask … answers … settles …` on an evidence item (§5.1, R-FIX-1) |
| Unknown against "no" | Built in (R-DL-5) |
| Pathway match on condition codes | `applicability` |
| Action node (Guidance only) | `recommendation` with `action education`, `indicated when`, `requires`, `excluded when` |
| EvidenceCitation | `citation` plus `cites`, with checked quotes |
| CodeEntry | `codesystem`, `valueset`, `expansion` |
| Unfinished authoring | `undecided` (blocks publication) |
| Alert-style output | `finding` |
| Edges, order, cycles | No edge lists; dependencies are derived; loops are rejected (R-DL-2, R-DL-3) |
| Encounter and episode scope | `admit episode same, encounter same`. The earlier engine had no episode |

No equivalent in PPL yet:

- Stage and Step (grouping, goals).
- DecisionPoint with one_of / all_of / any_of and a provider's choice. PPL has only an `EXCLUSIVE_BRANCH_OVERLAP` error code (§6.5).
- Medication, LabTest, Imaging and Procedure actions and their fields.
- Schedule and QualityMetric.
- ESCALATES_TO.
- REQUIRES and catch-up.
- prior_node_result.
- The LLM gate.
- Numbers, units, dates, trends and counts (reserved, §6.3).
- Medication safety and interactions.
- A provider override of one item.
- Confidence scoring.
- Multi-pathway merge and conflict choice.

## 10. Recommendations (all Judgement)

### Carry as-is

- **Action kinds (Medication, LabTest, Imaging, Procedure, Guidance):** they are the recommendation vocabulary clinicians already authored, and their fields are stable.
- **Gate as a guard with three outcomes (open, closed, cannot decide), plus `on_unresolved`:** this is the hard-won, correct part of the old engine.
- **Question and ask-for-datum, merged per datum:** it works, and PPL's `ask` already matches it.
- **Choice with an explicit mode (one_of / all_of / any_of) and a recorded provider answer:** required, never defaulted.
- **Constraint (a drug marked avoid or contraindicated):** a real, separate kind that vetoes and never orders.
- **Citation and code attachments:** as annotations that never affect reachability.
- **Eligibility against disposition, and inputs-only sessions with a pinned clock:** keep them; this is what made results reproducible.

### Merge or drop

- **Stage + Step → one "container" or "group" kind:** the engine never treated them differently.
- **patient_attribute + compound gate → one condition expression:** PPL's `define` already does this.
- **Coded `field` and named `attribute` conditions → one datum identity:** two addresses for one datum caused defects 4 and 8 and duplicate questions.
- **Criterion + SELECTS_BRANCH → drop as nodes; make the branch condition itself the criterion:** they were display-only and misled authors.
- **prior_node_result → replace with a named `define` that both places read:** reading another node's status is what made order matter.
- **ESCALATES_TO → an explicit "alternative if unsuitable" relation, never a path:** as an edge it silently included second-line drugs.
- **REQUIRES → keep the prerequisite idea as a relation used only for catch-up:** never as a route.
- **Schedule, QualityMetric → fields or plan content on a recommendation, not route nodes:** they had no decision.
- **Confidence-threshold inclusion → drop as a decision rule:** it made the active pathway unable to recommend a new medication.
- **LLM gate → keep only as a recorded, provider-confirmed observation feeding evidence:** not a node kind.
- **Monitoring, Lifestyle, Referral → add properly or not at all:** they existed only in engine code.

### Reliability lessons the new design must not repeat

- **Give every edge kind one meaning, and separate "where it lives" from "when it applies":** untyped edges caused the closed-gate inclusion.
- **Define the join for a node with several routes, in one place, independent of order:** a shared recommendation reached by many routes is exactly the diamond that broke the old engine. State the rule (for example, "reached if any route is open") before building.
- **One write per node, in dependency order:** never "first writer wins".
- **One compiler shared by authoring, activation and evaluation:** every drift defect came from a rule written in two or more layers.
- **A construct that is authored and validated must be consumed, with a test that fails when the consumer is removed:** this was the most repeated defect class.
- **Unknown is never "no", and one evaluator decides it:** two meanings of "missing" hid needed questions.
- **Fail closed on anything unreadable, at authoring time:** typos and casing opened or closed treatment arms at run time.
- **Store inputs, recompute results:** incremental patching produced seven defects of one family.
- **Make "no recommendation twice" an explicit, checked rule with a stated identity key:** the old engine had none within a pathway, and only name-matching across pathways.
- **If children inherit and restate facts, the restated value needs one precedence rule and a visible trace:** the old engine had no fact inheritance at all, so this is new ground with no proven shape to reuse.
- **Decide by rule, not by score:** keep confidence as information for the provider only.
- **Derive every type list (dashboard, validator, engine) from one source:** hand-kept copies went stale.

## 11. Not verified

Claims about live data were not checked: which pathways are ACTIVE, the four live sessions, and counts of stored gates. They are Reported from the interpreter specification, the compiler-corpus record and project memory notes. No database was queried.
