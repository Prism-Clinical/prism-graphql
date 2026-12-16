# PLAN repair — review F1–F4 and optional improvements

Status requested: in-review (independent planning re-review). Not a slice artifact; no slice executed.
Review: [reviews/PLAN.md](../reviews/PLAN.md), `changes-requested` at `9f2a95f` (review commit `a007c99`). Repair claim: `8b2d0fb` (2026-12-16). Base for this repair: `a007c99`. `main` unchanged at `6a7be52`.

Preserved: owner direction OD-K-1 and its non-grants; D-R7-1..4 (still provisional until K0), D-R7-5(a); every inherited decision; the review record (unchanged); the original acceptance objectives. No mandatory case was dropped or weakened: categories the examples cannot show now become explicit coverage gaps instead of "not applicable".

## F1 — Owner decisions prevented their own preparation

**Reproduced.** At `9f2a95f`, EXECUTE §1.3 allowed promotion only when "every owner gate named in its prompt has a linked decision" (line 14), and prompts/K2 named OG-K2 — which K2 itself prepares. With K1c accepted and no `D-K2-1`, K2 could not be promoted: a deadlock. The same rule blocked K0 on the untriggered OG-K0 and K9 on OG-K9, which is due only after K9.

**Fix.**
- Gate types are now defined in [SPEC §4.1](../SPEC.md#41-gate-timing) (`start`, `acceptance`, `partial`, `post-acceptance`). [DECISIONS §3](../DECISIONS.md#3-composition-owner-gates) types every gate:
  - OG-K0 and OG-K2 are `acceptance`.
  - OG-K2S and OG-K3 are `partial`.
  - OG-K9 is `post-acceptance`.
- Every prompt now declares its **Start gates** (none at present) separately from the gates it **Raises**.
- Only start gates block promotion; this is aligned across EXECUTE §1.3, the TRACKER transitions, REVIEW §5 and §6, and the README.
- An `acceptance` gate blocks only the raising slice's `accepted` verdict.
- The "Entering awaiting-decision" rules in EXECUTE §8 now depend on the gate type.
- K2 now offers three options: approve, choose the alternative pair (K2 records it and returns to review), or decline (K2 stays awaiting-decision and K3 stays queued).

**Executable demonstration.** `check-pack.py --self-test` adds a gate-timing model, run as scenarios S1–S10:
- S1: PLAN → K0 with OG-K0 never raised.
- S2: OG-K0 raised; K0 is acceptable only once it is decided.
- S3: K1c → K2 before any selection.
- S4: K2 is not acceptable, and K3 not promotable, while OG-K2 is pending.
- S5: OG-K2 approved; K2 is acceptable and then K3 is promotable.
- S6: OG-K2S pending or refused blocks only companion work.
- S7: OG-K3 pending still allows K3 acceptance and K4 promotion.
- S8 and S8b: skips satisfy successors.
- S9: K9 is acceptable with OG-K9 pending.
- S10: no slice has a start gate that it raises itself.

New mutations make the checker fail when:
- a gate is typed `start` and listed as a start gate of the slice that raises it (the F1 deadlock);
- a gate has an unknown type;
- a gate raised in DECISIONS is missing from its prompt.

## F2 — A required K0 status edit broke the reusable baseline

**Reproduced** in a disposable detached worktree at `6a7be52` (Node 24.24.0). The R9 `trial.js` passed on the clean tree. After changing only "R8b in review" to "R8b merged" on `libs/pathway-language/README.md` line 34, the same run exited 1 with `protected inputs differ from 9780e52`, both before and after the run. R9 pins the whole library to its claim base.

**Fix.**
- The baseline now has two parts ([SPEC §8.5](../SPEC.md#85-proportionate-verification-and-the-two-part-baseline)).
- **Historical part:** R9 trial, faults, derive and digest, plus the R7 scripts. It runs only in an isolated, clean, detached worktree at the pinned pre-edit baseline `6a7be52`, with all outputs written outside the repository. The R7 scripts' retained JSON is restored there, and a clean worktree is asserted before removal.
- **Current-candidate part:** the build, the test suite and the other checks, run on the slice's working tree.
- Historical guards are never edited or re-pinned.
- [prompts/K0.md](../prompts/K0.md) steps 5–6:
  - specify `baseline.sh` accordingly, with its controls;
  - generate the protected-input manifest *after* K0's status edits;
  - require a positive control (the status edit passes the guard) and a source-change control (it fails).
- EXECUTE §6 and SPEC §10 now describe the K0 allowance exactly: in-place status-text corrections plus one appended PAL TRACKER entry, replacing the old "append-only" wording.

**Demonstration.** [`PLAN-repair/f2-baseline-demo.sh`](PLAN-repair/f2-baseline-demo.sh) works in a disposable worktree that it removes afterwards. It checks five things, each against an explicit expected exit code:

1. The historical R9 trial passes on the clean baseline.
2. With the K0-style README edit, the same trial fails, and the failure comes from the R9 protected-input guard.
3. With that edit, every current-candidate check passes: typecheck, build, the 1,939-test suite and inventory, validator and self-test, canonical cross-check, programs, R1, CI helpers and audit.
4. A prototype protected-input guard (SHA-256 per file over `src/`, corpus, conformance, `programs/` and PAL artifacts/reviews) tolerates the edit but catches a one-byte `src/` change.
5. The worktree is clean afterwards.

Results are in the verification section below.

## F3 — Partial coverage had no consistent acceptance path

**Reproduced from the text at `9f2a95f`.**
- **K-056:** mandatory, yet K3 could record any K5 category as "not applicable". With no mixed-scope example and OG-K2S declined, K5 could not be accepted, and no rule said what to do.
- **K-070:** required "at least two per example", so a refused second program made K6 unacceptable.
- **K7:** its execution criterion accepted "a compilable program". But `try-assess` refuses preview: an input error (exit 2) at `src/try/try-assess.ts:103`, and compilation refused (exit 1) at `:162`. A question that exists only in preview therefore cannot be asked, and a single eligible query cannot show K-081.

**Fix.**
- [SPEC §9.1](../SPEC.md#91-coverage-gaps) defines coverage gaps:
  - types `source`, `language`, `runner` and `prerequisite`;
  - required evidence for each gap;
  - a reviewer rejects a gap whose case was feasible;
  - capability success counts exercised cases only;
  - trial completeness counts exercised cases plus evidenced gaps;
  - K8 and K9 carry every gap.
- [SPEC §9.2](../SPEC.md#92-conditional-slices-and-skips) defines the executor's skip-request handoff through `in-review`. Only the reviewer sets `skipped`, and K8 proceeds after either permitted outcome for K6 and K7.
- CASES:
  - Every K5 and K7 category is now `mandatory`: exercised, or a gap with evidence. The 12 former "conditional (K7 executes)" rows, K-051–K-054, K-062, K-063, K-084 and K-060 (stale coverage) all changed.
  - `conditional` now means only that the requirement itself exists under a condition (K-025, K-042, K-044).
  - New K-027: K2's coverage check **before** selection, so `source` gaps are disclosed in the OG-K2 request.
  - New K-104: K8 carries the gaps.
  - K-070 is now per example with a normal-mode program, and every shortfall becomes a gap.
  - K-081 now needs at least two queries that can each produce a Need.
- Prompts:
  - K5, K6 and K7 now have *Execution criteria*, *Partial execution* and *Skip criteria*.
  - K7 has *full* and *refusal-only* modes, and its runner limitations are cited.
  - K3 never uses "not applicable".
  - K2 has the coverage-check step.
  - K8 carries the gaps.
- EXECUTE and the artifact template:
  - case status is now exercised, gap, deferred, or "condition not met" (conditional rows only);
  - the template has a gap table.
- New checker rules:
  - a mandatory class with a condition is rejected;
  - "not applicable" wording in a case is rejected;
  - a conditional slice without *Partial execution* is rejected;
  - a skip of a non-conditional slice is rejected.

## F4 — K5's fault criterion contradicted H-08

**Reproduced from the text at `9f2a95f`.** prompts/K5 step 4 required every fault, including the H-08 fault (a changed protected input), to be caught by a behavioral assertion with zero guard problems. Correct detection of that fault produces a guard problem, so the criterion could never be met.

**Fix.** [SPEC §8.2](../SPEC.md#82-fault-testing) now separates three kinds of check, each of which must fail or pass for its intended reason category:
- **Behavior mutations** must be caught by behavioral assertions, with zero guard, build and harness problems.
- **Verification controls** must be reported under their own reason: `protected`, `build`/`harness` (which stops before any comparison), deviation reasons, nondeterminism.
- **Positive controls** must pass.

An applicability table assigns which H-requirements each harness or checker owns. The K0 baseline script and guard, the K1a/K4/K6/K8 checkers and `check-pack.py` test only their own surfaces. K5, K6 and K7 test the full set.

K5 step 4, K6 step 4, REVIEW §3.6 and the artifact template's verification section are aligned with this. The positive controls and the clean-guard requirement for behavior mutations are kept.

## Optional improvements

1. **Self-test is no longer tied to the planning state.**
   - The self-test now runs the structural checks without `--planning`.
   - `--planning` is documented as planning-only; during repair it also accepts PLAN `in-progress`.
   - A post-promotion fixture (PLAN accepted, K0 ready) must pass the structural checks and fail `--planning`, which the self-test asserts.
2. **REVIEW §1 and EXECUTE §2.**
   - REVIEW §1 now lists `reviews/README.md` among the files a reviewer may write.
   - EXECUTE §2 handles a claim already active at fetch time: any `in-progress` slice blocks a new claim, including the other of K6/K7. K6 goes first when both are ready, and K7 may proceed only while K6 is not in progress.
   - The checker rejects more than one slice in progress.

## Verification

Results at the repair commit (2026-12-16):

| Check | Result |
|---|---|
| `check-pack.py --planning` | 0 errors |
| `check-pack.py --self-test` | 31/31 pass: 18 mutations caught (11 original + 7 new for F1/F3), scenarios S1–S10 (12 assertions incl. S1b/S8b), post-promotion fixture (structural 0 errors, `--planning` fails as designed) |
| `f2-baseline-demo.sh`, Node 24.24.0 | all expectations met: historical R9 trial clean 0 → edited 1 (guard reason), 11 candidate checks 0 (1939/1939 tests, 45 suites), guard tolerates edit (449 files) and catches `src/identity.ts`, worktree clean |
| `f2-baseline-demo.sh`, Node 22.24.0 | all expectations met (same checks) |
| revert experiment: new checker on the `9f2a95f` DECISIONS, CASES, K2, K5, K6, K7 | 16 errors (no gate Type column; no Start gates/Raises; no *Partial execution*; "not applicable" in K-033; conditional K-060) |
| `git diff --check`; PPL whitespace on the committed state | clean; see commit report |

Commands, run from the worktree root:

- `python3 docs/superpowers/records/pathway-language/composition/check-pack.py --planning`
- `python3 docs/superpowers/records/pathway-language/composition/check-pack.py --self-test`
- `bash docs/superpowers/records/pathway-language/composition/artifacts/PLAN-repair/f2-baseline-demo.sh <node-bin>`, on Node 24.24.0 and 22.24.0
- `git diff --check`, and the PPL whitespace check on the committed state

Reverting the repair breaks its checks. Running the new checker against the `9f2a95f` versions of the repaired files fails:
- the old prompts have no Start gates or Raises lines, and K5–K7 have no *Partial execution* section;
- the old DECISIONS has no Type column;
- the old CASES has conditional rows and "not applicable" wording.

## Handoff

PLAN returns to `in-review` for independent planning re-review under REVIEW §7. K0–K9 remain queued. No slice was executed, no new owner decision is required, and C3 is unchanged.
