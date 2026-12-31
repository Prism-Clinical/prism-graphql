## Changing PPL safely

**Find the governing source of a behavior.**
1. Run the case with `--json` and read the trace: each entry names the JSON Pointer that produced it, and the `because` text names the rule.
2. Find the stage in [the pipeline table](the-evaluation-pipeline-s1-s7.md#the-evaluation-pipeline-s1s7), then its contract section and its tests.
3. Conformance fixtures `EA-*` in [explicit-assertion-v0](../../../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/README.md) pin expected stage facts and evidence. `fixtures.test.ts` runs them against the engine.

**Know which kind of change you are making:**

| Change | Example | What has to happen |
|---|---|---|
| Specification | Changing what S6 does with a relevant gap | A contract revision and review first. Fixtures and tests follow the contract, never the reverse |
| Implementation correction | The engine violates an unchanged contract | Fix the code. Add a regression test that fails before the fix. Keep the fixtures unchanged |
| Authored pathway logic | Editing a program's sources, criteria or admissibility | Predict the effect, run it, compare. Program identities and digests change as below |
| Example or trial assumption | Editing a companion's labelled `A-*` assumption | Keep the source sketch unchanged. Label the assumption, and do not present it as clinical meaning |

**Identity and digests.** A Need key includes a **contract digest** computed from the query's executable contract ([need-identity proposal](../../../../docs/superpowers/records/pathway-language/need-identity-proposal.md)).
- Editing a contract member, such as sources or criteria, changes the digest.
- Editing non-executable text (labels, `sourceStatus`, rationale) does not.
- A response bound to an old digest is rejected as `StaleContract`. This documentation adds no versioning policy.

**A demonstrated example** ([C2](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C2.md)). The C2 edit removed `s2` from the GERD companion's `q.demo` `retrieve.sources`; the edited copy is [`C2/gerd-sources-edit.ppl.json`](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C2/gerd-sources-edit.ppl.json). The prediction was that only scenarios with an `s2` record would change. Rerun on 2026-12-14 over the nine chart scenarios in `try/gerd/scenarios/`:

| Scenario | Original | Edited |
|---|---|---|
| `conflicting.json` (Affirmed `s1`, Denied `s2`) | `Unknown(Conflicting)` | **`True`**: the `s2` record is now outside the envelope |
| The other eight (affirmed, corrected, denied, missing, other-encounter, other-episode, patient-report, retracted) | unchanged | unchanged |

- **C2 in full:** 186 checks; 171 matched their prediction, and 15 mismatches were all explained by one harness-projection correction (K1), none unexplained. The Need contract digest changed exactly as predicted.
- **R6:** a change to the Recommendation action text alone (X1) left every decision, trace, query result and Need unchanged. Admitting `PatientReport` (X2) changed only the case it targeted.
- **Caveat:** these results show isolation for these edits only. They do not guarantee that every future edit is equally local.

**Workflow for a change:**
1. Write the expected result for each affected case and for controls you expect to stay unchanged.
2. Add or adjust a test or fixture: derive the expectation from the contract, never from running the engine.
3. Run the suite and the checks below.
4. Explain every difference between prediction and observation. An unexplained difference is a finding.

