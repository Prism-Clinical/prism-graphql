/**
 * The one builder of typed records (card P3.1, SPEC R-REC-5). A value of `src/record/types.ts` is made here and
 * nowhere else: `builtKind` tells the engine whether this file made a value, as the compiler's registry does for
 * a compiled package. A copy of a built value was not built.
 *
 * The caller states every known field as present, absent or malformed, so nothing is left out by accident. A
 * field that cannot be built as present is refused, and the message says how to state it. Dates are read and
 * checked by the time module and numbers by the number module: there is no date or number code here.
 */
import { readNumber, writeNumber } from '../number';
import { quote } from '../quote';
import { COMMON_FIELDS, DEMO_MODEL, RECORD_MODELS, recordModel, type OwnField, type RecordModel } from './models';
import { isRefused, readDate, readMoment, readPartialDate, recordDate } from '../time';
import type {
  AcquisitionFailure,
  AnyRecord,
  CoverageStatement,
  EpicRecord,
  EvaluationContext,
  EvidenceRecord,
  Field,
  MadeUpRecord,
  MalformedKind,
  Quantity,
  RejectedItem,
  Retraction,
  Snapshot,
  UnreadValue,
  Unrecognized,
} from './types';

/** A value that cannot be built. Never patient uncertainty: the caller has to state the value another way. */
export class RecordBuildError extends Error {}

export type BuiltKind = 'EvidenceRecord' | 'Retraction' | 'CoverageStatement' | 'AcquisitionFailure' | 'RejectedItem' | 'EvaluationContext' | 'Snapshot';

/** The values this file built, in this process. Private: the only proof that a value came from the builder. */
const built = new WeakMap<object, BuiltKind>();

/** Which kind this exact object was built as, or null for anything else, copies included. */
export function builtKind(value: unknown): BuiltKind | null {
  return value !== null && typeof value === 'object' ? built.get(value) ?? null : null;
}

const PASS_REJECTED_ITEM = 'Pass a rejected item instead, so that the result stays unknown.';
const MAX_DEPTH = 32;
const KINDS: readonly MalformedKind[] = ['null', 'number', 'boolean', 'text', 'structure'];
export const CAUSES = ['Missing', 'Conflicting', 'Unavailable', 'Invalid', 'Inadmissible', 'InsufficientEvidence'];
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

const fail = (message: string): never => {
  throw new RecordBuildError(message);
};
const isPlainObject = (value: unknown): value is { readonly [name: string]: unknown } =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && [Object.prototype, null].includes(Object.getPrototypeOf(value));
const isList = (value: unknown): value is readonly unknown[] => Array.isArray(value) && Object.keys(value).length === value.length;

/** Text that can be kept: a string with no half of a surrogate pair. */
function text(value: unknown, path: string): string {
  if (typeof value !== 'string') return fail(`${path} must be text. To keep a value of another kind, state the field as malformed.`);
  if (LONE_SURROGATE.test(value)) return fail(`${path} holds half of a surrogate pair, which cannot be kept. ${PASS_REJECTED_ITEM}`);
  return value;
}

/** The members of an object, which must be exactly `names`. */
function members(value: unknown, names: readonly string[], path: string): { readonly [name: string]: unknown } {
  if (!isPlainObject(value)) return fail(`${path} must be an object with ${names.join(', ')}.`);
  for (const name of names) if (!Object.hasOwn(value, name)) fail(`${path} does not state '${name}'. Every field is stated: as present, absent or malformed.`);
  const extra = Object.keys(value).find((name) => !names.includes(name));
  if (extra !== undefined) fail(`${path} has the member '${extra}', which this type does not have. A field the record model does not know goes in 'unrecognized'.`);
  return value;
}

// The normal forms of R-REC-2 for what could not be read.

const escaped = (value: string, quote: string): string =>
  [...value]
    .map((character) => {
      if (character === '\\' || character === quote) return `\\${character}`;
      const named = { '\n': '\\n', '\r': '\\r', '\t': '\\t', '\f': '\\f' }[character];
      if (named !== undefined) return named;
      return character < ' ' ? `\\u${character.charCodeAt(0).toString(16).padStart(4, '0')}` : character;
    })
    .join('');
const byCodePoint = (a: string, b: string): number => {
  const [x, y] = [[...a], [...b]];
  for (let i = 0; i < Math.min(x.length, y.length); i += 1) {
    const difference = x[i]!.codePointAt(0)! - y[i]!.codePointAt(0)!;
    if (difference !== 0) return difference;
  }
  return x.length - y.length;
};

/** Number text in its normal form, or its exact text past the ceiling. */
function numberText(value: unknown, path: string): string {
  const read = readNumber(text(value, path));
  if (read.state === 'not-a-number') return fail(`${path} is given as a number, and ${quote(value)} is not number text. Give it as text.`);
  return read.state === 'exact' ? writeNumber(read.number) : read.text;
}

/** The kind and the text of a value that could not be read, as R-REC-2 writes them. */
function unread(value: UnreadValue, path: string, depth: number): { kind: MalformedKind; text: string } {
  if (value === null) return { kind: 'null', text: 'null' };
  if (typeof value === 'boolean') return { kind: 'boolean', text: String(value) };
  if (typeof value === 'string') return { kind: 'text', text: text(value, path) };
  if (depth > MAX_DEPTH) return fail(`${path} is nested more than ${MAX_DEPTH} levels deep and cannot be kept. ${PASS_REJECTED_ITEM}`);
  // Inside a structure a text is in single quotes, so that it cannot be taken for a number or a name.
  const inside = (item: UnreadValue, at: string): string => {
    const written = unread(item, at, depth + 1);
    return written.kind === 'text' ? `'${escaped(written.text, "'")}'` : written.text;
  };
  if (isList(value)) return { kind: 'structure', text: `{${value.map((item, index) => inside(item as UnreadValue, `${path}[${index}]`)).join(',')}}` };
  const given: unknown = value;
  if (isPlainObject(given) && Object.keys(given).length === 1 && Object.hasOwn(given, 'number')) return { kind: 'number', text: numberText(given['number'], path) };
  if (isPlainObject(given) && Object.keys(given).length === 1 && isPlainObject(given['members'])) {
    const named = given['members'] as { readonly [name: string]: UnreadValue };
    const names = Object.keys(named).sort(byCodePoint);
    const written = names.map((name) => `${/^[A-Za-z_][A-Za-z0-9_]*$/.test(name) ? name : `"${escaped(text(name, path), '"')}"`}:${inside(named[name]!, `${path}.${name}`)}`);
    return { kind: 'structure', text: `Tuple{${names.length === 0 ? ':' : written.join(',')}}` };
  }
  return fail(`${path} is not a value that can be kept: give null, true or false, text, { number: text }, a list, or { members: { … } }.`);
}

// What the caller states a field with.

const frozenField = <T>(field: Field<T>): Field<T> => Object.freeze(field);

/** A field that is there. The builder checks the value. */
export const present = <T>(value: T): Field<T> => frozenField({ state: 'present', value });
/** A field that was not sent. Never used for a value that was sent and could not be read. */
export const absent: Field<never> = frozenField({ state: 'absent' });
/** A field whose value was sent and is not what the record model allows there. Its kind and text follow R-REC-2. */
export function malformed(value: UnreadValue): Field<never> {
  return frozenField({ state: 'malformed', ...unread(value, 'A malformed value', 1) });
}
/** A field that the record model does not know, with its text in the same normal forms. No kind is kept. */
export function unrecognized(name: string, value: UnreadValue): Unrecognized {
  const written = unread(value, `The unrecognized field '${name}'`, 1);
  return Object.freeze({ name: text(name, 'The name of an unrecognized field'), text: written.text });
}
/**
 * A quantity from number text and unit text. A number past the ceiling cannot be a quantity: it is refused, and
 * the caller states the field as malformed, with `malformed({ number: text })`.
 */
export function quantityOf(number: string, unit: string): Quantity {
  const read = readNumber(text(number, 'The number of a quantity'));
  if (read.state === 'not-a-number') return fail(`${quote(number)} is not a number. State the field as malformed, with the text.`);
  if (read.state === 'past-ceiling') {
    return fail(`The number ${read.text} has more than 20 digits before the point or more than 8 after it, so it cannot be a present quantity. State the field as malformed, with malformed({ number: text }).`);
  }
  return Object.freeze({ value: writeNumber(read.number), places: read.places, unit: text(unit, 'The unit of a quantity') });
}

// What each field may hold.

export type Shape =
  | { readonly is: 'text' | 'texts' | 'codes' | 'date' | 'moment' | 'quantity' }
  /** A list whose every place is stated by itself, as present, absent or malformed. Never an empty list. */
  | { readonly is: 'list'; readonly of: Shape }
  | { readonly is: 'choice'; readonly allowed: readonly string[] }
  | { readonly is: 'members'; readonly members: { readonly [name: string]: Shape } };

const TEXT: Shape = { is: 'text' };
const TEXTS: Shape = { is: 'texts' };
const choice = (...allowed: string[]): Shape => ({ is: 'choice', allowed });
const TARGET: Shape = { is: 'members', members: { source: TEXT, localId: TEXT, revision: TEXT } };
const AUTHOR: Shape = { is: 'members', members: { actor: TEXT, permissions: TEXTS } };
const PROVENANCE: Shape = { is: 'members', members: { acquisition: TEXT, sourceRecordRef: TEXT } };
const STATEMENT = { appliesTo: TEXT, recordType: TEXT, subject: TEXT, sources: TEXTS };

const CODES: Shape = { is: 'codes' };
/** The shape of a type's own field (card P3.11b). */
const ownShape = (field: OwnField): Shape => {
  switch (field.is) {
    case 'choice':
      return choice(...field.allowed);
    case 'reactions':
      return { is: 'list', of: { is: 'members', members: { codes: CODES, text: TEXT } } };
    case 'choices':
      return { is: 'list', of: choice(...field.allowed) };
    default:
      return { is: field.is };
  }
};

// A row whose own field has the name of a field every record has would put two values under one name in the
// digest input. Such a table is refused when the library loads.
const EVERY_RECORD = [...COMMON_FIELDS, 'observed', 'recorded', 'storedAt', 'unrecognized'];
for (const model of RECORD_MODELS) {
  const clash = Object.keys(model.fields).find((name) => (EVERY_RECORD as readonly string[]).includes(name));
  if (clash !== undefined) throw new Error(`The record type ${model.name} names its own field '${clash}', which is a field of every record.`);
}

/** The fields of a record of one type: those every record has, with the type's own after `concept`, where `assertion` always was. */
const shapesOf = (model: RecordModel): { readonly [name: string]: Shape } => ({
  recordType: TEXT,
  subject: TEXT,
  supersedes: TARGET,
  episode: TEXT,
  encounter: TEXT,
  concept: CODES,
  ...Object.fromEntries(Object.entries(model.fields).map(([name, field]) => [name, ownShape(field)])),
  assertionKind: choice(...model.kinds),
  author: AUTHOR,
  provenance: PROVENANCE,
  observed: { is: 'date' },
  recorded: { is: 'date' },
  storedAt: { is: 'moment' },
});

/**
 * The row of the table that a record's fields are read by, from its type as written: the row that a readable
 * `recordType` names.
 *
 * TEMPORARY, until the demo model goes (coordinator, 2027-01-01). A record whose type is absent, unreadable or
 * in no row is read by the demo row, as it was before there was a table, so that every existing record and
 * digest stays. This is the only place that does so. The type stays on the record exactly as it arrived, so the
 * record is never taken for a demo record: evidence that asks for a type still compares `recordType`. An Epic
 * record must not rely on this: a service that cannot name one of the types in the table passes a rejected item.
 */
export function modelOf(recordType: string | null): RecordModel {
  return (recordType === null ? undefined : recordModel(recordType)) ?? DEMO_MODEL;
}

/** The fields of a record whose type is written as `recordType` (null when it is absent or unreadable). The case reader reads a record by it. */
export const recordShapes = (recordType: string | null): { readonly [name: string]: Shape } => shapesOf(modelOf(recordType));

/** What each field of each kind may hold. The case reader (src/case/parse.ts) reads a case's fields by it. `EvidenceRecord` is the demo row; a record of another type is read by `recordShapes`. */
export const SHAPES: { readonly [K in Exclude<BuiltKind, 'EvaluationContext' | 'Snapshot'>]: { readonly [name: string]: Shape } } = {
  EvidenceRecord: shapesOf(DEMO_MODEL),
  Retraction: { target: TARGET, author: AUTHOR, provenance: PROVENANCE, storedAt: { is: 'moment' } },
  CoverageStatement: { ...STATEMENT, status: choice('Complete', 'Incomplete', 'Unknown'), attestedBy: TEXT },
  AcquisitionFailure: { ...STATEMENT, attempt: TEXT, outcome: choice('Failed', 'TimedOut', 'Refused'), valueSet: TEXT, episode: TEXT, encounter: TEXT },
  RejectedItem: { ...STATEMENT, reason: TEXT },
};

/** A date that the time module made: a record date, or a partial date. Anything else is refused. */
function date(value: unknown, path: string): unknown {
  if (typeof value === 'string') {
    const partial = readPartialDate(value);
    if (isRefused(partial)) return fail(`${path} must be a date made by the time module, and ${quote(value)} is not a year or a year and a month. State the field as malformed, with the text.`);
    return partial;
  }
  const given = members(value, ['date', 'time'], path);
  const time = given['time'] === null ? null : members(given['time'], ['utc', 'zone'], `${path}.time`);
  const made = recordDate(given['date'] as string, time as null | { utc: string; zone: string });
  if (isRefused(made)) return fail(`${path} is not a date that the time module makes (${made.refused}: ${quote(made.text)}). State the field as malformed, with the text as it arrived.`);
  return made;
}

/** The value of a present field, checked and frozen. */
function value(given: unknown, shape: Shape, path: string): unknown {
  switch (shape.is) {
    case 'text':
      return text(given, path);
    case 'choice': {
      const chosen = text(given, path);
      return shape.allowed.includes(chosen) ? chosen : fail(`${path} may be ${shape.allowed.join(', ')}. ${quote(chosen)} is none of them: state the field as malformed, with the text.`);
    }
    case 'texts':
      if (!isList(given)) return fail(`${path} must be a list of texts. State the field as malformed otherwise.`);
      return Object.freeze(given.map((item, index) => text(item, `${path}[${index}]`)));
    case 'codes':
      if (!isList(given)) return fail(`${path} must be a list of codes. One code is a list of one.`);
      if (given.length === 0) return fail(`${path} is an empty list, which cannot be present. State '${path.slice(path.lastIndexOf('.') + 1)}' as absent.`);
      return Object.freeze(given.map((code, index) => fields(members(code, ['system', 'code'], `${path}[${index}]`), { system: TEXT, code: TEXT }, `${path}[${index}]`)));
    case 'date':
      return date(given, path);
    case 'moment': {
      const moment = readMoment(text(given, path));
      return isRefused(moment) ? fail(`${path} must be a UTC time in the one form of the time module, and ${quote(given)} is not (${moment.refused}). State the field as malformed, with the text.`) : moment;
    }
    case 'members':
      return fields(members(given, Object.keys(shape.members), path), shape.members, path);
    case 'quantity': {
      // Only what `quantityOf` makes: exact number text in its normal form, the places as sent, and the unit.
      const stated = members(given, ['value', 'places', 'unit'], path);
      const read = readNumber(text(stated['value'], `${path}.value`));
      if (read.state !== 'exact' || writeNumber(read.number) !== stated['value'] || !Number.isInteger(stated['places']) || (stated['places'] as number) < 0 || (stated['places'] as number) > 8) {
        return fail(`${path} must be a quantity made by quantityOf(number, unit). A number that cannot be one is stated as malformed.`);
      }
      return Object.freeze({ value: stated['value'], places: stated['places'], unit: text(stated['unit'], `${path}.unit`) });
    }
    case 'list':
      if (!isList(given)) return fail(`${path} must be a list, each place stated as present, absent or malformed.`);
      if (given.length === 0) return fail(`${path} is an empty list, which cannot be present. State '${path.slice(path.lastIndexOf('.') + 1)}' as absent.`);
      return Object.freeze(given.map((item, index) => field(item, shape.of, `${path}[${index}]`)));
  }
}

/** One stated field, checked and frozen. */
function field(given: unknown, shape: Shape, path: string): Field<unknown> {
  if (!isPlainObject(given) || !['present', 'absent', 'malformed'].includes(given['state'] as string)) {
    return fail(`${path} must be stated as present, absent or malformed.`);
  }
  if (given['state'] === 'absent') {
    members(given, ['state'], path);
    return absent;
  }
  if (given['state'] === 'present') return present(value(members(given, ['state', 'value'], path)['value'], shape, path));
  const { kind, text: kept } = members(given, ['state', 'kind', 'text'], path) as { kind: MalformedKind; text: unknown };
  if (!KINDS.includes(kind)) return fail(`${path} is malformed with the kind ${quote(kind)}. The kinds are ${KINDS.join(', ')}.`);
  const written = text(kept, path);
  if (!normalForm(kind, written)) return fail(`${path} is malformed with kind '${kind}', and ${quote(written)} is not the text of that kind. Make the field with malformed(value).`);
  if (allowedValue(kind, written, shape)) {
    return fail(`${path} is stated as malformed, and it holds a value that the field allows: ${written}. A field that was read is stated as present. A record whose field could not be trusted is given as a rejected item.`);
  }
  return frozenField({ state: 'malformed', kind, text: written });
}

/**
 * True when a value stated as malformed is one the field allows (card P3.2a). The stages read what arrived in
 * a malformed field, so a readable value there would be read as an answer: "unreadable, text 'Denied'" would
 * be a denial. So it cannot be stated. Only the shapes that a stage reads are asked: the others (a date, a
 * quantity, a list of places) reach the stages wrapped, and are never read.
 */
export function allowedValue(kind: MalformedKind, written: string, shape: Shape): boolean {
  if (kind === 'text') return shape.is === 'text' || (shape.is === 'choice' && shape.allowed.includes(written));
  if (kind !== 'structure') return false;
  const read = readStructure(written);
  return read !== null && fits(read, shape);
}

/** A kept value that is exactly what a present field of the shape holds. A member that is not there is an absent one. */
function fits(value: UnreadValue, shape: Shape): boolean {
  const membersOf = (v: UnreadValue): { readonly [name: string]: UnreadValue } | null =>
    v !== null && typeof v === 'object' && !Array.isArray(v) && 'members' in v ? (v.members as { readonly [name: string]: UnreadValue }) : null;
  const tuple = (v: UnreadValue, of: { readonly [name: string]: Shape }): boolean => {
    const stated = membersOf(v);
    return stated !== null && Object.entries(stated).every(([name, member]) => Object.hasOwn(of, name) && fits(member, of[name]!));
  };
  switch (shape.is) {
    case 'text':
      return typeof value === 'string';
    case 'choice':
      return typeof value === 'string' && shape.allowed.includes(value);
    case 'texts':
      return Array.isArray(value) && value.every((item) => typeof item === 'string');
    case 'members':
      return tuple(value, shape.members);
    case 'codes': {
      // One code arrives as one object, and several as a list of two or more. A list of one is not read as a code.
      const code = (v: UnreadValue): boolean => tuple(v, { system: TEXT, code: TEXT });
      return Array.isArray(value) ? value.length > 1 && value.every(code) : code(value);
    }
    default:
      return false;
  }
}

/** Whether a text is the normal form of R-REC-2 for its kind. */
function normalForm(kind: MalformedKind, written: string): boolean {
  if (kind === 'null') return written === 'null';
  if (kind === 'boolean') return written === 'true' || written === 'false';
  if (kind === 'text') return true;
  if (kind === 'structure') {
    const read = readStructure(written);
    return read !== null && unread(read, 'A structure', 1).text === written;
  }
  const read = readNumber(written);
  if (read.state === 'exact') return writeNumber(read.number) === written;
  return read.state === 'past-ceiling' && read.text === written;
}

const ESCAPES: { readonly [character: string]: string } = { n: '\n', r: '\r', t: '\t', f: '\f' };

/**
 * Reads the text of a structure back into the value it was written from, or gives null when it is not one. It
 * accepts spaces between the parts and members in any order, so that a caller can show the normal form of a text
 * that is not in it: write the result again with `malformed`. A number is kept as its text.
 */
export function readStructure(written: string): UnreadValue | null {
  let at = 0;
  const NOT = Symbol('not a structure');
  const bad = (): never => {
    throw NOT;
  };
  const space = (): void => {
    while (written[at] === ' ') at += 1;
  };
  const take = (token: string): boolean => {
    space();
    if (!written.startsWith(token, at)) return false;
    at += token.length;
    return true;
  };
  const quoted = (quote: string): string => {
    let out = '';
    for (at += 1; written[at] !== quote; at += 1) {
      if (at >= written.length) bad();
      if (written[at] !== '\\') {
        out += written[at];
        continue;
      }
      at += 1;
      const character = written[at] ?? bad();
      if (character === 'u') {
        const hex = written.slice(at + 1, at + 5);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) bad();
        // The four hex digits of an escape, as a character code. No text becomes a number by a built-in here (card P5.11).
        out += String.fromCharCode([...hex.toLowerCase()].reduce((code, digit) => code * 16 + '0123456789abcdef'.indexOf(digit), 0));
        at += 4;
      } else out += ESCAPES[character] ?? character;
    }
    at += 1;
    return out;
  };
  const list = <T>(close: string, item: () => T): T[] => {
    const items: T[] = [];
    if (take(close)) return items;
    do items.push(item());
    while (take(','));
    if (!take(close)) bad();
    return items;
  };
  const value = (depth: number): UnreadValue => {
    if (depth > MAX_DEPTH + 1) bad();
    if (take('Tuple')) {
      if (!take('{')) bad();
      if (take(':')) return take('}') ? { members: {} } : bad();
      // A null prototype, so that a member named `__proto__` is an ordinary member.
      const members: { [name: string]: UnreadValue } = Object.create(null);
      for (const [name, member] of list('}', (): [string, UnreadValue] => {
        space();
        const bare = written[at] === '"' ? null : (/^[A-Za-z_][A-Za-z0-9_]*/.exec(written.slice(at))?.[0] ?? bad());
        const name = bare ?? quoted('"');
        at += bare?.length ?? 0;
        if (!take(':')) bad();
        return [name, value(depth + 1)];
      })) {
        if (Object.hasOwn(members, name)) bad();
        members[name] = member;
      }
      return { members };
    }
    if (take('{')) return list('}', () => value(depth + 1));
    space();
    if (written[at] === "'") return quoted("'");
    if (take('null')) return null;
    if (take('true')) return true;
    if (take('false')) return false;
    const number = /^-?[0-9][0-9.]*(e-?[0-9]+)?/.exec(written.slice(at))?.[0] ?? bad();
    at += number.length;
    return readNumber(number).state === 'not-a-number' ? bad() : { number };
  };
  try {
    const out = value(1);
    space();
    return at === written.length && out !== null && typeof out === 'object' && (Array.isArray(out) || 'members' in out) ? out : null;
  } catch (thrown) {
    if (thrown === NOT) return null;
    throw thrown;
  }
}

function fields(given: { readonly [name: string]: unknown }, shapes: { readonly [name: string]: Shape }, path: string): object {
  const out: { [name: string]: unknown } = {};
  for (const [name, shape] of Object.entries(shapes)) out[name] = field(given[name], shape, `${path}.${name}`);
  return Object.freeze(out);
}

function unrecognizedList(given: unknown, path: string): readonly Unrecognized[] {
  if (!isList(given)) return fail(`${path}.unrecognized must be a list. With nothing unrecognized it is an empty list.`);
  return Object.freeze(
    given.map((item, index) => {
      const entry = members(item, ['name', 'text'], `${path}.unrecognized[${index}]`);
      return Object.freeze({ name: text(entry['name'], `${path}.unrecognized[${index}].name`), text: text(entry['text'], `${path}.unrecognized[${index}].text`) });
    }),
  );
}

/** Builds one value: the readable identity members as they are, every other member as a field, then the registry. */
function build<T extends object>(kind: keyof typeof SHAPES, given: T, identity: { readonly [name: string]: unknown }, what: string, shapes: { readonly [name: string]: Shape } = SHAPES[kind]): T {
  members(given, [...Object.keys(identity), ...Object.keys(shapes), 'unrecognized'], what);
  const out = Object.freeze({ ...identity, ...fields(given as { [name: string]: unknown }, shapes, what), unrecognized: unrecognizedList((given as { unrecognized?: unknown }).unrecognized, what) });
  built.set(out, kind);
  return out as unknown as T;
}

/** An identity member. Without a readable one nothing can be built. */
const readable = (given: unknown, path: string): string => {
  if (typeof given !== 'string' || given === '') return fail(`${path} must be readable text, and it is ${given === '' ? 'empty' : given === null ? 'null' : `a ${typeof given}`}. Without it no record can be built. ${PASS_REJECTED_ITEM}`);
  return text(given, path);
};

/**
 * The only way to make a record. The caller states every field of the record's type, and no field of another
 * type is accepted (card P3.11b). `buildRecord` takes a demo record, `buildEpicRecord` one of the Epic types and
 * `buildMadeUpRecord` one of the made-up types (card P6.38); they are one builder with three types, so that each call is
 * checked against the fields of its own kind.
 */
export const buildRecord = (given: EvidenceRecord): EvidenceRecord => record(given) as EvidenceRecord;
export const buildEpicRecord = (given: EpicRecord): EpicRecord => record(given) as EpicRecord;
export const buildMadeUpRecord = (given: MadeUpRecord): MadeUpRecord => record(given) as MadeUpRecord;
function record(given: AnyRecord): AnyRecord {
  if (!isPlainObject(given)) return fail('A record must be an object.');
  const key = isPlainObject(given.key) ? given.key : fail(`A record's key must be readable, with a source and a local ID. ${PASS_REJECTED_ITEM}`);
  members(key, ['source', 'localId'], "A record's key");
  const identity = {
    key: Object.freeze({ source: readable(key.source, "A record's source"), localId: readable(key.localId, "A record's local ID") }),
    revision: readable(given.revision, "A record's revision"),
  };
  const what = `The record ${identity.key.source}:${identity.key.localId}:${identity.revision}`;
  const stated = field((given as { recordType?: unknown }).recordType, TEXT, `${what}.recordType`);
  const model = modelOf(stated.state === 'present' ? (stated.value as string) : null);
  const made = build('EvidenceRecord', given, identity, what, shapesOf(model)) as unknown as { readonly [name: string]: Field<readonly unknown[]> };
  // Place n of `reaction` and of `severity` is one reaction, so two present lists have one length.
  const lists = Object.entries(model.fields).flatMap(([name, own]) => (own.is === 'reactions' || own.is === 'choices' ? [name] : []));
  const lengths = lists.flatMap((name) => (made[name]!.state === 'present' ? [(made[name] as { value: readonly unknown[] }).value.length] : []));
  if (new Set(lengths).size > 1) fail(`${what} states ${lists.map((name) => `'${name}'`).join(' and ')} with different lengths. Place n of each is one reaction: state a place that was not sent as absent.`);
  return made as unknown as AnyRecord;
}

/** The only way to make a retraction. */
export function buildRetraction(given: Retraction): Retraction {
  if (!isPlainObject(given)) return fail('A retraction must be an object.');
  const key = isPlainObject(given.key) ? given.key : fail(`A retraction's key must be readable. ${PASS_REJECTED_ITEM}`);
  members(key, ['source', 'localId'], "A retraction's key");
  const id = readable(given.id, "A retraction's id");
  const source = readable(key.source, "A retraction's source");
  const identity = { id, key: Object.freeze({ source, localId: field(key.localId, TEXT, `The retraction ${source}:${id}.key.localId`) }) };
  return build('Retraction', given, identity, `The retraction ${source}:${id}`);
}

const statement =
  <T extends { readonly id: string }>(kind: 'CoverageStatement' | 'AcquisitionFailure' | 'RejectedItem', what: string) =>
  (given: T): T => {
    if (!isPlainObject(given)) return fail(`A ${what} must be an object.`);
    const id = readable(given.id, `The id of a ${what}`);
    return build(kind, given, { id }, `The ${what} ${id}`);
  };

export const buildCoverage: (given: CoverageStatement) => CoverageStatement = statement('CoverageStatement', 'coverage statement');
export const buildFailure: (given: AcquisitionFailure) => AcquisitionFailure = statement('AcquisitionFailure', 'failure statement');
export const buildRejectedItem: (given: RejectedItem) => RejectedItem = statement('RejectedItem', 'rejected item');

function binding(given: unknown, path: string): object {
  if (isPlainObject(given) && Object.keys(given).length === 1 && typeof given['known'] === 'string') return Object.freeze({ known: text(given['known'], path) });
  const causes = isPlainObject(given) && Object.keys(given).length === 1 ? given['unknown'] : undefined;
  if (!isList(causes) || causes.length === 0 || !causes.every((cause) => CAUSES.includes(cause as string))) {
    return fail(`${path} must be { known: text } or { unknown: [causes] }, with causes from ${CAUSES.join(', ')}.`);
  }
  return Object.freeze({ unknown: Object.freeze([...causes]) });
}

/** The only way to make a context. `runDate` is a full record date and `episodeStarted` a full date: neither may be partial. */
export function buildContext(given: EvaluationContext): EvaluationContext {
  if (!isPlainObject(given)) return fail('A context must be an object.');
  const extra = Object.keys(given).find((name) => !['subject', 'episode', 'encounter', 'runDate', 'episodeStarted'].includes(name));
  if (extra !== undefined) fail(`A context has no member '${extra}'.`);
  const out: { [name: string]: unknown } = {
    subject: readable(given.subject, "A context's subject"),
    episode: binding(given.episode, "A context's episode"),
    encounter: binding(given.encounter, "A context's encounter"),
  };
  if (given.runDate !== undefined) {
    if (typeof given.runDate === 'string') fail(`A context's run date must be a full date. ${quote(given.runDate)} is not one.`);
    out['runDate'] = date(given.runDate, "A context's run date");
  }
  if (given.episodeStarted !== undefined) {
    const started = readDate(given.episodeStarted);
    out['episodeStarted'] = isRefused(started) ? fail(`A context's episode start must be a full date, and ${quote(given.episodeStarted)} is not (${started.refused}).`) : started;
  }
  Object.freeze(out);
  built.set(out, 'EvaluationContext');
  return out as unknown as EvaluationContext;
}

/** The only way to make a snapshot. Every statement in it was made by its own builder. */
export function buildSnapshot(given: Snapshot): Snapshot {
  const stated = members(given, ['id', 'coverage', 'failures', 'rejectedItems'], 'A snapshot');
  const list = <T>(name: string, kind: BuiltKind): readonly T[] => {
    const items = stated[name];
    if (!isList(items)) return fail(`A snapshot's ${name} must be a list.`);
    items.forEach((item, index) => {
      if (builtKind(item) !== kind) fail(`A snapshot's ${name}[${index}] was not made by the builder of its kind.`);
    });
    return Object.freeze([...items]) as readonly T[];
  };
  const out: Snapshot = Object.freeze({
    id: readable(stated['id'], "A snapshot's id"),
    coverage: list<CoverageStatement>('coverage', 'CoverageStatement'),
    failures: list<AcquisitionFailure>('failures', 'AcquisitionFailure'),
    rejectedItems: list<RejectedItem>('rejectedItems', 'RejectedItem'),
  });
  built.set(out, 'Snapshot');
  return out;
}
