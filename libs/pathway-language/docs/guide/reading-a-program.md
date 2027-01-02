## Reading a program

The complete executable source for this walkthrough is [try/programs/schematic.ppl](../../try/programs/schematic.ppl). Programs are PPL text. What each statement may say is in [The text language](../../README.md#the-text-language).

| Part | In the schematic program | Meaning |
|---|---|---|
| Language version | `ppl 2` | The first line of every program |
| Package identity | `library "schematic.demo-finding" version '0'`, then `nonclinical` | The library name is part of every output's identity and every Need key |
| Value set | `valueset "demo-vs/item-x": 'demo-vs/item-x' version '1'` and its `expansion` | A pinned, flat expansion. S2 checks membership against it. There is no terminology service |
| Applicability | `applicability "applicability": true` | Required. Here it is unconditional, written explicitly |
| Evidence | `evidence "q.demo"` and the lines under it | One question answered from records |
| Record type and sources | `records 'demo-model/DemoAssessment' version '0.1'`, `sources 's1', 's2'`, `concept in "demo-vs/item-x"` | Which fictional records are read, from which sources. Records from other sources are outside the envelope |
| Correction authority | `corrections 'demo-policy/same-source-amend' version '1'` | The one supported schematic rule for who may amend a record |
| Admissibility | `admit episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'` | Which candidate records may be used at all: same episode, same encounter, an allowed kind |
| Policy | `policy 'explicit-assertion' version '0'` | The one implemented resolution policy |
| Establishing / refuting criteria | `established when assertion = 'Affirmed'`, `refuted when assertion = 'Denied'` | What a record must say to count for or against the question. The compiler rejects overlapping criteria |
| Definition | `define "p.demo": "q.demo".value` | Projects the query's evidence to a Decision |
| Finding | `finding "f.demo": "applicability" and "p.demo"`, `label '…'` | A named, labelled result. It performs no action |
| Recommendation | Not in this program. See [Recommendations](recommendations.md#recommendations) | One fixed Education action kind |

The terms used throughout:

| Term | What it is |
|---|---|
| **Evidence** | `Evidence<Boolean>` for one query: `Known(value, supportingEvidenceIds, provenance)` or `Unresolved(causes, candidateEvidenceIds)` |
| **Decision** | The three-valued projection of evidence or of an expression: True, False or Unknown(causes) |
| **Finding** | A named program output whose status is a Decision. False means only "not established" |
| **Recommendation** | A named Education action whose disposition (`Proposed`, `NotApplicable`, `Withheld`, `Unresolved`) is computed from its indication, prerequisites and exclusions. Never approval |
| **Need** | A query-level statement that evidence for one query is currently unresolved, with a stable key. It is not a question, a task or a request |
| **Authoring hole** | An `undecided` item, written in place of a rule that nobody has decided yet. It previews as `Marker[id]`, blocks normal compilation and is never patient uncertainty |

**Pseudocode, not PPL**, for what this program computes:

```text
f.demo = applicability AND evidenceValue(q.demo)
q.demo = for DemoAssessment records about item-x from s1/s2, admissible in this episode and encounter:
         Known(true) if the current record is Affirmed, Known(false) if Denied, otherwise Unresolved(causes)
```

To author a variation, copy a program and scenario and edit them. [try/README.md §Exercises](../../try/README.md#exercises) walks through changing an assertion, swapping criteria, removing evidence and adding a hole, with the expected result of each.

