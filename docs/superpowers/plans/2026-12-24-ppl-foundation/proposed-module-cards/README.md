# Proposed cards: four contained modules

**For the owner's review. Not part of the plan.** Nothing here is in `phases-1-7/` or in the README table, and no slice may be built from these files until the owner approves them and the coordinator adds them. Branch `docs/ppl-module-cards`, made from `chore/ppl-file-cleanup` at d3f01023.

Lines that come from this work are marked [MC]. The card numbers are proposals; the coordinator may renumber them.

## Why

Date logic was about to be written in many places. Three approved cards each read date text (P3.1, P3.1a, P3.3). Two places turn a time into a clinic date (P3.1a, and the run's "today"). The slices that count days have no cards yet, so each would bring its own counting. The full findings are in the write-up "Contained modules for the pathway language" (2026-12-31).

## What the owner decided on 2026-12-31

1. Time is one module in two parts. Part A does arithmetic on a date and a UTC time. Part B is the only code that knows time zone rules, and the engine may not call it. A test fails if date logic appears anywhere else.
2. Both parts live in the language package.
3. Three more modules: exact numbers, reading Epic records, and choosing which records count.
4. One plan run uses one time zone. This closes open point 2 of "Open points on clinic dates" (after card P3.1a on `docs/ppl-clinic-dates`).

Still open, and presumed by no card here: who supplies "today" (open point 1), where each clinic's zone is kept (3), how a case file writes a time (4), and what a provider's date does and when it is asked for (5 and 6).

## The cards

| Card | What it delivers | Where | Needs | Review |
|---|---|---|---|---|
| [P3.0a](P3.0a-time-module.md) | Time module, parts A and B, and the check that keeps date logic out of everywhere else | Language library | P1.10 | R |
| [P3.0b](P3.0b-number-module.md) | Exact numbers in a folder of their own | Language library | P1.10 | |
| [P3.1b](P3.1b-epic-record-reader.md) | The one way from an Epic reply to the values a record is built from | `apps/epic-api-service` | P3.0a, P3.0b, P3.1 | R |
| [P6.7aa](P6.7aa-record-selection.md) | One place for the steps that choose which records count, and one list of reasons | Language library | P6.7 | R |

Order: P3.0a and P3.0b open phase 3, before P3.1, and can run at the same time. Nothing here is needed before phase 2. P3.1b can follow P3.1 at any time before a service calls the engine. P6.7aa comes after P6.7 and before P6.7b.

## Changes these cards ask of existing cards

None of these edits is made. Each is listed so that it can be approved with the cards.

### Cards on `docs/ppl-clinic-dates` (P3.1, P3.1a, P6.7d; unreviewed and unmerged)

**P3.1 Typed records**

- Files: drop `src/record/number.ts`. It becomes `src/number/` (P3.0b).
- The [CD] line that defines `RecordDate`: the type and its written forms move to `src/time/` (P3.0a). `src/record/types.ts` exports it again under the same name, so the README's shared interface does not change.
- The [LI] line "Dates are checked by this code": becomes "Dates are checked by the time module (P3.0a)". The rules themselves stay.
- The [CD] line on the 12 and 14 hour check, the empty zone and the one UTC form: these checks move into the module's `recordDate`. `buildRecord` accepts only a `RecordDate` that the module made, and checks that at run time, as it does for a record.
- The [RS] line on numbers: becomes "numbers are read, compared and written by the number module (P3.0b)". `Quantity` and its ceiling stay in this card.
- The "Open [CD]" line on one zone per run: closed by the owner. New line: a run is refused when a record's zone, or the zone of the run date, differs as written from another's. Two spellings of one zone count as different, so each clinic's setting has one spelling. The check belongs to the first slice that lets a dated record into a run (P3.10 as the cards stand).
- Tests: all stay. The date and number tests run against the modules as well, in their own test folders.
- Needs: P3.0a and P3.0b.

**P3.1a Epic's dates become record dates**

- Its function moves from `apps/epic-api-service/src/services/record-date.ts` into the library as `toRecordDate` in `src/clinic-time/` (P3.0a), with every one of its tests.
- Its result changes shape. P3.1a returns `Field<RecordDate>`. The time module does not depend on the record folder, so `toRecordDate` returns "absent", a `RecordDate`, or a refusal that keeps Epic's text. The Epic reader (P3.1b) turns that into a `Field`.
- Its "never fill in a date" and "do not change that code here; report it" lines move to P3.1b.
- Its line on the run's "today" using the same function stays true: the function is now where the pathway service can reach it.
- What is left of P3.1a is one call from the Epic reader. It can be withdrawn in favour of P3.0a and P3.1b.
- Open point 2 is closed. Open points 1 and 3 to 6 are unchanged.

**P6.7d The provider supplies a missing date**

- "The date is a full calendar date at the clinic, `YYYY-MM-DD`, with no time": read with the module's `readDate`.
- "A date after the run date is refused": decided with the module's `isAfterRun`.
- No other change. It still waits for open points 5 and 6.

### Cards on this branch's base

| Card | Change |
|---|---|
| P3.3 Cases: context and records | Dates and times in a case are read through `src/time/`. The card adds no reader of its own |
| P3.10 Stage S1 typed | Holds the one-zone check above, if it is still the first slice that lets a dated record through |
| P5.11 The guard | Its [RS] rule names `src/number/` beside `src/record/`. The time guard of P3.0a stays a test of its own and is listed here as a second guard |
| P6.1 Every record accounted for | `AccountReason` is the list in `src/select/reasons.ts` once P6.7aa is built |
| P6.7 Settled records stop counting | Unchanged when built. P6.7aa then moves its step |
| P6.7b, P6.7c | Files: `src/select/` in place of `src/s4/select.ts` and `src/s6/base.ts`. "Later" is the time module's `order` |
| Later slices (TIME 9.3; readings and events) | Not written yet. Each names functions of `src/time/`, `src/number/` and `src/select/`, and adds no date code, number code or reason of its own |

### Rule wording

R-DIS-2a, R-AGE-1, R-EVT-5, VOCAB R-TIME-2 and R-TIME-3 say a time carries "its offset from UTC". Card P3.1 [CD] stores the UTC time and the zone's name. "Offset from UTC" should read "UTC time" in all five. No result changes.

### Missing cards these do not supply

- A record model for Epic's data. Without it P3.1b can read fields but cannot build a whole record.
- The setting that holds each clinic's zone (open point 3).
- A card that makes a screen show clinic time. Every screen shows the browser's time today.
- How the services receive the language package: a path inside this repository now, and a version after the library moves to its own repository.

## Checked while writing

On this machine (Node 20.20.0, ICU 77.1, time zone data 2025b):

- `Intl.DateTimeFormat` with a `timeZone` converts a count of milliseconds, so the module needs no `Date` object: 1798419600000 in `America/New_York` gives 2026-12-27, 20:00.
- `EST` is accepted and resolves to `America/Panama`. `UTC` is accepted. `-05:00`, `America/Nowhere` and an empty name are errors. So the rule "a zone name contains `/`" is what refuses `EST` and `UTC`.
- `Asia/Kolkata` comes back as `Asia/Calcutta`. So a rule "the name must come back unchanged" would refuse a correct name, and no card uses it.
- `JSON.parse` does not give a number's own text on Node 20. The Epic service's image is Node 18. P3.1b therefore leaves open how a number is read as text.
