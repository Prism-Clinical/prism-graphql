# Try the provider-assessment loop

**Experimental and nonclinical.** Everything here is synthetic: a fictional patient (`P1`), fictional records and a synthetic "provider" whose authority comes from a local file. There is **no authentication**, no real provider, patient, EHR or acquisition. A result is never a clinical recommendation.

These two programs are engineering companions that exercise language mechanics:
- `try/gerd/synthetic.ppl` (GERD companion): an Affirmed answer establishes its synthetic Finding.
- `src/__tests__/programs/a1-uti-synthetic.ppl` (UTI companion): the opposite polarity, where Denied establishes it.

The clinical GERD source program (`try/gerd/source-preview.ppl`) is unchanged. It still has authoring holes, so it can never issue or answer a request.

The program is text (`.ppl`) and every other file is a case (`.pplcase`). The JSON form of this loop was removed with card P5.8; the `.json` files in this folder are no longer read and go away with card P5.10.

## The loop

1. `request`: evaluate a starting case. If the selected query has a current evidence Need and an authored question, this shows the question and its exact answer tokens, issues a request and starts a new **trial state** directory.
2. Edit the response case it wrote: the answer, the next snapshot's ID, and what the chart covers for that snapshot.
3. `respond`: submit the response. An accepted answer becomes a new snapshot, and you see the before/after evaluation.
4. Run the same `respond` command again, unchanged: it is a `duplicate`, and nothing changes.

Run every command from `libs/pathway-language` after `npm install`. Each run rebuilds the package first (about 2 seconds).

## GERD synthetic companion

```bash
STATE=$(mktemp -d)/gerd
npm run -s try:ppl -- request --program try/gerd/synthetic.ppl --scenario try/assess/start.pplcase --query q.demo --request-id req-g-1 --state "$STATE"
sed -i "s/answer: malformed null/answer: 'affirmed'/; s/snapshot 'snap-1-next'/snapshot 'snap-2'\n  coverage Tuple { id: 'cov-chart-snap-2', appliesTo: 'snap-2', recordType: 'demo-model\/DemoAssessment@0.1', subject: 'P1', sources: { 's1', 's2' }, status: 'Complete', attestedBy: 'demo-adapter@1' }/" "$STATE/response.pplcase"
npm run -s try:ppl -- respond --program try/gerd/synthetic.ppl --state "$STATE" --response "$STATE/response.pplcase"
npm run -s try:ppl -- respond --program try/gerd/synthetic.ppl --state "$STATE" --response "$STATE/response.pplcase"
```

The `sed` line makes the three edits that the comment at the top of the response case lists: the answer, the next snapshot's ID, and one coverage statement for the chart's sources. You can make the same edits in any editor.

**Expected results:**
- **`request` (exit 0):**
  - `f.demo Unknown(Missing)`;
  - `Need (current, q.demo): evidence Need [Missing]`;
  - the question, `Answers: affirmed | denied`, and request `req-g-1`.
- **First `respond` (exit 0):**
  - `accepted`, recorded assertion `Affirmed`;
  - `snap-1 → snap-2`;
  - `f.demo Unknown(Missing) → True`, supported by the answer record;
  - Need `evidence Need [Missing] → none (current)`.
- **Second `respond`, the identical command (exit 4):** `duplicate`, already recorded in `snap-2`. No record or snapshot is added; the existing `snap-2` file is reported, not treated as a collision.

## UTI synthetic companion

```bash
STATE=$(mktemp -d)/uti
UTI=src/__tests__/programs/a1-uti-synthetic.ppl
npm run -s try:ppl -- request --program "$UTI" --scenario try/assess/start-uti.pplcase --query q.demo --request-id req-h-1 --state "$STATE"
sed -i "s/answer: malformed null/answer: 'denied'/; s/snapshot 'snap-1-next'/snapshot 'snap-2'\n  coverage Tuple { id: 'cov-chart-snap-2', appliesTo: 'snap-2', recordType: 'demo-model\/DemoAssessment@0.1', subject: 'P1', sources: { 's1', 's2' }, status: 'Complete', attestedBy: 'demo-adapter@1' }/" "$STATE/response.pplcase"
npm run -s try:ppl -- respond --program "$UTI" --state "$STATE" --response "$STATE/response.pplcase"
npm run -s try:ppl -- respond --program "$UTI" --state "$STATE" --response "$STATE/response.pplcase"
```

A case names the program it is written for, so the UTI companion has its own starting case, `start-uti.pplcase`. It differs from `start.pplcase` only in its `program` line.

**Expected results:**
- **`request`:** `f.demo Unknown(Missing)` with an evidence Need.
- **First `respond`:**
  - `accepted`, recorded assertion `Denied`;
  - `f.demo Unknown(Missing) → True`: Denied establishes the UTI companion's synthetic absence finding;
  - Need `→ none (current)`.
- **Second `respond`:** `duplicate`.

Answering `affirmed` instead gives GERD `True` and UTI `False`; answering `denied` gives GERD `False` and UTI `True`. The answer is always shown as the provider's **recorded assertion**. The Finding comes only from each program's authored `established when` and `refuted when` criteria.

## Variations to try

Start each from a fresh `STATE`.

| Change | Expected |
|---|---|
| Leave out the `coverage` statement in the response (the chart states no coverage for the new snapshot) | Accepted, but `f.demo Unknown(InsufficientEvidence)` and the Need stays open. Old chart coverage is never copied to the new snapshot |
| Set the answer to `'maybe'` | Exit 4, `rejected: AnswerNotInDescriptor`. Nothing written |
| Add a member such as `note: 'x'` to the answer tuple | Exit 4, `malformed: UnexpectedMember`. Nothing written |
| Change the `subject` inside `needKey` in the response to `'P2'` | Exit 4, `rejected: BindingMismatch (subject)` |
| In `STATE/snapshots/snap-1.pplcase`, change the actor's grant to subject `'P2'` | Exit 4, `rejected: Unauthorized` |
| After an accepted answer, change only the answer and resubmit with the same `responseId` | Exit 4, `rejected: ResponseIdCollision`. The first answer stays |
| Edit the program's question (in a copy) and respond with that copy | Exit 4, `rejected: StaleDescriptor` |
| Hand-edit a record, a statement or the registry entry in a snapshot case | Exit 3, configuration error. Nothing written |

Add `--json` to any command for the full machine-readable result: the engine's before/after executions with traces, query evidence with provenance, the Need results and the registry entry.

## Files and their roles

| File | Role | Read by | Written by |
|---|---|---|---|
| `--program` | Authored program (editable) | both commands (compiled once per command) | — |
| `--scenario` | The starting case. Root rules (B2b §4, §7): no `s-assess` records, and a Complete `assessment-harness@1` coverage statement on `s-assess` for the selected query's record type and the case's subject (true, since the channel is empty). It also states the **synthetic actor**: actor ID and grants. Authority comes only from there, never from the response. See `try/assess/start.pplcase` | `request` | — |
| `STATE/snapshots/<id>.pplcase` | **Trusted** harness state: one case for each snapshot. A case file is always a whole case, so each one states its snapshot's records and statements, its one registry entry, the requests issued from it and the actor. There is no separate registry or requests file. Checked for consistency, not authenticated; never overwritten | `respond` | `request` (root); `respond` (new snapshot only) |
| `STATE/response.pplcase` | **Untrusted** response: one case. It states the answer (envelope `ppl-assessment-response/1`), the next snapshot's ID, and the chart's coverage, failure and rejected statements for that snapshot, which may not state the answer channel. It states the same subject, episode and encounter as the current snapshot, and no record, retraction, request, registry entry or actor: those come from the state | `respond` (`--response`, any path) | `request` (template, with `answer: malformed null`) |

The answer record is written as a typed record of the new snapshot's case, and the runner checks, before it writes, that the case it is about to write states exactly the content it registered.

The answer-channel coverage (`assessment-harness@1`, source `s-assess`) is generated by the runner itself, one statement per answered subject. It becomes part of a snapshot only after the response is accepted and the next-input checks pass.

To inspect any snapshot with the plain runner, run `npm run -s try:ppl -- --program <program> --scenario "$STATE/snapshots/snap-2.pplcase"`.

There is no refusal or unable-to-assess answer; such an answer would be rejected, never turned into True, False or Missing.

## Exit codes (`request` and `respond`)

| Code | Meaning | Files changed |
|---|---|---|
| 0 | Done: request issued and trial state created, or response accepted and new snapshot recorded | Yes |
| 4 | Nothing recorded, by design. `request`: no current evidence Need (`NoCurrentNeed`), a deferred Need from an unknown episode, or an unknown encounter under a same-encounter contract (`NeedDeferred`; an episode-only request at an unknown encounter is issued with its origin encounter unknown), or no authored question (`NoAssessmentDescriptor`). `respond`: `duplicate`, `rejected` or `malformed` | No |
| 1 | The program does not compile. This includes any program with authoring holes; `--preview` is refused | No |
| 2 | Usage or file error, a scenario or response that is no `.pplcase` file, or a case file with an error. Also: a non-empty `--state` for `request`, an accepted response whose next snapshot's file already exists (a duplicate or rejection is reported whatever it names), chart statements that name the answer channel, or one of the former options `--actor`, `--next-snapshot` and `--chart-statements` | No |
| 3 | Configuration error: inconsistent or tampered trusted state, a starting scenario that breaks the root rules, or input the engine rejects | No |
| 70 | Internal defect (a stack trace is printed) | No |

With `--json`, the printed object has `exitCode` and `outcome` (`requested`, `no-request`, `accepted`, `duplicate`, `rejected` or `malformed`), and they match the process exit code.

## Limits

- One request per trial state, issued from the starting snapshot. Multiple requests, other queries and automatic Need selection are out of scope.
- No lifecycle: `none (current)` after an answer is the current evaluation, not a recorded "Need satisfied" event.
- No production storage or concurrency. Files are case files in a directory you choose. Trusted files are verified only for internal consistency, as B2b §7 states.
