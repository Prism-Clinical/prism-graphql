## 1. Summary

PPL (Prism Pathway Language) will be a text language with one compiler and one engine.

1. **JSON is removed.** Not only from rule files, but also from the compiler input, the compiled form, identities, patient-record inputs, results, test cases and tools.
2. **CQL supplies the medical logic.** Conditions, codes and value sets use a limited set of CQL with the same spelling and meaning.
3. **Datalog supplies the rule structure.** Named rules, one definition each, no loops, no dependence on order, and a traceable reason for every result.
4. **A small Prism layer supplies what neither has.** Reasons for unknown, undecided items, evidence rules, provider questions and recommendations.
5. **Known weaknesses are fixed.** Section 8 gives a rule for each.

JSON removal comes first. The behavior fixes follow, on the new foundation.

### Why

The owner wants a foundation that does not let weaknesses slip in. Today the file reader silently keeps the last of two repeated fields, so a safety exclusion can vanish, and errors have no line numbers (Verified). The cost of changing is low now: `main` has 15 PPL program files, all examples or trials, and no service imports the library (Verified).

A format change alone is not enough. A rule that can never apply is accepted today in JSON, and CQL accepts it too (Verified). Sections 7 and 8 matter as much as the syntax.

