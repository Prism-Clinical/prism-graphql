## 3. Constraints

- **From the SPEC (Verified).** CQL spelling means what CQL means (SPEC:262-263). Every Prism statement starts with a word CQL does not use (SPEC:214). One definition per name; no edge lists; no loops; order never changes a result; absence is never "no"; every result has an explanation; the rule graph is analyzed before any patient is seen (SPEC:305-311). `and`, `or` and `not` are three-valued and an unknown keeps its causes (SPEC:315). An undecided item blocks publication (SPEC:248). Source limits: 131,072 bytes, nesting 64 (SPEC:228).
- **From the plan (Verified).** Phases 1 to 5 change no result of a program that compiles today (plan README:39; SPEC:483). No medications, doses, numbers, units or dates (README:40).
- **From the trial (Reported, trial report sections 2, 3, 7, 11).** Text holds today's flat programs and gives the same results: 9 of 9 synthetic scenarios and 16 of 16 patients. No engine has yet run `or` or `not`. "Same results" did not prove "same program"; a field-by-field comparison was needed. This design leans on `or` for every shared recommendation, so that gap matters more now.
- **From the owner.** D1 to D10, and the strategy in section 1.

