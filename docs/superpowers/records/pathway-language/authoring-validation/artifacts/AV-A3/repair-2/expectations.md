# AV-A3 Repair 2: expectations before the repair

Committed before `check-formats.py` was changed and before any repaired check ran. Re-review `681aa3f2ada2cecdd4739458c1c789831faadd3a`; pre-claim `b97eae7cc4cdc974f4801f83cad014166ef65a13`; claim `28c303939d7fba2e48fb3e48a1a66e6e891337b0`. These predictions stay as written. Differences found later are reported in [AV-A3.md § Repair 2](../../AV-A3.md), not here.

## 1. Reproduction on the unchanged Repair 1 submission (already observed)

Python 3.12.3, git 2.43.0, a disposable clone of `681aa3f2` (the AV-A3 files equal `818bd238`), the reviewer's `verify` function with the worked author disclosure and facilitator record.

| Input | Observed | Required |
|---|---|---|
| R1: worked entries 1–4, then `program-revised`, fingerprint `null`, `ledger-only` | `verified`, no reason | Not `verified`; no original credit |
| R1: same, fingerprint = the baseline's (`ppl-av-predictions/1`), `ledger-only` | `verified`, no reason | Same |
| Control: same, program 2's real fingerprint, `ledger-only` | `unverified NO-GIT` | Unchanged |
| R2: `prior.json` = program 1 with `revision 0.`, lock, `program.json` | `unverified PROGRAM-BEFORE-LOCK Q0-NOT-FIRST` | Unchanged |
| R2: the same bytes as `prior.txt` | `verified` | As `prior.json` |
| R2: `prior.json` with the ID written `fictional\u002eveltry-step-education` | `verified` | As `prior.json` |

All three R2 files are what was written (bytes read back with `git cat-file`). Each history is `start → A prior.* → A p.json → A program.json`. The decoded ID is `fictional.veltry-step-education` in all three; the literal ID occurs in the first two only. No history entry names the earlier file.

**Same shape found in the audit**, all `verified` on the submission (rows in `matrix.json`, column `submitted`): later revisions with a null fingerprint but real git evidence (E06), the baseline file offered as a program revision (E03), a program fingerprinted as `ppl-av-source-bytes/1` (E04), a second `authorship-started` with nothing (E12), a draft entry holding the program before the lock (E20), a run committed before the lock (E21); an earlier program deleted before the lock (H11), merged from a branch where it was added and deleted (H14), in the lock commit itself (H13), on a branch cut before the lock and merged after Q₀ or never merged (H16, H17), beside Q₀ (H18), between lock and Q₀ (H19); every unreadable draft (L01–L08); a Q₀ file the PPL runner cannot read (L09); a shallow clone that cuts the earlier program away (G01); a missing or damaged object (G02, G03); a `git replace` ref or a grafts file that invents the order (G04, G05). One row crashed (E05, `KeyError`). `matrix --submitted`: 66/66 rows equal what was recorded; 38 rows say `verified` where the prediction is not `verified`.

## 2. Rules to be implemented

**R1: program events.** A *program event* is any history entry whose event is `authorship-started` or `program-revised`, or whose fingerprint has the scheme `ppl-av-program-bytes/1`, whatever its event name. It is selected by these properties, never by a correct fingerprint alone. For each program event, independence needs all of: a fingerprint with scheme `ppl-av-program-bytes/1` (else `PROGRAM-FINGERPRINT`, or `Q0-NOT-PROGRAM` for Q₀); git evidence (else `NO-GIT`); a reachable commit, an existing file and matching bytes (else the history is refused, `H-GIT`, as before); bytes that are a PPL program in the supported form (else `NOT-A-PROGRAM`, or `Q0-NOT-PROGRAM`); a commit at or after Q₀'s and an entry after Q₀ (else `Q0-NOT-FIRST`). A program event is never dropped because its evidence is missing; every problem is listed. Any entry of `binding-made`, `executed` or `results-observed` with git evidence whose commit is not at or after Q₀'s gives `Q0-NOT-FIRST`. A git file whose content cannot be fingerprinted under its scheme refuses the history (`H-GIT`), not a crash.

**Supported program form**, the form the PPL runner reads (`JSON.parse` of UTF-8 text): UTF-8 without a byte-order mark, valid JSON with no duplicate member names, top-level `ppl` object with `languageVersion`, and a `package.id` that is a string with a non-space character (the compiler's `identifier`). Package identity is the decoded string, compared exactly, with no other normalization: escapes are decoded as JSON decodes them, case and every other character are kept.

**R2: earlier programs in git.** The checker reads the repository itself, not a search command:

1. History: every commit reachable from `HEAD` or any ref (`--all`), with parents. Not shallow; every parent present; `git replace` refs and grafts ignored; inherited `GIT_*` variables removed.
2. Objects: every blob in every commit that is not a descendant of the lock commit, and every blob in every commit that is not Q₀'s commit or a descendant of it. Deleted, renamed and merge-only content is included because whole trees are read.
3. Each blob is classified against the package IDs of the recorded program events:
   - **program**: its JSON (UTF-8, no duplicate names) contains, at any depth, an object with a `ppl` object and a `package.id` equal to one of the IDs;
   - **unresolved**: not that, but it names one of the IDs as a package: an object with `package.id` equal to it, or text, a JSON string inside a file, or JSON in another encoding, that after JSON-style unescaping has a `package` member and an `id` member whose value is the ID;
   - **unrelated**: anything else, including binary, broken or non-UTF-8 files that do not name the ID, prose that mentions it, and JSON that holds it under other names.
4. Reasons: program in the lock commit or its ancestors → `PROGRAM-BEFORE-LOCK`; in a commit unrelated to the lock (neither ancestor nor descendant) → `PROGRAM-NOT-AFTER-LOCK`; any program not at or after Q₀ → `Q0-NOT-FIRST`; any unresolved blob in those commits → `UNRESOLVED-CONTENT`; a git operation that fails, a missing object, a short answer, a shallow clone or a missing parent → `GIT-INCOMPLETE`. The exact-bytes check of Repair 1 is kept (a blob identical to a recorded program counts as program). The exact-path check is kept as `PATH-USED-BEFORE` when nothing above already explains it.
5. Every reason gives `unverified`. None refuses the history, because each is missing or contradicting evidence (SPEC § 6.10 `unverified`), not an invalid record. Only a disclosure or facilitator record gives `not-independent`.

**Why unreadable content that names the package counts against.** It may be an earlier draft of this program, which is authorship under SPEC § 6.10, and the checker cannot tell. Treating it as unrelated would turn "could not read" into evidence of independence; treating it as a program would assert authorship nobody showed. So it is `unverified`, with the file named for a person to examine. Unreadable files that do not name the package cannot be tied to it and are ignored, so binary or broken unrelated files never block every history.

## 3. Predictions

[matrix.json](matrix.json), 66 rows: 24 for program events (E), 21 for earlier programs (H), 7 unrelated (N), 9 unreadable (L), 5 incomplete or altered git (G). Each row gives the construction, the program artifacts, the evidence state, structural and history validity, the complete set of reasons (an extra or a missing reason is a difference), original credit (every baseline item only when `verified`), the answer of a separate search for an earlier program, and the assignment control it covers. `check-repair-2.py matrix` must give 66/66 and `matrix --submitted` 66/66.

Earlier evidence must not change: `check-formats.py check` 124/124, `check --stage-1` 70/70, `cross` 103/103 (with the 1,439-document sweep), `repair-1/check-repair.py matrix` 56/56 with the same reasons, `repair-1/check-repair.py faults` 10/10 and clean, the six `probe-outcomes.cjs` modes as before, and every file under `worked/`, `outcomes/`, `invalid/` and `repair-1/` byte-identical.

**Added with the repair** (modes of `check-repair-2.py` not in this commit):

- `git-failures`: in a verified history (the worked one and H01), make each distinct git call fail, one at a time. Expected: no run gives `verified`; each gives `GIT-INCOMPLETE`, `H-GIT` or another reason.
- `identity`: package IDs of all byte samples of the matrix, compared with Node's `JSON.parse` of the UTF-8 text. Expected agreement everywhere except where the helper refuses (BOM: Node refuses too; duplicate names: Node takes the last, the helper says unresolved).
- `faults`, each alone and in memory, each must fail matrix rows for the intended reason, and the clean run must pass: fingerprint-only event selection (E01, E02, E12 back to `verified`); a later revision not checked (E06, E16, E17); any `-bytes/1` scheme accepted (E04); missing ordering evidence read as verified (E01, E07 and NO-GIT rows); `*.json` only (H03, H04); literal ID only (H05, H06); decoded identity not compared (any ID treated as a match: N01–N03 not verified); deleted content ignored (only blobs in the lock's tree: H11, H14); a failed git inspection ignored (G01–G03); package text read as authorship (N04, N05 not verified). Repair 1's ten faults stay detected.
