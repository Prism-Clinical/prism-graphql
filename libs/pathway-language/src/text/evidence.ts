import type { ParserRuleContext, TerminalNode, Token } from 'antlr4ng';
import { LIMIT_LENGTH_WORDS } from '../time';
import { buildQuantity, buildWholeLength, refusedLengthWord } from './conditions';
import {
  AdmitEncounterContext,
  AdmitEpisodeContext,
  EvidenceEstablishedContext,
  EvidenceSelectionContext,
  SelectAdmitContext,
  SelectAskContext,
  SelectConceptContext,
  SelectCorrectionsContext,
  SelectCountsFromContext,
  SelectCurrentContext,
  SelectDuringContext,
  SelectNotWithinContext,
  SelectPolicyContext,
  SelectRecordsContext,
  SelectSourcesContext,
  SelectUseContext,
} from './grammar/generated/PplParser';
import type {
  AdmitKindContext,
  CountsWhenMissingContext,
  CriterionContext,
  EvidenceDeclarationContext,
  EvidenceRefutedContext,
  IdentifierContext,
  QuantityContext,
  ReferenceContext,
  SelectionClauseContext,
} from './grammar/generated/PplParser';
import type { Span } from './span';
import { asTexts, buildReference, decodeText, nameToken, reportRepeats, shownName, spanBetween } from './text';
import type { FoundClause, TreeTools } from './text';
import type {
  AdmitNode,
  AfterEventNode,
  AskNode,
  CriterionNode,
  DuringNode,
  EvidenceNode,
  NameRef,
  QuantityNode,
  RecordClass,
  SelectionNode,
  TextNode,
  UseNode,
  UsePairNode,
  VersionedNode,
  WordNode,
} from './tree';

/** The small helpers every clause builder needs, bound to one file and one place for diagnostics. */
export function helpers({ file, report }: Pick<TreeTools, 'file' | 'report'>) {
  const spanOf = (node: ParserRuleContext | TerminalNode): Span =>
    'symbol' in node ? spanBetween(file, node.symbol, node.symbol) : spanBetween(file, node.start!, node.stop!);
  const text = (node: TerminalNode): TextNode => decodeText(node.symbol, file, report);
  const name = (id: IdentifierContext): TextNode => decodeText(nameToken(id), file, report);
  /** A name that refers to a definition. */
  const ref = (ctx: ReferenceContext): NameRef => buildReference(ctx, file, report);
  const word = <W extends string>(token: Token): WordNode<W> => ({ span: spanBetween(file, token, token), value: token.text as W });
  /** The keyword tokens directly inside `ctx`, in order. */
  const words = (ctx: ParserRuleContext): Token[] =>
    ctx.children.flatMap((child) => ('symbol' in child && /^[a-z]/.test((child as TerminalNode).symbol.text ?? '') ? [(child as TerminalNode).symbol] : []));
  return { spanOf, text, name, ref, word, words };
}

const NOT_ON_EVENT = (clause: string): string => `'${clause}' is a clause of evidence and of a reading. An event cannot have it.`;

/**
 * Builds the clauses that select records: `policy` to `admit`, `current within`, `counts from`, `not within`,
 * `during`, `use` and `ask` with its `settles`. `evidence` uses it here, and `reading` and `event` in P1.8b.
 *
 * Returns the node fields and the clauses found, for the caller's check against the clause list. When a clause
 * that may appear once is written twice, the first is kept.
 */
export function buildSelection(
  clauses: readonly SelectionClauseContext[],
  tools: TreeTools,
  owner: 'evidence' | 'reading' | 'event' = 'evidence',
): { selection: SelectionNode; found: FoundClause[] } {
  const anOwner = owner === 'event' ? 'an event' : `a ${owner}`;
  const { file, report } = tools;
  const { spanOf, text, ref, word, words } = helpers(tools);
  const found: FoundClause[] = [];

  const versioned = (clause: SelectPolicyContext | SelectRecordsContext | SelectCorrectionsContext): VersionedNode => ({
    span: spanOf(clause),
    id: text(clause.STRING()),
    version: text(clause.versionSpecifier().STRING()),
  });

  /** A length of time in hours, days or weeks. */
  const duration = (ctx: QuantityContext, clause: string): QuantityNode => {
    const quantity = buildQuantity(ctx, file, report);
    const unit = quantity.unit;
    // Months, years and seconds were refused by name just above.
    const named = unit !== null && !unit.quoted && refusedLengthWord(unit.value) !== null;
    if (!named && (unit === null || unit.quoted || !LIMIT_LENGTH_WORDS.has(unit.value))) {
      report('SYNTAX_ERROR', quantity.span, `'${clause}' takes a length of time in hours, days or weeks, such as 5 days.`);
    }
    return quantity;
  };

  const afterEvent = (clause: SelectCountsFromContext | SelectNotWithinContext, label: string): AfterEventNode => ({
    span: spanOf(clause),
    quantity: duration(clause.quantity(), label),
    event: ref(clause.reference()),
    countsWhenMissing: (clause.countsWhenMissing() as CountsWhenMissingContext | null) !== null,
  });

  const admit = (clause: SelectAdmitContext): AdmitNode => {
    let episode: AdmitNode['episode'] = null;
    let encounter: AdmitNode['encounter'] = null;
    let kinds: AdmitNode['kinds'] = null;
    for (const rule of clause.admitRule()) {
      const [first, second] = words(rule);
      const twice = (earlier: unknown): boolean => {
        if (earlier !== null) report('SYNTAX_ERROR', spanOf(rule), `'${first!.text}' is written twice in this 'admit'.`);
        return earlier !== null;
      };
      if (rule instanceof AdmitEpisodeContext) {
        if (!twice(episode)) episode = word(second!);
        // Time addendum, R-HIST-7.
        if (second!.text === 'earlier' && owner !== 'evidence') {
          const message = `'episode earlier' is for evidence only. On ${anOwner}, two earlier episodes would give two values, and no rule says how to join them.`;
          report('SYNTAX_ERROR', spanBetween(file, second!, second!), message);
        }
      } else if (rule instanceof AdmitEncounterContext) {
        if (!twice(encounter)) encounter = word(second!);
      } else if (!twice(kinds)) {
        kinds = { span: spanOf(rule), values: (rule as AdmitKindContext).STRING().map(text) };
      }
    }
    // Time addendum, R-HIST-6.
    if (episode !== null && episode.value !== 'same' && encounter?.value === 'same') {
      const why = episode.value === 'earlier' ? 'it could match nothing' : "it would say no more than 'episode same'";
      report('SYNTAX_ERROR', episode.span, `'episode ${episode.value}' goes with 'encounter any' only. With 'encounter same' ${why}.`);
    }
    if (kinds !== null) reportRepeats(asTexts(kinds.values), 'kind', report);
    // R-LANG-6: there is no default, because a default would decide which records count without telling the author.
    const parts: [unknown, string, string][] = [
      [episode, 'episode', "Write 'episode same', 'episode any' or 'episode earlier'."],
      [encounter, 'encounter', "Write 'encounter same' or 'encounter any'."],
      [kinds, 'kind', "Write 'kind' and the kinds of record that count, or 'kind none'."],
    ];
    for (const [written, part, how] of parts) {
      if (written === null) report('MISSING_CLAUSE', spanOf(clause), `This 'admit' has no '${part}'. An 'admit' always states the episode, the encounter and the kind. ${how}`);
    }
    return { span: spanOf(clause), episode, encounter, kinds };
  };

  const during = (clause: SelectDuringContext): DuringNode => {
    const [, which] = words(clause);
    // R-PREG-5, for the reason of R-HIST-7.
    if (which!.text === 'earlier' && owner !== 'evidence') {
      const message = `'during earlier' is for evidence only. On ${anOwner}, two earlier periods would give two values, and no rule says how to join them.`;
      report('SYNTAX_ERROR', spanBetween(file, which!, which!), message);
    }
    const through = clause.quantity();
    return {
      span: spanOf(clause),
      which: which!.text as DuringNode['which'],
      period: ref(clause.reference()),
      through: through === null ? null : buildWholeLength(through, file, report, 'through'),
    };
  };

  const use = (clause: SelectUseContext): UseNode => {
    const [, choiceToken, only] = words(clause);
    const choice = word<UseNode['choice']['value']>(choiceToken!);
    const pairs: UsePairNode[] = [];
    // Disagreement handling, R-DIS-8: the classes come from 'established when' and 'refuted when'.
    if (only !== undefined && owner !== 'evidence') {
      const message = `'only when' goes on evidence only. Its classes, established, refuted and indeterminate, exist only for evidence, and ${anOwner} has none.`;
      report('SYNTAX_ERROR', spanBetween(file, only, clause.stop!), message);
      const written = clause.usePair().map((pair): UsePairNode => {
        const [later, earlier] = pair.useClass().map((c) => word<RecordClass>(c.start!));
        return { span: spanOf(pair), later: later!, earlier: earlier! };
      });
      return { span: spanOf(clause), choice, onlyWhen: written };
    }
    for (const pair of clause.usePair()) {
      const [later, earlier] = pair.useClass().map((c) => word<RecordClass>(c.start!));
      const node: UsePairNode = { span: spanOf(pair), later: later!, earlier: earlier! };
      if (node.later.value === node.earlier.value) {
        report('SYNTAX_ERROR', node.span, `The two classes of a pair must differ. A record that is ${node.later.value} does not replace another that is ${node.earlier.value}.`);
      }
      pairs.push(node);
    }
    reportRepeats(asTexts(pairs.map((p) => ({ span: p.span, value: `${p.later.value} follows ${p.earlier.value}` }))), 'only when', report);
    if (only !== undefined && choice.value !== 'latest') {
      const last = clause.stop!;
      report('SYNTAX_ERROR', spanBetween(file, only, last), `'only when' goes with 'use latest', not with 'use ${choice.value}'.`);
    }
    return { span: spanOf(clause), choice, ...(only === undefined ? {} : { onlyWhen: pairs }) };
  };

  const ask = (clause: SelectAskContext): AskNode => {
    const [question, ...answers] = clause.STRING().map(text);
    const settles = clause.settlesClause();
    const causes = settles === null ? [] : settles.settledCause().map((cause) => word(cause.start!));
    reportRepeats(asTexts(answers), 'answers', report);
    reportRepeats(asTexts(causes), 'settles', report);
    return { span: spanOf(clause), question: question!, answers, settles: settles === null ? null : { span: spanOf(settles), causes } };
  };

  const selection: { -readonly [K in keyof SelectionNode]: SelectionNode[K] } & { notWithin: AfterEventNode[]; during?: DuringNode } = {
    policy: null,
    records: null,
    sources: null,
    concept: null,
    corrections: null,
    admit: null,
    currentWithin: null,
    countsFrom: null,
    notWithin: [],
    use: null,
    ask: null,
  };
  for (const clause of clauses) {
    const span = spanOf(clause);
    if (clause instanceof SelectPolicyContext) {
      found.push({ clause: 'policy', span });
      selection.policy ??= versioned(clause);
    } else if (clause instanceof SelectRecordsContext) {
      found.push({ clause: 'records', span });
      selection.records ??= versioned(clause);
    } else if (clause instanceof SelectSourcesContext) {
      found.push({ clause: 'sources', span });
      if (selection.sources === null) {
        selection.sources = { span, values: clause.STRING().map(text) };
        reportRepeats(asTexts(selection.sources.values), 'sources', report);
      }
    } else if (clause instanceof SelectConceptContext) {
      found.push({ clause: 'concept', span });
      selection.concept ??= ref(clause.reference());
    } else if (clause instanceof SelectCorrectionsContext) {
      found.push({ clause: 'corrections', span });
      selection.corrections ??= versioned(clause);
    } else if (clause instanceof SelectAdmitContext) {
      found.push({ clause: 'admit', span });
      selection.admit ??= admit(clause);
    } else if (clause instanceof SelectCurrentContext) {
      found.push({ clause: 'current within', span });
      selection.currentWithin ??= { span, quantity: duration(clause.quantity(), 'current within') };
      // R-TIME-5, R-EVT-1.
      if (owner === 'event') {
        const message = `An event cannot have 'current within'. An event has two dates, when it happened and the date of its record, and nothing would say which one the limit uses. For "not too long ago", write a limit on '.elapsed' in a define, such as: define "Recent": "Event".elapsed <= 30 days`;
        report('SYNTAX_ERROR', span, message);
      }
    } else if (clause instanceof SelectCountsFromContext) {
      found.push({ clause: 'counts from', span });
      selection.countsFrom ??= afterEvent(clause, 'counts from');
      if (owner === 'event') report('SYNTAX_ERROR', span, NOT_ON_EVENT('counts from'));
    } else if (clause instanceof SelectNotWithinContext) {
      const node = afterEvent(clause, 'not within');
      found.push({ clause: 'not within', span, key: `after ${shownName(node.event)}` });
      selection.notWithin.push(node);
      if (owner === 'event') report('SYNTAX_ERROR', span, NOT_ON_EVENT('not within'));
    } else if (clause instanceof SelectDuringContext) {
      found.push({ clause: 'during', span });
      selection.during ??= during(clause);
    } else if (clause instanceof SelectUseContext) {
      found.push({ clause: 'use', span });
      selection.use ??= use(clause);
    } else if (clause instanceof SelectAskContext) {
      found.push({ clause: 'ask', span });
      selection.ask ??= ask(clause);
    }
  }
  // R-PREG-5. 'episode any' with 'encounter same' was refused above, and a part that is missing was reported there.
  const episode = selection.admit?.episode ?? null;
  if (selection.during !== undefined && episode !== null && episode.value !== 'any') {
    const message = `'during' goes with 'admit episode any, encounter any' only. 'episode ${episode.value}' and 'during' would both say which time a record must be from, and they could disagree.`;
    report('SYNTAX_ERROR', selection.during.span, message, episode.span);
  }
  return { selection, found };
}

/**
 * Builds one `evidence` statement.
 *
 * The tree keeps clauses under fixed names, so the order they were written in does not matter (R-LANG-11).
 */
export function buildEvidence(ctx: EvidenceDeclarationContext, tools: TreeTools): EvidenceNode {
  const { spanOf, text, name, ref } = helpers(tools);
  const nameNode = name(ctx.identifier());
  const head = spanBetween(tools.file, ctx.start!, ctx.identifier().stop!);
  const undecidedCtx = ctx.undecidedReference();

  const criterion = (c: CriterionContext): CriterionNode => {
    const reference = c.undecidedReference();
    if (reference !== null) return { kind: 'undecided', span: spanOf(c), name: ref(reference.reference()) };
    return { kind: 'equals', span: spanOf(c), field: name(c.identifier()!), value: text(c.STRING()!) };
  };

  const { selection, found } = buildSelection(
    ctx.evidenceClause().flatMap((clause) => (clause instanceof EvidenceSelectionContext ? [clause.selectionClause()] : [])),
    tools,
  );
  let established: CriterionNode | null = null;
  let refuted: CriterionNode | null = null;
  for (const clause of ctx.evidenceClause()) {
    if (clause instanceof EvidenceSelectionContext) continue;
    const isEstablished = clause instanceof EvidenceEstablishedContext;
    found.push({ clause: isEstablished ? 'established when' : 'refuted when', span: spanOf(clause) });
    const node = criterion((clause as EvidenceEstablishedContext | EvidenceRefutedContext).criterion());
    if (isEstablished) established ??= node;
    else refuted ??= node;
  }
  found.sort((a, b) => a.span.start.line - b.span.start.line || a.span.start.column - b.span.start.column);

  const { clauses, rationale, cites } = tools.annotations(ctx.annotation());
  if (undecidedCtx === null) {
    tools.check('evidence', head, [...found, ...clauses]);
  } else {
    // Undecided evidence has no rule yet, so nothing can be written about its records (spec 5.3).
    for (const { clause, span } of found) {
      const message =
        clause === 'ask'
          ? `A question needs a written evidence rule, and "${nameNode.value}" is undecided. Write the rule first, or take the question out.`
          : `"${nameNode.value}" is undecided, so it has no clauses yet. Take '${clause}' out, or write the whole evidence rule in place of 'undecided'.`;
      tools.report('SYNTAX_ERROR', span, message);
    }
    tools.check('undecided evidence', head, clauses);
  }

  return {
    kind: 'evidence',
    span: spanOf(ctx),
    name: nameNode,
    undecided: undecidedCtx === null ? null : ref(undecidedCtx.reference()),
    ...selection,
    established,
    refuted,
    rationale,
    cites,
  };
}
