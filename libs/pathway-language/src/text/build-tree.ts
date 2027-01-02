import type { ParserRuleContext, TerminalNode, Token } from 'antlr4ng';
import { quote } from '../quote';
import { buildCondition, limitsIn } from './conditions';
import type { ShortNames } from './conditions';
import type { PplCode, PplDiagnostic } from './diagnostic';
import { buildEvidence } from './evidence';
import { buildEvent, buildKnown, buildOnlyOne, buildReading } from './measures';
import { buildPeriod } from './period';
import { buildRoot, buildRootGroup, buildSequence } from './routes';
import { buildFinding, buildRecommendation, buildRule, buildUndecidedItem } from './rules';
import {
  CitationFileContext,
  CitationLinesContext,
  CitationQuoteContext,
  CitationSha256Context,
  DefinitionsSectionContext,
  ExpressionDefinitionContext,
  IncludeDefinitionContext,
  PartsDeclarationContext,
  StatementContext,
} from './grammar/generated/PplParser';
import type {
  AnnotationContext,
  ExpressionContext,
  IdentifierContext,
  ProgramContext,
  QualifiedIdentifierContext,
  ReferenceContext,
} from './grammar/generated/PplParser';
import type { Span } from './span';
import { asNames, belongsInMainFile, buildReference, decodeText, nameToken, reportRepeats, shownName, spanBetween } from './text';
import type { TreeTools } from './text';
import type {
  CitationNode,
  ConditionNode,
  CoversNode,
  ExpansionNode,
  IncludeNode,
  LineRangeNode,
  NameRef,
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
  ...rules('library', 'optional', ['nonclinical', 'rationale', 'parts']),
  // CQL lets the version be left out; PPL requires it (R-FILE-9).
  ...rules('include', 'required', ['version']),
  ...rules('include', 'optional', ['called']),

  ...rules('codesystem', 'optional', ['version', 'rationale', 'cites']),
  ...rules('valueset', 'optional', ['version', 'rationale', 'cites']),

  ...rules('expansion', 'required', ['covers', 'codes']),
  ...rules('expansion', 'optional', ['rationale', 'cites']),

  // A citation has no 'cites' (R-LANG-11), so it has no entry for it.
  ...rules('citation', 'required', ['file', 'sha256', 'lines']),
  ...rules('citation', 'optional', ['quote line'], true),
  ...rules('citation', 'optional', ['rationale']),

  ...rules('period', 'required', ['lasts at most']),
  // The order of the 'starts' lines has a meaning, which no other clause has (R-PREG-2).
  ...rules('period', 'required', ['starts'], true),
  ...rules('period', 'optional', ['one for each', 'ends on', 'check visits', 'rationale', 'cites']),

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
  ...rules('evidence', 'optional', ['ask', 'use', 'current within', 'counts from', 'during', 'rationale', 'cites']),
  // Once for each event (time addendum, R-EARLY-1).
  ...rules('evidence', 'optional', ['not within'], true),
  ...rules('evidence', 'depends on policy version', ['settles']),
  // `evidence "X": undecided "Y"` has no clauses of its own (spec 5.3).
  ...rules('undecided evidence', 'optional', ['rationale', 'cites']),

  ...rules('applicability', 'optional', ['rationale', 'cites']),
  ...rules('define', 'optional', ['rationale', 'cites']),

  ...rules('undecided', 'required', ['explains']),
  ...rules('undecided', 'optional', ['rationale', 'cites']),

  ...rules('finding', 'required', ['label']),
  ...rules('finding', 'optional', ['heading', 'urgency', 'rationale', 'cites']),

  ...rules('recommendation', 'required', [
    'action',
    'requires',
    'excluded when',
    'safety',
    'review',
    'direction',
    'strength',
  ]),
  ...rules('recommendation', 'optional', ['overrides', 'rationale', 'cites']),
  // Exactly one of the two is required (care-plan shape design, R-SHAPE-21). The list cannot say "one of", so
  // each is optional here and rules.ts reports a recommendation with neither or with both.
  ...rules('recommendation', 'optional', ['indicated when', 'indicated by routes']),

  // The clauses of `action medication`, inside a recommendation (clinical vocabulary design, 7.2).
  ...rules('medication', 'optional', ['drug in', 'dose', 'route', 'frequency', 'duration', 'note']),

  // A reading and an event select records as evidence does (clinical vocabulary design, R-READ-1, R-EVT-1).
  ...rules('reading', 'required', ['policy', 'records', 'sources', 'concept', 'corrections', 'admit', 'unit', 'use']),
  // A reading has 'advances daily' or 'reaches', or neither (time addendum, R-DUE-1); measures.ts reports both.
  ...rules('reading', 'optional', ['ask', 'value', 'advances daily', 'reaches', 'current within', 'counts from', 'during', 'rationale', 'cites']),
  ...rules('reading', 'optional', ['not within'], true),
  // The short form `reading "N": "Reading" at "Event"` is a form of its own with no clauses (R-AT-1), so it has
  // no entry and is never asked for 'unit' or 'use'.
  ...rules('event', 'required', ['policy', 'records', 'sources', 'concept', 'corrections', 'admit', 'dated by', 'use', 'elapsed']),
  // No 'current within' (R-TIME-5, R-EVT-1); evidence.ts refuses it by name.
  ...rules('event', 'optional', ['ask', 'during', 'rationale', 'cites']),
  ...rules('known', 'optional', ['rationale', 'cites']),
  ...rules('only one', 'optional', ['rationale', 'cites']),
  // A root, step, option or group. Two 'recommend' lines for one recommendation are a repeat (R-SHAPE-5).
  ...rules('node', 'optional', ['stop when', 'recommend'], true),
  // On each of the five kinds of node, before the opening brace (R-SHAPE-5a).
  ...['root', 'step', 'option', 'choice', 'group'].flatMap((kind) => rules(kind, 'optional', ['rationale', 'cites'])),
  ...rules('stop when', 'optional', ['rationale', 'cites']),
  ...rules('sequence', 'optional', ['rationale', 'cites']),
];

/** Builds the typed tree from a parse that had no syntax error. Never throws on what the parser accepts. */
export function buildTree(ctx: ProgramContext, file: string): { tree: ProgramNode; diagnostics: readonly PplDiagnostic[] } {
  const diagnostics: PplDiagnostic[] = [];
  /** The name of the declaration being built, for `rule`. */
  let declaration: string | null = null;

  const report = (code: PplCode, span: Span, message: string, related?: Span): void => {
    diagnostics.push({ code, severity: 'error', span, rule: declaration, message, ...(related === undefined ? {} : { related }) });
  };

  const between = (first: Token, last: Token): Span => spanBetween(file, first, last);
  const spanOf = (node: ParserRuleContext | TerminalNode): Span =>
    'symbol' in node ? between(node.symbol, node.symbol) : between(node.start!, node.stop!);
  /** The first token of `ctx` with this text; the grammar gives its keywords no accessor. */
  const word = (ctx: ParserRuleContext, text: string): Token | undefined =>
    ctx.children.map((child) => ('symbol' in child ? (child as TerminalNode).symbol : undefined)).find((t) => t?.text === text);

  const text = (node: TerminalNode): TextNode => decodeText(node.symbol, file, report);

  const name = (ctx: IdentifierContext): TextNode => decodeText(nameToken(ctx), file, report);

  const ref = (ctx: ReferenceContext): NameRef => buildReference(ctx, file, report);

  /** The name of a library. A dotted name is kept as written. */
  const libraryName = (ctx: QualifiedIdentifierContext): TextNode => ({
    span: spanOf(ctx),
    value: [...ctx.qualifier().map((q) => q.identifier()), ctx.identifier()].map((part) => name(part).value).join('.'),
  });

  /** A declaration's name for `rule`, read without reporting: the statement's own builder reports a bad escape, once. */
  const quietName = (ctx: IdentifierContext): string => decodeText(nameToken(ctx), file, () => {}).value;

  /** Builds one condition and checks that a limit is the whole of a `define` and nothing else (R-LIM-2). */
  const condition = (ctx: ExpressionContext): ConditionNode => {
    const node = buildCondition(ctx, file, report, shortNames);
    const alone = ctx.parent instanceof ExpressionDefinitionContext && node.kind === 'limit';
    for (const limit of alone ? [] : limitsIn(node)) {
      report('LIMIT_NOT_ALONE', limit.span, 'A limit must be the whole condition of a define of its own. Give this limit a name with define, and use that name here.');
    }
    return node;
  };

  /** A line number: a whole number of 1 or more (R-LANG-14). */
  const lineNumber = (node: TerminalNode): NumberNode => {
    const written = node.symbol.text!;
    if (!/^0*[1-9][0-9]*$/.test(written)) {
      report('SYNTAX_ERROR', spanOf(node), `A line number is a whole number of 1 or more, not ${written}.`);
    }
    else if (!Number.isSafeInteger(Number(written))) {
      report('SYNTAX_ERROR', spanOf(node), `The line number ${written} is too large. A line number must be a whole number that can be held exactly, at most ${Number.MAX_SAFE_INTEGER}.`);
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
      // 'none' writes a list that is empty on purpose (R-LANG-4).
      const hint = rule.clause === 'requires' || rule.clause === 'excluded when' ? ` If there is none, write '${rule.clause} none'.` : '';
      report('MISSING_CLAUSE', head, `${subject} has no '${rule.clause}' clause.${hint}`);
    }
  };

  /** The `rationale` and `cites` that follow a declaration, as nodes and as clauses for `check`. */
  const annotations = (list: readonly AnnotationContext[]) => {
    const clauses: { clause: string; span: Span }[] = [];
    let rationale: TextNode | null = null;
    let cites: readonly NameRef[] | null = null;
    for (const annotation of list) {
      const r = annotation.rationaleClause();
      const c = annotation.citesClause();
      if (r !== null) {
        clauses.push({ clause: 'rationale', span: spanOf(r) });
        rationale ??= text(r.STRING());
      } else if (c !== null) {
        clauses.push({ clause: 'cites', span: spanOf(c) });
        if (cites === null) {
          cites = c.reference().map(ref);
          reportRepeats(asNames(cites), 'cites', report);
        }
      }
    }
    return { clauses, rationale, cites: cites ?? [] };
  };

  const statement = (ctx: StatementContext): StatementNode => {
    const span = spanOf(ctx);
    const codesystem = ctx.codesystemDefinition();
    const valueset = ctx.valuesetDefinition();
    const definition = codesystem ?? valueset;
    if (definition !== null) {
      const kind = codesystem !== null ? 'codesystem' : 'valueset';
      declaration = quietName(definition.identifier());
      const nameNode = name(definition.identifier());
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
      const [valuesetName, ...covered] = expansion.reference();
      declaration = buildReference(valuesetName!, file, () => {}).value;
      const valuesetNode = ref(valuesetName!);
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
        covers: covered.map(ref),
        codes: expansion.expansionCode().map((code) => ({ span: spanOf(code), code: text(code.codeId().STRING()), system: ref(code.reference()) })),
        rationale,
        cites,
      };
      reportRepeats(asNames(node.covers), 'covers', report);
      // An item is its code-system name and its code together (R-LANG-17).
      const items = node.codes.map(({ span: at, code, system }) => ({ span: at, key: quote([system.value, code.value]), shown: `${quote(code.value, "'")} from ${shownName(system)}` }));
      reportRepeats(items, 'codes', report);
      return node;
    }

    const citation = ctx.citationDeclaration();
    if (citation !== null) {
      declaration = quietName(citation.identifier());
      const nameNode = name(citation.identifier());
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
      // 'rationale' may stand between the clauses, as in every other statement (R-LANG-11).
      const { clauses, rationale } = annotations(citation.annotation());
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

    const period = ctx.periodDeclaration();
    if (period !== null) {
      declaration = quietName(period.identifier());
      return buildPeriod(period, tools);
    }

    const evidence = ctx.evidenceDeclaration();
    if (evidence !== null) {
      declaration = quietName(evidence.identifier());
      return buildEvidence(evidence, tools);
    }

    const rule = ctx.expressionDefinition() ?? ctx.applicabilityDeclaration();
    if (rule !== null) {
      declaration = quietName(rule.identifier());
      return buildRule(rule, ctx.annotation(), tools);
    }
    const undecided = ctx.undecidedDeclaration();
    if (undecided !== null) {
      declaration = quietName(undecided.identifier());
      return buildUndecidedItem(undecided, tools);
    }
    const finding = ctx.findingDeclaration();
    if (finding !== null) {
      declaration = quietName(finding.identifier());
      return buildFinding(finding, tools);
    }
    const root = ctx.rootDeclaration();
    if (root !== null) {
      declaration = quietName(root.identifier());
      return buildRoot(root, tools);
    }
    const group = ctx.rootGroup();
    if (group !== null) {
      declaration = quietName(group.identifier());
      return buildRootGroup(group, tools);
    }
    const sequence = ctx.sequenceDeclaration();
    if (sequence !== null) {
      declaration = quietName(sequence.identifier());
      return buildSequence(sequence, ctx.annotation(), tools);
    }
    const reading = ctx.readingDeclaration();
    if (reading !== null) {
      declaration = quietName(reading.identifier());
      return buildReading(reading, tools);
    }
    const event = ctx.eventDeclaration();
    if (event !== null) {
      declaration = quietName(event.identifier());
      return buildEvent(event, tools);
    }
    const known = ctx.knownDeclaration();
    if (known !== null) {
      declaration = quietName(known.identifier());
      return buildKnown(known, ctx.annotation(), tools);
    }
    const onlyOne = ctx.onlyOneDeclaration();
    if (onlyOne !== null) {
      declaration = quietName(onlyOne.identifier());
      return buildOnlyOne(onlyOne, ctx.annotation(), tools);
    }
    const recommendation = ctx.recommendationDeclaration()!;
    declaration = quietName(recommendation.identifier());
    return buildRecommendation(recommendation, tools);
  };

  const tools: TreeTools = { file, report, check, annotations, condition };

  const libraryCtx = ctx.libraryDefinition();
  const partCtx = ctx.partDefinition();
  const headerCtx = (libraryCtx ?? partCtx)!;
  const versionCtx = libraryCtx?.versionSpecifier() ?? null;
  const nonclinical = word(ctx, 'nonclinical');
  const rationaleCtx = ctx.rationaleClause();
  const libraryEnd = rationaleCtx?.stop ?? nonclinical ?? headerCtx.stop!;
  const qualified = headerCtx.qualifiedIdentifier();

  // ---- Several files (R-FILE-1, R-FILE-2, R-FILE-9).

  const partsCtxs = ctx.partsDeclaration();
  if (libraryCtx !== null) {
    check('library', spanOf(libraryCtx), [
      ...(versionCtx === null ? [] : [{ clause: 'version', span: spanOf(versionCtx) }]),
      ...partsCtxs.map((parts) => ({ clause: 'parts', span: spanOf(parts) })),
    ]);
  }
  const partNode = partCtx === null ? null : { span: spanOf(partCtx), name: name(partCtx.identifier()) };
  const library = {
    span: partCtx === null ? between(headerCtx.start!, libraryEnd) : spanOf(qualified),
    name: libraryName(qualified),
    version: versionCtx === null ? null : text(versionCtx.STRING()),
    nonclinical: nonclinical === undefined || partCtx !== null ? null : { span: between(nonclinical, nonclinical) },
    rationale: rationaleCtx === null || partCtx !== null ? null : text(rationaleCtx.STRING()),
  };
  const notInPart = (at: Span, what: string): void => {
    if (partCtx !== null) report('SYNTAX_ERROR', at, belongsInMainFile(what));
  };
  if (nonclinical !== undefined) notInPart(between(nonclinical, nonclinical), "'nonclinical'");
  if (rationaleCtx !== null) notInPart(spanOf(rationaleCtx), "The plan's 'rationale'");
  // `parts` and `include` stand before every other statement. A later one is read all the same, so that the names
  // it gives are known and one mistake stays one error.
  let others = false;
  for (const child of ctx.children) {
    if (child instanceof PartsDeclarationContext || child instanceof IncludeDefinitionContext) {
      const keyword = child.start!;
      if (partCtx !== null) notInPart(spanOf(child), `'${keyword.text}'`);
      else if (others) report('SYNTAX_ERROR', between(keyword, keyword), `'${keyword.text}' stands at the top of the file, after the library's own lines and before every other statement. Move it there.`);
    } else if (child instanceof StatementContext || child instanceof DefinitionsSectionContext) others = true;
  }
  const partsLists = partsCtxs.map((parts) => ({ span: spanOf(parts), names: parts.identifier().map(name) }));
  for (const { names } of partsLists) reportRepeats(asNames(names), 'parts', report);
  const includes = ctx.includeDefinition().map((include): IncludeNode => {
    const includeVersion = include.versionSpecifier();
    const called = include.localIdentifier();
    check('include', between(include.start!, include.qualifiedIdentifier().stop!), [
      ...(includeVersion === null ? [] : [{ clause: 'version', span: spanOf(includeVersion) }]),
      ...(called === null ? [] : [{ clause: 'called', span: spanOf(called) }]),
    ]);
    return {
      span: spanOf(include),
      library: libraryName(include.qualifiedIdentifier()),
      version: includeVersion === null ? null : text(includeVersion.STRING()),
      // Without `called`, as in CQL. Read without reporting: `libraryName` has reported a bad escape in it.
      shortName: called === null ? decodeText(nameToken(include.qualifiedIdentifier().identifier()), file, () => {}) : name(called.identifier()),
    };
  });
  const shortNames: ShortNames = partCtx !== null ? 'any' : new Set(includes.map((include) => include.shortName.value));

  const statements: StatementNode[] = [];
  // One list, in the order written: the definitions section adds no level to the tree (R-DEF-1).
  let last = libraryEnd;
  for (const child of ctx.children ?? []) {
    const inside = child instanceof DefinitionsSectionContext ? child.statement() : child instanceof StatementContext ? [child] : [];
    for (const statementCtx of inside) {
      statements.push(statement(statementCtx));
      declaration = null;
    }
    if (child instanceof DefinitionsSectionContext || child instanceof StatementContext || child instanceof PartsDeclarationContext || child instanceof IncludeDefinitionContext) last = child.stop ?? last;
  }
  const tree: ProgramNode = {
    span: between(ctx.start!, last),
    languageVersion: { span: between(ctx.start!, ctx.NUMBER().symbol), value: Number(ctx.NUMBER().symbol.text) },
    library,
    ...(partNode === null ? {} : { part: partNode }),
    ...(partsLists[0] === undefined ? {} : { parts: partsLists[0] }),
    ...(includes.length === 0 ? {} : { includes }),
    statements,
  };
  return { tree, diagnostics };
}
