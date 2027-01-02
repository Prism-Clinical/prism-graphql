# The road to the UTI treatment section: one list of small cards

This list merges the card lists of three reviews of 2027-01-02: [numbers](https://claude.ai/artifact/AA6fD3b5bt9xU11Cw19Tpd), [dates](https://claude.ai/artifact/WpW83t3LmSVvviYZqY3fwB) and [medications](https://claude.ai/artifact/654LVBrvpNGFH88jr9q31A). Where they overlapped, one card is left. It follows the order the owner agreed on 2027-01-02, and starts after the trial cards P6.31 to P6.35. What that trial showed is in [trial-result.md](trial-result.md). On 2027-01-02 the owner chose to keep working that way, with two changes: each card is also tested together with the cards that will use it, and a fresh review of the joined branch follows every five cards. What each session is told is in [roles.md](roles.md).

Each card has one behavior, about a page of text and at most five source files. Only the first five and a few later ones have their full text here, because the text of a later card depends on what the earlier ones turn out to be. Whoever plans the next cards writes them from the line in this list and the design it rests on.

- **First version of the UTI section:** P6.36 to P6.59, P6.116, P6.123 to P6.125, P6.127 and P6.128. It can offer a drug, and every result says that allergies were not checked. It can't be published.
- **Finished UTI section:** P6.60 to P6.64, and P6.123. It is finished only when the default allergy check works in it.
- **Later:** P6.65 to P6.126, without P6.116 and P6.123 to P6.125. P6.127 and P6.128 aren't among them. None of these is needed for the section.

"Safety none because" blocks publication from its own card (P6.54) on, until a clinician has confirmed it. So no step of this road makes a plan publishable without an allergy check.

## The owner's choices

| Choice | State | Cards |
|---|---|---|
| Alternatives are a "pick one" that an author declares, and the provider can always pick none | Approved 2027-01-02 | P6.74 |
| A plan works out gestational age from the pregnancy timeframe it names, by default. An author can turn that off | Approved 2027-01-02, if it is the industry standard. ACOG Committee Opinion 700 sets the age from the due date, so it is. The owner confirmed the [defaults for the careful cases](age-from-a-timeframe.md) on 2027-01-02, after a second review had changed them | P6.88, P6.89, P6.110 to P6.113 |
| A lab value is an exact number or a range, such as ">100,000". A plan acts on a range only if every number in it gives the same answer. Otherwise the provider is asked. Authors see the effect on each limit | Approved 2027-01-02. Rules R-RNG-1 to R-RNG-12 in the [design](../../specs/2027-01-02-ppl-number-ranges-design.md) | P6.73, P6.100 to P6.107 |

No card up to P6.64 depends on any of the three. The section needs no measured number except gestational age. Urine culture counts belong to the diagnosis section.

## First version

Lanes: **N** numbers and dates, **M** medications, **A** allergy check, **U** the section. **G** marks a card that changes `Ppl.g4`. File names are under `libs/pathway-language/src/`, and for cards without a full text they are an estimate.

| Card | What it does | Needs | Files | Lane |
|---|---|---|---|---|
| [P6.36](P6.36.md) | Made-up record types for a measurement, a date and an allergy | nothing | `record/models`, `types`, `build`, `index` | N |
| [P6.37](P6.37.md) | Which value a reading gives | 31, P6.7b part 1 | new `reading/choose` | N |
| [P6.38](P6.38.md) | A `reading` becomes a contract | 31, 32, 36 | new `text/lower-reading`, `text/lower-selection`; `text/lower-evidence`, `compile/types`; `record/build`, `index` and the library's `README.md` for the typed builder (below) | N |
| [P6.39](P6.39.md) | The parser reads `drug in`, `frequency` and `duration` | 35 | grammar, `text/tree`, `rules`, `names`, `build-tree` | M, G |
| [P6.40](P6.40.md) | What an allergy list says about one drug | nothing | new `select/allergy` | A |
| [P6.41](P6.41.md) | A limit becomes whole numbers, with its errors at the word | 32, 38 | new `text/lower-limit`; `text/diagnostic`, `compile/types`, the library's `README.md`, `reading/limit` (a comment) | N |
| [P6.124](P6.124.md) | Two small repairs of P6.37: a month or a year can replace a record too, and a conflict on every day is named | 37 | `reading/choose` | N |
| [P6.42](P6.42.md) | A patient's records give the value of a reading, its cause or a gap. Also mends the kind `Measured` | 36, 37, 38, 124, 127 | new `reading/evaluate`; `s3/assertion-kind`, `bound`, `s6/gaps` | N |
| [P6.125](P6.125.md) | Every record of a reading is accounted for, before the first run with one | 42 | `account` | N |
| [P6.43](P6.43.md) | Readings and limits stand in the compiled program, and it is still refused. An author gets every error inside them | 41 | `text/lower-declarations`, `text/compile`, `compile/types`; a few lines in `compile/markers`, `matters`, `text/analyze`, `execute/execute`, `case/run` | N |
| [P6.44](P6.44.md) | A plan with a reading and a limit runs. A preview still refuses it | 43, 125 | `execute/raw`, `execute/execute`, `execute/types`; a few lines in `execute/from-records`, `need`, `case/run`, `text/compile` | N |
| P6.128 | A provider's answer is worked into a plan that also has a reading. Today `reevaluateAssessmentTransition` takes no run date, so from P6.44 on it refuses such a plan. It gets the run date of the case, and hands it to both runs and to `queryNeed`, as `validateAssessmentResponse` does | 44 | `assessment`, `assessment-reevaluation`, `try/try-assess` | N |
| P6.45 | The same in a preview, where other parts are still undecided. It takes `notYet` of P6.43 out, and the cause of an unknown reading stands beside an undecided item as that of evidence does | 44 | `execute/raw` | N |
| P6.46 | The result shows the value, its date, its unit and the reason. In `try-ppl` the chain of a result names its readings and their records, and no longer says `evidence: none` | 44 | `execute/`, `try/` | N |
| P6.47 | A recorded value grows by one day each day (`advances daily`) | 33, 44 | `reading/evaluate`, `text/lower-reading`, `compile/types` | N |
| P6.48 | The result shows that sum: recorded value, days added, value today | 46, 47 | `execute/`, `try/` | N |
| [P6.49](P6.49.md) | The parser reads a dose in parts, such as 500 mg of one drug and 125 mg of another | 39 | grammar, `text/tree`, `rules`, `names` | M, G |
| [P6.50](P6.50.md) | The dose, the route, how often and how long may each be `undecided` | 49 | grammar, `text/tree`, `rules`, `names`, `undecided` | M, G |
| P6.51 | A medication stands in the compiled program and its identity with every field, and is still refused | 43, 49, 50 | `text/lower-declarations`, `compile/types`, `identity`, `text/analyze` | M |
| P6.52 | "Same action" compares every field of a medication | 49 | `text/lower-routes` | M |
| P6.53 | The parser reads `safety none because '<reason>'`, and case files keep their word `because` | 50 | grammar, `text/tree`, `rules`, `build-tree` | A, G |
| P6.54 | It compiles and blocks publication. A program with a medication is still refused | 51, 53 | `text/lower-declarations`, `compile/types`, `publication` | A |
| P6.55 | The result has a place for every field of a medication, as written | 44, 51 | `execute/`, `recommendation` | M |
| P6.56 | **The first drug is offered**, and the result says that the plan does not check allergies for it, with the author's reason | 54, 55 | `recommendation`, `execute/raw`, `text/not-available`, `try/` | M |
| P6.57 | A case states the expected drug, dose, route, frequency and duration | 53, 55 | grammar, `case/` | M, G |
| P6.58 | A case states the value of a reading, and `38 weeks` in a case is read as a length of time | 44, 57 | grammar, `case/` | N, G |
| **P6.59** | **The UTI treatment section, first version**, with made-up patients | 45, 47, 52, 56, 57, 58, 116, 128 | a program and its cases only | U |
| [P6.116](P6.116.md) | A "no" about one code is not a "no" about the whole list. Today "no kidney infection" makes "any urinary infection" a no, which can hide a real infection. By default the fact is now not known, under policy version '1'. Agreed by the coordinator on 2027-01-02 | the disagreement follow-up (e9f16d1d) | `s6/base`, `account`, `select/reasons` | U |

The section writes `policy 'explicit-assertion' version '1'` on every item, because version '0' keeps the old "no". It doesn't need P6.117 and P6.118, but is better with them: after P6.116 a plain "no" about a list of several codes comes from the provider's answer to a question about that list. Without P6.118, its made-up patients deny each code.

P6.46 and P6.48 make results easier to read. The section can be written without them, but a reviewer needs them to judge it.

**What these cards must settle**, found when the five trial cards joined:

- **P6.42, P6.125 and P6.41** have their full text, which now holds what stood here about them. If P6.100 joins before P6.42, a range is unreadable in `reading/evaluate` until P6.73.
- **The question about a reading that disagrees** (R-READ-9). P6.42 says `certain` or `possible`, and the kind is always `values-differ`. P6.69 asks the provider about both, also beside `Invalid`. That is the default. A plan can say otherwise (P6.24).
- **Whoever first uses `forEveryDate` for `evidence`** (P6.7b part 2) leaves out the records that are certainly replaced before any day is tried, as P6.37 does. Otherwise one undated record beside hundreds of dated ones is slow: 600 took 2.8 seconds.
- **P6.38 refuses every unit that would make `recordSteps` throw.** The parser already refuses `hours` and other words. Left for P6.38 are a step of zero and a step in another unit, such as `unit days step 1 'h'` or `unit days step 1 'mg'`. The parser accepts all of these today, and `recordSteps` and `limitInSteps` then stop with an error that isn't for the author. P6.38 reports each at the step.
- **P6.38 also gives made-up records a typed builder,** because it is the first card after P6.36 and P6.42, P6.47, P6.63 and P6.65 need one. `buildEpicRecord` refuses a `MadeUpRecord` in the type check, though it works when run. Add `buildMadeUpRecord = (given: MadeUpRecord): MadeUpRecord => record(given) as MadeUpRecord` beside it in `record/build.ts`, and export it from `index.ts`. Don't widen `EpicRecord`, for the reason written above `MadeUpRecord`. In `made-up-types.test.ts`, build one record of each type with it and without a cast. Also hold, with `@ts-expect-error`, that the type check refuses a `DemoMeasurement` whose `value` is text, one with no `value`, a `DemoDate` whose `target` is a quantity, and a `DemoAllergy` with only one of its two statuses. Planted mistake: `DemoMeasurementFields.value` as `Field<string>`; the type check must fail. The same change corrects two texts: the comment above `buildRecord`, and the row for `src/record/` in the library's `README.md`, which still says "the demo type and five Epic types".
- **A field named `value` is written in quotes in a criterion:** `established when "value" = 'x'`. Without quotes it is a syntax error that says so. The same holds for `epic/Measurement`. No card is needed. The UTI section doesn't test that field: its gestational age comes from a `reading`, which finds the one quantity of the type by itself (R-READ-8). A comparison with a number, such as `"value" >= 5 'mg'`, is not read in `evidence`, and belongs in a limit on a `reading` (P6.41).
- **P6.47 turns days into steps.** P6.33 works in days and a reading in steps, and they are equal only when the step is one day. P6.47 asks `advancedTo` for the days that were added (recorded value 0), multiplies them by the steps in one day, and adds the result to the recorded steps. If a day is not a whole number of steps, as with `unit weeks step 1 week`, `advances daily` is an error for the author at that clause. Tests: a step of 1 day, of 0.5 day and of 1 week. One test is the example the trial's last review found: 32 weeks recorded on 1 December, run on 27 December, limit "at least 38 weeks". In steps of one day the value is 250 days, 35 weeks 5 days, and the answer is no. In steps of one week the plan is refused, and never gives 58 weeks. P6.65 (`reaches`) does the same: `reachingOn` and `reachingOnRun` count in days too, so with a step of 7 days "38 weeks" is 38 steps but 266 days. P6.65 has the same example with a due date of 26 January: 250 days on 27 December, and no.
- **P6.65 refuses what `reaches` can't mean** (R-DUE-1). The parser accepts `reaches 5 'mg' on dueDate`, `reaches 40.5 weeks`, and `reaches` in a reading held in weeks. Each is an error at its place: the unit must be days or weeks, the length must be a whole number of days, and the reading must be held in days. P6.127 already lets a reading with `reaches` name a type without a number, such as `DemoDate`.
- **P6.65 refuses a record whose `observed` date is after the run** (R-DUE-3). `reachingOnRun` isn't given that date. `chosenValue` of P6.37 makes such a record `Invalid` under every `use`, so P6.65 passes each record's date on to it, and has a test with a due date written down after the run.
- **P6.123 fills the status step for records that don't count.** P6.40 knows only `active` and `refuted`. So an active entry entered in error would stop the drug if it is listed, and would clear it if it says "none known". The `status` step in `select/steps.ts` passes every record today. P6.123 makes it set aside each record with one of the `setAside` words of its type (`record/models.ts`), with the reasons `enteredInError` and `cancelled` that stand in `select/reasons.ts`. A status that is missing or can't be read sets nothing aside. `DemoAllergy` gets the word `entered-in-error` for `verificationStatus` and the same rule as `epic/Allergy`, so that P6.63 can test it with a whole plan. P6.7m needs the Epic service and P6.8, and keeps the other half: results that are not final.
- **P6.63 runs that step before it asks P6.40.** Its tests, each with a whole plan and the accounting: a listed entry entered in error doesn't stop the drug; "none known" entered in error doesn't clear it; and an unreadable entry beside two "none known" leaves the check `Invalid`, and never clear. No test of P6.40 would notice if that entry were ignored.
- **P6.76 must not go past an allergy that is on file for this very drug.** Without that, `goes on when invalid` offers the drug beside an active, listed entry whose verification status can't be read, and `goes on when missing` offers it beside a listed, confirmed entry without a clinical status. An author who writes these words thinks of a list that is empty or can't be read. Proposed default: as long as an entry for the drug is in doubt, the causes of R-FLEX-11 don't cover it, and the drug stays undecided. A plan that wants to go on even then says so with a cause word of its own, as `undisclosed` is for withheld records (R-FLEX-26). This narrows R-FLEX-11, so Wyeth is asked before P6.76 is built. R-ALG-3 and P6.40 stay as they are.
- **P6.47 also settles what `advancedTo` leaves open.** The order is: `recordSteps` first, so a negative recorded value is already `Invalid`; then the growing of each record; then `chosenValue`, because `agreed` compares the values after growing (R-READ-4). `chosenValue` refuses a record from later on the run date, which `advancedTo` counts. All four reasons of `advancedTo` become `Invalid` (R-ADV-2), and the result keeps the reason. It adds the test that P6.33 lacks: a record before the run date whose UTC hour is 13 or later.

- **P6.51 and P6.52 compare a dose by its exact number.** `50` and `50.0` are the same dose, in the identity of the program and in the search for the same action, as the places of a measured value are in no identity. The unit is compared character for character. The result shows the dose as the author wrote it (P6.55). Test: `50 'mg'` and `50.0 'mg'` have one identity, `50 'mg'` and `50 'g'` two, and two recommendations that differ only in `50` and `50.0` are the same action.
- **P6.51 and `undecided`.** An undecided item named in a medication stands in the compiled medication as the item, and counts as used. It is part of the identity of the program, as other items are. In P6.52, two clauses left to the same item are the same, and an item is never the same as a value.
- **P6.52 and a dose in parts.** Two recommendations whose parts differ only in their order are the same action. Proposed, for P6.52 to try: compare the parts as a set. The result shows them in the order written.
- **P6.51 counts a value set named in a medication as used.** The warnings in `text/analyze.ts` skip everything under `action` (`NOT_NAMES`), so a value set that only `drug in` names gets "is not used". P6.51 lets them see the names in a medication, those of a dose in parts included, and still not its texts: a note or a drug name that spells the name of a declaration is not a use. Test both. The warnings are not connected until P6.8, so nothing shows this today.
- **Every card that adds a word to the language, from P6.49 on,** also adds it to `NEW_WORDS` in `text/parse.ts`, with a test that an old name such as `not note` is answered with "put it in quotes". P6.114 does it for the words of P6.35 and P6.39.

For every example writer: when a comparison of two `bigint` values fails and Jest runs several workers, the name of the failing test isn't shown. Compare them as text, or run that file with `-i`.

## Finishing it

| Card | What it does | Needs | Files | Lane |
|---|---|---|---|---|
| P6.60 | The parser reads the `allergy` statement, and its line in a medication | 58 | grammar, `text/tree`, `evidence`, `rules`, `names` | A, G |
| [P6.61](P6.61.md) | `admit episode any`, admission only. It is the first part of P6.7i. With `ask` it stays refused | nothing | `s3/episode`, `text/lower-evidence`, `lower-selection`, `compile/legacy-rules`; types and words in three more | A |
| P6.62 | An `allergy` becomes a contract, with `safety 'allergy-check' version '1'` | 36, 38, 60, 61 | new `text/lower-allergy`; `text/lower-declarations`, `compile/types` | A |
| [P6.123](P6.123.md) | A record that its type says to set aside, such as one entered in error, is set aside before anything reads it (below). It is the first half of the status step of P6.7m | 36, 40 | `select/steps`, `record/models` | A |
| [P6.127](P6.127.md) | What the reviews of P6.38 and P6.123 left: one clear error for a wrong field of a reading, and a caller of the selection steps can't forget the status | 38, 123 | `text/lower-reading`, `select/steps`, `record/models` (a comment) | N |
| P6.63 | The check runs: an allergy stops the drug, and an unknown one leaves it undecided | 40, 56, 62, 127 | `execute/`, `recommendation`, `need` | A |
| **P6.64** | **The UTI section gets its allergy check.** `safety none because` goes out, and the section is finished | 59, 63 | the program and its cases only | U |

## Who works side by side

- **At once, as soon as the trial branch is frozen:** P6.36, P6.37, P6.39 and P6.40. They share no file. Their base is the newest `feat/ppl-uti-base`. The examples of these four and of P6.116 were tried on it at 69f79bfc. P6.38 follows as soon as P6.36 has joined. At about three builds at a time, leave P6.40 for the first free place, because nothing waits for it before P6.63.
- **P6.37 needs P6.7b part 1.** On 2027-01-02 neither `feat/ppl-trial` nor `feat/ppl-phase6-next` holds `feat/ppl-every-date` (38ea6fef). Join it before P6.37 starts.
- **The grammar has one holder at a time,** in this order: 35, 39, 49, 50, 53, 57, 58, 60, and then P6.74. Some "Needs" above are there only for this order: 50 after 49, 53 after 50, 57 after 53, 58 after 57, and 60 after 58.
- **The compiled program has one holder at a time:** 38, 41, 43, 51, 54, 62. They all change `compile/types.ts`, and 47 does too. 51 needs 43 only for this reason.
- **The running of a program has one holder at a time:** 44, 45, 46, 48, 55, 56, 63. 55 needs 44 only for this reason.
- P6.52 and P6.61 share files with few others and fill a free place.
- **The longest chain,** if each card waits only for these: 36, 38, 41, 43, 51, 55, 57, 58, 59. Start it first. To finish the section, 60, 62, 63 and 64 follow.

## Later

| Card | What it does | Needs |
|---|---|---|
| P6.65 | A value worked out from a date in a record, such as a due date (`reaches`) | 34, 44 |
| P6.66 | Warning: a growing value with nothing that keeps an old pregnancy's record out | 47 |
| P6.67 | Warning: an upper limit in weeks that leaves out the days of that week | 41 |
| P6.68 | The provider is asked about an allergy | 63, P6.6, P6.7 |
| P6.69 | The provider is asked about a reading | 44, P6.6, P6.7 |
| P6.70 | The provider can answer with a due date or an age | 65, 69 |
| P6.71 | `current within`, in days and weeks | 44 |
| P6.72 | `current within`, in hours | 71 |
| P6.73 | **Approved.** Ranges count when a plan with a reading runs, and the result shows the sign and the reason (R-RNG-5, 7, 9, 12). It puts the lowest number a reading can have in one exported constant beside `recordSteps`, which then uses it to refuse a negative value, and gives the same one to `rangeMeets`. Test: change that constant in a copy, and the refusal and the comparison both change | 44, 100, 101, 104 |
| P6.74 | **Approved.** An author declares recommendations as alternatives. Results show one "pick one" group, and the provider can pick none. Whether to group and in what order is the plan's choice. Changes the grammar | 56, 60 |
| P6.75 | The reviewer's list holds every medication as the author wrote it, with its note | 51 |
| P6.76 | `goes on when`: a plan goes on past an allergy that is not known, and says so. Waits for Wyeth's answer about an entry for the drug that is in doubt (above) | 63 |
| P6.77 | Other rules can read the allergy check, for example to offer a second drug | 63 |
| P6.78 | Advice against a drug | 56 |
| P6.79 | `as written '<text>'` for dose, frequency and duration | 51 |
| P6.80 | A range after `per`, such as every 8 to 12 hours | 39 |
| P6.81 | The strength of a recommendation in the source's own words | nothing |
| P6.82 | The table that shows a reviewer the nearest value on each side of a limit. A nearest value below the lowest number a reading can have, such as -1 day for `>= 0 days`, doesn't exist: the table says "no value", and never prints it. It takes that number from where P6.73 puts it, or puts it there if it comes first. It also lists the stretches between the limits of one reading (R-LIM-8), which no other card owns | 41 |
| P6.83 to P6.85 | The start of a named timeframe, with `settles` for the date that decides; its end; and a start that is missing | P6.7n |
| P6.86, P6.87 | `during current` and `during` an earlier timeframe | 83 to 85 |
| P6.88 | **Approved.** The age from the plan's [named timeframe](age-from-a-timeframe.md): `days of`. An old or ended timeframe gives none | 44, 112 |
| P6.89 | **Approved.** A start that differs from the one the clinic chose is shown, and a written-down age can be a start | 88 |
| P6.90 | An age at an event, which also counts back (R-AT-2). `advancedTo` can't count back, so it needs a function of its own | 65 |
| P6.91 | The date on which a result next changes | 47 |
| P6.92 | Blood pressure: two numbers from one record | 44 |
| P6.93 | Clearer errors for numbers and units | 41 |
| P6.94 | A helpful error for "37 6/7 weeks" | 41 |
| P6.95 | Warning: two limits that exclude each other | 41 |
| P6.96 | A limit that is `undecided` | 43 |
| P6.97 | Months and years in `current within` | 71 |
| P6.98 | Choosing a drug by the reaction (P6.20) | 77 |
| P6.99 | The allergy check tried on a stored Epic record | 63, the Epic service |
| [P6.100](P6.100.md) | A record can hold a range, such as "more than 100,000" | 36 |
| [P6.101](P6.101.md) | A range against a limit: yes, no or not known | 31, 32, 100 |
| [P6.102](P6.102.md) | A case file can write a range. Changes the grammar | 35, 100 |
| [P6.103](P6.103.md) | What each sign gives at each end of a limit | 101 |
| [P6.104](P6.104.md) | Values that fit together, such as ">100,000" and "120,000" | 100 |
| P6.105 | The provider is asked by default when a range is not exact enough, only where the answer could change a result | 69, 73, P6.11 |
| P6.106 | The plan's own choice for one reading: the provider settles every range, or nothing is asked (R-RNG-8). Its words need a design first | 105 |
| P6.107 | An author sees what each sign gives, in the limit table, before any patient is run. It uses the same lowest number as P6.73 | 73, 82, 103 |
| [P6.108](P6.108.md) | The number of calendar days since an event | `docs/ppl-time-since-event` |
| P6.109 | **Approved 2027-01-02.** `missing time`: a plan says whether the provider is asked for a time of day that the chart lacks. By default the provider is asked where it matters (TIME R-AGE-6 to R-AGE-8 on `docs/ppl-time-since-event`). Changes the grammar. Probably several cards once it is written: reading the clause, trying every time of the day, and the provider's answer | P6.7d, P6.7e, and the cards that run a limit in hours (72, and events, which have no card yet) |
| P6.110 | **Approved.** The author's note on a start, such as "from the last period only", shown only when the named records are not on file | 88 |
| P6.111 | **Approved.** Nothing was chosen and the starts differ: each is tried at every limit, the difference is shown, and the provider is asked only where it changes the answer | 69, 89, P6.11 |
| P6.112 | **Approved.** `current while`: a plan says how it knows that a timeframe isn't going on now. Comes before P6.88 | 83 to 86 |
| P6.113 | The days of a timeframe at a past event, such as the age at a delivery. The plan says from which start it counts | 84, 88, 90 |
| P6.114 | Clear errors for a medication. A character that a reader can't see is refused in a dose unit and named as that, also U+200B, which is accepted today. `dose 100 mg` is told to quote the unit. The message for `lab test`, `imaging` and `procedure` no longer says that education is the only action. An old unquoted name such as `note` is told to use quotes. One test says that the first of two `dose` clauses is kept. Changes `text/parse` and `text/rules`, not the grammar | 39 |
| P6.115 | The case writer puts quotes around a library's name, and any other name it writes bare, when it is a word of the language. It takes the words from the grammar, and not from a second list. Changes `case/write` | nothing |
| [P6.117](P6.117.md) | Two warnings: the provider's answer won't count, because `'s-assess'` is not among the sources; and under version '0' one "no" speaks for the whole list | nothing |
| P6.118 | A question about a fact with several codes. Its text is `2027-01-02-ppl-builder-language-card.md` on `docs/ppl-submit-and-test` (261c2a4f), with the three remarks below. Wanted before slice B5 of the builder | 116 |
| P6.119 | The plan's choice that one "no" is enough for a list, or that one code stands for the whole list, such as a code for "any infection". Its words need a design first. Until then a plan can use version '0', or a list with that one code | 116 |
| P6.122 | An uncertain "no" about one code no longer leaves a sure "yes" about another code undecided. Also: a record that says `Indeterminate` and stands in a possible disagreement is listed as set aside today, though the question shows it. It should be "contributed to unknown", as in a certain disagreement. The same with the uncertain record itself in a plan that names `Affirmed` under neither word: "yes to A, no to B, and an uncertain yes to B" shows all three in the question and lists the two yes records as set aside *(run on 24f692ff)*. One rule mends both: whatever record the question names has contributed. `account` takes it from the records of the cause `Conflicting`, and `s6/materiality` can stay | 116 |
| [P6.126](P6.126.md) | A printed cause names its records, so a partial "no" can be told from another uncertain record. Small, for a free place | 116 |
| [P6.120](P6.120.md) | The parser reads `allows negative` on a reading, and a limit below zero. Changes the grammar | the grammar, 60 |
| [P6.121](P6.120.md) | A reading may be negative if the plan says so, such as a bone density score of -2.5. By default a negative value stays unreadable | 73, 120 |

**P6.118 and P6.116 fit together like this:**

- The answer to a question about a list speaks for the whole list. So a "no" counts as if every code had been denied, and it disagrees with a yes about any code in the list. The "no" to another question, about one of the codes, speaks for that code only.
- After a "no" about one code, the question about the list is asked only if the plan writes `settles missing, indeterminate`. With `missing` alone the result says what is not settled, and nobody is asked. P6.118 tests both, and P6.59 writes both words.
- A "yes" to the list beside a chart record that denies one code is not a disagreement. The card's row "a chart record and an answer that differ" means a "no" to the list beside a yes, or two records that say yes and no about the same code.
- The warning that the card asks for is in P6.117, so that it needn't wait for the rest.

P6.114 and P6.115 are small repairs from the review of P6.35, and fill any free place. P6.114 also gives `case dose` in a case file back its advice to use quotes, and adds the missing test with a non-breaking space in a unit. It and every card that adds a word change `text/parse.ts`, which the first step of the care plan builder (B1) changes too. So they start after B1 has joined, or expect a small merge. P6.114 is best done before P6.59, so that the first author of the section gets clear errors, and P6.115 before P6.57, which changes the same folder.

P6.100 to P6.104 have their full text, because the numbers review wrote them. P6.101, P6.102 and P6.104 can run side by side after P6.100. P6.102 takes the grammar only when no card of the UTI section is waiting for it. P6.100 must not hold up P6.38 to P6.44.

If a drug can be offered but its alternatives are shown as separate recommendations, a provider may read them as "give all of these". So P6.74 is the first of these to take, right after P6.64. Until then the section should say beside its alternatives that one is enough, in the plan's own text.

**Need a design first, so they have no number:** conversions written in a plan; a birth date and an age in years; how far two due dates may differ; counting; comparing with an earlier result; the laboratory's own normal range; percentages; drugs given together; drugs the patient already takes; "as needed" and a maximum dose. Time since an event has [its own review](https://claude.ai/artifact/S2ZKW9qdajq4cNFXEwSBBB). Its design text is mended on `docs/ppl-time-since-event`, and only P6.108 and P6.109 are on this list so far. The UTI treatment section needs none of these.

## What was found while trying the first cards

They were tried on 2027-01-02 in a throwaway copy of `feat/ppl-every-date` (38ea6fef). The examples in P6.36, P6.37 and P6.40 came out as written, and so did most of P6.38. For P6.39 the grammar was tried, and not the checks that come after it. None of it is kept, so it can't steer a builder. The full test suite was not run.

1. **A measured record can't get through selection today.** `s3/assertion-kind.ts` knows only the kinds of the first made-up type, so a record of kind `Measured` would count as unreadable. P6.42 mends it.
2. **`38 weeks` in a case file is read as a unit named "weeks"**, and not as a length of time. Until P6.58, tests write `'d'` or `'wk'`.
3. **The UTI section runs only as a preview,** because it holds undecided items. So readings and medications must work in `execute/raw.ts` too (P6.45, and the same for a medication in P6.56).
4. **Two designs disagree about "same action".** R-SHAPE-25 compares only the kind and the code. R-MED-7 makes 500/125 and 875/125 two recommendations, which needs every field. P6.52 compares every field. The text of R-SHAPE-25 must be changed with it.

## Points that rest on a review, and not yet on an approved rule

- A range after `per` (P6.80). `undecided` for the dose, the route, how often and how long (P6.50) rests on R-UND-1, which lets it stand wherever a typed value may.
- Comparing every field for "same action" (P6.52).
- In P6.40: a recorded active allergy stops the drug also when part of the list could not be read, or when the entry has no verification status. "None known" counts only when it is active, its verification status is on file and isn't `refuted`, and the whole list was read. Each takes the cautious side where the rules are silent. They are defaults, and a plan can write its own lines (R-FLEX-10).

## What this replaces

| Older card | Now |
|---|---|
| P6.7k, readings | 36 to 38, 42 to 46, 69 |
| P6.7l, limits | 41, 43, 44, 82 |
| P6.21, medications | 35, 39, 49 to 52, 55 to 57, 75, 78 to 80 |
| P6.22, allergy check | 40, 53, 54, 56, 60, 62, 63, 123, 68, 76, 77, 98, 99 |
| P6.7i, earlier episodes | 61 takes the admission part. The rest stays |
| P6.7j, `current within` | 71, 72, 97 |
| P6.7o, start and end of a timeframe | 83 to 85 |
| P6.7p, `during` | 86, 87 |

P6.21 and P6.22 wait for P6.8 and for the Epic service in their old text. Nothing up to P6.64 does. Before a real record type can be used, these are still needed: P6.6, P6.7, P6.7b part 2, P6.7c, P6.7g, P6.7h, the rest of P6.7i, P6.7m without the part that P6.123 takes, and P6.8. Two later Epic cards need a small change before they are built: P3.1e must turn a result with one of the four signs into a range (the design above), and P3.1f must check whether a clinic's Epic sends a recorded gestational age.
