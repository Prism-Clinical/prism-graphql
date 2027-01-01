## 6. What comes from CQL

Baseline: CQL 1.5.3, as the RFC already pins.

### 6.1 Rules

- **R-CQL-1** Adopted syntax keeps CQL's spelling, precedence, types and result for every input.
- **R-CQL-2** A CQL feature outside the subset is rejected with "not supported in PPL" and the reason. It is never given a different meaning.
- **R-CQL-3** `"Name".value` is the only way to read evidence in a condition. To CQL, evidence is a tuple with a Boolean `value`. The engine carries the causes of unknown alongside it, and authors cannot discard them. A `define` must be Boolean: one that names evidence without `.value` is refused with `TYPE_MISMATCH`, as today's compiler does, although official CQL accepts it.
- **R-CQL-4** Tests compare PPL with an official CQL implementation on true, false and unknown for every adopted operator.

### 6.2 Ledger for this version

| CQL feature | Decision | Reason |
|---|---|---|
| `library`, `codesystem`, `valueset`, quoted names, comments | Adopt | Same need |
| `define` | Adopt | Named rule |
| `and`, `or`, `not`, parentheses, `true`, `false` | Adopt | Same three-valued results PPL needs |
| `=` | Adopt only between a record's choice field and one of its listed values | Other comparisons have no supported type yet |
| `exists` | Reject | Turns an empty chart into "no" |
| `is null`, `is true`, `is false`, `Coalesce`, `IfNull`-style defaults | Reject | Turn unknown into an answer. `is true` gave false for unknown (Verified) |
| `null` | Reject | Unknown must have a reason |
| Retrieve `[Type: "Codes"]` and queries | Reject | Return a list, which cannot tell "not recorded" from "recorded as no". `evidence` replaces them |
| Tags in comments | No meaning | A comment must never change behavior |
| `if`, `case`, `xor`, `implies`, functions, `parameter`, `context`, `using`, `concept` and `code` definitions | Leave out | No current need |
| `include … version … called …` | Use, with the version required | A plan names a shared file ([FILES](../2027-01-01-ppl-shared-files-design.md) section 6, 2027-01-01; card P6.26) |
| Quantities, units, dates, intervals, `Count` | Reserve | See 6.3 |

### 6.3 Reserved for later

When PPL adds numbers, units, dates, ranges or counting, it must start from CQL's spelling and semantics. Until then they are rejected as "reserved". Two known points need a decision at that time: comparing 5 mg with 3 cm gives unknown without an error, and queries drop duplicates by default (both Verified).

### 6.4 What we reuse

- **The grammar.** Copy the needed rules from `grammar/cql.g4` in `cqframework/clinical_quality_language` (Apache 2.0) at one pinned commit that matches 1.5.3. Name its source, tag and commit in the grammar file, include the Apache 2.0 licence text beside it, keep any notice the file itself carries, and record what was removed or added. The trial reports that `cql.g4` carries no notice of its own. Generate the parser with ANTLR. *(Judgement; the trial confirms it.)*
- **The official compiler and engine as test references only.** They are development dependencies and never decide a PPL result. The JavaScript compiler is in beta.

### 6.5 Old and new error codes

| Today | New |
|---|---|
| `UNDEFINED_REFERENCE`, `TYPE_MISMATCH`, `CYCLIC_EXECUTION_DEPENDENCY`, `EXCLUSIVE_BRANCH_OVERLAP` | Unchanged |
| `UNRESOLVED_AUTHORING_HOLE` | `UNDECIDED_ITEM` |
| `INVALID_DECLARATION_ID` | `DUPLICATE_NAME`; for a badly formed name, `SYNTAX_ERROR`. For the reserved `ctx.` prefix: none. Text has no context references, so a quoted name may begin with `ctx.` |
| `SOURCE_INVALID` | `MISSING_CLAUSE`, `REPEATED_CLAUSE` or `SYNTAX_ERROR`, whichever fits. For a `ppl` number this compiler does not support, the new code `UNSUPPORTED_LANGUAGE_VERSION` (R-LANG-14) |
| `UNKNOWN_EXECUTABLE_PROPERTY`, `UNSUPPORTED_CONSTRUCT` | `CQL_NOT_SUPPORTED` or `CQL_RESERVED` for CQL features, otherwise `SYNTAX_ERROR` or `TYPE_MISMATCH` |
| `UNSUPPORTED_CONTEXT_REFERENCE`, `UNSUPPORTED_PROOF_FRAGMENT` | None. Text has no way to write these mistakes |

