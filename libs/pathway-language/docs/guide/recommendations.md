## Recommendations

One Recommendation kind exists: a fixed **Education** action, as specified in the accepted [R1 contract](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md) and implemented in R2 (compiler), R3 (reducer), R4 (normal execution) and R5 (preview).

| Component | Meaning |
|---|---|
| `action` | `{kind: "Education", text, cites?}`, carried verbatim and never inspected by the engine |
| Applicability `A` | The program's required applicability, bound by the compiler: effective indication `I = all(A, indication)` |
| `indication` | The local indication: a complete Decision expression, or one whole hole |
| `prerequisites` `P` | `all(...)` of a group (an authored `[]` is True), or one whole hole |
| `exclusions` `X` | `any(...)` of a group (an authored `[]` is False), or one whole hole |
| `baseEligibility` | `all(I, P, not X)`: a value and causes only |
| `safety` | `{policy: "nonclinical-no-safety-checks@0"}` gives `NoChecksDeclared`. **No safety assessment ran; no declared checks does not mean safe.** It can also be a `SafetyRequirement` hole |
| `review` | `"clinician_required"`. The output says `reviewRequirement: "Clinician"` and `finalization: "NotSupported"` |
| `disposition` | `{value, reason, qualifications}` from the reducer below |
| `unresolvedComponents` | Which of indication, prerequisites and exclusions are Unknown |
| Evidence and trace | `indication`, `prerequisites` and `exclusions` carry supporting or candidate IDs. The trace adds `<id>.indication`, `.prerequisites`, `.exclusions`, `.baseEligibility` and `.disposition` with the place where each is written, and `.disposition` names the Stage A row |

**Disposition rules** (R1 §3, applied in order):

| Condition | `disposition` / `reason` |
|---|---|
| `I` False | `NotApplicable` / `NOT_INDICATED` |
| `I` not False and `X` True | `Withheld` / `EXCLUSION_ESTABLISHED`, with qualification `INDICATION_UNRESOLVED` when `I` is Unknown |
| `P` False | `NotApplicable` / `PREREQUISITE_UNSATISFIED` |
| base eligibility Unknown | `Unresolved` / `ELIGIBILITY_UNRESOLVED` |
| base eligibility True | `Proposed` / `ELIGIBLE` |

**Observed with the R6 GERD companion** (from `libs/pathway-language`; replace `<scenario>` with one of the files named below). This command took JSON scenarios, which `try:ppl` no longer reads (card P5.8). It is kept as the record of what was observed; the same outcomes are checked in `recommendation-execution.test.ts`, and the companion in text is `src/__tests__/programs/r6-gerd-education-companion.ppl`.

```bash
npm run -s try:ppl -- --program ../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json \
  --scenario ../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/scenarios/gerd/<scenario>
```

| Scenario | Output (exit 0) |
|---|---|
| `affirmed.json` | `Proposed / ELIGIBLE`; I True, P True, X False, base True |
| `denied.json` | `NotApplicable / NOT_INDICATED`; I False |
| `conflicting.json` | `Unresolved / ELIGIBILITY_UNRESOLVED`; I `Unknown(Conflicting)` |
| `other-encounter.json` | `Unresolved / ELIGIBILITY_UNRESOLVED`; I `Unknown(Inadmissible)` |

Each output also prints the verbatim action text and `safety: NoChecksDeclared …; review: Clinician; finalization: NotSupported`.

**What these states mean:**
- An **eligible candidate** (`Proposed`) means an ActionProposal exists. It does not mean authorized, ordered, delivered or performed, and none of those states exists.
- **Unresolved** (`ELIGIBILITY_UNRESOLVED`) means base eligibility is Unknown and no earlier rule applied.
- **`NotApplicable` has two reasons; read the reason, not just the disposition:**
  - `NotApplicable / NOT_INDICATED`: the effective indication `I` is False.
  - `NotApplicable / PREREQUISITE_UNSATISFIED`: a prerequisite is False, so `P` is False. The rules apply in order, so this needs `I` not False and `X` not True. The indication may then be True or **Unknown**.
- **Accepted R1 cases:**
  - R1-C07: `I` True, `P` False → `NotApplicable / PREREQUISITE_UNSATISFIED`, `unresolvedComponents: []`.
  - R1-C09: `I` Unknown(Missing), `P` False → the same disposition and reason, while `unresolvedComponents: ["indication"]` still reports the unresolved indication.
  - R1-C02, for contrast: `I` False → `NOT_INDICATED`.
- **Disposition, reason, component results, base eligibility and `unresolvedComponents` are separate outputs.** An unresolved component does not by itself make the disposition `Unresolved`: R1-C09 is `NotApplicable`, and R1-C12 (Unknown indication with an established exclusion) is `Withheld / EXCLUSION_ESTABLISHED` with qualification `INDICATION_UNRESOLVED`.
- **Incomplete authoring** is a marker, not a disposition.
- The Recommendation's identity `{package, recommendation}` names the declaration. It is not a patient-specific instance or an approval.
- **Clinical review and finalization are not implemented.**

**Normal and preview boundaries:**
- Normal compilation refuses any hole.
- In preview, each component is evaluated where its own inputs are complete and is a `{marker: {holes}}` where they are not. A decisive value never removes a marker, and a safety hole gives a marked disposition, never `NoChecksDeclared`.
- The R1 GERD **sketch** keeps the source's open questions as holes, so in supplied preview every component is a marker. Observed: indication `H-EDU-INDICATION, H-SCOPE`, prerequisites `H-EDU-PREREQUISITES`, exclusions `H-EDU-EXCLUSIONS`, safety `H-EDU-SAFETY`, and a disposition marked by all five.
- The sketches have no EvidenceQuery, so they preview only through supplied results (`experimentalExecutePreviewWithSuppliedQueryResults`). `try:ppl --preview` rejects them with exit 3, "the package has 0" queries.
- Partially holed Recommendations are covered by `recommendation-preview.test.ts`.

**Sketches versus companions.**
- The [R1 sketches](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1/) quote one action line from each source and leave its meaning open.
- The [R6 companions](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/) keep the same text and citation but replace the holes with **labelled trial assumptions** (A-* in [R6 mapping.md](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/mapping.md)) so they can run.
- Those assumptions are not clinical interpretation.
- The [R6 walkthrough](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/walkthrough.md) follows both examples from source sentence to disposition.

