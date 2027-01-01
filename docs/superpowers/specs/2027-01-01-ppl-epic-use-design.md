# Letting a care plan use Epic records

Date: 2027-01-01. Status: **approved by the owner on 2027-01-01 ("Yes to all"), each decision as recommended. The cards are written (section 9); nothing is built.** Branch `docs/ppl-epic-use`, on top of `docs/ppl-epic-full-records` at 5a9e70d3. Short name: EUSE. Rules: R-EUSE.

**Verified** means run or read for this design. **Judgement** means my view. Other short names are those of the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md); EPIC is the [full Epic records design](2026-12-31-ppl-epic-full-records-design.md).

## 1. Summary

The approved cards bring Epic records as far as the engine, but no care plan can use one. Four pieces are missing. Two of them are already designed and only need fitting to Epic. Two need something new.

| Piece | State | What this design adds |
|---|---|---|
| Records from any pregnancy or episode | Meaning approved (TIME R-HIST-1) | Records with no episode, and how long a provider's answer holds |
| Comparing a status, such as "active" | Phase 2 compares one field of the demo model with one word | Several words, several fields joined by `and`, and a split of Epic's two kinds of diagnosis |
| A corrections rule for Epic | Only the demo rule exists | A rule that says what Epic really does |
| Readings with limits | Approved (VOCAB section 5), without a card | Which part to build first, and how it meets Epic's records |

The owner took the six decisions in section 8. With all of them, a care plan can say this once the cards are built:

```
evidence "Has chronic hypertension"
  policy 'explicit-assertion' version '1'
  records 'epic/ProblemListEntry' version '0.1'
  sources 'epic-main'
  concept in "Chronic hypertension codes"
  corrections 'epic/current-version' version '1'
  admit episode any, encounter any, kind 'ClinicianDocumented', 'PatientReport'
  established when clinicalStatus in { 'active', 'recurrence', 'relapse' } and verificationStatus = 'confirmed'
  refuted when verificationStatus = 'refuted'

reading "Systolic pressure"
  policy 'single-quantity' version '1'
  records 'epic/BloodPressure' version '0.1'
  sources 'epic-main'
  concept in "Blood pressure codes"
  corrections 'epic/current-version' version '1'
  admit episode any, encounter any, kind 'Measured'
  value systolic
  unit 'mm[Hg]' step 1 'mm[Hg]'
  current within 7 days
  use latest

define "High systolic pressure": "Systolic pressure".quantity >= 140 'mm[Hg]'
```

The words, the 7 days and the 140 are placeholders. A clinician chooses them.

## 2. Records from any pregnancy or episode

`admit episode any` takes records from every episode as one set, and goes only with `encounter any` (R-HIST-1, R-HIST-6, both approved). Two things are open.

- **R-EUSE-1** Under `episode any` the episode of a record is not looked at. A record with none, as every Epic record, is admitted like any other. The result shows "no episode stated" beside it. This is how `encounter any` already treats the encounter (**Verified**, `src/s3/encounter.ts` on `feat/ppl-phase2`).

**How long does a provider's answer hold?** An answer is tied to the run's episode today, and a run with no known episode cannot ask a question at all (**Verified**, `src/identity.ts`). A run on Epic data has no episode to name. Without a rule, a care plan on Epic records could never ask.

| Option | For | Against |
|---|---|---|
| **A. For the episode if the run names one, otherwise for that visit** (recommended) | An answer never slips into another pregnancy or a later visit unnoticed | The provider may be asked again at the next visit |
| B. For the patient, until the records change | Fewest questions | An answer to "nothing is on file" has no record that could change. It would hold for years |
| C. Only when the run names an episode | No new rule | No questions on Epic data until the pregnancy design is done |

- **R-EUSE-2** Under `episode any`, an answer belongs to the run's episode when it has one, and otherwise to the run's encounter. An answer from elsewhere is not used and is listed as "answered in another episode" or "answered at another visit". A run with neither cannot ask, and says so. Within that time the answer holds only for the records it lists, as SPEC R-FIX-1 says. This settles SPEC R-FIX-4 point e for `episode any` only. *Since later that day it is the default, and a plan may write another time with `holds` ([FLEX](2027-01-01-ppl-plan-defaults-design.md) R-FLEX-2, card P6.18).*
- **R-EUSE-3** The clinician's view reads: "Records from any time count." *(The words "including earlier pregnancies" are gone: [FLEX](2027-01-01-ppl-plan-defaults-design.md) R-FLEX-16.)* Where the item has no `current within`, it adds: "However old they are."

**The risk.** `episode any` is the only form that works on Epic records today. An author may choose it for a fact that belongs to this pregnancy, and then a culture from the last pregnancy counts. The compiler cannot see this. R-EUSE-3 puts it in front of the clinician, and `current within` can narrow it.

**Where this meets the pregnancy design.** That design will say which pregnancy an Epic record belongs to. `episode same` and `episode earlier` then start to work on Epic records, and nothing in this section changes. Until then both give "unknown" for every Epic record, which is safe. A care plan that is about a pregnancy still needs that design first.

## 3. Comparing a status

### 3.1 What a comparison may say

Phase 2 allows one field and one word: `established when assertion = 'Affirmed'`. For Epic that is too little. "Active" is three words in FHIR (`active`, `recurrence`, `relapse`), and an active entry may still be unconfirmed.

| Option | For | Against |
|---|---|---|
| A. One field, one word, as now | Nothing to build in the language | Cannot say "active and confirmed". An entry marked `relapse` would not count |
| **B. One or more words for a field, and several fields joined by `and`** (recommended) | Says what is needed, and the compiler can still prove that "yes" and "no" never overlap | A small addition to the grammar |
| C. Full conditions with `or` and `not` | Says everything | Harder to read and to check, and no care plan needs it yet |
| D. The Epic reader works out one word, "has it" or "does not" | Simplest for authors | Hides a clinical choice in the service. R-EPIC-17 forbids it |

- **R-EUSE-4** A criterion is one or more tests joined by `and`. A test is `field = 'word'` or `field in { 'word', … }`. Only a field with a closed list of words can be tested, each field once in a criterion, and each word must be on its list. `field in { 'x' }` and `field = 'x'` are the same contract, and the order of tests and words does not matter.
- **R-EUSE-5** The two criteria of an item must share a field for which they list no common word. Otherwise some record could be both "yes" and "no", and the compiler refuses with `EXCLUSIVE_BRANCH_OVERLAP`, as now. *(**Verified** on a model: for all 3,969 pairs of criteria over two fields with three words each, this test refuses exactly the pairs that some record could satisfy both of.)*
- **R-EUSE-6** A test on a missing or unreadable field is unknown. A criterion with a test that fails is not met, whatever the others are. Otherwise an unknown test makes it unknown. *(**Verified** on the same model: a criterion that is decided stays so, whatever the missing word turns out to be.)*
- In the example, writing only `clinicalStatus` under `established` and `verificationStatus = 'refuted'` under `refuted` is refused, because an entry can be both active and refuted. So an author who rules out refuted entries must also say what counts as confirmed.
- No entry on file is unknown, never "no" (SPEC R-DL-5). A plan that may go on without one says so with `known … false when missing`, as approved.

### 3.2 Two kinds of diagnosis

Epic sends problem-list entries and visit diagnoses in one answer. They are not alike.

**Verified** in the saved test data, three patients: all 9 problem-list entries have both status words and a start date. Of 54 visit diagnoses, 53 have no clinical status. Nine times one patient had a diagnosis on the problem list. Read with the criteria above:

| Records that count | Yes | Neither yes nor no | Unknown, because a status is missing |
|---|---|---|---|
| Both kinds together | 3 | 0 | 6 |
| The problem list alone | 7 | 2 | 0 |

The two in the middle column are resolved problems.

| Option | For | Against |
|---|---|---|
| **A. Two record types: `epic/ProblemListEntry` and `epic/VisitDiagnosis`** (recommended) | The author chooses with `records`, which exists. No new clause | Changes cards P3.11b and P3.1e, which are not built |
| B. One type, and a new clause that filters by `category` | Keeps the cards | A new clause in the language, and an author who forgets it gets "unknown" for nearly every patient |

- **R-EUSE-7** `epic/Problem` becomes `epic/ProblemListEntry` and `epic/VisitDiagnosis`, with the same fields except `category`. An entry Epic marks as both is given as a problem-list entry. One with neither mark is a rejected item.
- **R-EUSE-8** The first version lets a care plan use problem-list entries only. `epic/VisitDiagnosis` is built and shown, and stays `NOT_AVAILABLE_YET` in a program. A visit diagnosis says only that a code was used at a visit, sometimes for a condition that was being ruled out. Whether that establishes a fact is a clinician's question. *Since later that day the care plan answers it ([FLEX](2027-01-01-ppl-plan-defaults-design.md) R-FLEX-6 and 7, card P6.19).*

**Entries that differ.** One patient can have an active entry and a resolved one for codes on the same list. By the approved default (SPEC R-FIX-4) the provider is asked. This design keeps that. "Any record that establishes it is enough" was put off until a care plan needs it (DIS decision 5). The test data has no such pair, so there is no evidence yet of how often it would ask. Count them in the first real charts before deciding.

`use latest` on a problem looks at the date the problem began, not the date of the entry. The clinician's view says "Only the problem that began most recently counts".

## 4. A corrections rule for Epic

Every item names a corrections rule. Only `demo-policy/same-source-amend` exists. It expects a corrected record to point at the one it replaces and at an author with permission. Epic sends neither. It replaces the record.

| Option | For | Against |
|---|---|---|
| **A. A rule of Epic's own, `epic/current-version`** (recommended) | Says what really happens, and refuses what should not | One more rule to build |
| B. Use the demo rule | Works by accident, because Epic records have no such pointers | A care plan would name a permission check that never runs |
| C. Leave the clause out for Epic | Nothing to build | Breaks the approved rule that the clause is always written |

- **R-EUSE-9** `corrections 'epic/current-version' version '1'` means: the source replaces a record when it is corrected, and the run is given only the version the source has now (R-EPIC-10). Two versions of one record in a run make the item Unknown(Conflicting), as two unlinked versions do today. Neither is preferred.
- **R-EUSE-10** Under this rule a record never points to another. The engine refuses a run in which an Epic record has `supersedes`, or in which a retraction names one, because the caller has made a mistake.
- **R-EUSE-11** Each record type lists the corrections rules it may be used with. The Epic types allow this one only, and the demo type its own only. Another pairing is a compile error at the clause.
- Entered in error, cancelled and not final are handled by the record's own status (R-EPIC-24), and a withdrawn record by not being in the read (R-EPIC-11). This rule adds nothing to them.

**A provider's answer is not an Epic record.** Today an accepted answer becomes a record of the type the item asks for (**Verified**, `src/assessment-record.ts`). For an Epic type that would be an invented Epic record.

- **R-EUSE-12** An answer about an Epic item is kept as an answer: "established" or "refuted", or a value and its date for a reading. It settles the listed records (SPEC R-FIX-1) and is never written as a record of an Epic type. So it needs no code of its own: today an answer is refused unless the value set has exactly one code (**Verified**, same file), which a list of diagnoses never has. Which answers a provider may give is settled in [WORDS](2027-01-01-ppl-results-in-words-design.md) R-RES-10.

## 5. Readings with limits

The rules are approved: VOCAB R-READ-1 to 9 and R-LIM-1 to 8. No card gives them an effect. This section chooses what to build first and adds what Epic needs.

| Option | For | Against |
|---|---|---|
| **A. One value now: `use`, `current within`, `value`, unit and limits** (recommended) | Enough for blood pressure, labs and weight | Gestational age comes later |
| B. Everything in VOCAB section 5, with `advances daily` | One piece of work | `advances daily` needs to know whether the patient is pregnant, which waits for the pregnancy design |

- **R-EUSE-13** The first version builds `use agreed`, `use latest`, `use first`, `current within`, `value`, `unit … step …`, the limit `define`, and the provider's question for a reading. `current within` is built for `evidence` in the same step, because it has no card either. `advances daily`, `reaches`, `at` and `event` stay `NOT_AVAILABLE_YET`.
- **R-EUSE-14** `value` names a field of type quantity: `systolic` or `diastolic` for `epic/BloodPressure`. `epic/Measurement` has one, so the clause may be left out (R-READ-8).
- **R-EUSE-15** The unit must equal Epic's standard unit code exactly, and nothing is converted. A record in another unit, or with no standard unit code, is unknown, as approved. It is never skipped for an older one that can be read.
- **R-EUSE-16** A result whose status is not final leaves the reading unknown (R-EPIC-24), also when an older final one is on file.

**Verified** on the saved test data, one reading for each patient and each kind of measurement, with no age limit:

| | Known | Unknown | The provider is asked |
|---|---|---|---|
| `use latest` | 30 | 16 | 0 |
| `use agreed` | 9 | 16 | 21 |

- The 16 unknowns are labs sent as text or without a standard unit code. R-EPIC-22 and 23 cover them: the provider is asked.
- `use agreed` means every value ever recorded must be equal. On Epic records the clinician's view should show it with a warning. It is not refused.
- No two results of one kind had the same time, all blood pressures were in `mm[Hg]`, and no value had more than two decimals.

**Not covered: results in words.** A culture that says "Positive" arrives as text in `valueText`. No rule compares free text, and none is proposed here. The test data had one text result that was not a number. This needs its own decision before a care plan can read such a culture.

## 6. What it depends on

- All four pieces come in phase 6, after P6.6a, P6.7 and P6.7b. Entered-in-error records must be set aside before any Epic record counts.
- As the plan stands on this branch, P6.5 and P6.7 cannot start until the owner settles SPEC R-FIX-4 points a, b and d: what a provider may answer, what the question says, and what happens when something else is wrong as well. So those three hold this up too. They are not decided here. *Settled on 2027-01-01 as defaults that a care plan can change ([WORDS](2027-01-01-ppl-results-in-words-design.md) section 6).*
- Until the last piece is in, an Epic type in a program is refused. No half of it is ever accepted and ignored.

## 7. Checks made

- **Verified:** R-EUSE-5 and R-EUSE-6 on a small model, [`epic-use-check.mjs`](../records/pathway-language/foundation/epic-use-check.mjs).
- **Verified:** the counts in sections 3.2 and 5, by a throwaway script over the replies saved on 2026-12-31 from Epic's public test system. Nothing new was asked of Epic. Test data is tidier than a real chart.
- **Verified:** the statements about today's engine, by reading `feat/ppl-phase2`. The example in section 1 has not been parsed: today's grammar does not know `in { … }` or `and` in a criterion.
- No clinician has read this.

## 8. Decisions, approved by the owner on 2027-01-01

The owner's words, to all six: "Yes to all".

1. **Under "any episode", does a provider's answer hold for the named episode, or else only for that visit?** Recommended: yes. The cost is being asked again at the next visit.
2. **May a care plan list several status words, and require several fields at once, such as active and confirmed?** Recommended: yes, with `and` only.
3. **Keep the problem list and visit diagnoses apart, and start with the problem list only?** Recommended: yes. This changes two cards that are not built.
4. **Give Epic its own corrections rule, "only the version Epic has now"?** Recommended: yes.
5. **Build simple readings first, and leave values that advance daily, such as gestational age, for the pregnancy design?** Recommended: yes.
6. **Leave results in words, such as "Positive", for a design of their own?** Recommended: yes, and soon, because cultures often come this way.

## 9. Build cards

Written on 2027-01-01 in the [foundation plan](../plans/2026-12-24-ppl-foundation/phases-1-7.md). All are locked. Nothing is built.

| Card | Delivers | Needs |
|---|---|---|
| P3.11b and P3.1e, changed | Two diagnosis types | As before |
| P6.7g A criterion with several status words | R-EUSE-4 to 6 | P3.11b, P6.7b |
| P6.7h The Epic corrections rule | R-EUSE-9 to 11, with each type's corrections rules | P3.11b, P6.6a |
| P6.7i Records from any episode, and where an answer belongs | R-EUSE-1 to 3, and 12 | P3.11b, P6.2, P6.7 |
| P6.7j `current within` | VOCAB R-TIME-5, on `evidence`, ready for `reading` | P3.0c, P6.7b |
| P6.7k Readings of one value | R-EUSE-13 to 16, VOCAB 5.2 | P3.0b, P6.7c, P6.7h to P6.7j |
| P6.7l Limits | VOCAB 5.4 and 5.5 | P6.7k |
| P6.7m A care plan may name an Epic record type | Removes the refusal, and fills the status step of P6.6a | All of the above, P3.1e, P6.8 |

Readings and limits were one card in the proposal. They are two, so that each can be reviewed alone. Results in words (decision 6) have a design of their own.
