## I1 compiler: interpretations where the contract is silent

Each item below is an implementation choice, not an accepted semantic. None changes an example expectation. Review of 3ecd664 accepted items 1, 2 and 4.

Two former items are now settled in the contract:

- `UNDEFINED_REFERENCE` also covers undeclared catalogue fields and enum values (§5).
- Criteria are restricted to `c.assertion` (§2).

1. **A structural failure omits hole diagnostics.** When any structural diagnostic exists, both modes return the same structural diagnostics only, matching the examples’ `sameDiagnostics` rule. The contract does not say whether `UNRESOLVED_AUTHORING_HOLE` should also be listed when holes coexist with a structural error. Smallest counterexample: the GERD program with one `ref` renamed to a missing ID.
2. **Identifier namespaces.** Declaration and EvidenceReference IDs share one namespace; hole IDs have their own, and must also be unique. A duplicate is reported at every occurrence, with `INVALID_DECLARATION_ID` also used for duplicate hole IDs.
3. **“Allowed position”** for an expression form means anywhere in that field’s expression tree. Holes are accepted only as the whole field.
4. **“Smallest JSON Pointer”** for a cycle is compared by Unicode code point.
5. **Declarations with an invalid kind** keep their ID, so references to them add no `UNDEFINED_REFERENCE`.
6. **Citation shapes.** `lines` is a `[first, last]` range, and `quote` keys must fall inside it. Files, digests and quotations are not read.

