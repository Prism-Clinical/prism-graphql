import { ParserRuleContext, TerminalNode, Token } from 'antlr4ng';
import type { ParseTree } from 'antlr4ng';
import { CLAUSES } from './build-tree';
import {
  CodesystemIdContext,
  ExpansionCodeContext,
  ExpressionContext,
  IdentifierContext,
  QualifiedIdentifierContext,
  ReferenceContext,
  SettledCauseContext,
  StatementContext,
  UndecidedReferenceContext,
  UndecidedTypeContext,
  ValuesetIdContext,
  VersionSpecifierContext,
} from './grammar/generated/PplParser';
import type { ProgramContext } from './grammar/generated/PplParser';
import type { Span } from './span';
import { spanBetween } from './text';

export interface PlanClause {
  /** As in `CLAUSES` of build-tree.ts, such as 'indicated when'. 'include' for an include line. In a route also 'root', 'step', 'choice', 'option' and 'group'. */
  readonly clause: string;
  /** From its first word to its last. */
  readonly span: Span;
  /** Only for the five kinds of node in a route, and for 'stop when': what stands inside, in written order. */
  readonly clauses?: readonly PlanClause[];
}

/** The clauses that hold others. */
const HOLDERS = new Set(['root', 'step', 'choice', 'option', 'group', 'stop when']);
/** Every name of a clause. Each is also the first words of that clause. */
const NAMES = new Set([...CLAUSES.map(({ clause }) => clause), ...HOLDERS, 'include']);
const LONGEST = Math.max(...[...NAMES].map((name) => name.split(' ').length));

/**
 * What is never a clause of its own: it is in the opening, or in a clause that the grammar gives no rule, such as
 * `version '1'`. Everything else with a rule is read as a clause, so a new one cannot be left out unseen. A new
 * clause without a rule of its own must have a one-word name that is in `CLAUSES`.
 */
const NO_CLAUSE = [
  CodesystemIdContext,
  ExpansionCodeContext,
  ExpressionContext,
  IdentifierContext,
  QualifiedIdentifierContext,
  ReferenceContext,
  SettledCauseContext,
  UndecidedReferenceContext,
  UndecidedTypeContext,
  ValuesetIdContext,
  VersionSpecifierContext,
];

/** The clauses of a statement, in written order (R-BLD-25). Those of a root or a group at the top stand directly in the list. */
export function clausesOfStatement(ctx: StatementContext, file: string): PlanClause[] {
  const [declaration, ...annotations] = ctx.children;
  return read([...childrenOf(declaration!), ...annotations], file);
}

/** The clauses of the header: what stands before the first statement. */
export function clausesOfHeader(ctx: ProgramContext, file: string): PlanClause[] {
  const end = ctx.children.findIndex((child) => child instanceof StatementContext || (child instanceof TerminalNode && child.symbol.type === Token.EOF));
  // 'ppl', its number, and the line that begins with 'library' or 'part'.
  const [ppl, number, title, ...others] = ctx.children.slice(0, end);
  return read([ppl!, number!, ...childrenOf(title!), ...others], file);
}

const childrenOf = (tree: ParseTree): readonly ParseTree[] => (tree instanceof ParserRuleContext ? tree.children : []);

/** Gives each child to the opening, to a clause, or to the braces of a route. The first is the word that says what this is. */
function read(children: readonly ParseTree[], file: string): PlanClause[] {
  const found: PlanClause[] = [];
  /** The first word of a clause without a rule of its own, while it goes on. */
  let open: Token | null = null;
  for (const child of children.slice(1)) {
    if (child instanceof ParserRuleContext && !NO_CLAUSE.some((kind) => child instanceof kind)) {
      open = null;
      const clause = clauseName(child);
      found.push({ clause, span: spanBetween(file, child.start!, child.stop!), ...(HOLDERS.has(clause) ? { clauses: read(child.children, file) } : {}) });
      continue;
    }
    const word = child instanceof TerminalNode ? child.symbol : null;
    if (word !== null && NAMES.has(word.text!)) {
      open = word;
      found.push({ clause: word.text!, span: spanBetween(file, word, word) });
    } else if (open !== null) {
      found.push({ ...found.pop()!, span: spanBetween(file, open, word ?? (child as ParserRuleContext).stop!) });
    } else if (found.length > 0 && word?.text !== '{' && word?.text !== '}') {
      throw new Error(`'${child.getText()}' is in no clause, and not in the opening`);
    }
  }
  return found;
}

/** The name of a clause, from its first words. */
function clauseName(ctx: ParserRuleContext): string {
  const words: string[] = [];
  for (const word of wordsIn(ctx)) {
    words.push(word);
    const name = words.join(' ');
    if (NAMES.has(name)) return name;
    if (words.length === LONGEST) break;
  }
  throw new Error(`No clause is known that begins with '${words.join(' ')}'`);
}

function* wordsIn(tree: ParseTree): Generator<string> {
  if (tree instanceof TerminalNode) yield tree.getText();
  else for (const child of childrenOf(tree)) yield* wordsIn(child);
}
