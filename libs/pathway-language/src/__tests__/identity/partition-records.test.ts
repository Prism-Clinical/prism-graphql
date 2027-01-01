/**
 * EXPERIMENTAL, NONCLINICAL. What must share an identity and what must not (card P4.2, SPEC R-ID-5, T9), part P4.2b:
 * records and retractions. `partition.test.ts` is the first part, for evidence rules and questions.
 *
 * A record's identity is the source, local ID and revision, and the digest of what it holds. Two records are the
 * same when stage S1 keeps them as one, and different when it keeps two. So nothing here names a digest or a
 * function that makes one, and card P4.4, which changes how it is made, must leave the table as it is. Every
 * verdict was checked against the functions of before phase 4. P4.4 changes only the list of refused numbers.
 */
import { absent, buildRecord, buildRetraction, DEMO_AUTHORITY_RULE, experimentalResolveRevisionHistory, malformed, present, RecordBridgeError, unrecognized, type EvidenceRecord, type Field, type UnreadValue } from '../../index';
import { parseCases } from '../../case/parse';
import { SHAPES, type Shape } from '../../record/build';
import type { Retraction } from '../../record/types';

type Verdict = 'same' | 'different';
const TYPE = 'demo-model/DemoAssessment@0.1';

const RECORD: EvidenceRecord = {
  key: { source: 's1', localId: 'r1' },
  revision: '2',
  recordType: present(TYPE),
  subject: present('P1'),
  supersedes: present({ source: present('s1'), localId: present('r1'), revision: present('1') }),
  episode: present('E1'),
  encounter: present('N1'),
  concept: present([{ system: present('cs'), code: present('a') }, { system: present('cs'), code: present('b') }]),
  assertion: present('Affirmed'),
  assertionKind: present('ClinicianDocumented'),
  author: present({ actor: present('u1'), permissions: present(['p1', 'p2']) }),
  provenance: present({ acquisition: present('a0'), sourceRecordRef: present('ref') }),
  observed: present({ date: '2026-05-01', time: { utc: '2026-05-01T14:00:00.000Z', zone: 'America/New_York' } } as never),
  recorded: present({ date: '2026-05-02', time: null } as never),
  storedAt: present('2026-05-03T00:00:00.000Z' as never),
  unrecognized: [unrecognized('label', 'x')],
};
const RETRACTION: Retraction = {
  id: 't1',
  key: { source: 's1', localId: present('r1') },
  target: present({ source: present('s1'), localId: present('r1'), revision: present('2') }),
  author: present({ actor: present('u1'), permissions: present(['p1', 'p2']) }),
  provenance: present({ acquisition: present('a0'), sourceRecordRef: present('ref') }),
  storedAt: present('2026-05-03T00:00:00.000Z' as never),
  unrecognized: [unrecognized('label', 'x')],
};

const resolve = (revisions: readonly EvidenceRecord[], retractions: readonly Retraction[]) =>
  experimentalResolveRevisionHistory({ envelope: { recordType: TYPE, subject: 'P1', sources: ['s1', 's2'] }, authorityRule: DEMO_AUTHORITY_RULE, revisions, retractions });
/** What S1 kept of two, as one or as two. Both must be there, or the table would call a lost one the same. */
const verdictOf = (variants: readonly { readonly occurrences: readonly unknown[] }[]): Verdict => {
  const found = variants.reduce((n, v) => n + v.occurrences.length, 0);
  if (found !== 2) throw new Error(`S1 kept ${found} of two`);
  return variants.length === 1 ? 'same' : 'different';
};
const kept = (a: EvidenceRecord, b: EvidenceRecord): Verdict => verdictOf(resolve([a, b], []).keys.flatMap((k) => k.revisions.flatMap((r) => r.variants)));
const records = (a: EvidenceRecord, b: EvidenceRecord): Verdict => kept(buildRecord(a), buildRecord(b));
const retractions = (a: Retraction, b: Retraction): Verdict =>
  // The record is there so that S1 has something to retract.
  verdictOf(resolve([buildRecord(RECORD)], [buildRetraction(a), buildRetraction(b)]).retractions.flatMap((r) => r.variants));
const record = (change: Partial<EvidenceRecord>): EvidenceRecord => ({ ...RECORD, ...change });
/** A value that arrived where an assertion belongs and could not be read. */
const sent = (value: UnreadValue): EvidenceRecord => record({ assertion: malformed(value) });
const number = (text: string): EvidenceRecord => sent({ number: text });
const code = (system: string, value: string) => ({ system: present(system), code: present(value) });
const coded = (...codes: ReturnType<typeof code>[]): EvidenceRecord => record({ concept: present(codes) });
const observed = (value: unknown): EvidenceRecord => record({ observed: present(value as never) });
const permissions = (value: Field<readonly string[]>): EvidenceRecord => record({ author: present({ actor: present('u1'), permissions: value }) });
/** The same value with the members of every object in the opposite order. */
const turned = <T>(value: T): T =>
  (Array.isArray(value) ? value.map(turned) : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([k, v]) => [k, turned(v)])) : value) as T;

// ---------- The table

describe('P4.2b the table of records', () => {
  it.each<[string, EvidenceRecord, EvidenceRecord, Verdict]>([
    ['the same record twice', RECORD, RECORD, 'same'],
    ['CAN-01: fields in another order', RECORD, turned(RECORD), 'same'],
    ['CAN-02: another provenance', RECORD, record({ provenance: present({ acquisition: present('a1'), sourceRecordRef: absent }) }), 'same'],
    ['CAN-03: permissions in another order, one twice', RECORD, permissions(present(['p2', 'p1', 'p2'])), 'same'],
    ['CAN-04: no assertion, and null', record({ assertion: absent }), sent(null), 'different'],
    ['CAN-04: no assertion, and a text that is not one', record({ assertion: absent }), sent('affirmed'), 'different'],
    ['CAN-04: null, and a text that is not one', sent(null), sent('affirmed'), 'different'],
    ['null, and the text "null"', sent(null), sent('null'), 'different'],
    ['true, and the text "true"', sent(true), sent('true'), 'different'],
    ['CAN-05: another unrecognized field', RECORD, record({ unrecognized: [unrecognized('note', { number: '1e400' })] }), 'same'],
    ['CAN-06: another assertion', RECORD, record({ assertion: present('Denied') }), 'different'],
    ['CAN-07: permissions that are a text, and none', permissions(malformed('yes')), permissions(present([])), 'different'],
    ['CAN-07: permissions that are a text, and a list of that text', permissions(malformed('yes')), permissions(present(['yes'])), 'different'],
    ['CAN-07: permissions with a number in them, kept in their order', permissions(malformed(['p1', { number: '1' }])), permissions(malformed([{ number: '1' }, 'p1'])), 'different'],
    ['CAN-08: 1 and 1.0', number('1'), number('1.0'), 'same'],
    ['CAN-08: 1 and 1E0', number('1'), number('1E0'), 'same'],
    ['CAN-08: 1 and 2', number('1'), number('2'), 'different'],
    ['7.0 and 7.00', number('7.0'), number('7.00'), 'same'],
    ['CAN-09: 0 and -0.0', number('0'), number('-0.0'), 'same'],
    ['CAN-11: 1, and the text "1"', number('1'), sent('1'), 'different'],
    ['CAN-12: names such as toJSON and __proto__, in another order', sent({ members: Object.fromEntries([['toJSON', 'x'], ['__proto__', 'p'], ['b', '1']]) }), sent({ members: Object.fromEntries([['b', '1'], ['__proto__', 'p'], ['toJSON', 'x']]) }), 'same'],
    ['CAN-12: another value of toJSON', sent({ members: { toJSON: 'x' } }), sent({ members: { toJSON: 'y' } }), 'different'],
    ['CAN-12: another value of __proto__', sent({ members: Object.fromEntries([['__proto__', 'p']]) }), sent({ members: Object.fromEntries([['__proto__', 'q']]) }), 'different'],
    ['a structure, and the text that looks like it', sent({ members: { a: 'b' } }), sent("Tuple{a:'b'}"), 'different'],
    ['an empty list and a structure without members', sent([]), sent({ members: {} }), 'different'],
    ['an accent as one character or as two', record({ episode: present('caf\u00e9') }), record({ episode: present('cafe\u0301') }), 'different'],
    ['a space after the episode', RECORD, record({ episode: present('E1 ') }), 'different'],
    ['the episode of one in the encounter of the other', record({ episode: present('X'), encounter: absent }), record({ episode: absent, encounter: present('X') }), 'different'],
    // ---- Not sent, and sent without anything in it
    ['no episode, and an empty one', record({ episode: absent }), record({ episode: present('') }), 'different'],
    ['no permissions, and an empty list', permissions(absent), permissions(present([])), 'different'],
    ['no author, and one with nothing in it', record({ author: absent }), record({ author: present({ actor: absent, permissions: absent }) }), 'different'],
    ['no corrected record, and one with nothing in it', record({ supersedes: absent }), record({ supersedes: present({ source: absent, localId: absent, revision: absent }) }), 'different'],
    // ---- Codes, as sent (R-REC-7)
    ['two codes in another order', coded(code('cs', 'a'), code('cs', 'b')), coded(code('cs', 'b'), code('cs', 'a')), 'different'],
    ['one code, and the same code twice', coded(code('cs', 'a')), coded(code('cs', 'a'), code('cs', 'a')), 'different'],
    ['one code, and two', coded(code('cs', 'a')), coded(code('cs', 'a'), code('cs', 'b')), 'different'],
    ['a colon that moves from the system to the code', coded(code('cs:', 'a')), coded(code('cs', ':a')), 'different'],
    ['codes that changed systems', coded(code('cs', 'a'), code('ds', 'b')), coded(code('ds', 'a'), code('cs', 'b')), 'different'],
    // ---- Dates
    ['a date, and the same date with a time', observed({ date: '2026-05-01', time: null }), RECORD, 'different'],
    ['another time on the same date', RECORD, observed({ date: '2026-05-01', time: { utc: '2026-05-01T15:00:00.000Z', zone: 'America/New_York' } }), 'different'],
    ['one time in two zones', RECORD, observed({ date: '2026-05-01', time: { utc: '2026-05-01T14:00:00.000Z', zone: 'Europe/Paris' } }), 'different'],
    ['a year, and its first month', observed('2026'), observed('2026-01'), 'different'],
    ['a month, and its first day', observed('2026-05'), observed({ date: '2026-05-01', time: null }), 'different'],
    ['a date, and that text stated as unreadable', observed({ date: '2026-05-01', time: null }), record({ observed: malformed('2026-05-01') }), 'different'],
    ['no clinical date, and the entry date in its place', record({ observed: absent }), record({ observed: RECORD.recorded }), 'different'],
    // ---- Which record it is
    ['another source', RECORD, record({ key: { source: 's2', localId: 'r1' } }), 'different'],
    ['another local ID', RECORD, record({ key: { source: 's1', localId: 'r2' } }), 'different'],
    ['another revision', RECORD, record({ revision: '3' }), 'different'],
    ['a dot that moves from the local ID to the revision', record({ key: { source: 's1', localId: 'r1.' }, revision: '2' }), record({ key: { source: 's1', localId: 'r1' }, revision: '.2' }), 'different'],
  ])('%s', (_what, a, b, verdict) => {
    expect(records(a, b)).toBe(verdict);
    expect(records(b, a)).toBe(verdict);
  });

  it('one code in either spelling of a case file is one record', () => {
    const written = (concept: string): EvidenceRecord => {
      const { tree, diagnostics } = parseCases(
        `case "A"\n  program "x" version '0'\n  subject 'P1' episode 'E1' encounter 'N1'\n  snapshot 's'\n  record Tuple { source: 's1', localId: 'r1', revision: '1', recordType: '${TYPE}', subject: 'P1', concept: ${concept} }\n  retractions none\n  failures none\n  rejected none\n`,
        'x.pplcase',
      );
      expect(diagnostics.map((d) => d.message)).toEqual([]);
      return tree!.cases[0]!.records[0]!.built!;
    };
    const one = written("Tuple { system: 'cs', code: 'a' }");
    expect(kept(one, written("{ Tuple { system: 'cs', code: 'a' } }"))).toBe('same');
    expect(kept(one, written("{ Tuple { system: 'cs', code: 'a' }, Tuple { system: 'cs', code: 'a' } }"))).toBe('different');
  });
});

describe('P4.2b the table of retractions', () => {
  const retraction = (change: Partial<Retraction>): Retraction => ({ ...RETRACTION, ...change });
  it.each<[string, Retraction, Verdict]>([
    ['the same retraction twice', RETRACTION, 'same'],
    ['fields in another order', turned(RETRACTION), 'same'],
    ['permissions in another order', retraction({ author: present({ actor: present('u1'), permissions: present(['p2', 'p1']) }) }), 'same'],
    ['another ID', retraction({ id: 't2' }), 'different'],
    ['another source', retraction({ key: { source: 's2', localId: present('r1') } }), 'different'],
    ['another record of that source', retraction({ key: { source: 's1', localId: present('r2') } }), 'different'],
  ])('%s', (_what, other, verdict) => {
    expect(retractions(RETRACTION, other)).toBe(verdict);
    expect(retractions(other, RETRACTION)).toBe(verdict);
  });
});

// ---------- Every field

/** Another readable value of each shape, for the base above. `choice` takes another of its allowed values. */
const other = (shape: Shape, value: any): unknown => {
  switch (shape.is) {
    case 'text': return `${value} changed`;
    case 'texts': return [...value, 'another'];
    case 'choice': return shape.allowed.find((x) => x !== value);
    case 'codes': return value.slice(0, 1);
    case 'date': return { date: '2020-02-02', time: null };
    case 'moment': return '2020-02-02T00:00:00.000Z';
    case 'members': throw new Error('the members are changed one by one');
  }
};
/** Every field below `fields`, by its path, with each way to change only it: another value, left out, unreadable. */
function changes(shapes: { readonly [name: string]: Shape }, given: any, path = ''): [string, string, any][] {
  return Object.entries(shapes).flatMap(([name, shape]) => {
    const at = `${path}${name}`;
    const field = given[name];
    if (field.state !== 'present') throw new Error(`the base must state ${at}`);
    const put = (x: unknown) => ({ ...given, [name]: x });
    const ways: [string, string, any][] = [[at, 'left out', put(absent)], [at, 'unreadable', put(malformed({ number: '1' }))]];
    if (shape.is === 'members') return [...ways, ...changes(shape.members, field.value, `${at}.`).map(([p, how, v]): [string, string, any] => [p, how, put(present(v))])];
    if (shape.is === 'codes') {
      const [first, ...rest] = field.value;
      ways.push(...changes({ system: { is: 'text' }, code: { is: 'text' } }, first, `${at}[].`).map(([p, how, v]): [string, string, any] => [p, how, put(present([v, ...rest]))]));
    }
    return [...ways, [at, 'another value', put(present(other(shape, field.value)))]];
  });
}

describe('P4.2b every field is in the identity or is listed as outside it', () => {
  // `SHAPES` has every field that the builder takes, so a new field is in one of these lists or the test fails.
  const split = (all: [string, string, any][], verdict: (changed: any) => Verdict) => {
    const inside = new Set<string>();
    const outside = new Set<string>();
    for (const [path, , changed] of all) (verdict(changed) === 'different' ? inside : outside).add(path);
    // Every way to change a field must give the same answer.
    expect([...inside].filter((path) => outside.has(path))).toEqual([]);
    return { inside: [...inside].sort(), outside: [...outside].sort() };
  };

  it('of a record', () => {
    expect(split(changes(SHAPES.EvidenceRecord, RECORD), (changed) => records(RECORD, changed))).toEqual({
      inside: [
        'assertion', 'assertionKind', 'author', 'author.actor', 'author.permissions', 'concept', 'concept[].code', 'concept[].system', 'encounter', 'episode', 'observed',
        'recordType', 'subject', 'supersedes', 'supersedes.localId', 'supersedes.revision', 'supersedes.source',
      ],
      // When a source or Prism wrote it down, and how it got here, say nothing about the patient (R-REC-3, R-REC-6).
      outside: ['provenance', 'provenance.acquisition', 'provenance.sourceRecordRef', 'recorded', 'storedAt'],
    });
    // The rest of a record: the three names are rows of the table, and so are unrecognized fields.
    expect(Object.keys(RECORD).filter((name) => !Object.hasOwn(SHAPES.EvidenceRecord, name)).sort()).toEqual(['key', 'revision', 'unrecognized']);
    expect(records(RECORD, record({ unrecognized: [] }))).toBe('same');
  });

  it('of a retraction', () => {
    expect(split(changes(SHAPES.Retraction, RETRACTION), (changed) => retractions(RETRACTION, changed))).toEqual({
      inside: ['author', 'author.actor', 'author.permissions', 'target', 'target.localId', 'target.revision', 'target.source'],
      outside: ['provenance', 'provenance.acquisition', 'provenance.sourceRecordRef', 'storedAt'],
    });
    expect(Object.keys(RETRACTION).filter((name) => !Object.hasOwn(SHAPES.Retraction, name)).sort()).toEqual(['id', 'key', 'unrecognized']);
    expect(retractions(RETRACTION, { ...RETRACTION, unrecognized: [] })).toBe('same');
    // Without a readable local ID it is not evaluated, so it has no identity to compare.
    for (const localId of [absent, malformed({ number: '1' })]) {
      const r = resolve([buildRecord(RECORD)], [buildRetraction({ ...RETRACTION, key: { source: 's1', localId } })]);
      expect([r.retractions.length, r.unidentified.length]).toEqual([0, 1]);
    }
  });
});

// ---------- Numbers that the typed engine refuses today

describe('P4.2b numbers that the typed engine refuses today. P4.4 replaces the refusal with the verdict in each row', () => {
  it.each<[string, string, string, Verdict]>([
    // The one deliberate exception to R-ID-5 (R-REC-2): with plain JSON numbers, 64 bits made these the same.
    ['two numbers that differ past 64 bits', '12345678901234567890.1', '12345678901234567890.2', 'different'],
    ['6.99999999999999999 and 7', '6.99999999999999999', '7', 'different'],
    ['1e-400 and 0', '1e-400', '0', 'different'],
    // No exception: plain JSON numbers gave these verdicts too. The typed engine refuses them for their size.
    ['CAN-10: 1e21 and its digits', '1e21', '1000000000000000000000', 'same'],
    ['CAN-10: 1e21, and a number close to it', '1e21', '999999999999999900000', 'different'],
    ['CAN-11: 1e23, and the 64-bit number before it', '1e23', '9.999999999999997e22', 'different'],
  ])('%s', (_what, a, b) => {
    expect(() => records(number(a), number(b))).toThrow(RecordBridgeError);
  });
});

// ---------- One identity for what was stated in two ways

describe('P4.2b what was stated in two ways and is the same today', () => {
  // Found with this table. Today's identity is made from plain JSON, which does not hold whether a field was
  // stated as present or as malformed, and which leaves out members that the record model does not know. Under
  // R-ID-5 P4.4 keeps these verdicts, unless the spec lists them as an exception first.
  const concept = (value: UnreadValue): EvidenceRecord => record({ concept: malformed(value) });
  const author = (value: UnreadValue): EvidenceRecord => record({ author: malformed(value) });
  const a = { members: { system: 'cs', code: 'a' } };
  const b = { members: { system: 'cs', code: 'b' } };
  // A readable value stated as malformed. The builder takes it, and the engine then reads the value. A case file
  // may state the last three this way and not the first three (`allowed` in src/case/parse.ts).
  it.each<[string, EvidenceRecord, EvidenceRecord]>([
    ['an assertion', RECORD, sent('Affirmed')],
    ['a text field', RECORD, record({ episode: malformed('E1') })],
    ['permissions', RECORD, permissions(malformed(['p1', 'p2']))],
    ['one code', coded(code('cs', 'a')), concept(a)],
    ['two codes', coded(code('cs', 'a'), code('cs', 'b')), concept([a, b])],
    ['an author', RECORD, author({ members: { actor: 'u1', permissions: ['p1', 'p2'] } })],
  ])('a readable value stated as malformed: %s', (_what, x, y) => {
    expect(records(x, y)).toBe('same');
  });
  it.each<[string, EvidenceRecord, EvidenceRecord]>([
    ['beside a readable code', concept(a), concept({ members: { system: 'cs', code: 'a', display: 'X' } })],
    ['alone in a code', concept({ members: { foo: '1' } }), concept({ members: { foo: '2' } })],
    ['alone in an author', author({ members: { foo: '1' } }), record({ author: present({ actor: absent, permissions: absent }) })],
    ['alone in a corrected record', record({ supersedes: malformed({ members: { foo: '1' } }) }), record({ supersedes: malformed({ members: { foo: '2' } }) })],
  ])('an unknown member of a structure: %s', (_what, x, y) => {
    expect(records(x, y)).toBe('same');
  });
  it('a list of one code stated as malformed is not the code, and an unknown member inside an assertion counts', () => {
    expect(records(coded(code('cs', 'a')), concept([a]))).toBe('different');
    expect(records(sent({ members: { foo: '1' } }), sent({ members: { foo: '2' } }))).toBe('different');
  });
});
