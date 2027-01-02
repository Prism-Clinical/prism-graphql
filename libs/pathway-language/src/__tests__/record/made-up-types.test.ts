/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.36: made-up record types for a measured number, a date and an allergy entry.
 * Every expected value is worked out by hand from the card. That a program naming one of them is still refused is
 * in text/lower-evidence.test.ts.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCases } from '../../case/parse';
import { patientInput } from '../../case/run';
import { buildMadeUpRecord, experimentalExecuteFromRecords } from '../../index';
import { reachingOnRun } from '../../reading/reaches';
import { recordSteps } from '../../reading/steps';
import { absent, buildEpicRecord, builtKind, malformed, present, quantityOf, RecordBuildError } from '../../record/build';
import { RECORD_MODELS } from '../../record/models';
import type { AnyRecord, CommonRecord, EpicRecord, Field, MadeUpRecord, PartialDate, Quantity, RecordDate } from '../../record/types';
import { oldRecord, payloadIdentity } from '../../s1/payload';
import { compileText } from '../../text/compile';
import { isRefused, recordDate } from '../../time';
import type { CalendarDate } from '../../time';

const MEASUREMENT = 'demo-model/DemoMeasurement@0.1';
const DATE = 'demo-model/DemoDate@0.1';
const ALLERGY = 'demo-model/DemoAllergy@0.1';

const OWN: { readonly [type: string]: object } = {
  [MEASUREMENT]: { value: present(quantityOf('1.30', 'mg/dL')) },
  [DATE]: { target: present(recordDate('2027-01-26', null)) },
  [ALLERGY]: { clinicalStatus: present('active'), verificationStatus: present('confirmed') },
  'epic/Measurement@0.1': { value: present(quantityOf('1.30', 'mg/dL')), valueText: absent, valueCodes: absent, status: present('final') },
};
/** A record of any of the types, with no check of its fields by the type check. For the typed builder, see the end of this file. */
const make = (type: string, changes: object = {}): EpicRecord =>
  buildEpicRecord({
    key: { source: 's1', localId: 'r1' },
    revision: '1',
    recordType: present(type),
    subject: present('P1'),
    supersedes: absent,
    episode: present('E1'),
    encounter: present('N1'),
    concept: present([{ system: present('cs'), code: present('c') }]),
    assertionKind: present(type.endsWith('Measurement@0.1') ? 'Measured' : 'ClinicianDocumented'),
    author: absent,
    provenance: absent,
    observed: absent,
    recorded: absent,
    storedAt: absent,
    unrecognized: [],
    ...OWN[type],
    ...changes,
  } as never);
const digest = (record: AnyRecord) => {
  const { old, observed, own } = oldRecord(record);
  return payloadIdentity(old, 'revision', 'r', observed, own);
};

const HEAD = `case "C"\n  program Demo version '0.1.0'\n  subject 'p1' episode 'e1' encounter 'n1'\n  snapshot 'snap-1'\n  failures none retractions none rejected none\n`;
const read = (type: string, fields: string) => parseCases(`${HEAD}  record Tuple { source: 's1', localId: 'r1', revision: '1', recordType: '${type}', ${fields} }\n`, 'a.pplcase');
/** The record a case file states, which must be read with no error. */
const stated = (type: string, fields: string) => {
  const { tree, diagnostics } = read(type, fields);
  expect(diagnostics).toEqual([]);
  return tree!.cases[0]!.records[0]!.built as unknown as { readonly [name: string]: Field<unknown> };
};
const errors = (type: string, fields: string) => read(type, fields).diagnostics.map((d) => `${d.code} ${d.message}`);

describe('the three rows', () => {
  it('are exactly these, the last of the table, and the one word of theirs that sets a record aside is an allergy entered in error', () => {
    expect(RECORD_MODELS.slice(-3)).toEqual([
      { name: 'demo-model/DemoMeasurement', version: '0.1', fields: { value: { is: 'quantity' } }, kinds: ['Measured', 'ClinicianDocumented'], setAside: [], inDoubt: [] },
      { name: 'demo-model/DemoDate', version: '0.1', fields: { target: { is: 'date' } }, kinds: ['ClinicianDocumented', 'PatientReport'], setAside: [], inDoubt: [] },
      {
        name: 'demo-model/DemoAllergy',
        version: '0.1',
        fields: {
          clinicalStatus: { is: 'choice', allowed: ['active', 'inactive', 'resolved'] },
          verificationStatus: { is: 'choice', allowed: ['unconfirmed', 'confirmed', 'refuted', 'entered-in-error'] },
        },
        kinds: ['ClinicianDocumented', 'PatientReport'],
        setAside: [{ field: 'verificationStatus', words: ['entered-in-error'] }],
        inDoubt: [],
      },
    ]);
  });
  it('the files of this card say nothing about a subject', () => {
    const SRC = join(__dirname, '../..');
    for (const file of ['record/models.ts', 'record/types.ts', 'record/build.ts', 'index.ts']) {
      expect(readFileSync(join(SRC, file), 'utf8')).not.toMatch(/gestation|pregnan|due\W{0,3}date/i);
    }
  });
});

describe('a case file states a record of each type', () => {
  it('a measured number, with its two places and its unit', () => {
    const record = stated(MEASUREMENT, `value: 1.30 'mg/dL', assertionKind: 'Measured'`);
    expect(record['value']).toEqual({ state: 'present', value: { value: '1.3', places: 2, unit: 'mg/dL' } });
    expect(record['assertionKind']).toEqual({ state: 'present', value: 'Measured' });
    expect(builtKind(record)).toBe('EvidenceRecord');
    expect('assertion' in record).toBe(false);
  });
  it.each([
    ['a full date', '@2027-01-26', { date: '2027-01-26', time: null }],
    ['a month', '@2027-01', '2027-01'],
    ['a year', '@2027', '2027'],
  ])('%s', (_, written, value) => {
    expect(stated(DATE, `target: ${written}`)['target']).toEqual({ state: 'present', value });
  });
  it.each(['active', 'inactive', 'resolved'])("an allergy that is '%s'", (word) => {
    const record = stated(ALLERGY, `clinicalStatus: '${word}', verificationStatus: 'confirmed'`);
    expect(record['clinicalStatus']).toEqual({ state: 'present', value: word });
    expect(record['verificationStatus']).toEqual({ state: 'present', value: 'confirmed' });
  });
  it.each(['unconfirmed', 'confirmed', 'refuted'])("an allergy whose verification is '%s'", (word) => {
    expect(stated(ALLERGY, `verificationStatus: '${word}'`)['verificationStatus']).toEqual({ state: 'present', value: word });
  });
  it.each([
    [MEASUREMENT, 'Measured'],
    [MEASUREMENT, 'ClinicianDocumented'],
    [DATE, 'ClinicianDocumented'],
    [DATE, 'PatientReport'],
    [ALLERGY, 'ClinicianDocumented'],
    [ALLERGY, 'PatientReport'],
  ])("%s may be '%s', and a field that is left out is absent", (type, kind) => {
    const record = stated(type, `assertionKind: '${kind}'`);
    expect(record['assertionKind']).toEqual({ state: 'present', value: kind });
    for (const name of Object.keys(OWN[type]!)) expect(record[name]).toEqual({ state: 'absent' });
  });
  it('a value that cannot be read is kept as it arrived', () => {
    expect(stated(MEASUREMENT, `value: malformed text '<1.3'`)['value']).toEqual({ state: 'malformed', kind: 'text', text: '<1.3' });
    expect(stated(DATE, `target: malformed text 'end of January'`)['target']).toEqual({ state: 'malformed', kind: 'text', text: 'end of January' });
    expect(stated(ALLERGY, `clinicalStatus: malformed text 'gone'`)['clinicalStatus']).toEqual({ state: 'malformed', kind: 'text', text: 'gone' });
  });
});

describe('what is refused', () => {
  const noWord = (field: string, words: string, word: string) => `TYPE_MISMATCH '${field}' may be ${words}, and '${word}' is none of them. If the chart really holds it, write malformed text '${word}'.`;
  it.each([
    ['clinicalStatus', "'active', 'inactive', 'resolved'", 'gone'],
    ['clinicalStatus', "'active', 'inactive', 'resolved'", 'Active'],
    ['clinicalStatus', "'active', 'inactive', 'resolved'", 'confirmed'],
    // A word of a problem, and not of an allergy.
    ['verificationStatus', "'unconfirmed', 'confirmed', 'refuted', 'entered-in-error'", 'provisional'],
  ])("an allergy with %s one of %s, written '%s'", (field, words, word) => {
    expect(errors(ALLERGY, `${field}: '${word}'`)).toEqual([noWord(field, words, word)]);
  });
  it.each([
    [MEASUREMENT, "'Measured', 'ClinicianDocumented'", 'PatientReport'],
    [DATE, "'ClinicianDocumented', 'PatientReport'", 'Measured'],
    [ALLERGY, "'ClinicianDocumented', 'PatientReport'", 'Measured'],
  ])('a kind the type does not allow: %s is one of %s, not %s', (type, kinds, kind) => {
    expect(errors(type, `assertionKind: '${kind}'`)).toEqual([noWord('assertionKind', kinds, kind)]);
    expect(() => make(type, { assertionKind: present(kind) })).toThrow(`may be ${kinds.replaceAll("'", '')}.`);
  });
  it.each([
    [MEASUREMENT, `value: 1.30 'mg/dL'`, 'target', '@2027-01-26'],
    [MEASUREMENT, `value: 1.30 'mg/dL'`, 'status', `'final'`],
    [DATE, 'target: @2027-01-26', 'value', `1.30 'mg/dL'`],
    [ALLERGY, `clinicalStatus: 'active'`, 'criticality', `'high'`],
    [MEASUREMENT, `value: 1.30 'mg/dL'`, 'assertion', `'Affirmed'`],
    [DATE, 'target: @2027-01-26', 'assertion', `'Affirmed'`],
    [ALLERGY, `clinicalStatus: 'active'`, 'assertion', `'Affirmed'`],
  ])('a field of another type: %s with %s has no %s', (type, good, field, value) => {
    // The good field alone is read, so the one error is about the other field.
    expect(errors(type, good)).toEqual([]);
    expect(errors(type, `${good}, ${field}: ${value}`)).toEqual([`SYNTAX_ERROR A record has no field '${field}'. If the chart holds a field the model does not know, write it on purpose: ${field}: unrecognized '…'.`]);
    expect(() => make(type, { [field]: absent })).toThrow(`has the member '${field}', which this type does not have`);
  });
  it('a value of another kind in the field', () => {
    expect(errors(MEASUREMENT, `value: '1.30'`).map((e) => e.split(' ')[0])).toEqual(['TYPE_MISMATCH']);
    expect(errors(DATE, `target: '2027-01-26'`).map((e) => e.split(' ')[0])).toEqual(['TYPE_MISMATCH']);
  });
});

describe('identity', () => {
  it.each([MEASUREMENT, 'epic/Measurement@0.1'])('%s: 1.3 and 1.30 are one value, and another number or unit is another', (type) => {
    const of = (number: string, unit = 'mg/dL') => digest(make(type, { value: present(quantityOf(number, unit)) }));
    expect(of('1.30').payload['value']).toEqual({ value: '1.3', unit: 'mg/dL' });
    expect(of('1.30').undeclaredPaths).toEqual([]);
    expect(of('1.3').digest).toBe(of('1.30').digest);
    expect(of('1.31').digest).not.toBe(of('1.30').digest);
    expect(of('1.30', 'mmol/L').digest).not.toBe(of('1.30').digest);
  });
  it('a full date, its month, its year, no date and one that could not be read are five values', () => {
    const fields = [present(recordDate('2027-01-26', null)), present('2027-01'), present('2027'), absent, malformed('2027-01')];
    const all = fields.map((target) => digest(make(DATE, { target })));
    expect(all.map(({ payload }) => payload['target'])).toEqual(['2027-01-26', '2027-01', '2027', undefined, { malformed: '2027-01' }]);
    expect(all.flatMap(({ undeclaredPaths }) => undeclaredPaths)).toEqual([]);
    expect(new Set(all.map((d) => d.digest)).size).toBe(5);
  });
  it('each word of an allergy is in the identity', () => {
    const all = [{}, { clinicalStatus: present('resolved') }, { verificationStatus: present('refuted') }, { verificationStatus: absent }].map((changes) => digest(make(ALLERGY, changes)));
    expect(all[0]!.payload).toMatchObject({ clinicalStatus: 'active', verificationStatus: 'confirmed' });
    expect(all.flatMap(({ undeclaredPaths }) => undeclaredPaths)).toEqual([]);
    expect(new Set(all.map((d) => d.digest)).size).toBe(4);
  });
});

describe('with the cards that use it', () => {
  const held = { unit: { value: 'days', quoted: false }, step: { value: '1', unit: { value: 'day', quoted: false } } };
  // Counts are compared as text: Jest's workers cannot pass on a bigint, and would hide which test failed.
  const text = (result: object) => Object.fromEntries(Object.entries(result).map(([name, value]) => [name, String(value)]));
  const due = (target: Field<RecordDate | PartialDate>) => (make(DATE, { target }) as unknown as { target: Field<RecordDate | PartialDate> }).target;

  it("a measurement of 32 'wk', in steps of one day, is 224", () => {
    const record = make(MEASUREMENT, { value: present(quantityOf('32', 'wk')) }) as unknown as { value: Field<Quantity> };
    expect(text(recordSteps(record.value, held))).toEqual({ state: 'known', steps: '224' }); // 32 × 7
  });
  it('280 days on 2027-01-26 is 250 on 27 December 2026', () => {
    // 4 days to 31 December and 26 in January are 30: 280 - 30.
    const target = due(present(recordDate('2027-01-26', null) as RecordDate));
    expect(text(reachingOnRun(280n, target, '2026-12-27' as CalendarDate))).toEqual({ state: 'known', days: '250' });
  });
  it('a month alone is not known: part-date', () => {
    expect(text(reachingOnRun(280n, due(present('2027-01' as PartialDate)), '2026-12-27' as CalendarDate))).toEqual({ state: 'unknown', reason: 'part-date' });
  });
  it('the same answers come from records that a case file states', () => {
    const value = stated(MEASUREMENT, `value: 32 'wk'`)['value'] as Field<Quantity>;
    expect(text(recordSteps(value, held))).toEqual({ state: 'known', steps: '224' });
    const target = (written: string) => stated(DATE, `target: ${written}`)['target'] as Field<RecordDate | PartialDate>;
    expect(text(reachingOnRun(280n, target('@2027-01-26'), '2026-12-27' as CalendarDate))).toEqual({ state: 'known', days: '250' });
    expect(text(reachingOnRun(280n, target('@2027-01'), '2026-12-27' as CalendarDate))).toEqual({ state: 'unknown', reason: 'part-date' });
  });
  it('an allergy gives both of its words', () => {
    expect(make(ALLERGY)).toMatchObject({ clinicalStatus: { state: 'present', value: 'active' }, verificationStatus: { state: 'present', value: 'confirmed' } });
  });
});

describe('a run that is given records of these types', () => {
  const LIB = join(__dirname, '..', '..', '..');
  const program = 'try/programs/schematic.ppl';
  const compiled = compileText(readFileSync(join(LIB, program), 'utf8'), program);
  const input = patientInput(parseCases(readFileSync(join(LIB, 'try/scenarios/established.pplcase'), 'utf8'), 'c').tree!.cases[0]!)!;
  const run = (...records: EpicRecord[]) => {
    if (compiled.outcome !== 'Compiled') throw new Error('the schematic program compiles');
    return experimentalExecuteFromRecords({ package: compiled.package, ...input, records: [...input.records, ...records] });
  };
  const key = (localId: string) => ({ source: 's1', localId });
  const targetIn = (id: string, zone: string) => make(DATE, { key: key(id), target: present(recordDate('2027-01-26', { utc: '2027-01-26T15:00:00.000Z', zone })) });
  it('takes one of each', () => {
    expect(run(make(MEASUREMENT, { key: key('m1') }), make(DATE, { key: key('d1') }), make(ALLERGY, { key: key('a1') })).outcome).toBe('Executed');
  });
  it("looks at the time zone of 'target': one zone runs, and two are refused", () => {
    expect(run(targetIn('d1', 'America/New_York'), targetIn('d2', 'America/New_York')).outcome).toBe('Executed');
    expect(() => run(targetIn('d1', 'America/New_York'), targetIn('d2', 'America/Chicago'))).toThrow(
      "One run uses one time zone. The field 'target' of the record s1:d1:1 is in 'America/New_York' and The field 'target' of the record s1:d2:1 is in 'America/Chicago'.",
    );
  });
});

describe('P6.38: a made-up record has a typed builder', () => {
  const common = (type: string): CommonRecord => ({
    key: { source: 's1', localId: 'r1' },
    revision: '1',
    recordType: present(type),
    subject: present('P1'),
    supersedes: absent,
    episode: present('E1'),
    encounter: present('N1'),
    concept: present([{ system: present('cs'), code: present('c') }]),
    assertionKind: present('ClinicianDocumented'),
    author: absent,
    provenance: absent,
    observed: absent,
    recorded: absent,
    storedAt: absent,
    unrecognized: [],
  });
  const value = present(quantityOf('1.30', 'mg/dL'));
  const day = recordDate('2027-01-26', null);
  if (isRefused(day)) throw new Error('2027-01-26 is a date');
  const target = present(day);

  it('builds one of each type, with no cast, and each is what the one builder makes', () => {
    const measurement: MadeUpRecord = buildMadeUpRecord({ ...common(MEASUREMENT), assertionKind: present('Measured'), value });
    const date: MadeUpRecord = buildMadeUpRecord({ ...common(DATE), target });
    const allergy: MadeUpRecord = buildMadeUpRecord({ ...common(ALLERGY), clinicalStatus: present('active'), verificationStatus: present('confirmed') });
    expect([measurement, date, allergy].map(builtKind)).toEqual(['EvidenceRecord', 'EvidenceRecord', 'EvidenceRecord']);
    expect([measurement, date, allergy]).toEqual([make(MEASUREMENT), make(DATE), make(ALLERGY)]);
    expect([measurement, date, allergy].map((r) => digest(r).digest)).toEqual([make(MEASUREMENT), make(DATE), make(ALLERGY)].map((r) => digest(r).digest));
  });
  it('takes a field that is absent or could not be read', () => {
    expect(buildMadeUpRecord({ ...common(MEASUREMENT), value: absent })).toMatchObject({ value: { state: 'absent' } });
    expect(buildMadeUpRecord({ ...common(MEASUREMENT), value: malformed('<1.3') })).toMatchObject({ value: { state: 'malformed', kind: 'text', text: '<1.3' } });
  });
  it('the type check refuses a field of another kind and a field left out, and so does the builder', () => {
    const wrong = [
      // @ts-expect-error: the value of a measurement is a quantity, not text.
      () => buildMadeUpRecord({ ...common(MEASUREMENT), value: present('1.30') }),
      // @ts-expect-error: a measurement states its value.
      () => buildMadeUpRecord({ ...common(MEASUREMENT) }),
      // @ts-expect-error: the target of a date is a date, not a quantity.
      () => buildMadeUpRecord({ ...common(DATE), target: value }),
      // @ts-expect-error: an allergy states both of its statuses.
      () => buildMadeUpRecord({ ...common(ALLERGY), clinicalStatus: present('active') }),
      // @ts-expect-error: and the other one alone is no better.
      () => buildMadeUpRecord({ ...common(ALLERGY), verificationStatus: present('confirmed') }),
    ];
    for (const build of wrong) expect(build).toThrow(RecordBuildError);
  });
});
