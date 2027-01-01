/**
 * EXPERIMENTAL, NONCLINICAL. Card P3.2: the typed entry points give exactly what the raw-record functions give,
 * and the temporary bridge refuses what today's engine cannot hold. The expected value of every comparison is
 * the raw-record function's own result for the JSON that a source would have sent.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  absent,
  buildContext,
  buildCoverage,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  buildSnapshot,
  experimentalCompile,
  experimentalCompilePreview,
  experimentalExecuteFromRawRecords,
  experimentalExecuteFromRecords,
  experimentalExecutePreviewFromRawRecords,
  experimentalExecutePreviewFromRecords,
  malformed,
  present,
  RecordBridgeError,
  unrecognized,
  type EvidenceRecord,
  type Field,
  type RecordInput,
  type UnreadValue,
} from '../../index';
import { rawInput } from '../../record/bridge';
import { canonicalJson, payloadIdentity } from '../../s1/payload';
import { recordDate, type RecordDate } from '../../time';

const ROOT = join(__dirname, '..', '..', '..');
type Json = { [k: string]: any }; // test documents are untyped JSON
const load = (p: string): Json => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));

// The scenario files are well formed, so a member is present or it is not there.
const field = (v: unknown): Field<any> => (v === undefined ? absent : present(v));
const fields = (o: Json | undefined, names: string[]): Field<any> => (o === undefined ? absent : present(Object.fromEntries(names.map((n) => [n, field(o[n])]))));
const typedRecord = (r: Json): EvidenceRecord => ({
  key: r.key,
  revision: r.revision,
  recordType: field(r.recordType),
  subject: field(r.subject),
  supersedes: fields(r.supersedes, ['source', 'localId', 'revision']),
  episode: field(r.episode),
  encounter: field(r.encounter),
  concept: r.concept === undefined ? absent : present([{ system: field(r.concept.system), code: field(r.concept.code) }]),
  assertion: field(r.assertion),
  assertionKind: field(r.assertionKind),
  author: fields(r.author, ['actor', 'permissions']),
  provenance: fields(r.provenance, ['acquisition', 'sourceRecordRef']),
  observed: absent,
  recorded: absent,
  storedAt: absent,
  unrecognized: [],
});
const statement = (s: Json, names: string[]) => ({
  id: s.id,
  appliesTo: field(s.appliesTo?.snapshot),
  ...Object.fromEntries(names.map((n) => [n, field(s[n])])),
  unrecognized: [],
});
const STATEMENT = ['recordType', 'subject', 'sources'];
const typedCoverage = (s: Json) => buildCoverage(statement(s, [...STATEMENT, 'status', 'attestedBy']) as never);
const typed = (s: Json, records: EvidenceRecord[] = s.records.map(typedRecord)): RecordInput => ({
  context: buildContext(s.context),
  records: records.map(buildRecord),
  retractions: s.retractions.map((r: Json) =>
    buildRetraction({
      id: r.id,
      key: { source: r.key.source, localId: field(r.key.localId) },
      target: fields(r.target, ['source', 'localId', 'revision']),
      author: fields(r.author, ['actor', 'permissions']),
      provenance: fields(r.provenance, ['acquisition', 'sourceRecordRef']),
      storedAt: absent,
      unrecognized: [],
    }),
  ),
  snapshot: buildSnapshot({
    id: s.snapshot,
    coverage: s.coverage.map(typedCoverage),
    failures: s.failures.map((f: Json) => buildFailure(statement(f, [...STATEMENT, 'attempt', 'outcome', 'valueSet', 'episode', 'encounter']) as never)),
    rejectedItems: s.rejectedItems.map((i: Json) => buildRejectedItem(statement(i, [...STATEMENT, 'reason']) as never)),
  }),
});
const raw = (s: Json) =>
  ({
    subject: s.context.subject,
    revisions: s.records,
    retractions: s.retractions,
    contextEncounter: s.context.encounter,
    contextEpisode: s.context.episode,
    snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems },
  }) as never;

const compiled = (p: string) => {
  const c = experimentalCompile(load(p));
  if (c.outcome !== 'Compiled') throw new Error('expected a compiled package');
  return c.package;
};
const preview = (p: string) => {
  const c = experimentalCompilePreview(load(p));
  if (c.outcome !== 'PreviewPackage') throw new Error('expected a preview package');
  return c.package;
};

const SCHEMATIC = ['established', 'refuted', 'missing', 'conflicting'].map((n) => ['try/programs/schematic.ppl.json', 'try/programs/schematic-preview.ppl.json', `try/scenarios/${n}.json`]);
const GERD = ['affirmed', 'conflicting', 'corrected', 'denied', 'missing', 'other-encounter', 'other-episode', 'patient-report', 'retracted'].map((n) => ['try/gerd/synthetic.ppl.json', 'try/gerd/source-preview.ppl.json', `try/gerd/scenarios/${n}.json`]);
const SCENARIOS = [...SCHEMATIC, ...GERD] as [string, string, string][];

describe('the 13 scenarios: the typed entry points give the raw-record results', () => {
  it('there are 13', () => expect(SCENARIOS).toHaveLength(13));
  it.each(SCENARIOS)('%s, %s, %s', (program, previewProgram, scenario) => {
    const s = load(scenario);
    const result = experimentalExecuteFromRecords({ package: compiled(program), ...typed(s) });
    expect(result).toEqual(experimentalExecuteFromRawRecords(compiled(program), raw(s)));
    expect(result.outcome).toBe('Executed');
    const shown = experimentalExecutePreviewFromRecords({ package: preview(previewProgram), ...typed(s) });
    expect(shown).toEqual(experimentalExecutePreviewFromRawRecords(preview(previewProgram), raw(s)));
  });
});

const PROGRAM = 'try/programs/schematic.ppl.json';
const ESTABLISHED = load('try/scenarios/established.json');
const runTyped = (records: EvidenceRecord[], s: Json = ESTABLISHED) => experimentalExecuteFromRecords({ package: compiled(PROGRAM), ...typed(s, records) }) as Json;
const runRaw = (records: Json[], s: Json = ESTABLISHED) => experimentalExecuteFromRawRecords(compiled(PROGRAM), raw({ ...s, records })) as Json;
const status = (result: Json) => result.outputs['f.demo'].status;
const BASE: Json = ESTABLISHED.records[0];

/** Each kind of malformed value: what the builder is given, and the JSON a source would have sent. */
const KINDS: [string, UnreadValue, unknown][] = [
  ['null', null, null],
  ['number', { number: '7' }, 7],
  ['boolean', true, true],
  ['text', 'Maybe', 'Maybe'],
  ['structure', { members: { b: { number: '2' }, a: [{ number: '1' }, 'x', null] } }, { a: [1, 'x', null], b: 2 }],
];
const FIELDS = ['recordType', 'subject', 'supersedes', 'episode', 'encounter', 'concept', 'assertion', 'assertionKind', 'author', 'provenance'] as const;
/** Fields the established scenario's answer rests on: bad data in one of them must leave the answer unknown. */
const MATTER: readonly string[] = ['recordType', 'subject', 'episode', 'encounter', 'concept', 'assertion', 'assertionKind'];

describe('T8: a field that is absent or malformed never gives yes or no when the field matters', () => {
  it('the base record gives True', () => expect(status(runTyped([typedRecord(BASE)]))).toEqual({ value: 'True' }));
  describe.each(FIELDS)('%s', (name) => {
    const check = (given: Field<never>, sent: Json) => {
      const result = runTyped([{ ...typedRecord(BASE), [name]: given }]);
      expect(result).toEqual(runRaw([sent]));
      if (MATTER.includes(name)) expect(status(result).value).toBe('Unknown');
    };
    it('absent', () => {
      const { [name]: _, ...without } = BASE;
      check(absent, without);
    });
    it.each(KINDS)('malformed %s', (_kind, given, sent) => check(malformed(given), { ...BASE, [name]: sent }));
  });

  it.each(KINDS)('a malformed %s part of a code', (_kind, given, sent) => {
    const result = runTyped([{ ...typedRecord(BASE), concept: present([{ system: present('demo-cs'), code: malformed(given) }]) }]);
    expect(result).toEqual(runRaw([{ ...BASE, concept: { system: 'demo-cs', code: sent } }]));
    expect(status(result).value).toBe('Unknown');
  });
  it('an absent part of a code', () => {
    const result = runTyped([{ ...typedRecord(BASE), concept: present([{ system: absent, code: present('item-x') }]) }]);
    expect(result).toEqual(runRaw([{ ...BASE, concept: { code: 'item-x' } }]));
    expect(status(result).value).toBe('Unknown');
  });

  it("'Maybe' as malformed text gives the Unknown(Invalid) that the raw-record function gives for 'Maybe'", () => {
    const result = runTyped([{ ...typedRecord(BASE), assertion: malformed('Maybe') }]);
    expect(status(result)).toEqual(status(runRaw([{ ...BASE, assertion: 'Maybe' }])));
    expect(status(result)).toEqual({ value: 'Unknown', causes: ['Invalid'] });
  });
});

describe('structures and numbers', () => {
  const withAuthor = (given: UnreadValue) => runTyped([{ ...typedRecord(BASE), author: malformed(given) }]);
  it('Tuple{a:1,b:2} reaches S1 as the object of today', () => {
    const given = malformed({ members: { a: { number: '1' }, b: { number: '2' } } });
    expect(given).toEqual({ state: 'malformed', kind: 'structure', text: 'Tuple{a:1,b:2}' });
    expect(runTyped([{ ...typedRecord(BASE), author: given }])).toEqual(runRaw([{ ...BASE, author: { a: 1, b: 2 } }]));
  });
  it('names and texts that need quotes, an empty tuple and an empty list come back as they were', () => {
    const odd = { 'a b': "it's", '__proto__': '\n\u0001\\', c: {}, d: [], e: [[false]], f: -0.5 };
    const given: UnreadValue = { members: { 'a b': "it's", '__proto__': '\n\u0001\\', c: { members: {} }, d: [], e: [[false]], f: { number: '-0.5' } } };
    expect(withAuthor(given)).toEqual(runRaw([{ ...BASE, author: JSON.parse(JSON.stringify(odd).replace('{', '{"__proto__":"\\n\\u0001\\\\",')) }]));
  });
  it.each(['9007199254740993', '1e400', '6.99999999999999999', '12345678901234567890', '100000000000000000000', '0.1234567891'])('a record holding %s is refused, and P4.4 is named', (text) => {
    for (const given of [{ number: text }, [{ number: text }], { members: { a: { number: text } } }] as UnreadValue[]) {
      expect(() => withAuthor(given)).toThrow(RecordBridgeError);
      expect(() => withAuthor(given)).toThrow(/cannot hold exactly in 64 bits. It is not rounded. Card P4\.4/);
    }
  });
  it.each([
    ['0.5', 0.5],
    ['0.1', 0.1],
    ['-3', -3],
    ['9007199254740992', 9007199254740992],
    ['0.00000001', 0.00000001],
    ['10000000000000000000', 1e19],
  ])('a record holding %s is not refused', (text, sent) => {
    expect(withAuthor({ number: text })).toEqual(runRaw([{ ...BASE, author: sent }]));
    expect(withAuthor([{ number: text }])).toEqual(runRaw([{ ...BASE, author: [sent] }]));
  });
});

describe('codes', () => {
  const two = present([
    { system: present('demo-cs'), code: present('item-x') },
    { system: present('demo-cs'), code: present('item-y') },
  ]);
  it('a record with two codes is refused, and P3.11a is named', () => {
    expect(() => runTyped([{ ...typedRecord(BASE), concept: two }])).toThrow(RecordBridgeError);
    expect(() => runTyped([{ ...typedRecord(BASE), concept: two }])).toThrow("The record s1:r1:1 has 2 codes, and today's engine holds one. None is chosen. Card P3.11a");
  });
});

describe('dates wait for card P3.10', () => {
  const made = recordDate('2026-03-01', null) as RecordDate;
  it.each(['observed', 'recorded'] as const)('a record with %s is refused, and the card is named', (name) => {
    for (const given of [present(made), present('2019'), malformed('last spring')] as Field<never>[]) {
      expect(() => runTyped([{ ...typedRecord(BASE), [name]: given }])).toThrow(RecordBridgeError);
      expect(() => runTyped([{ ...typedRecord(BASE), [name]: given }])).toThrow(`The record s1:r1:1 states '${name}'. Today's engine reads no date. Card P3.10`);
    }
  });
  it('a record with storedAt is refused', () => {
    expect(() => runTyped([{ ...typedRecord(BASE), storedAt: present('2026-03-01T10:00:00.000Z') as never }])).toThrow(/states 'storedAt'.*Card P3\.10/);
  });
  it('a context with a run date or an episode start is refused', () => {
    const run = (context: Json) => experimentalExecuteFromRecords({ package: compiled(PROGRAM), ...typed(ESTABLISHED), context: buildContext(context as never) });
    expect(() => run({ ...ESTABLISHED.context, runDate: made })).toThrow(/The context states a run date.*Card P3\.10/);
    expect(() => run({ ...ESTABLISHED.context, episodeStarted: '2026-01-01' })).toThrow(/The context states when the episode started.*Card P3\.10/);
  });
});

describe('only what the builder made is accepted', () => {
  const input = () => ({ package: compiled(PROGRAM), ...typed(ESTABLISHED) });
  it('a copy of a record, and a record that was never built', () => {
    const good = input();
    expect(() => experimentalExecuteFromRecords({ ...good, records: [{ ...good.records[0]! }] })).toThrow('records[0] was not made by the builder');
    expect(() => experimentalExecuteFromRecords({ ...good, records: [typedRecord(BASE)] })).toThrow(RecordBridgeError);
    expect(() => experimentalExecuteFromRecords({ ...good, records: [BASE as never] })).toThrow(RecordBridgeError);
  });
  it('a copy of a context or a snapshot, and a raw retraction', () => {
    const good = input();
    expect(() => experimentalExecuteFromRecords({ ...good, context: { ...good.context } })).toThrow('context was not made by the builder');
    expect(() => experimentalExecuteFromRecords({ ...good, snapshot: { ...good.snapshot } })).toThrow('snapshot was not made by the builder');
    expect(() => experimentalExecuteFromRecords({ ...good, retractions: [{ id: 'x' } as never] })).toThrow('retractions[0] was not made by the builder');
    expect(() => experimentalExecutePreviewFromRecords({ ...good, package: preview('try/programs/schematic-preview.ppl.json'), records: [{ ...good.records[0]! }] })).toThrow(RecordBridgeError);
  });
  it('an input member the entry point does not have', () => {
    expect(() => experimentalExecuteFromRecords({ ...input(), revisions: [] } as never)).toThrow('unexpected input field(s) revisions');
  });
});

describe('identity (card P3.1, through the bridge)', () => {
  const copy = (extra: Partial<EvidenceRecord>): EvidenceRecord => ({ ...typedRecord(BASE), ...extra });
  const bridged = (record: EvidenceRecord) => rawInput(typed(ESTABLISHED, [record])).revisions[0] as Json;
  const identity = (record: EvidenceRecord) => payloadIdentity(bridged(record), 'revision').digest;
  it('two records that differ only in unrecognized text have the same identity', () => {
    const first = copy({ unrecognized: [unrecognized('note', 'first')] });
    const second = copy({ unrecognized: [unrecognized('note', 'second')] });
    expect(bridged(first).note).toBe('first');
    expect(identity(first)).toEqual(identity(second));
    expect(identity(first)).toEqual(payloadIdentity(BASE, 'revision').digest);
    expect(payloadIdentity(bridged(first), 'revision').undeclaredPaths).toEqual(['note']);
    // The check can fail: a field of the record model changes the identity.
    expect(identity(copy({ assertion: present('Denied') }))).not.toEqual(identity(first));
    // And in a run the two copies are one record, where copies that differ in the model are not.
    expect(runTyped([first, second]).outputs).toEqual(runTyped([copy({})]).outputs);
    expect(status(runTyped([copy({}), copy({ assertion: present('Denied') })])).value).toBe('Unknown');
  });
  it('two coverage statements that differ only in unrecognized text are different', () => {
    const coverage = (text: string) => buildCoverage({ ...(statement(ESTABLISHED.coverage[0], [...STATEMENT, 'status', 'attestedBy']) as any), unrecognized: [unrecognized('note', text)] });
    const good = typed(ESTABLISHED);
    const [first, again, second] = rawInput({ ...good, snapshot: buildSnapshot({ ...good.snapshot, coverage: ['first', 'first', 'second'].map(coverage) }) }).snapshot.coverage;
    expect(canonicalJson(first!)).toBe(canonicalJson(again!));
    expect(canonicalJson(first!)).not.toBe(canonicalJson(second!));
    expect(first).toEqual({ ...ESTABLISHED.coverage[0], note: 'first' });
  });
  it('an unrecognized field with the name of a field of the record model is refused', () => {
    expect(() => runTyped([copy({ unrecognized: [unrecognized('assertion', 'Affirmed')] })])).toThrow("unrecognized field 'assertion'");
  });
});
