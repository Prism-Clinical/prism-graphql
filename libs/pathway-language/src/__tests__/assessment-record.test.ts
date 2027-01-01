/**
 * EXPERIMENTAL, NONCLINICAL. Accepted response → evidence record (provider-assessment-loop B5).
 *
 * Expected records are written out from B2b §3 (field values, published G/H `localId`s), not taken
 * from converter output. Every acceptance is a genuine one, produced by B4's public validator.
 * Converter only: no snapshot, coverage, registration or evaluation is exercised (B6/B7).
 *
 * The two programs are compiled from text since P5.7: `try/gerd/synthetic.ppl` and its UTI twin. No test changed.
 */
import { createHash } from 'node:crypto';
import {
  AssessmentConversionConfigurationError,
  AssessmentValidationConfigurationError,
  compileText,
  experimentalConvertAcceptedAssessment as convertTyped,
  experimentalValidateAssessmentResponse as validate,
  type AssessmentValidationInput,
  type CompiledPackage,
} from '../index';
import { gerd, uti } from './support/programs';
import type { AssessmentEvidenceRecord } from '../assessment-record';
import { builtKind } from '../record/build';
import { contentRecord, snapshotContent } from '../s1/payload';
import { withTypedContent } from './support/typed-records';

/** The conversion returns a typed record (card P3.14). These tests read its old form: what is in snapshot content and in every digest. */
const convert = (input: Parameters<typeof convertTyped>[0]) => contentRecord(snapshotContent(convertTyped(input))) as unknown as AssessmentEvidenceRecord;

const TEXT = { G: gerd, H: uti };
type P = 'G' | 'H';
function compiled(p: P): CompiledPackage {
  const r = compileText(TEXT[p](), `${p}.ppl`);
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
const PKG = { G: compiled('G'), H: compiled('H') };

/** Sorted-key JSON: RFC 8785 for these ASCII-only values. Independent of the library's canonicalizer. */
const sorted = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(sorted).join(',')}]` : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${sorted((v as Record<string, unknown>)[k])}`).join(',')}}` : JSON.stringify(v);
const sha = (v: unknown) => createHash('sha256').update(sorted(v), 'utf8').digest('hex');

// ---------- B2a/B2b values (contract digests in scheme /1 since P4.3; the artifacts have them in /0)

const SPEC = {
  G: { package: 'trial.gerd.synthetic-assessment', contract: 'ee72a384c6fa23226bcab47d910d0ec7d2e9f6c6c24d7dd77547d3ec1609079b', descriptor: '7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07', requestId: 'req-g-1', responseId: 'resp-g-1' },
  H: { package: 'trial.uti.synthetic-symptom-absence', contract: '2707fd933b80c5327137b330d867b64b90c9d1359f9898e8ac6df12684e0c289', descriptor: '407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1', requestId: 'req-h-1', responseId: 'resp-h-1' },
};
/** B2b §3, published. */
const LOCAL_ID = { G: '983e0a0dc628214a8d2e8505ec88a4ef515e7947dd49d925e92c34a951066328', H: '253d4ccde0f92f2b9be8185bfe2dac7174e01e9128865e68ab876ea5242d3ba7' };
const T = 'demo-model/DemoAssessment@0.1';
const ACTOR = 'synthetic-provider-1';

const snapshot = { id: 'snap-1', coverage: [
  { id: 'cov-chart-snap-1', appliesTo: { snapshot: 'snap-1' }, recordType: T, subject: 'P1', sources: ['s1', 's2'], status: 'Complete', attestedBy: 'demo-adapter@1' },
  { id: 'cov-resp-snap-1', appliesTo: { snapshot: 'snap-1' }, recordType: T, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' },
], failures: [], rejectedItems: [] };
const N_DIGEST = { scheme: 'ppl-snapshot-content/0', sha256: '5e4913a508d209a2e159343682e0d8fa92461b2d99ff6bd30cc6d066c06c5e7d' }; // B2b §7

const binding = (p: P) => ({
  needKey: { query: { package: SPEC[p].package, id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: SPEC[p].contract }, subject: 'P1', episode: 'E1', encounter: 'N1' },
  descriptorDigest: { scheme: 'ppl-assessment-descriptor-digest/0', sha256: SPEC[p].descriptor },
  originSnapshot: 'snap-1',
});
interface Ids { requestId?: string; responseId?: string; actorId?: string }
function validation(p: P, answer: string, ids: Ids = {}, over: Partial<AssessmentValidationInput> = {}): AssessmentValidationInput {
  const requestId = ids.requestId ?? SPEC[p].requestId;
  return {
    package: PKG[p],
    subject: 'P1',
    contextEpisode: { known: 'E1' },
    contextEncounter: { known: 'N1' },
    revisions: [],
    retractions: [],
    snapshot: JSON.parse(JSON.stringify(snapshot)),
    requests: [{ requestId, ...binding(p) }],
    registry: [{ snapshotId: 'snap-1', contentDigest: N_DIGEST, parent: null, accepted: [] }],
    actor: { actorId: ids.actorId ?? ACTOR, grants: [{ action: 'respond-assessment', subject: 'P1' }] },
    submission: { envelope: 'ppl-assessment-response/0', requestId, responseId: ids.responseId ?? SPEC[p].responseId, binding: binding(p), answer },
    ...over,
  } as AssessmentValidationInput;
}
function accept(p: P, answer: string, ids: Ids = {}) {
  const r = validate(withTypedContent(validation(p, answer, ids)));
  if (r.outcome !== 'accepted') throw new Error(JSON.stringify(r));
  return r;
}

/** B2b §3, written out field by field. */
const expected = (p: P, assertion: 'Affirmed' | 'Denied') => ({
  key: { source: 's-assess', localId: LOCAL_ID[p] },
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

describe('B2b §3 record (PA-002/003 conversion part)', () => {
  it.each([
    ['G', 'affirmed', 'Affirmed'],
    ['G', 'denied', 'Denied'],
    ['H', 'affirmed', 'Affirmed'],
    ['H', 'denied', 'Denied'],
  ] as const)('%s %s → the complete published record, assertion %s (no polarity change for H)', (p, answer, assertion) => {
    expect(convert({ package: PKG[p], query: 'q.demo', accepted: accept(p, answer) })).toStrictEqual(expected(p, assertion));
  });
  it('the published localIds are the B2b-P3 digest of {scheme, requestId, responseId}', () => {
    for (const p of ['G', 'H'] as const) expect(sha({ scheme: 'ppl-assessment-response-record/0', requestId: SPEC[p].requestId, responseId: SPEC[p].responseId })).toBe(LOCAL_ID[p]);
  });
  it('actor and scope come from the verified acceptance (trusted actor context, request Need key)', () => {
    const r = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed', { actorId: 'synthetic-provider-2' }) });
    expect(r.author).toStrictEqual({ actor: 'synthetic-provider-2', permissions: [] });
    expect([r.subject, r.episode, r.encounter]).toStrictEqual(['P1', 'E1', 'N1']);
  });
});

describe('B2b §7 anchor', () => {
  it('converted W1 (G affirmed) and W2 (H denied) records reproduce the published snap-2 content digests', () => {
    const snap2 = snapshot.coverage.map((c) => ({ ...c, id: c.id.replace('snap-1', 'snap-2'), appliesTo: { snapshot: 'snap-2' } }));
    const digest = (record: unknown) => sha({ scheme: 'ppl-snapshot-content/0', revisions: [record], retractions: [], coverage: snap2, failures: [], rejectedItems: [] });
    expect(digest(convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed') }))).toBe('918849ab3de2e5f0a6d9857883eee0002f468eac0b89020c62c36e40474e8089');
    const h = digest(convert({ package: PKG.H, query: 'q.demo', accepted: accept('H', 'denied') }));
    expect(h.startsWith('414424b8') && h.endsWith('115b9c4')).toBe(true);
  });
});

describe('identity', () => {
  it('repeat conversion of one acceptance gives equal records (not an append-once guarantee: B6)', () => {
    const a = accept('G', 'affirmed');
    const one = convert({ package: PKG.G, query: 'q.demo', accepted: a });
    const two = convert({ package: PKG.G, query: 'q.demo', accepted: a });
    expect(two).toStrictEqual(one);
    expect(two).not.toBe(one);
  });
  it('a different request or response identity gives a different localId and provenance', () => {
    const base = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed') });
    const resp = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed', { responseId: 'resp-g-2' }) });
    const req = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed', { requestId: 'req-g-2' }) });
    expect(new Set([base.key.localId, resp.key.localId, req.key.localId]).size).toBe(3);
    expect(resp.provenance).toStrictEqual({ acquisition: 'req-g-1', sourceRecordRef: 'resp-g-2' });
    expect(req.provenance).toStrictEqual({ acquisition: 'req-g-2', sourceRecordRef: 'resp-g-1' });
    expect(resp.key.localId).toBe(sha({ scheme: 'ppl-assessment-response-record/0', requestId: 'req-g-1', responseId: 'resp-g-2' }));
  });
  it('IDs that collide under delimiter concatenation stay distinct', () => {
    const a = { requestId: 'r:1', responseId: '2' };
    const b = { requestId: 'r', responseId: '1:2' };
    expect(`${a.requestId}:${a.responseId}`).toBe(`${b.requestId}:${b.responseId}`);
    const ra = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed', a) });
    const rb = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed', b) });
    expect(ra.key.localId).not.toBe(rb.key.localId);
    expect(ra.key.localId).toBe(sha({ scheme: 'ppl-assessment-response-record/0', ...a }));
  });
});

describe('ownership (PA-032): configuration errors, never evidence', () => {
  const a = accept('G', 'affirmed');
  const rejects = (input: unknown, message?: RegExp) => {
    expect(() => convert(input as never)).toThrow(AssessmentConversionConfigurationError);
    if (message) expect(() => convert(input as never)).toThrow(message);
  };
  it.each<[string, () => unknown, RegExp]>([
    ['spread copy', () => ({ ...a }), /copied or fabricated/],
    ['structuredClone', () => structuredClone(a), /copied or fabricated/],
    ['JSON round-trip', () => JSON.parse(JSON.stringify(a)), /copied or fabricated/],
    ['fabricated literal', () => ({ outcome: 'accepted', requestId: 'req-g-1', responseId: 'resp-g-1', needKey: binding('G').needKey, reportedAssertion: 'Affirmed', actorId: ACTOR }), /copied or fabricated/],
    ['null', () => null, /copied or fabricated/],
  ])('%s', (_n, make, message) => rejects({ package: PKG.G, query: 'q.demo', accepted: make() }, message));
  it('wrong query, foreign package, identical recompilation', () => {
    rejects({ package: PKG.G, query: 'p.demo', accepted: a }, /belongs to query/);
    rejects({ package: PKG.H, query: 'q.demo', accepted: a }, /another package object/);
    rejects({ package: compiled('G'), query: 'q.demo', accepted: a }, /another package object/);
  });
  it('non-authentic package or malformed input', () => {
    rejects({ package: { ...PKG.G }, query: 'q.demo', accepted: a }, /CompiledPackage/);
    rejects({ package: PKG.G, query: 'q.demo', accepted: a, assertion: 'Denied' }, /unexpected input field assertion/);
    rejects({ package: PKG.G, query: 'q.demo', accepted: a, concept: { system: 'x', code: 'y' } }, /unexpected input field concept/);
    rejects({ package: PKG.G, accepted: a }, /missing input field/);
    rejects({ package: PKG.G, query: 1, accepted: a }, /query must be a string/);
  });
  it('the boundAcceptance error is kept as the cause', () => {
    let error: unknown;
    try {
      convert({ package: PKG.G, query: 'q.demo', accepted: { ...a } });
    } catch (e) {
      error = e;
    }
    expect((error as Error).cause).toBeInstanceOf(AssessmentValidationConfigurationError);
  });
  it('duplicate, rejected and malformed outcomes produce no evidence', () => {
    const v = validation('G', 'affirmed');
    const duplicate = validate({
      ...v,
      revisions: [expected('G', 'Affirmed')],
      registry: [
        { snapshotId: 'snap-1', contentDigest: N_DIGEST, parent: null, accepted: [] },
        { snapshotId: 'snap-2', contentDigest: { scheme: 'ppl-snapshot-content/0', sha256: '918849ab3de2e5f0a6d9857883eee0002f468eac0b89020c62c36e40474e8089' }, parent: 'snap-1', accepted: [{ requestId: 'req-g-1', responseId: 'resp-g-1', payloadDigest: sha({ requestId: 'req-g-1', responseId: 'resp-g-1', binding: binding('G'), answer: 'affirmed', actorId: ACTOR }) }] },
      ],
      snapshot: { ...JSON.parse(JSON.stringify(snapshot)), id: 'snap-2', coverage: snapshot.coverage.map((c) => ({ ...c, id: c.id.replace('snap-1', 'snap-2'), appliesTo: { snapshot: 'snap-2' } })) },
    });
    const rejected = validate(withTypedContent(validation('G', 'yes')));
    const malformed = validate(withTypedContent({ ...v, submission: { ...(v.submission as object), role: 'provider' } }));
    expect([duplicate.outcome, rejected.outcome, malformed.outcome]).toStrictEqual(['duplicate', 'rejected', 'malformed']);
    for (const r of [duplicate, rejected, malformed]) rejects({ package: PKG.G, query: 'q.demo', accepted: r }, /copied or fabricated/);
    // A success-shaped edit of a non-accepted outcome is still not accepted.
    rejects({ package: PKG.G, query: 'q.demo', accepted: { ...rejected, outcome: 'accepted' } });
  });
});

describe('immutability and caller data', () => {
  it('the record is detached and deep-frozen; the acceptance and package are unchanged', () => {
    const a = accept('H', 'denied');
    const before = JSON.stringify(a);
    const input = { package: PKG.H, query: 'q.demo', accepted: a };
    const r = convertTyped(input);
    expect(builtKind(r)).toBe('EvidenceRecord');
    const deepFrozen = (v: unknown): boolean => v === null || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));
    expect(deepFrozen(r)).toBe(true);
    expect(JSON.stringify(a)).toBe(before);
    expect(Object.isFrozen(input)).toBe(false);
    expect(r).not.toBe(convertTyped(input));
    expect(() => {
      (r as unknown as { assertion: string }).assertion = 'Affirmed';
    }).toThrow(TypeError);
  });
});
