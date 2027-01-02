## 4. Words the clinician sees

The clinician never sees PPL or engine names. Every result is one of the words below, with a reason. Advice **for** an action and advice **against** it read differently (IMPROVE R-DIR-2).

| Clinician sees | Engine result | Advice is | Reason shown |
|---|---|---|---|
| **Offered** | `Proposed` | for | — |
| **Advised against** | `Proposed` | against | — |
| **Not offered** | `NotApplicable` | for | "Does not apply to this patient", naming the condition that is not met |
| **Not offered** | `Withheld` | for | "Stopped by", naming the exclusion that is met. If it is overridden: "because … applies instead". If an allergy is recorded, the check says so |
| **No advice against it** | `NotApplicable`, `Withheld` | against | The same two reasons |
| **Cannot tell** | `Unresolved` | for | The cause, from the list below |
| **Cannot tell whether to advise against it** | `Unresolved` | against | The same |
| **Not decided** | An undecided marker in place of a result | either | The question for the author, by number |

Causes shown with "Cannot tell":

| Cause | Wording |
|---|---|
| Nothing recorded | "information missing" |
| Records disagree | "records disagree; the provider is asked" |
| Records establish two facts of an `only one` | "Records say both … and …. Only one can be true" (IMPROVE R-VIEW-5) |
| A record cannot be read | "a record cannot be read" |
| The records that count neither establish nor refute it | "the record is unclear" |
| A source of records failed or is incomplete | "a source of records could not be read in full" |
| The order of two events is not clear | "it is not clear which of … and … came first" (IMPROVE R-SEQ-1) |
| An event the fact depends on is not known | "the date of '…' is not known", with the event's own cause (TIME R-CAUSE-1) |
| Every record is too old, too early, or from the wrong episode | "no record counts", with each record's reason (section 7.1) |
| A safety check could not run | "the allergy check could not run" |
| An overriding recommendation cannot be decided | The whole result reads "Cannot tell yet, because … may apply instead" (IMPROVE R-VIEW-5) |
| Two options of a `one of` are open | "the provider is asked to choose between …" (SHAPE R-SHAPE-23) |

The wording of the rows that name no approved rule is new here. (Judgement)

- **R-WORD-1** The four engine values are those of `RecommendationDisposition` (Verified: `libs/pathway-language/src/recommendation.ts:37`). A result can instead be an undecided marker (Verified: `libs/pathway-language/src/execute/types.ts:74`).
- **R-WORD-2** "Not offered" always shows which of its reasons applies. "Cannot tell" and "Not decided" are never shown as "Not offered".
- **R-WORD-3** A finding is shown as **Shown** (true), **Not shown** (false), **Cannot tell** or **Not decided**.
- **R-WORD-4** The words and their mapping are fixed in the library, so the screen cannot choose different ones.
- **R-WORD-5** "No advice against it" is never shown as approval of the action, and never as "Offered" (IMPROVE R-DIR-2).
- **R-WORD-6** Beside every result the screen shows, in the fixed wording of IMPROVE R-VIEW-5: how strongly the source words it ("The source says: 'consider'", or "The source does not say how strongly"), and "To be decided with the patient" where the plan says so. Neither ever changes a result (IMPROVE R-STR-2, R-DEC-1).
- **R-WORD-7** A result reached **because a fact is not known** says so, and shows the question to the provider that is still open: "Offered, because GBS status is not known. The provider is still asked for it" (IMPROVE R-KNOWN-6).
- **R-WORD-8** Every result for a medication with advice **for** carries VOCAB's statement of what was checked: "Allergy only. Interactions, duplicate treatment, dose and organ function were not checked" (VOCAB R-ALG-5). Advice against a drug has no allergy check (IMPROVE R-DIR-4), and its result says "No safety check applies to advice against".

The screen shows no order of preference between drugs. An override is not a preference: it is shown as "Not offered, because … applies instead". When the preferred one is stopped by an allergy, the one it replaced stays off, and the result says so (IMPROVE R-OVR-4).

