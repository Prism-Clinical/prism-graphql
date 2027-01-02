## 7. What comes from Datalog

- **R-DL-1** Each name has exactly one definition in one namespace, and every reference must resolve.
- **R-DL-2** The compiler works out dependencies from references. Authors never write an edge list or an order.
- **R-DL-3** Loops are rejected, and the error lists the full loop.
- **R-DL-4** Reordering declarations or records never changes a result.
- **R-DL-5** Absence is never "no". `not` works only on a condition's value, and "not unknown" is unknown. This is the deliberate departure from Datalog.
- **R-DL-6** Every result has an explanation that can be followed back: result → rules → evidence → records and citations.
- **R-DL-7** The compiler analyzes the rule graph before any patient is seen (R-FIX-2).

Datalog's `:-` syntax, recursion and engines are not used.

**Combining unknowns.** `and` is false if any part is false; otherwise unknown if any part is unknown; otherwise true. `or` is the mirror image. An unknown result carries the reasons from every unknown part. `not` keeps the reasons. The explanation keeps every part, including those that did not decide the result.

