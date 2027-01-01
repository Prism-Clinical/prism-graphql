/**
 * EXPERIMENTAL, NONCLINICAL. Next evaluation input (provider-assessment-loop B6).
 *
 * Expected content, records, digests and registry entries are written out from B2b §§3–7 with an
 * independent encoder (`support/digest.ts`); the G/H snap-2 anchors are B2b's published content, hashed
 * outside this library in the scheme of P4.5. Every acceptance
 * is a genuine one from B4's public validator, converted through B5 inside the builder.
 * Snapshot construction only: no reevaluation (B7) is exercised.
 *
 * The two programs are compiled from text since P5.7: `try/gerd/synthetic.ppl` and its UTI twin. No test changed.
 */
import {
  AssessmentSnapshotConfigurationError,
  compileText,
  experimentalNextAssessmentInput as nextInput,
  experimentalValidateAssessmentResponse as validate,
  type AssessmentValidationInput,
  type CompiledPackage,
} from '../index';
import { gerd, uti } from './support/programs';
import { oldForm } from '../s1/payload';
import { typedContent, typedStatements, withTypedContent, withTypedParent } from './support/typed-records';
import { sha } from './support/digest';

const TEXT = { G: gerd, H: uti };
type P = 'G' | 'H';
function compiled(p: P): CompiledPackage {
  const r = compileText(TEXT[p](), `${p}.ppl`);
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
const PKG = { G: compiled('G'), H: compiled('H') };

/** Typed records are read in their old form (card P3.15). */
const json = <T>(v: T): T => JSON.parse(JSON.stringify(oldForm(v)));

// ---------- B2a/B2b values (contract digests in scheme /1 since P4.3; the artifacts have them in /0)

const SPEC = {
  G: { package: 'trial.gerd.synthetic-assessment', contract: 'fe760e20d38b99230f25cd47959b83a9089a70ede25e46eb469951f6937eed27', descriptor: 'c0a39900ea00847e6b48ec8eb4f7a048bcb3dec8c0d251fd9419061d96e7cc55' },
  H: { package: 'trial.uti.synthetic-symptom-absence', contract: 'e69d4cf1c1279195bd4fc55ea4c676a8dd618503109a798dfc471f29a70a2da1', descriptor: '4b0fd3f7a9703feb7139b3456b7a40df97b1ea4b4b86321896bb1ba1678035bb' },
};
const T = 'demo-model/DemoAssessment@0.1';
const ACTOR = 'synthetic-provider-1';
const N_DIGEST = 'b8f323ea79cb9207266721358dc2bdc734127fbec615a5401eed00764477432f'; // B2b §7, in scheme /1 (P4.5), hashed with cborg
const G_SNAP2 = '2fe56c312833206f43d2210992a5618bec7766d90d3c07718e845fab123d99ad'; // B2b §7, W1, in scheme /1 (P4.5), hashed with cborg

const chart = (snap: string, status = 'Complete', subject = 'P1') => ({ id: `cov-chart-${snap}`, appliesTo: { snapshot: snap }, recordType: T, subject, sources: ['s1', 's2'], status, attestedBy: 'demo-adapter@1' });
const harness = (snap: string, subject = 'P1') => ({ id: subject === 'P1' ? `cov-resp-${snap}` : `cov-resp-${snap}-${subject}`, appliesTo: { snapshot: snap }, recordType: T, subject, sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' });
/** Chart coverage plus one harness statement per subject. */
const cover = (snap: string, ...subjects: string[]) => [chart(snap), ...subjects.map((x) => harness(snap, x))];
const statements = (id: string, coverage: unknown[] = [chart(id), harness(id)]) => ({ id, coverage, failures: [] as unknown[], rejectedItems: [] as unknown[] });

interface Content {
  revisions: unknown[];
  retractions: unknown[];
  snapshot: ReturnType<typeof statements>;
}
const content = (id: string, revisions: unknown[] = [], coverage?: unknown[], retractions: unknown[] = []): Content => ({ revisions, retractions, snapshot: statements(id, coverage) });
const digestOf = (c: Content) => ({ scheme: 'ppl-snapshot-content/1', sha256: sha({ scheme: 'ppl-snapshot-content/1', revisions: c.revisions, retractions: c.retractions, coverage: c.snapshot.coverage, failures: c.snapshot.failures, rejectedItems: c.snapshot.rejectedItems }) });
const entry = (c: Content, parent: string | null, accepted: unknown[] = []) => ({ snapshotId: c.snapshot.id, contentDigest: digestOf(c), parent, accepted });

const localId = (requestId: string, responseId: string) => sha({ scheme: 'ppl-assessment-response-record/1', requestId, responseId });
/** B2b §3, written out. */
const record = (requestId: string, responseId: string, assertion: string, subject = 'P1') => ({
  key: { source: 's-assess', localId: localId(requestId, responseId) },
  revision: '1',
  recordType: T,
  subject,
  episode: 'E1',
  encounter: 'N1',
  concept: { system: 'demo-cs', code: 'item-x' },
  assertion,
  assertionKind: 'ClinicianDocumented',
  author: { actor: ACTOR, permissions: [] },
  provenance: { acquisition: requestId, sourceRecordRef: responseId },
});
const chartRecord = (source: string, id: string, assertion: string) => ({ ...record('x', 'y', assertion), key: { source, localId: id }, author: { actor: 'u1', permissions: [] }, provenance: { acquisition: 'a0', sourceRecordRef: `${source}:${id}:1` } });

const binding = (p: P, origin: string, subject: string) => ({
  needKey: { query: { package: SPEC[p].package, id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: SPEC[p].contract }, subject, episode: 'E1', encounter: 'N1' },
  descriptorDigest: { scheme: 'ppl-assessment-descriptor-digest/1', sha256: SPEC[p].descriptor },
  originSnapshot: origin,
});
const request = (p: P, requestId: string, origin = 'snap-1', subject = 'P1') => ({ requestId, ...binding(p, origin, subject) });
/** B2a-P5, written out. */
const payload = (p: P, requestId: string, responseId: string, answer: string, origin = 'snap-1', subject = 'P1') =>
  sha({ scheme: 'ppl-assessment-response/1', requestId, responseId, binding: binding(p, origin, subject), answer, actorId: ACTOR });

interface State {
  content: Content;
  requests: unknown[];
  registry: unknown[];
}
const N: Content = content('snap-1');
const base = (requests: unknown[]): State => ({ content: N, requests, registry: [entry(N, null)] });

/** A genuine B4 result for request `requestId` (found in state.requests) at state.content. */
function validation(pkg: CompiledPackage, s: State, requestId: string, responseId: string, answer: string, subject = 'P1') {
  const req = (s.requests as { requestId: string }[]).find((r) => r.requestId === requestId) as unknown as { requestId: string } & ReturnType<typeof binding>;
  return validate(withTypedContent({
    package: pkg,
    subject,
    contextEpisode: { known: 'E1' },
    contextEncounter: { known: 'N1' },
    revisions: json(s.content.revisions),
    retractions: json(s.content.retractions),
    snapshot: json(s.content.snapshot),
    requests: json(s.requests),
    registry: json(s.registry),
    actor: { actorId: ACTOR, grants: ['P1', 'P2', 'P3', ''].map((x) => ({ action: 'respond-assessment', subject: x })) },
    submission: { envelope: 'ppl-assessment-response/1', requestId, responseId, binding: { needKey: req.needKey, descriptorDigest: req.descriptorDigest, originSnapshot: req.originSnapshot }, answer },
  } as AssessmentValidationInput));
}
function accept(pkg: CompiledPackage, s: State, requestId: string, responseId: string, answer: string, subject = 'P1') {
  const r = validation(pkg, s, requestId, responseId, answer, subject);
  if (r.outcome !== 'accepted') throw new Error(JSON.stringify(r));
  return r;
}
const run = (pkg: CompiledPackage, s: State, accepted: unknown[], next: unknown = statements('snap-2'), over: object = {}) =>
  nextInput(withTypedParent({ package: pkg, parent: json(s.content), requests: json(s.requests), registry: json(s.registry), accepted, next, ...over }) as never);
const rejects = (f: () => unknown, message: RegExp) => {
  expect(f).toThrow(AssessmentSnapshotConfigurationError);
  expect(f).toThrow(message);
};

// ---------- fixtures used across groups

const G1 = request('G', 'req-g-1');
const H1 = request('H', 'req-h-1');
const SG = base([G1]);
const SH = base([H1]);

describe('B2b §6/§7 next input (PA-031 snapshot part)', () => {
  it('W1: G affirmed → child content, published digest, entry and registry', () => {
    const out = run(PKG.G, SG, [accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed')]);
    const triple = { requestId: 'req-g-1', responseId: 'resp-g-1', payloadDigest: payload('G', 'req-g-1', 'resp-g-1', 'affirmed') };
    const e = { snapshotId: 'snap-2', contentDigest: { scheme: 'ppl-snapshot-content/1', sha256: G_SNAP2 }, parent: 'snap-1', accepted: [triple] };
    expect(json(out)).toStrictEqual({
      revisions: [record('req-g-1', 'resp-g-1', 'Affirmed')],
      retractions: [],
      snapshot: statements('snap-2'),
      contentDigest: e.contentDigest,
      entry: e,
      registry: [entry(N, null), e],
    });
    expect(record('req-g-1', 'resp-g-1', 'Affirmed').key.localId).toBe('d34fa0c767b48688db79c7c1b116eb287fcd7441a2cdb9cb40ee78913bb31cce');
  });
  it('W2: H denied → child content and the published digest anchor', () => {
    const out = run(PKG.H, SH, [accept(PKG.H, SH, 'req-h-1', 'resp-h-1', 'denied')]);
    expect(json(out.revisions)).toStrictEqual([record('req-h-1', 'resp-h-1', 'Denied')]);
    expect(out.contentDigest.sha256).toBe('cc2ea95b079100beb754f504cd9a87bff6b8738770ca29a6dd42965ca1bf7494');
    expect(out.contentDigest).toStrictEqual(digestOf(content('snap-2', [record('req-h-1', 'resp-h-1', 'Denied')])));
    expect(json(out.entry.accepted)).toStrictEqual([{ requestId: 'req-h-1', responseId: 'resp-h-1', payloadDigest: payload('H', 'req-h-1', 'resp-h-1', 'denied') }]);
  });
  it.each([
    ['G', 'denied', 'Denied'],
    ['H', 'affirmed', 'Affirmed'],
  ] as const)('%s %s → %s, same path, digest of the expected content', (p, answer, assertion) => {
    const s = p === 'G' ? SG : SH;
    const id = p === 'G' ? 'req-g-1' : 'req-h-1';
    const out = run(PKG[p], s, [accept(PKG[p], s, id, 'resp-1', answer)]);
    const expected = content('snap-2', [record(id, 'resp-1', assertion)]);
    expect(json(out.revisions)).toStrictEqual(expected.revisions);
    expect(out.contentDigest).toStrictEqual(digestOf(expected));
  });
  it('parent content kept exactly: conflicting chart records and retractions stay, in order; parent untouched', () => {
    const retraction = { id: 'x-1', key: { source: 's2', localId: 'r-old' }, target: { key: { source: 's2', localId: 'r-old' }, revision: '1' }, author: { actor: 'u1', permissions: ['Retract'] }, provenance: { acquisition: 'a0', sourceRecordRef: 's2:x-1' } };
    const parent = content('snap-1', [chartRecord('s1', 'r1', 'Affirmed'), chartRecord('s2', 'r-old', 'Denied')], [chart('snap-1', 'Incomplete'), harness('snap-1')], [retraction]);
    const s: State = { content: parent, requests: [G1], registry: [entry(parent, null)] };
    const callerParent = json(parent);
    const before = JSON.stringify(callerParent);
    const out = nextInput({ package: PKG.G, parent: callerParent, requests: json(s.requests), registry: json(s.registry), accepted: [accept(PKG.G, s, 'req-g-1', 'resp-g-1', 'denied')], next: statements('snap-2') } as never);
    expect(json(out.revisions)).toStrictEqual([...parent.revisions, record('req-g-1', 'resp-g-1', 'Denied')]);
    expect(json(out.retractions)).toStrictEqual([retraction]);
    expect(JSON.stringify(callerParent)).toBe(before);
    expect(Object.isFrozen(callerParent) || Object.isFrozen(callerParent.revisions[0])).toBe(false);
  });
  it('multi-acceptance batch: appended by requestId then responseId in UTF-16 code-unit order', () => {
    // 'req-B' < 'req-a' in code units (locale order would put req-a first).
    const s = base([request('G', 'req-a', 'snap-1', 'P2'), request('G', 'req-B', 'snap-1', 'P3')]);
    const a = accept(PKG.G, s, 'req-a', 'r1', 'affirmed', 'P2');
    const b = accept(PKG.G, s, 'req-B', 'r2', 'denied', 'P3');
    for (const batch of [[a, b], [b, a]]) {
      const out = run(PKG.G, s, batch, statements('snap-2', cover('snap-2', 'P2', 'P3')));
      expect(json(out.revisions)).toStrictEqual([record('req-B', 'r2', 'Denied', 'P3'), record('req-a', 'r1', 'Affirmed', 'P2')]);
      expect(out.entry.accepted.map((x) => x.requestId)).toStrictEqual(['req-B', 'req-a']);
    }
  });
});

describe('batch rules (PA-032, B2b-P6): configuration errors, nothing produced', () => {
  const a = accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed');
  it.each<[string, () => unknown[], RegExp]>([
    ['empty batch', () => [], /must not be empty/],
    ['spread copy', () => [{ ...a }], /copied or fabricated/],
    ['JSON copy', () => [json(a)], /copied or fabricated/],
    ['fabricated', () => [{ outcome: 'accepted', requestId: 'req-g-1', responseId: 'resp-g-1' }], /copied or fabricated/],
    ['foreign package member', () => [a, accept(PKG.H, SH, 'req-h-1', 'resp-h-1', 'denied')], /accepted\/1: this accepted result belongs to another package object/],
    ['one copy among valid members', () => [a, { ...a }], /accepted\/1/],
  ])('%s', (_n, batch, message) => rejects(() => run(PKG.G, SG, batch()), message));
  it('not a plain array', () => {
    rejects(() => run(PKG.G, SG, { 0: a, length: 1 } as never), /plain array/);
    const extra = [a] as unknown[] & { x?: number };
    extra.x = 1;
    rejects(() => run(PKG.G, SG, extra), /extra members/);
  });
  it('identical recompilation, and a batch for another package object', () => {
    rejects(() => run(compiled('G'), SG, [a]), /another package object/);
    rejects(() => run(PKG.H, SG, [a]), /another package object/);
  });
  it('duplicate, rejected and malformed outcomes produce no child', () => {
    const rejected = validation(PKG.G, SG, 'req-g-1', 'resp-x', 'yes');
    expect(rejected.outcome).toBe('rejected');
    rejects(() => run(PKG.G, SG, [rejected]), /copied or fabricated/);
    const child = run(PKG.G, SG, [a]);
    const s2: State = { content: json({ revisions: child.revisions, retractions: child.retractions, snapshot: child.snapshot }) as Content, requests: [G1], registry: json(child.registry) as unknown[] };
    const duplicate = validation(PKG.G, s2, 'req-g-1', 'resp-g-1', 'affirmed');
    expect(duplicate.outcome).toBe('duplicate');
    rejects(() => run(PKG.G, s2, [duplicate], statements('snap-3')), /copied or fabricated/);
  });
  it('the same pair twice (two genuine values), and two responses for one request', () => {
    const again = accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed');
    rejects(() => run(PKG.G, SG, [a, a]), /appears twice in the batch/);
    rejects(() => run(PKG.G, SG, [a, again]), /appears twice in the batch/);
    rejects(() => run(PKG.G, SG, [a, accept(PKG.G, SG, 'req-g-1', 'resp-g-2', 'denied')]), /has two responses in the batch/);
  });
  it('acceptances already in the ledger, or for an already-answered request', () => {
    const late = accept(PKG.G, SG, 'req-g-1', 'resp-g-2', 'denied'); // validated before snap-2 existed
    const child = run(PKG.G, SG, [a]);
    const s2: State = { content: json({ revisions: child.revisions, retractions: child.retractions, snapshot: child.snapshot }) as Content, requests: [G1], registry: json(child.registry) as unknown[] };
    rejects(() => run(PKG.G, s2, [a], statements('snap-3')), /already in the ledger/);
    rejects(() => run(PKG.G, s2, [late], statements('snap-3')), /already has an accepted response in the ledger/);
  });
  it('origin snapshot must be the parent', () => {
    const s = base([G1, request('G', 'req-p2', 'snap-1', 'P2')]);
    const p2 = accept(PKG.G, s, 'req-p2', 'r', 'affirmed', 'P2');
    const child = run(PKG.G, s, [accept(PKG.G, s, 'req-g-1', 'resp-g-1', 'affirmed')]);
    const s2: State = { content: json({ revisions: child.revisions, retractions: child.retractions, snapshot: child.snapshot }) as Content, requests: s.requests, registry: json(child.registry) as unknown[] };
    rejects(() => run(PKG.G, s2, [p2], statements('snap-3')), /origin snapshot "snap-1" is not the parent "snap-2"/);
  });
  it('generated key already in the parent', () => {
    const planted = { ...record('req-g-1', 'resp-g-1', 'Affirmed', 'P9') };
    const root = content('snap-1', [planted]);
    const s: State = { content: root, requests: [G1], registry: [entry(root, null)] };
    rejects(() => run(PKG.G, s, [accept(PKG.G, s, 'req-g-1', 'resp-g-1', 'affirmed')]), /generated key .* already exists in the parent/);
  });
  it('the trusted request record must match the acceptance', () => {
    const other = { ...G1, needKey: { ...G1.needKey, encounter: 'N9' } };
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { requests: [other] }), /does not match the trusted request record/);
  });
});

describe('parent and registry (B2b-P7)', () => {
  const a = accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed');
  it('tampered parent content', () => {
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { parent: content('snap-1', [chartRecord('s1', 'r1', 'Affirmed')]) }), /content differs from the content registered/);
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { parent: content('snap-1', [], [chart('snap-1')]) }), /content differs/);
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { parent: { ...N, snapshot: statements('snap-0') } }), /"snap-0" is not registered/);
  });
  it('reused child ID and fork', () => {
    rejects(() => run(PKG.G, SG, [a], statements('snap-1')), /next snapshot ID "snap-1" is already registered/);
    const s = base([G1, request('G', 'req-p2', 'snap-1', 'P2')]);
    const p2 = accept(PKG.G, s, 'req-p2', 'r', 'affirmed', 'P2');
    const child = run(PKG.G, s, [accept(PKG.G, s, 'req-g-1', 'resp-g-1', 'affirmed')]);
    rejects(() => run(PKG.G, { ...s, registry: json(child.registry) as unknown[] }, [p2], statements('snap-3')), /already has child "snap-2"; history is linear/);
  });
  it('contradictory registry state', () => {
    const conflicting = { ...entry(N, null), contentDigest: { scheme: 'ppl-snapshot-content/1', sha256: 'f'.repeat(64) } };
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { registry: [entry(N, null), conflicting] }), /two different entries/);
    const otherRoot = entry(content('snap-0'), null);
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { registry: [entry(N, null), otherRoot] }), /exactly one root/);
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { requests: [] }), /not in the request set|does not match/);
    expect(entry(N, null).contentDigest.sha256).toBe(N_DIGEST);
  });
});

describe('answer channel (B2b-P7, P4 basis)', () => {
  // Parent snap-2 states, registered consistently (trusted state rewritten together), with req-g-1 in its ledger.
  const P2 = request('G', 'req-p2', 'snap-2', 'P2');
  const triple = { requestId: 'req-g-1', responseId: 'resp-g-1', payloadDigest: payload('G', 'req-g-1', 'resp-g-1', 'affirmed') };
  const at2 = (revisions: unknown[]): State => {
    const c = content('snap-2', revisions);
    return { content: c, requests: [G1, P2], registry: [entry(N, null), entry(c, 'snap-1', [triple])] };
  };
  const good = record('req-g-1', 'resp-g-1', 'Affirmed');
  const step = (s: State) => run(PKG.G, s, [accept(PKG.G, s, 'req-p2', 'r', 'denied', 'P2')], statements('snap-3', cover('snap-3', 'P1', 'P2')));
  it('consistent history passes; inherited record copied, new record appended', () => {
    const out = step(at2([good]));
    expect(json(out.revisions)).toStrictEqual([good, record('req-p2', 'r', 'Denied', 'P2')]);
    expect(out.entry.parent).toBe('snap-2');
  });
  it.each<[string, unknown[], RegExp]>([
    ['missing record', [], /no s-assess record for accepted response \(req-g-1, resp-g-1\)/],
    ['extra record', [good, record('req-z', 'resp-z', 'Affirmed')], /matches no accepted response/],
    ['repeated record', [good, good], /appears more than once/],
    ['second revision of the record', [good, { ...good, revision: '2' }], /appears more than once/],
    ['wrong provenance', [{ ...good, provenance: { acquisition: 'req-g-1', sourceRecordRef: 'resp-other' } }], /does not carry the provenance/],
    ['provenance lost', [{ ...good, provenance: { acquisition: 'req-g-1' } }], /does not carry the provenance/],
  ])('%s', (_n, revisions, message) => rejects(() => step(at2(revisions)), message));
  it('root rule: any s-assess record in the root is rejected', () => {
    const root = content('snap-1', [record('req-z', 'resp-z', 'Affirmed', 'P9')]);
    const s: State = { content: root, requests: [G1], registry: [entry(root, null)] };
    rejects(() => run(PKG.G, s, [accept(PKG.G, s, 'req-g-1', 'resp-g-1', 'affirmed')]), /parent snap-1: s-assess record .* matches no accepted response/);
  });
  it('historical records survive recompilation and another program; new acceptances need current ownership', () => {
    const s = at2([good]);
    const recompiled = compiled('G');
    const out = run(recompiled, s, [accept(recompiled, s, 'req-p2', 'r', 'denied', 'P2')], statements('snap-3', cover('snap-3', 'P1', 'P2')));
    expect(json(out.revisions[0])).toStrictEqual(good);
    const h = { ...s, requests: [G1, request('H', 'req-hp2', 'snap-2', 'P2')] };
    const hOut = run(PKG.H, h, [accept(PKG.H, h, 'req-hp2', 'r', 'affirmed', 'P2')], statements('snap-3', cover('snap-3', 'P1', 'P2')));
    expect(json(hOut.revisions)).toStrictEqual([good, record('req-hp2', 'r', 'Affirmed', 'P2')]);
    rejects(() => run(recompiled, s, [accept(PKG.G, s, 'req-p2', 'r', 'denied', 'P2')], statements('snap-3')), /another package object/);
  });
});

describe('new statements only (B2b-P4, PA-005/006)', () => {
  const a = accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed');
  it('chart coverage is never copied or upgraded', () => {
    const out = run(PKG.G, SG, [a], statements('snap-2', [harness('snap-2')]));
    expect(json(out.snapshot)).toStrictEqual(statements('snap-2', [harness('snap-2')]));
    // Missing harness coverage is not the approved path (B2b-P4; review F1).
    rejects(() => run(PKG.G, SG, [a], statements('snap-2', [])), /no assessment-harness@1 Complete coverage/);
  });
  it.each<[string, unknown[], RegExp]>([
    ['parent chart statement carried', [chart('snap-1'), harness('snap-2')], /applies to "snap-1", not the new snapshot "snap-2"/],
    ['parent harness statement carried', [chart('snap-2'), harness('snap-1')], /applies to "snap-1"/],
    ['harness attests chart', [{ ...chart('snap-2'), attestedBy: 'assessment-harness@1' }], /s-assess cell is stated only by/],
    ['adapter attests the answer channel', [{ ...harness('snap-2'), attestedBy: 'demo-adapter@1' }], /s-assess cell is stated only by/],
    ['harness statement mixed with chart', [{ ...harness('snap-2'), sources: ['s-assess', 's1'] }], /s-assess cell is stated only by/],
    ['statement without id', [{ appliesTo: { snapshot: 'snap-2' } }], /string id/],
  ])('%s', (_n, coverage, message) => rejects(() => run(PKG.G, SG, [a], statements('snap-2', coverage)), message));
  it('failures and rejected items for another snapshot are rejected too', () => {
    rejects(() => run(PKG.G, SG, [a], { ...statements('snap-2'), failures: [{ id: 'f1', attempt: 1, appliesTo: { snapshot: 'snap-1' }, outcome: 'Failed' }] }), /applies to "snap-1"/);
  });
});

describe('strict input, atomicity, immutability', () => {
  const a = accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed');
  it('non-JSON trusted state and content are rejected without invoking getters or functions', () => {
    const getter = jest.fn(() => 'P1');
    const accessor = harness('snap-2') as Record<string, unknown>;
    Object.defineProperty(accessor, 'subject', { get: getter, enumerable: true });
    rejects(() => run(PKG.G, SG, [a], statements('snap-2', [chart('snap-2'), accessor])), /next\/coverage\/1\/subject: NotPlainData/);
    expect(getter).not.toHaveBeenCalled();
    const sym = statements('snap-2') as Record<string | symbol, unknown>;
    sym[Symbol('x')] = 1;
    rejects(() => run(PKG.G, SG, [a], sym), /next: NotPlainData/);
    const extra = [] as unknown[] & { x?: number };
    extra.x = 1;
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { parent: { ...json(N), revisions: extra } }), /parent\/revisions\/x: NotPlainData/);
    const cyclic = json(SG.registry) as Record<string, unknown>[];
    cyclic[0]!.self = cyclic;
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { registry: cyclic }), /registry\/0\/self: NotPlainData/);
    const fn = jest.fn();
    rejects(() => run(PKG.G, SG, [a], { ...statements('snap-2'), rejectedItems: [{ id: 'x', appliesTo: { snapshot: 'snap-2' }, reason: fn }] }), /NotPlainData/);
    expect(fn).not.toHaveBeenCalled();
  });
  it('-0 is rejected before fingerprinting, in new statements and in parent content', () => {
    rejects(() => run(PKG.G, SG, [a], { ...statements('snap-2'), failures: [{ id: 'f', attempt: -0, appliesTo: { snapshot: 'snap-2' }, outcome: 'Failed' }] }), /-0/);
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { parent: { ...json(N), revisions: [{ x: -0 }] } }), /-0/);
  });
  it('-0 in a typed statement is not refused: a value that cannot be read is kept as malformed, which is unknown', () => {
    const failure = { id: 'f', attempt: -0, appliesTo: { snapshot: 'snap-2' }, outcome: 'Failed' };
    const next = typedStatements({ ...statements('snap-2'), failures: [failure] });
    expect((next.failures[0] as unknown as { attempt: unknown }).attempt).toEqual({ state: 'malformed', kind: 'number', text: '0' });
    const out = nextInput({ package: PKG.G, parent: typedContent(json(N)), requests: json(SG.requests), registry: json(SG.registry), accepted: [a], next } as never);
    expect(out.snapshot.id).toBe('snap-2');
  });
  it('a failing batch leaves caller data unchanged and unfrozen; a success is deep-frozen and detached', () => {
    const input = { package: PKG.G, parent: json(N), requests: json(SG.requests), registry: json(SG.registry), accepted: [a, { ...a }], next: statements('snap-2') };
    const before = JSON.stringify({ ...input, package: null, accepted: null });
    expect(() => nextInput(input as never)).toThrow(AssessmentSnapshotConfigurationError);
    expect(JSON.stringify({ ...input, package: null, accepted: null })).toBe(before);
    input.accepted = [a];
    const out = nextInput(input as never);
    expect(JSON.stringify({ ...input, package: null, accepted: null })).toBe(before);
    const anyFrozen = (v: unknown): boolean => v !== null && typeof v === 'object' && (Object.isFrozen(v) || Object.values(v).some(anyFrozen));
    expect(anyFrozen({ ...input, package: null, accepted: null })).toBe(false);
    const deepFrozen = (v: unknown): boolean => v === null || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));
    expect(deepFrozen(out)).toBe(true);
    expect(out.snapshot.coverage).not.toBe(input.next.coverage);
    expect(out.registry[0]).not.toBe(input.registry[0]);
  });
  it('unexpected input fields are rejected (no record or statement overrides)', () => {
    rejects(() => run(PKG.G, SG, [a], statements('snap-2'), { records: [] }), /unexpected input field records/);
  });
});

describe('B4 replay boundary (PA-018)', () => {
  it('after the child exists, an exact resubmission is duplicate and cannot create another child', () => {
    const child = run(PKG.G, SG, [accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed')]);
    const s2: State = { content: json({ revisions: child.revisions, retractions: child.retractions, snapshot: child.snapshot }) as Content, requests: [G1], registry: json(child.registry) as unknown[] };
    const replay = validation(PKG.G, s2, 'req-g-1', 'resp-g-1', 'affirmed');
    expect(json(replay)).toStrictEqual({ experimental: 'nonclinical-assessment-response-validation-v0', outcome: 'duplicate', requestId: 'req-g-1', responseId: 'resp-g-1' });
    rejects(() => run(PKG.G, s2, [replay], statements('snap-3')), /copied or fabricated/);
    expect(validation(PKG.G, s2, 'req-g-1', 'resp-g-1', 'denied')).toMatchObject({ outcome: 'rejected', reason: 'ResponseIdCollision' });
  });
});

describe('mandatory answer-channel coverage (B2b-P4; review F1)', () => {
  const a = accept(PKG.G, SG, 'req-g-1', 'resp-g-1', 'affirmed');
  const h = harness('snap-2');
  const without = (k: string) => Object.fromEntries(Object.entries(h).filter(([x]) => x !== k));
  it('controls: valid coverage; chart omitted; an extra harness cell beside the required one', () => {
    expect(json(run(PKG.G, SG, [a], statements('snap-2', [chart('snap-2'), h])).snapshot.coverage)).toStrictEqual([chart('snap-2'), h]);
    expect(json(run(PKG.G, SG, [a], statements('snap-2', [h])).snapshot.coverage)).toStrictEqual([h]);
    expect(run(PKG.G, SG, [a], statements('snap-2', [chart('snap-2'), h, harness('snap-2', 'P9')])).entry.snapshotId).toBe('snap-2');
  });
  it.each<[string, unknown[], RegExp]>([
    ['omitted', [chart('snap-2')], /no assessment-harness@1 Complete coverage for answer-channel cell \("demo-model\/DemoAssessment@0.1", "P1"\)/],
    ['wrong subject', [chart('snap-2'), harness('snap-2', 'P9')], /no assessment-harness@1 Complete coverage .* "P1"/],
    ['wrong record type', [chart('snap-2'), { ...h, recordType: 'demo-model/Other@0.1' }], /no assessment-harness@1 Complete coverage/],
    ['status Unknown', [chart('snap-2'), { ...h, status: 'Unknown' }], /must be a well-formed Complete statement/],
    ['status Incomplete', [chart('snap-2'), { ...h, status: 'Incomplete' }], /must be a well-formed Complete statement/],
    ['unrecognized member', [chart('snap-2'), { ...h, scope: 'all' }], /must be a well-formed Complete statement/],
    ['unrecognized appliesTo member', [chart('snap-2'), { ...h, appliesTo: { snapshot: 'snap-2', only: 'x' } }], /must be a well-formed Complete statement/],
    ['missing appliesTo', [chart('snap-2'), without('appliesTo')], /must be a well-formed Complete statement/],
    ['unstated subject', [chart('snap-2'), without('subject')], /must be a well-formed Complete statement/],
    ['null subject', [chart('snap-2'), { ...h, subject: null }], /must be a well-formed Complete statement/],
    ['non-string record type', [chart('snap-2'), { ...h, recordType: 1 }], /must be a well-formed Complete statement/],
    ['a malformed second harness statement beside a valid one', [chart('snap-2'), h, { ...harness('snap-2', 'P9'), status: 'Unknown' }], /coverage\/2: answer-channel statement/],
  ])('%s', (_n, coverage, message) => rejects(() => run(PKG.G, SG, [a], statements('snap-2', coverage)), message));
  it('the empty-string subject is a valid subject (need identity §7.4 decision 3): accepted by B4, appended with matching coverage (review F2)', () => {
    const s = base([request('G', 'req-e', 'snap-1', '')]);
    const e = accept(PKG.G, s, 'req-e', 'r-e', 'affirmed', '');
    expect(e.needKey.subject).toBe('');
    const out = run(PKG.G, s, [e], statements('snap-2', [chart('snap-2'), harness('snap-2', '')]));
    expect(json(out.revisions)).toStrictEqual([record('req-e', 'r-e', 'Affirmed', '')]);
    expect(json(out.snapshot.coverage)).toStrictEqual([chart('snap-2'), harness('snap-2', '')]);
    // Still exact: P1 coverage does not cover the "" cell, and "" coverage does not cover P1.
    rejects(() => run(PKG.G, s, [e], statements('snap-2', cover('snap-2', 'P1'))), /cell \("demo-model\/DemoAssessment@0.1", ""\)/);
    rejects(() => run(PKG.G, SG, [a], statements('snap-2', [chart('snap-2'), harness('snap-2', '')])), /"P1"/);
  });
  it('multi-acceptance: every new subject cell must be covered', () => {
    const s = base([request('G', 'req-a', 'snap-1', 'P2'), request('G', 'req-B', 'snap-1', 'P3')]);
    const batch = [accept(PKG.G, s, 'req-a', 'r1', 'affirmed', 'P2'), accept(PKG.G, s, 'req-B', 'r2', 'denied', 'P3')];
    rejects(() => run(PKG.G, s, batch, statements('snap-2', cover('snap-2', 'P2'))), /cell \("demo-model\/DemoAssessment@0.1", "P3"\)/);
    expect(run(PKG.G, s, batch, statements('snap-2', cover('snap-2', 'P2', 'P3'))).revisions).toHaveLength(2);
  });
  it('inherited answer records keep needing coverage on the new snapshot', () => {
    const c = content('snap-2', [record('req-g-1', 'resp-g-1', 'Affirmed')]);
    const triple = { requestId: 'req-g-1', responseId: 'resp-g-1', payloadDigest: payload('G', 'req-g-1', 'resp-g-1', 'affirmed') };
    const s: State = { content: c, requests: [G1, request('G', 'req-p2', 'snap-2', 'P2')], registry: [entry(N, null), entry(c, 'snap-1', [triple])] };
    const p2 = accept(PKG.G, s, 'req-p2', 'r', 'denied', 'P2');
    rejects(() => run(PKG.G, s, [p2], statements('snap-3', cover('snap-3', 'P2'))), /cell \("demo-model\/DemoAssessment@0.1", "P1"\)/);
    const recompiled = compiled('G');
    rejects(() => run(recompiled, s, [accept(recompiled, s, 'req-p2', 'r', 'denied', 'P2')], statements('snap-3', cover('snap-3', 'P2'))), /"P1"/);
  });
  it('the coverage requirement is checked after the answer channel: a bad channel reports the channel defect', () => {
    const root = content('snap-1', [record('req-z', 'resp-z', 'Affirmed', 'P9')]);
    const s: State = { content: root, requests: [G1], registry: [entry(root, null)] };
    rejects(() => run(PKG.G, s, [accept(PKG.G, s, 'req-g-1', 'resp-g-1', 'affirmed')], statements('snap-2', [chart('snap-2')])), /matches no accepted response/);
  });
});
