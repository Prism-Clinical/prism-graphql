# AV-A4 independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 7fc0ac8015bd05526c0eaef01690276f99418591
Claim base: cf76f4acedc5f3e3c084b1ac5046265c22b097e4

2026-12-21. Confirmed in-review on fetched branch. Claim 59a64ae9, expectations 12fb5c62 before submission. Reviewed diff including concurrent A2b files. A4 outputs unchanged on a1c1846c. D-AV-08 remains proposed.

## F1 — blocking — Legitimate Recommendation members become engine defects

Artifact §5.6, prompt items 1–3, AVC-P04 and R-TEST-4. I added a print of Object.keys(o) at entry to project() in a disposable probe-a4.cjs and ran it with the built library, AV-A3/worked/program-2.json, AV-A4/examples/cases-M.json and AV-A3/worked/configuration.json. The Recommendation has applicability, indicationLocal, indication, prerequisites, exclusions, baseEligibility and selection. All seven are absent from both columns of §5.6. The no-silent-drop rule requires engine-defect, yet the probe simply omits them and AR-M evaluates successfully.

Account for every existing output member across normal and preview shapes, including markers. Preserve the intended projection and retained evidence. Check the inventory before projecting. Demonstrate that real outputs succeed and an extra unknown member fails at its exact path.

## F2 — blocking — Missing compiled identity falsely means stale program

§§5.2–5.7, 6.2 C4/C4′, 7.3 and check-a4.py:166. A3 requires a nonempty packageId in the binding. A4 requires null when nothing compiled. C4 therefore always reports PROGRAM-STALE before examining any run refusal or normal-only compilation failure.

Reproduced in Python with runpy.run_path on check-a4.py. Load B-01, P-01 and AR-S. Keep program fingerprint and configuration unchanged. Set execution.program.packageId to None, compile and cases to [], and run to {"status":"refused","reasons":["ENGINE-IDENTITY-MISMATCH"]}. Call compare(binding,predictions,actual,None,None). Both cases come back incompatible PROGRAM-STALE instead of the documented engine failure. The same conflict applies to a normal-only version of EX-10. Its preview compilation currently supplies an ID and masks the issue.

Define the checks when no package exists, retain genuine stale detection, and map run refusals and limits to report reasons explicitly. Exercise identical bytes with no compilation, expected and unexpected normal-only failures, actual changed bytes and an actual compiled ID mismatch. Keep submission checks independent of execution.

## F3 — blocking — Accounting statuses overlap without precedence

§9.1, SPEC §6.10, AVC-C32. In the committed R-03 missing case, each not-evaluated item meets both failed (rank 4) and not-evaluated. R-11 unfinished-rule-normal meets invalid (rank 3) and not-evaluated. §7.3 ranks case verdicts only. §9.1 requires one accounting status per baseline item but gives no rule for these overlaps or revised/withdrawn items with multiple reasons.

Define deterministic selection or distinct orthogonal fields. Give exact measure entries for both examples and a changed/withdrawn case, including all non-scored reasons. Keep the fixed denominator. Distinguish this reporting requirement from the outstanding owner question about claiming measure 1 after external failure.

## Optional clarifications

O1. Name the scheme and content of program.lowered or explicitly defer it to a named native integration slice with a gate. O2. Specify the aggregate CLI exit table referenced by AV-B6, including mixed cases. §3 describes the existing single-scenario runner.

## Checks

Python 3.10.5 and Node 24.12.0. check-pack.py --base cf76f4ac on a clean target clone, default merged pack and git diff --check passed. build-examples.py --check reproduced 27 inputs. check-a4.py 11/11, 12 reports and 8 faults as predicted. R-01 has two passed cases, R-02 has mismatched and missing-target reasons and R-10 remains incomplete across both modes. The worked revision leaves measure 1 at 11/17. These examples do not resolve the counterexamples above. No native trial, clinical review or owner decision. Keep A5b and D1 queued.

Verdict: changes-requested
