# AV-A4 — Execution and comparison specification

Executor: AV-A4 execution agent (Claude Code subagent session). It must differ from the reviewer.
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: cf76f4acedc5f3e3c084b1ac5046265c22b097e4 (the pre-claim head; the claim is 59a64ae99524873214e5f1a2cdae9c9f77fa10f3)
Expectations commit: 12fb5c626b4b018f7debf7e30edf0956dd9a1571 (pushed before any engine probe, comparison or accounting run)
Repair 1 (2026-12-22, review c6298cdc): see [§ Repair 1](#repair-1) at the end. Where it changes a rule, it governs; superseded passages are listed in its § R10.
Repair 2 (2026-12-22, re-review 1 at 36254975): see [§ Repair 2](#repair-2) after Repair 1. Where it changes a rule, it governs; superseded passages are listed in its § S9.

This is a specification. **No executor, comparator, report step or submission pipeline exists.** `check-a4.py` holds a small reference re-implementation of the comparison rules. It exists only so the hand-written reports can be checked against the written rules; it is not AV-B7. Every example uses fictional people and synthetic data. No physician wrote, checked or validated anything here.

## 1. Given → produced

**Given:**
- the repository at the claim base;
- accepted AV-A3, after Repair 3: its formats `ppl-av-cases/1`, `ppl-av-predictions/1`, `ppl-av-binding/1`, `ppl-av-configuration/1`, `ppl-av-prediction-revision/1`, and its history and independence records;
- AV-A0 and AV-A5a, the latter for its integration boundary.

**Produced (authorized outputs only):**

| Path | What |
|---|---|
| `artifacts/AV-A4.md` | This specification |
| `artifacts/AV-A4/expectations.md` | Predictions, committed before any run (12fb5c62) |
| `artifacts/AV-A4/examples/` | Worked-example inputs; hand-written actual-result documents (`AR-*.json`) and reports (`R-*.json`) |
| `artifacts/AV-A4/build-examples.py` | Assembles and validates the example inputs with AV-A3's checker. No comparison logic |
| `artifacts/AV-A4/probe-a4.cjs` | Evidence helper: projects real engine output for check A2 |
| `artifacts/AV-A4/check-a4.py` | Evidence helper: checks A1–A6 of `expectations.md` §5 |
| `DECISIONS.md` | D-AV-08 row (stays `proposed`) and one appended log entry |
| `TRACKER.md` | AV-A4 row and appended history |

Not changed: code, the engine, SPEC, CASES, any AV-A3 file, any review, any other slice's row.

## 2. Authority and decisions

**Relied on:**
- R-TEST-1…8, R-IND-1…6, R-SEM-8;
- SPEC §4.4 (evaluator independence), §§6.7–6.10;
- AV-A3's formats under D-AV-03, which remains `proposed`;
- AV-A5a's two-halves requirement (§10 below).

**New proposal: D-AV-08, comparison policy v1** (§13). Status `proposed`. It gates `start: AV-B7`. Not approved.

**Not decided here:**
- the post-lock, pre-authoring prediction-change question (AV-A3 O1);
- D-AV-03 (unchanged).

## 3. Engine facts this specification depends on

Each fact was read in the repository at the claim base. `libs/pathway-language` is byte-identical to main at `6a7be52` (`git diff --stat` empty).

| # | Fact | Source |
|---|---|---|
| F1 | Runner exit classes: evaluated 0, compileRefused 1, input 2, configuration 3, internal 70 | `src/try/try-ppl.ts:34` |
| F2 | The scenario is mapped field by field. Unknown or missing fields throw `InputError`; nothing is defaulted | `src/try/try-ppl.ts:81-93` (`scenarioInput`), `:42` |
| F3 | The program is compiled with `experimentalCompile`, or `experimentalCompilePreview` for preview | `src/try/try-ppl.ts:284`; exports `src/index.ts:222` |
| F4 | Execution uses `experimentalExecuteFromRawRecords`, or the preview variant | `src/try/try-ppl.ts:293`; `src/index.ts:252-253` |
| F5 | The runner catches only `RawExecutionConfigurationError` and `RawPreviewConfigurationError` (exit 3). Any other error propagates (exit 70) | `src/try/try-ppl.ts:294-299`, `:305-310` |
| F6 | Stage configuration errors are wrapped, keeping their cause. Anything else is a defect and propagates as is | `src/execute/raw.ts:52`, `:210-213`, `:392` |
| F7 | A package is accepted only if it was compiled in the same process. A preview package is refused by the normal executor | `src/execute/raw.ts:187-189` |
| F8 | A package with 0 EvidenceQueries, or a query with holes in normal mode, is a configuration error | `src/execute/raw.ts:195-197`, `:358` |
| F9 | The result is discriminated by `scope` (one-query or multi-query; preview variants) | `src/execute/raw.ts:90`, `:97`, `:313`, `:334` |
| F10 | `experimentalQueryNeed` returns `none`, `evidence` (with key and causes) or `deferred` (with unresolvedBindings). It refuses preview packages with `QueryNeedConfigurationError` | `src/need.ts:25`, `:62`, `:67`; `src/index.ts:179` |
| F11 | Compile diagnostics are `{code, location, hole?, message}` with 11 codes. CompileFailure has `wellFormed` and `diagnostics`. Preview packages carry `holes` | `src/compile/types.ts:11-22`, `:272-287` |
| F12 | Normal compilation turns each unresolved hole into `UNRESOLVED_AUTHORING_HOLE` at the hole's location | `src/compile/compile.ts:1065-1076` |
| F13 | DecisionValue is True, False or Unknown(causes). A Finding may carry `urgency` as a marker. Outputs carry evidence-ID lists | `src/execute/types.ts:25-50` |
| F14 | Recommendation output: identity, action, and the reducer's disposition, reason, qualifications and unresolvedComponents | `src/execute/types.ts:52-60`; `src/recommendation.ts:30-60` |
| F15 | The assessment workflow: request = execute plus queryNeed; no request when the Need is `none` or `deferred`, or there is no descriptor (exit 4 `notRecorded`). respond = validate, convert, next snapshot, re-evaluate | `src/try/try-assess.ts:50`, `:218-231`, `:309-339`; its configuration-error list is at `:54-62` |
| F16 | Library version `0.0.0-experimental`; RFC 8785 dependency `canonicalize` 2.1.0 | `libs/pathway-language/package.json:3`, `:21` |

## 4. Overview

```
            author workflow (AV-B9)                                  executor (AV-B6), one child process
  ┌──────────────────────────────────────────┐         ┌─────────────────────────────────────────────┐
  │ prepare: P1 commitment  P2 binding        │ program │ E0 input keys  E1 config  E2 engine identity │
  │          P3 eligibility                   │ cases ─▶│ E3 cases  E4 compile per mode  E5 per case   │
  │          (no execution without all three) │ config  │ → actual-results document (+ engine record)  │
  └──────────────────────────────────────────┘         └─────────────────────────────────────────────┘
                     │ finish: C1–C7 comparison (AV-B7) → report → P7 provenance and history
                     ▼
        report (ppl-av-comparison-report/1)        actual results unchanged, stored separately
```

The executor never sees the right-hand column of SPEC §4.4. The author workflow never runs it before a commitment and a binding exist. Each half is enforced separately (§12).

## 5. Executor contract: `ppl-av-executor/1`

### 5.1 Inputs, exactly

One object with exactly four members. Any other member is refused before anything runs (`EXECUTOR-INPUT-UNKNOWN`; AVC-I04).

| Member | Content |
|---|---|
| `program` | The program's bytes, as stored |
| `programFormat` | `ppl-json`. `ppl-native` is reserved: until AV-B2 provides lowering, it is refused with `PROGRAM-FORMAT-UNSUPPORTED` |
| `cases` | A `ppl-av-cases/1` document. The executor removes each `description` before doing anything else; it reads only `caseId`, `compileMode`, `input` and `assessment` |
| `configuration` | A `ppl-av-configuration/1` document. `reportOnly` is ignored |

There is no parameter, environment variable, file path or configuration key for a source, predictions, a binding, a policy, history or review material. The executor's command-line form takes the same four, as file paths, and nothing else.

### 5.2 Validation, in order

| Step | Check | When it fails |
|---|---|---|
| E0 | Exactly the four members | Run refused: `EXECUTOR-INPUT-UNKNOWN` |
| E1 | The configuration is a valid `ppl-av-configuration/1` (AV-A3 schema) | Run refused: `CONFIGURATION-INVALID` |
| E2 | The running library's package, version and git SHA equal the configuration's `compiler` and `evaluator` pins; `languageVersion` and `capabilityProfileVersion` are ones this executor supports | Run refused: `ENGINE-IDENTITY-MISMATCH` |
| E3a | The cases are a valid `ppl-av-cases/1` file, with no duplicate case IDs | Run refused: `CASES-INVALID` |
| E3b | Case count ≤ `limits.maxCases` (when set) | Run refused: `LIMIT-MAX-CASES` |
| E3c | Per case: `compileMode` is in `configuration.compileModes`; the canonical bytes of `input` are ≤ `maxCaseInputBytes` (when set); `input` matches AV-A3's `completeInput` schema; the runner's scenario mapping (F2) accepts it | That case's class is `invalid-case`, with reason `MODE-NOT-ADMITTED`, `LIMIT-CASE-INPUT-BYTES`, `CASE-INPUT-INCOMPLETE` or `CASE-INPUT-REFUSED`. Other cases continue |

A refused run produces an actual-result document whose `run.status` is `refused`, with the reason. It contains no compile records and no cases. Nothing is executed. The only exception is E0, which produces no document, because there is no valid input to identify.

### 5.3 Compilation (E4)

- The program bytes must be strict UTF-8 with no BOM and parse as one JSON value (duplicate members refused). Otherwise every mode records the outcome `SourceUnreadable`, an executor outcome rather than an engine one, with no diagnostics.
- For each mode used by at least one case, in the order normal then preview, the executor calls `experimentalCompile` or `experimentalCompilePreview` once (F3).
- The compile record is `{mode, outcome, diagnostics, declarations, holes}`:
  - `diagnostics` holds `{code, location, hole}`, where `hole` is null when absent. They are sorted by code, then location, then hole, in UTF-16 code units. Message text is excluded: it is display text and is not compared.
  - `declarations` holds `{id, kind}` for `applicability` and every node, sorted by ID. It is `[]` when compilation fails.
  - `holes` holds the sorted hole IDs: from the package, or from the `hole` members of the diagnostics.
- Cases whose mode failed to compile get the class `not-compiled`, with reason `COMPILE-FAILED`. They are not executed.

### 5.4 Per-case procedure (E5)

The engine package (F7) forces one process. Cases run in that process one at a time, in caseId order (UTF-16 code units). The frozen package is shared. Each case's input is freshly copied before it is passed in.

| Mode | Calls | Outputs |
|---|---|---|
| normal, no `assessment` | `experimentalExecuteFromRawRecords(pkg, input)` (F4). Then, for each EvidenceQuery in ID order, `experimentalQueryNeed({package: pkg, query, …same input})` (F10) | One output per declaration, from the execution. Each query also gets its `need` from queryNeed. If queryNeed's `queryEvidence` differs from the execution's evidence for that query, the case is `engine-defect` (`NEED-EVIDENCE-INCONSISTENT`) |
| preview | `experimentalExecutePreviewFromRawRecords(pkg, input)` | Preview outputs. No Needs: preview never produces them (F10; AV-A3 N17) |
| normal, with `assessment` | The request then respond sequence (F15), using the case's `query`, `requestId`, `responseId`, `answer`, `actor` and `nextSnapshot` | Outputs from the **final** evaluation, which is the one an expectation refers to (AV-A3 §6). If no request is issued or the response is not recorded, the class is `response-not-recorded` and there are no outputs |

### 5.5 Case classes and error mapping

| Class | When | Engine source | Reproducible from the fingerprint? |
|---|---|---|---|
| `evaluated` | The execution returned | F4 | yes |
| `invalid-case` | E3c refused it | F2, AV-A3 `completeInput` | yes |
| `configuration-error` | `RawExecutionConfigurationError`, `RawPreviewConfigurationError`, `QueryNeedConfigurationError`, or one of the assessment configuration errors (F15 list) | F5, F6, F10 | yes |
| `response-not-recorded` | Assessment: no request, or the response was not accepted | F15 | yes |
| `not-compiled` | The case's mode did not compile | F3 | yes |
| `engine-defect` | Any other thrown error, an unknown engine output member (§5.6), or inconsistent Need evidence. The report records the error's class name only, never its message or stack | F5 (exit 70) | **no**: a defect is by definition not a property of the inputs |
| `limit-exceeded` | `caseTimeoutMs` or `maxMemoryMiB` exceeded. The case is stopped; no partial output is kept | — | **no**: depends on the machine |
| `not-run` | The run stopped first: `LIMIT-TOTAL-TIME`, or `EXECUTOR-TERMINATED` (the child exited without finishing) | — | **no** |

An error class name is recorded in `reasons`. For example, AR-V's `visit-malformed` has `["RawExecutionConfigurationError"]`. This matches the probe (§16).

### 5.6 Projection: what an actual result contains

Each engine output is projected into AV-A3's expectation vocabulary. Every engine member is either projected or listed here as "not a target":

| Kind | Projected `value` | Not a target (kept only in the engine record, §5.10) |
|---|---|---|
| predicate | `{decision}` or `{marker}` | supportingEvidenceIds, candidateEvidenceIds |
| finding | `{status}` plus `urgency` when present | evidence-ID lists, label, heading |
| query (normal) | `{evidence: {status, value} or {status, causes}, need: {kind} or {kind, unresolvedBindings}}`, or `{marker}` | candidateEvidenceIds, provenance, origin, stagesRun, Need key and causes |
| query (preview) | `{evidence}` or `{marker}` | the same |
| recommendation | `{disposition, unresolvedComponents}` | identity, action, safety, reviewRequirement, finalization |

**No silent drop.** An engine output member that is in neither column makes the case `engine-defect` with reason `UNKNOWN-ENGINE-MEMBER:<path>`. A later engine version therefore cannot add an output that is silently ignored. Extending the table needs a new executor version.

### 5.7 Actual-results document: `ppl-av-actual-results/1`

```
{ "formatVersion": "ppl-av-actual-results/1",
  "execution": { "executor", "fingerprint", "program": {"format", "fingerprint", "lowered", "packageId"},
                 "configuration", "cases", "engine": {"compiler", "evaluator"} },
  "run":     { "status": "completed" | "refused" | "failed", "reasons": [..] },
  "compile": [ {"mode", "outcome", "diagnostics": [{"code","location","hole"}], "declarations": [{"id","kind"}], "holes": [..]} ],
  "cases":   [ {"caseId", "fingerprint", "compileMode", "class", "reasons": [..], "outputs": [{"declarationId","kind","value"}]} ],
  "engineRecord": null | {"scheme": "ppl-av-engine-record/1", "sha256"} }
```

- Every member is always present. `null` means "does not apply". For example, `lowered` is null for JSON input, and `packageId` is null when nothing compiled.
- Arrays are sorted: `compile` by mode (normal before preview), `cases` by caseId, `outputs` by declarationId, `reasons` by code unit.
- `case.fingerprint` is AV-A3's `ppl-av-case-input/1`, recomputed by the executor from what it received.
- Worked documents: `examples/AR-S.json`, `AR-M.json`, `AR-V.json`, `AR-H.json`. `AR-F.json` is constructed (EX-03).

### 5.8 Isolation and determinism inside a run

- One case's input is never visible to another case: each input is copied before the call, and the engine reads inputs once (`src/execute/raw.ts:198-199`, "read once before any query runs").
- Outputs do not depend on case order. AV-B6 tests this by running the cases in reverse order and requiring identical case records.
- No clock, locale, random value, path or environment variable reaches the engine or the document. Paths appear in no member.

### 5.9 Execution fingerprint: `ppl-av-execution/1`

```
digest("ppl-av-execution/1", { "executor": "ppl-av-executor/1",
                               "program": {"format", "fingerprint"},      // ppl-av-program-bytes/1 of the bytes received
                               "configuration": fp(configuration),        // AV-A3 rule: reportOnly excluded
                               "cases": fp(cases),                        // AV-A3 ppl-av-case-collection/1
                               "engine": {"compiler", "evaluator"} })     // the pins observed in E2
```

`digest` is AV-A3's rule: SHA-256 of the RFC 8785 bytes of `{"scheme", "content"}`.

It covers execution inputs only. A source, prediction, binding, policy, history or report has no path into it. For native programs, the lowered program's fingerprint is recorded in `program.lowered`. It is not an input: the native bytes identify the program.

**Demonstration (check A3, §16):**
- The five worked execution fingerprints recompute from inputs alone.
- Changing an expectation's rationale, the binding's approver or the source attachment leaves them unchanged. The function has no parameter for any of these.
- Under fault K6, where the predictions are added to the fingerprint, the check fails.

AR-S and AR-F have the same fingerprint, so a failed execution is not reproducible from it. That is why `engine-defect`, `limit-exceeded` and `not-run` are marked "not reproducible" (§5.5).

### 5.10 Engine record

`ppl-av-engine-record/1` is the verbatim engine results: traces, evidence IDs, provenance and diagnostic messages. It is stored next to the actual-results document. The actual-results document holds only its fingerprint, which is null when no record was kept. The comparator and the report never read it. It exists for debugging and for the author's view (AV-A5b).

### 5.11 How AV-B6 tests this

| Property | Test |
|---|---|
| No fifth input (AVC-I04) | Calling with an extra member (`predictions`, `binding`, `source`) → refused with `EXECUTOR-INPUT-UNKNOWN`; also checked on the command line |
| Independence (AVC-C11, C12, I01) | The same execution fingerprint and byte-identical actual results after changing the predictions, binding or source |
| Classes | One case per class in §5.5, including a forced defect (stub that throws) and `UNKNOWN-ENGINE-MEMBER` (stub that adds a member) |
| Projection | The A2 equality of `probe-a4.cjs` output with `AR-*.json`, as a regression |
| Order | Reversed case order → identical case records |
| Determinism | Two runs → byte-identical documents; Node 22 and 24 equal |

## 6. Comparator contract

### 6.1 Inputs and output

Inputs, exactly:
- the policy ID `ppl-av-comparison-policy/1`;
- the track: `original`, or `revised` for exploratory runs;
- the binding;
- the prediction documents named by the binding's track (the baseline; for `revised`, the revisions in order);
- one actual-results document.

There is no source, history, review or engine record input. The source check belongs to the pipeline (§10, P2).

Output: one `ppl-av-comparison-report/1` document. The comparator never writes to the actual-results document.

### 6.2 Processing order

| Step | Check | Result when it fails |
|---|---|---|
| C1 | Input shape; known policy and track | No report: the call is refused (`COMPARATOR-INPUT-UNKNOWN`, `POLICY-UNKNOWN`). This is a programming error in the caller |
| C2 | Each prediction document valid under AV-A3; binding valid (structure and in-document) | Every bound case `invalid-submission`. Reasons: `GENERATED-FROM-ACTUAL` (structural refusal at `/provenance`, AV-A3 N15), `PREDICTIONS-INVALID`, `MAPPING-DUPLICATE`, `MAPPING-AMBIGUOUS` or `BINDING-INVALID` |
| C2′ | The actual-results document is a known format version and structurally valid | Unknown version: every case `incompatible` (`ACTUAL-FORMAT-UNKNOWN`). Invalid: every case `failed-execution` (`ACTUAL-RESULTS-INVALID`) |
| C3 | Each prediction fingerprint equals the binding's track | Every case `invalid-submission` (`PREDICTION-ALTERED`, AVC-C04) |
| C4 | Run level: binding program fingerprint and packageId equal `execution.program`; binding configuration equals `execution.configuration` | Every case `incompatible` (`PROGRAM-STALE`, `CONFIGURATION-STALE`) |
| C4′ | Run status | `refused` or `failed`: every case `failed-execution` (`NOT-RUN`), or `invalid-submission` when the reason is an input refusal (`CASES-INVALID`, `CONFIGURATION-INVALID`) |
| C5 | Per case: a bound case with no actual record → `failed-execution` (`MISSING-CASE-RESULT`). An actual case not in the binding → `incompatible` (`CASE-UNBOUND`). A different case fingerprint → `incompatible` (`CASE-STALE`). A different collection fingerprint → submission reason `COLLECTION-DIFFERS` | As stated; the other cases continue |
| C6 | Per item: resolve the target through the binding, then compare fields (§7) | Item statuses, §6.3 |
| C7 | Untested outputs; R-TEST-5 over the compiled inventory | `untested` entries; submission reason `RECOMMENDATION-NOT-EXPECTED` |

A refused step does not hide later information silently. Every bound case still appears in the report, with its items as `not-compared`. The report shows which expectations exist, even though none were compared.

### 6.3 Item statuses

| Status | When |
|---|---|
| `matched` | Every compared field matched |
| `mismatched` | At least one field mismatched |
| `missing-target` | The binding says `missing target` (SPEC §6.8). Each expected leaf is listed as mismatched against nothing |
| `missing-output` | The target is bound but the case has no output for it. Either the case was evaluated and the output is absent, or the case was not evaluated and that was what the author expected |
| `unsupported` | The binding says `unsupported comparison` |
| `not-evaluated` | The case was not evaluated, and the author did not expect that. The case-level reason says why |
| `not-compared` | A document or run-level check refused comparison (C2–C5) |

"The author expected non-evaluation" means one of two things: a `case:execution` item matched a class other than `evaluated`, or a `case:compile` item matched `CompileFailure` or `SourceUnreadable`.

### 6.4 Binding situations (SPEC §6.8) and where each is handled

| SPEC §6.8 situation | Handled at | Outcome |
|---|---|---|
| Direct or explicit mapping | binding (AV-A3), C6 | Bound; explicit mappings show their author in the binding |
| Missing target | C6 | `missing-target` item; case `mismatch` |
| Ambiguous or duplicate mapping | AV-A3 in-document check, repeated at C2 | `invalid-submission` (EX-09) |
| Unknown case | AV-A3 cross-document (`X-CASE-UNKNOWN`), at P2 | Submission refused before execution |
| Missing output | C6 | `missing-output`; never a pass (EX-04) |
| Declaration with no expectation | C7 | `untested` NO-EXPECTATION; case `incomplete` (EX-05) |
| Stale program, case or source | C4, C5; source at P2 | `incompatible` (EX-07, EX-12) |
| Prediction altered | C3 | `invalid-submission` |
| Unsupported target kind | C6 | `unsupported`; case `incomplete` (EX-06) |
| Declared Recommendation with no expectation | C7 | `incomplete` (EX-05) |

## 7. Comparison policy v1: `ppl-av-comparison-policy/1`

### 7.1 Fields

- A **field** is a leaf of a value: anything that is not an object. Arrays are leaves.
- Its **path** is an RFC 6901 JSON Pointer from the target value's root, for example `/disposition/reason`.
- The compared paths are the union of the expected leaves and the in-scope actual leaves.

| Expected | Actual | Class |
|---|---|---|
| present | present, equal | `matched` |
| present | present, different | `mismatched` |
| present | absent | `mismatched` (actual written as null) |
| absent | present, in scope | `mismatched` (expected written as null) |
| absent | present, out of scope | `untested`, reason `OUTSIDE-SCOPE` |
| — (unsupported target) | — | `unsupported`, path `""`, reason `UNSUPPORTED-TARGET` |

**Equality:**
- Strings: equal code-unit sequences. There is no case folding, Unicode normalization, trimming or alias.
- Numbers, booleans and null: identical JSON values. There is no numeric tolerance; the vocabulary has no non-integer numbers.
- Arrays: compared as sequences, except the six members declared as sets, compared as multisets: `causes`, `holes`, `unresolvedComponents`, `qualifications`, `codes`, `unresolvedBindings`. The engine already orders each one canonically (F13, `src/execute/types.ts:11-12`). Declaring them as sets means an author's list order is never a mismatch. That is a declared rule, not implicit normalization (R-TEST-7).
- `codes`: the set of distinct diagnostic codes of the case's mode (AV-A3 `compile` kind).
- Unknown expected members cannot occur: AV-A3's schema refuses them (C2). Unknown actual members cannot occur either: the executor refuses them (§5.6).

### 7.2 Scopes

A scope limits the actual leaves that are compared. Expected leaves are always compared.

| Scope (AV-A3) | In-scope actual paths |
|---|---|
| `exact` | all |
| `value-only` (finding, predicate) | `/status`, `/decision`, `/marker` (excludes `/urgency`) |
| `outcome-only` (compile) | `/outcome` |
| `evidence-only` (query) | `/evidence`, `/marker` |
| `need-only` (query) | `/need`, `/marker` |
| `disposition-and-reason` | `/disposition/value`, `/disposition/reason`, `/disposition/marker` |
| `disposition-only` | `/disposition/value`, `/disposition/marker` |

An item with no stated scope is `exact`. A field outside the scope is reported as `untested OUTSIDE-SCOPE`, with its actual value. Under v1 this does not block `passed`, because the author declared the scope (judgment J2).

### 7.3 Case verdicts: precedence

Each case collects **reason codes** from C2–C7. Its verdict comes from the highest group that contains one of its reasons. All reasons are kept in the report, so a stronger verdict never hides a weaker reason.

| Rank | Verdict | Reason codes |
|---|---|---|
| 1 | `invalid-submission` | `GENERATED-FROM-ACTUAL`, `PREDICTIONS-INVALID`, `BINDING-INVALID`, `MAPPING-DUPLICATE`, `MAPPING-AMBIGUOUS`, `PREDICTION-ALTERED` |
| 2 | `incompatible` | `PROGRAM-STALE`, `CONFIGURATION-STALE`, `SOURCE-STALE`, `CASE-STALE`, `CASE-UNBOUND`, `COLLECTION-DIFFERS`, `ACTUAL-FORMAT-UNKNOWN` |
| 3 | `invalid-submission` | `INVALID-CASE`, `CONFIGURATION-ERROR`, `RESPONSE-NOT-RECORDED`, `PROGRAM-REFUSED`, `CASES-INVALID`, `CONFIGURATION-INVALID`: each only when the author did not expect that non-evaluation |
| 4 | `failed-execution` | `ENGINE-DEFECT`, `LIMIT-EXCEEDED`, `NOT-RUN`, `MISSING-CASE-RESULT`, `ACTUAL-RESULTS-INVALID`, `ENGINE-IDENTITY-MISMATCH` |
| 5 | `mismatch` | `MISMATCHED`, `MISSING-OUTPUT`, `MISSING-TARGET` |
| 6 | `incomplete` | `UNSUPPORTED`, `UNTESTED-OUTPUT`, `AUTHORING-INCOMPLETE`, `NO-EXPECTATIONS`, `RECOMMENDATION-NOT-EXPECTED`, `NO-CASES` |
| 7 | `passed` | none |

Why this order:
- If the submission's own documents cannot be trusted, nothing else means anything (1).
- Results from other inputs cannot be compared (2).
- A case the author did not expect to fail input validation is a fault in the submission, not in the engine (3).
- An engine failure means there is no result to disagree with (4).
- A disagreement outranks missing coverage (5 over 6).

The ordering among ranks 1–4 is a proposal in D-AV-08 (alternative D8-B).

Reason codes are independent of the verdict. Each R-TEST-6 class can still be found in any report: *test mismatch* (`MISMATCHED`, `MISSING-*`), *failed execution*, *invalid submission*, *incomplete expectation* (`UNTESTED-OUTPUT`, `NO-EXPECTATIONS`, `RECOMMENDATION-NOT-EXPECTED`) and *unsupported comparison* (`UNSUPPORTED`, plus the `unsupported` field class).

**Patient Unknown is a value.** `Unknown{Missing}` or `Unresolved{…}` is compared like `True`. It is never a reason code (EX-01). **Authoring incompleteness** is `AUTHORING-INCOMPLETE`, which applies whenever the case's mode compiled with holes or failed only because of them. Under R-SEM-8 it means a program with holes is never `passed`.

`AUTHORING-INCOMPLETE` is defined by the compile record's `holes`. Every other code is defined by one row of §6.2 or §6.3.

### 7.4 Untested outputs

| Entry | When | Blocks `passed`? |
|---|---|---|
| `NO-EXPECTATION` | An evaluated case has an output whose declaration no item is bound to | **yes**, as `UNTESTED-OUTPUT` (R-TEST-4: an omitted expectation is never a pass; AVC-C08, AVC-I05) |
| `CASE-LEVEL-IMPLIED` | `case:compile` or `case:execution` has no item | no (J3) |
| `OUTSIDE-SCOPE` | §7.2 | no (J2) |

### 7.5 Submission verdict

- `submission.reasons` is the union of the case reasons and the submission reasons (`COLLECTION-DIFFERS`, `RECOMMENDATION-NOT-EXPECTED`, `NO-CASES`), sorted.
- `submission.verdict` uses the same table (§7.3).
- So a submission is `passed` only if every case is `passed` and there is no submission reason. **No submission with a non-passed case can be passed.**
- `submission.cases` counts the case verdicts.

### 7.6 Report: `ppl-av-comparison-report/1`

```
{ "formatVersion", "policy", "track",
  "inputs": {"binding": fp, "predictions": [fp..], "actualResults": fp, "execution": fp},
  "submission": {"verdict", "reasons": [..], "cases": {"passed": n, "mismatch": n, "incomplete": n,
                 "failed-execution": n, "invalid-submission": n, "incompatible": n}},
  "cases": [ {"caseId", "verdict", "reasons", "class",
              "items": [ {"targetId", "declarationId", "kind", "scope", "from", "status",
                          "fields": [ {"path", "class", "reason", "expected", "actual"} ]} ],
              "untested": [ {"output", "kind", "reason", "fields": [..]} ]} ] }
```

- Order: `cases` by caseId; `items` by targetId; `fields` by path; `untested` by output. All in UTF-16 code units.
- `from` is `baseline`, or the revision ID for revised-track items.
- Values are written for every compared field, matched ones included, so a reader sees what agreed.
- `null` means absent on that side. A real JSON `null` is never a value in the vocabulary.
- A report never contains a timestamp, a path, a machine name or engine message text. Those belong to the provenance record (P7), which points to the report by fingerprint.

## 8. Outcome model: mixed cases

| Required mixed case | Example | Field classes | Case verdicts | Submission |
|---|---|---|---|---|
| A matching Finding with a mismatching Recommendation | EX-02 | f.veltry-step matched; leaflet `/disposition/reason` and `/disposition/value` mismatched; two fields matched | mismatch | mismatch |
| One successful case and one execution failure | EX-03 | established all matched | passed; failed-execution | failed-execution |
| An omitted expectation | EX-05 | p.reading-check and r.walking-leaflet untested NO-EXPECTATION | incomplete | incomplete |
| A supported and an unsupported comparison | EX-06 | 4 matched + 1 unsupported | passed; incomplete | incomplete |
| A stale binding with otherwise matching outcomes | EX-07 | not compared | incompatible ×2 | incompatible |
| A compile failure alongside valid cases | EX-10 (expected), EX-11 (not expected) | compile fields matched | incomplete / invalid-submission | incomplete / invalid-submission |
| A malformed case alongside valid cases | EX-04 | all-met all matched | passed; invalid-submission; mismatch | invalid-submission |
| Generated-from-actual with matching outcomes | EX-08 | not compared | invalid-submission ×2 | invalid-submission |
| A preview result with authoring holes | EX-10 | 8 items matched, markers included | incomplete (AUTHORING-INCOMPLETE) | incomplete |
| Competing verdicts | EX-12 | all-met matched | passed; invalid-submission; incompatible | incompatible |

Six things are kept apart:

| Thing | How it shows |
|---|---|
| Patient Unknown | A value: matched or mismatched like any other |
| Authoring incompleteness | `AUTHORING-INCOMPLETE` |
| Invalid submission | Rank 1 or 3 codes |
| Unsupported comparison | The `unsupported` class plus `UNSUPPORTED` |
| Execution failure | Rank 4 codes and the `not-evaluated` status |
| Actual disagreement | `mismatched` fields plus `MISMATCHED` |

No two of them share a code.

## 9. Original versus revised accounting (AVC-C32, SPEC §6.10)

### 9.1 Item statuses for measures 1 and 2

Measures 1 and 2 score each baseline item `(baseline fingerprint, caseId, targetId)` exactly once, against the comparison it gets in the named run. Only a status of `match` counts in the numerator. Every other status keeps the item in the denominator, with its status and reason shown:

| Accounting status | From |
|---|---|
| `match` | item `matched` in a case whose verdict is not rank 1–4 |
| `mismatch` | item `mismatched` |
| `missing-target`, `missing-output`, `unsupported` | the same item status |
| `untested-scope` | never produced: scoped fields are untested by declaration, and the item's own fields decide `match` |
| `failed` | the case is rank 4 |
| `not-evaluated` | item `not-evaluated` |
| `incompatible` | the case is rank 2 |
| `invalid` | the case is rank 1 or 3 |
| `withdrawn` | the item's case was removed from C after the lock (SPEC §6.10) |
| `remapped` | the binding revision changed this target's mapping after the measured run |
| `case-revised` | the case fingerprint changed (SPEC §6.9 case revision): the original prediction for the changed case is not scored again, but stays listed |
| `unverified-independence`, `not-independent` | The baseline's independence status. Measure 1 is then not claimed: numerator `null`, `claimed: false`. The denominator and per-item statuses are still shown, and measure 2 is reported normally |

An item in a case that matched but whose case is rank 1–4 does not count as a match. Its result was not obtained from a trustworthy comparison.

### 9.2 The four measures

| | Measure 1: original independent agreement | Measure 2: after-correction agreement | Measure 3: revised-expectation agreement | Measure 4: execution history |
|---|---|---|---|---|
| Items | Every baseline item | Every baseline item | The latest non-withdrawn revision item per (case, target) in the revised track, from category B and C only. Baseline items are not included (SPEC §6.10 worked example: "3. Revised: E1 vs P3/k1 … k2 —") | All |
| Run | The first execution of the first bound program, on the original track | Each later program revision: one series per revision, using its first run on the original track | Each run on the revised track | Every run |
| Numerator | Items with `match`, or `null` when independence is not `verified` | Items with `match` | Items with `match` | none: no ratio |
| Denominator | Fixed: the number of baseline items | Fixed: the number of baseline items | The number of revision items scored | — |
| Shown with each item | Status and reason | Status and reason | Category (B or C), reason kind, `resultsObserved` | Per run: execution fingerprint, report fingerprint, verdict, statuses |
| Excluded | nothing | nothing | Withdrawals are listed, not scored | — |
| Label | "original, independent" | "after correction, program revision n" | "exploratory: revised expectations" (AVC-C29) | — |
| Empty denominator | Status `empty`; numerator `null`. Never 0/0 or 100% | `empty` | `empty` when there are no revisions | — |

**Fixation.** Measure 1 is recorded once, from the report of the first execution on the original track, and never recomputed. A later program, binding, case correction or revision cannot change it. They produce new measure 2 or 3 values or new statuses, and the measure-1 record keeps its report fingerprint.

**Open product rule** (owner question Q2): what if that first execution failed for reasons outside the author's control, such as an engine defect or a host limit? v1 keeps the rule literal: measure 1 is that run, and its items are `failed`. The alternative, "the first run whose verdict is not rank 4", would give the system a way to retry until the measure looks better. I do not recommend it.

Values are integers, shown as `n/d`. There are no percentages and no rounding. A derived ratio, if D-AV-08 ever adds one, is computed for display only, from these integers.

### 9.3 Worked calculation (AV-A3 worked chronology, fictional)

- Baseline: 17 items, `verified` under AV-A3 (M01, fictional records).
- Run 1 used program 1. Run 2 used program 2.
- The statuses come from AV-A3's recorded `worked/run-1.txt` and `run-2.txt` and from the bindings' target outcomes.

| Baseline item | Measure 1 (run 1) | Measure 2 (run 2) |
|---|---|---|
| all-met/f.veltry-step, all-met/leaflet, step-denied/f.veltry-step, step-denied/leaflet, rash-present/f.veltry-step, reading-check-missing/leaflet, reading-check-missing/q.reading-check, step-not-recorded/f.veltry-step, step-not-recorded/leaflet, step-answered/f.veltry-step, step-answered/leaflet | match ×11 | match ×11 |
| rash-present/leaflet | **mismatch** (Withheld expected, Proposed actual) | **match** |
| rash-other-visit/leaflet | mismatch | mismatch |
| reading-check-not-done/leaflet | mismatch (Withheld vs NotApplicable) | mismatch |
| step-not-recorded/q.veltry-step | mismatch (InsufficientEvidence vs Missing) | mismatch |
| all-met/f.reading-check-done | missing-target | missing-target |
| all-met/repeat-reading-check | unsupported | unsupported |
| **Result** | **11/17** | **12/17**; measure 1 stays **11/17** |

| Measure 3 | Items | Result |
|---|---|---|
| Run 1, revised = [B1] | reading-check-not-done/leaflet (B1, category B, NotApplicable/PREREQUISITE_UNSATISFIED): match | **1/1**, exploratory |
| Run 2, revised = [B1, C1, C2] | B1 match; C1 step-not-recorded/q.veltry-step (category C, expectation correction) match; C2 rash-other-visit/leaflet (category C, changed interpretation) match. C2's withdrawal of all-met/repeat-reading-check is listed, not scored | **3/3**, exploratory |

**AVC-C32.**
- The revised expectation B1 for reading-check-not-done/leaflet passes in measure 3, in both runs.
- The same item's original prediction (Withheld) stays a mismatch in measure 1.
- Measure 1 stays 11/17. B1 is labelled category B and never enters measures 1 or 2 (AVC-C30).
- Measure 2 improves to 12/17 only because program 2 changed rash-present's actual result. No revision contributed to that.

Check A5 recomputes all four values (11/17, 12/17, 1/1, 3/3). Faults K7 and K8 show that letting a revision in, or dropping an unsupported item, changes measure 1 (§16).

### 9.4 Recorded ordering versus true independence

`verified` means only this: the recorded evidence orders the lock before every recorded program artifact, and the disclosure and facilitator records are consistent. AV-A3's limitations remain:
- git orders only recorded artifacts;
- it cannot show that no draft existed elsewhere;
- AV-A3's recognizer for native programs is a gap until a native compiler exists;
- the worked history is fictional, so its `verified` is a property of fictional documents.

Measure 1 is therefore labelled "independent **on the recorded evidence**". It is never presented as proof of human independence.

**Open owner question (AV-A3 O1, owner question Q1):** a prediction changed after the lock but before any authorship. SPEC §6.10 places items by the lock (the baseline is fixed at the lock), so such a change is not in the baseline. Whether it should count as category B, or as a separate status, stays with the owner. This specification counts only the locked baseline in measure 1. It does not add a term or amend SPEC.

## 10. Submission pipeline (AV-B9 contract)

| Step | Half | Action | Absent or invalid → |
|---|---|---|---|
| P1 | prepare | Commitment: the baseline (and revisions) are valid, locked (D-AV-03 proposal) and fingerprinted; provenance is `author-before-execution` | Refused before execution: `COMMITMENT-MISSING`, `PREDICTIONS-INVALID`, `GENERATED-FROM-ACTUAL`. No execution (AVC-C15) |
| P2 | prepare | Binding: AV-A3 `check_binding` against the source manifest and attachment, cases, baseline, revisions, program bytes and configuration | Refused before execution with the AV-A3 code (`X-SOURCE` → `SOURCE-STALE`, `X-CASE-UNKNOWN`, `X-PROGRAM-STALE`, …) |
| P3 | prepare | Eligibility: which track; whether this is the first execution of the first bound program (measure 1 fixation); history and independence status | Recorded. Never blocks execution, and never changes the executor inputs |
| — | caller | **Execution:** the caller passes exactly `{program, programFormat, cases, configuration}` to the executor child (AV-A5a option B) and receives the actual-results document | Whatever happens is recorded in the document (§5.5). A child that dies without a document → `run.status: failed`, `EXECUTOR-TERMINATED`, assembled by the caller from the inputs it holds |
| P4 | finish | Check the document's execution fingerprint against one recomputed from the prepared inputs | Different → `incompatible` (`EXECUTION-INPUTS-DIFFER`, rank 2) |
| P5 | finish | Comparison (§6) | — |
| P6 | finish | Report assembly: the comparator's report, unchanged | — |
| P7 | finish | Provenance record (`ppl-av-submission/1`, AV-B9): fingerprints of source, predictions, binding, configuration, program, cases, actual results, report and engine record; the measure entries (§9); any time or person data lives here and only here | Append-only history (R-IND-5) |

**The boundary.** P1–P3 read predictions, the binding and the source. The executor reads none of them. The prepare step hands the caller only the four executor inputs, taken from the bound documents. The finish step receives the prepared state and the actual-results document. This is AV-A5a's two halves: the dashboard runs prepare, starts the child process, then runs finish.

The actual-results document is stored as produced and is never edited. A report is a separate file that refers to it by fingerprint.

## 11. Determinism

| Rule | Detail |
|---|---|
| Serialization | Every stored document is stored as RFC 8785 bytes, UTF-8, with no BOM and no trailing newline. Fingerprints are AV-A3's. Indented display is never stored or hashed. The worked examples are stored indented for review; their identities are computed on canonical bytes, so indentation does not matter |
| Order | §5.7 and §7.6: every array has a defined order, in UTF-16 code units (RFC 8785's key order). Diagnostics sort by (code, location, hole). Reason lists are sorted. No order follows engine iteration or a map |
| Missing, null, false, 0, empty | A member is always present. `null` = does not apply or absent. `false`, `0`, `""` and `[]` are values and compare as values: `[]` ≠ null, `false` ≠ null |
| Strings | Compared by code units. Lone surrogates are refused (AV-A3 strict JSON). Version IDs are exact strings: `ppl-av-comparison-policy/1` ≠ `ppl-av-comparison-policy/1.0` |
| Numbers | Integers within ±(2^53−1). Non-integer numbers are refused (AV-A3 strict JSON) |
| Environment | No time, timezone, locale, path, host, random value or environment variable in an executor or comparator output. Limits come from the configuration. Timing is used only to stop a case, and a stopped case is labelled non-reproducible |
| Node | Results must be byte-identical on Node 22 and 24 (AV-B6/B7 run both). **Not performed here**: only Node v20.20.0 is installed. A2 ran on Node 20 only |
| Reproduction | `python3 -B artifacts/AV-A4/check-a4.py` reruns everything in §16. Python 3 standard library, plus Node for A2 with `libs/pathway-language` built |

## 12. Independence guarantees and their limits

**Guaranteed by this contract:**
- The executor has no input for D, D′, A, the policy or review material. An extra member is refused (§5.1).
- The execution fingerprint is computed from its inputs only (§5.9, A3).
- The comparator never writes to actual results.
- `generated-from-actual` is always refused (EX-08, C2). There is no developer bypass in v1.
- A changed expectation changes only the report and provenance, never actual results (A3).

**Not guaranteed:**
- It cannot stop a person from looking at results before writing predictions. That is SPEC §6.10's recorded-ordering rule, and its limits are in §9.4.
- It does not show that the program matches the plan (E6), or that the plan is correct (E7).
- No network or memory isolation exists yet for the executor child (AV-A5a known gap).

## 13. D-AV-08 proposal: comparison policy v1 (status `proposed`)

**Recommendation.** Adopt `ppl-av-comparison-policy/1` as specified in §7:
- exact comparison by default;
- the AV-A3 named scopes;
- six declared set-valued arrays;
- no tolerance, folding or normalization;
- precedence ranks 1–7;
- untested NO-EXPECTATION blocks `passed`; OUTSIDE-SCOPE and CASE-LEVEL-IMPLIED do not;
- `generated-from-actual` is always invalid;
- measures as integer pairs with explicit statuses;
- measure 1 fixed at the literal first execution.

| Option | Alternative | Implication |
|---|---|---|
| D8-A | Compare every array as a sequence | Simpler. But an author's order of causes would become a mismatch the engine never meant. Rejected as an R-TEST-7 risk |
| D8-B | Rank failed-execution above incompatible or invalid-submission | An engine failure would hide a stale binding. The recommended order shows the input problem first |
| D8-C | OUTSIDE-SCOPE blocks `passed` | Then scopes would be pointless. Kept as an option for a stricter trial |
| D8-D | Unsupported → its own submission verdict | Makes R-TEST-6's fifth class a verdict. Costs a seventh verdict, and AVC-P04's examples would need another row |
| D8-E | A composed measure-3 view (baseline items with revisions applied) as a derived presentation | Useful to authors. Risks being read as accuracy; if adopted, it must never sit beside measure 1 without its label |
| D8-F | Measure 1 = the first run that is not failed-execution | Protects authors from host failures, but creates a retry path. Not recommended |
| D8-G | A developer mode that accepts `generated-from-actual` for non-trial runs | Not recommended for v1 (R-IND-4) |

Gates: `start: AV-B7`. Approval by silence does not exist.

## 14. Worked examples (AVC-P04 and the additional ones)

Inputs, identities and predicted verdicts are in `artifacts/AV-A4/expectations.md` §§2–3, committed before any run. Full reports are in `examples/R-01.json` to `R-12.json`. The six AVC-P04 examples, with their report lines (`case: item status [fields]`):

**EX-01, passed** (B-01 `565906db…`, P-01 `347108e0…`, AR-S, execution `60136a6b…`):

```
established passed []          applicability matched /decision/value True; f.demo matched; p.demo matched; q.demo matched (/evidence/status Known, /evidence/value true, /need/kind none)
missing     passed []          f.demo matched /status/value Unknown, /status/causes [Missing]; q.demo matched /evidence/status Unresolved, /need/kind evidence
untested: case:compile, case:execution CASE-LEVEL-IMPLIED (both cases)            submission: passed []
```

**EX-02, mismatch** (B-02 `54ca7fe3…`, P-02, AR-M `417c01a0…`):

```
all-met mismatch [MISMATCHED, MISSING-TARGET]
  f.veltry-step         matched     /status/value True
  leaflet → r.walking-leaflet  mismatched  /disposition/reason EXCLUSION_ESTABLISHED ≠ ELIGIBLE; /disposition/value Withheld ≠ Proposed; /disposition/qualifications [] matched; /unresolvedComponents [] matched
  f.reading-check-done  missing-target  /status/value True ≠ (none)
submission: mismatch [MISMATCHED, MISSING-TARGET]
```

**EX-03, failed execution** (B-01, P-01, AR-F; constructed: `missing` has engine-defect `TypeError`):

```
established passed []      missing failed-execution [ENGINE-DEFECT]: applicability, f.demo, p.demo, q.demo not-evaluated
submission: failed-execution [ENGINE-DEFECT]   (the execution fingerprint equals AR-S's: not reproducible)
```

**EX-04, invalid submission** (B-04 `b96a5f63…`, P-04, AR-V `f603b34e…`):

```
all-met passed []
snapshot-incomplete invalid-submission [INVALID-CASE, NO-EXPECTATIONS]   (class invalid-case, unexpected)
visit-malformed mismatch [MISSING-OUTPUT]: case:execution matched configuration-error; f.veltry-step missing-output /status/value True ≠ (none)
submission: invalid-submission [INVALID-CASE, MISSING-OUTPUT, NO-EXPECTATIONS]
```

**EX-05, incomplete expectation** (B-05 `73cc9655…`, P-05, AR-M):

```
all-met incomplete [UNTESTED-OUTPUT]: 7 items matched; untested NO-EXPECTATION p.reading-check (/decision/value True), r.walking-leaflet (4 fields)
submission: incomplete [RECOMMENDATION-NOT-EXPECTED, UNTESTED-OUTPUT]
```

**EX-06, unsupported comparison** (B-06 `e7093118…`, P-06, AR-S):

```
established passed []      missing incomplete [UNSUPPORTED]: 4 items matched; repeat-check unsupported ("" UNSUPPORTED-TARGET)
submission: incomplete [UNSUPPORTED]
```

The additional examples, EX-07 to EX-13, are shown in `expectations.md` §3 and §4. Negative controls named in the prompt:

| Negative control | Example | Result |
|---|---|---|
| Omitted expectation | EX-05 | incomplete |
| Stale fingerprint | EX-07 | incompatible, although every value would match |
| `generated-from-actual` | EX-08 | invalid-submission, although every value would match |

None of the three yields `passed`.

**Two hand recalculations for the reviewer:**

1. **EX-04, `visit-malformed`.**
   - The actual class is `configuration-error`.
   - The item `case:execution` expects `{class: configuration-error}`. Its one field `/class` matches, so the non-evaluation was expected (§6.3).
   - The item f.veltry-step is bound, but the case has no outputs, so it is `missing-output`. Its field `/status/value` is expected `True`, actual null, so mismatched. Reason `MISSING-OUTPUT` (rank 5).
   - `CONFIGURATION-ERROR` is not added, because the non-evaluation was expected.
   - Verdict: mismatch.

2. **EX-12, the submission.**
   - Case reasons: `all-met` none; `snapshot-incomplete` INVALID-CASE (rank 3) and NO-EXPECTATIONS (rank 6); `visit-malformed` CASE-STALE (rank 2), because its case fingerprint in B-12 is the cases-V0 version.
   - Submission reason: COLLECTION-DIFFERS (rank 2).
   - Highest rank present: 2, so **incompatible**.
   - The reasons list keeps INVALID-CASE, so the malformed case is still visible.

## 15. Claims by evidence class

| Claim | Evidence class | Label | Evidence |
|---|---|---|---|
| The engine entry points, errors and outputs behave as §3 states | E2 (read) | [code] | §3 citations |
| The projection (§5.6) reproduces real engine output for the four probed documents | E2 | [code] | A2, §16 |
| The execution fingerprint excludes all non-execution inputs | contract | [contract] | §5.9; A3, K6 |
| The hand reports follow from §7's rules | contract | [contract] | A4 (12/12), K1–K5 |
| The measures on the AV-A3 chronology are 11/17, 12/17, 1/1, 3/3 | contract | [contract] | §9.3; A5, K7, K8 |
| Two comparator implementations would give byte-identical reports | contract | [proposed] | One reference implementation agrees with the hand reports; a second, independent implementation is AV-B7's |
| Node 22 and 24 agreement | — | [unknown] | Not run; Node 20 only |
| Author usability or clinical correctness | E5–E7 | — | Not claimed |

## 16. Observed results and deviations

`python3 -B artifacts/AV-A4/check-a4.py` was run after the expectations commit, on Node v20.20.0 and Python 3. Output: `check-a4: 11/11 as predicted`.

| Check | Predicted (expectations.md §5) | Observed |
|---|---|---|
| A1 build | 27 inputs as intended; files equal | 27; exit 0 |
| A2 engine projection | equal for AR-S, AR-M, AR-V, AR-H | equal for all four, including `visit-malformed`'s error class `RawExecutionConfigurationError` and AR-H's diagnostic location `/nodes/1/contract/establishes/hole` |
| A2 control (added after the expectations commit) | — | A changed cause is seen as a difference |
| A3 execution identity | 5 equal; unchanged after the 3 changes | as predicted |
| A4 reference comparison | 12/12 byte-equal | 12/12 |
| A5 measures | 11/17, 12/17, 1/1, 3/3 | as predicted |
| A6 faults | 8/8 as intended | 8/8 under the corrected criteria below |

**Deviations. The predictions were not edited.**
- **D1 (K7, K8).** I predicted "m1 changes, nothing else". Observed: m1 changed as predicted (K7 12/17, K8 11/16), and m2 changed as well (K7 15/17, K8 12/16). Both faults change the rule that measures 1 and 2 share, so m2 had to move with m1. My prediction was incomplete. The checker's criterion was changed after observing this: it now requires the predicted m1 and prints every other change. The first run printed `FAIL` for both. That is recorded here, and the first-run output appears in the commit body.
- **D2 (K6).** Predicted failure: the "unchanged" property. It also made the "recorded fingerprints equal" check false. I had anticipated this while writing the checker, but it was not in the prediction table. The intended failure did occur.
- **D3 (scope of A2).** A2 compares classes, outputs and compile records, but not executor reason codes such as `CASE-INPUT-INCOMPLETE`. The probe uses the existing runner, and the runner does not produce those codes. They are specified in §5.2, not observed.

## 17. Acceptance accounting

| Case / requirement | Expected | Evidence | Status |
|---|---|---|---|
| AVC-P04 | Six worked examples (pass, mismatch, failed execution, invalid submission, incomplete expectation, unsupported comparison) with input fingerprints and report lines | §14; expectations.md §§2–3; R-01 to R-06; A4 | pass (specification evidence; EX-03's actual document is constructed, as a defect cannot be produced on demand) |
| AVC-C32 | Four separate measures, fixed denominator, worked example where a revised expectation passes and measure 1 does not improve | §9; expectations.md §4; A5, K7, K8 | pass |
| R-TEST-2, R-IND-1 (contract part) | No expectation input to the executor | §5.1, §5.9, A3 | specified; tested by AV-B6 |
| R-TEST-3, R-TEST-7 | Versioned, deterministic, no implicit normalization | §7, §11 | specified; Node 22/24 not run |
| R-TEST-4, R-TEST-5 | Omitted expectations and missing Recommendation expectations are never passed | §7.4, EX-05 | specified, with example |
| R-TEST-6 | Five classes kept distinct | §7.3, §8 | specified; see J1 |
| R-IND-4 | `generated-from-actual` refused | EX-08 | specified, with example |
| Expected behavior: "two implementations would produce byte-identical reports" | — | One reference implementation agrees (A4) | partial: the second implementation is AV-B7's |

## 18. Controls and faults

| Control or fault | Expected observation | Observed | Reverted and re-passed? |
|---|---|---|---|
| A2 control: changed cause | difference seen | seen | n/a (in-memory copy) |
| K1 NO-EXPECTATION does not block | only R-05 differs | only R-05 | yes: the final run is 11/11 with FAULT=None |
| K2 missing-output dropped | only R-04 | only R-04 | yes |
| K3 rank 2 and 3 swapped | only R-12 | only R-12 | yes |
| K4 generated-from-actual accepted | only R-08 | only R-08 | yes |
| K5 holed preview not incomplete | R-10, R-11 | R-10, R-11 | yes |
| K6 predictions in the execution fingerprint | the "unchanged" property fails | fails (plus D2) | yes |
| K7 measure 1 uses revisions | m1 12/17 | 12/17 (plus m2, D1) | yes |
| K8 unsupported leaves the denominator | m1 11/16 | 11/16 (plus m2, D1) | yes |
| Known gap | Sets-as-sequences would go undetected: every set in the examples has ≤1 element | not run | AV-B7 must add a multi-element set case |

Each fault is a global switch read by exactly one branch. Each one's effect is shown by the list of reports that differ, so its mutation demonstrably applied.

## 19. Verification

Run in the clone at the submission head. Tool versions: Node v20.20.0, Python 3 (standard library only).

| Command | Result |
|---|---|
| `python3 -B …/AV-A4/build-examples.py --check` | 27/27 as intended; files equal; exit 0 |
| `python3 -B …/AV-A4/check-a4.py` | 11/11 as predicted |
| `npm ci --offline --ignore-scripts --prefix libs/pathway-language` and `npm run build --prefix libs/pathway-language` | built (needed for A2); outputs are gitignored and not committed |
| `check-pack.py` | PASS (scope base 6a7be52, 295 changed paths) |
| `check-pack.py --base cf76f4acedc5f3e3c084b1ac5046265c22b097e4` | PASS (57 paths; outside AV-A4's own files they are DECISIONS.md, TRACKER.md and the five AV-A2b files merged from that slice's commits) |
| `check-pack.py --next` | REVIEW AV-A4; EXECUTE AV-B1a |
| `git diff --check`, `git diff --cached --check` | clean |
| PPL whitespace: the commands of `.github/scripts/ppl-whitespace.sh`, run with `git -C` on the staged tree (859 files). The script itself must run from the repository root, and this session cannot change into the clone | PASS |

Not run:
- Node 22 and 24, because they are not installed;
- any test suite, because no code changed;
- a second independent comparator, which belongs to AV-B7.

## 20. Judgments for the reviewer, owner questions, handoff

**Judgments for the reviewer:**
- **J1.** R-TEST-6 names five classes. The prompt names six verdicts. Unsupported comparison is kept distinct through its field class and reason code, inside the `incomplete` verdict. D8-D is the alternative.
- **J2.** OUTSIDE-SCOPE does not block `passed`.
- **J3.** Unexpected case-level outputs (`case:compile`, `case:execution`) do not block `passed`. Their values are still listed.
- **J4.** Precedence ranks 1–4 (§7.3).
- **J5.** A matched item in a rank 1–4 case is not a measure-1 match (§9.1).
- **J6.** Measure 3 scores revision items only, following SPEC's worked example. This corrected my pre-commit notes (expectations.md §4).
- **J7.** P4 adds `EXECUTION-INPUTS-DIFFER`, which is not in SPEC §6.8's table.

**Owner questions:**
- **Q1.** AV-A3 O1: a prediction change after the lock and before authorship.
- **Q2.** Measure 1 when the first execution failed for reasons outside the author's control (§9.2).
- **Q3.** D-AV-08 itself.

**Handoff.** AV-A4 is `in-review`. The next action is an independent review of AV-A4. Successor slices (AV-B6, AV-B7, AV-B9, AV-A5b, AV-A6, AV-D1) are not started.

## Repair 1

Date: 2026-12-22. Review: `c6298cdc` (changes-requested: F1–F3, O1–O2) of submission `7fc0ac80`. Executor: AV-A4 Repair 1 execution agent (Claude Code subagent session), not the reviewer.

| Commit | SHA |
|---|---|
| Pre-claim head (AV-A2b's repair claim, fast-forwarded from `c6298cdc`) | `63f6225c6eb3b599c09600dd13f1dc9b18758810` |
| Claim (TRACKER `changes-requested → in-progress`) | `c811332c3bd0d0c8137c785a3d9b0294c1097456` |
| Expectations: `repair-1/expectations.md`, `repair-1/expected.json`, `repair-1/build-r1.py`, `repair-1/examples/` (committed before any repaired check, probe, inventory or accounting existed) | `28e2381b60ddffcf96474ad02d05869f82e27b29` |
| Merge of concurrent AV-A2b commits (normal merge; TRACKER lines from both sides kept) | `202d71d51a548c5d01b143418c209a945b508e03` |
| Submission | the commit that adds this section (its SHA is in the TRACKER history line's commit and the hand-off) |

Everything above `## Repair 1` is the original submission and is kept as written, including §16's observations and the original faults K1–K8. Where this section changes a rule, this section governs. The superseded passages are listed in §R10.

**Owner decisions recorded here (approved by the owner on 2026-12-22 and passed to this repair in its task; scope exactly as below, nothing wider):**
- **Q1.** A prediction changed after the lock and before program authoring begins is a category B revision. The original locked prediction, the original baseline denominator and the original score are preserved. The revision is recorded separately with its chronology. A revised prediction is never promoted to the original baseline.
- **Q2.** When the first execution fails for reasons outside the author's control, the affected measure is not-evaluated. The failed execution and all its evidence are preserved. A documented retry is permitted, and the original attempt is distinguished from later attempts. Selective retries cannot improve the recorded original result. An engine defect, infrastructure failure or host limit is never attributed to the author. A successful retry never silently replaces the original execution.

These rulings answer the two open questions of D-AV-08 (§20 Q1, Q2). D-AV-08 itself stays `proposed`. Q3 (D-AV-08 as a whole) is unchanged.

### R1. Reproductions before any change

All on Node v20.20.0 and Python 3.12.3, against the submitted files at the pre-claim head. Scripts and their recorded outputs are in `AV-A4/repair-1/repro/`.

| Finding | Reproduction | Observed before | File |
|---|---|---|---|
| F1 | `probe-keys.cjs`: program-2 over cases-M; prints the members of each engine output object at the point §5.6 projects it | Recommendation `r.walking-leaflet` has 14 members: `identity, action, applicability, indicationLocal, indication, prerequisites, exclusions, baseEligibility, unresolvedComponents, selection, safety, disposition, reviewRequirement, finalization`. §5.6 lists 7. The other 7 (`applicability`, `indicationLocal`, `indication`, `prerequisites`, `exclusions`, `baseEligibility`, `selection`) are in neither column, so a literal §5.6 executor marks every case with a Recommendation `engine-defect` | `F1-keys-before.txt` |
| F2 | `f2.py`: B-01, P-01, AR-S with `packageId` null, `compile` and `cases` `[]`, `run` refused `ENGINE-IDENTITY-MISMATCH` (the reviewer's counterexample); and a normal-only EX-10 (preview record and case removed, `packageId` null) | Both: every case `incompatible` `[PROGRAM-STALE]`. The refusal reason is lost, and an executor that never compiled is reported as a stale program | `F2-before.txt` |
| F3 | `f3.py`: applies each row of §9.1 literally to R-03 and R-11 | R-03 `missing/*` (4 items) meet both `failed` and `not-evaluated`; R-11 `unfinished-rule-normal/f.demo` meets both `not-evaluated` and `invalid`. Counting is therefore order-dependent | `F3-before.txt` |

After the repair (same scripts, repaired `check-a4.py`; `f3-after.py` uses the repaired accounting):
- **F2**: the counterexample is `failed-execution [ENGINE-IDENTITY-MISMATCH]` for both cases (`F2-after.txt`). The ad-hoc normal-only variant now reports the unfinished normal case `incomplete [AUTHORING-INCOMPLETE]` and the removed but still bound preview case `MISSING-CASE-RESULT`. Neither is reported as stale. The proper normal-only EX-10 is ID-03 (§R3), built from B-10n/P-10n/AR-Hn.
- **F3**: every R-03 and R-11 item has exactly one primary outcome: R-03 4 `match` and 4 `not-evaluated (external)`, status `partial`, no score; R-11 `unfinished-rule-normal/f.demo` `invalid (author)` and 8 `match`, `8/9` (`F3-after.txt`).

### R2. F1: the output inventory

**Rule.** The executor validates every engine result against a committed inventory before it projects anything. The inventory replaces the two columns of §5.6. The projection itself (§5.6 "Projected value") is unchanged.

**How the inventory is made.** `repair-1/inventory-build.cjs` derives every position of the engine's result types from the TypeScript sources, using the TypeScript compiler bundled with `libs/pathway-language` (5.9.3). It reads types only and runs no engine code. A hand-written rule file, `repair-1/inventory-rules.json` (71 rules, each with a reason), gives each position exactly one class: the longest whole-segment path prefix among the rules whose root matches. The result is `repair-1/output-inventory.json`. Every position must get exactly one class, and every rule must be used (`ruleErrors: []`).
- **Roots.**
  - `execution_normal` (RawExecutionResult, both scopes) and `execution_preview` (RawPreviewResult: one-query Incomplete/Complete and multi-query).
  - `need` (QueryNeedResult) and `compile_normal` / `compile_preview`.
  - One root per declaration kind and mode for `outputs/*`, `output_{normal,preview}_{predicate,finding,query,recommendation}`.
- **Per-kind preview unions.** They are written by hand. The type checker proves both directions of assignability against the engine's own `RawProgramOutput` and `RawPreviewOutput`, with 0 diagnostics (G2). The negative control G9 drops the preview Finding member and gets 1 diagnostic.
- **Shapes.**
  - Object variants are `{required, optional}`.
  - Literal sets.
  - Template literals become patterns, e.g. ``FieldAbsent:${string}``.
  - Tuples and lists.
  - `JsonValue` becomes `json`.
  - `/package` is `opaque`. It is the compiled package object, passed back as execution input and never serialized.

**Classes.**

| Class | Meaning | Examples |
|---|---|---|
| `compared` | Projected into the actual result and compared (§7) | Finding `status`, `urgency`; predicate `decision`/`marker`; query `evidence` status/value/causes; Need `kind`, `unresolvedBindings`; Recommendation `disposition`, `unresolvedComponents`; compile `outcome`, diagnostic `code` |
| `retained` | Kept verbatim in the engine record (§5.10), never compared | evidence-ID lists, provenance, traces, identities, the Recommendation's component decisions, compile diagnostics and dependency edges |
| `excluded` | Intentionally not scored, not projected | discriminators (`outcome`, `mode`, `scope`, `queryAuthoring`), version tags (`experimental`), display (`findingAttributes`, `action`, diagnostic `message`, `inspectable`), query `origin` |
| `capability` | A fixed value that states an unsupported or unimplemented capability; a new value fails the literal check | Recommendation `selection`, `safety`, `reviewRequirement`, `finalization`; `notRun`; preview `publication`, `remainingScope`, `snapshotStatements`, `stagesRun`; Need `notImplemented` |
| `delegated` | `/outputs`, `/outputs/*`: each output is checked against the root of its declaration's kind in the case's mode | — |
| `opaque` | Not inspected | compile `/package` |
| *(unknown)* | Not in the inventory: an **engine defect** | — |

**The Recommendation, completely (review F1).**

| Member | Class | Reason |
|---|---|---|
| `disposition`, `unresolvedComponents` | compared | The AV-A3 expectation vocabulary for a Recommendation |
| `applicability`, `indicationLocal`, `indication`, `prerequisites`, `exclusions`, `baseEligibility` | retained | Component decisions behind the disposition; not in AV-A3's vocabulary, so not a target. Kept in the engine record for the author's view |
| `selection`, `safety`, `reviewRequirement`, `finalization` | capability | Fixed values stating unsupported selection, safety, review and finalization |
| `identity` | retained | Declaration identity, never a proposal identity |
| `action` | excluded | Display text and citations |

The same holds in preview mode. Comparing any retained member would need a new AV-A3 expectation vocabulary and a new policy version.

**Inventory by root** (classes of all 2220 positions, from `output-inventory.json`):

| Root | Positions | compared | retained | excluded | capability | delegated | opaque |
|---|---|---|---|---|---|---|---|
| `compile_normal` | 16 | 2 | 10 | 3 | 0 | 0 | 1 |
| `compile_preview` | 16 | 2 | 10 | 3 | 0 | 0 | 1 |
| `execution_normal` | 527 | 0 | 513 | 10 | 2 | 2 | 0 |
| `execution_preview` | 968 | 0 | 946 | 13 | 7 | 2 | 0 |
| `need` | 270 | 3 | 264 | 1 | 2 | 0 | 0 |
| `output_normal_finding` | 23 | 9 | 14 | 0 | 0 | 0 | 0 |
| `output_normal_predicate` | 19 | 5 | 14 | 0 | 0 | 0 | 0 |
| `output_normal_query` | 31 | 6 | 24 | 1 | 0 | 0 | 0 |
| `output_normal_recommendation` | 121 | 8 | 102 | 5 | 6 | 0 | 0 |
| `output_preview_finding` | 26 | 12 | 14 | 0 | 0 | 0 | 0 |
| `output_preview_predicate` | 22 | 8 | 14 | 0 | 0 | 0 | 0 |
| `output_preview_query` | 36 | 9 | 24 | 1 | 2 | 0 | 0 |
| `output_preview_recommendation` | 145 | 11 | 120 | 5 | 9 | 0 | 0 |

**Validation before projection.** The validator walks the raw result, which is kept unchanged; the projection is a separate value.
- Every object must match one variant of its position exactly: required members present, nothing outside required ∪ optional. Unknown members are ignored when matching a variant and reported separately.
- Arrays must match a list or tuple shape. Leaves must match a type, literal or pattern.
- Violation codes, with RFC 6901 paths from the root of the result checked:
  - `UNKNOWN-ENGINE-MEMBER:<path>`;
  - `SHAPE-MISMATCH:<path>` (known members, no variant fits);
  - `VALUE-NOT-IN-INVENTORY:<path>`.
- Need results are reported under `/needs/<query>`.
- Any violation makes the case `engine-defect`, with the violation codes as its reasons (they belong to rank 4 through `ENGINE-DEFECT`), and no output of that case is projected.
- Unknown-member detection is not weakened: a member unknown at its position is a defect even when the same name is known elsewhere.

**Evidence (checks G1–G9, all as predicted).**
- **G1**: the inventory regenerates byte-equal.
- **G2/G9**: 0 diagnostics; the control has 1.
- **G3**: 2220 positions, one class each; the 18 predicted Recommendation classes hold.
- **G4**: real engine output, 0 violations. The corpus:
  - AR-S, AR-M, AR-V, AR-H and AR-Hn;
  - 16 `programs/examples` (normal and preview from their raw input, plus queryNeed for every query);
  - `try/gerd` synthetic (normal) and source-preview (preview) over 9 scenarios.

  That is 45 runs, 44 results, 214 outputs including 2 normal Recommendations, and 28 Need results. 1 engine configuration error was counted, not treated as a violation.
- **G5**: for every validated output, the projection holds exactly the `compared` leaves (0 differences).
- **G6**: the projection equals the hand-written AR-S, AR-M, AR-V, AR-H and AR-Hn.
- **G7**: eleven injections at different depths, each detected at exactly the predicted path, with an unmutated control giving no violation:

| Injection | Result mutated | Observed |
|---|---|---|
| INJ-01 | AR-M execution, top level | `UNKNOWN-ENGINE-MEMBER:/extra` |
| INJ-02 | Recommendation output | `UNKNOWN-ENGINE-MEMBER:/outputs/r.walking-leaflet/extra` |
| INJ-03 | Recommendation `disposition` | `UNKNOWN-ENGINE-MEMBER:/outputs/r.walking-leaflet/disposition/extra` |
| INJ-04 | Recommendation component decision | `UNKNOWN-ENGINE-MEMBER:/outputs/r.walking-leaflet/applicability/decision/extra` |
| INJ-05 | Query evidence result | `UNKNOWN-ENGINE-MEMBER:/queryEvidenceResults/0/extra` |
| INJ-06 | Need result | `UNKNOWN-ENGINE-MEMBER:/need/extra` |
| INJ-07 | AR-H preview marker | `UNKNOWN-ENGINE-MEMBER:/markers/0/extra` |
| INJ-08 | Preview Finding marker | `UNKNOWN-ENGINE-MEMBER:/outputs/f.both/status/marker/extra` |
| INJ-09 | `finalization` = `"Finalized"` | `VALUE-NOT-IN-INVENTORY:/outputs/r.walking-leaflet/finalization` |
| INJ-10 | `selection` deleted | `SHAPE-MISMATCH:/outputs/r.walking-leaflet` |
| INJ-11 | Compile diagnostic | `UNKNOWN-ENGINE-MEMBER:/diagnostics/0/extra` |

**G8 coverage (information, not pass/fail).** 1193 of 2220 positions were observed in the corpus. Unobserved, by root:
- `execution_preview` 504; `execution_normal` 195; `need` 99;
- `output_preview_recommendation` 145 (no preview Recommendation exists in any committed program); `output_normal_recommendation` 59;
- 24 elsewhere.

Unobserved positions are still checked whenever they occur, because the inventory comes from the types, not from observation. The preview Recommendation shape is therefore validated from types and the assignability proof only.

### R3. F2: identities, refusals and failed runs

**What each identity is, when it exists and when it can be trusted.**

| Identity | Where | Available | Trustworthy for |
|---|---|---|---|
| Submitted program bytes and `program.fingerprint` (`ppl-av-program-bytes/1`) | executor input; binding `program.fingerprint`; `execution.program.fingerprint` | Always, including refused runs (the caller holds the bytes) | Whether these are the bound bytes. Compared first and alone |
| Authored package ID (`package.id` in the JSON source) | binding `program.packageId` (AV-A3 P2 `check_binding`); `execution.program.authoredPackageId` (new) | When the bytes parse as JSON with a string `package.id`; otherwise null | Only when the bytes are the bound bytes |
| Compiled package ID | `compile[].packageId` (new) | Only when that mode produced a package (`Compiled`, `PreviewPackage`); null otherwise, including refused runs | Only when the bytes are the bound bytes; null is "not compiled", never "different" |
| Configuration | binding `configuration`; `execution.configuration` | Always | Configuration identity |
| Engine identity and compatibility | configuration `compiler`/`evaluator` pins, checked at E2 | Always; a mismatch refuses the run before compiling | A refusal is external (rank 4), not a stale program |
| Lowered program | `execution.program.lowered` | Never in v1: null until AV-B10 (§R8) | — |

**Format `ppl-av-actual-results/2`** (replaces §5.7's `program` member; everything else as `/1`):

```
"program": { "format", "fingerprint", "lowered": null, "authoredPackageId": string | null }
"compile": [ { "mode", "outcome", "diagnostics", "declarations", "holes", "packageId": string | null } ]
```

- `/1` documents are read through a fixed upgrade: `authoredPackageId := program.packageId`; `compile[i].packageId := program.packageId` when that record's outcome is `Compiled` or `PreviewPackage`, otherwise null.
- `/1` cannot distinguish an authored ID from a compiled one. The upgrade is exact for every committed `/1` document, because each was produced from one JSON source whose `package.id` is the compiled ID.
- C2′ adds two structural rules: `lowered` must be null, and a compile record has a non-null `packageId` exactly when it produced a package. A violation gives `ACTUAL-RESULTS-INVALID` (rank 4).

**Repaired C4 and C4′ (one step; every reason kept; replaces §6.2 C4, C4′).**

| Check | Condition | Reason | Rank |
|---|---|---|---|
| C4a | Binding program fingerprint ≠ `execution.program.fingerprint` | `PROGRAM-STALE` | 2 |
| C4b | Only if C4a holds: `authoredPackageId` non-null and ≠ binding `packageId` | `BINDING-PACKAGE-MISMATCH` (the binding contradicts its own bytes) | 1 |
| C4c | Only if C4a holds: a non-null compiled `packageId` ≠ `authoredPackageId` (or ≠ binding `packageId` when the authored ID is null) | `COMPILED-PACKAGE-CONFLICT` (the engine compiled a different package from the bound bytes) | 4 |
| C4d | Binding configuration ≠ `execution.configuration` | `CONFIGURATION-STALE` | 2 |
| C4e | `run.status = refused`: its reasons, one-to-one | `CONFIGURATION-INVALID`, `CASES-INVALID`, `LIMIT-MAX-CASES` (rank 3); `ENGINE-IDENTITY-MISMATCH`, `PROGRAM-FORMAT-UNSUPPORTED` (rank 4) | 3 / 4 |

- **Null is never compared.** A missing package identity is "not compiled", never "stale".
- **All reasons are reported.** If any C4 reason exists, every bound case gets all of them, with its items `not-compared` and `class` null. The verdict is the highest rank present (§7.3 order unchanged).

**Failed runs** (`run.status = failed`, reasons `LIMIT-TOTAL-TIME` or `EXECUTOR-TERMINATED`, rank 4):
- Cases with a completed record are compared normally.
- A bound case whose record has class `not-run`, or which has no record, gets `NOT-RUN` plus the run's reasons, with its items `not-evaluated`.
- `MISSING-CASE-RESULT` remains for completed runs only.

**Absent compile records.** A case whose mode has no compile record has no compile value: no `case:compile` CASE-LEVEL-IMPLIED entry is written, and `AUTHORING-INCOMPLETE` is not inferred. This is the reviewer's counterexample shape, in which nothing compiled.

**§7.3 rank table, repaired.** Additions in bold; nothing removed or moved.

| Rank | Verdict | Reason codes |
|---|---|---|
| 1 | `invalid-submission` | `GENERATED-FROM-ACTUAL`, `PREDICTIONS-INVALID`, `BINDING-INVALID`, `MAPPING-DUPLICATE`, `MAPPING-AMBIGUOUS`, `PREDICTION-ALTERED`, **`BINDING-PACKAGE-MISMATCH`** |
| 2 | `incompatible` | `PROGRAM-STALE`, `CONFIGURATION-STALE`, `SOURCE-STALE`, `CASE-STALE`, `CASE-UNBOUND`, `COLLECTION-DIFFERS`, `ACTUAL-FORMAT-UNKNOWN` |
| 3 | `invalid-submission` | `INVALID-CASE`, `CONFIGURATION-ERROR`, `RESPONSE-NOT-RECORDED`, `PROGRAM-REFUSED`, `CASES-INVALID`, `CONFIGURATION-INVALID`, **`LIMIT-MAX-CASES`** |
| 4 | `failed-execution` | `ENGINE-DEFECT`, `LIMIT-EXCEEDED`, `NOT-RUN`, `MISSING-CASE-RESULT`, `ACTUAL-RESULTS-INVALID`, `ENGINE-IDENTITY-MISMATCH`, **`COMPILED-PACKAGE-CONFLICT`, `PROGRAM-FORMAT-UNSUPPORTED`, `LIMIT-TOTAL-TIME`, `EXECUTOR-TERMINATED`** |
| 5–7 | unchanged | unchanged |

**Contrasting cases** (constructed in memory by `check-a4-r1.py`; every one matched its committed prediction, H2):

| ID | Situation | Submission verdict [reasons] | Items |
|---|---|---|---|
| ID-01 | Completed run, nothing compiled, every case `invalid-case` | invalid-submission [INVALID-CASE] | not-evaluated |
| ID-02a | **Reviewer counterexample**: `/1`, `packageId` null, `compile` and `cases` `[]`, refused ENGINE-IDENTITY-MISMATCH | failed-execution [ENGINE-IDENTITY-MISMATCH] | not-compared |
| ID-02b | Same, `/2`, authored ID present | failed-execution [ENGINE-IDENTITY-MISMATCH] | not-compared |
| ID-03 | **Normal-only EX-10**: expected compile failure (B-10n, P-10n, AR-Hn) | incomplete [AUTHORING-INCOMPLETE] | case:compile matched |
| ID-04 | Normal-only EX-11: unexpected compile failure | invalid-submission [AUTHORING-INCOMPLETE, PROGRAM-REFUSED] | f.demo not-evaluated |
| ID-05 | EX-10 as `/2` | incomplete [AUTHORING-INCOMPLETE], as R-10 | matched |
| ID-06 | Preview also fails (TYPE_MISMATCH, no holes) | invalid-submission [AUTHORING-INCOMPLETE, MISMATCHED, PROGRAM-REFUSED] (normal case incomplete; preview case invalid-submission [MISMATCHED, PROGRAM-REFUSED]) | case:compile mismatched; 7 not-evaluated |
| ID-07 | Stale bytes (B-07) | incompatible [PROGRAM-STALE], as R-07 | not-compared |
| ID-08 | Compiled package ID differs from the authored one | failed-execution [COMPILED-PACKAGE-CONFLICT] | not-compared |
| ID-08b | Binding package ID differs from the authored one | invalid-submission [BINDING-PACKAGE-MISMATCH] | not-compared |
| ID-09 | Configuration differs | incompatible [CONFIGURATION-STALE] | not-compared |
| ID-10 | Failed run, LIMIT-TOTAL-TIME; `missing` not run | failed-execution [LIMIT-TOTAL-TIME, NOT-RUN]; `established` passed | 4 matched, 4 not-evaluated |
| ID-10b | Refused, LIMIT-MAX-CASES | invalid-submission [LIMIT-MAX-CASES] | not-compared |
| ID-10c | Failed, EXECUTOR-TERMINATED, no case records | failed-execution [EXECUTOR-TERMINATED, NOT-RUN] | not-evaluated |
| ID-11 | Stale bytes **and** refused ENGINE-IDENTITY-MISMATCH | incompatible [ENGINE-IDENTITY-MISMATCH, PROGRAM-STALE]: both kept, the verdict follows rank | not-compared |

Precedence is deterministic because reasons are a set, sorted by UTF-16 code units, and the verdict depends only on the highest rank present (J3 proves this for accounting). The 12 original reports are byte-identical under the repaired comparator (R0), and K1–K8 still behave as recorded in §16 (`check-a4.py`: 11/11).

### R4. Normal-only inputs

`repair-1/build-r1.py` assembles them from AV-A3 documents. They are checked with AV-A3's checker, and `--check` gives 5/5 valid with files equal.
- `cases-Hn.json`: `unfinished-rule-normal` only.
- `P-10n.json`: `case:compile` CompileFailure expected.
- `P-11n.json`: an `f.demo` item.
- `B-10n.json` and `B-11n.json`: schematic-preview, worked configuration (normal only).
- `AR-Hn.json`: hand-written `/2`. Its projection equals the engine's (G6-AR-Hn).

### R5. F3: deterministic accounting (replaces §9.1; amends §9.2)

**One primary outcome per baseline item.** For each baseline item `(baseline fingerprint, caseId, targetId)` in the measured run, the primary outcome is the **first** applicable row:

| # | Primary | Applies when | Attribution | Counts in numerator |
|---|---|---|---|---|
| 1 | `case-withdrawn` | The item's case was withdrawn from C before the measured run | process | no |
| 2 | `case-revised` | The item's case fingerprint changed (SPEC §6.9) before the measured run | process | no |
| 3 | `invalid` | The case has a rank 1 or rank 3 reason | author | no |
| 4 | `incompatible` | The case has a rank 2 reason | process | no |
| 5 | `unsupported` | Item status `unsupported` | capability | no |
| 6 | `missing-target` | Item status `missing-target` | author | no |
| 7 | `not-evaluated` | Item status `not-evaluated` or `not-compared` and the case has a rank 4 reason (outside the author's control) | **external** | no |
| 8 | `missing-output` | Item status `missing-output` | author | no |
| 9 | `mismatch` | Item status `mismatched` | author | no |
| 10 | `match` | Item status `matched` | none | **yes** |

- A not-evaluated item without any rank 1–4 reason cannot occur: the reference raises it as a defect.
- Reasons that belong to no case but decide validity or compatibility (ranks 1–2, e.g. `COLLECTION-DIFFERS`) apply to every item.
- Each item also keeps:
  - `itemStatus` (the report's status);
  - `caseReasons` (every case reason, sorted);
  - `annotations`: events after the measured run, such as a later case withdrawal or a revised-track withdrawal. These never change the primary.

**Overlaps resolved.** In each pair the first applies:
- withdrawn or revised versus everything else;
- invalid versus not-evaluated (R-11's unexpected compile failure is the author's);
- incompatible versus not-evaluated (ID-11: stale bytes outrank an engine refusal, as in §7.3);
- external failure versus mismatch: a not-evaluated item is never a mismatch;
- a matched item in a case that also has `MISMATCHED` or `AUTHORING-INCOMPLETE` stays `match` (rank 5–6 reasons do not decide items).

The submitted §9.1 row "matched in a rank 1–4 case does not count" survives as rows 3, 4 and 7.

**Measure record** (every measure, including retry views and measure 3):
- `denominator`: fixed by the baseline. Every baseline item is counted, whatever happened.
- `counts`: all ten primaries, zeros included. They sum to the denominator.
- `numerator`: `counts.match`, or null when the baseline's independence is not `verified`.
- `status`:
  - `complete`: no item is not-evaluated;
  - `partial`: some are;
  - `not-evaluated`: all are;
  - `empty`: denominator 0.
- `score`: `"n/d"` only when the status is `complete` and the numerator is not null; otherwise null. **No score is computable** for `partial`, `not-evaluated`, `empty`, or unverified independence.
- `claimed`: true for measures 1 and 2 when independence is verified; false for measure 3.

**Owner decision Q2: failed first execution, documented retry.**
- Measure 1 is still the first execution of the first bound program (fixation, §9.2). Its items affected by an external failure are `not-evaluated` (external). Its status is then `partial` or `not-evaluated` and it has no score.
- The failed attempt, its actual results and its report are preserved unchanged.
- A retry is a separate attempt record `{id, report, execution fingerprint, retryOf}`. It is admissible only if:
  - the original has at least one `not-evaluated` item (otherwise `RETRY-NOT-PERMITTED`); and
  - its execution fingerprint equals the original's (otherwise `RETRY-INPUTS-DIFFER`): same bytes, configuration, cases and engine pins.
- An admissible retry produces a separate **retry view**. Only the original's `not-evaluated` items are filled, each from the first admissible retry that evaluated it.
- Items the original evaluated keep their original outcome in the retry view. A retry that disagrees with them is listed in `inconsistent`, never adopted.
- The original record never changes (J4). A selective retry therefore cannot improve anything the original did evaluate, and cannot replace the original. Attribution stays external.

**Owner decision Q1: change after the lock and before authorship.**
- Revision category is decided by time:
  - before the lock: a draft, not a revision;
  - at or after the lock and before Q₀: **B**, chronology `after-lock-before-authorship`;
  - at or after Q₀ and before X₀: **B**, `after-authorship-before-execution`;
  - at or after X₀: **C**, `after-execution`.
- Category B items are in the revised track and measure 3 only. The baseline denominator, the original item and its measure-1 outcome are unchanged (J5).

**Worked accounting** (all observed equal to `expected.json`, J1):

| AC | Situation | Result |
|---|---|---|
| AC-1 | R-03 (engine defect in `missing`) | 4 match, 4 not-evaluated (external, ENGINE-DEFECT); `partial`; numerator 4; score null |
| AC-2 | AC-1 plus a documented retry a2 = R-01, same execution fingerprint `60136a6b…` | Original unchanged (as AC-1). Retry view 8 match, `complete`, `8/8` |
| AC-2b | As AC-2, but the original's `established/f.demo` mismatched | Original 3 match, 1 mismatch, 4 not-evaluated. Retry view `7/8`: the original mismatch is kept (listed `inconsistent`), not replaced by the retry's match |
| AC-2c | Retry with AR-M's execution fingerprint | Refused `RETRY-INPUTS-DIFFER`; original as AC-1 |
| AC-2d | Original R-01 complete; a retry anyway | Refused `RETRY-NOT-PERMITTED`; `8/8` |
| AC-3 | R-11 (unfinished rule, normal) | `unfinished-rule-normal/f.demo` invalid (author; [AUTHORING-INCOMPLETE, PROGRAM-REFUSED]); 8 match; `8/9` |
| AC-4 | SPEC §6.10 k1/k2 with P3 made after the lock and before Q₀ (P3q) | P3q category B, `after-lock-before-authorship`. Measure 1 `1/2` (k1 mismatch, k2 match); measure 3 `1/1` |
| AC-5 | AV-A3 worked chronology | m1 `11/17` (11 match, 4 mismatch, 1 missing-target, 1 unsupported); m2 `12/17`; m3 run 1 `1/1`; run 2 `3/3`, with `all-met/repeat-reading-check` listed as withdrawn |
| AC-6 | AC-5 with case `rash-other-visit` withdrawn after run 1 and before run 2 | m1 unchanged `11/17`, with annotations `case-withdrawn-after-measured-run` and `expectation-withdrawn-in-revised-track:veltry-rev-3`. m2 `12/17` with 1 `case-withdrawn` (denominator unchanged). m3 run 2 `2/3` |
| AC-7 | ID-10 (partial run, LIMIT-TOTAL-TIME) | 4 match, 4 not-evaluated [LIMIT-TOTAL-TIME, NOT-RUN]; `partial`; score null |
| AC-8 | ID-02a (refused, ENGINE-IDENTITY-MISMATCH) | 8 not-evaluated (external); status `not-evaluated`; numerator 0; **no score** |
| AC-9 | ID-11 (stale and refused) | 8 incompatible (process); `complete`; `0/8` |

**Properties shown:**
- **J2**: order invariance for items, cases and items within cases, under reversal and rotation; 6/6.
- **J3**: order invariance for reasons; 3/3.
- **J4**: a retry cannot change the original; 2/2.
- **J5**: a revision cannot change measures 1–2; 2/2.
- **J6**: every baseline key is counted exactly once, and the item count equals the denominator; 21/21 measures.
- **J7**: totals reconcile and the numerator equals the match count; 21/21.
- **J8**: every externally unevaluated item is `not-evaluated`/`external`; 28/28.

**The seven situations the task names:**

| Situation | Primary outcome of each affected item | Status and score |
|---|---|---|
| R-03 missing | not-evaluated, external (ENGINE-DEFECT) | partial; none |
| R-11 unfinished-rule-normal | invalid, author (PROGRAM-REFUSED) | complete; 8/9 |
| Change after lock, before authorship | Original item unchanged; revision is category B, measure 3 only | as without it (AC-4) |
| Change after execution | Original item unchanged; revision is category C, measure 3 only | as without it (AC-5: c1, c2) |
| Withdrawn prediction (revised track) | Original item unchanged, with an annotation; the revision item is listed as withdrawn and not scored in measure 3 | AC-5/AC-6 |
| External failure, then retry | Original not-evaluated (external); retry view fills only those items | original partial, no score; retry view separate (AC-2) |
| Partial run | Completed cases scored; the rest not-evaluated, external | partial; none (AC-7) |

### R6. SPEC amendment (written, not applied; routed)

Owner decision Q1 changes SPEC §6.10's category B row. Normative SPEC text is outside this slice's authorization, so the exact amendment is given here for a separate procedure: AV-PLAN reopening or a planning repair under EXECUTE §7.1 state G, by the reviewer or owner. SPEC.md is not changed by this repair.

> SPEC §6.10, category table, row B. Replace "Created or changed at or after Q₀ and before X₀" with: "Created or changed after the baseline lock and before X₀, including before Q₀ (owner decision Q1, 2026-12-22). The baseline item it changes keeps its original value, denominator and score; the revision is recorded with its chronology (`after-lock-before-authorship` or `after-authorship-before-execution`) and is never promoted to the baseline."
>
> SPEC §6.10, Measures, add after "Measure 1 …": "If the first execution of the first bound program fails, in whole or in part, for a reason outside the author's control (engine defect, infrastructure failure, host limit), the affected items are `not-evaluated` and attributed to no one, and measure 1 has no score. The failed execution is preserved. A documented retry with identical execution inputs may be recorded as a separate attempt; it fills only the not-evaluated items in a separate view, never changes the original record, and never counts as the original result (owner decision Q2, 2026-12-22)."

The row text "Post-authorship, pre-execution revision (category B)" in SPEC's lifecycle table (line 207) would need the same widening.

### R7. O2: exit tables

The try-ppl runner's exit codes (§3 F1: 0, 1, 2, 3, 70) are not redefined. The commands below are the AV-B6, AV-B7 and AV-B9 command-line forms; their codes are disjoint from the runner's except 0 and 70.

**Comparison and submission commands (AV-B7 report, AV-B9 pipeline).** The exit code is a function of the submission verdict only, and the submission verdict follows §7.3's precedence over all case reasons. A mixed submission therefore exits by its strongest reason: one passed case and one failed-execution case exit 12; ID-06 (incomplete and invalid-submission cases) exits 13.

| Verdict | Exit |
|---|---|
| passed | 0 |
| mismatch | 10 |
| incomplete | 11 |
| failed-execution | 12 |
| invalid-submission | 13 |
| incompatible | 14 |
| usage error (no report) | 64 |
| internal error (no report) | 70 |

The human summary line is `verdict: <verdict> (exit <n>)`. It must agree with the report, and O2-3 parses it back for all 12 reports. Observed for R-01…R-12: 0, 10, 12, 13, 11, 11, 14, 13, 13, 11, 13, 14.

**Executor command (AV-B6).** The first matching row decides the exit:

| # | Condition | Exit | Document |
|---|---|---|---|
| 1 | Usage error, or a fifth input (`EXECUTOR-INPUT-UNKNOWN`) | 64 | none |
| 2 | Internal error before a document exists | 70 | none |
| 3 | Run refused for an input reason (`CONFIGURATION-INVALID`, `CASES-INVALID`, `LIMIT-MAX-CASES`) | 23 | yes |
| 4 | Run refused or failed for an external reason (`ENGINE-IDENTITY-MISMATCH`, `PROGRAM-FORMAT-UNSUPPORTED`, `LIMIT-TOTAL-TIME`, `EXECUTOR-TERMINATED`) | 24 | yes |
| 5 | Run completed, with at least one `engine-defect`, `limit-exceeded` or `not-run` case | 22 | yes |
| 6 | Otherwise. This includes `invalid-case`, `configuration-error`, `not-compiled` and `response-not-recorded` cases: they are properties of the inputs, which the comparator judges | 0 | yes |

Observed: AR-S, AR-M, AR-V, AR-H, AR-Hn and ID-01 exit 0; AR-F 22; ID-02b 24; ID-10 24; ID-10b 23; ID-10c 24 (O2-2).

### R8. O1: `program.lowered` is deferred

`lowered` is deferred to **AV-B10** (Native test-execution convergence). It is not specified here.
- **Gate:** D-AV-01 approved, plus AV-A2b and AV-B2 accepted, before AV-B10 may define the scheme and content.
- **Until then:**
  - `lowered` must be null; a non-null value is `ACTUAL-RESULTS-INVALID` (C2′; check O1-1);
  - `ppl-native` input is refused with `PROGRAM-FORMAT-UNSUPPORTED` (rank 4, external; executor exit 24);
  - the submitted-source identity (`program.fingerprint` over the submitted bytes) stays the only program identity in the execution fingerprint.
- The §5.9 sentence "For native programs, the lowered program's fingerprint is recorded in `program.lowered`" is superseded.
- Nothing here verifies native lowering.

### R9. Faults and regressions

`repair-1/check-a4-r1.py` (written after the expectations commit) prints `check-a4-r1: 76/76 as predicted`: 61/61 checks, 12/12 faults and 3/3 prerequisites. The prerequisites are `check-a4.py` 11/11, `build-examples.py --check` and `build-r1.py --check`.
- Each fault is a switch read by one branch, which counts its hits.
- A fault counts as detected only if its branch ran and the failing checks equal the intended set exactly; no other check may fail.
- FA and FB act in `probe-r1.cjs` (environment `A4R1_FAULT`); FC, FD, FE and FL in `check-a4.py`'s `compare()`; FF–FK in the accounting and exit functions.

| Fault (task wording) | Mutation | Branch hits | Failing checks (= intended) |
|---|---|---|---|
| FA drop Recommendation fields | Inventory without the seven members | 218 | G4, G6-AR-M, G6-AR-V, G7-INJ-01…05, -09, -10 |
| FB ignore unknown members | Validator skips unknown members | 9 | G7-INJ-01…08, -11 (INJ-09, -10 still detected) |
| FC null package identity as stale | No compiled identity → PROGRAM-STALE | 7 | H2-ID-01, -02a, -02b, -03, -04, -06, -10b, J1-AC-8 |
| FD accept stale bytes | C4 ignores a changed fingerprint | 3 | R0 (R-07), H2-ID-07, H2-ID-11, J1-AC-9 |
| FE lose refusal reasons | Keep only the highest-ranked run reason | 1 | H2-ID-11, J1-AC-9 |
| FF double-count an item | Count an item once per case reason | 40 | J1-AC-3, -7, -9, J6, J7 |
| FG external failure as author failure | Externally unevaluated → mismatch (author) | 56 | J1-AC-1, -2, -2b, -2c, -7, -8, J8 |
| FH retry replaces original | Latest admissible retry becomes the measured record | 2 | J1-AC-2, -2b, J4 |
| FI revision promoted to baseline | Measures 1–2 use the latest revision | 9 | J1-AC-4, -5, -6, J5 |
| FJ reason-order dependence | Primary from the first rank 1–4 reason in list order | 92 | J1-AC-9, J3 |
| FK wrong aggregate exit | `incomplete` exits 0 | 7 | O2-1, O2-3 |
| FL (O1) non-null `lowered` accepted | C2′ lowered rule skipped | 1 | O1-1 |

**Discrepancies and tool defects** (no prediction or criterion was edited after observation):
- **D-R1.** `expectations.md` §1.3 says the score exists "only when status is `complete` and the measure is claimed". `expected.json`, written in the same commit, gives measure 3 (`claimed: false`) the scores `1/1`, `3/3` and `2/3`. The checks compare with `expected.json`, so the implementation computes a score whenever the status is complete and the numerator is not null, and §R5 states that rule. The prose in `expectations.md` was wrong; it is left as committed.
- **D-R2 (tool defect, before the first complete run).** The first `probe-r1.cjs` run reported 423 violations. The `/outputs` delegation looked up each output's members as if they were declaration IDs. The probe was fixed to delegate each output object to its kind's root. No prediction or inventory changed, and the corrected run gave the predicted 0.
- **D-R3 (tool defect).** The repaired `upgrade()` in `check-a4.py` first left `formatVersion` at `/1`, so a twice-upgraded document failed. Fixed before any check result was read.

**Regressions.**
- `build-examples.py --check`: 27/27, exit 0.
- `check-a4.py`: 11/11. A2 projections are equal, A4 gives 12/12 reports byte-equal, and A5 measures are unchanged.
- K1–K8: 8/8, with the same failing sets and deviations D1–D2 as §16.
- The original worked history and predictions are untouched: no AV-A3 file and no committed AV-A4 example, report or expectation changed. `git diff --stat` from the claim, restricted to files that existed at the claim, lists only this artifact, `check-a4.py`, TRACKER.md and DECISIONS.md, plus AV-A2b's concurrent files arriving through the merge.

### R10. Superseded passages

| Passage | Superseded by |
|---|---|
| §5.2 E2 failure (an engine refusal later read as stale) and §5.7 `program.packageId` | §R3: `/2`, `authoredPackageId`, `compile[].packageId` |
| §5.6 second column and the "No silent drop" paragraph's mechanism | §R2 inventory (the projection is unchanged) |
| §5.9 sentence on `program.lowered` | §R8 |
| §5.11 row "Classes … UNKNOWN-ENGINE-MEMBER" | add: AV-B6 validates against `output-inventory.json` and reproduces G7's injections |
| §6.2 C4, C4′ and C5's `MISSING-CASE-RESULT` scope | §R3 |
| §7.3 rank table | §R3 (additions only) |
| §9.1 accounting statuses | §R5 primary-outcome precedence |
| §9.2 "Open product rule (owner question Q2)" | §R5 (owner decision Q2) |
| §13 bullet "measure 1 fixed at the literal first execution" | Still fixed at the first execution. Its externally unevaluated items are `not-evaluated`, with a separate retry view (Q2). D8-F is still not adopted |
| §20 owner questions Q1, Q2 | Answered (above); Q3 open |

### R11. Limitations and downstream requirements

**Limitations:**
- Only Node v20.20.0 is installed. Node 22 and 24 were not run; `npx node@22` is denied in this environment.
- The inventory checks each position independently. It does not check correlations between a variant and values elsewhere, for example that a Recommendation's `disposition.value` agrees with `unresolvedComponents`. Those are engine semantics, covered by the library's own tests.
- 1027 positions were never observed in real output (G8), including every preview Recommendation position. They are validated from the types only.
- `/1` documents cannot separate an authored ID from a compiled one. The upgrade is exact only for single-source JSON runs, which is every committed document.
- The accounting and exit tables are reference implementations in a checker, not AV-B6, AV-B7 or AV-B9.
- No physician reviewed anything. All data is synthetic and fictional.

**Downstream requirements:**
- **AV-B6.**
  - Emit `ppl-av-actual-results/2`.
  - Generate or load `output-inventory.json` for the pinned engine, and fail closed on any violation (`engine-defect`).
  - Record `authoredPackageId` and per-record `packageId`.
  - Keep `lowered` null.
  - Implement the executor exit table (§R7).
  - Re-derive the inventory whenever the engine pin changes; a changed inventory is a new executor version.
- **AV-B7.**
  - Implement §R3 (independent C4 and every reason kept), failed-run handling and the comparison exit table.
  - Read `/1` only through the stated upgrade.
- **AV-B9 / measure records.**
  - Implement §R5: primary outcomes, attempt records, the retry rules (`RETRY-NOT-PERMITTED`, `RETRY-INPUTS-DIFFER`, `inconsistent`) and Q1 categorization.
  - Never overwrite an attempt.
- **AV-B10.** Define `program.lowered` under the gate in §R8.
- **SPEC.** Apply §R6 through the routed procedure before AV-B9 relies on the Q1 category rule.

## Repair 2

Date: 2026-12-22. Review: independent re-review 1 (commit `36254975`, changes-requested: **R1** a retry can use a different prediction baseline; **R2** multiple retries lose the identity of the supplying attempt) of Repair 1 submission `66f0a625`. Executor: AV-A4 Repair 2 execution agent (Claude Code subagent session), not the reviewer.

| Commit | SHA |
|---|---|
| Pre-claim head (= the review commit) | `36254975ae7c84b6db5108a246e30625bb67fe3e` |
| Claim (TRACKER `changes-requested → in-progress`) | `fd2924f809ba87a3fbfc5b7b4533c6ce6d85113e` |
| Expectations: `repair-2/expectations.md`, `expected.json`, `write-expected.py`, `build-r2.py`, `examples/`, `repro/` (committed before any repaired admission, provenance or accounting code existed) | `771af3c7a809982d56ec20a9bee420c7f57a945c` |
| Submission | the commit that adds this section |

Everything above `## Repair 2`, including Repair 1, its rulings, its examples and its checker, is kept as written. Where this section changes a rule, this section governs; § S9 lists what it supersedes. Owner decisions Q1 and Q2 are applied exactly as recorded in § Repair 1 and are not reopened or widened. D-AV-08 stays `proposed`. No owner decision is raised by this repair (§ S10).

This is a specification and reference-verification repair. No executor, comparator, report step, submission pipeline or UI is implemented. `repair-2/check-a4-r2.py` holds a reference implementation of the retry accounting, only to check the written rules against hand-derived expectations.

### S1. Reproductions before any change

Node v20.20.0, Python 3.12.3, against the unmodified Repair 1 files at `36254975`. Scripts and outputs are in `AV-A4/repair-2/repro/`.

| Run | Observed before | Mechanism |
|---|---|---|
| The review's script, verbatim (`reviewer-repro.py`) | `7/8`, `8/8`, `retry-1` (`reviewer-before.txt`), exactly as the review reports | **R1:** `account()` admits a retry when `attempt["execution"] == attempts[0]["execution"]` (`repair-1/check-a4-r1.py:135`). The execution fingerprint excludes predictions by design (§5.9), so a report compared against any binding or prediction set passes. **R2:** the view is labelled `admissible[0]["id"]` (`:150`) and filled with `next(...)` over the list (`:148`), which keeps only the primary outcome, never the supplier |
| `extra-repro.py` R1-x1 | report relabelled `track: revised`, `policy: /2`: admitted, 8/8 | `policy` and `track` are never read |
| R1-x2 | attempt declares the original execution fingerprint, its report is of AR-M: admitted, 8/8 | the declared `execution` is never compared with `report.inputs.execution` |
| R2-x1 | three retries, only the third succeeds: view labelled with the first | as R2 |
| R2-x2 | `retryOf` unknown, self or null: admitted | `retryOf` is never read |
| R2-x3 | duplicate attempt IDs: admitted | no uniqueness rule |
| R2-x4 | swapping two admissible retries: 8/8 vs 7/8 | order = list position |

Both defects are in the reference accounting only; the original measure was never affected (the review says so too).

### S2. Corrected retry admission rules (R1)

**Approach.** Of the two approaches the task names, the repair takes **(1): verify that the retry report was produced against the exact original comparison baseline and binding.** Reasons:
- it uses only identities that already exist (binding, predictions and execution fingerprints, policy ID, track). Nothing enters the executor or the execution fingerprint, so the independence boundary of §5.1, §5.9 and §12 is untouched;
- the measure record is already read from reports (§9.2, §R5). Requiring the retry's report to carry the original's comparison identity adds no trust assumption beyond the one already placed on the original's report;
- nothing is lost by refusing: the retry's actual results are preserved, and the pipeline can compare them against the original binding (P5, a deterministic step) and append that as a new attempt, which then yields exactly what the original baseline yields.

Approach (2), recomparing inside the accounting, would make the measure step depend on the comparator and the prediction documents. AV-B9 may add it as defence in depth (§S10).

**Attempt record** (stored in the append-only submission history, P7):

| Member | Content |
|---|---|
| `attemptId` | Non-empty string; the attempt's identity; unique within the evaluation's history |
| `sequence` | Integer; the record's position in the append-only history, assigned when it is appended; the only ordering key |
| `retryOf` | `null` for the original; for a retry, the original's `attemptId`. A retry is never a retry of a retry |
| `execution`, `actualResults` | Declared fingerprints |
| `report` | The comparison report |
| `label` | Optional display text; never read |

**The original** is the attempt the measure-1 record designates (P3), passed explicitly, never found by position. It must be self-consistent (`retryOf` null, integer `sequence`, a report, declared fingerprints equal to the report's `inputs`, `track: original`, `inputs.predictions = [baseline]`, every baseline key exactly once), or no measure is produced: `ORIGINAL-INVALID`, a defect in the history, raised (R1-11c). The original never changes.

**Identities** (expectations.md §1.3 has the full table):
- *Checked directly:* `retryOf` = original ID; `report.inputs.execution` = the original's; declared `execution` and `actualResults` = the report's; `report.policy` = the original's; `report.track` = `original`; `report.inputs.binding` = the original's; `report.inputs.predictions` = `[baseline]`; per baseline key, the retry item's `kind`, `scope`, `from`, and `declarationId` when both items carry one, equal the original item's.
- *Established by existing fingerprints:* program bytes and format, configuration, case collection and every case identity, engine pins and executor version (all by `ppl-av-execution/1`); bound program and package ID, configuration, cases, target IDs and mappings, source, baseline reference (all by `ppl-av-binding/1`); prediction content (by `ppl-av-predictions/1`).
- *Derived:* the baseline item keys `(baseline fingerprint, caseId, targetId)`; the report must contain each exactly once.
- No new fingerprint is introduced.

**Declared identity versus attached report.** If the declared `execution` or `actualResults` differs from the report's `inputs`, the retry is refused with `ATTEMPT-REPORT-CONTRADICTS`, and the execution comparison uses the report's value, never the declaration (R1-11, R1-11b). For the original, the same contradiction is `ORIGINAL-INVALID`.

**Admission.** Every check runs independently and every failing check adds its reason (sorted by UTF-16 code units). A retry is admitted only with no reason:

| Reason | When |
|---|---|
| `ATTEMPT-RECORD-INVALID` | Unknown member; empty or non-string `attemptId`; `execution` or `actualResults` not a fingerprint |
| `ATTEMPT-ID-DUPLICATE` / `ATTEMPT-ID-CONFLICT` | Another record (including the original) has the same ID; identical records / differing records. Every such retry record is refused |
| `ATTEMPT-SEQUENCE-INVALID` / `ATTEMPT-SEQUENCE-DUPLICATE` | `sequence` not an integer greater than the original's / shared with a retry of another ID |
| `RETRY-LINK-MISSING`, `RETRY-SELF-REFERENCE`, `RETRY-ORIGINAL-UNKNOWN`, `RETRY-LINK-INVALID` | `retryOf` null or absent; names itself; names no attempt of this history; names a retry (chains, cycles) |
| `RETRY-NOT-PERMITTED` | The original has no externally not-evaluated item (Repair 1) |
| `ATTEMPT-REPORT-MISSING` | No report |
| `ATTEMPT-REPORT-CONTRADICTS` | Declared identity differs from the report's |
| `RETRY-INPUTS-DIFFER` | `report.inputs.execution` differs from the original's (Repair 1 code, now read from the report) |
| `RETRY-POLICY-DIFFERS`, `RETRY-TRACK-DIFFERS`, `RETRY-BINDING-DIFFERS`, `RETRY-BASELINE-DIFFERS`, `RETRY-MAPPING-DIFFERS` | The comparison identity differs, as checked directly above |
| `RETRY-REPORT-INVALID` | A required identity member is absent or null, or the report does not hold every baseline key exactly once |

A retry with changed predictions therefore never contributes credit to the original baseline's retry view: its report carries another `inputs.predictions` (and, through `tracks.original.baseline`, another binding).

### S3. Corrected per-item provenance rules (R2)

- **Ordering:** admitted retries by `sequence` only. Input order, `attemptId`, `label`, timestamps and file order are never read. Refused records are listed by sequence (non-integers last), then ID, then reasons.
- **A retry view** exists when at least one retry is admitted. It has no single attempt identity and no execution identity of its own; it lists `admitted` and `contributing` (admitted retries that supplied at least one item), both by sequence.
- **An item the original evaluated** keeps the original's record and names the original attempt. An admitted retry with a different result for it is listed in `inconsistent`, never adopted.
- **An item externally not evaluated in the original** (Q2: the only items a retry may fill) is supplied by the **first** admitted retry, by sequence, that has a result for it; `recovered: true`. A later admitted retry with a different result is listed in `conflicts`, never adopted: later outcomes cannot overwrite a recovered result. With no result from any retry, the original's `not-evaluated` record stays.
- An observation is `(primary, item status, item fields)`. A retry that did not evaluate an item is never credited for it and never conflicts with it.
- **Every view item** names its supplying attempt's `attemptId`, `sequence`, report fingerprint and `actualResults` fingerprint, and carries `primary`, `attribution` and `recovered`.
- **Refused records** are retained with ID, sequence and every reason. Nothing is dropped.
- Conflicts and inconsistencies do not withhold the view's score (as Repair 1 AC-2b). Under SPEC §6.9 a re-run with identical inputs must be byte-identical, so any entry there is engine-defect evidence (judgment J-R2-1, §S10).

### S4. Worked example (reader-facing; synthetic, fictional)

A clinical author locks predictions for three visits (`P-W`, 12 items). Two predictions are wrong: visit-1 `f.demo` (predicted False) and visit-3 `p.demo` (predicted Unknown{Missing}). The original w0 evaluates visit-1 only; an engine defect stops visits 2 and 3. Retry w1 recovers visit-2 and hits a time limit on visit-3. Retry w2 recovers visit-3 and fails visit-2 again. Retry w3 evaluates everything but returns a different visit-2 `f.demo` value. Attempt w4 compares w2's results against a changed prediction document `P-W2`, in which visit-3 `p.demo` was changed to True after the author saw w2.

| Item | Locked prediction | w0 observed | w0 status | w1 | w2 | w3 | Credited from | Retry view | Excluded or conflicting |
|---|---|---|---|---|---|---|---|---|---|
| visit-1 applicability | True | True | match | match | match | match | w0 | match | — |
| visit-1 f.demo | False | True | **mismatch** (author) | mismatch | mismatch | mismatch | w0 | mismatch | — |
| visit-1 p.demo | True | True | match | match | match | match | w0 | match | — |
| visit-1 q.demo | Known true, no need | same | match | match | match | match | w0 | match | — |
| visit-2 applicability | True | — | not-evaluated (external) | match | not-evaluated | match | w1 | match | — |
| visit-2 f.demo | Unknown{Missing} | — | not-evaluated (external) | match | not-evaluated | mismatch | w1 | match | w3 disagrees: listed in `conflicts`, not credited |
| visit-2 p.demo | Unknown{Missing} | — | not-evaluated (external) | match | not-evaluated | match | w1 | match | — |
| visit-2 q.demo | Unresolved{Missing}, evidence need | — | not-evaluated (external) | match | not-evaluated | match | w1 | match | — |
| visit-3 applicability | True | — | not-evaluated (external) | not-evaluated | match | match | w2 | match | — |
| visit-3 f.demo | True | — | not-evaluated (external) | not-evaluated | match | match | w2 | match | — |
| visit-3 p.demo | Unknown{Missing} | — | not-evaluated (external) | not-evaluated | **mismatch** (actual True) | mismatch | w2 | mismatch | w4 (prediction changed afterwards) refused: `RETRY-BASELINE-DIFFERS`, `RETRY-BINDING-DIFFERS` |
| visit-3 q.demo | Known true, no need | — | not-evaluated (external) | not-evaluated | match | match | w2 | match | — |

- **Original assessment (w0): no score.** 3 match, 1 mismatch, 8 not evaluated because of a system failure. Those 8 are not the author's errors and are attributed to no one. The original record never changes.
- **Retry view: 10/12**, complete, shown separately and labelled as a retry view. Admitted w1, w2, w3; contributing w1 (visit-2) and w2 (visit-3); w3 supplied nothing, and its disagreement is kept; w4 is refused and kept.
- The author's two wrong predictions stay wrong in both. A prediction changed after seeing a result (w4) cannot improve either.

Observed exactly as predicted (check `W`). The visit records the engine can produce were compared with the engine's own output (W-ENGINE: 8 evaluated case records equal; the constructed w3 value differs, as it must). This is reference evidence, not human validation.

### S5. Reviewer reproductions after

| Run | Before | After |
|---|---|---|
| Review's construction through Repair 2's `account()` (`repro/reviewer-after.py`; it differs from the review's script only in calling Repair 2's `account()` with the baseline and original explicit, and in giving each record `attemptId`, `sequence` and `actualResults`) | `7/8`, `8/8`, `retry-1` | `7/8`; `no retry view; refused next: RETRY-BASELINE-DIFFERS, RETRY-BINDING-DIFFERS`; `admitted ['retry-1', 'retry-2'] contributing ['retry-2'] score 7/8`, every recovered item supplied by `retry-2` (`reviewer-after.txt`) |
| Review's script, verbatim | `7/8`, `8/8`, `retry-1` | unchanged, because it calls Repair 1's `account()`, which is kept as committed evidence and superseded (§S9) |
| Permanent regressions | — | REV-1 (7/8), REV-2 (refused), REV-3 (retry-2 supplies), REV-4 and REV-4r (both comparisons in one history, either order: 7/8, never 8/8), R1-13 |
| `extra-repro.py` equivalents | admitted / wrong label / order-dependent | R1-x1 → R1-05b, R1-06 refused; R1-x2 → R1-11 refused; R2-x1 → R2-02 (`a2` supplies); R2-x2 → R2-07, R2-08, R2-09, R2-12 refused; R2-x3 → R2-10, R2-11 refused; R2-x4 → R2-15 and P-ORDER: order-independent |

### S6. Regression results

`python3 -B artifacts/AV-A4/repair-2/check-a4-r2.py` (written after the expectations commit) prints **`check-a4-r2: 85/85 as predicted (60/60 checks, 18/18 faults, 6/6 prerequisites, clean rerun 1/1)`**. Every prediction held on the first complete run. Case results are in expectations.md §3 (rendered from `expected.json`); observed equal for all 50:

| Group | Cases | Result |
|---|---|---|
| R1 admission | R1-01 … R1-15 with 02b, 04b, 05b, 11b, 11c (20) | R1-01, R1-15 admitted (8/8). R1-02 `BASELINE`+`BINDING`; 02b `BASELINE`; 03 `BINDING`; 04 `BINDING`+`MAPPING`; 04b `MAPPING`; 05 `BASELINE`+`MAPPING`+`TRACK`; 05b `TRACK`; 06 `POLICY`; 07–10 `INPUTS-DIFFER` (R1-10: every item matched, refused anyway: engine identity); 11 `CONTRADICTS`+`INPUTS-DIFFER`; 11b `CONTRADICTS`; 11c raises `ORIGINAL-INVALID`; 12 `REPORT-INVALID`; 13 (would improve to 8/8) and 14 (would worsen to 7/8) `BASELINE`+`BINDING` |
| Reviewer regressions | REV-1, -2, -3, -4, -4r | as §S5 |
| R2 provenance | R2-01 … R2-18 with 05r, 11b, plus R2-19 … R2-22 (24) | R2-02 a2 supplies; R2-03 a1 supplies `established`, a2 `missing`; R2-04 partial, no score, a1 supplies; R2-05 first recovery kept, 1 conflict; R2-05r unfavourable first recovery kept (7/8), later favourable listed; R2-06 original kept, 1 inconsistent; R2-07 `LINK-INVALID`, view from a1 recovers nothing; R2-08 `LINK-MISSING`; R2-09 `ORIGINAL-UNKNOWN`; R2-10 both `ID-DUPLICATE`; R2-11 both `ID-CONFLICT`; R2-11b `ID-CONFLICT`+`SELF-REFERENCE`; R2-12 `SELF-REFERENCE`; R2-13 both `LINK-INVALID`; R2-14 `BASELINE`+`BINDING`+`INPUTS-DIFFER`+`REPORT-INVALID`; R2-15 = R2-05; R2-16 a2 supplies; R2-17 partial, contributing none; R2-18 `NOT-PERMITTED`, original 8/8; R2-19 `RECORD-INVALID`; R2-20 `SEQUENCE-DUPLICATE`; R2-21 `SEQUENCE-INVALID`; R2-22 `REPORT-MISSING` |
| Worked example | W | §S4 |
| Inputs | REV-INPUTS, RPT, W-ENGINE | the reviewer's `b`, `p` equal `B-01x`, `P-01x` byte for byte; 19 comparator reports' item statuses as predicted; engine projection as above |
| Properties | P-ORDER, P-LABEL, P-PROV, P-RECON, P-ORIG, P-RETAIN, P-DET | 17 cases under every permutation and 49 with reversed report order identical; shared labels change nothing; 148 view items in 18 views traced to supplier, report and actual results; 18 views reconcile; 49 originals unchanged by later attempts; every record admitted or refused once; repeated processing identical |

**Semantic audit** (task list, each with its evidence): (1) correct-looking fingerprint with a contradictory report: R1-11, R1-11b, R1-02b, R1-04b; (2) another binding or baseline: R1-02 … R1-05, R1-13, R1-14, R2-14; (3) labels never substitute for identity: P-LABEL, `label` never read; (4) reordering: P-ORDER, R2-15; (5) conflicting histories: R2-10, R2-11, R2-11b, R2-13, R2-20 (no credit); (6) missing report or evidence: R2-22, R1-12, R2-14; (7) repeated processing: P-DET; (8) revision or withdrawal cannot change the original: P-ORIG, F16, and Repair 1 J4/J5; (9) one recovery never recovers another item: P-PROV (per key, the supplier's own report must hold that result), R2-03; (10) the view reconciles to its evidence: P-RECON, P-PROV. No unrelated defect was found.

### S7. Faults: planned versus observed

All 18 failing sets were predicted in expectations.md §6 before the checker existed. Each fault is a switch in `check-a4-r2.py` read by the branch it names; the branch counts a hit only when the defective behaviour differs from the correct one. Detected = hits > 0 and failing checks exactly equal to the prediction. The clean run passed before the faults and again after them (identical output).

| Fault | Hits | Predicted = observed failing checks |
|---|---|---|
| F01 execution fingerprint only | 200 | R1-02, 02b, 03, 04, 04b, 05, 05b, 06, 13, 14, REV-2, REV-4, REV-4r, R2-14, R2-16, W |
| F02 ignore baseline identity | 85 | R1-02, 02b, 05, 13, 14, REV-2, REV-4, REV-4r, R2-14, R2-16, W |
| F03 ignore binding identity | 85 | R1-02, 03, 04, 13, 14, REV-2, REV-4, REV-4r, R2-14, R2-16, W |
| F04 ignore mapping identity | 15 | R1-04, 04b, 05 |
| F05 accept a revised report | 10 | R1-05, 05b |
| F06 trust the declared execution | 15 | R1-11, 11b |
| F07 ignore retryOf | 41 | R2-07, 08, 09, 11b, 12, 13 |
| F08 accept duplicate IDs | 33 | R2-10, 11, 11b |
| F09 attribute to the first retry | 200 | REV-3, R2-02, R2-03, W, P-PROV |
| F10 attribute to the latest retry | 372 | R2-03, 04, 05, 05r, 15, W, P-PROV |
| F11 later favourable result replaces the first recovery | 7 | R2-05r, P-PROV |
| F12 retry overwrites an original result | 5 | R2-06, P-PROV, P-RECON |
| F13 inadmissible retry included in the score | 220 | every case with a refused record (36) and P-PROV |
| F14 input order decides recovery | 14 | R2-15, P-ORDER, P-PROV |
| F15 drop conflicting observations | 55 | R2-05, 05r, 06, 15, W |
| F16 original score changed after a retry | 124 | the 16 cases whose view recovers an item, and P-ORIG |
| F17 count a recovered item twice | 640 | the same 16 cases, and P-RECON |
| F18 lose the supplying report's identity | 640 | P-PROV |

**Discrepancies and tool defects** (no prediction or criterion edited after observation):
- **D-R2-1 (tool defect, after the first complete run).** The first run printed every prerequisite, check and fault as predicted (84 lines `ok`), then crashed in the final "clean run after the faults" comparison: it passed check tuples to the RFC 8785 canonicalizer, which accepts only JSON values. The comparison was changed to `json.dumps` of the same values. No prediction, check or fault changed; the second run gave 85/85 with the same 84 lines byte-identical.

### S8. Original and Repair 1 results preserved

Run as prerequisites by `check-a4-r2.py`, and separately:
- `build-examples.py --check`: 27/27, files equal, exit 0.
- `check-a4.py`: `11/11 as predicted` (A2 engine projections, 12/12 reports, measures 11/17, 12/17, 1/1, 3/3, K1–K8).
- `repair-1/build-r1.py --check`: valid, files equal.
- `repair-1/check-a4-r1.py`: `76/76 as predicted (61/61 checks, 12/12 faults, 3/3 prerequisites)`: the output inventory (G1–G9), the F2 identity scenarios (H2), deterministic precedence (J1–J8) and the 12 Repair 1 faults still hold.
- `check-a4.py` and `check-a4-r1.py` are **unedited**; Repair 1's `account()` is superseded, not changed. No committed example, report, expectation or AV-A3 file changed. Repair 1's retry examples through Repair 2's `account()` (`repro/repair1-ac2.py`, output `repair1-ac2.txt`; same reports and declared fingerprints, each record given `attemptId`, `sequence`, `retryOf`, `actualResults`): AC-2 admitted, 8/8; AC-2b admitted, 7/8 with `established/f.demo` inconsistent; AC-2d refused `RETRY-NOT-PERMITTED`. These are as in Repair 1.
  - **AC-2c changes reason, intentionally.** Repair 1 built it by declaring AR-M's execution fingerprint on an attempt whose report is R-01 (AR-S's execution). Repair 1 refused it `RETRY-INPUTS-DIFFER` because it trusted the declaration. Repair 2 reads the execution from the report, which equals the original's, and refuses the attempt `ATTEMPT-REPORT-CONTRADICTS`. It is still refused and the original is unchanged. Repair 1's `expected.json` and its checker are left as committed (they test Repair 1's `account()`, which still passes 76/76); Repair 2's own cases for a genuinely different execution are R1-07 … R1-10, and for a contradicting declaration R1-11 and R1-11b.

### S9. Superseded passages

| Passage | Superseded by |
|---|---|
| § R5, retry bullet "admissible only if … its execution fingerprint equals the original's" | § S2: execution identity and comparison identity, every reason kept |
| § R5, "each from the first admissible retry that evaluated it" and the attempt record `{id, report, execution fingerprint, retryOf}` | § S2 attempt record; § S3 per-item provenance |
| `repair-1/check-a4-r1.py` `account()` | `repair-2/check-a4-r2.py` `account()` (the Repair 1 function is kept as evidence) |
| § R11 downstream bullet for AV-B9 (retry rules) | § S10 |

### S10. Limitations, decisions, downstream implications

**Limitations:**
- The retry report is trusted to have been produced from the inputs it names, to the same extent as the original's report. A forged report is caught only where its body shows the contradiction (keys, mapping fields, declared identities). Authentication, signing and persistence are out of scope.
- A mapping change inside a report whose items are not compared (`declarationId` null) is caught by the binding fingerprint, not by the item cross-check.
- Several actual-results documents are constructed (engine defects, limits and a nondeterministic value cannot be produced on demand); only evaluated records were compared with the engine.
- Only Node v20.20.0 is installed; Node 22 and 24 were not run (`npx node@22` is denied by policy here).
- **SPEC §R6 amendment.** Preserved exactly. One gap found, reported here and not changed: its sentence "A documented retry with identical execution inputs may be recorded as a separate attempt" names only the execution identity. Suggested addition for the routed procedure: "… and whose report was produced against the original binding, baseline, track and comparison policy". This is not a conflict with Q2; it narrows what counts as the documented retry.

**Judgment for the reviewer:** J-R2-1: conflicts and inconsistencies are listed but do not withhold the retry view's score (Repair 1's AC-2b already did this). The alternative, no score while a conflict exists, would follow SPEC §6.9's "a difference is an engine defect" more strictly.

**New owner decisions:** none. Every new rule is identity, ordering or bookkeeping within Q2 as approved; fail-closed duplicate handling refuses records and never changes a score.

**Downstream implications:**
- **AV-B6:** no change. The executor gains no input; predictions, bindings and reports still never reach it; `ppl-av-execution/1` is unchanged. Each actual-results document keeps its fingerprint, which the attempt record cites.
- **AV-B7:** every report must carry non-null `policy`, `track`, `inputs.binding`, `inputs.predictions`, `inputs.execution` and `inputs.actualResults`, and per item `kind`, `scope`, `from` and `declarationId` (null only when not compared), with every bound baseline key exactly once. An original-track comparison of a retry uses the original binding and baseline.
- **AV-B9:** store attempt records as §S2 (assign `sequence` when appending, `retryOf` = the original's ID); refuse to write an original that would be `ORIGINAL-INVALID`; implement the admission table and every reason; build retry views with per-item supplier (`attemptId`, `sequence`, report and actual-results fingerprints), `admitted`, `contributing`, `inconsistent`, `conflicts`, and the refused list; never overwrite an attempt or the original measure; optionally recompare stored actual results against the original baseline as defence in depth. Its tests should reuse `repair-2/expected.json` cases and faults F01–F18.

**Confirmations:** the original baseline, its fixed denominator and the original measure are unchanged by every case (P-ORIG; F16 detected); Q1 and Q2 are applied as approved and not widened; D-AV-08 stays `proposed`; no review file was edited.

### S11. Verification

| Command (Node v20.20.0, Python 3.12.3) | Result |
|---|---|
| `python3 -B artifacts/AV-A4/repair-2/check-a4-r2.py` | `check-a4-r2: 85/85 as predicted` (twice; check lines byte-identical between runs) |
| prerequisites inside it | as § S8 |
| `python3 -B artifacts/AV-A4/repair-2/build-r2.py --check`, `write-expected.py --check` | valid and equal |
| `check-pack.py`, `check-pack.py --base 36254975ae7c84b6db5108a246e30625bb67fe3e`, `check-pack.py --next` | see the submission commit body |
| `git diff --check`; `.github/scripts/ppl-whitespace.sh` | see the submission commit body |
| Fresh clone at the submission | see the submission commit body |

Not run: Node 22 and 24 (not installed); any package test suite (no code changed).

## Repair 3

Date: 2026-12-22. Review: independent re-review 2 (commit `0d1a57af`, changes-requested) of Repair 2 submission `8ad6ef33`. Its four blocking findings:
- **R3:** an unevaluated retry uses up the recovery slot.
- **R4:** conflicting evaluated results can still claim a perfect score.
- **R5:** missing or malformed attempt evidence passes validation or crashes the checker.
- **R6:** duplicate detection depends on in-memory object identity.

The review also made a determination, **J-R2-1**: contradictory evaluated observations from identical execution inputs are evidence of an engine defect, and the affected retry assessment withholds its claimed score.

Executor: AV-A4 Repair 3 execution agent (a Claude Code subagent session). It is not the reviewer.

| Commit | SHA |
|---|---|
| Pre-claim head (= the review commit) | `0d1a57af9d1749a81a34e238f359ee6e66b8e8a6` |
| Claim (TRACKER `changes-requested → in-progress`) | `be25f798c34dac31fcc6f0edec06f771cf5b687d` |
| Expectations, committed before `account3.py` or `check-a4-r3.py` existed: `repair-3/expectations.md`, `expected.json`, `write-expected.py`, `world.py`, `oracle.py`, `repro/` (before outputs) | `0e285042af6fa68b93929ea3336c2ab17cf482c3` |
| Candidate: `account3.py`, `check-a4-r3.py`, `repro/after-repro.py` and `after.txt`, `runs/`, this section | the commit that adds this section (SHA in the submission commit body and TRACKER history) |
| Submission: TRACKER `in-progress → in-review` and the fresh-clone result in §T17 | the commit after the candidate |

Everything above `## Repair 3` stays as written, including Repair 1, Repair 2 and their checkers. Where this section changes a rule, this section governs; §T12 lists what it supersedes. The owner decisions are applied exactly as recorded in § Repair 1 R5 and are not widened:
- **Q1:** a prediction revised before authoring is a category B revision.
- **Q2:** an external failure leaves items not evaluated and attributed to no one. Documented retries are kept in a separate view and never improve the original.

J-R2-1 is applied as determined. D-AV-08 stays `proposed`. No owner decision is raised by this repair (§T15).

This is a specification and reference-verification repair. No executor, comparator, submission pipeline, report step or UI is implemented. `repair-3/account3.py` is a reference implementation of the retry accounting. `repair-3/check-a4-r3.py` is the **normative Repair 3 verification suite**. `check-a4.py`, `repair-1/check-a4-r1.py` and `repair-2/check-a4-r2.py` are unedited and still reproduce their historical results.

### T0. The recovery rules in plain words

The rules below are for a reader who has not seen the implementation.

1. **The original run is fixed.** The first comparison against the locked predictions is the original assessment. Nothing that happens later changes it: not its items, not its denominator, not its score. Items the original could not evaluate because of a system problem (engine defect, host limit, interrupted run) are "not evaluated". They are nobody's fault, and while any exist the original has no score.
2. **A retry is a separate attempt.** It must re-run the *identical* execution inputs and be compared against the *same* binding, locked predictions, track and policy. Its attempt record must be complete and well formed, and it carries its own identifier, its place in the append order and a link to the original. Anything else is refused. The refusal is kept with its reasons and counts for nothing.
3. **Only a genuine evaluation can fill a gap.** A retry fills an item only if it actually evaluated that item: the item's case finished and was compared, with no refusal, invalidity, incompatibility or system failure. A retry that failed, was refused, or was invalid for the item supplies nothing for that item. It does not use up the item's chance of recovery, and it never appears as a contradiction. A later genuine evaluation can still fill the item.
4. **The first genuine evaluation counts.** If several retries genuinely evaluate the same item, the earliest one in append order is credited, whether it is favourable or not. The latest, best or most frequent result is never chosen instead.
5. **Disagreement means the engine is not deterministic, and the retry score is withheld.** Identical inputs must give identical results. Suppose a later genuine evaluation differs from the credited one in any compared detail: status, case class, value, reason, cause list, disposition, need, or a field outside the prediction's scope. That is a conflict, and it is evidence of an engine defect. The same holds when a retry differs from an item the original itself evaluated: that is an inconsistency. When either exists, the retry view keeps all its evidence (the first credited result, every disagreeing observation, the attempts, the reports and the differing fields) and shows its counts only as diagnostics. It claims **no score**.
6. **Malformed evidence is refused, never interpreted.** Missing or malformed identifiers, sequence numbers, links, fingerprints or report contents are refused with a precise reason and location. If the original itself is malformed, there is no assessment at all (`ORIGINAL-INVALID`), not a guess. Nothing in the input can crash the accounting.
7. **Two copies of the same record are the same record.** Duplicates and conflicts are decided from the records' content, never from how they happen to be held in memory. Copying, sharing or re-reading a history gives the same answer.

### T1. Reproductions of R3–R6, before and after

Python 3.12.3 and Node v20.20.0. The scripts and outputs are in `AV-A4/repair-3/repro/`. Run them from the pack folder:
- `reviewer-repro.py` is re-review 2's block, verbatim, run against unmodified Repair 2. Its output is `reviewer-before.txt` and is identical to the review's.
- `extra-repro.py` gives `extra-repro-before.txt`.
- `after-repro.py` builds the **same inputs** with the same Repair 2 helpers and runs them through `account3.py`. Its output is `after.txt`.

| Finding | Input | Before (Repair 2) | After (Repair 3) |
|---|---|---|---|
| R3 | ID-10b then a valid retry `final` | `4/8`, contributing `a1`, the item `invalid` | complete `8/8`; `final` supplies all four `missing` items; `a1` admitted with 0 eligible observations, visible in `attempts`; original unchanged (partial, no score) |
| R3 | ID-01 then `final` | the same | the same as ID-10b |
| R3 | configuration refusal then `final` (R3-x1) | `4/8`, and `final`'s genuine results listed as 4 conflicts | `8/8` from `final`; no conflict |
| R3 | ID-01 alone (R3-x2) | 4 inconsistencies invented from unevaluated items | nothing recovered; partial, no score; no inconsistency |
| R4 | R2-05 (later retry disagrees on a recovered item) | complete `8/8`, claimed true, 1 conflict | conflict `missing/f.demo` (`#status`, `/status/causes`); score `null`, withheld `EVALUATED-RESULT-CONFLICT`, claimed false, diagnostic `8/8` |
| R4 | R2-06 (retry disagrees with an originally evaluated item) | complete `8/8`, claimed true | inconsistent `established/f.demo`; score `null`, withheld `ORIGINAL-RESULT-INCONSISTENT` |
| R4 | two mismatches with different values (R4-x1) | `7/8` claimed | conflict (`/status/causes`); score `null`; diagnostic `7/8` |
| R5 | original without `actualResults` on both sides | `8/8` | `ORIGINAL-INVALID` (`/actualResults: missing`, `/report/inputs/actualResults: missing`) |
| R5 | empty scheme and digest on both sides | `8/8` | refused `ATTEMPT-RECORD-INVALID`, `RETRY-REPORT-INVALID`; no view |
| R5 | `retryOf` `{}` / `[]`; report `"bad"` / `[]` | TypeError / AttributeError | refused `ATTEMPT-RECORD-INVALID` / `RETRY-REPORT-INVALID` |
| R5 | original without binding / policy | original accepted, retry refused | `ORIGINAL-INVALID` |
| R5 | item status `bogus` | KeyError | refused `RETRY-REPORT-INVALID` |
| R5 | case reasons a string; matched items without field evidence; whitespace `attemptId`; execution fingerprint with the binding scheme; case without `caseId` | accepted / 8/8 + invented inconsistencies / admitted / `INPUTS-DIFFER` only / (not run before) | each refused (`RETRY-REPORT-INVALID`, `ATTEMPT-RECORD-INVALID`) |
| R6 | `[r, r]` (one object twice) | `8/8`, contributing `a1` | both occurrences `ATTEMPT-ID-DUPLICATE`; no view |
| R6 | `[r, deepcopy(r)]`, JSON round trip, `[r, r, r]` | refused / refused / `8/8` | identical to `[r, r]` (three occurrences for `[r, r, r]`) |
| D-R3-1 | `case:execution` mismatched in an engine-defect case; `case:compile` matched in one | `mismatch` (author); `match` | `not-evaluated` (external), both |

The permanent regressions are R3-01 … R3-15, R4-01 … R4-15 (with R4-13b, R4-NORM), R5-01 … R5-32, R6-01 … R6-12, D1-01, PRED-01, Z-01, Z-02 and K-01, in `expected.json` (§T6).

### T2. Observation eligibility (R3)

The full table, with all ten columns for the twenty situations, is `repair-3/expectations.md` §3. It was committed before the implementation and is normative here. The rule:

> An attempt's report supplies an **eligible observation** of a baseline item only when three conditions all hold. (a) The attempt is the original or an admitted retry. (b) The item's case carries no reason of rank 1–4, including submission-only reasons of rank 1–2. (c) The item status is `matched`, `mismatched`, `missing-output`, `missing-target` or `unsupported`, with the field evidence of §T4. A status name alone never decides eligibility.

| Situation | Item status | Eligible (recovery and conflict) | Primary | Attribution |
|---|---|---|---|---|
| matched / mismatched / missing output in an evaluated case | matched / mismatched / missing-output | yes | match / mismatch / missing-output | none / author / author |
| missing target; unsupported | missing-target; unsupported | yes (binding-determined; never not-evaluated in the original) | missing-target; unsupported | author; capability |
| expected compilation refusal (case `not-compiled`, compile item matched, no rank 1–4 reason) | matched (case:compile), missing-output | yes | by status | by status |
| preview with authoring holes (`AUTHORING-INCOMPLETE`, rank 6) | matched / mismatched | yes | by status | by status |
| not evaluated (engine defect, host limit, interrupted, engine refusal) | not-evaluated / not-compared, **and any item of that case** | no | not-evaluated | external |
| not compared, invalid case, invalid submission, configuration refusal or error, unexpected compilation refusal | not-evaluated / not-compared | no | invalid | author |
| incompatible binding, stale program, case or configuration | not-compared | no | incompatible | process |
| partial execution | per case, by the rows above | per case | per case | per case |

**Primary amendment (D-R3-1).** An item whose case has a rank-4 reason and no rank 1–3 reason is `not-evaluated`/`external` whatever its status. The exceptions are `unsupported` and `missing-target`, which are binding-determined. Repair 1 R5 gave a case-level `case:execution` item mismatched in an engine-defect case `mismatch`/`author`, and a matched `case:compile` item `match`. That attributes an engine defect to the author, against Q2. This is the only primary that changes: PRIMARY-AUDIT compares Repair 3 with Repair 1 over the 340 items of 43 valid evidence reports, and exactly one item differs (R-03c `missing/case:execution`). **J-R3-1, for the reviewer:** this is applied as a reading of Q2 at case granularity. The alternative is item-level treatment of case-level items, which would keep Repair 1's rows 7–10.

**Recovery.** An item that was externally not evaluated in the original is supplied by the first admitted retry, by `sequence`, that holds an eligible observation of it. An admitted retry without one stays visible in `admitted` and in `attempts` (`supplied 0`, with its eligible count and its ineligibility reasons). It never occupies the slot.

### T3. Equivalence, conflicts and score withholding (R4, J-R2-1)

**Equivalent observations.** Two observations of one item are equivalent iff three things are equal: the item `status`, the case `class`, and every field `{path, class, reason, expected, actual}` keyed by `path`.
- The only accepted normalizations are list order (fields, items, cases, reasons) and the six members declared as sets in §7.1 (`causes`, `holes`, `unresolvedComponents`, `qualifications`, `codes`, `unresolvedBindings`), which are compared as multisets.
- There is no string, case, Unicode or number normalization.
- Primary category, case verdict and labels never decide equivalence.
- Different truth values, dispositions, Recommendation reasons, unresolved components, evidence causes, Need outcomes, and out-of-scope field values are all differences (R4-06, R4-07, R4-08, Z-02). `differences` lists `#status`, `#class` and each differing field path.

| # | Situation | Effect |
|---|---|---|
| 1 | first genuine recovery after an external failure | credited; not a conflict (R3-03 … R3-06, R4-04, R4-05) |
| 2 | consistent repeat | nothing recorded (R4-03, R4-12, R4-NORM, R3-13) |
| 3 | conflict with an originally evaluated item | `inconsistent`; original kept; withheld `ORIGINAL-RESULT-INCONSISTENT` (R4-02, R4-10) |
| 4 | conflict with a recovered item | `conflicts`; first credited kept; withheld `EVALUATED-RESULT-CONFLICT` (R4-01, R4-06 … R4-09, R4-13b, R4-14, R4-15, R3-14) |
| 5 | further external failure | not an observation; nothing recorded (R3-12, R4-12) |
| 6 | inadmissible attempt | refused; never observed; never a conflict (R4-11, R5 follow-ups) |
| 7 | input revision (a genuinely different evaluation) | refused by identity (`RETRY-INPUTS-DIFFER`, `RETRY-BASELINE-DIFFERS`, `RETRY-BINDING-DIFFERS`); not a conflict (PRED-01, R4-15 w4) |

**Withholding.** A view with any conflict or inconsistency is reported as follows:
- `score` is `null` and `claimed` is `false`.
- `withheld` names the applicable codes, and `engineDefectEvidence` is `true`.
- `numerator`, `counts` and `diagnosticScore` (the arithmetic `n/d` when complete) stay visible, labelled diagnostic.
- The denominator is fixed.

The original measure is never withheld or changed. A later agreeing observation does not lift a conflict (R4-09). Diagnostic counts are never a claimable score.

### T4. Attempt validation and required identity (R5)

The structural boundary is applied identically to the original and to every retry, before admission, observation collection or scoring. Its full text is `repair-3/expectations.md` §2.2–2.4:
- **Envelope.** Closed members. `attemptId` matches the AV-A3 targetId pattern (≤ 128). `sequence` is a non-negative JSON integer (not `true`, not `2.0`). `retryOf` is `null` only for the original and otherwise an identifier (`null` → `RETRY-LINK-MISSING`). `label` is an optional string and is never read.
- **Fingerprints.** Exactly `{scheme, sha256}`, with a 64-character lower-case hex digest and a scheme supported for that role. They are validated before any comparison, so two absent or malformed fingerprints are never compared.
- **Report.** Closed members at every level. Supported format and policy. Known track, statuses, kinds, scopes, classes and reason codes. Distinct case and target identifiers. Verdicts and submission counts consistent with the reasons. Status and field evidence consistent (an unevaluated item has no fields and a rank 1–4 reason; a matched item has a matched field whose expected equals actual; and so on). No non-integer numbers in field values. Every baseline key exactly once, and nothing else.
- **The original.** It must pass the same checks with `retryOf` `null`, track `original`, predictions exactly the locked baseline, and declared fingerprints equal to its report's. Otherwise the outcome is `ORIGINAL-INVALID`, with record-rooted JSON-pointer diagnostics and no measure. An invalid baseline, invalid keys or a non-array retry list gives `ACCOUNTING-INPUT-INVALID`.
- **Retry admission.** Every reason is kept. Structural codes come first (`ATTEMPT-RECORD-INVALID`, `ATTEMPT-SEQUENCE-INVALID`, `ATTEMPT-REPORT-MISSING`, `RETRY-REPORT-INVALID`). They are followed by integrity, link, permission and identity codes (`ATTEMPT-REPORT-CONTRADICTS`, `RETRY-INPUTS-DIFFER`, `-POLICY-`, `-TRACK-`, `-BINDING-`, `-BASELINE-`, `-MAPPING-DIFFERS`). Identity codes are evaluated only on validated values.
- **No exception.** No JSON-compatible input raises. NO-EXCEPTION holds over every call of the clean run (34 562 calls).
- **Trusted-input boundary.** A report that passes these checks is trusted to have been produced by the comparator from the inputs it names. Authentication, signing, persistence, and proof against a deliberately forged but internally consistent report are out of scope.

### T5. Duplicates and sequence consistency (R6)

Admission works over record **positions**, never object references:
- **ID groups.** Another occurrence (a different position, the original included) has the same valid `attemptId`. If every occurrence is identical after removing `label`, the code is `ATTEMPT-ID-DUPLICATE`; otherwise it is `ATTEMPT-ID-CONFLICT`. Every such retry occurrence is refused. The original is never refused.
- **Sequence.** `ATTEMPT-SEQUENCE-DUPLICATE` applies when another retry occurrence with a different identifier has the same valid sequence, which must be greater than the original's.
- **Ordering.** Admitted retries are ordered by `sequence`. Refused records are ordered by sequence, then canonical identifier, reasons and record.
- **Keys.** Internally keys are `(caseId, targetId)` pairs. The display key `caseId/targetId` is unambiguous because both identifiers are validated against patterns without `/`.
- **Audit.** AUDIT-IDENTITY parses `account3.py`. It finds no `is`/`is not` comparison except with `None`, booleans or a type, and no `id()`, outside the inert `if FAULT == …` fault-switch branches. Those branches are excluded because F21 must contain the identity comparison it injects. Input records are never mutated (NOMUTATE). No dictionary indexed by identifier overwrites an occurrence: F22 injects exactly that and is detected.
- **Equivalence.** R6-01 … R6-04 (shared, independently built, deep copy, JSON round trip) give one identical full output (R6-EQUIV). INV-04 and INV-05 extend this to 1 154 histories.

### T6. Hand-authored cases and regression results

`python3 -B artifacts/AV-A4/repair-3/check-a4-r3.py` runs every check against `expected.json` (81 named cases, typed by hand before the implementation existed). On the submitted files all 110 checks hold, on the first and on the final clean run. Case expectations are in `repair-3/expectations.md` §7; observed equal for all 81:
- **R3-01 … R3-15:** recovery only from genuine observations; failures, refusals, invalid and incompatible items never occupy the slot.
- **R4-01 … R4-15, R4-13b, R4-NORM:** the seven situations of §T3.
- **R5-01 … R5-32:** the original controlled outcomes, each malformed retry refused with its codes and followed by a valid recovery, and malformed-only histories with no view.
- **R6-01 … R6-12:** duplicates and conflicts by content.
- **Audit additions:** D1-01, PRED-01, Z-01/Z-02 (`false`, `0`, `""`, `[]`), K-01 (keys that collide under concatenation).

**Repair 2 regressions (R2-REG).** Repair 2's 50 cases were run through Repair 3 and compared with Repair 2's own `expected.json`. 43 are unchanged. The 7 intentional differences were predicted in the expectations commit:
- R1-06: `RETRY-REPORT-INVALID` instead of `RETRY-POLICY-DIFFERS`, because an unsupported policy is structural.
- R1-11c: the controlled outcome `ORIGINAL-INVALID` instead of a raised error.
- R2-05, R2-05r, R2-06, R2-15 and W: the view's score is `null`, withheld (J-R2-1). The counts are unchanged.

**Original, Repair 1 and Repair 2 regressions.** These run as prerequisites, unchanged:

| Command | Result |
|---|---|
| `build-examples.py --check` | exit 0, files equal |
| `check-a4.py` | `check-a4: 11/11 as predicted` |
| `repair-1/build-r1.py --check` | exit 0 |
| `repair-1/check-a4-r1.py` | `check-a4-r1: 76/76 as predicted (61/61 checks, 12/12 faults, 3/3 prerequisites)` |
| `repair-2/build-r2.py --check`, `repair-2/write-expected.py --check` | exit 0, equal |
| `repair-2/check-a4-r2.py` | `check-a4-r2: 85/85 as predicted (60/60 checks, 18/18 faults, 6/6 prerequisites, clean rerun 1/1)` (historical Repair 2 behaviour, unchanged) |
| `repair-3/write-expected.py --check` | `expected.json equal` |

Further checks of the evidence itself:
- **REAL-VALID.** 45 evidence reports were checked. All are structurally valid except the two constructed to be invalid (`R-01-nobinding`, `R-01-policy`).
- **PRIMARY-AUDIT.** One difference from Repair 1 over 340 items (§T2).
- **REPORTS3.** The comparator's verdicts for the eight new comparator-made reports are as predicted.

### T7. Systematic audit and generated-history counts

The four kinds of evidence are kept separate:
- **Hand-authored:** 81 named cases, plus 50 Repair 2 cases.
- **Generated:** the matrix and the malformed catalogue, checked against the oracle and the code table.
- **Metamorphic:** INV-01 … INV-18.
- **Faults:** §T10.

The oracle (`oracle.py`) and generator (`world.py`) were committed with the expectations and never import `account3.py`.

| Generated set | Count | Composition |
|---|---|---|
| Matrix histories (world M) | 14 964 | 4 original states × (1 + 15 + 225 + 3 375) histories of 0–3 retries = 14 464 exhaustive, plus 500 distinct seeded four-retry histories (`random.Random(20261222)`). By length: 4 / 60 / 900 / 13 500 / 500 |
| — oracle outcomes | 11 208 `ASSESSED`, 3 756 `ORIGINAL-INVALID` | the assessed ones: 5 303 no view, 4 428 with a claimable score, 1 121 withheld for inconsistency, 356 withheld for conflict |
| — MATRIX check | 14 964 / 14 964 equal to the oracle | |
| Fault subset | 964 | every history of ≤ 2 retries |
| Malformed catalogue | 576 entries | 55 record-rooted pointers × applicable variants |
| — MALFORMED-RETRY | 565 histories | 6 entries leave the value unchanged and 5 are structurally valid (label absent, empty or whitespace; field reason empty or whitespace), so both groups are excluded; each refused exactly as `oracle.retry_codes`, with a located diagnostic, then a valid retry recovers `4/4` |
| — MALFORMED-ORIGINAL | 563 histories | 6 unchanged; 7 valid for an original (the five above, plus `sequence` 1 and another binding fingerprint); each `ORIGINAL-INVALID` with a located diagnostic |
| — INV-18 | 565 | each malformed retry alone produces no view |
| Invariance population | 1 154 histories | 71 named `ASSESSED` cases, 723 matrix histories of ≤ 2 retries, 360 four-retry histories (originals not `IV`). INV-07 applies to 406 (views with a contributor), INV-08 to 362 (no conflict yet), INV-12/13 to 571 (with a view) |
| Implementation calls in one clean run | 34 562 | NOMUTATE 0 mutated; NO-EXCEPTION 0 raised |

The shapes covered are: original only; one to four retries; recovery of different items by different retries (VP1/VP2); mixed valid and invalid; several conflicts; duplicate and conflicting records; permuted order; and different memory representations. Exclusions are listed in §T14.

### T8. Additional defects discovered during the audit

The audit found these defects in the Repair 2 reference, beyond R3–R6. Each is reproduced in `repro/` and fixed here:
- **D-R3-1.** Repair 1's precedence gives case-level items in a rank-4 case `mismatch`/`author` or `match`, which attributes an engine defect to the author. Fixed in §T2 (D1-01, F31, PRIMARY-AUDIT).
- **D-R3-2.** Repair 2 keyed items by the concatenated string `caseId/targetId` without validating identifiers, so a `/` in an identifier could collide two keys. Repair 3 uses pair keys and validated identifiers (K-01, INV-17, F32).
- **D-R3-3.** Repair 2 invented inconsistencies from items the retry never evaluated (ID-01 alone: 4 entries; matched items without field evidence: 4 entries). Repair 3 compares only eligible observations.
- **D-R3-4.** An unknown item status raised `KeyError`. Repair 3 refuses it (R5-16).
- **D-R3-5.** Case reasons given as a string were iterated character by character and accepted. Repair 3 refuses them (R5-20).
- **D-R3-6.** An original without binding or policy was accepted, and the *retry* was refused instead. Repair 3 gives `ORIGINAL-INVALID` (R5-03, R5-04).
- **D-R3-7.** Matched items with no field evidence, or a matched field whose actual differs from its expected value, were accepted. Repair 3 refuses them (R5-17, R5-31).
- **D-R3-8.** A wrong-role scheme (an execution fingerprint with the binding scheme) and a whitespace `attemptId` were accepted. Repair 3 refuses both (R5-19, R5-21).
- **D-R3-9.** `label` took part in the duplicate comparison, contradicting Repair 2's own rule that labels are never read. Two records differing only in label became a CONFLICT. Repair 3 classifies them as DUPLICATE (R6-10, F33).
- **D-R3-10.** Matched items inside an engine-defect case passed. Repair 3 refuses an observed item in a case that was not evaluated (R5-32).

Defects found in Repair 3's own first draft by its own checks, before submission:
- **First draft, enumeration crash.** Enumeration membership tests on a list or object value raised `TypeError` (unhashable). MALFORMED-RETRY and MALFORMED-ORIGINAL found this on their first trial. Fixed by a membership helper that never hashes a non-string.
- **First draft, diagnostic location.** Cross-member inconsistencies (cases versus submission counts; a class versus its items; a missing baseline item) were reported at only one of the two locations. The located-diagnostic rule found this. Both locations are now reported.

### T9. Invariance results

All 18 hold on the clean run, over the populations of §T7:

| Check | Result |
|---|---|
| INV-01 permutations (all for ≤ 3 retries, 6 seeded for 4+) | 1 154 / 1 154 identical full output |
| INV-02 reversed reason lists; INV-03 reversed case, item and field lists | 1 154 identical projection, each |
| INV-04 deep copies and maximally shared subtrees; INV-05 JSON round trip | 1 154 identical full output, each |
| INV-06 a fresh malformed retry adds exactly one refused entry; one reusing an admitted ID refuses both | 1 154 |
| INV-07 a copy of a contributing supplier changes no credit and adds no conflict | 406 |
| INV-08 a differing observation of a recovered item adds exactly that conflict, keeps every supplier and withholds the score | 362 |
| INV-09 an inserted external failure changes no supplier, conflict or measure | 1 154 |
| INV-10 a changed-prediction attempt is refused and changes nothing else | 1 154 |
| INV-11 the original measure is independent of the history | 1 154 |
| INV-12 every supplier is the lowest-sequence admitted retry with an eligible observation (re-derived by the checker); INV-13 nothing refused is named | 571 each |
| INV-14 items = baseline keys once, counts sum to the denominator; INV-15 repeated processing identical | 1 154 each |
| INV-16 `false`, `0`, `""`, `[]` survive; INV-17 colliding keys stay distinct; INV-18 malformed-only histories give no view | as stated |

### T10. Faults: planned versus observed

Every fault and its intended failing checks were committed in the expectations (§8) before `account3.py` existed. A fault counts as **detected as predicted** only when four things hold:
- it hit;
- every intended check failed;
- none failed by an uncaught exception (except F19 and F20, which had to fail by `TypeError` and `AttributeError` respectively, and did);
- the clean run passed before and after.

Each fault runs in its own process over the named cases, R2-REG, the 964-history subset, both catalogues and every invariance check. Extra failing checks are counted, not held against a fault.

| Fault | Hits | Intended failing checks | Observed | Extra failing |
|---|---|---|---|---|
| F01 `primary != not-evaluated` is the sole recovery test | 981 | R3-01, R3-03, R3-04, R3-05, MATRIX | detected as predicted | 23 |
| F02 an invalid-submission (rank 1/3) item is a genuine observation | 569 | R3-01, R3-03, R3-05, MATRIX | detected as predicted | 23 |
| F03 an incompatible (rank 2) item is a genuine observation | 2048 | R3-15, MATRIX | detected as predicted | 15 |
| F04 the first admitted retry fills each slot whether or not it observed the item | 605 | R3-04, R3-06, MATRIX | detected as predicted | 29 |
| F05 an expected compilation failure (non-evaluated class) is not a genuine observation | 13 | R3-10 | detected as predicted | 1 |
| F06 a later favourable (match) result replaces the first eligible result | 77 | R4-13b, MATRIX | detected as predicted | 4 |
| F07 the view is scored despite a conflict | 569 | R4-01, R4-06, R4-07, R4-08, R4-15, R3-14, MATRIX, INV-08 | detected as predicted | 8 |
| F08 the view is scored despite an original-result inconsistency | 824 | R4-02, MATRIX | detected as predicted | 2 |
| F09 conflicts compare primary categories only | 120 | R4-06, R4-07, R4-08, MATRIX | detected as predicted | 1 |
| F10 conflicts ignore field values (status, class and paths only) | 135 | R4-06, R4-07, R4-08, MATRIX | detected as predicted | 1 |
| F11 conflicting observations are discarded from the evidence (withholding kept) | 591 | R4-01, R4-15, MATRIX | detected as predicted | 13 |
| F12 an externally unevaluated later observation counts as a contradictory evaluation | 982 | R3-12, R4-12, MATRIX | detected as predicted | 5 |
| F13 two absent fingerprints are accepted as equal (absence not flagged when both sides lack it) | 2 | R5-01, R5-02 | detected as predicted | 0 |
| F14 an empty fingerprint (empty scheme and digest) is accepted | 72 | R5-06, R5-24, MALFORMED-RETRY | NOT as predicted: R5-06, R5-24 failed; MALFORMED-RETRY passed (D-R3-P1) | 1 |
| F15 an unsupported or wrong-role scheme is accepted | 86 | MALFORMED-RETRY, MALFORMED-ORIGINAL | detected as predicted | 1 |
| F16 a malformed digest is accepted | 71 | R5-22, MALFORMED-RETRY, MALFORMED-ORIGINAL | detected as predicted | 1 |
| F17 original-report validation skipped (only the declared identity and baseline checks of Repair 2 kept) | 767 | R5-03, R5-04, R5-05, MALFORMED-ORIGINAL | NOT as predicted: R5-03, R5-04, MALFORMED-ORIGINAL failed; R5-05 passed (D-R3-P2) | 0 |
| F18 retry-report validation skipped (only identity presence and coverage of Repair 2 kept) | 899 | R5-11, R5-16, MALFORMED-RETRY | NOT as predicted: R5-16, MALFORMED-RETRY failed; R5-11 passed (D-R3-P3) | 25 |
| F19 a malformed `retryOf` reaches a set lookup | 17 | R5-07, R5-08, NO-EXCEPTION | detected as predicted | 19 |
| F20 a non-object report reaches `.get` | 10 | R5-09, NO-EXCEPTION | detected as predicted | 20 |
| F21 duplicate scans skip occurrences by object identity (`is not`) | 195 | R6-01, R6-05, R6-EQUIV, INV-04 | detected as predicted | 6 |
| F22 records are indexed in a dict by attemptId; earlier same-ID occurrences are silently overwritten | 840 | R6-06, R6-07 | detected as predicted | 25 |
| F23 two attempts with the same sequence are accepted | 1204 | R6-08, MATRIX | detected as predicted | 2 |
| F24 input order instead of sequence decides recovery | 203 | R4-13, R6-12, INV-01 | NOT as predicted: R4-13, INV-01 failed; R6-12 passed (D-R3-P4) | 1 |
| F25 a recovered item omits its supplying attempt | 12660 | R3-04, INV-12 | detected as predicted | 59 |
| F26 the original measure is replaced by the view's after a retry | 4661 | R3-04, INV-11, MATRIX | detected as predicted | 56 |
| F27 a retry with altered prediction identity is admitted (baseline check off) | 843 | PRED-01, INV-10, R2-REG | detected as predicted | 3 |
| F28 a recovered item is counted twice | 13359 | R3-04, INV-14, MATRIX | detected as predicted | 57 |
| F29 validation changes a caller-owned input (sorts a report's cases in place and drops `label`) | 39939 | NOMUTATE | detected as predicted | 4 |
| F30 an invalid original still produces measures (validation failures ignored) | 802 | R5-01, MALFORMED-ORIGINAL | detected as predicted | 6 |
| F31 D-R3-1 reverted: Repair 1 precedence for items of a rank-4 case | 18 | D1-01, PRIMARY-AUDIT | detected as predicted | 0 |
| F32 internal keys are `caseId + "." + targetId` | 364426 | K-01, INV-17 | detected as predicted | 2 |
| F33 `label` takes part in the duplicate/conflict classification | 52 | R6-10 | detected as predicted | 0 |

**Result: 29/33 faults exactly as predicted.** The other 4 are prediction errors. Each of those faults is still detected by its other intended checks. No prediction, check or criterion was edited after observation:
- **D-R3-P1 (F14).** F14 accepts a fingerprint whose scheme *and* digest are both empty, as described. The catalogue mutates one member at a time and has no variant that empties both, so MALFORMED-RETRY cannot see it. R5-06 and R5-24 detect it.
- **D-R3-P2 (F17).** Repair 2's original checks, which F17 keeps, already compare `inputs.predictions` with the baseline, so an original without predictions (R5-05) is still refused under F17. R5-03, R5-04 and MALFORMED-ORIGINAL detect F17.
- **D-R3-P3 (F18).** Repair 2's coverage check, which F18 keeps, already refuses `cases: {}` (R5-11): no baseline item is found. R5-16 and MALFORMED-RETRY detect F18.
- **D-R3-P4 (F24).** R6-12 has only one admitted retry; the two `a1` records are refused as conflicting. Input order therefore cannot matter there. R4-13 and INV-01 detect F24.

**Tool corrections during development.** The first complete run (`runs/run-1.txt`) passed 110/110 checks and 25/33 faults. Eight fault lines failed there. Four of them are the prediction errors above. The other four were defects in the fault switches or the checker, corrected before the final run:
- F32's switch counted no hits.
- F06's switch indexed the wrong key.
- F13, F17 and F30 let an unvalidated original through but then crashed downstream instead of producing the faulty score. The switches now read such reports leniently, so the defect shows as a wrong outcome rather than an exception. F18 was given the same treatment.
- The checker's INV-08 and INV-12 raised `StopIteration` when a supplier was missing (F25). They now report the missing supplier.

F14's switch was briefly broadened during development and then returned to its committed description before the final run. No check or prediction changed. The clean results were identical before and after these corrections.

### T11. The worked example (Repair 2 §S4) under Repair 3

The inputs are unchanged: synthetic, fictional, three visits, 12 items (case R4-15 = Repair 2 W).
- **Original assessment (w0): no score.** 3 match, 1 mismatch (visit-1 `f.demo`, author), 8 not evaluated (external). This is unchanged from Repair 2.
- **Retry view: score withheld.** Supply and admission are as before: w1 supplies visit-2 and w2 supplies visit-3; w3 is admitted but supplies nothing; w4 is refused (`RETRY-BASELINE-DIFFERS`, `RETRY-BINDING-DIFFERS`). The difference is w3: it genuinely evaluated visit-2 `f.demo` and disagrees with w1's credited observation (`#status`, `/status/causes`). Under J-R2-1 that is engine-defect evidence. The view reports `score: null`, `claimed: false`, `withheld: [EVALUATED-RESULT-CONFLICT]`, with the diagnostic count **10/12** (10 match, 2 mismatch) kept visible.
- **10/12 is no longer a claimed result.** Repair 2 reported it as one. It is now historical and diagnostic only.

### T12. Superseded passages

| Passage | Superseded by |
|---|---|
| § R5 precedence rows 7–10, for items of a case with a rank-4 reason | §T2 D-R3-1 (all such items `not-evaluated`/`external`, except `unsupported` and `missing-target`) |
| § S3 "first eligible recovery": eligibility read from the primary outcome (`has_result`) | §T2: a genuine evaluated observation only |
| § S3 / § S10 J-R2-1: conflicts and inconsistencies listed but the view still scored | §T3: the view's score is withheld; diagnostic counts only |
| § S2 admission: absent values compared as equal; record shape checks only | §T4: structural validation of envelope, fingerprints and report before any comparison; `ORIGINAL-INVALID` / `ACCOUNTING-INPUT-INVALID` as controlled outcomes |
| § S2 duplicate scan over object references (`x is not r`); `label` part of the duplicate comparison | §T5: positions; `label` excluded |
| § S2 R1-06: policy `/2` refused `RETRY-POLICY-DIFFERS` | §T4: an unsupported policy is structural (`RETRY-REPORT-INVALID`) |
| `repair-2/check-a4-r2.py` `account()` | `repair-3/account3.py` `account()` (the Repair 2 function is kept as evidence) |
| § S10 downstream bullets for AV-B7 and AV-B9 | §T16 |

### T13. SPEC §6.10 amendment: additional wording (not applied; routed)

Repair 1 R6's proposed amendment is preserved exactly, and Repair 2 §S10's suggested narrowing is kept as history. For the same separate planning procedure, Repair 3 proposes replacing the amendment's retry sentence with the following:

> "A documented retry may be recorded as a separate attempt when its execution inputs are identical to the original execution (same `ppl-av-execution/1` identity) and its comparison report was produced against the original binding, locked baseline, track and comparison policy. It fills, in a separate view, only the items the original left not evaluated because of an external failure, and only from a genuine evaluated observation: an attempt whose item was refused, invalid, incompatible or not evaluated supplies nothing and does not prevent a later attempt from supplying it. The first genuine observation by append order is credited. Under §6.9 a different evaluated observation of the same item from identical inputs is evidence of an engine defect: every such observation is preserved, the first credited one and the original record are kept, and the retry view's score is withheld while the conflict stands. The retry view never changes the original record and never counts as the original result."

This wording covers five points: original execution identity, original comparison identity, recovery from genuine observations only, conflict handling, and score withholding where determinism is compromised. SPEC.md is not edited.

### T14. Remaining limitations

- **Trusted reports.** A structurally valid report is trusted to come from the comparator over the inputs it names. A forged but internally consistent report, authentication, signing and persistence are out of scope (§T4).
- **Bounded matrix.** The systematic matrix is bounded. It covers every history of 0–3 retries over 15 retry states and 4 original states, plus 500 sampled four-retry histories, in one synthetic two-case world. Longer histories are not enumerated, because every rule is local to pairs of records. The malformed catalogue mutates one member at a time, at the first case, item and field; combined defects are covered only by the named cases.
- **Oracle scope.** The independent oracle decides matrix outcomes from abstract symbols. The equivalence rule of §T3 is therefore exercised by named cases (R4-06, R4-07, R4-08, R4-NORM, Z-02) and by INV-02, INV-03 and INV-08, not by the oracle.
- **Constructed documents.** Several reports are constructed edits (`world.edited`), because engine defects, limits and nondeterministic values cannot be produced on demand. The comparator made the new failed-run reports (`REPORTS3`).
- **Environments.** Only Node v20.20.0 is installed. Node 22 and Node 24 were not run (`npx node@22` is denied by policy here).
- **Normative status.** `account3.py` is a reference, not AV-B9. The normative rules are this section and `repair-3/expectations.md` §§2–4.

### T15. Owner decisions

None required. Every change applies Q2 or J-R2-1, or is validation, identity or bookkeeping. **J-R3-1** (§T2, case-level D-R3-1) is offered to the reviewer as a judgment. If the reviewer reads Q2 as item-level, it becomes an owner question with two alternatives: (A) as implemented, all items of a rank-4 case not evaluated, which is recommended; (B) Repair 1 rows 7–10 kept for case-level items. D-AV-08 stays `proposed`. No other decision proposal is made.

### T16. Downstream requirements

- **AV-B6 (executor):** no change. The executor gains no input. Predictions, bindings and reports never reach it, and `ppl-av-execution/1` is unchanged. Determinism matters more after this repair: under J-R2-1, any difference between two runs of identical inputs withholds a retry score. AV-B6 tests should run identical inputs twice and require byte-identical actual results.
- **AV-B7 (comparator and report):**
  - Every report must pass §T4's structural rules: closed members; supported format and policy; known enumerations and codes; distinct identifiers matching the AV-A3 patterns; verdicts and submission counts consistent with the reasons; and status-to-field-evidence consistency (an unevaluated item has no fields; a matched field has expected equal to actual under §7.1 equality; a mismatched field has them different).
  - No non-integer numbers may appear in field values.
  - Every item of a case with a rank-4 reason (other than `unsupported` and `missing-target`) is reported so that the accounting reads it as not evaluated (D-R3-1). AV-B7 may keep the item status, but must not report an engine-defect case as evaluated.
- **AV-B9 (submission and attempt records):**
  - Validate attempt records and reports at the §T4 boundary before storing or admitting them, and refuse to write an original that would be `ORIGINAL-INVALID`.
  - Decide duplicates over stored content and positions, excluding `label` (§T5).
  - Build retry views with recovery from eligible observations only (§T2); equivalence, conflicts, inconsistencies and score withholding (§T3); per-item supplier (attempt, sequence, report and actual-results fingerprints); and the `attempts` list with eligible counts and ineligibility reasons.
  - Never show a diagnostic score as a claimed score.
  - Its tests should reuse `repair-3/expected.json` (81 named cases), the matrix with `oracle.py`, the malformed catalogue, INV-01 … INV-18 and faults F01–F33.

### T17. Verification

| Command (Node v20.20.0, Python 3.12.3) | Result |
|---|---|
| `python3 -B artifacts/AV-A4/repair-3/check-a4-r3.py` (from the pack folder) | `check-a4-r3: 148/152 as predicted (110/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)`, exit 1. The 4 misses are the prediction errors D-R3-P1 … P4 (§T10); every check holds. Output: `repair-3/runs/run-final.txt` (5 min 45 s on 8 processes) |
| `python3 -B -O …/check-a4-r3.py` (asserts stripped) | identical output apart from the `optimize` flag and timings (`runs/run-final-O.txt`); the checker uses no `assert` |
| First complete run (before the tool corrections of §T10) | `runs/run-1.txt`: 110/110 checks, 25/33 faults; check lines identical to the final run |
| Prerequisites (original, Repair 1, Repair 2) | as §T6 |
| `repro/reviewer-repro.py` (re-review 2's block, verbatim) | unchanged output (it calls Repair 2's `account()`, kept as evidence); `repro/after-repro.py` → `after.txt` (§T1) |
| `check-pack.py`; `--base be25f798c34dac31fcc6f0edec06f771cf5b687d`; `--next`; `git diff --check`; `.github/scripts/ppl-whitespace.sh` | at the candidate: `check-pack: PASS` (375 paths against origin/main); `check-pack: PASS` (17 paths since the claim base); `--next` prints `EXECUTE AV-B1a` (AV-A4 is not offered while in progress or in review); `git diff --check` clean; `PASS: no whitespace errors`. At the submission: `check-pack: PASS` (default and `--base`, 18 paths), and `--next` prints `REVIEW AV-A4` then `EXECUTE AV-B1a` |
| Fresh clone of the candidate from the remote, `npm ci --offline --ignore-scripts` and build of `libs/pathway-language`, then the checker and prerequisites | clone of `Prism-Clinical/prism-graphql` from GitHub at candidate `8fdce06bcc138546f8b9e58ecae76679ae3993ee`; `npm ci --offline --ignore-scripts` exit 0; `npm run build` exit 0; `check-a4-r3.py --lib <clone>/libs/pathway-language`: `check-a4-r3: 148/152 as predicted (110/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)`, every line identical to `runs/run-final.txt` apart from timings; `reviewer-repro.py`, `extra-repro.py` and `after-repro.py` outputs identical to the committed files |

Not run: Node 22 and Node 24 (not installed; `npx node@22` denied by policy). No package test suite was run, because no package code changed.

## Repair 4

Date: 2026-12-22. Review: independent re-review 3 (commit `3ef6c57c`, changes-requested) of Repair 3 submission `26a89664`. Its three blocking findings:
- **R7:** JSON `true` and `1` (and `false` and `0`) are equal across attempts, so type-only conflicts can claim a perfect score.
- **R8:** a submitted `"<absent>"` string bypasses required checks for `scope`, `from` and case `class`.
- **R9:** an unpaired surrogate in one retry crashes accounting, so a valid sibling is lost.

Executor: AV-A4 Repair 4 execution agent (a Claude Code subagent session). It is not the reviewer.

| Commit | SHA |
|---|---|
| Pre-claim head (= the review commit) | `3ef6c57cd3e0bcf0a903721f8f58fd57dfebc922` |
| Claim (TRACKER `changes-requested → in-progress`) | `b629f791ee36c2f58055ee94f24a6ae9286c9e36` |
| Expectations, committed before `account4.py` or `check-a4-r4.py` existed: `repair-4/expectations.md`, `expected.json`, `write-expected.py`, `cases4.py`, `oracle4.py`, `repro/` (before scripts and outputs) | `01e167f8a12fa0a7d68442335f6f13e8d988ce63` |
| Candidate: `account4.py`, `check-a4-r4.py`, `repro/` after scripts and outputs, `runs/`, this section | the commit that adds this section (SHA in the submission commit body and TRACKER history) |
| Submission: TRACKER `in-progress → in-review` and the fresh-clone result in §U15 | the commit after the candidate |

Everything above `## Repair 4` stays as written. That includes the original worked histories and predictions, Repairs 1–3, their checkers, the Repair 3 frozen expectations and the recorded deviations D-R3-P1…P4. Where this section changes a rule, this section governs. It changes only the three points of §U4–§U5. Every other rule of § Repair 3 holds unchanged.

These judgments are settled by re-review 3 and preserved exactly:
- The R3–R6 counterexamples are resolved.
- D-R3-P1…P4 are accepted prediction errors.
- All 33 Repair 3 faults were detected.
- **J-R3-1** is consistent with approved Q2. When an external execution failure controls a case, its items are not evaluated for author accuracy. Their diagnostic evidence is kept, and recovery happens only through a separate eligible retry. The binding-determined `unsupported` and `missing-target` exceptions and the rank 1–3 precedence are kept.

Owner decisions Q1/Q2 are applied as recorded. D-AV-08 stays `proposed`. The SPEC §6.10 planning amendment stays deferred and is not implemented. No new scoring policy, clinical interpretation, numeric tolerance or normalization rule is introduced. All data are synthetic and fictional.

This is a specification and reference-verification repair:
- `repair-4/account4.py` is the reference retry accounting. It is `repair-3/account3.py` with the corrections below; `account3.py` is unedited.
- `repair-4/check-a4-r4.py` is the **normative Repair 4 verification suite**.
- `check-a4.py` and the Repair 1–3 checkers are unedited and still reproduce their historical results (§U11).

### U0. The rules in plain words

- Two attempts agree on an item only when every compared value has the same JSON type and value. A boolean never equals a number, and a string never equals either. Object member order never matters. Array order matters, except in the declared multiset members, where only the elements and their counts matter. Whenever two attempts disagree, the difference report names every differing part. "Equivalent" means exactly "no differences".
- Whether a member exists is decided by looking for it, never by its value. A present value is always checked against its contract. `"<absent>"` is ordinary text: valid where free text is allowed, and invalid where a vocabulary value is required.
- Every string and member name in an attempt record must be valid Unicode text (no unpaired surrogate), as AV-A3 already requires for strict JSON. A record that breaks this rule is refused with a diagnostic that names where. It is refused before anything compares, hashes or scores it, and the other retries are processed as usual. Nothing is repaired, replaced or normalized.

### U1. Reproductions of R7–R9, before and after

Run from the pack folder. "Before" is the unmodified `repair-3/account3.py`; "after" is `repair-4/account4.py`. Every input is built by the same code.

| Reproduction | Before (account3) | After (account4) |
|---|---|---|
| Re-review 3 R7 block (`repro/reviewer-r7.py`, verbatim; after: `reviewer-r7-after.py`, module path only) | `(True, 1) 6/6 []`, `(False, 0) 6/6 []`, `([True], [1]) 6/6 []`; control `(True, False) None ['EVALUATED-RESULT-CONFLICT']` | all four `None ['EVALUATED-RESULT-CONFLICT']` (`reviewer-r7-after.txt`) |
| Re-review 3 R8 block: scope / from `"<absent>"` on both records, without and with the retry; original missing-case class `"<absent>"` | `ASSESSED 8/8`, `ASSESSED 8/8`, `8/8` | `ORIGINAL-INVALID`, no view, for all five calls (`reviewer-r89-after.txt`). The verbatim block stops with `TypeError` at its first print, because it indexes the retry view of an `ORIGINAL-INVALID` result (`reviewer-r89-after-verbatim.txt`). `reviewer-r89-after.py` prints outcome, score and refusals instead |
| Re-review 3 R9 block: lone high surrogate in `bad`, valid sibling `r` | raises `UnicodeEncodeError` (exit 1) | `ASSESSED`, `bad` refused `RETRY-REPORT-INVALID` with diagnostics at `…/fields/0/expected` and `…/actual` (`string not UTF-8 encodable (unpaired surrogate)`); the sibling is admitted and claims `8/8` |
| Independent variants (`repro/extra-repro.py`; after: same script with `account4.py`) | see `extra-before.txt` and expectations §0 | `extra-after.txt`: X7a–X7d conflict or inconsistency withheld; X7e reports `['#status', '/status/value', '/urgency']`; X8a, X8c, X8f `ORIGINAL-INVALID`; X8b, X8d, X8e refused `RETRY-REPORT-INVALID` with the sibling at `8/8`; X9a, X9c, X9d refused (structural code, sibling `8/8`, 0 non-encodable diagnostics); X9b refused `ATTEMPT-RECORD-INVALID`; X9e, X9f `ORIGINAL-INVALID` |
| Every named Repair 4 case (`repro/named-before.py`; after: `named-after.py`) | 46/75 as expected; the 29 R7/R8/R9 defects differ | 75/75 as expected |

### U2. Root cause and correction for each finding

**R7.**
- **Root cause.** `observation_value`/`equivalent`/`differences` (account3 lines 643–685) compared Python dictionaries with `==`/`!=`. Python treats `True == 1`, `False == 0` and `[True] == [1]` as true. Declared multisets were sorted, but the sorted lists were also compared with `==`.
- **Root cause, report side.** `differences` was the same comparison, so a type-only difference was also missing from the report. In X7e, `/urgency` was missing next to a genuine `/status/value` conflict.
- **Correction.** One function, `jeq(a, b)`, compares canonical JSON text (`scanon`, `json.dumps(sort_keys=True, ensure_ascii=False)`). It distinguishes every JSON type and ignores member order. A declared multiset compares the sorted canonical texts of its elements. `differences` checks every field member (`class`, `reason`, `expected`, `actual`) with `jeq`, or with the multiset rule at a multiset path. It also checks status and class, and it decides presence by membership. `equivalent(a, b)` is defined as `differences(a, b) == []`.
- **Scope of `jeq`.** It now decides every comparison of JSON values in the accounting: matched/mismatched field consistency, fingerprints, retry identity (execution, policy, binding, predictions), mapping (`kind`, `scope`, `from`, `declarationId`), `formatVersion` and `policy` (§U3).

**R8.**
- **Root cause.** `item.get("scope", "<absent>")`, `.get("from", …)`, `.get("declarationId", …)` and `case.get("class", …)` used the in-band marker `"<absent>"` for "missing", then skipped validation when the value equalled the marker. The missing case was already reported by the closed-member check, so a present `"<absent>"` was neither missing nor validated.
- **Correction.** Each of the four checks now runs when the member is present (`if "scope" in item:`), against the present value.
- **Fingerprint reads.** The same pattern in the fingerprint `scheme`/`sha256` reads only changed the diagnostic text (`missing` instead of `unsupported`) and never accepted an invalid value. It is corrected the same way.
- **Absent class.** An invalid or absent case class is passed to the item checks as "no class". No marker remains anywhere in the accounting, and AUDIT4 forbids the constant.

**R9.**
- **Root cause.** No rule refused strings that are not Unicode scalar sequences. Three operations then failed on them:
  - `sfp()` caught the AV-A3 fingerprint failure, and its fallback encoded the same text again (the reviewer's crash).
  - The matched-field check called `a3.canonical`, which sorts member names with a strict UTF-16 encoder (X9c crashed inside validation).
  - Unknown member names were interpolated raw into diagnostics (X9d).
- **Correction.** `unicode_diagnostics` is an iterative scan of the whole record (any depth) that runs first in `validate_record` (§U5). A violation refuses the record (`RETRY-REPORT-INVALID` inside `report`, `ATTEMPT-RECORD-INVALID` elsewhere; `ORIGINAL-INVALID` for the original). The report is then not admitted, so it is never compared, hashed or scored. `sfp` is the AV-A3 fingerprint with no fallback. The matched-field check uses `jeq`, which never encodes. A non-encodable name is reported at its containing object and never written into a diagnostic.

### U3. Broader accounting-boundary audit

Every comparison, presence test and operation on submitted data in `account3.py` was classified. Each site found is corrected in `account4.py` as shown; the generated sets of §U7 are the bounded check.

**Class A: host-language equality versus JSON equality.**

| Site (account3) | Status before | account4 |
|---|---|---|
| `observation_value`/`equivalent`/`differences` | **exploitable** (R7; X7a–X7e) | `jeq`/multiset rule per field member; `equivalent` = no differences |
| `norm_value` + `==` for declared multisets | **exploitable** (X7b) | sorted canonical texts |
| `same_value` (matched/mismatched field check), via `a3.canonical` | type-correct, but **crashes** on non-encodable names (class C) | `jeq`, never encodes |
| declared vs report fingerprints; retry `execution`, `binding`, `predictions == [baseline]`; original `predictions` | latent: values are validated fingerprints (strings only), so Python equality equalled JSON equality | `jeq` |
| `policy`, `formatVersion` (`rep.get(...) != "…"`) | latent: a non-string never equals the string | `jeq` |
| mapping `kind`/`scope`/`from`/`declarationId` (`ri.get(x) != oi.get(x)`) | latent after validation | `jeq` on present (validated) members |
| duplicate identity `scanon(record minus label)` | correct (canonical, member order ignored) | unchanged; G22 shows the order dependence it prevents |
| sequence-duplicate and id comparisons | correct: validated JSON integers (`type(v) is int`, booleans excluded) and identifiers | unchanged |
| verdict/count comparisons in report validation | correct: after membership / `is_int` checks | unchanged |

**Class B: an internal marker colliding with submitted data.**

| Site | Status before | account4 |
|---|---|---|
| `scope`, `from`, case `class` (`.get(…, "<absent>")`) | **exploitable** (R8) | membership |
| `declarationId` | **exploitable** (X8a, X8f: an invalid original eliminated a valid retry) | membership |
| fingerprint `scheme`/`sha256` | diagnostic text only (still refused) | membership |
| `g()` helper returning `None` for a missing member in retry identity | latent: both sides validated present | direct indexing of validated members |
| refused-entry echo `r.get("attemptId")`, `r.get("sequence")` | `null` for both missing and present-`null` | unchanged (Repair 3 projection); the diagnostics distinguish them (R8-28/R8-29); limitation §U13 |
| Repair 3 fault-only helpers (`r2_coverage`, `observations_lenient`, `LENIENT`) | used only under Repair 3 switches | removed with the Repair 3 switches (G17 has its own lenient reader) |

**Class C: data reaching an operation that cannot process it.**

| Site | Status before | account4 |
|---|---|---|
| `sfp` / `a3.fingerprint` and the fallback `hashlib.sha256(scanon(rep).encode())` | **crash** (R9) | validation first; no fallback |
| `a3.canonical` member-name sort (strict UTF-16) in `same_value` | **crash** in validation (X9c) | `jeq` |
| unknown member names in diagnostics (`closed`, envelope, `check_fp`) | **non-encodable diagnostic** (X9d) | `unknown_member()`: reported at the containing object |
| label, untested text, field paths, identifiers with lone surrogates | admitted silently (X9b) or refused only by accident | refused by the Unicode rule |
| `cu()` sort keys (`utf-16-be`, `surrogatepass`) | lossless, never raises | unchanged (AUDIT4 permits only `surrogatepass`) |
| `scanon` (`json.dumps(…, ensure_ascii=False)`) | never encodes | unchanged |
| deep nesting | `jsonable`/`vocab_value` bounded at 64 levels; `repr` for deeper values | unchanged; the Unicode scan is iterative. A 100-deep value is in every SUBST position. A 5 000-deep field value was also checked by hand (refused, no exception) |

Bounded generation (all from `cases4.py`, expectations from `oracle4.py`):
- TYPEEQ 900, TYPEEQ-ORIG 900, TYPEEQ-M 841, MSET 361 (class A).
- SUBST-RETRY 6 390 and SUBST-ORIGINAL 5 122 histories: every member at every level × 24 values plus 3 added names, no-ops skipped (classes B and C).
- MULTI 1 685 (class C with siblings).
- EQUIV-DIFF 2 102 white-box pairs.

### U4. JSON equality and difference-reporting rules

As expectations.md §2.1, implemented exactly:
- **Equality.** Two values are equal if and only if they have the same JSON type and value. Integers are compared exactly; an integral float is not an approved number and is refused by validation. Strings are compared as code-point sequences, with no normalization, trimming or case folding. Arrays are compared in order. Objects are compared by member set and values, ignoring member order. `null` differs from every present value, and a missing member differs from a present one.
- **Declared multisets.** These are the last path segments `causes`, `holes`, `unresolvedComponents`, `qualifications`, `codes` and `unresolvedBindings`, when both sides are arrays. They are equal if and only if the elements pair one-to-one under JSON equality. Each element is compared whole.
- **Difference report.** `differences(a, b)` lists `#status`, then `#class`, then every field path (UTF-16 order) that is present on only one side or whose `class`, `reason`, `expected` or `actual` differ. A conflict with a recovered item withholds `EVALUATED-RESULT-CONFLICT`; an inconsistency with an originally evaluated item withholds `ORIGINAL-RESULT-INCONSISTENT`. Diagnostic counts are kept, and the original measure never changes (Repair 3 §T3, J-R2-1).
- **Equivalence.** `equivalent(a, b)` is `differences(a, b) == []` by definition. EQUIV-DIFF checks the two against the oracle on 2 102 pairs.

### U5. Validation and Unicode handling rules

As expectations.md §2.2–§2.4:
- **Membership.** Every member is checked when present and reported `missing` when required and absent. Present `null`, `false`, `0`, `""`, `[]` and `{}` keep their meaning. `"<absent>"`, `"<missing>"`, `"!str:x"` and `"None"` are ordinary strings. Two equally invalid values never validate each other, because identity comparisons run only on validated values.
- **Unicode.** Every string value and member name at every depth must contain no unpaired surrogate. This is AV-A3 `strict()`'s `F-JSON` rule.
  - Codes: a violation inside `report` gives `RETRY-REPORT-INVALID`; anywhere else gives `ATTEMPT-RECORD-INVALID`; in the original it gives `ORIGINAL-INVALID`.
  - Diagnostic for a value: `<pointer>: string not UTF-8 encodable (unpaired surrogate)`.
  - Diagnostic for a name: `<pointer of the containing object>: member name not UTF-8 encodable (unpaired surrogate)`. An unknown non-encodable name is also reported as `<object>: unknown member (member name not UTF-8 encodable …)`.
  - Order: the rule runs before observation, hashing and scoring. Other structural diagnostics of the same record are still reported (R9-11).
  - There is no fallback, substitute identity, replacement character, removal or normalization. Valid supplementary and accented characters, and composed or decomposed forms, are kept and compared exactly.
- **Output.** Every diagnostic is UTF-8 encodable (DIAG-SAFE over every call). Echoed `attemptId`/`sequence` values are copied exactly, so the output round-trips through JSON exactly.

### U6. Requirement-to-check mapping

| Requirement (owner prompt; expectations) | Checks |
|---|---|
| R7 reviewer counterexamples and control | R7-01…R7-04 |
| R7 related cases (types, null, member/array order, nesting, multisets, later agreement, original inconsistency, malformed matched field) | R7-05…R7-21, R9-P3, R9-P4, TYPEEQ, TYPEEQ-ORIG, TYPEEQ-M, MSET |
| equivalence and difference report always agree | EQUIV-DIFF; every conflict/inconsistency `differences` compared in the named and generated projections |
| R8 reviewer counterexamples | R8-01…R8-05 |
| R8 related cases (retry-only and original-only sentinels, declarationId, fingerprints, sequence, retryOf, reason codes, missing members, legitimate `"<absent>"` text, falsy values) | R8-06…R8-33, SUBST-RETRY, SUBST-ORIGINAL |
| R9 reviewer counterexample | R9-01 |
| R9 related cases (low/high/embedded surrogates; names, nested names, deep values, label, attemptId, untested text, field path; multiple malformed retries; malformed first by sequence; malformed original; valid pairs and characters) | R9-02…R9-15, R9-P1…R9-P6, MULTI, SUBST-* |
| no exception for any supported input | NO-EXCEPTION (every call) |
| controlled diagnostics, no lossy identity | DIAG-SAFE, IDENT, AUDIT4 |
| caller data not mutated | NOMUTATE (every call) |
| reordering, serialization, repetition | MEMBER-ORDER, COPIES, PERMUTE, REPEAT |
| original never changes | ORIG-FIXED; every named projection's `original` |
| Repair 3 behaviour preserved | R3-REG (109/109 with account4) |
| historical Repair 3 result and its four accepted misses | HIST-R3 |
| no host identity, sentinel or lossy conversion in the accounting | AUDIT4 |

### U7. Frozen expectations and observed results

The expectations commit `01e167f8` holds 75 named cases (20 positive controls, 55 negative controls), 7 generated sets, 12 properties, HIST-R3 and 23 fault predictions. `check-a4-r4.py` compares observations with these files and never writes them.

Observed (`runs/run-final.txt`): **94/95 checks as predicted**:
- 75/75 named cases, each with the predicted projection and diagnostic location.
- TYPEEQ 900/900, TYPEEQ-ORIG 900/900, TYPEEQ-M 841/841, MSET 361/361.
- SUBST-ORIGINAL 5 122/5 122 (29 no-ops skipped).
- MULTI 1 685/1 685.
- EQUIV-DIFF 2 102/2 102.
- MEMBER-ORDER, COPIES, PERMUTE, REPEAT and ORIG-FIXED: 75/75 each.
- DIAG-SAFE, NOMUTATE and NO-EXCEPTION over 17 220 calls.
- IDENT over 75 views.
- AUDIT4 clean.
- R3-REG 109/109 (34 562 calls).
- HIST-R3 as recorded.

The one check not as predicted is **SUBST-RETRY: 6 385/6 390**. The 5 histories are the prediction error D-R4-P1 (§U10).

### U8. Accounting invariants and their controls

| # | Invariant | Result | Positive controls | Negative controls | Fault controls (detected) |
|---|---|---|---|---|---|
| I1 | different JSON types never equated | holds | R7-08, R7-10, R7-12; 32 equal TYPEEQ pairs | R7-01…R7-07, R7-11, R7-21; 868 unequal TYPEEQ pairs | G01, G02, G18 |
| I2 | equivalence agrees with the differences | holds | EQUIV-DIFF equal pairs | EQUIV-DIFF unequal pairs | G03 |
| I3 | member reordering never changes an outcome | holds | MEMBER-ORDER, R7-08, R8-33 | — | G22 |
| I4 | ordinary array order significant | holds | R7-12 | R7-09 | G01 |
| I5 | multisets: order insignificant, multiplicity and type significant | holds | R7-13, R7-16; 23 equal MSET pairs | R7-14, R7-15, R7-20; 338 unequal | G04, G05 |
| I6 | missing members not supplied by sentinels | holds | R8-12…R8-15, R8-20, R8-32 | R8-01…R8-11, R8-24…R8-27, R8-30, R8-31 | G06, G07, G08 |
| I7 | invalid originals never claim | holds | R8-22, R8-23 | R8-01…R8-05, R8-10, R8-11, R8-24, R9-08, R9-14; 4 721 SUBST-ORIGINAL | G06–G11 |
| I8 | invalid retries never supply or conflict | holds (SUBST-RETRY's 5 deviations are refused with one extra code, §U10) | R9-P1, R9-P2, R9-P5, R9-P6 | R8-06…R8-09, R9-01…R9-15; MULTI | G14, G15, G17 |
| I9 | a malformed retry cannot eliminate a valid sibling | holds | MULTI (a1 supplies whenever present) | R9-01, R9-12, R9-13 | G16 |
| I10 | genuine conflicts/inconsistencies always withhold | holds | R7-10, R7-19 | R7-01…R7-21 | G18 |
| I11 | a later agreement does not erase a conflict | holds | — | R7-17 | (extra failure under G01, G03, G18) |
| I12 | the original never changes | holds | ORIG-FIXED | — | G19 (charged to the author: R3-REG, TYPEEQ, MULTI) |
| I13 | direct, deep-copied, shared and JSON round-tripped histories agree | holds | COPIES | — | G22 (extra) |
| I14 | no supported JSON input raises | holds | NO-EXCEPTION | — | G12, G13 |
| I15 | repeated runs deterministic | holds | REPEAT; two complete runs identical apart from timings (§U15) | — | — (limitation §U13) |
| I16 | caller data never mutated | holds | NOMUTATE | — | G20 |
| I17 | malformed Unicode causes no lossy identity and no unsafe diagnostic | holds | IDENT, DIAG-SAFE, R9-P1…R9-P6 | R9-01…R9-15 | G14, G15, G21 |

### U9. Deliberate faults

Each fault is a switch in `account4.py` that runs in its own process.
- **Detected** means the switch hit and at least one check failed.
- **As predicted** additionally requires all of these:
  - every predicted check failed in the predicted mode (`wrong` = at least one non-exception wrong outcome, beyond the clean run's own failures; or the named exception);
  - no other switch hit;
  - the clean run after the campaign is identical to the first.

Setup errors, compilation errors and unrelated exceptions never count as `wrong`.

| Fault | Hits | Detected | Predicted checks failing | As predicted | Extra failing checks |
|---|---|---|---|---|---|
| G01 Python `==` in equivalence and differences | 196 | yes | 11/11 | yes | R7-17 |
| G02 containers compared with `==` | 113 | yes | 8/8 | yes | — |
| G03 differences with `!=`, equivalence correct | 166 | yes | 11/11 | yes | R7-17 |
| G04 multiset ignores type | 75 | yes | 4/4 | yes | — |
| G05 multiset ignores multiplicity | 62 | yes | 3/3 | yes | — |
| G06 `scope` sentinel | 402 | yes | 6/6 | yes | — |
| G07 `from` sentinel | 402 | yes | 6/6 | yes | — |
| G08 case `class` sentinel | 365 | yes | 2/2 | yes | — |
| G09 missing members not reported | 691 | yes | 4/4 failing | **no** (D-R4-P2) | R8-16, R8-18, MEMBER-ORDER, COPIES, PERMUTE, REPEAT, ORIG-FIXED, R3-REG, NO-EXCEPTION |
| G10 missing field member read as null | 138 | yes | 4/4 | yes | R8-18, R3-REG |
| G11 `false`/`0` counted as missing | 785 | yes | 8/8 | yes | R7-04 |
| G12 string values not Unicode-checked | 3 384 | yes | 6/6 (R9-01, SUBST-RETRY by `UnicodeEncodeError`) | yes | 14 (R9-02, -04, -08, -11…-15, SUBST-ORIGINAL, MEMBER-ORDER, COPIES, PERMUTE, REPEAT, ORIG-FIXED) |
| G13 member names not Unicode-checked | 1 274 | yes | 2/2 (R9-03 by `UnicodeEncodeError`) | yes | R9-12, SUBST-RETRY, SUBST-ORIGINAL, MULTI, MEMBER-ORDER, COPIES, PERMUTE, REPEAT, ORIG-FIXED |
| G14 unchecked values + substitute fingerprint | 5 966 | yes | 5/5 | yes | 10 (R9-04, -06, -08, -10…-15 subset, SUBST-ORIGINAL) |
| G15 U+FFFD replacement | 3 759 | yes | 6/6 | yes | 13 (R9-03…R9-15 subset, SUBST-ORIGINAL) |
| G16 malformed sibling suppresses the view | 2 616 | yes | 5/5 | yes | 10 (R9-03…R9-15 subset) |
| G17 RRI-only retry admitted | 8 799 | yes | 4/4 | yes | 26 (R7-20, R8-07…R8-27 subset, R9-01…R9-15 subset, properties, R3-REG, NO-EXCEPTION) |
| G18 type-only conflict does not withhold | 136 | yes | 10/10 | yes | R7-17 |
| G19 rank-4 items charged to the author | 89 179 | yes | 6/6 | yes | 66 (nearly every view-producing check) |
| G20 caller's original mutated after the result | 30 907 | yes | 1/1 | yes | MEMBER-ORDER, COPIES, PERMUTE, IDENT, R3-REG |
| G21 raw non-encodable name in a diagnostic | 1 310 | yes | 1/1 | yes | — |
| G22 member order decides duplicate identity | 22 | yes | 1/1 | yes | COPIES |
| G23 admitted retries in input order | 223 | yes | 1/1 | yes | R3-REG |

**Fault detection: 23/23. Prediction accuracy: 22/23.** The clean run after the campaign was identical to the first. Full lines, including the complete extra-failure lists: `runs/run-final.txt`.

### U10. Prediction deviations (recorded; expectations not edited)

- **D-R4-P1: SUBST-RETRY, 5 of 6 390 histories.** The value at `/sequence` of the retry was replaced by `"\ud800"`, `"\udc00"`, `"x\udbffy"`, `{"\ud800": 0}` or `["\udfff"]`. Observed: refused `[ATTEMPT-RECORD-INVALID, ATTEMPT-SEQUENCE-INVALID]`, with the sibling supplying at `8/8`. The oracle predicted `[ATTEMPT-SEQUENCE-INVALID]` only.
  - **Why the oracle missed.** The oracle's `/sequence` rule covered only the sequence contract and did not apply the Unicode rule of expectations §2.3 at that position. §2.3 states that a violation anywhere in the envelope outside `report` is `ATTEMPT-RECORD-INVALID`, so the observed codes are the written rule applied to a value that breaks both contracts.
  - **Unaffected.** The outcome, the sibling's recovery, the location and the score match the prediction. Only the refusal's code list has one more code.
- **D-R4-P2: G09 on R8-19.** G09 (missing members not reported) was detected, and R8-17, SUBST-RETRY and SUBST-ORIGINAL failed with wrong outcomes as predicted. R8-19 (untested field without `expected`) failed only by `KeyError`.
  - **Why the prediction missed.** It assumed account3's order, where `expected` is read only for matched, mismatched and unsupported fields. `account4.validate_fields` reads both values before testing the class, so the missing member raises instead of passing.
  - **Not adjusted.** The implementation was not changed to fit the prediction; the behaviour difference exists only under the fault switch.

No other check or fault differed from its prediction.

### U11. Historical compatibility

- **HIST-R3.** `repair-3/check-a4-r3.py` runs unchanged as a subprocess. It exits 1, and its 160 output lines equal `repair-3/runs/run-final.txt` apart from timings.
  - The failing lines are exactly faults F14, F17, F18 and F24 (D-R3-P1…P4), and no check fails.
  - Summary: `check-a4-r3: 148/152 as predicted (110/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)`.
  - Its prerequisites reproduce `check-a4.py` 11/11, Repair 1 76/76 (12 faults) and Repair 2 85/85 (18 faults).
  - HIST-R3 accepts the nonzero exit only with this exact content. Any other failing line, count or output line is reported as a new failure.
- **R3-REG.** The Repair 3 suite runs unchanged with its accounting bound to `account4.py`: 109/109 checks (AUDIT-IDENTITY parses `account3.py` and is replaced by AUDIT4). This includes its named R3–R6 cases, the generated matrix, the malformed-record catalogue and INV-01…INV-18.
- **Unchanged files.** Original, Repair 1, Repair 2 and Repair 3 evidence and the AV-A3 accepted formats are byte-identical (`git diff 3ef6c57c -- artifacts ':(exclude)artifacts/AV-A4/repair-4' ':(exclude)artifacts/AV-A4.md'` is empty, and `git diff 3ef6c57c -- artifacts/AV-A4.md` adds lines only: this section).

### U12. Additional defects found and repaired

| # | Defect (account3) | Found by | Repair |
|---|---|---|---|
| A1 | a type-only difference from an originally evaluated item was not an inconsistency | X7c | §U2 R7 |
| A2 | a genuine conflict's difference report omitted type-only parts | X7e | §U2 R7 |
| A3 | a retry-only sentinel was refused as `RETRY-MAPPING-DIFFERS`, not as structurally invalid | X8b, X8d | §U2 R8 |
| A4 | `declarationId` `"<absent>"` on an unevaluated original item was accepted, and the valid retry was refused | X8f | §U2 R8 |
| A5 | fingerprint `scheme`/`sha256` `"<absent>"` reported as `missing` | audit (class B) | membership |
| A6 | a lone surrogate in a label or untested text was admitted | X9b | Unicode rule |
| A7 | a lone surrogate in a nested member name crashed validation (`a3.canonical`) | X9c | `jeq` in the field check |
| A8 | non-encodable member names written into diagnostics | X9d | `unknown_member()` |
| A9 | (found after the expectations commit, by the first `--quick` run) removing the required reason of a classed case (`engine-defect` without `ENGINE-DEFECT`) was diagnosed only at `…/class`, so the refusal was not located at the removed reason | SUBST-ORIGINAL location requirement | a second diagnostic `…/reasons: ENGINE-DEFECT required by class engine-defect is absent` |
| A10 | (checker, same run) AUDIT4 flagged the U+FFFD constant in the G15 helper outside its fault branch | AUDIT4 | the constant moved into the `if FAULT == "G15"` branch |

Both post-expectation corrections (A9, A10) were made before the first complete run (`runs/run-1.txt`). Neither changes a prediction, an expectation file or an oracle.

### U13. Remaining limitations and reviewer judgments

- **Bounded generation.** Generated sets are bounded and single-position (SUBST mutates one place at a time). Combined defects are covered only by named cases and MULTI.
- **Determinism across processes.** REPEAT compares runs within one process. Determinism across processes is shown by the two complete runs (§U15). No fault targets REPEAT.
- **Echoed nulls.** A refused record's echoed `attemptId`/`sequence` is `null` both for a missing member and for a present `null` (Repair 3 projection, unchanged). The diagnostics distinguish them.
- **Deep nesting.** Inputs nested beyond Python's own `repr` limits were not tested beyond 5 000 levels. Such inputs cannot come from the standard JSON parser.
- **Unchanged outputs.** Unknown member names that are valid Unicode are still written raw in diagnostics (Repair 3 behaviour), and member names containing `/` or `~` are not escaped in diagnostic pointers (Repair 3 convention).
- **J-R4-1 (for the reviewer).** A non-encodable value at an envelope position that has its own code (for example `/sequence`) receives both codes (§U10 D-R4-P1). This follows the written rule; the reviewer may judge whether one code should dominate.
- **J-R4-2 (for the reviewer).** The Unicode rule applies to attempt records and the baseline only. `keys` are validated as AV-A3 identifiers (ASCII), so they cannot carry surrogates.
- **Unavailable runtimes.** Node 22 and Node 24 are not installed. Only Node v20.20.0 was available; `npx node@22` is denied by policy.

No owner decision is raised. D-AV-08 stays `proposed`.

### U14. Reproduction commands

From the pack folder (`docs/superpowers/records/pathway-language/authoring-validation`):

```
python3 -B artifacts/AV-A4/repair-4/write-expected.py --check
python3 -B artifacts/AV-A4/repair-4/check-a4-r4.py          # about 25 min on 8 processes; includes HIST-R3
python3 -B -O artifacts/AV-A4/repair-4/check-a4-r4.py
python3 -B artifacts/AV-A4/repair-4/check-a4-r4.py --quick  # development mode only
python3 -B artifacts/AV-A4/repair-4/repro/reviewer-r7.py            # before
python3 -B artifacts/AV-A4/repair-4/repro/reviewer-r7-after.py
python3 -B artifacts/AV-A4/repair-4/repro/reviewer-r89.py           # before (raises)
python3 -B artifacts/AV-A4/repair-4/repro/reviewer-r89-after.py
python3 -B artifacts/AV-A4/repair-4/repro/reviewer-r89-after-verbatim.py
python3 -B artifacts/AV-A4/repair-4/repro/extra-repro.py [artifacts/AV-A4/repair-4/account4.py]
python3 -B artifacts/AV-A4/repair-4/repro/named-before.py
python3 -B artifacts/AV-A4/repair-4/repro/named-after.py
python3 -B artifacts/AV-A4/repair-3/check-a4-r3.py          # historical: 148/152, exit 1
```

### U15. Verification

| Command (Node v20.20.0, Python 3.12.3, 8 processes on a shared host) | Result |
|---|---|
| `python3 -B artifacts/AV-A4/repair-4/check-a4-r4.py` (from the pack folder) | `check-a4-r4: 117/119 as predicted (94/95 checks, 22/23 faults, clean rerun 1/1); not as predicted: ['SUBST-RETRY', 'G09']`, exit 1. The two misses are the recorded prediction errors D-R4-P1 and D-R4-P2 (§U10). Fault detection 23/23; HIST-R3 as recorded. Output: `repair-4/runs/run-final.txt` (clean run 193 s, fault campaign 593 s) |
| `python3 -B -O …/check-a4-r4.py` (asserts stripped) | `runs/run-final-O.txt`: identical to `run-final.txt` apart from the `optimize` flag and timings; neither `account4.py` nor the checker uses `assert` (AUDIT4) |
| Determinism | three complete runs with unchanged code (`runs/run-1.txt`, `run-final.txt`, `run-final-O.txt`): every line identical apart from timings `NN.N s` and the `optimize` flag |
| `repair-4/write-expected.py --check` | `write-expected: expected.json equal` |
| `repro/` before and after scripts | outputs as committed (§U1) |
| `repair-3/check-a4-r3.py` (historical) | run inside HIST-R3: exit 1, `148/152`, the four accepted misses only, every line equal to `repair-3/runs/run-final.txt` apart from timings |
| `check-pack.py`; `--base b629f791ee36c2f58055ee94f24a6ae9286c9e36`; `--next`; `git diff --check`; `.github/scripts/ppl-whitespace.sh` | at the candidate: `check-pack: PASS` (402 paths against origin/main); `check-pack: PASS` (28 paths since the claim base); `--next` prints `EXECUTE AV-B1a` (AV-A4 is not offered while in progress); `git diff --check` clean; `PASS: no whitespace errors`. At the submission: see the submission commit body and the TRACKER line |
| Fresh clone of the candidate from the remote, `npm ci --offline --ignore-scripts` and build of `libs/pathway-language`, then the checker | performed after the candidate is pushed; the result is in the submission commit body and in §U16 |

Not run: Node 22 and Node 24 (not installed; `npx node@22` is denied by policy). No package test suite was run, because no package code changed.

### U16. Fresh-clone reproduction (submission)

- **Clone.** `Prism-Clinical/prism-graphql` was cloned from GitHub into a new scratch folder and checked out at candidate `7c679caf5e4d1b3c3d482eb70821a22c5a091a31`.
- **Build.** `npm ci --offline --ignore-scripts --prefix libs/pathway-language` exited 0, and `npm run build` exited 0.
- **Checker.** `python3 -B artifacts/AV-A4/repair-4/check-a4-r4.py` was run from the clone's pack folder: `check-a4-r4: 117/119 as predicted (94/95 checks, 22/23 faults, clean rerun 1/1); not as predicted: ['SUBST-RETRY', 'G09']`, exit 1. Every line is identical to `runs/run-final.txt` apart from timings.
  - This is the fourth complete run with unchanged code.
  - HIST-R3 inside it ran the clone's `repair-3/check-a4-r3.py` and its prerequisites against the clone's build: exit 1, `148/152`, failing faults F14, F17, F18 and F24 only.
- **Other scripts.** `write-expected.py --check` gives `expected.json equal`.
  - `reviewer-r7.py`, `reviewer-r7-after.py`, `reviewer-r89-after.py`, `named-before.py`, `named-after.py` and `extra-repro.py` (both modules): outputs identical to the committed files.
  - `reviewer-r89-after-verbatim.py`: identical apart from absolute paths in the traceback.
  - `reviewer-r89.py`: the same `UnicodeEncodeError` (exit 1).

## Repair 5

Date: 2026-12-23. Review: independent re-review 4 (commit `42ed747b`, changes-requested) of Repair 4 submission `835a93a8`. Its blocking findings and optional improvement:
- **R10:** reversing the envelope's members changes a duplicate into a conflict when a valid field is nested 57–64 levels.
- **R11:** handling an already-rejected retry can abort accounting (`RecursionError` in `repr`, `ValueError` from decimal conversion of a huge integer).
- **R12:** a top-level member named `report/abc` or `report:foo` makes an envelope defect look like a report defect.
- **O1 (optional):** the historical regression check compared the runtime header literally.

Executor: AV-A4 Repair 5 execution agent (a Claude Code subagent session). It is not the reviewer.

| Commit | SHA |
|---|---|
| Pre-claim head (= the review commit) | `42ed747b85259da92141f122efceb159b485d164` |
| Claim (TRACKER `changes-requested → in-progress`) | `177c6735e8aa91392416eebab4f0d9470977bbe0` |
| Expectations, committed before `account5.py` or `check-a4-r5.py` existed: `repair-5/expectations.md`, `controls5.py`, `repro/` (before scripts and outputs) | `1e56f1fba18eb948fc641e8555a155d14bc3f205` |
| Candidate: `account5.py`, `check-a4-r5.py`, `repro/` after outputs, `runs/`, this section | the commit that adds this section (SHA in the submission commit body and TRACKER history) |
| Submission: TRACKER `in-progress → in-review` and the fresh-clone result in §V11 | the commit after the candidate |

Everything above `## Repair 5` stays as written, including Repairs 1–4, their checkers, frozen expectations and runs, and the recorded deviations D-R3-P1…P4 and D-R4-P1/P2. Where this section changes a rule, this section governs; it changes only duplicate-identity text (§V2 C1) and diagnostic ownership and pointer spelling (§V2 C2). Settled by re-review 4 and preserved: R3–R9 resolved; D-R3-P1…P4, D-R4-P1, D-R4-P2 accepted prediction errors; J-R3-1, J-R4-1, J-R4-2 consistent with the accepted requirements. Q1/Q2 applied as recorded; scoring, recovery, conflict and inconsistency withholding unchanged; the 64-level field-value limit, the JSON vocabulary and the identifier rules unchanged. D-AV-08 stays `proposed`; the SPEC §6.10 planning amendment stays deferred. All data are synthetic.

- `repair-5/account5.py` is the reference accounting: `repair-4/account4.py` (unedited) with the corrections of §V2. The Repair 4 fault switches G01–G23 are kept unchanged so the Repair 4 suite runs against it.
- `repair-5/check-a4-r5.py` is the **normative Repair 5 verification suite**, including the portable historical comparison (O1).

### V0. The rules in plain words

- Two records with the same attempt ID are duplicates exactly when they are the same JSON value apart from their display label: member order never matters at any depth, array order matters, and `true`, `1` and `"1"` differ. This now holds at every nesting the contract allows.
- A record that is already refused is never rendered recursively and no integer is converted to a long decimal string; refusal is ordered deterministically and never stops the accounting of other attempts.
- Whether a Unicode defect belongs to the report or to the envelope is decided by where the value actually sits. A pointer writes `~` as `~0` and `/` as `~1` inside member names.

### V1. Reproductions, before and after

Run from the pack folder, Python 3.12.3. "Before" is `repair-4/account4.py`; "after" is `repair-5/account5.py`.

| Reproduction | Before | After |
|---|---|---|
| Re-review 4 block verbatim (`repro/reviewer-r4.py`; after: `reviewer-r4-after.py`, module path only) | R10 depth 56 duplicate ×2 both orders; 57, 63, 64 duplicate as given, **conflict** when the envelope is reversed. R11 5 000-deep: refused, sibling `8/8` (3.12.3; re-review 4 saw `RecursionError` on 3.10.5); `10**5000`: **`ValueError`**. R12 `other`: `ATTEMPT-RECORD-INVALID`; `report/abc`, `report:foo`: **+ `RETRY-REPORT-INVALID`**. 991-deep parser-accepted: conflict ×2 + record-invalid, no view (`reviewer-r4-before.txt`) | all eight R10 lines duplicate ×2; both R11 lines `[['RETRY-REPORT-INVALID']] 8/8`; all three R12 lines `[['ATTEMPT-RECORD-INVALID']] 8/8`; 991-deep unchanged (`reviewer-r4-after.txt`) |
| 37 focused controls (`repro/controls-run.py <module>`) | 24/37 as expected; the 13 that differ are the defects, incl. **`RecursionError`** at 20 000 levels (3.12.3's `repr` overflows between 5 000 and 20 000) (`controls-before.txt`) | 37/37 (`controls-after.txt`) |
| O1 (`repro/o1-before.py`): Repair 4's `hist_r3_finish` on the recorded Repair 3 run with only the header changed to `node v24.12.0; python 3.10.5` | `FAIL HIST-R3: output differs … at line 1 (160 vs 160 lines)` (`o1-before.txt`) | the new comparison accepts it as `runtime-only` (H-RUNTIME-R3) and accepts the matching Repair 4 output as the accepted deviation `A-R4-HDR` (H-R4-116) |

**Parser versus accounting.** The 5 000- and 20 000-deep values and `10**5000` are built directly as Python values, not parsed, so the after results show the accounting handling them whatever a JSON parser would accept. The 991-deep case is the only parser-produced one; no parser rejection is counted as accounting evidence. Python 3.10 is not installed, so the reviewer's 3.10.5 `RecursionError` was not rerun; R11-DEEP20000 is the same defect class on 3.12.3.

### V2. Root causes and corrections

**C1 (R10, R11).**
- **Root cause.** account4 `scanon` used canonical JSON only when `jsonable` found nesting ≤ 64 counted from the **whole** value, else `"!type:" + repr(v)`. Duplicate identity and the refused-entry sort key pass whole records, so a field nested 57–64 levels (valid: the field limit counts from the field value) reached `repr`, which keeps insertion order (R10), recurses (R11 deep) and, below the threshold, `json.dumps` converted every integer to decimal (R11 `10**5000`).
- **Correction.** `scanon` is one explicit-stack encoder. For JSON values at any depth it yields exactly `json.dumps(v, sort_keys=True, ensure_ascii=False, separators=(",", ":"))` (ENCODER-EQ: 280 values), so every existing comparison and ordering is unchanged. Integers longer than 1 920 bits (decimal < 640 digits, Python's smallest allowed digit limit) are written `!int:x<hex>` (no decimal conversion; no JSON text starts with `!`). Non-finite floats, tuples, sets, non-string-keyed dictionaries and bytes get tagged structural texts; any other non-JSON object gets its type name. `repr` is no longer used (AUDIT5). Recursion and digit limits are untouched; no digest, fingerprint or field limit changed.

**C2 (R12).**
- **Root cause.** `validate_record` assigned Unicode diagnostics to the report by the rendered prefixes `/report:` and `/report/`, and member names were written unescaped.
- **Correction.** `unicode_located` carries, on its explicit stack, the top-level member under which each violation lies; the report owns a violation exactly when that member is `report`. `ptok` escapes member names (`~` → `~0`, then `/` → `~1`) in every rendered pointer, including unknown-member diagnostics. Non-encodable member names remain reported at the containing object and never written. Independent rules still add their own codes (R12-SEQ keeps `ATTEMPT-RECORD-INVALID` + `ATTEMPT-SEQUENCE-INVALID`, J-R4-1).

**C3 (O1).** `check-a4-r5.py` runs the unedited Repair 3 and Repair 4 checkers (`python3 -B`, the recorded optimization mode) and compares their output with `repair-3/runs/run-final.txt` and `repair-4/runs/run-final.txt` (§V4). No historical file is edited.

### V3. Focused controls and properties

The 37 controls, their exact expected projections and their reasons are in `controls5.py` and expectations §4. Observed: all 37 as expected, in every run.
- **R10 (13):** depths 56/57/63/64 as given and with the envelope reversed → duplicate ×2; 60-level objects reversed at every level → duplicate; nested `0`/`1`, `true`/`1` and `[0,1]`/`[1,0]` → conflict ×2; label-only difference → duplicate.
- **R11 (13):** 5 000-deep, 20 000-deep and `10**5000` malformed retries → refused `RETRY-REPORT-INVALID` at `…/fields/0/actual`, sibling `8/8`; parser-accepted 991-deep → conflict ×2 + `/extra`; malformed member of a conflicting group and two equal malformed records (deep and huge integer, members reversed) → conflict / duplicate + report-invalid, sibling `8/8`; field at 64 admitted `8/8`, at 65 refused (alone: no view; with sibling: `8/8`); 2⁵³−1 and −(2⁵³−1) admitted, 2⁵³ refused.
- **R12 (11):** `other`, `report/abc`, `report:foo`, `report~foo`, `report~1/x` → `ATTEMPT-RECORD-INVALID` only, pointers `/other`, `/report~1abc`, `/report:foo`, `/report~0foo`, `/report~01~1x`, sibling `8/8`; non-encodable name at the top level → envelope at `""`, inside `report` → report at `/report`; nested report string and report member `x/y` → `RETRY-REPORT-INVALID` at `…/reason` and `/report/x~1y`; invalid sequence → both codes; U+1F600 in label and report admitted `8/8`.
- **Properties (all 37 controls, 187 calls):** NO-EXCEPTION, NOMUTATE, PERMUTE (every retry order), REPEAT, ORIG-FIXED, DIAG-SAFE all pass. REVIEWER-AFTER (14 lines exact), ENCODER-EQ (280 values), AUDIT5 pass.

### V4. O1: portable historical comparison

`hist_compare` (in `check-a4-r5.py`):
1. Line 1 must match `node v<x.y.z>; python <x.y.z>; optimize <d>` exactly, name the runtime the harness measured (`node --version`, `platform.python_version()`) and show `optimize 0`. The version values may differ from the reference.
2. Every other line must equal the reference after the existing timing substitution `\d+\.\d s` only.
3. Independently: exit code, empty stderr, summary line, the exact set of `FAIL` lines and the fault-line counts (Repair 3: 33 fault lines, each with hits and a failing check, failing F14 F17 F18 F24; Repair 4: 23 `detected yes`, campaign `detected 23/23`, failing `SUBST-RETRY` and `fault G09`).
4. **Accepted deviation A-R4-HDR** (only when the header versions differ from the reference's `v20.20.0`/`3.12.3`): Repair 4 may show `FAIL HIST-R3: output differs … at line 1 (160 vs 160 lines)` and `116/119 … ['SUBST-RETRY', 'HIST-R3', 'G09']` — the 116/119 of re-review 4. Repair 4's checker does not print the Repair 3 diff, so the substantive Repair 3 lines are covered by the separate Repair 3 comparison of the same run. Any other form is a regression.

Controls on the recorded runs (22, all as expected): accepted — references (`exact`), runtime-only header changes for both (`runtime-only`), the 116/119 form under a different runtime (`A-R4-HDR`), changed timings (`exact`); rejected — the 116/119 form under the reference runtime, a HIST-R3 discrepancy at line 5, `optimize 1` (both), a changed substantive line (both), an additional failing check with its summary (both), exit 0 and 2, missing, malformed, extra-field and wrong-runtime headers, non-empty stderr.

Fresh runs on this host (Node v20.20.0, Python 3.12.3 = the reference runtime): HIST-R3 and HIST-R4 accepted as `exact` (§V6). A runtime different from the reference is exercised only by the recorded-output controls above.

### V5. Faults: planned versus observed

Each fault runs the 37 controls and 22 historical controls in-process; detection requires a hit, exactly the predicted failing controls with the predicted mode, no other switch hit, and an identical clean run afterwards (CLEAN-RERUN).

| Fault | Reintroduced defect | Predicted = observed failing (mode) | Hits |
|---|---|---|---|
| F01 | `ident` uses insertion-order `repr` for records nested > 64 | R10-57/63/64-REV, R10-NEST-REV, R11-DUP-SAME (wrong: conflict) | 52 |
| F02 | `ident` ignores content nested deeper than 16 levels | R10-CONTENT, R10-TRUE1, R10-ARRAY (wrong: duplicate) | 60 |
| F03 | refused-entry key rendered recursively | R11-DEEP5000, R11-DEEP20000, R11-NEAR, R11-DUP-CONFLICT, R11-DUP-SAME (`RecursionError`) | 5 |
| F04 | integers always converted to decimal | R11-INT, R11-DUP-SAME-INT (`ValueError`) | 2 |
| F05 | ownership from rendered prefixes | R12-COLON (wrong: extra `RETRY-REPORT-INVALID`) | 1 |
| F06 | member names unescaped | R12-SLASH, R12-TILDE, R12-BOTH, R12-NESTED-SLASH (wrong pointer) | 8 |
| F07 | historical header compared literally | H-RUNTIME-R3, H-RUNTIME-R4, H-R4-116 (wrong: rejected) | 4 |
| F08 | historical line comparison skipped (counts kept) | H-SUBST-R3, H-SUBST-R4, H-R4-116-LINE5 (wrong: accepted) | 7 |

8/8 detected as predicted. F05 is caught only by `report:foo`, because with C2's escaping `report/abc` no longer renders with a `/report/` prefix (predicted). F01's R11-DUP-SAME failure relies on 3.12.3's `repr` handling 5 000 levels (on 3.10 it would raise instead).

### V6. Regression and historical results

- **R4-REG.** The unedited Repair 4 suite with its accounting bound to `account5.py`: 92/93 checks pass (17 220 calls); the one failure is SUBST-RETRY, with a note byte-identical to `repair-4/runs/run-final.txt` (D-R4-P1, 5 of 6 390); R3-REG inside it 109/109 (34 562 calls). AUDIT4 (parses `account4.py`) and HIST-R3 are excluded; AUDIT5 applies AUDIT4's rules to `account5.py`. The escaping change and the new encoder change no Repair 3 or Repair 4 result.
- **HIST-R3 / HIST-R4.** Run fresh by `check-a4-r5.py` (unedited checkers, `python3 -B`). Repair 3: exit 1, every line equal to the recorded run apart from timings, `check-a4-r3: 148/152 as predicted (110/110 checks, 29/33 faults, 8/8 prerequisites, clean rerun 1/1)`, 33 fault lines all with hits and a failing check, failing exactly F14 F17 F18 F24 (D-R3-P1…P4). Repair 4: exit 1, every line equal apart from timings, `check-a4-r4: 117/119 as predicted (94/95 checks, 22/23 faults, clean rerun 1/1); not as predicted: ['SUBST-RETRY', 'G09']`, detected 23/23 (D-R4-P1, D-R4-P2). The 116/119 of re-review 4 is the accepted deviation A-R4-HDR, which this host does not produce (same runtime as the reference); its recognition is shown by H-R4-116 and its limits by H-R4-116-SAMEHDR and H-R4-116-LINE5.
- **Earlier examples.** The original AV-A4 worked examples and the original-versus-revised prediction accounting run inside HIST-R3's prerequisites (`check-a4.py` 11/11, Repair 1 76/76, Repair 2 85/85), unchanged.
- **Unchanged files.** `git diff 42ed747b -- artifacts ':(exclude)artifacts/AV-A4/repair-5' ':(exclude)artifacts/AV-A4.md'` is empty; `artifacts/AV-A4.md` only gains this section.

### V7. Prediction deviations

None. Every check, control and fault matched its prediction on the first complete run and on the earlier `--quick` development run.

Post-expectation changes to the checker or implementation before the first complete run: none to predictions, controls or expectations. During development, `account5.py` replaced an identity sentinel (`object()` compared with `is`) and an exact-type test by a stack flag and `isinstance`, so that AUDIT5 (AUDIT4's identity rule) holds; and three cosmetic checker edits (a stray `if True`, use of `sys.executable` for the historical children, `re` imported directly). All were made before the first `--quick` run.

**Post-run checker fix (disclosed).** The first complete run (`check-a4-r5: 80/80`, exit 0) and its `-O` companion printed two historical-control notes cut at 300 characters with a trailing blank, which `git diff --check` rejects. `show()` now strips trailing whitespace from each printed line; no check, comparison, prediction or control changed. Those two outputs were not committed (kept in the executor's scratch folder); `runs/run-final.txt` and `runs/run-final-O.txt` are the complete reruns with the fixed checker, and they are identical to the first run line for line apart from the stripped blanks and timings.

### V8. Remaining limitations and judgments

- **Runtimes.** Only Python 3.12.3 and Node v20.20.0 exist on this host; Python 3.10 and Node 22/24 were not exercised (no interpreter downloads). Runtime differences are exercised through the recorded-output controls only.
- **Optimized mode.** The historical checkers are always run at optimization 0 (their recorded mode). The `-O` run of `check-a4-r5.py` covers the new checks and compares the historical outputs captured by the ordinary run (`--hist-from`).
- **Non-JSON Python values** other than the tagged kinds are identified by type name only. They are outside the JSON-compatible input contract, every position validates its type, and every member of a duplicate group is refused whether it is called a duplicate or a conflict.
- **Huge integers.** Integers over 1 920 bits are tagged hexadecimal text. Such values are never valid (the vocabulary limit is 2⁵³−1), so the text only affects identity among refused records and the refused-order tie-break.
- **J-R5-1 (for the reviewer).** C2 escapes member names in unknown-member diagnostics too (the Repair 4 §U13 "unescaped" limitation is withdrawn); no Repair 3 or 4 expectation changed.
- **J-R5-2 (for the reviewer).** Fault runs exclude REVIEWER-AFTER, the properties, R4-REG and the historical runs (expectations §6).

No owner decision is raised. D-AV-08 stays `proposed`.

### V9. Reproduction commands

From the pack folder:

```
python3 -B artifacts/AV-A4/repair-5/check-a4-r5.py                      # about 25 min; runs both historical checkers
python3 -B artifacts/AV-A4/repair-5/check-a4-r5.py --save-hist DIR      # same, keeps the historical outputs
python3 -B -O artifacts/AV-A4/repair-5/check-a4-r5.py --hist-from DIR   # optimized; compares the captured outputs
python3 -B artifacts/AV-A4/repair-5/check-a4-r5.py --quick              # development mode only
python3 -B artifacts/AV-A4/repair-5/controls5.py
python3 -B artifacts/AV-A4/repair-5/repro/reviewer-r4.py                # before
python3 -B artifacts/AV-A4/repair-5/repro/reviewer-r4-after.py
python3 -B artifacts/AV-A4/repair-5/repro/controls-run.py artifacts/AV-A4/repair-4/account4.py
python3 -B artifacts/AV-A4/repair-5/repro/controls-run.py artifacts/AV-A4/repair-5/account5.py
python3 -B artifacts/AV-A4/repair-5/repro/o1-before.py
```

### V10. Verification

| Command (Node v20.20.0, Python 3.12.3, 8 cores, shared host) | Result |
|---|---|
| `python3 -B artifacts/AV-A4/repair-5/check-a4-r5.py --save-hist <scratch>` (pack folder) | `check-a4-r5: 80/80 as predicted (72/72 checks incl. 2 historical, 8/8 faults); not as predicted: []`, exit 0 (`runs/run-final.txt`, 83 lines; clean checks about 520 s with the historical checkers running alongside, about 25 min in all) |
| `python3 -B -O … --hist-from <scratch>` (asserts stripped; historical outputs from the run above) | exit 0, 80/80; identical to `run-final.txt` apart from the `optimize` flag, timings and `fresh` → `captured` (`runs/run-final-O.txt`) |
| `--quick` (development, before the complete runs) | 78/78 as predicted, the same control, property, R4-REG and fault lines |
| `repro/` before and after scripts | as committed (§V1); `controls-run.py` with account4 rerun: identical to `controls-before.txt` |
| `check-pack.py`; `--base 177c6735e8aa91392416eebab4f0d9470977bbe0`; `--next`; `git diff --check`; `ppl-whitespace.sh` | at the candidate: `check-pack: PASS` (against origin/main); `check-pack: PASS` (since the claim); `--next` prints `EXECUTE AV-B1a` (AV-A4 is not offered while in progress); `git diff --check` clean; `PASS: no whitespace errors`. At the submission: see the submission commit body and the TRACKER line |
| Python 3.10, Node 22/24 | not installed; not exercised |

No package test suite was run, because no package code changed; the pathway-language build is used by the Repair 3 prerequisites inside HIST-R3.

### V11. Fresh-clone reproduction (submission)

- **Clone.** `Prism-Clinical/prism-graphql` was cloned from GitHub into a new scratch folder and checked out at candidate `04483487aebb47c345fed4caa4527755c78fd862`.
- **Build.** `npm ci --offline --ignore-scripts --prefix libs/pathway-language` exited 0, and `npm run build` exited 0.
- **Checker.** `python3 -B artifacts/AV-A4/repair-5/check-a4-r5.py --save-hist <scratch>` from the clone's pack folder: `check-a4-r5: 80/80 as predicted (72/72 checks incl. 2 historical, 8/8 faults); not as predicted: []`, exit 0. Every line identical to `runs/run-final.txt` apart from timings (determinism across processes and checkouts; the first complete run in the worktree was also identical apart from timings and the two stripped blanks, §V7).
  - The fresh Repair 3 and Repair 4 outputs of the clone equal those of the worktree run apart from timings; both accepted as `exact`.
- **Other scripts.** `reviewer-r4.py`, `reviewer-r4-after.py`, `controls-run.py` (both modules) and `o1-before.py`: outputs identical to the committed files; `controls5.py` self-check passes.
