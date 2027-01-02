/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.123: a record whose own status sets it aside (EPIC R-EPIC-24), such as one
 * entered in error, is set aside by the first selection step, and nothing later reads it.
 *
 * Every expected value is written by hand from the card. `REASONS` is not worked out from the table of types, so a
 * word that gets lost there, or is added without a reason, fails here.
 */
import { parseCases } from '../../case/parse';
import { absent, buildEpicRecord, malformed, present, quantityOf } from '../../record/build';
import { pinnedModel, RECORD_MODELS, recordModel, type RecordModel } from '../../record/models';
import type { AnyRecord, Field } from '../../record/types';
import { accountOf, select, statusReason, steps, type Selected, type SelectionInput, type StatusReason, type Step } from '../../select';
import { checkAllergy, type AllergyCheck, type AllergyEntry } from '../../select/allergy';
import { recordDate, type RecordDate } from '../../time';

const MEASUREMENT = 'epic/Measurement@0.1';
const DEMO_ALLERGY = 'demo-model/DemoAllergy@0.1';
const EPIC_ALLERGY = 'epic/Allergy@0.1';
const OBSERVED = { status: present('final') };
const PROBLEM = { clinicalStatus: present('active'), verificationStatus: present('confirmed'), resolved: absent };
const ALLERGY = { clinicalStatus: present('active'), verificationStatus: present('confirmed') };
const QUANTITY = present(quantityOf('5.4', 'mmol/L'));

/** The own fields of a good record of each type that has a status. */
const OWN: { readonly [type: string]: object } = {
  [MEASUREMENT]: { value: QUANTITY, valueText: absent, valueCodes: absent, ...OBSERVED },
  'epic/BloodPressure@0.1': { systolic: QUANTITY, diastolic: QUANTITY, ...OBSERVED },
  'epic/ProblemListEntry@0.1': PROBLEM,
  'epic/VisitDiagnosis@0.1': PROBLEM,
  [EPIC_ALLERGY]: { ...ALLERGY, criticality: absent, reaction: absent, severity: absent },
  [DEMO_ALLERGY]: ALLERGY,
};
const model = (type: string): RecordModel => recordModel(type)!;
/** A record made by the one builder there is. */
const make = (type: string, changes: object = {}): AnyRecord =>
  buildEpicRecord({
    key: { source: 's1', localId: 'r1' },
    revision: '1',
    recordType: present(type),
    subject: present('P1'),
    supersedes: absent,
    episode: absent,
    encounter: absent,
    concept: present([{ system: present('cs'), code: present('c') }]),
    assertionKind: present(model(type).kinds[0]!),
    author: absent,
    provenance: absent,
    observed: absent,
    recorded: absent,
    storedAt: absent,
    unrecognized: [],
    ...OWN[type],
    ...changes,
  } as never);
const reasonOf = (type: string, changes: object = {}) => statusReason(model(type), make(type, changes));

const INPUT = { clauses: {}, runDate: recordDate('2027-01-01', null) as RecordDate, answers: [] };
/** As a caller passes it: each record is read by the row of its own type. */
const statusOf = (record: AnyRecord): StatusReason | null => {
  if (record.recordType.state !== 'present') throw new Error('every record here has a type');
  return statusReason(model(record.recordType.value), record);
};

describe('the reason a record gives by its own status', () => {
  // Every word of the table that sets a record aside, with its reason.
  const REASONS: readonly (readonly [type: string, field: string, word: string, reason: StatusReason])[] = [
    [MEASUREMENT, 'status', 'entered-in-error', 'enteredInError'],
    [MEASUREMENT, 'status', 'cancelled', 'cancelled'],
    ['epic/BloodPressure@0.1', 'status', 'entered-in-error', 'enteredInError'],
    ['epic/BloodPressure@0.1', 'status', 'cancelled', 'cancelled'],
    ['epic/ProblemListEntry@0.1', 'verificationStatus', 'entered-in-error', 'enteredInError'],
    ['epic/VisitDiagnosis@0.1', 'verificationStatus', 'entered-in-error', 'enteredInError'],
    [EPIC_ALLERGY, 'verificationStatus', 'entered-in-error', 'enteredInError'],
    [DEMO_ALLERGY, 'verificationStatus', 'entered-in-error', 'enteredInError'],
  ];

  it('the list here is every word of the table that sets a record aside', () => {
    expect(RECORD_MODELS.flatMap((m) => m.setAside.flatMap(({ field, words }) => words.map((word) => [pinnedModel(m), field, word])))).toEqual(
      REASONS.map(([type, field, word]) => [type, field, word]),
    );
  });
  it.each(REASONS)("%s with %s '%s' gives %s", (type, field, word, reason) => {
    expect(reasonOf(type, { [field]: present(word) })).toBe(reason);
  });

  // Every other word of every closed list, so also each word that leaves a fact in doubt (card P6.7m).
  const others = Object.keys(OWN).flatMap((type) =>
    Object.entries(model(type).fields).flatMap(([field, own]) =>
      own.is === 'choice' ? own.allowed.filter((word) => !REASONS.some((r) => r[0] === type && r[1] === field && r[2] === word)).map((word) => [type, field, word] as const) : [],
    ),
  );
  it('the other words include the ones that leave a fact in doubt', () => {
    for (const word of ['registered', 'preliminary', 'unknown']) expect(others).toContainEqual([MEASUREMENT, 'status', word]);
    expect(others).toContainEqual([DEMO_ALLERGY, 'verificationStatus', 'refuted']);
  });
  it.each(others)("%s with %s '%s' gives none", (type, field, word) => {
    expect(reasonOf(type, { [field]: present(word) })).toBeNull();
  });

  it.each(REASONS)("%s with a %s that is missing, or that is nearly '%s' and cannot be read, gives none", (type, field, word) => {
    expect(reasonOf(type, { [field]: absent })).toBeNull();
    // The text that arrived is kept for display. It is not the status, however close it comes. (The builder refuses
    // the exact word as malformed: a word of the list was read.)
    for (const arrived of [word.toUpperCase(), ` ${word}`, null, { number: '7' }]) expect(reasonOf(type, { [field]: malformed(arrived) })).toBeNull();
  });

  it('the clinical status of an allergy entered in error does not matter', () => {
    for (const clinicalStatus of [absent, malformed('gone'), present('inactive')]) {
      for (const type of [DEMO_ALLERGY, EPIC_ALLERGY]) expect(reasonOf(type, { clinicalStatus, verificationStatus: present('entered-in-error') })).toBe('enteredInError');
    }
  });
  it('the same word in a field that is not its status gives none', () => {
    for (const word of ['cancelled', 'entered-in-error']) expect(reasonOf(MEASUREMENT, { valueText: present(word) })).toBeNull();
  });
  it('a type with no such words gives none', () => {
    const fields = { assertion: present('Denied'), status: present('cancelled'), verificationStatus: present('entered-in-error') };
    expect(statusReason(model('demo-model/DemoAssessment@0.1'), fields)).toBeNull();
  });

  describe('it reads the words of the type it is given, and knows no field name itself', () => {
    const made = (...setAside: RecordModel['setAside']): RecordModel => ({
      name: 'made-up/Thing',
      version: '1',
      fields: { standing: { is: 'text' }, state: { is: 'text' }, status: { is: 'text' } },
      kinds: [],
      setAside,
      inDoubt: [{ field: 'status', words: ['cancelled'] }],
    });
    const fields = (changes: object) => ({ standing: absent, state: absent, status: absent, ...changes });

    it('a field of any name, and each of two fields', () => {
      const two = made({ field: 'standing', words: ['cancelled'] }, { field: 'state', words: ['entered-in-error'] });
      expect(statusReason(two, fields({ standing: present('cancelled') }))).toBe('cancelled');
      expect(statusReason(two, fields({ state: present('entered-in-error') }))).toBe('enteredInError');
      // A word counts only in the field it is listed for.
      expect(statusReason(two, fields({ standing: present('entered-in-error'), state: present('cancelled') }))).toBeNull();
    });
    it("a word that is listed only under 'inDoubt' gives none", () => {
      expect(statusReason(made(), fields({ status: present('cancelled') }))).toBeNull();
      expect(statusReason(made({ field: 'status', words: ['entered-in-error'] }), fields({ status: present('cancelled') }))).toBeNull();
    });
    // 'constructor' is a name every plain object answers to.
    it.each(['withdrawn', 'enteredInError', 'constructor'])("a word without a reason is an error of the library: '%s'", (word) => {
      expect(() => statusReason(made({ field: 'standing', words: ['cancelled', word] }), fields({ standing: present(word) }))).toThrow(word);
    });
  });
});

describe('the status step', () => {
  const error = make(DEMO_ALLERGY, { verificationStatus: present('entered-in-error') });
  const cancelled = make(MEASUREMENT, { status: present('cancelled') });
  const preliminary = make(MEASUREMENT, { status: present('preliminary') });
  const confirmed = make(DEMO_ALLERGY);
  const show = (s: Selected<AnyRecord>): string => (s.state === 'kept' ? 'kept' : s.state === 'setAside' ? `set aside, ${s.reason} (${s.step})` : `in doubt, ${s.cause} (${s.step})`);
  const run = (records: readonly AnyRecord[], table?: readonly Step<AnyRecord>[], input: SelectionInput<AnyRecord> = { ...INPUT, statusOf }) => select(records, input, table);
  const status = steps<AnyRecord>()[0]!;
  const doubt = (record: AnyRecord): Step<AnyRecord> => ({ name: 'currentWithin', apply: () => [{ record, state: 'inDoubt', cause: 'NoUsableDate' }] });

  it.each<[string, AnyRecord, string]>([
    ['an allergy, active, entered in error', error, 'set aside, enteredInError (status)'],
    ['an allergy, active and confirmed', confirmed, 'kept'],
    ['an allergy, active and refuted', make(DEMO_ALLERGY, { verificationStatus: present('refuted') }), 'kept'],
    ['an allergy with no verification status', make(DEMO_ALLERGY, { verificationStatus: absent }), 'kept'],
    ['an allergy whose verification status cannot be read', make(DEMO_ALLERGY, { verificationStatus: malformed('Entered-in-error') }), 'kept'],
    ['a measurement that was cancelled', cancelled, 'set aside, cancelled (status)'],
    ['a measurement that is preliminary', preliminary, 'kept'],
  ])('%s', (_name, record, expected) => {
    const out = run([record]);
    expect(out.records.map(show)).toEqual([expected]);
    expect(out.records[0]!.record).toBe(record);
    expect(out.unknownCauses).toEqual([]);
  });

  it('each record is judged by itself, and all come back in the order given', () => {
    const out = run([confirmed, cancelled, preliminary, error]);
    expect(out.records.map((s) => s.record)).toEqual([confirmed, cancelled, preliminary, error]);
    expect(out.records.map(show)).toEqual(['kept', 'set aside, cancelled (status)', 'kept', 'set aside, enteredInError (status)']);
    expect(out.records.map(accountOf)).toEqual([null, { status: 'setAside', reason: 'cancelled' }, null, { status: 'setAside', reason: 'enteredInError' }]);
  });
  it('a statusOf that always gives null keeps every record, whatever its status', () => {
    expect(run([error, cancelled, preliminary], undefined, { ...INPUT, statusOf: () => null }).records.map(show)).toEqual(['kept', 'kept', 'kept']);
  });
  it('it uses what statusOf says, and looks at no record itself', () => {
    const input: SelectionInput<string> = { ...INPUT, statusOf: (r) => (r === 'b' ? 'cancelled' : null) };
    expect(select(['a', 'b', 'c'], input).records).toEqual([
      { record: 'a', state: 'kept' },
      { record: 'b', state: 'setAside', reason: 'cancelled', step: 'status' },
      { record: 'c', state: 'kept' },
    ]);
  });
  it('no later step is offered a record it set aside', () => {
    const seen: AnyRecord[][] = [];
    const later: Step<AnyRecord> = { name: 'use', apply: (kept, inDoubt) => (seen.push([...kept, ...inDoubt]), []) };
    run([error, confirmed, cancelled, preliminary], [status, later]);
    expect(seen).toEqual([[confirmed, preliminary]]);
  });
  it('a record in doubt is set aside too, and then leaves nothing unknown', () => {
    const out = run([confirmed, error], [doubt(error), status]);
    expect(out.records.map(show)).toEqual(['kept', 'set aside, enteredInError (status)']);
    expect(out.unknownCauses).toEqual([]);
  });
  it('a record in doubt whose status says nothing stays in doubt', () => {
    const out = run([error, preliminary], [doubt(preliminary), status]);
    expect(out.records.map(show)).toEqual(['set aside, enteredInError (status)', 'in doubt, NoUsableDate (currentWithin)']);
    expect(out.unknownCauses).toEqual(['NoUsableDate']);
  });
});

it('a case file states an allergy entered in error, and the step sets it aside', () => {
  const text = `case "C"\n  program Demo version '0.1.0'\n  subject 'p1' episode 'e1' encounter 'n1'\n  snapshot 'snap-1'\n  failures none retractions none rejected none\n  record Tuple { source: 's1', localId: 'r1', revision: '1', recordType: '${DEMO_ALLERGY}', clinicalStatus: 'active', verificationStatus: 'entered-in-error' }\n`;
  const { tree, diagnostics } = parseCases(text, 'a.pplcase');
  expect(diagnostics).toEqual([]);
  const record = tree!.cases[0]!.records[0]!.built as AnyRecord;
  expect(select([record], { ...INPUT, statusOf }).records).toEqual([{ record, state: 'setAside', reason: 'enteredInError', step: 'status' }]);
});

describe.each([DEMO_ALLERGY, EPIC_ALLERGY])('with P6.63: the records that are kept go to the allergy check, %s', (type) => {
  type About = 'listed' | 'none-known' | 'unreadable';
  const coded = (code: string) => present([{ system: present('cs'), code: present(code) }]);
  const CONCEPT = { listed: coded('the-drug'), 'none-known': coded('no-known-allergies'), unreadable: malformed('?') };
  const entry = (about: About, changes: object = {}) => make(type, { concept: CONCEPT[about], ...changes });
  const IN_ERROR = { verificationStatus: present('entered-in-error') };

  /** What P6.63 will find out from the plan's own lists: here the two codes stand for them. */
  const aboutOf = ({ concept }: AnyRecord): About => {
    if (concept.state !== 'present') return 'unreadable';
    const code = concept.value[0]!.code;
    return code.state === 'present' && code.value === 'the-drug' ? 'listed' : 'none-known';
  };
  const check = (records: readonly AnyRecord[], readComplete = true): AllergyCheck => {
    const kept = select(records, { ...INPUT, statusOf }).records.flatMap((s) => (s.state === 'kept' ? [s.record] : []));
    return checkAllergy(
      kept.map((record): AllergyEntry => {
        const { clinicalStatus, verificationStatus } = record as unknown as { readonly [name in 'clinicalStatus' | 'verificationStatus']: Field<string> };
        return { about: aboutOf(record), clinicalStatus, verificationStatus };
      }),
      readComplete,
    );
  };
  const verdict = ({ entries: _entries, ...rest }: AllergyCheck): unknown => rest;
  const unknown = (...causes: string[]) => ({ state: 'unknown', causes });
  const orders = <T>(items: readonly T[]): T[][] =>
    items.length === 0 ? [[]] : items.flatMap((item, i) => orders([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [item, ...rest]));

  const ROWS: [string, AnyRecord[], object][] = [
    // The rows of the card.
    ['listed, entered in error', [entry('listed', IN_ERROR)], unknown('Missing')],
    ['none known, entered in error', [entry('none-known', IN_ERROR)], unknown('Missing')],
    ['listed, entered in error, and none known', [entry('listed', IN_ERROR), entry('none-known')], { state: 'clear' }],
    ['listed, and none known, entered in error', [entry('listed'), entry('none-known', IN_ERROR)], { state: 'stopped' }],
    ['two "none known", and one whose substance cannot be read', [entry('none-known'), entry('none-known'), entry('unreadable')], unknown('Invalid')],
    // Beyond the card. An entry entered in error says nothing, so neither do its other fields.
    ['none known, and one entered in error whose substance cannot be read', [entry('none-known'), entry('unreadable', IN_ERROR)], { state: 'clear' }],
    ['none known, and a listed one entered in error with no clinical status', [entry('none-known'), entry('listed', { ...IN_ERROR, clinicalStatus: absent })], { state: 'clear' }],
    ['both entered in error', [entry('listed', IN_ERROR), entry('none-known', IN_ERROR)], unknown('Missing')],
    ['one listed entry in error beside another that is not', [entry('listed', IN_ERROR), entry('listed')], { state: 'stopped' }],
    // A status that can't be read sets nothing aside, so the check still sees the doubt.
    ["none known, with an unreadable 'Entered-in-error'", [entry('none-known', { verificationStatus: malformed('Entered-in-error') })], unknown('Invalid')],
    ["none known, and a listed one with an unreadable 'Entered-in-error'", [entry('none-known'), entry('listed', { verificationStatus: malformed('Entered-in-error') })], unknown('Invalid')],
  ];
  it.each(ROWS)('%s', (_name, records, expected) => {
    for (const order of orders(records)) expect(verdict(check(order))).toEqual(expected);
  });

  it('none known, entered in error, and the list was not read completely', () => {
    expect(verdict(check([entry('none-known', IN_ERROR)], false))).toEqual(unknown('InsufficientEvidence'));
  });
  it('an entry in error beside any of these lists changes nothing', () => {
    for (const [, records] of ROWS) {
      for (const about of ['listed', 'none-known', 'unreadable'] as const) expect(check([entry(about, IN_ERROR), ...records])).toEqual(check(records));
    }
  });
});
