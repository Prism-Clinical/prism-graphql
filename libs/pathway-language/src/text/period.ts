import { normalizedExpansion, sortedSet } from '../identity';
import type { IdValue } from '../identity/encode';
import { quote } from '../quote';
import { modelFields, recordModel, type RecordModel } from '../record/models';
import type { ValueSetExpansion } from '../s2/types';
import { lengthInDays, lengthWord } from '../time';
import { buildWholeLength } from './conditions';
import { helpers } from './evidence';
import { PeriodEndsContext, PeriodLastsContext, PeriodOneForEachContext, PeriodStartsContext } from './grammar/generated/PplParser';
import type { PeriodDeclarationContext } from './grammar/generated/PplParser';
import { pinnedId } from './lower-evidence';
import type { NameTable } from './names';
import { reportRepeats, shownName, spanBetween } from './text';
import type { FoundClause, ListItem, Report, TreeTools } from './text';
import type { DuringNode, EventNode, PeriodNode, PeriodStartNode, ProgramNode, QuantityNode, TextNode } from './tree';

/**
 * A timeframe that a care plan describes and names (P6.7n; R-PREG-1, R-PREG-3 to R-PREG-5, R-PREG-11). The language
 * knows nothing of what the timeframe is about: when it starts and ends, and how long it can last, are all lines
 * of the plan. It is read and checked here. It has no effect yet: P6.7o works its dates out and P6.7p applies
 * `during`.
 */

/** The length of a `starts` line as a message writes it, such as `2 weeks` or `length`. Empty for `on`. */
const lengthText = (length: QuantityNode | null, field: TextNode | null): string =>
  length !== null ? `${length.value} ${length.unit?.quoted ? quote(length.unit.value, "'") : (length.unit?.value ?? '')} ` : field !== null ? `${field.value} ` : '';

/** A length in days, as text: an identity holds no number. */
const daysOf = (quantity: QuantityNode): string => {
  const days = quantity.unit === null ? null : lengthInDays(Number(quantity.value), quantity.unit.value);
  if (typeof days !== 'number') throw new Error('invariant: a length of a period that is not in days or weeks was not reported');
  return String(days);
};

/** Builds one `period` statement. */
export function buildPeriod(ctx: PeriodDeclarationContext, tools: TreeTools): PeriodNode {
  const { file, report } = tools;
  const { spanOf, name, ref, words } = helpers(tools);
  const found: FoundClause[] = [];
  const starts: PeriodStartNode[] = [];
  let oneForEach: PeriodNode['oneForEach'] = null;
  let ends: PeriodNode['ends'] = null;
  let lastsAtMost: PeriodNode['lastsAtMost'] = null;
  let checkVisits: PeriodNode['checkVisits'] = null;
  for (const clause of ctx.periodClause()) {
    const span = spanOf(clause);
    if (clause instanceof PeriodOneForEachContext) {
      found.push({ clause: 'one for each', span });
      oneForEach ??= { span, field: name(clause.identifier()) };
    } else if (clause instanceof PeriodStartsContext) {
      found.push({ clause: 'starts', span });
      const quantity = clause.quantity();
      const field = clause.identifier();
      starts.push({
        span,
        where: words(clause)[1]!.text as PeriodStartNode['where'],
        length: quantity === null ? null : buildWholeLength(quantity, file, report, 'starts'),
        field: field === null ? null : name(field),
        event: ref(clause.reference()),
      });
    } else if (clause instanceof PeriodEndsContext) {
      found.push({ clause: 'ends on', span });
      ends ??= { span, event: ref(clause.reference()) };
    } else if (clause instanceof PeriodLastsContext) {
      found.push({ clause: 'lasts at most', span });
      const quantity = buildWholeLength(clause.quantity(), file, report, 'lasts at most');
      lastsAtMost ??= { span, quantity };
    } else {
      found.push({ clause: 'check visits', span });
      checkVisits ??= { span };
    }
  }
  // R-LANG-17: a line written twice is never reached the second time. `2 weeks` and `14 days` are one length.
  reportRepeats(
    starts.map(({ span, where, length, field, event }): ListItem => {
      const shown = `${lengthText(length, field)}${where} ${shownName(event)}`;
      const perUnit = length?.unit && !length.unit.quoted ? (lengthWord(length.unit.value)?.milliseconds ?? null) : null;
      const key = perUnit === null ? shown : `${Number(length!.value) * perUnit} ms ${where} ${shownName(event)}`;
      return { span, key, shown: `'${shown}'` };
    }),
    'starts',
    report,
  );
  if (checkVisits !== null && oneForEach === null) {
    report('SYNTAX_ERROR', checkVisits.span, "'check visits' goes only with 'one for each'. Without it there is one timeframe, so a visit could not be linked to another.");
  }
  const { clauses, rationale, cites } = tools.annotations(ctx.annotation());
  tools.check('period', spanBetween(file, ctx.start!, ctx.identifier().stop!), [...found, ...clauses]);
  return { kind: 'period', span: spanOf(ctx), name: name(ctx.identifier()), oneForEach, starts, ends, lastsAtMost, checkVisits, rationale, cites };
}

const eventOf = (ref: TextNode, names: NameTable): EventNode | null => {
  const node = names.get(ref.value)?.node;
  return node?.kind === 'event' ? node : null;
};
const eventNames = (node: PeriodNode): TextNode[] => [...node.starts.map((start) => start.event), ...(node.ends ? [node.ends.event] : [])];

/** The first period that names this event, or null. Such an event may not say `during` itself, so no circle can form. */
export const periodThatNames = (tree: ProgramNode, event: string): PeriodNode | null =>
  tree.statements.find((s): s is PeriodNode => s.kind === 'period' && eventNames(s).some((name) => name.value === event)) ?? null;

/**
 * The fields a period names must be fields of its events' records. A name that is not an event was reported by
 * `resolveNames`. Nothing is said of a record type that `modelNamed` does not know. No check looks
 * at an event's record type yet, because no event compiles: the slice that compiles events must report a wrong one.
 */
export function checkPeriod(node: PeriodNode, names: NameTable, report: Report, modelNamed: (pinned: string) => RecordModel | undefined = recordModel): void {
  const recordType = (ref: TextNode): { readonly id: string; readonly model: RecordModel } | null => {
    const records = eventOf(ref, names)?.records ?? null;
    const id = records && pinnedId(records.id, records.version);
    const model = id === null ? undefined : modelNamed(id);
    return id === null || model === undefined ? null : { id, model };
  };
  if (node.oneForEach) {
    const { field } = node.oneForEach;
    const without = new Map(eventNames(node).flatMap((ref) => {
      const type = recordType(ref);
      return type === null || modelFields(type.model).includes(field.value) ? [] : [[ref.value, type.id] as const];
    }));
    for (const [event, id] of without) {
      report('UNDEFINED_REFERENCE', field.span, `The event "${event}" is read from records of type ${quote(id, "'")}, which have no field '${field.value}'. Every event of this period must have it.`);
    }
  }
  for (const { field, event } of node.starts) {
    const type = field && recordType(event);
    if (!field || !type) continue;
    if (!modelFields(type.model).includes(field.value)) report('UNDEFINED_REFERENCE', field.span, `A record of type ${quote(type.id, "'")} has no field '${field.value}'.`);
    else if (type.model.fields[field.value]?.is !== 'quantity') report('TYPE_MISMATCH', field.span, `The field '${field.value}' of a record of type ${quote(type.id, "'")} does not hold a length of time, so a period cannot start that long before "${event.value}".`);
  }
}

/**
 * What a `during` clause adds to the identity of the item that has it (R-PREG-5; VOCAB R-TIME-7): the whole clause,
 * the period, and the contract of each event the period names. The order of the `starts` lines counts. No other
 * order does, and neither does a name: as in every contract, it is what a name stands for that counts. Lengths are
 * in days, so `2 weeks` and `14 days` are one.
 *
 * NOT CONNECTED YET: an item with `during` does not compile, so it has no identity. P6.7p puts this in its contract.
 */
export function duringIdentity(during: DuringNode, names: NameTable, valueSets: ReadonlyMap<string, ValueSetExpansion>): IdValue {
  const period = names.get(during.period.value)?.node;
  if (period?.kind !== 'period' || period.lastsAtMost === null) throw new Error('invariant: a period with an error has no identity');
  const contract = (ref: TextNode): IdValue => {
    const event = eventOf(ref, names);
    if (event === null) throw new Error(`invariant: ${quote(ref.value)} is not an event`);
    return eventContract(event, names, valueSets);
  };
  return {
    which: during.which,
    throughDays: during.through && daysOf(during.through),
    period: {
      oneForEach: period.oneForEach?.field.value ?? null,
      starts: period.starts.map(({ where, length, field, event }) => ({ where, days: length && daysOf(length), field: field?.value ?? null, event: contract(event) })),
      endsOn: period.ends && contract(period.ends.event),
      lastsAtMostDays: daysOf(period.lastsAtMost.quantity),
      checkVisits: period.checkVisits !== null,
    },
  };
}

/** What an event reads, without its name, question or positions. The slice that compiles events gives it a contract of its own, which then stands here. */
function eventContract(event: EventNode, names: NameTable, valueSets: ReadonlyMap<string, ValueSetExpansion>): IdValue {
  const { policy, records, sources, concept, corrections, admit, datedBy, use, elapsed } = event;
  const valueSet = concept && names.get(concept.value)?.node;
  const pin = valueSet?.kind === 'valueset' ? pinnedId(valueSet.id, valueSet.version) : null;
  const codes = pin === null ? undefined : valueSets.get(pin);
  if (!policy || !records || !sources || !corrections || !admit?.episode || !admit.encounter || !admit.kinds || !datedBy || !use || !elapsed || pin === null || !codes) {
    throw new Error(`invariant: the event ${quote(event.name.value)} with an error has no contract`);
  }
  return {
    policy: pinnedId(policy.id, policy.version),
    recordType: pinnedId(records.id, records.version),
    sources: sortedSet(sources.values.map((source) => source.value)),
    valueSet: { id: pin, expansion: normalizedExpansion(codes.expansion).map(({ system, code }) => ({ system, code })), coveredSystems: sortedSet(codes.coveredSystems) },
    corrections: pinnedId(corrections.id, corrections.version),
    admissible: { episode: admit.episode.value, encounter: admit.encounter.value, assertionKind: sortedSet(admit.kinds.values.map((kind) => kind.value)) },
    datedBy: datedBy.value,
    use: use.choice.value,
    elapsed: elapsed.value,
    settles: event.ask?.settles ? sortedSet(event.ask.settles.causes.map((cause) => cause.value)) : null,
  };
}
