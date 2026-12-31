## 11. Effect on existing decisions and plans

If approved, this specification replaces:

| Existing | Change |
|---|---|
| RFC line 50, JSON as the initial canonical source | Text is the only source. The RFC anticipated text only as another view of the same model |
| First-program contract line 14 ("written as a typed JSON source model"), and line 173 on undecided items | Replaced by sections 5 and R-FIX-5 |
| Evidence contract section 4, `explicit-assertion-v0`: no precedence, and Denied with Indeterminate is "no" | Policy version `1` replaces it in step 6 (R-FIX-1, R-FIX-4) |
| First-program contract lines 175–176, undecided evidence | Unchanged (R-UND-6) |
| D-AV-01 (proposed): convert text to the JSON compiler input | Rejected |
| D-AV-02 (proposed): custom syntax | Replaced by section 5 |
| D-AV-03 (proposed): case formats | Physical formats replaced by 4.4; the rules that keep expected results independent stay |
| AV-A2a, AV-A2b (accepted) | Kept as history; error-handling and equivalence ideas can be reused |
| AV-B1a to AV-B4b | Re-planned to steps 0–2. The unmerged lexer is reused only if the trial shows it fits |
| AV-A4 (in review), AV-B5 to AV-B10 | Check for JSON assumptions before starting |
| Composition study | Its research records are not architecture and are unaffected |

I read the slice lists and decisions, not every slice in full. Step 7 must search all plan documents for remaining JSON assumptions.

