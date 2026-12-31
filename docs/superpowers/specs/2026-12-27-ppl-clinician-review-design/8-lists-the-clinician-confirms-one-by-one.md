## 8. Lists the clinician confirms one by one

Three lists come from the compiler. Each item is a statement about what the plan does, in fixed words, and the clinician says whether the plan should do that. They are separate parts so that none is lost among patients.

Rules for all three:

- **R-LIST-1** The compiler makes the list. The screen adds and removes nothing.
- **R-LIST-2** Each item shows its sentence in fixed wording, the source lines its statement cites, and the example patients that show it at work, with a link to each.
- **R-LIST-3** The clinician gives each item one of two answers: "This is what the plan should do", or "It is not", with a note. The second is a dispute (R-PART-5): it blocks the part and goes back to the author.
- **R-LIST-4** A confirmation is tied to the item's own fingerprint. It covers everything the item's meaning rests on, and every word shown to the clinician for it. (Judgement)
  - **A "decided by date" item (8.2):** the contract identity of the `evidence`, `reading` or `event`; all text shown for the item; and its cited lines. The `use` clause, `current within`, `counts from`, `not within` and the `episode` word are already part of that identity (DIS R-DIS-5; VOCAB R-TIME-7 as changed by TIME section 9.1). So changing any of them makes the item unconfirmed again.
  - **A "not known" item (8.1):** the identity of the rule that acts (the recommendation, step, stop or override); the `known` statement with its `false when` list; the contract identity of the fact that the `known` names, and so its `use` and `current within`; all text shown; and the cited lines of each. So adding a cause to the list, changing what "too old" means, or adding `use latest` to the fact (the case DIS R-DIS-13 warns of) makes the item unconfirmed again.
  - **A `counts when missing` item (8.1):** the contract identity of the item that carries the clause and of the event it names, all text shown, and the cited lines.
  - **The list of 8.3:** the covered range, and each `not a rule` line with its text and reason.
- **R-LIST-5** A confirmation is stored by the service when it is made, with who, when, the fingerprint and whether the identity was verified (section 13). A later "It is not" for the same fingerprint withdraws it. The approval record (section 11.1) copies the confirmations that stand. The program holds none of it (SPEC R-LANG-3).

