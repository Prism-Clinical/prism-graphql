/**
 * EXPERIMENTAL, NONCLINICAL. Provider-assessment response validation (provider-assessment-loop B4).
 *
 * Expected outcomes come from the accepted contracts, not from validator output:
 * - B2a §3 (15-step order, structure rules, reasons, ledger rules), §§4–7 (examples 1–21);
 * - B2b §3/§4/§7 (records, coverage statements, registry and its consistency rules) and the digest
 *   values B2a/B2b quote (descriptor, contract, snapshot content);
 * - payload digests are recomputed with an independent sorted-key serializer (equal to RFC 8785 for
 *   these ASCII-only values).
 * Validation only: no conversion (B5) or snapshot construction (B6) is exercised. *
 * The two programs are compiled from text since P5.7 (`try/gerd/synthetic.ppl` and its UTI twin), and each
 * program change is a change to that text. No test was dropped.
 */
import { createHash } from 'node:crypto';
import { boundAcceptance } from '../assessment';
import {
  absent,
  AssessmentValidationConfigurationError,
  buildCoverage,
  compileText,
  compileTextPreview,
  present,
  experimentalValidateAssessmentResponse as validate,
  QueryNeedConfigurationError,
  type AssessmentValidationInput,
  type AssessmentValidationResult,
  type CompiledPackage,
} from '../index';
import { gerd, uti } from './support/programs';
import { needTyped, withTypedContent } from './support/typed-records';

type P = 'G' | 'H';
const source = (p: P): string => (p === 'G' ? gerd() : uti());

// ---------- independent expected values

/** Sorted-key JSON: RFC 8785 for ASCII strings and integers, which is all these fixtures use. */
const sorted = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(sorted).join(',')}]` : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${sorted((v as Record<string, unknown>)[k])}`).join(',')}}` : JSON.stringify(v);
const sha = (v: unknown) => createHash('sha256').update(sorted(v), 'utf8').digest('hex');

const SPEC = {
  G: {
    package: 'trial.gerd.synthetic-assessment',
    contract: 'ee72a384c6fa23226bcab47d910d0ec7d2e9f6c6c24d7dd77547d3ec1609079b', // B2b-P1, in scheme /1 since P4.3
    descriptor: '7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07', // B2a-P1
    requestId: 'req-g-1',
    responseId: 'resp-g-1',
    localId: '983e0a0dc628214a8d2e8505ec88a4ef515e7947dd49d925e92c34a951066328', // B2b §3
    storyAnswer: 'affirmed' as const,
    storyAssertion: 'Affirmed' as const,
  },
  H: {
    package: 'trial.uti.synthetic-symptom-absence',
    contract: '2707fd933b80c5327137b330d867b64b90c9d1359f9898e8ac6df12684e0c289',
    descriptor: '407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1',
    requestId: 'req-h-1',
    responseId: 'resp-h-1',
    localId: '253d4ccde0f92f2b9be8185bfe2dac7174e01e9128865e68ab876ea5242d3ba7',
    storyAnswer: 'denied' as const,
    storyAssertion: 'Denied' as const,
  },
};
const N_DIGEST = '5e4913a508d209a2e159343682e0d8fa92461b2d99ff6bd30cc6d066c06c5e7d'; // B2b §7
const G_SNAP2_DIGEST = '918849ab3de2e5f0a6d9857883eee0002f468eac0b89020c62c36e40474e8089'; // B2b §7

// ---------- fixtures (B2a §§1–2, B2b §§3–4)

const T = 'demo-model/DemoAssessment@0.1';
const ACTOR = 'synthetic-provider-1';
const chart = (snap: string, status = 'Complete') => ({ id: `cov-chart-${snap}`, appliesTo: { snapshot: snap }, recordType: T, subject: 'P1', sources: ['s1', 's2'], status, attestedBy: 'demo-adapter@1' });
const harness = (snap: string) => ({ id: `cov-resp-${snap}`, appliesTo: { snapshot: snap }, recordType: T, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' });
const snapshot = (id: string) => ({ id, coverage: [chart(id), harness(id)], failures: [] as unknown[], rejectedItems: [] as unknown[] });
const responseRecord = (p: P, assertion: string) => ({
  key: { source: 's-assess', localId: SPEC[p].localId },
  revision: '1',
  recordType: T,
  subject: 'P1',
  episode: 'E1',
  encounter: 'N1',
  concept: { system: 'demo-cs', code: 'item-x' },
  assertion,
  assertionKind: 'ClinicianDocumented',
  author: { actor: ACTOR, permissions: [] },
  provenance: { acquisition: SPEC[p].requestId, sourceRecordRef: SPEC[p].responseId },
});
const chartRecord = (localId: string, assertion: string) => ({ ...responseRecord('G', assertion), key: { source: 's1', localId }, assertionKind: 'ClinicianDocumented', author: { actor: 'u1', permissions: [] }, provenance: { acquisition: 'a0', sourceRecordRef: `s1:${localId}:1` } });

type Snap = ReturnType<typeof snapshot>;
const contentDigest = (revisions: unknown[], snap: Snap, retractions: unknown[] = []) => ({
  scheme: 'ppl-snapshot-content/0',
  sha256: sha({ scheme: 'ppl-snapshot-content/0', revisions, retractions, coverage: snap.coverage, failures: snap.failures, rejectedItems: snap.rejectedItems }),
});
const rootEntry = (revisions: unknown[] = [], snap = snapshot('snap-1')) => ({ snapshotId: snap.id, contentDigest: contentDigest(revisions, snap), parent: null as string | null, accepted: [] as unknown[] });

const needKey = (p: P) => ({
  query: { package: SPEC[p].package, id: 'q.demo' },
  contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: SPEC[p].contract },
  subject: 'P1',
  episode: 'E1',
  encounter: 'N1',
});
const binding = (p: P) => ({ needKey: needKey(p), descriptorDigest: { scheme: 'ppl-assessment-descriptor-digest/0', sha256: SPEC[p].descriptor }, originSnapshot: 'snap-1' });
const request = (p: P) => ({ requestId: SPEC[p].requestId, ...binding(p) });
const envelope = (p: P, answer: unknown = SPEC[p].storyAnswer, responseId = SPEC[p].responseId) => ({
  envelope: 'ppl-assessment-response/0',
  requestId: SPEC[p].requestId,
  responseId,
  binding: binding(p),
  answer,
});
/** B2a-P5, recomputed independently: the envelope tag excluded, the trusted actor included. */
const payloadDigest = (e: ReturnType<typeof envelope>, actorId = ACTOR) => sha({ requestId: e.requestId, responseId: e.responseId, binding: e.binding, answer: e.answer, actorId });
const actor = (subject = 'P1', action = 'respond-assessment') => ({ actorId: ACTOR, grants: [{ action, subject }] });

const packages = new Map<string, CompiledPackage>();
function compiled(src: string): CompiledPackage {
  const r = compileText(src, 'x.ppl');
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
/** One package object per program, so ownership tests can tell objects apart. */
const pkgOf = (p: P) => packages.get(p) ?? (packages.set(p, compiled(source(p))), packages.get(p)!);

type Over = Partial<Record<keyof AssessmentValidationInput | 'query', unknown>>;
/** Base: A2's N at snap-1, both programs' requests issued at snap-1, empty ledger, actor granted P1 (B2a §7). */
function input(p: P, over: Over = {}): AssessmentValidationInput {
  return {
    package: pkgOf(p),
    subject: 'P1',
    contextEpisode: { known: 'E1' },
    contextEncounter: { known: 'N1' },
    revisions: [],
    retractions: [],
    snapshot: snapshot('snap-1'),
    requests: [request('G'), request('H')],
    registry: [rootEntry()],
    actor: actor(),
    submission: envelope(p),
    ...over,
  } as AssessmentValidationInput;
}
/** P5.7a: the content goes in as typed records and statements. */
const run = (p: P, over: Over = {}) => validate(withTypedContent(input(p, over)));
const rejected = (reason: string) => expect.objectContaining({ outcome: 'rejected', reason });
const configError = (p: P, over: Over, message?: RegExp) => {
  expect(() => run(p, over)).toThrow(AssessmentValidationConfigurationError);
  if (message) expect(() => run(p, over)).toThrow(message);
};

/** snap-2 after the story answer, as B6 would register it (B2b §§6–7). */
function afterAnswer(p: P) {
  const snap2 = snapshot('snap-2');
  const revisions = [responseRecord(p, SPEC[p].storyAssertion)];
  const entry = { snapshotId: 'snap-2', contentDigest: contentDigest(revisions, snap2), parent: 'snap-1', accepted: [{ requestId: SPEC[p].requestId, responseId: SPEC[p].responseId, payloadDigest: payloadDigest(envelope(p)) }] };
  return { snapshot: snap2, revisions, registry: [rootEntry(), entry], entry };
}

const PROGRAMS: P[] = ['G', 'H'];

describe('fixtures reproduce the contract values', () => {
  it('N and G snap-2 content digests equal B2b §7; H snap-2 matches its quoted prefix and suffix', () => {
    expect(rootEntry().contentDigest.sha256).toBe(N_DIGEST);
    expect(afterAnswer('G').entry.contentDigest.sha256).toBe(G_SNAP2_DIGEST);
    const h = afterAnswer('H').entry.contentDigest.sha256;
    expect(h.startsWith('414424b8') && h.endsWith('115b9c4')).toBe(true);
  });
  it.each(PROGRAMS)('%s: the Need at N is an evidence Need with exactly the request key (B2b W0)', (p) => {
    const { requests, registry, actor: _a, submission, ...need } = input(p);
    void requests, registry, _a, submission;
    expect(needTyped(need.package, 'q.demo', need).need).toEqual({ kind: 'evidence', key: needKey(p), causes: ['Missing'] });
  });
});

describe('accepted (B2a example 1; acceptance part of PA-002/003)', () => {
  it.each([
    ['G', 'affirmed', 'Affirmed'],
    ['G', 'denied', 'Denied'],
    ['H', 'affirmed', 'Affirmed'],
    ['H', 'denied', 'Denied'],
  ] as const)('%s %s → accepted, reportedAssertion %s; a reported assertion only, never a Finding', (p, answer, assertion) => {
    const e = envelope(p, answer);
    const r = run(p, { submission: e });
    expect(r).toStrictEqual({
      experimental: 'nonclinical-assessment-response-validation-v0',
      outcome: 'accepted',
      requestId: SPEC[p].requestId,
      responseId: SPEC[p].responseId,
      needKey: needKey(p),
      descriptorDigest: binding(p).descriptorDigest,
      originSnapshot: 'snap-1',
      actorId: ACTOR,
      answer,
      reportedAssertion: assertion,
      payloadDigest: payloadDigest(e),
    });
  });
  it('member order and whitespace of the submission do not change the payload digest', () => {
    const e = envelope('G');
    const reordered = JSON.parse(JSON.stringify({ answer: e.answer, binding: { originSnapshot: 'snap-1', descriptorDigest: e.binding.descriptorDigest, needKey: e.binding.needKey }, responseId: e.responseId, requestId: e.requestId, envelope: e.envelope }));
    expect((run('G', { submission: reordered }) as { payloadDigest: string }).payloadDigest).toBe(payloadDigest(e));
  });
  it('acceptance does not depend on later resolution: snap-1 chart coverage Incomplete still accepts (example 16, PA-005)', () => {
    const snap = { ...snapshot('snap-1'), coverage: [chart('snap-1', 'Incomplete'), harness('snap-1')] };
    expect(run('G', { snapshot: snap, registry: [rootEntry([], snap)] })).toMatchObject({ outcome: 'accepted' });
  });
  it('an existing contradicting chart record does not prevent acceptance (W5 pre-answer state, PA-008 acceptance part)', () => {
    const revisions = [chartRecord('r1', 'Affirmed')];
    const snap = { ...snapshot('snap-1'), coverage: [chart('snap-1', 'Incomplete'), harness('snap-1')] };
    expect(run('G', { revisions, snapshot: snap, registry: [rootEntry(revisions, snap)], submission: envelope('G', 'denied') })).toMatchObject({ outcome: 'accepted', reportedAssertion: 'Denied' });
  });
});

describe('request and binding (steps 3, 6, 7; PA-009/010/012)', () => {
  it.each(PROGRAMS)('%s: unknown request → UnknownRequest', (p) => {
    expect(run(p, { submission: { ...envelope(p), requestId: 'req-x' } })).toEqual(rejected('UnknownRequest'));
    expect(run(p, { requests: [], submission: envelope(p) })).toEqual(rejected('UnknownRequest'));
  });
  const edit = (p: P, f: (b: ReturnType<typeof binding>) => void) => {
    const e = envelope(p);
    f(e.binding);
    return e;
  };
  it.each(PROGRAMS)('%s: each wrong component is named, in fixed order', (p) => {
    const cases: [(b: ReturnType<typeof binding>) => void, string[]][] = [
      [(b) => (b.needKey.subject = 'P2'), ['subject']], // PA-009
      [(b) => (b.needKey.episode = 'E2'), ['episode']], // PA-010
      [(b) => (b.needKey.encounter = 'N2'), ['encounter']], // PA-010
      [(b) => (b.needKey.subject = ''), ['subject']], // empty is a mismatch, not malformed (B2a O4 as written)
      [(b) => (b.needKey.query.id = 'q.other'), ['query']],
      [(b) => (b.needKey.query.package = 'trial.other'), ['query']],
      [(b) => (b.needKey.contractDigest.sha256 = '0'.repeat(64)), ['contractDigest']],
      [(b) => (b.needKey.contractDigest.scheme = 'other'), ['contractDigest']],
      [(b) => (b.descriptorDigest.sha256 = '0'.repeat(64)), ['descriptorDigest']],
      [(b) => (b.originSnapshot = 'snap-2'), ['originSnapshot']],
      [
        (b) => {
          b.originSnapshot = 'snap-0';
          b.needKey.encounter = 'N2';
          b.needKey.subject = 'P2';
        },
        ['subject', 'encounter', 'originSnapshot'],
      ],
    ];
    for (const [f, components] of cases) expect(run(p, { submission: edit(p, f) })).toEqual(expect.objectContaining({ outcome: 'rejected', reason: 'BindingMismatch', components }));
  });
  it.each([
    ['G', 'H'],
    ['H', 'G'],
  ] as const)('PA-012: %s request ID with the %s binding → BindingMismatch[query, contractDigest, descriptorDigest]', (own, other) => {
    const e = { ...envelope(own), binding: binding(other) };
    expect(run(own, { submission: e })).toEqual(expect.objectContaining({ reason: 'BindingMismatch', components: ['query', 'contractDigest', 'descriptorDigest'] }));
  });
  it.each([
    ['G', 'H'],
    ['H', 'G'],
  ] as const)('a correctly bound %s response validated against the current %s package → WrongPackage', (asked, current) => {
    expect(validate(withTypedContent({ ...input(asked), package: pkgOf(current) }))).toEqual(rejected('WrongPackage'));
  });
});

describe('program changes after issue (steps 8–10; PA-014)', () => {
  const variant = (p: P, f: (text: string) => string) => {
    const changed = f(source(p));
    if (changed === source(p)) throw new Error('the change did not change the program');
    return compiled(changed);
  };
  /** The program with its evidence statement replaced by `to`. */
  const withoutEvidence = (text: string, to: string) => `${text.slice(0, text.indexOf('evidence "q.demo"'))}${to}${text.slice(text.indexOf('define "p.demo"'))}`;
  const changes: [string, (text: string) => string][] = [
    // Dependents updated so the program still compiles (B2a review O3).
    ['removed', (text) => withoutEvidence(text, '').replace('define "p.demo": "q.demo".value', 'define "p.demo": true')],
    ['renamed', (text) => text.replaceAll('"q.demo"', '"q.demo2"')],
    ['re-kinded to a Predicate', (text) => withoutEvidence(text, 'define "q.demo": true\n\n').replace('define "p.demo": "q.demo".value', 'define "p.demo": "q.demo"')],
  ];
  it.each(PROGRAMS.flatMap((p) => changes.map(([name, f]) => [p, name, f] as const)))('%s, query %s → QueryNotInProgram (example 17)', (p, _name, f) => {
    expect(run(p, { package: variant(p, f) })).toEqual(rejected('QueryNotInProgram'));
  });
  it.each(PROGRAMS)('%s: criteria swapped → StaleContract (PA-014c, example 5)', (p) => {
    const pkg = variant(p, (text) => text.replace(/(established|refuted) when assertion = '(Affirmed|Denied)'/gu, (_, clause, value) => `${clause} when assertion = '${value === 'Affirmed' ? 'Denied' : 'Affirmed'}'`));
    expect(run(p, { package: pkg })).toEqual(rejected('StaleContract'));
  });
  it.each(PROGRAMS)('%s: a source added → StaleContract', (p) => {
    const pkg = variant(p, (text) => text.replace("'s-assess'", "'s-assess', 's3'"));
    expect(run(p, { package: pkg })).toEqual(rejected('StaleContract'));
  });
  it.each(PROGRAMS)('%s: prompt-only edit → StaleDescriptor while the Need key is unchanged (PA-014q, example 6)', (p) => {
    const pkg = variant(p, (text) => text.replace(/(ask clinician '[^']*)'/u, "$1 '"));
    const { requests, registry, actor: _a, submission, ...need } = input(p, { package: pkg });
    void requests, registry, _a, submission;
    expect(needTyped(need.package, 'q.demo', need).need).toMatchObject({ kind: 'evidence', key: needKey(p) });
    expect(run(p, { package: pkg })).toEqual(rejected('StaleDescriptor'));
  });
  it.each(PROGRAMS)('%s: descriptor removed → StaleDescriptor (example 18)', (p) => {
    const pkg = variant(p, (text) => text.replace(/ {2}ask clinician '[^']*'\n {4}answers 'Affirmed', 'Denied'\n/u, ''));
    expect(run(p, { package: pkg })).toEqual(rejected('StaleDescriptor'));
  });
});

describe('currency (steps 11–12; PA-020/021)', () => {
  it.each(PROGRAMS)('%s: current input snap-2, ledger empty → StaleSnapshot (example 13)', (p) => {
    const snap2 = snapshot('snap-2');
    const registry = [rootEntry(), { snapshotId: 'snap-2', contentDigest: contentDigest([], snap2), parent: 'snap-1', accepted: [] }];
    expect(run(p, { snapshot: snap2, registry })).toEqual(rejected('StaleSnapshot'));
  });
  it.each(PROGRAMS)('%s: query already Known at snap-1 → NoCurrentNeed{none}', (p) => {
    const revisions = [chartRecord('r1', 'Affirmed')];
    expect(run(p, { revisions, registry: [rootEntry(revisions)] })).toEqual(expect.objectContaining({ reason: 'NoCurrentNeed', current: { kind: 'none' } }));
  });
  it.each(PROGRAMS)('%s: unknown context → NoCurrentNeed{deferred}, in episode-then-encounter order (example 14, PA-021)', (p) => {
    const unknown = { unknown: ['Missing'] };
    expect(run(p, { contextEncounter: unknown })).toEqual(expect.objectContaining({ reason: 'NoCurrentNeed', current: { kind: 'deferred', unresolvedBindings: ['encounter'] } }));
    expect(run(p, { contextEpisode: unknown })).toEqual(expect.objectContaining({ current: { kind: 'deferred', unresolvedBindings: ['episode'] } }));
    expect(run(p, { contextEpisode: unknown, contextEncounter: unknown })).toEqual(expect.objectContaining({ current: { kind: 'deferred', unresolvedBindings: ['episode', 'encounter'] } }));
  });
  it.each(PROGRAMS)('%s: current context differs from the request → NoCurrentNeed{evidence, differs}', (p) => {
    expect(run(p, { subject: 'P2' })).toEqual(expect.objectContaining({ reason: 'NoCurrentNeed', current: { kind: 'evidence', differs: ['subject'] } }));
    expect(run(p, { contextEpisode: { known: 'E2' }, contextEncounter: { known: 'N2' } })).toEqual(expect.objectContaining({ current: { kind: 'evidence', differs: ['episode', 'encounter'] } }));
  });
});

describe('authority (step 13; PA-017)', () => {
  it.each(PROGRAMS)('%s: no grant for the request subject → Unauthorized', (p) => {
    expect(run(p, { actor: actor('P2') })).toEqual(rejected('Unauthorized'));
    expect(run(p, { actor: actor('P1', 'respond-other') })).toEqual(rejected('Unauthorized'));
    expect(run(p, { actor: { actorId: ACTOR, grants: [] } })).toEqual(rejected('Unauthorized'));
  });
  it.each(PROGRAMS)('%s: self-declared authority in the response is malformed and never authorizes', (p) => {
    for (const extra of [{ role: 'provider' }, { actorId: ACTOR }, { grants: [{ action: 'respond-assessment', subject: 'P1' }] }]) {
      expect(run(p, { actor: actor('P2'), submission: { ...envelope(p), ...extra } })).toEqual(expect.objectContaining({ outcome: 'malformed', problem: 'UnexpectedMember', path: `/${Object.keys(extra)[0]}` }));
    }
  });
  it('a ClinicianDocumented record in the chart grants nothing', () => {
    const revisions = [{ ...chartRecord('r1', 'Affirmed'), concept: { system: 'demo-cs', code: 'other' } }];
    expect(run('G', { revisions, registry: [rootEntry(revisions)], actor: actor('P2') })).toEqual(rejected('Unauthorized'));
  });
});

describe('answer (step 14; PA-015)', () => {
  it.each(PROGRAMS)('%s: anything but the exact tokens → AnswerNotInDescriptor', (p) => {
    for (const answer of [true, false, 1, 0, 'yes', 'Affirmed', 'AssertionValue.Affirmed', ' affirmed', 'AFFIRMED', 'Denied', null, {}, [], ['affirmed'], { affirmed: true }, '__proto__', 'toString', 'hasOwnProperty', ''])
      expect(run(p, { submission: envelope(p, answer) })).toEqual(rejected('AnswerNotInDescriptor'));
  });
});

describe('structure (step 2; PA-016)', () => {
  const malformed = (path: string, problem: string) => ({ experimental: 'nonclinical-assessment-response-validation-v0', outcome: 'malformed', path, problem });
  const withMember = (path: string[], value: unknown) => {
    const e = envelope('G') as Record<string, unknown>;
    let o = e;
    for (const k of path.slice(0, -1)) o = o[k] as Record<string, unknown>;
    o[path[path.length - 1]!] = value;
    return e;
  };
  const without = (path: string[]) => {
    const e = envelope('G') as Record<string, unknown>;
    let o = e;
    for (const k of path.slice(0, -1)) o = o[k] as Record<string, unknown>;
    delete o[path[path.length - 1]!];
    return e;
  };
  const cycle: Record<string, unknown> = { ...envelope('G') };
  cycle.answer = { self: cycle };
  let deep: unknown = 'affirmed';
  for (let i = 0; i < 40; i++) deep = [deep];
  const accessor = { ...envelope('G') };
  Object.defineProperty(accessor, 'answer', { get: () => 'affirmed', enumerable: true });
  const hidden = { ...envelope('G') };
  Object.defineProperty(hidden, 'answer', { value: 'affirmed', enumerable: false });
  const symbolKey = { ...envelope('G'), [Symbol('role')]: 'provider' };
  const throwing = new Proxy(envelope('G'), { ownKeys: () => { throw new Error('trap'); } });
  class Envelope {}
  const sparseTrailing = ['a', , ] as unknown[]; // eslint-disable-line no-sparse-arrays
  const cases: [string, unknown, ReturnType<typeof malformed>][] = [
    ['null', null, malformed('', 'NotObject')],
    ['array', [], malformed('', 'NotObject')],
    ['string', 'affirmed', malformed('', 'NotObject')],
    ['undefined', undefined, malformed('', 'NotPlainData')],
    ['missing answer (example 8)', without(['answer']), malformed('/answer', 'MissingMember')],
    ['missing binding', without(['binding']), malformed('/binding', 'MissingMember')],
    ['missing originSnapshot', without(['binding', 'originSnapshot']), malformed('/binding/originSnapshot', 'MissingMember')],
    ['extra role (example 8)', { ...envelope('G'), role: 'provider' }, malformed('/role', 'UnexpectedMember')],
    ['extra Finding', { ...envelope('G'), finding: true }, malformed('/finding', 'UnexpectedMember')],
    ['extra binding member', withMember(['binding', 'coverage'], 'Complete'), malformed('/binding/coverage', 'UnexpectedMember')],
    ['extra needKey member', withMember(['binding', 'needKey', 'time'], 1), malformed('/binding/needKey/time', 'UnexpectedMember')],
    ['extra query member', withMember(['binding', 'needKey', 'query', 'version'], '1'), malformed('/binding/needKey/query/version', 'UnexpectedMember')],
    ['extra digest member', withMember(['binding', 'descriptorDigest', 'note'], 'x'), malformed('/binding/descriptorDigest/note', 'UnexpectedMember')],
    ['wrong envelope', { ...envelope('G'), envelope: 'ppl-assessment-response/1' }, malformed('/envelope', 'WrongEnvelope')],
    ['empty requestId', { ...envelope('G'), requestId: '' }, malformed('/requestId', 'NotNonEmptyString')],
    ['numeric responseId', { ...envelope('G'), responseId: 7 }, malformed('/responseId', 'NotNonEmptyString')],
    ['empty originSnapshot', withMember(['binding', 'originSnapshot'], ''), malformed('/binding/originSnapshot', 'NotNonEmptyString')],
    ['unknown episode binding (example 8)', withMember(['binding', 'needKey', 'episode'], { unknown: ['Missing'] }), malformed('/binding/needKey/episode', 'NotString')],
    ['numeric query id', withMember(['binding', 'needKey', 'query', 'id'], 1), malformed('/binding/needKey/query/id', 'NotString')],
    ['query not an object', withMember(['binding', 'needKey', 'query'], 'q.demo'), malformed('/binding/needKey/query', 'NotObject')],
    ['upper-case digest', withMember(['binding', 'descriptorDigest', 'sha256'], SPEC.G.descriptor.toUpperCase()), malformed('/binding/descriptorDigest/sha256', 'NotDigest')],
    ['short digest', withMember(['binding', 'needKey', 'contractDigest', 'sha256'], 'abc'), malformed('/binding/needKey/contractDigest/sha256', 'NotDigest')],
    ['lone surrogate', { ...envelope('G'), responseId: 'resp-\ud800' }, malformed('/responseId', 'NotPlainData')],
    ['function answer', { ...envelope('G'), answer: () => 'affirmed' }, malformed('/answer', 'NotPlainData')],
    ['non-finite answer', { ...envelope('G'), answer: Number.NaN }, malformed('/answer', 'NotPlainData')],
    ['undefined member', { ...envelope('G'), answer: undefined }, malformed('/answer', 'NotPlainData')],
    ['accessor', accessor, malformed('/answer', 'NotPlainData')],
    ['non-enumerable member', hidden, malformed('/answer', 'NotPlainData')],
    ['symbol key', symbolKey, malformed('', 'NotPlainData')],
    ['cycle', cycle, malformed('/answer/self', 'NotPlainData')],
    // The same container jsonValueProblem rejects: the first one with more than MAX_JSON_DEPTH (32) ancestors.
    ['too deep', { ...envelope('G'), answer: deep }, malformed('/answer' + '/0'.repeat(32), 'NotPlainData')],
    ['class instance', Object.assign(new Envelope(), envelope('G')), malformed('', 'NotPlainData')],
    ['throwing proxy', throwing, malformed('', 'NotPlainData')],
    ['trailing hole', { ...envelope('G'), answer: sparseTrailing }, malformed('/answer', 'NotPlainData')],
  ];
  it.each(cases)('%s → malformed', (_n, submission, expected) => {
    expect(run('G', { submission })).toStrictEqual(expected);
  });
  it('structure is checked before the request lookup and before authority (steps 2 → 3, 13)', () => {
    expect(run('G', { submission: { ...envelope('G'), requestId: 'req-x', role: 'provider' }, actor: actor('P2') })).toMatchObject({ outcome: 'malformed' });
  });
});

describe('replay and one answer per request (steps 4–5; PA-018/019)', () => {
  it.each(PROGRAMS)('%s: identical resubmission after snap-2 exists → duplicate, not StaleSnapshot (example 10, W7)', (p) => {
    const a = afterAnswer(p);
    const over = { snapshot: a.snapshot, revisions: a.revisions, registry: a.registry };
    expect(run(p, over)).toStrictEqual({ experimental: 'nonclinical-assessment-response-validation-v0', outcome: 'duplicate', requestId: SPEC[p].requestId, responseId: SPEC[p].responseId });
    // Replay precedes currency even with a revoked grant.
    expect(run(p, { ...over, actor: { actorId: ACTOR, grants: [] } })).toMatchObject({ outcome: 'duplicate' });
    // Also from snap-1, while snap-2 is registered.
    expect(run(p, { registry: a.registry })).toMatchObject({ outcome: 'duplicate' });
  });
  it.each(PROGRAMS)('%s: same identity, other answer or other trusted actor → ResponseIdCollision (example 11)', (p) => {
    const a = afterAnswer(p);
    const over = { snapshot: a.snapshot, revisions: a.revisions, registry: a.registry };
    const other = SPEC[p].storyAnswer === 'affirmed' ? 'denied' : 'affirmed';
    expect(run(p, { ...over, submission: envelope(p, other) })).toEqual(rejected('ResponseIdCollision'));
    expect(run(p, { ...over, actor: { ...actor(), actorId: 'synthetic-provider-2' } })).toEqual(rejected('ResponseIdCollision'));
  });
  it.each(PROGRAMS)('%s: another responseId for an answered request → RequestAlreadyAnswered (example 12)', (p) => {
    const a = afterAnswer(p);
    expect(run(p, { snapshot: a.snapshot, revisions: a.revisions, registry: a.registry, submission: envelope(p, SPEC[p].storyAnswer, 'resp-2') })).toEqual(rejected('RequestAlreadyAnswered'));
  });
  it('identical duplicate registry entries are one entry (example 20)', () => {
    const a = afterAnswer('G');
    expect(run('G', { snapshot: a.snapshot, revisions: a.revisions, registry: [...a.registry, { ...a.entry, accepted: [...a.entry.accepted] }] })).toMatchObject({ outcome: 'duplicate' });
  });
  it('registry entry order never matters', () => {
    const a = afterAnswer('G');
    expect(run('G', { snapshot: a.snapshot, revisions: a.revisions, registry: [...a.registry].reverse() })).toMatchObject({ outcome: 'duplicate' });
  });
});

describe('configuration errors (step 1 and query-dependent operations)', () => {
  const a = () => afterAnswer('G');
  const triple = (requestId: string, responseId: string, digest = 'a'.repeat(64)) => ({ requestId, responseId, payloadDigest: digest });
  it.each<[string, () => Over, RegExp]>([
    ['preview package (PA-022)', () => ({ package: (compileTextPreview(source('G'), 'x.ppl') as { package: unknown }).package }), /preview/],
    ['copied package', () => ({ package: { ...pkgOf('G') } }), /CompiledPackage/],
    ['extra input field', () => ({ query: 'q.demo' }), /unexpected input field query/],
    ['duplicate request IDs', () => ({ requests: [request('G'), request('G')] }), /duplicate requestId/],
    ['malformed request record', () => ({ requests: [{ ...request('G'), role: 'x' }] }), /requests\/0\/role: UnexpectedMember/],
    ['request origin not registered', () => ({ requests: [{ ...request('G'), originSnapshot: 'snap-0' }] }), /origin snapshot "snap-0"/],
    ['current snapshot not registered', () => ({ snapshot: { ...snapshot('snap-1'), id: 'snap-9' } }), /snapshot "snap-9" is not registered/],
    ['changed content under a registered ID (example 19)', () => ({ revisions: [chartRecord('r1', 'Affirmed'), chartRecord('r2', 'Denied')] }), /content differs/],
    ['-0 in snapshot content', () => ({ revisions: [{ ...chartRecord('r1', 'Affirmed'), extra: -0 }] }), /-0/],
    ['sparse revisions', () => ({ revisions: new Array(1) }), /revisions: NotPlainData/],
    ['same ID, different parent', () => ({ registry: [...a().registry, { ...a().entry, parent: null }] }), /two different entries/],
    ['same ID, different acceptances', () => ({ registry: [...a().registry, { ...a().entry, accepted: [] }] }), /two different entries/],
    ['acceptance introduced twice', () => {
      const x = a();
      return { registry: [...x.registry, { snapshotId: 'snap-3', contentDigest: x.entry.contentDigest, parent: 'snap-2', accepted: x.entry.accepted }] };
    }, /more than one snapshot/],
    ['acceptance twice in one list', () => ({ registry: [rootEntry(), { ...a().entry, accepted: [a().entry.accepted[0], a().entry.accepted[0]] }] }), /listed twice/],
    ['same identity, two payload digests (example 21)', () => ({ registry: [rootEntry(), { ...a().entry, accepted: [a().entry.accepted[0], triple('req-g-1', 'resp-g-1')] }] }), /listed twice/],
    ['two responses for one request (example 21)', () => ({ registry: [rootEntry(), { ...a().entry, accepted: [a().entry.accepted[0], triple('req-g-1', 'resp-g-2')] }] }), /two accepted responses/],
    ['acceptance of an unknown request', () => ({ registry: [rootEntry(), { ...a().entry, accepted: [triple('req-x', 'r')] }] }), /not in the request set/],
    ['acceptance in the root', () => ({ registry: [{ ...rootEntry(), accepted: [triple('req-g-1', 'resp-g-1')] }] }), /origin snapshot/],
    ['structured payload digest (not the approved bare hash)', () => ({ registry: [rootEntry(), { ...a().entry, accepted: [{ ...a().entry.accepted[0], payloadDigest: { scheme: 'x', sha256: 'a'.repeat(64) } }] }] }), /payloadDigest: NotDigest/],
    ['two roots', () => ({ registry: [rootEntry(), { ...rootEntry(), snapshotId: 'snap-9' }] }), /exactly one root/],
    ['unregistered parent', () => ({ registry: [rootEntry(), { ...a().entry, parent: 'snap-0', accepted: [] }] }), /not registered/],
    ['two children', () => ({ registry: [...a().registry, { ...a().entry, snapshotId: 'snap-2b', accepted: [] }] }), /two children/],
    ['cycle', () => ({ registry: [rootEntry(), { ...a().entry, snapshotId: 'snap-a', parent: 'snap-b', accepted: [] }, { ...a().entry, snapshotId: 'snap-b', parent: 'snap-a', accepted: [] }] }), /cycle/],
    ['actor with a self-declared role', () => ({ actor: { ...actor(), role: 'provider' } }), /actor\/role: UnexpectedMember/],
    ['actor without grants', () => ({ actor: { actorId: ACTOR } }), /actor\/grants: MissingMember/],
    ['accessor in trusted state', () => {
      const r = request('G');
      Object.defineProperty(r, 'requestId', { get: () => 'req-g-1', enumerable: true });
      return { requests: [r] };
    }, /requests\/0\/requestId: NotPlainData/],
  ])('%s', (_n, over, message) => configError('G', over(), message));

  it('B2a F2 contrast: a query-dependent input defect throws only when step 12 is reached', () => {
    const over = { contextEncounter: { known: 'N\ud800' } };
    expect(run('G', { ...over, submission: { ...envelope('G'), role: 'provider' } })).toMatchObject({ outcome: 'malformed' });
    const wrongSubject = envelope('G');
    wrongSubject.binding.needKey.subject = 'P2';
    expect(run('G', { ...over, submission: wrongSubject })).toMatchObject({ reason: 'BindingMismatch', components: ['subject'] });
    expect(() => run('G', over)).toThrow(QueryNeedConfigurationError);
  });
  it('step-1 checks precede the submission: a harness defect throws even for a malformed submission', () => {
    configError('G', { submission: null, requests: [request('G'), request('G')] }, /duplicate requestId/);
  });
});

describe('ownership of the accepted result (PA-032)', () => {
  const accept = (p: P) => run(p) as Extract<AssessmentValidationResult, { outcome: 'accepted' }>;
  it('is deep-frozen', () => {
    const r = accept('G');
    expect(Object.isFrozen(r) && Object.isFrozen(r.needKey) && Object.isFrozen(r.needKey.query) && Object.isFrozen(r.descriptorDigest)).toBe(true);
  });
  it('verifies only for the exact package object and query it was validated against', () => {
    const r = accept('G');
    expect(boundAcceptance(r, pkgOf('G'), 'q.demo')).toBe(r);
    expect(() => boundAcceptance({ ...r }, pkgOf('G'), 'q.demo')).toThrow(/copied or fabricated/);
    expect(() => boundAcceptance(structuredClone(r), pkgOf('G'), 'q.demo')).toThrow(/copied or fabricated/);
    expect(() => boundAcceptance(JSON.parse(JSON.stringify(r)), pkgOf('G'), 'q.demo')).toThrow(/copied or fabricated/);
    expect(() => boundAcceptance(r, pkgOf('G'), 'p.demo')).toThrow(/another query|belongs to query/);
    expect(() => boundAcceptance(r, pkgOf('H'), 'q.demo')).toThrow(/another package object/);
    expect(() => boundAcceptance(r, compiled(source('G')), 'q.demo')).toThrow(/another package object/);
  });
  it('validating against an identical recompilation binds to that object only', () => {
    const again = compiled(source('G'));
    const r = validate(withTypedContent({ ...input('G'), package: again }));
    expect(boundAcceptance(r, again, 'q.demo')).toBe(r);
    expect(() => boundAcceptance(r, pkgOf('G'), 'q.demo')).toThrow(/another package object/);
  });
  it('non-accepted outcomes and success-shaped objects carry no binding', () => {
    const dup = (() => {
      const a = afterAnswer('G');
      return run('G', { snapshot: a.snapshot, revisions: a.revisions, registry: a.registry });
    })();
    for (const v of [dup, run('G', { actor: actor('P2') }), { ...accept('H'), outcome: 'accepted' }, null, 'accepted'])
      expect(() => boundAcceptance(v, pkgOf('G'), 'q.demo')).toThrow(AssessmentValidationConfigurationError);
  });
});

describe('purity: no caller value changes and nothing is created', () => {
  const a = afterAnswer('G');
  const cases: [string, Over][] = [
    ['accepted', {}],
    ['malformed', { submission: { ...envelope('G'), role: 'provider' } }],
    ['rejected', { actor: actor('P2') }],
    ['duplicate', { snapshot: a.snapshot, revisions: a.revisions, registry: a.registry }],
    ['configuration error', { requests: [request('G'), request('G')] }],
    ['step-12 configuration error', { contextEncounter: { known: 'N\ud800' } }],
  ];
  it.each(cases)('%s', (_n, over) => {
    const i = input('G', over);
    const { package: pkg, ...values } = i;
    const before = JSON.stringify(values);
    let result: unknown;
    try {
      result = validate(i);
    } catch {
      result = undefined;
    }
    expect(JSON.stringify(values)).toBe(before);
    const anyFrozen = (v: unknown): boolean => v !== null && typeof v === 'object' && (Object.isFrozen(v) || Object.values(v).some(anyFrozen));
    expect(anyFrozen(values)).toBe(false);
    expect(i.package).toBe(pkg);
    // The result holds no record, snapshot, registry entry or Finding.
    const allowed = ['experimental', 'outcome', 'path', 'problem', 'reason', 'components', 'current', 'requestId', 'responseId', 'needKey', 'descriptorDigest', 'originSnapshot', 'actorId', 'answer', 'reportedAssertion', 'payloadDigest'];
    if (result) expect(Object.keys(result as object).filter((k) => !allowed.includes(k))).toEqual([]);
  });
});

describe('one stable capture', () => {
  it('caller data changed after step 1 (from inside the submission read) does not reach later checks or the step-12 Need', () => {
    const revisions: unknown[] = [];
    const requests = [request('G')];
    const submission = new Proxy(envelope('G'), {
      ownKeys(t) {
        // Runs during step 2, after step 1 captured everything: a later reread would see a Known query and a changed request.
        revisions.push(chartRecord('r1', 'Affirmed'));
        requests[0]!.needKey.subject = 'P2';
        return Reflect.ownKeys(t);
      },
    });
    expect(run('G', { revisions, requests, submission })).toMatchObject({ outcome: 'accepted', needKey: needKey('G') });
  });
});

describe('strict capture of fingerprinted content and trusted state (B4 review F1)', () => {
  const indeterminate = () => chartRecord('r1', 'Indeterminate');
  /** A valid baseline whose registered fingerprint is that of the ordinary JSON record. */
  const withRecord = (record: object, over: Over = {}) => input('G', { revisions: [record], registry: [rootEntry([indeterminate()])], ...over });
  const hide = <T extends object>(o: T, key: PropertyKey, value: unknown) => (Object.defineProperty(o, key, { value, enumerable: true }), o);
  const malformedSubmission = { submission: { ...envelope('G'), role: 'provider' } };
  const BUILT = buildCoverage({ id: 'c1', appliesTo: present('snap-1'), recordType: absent, subject: absent, sources: absent, status: present('Complete'), attestedBy: present('a'), unrecognized: [] });

  it('a typed value in the untrusted answer is malformed where it stands (card P3.14)', () => {
    expect(validate(input('G', { submission: { ...envelope('G'), answer: BUILT } }))).toMatchObject({ outcome: 'malformed', path: '/answer', problem: 'NotPlainData' });
  });

  it('the ordinary JSON baselines are accepted', () => {
    expect(validate(withRecord(indeterminate()))).toMatchObject({ outcome: 'accepted' });
    expect(run('G')).toMatchObject({ outcome: 'accepted' });
  });

  const cases: [string, () => AssessmentValidationInput, RegExp][] = [
    ['extra member on the revision list', () => hide(input('G'), 'revisions', hide([], 'extra', 'not JSON array content')) as AssessmentValidationInput, /revisions\/extra: NotPlainData/],
    ['extra member on the retraction list', () => input('G', { retractions: hide([], 'extra', 1) }), /retractions\/extra: NotPlainData/],
    ['symbol key on a record', () => withRecord(hide(indeterminate(), Symbol('hidden'), () => {})), /revisions\/0: NotPlainData/],
    ['symbol key on a coverage statement', () => {
      const snap = snapshot('snap-1');
      hide(snap.coverage[0]!, Symbol('hidden'), 'x');
      return input('G', { snapshot: snap });
    }, /snapshot\/coverage\/0: NotPlainData/],
    // Cards P3.14 and P3.15: a typed record or statement is content where its kind belongs, and is never copied
    // (a copy would be misread as a JSON record). Anywhere else it is not plain data.
    ['typed statement in the revision list', () => withRecord(BUILT), /revisions\/0: a built CoverageStatement, not an EvidenceRecord/],
    ['typed statement in the trusted requests', () => input('G', { requests: [BUILT, request('H')] }), /requests\/0: NotPlainData/],
    ['symbol key on the snapshot', () => input('G', { snapshot: hide(snapshot('snap-1'), Symbol('hidden'), 'x') }), /snapshot: NotPlainData/],
    ['symbol key on a trusted request', () => input('G', { requests: [hide(request('G'), Symbol('hidden'), 'x'), request('H')] }), /requests\/0: NotPlainData/],
    ['extra member on the request list', () => input('G', { requests: hide([request('G'), request('H')], 'extra', 'x') }), /requests\/extra: NotPlainData/],
    ['symbol key on a registry entry', () => input('G', { registry: [hide(rootEntry(), Symbol('hidden'), 'x')] }), /registry\/0: NotPlainData/],
    ['symbol key on the actor', () => input('G', { actor: hide(actor(), Symbol('role'), 'provider') }), /actor: NotPlainData/],
  ];
  it.each(cases)('%s → step-1 configuration error, also with a malformed submission', (_n, make, message) => {
    for (const over of [{}, malformedSubmission]) {
      const i = { ...make(), ...over } as AssessmentValidationInput;
      expect(() => validate(i)).toThrow(AssessmentValidationConfigurationError);
      expect(() => validate(i)).toThrow(message);
    }
  });
  it('the hidden member is reported without invoking it, and the caller record keeps it', () => {
    const fn = jest.fn(() => 'x');
    const sym = Symbol('hidden');
    const record = hide(indeterminate(), sym, fn);
    expect(() => validate(withRecord(record))).toThrow(AssessmentValidationConfigurationError);
    expect(fn).not.toHaveBeenCalled();
    expect((record as Record<PropertyKey, unknown>)[sym]).toBe(fn);
    expect(Object.isFrozen(record)).toBe(false);
  });
  it('contexts are not snapshot content: a context defect still surfaces at step 12 (B2a F2 unchanged)', () => {
    expect(() => run('G', { contextEncounter: { known: 'N\ud800' } })).toThrow(QueryNeedConfigurationError);
  });
});
