## 9. Order of work

Each step ends with all checks passing. No step runs both formats longer than needed.

| Step | Work | Done when |
|---|---|---|
| 0. Trial | Throwaway. Write the GERD and UTI drafts in this syntax and convert them to today's compiler input. Have an agent translate the UTI section, and check its meaning independently | Results match today's; a list shows what CQL supplied and what did not fit; the agent's translation is scored on 16 patients. **Owner decides whether to continue** |
| 1. Parser | Grammar, typed source tree, positions, error recovery | All section 5 examples parse; malformed input tests pass |
| 2. Compiler | `compile(text)` produces the typed program; convert the active programs | Every converted program gives the same outcomes as its JSON version |
| 3. Records and cases | Typed records, `.pplcase`, convert 21 `try/` files, 181 conformance fixtures and the program examples. Probably the largest step | Every existing case has a converted version with the same expected result, except the listed replacements (R-CASE-6) |
| 4. Identity | CBOR encoding, new scheme names | R-ID-5 and R-ID-6 tests pass |
| 5. Remove JSON | Delete the old entry points, files, options and dependency; add R-GUARD-1 | The guard passes with no exceptions beyond 4.5 |
| 6. Behavior fixes | R-FIX-1 to R-FIX-7, one at a time | Each fix's tests pass, and only results that fix intends to change have changed |
| 7. Documents | Update the README, RFC, contract and plan (section 11) | No current document calls JSON the source |

Steps 1–5 must not change the result of any program that compiles today. They do add forms the engine did not accept: `or`, `not`, an undecided item inside a condition or as a whole `define`, and one undecided item used in several places. No JSON result exists to compare these with. They also refuse a few things that today's compiler accepts, listed in section 14 under 2026-12-31. Step 6 changes results on purpose. Keeping them apart shows whether a changed result came from the conversion or from a fix. R-FIX-8 is delivered by steps 1 and 2, and R-FIX-9 by step 7.

During steps 2–4, a temporary comparison tool may read the old JSON. Step 5 deletes it.

