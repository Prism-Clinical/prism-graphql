## 2. Decisions this rests on

### 2.1 By the owner on this design, 2026-12-27

These are the owner's answers, as passed on by the coordinator.

| # | Question | Owner's answer |
|---|---|---|
| Approach | Rule by rule, patients first, or source line by line? | **Patients first.** "For D approach we need more work on this, but B makes the most sense, we should focus on outcomes and also take clinicians through different parts and confirm separately, so it is not overwhelming clinicians." I had recommended source line by line. |
| Q1 | Does the clinician state the expected result first, or confirm a shown result? | **The clinician chooses.** "They can choose, if they add an expectation doc that we define, then they want the expected results confirmed first, otherwise we can confirm the result as shown. Lets worry about the expectation doc later." |
| Q2 | Who approves? | **The author alone, for now.** "Right now just the author, but we can change it later." |
| Q3 | Where is the review done in the first version? | **A screen in the admin dashboard**, with stored approvals. I had recommended a generated document. |
| Q4 | What is reviewed again after a change? | **Any change voids the approval; the view marks what changed since the last approved version; the clinician signs the whole again.** |
| Q5 | May a version be approved while a limit, dose or duration exists only as text no patient can test? | **Yes, with a separate tick for each and a list in the record headed "checked by reading only".** |

### 2.2 Approved by the owner since, and applied here

All approved on 2026-12-29 or 2026-12-30. Each is taken as given. The last column says what it changes in this design.

| Approved | Rule | Effect here |
|---|---|---|
| Every source line is accounted for. This was this document's option O1 | IMPROVE R-VIEW-2 | The plan states the lines it covers. A covered line that nothing cites, and that is not marked `not a rule`, blocks publication. Section 8.3 |
| A plan may act on a fact that is not known, if it says how. The compiler lists every rule that may do so, and the clinician confirms each | IMPROVE R-KNOWN-5, R-VIEW-3 | A new part. Section 8.1 |
| A plan may let the date decide between records. Before publication a clinician confirms every such item, and an unconfirmed one blocks publication. Where the confirmation is recorded was left to this document | DIS R-DIS-14, decision 4; TIME section 9.1 | A new part, and new fields in the approval record. Sections 8.2 and 11 |
| When records disagree and the plan says nothing, the provider is asked, and only the provider settles it. The plan may say otherwise | SPEC R-FIX-4, 2026-12-29; FLEX section 9, 2027-01-01 | The words in section 4 |
| Advice for or against, the source's own strength wording, and who decides | IMPROVE R-DIR-1 to R-DEC-1 | More result words. Section 4 |
| One recommendation can override another | IMPROVE R-OVR-1 to R-OVR-6 | Wording, and one more patient. Sections 4 and 6.2 |
| Roots, steps, stops, groups and `one of`. A step may carry its own `cites` and `rationale` | SHAPE as cut down in IMPROVE section 7; SHAPE R-SHAPE-5a | The "why" view shows the route. Sections 6.2 and 7.1 |
| Numbers, units, dates, readings, events, medications and the allergy check | VOCAB | The first version's assumptions about "Task C" are now approved rules. Section 14 |
| Record age in hours, earlier episodes, due dates, age at an event, results taken too early | TIME | More example patients and wording. Sections 6.2 and 7.1 |
| The extra example patients and the fixed wording for all of the above | IMPROVE R-VIEW-4, R-VIEW-5; DIS section 12; VOCAB section 11 | Section 6.2 and section 7.1 take them as written |
| Shared definitions for a field of medicine ("packs"): direction only | IMPROVE R-PACK-1 to R-PACK-4 | A pack's fingerprint is part of the approval. Section 11.1 |

**Still the owner's, and not assumed here:** whether a provider's answer may settle a record that cannot be read (SPEC section 13, call 3). No generated patient depends on it.

