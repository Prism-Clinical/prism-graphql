import type { TerminalNode } from 'antlr4ng';
import { helpers } from './evidence';
import {
  ExpressionDefinitionContext,
  FindingHeadingContext,
  FindingLabelContext,
  NoConditionsContext,
  RecommendationActionContext,
  RecommendationByRoutesContext,
  RecommendationDirectionContext,
  RecommendationExcludedContext,
  RecommendationIndicatedContext,
  RecommendationOverridesContext,
  RecommendationRequiresContext,
  RecommendationReviewContext,
  RecommendationSafetyContext,
  RecommendationStrengthContext,
  UndecidedConditionsContext,
} from './grammar/generated/PplParser';
import type {
  AnnotationContext,
  ApplicabilityDeclarationContext,
  ConditionListContext,
  FindingDeclarationContext,
  FindingUrgencyContext,
  RecommendationDeclarationContext,
  SomeConditionsContext,
  UndecidedDeclarationContext,
} from './grammar/generated/PplParser';
import { spanBetween } from './text';
import type { FoundClause, TreeTools } from './text';
import type {
  ApplicabilityNode,
  ConditionListNode,
  DefineNode,
  FindingNode,
  RecommendationNode,
  TextNode,
  UndecidedItemNode,
  UndecidedType,
} from './tree';

/** `define "Name": <condition>` or `applicability "Name": <condition>`, with the annotations that follow it. */
export function buildRule(
  ctx: ExpressionDefinitionContext | ApplicabilityDeclarationContext,
  annotations: readonly AnnotationContext[],
  tools: TreeTools,
): DefineNode | ApplicabilityNode {
  const { name } = helpers(tools);
  const kind = ctx instanceof ExpressionDefinitionContext ? 'define' : 'applicability';
  const { clauses, rationale, cites } = tools.annotations(annotations);
  const last = annotations.at(-1)?.stop ?? ctx.stop!;
  tools.check(kind, spanBetween(tools.file, ctx.start!, ctx.identifier().stop!), clauses);
  return {
    kind,
    span: spanBetween(tools.file, ctx.start!, last),
    name: name(ctx.identifier()),
    condition: tools.condition(ctx.expression()),
    rationale,
    cites,
  };
}

/** `undecided "Name": Type explains '…'`. */
export function buildUndecidedItem(ctx: UndecidedDeclarationContext, tools: TreeTools): UndecidedItemNode {
  const { spanOf, text, name, word } = helpers(tools);
  const explains = ctx.STRING();
  const { clauses, rationale, cites } = tools.annotations(ctx.annotation());
  const found: FoundClause[] = [
    ...explains.map((node) => ({ clause: 'explains', span: spanBetween(tools.file, (ctx.children[ctx.children.indexOf(node) - 1] as TerminalNode).symbol, node.symbol) })),
    ...clauses,
  ];
  tools.check('undecided', spanBetween(tools.file, ctx.start!, ctx.identifier().stop!), found);
  return {
    kind: 'undecided',
    span: spanOf(ctx),
    name: name(ctx.identifier()),
    type: word<UndecidedType>(ctx.undecidedType().start!),
    explains: explains[0] === undefined ? null : text(explains[0]),
    rationale,
    cites,
  };
}

/** `finding "Name": <condition>` with its label, heading and urgency. */
export function buildFinding(ctx: FindingDeclarationContext, tools: TreeTools): FindingNode {
  const { spanOf, text, name } = helpers(tools);
  const found: FoundClause[] = [];
  let label: TextNode | null = null;
  let heading: TextNode | null = null;
  let urgency: FindingNode['urgency'] = null;
  for (const clause of ctx.findingClause()) {
    const span = spanOf(clause);
    if (clause instanceof FindingLabelContext) {
      found.push({ clause: 'label', span });
      label ??= text(clause.STRING());
    } else if (clause instanceof FindingHeadingContext) {
      found.push({ clause: 'heading', span });
      heading ??= text(clause.STRING());
    } else {
      found.push({ clause: 'urgency', span });
      urgency ??= { span, undecided: name((clause as FindingUrgencyContext).undecidedReference().identifier()) };
    }
  }
  const { clauses, rationale, cites } = tools.annotations(ctx.annotation());
  tools.check('finding', spanBetween(tools.file, ctx.start!, ctx.identifier().stop!), [...found, ...clauses]);
  return { kind: 'finding', span: spanOf(ctx), name: name(ctx.identifier()), condition: tools.condition(ctx.expression()), label, heading, urgency, rationale, cites };
}

/** `recommendation "Name"` with every clause. A clause that is not written is null. */
export function buildRecommendation(ctx: RecommendationDeclarationContext, tools: TreeTools): RecommendationNode {
  const { spanOf, text, name, word, words } = helpers(tools);
  const { report } = tools;
  const found: FoundClause[] = [];

  const list = (c: ConditionListContext): ConditionListNode => {
    const span = spanOf(c);
    if (c instanceof NoConditionsContext) return { kind: 'none', span };
    if (c instanceof UndecidedConditionsContext) return { kind: 'undecidedList', span, name: name(c.identifier()) };
    return { kind: 'conditions', span, conditions: (c as SomeConditionsContext).expression().map(tools.condition) };
  };

  let action: RecommendationNode['action'] = null;
  let direction: RecommendationNode['direction'] = null;
  let strength: RecommendationNode['strength'] = null;
  let indicated: RecommendationNode['indicated'] = null;
  let requires: RecommendationNode['requires'] = null;
  let excluded: RecommendationNode['excluded'] = null;
  let overrides: TextNode[] | null = null;
  let safety: RecommendationNode['safety'] = null;
  let review: RecommendationNode['review'] = null;

  for (const clause of ctx.recommendationClause()) {
    const span = spanOf(clause);
    if (clause instanceof RecommendationActionContext) {
      found.push({ clause: 'action', span });
      action ??= { span, kind: word(words(clause)[1]!), text: text(clause.STRING()) };
    } else if (clause instanceof RecommendationDirectionContext) {
      found.push({ clause: 'direction', span });
      direction ??= word(words(clause)[1]!);
    } else if (clause instanceof RecommendationStrengthContext) {
      found.push({ clause: 'strength', span });
      const quoted = clause.STRING();
      const wordsNode = quoted === null ? null : text(quoted);
      if (wordsNode !== null && wordsNode.value.trim() === '') {
        report('SYNTAX_ERROR', wordsNode.span, "A strength quotes the source's own words. If the source does not say, write 'strength none'.");
      }
      strength ??= { span, words: wordsNode };
    } else if (clause instanceof RecommendationIndicatedContext || clause instanceof RecommendationByRoutesContext) {
      const node: NonNullable<RecommendationNode['indicated']> =
        clause instanceof RecommendationIndicatedContext ? { kind: 'when', span, condition: tools.condition(clause.expression()) } : { kind: 'routes', span };
      if (indicated !== null && indicated.kind !== node.kind) {
        // R-SHAPE-21. The same form twice is an ordinary repeated clause.
        report('SYNTAX_ERROR', span, "A recommendation has 'indicated when' or 'indicated by routes', never both.", indicated.span);
      } else {
        found.push({ clause: node.kind === 'when' ? 'indicated when' : 'indicated by routes', span });
      }
      indicated ??= node;
    } else if (clause instanceof RecommendationRequiresContext) {
      found.push({ clause: 'requires', span });
      const node = list(clause.conditionList());
      requires ??= node;
    } else if (clause instanceof RecommendationExcludedContext) {
      found.push({ clause: 'excluded when', span });
      const node = list(clause.conditionList());
      excluded ??= node;
    } else if (clause instanceof RecommendationOverridesContext) {
      found.push({ clause: 'overrides', span });
      const names = clause.identifier().map(name);
      names.forEach((n, i) => {
        if (names.findIndex((other) => other.value === n.value) < i) report('SYNTAX_ERROR', n.span, `"${n.value}" is listed twice in this 'overrides'.`);
      });
      overrides ??= names;
    } else if (clause instanceof RecommendationSafetyContext) {
      found.push({ clause: 'safety', span });
      const reference = clause.undecidedReference();
      const id = clause.STRING();
      safety ??=
        reference !== null
          ? { kind: 'undecided', span, name: name(reference.identifier()) }
          : id !== null
            ? { kind: 'checks', span, id: text(id), version: text(clause.versionSpecifier()!.STRING()) }
            : { kind: 'none', span };
    } else if (clause instanceof RecommendationReviewContext) {
      found.push({ clause: 'review', span });
      review ??= { span, withPatient: words(clause).length > 2 };
    }
  }

  const head = spanBetween(tools.file, ctx.start!, ctx.identifier().stop!);
  if (indicated === null) {
    report('MISSING_CLAUSE', head, "This recommendation has neither 'indicated when' nor 'indicated by routes'. It needs exactly one of them.");
  }
  const { clauses, rationale, cites } = tools.annotations(ctx.annotation());
  tools.check('recommendation', head, [...found, ...clauses]);

  return {
    kind: 'recommendation',
    span: spanOf(ctx),
    name: name(ctx.identifier()),
    action,
    direction,
    strength,
    indicated,
    requires,
    excluded,
    overrides,
    safety,
    review,
    rationale,
    cites,
  };
}
