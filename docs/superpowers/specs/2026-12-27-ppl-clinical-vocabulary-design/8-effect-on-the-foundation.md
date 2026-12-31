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
| 5 | SPEC R-REC-2: closed list of malformed kinds | Add record field types Quantity, Date, and Date with UTC time and time zone. A bad one is `Malformed` with kind `text`, `number` or `structure`; no new kind |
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

Without this the check still gives no false error, but it would miss a rule that requires two limits that exclude each other. In a throwaway model, one value per segment agreed with trying every single day on 2,000 random rules, while treating each limit as its own yes/no fact missed 164 rules that can never apply (Verified 2026-12-30, check C6 of [`language-improvements-check.mjs`](../../records/pathway-language/foundation/language-improvements-check.mjs)).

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

