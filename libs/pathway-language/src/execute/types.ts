/**
 * EXPERIMENTAL, NONCLINICAL. Public types of isolated program-expression execution (I2).
 *
 * Normative source: first-program-implementation-contract.md §3 (expression semantics), §4 (output
 * shapes), §7 (preview) and §8 (I2). EvidenceQuery results are SUPPLIED by the caller, never
 * computed: this is not end-to-end pathway evaluation and evaluates no patient records.
 */

import type { Inspectable } from '../compile/types';
import type { ComponentDecision, RecommendationDisposition, RecommendationReduction } from '../recommendation';

/** Stage A §4.1 causes, in their canonical order. */
export type Cause = 'Missing' | 'Conflicting' | 'Unavailable' | 'Invalid' | 'Inadmissible' | 'InsufficientEvidence';

/**
 * `Evidence<Boolean>` in the settled fixture shape (evidence-query contract §5.1). IDs use the
 * fixture notation `source/localId@revision` or `…#<64 hex digest>`.
 */
export type SuppliedEvidence =
  | { readonly status: 'Known'; readonly value: boolean; readonly supportingEvidenceIds: readonly string[] }
  | { readonly status: 'Unresolved'; readonly causes: readonly Cause[]; readonly candidateEvidenceIds: readonly string[] };

/** One explicit result per complete EvidenceQuery, keyed by its declaration ID. */
export type SuppliedQueryResults = ReadonlyMap<string, SuppliedEvidence>;

export type DecisionValue =
  | { readonly value: 'True' | 'False' }
  | { readonly value: 'Unknown'; readonly causes: readonly Cause[] };

export interface Marker {
  readonly holes: readonly string[];
  /** The causes of the unknown evidence that matters beside them. Only with R-FIX-5 on (P6.10, until P6.8). */
  readonly causes?: readonly Cause[];
}

/** Per-declaration outputs (contract §4). Decisions carry supporting (True/False) or candidate (Unknown) IDs. */
export type DecisionOutput =
  | { readonly decision: DecisionValue; readonly supportingEvidenceIds: readonly string[] }
  | { readonly decision: DecisionValue; readonly candidateEvidenceIds: readonly string[] }
  | { readonly marker: Marker };

export type QueryOutput =
  /** The caller-supplied result, normalized (sets deduplicated and ordered). Not computed here. */
  | { readonly evidence: SuppliedEvidence; readonly origin: 'supplied' }
  /** A holed query in preview: no evidence stage runs and nothing is read. */
  | { readonly marker: Marker; readonly stagesRun: readonly [] };

export type FindingOutput = (
  | { readonly status: DecisionValue; readonly supportingEvidenceIds: readonly string[] }
  | { readonly status: DecisionValue; readonly candidateEvidenceIds: readonly string[] }
  | { readonly status: { readonly marker: Marker } }
) & { readonly urgency?: { readonly marker: Marker } };

/**
 * R1 §3 per-Recommendation output (normal mode, R4): declaration identity (never a patient action
 * instance, proposal identity or approval; D-R1-2), the compiled action verbatim, and the R3
 * reducer's result. `R` is the evaluation's reference type (fixture-ID strings or NodeRefs).
 */
export type RecommendationOutput<R = string> = {
  readonly identity: { readonly package: string; readonly recommendation: string };
  readonly action: { readonly kind: 'Education'; readonly text: string; readonly cites: readonly string[] };
} & RecommendationReduction<R>;

/**
 * Preview (R5): a Recommendation whose inputs are complete has exactly the normal output. Otherwise
 * each component, base eligibility and the disposition is a value or the R1 §4 authoring marker, and a
 * safety hole is a marker, never `NoChecksDeclared`. A marker is never patient uncertainty.
 */
export type RecommendationPreviewOutput<R = string> = Omit<RecommendationOutput<R>, 'applicability' | 'indicationLocal' | 'indication' | 'prerequisites' | 'exclusions' | 'baseEligibility' | 'safety' | 'disposition'> & {
  readonly applicability: ComponentDecision<R> | { readonly marker: Marker };
  readonly indicationLocal: ComponentDecision<R> | { readonly marker: Marker };
  readonly indication: ComponentDecision<R> | { readonly marker: Marker };
  readonly prerequisites: ComponentDecision<R> | { readonly marker: Marker };
  readonly exclusions: ComponentDecision<R> | { readonly marker: Marker };
  readonly baseEligibility: DecisionValue | { readonly marker: Marker };
  readonly safety: RecommendationReduction<R>['safety'] | { readonly marker: Marker };
  readonly disposition: RecommendationDisposition | { readonly marker: Marker };
};

/** Undecided items below this output that have no effect for this patient. Only with R-FIX-5 on (P6.10, until P6.8). */
export type NoEffect = { readonly undecidedNoEffect?: readonly string[] };

export type ProgramOutput = QueryOutput | ((DecisionOutput | FindingOutput | RecommendationOutput | RecommendationPreviewOutput) & NoEffect);

/** One evaluated sub-expression, tied to the place where it is written. */
export interface TraceStep {
  readonly source: string;
  readonly form: 'ref' | 'evidenceValue' | 'all' | 'any' | 'not' | 'hole';
  readonly result: string;
  /** The outputs, supplied results or holes this step read. */
  readonly uses: readonly string[];
  readonly because: string;
}

/** One entry per evaluated output (contract §4): `output`, `source`, `result`, `because`, plus its steps. */
export interface TraceEntry {
  readonly output: string;
  readonly source: string;
  readonly result: string;
  readonly because: string;
  readonly steps: readonly TraceStep[];
}

export interface FindingAttributes {
  readonly label: string;
  readonly heading: string | null;
  readonly cites: readonly string[];
}

export type ExecutionInputErrorCode =
  | 'INVALID_PACKAGE'
  | 'INVALID_QUERY_RESULTS'
  | 'MISSING_QUERY_RESULT'
  | 'UNEXPECTED_QUERY_RESULT'
  | 'MALFORMED_QUERY_RESULT'
  | 'RESULT_FOR_HOLED_QUERY';

export interface ExecutionInputError {
  readonly code: ExecutionInputErrorCode;
  readonly query?: string;
  readonly message: string;
}

export interface ExecutionCommon {
  readonly experimental: 'nonclinical-ppl-isolated-execution-v0';
  /** States what ran: program expressions only; every EvidenceQuery result was supplied. */
  readonly scope: 'program-expressions-with-supplied-query-results';
  readonly packageId: string;
  /** Keyed by output name: `<id>` for applicability, Predicate and EvidenceQuery; `<id>` for a Finding (status and attributes). */
  readonly outputs: { readonly [output: string]: ProgramOutput };
  readonly findingAttributes: { readonly [findingId: string]: FindingAttributes };
  readonly trace: readonly TraceEntry[];
}

export type ExecutionResult =
  | (ExecutionCommon & { readonly outcome: 'Executed'; readonly mode: 'normal' })
  | { readonly outcome: 'ExecutionInputError'; readonly errors: readonly ExecutionInputError[] };

export type PreviewExecutionResult =
  | (ExecutionCommon & {
      readonly outcome: 'Executed';
      readonly mode: 'preview';
      readonly publication: 'Blocked';
      readonly markers: readonly { readonly output: string; readonly holes: readonly string[] }[];
      readonly inspectable: Inspectable;
    })
  | { readonly outcome: 'ExecutionInputError'; readonly errors: readonly ExecutionInputError[] };
