import type { Span } from './span';

/** Closed union of diagnostic codes. Each slice adds the codes it reports. */
export type PplCode = 'SYNTAX_ERROR' | 'SOURCE_TOO_LARGE' | 'SOURCE_ENCODING' | 'HIDDEN_CHARACTER' | 'NESTING_TOO_DEEP';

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
