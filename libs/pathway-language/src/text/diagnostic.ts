import type { Span } from './span';

/** Closed union of diagnostic codes. Each slice adds the codes it reports. */
export type PplCode =
  | 'SOURCE_TOO_LARGE'
  | 'SOURCE_ENCODING'
  | 'HIDDEN_CHARACTER'
  | 'NESTING_TOO_DEEP'
  | 'SYNTAX_ERROR'
  | 'UNSUPPORTED_LANGUAGE_VERSION'
  | 'REPEATED_CLAUSE'
  | 'MISSING_CLAUSE'
  | 'LIMIT_NOT_ALONE'
  | 'CQL_NOT_SUPPORTED'
  | 'CQL_RESERVED'
  | 'NOT_AVAILABLE_YET'
  | 'CHOICE_TOO_FEW_OPTIONS'
  | 'DUPLICATE_NAME'
  | 'UNDEFINED_REFERENCE'
  | 'TYPE_MISMATCH'
  | 'UNIT_MISMATCH'
  | 'EXCLUSIVE_BRANCH_OVERLAP'
  | 'UNDECIDED_ITEM'
  | 'ROUTE_REACHES_NOTHING'
  | 'RECOMMENDATION_NOT_REACHED'
  | 'RECOMMENDATION_FLAT_AND_ROUTED'
  | 'MERGE_NOT_AT_RECOMMENDATION'
  | 'DUPLICATE_ACTION'
  | 'SIMILAR_ACTION'
  | 'OVERRIDE_LOOP'
  | 'CYCLIC_EXECUTION_DEPENDENCY'
  | 'RECOMMENDATION_NEVER_PROPOSED'
  | 'EVIDENCE_NEVER_MATCHES'
  | 'CONDITION_CONSTANT'
  | 'CLAUSE_NO_EFFECT'
  | 'UNUSED_DECLARATION'
  | 'CITATION_HASH'
  | 'CITATION_LINES'
  | 'CITATION_QUOTE'
  | 'CITATION_NOT_CHECKED'
  | 'CITATION_MISSING'
  | 'LABEL_NOT_QUOTED'
  | 'ANALYSIS_LIMIT';

export interface PplDiagnostic {
  readonly code: PplCode;
  readonly severity: 'error' | 'warning';
  readonly span: Span;
  /** Name of the enclosing declaration. */
  readonly rule: string | null;
  /** A plain sentence. */
  readonly message: string;
  /** The second position, when two lines conflict. */
  readonly related?: Span;
}
