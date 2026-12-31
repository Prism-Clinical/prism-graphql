## PPL compiler (I1): `experimentalCompile` and `experimentalCompilePreview`

The first compiler subset, specified by [first-program-implementation-contract.md](../../../../docs/superpowers/records/pathway-language/first-program-implementation-contract.md) §2, §5, §6 (compile rows), §7 and §8 (I1).

- It takes an **already-parsed JSON value**. Text parsing and duplicate-member detection are outside this subset.
- It **evaluates nothing**. No query runs, and no predicate or finding gets a value.

```ts
import { experimentalCompile, experimentalCompilePreview } from '@prism/pathway-language';

const program = JSON.parse(text);              // e.g. programs/schematic-demo-finding.ppl.json
const r = experimentalCompile(program);
if (r.outcome === 'Compiled') r.package;       // CompiledPackage: complete, ordinary
else r.diagnostics;                            // [{ code, location, hole?, message }]

const p = experimentalCompilePreview(program); // accepts correctly typed holes
if (p.outcome === 'PreviewPackage') p.package.markers; // [{ output: 'f.alarm.status', holes: [...] }]
```

| Entry point | Complete program | Well-formed, with typed holes | Structural error |
|---|---|---|---|
| `experimentalCompile` | `Compiled` + `CompiledPackage` | `CompileFailure`, `wellFormed: true`, one `UNRESOLVED_AUTHORING_HOLE` per hole (location `…/hole`, `hole` ID), `dependencyEdges` | `CompileFailure`, `wellFormed: false`, structural diagnostics |
| `experimentalCompilePreview` | `PreviewPackage` without markers | `PreviewPackage` with markers, `publication: 'Blocked'` | The same failure, with identical diagnostics |

**Package** (`src/compile/types.ts`). `CompiledPackage` and `PreviewPackage` share `CompiledProgram`, with different `kind` tags, so later code cannot mistake a preview for an executable package.

Every result, including failures, is a **detached, deep-frozen copy**: editing the source after compilation cannot change a package, and mutating a package throws. Every dictionary key is an own data property. So user-chosen identifiers such as `__proto__`, `constructor` or `toString`, as value-set or declaration IDs, survive enumeration and JSON serialization. `CompiledProgram` holds:

- `packageId` and the language and profile versions;
- `applicabilityId`;
- `declarations`: validated, in a deterministic topological order (dependencies first, ties by identifier);
- `references`: citation shapes only;
- `valueSets`: validated with S2’s own `expansionProblem`;
- `dependencyEdges`: `{reader, read, locations}`, deduplicated, with every authoring `ref` pointer kept;
- `holes`: `{id, type, explains, cites, location}`.

Each declaration keeps its source JSON Pointer:

- **Predicate** (with `applicability: true` for the top-level one): `expr`, a tree of `ref`, `evidenceValue`, `all` and `hole`, each node with its location.
- **EvidenceQuery**: `contract` is a whole-contract hole, a validated `explicit-assertion-v0` contract or, in a `PreviewPackage` only, an `explicit-assertion-v0-incomplete` contract.
  - **Complete contract.** It has the record type, sources, value set, authority rule, the admissible rules as typed words (`episode: 'same'`, `encounter: 'same'` or `'any'`), `establishes`/`refutes` as `{field, enumType, value}`. It keeps no copy of the authored contract: S3 and the contract digest get the old JSON rule shapes from one temporary adapter, `src/compile/legacy-rules.ts`.
  - **Incomplete contract.** It has the same settings. Each criterion is `{kind: 'complete', criterion}` or `{kind: 'hole', hole, location}`, and `disjointness: {status: 'Pending', holes, locations}` (see below).
  - **Typing.** `CompiledPackage` is typed to hold complete contracts only, and `compile` checks this before producing one.
- **Finding**: `status`, `label`, `heading`, an `urgency` hole and `cites`.
- **Recommendation** (provider-assessment-loop R2; contract [R1 §2](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md)): see below. Compiled only, never evaluated.

`PreviewPackage` adds `markers` and the inspectable attributes: Finding `<id>.label`, `<id>.heading` and `<id>.cites`; Recommendation `<id>.action`.

**Supported subset.**

- Declarations: `EvidenceReference`, the required applicability `Predicate`, `EvidenceQuery`, `Predicate`, `Finding` and the fixed Education `Recommendation`.
- Program expressions: `ref` (declarations only), `evidenceValue` (in Predicate expressions), n-ary `all` (`all()` is True and is never a default), and typed holes. Holes are allowed only as a whole applicability expression (`Decision`), a whole query contract (`EvidenceSelectionContract<Boolean>`), a whole criterion (`Decision`, below) or a Finding `urgency` (`UrgencyRequirement`).
- Query contracts: exactly the explicit-assertion-v0 structure:
  - `demo-model@0.1` records, authority `demo-policy/same-source-amend@1`;
  - `admissible` episode and encounter recognized by exact shape, with `ctx.episode` / `ctx.encounter` only at those two positions;
  - `assertionKind` as `in` over `AssertionKind`;
  - criteria `eq(c.assertion, AssertionValue.<value>)` only, type-checked. Any other field is `UNSUPPORTED_CONSTRUCT`;
  - `disjoint(establishes, refutes)`, proved for two such equalities. Equal literals give `EXCLUSIVE_BRANCH_OVERLAP`; `UNSUPPORTED_PROOF_FRAGMENT` is kept for any other form but is unreachable under the restriction.
  - **Whole-criterion holes** (case 52). `establishes`, `refutes` or both may be `{"hole": {id, type: "Decision", explains, cites?}}`, replacing the whole criterion.
    - **Type.** `Decision`, the criterion’s type over the bound candidate `c`. The position fixes the binding, so there is no `over` member.
    - **Errors.** A wrong type is `TYPE_MISMATCH`, a missing `explains` is `SOURCE_INVALID`, and a hole inside a criterion is `UNSUPPORTED_CONSTRUCT`.
    - **Validation.** The sibling criterion and every other setting are validated exactly as in a complete contract.
    - **Normal compilation.** Fails, `wellFormed: true`, with one `UNRESOLVED_AUTHORING_HOLE` per hole at `…/<criterion>/hole`.
    - **Preview compilation.** Produces the incomplete contract above. Disjointness is `Pending`: not proved, not an overlap, and no value is assumed for the hole.
    - **Markers.** The query and its dependents are marked with the criterion holes.
    - **Rejection.** Every normal S4–S5 entry point and normal execution still reject the preview package.
    - **Preview evaluation.** `experimentalEvaluatePreviewQuery` (see [S5: preview evaluation](s5-preview-evaluation-of-whole-criterion-holes-i.md#s5-preview-evaluation-of-whole-criterion-holes-i4)).
- Everything else is rejected with a named code (`UNSUPPORTED_CONSTRUCT`, `UNKNOWN_EXECUTABLE_PROPERTY`, …). There is no general expression evaluator or theorem prover.

**Recommendation (R2, compiler only).** One fixed Education action, exactly as the accepted [R1 contract](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md) §2/§4 (owner-approved D-R1-1..7).

- **Members, all required** (no defaults): `action` `{kind: "Education", text, cites?}` (text verbatim); `indication` (a complete Decision expression, `ref`/`all`, or one whole Decision hole); `prerequisites` and `exclusions` (arrays of complete Decision expressions, `[]` valid as an authored statement, or `{"hole": …}` as the whole group); `safety` (`{"policy": "nonclinical-no-safety-checks@0"}`, which declares no checks and is not clinical clearance, or one whole `SafetyRequirement` hole); `review: "clinician_required"`. Optional `cites`, `rationale`.
- **Compiled form.** `indication` is an `Expr`; each group is `{kind: 'elements', elements}` or `{kind: 'hole', hole}`; `safety` is `{kind: 'policy', policy}` or `{kind: 'hole', hole}`. The package ID plus `id` is declaration identity only, never a patient action instance or approval.
- **Applicability binding (D-R1-7).** The compiler adds the edge `<id> → <applicability>` located at `<rec>/indication` to the ordinary `dependencyEdges`; an authored reference to the applicability merges into the same edge.
- **Holes: position before type.** A hole is legal only as the whole `indication`, a whole group or the whole `safety`. Anywhere else (a group element, inside `all`) it is `UNSUPPORTED_CONSTRUCT` at the hole value whatever its type, in both modes. A wrong type in a whole position is `TYPE_MISMATCH` at its `hole` member.
- **Not referenceable.** A `ref` to a Recommendation is `UNSUPPORTED_CONSTRUCT`.
- **Preview markers.** `<id>.indication` (the applicability's holes and the indication's), `<id>.prerequisites`, `<id>.exclusions`, `<id>.baseEligibility` (their union) and `<id>.disposition` (base plus a safety hole). A safety hole never marks base eligibility.
- **Normal evaluation (R4).** `experimentalExecuteWithSuppliedQueryResults`, `experimentalExecuteFromRawRecords` (one or more queries) and `experimentalReevaluateAssessmentTransition` evaluate a complete Recommendation: the local indication and group elements with the program's expression evaluator, the applicability from the same evaluation, then the reducer below. `outputs[<id>]` is the R1 §3 result: `identity` `{package, recommendation}` (declaration identity, never a patient action instance or approval), the compiled `action` verbatim, the reducer's fields. The trace gains `<id>.indication`, `.prerequisites`, `.exclusions` (authored pointers), `.baseEligibility` and `.disposition` (the declaration; names the Stage A row). References stay fixture strings (supplied) or NodeRefs (raw). `try:ppl` lists Recommendations in their own section.
- **Preview evaluation (R5).** `experimentalExecutePreviewWithSuppliedQueryResults` and `experimentalExecutePreviewFromRawRecords` (one or more queries) evaluate Recommendations in a PreviewPackage. A Recommendation with no marked input and an explicit safety policy gives exactly its normal output. Otherwise each component is evaluated where its own inputs are complete (with the reducer's combinators, never a manufactured Decision) and is `{marker: {holes}}` where they are not, per R1 §4: `indication` from the applicability and local indication, each group from its whole-group hole or marked elements, `baseEligibility` from I/P/X, `disposition` from base eligibility plus the safety hole. A decisive value never removes a marker. A safety hole gives `safety: {marker}`, never `NoChecksDeclared`. `unresolvedComponents` lists only unmarked Unknown components. Every evaluated marker is checked against the package's static marker. The trace names the holes and claims no disposition rule or safety statement when a marker prevents it. Zero-query raw execution stays rejected (the R1 sketches preview only through supplied results). Query-bound entry points (selection, preview-query evaluation, Need identity and existence, assessment validation and conversion) evaluate only the named query, which a Recommendation cannot affect.

**Recommendation disposition reducer (R3; also called by normal program evaluation since R4).** `experimentalReduceRecommendation(input, references)` is a pure reducer over already-evaluated, complete Decisions, following [R1 §2–§3](../../../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R1.md):
- **Input:** `applicability`, `indicationLocal`, the `prerequisites` and `exclusions` group elements (each in the `DecisionOutput` shape, no marker; `[]` is an intentional empty group), and `safetyPolicy: 'nonclinical-no-safety-checks@0'`. `references` is `'fixture-ids'` (supplied strings) or `'node-refs'` (structured `NodeRef`s), ordered and deduplicated by identity, never by label.
- **Output:** `I = all(A, I_local)`, `P = all(…)`, `X = any(…)` with their evidence IDs; `baseEligibility = all(I, P, not X)` (value and causes only); `unresolvedComponents`; the ordered disposition rows with reason and `INDICATION_UNRESOLVED`; `selection: NotInChoice`, `safety: NoChecksDeclared`, `reviewRequirement: Clinician`, `finalization: NotSupported`. Detached and deeply frozen.
- **Errors:** missing, extra or malformed members (including markers, sparse or omitted groups, actions and labels) throw `RecommendationReducerConfigurationError`, never Unknown or an empty group.
- `Proposed` is an ActionProposal only: not approved, ordered, delivered or clinically cleared. Called directly, no program runs and no record is read.

**Preview markers** (§7). An output is marked if and only if it contains a hole or references a marked output; its marker is the union of the contributing hole IDs. Output names:

- `<id>` for applicability, Predicate and EvidenceQuery;
- `<id>.status` for a Finding;
- `<id>.urgency` for an urgency hole, which marks only that attribute and never the status;
- `<id>.indication`, `.prerequisites`, `.exclusions`, `.baseEligibility` and `.disposition` for a Recommendation (above).

Markers are computed statically from references, so no Boolean simplification can remove one. They are never patient causes or data requests.

**Mechanical checks, compilation and execution are different things.**

- `programs/check.py` checks JSON, quotations, digests and links without compiling anything.
- This compiler validates and types programs and derives dependencies, but executes nothing.
- I2 (below) executes program expressions over **supplied** query results. I3, S4 and S5 (per-record criteria and classification, key-level possible classes; above) are computed, and S6 too; `experimentalExecuteFromRawRecords` executes a program with one or more complete queries from raw records (I6). `experimentalExecutePreviewFromRawRecords` previews a program with one or more queries, each holed or complete, from raw records (I6). Needs are not generated (I7).

