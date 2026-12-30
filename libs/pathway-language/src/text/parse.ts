import {
  BailErrorStrategy,
  BaseErrorListener,
  CharStream,
  CommonTokenStream,
  ListTokenSource,
  RecognitionException,
  Token,
} from 'antlr4ng';
import type { PplDiagnostic } from './diagnostic';
import { PplLexer } from './grammar/generated/PplLexer';
import { PplParser } from './grammar/generated/PplParser';
import { scanSource } from './source';
import type { Position } from './span';

const literal = (word: string): number => {
  const type = PplParser.literalNames.indexOf(`'${word}'`);
  if (type < 0) throw new Error(`Ppl.g4 has no word '${word}'`);
  return type;
};

/** Words that can only begin a statement. `undecided` also begins one, but only before a name and a colon. */
const STATEMENT_WORDS = [
  'codesystem',
  'valueset',
  'expansion',
  'citation',
  'evidence',
  'applicability',
  'define',
  'finding',
  'recommendation',
].map(literal);
const STATEMENT_STARTS = new Set(STATEMENT_WORDS);
const UNDECIDED = literal('undecided');
const COLON = literal(':');
const NAMES = [PplParser.IDENTIFIER, PplParser.QUOTEDIDENTIFIER, PplParser.DELIMITEDIDENTIFIER];
const CONDITION_STARTS = [literal('not'), literal('('), literal('true'), literal('false'), UNDECIDED, ...NAMES];
/** CQL's two-word tokens that swallow the start of an unquoted name after `or` (trial finding D5). */
const OR_WORDS = new Set(['after', 'before', 'less', 'more'].map((word) => literal(`or ${word}`)));

const isName = (token: Token | undefined): boolean => token !== undefined && NAMES.includes(token.type);
const startOf = (token: Token): Position => ({ line: token.line, column: token.column + 1 });
// Every token is on one line: strings and quoted names cannot hold a line break, and comments are not tokens here.
const endOf = (token: Token): Position => ({ line: token.line, column: token.column + 1 + [...(token.text ?? '')].length });
const before = (a: Position, b: Position): boolean => a.line < b.line || (a.line === b.line && a.column < b.column);

/** A token as the author wrote it. Quoted text is shown as it is; a bare word gets single quotes. */
function show(token: Token): string {
  const text = token.text ?? '';
  const short = [...text].length > 40 ? `${[...text].slice(0, 40).join('')}…` : text;
  return /^['"`]/.test(text) ? short : `'${short}'`;
}

/** What the parser could have accepted, in plain words. */
function describe(expected: readonly number[]): string {
  const types = new Set(expected);
  const parts: string[] = [];
  const all = (wanted: readonly number[]) => wanted.every((type) => types.has(type));
  const drop = (unwanted: readonly number[]) => unwanted.map((type) => types.delete(type)).some(Boolean);

  if (all([literal('not'), literal('(')])) {
    drop(CONDITION_STARTS);
    parts.push('a condition');
  }
  if (all([PplParser.IDENTIFIER, PplParser.QUOTEDIDENTIFIER]) && drop(NAMES)) parts.push('a name');
  if (drop([PplParser.STRING])) parts.push('text in single quotes');
  if (drop([PplParser.NUMBER])) parts.push('a number');
  const newStatement = drop([Token.EOF]) && (drop(STATEMENT_WORDS), drop([UNDECIDED]), true);
  for (const type of types) parts.push(PplParser.literalNames[type] ?? 'something else');
  if (newStatement) parts.push('a new statement');

  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} or ${parts.at(-1)}` : (parts[0] ?? 'something else');
}

const lex = (text: string, listener?: BaseErrorListener): Token[] => {
  const lexer = new PplLexer(CharStream.fromString(text));
  lexer.removeErrorListeners();
  if (listener !== undefined) lexer.addErrorListener(listener);
  return lexer.getAllTokens().filter((token) => token.channel === Token.DEFAULT_CHANNEL);
};

/** A correct header, put before each statement so that the statement can be parsed on its own as a program. */
const HEADER = lex('ppl 2 library X');

/** The first syntax error in one statement (or in the header, when `header` is true), or null. */
function firstError(tokens: readonly Token[], header: boolean): { at: Position; end: Position; message: string } | null {
  const all = header ? [...tokens] : [...HEADER, ...tokens];
  const parser = new PplParser(new CommonTokenStream(new ListTokenSource(all)));
  parser.removeErrorListeners();
  parser.errorHandler = new BailErrorStrategy();
  let error: RecognitionException;
  try {
    parser.program();
    return null;
  } catch (thrown) {
    const cause = thrown instanceof RecognitionException ? thrown : (thrown as { cause?: unknown }).cause;
    if (!(cause instanceof RecognitionException) || cause.offendingToken === null) throw thrown;
    error = cause;
  }

  const offending = error.offendingToken!;
  const atEnd = offending.type === Token.EOF;
  const index = atEnd ? all.length : all.indexOf(offending);
  const previous = index > all.length - tokens.length ? all[index - 1] : undefined;
  const at = atEnd ? (previous === undefined ? { line: 1, column: 1 } : endOf(previous)) : startOf(offending);
  const end = atEnd ? at : endOf(offending);

  if (OR_WORDS.has(offending.type)) {
    const word = offending.text!.slice(3);
    return {
      at,
      end,
      message: `${show(offending)} is read as one word, so a name that begins with '${word}' cannot follow 'or' unless it is in double quotes.`,
    };
  }

  const where = previous !== undefined ? ` after ${show(previous)}` : header ? ' at the start of the file' : '';
  const found = !atEnd ? `found ${show(offending)}` : header ? 'the header ends here' : 'the statement ends here';
  return { at, end, message: `Expected ${describe(error.getExpectedTokens()?.toArray() ?? [])}${where}, but ${found}.` };
}

/**
 * Reads a program and reports its syntax errors. It never throws on source text.
 *
 * In this slice `tree` is always null; P1.4 starts to build it.
 *
 * The text is cut into the header and the statements, at each word that can only begin a statement, and each
 * piece is parsed on its own. So one mistake gives one diagnostic, the next statement is always read normally,
 * and a statement that ends too early is reported at its own end (R-FIX-8).
 */
export function parseProgram(
  sourceText: string,
  fileName: string,
): { readonly tree: null; readonly diagnostics: readonly PplDiagnostic[] } {
  const scan = scanSource(sourceText, fileName);
  if (scan.diagnostics.length > 0) return { tree: null, diagnostics: scan.diagnostics };

  // Close what the scan found open, exactly where the scan stopped reading it (R-LANG-15). The closing mark goes
  // at the end of a line, so no position before it moves.
  const parts: string[] = [];
  let copied = sourceText.charCodeAt(0) === 0xfeff ? 1 : 0;
  for (const { mark, offset, escaped } of scan.unclosed) {
    parts.push(sourceText.slice(copied, offset), escaped ? '\\' : '', mark === '/*' ? '*/' : mark);
    copied = offset;
  }
  const text = parts.join('') + sourceText.slice(copied);

  const found: { at: Position; end: Position; message: string }[] = scan.unclosed.map(({ mark, line, column }) => ({
    at: { line, column },
    end: { line, column: column + mark.length },
    message:
      mark === '/*'
        ? 'This comment is never closed. Close it with */.'
        : 'This text is not closed before the end of its line. Text and quoted names must stay on one line; write \\n for a line break.',
  }));

  const badCharacters: { at: Position; end: Position; message: string }[] = [];
  const tokens = lex(
    text,
    new (class extends BaseErrorListener {
      override syntaxError(_r: unknown, _s: unknown, line: number, column: number, message: string): void {
        const at = { line, column: column + 1 };
        const character = /'(.*)'$/s.exec(message)?.[1] ?? '';
        badCharacters.push({ at, end: { line, column: column + 2 }, message: `The character '${character}' cannot be used here.` });
      }
    })(),
  );

  if (tokens.length === 0 && found.length === 0 && badCharacters.length === 0) {
    found.push({
      at: { line: 1, column: 1 },
      end: { line: 1, column: 1 },
      message: "The file is empty. A program starts with 'ppl' and the language version.",
    });
  }

  // pieces[0] is the header; every other piece is one statement.
  const pieces: Token[][] = [[]];
  tokens.forEach((token, i) => {
    const startsStatement =
      STATEMENT_STARTS.has(token.type) || (token.type === UNDECIDED && isName(tokens[i + 1]) && tokens[i + 2]?.type === COLON);
    if (startsStatement) pieces.push([]);
    pieces.at(-1)!.push(token);
  });

  // One diagnostic for each piece: its first bad character or its first syntax error, whichever comes first.
  let nextBad = 0;
  pieces.forEach((piece, i) => {
    if (i === 0 && tokens.length === 0) return;
    const nextStart = pieces[i + 1]?.[0];
    let first: (typeof found)[number] | null = null;
    while (nextBad < badCharacters.length && (nextStart === undefined || before(badCharacters[nextBad]!.at, startOf(nextStart)))) {
      first ??= badCharacters[nextBad]!;
      nextBad += 1;
    }
    const error = firstError(piece, i === 0);
    if (error !== null && (first === null || before(error.at, first.at))) first = error;
    if (first !== null) found.push(first);
  });

  found.sort((a, b) => (before(a.at, b.at) ? -1 : before(b.at, a.at) ? 1 : 0));

  // The enclosing declaration of a position: the name after the statement word of the last statement that starts
  // at or before it.
  // ponytail: the name is the raw text between its quotes, escapes not decoded; P1.4's tree has the decoded name.
  let piece = 0;
  const diagnostics = found.map(({ at, end, message }): PplDiagnostic => {
    while (piece + 1 < pieces.length && !before(at, startOf(pieces[piece + 1]![0]!))) piece += 1;
    const name = piece > 0 ? pieces[piece]![1] : undefined;
    const rule = !isName(name) ? null : name!.type === PplParser.IDENTIFIER ? name!.text! : name!.text!.slice(1, -1);
    return { code: 'SYNTAX_ERROR', severity: 'error', span: { file: fileName, start: at, end }, rule, message };
  });

  return { tree: null, diagnostics };
}
