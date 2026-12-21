# AV-A3 independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: b03f4cb49b8050b6ad27b323d593b357724f4138
Claim base: 4524c7cc2901bcb0ba9fcadd4e28c031847e5278

2026-12-21. The claim-base diff includes the parallel submissions through c82091b0. I traced the other artifacts to the A1 and A5a commits and verified both sets are unchanged at this tip. A3's evidence helpers are reviewed as example checks only. They are not accepted implementation of import, comparison or scoring.

## F1 — blocking — Structured expectations fit inside cases

AVC-P03, prompt Required work 5, AV-A3.md:71,253–264, schemas.json:448–494. In worked/cases.json change cases[0].input.records[0].assertion from "Affirmed" to {"expected":{"value":"True"}}. Both check-formats.py parse and independent JSON Schema 2020-12 validation accept this. The nested object is part of the input sent to execution. N3 checks a sibling property but does not cover the unconstrained value. This shows a separation failure, not evidence the evaluator uses the object as an answer.

Close the structural escape across case inputs, including coverage, failures, retractions and assessment snapshots. Preserve deliberate malformed clinical values such as the existing invalid assertion control. Specify which malformed shapes are admitted and how unknown members are refused. Show negative examples at multiple depths, including inside a list, and a positive malformed-value control. No free-text content detection is required.

## F2 — blocking — Incomplete ordering evidence can earn verified status

AVC-C31, SPEC §6.10, AV-A3.md §6.3 and check-formats.py:316–374. Keep just entries 1–3 of worked/history.json. This unchanged prefix passes structural and chain validation. Pass the baseline indexed by its SHA to check_history with the real Git root. With the supplied author disclosure and facilitator record, independence returns verified even though q0 is None. git_ok starts true, so there is no comparison to a program commit. A lock can be valid at stage 1 without proving independent eligibility for a run.

A second control on the complete history passes the same facilitator-record.json in both evidence positions. Both records parse and independence returns verified with no author disclosure. Membership in a list of matching fingerprints does not establish the required roles.

Keep the stage-1 lock possible. Require affirmative evidence of ordering against the relevant program before awarding verified, bind the correct baseline and evidence roles, and distinguish no facilitator present from missing evidence for one who participated. Missing or contradictory proof must never earn original accuracy. Add both controls, preserve the clean chronology and the explicit early-authorship rejection. State which evidence still requires manual review. Do not turn these helpers into the production pipeline.

## O1 — optional — Revision between lock and authorship

The proposed treatment preserves the original denominator. Keep these changes ineligible and explicitly flag the pre-Q0 interval for policy clarification. The current definition of B starts at Q0. The example does not authorize a change to SPEC.

## Evidence

Clean target, Python 3.10.5, Node 24.4.1. check-pack.py default and explicit claim base, git diff --check, ppl-whitespace.sh and offline package install/build passed. check-formats.py check 85/85, check --stage-1 39/39 and cross 71/71 with jsonschema 4.26.0 in a temporary directory. probe-outcomes.cjs worked-1, worked-2, outcomes and fingerprints passed. The recorded lock d0dd3ded precedes 1472a96a and fe01d36e. AVC-C01's worked commitment is program-free. These are synthetic demonstrations only. D-AV-03 remains proposed. AV-A4 stays queued.

Verdict: changes-requested

## Re-review 1

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 818bd238f416adcc6fd81fbc011d21454a162d7a
Claim base: 52adc30deeeaf941ac0d58fe00aa96a93337096d

2026-12-21. In-review at the fetched tip. Compared all 48 changed paths. The parallel A1 submission accounts for its artifact and four example files. Its work products are unchanged since bf3cb349. Remaining changes are the shared tracker and A3 outputs. The original worked files and reviews are unchanged. Expectations eae18381 precede repair and the separate pre-Q0 example retains its history.

F1 resolved. Both validators refuse the structured payloads, including renamed and nested variants, across the 1,439-document sweep. Intentional malformed scalar inputs survive. This establishes structural separation only.

F2 partially resolved. In repair-1/check-repair.py terms, chain(W[:3]) gives NO-Q0, using FACILITATOR twice gives AUTHOR-ROLE, and missing participation evidence no longer earns credit. The complete worked example verifies. The remaining false positives below affect the original accuracy gate.

O1 addressed as a clarification. The separate pre-Q0 example keeps the revision outside original credit and flags the unresolved category. Extending B still needs owner action.

### R1 — blocking — Unproven later program revisions disappear from the order check

SPEC §6.10, AVC-C28/C31, AV-A3.md F2 table conditions 2–4. check-formats.py ordering around lines 407–411 selects programs by fingerprint scheme alone. An explicit program-revised event with no program fingerprint passes unnoticed.

Reproduce from artifacts/AV-A3 using the submitted helpers:

~~~python
import runpy
globals().update(runpy.run_path("repair-1/check-repair.py"))
def verify(es, folder):
    h = chain(es)
    assert not cf.structural(cf.root(), cf.root()["$defs"]["history"], h)
    cf.in_document(h)
    return cf.independence(cf.check_history(h, built("worked")[1], folder), AUTHOR, FACILITATOR)
for fp in (None, FP(BASELINE)):
    print(verify(W[:4] + [ledger(edit(PROG_2, fingerprint=fp))], REPO))
~~~

Both give verified with no reasons. The program revision is recorded, but there is no proof of its bytes or commit. Require affirmative evidence for every authorship-started and program-revised event, including repeated events. Refuse invalid histories or mark them unverified with zero original credit. Retain valid lock-only and complete-history controls. Include a valid later revision as a positive control.

### R2 — blocking — Same package and earlier program missed by literal Git search

SPEC §6.10, AVC-C31 and AV-A3.md F2 table condition 4. check-formats.py ordering around lines 422–435 uses a literal quoted package ID search restricted to *.json alongside exact path and blob checks. The following real Git histories keep the package ID identical. They do not use M25's renamed-package exception.

~~~python
for path, data in [("prior.json", EARLIER), ("prior.txt", EARLIER),
                   ("prior.json", EARLIER.replace(b"fictional.veltry", br"fictional\u002eveltry"))]:
    assert cf.package_id(data) == cf.package_id(PROGRAM_1)
    folder, c, g = repo([(None, {path:data}), (None,ADD), (None,{"program.json":PROGRAM_1})])
    es = [edit(LOCK, commit=c[1], path="p.json"), edit(Q0, commit=c[2], path="program.json")]
    print(verify(es, folder))
~~~

The first returns unverified with PROGRAM-BEFORE-LOCK and Q0-NOT-FIRST. The next two return verified. The earlier files contain the same JSON program as the first control, including the same decoded package ID. No history event was added for the earlier file in any control. The disclosed human check for a different package name does not explain this difference.

Require equivalent results for all three. Compare decoded program identity across relevant earlier artifacts, or fail closed as unverified wherever the claimed search cannot be established. Keep path and byte controls. Include a clean history and unrelated examples. Do not expand this slice into a native parser or claim to detect unrecorded local work.

### Evidence

Python 3.10.5, jsonschema 4.26.0, Node 24.12.0. check-formats.py check 124/124, check --stage-1 70/70, cross 103/103. repair-1/check-repair.py matrix 56/56 and faults passed with clean recovery. All six probe-outcomes.cjs modes passed (worked-1, worked-2, outcomes, fingerprints, pre-q0, values). Package build, git diff --check, ppl-whitespace.sh and check-pack.py --base 52adc30d passed. The default pack check initially found a stale local origin/main and passed after fetching main. No package suite, human test or clinical review. D-AV-03 remains proposed. Keep AV-A4 queued.

Verdict: changes-requested

## Re-review 2

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 43f639a77f73117eb3a7172a8b0fc4e3b4d60e95
Claim base: b97eae7cc4cdc974f4801f83cad014166ef65a13

2026-12-21. Target in-review on the fetched branch, merged at 6da668b783d4850b5acc7cdaf4fc61aae908e317 with identical AV-A3 outputs. Claim 28c30393, predictions 1a8e1cf7 before helper changes. Reviewed the scope against the claim base and the resulting merge. A2a and its D-AV-02 proposal are separate. The original worked materials and Repair 1 files are unchanged.

R1 resolved. Replayed the first snippet from Re-review 1. Both invalid revisions return unverified with NO-GIT and PROGRAM-FINGERPRINT. R2 resolved. The three earlier-file variants all return unverified with PROGRAM-BEFORE-LOCK and Q0-NOT-FIRST. The prior case-separation controls still pass. O1 remains a separate owner question. Two additional program-identity counterexamples follow.

### Shared reproduction

From artifacts/AV-A3 run the following with Python 3.10.5. It uses the submitted builders, real temporary Git commits, matching fingerprints, valid chain and the unchanged worked disclosures.

~~~python
import runpy
globals().update(runpy.run_path('repair-1/check-repair.py'))
for name in [42, 1.75, 'demo', '42', '\ud800']:
    d = json.loads(PROGRAM_1)
    d['package']['id'] = name
    data = json.dumps(d).encode()
    folder, c, g = repo([(None, ADD), (None, {'program.json': data})])
    h = chain([edit(LOCK, commit=c[0], path='p.json'),
               edit(Q0, commit=c[1], path='program.json',
                    fingerprint=cf.digest_bytes(cf.PROGRAM, data))])
    assert not cf.structural(cf.root(), cf.root()['$defs']['history'], h)
    cf.in_document(h)
    facts = cf.check_history(h, built('worked')[1], folder)
    print(repr(name), repr(cf.package_id(data)), cf.independence(facts, AUTHOR, FACILITATOR))
~~~

### R3 — blocking — Numeric JSON package IDs earn verified independence

SPEC §6.10 and AVC-C28/C31, artifact Repair 2 supported program form, check-formats.py decoded and package_id (409–435). The numeric 42 and 1.75 become strings through parse_int=str and parse_float=str. Both produce verified with no reasons. The Node compiler rejects these package IDs with SOURCE_INVALID, while the string "42" is legitimate. The helper requires actual string identity even though it does not perform full compilation.

Keep number tokens distinct from strings, retaining the long-number control. Require unverified or a documented refusal with zero original credit for invalid program evidence. Test integer, decimal, exponential and quoted controls at Q0, on later revisions and in historical classification. Include them in the independent Node comparison.

### R4 — blocking — Escaped unpaired surrogate aborts history verification

Same rule and reproduction. The final ID is represented by an ASCII JSON escape. The helper accepts the decoded ID, then scan at check-formats.py:532–535 attempts UTF-8 encoding and raises UnicodeEncodeError. This does not produce a defined refusal or independence status. The compiler's package-name check alone does not reject it.

Handle an unrepresentable search identity explicitly before scanning. Return a controlled refusal or unverified with a reason. Do not silently substitute a replacement character. Cover both unpaired surrogate directions and legitimate supplementary characters in escaped and literal forms. Document any narrower evidence constraint and preserve matching for ordinary strings.

### Verification

Checked both the submission and merged tip with check-pack.py and git diff --check. Explicit claim bases also pass on the merge. Python 3.10.5, Node 24.12.0 and jsonschema 4.26.0 on the unchanged merged work products. check-formats.py check 124/124, check --stage-1 70/70, cross 103/103. All six probe-outcomes.cjs modes passed. Repair 1 matrix 56/56. Repair 2 matrix 66/66 including the documented additional reasons on E03 and G04, --submitted 66/66 as recorded. Git failures 68/68 in this checkout, matching the clean-clone count. Identity 25/26 agree with the Node check, the documented exception being duplicate names. The new counterexamples fall outside those samples.

Both check-repair.py faults and check-repair-2.py faults passed including clean recovery. I treat these as sensitivity evidence. The 66-row matrix was committed before repair. The expectation notes also name planned faults, but the detailed fault harness and Git failure runs came with the repair. No full library suite, native authoring or physician testing. D-AV-03 remains proposed and AV-A4 queued.

Verdict: changes-requested

## Re-review 3

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 7076728aadf0dcc9ee07a3942b9cc7cd3d58dc22
Claim base: 50d708c3d4b0bc5ebcd1f57f439513e00a6f8fdd

2026-12-21. Target in-review on the fetched branch. Claim 58b39464, predictions fb7ca766 before the checker change. The Repair 3 tests, fault targets and matrix are identical to the expectations commit. Reviewed the changed paths against the base. The parallel A2a files came through 4284ad21. A3 changes are confined to the tracker, artifact, helper and repair-3 evidence. A3 outputs match merged 4843c8c0156527d9eb0a28edcc7fa3c2836e28bc. Worked history, prior repair directories, SPEC, decisions and compiler unchanged.

### Findings

- R3 resolved. Replayed the exact shared reproduction above. JSON numbers 42 and 1.75 yield unverified Q0-NOT-PROGRAM. The strings "42" and "demo" verify with complete evidence. The decoder keeps numbers distinct from identifiers without converting to floats or bounded integers. Numeric 42 is an invalid package identifier. It cannot establish the identity of the string "42".
- R4 resolved. The same snippet with the escaped high surrogate now yields unverified PACKAGE-ID-UNSEARCHABLE before UTF-8 encoding. This separate reason is appropriate because the evidence search requires a representable ID even where the compiler accepts the string. Checked scalar handling, exact whitespace membership, the scan filter and fallback against the contrast cases. Neither missing evidence nor an invalid ID earns original credit.
- Earlier R1 and R2 remain resolved in the regression matrices. Keep O1 as an owner decision on terminology for a post-lock, pre-authoring change. Such a revision cannot replace the original score.

### Checks and limits

Python 3.10.5 and Node 24.12.0. check-pack.py --base 50d708c3 passed in a clean target clone and on the merged branch. Default pack and git diff --check passed. On the identical merged work products check-formats.py check 124/124, check --stage-1 70/70, cross 103/103, all six probe-outcomes.cjs modes passed. Repair 1 matrix 56/56, Repair 2 matrix 66/66 including the previously documented deviations, identity 25/26 with the duplicate-name exception, git-failures 68/68 in this checkout. Repair 3 matrix and matrix --submitted both 106/106 against their respective predictions. Differential 93/95 exact, with duplicate member names and invalid UTF-8 deliberately excluded from proof. No other differences.

Reran faults for all three repairs. All 10, 11 and 15 controls respectively caught the deliberate changes and recovered on clean inputs. No remaining blocking finding. Verification covers recorded history available in the clone. It cannot establish undisclosed work, renamed plans or truthful participation. Native PPL needs its own evidence support before the trial. No library suite or physician testing. D-AV-03 remains proposed. AV-A4 may start.

Verdict: accepted
