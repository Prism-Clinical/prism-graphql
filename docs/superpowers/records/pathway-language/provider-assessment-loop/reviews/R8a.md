# R8a independent review · 2026-12-14

**changes-requested** at `4db7077dee98543db226c417525241ba2ea074fc`. Two bounded repairs. No new semantic decision. R8b and R9 remain queued. C3 awaits human review.

Reviewed [the prompt](../prompts/R8a.md), [report](../artifacts/R8a.md), [R7](../artifacts/R7.md) and [its review](R7.md), conformance files, contract amendments, compiler, S3, identity, Need, response validation and downstream consumers. Checked scope against the pack specification and REVIEW.md.

## F1 · High · The exported rule can change identity and allow a response through B4

`libs/pathway-language/src/s3/types.ts` exports a mutable object via index.ts. At `identity.ts:59–60,204`, identity compares against its live contents on each call. The compiler and S3 capture canonical bytes once. Consequently the same authentic compiled package can give opposite answers about whether its scope requires an encounter. This violates D-R7-2(b), D-R7-3(ii) and the step 7 boundary at `assessment.ts:538`.

Reproduced with unchanged implementation in a separate process. In the existing “B4: a five-member request claiming the episode-only digest” test, after compiling and preparing the inputs, execute:

```js
Object.assign(EPISODE_ONLY_ENCOUNTER_RULE, { anyInEpisode: false })
```

Then run the same public validation call. Expected the existing configuration error. Got a genuine accepted result, and public B5 conversion produced a record with encounter N1. No fabricated acceptance or private API was used. Separately, with an unknown encounter, changing the exported object's contents to the equality rule inverted deferral between the two compiled programs.

Keep the authoritative comparison independent of caller mutation. Freeze the new exported literal and use a private stable rule representation for identity. Add public regression coverage for the unchanged four-member key and deferral behavior, the same-encounter control, and continued step-12 refusal after an attempted mutation. Show the regression fails at the reviewed commit. Preserve ownership checks and leave episode-only provider support for R8b.

## F2 · Medium · The conformance validator accepts numeric true

In a scratch copy change only the twin query's `anyInEpisode` value from JSON `true` to `1`. Running `validate.py` still exits successfully with 181 fixtures. Both normal and preview compilers reject this rule with `UNSUPPORTED_CONSTRUCT`. Python dictionary equality at `conformance/explicit-assertion-v0/validate.py:180,347` treats 1 and True as equal. This weakens the exact authored form required by D-R7-1.

Use one exact predicate for the twin and inline classification, requiring precisely the one member with value `is True`. Add a negative self-test for the numeric twin and verify the real twin still passes. Preserve existing fixtures and the compiler's strict behavior.

## Verification and scope

- Confirmed `37afc60` precedes implementation and changes only the report and tracker. No existing fixture, program, corpus, retained result or excluded runtime integration changed. The three test adjustments narrow types and preserve expectations. The README status correction is reasonable.
- Independently hashed the proposal §4 projection with Python sorted compact JSON over these ASCII inputs. Replacing the encounter rule gave `f0150da9fc7221087703eda47e450ef4dec8cf81bd7644f385952e1fbea8baec`. Substituting the R6 GERD sources, assertion kinds and value set gave `8a9b5a124b86c21f78fa6ef49227b9803825ec278df65f04922a388ba7310817`. Both same-visit controls matched. EA-160 preserves the S1 payload conflict even though both variants support the answer.
- Mixed two queries in one compiled package. With an unknown encounter the original deferred and its episode-only twin emitted an evidence Need. Confirmed the normal four-member refusal and the ownership boundary. Fault 8c alone is unreachable on authentic inputs with the existing five-member validation. F1 instead creates a genuine five-member acceptance under the wrong rule.
- Node 24.12.0 typecheck, build and 1,854 tests across 44 suites passed. Validator and self-tests, program checks, R1 checks and whitespace passed. In scratch copies, runnable faults 1, 5 and 8 (bypassed step-12 guard) failed 3, 3 and 1 focused tests respectively. The first null-leak variant of fault 5 failed compilation, so the counted run used an extra string encounter. Fault 8c passed the focused suite as disclosed.
- No hosted run requested, PR opened, clinical review or human session. Return the repairs for independent review on this branch before starting R8b.

## Independent re-review · 2026-12-15

**Accepted** at `4882a7b7fe4e754cf7494b73018d05c6bcb6b98b`. Both findings are resolved. No blocking findings or new decisions. D-R7-1 through D-R7-4 remain provisional.

- **F1 resolved.** The exported literal is frozen. Identity compares the compiled rule with private canonical bytes. In a disposable checkout I attempted the original assignment, deletion and replacement after compilation. Deferral and key results stayed unchanged across the two GERD programs. The five-member request with the episode-only digest still threw the step-12 configuration error. The valid same-encounter response still converted at N1. All 20 selected checks passed. My first scratch probe used a demo helper whose hardcoded query ID was absent from the companion. I corrected the probe to use the companion ID and reran it. B4–B7 code was unchanged in this repair.
- **F2 resolved.** The shared predicate requires exactly one member and Boolean true. I replaced the twin value with numeric 1 on disk and verified validator exit 1. In memory, both 1 and 1.0 failed for the twin and an inline EA-151 copy. The valid inline control with the four-member key passed. The committed inline true self-test checks classification through an expected key-shape mismatch.
- **Verification.** On Node 24.12.0, typecheck, build and 1,873 tests across 44 suites passed. The validator reported 181 fixtures and 156 fixture-backed cases. All 53 self-tests passed. The diff from the merge passed whitespace checks. The six-file repair leaves previously reviewed fixtures, programs and retained outputs untouched. Node 22 results are executor-reported. No hosted CI run, PR, clinical review or human session was part of this review.

The R8a branch is ready for a separate PR. R8b's engineering prerequisite is satisfied. Start it on a fresh branch from main containing R8a after integration. R9 remains queued and C3 awaits human review.
