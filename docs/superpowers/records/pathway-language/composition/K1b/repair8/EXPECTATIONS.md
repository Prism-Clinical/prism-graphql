# PLAN repair 8 — expectations (frozen before any change)

Committed after the claim (`0e7f4f08`) and before any change to `check-batches.py`, the parts ledger, the prompts or the README. Every row is derived from [D-K1b-4](../../DECISIONS.md#4-raised-decisions) items 6–7, the [reopening](../../reviews/K1b/PLAN.md) and the accepted K1a amendment (PROTOCOL r3 §17; `check-records.py` `REC_NUM`, `GRP_NUM`, `id_key`), not from the implementation. Observed results go in [PLAN.md Repair 8](../../artifacts/K1b/PLAN.md); a row that turns out wrong is reported there as a discrepancy and never edited here. The Repair 7 expectations (PLAN.md X3–X8, `K1b/repair7/`) and the frozen K1b.7b expectations (`artifacts/K1b/K1b.7b.md`, committed `0fadafb9`) are unchanged by this repair.

Reproduction of the limits on the pre-claim checker: [`reproduce-limits.py`](reproduce-limits.py), output [`reproduce-limits.txt`](reproduce-limits.txt). Base compatibility snapshot: [`compat.py`](compat.py), output [`compat-base.txt`](compat-base.txt).

## A. Identifier grammar (ASCII, case-sensitive, canonical, unbounded)

Suffix grammars, identical in meaning to K1a §17:

| Kind | Canonical suffix | Valid boundary examples | Invalid examples (each rejected, never normalized) |
|---|---|---|---|
| record `HDP-R` | `00[1-9]` \| `0[1-9][0-9]` \| `[1-9][0-9]{2,}` | R001 R009 R010 R099 R100 R229 R230 R599 R600 R999 R1000 R1100 R1399 R1400 R2299 R2300 R2599 R2600 R10000, R1 followed by 5,000 zeros | R000 R00 R0 R1 R01 R99 R0001 R0100 R0999 R01000 R-1 R+100 R1e3 R100.0 R1_000 R100a, leading/trailing space, trailing newline, Arabic-Indic R١٢٣, fullwidth R１２３, Devanagari R१००, mixed R1٠00 and R10０, lower-case `hdp-R100` / `HDP-r100`, wrong prefix `HPD-R100`, `HDP-R`, `HDP-RR100`, a 5,001-digit suffix with a leading zero |
| group `HDP-G` | `0[1-9]` \| `[1-9][0-9]+` | G01 G09 G10 G99 G100 G999 G1000, G1 followed by 5,000 zeros | G00 G0 G1 G001 G010 G099 G0100, Unicode and mixed digits, `HDP-g10`, `HDP-G-1` |
| change `C-7x-` (x = the declaring part's letter) | `0[1-9]` \| `[1-9][0-9]+` | C-7c-01 C-7c-09 C-7c-10 C-7c-99 C-7c-100 C-7c-999 C-7c-1000, 5,001 digits | C-7c-00 C-7c-0 C-7c-1 C-7c-001 C-7c-010 C-7c-0100, Unicode and mixed digits, `C-7C-100`, `c-7c-100`, `C-7c-+100`, `C-7c-100a`, surrounding spaces, `C-7d-100` declared by K1b.7c |

`XD-7x-` keeps the Repair 7 grammar unchanged.

## B. Ordering and comparison

- Order of canonical suffixes = (number of digits, digit string). Expected sorted order of the sample above: R001 < R009 < R010 < R099 < R100 < R229 < R230 < R599 < R600 < R999 < R1000 < R1100 < R1399 < R1400 < R2299 < R2300 < R2599 < R2600 < R10000 < R1(5,000 zeros). Same for groups (G09 < G10 < G99 < G100 < G999 < G1000) and change IDs.
- No comparison converts a suffix with `int()`: with `sys.set_int_max_str_digits(640)` in force, ownership and ordering of 5,001-digit suffixes complete without `ValueError` and give the expected results.
- No fixed-width slice: `HDP-R1100` is never read as `HDP-R100`; `HDP-R1229` is never inside K1b.7a.

## C. Allocation (the approved table) and ownership

| Part | Lines | Record IDs | Capacity |
|---|---|---|---|
| K1b.7a | 1–382 | `HDP-R001–HDP-R229` | 229 (unchanged; digest `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`) |
| K1b.7b | 383–550 | `HDP-R230–HDP-R599` | 370 |
| K1b.7c | 551–983 | `HDP-R600–HDP-R1399` | 800 |
| K1b.7d | 984–1428 | `HDP-R1400–HDP-R2299` | 900 |
| K1b.7e | 1429–1678 | `HDP-R2300–HDP-R2599` | 300 |

`HDP-R2600` upward: unallocated (owned by no part). Expected ownership: R229→7a, R230→7b, R599→7b, R600→7c, R999→7c, R1000→7c, R1100→7c, R1399→7c, R1400→7d, R2299→7d, R2300→7e, R2599→7e, R2600→none, R10000→none, 5,001-digit→none, any non-canonical alias (R0999, R0600, R000, Unicode)→none.

Ledger cells: a block parses only if both ends are canonical record IDs with the source prefix; `lo ≤ hi`; each block starts after the previous block ends. Expected rejections (`parts:` error): overlap (`HDP-R599–HDP-R1399` for 7c), out of order (`HDP-R300–HDP-R2299` for 7d), reversed (`HDP-R1399–HDP-R600`), an alias end (`HDP-R0600–…`, `…–HDP-R01399`), `HDP-R000` start, Unicode digits, wrong prefix. A gap between blocks stays accepted by the checker, as before this repair (no new allocation policy); the approved table is pinned by control C01 and the scope rule of section F.

## D. Expected control outcomes (named `repair8 …` in `check-batches.py --self-test`)

Unit controls (pure functions of the repaired checker, no fixture): every valid identifier of section A accepted; every invalid one rejected without an exception; the section B order for 10 deterministic shuffles (seeded `random.Random(8)`); ownership of section C on the real ledger; the 5,001-digit and `int_max_str_digits(640)` cases.

Pack controls (synthetic fixture packs built from the real ledger, so synthetic part-first records are R001, R230, R600, R1400, R2300):

| ID | Situation | Expected |
|---|---|---|
| C01 | real ledger | exactly the section C cells; K1b.7a digest cell `db3a7cae…` |
| C02 | `--digest K1b.7a` on the real pack | `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e` |
| P01–P08 | a part record renamed to each in-block boundary: 7b R231→R599; 7c R601→R999, R1000, R1100, R1399; 7d R1401→R2299; 7e R2301→R2599; plus the lifecycle with all five parts | valid, next action unchanged |
| P09 | `--partial K1b.7c` with 7c records R600 and R1399 | valid partial (no error) |
| P10 | cross-part join: 7d's origin record and its recorded XD row both use a widened ID (R1400 renamed R1999 in the file and in every ledger row) | valid |
| P11 | groups: G99 on two 7b records and G100 on two 7c records; G999/G1000 likewise | valid |
| P12 | earlier-part changes declared as C-7c-100 and C-7c-101; C-7c-99 with C-7c-100; C-7c-1000 | valid |
| P13 | later-reference update: K1b.7b repair retires R231 as R599 (block end) with the later reference updated and declared | valid |
| N01 | 7c record R1400 (7d's block) | `hdp: HDP-R1400 lies in K1b.7c but outside its record block` |
| N02 | 7e record R2600 | `hdp: HDP-R2600 lies in K1b.7e but outside its record block` |
| N03 | 7b record R600 | `hdp: HDP-R600 lies in K1b.7b but outside its record block` |
| N04 | 7c record R599 | `hdp: HDP-R599 lies in K1b.7c but outside its record block` |
| N05 | 7c record `HDP-R0601`, `HDP-R01399`, `HDP-R000`, `HDP-R١٤٠١` | `identity: record id '<id>' does not use the pinned prefix HDP` (with no `hdp:` block error and no exception) |
| N06 | group `HDP-G0100`, `HDP-G00`, `HDP-G١٠٠` | `identity: group id` |
| N07 | change IDs C-7c-00, C-7c-0100, C-7c-١٠٠, C-7d-100 declared by K1b.7c | `changes: artifacts/K1b/K1b.7c.md <id>: change id is not` |
| N08 | duplicate change ID C-7c-100 | `duplicate change id` |
| N09 | later-reference update whose retired old target is `HDP-R1231` (valid syntax, K1b.7c's block) in K1b.7b's table | `the old target is not an ID of K1b.7b's block` |
| N10 | a recorded XD row naming `HDP-R1999` absent from the file | `xd: <id> is recorded but HDP-R1999 is not a record in the file` |
| N11 | accepted K1b.7a record R002 renamed R1002 | `preserve: K1b.7a` and `hdp: HDP-R1002 lies in K1b.7a but outside its record block` |
| N12 | ledger overlap / out of order / reversed / alias end / R000 start / Unicode / wrong prefix (section C) | `parts: <part> record block` |
| N13 | Repair 7 P09 (31 carried + 197 new = 228 rows) | unchanged: valid, next `review K1b.7b` |

## E. Compatibility

- `compat.py` output after the repair (candidate, before the tracker moves to in-review) is byte-identical to [`compat-base.txt`](compat-base.txt): 10/10 corpus hashes, 5/5 pins, the seven complete files pass, the HDP file fails only on the expected `E-COVER` (coverage ends at 382), `check-records --self-test` 198/198, K1a id-controls 140/140, `check-batches` 0 errors, `--next` `continue PLAN (active claim)`, `--digest K1b.7a` `db3a7cae…`, `--partial K1b.7a` and `--partial K1b.7b` the same two coverage errors through line 550, check-pack 0 errors.
- All 501 pre-existing self-test controls pass under the new ledger. Expected necessary edits to pre-existing controls: only synthetic record IDs that follow the moved blocks (R340→R600, R341→R601, R610→R1400, R611→R1401, R612→R1402, R919→R2299, R920→R2300) and the block cells quoted in control text; no assertion is removed or weakened. Each such edit is listed in PLAN.md.
- The lifecycle (27 states), `--self-test` and the unit controls pass under `python3 -I` and `python3 -I -O`; the unit controls also pass under a Python whose default `int_max_str_digits` limit (4300) is in force.
- The historical K1b.7a verifier (`artifacts/K1b/K1b.7a.md`, `int(r["id"][-3:])`) is unchanged; its suffix slice is reproduced (L8) and documented as not reusable.
- Prior PLAN fault campaigns (`K1b/repair4/faults.py`, `K1b/repair5/faults.py`, `K1b/repair7/faults.py`) still detect every fault, or a lost anchor is reported as a harness-anchor discrepancy (not a regression) with the replacement shown.

## F. Scope

`--scope PLAN 0f014d475afd0361b4bf4afc96f6db0a3db0a249 HEAD` reports 0 errors. The planning scope is narrowed so that, for a ledger row that exists at the base:

| Planning change | Expected |
|---|---|
| a queued or unexecuted part's `Record IDs` cell | allowed |
| any part's `Lines` cell (a source boundary) | `scope: PLAN (planning) changes the source lines of <part> in the K1b.7 parts ledger` |
| any cell of a row that carries a region SHA-256 at the base (K1b.7a) | `scope: PLAN (planning) changes the K1b.7 parts ledger row of <part>, which carries a region SHA-256` |
| another batch row's state or evidence | unchanged rule: `changes batch tracker row` |
| an extraction part changing another part's ledger row | unchanged rule |

## G. Planned faults (`K1b/repair8/faults.py`)

Each patches an isolated copy (composition/ + corpus/, checker at `composition/K1b/check-batches.py`), runs the named control alone, and must FAIL by that control's assertion (exit 1, `FAIL: <control>`, no traceback, syntax error, fixture-setup failure or "unexpected exception"); the unpatched copy passes the same control before and after; under `-I` and `-I -O`.

| Fault | Mutation | Intended failing control |
|---|---|---|
| F01 | ledger block parser back to three digits | P02 (R1000 in K1b.7c) |
| F02 | record suffix admits `000` | unit rejects HDP-R000 |
| F03 | record suffix admits one leading zero on widened IDs | unit rejects HDP-R0999 |
| F04 | record suffix uses Unicode `\d` | unit rejects HDP-R١٢٣ |
| F05 | group suffix admits `00` | unit rejects HDP-G00 |
| F06 | group suffix back to two digits | P11 (G100) |
| F07 | change suffix back to two digits | P12 (C-7c-100) |
| F08 | change suffix admits `00` | unit rejects C-7c-00 |
| F09 | change ID ignores the declaring part | N07 C-7d-100 |
| F10 | ordering by plain string | unit order |
| F11 | comparison through `int()` | unit int-limit control |
| F12 | ownership by the last three digits | unit owner HDP-R1100 → K1b.7c |
| F13 | block-membership check of the records file removed | N01 |
| F14 | records-file identity back to three digits | P03 (R1000 renamed in K1b.7c) |
| F15 | planning scope: frozen ledger row rule removed | scope K1b.7a row |
| F16 | planning scope: source-lines rule removed | scope Lines cell |
| F17 | update old-target membership by last three digits | N09 |
| F18 | blocks may overlap (start compared with previous start) | N12 overlap |
| F19 | alias block ends accepted (Unicode / leading zero) | N12 alias end |
| F20 | change IDs not checked for duplicates | N08 |

Expected: 20 faults × 2 interpreters = 40 detected runs, each with clean positive controls before and after.

## H. Post-acceptance simulation (`K1b/repair8/resume-sim.py`, disposable copy only)

After simulating the reviewer's acceptance (PLAN row `accepted`, a `**Verdict — accepted**` line appended to the copy's `reviews/K1b/PLAN.md`): `check-batches.py` 0 errors; `--next` = `repair K1b.7b`; K1b.7b's blocker section and its committed expectations are present and unchanged (same SHA-256 as the real tree); `--digest K1b.7a` = `db3a7cae…`; part ownership gives R230 and R599 to K1b.7b and the section C blocks to 7c–7e; a claim of K1b.7c, K1b.7d, K1b.7e or K1b.8 in the copy is rejected by the serial/requires rules; the real tree is unchanged (`git status` clean apart from this repair's files).
