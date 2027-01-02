import type { ParserRuleContext, TerminalNode, Token } from 'antlr4ng';
import {
  AndExpressionContext,
  BooleanLiteralContext,
  InequalityExpressionContext,
  IntervalSelectorTermContext,
  InvocationExpressionTermContext,
  InvocationTermContext,
  LiteralTermContext,
  MembershipExpressionContext,
  NotExpressionContext,
  OrExpressionContext,
  ParenthesizedTermContext,
  QuantityLiteralContext,
  TermExpressionContext,
  TermExpressionTermContext,
  UndecidedExpressionContext,
} from './grammar/generated/PplParser';
import type {
  ExpressionContext,
  IntervalSelectorContext,
  MemberInvocationContext,
  QualifiedMemberInvocationContext,
  QuantityContext,
  TermContext,
} from './grammar/generated/PplParser';
import { compareNumbers, readNumber } from '../number';
import { quote } from '../quote';
import { READING_LENGTH_WORDS, lengthWord } from '../time';
import { refusal } from './cql-ledger';
import type { LedgerRowName } from './cql-ledger';
import type { Span } from './span';
import { buildReference, decodeText, nameToken, sharedName, spanBetween } from './text';
import type { Report } from './text';
import type { ConditionNode, IntervalNode, LimitNode, NameRef, QuantityNode, TextNode, UnsupportedNode } from './tree';

/**
 * True when the first number, as written, is above the second. The number module compares them (P3.0b). A number
 * past its ceiling was refused where the quantity was read, so nothing more is said about it here.
 */
export function isAbove(a: string, b: string): boolean {
  const [x, y] = [readNumber(a), readNumber(b)];
  return x.state === 'exact' && y.state === 'exact' && compareNumbers(x.number, y.number) > 0;
}

/**
 * The ledger row that refuses a length word wherever a quantity stands: a month or a year, which has no fixed
 * length, and a second or a millisecond. Null for every other word.
 */
export function refusedLengthWord(word: string): 'monthsYears' | 'timeQuantity' | null {
  const row = lengthWord(word);
  if (row === null) return null;
  if (!row.fixed) return 'monthsYears';
  return row.word === 'second' || row.word === 'millisecond' ? 'timeQuantity' : null;
}

/**
 * A quantity as written: its number as exact text and its unit. Months and years are refused here, wherever the
 * quantity stands, and so are seconds and milliseconds (clinical vocabulary design, section 9). So is a number
 * with more than 20 digits before the point or more than 8 after it.
 */
export function buildQuantity(ctx: QuantityContext, file: string, report: Report): QuantityNode {
  const unit = ctx.unit();
  const quoted: TerminalNode | null = unit?.STRING() ?? null;
  const word = unit !== null && quoted === null ? unit.start!.text! : '';
  const unitSpan = unit === null ? null : spanBetween(file, unit.start!, unit.stop!);
  const row = refusedLengthWord(word);
  if (row !== null) {
    const { code, message } = refusal(row, `'${word}'`);
    report(code, unitSpan!, message);
  }
  // The ceiling of the number module, which is CQL's (owner, 2027-01-01): no record value can be more exact.
  const number = ctx.NUMBER().symbol;
  if (readNumber(number.text!).state !== 'exact') {
    // A number of any length can be written, so what the message quotes is cut short.
    const shown = [...number.text!].length > 40 ? `${[...number.text!].slice(0, 40).join('')}…` : number.text!;
    report('SYNTAX_ERROR', spanBetween(file, number, number), `A number in a care plan has at most 20 digits before the point and 8 after it. ${shown} has more.`);
  }
  return {
    kind: 'quantity',
    span: spanBetween(file, ctx.start!, ctx.stop!),
    value: number.text!,
    unit: unit === null ? null : { span: unitSpan!, value: quoted === null ? word : decodeText(quoted.symbol, file, report).value, quoted: quoted !== null },
  };
}

/** A length of a period: a whole number of days or weeks above zero (R-PREG-1, R-PREG-3, R-PREG-5). */
export function buildWholeLength(ctx: QuantityContext, file: string, report: Report, clause: string): QuantityNode {
  const quantity = buildQuantity(ctx, file, report);
  const { unit, value, span } = quantity;
  // Refused just above, at the word or at the number.
  if ((unit !== null && !unit.quoted && refusedLengthWord(unit.value) !== null) || readNumber(value).state !== 'exact') return quantity;
  if (unit === null || unit.quoted || !READING_LENGTH_WORDS.has(unit.value)) {
    report('SYNTAX_ERROR', span, `'${clause}' takes a length in days or weeks, such as 2 weeks.`);
  } else if (!/^0*[1-9][0-9]*$/.test(value)) {
    report('SYNTAX_ERROR', span, `'${clause}' takes a whole number above zero, and this is ${value}.`);
  } else if (!Number.isSafeInteger(Number(value) * 7)) {
    report('SYNTAX_ERROR', span, `The length ${value} is too large to be held exactly.`);
  }
  return quantity;
}

/** Every limit inside a condition, the condition itself included. No recursion. */
export function limitsIn(condition: ConditionNode): LimitNode[] {
  const found: LimitNode[] = [];
  const todo = [condition];
  for (let node = todo.pop(); node !== undefined; node = todo.pop()) {
    if (node.kind === 'limit') found.push(node);
    else if (node.kind === 'and' || node.kind === 'or') todo.push(...[...node.parts].reverse());
    else if (node.kind === 'not') todo.push(node.operand);
  }
  return found;
}

/** The short names this file's `include` lines give; 'any' in a part, whose main file holds those lines (R-FILE-2). */
export type ShortNames = ReadonlySet<string> | 'any';

/**
 * Builds the node of one condition. Problems go to `report`; the node is always returned.
 *
 * Only `not`, parentheses and the parts of `and` and `or` are built by calling this again, and the source checks
 * limit how deep those nest. A chain of one operator, however long, is unwound with a loop.
 *
 * `A."B"` is a name of a shared file when `shortNames` has `A`, and a name with a word after the dot otherwise.
 */
export function buildCondition(ctx: ExpressionContext, file: string, report: Report = () => undefined, shortNames: ShortNames = new Set()): ConditionNode {
  const spanOf = (node: ParserRuleContext): Span => spanBetween(file, node.start!, node.stop!);
  const text = (token: Token): TextNode => decodeText(token, file, report);

  const unsupported = (node: ParserRuleContext, message: string): UnsupportedNode => {
    report('SYNTAX_ERROR', spanOf(node), message);
    return { kind: 'unsupported', span: spanOf(node) };
  };

  /** A CQL form that parses but that PPL refuses, named from the ledger (R-CQL-2). */
  const refused = (span: Span, row: LedgerRowName, what: string): UnsupportedNode => {
    const { code, message } = refusal(row, what);
    report(code, span, message);
    return { kind: 'unsupported', span };
  };

  /** The term of an expression that is nothing but a term, such as a name, a literal or `( … )`. */
  const termOf = (e: ExpressionContext): TermContext | null => {
    const expressionTerm = e instanceof TermExpressionContext ? e.expressionTerm() : null;
    return expressionTerm instanceof TermExpressionTermContext ? expressionTerm.term() : null;
  };

  /** The expression inside any parentheses around `e`. */
  const inside = (e: ExpressionContext): ExpressionContext => {
    for (let term = termOf(e); term instanceof ParenthesizedTermContext; term = termOf(e)) e = term.expression();
    return e;
  };

  /**
   * The name that begins `e`, and the word after its last dot if there is one: `"Name"`, `"Name".value`,
   * `Obstetrics."Name"` or `Obstetrics."Name".value`. Null when `e` is anything else.
   */
  const named = (e: ExpressionContext): { name: NameRef; member: TextNode | null } | null => {
    let access = e instanceof TermExpressionContext ? e.expressionTerm() : null;
    const after: QualifiedMemberInvocationContext[] = [];
    while (access instanceof InvocationExpressionTermContext) {
      after.unshift(access.qualifiedInvocation() as QualifiedMemberInvocationContext);
      access = access.expressionTerm();
    }
    const base = access instanceof TermExpressionTermContext ? access.term() : null;
    if (!(base instanceof InvocationTermContext)) return null;
    const first = nameToken((base.invocation() as MemberInvocationContext).referentialIdentifier().identifier());
    // `value` and `elapsed` are words of the language after a dot, not names, so they never name a definition.
    const second = after[0]?.referentialIdentifier() ?? null;
    const shared =
      second !== null &&
      (shortNames === 'any' ? after.length > 1 || second.getText() !== 'quantity' : shortNames.has(decodeText(first, file, () => undefined).value));
    const words = shared ? after.slice(1) : after;
    if (words.length > 1) return null;
    const name = shared ? sharedName(text(first), text(nameToken(second.identifier()))) : text(first);
    return { name, member: words[0] === undefined ? null : afterDot(words[0]) };
  };

  /** The word after the dot. */
  const afterDot = (ctx: QualifiedMemberInvocationContext): TextNode => {
    const id = ctx.referentialIdentifier();
    return id !== null ? text(nameToken(id.identifier())) : { span: spanBetween(file, ctx.start!, ctx.start!), value: ctx.start!.text! };
  };

  /** A quantity literal, or null when `e` is anything else. */
  const quantity = (e: ExpressionContext): QuantityNode | null => {
    const term = termOf(e);
    const literal = term instanceof LiteralTermContext ? term.literal() : null;
    if (!(literal instanceof QuantityLiteralContext)) return null;
    return buildQuantity(literal.quantity(), file, report);
  };

  // A number or unit of any length is legal, so what a message quotes is cut short.
  const short = (text: string): string => ([...text].length > 40 ? `${[...text].slice(0, 40).join('')}…` : text);
  const written = (q: QuantityNode): string =>
    `${short(q.value)}${q.unit === null ? '' : q.unit.quoted ? ` ${quote(short(q.unit.value), "'")}` : ` ${q.unit.value}`}`;
  const needsUnit = (q: QuantityNode): void => {
    if (q.unit === null) refused(q.span, 'bareNumber', `The bare number ${short(q.value)}`);
  };

  const interval = (selector: IntervalSelectorContext): IntervalNode | UnsupportedNode => {
    const low = quantity(inside(selector.expression(0)!));
    const high = quantity(inside(selector.expression(1)!));
    if (low === null || high === null) {
      return refused(spanOf(selector), 'interval', 'This interval');
    }
    needsUnit(low);
    needsUnit(high);
    const span = spanOf(selector);
    if (low.unit !== null && high.unit !== null) {
      // week and weeks are one unit. Nothing is converted here, so 14 days against 2 weeks is the compiler's check.
      const unit = (q: QuantityNode) => (q.unit!.quoted ? q.unit!.value : q.unit!.value.replace(/s$/, ''));
      if (low.unit.quoted !== high.unit.quoted) {
        report('SYNTAX_ERROR', span, `The two ends of an interval need the same kind of unit. ${written(low)} and ${written(high)} do not have it.`);
      } else if (unit(low) === unit(high) && isAbove(low.value, high.value)) {
        report('SYNTAX_ERROR', span, `The low end of this interval, ${written(low)}, is above its high end, ${written(high)}.`);
      }
    }
    return {
      kind: 'interval',
      span,
      low,
      high,
      lowClosed: selector.getChild(1)!.getText() === '[',
      highClosed: selector.stop!.text === ']',
    };
  };

  const limit = (e: InequalityExpressionContext | MembershipExpressionContext): ConditionNode => {
    const symbol = e.getChild(1)!.getText();
    const isReading = (side: ExpressionContext) => ['quantity', 'elapsed'].includes(named(side)?.member?.value ?? '');
    const left = named(inside(e.expression(0)!));
    const right = inside(e.expression(1)!);
    const reads = left?.member?.value;
    if (left === null || (reads !== 'quantity' && reads !== 'elapsed')) {
      const number = quantity(inside(e.expression(0)!));
      if (number !== null && number.unit === null && quantity(right)?.unit != null) {
        return refused(number.span, 'bareNumber', `The bare number ${short(number.value)}`);
      }
      return refused(spanOf(e), symbol === 'in' ? 'interval' : 'inequality', `This use of '${symbol}'`);
    }
    if (isReading(right)) return refused(spanOf(e), 'otherQuantity', 'Comparing two readings');
    let value: QuantityNode | IntervalNode | UnsupportedNode;
    if (e instanceof MembershipExpressionContext) {
      const term = termOf(right);
      if (!(term instanceof IntervalSelectorTermContext)) {
        return refused(spanOf(e), 'interval', "This use of 'in'");
      }
      value = interval(term.intervalSelector());
    } else {
      const amount = quantity(right);
      if (amount === null) return refused(spanOf(e), 'inequality', `This use of '${symbol}'`);
      needsUnit(amount);
      value = amount;
    }
    if (value.kind === 'unsupported') return value;
    return { kind: 'limit', span: spanOf(e), name: left.name, reads, operator: symbol as LimitNode['operator'], value };
  };

  const build = (outer: ExpressionContext): ConditionNode => {
    const e = inside(outer);
    const span = spanOf(e);

    if (e instanceof AndExpressionContext || e instanceof OrExpressionContext) {
      const Chain = e instanceof AndExpressionContext ? AndExpressionContext : OrExpressionContext;
      // The parser nests a chain to the left: ((a and b) and c). Unwind it from the right.
      const operands: ExpressionContext[] = [];
      let left: ExpressionContext = e;
      while (left instanceof Chain) {
        operands.push(left.expression(1)!);
        left = left.expression(0)!;
      }
      operands.push(left);
      return { kind: e instanceof AndExpressionContext ? 'and' : 'or', span, parts: operands.reverse().map(build) };
    }
    if (e instanceof NotExpressionContext) return { kind: 'not', span, operand: build(e.expression()) };
    if (e instanceof UndecidedExpressionContext) return { kind: 'undecided', span, name: buildReference(e.undecidedReference().reference(), file, report) };
    if (e instanceof InequalityExpressionContext || e instanceof MembershipExpressionContext) return limit(e);

    const term = termOf(e);
    if (term instanceof LiteralTermContext) {
      const literal = term.literal();
      if (literal instanceof BooleanLiteralContext) return { kind: 'literal', span, value: literal.start!.text === 'true' };
      return refused(span, 'timeQuantity', 'A quantity outside a limit');
    }
    if (term instanceof IntervalSelectorTermContext) {
      return refused(span, 'interval', 'An interval outside a limit');
    }
    const access = named(e);
    if (access !== null) return access.member === null ? { kind: 'reference', span, name: access.name } : { kind: 'evidenceValue', span, name: access.name, member: access.member };
    return unsupported(e, 'Only one word may follow a name after the dot, as in "Name".value.');
  };

  return build(ctx);
}
