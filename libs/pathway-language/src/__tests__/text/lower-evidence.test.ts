import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { QueryContract } from '../../compile/types';
import { contractDigest, contractDigestProjection } from '../../identity';
import { lowerAsk, lowerEvidence } from '../../text/lower-evidence';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { EvidenceNode } from '../../text/tree';

const text = (name: string) => readFileSync(join(__dirname, '../programs', name), 'utf8');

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

describe('P2.5 the trial programs: every evidence lowers with no error', () => {
  // What each contract says, and its digest, is in packages.test.ts, word for word.
  it('complete contracts and whole undecided rules are among them', () => {
    const lowered = ['schematic.ppl', 'gerd-synthetic.ppl', 'gerd-preview.ppl', 'uti.ppl'].map((file) => lowerAll(text(file)));
    expect(lowered.flat().flatMap((l) => l.errors)).toEqual([]);
    expect(lowered.map((l) => l.length > 0)).toEqual([true, true, true, true]);
    expect([...new Set(lowered.flat().map((l) => l.contract!.kind))].sort()).toEqual(['explicit-assertion-v0', 'hole']);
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
/** The digest of a complete contract, over one value set with one code. */
const digestOf = (contract: QueryContract | null) => {
  if (contract?.kind !== 'explicit-assertion-v0') throw new Error('not a complete contract');
  const program = { languageVersion: 'ppl-2', capabilityProfileVersion: 'ppl-core-v0', valueSets: { 'vs/x@1': { id: 'vs/x@1', expansion: [{ system: 'cs', code: 'c' }], coveredSystems: ['cs'] } } } as const;
  return contractDigest(contractDigestProjection(program, { kind: 'EvidenceQuery', id: 'E', subject: 'patient', output: 'Evidence<Boolean>', contract, cites: [], location: '' })).sha256;
};
const SAME_ENCOUNTER_DIGEST = '444378e0edba56c428090b0efbd1e4bf70fcac148a9a8a7ccda7e6346f46a00e';

describe('P2.5 one evidence statement', () => {
  it('lowers to the typed contract, with each ID and version joined as id@version', () => {
    const { contract, errors } = lowerOne(evidence());
    expect(errors).toEqual([]);
    expect(contract).toEqual({
      kind: 'explicit-assertion-v0',
      policyVersion: '0',
      settles: null,
      recordType: 'demo-model/DemoAssessment@0.1',
      sources: ['s1', 's2'],
      valueSet: 'vs/x@1',
      authorityRule: 'demo-policy/same-source-amend@1',
      admissible: { episode: 'same', encounter: 'same', assertionKinds: ['ClinicianDocumented'] },
      location: 'x.ppl:7:1',
      establishes: { field: 'assertion', enumType: 'AssertionValue', value: 'Affirmed', location: 'x.ppl:14:20' },
      refutes: { field: 'assertion', enumType: 'AssertionValue', value: 'Denied', location: 'x.ppl:15:16' },
    });
    expect(digestOf(contract)).toBe(SAME_ENCOUNTER_DIGEST);
  });

  it("'admit episode same, encounter any' has a digest of its own", () => {
    const { contract, errors } = lowerOne(evidence({ admit: "admit episode same, encounter any, kind 'ClinicianDocumented'" }));
    expect(errors).toEqual([]);
    expect(contract).toMatchObject({ admissible: { episode: 'same', encounter: 'any' } });
    expect(digestOf(contract)).toBe('62aa3270e7a86d977cd61737dc4e500923fa4f41689bd7cc6073accf3b6a73f2');
  });

  it('a rationale, added or changed, leaves the contract and its digest equal (PSC A19)', () => {
    const plain = lowerOne(evidence()).contract;
    for (const rationale of ["rationale 'Why this rule.'", "rationale 'Another reason.'"]) {
      const { contract, errors } = lowerOne(evidence({}, [rationale]));
      expect(errors).toEqual([]);
      expect(contract).toEqual(plain);
      expect(digestOf(contract)).toBe(SAME_ENCOUNTER_DIGEST);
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

describe('P6.36: a program that names a made-up record type is still refused', () => {
  const COMMON = 'key, revision, recordType, subject, supersedes, episode, encounter, concept, author, provenance, assertionKind';
  /** [type, its own fields, a criterion on a field it has, and another]. `value` is a word of the language, so a criterion cannot name it. */
  const TYPES: [string, string, string, string][] = [
    ['demo-model/DemoMeasurement', 'value', "assertionKind = 'Measured'", "assertionKind = 'ClinicianDocumented'"],
    ['demo-model/DemoDate', 'target', "target = 'x'", "target = 'y'"],
    ['demo-model/DemoAllergy', 'clinicalStatus, verificationStatus', "clinicalStatus = 'active'", "verificationStatus = 'refuted'"],
  ];
  const known = (type: string) => `NOT_AVAILABLE_YET 9:3 The record type '${type}' version '0.1' is known, but it cannot be used in a program yet. Only the record type 'demo-model/DemoAssessment' version '0.1' is available so far.`;
  const records = (type: string) => `records '${type}' version '0.1'`;
  it.each(TYPES)('%s: one error, at the type, when the criteria name fields it has', (type, _fields, established, refuted) => {
    const { contract, errors } = lowerOne(evidence({ records: records(type), established: `established when ${established}`, refuted: `refuted when ${refuted}` }));
    expect(errors).toEqual([known(type)]);
    expect(contract).toBeNull();
  });
  it.each(TYPES)("%s: also an error at each criterion that tests 'assertion', which the type does not have", (type, fields) => {
    const { contract, errors } = lowerOne(evidence({ records: records(type) }));
    const noField = `A record of type '${type}@0.1' has no field 'assertion'. Its fields are ${COMMON}, ${fields}.`;
    // 'established when ' and 'refuted when ' are 17 and 13 characters, after two spaces.
    expect(errors).toEqual([known(type), `UNDEFINED_REFERENCE 14:20 ${noField}`, `UNDEFINED_REFERENCE 15:16 ${noField}`]);
    expect(contract).toBeNull();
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

describe("P6.4 'settles' is compiled (SPEC R-FIX-1)", () => {
  const ONE = { policy: "policy 'explicit-assertion' version '1'" };
  const ASK = "ask clinician 'Q?' answers 'Affirmed', 'Denied'";
  const settlesOf = (list: string) => lowerOne(evidence(ONE, [`${ASK} settles ${list}`]));

  it('the list is part of the contract, in one order however it is written', () => {
    expect(settlesOf('missing, indeterminate').errors).toEqual([]);
    expect(settlesOf('missing, indeterminate').contract).toMatchObject({ policyVersion: '1', settles: ['missing', 'indeterminate'] });
    expect(settlesOf('indeterminate, missing').contract).toEqual(settlesOf('missing, indeterminate').contract);
    expect(settlesOf('missing, conflicting, invalid, inadmissible, indeterminate').contract).toMatchObject({ settles: ['missing', 'conflicting', 'invalid', 'inadmissible', 'indeterminate'] });
  });
  it('changing the list changes the contract identity, and reordering it does not', () => {
    const digest = (list: string) => digestOf(settlesOf(list).contract);
    expect(digest('indeterminate, missing')).toEqual(digest('missing, indeterminate'));
    expect(digest('missing')).not.toEqual(digest('missing, indeterminate'));
    expect(digest('missing')).not.toEqual(digestOf(lowerOne(evidence(ONE)).contract));
  });
  it('an item with no question has no list', () => {
    expect(lowerOne(evidence(ONE)).contract).toMatchObject({ settles: null });
  });
  it("an 'ask' without 'settles' under version '1' is MISSING_CLAUSE", () => {
    const { contract, errors } = lowerOne(evidence(ONE, [ASK]));
    expect(errors).toEqual(["MISSING_CLAUSE 16:3 This 'ask' has no 'settles'. Under policy version '1' a question says which causes its answer settles, for example: settles missing, indeterminate."]);
    expect(contract).toBeNull();
  });
  it("'settles' under version '0' is an error, as before", () => {
    expect(lowerOne(evidence({}, [`${ASK} settles missing`])).errors).toEqual(["NOT_AVAILABLE_YET 16:51 'settles' is read, but it has no effect yet, so a program that uses it does not compile."]);
  });
  it.each(['', 'missing, missing', 'unlikely', 'established-refuted'])("an empty list, a repeat, an unknown cause and a single kind of disagreement are errors: settles '%s'", (list) => {
    const { diagnostics } = parseProgram(evidence(ONE, [`${ASK} settles ${list}`]), 'x.ppl');
    expect(diagnostics.map((d) => d.code)).toEqual(['SYNTAX_ERROR']);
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
    // Without the 'ask' it compiles (card P6.61). An answer would count in every later episode too (R-EUSE-2).
    ['ask with episode any', { admit: "admit episode any, encounter any, kind 'ClinicianDocumented'" }, ["ask clinician 'Q?' answers 'Affirmed', 'Denied'"], "NOT_AVAILABLE_YET 16:3 An 'ask' beside 'admit episode any' is read, but it has no effect yet, so a program that uses it does not compile."],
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

describe('P6.38: evidence keeps its errors and their order when a reading shares its clauses', () => {
  const places = (changes: Record<string, string>, extra: string[] = []) => lowerOne(evidence(changes, extra)).errors.map((e) => e.split(' ').slice(0, 2).join(' '));
  it('a type that is not in the table still has its kinds checked as the demo type has', () => {
    const { contract, errors } = lowerOne(evidence({ records: "records 'demo-model/Other' version '0.1'", admit: "admit episode same, encounter same, kind 'Measured'" }));
    expect(errors).toEqual([
      "NOT_AVAILABLE_YET 9:3 Only the record type 'demo-model/DemoAssessment' version '0.1' is available so far, and this is 'demo-model/Other' version '0.1'.",
      "TYPE_MISMATCH 13:44 'Measured' is not a kind of record. The kinds are 'ClinicianDocumented' and 'PatientReport'.",
    ]);
    expect(contract).toBeNull();
  });
  it("'admit episode', the policy, the type, the corrections, the kind and then the criteria", () => {
    const changes = {
      policy: "policy 'explicit-assertion' version '2'",
      records: "records 'demo-model/Other' version '0.1'",
      corrections: "corrections 'demo-policy/same-source-amend' version '2'",
      admit: "admit episode earlier, encounter any, kind 'Rumour'",
      established: "established when colour = 'Affirmed'",
    };
    expect(places(changes, ['current within 5 weeks'])).toEqual([
      'NOT_AVAILABLE_YET 16:3',
      'NOT_AVAILABLE_YET 13:17',
      'NOT_AVAILABLE_YET 8:3',
      'NOT_AVAILABLE_YET 9:3',
      'NOT_AVAILABLE_YET 12:3',
      'TYPE_MISMATCH 13:46',
      'UNDEFINED_REFERENCE 14:20',
    ]);
  });
  it("'during earlier' is refused for evidence here, and not by the parser", () => {
    expect(places({ admit: "admit episode any, encounter any, kind 'ClinicianDocumented'" }, ['during earlier "P"'])).toEqual(['NOT_AVAILABLE_YET 16:3']);
  });
  it('the policy of a reading is not one for evidence', () => {
    expect(places({ policy: "policy 'single-quantity' version '1'" })).toEqual(['NOT_AVAILABLE_YET 8:3']);
  });
});

describe("P6.61 'admit episode any, encounter any' is compiled (TIME R-HIST-1, R-HIST-6; EUSE R-EUSE-2)", () => {
  const admit = (episode: string, encounter = 'any') => ({ admit: `admit episode ${episode}, encounter ${encounter}, kind 'ClinicianDocumented'` });
  const ASK = "ask clinician 'Q?' answers 'Affirmed', 'Denied'";
  const ONE = { policy: "policy 'explicit-assertion' version '1'" };
  const ASK_REFUSED = "An 'ask' beside 'admit episode any' is read, but it has no effect yet, so a program that uses it does not compile.";

  it.each<[string, Record<string, string>]>([["'0'", {}], ["'1'", ONE]])('policy version %s: the contract differs from that of `episode same, encounter any` in the one word', (_version, policy) => {
    const any = lowerOne(evidence({ ...policy, ...admit('any') }));
    const same = lowerOne(evidence({ ...policy, ...admit('same') }));
    expect([any.errors, any.ask]).toEqual([[], null]);
    expect(any.contract).toEqual({ ...same.contract, admissible: { episode: 'any', encounter: 'any', assertionKinds: ['ClinicianDocumented'] } });
    expect(digestOf(any.contract)).not.toBe(digestOf(same.contract));
  });
  it('a rule with an undecided criterion carries the word too', () => {
    const { contract, errors } = lowerOne(evidence({ ...admit('any'), refuted: 'refuted when undecided "U"' }));
    expect(errors).toEqual([]);
    expect(contract).toMatchObject({ kind: 'explicit-assertion-v0-incomplete', admissible: { episode: 'any', encounter: 'any' } });
  });
  it("beside 'encounter same' it is the parser's error, and there is no second one", () => {
    expect(lowerOne(evidence(admit('any', 'same')), ['SYNTAX_ERROR'])).toEqual({ contract: null, ask: null, errors: [] });
  });
  it("an 'ask' beside it is refused at the 'ask', also under version '1', with a criterion that is undecided, and for another cause", () => {
    for (const settles of ['missing', 'conflicting', 'missing, indeterminate']) {
      const { contract, errors } = lowerOne(evidence({ ...ONE, ...admit('any') }, [`${ASK} settles ${settles}`]));
      expect({ contract, errors }).toEqual({ contract: null, errors: [`NOT_AVAILABLE_YET 16:3 ${ASK_REFUSED}`] });
    }
    const open = lowerOne(evidence({ ...admit('any'), refuted: 'refuted when undecided "U"' }, [ASK]));
    expect([open.contract, open.errors]).toEqual([null, [`NOT_AVAILABLE_YET 16:3 ${ASK_REFUSED}`]]);
  });
  it("an 'ask' beside 'episode same, encounter any' compiles as before", () => {
    const { contract, ask, errors } = lowerOne(evidence(admit('same'), [ASK]));
    expect([errors, contract?.kind, ask?.prompt]).toEqual([[], 'explicit-assertion-v0', 'Q?']);
  });
  it("'episode earlier' and 'during' are refused as before", () => {
    const places = (changes: Record<string, string>, extra: string[] = []) => lowerOne(evidence(changes, extra)).errors.map((e) => e.split(' ').slice(0, 2).join(' '));
    expect(places(admit('earlier'))).toEqual(['NOT_AVAILABLE_YET 13:17']);
    expect(places(admit('any'), ['during current "P"'])).toEqual(['NOT_AVAILABLE_YET 16:3']);
    // Both the 'during' and the 'ask' have an error of their own, each at its place.
    expect(places(admit('any'), ['during current "P"', ASK]).sort()).toEqual(['NOT_AVAILABLE_YET 16:3', 'NOT_AVAILABLE_YET 17:3']);
  });
});
