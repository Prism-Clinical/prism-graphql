# K1b PLAN repair 9 — frozen expectations

Written and committed before any change to `K1b/check-batches.py`. Scope: findings F1 and F2 of the independent Repair 8 review (`reviews/K1b/PLAN.md`, ae18b8ef). Pre-claim `ae18b8efd1983c1bdf4395e0ac20156083ca5d32`; claim `6347cc9f`. Nothing below changes an allocation, a source boundary, the gap policy, group continuity, the K1a methodology or lock, or any evidence. The K1b.7a digest stays `db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`. `K1b/repair8/` stays byte-identical.

A wrong prediction is kept here and explained in the Repair 9 section of `artifacts/K1b/PLAN.md`.

## A. Reproductions (before any change)

[`reproduce-findings.py`](reproduce-findings.py) clones a commit into a temporary directory and mutates only the clone. Output at `b4a0f322`: [`reproduce-before.txt`](reproduce-before.txt).

| Case | Mutation | Command | Observed at b4a0f322 |
|---|---|---|---|
| F1a | `HDP-R230–HDP-R599` → `HDP-R230–XYZ-R599` in the tracker ledger and in `prompts/K1b.7b.md` (matching metadata) | `check-batches.py` | exit 0, `check-batches: 0 error(s)` — **the defect** |
| F1b | same | `--self-test 'C01 real'` | exit 1: C01 fails because the table differs from the pinned one. This is a pin on today's table, not grammar validation |
| F1c | tracker ledger only (prompt keeps `HDP-R599`) | `check-batches.py` | exit 1, only `prompts/K1b.7b: Record IDs … != …`: the prompt-consistency check, not the parts check |
| F2 | K1b.7b ledger digest `—` → 64 ASCII zeros, committed locally | `--scope PLAN 0f014d47 HEAD`; `check-batches.py`; `--self-test 'C01 real'`; `--self-test 'C02 --digest'` | exits 0, 0, 0, 0 — **the defect** |

Root causes:
- F1: `id_block` matches `[A-Z0-9]+-R…` at both ends and discards both prefixes. `parts_shape` then tests only `startswith(prefix + "-R")`, which is the lower end.
- F2: `scope_errors` (planning) reports a changed ledger row only if its base digest is non-empty, and skips rows absent on either side. K1b.7b is `changes-requested`, so the ordinary check's `queued`/`ready` digest guard does not apply.

## B. Accepted rules applied

1. README §8.1.1: the K1b.7 parts ledger is the single source of the record-ID blocks. The source inventory pins the prefix `HDP` for K1b.7 (column `Prefix`). K1a PROTOCOL r3 §17: canonical ASCII suffix `REC_NUM`; IDs are case-sensitive and nothing is normalized. A block is two record IDs, each `<inventory prefix>-R<canonical number>`, joined by `–` or `-` with optional whitespace.
2. README §6.1, planning "Never": a part's source lines; any cell of a row that carries a region SHA-256; only unexecuted parts' record blocks may be reallocated. This means the `Record IDs` cell is the only ledger cell a planning amendment may change. It never creates, replaces or erases region-digest evidence, and it never removes an existing row. Region digests are written by the part's own extraction or repair (README §6.1 extraction column, §8.1.2).
3. README §8.1.7: a later-reference update retires an ID of the repaired part's block. A retired ID is a record ID, so it carries the inventory prefix.

No new allocation policy, identifier semantics or owner decision.

## C. F1 — expected behavior

- `id_block(text, prefix)` requires the same `prefix` pattern at both endpoints. `load()` passes `re.escape(<inventory prefix of K1b.7>)`, so a ledger block whose endpoint has a wrong, lowercase, mixed-case, missing or extended prefix parses to `None`. No consumer (ownership `part_of_id`, membership, update checks, fixtures) can then derive a position from its numeric suffix alone. The default pattern `[A-Z0-9]+` stays for callers that use only raw cells.
- `parts_shape` reports a `None` block as `parts: <part> record block '<raw>' is malformed or does not use the inventory prefix HDP at both ends …`. An order or overlap problem is reported as `parts: <part> record block '<raw>' does not follow the previous block …`. Both begin `parts: <part> record block`, as the Repair 8 N12 controls expect. The lower-end `startswith` test is removed; the parser is the single boundary.
- Unchanged: both separators, `\s*` around the separator, canonical suffixes, widths beyond R999, `id_key` order, overlap test (`b[0] <= prev`), the gap policy, record-identity and ownership protections.

### C.1 Unit controls (`repair9 unit F1 …`, prefix `re.escape("HDP")`)

| Expect | Cells |
|---|---|
| parse (9) | `HDP-R001–HDP-R229` → ((3,'001'),(3,'229')); `HDP-R230–HDP-R599`; `HDP-R600–HDP-R1399`; `HDP-R1400–HDP-R2299`; `HDP-R2300–HDP-R2599`; `HDP-R998–HDP-R1001` (crosses R999/R1000) → ((3,'998'),(4,'1001')); `HDP-R230-HDP-R599` (hyphen); `HDP-R230 – HDP-R599` (spaces); `H.P-R230–H.P-R599` with prefix `re.escape("H.P")` |
| None (18) | 1 `XYZ-R230–HDP-R599`; 2 `HDP-R230–XYZ-R599`; 3 `XYZ-R230–XYZ-R599`; 4 `XYZ-R230–ABC-R599`; 5 `hdp-R230–hdp-R599`, `HDP-R230–hdp-R599`; 6 `Hdp-R230–HDP-R599`, `HDP-R230–HdP-R599`; 7 `HDP-R230–R599`, `R230–HDP-R599`, `-R230–HDP-R599`; 8 `HDP-R230–HDPX-R599`, `XHDP-R230–HDP-R599`, `HDP-R230–HDP-HDP-R599`; 9 `HDP-R600–XYZ-R1399`, `HDP-R1400–HDQ-R2299`; 10 `HDP-R2300–HDQ-R2599`; literal prefix: `HXP-R230–HXP-R599` with `re.escape("H.P")` |
| other (2) | default pattern still parses `XYZ-R230–XYZ-R599` (raw-only callers unchanged); `parts_ledger(text, re.escape("HDP"))` on a ledger with `HDP-R230–XYZ-R599` gives K1b.7b block None and the other four parsed |

### C.2 Pack controls (synthetic fixture packs, ordinary check)

Fixture state: K1b.7c in review (`parts(2, "in-review")`). Q01–Q12 edit the ledger cell and the part prompt's `Record IDs` field identically. A negative must report `parts: <part> record block` and **no** `prompts/` error, which proves the parts check alone detects it.

| Control | Part, cell | Expect |
|---|---|---|
| Q01 (reviewer F1) | K1b.7b `HDP-R230–XYZ-R599` | parts error, no prompts error |
| Q02 | K1b.7b `XYZ-R230–HDP-R599` | same |
| Q03 | K1b.7b `XYZ-R230–XYZ-R599` | same |
| Q04 | K1b.7c `XYZ-R600–ABC-R1399` | same |
| Q05 | K1b.7c `hdp-R600–hdp-R1399` | same |
| Q06 | K1b.7c `HDP-R600–Hdp-R1399` | same |
| Q07 | K1b.7c `HDP-R600–R1399` | same |
| Q08 | K1b.7c `HDP-R600–HDPX-R1399` | same |
| Q09 | K1b.7c `HDP-R600–XYZ-R1399` (upper above R999) | same |
| Q10 | K1b.7e `HDP-R2300–HDQ-R2599` (otherwise the approved allocation) | same |
| Q11 | K1b.7c `HDP-R600-HDP-R1399` (hyphen) | valid, `review K1b.7c` |
| Q12 | K1b.7c `HDP-R600 – HDP-R1399` (spaces) | valid, `review K1b.7c` |
| Q13 (audit A1) | K1b.7b repair state (as Repair 8 P13/N09); update `U-7b-01` retires `XYZ-R231` | `updates: artifacts/K1b/K1b.7b.md U-7b-01: the old target 'XYZ-R231' does not use the inventory prefix HDP` |
| Q14 | K1b.7b `HDP-R230–XYZ-R599` in the tracker only | both the `prompts/K1b.7b: Record IDs` error and the parts error |

Real-pack control **C03**: all five real ledger cells parse with the inventory prefix to ((3,'001'),(3,'229')) … ((4,'2300'),(4,'2599')). It is skipped in a generated fixture pack (same test as C01/C02).

## D. F1 audit predictions

| Path | Prediction |
|---|---|
| `id_block` / `parts_ledger` / `parts_shape` | defect F1 (fixed in C) |
| later-reference update old target, `in_block(blk, old)` with the generic prefix | **defect A1**, same class: `XYZ-R231` is accepted as a retired K1b.7b ID because of its suffix. Fix: the old target must be `<inventory prefix>-R<canonical>` (Q13). The existing line that tests block membership stays unchanged |
| records-file record membership (`hdp: … outside its record block`) | no defect: a wrong-prefix record ID is rejected by the pinned identity check |
| `part_of_id` | no defect after C: a wrong-prefix block is None; IDs it is applied to are records (pinned identity) or validated update targets |
| XD rows | no defect: origin and target resolve through the records (`by_id`), not suffixes |
| prompt consistency (`Record IDs` vs ledger) | compares raw text; it is not grammar validation, and after C it is no longer the only mechanism (Q01–Q10 vs Q14) |
| `span` (Lines) | no prefix; not affected |
| historical K1b.7a verifier slice | historical evidence, unchanged (Repair 8 Y5 replacement applies) |

## E. F2 — expected behavior

For planning, every existing ledger row (present at base and target) keeps its `Part`, `Lines` and `Region SHA-256` cells exactly, compared as text independently of whether the base digest is empty. Expected errors:

- digest cell changed: `scope: PLAN (planning) changes the region SHA-256 cell of <part> in the K1b.7 parts ledger ('<old>' -> '<new>'; planning never writes, replaces or erases region digests)`;
- Lines changed: the existing `… changes the source lines of <part> in the K1b.7 parts ledger`;
- any change to a row whose base digest is non-empty: the existing `… changes the K1b.7 parts ledger row of <part>, which carries a region SHA-256`;
- an existing row absent at the target (deleted, renamed, malformed, or the table removed): `… removes the K1b.7 parts ledger row of <part> (planning may only reallocate record blocks)`;
- a row new at the target that carries a digest: `… adds the K1b.7 parts ledger row of <part> with a region SHA-256 (planning never writes region digests)`.

Each violation has its own message, so an allocation change alone gives none and a combined change gives exactly the violated rules. Extraction and consolidation scope are unchanged.

### E.1 Direct controls (`repair9 scope …`, `scope_errors`)

| Control | Change | Expect |
|---|---|---|
| S01 (reviewer F2) | K1b.7b digest `—` → 64 zeros | region SHA-256 cell of K1b.7b |
| S02 | K1b.7b → a valid nonzero SHA-256 | same |
| S03 | K1b.7b → K1b.7a's digest | same |
| S04 | K1b.7a digest changed | region cell of K1b.7a, and the existing frozen-row message |
| S05 | K1b.7a digest → `—` | same |
| S06 | K1b.7c block reallocated and digest added | region cell of K1b.7c, nothing about the block |
| S07 | K1b.7b digest added with a PLAN documentation change | region cell of K1b.7b |
| S08 | K1b.7c Lines and digest changed | source-lines message and region-cell message |
| S09 | digest added and another batch row (K1b.7c) moved | `changes batch tracker row K1b.7c` and region cell |
| S10a / S10b | K1b.7b / K1b.7a row removed | `removes the K1b.7 parts ledger row of …` |
| S11 | new row with a digest | `adds the K1b.7 parts ledger row of … with a region SHA-256` |
| S20 | the Repair 8 allocation-only amendment (four blocks) | 0 errors |
| S21 | K1b.7c block only; K1b.7a digest unchanged | 0 |
| S22 | documentation only (no ledger change) | 0 |
| S23 | initial table creation (five new rows, digests `—`) | 0 |
| S24 | extraction K1b.7b writes its own digest | 0 |
| S25 | extraction repair K1b.7b replaces its own digest | 0 |
| S26 | extraction K1b.7b writes K1b.7c's digest | `scope: K1b.7b (extraction) changes the K1b.7 parts ledger row of K1b.7c` |
| S27 | consolidation K1b.8 changes K1b.7e's row | `scope: K1b.8 (consolidation) changes the K1b.7 parts ledger row of K1b.7e` |

### E.2 Real `--scope` over temporary git histories (`repair9 G…`)

Each control copies the pack into a temporary repository, commits a base and a target (both made from the pack), and runs the copied checker's `--scope <item> <base> <target>`. Parts are chosen from the parsed real ledger, not from fixed text: **E** = the first part whose digest is empty (K1b.7b today), **A** = the first part with a digest (K1b.7a today). This means K1b.7b's later digest does not break the controls. If no such part exists, the case reports "not applicable". The controls are skipped in a generated fixture pack.

| Control | Item | Base → target | Expect |
|---|---|---|---|
| G01 (reviewer F2) | PLAN | E digest `—` → 64 zeros | region cell of E |
| G02 | PLAN | E → nonzero SHA-256 | same |
| G03 | PLAN | E → A's digest | same |
| G04 | PLAN | A digest changed | region cell of A + frozen-row message |
| G05 | PLAN | A digest → `—` | same |
| G06 | PLAN | E block lower end moved up by one and E digest added | region cell of E only |
| G07 | PLAN | E digest added and a line appended to `artifacts/K1b/PLAN.md` | region cell of E |
| G08 | PLAN | E Lines changed and digest added | source lines + region cell |
| G09 | PLAN | E digest added and K1b.8's evidence changed | `changes batch tracker row K1b.8` + region cell |
| G10a–d | PLAN | E row deleted / renamed `K1b.7x` / given an extra cell / ledger heading renamed | `removes the K1b.7 parts ledger row of E` (G10d: of every part) |
| G20 | PLAN | base has every empty-digest part's lower end moved up by one; target is the pack (allocation only) | 0 errors |
| G21 | PLAN | E block only | 0 |
| G22 | PLAN | `artifacts/K1b/PLAN.md` only | 0 |
| G23 | PLAN | base without the ledger section → target with it, all digests `—` (initial creation) | 0 |
| G23n | PLAN | base without the ledger section → target with A's digest | `adds the K1b.7 parts ledger row of A with a region SHA-256` |
| G24 | E (extraction) | E row in-progress and E digest added | 0 |
| G25 | E (extraction) | E digest X → Y (repair) | 0 |
| G26 | E (extraction) | A's digest changed | `scope: E (extraction) changes the K1b.7 parts ledger row of A` |
| G27 | K1b.8 | A's digest changed | `scope: K1b.8 (consolidation) changes the K1b.7 parts ledger row of A` |

### E.3 Real history (`scope-git.py`, run in the repository with the candidate checker)

0 errors for each of:
- K1b.7a extraction writing its digest: `6b88d30~1..9159697`;
- K1b.7a repair 1 replacing it (`b72d3698…` → `db3a7cae…`): `41a476a~1..f7815a7b`;
- K1b.7a repair 2: `aba87ac~1..635fa04`;
- PLAN repair 3 initial table creation: `f2d19d4..f6bcdb4`;
- PLAN repair 8 allocation amendment: `0f014d47..b4a0f322`.

These all give 0 errors today with the Repair 8 checker. `reproduce-findings.py` against the candidate shows F1a with the parts error and F2 with the region-cell error.

## F. F2 audit predictions

| Path | Prediction |
|---|---|
| planning ledger digest cell, base empty | defect F2 (fixed in E) |
| planning ledger row removal / restructuring | **defect A2**, same class: a removed or unparseable existing row is skipped (`if not old or not new`). Fix: `removes …` (S10, G10) |
| planning new row carrying a digest | **defect A3**, same class: a new row is skipped whatever its digest. Fix: `adds … with a region SHA-256` (S11, G23n). Creation with `—` stays valid (S23, G23, real history) |
| planning: `Part` cell | is the row key; a change is a removal plus an addition (A2/A3) |
| batch rows, Composition rows, lock, inventory | no defect: whole state/evidence or whole table compared, independent of emptiness |
| extraction: own ledger row | no change: README §6.1 allows its own row. An extraction that changes its own Lines or block is still rejected by the ordinary check (the prompt-consistency and partition checks), which it may not edit. Observation only |
| extraction: other rows; consolidation: any row | no defect |

## G. Scope by work type

- Planning: B.2 and E.
- Extraction (K1b.n, parts): unchanged (S24–S26, G24–G26, real history).
- Consolidation: unchanged (S27, G27).
- Reviewer commits: outside `--scope` (README §6.1). The lifecycle and the restart simulation exercise them.
- This repair's own scope: `--scope PLAN ae18b8efd1983c1bdf4395e0ac20156083ca5d32 HEAD` 0 errors. Files: `K1b/check-batches.py`, `K1b/repair9/*`, `K1b/TRACKER.md` (PLAN row and log), `K1b/README.md` (one §6.1 clarification of B.2), `artifacts/K1b/PLAN.md`.

## H. Counts, lifecycle, compatibility

- New controls: 29 units + 14 pack (Q01–Q14) + C03 + 20 direct scope + 22 git = **86**. Self-test **765** (679 + 86) under `-I` and `-I -O`. In a generated fixture pack, C03 and the 22 G controls collapse to two "skipped" entries, so the nested self-test is 662 + 86 − 23 + 2 = **727**.
- `--lifecycle` 27/27 under `-I` and `-I -O`, each nested self-test 727.
- `check-batches.py` 0 errors; `--next` `continue PLAN (active claim)` before submission and `review PLAN` after.
- `--digest K1b.7a` `db3a7cae…`. `--partial K1b.7b`: the same two coverage errors through line 550 (extraction ends at 382).
- `K1b/repair8/compat.py`: output identical to `compat-base.txt` while the claim is active. It covers corpus 10/10, pins 5/5, the seven records files, HDP `E-COVER` at 382, check-records self-test 198, K1a id-controls 140, check-pack, `--digest`/`--partial`.
- `K1b/repair8/reproduce-limits.py`: identical to `reproduce-limits.txt` (it runs the base checker from git).
- `K1b/repair8/faults.py` unchanged: predicted to stop with `target occurs 0 times`, because F01 and F19 anchor on the generic second endpoint of the old `id_block`. [`repair8-faults-rerun.py`](repair8-faults-rerun.py) runs it unchanged except that those two anchors and their replacements use the new parser's text. Predicted: 40/40 on Python 3.12.3. (The reviewer's Python 3.10.5 lacks the integer digit limit and detects 38/40; F11 is the known environment difference.)
- `K1b/repair8/repair7-faults-rerun.py` 28/28; repair 4 22/22; repair 5 24/24.
- `K1b/repair8/resume-sim.py` 21/21.
- check-pack 0 errors and self-test passes; K0 `check-protected.js` 450/0; whitespace PASS; `git diff --check` clean.

## I. Restart simulation (`resume-sim.py`)

It runs the unchanged `K1b/repair8/resume-sim.py`, then repeats the acceptance in its own disposable copy. Expected, all PASS:
- `--next` `repair K1b.7b`;
- K1b.7a `accepted` with digest `db3a7cae…`;
- K1b.7b `changes-requested`;
- K1b.7b's block in the accepted copy parses with the inventory prefix to ((3,'230'),(3,'599'));
- `artifacts/K1b/K1b.7b.md` byte-identical to its blocker submission `050b2b14`;
- K1b.7c, 7d, 7e or K1b.8 `in-progress` rejected; K1b.8 `ready` rejected;
- the top-level K1c `in-progress` rejected by `check-pack.py`;
- K1b.7b `in-progress` valid;
- `--partial K1b.7b`: the two coverage errors through 550;
- the real tree untouched.

## J. Faults (`faults.py`, disposable copies, `-I` and `-I -O`)

Each fault runs in this order:
1. The intended controls pass on the clean copy.
2. The mutation is applied and `--self-test repair9` runs (plus `repair8 scope` for F12). Every FAIL line is an actual detector.
3. The fault counts only if every intended control FAILs by its own assertion, with no traceback, fixture failure, unexpected exception or syntax error.
4. The copy is restored and the intended controls pass again.

| Fault | Mutation | Intended detecting controls |
|---|---|---|
| F01 | only the lower endpoint's prefix is checked (upper endpoint back to `[A-Z0-9]+`) | unit rejects `HDP-R230..XYZ-R599`; Q01 |
| F02 | only the upper endpoint's prefix is checked | unit rejects `XYZ-R230..HDP-R599`; Q02 |
| F03 | both ends must agree (backreference), inventory prefix ignored | unit rejects `XYZ-R230..XYZ-R599`; Q03 |
| F04 | prefixes compared case-insensitively (`re.I`) | unit rejects `hdp-R230..hdp-R599`; Q05 |
| F05 | `load()` parses the ledger without the inventory prefix (only prompt agreement remains) | Q01, Q02, Q03 (Q14 still passes) |
| F06 | planning digest rule restored to Repair 8 (the three new clauses removed) | S01; G01 |
| F07 | digest change reported only when the base digest is non-empty | S01, S02, S03; G01 |
| F08 | digest change allowed when the block changes too | S06; G06 |
| F09 | `scope_cli` omits ledger rows whose part is `changes-requested` at the target | G01 (S01 bypasses `scope_cli` and still passes) |
| F10 | extraction may not change even its own ledger row | S24, S25; G24, G25 |
| F11 | every new ledger row reported (initial creation impossible) | S23; G23 |
| F12 | source-lines rule removed | `repair8 scope planning changes a part's source lines (K1b.7c Lines cell)`; S08; G08 |
| F13 | update old-target prefix check removed (A1 reverted) | Q13 |
| F14 | row-removal rule removed (A2 reverted) | S10a; G10a |
| F15 | new-row digest rule removed (A3 reverted) | S11; G23n |
| F16 | F1 fix reverted (Repair 8 `id_block` and the lower-end `startswith`) | unit rejects `HDP-R230..XYZ-R599`; Q01 |

F06 is the reverted F2 fix and F16 the reverted F1 fix, so at least one new control fails when either fix is reverted alone. Predicted: 16 faults × 2 = 32/32. `--self-test repair9` under each fault shows no failure outside the F1 controls (F01–F05, F16), the F2 controls (F06–F12, F14, F15) or Q13 (F13).
