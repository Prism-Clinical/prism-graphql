import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import type { Span } from './span';

/** Closed union of diagnostic codes. Each slice adds the codes it reports. */
export type PplCode =
  | 'SOURCE_TOO_LARGE'
  | 'PART_NOT_SUPPLIED'
  | 'PART_NOT_LISTED'
  | 'FILE_CONFLICT'
  | 'FILE_NOT_USED'
  | 'PART_EMPTY'
  | 'SHARED_FILE_NOT_SUPPLIED'
  | 'NOT_SHAREABLE'
  | 'INCLUDE_NOT_USED'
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

/** `line 12`, or `line 12 of 'facts.ppl'` in a message that stands in another file (R-FILE-7). */
export const lineOf = (span: Span, from: Span): string => `line ${span.start.line}${span.file === from.file ? '' : ` of ${quote(span.file, "'")}`}`;

/** The order of every list of diagnostics: by file, in the order of `files` (R-FILE-7), then by place, code and message. */
export const inOrder = (diagnostics: readonly PplDiagnostic[], files: readonly string[]): PplDiagnostic[] =>
  [...diagnostics].sort(
    (a, b) =>
      files.indexOf(a.span.file) - files.indexOf(b.span.file) ||
      a.span.start.line - b.span.start.line ||
      a.span.start.column - b.span.start.column ||
      compareCodePoints(a.code, b.code) ||
      compareCodePoints(a.message, b.message),
  );
