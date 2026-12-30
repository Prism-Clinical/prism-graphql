# PPL: the shape of a care plan

Date: 2026-12-30. Status: **approved by the owner on 2026-12-30 in a smaller first version, set out in section 7 of [the improvements design](2026-12-30-ppl-language-improvements-design.md). Nothing here is built.** In: roots, steps, stops, groups, shared recommendations, `one of`. Changed: `sequence` compares two events. Waiting: `restate` (R-SHAPE-14 to 17), `all of`, `any of`, and stage 2 (9.2). **Added later that day:** where `rationale` and `cites` are written on a node (R-SHAPE-5a, approved by the owner). It adds to the approved language specification, [`2026-12-24-ppl-text-cql-foundation-design.md`](2026-12-24-ppl-text-cql-foundation-design.md), cited as SPEC with a line number. It does not edit the SPEC, the plan cards or the tracker; section 11 lists what would change.

Research used: [`earlier-engine-research.md`](../records/pathway-language/foundation/earlier-engine-research.md), cited as RES with a line number.

Labels: **Verified** (read in the SPEC or the plan at the cited line), **Reported** (the research file or another document says so; not re-checked in code here), **Judgement** (a design call). Who made a decision is marked: **owner**, **coordinator's call**, or **writer's call** (section 14). All examples are synthetic placeholders. Nothing is clinical advice.

## 1. Intent and why

The approved language is a flat list of named rules. Every recommendation carries its own complete conditions, and nothing is inside anything else (Verified, SPEC:152-204, 305-311).

The owner pictures a care plan as a graph. It has a set of roots. Each root leads through nodes (patient data, decisions, actions) to recommendations. Where the patient has travelled decides what is recommended. A fact written early applies later, and is restated only where something changes it. A recommendation may be reached for many reasons and is still one recommendation. On 2026-12-29 and 2026-12-30 the owner chose to add this picture to the language.

This document says what that graph is, how it is written, what it means, and how it runs on the engine that is already approved.

**The owner's strategy.** Keep the language and architecture open. Go care plan by care plan, in narrow domains, and expand outward. Do not try to get everything right up front. The language may later be extended per field of medicine. So this design adds the smallest shape that fits the owner's picture, names what waits, and keeps every later addition a matter of adding a node kind or a clause, not changing the engine.

**Decisions this design stands on**

| # | Decision | By |
|---|---|---|
| D1 | A care plan can be written as a graph that only flows forward: roots, routes through nodes, recommendations at the ends. Routes may share a recommendation. Nothing loops back | Owner |
| D2 | A recommendation is written once and given at most once for a patient, however many routes reach it. It shows every route that reached it, with its reasons | Owner |
| D3 | A node inherits the facts of the nodes before it. It restates a fact only when something at that node changes it; the restated fact applies to the nodes after it | Owner |
| D4 | A restatement may change only how the fact is worked out, never its answer. The answer comes from records or from the provider | Owner |
| D5 | An exclusion written on a recommendation always applies; no route can bypass it. A route may carry its own stop, which closes only that route | Owner |
| D6 | Every root is checked for every patient. Each root has its own condition. No single entry point picks one root | Owner |
| D7 | Routes merge only at a recommendation to start with. Merging in the middle may come later | Owner |
| D8 | Flat rules stay valid. A flat rule is a route with one step. Both ways of writing can sit in one plan | Owner |
| D9 | A route is a sequence over visits, but the plan's memory is kept as records it reads back, never as a hidden stored position. The service around the engine writes them. The engine stays a pure function. Two stages: (1) conditions over records, including order in time; (2) the plan's own steps as records | Owner |
| D10 | Node kinds are taken from the engine that existed before PPL, and made reliable | Owner |
| D11 | The compiler turns the graph into the flat rules the approved engine runs | **Coordinator's call** |
| D12 | Across visits, a recommendation that has been given is not given again unless the plan says, on that recommendation, what makes it due again | **Coordinator's reading; not confirmed by the owner** |

Earlier owner decisions still hold: disagreeing records go to the provider to settle when the care plan says nothing; how disagreement is handled otherwise belongs to the care plan, at the item it concerns; no hard-coded clinical cases; no JSON; unknown never becomes "no"; a `define` is Boolean (Verified, SPEC:372-412, 264).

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

## 3. Constraints

- **From the SPEC (Verified).** CQL spelling means what CQL means (SPEC:262-263). Every Prism statement starts with a word CQL does not use (SPEC:214). One definition per name; no edge lists; no loops; order never changes a result; absence is never "no"; every result has an explanation; the rule graph is analyzed before any patient is seen (SPEC:305-311). `and`, `or` and `not` are three-valued and an unknown keeps its causes (SPEC:315). An undecided item blocks publication (SPEC:248). Source limits: 131,072 bytes, nesting 64 (SPEC:228).
- **From the plan (Verified).** Phases 1 to 5 change no result of a program that compiles today (plan README:39; SPEC:483). No medications, doses, numbers, units or dates (README:40).
- **From the trial (Reported, trial report sections 2, 3, 7, 11).** Text holds today's flat programs and gives the same results: 9 of 9 synthetic scenarios and 16 of 16 patients. No engine has yet run `or` or `not`. "Same results" did not prove "same program"; a field-by-field comparison was needed. This design leans on `or` for every shared recommendation, so that gap matters more now.
- **From the owner.** D1 to D10, and the strategy in section 1.

## 4. Approaches considered

| Approach | What it gives | What it costs | Verdict |
|---|---|---|---|
| (i) Keep the language flat; show the graph as a view drawn from the rules | No language change. Every approved check stays as it is | The author still writes each recommendation's full conditions. Inheritance and restating (D3) cannot be written at all; they would have to be copied into every rule by hand. The picture and the source can drift | Does not meet D1, D3 |
| (ii) **Add the graph to the language; the compiler lowers it to flat rules** | The author writes the graph. The engine, the three-valued logic, the whole-plan checks and the trial evidence all still apply. One evaluator | We own more grammar. The lowering must keep the trace back to what the author wrote. Four things are not plain flat rules and need engine work (section 8.4) | **Chosen for how it runs (D11, coordinator's call)** |
| (iii) Rebuild the language and the engine around a walked graph | Closest to the picture: the engine does what the drawing shows. Step-by-step travel is natural. A walked graph is not in itself less traceable: a walk is a trace | See below | Not chosen |

**What (iii) would cost (Judgement, from RES section 8).** The costs are not about readability. They are these.

- **Order of travel.** A walk visits nodes in some order, and the result must not depend on it. The earlier engine had 17 or more places that wrote a node's status, each "skip if present" (Reported, RES:170).
- **Several paths to one node.** A walk needs a join rule at run time. The earlier engine had none, and the first writer won (Reported, RES:169).
- **Override and state that changes along the way.** D3 means a fact's working-out differs by position. In a walk that is state carried along the path; two paths to one node can carry different state.
- **Distance from CQL.** CQL is an expression language with named definitions. A walk has no CQL counterpart, so the comparison with official CQL (SPEC:265) would cover less.
- **Losing the up-front whole-plan checks.** "Can never be proposed", "matters" and the publication block work on the rule graph before any patient is seen (SPEC:311, 347-364).
- **Replacing approved, tested work.** The engine, 181 conformance fixtures and the trial results would no longer be the reference.

The owner picked the graph for authors. Approach (ii) gives authors that graph and keeps one engine. If a later care plan needs something lowering cannot express, that is the moment to look at (iii) again, with evidence.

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

## 6. Proposed syntax

A proposal. The examples continue the style of SPEC 5.1. The `evidence` statements, codes and citations are left out; they are written as today.

```
ppl 2
library ShapeDemo version '0.1.0'
nonclinical

applicability "In scope": true

define "A holds": "Fact A".value
define "B holds": "Fact B".value
define "C holds": "Fact C".value
define "D holds": "Fact D".value
define "E holds": "Fact E".value
define "F holds": "Fact F".value

// Written once. Reached by two routes. Its exclusion applies to both.
recommendation "Advice X"
  action education 'Advice X text'
  indicated by routes
  requires none
  excluded when "E holds"
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician

// One root, a two-step route to a recommendation.
root "Root 1" when "A holds" {
  step "Step 1a" when "B holds" {
    step "Step 1b" when "C holds" {
      recommend "Advice X"
    }
  }
}

// A second root reaches the same recommendation. This route has its own stop.
root "Root 2" when "D holds" {
  stop when "F holds"
  recommend "Advice X"
}

// A child node restates how a fact is worked out. It applies inside Step 3a only.
root "Root 3" when "D holds" {
  step "Step 3a" when "B holds" {
    restate "Fact A"
      admit episode same, encounter same, kind 'ClinicianDocumented'
    step "Step 3b" when "A holds" {
      recommend "Advice Y"
    }
  }
}

// A choice.
root "Root 4" when "A holds" {
  group "Part two" {
    choice "Choice 4" one of {
      option "Option P" when "B holds" { recommend "Advice Y" }
      option "Option Q" when "C holds" { recommend "Advice Z" }
    }
  }
}

// A flat rule beside the routes. It is unchanged from SPEC 5.1.
recommendation "Advice W"
  action education 'Advice W text'
  indicated when "A holds" and not "B holds"
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
```

"Advice Y" and "Advice Z" are declared like "Advice X", with `indicated by routes`.

**What the grammar gains**

| Added | Where | Notes |
|---|---|---|
| `root "Name" when <condition> { … }` | Top-level statement | `when` is required. `when true` means "whenever the plan applies" |
| `step "Name" when <condition> { … }` | Inside a node | |
| `choice "Name" one of / all of / any of { option … }` and `option "Name" [when <condition>] { … }` | Inside a node | |
| `stop when <condition>` | Inside a node; may repeat | Optional `rationale`, `cites` |
| `rationale '…'` and `cites "Citation"` on a node | Between the node's name and condition and its opening brace | Optional, on `root`, `step`, `option`, `choice` and `group` (R-SHAPE-5a) |
| `recommend "Recommendation name"` | Inside a node | |
| `restate "Evidence name"` with clauses | Inside a node | Clauses limited by R-SHAPE-14 |
| `group "Label" { … }` | Around roots at top level, or around nodes inside a node | |
| `indicated by routes` | On a recommendation, in place of `indicated when` | Exactly one of the two |
| `again when <condition>` | On a recommendation; optional | Stage 2 (section 9) |
| `sequence "Name": "Fact Q" after "Fact P"` | Top-level statement | Stage 1 (section 9) |

- **R-SHAPE-1** Every new statement starts with a Prism word: `root`, `group`, `sequence` at the top level; `step`, `choice`, `option`, `stop`, `recommend`, `restate` inside a node. None starts a CQL statement, so SPEC R-LANG-1 holds. *Not checked:* whether any is a keyword of the pinned CQL grammar. The keyword script of plan card P1.6 must confirm it; a clash means choosing another word, not changing the design. `when` is a CQL word used inside a Prism clause, which R-LANG-1 allows (Verified, SPEC:214).
- **R-SHAPE-2** A condition after `when` follows the same rules as `indicated when`: it names `define`s and joins them with `and`, `or`, `not`. Evidence is still read with `.value` only inside a `define` (SPEC R-LANG-10).
- **R-SHAPE-3** Braces mark what is inside a node. They count toward the nesting limit of 64 (SPEC R-LANG-7). Indentation has no meaning.
- **R-SHAPE-4** Order is free among the things inside one node, and among top-level statements, as in SPEC R-LANG-11. Nesting is structure, not order.
- **R-SHAPE-5** Each clause appears at most once (SPEC R-LANG-4), except `stop when`, `recommend` and `restate`, which may repeat with different targets. Two `recommend` lines for one recommendation in one node, or two `restate`s of one fact in one node, are `REPEATED_CLAUSE`.
- **R-SHAPE-5a** *(owner, 2026-12-30)* A node may say why it is there and where it comes from:

```
step "Status not known" when not "Status is known"
  cites "Source plan"
  rationale 'Why this branch exists'
{
  stop when "F holds"
    cites "Another source"
  recommend "Advice X"
}
```

  - Both clauses are written before the opening brace: after the condition on a `root`, `step` or `option`, after `one of` on a `choice`, and after the label on a `group`. This follows SPEC R-LANG-11: an attachment belongs to what it directly follows. Inside the braces they could be mistaken for those of a `stop when`, and the order inside a node would stop being free (R-SHAPE-4).
  - Each appears at most once on one node, in either order. A second one is `REPEATED_CLAUSE`. `cites` may name several citations, as elsewhere.
  - A `recommend` line takes neither. It only points to a recommendation, which has its own.
  - They change no result and no identity (R-SHAPE-30). They are not without effect: the full explanation prints them with their node, and the citation check covers them (SPEC R-FIX-7).
  - Section 5 also names a code as something a node can carry. It has no syntax in this version.

## 7. Meaning

### 7.1 Roots

- **R-SHAPE-6** Every root is evaluated for every patient. No statement selects among roots, and no root's result depends on another root (D6).
- **R-SHAPE-7** A root is open when the plan's `applicability` is true **and** its own `when` is true. `applicability` stays what it is today: the scope of the whole plan, bound to every recommendation automatically (Verified, SPEC:220). A root's condition is narrower: when this part of the plan starts. A flat recommendation is unchanged.
- **R-SHAPE-8** A care plan may have any number of roots, including none. A plan with no root is a flat plan (D8).

### 7.2 Nodes and routes

- **R-SHAPE-9** Roots, steps, choices, options and groups share the one namespace of SPEC R-DL-1. Each has one plan-wide name. A clash is `DUPLICATE_NAME`.
- **R-SHAPE-10** A node's state is one three-valued value, defined once:
  `open(node) = open(node before it) and when(node) and not stop₁ and not stop₂ …`
  using the SPEC's `and` and `not` (SPEC:315). True is **open**, false is **closed**, unknown is **cannot decide**. For a root, "the node before it" is the plan's applicability. An option with no `when` adds no condition. A group adds nothing.
- **R-SHAPE-11** A `stop when` inside a node applies to that node and everything written inside it, wherever in the node it is written. It affects no other node. To stop one route only, write the stop in the last node of that route.
- **R-SHAPE-12** When a node cannot decide, it is unknown and carries its causes, and so is everything after it. It is never treated as open or closed. No author setting changes this. Whether the provider is asked follows SPEC R-FIX-6: only if the evidence matters to a result.
- **R-SHAPE-13** A route is identified by the node that holds its `recommend` line and the recommendation it names. A route's state is the state of that node.

A `stop` and a `when` are the same logic. `stop` is a separate word because D5 names it and because the trace must say "stopped by" and not "condition not met". Its test fails if the trace stops saying so.

### 7.3 Inheritance and restating (D3, D4)

**What a node inherits from the nodes before it.** Three things, and only these:

1. **Their conditions.** By R-SHAPE-10, a node is open only if every node before it is.
2. **Their versions of facts.** See below.
3. **Their settings**, once the second design defines settings (section 12).

A node inherits nothing from a sibling, from another root, or from any node's result. Facts themselves need no inheriting: every `evidence` and `define` is declared at the top level and can be read anywhere, as today. "A fact written at a parent applies to its children" is true of every fact. *(Writer's call: `evidence` is not declared inside a node.)*

**Restating.** A `restate "Fact A"` inside a node says: from here inward, work this fact out differently.

- **R-SHAPE-14** A restatement may replace only the clauses that say which records count: `sources`, `admit` and `corrections`. It may not replace `concept`, `records`, `policy`, `established when`, `refuted when` or `ask`. It may not state a value. Anything else is `RESTATEMENT_CHANGES_ANSWER`. *(Judgement: this is the narrowest reading of D4. Open question 1.)*
- **R-SHAPE-15 Precedence: nearest wins, clause by clause.** At any node, the version of a fact is the plan-level `evidence` with each clause replaced by the nearest restatement of that clause on the way out to the root. Because a node has exactly one node before it, "nearest" is never ambiguous. This is the one precedence rule; the second design's settings must use it too.
- **R-SHAPE-16 Where it applies.** Inside the braces of the node that holds it: that node's `stop when` conditions and every node inside it. Not that node's own `when`, which is written outside the braces. **Never the clauses of a recommendation.** `requires` and `excluded when` are always evaluated with the plan-level versions. This is what makes D5 true: no route can change how an exclusion is worked out.
- A `define` keeps its one definition. When it is used inside a node, the facts it reads are that node's versions.

**One fact or two? One fact, with versions.** *(Judgement.)* For one patient, "Fact A" may be worked out one way on one route and another way on a second route.

- **One name, one question, one meaning.** The versions share the name, the concept, the record model, what establishes and refutes, and the question.
- **Each version is its own evidence contract.** `sources` and `admit` are part of a contract, so each version has its own identity. Two restatements that produce the same clauses are one version (as SPEC:362 says for equal contract identities).
- **Each version is evaluated once per run**, however many nodes and routes read it. "Evidence is evaluated once" becomes "once per version". The number of versions is at most the number of `restate` statements plus one.
- **SPEC R-DL-1 still holds in the sense that matters:** a name has one definition. A restatement is not a second definition. It is a scoped change to listed clauses of the one definition, and the compiler can always say which version a reference means.

- **R-SHAPE-17 One question per fact.** If any version of a fact needs a provider answer (SPEC R-FIX-1, R-FIX-4, R-FIX-6), the provider is asked **once** for that fact in that run. The question lists each version that needs it and that version's records. The one answer is applied to each listed version, for that version's listed records only, as SPEC R-FIX-1 already requires for a single contract. A version that did not need the answer is not changed by it.

**The test for "is this one fact?"** If a provider could truthfully give different answers for the two versions, they are two facts. Write two `evidence` statements with two names. The flat form stays available for exactly this.

**The alternative, listed:** no `restate`; the author always writes a second named `evidence` and names it in the later conditions. That needs no language change and keeps "one name, one evaluation" literally. It was not chosen because it does not meet D3: nothing is inherited, the author must repeat the new name at every later node, and nothing ties the two questions together.

**The trace a provider sees** (shape only):

```
recommendation "Advice Y": proposed
  route at "Step 3b"  (Root 3 > Step 3a > Step 3b): open
    Root 3    when "D holds"   true
    Step 3a   when "B holds"   true
    Step 3b   when "A holds"   true
      "Fact A" as restated at "Step 3a"   (admit: Step 3a; other clauses: plan)
        used: record r7.  set aside: record r2 (other encounter)
      "Fact A" at plan level: Unknown because Conflicting. Not used on this route
  route at "Option P" (Root 4 > Choice 4 > Option P): cannot decide. Did not decide the result
    Root 4    when "A holds"   unknown  ("Fact A" at plan level: Conflicting)
    Option P  when "B holds"   true
```

Here one route is open, so the recommendation is proposed (R-SHAPE-18). The plan-level disagreement is still put to the provider, as SPEC R-FIX-4 requires.

**A limit the owner should know.** The compiler can stop a restatement from stating an answer. It cannot stop it from *leading to* a different answer: counting different records can turn "yes" into "no" for one patient. D4 as worded cannot be guaranteed further than R-SHAPE-14. What happens when two versions give opposite answers is open question 2.

### 7.4 The join (D2)

- **R-SHAPE-18 One rule.** A recommendation written `indicated by routes` is indicated by the `or` of all its routes, using the SPEC's three-valued `or`. Its `requires`, `excluded when`, safety and applicability then apply exactly as for a flat recommendation with that indication. Nothing else decides it. The rule does not mention order, and `or` does not depend on it.

What follows, each a test:

| Routes | Recommendation |
|---|---|
| At least one open | Indicated. An exclusion that is true still withholds it. An unknown exclusion still leaves it unresolved |
| One open, another stopped or closed | Indicated. The stop closed only its own route |
| One open, another cannot decide | Indicated. The unknown route does not block it, and its evidence does not "matter" (SPEC:431), so no question is asked for it, except a disagreement question |
| None open, at least one cannot decide | Not decided, carrying the causes of every undecided route |
| All closed | Not indicated |

- **R-SHAPE-19 What the result carries.** One result per recommendation. Under it, every route, in name order: its nodes from the root inward, each condition and its value, the stop that closed it if any, the fact versions used, and the causes if it could not decide. Routes that did not decide the result are still listed (SPEC:315).
- **R-SHAPE-20 Stops and exclusions.** A stop is part of one route's condition. An exclusion is part of the recommendation. They never combine in any other way. A true exclusion wins over any number of open routes. An open route never overrides an exclusion, and a stop on one route never closes another.
- **R-SHAPE-21** A recommendation has `indicated when` or `indicated by routes`, never both and never neither. A `recommend` line that names a recommendation written with `indicated when` is an error. An author who wants one more direct reason writes one more root. *(Writer's call: one way to say each thing.)*

### 7.5 Choices

- **R-SHAPE-22**

| Mode | Meaning | Compiler check that consumes it |
|---|---|---|
| `any of` | Each option is open on its own condition. None, one or several may be open | Every option must have a `when` |
| `all of` | The options are taken together. An option has no condition of its own | An option with a `when` is `CHOICE_MODE_MISMATCH` |
| `one of` | At most one option is taken | Below |

- **R-SHAPE-23 `one of`.** Option *i* is taken when its condition is true **and** either every other option's condition is false, or the provider has chosen *i*. So:
  - Exactly one option open, the rest closed: it is taken. Nobody is asked.
  - Two or more open: the plan cannot decide. The provider is asked to choose among the open options. Until then every option is unknown with cause `ChoicePending`.
  - An option's condition unknown: the options that depend on it are unknown, with its causes.
  - The provider's choice can never open an option whose own condition is not true.
  - The answer is a record. It names the options that were open when it was asked. If that set changes, the answer no longer applies and the choice is asked again. A changed set is never silently mapped to a new option (Reported good behaviour of the earlier engine, RES:144).
- If the compiler can show that two options of a `one of` can never both be open, the provider is never asked. If they can, it warns with `CHOICE_MAY_OVERLAP`, so the author knows the provider will sometimes choose.

### 7.6 "Given at most once" (D2)

- **R-SHAPE-24 Within one run.** A recommendation is one declaration and gives one result. This holds by construction.
- **R-SHAPE-25 The same action under two names.** The **action key** is the action kind plus the action's text, compared exactly. Two recommendations in one care plan with the same action key are an error, `DUPLICATE_ACTION`, naming both. Two whose text differs only by letter case or spacing give a warning, `SIMILAR_ACTION`. When an action kind has codes, its key becomes kind plus code.
  *A limit:* two recommendations that say the same thing in different words are not caught. Free text cannot be compared by meaning. This is listed as open in section 10.
- **R-SHAPE-26 Across visits.** See 9.2. "The same recommendation" across runs means the same library name and the same recommendation name. Within one version, R-SHAPE-25 makes name and action one-to-one.

### 7.7 What the compiler rejects

Each has a stable code, a position and the node's name, as SPEC R-FIX-8 requires.

| Code | Severity | When |
|---|---|---|
| `ROUTE_REACHES_NOTHING` | Error | A root, step, choice or option has no `recommend` anywhere inside it |
| `RECOMMENDATION_NOT_REACHED` | Error | `indicated by routes`, and no route names it |
| `RECOMMENDATION_FLAT_AND_ROUTED` | Error | R-SHAPE-21 |
| `MERGE_NOT_AT_RECOMMENDATION` | Error | `recommend` names something that is not a recommendation, such as a step. Routes merge only at a recommendation (D7) |
| `ROUTE_NEVER_PROPOSES` | Error | No combination of evidence answers makes this route open with the recommendation's `requires` true and no exclusion true. Checked per route (8.3) |
| `ROUTE_NO_EFFECT` | Warning | Removing this route, step or stop never changes any outcome. Covers the same recommendation named at a node and again inside it |
| `RESTATEMENT_CHANGES_ANSWER` | Error | R-SHAPE-14 |
| `RESTATEMENT_NO_EFFECT` | Warning | The version equals the one it would inherit, or nothing inside the node reads the fact |
| `RESTATEMENT_OF_UNDECIDED` | Error | The fact is undecided as a whole (SPEC R-UND-6), so it has no clauses to replace |
| `DUPLICATE_ACTION`, `SIMILAR_ACTION` | Error, warning | R-SHAPE-25 |
| `CHOICE_TOO_FEW_OPTIONS` | Error | Fewer than two options |
| `CHOICE_MODE_MISMATCH` | Error | R-SHAPE-22 |
| `CHOICE_MAY_OVERLAP` | Warning | 7.5 |
| `ACTION_KIND_NOT_AVAILABLE` | Error | A reserved action kind (5.1) |
| Existing: `DUPLICATE_NAME`, `UNDEFINED_REFERENCE`, `REPEATED_CLAUSE`, `MISSING_CLAUSE`, `TYPE_MISMATCH`, `NESTING_TOO_DEEP`, `CYCLIC_EXECUTION_DEPENDENCY` | Error | As today, now also for nodes |

A loop among nodes has no code because it cannot be written. A loop among `define`s is still `CYCLIC_EXECUTION_DEPENDENCY`. A node that can never be reached is covered by `ROUTE_NEVER_PROPOSES` for each route through it.

### 7.8 Acceptance tests

For each, also undo the rule and confirm the test fails (SPEC:509).

| ID | Test | Requirement |
|---|---|---|
| TS1 | Each row of the table in 7.4, for two and for three routes | R-SHAPE-18, 20 |
| TS2 | 300 shuffles of top-level statements, of the contents of every node, and of records give identical results and traces | R-SHAPE-4, SPEC T7 |
| TS3 | A true exclusion withholds the recommendation with one, two and all routes open; a restatement on a route does not change how the exclusion is worked out | R-SHAPE-16, 20 |
| TS4 | A stop closes its node and everything inside, and nothing else; an unknown stop makes them unknown | R-SHAPE-10, 11 |
| TS5 | An unknown guard is never open and never closed; its causes reach the result | R-SHAPE-12 |
| TS6 | Nearest restatement wins, clause by clause, three levels deep; the trace names where each clause came from | R-SHAPE-15, 19 |
| TS7 | Two versions of one fact, both needing an answer: one question, both record lists, one answer applied to each | R-SHAPE-17 |
| TS8 | Each code in 7.7 is produced by its smallest example | 7.7 |
| TS9 | Each choice mode; `one of` with two open options asks; the choice cannot open a closed option; a changed option set asks again | R-SHAPE-22, 23 |
| TS10 | The lowered program for each section 6 example equals a hand-written flat program, field by field and on every case | R-SHAPE-27 |
| TS11 | Every existing flat program compiles to the same compiled program as before this design | R-SHAPE-28 |
| TS12 | Every result names the author's root, step and clause, never a compiler-made name | R-SHAPE-29 |
| TS13 | A group, a `rationale` and a `cites` on a node change no result and no contract identity. The full explanation prints a node's `rationale` and `cites` with that node, and a wrong hash, line or quote in a citation used only by a node gives its diagnostic | 5, R-SHAPE-5a, R-SHAPE-30 |
| TS14 | Removing the consumer of any node kind, mode or clause makes a named test fail | Anti-goal 3 |

## 8. How it compiles to flat rules (D11, coordinator's call)

### 8.1 The translation

- **R-SHAPE-27** The compiler lowers the graph before analysis and evaluation.
  1. **Each node** becomes one compiler-made Boolean rule, exactly R-SHAPE-10.
  2. **Each recommendation** written `indicated by routes` gets `indicated when` = the `or` of the node rules that hold its `recommend` lines. Its other clauses are untouched.
  3. **Each version of a fact** (7.3) becomes one compiler-made `evidence`: a copy of the plan-level one with the replaced clauses. Each `define` that reads it and is used in that scope gets one compiler-made copy that reads the version.
  4. **A `one of` choice** becomes the formula in R-SHAPE-23.
  5. **A group** becomes nothing.
- **R-SHAPE-28** A plan with no roots lowers to itself. Flat programs are untouched, so the trial evidence and "phases 1 to 5 change no result" still stand.
- Compiler-made rules live in the compiler's own registry and cannot clash with an author's names. *Not checked:* how today's registry does this; plan card P2.1 moves it to its own file.

### 8.2 Worked example

Roots 1 and 2 of section 6 become:

```
define «open Root 1»:  "In scope" and "A holds"
define «open Step 1a»: «open Root 1» and "B holds"
define «open Step 1b»: «open Step 1a» and "C holds"
define «open Root 2»:  "In scope" and "D holds" and not "F holds"

recommendation "Advice X"
  action education 'Advice X text'
  indicated when «open Step 1b» or «open Root 2»
  requires none
  excluded when "E holds"
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
```

`«…»` marks a compiler-made name. An author cannot write one.

Root 3's restatement becomes a second evidence item, `«"Fact A" at Step 3a»`, equal to "Fact A" except for its `admit` clause, and `«"A holds" at Step 3a»`, which reads it. `«open Step 3b»` is `«open Step 3a» and «"A holds" at Step 3a»`.

- **R-SHAPE-29 Explanations survive.** Every compiler-made rule records where it came from: the node, the clause (`when`, `stop when`, `restate`) and its position in the source. A result, a diagnostic or a question never shows a compiler-made name. It shows the author's root, step and clause. The SPEC's chain "result → rules → evidence → records and citations" (SPEC:310) gains one link: result → **route → node** → rules → evidence.
- **R-SHAPE-30 Identity.** Group labels, node names used only as labels, `rationale` and `cites` do not affect a recommendation's or an evidence item's contract identity, extending SPEC R-ID-6. A version's identity is its own contract's. *(Judgement.)*

### 8.3 What the whole-plan checks see

| Existing check | After lowering | Change needed |
|---|---|---|
| `RECOMMENDATION_NEVER_PROPOSED` (SPEC:355) | Sees the `or`. It fires only if **every** route is dead, so one dead route hides behind a live one | **Yes.** Add `ROUTE_NEVER_PROPOSES`, the same method run per route |
| `CONDITION_CONSTANT`, `CLAUSE_NO_EFFECT` (SPEC:357-358) | Work on the lowered rules | Report at the author's node; `ROUTE_NO_EFFECT` is the route-level form |
| `UNUSED_DECLARATION` (SPEC:359) | A group is not a declaration. A recommendation no route reaches is an error | Small |
| `ANALYSIS_LIMIT`, 20 evidence items per result (SPEC:360) | A shared recommendation collects the evidence of all its routes, and each version counts as its own item. The limit will be reached far sooner | **Yes.** Per-route checks stay under the limit. The joined check needs a higher limit or a method that does not try every combination. Left to the builder, with the rule that an unchecked result is still reported |
| The method's "same contract identity counts as one" (SPEC:362) | Two versions are two items, so the check treats them as free to differ. That can miss a contradiction; it cannot invent one | None |
| "Matters" (SPEC:429-442) | Unchanged. The path rule already handles `or`: in `true or X`, X does not matter | None. But it is untested until plan slice P0.11 and card P6.9; this design depends on it |
| Publication blocked by `undecided` (SPEC:248) | Unchanged. An undecided item in a node's condition blocks publication | None |
| Conflicts between recommendations (SPEC:347-364) | Unchanged | None |

### 8.4 What is not a plain flat rule

D11 is true for the shape. Four things need engine work beyond lowering. None changes an existing result.

1. **One question per fact across versions** (R-SHAPE-17). Today a question belongs to one evidence contract (SPEC:343).
2. **A `one of` choice answered by the provider** (R-SHAPE-23): a question with several answers, and an answer tied to a set of options.
3. **The origin of compiler-made rules in traces and diagnostics** (R-SHAPE-29).
4. **`sequence` (9.1) and the "already given" outcome (9.2).**

Plain roots, steps, stops, groups, shared recommendations and restatements need none of these, except that restated facts ask one question each until item 1 is built.

### 8.5 Case files

A `.pplcase` file tests a route with two new expectation lines. Everything else is as SPEC 4.4.

```
expect step "Step 1b" Open
expect step "Root 2" Closed stopped by "F holds"
expect step "Step 3b" Unknown because Missing
expect recommendation "Advice X" Proposed by "Step 1b"
```

- **R-SHAPE-31** `expect step` names any node and its state. `by` lists exactly the open routes, by the node that holds the `recommend`; a missing or extra route fails the case. A name the program does not have is an error (SPEC R-CASE-3). Nodes the case does not mention are listed as "not checked" (R-CASE-4).

## 9. Memory as records (D9)

- **R-SHAPE-32** The engine is a pure function: the same program and the same records give the same result. It reads no clock, keeps no position and writes nothing. "Where is the patient on this route" is worked out fresh in every run from R-SHAPE-10.

### 9.1 Stage 1: order in time

A route over visits needs to say "this came after that". Nothing more is added.

```
sequence "Q after P": "Fact Q" after "Fact P"
define "Q followed P": "Q after P"
```

- **R-SHAPE-33** `sequence` is a named, three-valued Boolean rule. It is **true** when both facts are established and every record used to establish the first is dated later than every record used to establish the second. It is **false** when both are established and every such record is dated earlier. Otherwise it is **unknown**, and it carries the facts' own causes or a new cause, `OrderUnclear`: a date is missing or malformed, two dates are equal, or the records interleave. `before` is the mirror word.
- **How far SPEC 6.3 loosens.** Only this: the engine may compare two records' dates for order. *Reported:* the SPEC already assumes a record has a date, since it lists disagreeing records earliest first (SPEC:387). *Not checked:* whether the record model has a typed date field today.
- **What is not added.** No date or time written in a program. No number. No duration, no "within", no "at least N apart". No "now" or "today". No "most recent", "first" or counting. No arithmetic. Each stays reserved under SPEC 6.3 and must start from CQL's spelling when it comes.
- `sequence` is a Prism statement, not a CQL operator, so no CQL meaning is borrowed or bent (SPEC R-CQL-1). *(Judgement. The alternative is CQL's own `before` and `after` on dates, which needs date values in expressions and so most of 6.3 at once.)*

### 9.2 Stage 2: the plan's own steps as records

D9 calls these the plan's steps. This document calls them **plan events**, because `step` already names a node.

- **R-SHAPE-34 A new record kind, the plan event.** The service around the engine writes one after a run or after the provider acts. The engine never writes one. Minimum fields:

| Field | Holds |
|---|---|
| Source, local ID, revision | As every record (SPEC R-REC-5) |
| Subject, episode, encounter, date | As every record |
| Library name and version | The care plan that was run |
| Item | The recommendation's name and its action key (R-SHAPE-25) |
| Event | A closed list: `Proposed`, `Accepted`, `Declined`, `Done` |
| Run | The identity of the result it came from, and the routes that were open |

  A provider's answer to a question is already a record of its own kind in the SPEC (R-FIX-1) and is not duplicated here. *Not checked:* how today's code stores answers.
- **R-SHAPE-35 Read like any record.** A plan reads plan events through an ordinary `evidence` statement over this record kind, then through a `define`, a `sequence`, a `when` or a `stop when`. There is no other way to read them and no built-in idea of "position".
- **Corrections and retractions** use the existing rules: a new revision amends under the evidence's `corrections` policy, and a retraction removes the event. A retracted `Proposed` is as if it was never given. A failed or incomplete source of plan events makes whatever reads them unknown, never "not given" (SPEC:337, 341).
- **R-SHAPE-36 A care plan edited while a patient is part-way along.** There is no stored position to migrate. The new version reads the same events and works out the position again. An event counts if its library name matches and its item name still exists in the new version. An event whose item no longer exists is set aside with the reason "names an item this version does not have" and is shown (SPEC R-FIX-3). *(Writer's call: the name is the author's handle across versions. Keeping a name says "this is still the same recommendation".)*
- **R-SHAPE-37 Due again (D12, coordinator's reading).** For each recommendation the compiler makes one fact, "already given", over its plan events. If it is established and the recommendation has no `again when`, or its `again when` is not true, the result is **already given**, with the event shown, and the recommendation is not proposed again. If `again when` is true, it is evaluated as if not yet given. If "already given" is unknown, the recommendation is not decided. With nothing written, once means once. Which event counts as "given", and whether "once" means per episode or for good, are open questions 3 and 4.
- **Until stage 2 is built**, "at most once" means once per run. Stage 1 cannot know what an earlier visit proposed unless the service supplies it as an ordinary record.
- **Case files.** A plan event is written as an ordinary `record Tuple { … }` of this kind. No new statement is needed. A route over three visits is three cases; each lists the events the service would have written after the one before. The case file plays the service.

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

## 13. Open questions for the owner

*2026-12-30: questions 1 and 2 wait with `restate`. Questions 3 and 4 are still open and wait with stage 2. Question 5 is done: a section was [tried by hand as routes](../records/pathway-language/foundation/language-improvements-trial-2026-12-30.md).*

1. **What may a restatement change?** *Context:* D4 says only how a fact is worked out. This design allows only which records count: sources, admitted encounters and kinds, and corrections. It does not allow changing what counts as "established". *Impact:* a wider list lets a node read the same records differently, and makes opposite answers on two routes more likely. *Recommendation:* keep the narrow list, and widen it only when a real care plan needs it.
2. **When two versions of one fact give opposite answers for one patient, what happens?** *Context:* one route counts one set of records and gets "yes"; another counts a different set and gets "no". Each is correct by what the care plan wrote at that node. *Impact:* either (a) each route uses its own answer and the trace marks the difference, or (b) it is treated as a disagreement and the provider is asked before either route goes on. *Recommendation:* (a). The care plan has said, at that node, which records count, and your rule is that the provider is asked when the care plan says nothing. But (b) is the more cautious, and this is your call.
3. **Is D12 right, and what counts as "given"?** *Context:* D12 is the coordinator's reading: once given, not given again unless the recommendation says what makes it due again. "Given" could mean proposed to the provider, accepted by the provider, or done. *Impact:* it decides which plan event stops a repeat. *Recommendation:* confirm D12, and "given" means proposed and shown; a decline is recorded and also does not repeat unless `again when` says so.
4. **Does "once" mean once in an episode of care, or once for this patient for good?** *Impact:* which plan events the "already given" fact admits. *Recommendation:* once in an episode, matching how every other fact admits records today. A care plan can say otherwise with `again when`.
5. **Should one care plan section be tried as routes before the parser slices are rewritten?** *Context:* the flat language had a trial before it was built. This shape has none. *Impact:* about one throwaway slice, before P1.4 to P1.8 resume. *Recommendation:* yes. It fits "care plan by care plan", and it is cheap next to rewriting cards twice.

## 14. Calls made by the writer

Approving this document approves these unless you change them.

| # | Call | Where |
|---|---|---|
| 1 | A route is implied by nesting; it is not written as a list | Section 5 |
| 2 | Every node has one plan-wide name | R-SHAPE-9 |
| 3 | No author-set default when a guard cannot decide. This differs from the coordinator's call | 5.1, R-SHAPE-12 |
| 4 | `all of` and `any of` are kept with checks, though only `one of` has behaviour of its own | 5.1, R-SHAPE-22 |
| 5 | `evidence` and `define` are declared only at the top level | 7.3 |
| 6 | A restated fact is one fact with versions; one question per fact | 7.3, R-SHAPE-17 |
| 7 | A restatement never reaches a recommendation's own `requires` or `excluded when` | R-SHAPE-16 |
| 8 | A restatement applies inside its node's braces, not to that node's own `when` | R-SHAPE-16 |
| 9 | A recommendation is flat or routed, never both | R-SHAPE-21 |
| 10 | `stop` is a separate word from `when`, for the trace | 7.2 |
| 11 | The action key is kind plus exact text; near-matches warn | R-SHAPE-25 |
| 12 | Across versions, a recommendation is the same if its name is the same | R-SHAPE-26, 36 |
| 13 | A provider's choice cannot open an option the plan closed, and is asked again if the open options change | R-SHAPE-23 |
| 14 | Order in time is a Prism `sequence` statement, with equal or interleaved dates unknown | R-SHAPE-33 |
| 15 | Plan events are read through ordinary `evidence`; no new case-file statement | R-SHAPE-35 |
| 16 | A dead route is an error even when another route is live | 7.7, 8.3 |
| 17 | Groups and node labels do not affect contract identities | R-SHAPE-30 |

**Where the decisions pull against each other.** None blocks the design. Each is stated so it is not found later.

- **D4 against D3.** A restatement cannot state an answer, but counting different records can still produce a different one (7.3, question 2).
- **D8 against the SPEC's own failure test** that two ways of writing PPL are not kept for long (SPEC:54). The SPEC needs rewording (section 11).
- **D11 is true for the shape, not for everything** (8.4).
- **D12 cannot work before stage 2.** Until plan events exist, "once" is once per run.
- **D9 stage 1 against SPEC 6.3.** Order in time needs one narrow loosening (9.1).
- **"A node could be anything it needs to be" against a closed list of kinds.** The list is closed in any one version, so nothing unconsumed can be written. It is open over time: a new kind is a SPEC change with a meaning, a consumer and a test.
