import type { ReadingContract } from '../compile/types';
import { quote } from '../quote';
import { readNumber } from '../number';
import { stepsOf } from '../reading/steps';
import type { HeldIn, UnitText } from '../reading/steps';
import { modelFields, recordModel } from '../record/models';
import { LIMIT_LENGTH_WORDS, READING_LENGTH_WORDS } from '../time';
import { refusedLengthWord } from './conditions';
import { locationOf } from './lower-conditions';
import { lowerSelection, pinnedId, refuseNotYet } from './lower-selection';
import type { NameTable } from './names';
import { notAvailableYet } from './not-available';
import { isInvisible } from './source';
import type { Span } from './span';
import { hasVisible } from './text';
import type { Report } from './text';
import type { DuringNode, QuantityNode, ReadingNode, SelectionNode } from './tree';

const POLICY_ID = 'single-quantity';
const POLICY_VERSION = '1';
const MADE_UP = 'demo-model/';

// ---- What the parser has already reported, as far as the tree shows it. Each test here mirrors one of the parser's.

const exact = (value: string): boolean => readNumber(value).state === 'exact';
/** A unit in one of `words`. */
const lengthIn = (words: ReadonlySet<string>, { unit }: QuantityNode): boolean => unit !== null && !unit.quoted && words.has(unit.value);
/** True when something inside a clause is blank text, or a number or a length word that no care plan can hold. */
function unreadable(part: unknown): boolean {
  if (typeof part !== 'object' || part === null) return false;
  if ('value' in part && typeof part.value === 'string' && !hasVisible(part.value)) return true;
  if ('kind' in part && part.kind === 'quantity') {
    const { value, unit } = part as QuantityNode;
    if (!exact(value) || (unit !== null && !unit.quoted && refusedLengthWord(unit.value) !== null)) return true;
  }
  return Object.values(part).some(unreadable);
}
const twice = (words: readonly { readonly value: string }[]): boolean => new Set(words.map((word) => word.value)).size < words.length;
const wrongDuring = ({ which, through }: DuringNode): boolean =>
  which === 'earlier' ||
  (through !== null && !(lengthIn(READING_LENGTH_WORDS, through) && /^0*[1-9][0-9]*$/.test(through.value) && Number.isSafeInteger(Number(through.value) * 7)));

/**
 * One `reading` statement as the settings the engine will need (card P6.38; R-READ-1, R-READ-2, R-READ-4, R-READ-8).
 * It returns null when the reading cannot be compiled: the error is reported here, unless the parser or
 * `resolveNames` has reported it. A clause or a kind written twice, and `established when`, leave a tree that looks
 * right, so the caller uses no contract of a program with an error.
 */
export function lowerReading(node: ReadingNode, names: NameTable, report: Report = () => undefined): ReadingContract | null {
  let ok = true;
  const refuse: Report = (code, span, message, related) => {
    ok = false;
    report(code, span, message, related);
  };
  const notYet = (span: Span, shown: string): void => refuse('NOT_AVAILABLE_YET', span, notAvailableYet('reading', shown));
  /** A part as written, or null when the parser has reported it. It then counts as a part that is missing. */
  const sound = <T>(part: T | null | undefined, wrong: (part: T) => boolean = () => false): T | null => {
    if (part === null || part === undefined) return null;
    if (!unreadable(part) && !wrong(part)) return part;
    ok = false;
    return null;
  };
  const notLimit = ({ quantity }: { readonly quantity: QuantityNode }): boolean => !lengthIn(LIMIT_LENGTH_WORDS, quantity);

  const during = sound(node.during, wrongDuring);
  const selected: SelectionNode = {
    policy: sound(node.policy),
    records: sound(node.records),
    sources: sound(node.sources),
    concept: sound(node.concept),
    corrections: sound(node.corrections),
    admit: node.admit && { ...node.admit, episode: sound(node.admit.episode, (episode) => episode.value === 'earlier'), kinds: sound(node.admit.kinds) },
    currentWithin: sound(node.currentWithin, notLimit),
    countsFrom: sound(node.countsFrom, notLimit),
    notWithin: node.notWithin.filter((clause) => sound(clause, notLimit) !== null),
    ...(during === null ? {} : { during }),
    use: sound(node.use, (use) => use.onlyWhen !== undefined),
    ask: sound(node.ask, (ask) => twice(ask.answers) || twice(ask.settles?.causes ?? [])),
  };
  // A reading has one of these two or neither, and 'reaches' takes no 'value' (R-DUE-1).
  const advances = sound(node.advances, (clause) => clause.while === null || node.reaches !== null);
  const reaches = sound(node.reaches, (clause) => clause.while === null || node.advances !== null || node.value !== null);

  // ---- Clauses that are read but have no effect yet.
  refuseNotYet(selected, refuse);
  if (selected.ask) notYet(selected.ask.span, "'ask' on a reading");
  if (advances) notYet(advances.span, "'advances daily'");
  if (reaches) notYet(reaches.span, "'reaches'");

  // ---- The settings.
  if (selected.policy) {
    const { id, version, span } = selected.policy;
    const shown = `${quote(id.value, "'")} version ${quote(version.value, "'")}`;
    const policy = pinnedId(id, version, refuse);
    if (id.value === 'explicit-assertion') {
      refuse('TYPE_MISMATCH', span, `The policy 'explicit-assertion' is for evidence. A reading takes policy '${POLICY_ID}' version '${POLICY_VERSION}'.`);
    } else if (policy !== null && policy !== `${POLICY_ID}@${POLICY_VERSION}`) {
      refuse('NOT_AVAILABLE_YET', span, `Only policy '${POLICY_ID}' version '${POLICY_VERSION}' is available for a reading so far, and this is ${shown}.`);
    }
  }

  const recordType = selected.records && pinnedId(selected.records.id, selected.records.version, refuse);
  const row = recordType === null ? undefined : recordModel(recordType);
  // A type of Epic's is known, and cannot be used yet. Nothing else is then said about its kinds and fields.
  const model = row?.name.startsWith(MADE_UP) ? row : undefined;
  if (recordType !== null && model === undefined) {
    const { id, version, span } = selected.records!;
    refuse('NOT_AVAILABLE_YET', span, `The record type ${quote(id.value, "'")} version ${quote(version.value, "'")} ${row === undefined ? 'is not known' : 'is known, but it cannot be used in a program yet'}.`);
  }
  const selection = lowerSelection(selected, names, model === undefined ? null : { allowed: model.kinds, recordType }, refuse);

  let value: string | null = null;
  // With 'reaches' the reading takes its value from a date, so nothing is said about a number.
  if (model !== undefined && node.reaches === null) {
    const numbers = Object.keys(model.fields).filter((name) => model.fields[name]!.is === 'quantity');
    const shown = numbers.map((name) => quote(name)).join(', ');
    // The parser reports a hidden character that is written as an escape. A bad escape leaves no trace in the tree.
    const written = sound(node.value, (field) => [...field.value].some(isInvisible));
    if (numbers.length === 0) {
      refuse('TYPE_MISMATCH', selected.records!.span, `A record of type '${recordType}' holds no number, so a reading cannot be taken from it.`);
    } else if (written === null) {
      if (numbers.length === 1) value = numbers[0]!;
      else if (node.value === null) refuse('MISSING_CLAUSE', selected.records!.span, `A record of type '${recordType}' holds several numbers, so the reading needs 'value' and the field it takes: ${shown}.`);
    } else if (numbers.includes(written.value)) {
      value = written.value;
    } else if (modelFields(model).includes(written.value)) {
      refuse('TYPE_MISMATCH', written.span, `The field '${written.value}' of a record of type '${recordType}' does not hold a number. A reading can take ${shown}.`);
    } else {
      refuse('UNDEFINED_REFERENCE', written.span, `A record of type '${recordType}' has no field ${quote(written.value, "'")}. A reading can take ${shown}.`);
    }
  }

  const held = lowerHeld(sound(node.unit, ({ unit, step }) => [unit, step.unit].some((u) => u !== null && !u.quoted && !READING_LENGTH_WORDS.has(u.value))), refuse);

  if (!ok || selected.policy === null || recordType === null || selection === null || value === null || held === null || selected.use === null) return null;
  return { kind: 'single-quantity-v1', recordType, ...selection, value, held, use: selected.use.choice.value, location: locationOf(node.span) };
}

/** The unit and the step as written. Refuses each pair for which `stepsOf` would throw (R-READ-2). */
function lowerHeld(clause: ReadingNode['unit'], refuse: Report): HeldIn | null {
  if (clause === null) return null;
  const { step } = clause;
  const textOf = ({ value, quoted }: UnitText): UnitText => ({ value, quoted });
  const unit = textOf(clause.unit);
  const number = readNumber(step.value);
  if (number.state !== 'exact' || number.number.whole <= 0n) {
    refuse('SYNTAX_ERROR', step.span, `The step of a reading must be more than zero, and this is ${step.value}.`);
    return null;
  }
  // One of the step's unit must be measured as the reading's unit is. A step of 1 in the reading's own unit always fits.
  if (step.unit !== null && stepsOf({ value: '1', unit: textOf(step.unit) }, { unit, step: { value: '1', unit: null } }) === 'other-unit') {
    refuse('TYPE_MISMATCH', step.unit.span, `A step in ${quote(step.unit.value, "'")} does not fit a reading held in ${quote(unit.value, "'")}. Only days and weeks are converted, so leave the unit of the step out or write the same one.`);
    return null;
  }
  return { unit, step: { value: step.value, unit: step.unit && textOf(step.unit) } };
}
