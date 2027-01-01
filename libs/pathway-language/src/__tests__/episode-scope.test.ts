/**
 * EXPERIMENTAL, NONCLINICAL. R8a: episode-scoped admissibility (`admissible.encounter:
 * {"anyInEpisode": true}`; R7 D-R7-1..4, provisional). Expected values come from R7 §5 and
 * artifacts/R8a.md §3 (committed before implementation), never from engine output: the d1/d-eo
 * digests come from the need-identity proposal's §4 hand-derived text. Since P4.3 they are that text's hashes in
 * scheme /1, made with an independent CBOR library; 8a9b…/b42f… in the artifacts are its hashes in scheme /0.
 *
 * Cases 150–154 and 160 are conformance fixtures (fixtures.test.ts). This file covers what a single
 * evaluation fixture cannot: 155 (byte-identical keys), 156 (projection), 157 (compiler, normal and
 * preview), the R8a part of 159, identity and S3 units, and the fail-closed B4–B7 boundaries.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import canonicalize from 'canonicalize';
import { contractDigestProjection } from '../identity';
import { idHash } from '../identity/encode';
import { run, scenarioInput } from '../try/try-ppl';
import {
  AssessmentValidationConfigurationError,
  EncounterCheckConfigurationError,
  EPISODE_ONLY_ENCOUNTER_RULE,
  experimentalCheckEncounterScope,
  compileText,
  compileTextPreview,
  experimentalCompile,
  experimentalConvertAcceptedAssessment,
  experimentalNeedIdentity,
  experimentalNextAssessmentInput,
  experimentalResolveRevisionHistory,
  experimentalSelectForQuery,
  experimentalValidateAssessmentResponse,
  NeedIdentityConfigurationError,
  SAME_ENCOUNTER_RULE,
  type CompiledPackage,
  type JsonValue,
} from '../index';
import { oldForm } from '../s1/payload';
import { needTyped, withTypedContent, withTypedParent } from './support/typed-records';
import { asPpl2 } from './support/convert/compare';

type J = { [k: string]: any };
/** P5.7b: the Need of one query through the typed entry point, on the test's JSON records. */
const needOf = (i: J) => needTyped(i.package, i.query, i);
const ROOT = join(__dirname, '..', '..');
const DOCS = join(ROOT, '..', '..', 'docs', 'superpowers', 'records', 'pathway-language');
const read = (p: string): J => JSON.parse(readFileSync(p, 'utf8'));
const errorOf = (f: () => unknown): Error | null => {
  try {
    f();
    return null;
  } catch (e) {
    return e as Error;
  }
};

// ---------- q.demo and its twin, in a fixed package (need-identity proposal §4 base)
// P5.6: the program is text. `admit` is the whole clause; SAME and EO are the two encounter rules it can name.
const SAME = 'same';
const EO = 'any';
const admit = (encounter: string, episode = 'same') => `admit episode ${episode}, encounter ${encounter}, kind 'ClinicianDocumented', 'PatientReport'`;
function program(admitClause: string): string {
  return [
    'ppl 2',
    `library "pkg.a" version '0'`,
    'definitions {',
    `  codesystem "demo-cs": 'demo-cs'`,
    `  valueset "item-x": 'demo-vs/item-x' version '1'`,
    `  expansion "item-x" covers "demo-cs" codes { 'item-x' from "demo-cs" }`,
    '}',
    'applicability "scope": true',
    'evidence "q.demo"',
    "  policy 'explicit-assertion' version '0'",
    "  records 'demo-model/DemoAssessment' version '0.1'",
    "  sources 's1', 's2'",
    '  concept in "item-x"',
    "  corrections 'demo-policy/same-source-amend' version '1'",
    `  ${admitClause}`,
    "  established when assertion = 'Affirmed'",
    "  refuted when assertion = 'Denied'",
    'define "pv": "q.demo".value',
    'finding "f": "pv"',
    "  label 'Schematic finding (nonclinical)'",
    '',
  ].join('\n');
}
const FILE = 'x.ppl';
function compiled(text: string): CompiledPackage {
  const r = compileText(text, FILE);
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
const D1 = compiled(program(admit(SAME)));
const DEO = compiled(program(admit(EO)));

/** need-identity proposal §4, hand-derived; the d-eo text replaces only admissible.encounter (R7 §5 case 156). */
const NI_D1 =
  '{"admissible":{"assertionKind":["ClinicianDocumented","PatientReport"],"encounter":{"eq":[{"field":["c","encounter"]},{"ref":"ctx.encounter"}]},"episode":{"eq":[{"field":["c","episode"]},{"ref":"ctx.episode"}]}},"capabilityProfileVersion":"ppl-core-v0","corrections":{"authority":"demo-policy/same-source-amend@1"},"declaration":{"kind":"EvidenceQuery","output":"Evidence<Boolean>","subject":"patient"},"establishes":{"enumType":"AssertionValue","field":"assertion","value":"Affirmed"},"languageVersion":"ppl-2","policy":"explicit-assertion-v0","refutes":{"enumType":"AssertionValue","field":"assertion","value":"Denied"},"retrieve":{"recordType":"demo-model/DemoAssessment@0.1","sources":["s1","s2"],"valueSet":{"coveredSystems":["demo-cs"],"expansion":[{"code":"item-x","system":"demo-cs"}],"id":"demo-vs/item-x@1"}},"scheme":"ppl-query-contract-digest/1"}';
const NI_DEO = NI_D1.replace('"encounter":{"eq":[{"field":["c","encounter"]},{"ref":"ctx.encounter"}]}', '"encounter":{"anyInEpisode":true}');
/** artifacts/R8a.md §3.2. P4.3: the text above in scheme /1, hashed with cborg and not with this library. */
const D1_SHA = 'a30724dca7f8b7797aad1935e402507486486ae1fab75a0c9306f02a00a4ee6d';
const DEO_SHA = '64f0a6e1b7887e1cc973e438bc34d2a5f728a59282da4a621d1cd50ab1c05bd7';

const COVERAGE = [{ id: 'cov-all', appliesTo: { snapshot: 'snap-1' }, recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s1', 's2'], status: 'Complete', attestedBy: 'demo-adapter@1' }];
const rec = (over: J = {}): J => ({
  key: { source: 's1', localId: 'r1' },
  revision: '1',
  recordType: 'demo-model/DemoAssessment@0.1',
  subject: 'P1',
  episode: 'E1',
  encounter: 'N1',
  concept: { system: 'demo-cs', code: 'item-x' },
  assertion: 'Affirmed',
  assertionKind: 'ClinicianDocumented',
  author: { actor: 'u1', permissions: [] },
  provenance: { acquisition: 'a0', sourceRecordRef: 's1:r1:1' },
  ...over,
});
const need = (pkg: CompiledPackage, revisions: J[], contextEncounter: J, contextEpisode: J = { known: 'E1' }) =>
  needOf({
    package: pkg,
    query: 'q.demo',
    subject: 'P1',
    revisions: revisions as JsonValue[],
    retractions: [],
    contextEncounter: contextEncounter as never,
    contextEpisode: contextEpisode as never,
    snapshot: { id: 'snap-1', coverage: COVERAGE as never, failures: [], rejectedItems: [] },
  });
const identity = (pkg: CompiledPackage, contextEncounter: J, contextEpisode: J = { known: 'E1' }) =>
  experimentalNeedIdentity({ package: pkg, query: 'q.demo', subject: 'P1', contextEpisode: contextEpisode as never, contextEncounter: contextEncounter as never });

describe('R8a case 155: one episode-only Need key across encounters', () => {
  it('no records at N1 and at N2 give byte-identical four-member keys', () => {
    const [a, b] = [need(DEO, [], { known: 'N1' }), need(DEO, [], { known: 'N2' })];
    if (a.need.kind !== 'evidence' || b.need.kind !== 'evidence') throw new Error('expected evidence Needs');
    expect(canonicalize(a.need.key)).toBe(canonicalize(b.need.key));
    expect(Object.keys(a.need.key).sort()).toEqual(['contractDigest', 'episode', 'query', 'subject']);
    expect('encounter' in a.need.key).toBe(false);
    expect(a.need.key).toEqual({ query: { package: 'pkg.a', id: 'q.demo' }, contractDigest: { scheme: 'ppl-query-contract-digest/1', sha256: DEO_SHA }, subject: 'P1', episode: 'E1' });
    expect(a.need.causes).toEqual(['Missing']);
  });
  it('same-encounter control: the keys differ only in encounter (unchanged)', () => {
    const [a, b] = [need(D1, [], { known: 'N1' }), need(D1, [], { known: 'N2' })];
    if (a.need.kind !== 'evidence' || b.need.kind !== 'evidence') throw new Error('expected evidence Needs');
    expect({ ...a.need.key, encounter: 'x' }).toEqual({ ...b.need.key, encounter: 'x' });
    expect(['encounter' in a.need.key && a.need.key.encounter, 'encounter' in b.need.key && b.need.key.encounter]).toEqual(['N1', 'N2']);
  });
});

describe('R8a case 156: projection and digest', () => {
  const p1 = contractDigestProjection(D1, D1.declarations[0] as never) as J;
  const peo = contractDigestProjection(DEO, DEO.declarations[0] as never) as J;
  it('the projections are the proposal §4 text and its episode-only replacement', () => {
    expect(canonicalize(p1)).toBe(NI_D1);
    expect(canonicalize(peo)).toBe(NI_DEO);
    expect(idHash(JSON.parse(NI_D1))).toBe(D1_SHA);
    expect(idHash(JSON.parse(NI_DEO))).toBe(DEO_SHA);
  });
  it('they differ only in admissible.encounter, and the digests differ', () => {
    expect(Object.keys(p1).filter((k) => canonicalize(p1[k]) !== canonicalize(peo[k]))).toEqual(['admissible']);
    expect(Object.keys(p1.admissible).filter((k) => canonicalize(p1.admissible[k]) !== canonicalize(peo.admissible[k]))).toEqual(['encounter']);
    const [k1, keo] = [identity(D1, { known: 'N1' }), identity(DEO, { known: 'N1' })] as J[];
    expect([k1!.key.contractDigest.sha256, keo!.key.contractDigest.sha256]).toEqual([D1_SHA, DEO_SHA]);
  });
});

describe('R8a case 157: only the two encounter forms compile', () => {
  const problems = (r: ReturnType<typeof compileText> | ReturnType<typeof compileTextPreview>) => r.diagnostics.map((d) => [d.code, `${d.span.start.line}:${d.span.start.column}`, d.message]);
  /** Where `text` is written on the line of `admit`, as `line:column`. */
  const at = (source: string, text: string) => {
    const lines = source.split('\n');
    const line = lines.findIndex((l) => l.trimStart().startsWith('admit'));
    return `${line + 1}:${lines[line]!.indexOf(text) + 1}`;
  };
  // The JSON test had six wrong shapes of one JSON member. In text the rule is one word, so a wrong rule is a wrong word.
  const rejected = ['other', 'none', "'any'", 'true', 'anyInEpisode'];
  const compilers = [
    ['normal', (text: string) => compileText(text, FILE)],
    ['preview', (text: string) => compileTextPreview(text, FILE)],
  ] as const;
  it.each(compilers.flatMap(([m, c]) => rejected.map((word) => [m, word, c] as const)))('%s: encounter %s is refused at the word', (_m, word, c) => {
    const source = program(admit(word));
    const r = c(source);
    expect(r.outcome).toBe('CompileFailure');
    expect(problems(r).map(([code, place]) => [code, place])).toEqual([['SYNTAX_ERROR', at(source, word)]]);
  });
  it.each(compilers)('%s: any on the episode rule is refused at the word', (_m, c) => {
    const source = program(admit(EO, EO));
    expect(problems(c(source))).toEqual([['NOT_AVAILABLE_YET', at(source, 'any'), "'admit episode any' is read, but it has no effect yet, so a program that uses it does not compile."]]);
  });
  it.each(compilers)('%s: an omitted encounter rule is refused', (_m, c) => {
    const source = program("admit episode same, kind 'ClinicianDocumented', 'PatientReport'");
    expect(problems(c(source))).toEqual([
      ['MISSING_CLAUSE', at(source, 'admit'), "This 'admit' has no 'encounter'. An 'admit' always states the episode, the encounter and the kind. Write 'encounter same' or 'encounter any'."],
    ]);
  });
  it.each(compilers)('%s: both legal forms compile, and the compiled contract carries the authored rule', (_m, c) => {
    for (const form of [SAME, EO]) {
      const r = c(program(admit(form))) as J;
      expect(['Compiled', 'PreviewPackage']).toContain(r.outcome);
      // P2.5: the compiled contract carries the rule as a typed word.
      expect(r.package.declarations.find((d: J) => d.id === 'q.demo').contract.admissible.encounter).toEqual(form);
    }
  });
});

describe('R8a identity and Need (D-R7-2(b), D-R7-3(ii))', () => {
  it('an unknown encounter does not defer an episode-only key; only episode can be unresolved', () => {
    const k = identity(DEO, { unknown: ['Conflicting'] }) as J;
    expect(Object.keys(k.key).sort()).toEqual(['contractDigest', 'episode', 'query', 'subject']);
    expect(identity(DEO, { known: 'N1' }, { unknown: ['Missing'] })).toEqual({ unresolvedBindings: ['episode'] });
    expect(identity(DEO, { unknown: ['Missing'] }, { unknown: ['Missing'] })).toEqual({ unresolvedBindings: ['episode'] });
    const n = need(DEO, [], { unknown: ['Missing'] }, { unknown: ['Conflicting'] });
    expect(n.need).toEqual({ kind: 'deferred', unresolvedBindings: ['episode'] });
  });
  it('same-encounter control: both bindings unresolved, episode first (case 149 shape)', () => {
    expect(identity(D1, { unknown: ['Missing'] }, { unknown: ['Conflicting'] })).toEqual({ unresolvedBindings: ['episode', 'encounter'] });
  });
  it.each([[{ known: '' }], [{ known: ' ' }], [{ known: 7 }], [{ unknown: [] }], [{ known: 'N1', unknown: ['Missing'] }]])('a malformed context encounter %j stays a configuration error under episode-only', (bad) => {
    expect(errorOf(() => identity(DEO, bad))).toBeInstanceOf(NeedIdentityConfigurationError);
    expect(errorOf(() => need(DEO, [], bad))?.constructor.name).toBe(errorOf(() => need(D1, [], bad))?.constructor.name);
  });
});

describe('R8a S3: the episode-only encounter rule is not consulted', () => {
  const s1 = (records: J[]) =>
    experimentalResolveRevisionHistory({ envelope: { recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s1', 's2'] }, authorityRule: 'demo-policy/same-source-amend@1', revisions: records as JsonValue[], retractions: [] } as never);
  const check = (rule: unknown, records: J[], ctx: J) =>
    experimentalCheckEncounterScope({ s1: s1(records), valueSet: 'demo-vs/item-x@1', expansion: { id: 'demo-vs/item-x@1', expansion: [{ system: 'demo-cs', code: 'item-x' }], coveredSystems: ['demo-cs'] }, rule: rule as never, contextEncounter: ctx as never });
  const outcome = (r: ReturnType<typeof check>) => (r.keys[0]!.possibilities[0] as J).encounter;
  it.each([
    ['other encounter', { encounter: 'N0' }, { known: 'N1' }],
    ['encounter absent', { encounter: undefined }, { known: 'N1' }],
    ['malformed encounter', { encounter: 7 }, { known: 'N1' }],
    ['unknown context', {}, { unknown: ['Conflicting'] }],
  ])('%s → NotConsulted with no findings', (_n, over, ctx) => {
    const r = rec(over as J);
    if ((over as J).encounter === undefined && 'encounter' in over) delete r.encounter;
    const res = check('any', [r], ctx);
    expect(res.check).toBe('episode-only');
    expect(outcome(res)).toEqual({ outcome: 'NotConsulted' });
  });
  it('same-encounter control is unchanged (DoesNotMatch, check same-encounter)', () => {
    const res = check('same', [rec({ encounter: 'N0' })], { known: 'N1' });
    expect(res.check).toBe('same-encounter');
    expect(outcome(res)).toEqual({ outcome: 'DoesNotMatch', reason: 'OtherEncounter', recordEncounter: 'N0', contextEncounter: 'N1' });
  });
  it('a malformed Known context is still a configuration error; other rule shapes are rejected', () => {
    expect(errorOf(() => check('any', [rec()], { known: '' }))).toBeInstanceOf(EncounterCheckConfigurationError);
    // The authored JSON forms are the compiler's to read: S3 takes the compiled setting only (card P3.11).
    for (const bad of [{ anyInEpisode: true }, { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] }, 'other', { anyInEpisode: false }, { anyInEpisode: true, x: 1 }, null]) expect(errorOf(() => check(bad, [rec()], { known: 'N1' }))).toBeInstanceOf(EncounterCheckConfigurationError);
  });
  it('the combined S3 result is Admissible under episode-only for an earlier encounter (case 150 at S3)', () => {
    const s4 = experimentalSelectForQuery({ package: DEO, query: 'q.demo', subject: 'P1', revisions: [rec({ encounter: 'N0' })] as JsonValue[], retractions: [], contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' }, snapshot: { id: 'snap-1', coverage: COVERAGE as never, failures: [], rejectedItems: [] } } as never) as J;
    const p = s4.keys[0].possibilities[0];
    expect([p.rules.encounter, p.admissibility]).toEqual([{ outcome: 'NotConsulted' }, { outcome: 'Admissible' }]);
  });
});

describe('R8a contrasts: the same inputs under same-encounter d1 are unchanged', () => {
  const ev = (pkg: CompiledPackage, records: J[], ctx: J) => {
    const r = need(pkg, records, ctx);
    const e = r.queryEvidence.evidence as J;
    return { status: e.status, value: e.value, causes: e.causes, need: r.need.kind, deferred: r.need.kind === 'deferred' ? r.need.unresolvedBindings : undefined };
  };
  it.each([
    ['150: other encounter', [rec({ encounter: 'N0' })], { known: 'N1' }, { status: 'Unresolved', causes: ['Inadmissible'], need: 'evidence' }, { status: 'Known', value: true, need: 'none' }],
    ['152b: malformed encounter', [rec({ encounter: 7 })], { known: 'N1' }, { status: 'Unresolved', causes: ['Invalid'], need: 'evidence' }, { status: 'Known', value: true, need: 'none' }],
    ['153a: unknown context', [rec()], { unknown: ['Conflicting'] }, { status: 'Unresolved', causes: ['Conflicting'], need: 'deferred', deferred: ['encounter'] }, { status: 'Known', value: true, need: 'none' }],
    ['153b: unknown context, no records', [], { unknown: ['Conflicting'] }, { status: 'Unresolved', causes: ['Missing'], need: 'deferred', deferred: ['encounter'] }, { status: 'Unresolved', causes: ['Missing'], need: 'evidence' }],
    ['154: cross-encounter conflict', [rec({ encounter: 'N0' }), rec({ key: { source: 's2', localId: 'r2' }, assertion: 'Denied', provenance: { acquisition: 'a0', sourceRecordRef: 's2:r2:1' } })], { known: 'N1' }, { status: 'Known', value: false, need: 'none' }, { status: 'Unresolved', causes: ['Conflicting'], need: 'evidence' }],
  ])('%s', (_n, records, ctx, d1, deo) => {
    expect(ev(D1, records as J[], ctx)).toEqual(expect.objectContaining(d1));
    expect(ev(DEO, records as J[], ctx)).toEqual(expect.objectContaining(deo));
  });
});

// ---------- case 159 (R8a part) and the fail-closed provider-assessment boundaries, on the R6 GERD companion
const R6 = join(DOCS, 'provider-assessment-loop', 'artifacts', 'R6');
const COMPANION_PATH = join(R6, 'gerd-education.companion.ppl.json');
const Q = 'q.gerd.clinician-reported';
const COMPANION_SHA = 'c1453073d05ea2e2768ca39e5e3a45855c2db5938f17217343ce517f6da8abff';
const GERD_EO_SHA = '052ea3c087c545c67246be2318949b3e33040a2d6d99b5a893b84d878bb765cd';
/** The companion as text (P5.6). The command line still reads the JSON file at COMPANION_PATH, until P3.17. */
const companionSource = readFileSync(join(ROOT, 'src', '__tests__', 'programs', 'r6-gerd-education-companion.ppl'), 'utf8');
const gerdEoSource = companionSource.replace("admit episode same, encounter same, kind 'ClinicianDocumented'", "admit episode same, encounter any, kind 'ClinicianDocumented'");
if (gerdEoSource === companionSource) throw new Error('the companion has no same-encounter rule to replace');
const companion = compiled(companionSource);
const gerdEo = compiled(gerdEoSource);
const companionJson = experimentalCompile(read(COMPANION_PATH) as never);
if (companionJson.outcome !== 'Compiled') throw new Error('the JSON companion must compile');
const underPpl2 = asPpl2(companionJson.package);

describe('R8a case 159: gerd-eo digest and 159b as an ordinary evaluation', () => {
  let dir: string;
  let loop: { base: J; requests: J[]; registry: J[]; accepted: J; child: J };
  beforeAll(() => {
    // The genuine same-encounter loop of R7 RF2 (request at N1, answered affirmed, appended), unchanged engine paths.
    dir = mkdtempSync(join(tmpdir(), 'r8a-159-'));
    const scenario = join(dir, 'start.json');
    const start = read(join(ROOT, 'try', 'assess', 'start.json'));
    start.context.encounter = { known: 'N1' };
    writeFileSync(scenario, JSON.stringify(start));
    const state = join(dir, 'state');
    const r = run(['request', '--program', COMPANION_PATH, '--scenario', scenario, '--query', Q, '--request-id', 'req-1', '--state', state, '--json'], ROOT);
    if (r.code !== 0) throw new Error(`request failed: ${r.stdout}${r.stderr}`);
    // The JSON program is ppl-1 and the text one ppl-2 (card P4.6), so the request is put under the digest of the text.
    const requests = underPpl2(read(join(state, 'requests.json')) as unknown as J[]);
    const registry = read(join(state, 'registry.json')) as unknown as J[];
    const base = scenarioInput(read(join(state, 'snapshots', 'snap-1.json'))).input as unknown as J;
    const submission = { envelope: 'ppl-assessment-response/1', requestId: 'req-1', responseId: 'resp-1', binding: { needKey: requests[0]!.needKey, descriptorDigest: requests[0]!.descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' };
    const accepted = experimentalValidateAssessmentResponse(withTypedContent({ ...base, contextEncounter: { known: 'N1' }, package: companion, requests, registry, actor: read(join(ROOT, 'try', 'assess', 'actor.json')), submission }) as never) as J;
    if (accepted.outcome !== 'accepted') throw new Error(JSON.stringify(accepted));
    const record = oldForm(experimentalConvertAcceptedAssessment({ package: companion, query: Q, accepted } as never)) as J;
    const chart = read(join(ROOT, 'try', 'assess', 'chart-snap-2.json'));
    const harness = { id: 'cov-assess-snap-2', appliesTo: { snapshot: 'snap-2' }, recordType: record.recordType, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' };
    const t = experimentalNextAssessmentInput(withTypedParent({ package: companion, parent: { revisions: base.revisions, retractions: base.retractions, snapshot: base.snapshot }, requests, registry, accepted: [accepted], next: { id: 'snap-2', coverage: [...chart.coverage, harness], failures: [], rejectedItems: [] } }) as never) as J;
    loop = { base, requests, registry, accepted, child: oldForm({ revisions: t.revisions, retractions: t.retractions, snapshot: t.snapshot }) as never };
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  const evaluate = (pkg: CompiledPackage, enc: J) => needOf({ package: pkg, query: Q, subject: 'P1', ...loop.child, contextEpisode: { known: 'E1' }, contextEncounter: enc } as never);

  it('gerd-eo compiles with digest 8a9b…; the companion keeps b42f…', () => {
    const ids = [companion, gerdEo].map((p) => (experimentalNeedIdentity({ package: p, query: Q, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } }) as J).key.contractDigest.sha256);
    expect(ids).toEqual([COMPANION_SHA, GERD_EO_SHA]);
  });
  it('159b: the N1 answer, evaluated at N2 under gerd-eo, is Known(true) with no Need; S3 encounter NotConsulted', () => {
    const answer = loop.child.revisions.find((r: J) => r.key.source === 's-assess');
    expect([answer.episode, answer.encounter, answer.assertion, answer.assertionKind]).toEqual(['E1', 'N1', 'Affirmed', 'ClinicianDocumented']);
    const r = evaluate(gerdEo, { known: 'N2' });
    const e = r.queryEvidence.evidence as J;
    expect([e.status, e.value, e.supportingEvidenceIds.map((n: J) => n.revision.source)]).toEqual(['Known', true, ['s-assess']]);
    expect(r.need).toEqual({ kind: 'none' });
    const s4 = experimentalSelectForQuery({ package: gerdEo, query: Q, subject: 'P1', ...loop.child, contextEncounter: { known: 'N2' }, contextEpisode: { known: 'E1' } } as never) as J;
    const p = s4.keys.find((k: J) => k.key.source === 's-assess').possibilities[0];
    expect([p.rules.encounter, p.admissibility]).toEqual([{ outcome: 'NotConsulted' }, { outcome: 'Admissible' }]);
  });
  it('159a unchanged: under the companion at N2 the answer is Inadmissible and the Need is keyed N2', () => {
    const r = evaluate(companion, { known: 'N2' });
    const e = r.queryEvidence.evidence as J;
    expect([e.status, e.causes]).toEqual(['Unresolved', ['Inadmissible']]);
    expect(r.need.kind === 'evidence' && 'encounter' in r.need.key && r.need.key.encounter).toBe('N2');
  });

  // ---------- step 7 (R8a); since R8b, artifacts/R8b.md §3.8: the inconsistent-shape refusals stay, episode-only keys are accepted
  const actor = () => read(join(ROOT, 'try', 'assess', 'actor.json'));
  const fourMember = (k: J) => {
    const { encounter: _e, ...rest } = k;
    return rest;
  };
  // R8b (artifacts/R8b.md §3.8 A1): a four-member request record now requires its originEncounter (step 1).
  it('B4: a trusted request record with a four-member key and no originEncounter is a configuration error', () => {
    const requests = loop.requests.map((r): J => ({ ...r, needKey: fourMember(r.needKey) }));
    const submission = { envelope: 'ppl-assessment-response/1', requestId: 'req-1', responseId: 'resp-2', binding: { needKey: requests[0]!.needKey, descriptorDigest: requests[0]!.descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' };
    const e = errorOf(() => experimentalValidateAssessmentResponse(withTypedContent({ ...loop.base, contextEncounter: { known: 'N1' }, package: gerdEo, requests, registry: loop.registry, actor: actor(), submission }) as never));
    expect(e).toBeInstanceOf(AssessmentValidationConfigurationError);
    expect(e!.message).toMatch(/requests\/0\/originEncounter: MissingMember/);
  });
  // R8b (artifacts/R8b.md §3.8 A2, K2): either key shape may be echoed; a dropped encounter is a step-6 mismatch.
  it('B4: a submission binding without encounter, against a five-member request, is BindingMismatch [encounter]', () => {
    const submission = { envelope: 'ppl-assessment-response/1', requestId: 'req-1', responseId: 'resp-2', binding: { needKey: fourMember(loop.requests[0]!.needKey), descriptorDigest: loop.requests[0]!.descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' };
    const r = experimentalValidateAssessmentResponse(withTypedContent({ ...loop.base, contextEncounter: { known: 'N1' }, package: companion, requests: loop.requests, registry: loop.registry, actor: actor(), submission }) as never) as J;
    expect(r).toMatchObject({ outcome: 'rejected', reason: 'BindingMismatch', components: ['encounter'] });
  });
  it('B4: a five-member request claiming the episode-only digest is refused at step 12 with a configuration error, never accepted', () => {
    const digest = { scheme: 'ppl-query-contract-digest/1', sha256: GERD_EO_SHA };
    const requests = loop.requests.map((r): J => ({ ...r, needKey: { ...r.needKey, contractDigest: digest } }));
    const submission = { envelope: 'ppl-assessment-response/1', requestId: 'req-1', responseId: 'resp-2', binding: { needKey: requests[0]!.needKey, descriptorDigest: requests[0]!.descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' };
    const e = errorOf(() => experimentalValidateAssessmentResponse(withTypedContent({ ...loop.base, contextEncounter: { known: 'N1' }, package: gerdEo, requests, registry: loop.registry, actor: actor(), submission }) as never));
    expect(e).toBeInstanceOf(AssessmentValidationConfigurationError);
    expect(e!.message).toMatch(/current Need key is episode-only/);
  });
  it('B4: a same-encounter request against the episode-only query is StaleContract (L10 shape; existing step 9)', () => {
    const submission = { envelope: 'ppl-assessment-response/1', requestId: 'req-1', responseId: 'resp-2', binding: { needKey: loop.requests[0]!.needKey, descriptorDigest: loop.requests[0]!.descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' };
    const r = experimentalValidateAssessmentResponse(withTypedContent({ ...loop.base, contextEncounter: { known: 'N1' }, package: gerdEo, requests: loop.requests, registry: loop.registry, actor: actor(), submission }) as never) as J;
    expect(r).toMatchObject({ outcome: 'rejected', reason: 'StaleContract' });
  });
  it('B5 and B6: an acceptance edited to a four-member key is refused (ownership; no test-only factory)', () => {
    const forged = { ...loop.accepted, needKey: fourMember(loop.accepted.needKey) };
    expect(errorOf(() => experimentalConvertAcceptedAssessment({ package: gerdEo, query: Q, accepted: forged } as never))).not.toBeNull();
    expect(errorOf(() => experimentalConvertAcceptedAssessment({ package: companion, query: Q, accepted: forged } as never))).not.toBeNull();
    const next = { id: 'snap-3', coverage: [], failures: [], rejectedItems: [] };
    expect(errorOf(() => experimentalNextAssessmentInput(withTypedParent({ package: companion, parent: { revisions: loop.base.revisions, retractions: loop.base.retractions, snapshot: loop.base.snapshot }, requests: loop.requests, registry: loop.registry, accepted: [forged], next }) as never))).not.toBeNull();
  });

  // ---------- R8a repair F1 (reviews/R8a.md): changing the exported rule cannot change any interpretation.
  // Each attempt is made and any error swallowed, so the behavioral checks below run whether or not it threw.
  describe('repair F1: the exported episode-only rule is immutable and not authoritative', () => {
    const live = EPISODE_ONLY_ENCOUNTER_RULE as unknown as J;
    afterEach(() => {
      // Only reached at an unrepaired engine: undo the mutation so later tests are not contaminated.
      if (Object.isFrozen(live)) return;
      for (const k of Object.keys(live)) delete live[k];
      live.anyInEpisode = true;
    });
    const attempt = (...steps: ((r: J) => unknown)[]) => {
      for (const step of steps) errorOf(() => step(live));
    };
    const ATTEMPTS: [string, (r: J) => unknown][] = [
      ['Object.assign false (the review counterexample)', (r) => Object.assign(r, { anyInEpisode: false })],
      ['assign false', (r) => (r.anyInEpisode = false)],
      ['delete the member', (r) => delete r.anyInEpisode],
      ['add a member', (r) => (r.extra = 1)],
      ['defineProperty false', (r) => Object.defineProperty(r, 'anyInEpisode', { value: false })],
      ['replace with the same-encounter rule', (r) => (delete r.anyInEpisode, Object.assign(r, SAME))],
    ];
    const validate = (pkg: CompiledPackage, requests: J[]) => {
      const submission = { envelope: 'ppl-assessment-response/1', requestId: 'req-1', responseId: 'resp-2', binding: { needKey: requests[0]!.needKey, descriptorDigest: requests[0]!.descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' };
      try {
        return experimentalValidateAssessmentResponse(withTypedContent({ ...loop.base, contextEncounter: { known: 'N1' }, package: pkg, requests, registry: loop.registry, actor: actor(), submission }) as never) as J;
      } catch (e) {
        return e as Error;
      }
    };

    it('is frozen at runtime with exactly its authored member', () => {
      expect(Object.isFrozen(live)).toBe(true);
      expect(live).toEqual({ anyInEpisode: true });
    });
    it.each(ATTEMPTS)('after attempting %s: the rule, identity, deferral and digests are unchanged', (_n, step) => {
      attempt(step);
      // already-compiled packages
      const eo = identity(DEO, { unknown: ['Conflicting'] }) as J;
      expect(Object.keys(eo.key).sort()).toEqual(['contractDigest', 'episode', 'query', 'subject']);
      expect(eo.key.contractDigest.sha256).toBe(DEO_SHA);
      const d1 = identity(D1, { known: 'N1' }) as J;
      expect(Object.keys(d1.key).sort()).toEqual(['contractDigest', 'encounter', 'episode', 'query', 'subject']);
      expect(d1.key.contractDigest.sha256).toBe(D1_SHA);
      expect(identity(D1, { unknown: ['Missing'] })).toEqual({ unresolvedBindings: ['encounter'] });
      expect(need(DEO, [], { unknown: ['Missing'] }).need.kind).toBe('evidence');
      expect(need(D1, [], { unknown: ['Missing'] }).need).toEqual({ kind: 'deferred', unresolvedBindings: ['encounter'] });
      const gerd = [companion, gerdEo].map((p) => (experimentalNeedIdentity({ package: p, query: Q, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } }) as J).key);
      expect(gerd.map((k) => [k.contractDigest.sha256, 'encounter' in k])).toEqual([[COMPANION_SHA, true], [GERD_EO_SHA, false]]);
      // subsequent compilations
      const eo2 = identity(compiled(program(admit(EO))), { unknown: ['Conflicting'] }) as J;
      expect([eo2.key.contractDigest.sha256, 'encounter' in eo2.key]).toEqual([DEO_SHA, false]);
      expect(identity(compiled(program(admit(SAME))), { unknown: ['Missing'] })).toEqual({ unresolvedBindings: ['encounter'] });
      for (const bad of ['other', 'none', 'true']) expect(compileText(program(admit(bad)), FILE).outcome).not.toBe('Compiled');
      // S3 under the authored form
      const s4 = experimentalSelectForQuery({ package: DEO, query: 'q.demo', subject: 'P1', revisions: [rec({ encounter: 'N0' })] as JsonValue[], retractions: [], contextEncounter: { known: 'N1' }, contextEpisode: { known: 'E1' }, snapshot: { id: 'snap-1', coverage: COVERAGE as never, failures: [], rejectedItems: [] } } as never) as J;
      expect(s4.keys[0].possibilities[0].rules.encounter).toEqual({ outcome: 'NotConsulted' });
      // and the exported rule itself
      expect(Object.keys(live)).toEqual(['anyInEpisode']);
      expect(live.anyInEpisode).toBe(true);
    });
    it.each(ATTEMPTS)('after attempting %s: the five-member request claiming the episode-only digest is still refused at step 12', (_n, step) => {
      const digest = { scheme: 'ppl-query-contract-digest/1', sha256: GERD_EO_SHA };
      const requests = loop.requests.map((r): J => ({ ...r, needKey: { ...r.needKey, contractDigest: digest } }));
      attempt(step);
      const got = validate(gerdEo, requests);
      expect(got).toBeInstanceOf(AssessmentValidationConfigurationError);
      expect((got as Error).message).toMatch(/current Need key is episode-only/);
      // nothing downstream can be produced from it: no record, no snapshot, no transition
      expect(errorOf(() => experimentalConvertAcceptedAssessment({ package: gerdEo, query: Q, accepted: got } as never))).not.toBeNull();
      const next = { id: 'snap-3', coverage: [], failures: [], rejectedItems: [] };
      expect(errorOf(() => experimentalNextAssessmentInput(withTypedParent({ package: gerdEo, parent: { revisions: loop.base.revisions, retractions: loop.base.retractions, snapshot: loop.base.snapshot }, requests, registry: loop.registry, accepted: [got], next }) as never))).not.toBeNull();
    });
    it.each(ATTEMPTS)('after attempting %s: a legitimate same-encounter response is still accepted and converts at N1', (_n, step) => {
      attempt(step);
      const got = validate(companion, loop.requests);
      expect(got).toMatchObject({ outcome: 'accepted' });
      const record = oldForm(experimentalConvertAcceptedAssessment({ package: companion, query: Q, accepted: got } as never)) as J;
      expect([record.episode, record.encounter]).toEqual(['E1', 'N1']);
    });
  });
});
