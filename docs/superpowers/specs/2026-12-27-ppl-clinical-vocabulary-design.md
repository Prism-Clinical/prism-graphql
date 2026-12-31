# PPL clinical vocabulary: medications, gestational age, time and allergy checks

Date: 2026-12-27. **Revised 2026-12-30** on branch `docs/ppl-language-improvements`; section 16 lists every change. Status: **approved by the owner on 2026-12-30. Nothing here is built.** It extends the text foundation ([`2026-12-24-ppl-text-cql-foundation-design.md`](2026-12-24-ppl-text-cql-foundation-design.md), called SPEC below). The first version placed this work after the foundation's phase 7. This version brings it forward (section 8), which the owner agreed to on 2026-12-30. It is extended by the [time addendum](2026-12-30-ppl-time-addendum-design.md), approved the same day, whose section 9.1 lists the rules here that it changes. Its companion is [`2026-12-30-ppl-language-improvements-design.md`](2026-12-30-ppl-language-improvements-design.md), called IMPROVE below. It closes gaps G03, G04, G05 and G07 of the [gap analysis](../records/pathway-language/gap-analysis/README.md) (GAPS).

Labels: **Verified** (run on 2026-12-27, or on 2026-12-30 where it says so, or read in the cited file), **Reported** (stated elsewhere, not confirmed here), **Judgement** (a design call the owner can change). CQL results marked Verified were run with the compiler `@cqframework/cql` 5.9.0 and the engine `cql-execution` 3.3.2, with the run date set to 2026-12-27. Section 13 lists what could not be checked.

All examples are synthetic. Every number in an example is copied from the care plan text or invented to show syntax. **Nothing here is clinical advice, and no clinical question is settled here.** Section 12 lists them for a clinician.

Short names for sources, all under `docs/superpowers/records/pathway-language/corpus/`: **UTI** = `UTI_Pregnancy_Care_Pathway.txt`, **GBS** = `GBS-Pregnancy-Care-Plan.docx.txt`, **CHTN** = `Chronic_Hypertension_Pregnancy_Care_Pathway.txt`. **STAGE-A** = `docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md`.

## 1. Summary

1. **Readings.** A new statement, `reading`, gives a number with a unit, such as gestational age, with the same reasons for unknown that `evidence` gives a yes or no.
2. **Limits.** A condition compares a reading with a CQL quantity, such as `>= 38 weeks`. Each limit lives alone in a named `define`, and the compiled program lists every limit.
3. **Time.** Every run is given its date by the caller. Every record shows its date. A rule may state a maximum record age. Gestational age is moved forward by whole days to the run date. A new statement, `event`, gives the time since something happened. These two counts of elapsed time are the only calculations.
4. **Medications.** `action medication` carries a coded drug, dose, route, frequency and duration as data, using CQL spelling for quantities and ranges.
5. **Allergy check.** Every medication must name an allergy item. The engine applies it; the author cannot leave it out. If it cannot be checked, the medication is not proposed.

## 2. Decisions by the owner, 2026-12-27

These are the owner's answers, relayed by the coordinator. Everything else in this document is the author's proposal.

| # | Question | Owner's decision |
|---|---|---|
| Approach | How are numbers and limits written? | Typed readings with CQL comparisons; a structured `action medication`; every limit in a named `define` |
| Q1 | May a proposal carry a range? | Yes. A proposal keeps the range as written, and the prescriber chooses |
| Q2 | Is the allergy check automatic? | Yes, automatic and compulsory. A program with a medication and no allergy policy does not compile |
| Q3 | What if the allergy check cannot run? | By default the medication is withheld as unresolved |
| Q4 | Must every rule state a maximum record age? | **No.** The limit is optional, the default is no limit, and the record's date is always shown. (The author had recommended a required clause) |
| Q5 | May PPL calculate? | One calculation only: gestational age advanced by whole days to the run date. No other arithmetic. **Widened by the owner on 2026-12-30 by one more: the time since an event (6.2)** |

Decided by the owner on 2026-12-29 (SPEC R-FIX-4), and applied here in this revision: PPL never picks a winner between records that disagree; the provider is always asked to settle it, whether or not it matters to a recommendation; and how a care plan handles its own records is written in the care plan, at the item it concerns.

Not objected to by the owner, so still the author's Judgement: the run date is supplied by the caller for each run (R-TIME-1), and trimester and term are named `define`s in each program (R-LIM-5).

Still the owner's, and assumed neither way here: whether a provider answer may settle an unreadable record (SPEC section 13, call 3). Section 7.3 writes both branches.

## 3. Scope

**In.** What UTI lines 161–210 need: gestational-age limits, a run date, record dates and ages, medication proposals with ranges, and an allergy check.

Added on 2026-12-30: the time since an event, in days or hours; taking the latest of several measurements; other measured numbers, such as blood pressure.

**Out**, each with its reason in section 10: any arithmetic except the two counts of elapsed time; counting; repeating schedules; stopping, switching or titrating a treatment; preference order between drugs (G15); checks other than allergy, such as interactions or dose plausibility; lab values; shared libraries.

**What would make this a failure**

- A quantity or range that looks like CQL and gives a different answer from CQL.
- An unknown reading or allergy becoming "no".
- A medication proposed with no allergy check and no visible statement that it was not checked.
- A limit that can only be found by reading wording.

## 4. Approaches considered

| Approach | Trade-off | Verdict |
|---|---|---|
| **A. Typed readings compared with CQL quantities** | New operators and a second evidence-like statement. Limits are visible data | **Chosen by the owner** |
| B. Limits written inside `evidence`; conditions stay yes/no | Smallest change. One record feeds several evidence items, so one bad record is reported several times, and a gap between items is silent | Not chosen. Its one strength, a name for each limit, is kept as R-LIM-2 |
| C. Built-in clinical words, such as `gestational age at least 38 weeks` | Shortest text. Not CQL (SPEC section 2, goals, and 6.3), and trimester would become an engine constant, which STAGE-A:166 forbids | Rejected |

## 5. Readings and limits (G04)

### 5.1 Example

UTI:176 says "Avoid at term (38-42 weeks gestation)".

```
reading "Gestational age"
  policy 'single-quantity' version '1'
  records 'demo-model/GestationalAge' version '0.1'
  sources 's1'
  concept in "Gestational age codes"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  unit days step 1 day
  use agreed
  advances daily while "Currently pregnant"
  current within 14 days
  cites "UTI 176"

define "At term": "Gestational age".quantity in Interval[38 weeks, 42 weeks]
define "First trimester": "Gestational age".quantity < 14 weeks
```

`14 days` and `14 weeks` are placeholders. The source gives neither a maximum record age nor a trimester boundary (section 12). `"Currently pregnant"` is an ordinary `define` over an `evidence` statement, left out here.

### 5.2 The `reading` statement

- **R-READ-1** `reading "Name"` takes the clauses of `evidence` that select records (`policy`, `records`, `sources`, `concept in`, `corrections`, `admit`, optional `ask`), and has no `established when` or `refuted when`. It adds `unit … step …` and `use …` (both required), `advances daily while …` (optional), `value …` (R-READ-8) and `current within` (optional, section 6).
- **R-READ-2** `unit U step S` fixes the unit the reading is held in and its smallest step. For gestational age: `unit days step 1 day`. A record's value must convert exactly to a whole number of steps. The conversions allowed are days and weeks, written as CQL calendar words or as UCUM `'d'` and `'wk'`; CQL treats these as equal (Verified: `1 'wk' = 1 week` is true, `266 'd' >= 38 weeks` is true). Any other reading uses one unit, written as UCUM text, such as `unit 'mm[Hg]' step 1` or `unit 'Cel' step 0.1`, and no conversion is done: a record in another unit is Unknown(Invalid). So a temperature charted in °F must reach PPL in the unit the plan names. Who converts it, and to how many decimals, is an open point (section 14).
- **R-READ-3** A reading is read as `"Name".quantity`, only inside a limit `define` (R-LIM-2). This sits beside `.value`, which stays Boolean and stays the only way to read `evidence`.
- **R-READ-4** The author says which records give the value, with `use`:
  - `use agreed`: every admitted current record, after any advancing, must give the same value.
  - `use latest`: only the records with the latest `observed` date and time count. Two measurements taken at different times are two facts and do not disagree. Two different values at the same latest date and time do.
  - `use first`: the mirror of `latest`.

  There is no default, because either choice can be wrong. Otherwise the result is unknown:

| Situation | Result |
|---|---|
| No record matches, coverage complete | Unknown(Missing) |
| The records that count give different values | Unknown(Conflicting), kind `values-differ`. The provider is asked (R-READ-9) |
| `latest` or `first`, and an admitted record has no usable date | Unknown(Invalid). It might be the latest one, so it is never skipped |
| `latest` or `first`, and some records have a time and others on the same day do not | A record with no time is neither earlier nor later than any record on its date (R-DIS-2a of [records that disagree](../records/pathway-language/foundation/disagreement-handling.md)). So a timed record earlier that day no longer counts under `latest`. If the values that count differ, Unknown(Conflicting). *(Changed by the owner, 2026-12-30; before, all were "compared by day".)* |
| Value absent, not a number, negative, wrong unit, or not a whole number of steps | Unknown(Invalid) |
| Records exist but none is admitted, or all are older than `current within` | Unknown(Inadmissible) |
| Incomplete coverage, a failed source or a rejected item | Unknown(InsufficientEvidence), a gap, as today |

  PPL never prefers a record for being newer by a rule of its own (SPEC R-FIX-4). `use latest` is different: the care plan says it, at this item, which is where the owner put that choice on 2026-12-29 (SPEC R-FIX-4, point g). The owner confirmed on 2026-12-30 that measurements from different times are then separate facts, and that different values at the same time still go to the provider. If an older record is the one the plan uses because the newer is unreadable, the reading is unknown; it never falls back to the older value.
- **R-READ-5** Every supplied record appears exactly once as used, contributed to unknown, or set aside, as R-FIX-3 requires for evidence. New set-aside reason: "too old".
- **R-READ-6** A comparison with an unknown reading is unknown and carries the reading's causes. CQL gives null for the same input (Verified: `(null as Quantity) >= 38 weeks` is null), so the truth value agrees and PPL adds the reasons.
- **R-READ-7** `ask` on a reading asks for a quantity in the reading's unit. `settles` works as in R-FIX-1. Whether it may list `invalid` is the owner's open decision.
- **R-READ-8** A record that holds several numbers from one measurement, such as a blood pressure, names each as a field. `value systolic` says which one a reading takes; it is required when the record model has more than one number. Two readings over the same records with the same clauses choose the same record, because `use` looks only at dates. So a systolic and a diastolic value always come from the same measurement, and if one of the two is unreadable that reading is unknown rather than taken from another day.
- **R-READ-9** Records of a reading that differ are put to the provider as SPEC R-FIX-4 requires for evidence: always, with or without an `ask`, and whether or not it matters. The answer is a quantity in the reading's unit and its date. It need not equal any of the records. SPEC's open points (a) to (f) and (h) apply unchanged and are not presumed here.

### 5.3 Advancing a reading

- **R-ADV-0** `advances daily while "Name"` names one `define`. While it is true the reading advances. If it is false the reading has no value: Unknown(Inadmissible), reason "no longer advancing". If it is unknown, so is the reading, with the same causes. `while` is required, so a gestational age can never silently keep growing after the pregnancy has ended. *(Judgement, 2026-12-30; it closes the open point of the first version. The price is that the plan must know whether the patient is pregnant. A plan whose `applicability` already asks this names the same `define`.)*
- **R-ADV-1** `advances daily` means: value at the run date = recorded value + the number of calendar days from the record's `observed` date to the run date. This is CQL's `difference in days between` on two dates. Example (Verified): a record of 224 days (32 weeks) observed on 2026-12-01, run on 2026-12-27, gives 250 days, which is 35 weeks 5 days.
- **R-ADV-2** The `observed` date must be a full date. If it is absent, has only a year or month, or is after the run date, the reading is Unknown(Invalid). CQL returns an uncertain range or null for a partial date (Verified: `difference in days between @2026-12 and @2026-12-27` gave a range, not a number).
- **R-ADV-3** Beside this and the time since an event (6.2), no arithmetic exists. `+`, `-`, `*` and `/` stay reserved, including between constants.
- **R-ADV-4** The printed result shows the recorded value, its date, the run date and the advanced value, so the sum can be checked by eye.

### 5.4 Limits

- **R-LIM-1** The operators are `<`, `<=`, `>`, `>=` and `in Interval[…]`. The left side is a reading's `.quantity` or an event's `.elapsed`; the right side is a quantity literal or an interval of two. Nothing else compares quantities: no `=`, no `between`, no comparison of two readings.
- **R-LIM-2** A `define` that contains a limit contains exactly one comparison and nothing else. It is called a **limit define**. Anything else is the error `LIMIT_NOT_ALONE`. Other conditions combine limit defines by name. So every limit has a name a person chose. *(Judgement, from the owner's "every limit in a named define".)*
- **R-LIM-3** The literal's unit must convert exactly to the reading's unit, and its value to a whole number of steps. Otherwise the compiler reports `UNIT_MISMATCH`. So CQL's "unknown without an error" for mixed units (SPEC 6.3; Verified: `5 'mg' > 3 'cm'` is null) cannot be reached from a literal. A record with the wrong unit is Unknown(Invalid) under R-READ-4. This settles the first open point in SPEC 6.3.
- **R-LIM-4** These compile in CQL and are errors in PPL, because CQL's result would mislead (all Verified):
  - a bare number against a quantity: `266 >= 38 weeks` compiles and gives null;
  - an interval whose low end is above its high end: `266 days in Interval[42 weeks, 38 weeks]` gave true in the reference engine;
  - an interval with two kinds of unit: `Interval[5 days, 100 'mg']` compiles;
  - `months` and `years`: `1 month = 30 days` is false while `1 month >= 30 days` is true.
  Rejecting is allowed by R-CQL-2; giving a different result would not be.
- **R-LIM-5** Trimester and term are ordinary limit defines in each program. The engine has no built-in boundaries (STAGE-A:166). *(Judgement. SPEC 6.2 leaves out `include`, so a shared library is not possible yet; IMPROVE section 8.)*
- **R-LIM-6** A gestational age such as "37 weeks 6 days" has no literal of its own. Write `265 days`, or use an open end: `Interval[36 weeks, 38 weeks)` is GBS:13's "36 0/7 to 37 6/7" when the step is one day (Verified: 265 days is inside, 266 days is not). Printed output always shows such values as weeks and days.

### 5.5 The limit table

- **R-LIM-7** The compiled program holds one entry for each end of each limit:

| Field | Example for `"At term"` low end | High end |
|---|---|---|
| Limit define, reading | "At term", "Gestational age" | same |
| Comparison | `>=` | `<=` |
| Value and unit as written | 38 weeks | 42 weeks |
| Value in steps of the reading's unit | 266 days | 294 days |
| End included | yes | yes |
| Nearest value on the false side, nearest on the true side | 265 days, 266 days | 295 days, 294 days |
| Source position | file, line, column, end | same |

- **R-LIM-8** For each reading, the compiler also lists the **segments** its limits cut the number line into, in order. With limits at 14, 38 and 42 weeks the segments are 0–97, 98–265, 266–294, and 295 days and above. Section 8.2 and Task D both use them. Events have segments in the same way.

## 6. Time (G05)

### 6.1 The run date and record dates

- **R-TIME-1** The caller gives every run one **run date**, a full calendar date. The engine never reads the machine's clock. A run without a run date is refused; it is a caller error, not an unknown. *(Judgement; STAGE-A:158 "Time is an input".)*
- **R-TIME-2** The run date is what CQL's `Today()` returns in that run (Verified: with the engine's run time set to 2026-12-27, `Today() = @2026-12-27` is true). Authors do not write `Today()`. Only `advances daily`, `current within` and `.elapsed` use the run date, so no function is adopted. A program that counts hours (R-EVT-5) also needs the run's time of day with its offset from UTC. A run without it is refused in the same way.
- **R-TIME-3** Every record has an `observed` field: the clinical date, such as the date a specimen was collected or an age was assessed. It is `Present`, `Absent` or `Malformed`, like any field (R-REC-2). The record model says which date this is. It may also carry a time of day with its offset from UTC. The time a record was entered is never used in its place (STAGE-A:164).
- **R-TIME-4** Wherever a record is listed, its `observed` date is shown, or "no date". This applies to every evidence item and reading, whether or not it has an age limit.
- **R-TIME-5** `current within <quantity>` is an optional clause on `evidence`, `reading` and `allergy`. On an `event` it is an error, whose message points to `.elapsed` (R-EVT-1). With it, a record counts only if `observed` plus the quantity is on or after the run date (Verified in CQL: `@2026-12-01 + 30 days >= Today()` is true, `@1999-01-01 + 30 days >= Today()` is false). An older record is set aside as "too old". A record with no full date, or dated after the run date, makes the item Unknown(Invalid). The units are `hours`, `days` and `weeks`; hours follow R-AGE-1 to R-AGE-5 of the time addendum.
- **R-TIME-6** Without the clause there is no age limit. A record with no date is then used and shown as "no date". A record dated after the run date still makes the item Unknown(Invalid). *(Judgement: a later record cannot describe the patient on the run date.)*
- **R-TIME-7** `current within` is part of the contract's identity, as `settles` is.

### 6.2 Time after an event (new, 2026-12-30)

UTI:289 says "Obtain urine culture 1-2 weeks after completing antibiotic treatment", and UTI:300 repeats it after a second course. The first version could not write this.

```
event "Treatment completed"
  policy 'dated-event' version '1'
  records 'demo-model/TreatmentCourse' version '0.1'
  sources 's1'
  concept in "UTI treatment codes"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  dated by completed
  use latest
  elapsed days
  cites "UTI 289", "UTI 300"

define "A week since treatment": "Treatment completed".elapsed >= 1 week
```

- **R-EVT-1** `event "Name"` selects records as `evidence` does, but without `current within`. An event has two dates, when it happened and the record's own date, and nothing would say which one the limit uses. An author who means "not too long ago" writes a limit on `.elapsed` (R-EVT-2). It has no `established when`. It adds three required clauses: `dated by <field>`, naming the date field of the record model that says when the event happened; `use agreed`, `use latest` or `use first`; and `elapsed days` or `elapsed hours`.
- **R-EVT-2** `"Name".elapsed` is the time from the event to the run, as a quantity. It is read only in a limit define, with the operators of R-LIM-1. To CQL an event is a tuple with a Quantity named `elapsed`, so a condition on it is valid CQL (Verified 2026-12-30: `Tuple { elapsed: 14 days }.elapsed in Interval[1 week, 2 weeks]` is true).
- **R-EVT-3** `elapsed days` is CQL's `difference in days between` the two calendar dates, the same count as R-ADV-1. Two weeks after 2026-12-13 is 2026-12-27 (Verified: 14).
- **R-EVT-4** `use` has the meaning of R-READ-4, applied to the event's date. With `agreed`, two different dates are Unknown(Conflicting), kind `dates-differ`, and the provider is asked. With `latest`, a second course of treatment replaces the first, because the plan says so.
- **R-EVT-5** `elapsed hours` counts whole hours that have passed. That is CQL's `hours between`, **not** `difference in hours between`, which counts clock hours crossed and would call 17 hours 2 minutes "18" (Verified 2026-12-30: 18 against 17 for 00:59 to 18:01). It needs a date and time with an offset on the record and on the run. A record with only a date is Unknown(Invalid). This is what "membrane rupture ≥18 hours" (GBS:78) needs.
- **R-EVT-6** Every way of being unknown in R-READ-4 applies. An event dated after the run is Unknown(Invalid): it has not happened yet, or its date is wrong. No matching record is Unknown(Missing), never "it did not happen" (SPEC R-DL-5). A plan that wants to act when no event is recorded says so with `known` (IMPROVE section 5).
- **R-EVT-7** An upper limit is written only when the source makes it a real cut-off. "1-2 weeks after" says when a culture becomes due. If the author writes `<= 2 weeks`, the reminder disappears on day 15 with the culture still not done. The corpus treats a window's start as required and its end as soft (`temporal-logic-in-prism-node-pathway.txt`, section 3.3). The compiler gives the warning `LIMIT_ENDS_A_RECOMMENDATION` when an indication has an upper limit on an event. Whether the culture has been done is a separate fact.
- **R-EVT-8** Order between two events is IMPROVE section 7, which replaces the `sequence` rule of the care-plan shape.

**A result that is valid for a time.** "Valid if ≤5 weeks old" (GBS:122) needs no event: it is `current within 5 weeks` on the culture's evidence, counted from the collection date to the run date. Because each run works it out again, a culture that was good at 36 weeks stops counting on its own when labor comes 36 days later. An older one is Unknown(Inadmissible), reason "too old".

### 6.3 No age limit written

**What the owner's Q4 answer leaves open** (Judgement). G05 found evidence dated 1999 accepted as current (GAPS:97). With an optional clause, that still happens for any rule whose author, or translating agent, does not write one. The date is now visible, so the defence moves to the person reading the result. Task D should show record dates beside each patient's result. The maximum ages themselves are clinical questions (section 12).

## 7. Medications and the allergy check (G03, G07)

### 7.1 Example

UTI:171–178.

```
valueset "Nitrofurantoin products": 'trial-vs/nitrofurantoin-products' version '0'
valueset "Nitrofurantoin allergy codes": 'trial-vs/nitrofurantoin-allergy' version '0'
valueset "No known allergy codes": 'trial-vs/no-known-allergy' version '0'

allergy "Allergy to nitrofurantoin"
  policy 'allergy-list' version '1'
  records 'demo-model/AllergyRecord' version '0.1'
  sources 's1'
  substance in "Nitrofurantoin allergy codes"
  none known in "No known allergy codes"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode any, encounter any, kind 'ClinicianDocumented', 'PatientReport'

recommendation "Nitrofurantoin"
  action medication 'Nitrofurantoin'
    drug in "Nitrofurantoin products"
    dose Interval[50 'mg', 100 'mg']
    route oral
    frequency Interval[2, 4] per 1 day
    duration Interval[5 days, 7 days]
    allergy "Allergy to nitrofurantoin"
  indicated when "Has cystitis or bacteriuria"
  requires none
  excluded when "At term", "Has G6PD deficiency"
  safety 'allergy-check' version '1'
  review clinician
  cites "UTI 171-178"
```

Fosfomycin (UTI:181) is `dose 3 'g'`, `frequency once`, `duration none`.

### 7.2 The medication action

- **R-MED-1** `action medication '<display name>'` has these clauses. All are required; `none` is allowed only where the table says so.

| Clause | Form | Kind |
|---|---|---|
| `drug in` | A value set of product or ingredient codes | Structured |
| `dose` | One quantity, an interval of two, or a list of components: `500 'mg' of "Amoxicillin", 125 'mg' of "Clavulanate"` | Structured |
| `route` | One of `oral`, `intravenous`, `intramuscular` | Structured |
| `frequency` | `once`, or a whole number or interval of whole numbers, `per` a quantity of time: `2 per 1 day`, `1 per 8 hours` | Structured |
| `duration` | A quantity or interval in `days` or `weeks`, or `none` | Structured |
| `allergy` | One or more `allergy` items | Structured |
| `note` | Free text, optional | Text |

- **R-MED-2** A range is kept as written and shown as a range. The engine never picks a value inside it (owner, Q1).
- **R-MED-3** Dose units are a closed list: `'mg'`, `'g'`, `'ug'`, `'mL'`, `'[iU]'`. Both ends of an interval use the same unit, the low end is not above the high end, and every value is above zero. No unit conversion is done, so no unit library is needed. Time units in `frequency` and `duration` are `minutes`, `hours`, `days`, `weeks`.
- **R-MED-4** A combination strength is a component list, never a CQL ratio. `500 'mg' : 125 'mg'` is valid CQL (Verified) but means a ratio, which is not what "500/125 mg" means; using it would break SPEC section 2 (looks like CQL, must mean CQL).
- **R-MED-5** Conditions never read an action's fields. A condition such as "use if culture shows sensitivity" (UTI:183) belongs in `requires`, not in `note`.
- **R-MED-6** Every structured field is part of the result and of the recommendation's identity. A case file can state it (R-CASE-V3). A dose changed from 100 to 1000 is therefore a changed result, not only changed text (GAPS:80).
- **R-MED-7** Two regimens joined by "or" (UTI:186) are two recommendations that share their conditions by name.

**What this does not check** (Judgement). Nothing judges whether a dose is sensible. That needs reference drug data, which PPL does not have. A wrong dose is caught only by a case that states the expected dose, or by the reviewer.

### 7.3 The allergy check

- **R-ALG-1** A recommendation whose action is `medication` must name `safety 'allergy-check' version '1'`, or an `undecided` safety item. Anything else is the error `MEDICATION_WITHOUT_ALLERGY_CHECK` (owner, Q2).
- **R-ALG-2** Under that policy the action's `allergy` clause is required and cannot be `none`.
- **R-ALG-3** `allergy "Name"` selects records as `evidence` does, with `substance in` a value set in place of `concept in`, and a required `none known in` value set. Its result is fixed by the policy; the author writes no `established when`:

| Admitted, current records | Result |
|---|---|
| At least one active record whose substance is in the value set | Established |
| None of those, and a record whose code is in `none known in` | Refuted |
| Neither, coverage complete | Unknown(Missing) |
| Both kinds | Unknown(Conflicting) |
| A matching record with an unreadable substance or status | Unknown(Invalid) |
| Incomplete coverage, failed source, rejected item | Unknown(InsufficientEvidence), a gap |

  An allergy list that has entries but does not mention the drug is Unknown(Missing), not "no". Absence is never "no" (R-DL-5). Whether such a list should count as "no" is in section 12.
- **R-ALG-4** The engine treats each named allergy item as one more exclusion, after the author's own:

| Allergy item | Disposition | Reason | Safety status |
|---|---|---|---|
| Established | `Withheld` | `ALLERGY_RECORDED` | `AllergyFound` |
| Refuted | Decided by the other conditions | | `AllergyChecked` |
| Unknown, and it matters (R-FIX-5) | `Unresolved` | `ALLERGY_NOT_CHECKED`, with the causes | `AllergyNotChecked` |
| The recommendation is already `NotApplicable`, or `Withheld` by another exclusion | Unchanged | | `NotEvaluated` |

  So a medication is never `Proposed` unless every allergy item is Refuted (owner, Q3). The disposition names are today's (`libs/pathway-language/src/recommendation.ts:37`, Verified).
- **R-ALG-5** Every medication result states what was checked: "Allergy only. Interactions, duplicate treatment, dose and organ function were not checked."
- **R-ALG-6** An `allergy` item may have `ask` and `settles`, with R-FIX-1's rules. **Unreadable records, both branches:**
  - If the owner decides an answer **may** settle an unreadable record: `settles` may list `invalid`. The clinician's answer then replaces the unreadable allergy record for this check, and the record stays visible as "settled by provider answer".
  - If the owner decides it **may not**: `invalid` in an allergy item's `settles` is a compile error. The medication stays `Unresolved` until the record is corrected at its source.
  Neither is assumed. Nothing else in this design depends on the choice.
- **R-ALG-7** `allergy` items may not be read in a `define`. *(Judgement: one way to use them, so the check cannot be weakened by an author's condition. Plans that choose a drug by allergy, such as GBS, need this lifted; section 10.)*

## 8. Effect on the foundation

Approved with this design on 2026-12-30. SPEC section 15 points here.

**When (changed 2026-12-30).** The first version put all of this after phase 7. The owner agreed on 2026-12-30 to lift "No medications, doses, numbers, units or dates" in three steps, because a plan with no numbers cannot say most of what a care plan says: of 63 plan lines tried in the design research, 22 needed time or a quantity, and 19 of those could not be written.

1. **Now, in the cards not yet built.** P3.1 gives every record an `observed` date, and defines the date and quantity types that a later record model can use. Otherwise the record types are built once without them and again with them.
2. **With the parser (P1.4 to P1.8, on hold today).** `reading`, `event`, limits and `current within`. They stay refused with "not available yet" until the engine part exists.
3. **After phase 6.** The engine part of readings and events, then medications and the allergy check.

Phases 1 to 5 still change no result: no program that compiles today contains any of these forms.

### 8.1 Extensions needed

| # | Foundation text | Proposed extension |
|---|---|---|
| 1 | SPEC R-CQL-3: `.value` is the only read, and is Boolean | Add `.quantity` for readings only (R-READ-3) and `.elapsed` for events only (R-EVT-2). `.value` is unchanged |
| 2 | Ledger, SPEC 6.2 | Section 9 of this document |
| 3 | SPEC 6.2 rejects `null`; SPEC 6.3 names two open points | Mixed units: compile error, or Unknown(Invalid) for a record (R-LIM-3). Dropped duplicates: not reached, because nothing counts or queries |
| 4 | SPEC R-ID-2: no numbers in identities | Keep it. A quantity is encoded as a map of two texts: the value as exact decimal text in the normal form of R-REC-2, and the unit. A date is text `YYYY-MM-DD`. A limit is encoded in the reading's unit, so `38 weeks` and `266 days` are one identity. New scheme names, per R-ID-4 |
| 5 | SPEC R-REC-2: closed list of malformed kinds | Add record field types Quantity, Date, and Date with time and offset. A bad one is `Malformed` with kind `text`, `number` or `structure`; no new kind |
| 6 | SPEC R-FIX-2, method | Section 8.2, and IMPROVE section 6 for facts that are not known |
| 7 | SPEC R-FIX-3, set-aside reasons | Add "too old", "no longer advancing" and "not the latest". Show the `observed` date on every listed record |
| 8 | Actions and safety policies, SPEC 5.1 | Add `action medication` and `'allergy-check' version '1'` |
| 9 | Case files, SPEC 4.4 | Section 8.3 |
| 10 | `admit`, SPEC 5.1, and R-LANG-6 | Add `episode any`, for records that belong to the patient, not to one pregnancy |
| 11 | SPEC R-UND-5, undecided types | Add `Quantity` (an undecided limit value) and `Reading`, `Event`, `Allergy` (a whole statement), so a limit the source does not give can be marked undecided |
| 12 | R-LANG-1, R-LANG-12 | New first words `reading`, `event` and `allergy`; new clause words. None starts a CQL statement |
| 13 | Plan `README.md:40`: "No medications, doses, numbers, units or dates" | Reword to the three steps above. This work's **first slice replaces the reserved-form tests of card P1.6** (`phases-1-7.md:39-42`) for quantities, dates and intervals with tests of the adopted forms. `Count` stays reserved |
| 14 | SPEC R-FIX-4, kinds of disagreement | Add `values-differ` and `dates-differ`, for readings and events. The three existing kinds are unchanged |

### 8.2 Rules that can never work

SPEC R-FIX-2 tries every true/false mix of evidence items as if they were independent. Two limits on one reading are not: `>= 38 weeks` and `< 14 weeks` cannot both be true.

- **R-ANA-1** For each reading and each event, try one value from each segment (R-LIM-8) in place of a separate true/false for each limit. Limit defines on one reading are then always consistent with each other. Unknown need not be tried, except for a fact named by a `known` statement (IMPROVE R-KNOWN-6).
- **R-ANA-2** `ANALYSIS_LIMIT` counts total combinations, with the same ceiling as 20 yes/no items.
- **R-ANA-3** A limit define that is true in no segment, or in every segment, gives `CONDITION_CONSTANT`.

Without this the check still gives no false error, but it would miss a rule that requires two limits that exclude each other. In a throwaway model, one value per segment agreed with trying every single day on 2,000 random rules, while treating each limit as its own yes/no fact missed 164 rules that can never apply (Verified 2026-12-30, check C6 of [`language-improvements-check.mjs`](../records/pathway-language/foundation/language-improvements-check.mjs)).

### 8.3 Case files

```
case "One day before term"
  program UtiTreatment version '0.1.0'
  subject 'p1' episode 'e1' encounter 'n1'
  snapshot 'snap-1'
  today @2026-12-27
  record Tuple { source: 's1', localId: 'ga1', revision: '1', observed: @2026-12-27, quantity: 265 days }
  expect reading "Gestational age" 265 days
  expect define "At term" false
  expect recommendation "Nitrofurantoin" Unresolved
```

(Shortened. `Unresolved` here because this patient has no allergy record.)

- **R-CASE-V1** `today @YYYY-MM-DD` fixes the run date. It is required when the program has a reading, an event or any `current within`, and is never defaulted. A program that counts hours needs `now @YYYY-MM-DDThh:mm:ss.000+hh:mm` instead.
- **R-CASE-V2** A record's quantity is a CQL quantity literal and its date a CQL date literal (Verified: `Tuple { observed: @2026-12-27, quantity: 265 days }` compiles in CQL, and its fields compare as expected). A value may be given on the run date, or on an earlier date to exercise advancing. `malformed '…'` works as in R-CASE-1.
- **R-CASE-V3** New expectations: `expect reading "Name" <quantity>` or `Unknown because <cause>`; `expect event "Name" elapsed <quantity>`, likewise; `expect define "Name" true|false|unknown`; and, after a recommendation, `with dose …`, `with frequency …`, `with duration …`.

## 9. CQL ledger extension

Baseline as SPEC 6: CQL 1.5.3. R-CQL-1, R-CQL-2 and R-CQL-4 apply to every adopted row.

| CQL feature | Was | Now | Reason |
|---|---|---|---|
| Quantity literal with `days`, `weeks`, `hours`, `minutes` | Reserved | Adopt | Limits, ages, durations |
| Quantity literal with a UCUM unit from R-MED-3 or R-READ-2 | Reserved | Adopt, in action fields and records | Doses |
| `<`, `<=`, `>`, `>=` | Not adopted | Adopt only between a reading or an event and a quantity literal | R-LIM-1 |
| `Interval[a, b]` with `[`, `]`, `(`, `)` and `in` | Reserved | Adopt with literal ends of one unit, low not above high | Ranges |
| Date literal `@YYYY-MM-DD` | Reserved | Adopt in case files only, with the date-and-time form for `now` and `observed` | R-CASE-V2 |
| `Today()`, `Now()` | Left out | Still left out. The run date is CQL's `Today()` by definition (R-TIME-2) | No author need |
| `+`, `-`, `*`, `/`, `difference in … between` | Reserved | Still reserved. `advances daily` and `elapsed days` are defined by `difference in days between`, and `elapsed hours` by `hours between`, and are tested against them | Owner, Q5; R-EVT-3, R-EVT-5 |
| A bare number compared with a quantity | Valid CQL, gives null | Reject | R-LIM-4 |
| `months`, `years` | Reserved | Reject | R-LIM-4 |
| Ratio `a : b` | Reserved | Still reserved | R-MED-4 |
| `=` and `between` on quantities, comparing two readings, Time literals, other interval operators, `Count` | Reserved | Still reserved | No need in UTI treatment |

## 10. Checked against two other care plans

UTI treatment needed every feature above. This table shows what GBS and chronic hypertension add. **Supported** = written with this design. **Later** = fits without redesign. **Out** = needs something this design excludes.

| Feature | Source | Verdict | Reason |
|---|---|---|---|
| Window "36 0/7 to 37 6/7 weeks" | GBS:13 | Supported | `Interval[36 weeks, 38 weeks)` (R-LIM-6) |
| Result "valid if ≤5 weeks old" | GBS:122 | Supported | `current within 5 weeks`, if `observed` is the collection date |
| "every 4 hours", "every 8 hours" | GBS:26, :34 | Supported | `1 per 4 hours` |
| "5 million units" | GBS:25 | Supported | `5000000 '[iU]'` |
| Drug chosen by allergy severity | GBS:31–41 | Later | Needs a `reaction in` clause on `allergy`, and R-ALG-7 lifted so a condition can read the item |
| "20 mg/kg … maximum 2 g" | GBS:41 | Out now; later without redesign | Needs a weight reading, multiplication and a cap. The owner's Q5 allows no arithmetic. CQL can do the sum (Verified: `20 'mg/kg' * 70 'kg'` is `1400 'mg'`), and `dose` could later accept a per-weight quantity and a `maximum` |
| Loading dose, then maintenance "until delivery" | GBS:25–26 | Out | Needs phases and an end event (G20) |
| "≥4 hours … before delivery" | GBS:45 | Later | The time between two events, neither of them the run. Events now exist; a length between two of them does not |
| "Membrane rupture ≥18 hours" | GBS:78 | Supported (2026-12-30) | `elapsed hours` |
| "urine culture 1-2 weeks after completing antibiotic treatment", again after a second course | UTI:289, :300 | Supported (2026-12-30) | `event` with `use latest` |
| "Within 7-10 days postpartum", "6 weeks postpartum" | CHTN:421, :423 | Supported (2026-12-30) | `event "Delivery"`, `elapsed days` |
| Aspirin "81 mg … between 12-28 weeks" | CHTN:122 | Supported | Dose, and `Interval[12 weeks, 28 weeks]`. "Continued until delivery" is out |
| A drug class "contraindicated in second and third trimesters" | CHTN:198 | Supported for a proposal | `excluded when` a trimester define. Warning about a drug the patient already takes needs a medication-list record model: Later |
| "Maximum dose: 2,400 mg/day" | CHTN:152 | Later | An optional `maximum … per …` clause |
| "Increase by 100-200 mg increments every 2-3 days" | CHTN:151 | Out | Treatment change (G20) |
| "Maximum cumulative dose: 300 mg" | CHTN:225 | Out | Needs a running total of doses given |
| "≥140/90 mmHg" | CHTN:142 | Supported (2026-12-30) | Two readings with `use latest` and `value systolic`, `value diastolic` (R-READ-8) |
| "two occasions at least 4 hours apart" | CHTN:14 | Out | Counting (G18). The time of day is no longer the obstacle |
| "diagnosed before 20 weeks" | CHTN:14 | Out | Gestational age at a past event. A reading gives the value on the run date only (STAGE-A:166 separates the two) |

Judgement: nothing in either plan needs a redesign of readings, limits or the medication action. The largest pieces the first version lacked, events and "take the latest", are now in. The largest still missing are counting, a value at a past event, and changes to a treatment already under way.

## 11. For Task D

Task D decides how patients around a limit are chosen and shown. This is what it can rely on.

1. **Finding every limit.** The limit table (R-LIM-7) gives, for each end of each limit: its define, reading, comparison, value and unit as written, value in steps, whether the end is included, and source position. No limit exists outside it, because a quantity can be compared only in a limit define (R-LIM-1, R-LIM-2). Limits inside `note` or other free text are not limits to the engine.
2. **Smallest step.** Each reading declares it (R-READ-2). For gestational age it is one day. "Just below 38 weeks" is exactly 265 days, and the table states that value.
3. **Ranges.** "38-42 weeks" is `Interval[38 weeks, 42 weeks]`. Both ends are limits, each with its own entry and its own included flag. `[` and `]` include the end; `(` and `)` exclude it. The segments (R-LIM-8) give one patient group per stretch between limits.
4. **Patients in case files.** `today @YYYY-MM-DD` fixes the run date. A record gives `observed: @…` and `quantity: 265 days` (R-CASE-V1, V2). The simplest boundary patient is observed on the run date. Weeks-and-days is a display form only (R-LIM-6).
5. **Missing, unreadable, conflicting.** Unknown(Missing), Unknown(Invalid), Unknown(Conflicting) (R-READ-4). The limit define is then unknown with the same causes, and a recommendation it matters to is `Unresolved`. Never yes or no.
6. **Doses and durations.** Structured: drug, dose, route, frequency, duration, allergy items. Text: display name and `note` (R-MED-1).
7. **Plain-English readings.** One fixed reading per construct. Task D owns the surrounding screen wording.

| Construct | Reading |
|---|---|
| `R.quantity >= 38 weeks` | "R is 38 weeks 0 days or more" |
| `R.quantity < 14 weeks` | "R is less than 14 weeks 0 days" |
| `R.quantity in Interval[38 weeks, 42 weeks]` | "R is from 38 weeks 0 days to 42 weeks 0 days, both included" |
| `Interval[36 weeks, 38 weeks)` | "from 36 weeks 0 days up to, but not including, 38 weeks 0 days" |
| `advances daily while "P"` | "R is counted forward one day for each day since it was recorded, as long as P" |
| `use latest` | "Only the most recent measurement counts" |
| `use agreed` | "All records must agree. If they do not, the provider is asked" |
| `E.elapsed >= 1 week` | "7 days or more since E" |
| `E.elapsed >= 18 hours` | "18 full hours or more since E" |
| `current within 14 days` | "Only records from the last 14 days count" |
| No `current within` | "Records of any age count" |
| `dose Interval[50 'mg', 100 'mg']` | "50 to 100 mg each dose" |
| `frequency Interval[2, 4] per 1 day` | "2 to 4 times a day" |
| `frequency 1 per 8 hours` | "every 8 hours" |
| `frequency once`, `duration none` | "one dose only" |
| `duration Interval[5 days, 7 days]` | "for 5 to 7 days" |
| `allergy "A"` on a medication | "Not offered if A is recorded. Not offered until A has been checked" |

## 12. Clinical questions for a clinician

None is settled here. Each can be written as an `undecided` item until answered.

1. Does "38 weeks" mean from 38 weeks 0 days? Is 42 weeks 0 days inside "38-42 weeks" (UTI:176, :205)?
2. What applies after 42 weeks? The source stops there.
3. What applies from 28 to 37 weeks for nitrofurantoin and TMP-SMX (GAPS:68)?
4. Second trimester: "only if no alternatives" (UTI:178) against "all standard agents acceptable" (UTI:199).
5. Where do the trimesters begin and end, in weeks and days? The source does not say.
6. How old may a gestational-age record be and still be advanced? Which dating record wins when two disagree?
7. How old may a G6PD result or an allergy record be?
8. Which recorded allergies exclude each UTI drug? The treatment section names none (GAPS:72). Does a penicillin allergy exclude cephalexin?
9. Is an allergy list with entries, none of them this drug, enough to treat the patient as not allergic (R-ALG-3)?
10. Does a recorded intolerance, as distinct from an allergy, exclude a drug?
11. Is a range such as "250-500 mg" a free choice for the prescriber, or does the source intend a rule for choosing (UTI:166)?
12. TMP-SMX has no dose in this section (GAPS:69). What is it?
13. Should SPEC's R-FIX-4 rule be confirmed for allergy records before any clinical use, as SPEC section 13 asks for evidence generally?
14. For each reading and event: does the plan mean the latest record, the first, or must all agree?
15. Is "1-2 weeks after" (UTI:289) a due date with a soft end, as R-EVT-7 assumes, or is a culture after two weeks no longer useful?
16. Two gestational ages that differ by a day or two are put to the provider like any other difference. Is a small difference one the plan should tolerate, and how small?

## 13. What could not be verified

- CQL was run with compiler 5.9.0 and `cql-execution` 3.3.2, not against the 1.5.3 grammar commit the foundation will pin. Results for the adopted forms should be rerun there.
- The compiler was given a unit checker that accepts any unit text. So which UCUM units are valid, and what an invalid unit does, is **not verified**. With the invalid unit `'frobs'` the engine threw an error.
- The result for a low-above-high interval and for `months` came from one engine. The CQL specification text was not consulted, so whether another engine agrees is **Reported** at best.
- How `Today()` treats time zones was not tested. R-TIME-1 avoids the question by taking a date from the caller.
- No PPL code was run. No test in section 15 exists yet.
- The check script is not in the repository. It can be rebuilt from the expressions quoted in this document.

## 14. Risks and open points

| Risk or open point | Response |
|---|---|
| Stale evidence still passes when no age limit is written (section 6) | Dates are always shown. The owner may revisit Q4 after the first clinician review |
| An advancing reading has no end; gestational age keeps growing after delivery | Closed on 2026-12-30 by the required `while` (R-ADV-0) |
| The author picks `use latest` where `agreed` was meant, and a real disagreement is never raised | The clinician's view states the choice in words beside every reading and event (section 11). It cannot be caught by a rule. Since 2026-12-30 the compiler lists every such item, and a clinician confirms each one before publication (R-DIS-14) |
| A record in another unit, such as °F, is unreadable to PPL | The service around PPL converts, and must round the same way every time. Not designed. Open |
| A sensible-looking but wrong dose | Only cases and review catch it (7.2) |
| Most medications are `Unresolved` for patients with no explicit allergy statement | Intended by Q3. `ask … settles missing` lets a clinician answer. Clinical question 9 may change it |
| PPL drifts from CQL | R-CQL-4 tests at every boundary value (V1) |
| Two regimens as two recommendations may read as two proposals | Task D groups them; preference order is G15 |
| The reading's record policy `'single-quantity' version '1'` and allergy policy `'allergy-list' version '1'` are new contracts | Each needs its own contract text before it is built |

## 15. Acceptance tests

| ID | Test | Requirement |
|---|---|---|
| V1 | For each of `<`, `<=`, `>`, `>=` and each interval form, PPL and the official CQL engine agree at the limit, one step below and one step above, and on unknown | R-CQL-4, R-LIM-1 |
| V2 | A bare number, a low-above-high interval, a mixed-unit interval, `months`, a ratio, `+` and `Today()` each give their named error and position | R-LIM-4, section 9 |
| V3 | A limit outside a limit define, and two comparisons in one define, are errors | R-LIM-2 |
| V4 | The limit table for the UTI program lists every limit with the values in R-LIM-7; `38 weeks` and `266 days` give one identity | R-LIM-7, 8.1 row 4 |
| V5 | Each row of R-READ-4 gives its cause; none gives true or false | R-READ-4 |
| V6 | Advancing: 224 days on 2026-12-01 run on 2026-12-27 gives 250 days; a missing, partial or future date gives Unknown(Invalid) | R-ADV-1, R-ADV-2 |
| V7 | A run with no run date is refused. Two runs with the same inputs and run date give the same result on different days | R-TIME-1 |
| V8 | With `current within 14 days`, a record of 14 days counts and one of 15 is set aside as "too old"; without the clause a 1999 record counts and its date is printed | R-TIME-4 to R-TIME-6 |
| V9 | A medication with `'nonclinical-no-safety-checks'`, or with no `allergy` clause, does not compile | R-ALG-1, R-ALG-2 |
| V10 | Each row of R-ALG-3 and R-ALG-4. No input gives `Proposed` unless every allergy item is Refuted | R-ALG-3, R-ALG-4 |
| V11 | Each planted mistake of GAPS:74–81 that touches a dose, a duration or the 38-week limit changes a stated result for at least one case | R-MED-6, GAPS:191 |
| V12 | A rule requiring two limits that exclude each other gives `RECOMMENDATION_NEVER_PROPOSED`; a limit true in every segment gives `CONDITION_CONSTANT` | R-ANA-1, R-ANA-3 |
| V13 | 300 shuffles of declarations and records give identical results, including readings | R-DL-4 |
| V14 | Every supplied record of a reading or allergy item appears exactly once, with its date | R-READ-5, R-TIME-4 |
| V15 | UTI lines 161–210 written with this design give the 45 expected results with gestational age and medications as data | GAPS:191 |
| V16 | `use latest`: the latest value wins; two different values at the same latest time are Conflicting and raise a question; a record with no usable date makes the reading unknown and is never skipped; an unreadable latest record never falls back to an older one | R-READ-4 |
| V17 | Systolic and diastolic readings always come from one record, including when one field is unreadable | R-READ-8 |
| V18 | `while` true, false and unknown; leaving `while` out is an error | R-ADV-0 |
| V19 | `elapsed days` and `elapsed hours` agree with the official CQL engine one unit below, at and above each limit, across a clock change and with different offsets | R-EVT-3, R-EVT-5 |
| V20 | An event after the run, with no date, with two dates under `agreed`, and with no record each give their cause; none reads as "did not happen" | R-EVT-4, R-EVT-6 |
| V21 | A culture collected 35 days before the run counts under `current within 5 weeks`; at 36 days it is "too old" | R-TIME-5 |
| V22 | `current within` on an event is an error, and the message names `.elapsed` | R-TIME-5, R-EVT-1 |

For each, also undo the change and confirm the test fails.

## 16. Changes on 2026-12-30

| Change | Where | Why |
|---|---|---|
| Scheduled in three steps instead of after phase 7 | Section 8 | Owner, 2026-12-30 |
| `event` and `.elapsed`, in days and hours | 6.2 | "1-2 weeks after treatment" could not be written. Widens Q5; owner, 2026-12-30 |
| `use agreed`, `latest` or `first`, required | R-READ-4, R-EVT-4 | Blood pressure and repeated treatment need it. Author-written, never an engine rule. Owner, 2026-12-30 |
| Differing readings and dates are always put to the provider | R-READ-9, R-EVT-4 | Owner, 2026-12-29 |
| `advances daily` needs `while` | R-ADV-0 | Closes the open risk after delivery |
| Two numbers of one measurement | R-READ-8 | Blood pressure |
| References to SPEC line numbers replaced by rule names and sections | Throughout | The lines had moved |

Changed on 2026-12-31, approved by the owner that day (SPEC section 14):

| Change | Where | Why |
|---|---|---|
| No `current within` on an `event` | R-TIME-5, R-EVT-1 | The approved documents disagreed, and an event has two dates |
| The allergy example states its encounter | 7.1 | `admit` always states all three parts (SPEC R-LANG-6) |
