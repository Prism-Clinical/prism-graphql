/**
 * @prism/pathway-language — EXPERIMENTAL, NONCLINICAL.
 *
 * Public boundary of the isolated pathway-language core. It currently exposes only the S1
 * revision-history resolver, S2 candidate identification, three S3 admissibility checks
 * (same-encounter, same-episode and assertionKind), their per-revision combination, S4
 * selection, query-bound selection and per-record S5 criterion evaluation and classification, key-level possible classes, query-bound preview evaluation of whole-criterion holes, and S6 gap relevance only (no evidence result) of the proposed
 * evidence-query contract
 * (docs/superpowers/records/pathway-language/evidence-query-to-predicate-contract.md §2, §3.5), and the
 * first PPL compiler subset (first-program-implementation-contract.md, increment I1), and isolated
 * program-expression execution over SUPPLIED query results (I2), which is not end-to-end evaluation,
 * and two I7 sub-slices: the contract digest and structured Need key, and single-query Need existence
 * and deferral (current state only; no obligations, lifecycle, fulfillment or acquisition).
 * It is not the PPL evaluator, is not clinically approved and must not be used for patient care.
 */
export type { Held } from './s1/payload';
export { resolveRevisionHistory as experimentalResolveRevisionHistory } from './s1/resolve';
export { DEMO_AMEND_PERMISSION, DEMO_AUTHORITY_RULE } from './s1/types';
export type {
  Addition,
  Defect,
  DefectReason,
  DefectSubject,
  KeyDiagnostic,
  KeyDiagnosticCode,
  KeyResolution,
  KeyStatus,
  Membership,
  NodeRef,
  Occurrence,
  PossibleCurrent,
  RecordKey,
  Rejection,
  RejectionReason,
  RetractionAuthority,
  RetractionEffect,
  RetractionInfo,
  RetractionRef,
  RetractionVariant,
  RevisionInfo,
  RevisionRef,
  RevisionState,
  S1Cause,
  S1Envelope,
  S1Input,
  S1Result,
  UndeclaredField,
  Variant,
} from './s1/types';
export { identifyCandidates as experimentalIdentifyCandidates, S2ConfigurationError } from './s2/identify';
export type {
  AnyCause,
  Code,
  KeyCandidacy,
  NodeCandidacy,
  PossibleCandidacy,
  S2Cause,
  S2Finding,
  S2Input,
  S2Reason,
  S2Result,
  ValueSetExpansion,
} from './s2/types';
export { checkEncounterScope as experimentalCheckEncounterScope, EncounterCheckConfigurationError } from './s3/encounter';
export type {
  ContextCause,
  EncounterBinding,
  EncounterCheckInput,
  EncounterCheckResult,
  EncounterFinding,
  EncounterOutcome,
  KeyEncounterScope,
  PossibleEncounterScope,
} from './s3/types';
export {
  checkEpisodeScope as experimentalCheckEpisodeScope,
  EpisodeCheckConfigurationError,
} from './s3/episode';
export type {
  EpisodeBinding,
  EpisodeCheckInput,
  EpisodeCheckResult,
  EpisodeFinding,
  EpisodeOutcome,
  KeyEpisodeScope,
  PossibleEpisodeScope,
} from './s3/types';
export { checkAssertionKind as experimentalCheckAssertionKind, AssertionKindCheckConfigurationError } from './s3/assertion-kind';
export type {
  AssertionKindCheckInput,
  AssertionKindCheckResult,
  AssertionKindFinding,
  AssertionKindOutcome,
  KeyAssertionKindScope,
  PossibleAssertionKindScope,
} from './s3/types';
export { checkAdmissibility as experimentalCheckAdmissibility, AdmissibilityCheckConfigurationError } from './s3/admissibility';
export type {
  AdmissibilityCheckInput,
  AdmissibilityCheckResult,
  AdmissibilityFinding,
  AdmissibilityRule,
  CombinedAdmissibility,
  KeyAdmissibility,
  MismatchReason,
  PossibleAdmissibility,
} from './s3/types';
export { select as experimentalSelect, SelectionConfigurationError } from './s4/select';
export type {
  Blocker,
  Disposition,
  KeySelection,
  PossibleSelection,
  SelectionInput,
  SelectionResult,
  SelectionStatus,
  UnresolvedBy,
} from './s4/types';
export { selectForQuery as experimentalSelectForQuery, QuerySelectionConfigurationError } from './bound';
export type { EvaluationSnapshot, QuerySelectionInput } from './bound';
export { gapRelevance as experimentalGapRelevance, GapRelevanceConfigurationError } from './s6/gaps';
export { baseResult as experimentalBaseResult, BaseResultConfigurationError } from './s6/base';
export type { BaseCause, BaseKey, BaseKeyRole, BaseResult, BaseResultInput, BaseRule } from './s6/base';
export { materiality as experimentalMateriality, MaterialityConfigurationError } from './s6/materiality';
export type { MaterialityInput, MaterialityResult, MaterialityRow, RecordMateriality } from './s6/materiality';
export { causeAttribution as experimentalCauseAttribution, CauseAttributionConfigurationError } from './s6/causes';
export type { Attribution, AttributionOrigin, AttributionStage, CauseAttributionInput, CauseAttributionResult } from './s6/causes';
export { queryEvidence as experimentalQueryEvidence, QueryEvidenceConfigurationError } from './s6/evidence';
export type { QueryEvidence, QueryEvidenceInput, QueryEvidenceResult, SupportingProvenance } from './s6/evidence';
export { queryDecision as experimentalQueryDecision, QueryDecisionConfigurationError } from './s7/decision';
export type { QueryDecisionInput, QueryDecisionResult } from './s7/decision';
/** Snapshot statements nested deeper than this are a configuration error (contract §1.5). */
export { MAX_JSON_DEPTH } from './s1/payload';
export type {
  CellStatus,
  CoverageCell,
  DimensionCheck,
  DimensionVerdict,
  Gap,
  GapDiagnostic,
  GapDimension,
  GapFinding,
  GapId,
  GapReason,
  GapRef,
  GapRelevanceInput,
  GapRelevanceResult,
  S1RejectedItem,
  StatementId,
  StatementRef,
  StatementTrace,
} from './s6/gaps';
export { evaluateCriteria as experimentalEvaluateCriteria, CriteriaConfigurationError } from './s5/criteria';
export { classifyRecord as experimentalClassifyRecord } from './s5/classify';
export { possibleClasses as experimentalPossibleClasses } from './s5/possible-classes';
export type {
  ClassificationResult,
  Contribution,
  ContributionBasis,
  EvidenceClass,
  PossibilityContribution,
  PossibleClassesInput,
  PossibleClassesResult,
  RecordClass,
  CriteriaInput,
  CriteriaResult,
  CriterionFinding,
  CriterionName,
  CriterionResult,
  CriterionStep,
  CriterionValue,
} from './s5/types';
export { evaluatePreviewQuery as experimentalEvaluatePreviewQuery, PreviewEvaluationConfigurationError } from './preview';
export type { CriterionMarker, PreviewCriterion, PreviewKey, PreviewQueryInput, PreviewQueryResult, PreviewRecord } from './preview';
export { needIdentity as experimentalNeedIdentity, NeedIdentityConfigurationError, CONTRACT_DIGEST_SCHEME } from './identity';
export type { ContractDigest, EpisodeOnlyNeedKey, NeedIdentityInput, NeedIdentityResult, NeedKey, UnresolvedBinding } from './identity';
export { QueryNeedConfigurationError } from './need';
export type { QueryNeed, QueryNeedInput, QueryNeedResult } from './need';
export {
  validateAssessmentResponse as experimentalValidateAssessmentResponse,
  AssessmentValidationConfigurationError,
  DESCRIPTOR_DIGEST_SCHEME,
  SNAPSHOT_CONTENT_SCHEME,
  RESPONSE_ENVELOPE,
} from './assessment';
export type {
  AcceptanceEntry,
  AcceptedAssessment,
  AssessmentActorContext,
  AssessmentBinding,
  AssessmentRequest,
  AssessmentValidationInput,
  AssessmentValidationResult,
  BindingComponent,
  CurrentNeed,
  MalformedProblem,
  NeedKeyComponent,
  SimpleRejection,
  SnapshotRegistryEntry,
  StructuredDigest,
} from './assessment';
export {
  convertAcceptedAssessment as experimentalConvertAcceptedAssessment,
  AssessmentConversionConfigurationError,
  RESPONSE_RECORD_SCHEME,
  RESPONSE_SOURCE,
} from './assessment-record';
export type { AssessmentConversionInput, AssessmentEvidenceRecord } from './assessment-record';
export {
  nextAssessmentInput as experimentalNextAssessmentInput,
  AssessmentSnapshotConfigurationError,
  HARNESS_ATTESTOR,
} from './assessment-snapshot';
export type { NextAssessmentInput, NextAssessmentInputInput, SnapshotContent, SnapshotStatements } from './assessment-snapshot';
export {
  reevaluateAssessmentTransition as experimentalReevaluateAssessmentTransition,
  AssessmentReevaluationConfigurationError,
} from './assessment-reevaluation';
export type { AssessmentEvaluation, AssessmentReevaluation, AssessmentReevaluationInput, AssessmentReevaluationResponse } from './assessment-reevaluation';
export { compileText, compileTextPreview } from './text/compile';
export type { TextCompileOptions, TextCompileResult, TextPreviewResult } from './text/compile';
export { publicationBlockers } from './publication';
export type { PlanClause } from './text/clauses';
export { partsOf, type PlanComment, type PlanPart } from './text/parts';
export { lineTextsOf, type LineText, type TextRange } from './text/line-text';
export { changeLine, removeStray, type Changed, type LineChanged, type Refusal } from './text/change';
export { changeClause, type ClauseChange } from './text/change-clause';
export { usesOf, type PartUse } from './text/uses';
export { CODE_SYSTEMS, SETTING_CHOICES, type SettingChoice } from './text/choices';
export { factsOf, type PlanFact } from './text/facts';
export { removalOf, type Removal } from './text/removal';
export { shownAs, type ShownAs } from './text/shown-as';
export { withoutHidden, writeName, writeQuote, writeText } from './text/typed';
export type { PplCode, PplDiagnostic } from './text/diagnostic';
export type { Position, Span } from './text/span';
export type {
  CompiledDeclaration,
  CompiledPackage,
  CompiledProgram,
  CompiledReference,
  ContractHole,
  CriterionHole,
  CriterionSlot,
  DependencyEdge,
  EnumCriterion,
  ExplicitAssertionContract,
  Expr,
  HoleInfo,
  IncompleteExplicitAssertionContract,
  PreviewMarker,
  PreviewPackage,
  QueryContract,
  ValueType,
} from './compile/types';
export {
  executeWithSuppliedQueryResults as experimentalExecuteWithSuppliedQueryResults,
  executePreviewWithSuppliedQueryResults as experimentalExecutePreviewWithSuppliedQueryResults,
} from './execute/execute';
export {
  RawExecutionConfigurationError,
  RawPreviewConfigurationError,
} from './execute/raw';
export { ACCOUNT_REASONS, type AccountEntry, type AccountReason, type ItemAccounting, type WithdrawalLine } from './account';
export { reasonText, withdrawalReasonText, type WithdrawalReason } from './select';
export {
  executeFromRecords as experimentalExecuteFromRecords,
  executePreviewFromRecords as experimentalExecutePreviewFromRecords,
  queryNeedFromRecords as experimentalQueryNeedFromRecords,
  type ZoneFallback,
} from './execute/from-records';
export { RecordBridgeError } from './s1/payload';
export type { RecordInput } from './execute/from-records';
export {
  absent,
  buildContext,
  buildCoverage,
  buildEpicRecord,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  buildSnapshot,
  builtKind,
  malformed,
  present,
  quantityOf,
  RecordBuildError,
  unrecognized,
  type BuiltKind,
} from './record/build';
export type * from './record/types';
export { RECORD_MODELS, type OwnField, type RecordModel, type StatusWords } from './record/models';
export { reduceRecommendation as experimentalReduceRecommendation, RecommendationReducerConfigurationError } from './recommendation';
export type { ComponentDecision, RecommendationDisposition, RecommendationReducerInput, RecommendationReduction, UnresolvedComponent } from './recommendation';
export type { RawDecisionOutput, RawExecutionInput, RawExecutionResult, RawFindingOutput, RawPreviewCompleteResult, RawPreviewIncompleteResult, RawPreviewOutput, RawPreviewQueryOutput, RawPreviewQueryResult, RawPreviewResult, RawPreviewSingleQueryResult, RawPreviewMultiQueryResult, RawProgramOutput, RawQueryOutput, RawSingleQueryExecutionResult, RawMultiQueryExecutionResult } from './execute/raw';
export type {
  Cause,
  DecisionOutput,
  DecisionValue,
  ExecutionInputError,
  ExecutionInputErrorCode,
  ExecutionResult,
  FindingAttributes,
  FindingOutput,
  Marker,
  PreviewExecutionResult,
  ProgramOutput,
  QueryOutput,
  RecommendationOutput,
  RecommendationPreviewOutput,
  SuppliedEvidence,
  SuppliedQueryResults,
  TraceEntry,
  TraceStep,
} from './execute/types';
