/**
 * EXPERIMENTAL, NONCLINICAL. Source positions for native PPL (AV-B1a), PROVISIONAL on D-AV-02.
 *
 * AV-A2a §5.6 convention: lines from 1, ending at LF or CRLF; columns from 1 in Unicode scalar values;
 * a tab is one column; the skipped leading byte-order mark occupies no column. A span runs from its
 * first character to its last, both inclusive. AV-A2b owns the final column unit; a change is made here
 * and in the lexer's column counter only.
 */
export interface Position {
  readonly line: number;
  readonly column: number;
}

export interface Span {
  readonly file: string;
  readonly start: Position;
  readonly end: Position;
}
