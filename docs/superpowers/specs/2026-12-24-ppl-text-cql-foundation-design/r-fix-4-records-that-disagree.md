### R-FIX-4 Records that disagree

**Today:** an alarm symptom recorded as both Denied and Indeterminate counts as absent, so the recommendation is proposed. Affirmed with Indeterminate counts as present. Affirmed with Denied is already Unknown(Conflicting).

**Rule** *(decided by the owner on 2026-12-27; it replaces the first version, which made only Denied with Indeterminate unknown)*

- PPL never picks a winner between a patient's records by a rule of its own. No record wins for being newer, and no answer wins for being the cautious one. A care plan may say, at the item, that a later record replaces an earlier one (below).
- Records disagree when the admitted current records for one evidence item do not all fall in the same class: establishes, refutes, or neither. The disagreement has exactly one kind from a closed list, so the compiler, the engine and tools can test for it by name:

| Kind | The records include |
|---|---|
| `established-refuted` | One that establishes and one that refutes |
| `established-indeterminate` | One that establishes and one that does neither, and none that refutes |
| `refuted-indeterminate` | One that refutes and one that does neither, and none that establishes |

- **Default.** Evidence whose records disagree is Unknown(Conflicting) and carries the kind. Nothing that needs it is decided, and it is raised to the provider who is running the care plan for that patient. The result lists every record involved with its class, source and date, earliest first; a record with no usable date is listed last and marked.
- **"Raised to the provider"** means this *(decided by the owner on 2026-12-29)*: the disagreement is put to the provider as a decision, and only the provider can settle it. A notice alone is not enough. The owner's words: "when records disagree, the provider is the only one who can make the call to settle the conflict. We aren't just providing a notice, we are letting them decide and then the rest of the care plan can make a recommendation after they have resolved it." And: "the disagreement/conflict should be resolved no matter what, but it may or may not reflect a difference in what is recommended in the care plan. Those two things are not dependent."
  - For every evidence item whose definitely admitted records disagree, the engine asks the provider a disagreement question. (A record that only might be admitted: open point f.) It carries the evidence name, the kind and the record list above.
  - This is the default for every care plan, converted ones included. It needs no `conflicting` word in `settles`, and it is asked whether or not the evidence has an `ask`.
  - It is asked whether or not the evidence matters to this patient's result. This is a stated exception to R-FIX-5 and R-FIX-6, for disagreements only. Resolving the disagreement and what the care plan recommends are independent.
  - Until the provider answers, the evidence stays Unknown(Conflicting) and nothing that needs it is decided. The answer settles the listed records as in R-FIX-1: they stop counting, and stay visible as "settled by provider answer". The care plan then evaluates as usual.
  - A result that does not depend on the evidence is the same before and after the answer.
  - The answer holds as R-FIX-1 says: for the listed records only. A record not on the list, including a changed version of one that is, still counts. If it disagrees with a record that still counts, that is a new disagreement and a new question. If it disagrees only with the provider's answer, the evidence is Unknown(Conflicting) again (R-FIX-1); whether a question is then asked is open point h.
  - PPL still never picks a winner, and the question never says which record is right.
- **Not settled by that decision (open: owner).** Until each is decided, nothing here presumes an answer.
  - (a) What the provider may answer: only "established" or "refuted", or also "cannot tell", and what happens then.
  - (b) What the question says, and who it is addressed to, when the evidence has no `ask`. And when it has an `ask` that does not list `conflicting`: whether the disagreement question uses the author's question text and answers.
  - (c) What `conflicting` in `settles` now means, since a disagreement is always asked. The word stays valid until this is decided.
  - (d) When the same evidence also has another cause, such as a missing or unreadable record, or a gap: whether the disagreement question is still asked, and whether its answer settles only the disagreement. Whether an answer may settle an `invalid` record stays open as well (section 13, call 3). Two cases join this point with `use latest` (DIS section 10.1), each only when the missing date changes the outcome: an undated record together with a disagreement, and a settled record with no date. When the date changes nothing, VOCAB R-TIME-8 has decided it.
  - (e) Whether the answer should also end at some point that R-FIX-1 does not give, such as the end of the encounter. *Settled by the owner on 2027-01-01 for an item with `admit episode any` only: the answer holds for the episode the run names, and otherwise for that encounter ([EUSE](../2027-01-01-ppl-epic-use-design.md) R-EUSE-2, card P6.7i). Open for every other item.*
  - (f) Whether the same holds for the other ways evidence becomes Unknown(Conflicting): versions of one record that conflict (R-FIX-1 table), and a record that only *might* be admitted (the "possible disagreement" below). Until decided, the default question covers only definitely admitted records.
  - (g) *Decided by the owner on 2026-12-29: yes.* How records that disagree are handled belongs to the care plan, and is written at the item it concerns. PPL has no built-in list of cases: nothing in the language or the engine says which disagreements are real for all care plans. The only behavior that is the same everywhere is the default for a care plan that says nothing, which is to ask the provider. The owner's words: "these rules should be specific to the care plan and what is written into the care plan, not specific rules that apply to all care plans. We need to create a flexible language that does not depend on hard coded cases and instead determines the specific action needed within the given node of a care plan." How a care plan writes this was designed and approved by the owner on 2026-12-30 (DIS, plan card P6.7a).
  - (h) When a later record disagrees with the provider's answer, and not with another record: this is none of the three kinds. This includes, under `use latest`, a record dated after the answer. Whether a question is asked again, and what it carries.
- The kind does not depend on which class a rule calls "established". A rule for "no G6PD deficiency" and a rule for "G6PD deficiency" over the same records are both unknown.
- A record that *might* be admitted, for example because its encounter is unknown, counts as a possible disagreement: the result is unknown and that record's own causes are added.
- Records outside the evidence item's episode or encounter are not admitted, so they never disagree with records inside it.
- **The care plan may say otherwise, one evidence item at a time.** It already chooses which assertions establish and which refute. Since 2026-12-30 it may also write `use agreed`, `use latest`, `use first`, or `use latest only when <class> follows <class>, …` on an `evidence` item. The rules are R-DIS-1 to R-DIS-14 of DIS, approved by the owner on 2026-12-30. Leaving `use` out means `use agreed`, which is the default above. No clause names a class as the winner without a date deciding it, and records that still disagree always go to the provider. Under `admit episode earlier`, records of different episodes do not disagree (TIME R-HIST-4).
- The compiler never refuses a care plan for not saying how disagreement is handled. A care plan that disagrees with itself is a different matter and is an error (R-FIX-2).
- `settles conflicting` covers all three kinds. `settles indeterminate` covers only evidence whose records all do neither. *(Judgement)* Since 2026-12-29 a disagreement is asked without the word; what the word then adds is open point (c) above.

*(Judgement: this sends more cases to the provider than today, including Affirmed with Indeterminate, which today is a plain yes.)*

