import { READING_LENGTH_WORDS } from '../time';
import { buildQuantity, refusedLengthWord } from './conditions';
import { helpers, buildSelection } from './evidence';
import {
  EventCriterionContext,
  EventDatedByContext,
  EventElapsedContext,
  EventSelectionContext,
  ReadingAdvancesContext,
  ReadingCriterionContext,
  ReadingReachesContext,
  ReadingSelectionContext,
  ReadingUnitContext,
  ReadingValueContext,
} from './grammar/generated/PplParser';
import type {
  AnnotationContext,
  EventDeclarationContext,
  KnownDeclarationContext,
  OnlyOneDeclarationContext,
  ReadingDeclarationContext,
} from './grammar/generated/PplParser';
import type { Span } from './span';
import { asNames, asTexts, reportRepeats, shownName, spanBetween } from './text';
import type { FoundClause, TreeTools } from './text';
import type { EventNode, KnownNode, OnlyOneNode, ReadingAtNode, ReadingNode } from './tree';

const byPosition = (a: { span: Span }, b: { span: Span }): number => a.span.start.line - b.span.start.line || a.span.start.column - b.span.start.column;

/** `established when` and `refuted when` belong to evidence; a reading or an event has no such rule (R-READ-1, R-EVT-1). */
const criterionMessage = (word: string, owner: string): string =>
  `'${word} when' belongs to evidence. ${owner} has a value, not a yes or a no, so take the clause out.`;

/** Builds one `reading` statement, or its short form `reading "N": "Reading" at "Event"`. */
export function buildReading(ctx: ReadingDeclarationContext, tools: TreeTools): ReadingNode | ReadingAtNode {
  const { file, report } = tools;
  const { spanOf, name, ref } = helpers(tools);
  const nameNode = name(ctx.identifier());
  const [readingRef, eventRef] = ctx.reference();

  if (readingRef !== undefined) {
    // Time addendum, R-AT-1: every clause comes from the reading it names.
    const reading = ref(readingRef);
    const first = [...ctx.readingClause(), ...ctx.annotation()].map((clause) => ({ span: spanOf(clause), word: clause.start!.text! })).sort(byPosition)[0];
    if (first !== undefined) {
      const message = `The short form 'reading "N": "Reading" at "Event"' takes no clause. Its clauses are those of ${shownName(reading)}. Take '${first.word}' and what follows it out.`;
      report('SYNTAX_ERROR', first.span, message);
    }
    return { kind: 'reading at', span: spanBetween(file, ctx.start!, eventRef!.stop!), name: nameNode, reading, event: ref(eventRef!) };
  }

  const clauses = ctx.readingClause();
  const { selection, found } = buildSelection(
    clauses.flatMap((clause) => (clause instanceof ReadingSelectionContext ? [clause.selectionClause()] : [])),
    tools,
    'reading',
  );
  let unit: ReadingNode['unit'] = null;
  let value: ReadingNode['value'] = null;
  let advances: ReadingNode['advances'] = null;
  let reaches: ReadingNode['reaches'] = null;
  /** The name after `while`, which is required (R-ADV-0). */
  const during = (clause: ReadingAdvancesContext | ReadingReachesContext, id: ReturnType<ReadingAdvancesContext['reference']>, form: string, example: string) => {
    if (id === null) {
      report('SYNTAX_ERROR', spanOf(clause), `'${form}' needs 'while' and the name of a define, such as: ${example} while "Still counting". Without it the reading would go on growing after what it counts has ended.`);
    }
    return id === null ? null : ref(id);
  };
  for (const clause of clauses) {
    const span = spanOf(clause);
    if (clause instanceof ReadingUnitContext) {
      found.push({ clause: 'unit', span });
      const step = buildQuantity(clause.quantity(), file, report);
      const u = clause.unit();
      const quoted = u.STRING();
      // R-READ-2: the calendar words a reading converts between are days and weeks; any other unit is UCUM text.
      for (const written of [u, clause.quantity().unit()]) {
        const plain = written === null || written.STRING() !== null ? '' : written.start!.text!;
        // Months, years and seconds in the step are refused by name where the quantity is read, just above.
        const refused = written !== u && refusedLengthWord(plain) !== null;
        if (plain !== '' && !refused && !READING_LENGTH_WORDS.has(plain)) {
          report('SYNTAX_ERROR', spanOf(written!), `A reading is held in 'days' or 'weeks', or in a UCUM unit in single quotes such as 'mm[Hg]'. '${plain}' is neither.`);
        }
      }
      unit ??= {
        span,
        unit: { span: spanOf(u), value: quoted === null ? u.start!.text! : helpers(tools).text(quoted).value, quoted: quoted !== null },
        step,
      };
    } else if (clause instanceof ReadingValueContext) {
      found.push({ clause: 'value', span });
      value ??= name(clause.identifier());
    } else if (clause instanceof ReadingAdvancesContext) {
      found.push({ clause: 'advances daily', span });
      const node = { span, while: during(clause, clause.reference(), 'advances daily', 'advances daily') };
      advances ??= node;
    } else if (clause instanceof ReadingReachesContext) {
      found.push({ clause: 'reaches', span });
      const node = { span, quantity: buildQuantity(clause.quantity(), file, report), on: name(clause.identifier()), while: during(clause, clause.reference(), 'reaches', 'reaches 10 weeks on plannedEnd') };
      reaches ??= node;
    } else if (clause instanceof ReadingCriterionContext) {
      report('SYNTAX_ERROR', span, criterionMessage(clause.start!.text!, 'A reading'));
    }
  }
  // Time addendum, R-DUE-1: a reading has 'advances daily' or 'reaches', or neither, and 'reaches' takes no 'value'.
  if (reaches !== null && advances !== null) {
    report('SYNTAX_ERROR', reaches.span, "A reading has 'advances daily' or 'reaches', never both. Both say how the value grows from day to day. Take one out.", advances.span);
  }
  if (reaches !== null && value !== null) {
    const valueSpan = found.find((f) => f.clause === 'value')!.span;
    report('SYNTAX_ERROR', valueSpan, "A reading with 'reaches' takes no 'value'. Its value is worked out from the date field after 'on', not read from a number of the record.", reaches.span);
  }

  const annotations = tools.annotations(ctx.annotation());
  tools.check('reading', spanBetween(file, ctx.start!, ctx.identifier().stop!), [...found, ...annotations.clauses].sort(byPosition));
  return { kind: 'reading', span: spanOf(ctx), name: nameNode, ...selection, unit, value, advances, reaches, rationale: annotations.rationale, cites: annotations.cites };
}

/** Builds one `event` statement. */
export function buildEvent(ctx: EventDeclarationContext, tools: TreeTools): EventNode {
  const { spanOf, name, word } = helpers(tools);
  const clauses = ctx.eventClause();
  const { selection, found } = buildSelection(
    clauses.flatMap((clause) => (clause instanceof EventSelectionContext ? [clause.selectionClause()] : [])),
    tools,
    'event',
  );
  let datedBy: EventNode['datedBy'] = null;
  let elapsed: EventNode['elapsed'] = null;
  for (const clause of clauses) {
    const span = spanOf(clause);
    if (clause instanceof EventDatedByContext) {
      found.push({ clause: 'dated by', span });
      datedBy ??= name(clause.identifier());
    } else if (clause instanceof EventElapsedContext) {
      found.push({ clause: 'elapsed', span });
      elapsed ??= word(clause.stop!);
    } else if (clause instanceof EventCriterionContext) {
      tools.report('SYNTAX_ERROR', span, criterionMessage(clause.start!.text!, 'An event'));
    }
  }
  const annotations = tools.annotations(ctx.annotation());
  // These three were refused by name above, so the clause list is not asked about them again.
  const listed = found.filter((f) => !['counts from', 'not within', 'current within'].includes(f.clause));
  tools.check('event', spanBetween(tools.file, ctx.start!, ctx.identifier().stop!), [...listed, ...annotations.clauses].sort(byPosition));
  return { kind: 'event', span: spanOf(ctx), name: name(ctx.identifier()), ...selection, datedBy, elapsed, rationale: annotations.rationale, cites: annotations.cites };
}

/** Builds `known "Name": "Fact" false when <causes>` (language improvements design, section 5). */
export function buildKnown(ctx: KnownDeclarationContext, annotationList: readonly AnnotationContext[], tools: TreeTools): KnownNode {
  const { file, report } = tools;
  const { name, ref, word } = helpers(tools);
  const nameId = ctx.identifier();
  const falseWhen = ctx.settledCause().map((cause) => word(cause.start!));
  for (const cause of falseWhen) {
    // R-KNOWN-3: this clause can never be a way round a disagreement or an unreadable record.
    if (cause.value === 'conflicting') {
      report('SYNTAX_ERROR', cause.span, "'false when conflicting' cannot be written. When records disagree, the provider must settle it; a plan cannot treat a disagreement as an answer.");
    } else if (cause.value === 'invalid') {
      report('SYNTAX_ERROR', cause.span, "'false when invalid' cannot be written. An unreadable record may hold the answer, so the record must be corrected; a plan cannot treat it as an answer.");
    }
  }
  reportRepeats(asTexts(falseWhen), 'false when', report);
  const { clauses, rationale, cites } = tools.annotations(annotationList);
  tools.check('known', spanBetween(file, ctx.start!, nameId.stop!), clauses);
  const last = annotationList.at(-1)?.stop ?? ctx.stop!;
  return { kind: 'known', span: spanBetween(file, ctx.start!, last), name: name(nameId), fact: ref(ctx.reference()), falseWhen, rationale, cites };
}

/** Builds `only one "Name": "A", "B"` (language improvements design, 8.1). */
export function buildOnlyOne(ctx: OnlyOneDeclarationContext, annotationList: readonly AnnotationContext[], tools: TreeTools): OnlyOneNode {
  const { file, report } = tools;
  const { name, ref } = helpers(tools);
  const head = spanBetween(file, ctx.start!, ctx.identifier().stop!);
  const nameNode = name(ctx.identifier());
  const names = ctx.reference().map(ref);
  if (names.length < 2) {
    report('SYNTAX_ERROR', head, `'only one' needs two names or more, and "${nameNode.value}" has one. With one name there is nothing it could disagree with.`);
  }
  reportRepeats(asNames(names), 'only one', report);
  const { clauses, rationale, cites } = tools.annotations(annotationList);
  tools.check('only one', head, clauses);
  const last = annotationList.at(-1)?.stop ?? ctx.stop!;
  return { kind: 'only one', span: spanBetween(file, ctx.start!, last), name: nameNode, names, rationale, cites };
}
