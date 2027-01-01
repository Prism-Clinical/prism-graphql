import type { Token } from 'antlr4ng';
import { lengthWord } from '../time';
import { PplParser } from './grammar/generated/PplParser';

/**
 * The CQL ledger: what PPL does with each CQL feature, and why. It follows section 6.2 of the text foundation
 * design and section 9 of the clinical vocabulary design, which replaces the "Reserve" row of 6.2.
 *
 * A feature outside the adopted subset is refused by name, with its reason, and is never given another meaning
 * (R-CQL-2). `code` is what a program gets for the feature, or for the part of it that is not adopted; it is null
 * when nothing is refused.
 */
export interface LedgerRow {
  readonly feature: string;
  readonly decision: 'adopt' | 'adopt in part' | 'reject' | 'leave out' | 'reserve' | 'no meaning';
  readonly reason: string;
  readonly code: 'CQL_NOT_SUPPORTED' | 'CQL_RESERVED' | null;
  /** What to write instead, when there is something. */
  readonly instead?: string;
}

export const CQL_LEDGER = {
  // ---- Text foundation design, 6.2 ----
  definitions: {
    feature: "'library', 'codesystem', 'valueset', quoted names, comments",
    decision: 'adopt',
    reason: 'PPL has the same need.',
    code: null,
  },
  define: { feature: "'define'", decision: 'adopt', reason: 'It is a named rule.', code: null },
  logic: {
    feature: "'and', 'or', 'not', parentheses, 'true', 'false'",
    decision: 'adopt',
    reason: 'They give the three-valued results PPL needs.',
    code: null,
  },
  equality: {
    feature: "'='",
    decision: 'adopt in part',
    reason: "'=' is adopted only between a record's choice field and one of its listed values. Other comparisons have no supported type yet.",
    code: 'CQL_NOT_SUPPORTED',
  },
  exists: { feature: "'exists'", decision: 'reject', reason: 'It turns an empty chart into "no".', code: 'CQL_NOT_SUPPORTED' },
  unknownTest: {
    feature: "'is null', 'is true', 'is false', 'Coalesce' and other defaults for unknown",
    decision: 'reject',
    reason: 'It turns unknown into an answer.',
    code: 'CQL_NOT_SUPPORTED',
    instead: "To ask whether a fact is known, write a 'known' rule.",
  },
  null: { feature: "'null'", decision: 'reject', reason: 'Unknown must have a reason.', code: 'CQL_NOT_SUPPORTED' },
  retrieve: {
    feature: 'Retrieve [Type: "Codes"] and queries',
    decision: 'reject',
    reason: 'It returns a list, which cannot tell "not recorded" from "recorded as no".',
    code: 'CQL_NOT_SUPPORTED',
    instead: "Write an 'evidence' statement.",
  },
  commentTags: { feature: 'Tags in comments', decision: 'no meaning', reason: 'A comment must never change behavior.', code: null },
  leftOut: {
    feature: "'if', 'case', 'xor', 'implies', functions, 'parameter', 'context', 'using', 'concept' and 'code' definitions",
    decision: 'leave out',
    reason: 'There is no current need for it.',
    code: 'CQL_NOT_SUPPORTED',
  },
  // ---- Shared files design, card P6.26 ----
  include: {
    feature: "'include … version … called …'",
    decision: 'adopt in part',
    reason: 'A plan names a shared file with it. PPL requires the version, which CQL lets an author leave out.',
    code: null,
  },
  // ---- Named timeframes design, card P6.7n ----
  periodWords: {
    feature: "'starts', 'ends', 'during', 'before' and 'after' as words of a clause",
    decision: 'adopt in part',
    reason:
      "PPL uses them in clauses of its own, as it uses 'within' in 'current within': in a 'period', in 'during', in 'counts from' and in a 'sequence'. As an operator between two facts each is one of the other interval operators, which are reserved.",
    code: null,
  },
  // ---- Clinical vocabulary design, section 9 ----
  timeQuantity: {
    feature: "Quantity with 'days', 'weeks', 'hours' or 'minutes'",
    decision: 'adopt in part',
    reason: 'A quantity is adopted only inside a limit or a time clause, and only in days, weeks, hours, minutes or a unit in single quotes.',
    code: 'CQL_RESERVED',
  },
  ucumQuantity: {
    feature: 'Quantity with a UCUM unit',
    decision: 'adopt',
    reason: 'Doses need it. The compiler checks the unit against the reading.',
    code: null,
  },
  inequality: {
    feature: "'<', '<=', '>', '>='",
    decision: 'adopt in part',
    reason: "A comparison is adopted only between a reading's .quantity or an event's .elapsed, on the left, and a quantity.",
    code: 'CQL_RESERVED',
  },
  interval: {
    feature: "'Interval[a, b]' and 'in'",
    decision: 'adopt in part',
    reason: "An interval is adopted only after 'in' inside a limit, with two quantities as its ends.",
    code: 'CQL_RESERVED',
  },
  dateLiteral: {
    feature: 'Date literal @YYYY-MM-DD',
    decision: 'reserve',
    reason: 'A date is adopted in case files only.',
    code: 'CQL_RESERVED',
  },
  todayNow: {
    feature: "'Today()', 'Now()'",
    decision: 'leave out',
    reason: "The run date is CQL's Today() by definition, so no rule needs to ask for it.",
    code: 'CQL_NOT_SUPPORTED',
  },
  arithmetic: {
    feature: "'+', '-', '*', '/', 'difference in … between'",
    decision: 'reserve',
    reason: "The engine works out elapsed time and advancing readings from 'elapsed' and 'advances daily'; a rule does not compute them.",
    code: 'CQL_RESERVED',
  },
  bareNumber: {
    feature: 'A bare number compared with a quantity',
    decision: 'reject',
    reason: 'CQL gives unknown for it, without an error.',
    code: 'CQL_NOT_SUPPORTED',
    instead: 'Write the unit, such as 38 weeks.',
  },
  monthsYears: {
    feature: "'months', 'years'",
    decision: 'reject',
    reason: 'A month or a year has no fixed length, so a comparison with it misleads.',
    code: 'CQL_NOT_SUPPORTED',
    instead: 'Write days or weeks.',
  },
  ratio: { feature: 'Ratio a : b', decision: 'reserve', reason: 'No rule needs a ratio yet.', code: 'CQL_RESERVED' },
  otherQuantity: {
    feature: "'=' and 'between' on quantities, comparing two readings, Time literals, other interval operators, 'Count'",
    decision: 'reserve',
    reason: 'No rule needs it yet.',
    code: 'CQL_RESERVED',
  },
} as const satisfies Record<string, LedgerRow>;

export type LedgerRowName = keyof typeof CQL_LEDGER;

/** The diagnostic for a use of a refused feature. `what` names what the author wrote. */
export function refusal(row: LedgerRowName, what: string): { code: 'CQL_NOT_SUPPORTED' | 'CQL_RESERVED'; message: string } {
  const { code, reason, instead }: LedgerRow = CQL_LEDGER[row];
  if (code === null) throw new Error(`The ledger adopts '${row}', so nothing refuses it.`);
  const verdict = code === 'CQL_RESERVED' ? 'is reserved in PPL for a later version' : 'is not supported in PPL';
  return { code, message: `${what} ${verdict}. ${reason}${instead === undefined ? '' : ` ${instead}`}` };
}

const UNKNOWN_FUNCTIONS = new Set(['Coalesce', 'IfNull', 'IsNull', 'IsTrue', 'IsFalse']);
const QUERY_WORDS = new Set(['where', 'return', 'sort', 'let', 'with', 'without', 'such that', 'aggregate']);
const LEFT_OUT_WORDS = new Set(['if', 'case', 'xor', 'implies']);
/** CQL statements PPL leaves out. `concept` is one too, but only before a name and a colon (R-LANG-1). */
const CQL_STATEMENT_WORDS: ReadonlySet<string> = new Set(['using', 'parameter', 'context', 'code', 'concept']);
/**
 * Whether a CQL statement that PPL leaves out begins at `token`: one of its words before a name, and for `code`
 * and `concept` before a name and a colon. Anywhere else the word is only a word of the language, such as a
 * field written `code`, and `concept in` is a clause of PPL.
 */
export const startsCqlStatement = (token: Token | undefined, next: Token | undefined, afterNext: Token | undefined): boolean =>
  CQL_STATEMENT_WORDS.has(token?.text ?? '') && next !== undefined && NAMES.includes(next.type) && (!['code', 'concept'].includes(token!.text!) || afterNext?.text === ':');
const ARITHMETIC = new Set(['+', '-', '*', '/', '^', 'div', 'mod']);
const EQUALITY = new Set(['=', '!=', '~', '!~']);
const INTERVAL_OPERATORS = new Set(['overlaps', 'includes', 'included in', 'during', 'meets', 'starts', 'ends', 'contains']);
const PERIOD_WORDS = new Set(['during', 'starts', 'ends']);
/** What can stand directly before an operand of a condition. */
const BEFORE_OPERAND = new Set([':', 'when', 'and', 'or', 'not', '(', ',', '[', 'requires', 'in', '<', '<=', '>', '>=']);
/** The first words of the statements that hold conditions, and what stands directly before a fact in one. */
const HOLDS_CONDITIONS = new Set(['define', 'applicability', 'finding', 'recommendation', 'root', 'group']);
const BEFORE_FACT = new Set([':', 'when', 'and', 'or', 'not', '(']);
const NAMES: readonly number[] = [PplParser.IDENTIFIER, PplParser.QUOTEDIDENTIFIER, PplParser.DELIMITEDIDENTIFIER];

/**
 * Names the rejected CQL form that the token at `index` belongs to, when the parser could not accept that token.
 * `at` is the token the diagnostic points to. Null when the token is not a rejected form the ledger knows, and
 * the caller reports an ordinary syntax error.
 *
 * `startsCondition` says a condition could have begun at the token. It keeps a PPL word that is merely misplaced,
 * such as `from` in an expansion, from being called CQL. `opens` is the first word of the statement.
 */
export function refusedAt(
  tokens: readonly Token[],
  index: number,
  place: { readonly startsCondition: boolean; readonly opens: string },
): { row: LedgerRowName; what: string; at: number } | null {
  const token = tokens[index];
  if (token === undefined) return null;
  const text = token.text ?? '';
  const previous = tokens[index - 1];
  const next = tokens[index + 1];
  const here = (row: LedgerRowName, what: string, at = index) => ({ row, what, at });
  const isName = (t: Token | undefined) => t !== undefined && NAMES.includes(t.type);
  const quantityEnds = (t: Token | undefined, before: Token | undefined) =>
    t !== undefined &&
    (t.type === PplParser.NUMBER ||
      lengthWord(t.text ?? '') !== null ||
      (t.type === PplParser.STRING && before?.type === PplParser.NUMBER) ||
      ((t.text === 'quantity' || t.text === 'elapsed') && before?.text === '.'));

  if (token.type === PplParser.DATE) return here('dateLiteral', `The date ${text}`);
  if (token.type === PplParser.DATETIME) return here('dateLiteral', `The date and time ${text}`);
  if (token.type === PplParser.TIME) return here('otherQuantity', `The time ${text}`);

  if (text === 'exists') return here('exists', "'exists'");
  if (text === 'null') return here('null', "'null'");
  if (text === 'is' && next !== undefined && ['null', 'true', 'false', 'not'].includes(next.text ?? '')) {
    const last = next.text === 'not' ? ` ${tokens[index + 2]?.text ?? ''}` : '';
    return here('unknownTest', `'is ${next.text}${last}'`.replace(/ '$/, "'"));
  }
  if (LEFT_OUT_WORDS.has(text)) return here('leftOut', `'${text}'`);
  if (startsCqlStatement(token, next, tokens[index + 2])) return here('leftOut', text === 'concept' ? "A CQL 'concept' definition" : `A CQL '${text}' statement`);
  if ((text === 'function' || text === 'fluent') && previous?.text === 'define') return here('leftOut', 'A function definition');

  if (text === '(' && isName(previous) && BEFORE_OPERAND.has(tokens[index - 2]?.text ?? '')) {
    const name = previous!.text ?? '';
    if (UNKNOWN_FUNCTIONS.has(name)) return here('unknownTest', `'${name}'`, index - 1);
    if (name === 'Count') return here('otherQuantity', "'Count'", index - 1);
    if (name === 'Today' || name === 'Now') return here('todayNow', `'${name}()'`, index - 1);
    return here('leftOut', `The function ${/^["`]/.test(name) ? name : `'${name}'`}`, index - 1);
  }

  if (text === '[' && place.startsCondition) return here('retrieve', "A retrieve, written with '['");
  if (text === 'from' && place.startsCondition) return here('retrieve', "A query, written with 'from'");
  // `review clinician with patient` is PPL's own; a `with` right after `review` is that clause with a word missing.
  if (QUERY_WORDS.has(text) && !(text === 'with' && previous?.text === 'review')) return here('retrieve', `A query, written with '${text}'`);

  if (EQUALITY.has(text)) {
    const onQuantities = quantityEnds(previous, tokens[index - 2]) || next?.type === PplParser.NUMBER;
    return onQuantities ? here('otherQuantity', `'${text}' on quantities`) : here('equality', `'${text}' here`);
  }
  if (text === ':' && next?.type === PplParser.NUMBER && quantityEnds(previous, tokens[index - 2])) return here('ratio', 'A ratio');
  if (ARITHMETIC.has(text)) return here('arithmetic', `Arithmetic with '${text}'`);
  if (text === 'difference' || text === 'duration') return here('arithmetic', `'${text} in … between'`);
  if (text === 'between' || text === 'properly') return here('otherQuantity', `'${text}'`);
  // A period has clauses with these words, so there one of them is only misplaced.
  // So is `during current` or `during earlier`, PPL's own clause, in a statement that does not take it.
  if (text === 'during' && (next?.text === 'current' || next?.text === 'earlier')) return null;
  if (INTERVAL_OPERATORS.has(text) && !(PERIOD_WORDS.has(text) && place.opens === 'period')) return here('otherQuantity', `The interval operator '${text}'`);

  // CQL's timing phrases between two facts, such as `"B" after "C"` or `"B" 2 days or more after "C"`. PPL uses
  // `after`, `before`, `within` and `same` in clauses of its own, so they are named only after a fact of a condition.
  // A fact is a name, a name with `.value` and the like, or a condition in parentheses. The parser's expected set
  // does not say that a condition could go on here, so the tokens before are looked at, and only in a statement
  // that holds conditions. A name after a comma is left out: PPL's own lists of names are written that way.
  const fact = previous?.text === '.' ? -1 : tokens[index - 2]?.text === '.' ? index - 3 : index - 1;
  // The short name of a shared file may stand before the name, as in `Obstetrics."B".value after "C"`.
  const starts = tokens[fact - 1]?.text === '.' ? fact - 2 : fact;
  const afterFact =
    HOLDS_CONDITIONS.has(place.opens) &&
    (previous?.text === ')' || (isName(tokens[starts]) && BEFORE_FACT.has(tokens[starts - 1]?.text ?? '')));
  if (afterFact) {
    if (text === 'after' || text === 'before') return here('otherQuantity', `The timing operator '${text}'`);
    if (text === 'within') return here('otherQuantity', "The timing operator 'within … of'");
    if (text === 'same') return here('otherQuantity', "The timing operator 'same … as'");
    if (token.type === PplParser.NUMBER && lengthWord(next?.text ?? '') !== null) {
      const words = [tokens[index + 2]?.text ?? '', tokens[index + 3]?.text ?? ''];
      const direction = (word: string): boolean => word === 'after' || word === 'before';
      const length = direction(words[0]!) ? 1 : (words[0] === 'or more' || words[0] === 'or less') && direction(words[1]!) ? 2 : 0;
      if (length > 0) return here('otherQuantity', `The timing operator '${[text, next!.text, ...words.slice(0, length)].join(' ')}'`);
    }
  }

  return null;
}
