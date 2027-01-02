/**
 * EXPERIMENTAL, NONCLINICAL. What must share an identity and what must not (card P4.2, SPEC R-ID-5 and R-ID-6, T9).
 *
 * This is the first part, P4.2a: evidence rules and provider questions. Records are in `partition-records.test.ts`
 * (P4.2b). Requests, answers and snapshots are in `partition-assessments.test.ts` (P4.2c). Every verdict here was
 * checked against the functions of before phase 4. No hash is written in this file, so the cards that change how an identity is made (P4.3, P4.5) must leave it as it is.
 *
 * Three identities are compared:
 * - `rule`: the digest of an evidence rule. What a record must be like to settle the item.
 * - `need`: the key of an open question. The rule, and which item, patient, episode and encounter it is asked for.
 * - `question`: the digest of the provider's question. Its wording and its answers.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { descriptorDigest, same as sameKey } from '../../assessment';
import type { AssessmentDescriptor, CompiledDeclaration, CompiledPackage, CompiledProgram, ExplicitAssertionContract } from '../../compile/types';
import { contractDigest, contractDigestProjection, needIdentity, type NeedIdentityInput } from '../../identity';
import { compileText, compileTextPreview } from '../../index';
import type { ValueSetExpansion } from '../../s2/types';
import { parseProgram } from '../../text/parse';

type Verdict = 'same' | 'different' | 'none';
type Query = Extract<CompiledDeclaration<ExplicitAssertionContract>, { kind: 'EvidenceQuery' }>;
type Context = Pick<NeedIdentityInput, 'subject' | 'contextEpisode' | 'contextEncounter'>;
interface Identities {
  readonly rule: unknown;
  readonly need: unknown;
  /** Null when the item asks the provider nothing. */
  readonly question: unknown;
}

const fail = (message: string): never => {
  throw new Error(message);
};
const isQuery = (d: CompiledDeclaration): d is Query => d.kind === 'EvidenceQuery' && d.contract.kind === 'explicit-assertion-v0';
const CONTEXT: Context = { subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } };
const ruleOf = (program: Pick<CompiledProgram, 'languageVersion' | 'capabilityProfileVersion' | 'valueSets'>, query: Query) => contractDigest(contractDigestProjection(program, query));
const questionOf = (query: Query) => (query.assessment === undefined ? null : descriptorDigest(query.assessment, fail));

/** The identities of every complete evidence item of a program, by name. A program with undecided items is previewed. */
function identities(source: string, context: Context = CONTEXT): Map<string, Identities> {
  const normal = compileText(source, 'x.ppl');
  const r = normal.outcome === 'Compiled' ? normal : compileTextPreview(source, 'x.ppl');
  if (r.outcome === 'CompileFailure') return fail(r.diagnostics.map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column} ${d.message}`).join('\n'));
  const pkg = r.package;
  return new Map(
    (pkg.declarations as readonly CompiledDeclaration[]).filter(isQuery).map((query) => {
      const need = needIdentity({ package: pkg, query: query.id, ...context });
      return [query.id, { rule: ruleOf(pkg, query), need: 'key' in need ? need.key : fail(JSON.stringify(need)), question: questionOf(query) }];
    }),
  );
}

// ---------- The table

const BASE = `ppl 2
library "pkg.a" version '1'
nonclinical

definitions {
  codesystem "CS": 'demo-cs'
  codesystem "Other CS": 'other-cs'

  valueset "VS": 'demo-vs/item-x' version '1'
  expansion "VS" covers "CS", "Other CS" codes { 'item-x' from "CS" }

  citation "Source"
    file 'guideline.txt'
    sha256 '${'0'.repeat(64)}'
    lines 1 to 2
    quote line 1 'A line of the source'
}

applicability "Everyone": true

evidence "Item"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "VS"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
  ask clinician 'Does the patient have the item?' answers 'Affirmed', 'Denied'

define "Has item": "Item".value

finding "Item found": "Everyone" and "Has item"
  label 'The item is present'

recommendation "Teach"
  action education 'Explain the item'
  direction for
  strength none
  indicated when "Has item"
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
`;
const OTHER_ITEM = `
evidence "Other item"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's9'
  concept in "VS"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'PatientReport'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
define "Has other": "Other item".value
`;

type Change = readonly [string, string];
/** A program with each text replaced wherever it stands. A text that is not there is a mistake in the table. */
const change = (program: string, ...changes: readonly Change[]): string =>
  changes.reduce((text, [from, to]) => (text.includes(from) ? text.split(from).join(to) : fail(`the base has no ${JSON.stringify(from)}`)), program);
const edit = (...changes: readonly Change[]): string => change(BASE, ...changes);
/** The base with two codes. It asks nothing, because today a question needs a value set with one code. */
const TWO_CODES = edit(["'item-x' from \"CS\"", "'item-x' from \"CS\", 'item-y' from \"Other CS\""], ["  ask clinician 'Does the patient have the item?' answers 'Affirmed', 'Denied'\n", '']);

interface Row {
  readonly what: string;
  /** What the base is compared with. */
  readonly source?: string;
  /** The item's name there, when it is not "Item". */
  readonly item?: string;
  readonly context?: Partial<Context>;
  /** What the base is compared with instead of itself. */
  readonly base?: string;
  readonly rule: Verdict;
  readonly need: Verdict;
  readonly question: Verdict;
}
const row = (rule: Verdict, need: Verdict, question: Verdict) => (what: string, source: string, more: Partial<Row> = {}): Row => ({ what, source, rule, need, question, ...more });
const allSame = row('same', 'same', 'same');
/** A change of the rule always changes the question's key too, because the key holds the rule's digest. */
const ruleDiffers = row('different', 'different', 'same');
/** The same two for a pair that asks the provider nothing, so there is no question to compare. */
const allSameNoQuestion = row('same', 'same', 'none');
const ruleDiffersNoQuestion = row('different', 'different', 'none');
const needDiffers = row('same', 'different', 'same');
const questionDiffers = row('same', 'same', 'different');

const TABLE: readonly Row[] = [
  // ---- How the program is written
  allSame('the same program', BASE),
  allSame('spacing and comments', edit(['\n  ', '\n\n\t // a comment\n    '], [', ', ' /* and */ ,\n  '])),
  allSame('Windows line ends', edit(['\n', '\r\n'])),
  allSame('clauses in another order', edit(["  policy 'explicit-assertion' version '0'\n", ''], ["  sources 's1', 's2'\n", ''], ["  concept in \"VS\"\n", "  sources 's1', 's2'\n  concept in \"VS\"\n  policy 'explicit-assertion' version '0'\n"])),
  allSame('the parts of `admit` in another order', edit(["episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'", "encounter same, episode same, kind 'ClinicianDocumented', 'PatientReport'"])),
  allSame('a letter written as an escape', edit(["'s1'", "'\\u00731'"])),
  // ---- What is around the rule
  allSame('another library version', edit(["version '1'\nnonclinical", "version '2'\nnonclinical"])),
  allSame('a rationale on the library', edit(['nonclinical\n', "nonclinical\nrationale 'Why'\n"])),
  allSame('a citation on the rule', edit(["'Affirmed', 'Denied'\n", "'Affirmed', 'Denied'\n  cites \"Source\"\n"])),
  allSame('another label on a finding', edit(['The item is present', 'Present'])),
  allSame('another recommendation', edit(['Explain the item', 'Say more'])),
  allSame('another evidence item beside it', BASE + OTHER_ITEM),
  // ---- Names that only this program uses
  allSame('another name for the value set', edit(['"VS"', '"Codes"'])),
  allSame('another name for a code system', edit(['"Other CS"', '"Second"'])),
  // ---- Order that has no meaning
  allSame('sources in another order', edit(["'s1', 's2'", "'s2', 's1'"])),
  allSame('kinds in another order', edit(["'ClinicianDocumented', 'PatientReport'", "'PatientReport', 'ClinicianDocumented'"])),
  allSameNoQuestion('codes in another order', change(TWO_CODES, ["'item-x' from \"CS\", 'item-y' from \"Other CS\"", "'item-y' from \"Other CS\", 'item-x' from \"CS\""]), { base: TWO_CODES }),
  allSame('covered code systems in another order', edit(['covers "CS", "Other CS"', 'covers "Other CS", "CS"'])),
  allSame('answers in another order', edit(["answers 'Affirmed', 'Denied'", "answers 'Denied', 'Affirmed'"])),
  // ---- The rule
  ruleDiffers('another source', edit(["'s1', 's2'", "'s1', 's3'"])),
  ruleDiffers('one source more', edit(["'s1', 's2'", "'s1', 's2', 's3'"])),
  ruleDiffers('one source less', edit(["'s1', 's2'", "'s1'"])),
  ruleDiffers('two sources written as one with a comma', edit(["'s1', 's2'", "'s1,s2'"])),
  ruleDiffers('two sources written as one', edit(["'s1', 's2'", "'s1s2'"])),
  ruleDiffers('a source in other letters', edit(["'s1'", "'S1'"])),
  ruleDiffers('a space in a source', edit(["'s1'", "'s1 '"])),
  ruleDiffers('an accent as one character or as two', edit(["'s1'", "'s\u00e9'"]), { base: edit(["'s1'", "'se\u0301'"]) }),
  ruleDiffers('the ID of the value set', edit(['demo-vs/item-x', 'demo-vs/item-z'])),
  ruleDiffers('the version of the value set', edit(["'demo-vs/item-x' version '1'", "'demo-vs/item-x' version '2'"])),
  ruleDiffersNoQuestion('one code more', change(TWO_CODES, ["{ 'item-x'", "{ 'item-w' from \"CS\", 'item-x'"]), { base: TWO_CODES }),
  ruleDiffersNoQuestion('one code less', change(TWO_CODES, [", 'item-y' from \"Other CS\"", '']), { base: TWO_CODES }),
  ruleDiffersNoQuestion('no codes', change(TWO_CODES, ["{ 'item-x' from \"CS\", 'item-y' from \"Other CS\" }", 'none']), { base: TWO_CODES }),
  ruleDiffers('a code from the other code system', edit(["'item-x' from \"CS\"", "'item-x' from \"Other CS\""])),
  ruleDiffersNoQuestion('the code systems of two codes, exchanged', change(TWO_CODES, ["'item-x' from \"CS\", 'item-y' from \"Other CS\"", "'item-x' from \"Other CS\", 'item-y' from \"CS\""]), { base: TWO_CODES }),
  ruleDiffers('a letter that moves from the code system to the code', edit(["'other-cs'", "'demo-c'"], ["'item-x' from \"CS\"", "'sitem-x' from \"Other CS\""]), { base: edit(["'other-cs'", "'demo-c'"]) }),
  ruleDiffers('a code in other letters', edit(["'item-x' from", "'Item-x' from"])),
  ruleDiffers('a space after a code', edit(["'item-x' from", "'item-x ' from"])),
  ruleDiffers('an accent in a code as one character or as two', edit(["'item-x' from", "'\u00e9' from"]), { base: edit(["'item-x' from", "'e\u0301' from"]) }),
  ruleDiffers('the ID of a code system', edit(["'demo-cs'", "'demo-cs-2'"])),
  ruleDiffers('one covered code system less', edit([', "Other CS" codes', ' codes'])),
  ruleDiffers('one kind less', edit(["'ClinicianDocumented', 'PatientReport'", "'ClinicianDocumented'"])),
  ruleDiffersNoQuestion('the other kind', change(TWO_CODES, ["'ClinicianDocumented', 'PatientReport'", "'PatientReport'"]), { base: change(TWO_CODES, ["'ClinicianDocumented', 'PatientReport'", "'ClinicianDocumented'"]) }),
  ruleDiffers('records of any encounter', edit(['encounter same', 'encounter any'])),
  ruleDiffers('what establishes', edit(["established when assertion = 'Affirmed'", "established when assertion = 'Indeterminate'"])),
  ruleDiffers('what refutes', edit(["refuted when assertion = 'Denied'", "refuted when assertion = 'Indeterminate'"])),
  ruleDiffers('what establishes and what refutes, exchanged', edit(["established when assertion = 'Affirmed'\n  refuted when assertion = 'Denied'", "established when assertion = 'Denied'\n  refuted when assertion = 'Affirmed'"])),
  // ---- Which question is open
  needDiffers('another library', edit(['"pkg.a"', '"pkg.b"'])),
  needDiffers('another name for the item', edit(['"Item"', '"Item 2"']), { item: 'Item 2' }),
  needDiffers('a dot that moves from the library to the item', edit(['"pkg.a"', '"pkg"'], ['"Item"', '"a.Item"']), { item: 'a.Item' }),
  needDiffers('another patient', BASE, { context: { subject: 'P2' } }),
  needDiffers('a patient in other letters', BASE, { context: { subject: 'p1' } }),
  needDiffers('a space after the patient', BASE, { context: { subject: 'P1 ' } }),
  needDiffers('another episode', BASE, { context: { contextEpisode: { known: 'E2' } } }),
  needDiffers('another encounter', BASE, { context: { contextEncounter: { known: 'N2' } } }),
  needDiffers('episode and encounter exchanged', BASE, { context: { contextEpisode: { known: 'N1' }, contextEncounter: { known: 'E1' } } }),
  allSame('another encounter, when records of any encounter count', edit(['encounter same', 'encounter any']), { base: edit(['encounter same', 'encounter any']), context: { contextEncounter: { known: 'N2' } } }),
  // ---- What the provider is asked
  questionDiffers('another wording', edit(['Does the patient have the item?', 'Is the item present?'])),
  questionDiffers('a space in the wording', edit(['have the item?', 'have  the item?'])),
  questionDiffers('the wording in other letters', edit(['Does the patient', 'does the patient'])),
  questionDiffers('an accent in the wording as one character or as two', edit(['the item?', 'caf\u00e9?']), { base: edit(['the item?', 'cafe\u0301?']) }),
  questionDiffers('no question', edit(["  ask clinician 'Does the patient have the item?' answers 'Affirmed', 'Denied'\n", ''])),
];

describe('P4.2a the table of evidence rules and questions', () => {
  it.each(TABLE.map((r) => [`${r.what}: rule ${r.rule}, need ${r.need}, question ${r.question}`, r] as const))('%s', (_name, r) => {
    const a = identities(r.base ?? BASE).get('Item')!;
    const b = identities(r.source ?? BASE, { ...CONTEXT, ...r.context }).get(r.item ?? 'Item')!;
    const verdict = (x: unknown, y: unknown): Verdict => (x === null && y === null ? 'none' : sameKey(x, y) ? 'same' : 'different');
    expect({ rule: verdict(a.rule, b.rule), need: verdict(a.need, b.need), question: verdict(a.question, b.question) }).toEqual({ rule: r.rule, need: r.need, question: r.question });
  });

  it('a rationale or a citation on any statement changes nothing', () => {
    const { header, definitions, statements } = pieces(BASE);
    const base = identities(BASE);
    expect([definitions.length, statements.length]).toEqual([5, 5]);
    const all = [...definitions, ...statements];
    all.forEach((statement, i) => {
      for (const extra of statement.trim().startsWith('citation') ? ["  rationale 'Why'\n"] : ["  rationale 'Why'\n", '  cites "Source"\n']) {
        const changed = all.map((s, j) => (i === j ? `${s.trimEnd()}\n${extra}` : s));
        expect(identities(program(header, changed.slice(0, definitions.length), changed.slice(definitions.length)))).toEqual(base);
      }
    });
  });
});

// ---------- Every field

/** Every copy of a value with one leaf of it changed, by the leaf's path. A list also gives a copy without its last item. */
function leaves(value: unknown, path = ''): [string, unknown][] {
  if (Array.isArray(value)) {
    const items = value.flatMap((x, i) => leaves(x, `${path}[]`).map(([at, y]): [string, unknown] => [at, value.map((old, j) => (i === j ? y : old))]));
    return [...items, [`${path}[]`, value.slice(0, -1)]];
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([name, x]) => leaves(x, path === '' ? name : `${path}.${name}`).map(([at, y]): [string, unknown] => [at, { ...value, [name]: y }]));
  }
  return [[path, `${String(value)} changed`]];
}

/**
 * Every member of the compiled types, and whether an identity holds it. The types make these lists complete: a new
 * member, also an optional one, does not typecheck until it is put here. Then it needs a pair in the table as well.
 */
const PROGRAM: Record<keyof CompiledPackage, 'inside' | 'outside'> = {
  languageVersion: 'inside',
  capabilityProfileVersion: 'inside',
  valueSets: 'inside', // only the one that the rule names
  packageId: 'outside', // it is in the key of the need
  libraryVersion: 'outside',
  applicabilityId: 'outside',
  declarations: 'outside',
  references: 'outside',
  dependencyEdges: 'outside',
  holes: 'outside',
  kind: 'outside',
  experimental: 'outside',
};
const DECLARATION: Record<keyof Query, 'inside' | 'outside'> = { kind: 'inside', subject: 'inside', output: 'inside', contract: 'inside', id: 'outside', assessment: 'outside', cites: 'outside', location: 'outside' };
const CONTRACT: Record<keyof ExplicitAssertionContract, 'inside' | 'outside'> = { kind: 'inside', policyVersion: 'inside', settles: 'inside', recordType: 'inside', sources: 'inside', valueSet: 'inside', authorityRule: 'inside', admissible: 'inside', establishes: 'inside', refutes: 'inside', location: 'outside' };
const ADMISSIBLE: Record<keyof ExplicitAssertionContract['admissible'], 'inside'> = { episode: 'inside', encounter: 'inside', assertionKinds: 'inside' };
const CRITERION: Record<keyof ExplicitAssertionContract['establishes'], 'inside' | 'outside'> = { field: 'inside', enumType: 'inside', value: 'inside', location: 'outside' };
const EXPANSION: Record<keyof ValueSetExpansion, 'inside'> = { id: 'inside', expansion: 'inside', coveredSystems: 'inside' };
const QUESTION: Record<keyof AssessmentDescriptor, 'inside' | 'outside'> = { prompt: 'inside', answerType: 'inside', answers: 'inside', location: 'outside' };

describe('P4.2a every field of what is compiled is in an identity or is listed as outside it', () => {
  const r = compileText(edit(["'Affirmed', 'Denied'\n", "'Affirmed', 'Denied'\n  cites \"Source\"\n"]), 'x.ppl');
  if (r.outcome !== 'Compiled') throw new Error(r.diagnostics.map((d) => `${d.span.start.line} ${d.message}`).join('\n'));
  const query = (r.package.declarations as readonly CompiledDeclaration[]).filter(isQuery)[0]!;
  const program = { languageVersion: r.package.languageVersion, capabilityProfileVersion: r.package.capabilityProfileVersion };
  const expansion = r.package.valueSets[query.contract.valueSet]!;
  /** The paths whose change gives another digest, and the paths whose change does not. */
  function split(given: unknown, digest: (changed: any) => unknown): { inside: string[]; outside: string[] } {
    const before = digest(given);
    const inside = new Set<string>();
    const outside = new Set<string>();
    for (const [path, changed] of leaves(given)) (sameKey(digest(changed), before) ? outside : inside).add(path);
    // A path that is both would be a list in which only some items count.
    expect([...inside].filter((path) => outside.has(path))).toEqual([]);
    return { inside: [...inside].sort(), outside: [...outside].sort() };
  }

  it('the lists above agree with what the compiler makes', () => {
    const all = (members: object) => Object.keys(members).sort();
    expect(Object.keys(r.package).sort()).toEqual(all(PROGRAM));
    expect(Object.keys(query).sort()).toEqual(all(DECLARATION));
    expect(Object.keys(query.contract).sort()).toEqual(all(CONTRACT));
    expect(Object.keys(query.contract.admissible).sort()).toEqual(all(ADMISSIBLE));
    expect(Object.keys(query.contract.establishes).sort()).toEqual(all(CRITERION));
    expect(Object.keys(expansion).sort()).toEqual(all(EXPANSION));
    expect(Object.keys(query.assessment!).sort()).toEqual(all(QUESTION));
    // Each member listed as outside can change, and the digest of the rule stays the same.
    const before = ruleOf(r.package, query);
    for (const [name, where] of Object.entries(PROGRAM)) if (where === 'outside') expect([name, ruleOf({ ...r.package, [name]: 'changed' }, query)]).toEqual([name, before]);
  });

  it('of the rule', () => {
    const { contract, ...declaration } = query;
    const { admissible, valueSet, ...settings } = contract;
    // `admissible` has two words with a fixed list of values, so they are changed below and not here.
    const given = { program, declaration, settings, kinds: admissible.assertionKinds, expansion: { ...expansion, id: valueSet } };
    const digest = (v: typeof given) =>
      ruleOf(
        { ...v.program, valueSets: { [v.expansion.id]: v.expansion } } as never,
        { ...v.declaration, contract: { ...v.settings, valueSet: v.expansion.id, admissible: { ...admissible, assertionKinds: v.kinds } } } as never,
      );
    expect(split(given, digest)).toEqual({
      inside: [
        'declaration.kind',
        'declaration.output',
        'declaration.subject',
        'expansion.coveredSystems[]',
        'expansion.expansion[].code',
        'expansion.expansion[].system',
        'expansion.expansion[]',
        'expansion.id',
        'kinds[]',
        'program.capabilityProfileVersion',
        'program.languageVersion',
        'settings.authorityRule',
        'settings.establishes.enumType',
        'settings.establishes.field',
        'settings.establishes.value',
        'settings.policyVersion',
        'settings.kind',
        'settings.recordType',
        'settings.refutes.enumType',
        'settings.refutes.field',
        'settings.refutes.value',
        'settings.settles',
        'settings.sources[]',
      ].sort(),
      outside: [
        // The question has its own identity. The name of the item is in the key of the need.
        'declaration.assessment.answerType',
        'declaration.assessment.answers.affirmed.enum',
        'declaration.assessment.answers.denied.enum',
        'declaration.assessment.location',
        'declaration.assessment.prompt',
        'declaration.cites[]',
        'declaration.id',
        'declaration.location',
        'settings.establishes.location',
        'settings.location',
        'settings.refutes.location',
      ].sort(),
    });
    // The encounter rule is a row of the table. The episode rule has two values (card P6.61), and no other can be given an identity.
    expect(Object.keys(admissible).sort()).toEqual(['assertionKinds', 'encounter', 'episode']);
    const withEpisode = (episode: string) => ruleOf(r.package, { ...query, contract: { ...contract, admissible: { ...admissible, episode: episode as never } } });
    expect(sameKey(withEpisode('same'), ruleOf(r.package, query))).toBe(true);
    expect(sameKey(withEpisode('any'), ruleOf(r.package, query))).toBe(false);
    expect(() => withEpisode('earlier')).toThrow();
  });

  it('of the question', () => {
    expect(split(query.assessment, (v) => descriptorDigest(v, fail))).toEqual({ inside: ['answerType', 'answers.affirmed.enum', 'answers.denied.enum', 'prompt'], outside: ['location'] });
  });

  it('of the need: the key holds exactly these members, and each was changed in the table', () => {
    const key = identities(BASE).get('Item')!.need;
    expect(Object.keys(key as object).sort()).toEqual(['contractDigest', 'encounter', 'episode', 'query', 'subject']);
    const anyEncounter = identities(edit(['encounter same', 'encounter any'])).get('Item')!.need;
    expect(Object.keys(anyEncounter as object).sort()).toEqual(['contractDigest', 'episode', 'query', 'subject']);
  });

  it('a repeated code, covered system, source or kind changes nothing. Text refuses a repeat, so this is the compiled rule', () => {
    const before = ruleOf(r.package, query);
    const twice = <T>(list: readonly T[]): T[] => [...list, ...list];
    const contract = (change: object): Query => ({ ...query, contract: { ...query.contract, ...change } });
    const valueSets = (change: object) => ({ ...r.package, valueSets: { [query.contract.valueSet]: { ...expansion, ...change } } });
    expect(ruleOf(r.package, contract({ sources: twice(query.contract.sources) }))).toEqual(before);
    expect(ruleOf(r.package, contract({ admissible: { ...query.contract.admissible, assertionKinds: twice(query.contract.admissible.assertionKinds) } }))).toEqual(before);
    expect(ruleOf(valueSets({ expansion: twice(expansion.expansion) }), query)).toEqual(before);
    expect(ruleOf(valueSets({ coveredSystems: twice(expansion.coveredSystems) }), query)).toEqual(before);
  });
});

// ---------- The programs of this library

/** The header of a program, and each definition and each other statement as its own text, cut where the parser says it starts. */
function pieces(source: string): { header: string; definitions: string[]; statements: string[] } {
  const lines = source.split('\n');
  const open = lines.indexOf('definitions {');
  const close = lines.indexOf('}', open);
  const starts = parseProgram(source, 'x.ppl').tree!.statements.map((s) => s.span.start.line - 1);
  const cut = (from: number[], end: number) => from.map((start, i) => lines.slice(start, from[i + 1] ?? end).join('\n'));
  return { header: lines.slice(0, open).join('\n'), definitions: cut(starts.filter((n) => n < close), close), statements: cut(starts.filter((n) => n > close), lines.length) };
}
const program = (header: string, definitions: readonly string[], statements: readonly string[]): string => [header, 'definitions {', ...definitions, '}', ...statements].join('\n');

const PROGRAMS = join(__dirname, '../programs');
/** These show forms that the compiler refuses so far, so nothing in them has an identity yet. */
const NOT_COMPILED = ['routes.ppl', 'spec.ppl'];
describe('P4.2a the programs of this library', () => {
  const files = readdirSync(PROGRAMS).filter((f) => f.endsWith('.ppl')).sort();
  const programs = files.filter((f) => !NOT_COMPILED.includes(f)).map((file) => [file, readFileSync(join(PROGRAMS, file), 'utf8')] as const);

  it.each(NOT_COMPILED)('%s does not compile yet. When it does, take it off the list', (file) => {
    expect(() => identities(readFileSync(join(PROGRAMS, file), 'utf8'))).toThrow();
  });

  it('only these four have no complete evidence item, so they say nothing below', () => {
    const empty = programs.filter(([, source]) => identities(source).size === 0).map(([file]) => file);
    expect(empty).toEqual(['gerd-preview.ppl', 'gerd-progressive-dysphagia.ppl', 'r1-gerd-education-sketch.ppl', 'r1-uti-education-sketch.ppl']);
  });

  it.each(programs)('%s keeps its identities when only its writing changes', (_file, source) => {
    const before = identities(source);
    const { header, definitions, statements } = pieces(source);
    expect(identities(program(header, [...definitions].reverse(), [...statements].reverse()))).toEqual(before);
    expect(identities(source.replace(/\n/g, '\n // a comment\n\n'))).toEqual(before);
    expect(identities(source.replace(/rationale '/g, "rationale 'Reworded. "))).toEqual(before);
    expect(identities(source.replace(/^(library .*?)( version '.*')?$/m, "$1 version 'another'"))).toEqual(before);
  });

  /** The items that share an identity, as groups of two or more. */
  function shared(of: 'rule' | 'question'): string[][] {
    const groups: { identity: unknown; items: string[] }[] = [];
    for (const [file, source] of programs) {
      for (const [item, found] of identities(source)) {
        if (found[of] === null) continue;
        const group = groups.find((g) => sameKey(g.identity, found[of]));
        if (group) group.items.push(`${file} ${item}`);
        else groups.push({ identity: found[of], items: [`${file} ${item}`] });
      }
    }
    return groups.map((g) => g.items).filter((items) => items.length > 1);
  }
  it('share an identity exactly where they do today', () => {
    // The two UTI treatment programs hold the same 11 items.
    const both = (...items: string[]) => ['uti-treatment.ppl', 'uti.ppl'].flatMap((file) => items.map((item) => `${file} ${item}`));
    const inBoth = ['q.fosfo', 'q.infection', 'q.pregnant', 'q.t1', 'q.t2', 'q.t3early', 'q.term'].map((item) => both(item));
    const sorted = (groups: string[][]) => groups.map((g) => [...g].sort()).sort((x, y) => (x[0]! < y[0]! ? -1 : 1));
    expect(sorted(shared('rule'))).toEqual(
      sorted([
        ['c2-uti-criteria-swap.ppl q.demo', 'gerd-synthetic.ppl q.demo'],
        ['r6-gerd-education-companion.ppl q.gerd.clinician-reported', 'r6-gerd-education.ppl q.gerd.clinician-reported'],
        ['schematic-demo-finding.ppl q.demo', 'schematic.ppl q.demo'],
        ...inBoth,
        ...['q.g6pd', 'q.not-g6pd', 'q.noalt', 'q.not-noalt'].map((item) => both(item)),
      ]),
    );
    expect(sorted(shared('question'))).toEqual(
      sorted([
        ['a1-uti-synthetic.ppl q.demo', 'c2-uti-criteria-swap.ppl q.demo'],
        ['c2-gerd-sources-edit.ppl q.demo', 'gerd-synthetic.ppl q.demo'],
        ['r6-gerd-education-companion.ppl q.gerd.clinician-reported', 'r6-gerd-education.ppl q.gerd.clinician-reported', 'r9-gerd-education-episode-only.ppl q.gerd.clinician-reported'],
        ['r6-uti-education-companion.ppl q.uti.clinician-reported', 'r9-uti-education-episode-only.ppl q.uti.clinician-reported'],
        ...inBoth,
        // One question with two rules: what establishes one item refutes the other.
        both('q.g6pd', 'q.not-g6pd'),
        both('q.noalt', 'q.not-noalt'),
      ]),
    );
  });
});
