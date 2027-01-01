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
  buildEpicRecord,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  buildSnapshot,
  DEMO_AUTHORITY_RULE,
  experimentalCompile,
  experimentalCompilePreview,
  experimentalExecuteFromRecords,
  experimentalExecutePreviewFromRecords,
  experimentalQueryNeedFromRecords,
  experimentalResolveRevisionHistory,
  malformed,
  present,
  quantityOf,
  RecordBridgeError,
  unrecognized,
  type EvidenceRecord,
  type Field,
  type RecordInput,
  type UnreadValue,
} from '../../index';
// The engine's own functions, which are no longer part of the public API (card P5.8).
import { executeRawTyped as executeFromRawRecords, previewRawTyped as executePreviewFromRawRecords } from '../support/typed-records';
import { queryNeed } from '../../need';
import { idHash } from '../../identity/encode';
import { engineInput } from '../../execute/from-records';
import { detach } from '../../compile/registry';
import { canonicalJson, oldRecord, oldStatement, payloadIdentity, readChoice, readCodes, retainedPayload } from '../../s1/payload';
import { recordDate, type RecordDate } from '../../time';
import { resolveTyped } from '../support/typed-records';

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
    expect(result).toEqual(executeFromRawRecords(compiled(program), raw(s)));
    expect(result.outcome).toBe('Executed');
    const shown = experimentalExecutePreviewFromRecords({ package: preview(previewProgram), ...typed(s) });
    expect(shown).toEqual(executePreviewFromRawRecords(preview(previewProgram), raw(s)));
  });
});

describe('P5.7b: the typed entry point for the Need of one query gives the raw-record result', () => {
  const queries = (pkg: { declarations: readonly { kind: string; id: string }[] }) => pkg.declarations.filter((d) => d.kind === 'EvidenceQuery').map((d) => d.id);
  it.each(SCENARIOS)('%s, %s, %s', (program, _preview, scenario) => {
    const s = load(scenario);
    const pkg = compiled(program);
    expect(queries(pkg).length).toBeGreaterThan(0);
    for (const query of queries(pkg)) {
      const need = experimentalQueryNeedFromRecords({ package: pkg, query, ...typed(s) });
      expect(need).toEqual(queryNeed({ package: pkg, query, ...(raw(s) as object) } as never));
    }
  });
  it('both kinds of Need are among them', () => {
    const kinds = SCENARIOS.flatMap(([program, , scenario]) => queries(compiled(program)).map((query) => experimentalQueryNeedFromRecords({ package: compiled(program), query, ...typed(load(scenario)) }).need.kind));
    expect([...new Set(kinds)].sort()).toEqual(['evidence', 'none']);
  });
  it('a field it does not take is refused and named; a preview package is refused as by the raw function', () => {
    const s = load('try/scenarios/established.json');
    const pkg = compiled(PROGRAM);
    expect(() => experimentalQueryNeedFromRecords({ package: pkg, query: queries(pkg)[0]!, ...typed(s), revisions: [] } as never)).toThrow(RecordBridgeError);
    expect(() => experimentalQueryNeedFromRecords({ package: pkg, query: queries(pkg)[0]!, ...typed(s), revisions: [] } as never)).toThrow(/unexpected input field\(s\) revisions; the typed entry point takes package, context, records, retractions, snapshot, query/);
    expect(() => experimentalQueryNeedFromRecords({ package: preview('try/programs/schematic-preview.ppl.json') as never, query: 'q', ...typed(s) })).toThrow(/preview packages are rejected/);
  });
});

const PROGRAM = 'try/programs/schematic.ppl.json';
const ESTABLISHED = load('try/scenarios/established.json');
const runTyped = (records: EvidenceRecord[], s: Json = ESTABLISHED) => experimentalExecuteFromRecords({ package: compiled(PROGRAM), ...typed(s, records) }) as Json;
const runRaw = (records: Json[], s: Json = ESTABLISHED) => executeFromRawRecords(compiled(PROGRAM), raw({ ...s, records })) as Json;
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
    // Any text is a value that a text field allows, so it cannot be stated as malformed (card P3.2a).
    const anyText = ['recordType', 'subject', 'episode', 'encounter'].includes(name);
    it.each(KINDS)('malformed %s', (kind, given, sent) => {
      if (kind === 'text' && anyText) expect(() => runTyped([{ ...typedRecord(BASE), [name]: malformed(given) }])).toThrow(/is stated as malformed, and it holds a value that the field allows: Maybe/);
      else check(malformed(given), { ...BASE, [name]: sent });
    });
  });

  it.each(KINDS.filter(([kind]) => kind !== 'text'))('a malformed %s part of a code', (_kind, given, sent) => {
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
    // `__proto__` in an object literal sets the prototype and makes no member, so the member is made by JSON.parse, as for the raw record below.
    const given: UnreadValue = { members: { ...JSON.parse('{"__proto__":"\\n\\u0001\\\\"}'), 'a b': "it's", c: { members: {} }, d: [], e: [[false]], f: { number: '-0.5' } } };
    expect(withAuthor(given)).toEqual(runRaw([{ ...BASE, author: JSON.parse(JSON.stringify(odd).replace('{', '{"__proto__":"\\n\\u0001\\\\",')) }]));
  });
  const s1Of = (...revisions: EvidenceRecord[]) =>
    resolveTyped({ envelope: { recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s1'] }, authorityRule: DEMO_AUTHORITY_RULE, revisions, retractions: [] });
  const PAST_64_BITS = ['9007199254740993', '1e400', '6.99999999999999999', '12345678901234567890', '100000000000000000000', '0.1234567891'];
  it.each(PAST_64_BITS)('a record holding %s keeps it exactly (card P4.4)', (number) => {
    // `malformed` writes the number in its normal form, and that text is what every stage keeps.
    const { text } = malformed({ number }) as { text: string };
    for (const [given, written] of [[{ number }, text], [[{ number }], `[${text}]`], [{ members: { a: { number } } }, `{"a":${text}}`]] as [UnreadValue, string][]) {
      const record = buildRecord({ ...typedRecord(BASE), assertion: malformed(given) });
      const k1 = s1Of(record).keys[0]!;
      expect(k1.revisions[0]!.variants[0]!.canonicalPayload).toContain(`{"assertion":${written},`);
      // What the later stages read: a copy of it too, as the handoff to S5 makes one.
      const read = retainedPayload(k1, { revision: k1.revisions[0]!.ref })!;
      const { state: _malformed, ...stated } = malformed(given);
      expect(readChoice(detach(read), 'assertion', ['Affirmed'])).toEqual({ status: 'Malformed', ...stated });
    }
  });
  it('a number outside the identity is shown exactly: as a number, or as its text when 64 bits do not hold it', () => {
    const shownOf = (number: string) => {
      const record = buildRecord({ ...typedRecord(BASE), provenance: malformed([{ number }]), concept: malformed({ members: { system: 'demo-cs', code: 'item-x', rank: { number } } }) });
      const { provenance, undeclaredFields } = s1Of(record).keys[0]!.revisions[0]!.variants[0]!.occurrences[0]!;
      return [provenance, undeclaredFields];
    };
    expect(shownOf('0.5')).toEqual([[0.5], [{ path: 'concept.rank', value: 0.5 }]]);
    expect(shownOf('1e400')).toEqual([['1e400'], [{ path: 'concept.rank', value: '1e400' }]]);
  });
  it('a number where an object belongs is malformed, and is not an object without members', () => {
    const number = malformed({ number: '7' });
    const k1 = s1Of(buildRecord({ ...typedRecord(BASE), concept: number })).keys[0]!;
    expect(readCodes(retainedPayload(k1, { revision: k1.revisions[0]!.ref })!)).toEqual({ state: 'malformed' });
    const reasons = (change: Partial<EvidenceRecord>) =>
      JSON.stringify(s1Of(buildRecord(typedRecord(BASE)), buildRecord({ ...typedRecord(BASE), revision: '2', ...change })).keys[0]!.activeDefects);
    expect(reasons({ supersedes: number })).toEqual(reasons({ supersedes: malformed([]) }));
    // An object without members is what a present reference with every part absent is, so it is not malformed (card P3.2a).
    expect(reasons({ supersedes: number })).not.toEqual(reasons({ supersedes: present({ source: absent, localId: absent, revision: absent }) }));
    expect(() => reasons({ supersedes: malformed({ members: {} }) })).toThrow(/holds a value that the field allows/);
  });
  it.each([['1e21', 1e21], ['0.0000001', 1e-7]] as const)('a JSON record and a typed one that hold %s are one record, and its text has the normal form', (number, json) => {
    const typedOne = buildRecord({ ...typedRecord(BASE), assertion: malformed({ number }) });
    for (const pair of [[{ ...BASE, assertion: json } as never, typedOne], [typedOne, { ...BASE, assertion: json } as never]] as const) {
      const variants = s1Of(...pair).keys[0]!.revisions[0]!.variants;
      expect(variants.map((v) => v.occurrences.length)).toEqual([2]);
      expect(variants[0]!.canonicalPayload).toContain(`{"assertion":${number},`);
    }
  });
  it('what is hashed is the payload under the scheme of its kind', () => {
    const hashed = { key: { members: { source: 's1', localId: 'r1' } } };
    const given = { id: 't1', key: { source: 's1', localId: 'r1' } };
    expect(payloadIdentity(given, 'retraction').digest).toBe(idHash({ scheme: 'ppl-retraction-payload/1', payload: hashed }));
    expect(payloadIdentity({ assertion: 7 }, 'revision').digest).toBe(idHash({ scheme: 'ppl-record-payload/1', payload: { assertion: { number: '7' } } }));
  });
  it('a member of a raw record that is undefined is a missing one', () => {
    const { assertion: _left, ...without } = BASE;
    const [variant, ...more] = s1Of({ ...BASE, assertion: undefined } as never, without as never).keys[0]!.revisions[0]!.variants;
    expect([variant!.occurrences.length, more]).toEqual([2, []]);
  });
  it('digits, quotes and backslashes inside a text are not taken for numbers', () => {
    const episode = '{"\\ud800":"1"} -5e3 \\"7\\\\';
    const k1 = s1Of(buildRecord({ ...typedRecord(BASE), episode: present(episode), assertion: malformed({ members: { [episode]: { number: '7' } } }) })).keys[0]!;
    const read = retainedPayload(k1, { revision: k1.revisions[0]!.ref })!;
    expect(read['episode']).toBe(episode);
    expect(readChoice(read, 'assertion', [])).toMatchObject({ text: (malformed({ members: { [episode]: { number: '7' } } }) as { text: string }).text });
  });
  it('a JSON record cannot pass a member off as an exact number', () => {
    const r = s1Of({ ...BASE, assertion: { '\ud800': '7' } } as never);
    expect(r.keys).toEqual([]);
    expect(r.unidentified[0]!.reason).toContain('member name with a lone surrogate');
  });
  it.each(PAST_64_BITS)('a snapshot statement holding %s is not refused (card P4.6)', (number) => {
    const good = { package: compiled(PROGRAM), ...typed(ESTABLISHED) };
    const coverage = [buildCoverage({ ...good.snapshot.coverage[0]!, attestedBy: malformed({ number }) })];
    // The statement cannot be read, so it no longer establishes the evidence. How results show its number: s6-gaps.test.ts.
    expect(experimentalExecuteFromRecords({ ...good, snapshot: buildSnapshot({ ...good.snapshot, coverage }) }).outputs['q.demo']).toMatchObject({ evidence: { status: 'Unresolved', causes: ['Invalid', 'InsufficientEvidence'] } });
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
  it('a record with two codes is carried whole: any one code in the value set is enough, in either order (card P3.11a)', () => {
    const listed = { system: present('demo-cs'), code: present('item-x') };
    const local = { system: present('urn:local:epic'), code: present('X-17') };
    const unlisted = { system: present('demo-cs'), code: present('item-y') };
    const withCodes = (...codes: object[]) => ({ ...typedRecord(BASE), concept: present(codes) }) as EvidenceRecord;
    const one = runTyped([typedRecord(BASE)]);
    for (const codes of [[listed, local], [local, listed]]) expect(runTyped([withCodes(...codes)]).outputs).toEqual(one.outputs);
    // The digest input of two codes is the list, in the order sent. Of one, it is today's object.
    const old = (record: EvidenceRecord) => oldRecord(buildRecord(record)).old as Json;
    expect(old(withCodes(listed, local)).concept).toEqual([{ system: 'demo-cs', code: 'item-x' }, { system: 'urn:local:epic', code: 'X-17' }]);
    expect(old(withCodes(listed)).concept).toEqual({ system: 'demo-cs', code: 'item-x' });
    expect(payloadIdentity(old(withCodes(listed)), 'revision').digest).toBe(payloadIdentity(BASE, 'revision').digest);
    expect(payloadIdentity(old(withCodes(listed, local)), 'revision').digest).not.toBe(payloadIdentity(old(withCodes(local, listed)), 'revision').digest);
    // The check can fail: without a listed code the answer is not the same.
    expect(status(runTyped([withCodes(unlisted, local)]))).not.toEqual(status(one));
  });
});

describe('dates reach stage S1 (card P3.10)', () => {
  const day = (date: string, time: null | { utc: string; zone: string } = null) => present(recordDate(date, time) as RecordDate) as Field<never>;
  const at = (utc: string, zone: string) => day(utc.slice(0, 10), { utc, zone });
  const NY = 'America/New_York';
  const withDates = (extra: Partial<EvidenceRecord>) => buildRecord({ ...typedRecord(BASE), ...extra });
  const s1 = (revisions: unknown[], retractions: unknown[] = []) =>
    resolveTyped({ envelope: { recordType: BASE.recordType, subject: BASE.subject, sources: [BASE.key.source] }, authorityRule: DEMO_AUTHORITY_RULE, revisions, retractions } as never);
  const variants = (revisions: unknown[]) => s1(revisions).keys[0]!.revisions[0]!.variants;

  it('a record without dates is exactly the JSON record it was', () => {
    expect(s1([withDates({})])).toEqual(s1([BASE]));
    expect(variants([withDates({})])[0]!.digest).toBe(payloadIdentity(BASE, 'revision').digest);
  });
  it('observed is part of the digest: a year, a month and a day are three records, and each arrives unchanged', () => {
    const given = [absent, present('2019'), present('2019-01'), day('2019-01-01'), at('2019-01-01T15:00:00.000Z', NY), at('2019-01-01T15:00:00.000Z', 'America/Chicago'), malformed('last spring'), malformed('2019')] as Field<never>[];
    const digests = given.map((observed) => variants([withDates({ observed })])[0]!.digest);
    expect(new Set(digests).size).toBe(given.length);
    const all = variants(given.map((observed) => withDates({ observed })));
    expect(all).toHaveLength(given.length);
    expect(all.map((v) => v.observed).filter((o) => o !== undefined)).toHaveLength(given.length - 1);
    const kept = variants([withDates({ observed: given[4]! })])[0]!;
    expect(kept.observed).toEqual({ state: 'present', value: { date: '2019-01-01', time: { utc: '2019-01-01T15:00:00.000Z', zone: NY } } });
    expect(JSON.parse(kept.canonicalPayload).observed).toEqual({ date: '2019-01-01', utc: '2019-01-01T15:00:00.000Z', zone: NY });
    // Two copies that differ only in observed are two records: the program can no longer say which is current.
    expect(status(runTyped([withDates({}), withDates({ observed: day('2019-01-01') })])).value).toBe('Unknown');
  });
  it.each([
    // Each list is in the order kept: an earlier item is kept over every later one.
    ['recorded', [at('2026-03-01T15:00:00.000Z', NY), at('2026-03-01T16:00:00.000Z', NY), day('2026-03-01'), at('2026-03-02T01:00:00.000Z', 'Asia/Tokyo'), day('2026-03-02'), present('2026-01'), present('2026-02'), present('2025'), present('2026'), malformed('a while ago'), malformed('last spring'), absent]],
    ['storedAt', [present('2026-03-01T10:00:00.000Z'), present('2026-03-01T10:00:00.001Z'), malformed('later'), malformed('sooner'), absent]],
  ] as [string, Field<never>[]][])('copies that differ only in %s are one record, and the same one is kept in either order', (name, order) => {
    const digest = payloadIdentity(BASE, 'revision').digest;
    let pairs = 0;
    order.forEach((first, i) =>
      order.slice(i + 1).forEach((second) => {
        for (const copies of [[first, second], [second, first]]) {
          const found = variants(copies.map((given) => withDates({ [name]: given })));
          expect(found.map((v) => [v.digest, v.occurrences.length])).toEqual([[digest, 2]]);
          expect((found[0] as Json)[name]).toEqual(first.state === 'absent' ? undefined : first);
          pairs += 1;
        }
      }),
    );
    expect(pairs).toBe(order.length * (order.length - 1));
  });
  it('a retraction carries the earliest time it was stored', () => {
    const retraction = (storedAt: Field<never>) =>
      buildRetraction({ id: 'x1', key: { source: 's1', localId: present('r1') }, target: absent, author: absent, provenance: absent, storedAt, unrecognized: [] });
    const [early, late] = [present('2026-03-01T10:00:00.000Z'), present('2026-03-02T10:00:00.000Z')] as Field<never>[];
    for (const copies of [[early, late], [late, early]]) {
      const found = s1([withDates({})], copies.map((c) => retraction(c!))).retractions[0]!.variants;
      expect(found.map((v) => [v.occurrences.length, v.storedAt])).toEqual([[2, early]]);
    }
  });
  it('recorded and storedAt on every record of a case change no result and no digest', () => {
    const plain = ESTABLISHED.records.map(typedRecord) as EvidenceRecord[];
    const dated = plain.map((r) => ({ ...r, recorded: at('2026-03-01T15:00:00.000Z', NY), storedAt: present('2026-03-01T15:00:05.000Z') as never }));
    expect(runTyped(dated)).toEqual(runTyped(plain));
    expect(JSON.stringify(runTyped(dated))).toBe(JSON.stringify(runRaw(ESTABLISHED.records)));
  });

  const run = (observed: Field<never>[], context: Json = {}) =>
    experimentalExecuteFromRecords({
      package: compiled(PROGRAM),
      ...typed(ESTABLISHED, observed.map((o, i) => ({ ...typedRecord(BASE), key: { source: 's1', localId: `d${i}` }, observed: o }))),
      context: buildContext({ ...ESTABLISHED.context, ...context } as never),
    }) as Json;
  const times = (zone: string) => [at('2026-03-01T15:00:00.000Z', zone), at('2026-03-01T16:00:00.000Z', zone), day('2026-03-01'), present('2026')] as Field<never>[];
  it('one run uses one time zone: a second zone is refused and both are named', () => {
    expect(run(times(NY)).outcome).toBe('Executed');
    const mixed = () => run([...times(NY), at('2026-03-01T17:00:00.000Z', 'America/Chicago')]);
    expect(mixed).toThrow(RecordBridgeError);
    expect(mixed).toThrow("One run uses one time zone. The record s1:d0:1 is in 'America/New_York' and The record s1:d4:1 is in 'America/Chicago'.");
    expect(() => run(times(NY), { runDate: recordDate('2026-03-01', { utc: '2026-03-01T15:00:00.000Z', zone: 'America/Chicago' }) })).toThrow("The run date is in 'America/Chicago' and The record s1:d0:1 is in 'America/New_York'");
    // The zone of recorded takes no part, and a date without a time has no zone.
    expect(run([at('2026-03-01T15:00:00.000Z', NY)]).outcome).toBe('Executed');
    const other = experimentalExecuteFromRecords({ package: compiled(PROGRAM), ...typed(ESTABLISHED, [{ ...typedRecord(BASE), observed: at('2026-03-01T15:00:00.000Z', NY), recorded: at('2026-03-01T15:00:00.000Z', 'America/Chicago') }]) }) as Json;
    expect(other.outcome).toBe('Executed');
  });
  it('a run in the fallback zone says so, and no other run does', () => {
    expect(run(times('UTC')).zoneFallbackUsed).toBe(true);
    expect('zoneFallbackUsed' in run(times(NY))).toBe(false);
    expect('zoneFallbackUsed' in run([day('2026-03-01'), present('2026') as Field<never>])).toBe(false);
    expect('zoneFallbackUsed' in runTyped([typedRecord(BASE)])).toBe(false);
    // The run date alone is enough, and the rest of the result is the same.
    const fallback = run([day('2026-03-01')], { runDate: recordDate('2026-03-01', { utc: '2026-03-01T15:00:00.000Z', zone: 'UTC' }) });
    expect(fallback).toEqual({ ...run([day('2026-03-01')]), zoneFallbackUsed: true });
    // UTC beside a real zone is two zones, like any two.
    expect(() => run([...times('UTC'), ...times(NY)])).toThrow("is in 'UTC' and The record s1:d4:1 is in 'America/New_York'");
  });
  it('a run date is accepted, and an episode start is still refused', () => {
    expect(run([], { runDate: recordDate('2026-03-01', null) }).outcome).toBe('Executed');
    expect(() => run([], { episodeStarted: '2026-01-01' })).toThrow(/The context states when the episode started/);
  });
});

describe('records of other types in a run (card P3.11b)', () => {
  const other = { ...typedRecord(BASE), key: { source: BASE.key.source, localId: 'other-1' } };
  const { assertion: _assertion, ...common } = other;
  const measurement = buildEpicRecord({ ...common, recordType: present('epic/Measurement@0.1'), assertionKind: present('Measured'), value: present(quantityOf('5.4', 'mmol/L')), valueText: absent, valueCodes: absent, status: present('final') });
  const run = (extra: unknown[]) => experimentalExecuteFromRecords({ package: compiled(PROGRAM), ...typed(ESTABLISHED), records: [buildRecord(typedRecord(BASE)), ...extra] as never }) as Json;
  const alone = run([]);

  it('a measurement in the list leaves a demo question as it was: it is no record of the type asked for', () => {
    expect(status(alone).value).toBe('True');
    expect(run([measurement]).outputs).toEqual(alone.outputs);
  });
  it('a record whose type is absent, unreadable or in no row is read by the demo fields and is never taken for a demo record', () => {
    for (const recordType of [absent, malformed({ number: '7' }), present('other/Thing@1')]) {
      // Affirmed or Denied: were it taken for a demo record, a Denied one would make the answer unknown.
      for (const assertion of ['Affirmed', 'Denied']) {
        const unknownType = buildRecord({ ...other, recordType, assertion: present(assertion) } as never);
        const typedRun = run([unknownType]);
        // Exactly what the same record gave in JSON before there was a table of types.
        const { recordType: _type, ...json } = { ...BASE, key: other.key, assertion } as Json;
        const sent = recordType.state === 'absent' ? json : { ...json, recordType: recordType.state === 'present' ? 'other/Thing@1' : 7 };
        expect(typedRun.outputs).toEqual(runRaw([BASE, sent]).outputs);
      }
    }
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
  const bridged = (record: EvidenceRecord) => oldRecord(engineInput(typed(ESTABLISHED, [record])).revisions[0] as EvidenceRecord).old as Json;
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
    const [first, again, second] = engineInput({ ...good, snapshot: buildSnapshot({ ...good.snapshot, coverage: ['first', 'first', 'second'].map(coverage) }) }).snapshot!.coverage.map((s) => oldStatement(s as never));
    expect(canonicalJson(first!)).toBe(canonicalJson(again!));
    expect(canonicalJson(first!)).not.toBe(canonicalJson(second!));
    expect(first).toEqual({ ...ESTABLISHED.coverage[0], note: 'first' });
  });
  it('an unrecognized field with the name of a field of the record model is refused', () => {
    expect(() => runTyped([copy({ unrecognized: [unrecognized('assertion', 'Affirmed')] })])).toThrow("unrecognized field 'assertion'");
  });
});
