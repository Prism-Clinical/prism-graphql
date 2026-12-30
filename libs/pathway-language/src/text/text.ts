import type { Token } from 'antlr4ng';
import type { PplCode } from './diagnostic';
import { PplParser } from './grammar/generated/PplParser';
import type { Position, Span } from './span';
import type { AnnotationContext, ExpressionContext } from './grammar/generated/PplParser';
import type { ConditionNode, TextNode } from './tree';

/** How the tree builders hand over a diagnostic; the caller adds severity and the enclosing declaration. */
export type Report = (code: PplCode, span: Span, message: string, related?: Span) => void;

export const startOf = (token: Token): Position => ({ line: token.line, column: token.column + 1 });
// Every token is on one line (R-LANG-15).
export const endOf = (token: Token): Position => ({
  line: token.line,
  column: token.column + 1 + [...(token.text ?? '')].length,
});
/** From the first character of `first` to just after the last character of `last`. */
export const spanBetween = (file: string, first: Token, last: Token): Span => ({ file, start: startOf(first), end: endOf(last) });

const ESCAPES: Readonly<Record<string, string>> = {
  "'": "'",
  '"': '"',
  '`': '`',
  '\\': '\\',
  '/': '/',
  f: '\f',
  n: '\n',
  r: '\r',
  t: '\t',
};

/** Decodes the escapes of a string or name token and reports the bad ones at the escape (R-LANG-13). */
export function decodeText(token: Token, file: string, report: Report): TextNode {
  const span = spanBetween(file, token, token);
  if (token.type === PplParser.IDENTIFIER) return { span, value: token.text! };

  const chars = [...token.text!].slice(1, -1);
  const bad = (from: number, length: number, message: string): void => {
    const column = token.column + 2 + from;
    report('SYNTAX_ERROR', { file, start: { line: token.line, column }, end: { line: token.line, column: column + length } }, message);
  };
  /** The UTF-16 unit of a `\uXXXX` escape that starts at `i`, or null. */
  const unit = (i: number): number | null => {
    const hex = chars.slice(i + 2, i + 6).join('');
    return chars[i] === '\\' && chars[i + 1] === 'u' && /^[0-9a-fA-F]{4}$/.test(hex) ? parseInt(hex, 16) : null;
  };

  let value = '';
  for (let i = 0; i < chars.length; i += 1) {
    const next = chars[i + 1];
    if (chars[i] !== '\\') {
      value += chars[i];
      continue;
    }
    const escaped = unit(i);
    if (escaped !== null) {
      const low = unit(i + 6);
      if (escaped >= 0xd800 && escaped <= 0xdbff && low !== null && low >= 0xdc00 && low <= 0xdfff) {
        value += String.fromCharCode(escaped, low);
        i += 11;
        continue;
      }
      if (escaped >= 0xd800 && escaped <= 0xdfff) {
        bad(i, 6, `The escape ${chars.slice(i, i + 6).join('')} is half of a character pair, so the text would not be valid Unicode.`);
      }
      value += String.fromCharCode(escaped);
      i += 5;
    } else if (next !== undefined && next in ESCAPES) {
      value += ESCAPES[next];
      i += 1;
    } else {
      bad(i, next === undefined ? 1 : 2, `\\${next ?? ''} is not an escape. The escapes are \\' \\" \\\` \\\\ \\/ \\f \\n \\r \\t and \\u with four hex digits.`);
      value += next ?? '';
      i += 1;
    }
  }
  return { span, value };
}

/** One clause found in a statement, for the check against the one clause list (R-LANG-4, R-LANG-5). */
export interface FoundClause {
  readonly clause: string;
  readonly span: Span;
  /** Tells repeats of a repeating clause apart. */
  readonly key?: string;
}

/** What build-tree.ts lends to the builders of single statements. */
export interface TreeTools {
  readonly file: string;
  readonly report: Report;
  /** Reports REPEATED_CLAUSE and MISSING_CLAUSE for the clauses found in one statement. */
  readonly check: (statement: string, head: Span, found: readonly FoundClause[]) => void;
  /** Reads the `rationale` and `cites` a statement holds, as nodes and as clauses for `check`. */
  readonly annotations: (list: readonly AnnotationContext[]) => { clauses: FoundClause[]; rationale: TextNode | null; cites: readonly TextNode[] };
  /** Builds one condition and reports a limit that does not stand alone (R-LIM-2). */
  readonly condition: (ctx: ExpressionContext) => ConditionNode;
}
