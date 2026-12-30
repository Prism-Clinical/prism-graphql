import type { ParserRuleContext, TerminalNode, Token } from 'antlr4ng';
import type { PplCode, PplDiagnostic } from './diagnostic';
import {
  CitationFileContext,
  CitationLinesContext,
  CitationQuoteContext,
  CitationSha256Context,
  PplParser,
} from './grammar/generated/PplParser';
import type {
  AnnotationContext,
  IdentifierContext,
  ProgramContext,
  StatementContext,
} from './grammar/generated/PplParser';
import type { Position, Span } from './span';
import type {
  CitationNode,
  CoversNode,
  ExpansionNode,
  LineRangeNode,
  NumberNode,
  ProgramNode,
  QuoteNode,
  StatementNode,
  TextNode,
} from './tree';

/** The PPL version this compiler reads (R-LANG-14). */
export const SUPPORTED_LANGUAGE_VERSION = '2';

export type ClauseState = 'required' | 'optional' | 'depends on policy version';

export interface ClauseRule {
  /** The statement kind the clause belongs to. One clause can differ by kind, so there is no entry without one. */
  readonly statement: string;
  readonly clause: string;
  readonly state: ClauseState;
  /** Whether the clause may be written more than once in one statement. */
  readonly repeats: boolean;
}

const rules = (statement: string, state: ClauseState, clauses: readonly string[], repeats = false): ClauseRule[] =>
  clauses.map((clause) => ({ statement, clause, state, repeats }));

/**
 * The one list of clauses (R-LANG-4, R-LANG-5). Every clause is required unless it is listed here as optional.
 * `settles` alone depends on the policy version: an error under '0', required under '1'. That is checked by the
 * compiler (P2.5, P6.4), never by the parser. P1.7 to P1.8b add the clauses of their statements here.
 */
export const CLAUSES: readonly ClauseRule[] = [
  ...rules('library', 'required', ['version']),
  ...rules('library', 'optional', ['nonclinical', 'rationale']),

  ...rules('codesystem', 'optional', ['version', 'rationale', 'cites']),
  ...rules('valueset', 'optional', ['version', 'rationale', 'cites']),

  ...rules('expansion', 'required', ['covers', 'codes']),
  ...rules('expansion', 'optional', ['rationale', 'cites']),

  // A citation has no 'cites' (R-LANG-11), so it has no entry for it.
  ...rules('citation', 'required', ['file', 'sha256', 'lines']),
  ...rules('citation', 'optional', ['quote line'], true),
  ...rules('citation', 'optional', ['rationale']),

  ...rules('covers', 'required', ['lines']),
  ...rules('covers', 'optional', ['not a rule'], true),

  ...rules('evidence', 'required', [
    'policy',
    'records',
    'sources',
    'concept',
    'corrections',
    'admit',
    'established when',
    'refuted when',
  ]),
  // 'use' on evidence is optional to the parser (disagreement handling, R-DIS-1). That it is an error under
  // policy version '0' is the compiler's check (P2.5).
  ...rules('evidence', 'optional', ['ask', 'use', 'rationale', 'cites']),
  ...rules('evidence', 'depends on policy version', ['settles']),

  ...rules('applicability', 'optional', ['rationale', 'cites']),
  ...rules('define', 'optional', ['rationale', 'cites']),

  ...rules('undecided', 'required', ['explains']),
  ...rules('undecided', 'optional', ['rationale', 'cites']),

  ...rules('finding', 'required', ['label']),
  ...rules('finding', 'optional', ['heading', 'urgency', 'rationale', 'cites']),

  ...rules('recommendation', 'required', [
    'action',
    'indicated when',
    'requires',
    'excluded when',
    'safety',
    'review',
    'direction',
    'strength',
  ]),
  ...rules('recommendation', 'optional', ['overrides', 'rationale', 'cites']),

  // Statements of later slices. Only the clauses the P1.4 card names are here yet.
  ...rules('reading', 'required', ['use']),
  ...rules('event', 'required', ['use']),
  ...rules('node', 'optional', ['stop when', 'recommend'], true),
];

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

/** Builds the typed tree from a parse that had no syntax error. Never throws on what the parser accepts. */
export function buildTree(ctx: ProgramContext, file: string): { tree: ProgramNode; diagnostics: readonly PplDiagnostic[] } {
  const diagnostics: PplDiagnostic[] = [];
  /** The name of the declaration being built, for `rule`. */
  let declaration: string | null = null;

  const report = (code: PplCode, span: Span, message: string, related?: Span): void => {
    diagnostics.push({ code, severity: 'error', span, rule: declaration, message, ...(related === undefined ? {} : { related }) });
  };

  const startOf = (token: Token): Position => ({ line: token.line, column: token.column + 1 });
  // Every token is on one line (R-LANG-15).
  const endOf = (token: Token): Position => ({ line: token.line, column: token.column + 1 + [...(token.text ?? '')].length });
  const between = (first: Token, last: Token): Span => ({ file, start: startOf(first), end: endOf(last) });
  const spanOf = (node: ParserRuleContext | TerminalNode): Span =>
    'symbol' in node ? between(node.symbol, node.symbol) : between(node.start!, node.stop!);
  /** The first token of `ctx` with this text; the grammar gives its keywords no accessor. */
  const word = (ctx: ParserRuleContext, text: string): Token | undefined =>
    ctx.children.map((child) => ('symbol' in child ? (child as TerminalNode).symbol : undefined)).find((t) => t?.text === text);

  /** Decodes the escapes of a string or quoted name and reports the bad ones at the escape (R-LANG-13). */
  const text = (node: TerminalNode): TextNode => {
    const token = node.symbol;
    const span = between(token, token);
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
  };

  const name = (ctx: IdentifierContext): TextNode => text((ctx.IDENTIFIER() ?? ctx.QUOTEDIDENTIFIER() ?? ctx.DELIMITEDIDENTIFIER())!);

  /** A line number: a whole number of 1 or more (R-LANG-14). */
  const lineNumber = (node: TerminalNode): NumberNode => {
    const written = node.symbol.text!;
    if (!/^0*[1-9][0-9]*$/.test(written)) {
      report('SYNTAX_ERROR', spanOf(node), `A line number is a whole number of 1 or more, not ${written}.`);
    }
    return { span: spanOf(node), value: Number(written) };
  };

  /** `lines A to B`, which starts at the token `keyword`. */
  const lineRange = (keyword: Token, fromNode: TerminalNode, toNode: TerminalNode): LineRangeNode => {
    const before = diagnostics.length;
    const range = { span: between(keyword, toNode.symbol), from: lineNumber(fromNode), to: lineNumber(toNode) };
    if (diagnostics.length === before && range.from.value > range.to.value) {
      const [a, b] = [range.from.value, range.to.value];
      report('SYNTAX_ERROR', range.span, `The lines run backwards: ${a} is after ${b}. Write 'lines ${b} to ${a}'.`);
    }
    return range;
  };

  /**
   * Checks the clauses found in one statement against CLAUSES, and returns the first of each. A repeat of a clause
   * that may not repeat is REPEATED_CLAUSE with both lines; a required clause that is absent is MISSING_CLAUSE at
   * `head`. `key` tells repeats of a repeating clause apart, such as the line of a `quote line`.
   */
  const check = (
    statement: string,
    head: Span,
    found: readonly { readonly clause: string; readonly span: Span; readonly key?: string }[],
  ): void => {
    const seen = new Map<string, Span>();
    for (const { clause, span, key } of found) {
      const rule = CLAUSES.find((c) => c.statement === statement && c.clause === clause);
      if (rule === undefined) {
        report('SYNTAX_ERROR', span, `A ${statement} cannot have '${clause}'.`);
        continue;
      }
      if (rule.repeats && key === undefined) continue;
      const label = key === undefined ? clause : `${clause} ${key}`;
      const earlier = seen.get(label);
      if (earlier === undefined) seen.set(label, span);
      else report('REPEATED_CLAUSE', span, `'${label}' is written twice for this ${statement}. The first is on line ${earlier.start.line}.`, earlier);
    }
    for (const rule of CLAUSES) {
      if (rule.statement !== statement || rule.state !== 'required' || found.some((f) => f.clause === rule.clause)) continue;
      const subject = statement === 'library' ? 'The library' : `This ${statement}`;
      report('MISSING_CLAUSE', head, `${subject} has no '${rule.clause}' clause.`);
    }
  };

  /** The `rationale` and `cites` that follow a declaration, as nodes and as clauses for `check`. */
  const annotations = (list: readonly AnnotationContext[]) => {
    const clauses: { clause: string; span: Span }[] = [];
    let rationale: TextNode | null = null;
    let cites: readonly TextNode[] | null = null;
    for (const annotation of list) {
      const r = annotation.rationaleClause();
      const c = annotation.citesClause();
      if (r !== null) {
        clauses.push({ clause: 'rationale', span: spanOf(r) });
        rationale ??= text(r.STRING());
      } else if (c !== null) {
        clauses.push({ clause: 'cites', span: spanOf(c) });
        cites ??= c.identifier().map(name);
      }
    }
    return { clauses, rationale, cites: cites ?? [] };
  };

  const statement = (ctx: StatementContext): StatementNode | null => {
    const span = spanOf(ctx);
    const codesystem = ctx.codesystemDefinition();
    const valueset = ctx.valuesetDefinition();
    const definition = codesystem ?? valueset;
    if (definition !== null) {
      const kind = codesystem !== null ? 'codesystem' : 'valueset';
      const nameNode = name(definition.identifier());
      declaration = nameNode.value;
      const id = text((codesystem?.codesystemId() ?? valueset!.valuesetId()).STRING());
      const versionCtx = definition.versionSpecifier();
      const { clauses, rationale, cites } = annotations(ctx.annotation());
      const head = between(definition.start!, definition.identifier().stop!);
      const versionClause = versionCtx === null ? [] : [{ clause: 'version', span: between(word(definition, 'version')!, versionCtx.stop!) }];
      check(kind, head, [...versionClause, ...clauses]);
      return { kind, span, name: nameNode, id, version: versionCtx === null ? null : text(versionCtx.STRING()), rationale, cites };
    }

    const expansion = ctx.expansionDeclaration();
    if (expansion !== null) {
      const [valuesetName, ...covered] = expansion.identifier();
      const valuesetNode = name(valuesetName!);
      declaration = valuesetNode.value;
      const brace = word(expansion, '{');
      if (brace !== undefined && expansion.expansionCode().length === 0) {
        report('SYNTAX_ERROR', between(word(expansion, 'codes')!, expansion.stop!), "An expansion with no codes is written 'codes none', not 'codes { }'.");
      }
      const { clauses, rationale, cites } = annotations(ctx.annotation());
      check('expansion', between(expansion.start!, valuesetName!.stop!), [
        { clause: 'covers', span: spanOf(expansion) },
        { clause: 'codes', span: spanOf(expansion) },
        ...clauses,
      ]);
      const node: ExpansionNode = {
        kind: 'expansion',
        span,
        valueset: valuesetNode,
        covers: covered.map(name),
        codes: expansion.expansionCode().map((code) => ({ span: spanOf(code), code: text(code.codeId().STRING()), system: name(code.identifier()) })),
        rationale,
        cites,
      };
      return node;
    }

    const citation = ctx.citationDeclaration();
    if (citation !== null) {
      const nameNode = name(citation.identifier());
      declaration = nameNode.value;
      const found: { clause: string; span: Span; key?: string }[] = [];
      let fileNode: TextNode | null = null;
      let sha256: TextNode | null = null;
      let lines: LineRangeNode | null = null;
      const quotes: QuoteNode[] = [];
      for (const clause of citation.citationClause()) {
        const clauseSpan = spanOf(clause);
        if (clause instanceof CitationFileContext) {
          found.push({ clause: 'file', span: clauseSpan });
          fileNode ??= text(clause.STRING());
        } else if (clause instanceof CitationSha256Context) {
          found.push({ clause: 'sha256', span: clauseSpan });
          sha256 ??= text(clause.STRING());
        } else if (clause instanceof CitationLinesContext) {
          found.push({ clause: 'lines', span: clauseSpan });
          lines ??= lineRange(clause.start!, clause.NUMBER(0)!, clause.NUMBER(1)!);
        } else if (clause instanceof CitationQuoteContext) {
          const quote = { span: clauseSpan, line: lineNumber(clause.NUMBER()), text: text(clause.STRING()) };
          found.push({ clause: 'quote line', span: clauseSpan, key: String(quote.line.value) });
          quotes.push(quote);
        }
      }
      const { clauses, rationale } = annotations(ctx.annotation());
      check('citation', between(citation.start!, citation.identifier().stop!), [...found, ...clauses]);
      const node: CitationNode = { kind: 'citation', span, name: nameNode, file: fileNode, sha256, lines, quotes, rationale };
      return node;
    }

    const covers = ctx.coversDeclaration();
    if (covers !== null) {
      declaration = null;
      const node: CoversNode = {
        kind: 'covers',
        span,
        file: text(covers.STRING()),
        lines: lineRange(word(covers, 'lines')!, covers.NUMBER(0)!, covers.NUMBER(1)!),
        notRules: covers.notARule().map((entry) => ({
          span: spanOf(entry),
          lines: lineRange(word(entry, 'lines')!, entry.NUMBER(0)!, entry.NUMBER(1)!),
          reason: text(entry.STRING()),
        })),
      };
      return node;
    }

    // Not built yet: evidence, applicability, define, undecided, finding, recommendation.
    return null;
  };

  const libraryCtx = ctx.libraryDefinition();
  const versionCtx = libraryCtx.versionSpecifier();
  const nonclinical = word(ctx, 'nonclinical');
  const rationaleCtx = ctx.rationaleClause();
  const libraryEnd = rationaleCtx?.stop ?? nonclinical ?? libraryCtx.stop!;
  check('library', spanOf(libraryCtx), versionCtx === null ? [] : [{ clause: 'version', span: spanOf(versionCtx) }]);
  const library = {
    span: between(libraryCtx.start!, libraryEnd),
    name: {
      span: spanOf(libraryCtx.qualifiedIdentifier()),
      value: [...libraryCtx.qualifiedIdentifier().qualifier().map((q) => q.identifier()), libraryCtx.qualifiedIdentifier().identifier()]
        .map((part) => name(part).value)
        .join('.'),
    },
    version: versionCtx === null ? null : text(versionCtx.STRING()),
    nonclinical: nonclinical === undefined ? null : { span: between(nonclinical, nonclinical) },
    rationale: rationaleCtx === null ? null : text(rationaleCtx.STRING()),
  };

  const statements: StatementNode[] = [];
  for (const statementCtx of ctx.statement()) {
    const node = statement(statementCtx);
    declaration = null;
    if (node !== null) statements.push(node);
  }

  const last = ctx.statement().at(-1)?.stop ?? libraryEnd;
  const tree: ProgramNode = {
    span: between(ctx.start!, last),
    languageVersion: { span: between(ctx.start!, ctx.NUMBER().symbol), value: Number(ctx.NUMBER().symbol.text) },
    library,
    statements,
  };
  return { tree, diagnostics };
}
