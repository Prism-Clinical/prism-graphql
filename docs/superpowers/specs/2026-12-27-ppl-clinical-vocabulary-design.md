# PPL clinical vocabulary: medications, gestational age, time and allergy checks

Date: 2026-12-27. Status: **draft. Not approved. Nothing here is built.** This work comes after the text foundation ([`2026-12-24-ppl-text-cql-foundation-design.md`](2026-12-24-ppl-text-cql-foundation-design.md), called SPEC below) and adds nothing to it. It closes gaps G03, G04, G05 and G07 of the [gap analysis](../records/pathway-language/gap-analysis/README.md) (GAPS).

Labels: **Verified** (run on 2026-12-27, or read in the cited file), **Reported** (stated elsewhere, not confirmed here), **Judgement** (a design call the owner can change). CQL results marked Verified were run with the compiler `@cqframework/cql` 5.9.0 and the engine `cql-execution` 3.3.2, with the run date set to 2026-12-27. Section 13 lists what could not be checked.

All examples are synthetic. Every number in an example is copied from the care plan text or invented to show syntax. **Nothing here is clinical advice, and no clinical question is settled here.** Section 12 lists them for a clinician.

Short names for sources, all under `docs/superpowers/records/pathway-language/corpus/`: **UTI** = `UTI_Pregnancy_Care_Pathway.txt`, **GBS** = `GBS-Pregnancy-Care-Plan.docx.txt`, **CHTN** = `Chronic_Hypertension_Pregnancy_Care_Pathway.txt`. **STAGE-A** = `docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md`.

## 1. Summary

1. **Readings.** A new statement, `reading`, gives a number with a unit, such as gestational age, with the same reasons for unknown that `evidence` gives a yes or no.
2. **Limits.** A condition compares a reading with a CQL quantity, such as `>= 38 weeks`. Each limit lives alone in a named `define`, and the compiled program lists every limit.
3. **Time.** Every run is given its date by the caller. Every record shows its date. A rule may state a maximum record age. Gestational age is moved forward by whole days to the run date; this is the only calculation.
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
| Q5 | May PPL calculate? | One calculation only: gestational age advanced by whole days to the run date. No other arithmetic |

Not objected to by the owner, so still the author's Judgement: the run date is supplied by the caller for each run (R-TIME-1), and trimester and term are named `define`s in each program (R-LIM-5).

Still the owner's, and assumed neither way here: confirming SPEC section 14, and whether a provider answer may settle an unreadable record (SPEC:502). Section 7.3 writes both branches.

## 3. Scope

**In.** What UTI lines 161–210 need: gestational-age limits, a run date, record dates and ages, medication proposals with ranges, and an allergy check.

**Out**, each with its reason in section 10: any arithmetic except the one above; counting; time of day; events such as delivery; repeating schedules; stopping, switching or titrating a treatment; preference order between drugs (G15); checks other than allergy, such as interactions or dose plausibility; lab values; shared libraries.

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
| C. Built-in clinical words, such as `gestational age at least 38 weeks` | Shortest text. Not CQL (SPEC:37, :276), and trimester would become an engine constant, which STAGE-A:166 forbids | Rejected |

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
  advances daily
  current within 14 days
  cites "UTI 176"

define "At term": "Gestational age".quantity in Interval[38 weeks, 42 weeks]
define "First trimester": "Gestational age".quantity < 14 weeks
```

`14 days` and `14 weeks` are placeholders. The source gives neither a maximum record age nor a trimester boundary (section 12).

### 5.2 The `reading` statement

- **R-READ-1** `reading "Name"` takes the clauses of `evidence` that select records (`policy`, `records`, `sources`, `concept in`, `corrections`, `admit`, optional `ask`), and has no `established when` or `refuted when`. It adds `unit … step …` (required), `advances daily` (optional) and `current within` (optional, section 6).
- **R-READ-2** `unit U step S` fixes the unit the reading is held in and its smallest step. For gestational age: `unit days step 1 day`. A record's value must convert exactly to a whole number of steps. The conversions allowed are days and weeks, written as CQL calendar words or as UCUM `'d'` and `'wk'`; CQL treats these as equal (Verified: `1 'wk' = 1 week` is true, `266 'd' >= 38 weeks` is true).
- **R-READ-3** A reading is read as `"Name".quantity`, only inside a limit `define` (R-LIM-2). This sits beside `.value`, which stays Boolean and stays the only way to read `evidence`.
- **R-READ-4** A reading has a value only if every admitted current record, after any advancing, gives the same value. Otherwise:

| Situation | Result |
|---|---|
| No record matches, coverage complete | Unknown(Missing) |
| Records give different values | Unknown(Conflicting) |
| Value absent, not a number, negative, wrong unit, or not a whole number of steps | Unknown(Invalid) |
| Records exist but none is admitted, or all are older than `current within` | Unknown(Inadmissible) |
| Incomplete coverage, a failed source or a rejected item | Unknown(InsufficientEvidence), a gap, as today |

  No record is preferred because it is newer. That follows the foundation's rule against precedence (SPEC:336). *(Judgement. "Take the latest" is needed for readings that do not advance, such as weight, and is left out; section 10.)*
- **R-READ-5** Every supplied record appears exactly once as used, contributed to unknown, or set aside, as R-FIX-3 requires for evidence. New set-aside reason: "too old".
- **R-READ-6** A comparison with an unknown reading is unknown and carries the reading's causes. CQL gives null for the same input (Verified: `(null as Quantity) >= 38 weeks` is null), so the truth value agrees and PPL adds the reasons.
- **R-READ-7** `ask` on a reading asks for a quantity in the reading's unit. `settles` works as in R-FIX-1. Whether it may list `invalid` is the owner's open decision.

### 5.3 The one calculation

- **R-ADV-1** `advances daily` means: value at the run date = recorded value + the number of calendar days from the record's `observed` date to the run date. This is CQL's `difference in days between` on two dates. Example (Verified): a record of 224 days (32 weeks) observed on 2026-12-01, run on 2026-12-27, gives 250 days, which is 35 weeks 5 days.
- **R-ADV-2** The `observed` date must be a full date. If it is absent, has only a year or month, or is after the run date, the reading is Unknown(Invalid). CQL returns an uncertain range or null for a partial date (Verified: `difference in days between @2026-12 and @2026-12-27` gave a range, not a number).
- **R-ADV-3** No other arithmetic exists. `+`, `-`, `*` and `/` stay reserved, including between constants.
- **R-ADV-4** The printed result shows the recorded value, its date, the run date and the advanced value, so the sum can be checked by eye.

Open point: the engine has no notion of a pregnancy ending. An advancing reading keeps advancing past delivery unless the episode stops admitting its records. See section 14.

### 5.4 Limits

- **R-LIM-1** The operators are `<`, `<=`, `>`, `>=` and `in Interval[…]`. The left side is a reading's `.quantity`; the right side is a quantity literal or an interval of two. Nothing else compares quantities: no `=`, no `between`, no comparison of two readings.
- **R-LIM-2** A `define` that contains a limit contains exactly one comparison and nothing else. It is called a **limit define**. Other conditions combine limit defines by name. So every limit has a name a person chose. *(Judgement, from the owner's "every limit in a named define".)*
- **R-LIM-3** The literal's unit must convert exactly to the reading's unit, and its value to a whole number of steps. Otherwise the compiler reports `UNIT_MISMATCH`. So CQL's "unknown without an error" for mixed units (SPEC:276; Verified: `5 'mg' > 3 'cm'` is null) cannot be reached from a literal. A record with the wrong unit is Unknown(Invalid) under R-READ-4. This settles the first open point in SPEC 6.3.
- **R-LIM-4** These compile in CQL and are errors in PPL, because CQL's result would mislead (all Verified):
  - a bare number against a quantity: `266 >= 38 weeks` compiles and gives null;
  - an interval whose low end is above its high end: `266 days in Interval[42 weeks, 38 weeks]` gave true in the reference engine;
  - an interval with two kinds of unit: `Interval[5 days, 100 'mg']` compiles;
  - `months` and `years`: `1 month = 30 days` is false while `1 month >= 30 days` is true.
  Rejecting is allowed by R-CQL-2; giving a different result would not be.
- **R-LIM-5** Trimester and term are ordinary limit defines in each program. The engine has no built-in boundaries (STAGE-A:166). *(Judgement. SPEC:271 leaves out `include`, so a shared library is not possible yet.)*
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

- **R-LIM-8** For each reading, the compiler also lists the **segments** its limits cut the number line into, in order. With limits at 14, 38 and 42 weeks the segments are 0–97, 98–265, 266–294, and 295 days and above. Section 8.2 and Task D both use them.

## 6. Time and record dates (G05)

- **R-TIME-1** The caller gives every run one **run date**, a full calendar date. The engine never reads the machine's clock. A run without a run date is refused; it is a caller error, not an unknown. *(Judgement; STAGE-A:158 "Time is an input".)*
- **R-TIME-2** The run date is what CQL's `Today()` returns in that run (Verified: with the engine's run time set to 2026-12-27, `Today() = @2026-12-27` is true). Authors do not write `Today()`. Only `advances daily` and `current within` use the run date, so no function is adopted.
- **R-TIME-3** Every record has an `observed` field: the clinical date, such as the date a specimen was collected or an age was assessed. It is `Present`, `Absent` or `Malformed`, like any field (R-REC-2). The record model says which date this is. The time a record was entered is never used in its place (STAGE-A:164).
- **R-TIME-4** Wherever a record is listed, its `observed` date is shown, or "no date". This applies to every evidence item and reading, whether or not it has an age limit.
- **R-TIME-5** `current within <quantity>` is an optional clause on `evidence`, `reading` and `allergy`. With it, a record counts only if `observed` plus the quantity is on or after the run date (Verified in CQL: `@2026-12-01 + 30 days >= Today()` is true, `@1999-01-01 + 30 days >= Today()` is false). An older record is set aside as "too old". A record with no full date, or dated after the run date, makes the item Unknown(Invalid). The units are `days` and `weeks`.
- **R-TIME-6** Without the clause there is no age limit. A record with no date is then used and shown as "no date". A record dated after the run date still makes the item Unknown(Invalid). *(Judgement: a later record cannot describe the patient on the run date.)*
- **R-TIME-7** `current within` is part of the contract's identity, as `settles` is.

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
  admit episode any, kind 'ClinicianDocumented', 'PatientReport'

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
- **R-MED-4** A combination strength is a component list, never a CQL ratio. `500 'mg' : 125 'mg'` is valid CQL (Verified) but means a ratio, which is not what "500/125 mg" means; using it would break SPEC:37.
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

This work is scheduled after the foundation's phase 7. It edits neither SPEC nor the plan. Each row is a **proposal** for the owner.

### 8.1 Extensions needed

| # | Foundation text | Proposed extension |
|---|---|---|
| 1 | R-CQL-3, SPEC:255: `.value` is the only read, and is Boolean | Add `.quantity` for readings only (R-READ-3). `.value` is unchanged |
| 2 | Ledger, SPEC:265–272 | Section 9 of this document |
| 3 | SPEC:268 rejects `null`; SPEC:276 names two open points | Mixed units: compile error, or Unknown(Invalid) for a record (R-LIM-3). Dropped duplicates: not reached, because nothing counts or queries |
| 4 | R-ID-2, SPEC:99: no numbers in identities | Keep it. A quantity is encoded as a map of two texts: the value as exact decimal text in the normal form of R-REC-2, and the unit. A date is text `YYYY-MM-DD`. A limit is encoded in the reading's unit, so `38 weeks` and `266 days` are one identity. New scheme names, per R-ID-4 |
| 5 | R-REC-2, SPEC:90: closed list of malformed kinds | Add record field types Quantity and Date. A bad one is `Malformed` with kind `text`, `number` or `structure`; no new kind |
| 6 | R-FIX-2 method, SPEC:353 | Section 8.2 |
| 7 | R-FIX-3 set-aside reasons, SPEC:361 | Add "too old". Show the `observed` date on every listed record |
| 8 | Actions and safety policies, SPEC:190, :194 | Add `action medication` and `'allergy-check' version '1'` |
| 9 | Case files, SPEC:105–126 | Section 8.3 |
| 10 | `admit`, SPEC:167, and R-LANG-6 | Add `episode any`, for records that belong to the patient, not to one pregnancy |
| 11 | R-UND-5 undecided types, SPEC:233 | Add `Quantity` (an undecided limit value) and `Reading`, `Allergy` (a whole statement), so a limit the source does not give can be marked undecided |
| 12 | R-LANG-1, R-LANG-12 | New first words `reading` and `allergy`; new clause words. None starts a CQL statement |
| 13 | Plan `README.md:40`: "No medications, doses, numbers, units or dates" | Applies to the foundation only. This work's **first slice replaces the reserved-form tests of card P1.6** (`phases-1-7.md:39-42`) for quantities, dates and intervals with tests of the adopted forms. `Count` stays reserved |

### 8.2 Rules that can never work

SPEC:353 tries every true/false mix of evidence items as if they were independent. Two limits on one reading are not: `>= 38 weeks` and `< 14 weeks` cannot both be true.

- **R-ANA-1** For each reading, try one value from each segment (R-LIM-8) in place of a separate true/false for each limit. Limit defines on one reading are then always consistent with each other. Unknown still need not be tried, as today.
- **R-ANA-2** `ANALYSIS_LIMIT` counts total combinations, with the same ceiling as 20 yes/no items.
- **R-ANA-3** A limit define that is true in no segment, or in every segment, gives `CONDITION_CONSTANT`.

Without this the check still gives no false error, but it would miss a rule that requires two limits that exclude each other.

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

- **R-CASE-V1** `today @YYYY-MM-DD` fixes the run date. It is required when the program has a reading or any `current within`, and is never defaulted.
- **R-CASE-V2** A record's quantity is a CQL quantity literal and its date a CQL date literal (Verified: `Tuple { observed: @2026-12-27, quantity: 265 days }` compiles in CQL, and its fields compare as expected). A value may be given on the run date, or on an earlier date to exercise advancing. `malformed '…'` works as in R-CASE-1.
- **R-CASE-V3** New expectations: `expect reading "Name" <quantity>` or `Unknown because <cause>`; `expect define "Name" true|false|unknown`; and, after a recommendation, `with dose …`, `with frequency …`, `with duration …`.

## 9. CQL ledger extension

Baseline as SPEC 6: CQL 1.5.3. R-CQL-1, R-CQL-2 and R-CQL-4 apply to every adopted row.

| CQL feature | Was | Now | Reason |
|---|---|---|---|
| Quantity literal with `days`, `weeks`, `hours`, `minutes` | Reserved | Adopt | Limits, ages, durations |
| Quantity literal with a UCUM unit from R-MED-3 or R-READ-2 | Reserved | Adopt, in action fields and records | Doses |
| `<`, `<=`, `>`, `>=` | Not adopted | Adopt only between a reading and a quantity literal | R-LIM-1 |
| `Interval[a, b]` with `[`, `]`, `(`, `)` and `in` | Reserved | Adopt with literal ends of one unit, low not above high | Ranges |
| Date literal `@YYYY-MM-DD` | Reserved | Adopt in case files only | R-CASE-V2 |
| `Today()`, `Now()` | Left out | Still left out. The run date is CQL's `Today()` by definition (R-TIME-2) | No author need |
| `+`, `-`, `*`, `/`, `difference in … between` | Reserved | Still reserved. `advances daily` is defined by `difference in days between` and tested against it | Owner, Q5 |
| A bare number compared with a quantity | Valid CQL, gives null | Reject | R-LIM-4 |
| `months`, `years` | Reserved | Reject | R-LIM-4 |
| Ratio `a : b` | Reserved | Still reserved | R-MED-4 |
| `=` and `between` on quantities, comparing two readings, DateTime and Time literals, other interval operators, `Count` | Reserved | Still reserved | No need in UTI treatment |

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
| "≥4 hours … before delivery" | GBS:45 | Out | Needs time of day and events |
| Aspirin "81 mg … between 12-28 weeks" | CHTN:122 | Supported | Dose, and `Interval[12 weeks, 28 weeks]`. "Continued until delivery" is out |
| A drug class "contraindicated in second and third trimesters" | CHTN:198 | Supported for a proposal | `excluded when` a trimester define. Warning about a drug the patient already takes needs a medication-list record model: Later |
| "Maximum dose: 2,400 mg/day" | CHTN:152 | Later | An optional `maximum … per …` clause |
| "Increase by 100-200 mg increments every 2-3 days" | CHTN:151 | Out | Treatment change (G20) |
| "Maximum cumulative dose: 300 mg" | CHTN:225 | Out | Needs a running total of doses given |
| "≥140/90 mmHg" | CHTN:142 | Later | Two readings. Needs "take the latest" and a way to pair the two numbers of one measurement |
| "two occasions at least 4 hours apart" | CHTN:14 | Out | Counting (G18) and time of day |
| "diagnosed before 20 weeks" | CHTN:14 | Out | Gestational age at a past event. A reading gives the value on the run date only (STAGE-A:166 separates the two) |

Judgement: nothing in either plan needs a redesign of readings, limits or the medication action. The largest missing pieces are events and "take the latest".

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
| `advances daily` | "R is counted forward one day for each day since it was recorded" |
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
13. Should SPEC's R-FIX-4 rule be confirmed for allergy records before any clinical use, as SPEC:507 asks for evidence generally?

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
| An advancing reading has no end; gestational age keeps growing after delivery | Needs an episode end, which the engine lacks. Until then the calling service must stop supplying the record. Open |
| A sensible-looking but wrong dose | Only cases and review catch it (7.2) |
| Most medications are `Unresolved` for patients with no explicit allergy statement | Intended by Q3. `ask … settles missing` lets a clinician answer. Clinical question 9 may change it |
| Records with different values are always Conflicting, even when one is clearly newer | "Take the latest" is deferred with the readings that need it |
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

For each, also undo the change and confirm the test fails.
