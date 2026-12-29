# P0.11: cases for "matters"

Synthetic only; nothing here is clinical advice. Written in step 1, before any expectation or rule code. No expected result is written here.

## 1. Hand cases

This section goes into `prompt.md` word for word.

<!-- sent: start -->
Each letter or word in double quotes is one item. "Unknown" means unknown evidence. "Undecided" means an `undecided` item in the program.

**One finding, with the condition shown.**

| Case | Condition | Values |
|---|---|---|
| M1 | `false and "X"` | "X" unknown |
| M2 | `true and "X"` | "X" unknown |
| M3 | `"X" or not "X"` | "X" unknown |
| M4 | `("A" or "B") or (not "A" or not "B")` | "A" unknown, "B" unknown |
| M5 | `"Outer"`, where `define "Inner": "A" and "X"` and `define "Outer": "Inner" or "B"` | "A" true, "B" false, "X" unknown |

**One recommendation:** `indicated when "Indication"`, `requires "Requirement"`, `excluded when "Exclusion"`. Its safety policy is decided and it has no urgency.

| Case | "Indication" | "Requirement" | "Exclusion" |
|---|---|---|---|
| M6 | false | unknown | unknown |
| M7 | unknown | unknown | true |
| M8 | unknown | unknown | unknown |
| M9 | true | false | unknown |

**One finding with an undecided item:** `("A" and "X") or ("B" and "Rule U")`, where `define "Rule U": undecided "U"`. "X" is unknown and "U" is undecided in every case.

| Case | "A" | "B" |
|---|---|---|
| M10 | false | false |
| M11 | true | false |
| M12 | false | true |
| M13 | true | true |
<!-- sent: end -->

The programs: M1 `examples/false-and.ppl`, M2 `examples/true-and.ppl`, M3 `examples/or-not.ppl`, M4 `examples/both-ways.ppl`, M5 `examples/two-defines.ppl`, M6 to M9 `examples/requirement.ppl`, M10 to M13 `examples/result-table.ppl`. The values are set by the case and not by patient records.

## 2. Random conditions

5,000 conditions. Seed 20261229, with a small seeded generator and not `Math.random`; two to four items; depth at most 4; `and`, `or` and `not` equally likely; each item true, false or open with equal chance; no constants. Report how many had an open result.

## 3. The 13 UTI findings on the 16 patients

`examples/uti.ppl`, with the values in `facts/uti.json`. T is true, F is false; anything else is unknown, with its engine cause. `q.H-NITRO-T2`, `q.H-NITRO-T3`, `q.H-TMP-T2`, `q.H-TMP-T3` are undecided for every patient.

| Patient | `q.fosfo` | `q.g6pd` | `q.infection` | `q.noalt` | `q.not-g6pd` | `q.not-noalt` | `q.pregnant` | `q.t1` | `q.t2` | `q.t3early` | `q.term` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 | Missing | F | T | F | T | T | T | T | F | F | F |
| P02 | Missing | F | T | T | T | F | T | T | F | F | F |
| P03 | Missing | F | T | F | T | T | T | F | T | F | F |
| P04 | Missing | F | T | T | T | F | T | F | T | F | F |
| P05 | Missing | F | T | F | T | T | T | F | F | T | F |
| P06 | Missing | F | T | F | T | T | T | F | F | T | F |
| P07 | Missing | F | T | F | T | T | T | F | F | F | T |
| P08 | Missing | F | T | T | T | F | T | F | F | F | T |
| P09 | Missing | T | T | T | F | F | T | T | F | F | F |
| P10 | Missing | Missing | T | T | Missing | F | T | T | F | F | F |
| P11 | Missing | Conflicting | T | T | Conflicting | F | T | T | F | F | F |
| P12 | Missing | F | T | F | T | T | T | F | F | Conflicting | Conflicting |
| P13 | T | F | T | F | T | T | T | F | T | F | F |
| P14 | F | F | T | F | T | T | T | F | T | F | F |
| P15 | Missing | F | T | F | T | T | T | Missing | Missing | Missing | Missing |
| P16 | Missing | F | F | F | T | T | T | F | T | F | F |

## 4. The `or` rewrite

`examples/uti-or.ppl`, on the same values. `f.nitro-t1` and `f.nitro-t2` are now `f.nitro-t1-t2`; `f.avoid-nitro-term` and `f.avoid-nitro-g6pd` are now `f.avoid-nitro`. Nothing else in the program changed. **No clinician has checked this rewrite.**

## Recorded for each case

The result; the open items; which the rule says matter; what the oracle says, both counts.
