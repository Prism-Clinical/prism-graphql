# B3a — Compiler support for the assessment descriptor

Status: ready for review. Not self-accepted.
Base commit: `164afa5` (B2b re-review accepted at `3c5cccd`). **Date:** 2026-12-06.

## Given → produced

Given a program whose EvidenceQuery carries the approved optional `assessment` member, the compiler now produces an authentic, immutable compiled descriptor that keeps its exact meaning, or precise diagnostics when it is invalid. Programs without the member compile to exactly the packages they compiled to before.

In scope:

- the compiler and its types;
- the two synthetic programs (G, H);
- the nine GERD scenarios, the GERD README setup;
- focused tests.

Not in scope, and not done:

- request generation, response validation, conversion, the registry and next-snapshot processing;
- any evaluator change;
- the replay `payloadDigest` format (B2a O2 / B2b O4).

## Authority and decisions

- **Implemented contracts, all owner-approved:**
  - B1-P1: query-owned optional descriptor, fixed two-token `ReportedAssertion` mapping, no new node kind.
  - B1-P2: the descriptor is kept exactly; descriptor-only edits keep the contract digest.
  - B1-P3: a present descriptor must be structurally complete, in preview too; an absent one stays valid.
  - B2a-P1: the descriptor-digest projection. It is not implemented here, only checked for compatibility.
  - B2b-P1: the `s-assess` source and the GERD companion coverage edit (B2b §1, F1 repair).
  - B2b-P3: the two experimental authoring constraints, owner-approved amendment.
- **Accepted reviews used:** B1, B2a, B2b (`reviews/`). B2b's review records that B3a is required (`UNKNOWN_EXECUTABLE_PROPERTY` at `/nodes/0/assessment` before this slice).
- **No new semantic proposals.** The routine implementation choices below stay within those contracts. They are listed so the reviewer can check them:
  1. **Absent descriptor:** the compiled member is *omitted*, not `null`. Existing packages and test expectations are therefore unchanged.
  2. **Diagnostic codes**, all from the existing contract §5 set; no new code:
     - `SOURCE_INVALID`: wrong JSON kind, a missing member, a blank prompt, or a lone surrogate in the prompt;
     - `UNKNOWN_EXECUTABLE_PROPERTY`: an unknown member or extra answer token, including a `hole` member, so there are no descriptor holes;
     - `UNSUPPORTED_CONSTRUCT`: an answer type other than `ReportedAssertion`, a target other than the fixed mapping (swapped or Indeterminate), and the two B2b-P3 constraints;
     - `TYPE_MISMATCH`: a target from another enum;
     - `UNDEFINED_REFERENCE`: an unknown enum value, as for criteria.
  3. **Constraint diagnostics** sit at the `assessment` member, because its presence is what the subset restricts. The message names the value set or the admissibility rule.
  4. **"Exactly one code"** counts distinct `(system, code)` pairs. The existing expansion validation allows duplicate entries, and the contract digest normalizes them.
  5. **A whole-contract hole beside a descriptor** fails in both modes (`UNSUPPORTED_CONSTRUCT`). The hole leaves the value set and admissibility undecided, so the approved constraints cannot hold. Criterion holes keep the validated settings, so preview accepts a descriptor beside them.
  6. **Lone surrogates:** a prompt containing one is rejected using the existing `jsonValueProblem` check, because the B2a descriptor digest is computed over the prompt. This is not normalization: valid text is never altered.
  7. **Rationale prose:** both programs' `rationale` text is updated so it no longer contradicts the added source. G said "verbatim" of the conformance contract; H said its sources were not an approved response source. Rationale is not part of the contract digest.

## Result

**Compiler** (`libs/pathway-language/src/compile/`):

- `types.ts` adds `AssessmentDescriptor`: `prompt`, `answerType: 'ReportedAssertion'`, `answers` (the fixed mapping in its authored shape) and `location` (navigation only).
- An optional `assessment?` is added to the compiled `EvidenceQuery`. The descriptor holds no query reference, contract copy or digest. Its owner is the declaration it sits in, inside the authentic package.
- `compile.ts`:
  - `assessment` is accepted only on EvidenceQuery declarations; on any other kind it is still unknown.
  - `assessmentDescriptor()` validates the member, and `assessmentConstraints()` checks the B2b-P3 rules against the compiled contract and value set.
  - The compiled descriptor is built from fixed literals plus the validated prompt string, and is then detached and deep-frozen with the whole package.
  - Package registration, `compiledKind` and the contract-digest projection are untouched. The projection lists its members explicitly, so the descriptor is excluded by construction.

**Programs:**

- `libs/pathway-language/try/gerd/synthetic.ppl.json` (G) and `artifacts/A1/uti-synthetic.ppl.json` (H) gain `s-assess` in `q.demo.retrieve.sources` and the B1 descriptor.
- The descriptor was copied by script from B1's JSON blocks, so the wording is exact.

**GERD scenarios:**

- Each of the nine files gains exactly one statement and changes nothing else (13 added lines, 0 removed per file):

  ```json
  { "id": "cov-assess", "appliesTo": { "snapshot": "snap-1" }, "recordType": "demo-model/DemoAssessment@0.1", "subject": "P1", "sources": ["s-assess"], "status": "Complete", "attestedBy": "assessment-harness@1" }
  ```

- Every scenario uses `snap-1`/`P1`, has only the `cov-all` chart statement, and no `s-assess` record. The script asserted all of this before editing.

**README** (`try/gerd/README.md`): a new "Answer-channel setup" paragraph. The outcome table and the two controlled-change sections are unchanged.

**Compiled descriptor for G**, as asserted in the tests:

```json
{ "prompt": "Synthetic GERD exercise: is the demonstration item affirmed in this assessment? This is not a clinical dysphagia assessment.",
  "answerType": "ReportedAssertion",
  "answers": { "affirmed": { "enum": "AssertionValue.Affirmed" }, "denied": { "enum": "AssertionValue.Denied" } },
  "location": "/nodes/0/assessment" }
```

H is the same with its B1 prompt.

## Acceptance accounting

| Requirement / PA case | Expected | Evidence / test | Status / limitation |
|---|---|---|---|
| Positive examples compile to independently specified structures (prompt B3a) | G and H descriptors equal B1's fragments plus location, normal and preview | `compile-assessment.test.ts` "valid descriptors" | Exact check |
| Descriptor meaning retained exactly (B1-P2) | No trimming or normalization | "keeps the prompt text exactly"; fault check: `trim()` fails 2 tests | Exact check |
| Descriptor identity compatible with B2a-P1 | Projection of the compiled descriptor = `7dcc3fde…309d07` (G), `407d1a0c…1f3ee1` (H) | "reproduces the B2a-P1 descriptor digests" | Exact. The test recomputes; no digest API was added |
| Descriptor-only edits keep the contract digest (B1-P2) | Prompt edit or removal: digest unchanged; descriptor digest changes | "descriptor-only edits …" | Exact check |
| `s-assess` changes the contract digest as B2b-P1 specifies | G `c1c3715f…` → `5177d1e2…`; H `194fdf84…` → `0168a0b2…` | "adding s-assess gives the B2b contract digests" | Exact check |
| Absent descriptor valid; packages unchanged | No `assessment` member; compiles in both modes | "a query without a descriptor …"; full suite unchanged | Exact check |
| Invalid types, references and unsupported forms give precise diagnostics | Code + JSON Pointer, identical in normal and preview | 21-row table, non-object, wrong-kind owner | Exact check of code and location; message prose checked only for the constraints |
| No descriptor holes (B1-P3) | A `hole` member is unknown in both modes | "descriptor hole" row | Exact check |
| B2b-P3 constraints (this subset only) | Two codes, zero codes or no ClinicianDocumented → failure; the same contract without a descriptor compiles | "experimental authoring constraints" | Exact check |
| Preview boundary | Whole-contract hole + descriptor fails; criterion hole + descriptor previews; normal compilation reports only the hole | Last two constraint tests | Exact check |
| Immutable, authentic packages | Frozen descriptor, detached from source edits; copies are not authentic | "compiled packages stay authentic …" | Exact check |
| Existing consumers: Need entry point | `experimentalQueryNeed` accepts the package; key digest `5177d1e2…` | "the existing Need entry point …" | Exact check |
| Existing examples keep their behavior (B2b §1, F1) | All nine GERD outcomes, the edit matrices and the clinical preview unchanged | `gerd-trial.test.ts` (13 tests, unmodified expectations); full-output comparison (Verification §2) | Exact check. The contract digest changes by design and is excluded from the comparison |
| PA-002/003/012/014/015/021/022, authored portions | Descriptor and answer type pinned; old-contract identity changes; preview/hole boundary kept | Tests above | Authored portion only. Response-side behavior is B4–B7 |

## Verification

All checks ran on Node v20.20.0 with npm 10.8.2, TypeScript 5.9.3, Jest 29.7.0 and ts-jest 29.4.14, in `libs/pathway-language`.

1. **Tests:**
   - `npm run typecheck` passes, and `npm run build` passes.
   - `npm test` passes: 34 suites, 1223 tests. Before this slice it was 33 suites and 1182 tests; the difference is the new 41-test `compile-assessment.test.ts`.
   - `gerd-trial.test.ts` passes 13/13 with its expectation matrix unchanged. That covers the nine-scenario matrix, the swapped-criteria and restricted-assertionKind edits, the nine clinical-preview cases and the normal refusal of the clinical holes.
2. **Full-output regression** (scratch scripts outside the repository):
   - **Baseline:** captured before any program or scenario edit, using the built runner (`try-ppl` `run`, `--json`) for base G, swapped G, restricted G and the clinical preview over all nine scenarios (36 runs).
   - **After the edits:** all 36 runs are identical in the complete `execution` and `compile` objects, exit code, stderr and mode.
   - **Negative control:** the new G with the *old* scenarios differs from the baseline in 9/9 full executions, so the added statement is what preserves behavior.
   - **Need comparison:** `experimentalQueryNeed` on old G + old scenarios versus new G + new scenarios is identical in 9/9 once the contract digest is excluded. Only two digests were observed: `c1c3715f…` (old) and `5177d1e2…` (new).
3. **Fault checks.** Each fault was injected into `compile.ts`, then the file was restored and the tests re-run green:

   | Fault | Result |
   |---|---|
   | No constraint call | 6 tests fail |
   | No fixed-mapping check | 2 fail |
   | Prompt trimmed | 2 fail |
   | `assessment` not accepted | 39 fail |
   | `null` instead of an omitted member | The suite does not typecheck |
   | No lone-surrogate check | 1 fails |

4. **Evidence for B3b's review (not a B3b decision).** The B2b reviewer's walkthrough script was re-run against the repository G and H as they compile now, descriptor included. Its old "undeclared source" control no longer applies, because the repository programs now declare `s-assess`.

   | Row | G | H |
   |---|---|---|
   | W0 | `Unresolved(Missing)`, evidence Need with key digest `5177d1e2…` | same, `0168a0b2…` |
   | Affirmed | Known(true) | Known(false) |
   | Denied | Known(false) | Known(true) |
   | W3/W4 | `Unresolved(InsufficientEvidence)` | same |
   | W5 | `Unresolved(Conflicting)` | same |

   Provenance carries the request and response IDs. The descriptor's presence therefore changed no evaluation result in these rows. B3b remains queued, and nothing here marks it skipped.
5. **Mechanics:** `programs/check.py` passes, the JSON blocks in this artifact parse, the local links resolve, and `git diff --check` is clean.

**Not run:**

- the repository-wide prism-graphql lint, typecheck and tests (only this library changed);
- Node 18;
- any clinical or human review.

W6–W8 and R1–R25 remain paper examples, because no validator, converter or registry exists.

## Remaining work and handoff

- **Open, unchanged:** the `payloadDigest` format (B2a O2 / B2b O4, settled in B4); the optional B2a notes O4/O6.
- **For the reviewer:**
  - Confirm that each scenario diff is the one added statement.
  - Confirm that the rationale edits (choice 7) and the whole-contract-hole rule (choice 5) read as faithful applications of the approved contracts, not new semantics.
- **Next:** independent review of B3a under `REVIEW.md`. B3b's review follows only after B3a is accepted. B3b is not executed and not marked skipped.
