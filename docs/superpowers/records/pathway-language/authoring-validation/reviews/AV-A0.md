# AV-A0 independent review

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 0146ae55327ccec416326194d0d2cf8a1ef3f6f3
Claim base: 81d816f1cf47e3e882c5ca13e3a6e9ea4886d780

2026-12-20. Reviewed the capability inventory, supporting inventories, expectations, controls and tracker. Scope is clean. The 18 files since the pre-claim base include expectations.md (17 since 14ebe59). Claim be1d2c9 precedes 14ebe59, whose expectations are unchanged. No implementation, owner approval or human observations.

## F1 — blocking — Program counts and usage disagree with the underlying files

Required work §§5, 11. AV-A0.md:263,400 and AV-A0/inventory-programs.md:23. From the repository root:

    python3 -c 'import json,subprocess,collections; p=subprocess.check_output(["git","ls-files","*.ppl.json"],text=True).splitlines(); c=collections.Counter(json.load(open(f))["package"]["id"] for f in p); print(len(p),len(c),c)'

Observed 15 files, 9 package IDs, six pairs and three singletons. Both totals say 11. Include the schematic pair as well as both R6/R9 pairs. G17 says historical C2 and R6/R9 programs run only through their harnesses, contradicting inventory row 8 and the R6 GERD companion in assessment-origin.test.ts:54 and episode-scope.test.ts:277. Reconcile each reuse claim and the summary from the tracked paths. Preserve the distinction between executing a historical harness and consuming one of its programs in Jest.

## F2 — blocking — Expected-output inventory misses existing shapes

Required work §§5–6. AV-A0.md:267–275 and inventory-programs.md:25. Read the top-level keys of expected in each tracked file in programs/examples and conformance/explicit-assertion-v0/fixtures, grouping by family and key set. The listed EA fields describe only part of the corpus. I counted stages in 30 EA files, outcome in 5, markers and publication in 3 each, diagnostics and preview in 2 each. PPL examples include queryPreview in 3. All 12 CAN expectations have equalPayload, variants and undeclaredFields. Include the variants and their actual comparison paths with representative file evidence. Distinguish a fixture's expected block from hand-written assertions. This matters for A3/A4 when judging what can be reused.

## F3 — blocking — AVC-P01 lacks independent dispositions and accurate evidence

AV-A0.md:151–153, 453–455, 468–472, 502. The prompt requires one row per SPEC §1 fact. Row 46 gives one verdict to four separate SPEC topics across two repositories. Split them with individual evidence and reconcile the totals and acceptance accounting. For negative searches give the pinned scope and reproducible command plus positive source evidence where available.

Row 33 treats assessment.ts:33–35 as three digest schemes. The third is RESPONSE_ENVELOPE, a format tag. See assessment.ts:64–68,308–310. The response payload digest is bare SHA-256 hex over the canonical semantic payload including actorId and excluding the envelope tag. Cite the actual digest computation and distinguish it from envelope versioning. Keep the query and descriptor identities separate.

For the production row, git ls-files '*CLAUDE*' returns no file at this base. Separate local deployment instructions from tracked repository evidence (e.g. merge-readiness/artifacts/M1.md:72) and from unobserved live state. Static imports support a claim about the inspected code. There was no live deployment check. No live probe is requested.

## F4 — blocking — Clean-checkout control commands depend on private paths

Prompt positive and negative controls, verification and reproducible handoff. AV-A0.md:510–519, controls/controls.cjs:1–10 and census.cjs:1–15. After building, run node controls/controls.cjs PC-a from artifacts/AV-A0. It exits 1 with MODULE_NOT_FOUND for /home/claude/... instead of compiling. PC-b and NC-b can also exit 1 for that unrelated reason. The census needs a missing scratch file list. Historical captures can stay intact. Supply runnable checkout-relative commands or a portable companion under the authorized artifact directory. Derive the file list from Git, use disposable output, verify actual diagnostics and process statuses including NC-a, and rerun from a fresh checkout. Keep 14ebe59 unchanged.

## Optional clarifications

- O1. AV-A0.md:21,35. Scope JSON lowering to the D-AV-01 proposal. Summarize §6.10 as locking the original predictions before PPL authorship, then binding before execution. Merely committing before execution is insufficient.
- O2. inventory-exports.md:3 points to a list of 233 type names in §3, which contains a count. Correct the pointer or describe the count. The count itself checks out.

## Independent checks

- Fetched the branch and main (6a7be52). git diff --name-only, git diff --check from 81d816f1, check-pack.py --base 81d816f1, --next (REVIEW AV-A0), repository whitespace (630 files) passed. Default check-pack.py rejected a stale local origin/main as designed. It passed in a clean clone with origin/main set to the fetched main SHA.
- Node 24.4.1, npm 11.4.2, Python 3.10.5. npm ci --prefix libs/pathway-language --offline, package typecheck, build and npm test --prefix libs/pathway-language -- --runInBand passed, 1939 tests in 45 suites. Offline installation does not verify the reported online audit. programs/check.py passed (2 programs, 16 examples, 10 corpus files). validate.py passed (181 fixtures, 156 cases, 12 deferred canonical checks).
- Independently called experimentalCompile and experimentalCompilePreview for all tracked programs. 10 normal successes, 5 refusals and 17 diagnostics, 15 preview successes. Demo compiled, GERD had the three specified holes, NC-b gave UNSUPPORTED_CONSTRUCT at /applicability/expr. npm run -s try:ppl with the specified demo and established scenario returned 0 and f.demo True. The captured clock scenario returned 2 naming clock. Git status stayed clean. Runtime exports and TypeScript export declarations reconcile to 68 values and 233 types.
- Inspected dashboard bc6ba48 (editor, callers, upload action), service import search and Composition tracker at 5e7fd6a. Marker support and limited location fidelity can coexist. The RFC allows textual projection. Stage A deferral raises no owner conflict. Keep Composition evidence dated and both external gates unsatisfied. No live service, dashboard build, clinical or human review.

Repair AV-A0 only under EXECUTE §7. No new owner decision. Successors remain queued.

Verdict: changes-requested

## Re-review 1

Reviewer: Codex independent AV review session
Reviewer kind: agent
Target: 5fab5a25469c94041b4c5e93ca29820e1d7ba8e9
Claim base: adca6bbf0f74c9351f4a261feb3d50e3917e96d4

2026-12-21. All four blocking findings and both clarifications are resolved. The eight repair paths are authorized. The two expectations files match their commits 14ebe59 and 4bd1fbd. The original controls and previous review were unchanged at submission. The recorded D1 correction distinguishes a historical capture in the AV pack from an actual external consumer.

- F1 resolved. The census reconciles 15 files to nine IDs (six pairs and three singletons), 10 normal successes, five refusals with 17 hole diagnostics and 15 preview successes. The program inventory and G17 distinguish Jest consumption of the R6 GERD program from the historical harness.
- F2 resolved. I grouped expected dictionaries by sorted key set directly from git ls-files. EA has five shapes among 169 fixtures, CAN one among 12 and PPL two among 16. The comparison inventory distinguishes mechanical checks, engine assertions and untested fields. For example fixture-runner.ts:854 counts evaluation obligations without comparing their contents. Preview separately checks absence of Needs at lines 1032–1040. Carry G20 into A3/A4.
- F3 resolved. Recounted 90 unique S rows, 87 confirmed, two differing and one unobserved. S45 correctly qualifies the broad ID exclusion because identity.ts:122 retains the value-set ID. S60 includes assessment exit 4. S90 separates unobserved live state from code inspection. The digest table correctly distinguishes the response envelope from the bare payload hash in assessment.ts:308–310. Gateway forwarding stays open for A5a. Composition is a dated observation, with neither external gate satisfied.
- F4 resolved. A fresh full clone with spaces in the path began without dist. From /, node <absolute-path>/repair-1/av-a0-repro.cjs --print-types built and passed 59/59 with no history skips. Git status remained clean. No private executor paths were needed.
- O1 and O2 resolved. JSON lowering remains proposed. The baseline is locked before authorship and binding occurs before execution. The TypeScript inventory includes the 233 names and reconciles the 68 runtime exports.

### O3 — optional — macOS negative-control setup

On stock macOS, bash repair-1/negative-controls.sh returned 1. Fourteen of 15 controls matched. At line 39 BSD sed interprets the substitution following -i as a backup suffix. N1a therefore ran on the unchanged nine-ID inventory and returned 0. In the disposable clone I repeated the same substitution with sed -i.bak, verified the file actually stated 11, and reran the helper from / with --no-build. It exited 1 on exactly the expected inventory check. Restoring the file gave 59/59. Use a portable substitution and check the mutation succeeded when next touching the driver. This concerns only the additional fault setup. All required portable discovery checks passed unmodified and the negative behavior was independently demonstrated.

### Verification and handoff

Node 24.4.1, npm 11.4.2, Python 3.10.5. Fresh clone with fetched main 6a7be52. npm ci --prefix libs/pathway-language --offline, helper build, npm run typecheck --prefix libs/pathway-language and npm test --prefix libs/pathway-language -- --runInBand passed (1939/1939, 45 suites). Offline installation gives no current online audit evidence. programs/check.py passed (2 programs, 16 examples, 10 corpus files), validate.py passed (181 fixtures, 156 cases, 12 canonical checks deferred). check-pack.py default in the clone and --base adca6bbf in the review checkout passed. --next identified REVIEW AV-A0. git diff --check and repository whitespace passed (635 files). No live system, human trial, admin build or clinical validation.

Discovery only. No architectural proposal approved. AV-A1, AV-A3 and AV-A5a satisfy their start gates. No successor executed.

Verdict: accepted
