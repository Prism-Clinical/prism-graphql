/**
 * EXPERIMENTAL, NONCLINICAL. I7 identity sub-slice (need-identity-proposal.md). The expected text
 * and relationships come from the proposal, never from the production projection: the base text is the
 * proposal's, derived by hand. Its hash (scheme /1, P4.3) was made from that text with an independent CBOR library.
 *
 * Not proved here: that a built-in identifier (record type, authority rule, policy, language or
 * profile version) keeps one specified meaning across releases. That is a versioning obligation
 * (proposal 2.2, Rule B), not something a unit test can show.
 */
import { legacyAdmissibleRules } from '../compile/legacy-rules';
import canonicalize from 'canonicalize';
import { contractDigestProjection } from '../identity';
import {
  CONTRACT_DIGEST_SCHEME,
  compileText,
  compileTextPreview,
  experimentalNeedIdentity as id,
  NeedIdentityConfigurationError,
  type CompiledPackage,
  type JsonValue,
  type NeedIdentityInput,
  type NeedIdentityResult,
  type NeedKey,
  type PreviewPackage,
} from '../index';

type J = { [k: string]: any };
const T = 'demo-model/DemoAssessment@0.1';
const PIN = 'demo-vs/item-x@1';

/** The definitions of the base: one value set with one code. */
const DEFINITIONS = [`codesystem "demo-cs": 'demo-cs'`, `valueset "item-x": 'demo-vs/item-x' version '1'`, `expansion "item-x" covers "demo-cs" codes { 'item-x' from "demo-cs" }`];
/** The clauses of the base evidence, by name, as they are written. */
const CLAUSES = {
  policy: "policy 'explicit-assertion' version '0'",
  records: "records 'demo-model/DemoAssessment' version '0.1'",
  sources: "sources 's1', 's2'",
  concept: 'concept in "item-x"',
  corrections: "corrections 'demo-policy/same-source-amend' version '1'",
  admit: "admit episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'",
  established: "established when assertion = 'Affirmed'",
  refuted: "refuted when assertion = 'Denied'",
};
type Clause = keyof typeof CLAUSES;
interface Over {
  pkg?: string;
  qid?: string;
  /** Clauses that replace those of the base. */
  clauses?: Partial<Record<Clause, string>>;
  /** The order in which the clauses are written. */
  order?: readonly Clause[];
  /** `evidence "q": undecided "H"`: the evidence has no clauses. */
  wholeUndecided?: string;
  definitions?: string[];
  undecided?: string[];
  applicability?: string;
  first?: string[];
  extra?: string[];
  label?: string;
}
/** One evidence statement with the base clauses, or those given. */
const evidence = (qid: string, clauses: Partial<Record<Clause, string>> = {}, order: readonly Clause[] = Object.keys(CLAUSES) as Clause[]): string[] => [
  `evidence "${qid}"`,
  ...order.map((name) => `  ${clauses[name] ?? CLAUSES[name]}`),
];
/** The proposal's section 4 base, as text (P5.5): q.demo in package pkg.a. */
function source(over: Over = {}): string {
  const qid = over.qid ?? 'q.demo';
  return [
    'ppl 2',
    `library "${over.pkg ?? 'pkg.a'}" version '0'`,
    'definitions {',
    ...(over.definitions ?? DEFINITIONS),
    '}',
    ...(over.undecided ?? []),
    over.applicability ?? 'applicability "scope": true',
    ...(over.first ?? []),
    ...(over.wholeUndecided ? [`evidence "${qid}": undecided "${over.wholeUndecided}"`] : evidence(qid, over.clauses, over.order)),
    `define "pv": "${qid}".value`,
    'finding "f": "pv"',
    `  label '${over.label ?? 'Schematic finding (nonclinical)'}'`,
    ...(over.extra ?? []),
    '',
  ].join('\n');
}

function compiled(text: string): CompiledPackage {
  const r = compileText(text, 'x.ppl');
  if (r.outcome !== 'Compiled') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
function preview(text: string): PreviewPackage {
  const r = compileTextPreview(text, 'x.ppl');
  if (r.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(r.diagnostics));
  return r.package;
}
const CTX = { subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } };
const BASE = compiled(source());
const run = (pkg: CompiledPackage | PreviewPackage = BASE, over: Partial<Record<keyof NeedIdentityInput, unknown>> = {}, query = 'q.demo'): NeedIdentityResult =>
  id({ package: pkg, query, ...CTX, ...over } as NeedIdentityInput);
const key = (...a: Parameters<typeof run>): NeedKey => {
  const r = run(...a);
  if (!('key' in r)) throw new Error(`expected a key, got ${JSON.stringify(r)}`);
  if (!('encounter' in r.key)) throw new Error('expected a five-member key'); // R8a: narrows the widened key type
  return r.key;
};
const bytes = (k: NeedKey) => canonicalize(k) as string;
const digestOf = (text: string) => key(compiled(text)).contractDigest;

/** Proposal section 4, verbatim but for the scheme: `/1` since P4.3, `/0` in the proposal. */
const BASE_BYTES =
  '{"admissible":{"assertionKind":["ClinicianDocumented","PatientReport"],"encounter":{"eq":[{"field":["c","encounter"]},{"ref":"ctx.encounter"}]},"episode":{"eq":[{"field":["c","episode"]},{"ref":"ctx.episode"}]}},"capabilityProfileVersion":"ppl-core-v0","corrections":{"authority":"demo-policy/same-source-amend@1"},"declaration":{"kind":"EvidenceQuery","output":"Evidence<Boolean>","subject":"patient"},"establishes":{"enumType":"AssertionValue","field":"assertion","value":"Affirmed"},"languageVersion":"ppl-1","policy":"explicit-assertion-v0","refutes":{"enumType":"AssertionValue","field":"assertion","value":"Denied"},"retrieve":{"recordType":"demo-model/DemoAssessment@0.1","sources":["s1","s2"],"valueSet":{"coveredSystems":["demo-cs"],"expansion":[{"code":"item-x","system":"demo-cs"}],"id":"demo-vs/item-x@1"}},"scheme":"ppl-query-contract-digest/1"}';
/** P4.3: SHA-256 of the same value as CBOR, encoded with cborg 7.0.1 and not with this library. */
const BASE_SHA = 'aad9a0525cf7cf1b0e7588d3fb16943d636f59533afc8ced534c9b551c7dc102';
const BASE_DIGEST = { scheme: 'ppl-query-contract-digest/1', sha256: BASE_SHA };

describe('base projection and key (proposal sections 2–4)', () => {
  test('the projection serializes to the hand-derived bytes', () => {
    const decl = BASE.declarations.find((d) => d.id === 'q.demo')!;
    expect(canonicalize(contractDigestProjection(BASE, decl as never))).toBe(BASE_BYTES);
  });

  test('the key is package-qualified and its digest is the hash of the hand-derived value', () => {
    expect(CONTRACT_DIGEST_SCHEME).toBe('ppl-query-contract-digest/1');
    expect(BASE_SHA).toMatch(/^[0-9a-f]{64}$/);
    expect(run()).toEqual({ key: { query: { package: 'pkg.a', id: 'q.demo' }, contractDigest: BASE_DIGEST, subject: 'P1', episode: 'E1', encounter: 'N1' } });
  });

  test('deterministic: two calls give identical canonical bytes', () => {
    expect(bytes(key())).toBe(bytes(key()));
  });
});

describe('equivalences: same digest and key (X1–X6, X15, X19, X23)', () => {
  const same = (text: string) => expect(key(compiled(text))).toEqual(key());

  test('X1 the order in which the clauses are written', () => {
    same(source({ order: ['refuted', 'established', 'admit', 'corrections', 'concept', 'sources', 'records', 'policy'] }));
    same(source({ clauses: { admit: "admit kind 'ClinicianDocumented', 'PatientReport', encounter same, episode same" } }));
  });
  test('X2 sources reordered', () => same(source({ clauses: { sources: "sources 's2', 's1'" } })));
  // The JSON test also repeated a kind. Text refuses a repeated kind where it is written (see s3-assertion-kind.test.ts).
  test('X3 assertionKind reordered', () => same(source({ clauses: { admit: "admit episode same, encounter same, kind 'PatientReport', 'ClinicianDocumented'" } })));
  test('X4 expansion reordered; coveredSystems reordered', () => {
    const vs = (codes: string, covers: string) => [`codesystem "demo-cs": 'demo-cs'`, `codesystem "b-cs": 'b-cs'`, `valueset "item-x": 'demo-vs/item-x' version '1'`, `expansion "item-x" covers ${covers} codes { ${codes} }`];
    const a = digestOf(source({ definitions: vs(`'item-x' from "demo-cs", 'z' from "b-cs"`, '"demo-cs", "b-cs"') }));
    expect(a).not.toEqual(BASE_DIGEST);
    expect(digestOf(source({ definitions: vs(`'z' from "b-cs", 'item-x' from "demo-cs"`, '"b-cs", "demo-cs"') }))).toEqual(a);
    // The JSON test also repeated a code and a covered system. Text refuses both where they are written.
    for (const [codes, covers] of [[`'z' from "b-cs", 'z' from "b-cs"`, '"b-cs"'], [`'z' from "b-cs"`, '"b-cs", "b-cs"']] as const) {
      expect(compileText(source({ definitions: vs(codes, covers) }), 'x.ppl').outcome).toBe('CompileFailure');
    }
  });
  // The JSON test also changed the package state. Text has no package state.
  test('X5 label and statement position (every location changes)', () => {
    same(source({ label: 'Another label' }));
    same(source({ first: ['define "p0": true'] }));
  });
  test('X5 cites and locations are excluded by construction (projection helper)', () => {
    const decl = BASE.declarations.find((d) => d.id === 'q.demo')! as J;
    const moved = { ...decl, cites: ['ref.other'], location: '/nodes/9', contract: { ...decl.contract, location: '/x', source: { other: true }, establishes: { ...decl.contract.establishes, location: '/y' } } };
    expect(canonicalize(contractDigestProjection(BASE, moved as never))).toBe(BASE_BYTES);
  });
  test('X6 another query, predicate and an unpinned value set added', () => {
    same(
      source({
        definitions: [...DEFINITIONS, `codesystem "u": 'u'`, `valueset "unused": 'demo-vs/unused' version '1'`, `expansion "unused" covers "u" codes { 'u' from "u" }`],
        extra: [...evidence('q.other', { sources: "sources 's9'" }), 'define "p9": "q.other".value'],
      }),
    );
  });
  test('X23 a revised package with the same namespace and contract keeps the key (X15/X19: the API takes no snapshot or build input)', () => {
    same(source({ label: 'revised', extra: ['define "p9": true'] }));
  });
});

describe('executable changes: digest and key differ (X7–X12)', () => {
  const differs = (text: string) => {
    const k = key(compiled(text));
    expect(k.contractDigest.sha256).not.toBe(BASE_SHA);
    expect(bytes(k)).not.toBe(bytes(key()));
  };
  const vs = (version: string, codes: string, covers = '"demo-cs"') => [`codesystem "demo-cs": 'demo-cs'`, `codesystem "other-cs": 'other-cs'`, `valueset "item-x": 'demo-vs/item-x' version '${version}'`, `expansion "item-x" covers ${covers} codes { ${codes} }`];
  const ITEM_X = `'item-x' from "demo-cs"`;
  test('the extra code system of these definitions changes nothing', () => expect(digestOf(source({ definitions: vs('1', ITEM_X) }))).toEqual(BASE_DIGEST));
  test('X7 establishes value', () => differs(source({ clauses: { established: "established when assertion = 'Indeterminate'" } })));
  test('refutes value', () => differs(source({ clauses: { refuted: "refuted when assertion = 'Indeterminate'" } })));
  test('X8 assertionKind subset (d-ak1)', () => differs(source({ clauses: { admit: "admit episode same, encounter same, kind 'ClinicianDocumented'" } })));
  test('X10 same value-set ID, added code (Rule V)', () => differs(source({ definitions: vs('1', `${ITEM_X}, 'item-y' from "demo-cs"`) })));
  test('same value-set ID, other covered systems (Rule V)', () => differs(source({ definitions: vs('1', ITEM_X, '"demo-cs", "other-cs"') })));
  test('X11 same expansion under another value-set ID', () => differs(source({ definitions: vs('2', ITEM_X) })));
  test('X12 another source', () => differs(source({ clauses: { sources: "sources 's1', 's2', 's3'" } })));

  // Settings this compiler subset admits only one value for (X9, X21, record type, policy, versions,
  // declaration signature, admissible rules): tested on the projection helper with internal fixtures.
  test('internal fixtures: every remaining executable member changes the projection', () => {
    const decl = BASE.declarations.find((d) => d.id === 'q.demo')! as J;
    const c = decl.contract;
    const base = canonicalize(contractDigestProjection(BASE, decl as never));
    const variants: [string, J, J][] = [
      ['X9/X21 authority rule', BASE, { ...decl, contract: { ...c, authorityRule: 'demo-policy/other@1' } }],
      ['record type', BASE, { ...decl, contract: { ...c, recordType: 'demo-model/DemoAssessment@0.2' } }],
      ['policy', BASE, { ...decl, contract: { ...c, kind: 'explicit-assertion-v1' } }],
      // P2.5: the rules are typed words. The episode rule has one value, so only the encounter rule can vary.
      ['encounter rule', BASE, { ...decl, contract: { ...c, admissible: { ...c.admissible, encounter: 'any' } } }],
      ['criterion field', BASE, { ...decl, contract: { ...c, establishes: { ...c.establishes, field: 'other' } } }],
      ['criterion enum type', BASE, { ...decl, contract: { ...c, refutes: { ...c.refutes, enumType: 'Other' } } }],
      ['declaration output', BASE, { ...decl, output: 'Evidence<Other>' }],
      ['declaration subject', BASE, { ...decl, subject: 'other' }],
      ['language version', { ...BASE, languageVersion: 'ppl-2' }, decl],
      ['capability profile', { ...BASE, capabilityProfileVersion: 'ppl-core-v1' }, decl],
    ];
    for (const [, program, d] of variants) expect(canonicalize(contractDigestProjection(program as never, d as never))).not.toBe(base);
  });
});

describe('key components (X13, X14, X16, X22)', () => {
  test('X13 subject, episode and encounter each change the key, not the digest', () => {
    for (const over of [{ subject: 'P2' }, { contextEpisode: { known: 'E2' } }, { contextEncounter: { known: 'N2' } }]) {
      const k = key(BASE, over);
      expect(k.contractDigest).toEqual(BASE_DIGEST);
      expect(bytes(k)).not.toBe(bytes(key()));
    }
  });
  test('X14 another query ID with the same contract', () => {
    const k = key(compiled(source({ qid: 'q.demo2' })), {}, 'q.demo2');
    expect(k.contractDigest).toEqual(BASE_DIGEST);
    expect(k.query).toEqual({ package: 'pkg.a', id: 'q.demo2' });
  });
  test('X22 same contract in another package namespace: same digest, different key', () => {
    const b = key(compiled(source({ pkg: 'pkg.b' })));
    expect(b.contractDigest).toEqual(BASE_DIGEST);
    expect(b.query).toEqual({ package: 'pkg.b', id: 'q.demo' });
    expect(bytes(b)).not.toBe(bytes(key()));
  });
  test('X16 separator-containing components stay distinct', () => {
    const a = key(BASE, { subject: 'P1,E1', contextEpisode: { known: 'N1' }, contextEncounter: { known: 'N2' } });
    const b = key(BASE, { subject: 'P1', contextEpisode: { known: 'E1,N1' }, contextEncounter: { known: 'N2' } });
    expect(bytes(a)).not.toBe(bytes(b));
    // Package/query split across a separator: "a.b" + "c" vs "a" + "b.c".
    const p1 = key(compiled(source({ pkg: 'pkg.a.q', qid: 'demo' })), {}, 'demo');
    const p2 = key(compiled(source({ pkg: 'pkg.a', qid: 'q.demo' })));
    expect(bytes(p1)).not.toBe(bytes(p2));
  });
});

describe('preview packages and holes (X18, proposal 2.4)', () => {
  const SCOPE_HOLE = { undecided: [`undecided "H-S": Boolean explains 'scope undecided'`], applicability: 'applicability "scope": undecided "H-S"' };
  const item = (h: string, type = 'Boolean') => `undecided "${h}": ${type} explains '${h} undecided'`;
  /** The base with an undecided scope, and each named criterion undecided. */
  const withHoles = (holes: Partial<Record<'established' | 'refuted', string>>) =>
    preview(
      source({
        ...SCOPE_HOLE,
        undecided: [...SCOPE_HOLE.undecided, ...Object.values(holes).map((h) => item(h))],
        clauses: Object.fromEntries(Object.entries(holes).map(([clause, h]) => [clause, `${clause} when undecided "${h}"`])),
      }),
    );

  test('a complete query in a PreviewPackage has the same digest and key as when compiled normally', () => {
    expect(run(preview(source(SCOPE_HOLE)))).toEqual(run());
  });
  test('criterion holes in each combination, and a whole-contract hole, give noContractIdentity', () => {
    expect(run(withHoles({ established: 'H-E' }))).toEqual({ noContractIdentity: { holes: ['H-E'] } });
    expect(run(withHoles({ refuted: 'H-R' }))).toEqual({ noContractIdentity: { holes: ['H-R'] } });
    expect(run(withHoles({ established: 'H-E', refuted: 'H-R' }))).toEqual({ noContractIdentity: { holes: ['H-E', 'H-R'] } });
    const whole = preview(source({ undecided: [item('H-C', 'Evidence')], wholeUndecided: 'H-C' }));
    expect(run(whole)).toEqual({ noContractIdentity: { holes: ['H-C'] } });
  });
  test('a hole takes precedence over unknown bindings (proposal 1: unresolvedBindings needs a complete contract)', () => {
    expect(run(withHoles({ established: 'H-E' }), { contextEpisode: { unknown: ['Missing'] } })).toEqual({ noContractIdentity: { holes: ['H-E'] } });
  });
});

describe('unresolved bindings (X17, X17b)', () => {
  test('one or both unknown, in key order, each once', () => {
    expect(run(BASE, { contextEpisode: { unknown: ['Conflicting'] } })).toEqual({ unresolvedBindings: ['episode'] });
    expect(run(BASE, { contextEncounter: { unknown: ['Missing'] } })).toEqual({ unresolvedBindings: ['encounter'] });
    expect(run(BASE, { contextEncounter: { unknown: ['Missing'] }, contextEpisode: { unknown: ['Missing', 'Invalid'] } })).toEqual({ unresolvedBindings: ['episode', 'encounter'] });
  });
});

describe('configuration errors', () => {
  const bad = (input: unknown, msg: RegExp) => expect(() => id(input as NeedIdentityInput)).toThrow(msg);
  const ok = { package: BASE, query: 'q.demo', ...CTX };
  test('error class', () => expect(() => id(null as never)).toThrow(NeedIdentityConfigurationError));

  test('input shape: object, plain, only the five fields, all present, data properties only', () => {
    bad(null, /input must be an object/);
    bad([], /input must be an object/);
    bad(Object.assign(Object.create({ x: 1 }), ok), /plain object/);
    for (const extra of ['contractDigest', 'projection', 'namespace', 'packageId', 'valueSets', 'episode']) bad({ ...ok, [extra]: 'x' }, /unexpected input field/);
    bad({ ...ok, [Symbol('s')]: 1 }, /unexpected input field/);
    const { subject: _s, ...noSubject } = ok;
    bad(noSubject, /missing input field\(s\) subject/);
    let reads = 0;
    const accessor = { ...ok };
    Object.defineProperty(accessor, 'query', { get: () => (reads += 1, 'q.demo'), enumerable: true });
    bad(accessor, /data property/);
    expect(reads).toBe(0);
  });

  test('authenticity: copies and fabrications are rejected', () => {
    bad({ ...ok, package: { ...BASE } }, /produced by the compiler/);
    bad({ ...ok, package: JSON.parse(JSON.stringify(BASE)) }, /produced by the compiler/);
  });

  test('query ownership: non-string, absent, non-query and other-package IDs', () => {
    bad({ ...ok, query: 1 }, /query must be a string/);
    bad({ ...ok, query: 'q.missing' }, /not an EvidenceQuery/);
    bad({ ...ok, query: 'pv' }, /not an EvidenceQuery/);
    bad({ ...ok, query: 'f' }, /not an EvidenceQuery/);
    bad({ ...ok, package: compiled(source({ qid: 'q.other' })) }, /not an EvidenceQuery/);
  });

  test('subject must be a string without lone surrogates', () => {
    bad({ ...ok, subject: 1 }, /subject must be a string/);
    bad({ ...ok, subject: '\uD800' }, /lone surrogate/);
  });

  // P5.5: the JSON test put a lone surrogate in the package name, the query name, a code, a covered system and a
  // source, and expected the identity to refuse each. Text cannot hold a lone surrogate: the compiler refuses the
  // whole text first (SOURCE_ENCODING), so no compiled package can carry one to the identity.
  test('a lone surrogate never reaches the identity from text; a valid surrogate pair is ordinary data (review P2)', () => {
    const LONE = '\uD800';
    for (const text of [source({ pkg: `pkg.${LONE}` }), source({ qid: `q.${LONE}` }), source({ clauses: { sources: `sources 's1', 's${LONE}'` } })]) {
      const r = compileText(text, 'x.ppl');
      expect([r.outcome, r.diagnostics[0]!.code]).toEqual(['CompileFailure', 'SOURCE_ENCODING']);
    }
    expect(key(compiled(source({ pkg: 'pkg.😀' }))).query.package).toBe('pkg.😀');
  });

  test('malformed bindings are configuration errors, never unresolved', () => {
    const malformed: unknown[] = [
      null, 'E1', [], {}, { known: '' }, { known: '  ' }, { known: 1 }, { known: '\uDC00' }, { unknown: [] }, { unknown: ['Bogus'] },
      { unknown: ['Missing', 'Missing'] }, { known: 'E1', unknown: ['Missing'] }, { other: 'E1' },
      Object.defineProperty({ x: 1 }, 'known', { value: 'E1', enumerable: false }),
      Object.assign(Object.create({ inherited: 1 }), { known: 'E1' }),
      { known: () => 'E1' },
    ];
    for (const b of malformed) {
      bad({ ...ok, contextEpisode: b }, /contextEpisode/);
      bad({ ...ok, contextEncounter: b }, /contextEncounter/);
    }
    const getter = Object.defineProperty({}, 'known', { get: () => 'E1', enumerable: true });
    bad({ ...ok, contextEpisode: getter }, /accessor/);
  });

  test('configuration errors precede every outcome: malformed binding with a hole or an unknown binding still throws', () => {
    const holed = preview(source({ undecided: [`undecided "H-E": Boolean explains 'x'`], clauses: { established: 'established when undecided "H-E"' } }));
    bad({ ...ok, package: holed, contextEncounter: { known: '' } }, /contextEncounter/);
    bad({ ...ok, contextEpisode: { unknown: ['Missing'] }, contextEncounter: { known: '' } }, /contextEncounter/);
  });
});

describe('ownership', () => {
  test('outputs are detached and deeply frozen; caller inputs are unchanged and not frozen', () => {
    const ep = { known: 'E1' };
    const en = { unknown: ['Missing'] as string[] };
    const input = { package: BASE, query: 'q.demo', subject: 'P1', contextEpisode: ep, contextEncounter: { known: 'N1' } };
    const before = JSON.stringify(input);
    const r = id(input as NeedIdentityInput) as { key: NeedKey };
    expect(JSON.stringify(input)).toBe(before);
    expect(Object.isFrozen(ep) || Object.isFrozen(input)).toBe(false);
    for (const o of [r, r.key, r.key.query, r.key.contractDigest]) expect(Object.isFrozen(o)).toBe(true);
    ep.known = 'E9';
    expect(r.key.episode).toBe('E1');

    const u = id({ ...input, contextEncounter: en } as NeedIdentityInput) as { unresolvedBindings: string[] };
    expect(Object.isFrozen(u.unresolvedBindings)).toBe(true);
    expect(Object.isFrozen(en.unknown)).toBe(false);
  });
});

describe('P2.5 the adapter from typed admissible rules to the JSON shapes', () => {
  // The P2.5 review found that nothing tested these refusals.
  it('refuses a rule word that has no engine form, and never guesses one', () => {
    expect(() => legacyAdmissibleRules({ episode: 'earlier', encounter: 'same', assertionKinds: [] } as never)).toThrow(/invariant: episode rule "earlier" has no engine form/);
    expect(() => legacyAdmissibleRules({ episode: 'same', encounter: 'other', assertionKinds: [] } as never)).toThrow(/invariant: encounter rule "other" has no engine form/);
  });
  it('gives the two encounter shapes', () => {
    expect(legacyAdmissibleRules({ episode: 'same', encounter: 'any', assertionKinds: [] } as never).encounter).toEqual({ anyInEpisode: true });
    expect(legacyAdmissibleRules({ episode: 'same', encounter: 'same', assertionKinds: [] } as never).encounter).toEqual({ eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] });
  });
});
