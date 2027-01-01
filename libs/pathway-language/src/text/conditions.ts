import type { ParserRuleContext, TerminalNode } from 'antlr4ng';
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
  IdentifierContext,
  IntervalSelectorContext,
  MemberInvocationContext,
  QualifiedMemberInvocationContext,
  QuantityContext,
  TermContext,
} from './grammar/generated/PplParser';
import { compareNumbers, readNumber } from '../number';
import { lengthWord } from '../time';
import { refusal } from './cql-ledger';
import type { LedgerRowName } from './cql-ledger';
import type { Span } from './span';
import { decodeText, spanBetween } from './text';
import type { Report } from './text';
import type { ConditionNode, IntervalNode, LimitNode, QuantityNode, TextNode, UnsupportedNode } from './tree';

/**
 * Compares two decimal numbers written as text, exactly. Negative, zero or positive, like a sort function.
 *
 * OPEN (card P3.0b, "stop and report"): the parser accepts a number past the ceiling of the number module, such
 * as one with nine decimal places, and the module cannot compare such a number. Until the owner decides what a
 * program may write there, this older comparison is kept for those numbers only, so that no message changes.
 */
function comparePastCeiling(a: string, b: string): number {
  const [aWhole = '', aFraction = ''] = a.split('.');
  const [bWhole = '', bFraction = ''] = b.split('.');
  const whole = (digits: string) => digits.replace(/^0+(?=\d)/, '');
  const [x, y] = [whole(aWhole), whole(bWhole)];
  if (x.length !== y.length) return x.length - y.length;
  if (x !== y) return x < y ? -1 : 1;
  const width = Math.max(aFraction.length, bFraction.length);
  const [f, g] = [aFraction.padEnd(width, '0'), bFraction.padEnd(width, '0')];
  return f === g ? 0 : f < g ? -1 : 1;
}

/** True when the first number, as written, is above the second. The number module compares them (P3.0b). */
function isAbove(a: string, b: string): boolean {
  const [x, y] = [readNumber(a), readNumber(b)];
  if (x.state === 'exact' && y.state === 'exact') return compareNumbers(x.number, y.number) > 0;
  return comparePastCeiling(a, b) > 0;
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
 * quantity stands, and so are seconds and milliseconds (clinical vocabulary design, section 9).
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
  return {
    kind: 'quantity',
    span: spanBetween(file, ctx.start!, ctx.stop!),
    value: ctx.NUMBER().symbol.text!,
    unit: unit === null ? null : { span: unitSpan!, value: quoted === null ? word : decodeText(quoted.symbol, file, report).value, quoted: quoted !== null },
  };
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

/**
 * Builds the node of one condition. Problems go to `report`; the node is always returned.
 *
 * Only `not`, parentheses and the parts of `and` and `or` are built by calling this again, and the source checks
 * limit how deep those nest. A chain of one operator, however long, is unwound with a loop.
 */
export function buildCondition(ctx: ExpressionContext, file: string, report: Report = () => undefined): ConditionNode {
  const spanOf = (node: ParserRuleContext): Span => spanBetween(file, node.start!, node.stop!);
  const name = (id: IdentifierContext): TextNode =>
    decodeText((id.IDENTIFIER() ?? id.QUOTEDIDENTIFIER() ?? id.DELIMITEDIDENTIFIER())!.symbol, file, report);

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

  /** `"Name".word`, or null when `e` is anything else. */
  const member = (e: ExpressionContext): { name: TextNode; member: TextNode } | null => {
    const access = e instanceof TermExpressionContext ? e.expressionTerm() : null;
    if (!(access instanceof InvocationExpressionTermContext)) return null;
    const target = access.expressionTerm();
    const base = target instanceof TermExpressionTermContext ? target.term() : null;
    if (!(base instanceof InvocationTermContext)) return null;
    return {
      name: name((base.invocation() as MemberInvocationContext).referentialIdentifier().identifier()),
      member: afterDot(access.qualifiedInvocation() as QualifiedMemberInvocationContext),
    };
  };

  /** The name after the dot. `value` and `elapsed` are words of the language there, not names. */
  const afterDot = (ctx: QualifiedMemberInvocationContext): TextNode => {
    const id = ctx.referentialIdentifier();
    return id !== null ? name(id.identifier()) : { span: spanBetween(file, ctx.start!, ctx.start!), value: ctx.start!.text! };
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
    `${short(q.value)}${q.unit === null ? '' : q.unit.quoted ? ` '${short(q.unit.value)}'` : ` ${q.unit.value}`}`;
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
    const isReading = (side: ExpressionContext) => ['quantity', 'elapsed'].includes(member(side)?.member.value ?? '');
    const left = member(inside(e.expression(0)!));
    const right = inside(e.expression(1)!);
    if (left === null || !['quantity', 'elapsed'].includes(left.member.value)) {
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
    return { kind: 'limit', span: spanOf(e), name: left.name, reads: left.member.value as 'quantity' | 'elapsed', operator: symbol as LimitNode['operator'], value };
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
    if (e instanceof UndecidedExpressionContext) return { kind: 'undecided', span, name: name(e.undecidedReference().identifier()) };
    if (e instanceof InequalityExpressionContext || e instanceof MembershipExpressionContext) return limit(e);

    const term = termOf(e);
    if (term instanceof InvocationTermContext) {
      return { kind: 'reference', span, name: name((term.invocation() as MemberInvocationContext).referentialIdentifier().identifier()) };
    }
    if (term instanceof LiteralTermContext) {
      const literal = term.literal();
      if (literal instanceof BooleanLiteralContext) return { kind: 'literal', span, value: literal.start!.text === 'true' };
      return refused(span, 'timeQuantity', 'A quantity outside a limit');
    }
    if (term instanceof IntervalSelectorTermContext) {
      return refused(span, 'interval', 'An interval outside a limit');
    }
    const access = member(e);
    if (access !== null) return { kind: 'evidenceValue', span, ...access };
    return unsupported(e, 'Only one word may follow a name after the dot, as in "Name".value.');
  };

  return build(ctx);
}
