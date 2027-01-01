# Contained modules: time, numbers, Epic records and record selection

Written 2026-12-31 on branch `docs/ppl-module-cards`, from `chore/ppl-file-cleanup` at `9025742f`. No code and no spec was changed. The plan gained four cards and marked lines, listed in section 2.

Each claim below is marked **Verified** (I read or ran it), **Reported** (another document says so) or **Judgement** (my view).

## 1. What the owner decided

The owner asked what should be put into contained modules, and named the worry that time logic would be written in many places. **Verified:** the worry was justified. Three approved cards each read date text (P3.1, P3.1a, P3.3). Two places turn a time into a clinic date (P3.1a, and the run's "today"). The slices that count days have no cards yet, so each would have brought its own counting.

Decided by the owner on 2026-12-31:

1. Time is one module in two parts. Part A does arithmetic on a date and a UTC time; it knows no time zone rules and reads no clock. Part B is the only code that knows time zone rules, and the engine may not call it. A test fails if date logic appears anywhere else.
2. Both parts live in the language package, so that the services and the screens use the one implementation that the engine counts with.
3. Three more concerns get one home each: exact numbers, reading Epic records, and choosing which records count.
4. One plan run uses one time zone.
5. The four cards, and the changes they need in existing cards, go into the plan.

Not given a module, because each is already contained or a module would add ceremony without preventing a real problem (**Judgement**, accepted by the owner): codes and code systems, unknown and disagreeing values, units, and error messages.

## 2. What is in the plan now

Lines are marked [MC] in [`phases-1-7`](../../../plans/2026-12-24-ppl-foundation/phases-1-7.md).

| Card | Change |
|---|---|
| P3.0a Time module | New. Parts A and B, the length words of the parser, and the check |
| P3.0b Number module | New. The number rules of P3.1 [RS], in `src/number/` |
| P3.1b Epic record reader | New. Outside the library. Reads fields and never fills one in |
| P6.6a Record selection in one place | New. The ordered steps after admission, and the one list of set-aside reasons |
| P3.1 Typed records | `RecordDate` is the time module's type. Numbers are the number module's. No number file |
| P3.3 Cases | Dates are read through the time module |
| P3.10 Stage S1 typed | Refuses a run that holds more than one time zone |
| P5.11 The guard | The number rule also covers `src/number/` |
| P6.1 Every record accounted for | The reasons are one closed type, which P6.6a moves |
| P6.7 Settled records stop counting | Its step is step 5 of the selection module |
| P6.7b, P6.7c | `use` is step 4 of the selection module; "later" is the time module's |

The README table is the coordinator's. The rows it needs are in the part "README rows to apply [MC]".

Order (**Judgement**): nothing here is needed before phase 2, because phase 2 compiles no date and no limit. P3.0a and P3.0b come before P3.1 and can run at the same time. P3.1b can follow P3.1 at any time before a service calls the engine. P6.6a comes before P6.7.

## 3. Changes that wait for the clinic-date cards

Cards P3.1 [CD], P3.1a and P6.7d are on branch `docs/ppl-clinic-dates`, which was not merged when this was written. **The changes below were made on 2026-12-31 on branch `docs/ppl-clinic-date-cards`**, which brought those cards across. The list is kept as the record of what was asked for. P3.1a is withdrawn, as suggested.

**P3.1, the [CD] lines**

- The line that defines `RecordDate` as the clinic's date with a UTC time and a zone: P3.0a now states this. The line becomes a pointer to P3.0a.
- The line on the 12 and 14 hour check, the empty zone and the one UTC form: these checks are `recordDate` of P3.0a. `buildRecord` keeps only the check that the module made the date.
- The "Open [CD]" line on one zone per run: closed by decision 4. The check is in P3.10 [MC].
- Its tests stay. Those that P3.0a also lists are the same tests.
- Merging will conflict in P3.1, because this branch added two [MC] lines and changed its Files line. Keep both sets of lines; the [MC] line that says "until that branch is merged" then goes.

**P3.1a Epic's dates become record dates**

- Its function and every one of its tests are in P3.0a, as `toRecordDate` of part B, written out in full there.
- Its "never fill in a date" lines are in P3.1b.
- Its result changes shape: it returned `Field<RecordDate>`, and `toRecordDate` returns "absent", a `RecordDate` or a refusal, because the time module does not depend on the record folder. P3.1b turns that into a `Field`.
- What is left is one call from the Epic reader. **Judgement:** the card can be withdrawn. That is for the owner, with the review of that branch.

**P6.7d The provider supplies a missing date**

- Its date would be read with `readDate` of P3.0a, and "after the run date" decided with `isAfterRun`.
- Nothing else about the card is touched or presumed. What a provider's date does, and when it is asked for, were open when this was written (points 5 and 6 below).

**Rule wording**

R-DIS-2a, R-AGE-1, R-EVT-5, VOCAB R-TIME-2 and R-TIME-3 say that a time carries "its offset from UTC". With the clinic-date decision a record stores the UTC time and the zone's name. "Offset from UTC" should read "UTC time" in all five when that branch is merged. No result changes (**Judgement**).

## 4. Still with the owner

**Update 2027-01-01.** The owner decided points 1, 3 and 4 that day; the decisions, in his words, are under P3.1a. Points 7 and 8 below are as they were.

The numbers up to 6 are those of "Open points on clinic dates" in [`P3.1a`](../../../plans/2026-12-24-ppl-foundation/phases-1-7/P3.1a.md). Point 2 is closed by decision 4. The owner closed points 5 and 6 on 2026-12-31. That list has since gained points 7 to 10 of its own, on supplied dates, which are not points 7 to 10 below.

1. *Decided 2027-01-01:* the server sets "today" once, at the start of each run, and saves it with the results.
3. *Decided 2027-01-01:* a clinic with no time zone filled in falls back to UTC until one is filled in, and the results say so. The setting itself is still to be built, in a service.
4. *Decided 2027-01-01:* a case file writes the clinic's local time with its offset, and states the zone once.
5. *Decided:* the provider's date fills in only the date (P6.7d).
6. *Decided:* it is asked for only when it could change that patient's result (P6.7d).

New with these cards:

7. How a number from Epic is read as text without rounding (P3.1b, open point 1). **Verified** on this machine: `JSON.parse` does not give a number's own text on Node 20.20.0, and the Epic service's image is Node 18. The choices are a newer Node, if its reader gives the text, or a small reader written for the purpose.
8. Who designs the record model for Epic's data, and for which resources first. Without it P3.1b reads fields and builds no whole record.
9. *Decided* by the owner, 2026-12-31: the two invented start times in the live path are removed (`apps/epic-api-service/src/services/database.ts`, lines 860 and 928 on `main` at 6a7be52c). A missing time stays missing, and the time a record was stored is kept separately. The repair is on branch `fix/epic-missing-start-time`, not merged when this was written.
10. The printed form of an age: `35 weeks 5 days`, and whether 280 days prints `40 weeks 0 days` or `40 weeks`.

Missing cards that these do not supply: the setting for a clinic's zone; a card that makes a screen show clinic time, since every screen shows the browser's time today; and how the services receive the language package once the library has its own repository.

## 5. What was found

**Verified** on `origin/main` at `6a7be52c` and the parser at `4779608a`:

- The language library reads no clock, parses no date and does no date arithmetic. The parser checks the words for lengths of time in four separate places: `src/text/conditions.ts`, `src/text/cql-ledger.ts`, `src/text/evidence.ts` and `src/text/measures.ts`.
- The parser has its own exact comparison of numbers (`compareDecimals` in `src/text/conditions.ts`), beside the number file that card P3.1 planned.
- The Epic service passes date text through unread, writes the present moment for a missing start (`services/database.ts:860`, `:928`), and writes empty text for a missing recorded date or date of birth (`services/transforms.ts:503`, `:604`, `:617`, `:775`; `services/database.ts:330`, `:655`, `:675`, `:734`).
- The old engine in the pathway service has its own reader of FHIR dates (`services/resolution/temporal/interval.ts`), in which a date alone means the whole UTC day, and a second reader with its own day counting (`services/resolution/gate-evaluator.ts`). It serves the live site and is left as it is.
- The pathway service turns a code system's address into a short name by looking for a word inside it, and keeps only a concept's first coding (`services/resolution/snapshot-context.ts`).
- Every screen formats times in the browser's own zone.
- No service, build file or deployment refers to the library.

**Verified** on this machine (Node 20.20.0, ICU 77.1, time zone data 2025b):

- `Intl.DateTimeFormat` with a `timeZone` converts a count of milliseconds, so no `Date` object is needed: 1798419600000 in `America/New_York` gives 2026-12-27, 20:00.
- `EST` is accepted and resolves to `America/Panama`. `UTC` is accepted. `-05:00`, `America/Nowhere` and an empty name are errors. So "a zone name contains `/`" is the rule that refuses `EST` and `UTC`.
- `Asia/Kolkata` comes back as `Asia/Calcutta`. A rule "the name must come back unchanged" would refuse a correct name, so no card uses it.
- The day counts in P3.0a's tests: 26, 14, 30, 2, 1 and 3652058.

**Not verified:** that a newer Node's reader gives a number's own text; that the time zone data of the two CI versions of Node agree for the zones in the tests.
