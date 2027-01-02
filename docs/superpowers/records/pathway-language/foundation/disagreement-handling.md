# PPL: how a care plan says what happens when its records disagree

Date: 2026-12-30. Plan card: P6.7a. Status: **approved by the owner on 2026-12-30, with all six decisions of section 13 (section 14). Nothing here is built.** A clinician has not confirmed it.

Short names: **SPEC** = [text foundation](../../../specs/2026-12-24-ppl-text-cql-foundation-design.md). **VOCAB** = [clinical vocabulary](../../../specs/2026-12-27-ppl-clinical-vocabulary-design.md). **IMPROVE** = [language and engine improvements](../../../specs/2026-12-30-ppl-language-improvements-design.md). **SHAPE** = [care-plan shape](../../../specs/2026-12-30-ppl-care-plan-shape-design.md). **GBS** = the group B strep care plan in `records/pathway-language/corpus/`.

Labels: **Verified** (run or read on 2026-12-30), **Judgement** (a design call the owner can change). All examples are synthetic. Nothing here is clinical advice and no clinical question is settled.

## 1. Summary

A care plan gets one optional clause on an `evidence` item, `use`, which says which of the item's records count. It is the same clause, with the same words, that the owner approved on 2026-12-30 for numbers and dated events (VOCAB R-READ-4).

| The care plan writes | Meaning |
|---|---|
| Nothing, or `use agreed` | Today's default. Records that disagree go to the provider, who settles it |
| `use latest` | Only the records with the latest date and time count. An earlier result and a later result are two facts, not a disagreement. Two different results with the same latest date still go to the provider. The latest record stands whatever it says: a later unclear record makes the fact unknown, even after an earlier "yes", and no disagreement question is asked |
| `use first` | The mirror of `use latest` |
| `use latest only when established follows indeterminate` (a list of such pairs) | A later record replaces an earlier one only in the listed cases. Every other difference still goes to the provider. This is the form for a plan that does not want a later unclear record to erase an earlier "yes" |

Four things follow.

- **A yes/no result that changes over time is covered.** A test that is repeated, with a different result the second time, is the case `use latest` is for (section 5).
- **No clinical case is named in the language.** The words are about dates and about the three classes a record can fall in. The care plan says which apply, at the item.
- *Changed by the owner on 2027-01-01: the next point is the default, and a care plan may say otherwise ([FLEX](../../../specs/2027-01-01-ppl-plan-defaults-design.md) section 9).* **The provider is still the only one who settles a real disagreement.** No clause can say "the cautious answer wins" or "this record is right". A clause can only say that an earlier record has been replaced by a later one.
- **Syntax changes are small and land in parser card P1.7.** One optional clause on `evidence`, built from words already planned for P1.8b, plus `only when … follows …`. No new statement and no new kind of disagreement.

## 2. What this rests on

Decided by the owner, and kept:

- PPL never picks a winner between a patient's records by a rule of its own (SPEC R-FIX-4).
- When records disagree and the care plan says nothing, the provider is asked and only the provider settles it. A notice is not enough. The question is asked whether or not it changes a recommendation (2026-12-29). *Since 2027-01-01 this is the default and no longer the only way.*
- How disagreeing records are handled belongs to the care plan, written at the item it concerns. Nothing in the language or the engine says which disagreements are real for all care plans (SPEC R-FIX-4, point g, 2026-12-29).
- The compiler never refuses a care plan for not saying how disagreement is handled (2026-12-27).
- Where the plan says "use the latest", measurements from different days are separate facts, and different values at the same time still go to the provider (IMPROVE section 12, decision 4, 2026-12-30). That decision was made for numbers and events. This proposal asks to extend it to yes/no evidence.
- `restate` is put off, so there is no per-node version of a fact yet (IMPROVE section 12, decision 2).

The principles taken from the owner's design conversation of 2026-12-27 to 2026-12-30, without the examples they were given with:

1. Records from separate courses of care are not a disagreement.
2. Order in time can matter, and the direction can matter: a later record that says more may replace an earlier one that says less, without the reverse being true.
3. Which of these applies differs by care plan and by fact.

## 3. What a care plan can already say, with no change

Most of "these records should not be compared" is already written by choosing which records count at all. These clauses exist or are approved, and this proposal does not change them.

| Clause | What it does for disagreement |
|---|---|
| `admit episode same`, `encounter same` or `any` | Records outside the item's episode or encounter are not admitted, so they never disagree with records inside it (SPEC R-FIX-4). This covers principle 1 |
| `current within <quantity>` | A record older than the limit is set aside as "too old" and cannot disagree (VOCAB R-TIME-5) |
| `sources`, `admit … kind` | Only the named sources and kinds of record count |
| `established when`, `refuted when` | The care plan already chooses which assertions establish, which refute, and which do neither |

`only one` (IMPROVE 8.1) is a different thing: it makes two facts disagree, and does not choose records.

What none of them can say is that **order in time** settles a difference between two records that both count. That is the gap this proposal fills.

## 4. The proposal: `use` on `evidence`

```
evidence "Screening culture positive"
  policy 'explicit-assertion' version '1'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1'
  concept in "Screening culture codes"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  current within 5 weeks
  use latest
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
```

- **R-DIS-1** `use agreed`, `use latest` or `use first` is an optional clause on `evidence`. Leaving it out means `use agreed`, which is the default of SPEC R-FIX-4 unchanged. Written `use agreed` and no clause are the same contract. *(Judgement: on a `reading` or `event` the clause is required, because a number has no safe default. On `evidence` the owner already chose the default, and decided the compiler must not refuse a plan for saying nothing. Decision 2 in section 13.)*
- **R-DIS-2** `use latest` has the meaning of VOCAB R-READ-4, with the record's class in place of its value. A record's class is establishes, refutes or neither, as SPEC R-FIX-4 defines. In the `only when` list of section 6 these are written `established`, `refuted` and `indeterminate`. That last word names the class "neither". It is not the record value `'Indeterminate'`, which a care plan is free to count as establishing or refuting.
- **R-DIS-2a** **Later.** Record A is later than record B when A's `observed` date is a later calendar date, or when both are on the same date, both have a time of day, and A's time is later. Two times are compared as instants, using each record's UTC time. A record with no time of day is neither earlier nor later than any record on its date. A record known only to the year or month is tried on every day in it, never called "neither" ([DATES](../../../specs/2026-12-31-ppl-partial-dates-design.md) R-PDATE-5; owner, 2027-01-01). **The latest records** are those that no other record of the item is later than. **This changes one approved result, and is decision 6.** VOCAB R-READ-4 says such records are "compared by day", which read plainly means every record on that date counts. Take three records on one date: 09:00 "no", one with no time "yes", and 15:00 "yes". Compared by day, the provider is asked. Under this rule the 09:00 record is not the latest, and the result is "yes". The rule would apply to readings and events as well, so that one word means one thing. *(Judgement. The calendar date is the one written in the record. So across two dates the written date decides, even where the UTC times would put the two instants the other way round. In one time zone, which is all a run may hold since 2026-12-31, the two do not differ; VOCAB R-TIME-5 counts dates the same way.)*

| Situation under `use latest` | Result |
|---|---|
| The latest records (R-DIS-2a) all fall in one class | That class decides, as if they were the only records. Earlier records are set aside with the reason "not the latest" |
| The latest records fall in more than one class | Unknown(Conflicting), with the kind from SPEC R-FIX-4 worked out over those records only. The provider is asked, as for any disagreement |
| An admitted, current record has no usable date | Unknown(Invalid), unless the date is missing and every possible date gives the same outcome (VOCAB R-TIME-8; owner, 2026-12-31). It might be the latest one, so it is never skipped. If the date matters and the dated records also disagree, both causes are present; what is then asked is SPEC R-FIX-4 open point d, and is not presumed here |
| A record with no time of day shares its date with the latest timed record | Both are latest records (R-DIS-2a). If their classes differ, Unknown(Conflicting) |
| One of the latest records cannot be read | Unknown(Invalid). The item never falls back to an older record |
| An earlier record cannot be read, and its date can | It is set aside as replaced, like any earlier record |
| The latest records all do neither | The item is as it would be with only those records: unknown, cause `indeterminate`. An `ask` that settles `indeterminate` may ask. No disagreement question is asked, because the plan said the earlier records no longer count. This holds even when an earlier record said "yes". A plan that does not want that uses section 6 |

- **R-DIS-3** `use first` is the mirror: only the records with the earliest date and time count.
- **R-DIS-4** **Order.** First the clauses that select records: `sources`, `concept in`, `corrections`, `admit`, `current within`. Each record that is left gets its class. Then `use` sets aside the records that were replaced. Only then do records settled by a provider answer stop counting (SPEC R-FIX-1). So a record that is too old or from another episode is never "the latest". A settled record still is: it goes on replacing the records before it, so a provider's answer never brings an earlier, replaced record back to disagree with it.
- **R-DIS-5** `use latest` and `use first` on `evidence` need policy version `'1'`, like `settles`. Under version `'0'` any `use` on `evidence` is an error. The clause is part of the evidence contract's identity, as `settles` and `current within` are.
- **R-DIS-6** Every supplied record still appears exactly once (SPEC R-FIX-3). A record that `use` sets aside has the reason "not the latest", which VOCAB section 8.1 already adds for readings, or "not the first" under `use first`. A record that is both set aside by `use` and settled by a provider's answer is shown once, with the reason from `use`, because R-DIS-4 applies `use` first.
- **R-DIS-7** A record that only *might* be admitted is handled as today: the item is worked out with it and without it, and if the two results differ, the item is unknown and that record's own causes are added. *(Judgement. SPEC R-FIX-4 open point f is not presumed.)*

## 5. A yes/no result that changes over time

GBS line 53 allows a culture that is negative early, and asks for a repeat at 36 to 37 weeks. If the repeat is positive and both records still count, the approved default (policy version `'1'`, SPEC R-FIX-4) treats the two as a disagreement and asks the provider which is right. Neither is wrong. They are two results from two dates.

With `use latest` on that item, as in the example in section 4:

| Records for one patient | Result |
|---|---|
| Negative, then positive four weeks later, both within `current within` | Established. The negative record is listed as "not the latest" |
| Positive, then negative four weeks later | Refuted, by the same rule. Whether a care plan wants this is the author's choice and a clinician's question (section 12) |
| Positive and negative collected at the same date and time | Unknown(Conflicting), `established-refuted`. The provider is asked |
| Negative six weeks ago, nothing since | Unknown(Inadmissible), "too old", from `current within`. `use` plays no part |

A care plan that says nothing keeps the default. The provider is asked about the two cultures, and nothing that needs the fact is decided until they answer. So with `use` left out, nothing is recommended from this fact until the provider has answered. The cost is a question that the care plan could have answered.

**This should be settled before P1.7 is built**, because P1.7 builds the clauses of `evidence`.

## 6. When the direction matters: `only when … follows …`

`use latest` lets the latest record stand whatever it says. Principle 2 needs less than that: a later record may replace an earlier one in some directions and not in others.

```
  use latest only when established follows indeterminate, refuted follows indeterminate
```

- **R-DIS-8** After `use latest`, the plan may write `only when` and a list of pairs `<class> follows <class>`. The classes are `established`, `refuted` and `indeterminate`, the words of the kinds in SPEC R-FIX-4. The two classes of a pair must differ, and a pair may appear once.
- **R-DIS-9** A record is replaced when another record of the item is later (R-DIS-2a), has a different class, and "later class `follows` this record's class" is on the list. Any later record counts for this, including one that is itself replaced by a third. Replaced records are set aside as in R-DIS-6, and R-DIS-4 gives the order. The records that are left are judged by the default: one class decides, and more than one is a disagreement that goes to the provider, with its kind worked out over the records that are left.
- **R-DIS-10** An undated record makes the item Unknown(Invalid), with the same exception as in R-DIS-2. A record that cannot be read has no class, so no pair replaces it and it replaces nothing: wherever it falls in time, the item is Unknown(Invalid). This is stricter than plain `use latest`, which sets an earlier unreadable record aside. *(Judgement: the limited form is the cautious one, and the record may hold the answer.)*

With the line above:

| Records, earliest first | Result |
|---|---|
| Unclear, then yes | Established. The unclear record was replaced |
| Yes, then unclear | Unknown(Conflicting), `established-indeterminate`. The provider is asked |
| Unclear, then yes, then unclear | Unknown(Conflicting). The first record was replaced; the last one was not |
| Yes, then no | Unknown(Conflicting), `established-refuted`. That pair is not listed |

A second example, for R-DIS-9's "including one that is itself replaced". With `only when established follows indeterminate, refuted follows established`, the records unclear, then yes, then no give Refuted. The "yes" replaced the unclear record, and the "no" then replaced the "yes". The plan did not list `refuted follows indeterminate`, and did not need to.

Three properties, checked on a small model (section 11):

1. When every record can be read, listing all six pairs gives the same result as plain `use latest`.
2. Whatever pairs are listed, the limited form never gives an answer that plain `use latest` would not give. It can only ask, or be unknown, where `use latest` would have answered. So choosing the limited form is always the more cautious choice.
3. When the latest records disagree, no list of pairs gives an answer.

## 7. What no clause can do

- **R-DIS-11** *Replaced on 2027-01-01 by R-FLEX-20: a plan may write `use any established` or `use any refuted` ([FLEX](../../../specs/2027-01-01-ppl-plan-defaults-design.md) section 9). PPL still prefers nothing by itself. It said:* No clause names a class as the winner without a date deciding it. There is no "use established" and no "the cautious answer wins". This keeps SPEC R-FIX-4's first rule: a record is never preferred for what it says.
- **R-DIS-12** *Replaced on 2027-01-01 by R-FLEX-21: a plan may write `disagreement asked where it matters` or `disagreement not asked`. It said:* No clause stops the question when the records that count still disagree. Two different results at the same latest time always go to the provider.
- **R-DIS-13** *Changed on 2027-01-01 by R-FLEX-22: `conflicting` can be listed.* `known` is unchanged (IMPROVE R-KNOWN-3): `conflicting` cannot be listed, so `known` cannot be used to step around a disagreement. One consequence must be seen clearly. Under plain `use latest`, "yes" then "unclear" is not a disagreement but unknown with cause `indeterminate`, and a `known … false when indeterminate` may then act on it, with an earlier "yes" on file. That is what the plan wrote, and R-DIS-14 puts it in front of a clinician.
- **R-DIS-14** Before publication the compiler lists every `evidence`, `reading` and `event` whose `use` is not `agreed`, as "decided by date, without asking the provider". A clinician confirms each one, as for the list in IMPROVE R-KNOWN-5. This is the guard against the known risk that an author writes `latest` where `agreed` was meant (VOCAB section 14). An item on the list that no clinician has confirmed blocks publication. Where the confirmation is recorded belongs to the clinician-review design, which is not approved yet.

## 8. What this cannot say yet

Named so that nobody assumes they are covered. Each waits until a care plan needs it, which follows the owner's direction to go care plan by care plan.

| Not covered | What would add it |
|---|---|
| "Any record that establishes it is enough, whenever it was recorded", where a later "no" must not undo an earlier "yes" | `use any established`, designed on 2027-01-01 (R-FLEX-20, card P6.24). Until it is built such a pair goes to the provider |
| Ranking records by source or kind ("tiers"), and packs of such rules per field of medicine | The second design named in SHAPE section 12 |
| A different handling at one node of a route | `restate`, which is put off. SHAPE open question 1 lets a restatement change only sources, admitted encounters and kinds, and corrections. `use` is not on that list, so it would have to be added when `restate` is designed |
| `only when` after `use first` | Add it if a plan needs it. The rule would be R-DIS-9 with "earlier" for "later" |
| Order by anything other than the record's `observed` date | Nothing planned |

## 9. Alternatives not taken

- *(The first reason below no longer holds since 2027-01-01: a plan may name a winner.)* **A handler per kind, such as "on `established-indeterminate`, take established".** It names a winner by what the record says. That is the engine picking the cautious or the convenient answer on the plan's word alone, with nothing in the records to support it. It also cannot tell "yes then unclear" from "unclear then yes".
- **A separate `disagreement` block with its own words.** It would say the same things as `use` with a second vocabulary, and readings and events would then differ from evidence.
- **A setting passed down from pack to plan to node.** A plan's meaning would depend on text the reader does not see (IMPROVE R-PACK-3). It also needs `restate`.
- **`use latest` only, without the `only when` list.** Smaller, but it cannot say principle 2: with plain `use latest`, a later record that does neither wipes out an earlier "yes". The owner may still choose to approve only this part (decision 3).
- **Making `use` required on `evidence`.** Rejected by the owner's decision of 2026-12-27 that a care plan may stay silent.

## 10. Changes this would make

### 10.1 To the specification

| Place | Change |
|---|---|
| SPEC R-FIX-4, "The care plan may say otherwise, one evidence item at a time … not designed yet" | Replace with R-DIS-1 to R-DIS-14 |
| SPEC R-FIX-4, point g | Closed by this design |
| SPEC R-FIX-4, first rule, "No record wins for being newer" | Add what VOCAB R-READ-4 already says of itself: by a rule of PPL's own. A care plan may say it, at the item |
| SPEC R-FIX-4, points a to f and h | Unchanged and not presumed. Point h gains one case: under `use latest`, a record dated after the provider's answer. Until h is decided it is handled as SPEC R-FIX-1 says. Point d gains two: an undated record together with a disagreement, when its date matters; and a settled record with no date, when its date matters. VOCAB R-TIME-8 makes the second possible, because records that disagree whatever the date can be settled with one of them undated |
| SPEC acceptance test T13 | New rows for `use latest`, `use first` and the limited form |
| SPEC 5.1 | `use` becomes an optional clause of `evidence`. The example is unchanged |
| SPEC R-LANG-5 | Add `use` on `evidence` to the optional clauses. It is an error under policy version `'0'` |
| SPEC R-FIX-3 | "Not the latest" (already added by VOCAB section 8.1) now applies to evidence too. New: "not the first" |
| VOCAB R-READ-4, R-EVT-4 | They become the same rule as R-DIS-2 for a third statement kind. **One result changes** if decision 6 is approved: the row "some records have a time and others on the same day do not" is replaced by R-DIS-2a, under which an earlier timed record on that date no longer counts. If decision 6 is refused, R-DIS-2a reads "every record on the latest date is a latest record unless all of them have a time", for all three statement kinds |
| VOCAB section 14; the clinician's view | R-DIS-14 covers readings and events too. That is new for them, and goes beyond this card. It is decision 4 |
| IMPROVE R-VIEW-4, R-VIEW-5 | Section 12 below |

No new kind of disagreement and no new diagnostic code is needed. `MISSING_CLAUSE`, `REPEATED_CLAUSE`, `SYNTAX_ERROR` and `NOT_AVAILABLE_YET` cover it.

### 10.2 To the parser cards

Another thread is building the parser on `feat/ppl-foundation`. P1.1 to P1.3 are already built there (read on that branch, 2026-12-30) and are not affected. The cards below are not built yet, so they can change first. The grammar on that branch has no `use` clause on `evidence`, so P1.7 adds it.

| Card | Change |
|---|---|
| P1.4 | In the one list of clauses, `use` is optional on `evidence` and required on `reading` and `event`. So the list must hold a clause's state per statement kind |
| P1.6 | Add `use`, `agreed`, `latest`, `first`, `follows`, `established`, `refuted` and `indeterminate` to the script that confirms no PPL word is a CQL keyword (`only` is on its list already). Checked here already: none is (section 11) |
| **P1.7** | Files: also modify `src/text/grammar/Ppl.g4` and its generated output. Build the `use` clause for `evidence`: `agreed`, `latest`, `first`, and, only if the owner approves decision 3, `latest only when A follows B, …`. Put its builder with the other shared builders for clauses that select records, because P1.8b uses it. Tests: each of the three words gives its node; leaving it out gives no error; a repeat gives `REPEATED_CLAUSE`; `use newest` is an error at the word; `only when` after `agreed` or `first` is an error; `established follows established` and a pair listed twice are errors; the six valid pairs each give their node; an `evidence` that ends in `use latest`, directly followed by an `only one "N": …` statement, gives both nodes and no error, because `only` begins both `only when` and `only one` |
| P1.8b | Reuse P1.7's `use` builder for `reading` and `event`, where the clause stays required. `only when` on a `reading` or `event` is an error that says classes exist only for `evidence` |
| P1.8, P1.8a, P1.9 | None |

### 10.3 To later cards

| Card | Change |
|---|---|
| P2.5 | Phases 1 to 5 use policy version `'0'`. Any `use` on `evidence` is refused there, in the same place and way as `settles` |
| P4.2, P4.3 | `use` joins the evidence contract's identity. No clause and `use agreed` are one identity; the order of pairs does not matter |
| P6.1 | The reason type gains "not the latest" and "not the first" |
| P6.2 | Print the new set-aside reason |
| P6.3 | It builds the default, which `use agreed` names. From here policy version `'1'` exists, so this card accepts `use agreed` and refuses `use latest` and `use first` on `evidence` with `NOT_AVAILABLE_YET`, until P6.7b. No form is ever accepted and ignored |
| P6.5 to P6.7 | Unchanged in rule. The disagreement question, and the list the answer carries (P6.6), hold the records that still disagree; replaced records are shown as set aside. P6.7 follows the order in R-DIS-4 |
| P6.16 | An item of R-DIS-14 that no clinician has confirmed is on the list of what blocks publication |
| P6.8 | Its line "no program gets a per-item exception" stays true for converted programs: none gets a `use` clause by conversion |
| New, P6.7b | `use latest` and `use first` on `evidence`: R-DIS-1 to R-DIS-7, R-DIS-14. Needs P6.7 and P3.1 (records carry `observed`). Review R. R-DIS-14 for readings and events is built with their own later slices |
| New, P6.7c | `only when … follows …`: R-DIS-8 to R-DIS-10. Needs P6.7b. Review R |

### 10.4 README rows for the coordinator

Only the plan's coordinator edits the table. These are the rows it would need.

| Slice | What it delivers | Needs | Review | State |
|---|---|---|---|---|
| P1.7 | Tree: evidence and provider questions, with the optional `use` clause (only if the owner approves) | P1.6 | | locked |
| P6.7a | As now. Proposal written 2026-12-30 on `docs/ppl-disagreement-handling`; reviewed; waits for the owner | P0.8 | R | review |
| P6.7b | `use latest` and `use first` on evidence (only if the owner approves) | P6.7, P3.1 | R | locked |
| P6.7c | `use latest only when … follows …` (only if the owner approves decision 3) | P6.7b | R | locked |
| P6.8 | As now | P6.7a, P6.7c | | locked |

## 11. Checks made

- **Verified:** the date-order rules (R-DIS-2, 2a, 3, 4, 9 and 10) were run on a small model, [`disagreement-handling-check.mjs`](disagreement-handling-check.mjs). It tries every list of up to four readable records, and up to three with unreadable ones, over two dates, with and without a time of day, against every subset of the six pairs: 8,036,736 combinations. The three properties in section 6 held in all of them. It also checks the date-order rows of the tables in sections 4, 5 and 6, that `use first` mirrors `use latest`, and the three cases in which a provider's answer must not bring a replaced record back. It is a model of the rules, not the engine. **Not in the model:** undated records, `current within`, admission, a record that only might be admitted (R-DIS-7), and offsets from UTC.
- **Reviewed** by a separate agent on 2026-12-30, as the card requires. The first review found three blocking gaps: a provider's answer brought a replaced record back; "latest" was not defined when only some records on a date have a time; and an unreadable earlier record had no defined result under `only when`. R-DIS-4, R-DIS-2a and R-DIS-10 are the repairs. Its smaller findings are applied throughout. A second separate review on 2026-12-30 confirmed that the three gaps are closed and that the three properties of section 6 follow from the rules as written. It found that R-DIS-2a changes one approved result, which is now decision 6, and five smaller points, all applied. In the model, a provider's answer is covered by three hand-written cases only.
- **Verified:** `use`, `only`, `follows`, `agreed`, `latest`, `first`, `established`, `refuted` and `indeterminate` do not appear as keywords in the pinned CQL grammar (`cql.g4` at commit `c2b72cf8`, SHA-256 `517d9fa7…`, the file the plan pins). `when` does, and PPL already uses it inside clauses, which SPEC R-LANG-1 allows.
- **Verified:** GBS line 53 reads "If negative, repeat screening at 36-37 weeks or upon readmission >5 weeks later."
- **Not checked:** no program with the new clause has been parsed, and nothing was run on the engine. No clinician has read this.

**Tests the building cards would need.** Each row of the tables in sections 4, 5 and 6. Leaving `use` out, and writing `use agreed`, give the same results as the default for every existing case. A provider's answer to a question about the latest records leaves the earlier, replaced records set aside (the three cases in the model). The three properties of section 6 on random records with a fixed seed. Changing `use` changes the contract identity; reordering the pairs does not. Every record is accounted for exactly once. In an isolated copy, make `use latest` ignore an undated record and confirm a test fails.

## 12. The clinician's view, and questions for a clinician

Fixed wording to add to IMPROVE R-VIEW-5:

| Construct | Reading |
|---|---|
| `use agreed`, or no clause | "If the records differ, the provider is asked" |
| `use latest` | "Only the most recent record counts. An earlier, different result is not treated as a disagreement. If the most recent record is unclear, the fact is not known" |
| `use first` | "Only the earliest record counts. A later, different result is not treated as a disagreement" |
| `only when established follows indeterminate` | "A later 'yes' replaces an earlier unclear record. Any other difference goes to the provider" |

Example patients to add to IMPROVE R-VIEW-4: for each `use latest` on evidence, one patient whose earlier and later records differ, and one with two different records at the same latest time; for each listed pair, one patient in that order and one in the reverse order.

Questions for a clinician, not settled here:

1. For a repeated screening test, should a later negative replace an earlier positive, as well as the reverse?
2. For which facts is "the latest record" the right reading, and for which must every record agree?
3. Is a record's clinical date reliable enough in practice to decide by? Where it is missing and it matters, the item is unknown, and the provider is asked for it.

## 13. Decisions for the owner

| # | Decision | Recommendation |
|---|---|---|
| 1 | Extend `use agreed`, `use latest` and `use first` from numbers and events to yes/no `evidence`, with the meaning in section 4 | Yes. It is the rule already approved, and it covers a result that changes over time |
| 2 | On `evidence` the clause is optional and silence means "ask the provider". On readings and events it stays required | Yes. It follows the decision of 2026-12-27 |
| 3 | Add the limited form, `use latest only when … follows …` (section 6) | Yes, as a second card after decision 1 is built. Without it, a plan cannot say that direction matters |
| 4 | Before publication, a clinician confirms every item that is decided by date without asking the provider (R-DIS-14) | Yes |
| 5 | Leave "any record that establishes it is enough" and ranking by source or kind for later (section 8) | Yes, until a care plan needs one |
| 6 | Among records on one date, a record with a time of day is later than an earlier timed one, and a record with no time is neither earlier nor later (R-DIS-2a). This also changes one result of the rule approved on 2026-12-30 for numbers and events | Yes. Otherwise a morning result and an afternoon result on one day always go to the provider, even where the plan said to use the latest |

A clinician confirms the result before any clinical use, as for P6.3 to P6.8. If this is approved, the plan's coordinator updates P1.4, P1.6, P1.7 and P1.8b before they are built and writes the cards P6.7b and P6.7c. P6.8 waits for them.

## 14. The owner's decision

**Approved on 2026-12-30: yes to all six decisions in section 13.** The six were put to the owner in the project chat, in the order of section 13, each with "yes" recommended. The owner's words: "yes to all needs you questions".

| # | Decided |
|---|---|
| 1 | `use agreed`, `use latest` and `use first` apply to yes/no `evidence`, as in section 4 |
| 2 | On `evidence` the clause is optional, and silence means "ask the provider" |
| 3 | The limited form, `use latest only when … follows …`, is added, as a second step |
| 4 | Before publication a clinician confirms every item decided by date without asking the provider |
| 5 | "Any record that establishes it is enough" and ranking by source or kind wait until a care plan needs one |
| 6 | R-DIS-2a decides order among records on one date, for evidence, readings and events. This replaces the "compared by day" row of VOCAB R-READ-4 |

What follows from it:

- Cards P1.4, P1.6, P1.7 and P1.8b were updated on this branch on 2026-12-30; their changed lines are marked [DH]. The other card changes in section 10.3, the new cards P6.7b and P6.7c, the spec text in section 10.1 and the README rows in section 10.4 were written into the main plan later that day, with the owner's permission.
- The three questions in section 12 stay open for a clinician. A clinician confirms the design before any clinical use.
