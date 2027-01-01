## Source map

| Path | Contents |
|---|---|
| `src/index.ts` | The public API: every `experimental*` function and its types |
| `src/text/` | The parser and the only compilers: `compileText` and `compileTextPreview` |
| `src/compile/` | The package that a compiler makes: its types, its markers, and the registry that says which packages are genuine |
| `src/s1/` … `src/s7/` | The evidence pipeline stages |
| `src/bound.ts`, `src/handoff.ts`, `src/preview.ts` | Query-bound selection, the internal S3→S4→S5 evidence handoff, and preview-query evaluation |
| `src/execute/` | Program expression evaluation (`execute.ts`), raw-record execution and preview (`raw.ts`), the shared evidence projection (`project.ts`) |
| `src/identity.ts`, `src/need.ts` | Need identity and single-query Need existence and deferral (I7 sub-slices) |
| `src/quote.ts` | How a message writes a value: text in quotes with hidden characters shown, anything else by its parts |
| `src/assessment*.ts` | Provider-assessment validation, conversion, next snapshot, reevaluation (B4–B7) |
| `src/recommendation.ts` | Recommendation disposition reducer (R3) |
| `src/matters.ts` | Which unknown evidence and undecided items can still change one finding or recommendation (SPEC R-FIX-5, P6.9). Preview evaluation calls it only with `undecidedOnlyWhereItMatters` (`src/execute/execute.ts`, P6.10) on, which is off until P6.8. Query Needs (`src/need.ts`, P6.11) ask only where it names the query, with `questionsOnlyWhereTheyMatter` on, also off until P6.8; records that disagree are always asked about (`alwaysAsked`) |
| `src/try/` | The `try:ppl` runner (`try-ppl.ts`) and its `request`/`respond` commands (`try-assess.ts`). These read and write files and are not exported |
| `src/__tests__/` | Unit tests, contract-derived tests and fixture runners |
| `try/` | Editable programs and scenarios for the runner |

