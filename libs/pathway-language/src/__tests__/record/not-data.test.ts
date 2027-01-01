/**
 * EXPERIMENTAL, NONCLINICAL. Card P5.8b: values that are not data never reach the engine, because the record
 * builder is the only way to make what the engine takes. These tests replace the tests of how the removed JSON
 * reader refused the same values (accessors, functions, cycles, depth, sparse lists, symbols, other prototypes,
 * undefined, numbers that are not numbers, half surrogate pairs).
 */
import { absent, buildRecord, buildRejectedItem, builtKind, malformed, present, RecordBuildError, unrecognized } from '../../record/build';
import { executeFromRawRecords } from '../../execute/raw';
import { resolveRevisionHistory } from '../../s1/resolve';
import { DEMO_AUTHORITY_RULE } from '../../index';
import { CTX, PKG, rev, snap } from '../support/s6-records';
import { typedQuery } from '../support/typed-records';

const base = (): any => ({ key: { source: 's1', localId: 'r1' }, revision: '1', recordType: present('demo-model/DemoAssessment@0.1'), subject: present('P1'), supersedes: absent, episode: absent, encounter: absent, concept: absent, assertion: absent, assertionKind: absent, author: absent, provenance: absent, observed: absent, recorded: absent, storedAt: absent, unrecognized: [] });
const refused = (make: () => unknown, message: RegExp) => {
  expect(make).toThrow(RecordBuildError);
  expect(make).toThrow(message);
};

describe('the builder refuses what is not data', () => {
  const cycle: any = { members: {} };
  cycle.members.self = cycle;
  let deep: any = null;
  for (let i = 0; i < 100; i += 1) deep = [deep];
  const sparse: unknown[] = [];
  sparse[2] = 'x';

  it.each<[string, () => unknown, RegExp]>([
    ['a function as a value', () => buildRecord({ ...base(), subject: present((() => 'P1') as never) }), /subject must be text/],
    ['a function-valued toJSON', () => buildRecord({ ...base(), subject: { state: 'malformed', kind: 'text', text: 'x', toJSON: () => 'P1' } }), /has the member 'toJSON'/],
    ['a symbol as a value', () => buildRecord({ ...base(), subject: present(Symbol('s') as never) }), /subject must be text/],
    ['an undefined member', () => buildRecord({ ...base(), subject: undefined }), /must be stated as present, absent or malformed/],
    ['a cycle in a malformed value', () => buildRecord({ ...base(), subject: malformed(cycle) }), /A malformed value\.self\.self/],
    ['a cycle in an unrecognized field', () => buildRecord({ ...base(), unrecognized: [unrecognized('extra', cycle)] }), /The unrecognized field 'extra'\.self\.self/],
    ['a value nested 100 deep', () => buildRecord({ ...base(), subject: malformed(deep) }), /A malformed value\[0\]\[0\]/],
    ['a sparse list of permissions', () => buildRecord({ ...base(), author: present({ actor: present('u'), permissions: present(sparse as never) }) }), /must be a list of texts/],
    ['a sparse list of unrecognized fields', () => buildRecord({ ...base(), unrecognized: sparse }), /unrecognized must be a list/],
    ['an object of a class', () => buildRecord(Object.assign(new (class Rec {})(), base())), /A record must be an object/],
    ['a member the type does not have', () => buildRecord({ ...base(), extra: 1 }), /has the member 'extra'/],
    ['a number that is not a number', () => buildRecord({ ...base(), subject: malformed({ number: 'NaN' }) }), /is not number text/],
    ['half a surrogate pair in a name', () => buildRecord({ ...base(), unrecognized: [unrecognized('\uD800', 'x')] }), /half of a surrogate pair/],
    ['half a surrogate pair in a value', () => buildRecord({ ...base(), subject: present('P\uD800') }), /surrogate/],
  ])('%s', (_name, make, message) => refused(make, message));

  it('an accessor is read once, and what is built holds the value and no accessor', () => {
    let reads = 0;
    const flipping = Object.defineProperty(base(), 'subject', { get: () => present(++reads === 1 ? 'P1' : 'P2'), enumerable: true });
    const built = buildRecord(flipping);
    expect(reads).toBe(1);
    expect(Object.getOwnPropertyDescriptor(built, 'subject')).toMatchObject({ value: { state: 'present', value: 'P1' }, writable: false });
    expect(Object.isFrozen(built)).toBe(true);
  });
  it('a record with no key or no revision cannot be built: a source states it as a rejected item', () => {
    const { key: _key, ...noKey } = base();
    const { revision: _revision, ...noRevision } = base();
    refused(() => buildRecord(noKey as never), /key/);
    refused(() => buildRecord(noRevision as never), /revision/);
    refused(() => buildRecord({ ...base(), key: { source: 's1' } }), /localId/);
    expect(builtKind(buildRejectedItem({ id: 'ri1', appliesTo: absent, recordType: absent, subject: absent, sources: absent, reason: present('NotReadable'), unrecognized: [] }))).toBe('RejectedItem');
  });
  it('a symbol key is not kept', () => {
    expect(Object.getOwnPropertySymbols(buildRecord({ ...base(), [Symbol('s')]: 1 }))).toEqual([]);
  });
});

describe('the engine takes only what the builder made (card P5.8b)', () => {
  const record = rev('r1');
  const input = (over: object) => ({ ...CTX, revisions: [], retractions: [], snapshot: typedQuery({ snapshot: snap() } as never)['snapshot'], ...over });
  const holed: unknown[] = [];
  holed.length = 1;
  it.each<[string, object, RegExp]>([
    ['a JSON record', { revisions: [record] }, /revisions\[0\] was not made by the builder/],
    ['a copy of a built record', { revisions: [{ ...(typedQuery({ revisions: [record] } as never)['revisions'] as object[])[0] }] }, /revisions\[0\] was not made by the builder/],
    ['a hole in the list of records', { revisions: holed }, /revisions\[0\] was not made by the builder/],
    ['an accessor in the list of records', { revisions: Object.defineProperty([], 0, { get: () => record, enumerable: true }) }, /revisions\[0\] was not made by the builder/],
    ['a JSON retraction', { retractions: [{ id: 'x1', key: { source: 's1', localId: 'r1' } }] }, /retractions\[0\] was not made by the builder/],
    ['a JSON coverage statement', { snapshot: snap() }, /snapshot\.coverage\[0\] was not made by the builder/],
    ['a built record where a statement belongs', { snapshot: { id: 'snap-1', coverage: typedQuery({ revisions: [record] } as never)['revisions'], failures: [], rejectedItems: [] } }, /snapshot\.coverage\[0\] is a built EvidenceRecord, not a CoverageStatement/],
  ])('%s is a configuration error, and nothing is evaluated', (_name, over, message) => {
    expect(() => executeFromRawRecords(PKG, input(over) as never)).toThrow(message);
  });
  it('stage S1 itself refuses a value that was not built', () => {
    const s1 = (revisions: unknown[], retractions: unknown[] = []) =>
      resolveRevisionHistory({ envelope: { recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s1'] }, authorityRule: DEMO_AUTHORITY_RULE, revisions, retractions } as never);
    expect(() => s1([record])).toThrow(/revisions\[0\] is not a record made by the builder/);
    expect(() => s1([], [{}])).toThrow(/retractions\[0\] is not a retraction made by the builder/);
    expect(builtKind(record)).toBeNull();
  });
});
