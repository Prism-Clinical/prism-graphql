# B3a — Independent review

**Target:** `84768e4`, parent `164afa5`. **Date:** 2026-12-07. **Verdict:** accepted. No blocking findings.

## Independence and scope

This reviewer planned the slice and reviewed its prerequisite contracts but did not implement B3a. Reviewed the actual compiler/type/test/program/scenario diff, B3a artifact and prompt, accepted B1/B2a/B2b decisions and B2b review, and the shared REVIEW.md protocol. No implementation or repair edits were made during review.

## Findings and choices

No blocking correctness or acceptance gaps found. The seven implementation choices are consistent with the approved experimental subset:

1. Omitting an absent descriptor preserves the prior compiled shape.
2. Existing diagnostic codes distinguish malformed structure, unsupported constructs, unknown fields, undefined enum targets and type mismatches without introducing new semantics.
3. P3 constraint diagnostics at the assessment member identify the declaration that activates those restrictions; messages identify the failed constraint.
4. Distinct `(system, code)` counting agrees with existing set normalization; duplicate entries do not introduce another concept.
5. A descriptor beside a whole-contract hole cannot demonstrate the approved P3 constraints and is rejected in both modes. Criterion holes retain the settings, so a complete descriptor can remain in preview. This does not permit requests from preview packages.
6. Rejecting lone-surrogate prompt text protects the descriptor's canonical digest boundary. Valid text is retained exactly; no trimming or Unicode normalization occurs.
7. The two rationale updates remove claims invalidated by the approved source addition without changing clinical meaning or the contract-digest projection.

The descriptor stays on its owning EvidenceQuery in an authentic detached, deeply frozen package. The compiler accepts only the fixed answer mapping and rejects unsupported members. No evaluator, response processing, registry, Need policy or clinical program changes are present. The descriptor-digest API is not implemented here; its compatibility is tested using the accepted projection.

## Executed checks

Node v24.4.1, isolated detached worktree at the target commit. Installed the package's locked dependencies with npm ci --ignore-scripts; no lockfile changes.

- Typecheck and build pass.
- Focused Jest run: compile-assessment.test.ts and gerd-trial.test.ts, **54/54 tests** (41 + 13), two suites pass. This covers descriptor validation in both modes, exact prompts, fixed mapping, constraints, ownership/freezing, digest compatibility, criteria holes, whole-contract holes and existing GERD behavior.
- Programmatic scenario-diff check: each of the nine scenario JSON documents differs from its parent-commit version by exactly one coverage statement. Each added statement names s-assess, Complete, assessment-harness@1 and the matching snapshot, subject and DemoAssessment record type. Records and chart statements are unchanged.
- Independent scratch regression: original inputs extracted with git show from `164afa5` versus current inputs, both using the freshly built target compiler/executor. Base, swapped-criteria, restricted-assertion-kind and clinical-preview variants across nine scenarios give **36/36 equal runner results**, excluding only the temporary program/scenario filenames. Compile summaries, execution objects, mode, exit status and stderr match. This compares old/new inputs under the target engine; it is not a separate execution of the parent compiler.
- Negative control: extended G with the old scenarios changes **9/9** results, confirming the coverage additions are necessary.
- Need comparison: **9/9 equal complete QueryNeed results after normalizing only the two specified contract digests**, c1c3715f… and 5177d1e2…. No other fields were excluded.
- programs/check.py passes: 2 programs, 16 examples, 10 corpus files unchanged (mechanical checks only).
- git diff HEAD^ HEAD --check passes.

An initial scratch comparison included temporary filenames and failed only on those paths; the comparison was corrected to exclude those two runner metadata fields before the successful 36-case run. No application code changed.

The full 1,223-test suite and executor's mutation experiments were not independently rerun; those remain executor-reported. Repo-wide tests/lint, Node 18/20 and clinical/human review were not performed. No validator/converter/registry exists, so no response-loop acceptance is claimed.

## Acceptance and handoff

B3a meets its Given → output contract. Both synthetic examples compile with their exact B1 descriptors; source declarations and scenario changes implement approved B2b choices; existing expected outcomes remain unchanged. Clinical source preview and corpus are untouched. No new owner decision is needed for this slice.

B3a is accepted at `84768e4`. B3b becomes ready for its own conditional evaluator assessment; **it is not skipped**. Its executor should verify the accepted compiled programs against the hand-derived walkthrough and existing conformance, and document whether evaluator work is needed. Independent review must decide any proposed skip. B4 remains queued. B2a/B2b replay-digest and other carried notes remain open; this review grants no new semantic or clinical approval.
