# R8b — Preserve encounter of origin through the provider-response loop

Use [EXECUTE.md](../EXECUTE.md) on the prepared branch `feat/ppl-r8b-assessment-origin`. R8a is integrated in [PR #65](https://github.com/Prism-Clinical/prism-graphql/pull/65) at `9723bfe7ed67b680215505e09d721ecd311dc06f`. This handoff leaves R8b ready and unclaimed.

## Outcome

A provider can answer a question scoped to an episode in the encounter where it was asked. The saved evidence can count at later encounters if its reader permits it. Prove that accepting a response, evaluating the immediate transition and later reading that evidence remain separate operations.

Read [R7](../artifacts/R7.md) §§3.0, 3.5–3.6, 4, 5, 5.1 and 7, [R7 review](../reviews/R7.md), [R8a](../artifacts/R8a.md) including §9 and [R8a review](../reviews/R8a.md). Follow the approved D-R7-5(a) table. D-R7-1 through 4 retain their provisional status. Use [B2a](../artifacts/B2a.md) §3 for order and [B2b](../artifacts/B2b.md) §§3–7 for conversion and snapshot integrity. Consult [B4](../artifacts/B4.md), [B5](../artifacts/B5.md), [B6](../artifacts/B6.md), [B7](../artifacts/B7.md) and [B8](../artifacts/B8.md) for existing interfaces and constraints.

## Before editing implementation

1. Fetch and verify the prepared branch, clean worktree and ancestry from the merge. Record the merge and actual claim base. Keep the handoff commit. If main advanced, inspect the changed paths before integrating. Claim only R8b in the tracker.
2. In `libs/pathway-language`, establish the baseline with npm ci, typecheck, build and the complete Jest suite. Expect 1,873 tests in 44 suites at the merge. Check the conformance validator and self-test from the repository root. Preserve same-encounter request, response, record, transition and reevaluation controls for exact comparison.
3. Commit the contract-derived expectations in `artifacts/R8b.md` **before implementation**. Map every R7 §5.1 case L1–L10 including L5b, L5c and every L8 subcase to an observable assertion. Include case 159a–c, both key-shape mismatches, validation precedence, exact fields present or omitted and state changes. Distinguish engine checks from CLI checks. If a case needs a semantic decision not settled by the accepted texts, record the narrow question under EXECUTE.md before implementing that case.

## Implementation boundaries

Work in `libs/pathway-language/src` and the associated tests. Reuse the compiled query, identity, strict capture, provenance and ownership machinery. Apply the remaining R7 §4 amendments to the relevant contract text. Correct the two R7 step references flagged in its review without changing historical verdicts. Update affected README status and usage text.

1. **Request issue** — In `try/try-assess.ts`, capture a detached `originEncounter` on the trusted request exactly when its Need key lacks `encounter`. Use the same captured context that generated the key, preserving unknown causes. No new user-supplied origin, response field, digest member or snapshot fingerprint input. Preserve same-encounter files byte for byte. Keep the existing explicit question selection and no-request paths.
2. **B4** — In `assessment.ts`, validate trusted key and origin pairing at step 1 with the existing encounter binding rules. Preserve strict capture, input ownership, error categories and validation order. The responder may echo either key shape. A responder-supplied origin is malformed (`UnexpectedMember`). Step 2 checks structure, step 3 locates the request, steps 4–5 handle replay and prior answers, and step 6 compares the binding including encounter presence in either direction. Test collision before mismatch. A changed authored rule with an intact old binding is `StaleContract` at step 9.
3. Recompute the Need at step 12. Preserve subject, episode, deferral, descriptor, snapshot, authority and answer checks. Replace the temporary episode-only refusal with exact key-shape validation. A fabricated five-member request claiming an episode-only digest must still fail closed. Cover the reverse inconsistency too. Never infer the authored mode solely from the responder. At step 12a compare origin and validation encounters for episode-only requests only. Bind the trusted origin privately to the genuine step-15 acceptance and expose it as R7 specifies.
4. **B5** — In `assessment-record.ts`, read only the bound acceptance and compiled query. For a five-member key retain the existing encounter. For a four-member key use the known origin or omit the record member entirely when unknown. Never stringify an absent value. Preserve assertion polarity, provenance, deterministic record ID and exact package/query ownership.
5. **B6** — In `assessment-snapshot.ts`, compare each acceptance with its trusted request including the full recorded origin. Carry the origin on the verified transition response where applicable. Check every new and inherited answer record against the corresponding trusted request, including exact absence for unknown origins. Retain atomic append, registry, replay, coverage and fingerprint rules. Do not reconstruct historical records from a new compilation.
6. **B7** — In `assessment-reevaluation.ts`, match query, subject, episode and encounter on the same response. Use the legacy key encounter or the bound origin, depending on key shape. Never let two missing properties pass as equal. Preserve genuine transition ownership. The runner's respond path must exercise the existing pipeline with no new trusted inputs.

## Required contrasts

| Origin | Validation | Expected if otherwise valid |
|---|---|---|
| Known N1 | Known N1 | Accepted, record N1 |
| Known N1 | Known N2 | Reject OriginEncounterChanged |
| Known N1 | Unknown | Reject OriginEncounterChanged |
| Unknown | Known N2 | Reject OriginEncounterChanged |
| Unknown | Unknown | Accepted, record has no encounter member |

Unknown-to-unknown comparison ignores differences in causes. Preserve the original binding on the request and acceptance. On rejection verify unchanged requests, registry, ledger and snapshot files, no new evidence, and no automatic request. Then explicitly issue a fresh request at N2 with a new ID and the same episode Need key. Reuse existing request facilities. Exercise validation-context changes via public APIs if the CLI cannot express them independently.

Use real acceptances from the public validator, the R6 GERD companion and an in-memory or temporary twin differing only in encounter rule. Preserve the undeclared-source negative control. In case 159 show the N1 answer through conversion, append and immediate evaluation. At N2, ordinary evaluation of that child under the episode-only reader yields Known(true) and no Need. The same-encounter reader excludes it. B7 at N2 for the original N1 transition must still fail. Test unknown origin against a same-encounter reader, scope mismatch, incomplete chart coverage, mixed batches, tampering, replay and copied objects. Keep the answer distinct from the derived Finding.

## Verification and stop

- Preserve R8a mutation protection, all five-member behavior, and existing B4–B8 regressions. Account explicitly for every prior assertion affected by replacing the temporary refusal. Retain the malformed-origin and inconsistent-key protections. No synthetic ownership bypass.
- Run targeted suites, then the PPL workflow checks locally on Node 22 and 24 where available. Include inventory, dependency audit, canonical cross-check and negative control, conformance validation and self-tests, programs, R1, whitespace, CI helpers and git diff --check. Report versions, counts, skipped checks and any differences from baseline.
- In disposable copies, test deliberate faults that trust responder origin, skip 12a, move binding mismatch ahead of replay, substitute validation context for origin, invent a visit for unknown origin, omit inherited record validation or drop the B7 encounter check. Record the failing tests. If equal accepted encounters make a substitution observationally equivalent, state that limit and demonstrate origin preservation with different unknown causes. Never weaken ownership to force coverage.
- Leave language semantics, Need keys, fingerprint schemes, response envelope, clinical material, retained outputs, unrelated workflows and dependencies unchanged. No asynchronous cross-visit acceptance, new lifecycle, acquisition, trial rerun, R9 or C3 work.
- Finish the artifact with predictions, actuals, evidence, deviations and remaining risks. Update the tracker to `in-review`, push normally and stop for independent review. Do not open or merge a PR or mark R8b accepted.
