import type { ParserRuleContext } from 'antlr4ng';
import { helpers } from './evidence';
import {
  ChoiceItemContext,
  GroupItemContext,
  RecommendItemContext,
  RootDeclarationContext,
  RootGroupContext,
  StepItemContext,
  StopItemContext,
} from './grammar/generated/PplParser';
import type {
  AnnotationContext,
  ExpressionContext,
  IdentifierContext,
  NodeItemContext,
  SequenceDeclarationContext,
} from './grammar/generated/PplParser';
import { shownName, spanBetween } from './text';
import type { FoundClause, TreeTools } from './text';
import type { RecommendNode, RootNode, RouteKind, RouteNode, SequenceNode, StopNode } from './tree';

type Named = ParserRuleContext & { identifier(): IdentifierContext; annotation(): AnnotationContext[] };

function builders(tools: TreeTools) {
  const { file, report, check, annotations, condition } = tools;
  const { spanOf, name, ref, word, words } = helpers(tools);

  /** A node that holds `items`: its stops, its recommend lines and the nodes inside it. */
  const node = <K extends RouteKind>(kind: K, ctx: Named, when: ExpressionContext | null, items: readonly NodeItemContext[]): RouteNode<K> => {
    const stops: StopNode[] = [];
    const recommends: RecommendNode[] = [];
    const children: RouteNode[] = [];
    // The condition and the node's own rationale and cites are built first, so that diagnostics come in the order of the text.
    const built = when === null ? null : condition(when);
    const { clauses, rationale, cites } = annotations(ctx.annotation());
    check(kind, head(ctx), clauses);
    const found: FoundClause[] = [];
    for (const item of items) {
      const span = spanOf(item);
      if (item instanceof StopItemContext) {
        const stop = annotations(item.annotation());
        check('stop when', span, stop.clauses);
        stops.push({ span, condition: condition(item.expression()), rationale: stop.rationale, cites: stop.cites });
      } else if (item instanceof RecommendItemContext) {
        const target = ref(item.reference());
        recommends.push({ span, name: target });
        // Two lines for one recommendation in one node are a repeat (R-SHAPE-5).
        found.push({ clause: 'recommend', span, key: shownName(target) });
      } else if (item instanceof StepItemContext) {
        children.push(node('step', item, item.expression(), item.nodeItem()));
      } else if (item instanceof GroupItemContext) {
        children.push(node('group', item, null, item.nodeItem()));
      } else if (item instanceof ChoiceItemContext) {
        const own = annotations(item.annotation());
        check('choice', head(item), own.clauses);
        const options = item.optionDeclaration().map((option) => node('option', option, option.expression(), option.nodeItem()));
        const choice: RouteNode<'choice'> = { kind: 'choice', span, name: name(item.identifier()), when: null, rationale: own.rationale, cites: own.cites, stops: [], recommends: [], children: options };
        if (options.length < 2) {
          const has = options.length === 0 ? 'none' : 'one';
          report('CHOICE_TOO_FEW_OPTIONS', head(item), `A choice needs two options or more, and "${choice.name.value}" has ${has}. For one route, write a step.`);
        }
        children.push(choice);
      }
    }
    check('node', head(ctx), found);
    return { kind, span: spanOf(ctx), name: name(ctx.identifier()), when: built, rationale, cites, stops, recommends, children };
  };

  /** From the first word of a node to the end of its name. */
  const head = (ctx: Named) => spanBetween(file, ctx.start!, ctx.identifier().stop!);

  const root = (ctx: RootDeclarationContext): RootNode => node('root', ctx, ctx.expression(), ctx.nodeItem());

  /** `group "Label" { … }` at the top level: it holds roots and other such groups. */
  const rootGroup = (ctx: RootGroupContext): RouteNode<'group'> => {
    const { clauses, rationale, cites } = annotations(ctx.annotation());
    check('group', head(ctx), clauses);
    return {
    kind: 'group',
    span: spanOf(ctx),
    name: name(ctx.identifier()),
    when: null,
    rationale,
    cites,
    stops: [],
    recommends: [],
    children: ctx.children.flatMap((child): RouteNode[] =>
      child instanceof RootDeclarationContext ? [root(child)] : child instanceof RootGroupContext ? [rootGroup(child)] : [],
    ),
    };
  };

  const sequence = (ctx: SequenceDeclarationContext, list: readonly AnnotationContext[]): SequenceNode => {
    const nameCtx = ctx.identifier();
    const [event, other] = ctx.reference();
    const { clauses, rationale, cites } = annotations(list);
    check('sequence', spanBetween(file, ctx.start!, nameCtx.stop!), clauses);
    const last = list.at(-1)?.stop ?? ctx.stop!;
    return {
      kind: 'sequence',
      span: spanBetween(file, ctx.start!, last),
      name: name(nameCtx),
      event: ref(event!),
      order: word<'after' | 'before'>(words(ctx)[1]!),
      other: ref(other!),
      rationale,
      cites,
    };
  };

  return { root, rootGroup, sequence };
}

/** `root "Name" when <condition> { … }` and everything inside it (care-plan shape design, section 6). */
export const buildRoot = (ctx: RootDeclarationContext, tools: TreeTools): RootNode => builders(tools).root(ctx);

export const buildRootGroup = (ctx: RootGroupContext, tools: TreeTools): RouteNode<'group'> => builders(tools).rootGroup(ctx);

/** `sequence "Name": "Event Q" after "Event P"` with the `rationale` and `cites` that follow it (R-SEQ-1). */
export const buildSequence = (ctx: SequenceDeclarationContext, annotations: readonly AnnotationContext[], tools: TreeTools): SequenceNode =>
  builders(tools).sequence(ctx, annotations);
