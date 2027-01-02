import type { TerminalNode } from 'antlr4ng';
import { buildQuantity, isAbove, refusedLengthWord } from './conditions';
import { helpers } from './evidence';
import {
  ExpressionDefinitionContext,
  FindingHeadingContext,
  FindingLabelContext,
  MedicationDoseContext,
  MedicationRouteContext,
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
  DoseAmountContext,
  FindingDeclarationContext,
  FindingUrgencyContext,
  MedicationNoteContext,
  QuantityContext,
  RecommendationDeclarationContext,
  SomeConditionsContext,
  UndecidedDeclarationContext,
} from './grammar/generated/PplParser';
import { asNames, hasVisible, reportRepeats, spanBetween } from './text';
import type { FoundClause, TreeTools } from './text';
import type {
  ApplicabilityNode,
  ConditionListNode,
  DefineNode,
  DoseNode,
  FindingNode,
  MedicationNode,
  NameRef,
  QuantityNode,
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
  const { spanOf, text, name, ref } = helpers(tools);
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
      urgency ??= { span, undecided: ref((clause as FindingUrgencyContext).undecidedReference().reference()) };
    }
  }
  const { clauses, rationale, cites } = tools.annotations(ctx.annotation());
  tools.check('finding', spanBetween(tools.file, ctx.start!, ctx.identifier().stop!), [...found, ...clauses]);
  return { kind: 'finding', span: spanOf(ctx), name: name(ctx.identifier()), condition: tools.condition(ctx.expression()), label, heading, urgency, rationale, cites };
}

/**
 * A dose: one quantity above zero with a quoted unit, or a range of two in one unit (R-MED-3). There is no list of
 * units, and nothing is converted. The two ends are compared only when each is sound by itself.
 */
function buildDose(ctx: DoseAmountContext, tools: TreeTools): DoseNode {
  const { spanOf } = helpers(tools);
  let sound = true;
  const report: TreeTools['report'] = (...problem) => {
    sound = false;
    tools.report(...problem);
  };
  const amount = (c: QuantityContext): QuantityNode => {
    const quantity = buildQuantity(c, tools.file, report);
    const { unit, value, span } = quantity;
    if (unit === null) {
      report('SYNTAX_ERROR', span, "A dose needs a unit in single quotes, such as 100 'mg'.");
    } else if (!unit.quoted) {
      // A month, a year, a second or a millisecond was refused by buildQuantity.
      if (refusedLengthWord(unit.value) === null) report('SYNTAX_ERROR', unit.span, `The unit of a dose is written in single quotes, such as 'mg', and '${unit.value}' is not.`);
    } else if (hasVisible(unit.value) && /\s/.test(unit.value)) {
      report('SYNTAX_ERROR', unit.span, "The unit of a dose cannot have a space in it. Write only the unit, such as 'mg'.");
    }
    if (/^[0.]+$/.test(value)) report('SYNTAX_ERROR', spanOf(c.NUMBER()), 'A dose must be above zero.');
    return quantity;
  };

  const [first, second] = ctx.quantity().map(amount);
  if (second === undefined) return first!;
  const [low, high, span] = [first!, second, spanOf(ctx)];
  if (sound && low.unit!.value !== high.unit!.value) {
    report('SYNTAX_ERROR', span, 'The two ends of a dose range need the same unit, written the same way. Nothing is converted.');
  } else if (sound && isAbove(low.value, high.value)) {
    report('SYNTAX_ERROR', span, `The low end of this dose range, ${low.value}, is above its high end, ${high.value}.`);
  }
  return { kind: 'range', span, low, high };
}

/** `action medication '…'` with its dose, route and note, each as written. */
function buildMedication(ctx: RecommendationActionContext, tools: TreeTools): MedicationNode {
  const { spanOf, text, word, words } = helpers(tools);
  const found: FoundClause[] = [];
  let dose: MedicationNode['dose'] = null;
  let route: MedicationNode['route'] = null;
  let note: MedicationNode['note'] = null;
  for (const clause of ctx.medicationClause()) {
    const span = spanOf(clause);
    if (clause instanceof MedicationDoseContext) {
      found.push({ clause: 'dose', span });
      dose ??= { span, value: buildDose(clause.doseAmount(), tools) };
    } else if (clause instanceof MedicationRouteContext) {
      found.push({ clause: 'route', span });
      route ??= { span, value: text(clause.STRING()) };
    } else {
      found.push({ clause: 'note', span });
      note ??= { span, value: text((clause as MedicationNoteContext).STRING()) };
    }
  }
  const name = ctx.STRING()!;
  tools.check('medication', spanBetween(tools.file, ctx.start!, name.symbol), found);
  return { span: spanOf(ctx), kind: word(words(ctx)[1]!), name: text(name), dose, route, note };
}

/** `recommendation "Name"` with every clause. A clause that is not written is null. */
export function buildRecommendation(ctx: RecommendationDeclarationContext, tools: TreeTools): RecommendationNode {
  const { spanOf, text, name, ref, word, words } = helpers(tools);
  const { report } = tools;
  const found: FoundClause[] = [];

  const list = (c: ConditionListContext, clause: string): ConditionListNode => {
    const span = spanOf(c);
    if (c instanceof NoConditionsContext) return { kind: 'none', span };
    if (c instanceof UndecidedConditionsContext) return { kind: 'undecidedList', span, name: ref(c.reference()) };
    const conditions = (c as SomeConditionsContext).expression().map(tools.condition);
    // R-LANG-17: only conditions that are nothing but a name are compared. `"A" and "A"` is a condition, not a list.
    reportRepeats(asNames(conditions.flatMap((condition) => (condition.kind === 'reference' ? [condition.name] : []))), clause, report);
    return { kind: 'conditions', span, conditions };
  };

  let action: RecommendationNode['action'] = null;
  let direction: RecommendationNode['direction'] = null;
  let strength: RecommendationNode['strength'] = null;
  let indicated: RecommendationNode['indicated'] = null;
  let requires: RecommendationNode['requires'] = null;
  let excluded: RecommendationNode['excluded'] = null;
  let overrides: NameRef[] | null = null;
  let safety: RecommendationNode['safety'] = null;
  let review: RecommendationNode['review'] = null;

  for (const clause of ctx.recommendationClause()) {
    const span = spanOf(clause);
    if (clause instanceof RecommendationActionContext) {
      found.push({ clause: 'action', span });
      const kind = words(clause)[1]!;
      action ??= kind.text === 'medication' ? buildMedication(clause, tools) : { span, kind: word<'education'>(kind), text: text(clause.STRING()!) };
    } else if (clause instanceof RecommendationDirectionContext) {
      found.push({ clause: 'direction', span });
      direction ??= word(words(clause)[1]!);
    } else if (clause instanceof RecommendationStrengthContext) {
      found.push({ clause: 'strength', span });
      const quoted = clause.STRING();
      const wordsNode = quoted === null ? null : text(quoted);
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
      const node = list(clause.conditionList(), 'requires');
      requires ??= node;
    } else if (clause instanceof RecommendationExcludedContext) {
      found.push({ clause: 'excluded when', span });
      const node = list(clause.conditionList(), 'excluded when');
      excluded ??= node;
    } else if (clause instanceof RecommendationOverridesContext) {
      found.push({ clause: 'overrides', span });
      const names = clause.reference().map(ref);
      reportRepeats(asNames(names), 'overrides', report);
      overrides ??= names;
    } else if (clause instanceof RecommendationSafetyContext) {
      found.push({ clause: 'safety', span });
      const reference = clause.undecidedReference();
      const id = clause.STRING();
      safety ??=
        reference !== null
          ? { kind: 'undecided', span, name: ref(reference.reference()) }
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
