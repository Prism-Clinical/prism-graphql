# Try the provider-assessment loop

**Experimental and nonclinical.** Everything here is synthetic: a fictional patient (`P1`), fictional records and a synthetic "provider" whose authority comes from a local file. There is **no authentication**, no real provider, patient, EHR or acquisition. A result is never a clinical recommendation.

These two programs are engineering companions that exercise language mechanics:
- `try/gerd/synthetic.ppl.json` (GERD companion): an Affirmed answer establishes its synthetic Finding.
- `docs/.../artifacts/A1/uti-synthetic.ppl.json` (UTI companion): the opposite polarity, where Denied establishes it.

The clinical GERD source program (`try/gerd/source-preview.ppl.json`) is unchanged. It still has authoring holes, so it can never issue or answer a request.

## The loop

1. `request`: evaluate a starting scenario. If the selected query has a current evidence Need and an authored question, this shows the question and its exact answer tokens, issues a request and starts a new **trial state** directory.
2. Edit the response file it wrote.
3. `respond`: submit the response with a synthetic actor file and the chart adapter's statements for the new snapshot. An accepted answer becomes a new snapshot, and you see the before/after evaluation.
4. Run the same `respond` command again, unchanged: it is a `duplicate`, and nothing changes.

Run every command from `libs/pathway-language` after `npm install`. Each run rebuilds the package first (about 2 seconds).

## GERD synthetic companion

```bash
STATE=$(mktemp -d)/gerd
npm run -s try:ppl -- request --program try/gerd/synthetic.ppl.json --scenario try/assess/start.json --query q.demo --request-id req-g-1 --state "$STATE"
node -e "const f=process.argv[1],fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));j.answer='affirmed';fs.writeFileSync(f,JSON.stringify(j,null,2))" "$STATE/response.json"
npm run -s try:ppl -- respond --program try/gerd/synthetic.ppl.json --state "$STATE" --response "$STATE/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements try/assess/chart-snap-2.json
npm run -s try:ppl -- respond --program try/gerd/synthetic.ppl.json --state "$STATE" --response "$STATE/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements try/assess/chart-snap-2.json
```

The `node -e` line only sets `"answer"` in the response file; you can make the same edit in any editor.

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
UTI=../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json
npm run -s try:ppl -- request --program "$UTI" --scenario try/assess/start.json --query q.demo --request-id req-h-1 --state "$STATE"
node -e "const f=process.argv[1],fs=require('fs'),j=JSON.parse(fs.readFileSync(f,'utf8'));j.answer='denied';fs.writeFileSync(f,JSON.stringify(j,null,2))" "$STATE/response.json"
npm run -s try:ppl -- respond --program "$UTI" --state "$STATE" --response "$STATE/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements try/assess/chart-snap-2.json
npm run -s try:ppl -- respond --program "$UTI" --state "$STATE" --response "$STATE/response.json" --actor try/assess/actor.json --next-snapshot snap-2 --chart-statements try/assess/chart-snap-2.json
```

**Expected results:**
- **`request`:** `f.demo Unknown(Missing)` with an evidence Need.
- **First `respond`:**
  - `accepted`, recorded assertion `Denied`;
  - `f.demo Unknown(Missing) → True`: Denied establishes the UTI companion's synthetic absence finding;
  - Need `→ none (current)`.
- **Second `respond`:** `duplicate`.

Answering `affirmed` instead gives GERD `True` and UTI `False`; answering `denied` gives GERD `False` and UTI `True`. The answer is always shown as the provider's **recorded assertion**. The Finding comes only from each program's authored `establishes`/`refutes` criteria.

## Variations to try

Start each from a fresh `STATE`.

| Change | Expected |
|---|---|
| `--chart-statements try/assess/no-chart-snap-2.json` (the adapter supplies no new chart coverage) | Accepted, but `f.demo Unknown(InsufficientEvidence)` and the Need stays open. Old chart coverage is never copied to the new snapshot |
| Set `"answer"` to `"maybe"` | Exit 4, `rejected: AnswerNotInDescriptor`. Nothing written |
| Add a member such as `"note": "x"` to the response | Exit 4, `malformed: UnexpectedMember`. Nothing written |
| Change `binding.needKey.subject` in the response to `"P2"` | Exit 4, `rejected: BindingMismatch (subject)` |
| Use an actor file whose grant is for `"P2"` | Exit 4, `rejected: Unauthorized` |
| After an accepted answer, change only `"answer"` and resubmit with the same `responseId` | Exit 4, `rejected: ResponseIdCollision`. The first answer stays |
| Edit the program's question `prompt` (in a copy) and respond with that copy | Exit 4, `rejected: StaleDescriptor` |
| Hand-edit `registry.json` or a snapshot file | Exit 3, configuration error. Nothing written |

Add `--json` to any command for the full machine-readable result: the engine's before/after executions with traces, query evidence with provenance, the Need results and the registry entry.

## Files and their roles

| File | Role | Read by | Written by |
|---|---|---|---|
| `--program` | Authored program (editable) | both commands (compiled once per command) | — |
| `--scenario` | Starting evaluation input in `try:ppl` scenario format. Root rules (B2b §4, §7): no `s-assess` records, and a Complete `assessment-harness@1` statement on `s-assess` for the selected query's record type and the scenario's subject (true, since the channel is empty), as in `try/assess/start.json` | `request` | — |
| `STATE/registry.json` | **Trusted** harness state: snapshot registry and ledger (B2b §7). Checked for consistency, not authenticated | `respond` | `request` (root); `respond` (atomic replace, appending one entry) |
| `STATE/requests.json` | **Trusted** harness state: the request record (B2a-P1) | `respond` | `request` |
| `STATE/snapshots/<id>.json` | **Trusted** snapshot content, each also a `try:ppl` scenario. Fingerprinted in the registry; never overwritten | `respond` (the current snapshot) | `request` (root); `respond` (new snapshot only) |
| `STATE/response.json` | **Untrusted** response (envelope `ppl-assessment-response/0`): edit `answer`, and optionally `responseId` | `respond` (`--response`, any path) | `request` (template, `answer: null`) |
| `--actor` | **Trusted synthetic actor context**: actor ID and grants. Authority comes only from here, never from the response | `respond` | — |
| `--chart-statements` | The chart adapter's statements for the new snapshot (`coverage`, `failures`, `rejectedItems`). They may not state the answer channel. Empty lists are allowed | `respond` | — |

The answer-channel coverage (`assessment-harness@1`, source `s-assess`) is generated by the runner itself, one statement per answered subject. It becomes part of a snapshot only after the response is accepted and the next-input checks pass.

To inspect any snapshot with the plain runner, run `npm run -s try:ppl -- --program <program> --scenario "$STATE/snapshots/snap-2.json"`.

There is no refusal or unable-to-assess answer; such an answer would be rejected, never turned into True, False or Missing.

## Exit codes (`request` and `respond`)

| Code | Meaning | Files changed |
|---|---|---|
| 0 | Done: request issued and trial state created, or response accepted and new snapshot recorded | Yes |
| 4 | Nothing recorded, by design. `request`: no current evidence Need (`NoCurrentNeed`), a deferred Need from an unknown episode, or an unknown encounter under a same-encounter contract (`NeedDeferred`; an episode-only request at an unknown encounter is issued with `originEncounter: {"unknown": [...]}`), or no authored question (`NoAssessmentDescriptor`). `respond`: `duplicate`, `rejected` or `malformed` | No |
| 1 | The program does not compile. This includes any program with authoring holes; `--preview` is refused | No |
| 2 | Usage, file or JSON error. Also: a non-empty `--state` for `request`, an accepted response whose `--next-snapshot` file already exists (a duplicate or rejection is reported whatever it names), or chart statements that name the answer channel | No |
| 3 | Configuration error: inconsistent or tampered trusted state, a starting scenario that breaks the root rules, or input the engine rejects | No |
| 70 | Internal defect (a stack trace is printed) | No |

With `--json`, the printed object has `exitCode` and `outcome` (`requested`, `no-request`, `accepted`, `duplicate`, `rejected` or `malformed`), and they match the process exit code.

## Limits

- One request per trial state, issued from the starting snapshot. Multiple requests, other queries and automatic Need selection are out of scope.
- No lifecycle: `none (current)` after an answer is the current evaluation, not a recorded "Need satisfied" event.
- No production storage or concurrency. Files are plain JSON in a directory you choose. Trusted files are verified only for internal consistency, as B2b §7 states.
