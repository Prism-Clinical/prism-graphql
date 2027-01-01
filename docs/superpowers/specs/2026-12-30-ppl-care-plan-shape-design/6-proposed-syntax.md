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
| `group "Label" { … }` | Around roots at top level, or around nodes inside a node | A `stop when` or a `recommend` written straight in a group is refused, at top level and inside a node: a group is only a label, so it is unclear which node the line belongs to. Write the line in the node it is for *(Owner, 2027-01-01)* |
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

