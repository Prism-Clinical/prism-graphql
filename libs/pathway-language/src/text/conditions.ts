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
  TermContext,
} from './grammar/generated/PplParser';
import type { Span } from './span';
import { decodeText, spanBetween } from './text';
import type { Report } from './text';
import type { ConditionNode, IntervalNode, LimitNode, QuantityNode, TextNode, UnsupportedNode } from './tree';

/** Compares two decimal numbers written as text, exactly. Negative, zero or positive, like a sort function. */
function compareDecimals(a: string, b: string): number {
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
      member: name((access.qualifiedInvocation() as QualifiedMemberInvocationContext).referentialIdentifier().identifier()),
    };
  };

  /** A quantity literal, or null when `e` is anything else. */
  const quantity = (e: ExpressionContext): QuantityNode | null => {
    const term = termOf(e);
    const literal = term instanceof LiteralTermContext ? term.literal() : null;
    if (!(literal instanceof QuantityLiteralContext)) return null;
    const unit = literal.quantity().unit();
    const quoted: TerminalNode | null = unit?.STRING() ?? null;
    return {
      kind: 'quantity',
      span: spanOf(literal),
      value: literal.quantity().NUMBER().symbol.text!,
      unit:
        unit === null
          ? null
          : { span: spanOf(unit), value: quoted === null ? unit.start!.text! : decodeText(quoted.symbol, file, report).value, quoted: quoted !== null },
    };
  };

  // A number or unit of any length is legal, so what a message quotes is cut short.
  const short = (text: string): string => ([...text].length > 40 ? `${[...text].slice(0, 40).join('')}…` : text);
  const written = (q: QuantityNode): string =>
    `${short(q.value)}${q.unit === null ? '' : q.unit.quoted ? ` '${short(q.unit.value)}'` : ` ${q.unit.value}`}`;
  const needsUnit = (q: QuantityNode): void => {
    if (q.unit === null) report('SYNTAX_ERROR', q.span, `The number ${short(q.value)} needs a unit here, such as ${short(q.value)} weeks.`);
  };

  const interval = (selector: IntervalSelectorContext): IntervalNode | UnsupportedNode => {
    const low = quantity(inside(selector.expression(0)!));
    const high = quantity(inside(selector.expression(1)!));
    if (low === null || high === null) {
      return unsupported(selector, 'Both ends of an interval are quantities, such as Interval[38 weeks, 42 weeks].');
    }
    needsUnit(low);
    needsUnit(high);
    const span = spanOf(selector);
    if (low.unit !== null && high.unit !== null) {
      // week and weeks are one unit. Nothing is converted here, so 14 days against 2 weeks is the compiler's check.
      const unit = (q: QuantityNode) => (q.unit!.quoted ? q.unit!.value : q.unit!.value.replace(/s$/, ''));
      if (low.unit.quoted !== high.unit.quoted) {
        report('SYNTAX_ERROR', span, `The two ends of an interval need the same kind of unit. ${written(low)} and ${written(high)} do not have it.`);
      } else if (unit(low) === unit(high) && compareDecimals(low.value, high.value) > 0) {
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
    const left = member(inside(e.expression(0)!));
    if (left === null || (left.member.value !== 'quantity' && left.member.value !== 'elapsed')) {
      return unsupported(e, 'The left side of a limit is a reading\'s .quantity or an event\'s .elapsed, such as "Name".quantity >= 38 weeks.');
    }
    const right = inside(e.expression(1)!);
    let value: QuantityNode | IntervalNode | UnsupportedNode;
    if (e instanceof MembershipExpressionContext) {
      const term = termOf(right);
      if (!(term instanceof IntervalSelectorTermContext)) {
        return unsupported(e, "After 'in' comes an interval, such as Interval[38 weeks, 42 weeks].");
      }
      value = interval(term.intervalSelector());
    } else {
      const amount = quantity(right);
      if (amount === null) return unsupported(e, 'The right side of a limit is one quantity, such as 38 weeks.');
      needsUnit(amount);
      value = amount;
    }
    if (value.kind === 'unsupported') return value;
    const operator = e instanceof MembershipExpressionContext ? 'in' : (e.getChild(1)!.getText() as '<' | '<=' | '>' | '>=');
    return { kind: 'limit', span: spanOf(e), name: left.name, reads: left.member.value, operator, value };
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
      return unsupported(e, 'A quantity cannot be a condition on its own. Compare a reading or an event with it, such as "Name".quantity >= 38 weeks.');
    }
    if (term instanceof IntervalSelectorTermContext) {
      return unsupported(e, 'An interval cannot be a condition on its own. Write "Name".quantity in Interval[…].');
    }
    const access = member(e);
    if (access !== null) return { kind: 'evidenceValue', span, ...access };
    return unsupported(e, 'Only one word may follow a name after the dot, as in "Name".value.');
  };

  return build(ctx);
}
