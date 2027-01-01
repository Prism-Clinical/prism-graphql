/**
 * EXPERIMENTAL, NONCLINICAL. R8b: the encounter of origin through the provider-response loop (R7
 * §§3.5–3.6, §5.1 L1–L10, case 159; D-R7-5(a)). Expected values come from artifacts/R8b.md §3,
 * committed before implementation: record IDs and payload digests are hand-derived there from B2b §3
 * and B2a-P5, never taken from engine output. Every acceptance is a genuine public-validator result
 * on an authentic compiled package; no ownership is bypassed.
 *
 * The programs are compiled from text since P5.7: the R6 GERD companion (`programs/r6-gerd-education-companion.ppl`)
 * and changes to its text. The command line tests at the end still write a JSON program, because `try:ppl` reads
 * JSON until card P3.17. No test was dropped.
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  AssessmentConversionConfigurationError,
  AssessmentReevaluationConfigurationError,
  AssessmentSnapshotConfigurationError,
  AssessmentValidationConfigurationError,
  compileText,
  experimentalConvertAcceptedAssessment,
  experimentalNextAssessmentInput,
  experimentalReevaluateAssessmentTransition,
  experimentalValidateAssessmentResponse,
  type CompiledPackage,
} from '../index';
import { descriptorDigest } from '../assessment';
import { assessmentRequestRecord } from '../try/try-assess';
import { parseCases } from '../case/parse';
import { run as runCli } from '../try/try-ppl';
import { scenarioInput } from './support/scenario';
import { oldForm } from '../s1/payload';
import * as typed from './support/typed-records';
import { sha } from './support/digest';
import { selectForQueryTyped } from './support/typed-records';

type J = { [k: string]: any };
const ROOT = join(__dirname, '..', '..');
const read = (p: string): J => JSON.parse(readFileSync(p, 'utf8'));
const copy = <T>(v: T): T => JSON.parse(JSON.stringify(v));
const errorOf = (f: () => unknown): Error | null => {
  try {
    f();
    return null;
  } catch (e) {
    return e as Error;
  }
};
function compiled(p: string): CompiledPackage {
  const r = compileText(p, 'x.ppl');
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}

// ---------- programs (artifacts/R8b.md §3 base)
const Q = 'q.gerd.clinician-reported';
const QE = 'q.gerd.clinician-reported-eo';
const PKG_ID = 'trial.r6.gerd.education-companion';
const companionSource = readFileSync(join(ROOT, 'src', '__tests__', 'programs', 'r6-gerd-education-companion.ppl'), 'utf8');
/** `text` with `from` replaced by `to`. `from` must be written. */
const swap = (text: string, from: string, to: string): string => {
  if (!text.includes(from)) throw new Error(`${JSON.stringify(from)} is not written in the program`);
  return text.replace(from, to);
};
/** Records from any encounter of the episode count. */
const episodeOnly = (text: string) => swap(text, 'admit episode same, encounter same', 'admit episode same, encounter any');
const eoSource = episodeOnly(companionSource);
const C = compiled(companionSource);
const EO = compiled(eoSource);
/** One package holding both forms: the companion query and an episode-only twin under another ID. */
const MIX = compiled((() => {
  const evidence = companionSource.slice(companionSource.indexOf(`evidence "${Q}"`), companionSource.indexOf('define "p.gerd.clinician-reported"'));
  return swap(companionSource, evidence, `${evidence}${episodeOnly(evidence).replace(`evidence "${Q}"`, `evidence "${QE}"`)}`);
})());

// ---------- hand-derived expectations (artifacts/R8b.md §3)
// P4.3: the artifact has the rule digests of scheme /0. These are the same projections in scheme /1, hashed with cborg.
// The payload digests are the artifact's payloads in scheme /1 (P4.5), as the
// question digest and the record IDs are, all hashed with cborg.
const C_SHA = 'c1453073d05ea2e2768ca39e5e3a45855c2db5938f17217343ce517f6da8abff';
const EO_SHA = '052ea3c087c545c67246be2318949b3e33040a2d6d99b5a893b84d878bb765cd';
const DESCRIPTOR = { scheme: 'ppl-assessment-descriptor-digest/1', sha256: '08860b5c9c4f5c039050e88baa365ff02bf2df21cd11c2aa01be72ee2a406235' };
const LOCAL_1 = '4631be65516aa77e4497641ad54db01ebffacc896325c7c649e1b7e4b681ac32';
const LOCAL_2 = 'a13b30e975f1807ed575c40f6d896a289e3664f939d1eae23fc9c6cf2592fdce';
const PAYLOAD_EO_1 = '61be89826d63f8f534089db9dc490bacca4ffb73fdf80e8a6cb9ae02c29e0a2e';
const PAYLOAD_EO_2 = '05aa78a63e7740dc4bd8a2dfaf68ad456e2ff24dfc8ffc4e718bb1509006040c';
const KEY4 = { query: { package: PKG_ID, id: Q }, contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: EO_SHA }, subject: 'P1', episode: 'E1' };
const N1 = { known: 'N1' };
const N2 = { known: 'N2' };
const UNK = { unknown: ['Conflicting'] };
const UNK2 = { unknown: ['Missing'] };
/** The same-encounter control record (§1 baseline, snap-2 of the companion loop). */
const CONTROL_RECORD = {
  key: { source: 's-assess', localId: LOCAL_1 },
  revision: '1',
  recordType: 'demo-model/DemoAssessment@0.1',
  subject: 'P1',
  episode: 'E1',
  encounter: 'N1',
  concept: { system: 'trial-r6-cs', code: 'gerd-clinician-reported' },
  assertion: 'Affirmed',
  assertionKind: 'ClinicianDocumented',
  author: { actor: 'synthetic-provider-1', permissions: [] },
  provenance: { acquisition: 'req-1', sourceRecordRef: 'resp-1' },
};

// ---------- the loop, through public entry points
const START = scenarioInput(read(join(ROOT, 'try', 'assess', 'start.json'))).input as unknown as J;
const CHART = read(join(ROOT, 'try', 'assess', 'chart-snap-2.json'));
const ACTOR = read(join(ROOT, 'try', 'assess', 'actor.json'));
type Content = { revisions: J[]; retractions: J[]; snapshot: J };
const ROOT_CONTENT: Content = { revisions: START.revisions, retractions: START.retractions, snapshot: START.snapshot };
const digestOf = (c: Content) => ({ scheme: 'ppl-snapshot-content/1', sha256: sha({ scheme: 'ppl-snapshot-content/1', revisions: c.revisions, retractions: c.retractions, coverage: c.snapshot.coverage, failures: c.snapshot.failures, rejectedItems: c.snapshot.rejectedItems }) });
const ROOT_REGISTRY = [{ snapshotId: 'snap-1', contentDigest: digestOf(ROOT_CONTENT), parent: null, accepted: [] }];
const input = (content: Content, ctx: J, over: J = {}) => ({ subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: ctx, revisions: content.revisions, retractions: content.retractions, snapshot: content.snapshot, ...over });

/** A request through the runner's request facility: the key and the origin from one evaluation input. */
function issue(pkg: CompiledPackage, query: string, requestId: string, ctx: J, content: Content = ROOT_CONTENT): J {
  const n = typed.needTyped(pkg, query, input(content, ctx));
  if (n.need.kind !== 'evidence') throw new Error(`no evidence Need: ${JSON.stringify(n.need)}`);
  const decl = pkg.declarations.find((d) => d.id === query) as J;
  return assessmentRequestRecord(requestId, n.need.key, descriptorDigest(decl.assessment, (m) => { throw new Error(m); }), content.snapshot.id, ctx);
}
const submission = (r: J, responseId = 'resp-1', over: J = {}) => ({ envelope: 'ppl-assessment-response/1', requestId: r.requestId, responseId, binding: { needKey: r.needKey, descriptorDigest: r.descriptorDigest, originSnapshot: r.originSnapshot }, answer: 'affirmed', ...over });
/** P5.7a: snapshot content as the assessment functions take it since P3.15: typed records, retractions and statements. */
const typedSnapshot = (s: J) => ({ id: s.id, coverage: s.coverage.map(typed.typedCoverage), failures: s.failures.map(typed.typedFailure), rejectedItems: s.rejectedItems.map(typed.typedRejectedItem) });
const typedContent = (c: Content): Content => ({ revisions: c.revisions.map(typed.typedRecord), retractions: c.retractions.map(typed.typedRetraction), snapshot: typedSnapshot(c.snapshot) }) as unknown as Content;
const validate = (pkg: CompiledPackage, requests: J[], ctx: J, sub: unknown, s: { content?: Content; registry?: J[]; actor?: J; over?: J } = {}) =>
  experimentalValidateAssessmentResponse({ ...input(typedContent(s.content ?? ROOT_CONTENT), ctx, s.over), package: pkg, requests, registry: s.registry ?? ROOT_REGISTRY, actor: s.actor ?? ACTOR, submission: sub } as never) as J;
const harness = (id: string) => ({ id: `cov-assess-${id}`, appliesTo: { snapshot: id }, recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' });
const next = (id: string) => ({ id, coverage: [...CHART.coverage.map((c: J) => ({ ...c, id: `cov-chart-${id}`, appliesTo: { snapshot: id } })), harness(id)], failures: [], rejectedItems: [] });
const transition = (pkg: CompiledPackage, requests: J[], accepted: unknown[], parent: Content = ROOT_CONTENT, registry: J[] = ROOT_REGISTRY, id = 'snap-2') =>
  experimentalNextAssessmentInput({ package: pkg, parent: typedContent(parent), requests, registry, accepted, next: typedSnapshot(next(id)) } as never) as unknown as J;
/** The child as JSON content: typed answer records in their old form (card P3.15). */
const childOf = (t: J): Content => oldForm({ revisions: t.revisions, retractions: t.retractions, snapshot: t.snapshot }) as Content;
const reeval = (pkg: CompiledPackage, query: string, t: unknown, ctx: J, over: J = {}) =>
  experimentalReevaluateAssessmentTransition({ package: pkg, query, transition: t, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: ctx, ...over } as never) as unknown as J;
const need = (pkg: CompiledPackage, query: string, content: Content, ctx: J) => typed.needTyped(pkg, query, input(content, ctx)) as unknown as J;
const ev = (n: J) => n.queryEvidence.evidence as J;
const refs = (ids: J[]) => ids.map((n) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}`);
/** Typed records are read in their old form (card P3.15). */
const deep = (v: unknown) => JSON.stringify(oldForm(v));

/** One accepted episode-only answer (origin = validation = ctx) and its transition. */
function eoLoop(ctx: J, pkg: CompiledPackage = EO, query = Q) {
  const req = issue(pkg, query, 'req-1', ctx);
  const accepted = validate(pkg, [req], ctx, submission(req));
  const t = transition(pkg, [req], [accepted]);
  return { req, accepted, t, child: childOf(t) };
}

// ---------- 3.1 request issue
describe('R8b request issue (R7 §3.5)', () => {
  it('E-R1: an episode-only key gets originEncounter (known N1), last, from the same input; the key keeps four members', () => {
    const r = issue(EO, Q, 'req-1', N1);
    expect(Object.keys(r)).toEqual(['requestId', 'needKey', 'descriptorDigest', 'originSnapshot', 'originEncounter']);
    expect(r).toStrictEqual({ requestId: 'req-1', needKey: KEY4, descriptorDigest: DESCRIPTOR, originSnapshot: 'snap-1', originEncounter: N1 });
  });
  it('E-R2: an unknown context encounter is captured as unknown, causes preserved (no deferral, D-R7-3(ii))', () => {
    expect(issue(EO, Q, 'req-1', UNK).originEncounter).toStrictEqual(UNK);
  });
  it('E-R1 control: a same-encounter request record has no originEncounter member', () => {
    const r = issue(C, Q, 'req-1', N1);
    expect(Object.keys(r)).toEqual(['requestId', 'needKey', 'descriptorDigest', 'originSnapshot']);
    expect(r.needKey.encounter).toBe('N1');
  });
  it('E-R5: at N2 the same four-member key, origin N2 (case 155b)', () => {
    const r = issue(EO, Q, 'req-2', N2);
    expect([r.needKey, r.originEncounter]).toStrictEqual([KEY4, N2]);
  });
  it('the origin is a detached copy: changing the caller context afterwards changes nothing', () => {
    const ctx = { unknown: ['Conflicting'] };
    const r = issue(EO, Q, 'req-1', ctx);
    ctx.unknown.push('Missing');
    expect(r.originEncounter).toStrictEqual(UNK);
  });
});

// ---------- 3.2 B4
describe('R8b B4 step 1: trusted request pairing (L8 i–iii)', () => {
  const good = () => issue(EO, Q, 'req-1', N1);
  it.each([
    ['L8(i) four-member key without originEncounter', (r: J) => delete r.originEncounter, /requests\/0\/originEncounter: MissingMember/],
    ['L8(ii) five-member key with originEncounter', (r: J) => Object.assign(r, issue(C, Q, 'req-1', N1), { originEncounter: N1 }), /requests\/0\/originEncounter: UnexpectedMember/],
    ['L8(iii) known ""', (r: J) => (r.originEncounter = { known: '' }), /requests\/0\/originEncounter: .* not a well-formed encounter binding/],
    ['L8(iii) known " "', (r: J) => (r.originEncounter = { known: ' ' }), /not a well-formed encounter binding/],
    ['L8(iii) known 7', (r: J) => (r.originEncounter = { known: 7 }), /not a well-formed encounter binding/],
    ['L8(iii) unknown []', (r: J) => (r.originEncounter = { unknown: [] }), /not a well-formed encounter binding/],
    ['L8(iii) two members', (r: J) => (r.originEncounter = { known: 'N1', unknown: ['Missing'] }), /not a well-formed encounter binding/],
  ])('%s: configuration error at step 1, before the submission is read', (_n, edit, message) => {
    const r = good();
    edit(r);
    for (const sub of [submission(good()), 42]) {
      const e = errorOf(() => validate(EO, [r], N1, sub));
      expect(e).toBeInstanceOf(AssessmentValidationConfigurationError);
      expect(e!.message).toMatch(message);
    }
    // B6 shares the request parsing.
    const ok = validate(EO, [good()], N1, submission(good()));
    expect(errorOf(() => transition(EO, [r], [ok]))).toBeInstanceOf(AssessmentSnapshotConfigurationError);
  });
});

describe('R8b B4 steps 2 and 6: structure and encounter presence', () => {
  const eo = () => issue(EO, Q, 'req-1', N1);
  it('L8(iv): a binding carrying originEncounter is malformed UnexpectedMember', () => {
    const s = submission(eo());
    (s.binding as J).originEncounter = N1;
    expect(validate(EO, [eo()], N1, s)).toStrictEqual({ experimental: 'nonclinical-assessment-response-validation-v0', outcome: 'malformed', path: '/binding/originEncounter', problem: 'UnexpectedMember' });
  });
  it('S1: a four-member echo is structurally valid (accepted here)', () => {
    expect(validate(EO, [eo()], N1, submission(eo())).outcome).toBe('accepted');
  });
  it('S2: required key members are unchanged (missing episode first)', () => {
    const s = copy(submission(eo()));
    delete s.binding.needKey.episode;
    expect(validate(EO, [eo()], N1, s)).toMatchObject({ outcome: 'malformed', path: '/binding/needKey/episode', problem: 'MissingMember' });
  });
  it('S3: a present encounter must still be a string', () => {
    const s = submission(eo());
    s.binding.needKey = { ...s.binding.needKey, encounter: 7 };
    expect(validate(EO, [eo()], N1, s)).toMatchObject({ outcome: 'malformed', path: '/binding/needKey/encounter', problem: 'NotString' });
  });
  it('K1: four-member request, five-member echo → BindingMismatch [encounter]', () => {
    const s = submission(eo());
    s.binding.needKey = { ...s.binding.needKey, encounter: 'N1' };
    expect(validate(EO, [eo()], N1, s)).toMatchObject({ outcome: 'rejected', reason: 'BindingMismatch', components: ['encounter'] });
  });
  it('K2: five-member request, four-member echo → BindingMismatch [encounter]', () => {
    const r = issue(C, Q, 'req-1', N1);
    const s = submission(r);
    const { encounter: _e, ...k4 } = s.binding.needKey;
    s.binding.needKey = k4;
    expect(validate(C, [r], N1, s)).toMatchObject({ outcome: 'rejected', reason: 'BindingMismatch', components: ['encounter'] });
  });
});

describe('R8b B4 precedence', () => {
  it('P1–P3: after acceptance, replay decides before the binding (steps 4–5 before 6)', () => {
    const { req, t } = eoLoop(N1);
    const s = { content: childOf(t), registry: t.registry };
    const changed = submission(req);
    changed.binding.needKey = { ...changed.binding.needKey, encounter: 'N1' };
    expect(validate(EO, [req], N1, changed, s)).toMatchObject({ outcome: 'rejected', reason: 'ResponseIdCollision' });
    expect(validate(EO, [req], N1, submission(req), s)).toMatchObject({ outcome: 'duplicate', requestId: 'req-1', responseId: 'resp-1' });
    expect(validate(EO, [req], N1, { ...changed, responseId: 'resp-9' }, s)).toMatchObject({ outcome: 'rejected', reason: 'RequestAlreadyAnswered' });
  });
  it('L10a/b: a changed authored rule with an intact old binding is StaleContract (step 9), both directions', () => {
    const eo = issue(EO, Q, 'req-1', N1);
    expect(validate(C, [eo], N1, submission(eo))).toMatchObject({ outcome: 'rejected', reason: 'StaleContract' });
    const c = issue(C, Q, 'req-1', N1);
    expect(validate(EO, [c], N1, submission(c))).toMatchObject({ outcome: 'rejected', reason: 'StaleContract' });
  });
  it('P4: a stale snapshot is decided at step 11, before 12a', () => {
    const r0 = issue(MIX, Q, 'req-0', N1);
    const r1 = issue(MIX, QE, 'req-1', N1);
    const a0 = validate(MIX, [r0, r1], N1, submission(r0, 'resp-0'));
    const t = transition(MIX, [r0, r1], [a0]);
    expect(validate(MIX, [r0, r1], N2, submission(r1), { content: childOf(t), registry: t.registry })).toMatchObject({ outcome: 'rejected', reason: 'StaleSnapshot' });
  });
  it('P5, P6: 12a decides before authority (13) and the answer token (14)', () => {
    const r = issue(EO, Q, 'req-1', N1);
    expect(validate(EO, [r], N2, submission(r), { actor: { actorId: 'synthetic-provider-1', grants: [] } })).toMatchObject({ reason: 'OriginEncounterChanged' });
    expect(validate(EO, [r], N2, submission(r, 'resp-1', { answer: 'yes' }))).toMatchObject({ reason: 'OriginEncounterChanged' });
  });
  it('L7: subject and episode are decided at step 12 before 12a, also at another encounter', () => {
    const r = issue(EO, Q, 'req-1', N1);
    for (const ctx of [N1, N2]) {
      expect(validate(EO, [r], ctx, submission(r), { over: { subject: 'P2' } })).toMatchObject({ reason: 'NoCurrentNeed', current: { kind: 'evidence', differs: ['subject'] } });
      expect(validate(EO, [r], ctx, submission(r), { over: { contextEpisode: { known: 'E2' } } })).toMatchObject({ reason: 'NoCurrentNeed', current: { kind: 'evidence', differs: ['episode'] } });
      expect(validate(EO, [r], ctx, submission(r), { over: { contextEpisode: { unknown: ['Missing'] } } })).toMatchObject({ reason: 'NoCurrentNeed', current: { kind: 'deferred', unresolvedBindings: ['episode'] } });
    }
  });
});

describe('R8b B4 step 12: exact key shape, both directions (K3, K4)', () => {
  it('K3: a five-member request claiming the episode-only digest fails closed', () => {
    const c = issue(C, Q, 'req-1', N1);
    const forged = { ...c, needKey: { ...c.needKey, contractDigest: KEY4.contractDigest } };
    const e = errorOf(() => validate(EO, [forged], N1, submission(forged)));
    expect(e).toBeInstanceOf(AssessmentValidationConfigurationError);
    expect(e!.message).toMatch(/current Need key is episode-only/);
  });
  it('K4: a four-member request (with origin) claiming the same-encounter digest fails closed', () => {
    const eo = issue(EO, Q, 'req-1', N1);
    const forged = { ...eo, needKey: { ...eo.needKey, contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: C_SHA } } };
    const e = errorOf(() => validate(C, [forged], N1, submission(forged)));
    expect(e).toBeInstanceOf(AssessmentValidationConfigurationError);
    expect(e!.message).toMatch(/current Need key has an encounter member .* trusted request's key has none/);
  });
});

describe('R8b B4 step 12a: D-R7-5(a)', () => {
  const REJECTED = { experimental: 'nonclinical-assessment-response-validation-v0', outcome: 'rejected', reason: 'OriginEncounterChanged' };
  it('L1: known N1 → N1 accepted, origin carried after originSnapshot, payload digest as hand-derived', () => {
    const r = issue(EO, Q, 'req-1', N1);
    const a = validate(EO, [r], N1, submission(r));
    expect(Object.keys(a)).toEqual(['experimental', 'outcome', 'requestId', 'responseId', 'needKey', 'descriptorDigest', 'originSnapshot', 'originEncounter', 'actorId', 'answer', 'reportedAssertion', 'payloadDigest']);
    expect(a).toStrictEqual({ experimental: 'nonclinical-assessment-response-validation-v0', outcome: 'accepted', requestId: 'req-1', responseId: 'resp-1', needKey: KEY4, descriptorDigest: DESCRIPTOR, originSnapshot: 'snap-1', originEncounter: N1, actorId: 'synthetic-provider-1', answer: 'affirmed', reportedAssertion: 'Affirmed', payloadDigest: PAYLOAD_EO_1 });
  });
  it.each([
    ['L2 known N1 → known N2', N1, N2],
    ['L3 known N1 → unknown', N1, UNK2],
    ['L4 unknown → known N2 (never substituted)', UNK, N2],
  ])('%s: rejected OriginEncounterChanged, exactly', (_n, origin, validation) => {
    const r = issue(EO, Q, 'req-1', origin);
    expect(validate(EO, [r], validation, submission(r))).toStrictEqual(REJECTED);
  });
  it('L5: unknown → unknown accepted; causes are not compared and the request’s origin is preserved', () => {
    const r = issue(EO, Q, 'req-1', UNK);
    const a = validate(EO, [r], UNK2, submission(r));
    expect(a.outcome).toBe('accepted');
    expect(a.originEncounter).toStrictEqual(UNK);
  });
  it('L5c: a rejection changes nothing: requests, registry (ledger) and input deep-equal; nothing requested', () => {
    const r = issue(EO, Q, 'req-1', N1);
    const requests = [r];
    const registry = copy(ROOT_REGISTRY);
    const content = copy(ROOT_CONTENT);
    const before = deep({ requests, registry, content });
    expect(validate(EO, requests, N2, submission(r), { content, registry })).toStrictEqual(REJECTED);
    expect(deep({ requests, registry, content })).toBe(before);
    expect(requests.map((x) => x.requestId)).toEqual(['req-1']);
  });
  it('L5b: after L2, an explicit fresh request at N2 (req-2, same key, origin N2) is accepted and recorded at N2', () => {
    const r1 = issue(EO, Q, 'req-1', N1);
    const r2 = issue(EO, Q, 'req-2', N2);
    expect([r2.needKey, r2.originEncounter]).toStrictEqual([KEY4, N2]);
    const requests = [r1, r2];
    expect(validate(EO, requests, N2, submission(r1))).toStrictEqual(REJECTED);
    const a2 = validate(EO, requests, N2, submission(r2, 'resp-2'));
    expect([a2.outcome, a2.originEncounter, a2.payloadDigest]).toStrictEqual(['accepted', N2, PAYLOAD_EO_2]);
    const rec = oldForm(experimentalConvertAcceptedAssessment({ package: EO, query: Q, accepted: a2 })) as J;
    expect([rec.key.localId, rec.encounter, rec.provenance]).toStrictEqual([LOCAL_2, 'N2', { acquisition: 'req-2', sourceRecordRef: 'resp-2' }]);
  });
  it('P4.3: a request with a rule digest of scheme /0 is never current, whichever part of it is old', () => {
    const OLD = { scheme: 'ppl-query-contract-digest/0', sha256: '8a9b5a124b86c21f78fa6ef49227b9803825ec278df65f04922a388ba7310817' };
    const r = issue(EO, Q, 'req-1', N1);
    expect(r.needKey.contractDigest).toStrictEqual({ scheme: 'ppl-query-contract-digest/1', sha256: EO_SHA });
    for (const contractDigest of [OLD, { ...OLD, sha256: EO_SHA }, { scheme: 'ppl-query-contract-digest/1', sha256: OLD.sha256 }]) {
      const old = { ...r, needKey: { ...r.needKey, contractDigest } };
      expect(validate(EO, [old], N1, submission(old))).toMatchObject({ outcome: 'rejected', reason: 'StaleContract' });
    }
  });
  it('L6: same-encounter controls unchanged (no originEncounter; N2 and unknown not current)', () => {
    const r = issue(C, Q, 'req-1', N1);
    const a = validate(C, [r], N1, submission(r));
    expect(a.outcome).toBe('accepted');
    expect('originEncounter' in a).toBe(false);
    expect(a.payloadDigest).toBe('e710bd3d5d66b274ecfa85063c62f23c97716ac7248b58e0a5540023833f97f7');
    expect(validate(C, [r], N2, submission(r))).toMatchObject({ reason: 'NoCurrentNeed', current: { kind: 'evidence', differs: ['encounter'] } });
    expect(validate(C, [r], UNK, submission(r))).toMatchObject({ reason: 'NoCurrentNeed', current: { kind: 'deferred', unresolvedBindings: ['encounter'] } });
  });
});

// ---------- 3.3 B5
describe('R8b B5: the record encounter is the origin', () => {
  it('B5-1: L1 converts to the same-encounter control record, byte for byte', () => {
    const { accepted } = eoLoop(N1);
    expect(deep(experimentalConvertAcceptedAssessment({ package: EO, query: Q, accepted }))).toBe(deep(CONTROL_RECORD));
  });
  it('B5-2: an unknown origin omits the member; every other member and its order unchanged', () => {
    const { accepted } = eoLoop(UNK);
    const rec = oldForm(experimentalConvertAcceptedAssessment({ package: EO, query: Q, accepted })) as J;
    expect('encounter' in rec).toBe(false);
    const { encounter: _e, ...expected } = CONTROL_RECORD;
    expect(deep(rec)).toBe(deep(expected));
  });
  it('L8(v): a copied or edited acceptance is never bound', () => {
    const { accepted } = eoLoop(N1);
    for (const forged of [copy(accepted), { ...copy(accepted), originEncounter: N2 }]) {
      expect(errorOf(() => experimentalConvertAcceptedAssessment({ package: EO, query: Q, accepted: forged }))).toBeInstanceOf(AssessmentConversionConfigurationError);
    }
  });
});

// ---------- 3.4 B6
describe('R8b B6: request equality including the origin; record encounters', () => {
  it('B6-1 and B6-2: the child appends the converted record; the entry lists the acceptance', () => {
    const k = eoLoop(N1);
    expect(oldForm(k.t.revisions)).toStrictEqual([CONTROL_RECORD]);
    expect(k.t.entry.accepted).toStrictEqual([{ requestId: 'req-1', responseId: 'resp-1', payloadDigest: PAYLOAD_EO_1 }]);
    const u = eoLoop(UNK);
    expect('encounter' in (oldForm(u.t.revisions) as J[])[0]!).toBe(false);
  });
  it('L8(vi)a/b: an acceptance whose request record differs (origin or shape) is refused', () => {
    const { req, accepted } = eoLoop(N1);
    for (const r of [{ ...req, originEncounter: N2 }, issue(C, Q, 'req-1', N1)]) {
      const e = errorOf(() => transition(EO, [r], [accepted]));
      expect(e).toBeInstanceOf(AssessmentSnapshotConfigurationError);
      expect(e!.message).toMatch(/does not match the trusted request record/);
    }
  });
  /** A genuine first loop in MIX, its child tampered and re-fingerprinted, then a genuine follow-up acceptance appended onto it. */
  function tamperedFollowUp(firstQuery: string, firstCtx: J, edit: (r: J) => void, followCtx: J) {
    const r1 = issue(MIX, firstQuery, 'req-1', firstCtx);
    const t1 = transition(MIX, [r1], [validate(MIX, [r1], firstCtx, submission(r1))]);
    const child = copy(childOf(t1));
    edit(child.revisions[0]!);
    const registry = copy(t1.registry);
    registry[1].contentDigest = digestOf(child);
    const r2 = issue(MIX, Q, 'req-2', followCtx, child);
    const requests = [r1, r2];
    const a2 = validate(MIX, requests, followCtx, submission(r2, 'resp-2'), { content: child, registry });
    expect(a2.outcome).toBe('accepted');
    return errorOf(() => transition(MIX, requests, [a2], child, registry, 'snap-3'));
  }
  it.each([
    ['L8(vii)a episode-only origin N1, inherited record says N2', QE, N1, (r: J): void => void (r.encounter = 'N2'), N1, /has encounter "N2", but request "req-1" requires "N1"/],
    ['L8(vii)b unknown origin, inherited record says N1', QE, UNK, (r: J): void => void (r.encounter = 'N1'), N2, /has encounter "N1", but request "req-1" requires none \(unknown origin\)/],
    ['L8(vii)c same-encounter, inherited record says N2', Q, N1, (r: J): void => void (r.encounter = 'N2'), N1, /has encounter "N2", but request "req-1" requires "N1"/],
  ])('%s: configuration error', (_n, q, ctx, edit, follow, message) => {
    const e = tamperedFollowUp(q, ctx, edit, follow);
    expect(e).toBeInstanceOf(AssessmentSnapshotConfigurationError);
    expect(e!.message).toMatch(message);
  });
  it('B6-3: a mixed batch (five-member and four-member) appends both, each at its own encounter', () => {
    const ra = issue(MIX, Q, 'req-a', N1);
    const rb = issue(MIX, QE, 'req-b', N1);
    expect('originEncounter' in ra).toBe(false);
    expect(rb.originEncounter).toStrictEqual(N1);
    const aa = validate(MIX, [ra, rb], N1, submission(ra, 'resp-a'));
    const ab = validate(MIX, [ra, rb], N1, submission(rb, 'resp-b'));
    const t = transition(MIX, [ra, rb], [ab, aa]);
    expect((oldForm(t.revisions) as J[]).map((r: J) => [r.provenance.acquisition, r.encounter])).toEqual([['req-a', 'N1'], ['req-b', 'N1']]);
    expect(t.entry.accepted.map((a: J) => a.requestId)).toEqual(['req-a', 'req-b']);
    expect(reeval(MIX, Q, t, N1).responses.map((r: J) => r.requestId)).toEqual(['req-a']);
    expect(reeval(MIX, QE, t, N1).responses.map((r: J) => r.requestId)).toEqual(['req-b']);
    expect(errorOf(() => reeval(MIX, QE, t, N2))).toBeInstanceOf(AssessmentReevaluationConfigurationError);
  });
  it('B6-4: replaying the acceptance onto its own child is refused', () => {
    const { req, accepted, t } = eoLoop(N1);
    expect(errorOf(() => transition(EO, [req], [accepted], childOf(t), t.registry, 'snap-3'))).toBeInstanceOf(AssessmentSnapshotConfigurationError);
  });
});

// ---------- 3.5 B7
describe('R8b B7: the encounter test by key shape (R7 §3.6)', () => {
  it('L1-B7: ok at N1; before an evidence Need, after Known(true) and none', () => {
    const { t } = eoLoop(N1);
    const r = reeval(EO, Q, t, N1);
    expect(r.responses).toStrictEqual([{ requestId: 'req-1', responseId: 'resp-1', record: { source: 's-assess', localId: LOCAL_1, revision: '1' }, reportedAssertion: 'Affirmed', provenance: { acquisition: 'req-1', sourceRecordRef: 'resp-1' } }]);
    expect(r.before.need.need.kind).toBe('evidence');
    expect([ev(r.after.need).status, ev(r.after.need).value, r.after.need.need.kind]).toEqual(['Known', true, 'none']);
  });
  it.each([
    ['L1-B7x N2', N1, N2],
    ['L1-B7x unknown', N1, UNK],
    ['L5-B7x known N1 for an unknown origin (two absent values never match)', UNK, N1],
  ])('%s: configuration error', (_n, origin, ctx) => {
    const { t } = eoLoop(origin);
    const e = errorOf(() => reeval(EO, Q, t, ctx));
    expect(e).toBeInstanceOf(AssessmentReevaluationConfigurationError);
    expect(e!.message).toMatch(/no accepted response/);
  });
  it('L5-B7: an unknown origin matches an unknown context with other causes', () => {
    const { t } = eoLoop(UNK);
    expect(reeval(EO, Q, t, UNK2).responses).toHaveLength(1);
  });
  it('L7-B7: subject and episode tests unchanged', () => {
    const { t } = eoLoop(N1);
    expect(errorOf(() => reeval(EO, Q, t, N1, { subject: 'P2' }))).toBeInstanceOf(AssessmentReevaluationConfigurationError);
    expect(errorOf(() => reeval(EO, Q, t, N1, { contextEpisode: { known: 'E2' } }))).toBeInstanceOf(AssessmentReevaluationConfigurationError);
  });
  it('B7-C: a copied transition is never verified', () => {
    const { t } = eoLoop(N1);
    expect(errorOf(() => reeval(EO, Q, copy(t), N1))).toBeInstanceOf(AssessmentReevaluationConfigurationError);
  });
  it('L6-B7: same-encounter transition ok at N1 only', () => {
    const r = issue(C, Q, 'req-1', N1);
    const t = transition(C, [r], [validate(C, [r], N1, submission(r))]);
    expect(reeval(C, Q, t, N1).responses).toHaveLength(1);
    for (const ctx of [N2, UNK]) expect(errorOf(() => reeval(C, Q, t, ctx))).toBeInstanceOf(AssessmentReevaluationConfigurationError);
  });
});

// ---------- 3.6 case 159, later reuse and readers
describe('R8b case 159: answered at N1, reused at N2 by an ordinary evaluation', () => {
  const k = eoLoop(N1);
  it('159-chain: the child equals the same-encounter control snap-2 revisions; B7 at N1 as L1-B7', () => {
    expect(deep(k.child.revisions)).toBe(deep([CONTROL_RECORD]));
    expect(reeval(EO, Q, k.t, N1).after.need.need).toEqual({ kind: 'none' });
  });
  it('159b: under the episode-only reader at N2, Known(true), no Need; S3 encounter NotConsulted; the record says N1', () => {
    const n = need(EO, Q, k.child, N2);
    expect([ev(n).status, ev(n).value, refs(ev(n).supportingEvidenceIds)]).toEqual(['Known', true, [`s-assess/${LOCAL_1}@1`]]);
    expect(n.need).toEqual({ kind: 'none' });
    const s4 = selectForQueryTyped({ ...input(k.child, N2), package: EO, query: Q } as never) as J;
    expect(s4.keys[0].possibilities[0].rules.encounter).toEqual({ outcome: 'NotConsulted' });
    expect(k.child.revisions[0]!.encounter).toBe('N1');
  });
  it('159a: under the same-encounter reader at N2, Inadmissible and asked again, keyed N2', () => {
    const n = need(C, Q, k.child, N2);
    expect([ev(n).status, ev(n).causes, refs(ev(n).candidateEvidenceIds)]).toEqual(['Unresolved', ['Inadmissible'], [`s-assess/${LOCAL_1}@1`]]);
    expect([n.need.kind, n.need.key.contractDigest.sha256, n.need.key.encounter]).toEqual(['evidence', C_SHA, 'N2']);
  });
  it('159-B7: B7 for the N1 transition at N2 is a configuration error (not the reuse gate)', () => {
    expect(errorOf(() => reeval(EO, Q, k.t, N2))).toBeInstanceOf(AssessmentReevaluationConfigurationError);
  });
  it('159c(i): the companion without s-assess in its sources cannot see the answer', () => {
    const s = swap(swap(companionSource, `library "${PKG_ID}"`, 'library "trial.r7.gerd.undeclared-s-assess-control"'), "sources 's1', 's2', 's-assess'", "sources 's1', 's2'");
    const n = need(compiled(s), Q, k.child, N1);
    expect([ev(n).status, ev(n).causes, ev(n).candidateEvidenceIds, n.need.kind, n.need.causes]).toEqual(['Unresolved', ['Missing'], [], 'evidence', ['Missing']]);
  });
  it('159c(ii): the demo twin d-eo (other value set, sources s1/s2) has no candidate', () => {
    // The R8a d-eo program (episode-scope.test.ts), verbatim: other value set, sources s1/s2.
    const demo = compiled(`ppl 2
library "pkg.a" version '0'

definitions {
  codesystem "demo-cs": 'demo-cs'
  valueset "demo-vs/item-x": 'demo-vs/item-x' version '1'
  expansion "demo-vs/item-x" covers "demo-cs" codes { 'item-x' from "demo-cs" }
}

applicability "scope": true

evidence "q.demo"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "demo-vs/item-x"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented', 'PatientReport'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'

define "pv": "q.demo".value

finding "f": "pv"
  label 'Schematic finding (nonclinical)'
`);
    const n = need(demo, 'q.demo', k.child, N1);
    expect([ev(n).status, ev(n).causes, ev(n).candidateEvidenceIds]).toEqual(['Unresolved', ['Missing'], []]);
  });
  it('U1/U2: an unknown-origin record is Missing for the same-encounter reader and Known for the episode-only reader', () => {
    const u = eoLoop(UNK);
    const c = need(C, Q, u.child, N1);
    expect([ev(c).status, ev(c).causes, refs(ev(c).candidateEvidenceIds), c.need.kind, c.need.causes]).toEqual(['Unresolved', ['Missing'], [`s-assess/${LOCAL_1}@1`], 'evidence', ['Missing']]);
    const e = need(EO, Q, u.child, N2);
    expect([ev(e).status, ev(e).value]).toEqual(['Known', true]);
  });
  it('F1: the answer stays a reported assertion; derived results come only from the authored program', () => {
    const r = reeval(EO, Q, k.t, N1);
    // The acceptance, record and B7 response carry the reported assertion and no derived output.
    for (const v of [k.accepted, k.child.revisions[0], r.responses[0]]) expect(JSON.stringify(v)).not.toMatch(/"(decision|evidence|status|outputs)"/);
    expect([k.accepted.reportedAssertion, k.child.revisions[0]!.assertion, r.responses[0].reportedAssertion]).toEqual(['Affirmed', 'Affirmed', 'Affirmed']);
    // The derived predicate and recommendation come from the evaluation of the authored nodes over that record.
    const after = r.after.execution.outputs;
    expect([after['p.gerd.clinician-reported'].decision, refs(after['p.gerd.clinician-reported'].supportingEvidenceIds)]).toEqual([{ value: 'True' }, [`s-assess/${LOCAL_1}@1`]]);
    expect(r.before.execution.outputs['p.gerd.clinician-reported'].decision).not.toEqual({ value: 'True' });
  });
});

// ---------- 3.7 CLI loop
describe('R8b CLI (try:ppl request|respond)', () => {
  // The command reads the text program and case files (card P5.8), so the digests are those of the text above.
  let dir: string;
  let program: string;
  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'r8b-cli-'));
    program = join(dir, 'gerd-eo.ppl');
    writeFileSync(program, eoSource);
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const cli = (...args: string[]): { code: number; stdout: string; stderr: string } => runCli(args, ROOT) as never;
  const text = (path: string) => readFileSync(path, 'utf8');
  /** The starting case of the guide as a case of this program, at the given encounter and episode. */
  const scenario = (name: string, encounter: string, episode = "'E1'") => {
    const path = join(dir, `${name}.pplcase`);
    const start = swap(swap(text(join(ROOT, 'try', 'assess', 'start.pplcase')), '"trial.gerd.synthetic-assessment"', `"${PKG_ID}"`), "episode 'E1' encounter 'N1'", `episode ${episode} encounter ${encounter}`);
    writeFileSync(path, start);
    return path;
  };
  const AT_N1 = "'N1'";
  const snapshot = (state: string, id: string) => join(state, 'snapshots', `${id}.pplcase`);
  const response = (state: string) => join(state, 'response.pplcase');
  const caseOf = (path: string) => parseCases(text(path), path).tree!.cases[0]!;
  const files = (state: string) => [response(state), snapshot(state, 'snap-1')].map(text);
  function requested(name: string, encounter: string) {
    const state = join(dir, `state-${name}`);
    const r = cli('request', '--program', program, '--scenario', scenario(name, encounter), '--query', Q, '--request-id', 'req-1', '--state', state, '--json');
    expect(r.code).toBe(0);
    return state;
  }
  const CHART_LINE = "  coverage Tuple { id: 'cov-chart-snap-2', appliesTo: 'snap-2', recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: { 's1', 's2' }, status: 'Complete', attestedBy: 'demo-adapter@1' }\n";
  /** The response case edited as the guide says: the answer, the next snapshot and the chart's statements. */
  const answer = (state: string, o: { chart?: string; next?: string; edit?: (response: string) => string } = {}) => {
    const edited = swap(swap(text(response(state)), 'answer: malformed null', "answer: 'affirmed'"), "snapshot 'snap-1-next'\n", `snapshot '${o.next ?? 'snap-2'}'\n${o.chart ?? CHART_LINE}`);
    writeFileSync(response(state), (o.edit ?? ((r) => r))(edited));
  };
  const respond = (state: string): { code: number; stdout: string; stderr: string } => cli('respond', '--program', program, '--state', state, '--response', response(state), '--json');

  it('CLI-1: EO at N1 — request (E-R1), respond (B5-1), duplicate (exit 4, nothing written)', () => {
    const state = requested('n1', AT_N1);
    expect(caseOf(snapshot(state, 'snap-1')).requests.map((r) => r.built)).toStrictEqual([{ requestId: 'req-1', needKey: KEY4, descriptorDigest: DESCRIPTOR, originSnapshot: 'snap-1', originEncounter: N1 }]);
    expect((caseOf(response(state)).answers[0]!.built as J).binding).toStrictEqual({ needKey: KEY4, descriptorDigest: DESCRIPTOR, originSnapshot: 'snap-1' });
    answer(state);
    const j = JSON.parse(respond(state).stdout);
    expect([j.exitCode, j.outcome, j.response.originEncounter, j.reevaluation.after.need.need.kind]).toEqual([0, 'accepted', N1, 'none']);
    const snap2 = caseOf(snapshot(state, 'snap-2'));
    expect(deep(snap2.records.map((r) => r.built).filter((r) => r!.key.source === 's-assess'))).toBe(deep([CONTROL_RECORD]));
    expect((snap2.registry[0]!.built as J).accepted).toStrictEqual([{ requestId: 'req-1', responseId: 'resp-1', payloadDigest: PAYLOAD_EO_1 }]);
    const before = readdirSync(join(state, 'snapshots')).map((name) => text(join(state, 'snapshots', name)));
    writeFileSync(response(state), text(response(state)).replace(/snap-2/g, 'snap-3'));
    const d = respond(state);
    expect([d.code, JSON.parse(d.stdout).outcome]).toEqual([4, 'duplicate']);
    expect(readdirSync(join(state, 'snapshots')).map((name) => text(join(state, 'snapshots', name)))).toEqual(before);
  });
  it('CLI-2: EO at an unknown encounter — origin unknown (E-R2), record without encounter (B5-2)', () => {
    const state = requested('unk', 'unknown because Conflicting');
    expect((caseOf(snapshot(state, 'snap-1')).requests[0]!.built as J).originEncounter).toStrictEqual(UNK);
    answer(state);
    const r = respond(state);
    expect(r.code).toBe(0);
    const rec = oldForm(caseOf(snapshot(state, 'snap-2')).records.map((x) => x.built).find((x) => x!.key.source === 's-assess')) as J;
    expect('encounter' in rec).toBe(false);
  });
  it('CLI-3: a responder-supplied origin is malformed; state files unchanged', () => {
    const state = requested('mal', AT_N1);
    answer(state, { edit: (r) => swap(r, "originSnapshot: 'snap-1' }", "originSnapshot: 'snap-1', originEncounter: Tuple { known: 'N1' } }") });
    const before = files(state);
    const r = respond(state);
    expect([r.code, JSON.parse(r.stdout).outcome, JSON.parse(r.stdout).response.problem]).toEqual([4, 'malformed', 'UnexpectedMember']);
    expect(files(state)).toEqual(before);
  });
  it('CLI-4: a request record without its origin is a configuration error; nothing written', () => {
    const state = requested('noorigin', AT_N1);
    writeFileSync(snapshot(state, 'snap-1'), swap(text(snapshot(state, 'snap-1')), ", originEncounter: Tuple { known: 'N1' } }\n", ' }\n'));
    answer(state);
    const before = files(state);
    const r = respond(state);
    expect(r.code).toBe(3);
    expect(r.stderr).toMatch(/originEncounter: MissingMember/);
    expect(files(state)).toEqual(before);
  });
  it('E-R4: an unknown episode defers; no request, nothing written', () => {
    const state = join(dir, 'state-epi');
    const r = cli('request', '--program', program, '--scenario', scenario('epi', AT_N1, 'unknown because Missing'), '--query', Q, '--request-id', 'req-1', '--state', state, '--json');
    expect([r.code, JSON.parse(r.stdout).reason]).toEqual([4, 'NeedDeferred']);
    expect(errorOf(() => readdirSync(state))).not.toBeNull();
  });
  it('CHART: without new chart coverage the answer stays InsufficientEvidence (PA-005 shape)', () => {
    const state = requested('chart', AT_N1);
    answer(state, { chart: '' });
    const j = JSON.parse(respond(state).stdout);
    expect(j.outcome).toBe('accepted');
    expect(j.reevaluation.after.need.need).toMatchObject({ kind: 'evidence', causes: ['InsufficientEvidence'] });
    expect((oldForm(caseOf(snapshot(state, 'snap-2')).coverage.map((c) => c.built)) as J[]).map((c) => c.attestedBy)).toStrictEqual(['assessment-harness@1']);
  });
  it('text output names the origin for an episode-only request; same-encounter text is unchanged (byte checks: artifact §6)', () => {
    const state = join(dir, 'state-text');
    const r = cli('request', '--program', program, '--scenario', scenario('text', AT_N1), '--query', Q, '--request-id', 'req-1', '--state', state);
    expect(r.stdout).toMatch(/"P1" "E1" \(episode-only; origin encounter \{"known":"N1"\}\), origin snapshot snap-1/);
  });
});
