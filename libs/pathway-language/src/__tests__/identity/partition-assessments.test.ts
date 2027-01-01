/**
 * EXPERIMENTAL, NONCLINICAL. What must share an identity and what must not (card P4.2, SPEC R-ID-5, T9), part P4.2c:
 * what is asked of a provider, what they answer, and the snapshot they saw. `partition.test.ts` has evidence rules
 * and questions, and `partition-records.test.ts` has records.
 *
 * The verdicts come from what the assessment loop does with two values, so no digest is written here and card P4.5,
 * which changed how they are made, left the table as it was:
 * - an answer: sent again, it is a duplicate; changed, it is refused;
 * - a request: an answer must repeat exactly what was asked;
 * - an answer's record: its local ID, one for each pair of request and response;
 * - a snapshot: content that is not what was registered under its ID is refused;
 * - a registry entry: the same snapshot listed twice is one entry or an error.
 */
import { AssessmentValidationConfigurationError, checkRegistry, contentDigestOf, descriptorDigest, RESPONSE_ENVELOPE, same, type AssessmentRequest } from '../../assessment';
import { responseRecordLocalId } from '../../assessment-record';
import {
  absent,
  buildCoverage,
  buildFailure,
  buildRecord,
  buildRejectedItem,
  buildRetraction,
  compileText,
  experimentalValidateAssessmentResponse,
  malformed,
  present,
  unrecognized,
  type CompiledPackage,
  type EvidenceRecord,
} from '../../index';
// The engine's own functions, which are no longer part of the public API (card P5.8).
import { queryNeed } from '../../need';
import { SHAPES } from '../../record/build';
import { oldForm } from '../../s1/payload';
import { changes } from '../support/changes';
import { gerd } from '../support/programs';

type Verdict = 'same' | 'different';
type Json = any;
const fail = (message: string): never => {
  throw new Error(message);
};
/** The same value with the members of every object in the opposite order. */
const turned = (value: Json): Json =>
  Array.isArray(value) ? value.map(turned) : value !== null && typeof value === 'object' ? Object.fromEntries(Object.entries(value).reverse().map(([k, v]) => [k, turned(v)])) : value;
/** Every text in a plain value, by its path, with the value in which only that text is another. */
function texts(value: Json, path = ''): [string, Json][] {
  if (typeof value === 'string') return [[path, /^[0-9a-f]{64}$/u.test(value) ? 'f'.repeat(64) : `${value}x`]];
  return Object.entries(value).flatMap(([k, v]) => texts(v, path === '' ? k : `${path}.${k}`).map(([p, changed]): [string, Json] => [p, { ...value, [k]: changed }]));
}

// ---------- One request and one answer

const pkg: CompiledPackage = (() => {
  const r = compileText(gerd(), 'x.ppl');
  return r.outcome === 'Compiled' ? r.package : fail(JSON.stringify(r.diagnostics));
})();
interface Content {
  readonly revisions: readonly unknown[];
  readonly retractions: readonly unknown[];
  readonly coverage: readonly unknown[];
  readonly failures: readonly unknown[];
  readonly rejectedItems: readonly unknown[];
}
const EMPTY: Content = { revisions: [], retractions: [], coverage: [], failures: [], rejectedItems: [] };
const run = ({ revisions, retractions, ...statements }: Content, id = 'snap-1') => ({
  subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' }, revisions, retractions, snapshot: { id, ...statements },
});
const REQUEST = ((): AssessmentRequest => {
  const { need } = queryNeed({ ...run(EMPTY), package: pkg, query: 'q.demo' } as never);
  const query = pkg.declarations.find((d) => d.id === 'q.demo') as Json;
  return need.kind === 'evidence' ? { requestId: 'req-1', needKey: need.key, descriptorDigest: descriptorDigest(query.assessment, fail), originSnapshot: 'snap-1' } : fail('the item must be open');
})();
const bindingOf = ({ needKey, descriptorDigest: question, originSnapshot }: AssessmentRequest) => ({ needKey, descriptorDigest: question, originSnapshot });
const ANSWER = { envelope: RESPONSE_ENVELOPE, requestId: 'req-1', responseId: 'resp-1', binding: bindingOf(REQUEST), answer: 'affirmed' };
const entry = (snapshotId: string, parent: string | null, accepted: readonly object[] = [], content = EMPTY) => ({ snapshotId, contentDigest: contentDigestOf(content, 'content', fail), parent, accepted });

const send = (submission: unknown, over: { requests?: unknown[]; registry?: unknown[]; actorId?: string; content?: Content } = {}): Json =>
  experimentalValidateAssessmentResponse({
    ...run(over.content ?? EMPTY),
    package: pkg,
    requests: over.requests ?? [REQUEST],
    registry: over.registry ?? [entry('snap-1', null)],
    actor: { actorId: over.actorId ?? 'u1', grants: [{ action: 'respond-assessment', subject: 'P1' }] },
    submission,
  } as never);

describe('P4.2c the table of answers', () => {
  const first = send(ANSWER);
  it('the first answer is accepted', () => expect(first.outcome).toBe('accepted'));
  /** What becomes of an answer under the same request and response ID, after `ANSWER` was accepted from u1. */
  const again = (submission: unknown, actorId = 'u1'): Verdict => {
    const r = send(submission, { actorId, registry: [entry('snap-1', null), entry('snap-2', 'snap-1', [{ requestId: 'req-1', responseId: 'resp-1', payloadDigest: first.payloadDigest }])] });
    return r.outcome === 'duplicate' ? 'same' : r.reason === 'ResponseIdCollision' ? 'different' : fail(JSON.stringify(r));
  };

  it.each<[string, Json, Verdict]>([
    ['the same answer', ANSWER, 'same'],
    ['members in another order', turned(ANSWER), 'same'],
    ['the other answer', { ...ANSWER, answer: 'denied' }, 'different'],
    ['a capital letter', { ...ANSWER, answer: 'Affirmed' }, 'different'],
    ['a space', { ...ANSWER, answer: 'affirmed ' }, 'different'],
    ['a list with the answer in it', { ...ANSWER, answer: ['affirmed'] }, 'different'],
    ['an object with the answer in it', { ...ANSWER, answer: { answer: 'affirmed' } }, 'different'],
    ['nothing', { ...ANSWER, answer: null }, 'different'],
    ['a yes', { ...ANSWER, answer: true }, 'different'],
    ['a number', { ...ANSWER, answer: 1.5 }, 'different'],
  ])('%s', (_what, other, verdict) => {
    expect(again(other)).toBe(verdict);
  });

  it('from another provider it is another answer', () => {
    expect(again(ANSWER, 'u2')).toBe('different');
  });

  it('every part of what the answer repeats is in it', () => {
    const parts = texts(ANSWER.binding);
    expect(parts.map(([path]) => path)).toEqual([
      'needKey.query.package', 'needKey.query.id', 'needKey.contractDigest.scheme', 'needKey.contractDigest.sha256', 'needKey.subject', 'needKey.episode', 'needKey.encounter',
      'descriptorDigest.scheme', 'descriptorDigest.sha256', 'originSnapshot',
    ]);
    for (const [path, binding] of parts) expect([path, again({ ...ANSWER, binding })]).toEqual([path, 'different']);
    const { encounter: _encounter, ...episodeOnly } = REQUEST.needKey as Json;
    expect(again({ ...ANSWER, binding: { ...ANSWER.binding, needKey: episodeOnly } })).toBe('different');
  });
});

describe('P4.2c the table of requests', () => {
  /** Whether an answer that repeats `b` answers the request `a`. */
  const answers = (a: AssessmentRequest, b: Json): Verdict => {
    const r = send({ ...ANSWER, binding: b }, { requests: [a], registry: [entry('snap-1', null), entry('snap-1x', 'snap-1')] });
    return r.reason === 'BindingMismatch' ? 'different' : 'same';
  };

  it('the same request, in any order of its members', () => {
    expect(answers(REQUEST, bindingOf(REQUEST))).toBe('same');
    expect(answers(REQUEST, turned(bindingOf(REQUEST)))).toBe('same');
  });
  it('every part of a request is in it', () => {
    for (const [path, other] of texts(bindingOf(REQUEST))) {
      expect([path, answers(REQUEST, other), answers({ ...REQUEST, ...other }, bindingOf(REQUEST))]).toEqual([path, 'different', 'different']);
      expect([path, answers({ ...REQUEST, ...other }, other)]).toEqual([path, 'same']);
    }
  });
});

describe('P4.2c the table of answer records', () => {
  it.each<[string, [string, string], [string, string], Verdict]>([
    ['the same pair', ['req-1', 'resp-1'], ['req-1', 'resp-1'], 'same'],
    ['another request', ['req-1', 'resp-1'], ['req-2', 'resp-1'], 'different'],
    ['another response', ['req-1', 'resp-1'], ['req-1', 'resp-2'], 'different'],
    ['the two IDs exchanged', ['a', 'b'], ['b', 'a'], 'different'],
    ['a letter that moves from one ID to the other', ['ab', 'c'], ['a', 'bc'], 'different'],
    ['a separator in an ID', ['a', 'b","c'], ['a","b', 'c'], 'different'],
    ['an accent as one character or as two', ['caf\u00e9', 'r'], ['cafe\u0301', 'r'], 'different'],
  ])('%s', (_what, a, b, verdict) => {
    expect(responseRecordLocalId(...a) === responseRecordLocalId(...b) ? 'same' : 'different').toBe(verdict);
  });
});

// ---------- Snapshots

const STATED = { appliesTo: present('snap-1'), recordType: present('T'), subject: present('P1'), sources: present(['s1', 's2']), unrecognized: [unrecognized('label', 'x')] };
const author = present({ actor: present('u1'), permissions: present(['p1', 'p2']) });
const provenance = present({ acquisition: present('a0'), sourceRecordRef: present('ref') });
const target = present({ source: present('s1'), localId: present('r1'), revision: present('1') });
const DAY = { date: '2026-05-01', time: null };
const STORED = '2026-05-03T00:00:00.000Z';
/** One of each item, with every field stated. */
const GIVEN: Json = {
  EvidenceRecord: {
    key: { source: 's1', localId: 'r1' }, revision: '2', recordType: present('T'), subject: present('P1'), supersedes: target, episode: present('E1'), encounter: present('N1'),
    concept: present([{ system: present('cs'), code: present('a') }, { system: present('cs'), code: present('b') }]), assertion: present('Affirmed'), assertionKind: present('ClinicianDocumented'),
    author, provenance, observed: present(DAY), recorded: present({ date: '2026-05-02', time: null }), storedAt: present(STORED), unrecognized: [unrecognized('label', 'x')],
  },
  Retraction: { id: 't1', key: { source: 's1', localId: present('r1') }, target, author, provenance, storedAt: present(STORED), unrecognized: [unrecognized('label', 'x')] },
  CoverageStatement: { id: 'c1', ...STATED, status: present('Complete'), attestedBy: present('u1') },
  AcquisitionFailure: { id: 'f1', ...STATED, attempt: present('1'), outcome: present('Failed'), valueSet: present('vs'), episode: present('E1'), encounter: present('N1') },
  RejectedItem: { id: 'i1', ...STATED, reason: present('unreadable') },
};
const KINDS = {
  EvidenceRecord: ['revisions', buildRecord],
  Retraction: ['retractions', buildRetraction],
  CoverageStatement: ['coverage', buildCoverage],
  AcquisitionFailure: ['failures', buildFailure],
  RejectedItem: ['rejectedItems', buildRejectedItem],
} as const;
type Kind = keyof typeof KINDS;
/** The content with one item of each kind, but with `items` in the place of the one of `kind`. */
const content = (kind?: Kind, ...items: Json[]): Content =>
  Object.fromEntries(Object.entries(KINDS).map(([k, [list, build]]) => [list, (k === kind ? items : [GIVEN[k]]).map(build as (given: Json) => unknown)])) as unknown as Content;
const record = (change: object): Json => ({ ...GIVEN.EvidenceRecord, ...change });
/** Whether `b` may be sent under the ID that `a` was registered with. */
const snapshots = (a: Content, b: Content): Verdict => {
  try {
    const r = send({ ...ANSWER, requestId: 'unknown' }, { requests: [], registry: [entry('snap-1', null, [], a)], content: b });
    return r.reason === 'UnknownRequest' ? 'same' : fail(JSON.stringify(r));
  } catch (e) {
    if (e instanceof AssessmentValidationConfigurationError && e.message.includes('content differs')) return 'different';
    throw e;
  }
};

const number = (text: string): EvidenceRecord => record({ assertion: malformed({ number: text }) });

describe('P4.2c the table of snapshots', () => {
  const second = record({ key: { source: 's1', localId: 'r9' } });
  it.each<[string, Content, Content, Verdict]>([
    ['the same content, built again', content(), content(), 'same'],
    ['members of a record in another order', content(), content('EvidenceRecord', turned(GIVEN.EvidenceRecord)), 'same'],
    ['members of a statement in another order', content(), content('CoverageStatement', turned(GIVEN.CoverageStatement)), 'same'],
    // ---- Lists are as sent
    ['two records in another order', content('EvidenceRecord', record({}), second), content('EvidenceRecord', second, record({})), 'different'],
    ['one record, and the same record twice', content(), content('EvidenceRecord', record({}), record({})), 'different'],
    ['one record, and none', content(), content('EvidenceRecord'), 'different'],
    ['nothing at all, and one statement', EMPTY, { ...EMPTY, coverage: content().coverage }, 'different'],
    ['codes in another order', content(), content('EvidenceRecord', record({ concept: present([...GIVEN.EvidenceRecord.concept.value].reverse()) })), 'different'],
    ['one code, and the same code twice', content('EvidenceRecord', record({ concept: present([{ system: present('cs'), code: present('a') }]) })), content('EvidenceRecord', record({ concept: present([1, 2].map(() => ({ system: present('cs'), code: present('a') }))) })), 'different'],
    ['permissions in another order', content(), content('EvidenceRecord', record({ author: present({ actor: present('u1'), permissions: present(['p2', 'p1']) }) })), 'different'],
    ['sources in another order', content(), content('CoverageStatement', { ...GIVEN.CoverageStatement, sources: present(['s2', 's1']) }), 'different'],
    // ---- Dates (decided 2027-01-01: each of the three is content)
    ['a year, and its first month', content('EvidenceRecord', record({ observed: present('2026') })), content('EvidenceRecord', record({ observed: present('2026-01') })), 'different'],
    ['a date, and that text stated as unreadable', content('EvidenceRecord', record({ observed: present(DAY) })), content('EvidenceRecord', record({ observed: malformed('2026-05-01') })), 'different'],
    ['a stored-at time, and that text stated as unreadable', content(), content('EvidenceRecord', record({ storedAt: malformed(STORED) })), 'different'],
    ['the observed date in the place of the recorded one', content('EvidenceRecord', record({ recorded: absent, observed: present(DAY) })), content('EvidenceRecord', record({ observed: absent, recorded: present(DAY) })), 'different'],
    ['one time in two zones', ...(['America/New_York', 'Europe/Paris'].map((zone) => content('EvidenceRecord', record({ observed: present({ date: '2026-05-01', time: { utc: '2026-05-01T14:00:00.000Z', zone } }) }))) as [Content, Content]), 'different'],
    // ---- Text
    ['an accent as one character or as two', content('EvidenceRecord', record({ episode: present('caf\u00e9') })), content('EvidenceRecord', record({ episode: present('cafe\u0301') })), 'different'],
    ['no episode, and an empty one', content('EvidenceRecord', record({ episode: absent })), content('EvidenceRecord', record({ episode: present('') })), 'different'],
    ['the episode of one in the encounter of the other', content('EvidenceRecord', record({ episode: present('X'), encounter: absent })), content('EvidenceRecord', record({ episode: absent, encounter: present('X') })), 'different'],
    // ---- Numbers
    ['7.0 and 7.00 in a statement', content('RejectedItem', { ...GIVEN.RejectedItem, reason: malformed({ number: '7.0' }) }), content('RejectedItem', { ...GIVEN.RejectedItem, reason: malformed({ number: '7.00' }) }), 'same'],
  ])('%s', (_what, a, b, verdict) => {
    expect(snapshots(a, b)).toBe(verdict);
    expect(snapshots(b, a)).toBe(verdict);
  });

  it.each<[string, EvidenceRecord, EvidenceRecord, Verdict]>([
    ['7.0 and 7.00', number('7.0'), number('7.00'), 'same'],
    ['7 and the text 7', number('7'), record({ assertion: malformed('7') }), 'different'],
    ['two numbers that differ past 64 bits', number('12345678901234567890.1'), number('12345678901234567890.2'), 'different'],
  ])('a number where a record has text: %s', (_what, a, b, verdict) => {
    expect(snapshots(content('EvidenceRecord', a), content('EvidenceRecord', b))).toBe(verdict);
  });

  it('a large number is the same in a JSON record and in the typed one (TEMPORARY (P5.8b))', () => {
    const json = { ...(oldForm(buildRecord(number('1'))) as object), assertion: 1e21 };
    const typed = record({ assertion: malformed({ number: '1000000000000000000000' }), observed: absent, recorded: absent, storedAt: absent });
    expect(snapshots({ ...EMPTY, revisions: [json] }, { ...EMPTY, revisions: [buildRecord(typed)] })).toBe('same');
  });

  it('a statement in another list is other content', () => {
    const shared = { ...STATED, id: 'x1' };
    const none = (shape: object) => Object.fromEntries(Object.keys(shape).map((name) => [name, absent]));
    const failure = buildFailure({ ...none(SHAPES.AcquisitionFailure), ...shared } as Json);
    const rejected = buildRejectedItem({ ...none(SHAPES.RejectedItem), ...shared } as Json);
    expect(snapshots({ ...EMPTY, failures: [failure] }, { ...EMPTY, rejectedItems: [rejected] })).toBe('different');
  });

  it('the ID of a snapshot is not in its content', () => {
    expect(send({ ...ANSWER, requestId: 'unknown' }, { requests: [], registry: [entry('snap-1', null), entry('snap-2', 'snap-1')] }).reason).toBe('UnknownRequest');
  });

  it.each(Object.keys(KINDS) as Kind[])('every field of a %s is in the content, its dates and provenance included', (kind) => {
    const all = changes(SHAPES[kind], GIVEN[kind]);
    expect(new Set(all.map(([path]) => path.split(/[.[]/u)[0]))).toEqual(new Set(Object.keys(SHAPES[kind])));
    for (const [path, how, changed] of all) expect([path, how, snapshots(content(), content(kind, changed))]).toEqual([path, how, 'different']);
    // The rest: the names of the item, and the fields that the record model does not know.
    expect(snapshots(content(), content(kind, { ...GIVEN[kind], unrecognized: [] }))).toBe('different');
    expect(snapshots(content(), content(kind, { ...GIVEN[kind], unrecognized: [unrecognized('label', 'y')] }))).toBe('different');
    const names = kind === 'EvidenceRecord' ? [{ revision: '3' }, { key: { source: 's2', localId: 'r1' } }, { key: { source: 's1', localId: 'r2' } }] : kind === 'Retraction' ? [{ id: 't2' }, { key: { source: 's2', localId: present('r1') } }, { key: { source: 's1', localId: present('r2') } }] : [{ id: 'x2' }];
    for (const name of names) expect([name, snapshots(content(), content(kind, { ...GIVEN[kind], ...name }))]).toEqual([name, 'different']);
  });
});

describe('P4.2c the table of registry entries', () => {
  const requests = new Map(['req-1', 'req-2'].map((requestId) => [requestId, { ...REQUEST, requestId }]));
  const accepted = (requestId: string, payloadDigest = 'a'.repeat(64)) => ({ requestId, responseId: 'resp-1', payloadDigest });
  const child = entry('snap-2', 'snap-1', [accepted('req-1'), accepted('req-2')]);
  /** The same snapshot listed twice, once as `child` and once as `other`. */
  const twice = (other: Json): Verdict => {
    try {
      checkRegistry([entry('snap-1', null), child, other] as Json, requests, fail);
      return 'same';
    } catch (e) {
      if ((e as Error).message.includes('two different entries')) return 'different';
      throw e;
    }
  };
  it.each<[string, Json, Verdict]>([
    ['the same entry', child, 'same'],
    ['members in another order', turned(child), 'same'],
    ['its answers in another order', { ...child, accepted: [...child.accepted].reverse() }, 'same'],
    ['one answer less', { ...child, accepted: [accepted('req-1')] }, 'different'],
    ['another response to the same request', { ...child, accepted: [{ ...accepted('req-1'), responseId: 'resp-2' }, accepted('req-2')] }, 'different'],
    ['another answer under the same IDs', { ...child, accepted: [accepted('req-1', 'b'.repeat(64)), accepted('req-2')] }, 'different'],
    ['another parent', { ...child, parent: 'snap-0' }, 'different'],
    ['no parent', { ...child, parent: null }, 'different'],
    ['other content', { ...child, contentDigest: { ...child.contentDigest, sha256: 'f'.repeat(64) } }, 'different'],
    ['content under another scheme', { ...child, contentDigest: { ...child.contentDigest, scheme: 'another/0' } }, 'different'],
  ])('%s', (_what, other, verdict) => {
    expect(twice(other)).toBe(verdict);
  });
});

it('P4.6 a member that is not there is the same only as another that is not', () => {
  expect([same(undefined, undefined), same(undefined, null), same({ a: '1' }, undefined), same({ a: '1', b: [] }, { b: [], a: '1' }), same({ a: 1 }, { a: '1' })]).toEqual([true, false, false, true, false]);
});
