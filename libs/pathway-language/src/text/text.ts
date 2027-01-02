import type { Token } from 'antlr4ng';
import { quote } from '../quote';
import type { PplCode } from './diagnostic';
import { PplParser } from './grammar/generated/PplParser';
import { hex, isInvisible } from './source';
import type { Position, Span } from './span';
import type { AnnotationContext, ExpressionContext, IdentifierContext, ReferenceContext } from './grammar/generated/PplParser';
import type { ConditionNode, NameRef, TextNode } from './tree';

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

/** Whether a decoded name or text has a character a reader can see (R-LANG-16). P3.3 leaves chart text out of this. */
export const hasVisible = (value: string): boolean => [...value].some((character) => character !== ' ' && !isInvisible(character));

/**
 * Decodes the escapes of a string or name token and reports the bad ones at the escape (R-LANG-13). It is the one
 * place every name and text of a program passes, so it also holds two checks: a name may not hold an invisible
 * character even as an escape (R-LANG-7), and no name or text may be empty (R-LANG-16). `chart` marks text of a
 * case file that stands for what a chart holds, which may be empty or only spaces (R-CASE-12).
 */
export function decodeText(token: Token, file: string, report: Report, chart = false): TextNode {
  const span = spanBetween(file, token, token);
  if (token.type === PplParser.IDENTIFIER) return { span, value: token.text! };

  const isName = token.type !== PplParser.STRING;
  const chars = [...token.text!].slice(1, -1);
  let reported = false;
  const bad = (from: number, length: number, message: string, code: PplCode = 'SYNTAX_ERROR'): void => {
    reported = true;
    const column = token.column + 2 + from;
    report(code, { file, start: { line: token.line, column }, end: { line: token.line, column: column + length } }, message);
  };
  /** In a name, an escape that writes an invisible character is refused: two names could then look the same. */
  const seen = (from: number, length: number, character: string): void => {
    if (!isName || !isInvisible(character)) return;
    const message = `The escape ${chars.slice(from, from + length).join('')} writes the hidden character ${hex(character.codePointAt(0)!)}. A name cannot hold one, even as an escape, because two names could then look the same. Escapes like this are for text in single quotes.`;
    bad(from, length, message, 'HIDDEN_CHARACTER');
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
        seen(i, 12, String.fromCharCode(escaped, low));
        i += 11;
        continue;
      }
      if (escaped >= 0xd800 && escaped <= 0xdfff) {
        bad(i, 6, `The escape ${chars.slice(i, i + 6).join('')} is half of a character pair, so the text would not be valid Unicode.`);
      }
      else seen(i, 6, String.fromCharCode(escaped));
      value += String.fromCharCode(escaped);
      i += 5;
    } else if (next !== undefined && next in ESCAPES) {
      value += ESCAPES[next];
      seen(i, 2, ESCAPES[next]!);
      i += 1;
    } else {
      bad(i, next === undefined ? 1 : 2, `\\${next ?? ''} is not an escape. The escapes are \\' \\" \\\` \\\\ \\/ \\f \\n \\r \\t and \\u with four hex digits.`);
      value += next ?? '';
      i += 1;
    }
  }
  if (!reported && !chart && !hasVisible(value)) {
    const what = value === '' ? 'is empty' : 'holds only spaces or characters that cannot be seen';
    const message = isName
      ? `This name ${what}. A name needs at least one character that can be seen.`
      : `This text ${what}. Text needs at least one character that can be seen. If something is absent on purpose, write 'none' where the clause allows it, or leave an optional clause out.`;
    report('SYNTAX_ERROR', span, message);
  }
  return { span, value };
}

export const nameToken = (id: IdentifierContext): Token => (id.IDENTIFIER() ?? id.QUOTEDIDENTIFIER() ?? id.DELIMITEDIDENTIFIER())!.symbol;

/** The reference `Obstetrics."At term"`, from its two names. */
export const sharedName = (shortName: TextNode, name: TextNode): NameRef => ({
  span: { ...shortName.span, end: name.span.end },
  value: `${/^[A-Za-z_][A-Za-z0-9_]*$/.test(shortName.value) ? shortName.value : quote(shortName.value)}.${quote(name.value)}`,
  from: { shortName, name },
});

/** A name that refers to a definition, with the short name of a shared file before it if there is one. */
export function buildReference(ctx: ReferenceContext, file: string, report: Report): NameRef {
  const [first, second] = ctx.identifier().map((id) => decodeText(nameToken(id), file, report));
  return second === undefined ? first! : sharedName(first!, second);
}

/** A reference as a message writes it: `"At term"`, or `Obstetrics."At term"`. */
export const shownName = ({ value, from }: NameRef): string => (from === undefined ? `"${value}"` : value);

/** What a part may not hold: the main file shows everything the plan is made of (R-FILE-2). */
export const belongsInMainFile = (what: string): string => `${what} belongs in the main file of the plan, the one that begins with 'library'. Take it out of this part.`;

/** One item of a list, for `reportRepeats`: `key` is what must not come twice, `shown` how the message writes it. */
export interface ListItem {
  readonly span: Span;
  readonly key: string;
  readonly shown: string;
}
export const asNames = (nodes: readonly NameRef[]): ListItem[] => nodes.map((node) => ({ span: node.span, key: shownName(node), shown: shownName(node) }));
export const asTexts = (nodes: readonly { span: Span; value: string }[]): ListItem[] => nodes.map(({ span, value }) => ({ span, key: value, shown: quote(value, "'") }));

/**
 * The one check that a list names nothing twice (R-LANG-17). The error is at the second one, with `related` at the
 * first. Items are compared after their escapes are read; a repeat that shows only once names are looked up is the
 * compiler's (P2.2, P2.6).
 */
export function reportRepeats(items: readonly ListItem[], list: string, report: Report): void {
  const first = new Map<string, Span>();
  for (const { span, key, shown } of items) {
    const earlier = first.get(key);
    if (earlier === undefined) first.set(key, span);
    else report('SYNTAX_ERROR', span, `${shown} is listed twice in '${list}'.`, earlier);
  }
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
  readonly annotations: (list: readonly AnnotationContext[]) => { clauses: FoundClause[]; rationale: TextNode | null; cites: readonly NameRef[] };
  /** Builds one condition and reports a limit that does not stand alone (R-LIM-2). */
  readonly condition: (ctx: ExpressionContext) => ConditionNode;
}
