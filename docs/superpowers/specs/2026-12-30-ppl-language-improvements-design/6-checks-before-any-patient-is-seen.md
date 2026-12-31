## 6. Checks before any patient is seen

`known` breaks one sentence that SPEC relies on: "filling in an unknown never undoes a settled result". Answering a missing fact now can undo a result, on purpose. Two rules have to change with it.

- **R-CHK-1 Rules that can never work (SPEC R-FIX-2).** For a fact that a `known` statement names, the compiler tries three values: yes, no and "not known, for a listed cause". Any other unknown still need not be tried. For a reading or event it tries one value from each stretch between limits (VOCAB R-ANA-1), plus "not known" if a `known` names it.
- **R-CHK-2 What matters (SPEC R-FIX-5).** Before working out what matters to a patient, a fact that is not known for a listed cause is treated as plainly unknown, and so is its `known`. The rule is otherwise unchanged. The recommendation's result is worked out as normal.
- **R-CHK-3 The limit.** `ANALYSIS_LIMIT` counts combinations, not facts, with the ceiling at today's 20 yes/no facts (1,048,576). A fact with a `known` counts as three. A reading counts as its number of stretches.
- **R-CHK-4 Dependent facts.** Gestational age and an event's elapsed time both move with the date, and the check treats them as independent. It can therefore miss a rule that never works. It cannot give a false error.

| Check in the throwaway model (TRIAL section 3) | Result | The same without the new rule |
|---|---|---|
| Filling in a plain unknown never undoes a settled result | 0 undone in 11,069 | |
| "Can never be proposed" agrees with trying everything, 5,000 random rules | Always | Wrongly says "never" for 356 |
| Questions that could change a result are all listed, 14,168 of them | 0 missed; 1,295 extra | 3,166 missed |
| A missing fact causes no proposal unless the rule reads "not known" (R-KNOWN-5) | 0 exceptions in 159,009 proposals | |
| An overridden recommendation is never proposed while the other applies or might | 0 exceptions in 74,494 proposals | 32,906, if an undecided override were ignored |

These are Verified for the model. The model is not the engine: P0.11, P2.3 and P6.9 must repeat them on the real one. The order matters: `or`, `not` and "what matters" should be proven in the engine before the graph is built, because every shared recommendation is an `or` and every override and stop is a `not`.

