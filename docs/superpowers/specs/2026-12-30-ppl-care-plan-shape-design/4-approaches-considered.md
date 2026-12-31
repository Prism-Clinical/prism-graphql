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

