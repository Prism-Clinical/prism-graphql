# AV-A0 Repair 1 expectations (committed before execution)

Committed under EXECUTE.md § 4.3 before the portable reproduction script (`av-a0-repro.cjs`) or the negative-control driver (`negative-controls.sh`) is run for the first time. Pre-repair SHA: `adca6bbf0f74c9351f4a261feb3d50e3917e96d4`. Repair claim: `39e0412`. These expectations are not edited after execution. Any difference is recorded in `artifacts/AV-A0.md` § Repair 1.

The original control predictions in [../expectations.md](../expectations.md) (commit `14ebe59`) are unchanged and still govern PC-a, PC-b, PC-c, NC-a, NC-b and INT. The portable script re-runs them against the same predictions.

## Where each expected value comes from

What I had already observed before this commit, stated so it is not mistaken for an independent prediction:

- **Reproduction, read-only.** The F1 package-ID one-liner from the review, a Python grouping of fixture `expected` keys (F2), and `git grep` listings of program consumers.
- **What these runs showed.** They agreed with every number the review states. They also showed the full shape table and the consumer categories.

| Value set | Source | Status |
|---|---|---|
| Original six controls: outcome, `wellFormed`, diagnostic codes, IDs, pointers, exit codes | `14ebe59` predictions, plus the exact diagnostics captured at `0146ae5` (`controls/*.txt`, `*.err`, `*.out`) | Prediction (`14ebe59`), then a regression lock |
| Program census: 15 files, 9 package IDs, 6 pairs, 3 singletons, 10/5 normal, 17 hole diagnostics, 15 preview | Review `adca6bbf` F1 and Independent checks | Reviewer value, verified independently by the script |
| Per-file package ID, kinds, holes, compile results, marker counts | `inventory-programs.md` at `0146ae5` (only its totals were disputed) | Regression lock |
| Expectation fields: EA `stages` 30, `outcome` 5, `markers` 3, `publication` 3, `diagnostics` 2, `preview` 2; PPL `queryPreview` 3; CAN `equalPayload` / `variants` / `undeclaredFields` 12 each | Review `adca6bbf` F2 | Reviewer value, verified independently by the script |
| Other field counts and the five EA, two PPL and one CAN shapes | Observed during reproduction | Inventory lock, not a prediction |
| Program consumer categories | Observed during reproduction (`git grep`) plus the indirect consumers read by hand | Inventory lock, not a prediction |
| Export counts: 68 values (31 functions, 24 classes, 13 constants), 233 type names | `0146ae5` artifact § 3; confirmed by the review | Reviewer-confirmed value |

## Portable script exit-code contract

| Exit | Meaning |
|---|---|
| 0 | Every check matches its expectation, and the repository state is unchanged |
| 1 | At least one observation differs from its expectation (printed as `FAIL`) |
| 2 | A prerequisite failed: not a git checkout, the build failed, the library is missing or fails to load, or the CLI could not load a module. Nothing is compared after a prerequisite failure |
| 70 | Defect in the script itself |

An expected compiler refusal (PC-b, NC-b) is a passing observation, so it never sets exit 1 or 2.

## Negative controls (predictions)

Each control runs against a disposable local clone at a path other than the working checkout. Each mutation is reverted before the next control. Exit codes are the portable script's own.

| # | Control (prompt § 9) | Mutation (disposable clone) | Predicted script exit | Predicted failing check |
|---|---|---|---|---|
| N0 | Baseline in the clone | none | 0 | none |
| N1a | Wrong distinct package-ID count in the inventory | `inventory-programs.md`: `Distinct package IDs (current): 9` → `11` | 1 | inventory reconciliation |
| N1b | Program truth changes the ID count | `package.id` of `R9/uti-education.episode-only.ppl.json` changed | 1 | program census (package IDs) |
| N2 | A program omitted from the census | `git rm --cached` one program (the file stays on disk, untracked) | 1 | program census (file list) and inventory reconciliation |
| N3 | An expectation field omitted | `markers` deleted from `EA-050` `expected` | 1 | expectation census |
| N4 | Response envelope classified as a digest | — | manual inspection | — |
| N5 | Bundled or missing SPEC § 1 disposition | — | manual inspection | — |
| N6 | Script run from a different checkout location and working directory | none (clone path, `cwd=/`) | 0 | none |
| N7 | Compiled library missing | `dist/` moved away; `--no-build` | 2 | prerequisite (library missing) |
| N8 | Prerequisite build fails with a prior build present | type error appended to `src/index.ts`; `dist/` present; default build | 2 | prerequisite (build failed) |
| N9a | Module-loading failure in the CLI (same exit 1 as a compiler refusal) | `dist/try/try-ppl.js` replaced by a `require` of a missing module; `--no-build` | 2 | prerequisite (module load), not a pass and not exit 1 |
| N9b | Module-loading failure in the library | `dist/index.js` replaced likewise; `--no-build` | 2 | prerequisite (library load) |
| N10a | Unexpected hole ID or pointer | hole `H-URGENCY` renamed in the GERD draft | 1 | PC-b |
| N10b | Unexpected diagnostic code | an extra member added inside the GERD urgency hole | 1 | PC-b |
| N11 | Unexpected control exit code | `try/scenarios/established.json` gains a `clock` field | 1 | PC-c (exit 2, expected 0) |
| N12 | Temporary input leaves the tree dirty | `TMPDIR` set to a directory inside the clone | 1 | INT |

The driver exits 0 only if every executable control matches its predicted exit code and failing check. N4 and N5 are documentation claims: they are verified by the independent inspection recorded in § Repair 1, not by parsing documents.
