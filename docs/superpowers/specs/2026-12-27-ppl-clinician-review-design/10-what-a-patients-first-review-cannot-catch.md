## 10. What a patients-first review cannot catch

The UTI test planted 21 mistakes (Verified: GAPS:76–81).

| Outcome in the test | Count | In this design |
|---|---|---|
| Rejected by the compiler | 4 | Never reaches review |
| Changed a drug result for some patient | 11 | Visible in an outcome part, if the clinician notices the wrong result |
| Changed displayed text only | 3 | Caught only in "Checked by reading only" |
| Silent for all 16 patients | 3 | Term limit set to 36 weeks: caught by R-PAT-6 and R-PAT-10. Missing citation: shown by R-WHY-5. False citation: caught only if the clinician opens "why?" and reads the source |

Holes, each with the smallest addition I can see. The owner decided each option on 2026-12-30 or 2026-12-31.

| Hole | Why patients miss it | Option |
|---|---|---|
| **H1. A rule the translation left out.** | No rule means no outcome, no part and no patient | **Closed on 2026-12-30.** O1 was taken as IMPROVE R-VIEW-2. Section 8.3 |
| **H2. Two conditions that go wrong only together.** | Patients change one thing at a time (R-PAT-5). Overrides and "not known" rules make this more likely than it was | **O2, taken.** In each outcome part, a line: "N other combinations exist; M give Offered", which opens a table of every combination of conditions and its result. Read-only unless the clinician adds one as a patient. Possible up to the limit the compiler already sets for its own checks (IMPROVE R-CHK-3) |
| **H3. A rule or step that cites the wrong lines.** | Results are right; only the "why?" view shows the mismatch, and opening it is optional | **O3, not taken.** Requiring "why?" to be opened once for each rule before its part can be confirmed. It would add reading to every part. Opening "why?" stays optional |
| **H4. A rule or step with no citation.** | Only a compile warning (SPEC:409). `covers` makes sure every line is used by something. It does not make sure every rule has a line | **O4, taken.** A recommendation with no citation blocks the start of review. A step or stop with no citation does not block; it is listed in "Checked by reading only" with its own tick. Compilation is unchanged |
| **H5. Agreeing by habit.** | The default shows the result first (owner, Q1) | The owner's expectation document is the answer for those who choose it. No further option proposed |
| **H6. A date rule that is right in words and wrong in medicine.** | Whether "the latest result wins" is right for a fact is a clinical judgement no patient proves | Closed as far as a review can: section 8.2 puts each one to the clinician |

- **R-HOLE-1 (O4)** The review of a program in which a recommendation has no citation does not start. The screen names the recommendation. A step or a stop with no citation is a reading item (R-READ-1).
- **R-HOLE-2 (O2)** Each outcome part has a read-only table of every combination of the conditions that feed the outcome, with the result for each. Nothing in it is confirmed. The clinician can add any row as a patient (R-PAT-2). Above the compiler's limit the table is not shown, and the part says so.

What stays open after these: a rule or step that cites the wrong lines (H3) is seen only by a clinician who opens "why?".

