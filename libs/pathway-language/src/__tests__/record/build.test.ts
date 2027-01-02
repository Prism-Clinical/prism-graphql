import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  RecordBuildError,
  absent,
  buildContext,
  buildCoverage,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  buildSnapshot,
  builtKind,
  malformed,
  present,
  quantityOf,
  unrecognized,
} from '../../record/build';
import type { CoverageStatement, EvidenceRecord, Field, RecordDate, UnreadValue } from '../../record/types';
import { isRefused, readDate, readMoment, readPartialDate, recordDate } from '../../time';
import type { CalendarDate, Moment, PartialDate } from '../../time';
import { parseProgram } from '../../text/parse';
import { compileText } from '../../text/compile';

/** P3.1: typed records and their one builder. */

const made = <T>(value: T): Exclude<T, { refused: unknown }> => {
  if (isRefused(value)) throw new Error(`refused: ${value.refused}`);
  return value as Exclude<T, { refused: unknown }>;
};
const day = (text: string): RecordDate => made(recordDate(text, null));
const timed = (date: string, utc: string, zone = 'America/New_York'): RecordDate => made(recordDate(date, { utc, zone }));
const partial = (text: string): PartialDate => made(readPartialDate(text));
const moment = (text: string): Moment => made(readMoment(text));

/** A record with every field stated. */
const record = (change: Partial<EvidenceRecord> = {}): EvidenceRecord => ({
  key: { source: 's1', localId: 'r1' },
  revision: '1',
  recordType: present('demo-model/DemoAssessment@0.1'),
  subject: present('P1'),
  supersedes: absent,
  episode: present('E1'),
  encounter: present('N1'),
  concept: present([{ system: present('demo-cs'), code: present('item-x') }]),
  assertion: present('Affirmed'),
  assertionKind: present('ClinicianDocumented'),
  author: present({ actor: present('u1'), permissions: present([]) }),
  provenance: present({ acquisition: present('a0'), sourceRecordRef: present('s1:r1:1') }),
  observed: absent,
  recorded: absent,
  storedAt: absent,
  unrecognized: [],
  ...change,
});
const coverage = (change: Partial<CoverageStatement> = {}): CoverageStatement => ({
  id: 'cov-all',
  appliesTo: present('snap-1'),
  recordType: present('demo-model/DemoAssessment@0.1'),
  subject: present('P1'),
  sources: present(['s1', 's2']),
  status: present('Complete'),
  attestedBy: present('demo-adapter@1'),
  unrecognized: [],
  ...change,
});
/** Builds a record from a value the types would not allow, as plain JavaScript could. */
const buildAny = (value: unknown): EvidenceRecord => buildRecord(value as EvidenceRecord);
const deeplyFrozen = (value: unknown): boolean =>
  value === null || typeof value !== 'object' || (Object.isFrozen(value) && Object.values(value).every(deeplyFrozen));

describe('buildRecord is the only way to make a record (R-REC-5)', () => {
  it('builds a record with every field stated, and gives the same values back', () => {
    const built = buildRecord(record());
    expect(built).toEqual(record());
    expect(builtKind(built)).toBe('EvidenceRecord');
  });
  it('a built value is deeply frozen, and is not the object that was given', () => {
    const given = record({ unrecognized: [unrecognized('extra', { members: { a: { number: '1' } } })] });
    const built = buildRecord(given);
    expect(deeplyFrozen(built)).toBe(true);
    expect(built).not.toBe(given);
    expect(Object.isFrozen(given)).toBe(false);
  });
  it('a record made without the builder, and a copy of a built one, are not built', () => {
    const built = buildRecord(record());
    expect(builtKind(record())).toBeNull();
    expect(builtKind({ ...built })).toBeNull();
    expect(builtKind(JSON.parse(JSON.stringify(built)))).toBeNull();
    expect(builtKind(null)).toBeNull();
    expect(builtKind('record')).toBeNull();
  });
  it('a record with a null, empty or missing source, local ID or revision cannot be built, and the error says to pass a rejected item', () => {
    const rejected = /Pass a rejected item instead/;
    expect(() => buildAny({ ...record(), key: { source: 's1', localId: null } })).toThrow(rejected);
    expect(() => buildAny({ ...record(), key: { source: 's1' } })).toThrow(RecordBuildError);
    expect(() => buildAny({ ...record(), key: { source: '', localId: 'r1' } })).toThrow(rejected);
    expect(() => buildAny({ ...record(), key: null })).toThrow(rejected);
    expect(() => buildAny({ ...record(), revision: 1 })).toThrow(rejected);
    expect(() => buildAny({ ...record(), revision: undefined })).toThrow(rejected);
  });
  it('leaving a field unstated is refused, and the types make it an error before that', () => {
    for (const name of ['recordType', 'subject', 'supersedes', 'episode', 'encounter', 'concept', 'assertion', 'assertionKind', 'author', 'provenance', 'observed', 'recorded', 'storedAt', 'unrecognized']) {
      const { [name as keyof EvidenceRecord]: left, ...rest } = record();
      expect(left).toBeDefined();
      expect(() => buildAny(rest)).toThrow(RecordBuildError);
    }
    const neverRun = () => {
      const { observed, ...withoutObserved } = record();
      // @ts-expect-error observed is not stated
      buildRecord(withoutObserved);
      const { storedAt, ...withoutStoredAt } = record();
      // @ts-expect-error storedAt is not stated
      buildRecord(withoutStoredAt);
      const { recorded, ...withoutRecorded } = record();
      // @ts-expect-error recorded is not stated
      buildRecord(withoutRecorded);
      return [observed, storedAt, recorded];
    };
    expect(neverRun).toBeInstanceOf(Function);
  });
  it('types compile only with known fields, and an unknown member is refused at run time', () => {
    expect(() => buildAny({ ...record(), colour: present('blue') })).toThrow(/goes in 'unrecognized'/);
    expect(() => buildAny({ ...record(), author: present({ actor: present('u1'), permissions: present([]), role: present('x') }) })).toThrow(RecordBuildError);
    const neverRun = () => {
      // @ts-expect-error a record has no field colour
      buildRecord({ ...record(), colour: present('blue') });
      // @ts-expect-error a malformed field needs its kind
      const noKind: Field<string> = { state: 'malformed', text: 'x' };
      // @ts-expect-error the old reason member is gone
      const reason: Field<string> = { state: 'malformed', kind: 'text', text: 'x', reason: 'bad' };
      return [noKind, reason];
    };
    expect(neverRun).toBeInstanceOf(Function);
  });
  it('a field must be stated as present, absent or malformed', () => {
    expect(() => buildAny({ ...record(), subject: 'P1' })).toThrow(/present, absent or malformed/);
    expect(() => buildAny({ ...record(), subject: null })).toThrow(RecordBuildError);
    expect(() => buildAny({ ...record(), subject: { state: 'unknown' } })).toThrow(RecordBuildError);
    expect(() => buildAny({ ...record(), subject: { state: 'malformed', text: 'x' } })).toThrow(RecordBuildError);
    expect(() => buildAny({ ...record(), subject: { state: 'malformed', kind: 'date', text: 'x' } })).toThrow(/kinds are/);
    expect(() => buildAny({ ...record(), subject: { state: 'absent', value: 'P1' } })).toThrow(RecordBuildError);
    expect(() => buildAny({ ...record(), subject: present(5) })).toThrow(/state the field as malformed/);
  });
  it('null, absent and a bad string are three different fields', () => {
    // A number where text belongs. Any text, the empty one included, is a value a text field allows (card P3.2a).
    const [none, missing, bad] = [malformed(null), absent, malformed({ number: '7' })];
    expect(none).toEqual({ state: 'malformed', kind: 'null', text: 'null' });
    expect(missing).toEqual({ state: 'absent' });
    expect(bad).toEqual({ state: 'malformed', kind: 'number', text: '7' });
    expect(() => buildRecord(record({ subject: malformed('') }))).toThrow(/holds a value that the field allows/);
    const built = [none, missing, bad].map((subject) => buildRecord(record({ subject })).subject);
    expect(new Set(built.map((field) => JSON.stringify(field))).size).toBe(3);
  });
  it("a choice outside the record model's list can be built only as malformed text, and 'Indeterminate' only as present", () => {
    expect(() => buildAny({ ...record(), assertion: present('Maybe') })).toThrow(/state the field as malformed/);
    expect(buildRecord(record({ assertion: malformed('Maybe') })).assertion).toEqual({ state: 'malformed', kind: 'text', text: 'Maybe' });
    expect(buildRecord(record({ assertion: present('Indeterminate') })).assertion).toEqual({ state: 'present', value: 'Indeterminate' });
    expect(() => buildAny({ ...record(), assertionKind: present('Rumour') })).toThrow(RecordBuildError);
  });
  it('text that holds half of a surrogate pair cannot be kept', () => {
    expect(() => buildRecord(record({ subject: present('P\uD800') }))).toThrow(/surrogate/);
    expect(() => malformed('\uDC00')).toThrow(/surrogate/);
  });
});

describe('codes: every code is kept (R-REC-7)', () => {
  const code = (system: string, value: string) => ({ system: present(system), code: present(value) });
  it('a record with three codes gives back three in the same order, duplicates included', () => {
    const codes = [code('loinc', 'b'), code('snomed', 'a'), code('loinc', 'b')];
    expect(buildRecord(record({ concept: present(codes) })).concept).toEqual({ state: 'present', value: codes });
  });
  it('a list in which one code has no system can be built, and the others are unchanged', () => {
    const codes = [code('loinc', 'b'), { system: absent, code: present('local-1') }, { system: malformed(null), code: malformed({ number: '5' }) }];
    const built = buildRecord(record({ concept: present(codes) })).concept;
    expect(built).toEqual({ state: 'present', value: codes });
  });
  it('an empty present list is refused, and the caller states concept as absent', () => {
    expect(() => buildRecord(record({ concept: present([]) }))).toThrow(/State 'concept' as absent/);
    expect(buildRecord(record({ concept: absent })).concept).toEqual({ state: 'absent' });
  });
  it('a single code that is not in a list is a type error, and is refused', () => {
    expect(() => buildAny({ ...record(), concept: present(code('loinc', 'b')) })).toThrow(/One code is a list of one/);
    const neverRun = () => {
      // @ts-expect-error one code must be in a list
      buildRecord(record({ concept: present(code('loinc', 'b')) }));
    };
    expect(neverRun).toBeInstanceOf(Function);
  });
});

describe('dates come from the time module, and the builder adds no date code', () => {
  const utc = '2026-12-28T01:00:00.000Z';
  it('the date 2026-12-27 with its UTC time and zone can be built and gives back exactly those three values', () => {
    const built = buildRecord(record({ observed: present(timed('2026-12-27', utc)) }));
    expect(built.observed).toEqual({ state: 'present', value: { date: '2026-12-27', time: { utc, zone: 'America/New_York' } } });
  });
  it('the same record with the date 2026-12-28 can be built too and is a different value, because nothing is converted', () => {
    const [a, b] = ['2026-12-27', '2026-12-28'].map((date) => buildRecord(record({ observed: present(timed(date, utc)) })).observed);
    expect(b).toEqual({ state: 'present', value: { date: '2026-12-28', time: { utc, zone: 'America/New_York' } } });
    expect(a).not.toEqual(b);
  });
  it('a date the time module would not make is refused, whatever the type says', () => {
    const given = (date: string, time: unknown) => buildAny({ ...record(), observed: present({ date, time }) });
    expect(() => given('2026-12-26', { utc, zone: 'America/New_York' })).toThrow(/date-far-from-time/);
    expect(() => given('2026-12-29', { utc, zone: 'America/New_York' })).toThrow(/date-far-from-time/);
    expect(() => given('2026-12-27', { utc: '2026-12-28T01:00:00Z', zone: 'America/New_York' })).toThrow(/not-this-form/);
    expect(() => given('2026-12-27', { utc: '2026-12-27T20:00:00.000-05:00', zone: 'America/New_York' })).toThrow(/not-this-form/);
    expect(() => given('2026-12-27', { utc, zone: '' })).toThrow(/bad-zone/);
    expect(() => given('2026-02-30', null)).toThrow(/no-such-day/);
    expect(() => buildAny({ ...record(), observed: present('2026-12-27') })).toThrow(/State the field as malformed/);
    expect(() => buildAny({ ...record(), observed: present({ date: '2026-12-27' }) })).toThrow(RecordBuildError);
  });
  it('a date with no time can be built', () => {
    expect(buildRecord(record({ observed: present(day('2026-12-27')) })).observed).toEqual({ state: 'present', value: { date: '2026-12-27', time: null } });
  });
  it('2026-02-30, 2025-02-29 and a time with neither Z nor an offset can be built only as malformed text', () => {
    for (const text of ['2026-02-30', '2025-02-29', '2026-12-27T20:00:00']) {
      expect(isRefused(readDate(text))).toBe(true);
      expect(buildRecord(record({ observed: malformed(text) })).observed).toEqual({ state: 'malformed', kind: 'text', text });
    }
  });
  it('a year and a year and a month can be built and come back as written; 2019, 2019-01 and 2019-01-01 are three values (P3.0c)', () => {
    const values = [present(partial('2019')), present(partial('2019-01')), present(day('2019-01-01'))];
    const built = values.map((observed) => buildRecord(record({ observed, recorded: observed })));
    expect(built.map((r) => r.observed)).toEqual([
      { state: 'present', value: '2019' },
      { state: 'present', value: '2019-01' },
      { state: 'present', value: { date: '2019-01-01', time: null } },
    ]);
    expect(built[1]!.recorded).toEqual({ state: 'present', value: '2019-01' });
    expect(() => buildAny({ ...record(), observed: present('2019-13') })).toThrow(RecordBuildError);
    expect(() => buildAny({ ...record(), storedAt: present('2019') })).toThrow(RecordBuildError);
  });
  it('recorded and storedAt are kept apart from observed: the builder never copies one date into another (R-REC-6)', () => {
    const built = buildRecord(record({ recorded: present(day('2026-12-20')), storedAt: present(moment('2026-12-21T09:30:00.000Z')) }));
    expect(built.observed).toEqual({ state: 'absent' });
    expect(built.recorded).toEqual({ state: 'present', value: { date: '2026-12-20', time: null } });
    expect(built.storedAt).toEqual({ state: 'present', value: '2026-12-21T09:30:00.000Z' });
    expect(() => buildAny({ ...record(), storedAt: present('2026-12-21T09:30:00Z') })).toThrow(/one form of the time module/);
  });
  it('a build gives the same bytes whatever the zone of the machine (CI runs this in three zones)', () => {
    const built = buildRecord(record({ observed: present(timed('2026-12-27', utc)), recorded: present(partial('2026-12')), storedAt: present(moment(utc)) }));
    expect(JSON.stringify([built.observed, built.recorded, built.storedAt])).toBe(
      '[{"state":"present","value":{"date":"2026-12-27","time":{"utc":"2026-12-28T01:00:00.000Z","zone":"America/New_York"}}},{"state":"present","value":"2026-12"},{"state":"present","value":"2026-12-28T01:00:00.000Z"}]',
    );
  });
  it('a program cannot name observed, recorded or storedAt: each gives the same error as an unknown field, at the name', () => {
    const schematic = readFileSync(join(__dirname, '../programs/schematic.ppl'), 'utf8');
    expect(schematic.split("established when assertion = 'Affirmed'")).toHaveLength(2);
    const program = (field: string) => schematic.replace("established when assertion = 'Affirmed'", `established when ${field} = 'Affirmed'`);
    const errors = (field: string) => {
      const result = compileText(program(field), 'x.ppl');
      return result.diagnostics.filter((d) => d.severity === 'error').map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column} ${d.message}`);
    };
    expect(parseProgram(program('assertion'), 'x.ppl').diagnostics).toEqual([]);
    expect(errors('assertion')).toEqual([]);
    const unknown = errors('colour');
    expect(unknown).toHaveLength(1);
    expect(unknown[0]).toContain("has no field 'colour'");
    for (const field of ['recorded', 'storedAt', 'observed']) expect(errors(field)).toEqual([unknown[0]!.replace('colour', field)]);
  });
});

describe('numbers follow R-REC-2, through the number module', () => {
  const quantity = (text: string) => quantityOf(text, 'mg');
  const asMalformed = (text: string) => malformed({ number: text });
  it('1, 1.0 and 1E0 are one value', () => {
    expect(['1', '1.0', '1E0'].map((text) => quantity(text).value)).toEqual(['1', '1', '1']);
  });
  it('9007199254740993 and 9007199254740992 are two values', () => {
    expect(quantity('9007199254740993').value).toBe('9007199254740993');
    expect(quantity('9007199254740992').value).toBe('9007199254740992');
  });
  it('6.99999999999999999 cannot be a present quantity, and as malformed number its text is 699999999999999999e-17', () => {
    expect(() => quantity('6.99999999999999999')).toThrow(/State the field as malformed/);
    expect(asMalformed('6.99999999999999999')).toEqual({ state: 'malformed', kind: 'number', text: '699999999999999999e-17' });
  });
  it('0.1 and 0.1000000000000000055 are different, and the second is past the ceiling', () => {
    expect(quantity('0.1').value).toBe('0.1');
    expect(() => quantity('0.1000000000000000055')).toThrow(RecordBuildError);
    expect(asMalformed('0.1000000000000000055').state).toBe('malformed');
  });
  it('20 digits before the point with 8 after can be present, and 21 before or 9 after cannot', () => {
    expect(quantity('12345678901234567890.12345678').value).toBe('12345678901234567890.12345678');
    expect(() => quantity('123456789012345678901')).toThrow(RecordBuildError);
    expect(() => quantity('0.123456789')).toThrow(RecordBuildError);
  });
  it('7.000000000 is present with value 7 and places 8, because trailing zeros do not count against the ceiling', () => {
    expect(quantity('7.000000000')).toEqual({ value: '7', places: 8, unit: 'mg' });
  });
  it('1e400 and 1e-400 are malformed number, different from each other and from 0, and 1e999999999 is not written out', () => {
    const texts = ['1e400', '1e-400', '0', '1e999999999'].map((text) => asMalformed(text));
    expect(texts.map((field) => (field.state === 'malformed' ? `${field.kind} ${field.text}` : ''))).toEqual(['number 1e400', 'number 1e-400', 'number 0', 'number 1e999999999']);
    expect(() => quantity('1e400')).toThrow(RecordBuildError);
  });
  it('7.0 and 7.00 are one value, with places 1 and 2, and -0.0 is 0', () => {
    expect([quantity('7.0'), quantity('7.00')]).toEqual([
      { value: '7', places: 1, unit: 'mg' },
      { value: '7', places: 2, unit: 'mg' },
    ]);
    expect(quantity('-0.0').value).toBe('0');
  });
  it('a malformed number that is given already written must be in its normal form', () => {
    expect(buildRecord(record({ subject: { state: 'malformed', kind: 'number', text: '1.5' } })).subject).toEqual({ state: 'malformed', kind: 'number', text: '1.5' });
    expect(buildRecord(record({ subject: { state: 'malformed', kind: 'number', text: '1e400' } })).subject.state).toBe('malformed');
    for (const text of ['1.50', '1E0', '01', 'seven', '10e399']) {
      expect(() => buildRecord(record({ subject: { state: 'malformed', kind: 'number', text } }))).toThrow(/Make the field with malformed/);
    }
    expect(() => buildRecord(record({ subject: { state: 'malformed', kind: 'null', text: 'none' } }))).toThrow(RecordBuildError);
    expect(() => buildRecord(record({ subject: { state: 'malformed', kind: 'boolean', text: 'yes' } }))).toThrow(RecordBuildError);
    expect(() => malformed({ number: 'seven' })).toThrow(/Give it as text/);
  });
});

describe('a structure is kept as its text, in one normal form (R-REC-2)', () => {
  const written = (value: UnreadValue) => {
    const field = malformed(value);
    return field.state === 'malformed' ? `${field.kind} ${field.text}` : '';
  };
  const n = (number: string) => ({ number });
  it('named members given in either order give the one text Tuple{a:1,b:2}', () => {
    expect(written({ members: { a: n('1'), b: n('2') } })).toBe('structure Tuple{a:1,b:2}');
    expect(written({ members: { b: n('2'), a: n('1') } })).toBe('structure Tuple{a:1,b:2}');
  });
  it('two lists in different order give two texts', () => {
    expect(written([n('1'), n('2')])).toBe('structure {1,2}');
    expect(written([n('2'), n('1')])).toBe('structure {2,1}');
  });
  it('an empty one is Tuple{:} and an empty list is {}', () => {
    expect(written({ members: {} })).toBe('structure Tuple{:}');
    expect(written([])).toBe('structure {}');
  });
  it('a name with a space is in double quotes, and a quote inside a string is escaped', () => {
    expect(written({ members: { 'first name': "O'Brien", plain_1: 'x' } })).toBe(`structure Tuple{"first name":'O\\'Brien',plain_1:'x'}`);
    expect(written({ members: { 'a"b': 'back\\slash\nline' } })).toBe(`structure Tuple{"a\\"b":'back\\\\slash\\nline'}`);
  });
  it('names are in code-point order, not the order of the machine', () => {
    expect(written({ members: { b: null, B: true, 'é': false, '𝒂': null, a: null } })).toBe('structure Tuple{B:true,a:null,b:null,"é":false,"𝒂":null}');
  });
  it('a number inside uses the number forms', () => {
    expect(written([n('1.0'), n('1E0'), n('-0.0'), n('1e400'), n('6.99999999999999999')])).toBe('structure {1,1,0,1e400,699999999999999999e-17}');
    expect(written({ members: { a: [null, true, 'x', { members: { b: n('7.50') } }] } })).toBe("structure Tuple{a:{null,true,'x',Tuple{b:7.5}}}");
  });
  it('32 levels can be built and 33 is refused, and the error says to pass a rejected item', () => {
    const nested = (levels: number): UnreadValue => (levels === 1 ? [] : [nested(levels - 1)]);
    expect(written(nested(32))).toBe(`structure ${'{'.repeat(32)}${'}'.repeat(32)}`);
    expect(() => malformed(nested(33))).toThrow(/Pass a rejected item instead/);
  });
  it("an unrecognized field's text uses the same forms and keeps no kind", () => {
    expect(unrecognized('extra', { members: { b: n('2'), a: n('1.0') } })).toEqual({ name: 'extra', text: 'Tuple{a:1,b:2}' });
    expect(unrecognized('note', 'free text')).toEqual({ name: 'note', text: 'free text' });
    expect(unrecognized('count', n('3.0'))).toEqual({ name: 'count', text: '3' });
    const built = buildRecord(record({ unrecognized: [unrecognized('extra', null), unrecognized('author.role', 'x')] }));
    expect(built.unrecognized).toEqual([{ name: 'extra', text: 'null' }, { name: 'author.role', text: 'x' }]);
  });
  it('a value that is none of the closed kinds is refused', () => {
    expect(() => malformed(5 as unknown as UnreadValue)).toThrow(RecordBuildError);
    expect(() => malformed({ a: 1 } as unknown as UnreadValue)).toThrow(RecordBuildError);
    expect(() => malformed(undefined as unknown as UnreadValue)).toThrow(RecordBuildError);
  });
});

describe('the other typed values', () => {
  it('a retraction needs a readable id and source, and has storedAt', () => {
    const retraction = {
      id: 'x1',
      key: { source: 's1', localId: present('r1') },
      target: present({ source: present('s1'), localId: present('r1'), revision: present('1') }),
      author: present({ actor: present('u1'), permissions: present(['demo.permission.amend-record']) }),
      provenance: absent,
      storedAt: present(moment('2026-12-21T09:30:00.000Z')),
      unrecognized: [],
    };
    const built = buildRetraction(retraction);
    expect(built).toEqual(retraction);
    expect(builtKind(built)).toBe('Retraction');
    expect(deeplyFrozen(built)).toBe(true);
    expect(() => buildRetraction({ ...retraction, id: '' })).toThrow(/Pass a rejected item instead/);
    const { storedAt, ...without } = retraction;
    expect(storedAt.state).toBe('present');
    expect(() => buildRetraction(without as typeof retraction)).toThrow(RecordBuildError);
  });
  it('coverage, failure and rejected-item statements are built with every field stated', () => {
    expect(builtKind(buildCoverage(coverage()))).toBe('CoverageStatement');
    expect(() => buildCoverage(coverage({ status: present('Partial' as 'Complete') }))).toThrow(/state the field as malformed/);
    expect(buildCoverage(coverage({ status: malformed('Partial'), sources: malformed('s1') })).sources).toEqual({ state: 'malformed', kind: 'text', text: 's1' });
    const statement = { id: 'f1', appliesTo: present('snap-1'), recordType: absent, subject: absent, sources: absent, unrecognized: [] };
    const failure = buildFailure({ ...statement, attempt: present('a1'), outcome: present('TimedOut'), valueSet: absent, episode: absent, encounter: absent });
    const rejected = buildRejectedItem({ ...statement, id: 'rj1', reason: present('could not convert') });
    expect([builtKind(failure), builtKind(rejected)]).toEqual(['AcquisitionFailure', 'RejectedItem']);
    expect(() => buildRejectedItem({ ...statement, id: null as unknown as string, reason: absent })).toThrow(RecordBuildError);
  });
  it('a snapshot holds only statements made by their own builders', () => {
    const cov = buildCoverage(coverage());
    const snapshot = buildSnapshot({ id: 'snap-1', coverage: [cov], failures: [], rejectedItems: [] });
    expect(builtKind(snapshot)).toBe('Snapshot');
    expect(snapshot.coverage[0]).toBe(cov);
    expect(() => buildSnapshot({ id: 'snap-1', coverage: [coverage()], failures: [], rejectedItems: [] })).toThrow(/was not made by the builder/);
    expect(() => buildSnapshot({ id: 'snap-1', coverage: [], failures: [cov as never], rejectedItems: [] })).toThrow(/was not made by the builder/);
  });
  it('a context takes a full run date and a full episode start, and neither may be partial', () => {
    const base = { subject: 'P1', episode: { known: 'E1' }, encounter: { unknown: ['Missing' as const] } };
    expect(builtKind(buildContext(base))).toBe('EvaluationContext');
    const run = timed('2026-12-27', '2026-12-28T01:00:00.000Z');
    const started = made(readDate('2026-03-01')) as CalendarDate;
    expect(buildContext({ ...base, runDate: run, episodeStarted: started })).toEqual({ ...base, runDate: run, episodeStarted: '2026-03-01' });
    expect(() => buildContext({ ...base, runDate: '2026' as unknown as RecordDate })).toThrow(/must be a full date/);
    expect(() => buildContext({ ...base, episodeStarted: '2026-03' as CalendarDate })).toThrow(/must be a full date/);
    expect(() => buildContext({ ...base, encounter: { unknown: ['Lost' as 'Missing'] } })).toThrow(RecordBuildError);
    expect(() => buildContext({ ...base, clock: 'now' } as never)).toThrow(/no member 'clock'/);
    const neverRun = () => {
      // @ts-expect-error a partial run date is a type error
      buildContext({ ...base, runDate: partial('2026') });
      // @ts-expect-error a partial episode start is a type error
      buildContext({ ...base, episodeStarted: partial('2026-03') });
    };
    expect(neverRun).toBeInstanceOf(Function);
  });
});
