# AV-A4 — Execution and comparison specification

Executor: AV-A4 execution agent (Claude Code subagent session). It must differ from the reviewer.
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: cf76f4acedc5f3e3c084b1ac5046265c22b097e4 (the pre-claim head; the claim is 59a64ae99524873214e5f1a2cdae9c9f77fa10f3)
Expectations commit: 12fb5c626b4b018f7debf7e30edf0956dd9a1571 (pushed before any engine probe, comparison or accounting run)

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
