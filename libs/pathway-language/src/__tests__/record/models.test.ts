/**
 * EXPERIMENTAL, NONCLINICAL. Card P3.11b: the table of record types, and the builder, the identity and the case
 * reader that read a record by its row.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCases } from '../../case/parse';
import { ENUMS, MODEL_FIELDS, RECORD_TYPE } from '../../compile/catalogue';
import { absent, buildEpicRecord, buildRecord, builtKind, malformed, present, quantityOf, RecordBuildError, unrecognized } from '../../record/build';
import { RECORD_MODELS, modelFields, pinnedModel } from '../../record/models';
import type { EpicRecord, EvidenceRecord, Field, RecordCode } from '../../record/types';
import { oldRecord, payloadIdentity, shown } from '../../s1/payload';
import { patientInput } from '../../case/run';
import { experimentalExecuteFromRecords } from '../../index';
import { compileText } from '../../text/compile';
import { recordDate } from '../../time';

const code = (system: string, value: string): RecordCode => ({ system: present(system), code: present(value) });
const common = (recordType: Field<string>, assertionKind: string) => ({
  key: { source: 's1', localId: 'r1' },
  revision: '1',
  recordType,
  subject: present('P1'),
  supersedes: absent,
  episode: present('E1'),
  encounter: present('N1'),
  concept: present([code('http://loinc.org', '2345-7')]),
  assertionKind: present(assertionKind) as never,
  author: absent,
  provenance: absent,
  observed: absent,
  recorded: absent,
  storedAt: absent,
  unrecognized: [],
});
const OWN: { readonly [type: string]: object } = {
  'epic/Measurement@0.1': { value: present(quantityOf('5.40', 'mmol/L')), valueText: absent, valueCodes: absent, status: present('final') },
  'epic/BloodPressure@0.1': { systolic: present(quantityOf('120', 'mm[Hg]')), diastolic: present(quantityOf('80', 'mm[Hg]')), status: present('final') },
  'epic/ProblemListEntry@0.1': { clinicalStatus: present('active'), verificationStatus: present('confirmed'), resolved: present('2019') },
  'epic/VisitDiagnosis@0.1': { clinicalStatus: absent, verificationStatus: present('confirmed'), resolved: absent },
  'epic/Allergy@0.1': {
    clinicalStatus: present('active'),
    verificationStatus: present('confirmed'),
    criticality: present('high'),
    reaction: present([present({ codes: present([code('http://snomed.info/sct', '39579001')]), text: present('Anaphylaxis') }), malformed({ number: '7' }), absent]),
    severity: present([present('severe'), absent, malformed('awful')]),
  },
};
const kindOf = (type: string) => RECORD_MODELS.find((m) => pinnedModel(m) === type)!.kinds[0]!;
const epic = (type: string, changes: object = {}): EpicRecord => buildEpicRecord({ ...common(present(type), kindOf(type)), ...OWN[type], ...changes } as never);
const demo = (changes: object = {}): EvidenceRecord => buildRecord({ ...common(present(RECORD_TYPE), 'ClinicianDocumented'), assertion: present('Affirmed'), ...changes } as never);
const digest = (record: EvidenceRecord | EpicRecord) => {
  const { old, observed, own } = oldRecord(record);
  return payloadIdentity(old, 'revision', 'r', observed, own);
};

describe('the table', () => {
  it('has the demo type first and the five Epic types, each at version 0.1', () => {
    expect(RECORD_MODELS.map(pinnedModel)).toEqual([RECORD_TYPE, ...Object.keys(OWN)]);
    expect(RECORD_MODELS.find((m) => m.name === 'epic/Measurement')!.kinds).toEqual(['Measured']);
    expect(RECORD_MODELS.find((m) => m.name === 'epic/ProblemListEntry')!.fields).toBe(RECORD_MODELS.find((m) => m.name === 'epic/VisitDiagnosis')!.fields);
  });
  it('the catalogue of the compiler is the demo row, with the values it always had', () => {
    expect(RECORD_TYPE).toBe('demo-model/DemoAssessment@0.1');
    expect([...ENUMS]).toEqual([
      ['AssertionValue', ['Affirmed', 'Denied', 'Indeterminate']],
      ['AssertionKind', ['ClinicianDocumented', 'PatientReport']],
    ]);
    expect([...MODEL_FIELDS].sort()).toEqual(
      [['key', null], ['revision', null], ['recordType', null], ['subject', null], ['supersedes', null], ['episode', null], ['encounter', null], ['concept', null], ['author', null], ['provenance', null], ['assertion', 'AssertionValue'], ['assertionKind', 'AssertionKind']].sort(),
    );
  });
  it('no own field has the name of a field every record has', () => {
    const every = ['key', 'revision', 'recordType', 'subject', 'supersedes', 'episode', 'encounter', 'concept', 'author', 'provenance', 'assertionKind', 'observed', 'recorded', 'storedAt', 'unrecognized'];
    for (const model of RECORD_MODELS) expect(Object.keys(model.fields).filter((name) => every.includes(name))).toEqual([]);
  });
  it('states the status words and gives none a meaning', () => {
    const words = (type: string) => RECORD_MODELS.find((m) => m.name === type)!;
    expect(words('epic/Measurement').setAside).toEqual([{ field: 'status', words: ['entered-in-error', 'cancelled'] }]);
    expect(words('epic/BloodPressure').inDoubt).toEqual([{ field: 'status', words: ['registered', 'preliminary', 'unknown'] }]);
    for (const type of ['epic/ProblemListEntry', 'epic/VisitDiagnosis', 'epic/Allergy']) expect(words(type).setAside).toEqual([{ field: 'verificationStatus', words: ['entered-in-error'] }]);
  });
});

describe('the builder reads a record by its type', () => {
  it.each(Object.keys(OWN))('a record of %s can be built', (type) => {
    const record = epic(type);
    expect(builtKind(record)).toBe('EvidenceRecord');
    expect(Object.keys(record)).toEqual(expect.arrayContaining(Object.keys(OWN[type]!)));
    expect('assertion' in record).toBe(false);
  });
  it('leaving out a field of its type is refused, and so is stating a field of another', () => {
    const { status: _status, ...withoutStatus } = OWN['epic/Measurement@0.1'] as { status: unknown };
    expect(() => buildEpicRecord({ ...common(present('epic/Measurement@0.1'), 'Measured'), ...withoutStatus } as never)).toThrow("does not state 'status'");
    expect(() => epic('epic/Measurement@0.1', { systolic: absent })).toThrow("has the member 'systolic', which this type does not have");
    expect(() => epic('epic/Measurement@0.1', { assertion: present('Affirmed') })).toThrow("has the member 'assertion'");
    expect(() => demo({ status: present('final') })).toThrow("has the member 'status'");
    const neverRun = () => {
      // @ts-expect-error a measurement states its status
      buildEpicRecord({ ...common(present('epic/Measurement@0.1'), 'Measured'), value: absent, valueText: absent, valueCodes: absent });
      // @ts-expect-error a demo record has no status
      buildRecord({ ...common(present(RECORD_TYPE), 'ClinicianDocumented'), assertion: absent, status: absent });
    };
    expect(neverRun).toBeInstanceOf(Function);
  });
  it("'Confirmed' is malformed and 'confirmed' present", () => {
    expect((epic('epic/ProblemListEntry@0.1') as { verificationStatus: unknown }).verificationStatus).toEqual({ state: 'present', value: 'confirmed' });
    expect(() => epic('epic/ProblemListEntry@0.1', { verificationStatus: present('Confirmed') })).toThrow('state the field as malformed');
    expect((epic('epic/ProblemListEntry@0.1', { verificationStatus: malformed('Confirmed') }) as { verificationStatus: unknown }).verificationStatus).toEqual({ state: 'malformed', kind: 'text', text: 'Confirmed' });
    // The lists are each type's own: a problem may be in remission, an allergy may not.
    expect(() => epic('epic/Allergy@0.1', { clinicalStatus: present('remission') })).toThrow(RecordBuildError);
  });
  it('a kind the type does not allow is refused', () => {
    expect(() => epic('epic/Measurement@0.1', { assertionKind: present('ClinicianDocumented') })).toThrow('may be Measured');
    expect(() => demo({ assertionKind: present('Measured') })).toThrow('may be ClinicianDocumented, PatientReport');
  });
  it('a quantity is one that quantityOf made', () => {
    expect((epic('epic/Measurement@0.1') as { value: unknown }).value).toEqual({ state: 'present', value: { value: '5.4', places: 2, unit: 'mmol/L' } });
    expect(() => epic('epic/Measurement@0.1', { value: present({ value: '5.40', places: 2, unit: 'mmol/L' }) })).toThrow('quantityOf');
    expect(() => epic('epic/Measurement@0.1', { value: present('5.4') })).toThrow(RecordBuildError);
    expect(epic('epic/Measurement@0.1', { value: malformed('<0.5'), valueText: present('<0.5') })).toBeDefined();
  });
  it('each place of a reaction is stated by itself, and the two lists have one length', () => {
    const allergy = epic('epic/Allergy@0.1') as unknown as { reaction: { value: Field<unknown>[] }; severity: { value: Field<unknown>[] } };
    expect(allergy.reaction.value.map((place) => place.state)).toEqual(['present', 'malformed', 'absent']);
    expect(allergy.severity.value.map((place) => place.state)).toEqual(['present', 'absent', 'malformed']);
    expect(() => epic('epic/Allergy@0.1', { severity: present([present('mild')]) })).toThrow('different lengths');
    expect(() => epic('epic/Allergy@0.1', { severity: present([present('Severe'), absent, absent]) })).toThrow('state the field as malformed');
    expect(() => epic('epic/Allergy@0.1', { reaction: present([]), severity: absent })).toThrow('empty list');
    expect(epic('epic/Allergy@0.1', { reaction: absent, severity: absent })).toBeDefined();
  });
  it('a type that is absent, unreadable or in no row is read by the demo fields, and stays as it arrived', () => {
    for (const type of [absent, malformed({ number: '7' }), present('other/Thing@1'), present('epic/Measurement@0.2')]) {
      const record = buildRecord({ ...common(type as Field<string>, 'ClinicianDocumented'), assertion: present('Affirmed') } as never);
      expect(record.recordType).toEqual(type);
      expect(record.assertion).toEqual({ state: 'present', value: 'Affirmed' });
      expect(() => buildEpicRecord({ ...common(type as Field<string>, 'Measured'), ...OWN['epic/Measurement@0.1'] } as never)).toThrow(RecordBuildError);
    }
  });
});

describe('identity', () => {
  // The identity of exactly this record under the scheme of card P4.4, taken from the library as it was without a table of types.
  const DEMO_DIGEST = '5280b11ed659b1b1fbc33f1a4a7103042f8a3ca3e061bcd79599f5c5cf52b4b3';
  it("a demo record's digest input is exactly what it was", () => {
    const { old, own } = oldRecord(demo());
    expect(own).toEqual(['assertion']);
    expect(old).toEqual({ key: { source: 's1', localId: 'r1' }, revision: '1', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', episode: 'E1', encounter: 'N1', concept: { system: 'http://loinc.org', code: '2345-7' }, assertion: 'Affirmed', assertionKind: 'ClinicianDocumented' });
    // Written out: the digest of exactly this record before there was a table of types.
    expect(digest(demo()).digest).toBe(DEMO_DIGEST);
    expect(digest(demo()).undeclaredPaths).toEqual([]);
  });
  it("a type's own fields are in the identity when present or malformed", () => {
    const base = digest(epic('epic/Measurement@0.1'));
    expect(base.undeclaredPaths).toEqual([]);
    expect(base.payload).toMatchObject({ value: { value: '5.4', unit: 'mmol/L' }, status: 'final' });
    expect('valueText' in base.payload).toBe(false);
    const differs = (changes: object) => expect(digest(epic('epic/Measurement@0.1', changes)).digest).not.toBe(base.digest);
    differs({ value: present(quantityOf('5.5', 'mmol/L')) });
    differs({ value: present(quantityOf('5.4', 'mg/dL')) });
    differs({ value: malformed('<0.5') });
    differs({ status: present('preliminary') });
    differs({ status: malformed('Final') });
    differs({ valueText: present('positive') });
    differs({ valueCodes: present([code('http://snomed.info/sct', '10828004')]) });
  });
  it('places are for display and in no identity; an unrecognized field is in none either', () => {
    const base = digest(epic('epic/Measurement@0.1')).digest;
    expect(digest(epic('epic/Measurement@0.1', { value: present(quantityOf('5.4', 'mmol/L')) })).digest).toBe(base);
    expect(digest(epic('epic/Measurement@0.1', { unrecognized: [unrecognized('note', 'x')] })).digest).toBe(base);
    expect(() => oldRecord(buildRecord({ ...common(present(RECORD_TYPE), 'ClinicianDocumented'), assertion: absent, unrecognized: [unrecognized('assertion', 'Affirmed')] } as never))).toThrow("unrecognized field 'assertion'");
  });
  it('a malformed value is never taken for one that was read', () => {
    const read = digest(epic('epic/ProblemListEntry@0.1', { resolved: present('2019') }));
    const unread = digest(epic('epic/ProblemListEntry@0.1', { resolved: malformed('2019') }));
    expect(read.payload['resolved']).toBe('2019');
    expect(unread.payload['resolved']).toEqual({ malformed: '2019' });
  });
  it('each place of a reaction is in the identity by itself', () => {
    const base = digest(epic('epic/Allergy@0.1'));
    expect(base.payload['severity']).toEqual([{ present: 'severe' }, { absent: true }, { malformed: 'awful' }]);
    expect(shown(base.payload['reaction']!)).toEqual([{ present: { codes: [{ system: 'http://snomed.info/sct', code: '39579001' }], text: 'Anaphylaxis' } }, { malformed: 7 }, { absent: true }]);
    const swapped = epic('epic/Allergy@0.1', { severity: present([absent, present('severe'), malformed('awful')]) });
    expect(digest(swapped).digest).not.toBe(base.digest);
  });
});

describe('a case can state a record of each type', () => {
  const HEAD = `case "C"\n  program Demo version '0.1.0'\n  subject 'p1' episode 'e1' encounter 'n1'\n  snapshot 'snap-1'\n  failures none retractions none rejected none\n`;
  const read = (fields: string) => parseCases(`${HEAD}  record Tuple { source: 's1', localId: 'r1', revision: '1', ${fields} }\n`, 'a.pplcase');
  const built = (fields: string) => {
    const result = read(fields);
    expect(result.diagnostics).toEqual([]);
    return result.tree!.cases[0]!.records[0]!.built as unknown as { readonly [name: string]: unknown };
  };
  it('a measurement, with its quantity and its kind', () => {
    const record = built(`recordType: 'epic/Measurement@0.1', value: 5.40 'mmol/L', status: 'final', assertionKind: 'Measured'`);
    expect(record['value']).toEqual({ state: 'present', value: { value: '5.4', places: 2, unit: 'mmol/L' } });
    expect(record['valueText']).toEqual({ state: 'absent' });
    expect('assertion' in record).toBe(false);
  });
  it('a blood pressure, a problem, a visit diagnosis and an allergy', () => {
    expect(built(`recordType: 'epic/BloodPressure@0.1', systolic: 120 'mm[Hg]', diastolic: malformed text '<80'`)['diastolic']).toEqual({ state: 'malformed', kind: 'text', text: '<80' });
    expect(built(`recordType: 'epic/ProblemListEntry@0.1', clinicalStatus: 'remission', resolved: @2019`)['resolved']).toEqual({ state: 'present', value: '2019' });
    expect(built(`recordType: 'epic/VisitDiagnosis@0.1', verificationStatus: malformed text 'Confirmed'`)['verificationStatus']).toEqual({ state: 'malformed', kind: 'text', text: 'Confirmed' });
    const allergy = built(`recordType: 'epic/Allergy@0.1', criticality: 'high', reaction: { Tuple { codes: Tuple { system: 's', code: 'c' }, text: 'Hives' }, malformed null }, severity: { 'mild', malformed text 'bad' }`);
    expect((allergy['severity'] as { value: unknown }).value).toEqual([{ state: 'present', value: 'mild' }, { state: 'malformed', kind: 'text', text: 'bad' }]);
    expect((allergy['reaction'] as { value: { state: string }[] }).value.map((place) => place.state)).toEqual(['present', 'malformed']);
  });
  it('a word outside its list, a field of another type and a wrong kind are errors that name the place', () => {
    const codes = (fields: string) => read(fields).diagnostics.map((d) => d.code);
    expect(codes(`recordType: 'epic/ProblemListEntry@0.1', verificationStatus: 'Confirmed'`)).toEqual(['TYPE_MISMATCH']);
    expect(codes(`recordType: 'epic/ProblemListEntry@0.1', assertion: 'Affirmed'`)).toEqual(['SYNTAX_ERROR']);
    expect(codes(`recordType: 'epic/Measurement@0.1', assertionKind: 'PatientReport'`)).toEqual(['TYPE_MISMATCH']);
    expect(codes(`recordType: 'epic/Allergy@0.1', reaction: { Tuple { text: 'Hives' } }, severity: { 'mild', 'severe' }`)).toEqual(['SYNTAX_ERROR']);
    // A demo record, and one whose type is in no row, still take `assertion`.
    expect(codes(`assertion: 'Affirmed'`)).toEqual([]);
    expect(codes(`recordType: 'other/Thing@1', assertion: 'Affirmed'`)).toEqual([]);
  });
});

describe('the guard', () => {
  it("no file of the library's source names Epic's layout", () => {
    const SRC = join(__dirname, '../..');
    const words = new RegExp(['\\bfh' + 'ir\\b', 'resource' + 'Type', 'value' + 'Quantity'].join('|'), 'i');
    const files = (readdirSync(SRC, { recursive: true }) as string[]).filter((file) => /\.(ts|g4)$/.test(file) && !file.startsWith('__tests__') && !file.includes('generated'));
    expect(files.length).toBeGreaterThan(50);
    // The address of a code system is data, which a plan writes too, and the list of common ones holds three with
    // this word (card B1.5). So exactly such quoted addresses are taken out of that one file first. The guard is
    // there so that the engine never depends on the layout of Epic's records.
    const address = /'http:\/\/hl7\.org\/fhir\/sid\/[a-z0-9-]+'/g;
    const textOf = (file: string) => {
      const text = readFileSync(join(SRC, file), 'utf8');
      return file === join('text', 'choices.ts') ? text.replace(address, '') : text;
    };
    expect(files.filter((file) => words.test(textOf(file)))).toEqual([]);
  });
  it('the fields of a type are the common ones and then its own', () => {
    expect(modelFields(RECORD_MODELS[3]!)).toEqual(['key', 'revision', 'recordType', 'subject', 'supersedes', 'episode', 'encounter', 'concept', 'author', 'provenance', 'assertionKind', 'clinicalStatus', 'verificationStatus', 'resolved']);
  });
});

describe("one run uses one time zone: a type's own dates are looked at too", () => {
  // Found by review: only `observed` was looked at, so a problem resolved at a time in another zone went through.
  const program = 'try/programs/schematic.ppl';
  const lib = join(__dirname, '..', '..', '..');
  const compiled = compileText(readFileSync(join(lib, program), 'utf8'), program);
  const input = patientInput(parseCases(readFileSync(join(lib, 'try/scenarios/established.pplcase'), 'utf8'), 'c').tree!.cases[0]!)!;
  const resolvedIn = (id: string, zone: string) =>
    epic('epic/ProblemListEntry@0.1', { key: { source: 's1', localId: id }, resolved: present(recordDate('2026-03-01', { utc: '2026-03-01T15:00:00.000Z', zone })) });
  const run = (...records: EpicRecord[]) => {
    if (compiled.outcome !== 'Compiled') throw new Error('the schematic program compiles');
    return experimentalExecuteFromRecords({ package: compiled.package, ...input, records: [...input.records, ...records] });
  };
  it('two zones are refused and both are named; one zone runs', () => {
    expect(run(resolvedIn('p1', 'America/New_York'), resolvedIn('p2', 'America/New_York')).outcome).toBe('Executed');
    expect(() => run(resolvedIn('p1', 'America/New_York'), resolvedIn('p2', 'America/Chicago'))).toThrow(
      "One run uses one time zone. The field 'resolved' of the record s1:p1:1 is in 'America/New_York' and The field 'resolved' of the record s1:p2:1 is in 'America/Chicago'.",
    );
  });
});
