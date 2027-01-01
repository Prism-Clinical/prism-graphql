import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compiledKind } from '../../compile/compile';
import { register } from '../../compile/registry';
import type { CompiledProgram, QueryContract } from '../../compile/types';
import { experimentalCompile, experimentalCompilePreview, experimentalNeedIdentity, type JsonValue } from '../../index';
import { lowerAsk, lowerEvidence } from '../../text/lower-evidence';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { EvidenceNode } from '../../text/tree';

const LIB = join(__dirname, '../../..');
const DOCS = join(LIB, '../../docs/superpowers/records/pathway-language');
const text = (name: string) => readFileSync(join(__dirname, '../programs', name), 'utf8');
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as JsonValue;

/** Every `evidence` of a text program with its lowered contract and the errors of lowering it. */
function lowerAll(source: string) {
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics).toEqual([]);
  const { names, diagnostics: nameErrors } = resolveNames(tree!);
  expect(nameErrors).toEqual([]);
  return tree!.statements
    .filter((s): s is EvidenceNode => s.kind === 'evidence')
    .map((node) => {
      const errors: string[] = [];
      const contract = lowerEvidence(node, names, (code, span, message, related) =>
        errors.push(`${code} ${span.start.line}:${span.start.column}${related ? ` (first ${related.start.line}:${related.start.column})` : ''} ${message}`),
      );
      const ask = lowerAsk(node, (code, span, message) => errors.push(`${code} ${span.start.line}:${span.start.column} ${message}`));
      return { name: node.name.value, contract, ask, errors };
    });
}

/** The JSON program compiled, in the mode that accepts it. */
function compiledJson(program: JsonValue): CompiledProgram {
  const normal = experimentalCompile(program);
  if (normal.outcome === 'Compiled') return normal.package;
  const preview = experimentalCompilePreview(program);
  if (preview.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(preview.diagnostics));
  return preview.package;
}

/** The JSON package with each evidence contract replaced by the one lowered from text, as a package of its own. */
function withTextContracts(pkg: CompiledProgram, lowered: ReturnType<typeof lowerAll>): CompiledProgram {
  const contracts = new Map(lowered.map((l) => [l.name, l.contract]));
  const replaced = { ...pkg, declarations: pkg.declarations.map((d) => (d.kind === 'EvidenceQuery' ? { ...d, contract: contracts.get(d.id)! } : d)) };
  return register({ package: replaced }, compiledKind(pkg)!).package;
}

const withoutLocations = (value: unknown) => value === undefined ? undefined : JSON.parse(JSON.stringify(value, (key, v) => (key === 'location' || key === 'locations' ? undefined : v)));
const identity = (pkg: CompiledProgram, query: string) =>
  experimentalNeedIdentity({ package: pkg as never, query, subject: 'p1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } });

const PROGRAMS: [string, string, string][] = [
  ['schematic', 'schematic.ppl', join(LIB, 'try/programs/schematic.ppl.json')],
  ['GERD synthetic', 'gerd-synthetic.ppl', join(LIB, 'try/gerd/synthetic.ppl.json')],
  ['GERD source preview', 'gerd-preview.ppl', join(LIB, 'try/gerd/source-preview.ppl.json')],
  ['UTI draft', 'uti.ppl', join(DOCS, 'gap-analysis/uti-treatment/uti.ppl.json')],
];

describe('P2.5 the trial programs: text evidence gives the JSON version\'s contract and digest', () => {
  it.each(PROGRAMS)('%s', (_name, textFile, jsonFile) => {
    const lowered = lowerAll(text(textFile));
    expect(lowered.flatMap((l) => l.errors)).toEqual([]);
    const pkg = compiledJson(json(jsonFile));
    const queries = pkg.declarations.filter((d) => d.kind === 'EvidenceQuery');
    expect(lowered.map((l) => l.name).sort()).toEqual(queries.map((q) => q.id).sort());
    expect(queries.length).toBeGreaterThan(0);

    const fromText = withTextContracts(pkg, lowered);
    for (const q of queries) {
      if (q.kind !== 'EvidenceQuery') continue;
      const l = lowered.find((x) => x.name === q.id)!;
      // The whole contract, which covers the fixed parts the compiler writes: its kind and the pending obligation (R-LANG-9).
      expect(withoutLocations(l.contract)).toEqual(withoutLocations(q.contract));
      expect(withoutLocations(l.ask ?? undefined)).toEqual(withoutLocations(q.assessment));
      // The identity of the need, with the contract digest in it, from the engine's own function.
      const expected = identity(pkg, q.id);
      expect(identity(fromText, q.id)).toEqual(expected);
      if (q.contract.kind === 'explicit-assertion-v0') expect((expected as { key: { contractDigest: { sha256: string } } }).key.contractDigest.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it('covers complete contracts, undecided criteria and whole undecided rules', () => {
    const kinds = new Set(PROGRAMS.flatMap(([, textFile]) => lowerAll(text(textFile)).map((l) => l.contract!.kind)));
    expect([...kinds].sort()).toEqual(['explicit-assertion-v0', 'hole']);
  });
});

const HEADER = "ppl 2\nlibrary X version '1'\ndefinitions { codesystem \"CS\": 'cs'\nvalueset \"VS\": 'vs/x' version '1' }\nundecided \"U\": Boolean explains 'x'\ndefine \"Ev\": true\n";
const CLAUSES: Record<string, string> = {
  policy: "policy 'explicit-assertion' version '0'",
  records: "records 'demo-model/DemoAssessment' version '0.1'",
  sources: "sources 's1', 's2'",
  concept: 'concept in "VS"',
  corrections: "corrections 'demo-policy/same-source-amend' version '1'",
  admit: "admit episode same, encounter same, kind 'ClinicianDocumented'",
  established: "established when assertion = 'Affirmed'",
  refuted: "refuted when assertion = 'Denied'",
};
/** One evidence statement, each clause on its own line from line 8, with some clauses replaced or added. */
const evidence = (changes: Record<string, string> = {}, extra: string[] = []) =>
  `${HEADER}evidence "E"\n${[...Object.entries({ ...CLAUSES, ...changes }).map(([, clause]) => clause), ...extra].map((c) => `  ${c}`).join('\n')}\n`;
const lowerOne = (source: string, parseErrors: string[] = []) => {
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics.map((d) => d.code)).toEqual(parseErrors);
  const { names } = resolveNames(tree!);
  const node = tree!.statements.find((s): s is EvidenceNode => s.kind === 'evidence')!;
  const errors: string[] = [];
  const contract = lowerEvidence(node, names, (code, span, message, related) =>
    errors.push(`${code} ${span.start.line}:${span.start.column}${related ? ` (first ${related.start.line}:${related.start.column})` : ''} ${message}`),
  );
  const ask = lowerAsk(node, (code, span, message) => errors.push(`${code} ${span.start.line}:${span.start.column} ${message}`));
  return { contract, ask, errors };
};
/** The digest of evidence "E" in a JSON program that has the same contract but for `change`. */
const J_CONTRACT = (encounter: JsonValue): JsonValue => ({
  retrieve: { type: 'demo-model/DemoAssessment@0.1', sources: ['s1', 's2'], valueSet: 'vs/x@1' },
  corrections: { authority: 'demo-policy/same-source-amend@1' },
  admissible: { episode: { eq: [{ field: ['c', 'episode'] }, { ref: 'ctx.episode' }] }, encounter, assertionKind: { in: ['ClinicianDocumented'] } },
  policy: 'explicit-assertion-v0',
  establishes: { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionValue.Affirmed' }] },
  refutes: { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionValue.Denied' }] },
  obligations: [{ disjoint: ['establishes', 'refutes'] }],
});
const jsonPackage = (encounter: JsonValue) =>
  compiledJson({
    ppl: { languageVersion: 'ppl-1', capabilityProfileVersion: 'ppl-core-v0' },
    package: { id: 'X', state: 'Draft' },
    valueSets: { 'vs/x@1': { expansion: [{ system: 'cs', code: 'c' }], coveredSystems: ['cs'] } },
    applicability: { id: 'A', kind: 'Predicate', expr: { all: [] } },
    nodes: [{ id: 'E', kind: 'EvidenceQuery', subject: 'patient', output: 'Evidence<Boolean>', contract: J_CONTRACT(encounter) }],
  });
const SAME: JsonValue = { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] };
const digestOf = (pkg: CompiledProgram, contract?: QueryContract | null) => {
  const used = contract === undefined ? pkg : withTextContracts(pkg, [{ name: 'E', contract, ask: null, errors: [] }]);
  return (identity(used, 'E') as { key: { contractDigest: { sha256: string } } }).key.contractDigest.sha256;
};

describe('P2.5 one evidence statement', () => {
  it('lowers to the typed contract, with each ID and version joined as id@version', () => {
    const { contract, errors } = lowerOne(evidence());
    expect(errors).toEqual([]);
    expect(contract).toEqual({
      kind: 'explicit-assertion-v0',
      policyVersion: '0',
      recordType: 'demo-model/DemoAssessment@0.1',
      sources: ['s1', 's2'],
      valueSet: 'vs/x@1',
      authorityRule: 'demo-policy/same-source-amend@1',
      admissible: { episode: 'same', encounter: 'same', assertionKinds: ['ClinicianDocumented'] },
      location: 'x.ppl:7:1',
      establishes: { field: 'assertion', enumType: 'AssertionValue', value: 'Affirmed', location: 'x.ppl:14:20' },
      refutes: { field: 'assertion', enumType: 'AssertionValue', value: 'Denied', location: 'x.ppl:15:16' },
    });
    expect(digestOf(jsonPackage(SAME), contract)).toBe(digestOf(jsonPackage(SAME)));
  });

  it("'admit episode same, encounter any' matches the episode-only program's digest, and differs from 'encounter same'", () => {
    const { contract, errors } = lowerOne(evidence({ admit: "admit episode same, encounter any, kind 'ClinicianDocumented'" }));
    expect(errors).toEqual([]);
    const episodeOnly = jsonPackage({ anyInEpisode: true });
    expect(digestOf(episodeOnly, contract)).toBe(digestOf(episodeOnly));
    expect(digestOf(episodeOnly)).not.toBe(digestOf(jsonPackage(SAME)));
  });

  it('a rationale, added or changed, leaves the contract and its digest equal (PSC A19)', () => {
    const plain = lowerOne(evidence()).contract;
    for (const rationale of ["rationale 'Why this rule.'", "rationale 'Another reason.'"]) {
      const { contract, errors } = lowerOne(evidence({}, [rationale]));
      expect(errors).toEqual([]);
      expect(contract).toEqual(plain);
      expect(digestOf(jsonPackage(SAME), contract)).toBe(digestOf(jsonPackage(SAME)));
    }
  });

  it('the same value in established and refuted is EXCLUSIVE_BRANCH_OVERLAP', () => {
    expect(lowerOne(evidence({ refuted: "refuted when assertion = 'Affirmed'" }))).toEqual({
      contract: null,
      ask: null,
      errors: ["EXCLUSIVE_BRANCH_OVERLAP 15:16 (first 14:20) A record with assertion = 'Affirmed' would be both established and refuted. The two must name different values."],
    });
  });

  it("records 'a@1' version '0.1' is an error at the ID (PSC A25)", () => {
    expect(lowerOne(evidence({ records: "records 'a@1' version '0.1'" })).errors).toEqual([
      "SYNTAX_ERROR 9:11 'a@1' is written with a separate version, so it must not contain '@'. Write the version only after the word 'version'.",
    ]);
  });

  it('an undecided criterion leaves the obligation pending, and a whole undecided rule is one hole', () => {
    const { contract, errors } = lowerOne(evidence({ refuted: 'refuted when undecided "U"' }));
    expect(errors).toEqual([]);
    expect(contract).toMatchObject({
      kind: 'explicit-assertion-v0-incomplete',
      establishes: { kind: 'complete', criterion: { value: 'Affirmed' } },
      refutes: { kind: 'hole', hole: 'U', location: 'x.ppl:15:16' },
      disjointness: { status: 'Pending', holes: ['U'], locations: ['x.ppl:15:16'] },
    });
    const whole = lowerOne(`${HEADER}undecided "R": Evidence explains 'x'\nevidence "E": undecided "R"\n`);
    expect(whole).toEqual({ contract: { kind: 'hole', hole: 'R', location: 'x.ppl:8:25' }, ask: null, errors: [] });
  });

  it('keeps the question exactly and writes the fixed answer type', () => {
    const { ask, errors } = lowerOne(evidence({}, ["ask clinician ' Is it  present? ' answers 'Denied', 'Affirmed'"]));
    expect(errors).toEqual([]);
    expect(ask).toEqual({
      prompt: ' Is it  present? ',
      answerType: 'ReportedAssertion',
      answers: { affirmed: { enum: 'AssertionValue.Affirmed' }, denied: { enum: 'AssertionValue.Denied' } },
      location: 'x.ppl:16:3',
    });
  });
});

describe('P3.11b: a record type of the table that cannot be used yet', () => {
  const PROBLEM = "records 'epic/ProblemListEntry' version '0.1'";
  const KNOWN = "NOT_AVAILABLE_YET 9:3 The record type 'epic/ProblemListEntry' version '0.1' is known, but it cannot be used in a program yet. Only the record type 'demo-model/DemoAssessment' version '0.1' is available so far.";
  const FIELDS = 'key, revision, recordType, subject, supersedes, episode, encounter, concept, author, provenance, assertionKind, clinicalStatus, verificationStatus, resolved';
  it('is known, and still refused', () => {
    const { contract, errors } = lowerOne(evidence({ records: PROBLEM, established: "established when verificationStatus = 'confirmed'", refuted: "refuted when verificationStatus = 'refuted'" }));
    expect(errors).toEqual([KNOWN]);
    expect(contract).toBeNull();
  });
  it("a wrong field is an error that lists that type's fields", () => {
    expect(lowerOne(evidence({ records: PROBLEM, established: "established when assertion = 'Affirmed'", refuted: "refuted when verificationStatus = 'refuted'" })).errors).toEqual([
      KNOWN,
      `UNDEFINED_REFERENCE 14:20 A record of type 'epic/ProblemListEntry@0.1' has no field 'assertion'. Its fields are ${FIELDS}.`,
    ]);
  });
  it("a word outside a field's list, and a kind the type does not allow", () => {
    expect(lowerOne(evidence({ records: PROBLEM, established: "established when verificationStatus = 'Confirmed'", refuted: "refuted when verificationStatus = 'refuted'" })).errors).toEqual([
      KNOWN,
      "UNDEFINED_REFERENCE 14:41 'Confirmed' is not a value of 'verificationStatus' of a record of type 'epic/ProblemListEntry@0.1'. The values are 'unconfirmed', 'provisional', 'differential', 'confirmed', 'refuted', 'entered-in-error'.",
    ]);
    expect(lowerOne(evidence({ records: PROBLEM, admit: "admit episode same, encounter same, kind 'Measured'", established: "established when verificationStatus = 'confirmed'", refuted: "refuted when verificationStatus = 'refuted'" })).errors).toEqual([
      KNOWN,
      "TYPE_MISMATCH 13:44 'Measured' is not a kind of a record of type 'epic/ProblemListEntry@0.1'. Its kinds are 'ClinicianDocumented', 'PatientReport'.",
    ]);
  });
  it("'admit kind Measured' on a demo record is refused with the message it always had", () => {
    expect(lowerOne(evidence({ admit: "admit episode same, encounter same, kind 'Measured'" })).errors).toEqual(["TYPE_MISMATCH 13:44 'Measured' is not a kind of record. The kinds are 'ClinicianDocumented' and 'PatientReport'."]);
  });
  it('another version of a known type is an unknown type, refused as before', () => {
    expect(lowerOne(evidence({ records: "records 'epic/ProblemListEntry' version '0.2'" })).errors).toEqual(["NOT_AVAILABLE_YET 9:3 Only the record type 'demo-model/DemoAssessment' version '0.1' is available so far, and this is 'epic/ProblemListEntry' version '0.2'."]);
  });
});

describe("P6.3 policy version '1' and 'use' (SPEC R-FIX-4, DIS R-DIS-1)", () => {
  const ONE = { policy: "policy 'explicit-assertion' version '1'" };
  it("version '1' compiles, and differs from version '0' in the policy version only", () => {
    const zero = lowerOne(evidence());
    const one = lowerOne(evidence(ONE));
    expect(one.errors).toEqual([]);
    expect(one.contract).toEqual({ ...zero.contract, policyVersion: '1' });
  });
  it("'use agreed' under version '1' is the same contract as leaving 'use' out", () => {
    const agreed = lowerOne(evidence(ONE, ['use agreed']));
    expect(agreed.errors).toEqual([]);
    expect(agreed.contract).toEqual(lowerOne(evidence(ONE)).contract);
  });
  it.each(['use latest', 'use first', 'use latest only when established follows indeterminate'])("'%s' under version '1' is refused until it is built: no form is accepted and ignored", (use) => {
    const { contract, errors } = lowerOne(evidence(ONE, [use]));
    expect(errors).toEqual([`NOT_AVAILABLE_YET 16:3 '${use.split(' only')[0]}' is read, but it has no effect yet, so a program that uses it does not compile.`]);
    expect(contract).toBeNull();
  });
  it("'use agreed' under version '0' is refused as before", () => {
    expect(lowerOne(evidence({}, ['use agreed'])).errors).toEqual(["NOT_AVAILABLE_YET 16:3 'use agreed' is read, but it has no effect yet, so a program that uses it does not compile."]);
  });
});

describe('P2.5 what is refused', () => {
  /** [what, the changed or added clause, the expected error]. Each gives no contract. */
  const refused: [string, Record<string, string>, string[], string][] = [
    ["policy version '2'", { policy: "policy 'explicit-assertion' version '2'" }, [], "NOT_AVAILABLE_YET 8:3 Only policy 'explicit-assertion' version '0' or '1' is available so far, and this is 'explicit-assertion' version '2'."],
    ['another policy', { policy: "policy 'other' version '0'" }, [], "NOT_AVAILABLE_YET 8:3 Only policy 'explicit-assertion' version '0' or '1' is available so far, and this is 'other' version '0'."],
    ['another record type', { records: "records 'demo-model/Other' version '0.1'" }, [], "NOT_AVAILABLE_YET 9:3 Only the record type 'demo-model/DemoAssessment' version '0.1' is available so far, and this is 'demo-model/Other' version '0.1'."],
    ['another corrections rule', { corrections: "corrections 'demo-policy/same-source-amend' version '2'" }, [], "NOT_AVAILABLE_YET 12:3 Only the corrections rule 'demo-policy/same-source-amend' version '1' is available so far, and this is 'demo-policy/same-source-amend' version '2'."],
    ['settles', {}, ["ask clinician 'Q?' answers 'Affirmed', 'Denied' settles missing"], "NOT_AVAILABLE_YET 16:51 'settles' is read, but it has no effect yet, so a program that uses it does not compile."],
    ['use (DIS R-DIS-5)', {}, ['use latest'], "NOT_AVAILABLE_YET 16:3 'use latest' is read, but it has no effect yet, so a program that uses it does not compile."],
    ['current within', {}, ['current within 5 weeks'], "NOT_AVAILABLE_YET 16:3 'current within' is read, but it has no effect yet, so a program that uses it does not compile."],
    ['counts from', {}, ['counts from 5 days after "Ev"'], "NOT_AVAILABLE_YET 16:3 'counts from' is read, but it has no effect yet, so a program that uses it does not compile."],
    ['not within', {}, ['not within 12 weeks after "Ev"'], "NOT_AVAILABLE_YET 16:3 'not within' is read, but it has no effect yet, so a program that uses it does not compile."],
    ['admit episode any', { admit: "admit episode any, encounter any, kind 'ClinicianDocumented'" }, [], "NOT_AVAILABLE_YET 13:17 'admit episode any' is read, but it has no effect yet, so a program that uses it does not compile."],
    ['admit episode earlier', { admit: "admit episode earlier, encounter any, kind 'ClinicianDocumented'" }, [], "NOT_AVAILABLE_YET 13:17 'admit episode earlier' is read, but it has no effect yet, so a program that uses it does not compile."],
    ['a kind that is not one', { admit: "admit episode same, encounter same, kind 'Rumour'" }, [], "TYPE_MISMATCH 13:44 'Rumour' is not a kind of record. The kinds are 'ClinicianDocumented' and 'PatientReport'."],
    ['an unknown field', { established: "established when colour = 'Affirmed'" }, [], "UNDEFINED_REFERENCE 14:20 A record of type 'demo-model/DemoAssessment@0.1' has no field 'colour'."],
    ['a field other than assertion', { established: "established when assertionKind = 'PatientReport'" }, [], "NOT_AVAILABLE_YET 14:20 Only the field 'assertion' can be compared so far, and this is 'assertionKind'."],
    ['an unknown value', { established: "established when assertion = 'Maybe'" }, [], "UNDEFINED_REFERENCE 14:32 'Maybe' is not a value of 'assertion'. The values are 'Affirmed', 'Denied', 'Indeterminate'."],
    ['other answers', {}, ["ask clinician 'Q?' answers 'Yes', 'No'"], "NOT_AVAILABLE_YET 16:30 Only the answers 'Affirmed' and 'Denied' are available so far, and this question lists 'Yes', 'No'."],
  ];
  it.each(refused)('%s', (what, changes, extra, error) => {
    const { contract, ask, errors } = lowerOne(evidence(changes, extra));
    expect(errors).toEqual([error]);
    if (what === 'other answers') expect(ask).toBeNull();
    else expect(contract).toBeNull();
  });

  it('reports every refusal of one statement in one run', () => {
    const { errors } = lowerOne(evidence({ policy: "policy 'explicit-assertion' version '1'", established: "established when assertion = 'Maybe'" }, ['use first']));
    expect(errors.map((e) => e.split(' ')[0])).toEqual(['NOT_AVAILABLE_YET', 'UNDEFINED_REFERENCE']);
  });

  it('gives no contract and no second error when the parser already reported a missing clause', () => {
    const source = evidence().replace("  sources 's1', 's2'\n", '');
    expect(lowerOne(source, ['MISSING_CLAUSE'])).toEqual({ contract: null, ask: null, errors: [] });
  });
});
