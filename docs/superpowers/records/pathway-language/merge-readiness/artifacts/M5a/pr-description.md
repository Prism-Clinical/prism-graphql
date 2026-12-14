# Draft PR description for PR #64 (M5a; not published)

Refreshed in M5a from the accepted [M3 draft](../M3/pr-description.md) against candidate `9eb14efca9c1bf6a20a581497c8fc67d2c591b16`. The live PR title and description were **not** changed.

**Publishing notes for the owner:**
- **Title:** the owner chooses. Proposed (54 characters, within the `CLAUDE.md` limit of 70): **Add experimental Prism Pathway Language (PPL) baseline**. The longer M3 title is still available.
- **Links:** links below are pinned to the candidate commit, so they keep working after merge or branch deletion. Links to the M5a records use the branch name because they are not in the candidate. Before publishing, if the head has moved, replace the pinned SHA and re-check the counts in "Size" and "Verification".
- **Counts (M5a repair).** Every count below is **historical**, measured at the verified candidate `9eb14ef` (506 files, +116,038 lines). Later merge-readiness commits add files; for example, `5420f7d` had 510 files and +116,533 lines. Before publishing, compute the final counts at the authorized head H against the current `main` B, and replace the labelled figures in "Summary", "Why the PR is large" and "Rollback":
  ```bash
  git diff --name-status "$B" "$H" | cut -f1 | sort | uniq -c      # expect only A
  git diff --shortstat "$B" "$H"
  git diff --name-only "$B" "$H" | grep -c '^docs/superpowers/records/pathway-language/merge-readiness/'
  ```
  Implementation and test counts change only if `libs/` changed after `9eb14ef`, which the M5b pre-merge gate would report.
- Everything between the two rules below is the proposed PR body.

---

## Summary

This PR adds an **experimental, nonclinical** baseline of the Prism Pathway Language (PPL), isolated in `libs/pathway-language`, together with the contracts, conformance fixtures, trials and independent review records it was built and checked against.

- **Not production-ready, not clinically validated, not for patient care.**
- **No application imports it.** No service, schema, migration, root build or Docker image changes. All files are new (506 at the verified candidate `9eb14ef`); no existing file is modified or deleted.
- Every exported function is named `experimental*`.
- Merge-readiness slices M1–M4 and the M4-F1 repair have been **independently accepted**. M5a (this preflight) is in review.

## Purpose and direction

Pathway logic in Prism is embedded in application code today. That makes three things hard: explaining why a result was produced, telling missing evidence apart from negative evidence, and predicting what an edit changes. PPL's direction ([direction note](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/2026-09-28-direction.md), [RFC](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/specs/2026-09-28-pathway-language-rfc.md)) is a small declarative language whose evaluation:
- keeps uncertainty explicit (`Unknown(Missing)`, `Unknown(Conflicting)`, `Inadmissible`), never silently turning absence into False;
- names the records behind every result;
- is pure and deterministic, so the same inputs always give the same outputs.

## Why one experimental baseline

The library's tests read the conformance fixtures, programs and corpus under `docs/`. A library-only PR would fail its own tests, and a docs-only PR would carry unverified material (M1 §8). The development record also cites commits on this branch as evidence. Examples are predictions committed before execution and independent review targets. A history-preserving merge keeps those commits reachable from `main`. Any reorganization is proposed as a separate, reviewed slice after the merge.

## What is implemented (experimentally)

The authoritative status table is the package README's [capability matrix](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#capability-matrix).

- **Compiler** for a small JSON pathway language. It reports diagnostics with JSON Pointers, refuses ambiguous programs (for example overlapping exclusive branches), and previews unfinished rules as *authoring holes*.
- **Evidence evaluator, stages S1–S7** (README: [pipeline](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#the-evaluation-pipeline-s1s7)). It resolves record revisions, candidacy, admissibility, selection, criteria, coverage and causes into `Evidence<Boolean>` and a three-valued query Decision.
- **Program execution and preview** from raw records, with one or more evidence queries per program.
- **Query-level Needs:** identity, existence and deferral.
- **Provider-assessment harness:** validate a synthetic provider answer, record it as an evidence record, build the next snapshot and reevaluate ([walkthrough](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#provider-assessment-experimental-harness)).
- **One fixed Education Recommendation** with a disposition reducer (`Proposed`, `NotApplicable`, `Withheld`, `Unresolved`), in normal and preview mode ([Recommendations](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#recommendations)).
- **Developer CLIs** `try:ppl` and `try:assess` with example programs and scenarios.

## Reliability properties demonstrated

These are verified by the test suite, conformance fixtures and trials. They are engineering properties, not clinical ones.

| Property | Evidence |
|---|---|
| Absence of evidence is never False: no relevant record gives `Missing`; a relevant but inadmissible record gives `Inadmissible` | `s6-base.test.ts`; GERD `missing` and `other-encounter` scenarios |
| Disagreement stays `Conflicting` and is never resolved by record order | fixture EA-007; `conflicting` scenario |
| An authoring hole is a marker. It is never `Unknown` or a Need, and it blocks normal compilation | `compile.test.ts`, `raw-preview*.test.ts`, `recommendation-preview.test.ts` |
| A configuration error is thrown and never reported as patient uncertainty | `raw-configuration-errors.test.ts` |
| A provider answer enters only as an evidence record | `assessment-*.test.ts`; C2 byte-identity checks |
| A Recommendation cannot change any Finding, Predicate or query | `recommendation-execution.test.ts`; R6 X1 |
| Inputs are captured once and outputs are deep-frozen | `raw-execution.test.ts` |
| The engine has no diagnosis-specific branch: the same code runs GERD and UTI | R6 `sameEngineBehavior`; C1; C2 |

## Test and conformance evidence

Results from a fresh clone of the candidate on Node 24.24.0 / npm 11.21.3 (M5a), matching the accepted dual-runtime results on Node 22.24.0 and 24.24.0 (M4, M4-F1):

- **Package:** `npm ci`, typecheck and build pass; **1,795/1,795 tests in 43/43 suites**, with 0 skipped, pending or todo, and the test inventory guard passes.
- **Conformance:** 171 fixtures and 149 contract cases validate, and the validator self-test passes.
- **Canonicalization:** an independent cross-check against `canonicalize@5.1.0` passes (24 RFC 8785 vectors, 31 occurrences, 20 assertions), and its negative control is detected.
- **Programs and sources:** 2 programs, 16 examples and 10 pinned corpus files are unchanged. The Recommendation sketch check (`R1/check.js`) passes.
- **CI tooling:** the helper tests pass 49/49, and whitespace is clean.
- **Retained results:** all nine regenerate from the candidate and match under the documented comparison rules (only the Node version and runner-label fields differ). All six generators succeed, and the historical C1 transcript is unchanged.

## Synthetic trial results (GERD and UTI)

All scenarios are fictional. The source documents are design inputs, not approved clinical guidance.

| Trial | What it checks | Result |
|---|---|---|
| [C1](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C1.md) | Provider-assessment loop for a GERD and a UTI program | 120/120 checks pass (191 CLI calls) |
| [C2](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C2.md) | Change isolation: edits to one program do not affect the other | 171/186 match their predictions; 15 mismatches, all explained (a prediction omitted an echoed file path); 0 unexplained |
| [R6](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6.md) | GERD and UTI Education Recommendations from source-pinned companions; predictions committed before execution | 52 runner calls; 8 prediction mismatches, all explained; 0 unexplained; the two companions have the same structure |
| [R7](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R7.md) | Baseline and repair checks for the episode-only admissibility proposal | Checks pass. The policy itself is not implemented |
| [C3 facilitator dry run](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C3.md) | Preparation for a human usability session | Dry run reproduces exactly. **The human session has not happened** |

## Repository boundaries and production isolation

- **No consumer:** nothing in `apps/`, `gateway/`, `shared/`, `tests/`, `k8s/`, Docker or root configuration imports or builds the package.
- **Separate tooling:** it has its own `package.json` and lockfile. Its only runtime dependency is `canonicalize@2.1.0`, and its production audit is clean. Root Jest, TypeScript and npm do not include it.
- **Docker:** no PPL file enters any image. The two root-context builds (careplan-service, pathway-service) copy only explicit paths. Their build context grows by about 6 MB because the repository has no `.dockerignore` (pre-existing).
- **Outside the two PPL paths:** `.gitattributes` (whitespace classes only, for three files), [`.github/workflows/ppl-ci.yml`](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/.github/workflows/ppl-ci.yml) and four `.github/scripts/ppl-*` helpers, and five specs under `docs/superpowers/specs/`.

## Why the PR is large

At the verified candidate `9eb14ef`: 506 added files, +116,038 lines, 0 deleted lines, no binary files. Later merge-readiness records add a few more files. Most of it is evidence rather than code:

| Area | Files | Lines |
|---|---:|---:|
| Implementation (`libs/pathway-language/src`, excluding tests) | 42 | 9,463 |
| Rest of the package: 43 test files, test support, CLI programs and scenarios, README, lockfile | 75 | 24,384 |
| Conformance fixtures and validators | 177 | 29,084 |
| Provider-assessment work pack: prompts, reviews, trials, results | 136 | 30,461 |
| Programs and examples | 20 | 5,296 |
| Specs and contracts | 12 | 7,125 |
| Source corpus: 10 documents, manifest, README | 12 | 5,741 |
| Merge-readiness records (M1–M4-F1) | 26 | 4,047 |
| PPL CI workflow, scripts and `.gitattributes` | 6 | 437 |

**You do not need to read the development history to review the implementation.**

## Suggested reading order

1. Package README: [Overview](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#overview), [Current status](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#current-status), [Capability matrix](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#capability-matrix), then run the [Quick start](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/libs/pathway-language/README.md#quick-start).
2. The [reviewer guide](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/merge-readiness/artifacts/M3/reviewer-guide.md). It gives a 15-minute and a 30–45-minute path and the invariants to check.
3. Implementation: `src/execute/raw.ts`, `src/s6/`, `src/compile/compile.ts`, `src/recommendation.ts`, `src/assessment*.ts`.
4. Contracts, as needed: the [evidence-query contract](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md) and the [first-program contract](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/first-program-implementation-contract.md).
5. Verification: [M4](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/merge-readiness/artifacts/M4.md) and [M4-F1](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/merge-readiness/artifacts/M4-F1.md).

## Implemented, verified, deferred

| Category | Content |
|---|---|
| **Implemented experimentally** | Everything in "What is implemented", as listed in the capability matrix |
| **Verified** | The engineering properties and results above, by automated tests, conformance fixtures, prediction-first trials and independent review |
| **Proposed or deferred** | Episode-only admissibility (contract accepted; implementation paused at R8a/R8b); temporal rules and recency; clinical overrides; Need lifecycle, obligations and acquisition; program-level materiality; action kinds other than Education; a textual syntax or editor |
| **Not done: clinical validation** | No clinical review, approval or finalization has taken place. No output is a care recommendation |
| **Not done: human usability review (C3)** | Prepared and dry-run; awaiting a human participant |

**Known limitation kept on purpose:** the S1 fork-fallback asymmetry (EA-083/EA-092). Cause completeness must be revisited before any cause-driven behavior is built.

## CI status

- **PPL CI:** runs on every PR to `main`, every push to `main` and merge groups. Its aggregate check `PPL gate` passes only if every PPL job succeeds. It passed on the candidate ([run 49342870053](https://github.com/Prism-Clinical/prism-graphql/actions/runs/49342870053)). `PPL gate` is **not** a required check on `main` today.
- **CI - Pull Request:** fails at "Build all services".
  - **Confirmed pre-existing failure pattern.** It fails at the same job and step on `main` at `16a2ffd`, before this PR ([run 36431549099](https://github.com/Prism-Clinical/prism-graphql/actions/runs/36431549099)), and has no recorded success in 306 runs. The lint, test and security jobs pass.
  - **The current failure appears consistent with that pattern, but an identical root cause is unverified** without the job logs. The PR does add files to the repository-root build context used by two services, although no PPL file is copied into an image.
  - The merge procedure compares the failing job, step and logs before merging.

## Operational effects of merging

- The push to `main` runs `CI - Pull Request` (expected to fail as above) and `PPL CI`.
- It also triggers `CD - Deploy to VM`, which targets **staging, a development environment not used for production** (owner, 2026-12-14). All 34 recorded runs since 2026-03-10 failed; the latest failed at "Setup SSH", before any deployment command. The run for the merge commit is observed and its actual outcome recorded. A failed deployment is reported as failed. Repairing staging is not part of this merge. See the M5a [merge checklist](https://github.com/Prism-Clinical/prism-graphql/blob/docs/pathway-language-direction/docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/merge-checklist.md).
- The live goprism.net host is deployed manually and is not affected by the merge.

## Rollback

If the owner authorizes it on evidence of an actual regression or an incorrect merge, the merge commit can be reverted against its first parent (`git revert -m 1`) through a normal reviewed PR. That removes the merged files from `main`'s working tree, keeps later unrelated changes and touches no existing file, migration or schema. History, including the corpus documents, remains reachable. Details are in the [rollback plan](https://github.com/Prism-Clinical/prism-graphql/blob/docs/pathway-language-direction/docs/superpowers/records/pathway-language/merge-readiness/artifacts/M5a/rollback.md).

## Before merge

- Owner decisions D-M1-1 (corpus retention, including history: scenario A, or B after its reviewed removal slice; C and D stop this merge), D-M1-2 (merge method; this procedure covers only a normal merge commit) and D-M1-4 (staging), recorded in the [merge-readiness tracker](https://github.com/Prism-Clinical/prism-graphql/blob/9eb14efca9c1bf6a20a581497c8fc67d2c591b16/docs/superpowers/records/pathway-language/merge-readiness/TRACKER.md). D-M1-3 is approved.
- Independent acceptance of M5a; a merge authorization comment on this PR naming the exact head SHA; then M5b executes the merge with `--match-head-commit`.

---
