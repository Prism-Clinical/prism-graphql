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

## Re-review 1

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 66f0a6256a8e90a5cb55c2d95d6370eaa4df162d
Claim base: 63f6225c6eb3b599c09600dd13f1dc9b18758810

2026-12-22. Claim c811332c, expectations 28e2381b. Verified in-review and separated concurrent A2b work. Expectations unchanged. Re-ran repair-1/check-a4-r1.py on Node 24.12.0 and Python 3.10.5. All 76 checks passed including 12 injected faults and three prerequisites. Pack and diff checks passed.

- F1 resolved. The inventory accounts for the seven Recommendation members, checks before projection and catches the injected unknown members. Type coverage alone does not exercise every preview variant.
- F2 resolved. The refused run now keeps ENGINE-IDENTITY-MISMATCH with no compiled ID. Normal-only failures, stale bytes and actual package conflicts have distinct controls.
- F3 resolved for the original accounting. R-03 and R-11 now have deterministic primary outcomes. Q1 and Q2 are recorded. SPEC §6.10 still needs the separate planning amendment in §R6. D-AV-08 remains proposed.
- O1 and O2 resolved by the B10 gate and aggregate exit tables.

### R1 — blocking — A retry can use a different prediction baseline

SPEC §§6.9–6.10, R-TEST-1/2, owner Q1/Q2, §R5, repair-1/check-a4-r1.py account(). Execution identity deliberately excludes predictions. Matching it alone cannot establish that a comparison used the original locked predictions. The retry view can silently gain credit. The original measure itself is preserved.

Reproduction from the pack root, using the submitted helpers and unmodified actuals:

~~~python
import runpy
m = runpy.run_path('artifacts/AV-A4/repair-1/check-a4-r1.py')
load = m['load4']
b, p = load('B-01'), load('P-01')
next(e for e in p['expectations'] if e['caseId']=='missing' and e['targetId']=='applicability')['expected']['decision']['value']='False'
b['tracks']['original']['baseline'] = m['a3'].fingerprint(p)
keys = [(e['caseId'],e['targetId']) for e in p['expectations']]
def report(d):
    return m['ca'].compare(b,p,load(d),None,None)
def att(i,r):
    return dict(id=i,report=r,execution=r['inputs']['execution'],retryOf='orig' if i!='orig' else None)
account = m['account']
o = att('orig',report('AR-F'))
for r in (report('AR-S'),load('R-01')):
    print(account(keys,[o,att('next',r)])['retry']['measure']['score'])
print(account(keys,[o,att('retry-1',report('AR-F')),att('retry-2',report('AR-S'))])['retry']['attempt'])
~~~

Observed 7/8 then 8/8. Both reports have the same execution fingerprint. The second uses different binding and prediction fingerprints for the same case and target IDs. Require comparison against the fixed baseline and mapping, or recompute from the retry actuals against that baseline. Validate the report and attempt linkage, including the execution identity against the report. Keep predictions out of the executor.

### R2 — blocking — Multiple retries lose the identity of the supplying attempt

The last print above returns retry-1. That attempt still failed for missing, so retry-2 supplied every newly evaluated item. The code always labels the view with admissible[0] even when it uses a later report. The examples also omit retryOf and account() ignores it. Define and verify attempt links and ordering. Retain each filled item's actual supplying attempt and report, including when different attempts supplied different items. Exercise a failed first retry, a successful second retry, broken links and conflicting later outcomes. Preserve the original and first eligible fill. A combined view must not attribute later evidence to the first retry.

Both counterexamples are in the reference accounting, before implementation. Keep the original evidence and the approved Q1/Q2 rules.

Verdict: changes-requested

## Re-review 2

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 8ad6ef331c096ca590ca662c870ca05752209f35
Claim base: 36254975ae7c84b6db5108a246e30625bb67fe3e

2026-12-22. Fetched the in-review target. Claim fd2924f8, expectations 771af3c7 before submission. The 39 paths are confined to A4 and its tracker. The expectations and example documents were unchanged after the expectations commit. No previous review, checker, decision, or SPEC was edited. On Node 24.12.0, two independent runs of repair-2/check-a4-r2.py gave byte-identical output, 85/85 including all 18 faults, six prerequisites and the final clean control. Pack, explicit scope and diff checks passed. No Node 22, native integration or human trial.

- R1 resolved for the original counterexample. Reran both reproduction scripts. The preserved checker prints 7/8 then 8/8. Repair 2 keeps 7/8 and refuses the other comparison with RETRY-BASELINE-DIFFERS and RETRY-BINDING-DIFFERS. Execution inputs still exclude predictions.
- R2 resolved for the original counterexample. Previously retry-1 got credit. The repaired view lists both admitted attempts, only retry-2 contributing and all four recovered items supplied by retry-2. AC-2c's changed reason follows the declared/report distinction.
- F1–F3 and O1–O2 from the initial review stay resolved. Preserve Q1/Q2. Carry the comparison-identity clarification into the separate §6.10 amendment.

### Reproduction for the following findings

Run from the pack root. The first control uses the submitted comparator and two existing refusal examples. No engine or committed data changes are needed.

~~~python
import runpy, copy
m = runpy.run_path('artifacts/AV-A4/repair-2/check-a4-r2.py')
build, account = m['build_case'], m['account']
base, keys, o, (r,) = build('R2-01')
def show(original, retries):
    result = account(base, keys, original, retries)
    v = result['retry']
    print(result['refused'], v and (v['measure']['score'], v['contributing'], v['items']['missing/applicability']['primary']))
scenarios, cs = m['r1'].scenarios()
for name in ('ID-10b','ID-01'):
    b,p,d = scenarios[name]
    rep = m['ca'].compare(b,p,d,None,cs)
    bad = dict(r, report=rep, execution=rep['inputs']['execution'], actualResults=rep['inputs']['actualResults'])
    show(o,[bad, dict(r,attemptId='final',sequence=2)])
for name in ('R2-05','R2-06'):
    v = account(*build(name))['retry']
    print(name,v['measure'],len(v['conflicts']),len(v['inconsistent']))
bad = copy.deepcopy(o)
del bad['actualResults'], bad['report']['inputs']['actualResults']
show(bad,[r])
empty = copy.deepcopy(r)
empty['actualResults'] = empty['report']['inputs']['actualResults'] = dict(scheme='',sha256='')
show(o,[empty])
show(o,[r,r])
show(o,[r,copy.deepcopy(r)])
~~~

### R3 — blocking — An unevaluated retry consumes the recovery slot

§S3 and Q2. Both ID-10b (refused, not-compared) and ID-01 (invalid-case, not-evaluated) produce 4/8, credit a1 and classify missing/applicability as invalid. The subsequent successful attempt cannot fill those items. has_result() at line 162 tests only the primary category. An invalid or incompatible primary does not prove that an observation occurred. Require actual item evaluation for recovery and disagreement detection. Preserve the refusal and its reasons. With only the unevaluated retry, no affected item has a supplier or score. With the valid final retry it alone supplies those four items. Cover expected compile outcomes separately so genuine observations remain eligible.

### R4 — blocking — Conflicting evaluated results can claim a perfect score

§S3, J-R2-1, SPEC §6.9 and R-TEST-8. The submitted R2-05 and R2-06 each return complete, claimed true, 8/8 alongside one conflict or one inconsistency. An evaluated result that changes on identical inputs is an engine defect. Keep first-supplier evidence and the original measure immutable. Mark the affected retry assessment as unreliable with explicit defect evidence and withhold its claimed score. A failed attempt followed by its first real observation is still normal recovery. Contrast these with agreement, including when identical primaries conceal different field values. Preserve earlier predictions and explicitly record this correction to the proposed reporting behavior.

### R5 — blocking — Missing or malformed attempt evidence passes or crashes

§S2 requires declared fingerprints and a self-consistent original. Deleting actualResults on both sides of the original produces 8/8 with missing original provenance. An empty scheme and empty digest on both sides of the retry also yield 8/8. validate_original compares two absent values as equal and is_fp accepts any two strings. Check required members, supported schemes and digest syntax before comparison. An invalid original must give ORIGINAL-INVALID and no measure. Malformed retries must be refused without disturbing valid siblings. Separately, show(o,[dict(r,retryOf=[])]) throws TypeError and show(o,[dict(r,report='bad')]) throws AttributeError. Test these JSON shapes and missing nested identity fields. This requires structural validation only, not authentication.

### R6 — blocking — Duplicate detection depends on object identity

§S2 and R2-10. The last two calls represent the same serialized history. Reusing one object twice admits both entries and yields 8/8. Copying the second entry refuses both as ATTEMPT-ID-DUPLICATE and produces no view. The admission scan excludes every occurrence sharing the current Python object via 'x is not r'. Exclude only the current position. Check equivalent direct, deep-copied and JSON round-tripped histories, keeping distinct-ID and conflicting-ID controls.

D-AV-08 remains proposed. No later slice released.

Verdict: changes-requested
