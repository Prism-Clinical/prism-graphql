# Reviewer guide: PR #64, experimental PPL baseline

**For:** an engineer reviewing `docs/pathway-language-direction` → `main`. **Prepared in:** M3 (2026-12-14). This is a reading map, not a specification. The authoritative status table is the package README's [capability matrix](../../../../../../../libs/pathway-language/README.md#capability-matrix).

## 1. What the PR is

The PR introduces the **Prism Pathway Language (PPL)** experimental baseline: an isolated TypeScript package (`libs/pathway-language`) with the following parts, plus the contracts, conformance fixtures, trials and review records it was built against:

- a compiler for a small JSON pathway language;
- an evidence evaluator (stages S1–S7);
- a bounded Education Recommendation runtime;
- a provider-assessment harness.

**Production boundaries** (M1 §2, verified by search and configuration inspection):
- **No consumer:** nothing in `apps/`, `gateway/`, `shared/`, `tests/`, `k8s/`, Docker or root configs imports or builds the package.
- **Separate tooling:** root Jest, TypeScript and workspaces do not include it. It has its own `package.json` and lockfile, and its only runtime dependency is `canonicalize@2.1.0`.
- **Nothing on the server side changes:** there is no change to schemas, resolvers, migrations, services or the live deployment.
- **Exception: merging triggers the existing staging CD workflow** (`cd-deploy.yml`). This is owner decision D-M1-4.
- **Not for patient care:** everything is labelled experimental and nonclinical. No clinical content is adjudicated, and no result is a care recommendation.

## 2. Size: what you are actually reviewing

| Point | Commit | Diff from merge base `16a2ffd` |
|---|---|---|
| Audited baseline (M1) | `07c8dee` | 474 added files, +110,992 lines, under `docs/superpowers/` and `libs/pathway-language/` only |
| After M1 and M2 (M3 start) | `6d46757` | 491 added files, +113,110 lines. That is 17 more files: the merge-readiness records, the PPL CI workflow, 4 CI scripts and `.gitattributes`. One baseline file changed (`src/s6/base.ts`: one trailing blank line removed in M2) |
| Current head | `c756af1` (M3) | 494 added files, +114,059 lines. M3 adds 3 files (`artifacts/M3*`) and edits documentation only |

Of the 474 baseline files, most are evidence rather than code (M1 §3 inventory):

| Group | Files | Review approach |
|---|---:|---|
| Implementation (`src/`, excluding tests) | 42 (9,464 lines) | **Review closely** |
| Automated tests and test support | 46 | Review the contract-derived tests and the fixture runners |
| Conformance fixtures and example programs with expected values | 193 | Spot-check. They are inputs authored independently of the code |
| Runner programs, trial programs and scenarios | 45 | Run them (§5) |
| Contracts, specs, proposals | 12 | Read the ones in §3 |
| Conformance validators and canonicalization notes | 4 | Run them (§5) |
| Package configuration, lockfile, README | 5 | README first (§3) |
| Work-pack records: rules, tracker, prompts, reviews, predictions, explanations, observed results, scripts, session materials, slice artifacts | 115 | Supporting evidence. Read only what a claim depends on |
| Clinical source corpus and manifest | 12 | Owner decision D-M1-1. Not executable |
| **Total** | **474** | Matches M1 §3 |

You do **not** need to read the development history to review the implementation.

## 3. Suggested reading order

These are suggested paths, not measured times.

**15 minutes: orientation.**
1. Package README: [Overview](../../../../../../../libs/pathway-language/README.md#overview), [Current status](../../../../../../../libs/pathway-language/README.md#current-status), [How PPL works](../../../../../../../libs/pathway-language/README.md#how-ppl-works), [Capability matrix](../../../../../../../libs/pathway-language/README.md#capability-matrix).
2. Run the [Quick start](../../../../../../../libs/pathway-language/README.md#quick-start), at least the four schematic scenarios and one preview.
3. Skim [`src/index.ts`](../../../../../../../libs/pathway-language/src/index.ts): every export is `experimental*`.

**30–45 minutes: implementation and reliability.**
1. [The pipeline table](../../../../../../../libs/pathway-language/README.md#the-evaluation-pipeline-s1s7). Then read `src/execute/raw.ts` (orchestration) and `src/s6/` (resolution).
2. `src/compile/compile.ts`: diagnostics, the hole rules and the disjointness obligation.
3. `src/recommendation.ts` with [R1 §2–§4](../../../provider-assessment-loop/artifacts/R1.md#2-the-recommendation-declaration-proposed-d-r1-1-d-r1-2-d-r1-7).
4. `src/assessment*.ts` and `src/try/try-assess.ts`, with the [provider walkthrough](../../../../../../../libs/pathway-language/README.md#provider-assessment-experimental-harness).
5. Tests: `fixtures.test.ts` (runs the conformance fixtures), `program-examples.test.ts`, `raw-configuration-errors.test.ts`, `recommendation-preview.test.ts`, `try-assess.test.ts`.
6. CI: [`.github/workflows/ppl-ci.yml`](../../../../../../../.github/workflows/ppl-ci.yml) and [M2](../M2.md).

**Deeper review: contracts, fixtures and trials.**
- [Evidence-query-to-predicate contract](../../../evidence-query-to-predicate-contract.md) §1–§6, and the [first-program contract](../../../first-program-implementation-contract.md) §2–§8.
- The [conformance README](../../../conformance/explicit-assertion-v0/README.md) and a few fixtures, for example EA-001, EA-007, EA-083 and EA-092.
- Trials with pre-committed predictions: [C2](../../../provider-assessment-loop/artifacts/C2.md) (change isolation) and [R6](../../../provider-assessment-loop/artifacts/R6.md) (Recommendations, with its [walkthrough](../../../provider-assessment-loop/artifacts/R6/walkthrough.md)).
- [Stage A](../../../../../specs/2026-09-30-pathway-language-stage-a-spec.md) for the Decision, Evidence and disposition semantics.

## 4. Main invariants to check

| Invariant | Where it is enforced | Where it is tested |
|---|---|---|
| Absence of evidence never becomes False. No relevant record (complete coverage) gives `Missing`; a relevant but inadmissible record gives `Inadmissible` | `src/s6/base.ts` | `s6-base.test.ts`; `try/gerd/scenarios/missing.json`, `other-encounter.json` |
| Disagreement is `Conflicting`, never resolved by ordering | `src/s6/` | EA-007; `conflicting.json` |
| An authoring hole is a marker, never Unknown or a Need, and blocks normal compilation | `src/compile/`, `src/preview.ts`, `src/execute/` | `compile.test.ts`, `raw-preview*.test.ts`, `recommendation-preview.test.ts` |
| A configuration error is thrown, never reported as patient uncertainty | `Raw*ConfigurationError` wrapping in `src/execute/raw.ts` | `raw-configuration-errors.test.ts` |
| Every result names its supporting or candidate records | S6 evidence assembly | `s6-evidence.test.ts`, fixtures |
| A provider answer enters only as an evidence record | `src/assessment-record.ts`, `assessment-snapshot.ts` | `assessment-*.test.ts`; C2 byte-identity checks |
| A Recommendation cannot change any Finding, Predicate or query | Sink-only references (R1 §2) | `recommendation-execution.test.ts`; R6 X1 |
| Inputs are captured once; outputs are deep-frozen; pure functions | `capture`/`detach` in `src/execute/raw.ts` | `raw-execution.test.ts` |
| The engine has no diagnosis-specific branch | The same code runs the GERD and UTI companions | R6 `sameEngineBehavior`; C2 |

## 5. Verify the main claims

From `libs/pathway-language`: `npm ci && npm test`, then the quick-start commands. From the repository root: the [local CI commands](../../../../../../../libs/pathway-language/README.md#testing-and-ci). Results executed for M3 are in the [M3 artifact](../M3.md) §5–§6.

**Hosted CI:**
- PPL CI runs on this PR (M2). Runs are recorded in [M2](../M2.md) §11 and §Repair, and the run for the M3 head in the [M3 artifact](../M3.md).
- **`PPL gate` is the recommended required check.** It has not been verified as required in branch protection (F-15, M5).

## 6. What the PR deliberately does not implement

- **Policies:** episode-only admissibility (contract accepted in R7; R8a and R8b paused); temporal rules and recency; clinical overrides or precedence.
- **Needs:** the lifecycle and obligations; program-level materiality; acquisition; conflict resolution; Recommendation-level Needs.
- **Language:** any action kind other than Education; Choice; authored `any` or `not`; a textual syntax or editor; a serialized IR.
- **Integration and approval:** authentication, persistence, production integration, clinical review or finalization, and human usability validation (C3 is awaiting a human participant).

**Known limitation kept on purpose:** the S1 fork-fallback asymmetry (EA-083/EA-092). Cause completeness must be revisited before any cause-driven behavior is built.

## 7. Remaining merge requirements and owner decisions

From the [merge-readiness tracker](../../TRACKER.md):
- **Slice sequence:** M3 independently accepted; then M4 (independent baseline verification; needs D-M1-3 decided first); then M5 (merge and staging verification).
- **D-M1-1, corpus authorization, open.** Whether the 10 corpus documents may stay in `main` and in its reachable history. No authorization has been recorded.
- **D-M1-2, merge method, open.** Conditional on D-M1-1.
- **D-M1-3, open, due before M4.** Whether to retain the 9 regenerable observed results.
- **D-M1-4, open.** Accept the automatic staging deploy triggered by the merge.
- **Before merge (M5):** check the GitHub settings (F-15), and confirm a green `PPL gate` at the final head.
