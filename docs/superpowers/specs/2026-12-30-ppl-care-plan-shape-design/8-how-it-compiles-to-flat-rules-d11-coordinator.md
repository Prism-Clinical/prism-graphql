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

