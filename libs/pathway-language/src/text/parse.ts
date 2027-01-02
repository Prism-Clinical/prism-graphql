import {
  BailErrorStrategy,
  BaseErrorListener,
  CharStream,
  CommonTokenStream,
  ListTokenSource,
  RecognitionException,
  Token,
} from 'antlr4ng';
import { SUPPORTED_LANGUAGE_VERSION, buildTree } from './build-tree';
import { refusal, refusedAt, startsCqlStatement } from './cql-ledger';
import type { PplCode, PplDiagnostic } from './diagnostic';
import { PplLexer } from './grammar/generated/PplLexer';
import { PplParser } from './grammar/generated/PplParser';
import type { ProgramContext } from './grammar/generated/PplParser';
import { NOT_SHAREABLE } from './shareable';
import { isInvisible, scanSource, type Unclosed } from './source';
import type { Position, Span } from './span';
import { belongsInMainFile, decodeText, spanBetween } from './text';
import type { ShortNames } from './conditions';
import type { ProgramNode, TextNode } from './tree';

const literal = (word: string): number => {
  const type = PplParser.literalNames.indexOf(`'${word}'`);
  if (type < 0) throw new Error(`Ppl.g4 has no word '${word}'`);
  return type;
};

/**
 * Words that can only begin a statement. `undecided` also begins one, but only before a name and a colon, and
 * `covers` only before text in single quotes.
 */
const STATEMENT_WORDS = [
  'parts',
  'include',
  'codesystem',
  'valueset',
  'expansion',
  'citation',
  'period',
  'evidence',
  'applicability',
  'define',
  'finding',
  'recommendation',
  'reading',
  'event',
  'known',
].map(literal);
const PARTS = literal('parts');
const INCLUDE = literal('include');
/** Words that an older program could use as a name without quotes, so it is told to quote them in a condition too (P6.26). */
const NEW_WORDS = new Set(['part', 'parts']);
/** All of them but two: `parts` and `include` begin one only before a name or text, so a field written `parts` stays in its statement. */
const STATEMENT_STARTS = new Set(STATEMENT_WORDS.filter((type) => type !== PARTS && type !== INCLUDE));
/** Words that begin a statement of the routes, and words that begin something inside a node. */
const ROUTE_STARTS = ['root', 'group', 'sequence'].map(literal);
const NODE_WORDS = ['step', 'choice', 'option', 'stop', 'recommend'].map(literal);
const ROUTE_WORDS = new Set([...ROUTE_STARTS, ...NODE_WORDS]);
/** The words that stand directly before a name that is being defined. `undecided` and `only one` are looked at where they are used. */
const BEFORE_NEW_NAME = new Set(
  ['codesystem', 'valueset', 'citation', 'period', 'evidence', 'applicability', 'define', 'finding', 'recommendation', 'reading', 'event', 'known', 'root', 'group', 'sequence', 'step', 'choice', 'option'].map(literal),
);
const OPEN_BRACE = literal('{');
const CLOSE_BRACE = literal('}');
const UNDECIDED = literal('undecided');
const COVERS = literal('covers');
const PPL = literal('ppl');
const COLON = literal(':');
const DEFINITIONS = literal('definitions');
/** What the definitions section holds (R-DEF-1). P6.7s adds `enum`. */
const DEFINITION_WORDS = ['codesystem', 'valueset', 'expansion', 'citation', 'period'];
const DEFINITION_STARTS = new Set(DEFINITION_WORDS.map(literal));
const NAMES = [PplParser.IDENTIFIER, PplParser.QUOTEDIDENTIFIER, PplParser.DELIMITEDIDENTIFIER];
const CONDITION_STARTS = [
  ...['not', '(', 'true', 'false', 'Interval'].map(literal),
  UNDECIDED,
  PplParser.NUMBER,
  ...NAMES,
];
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
  const newStatement = drop([Token.EOF]) && (drop(STATEMENT_WORDS), drop(ROUTE_STARTS), drop([UNDECIDED, COVERS]), true);
  // In alphabetical order, so that the message does not depend on how the generator numbers its tokens.
  parts.push(...[...types].map((type) => PplParser.literalNames[type] ?? 'something else').sort());
  if (newStatement) parts.push('a new statement');

  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} or ${parts.at(-1)}` : (parts[0] ?? 'something else');
}

export const lex = (text: string, listener?: BaseErrorListener): Token[] => {
  const lexer = new PplLexer(CharStream.fromString(text));
  lexer.removeErrorListeners();
  if (listener !== undefined) lexer.addErrorListener(listener);
  return lexer.getAllTokens().filter((token) => token.channel === Token.DEFAULT_CHANNEL);
};

/** A correct header, put before each statement so that the statement can be parsed on its own as a program. */
const HEADER = lex('ppl 2 library X');

/** `stray` marks a closing brace that closes nothing. */
export type Problem = { at: Position; end: Position; message: string; code?: PplCode; stray?: boolean; related?: { start: Position; end: Position }; /** About the definitions section itself, so inside no statement. */ noRule?: boolean };
/**
 * Where a piece broke: at its end, at a place where a name fits (a condition can begin with one), and directly
 * after its first word. Together they tell a statement word that was written as a name from two broken statements.
 */
type Break = { atEnd: boolean; wantsName: boolean; afterFirstWord: boolean };
const wordOfLanguage = (token: Token): string => `${show(token)} is a word of the language, so it cannot be a name unless it is in double quotes.`;

/**
 * Parses one statement, or the header or a whole program when `header` is true. Gives the parse, or its first
 * syntax error. `following` is the first token of the next statement. `inPart` says the file is a part of a plan.
 */
function parsePiece(tokens: readonly Token[], header: boolean, following?: Token, inPart = false): ProgramContext | (Problem & Break) {
  const broke: Break = { atEnd: false, wantsName: false, afterFirstWord: false };
  const result = readPiece(tokens, header, following, broke, inPart);
  return 'at' in result ? { ...result, ...broke } : result;
}

function readPiece(tokens: readonly Token[], header: boolean, following: Token | undefined, broke: Break, inPart: boolean): ProgramContext | Problem {
  const all = header ? [...tokens] : [...HEADER, ...tokens];
  const parser = new PplParser(new CommonTokenStream(new ListTokenSource(all)));
  parser.removeErrorListeners();
  parser.errorHandler = new BailErrorStrategy();
  let error: RecognitionException;
  try {
    return parser.program();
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

  const expected = error.getExpectedTokens()?.toArray() ?? [];
  const expects = (word: string): boolean => expected.includes(literal(word));
  const within = index - (all.length - tokens.length);
  Object.assign(broke, { atEnd, wantsName: expected.includes(PplParser.IDENTIFIER), afterFirstWord: within === 1 });
  const written = offending.text ?? '';
  const next = all[index + 1]?.text;
  // The loops of the grammar leave only their closing word in `expected`, so where the error is comes from the
  // piece: its first word, and whether a brace has been opened.
  const opens = tokens[0]?.text ?? '';
  const inNode = ROUTE_WORDS.has(tokens[0]?.type ?? -1) && all.slice(0, index).some((token) => token.type === OPEN_BRACE);

  // Forms of the longer care-plan design that are not built yet. The author is told so, at the word.
  const later =
    written === 'restate' && inNode
      ? "'restate' is not available yet. Until it is, give the two facts two names."
      : (written === 'all' || written === 'any') && next === 'of' && expects('one')
        ? `'${written} of' is not available yet. A choice is written 'one of'; for options that do not exclude each other, write steps.`
        : written === 'again' && next === 'when' && opens === 'recommendation'
          ? "'again when' is not available yet. A recommendation cannot say when it is due again."
          : null;
  if (later !== null) return { at, end, message: later, code: 'NOT_AVAILABLE_YET' };
  // Medications and the allergy check are designed but not built. Each is named where it is written.
  if (written === 'allergy' && offending === tokens[0]) {
    return { at, end, message: "'allergy' is not available yet. It comes with medication actions, which are not built.", code: 'NOT_AVAILABLE_YET' };
  }
  const kind = written === 'lab' && next === 'test' ? 'lab test' : ['medication', 'imaging', 'procedure'].includes(written) ? written : null;
  if (kind !== null && previous?.text === 'action') {
    const last = kind === 'lab test' ? all[index + 1]! : offending;
    return { at, end: endOf(last), message: `The action kind '${kind}' is not available yet. The only action kind today is 'education'.`, code: 'NOT_AVAILABLE_YET' };
  }

  // A word of the routes in the wrong place: say where it belongs. A root inside a root is reported at that
  // `root`: by the parser inside a group of roots, and here when the statement was cut there with a brace open.
  const rootInside =
    "This root begins inside the braces of another root, step or option. If a closing '}' is missing before it, add it. A root belongs at the top level of the program; inside a root, step or option, write 'step'.";
  if (written === 'root' && inNode) return { at, end, message: rootInside };
  const open = tokens.filter((token) => token.type === OPEN_BRACE).length - tokens.filter((token) => token.type === CLOSE_BRACE).length;
  if (atEnd && open > 0 && following?.text === 'root' && ROUTE_WORDS.has(tokens[0]?.type ?? -1)) {
    return { at: startOf(following), end: endOf(following), message: rootInside };
  }
  // Where a name fits, the word is reported below as a word of the language.
  // Where an opening brace is missing, that is the mistake, and the generic message below names it.
  if (!atEnd && NODE_WORDS.includes(offending.type) && !expected.includes(PplParser.IDENTIFIER) && !expected.includes(OPEN_BRACE)) {
    const message =
      written === 'option' ? "An option belongs inside a choice: choice \"Name\" one of { option … }." : `'${written}' belongs inside a root, a step or an option, between its braces.`;
    return { at, end, message };
  }

  // A plan in several files (R-FILE-1, R-FILE-2, R-FILE-10).
  if ((opens === 'parts' || opens === 'include') && (written === 'nonclinical' || written === 'rationale')) {
    if (inPart) return { at, end, message: belongsInMainFile(written === 'rationale' ? "The plan's 'rationale'" : "'nonclinical'") };
    return { at, end, message: `'${written}' stands directly after the 'library' line, before 'parts' and 'include'. Move it there.` };
  }
  if (header && inPart && written === 'version') {
    return { at, end, message: "A part has no version of its own. It has the version of its plan, which stands in the main file." };
  }
  // ponytail: looks only at the word before the name, so a clause word that is also in the list would match; none is.
  if (written === '.' && isName(previous) && (BEFORE_NEW_NAME.has(all[index - 2]?.type ?? -1) || (within === 2 && opens === 'undecided') || (within === 3 && opens === 'only'))) {
    return { at, end, message: `This is where a name is given, so no short name can stand before it. A short name and a dot, as in Obstetrics."At term", are for using a name of a shared file.` };
  }

  // A start of a period with a part left out. `starts "E"` would otherwise read "E" as the field that gives a length.
  const beforeThat = all[index - 2]?.text;
  if (opens === 'period' && ((previous?.text === 'starts' && ['before', 'after'].includes(written)) || (beforeThat === 'starts' && isName(previous)))) {
    return { at, end, message: "A 'starts' line has one of three forms: starts on \"Event\", starts 2 weeks before \"Event\" (or after), or starts <field> before \"Event\", with a field of its record that holds the length." };
  }

  // Rejected CQL is named, with its reason from the ledger (R-CQL-2).
  const place = { startsCondition: expected.includes(literal('not')), opens };
  // A word of CQL or of PPL where only a name fits (R-LANG-12).
  if (!atEnd && (!place.startsCondition || NEW_WORDS.has(written)) && expected.includes(PplParser.IDENTIFIER) && /^[A-Za-z_]/.test(offending.text ?? '') && !['function', 'fluent'].includes(offending.text!)) {
    return { at, end, message: wordOfLanguage(offending) };
  }
  const refused = atEnd ? null : refusedAt(all, index, place);
  if (refused !== null) {
    const target = all[refused.at]!;
    return { at: startOf(target), end: endOf(target), ...refusal(refused.row, refused.what) };
  }

  const where = previous !== undefined ? ` after ${show(previous)}` : header ? ' at the start of the file' : '';
  const found = !atEnd ? `found ${show(offending)}` : header ? 'the header ends here' : 'the statement ends here';
  // A closing brace is stray when every brace opened before it in this piece is already closed.
  const balance = all.slice(0, index).reduce((n, token) => n + (token.type === OPEN_BRACE ? 1 : token.type === CLOSE_BRACE ? -1 : 0), 0);
  return { at, end, message: `Expected ${describe(expected)}${where}, but ${found}.`, stray: offending.type === CLOSE_BRACE && balance <= 0 };
}

export interface FileHeader {
  /** A dotted name is kept as written. */
  readonly library: TextNode;
  /** Null in a part, and in a library that gives none or one that cannot be read. */
  readonly version: string | null;
  /** The name of the part, or null in a file that begins with `library`. */
  readonly part: TextNode | null;
}

/**
 * The first lines of a file: the library it is or is a part of, and in a part its name. Nothing after the header is read
 * but one token, so a file that is no part of a plan costs little.
 *
 * Null when the header is not sound as it stands. Then `parseProgram` has an error for the file. So a file is never
 * taken for a part of another plan because something in its library's name could not be read: a hidden character, a
 * letter that needs quotes, or a dash as in `of UTI-X`.
 */
export function readHeader(sourceText: string, fileName: string): FileHeader | null {
  let sound = true;
  const lexer = new PplLexer(CharStream.fromString(sourceText.replace(/^\uFEFF/u, '')));
  lexer.removeErrorListeners();
  lexer.addErrorListener(
    new (class extends BaseErrorListener {
      override syntaxError(): void {
        sound = false;
      }
    })(),
  );
  const tokens: Token[] = [];
  const next = (): Token => {
    let token = lexer.nextToken();
    while (token.channel !== Token.DEFAULT_CHANNEL) token = lexer.nextToken();
    if (token.type !== Token.EOF) tokens.push(token);
    return token;
  };
  const text = (token: Token): TextNode => {
    if ([...token.text!].some(isInvisible)) sound = false;
    return decodeText(token, fileName, () => void (sound = false));
  };
  if (next().type !== PPL || next().text !== SUPPORTED_LANGUAGE_VERSION) return null;
  const name = (token: Token): TextNode | null => (isName(token) ? text(token) : null);
  const word = next().text;
  const part = word === 'part' ? name(next()) : null;
  if (word === 'part' ? part === null || next().text !== 'of' : word !== 'library') return null;
  const library: TextNode[] = [];
  do {
    const found = name(next());
    if (found === null) return null;
    library.push(found);
  } while (next().text === '.');
  let version: string | null = null;
  if (word === 'library' && tokens.at(-1)!.text === 'version') {
    // A version that cannot be read makes the file one without a version. The plan may not include it at all.
    const before = sound;
    const given = next();
    if (given.type === PplParser.STRING) version = text(given).value;
    if (version === null || (before && !sound)) {
      if (given.type !== Token.EOF) tokens.pop();
      [version, sound] = [null, before];
    }
  }
  // In a part the last token read is the first after the name. The grammar says whether it may stand there.
  const header = parsePiece(tokens, true);
  return sound && !('at' in header && !header.atEnd) ? { library: { span: { ...library[0]!.span, end: library.at(-1)!.span.end }, value: library.map(({ value }) => value).join('.') }, version, part } : null;
}

/** The first word of each statement that a shared file may not hold. The table in shareable.ts decides which those are. */
const PLAN_WORDS: readonly string[] = Object.entries(NOT_SHAREABLE).flatMap(([kind, instead]) => (instead === null ? [] : [kind.split(' ')[0]!]));
const ANY_PLAN_WORD = new RegExp(`\\b(${PLAN_WORDS.join('|')})\\b`, 'u');

/** `covers` and `only` also stand inside statements that may be shared. They are told apart as `parseProgram` does it. */
const beginsPlanStatement = (token: Token, next: Token | undefined): boolean =>
  PLAN_WORDS.includes(token.text!) && (token.type !== COVERS || next?.type === PplParser.STRING) && (token.text !== 'only' || next?.text === 'one');

/**
 * Whether a file holds a statement that only a plan may have, such as a recommendation or a finding. An exclusion
 * stands in one of these. The file is not parsed, and it may be wrong in any way: when its quotes cannot be trusted, or
 * it is too large to be read, each of the words counts wherever it stands.
 */
export function holdsPlanStatement(sourceText: string): boolean {
  if (!ANY_PLAN_WORD.test(sourceText)) return false;
  const scan = scanSource(sourceText, '');
  if (scan.diagnostics.length > 0 || scan.unclosed.length > 0) return true;
  const { tokens, badCharacters } = readTokens(sourceText, []);
  return badCharacters.length > 0 || tokens.some((token, i) => beginsPlanStatement(token, tokens[i + 1]));
}

const MAX_DIAGNOSTICS = 100;

/**
 * At most 100 diagnostics are listed one by one. The next one then says how many follow, so that a file of, say,
 * unclosed quotes cannot produce tens of thousands. The source checks cap their own in the same way.
 */
export function capped(diagnostics: readonly PplDiagnostic[]): readonly PplDiagnostic[] {
  if (diagnostics.length <= MAX_DIAGNOSTICS + 1) return diagnostics;
  const more = diagnostics.length - MAX_DIAGNOSTICS;
  const message = `This file has ${more} more problems, from here on. They are not listed one by one.`;
  // It stands where the 101st problem is, and is not that problem: no code, rule or related place of its own.
  return [...diagnostics.slice(0, MAX_DIAGNOSTICS), { code: 'SYNTAX_ERROR', severity: 'error', span: diagnostics[MAX_DIAGNOSTICS]!.span, rule: null, message }];
}

/**
 * The tokens of a source text that passed the source checks, for programs and case files alike (R-CASE-12). What
 * the scan found open is closed exactly where the scan stopped reading it, and reported in `found`.
 */
export function readTokens(sourceText: string, unclosed: readonly Unclosed[]): { tokens: Token[]; found: Problem[]; badCharacters: Problem[] } {
  // Close what the scan found open, exactly where the scan stopped reading it (R-LANG-15). The closing mark goes
  // at the end of a line, so no position before it moves.
  const parts: string[] = [];
  let copied = sourceText.charCodeAt(0) === 0xfeff ? 1 : 0;
  for (const { mark, offset, escaped } of unclosed) {
    parts.push(sourceText.slice(copied, offset), escaped ? '\\' : '', mark === '/*' ? '*/' : mark);
    copied = offset;
  }
  const text = parts.join('') + sourceText.slice(copied);

  const found: Problem[] = unclosed.map(({ mark, line, column }) => ({
    at: { line, column },
    end: { line, column: column + mark.length },
    message:
      mark === '/*'
        ? 'This comment is never closed. Close it with */.'
        : 'This text is not closed before the end of its line. Text and quoted names must stay on one line; write \\n for a line break.',
  }));

  const badCharacters: Problem[] = [];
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

  return { tokens, found, badCharacters };
}

/**
 * Reads a program and reports its syntax errors. It never throws on source text.
 *
 * `tree` is null when the source checks fail, when the `ppl` number is not supported, or when there is any syntax
 * error. Otherwise it holds the statement kinds built so far, and the diagnostics say which clauses are wrong.
 *
 * The text is cut into the header and the statements, at each word that can only begin a statement, and each
 * piece is parsed on its own. So one mistake gives one diagnostic, the next statement is always read normally,
 * and a statement that ends too early is reported at its own end (R-FIX-8).
 *
 * `shortNames` is for a part: the short names that its main file's includes give (R-FILE-2). Left out, a part is read
 * as if any name before a dot were one. `definitions` is where the definitions section begins, if there is one.
 */
export function parseProgram(
  sourceText: string,
  fileName: string,
  shortNames?: ShortNames,
): { readonly tree: ProgramNode | null; readonly diagnostics: readonly PplDiagnostic[]; readonly definitions?: Span } {
  const scan = scanSource(sourceText, fileName);
  if (scan.diagnostics.length > 0) return { tree: null, diagnostics: scan.diagnostics };

  const { tokens: all, found, badCharacters } = readTokens(sourceText, scan.unclosed);

  // A number this compiler does not read: report that, and read nothing else (R-LANG-14).
  const [ppl, number] = all;
  if (ppl?.type === PPL && number?.type === PplParser.NUMBER && number.text !== SUPPORTED_LANGUAGE_VERSION) {
    const message = `This compiler reads PPL version ${SUPPORTED_LANGUAGE_VERSION}, not ${number.text}. Nothing else in the file was read.`;
    const span = { file: fileName, start: startOf(number), end: endOf(number) };
    return { tree: null, diagnostics: [{ code: 'UNSUPPORTED_LANGUAGE_VERSION', severity: 'error', span, rule: null, message }] };
  }

  if (all.length === 0 && found.length === 0 && badCharacters.length === 0) {
    found.push({
      at: { line: 1, column: 1 },
      end: { line: 1, column: 1 },
      message: "The file is empty. A program starts with 'ppl' and the language version.",
    });
  }

  // The definitions section (R-DEF-1): `definitions {` and its closing brace are taken out before the text is cut,
  // so each statement in it is read on its own like any other, and one broken definition hides nothing after it.
  // What is reported here is the section itself: a second one, an empty one, one that is never closed. Whether a
  // statement stands on the right side of the braces is reported with its piece, below.
  const sections: { word: Token; from: number; to: number }[] = [];
  const outside = new Set<Token>();
  let neverClosed = false;
  for (let i = 0; i < all.length; i += 1) {
    const [word, brace] = [all[i]!, all[i + 1]];
    if (word.type !== DEFINITIONS) continue;
    if (brace?.type !== OPEN_BRACE) {
      // The word alone at the start of a line is the section without its brace. Anywhere else it is a name that
      // needs quotes, and the statement it is in says so.
      if (i > 0 && all[i - 1]!.line < word.line && brace?.type !== COLON) {
        outside.add(word);
        found.push({ noRule: true, at: startOf(word), end: endOf(word), message: "Expected '{' after 'definitions'. The section is written definitions { … }." });
      }
      continue;
    }
    let open = 0;
    let close = -1;
    for (let j = i + 1; j < all.length && close < 0; j += 1) {
      if (all[j]!.type === OPEN_BRACE) open += 1;
      else if (all[j]!.type === CLOSE_BRACE && (open -= 1) === 0) close = j;
    }
    outside.add(word).add(brace);
    const first = sections[0]?.word;
    if (first !== undefined) {
      found.push({ noRule: true,
        at: startOf(word),
        end: endOf(word),
        code: 'REPEATED_CLAUSE',
        message: `A program has one definitions section, and this is a second. The first is on line ${first.line}. Move what is here into it.`,
        related: { start: startOf(first), end: endOf(first) },
      });
    }
    if (close < 0) {
      neverClosed = true;
      found.push({ noRule: true, at: startOf(brace), end: endOf(brace), message: "This definitions section is never closed. Close it with '}' after its last definition." });
      i += 1;
      continue;
    }
    if (close === i + 2) {
      found.push({ noRule: true, at: startOf(word), end: endOf(all[close]!), message: "This definitions section is empty. A program that defines nothing leaves the section out." });
    }
    outside.add(all[close]!);
    sections.push({ word, from: i + 1, to: close });
    // The search goes on inside the section, so that a section written inside it is reported as a second one.
  }
  const definitions = sections[0] && { definitions: spanBetween(fileName, sections[0].word, sections[0].word) };
  const place = new Map(all.map((token, i) => [token, i]));
  const tokens = all.filter((token) => !outside.has(token));
  /** A statement on the wrong side of the section's braces, by its first word. Null while a section is open to the end. */
  const misplaced = (piece: readonly Token[]): Problem | null => {
    const word = piece[0];
    if (word === undefined || neverClosed) return null;
    const at = place.get(word)!;
    const inside = sections.some((section) => section.from < at && at < section.to);
    const defines = DEFINITION_STARTS.has(word.type);
    if (defines === inside) return null;
    const holds = `${DEFINITION_WORDS.slice(0, -1).join(', ')} and ${DEFINITION_WORDS.at(-1)}`;
    const top = word.type === PARTS || word.type === INCLUDE;
    const message = top
      ? `'${word.text}' does not belong in the definitions section. It stands at the top of the file, before every other statement. Move it there.`
      : defines
      ? `${word.text === 'expansion' ? 'An' : 'A'} ${word.text} belongs in the definitions section. Move it into definitions { … }, the one place for every ${holds}.`
      : `${show(word)} does not belong in the definitions section, which holds only ${holds}. Move this statement out of its braces.`;
    return { at: startOf(word), end: endOf(word), message };
  };

  // pieces[0] is the header; every other piece is one statement.
  // The routes have braces, so cutting follows them. Inside the braces of a piece that began with a word of the
  // routes, those words do not begin a statement. Two things still do, so that one mistake stays one diagnostic
  // and what follows is read: an earlier statement word, and `root` inside a root, which is never right and
  // most often means a closing brace is missing. `carried` counts the braces such a cut leaves open. Their
  // closing braces, and what else is written before them once the inner root is closed, belong to the
  // statement that already has its diagnostic, and go to no piece.
  // A word of the routes begins something only before a name ('stop' before 'when'), so `step 1 day` or a
  // bare name `step` is left to the statement it is in.
  const pieces: Token[][] = [[]];
  let depth = 0;
  let carried = 0;
  let inRoutes = false;
  let skipping = false;
  let opener: Token | undefined;
  // Groups that begin inside braces a broken statement left open. Each is what those braces hold, like a step
  // there, so what is wrong in it as a group of roots is the rest of that statement's mistake.
  const groupsInside = new Set<Token[]>();
  const begin = (token: Token, routes: boolean): void => {
    pieces.push([]);
    if (token.text === 'group' && carried + depth > 0) groupsInside.add(pieces.at(-1)!);
    carried += depth;
    depth = 0;
    inRoutes = routes;
    skipping = false;
    opener = token;
  };
  tokens.forEach((token, i) => {
    const nested = inRoutes && depth > 0;
    const routeWord = ROUTE_WORDS.has(token.type) && (token.text === 'stop' ? tokens[i + 1]?.text === 'when' : isName(tokens[i + 1]));
    const startsStatement =
      STATEMENT_STARTS.has(token.type) ||
      ((token.type === PARTS || token.type === INCLUDE) && (isName(tokens[i + 1]) || tokens[i + 1]?.type === PplParser.STRING)) ||
      (token.type === UNDECIDED && isName(tokens[i + 1]) && tokens[i + 2]?.type === COLON) ||
      // The same with a short name before the new name, which is a mistake that is then named where it is.
      (token.type === UNDECIDED && isName(tokens[i + 1]) && tokens[i + 2]?.text === '.' && isName(tokens[i + 3]) && tokens[i + 4]?.type === COLON) ||
      (token.type === COVERS && tokens[i + 1]?.type === PplParser.STRING) ||
      // `only one` begins a statement (P1.8b); `only when` continues a `use` clause.
      (token.text === 'only' && tokens[i + 1]?.text === 'one') ||
      // `allergy "Name"` is a statement that is not built yet; it is cut off so that it can be named.
      (token.text === 'allergy' && isName(tokens[i + 1])) ||
      // CQL statements PPL leaves out are cut off too, so that each is named and the statement before it is read.
      startsCqlStatement(token, tokens[i + 1], tokens[i + 2]);
    if (startsStatement) {
      begin(token, false);
    } else if (routeWord && ROUTE_STARTS.includes(token.type)) {
      // A group of roots may hold roots; nothing else may.
      if (!nested || (token.text === 'root' && opener?.text !== 'group')) begin(token, token.text !== 'sequence');
    } else if (routeWord && !nested) {
      if (carried > 0) skipping = true;
      else begin(token, true);
    }

    if (token.type === OPEN_BRACE && skipping) carried += 1;
    else if (token.type === OPEN_BRACE) depth += 1;
    else if (token.type === CLOSE_BRACE && depth > 0) {
      depth -= 1;
      if (depth === 0 && inRoutes && carried > 0) skipping = true;
      pieces.at(-1)!.push(token);
      return;
    } else if (token.type === CLOSE_BRACE && carried > 0) {
      carried -= 1;
      if (carried === 0) skipping = false;
      return;
    }
    if (!skipping) pieces.at(-1)!.push(token);
  });

  // One diagnostic for each piece: its first bad character or its first syntax error, whichever comes first.
  // A step, choice, option, stop or recommend that begins a piece is outside every root, which is an error. Right
  // after a piece that is itself broken, it is the rest of that same mistake, most often a missing opening
  // brace, so it is not reported again. For the same reason a closing brace with nothing to close is not
  // reported once a piece of the routes is broken: the brace that was to open it is the one already reported.
  // ponytail: this can hide a second, unrelated stray brace until the first mistake is fixed.
  const results = pieces.map((piece, i) => parsePiece(piece, i === 0, pieces[i + 1]?.[0], all[2]?.text === 'part'));
  // A statement word written where a name belongs, such as `define "D": event`, was cut off as a new statement.
  // The piece before it then ends where a name fits, and the piece it begins has no name after its first word.
  // The two are one statement with one mistake: the word, which must be in double quotes to be a name.
  // Only a statement word can begin a piece with no name after it; every other cut needs the name to be there.
  for (let i = 0; i + 1 < pieces.length; i += 1) {
    const [here, next] = [results[i]!, results[i + 1]!];
    const word = pieces[i + 1]![0]!;
    if (!('at' in here && here.atEnd && here.wantsName && 'at' in next && next.afterFirstWord)) continue;
    pieces.splice(i + 1, 1);
    results.splice(i, 2, { at: startOf(word), end: endOf(word), message: wordOfLanguage(word), atEnd: false, wantsName: true, afterFirstWord: false });
  }

  let previousBroken = false;
  let routesBroken = false;
  let nextBad = 0;
  pieces.forEach((piece, i) => {
    if (i === 0 && tokens.length === 0) return;
    const nextStart = pieces[i + 1]?.[0];
    let first: (typeof found)[number] | null = null;
    while (nextBad < badCharacters.length && (nextStart === undefined || before(badCharacters[nextBad]!.at, startOf(nextStart)))) {
      first ??= badCharacters[nextBad]!;
      nextBad += 1;
    }
    const error = results[i]!;
    const broken = 'at' in error;
    const sameMistake =
      broken && ((previousBroken && NODE_WORDS.includes(piece[0]?.type ?? -1)) || (routesBroken && error.stray === true) || groupsInside.has(piece));
    previousBroken = broken;
    routesBroken ||= broken && ROUTE_WORDS.has(piece[0]?.type ?? -1);
    if (broken && !sameMistake && (first === null || before(error.at, first.at))) first = error;
    // A definition outside the section is reported at its first word, whatever else is wrong in it. Another
    // statement inside the section is reported as misplaced once it is otherwise sound.
    const wrongSide = i > 0 ? misplaced(piece) : null;
    if (wrongSide !== null && (first === null || DEFINITION_STARTS.has(piece[0]!.type))) first = wrongSide;
    if (first !== null) found.push(first);
  });

  // Every piece is sound, so the whole is: parse it once more in one go for the tree.
  const whole = found.length === 0 ? parsePiece(all, true) : null;
  if (whole !== null && 'at' in whole) found.push(whole);
  if (whole !== null && !('at' in whole)) {
    const built = buildTree(whole, fileName, shortNames);
    const order = (a: PplDiagnostic, b: PplDiagnostic) => (before(a.span.start, b.span.start) ? -1 : before(b.span.start, a.span.start) ? 1 : 0);
    return { tree: built.tree, diagnostics: capped([...built.diagnostics].sort(order)), ...definitions };
  }

  found.sort((a, b) => (before(a.at, b.at) ? -1 : before(b.at, a.at) ? 1 : 0));

  // The enclosing declaration of a position: the name after the statement word of the last statement that starts
  // at or before it.
  // ponytail: the name is the raw text between its quotes, escapes not decoded; P1.4's tree has the decoded name.
  let piece = 0;
  const diagnostics = found.map(({ at, end, message, code, related, noRule }): PplDiagnostic => {
    while (piece + 1 < pieces.length && !before(at, startOf(pieces[piece + 1]![0]!))) piece += 1;
    // `only one "Name"` has two words before its name.
    const opens = pieces[piece]![0]?.text;
    // `parts` and `include` are not declarations, so what follows them is no rule's name.
    const name = piece > 0 && opens !== 'parts' && opens !== 'include' ? pieces[piece]![pieces[piece]![0]!.text === 'only' ? 2 : 1] : undefined;
    const rule = noRule === true || !isName(name) ? null : name!.type === PplParser.IDENTIFIER ? name!.text! : name!.text!.slice(1, -1);
    return { code: code ?? 'SYNTAX_ERROR', severity: 'error', span: { file: fileName, start: at, end }, rule, message, ...(related === undefined ? {} : { related: { file: fileName, ...related } }) };
  });

  return { tree: null, diagnostics: capped(diagnostics), ...definitions };
}
