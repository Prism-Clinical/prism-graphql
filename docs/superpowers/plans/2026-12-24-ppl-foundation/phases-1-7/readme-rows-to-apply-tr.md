## README rows to apply [TR]

Only the coordinator edits the README table. These rows are for the move of the tests to typed records (2027-01-01). P5.7a is a new row after P5.7. The row for P5.8 changes what it needs. The last row is the part of P6.15 that could not be built yet.

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P5.7a | Tests that call the raw-record functions moved to typed records | P3.2, P5.6 for the first half; P3.15, P3.17, P3.18 for the second | `feat/ppl-tests-typed-complete` | built |
| P5.7b | A typed entry point for the Need of one query, and its tests moved | P3.2 | | built |
| P5.8 | Old record entry points and bridge removed | P5.3, P5.6, P5.7, P5.7a, P5.7b, P3.15, P3.17, P3.18 | | locked |
| P6.15a | `try:ppl --documents <folder>`, the rest of P6.15 | P6.15, P3.17 | `feat/ppl-try-documents` | built |
| P6.16 | One list of what blocks publication | P6.15 (P6.10 not needed: the list is read from the compile result; P6.8 rechecks it) | `feat/ppl-publication-blockers` | built, except the P6.7b part |
| P7.1 | Library README | P6.16 | `feat/ppl-library-readme` | built, with marked gaps for P5.8 and P6.7n |
| P7.2 | RFC and contracts | P6.16, and section 11 of the spec carrying the owner's decisions (PSC C1 to C4, C7, Composition K4 to K7) | | locked: section 11 does not carry them |
