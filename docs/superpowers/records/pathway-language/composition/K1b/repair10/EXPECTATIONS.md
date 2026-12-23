# PLAN repair 10 — frozen expectations

Frozen 2026-12-23 before any change to `K1b/check-batches.py`. Claim `72076a2a` at base
`2c2f81ac8992450cb58a97fb84b3e6f12d3613c0` (Repair 9 review F3 + optional O1). Submission under review:
`f44065c1c3bd7159d4b3c4d40d3fb45e17a44c58`. Interpreter: Python 3.12.3 on Linux 6.8. macOS is not available, so
the macOS `/var` → `/private/var` alias is reproduced with genuine symlinks (`os.symlink`), not by string
substitution.

## A. Root cause (reproduced at `f44065c1`, `reproduce-before.txt`)

`PACK` is derived from `os.path.abspath(__file__)`, which keeps symlinks. `git rev-parse --show-toplevel` reports
the physical top level. `scope_cli` computes `os.path.relpath(PACK, top)` from those two different representations.
When the pack is reached through an alias, the result is `../…` outside the repository. `git ls-tree` then exits 128
with `fatal: … is outside repository`, and `--scope` exits 2 before judging anything. The Repair 9 temporary-history
controls (G01–G27) run the copied checker from under `tempfile.mkdtemp()`. A symlinked `TMPDIR` therefore makes
every G case exit 2, and the harness reports only "expected …, got no error".

## B. Intended change (smallest correct)

1. **F3.** In `scope_cli`, compute the repository-relative path from `os.path.realpath(PACK)` and
   `os.path.realpath(top)`. The scope rules, the `../` handling of files outside the pack, the Git commands, the exit
   codes and every other `PACK` consumer stay unchanged. The temporary-fixture path is the same `scope_cli` (run by
   the copied checker), so a single correction covers both cases.
2. **O1.**
   - (a) When the `--scope` CLI fails on a Git call (`CalledProcessError`), it also prints Git's stderr: at most
     3 lines, each at most 300 characters. Exit stays 2.
   - (b) The Repair 9 temporary-history judgment reports any scope subprocess exit other than 0/1 as
     `harness failure: scope subprocess exited N (expected 0 or 1 …); stderr: …`, bounded, and never as PASS. A
     genuine exit-1 rejection keeps its current diagnostic.
3. **Controls.** New `repair10 P1`–`P9` self-test controls; `repair9_git`/`r9_scope_case` gain an optional checker
   path (physical, alias, combined). The Repair 9 G cases are otherwise unchanged.

## C. Expected results

| # | Case | Before (`f44065c1`) | After |
|---|---|---|---|
| C1 | `TMPDIR=<physical> --self-test 'repair9 G01'` | PASS, scope exit 1, region-cell error | same |
| C2 | `TMPDIR=<symlink alias> --self-test 'repair9 G01'` | FAIL, scope exit 2, "got no error" | PASS, exit 1, region-cell error |
| C3 | physical `K1b/check-batches.py --scope PLAN ae18b8ef f44065c1` | exit 0, 16 files, 0 errors | same |
| C4 | `<symlink to pack>/K1b/check-batches.py --scope PLAN ae18b8ef f44065c1` | exit 2, `ls-tree … exit status 128` | exit 0, stdout identical to C3 |
| C5 | combined: symlinked checker path under a symlinked temporary directory, G01 | exit 2 | exit 1, region-cell error |
| C6 | permitted PLAN scope change (G21 block-only reallocation), physical and alias | physical exit 0; alias exit 2 | both exit 0, no errors |
| C7 | prohibited digest-cell change (G01), physical and alias | physical exit 1; alias exit 2 | both exit 1, region-cell error |
| C8 | prohibited out-of-scope file (PLAN changes `CASES.md`), physical and alias | physical exit 1; alias exit 2 | both exit 1, `may not change CASES.md`, same errors |
| C9 | genuine Git failure: `--scope PLAN <nonexistent 40-hex revision> pack` in the temporary repository | exit 2, `error: Command … 128`, no Git message | exit 2, `error: …` plus `stderr: fatal: …`; judged FAIL as a harness failure naming exit 2 and the `fatal:` line |

`--scope PLAN 2c2f81ac… HEAD` on the submission: 0 errors. K1b.7a digest:
`db3a7cae61552c7985c3bc1989be86fa24b9d6aff673d1f18c76c13814a57f0e`.

## D. Permanent controls (`--self-test repair10`)

| Control | Asserts |
|---|---|
| P1 | physical checker, G21 (permitted): exit 0, no errors |
| P2 | aliased checker (directory symlink), G21: exit 0, no errors |
| P3 | physical checker, G01: exit 1, region-cell error |
| P4 | aliased checker, G01: exit 1, region-cell error |
| P5 | real checkout, physical checker, `--scope PLAN ae18b8ef… f44065c1…`: exit 0, 16 files, 0 errors |
| P6 | real checkout, checker through a symlink to the pack, same range: exit 0, output identical to P5 |
| P7 | combined: pack symlink reached through a directory symlink, G01: exit 1, region-cell error |
| P8 | `CASES.md` changed under PLAN, aliased and physical: both exit 1 with `may not change CASES.md`, identical errors |
| P9 | nonexistent revision: subprocess exit 2 with Git `fatal:` in stderr; the judgment is FAIL, naming `harness failure`, exit 2 and `fatal:`; never counted as a rejection |

- All P controls are skipped in generated fixture packs, matching G.
- P5 and P6 are not applicable outside a Git checkout that holds both commits.
- Each alias is checked with `os.path.islink`.
- Counts: self-test 765 → 774 (`-I`, `-I -O`, and under a symlinked `TMPDIR`). The nested fixture self-test in the
  lifecycle goes 727 → 736. Lifecycle 27/27.

## E. Targeted faults (`faults.py`, on a disposable clone of the candidate; `-I` and `-I -O`)

| Fault | Mutation | Intended FAIL | Must still PASS |
|---|---|---|---|
| F01 (covers F02: one shared correction) | `scope_cli` back to `os.path.relpath(PACK, top)` | P2, P4, P6, P7, P8 | P1, P3, P5 |
| F03a | CLI stops printing Git stderr | P9 | P1–P8 |
| F03b | harness drops the stderr / harness-failure detail for exit ∉ {0, 1} | P9 | P1–P8 |

A detection counts only if:
- every intended control fails by its own assertion;
- no traceback, `fixture setup failed`, `unexpected exception` or SyntaxError appears;
- the clean run passes before and after.

No other fault family is planned.

## F. Unchanged

Allocations, source boundaries, digests, scope rules, K1a, the lock, extraction evidence, prompts, historical
`repair4`–`repair9` scripts and their outputs. Existing verification: Repair 9 faults 32/32, Repair 8 rerun 40/40,
Repair 7 28/28, Repair 4 22/22, Repair 5 24/24, scope-git 5/5, compat equal to `repair8/compat-base.txt` except the
dispatch line, and the Repair 9 restart simulation passes.
