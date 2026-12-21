# AV-A0 — Capability inventory and architectural boundaries

Executor: Claude Opus 5.5 execution session, 2026-12-20, worktree features/feat-ppl-authoring-validation-workstream (not the reviewer)
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: 81d816f1cf47e3e882c5ca13e3a6e9ea4886d780
Expectations commit: 14ebe59
Repair 1: claim `39e0412` (pre-repair SHA `adca6bbf0f74c9351f4a261feb3d50e3917e96d4`, review `adca6bbf`); expectations `4bd1fbd`. Current statements below are corrected in place where Repair 1 found them inaccurate. Each superseded statement is quoted in [§ Repair 1](#repair-1), R1.9.

## Executive summary

**Repair 1 (2026-12-21).**
- **Program IDs:** 9 distinct package IDs, not 11 (F1).
- **Expected-outcome shapes:** the inventory now covers 8 shapes in 197 files (F2).
- **SPEC § 1:** re-checked at fact level as 90 facts: 87 confirmed, 2 differ, 1 not found (F3).
- **Reproduction:** controls and censuses now run from any clean checkout with one command (F4).
- **Wording:** lowering and prediction-ordering statements corrected (O1); export reference corrected (O2).

**What an author writes today.** Authors write one JSON object per program (`*.ppl.json`). The top-level members are `ppl`, `package`, `applicability`, `nodes`, and the optional `references` and `valueSets`. There is no textual syntax, lexer, parser or grammar. `compile(source: unknown)` takes an already-parsed JSON value.

**What the compiler accepts.** The compiler accepts a deliberately small subset:
- node kinds: `EvidenceQuery`, `Predicate`, `Finding` and `Recommendation`;
- `EvidenceReference`, only inside `references`;
- program expressions: `ref`, `evidenceValue`, `all` and `hole`;
- one record model and one evidence policy;
- one `Education` action;
- no clock.

**Where diagnostics point.** Every diagnostic is `{code, location, hole?, message}` from a fixed set of 11 codes. `location` is an RFC 6901 JSON Pointer, and diagnostics carry no line or column. If native PPL lowers to this JSON source, as the D-AV-01 proposal describes (`proposed`, not approved), its diagnostics would need a source map from text positions to these pointers. The lowering target itself remains open under D-AV-01.

**Which outcomes exist.**
- Evidence: `Known{value}` / `Unresolved{causes}`.
- Decisions: `True` / `False` / `Unknown{causes}`, with six causes.
- Recommendation dispositions: four dispositions and five reasons.
- Need: `none` / `evidence` / `deferred`.
- Assessment responses: `accepted` / `malformed` / `rejected` / `duplicate`.

**What the runner can and cannot do.**
- `try:ppl` evaluates one program against one scenario and prints the result. It has a normal mode, `--preview` and `--json`.
- Assessment `request` and `respond` subcommands add exit code 4.
- It has no expectation input and no comparison mode.
- The only expected-outcome formats are test-internal: 8 distinct `expected` shapes in 197 conformance fixtures and program examples ([inventory-expectations.md](AV-A0/inventory-expectations.md)), program variants expressed as JSON Patch, and historical PAL prediction files.
- SPEC § 6.10 requires more than committing a prediction before execution.
  - The original baseline must be designated and locked before PPL authorship begins (Q₀).
  - The program must then be bound before execution.
  - A revision made after Q₀ is never an original prediction, even if nothing has been executed yet.
  - Original predictions, post-authorship pre-execution revisions and post-execution revisions stay separate categories.
- No existing format, lock record or program fingerprint supports this. The PAL R6 and R9 harnesses committed predictions before execution, which shows only the weaker ordering.

**Where a testing page could attach.**
- No service, gateway or dashboard file imports the library.
- The library is Node-only (`node:crypto`).
- The admin dashboard (`bc6ba48`) has a Monaco JSON editor with model markers, two JSON upload paths and one server action that calls the gateway. It has no authentication and no tests.
- pathway-service trusts caller-asserted role headers (AD-1).
- The gateway has introspection on and no auth.

These are attachment candidates only. The boundary decisions are D-AV-04 and D-AV-05.

**What is gated on Composition.** At Composition head `5e7fd6a`:
- K1c and K1b.8 are `queued`.
- K1b.7 is `changes-requested`, and its parts K1b.7a–e are `queued`.
- The K1b PLAN is `in-progress` (repair 4).
- EXT-K1C (gates the start of AV-A6) and EXT-K1B8 (gates acceptance of AV-D1) remain unsatisfied.

**SPEC § 1 cross-check** (Repair 1, R1.3; this supersedes the original 46-row table).
- 90 individual facts: 87 confirmed, 2 differ, 1 not found.
- Differences:
  - the runner's assessment subcommands add exit code 4;
  - the query-contract digest keeps the pinned value-set ID, so "excludes ids" holds only for declaration and query IDs.
- Not found: the current state of the live deployment, which was not observed.
- Four further discrepancies outside the § 1 table are listed, not resolved. Notably, the AVC-P01 example cites README `:495` vs `:379`, while the conflicting lines are actually `:34`/`:377` vs `:495`/`:2255`.
- No accepted contract forbids a textual syntax. The accepted RFC says "A textual syntax can be added as another projection of the same model". The draft Stage A defers a "Textual parser" for profile `ppl-core-v0` only.
- No stop condition was triggered.

**Baseline.**
- `npm test`: 45/45 suites, 1939/1939 tests.
- `programs/check.py`: OK (2 programs, 16 examples, 10 corpus files).
- `validate.py`: OK (181 fixtures, 156 cases).
- Typecheck and build: exit 0.
- No tracked file changed.

## Given → produced

**Given:** the slice prompt [prompts/AV-A0.md](../prompts/AV-A0.md) and the accepted planning package at `81d816f1`.

**Read-only inputs:**
- the worktree at `14ebe59` (claim `be1d2c9` plus the expectations commit; `git diff --stat 6a7be52 HEAD` over `libs .github apps gateway shared docs/superpowers/specs`, `programs`, `conformance`, `provider-assessment-loop` and `docs/AUTHORIZATION_DEBT.md` is empty, so every inspected file equals `origin/main` `6a7be52`);
- `Prism-Clinical/prism-admin-dashboard` at `bc6ba48779ae711cd423eeeecc24d8f807f0d58c`, read only through `git show`/`ls-tree`/`grep` on that commit, never the working tree;
- Composition at `origin/feat/ppl-composition-workstream` `5e7fd6a7be7ef51d03c5f4d584e0793187088133`, read through `git show`/`git log` only.

**Produced:**

| Path | Content |
|---|---|
| `artifacts/AV-A0.md` | This report |
| `artifacts/AV-A0/expectations.md` | Control predictions, committed at `14ebe59` before any control ran |
| `artifacts/AV-A0/inventory-exports.md` | All 68 value exports of `src/index.ts` with definition line and signature |
| `artifacts/AV-A0/inventory-programs.md` | All 15 tracked `*.ppl.json`, with normal and preview compile results |
| `artifacts/AV-A0/inventory-admin-backend.md` | Admin dashboard, pathway-service schema, gateway and AD-1 inventory, with path:line |
| `artifacts/AV-A0/contracts-constraints.md` | Contract statements that constrain a native syntax and testing workflow, with verbatim quotes |
| `artifacts/AV-A0/composition-status.md` | Composition state at `5e7fd6a`, with path:line |
| `artifacts/AV-A0/controls/` | Control scripts, altered scratch inputs and captured outputs |
| `TRACKER.md` | AV-A0 row and history only |

Three read-only research subagents drafted the admin/backend, contracts and Composition supporting files. Before relying on them I re-checked their load-bearing claims myself; the commands are listed under Verification. The supporting files are evidence. Where they and this report disagree, this report governs.

Nothing in the language implementation, tests, programs, fixtures, CI, admin dashboard, production, Composition, accepted artifacts or reviews, PAL C3, SPEC or ROADMAP was changed.

## Authority and decisions

- **Relied on:**
  - R-PROD-1…5 and OD-1…OD-10 (approved owner direction);
  - EXECUTE §§ 3–4 (claim, expectations before execution);
  - the accepted planning package `81d816f1`.
- **Unchanged:**
  - D-AV-01 (lowering target), D-AV-03, D-AV-04 (execution boundary), D-AV-08 and D-AV-09 remain `proposed`;
  - D-AV-02, D-AV-05, D-AV-06, D-AV-07 and D-AV-10 remain `open`.
  - No decision was approved or changed.
- **New proposals:** none. The open questions below are assigned to the slices that already own the matching decisions.
- **Contradiction check against owner direction.**
  - No accepted contract forbids a textual syntax.
  - The only "JSON only" statements describe the current subset or one slice's scope: libs README `:397`; first-program contract `:14`, `:159`.
  - The RFC (Accepted, `rfc.md:3`) allows a textual projection at `:50` and names "future textual authoring" at `:19`.
  - Stage A (Draft, `stage-a-spec.md:3`) defers a "Textual parser" for `ppl-core-v0` at `:647` and calls a textual syntax "a readable projection that parses into it" at `:49`.
  - This is consistent with OD-1, OD-2 and OD-4, so the `awaiting-decision` stop condition does not apply. Whether a parser in front of the compiler changes the capability profile is recorded as gap G09 for AV-A2a / D-AV-02.

## Result

### 1. Representations

**Public program representation [code].**

`compile.ts:713` gives the members of a program: required `ppl`, `package`, `applicability` and `nodes`; optional `references` and `valueSets`. Unknown members produce `UNKNOWN_EXECUTABLE_PROPERTY`, and missing ones produce `SOURCE_INVALID` (the `members()` check).

| Member | Rules |
|---|---|
| `ppl` | `{languageVersion: "ppl-1", capabilityProfileVersion: "ppl-core-v0", sourceStatus?}` (`:715-722`) |
| `package` | `{id, state, nonclinical?}` (`:724-731`) |
| `valueSets` | Pinned ID → `{expansion, coveredSystems}` (`:738-`) |
| `applicability` | Must be a `Predicate` (`:767-775`) |

Declaration kinds:
- `NODE_KINDS` = `EvidenceQuery`, `Predicate`, `Finding`, `Recommendation` (`:57`).
- `KNOWN_KINDS` adds `EvidenceReference`, `DerivedValue`, `Choice`, `Need` and `Group` (`:56`). A known kind outside the node subset gets `UNSUPPORTED_CONSTRUCT`; an unknown kind gets `UNKNOWN_EXECUTABLE_PROPERTY` (`:785-786`).
- `EvidenceReference` is accepted only in `references` (`:790-799`). In `nodes` it gets `UNSUPPORTED_CONSTRUCT`.

The expression form catalogue is `ref`, `evidenceValue`, `all`, `any`, `not`, `eq`, `in`, `field`, `enum`, `hole` and `call` (`:54`). The validated program-expression type admits only `ref`, `evidenceValue`, `all` and `hole` (`compile/types.ts:35-39`). The other forms appear only inside query-contract positions: the episode/encounter `eq` rules and `in` over assertion kinds.

Query contracts have:
- one record model, `demo-model/DemoAssessment@0.1` (`compile.ts:39`);
- one policy, `explicit-assertion-v0` (`:40`);
- enums `AssertionValue` and `AssertionKind` (`:41-44`);
- an episode rule fixed to `eq(c.episode, ctx.episode)` (`:50`, enforced at `:422-424`);
- an encounter rule that is either the same-encounter form or `{anyInEpisode: true}` (`:89-91`; `s3/types.ts:35`).

Recommendations have one action kind, `Education` (`:595-615`), and one safety policy, `nonclinical-no-safety-checks@0` (`:59`).

**Internal compiled representation [code].**
- `CompiledProgram` is defined at `compile/types.ts:244`.
- `CompiledPackage` (`:257`) and `PreviewPackage` (`publication: 'Blocked'`, `:266`) wrap it.
- `CompileFailure` (`:272`) carries `wellFormed`.
- `CompileResult` is defined at `:281-283` and `PreviewCompileResult` at `:285-287`.

**Authenticity [code].**
- A private `WeakMap` records every package object produced in this process (`compile.ts:93-100`).
- `compiledKind(v)` returns `null` for anything else, including copies (`:95-97`).
- There is no serialized IR, no reloadable package and no program fingerprint. The digests that do exist are:
  - query-contract digest `ppl-query-contract-digest/0` (`identity.ts:26`; its projection at `:104-127` excludes package namespace, query ID, locations, cites and the source copy);
  - assessment descriptor digest `ppl-assessment-descriptor-digest/0` and snapshot content digest `ppl-snapshot-content/0` (`assessment.ts:33-34`), both structured `{scheme, sha256}`;
  - the response payload digest, a bare SHA-256 hex with no scheme over the semantic payload `{requestId, responseId, binding, answer, actorId}` (`assessment.ts:309-310`);
  - `RESPONSE_ENVELOPE` = `ppl-assessment-response/0` (`assessment.ts:35`) is an envelope **format tag**, checked at `:275` and excluded from the payload digest. It is not a digest scheme.

  The full digest and identity table is in Repair 1, R1.4.

**Textual syntax.**
- No file contains a lexer, tokenizer, grammar or parser for programs [code].
- The README matrix says "Textual syntax, visual editor, serialized IR | Not supported | JSON source only" (`README.md:397`).
- `compile.ts:5` says the compiler "Takes an already-parsed JSON value".

### 2. Compiler input boundary

**Signatures [code]:**
- `compile(source: unknown): CompileResult` (`compile.ts:1066`);
- `compilePreview(source: unknown): PreviewCompileResult` (`:1090`).

Both are exported as `experimentalCompile` and `experimentalCompilePreview` (`index.ts:222`).

**Well-formed** means no structural diagnostic. Normal `compile` then refuses any remaining hole with `UNRESOLVED_AUTHORING_HOLE`, `outcome: 'CompileFailure'` and `wellFormed: true` (`:1066-1088`). Preview returns `PreviewPackage` with `markers`, `inspectable` and `publication: 'Blocked'` (`:1090-`).

**Diagnostic codes** (`compile/types.ts:11-22`; shape `:25-30`):

| Code | Raise sites in `compile.ts` (all raises are in this file; none elsewhere in `src/`) |
|---|---|
| `SOURCE_INVALID` | 71 sites, e.g. `:709` (not an object), `:717-721` (ppl), `:727-729` (package), `:769`, `:777` |
| `UNKNOWN_EXECUTABLE_PROPERTY` | `:131, 191, 311, 785, 799` (unknown member, form or kind) |
| `INVALID_DECLARATION_ID` | `:820, 823, 943` |
| `UNDEFINED_REFERENCE` | `:156, 213, 330, 337, 392, 552` |
| `TYPE_MISMATCH` | `:175, 237, 253, 281, 346, 438, 553, 630` |
| `UNSUPPORTED_CONTEXT_REFERENCE` | `:209` (`ctx.*` in a program expression), `:371` (context binding outside its one supported contract position) |
| `UNSUPPORTED_CONSTRUCT` | 27 sites: `:217, 221, 231, 262, 272, 325, 342, 384, 403, 409, 419, 424, 428, 434, 467, 532, 554, 574, 579, 582, 605, 658, 786, 799, 870, 907, 927` |
| `CYCLIC_EXECUTION_DEPENDENCY` | `:956` |
| `EXCLUSIVE_BRANCH_OVERLAP` | `:479` |
| `UNSUPPORTED_PROOF_FRAGMENT` | `:477` |
| `UNRESOLVED_AUTHORING_HOLE` | `:1076` (normal compile only) |

Command: `grep -n "'<CODE>'" libs/pathway-language/src/compile/compile.ts`. The 71 / 27 totals count every quoted occurrence in `compile.ts`, which includes a small number of non-raise uses. The table records lines, not unique semantic causes.

**Location format.** `location` is an RFC 6901 pointer into the authored JSON, for example `/applicability/expr` or `/nodes/2/urgency/hole`. Machine comparison uses `code`, `location` and `hole`; `message` is prose (`compile/types.ts:24`; first-program contract `:137`). There is no line, column or span.

### 3. Semantics and evaluator entry points

**Counts.** `src/index.ts` (279 lines) exports 68 values: 31 functions, 24 configuration-error classes and 13 constants. It also exports 233 type names. The full table with definition lines and signatures is in [AV-A0/inventory-exports.md](AV-A0/inventory-exports.md).

**Public API vs internal-only.** Everything exported from `index.ts` is the public, experimental surface of a `private` package (`package.json`: `0.0.0-experimental`). Internal-only capabilities are not exported. Examples:
- `compiledKind` (`compile.ts:96`);
- `contractDigestProjection` ("INTERNAL (tests)", `identity.ts:101-104`);
- the private bound selection used for preview complete queries;
- the shared executor projection `execute/project.ts`;
- the runner functions in `src/try/`, reached only through `npm run try:ppl`.

| Stage | Exported functions (all `experimental*`) | Input → output | Raw records? |
|---|---|---|---|
| Compile | `Compile`, `CompilePreview` | `unknown` → `CompileResult` / `PreviewCompileResult` | — |
| S1 revision history | `ResolveRevisionHistory` | `S1Input` → `S1Result` | per-stage input |
| S2 candidates | `IdentifyCandidates` | `S2Input` → `S2Result` | per-stage |
| S3 admissibility | `CheckEncounterScope`, `CheckEpisodeScope`, `CheckAssertionKind`, `CheckAdmissibility` | `*CheckInput` → `*CheckResult` | per-stage |
| S4 selection | `Select`, `SelectForQuery` | `SelectionInput` / `QuerySelectionInput` → `SelectionResult` | `SelectForQuery` runs S1–S4 from a compiled query |
| S5 criteria | `EvaluateCriteria`, `ClassifyRecord`, `PossibleClasses` | `CriteriaInput` / `PossibleClassesInput` → result | per-record |
| Preview query | `EvaluatePreviewQuery` | `PreviewQueryInput` → `PreviewQueryResult` | yes |
| S6 evidence | `GapRelevance`, `BaseResult`, `Materiality`, `CauseAttribution`, `QueryEvidence` | `*Input` → `*Result` | `QueryEvidence` yields `Evidence<Boolean>` |
| S7 decision | `QueryDecision` | `QueryDecisionInput` → `QueryDecisionResult` | — |
| Program execution | `ExecuteWithSuppliedQueryResults`, `ExecutePreviewWithSuppliedQueryResults` | `(CompiledPackage \| PreviewPackage, Map<id, SuppliedEvidence>)` → `ExecutionResult` / `PreviewExecutionResult` | no (results supplied) |
| Program execution | `ExecuteFromRawRecords`, `ExecutePreviewFromRawRecords` | `(package, RawExecutionInput)` → `RawExecutionResult` / `RawPreviewResult` | **yes, S1–S6 computed** |
| Recommendation | `ReduceRecommendation` | `RecommendationReducerInput` → `RecommendationReduction` | — |
| Need | `NeedIdentity`, `QueryNeed` | `NeedIdentityInput` / `QueryNeedInput` → result | `QueryNeed` yes |
| Assessment | `ValidateAssessmentResponse`, `ConvertAcceptedAssessment`, `NextAssessmentInput`, `ReevaluateAssessmentTransition` | see inventory | harness flow |

**Outcome enumerations [code]:**
- `Cause` = `Missing`, `Conflicting`, `Unavailable`, `Invalid`, `Inadmissible`, `InsufficientEvidence` (`execute/types.ts:12`).
- `SuppliedEvidence` = `Known{value, supportingEvidenceIds}` or `Unresolved{causes, candidateEvidenceIds}` (`:18-20`).
- `DecisionValue` = `True` | `False` | `Unknown{causes}` (`:25-27`).
- `ExecutionInputErrorCode` = `INVALID_PACKAGE`, `INVALID_QUERY_RESULTS`, `MISSING_QUERY_RESULT`, `UNEXPECTED_QUERY_RESULT`, `MALFORMED_QUERY_RESULT`, `RESULT_FOR_HOLED_QUERY` (`:104-110`).
- **Recommendation** (`recommendation.ts:34-40`):
  - dispositions `NotApplicable` / `Withheld` / `Unresolved` / `Proposed`;
  - reasons `NOT_INDICATED`, `EXCLUSION_ESTABLISHED`, `PREREQUISITE_UNSATISFIED`, `ELIGIBILITY_UNRESOLVED`, `ELIGIBLE`;
  - qualification `INDICATION_UNRESOLVED`;
  - fixed `selection: 'NotInChoice'`, `reviewRequirement: 'Clinician'`, `finalization: 'NotSupported'` (`:42-60`).
- **Need** (`need.ts:15-19`): `none` | `evidence{key, causes}` | `deferred{unresolvedBindings}`.
- **Assessment response** (`assessment.ts:122-141`): `accepted` | `malformed{path, problem}` | `rejected{reason…}` | `duplicate`.

**Traced example (PC-c, [controls/PC-c.out](AV-A0/controls/PC-c.out)).** Program `try/programs/schematic.ppl.json`, scenario `try/scenarios/established.json`:
1. Compile: `Compiled, 0 diagnostics`.
2. Applicability `/applicability/expr`: `True` (`all()` over zero operands).
3. `q.demo` `/nodes/0/contract`: `Known(true, [s1/r1@1])`, computed by S1–S6 from raw records.
4. `p.demo` `/nodes/1/expr`: `True`, by projection.
5. `f.demo.status` `/nodes/2/status`: `True`.

The runner states that it did not run Needs, Acquisition, Preview or MultiQuery. Its trace has S6 summaries, not per-record S5.

### 4. Authoring and diagnostic limitations [code]

- **Holes.**
  - A hole may stand only as a whole applicability expression, query contract, criterion, urgency, or whole Recommendation indication, group or safety. Elsewhere it gets `UNSUPPORTED_CONSTRUCT` (`compile.ts:258-264`, raise `:262`).
  - `HoleInfo` types are `Decision`, `EvidenceSelectionContract<Boolean>`, `UrgencyRequirement` and `SafetyRequirement`.
  - Holes carry `explains` (P6). Normal and preview are separate modes (P8).
- **Context references.**
  - `ctx.*` is forbidden in program expressions (`:208-210`).
  - Context bindings are legal only at their fixed contract position (`:366-373`, raise `:371`).
- **Unsupported constructs.**
  - `any` and `not` cannot be authored in program positions. NC-b reproduced this: `UNSUPPORTED_CONSTRUCT` at `/applicability/expr`, message "expression form 'any' is outside this subset in this position".
  - There is no `Choice`, `DerivedValue`, `Need` or `Group` declaration and no non-Education action.
  - D-R1-1 (PAL `R1.md:323`) records the owner decision of no authored `any`/`not`.
- **No spans.** Diagnostics have pointers only.
- **Admin editor markers.**
  - *The mechanism supports positions.* `JsonEditorError` has optional `line` and `column` (`JsonEditor.tsx:19-24`), passed to `setModelMarkers` (`:61-70`).
  - *Current callers supply none.* Both callers map validator errors to `{message}` only (`useJsonGraphSync.ts:176, 187-190, 243, 254-257`), so every marker falls back to line 1.
  - *Suitability for PPL is not established here.* That is for AV-A5b / AV-C3 (G13).
  - All of this is at `admin@bc6ba48`.
- **Examples use JSON Patch.** The 16 program examples express variants as RFC 6902 patches over a base program. The checker supports `replace` only (`programs/check.py:58`). 12 examples carry one `replace` each; PPL-01–04 carry none.

### 5. Program and fixture inventory

**Programs.** `git ls-files '*.ppl.json'` lists 15 files: 2 under `programs/`, 9 under `provider-assessment-loop/artifacts/`, and 4 under `libs/pathway-language/try/`.
- 10 compile normally.
- 5 refuse normal compilation with `UNRESOLVED_AUTHORING_HOLE` only (3, 5, 5, 3 and 1 diagnostics).
- All 15 compile for preview, giving `PreviewPackage` with `publication: Blocked`.
- There are 9 distinct package IDs: six shared by a pair of files, three by a single file. (Originally reported as 11; corrected by Repair 1, F1.)
- A shared ID does not mean shared content or program identity. Only the schematic pair is byte-identical.

The per-file table (path, package ID, kinds, holes, both compile results, user, descriptive classification) is in [AV-A0/inventory-programs.md](AV-A0/inventory-programs.md).

| Set | Count (observed) | Count reported by tool | Expected-outcome format |
|---|---|---|---|
| Programs (`programs/`) | 2 | `check.py`: "2 programs" | none in the program |
| Program examples `programs/examples/PPL-*.json` | 16 (PPL-01…03, 04, 05a–b, 06a–c, 07a–d, 08a–c) | `check.py`: "16 examples" | `expected{causeAttribution, compile, outputs, preview, state, trace}` (13) or the same plus `queryPreview` (3). Run by `src/__tests__/support/program-runner.ts` ([inventory-expectations.md](AV-A0/inventory-expectations.md) § 3.3) |
| Conformance fixtures `EA-*.json` | 169 | `validate.py`: 181 fixtures total | Five shapes by `comparison` (evaluation 134, stage 26 + 4, preview 3, compilation 2). Run by `support/fixture-runner.ts`; the 2 compilation fixtures are not run ([inventory-expectations.md](AV-A0/inventory-expectations.md) § 3.1) |
| Canonicalization fixtures `CAN-*.json` | 12 | (in the 181; 12 deferred to `check-canonical.cjs`) | `expected{equalPayload, undeclaredFields, variants}`; Jest does not compare `equalPayload` (§ 3.2) |
| Contract cases (`index.json`) | 156 | `validate.py`: "156 contract cases, 7 pairs, 3 history-resolution groups" | — |
| Pinned corpus files | 10 | `check.py`: "10 corpus files unchanged" | — |
| PAL historical predictions | R6 `predictions.json`, R9 `predictions.json`, C2 `predictions.js` | not in `npm test` | harness-specific JSON or JS |

Classification is descriptive only. The repository has no program-status taxonomy matching AV's synthetic / illustrative / source-grounded / historical labels (see [contracts-constraints.md](AV-A0/contracts-constraints.md)). In the programs inventory, each file's `ppl.sourceStatus` gives its label.

### 6. Testing capabilities [code]

- **`try:ppl`** (`src/try/try-ppl.ts`):
  - Usage: `--program <file.ppl.json> --scenario <file.json> [--preview] [--json]` (`:2`, `:44-46`).
  - Exit codes: `0` evaluated / `1` compile refused / `2` input / `3` configuration / `70` internal (`:34`).
  - Scenario fields (all required, nothing defaulted): `description`, `snapshot`, `context{subject, episode, encounter}`, `records`, `retractions`, `coverage`, `failures`, `rejectedItems`.
  - Unknown fields are rejected, including `clock`, `mode` and `supersedesSnapshot` (`:82-86`).
- **Assessment subcommands** `request` / `respond` (`src/try/try-assess.ts:64-66`):
  - exit codes `0` done / `1` / `2` / `3` / `4` nothing recorded (`:50`);
  - state is kept in an author-supplied directory.
- **Test-only runners:** `src/__tests__/support/fixture-runner.ts` (EA fixtures), `program-runner.ts` (PPL examples) and `s6-records.ts`. They run under jest (45 suites).
- **Historical harnesses:** the PAL harnesses (`artifacts/R6/trial.js`, `R9/trial.js`, `C1`/`C2/verify.js`) are run by hand.
  - They are not in `npm test` or CI. The exception is `R1/check.js`, which CI runs at `ppl-ci.yml:93`.
  - Some of their programs are nevertheless consumed by Jest, for example the R6 GERD companion in `assessment-origin.test.ts:54` and `episode-scope.test.ts:277` ([inventory-programs.md](AV-A0/inventory-programs.md) § Consumers; Repair 1, F1).
- **What is compared today:**
  - jest compares engine output to hand-written `expected` blocks in fixtures and examples;
  - the PAL R9 harness compares runner output to a `predictions.json` committed before execution (commit `72c4134`, "contract-derived expectations before execution"), with deviations pinned in `deviations.json`.
- **Absent:**
  - an author-facing expectation or case format;
  - a comparison mode in `try:ppl`;
  - binding of a prediction to a program or case digest;
  - any program fingerprint.

**Can the separation in SPEC §§ 6.7–6.10 be achieved?** Not with existing tooling. The engine is deterministic and has no clock, so a committed prediction could be compared afterwards. However, there is no format for the prediction (D-AV-03), no comparator (D-AV-08) and no binding digest. R9 shows the pattern can be followed by convention. Gaps G05 and G06 cover this.

### 7. UI and integration boundaries

Full detail with path:line is in [AV-A0/inventory-admin-backend.md](AV-A0/inventory-admin-backend.md).

**Admin dashboard** at `bc6ba48` [code]:
- **Stack:** Next `16.1.6` (`package.json:20`).
- **Routes:** `/`, `/pathways/new`, `/pathways/[id]`, `/pathways/[id]/history`, `/pathways/[id]/preview`, `/encounter`, `/admin/medications/queue`. There is no `middleware.ts`.
- **Editor:** `JsonEditor.tsx` calls `setModelMarkers(model, 'pathway-validation', …)` (`:70`).
- **Server action:** the only one, `uploadPathwayAction`, is in `src/app/pathways/actions.ts` (`'use server'` at `:1`). It chooses its endpoint from `GRAPHQL_INTERNAL_URL`, then `NEXT_PUBLIC_GRAPHQL_URL`, then localhost (`:119-122`).
- **Other traffic** goes through the browser Apollo client via the `/graphql` rewrite.
- **Auth:** none. The tree contains no auth or middleware file; the only "auth" filename matches are `ChipAuthoringContext.tsx` and `useAttachmentAuthoring.ts`, which are authoring, not authentication.
- **Tests:** none.

**pathway-service** [code]:
- 24 Query and 29 Mutation fields, including `importPathway(pathwayJson: String!, importMode)`. Nothing in the schema relates to PPL.
- `index.ts:62-63` reads `x-user-id` and `x-user-role` straight from the request, with defaults. This is AD-1 (`docs/AUTHORIZATION_DEBT.md:12`, statement `:16-25`).

**Gateway** [code]: `introspection: true` (`gateway/index.js:46`), `express.json({ limit: '10mb' })` (`:71`), no auth middleware.

**Header forwarding to subgraphs: unresolved [unknown]** (Repair 1, F3).
- *Observed:*
  - `new ApolloGateway({ serviceList, pollIntervalInMs })` has no `buildService` or `RemoteGraphQLDataSource` (`gateway/index.js:36-39`);
  - `expressMiddleware(server)` is given no `context` function (`:72`).
- *Not verified:* whether client headers then reach pathway-service. That depends on framework default behaviour, which was neither run nor read in the framework source here.
- *Owner:* AV-A5a, with D-AV-05.

**Library imports.** `grep -rln "pathway-language" apps gateway shared --exclude-dir=node_modules` returns no matches (exit 1). The same is true for the dashboard at `bc6ba48`. The library itself imports `node:crypto`: `createHash` in `assessment.ts`, `assessment-record.ts`, `identity.ts`, `s1/payload.ts` and `s6/gaps.ts`, and `randomBytes` in `try/try-assess.ts`. It is therefore Node-only.

### 8. Production migration boundary

Evidence is separated by source (Repair 1, F3).
- **Tracked repository evidence:**
  - `git grep -l pathway-language -- apps gateway shared` finds nothing (exit 1); for `apps/pathway-service` alone, also exit 1.
  - merge-readiness `M1.md:67` records "pathway-service and interpreter | No import or reference".
  - `M1.md:72` records the live host as deployed manually under pm2 "per `CLAUDE.md`".
- **Local instructions:** `git ls-files '*CLAUDE*'` returns nothing at this base. The workspace `CLAUDE.md` that names three pm2 processes (`pathway-service` `:4016`, `gateway` `:4000`, `admin-dashboard` `:3001`) is local, environment-specific and untracked.
- **Historical direction:** the direction record (`2026-09-28-direction.md:11, 44`) places the language in a new codebase that supersedes the interpreter redesign phases.
- **Code-level observation:** no inspected service imports the library.
- **Not observed:** the current state of any deployed process. No live probe was made or requested (OD-8), and repository inspection does not establish what is deployed.

This workstream does not touch the live deployment (OD-8, R-PROD-5). No process was built, restarted or queried by this slice.

### 9. Accepted decisions and upstream contracts constraining native syntax

Verbatim quotes and lines are in [AV-A0/contracts-constraints.md](AV-A0/contracts-constraints.md).

- **RFC (Accepted, `rfc.md:3`).** JSON AST is the canonical source; "A textual syntax can be added as another projection of the same model" (`:50`).
- **Stage A (Draft).**
  - `:47` requires unknown executable content to be rejected.
  - `:49`: textual syntax "parses into" the AST; "exact spelling is deferred to an authoring specification".
  - `:647`: "Textual parser" is deferred or rejected for `ppl-core-v0`.
  - `:587-589`: diagnostics use pointer locations and name authored concepts.
- **Holes.** Stage A § 2.3 holes and first-program P6/P8 require whole-position typed holes with `explains` and separate normal and preview modes.
- **P1–P8 (owner-approved).** These include P3 (`ctx.` reserved) and P5 (`ref` is the only dependency form).
- **Recommendation and episode scope.**
  - D-R1-1…7 (no authored `any`/`not`; one Education action; fixed safety policy).
  - D-R7-1…4 are provisional. D-R7-5(a) is decided.
  - R8a, R8b and R9 are accepted (PAL `TRACKER.md:100, 105-108`).
- **Identity.** `need-identity-proposal.md:56-61` and `identity.ts:101-104` exclude locations, source copies, labels and cites. So a native syntax that lowers to the same JSON keeps Need identity independent of its spelling. That holds only if lowering does not alter the digested members (D-AV-01).

### 10. Composition status at `5e7fd6a`

Full detail is in [AV-A0/composition-status.md](AV-A0/composition-status.md). Paths are under `docs/superpowers/records/pathway-language/composition/`.

| Item | State at `5e7fd6a` | Evidence |
|---|---|---|
| PLAN, K0 | accepted | `TRACKER.md:9-10` |
| K1a | accepted (r3 at `164c31b`; method lock `k1-records/3`) | `TRACKER.md:11`; `K1b/TRACKER.md:7-15` |
| K1b parent | `in-progress` (mirrors K1b.8; not an active claim) | `TRACKER.md:12` |
| K1b PLAN | `in-progress`: repair 4 claimed at `5e7fd6a` after repair 3 review (F1–F5) at `22ae205` | `K1b/TRACKER.md:50, 199, 201` |
| K1b.1–K1b.6 | accepted | `K1b/TRACKER.md:51-56` |
| K1b.7 (aggregate) | `changes-requested`, awaiting PLAN amendment | `K1b/TRACKER.md:57` |
| K1b.7a–e | queued (lines 1–382 / 383–550 / 551–983 / 984–1428 / 1429–1678) | `K1b/TRACKER.md:58-62` |
| K1b.8 | queued (requires K1b.1–K1b.7) | `K1b/TRACKER.md:63` |
| K1c | queued (requires accepted K1b) | `TRACKER.md:13`; `prompts/K1c.md:5` |
| D-K1b-2 | approved (option A) | `DECISIONS.md:61` |

Commits since the planning pin: `git log --oneline 5d8840b..5e7fd6a` returns 6 commits. They touch only `K1b/**`, `artifacts/K1b/PLAN.md`, `reviews/**` and one `DECISIONS.md` row.

**Proposed register updates.** The reviewer edits DEPENDENCIES.md. I have not.
- EXT-K1C: unsatisfied. Evidence: "K1c `queued` at `5e7fd6a:…/composition/TRACKER.md:13`".
- EXT-K1B8: unsatisfied. Evidence: "K1b.8 `queued`, K1b.7 `changes-requested`, K1b.7a–e `queued`, K1b PLAN `in-progress` (repair 4) at `5e7fd6a:…/composition/K1b/TRACKER.md:50,57-63`".
- EXT-ENGINE: satisfied, re-verified at the AV-A0 base (suite 1939/1939; library tree identical to `6a7be52`).
- EXT-ADMIN: unchanged (`bc6ba48`; no authorization given).
- DEPENDENCIES.md:29 wording: "repair 3 claimed" should read "repair 3 submitted and returned changes-requested (F1–F5); repair 4 claimed at `5e7fd6a`".
- No dependency status changes.

### 11. Known gaps and open architectural questions

Gap register.

| Gap ID | Observed limitation | Supporting evidence | Consequence | Owning AV slice | External dependency | Owner decision |
|---|---|---|---|---|---|---|
| G01 | No textual syntax, lexer, parser or grammar | `compile.ts:5`; `README.md:397` | Everything the native language needs must be built | AV-A2a, AV-B1a–c | — | D-AV-02 (open) |
| G02 | Diagnostics have JSON Pointer only; no line, column or span | `compile/types.ts:24-30` | Native diagnostics need a source map from text positions to pointers | AV-A2b, AV-B3 | — | D-AV-01 (proposed) |
| G03 | No serialized or reloadable compiled package; authenticity is process-local object identity | `compile.ts:93-100` | A testing service must compile and execute in one process; a lowered artifact cannot be stored and trusted later | AV-A2b, AV-A5a | — | D-AV-01, D-AV-04 (proposed) |
| G04 | No program fingerprint. Digests exist for query contracts, assessment descriptors, snapshot content and response payloads (R1.4); the response envelope tag is not a digest | `identity.ts:27, 132-133`; `assessment.ts:33-34, 285-289, 303-310` | Submission binding (SPEC § 6) has nothing to bind a program to | AV-A3, AV-B9 | — | D-AV-03 (proposed) |
| G05 | No author expectation or case format; existing formats are test-internal (8 `expected` shapes, PAL predictions) | § 5, § 6; [inventory-expectations.md](AV-A0/inventory-expectations.md) | Separating prediction from execution is possible only by convention | AV-A3, AV-B5 | — | D-AV-03 |
| G06 | `try:ppl` has no comparison mode; results are printed only | `try-ppl.ts:2, 44-46` | Expected-versus-actual comparison must be built | AV-A4, AV-B6, AV-B7 | — | D-AV-08 (proposed) |
| G07 | Program examples use a `replace`-only JSON Patch subset over JSON bases | `check.py:58` | Native translations of variants need a strategy other than JSON Patch | AV-B4b | — | — |
| G08 | No program-status taxonomy (synthetic / illustrative / source-grounded / historical) in the repository | `contracts-constraints.md`; `sourceStatus` free text | AV must define the labels itself | AV-A1, AV-A3 | — | — |
| G09 | Stage A (Draft) lists "Textual parser" as deferred or rejected for `ppl-core-v0` | `stage-a-spec.md:647` | Open: does a parser that lowers to unchanged JSON need a new capability profile or language-version header? | AV-A2a | — | D-AV-02 (open) |
| G10 | Library README contradicts itself on episode-only admissibility (`:34`, `:377` implemented vs `:495`, `:2255` not); `:34`/`:377` also say R8b is "in review" though it is accepted | README lines; PAL `TRACKER.md:107` | A1 and C1 authors must not cite `:495`; correction is outside AV's authorized outputs | none (listed for the library owners); AV-A1 records it | — | — |
| G11 | Library is Node-only (`node:crypto`) and imported by no service | § 7 | The testing page needs a server-side execution boundary; it cannot run in the browser as is | AV-A5a, AV-C2a | — | D-AV-04 (proposed) |
| G12 | No authentication in dashboard or gateway; pathway-service trusts caller-asserted headers (AD-1); introspection on | § 7 | Exposure of a testing page needs explicit access control | AV-A5a, AV-C2b, AV-C5 | EXT-ADMIN | D-AV-05 (open) |
| G13 | Admin Monaco markers support line and column, but current callers pass message-only errors, so markers land on line 1 | `JsonEditor.tsx:19-24, 61-70`; `useJsonGraphSync.ts:187-190, 254-257` (admin@bc6ba48) | The mechanism may be reusable; it needs real ranges from G02, and suitability for PPL is unassessed | AV-A5b, AV-C3 | EXT-ADMIN | — |
| G14 | Admin dashboard has no tests or test script | `inventory-admin-backend.md` | C2b–C5 must bring their own verification | AV-C2b, AV-C5 | EXT-ADMIN | — |
| G15 | Language scope: one record model, one policy, no authored `any`/`not`, one Education action, no clock or recency, whole-position holes only | § 1, § 4 | The guide and trial can only cover this subset until K1c reconciliation | AV-A6, AV-C1 | EXT-K1C | D-AV-10 (open) |
| G16 | Composition gates unsatisfied (K1c queued; K1b.8 queued) | § 10 | A6 cannot start; D1 cannot be accepted | AV-A6, AV-D1 | EXT-K1C, EXT-K1B8 | — |
| G17 | Historical PAL programs differ in how they are used. The R6 GERD companion, the A1 UTI companion and both R1 sketches are consumed by Jest (the R1 sketches also by CI `R1/check.js`). The C2 edits, the R6 UTI companion and both R9 variants are used only by hand-run harnesses. Five of the six shared package IDs cover files with different content (Repair 1, F1) | [inventory-programs.md](AV-A0/inventory-programs.md) § Consumers, § Shared package IDs | B4b must decide which programs it translates, and must not treat a shared package ID as one program | AV-B4b | — | — |
| G18 | Need lifecycle, program-level materiality (first-program G1–G8) and a complete trace format are unspecified | first-program contract `:274-281` | The comparison must state which results it covers and must not invent semantics (OD-6) | AV-A4 | — | D-AV-08 |
| G20 | Some existing expectations are never compared with engine output: EA compilation fixtures EA-051a/b (`diagnostics`, `outcome`, `preview`), CAN `equalPayload` in Jest, and `needs.obligations` (added by Repair 1, F2) | [inventory-expectations.md](AV-A0/inventory-expectations.md) § 3.1–3.2 | A3/A4 must not assume that every existing `expected` field is a verified oracle | AV-A3, AV-A4 | — | D-AV-08 |
| G19 | Local verification on Node 20.20.0; CI uses 22 and 24 | `ppl-ci.yml:38-39` | Implementation slices should run on a CI Node version or rely on `PPL gate` | every implementation slice (AV-B*, AV-C*) | — | — |

**Out of AV scope, recorded only:**
- `npm ci` reports 22 vulnerabilities (20 moderate, 2 critical) across the dev tree. CI audits production dependencies only (`ppl-ci.yml:115`, `--omit=dev`).
- PAL C3 remains `awaiting-human-review`.
- The conformance README `:15` says cases "1–144", while `:199` says "1–158 and 160".

### 12. Baseline verification

See Verification. All regression commands exited 0 at the base, and no tracked file changed.

## SPEC § 1 cross-check (original, superseded)

**Superseded by Repair 1, R1.3.** This 46-row table is kept as submitted at `0146ae5`. Row 46 bundled four SPEC topics. Row 33's evidence counted a format tag as a digest scheme. The current fact-level table is in R1.3.

**Scope and labels.**
- Line numbers are at base `81d816f1`; every inspected file is identical to `6a7be52`.
- Repo is `prism-graphql` unless marked `admin@bc6ba48`.
- Commands are listed in Verification; "read" means `sed -n` / `grep -n` on the path shown.
- Statuses: **confirmed**, **differs** or **not found**.

| # | SPEC § 1 topic | Original claim (fact) | Status | Observation | Repo @ commit | path:line | Label | Consequence |
|---|---|---|---|---|---|---|---|---|
| 1 | Program source | Programs are JSON only (`*.ppl.json`) | confirmed | 15 tracked files, all JSON | prism-graphql @ 81d816f | `git ls-files '*.ppl.json'` | [code] | G01 |
| 2 | Program source | No lexer, parser or grammar exists | confirmed | No such module in `src/`; README matrix "JSON source only" | 81d816f | `README.md:397` | [code] | G01 |
| 3 | Program source | `compile()` "takes an already-parsed JSON value" | confirmed | Verbatim | 81d816f | `compile/compile.ts:5` | [code] | Native front end must produce this value |
| 4 | Canonical source | RFC: typed versioned JSON AST is canonical; textual syntax can be another projection | confirmed | Verbatim; RFC status Accepted | 81d816f | `specs/2026-09-28-pathway-language-rfc.md:3, 50` | [contract] | Native text is permitted |
| 5 | Canonical source | Stage A: exact spelling deferred to an authoring specification | confirmed | Verbatim at `:49`. Also `:647` defers "Textual parser" for `ppl-core-v0` (not in SPEC § 1) | 81d816f | `stage-a-spec.md:47-49, 647` | [contract] | G09 |
| 6 | Top-level program | `ppl{languageVersion:"ppl-1", capabilityProfileVersion:"ppl-core-v0"}` | confirmed | Exact values enforced | 81d816f | `compile.ts:715-722` | [code] | Header for a native file (D-AV-02) |
| 7 | Top-level program | `package`, `applicability`, `nodes` required; `references`, `valueSets` optional | confirmed | `members(s, '', [ppl, package, applicability, nodes], [references, valueSets])` | 81d816f | `compile.ts:713` | [code] | — |
| 8 | Declaration kinds | Supported: `EvidenceQuery`, `Predicate`, `Finding`, `Recommendation` | confirmed | `NODE_KINDS` | 81d816f | `compile.ts:57` | [code] | — |
| 9 | Declaration kinds | `EvidenceReference` supported | confirmed | Only in `references`; in `nodes` → `UNSUPPORTED_CONSTRUCT` (position qualification added) | 81d816f | `compile.ts:56-57, 790-799` | [code] | A2a grammar must keep the position rule |
| 10 | Declaration kinds | `DerivedValue`, `Choice`, `Need`, `Group` recognized but rejected `UNSUPPORTED_CONSTRUCT` | confirmed | `KNOWN_KINDS` minus `NODE_KINDS` → `UNSUPPORTED_CONSTRUCT`; unknown → `UNKNOWN_EXECUTABLE_PROPERTY` | 81d816f | `compile.ts:56, 785-786` | [code] | G15 |
| 11 | Expressions | Program positions admit `ref`, `evidenceValue`, `all`, `hole` | confirmed | `Expr` union has exactly these four | 81d816f | `compile/types.ts:35-39` | [code] | — |
| 12 | Expressions | `any`/`not` not authorable | confirmed | NC-b: `UNSUPPORTED_CONSTRUCT` at `/applicability/expr`; README | 81d816f | `README.md:494`; `controls/NC-b.txt` | [code] | G15 |
| 13 | Query contract | One record model `demo-model/DemoAssessment@0.1` | confirmed | `RECORD_TYPE` | 81d816f | `compile.ts:39` | [code] | G15 |
| 14 | Query contract | One policy `explicit-assertion-v0` | confirmed | `POLICY` | 81d816f | `compile.ts:40` | [code] | G15 |
| 15 | Query contract | Episode rule `eq(c.episode, ctx.episode)` only | confirmed | `EPISODE_RULE` and its check | 81d816f | `compile.ts:50, 422-424` | [code] | — |
| 16 | Query contract | Encounter rule: same-encounter or `anyInEpisode` | confirmed | `SAME_ENCOUNTER`, `EPISODE_ONLY_ENCOUNTER` (`{anyInEpisode: true}`) | 81d816f | `compile.ts:89-91`; `s3/types.ts:35` | [code] | — |
| 17 | Time | No clock and no recency rule | confirmed | README rows | 81d816f | `README.md:391, 497` | [code] | G15 |
| 18 | Time | Evaluation takes no evaluation time | confirmed | `RawExecutionInput` and scenario fields carry no time field | 81d816f | `try-ppl.ts` `SCENARIO_FIELDS`; `README.md:391` | [code] | Deterministic replay is possible |
| 19 | Time | Runner rejects a `clock` field | confirmed | NC-a: exit 2, message names `clock` | 81d816f | `try/try-ppl.ts:84`; `controls/NC-a.err` | [code] | — |
| 20 | Holes | Whole-position typed holes with `explains` | confirmed | Position list in the error message | 81d816f | `compile.ts:258-264` | [code] | — |
| 21 | Holes | Normal compile rejects with `UNRESOLVED_AUTHORING_HOLE`, still `wellFormed` | confirmed | PC-b: `CompileFailure`, `wellFormed: true`, 3 diagnostics | 81d816f | `compile.ts:1066-1088`; `controls/PC-b.txt` | [code] | — |
| 22 | Holes | Preview returns markers and `publication: 'Blocked'` | confirmed | All 15 programs → `PreviewPackage` Blocked | 81d816f | `compile.ts:1090`; `compile/types.ts:266` | [code] | — |
| 23 | Holes | First-program contract § 9 P6, P8 | confirmed | P6 hole fields, P8 separate modes | 81d816f | `contracts-constraints.md` (P6/P8 rows) | [contract] | — |
| 24 | Diagnostics | Shape `{code, location, hole?, message}` | confirmed | `Diagnostic` interface | 81d816f | `compile/types.ts:25-30` | [code] | — |
| 25 | Diagnostics | `location` is an RFC 6901 JSON Pointer | confirmed | Doc comment; observed `/nodes/0/contract/hole` | 81d816f | `compile/types.ts:24` | [code] | G02 |
| 26 | Diagnostics | No line or column | confirmed | No such field | 81d816f | `compile/types.ts:25-30` | [code] | G02 |
| 27 | Diagnostics | Eleven stable codes | confirmed | 11-member union; raise lines in § 2 | 81d816f | `compile/types.ts:11-22` | [code] | — |
| 28 | Package authenticity | Object identity via private `WeakMap` | confirmed | `produced` WeakMap | 81d816f | `compile.ts:93-100` | [code] | G03 |
| 29 | Package authenticity | Copies and re-serialized packages rejected | confirmed | `compiledKind` returns null for copies | 81d816f | `compile.ts:95-97` | [code] | G03 |
| 30 | Package authenticity | No serialized IR, no reloadable package | confirmed | No export or loader; README | 81d816f | `README.md:397`; `index.ts` | [code] | G03 |
| 31 | Program fingerprint | None | confirmed | `grep -rln "programDigest\|program fingerprint\|program-digest" src` → nothing | 81d816f | — | [code] | G04 |
| 32 | Program fingerprint | Query-contract digest `ppl-query-contract-digest/0` excludes ids, locations, cites, package | confirmed | Scheme and projection | 81d816f | `identity.ts:26, 101-127` | [code] | Native spelling cannot change Need identity if lowering is faithful |
| 33 | Program fingerprint | Assessment descriptor, snapshot, response digests | confirmed | Three scheme constants | 81d816f | `assessment.ts:33-35` | [code] | — |
| 34 | Outcomes | Evidence `Known{value}` / `Unresolved{causes}` | confirmed | `SuppliedEvidence` | 81d816f | `execute/types.ts:18-20` | [code] | — |
| 35 | Outcomes | Decision `True`/`False`/`{Unknown, causes}` | confirmed | `DecisionValue` | 81d816f | `execute/types.ts:25-27` | [code] | — |
| 36 | Outcomes | Six causes | confirmed | `Cause` | 81d816f | `execute/types.ts:12` | [code] | — |
| 37 | Recommendation | One fixed `Education` action | confirmed | Other action kinds get `UNSUPPORTED_CONSTRUCT` | 81d816f | `compile.ts:595-615` | [code] | G15 |
| 38 | Recommendation | Four dispositions, five reasons | confirmed | `RecommendationDisposition` | 81d816f | `recommendation.ts:36-40` | [code] | — |
| 39 | Execution entry points | Raw-record execution and preview, supplied-results variants, `QueryNeed`, assessment validate/convert/next/reevaluate | confirmed | Exports present | 81d816f | `src/index.ts:175-257` | [code] | — |
| 40 | Runner | `npm run try:ppl -- --program --scenario [--preview] [--json]` | confirmed | Usage text | 81d816f | `try/try-ppl.ts:2, 44-46` | [code] | — |
| 41 | Runner | Exit codes 0/1/2/3/70 | **differs** | `try-ppl` exits 0/1/2/3/70 (`:34`). The same `try:ppl` entry point's `request`/`respond` subcommands also exit `4` ("nothing recorded"), so the runner's exit set is 0/1/2/3/4/70 | 81d816f | `try/try-ppl.ts:34`; `try/try-assess.ts:50, 66` | [code] | A4 and B6 must handle code 4 if they wrap the assessment flow |
| 42 | Runner | Prints results; no expectation or comparison mode | confirmed | No such option or field | 81d816f | `try/try-ppl.ts:44-46, 82-86` | [code] | G06 |
| 43 | Expectation-bearing fixtures | 169 EA + 12 CAN conformance fixtures | confirmed | `find` counts 169 and 12; `validate.py` 181 | 81d816f | `conformance/explicit-assertion-v0/fixtures/` | [code] | — |
| 44 | Expectation-bearing fixtures | 16 examples PPL-01…08c as JSON Patch over base programs, run by test-only runners | confirmed | 16 files; `replace`-only subset; `program-runner.ts`, `fixture-runner.ts` | 81d816f | `programs/check.py:58`; `src/__tests__/support/` | [code] | G05, G07 |
| 45 | CI | `ppl-ci.yml`, gate job `PPL gate` (Node 22/24 typecheck, build, jest; validators; audit) | confirmed | Matrix `['22','24']`; gate needs package, validators, audit | 81d816f | `.github/workflows/ppl-ci.yml:33-39, 56-61, 83-90, 101-122` | [code] | G19 |
| 46 | Service integration / Admin UI / Backend auth / Production engine | (a) No Prism service imports the library; library uses `node:crypto`, Node-only. (b) Admin: separate repo, Next 16, no auth, Monaco with markers, server action via `GRAPHQL_INTERNAL_URL`. (c) pathway-service header trust (AD-1); gateway introspection on, no auth, 10 MB limit. (d) Live engine unrelated to PPL | confirmed (all four parts) | (a) grep exit 1; `createHash` in 5 files. (b) Next `16.1.6`; markers at `JsonEditor.tsx:70` (JSON-only, line 1); `actions.ts:119-122` is the only server action. (c) `index.ts:62-63`; `AUTHORIZATION_DEBT.md:12-25`; `gateway/index.js:46, 71`. (d) no import in `apps/pathway-service` | prism-graphql @ 81d816f; admin @ bc6ba48 | as listed | [code] | G11–G14 |

Row 46 bundles four planning rows that share one supporting grep and inventory. Each part was checked separately in [inventory-admin-backend.md](AV-A0/inventory-admin-backend.md).

**Totals: 46 rows, 45 confirmed, 1 differs (row 41), 0 not found.** Discrepancies 2–5 below are outside the SPEC § 1 table.

**Discrepancies listed, not resolved:**
1. **Runner exit codes** (row 41). See the row.
2. **AVC-P01 example citation.** The case text cites "README:495 vs :379", and the discrepancy itself is real. At the base, `README.md:379` is the Need-identity row. The conflicting statements are:
   - `:34` and `:377`: "Implemented experimentally (R8a merged; R8b in review): episode-only admissibility" and "**R8a merged**: language, S3, identity and Need";
   - `:495`: "Episode-only admissibility is accepted as a contract but not implemented";
   - `:2255`: "each recognize exactly one authored rule shape".

   Source code supports `:34`/`:377`: `anyInEpisode` appears in `compile.ts`, `s3/types.ts:35` and `identity.ts`. A further staleness: `:34`/`:377` say R8b is "in review", but PAL `TRACKER.md:107` records it as accepted. Not corrected (G10).
3. **DEPENDENCIES.md:29 wording** is stale. Proposed text is in § 10.
4. **Conformance README:15 vs :199** case ranges. Recorded only.
5. **Admin markers.** The SPEC claim ("Monaco editor with diagnostic markers exists") holds, but the markers carry no position (G13). Counted as confirmed. The reviewer may treat it as a difference.

## Claims by evidence class

| Claim | Evidence class (SPEC § 5) | Label | Evidence |
|---|---|---|---|
| Compiler behaviour on the 15 programs, the 5 controls and the regression counts | executed observation | [code] | `controls/`, Verification |
| Diagnostic raise lines, export signatures, enums | source reading with path:line | [code] | §§ 2–3, `inventory-exports.md` |
| Admin, gateway and pathway-service facts | source reading at pinned SHAs (subagent-drafted; load-bearing lines re-read by me) | [code] | `inventory-admin-backend.md`; Verification V-6 |
| Contract constraints | document reading, verbatim quotes | [contract] / [owner] for P1–P8, D-R1, D-R7 | `contracts-constraints.md`; Verification V-7 |
| Composition states | document reading at `5e7fd6a` | [code] (tracker text) | `composition-status.md` |
| Header forwarding at the gateway | inference, not run | [unknown] | § 7 |
| "A parser lowering to unchanged JSON need not change `ppl-core-v0`" | not claimed; open question | [proposed] for review | G09 |

## Acceptance accounting

| Case / requirement | Expected | Evidence (test, command, section) | Status |
|---|---|---|---|
| AVC-P01 | Every SPEC § 1 fact re-verified with path:line at the A0 base; every discrepancy listed, not resolved | Superseded by Repair 1, R1.12: the original 46 rows bundled facts (F3) | see R1.12 |
| Prompt § Required work 1–12 | 12 inventory sections | Result §§ 1–12 | pass (claimed) |
| Prompt § Positive and negative controls | PC-a…c, NC-a…b with commands and exit codes | Controls and faults | pass (claimed) |
| Prompt § Regression | Counts recorded, no files changed | Verification V-1…V-5 | pass |
| Prompt § Required evidence | Composition SHA, Node/npm/Python versions | § 10; Verification | pass |

## Controls and faults

Predictions were committed at `14ebe59` ([AV-A0/expectations.md](AV-A0/expectations.md)) before any control ran. The scripts and altered inputs are in `artifacts/AV-A0/controls/`. They contain absolute worktree paths and are kept as historical records, not as portable tools. The portable replacement is [AV-A0/repair-1/av-a0-repro.cjs](AV-A0/repair-1/av-a0-repro.cjs) (Repair 1, R1.7).

| Control or fault | Expected observation | Observed | Reverted and re-passed? |
|---|---|---|---|
| PC-a `node controls/controls.cjs PC-a` (`experimentalCompile` on `programs/schematic-demo-finding.ppl.json`) | Compiled, 0 diagnostics, exit 0 | `outcome: Compiled`, `wellFormed: true`, `diagnostics: []`, package kind `CompiledPackage`; exit 0 | n/a (no input altered) |
| PC-b `node controls/controls.cjs PC-b` (normal compile of `programs/gerd-progressive-dysphagia.ppl.json`) | Refused; exactly 3 `UNRESOLVED_AUTHORING_HOLE`, each with hole ID and pointer | `CompileFailure`, `wellFormed: true`; `H-SCOPE` @ `/applicability/expr/hole`, `H-EVIDENCE` @ `/nodes/0/contract/hole`, `H-URGENCY` @ `/nodes/2/urgency/hole`; script exit 1 (refusal) | n/a |
| PC-c `npm run try:ppl --prefix libs/pathway-language -- --program try/programs/schematic.ppl.json --scenario try/scenarios/established.json` | Exit 0; evaluated result | Exit 0; `Compile: Compiled, 0 diagnostics`; `f.demo True`; `q.demo Known(true)` | n/a |
| NC-a same program, scratch scenario = `established.json` + `"clock":"2026-01-01T00:00:00Z"` (`controls/nc-a-scenario.json`) | Exit 2; stderr names `clock` | Exit 2; stderr "input error: scenario has unsupported field(s) clock; supported: … (clock, mode and supersedesSnapshot are not read by the executor)" | Scratch copy only; tracked scenario untouched |
| NC-b scratch demo program with `applicability.expr` `{"all":[]}` → `{"any":[]}` (`controls/nc-b-program.json`) | `UNSUPPORTED_CONSTRUCT` at `/applicability/expr` | `CompileFailure`, `wellFormed: false`; `UNSUPPORTED_CONSTRUCT` @ `/applicability/expr`, "expression form 'any' is outside this subset in this position" | Scratch copy only |
| INT `git status --porcelain` after all controls | No change outside `artifacts/AV-A0*`, `TRACKER.md` | Empty before the artifact was written; `dist/` and `node_modules/` are ignored | — |

All six matched their predictions, with no deviations. Fault injection does not apply to this discovery slice (prompt § Fault injection).

## Verification

**Tools:** `node --version` v20.20.0, `npm --version` 10.8.2, `python3 --version` 3.12.3. CI uses Node 22 and 24, and no other Node is installed here (G19).

| # | Command | Result |
|---|---|---|
| V-1 | `npm ci --prefix libs/pathway-language` | exit 0; "22 vulnerabilities (20 moderate, 2 critical)" (dev tree); `glob@7` deprecation |
| V-2 | `npm test --prefix libs/pathway-language` | exit 0; Test Suites 45 passed / 45; Tests 1939 passed / 1939 |
| V-3 | `python3 docs/superpowers/records/pathway-language/programs/check.py` | exit 0; "OK: 2 programs, 16 examples, 10 corpus files unchanged (mechanical checks only; not language conformance)" |
| V-4 | `python3 docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/validate.py` | exit 0; "OK: 181 fixtures, 156 contract cases, 7 pairs, 3 history-resolution groups"; 12 deferred to `check-canonical.cjs` |
| V-5 | `npm run typecheck` and `npm run build` (`--prefix libs/pathway-language`) | exit 0, exit 0 |
| V-6 | Re-read of subagent admin/backend claims: `grep -rln pathway-language apps gateway shared` (exit 1); `sed -n '46p;71p' gateway/index.js`; `sed -n '62,63p' apps/pathway-service/src/index.ts`; `git -C <admin> show bc6ba48…:src/components/editor/JsonEditor.tsx \| grep setModelMarkers` (`:70`); `…:src/app/pathways/actions.ts` (`:1`, `:119-122`); `…:package.json` (`"next": "16.1.6"`); `ls-tree \| grep -i 'middleware\|auth'` | all as stated |
| V-7 | Re-read of contract citations: `rfc.md:3, 50`; `stage-a-spec.md:3, 47-49, 647`; PAL `TRACKER.md:30, 107`; `README.md:34, 377, 379, 494, 495, 2255`; `check.py:58`; first-program contract `:137` | all as stated |
| V-8 | `git diff --stat 6a7be52 HEAD -- libs .github apps gateway shared docs/superpowers/specs …/programs …/conformance …/provider-assessment-loop docs/AUTHORIZATION_DEBT.md` | empty: inspected trees equal `origin/main` |
| V-9 | `check-pack.py`, `check-pack.py --base 81d816f1…`, `check-pack.py --next`, `git diff --check`, whitespace scan, changed-file inventory | results in the submission commit description (run after this file was finalized) |

**Checks not run:**
- Node 22 and 24 (not installed).
- The Composition `check-pack.py` and `check-batches.py`. They read a working tree, and Composition was inspected only through `git show`.
- The admin dashboard build or lint (read-only mandate).
- Any runtime check of the live gateway, pathway-service or nginx (out of scope; OD-8).
- `check-canonical.cjs` cross-version (CI only).

## Remaining work and handoff

- **Gaps:** G01–G19, each with its owning slice. Nothing in this slice remains open beyond review.
- **Open decisions (unchanged):**
  - `proposed`: D-AV-01, D-AV-03, D-AV-04, D-AV-08, D-AV-09;
  - `open`: D-AV-02, D-AV-05, D-AV-06, D-AV-07, D-AV-10.
- **For the reviewer:** apply or reject the DEPENDENCIES register proposals in § 10.
- **Next action** (`check-pack.py --next` after submission): independent review of AV-A0 under REVIEW.md.
- No human observations were sought or received.

## Repair 1

2026-12-21. Executor: Claude Opus 5.5 execution session, worktree `features/feat-ppl-authoring-validation-workstream` (not the reviewer).

The repair answers review `adca6bbf`: F1–F4 (blocking) and O1–O2 (optional, both implemented).

| Item | Value |
|---|---|
| Pre-repair SHA | `adca6bbf0f74c9351f4a261feb3d50e3917e96d4` |
| Claim | `39e0412` |
| Expectations | `4bd1fbd` |
| Intermediate inventories commit | `6880068` |

The original claim base `81d816f1`, expectations `14ebe59`, submission `0146ae5` and review `adca6bbf` are unchanged and remain the historical record. [repair-1/expectations.md](AV-A0/repair-1/expectations.md) records which expected values were predictions and which were inventory locks.

### R1.1 Reproduction of the findings (before any change)

Every reproduction ran on the reviewed tree before the artifact or supporting files changed. The working tree equalled `0146ae5` plus the review commit, whose library, program and fixture trees equal `6a7be52`.

| Finding | Procedure and inputs | Original claim | Observation | Why they differ | Corrected behaviour |
|---|---|---|---|---|---|
| F1 counts | The review's one-liner (`git ls-files '*.ppl.json'`, `Counter` of `package.id`) from the repository root | 11 distinct package IDs (`AV-A0.md` § 5; `inventory-programs.md` totals) | 15 files, **9** IDs: schematic, GERD draft, A1/C2 UTI, C2/try GERD, R6/R9 GERD and R6/R9 UTI pairs; R1 GERD, R1 UTI and schematic-preview singletons | The original totals were written by hand, not computed. The census JSON had per-file IDs but no distinct count | 9 IDs, computed and checked by the script |
| F1 usage | `git grep -n <basename>` over tracked files, then the test sources read by hand | G17: C2 and R6/R9 programs "run only by their own hand-run harnesses" | R6 GERD companion is loaded by Jest at `assessment-origin.test.ts:54` and `episode-scope.test.ts:277`; R1 sketches by Jest and CI `R1/check.js:25`; A1 UTI by 8 Jest suites | The original usage column named only one consumer kind per row | Per-program consumer table with three kinds of use kept apart |
| F2 | Python grouping of the `expected` keys of every tracked example and fixture | EA `expected{evidence, decision, causeAttribution, needs, traceAssertions}`; PPL without `queryPreview`; CAN "canonical output" | EA has 5 shapes: `stages` 30, `outcome` 5, `markers` 3, `publication` 3, `diagnostics` 2, `preview` 2. PPL has `queryPreview` in 3. CAN `equalPayload`, `variants`, `undeclaredFields` in 12 | Only the dominant EA shape had been listed | [inventory-expectations.md](AV-A0/inventory-expectations.md) with comparison paths |
| F3 bundling | Read cross-check row 46 | One verdict for service integration, admin UI, backend auth and production engine | Four SPEC topics across two repositories under one disposition | Bundled for brevity | 90 independent facts (R1.3) |
| F3 digests | `sed -n '33,35p;64,68p;285,310p' libs/pathway-language/src/assessment.ts`; B2a.md § 5 | Row 33: "three scheme constants" for descriptor, snapshot and response digests | `:35` `RESPONSE_ENVELOPE` is a format tag checked at `:275`. The response digest is the bare SHA-256 hex `payloadDigest` over `{requestId, responseId, binding, answer, actorId}` (`:309-310`), excluding the tag | A constant list was read as a list of digests | R1.4 |
| F3 production | `git ls-files '*CLAUDE*'` → empty | § 8 cited `CLAUDE.md` as if tracked | That file is local and untracked. Tracked evidence is `merge-readiness/artifacts/M1.md:67, 72` | Local and tracked sources were merged | R1.5 |
| F4 | `git clone` of `0146ae5` into a fresh directory, `npm ci`, build, then `node controls/controls.cjs PC-a` from `artifacts/AV-A0` | Controls reproducible from the listed commands | Exit 1, `Error: Cannot find module '/home/claude/workspace/features/…/dist/index.js'`; PC-b and NC-b fail the same way, and `census.cjs` needs a missing scratch list | Absolute paths to the executor's worktree and scratch directory | Checkout-relative script (R1.7), re-run from a different path |

The F4 clean-checkout reproduction was recorded during this repair as `exit=1 MODULE_NOT_FOUND` for `controls.cjs PC-a`, `PC-b` and `NC-b`. Exit 1 is also the code the old script used for an expected compiler refusal. That is negative control N9 below.

### R1.2 Corrected program inventory (F1)

Computed by the script from Git:
- 15 files and 9 package IDs: 6 IDs shared by a pair of files, 3 by a single file.
- Normal compile: 10 succeed; 5 are refused, with 17 `UNRESOLVED_AUTHORING_HOLE` diagnostics.
- Preview compile: 15 `PreviewPackage` results, all `publication: Blocked`.
- Every value equals the reviewer's expected census and was verified independently.

Of the six shared IDs, only `schematic.demo-finding` covers byte-identical files. A shared ID establishes neither identical content nor program identity, and no identity policy is introduced here.

How the programs are used ([inventory-programs.md](AV-A0/inventory-programs.md) § Consumers, with path:line for every hit):
- **Historical harness executed automatically:** only `R1/check.js` (CI `ppl-ci.yml:93`).
- **Historical programs consumed by automated tests:**
  - R6 GERD companion (2 Jest suites);
  - A1 UTI companion (8 suites);
  - R1 sketches (Jest and CI script).
- **Harness-only or record-only:** C2 edits, the R6 UTI companion and the R9 variants.
- **Documented CLI inputs:** the four `try/` programs.

The search scope, the three indirect consumers read by hand, and the limitations are stated in the supporting file.

### R1.3 SPEC § 1 cross-check at fact level (F3)

**Scope.**
- Repository `prism-graphql` at `adca6bbf`, whose library, programs, conformance, workflow, gateway, apps and docs trees are identical to `origin/main` `6a7be52` (§ Verification V-8). Admin facts are at `prism-admin-dashboard@bc6ba48`.
- "Exec" means observed by running the portable script ([repair-1/av-a0-repro.cjs](AV-A0/repair-1/av-a0-repro.cjs)).
- Negative searches give their command and scope. An unsuccessful search shows absence only within that scope.

**Paths are abbreviated as follows:**

| Short form | Full path |
|---|---|
| `c.ts` | `libs/pathway-language/src/compile/compile.ts` |
| `t.ts` | `…/compile/types.ts` |
| `id.ts` | `…/src/identity.ts` |
| `as.ts` | `…/src/assessment.ts` |
| `ex.ts` | `…/execute/types.ts` |
| `rec.ts` | `…/src/recommendation.ts` |
| `ix.ts` | `…/src/index.ts` |
| `tp.ts` | `…/src/try/try-ppl.ts` |
| `README` | `libs/pathway-language/README.md` |
| `rfc` | `docs/superpowers/specs/2026-09-28-pathway-language-rfc.md` |
| `stA` | `docs/superpowers/specs/2026-09-30-pathway-language-stage-a-spec.md` |
| `ci` | `.github/workflows/ppl-ci.yml` |

| ID | SPEC § 1 topic | Planning claim (one fact) | Disposition | Observation | Repo @ commit | Evidence | Label | Consequence |
|---|---|---|---|---|---|---|---|---|
| S01 | Program source | Programs are JSON (`*.ppl.json`) | confirmed | 15 tracked files, all parsed as JSON objects | pg @ adca6bbf | Exec census; `git ls-files '*.ppl.json'` | [code] | G01 |
| S02 | Program source | No lexer, parser or grammar exists | confirmed | Negative search finds nothing; README matrix says "JSON source only" | pg @ adca6bbf | `git grep -n -i -E "lexer\|tokeni[sz]\|grammar\|\bparser\b" -- libs/pathway-language/src ':(exclude)*/__tests__/*'` → exit 1; `README:397` | [code] | G01 |
| S03 | Program source | `compile()` takes an already-parsed JSON value | confirmed | Verbatim | pg @ adca6bbf | `c.ts:5` | [code] | — |
| S04 | Canonical source | RFC: a typed, versioned JSON AST is the initial canonical source | confirmed | Verbatim; RFC Accepted | pg @ adca6bbf | `rfc:3, 50` | [contract] | — |
| S05 | Canonical source | RFC: a textual syntax can be added as another projection | confirmed | Verbatim | pg @ adca6bbf | `rfc:50` | [contract] | Native text permitted |
| S06 | Canonical source | Stage A: exact spelling deferred to an authoring specification | confirmed | Verbatim; Stage A is Draft (`:3`); `:647` also defers "Textual parser" for `ppl-core-v0` | pg @ adca6bbf | `stA:47-49, 647` | [contract] | G09 |
| S07 | Top-level program | `ppl` = `{languageVersion:"ppl-1", capabilityProfileVersion:"ppl-core-v0"}` | confirmed | Exact values enforced | pg @ adca6bbf | `c.ts:715-722` | [code] | D-AV-02 header |
| S08 | Top-level program | `package`, `applicability`, `nodes` required; `references`, `valueSets` optional | confirmed | `members(...)` call | pg @ adca6bbf | `c.ts:713` | [code] | — |
| S09 | Declaration kinds | `EvidenceQuery`, `Predicate`, `Finding`, `Recommendation` supported | confirmed | `NODE_KINDS` | pg @ adca6bbf | `c.ts:57` | [code] | — |
| S10 | Declaration kinds | `EvidenceReference` supported | confirmed | Only inside `references`; in `nodes` it is `UNSUPPORTED_CONSTRUCT` | pg @ adca6bbf | `c.ts:56-57, 790-799` | [code] | Grammar keeps the position rule |
| S11 | Declaration kinds | `DerivedValue`, `Choice`, `Need`, `Group` recognized but rejected with `UNSUPPORTED_CONSTRUCT` | confirmed | Known kind outside the node subset → `UNSUPPORTED_CONSTRUCT` | pg @ adca6bbf | `c.ts:56, 785-786` | [code] | G15 |
| S12 | Expressions | Program positions admit `ref`, `evidenceValue`, `all`, `hole` | confirmed | `Expr` union is exactly these | pg @ adca6bbf | `t.ts:35-39` | [code] | — |
| S13 | Expressions | `any` is not authorable | confirmed | Exec NC-b: `UNSUPPORTED_CONSTRUCT` at `/applicability/expr` | pg @ adca6bbf | Exec NC-b; `README:494` | [code] | G15 |
| S14 | Expressions | `not` is not authorable | confirmed | Not in `Expr` (code reading, not executed) | pg @ adca6bbf | `t.ts:35-39`; `README:494` | [code] | G15 |
| S15 | Query contract | One record model `demo-model/DemoAssessment@0.1` | confirmed | `RECORD_TYPE` | pg @ adca6bbf | `c.ts:39` | [code] | G15 |
| S16 | Query contract | One policy `explicit-assertion-v0` | confirmed | `POLICY` | pg @ adca6bbf | `c.ts:40` | [code] | G15 |
| S17 | Query contract | Episode rule `eq(c.episode, ctx.episode)` only | confirmed | Constant and check | pg @ adca6bbf | `c.ts:50, 422-424` | [code] | — |
| S18 | Query contract | Encounter rule: the same-encounter form | confirmed | `SAME_ENCOUNTER` | pg @ adca6bbf | `c.ts:89-91` | [code] | — |
| S19 | Query contract | Encounter rule: `anyInEpisode` | confirmed | `{anyInEpisode: true}` | pg @ adca6bbf | `c.ts:89-91`; `s3/types.ts:35` | [code] | — |
| S20 | Time | No clock | confirmed | README rows | pg @ adca6bbf | `README:391, 497` | [code] | G15 |
| S21 | Time | No recency rule | confirmed | "No clock and no recency rule in this subset" | pg @ adca6bbf | `README:391` | [code] | G15 |
| S22 | Time | Evaluation takes no evaluation time | confirmed | No time field in the scenario fields or the raw input | pg @ adca6bbf | `tp.ts:82-86`; `README:391` | [code] | Deterministic replay |
| S23 | Time | The runner rejects a `clock` field | confirmed | Exec NC-a: exit 2, "unsupported field(s) clock" | pg @ adca6bbf | Exec NC-a; `tp.ts:84` | [code] | — |
| S24 | Holes | Holes stand only in whole positions | confirmed | Position list; elsewhere `UNSUPPORTED_CONSTRUCT` | pg @ adca6bbf | `c.ts:258-264` | [code] | — |
| S25 | Holes | Holes are typed | confirmed | `HoleInfo` has a type; the type must equal the position's type | pg @ adca6bbf | `t.ts:41-46`; first-program contract `:52` | [code] | — |
| S26 | Holes | Holes carry `explains` | confirmed | Required member; empty → `SOURCE_INVALID` | pg @ adca6bbf | `c.ts:164-172`; `t.ts:46` | [code] | — |
| S27 | Holes | Normal compilation rejects holes with `UNRESOLVED_AUTHORING_HOLE` | confirmed | Exec PC-b: 3 diagnostics | pg @ adca6bbf | Exec PC-b; `c.ts:1076` | [code] | — |
| S28 | Holes | A rejected holed program is still `wellFormed` | confirmed | Exec PC-b `wellFormed: true` | pg @ adca6bbf | Exec PC-b; `c.ts:1066-1088` | [code] | — |
| S29 | Holes | Preview returns markers | confirmed | Exec census: markers 5/6/6/5/3 on the holed files | pg @ adca6bbf | Exec census; `c.ts:1090-` | [code] | — |
| S30 | Holes | Preview publication is `'Blocked'` | confirmed | Exec census: 15/15 | pg @ adca6bbf | Exec census; `t.ts:266` | [code] | — |
| S31 | Holes | First-program contract § 9 P6, P8 | confirmed | P6 hole fields; P8 separate modes | pg @ adca6bbf | first-program contract `:52`; [contracts-constraints.md](AV-A0/contracts-constraints.md) | [contract] | — |
| S32 | Diagnostics | Shape `{code, location, hole?, message}` | confirmed | `Diagnostic` interface | pg @ adca6bbf | `t.ts:25-30` | [code] | — |
| S33 | Diagnostics | `location` is an RFC 6901 JSON Pointer | confirmed | Doc comment; observed pointers in PC-b | pg @ adca6bbf | `t.ts:24`; Exec PC-b | [code] | G02 |
| S34 | Diagnostics | No line or column | confirmed | No such member | pg @ adca6bbf | `t.ts:25-30` | [code] | G02 |
| S35 | Diagnostics | Eleven stable codes | confirmed | 11-member union | pg @ adca6bbf | `t.ts:11-22` | [code] | — |
| S36 | Package authenticity | Object identity through a private `WeakMap` | confirmed | `produced` WeakMap | pg @ adca6bbf | `c.ts:93-100` | [code] | G03 |
| S37 | Package authenticity | Copies are rejected | confirmed | `compiledKind` is `null` for non-produced objects | pg @ adca6bbf | `c.ts:95-97` | [code] | G03 |
| S38 | Package authenticity | Re-serialized packages are rejected | confirmed | A JSON round trip yields a new object, which the same check refuses (code reading; not executed) | pg @ adca6bbf | `c.ts:95-97` | [code] | G03 |
| S39 | Package authenticity | No serialized IR | confirmed | README matrix | pg @ adca6bbf | `README:397` | [code] | G03 |
| S40 | Package authenticity | No reloadable package | confirmed | No loader export; negative search | pg @ adca6bbf | `git grep -n -i -E "deserial\|loadPackage\|loadCompiled\|fromJSON\|reviveP" -- libs/pathway-language/src` → exit 1; `ix.ts` | [code] | G03 |
| S41 | Program fingerprint | No program fingerprint exists | confirmed | Negative search | pg @ adca6bbf | `git grep -n -i -E "programDigest\|program[- ]fingerprint\|program-digest\|packageDigest" -- libs/pathway-language/src` → exit 1 | [code] | G04 |
| S42 | Program fingerprint | Query-contract digest scheme `ppl-query-contract-digest/0` | confirmed | Constant | pg @ adca6bbf | `id.ts:27` | [code] | — |
| S43 | Program fingerprint | The contract digest excludes the package namespace and query ID | confirmed | Projection members; doc comment | pg @ adca6bbf | `id.ts:104-127` | [code] | — |
| S44 | Program fingerprint | The contract digest excludes locations and cites | confirmed | Same | pg @ adca6bbf | `id.ts:104-107` | [code] | — |
| S45 | Program fingerprint | The contract digest "excludes ids" | **differs** | Holds for declaration and query IDs. The pinned **value-set ID** is inside the projection (`valueSet: {id, expansion, coveredSystems}`), deliberately (Rule V) | pg @ adca6bbf | `id.ts:122`; `need-identity-proposal.md:30` | [code] | A lowering that renames a value-set ID changes Need identity (D-AV-01, A2b) |
| S46 | Program fingerprint | A digest exists for assessment descriptors | confirmed | Structured `{scheme: ppl-assessment-descriptor-digest/0, sha256}` | pg @ adca6bbf | `as.ts:33, 285-289, 303-305` | [code] | R1.4 |
| S47 | Program fingerprint | A digest exists for snapshots | confirmed | Structured `ppl-snapshot-content/0` | pg @ adca6bbf | `as.ts:34, 510`; `assessment-snapshot.ts:237` | [code] | R1.4 |
| S48 | Program fingerprint | A digest exists for responses | confirmed | The response **payload** digest is a bare SHA-256 hex with no scheme. `RESPONSE_ENVELOPE` (`:35`), cited by SPEC, is a format tag and not a digest | pg @ adca6bbf | `as.ts:35, 64-68, 275, 309-310`; PAL `B2a.md:200-206` | [code] | R1.4 |
| S49 | Outcomes | Evidence `Known{value}` / `Unresolved{causes}` | confirmed | `SuppliedEvidence` | pg @ adca6bbf | `ex.ts:18-20` | [code] | — |
| S50 | Outcomes | Decision `True` / `False` / `{Unknown, causes}` | confirmed | `DecisionValue` | pg @ adca6bbf | `ex.ts:25-27` | [code] | — |
| S51 | Outcomes | Causes: the six listed | confirmed | `Cause` | pg @ adca6bbf | `ex.ts:12` | [code] | — |
| S52 | Recommendation | One fixed `Education` action | confirmed | Other kinds `UNSUPPORTED_CONSTRUCT` | pg @ adca6bbf | `c.ts:595-615` | [code] | G15 |
| S53 | Recommendation | Dispositions `NotApplicable` / `Withheld` / `Unresolved` / `Proposed` | confirmed | Union | pg @ adca6bbf | `rec.ts:37` | [code] | — |
| S54 | Recommendation | Reasons: the five listed | confirmed | Union | pg @ adca6bbf | `rec.ts:38` | [code] | — |
| S55 | Execution entry points | Raw-record execution and preview | confirmed | Exports | pg @ adca6bbf | `ix.ts:252-253` | [code] | — |
| S56 | Execution entry points | Supplied-results variants | confirmed | Exports | pg @ adca6bbf | `ix.ts:248-249` | [code] | — |
| S57 | Execution entry points | `experimentalQueryNeed` | confirmed | Export | pg @ adca6bbf | `ix.ts:179` | [code] | — |
| S58 | Execution entry points | Assessment validate / convert / next / reevaluate | confirmed | Exports | pg @ adca6bbf | `ix.ts:182, 205, 212, 218` | [code] | — |
| S59 | Runner | `npm run try:ppl -- --program --scenario [--preview] [--json]` | confirmed | Usage text | pg @ adca6bbf | `tp.ts:2, 44-46` | [code] | — |
| S60 | Runner | Exit codes 0/1/2/3/70 | **differs** | `request`/`respond` through the same entry point also exit 4 | pg @ adca6bbf | `tp.ts:34`; `try/try-assess.ts:50, 66` | [code] | A4/B6 handle code 4 |
| S61 | Runner | Prints results | confirmed | Exec PC-c output | pg @ adca6bbf | Exec PC-c | [code] | — |
| S62 | Runner | No expectation mode | confirmed | No option or scenario field | pg @ adca6bbf | `tp.ts:44-46, 82-86` | [code] | G05 |
| S63 | Runner | No comparison mode | confirmed | Same | pg @ adca6bbf | `tp.ts:44-46` | [code] | G06 |
| S64 | Expectation-bearing fixtures | 169 EA conformance fixtures | confirmed | Exec expectation census | pg @ adca6bbf | Exec; `validate.py` 181 total | [code] | — |
| S65 | Expectation-bearing fixtures | 12 CAN fixtures | confirmed | Exec expectation census | pg @ adca6bbf | Exec | [code] | — |
| S66 | Expectation-bearing fixtures | 16 program examples PPL-01…08c | confirmed | Exec expectation census | pg @ adca6bbf | Exec; `check.py` | [code] | — |
| S67 | Expectation-bearing fixtures | Examples are JSON Patch over base programs | confirmed | `program.file` + `patch`; `replace` only | pg @ adca6bbf | `check.py:58`; `program-runner.ts:301-302` | [code] | G07 |
| S68 | Expectation-bearing fixtures | Checked by test-only runners | confirmed | Engine comparison happens only in `src/__tests__/support/` runners (Jest). Qualification: EA-051a/b are not run, and some fields are never compared (G20) | pg @ adca6bbf | `fixture-runner.ts:436-438`; [inventory-expectations.md](AV-A0/inventory-expectations.md) | [code] | G05, G20 |
| S69 | CI | `ppl-ci.yml` with gate job `PPL gate` | confirmed | Job name | pg @ adca6bbf | `ci:8, 119` | [code] | — |
| S70 | CI | Node 22 / 24 matrix | confirmed | `node: ['22', '24']` | pg @ adca6bbf | `ci:38-39` | [code] | G19 |
| S71 | CI | Typecheck, build, jest | confirmed | Steps | pg @ adca6bbf | `ci:56-61` | [code] | — |
| S72 | CI | Validators | confirmed | `validate.py`, `--self-test`, `check.py`, `R1/check.js` | pg @ adca6bbf | `ci:83-93` | [code] | — |
| S73 | CI | Audit | confirmed | `npm audit --omit=dev --audit-level=high` | pg @ adca6bbf | `ci:115` | [code] | — |
| S74 | Service integration | No Prism service imports the library | confirmed (searched scope) | Negative search over tracked `apps`, `gateway` and `shared` | pg @ adca6bbf | `git grep -l "pathway-language" -- apps gateway shared` → exit 1 | [code] | G11 |
| S75 | Service integration | The library imports `node:crypto` | confirmed | `createHash` in 5 files; `randomBytes` in `try-assess` | pg @ adca6bbf | `as.ts:15`, `assessment-record.ts:14`, `id.ts:12`, `s1/payload.ts:6`, `s6/gaps.ts:19` | [code] | G11 |
| S76 | Service integration | The library is Node-only | confirmed (derived) | Follows from S75: `ix.ts` re-exports modules that import `node:crypto`. Browser bundling with a polyfill was not tried | pg @ adca6bbf | as S75 | [code] | G11, D-AV-04 |
| S77 | Admin UI | Separate repository | confirmed | `Prism-Clinical/prism-admin-dashboard`, its own git repository | admin @ bc6ba48 | `git -C <admin> rev-parse bc6ba48` | [code] | EXT-ADMIN |
| S78 | Admin UI | Next 16 | confirmed | `"next": "16.1.6"` | admin @ bc6ba48 | `package.json:20` | [code] | — |
| S79 | Admin UI | No authentication anywhere | confirmed (searched scope) | No auth library, session or middleware in `src` and `package.json`. Not covered: edge or proxy layers (nginx, Cloudflare), which are live configuration and were not observed | admin @ bc6ba48 | `git grep -n -i -E "next-auth\|getServerSession\|authorization:\|bearer\|signIn\(\|jsonwebtoken\|clerk\|auth0\|withAuth\|requireAuth" bc6ba48 -- src package.json` → exit 1; `git ls-tree -r --name-only bc6ba48 \| grep -i -E "middleware\|(^\|/)auth"` → none | [code] | G12 |
| S80 | Admin UI | A Monaco editor exists | confirmed | Dependency and import | admin @ bc6ba48 | `package.json:14`; `src/components/editor/JsonEditor.tsx:5` | [code] | — |
| S81 | Admin UI | Diagnostic markers are supported | confirmed | `setModelMarkers` with optional line and column. Current callers supply no positions (R1.5) | admin @ bc6ba48 | `JsonEditor.tsx:19-24, 61-70` | [code] | G13 |
| S82 | Admin UI | Server actions call the gateway via `GRAPHQL_INTERNAL_URL` | confirmed | One server action (`uploadPathwayAction`), the only `'use server'` file | admin @ bc6ba48 | `src/app/pathways/actions.ts:1, 91, 120`; `git grep -n "use server" bc6ba48 -- src` → 1 hit | [code] | — |
| S83 | Backend auth | pathway-service trusts caller-asserted `x-user-id` / `x-user-role` | confirmed | Read from request headers with defaults | pg @ adca6bbf | `apps/pathway-service/src/index.ts:62-63` | [code] | G12 |
| S84 | Backend auth | This is authorization debt AD-1 | confirmed | Recorded | pg @ adca6bbf | `docs/AUTHORIZATION_DEBT.md:12, 16-25` | [code] | G12 |
| S85 | Backend auth | Gateway introspection on | confirmed | `introspection: true` | pg @ adca6bbf | `gateway/index.js:46` | [code] | G12 |
| S86 | Backend auth | Gateway has no auth | confirmed (inspected file) | `/graphql` gets only `cors`, `express.json` and `expressMiddleware(server)` with no `context`. Deployed configuration not observed | pg @ adca6bbf | `gateway/index.js:51-73` | [code] | G12 |
| S87 | Backend auth | Gateway 10 MB JSON limit | confirmed | `express.json({ limit: '10mb' })` | pg @ adca6bbf | `gateway/index.js:71` | [code] | — |
| S88 | Production engine | pathway-service code does not use PPL | confirmed | Negative search; merge-readiness record | pg @ adca6bbf | `git grep -l "pathway-language" -- apps/pathway-service` → exit 1; `merge-readiness/artifacts/M1.md:67` | [code] | — |
| S89 | Production engine | The live engine is pathway-service (phase-1 interpreter), separate from PPL | confirmed (tracked and local documentation only) | Tracked: `M1.md:72` (live host deployed manually under pm2); direction record `:11, 44`. The workspace `CLAUDE.md` is local and untracked (`git ls-files '*CLAUDE*'` → empty) | pg @ adca6bbf | as listed | [contract] / [local] | — |
| S90 | Production engine | The live deployment is currently unrelated to PPL | **not found** | Not observed. No live probe was made or requested (OD-8); repository inspection cannot establish deployed state | — | — | [unknown] | Out of AV scope (R-PROD-5) |

**Totals: 90 facts. 87 confirmed, 2 differ (S45, S60), 1 not found (S90).** This replaces the original "46 rows, 45 confirmed, 1 differs, 0 not found".

**Observations not stated in SPEC § 1**, recorded because the review or the prompt asked for the distinction:

| ID | Observation | Evidence | Label | Owner |
|---|---|---|---|---|
| X1 | Admin callers pass `{message}` only, so markers fall back to line 1 | admin `useJsonGraphSync.ts:176, 187-190, 243, 254-257` | [code] | AV-A5b, AV-C3 (G13) |
| X2 | Gateway header forwarding to subgraphs is **unresolved**. No custom data source or context function is configured, and the framework default was not verified | `gateway/index.js:36-39, 72` | [unknown] | AV-A5a |
| X3 | Admin has no `test` script and no test files | admin `package.json` scripts; `ls-tree` | [code] | AV-C2b, AV-C5 (G14) |
| X4 | Deterministic response-record ID: hex SHA-256 of RFC 8785 `{scheme: ppl-assessment-response-record/0, requestId, responseId}` | `assessment-record.ts:24, 59-60`; PAL `B2b.md:85` | [code] | R1.4 |

The four discrepancies outside the table that were listed originally stand unchanged:
- the AVC-P01 citation;
- `DEPENDENCIES.md:29`;
- conformance README `:15` vs `:199`;
- admin markers, now split into S81 and X1.

### R1.4 Digest and identity distinctions (F3)

No digest, algorithm, projection or identity rule is changed. Path prefixes: `src/` is `libs/pathway-language/src/`; PAL is `provider-assessment-loop/artifacts/`.

| # | Item | Purpose | Representation | Scheme ID | Input projection | Exclusions | Computed | Consumed | Whole program? |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Query-contract digest | Content identity of one complete EvidenceQuery contract | `{scheme, sha256}` | `ppl-query-contract-digest/0` (`id.ts:27`) | scheme, languageVersion, capabilityProfileVersion, declaration `{kind, subject, output}`, policy, retrieve `{recordType, sources, valueSet{id, expansion, coveredSystems}}`, corrections, admissible, establishes, refutes (`id.ts:113-127`) | package namespace, query ID, runtime bindings, locations, cites, source copy, other declarations (`id.ts:104-107`) | `contractDigest` `id.ts:132-133` | Need key `contractDigest`; request validation `as.ts:194` | **no**, one query |
| 2 | Assessment descriptor digest | Binds a request to the exact question asked (B2a-P1) | `{scheme, sha256}` | `ppl-assessment-descriptor-digest/0` (`as.ts:33`) | scheme, prompt, answerType, answers | location, owning query (`as.ts:303`) | `descriptorDigest` `as.ts:304-305` via `structuredDigest` `:285-289` | request and response `binding.descriptorDigest` (`as.ts:197`) | no |
| 3 | Snapshot content digest | Identity of the evaluated snapshot content | `{scheme, sha256}` | `ppl-snapshot-content/0` (`as.ts:34`) | scheme, revisions, retractions, coverage, failures, rejectedItems (`as.ts:510`; `assessment-snapshot.ts:237`) | snapshot ID (registry key) | `as.ts:510`; `assessment-snapshot.ts:237` | snapshot registry `contentDigest` (`as.ts:369`); PAL `B2b.md:211` | no |
| 4 | Response payload digest | Replay identity and equality of an accepted response (B2a-P5) | **bare** 64-hex string | **none** (`as.ts:64`: "not a structured digest") | RFC 8785 of `{requestId, responseId, binding, answer, actorId}` | the `envelope` tag (`as.ts:308`; `B2a.md:204`) | `payloadDigest` `as.ts:309-310` | acceptance ledger `payloadDigest` (`as.ts:66-68, 374-377, 530-533, 610`) | no |
| 5 | Response envelope tag | Format version of the submitted envelope | string constant | n/a, it **is** the format tag `ppl-assessment-response/0` (`as.ts:35`) | — | not hashed | — | `e.envelope !== RESPONSE_ENVELOPE` → `WrongEnvelope` (`as.ts:275`) | no |
| 6 | Need identity | Which question is unresolved, independent of spelling | structured key `{query:{package, id}, contractDigest, subject, encounter?, …}` | via #1 | runtime bindings plus #1 | episode-only keys omit `encounter` | `experimentalNeedIdentity` (`id.ts`; `ix.ts:177`) | `experimentalQueryNeed`, assessment requests | no |
| 7 | Response record local ID | Deterministic record key for an accepted response | bare 64-hex | domain separator `ppl-assessment-response-record/0` inside the hashed object (`assessment-record.ts:24`) | `{scheme, requestId, responseId}` | — | `responseRecordLocalId` `assessment-record.ts:59-60` | record `key.localId` (PAL `B2b.md:85`) | no |
| 8 | S1 payload digest / variant ID | Revision payload equality (CANONICALIZATION.md) | hex; variant `ref#digest` | none | normalized payload | undeclared fields reported separately | `s1/payload.ts:195-196` | S1–S6 identities; CAN fixtures | no |
| 9 | S6 statement digest | Identity of a coverage statement variant | hex in `{kind, id, digest}` | none | canonical statement bytes | — | `s6/gaps.ts:257` | gap relevance | no |
| 10 | Whole-program fingerprint | — | **absent** | — | — | — | — (S41) | — | — (G04) |

### R1.5 Evidence boundaries: production, admin and gateway (F3)

- **Production:** § 8 now separates tracked evidence, local instructions, historical direction, code-level observation and unobserved live state (S88–S90). No live host, secret, deploy or restart was touched.
- **Admin markers** are three separate claims:
  - the mechanism supports markers (S81);
  - current callers supply no meaningful positions (X1);
  - suitability for future PPL integration is not assessed and belongs to AV-A5b / AV-C3 (G13).
- **Gateway:** the observed configuration (S85–S87) is kept apart from framework-default assumptions (X2, unresolved, AV-A5a). The original "probably not forwarded" inference is withdrawn as a fact.

### R1.6 Expected-outcome inventory (F2)

See [inventory-expectations.md](AV-A0/inventory-expectations.md).

**Shapes.** 8 distinct shapes in 197 files:

| Family | Shapes | Files |
|---|---|---|
| EA | 5: evaluation 134, stage 26, stage+evidence 4, preview 3, compilation 2 | 169 |
| CAN | 1 | 12 |
| PPL | 2: base shape 13, with `queryPreview` 3 | 16 |

Field frequencies are reported separately from shapes.

**Comparison behaviour traced in code:**
- *Exact deep-equal:* EA evidence and decision.
- *Order-insensitive sets:* causeAttribution, and PPL diagnostics and attribution.
- *Partly one-way:* trace facts.
- *Not compared:* `needs.obligations`, EA-051a/b compilation fixtures, CAN `equalPayload` in Jest (it is checked for consistency in `validate.py`).
- *Exit status:* all Jest failures fail `npm test` and CI.

**Historical PAL artifacts:**
- R6 and R9 predictions;
- R9's rejection of unpredicted fields and its pinned deviations;
- C2 `predictions.js`.

All three are hand-run. No author-facing format is designed (A3/A4).

### R1.7 Portable reproduction procedure (F4)

**From any clean checkout, at any path:**

```
npm ci --prefix libs/pathway-language
node docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A0/repair-1/av-a0-repro.cjs
```

The second command can be run from any working directory.

**What the script does:**
- Finds the repository from its own location (`git rev-parse --show-toplevel`), or from `--root`.
- Builds the library first. If the build fails, it stops with exit 2 and never falls back to an existing `dist/`. `--no-build` uses the existing build, and exits 2 if it is missing.
- Derives the program and fixture lists from `git ls-files`.
- Writes generated inputs (NC-a scenario, NC-b program) to a fresh `os.tmpdir()` directory and removes it afterwards.
- Compiles in-process and checks outcome, `wellFormed`, and the exact code/pointer/hole triples.
- Runs the CLI as a child process and checks its real exit status and output.
- Treats module-loading failures as prerequisites (exit 2), never as compiler refusals.
- Compares `git status --porcelain=v1 --untracked-files=all` before and after, taking the second snapshot before the temporary directory is removed.
- Checks the byte-identity of `expectations.md` at `14ebe59` and of the `0146ae5` control captures. A shallow clone without that history skips these checks.

**Exit codes:** 0 match, 1 differs, 2 prerequisite failed, 70 script defect. There are 59 checks: program census (17), inventory reconciliation (2), usage (15), expectation shapes, fields and comparison (5), exports (3), the six controls and INT (6), and historical identity (11).

**Historical files.** The original `controls/*.cjs`, `census.cjs`, inputs and captures are kept unchanged as historical evidence. They are not portable.

### R1.8 O1 and O2

- **O1, lowering.** The executive summary now describes lowering to the current JSON source as the D-AV-01 proposal (`proposed`). Native PPL as the author-facing language is the approved owner direction (OD-1, OD-2); the lowering target is not decided.
- **O1, § 6.10.** The executive summary now says the original baseline is designated and locked before PPL authorship (Q₀), then the program is bound before execution. Committing before execution alone is insufficient. Original predictions, post-authorship pre-execution revisions and post-execution revisions stay distinct. The policy itself is unchanged.
- **O2.** `inventory-exports.md` no longer says that the artifact lists the type names. It now carries all 233 names, enumerated with the TypeScript checker using the package's own `typescript`. The script verifies 68 values, 31 functions, 24 classes (all `Error` subclasses), 13 constants, 233 types, and 68 runtime keys.

### R1.9 Superseded claims

| Where (at `0146ae5`) | Original statement | Replaced by |
|---|---|---|
| § 5; `inventory-programs.md` totals | "There are 11 distinct package IDs" | 9 (R1.2) |
| `inventory-programs.md` row 9 | R6 UTI companion "PAL R6/R9 trial.js" | R6 `trial.js:40` only |
| G17 | "Historical PAL programs (C2, R6/R9 copies) run only by their own hand-run harnesses" | Revised G17 |
| § 6 | Historical harnesses "are not in `npm test` or CI" | Except `R1/check.js` in CI; Jest consumes some of their programs |
| § 5 table | EA/PPL/CAN expected-format cells (one EA shape; PPL without `queryPreview`; CAN "canonical output") | 8 shapes (R1.6) |
| § 1, row 33, G04 | "assessment descriptor, snapshot content and response envelope schemes (`assessment.ts:33-35`)" | R1.4 rows 2–5 |
| Cross-check row 46 and totals | One bundled verdict; "46 rows, 45 confirmed, 1 differs, 0 not found" | R1.3, 90 facts, 87 / 2 / 1 |
| Row 32 | "excludes ids, locations, cites, package" confirmed | S43–S45 (S45 differs) |
| § 4 admin markers; discrepancy 5 | "markers are JSON-only … every marker lands on line 1" | S81 + X1 |
| § 7 | "Unverified inference: … headers are probably not forwarded" | X2, unresolved |
| § 8 | "Per `CLAUDE.md` § Live Deployment …" as repository evidence | R1.5, S88–S90 |
| Executive summary | "A native syntax therefore needs a source map onto the JSON it lowers to" | Scoped to the D-AV-01 proposal (O1) |
| Executive summary | "prediction committed before execution and compared afterwards" | § 6.10 ordering (O1) |
| `inventory-exports.md:3` | Type names "listed in the artifact §3" | List appended (O2) |
| Controls § | `node controls/controls.cjs …` as reproduction commands | R1.7 |

### R1.10 Targeted negative controls (prompt § 9)

Predictions were committed at `4bd1fbd` ([repair-1/expectations.md](AV-A0/repair-1/expectations.md)) before the first run. The driver is [repair-1/negative-controls.sh](AV-A0/repair-1/negative-controls.sh). It runs against a disposable local clone of `6880068` under `${TMPDIR:-/tmp}` (this run used `/tmp/av-a0-neg.enzfs1/clone`), with `cwd=/`.

| # | Kind | Prediction | Observed |
|---|---|---|---|
| N0 | executable | exit 0 | exit 0, 59/59 |
| N1a: inventory states 11 IDs | executable | 1, inventory reconciliation | 1, "inventory states 11, git census gives 9" |
| N1b: a program's package ID changed | executable | 1, census | 1, census totals and per-file row |
| N2: program omitted from the index | executable | 1, file list and reconciliation | 1, "git ls-files gives 14: missing …R9/uti-education.episode-only…"; totals; "inventory names 15, git lists 14" |
| N3: `markers` deleted from EA-050 | executable | 1, shapes | 1, shapes and EA field frequencies |
| N4: envelope classified as a digest | manual | inspection | Independently re-read: `as.ts:35` (tag), `:275` (equality check), `:308-310` (payload digest excludes `envelope`), PAL `B2a.md:204`. R1.4 row 5 classifies it as a tag |
| N5: bundled or missing SPEC § 1 disposition | manual | inspection | Every one of the 21 SPEC § 1 rows maps to S01–S90; each S row has exactly one disposition; totals recounted mechanically from the table (87 / 2 / 1) |
| N6: different checkout location and cwd | executable | 0 | 0 |
| N7: `dist/` missing, `--no-build` | executable | 2 | 2, "compiled library missing" |
| N8: build fails with a prior `dist/` present | executable | 2 | 2, "build failed (exit 2); an existing dist/ is NOT used" |
| N9a: CLI module-loading failure (old exit 1) | executable | 2 | 2, "CLI module loading failed (exit 1): Cannot find module" |
| N9b: library module-loading failure | executable | 2 | 2, "compiled library failed to load" |
| N10a: hole ID renamed | executable | 1, PC-b | 1, PC-b shows `H-URGENCY-RENAMED` |
| N10b: extra member in a hole | executable | 1, PC-b | 1, PC-b `UNKNOWN_EXECUTABLE_PROPERTY /nodes/2/urgency/bogus`, `wellFormed=false` |
| N11: established scenario gains `clock` | executable | 1, PC-c | 1, PC-c exit 2 |
| N12: `TMPDIR` inside the repository | executable | 1, INT | 1, INT before/after differ |
| N0-after: restored clone | executable | 0 | 0; clone clean at the end |

All 15 executable controls behaved as predicted, and the driver exited 0. N4 and N5 are manual inspections, by design.

### R1.11 Verification

**Environment.** Node v20.20.0, npm 10.8.2, Python 3.12.3. Node 22 and 24 are not installed. A user-scope `npx node@22` download was refused by the session's permission policy, so no CI runtime was exercised locally. The review ran the suite on Node 24.4.1.

| # | Command (`--prefix libs/pathway-language` where npm) | Result |
|---|---|---|
| R-1 | `npm ci` | exit 0; "added 281 packages … 22 vulnerabilities (20 moderate, 2 critical)"; `inflight`, `glob@7` deprecations. This is the install-time audit summary only, not an independent current online audit. No dependency was changed |
| R-2 | `npm test` | exit 0; 45/45 suites, 1939/1939 tests |
| R-3 | `python3 …/programs/check.py` | exit 0; "OK: 2 programs, 16 examples, 10 corpus files unchanged" |
| R-4 | `python3 …/conformance/explicit-assertion-v0/validate.py` | exit 0; "OK: 181 fixtures, 156 contract cases, 7 pairs, 3 history-resolution groups"; 12 deferred |
| R-5 | `npm run typecheck`; `npm run build` | exit 0; exit 0 |
| R-6 | `node …/repair-1/av-a0-repro.cjs` (with build) in this worktree | First run (before the inventory rewrite) exit 1: the expected stale-ID-count failure, plus deviation D1 below. After the corrections, exit 0, 59/59 |
| R-7 | `bash …/repair-1/negative-controls.sh` | exit 0 (R1.10) |
| R-8 | Clean-checkout reproduction: `git clone` of the pushed remote branch at `6880068`, the commit holding the final script and inventories, into a fresh directory under a different path, with no `dist/` and no executor scratch files referenced; `npm ci`; the script run from `cwd=/` | `npm ci` exit 0; script exit 0, **59/59**, no SKIP (full history, so the historical byte-identity checks ran); the clone's `git status` was empty afterwards. A re-run at the final submission commit is reported in the submission commit description |
| R-9 | `check-pack.py`, `--base adca6bbf…`, `--next`, `git diff --check`, `.github/scripts/ppl-whitespace.sh`, changed-file inventory | see the submission commit description |

**Deviation D1** (from an inventory lock, not a control prediction):
- **What:** the `4bd1fbd` usage lock for `try/programs/schematic.ppl.json` included `RECORD`.
- **Cause:** the only such hit is AV-A0's own `controls/PC-c.out`. My reproduction one-off had a broken exclusion pathspec and counted the AV pack; the script excludes it correctly.
- **Fix:** the lock constant in `av-a0-repro.cjs` was corrected and annotated. `repair-1/expectations.md` is unchanged. No control prediction deviated.

### R1.12 Acceptance accounting (revised)

| Case / requirement | Evidence | Status |
|---|---|---|
| AVC-P01 | 90 individual SPEC § 1 facts, each with its own disposition, observation, repository@commit, path:line or a negative-search command with scope, label and consequence (R1.3). Discrepancies listed, not resolved | pass (claimed; for re-review) |
| F1 | R1.2; `inventory-programs.md`; script census and reconciliation; N1a/N1b/N2 | claimed resolved |
| F2 | R1.6; `inventory-expectations.md`; script shapes; N3 | claimed resolved |
| F3 | R1.3–R1.5; N4, N5 manual | claimed resolved |
| F4 | R1.7; N6–N12; clean-checkout run (R-8) | claimed resolved |
| O1, O2 | R1.8 | implemented |
| Regression | R-1…R-5 | pass |

### R1.13 Remaining limitations and open questions

- The usage search finds basename references only. Runtime-constructed paths beyond the three indirect consumers read by hand would be missed.
- S90 (live state) is not found by design. X2 (header forwarding) is unresolved and belongs to AV-A5a.
- S45 reads the planning phrase "excludes ids" literally. A reviewer may consider it was meant as "declaration IDs" only, which would make it confirmed.
- Node 22/24 were not run locally. The Composition check scripts, the admin build and lint, and `check-canonical.cjs` were not run locally either (CI runs the last).
- Open decisions are unchanged: `proposed` D-AV-01/03/04/08/09; `open` D-AV-02/05/06/07/10. No decision was approved and no owner decision was needed.
- Next action: independent re-review of AV-A0.
