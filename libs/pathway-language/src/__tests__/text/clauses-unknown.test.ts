import { CommonToken, ParserRuleContext, TerminalNode } from 'antlr4ng';
import { clausesOfStatement } from '../../text/clauses';
import type { StatementContext } from '../../text/grammar/generated/PplParser';
import { lex, parsePiece } from '../../text/parse';
import { partsOf } from '../../text/parts';

/** B1.2: words that the grammar reads and clauses.ts does not know must fail loudly, and never be left out (R-BLD-25). */

const statement = (text: string): StatementContext => {
  const read = parsePiece(lex(`ppl 2 library X version '1' ${text}`), true);
  if ('at' in read) throw new Error(read.message);
  return read.statement()[0]!;
};
const word = (text: string): TerminalNode => new TerminalNode(CommonToken.fromType(1, text));

it('a kind of clause that is not known is an error, not left out', () => {
  const ctx = statement('define D: A');
  const unknown = new ParserRuleContext(ctx, 0);
  unknown.children.push(word('brand'));
  unknown.children.push(word('new'));
  ctx.children.push(unknown);
  expect(() => clausesOfStatement(ctx, 'x.ppl')).toThrow("No clause is known that begins with 'brand new'");
});

it('a word after a clause that is in no clause is an error, not left out', () => {
  const ctx = statement('define D: A cites C');
  ctx.children.push(word('brand'));
  expect(() => clausesOfStatement(ctx, 'x.ppl')).toThrow("'brand' is in no clause");
});

it('takes no quoted text for a clause, also when the text is the name of one', () => {
  const { parts } = partsOf(`ppl 2 library X version '1'\nundecided "U": Boolean explains 'rationale' rationale 'cites'\n`, 'a.ppl');
  expect(parts![1]!.clauses!.map(({ clause }) => clause)).toEqual(['explains', 'rationale']);
});
