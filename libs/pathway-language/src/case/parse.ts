/**
 * Reads a case file (cards P3.3 and P3.4, SPEC 4.4): the case, its program line, its context, its records, its
 * retractions and the statements of its snapshot. It never
 * throws on source text. The source checks, the escapes and the limits are those of a program (R-CASE-12).
 *
 * The text is cut at each `case` and, inside a case, at each word that begins a statement, and every piece is
 * parsed on its own. So one mistake gives one diagnostic and the next statement is read normally. The words of a
 * case file are checked here and are not words of the language, so a program may still use them as names.
 */
import { BailErrorStrategy, CommonTokenStream, ListTokenSource, RecognitionException, Token } from 'antlr4ng';
import {
  CAUSES,
  RecordBuildError,
  SHAPES,
  absent,
  buildContext,
  buildCoverage,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  malformed,
  present,
  quantityOf,
  allowedValue,
  readStructure,
  recordShapes,
  unrecognized,
  type Shape,
} from '../record/build';
import type { AcquisitionFailure, CoverageStatement, EvaluationContext, EvidenceRecord, Field, MalformedKind, RejectedItem, Retraction, Unrecognized } from '../record/types';
import { readNumber } from '../number';
import { quote as quoted } from '../quote';
// A case file is a source of records, so its reader is the one place outside the time module that asks the clinic's clock (owner, 2027-01-01).
import { checkZone, clinicClock, toRecordDate } from '../clinic-time';
import { isRefused, readDate, readMoment, readPartialDate, recordDate, type RecordDate } from '../time';
import type { PplCode, PplDiagnostic } from '../text/diagnostic';
import {
  CaseBareValueContext,
  CaseContextContext,
  CaseDateContext,
  CaseDateValueContext,
  CaseListValueContext,
  CaseMarkedValueContext,
  CaseNoneContext,
  CaseProgramContext,
  CaseQuantityValueContext,
  CaseRecordContext,
  CaseTextContext,
  CaseTextValueContext,
  CaseTupleValueContext,
  PplParser,
  type CaseStatementContext,
  type CaseTupleContext,
  type CaseValueContext,
} from '../text/grammar/generated/PplParser';
import { capped, readTokens } from '../text/parse';
import { scanSource } from '../text/source';
import type { Position, Span } from '../text/span';
import { decodeText, endOf, spanBetween, startOf } from '../text/text';
import type { TextNode } from '../text/tree';
import { DATA_WORDS, caseData, type DataWord } from './assessment';
import { DECISIONS, DISPOSITIONS, EXPECT_KINDS, type CaseDataNode, type CaseExpectNode, type CaseFieldNode, type CaseFileNode, type CaseNode, type CaseStatementNode, type CaseValueNode } from './tree';

const literal = (word: string): number => PplParser.literalNames.indexOf(`'${word}'`);
const CASE = literal('case');
const OPEN = literal('{');
const CLOSE = literal('}');
const MINUS = literal('-');
const CONTEXT_WORDS = [literal('episode'), literal('encounter')];
/** The words that begin a statement of a case. */
const STATEMENT_WORDS = ['program', 'subject', 'snapshot', 'zone', 'today', 'now', 'started', 'record', 'retraction', 'retractions', 'coverage', 'failure', 'failures', 'rejected', 'expect', ...DATA_WORDS];
const STATEMENTS = "The statements of a case are 'program', 'subject', 'episode', 'encounter', 'snapshot', 'zone', 'today', 'now', 'record', 'retraction', 'coverage', 'failure', 'rejected' and 'expect'. A case of the assessment loop also states 'request', 'answer', 'actor' and 'registry'.";
const KINDS = ['null', 'number', 'boolean', 'text', 'structure'];
const TIME_FORM = "A case writes a time as the clinic's local time with its offset, such as @2026-12-27T20:00:00.000-05:00, and states the clinic's time zone once: zone 'America/New_York'.";
const before = (a: Position, b: Position): boolean => a.line < b.line || (a.line === b.line && a.column < b.column);
/** Text as a case writes it, in single quotes. */
const quote = (text: string): string => quoted(text, "'");

type Report = (code: PplCode, span: Span, message: string, related?: Span) => void;

/** What the parser could have accepted, in plain words. */
function describe(expected: readonly number[]): string {
  // A field name may be any word, so nearly every token fits there.
  if (expected.length > 40) return 'a field name';
  const names = new Set(
    // A `-` can only begin a number, which is named itself.
    expected.filter((type) => type !== MINUS || !expected.includes(PplParser.NUMBER)).map((type) =>
      type === Token.EOF
        ? 'a new statement'
        : type === PplParser.STRING
          ? 'text in single quotes'
          : type === PplParser.NUMBER
            ? 'a number'
            : type === PplParser.DATE || type === PplParser.DATETIME
              ? 'a date'
              : type === PplParser.IDENTIFIER
                ? 'a word'
                : type === PplParser.QUOTEDIDENTIFIER || type === PplParser.DELIMITEDIDENTIFIER
                  ? 'a name in double quotes'
                  : (PplParser.literalNames[type] ?? 'something else'),
    ),
  );
  const parts = [...names].sort();
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} or ${parts.at(-1)}` : (parts[0] ?? 'something else');
}

const show = (token: Token): string => {
  const text = token.text ?? '';
  const short = [...text].length > 40 ? `${[...text].slice(0, 40).join('')}…` : text;
  return /^['"`]/.test(text) ? short : `'${short}'`;
};

/** Parses the line of a case with at most one statement after it. Gives the statement (or null), or the syntax error. */
function parsePiece(header: readonly Token[], piece: readonly Token[]): CaseStatementContext | null | { at: Position; end: Position; message: string } {
  const all = [...header, ...piece];
  const parser = new PplParser(new CommonTokenStream(new ListTokenSource(all)));
  parser.removeErrorListeners();
  parser.errorHandler = new BailErrorStrategy();
  try {
    return parser.caseFile().caseDefinition(0)?.caseStatement(0) ?? null;
  } catch (thrown) {
    const cause = thrown instanceof RecognitionException ? thrown : (thrown as { cause?: unknown }).cause;
    if (!(cause instanceof RecognitionException) || cause.offendingToken === null) throw thrown;
    const offending = cause.offendingToken;
    const atEnd = offending.type === Token.EOF;
    const previous = atEnd ? all.at(-1) : all[all.indexOf(offending) - 1];
    const at = atEnd ? (previous === undefined ? { line: 1, column: 1 } : endOf(previous)) : startOf(offending);
    const where = previous === undefined ? ' at the start of the file' : ` after ${show(previous)}`;
    const found = atEnd ? 'the statement ends here' : `found ${show(offending)}`;
    return { at, end: atEnd ? at : endOf(offending), message: `Expected ${describe(cause.getExpectedTokens()?.toArray() ?? [])}${where}, but ${found}.` };
  }
}

/** Reads one case's fields and values. One per file, so that `report` knows the file. */
class Reader {
  constructor(
    readonly file: string,
    readonly report: Report,
  ) {}

  /** The clinic's time zone of the case being read, from its `zone` line. Null when the case states none. */
  zone: string | null = null;

  /**
   * A time of day as the case wrote it: the clinic's local time with its offset (owner, 2027-01-01). The zone
   * rules must give that same local time at that moment, so a wrong offset is an error. Null when refused (reported).
   */
  localTime(text: string, span: Span): (RecordDate & { time: object }) | null {
    const refuse = (message: string): null => {
      this.report('SYNTAX_ERROR', span, message);
      return null;
    };
    if (text.endsWith('Z')) return refuse(`@${text} is written in UTC, which can show a different day from the clinic's. ${TIME_FORM}`);
    if (this.zone === null) return refuse(`This case writes a time and states no time zone. ${TIME_FORM}`);
    const read = toRecordDate(text, this.zone);
    if (read === 'absent' || typeof read === 'string' || isRefused(read) || read.time === null) return refuse(`@${text} is not a time a case can write${typeof read === 'object' && isRefused(read) ? ` (${read.refused})` : ''}. ${TIME_FORM}`);
    const clock = clinicClock(read) as { date: string; hour: number; minute: number; second: number };
    const two = (n: number) => String(n).padStart(2, '0');
    const shown = `${clock.date}T${two(clock.hour)}:${two(clock.minute)}:${two(clock.second)}`;
    if (shown !== text.slice(0, 19)) return refuse(`@${text} does not match the time zone ${this.zone}: at that moment the clinic's clock shows ${shown}. Check the offset.`);
    return read as RecordDate & { time: object };
  }

  span(ctx: { start: Token | null; stop: Token | null }): Span {
    return spanBetween(this.file, ctx.start!, ctx.stop ?? ctx.start!);
  }
  tokenSpan(token: Token): Span {
    return spanBetween(this.file, token, token);
  }
  /** A text or name with its escapes read, or null when one of them is wrong (reported). */
  text(token: Token, chart = false): TextNode | null {
    let sound = true;
    const node = decodeText(token, this.file, (...problem) => ((sound = false), this.report(...problem)), chart);
    return sound ? node : null;
  }
  /** Text that stands for what a chart holds: it may be empty (R-CASE-12). */
  chart(token: Token): string | null {
    return this.text(token, true)?.value ?? null;
  }

  tuple(ctx: CaseTupleContext): CaseFieldNode[] {
    const fields: CaseFieldNode[] = [];
    for (const field of ctx.caseField()) {
      const word = field.start!;
      const span = this.tokenSpan(word);
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(word.text ?? '')) this.report('SYNTAX_ERROR', span, `${show(word)} is not a field name. A field name is one word, without quotes.`);
      const name: TextNode = { span, value: word.text ?? '' };
      const earlier = fields.find((other) => other.name.value === name.value);
      if (earlier !== undefined) this.report('REPEATED_CLAUSE', span, `The field '${name.value}' is written twice in this Tuple. The first is on line ${earlier.span.start.line}.`, earlier.name.span);
      fields.push({ span: this.span(field), name, value: this.value(field.caseValue()) });
    }
    return fields;
  }

  value(ctx: CaseValueContext): CaseValueNode {
    const span = this.span(ctx);
    if (ctx instanceof CaseTextValueContext) {
      const value = this.chart(ctx.STRING().symbol);
      return value === null ? { span, kind: 'wrong' } : { span, kind: 'text', value };
    }
    if (ctx instanceof CaseDateValueContext) return { span, kind: 'date', text: ctx.start!.text!.slice(1), time: ctx.DATETIME() !== null };
    if (ctx instanceof CaseTupleValueContext) return { span, kind: 'tuple', fields: this.tuple(ctx.caseTuple()) };
    if (ctx instanceof CaseListValueContext) return { span, kind: 'list', items: ctx.caseValue().map((item) => this.value(item)) };
    if (ctx instanceof CaseQuantityValueContext) {
      const quantity = ctx.quantity();
      // The grammar allows one `-` here, and only here (card P3.16a).
      const number = (ctx.start!.type === MINUS ? '-' : '') + quantity.NUMBER().getText();
      const unit = quantity.unit();
      const unitText = unit === null ? '' : unit.STRING() !== null ? this.chart(unit.STRING()!.symbol) : unit.getText();
      if (unitText === null) return { span, kind: 'wrong' };
      if (readNumber(number).state === 'past-ceiling') {
        this.report('SYNTAX_ERROR', span, `The number ${number} has more than 20 digits before the point or more than 8 after it, so it cannot be a quantity. If the chart really holds it, write malformed number '${number}'.`);
        return { span, kind: 'quantity', quantity: null };
      }
      return { span, kind: 'quantity', quantity: quantityOf(number, unitText) };
    }
    if (ctx instanceof CaseBareValueContext) {
      const word = ctx.getText();
      const how = word === 'null' ? 'malformed null' : `malformed boolean '${word}'`;
      this.report('SYNTAX_ERROR', span, `'${word}' is not a value that a field may hold. If the chart really holds it, write ${how}.`);
      return { span, kind: 'wrong' };
    }
    return this.marked(ctx as CaseMarkedValueContext, span);
  }

  /** `malformed <kind> '…'` or `unrecognized '…'` (R-CASE-1, R-CASE-9). */
  marked(ctx: CaseMarkedValueContext, span: Span): CaseValueNode {
    const wrong = (message: string, at: Span = span): CaseValueNode => {
      this.report('SYNTAX_ERROR', at, message);
      return { span, kind: 'wrong' };
    };
    const words = ctx.IDENTIFIER();
    const word = words[0]!.getText();
    const kindToken = words[1]?.symbol ?? ctx.getToken(literal('null'), 0)?.symbol ?? null;
    const text = ctx.STRING();
    if (word === 'unrecognized') {
      if (kindToken !== null || text === null) return wrong("'unrecognized' is followed by the text of the field, in single quotes: unrecognized '…'.");
      const kept = this.chart(text.symbol);
      return kept === null ? { span, kind: 'wrong' } : { span, kind: 'unrecognized', text: kept };
    }
    if (word !== 'malformed') {
      return wrong(`'${word}' is not a value. A value is text in single quotes, a date such as @2026-12-27, a Tuple, a list in braces, malformed with its kind, or unrecognized '…'.`);
    }
    const kind = kindToken?.text ?? '';
    if (!KINDS.includes(kind)) {
      return wrong(`'malformed' is followed by the kind of the bad value: malformed null, malformed number '…', malformed boolean '…', malformed text '…' or malformed structure '…'.`, kindToken === null ? span : this.tokenSpan(kindToken));
    }
    if (kind === 'null') return text === null ? { span, kind: 'malformed', field: malformed(null) } : wrong("'malformed null' takes no text.");
    if (text === null) return wrong(`'malformed ${kind}' is followed by the value as text, in single quotes.`);
    const written = this.chart(text.symbol);
    if (written === null) return { span, kind: 'wrong' };
    const at = this.tokenSpan(text.symbol);
    if (kind === 'text') return { span, kind: 'malformed', field: malformed(written) };
    if (kind === 'boolean') {
      if (written !== 'true' && written !== 'false') return wrong(`'malformed boolean' takes 'true' or 'false', and ${quote(written)} is neither.`, at);
      return { span, kind: 'malformed', field: malformed(written === 'true') };
    }
    if (kind === 'number') {
      if (readNumber(written).state === 'not-a-number') return wrong(`${quote(written)} is not a number. If the chart holds this as text, write malformed text ${quote(written)}.`, at);
      return { span, kind: 'malformed', field: malformed({ number: written }) };
    }
    const read = readStructure(written);
    if (read === null) return wrong(`${quote(written)} is not the text of a structure. A structure is written like Tuple{a:1,b:'x'} or {1,2}, and an empty one Tuple{:} or {}.`, at);
    let field: Field<never>;
    try {
      field = malformed(read);
    } catch (thrown) {
      if (!(thrown instanceof RecordBuildError)) throw thrown;
      return wrong(thrown.message, at);
    }
    const normal = (field as { text: string }).text;
    if (normal !== written) return wrong(`The text of a structure is written in one form only, so that two cases cannot write one value two ways. Write ${quote(normal)}.`, at);
    return { span, kind: 'malformed', field };
  }

  /** Whether a malformed value is one the field allows, which is an error (R-CASE-1). */
  allowed(field: { kind: string; text: string }, shape: Shape): boolean {
    // What the builder refuses (card P3.2a), said here with the place in the file.
    if (allowedValue(field.kind as MalformedKind, field.text, shape)) return true;
    if (field.kind !== 'text') return false;
    if (shape.is === 'date') return !isRefused(readDate(field.text)) || !isRefused(readPartialDate(field.text));
    return shape.is === 'moment' && !isRefused(readMoment(field.text));
  }

  /** The type a record statement writes, as readable text, or null. Its fields are read by that type's row. */
  writtenType(ctx: CaseTupleContext): string | null {
    const written = ctx.caseField().find((field) => field.start?.text === 'recordType')?.caseValue();
    // Read without reporting: the statement reads the field again and reports what is wrong with it.
    return written instanceof CaseTextValueContext ? new Reader(this.file, () => undefined).chart(written.STRING().symbol) : null;
  }

  /** One written value as the field of its shape, or null when it is not allowed there (reported). */
  field(node: CaseFieldNode, shape: Shape): Field<unknown> | null {
    const { value, name } = node;
    const refuse = (message: string, code: PplCode = 'TYPE_MISMATCH'): null => {
      this.report(code, value.span, message);
      return null;
    };
    if (value.kind === 'wrong') return null;
    if (value.kind === 'unrecognized') return refuse(`'${name.value}' is a field of the record model, so it cannot be written as unrecognized. Write its value, or malformed with its kind.`);
    if (value.kind === 'malformed') {
      const kept = value.field as { kind: string; text: string };
      return this.allowed(kept, shape) ? refuse(`'${name.value}' allows this value, so it is not malformed. Write it without 'malformed'.`) : value.field;
    }
    const otherwise = "If the chart really holds this, write it with 'malformed' and its kind.";
    switch (shape.is) {
      case 'text':
        return value.kind === 'text' ? present(value.value) : refuse(`'${name.value}' holds text in single quotes. ${otherwise}`);
      case 'choice':
        if (value.kind !== 'text') return refuse(`'${name.value}' may be ${shape.allowed.map(quote).join(', ')}. ${otherwise}`);
        return shape.allowed.includes(value.value) ? present(value.value) : refuse(`'${name.value}' may be ${shape.allowed.map(quote).join(', ')}, and ${quote(value.value)} is none of them. If the chart really holds it, write malformed text ${quote(value.value)}.`);
      case 'texts':
        if (value.kind !== 'list' || !value.items.every((item) => item.kind === 'text')) return refuse(`'${name.value}' holds a list of texts in braces, such as { 'a', 'b' } or { }. ${otherwise}`);
        return present(value.items.map((item) => (item as { value: string }).value));
      case 'codes': {
        if (value.kind === 'list' && value.items.length === 0) return refuse(`'${name.value}' is an empty list. A record with no code leaves the field out.`);
        const codes = value.kind === 'tuple' ? [value] : value.kind === 'list' ? value.items : null;
        if (codes === null || !codes.every((code) => code.kind === 'tuple')) return refuse(`'${name.value}' holds a code, Tuple { system: '…', code: '…' }, or a list of codes in braces. ${otherwise}`);
        const read = codes.map((code) => this.members((code as { fields: readonly CaseFieldNode[] }).fields, { system: { is: 'text' }, code: { is: 'text' } }));
        return read.includes(null) ? null : present(read);
      }
      case 'members': {
        if (value.kind !== 'tuple') return refuse(`'${name.value}' holds a Tuple with ${Object.keys(shape.members).join(', ')}. ${otherwise}`);
        const read = this.members(value.fields, shape.members);
        return read === null ? null : present(read);
      }
      case 'date': {
        if (value.kind !== 'date') return refuse(`'${name.value}' holds a date, such as @2026-12-27, @2026-12 or @2019. ${otherwise}`);
        if (value.time) {
          const timed = this.localTime(value.text, value.span);
          return timed === null ? null : present(timed);
        }
        const full = readDate(value.text);
        if (!isRefused(full)) return present(recordDate(full, null));
        const partial = readPartialDate(value.text);
        return isRefused(partial) ? refuse(`@${value.text} is not a date (${full.refused}). If the chart really holds it, write malformed text ${quote(value.text)}.`, 'SYNTAX_ERROR') : present(partial);
      }
      case 'moment': {
        if (value.kind !== 'date' || !value.time) return refuse(`'${name.value}' holds a time. ${TIME_FORM} ${otherwise}`);
        const timed = this.localTime(value.text, value.span);
        return timed === null ? null : present((timed.time as { utc: string }).utc);
      }
      case 'quantity':
        if (value.kind !== 'quantity') return refuse(`'${name.value}' holds a number with its unit, such as 5.4 'mmol/L'. ${otherwise}`);
        // Null is a number past the ceiling, which `value` has reported.
        return value.quantity === null ? null : present(value.quantity);
      case 'list': {
        if (value.kind !== 'list') return refuse(`'${name.value}' holds a list in braces. ${otherwise}`);
        if (value.items.length === 0) return refuse(`'${name.value}' is an empty list. A record with none leaves the field out.`);
        // ponytail: a case cannot write a place that was not sent (an absent place). Add a word for it when a case needs one.
        const read = value.items.map((item) => this.field({ span: item.span, name, value: item }, shape.of));
        return read.includes(null) ? null : present(read);
      }
    }
  }

  /** The members of a Tuple as fields of their shapes. An omitted one is absent. Null when any is wrong. */
  members(written: readonly CaseFieldNode[], shapes: { readonly [name: string]: Shape }, extra: (node: CaseFieldNode) => boolean = () => false): { [name: string]: Field<unknown> } | null {
    const out: { [name: string]: Field<unknown> } = Object.fromEntries(Object.keys(shapes).map((name) => [name, absent]));
    let sound = true;
    for (const node of written) {
      const shape = Object.hasOwn(shapes, node.name.value) ? shapes[node.name.value] : undefined;
      if (shape === undefined) {
        if (extra(node)) continue;
        sound = false;
        if (node.value.kind !== 'wrong') this.report('SYNTAX_ERROR', node.name.span, `This Tuple has no field '${node.name.value}'. Its fields are ${Object.keys(shapes).join(', ')}.`);
        continue;
      }
      const field = this.field(node, shape);
      if (field === null) sound = false;
      else out[node.name.value] = field;
    }
    return sound ? out : null;
  }

  /**
   * A statement written as a Tuple. `identity` names the members that must be readable text, because without
   * them nothing can be built (R-REC-5); every other member is a field of `shapes`, or is written as unrecognized.
   */
  statement<T>(ctx: CaseTupleContext, what: string, identity: readonly string[], shapes: { readonly [name: string]: Shape }, make: (identity: { [name: string]: string }, fields: { [name: string]: Field<unknown> }, unknown: Unrecognized[]) => T): CaseStatementNode<T> {
    const span = this.span(ctx);
    const fields = this.tuple(ctx);
    const unknown: Unrecognized[] = [];
    const readable: { [name: string]: string } = {};
    const instead = what === 'record' ? 'Without one it is no record: write it as a rejected statement.' : `Without one no ${what} can be stated.`;
    let sound = true;
    const read = this.members(fields, shapes, (node) => {
      const { name, value } = node;
      if (identity.includes(name.value)) {
        if (value.kind === 'text' && value.value !== '') readable[name.value] = value.value;
        else {
          sound = false;
          if (value.kind !== 'wrong') this.report('TYPE_MISMATCH', value.span, `A ${what} needs a readable '${name.value}': text in single quotes that is not empty. ${instead}`);
        }
        return true;
      }
      if (value.kind === 'unrecognized') {
        unknown.push(unrecognized(name.value, value.text));
        return true;
      }
      sound = false;
      if (value.kind !== 'wrong') {
        this.report('SYNTAX_ERROR', name.span, `A ${what} has no field '${name.value}'. If the chart holds a field the model does not know, write it on purpose: ${name.value}: unrecognized '…'.`);
      }
      return true;
    });
    const missing = identity.filter((name) => !fields.some((field) => field.name.value === name));
    if (missing.length > 0) {
      sound = false;
      this.report('MISSING_CLAUSE', span, `This ${what} does not state ${missing.map((name) => `'${name}'`).join(', ')}. ${instead}`);
    }
    if (read === null || !sound) return { span, fields, built: null };
    try {
      return { span, fields, built: make(readable, read, unknown) };
    } catch (thrown) {
      if (!(thrown instanceof RecordBuildError)) throw thrown;
      this.report('SYNTAX_ERROR', span, thrown.message);
      return { span, fields, built: null };
    }
  }
}

const TEXT: Shape = { is: 'text' };
/** Each statement that is written as a Tuple: its readable members, its fields, and its builder. */
const TUPLE_STATEMENTS = {
  record: (reader: Reader, ctx: CaseTupleContext) =>
    reader.statement(ctx, 'record', ['source', 'localId', 'revision'], recordShapes(reader.writtenType(ctx)), (id, fields, unknown) =>
      buildRecord({ key: { source: id['source']!, localId: id['localId']! }, revision: id['revision']!, ...fields, unrecognized: unknown } as unknown as EvidenceRecord),
    ),
  retraction: (reader: Reader, ctx: CaseTupleContext) =>
    reader.statement(ctx, 'retraction', ['id', 'source'], { localId: TEXT, ...SHAPES.Retraction }, (id, { localId, ...fields }, unknown) =>
      buildRetraction({ id: id['id']!, key: { source: id['source']!, localId }, ...fields, unrecognized: unknown } as unknown as Retraction),
    ),
  coverage: (reader: Reader, ctx: CaseTupleContext) =>
    reader.statement(ctx, 'coverage statement', ['id'], SHAPES.CoverageStatement, (id, fields, unknown) => buildCoverage({ id: id['id']!, ...fields, unrecognized: unknown } as unknown as CoverageStatement)),
  failure: (reader: Reader, ctx: CaseTupleContext) =>
    reader.statement(ctx, 'failure statement', ['id'], SHAPES.AcquisitionFailure, (id, fields, unknown) => buildFailure({ id: id['id']!, ...fields, unrecognized: unknown } as unknown as AcquisitionFailure)),
  rejected: (reader: Reader, ctx: CaseTupleContext) =>
    reader.statement(ctx, 'rejected item', ['id'], SHAPES.RejectedItem, (id, fields, unknown) => buildRejectedItem({ id: id['id']!, ...fields, unrecognized: unknown } as unknown as RejectedItem)),
};
type TupleWord = keyof typeof TUPLE_STATEMENTS;
/** The lists a case must state, or say are empty (R-CASE-10): the word before `none`, and the statement's word. */
const NONE_WORDS: { readonly [plural: string]: 'retraction' | 'failure' | 'rejected' } = { retractions: 'retraction', failures: 'failure', rejected: 'rejected' };

/** Cuts tokens into pieces, a new one at each token that `starts` says begins one outside every brace. */
function cut(tokens: readonly Token[], starts: (token: Token) => boolean): Token[][] {
  const pieces: Token[][] = [[]];
  let depth = 0;
  for (const token of tokens) {
    if (depth === 0 && starts(token)) pieces.push([]);
    if (token.type === OPEN) depth += 1;
    else if (token.type === CLOSE && depth > 0) depth -= 1;
    pieces.at(-1)!.push(token);
  }
  return pieces;
}

const EXPECT_FORM = `An expected result is written: expect evidence "Name" Unknown because Missing; expect define "Name" True supported by 's1/r1@1'; expect recommendation "Name" Proposed; or expect marker "Name".`;

/**
 * Reads one `expect` line from its tokens (card P3.5). Its words are checked here and mean nothing to the
 * grammar. Null when the line is wrong (reported).
 */
function expectLine(tokens: readonly Token[], reader: Reader): CaseExpectNode | null {
  const span = spanBetween(reader.file, tokens[0]!, tokens.at(-1)!);
  let at = 1;
  const wrong = (message: string, token: Token | undefined = tokens[at]): null => {
    reader.report('SYNTAX_ERROR', token === undefined ? span : reader.tokenSpan(token), message);
    return null;
  };
  const word = (): string | undefined => tokens[at]?.text ?? undefined;
  /** One or more items with commas between them. */
  const list = <T>(item: (token: Token) => T | null, what: string): T[] | null => {
    const items: T[] = [];
    for (;;) {
      const token = tokens[at];
      if (token === undefined) return wrong(`${what} is missing here. ${EXPECT_FORM}`, tokens.at(-1));
      const read = item(token);
      if (read === null) return null;
      items.push(read);
      at += 1;
      if (word() !== ',') return items;
      at += 1;
    }
  };

  const kind = EXPECT_KINDS.find((k) => k === word());
  if (kind === undefined) return wrong(`'expect' is followed by ${EXPECT_KINDS.join(', ').replace(/, ([^,]*)$/, ' or $1')}. ${EXPECT_FORM}`, tokens[at] ?? tokens[0]);
  at += 1;
  const nameToken = tokens[at];
  if (nameToken?.type !== PplParser.QUOTEDIDENTIFIER) return wrong(`'expect ${kind}' is followed by the name of the rule in double quotes.`, nameToken ?? tokens[at - 1]);
  const name = reader.text(nameToken);
  if (name === null) return null;
  at += 1;

  let value: CaseExpectNode['value'] = null;
  let causes: string[] | null = null;
  let supportedBy: string[] | null = null;
  if (kind !== 'marker') {
    const allowed: readonly string[] = kind === 'recommendation' ? DISPOSITIONS : DECISIONS;
    // SPEC 4.4 writes `Unknown` and VOCAB 8.3 writes `false`, so a decision is read in either case.
    const written = word();
    const found = allowed.find((v) => v === written || (kind !== 'recommendation' && v.toLowerCase() === written));
    if (found === undefined) return wrong(`The expected result of ${kind === 'recommendation' ? 'a recommendation' : kind === 'evidence' ? 'evidence' : `a ${kind}`} is ${allowed.join(', ').replace(/, ([^,]*)$/, ' or $1')}.`, tokens[at] ?? tokens[at - 1]);
    value = found as CaseExpectNode['value'];
    at += 1;
    if (word() === 'because') {
      if (value !== 'Unknown') return wrong(`'because' gives the causes of an Unknown result, and this line expects ${value}.`);
      at += 1;
      causes = list((token) => (CAUSES.includes(token.text ?? '') ? token.text! : wrong(`${show(token)} is not a cause. The causes are ${CAUSES.join(', ')}.`, token)), 'A cause');
      if (causes === null) return null;
    } else if (value === 'Unknown') {
      return wrong(`An Unknown result states its causes: expect ${kind} "${name.value}" Unknown because Missing.`, tokens[at - 1]);
    }
    if (word() === 'supported' && tokens[at + 1]?.text === 'by') {
      if (value !== 'True' && value !== 'False') return wrong(`'supported by' names the records behind a True or False result, and this line expects ${value}.`);
      at += 2;
      // `supported by none` says that no record stands behind the result, which differs from not saying.
      if (word() === 'none') {
        at += 1;
        supportedBy = [];
      } else supportedBy = list((token) => (token.type === PplParser.STRING ? (reader.text(token)?.value ?? null) : wrong(`A supporting record is written in single quotes as source/localId@revision, such as 's1/r1@1', but found ${show(token)}.`, token)), 'A supporting record');
      if (supportedBy === null) return null;
    }
  }
  if (tokens[at] !== undefined) return wrong(`${show(tokens[at]!)} does not belong here. ${EXPECT_FORM}`);
  return { span, kind, name, value, causes, supportedBy };
}

/**
 * Reads a case file and reports its errors. `tree` is null when the source checks fail or there is any syntax
 * error. Otherwise it holds every case, and the diagnostics say which fields and statements are wrong.
 */
export function parseCases(sourceText: string, fileName: string): { readonly tree: CaseFileNode | null; readonly diagnostics: readonly PplDiagnostic[] } {
  const scan = scanSource(sourceText, fileName);
  if (scan.diagnostics.length > 0) return { tree: null, diagnostics: scan.diagnostics };
  const { tokens, found, badCharacters } = readTokens(sourceText, scan.unclosed);

  const diagnostics: PplDiagnostic[] = [];
  let rule: string | null = null;
  const report: Report = (code, span, message, related) => {
    diagnostics.push({ code, severity: 'error', span, rule, message, ...(related === undefined ? {} : { related }) });
  };
  const done = (tree: CaseFileNode | null) => {
    const order = (a: PplDiagnostic, b: PplDiagnostic) => (before(a.span.start, b.span.start) ? -1 : before(b.span.start, a.span.start) ? 1 : 0);
    return { tree, diagnostics: capped([...diagnostics].sort(order)) };
  };
  const syntax = ({ at, end, message }: { at: Position; end: Position; message: string }) => report('SYNTAX_ERROR', { file: fileName, start: at, end }, message);

  [...found, ...badCharacters].forEach(syntax);
  if (tokens.length === 0 && diagnostics.length === 0) syntax({ at: { line: 1, column: 1 }, end: { line: 1, column: 1 }, message: "The file is empty. A case file starts with 'case' and the name of the case in double quotes." });
  if (diagnostics.length > 0) return done(null);

  const reader = new Reader(fileName, report);
  const [stray, ...pieces] = cut(tokens, (token) => token.type === CASE);
  if (stray!.length > 0) {
    const first = stray![0]!;
    syntax({ at: startOf(first), end: endOf(first), message: `A case file starts with 'case' and the name of the case in double quotes, but found ${show(first)}.` });
  }

  let broken = stray!.length > 0;
  const cases: CaseNode[] = [];
  for (const piece of pieces) {
    const reportedBefore = diagnostics.length;
    const [header, ...statements] = cut(piece, (token) => (token.type === PplParser.IDENTIFIER && STATEMENT_WORDS.includes(token.text ?? '')) || CONTEXT_WORDS.includes(token.type));
    rule = null;
    const headerError = parsePiece(header!, []);
    if (headerError !== null && 'at' in headerError) {
      syntax(headerError);
      broken = true;
      continue;
    }
    const caseSpan = spanBetween(fileName, piece[0]!, piece.at(-1)!);
    const nameToken = header![1]!;
    if (nameToken.type !== PplParser.QUOTEDIDENTIFIER) report('SYNTAX_ERROR', spanBetween(fileName, nameToken, nameToken), `The name of a case is written in double quotes: case "${nameToken.text}".`);
    const name = decodeText(nameToken, fileName, report);
    rule = name.value;
    const earlierCase = cases.find((other) => other.name.value === name.value);
    if (earlierCase !== undefined) report('DUPLICATE_NAME', name.span, `"${name.value}" is already the name of the case on line ${earlierCase.name.span.start.line}. Each case has its own name.`, earlierCase.name.span);

    // What the case states, each at most once (R-CASE-2).
    const seen = new Map<string, Span>();
    const once = (what: string, span: Span, key = what): boolean => {
      const earlier = seen.get(key);
      if (earlier !== undefined) report('REPEATED_CLAUSE', span, `'${what}' is written twice in this case. The first is on line ${earlier.start.line}.`, earlier);
      else seen.set(key, span);
      return earlier === undefined;
    };
    let program: CaseNode['program'] = null;
    let snapshot: TextNode | null = null;
    const context: { subject?: string; episode?: object; encounter?: object; runDate?: unknown; episodeStarted?: unknown } = {};
    let contextSound = true;
    const stated: { [W in TupleWord]: CaseStatementNode<any>[] } = { record: [], retraction: [], coverage: [], failure: [], rejected: [] };
    const data: { [W in DataWord]: CaseDataNode[] } = { request: [], answer: [], actor: [], registry: [] };
    let zone: TextNode | null = null;
    let runDate: CaseNode['runDate'] = null;
    let started: string | null = null;
    const none = new Map<string, Span>();
    let previous = '';
    let caseBroken = false;
    const expects: CaseExpectNode[] = [];
    // The zone is read first, so that a time may be written before the `zone` line. Its mistakes are reported in the loop.
    reader.zone = null;
    const zoneToken = statements.find((statement) => statement[0]!.text === 'zone')?.[1];
    if (zoneToken?.type === PplParser.STRING) {
      try {
        const name = zoneToken.text!.slice(1, -1);
        checkZone(name);
        reader.zone = name;
      } catch {
        // Not a zone: reported where the statement is read.
      }
    }

    for (const statement of statements) {
      const first = statement[0]!;
      const word = first.text ?? '';
      const after = previous;
      previous = word;
      if (word === 'expect') {
        const read = expectLine(statement, reader);
        if (read === null) continue;
        const earlier = expects.find((other) => other.name.value === read.name.value);
        if (earlier === undefined) expects.push(read);
        else report('REPEATED_CLAUSE', read.span, `"${read.name.value}" already has an expected result, on line ${earlier.span.start.line}. Each rule is expected once in a case.`, earlier.span);
        continue;
      }
      const parsed = parsePiece(header!, statement);
      if (parsed === null) continue;
      if ('at' in parsed) {
        syntax(parsed);
        broken = true;
        caseBroken = true;
        continue;
      }
      const span = reader.span(parsed);
      const head = reader.tokenSpan(first);
      const misplaced = (expects: string) => report('SYNTAX_ERROR', head, `'${word}' is followed by ${expects}.`);

      if (parsed instanceof CaseProgramContext) {
        if (word !== 'program') misplaced(Object.hasOwn(TUPLE_STATEMENTS, word) ? `a Tuple: ${word} Tuple { … }` : 'one value');
        else if (once('program', span)) {
          // Each part of the name is read as in a program's `library` line, so a quoted name compares without its quotes.
          const q = parsed.qualifiedIdentifier();
          const parts = [...q.qualifier().map((part) => part.identifier()), q.identifier()].map((part) => reader.text(part.start!)?.value ?? '');
          program = { span, library: parts.join('.'), version: reader.text(parsed.versionSpecifier().STRING().symbol)?.value ?? '' };
        }
      } else if (parsed instanceof CaseTextContext) {
        if (word === 'zone') {
          if (!once('zone', span)) continue;
          const text = reader.text(parsed.STRING().symbol);
          zone = text;
          if (text !== null && reader.zone !== text.value) report('SYNTAX_ERROR', reader.tokenSpan(parsed.STRING().symbol), `${quote(text.value)} is not a time zone. A clinic's time zone is a region name, such as 'America/New_York', or 'UTC' for a clinic with none filled in.`);
        } else if (word !== 'subject' && word !== 'snapshot') {
          misplaced(Object.hasOwn(TUPLE_STATEMENTS, word) ? `a Tuple: ${word} Tuple { … }` : word === 'program' ? "the library and its version: program Name version '1.0.0'" : 'a date, such as @2026-12-27');
        } else if (once(word, span)) {
          const text = reader.text(parsed.STRING().symbol);
          if (word === 'snapshot') snapshot = text;
          else if (text === null) contextSound = false;
          else context.subject = text.value;
        }
      } else if (parsed instanceof CaseDateContext) {
        const token = parsed.DATE()?.symbol ?? parsed.DATETIME()!.symbol;
        const text = token.text!.slice(1);
        const at = reader.tokenSpan(token);
        if (word === 'now') {
          // `now` is the run date with its time, for a program that counts hours (R-CASE-V1). A case states `today` or `now`, not both.
          if (seen.has('today')) {
            report('REPEATED_CLAUSE', span, `This case writes both 'today' and 'now'. Write one: 'now' is the run date with its time.`, seen.get('today')!);
            continue;
          }
          once('now', span, 'today');
          const timed = parsed.DATETIME() === null ? null : reader.localTime(text, at);
          if (parsed.DATETIME() === null) report('SYNTAX_ERROR', at, `'now' takes a time. ${TIME_FORM} For a date alone, write 'today'.`);
          if (timed === null) contextSound = false;
          else {
            context.runDate = timed;
            runDate = { word: 'now', text };
          }
        } else if (word !== 'today' && word !== 'started') {
          misplaced(Object.hasOwn(TUPLE_STATEMENTS, word) ? `a Tuple: ${word} Tuple { … }` : 'text in single quotes');
        } else if (word === 'started' && !(after === 'episode' && 'known' in (context.episode ?? {}))) {
          report('SYNTAX_ERROR', head, "'started' says when a known episode began, so it comes directly after it: episode 'e1' started @2026-05-01.");
        } else if (once(word, span)) {
          const date = readDate(text);
          if (parsed.DATETIME() !== null) {
            report('SYNTAX_ERROR', at, word === 'today' ? "'today' takes a date without a time, such as @2026-12-27. It is the run date at the clinic." : "'started' takes a date without a time, such as @2026-05-01.");
            contextSound = false;
          } else if (isRefused(date)) {
            const partial = !isRefused(readPartialDate(text));
            report('SYNTAX_ERROR', at, partial ? `'${word}' takes a full date, with its month and day, and @${text} is not one.` : `@${text} is not a date (${date.refused}).`);
            contextSound = false;
          } else if (word === 'today') {
            context.runDate = recordDate(date, null);
            runDate = { word: 'today', text };
          } else {
            context.episodeStarted = date;
            started = text;
          }
        }
      } else if (parsed instanceof CaseContextContext) {
        if (!once(word, span)) continue;
        const binding = parsed.caseBinding();
        const known = binding.STRING();
        if (known !== null) {
          const id = reader.text(known.symbol);
          if (id === null) contextSound = false;
          else context[word as 'episode' | 'encounter'] = { known: id.value };
          continue;
        }
        const [unknown, because, ...causes] = binding.IDENTIFIER();
        if (unknown!.getText() !== 'unknown' || because!.getText() !== 'because') {
          report('SYNTAX_ERROR', reader.span(binding), `'${word}' is followed by its ID in single quotes, or by 'unknown because' and the cause: ${word} unknown because Conflicting.`);
          contextSound = false;
          continue;
        }
        const wrong = causes.find((cause) => !CAUSES.includes(cause.getText()));
        if (wrong !== undefined) {
          report('SYNTAX_ERROR', reader.tokenSpan(wrong.symbol), `'${wrong.getText()}' is not a cause. The causes are ${CAUSES.join(', ')}.`);
          contextSound = false;
        } else context[word as 'episode' | 'encounter'] = { unknown: causes.map((cause) => cause.getText()) };
      } else if (parsed instanceof CaseRecordContext) {
        if (Object.hasOwn(TUPLE_STATEMENTS, word)) stated[word as TupleWord].push(TUPLE_STATEMENTS[word as TupleWord](reader, parsed.caseTuple()));
        else if ((DATA_WORDS as readonly string[]).includes(word)) {
          // One actor answers in a case; requests, answers and registry entries may be many.
          if (word === 'actor' && !once('actor', span)) continue;
          const fields = reader.tuple(parsed.caseTuple());
          data[word as DataWord].push({ span: reader.span(parsed.caseTuple()), fields, built: caseData(fields, report) });
        }
        else report('SYNTAX_ERROR', head, word === 'retractions' || word === 'failures' ? `'${word}' is followed by 'none'. One ${NONE_WORDS[word]} is written '${NONE_WORDS[word]} Tuple { … }'.` : `'${word}' is not followed by a Tuple. ${STATEMENTS}`);
      } else if (parsed instanceof CaseNoneContext) {
        if (!Object.hasOwn(NONE_WORDS, word)) report('SYNTAX_ERROR', head, `'${word} none' is not a statement. A case may write 'failures none', 'retractions none' and 'rejected none'.`);
        else if (once(`${word} none`, span)) none.set(word, span);
      }
    }

    // A case states its failures, retractions and rejected items, or says that there are none (R-CASE-10).
    for (const [plural, word] of Object.entries(NONE_WORDS)) {
      const written = none.get(plural);
      const first = stated[word][0];
      if (written !== undefined && first !== undefined) {
        report('REPEATED_CLAUSE', written, `This case writes '${plural} none' and also states a ${word === 'rejected' ? 'rejected item' : word} on line ${first.span.start.line}. Write one or the other.`, first.span);
      } else if (written === undefined && first === undefined && !caseBroken) {
        const one = word === 'rejected' ? 'rejected item' : word;
        report('MISSING_CLAUSE', name.span, `This case states no ${one} and does not write '${plural} none'. A case states its failures, retractions and rejected items, or says that there are none.`);
      }
    }

    const missing = ['program', 'subject', 'episode', 'encounter', 'snapshot'].filter((what) => !seen.has(what));
    if (missing.length > 0 && !caseBroken) { // `zone` is needed only by a case that writes a time, and `localTime` asks for it there.
      report('MISSING_CLAUSE', name.span, `This case does not state ${missing.map((what) => `'${what}'`).join(', ')}. Nothing is filled in for a case: ${STATEMENTS.replace('The statements', 'the statements')}`);
    }
    let built: EvaluationContext | null = null;
    if (contextSound && context.subject !== undefined && context.episode !== undefined && context.encounter !== undefined) {
      try {
        built = buildContext(context as unknown as EvaluationContext);
      } catch (thrown) {
        if (!(thrown instanceof RecordBuildError)) throw thrown;
        report('SYNTAX_ERROR', name.span, thrown.message);
      }
    }
    cases.push({ span: caseSpan, name, program, snapshot, zone, runDate, started, requests: data.request, answers: data.answer, actor: data.actor[0] ?? null, registry: data.registry, context: built, records: stated.record, retractions: stated.retraction, coverage: stated.coverage, failures: stated.failure, rejected: stated.rejected, expects, errors: diagnostics.length - reportedBefore });
  }
  rule = null;
  return done(broken ? null : { cases });
}
