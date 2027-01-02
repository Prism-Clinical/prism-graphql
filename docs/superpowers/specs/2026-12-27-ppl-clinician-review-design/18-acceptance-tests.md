## 18. Acceptance tests

For the slices that would build this. Each is also run with the feature undone, to see the test fail.

| ID | Test | Requirement |
|---|---|---|
| V1 | Each engine result gives its word and reason, for advice for and against; unknown and undecided never give "Not offered"; "No advice against it" is never shown as "Offered" | R-WORD-1 to 5 |
| V2 | For a program with one range limit, the generator gives the patients in R-PAT-6 and R-PAT-7, each differing from the starting patient in one condition; the same program gives the same patients twice | R-PAT-4 to 7 |
| V3 | Moving a limit by one step changes at least one generated patient's result or raises the R-PAT-10 report. Run on the UTI term limit moved to 36 weeks | R-PAT-10 |
| V4 | A dose changed tenfold changes no patient result and does change one reading item | R-READ-1, R-READ-2 |
| V5 | A rule's English names every condition in the rule and every cited line; a rule with no citation says so | R-WHY-1, R-WHY-5 |
| V6 | Changing one character of the English, the program, a case, the meaning-check file or an answer makes the approval invalid | R-CHG-1 |
| V7 | A change to one rule marks its part changed and leaves a part with identical rules, patients and results unchanged; a change that moves another part's results marks that part changed | R-CHG-2, R-CHG-3 |
| V8 | A program with an undecided item can reach "Reviewed, open points remain" and never "Approved" | R-APP-8 |
| V9 | An approval cannot be recorded with an unconfirmed part, an open dispute, an unconfirmed list item, an unticked reading item, an unanswered question or an unanswered meaning-check finding | R-APP-7 |
| V10 | With an expectation document, a differing expectation is shown before confirmation and stays in the record | R-CONF-2 |
| V11 | Each row of both tables in R-PAT-13 gives its patients, for a program with that construct and no other | R-PAT-13 |
| V12 | Every `use latest`, `use first` and `only when` item is on the "decided by date" list with its fixed sentence; an item with `use agreed` or no clause is not | R-DATE-1, R-DATE-2, R-DATE-4 |
| V13 | With one "decided by date" item unconfirmed, the publication check lists it; confirmed, it does not; changing its `use` clause or its `current within` lists it again; an "It is not" after a confirmation lists it again. The same four for a "not known" item, where the changes are a cause added to `false when`, the fact's `current within`, and `use latest` added to the fact | R-DATE-3, R-NK-4, R-LIST-4, R-LIST-5, R-APP-10 |
| V14 | Every rule the compiler reports under IMPROVE R-KNOWN-5, and every `counts when missing`, is on the "not known" list. A rule that reads no `known` is not | R-NK-1 |
| V15 | A covered line marked `not a rule` is on the list of section 8.3 with its reason. Removing the mark gives `SOURCE_LINE_NOT_USED`, the line is shown as "Not accounted for", and the review can end only as "Reviewed, open points remain". Marking one line "should be a rule" blocks the part | R-SRC-1 to R-SRC-3, R-APP-8 |
| V16 | For a recommendation reached by two routes, "why?" shows each open route with every step's citation and `rationale`, and names the step that closed the other. Changing a `rationale` changes no result, marks the part changed and voids the approval | R-WHY-7, R-APP-4, R-APP-5 |
| V17 | Every record of a patient appears exactly once in "why?", with its reason where it was set aside | R-WHY-4 |
| V18 | A version with an empty blocker list and no Approved record is not published. Nor is one whose Approved record differs in any fingerprint. A trial-only record is refused for clinical use, and every record made with a typed name is trial only | R-APP-11, R-APP-12, R-WHO-1, R-WHO-2 |
| V19 | A recommendation with no citation stops the review from starting and is named. A step with no citation does not, and is a reading item | R-HOLE-1 |
| V20 | The combinations table has one row for each combination with the engine's result, and confirms nothing. Above the compiler's limit it is absent and the part says so | R-HOLE-2 |
| V21 | After a change to one rule, an unchanged part and an unchanged list item need no new confirmation and keep their original person and time, also when the earlier record was not approved. A changed one needs a new confirmation | R-CHG-5, R-CHG-6 |
| V22 | A new pack version named by the plan voids the approval | R-APP-4a |
| V23 | Strength and decider are shown and change no result. A result reached because a fact is not known says so and shows the open question. Advice against a drug carries no allergy statement | R-WORD-6 to 8 |
| V24 | A `rationale` and a `not a rule` reason appear only as marked quotes. A due date, an age from before the dating starts and an age after birth are shown as R-WHY-9 says | R-WHY-8, R-WHY-9 |
| V25 | A patient suggested by an agent is absent from the review until the clinician adds it, and is then marked as suggested by an agent | R-PAT-1 |
| V26 | An `admit episode earlier` item never reads "If the records differ, the provider is asked" | R-DATE-2a |

