# PPL language and engine improvements

Date: 2026-12-30. Status: **approved by the owner on 2026-12-30, including the six decisions in section 12. Nothing here is built.** On this branch the clinical vocabulary draft was revised, and plan cards P1.4 to P1.8 and P3.1 were rewritten. No engine code was changed.

This turns each improvement recommended after the [design research](../records/pathway-language/foundation/design-research-2026-12-30.md) into rules that could be built. Numbers, dates and time after an event are in the revised [clinical vocabulary draft](2026-12-27-ppl-clinical-vocabulary-design.md) (VOCAB). Everything else is here.

Other short names: **SPEC** = [text foundation](2026-12-24-ppl-text-cql-foundation-design.md). **SHAPE** = [care-plan shape](2026-12-30-ppl-care-plan-shape-design.md). **REVIEW** = [clinician review](2026-12-27-ppl-clinician-review-design.md). **TRIAL** = [the hand trial and checks](../records/pathway-language/foundation/language-improvements-trial-2026-12-30.md). **GBS**, **UTI** and **CHTN** are the care plans in `records/pathway-language/corpus/`, as in VOCAB.

Labels: **Verified** (run or read on 2026-12-30), **Judgement** (a design call the owner can change). All examples are synthetic. Nothing here is clinical advice and no clinical question is settled.

## 1. Summary

| # | Improvement | Where |
|---|---|---|
| 1 | Numbers with units, dates, the latest of several measurements, and time after an event | VOCAB |
| 2 | A recommendation says whether it is advice **for** or **against**, how strongly the source words it, and who decides | Section 3 |
| 3 | One recommendation can **override** another. If the first cannot be decided, neither can the second | Section 4 |
| 4 | A plan can say what to do when a fact is **not known**, without an unknown ever turning into "no" by accident | Section 5 |
| 5 | The checks made before any patient is seen are updated for 1 to 4 | Section 6 |
| 6 | A smaller first version of the care-plan shape | Section 7 |
| 7 | Facts of which only one can be true; shared definitions for a field of medicine | Section 8 |
| 8 | The clinician's view covers all of this, and every source sentence is accounted for | Section 9 |

Three things came out of trying the design by hand on the group B strep plan (TRIAL):

- **Overrides are needed, not just convenient.** Without them the plan proposed "give antibiotics" together with "observe" or "do not give antibiotics" in 2,880 of 174,960 patient states. With them, in none.
- **The "not known" rule changed.** The first idea, a test for "is unknown", left the plan stuck whenever a fact was missing. The rule in section 5 is the second idea.
- **Two existing engine rules must change with it.** Without that, the compiler would call some working rules impossible, and the engine would stop asking questions that still matter.

## 2. What this rests on

**Decided by the owner, and kept:** no JSON; unknown never becomes "no"; anything undecided blocks publication; when records disagree the provider is always asked and only the provider settles it; no clinical rule is built into the engine; the plan says how its own records are handled; the graph becomes flat rules.

**Decided by the owner on 2026-12-30:** the six answers in section 12.

**What would make this a failure**

- A missing fact leads to a recommendation, and the plan did not say it should.
- An overridden recommendation is proposed while the one that overrides it might still apply.
- "Do not give" is shown in a way that can be read as "give", or as silence.
- The strength or the decider of a recommendation changes whether it is proposed.

## 3. Direction, strength and decider

Today a recommendation cannot say "do not", and "consider, deciding with the patient" (GBS:81) looks the same as "administer" (GBS:76).

```
recommendation "No prophylaxis after a negative culture"
  action education 'Give intrapartum antibiotic prophylaxis'
  direction against
  strength none
  indicated when "In labor" and "GBS status is known" and not "GBS positive"
  requires none
  excluded when "Has chorioamnionitis"
  safety none
  review clinician
  cites "GBS 124"

recommendation "Discuss prophylaxis"
  action education 'Discuss prophylaxis because of colonization in an earlier pregnancy'
  direction for
  strength 'consider'
  …
  review clinician with patient
  cites "GBS 81"
```

- **R-DIR-1** `direction for` or `direction against`, required. The action is written the same way in both; `against` means "advise not to do this". A negative is never written inside the action's text.
- **R-DIR-2** Direction does not change how a recommendation is worked out. All four outcomes exist for both. They read differently:

| Engine outcome | `for` | `against` |
|---|---|---|
| `Proposed` | Offered | **Advised against** |
| `NotApplicable`, `Withheld` | Not offered, with the reason | No advice against it, with the reason |
| `Unresolved` | Cannot tell | Cannot tell whether to advise against it |

  "No advice against it" is never shown as approval of the action.
- **R-DIR-3** For and against the same action must not both be proposed. If some combination of facts allows both, the compiler gives the error `OPPOSITE_ADVICE` and names the combination, unless one overrides the other (section 4). "The same action" is SHAPE's action key (R-SHAPE-25). Direction becomes part of the key for `DUPLICATE_ACTION`.
- **R-DIR-4** Safety checks protect a patient from something being given. So `direction against` takes `safety none`, and a medication action there names only `drug in` and an optional `note`: no dose, no allergy item. Otherwise a warning against a drug would be withheld *because* the patient is allergic to it. `safety none` with `direction for` is an error.
- **R-STR-1** `strength '<words>'` quotes the source's own strength wording, such as `'consider'`, `'may be considered'` or `'reasonable'`. The words must appear in the lines the recommendation cites, or the compiler gives `STRENGTH_NOT_IN_SOURCE` (the check of SPEC R-FIX-7). `strength none` means the source does not say, and is shown as that.
- **R-STR-2** Strength never affects whether a recommendation is proposed, withheld or overridden. It is shown, and it is part of the recommendation's identity, so changing "consider" to "administer" is a changed plan.
- **R-STR-3** A graded scale is left out until a clinician names one. HL7 separates direction from strength in the same way, with extensions for each, so a scale can be added beside the quoted words. *(Judgement: a scale picked by an engineer or an agent would turn a reading of the source into a hidden clinical decision.)*
- **R-DEC-1** `review` gains one value: `clinician with patient`. No new clause is needed. It is shown beside the result and, like strength, never affects it.
- **R-DEC-2** Converted programs get `direction for`, `strength none` and their present `review`. No result changes.

## 4. Overrides

```
recommendation "Give prophylaxis"
  …
  overrides "No prophylaxis after a negative culture", "Observe without prophylaxis"
```

A recommendation **stands** when the plan applies, its indication and requirements are true and none of its own written exclusions is true.

- **R-OVR-1** `overrides` is optional and names one or more recommendations. For each, the compiler adds one exclusion to the **overridden** recommendation: "the overriding one stands". Nothing else is new: it runs on the exclusions the engine has today.
- **R-OVR-2** So the answer to "what if the overriding recommendation cannot be decided?" follows from existing rules:

| The overriding recommendation | The overridden one |
|---|---|
| Stands | `Withheld`, reason `OVERRIDDEN`, naming it |
| Does not stand | Decided by its own conditions |
| Cannot tell | `Unresolved`, with the causes and the questions of the overriding one |
| Depends on an undecided item | Undecided, naming the item |

  An overridden recommendation that does not apply anyway stays `NotApplicable`.
- **R-OVR-3** A recommendation that is itself overridden still overrides. If C overrides B and B overrides A, and all three stand, only C is proposed. The other reading, that a defeated B stops counting, would bring A back even though B's reason for setting it aside still holds.
- **R-OVR-4** "Stands" leaves out the safety check. If B stands and is then withheld for an allergy, A does **not** come back. Nothing is offered, and the result says so: "A gives way to B; B is stopped by an allergy". *(Owner, 2026-12-30. Falling back to a second choice is a different relation, "alternative if unsuitable", which must be written on purpose. It is left until medications exist.)*
- **R-OVR-5** A chain that leads back to itself is the error `OVERRIDE_LOOP`, listing the chain. If the overriding recommendation stands whenever the other does, the existing `RECOMMENDATION_NEVER_PROPOSED` fires. If the two never stand together, `CLAUSE_NO_EFFECT` does.
- **R-OVR-6** Use an exclusion when a recommendation would be wrong whatever else is offered. Use `overrides` when it is wrong only because something else applies. The author does not have to copy the other recommendation's conditions, which for one reached by several routes could not even be named.
- `requires` between recommendations is not added: a shared `define` already says it.

## 5. When a fact is not known

GBS lines 122 to 125 give three branches for a patient in labor: culture positive, culture negative, and **status unknown**. SPEC rejects every way of testing for unknown, for good reason: CQL's own tests turn "not recorded" into "no". So today the third branch cannot be written.

```
evidence "GBS culture"
  …
  current within 5 weeks

known "GBS status is known": "GBS culture"
  false when missing, inadmissible
  cites "GBS 122", "GBS 125"

define "GBS positive": "GBS culture".value
define "Known GBS positive": "GBS status is known" and "GBS positive"
define "Status unknown, risk factor present":
  not "GBS status is known" and "Has a risk factor"
```

- **R-KNOWN-1** `known "Name": "Fact" false when <causes>` is a named three-valued rule over one `evidence`, `reading` or `event`:

| The fact | `known` is |
|---|---|
| Has a value, yes or no, a quantity or a date | True |
| Is unknown, and **every** cause is on the list | False |
| Is unknown for any other reason | Unknown, with the causes |

- **R-KNOWN-2** The list may hold only these words of SPEC R-FIX-1: `missing`, `inadmissible` and `indeterminate`. `inadmissible` includes a record that is too old, which is what an expired culture is.
- **R-KNOWN-3** `conflicting` and `invalid` cannot be listed, nor can a gap such as a failed source. When records disagree, `known` is itself unknown, every branch waits, and the provider is asked. So this clause can never be used to step around a disagreement. A plan cannot list an unreadable record either, because the record may hold the answer.
- **R-KNOWN-4** The fact itself does not change. `"GBS positive"` is still unknown when the culture is missing. An author who forgets `known` gets "cannot tell", which is the safe side, and not a silent "no".
- **R-KNOWN-5** **The guarantee.** A missing fact cannot by itself cause a proposal unless the rule reads `known` under a `not`, or as an exclusion, a stop or an overriding rule, which the compiler can see. It lists every such rule as "may act because this is not known", and the clinician confirms each one (section 9). The test is exact on the logic: follow the rule and count the nots.
- **R-KNOWN-6** The provider is still asked for the fact, if it has an `ask` and the answer could change the result. The recommendation does **not** wait for the answer: it is shown with its reason ("because GBS status is not known") and the open question beside it.
- **R-KNOWN-7** `known` may not name an `allergy` item. That would be a way round the allergy check.
- **R-KNOWN-8** `missing` must mean what SPEC R-FIX-1 says: no matching record, and complete coverage. Today's engine gives the cause Missing for five different reasons, one of which is a matching record with an empty answer field (Reported: slice P0.11, step 1, on `spike/ppl-early-rules-trial`). `known` must look at the reason, not only at the cause. This has to be settled before it is built.

**Alternatives not taken.** *A test, `is unknown`:* it cannot tell "missing" from "records disagree", and it invites `not (X is unknown)` puzzles. *A default value, "if missing use no":* it is exactly what SPEC forbids. *Three named sides (positive, negative, not known):* reads well, but "positive" would then be **false** for a missing culture, and one `not` would make a missing culture count as negative.

## 6. Checks before any patient is seen

`known` breaks one sentence that SPEC relies on: "filling in an unknown never undoes a settled result". Answering a missing fact now can undo a result, on purpose. Two rules have to change with it.

- **R-CHK-1 Rules that can never work (SPEC R-FIX-2).** For a fact that a `known` statement names, the compiler tries three values: yes, no and "not known, for a listed cause". Any other unknown still need not be tried. For a reading or event it tries one value from each stretch between limits (VOCAB R-ANA-1), plus "not known" if a `known` names it.
- **R-CHK-2 What matters (SPEC R-FIX-5).** Before working out what matters to a patient, a fact that is not known for a listed cause is treated as plainly unknown, and so is its `known`. The rule is otherwise unchanged. The recommendation's result is worked out as normal.
- **R-CHK-3 The limit.** `ANALYSIS_LIMIT` counts combinations, not facts, with the ceiling at today's 20 yes/no facts (1,048,576). A fact with a `known` counts as three. A reading counts as its number of stretches.
- **R-CHK-4 Dependent facts.** Gestational age and an event's elapsed time both move with the date, and the check treats them as independent. It can therefore miss a rule that never works. It cannot give a false error.

| Check in the throwaway model (TRIAL section 3) | Result | The same without the new rule |
|---|---|---|
| Filling in a plain unknown never undoes a settled result | 0 undone in 11,069 | |
| "Can never be proposed" agrees with trying everything, 5,000 random rules | Always | Wrongly says "never" for 356 |
| Questions that could change a result are all listed, 14,168 of them | 0 missed; 1,295 extra | 3,166 missed |
| A missing fact causes no proposal unless the rule reads "not known" (R-KNOWN-5) | 0 exceptions in 159,009 proposals | |
| An overridden recommendation is never proposed while the other applies or might | 0 exceptions in 74,494 proposals | 32,906, if an undecided override were ignored |

These are Verified for the model. The model is not the engine: P0.11, P2.3 and P6.9 must repeat them on the real one. The order matters: `or`, `not` and "what matters" should be proven in the engine before the graph is built, because every shared recommendation is an `or` and every override and stop is a `not`.

## 7. A smaller first version of the care-plan shape

Proposals against SHAPE. That document was not edited.

| Part of SHAPE | Proposal | Why |
|---|---|---|
| `root`, `step`, `stop`, shared recommendations, `indicated by routes` | Keep as designed | The group B strep section became routes with no change to them, and gave the same results as the flat form (TRIAL) |
| `choice … one of` | Keep | It is the only mode with behavior of its own |
| `all of`, `any of` | Put off | They decide nothing that plain steps do not (SHAPE 5.1, point 2) |
| `restate` (R-SHAPE-14 to 17) | Put off (owner, 2026-12-30) | The largest cost in the design: versions of facts, one question across versions, and open question 2 about opposite answers. No line in the trial section needed it. Until then, two facts with two names. What a node inherits stays: every condition before it |
| `sequence` | Replace with R-SEQ-1 | Once events exist it needs no rule of its own for sets of records |
| Plan events, `again when` | Keep for stage 2 | "Due again" can then be a limit on an event: `"Last offered".elapsed >= 4 weeks` |
| `overrides`, `direction`, `known` | Add; they work the same in flat rules and routes | Sections 3 to 5 |

- **R-SEQ-1** `sequence "Name": "Event Q" after "Event P"` compares the two events' own dates (VOCAB R-EVT-1). Later is true, earlier is false. Equal dates are Unknown(OrderUnclear), unless both have a time. If either event is unknown, so is the sequence, with its causes. It names events only, not evidence.
- **R-SEQ-2** An override applies to the recommendation, whichever route reached it.
- **R-SEQ-3** A stop and an exclusion are not interchangeable in what is shown. The same condition as a stop gives "does not apply", and as an exclusion gives "withheld". In the trial this was the only difference between the two forms. Never what was proposed.

**One question for the owner is already answered here.** SHAPE's open question 5 asks whether to try a section as routes before the parser is written. This was that trial, by hand and small. It found nothing that needs the shape to change. It does not replace a run on the engine.

## 8. Two smaller additions

### 8.1 Facts of which only one can be true

```
only one "Penicillin allergy risk":
  "No penicillin allergy", "Low-risk allergy", "High-risk allergy"
```

- **R-ONE-1** `only one` names two or more `evidence` items. If records establish more than one, each of the established ones becomes Unknown(Conflicting), kind `only-one`, and the provider is asked, as for any disagreement.
- **R-ONE-2** It never fills anything in. If one is established, the others are not made "no". If none is established, nothing is concluded.
- **R-ONE-3** The compiler does not try combinations with two of them true. That is what makes it notice that two drugs can never both be offered.
- **R-ONE-4** While one is established and another is unknown, the first keeps its value. The open question about the other is not raised for that reason alone. *(Judgement: otherwise every patient would be asked every class.)*
- Classes made from a number need none of this: stretches between limits already exclude each other.

Build this after readings. Full decision tables come later, if a second plan needs them.

### 8.2 Shared definitions for a field of medicine

The owner wants packs for each field. Only the direction is set here. The full design should wait until a second field is tried, because one field cannot show what is truly shared.

- **R-PACK-1** A pack is a PPL library that others name with CQL's own `include … version … called …`. The version is required, and the pack's fingerprint becomes part of the plan's.
- **R-PACK-2** It may hold codes, value sets, citations, `evidence`, `reading`, `event`, `known` and `define`. It may not hold recommendations or roots.
- **R-PACK-3** It is a set of definitions used by name, `Obstetrics."At term"`. It is never a setting that quietly changes how a plan's own facts are worked out. To differ from a pack, the plan writes its own definition with its own name.
- **R-PACK-4** A new version of a pack changes no plan until the plan names it, and then the plan's approval is void.

This is narrower than SHAPE section 12, which imagines settings that pass down from pack to plan to node. *(Judgement. Passed-down settings make a plan's meaning depend on text the reader does not see.)*

## 9. The clinician's view

Additions to REVIEW. It stays patients first, in small parts.

- **R-VIEW-1 One source.** Every sentence comes from fixed wording filled in from the compiled plan, never from a model (REVIEW R-WHY-2). It also never comes from the author's text alone, except where it quotes a name or a citation.
- **R-VIEW-2 Every source line is accounted for.** Take REVIEW's option O1. The plan states the lines it covers: `covers 'gbs.txt' lines 75 to 82`. Each line in them must be cited by something, or listed as `not a rule` with a reason. The compiler reports the rest as `SOURCE_LINE_NOT_USED`, which blocks publication. This is the only check that can see a rule the translation left out.
- **R-VIEW-3 One new part: "What this plan does when something is not known."** It lists every rule from R-KNOWN-5 in words, such as "Offers prophylaxis when GBS status is not known and a risk factor is present." The clinician confirms each.
- **R-VIEW-4** Example patients gain: for each `known`, one patient with the fact missing and one whose records disagree; for each override, one patient for whom both would apply; for each limit on an event, the last unit before it and the first at it; for each `use latest`, one patient whose older and newer values fall on different sides; for each `use latest` on evidence, one patient whose earlier and later records differ, and one with two different records at the same latest time; for each pair after `only when`, one patient in that order and one in the reverse order (DIS section 12).
- **R-VIEW-5** Fixed wording:

| Construct | Reading |
|---|---|
| `direction against`, proposed | "Advised against: …" |
| `strength 'consider'` / `strength none` | "The source says: 'consider'" / "The source does not say how strongly" |
| `review clinician with patient` | "To be decided with the patient" |
| Overridden | "Not offered, because … applies instead" |
| Overriding one cannot be decided | "Cannot tell yet, because … may apply instead" |
| `known` false | "… is not known (nothing recorded / the record is too old)" |
| `only one` broken | "Records say both … and …. Only one can be true" |
| `use agreed` on evidence, or no clause | "If the records differ, the provider is asked" |
| `use latest` on evidence | "Only the most recent record counts. An earlier, different result is not treated as a disagreement. If the most recent record is unclear, the fact is not known" |
| `use first` on evidence | "Only the earliest record counts. A later, different result is not treated as a disagreement" |
| `only when established follows indeterminate` | "A later 'yes' replaces an earlier unclear record. Any other difference goes to the provider" |

The last four are from DIS section 12, approved by the owner on 2026-12-30.

## 10. Effect on the spec and the plan

Approved with this design. SPEC section 15 points here; the README table is the coordinator's to change.

| Place | Change |
|---|---|
| SPEC section 2, "not in this specification" | Numbers, units and dates come in by the steps of VOCAB section 8 |
| SPEC R-LANG-4, 5 | Required on a recommendation: `direction`, `strength`. Optional: `overrides`. New statements: `known`, `only one`, `covers`, and VOCAB's `reading`, `event`, `allergy` |
| SPEC R-FIX-2 method | R-CHK-1. The sentence about filling in unknowns gets its exception |
| SPEC R-FIX-4 | New kinds `values-differ`, `dates-differ`, `only-one` |
| SPEC R-FIX-5, R-FIX-6 | R-CHK-2 |
| SPEC 6.5 | New codes: `NOT_AVAILABLE_YET`, `LIMIT_NOT_ALONE`, `OPPOSITE_ADVICE`, `OVERRIDE_LOOP`, `STRENGTH_NOT_IN_SOURCE`, `SOURCE_LINE_NOT_USED`, `LIMIT_ENDS_A_RECOMMENDATION` |

| Card | Change |
|---|---|
| P1.1 to P1.3 | None. They can go on now |
| P1.4 to P1.8 (on hold) | Rewritten once on this branch, for the smaller shape and the statements above, with new cards P1.8a and P1.8b |
| P0.11, P2.3 | None. They become more important, and should finish before the graph is built |
| P3.1 | Every record gets an `observed` date. Quantity and date field types |
| P6.5, P6.6 | Questions about readings and dates |
| P6.7a | `use latest` is one way a plan handles its own records. The card should reuse it, or say why not |
| P6.9, P6.12 | R-CHK-2 and R-CHK-1 |
| New: P2.7a | Lowering of routes and overrides. Card written on this branch |
| New, in phase 6 or after | `known`; `only one`; readings and events; then medications |
| P0.10 | None. It tests the flat language, and its sections were not used here |

**Suggested order:** build the parser cards; prove `or`, `not` and "what matters" in the engine; overrides and routes; `known`; readings and events; medications.

## 11. Tests

For each, also undo the rule and confirm the test fails.

| ID | Test | Requirement |
|---|---|---|
| I1 | Each outcome for `for` and `against`, with its wording | R-DIR-2 |
| I2 | For and against one action, both possible: error. With an override: none | R-DIR-3 |
| I3 | Advice against a drug is still given to a patient allergic to it | R-DIR-4 |
| I4 | Strength words that are not in the cited lines are refused. Changing strength or `review` changes no outcome | R-STR-1, 2, R-DEC-1 |
| I5 | Each row of R-OVR-2; a chain of three; a loop; the overriding one stopped by an allergy | R-OVR-2 to 5 |
| I6 | `known` for each cause of unknown, alone and in pairs. A disagreement or a gap never makes it false | R-KNOWN-1 to 3 |
| I7 | A matching record with an empty answer is not `missing` | R-KNOWN-8 |
| I8 | On random rules, the engine passes checks C1 to C5 of TRIAL | R-KNOWN-5, R-CHK-1, 2, R-OVR-2, 3 |
| I9 | A result reached because a fact is not known is shown, and its question is still asked | R-KNOWN-6 |
| I10 | Two established members of `only one` give a question; one established and one missing does not | R-ONE-1, 4 |
| I11 | The group B strep section, flat and as routes, gives the results in TRIAL | Section 7 |
| I12 | A deleted rule leaves its source line reported | R-VIEW-2 |

## 12. Decisions

**Answered by the owner on 2026-12-30: "yes to all".** As asked, in order:

| # | Decision | Where |
|---|---|---|
| 1 | Numbers, units and dates are allowed now, instead of after phase 7 | VOCAB section 8 |
| 2 | `restate` is put off. For now, two separately named facts | Section 7 |
| 3 | PPL may work out the time since an event | VOCAB 6.2, R-SEQ-1 |
| 4 | Where the plan says "use the latest", measurements from different days are separate facts, not a disagreement. Different values at the same time still go to the provider | VOCAB R-READ-4 |
| 5 | If a preferred treatment is stopped by an allergy, the one it replaced stays off unless the plan names it as the alternative | R-OVR-4 |
| 6 | A plan may act on a missing fact, if it says how, while the question to the provider stays open | R-KNOWN-6 |

**Approved by the owner on 2026-12-30** ("yes approved"): this design, VOCAB, and SHAPE as cut down in section 7. That ends the hold on cards P1.4 to P1.8. Clinical questions stay open for a clinician.

**From a clinician, not settled here:** the questions the trial raised (TRIAL section 4), a strength scale if one is wanted, and VOCAB section 12.

## 13. Known limits

- The checks ran on a small model and by hand, not on the engine, and no program here has been parsed. The words chosen are free as names in the official CQL compiler, but were not checked against the pinned grammar (card P1.6 does that).
- One section of one care plan was tried. I wrote both forms, so their agreement shows that routes can say the same thing, not that an author would.
- R-KNOWN-5 finds rules that *may* act because a fact is not known. Whether they should is for the clinician.
- Values at a past event ("diagnosed before 20 weeks", CHTN:14), counting, and changes to a treatment already under way are still not covered.
