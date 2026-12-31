## Reading a program

The complete executable source for this walkthrough is [try/programs/schematic.ppl.json](../../try/programs/schematic.ppl.json), a copy of the accepted [schematic-demo-finding.ppl.json](../../../../docs/superpowers/records/pathway-language/programs/schematic-demo-finding.ppl.json). Programs are JSON. There is no textual syntax parser, visual editor or authoring interface. The format is the proposed source format of the [first-program contract](../../../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md), not a finalized schema.

| Part | In the schematic program | Meaning |
|---|---|---|
| Package identity | `"package": {"id": "schematic.demo-finding", "state": "Draft", "nonclinical": true}` | The package ID is part of every output's identity and every Need key |
| Value set | `"valueSets": {"demo-vs/item-x@1": {"expansion": [{"system": "demo-cs", "code": "item-x"}], ...}}` | A pinned, flat expansion. S2 checks membership against it. There is no terminology service |
| Applicability | `"applicability": {"kind": "Predicate", "expr": {"all": []}}` | Required. Here it is unconditional (an empty `all` is True), written explicitly |
| EvidenceQuery | `{"id": "q.demo", "kind": "EvidenceQuery", "output": "Evidence<Boolean>", "contract": {...}}` | One question answered from records |
| Record type and sources | `"retrieve": {"type": "demo-model/DemoAssessment@0.1", "sources": ["s1", "s2"], "valueSet": "demo-vs/item-x@1"}` | Which fictional records are read, from which sources. Records from other sources are outside the envelope |
| Correction authority | `"corrections": {"authority": "demo-policy/same-source-amend@1"}` | The one supported schematic rule for who may amend a record |
| Admissibility | `"admissible": {"episode": {"eq": [...]}, "encounter": {"eq": [...]}, "assertionKind": {"in": ["ClinicianDocumented", "PatientReport"]}}` | Which candidate records may be used at all: same episode, same encounter, an allowed kind |
| Policy | `"policy": "explicit-assertion-v0"` | The one implemented resolution policy |
| Establishing / refuting criteria | `"establishes": {"eq": [{"field": ["c", "assertion"]}, {"enum": "AssertionValue.Affirmed"}]}`, `"refutes"`: the same with `Denied` | What a record must say to count for or against the question. `obligations: [{"disjoint": ["establishes", "refutes"]}]` makes the compiler reject overlapping criteria |
| Predicate | `{"id": "p.demo", "kind": "Predicate", "expr": {"evidenceValue": {"ref": "q.demo"}}}` | Projects the query's evidence to a Decision |
| Finding | `{"id": "f.demo", "kind": "Finding", "status": {"all": [{"ref": "applicability"}, {"ref": "p.demo"}]}, "label": "..."}` | A named, labelled result. It performs no action |
| Recommendation | Not in this program. See [Recommendations](recommendations.md#recommendations) | One fixed Education action kind |

The terms used throughout:

| Term | What it is |
|---|---|
| **Evidence** | `Evidence<Boolean>` for one query: `Known(value, supportingEvidenceIds, provenance)` or `Unresolved(causes, candidateEvidenceIds)` |
| **Decision** | The three-valued projection of evidence or of an expression: True, False or Unknown(causes) |
| **Finding** | A named program output whose status is a Decision. False means only "not established" |
| **Recommendation** | A named Education action whose disposition (`Proposed`, `NotApplicable`, `Withheld`, `Unresolved`) is computed from its indication, prerequisites and exclusions. Never approval |
| **Need** | A query-level statement that evidence for one query is currently unresolved, with a stable key. It is not a question, a task or a request |
| **Authoring hole** | `{"hole": {"id", "type", "explains"}}` written in place of an undecided rule. It previews as `Marker[id]`, blocks normal compilation and is never patient uncertainty |

**Pseudocode, not PPL**, for what this program computes:

```text
f.demo = applicability AND evidenceValue(q.demo)
q.demo = for DemoAssessment records about item-x from s1/s2, admissible in this episode and encounter:
         Known(true) if the current record is Affirmed, Known(false) if Denied, otherwise Unresolved(causes)
```

To author a variation, copy a program and scenario and edit them. [try/README.md §Exercises](../../try/README.md#exercises) walks through changing an assertion, swapping criteria, removing evidence and adding a hole, with the expected result of each.

