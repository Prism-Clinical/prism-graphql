Below are part of a specification and two sets of cases. For each case, work out what the specification says should happen. Use only the material in this message. All patients are synthetic, and nothing here is clinical advice.

Rules for your answer:

- Follow the words of the specification, not what you think it should say.
- For each answer, quote the specification sentence or table row that decides it.
- If the specification does not settle a case, write "the spec does not say" and give the reason. Do not guess.
- Answer every case, in order. Do not group cases or leave any out.

**Part 1, what matters.** One table with these columns: Case | Items that matter, or "nothing" | Sentence relied on. For M10 to M13, also give the result that the first table under R-FIX-5 calls for.

**Part 2, questions to the provider.** "Asked" means that a question about this evidence item is put to the provider. For S1 to S8b, one table with these columns: Case | L1 | L2 | L3 | L4 | L5 | L6 | L7 | Sentences relied on. In each list column write "asked", "not asked" or "the spec does not say". For S9 to S12b, one table with these columns: Case | Asked, not asked, or the spec does not say | Sentence relied on.

---

# The specification (extracts, word for word)

### R-FIX-1 Provider answers that change nothing

**Today:** an answer is accepted, but a conflict or invalid record stays unresolved.

**Rule**

- `ask … settles …` names which causes an answer may settle: `missing`, `conflicting`, `invalid`, `inadmissible`, `indeterminate`. At least one is required.

| Word | What it covers |
|---|---|
| `missing` | No record matches, and coverage is complete |
| `conflicting` | Records disagree, or versions of one record do |
| `invalid` | A matching record has a missing or unreadable field |
| `inadmissible` | Records exist, but from another episode or encounter, or of a kind not admitted |
| `indeterminate` | A record neither establishes nor refutes. The engine reports this as InsufficientEvidence with reason `NonInformativeSeen` |

InsufficientEvidence caused by coverage is a gap, not `indeterminate`.

- The engine lists the records the question is about, by key, revision and digest, when it asks. The answer carries that list. Those records stop counting toward the value and stay visible as "settled by provider answer".
- A record that is not on the list, including a changed version of one that is, still counts. If it disagrees with the answer, the result is Unknown(Conflicting) again.
- An answer settles only records, or their complete absence. It never settles a **gap**: incomplete coverage, a failed source or a rejected item. This matches the rule kept at the end of this section.
- If a gap exists, or a current cause is not listed in `settles`, the question is not asked. The result says what must be corrected instead. Records that disagree are the exception: R-FIX-4 puts every disagreement to the provider, whatever `settles` lists (owner, 2026-12-29). How that exception meets a gap or another cause on the same evidence is open (R-FIX-4, point d).
- `settles` is part of the evidence contract's identity, so an answer given under one rule cannot be used under another.

**Needs a new policy.** The current policy, `explicit-assertion-v0`, forbids giving any source precedence (evidence contract section 4 and its list of unsupported features). R-FIX-1 and R-FIX-4 therefore define `explicit-assertion` version `1`. Every `evidence` statement names its policy. Steps 1–5 use version `0`, which rejects `settles`; step 6 adds version `1`, converts the active programs and removes version `0`. This follows Stage A lines 225 and 485, which allow provider precedence only through the query's own contract.

### R-FIX-4 Records that disagree

**Today:** an alarm symptom recorded as both Denied and Indeterminate counts as absent, so the recommendation is proposed. Affirmed with Indeterminate counts as present. Affirmed with Denied is already Unknown(Conflicting).

**Rule** *(decided by the owner on 2026-12-27; it replaces the first version, which made only Denied with Indeterminate unknown)*

- PPL never picks a winner between a patient's records by a rule of its own. No record wins for being newer, and no answer wins for being the cautious one.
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
  - (d) When the same evidence also has another cause, such as a missing or unreadable record, or a gap: whether the disagreement question is still asked, and whether its answer settles only the disagreement. Whether an answer may settle an `invalid` record stays open as well (section 13, call 3).
  - (e) Whether the answer should also end at some point that R-FIX-1 does not give, such as the end of the encounter.
  - (f) Whether the same holds for the other ways evidence becomes Unknown(Conflicting): versions of one record that conflict (R-FIX-1 table), and a record that only *might* be admitted (the "possible disagreement" below). Until decided, the default question covers only definitely admitted records.
  - (g) *Decided by the owner on 2026-12-29: yes.* How records that disagree are handled belongs to the care plan, and is written at the item it concerns. PPL has no built-in list of cases: nothing in the language or the engine says which disagreements are real for all care plans. The only behavior that is the same everywhere is the default for a care plan that says nothing, which is to ask the provider. The owner's words: "these rules should be specific to the care plan and what is written into the care plan, not specific rules that apply to all care plans. We need to create a flexible language that does not depend on hard coded cases and instead determines the specific action needed within the given node of a care plan." How a care plan writes this is not designed yet; the design is a spec change that the owner approves (plan card P6.7a).
  - (h) When a later record disagrees with the provider's answer, and not with another record: this is none of the three kinds. Whether a question is asked again, and what it carries.
- The kind does not depend on which class a rule calls "established". A rule for "no G6PD deficiency" and a rule for "G6PD deficiency" over the same records are both unknown.
- A record that *might* be admitted, for example because its encounter is unknown, counts as a possible disagreement: the result is unknown and that record's own causes are added.
- Records outside the evidence item's episode or encounter are not admitted, so they never disagree with records inside it.
- **The care plan may say otherwise, one evidence item at a time.** It already chooses which assertions establish and which refute. A way to say how a named kind is handled for one item, such as "a later record replaces an earlier indeterminate one", is not designed yet. Until it is, only the default exists. That a care plan may do this was confirmed by the owner on 2026-12-29 (point g above).
- The compiler never refuses a care plan for not saying how disagreement is handled. A care plan that disagrees with itself is a different matter and is an error (R-FIX-2).
- `settles conflicting` covers all three kinds. `settles indeterminate` covers only evidence whose records all do neither. *(Judgement)* Since 2026-12-29 a disagreement is asked without the word; what the word then adds is open point (c) above.

*(Judgement: this sends more cases to the provider than today, including Affirmed with Indeterminate, which today is a plain yes.)*

### R-FIX-5 Undecided items that show for every patient

**Today:** `false and undecided` is undecided, so an item shows as undecided even for a patient it cannot apply to. This follows the current contract (line 173).

**Rule:** an undecided item affects a patient's result only if it **matters** (defined below).

| What matters for this patient | Result |
|---|---|
| Nothing | The normal result, listing the item as "undecided, no effect for this patient" |
| Unknown evidence only | Unresolved, with its causes |
| An undecided item only | Undecided, naming the item |
| Both | Undecided, naming the item and listing the unknown causes |

R-UND-2 is unchanged, so publication stays blocked in every row.

**"Matters".** An item is *open* if it is unknown or undecided. A condition is open if its result is not settled yet.

- An open item matters to a condition if there is a path from the item up to that condition on which every condition is open. So X does not matter in `false and X`, and does in `true and X`.
- For a recommendation, take the first row that fits:

| State | What matters |
|---|---|
| Indication is false | Nothing |
| An exclusion is true | Open items in the indication |
| Otherwise | Open items in the indication, requirements and exclusions |

- An undecided safety policy matters unless the recommendation is already not applicable or withheld. Undecided urgency affects only the urgency, as today.

This never misses an item that could change the result. In 20,000 random formulas it missed none, and in 721 it listed an extra item (Verified). An extra question is the safer error. It needs no limit on the number of items.

### R-FIX-6 Questions that cannot matter

**Today:** a question is raised even when the recommendation already does not apply.

**Rule:** ask only if the evidence matters, as defined in R-FIX-5, to a recommendation or finding for this patient. The one exception is a disagreement question (R-FIX-4): it is asked whether or not the evidence matters (owner, 2026-12-29).

### Acceptance tests

| ID | Test | Requirement |
|---|---|---|
| T10 | Provider answers settle each listed cause; a later disagreeing or changed record reopens the conflict; a gap or unlisted cause raises no question, except a disagreement (T13); changing `settles` changes the contract identity | R-FIX-1 |
| T13 | Each kind of disagreement gives Unknown(Conflicting) with that kind, whichever class the rule calls established; a possible disagreeing record does too; records outside the episode or encounter never disagree; the records are listed earliest first; a care plan that says nothing about disagreement still compiles. Every disagreement between definitely admitted records is put to the provider as a question (a possible disagreeing record: open point f): for each kind, with and without an `ask`, with and without `conflicting` in `settles`, and where the evidence does not matter to the patient's result. Until the answer, results that need the evidence are not decided; after it they evaluate as usual; a result that does not depend on the evidence is the same before and after | R-FIX-4 |
| T15 | No question is raised when no answer could change a result, except a disagreement question (T13); one is raised when it could, including for `A or not A` with A unknown. The path rule is compared with trying every combination on random formulas | R-FIX-6 |

---

# Part 1: what matters

Each letter or word in double quotes is one item. "Unknown" means unknown evidence. "Undecided" means an `undecided` item in the program.

**One finding, with the condition shown.**

| Case | Condition | Values |
|---|---|---|
| M1 | `false and "X"` | "X" unknown |
| M2 | `true and "X"` | "X" unknown |
| M3 | `"X" or not "X"` | "X" unknown |
| M4 | `("A" or "B") or (not "A" or not "B")` | "A" unknown, "B" unknown |
| M5 | `"Outer"`, where `define "Inner": "A" and "X"` and `define "Outer": "Inner" or "B"` | "A" true, "B" false, "X" unknown |

**One recommendation:** `indicated when "Indication"`, `requires "Requirement"`, `excluded when "Exclusion"`. Its safety policy is decided and it has no urgency.

| Case | "Indication" | "Requirement" | "Exclusion" |
|---|---|---|---|
| M6 | false | unknown | unknown |
| M7 | unknown | unknown | true |
| M8 | unknown | unknown | unknown |
| M9 | true | false | unknown |

**One finding with an undecided item:** `("A" and "X") or ("B" and "Rule U")`, where `define "Rule U": undecided "U"`. "X" is unknown and "U" is undecided in every case.

| Case | "A" | "B" |
|---|---|---|
| M10 | false | false |
| M11 | true | false |
| M12 | false | true |
| M13 | true | true |

---

# Part 2: questions to the provider

Each case is one evidence item for one patient. "Current causes" gives each cause and its reason as the engine reports them. A record that establishes says Affirmed; one that refutes says Denied.

**Cases S1 to S8b.** The evidence has an `ask`, and the evidence matters to a finding for this patient. Judge each case seven times, once with each `settles` list:

| List | `settles` |
|---|---|
| L1 | `missing` |
| L2 | `conflicting` |
| L3 | `invalid` |
| L4 | `inadmissible` |
| L5 | `indeterminate` |
| L6 | `missing, conflicting, invalid, inadmissible, indeterminate` |
| L7 | `missing, inadmissible, indeterminate` |

| Case | What is on record | Current causes |
|---|---|---|
| S1 | No record; coverage complete | Missing / `NoInDomainRecord` |
| S2a | One record, from another episode; coverage complete | Inadmissible / `InadmissibleSeen` |
| S2b | One record, from another encounter; coverage complete | Inadmissible / `InadmissibleSeen` |
| S2c | One record, of a kind that is not admitted (a patient report); coverage complete | Inadmissible / `InadmissibleSeen` |
| S3 | Two records, and each neither establishes nor refutes; coverage complete | InsufficientEvidence / `NonInformativeSeen` |
| S4 | No record; coverage incomplete for source s2 | Missing / `NoInDomainRecord`; InsufficientEvidence / `CellIncomplete` |
| S5a | One matching record whose assertion field is missing; coverage complete | Missing / `FieldAbsent:assertion` |
| S5b | One matching record whose assertion field is unreadable; coverage complete | Invalid / `FieldMalformed:assertion` |
| S6 | One record from another encounter, and one admitted record that neither establishes nor refutes; coverage complete | Inadmissible / `InadmissibleSeen`; InsufficientEvidence / `NonInformativeSeen` |
| S7a | No record; coverage complete; reading source s2 failed | Missing / `NoInDomainRecord`; Unavailable / `AcquisitionFailed` |
| S7b | No record; coverage complete; one item from source s2 was rejected and could not be read | Missing / `NoInDomainRecord`; Invalid / `ItemRejected` |
| S7c | One record, from another encounter; coverage complete; reading source s2 failed | Unavailable / `AcquisitionFailed`; Inadmissible / `InadmissibleSeen` |
| S7d | One record, from another encounter; coverage complete; one item from source s2 was rejected and could not be read | Invalid / `ItemRejected`; Inadmissible / `InadmissibleSeen` |
| S7e | One record that neither establishes nor refutes; coverage complete; reading source s2 failed | Unavailable / `AcquisitionFailed`; InsufficientEvidence / `NonInformativeSeen` |
| S7f | One record that neither establishes nor refutes; coverage complete; one item from source s2 was rejected and could not be read | Invalid / `ItemRejected`; InsufficientEvidence / `NonInformativeSeen` |
| S8a | One record, coded in a code system that the value set does not cover, so whether it matches cannot be told; coverage complete | Unavailable / `TerminologyUnavailable` |
| S8b | One record that corrects an earlier version, and the earlier version was not supplied; coverage complete | Missing / `CorrectionTargetAbsent` |

**Cases S9 to S12b.** Judge each once.

| Case | What is on record | Current causes | `settles` | Matters to a result for this patient |
|---|---|---|---|---|
| S9 | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | `conflicting` | yes |
| S10a | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | `missing, inadmissible, indeterminate` | yes |
| S10b | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | the evidence has no `ask` | yes |
| S11 | One record that establishes and one that refutes, both admitted; coverage complete | Conflicting / `AssertionConflict` | `conflicting` | no: every result that uses it is already settled without it |
| S12a | One record that establishes and one that refutes, both admitted, and a third matching record whose assertion field is unreadable; coverage complete | Conflicting / `AssertionConflict`; Invalid / `FieldMalformed:assertion` | `missing, conflicting, invalid, inadmissible, indeterminate` | yes |
| S12b | One record that establishes and one that refutes, both admitted; coverage incomplete for source s2 | Conflicting / `AssertionConflict`; InsufficientEvidence / `CellIncomplete` | `missing, conflicting, invalid, inadmissible, indeterminate` | yes |
