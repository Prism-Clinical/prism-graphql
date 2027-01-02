/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.61: under `admit episode any, encounter any` a record counts whatever episode it
 * has, also when it has none (TIME R-HIST-1, R-HIST-6; EUSE R-EUSE-1, R-EUSE-2).
 *
 * Every expected value is worked out by hand from the card. The rows are whole runs: text, compiled, on made-up
 * records, with what each record did. What the compiler accepts and refuses is in `text/lower-evidence.test.ts`.
 */
import { legacyAdmissibleRules } from '../compile/legacy-rules';
import { ACCOUNT_REASONS, type ItemAccounting } from '../account';
import { contractDigest, contractDigestProjection } from '../identity';
import { idHash } from '../identity/encode';
import {
  absent,
  buildEpicRecord,
  buildMadeUpRecord,
  compileText,
  compileTextPreview,
  EpisodeCheckConfigurationError,
  experimentalCheckAdmissibility,
  experimentalCheckEpisodeScope,
  experimentalResolveRevisionHistory,
  present,
  quantityOf,
  type CompiledPackage,
  type PreviewPackage,
} from '../index';
import { lowerReading } from '../text/lower-reading';
import { resolveNames } from '../text/names';
import { parseProgram } from '../text/parse';
import type { ReadingNode } from '../text/tree';
import { t12Problems } from './support/accounting';
import { AMEND, COMPLETE, evidence, fail as failure, OUT, pkg, retract, rev, show, snap, source, sup, T, type J, type Rule } from './support/s6-records';
import { executeTyped, needTyped, previewTyped, resolveTyped } from './support/typed-records';

type Version = '0' | '1';
type Episode = 'same' | 'any';
const VERSIONS = ['0', '1'] as const;
const ASK = "ask clinician 'Is it so?' answers 'Affirmed', 'Denied'";

/** The demo evidence item under a policy version, with `admit episode <word>, encounter any`. */
const item = (version: Version, episode: string, id = 'q', rule: Rule = {}, encounter = 'any'): string => {
  const changed = evidence(id, rule).replace("version '0'", `version '${version}'`).replace('episode same, encounter same', `episode ${episode}, encounter ${encounter}`);
  if (!changed.includes(`admit episode ${episode}, encounter ${encounter}`) || !changed.includes(`policy 'explicit-assertion' version '${version}'`)) throw new Error('the item was not changed');
  return changed;
};
const text = (version: Version, episode: string, ...extra: string[]) =>
  source({ statements: [[item(version, episode), ...extra.map((clause) => `  ${clause}`)].join('\n'), 'define "pv": "q".value', "finding \"f\": \"pv\"\n  label 'The item is there'"] });
const compiled = new Map<string, CompiledPackage>();
/** Compiled when first used, so that a program that does not compile fails its own test only. */
const program = (version: Version, episode: Episode): CompiledPackage => {
  const name = `${version} ${episode}`;
  if (!compiled.has(name)) compiled.set(name, pkg(text(version, episode)));
  return compiled.get(name)!;
};

const KNOWN = { known: 'E1' };
const NOT_KNOWN = { unknown: ['Missing'] };
const input = (revisions: J[], contextEpisode: J = KNOWN, retractions: J[] = [], snapshot: unknown = snap()) => ({ subject: 'P1', contextEncounter: { known: 'N1' }, contextEpisode, revisions, retractions, snapshot });
const lines = (account: ItemAccounting): string[] =>
  account.accounting.map((e) => `${show(e.record).replace(/#.*/, '#…')}: ${e.status === 'setAside' ? `set aside, ${ACCOUNT_REASONS[e.reason]}` : e.status === 'contributedToUnknown' ? 'contributed to unknown' : e.status}`);
/** One whole run: the answer, or the causes that it is not known for; what the finding says; and what each record did. */
function run(version: Version, episode: Episode, revisions: J[], contextEpisode?: J, retractions?: J[], snapshot?: unknown) {
  const given = input(revisions, contextEpisode, retractions, snapshot);
  const result = executeTyped(program(version, episode), given) as unknown as J;
  const [account] = result.recordAccounting as ItemAccounting[];
  expect(t12Problems(revisions, account!)).toEqual([]);
  const e = result.queryEvidence.evidence as J;
  return { answer: e.status === 'Known' ? e.value : e.causes, finding: result.outputs.f.status.value, records: lines(account!) };
}
const known = (value: boolean, ...records: string[]) => ({ answer: value, finding: value ? 'True' : 'False', records });
const notKnown = (causes: string[], ...records: string[]) => ({ answer: causes, finding: 'Unknown', records });

/** What a record's episode can be: this one, another one, none, or one that cannot be read. */
const EPISODES: readonly (readonly [string, unknown])[] = [
  ['of this episode', 'E1'],
  ['of another episode', 'E0'],
  ['without an episode', undefined],
  ['with an episode that cannot be read', 7],
  ['with a blank episode', ' '],
];
const UNREAD = undefined;

describe.each(VERSIONS)("under policy version '%s', a whole run with `admit episode any, encounter any`", (version) => {
  it.each(EPISODES)('a yes %s: the answer is yes, and the record is used', (_what, episode) => {
    expect(run(version, 'any', [rev('r1', { episode })])).toEqual(known(true, 's1/r1@1: used'));
  });
  it.each(EPISODES)('a no %s: the answer is no, and the record is used', (_what, episode) => {
    expect(run(version, 'any', [rev('r1', { episode, assertion: 'Denied' })])).toEqual(known(false, 's1/r1@1: used'));
  });
  it('all of them together, in both orders, also with no encounter: yes, and each is used', () => {
    const records = EPISODES.map(([, episode], i) => rev(`r${i + 1}`, { episode, encounter: i % 2 === 0 ? undefined : 'N0' }));
    const all = known(true, ...records.map((_, i) => `s1/r${i + 1}@1: used`));
    expect(run(version, 'any', records)).toEqual(all);
    expect(run(version, 'any', [...records].reverse())).toEqual(all);
  });

  it('a yes without an episode and a no of another one disagree, and both contributed', () => {
    const records = [rev('r1', { episode: UNREAD }), rev('r2', { episode: 'E0', assertion: 'Denied' })];
    expect(run(version, 'any', records)).toEqual(notKnown(['Conflicting'], 's1/r1@1: contributed to unknown', 's1/r2@1: contributed to unknown'));
    expect(run(version, 'any', [...records].reverse())).toEqual(run(version, 'any', records));
  });
  it('a yes of this episode is not preferred to a no of another one', () => {
    const records = [rev('r1'), rev('r2', { episode: 'E0', assertion: 'Denied' })];
    expect(run(version, 'any', records)).toEqual(notKnown(['Conflicting'], 's1/r1@1: contributed to unknown', 's1/r2@1: contributed to unknown'));
  });

  it.each(EPISODES)('the run does not know its own episode, and a yes %s: yes', (_what, episode) => {
    for (const cause of ['Missing', 'Conflicting', 'Unavailable', 'Invalid']) expect(run(version, 'any', [rev('r1', { episode })], { unknown: [cause] })).toEqual(known(true, 's1/r1@1: used'));
  });
  it('the run does not know its own episode, and there is no record: missing, and no cause of the context', () => {
    expect(run(version, 'any', [], { unknown: ['Conflicting'] })).toEqual(notKnown(['Missing']));
  });

  it('everything else about a record is still judged, and the reason is never the episode', () => {
    const other = { episode: 'E0', encounter: 'N0' };
    expect(
      run(version, 'any', [rev('r1', other), rev('r2', { ...other, assertionKind: 'PatientReport' }), rev('r3', { ...other, concept: OUT }), rev('r4', { ...other, subject: 'P2' }), rev('r5', other, 's9')]),
    ).toEqual(known(true, 's1/r1@1: used', 's1/r2@1: set aside, kind not admitted', 's1/r3@1: set aside, code not in the value set', 's1/r4@1: set aside, not a record of this type for this patient', 's9/r5@1: set aside, source not declared'));
    expect(run(version, 'any', [rev('r2', { ...other, assertionKind: 'PatientReport' })])).toEqual(notKnown(['Inadmissible'], 's1/r2@1: set aside, kind not admitted'));
  });
  it('a record without an episode that has another fault keeps that fault', () => {
    expect(run(version, 'any', [rev('r1', { episode: UNREAD, assertionKind: UNREAD })])).toEqual(notKnown(['Missing'], 's1/r1@1: contributed to unknown'));
    expect(run(version, 'any', [rev('r1', { episode: UNREAD, assertion: 'Perhaps' })])).toEqual(notKnown(['Invalid'], 's1/r1@1: contributed to unknown'));
  });
  it('a correction that moves the record to another episode, or takes its episode away, is used', () => {
    for (const episode of ['E0', UNREAD]) {
      const records = [rev('r1'), rev('r1', { revision: '2', supersedes: sup('r1'), author: AMEND, assertion: 'Denied', episode })];
      expect(run(version, 'any', records)).toEqual(known(false, 's1/r1@1: set aside, amended', 's1/r1@2: used'));
    }
  });
  it('a withdrawn record without an episode counts no more', () => {
    expect(run(version, 'any', [rev('r1', { episode: UNREAD })], KNOWN, [retract('x1', 'r1')])).toEqual(notKnown(['Missing'], 's1/r1@1: set aside, retracted'));
  });
  it('a source that was not fully read, or not read at all, still counts', () => {
    const yes = [rev('r1', { episode: UNREAD })];
    expect(run(version, 'any', yes, KNOWN, [], snap([{ ...COMPLETE, sources: ['s1'] }]))).toEqual(notKnown(['InsufficientEvidence'], 's1/r1@1: contributed to unknown'));
    // The failed read says it was for another episode. Under this rule its records would have counted.
    expect(run(version, 'any', yes, KNOWN, [], snap([COMPLETE], [failure('f1', { episode: 'E0' })]))).toEqual(notKnown(['Unavailable'], 's1/r1@1: contributed to unknown'));
  });

  // The control: today's results, which the card leaves as they are.
  it.each<[string, J[], J, ReturnType<typeof run>]>([
    ['a yes of this episode', [rev('r1')], KNOWN, known(true, 's1/r1@1: used')],
    ['a yes of another one', [rev('r1', { episode: 'E0' })], KNOWN, notKnown(['Inadmissible'], 's1/r1@1: set aside, wrong episode')],
    ['a yes without one', [rev('r1', { episode: UNREAD })], KNOWN, notKnown(['Missing'], 's1/r1@1: contributed to unknown')],
    ['a yes with one that cannot be read', [rev('r1', { episode: 7 })], KNOWN, notKnown(['Invalid'], 's1/r1@1: contributed to unknown')],
    ['a yes without one and a no of another one', [rev('r1', { episode: UNREAD }), rev('r2', { episode: 'E0', assertion: 'Denied' })], KNOWN, notKnown(['Missing', 'Inadmissible'], 's1/r1@1: contributed to unknown', 's1/r2@1: set aside, wrong episode')],
    ['a run that does not know its own, and a yes', [rev('r1')], { unknown: ['Conflicting'] }, notKnown(['Conflicting'], 's1/r1@1: contributed to unknown')],
  ])('the same records under `episode same, encounter any` are as today: %s', (_what, records, contextEpisode, expected) => {
    expect(run(version, 'same', records, contextEpisode)).toEqual(expected);
  });

  it('two items of one plan, one of any episode and one of this episode, each judge the same record by their own rule', () => {
    const both = pkg(source({ statements: [item(version, 'any', 'wide'), item(version, 'same', 'narrow'), 'define "w": "wide".value', 'define "n": "narrow".value'] }));
    const result = executeTyped(both, input([rev('r1', { episode: 'E0' })])) as unknown as J;
    expect(result.recordAccounting.map((a: ItemAccounting) => [a.query, lines(a)])).toEqual([
      ['narrow', ['s1/r1@1: set aside, wrong episode']],
      ['wide', ['s1/r1@1: used']],
    ]);
    expect([result.outputs.w.decision, result.outputs.n.decision]).toEqual([{ value: 'True' }, { value: 'Unknown', causes: ['Inadmissible'] }]);
  });

  describe('the question about records that disagree belongs to the run, as today', () => {
    const disagree = [rev('r1', { episode: UNREAD }), rev('r2', { episode: 'E0', assertion: 'Denied' })];
    const needOf = (episode: Episode, contextEpisode: J, records = disagree) => needTyped(program(version, episode), 'q', input(records, contextEpisode)).need as J;
    it('its key holds the episode of the run, and no episode of a record', () => {
      const need = needOf('any', KNOWN);
      expect(need).toMatchObject({ kind: 'evidence', causes: ['Conflicting'], key: { subject: 'P1', episode: 'E1' } });
      expect(Object.keys(need.key).sort()).toEqual(['contractDigest', 'episode', 'query', 'subject']);
      expect(needOf('any', { known: 'E2' }).key).toEqual({ ...need.key, episode: 'E2' });
    });
    it('a run without a known episode defers it', () => {
      expect(needOf('any', NOT_KNOWN)).toEqual({ kind: 'deferred', unresolvedBindings: ['episode'] });
    });
    it('it is another question than that of `episode same`', () => {
      const here = [rev('r1'), rev('r2', { assertion: 'Denied' })];
      const [any, same] = [needOf('any', KNOWN, here), needOf('same', KNOWN, here)];
      expect({ ...any.key, contractDigest: null }).toEqual({ ...same.key, contractDigest: null });
      expect(any.key.contractDigest).not.toEqual(same.key.contractDigest);
    });
  });

  describe('a preview', () => {
    const preview = (statements: string[], undecided: string[], applicability?: string): PreviewPackage => {
      const r = compileTextPreview(source({ statements, undecided, ...(applicability ? { applicability } : {}) }), 'x.ppl');
      if (r.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(r.diagnostics));
      return r.package;
    };
    const records = [rev('r1', { episode: UNREAD }), rev('r2', { episode: 'E0' }), rev('r3', { episode: 7 })];
    it('with something else undecided runs the item, also without a known episode of the run', () => {
      const open = preview([item(version, 'any'), 'define "pv": "q".value'], ['undecided "S": Boolean explains \'x\''], 'applicability "scope": undecided "S"');
      for (const context of [KNOWN, NOT_KNOWN]) {
        const result = previewTyped(open, input(records, context)) as unknown as J;
        expect(result.queryEvidence.evidence).toMatchObject({ status: 'Known', value: true });
        expect(result.outputs.pv.decision).toEqual({ value: 'True' });
        expect(lines(result.recordAccounting[0])).toEqual(['s1/r1@1: used', 's1/r2@1: used', 's1/r3@1: used']);
      }
    });
    it('with an undecided criterion sets no record aside for its episode', () => {
      const undecided = ['undecided "E": Boolean explains \'x\''];
      const of = (episode: Episode) => lines((previewTyped(preview([item(version, episode, 'q', { established: 'undecided "E"' }), 'define "pv": "q".value'], undecided), input(records)) as unknown as J).recordAccounting[0]);
      expect(of('any')).toEqual(['s1/r1@1: notJudged', 's1/r2@1: notJudged', 's1/r3@1: notJudged']);
      expect(of('same')).toEqual(['s1/r1@1: notJudged', 's1/r2@1: set aside, wrong episode', 's1/r3@1: notJudged']);
    });
  });

  it.each([
    ['normal', compileText],
    ['preview', compileTextPreview],
  ] as const)("%s: a program with an 'ask' beside it, or with 'encounter same', has one error", (_mode, compile) => {
    const at = (program: string, clause: string, word = clause): string => {
      const all = program.split('\n');
      const line = all.findIndex((l) => l.startsWith(`  ${clause}`));
      return `${line + 1}:${all[line]!.indexOf(word) + 1}`;
    };
    const errors = (program: string) => compile(program, 'x.ppl').diagnostics.map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column}`);
    const asked = text(version, 'any', version === '0' ? ASK : `${ASK} settles missing`);
    expect(errors(asked)).toEqual([`NOT_AVAILABLE_YET ${at(asked, 'ask')}`]);
    expect(errors(asked.replace('episode any', 'episode same'))).toEqual([]);
    const narrow = text(version, 'any').replace('encounter any', 'encounter same');
    expect(errors(narrow)).toEqual([`SYNTAX_ERROR ${at(narrow, 'admit', 'any')}`]);
    const earlier = text(version, 'earlier');
    expect(errors(earlier)).toEqual([`NOT_AVAILABLE_YET ${at(earlier, 'admit', 'earlier')}`]);
  });
});

// ---------- Any set of records

/** mulberry32: a fixed seed gives the same records in every run. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('random records: the episodes make no difference', () => {
  it.each(VERSIONS)("under version '%s' a run gives the evidence and the accounting that it gives with every record moved into its own episode", (version) => {
    const next = random(20270102);
    const pick = <X>(...from: readonly X[]): X => from[Math.floor(next() * from.length)]!;
    const place = () => ({ episode: pick<unknown>('E1', 'E0', 'E0', undefined, undefined, 7, ''), encounter: pick<unknown>('N1', 'N0', undefined, 7) });
    const content = () => ({
      assertion: pick<unknown>('Affirmed', 'Affirmed', 'Affirmed', 'Denied', 'Denied', 'Indeterminate', undefined, 'Perhaps'),
      assertionKind: pick<unknown>('ClinicianDocumented', 'ClinicianDocumented', 'ClinicianDocumented', 'ClinicianDocumented', 'PatientReport', undefined),
      concept: pick<unknown>({ system: 'demo-cs', code: 'item-x' }, { system: 'demo-cs', code: 'item-x' }, { system: 'demo-cs', code: 'item-x' }, { system: 'demo-cs', code: 'item-x' }, OUT, undefined),
    });
    const seen = { True: 0, False: 0, Unknown: 0, 'other than under episode same': 0 };
    for (let set = 0; set < 1000; set += 1) {
      const records: J[] = [];
      const retractions: J[] = [];
      for (let n = Math.floor(next() * 5); n > 0; n -= 1) {
        const id = `r${n}`;
        records.push(rev(id, { ...content(), ...place(), subject: pick('P1', 'P1', 'P1', 'P1', 'P1', 'P2') }, pick('s1', 's1', 's2', 's2', 's9')));
        const key = records[records.length - 1]!.key;
        // A correction keeps or moves the episode, and is allowed or not.
        if (next() < 0.25) records.push(rev(id, { ...content(), ...place(), revision: '2', supersedes: { ...key, revision: '1' }, author: pick<J>(AMEND, { actor: 'u2', permissions: [] }) }, key.source));
        if (next() < 0.1 && key.source === 's1') retractions.push(retract(`x${n}`, id));
      }
      const snapshot = pick(snap(), snap(), snap(), snap(), snap([{ ...COMPLETE, sources: ['s1'] }]));
      const moved = records.map((r) => ({ ...r, episode: 'E1' }));
      const outcome = (episode: Episode, revisions: J[], context: J) => {
        const r = executeTyped(program(version, episode), input(revisions, context, retractions, snapshot)) as unknown as J;
        return { evidence: r.queryEvidence.evidence, accounting: r.recordAccounting, finding: r.outputs.f.status };
      };
      const got = outcome('any', records, KNOWN);
      const want = outcome('same', moved, KNOWN);
      expect({ set, ...got }).toEqual({ set, ...want });
      expect({ set, ...outcome('any', moved, KNOWN) }).toEqual({ set, ...want });
      expect({ set, ...outcome('any', records, NOT_KNOWN) }).toEqual({ set, ...want });
      seen[got.finding.value as 'True'] += 1;
      if (JSON.stringify(outcome('same', records, KNOWN)) !== JSON.stringify(want)) seen['other than under episode same'] += 1;
    }
    // Each answer is reached often, and in most sets the episodes would have mattered under `episode same`.
    for (const [what, times] of Object.entries(seen)) expect([what, times > 30]).toEqual([what, true]);
  });
});

// ---------- The identity of the rule

describe('the identity of the rule', () => {
  const projection = (version: Version, episode: Episode) => {
    const p = program(version, episode);
    return contractDigestProjection(p, p.declarations.find((d) => d.kind === 'EvidenceQuery') as never);
  };
  const SAME_EPISODE = '"episode":{"eq":[{"field":["c","episode"]},{"ref":"ctx.episode"}]}';
  /** What is hashed for the demo item, written out by hand from the program in `support/s6-records.ts`. */
  const hashed = (version: Version, episode: string) =>
    JSON.parse(
      `{"admissible":{"assertionKind":["ClinicianDocumented"],"encounter":{"anyInEpisode":true},${episode}},"capabilityProfileVersion":"ppl-core-v0","corrections":{"authority":"demo-policy/same-source-amend@1"},"declaration":{"kind":"EvidenceQuery","output":"Evidence<Boolean>","subject":"patient"},"establishes":{"enumType":"AssertionValue","field":"assertion","value":"Affirmed"},"languageVersion":"ppl-2","policy":"explicit-assertion-v${version}","refutes":{"enumType":"AssertionValue","field":"assertion","value":"Denied"},"retrieve":{"recordType":"${T}","sources":["s1","s2"],"valueSet":{"coveredSystems":["demo-cs"],"expansion":[{"code":"item-x","system":"demo-cs"}],"id":"demo-vs/item-x@1"}},"scheme":"ppl-query-contract-digest/1"}`,
    );
  /** The hashes of the text above, made outside this library before the code of this card existed. The engine gave the `same` ones then. */
  const SHA: Record<Version, Record<Episode, string>> = {
    '0': { same: '245df489e3347f1e44a0834b425af593fa3972e90eba4c4402cd1fbf2478205a', any: '606d637085870f00e91092e4bac5271130f850a4ba2aec1bd5b5e39051705125' },
    '1': { same: 'd91a5927a995da73c85ea6366b335febd64b16c26ffa26b9b0ad9605b7175987', any: 'f0567a62ed28d0ad7f728f33b96e4526e9b25d8719b347ba23c4571dc20afaba' },
  };
  it.each(VERSIONS)("under version '%s', `episode same` keeps the digest it has today", (version) => {
    expect(projection(version, 'same')).toEqual(hashed(version, SAME_EPISODE));
    expect(contractDigest(projection(version, 'same')).sha256).toBe(SHA[version].same);
  });
  it.each(VERSIONS)("under version '%s', `episode any` has one of its own, and only the rule of the episode differs", (version) => {
    expect(projection(version, 'any')).toEqual(hashed(version, '"episode":{"anyEpisode":true}'));
    expect(idHash(hashed(version, '"episode":{"anyEpisode":true}'))).toBe(SHA[version].any);
    expect(contractDigest(projection(version, 'any')).sha256).toBe(SHA[version].any);
  });
  it('the four digests are four', () => expect(new Set(VERSIONS.flatMap((v) => Object.values(SHA[v]))).size).toBe(4));
  it('the shape of each word, and no shape for another word', () => {
    const shape = (episode: string) => legacyAdmissibleRules({ episode, encounter: 'any', assertionKinds: [] } as never);
    expect(shape('any')).toEqual({ episode: { anyEpisode: true }, encounter: { anyInEpisode: true } });
    expect(shape('same')).toEqual({ episode: { eq: [{ field: ['c', 'episode'] }, { ref: 'ctx.episode' }] }, encounter: { anyInEpisode: true } });
    expect(() => shape('earlier')).toThrow(/episode rule "earlier" has no engine form/);
  });
});

// ---------- The check of the episode by itself

describe("the episode check under 'any'", () => {
  const VS = { id: 'demo-vs/item-x@1', expansion: [{ system: 'demo-cs', code: 'item-x' }], coveredSystems: ['demo-cs'] };
  const s1Of = (revisions: J[]) => resolveTyped({ envelope: { recordType: T, subject: 'P1', sources: ['s1', 's2'] }, authorityRule: 'demo-policy/same-source-amend@1', revisions, retractions: [] });
  const check = (rule: unknown, revisions: J[], contextEpisode: unknown = KNOWN) => experimentalCheckEpisodeScope({ s1: s1Of(revisions), valueSet: VS.id, expansion: VS, rule, contextEpisode } as never) as J;

  it.each(EPISODES)("a record %s is NotConsulted, with nothing beside it, and `check` says 'any-episode'", (_what, episode) => {
    for (const context of [KNOWN, { unknown: ['Conflicting', 'Invalid'] }]) {
      const result = check('any', [rev('r1', { episode })], context);
      expect([result.check, result.contextEpisode]).toEqual(['any-episode', context]);
      expect(result.keys[0].possibilities).toEqual([{ kind: 'node', node: { revision: { source: 's1', localId: 'r1', revision: '1' } }, candidacy: 'InDomain', s2Findings: [], episode: { outcome: 'NotConsulted' } }]);
    }
  });
  it("under 'same' it is as before", () => {
    const result = check('same', [rev('r1', { episode: 'E0' })]);
    expect([result.check, result.keys[0].possibilities[0].episode]).toEqual(['same-episode', { outcome: 'DoesNotMatch', reason: 'OtherEpisode', recordEpisode: 'E0', contextEpisode: 'E1' }]);
  });
  it('a record outside the value set is still not evaluated, and one without a code keeps what the stage before found', () => {
    const { keys } = check('any', [rev('r1', { concept: OUT }), rev('r2', { concept: undefined, episode: undefined })]);
    expect(keys[0].possibilities[0]).toMatchObject({ candidacy: 'OutOfDomain', episode: { outcome: 'NotEvaluated', reason: 'OutOfDomain' } });
    expect(keys[1].possibilities[0]).toMatchObject({ candidacy: 'Unresolved', episode: { outcome: 'NotConsulted' } });
    expect(keys[1].possibilities[0].s2Findings.length).toBeGreaterThan(0);
  });
  it.each([[{ known: '' }], [{ known: ' \u2003' }], [{ known: 7 }], [{ unknown: [] }], [{ unknown: ['Bogus'] }], [{ known: 'E1', unknown: ['Missing'] }], [null], [undefined]])('the episode of the run must still be well formed: %j', (bad) => {
    // `undefined` by itself would take the default of `check`.
    const run = () => experimentalCheckEpisodeScope({ s1: s1Of([rev('r1')]), valueSet: VS.id, expansion: VS, rule: 'any', contextEpisode: bad } as never);
    expect(run).toThrow(EpisodeCheckConfigurationError);
    expect(run).toThrow('malformed evaluation episode');
  });
  it('a word or a shape that is not one of the two rules is refused', () => {
    for (const bad of ['earlier', 'other', 'Any', '', { anyEpisode: true }, null, ['any']]) expect(() => check(bad, [rev('r1')])).toThrow(EpisodeCheckConfigurationError);
  });
  it('the result is detached and frozen', () => {
    const context = { unknown: ['Missing'] };
    const result = check('any', [rev('r1')], context);
    context.unknown.push('Invalid');
    expect(result.contextEpisode).toEqual({ unknown: ['Missing'] });
    expect([result, result.keys, result.keys[0].possibilities[0].episode].every((o) => Object.isFrozen(o))).toBe(true);
  });
});

// ---------- With the cards that use it

describe('with the cards that use it (P6.42, P6.62, P6.63)', () => {
  const VS = { id: 'vs/x@1', expansion: [{ system: 'cs', code: 'c' }], coveredSystems: ['cs'] };
  /** A record as a source sends it that names no episode and no visit, as every record of Epic does. */
  const common = (type: string, kind: string, episode: unknown) => ({
    key: { source: 's1', localId: 'r1' },
    revision: '1',
    recordType: present(type),
    subject: present('P1'),
    supersedes: absent,
    episode,
    encounter: absent,
    concept: present([{ system: present('cs'), code: present('c') }]),
    assertionKind: present(kind),
    author: absent,
    provenance: absent,
    observed: absent,
    recorded: absent,
    storedAt: absent,
    unrecognized: [],
  });
  const ALLERGY = { clinicalStatus: present('active'), verificationStatus: present('confirmed') };
  const s1Of = (type: string, record: unknown) =>
    experimentalResolveRevisionHistory({ envelope: { recordType: type, subject: 'P1', sources: ['s1'] }, authorityRule: 'demo-policy/same-source-amend@1', revisions: [record], retractions: [] } as never);

  it.each<[string, (episode: unknown) => unknown]>([
    ['demo-model/DemoAllergy@0.1', (episode) => buildMadeUpRecord({ ...common('demo-model/DemoAllergy@0.1', 'ClinicianDocumented', episode), ...ALLERGY } as never)],
    ['epic/Allergy@0.1', (episode) => buildEpicRecord({ ...common('epic/Allergy@0.1', 'ClinicianDocumented', episode), ...ALLERGY, criticality: absent, reaction: absent, severity: absent } as never)],
  ])('an allergy of %s is admitted, of another episode and without one, also when the run does not know its own', (type, make) => {
    for (const episode of [absent, present('E0')]) {
      for (const contextEpisode of [KNOWN, NOT_KNOWN]) {
        const of = (rule: Episode) =>
          (experimentalCheckAdmissibility({ s1: s1Of(type, make(episode)), valueSet: VS.id, expansion: VS, admissible: { episode: rule, encounter: 'any', assertionKinds: ['ClinicianDocumented'] }, contextEpisode, contextEncounter: NOT_KNOWN } as never) as J).keys[0].possibilities[0];
        expect(of('any')).toMatchObject({ rules: { episode: { outcome: 'NotConsulted' } }, admissibility: { outcome: 'Admissible' } });
        expect(of('same').admissibility.outcome).not.toBe('Admissible');
      }
    }
  });

  it('the contract of a reading hands the word on, and a measurement without an episode passes the episode check', () => {
    // P6.42 has not joined, so the value itself (110) cannot be held yet: selection does not know the kind `Measured`.
    const { tree, diagnostics } = parseProgram(
      `ppl 2\nlibrary X version '1'\ndefinitions { codesystem "CS": 'cs'\nvalueset "VS": 'vs/x' version '1' }\nreading "R"\n  policy 'single-quantity' version '1'\n  records 'demo-model/DemoMeasurement' version '0.1'\n  sources 's1'\n  concept in "VS"\n  corrections 'demo-policy/same-source-amend' version '1'\n  admit episode any, encounter any, kind 'Measured'\n  unit 'mg/dL' step 1\n  use latest\n`,
      'x.ppl',
    );
    expect(diagnostics).toEqual([]);
    const contract = lowerReading(tree!.statements.find((s): s is ReadingNode => s.kind === 'reading')!, resolveNames(tree!).names);
    expect(contract?.admissible).toEqual({ episode: 'any', encounter: 'any', assertionKinds: ['Measured'] });
    const record = buildMadeUpRecord({ ...common('demo-model/DemoMeasurement@0.1', 'Measured', absent), value: present(quantityOf('110', 'mg/dL')) } as never);
    const result = experimentalCheckEpisodeScope({ s1: s1Of(contract!.recordType, record), valueSet: contract!.valueSet, expansion: VS, rule: contract!.admissible.episode, contextEpisode: KNOWN } as never) as J;
    expect(result.keys[0].possibilities[0].episode).toEqual({ outcome: 'NotConsulted' });
  });
});
