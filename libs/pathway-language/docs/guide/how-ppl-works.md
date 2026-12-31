## How PPL works

```mermaid
flowchart LR
  P["Authored program<br/>*.ppl.json"] -->|"experimentalCompile<br/>or experimentalCompilePreview"| C["CompiledPackage<br/>or PreviewPackage<br/>(holes kept as markers)"]
  I["Runtime input<br/>subject, episode and encounter context,<br/>raw record revisions and retractions,<br/>snapshot: coverage, failures, rejected items"] --> Q
  C --> Q["Each EvidenceQuery:<br/>S1–S6 over the runtime input"]
  Q -->|"query evidence"| D["S7: Decision<br/>True / False / Unknown(causes)"]
  D --> E["Program expressions<br/>applicability, Predicates"]
  E --> F["Findings"]
  E --> R["Education Recommendations<br/>(disposition reducer)"]
  Q -.->|"separate entry point:<br/>experimentalQueryNeed"| N["Query Need<br/>(none / evidence / deferred)"]
```

1. **Compile.** `experimentalCompile` checks the program against the first compiler subset and returns a `CompiledPackage`, or diagnostics with JSON Pointers. Any authoring hole refuses normal compilation. `experimentalCompilePreview` accepts the holes and keeps each as a marker in a `PreviewPackage`, which can never be published.
2. **Evaluate the evidence.** For each EvidenceQuery, the evaluator runs stages S1–S6 over the runtime input and produces `Evidence<Boolean>`: either `Known(value, supporting records)` or `Unresolved(causes, candidate records)`.
3. **Project.** S7 turns that evidence into a three-valued `Decision`: True, False or Unknown with the same causes.
4. **Execute the program.** Predicates, the applicability predicate and `all(...)` combine Decisions with Kleene logic. Findings report a status, and Recommendations pass through the disposition reducer.
5. **Needs** are computed by a separate, query-bound entry point (`experimentalQueryNeed`). Program execution does not emit them. The provider-assessment harness uses that entry point.

The compiled program and the runtime evidence stay separate. The same compiled package can be evaluated against any number of inputs, and the evaluator never changes the program.

