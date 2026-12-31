/** Lines and columns start at 1; columns count Unicode characters. */
export interface Position {
  readonly line: number;
  readonly column: number;
}

export interface Span {
  readonly file: string;
  readonly start: Position;
  readonly end: Position;
}
