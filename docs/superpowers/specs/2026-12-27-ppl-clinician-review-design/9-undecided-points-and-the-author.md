## 9. Undecided points and the author

- **R-Q-1** Every `undecided` item in the program is one question (R-UND-8, SPEC:235). The question shows the item's `explains` text and its cited lines side by side (SPEC:224–226).
- **R-Q-2** A question can also exist with no undecided item, for something the source never mentions, such as allergies (GAPS:72). These come from the translation agent's question list. Its format is not settled; this design needs each question to have a stable number, a text, and the source lines it concerns, if any.
- **R-Q-3** The author gives each question one of three answers:
  - **Answered:** the author's words, in English.
  - **Left open on purpose:** the item stays undecided, and the version cannot be approved for publication (R-UND-2, SPEC:239).
  - **Not for this plan:** the author says the point is outside the plan's scope, with a reason.
- **R-Q-4** An answer is recorded with who, when, the question, the answer, and the fingerprint of the English it was asked about. The **question log** is kept outside the program, because approval and its history do not belong in source (R-LANG-3, SPEC:209), and because an answered item is deleted from the program and would take its reason with it.
- **R-Q-5** An answer does not change the program. It becomes new English: either the source is revised, or the answer is added to it as an addendum that the program can cite. Either way the English fingerprint changes and a new translation is made. The log links the answer to the version that first reflects it. (Judgement: this keeps one rule, "the program cites the English", with no second path by which an answer reaches the program.)
- **R-Q-6** The screen never suggests an answer. GAPS recommends that the agent may not choose when the English is unclear (GAPS:225).
- **R-Q-7** Results that depend on an open question show "Not decided - Question N", so the clinician sees which patients each question affects.
- **R-Q-8 One question for every plan that asks for records.** *(Owner, 2027-01-01; [FLEX](../2027-01-01-ppl-plan-defaults-design.md) section 8.5.)* "If something this plan asks for is withheld, and it could change a recommendation, should the plan give no recommendation, or give it with a notice that it may be different?" It lists the recommendations, and the author can answer for each. Unlike the others it has a default, which is no recommendation. Leaving it unanswered blocks nothing, and the screen says that the default is in use.

These are questions to the **author** about the care plan. They are not the questions a plan asks a **provider** about one patient, which appear in results (section 4).

Worked example, from the UTI section:

```
Question 1                                                 affects 3 patients
 The source allows it in one line and restricts it in another.
   178  * Acceptable in first/second trimester only if no alternatives
   199  - All standard agents acceptable
 ( ) Answer: ______________________
 ( ) Leave open on purpose
 ( ) Not for this plan, because: ______
```

