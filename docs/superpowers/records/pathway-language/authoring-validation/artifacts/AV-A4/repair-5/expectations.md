# AV-A4 Repair 5 — expectations (committed before the corrected accounting)

Review: independent re-review 4 (commit `42ed747b85259da92141f122efceb159b485d164`, target `835a93a8`), blocking findings **R10** (envelope member order decides duplicate identity for deep valid records), **R11** (handling rejected input can abort accounting), **R12** (a member name can make an envelope defect look like a report defect) and optional **O1** (portable historical regression check). Pre-claim head `42ed747b85259da92141f122efceb159b485d164`; claim `177c6735e8aa91392416eebab4f0d9470977bbe0`.

Committed **before** `account5.py` or `check-a4-r5.py` exists: this file, `controls5.py` (input builders, hand-typed expected projections, historical-comparison controls and fault predictions) and `repro/` (scripts and their outputs against Repair 4). None imports the corrected implementation. A wrong prediction will be recorded as a discrepancy in the artifact; neither the prediction nor the check will be edited.

Settled and preserved (re-review 4): R3–R9 resolved; D-R3-P1…P4 and D-R4-P1, D-R4-P2 accepted prediction errors; J-R3-1, J-R4-1, J-R4-2 consistent with the accepted requirements. Q1/Q2 unchanged. D-AV-08 stays `proposed`; the SPEC §6.10 planning amendment stays deferred. Everything under `repair-1/` … `repair-4/` and the original AV-A4 files stays byte-identical. All data are synthetic.

## 0. Reproductions before any change (Python 3.12.3, Node v20.20.0)

`repro/reviewer-r4.py` is the re-review 4 block verbatim (output `repro/reviewer-r4-before.txt`):

| Reviewer case | account4 (before) |
|---|---|
| R10 depth 56, `[t,t]` and `[t, reversed envelope]` | both `ATTEMPT-ID-DUPLICATE` ×2, no view |
| R10 depth 57, 63, 64, `[t,t]` | `ATTEMPT-ID-DUPLICATE` ×2 |
| R10 depth 57, 63, 64, reversed envelope | `ATTEMPT-ID-CONFLICT` ×2 (**defect**) |
| R11 5 000-deep `actual` in retry `bad` next to `r` | `RETRY-REPORT-INVALID`, sibling `8/8` on 3.12.3 (re-review 4: `RecursionError` on 3.10.5) |
| R11 `10**5000` there | `ValueError` (4 300-digit limit) (**defect**) |
| R12 `other` | `ATTEMPT-RECORD-INVALID`, `8/8` |
| R12 `report/abc`, `report:foo` | `ATTEMPT-RECORD-INVALID` + spurious `RETRY-REPORT-INVALID` (**defect**) |
| R11 parser-accepted 991-deep `extra`, same attemptId as `r` | `a1/1 ATTEMPT-ID-CONFLICT`, `a1/2 ATTEMPT-ID-CONFLICT + ATTEMPT-RECORD-INVALID`, no view. Correct on 3.12.3 by accident: the repr fallback still runs, it just does not overflow at this depth |

Supplementary (`repro/controls-run.py` with account4, `repro/controls-before.txt`): 24/37 controls as expected. The 13 that differ are exactly the defects: R10-57/63/64-REV, R10-NEST-REV, R11-DUP-SAME (conflict instead of duplicate); R11-DEEP20000 (`RecursionError` in `repr` — the 3.12 analogue of the reviewer's 3.10 crash, since 3.12.3's `repr` overflows between 5 000 and 20 000 levels); R11-INT, R11-DUP-SAME-INT (`ValueError`); R12-SLASH, R12-COLON (spurious report code); R12-SLASH, R12-TILDE, R12-BOTH, R12-NESTED-SLASH (unescaped pointer).

O1 (`repro/o1-before.py`, output `o1-before.txt`): Repair 4's unedited `hist_r3_finish` applied to the recorded Repair 3 output passes as recorded, and with only the header changed to `node v24.12.0; python 3.10.5` gives `FAIL HIST-R3: output differs from artifacts/AV-A4/repair-3/runs/run-final.txt at line 1 (160 vs 160 lines)` — the 116/119 of re-review 4.

## 1. Root causes (from the code, before repair)

- **R10.** `scanon` (account4 lines 44–65) uses canonical JSON only when `jsonable` sees nesting ≤ 64 counted from the **whole value**. `ident` passes the whole record (field value + 8 levels of envelope and report), so a field value nested 57–64 levels — valid under `vocab_value`'s field-relative limit 64 — sends the record to `"!dict:" + repr(...)`, which keeps insertion order.
- **R11.** The same fallback and the refused-entry sort key `_c = scanon(r)` (line 980) render every refused record: `repr` recurses (overflow on deep input) and `json.dumps` converts integers to decimal (4 300-digit limit) — after the record is already refused.
- **R12.** `validate_record` (lines 577–582) decides ownership by the prefixes `/report:` and `/report/` of the rendered diagnostic, and `unicode_diagnostics`/`unknown_member` write member names unescaped, so `/report/abc` and `/report:foo` look like report positions.

## 2. Corrections to be made (rules; no new scoring, vocabulary or limit)

- **C1 (R10, R11).** `scanon` becomes one iterative (explicit-stack) canonical encoder. For JSON values at **any** depth it produces exactly the text of `json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":"))` (so every existing comparison, ordering and multiset rule is unchanged), without recursion and without a depth threshold. Integers are written in decimal only when their bit length is at most 1 920 (decimal length < 640, the smallest digit limit Python allows); larger integers are written as a tagged hexadecimal text (`!int:x…`), which needs no decimal conversion and cannot equal any JSON text. Non-JSON Python values (non-finite floats, tuples, sets, dictionaries with non-string keys, other objects) get tagged structural texts; `repr` is not used. `jeq`, `ident`, the sequence-duplicate test and the refused ordering all use it. No fingerprint, digest or limit changes; the 64-level field-value limit stays.
- **C2 (R12).** `unicode_diagnostics` carries the top-level member under which each violation lies as data, next to the rendered text. A violation is a report violation exactly when that member is `report`; everything else (including a name like `report/abc`) is an envelope violation (`ATTEMPT-RECORD-INVALID`). Member names are escaped as JSON Pointer tokens (`~` → `~0`, then `/` → `~1`) in every rendered pointer, including unknown-member diagnostics. Non-encodable member names stay reported at the containing object and are never written. Independent rules still add their own codes (J-R4-1).
- **C3 (O1).** A new portable comparison of the historical checkers (in `check-a4-r5.py`, §5); historical files unchanged.

## 3. Duplicate classifications and scoring effects

Duplicate identity is unchanged in meaning: two records with the same `attemptId` are duplicates when they are equal JSON values after removing `label` (member order irrelevant at every level, array order significant, JSON types distinct); otherwise conflicting. Every member of a duplicate or conflicting group is refused (Repair 3 R6, unchanged). Refusal of a malformed retry never affects an independent valid retry, so the sibling keeps `8/8`; the original measure is computed from the original alone (`partial`, score `null`, 4 matches + 4 not evaluated in world R2-01).

## 4. Focused controls (`controls5.CONTROLS`, 37)

Projection: `{"outcome", "refused": [[attemptId, sequence, reasons]], "score": retry score or null, "pointers": sorted distinct pointers of all refusal diagnostics}` — the exact expected values are in `controls5.py`. World R2-01: original `a0` (case `missing` engine defect), valid retry `a1`/1 (supplies 4 items, `8/8`).

| Group | Controls | Expected |
|---|---|---|
| R10 depth | R10-{56,57,63,64}-SAME, -REV (reviewer construction, field nested *n*) | `a1/1 [DUPLICATE]` ×2, no view |
| R10 nested order | R10-NEST-REV (60-level objects, every object reversed at every level) | duplicate ×2 |
| R10 content | R10-CONTENT (innermost 0 vs 1, 60 levels), R10-TRUE1 (`true` vs `1`), R10-ARRAY (`[0,1]` vs `[1,0]`) | `[CONFLICT]` ×2 |
| R10 label | R10-LABEL (labels `first`/`second`, deep value) | duplicate ×2 |
| R11 sibling | R11-DEEP5000, R11-DEEP20000, R11-INT (`10**5000`) in `bad`/2 `actual` | `bad/2 [RETRY-REPORT-INVALID]` at `…/fields/0/actual`, sibling `8/8` |
| R11 parser-accepted | R11-NEAR (reviewer's 991-deep `extra`) | `a1/1 [CONFLICT]`, `a1/2 [CONFLICT, RECORD-INVALID]` at `/extra`, no view |
| R11 duplicate group | R11-DUP-CONFLICT (`a1`/2 with 5 000-deep `actual` next to `a1`/1) | `[CONFLICT]`, `[CONFLICT, REPORT-INVALID]`, no view |
| | R11-DUP-SAME, R11-DUP-SAME-INT (two equal malformed `bad`/2, second with reversed envelope and field members) | `[DUPLICATE, REPORT-INVALID]` ×2, sibling `8/8` |
| R11 boundary | R11-BOUND64 (valid retry, recovered field nested 64) | admitted, `8/8` |
| | R11-BOUND65 alone / R11-BOUND65-SIBLING | refused `[REPORT-INVALID]` at `…/cases/1/items/0/fields/0/expected` and `/actual`; no view / sibling `8/8` |
| R11 integers | R11-INT-SAFE (2⁵³−1), R11-INT-NEG-SAFE (−(2⁵³−1)) / R11-INT-UNSAFE (2⁵³) | admitted `8/8` / refused `[REPORT-INVALID]` |
| R12 envelope | R12-OTHER, -SLASH (`report/abc`), -COLON (`report:foo`), -TILDE (`report~foo`), -BOTH (`report~1/x`) holding `"\ud800"` | `bad/2 [RECORD-INVALID]` only, pointer `/other`, `/report~1abc`, `/report:foo`, `/report~0foo`, `/report~01~1x`; sibling `8/8` |
| R12 names | R12-NAME-ENV (top-level name `"\ud800x"`) / R12-NAME-REP (same name inside `report`) | `[RECORD-INVALID]` at `""` / `[REPORT-INVALID]` at `/report` |
| R12 report | R12-NESTED (`reason` `"\ud800"`), R12-NESTED-SLASH (report member `x/y`) | `[REPORT-INVALID]` at `…/fields/0/reason` / `/report/x~1y` |
| R12 sequence (J-R4-1) | R12-SEQ (`sequence` `"\ud800"`) | `bad/"\ud800" [RECORD-INVALID, SEQUENCE-INVALID]` at `/sequence` |
| R12 valid | R12-SUPP (U+1F600 in label and a report reason) | admitted, `8/8` |

Properties over all 37 controls (clean runs only): **NO-EXCEPTION**, **NOMUTATE** (inputs equal a freshly built copy, compared by the checker's own iterative equality), **PERMUTE** (every order of the retries gives the same full output), **REPEAT**, **ORIG-FIXED** (original measure equal to the run without retries), **DIAG-SAFE** (diagnostics encodable).

Other checks: **REVIEWER-AFTER** — `repro/reviewer-r4-after.py` (module path only changed) prints exactly: 8 × `[['ATTEMPT-ID-DUPLICATE'], ['ATTEMPT-ID-DUPLICATE']] None`; 2 × `[['RETRY-REPORT-INVALID']] 8/8`; 3 × `[['ATTEMPT-RECORD-INVALID']] 8/8`; `[['ATTEMPT-ID-CONFLICT'], ['ATTEMPT-ID-CONFLICT', 'ATTEMPT-RECORD-INVALID']] None`. **ENCODER-EQ** — the new `scanon` equals `json.dumps(sort_keys=True, ensure_ascii=False, separators=(",",":"))` on every input record of the 75 named Repair 4 cases and on values nested 60 and 500 levels. **AUDIT5** — outside fault branches `account5.py` has no `assert`, no `repr(`, no `sys.setrecursionlimit`/`set_int_max_str_digits`, no bare or `except Exception` handler, plus the AUDIT4 rules. **R4-REG** — the unedited Repair 4 suite (`check-a4-r4.run_checks(None, True)`) with its accounting bound to `account5.py`: every check passes except **SUBST-RETRY**, whose note must be byte-identical to `repair-4/runs/run-final.txt` line 81 (D-R4-P1, 5 of 6 390); AUDIT4 (which parses `account4.py`) and HIST-R3 are excluded; R3-REG inside it must give 109/109.

## 5. O1 — portable historical comparison

`check-a4-r5.py` runs `repair-3/check-a4-r3.py` and `repair-4/check-a4-r4.py` unchanged (`python3 -B`, so the recorded optimization mode 0) and compares each with its recorded run (`repair-3/runs/run-final.txt`, `repair-4/runs/run-final.txt`):

1. Line 1 must match exactly `node v<d.d.d>; python <d.d.d>; optimize <d>` and name the runtime measured by the harness (`node --version`, `platform.python_version()`); a missing, malformed, extra-field or different-runtime header is rejected. `optimize` must be `0`. The version values may differ from the reference.
2. All other lines must equal the reference after the existing timing substitution `\d+\.\d s` → `N s` only.
3. Independently, the exit code (1 for both), stderr (empty), the summary line, the set of `FAIL` lines and the fault-line counts are verified: Repair 3 `148/152`, 110/110 checks, 33 fault lines all with hits and a failing check, failing exactly F14 F17 F18 F24; Repair 4 `117/119`, failing exactly `SUBST-RETRY` and `fault G09`, campaign `detected 23/23`.
4. **Accepted deviation A-R4-HDR**: only when the header versions differ from the reference versions, Repair 4 may instead show `FAIL HIST-R3: output differs from artifacts/AV-A4/repair-3/runs/run-final.txt at line 1 (160 vs 160 lines)` and summary `check-a4-r4: 116/119 as predicted (93/95 checks, 22/23 faults, clean rerun 1/1); not as predicted: ['SUBST-RETRY', 'HIST-R3', 'G09']` — the header-only discrepancy of re-review 4. The same run's separate Repair 3 comparison must then pass. Any other form is a regression.

Verdict labels: `exact`, `runtime-only`, `A-R4-HDR`. On this host the fresh runs are expected `exact` for both. The 22 `HIST_CONTROLS` (recorded text with one edit, `controls5.py`) expect: accept — H-REF-R3/R4 (`exact`), H-RUNTIME-R3/R4 (`runtime-only`), H-R4-116 (`A-R4-HDR`), H-TIMING-R3/R4 (`exact`); reject — H-R4-116-SAMEHDR, H-R4-116-LINE5, H-OPT-R3/R4, H-SUBST-R3/R4, H-EXTRA-FAIL-R3/R4, H-EXIT-R3/R4, H-HDR-MISSING/-MALFORMED/-EXTRA/-UNEXPECTED, H-STDERR-R3.

## 6. Faults (switches; one in-process run of the 37 controls and 22 historical controls each)

A fault counts as detected only if its switch hit (the defective behaviour differed from the correct one), the listed controls fail in the listed way, every other control passes, and the clean run before and after is identical. Exceptions are the predicted failure where named.

| Fault | Reintroduced defect | Must fail (mode) |
|---|---|---|
| F01 | `ident` uses insertion-order `repr` when the record is nested > 64 | R10-57/63/64-REV, R10-NEST-REV, R11-DUP-SAME (wrong: conflict). 3.12.3's `repr` handles 5 000 levels |
| F02 | `ident` ignores content nested deeper than 16 levels | R10-CONTENT, R10-TRUE1, R10-ARRAY (wrong: duplicate) |
| F03 | refused-entry key rendered by a recursive encoder | R11-DEEP5000, R11-DEEP20000, R11-NEAR, R11-DUP-CONFLICT, R11-DUP-SAME (`RecursionError`) |
| F04 | integers always converted to decimal | R11-INT, R11-DUP-SAME-INT (`ValueError`) |
| F05 | ownership from rendered prefixes `/report:` `/report/` | R12-COLON only (wrong: extra code); escaped `report/abc` no longer has the prefix |
| F06 | member names not escaped | R12-SLASH, R12-TILDE, R12-BOTH, R12-NESTED-SLASH (wrong pointer; codes right) |
| F07 | historical header compared literally | H-RUNTIME-R3, H-RUNTIME-R4, H-R4-116 (wrong: rejected) |
| F08 | historical line-by-line comparison skipped (counts kept) | H-SUBST-R3, H-SUBST-R4, H-R4-116-LINE5 (wrong: accepted) |

REVIEWER-AFTER, the properties, R4-REG and the fresh historical runs are not part of fault runs.

## 7. Checker result expected

`check-a4-r5.py` exits 0 when all 37 controls, 22 historical controls, 6 properties, REVIEWER-AFTER, ENCODER-EQ, AUDIT5, R4-REG, HIST-R3 and HIST-R4 pass, all 8 faults behave as in §6 and the clean rerun is identical. Runtime: Python 3.12.3 and Node v20.20.0 only; Python 3.10 is not installed and is not exercised.
