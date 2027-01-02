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
