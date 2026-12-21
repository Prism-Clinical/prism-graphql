# AV-A0 supporting file — value exports of `libs/pathway-language/src/index.ts`

Generated at base `81d816f1` by [controls/exports.py](controls/exports.py) from `src/index.ts` (279 lines). Type-only exports (`export type {…}`) are not in the table below. Repair 1 (O2): the original text said they were "listed in the artifact §3", but §3 gives only their count (233); the full list of 233 type names is now in § Exported type names at the end of this file. All names carry the `experimental` prefix or are configuration-error classes / scheme constants; the package is `private`, version `0.0.0-experimental`.

| index.ts line | Export | Kind | Defined at | Signature (input → output) |
|---|---|---|---|---|
| 16 | `experimentalResolveRevisionHistory` | function | `src/s1/resolve.ts:158` | (input: S1Input) → S1Result |
| 17 | `DEMO_AMEND_PERMISSION` | const | `src/s1/types.ts:44` | const = 'demo.permission.amend-record' as const |
| 17 | `DEMO_AUTHORITY_RULE` | const | `src/s1/types.ts:43` | const = 'demo-policy/same-source-amend@1' as const |
| 50 | `experimentalIdentifyCandidates` | function | `src/s2/identify.ts:81` | (input: S2Input) → S2Result |
| 50 | `S2ConfigurationError` | class | `src/s2/identify.ts:14` | class (configuration error) |
| 64 | `experimentalCheckEncounterScope` | function | `src/s3/encounter.ts:72` | (input: EncounterCheckInput) → EncounterCheckResult |
| 64 | `EncounterCheckConfigurationError` | class | `src/s3/encounter.ts:23` | class (configuration error) |
| 65 | `EPISODE_ONLY_ENCOUNTER_RULE` | const | `src/s3/types.ts:35` | const = Object.freeze({ anyInEpisode: true } as const) |
| 65 | `SAME_ENCOUNTER_RULE` | const | `src/s3/types.ts:26` | const = { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] } as const |
| 76 | `experimentalCheckEpisodeScope` | function | `src/s3/episode.ts:69` | (input: EpisodeCheckInput) → EpisodeCheckResult |
| 76 | `EpisodeCheckConfigurationError` | class | `src/s3/episode.ts:24` | class (configuration error) |
| 80 | `SAME_EPISODE_RULE` | const | `src/s3/types.ts:124` | const = { eq: [{ field: ['c', 'episode'] }, { ref: 'ctx.episode' }] } as const |
| 90 | `experimentalCheckAssertionKind` | function | `src/s3/assertion-kind.ts:49` | (input: AssertionKindCheckInput) → AssertionKindCheckResult |
| 90 | `AssertionKindCheckConfigurationError` | class | `src/s3/assertion-kind.ts:15` | class (configuration error) |
| 99 | `experimentalCheckAdmissibility` | function | `src/s3/admissibility.ts:78` | (input: AdmissibilityCheckInput) → AdmissibilityCheckResult |
| 99 | `AdmissibilityCheckConfigurationError` | class | `src/s3/admissibility.ts:46` | class (configuration error) |
| 110 | `experimentalSelect` | function | `src/s4/select.ts:86` | (input: SelectionInput) → SelectionResult |
| 110 | `SelectionConfigurationError` | class | `src/s4/select.ts:17` | class (configuration error) |
| 121 | `experimentalSelectForQuery` | function | `src/bound.ts:175` | (input: QuerySelectionInput) → SelectionResult |
| 121 | `QuerySelectionConfigurationError` | class | `src/bound.ts:31` | class (configuration error) |
| 123 | `experimentalGapRelevance` | function | `src/s6/gaps.ts:350` | (input: GapRelevanceInput) → GapRelevanceResult |
| 123 | `GapRelevanceConfigurationError` | class | `src/s6/gaps.ts:32` | class (configuration error) |
| 124 | `experimentalBaseResult` | function | `src/s6/base.ts:123` | (input: BaseResultInput) → BaseResult |
| 124 | `BaseResultConfigurationError` | class | `src/s6/base.ts:25` | class (configuration error) |
| 126 | `experimentalMateriality` | function | `src/s6/materiality.ts:83` | (input: MaterialityInput) → MaterialityResult |
| 126 | `MaterialityConfigurationError` | class | `src/s6/materiality.ts:21` | class (configuration error) |
| 128 | `experimentalCauseAttribution` | function | `src/s6/causes.ts:88` | (input: CauseAttributionInput) → CauseAttributionResult |
| 128 | `CauseAttributionConfigurationError` | class | `src/s6/causes.ts:26` | class (configuration error) |
| 130 | `experimentalQueryEvidence` | function | `src/s6/evidence.ts:60` | (input: QueryEvidenceInput) → QueryEvidenceResult |
| 130 | `QueryEvidenceConfigurationError` | class | `src/s6/evidence.ts:24` | class (configuration error) |
| 132 | `experimentalQueryDecision` | function | `src/s7/decision.ts:39` | (input: QueryDecisionInput) → QueryDecisionResult |
| 132 | `QueryDecisionConfigurationError` | class | `src/s7/decision.ts:18` | class (configuration error) |
| 135 | `MAX_JSON_DEPTH` | const | `src/s1/payload.ts:71` | const = 32 |
| 155 | `experimentalEvaluateCriteria` | function | `src/s5/criteria.ts:74` | (input: CriteriaInput) → CriteriaResult |
| 155 | `CriteriaConfigurationError` | class | `src/s5/criteria.ts:23` | class (configuration error) |
| 156 | `experimentalClassifyRecord` | function | `src/s5/classify.ts:35` | (input: CriteriaInput) → ClassificationResult |
| 157 | `experimentalPossibleClasses` | function | `src/s5/possible-classes.ts:45` | (input: PossibleClassesInput) → PossibleClassesResult |
| 175 | `experimentalEvaluatePreviewQuery` | function | `src/preview.ts:110` | (input: PreviewQueryInput) → PreviewQueryResult |
| 175 | `PreviewEvaluationConfigurationError` | class | `src/preview.ts:24` | class (configuration error) |
| 177 | `experimentalNeedIdentity` | function | `src/identity.ts:171` | (input: NeedIdentityInput) → NeedIdentityResult |
| 177 | `NeedIdentityConfigurationError` | class | `src/identity.ts:24` | class (configuration error) |
| 177 | `CONTRACT_DIGEST_SCHEME` | const | `src/identity.ts:27` | const = 'ppl-query-contract-digest/0' |
| 179 | `experimentalQueryNeed` | function | `src/need.ts:60` | (input: QueryNeedInput) → QueryNeedResult |
| 179 | `QueryNeedConfigurationError` | class | `src/need.ts:25` | class (configuration error) |
| 181 | `experimentalValidateAssessmentResponse` | function | `src/assessment.ts:475` | (input: AssessmentValidationInput) → AssessmentValidationResult |
| 181 | `AssessmentValidationConfigurationError` | class | `src/assessment.ts:31` | class (configuration error) |
| 181 | `DESCRIPTOR_DIGEST_SCHEME` | const | `src/assessment.ts:33` | const = 'ppl-assessment-descriptor-digest/0' |
| 181 | `SNAPSHOT_CONTENT_SCHEME` | const | `src/assessment.ts:34` | const = 'ppl-snapshot-content/0' |
| 181 | `RESPONSE_ENVELOPE` | const | `src/assessment.ts:35` | const = 'ppl-assessment-response/0' |
| 204 | `experimentalConvertAcceptedAssessment` | function | `src/assessment-record.ts:67` | (input: AssessmentConversionInput) → AssessmentEvidenceRecord |
| 204 | `AssessmentConversionConfigurationError` | class | `src/assessment-record.ts:22` | class (configuration error) |
| 204 | `RESPONSE_RECORD_SCHEME` | const | `src/assessment-record.ts:24` | const = 'ppl-assessment-response-record/0' |
| 204 | `RESPONSE_SOURCE` | const | `src/assessment-record.ts:25` | const = 's-assess' |
| 211 | `experimentalNextAssessmentInput` | function | `src/assessment-snapshot.ts:215` | (input: NextAssessmentInputInput) → NextAssessmentInput |
| 211 | `AssessmentSnapshotConfigurationError` | class | `src/assessment-snapshot.ts:43` | class (configuration error) |
| 211 | `HARNESS_ATTESTOR` | const | `src/assessment-snapshot.ts:46` | const = 'assessment-harness@1' |
| 217 | `experimentalReevaluateAssessmentTransition` | function | `src/assessment-reevaluation.ts:86` | (input: AssessmentReevaluationInput) → AssessmentReevaluation |
| 217 | `AssessmentReevaluationConfigurationError` | class | `src/assessment-reevaluation.ts:23` | class (configuration error) |
| 222 | `experimentalCompile` | function | `src/compile/compile.ts:1066` | (source: unknown) → CompileResult |
| 222 | `experimentalCompilePreview` | function | `src/compile/compile.ts:1090` | (source: unknown) → PreviewCompileResult |
| 247 | `experimentalExecuteWithSuppliedQueryResults` | function | `src/execute/execute.ts:507` | (pkg: CompiledPackage, suppliedQueryResults: ReadonlyMap<string, SuppliedEvidence>) → ExecutionResult |
| 247 | `experimentalExecutePreviewWithSuppliedQueryResults` | function | `src/execute/execute.ts:517` | (pkg: PreviewPackage, suppliedQueryResults: ReadonlyMap<string, SuppliedEvidence>) → PreviewExecutionResult |
| 251 | `experimentalExecuteFromRawRecords` | function | `src/execute/raw.ts:183` | (pkg: CompiledPackage, input: RawExecutionInput) → RawExecutionResult |
| 251 | `experimentalExecutePreviewFromRawRecords` | function | `src/execute/raw.ts:342` | (pkg: PreviewPackage, input: RawExecutionInput) → RawPreviewResult |
| 251 | `RawExecutionConfigurationError` | class | `src/execute/raw.ts:42` | class (configuration error) |
| 251 | `RawPreviewConfigurationError` | class | `src/execute/raw.ts:241` | class (configuration error) |
| 257 | `experimentalReduceRecommendation` | function | `src/recommendation.ts:155` | overloads: (input: RecommendationReducerInput<string>, references: 'fixture-ids') → RecommendationReduction<string>; (input: RecommendationReducerInput<NodeRef>, references: 'node-refs') → RecommendationReduction<NodeRef> (`:155-156`) |
| 257 | `RecommendationReducerConfigurationError` | class | `src/recommendation.ts:16` | class (configuration error) |
68 value exports; 31 functions

## Exported type names

Added by Repair 1 (O2). Enumerated with the TypeScript checker (`getExportsOfModule` on `src/index.ts`, aliases resolved; the package's own `typescript` devDependency, no new dependency) by `node artifacts/AV-A0/repair-1/av-a0-repro.cjs --print-types`. The script asserts 68 values (31 functions, 24 classes, all `Error` subclasses, 13 constants), 233 type names, and 68 runtime keys of `dist/index.js`.

AcceptanceEntry, AcceptedAssessment, Addition, AdmissibilityCheckInput, AdmissibilityCheckResult, AdmissibilityFinding, AdmissibilityRule, AnyCause, AssertionKindCheckInput, AssertionKindCheckResult, AssertionKindFinding, AssertionKindOutcome, AssessmentActorContext, AssessmentBinding, AssessmentConversionInput, AssessmentEvaluation, AssessmentEvidenceRecord, AssessmentReevaluation, AssessmentReevaluationInput, AssessmentReevaluationResponse, AssessmentRequest, AssessmentValidationInput, AssessmentValidationResult, Attribution, AttributionOrigin, AttributionStage, BaseCause, BaseKey, BaseKeyRole, BaseResult, BaseResultInput, BaseRule, BindingComponent, Blocker, Cause, CauseAttributionInput, CauseAttributionResult, CellStatus, ClassificationResult, Code, CombinedAdmissibility, CompileFailure, CompileResult, CompiledDeclaration, CompiledPackage, CompiledProgram, CompiledReference, ComponentDecision, ContextCause, ContractDigest, ContractHole, Contribution, ContributionBasis, CoverageCell, CriteriaInput, CriteriaResult, CriterionFinding, CriterionHole, CriterionMarker, CriterionName, CriterionResult, CriterionSlot, CriterionStep, CriterionValue, CurrentNeed, DecisionOutput, DecisionValue, Defect, DefectReason, DefectSubject, DependencyEdge, Diagnostic, DiagnosticCode, DimensionCheck, DimensionVerdict, Disposition, EncounterBinding, EncounterCheckInput, EncounterCheckResult, EncounterFinding, EncounterOutcome, EnumCriterion, EpisodeBinding, EpisodeCheckInput, EpisodeCheckResult, EpisodeFinding, EpisodeOnlyNeedKey, EpisodeOutcome, EvaluationSnapshot, EvidenceClass, ExecutionInputError, ExecutionInputErrorCode, ExecutionResult, ExplicitAssertionContract, Expr, FindingAttributes, FindingOutput, Gap, GapDiagnostic, GapDimension, GapFinding, GapId, GapReason, GapRef, GapRelevanceInput, GapRelevanceResult, HoleInfo, IncompleteExplicitAssertionContract, JsonValue, KeyAdmissibility, KeyAssertionKindScope, KeyCandidacy, KeyDiagnostic, KeyDiagnosticCode, KeyEncounterScope, KeyEpisodeScope, KeyResolution, KeySelection, KeyStatus, MalformedProblem, Marker, MaterialityInput, MaterialityResult, MaterialityRow, Membership, MismatchReason, NeedIdentityInput, NeedIdentityResult, NeedKey, NeedKeyComponent, NextAssessmentInput, NextAssessmentInputInput, NodeCandidacy, NodeRef, Occurrence, PossibilityContribution, PossibleAdmissibility, PossibleAssertionKindScope, PossibleCandidacy, PossibleClassesInput, PossibleClassesResult, PossibleCurrent, PossibleEncounterScope, PossibleEpisodeScope, PossibleSelection, PreviewCompileResult, PreviewCriterion, PreviewExecutionResult, PreviewKey, PreviewMarker, PreviewPackage, PreviewQueryInput, PreviewQueryResult, PreviewRecord, ProgramOutput, QueryContract, QueryDecisionInput, QueryDecisionResult, QueryEvidence, QueryEvidenceInput, QueryEvidenceResult, QueryNeed, QueryNeedInput, QueryNeedResult, QueryOutput, QuerySelectionInput, RawDecisionOutput, RawExecutionInput, RawExecutionResult, RawFindingOutput, RawMultiQueryExecutionResult, RawPreviewCompleteResult, RawPreviewIncompleteResult, RawPreviewMultiQueryResult, RawPreviewOutput, RawPreviewQueryOutput, RawPreviewQueryResult, RawPreviewResult, RawPreviewSingleQueryResult, RawProgramOutput, RawQueryOutput, RawSingleQueryExecutionResult, RecommendationDisposition, RecommendationOutput, RecommendationPreviewOutput, RecommendationReducerInput, RecommendationReduction, RecordClass, RecordKey, RecordMateriality, Rejection, RejectionReason, RetractionAuthority, RetractionEffect, RetractionInfo, RetractionRef, RetractionVariant, RevisionInfo, RevisionRef, RevisionState, S1Cause, S1Envelope, S1Input, S1RejectedItem, S1Result, S2Cause, S2Finding, S2Input, S2Reason, S2Result, SelectionInput, SelectionResult, SelectionStatus, SimpleRejection, SnapshotContent, SnapshotRegistryEntry, SnapshotStatements, StatementId, StatementRef, StatementTrace, StructuredDigest, SuppliedEvidence, SuppliedQueryResults, SupportingProvenance, TraceEntry, TraceStep, UndeclaredField, UnresolvedBinding, UnresolvedBy, UnresolvedComponent, ValueSetExpansion, ValueType, Variant
