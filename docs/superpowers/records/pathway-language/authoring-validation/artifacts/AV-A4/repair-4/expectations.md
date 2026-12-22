# AV-A4 Repair 4 — expectations (committed before the repaired accounting)

Review: independent re-review 3 (commit `3ef6c57cd3e0bcf0a903721f8f58fd57dfebc922`, target `26a89664`), findings **R7** (JSON booleans and numbers compare equal across attempts), **R8** (a supplied `"<absent>"` string bypasses required vocabulary checks) and **R9** (a malformed retry aborts accounting for a valid sibling). Pre-claim head `3ef6c57cd3e0bcf0a903721f8f58fd57dfebc922`; claim `b629f791ee36c2f58055ee94f24a6ae9286c9e36`.

Committed **before** any Repair 4 accounting or checker code exists: this file, `expected.json` (written by `write-expected.py`, a hand-typed table), `cases4.py` (input builder), `oracle4.py` (independent oracle for the generated sets) and `repro/` (scripts and their outputs against Repair 3). None of them imports the implementation (`account4.py`, written afterwards) and none was computed by it. The checker `check-a4-r4.py` is written afterwards; it compares observations with these files and never writes them. A wrong prediction is recorded as a discrepancy in the artifact; neither the prediction nor the check is edited.

Settled and preserved exactly (re-review 3): R3–R6 resolved; D-R3-P1…P4 accepted prediction errors; all 33 Repair 3 faults detected; **J-R3-1** consistent with approved Q2 (an external execution failure that controls a case leaves its items not evaluated for author accuracy, diagnostic evidence kept, recovery only through a separate eligible retry; the binding-determined `unsupported` and `missing-target` exceptions and rank 1–3 precedence kept). Owner decisions Q1/Q2 unchanged. D-AV-08 stays `proposed`. The SPEC §6.10 amendment stays deferred. All data are synthetic and fictional.

Everything under `repair-3/`, `repair-2/`, `repair-1/` and the original AV-A4 files stays byte-identical. `repair-3/check-a4-r3.py` keeps reproducing `148/152`, exit 1.

## 0. Reproductions before any change

Python 3.12.3, Node v20.20.0, against the unmodified Repair 3 `account3.py`, run from the pack folder.

| Script | Output | Observed |
|---|---|---|
| `repro/reviewer-r7.py` (re-review 3's R7 block, verbatim) | `repro/reviewer-r7-before.txt` | `(True, 1) 6/6 []`; `(False, 0) 6/6 []`; `([True], [1]) 6/6 []`; `(True, False) None ['EVALUATED-RESULT-CONFLICT']` |
| `repro/reviewer-r89.py` (the shared R8/R9 block, verbatim) | `repro/reviewer-r89-before.txt` | scope `"<absent>"` on both: `ASSESSED 8/8`; from: `ASSESSED 8/8`; class on the original only: `8/8`; the R9 call raises `UnicodeEncodeError` (exit 1) |
| `repro/extra-repro.py` (independent variants) | `repro/extra-before.txt` | see below |
| `repro/named-before.py` (every named case of §3 through `account3.py`) | `repro/named-before.txt` | 46/75 already as expected (the controls and the defects Repair 3 already refused); 29 differ: R7-01…R7-03, R7-11, R7-15, R7-17, R7-18 (type-only differences claimed), R8-01…R8-07, R8-09…R8-11, R8-24 (sentinel accepted, or refused only by `RETRY-MAPPING-DIFFERS`), R9-01…R9-04, R9-08, R9-12, R9-13, R9-15 (raise `UnicodeEncodeError`), R9-06, R9-10, R9-14 (non-encodable text admitted) |

Independent variants (`extra-before.txt`):
- **R7 class.** X7a matched `/status/value` `1` vs `true`, X7b multiset `[1]` vs `[true]`, X7c original `true` vs retry `1` (an *original* inconsistency missed), X7d nested `{"a":[0]}` vs `{"a":[false]}`: each a claimable `6/6`. X7e: a genuine conflict reports `['#status', '/status/value']` and omits the type-only `/urgency` difference — equivalence and difference reporting disagree.
- **R8 class.** X8a `declarationId` `"<absent>"` on both: `8/8`. X8b and X8d: a retry-only `"<absent>"` in `declarationId`/`from` is refused with the wrong code (`RETRY-MAPPING-DIFFERS`, not structural). X8c scope `"<absent>"` on the original only: `ASSESSED`. X8f `declarationId` `"<absent>"` on an *unevaluated* original item: the original is accepted and the valid retry is refused `RETRY-MAPPING-DIFFERS` — a malformed original eliminates a valid retry. (X8e: class `"<absent>"` on a retry case with observed items is refused by the observed-item rule, by accident.)
- **R9 class.** X9a lone low surrogate in a recovered item: raises. X9b lone surrogate in the label: admitted, `8/8`. X9c lone surrogate as a nested member name: raises (already inside validation: the matched-field comparison sorts member names by UTF-16 without `surrogatepass`). X9d lone surrogate as an unknown envelope member name: refused, but 1 diagnostic is not UTF-8 encodable. X9e malformed original without retries: `ASSESSED`. X9f the same with a retry: raises.

Input note: Repair 2's builder shares objects inside a record (a record's declared `execution` is the same object as its report's `inputs.execution`). `cases4.r2w()` therefore passes the R2-01 records through a JSON round trip, except for re-review 3's exact constructions (R8-01…R8-05, R9-01), so that each named edit changes exactly one place.

Root causes (`repair-3/account3.py`): R7 — `equivalent()`/`differences()` (lines 660–685) compare Python dictionaries with `==`/`!=`, and `norm_value` sorts declared multisets but compares the sorted lists with `==`; Python `True == 1`, `False == 0`, `[True] == [1]`. R8 — `item.get("scope", "<absent>")`, `.get("from", …)`, `.get("declarationId", …)`, `case.get("class", …)` and the fingerprint `scheme`/`sha256` reads use the in-band marker `"<absent>"` and skip validation when the *value* equals it (lines 152–164, 271–282, 374–386). R9 — no rule refuses strings that are not Unicode scalar sequences; `sfp()` (697–702) catches the fingerprint failure and its fallback encodes the same text again; member names are interpolated raw into diagnostics; `a3.canonical` sorts member names with a strict UTF-16 encoder.

## 1. Invariants

| # | Invariant | Positive controls | Negative controls | Faults |
|---|---|---|---|---|
| I1 | JSON values of different types are never silently equated | R7-08, R7-10, R7-12, TYPEEQ diagonal | R7-01…R7-07, R7-11, R7-21, TYPEEQ, TYPEEQ-M | G01, G02, G18 |
| I2 | Observation equivalence agrees with the reported differences | EQUIV-DIFF (equal pairs) | EQUIV-DIFF (unequal pairs), every conflict/inconsistency `differences` checked | G03 |
| I3 | Reordering object members never changes an outcome | MEMBER-ORDER, R7-08, R8-33 | R8-33 under G22 | G22 |
| I4 | Ordinary array order is significant | R7-12 | R7-09, TYPEEQ `[1,2]`/`[2,1]` | G01 |
| I5 | Declared multisets: order insignificant; multiplicity and element type significant | R7-13, R7-16, MSET | R7-14, R7-15, R7-20, MSET | G04, G05 |
| I6 | Missing members cannot be supplied by internal sentinel strings | R8-12…R8-15, R8-20, R8-32 (`"<absent>"` legitimate as free text) | R8-01…R8-11, R8-24…R8-27, R8-30, R8-31, SUBST `absent-literal` | G06, G07, G08, AUDIT4 |
| I7 | Invalid originals never produce a claimable measure | R8-22, R8-23 | R8-01…R8-05, R8-10, R8-11, R8-24, R9-08, R9-14, SUBST-ORIGINAL | G06–G11 |
| I8 | Invalid retries never supply recoveries or create observation conflicts | R9-P1, R9-P2, R9-P5, R9-P6 | SUBST-RETRY, MULTI, R8-06…R8-09, R9-01…R9-15 | G14, G15, G17 |
| I9 | A malformed retry cannot eliminate an independent valid sibling | MULTI (a1 always supplies) | R9-01, R9-12, R9-13 | G16 |
| I10 | A genuine conflict or original inconsistency always withholds the retry score | R7-10, R7-19 (no withholding without a difference) | R7-01…R7-21 withholding rows | G18 |
| I11 | A later agreeing observation cannot erase a prior conflict | — | R7-17 | (Repair 3 R4-09 kept in R3-REG) |
| I12 | The original result and measure never change | ORIG-FIXED | (Repair 3 F26 in R3-REG history) | G19 |
| I13 | Direct, deep-copied and JSON round-tripped histories give equal results | COPIES | — | (Repair 3 F21 in R3-REG history) |
| I14 | No supported JSON input causes an uncaught exception | NO-EXCEPTION over every call | — | G12, G13 |
| I15 | Repeated runs are deterministic | REPEAT | — | — (see §9 limitation) |
| I16 | Accounting does not mutate caller data | NOMUTATE over every call | — | G20 |
| I17 | Malformed Unicode cannot cause lossy identity conversion or prevent controlled diagnostics | IDENT, DIAG-SAFE, R9-P1…R9-P6 | R9-01…R9-15 | G14, G15, G21 |

Input order of retries is covered by PERMUTE (G23).

## 2. Rules implemented by the repaired reference (`account4.py`)

Everything in Repair 3 `expectations.md` §§2–4 holds unchanged except as stated here. The interface is unchanged: `account(baseline, keys, original, retries)`, `project(result)`, `report_diagnostics(report)`, `primary_of(status, ranks)`, `scanon(value)`, module-level `FAULT` and `HITS`. Two internal functions are part of the tested interface (EQUIV-DIFF): `equivalent(a, b)` and `differences(a, b)`, where an observation is `{"item": <report item>, "class": <case class>}`.

### 2.1 JSON equality (R7)

One comparison, `jeq`, decides every equality between JSON values in the accounting: observation equivalence and differences (original-versus-retry and retry-versus-retry), matched/mismatched field consistency, declared-versus-report fingerprints, retry identity against the original (execution, policy, track, binding, predictions = `[baseline]`), mapping (`kind`, `scope`, `from`, `declarationId`) and duplicate-record identity (label excluded).

- Two values are equal iff they have the same JSON type (null, boolean, number, string, array, object) and: booleans are the same boolean; numbers are the same integer (non-integer numbers never reach a comparison of field values: they are refused by validation; an integral float such as `2.0` is not an approved number and never equals an integer); strings are the same sequence of code points (no trimming, case folding or Unicode normalization); arrays have equal elements in the same order; objects have the same member names and equal members, member order ignored.
- So `true ≠ 1`, `false ≠ 0`, `true ≠ "true"`, `1 ≠ "1"`, `null` ≠ any present non-null value, and a missing member differs from a present one (including present `null`).
- **Declared multisets** (the last path segment is one of `causes`, `holes`, `unresolvedComponents`, `qualifications`, `codes`, `unresolvedBindings`, and both values are arrays): equal iff the elements can be paired one-to-one under `jeq` (order ignored, multiplicity and element types kept). Elements are compared whole; nested arrays inside an element keep their order. This is the existing §7.1 normalization and nothing else.
- **Differences.** For two observations, `differences` lists `#status` if the item statuses differ, `#class` if the case classes differ, and every field path (sorted by UTF-16 code units) whose field is present in only one observation or whose `class`, `reason`, `expected` or `actual` differ under `jeq` (with the multiset rule for `expected`/`actual` at a declared multiset path). `equivalent(a, b)` is exactly `differences(a, b) == []`. A conflict with a recovered item withholds with `EVALUATED-RESULT-CONFLICT`, an inconsistency with an originally evaluated item with `ORIGINAL-RESULT-INCONSISTENT`; the original measure never changes (Repair 3 §4, unchanged).

### 2.2 Membership, never sentinels (R8)

Whether a member exists is decided by membership in its object, never by its value. No in-band marker exists anywhere in the accounting. For every member at every level (envelope, fingerprints, report, inputs, submission, cases, items, fields, untested entries) the Repair 3 contract applies to the *present value* whenever the member is present:
- a required member that is absent → `<pointer>: missing`;
- a present value is validated against the member's contract, whatever it is: `"<absent>"`, `"<missing>"`, `"!str:x"`, `"None"` are ordinary strings;
- `"<absent>"` stays legitimate wherever arbitrary text is permitted (label, field `reason`, untested `output`/`kind`/`reason`, field values) — no new restriction on authored content;
- `scope`: an AV-A3 scope when `kind` is not `unsupported`, `null` when it is; `from`: `"baseline"` on the original track; case `class`: one of the eight §5.5 classes or `null`; `declarationId`: an AV-A3 identifier or `null` (null valid only where Repair 3 allows: not on an observed, non-case-level item); fingerprint `scheme`/`sha256`: as Repair 3 §2.2;
- present `null`, `false`, `0`, `""`, `[]`, `{}` keep their meaning and are never treated as absent.

Two equally invalid values never validate each other: identity comparisons run only on validated values (unchanged), and an invalid original is `ORIGINAL-INVALID` before any comparison.

### 2.3 Unicode (R9)

AV-A3's strict JSON rule (`check-formats.py strict()`: a lone surrogate cannot be encoded, `F-JSON`) applies to attempt records: every string and every member name, at every depth, must be a sequence of Unicode scalar values (no unpaired surrogate code point, so the text is UTF-8 encodable).
- A violation inside `report` → `RETRY-REPORT-INVALID` (for the original: `ORIGINAL-INVALID`); anywhere else in the envelope (label, identifiers, fingerprints, member names) → `ATTEMPT-RECORD-INVALID`.
- Diagnostic: for a string value, `<pointer of the value>: string not UTF-8 encodable (unpaired surrogate)`; for a member name, `<pointer of the containing object>: member name not UTF-8 encodable (unpaired surrogate)`. The offending name is never written into a diagnostic. Unknown members with non-encodable names are reported at the containing object.
- Validation runs before observation collection, hashing or scoring, so no report that reaches fingerprinting can fail to encode. There is no fingerprint fallback, no substitute identity, no replacement character, no silent removal and no normalization. Valid supplementary characters (including those written as escaped surrogate pairs in JSON), accented characters and composed/decomposed forms are preserved exactly and compared exactly.
- Every diagnostic string is UTF-8 encodable. Values echoed from the input (a refused record's `attemptId` and `sequence`) are copied exactly; the output therefore round-trips through `json.dumps`/`json.loads` exactly (JSON escapes), and is never hashed.
- A malformed retry is refused like any other malformed retry; valid siblings are processed normally (I9).

### 2.4 Bounded nesting

Field values keep Repair 3's limit (nesting at most 64). Unicode validation and every other traversal of unvalidated input are iterative or bounded, so a deeply nested value is refused, never a `RecursionError`.

## 3. Named cases (hand-typed in `write-expected.py`)

75 cases. Projection = Repair 3 §2.5 (`outcome`, `original`, `refused`, `retry` with `admitted`, `contributing`, `attempts`, `items`, `conflicts`, `inconsistent`, `measure`). Worlds: **Y** = Repair 3 R4-07 (y0: c1 evaluated 3 match, c2 engine defect; retries y1, y2[, y3] supply c2); **R2-01** = Repair 2 R2-01 (a0: established 4 match, missing engine defect; retry a1; malformed variants are `bad` at sequence 2 unless stated). Diagnostic requirements: `exact P` (some diagnostic pointer equals P) or `located P` (Repair 3 rule: equal, below, or at most two levels above).

| Case | Input | Expected | Control |
|---|---|---|---|
| R7-01…R7-04 | re-review 3: c2/f `/urgency` y1 vs y2 = `true`/`1`, `false`/`0`, `[true]`/`[1]`, `true`/`false` | conflict `c2/f` y1→y2 `["/urgency"]`; score `null`, withheld `EVALUATED-RESULT-CONFLICT`, diagnostic `6/6`; original partial 3 match, unchanged | negative |
| R7-05, -06, -07, -09, -11 | `"true"`/`true`; `1`/`"1"`; `null`/`"routine"`; `[1,2]`/`[2,1]`; `{"a":[1,{"b":true}]}`/`{"a":[1,{"b":1}]}` | the same conflict | negative |
| R7-08, -10, -12 | `{"a":1,"b":2}`/`{"b":2,"a":1}`; `true`/`true`; equal nested | equivalent: claimable `6/6`, no conflict | positive |
| R7-13, -16 | c2/q `/evidence/causes` (expected = actual) `["Conflicting","Missing"]`/`["Missing","Conflicting"]`; `[1,true]`/`[true,1]` | claimable `6/6` | positive |
| R7-14, -15 | `["Missing"]`/`["Missing","Missing"]`; `[true]`/`[1]` | conflict `c2/q` `["/evidence/causes"]`, withheld | negative |
| R7-17 | y1 `true`, y2 `1`, y3 `true` | one conflict (y1→y2); y3 agrees and lifts nothing; withheld | negative |
| R7-18 / R7-19 | original c1/f `/urgency` `true`; single retry y1 c1/f `1` / `true` | inconsistent `c1/f` y1 `["/urgency"]`, withheld `ORIGINAL-RESULT-INCONSISTENT` / claimable `6/6` | negative / positive |
| R7-20 | y2 c2/q matched field expected `[true]`, actual `[1]` | y2 refused `RETRY-REPORT-INVALID` (located at the field); y1 alone claimable `6/6` | negative |
| R7-21 | c2/f `/status/value` `"True"` vs `true` (expected = actual) | conflict `["/status/value"]`, withheld | negative |
| R8-01…R8-04 | re-review 3: scope / from `"<absent>"` on both, without and with the retry | `ORIGINAL-INVALID`, exact pointer `…/items/0/scope` / `…/from` | negative |
| R8-05 | re-review 3: original missing-case class `"<absent>"` | `ORIGINAL-INVALID`, exact `/report/cases/1/class` | negative |
| R8-06…R8-09 | retry-only scope / from / class / declarationId `"<absent>"`, valid a1 sibling | bad refused `RETRY-REPORT-INVALID` at the exact pointer; a1 claimable `8/8` | negative |
| R8-10, R8-11, R8-24 | original declarationId `"<absent>"` (observed item; unevaluated item; on both) | `ORIGINAL-INVALID` | negative |
| R8-12…R8-15, R8-20, R8-32 | `"<absent>"`, `""`, `"!str:x"`, `"None"` as label / untested text / field reason / field values (expected = actual) | admitted; claimable `8/8` | positive |
| R8-16…R8-19 | missing field `reason`; missing case `untested`; missing matched `actual`; missing untested `expected` | refused `RETRY-REPORT-INVALID`, exact `<pointer>: missing`; a1 claimable `8/8` | negative |
| R8-21 | untested values `false`, `0`, `""` | admitted; claimable `8/8` | positive |
| R8-22, R8-23 | original: class `null` / declarationId `null` in the engine-defect case | valid; a1 claimable `8/8` | positive |
| R8-25 | baseline scheme `"<absent>"` | `ACCOUNTING-INPUT-INVALID` (exact `/baseline/scheme`) | negative |
| R8-26, R8-27, R8-30, R8-31 | `"<absent>"` as declared execution scheme / report predictions scheme / retryOf / case reason code | refused `ATTEMPT-RECORD-INVALID` / `RETRY-REPORT-INVALID` / `ATTEMPT-RECORD-INVALID` / `RETRY-REPORT-INVALID` | negative |
| R8-28 / R8-29 | sequence missing / null | `[ATTEMPT-RECORD-INVALID, ATTEMPT-SEQUENCE-INVALID]` / `[ATTEMPT-SEQUENCE-INVALID]`, both at `/sequence` (the refused entry echoes `null` for both; diagnostics distinguish them) | negative |
| R8-33 | `[r, r']`, r' = r with every object's members reversed | both occurrences `ATTEMPT-ID-DUPLICATE`; no view | negative |
| R9-01 | re-review 3: JSON round trip of `[r, bad]`, bad's field `'\ud800'` | bad refused `RETRY-REPORT-INVALID`; a1 claimable `8/8` | negative |
| R9-02…R9-05, R9-10, R9-11, R9-15 | lone low surrogate in a recovered item; lone surrogate as a nested member name; deep in a nested value; as a report member name; in an untested reason; together with an unknown status; in a field path | refused `RETRY-REPORT-INVALID` with the stated pointer(s); a1 claimable `8/8` | negative |
| R9-06, R9-07, R9-09 | lone surrogate in the label; in the attemptId (echoed exactly); as an envelope member name (exact pointer `""`) | refused `ATTEMPT-RECORD-INVALID`; a1 claimable `8/8` | negative |
| R9-08, R9-14 | lone surrogate in the original's field value / label | `ORIGINAL-INVALID` | negative |
| R9-12 | two malformed retries and a1 (input order bad2, a1, bad) | both refused (by sequence); a1 claimable `8/8` | negative |
| R9-13 | malformed b0 at sequence 1, a1 at sequence 2 | b0 refused; a1 claimable `8/8` | negative |
| R9-P1, R9-P2, R9-P5, R9-P6 | escaped surrogate pair (one supplementary character), accented text, supplementary member name, supplementary + accented label | admitted; claimable `8/8`; the supplier's report fingerprint equals the AV-A3 fingerprint of that report (IDENT) | positive |
| R9-P3 / R9-P4 | `/urgency` `"é"` (U+00E9) vs `"e\u0301"` / the same decomposed text | conflict, withheld / claimable `6/6` | negative / positive |

Positive controls: 20; negative controls: 55 (`expected.json` `controls`).

## 4. Effects required of every named case

- The **original** measure equals the projection's and equals the original measure of the same original with no retries (ORIG-FIXED).
- A valid sibling keeps its admission, supply and claimable score whenever only malformed records are added (R8-06…, R9-01…, MULTI).
- **Reordering and serialization:** every permutation of the retries (PERMUTE, ≤ 3 retries), the deep copy, the maximally shared copy and the JSON round trip (COPIES), and the copy with every object's members reversed (MEMBER-ORDER) give the identical full output.
- **Repetition:** a second run on a fresh build gives the identical full output (REPEAT).
- **Caller data:** no input is changed (NOMUTATE); nothing raises (NO-EXCEPTION).
- **Diagnostics and identity:** every diagnostic string of every call is UTF-8 encodable and every output round-trips through JSON exactly (DIAG-SAFE); every report fingerprint named in a view (supplier, original, conflict and inconsistency observers) equals the AV-A3 fingerprint of that attempt's report, and every named actual-results fingerprint equals that report's `inputs.actualResults` (IDENT).

## 5. Checks (`expected.json` `checks`, 95)

- 75 named cases (§3).
- 7 generated sets (§6): TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M, MSET, SUBST-RETRY, SUBST-ORIGINAL, MULTI.
- 12 properties: EQUIV-DIFF, MEMBER-ORDER, COPIES, PERMUTE, REPEAT, ORIG-FIXED, DIAG-SAFE, IDENT, AUDIT4, R3-REG, NOMUTATE, NO-EXCEPTION.
- HIST-R3.

**EQUIV-DIFF.** For every pair of the TYPEEQ, TYPEEQ-M and MSET pools (900 + 841 + 361), two observations differing only in that value: `equivalent(a, b)` equals the oracle's equality and `differences(a, b)` is `[]` when equal, `[path]` otherwise.

**AUDIT4.** A static parse of `account4.py`, ignoring only the inert `if FAULT == …` branches: no `is`/`is not` except against `None`, booleans or a type; no `id()`; no string constant `"<absent>"`; no `"\ufffd"`; no `errors=` keyword other than `"surrogatepass"` (used only for UTF-16 sort keys, which is lossless); no `hashlib`; no `assert` statement.

**R3-REG.** The Repair 3 suite (`repair-3/check-a4-r3.py` `run_checks`, loaded unchanged, its `ac` bound to `account4`) passes all its checks except `AUDIT-IDENTITY`, which parses `account3.py` and is replaced by AUDIT4: 109/109. On the clean runs the full matrix is used; under a fault the Repair 3 fault subset (as Repair 3 does).

**HIST-R3.** `repair-3/check-a4-r3.py` run unchanged as a subprocess exits 1; its output equals `repair-3/runs/run-final.txt` line for line after replacing every timing `NN.N s`; the failing lines are exactly the faults F14, F17, F18 and F24 (D-R3-P1…P4) and its summary line is `check-a4-r3: 148/152 as predicted (110/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)`. A nonzero exit is accepted only with this exact content; any other failing line or count is a new failure. Because that run executes the original, Repair 1 and Repair 2 checkers as prerequisites, HIST-R3 also covers `check-a4.py` 11/11, Repair 1 76/76 (12 faults) and Repair 2 85/85 (18 faults).

## 6. Generated sets (`cases4.py`, expectations by `oracle4.py`)

### 6.1 Reduced projection

For generated histories the checker compares `{outcome, refused: [[attemptId, sequence, reasons]], retry: null | {admitted, contributing, conflicts: [[key, credited, observed, differences]], inconsistent: [[key, observed, differences]], score, withheld, claimed}}`, plus the location requirement of a structural refusal or an invalid original (Repair 3 `located`). A generated check reports separately the histories that gave a wrong outcome and the histories that raised.

### 6.2 TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M (I1, I4, I10)

Pool of 30 JSON values (`cases4.POOL_EQ`: `null`, booleans, integers, look-alike strings, accented/decomposed/supplementary text, empty and non-empty arrays and objects, member-order and array-order variants, nested type substitutions). TYPEEQ: c2/f `/urgency` (untested) differs between y1 and y2, all 900 ordered pairs. TYPEEQ-ORIG: original c1/f `/urgency` = x, the single retry y1 = y (900). TYPEEQ-M: matched c2/f `/status/value` with expected = actual (29 × 29 = 841, `null` excluded). Expected: `oracle4.jeq(x, y)` → claimable `6/6`; otherwise the conflict (or the inconsistency) at that one path and the matching withholding. 32 of the 900 TYPEEQ pairs are equal (30 diagonal and the two member-order pairs).

### 6.3 MSET (I5)

Pool of 19 arrays (`POOL_SET`); c2/q `/evidence/causes` with expected = actual; 361 ordered pairs; `oracle4.mseq`; 23 equal.

### 6.4 SUBST-RETRY and SUBST-ORIGINAL (I6, I7, I8, I14, I17; class B and C)

World R2-01; history `[mutated a1, a2]` (a2 = a1 with `attemptId` `a2`, `sequence` 2), or the mutated original with `[a1, a2]`. Every member and array element of the record at every level (`cases4.pointers`) is replaced by each of 24 values (`POOL_SUB`: removal, `null`, `false`, `true`, `0`, `1`, `-1`, `""`, `"<absent>"`, `"<ABSENT>"`, `"<missing>"`, `"!str:x"`, lone high, lone low and embedded lone surrogates, `"é"`, a supplementary character, `[]`, `{}`, `["<absent>"]`, `{"<absent>":"<absent>"}`, `{"\ud800":0}`, `["\udfff"]`, a 100-deep array), and every object receives an added member named `"<absent>"`, `"\ud800"` or `"é"`. Entries: 6 423 (retry), 5 151 (original). `oracle4.subst_expect` classifies each from the member's position in the unmodified record:
- retry: 5 932 invalid (refused with the Repair 3 code family of the position: `ATTEMPT-RECORD-INVALID` for envelope members, fingerprints and added envelope members; `ATTEMPT-SEQUENCE-INVALID`; `RETRY-LINK-MISSING`; `ATTEMPT-REPORT-MISSING`; `RETRY-REPORT-INVALID` inside the report; a2 then supplies the missing items, claimable `8/8`); 33 no-ops (equal value, skipped); 458 valid (350 with no effect: untested text and values, `[]` untested lists, removal of an untested entry or field, `""` as an untested field path; 108 that change one observation: a field `reason` or the removal of one of several matched fields — an inconsistency for an established item, a conflict with a2 for a missing item, withheld either way);
- original: 4 721 `ORIGINAL-INVALID`; 29 no-ops; 401 valid (355 no effect, including class `null` and declarationId `null` in the engine-defect case; 45 inconsistencies against both a1 and a2; 1 `sequence` 1, after which a1 is not after the original and is refused `ATTEMPT-SEQUENCE-INVALID` while a2 supplies).

### 6.5 MULTI (I8, I9)

Ten malformed copies of a1 (`cases4.MALFORMED` B01–B10: scope, from, class, declarationId `"<absent>"`; lone surrogate in a field value, in a nested member name, in the label, in an untested reason; `retryOf` `[]`; report `"bad"`), each with its own identifier. Every pair with the valid a1, every assignment of sequences 1–3 and every input order (45 × 6 × 6 = 1 620); every pair without a1 (45); each alone with a1 in both orders (20): 1 685 histories. Expected (`oracle4.multi_projection`): the malformed records refused with their codes (B07, B08 `ATTEMPT-RECORD-INVALID`, the rest `RETRY-REPORT-INVALID`), ordered by sequence; a1 admitted and claimable `8/8` wherever present; no view otherwise.

## 7. Faults (each a switch in `account4.py`; each runs in its own process)

A fault is **detected as predicted** only when: its switch hit (the defective branch ran and changed behaviour); every predicted check failed in the predicted mode — `wrong` (at least one wrong outcome, not merely an exception) or the named exception type (the check failed and the accounting raised that type in it); no other switch hit; and the clean runs before and after pass identically. Extra failing checks are reported, not held against the fault. Under a fault every check runs except HIST-R3 (R3-REG uses the Repair 3 fault subset).

| Fault | Defect injected | Predicted failing checks (mode) |
|---|---|---|
| G01 | equivalence and differences compare observation values with Python `==`/`!=` (multisets sorted as Repair 3) | R7-01, R7-02, R7-03, R7-11, R7-15, R7-18, TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M, MSET, EQUIV-DIFF (wrong) |
| G02 | field values that are both arrays or both objects are compared with Python `==` (scalars stay type-sensitive) | R7-03, R7-11, R7-15, TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M, MSET, EQUIV-DIFF (wrong) |
| G03 | equivalence correct; `differences` compares field entries with Python `!=` | as G01 (a withheld conflict whose `differences` omit the path) |
| G04 | multisets ignore JSON type (elements paired with Python `==`), in validation and in observations | R7-15, R7-20, MSET, EQUIV-DIFF (wrong) |
| G05 | multisets ignore multiplicity (compared as sets) | R7-14, MSET, EQUIV-DIFF (wrong) |
| G06 | `scope` read with the `"<absent>"` sentinel (validation skipped for that value) | R8-01, R8-02, R8-06, SUBST-RETRY, SUBST-ORIGINAL, MULTI (wrong; a retry with the sentinel is then refused only by `RETRY-MAPPING-DIFFERS`) |
| G07 | the same for `from` | R8-03, R8-04, R8-07, SUBST-RETRY, SUBST-ORIGINAL, MULTI (wrong) |
| G08 | the same for case `class` (an absent class is passed to the item checks as Repair 3 did) | R8-05, SUBST-ORIGINAL (wrong). Not R8-08, SUBST-RETRY or MULTI: a case with observed items is still refused by the observed-item rule, with a diagnostic at the class |
| G09 | the report's closed-member check reports no missing member | R8-17, R8-19, SUBST-RETRY, SUBST-ORIGINAL (wrong). Not R8-16/R8-18: a missing `reason`/`actual` is read later and raises |
| G10 | a missing field `reason`, `expected` or `actual` is treated as present `null` (validation and observation) | R8-16, R8-19, SUBST-RETRY, SUBST-ORIGINAL (wrong). Not R8-18: `actual` null then differs from `expected` and is still refused |
| G11 | a field value `false` or `0` counts as a missing `expected`/`actual` | R7-02, R8-21, TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M, SUBST-RETRY, SUBST-ORIGINAL, R3-REG (Repair 3 Z-01) (wrong) |
| G12 | Unicode validation skipped for string values (names still checked) | R9-01 and SUBST-RETRY (`UnicodeEncodeError` at fingerprinting: in SUBST the mutated record a1 is the supplier, so its report is always fingerprinted), R9-06, R9-10, MULTI, NO-EXCEPTION (wrong) |
| G13 | Unicode validation skipped for member names | R9-03 (`UnicodeEncodeError`), NO-EXCEPTION (wrong). R9-05/R9-09 stay refused as unknown members |
| G14 | values not validated and Repair 3's fingerprint fallback restored (a substitute `unreadable` identity, its text encoded with `surrogatepass` so that it completes) | R9-01, R9-02, IDENT, MULTI, SUBST-RETRY (wrong) |
| G15 | lone surrogates replaced by U+FFFD in a copy that is then validated and used | R9-01, R9-02, R9-06, IDENT, MULTI, SUBST-RETRY (wrong) |
| G16 | any retry refused for non-encodable content suppresses the whole retry view | R9-01, R9-02, R9-12, MULTI, SUBST-RETRY (wrong) |
| G17 | a retry whose only reason is `RETRY-REPORT-INVALID` is admitted and its readable items observed | R8-06, R8-31, MULTI, SUBST-RETRY (wrong) |
| G18 | a conflict or inconsistency whose values are Python-equal does not withhold the score (still listed) | R7-01, R7-02, R7-03, R7-11, R7-15, R7-18, TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M, MSET (wrong) |
| G19 | items of a rank-4 case are `mismatch` (author) instead of not evaluated | R7-04, R8-12, R9-01, TYPEEQ, MULTI, R3-REG (wrong) |
| G20 | after the result is complete, the original report's case list is reversed in place | NOMUTATE (wrong) |
| G21 | non-encodable member names are written raw into diagnostics | DIAG-SAFE (wrong) |
| G22 | duplicate identity uses serialization without sorted members | R8-33 (wrong) |
| G23 | admitted retries ordered by input position instead of `sequence` | PERMUTE (wrong) |

## 8. Pass criteria and runtime

`check-a4-r4.py` prints one line per check, per fault and for the clean rerun, then `check-a4-r4: N/T as predicted (C/95 checks, F/23 faults, clean rerun R/1)` and exits 0 only when everything is as predicted. It is run under `python3 -B` and `python3 -B -O`; it contains no `assert` statement and neither does `account4.py` (AUDIT4). HIST-R3 runs concurrently as a subprocess (it takes as long as the Repair 3 checker, about 6–10 minutes on this host); the Repair 4 checks and faults run meanwhile. Timing lines are excluded from every comparison.

## 9. Limitations known before execution

- The pools and the two worlds are bounded; a generated count is not a proof. SUBST mutates one position at a time; combined defects are covered by named cases and MULTI.
- REPEAT compares two runs in one process; non-determinism that differs only between processes (such as hash randomization) would need the clean-checkout double run of the submission (performed there) to be seen. No fault targets REPEAT.
- A refused record's echoed `attemptId`/`sequence` is `null` for both a missing and a present-`null` member (Repair 3 projection, unchanged); the diagnostics distinguish them (R8-28/R8-29).
- Node 22 and Node 24 are not installed; only Node v20.20.0 is available.
