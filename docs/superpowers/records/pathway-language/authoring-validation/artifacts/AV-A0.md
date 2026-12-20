# AV-A0 — Capability inventory and architectural boundaries

Executor: Claude Opus 5.5 execution session, 2026-12-20, worktree features/feat-ppl-authoring-validation-workstream (not the reviewer)
Status: in-review
Branch: feat/ppl-authoring-validation-workstream
Base commit: 81d816f1cf47e3e882c5ca13e3a6e9ea4886d780
Expectations commit: 14ebe59

## Executive summary

**What an author writes today.** Authors write one JSON object per program (`*.ppl.json`). The top-level members are `ppl`, `package`, `applicability`, `nodes`, and the optional `references` and `valueSets`. There is no textual syntax, lexer, parser or grammar. `compile(source: unknown)` takes an already-parsed JSON value.

**What the compiler accepts.** The compiler accepts a deliberately small subset:
- node kinds: `EvidenceQuery`, `Predicate`, `Finding` and `Recommendation`;
- `EvidenceReference`, only inside `references`;
- program expressions: `ref`, `evidenceValue`, `all` and `hole`;
- one record model and one evidence policy;
- one `Education` action;
- no clock.

**Where diagnostics point.** Every diagnostic is `{code, location, hole?, message}` from a fixed set of 11 codes. `location` is an RFC 6901 JSON Pointer, and diagnostics carry no line or column. A native syntax therefore needs a source map onto the JSON it lowers to.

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
- The only expected-outcome formats are test-internal: conformance fixtures, program examples patched by JSON Patch, and historical PAL `predictions` files.
- So the separation that SPEC §§ 6.7–6.10 require (prediction committed before execution and compared afterwards) has no supporting format or tooling today. It is possible only by convention, as the PAL R6 and R9 harnesses did.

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

**SPEC § 1 cross-check.**
- 46 individual facts: 45 confirmed, 1 differs, 0 not found.
- The difference: the runner's assessment subcommands add exit code 4.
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
  - assessment descriptor, snapshot content and response envelope schemes (`assessment.ts:33-35`).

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
- **Admin editor markers.** The admin editor's markers are JSON-only. Callers build them from the message text alone, so every marker lands on line 1 ([inventory-admin-backend.md](AV-A0/inventory-admin-backend.md) § editor).
- **Examples use JSON Patch.** The 16 program examples express variants as RFC 6902 patches over a base program. The checker supports `replace` only (`programs/check.py:58`). 12 examples carry one `replace` each; PPL-01–04 carry none.

### 5. Program and fixture inventory

**Programs.** `git ls-files '*.ppl.json'` lists 15 files: 2 under `programs/`, 9 under `provider-assessment-loop/artifacts/`, and 4 under `libs/pathway-language/try/`.
- 10 compile normally.
- 5 refuse normal compilation with `UNRESOLVED_AUTHORING_HOLE` only (3, 5, 5, 3 and 1 diagnostics).
- All 15 compile for preview, giving `PreviewPackage` with `publication: Blocked`.
- There are 11 distinct package IDs.

The per-file table (path, package ID, kinds, holes, both compile results, user, descriptive classification) is in [AV-A0/inventory-programs.md](AV-A0/inventory-programs.md).

| Set | Count (observed) | Count reported by tool | Expected-outcome format |
|---|---|---|---|
| Programs (`programs/`) | 2 | `check.py`: "2 programs" | none in the program |
| Program examples `programs/examples/PPL-*.json` | 16 (PPL-01…03, 04, 05a–b, 06a–c, 07a–d, 08a–c) | `check.py`: "16 examples" | `expected{state, compile, preview, outputs, causeAttribution, trace}`. Run by `src/__tests__/support/program-runner.ts` |
| Conformance fixtures `EA-*.json` | 169 | `validate.py`: 181 fixtures total | `expected{evidence, decision, causeAttribution, needs, traceAssertions}`. Run by `support/fixture-runner.ts` |
| Canonicalization fixtures `CAN-*.json` | 12 | (in the 181; 12 deferred to `check-canonical.cjs`) | canonical output |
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
- **Historical harnesses:** the PAL harnesses (`artifacts/R6/trial.js`, `R9/trial.js`, `C1`/`C2/verify.js`) are run by hand. They are not in `npm test` or CI.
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

Unverified inference: with no `buildService`, client headers are probably not forwarded to subgraphs.

**Library imports.** `grep -rln "pathway-language" apps gateway shared --exclude-dir=node_modules` returns no matches (exit 1). The same is true for the dashboard at `bc6ba48`. The library itself imports `node:crypto`: `createHash` in `assessment.ts`, `assessment-record.ts`, `identity.ts`, `s1/payload.ts` and `s6/gaps.ts`, and `randomBytes` in `try/try-assess.ts`. It is therefore Node-only.

### 8. Production migration boundary

Per `CLAUDE.md` § Live Deployment, three pm2 processes serve goprism.net: `pathway-service` (`:4016`), `gateway` (`:4000`) and `admin-dashboard` (`:3001`).
- None of them imports or runs `libs/pathway-language` (§ 7 grep).
- The live engine is the pathway-service graph interpreter, which is unrelated to PPL.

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
| G04 | No program fingerprint; digests exist only for query contracts, assessments, snapshots and responses | `identity.ts:26`; `assessment.ts:33-35` | Submission binding (SPEC § 6) has nothing to bind a program to | AV-A3, AV-B9 | — | D-AV-03 (proposed) |
| G05 | No author expectation or case format; existing formats are test-internal (EA `expected`, PPL example `expected`, PAL predictions) | § 5, § 6 | Separating prediction from execution is possible only by convention | AV-A3, AV-B5 | — | D-AV-03 |
| G06 | `try:ppl` has no comparison mode; results are printed only | `try-ppl.ts:2, 44-46` | Expected-versus-actual comparison must be built | AV-A4, AV-B6, AV-B7 | — | D-AV-08 (proposed) |
| G07 | Program examples use a `replace`-only JSON Patch subset over JSON bases | `check.py:58` | Native translations of variants need a strategy other than JSON Patch | AV-B4b | — | — |
| G08 | No program-status taxonomy (synthetic / illustrative / source-grounded / historical) in the repository | `contracts-constraints.md`; `sourceStatus` free text | AV must define the labels itself | AV-A1, AV-A3 | — | — |
| G09 | Stage A (Draft) lists "Textual parser" as deferred or rejected for `ppl-core-v0` | `stage-a-spec.md:647` | Open: does a parser that lowers to unchanged JSON need a new capability profile or language-version header? | AV-A2a | — | D-AV-02 (open) |
| G10 | Library README contradicts itself on episode-only admissibility (`:34`, `:377` implemented vs `:495`, `:2255` not); `:34`/`:377` also say R8b is "in review" though it is accepted | README lines; PAL `TRACKER.md:107` | A1 and C1 authors must not cite `:495`; correction is outside AV's authorized outputs | none (listed for the library owners); AV-A1 records it | — | — |
| G11 | Library is Node-only (`node:crypto`) and imported by no service | § 7 | The testing page needs a server-side execution boundary; it cannot run in the browser as is | AV-A5a, AV-C2a | — | D-AV-04 (proposed) |
| G12 | No authentication in dashboard or gateway; pathway-service trusts caller-asserted headers (AD-1); introspection on | § 7 | Exposure of a testing page needs explicit access control | AV-A5a, AV-C2b, AV-C5 | EXT-ADMIN | D-AV-05 (open) |
| G13 | Admin Monaco markers are JSON-only and positionless (line 1) | `inventory-admin-backend.md` | The marker mechanism is reusable but needs real ranges from G02 | AV-A5b, AV-C3 | EXT-ADMIN | — |
| G14 | Admin dashboard has no tests or test script | `inventory-admin-backend.md` | C2b–C5 must bring their own verification | AV-C2b, AV-C5 | EXT-ADMIN | — |
| G15 | Language scope: one record model, one policy, no authored `any`/`not`, one Education action, no clock or recency, whole-position holes only | § 1, § 4 | The guide and trial can only cover this subset until K1c reconciliation | AV-A6, AV-C1 | EXT-K1C | D-AV-10 (open) |
| G16 | Composition gates unsatisfied (K1c queued; K1b.8 queued) | § 10 | A6 cannot start; D1 cannot be accepted | AV-A6, AV-D1 | EXT-K1C, EXT-K1B8 | — |
| G17 | Historical PAL programs (C2, R6/R9 copies) run only by their own hand-run harnesses | `inventory-programs.md` | B4b must decide which accepted programs it translates | AV-B4b | — | — |
| G18 | Need lifecycle, program-level materiality (first-program G1–G8) and a complete trace format are unspecified | first-program contract `:274-281` | The comparison must state which results it covers and must not invent semantics (OD-6) | AV-A4 | — | D-AV-08 |
| G19 | Local verification on Node 20.20.0; CI uses 22 and 24 | `ppl-ci.yml:38-39` | Implementation slices should run on a CI Node version or rely on `PPL gate` | every implementation slice (AV-B*, AV-C*) | — | — |

**Out of AV scope, recorded only:**
- `npm ci` reports 22 vulnerabilities (20 moderate, 2 critical) across the dev tree. CI audits production dependencies only (`ppl-ci.yml:115`, `--omit=dev`).
- PAL C3 remains `awaiting-human-review`.
- The conformance README `:15` says cases "1–144", while `:199` says "1–158 and 160".

### 12. Baseline verification

See Verification. All regression commands exited 0 at the base, and no tracked file changed.

## SPEC § 1 cross-check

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
| AVC-P01 | Every SPEC § 1 fact re-verified with path:line at the A0 base; every discrepancy listed, not resolved | SPEC § 1 cross-check (46 rows, path:line each); Discrepancies 1–5; README episode-only conflict listed at its true lines | pass (claimed; for review) |
| Prompt § Required work 1–12 | 12 inventory sections | Result §§ 1–12 | pass (claimed) |
| Prompt § Positive and negative controls | PC-a…c, NC-a…b with commands and exit codes | Controls and faults | pass (claimed) |
| Prompt § Regression | Counts recorded, no files changed | Verification V-1…V-5 | pass |
| Prompt § Required evidence | Composition SHA, Node/npm/Python versions | § 10; Verification | pass |

## Controls and faults

Predictions were committed at `14ebe59` ([AV-A0/expectations.md](AV-A0/expectations.md)) before any control ran. The scripts and altered inputs are in `artifacts/AV-A0/controls/`. They contain absolute worktree paths and are kept as records, not as portable tools.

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
