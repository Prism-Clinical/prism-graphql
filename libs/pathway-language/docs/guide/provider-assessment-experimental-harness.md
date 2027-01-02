## Provider assessment (experimental harness)

The harness lets a synthetic "provider" answer one authored question and shows how the answer changes the evaluation. **It is an engineering harness, not a provider workflow:** there is no authentication (authority comes from the actor the starting case states), no real provider, patient or EHR, no persistence beyond a directory you choose, and no acquisition orchestration. Full instructions: [try/assess/README.md](../../try/assess/README.md).

**The loop** (from `libs/pathway-language`; each command rebuilds first):

```bash
STATE=$(mktemp -d)/gerd     # disposable trial state
npm run -s try:ppl -- request --program try/gerd/synthetic.ppl --scenario try/assess/start.pplcase --query q.demo --request-id req-g-1 --state "$STATE"
# edit "$STATE/response.pplcase": the answer 'affirmed', the next snapshot 'snap-2' and the chart's coverage (the guide has the line)
npm run -s try:ppl -- respond --program try/gerd/synthetic.ppl --state "$STATE" --response "$STATE/response.pplcase"
# run the identical respond command again
```

Observed on 2026-12-14 with the JSON form and again on 2027-01-01 in text, which is the only form since card P5.8 (the `s-assess` record ID is shortened here):

1. **`request`, exit 0.** It evaluates the starting snapshot: `f.demo Unknown(Missing)` and `Need (current, q.demo): evidence Need [Missing]`. Because the query has an authored `assessment` question, the runner prints it with `Answers: affirmed | denied`, writes a request bound to that Need and question, and creates the state directory. It contains `response.pplcase` and `snapshots/snap-1.pplcase`; a snapshot case states its registry entry, its requests and the actor.
2. **First `respond`, exit 0.** The response is validated, then accepted: `recorded assertion Affirmed: a provider answer, not a Finding`. The answer becomes a ClinicianDocumented record on the answer channel `s-assess`, a new immutable snapshot is written (`snap-1 → snap-2`), and the program is reevaluated: `f.demo Unknown(Missing) → True`, supported by `s-assess/…@1`. The Need line reads `evidence Need [Missing] → none (current)`. That is the current evaluation, not a recorded "satisfied" event.
3. **Identical `respond` again, exit 4.** The result is `duplicate`: already recorded in `snap-2`, and no record or snapshot is added.

**Why it is built this way:**
- **A Need is not a question.** A request is possible only when the query has a current evidence Need **and** an authored question. A program with authoring holes never issues or answers requests: `try/gerd/source-preview.ppl` is refused with exit 1.
- **Binding.** The request records the Need key (package-qualified query, contract digest, subject, episode and, for a same-encounter contract, encounter), the question's descriptor digest and the request ID. For an episode-only contract (`admissible.encounter: {"anyInEpisode": true}`) the key has no encounter; the request instead records `originEncounter`, the encounter it was asked in (known or unknown), which the responder never echoes. The answer is accepted only in that encounter context (otherwise `rejected: OriginEncounterChanged`; issue a fresh request in the new encounter), its record carries that encounter (none when unknown), and later encounters of the episode can reuse it. A response whose binding names another subject or query is `rejected: BindingMismatch`. Responding with an edited contract gives `StaleContract`, and an edited question gives `StaleDescriptor`.
- **Validation before evidence.** Only the exact tokens are accepted (`"maybe"` is `rejected: AnswerNotInDescriptor`), and an envelope with an unknown member is `malformed: UnexpectedMember`. Rejected and malformed responses exit 4 and write nothing.
- **An answer is evidence, not a result.** The answer is stored as a record with provenance, and the Finding comes only from the program's own `establishes`/`refutes` criteria. So existing evidence can still disagree with it. Starting from a chart Affirmed record with an uncovered source ([C1 `w5-snap-1.json`](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/C1/w5-snap-1.json)), the answer `denied` is accepted and the result is `Unknown(InsufficientEvidence) → Unknown(Conflicting)`.
- **Coverage still matters.** With a response that states no chart coverage for the new snapshot, the answer is accepted but `f.demo` becomes `Unknown(InsufficientEvidence)` and the Need stays open. Old chart coverage is never copied forward.
- **Outcomes:**
  - `accepted` (exit 0);
  - `duplicate`, the identical response again (exit 4);
  - `rejected`: authority, binding, token, stale question or contract, or a reused response ID with different content (exit 4);
  - `malformed`, an invalid envelope (exit 4);
  - tampered trusted state (exit 3).

  There is no refusal or "unable to assess" answer. Such an answer is rejected, never turned into a result.

**Same answer, different programs.** The GERD and UTI companions map the answer tokens identically (`affirmed` → Affirmed, `denied` → Denied), but their authored criteria have opposite polarity:

| Answer | GERD companion `try/gerd/synthetic.ppl` | UTI companion [`a1-uti-synthetic.ppl`](../../src/__tests__/programs/a1-uti-synthetic.ppl) |
|---|---|---|
| `affirmed` | `f.demo Unknown(Missing) → True` | `f.demo Unknown(Missing) → False` |
| `denied` | `f.demo Unknown(Missing) → False` | `f.demo Unknown(Missing) → True` |

All four runs were observed on 2026-12-14, each with the recorded assertion shown verbatim and each repeated respond reported as `duplicate`. The answer never sets the Finding directly.

