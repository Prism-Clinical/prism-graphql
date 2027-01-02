# GERD alarm: first authoring trial

This trial uses **one bullet from your GERD pregnancy pathway**, not the whole care plan: progressive dysphagia under “ALARM SYMPTOMS REQUIRING IMMEDIATE EVALUATION”. It tests representation, predictable results and change isolation. It is not clinical validation or a recommendation for patient care.

## Run the trial

From `libs/pathway-language`, after `npm ci`:

```bash
npm run -s try:ppl -- --program try/gerd/source-preview.ppl --scenario try/gerd/scenarios/preview-affirmed.pplcase --preview
npm run -s try:ppl -- --program try/gerd/synthetic.ppl --scenario try/gerd/scenarios/affirmed.pplcase
```

Each `.pplcase` file is one patient, a case, with the results it expects, and the command says how many of them the program gave. A case names the program it is written for, so `preview-affirmed.pplcase` is the Affirmed patient written for the clinical preview program; it expects nothing. The JSON files beside the text ones go away with card P5.10, and the command no longer reads a JSON scenario.

Add `--json` to inspect the full returned result. Change the scenario filename to any row below. Both program files and all scenarios are directly editable.

**The first command preserves the source and its unanswered questions.** It always previews markers: the fictional record cannot resolve a clinical authoring decision. Without `--preview`, compilation must refuse it.

**The second command is a synthetic engineering companion.** It exercises the existing evidence policy using Affirmed/Denied demo records. It does not determine whether a patient has progressive dysphagia. It has explicit unconditional applicability solely for this exercise; its definition is not substituted into the clinical program.

**Answer-channel setup.** `q.demo` also declares `s-assess`, the source reserved for provider answers in the [provider-assessment loop](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/B2b.md), and carries a synthetic `assessment` question. Each scenario therefore has two coverage statements:
- `cov-all`, from the chart adapter (`demo-adapter@1`), covering `s1` and `s2`;
- `cov-assess`, from the harness (`assessment-harness@1`), covering only `s-assess`.

No scenario contains an answer, so `cov-assess` only says the answer channel is complete and empty. It covers nothing in the chart. Removing it leaves `s-assess` uncovered, and every outcome below gains `InsufficientEvidence`. With it, the outcomes are those of the program before `s-assess` was added.

## Source-to-program map

Pinned source: [GERD-Pregnancy-Care-Pathway.txt](../../../../docs/superpowers/records/pathway-language/corpus/GERD-Pregnancy-Care-Pathway.txt), SHA-256 `937859b9b22f672e4d212cdd99b188f1e1d12b6cd4217459155d2c34a8f67032`.

| Source meaning | Where it appears | Limit |
|---|---|---|
| Line 86: “Progressive dysphagia (particularly solids before liquids)” | Clinical Finding label and citation | No rule for recognizing it has been approved |
| Line 85: “ALARM SYMPTOMS REQUIRING IMMEDIATE EVALUATION:” | Clinical Finding heading and citation | Quoted text only; no order, referral or deadline |
| Population and encounter applicability | `H-SCOPE` | A1–A3 / Q14 remain unresolved |
| Establishing presence or explicit absence; sources, scope and conflicts | `H-EVIDENCE` | Q1–Q7 remain unresolved; no demo classifier is presented as clinical meaning |
| Operational meaning of immediate | `H-URGENCY` | Q11–Q13 remain unresolved |
| Evaluation action | Not encoded: this compiler subset has no proposal/action declaration | Q8–Q10 remain open; a Finding performs no action |

The clinical file reuses the existing [GERD program](../../../../docs/superpowers/records/pathway-language/programs/gerd-progressive-dysphagia.ppl.json), adjusting only the relative citation path. See the [interpretation draft](../../../../docs/superpowers/records/pathway-language/gerd-progressive-dysphagia-interpretation-draft.md) and [Q1–Q3 review packet](../../../../docs/superpowers/records/pathway-language/gerd-progressive-dysphagia-q1-q3-review.md). No reviewer approval or story status changes here.

## Predict outcomes before running

These expectations come from the existing evidence contract and fixtures, not measured engine output. They are engineering expectations, not clinically adjudicated symptom cases.

| Scenario | Synthetic Finding `f.demo` | Reason / basis |
|---|---|---|
| `affirmed` | True | Current Affirmed assessment, complete coverage; EA-001 |
| `denied` | False | Explicit Denied assessment; EA-002. Does not clear other alarms |
| `missing` | Unknown(Missing) | Empty records even with complete coverage; EA-005 |
| `conflicting` | Unknown(Conflicting) | Both assertions in scope; EA-007 |
| `other-encounter` | Unknown(Inadmissible) | Only record is in N2 instead of N1 |
| `other-episode` | Unknown(Inadmissible) | Only record is in E2 instead of E1 |
| `patient-report` | True | Demo policy explicitly accepts PatientReport, not a clinical decision about Q4 |
| `corrected` | True, supported by revision 2 only | Authorized Denied → Affirmed correction; EA-016 |
| `retracted` | Unknown(Missing) | Only assessment retracted; EA-032 |

For **every scenario**, the clinical preview instead retains `H-SCOPE` and `H-EVIDENCE` in `f.alarm.status`, and `H-URGENCY` in its urgency attribute. No evidence stage runs for its whole-contract hole. Input capture still occurs. This is the expected result, not a failed clinical inference.

## Two controlled changes

Make each edit independently in a copy of `synthetic.ppl`, starting from the baseline. Predict results first, then point `--program` at your copy.

1. Swap the values of `established when` and `refuted when`. Expected changes: affirmed, patient-report and corrected become False; denied becomes True. Missing, conflicting, other-encounter, other-episode and retracted stay unchanged. Changing only one criterion to overlap the other must fail compilation instead.
2. Restrict the `admit` line to `kind 'ClinicianDocumented'`. Only patient-report changes, to Unknown(Inadmissible). All eight other cases remain unchanged.

The regression test checks both complete change matrices. It also verifies that the clinical preview keeps its markers across all scenarios. These exercises test local change effects in this subset; they do not prove that any interpreter change has no wider impact.

## Human review worksheet

Ask a reviewer who did not implement this trial to inspect the source map and both programs before running them. Record:

| Exercise | Prediction | Actual result | Minutes / files edited | Explanation sufficient? |
|---|---|---|---|---|
| Distinguish clinical holes from missing patient data | | | | |
| Predict all nine synthetic cases | | | | |
| Swap criteria: predict which cases change | | | | |
| Restrict assertion kind: predict which cases change | | | | |
| Locate a deliberately overlapping criterion from its diagnostic | | | | |

Keep actual reviewer identity and observations blank until performed. If comparing the previous system, use the same cases and changes; this trial alone establishes no comparative benefit.

## What this trial cannot establish

It does not encode progression from multiple readings, solids/liquids interpretation, clinical terminology mapping, recency, referral, endoscopy, treatment or timing. Same-encounter and same-episode rules belong to the synthetic exercise, not an approved GERD interpretation. Real applicability is still a hole.

The runner exposes program reasoning and S6 summaries; complete-query per-record criterion traces are not returned. Needs and acquisition do not run here, and the S1 EA-083/EA-092 limitation remains. Use the trial to identify missing expressiveness and review friction before expanding the language.

## Next development cycle

To run the request → answer → reevaluation loop on `synthetic.ppl` (and the UTI companion), see [../assess/README.md](../assess/README.md). The clinical `source-preview.ppl` cannot issue requests while it has holes.

The [provider-assessment loop work pack](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/README.md) contains the proposed acceptance-driven next steps, per-slice executor prompts and independent-review workflow. It moves beyond this synthetic trial without treating every GERD interpretation question as a prerequisite for general language development.
