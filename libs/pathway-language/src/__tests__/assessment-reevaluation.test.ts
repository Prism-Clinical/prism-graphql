/**
 * EXPERIMENTAL, NONCLINICAL. Before/after reevaluation of a verified assessment transition
 * (provider-assessment-loop B7).
 *
 * Successful paths use genuine B4 acceptances and B6-built transitions through the public API.
 * Expected outcomes are written from A2/A3 and B2b §8 (W0–W5), not read from the implementation.
 * Lower-level fault controls (records B5/B6 cannot produce, stale statements B6 rejects) call the
 * existing executor directly and are labelled as such. No CLI or end-to-end harness coverage (B8).
 *
 * The programs are compiled from text since P5.7 (`try/gerd/synthetic.ppl`, its UTI twin and the GERD source
 * preview), and each changed program is a change to that text. No test was dropped.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AssessmentReevaluationConfigurationError,
  AssessmentSnapshotConfigurationError,
  compileText,
  compileTextPreview,
  experimentalExecuteFromRecords,
  experimentalNextAssessmentInput as nextInput,
  experimentalQueryNeedFromRecords,
  experimentalReevaluateAssessmentTransition as reevaluate,
  experimentalValidateAssessmentResponse as validate,
  type AssessmentValidationInput,
  type CompiledPackage,
} from '../index';
import { demo, gerd, uti } from './support/programs';
import { absent, buildContext, buildCoverage, buildRecord, buildSnapshot, builtKind, present } from '../record/build';
import { oldForm } from '../s1/payload';
import * as typed from './support/typed-records';
import { isRefused, readMoment } from '../time';

const ROOT = join(__dirname, '../..');
type P = 'G' | 'H';
const source = (p: P): string => (p === 'G' ? gerd() : uti());
function compiled(src: string): CompiledPackage {
  const r = compileText(src, 'x.ppl');
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
const PKG = { G: compiled(source('G')), H: compiled(source('H')) };

const sorted = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(sorted).join(',')}]` : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${sorted((v as Record<string, unknown>)[k])}`).join(',')}}` : JSON.stringify(v);
const sha = (v: unknown) => createHash('sha256').update(sorted(v), 'utf8').digest('hex');
/** Typed records are read in their old form (card P3.15). */
const json = <T>(v: T): T => JSON.parse(JSON.stringify(oldForm(v)));

/** P5.7a: the engine is run through the typed entry point, on the test's JSON records as typed records. */
const execute = (pkg: CompiledPackage, raw: unknown) => typed.executeTyped(pkg, raw as never);
/** The same for the Need of one query (P5.7b). */
const queryNeed = (input: { package: unknown; query: string; [k: string]: unknown }) => typed.needTyped(input.package as CompiledPackage, input.query, input);
type Json = { [k: string]: any };
/** The statements of a snapshot as typed statements. */
const typedSnapshot = (s: Json) => ({ id: s.id, coverage: s.coverage.map(typed.typedCoverage), failures: s.failures.map(typed.typedFailure), rejectedItems: s.rejectedItems.map(typed.typedRejectedItem) });
/** Snapshot content as the assessment functions take it since P3.15: typed records, retractions and statements. */
const typedContent = (c: Json) => ({ revisions: c.revisions.map(typed.typedRecord), retractions: c.retractions.map(typed.typedRetraction), snapshot: typedSnapshot(c.snapshot) });

// ---------- B2a/B2b values (contract digests in scheme /1 since P4.3; the artifacts have them in /0)

const SPEC = {
  G: { package: 'trial.gerd.synthetic-assessment', contract: 'ee72a384c6fa23226bcab47d910d0ec7d2e9f6c6c24d7dd77547d3ec1609079b', descriptor: '7dcc3fdef33a628efdd4fa9960eb6c48d69e60ee79fb4075eb14a4e91c309d07', requestId: 'req-g-1', responseId: 'resp-g-1' },
  H: { package: 'trial.uti.synthetic-symptom-absence', contract: '2707fd933b80c5327137b330d867b64b90c9d1359f9898e8ac6df12684e0c289', descriptor: '407d1a0ce6fbddc8e2ad07275af36d4b7bc72d1d724c8d2972e1be753b1f3ee1', requestId: 'req-h-1', responseId: 'resp-h-1' },
};
const T = 'demo-model/DemoAssessment@0.1';
const ACTOR = 'synthetic-provider-1';
const E1 = { known: 'E1' };
const N1 = { known: 'N1' };

const chart = (snap: string, status = 'Complete') => ({ id: `cov-chart-${snap}`, appliesTo: { snapshot: snap }, recordType: T, subject: 'P1', sources: ['s1', 's2'], status, attestedBy: 'demo-adapter@1' });
const harness = (snap: string) => ({ id: `cov-resp-${snap}`, appliesTo: { snapshot: snap }, recordType: T, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' });
const statements = (id: string, coverage: unknown[] = [chart(id), harness(id)]) => ({ id, coverage, failures: [] as unknown[], rejectedItems: [] as unknown[] });
interface Content {
  revisions: unknown[];
  retractions: unknown[];
  snapshot: ReturnType<typeof statements>;
}
const content = (id: string, revisions: unknown[] = [], coverage?: unknown[]): Content => ({ revisions, retractions: [], snapshot: statements(id, coverage) });
const digestOf = (c: Content) => ({ scheme: 'ppl-snapshot-content/0', sha256: sha({ scheme: 'ppl-snapshot-content/0', revisions: c.revisions, retractions: c.retractions, coverage: c.snapshot.coverage, failures: c.snapshot.failures, rejectedItems: c.snapshot.rejectedItems }) });
const localId = (requestId: string, responseId: string) => sha({ scheme: 'ppl-assessment-response-record/0', requestId, responseId });
/** B2b §3 record identity in the engine's NodeRef form. */
const ref = (p: P) => ({ revision: { source: 's-assess', localId: localId(SPEC[p].requestId, SPEC[p].responseId), revision: '1' } });
const chartRecord = (id: string, assertion: string) => ({
  key: { source: 's1', localId: id }, revision: '1', recordType: T, subject: 'P1', episode: 'E1', encounter: 'N1', concept: { system: 'demo-cs', code: 'item-x' },
  assertion, assertionKind: 'ClinicianDocumented', author: { actor: 'u1', permissions: [] }, provenance: { acquisition: 'a0', sourceRecordRef: `s1:${id}:1` },
});
const chartRef = (id: string) => ({ revision: { source: 's1', localId: id, revision: '1' } });

const needKey = (p: P, contract = SPEC[p].contract, pkgId = SPEC[p].package) => ({ query: { package: pkgId, id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: contract }, subject: 'P1', episode: 'E1', encounter: 'N1' });
const request = (p: P, key = needKey(p)) => ({ requestId: SPEC[p].requestId, needKey: key, descriptorDigest: { scheme: 'ppl-assessment-descriptor-digest/0', sha256: SPEC[p].descriptor }, originSnapshot: 'snap-1' });

interface Loop {
  pkg: CompiledPackage;
  parent: Content;
  requests: unknown[];
  registry: unknown[];
}
const loop = (p: P, parent: Content = content('snap-1'), pkg = PKG[p], req: unknown = request(p)): Loop => ({ pkg, parent, requests: [req], registry: [{ snapshotId: 'snap-1', contentDigest: digestOf(parent), parent: null, accepted: [] }] });

function validation(p: P, l: Loop, answer: string, over: object = {}) {
  const r = l.requests[0] as ReturnType<typeof request>;
  return validate({
    package: l.pkg, subject: 'P1', contextEpisode: E1, contextEncounter: N1,
    ...typedContent(json({ ...l.parent, retractions: [] })), requests: json(l.requests), registry: json(l.registry),
    actor: { actorId: ACTOR, grants: [{ action: 'respond-assessment', subject: 'P1' }] },
    submission: { envelope: 'ppl-assessment-response/0', requestId: r.requestId, responseId: SPEC[p].responseId, binding: { needKey: r.needKey, descriptorDigest: r.descriptorDigest, originSnapshot: 'snap-1' }, answer },
    ...over,
  } as AssessmentValidationInput);
}
/** A genuine B4 acceptance turned into a B6 transition. */
function transition(p: P, answer: string, l: Loop = loop(p), next = statements('snap-2')) {
  const a = validation(p, l, answer);
  if (a.outcome !== 'accepted') throw new Error(JSON.stringify(a));
  return nextInput({ package: l.pkg, parent: typedContent(json(l.parent)), requests: json(l.requests), registry: json(l.registry), accepted: [a], next: typedSnapshot(next) } as never);
}
const run = (p: P, t: unknown, over: object = {}, pkg = PKG[p]) => reevaluate({ package: pkg, query: 'q.demo', transition: t, subject: 'P1', contextEpisode: E1, contextEncounter: N1, ...over } as never);
const rejects = (f: () => unknown, message: RegExp) => {
  expect(f).toThrow(AssessmentReevaluationConfigurationError);
  expect(f).toThrow(message);
};
const out = (r: { execution: { outputs: Record<string, unknown> } }, id: string) => json(r.execution.outputs[id]);
const known = (value: boolean, support: unknown[]) => ({ status: 'Known', value, supportingEvidenceIds: support });
const decided = (v: 'True' | 'False', support: unknown[]) => ({ status: { value: v }, supportingEvidenceIds: support });

// ---------- W0–W2: the specified transitions (PA-001..004)

describe('before/after for both programs (W0–W2)', () => {
  it.each(['G', 'H'] as const)('%s before: Unknown(Missing) and the current evidence Need for the request key (PA-001)', (p) => {
    const r = run(p, transition(p, 'affirmed'));
    expect(json(r.before.execution.outputs['q.demo'])).toStrictEqual({ evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] }, origin: 'computed' });
    expect(out(r.before, 'f.demo')).toStrictEqual({ status: { value: 'Unknown', causes: ['Missing'] }, candidateEvidenceIds: [] });
    expect(json(r.before.need.need)).toStrictEqual({ kind: 'evidence', key: needKey(p), causes: ['Missing'] });
    expect([r.parent, r.child, r.before.snapshot, r.after.snapshot]).toStrictEqual(['snap-1', 'snap-2', 'snap-1', 'snap-2']);
    expect(json(r.query)).toStrictEqual({ package: SPEC[p].package, id: 'q.demo' });
    expect(json(r.contractDigest)).toStrictEqual({ scheme: 'ppl-query-contract-digest/1', sha256: SPEC[p].contract });
  });
  it.each([
    ['G', 'affirmed', 'Affirmed', true, 'True'],
    ['H', 'affirmed', 'Affirmed', false, 'False'],
    ['G', 'denied', 'Denied', false, 'False'],
    ['H', 'denied', 'Denied', true, 'True'],
  ] as const)('%s %s: recorded %s → query Known(%s) → Finding %s from the authored criteria (PA-002/003)', (p, answer, assertion, value, finding) => {
    const r = run(p, transition(p, answer));
    expect(json(r.responses)).toStrictEqual([{ requestId: SPEC[p].requestId, responseId: SPEC[p].responseId, record: ref(p).revision, reportedAssertion: assertion, provenance: { acquisition: SPEC[p].requestId, sourceRecordRef: SPEC[p].responseId } }]);
    const ev = r.after.execution.outputs['q.demo'] as { evidence: Record<string, unknown> };
    expect(json({ ...ev.evidence, provenance: undefined })).toStrictEqual(known(value, [ref(p)]));
    expect(out(r.after, 'f.demo')).toStrictEqual(decided(finding, [ref(p)]));
    // A current `none`, not a historical "satisfied" event.
    expect(json(r.after.need.need)).toStrictEqual({ kind: 'none' });
    expect(r.notClaimed).toContain('NeedSatisfaction');
  });
  it('request/response provenance can be followed to the supporting evidence record', () => {
    const t = transition('G', 'affirmed');
    const r = run('G', t);
    const [resp] = r.responses;
    const ev = (r.after.execution.outputs['q.demo'] as unknown as { evidence: { supportingEvidenceIds: unknown[]; provenance: { ref: unknown; occurrences: unknown[] }[] } }).evidence;
    expect(json(ev.supportingEvidenceIds)).toStrictEqual([{ revision: resp!.record }]);
    expect(json(ev.provenance)).toStrictEqual([{ ref: { revision: resp!.record }, occurrences: [resp!.provenance] }]);
    const rec = (json(t.revisions) as unknown as { key: { source: string; localId: string }; provenance: unknown }[]).find((x) => x.key.localId === resp!.record.localId);
    expect(json(rec!.provenance)).toStrictEqual({ acquisition: 'req-g-1', sourceRecordRef: 'resp-g-1' });
    expect(json(r.after.need.queryEvidence.evidence)).toStrictEqual(json(ev));
  });
  it('repeated evaluation of unchanged inputs is deterministic; the Need key is unchanged and equals a fresh evaluation of N (PA-004)', () => {
    const t = transition('H', 'denied');
    const one = run('H', t);
    const two = run('H', t);
    expect(JSON.stringify(two)).toBe(JSON.stringify(one));
    expect(two).not.toBe(one);
    expect(two.before.execution).not.toBe(one.before.execution);
    const fresh = queryNeed({ package: PKG.H, query: 'q.demo', subject: 'P1', contextEpisode: E1, contextEncounter: N1, ...json(content('snap-1')) } as never);
    expect(json(fresh.need)).toStrictEqual(json(one.before.need.need));
  });
});

// ---------- valid answers that leave uncertainty (PA-005/006/008)

describe('a valid answer can leave the query unresolved', () => {
  it.each(['G', 'H'] as const)('%s: no new chart coverage → InsufficientEvidence despite a valid answer and harness coverage (PA-005, W3)', (p) => {
    const r = run(p, transition(p, 'affirmed', loop(p), statements('snap-2', [harness('snap-2')])));
    expect(json(r.after.execution.outputs['q.demo'])).toStrictEqual({ evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: [ref(p)] }, origin: 'computed' });
    expect(out(r.after, 'f.demo')).toStrictEqual({ status: { value: 'Unknown', causes: ['InsufficientEvidence'] }, candidateEvidenceIds: [ref(p)] });
    expect(json(r.after.need.need)).toStrictEqual({ kind: 'evidence', key: needKey(p), causes: ['InsufficientEvidence'] });
    expect(r.responses).toHaveLength(1);
  });
  it('PA-006 boundary: B6 rejects a carried snap-1 statement; the evaluator control shows it is not current (evaluator-level)', () => {
    expect(() => transition('G', 'affirmed', loop('G'), statements('snap-2', [chart('snap-1'), harness('snap-2')]))).toThrow(AssessmentSnapshotConfigurationError);
    // Lower-level control, not a B6-produced snapshot (B2b W4).
    const t = transition('G', 'affirmed', loop('G'), statements('snap-2', [harness('snap-2')]));
    const r = execute(PKG.G, { subject: 'P1', contextEpisode: E1, contextEncounter: N1, revisions: json(t.revisions), retractions: [], snapshot: statements('snap-2', [chart('snap-1'), harness('snap-2')]) } as never);
    expect(json((r.outputs['q.demo'] as { evidence: unknown }).evidence)).toStrictEqual({ status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: [ref('G')] });
  });
  it.each(['G', 'H'] as const)('%s: chart conflict stays; the answer overrides nothing (PA-008, W5)', (p) => {
    const parent = content('snap-1', [chartRecord('r1', 'Affirmed')], [chart('snap-1', 'Incomplete'), harness('snap-1')]);
    const r = run(p, transition(p, 'denied', loop(p, parent)));
    expect(json(r.before.execution.outputs['q.demo'])).toStrictEqual({ evidence: { status: 'Unresolved', causes: ['InsufficientEvidence'], candidateEvidenceIds: [chartRef('r1')] }, origin: 'computed' });
    const after = (r.after.execution.outputs['q.demo'] as unknown as { evidence: { status: string; causes: string[]; candidateEvidenceIds: unknown[] } }).evidence;
    expect(after.status).toBe('Unresolved');
    expect(json(after.causes)).toStrictEqual(['Conflicting']);
    expect(json(after.candidateEvidenceIds)).toStrictEqual(json([ref(p), chartRef('r1')].sort((a, b) => (a.revision.source < b.revision.source ? -1 : 1))));
    expect((out(r.after, 'f.demo') as { status: { value: string } }).status.value).toBe('Unknown');
    expect(json(r.after.need.need)).toMatchObject({ kind: 'evidence', key: needKey(p), causes: ['Conflicting'] });
  });
});

// ---------- dependency, shared evidence, bindings, preview

describe('dependencies and program boundaries', () => {
  it('an unrelated unresolved dependency is not cleared by answering the selected query', () => {
    // The GERD program with a second evidence statement `q.other` about another code, which the finding also reads.
    const g = source('G');
    const evidence = g.slice(g.indexOf('evidence "q.demo"'), g.indexOf('define "p.demo"'));
    const other = evidence
      .replace('evidence "q.demo"', 'evidence "q.other"')
      .replace("sources 's1', 's2', 's-assess'", "sources 's1', 's2'")
      .replace('concept in "demo-vs/item-x"', 'concept in "demo-vs/item-y"')
      .replace(/ {2}ask clinician '[^']*'\n {4}answers 'Affirmed', 'Denied'\n/u, '')
      .replace(/rationale '[^']*'/u, "rationale 'test-only second query'");
    const src = g
      .replace('library "trial.gerd.synthetic-assessment"', 'library "test.gerd.two-query"')
      .replace('\n}\n', `\n  valueset "demo-vs/item-y": 'demo-vs/item-y' version '1'\n  expansion "demo-vs/item-y" covers "demo-cs" codes { 'item-y' from "demo-cs" }\n}\n`)
      .replace('define "p.demo"', `${other}define "p.other": "q.other".value\n\ndefine "p.demo"`)
      .replace('finding "f.demo": "applicability" and "p.demo"', 'finding "f.demo": "applicability" and "p.demo" and "p.other"');
    const pkg = compiled(src);
    const root = content('snap-1');
    const base = { package: pkg, subject: 'P1', contextEpisode: E1, contextEncounter: N1, ...json(root) };
    const key = queryNeed({ ...base, query: 'q.demo' } as never).need as { key: ReturnType<typeof needKey> };
    const r = run('G', transition('G', 'affirmed', loop('G', root, pkg, request('G', key.key))), {}, pkg);
    expect(json((r.after.execution.outputs['q.demo'] as unknown as { evidence: { status: string } }).evidence.status)).toBe('Known');
    expect(json(r.after.execution.outputs['q.other'])).toStrictEqual({ evidence: { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] }, origin: 'computed' });
    expect(out(r.after, 'f.demo')).toStrictEqual({ status: { value: 'Unknown', causes: ['Missing'] }, candidateEvidenceIds: [] });
    expect(json(r.after.need.need)).toStrictEqual({ kind: 'none' });
    const t = transition('G', 'denied', loop('G', root, pkg, request('G', key.key)));
    const otherNeed = queryNeed({ package: pkg, query: 'q.other', subject: 'P1', contextEpisode: E1, contextEncounter: N1, revisions: json(t.revisions), retractions: [], snapshot: json(t.snapshot) } as never);
    expect(otherNeed.need.kind).toBe('evidence');
    rejects(() => run('G', t, { query: 'q.other' }, pkg), /no accepted response for q.other/);
  });
  it('shared evidence affects both programs under their own criteria (PA-013, evaluator-level, no response)', () => {
    for (const [assertion, g, h] of [['Affirmed', 'True', 'False'], ['Denied', 'False', 'True']] as const) {
      const c = { subject: 'P1', contextEpisode: E1, contextEncounter: N1, ...json(content('snap-1', [chartRecord('r1', assertion)])) };
      expect(out({ execution: execute(PKG.G, c as never) }, 'f.demo')).toStrictEqual(decided(g, [chartRef('r1')]));
      expect(out({ execution: execute(PKG.H, c as never) }, 'f.demo')).toStrictEqual(decided(h, [chartRef('r1')]));
    }
  });
  it('a G answer record read by H is evidence for H; the G request binding is not an H comparison', () => {
    const t = transition('G', 'affirmed');
    const h = execute(PKG.H, { subject: 'P1', contextEpisode: E1, contextEncounter: N1, revisions: json(t.revisions), retractions: [], snapshot: json(t.snapshot) } as never);
    expect(out({ execution: h }, 'f.demo')).toStrictEqual(decided('False', [ref('G')]));
    rejects(() => run('H', t), /another package object/);
  });
  it('unknown bindings: the Need stays deferred, B4 accepts nothing, and no comparison is made in an unknown context (PA-021)', () => {
    const unknown = { unknown: ['Missing'] };
    const deferred = queryNeed({ package: PKG.G, query: 'q.demo', subject: 'P1', contextEpisode: unknown, contextEncounter: N1, ...json(content('snap-1')) } as never);
    expect(deferred.need.kind).toBe('deferred');
    expect(validation('G', loop('G'), 'affirmed', { contextEpisode: unknown })).toMatchObject({ outcome: 'rejected', reason: 'NoCurrentNeed' });
    rejects(() => run('G', transition('G', 'affirmed'), { contextEpisode: unknown }), /no accepted response/);
  });
  it('preview packages keep their restriction (PA-022)', () => {
    const preview = compileTextPreview(readFileSync(join(ROOT, 'try/gerd/source-preview.ppl'), 'utf8'), 'x.ppl');
    expect(preview.outcome).not.toBe('Compiled');
    const pkg = (preview as { package?: unknown }).package;
    expect(pkg).toBeDefined();
    expect(() => queryNeed({ package: pkg, query: 'q.demo', subject: 'P1', contextEpisode: E1, contextEncounter: N1, ...json(content('snap-1')) } as never)).toThrow(/preview/);
    rejects(() => run('G', transition('G', 'affirmed'), {}, pkg as CompiledPackage), /preview packages are not evaluated here/);
  });
});

// ---------- lower-level fault controls (records B5/B6 cannot produce)

describe('fault controls the pipeline cannot produce (evaluator-level)', () => {
  const t = transition('G', 'affirmed');
  const withRecord = (edit: (r: Record<string, unknown>) => Record<string, unknown>) =>
    execute(PKG.G, { subject: 'P1', contextEpisode: E1, contextEncounter: N1, revisions: (json(t.revisions) as unknown as Record<string, unknown>[]).map((r) => edit(r)), retractions: [], snapshot: json(t.snapshot) } as never);
  it('undeclared source: U(Missing), no candidates (PA-007)', () => {
    const r = withRecord((x) => ({ ...x, key: { ...(x.key as object), source: 's-undeclared' } }));
    expect(json((r.outputs['q.demo'] as { evidence: unknown }).evidence)).toStrictEqual({ status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] });
  });
  it('wrong encounter: U(Inadmissible), candidate kept (PA-011)', () => {
    const r = withRecord((x) => ({ ...x, encounter: 'N2' }));
    expect(json((r.outputs['q.demo'] as { evidence: unknown }).evidence)).toStrictEqual({ status: 'Unresolved', causes: ['Inadmissible'], candidateEvidenceIds: [ref('G')] });
  });
});

// ---------- binding and ownership

describe('verified-transition, program and context binding', () => {
  const t = transition('G', 'affirmed');
  it.each<[string, () => unknown, RegExp]>([
    ['copied transition', () => run('G', { ...t }), /copied or edited/],
    ['JSON transition', () => run('G', json(t)), /copied or edited/],
    ['hand-built child', () => run('G', { revisions: t.revisions, retractions: [], snapshot: t.snapshot }), /copied or edited/],
    ['foreign package', () => run('G', t, {}, PKG.H), /another package object/],
    ['identical recompilation', () => run('G', t, {}, compiled(source('G'))), /another package object/],
    ['non-query node', () => run('G', t, { query: 'p.demo' }), /not an EvidenceQuery/],
    ['unknown query', () => run('G', t, { query: 'q.none' }), /not an EvidenceQuery/],
    ['other subject', () => run('G', t, { subject: 'P2' }), /no accepted response/],
    ['other episode', () => run('G', t, { contextEpisode: { known: 'E2' } }), /no accepted response/],
    ['other encounter', () => run('G', t, { contextEncounter: { known: 'N2' } }), /no accepted response/],
    ['supplied results', () => run('G', t, { before: {} }), /unexpected input field before/],
  ])('%s', (_n, f, message) => rejects(f, message));
  it('rejected, duplicate and malformed responses never become a transition', () => {
    expect(validation('G', loop('G'), 'yes')).toMatchObject({ outcome: 'rejected' });
    const l = loop('G');
    const a = validation('G', l, 'affirmed');
    const t2 = nextInput({ package: PKG.G, parent: json(l.parent), requests: json(l.requests), registry: json(l.registry), accepted: [a], next: statements('snap-2') } as never);
    const after: Loop = { pkg: PKG.G, parent: json({ revisions: t2.revisions, retractions: t2.retractions, snapshot: t2.snapshot }) as Content, requests: l.requests, registry: json(t2.registry) as unknown[] };
    const dup = validation('G', after, 'affirmed');
    expect(dup.outcome).toBe('duplicate');
    expect(() => nextInput({ package: PKG.G, parent: json(after.parent), requests: json(after.requests), registry: json(after.registry), accepted: [dup], next: statements('snap-3') } as never)).toThrow(AssessmentSnapshotConfigurationError);
  });
  it('immutable output; caller context unchanged and unfrozen; no result reused between sides', () => {
    const ctx = { known: 'E1' };
    const r = run('G', t, { contextEpisode: ctx });
    expect(Object.isFrozen(ctx)).toBe(false);
    expect(ctx).toStrictEqual({ known: 'E1' });
    const deepFrozen = (v: unknown): boolean => v === null || typeof v !== 'object' || (Object.isFrozen(v) && Object.values(v).every(deepFrozen));
    expect(deepFrozen(r)).toBe(true);
    expect(r.after.execution).not.toBe(r.before.execution);
    expect(r.after.need.queryEvidence).not.toBe(r.before.need.queryEvidence);
    expect(r.after.execution.snapshot).toBe('snap-2');
    expect(r.before.execution.snapshot).toBe('snap-1');
  });
});

// ---------- R4: normal reevaluation with a complete Recommendation (provider-assessment-loop R4)

describe('R4: a complete Recommendation no longer blocks normal reevaluation', () => {
  // Labelled test copy: the GERD program plus R1 §6.3 r.demo. The accepted program file is unchanged.
  const withRec = () => compiled(demo());

  it('before Missing → Unresolved; after affirmed → Proposed from the answer record; Finding and query results as without it', () => {
    const pkg = withRec();
    const r = run('G', transition('G', 'affirmed', loop('G', content('snap-1'), pkg)), {}, pkg);
    const plain = run('G', transition('G', 'affirmed'));
    const rec = (side: typeof r.before) => json(side.execution.outputs['r.demo']) as { [k: string]: any };
    // Expected from R1 §3 / P01 and P03 with the B6 answer record as the supporting evidence.
    expect(rec(r.before).disposition).toStrictEqual({ value: 'Unresolved', reason: 'ELIGIBILITY_UNRESOLVED', qualifications: [] });
    expect(rec(r.before).indication).toStrictEqual({ decision: { value: 'Unknown', causes: ['Missing'] }, candidateEvidenceIds: [] });
    expect(rec(r.after).disposition).toStrictEqual({ value: 'Proposed', reason: 'ELIGIBLE', qualifications: [] });
    expect(rec(r.after).indication).toStrictEqual({ decision: { value: 'True' }, supportingEvidenceIds: [ref('G')] });
    expect(rec(r.after).identity).toStrictEqual({ package: SPEC.G.package, recommendation: 'r.demo' });
    // Each side stays bound to its own snapshot; existing outputs and the Need equal the plain program's.
    expect([r.before.snapshot, r.after.snapshot]).toStrictEqual(['snap-1', 'snap-2']);
    for (const side of ['before', 'after'] as const) {
      for (const k of ['applicability', 'q.demo', 'p.demo', 'f.demo']) expect(out(r[side], k)).toStrictEqual(out(plain[side], k));
      expect(json(r[side].need)).toStrictEqual(json(plain[side].need));
    }
  });

  it('the package binding still holds: a transition built for the plain package is not reevaluated under the Recommendation package', () => {
    rejects(() => run('G', transition('G', 'affirmed'), {}, withRec()), /another package object/);
  });
});

// ---------- Typed records in snapshot content (cards P3.14 and P3.15)

describe('typed records in the assessment loop (cards P3.14, P3.15)', () => {
  const at = (text: string) => {
    const m = readMoment(text);
    if (isRefused(m)) throw new Error(m.refused);
    return m;
  };
  const S1 = '2026-12-21T09:30:00.000Z';
  const S2 = '2026-12-22T10:00:00.000Z';
  /** `chartRecord('r1', 'Indeterminate')` as a typed record, with a stored-at time when one is given. */
  const typedChart = (storedAt?: string) =>
    buildRecord({
      key: { source: 's1', localId: 'r1' }, revision: '1', recordType: present(T), subject: present('P1'), supersedes: absent, episode: present('E1'), encounter: present('N1'),
      concept: present([{ system: present('demo-cs'), code: present('item-x') }]), assertion: present('Indeterminate'), assertionKind: present('ClinicianDocumented'),
      author: present({ actor: present('u1'), permissions: present([]) }), provenance: present({ acquisition: present('a0'), sourceRecordRef: present('s1:r1:1') }),
      observed: absent, recorded: absent, storedAt: storedAt === undefined ? absent : present(at(storedAt)), unrecognized: [],
    });
  const typedCoverage = (s: ReturnType<typeof chart>) =>
    buildCoverage({ id: s.id, appliesTo: present(s.appliesTo.snapshot), recordType: present(s.recordType), subject: present(s.subject), sources: present(s.sources), status: present(s.status as 'Complete'), attestedBy: present(s.attestedBy), unrecognized: [] });
  const typedStatements = (id: string) => ({ id, coverage: [chart(id), harness(id)].map(typedCoverage), failures: [], rejectedItems: [] });
  const old = chartRecord('r1', 'Indeterminate');
  /** What the content digest holds for the record, written out here by hand: the old form beside the stated date, under its own name. */
  const stored = (storedAt: string) => ({ scheme: 'ppl-typed-content/0', content: old, storedAt });
  const registered = (revisions: unknown[]) => [{ snapshotId: 'snap-1', contentDigest: digestOf(content('snap-1', revisions)), parent: null, accepted: [] }];
  const ask = (revisions: unknown[], registry: unknown[], snapshot: unknown = typedStatements('snap-1')) =>
    validate({
      package: PKG.G, subject: 'P1', contextEpisode: E1, contextEncounter: N1, revisions, retractions: [], snapshot, requests: [request('G')], registry,
      actor: { actorId: ACTOR, grants: [{ action: 'respond-assessment', subject: 'P1' }] },
      submission: { envelope: 'ppl-assessment-response/0', requestId: 'req-g-1', responseId: 'resp-g-1', binding: { needKey: needKey('G'), descriptorDigest: request('G').descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' },
    } as never);

  it('a typed record with no date is exactly the content it was as JSON: the registered digest is unchanged', () => {
    expect(ask([typedChart()], registered([old]))).toMatchObject({ outcome: 'accepted' });
    expect(ask([old], registered([old]), statements('snap-1'))).toMatchObject({ outcome: 'accepted' });
  });

  it('a stated stored-at time is part of the content, under its own name', () => {
    expect(ask([typedChart(S1)], registered([stored(S1)]))).toMatchObject({ outcome: 'accepted' });
    // The digest of the dateless content no longer fits, and neither does another date.
    expect(() => ask([typedChart(S1)], registered([old]))).toThrow(/content differs from the content registered under that ID/);
  });

  it('the same snapshot ID sent again with another stored-at time, or without it, is refused, and the message says what to do', () => {
    const registry = registered([stored(S1)]);
    for (const again of [typedChart(S2), typedChart()]) {
      expect(() => ask([again], registry)).toThrow(/snapshot "snap-1" content differs .* stored-at dates of a typed record are part of the content: a snapshot sent again states them exactly as saved/);
    }
  });

  it('a built value of the wrong kind is refused where it stands; trusted state stays plain data', () => {
    expect(() => ask([typedCoverage(chart('snap-1'))], registered([old]))).toThrow(/revisions\/0: a built CoverageStatement, not an EvidenceRecord/);
    expect(() => ask([old], registered([old]), { ...statements('snap-1'), failures: [typedChart()] })).toThrow(/snapshot\/failures\/0: a built EvidenceRecord, not an AcquisitionFailure/);
    expect(() => ask([old], [typedChart()])).toThrow(/registry\/0: NotPlainData/);
  });

  /** The whole loop over typed content: accepted, appended as a typed record, evaluated. */
  const typedLoop = (storedAt: string) => {
    const registry = registered([stored(storedAt)]);
    const parent = { revisions: [typedChart(storedAt)], retractions: [], snapshot: typedStatements('snap-1') };
    const accepted = ask(parent.revisions, registry);
    if (accepted.outcome !== 'accepted') throw new Error(JSON.stringify(accepted));
    return nextInput({ package: PKG.G, parent, requests: [request('G')], registry, accepted: [accepted], next: typedStatements('snap-2') } as never);
  };

  it('the answer is appended as a typed record; the child digest is the old forms, the dates and nothing else', () => {
    const t = typedLoop(S1);
    expect(t.revisions.map(builtKind)).toStrictEqual(['EvidenceRecord', 'EvidenceRecord']);
    expect(t.revisions[0]).toBe(t.revisions[0]);
    const answer = json(t.revisions[1]);
    expect(answer).toMatchObject({ key: ref('G').revision && { source: 's-assess', localId: ref('G').revision.localId }, assertion: 'Affirmed', provenance: { acquisition: 'req-g-1', sourceRecordRef: 'resp-g-1' } });
    expect(json(t.contentDigest)).toStrictEqual(digestOf(content('snap-2', [stored(S1), answer])));
    const r = run('G', t);
    expect(json({ ...(r.after.execution.outputs['q.demo'] as { evidence: Record<string, unknown> }).evidence, provenance: undefined })).toMatchObject({ status: 'Known', value: true });
    expect(json(r.after.need.need)).toStrictEqual({ kind: 'none' });
  });

  it('a new snapshot under its own ID, with the same record stored at another time, still carries the saved answer', () => {
    // Record identity uses the observed date alone (card P3.10), so a re-import that changes only stored-at
    // makes other snapshot content but the same records, and the provider's answer counts as before.
    const t = typedLoop(S1);
    const answer = t.revisions[1];
    const evaluate = (id: string, storedAt: string) => {
      const input = { subject: 'P1', contextEpisode: E1, contextEncounter: N1, revisions: [typedChart(storedAt), answer], retractions: [], snapshot: typedStatements(id) };
      const run = experimentalExecuteFromRecords({ package: PKG.G, context: buildContext({ subject: 'P1', episode: E1, encounter: N1 }), records: input.revisions as never, retractions: [], snapshot: buildSnapshot(input.snapshot as never) });
      return json({ outputs: run.outputs, need: experimentalQueryNeedFromRecords({ package: PKG.G, query: 'q.demo', context: buildContext({ subject: 'P1', episode: E1, encounter: N1 }), records: input.revisions as never, retractions: [], snapshot: buildSnapshot(input.snapshot as never) }).need });
    };
    const saved = evaluate('snap-2', S1);
    const reimported = evaluate('snap-9', S2);
    expect(reimported).toStrictEqual(saved);
    expect((saved.outputs as Record<string, { evidence: unknown }>)['q.demo']!.evidence).toMatchObject({ status: 'Known', value: true, supportingEvidenceIds: [ref('G')] });
    expect(saved.need).toStrictEqual({ kind: 'none' });
    // The two snapshots are still different content.
    expect(digestOf(content('snap-9', [stored(S2)]))).not.toStrictEqual(digestOf(content('snap-9', [stored(S1)])));
  });
});
