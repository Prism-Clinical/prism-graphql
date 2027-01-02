/**
 * EXPERIMENTAL, NONCLINICAL. Accepted response → evidence record (provider-assessment-loop B5).
 *
 * Expected records are written out from B2b §3 (field values, published G/H `localId`s), not taken
 * from converter output. Every acceptance is a genuine one, produced by B4's public validator.
 * Converter only: no snapshot, coverage, registration or evaluation is exercised (B6/B7).
 *
 * The two programs are compiled from text since P5.7: `try/gerd/synthetic.ppl` and its UTI twin. No test changed.
 */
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
import { sha } from './support/digest';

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


// ---------- B2a/B2b values (contract digests in scheme /1 since P4.3; the artifacts have them in /0)

const SPEC = {
  G: { package: 'trial.gerd.synthetic-assessment', contract: 'fe760e20d38b99230f25cd47959b83a9089a70ede25e46eb469951f6937eed27', descriptor: 'c0a39900ea00847e6b48ec8eb4f7a048bcb3dec8c0d251fd9419061d96e7cc55', requestId: 'req-g-1', responseId: 'resp-g-1' },
  H: { package: 'trial.uti.synthetic-symptom-absence', contract: 'e69d4cf1c1279195bd4fc55ea4c676a8dd618503109a798dfc471f29a70a2da1', descriptor: '4b0fd3f7a9703feb7139b3456b7a40df97b1ea4b4b86321896bb1ba1678035bb', requestId: 'req-h-1', responseId: 'resp-h-1' },
};
/** B2b §3, in scheme /1 (P4.5), hashed with cborg and not with this library. */
const LOCAL_ID = { G: 'd34fa0c767b48688db79c7c1b116eb287fcd7441a2cdb9cb40ee78913bb31cce', H: '186f45f33d34d5cd77b816d27c266ae93ade528965c5c2553e3e241065f8abcb' };
const T = 'demo-model/DemoAssessment@0.1';
const ACTOR = 'synthetic-provider-1';

const snapshot = { id: 'snap-1', coverage: [
  { id: 'cov-chart-snap-1', appliesTo: { snapshot: 'snap-1' }, recordType: T, subject: 'P1', sources: ['s1', 's2'], status: 'Complete', attestedBy: 'demo-adapter@1' },
  { id: 'cov-resp-snap-1', appliesTo: { snapshot: 'snap-1' }, recordType: T, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' },
], failures: [], rejectedItems: [] };
const N_DIGEST = { scheme: 'ppl-snapshot-content/1', sha256: 'b8f323ea79cb9207266721358dc2bdc734127fbec615a5401eed00764477432f' }; // B2b §7, in scheme /1 (P4.5), hashed with cborg

const binding = (p: P) => ({
  needKey: { query: { package: SPEC[p].package, id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: SPEC[p].contract }, subject: 'P1', episode: 'E1', encounter: 'N1' },
  descriptorDigest: { scheme: 'ppl-assessment-descriptor-digest/1', sha256: SPEC[p].descriptor },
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
    submission: { envelope: 'ppl-assessment-response/1', requestId, responseId: ids.responseId ?? SPEC[p].responseId, binding: binding(p), answer },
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
    for (const p of ['G', 'H'] as const) expect(sha({ scheme: 'ppl-assessment-response-record/1', requestId: SPEC[p].requestId, responseId: SPEC[p].responseId })).toBe(LOCAL_ID[p]);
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
    const digest = (record: unknown) => sha({ scheme: 'ppl-snapshot-content/1', revisions: [record], retractions: [], coverage: snap2, failures: [], rejectedItems: [] });
    expect(digest(convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed') }))).toBe('2fe56c312833206f43d2210992a5618bec7766d90d3c07718e845fab123d99ad');
    const h = digest(convert({ package: PKG.H, query: 'q.demo', accepted: accept('H', 'denied') }));
    expect(h).toBe('cc2ea95b079100beb754f504cd9a87bff6b8738770ca29a6dd42965ca1bf7494');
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
    expect(resp.key.localId).toBe(sha({ scheme: 'ppl-assessment-response-record/1', requestId: 'req-g-1', responseId: 'resp-g-2' }));
  });
  it('IDs that collide under delimiter concatenation stay distinct', () => {
    const a = { requestId: 'r:1', responseId: '2' };
    const b = { requestId: 'r', responseId: '1:2' };
    expect(`${a.requestId}:${a.responseId}`).toBe(`${b.requestId}:${b.responseId}`);
    const ra = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed', a) });
    const rb = convert({ package: PKG.G, query: 'q.demo', accepted: accept('G', 'affirmed', b) });
    expect(ra.key.localId).not.toBe(rb.key.localId);
    expect(ra.key.localId).toBe(sha({ scheme: 'ppl-assessment-response-record/1', ...a }));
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
    const duplicate = validate(withTypedContent({
      ...v,
      revisions: [expected('G', 'Affirmed')] as never,
      registry: [
        { snapshotId: 'snap-1', contentDigest: N_DIGEST, parent: null, accepted: [] },
        { snapshotId: 'snap-2', contentDigest: { scheme: 'ppl-snapshot-content/1', sha256: '2fe56c312833206f43d2210992a5618bec7766d90d3c07718e845fab123d99ad' }, parent: 'snap-1', accepted: [{ requestId: 'req-g-1', responseId: 'resp-g-1', payloadDigest: sha({ scheme: 'ppl-assessment-response/1', requestId: 'req-g-1', responseId: 'resp-g-1', binding: binding('G'), answer: 'affirmed', actorId: ACTOR }) }] },
      ],
      snapshot: { ...JSON.parse(JSON.stringify(snapshot)), id: 'snap-2', coverage: snapshot.coverage.map((c) => ({ ...c, id: c.id.replace('snap-1', 'snap-2'), appliesTo: { snapshot: 'snap-2' } })) },
    }));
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
