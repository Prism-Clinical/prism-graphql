import * as library from '../../index';
import { compileText } from '../../index';
import { pinnedModel, RECORD_MODELS } from '../../record/models';
import { CLAUSES } from '../../text/build-tree';
import { CODE_SYSTEMS, SETTING_CHOICES, type SettingChoice } from '../../text/choices';
import { HEADER } from './support';

const VERSION_ONE = `policy 'explicit-assertion' version '1'`;
const BY_CLINICIAN = `kind 'ClinicianDocumented'`;

const works = (statement: SettingChoice['statement'], clause: string, text: string, onlyWith?: string): SettingChoice => ({
  statement,
  clause,
  text,
  available: true,
  ...(onlyWith === undefined ? {} : { onlyWith }),
});
const notYet = (statement: SettingChoice['statement'], clause: string, text: string, onlyWith?: string): SettingChoice => ({
  ...works(statement, clause, text, onlyWith),
  available: false,
});

/** The two tables of card B1.5, written out by hand. Nothing here is read from the library. */
const EXPECTED: readonly SettingChoice[] = [
  works('evidence', 'policy', `policy 'explicit-assertion' version '0'`),
  works('evidence', 'policy', `policy 'explicit-assertion' version '1'`),
  works('evidence', 'records', `records 'demo-model/DemoAssessment' version '0.1'`),
  notYet('evidence', 'records', `records 'epic/Measurement' version '0.1'`),
  notYet('evidence', 'records', `records 'epic/BloodPressure' version '0.1'`),
  notYet('evidence', 'records', `records 'epic/ProblemListEntry' version '0.1'`),
  notYet('evidence', 'records', `records 'epic/VisitDiagnosis' version '0.1'`),
  notYet('evidence', 'records', `records 'epic/Allergy' version '0.1'`),
  works('evidence', 'sources', `'s-assess'`),
  works('evidence', 'corrections', `corrections 'demo-policy/same-source-amend' version '1'`),
  works('evidence', 'admit', 'episode same'),
  notYet('evidence', 'admit', 'episode any', 'encounter any'),
  notYet('evidence', 'admit', 'episode earlier', 'encounter any'),
  works('evidence', 'admit', 'encounter same'),
  works('evidence', 'admit', 'encounter any'),
  works('evidence', 'admit', 'kind none'),
  works('evidence', 'admit', `kind 'ClinicianDocumented'`),
  works('evidence', 'admit', `kind 'PatientReport'`),
  works('evidence', 'established when', `established when assertion = 'Affirmed'`),
  works('evidence', 'established when', `established when assertion = 'Denied'`),
  works('evidence', 'established when', `established when assertion = 'Indeterminate'`),
  works('evidence', 'refuted when', `refuted when assertion = 'Affirmed'`),
  works('evidence', 'refuted when', `refuted when assertion = 'Denied'`),
  works('evidence', 'refuted when', `refuted when assertion = 'Indeterminate'`),
  works('evidence', 'ask', `ask clinician answers 'Affirmed', 'Denied'`, BY_CLINICIAN),
  works('evidence', 'settles', 'missing', VERSION_ONE),
  works('evidence', 'settles', 'conflicting', VERSION_ONE),
  works('evidence', 'settles', 'invalid', VERSION_ONE),
  works('evidence', 'settles', 'inadmissible', VERSION_ONE),
  works('evidence', 'settles', 'indeterminate', VERSION_ONE),
  works('evidence', 'use', 'use agreed', VERSION_ONE),
  notYet('evidence', 'use', 'use latest'),
  notYet('evidence', 'use', 'use first'),
  works('recommendation', 'action', 'action education'),
  notYet('recommendation', 'action', 'action medication'),
  works('recommendation', 'direction', 'direction for'),
  notYet('recommendation', 'direction', 'direction against'),
  works('recommendation', 'strength', 'strength none'),
  works('recommendation', 'safety', `safety 'nonclinical-no-safety-checks' version '0'`),
  notYet('recommendation', 'safety', 'safety none'),
  works('recommendation', 'review', 'review clinician'),
  notYet('recommendation', 'review', 'review clinician with patient'),
];

/**
 * The settings of the small program. None of them is an `onlyWith`, so a choice that needs another one does not
 * find it here by chance.
 */
const START = {
  address: 'cs',
  policy: `policy 'explicit-assertion' version '0'`,
  records: `records 'demo-model/DemoAssessment' version '0.1'`,
  sources: `'s1'`,
  corrections: `corrections 'demo-policy/same-source-amend' version '1'`,
  episode: 'episode same',
  encounter: 'encounter same',
  kind: `kind 'PatientReport'`,
  'established when': `established when assertion = 'Affirmed'`,
  'refuted when': `refuted when assertion = 'Denied'`,
  ask: '',
  settles: '',
  use: '',
  action: `action education 'Some text.'`,
  direction: 'direction for',
  strength: 'strength none',
  safety: `safety 'nonclinical-no-safety-checks' version '0'`,
  review: 'review clinician',
};
type Settings = typeof START;

const program = (s: Settings): string => `${HEADER}definitions {
  codesystem "CS": '${s.address}'
  valueset "VS": 'vs/x' version '1'
  expansion "VS" covers "CS" codes { 'c' from "CS" }
}
applicability "In scope": true
evidence "Fact"
  ${s.policy}
  ${s.records}
  sources ${s.sources}
  concept in "VS"
  ${s.corrections}
  admit ${s.episode}, ${s.encounter}, ${s.kind}
  ${s['established when']}
  ${s['refuted when']}
  ${s.use}
  ${s.ask} ${s.settles === '' ? '' : `settles ${s.settles}`}
define "Holds": "Fact".value
recommendation "R"
  ${s.action}
  ${s.direction}
  ${s.strength}
  indicated when "Holds"
  requires none
  excluded when none
  ${s.safety}
  ${s.review}
`;

const QUESTION = ` 'Is it so?'`;
const ASK = `ask clinician${QUESTION} answers 'Affirmed', 'Denied'`;

/** The settings that change when one choice is put in, with the author's own words where the choice leaves them out. */
function changes({ clause, text }: SettingChoice): Partial<Settings> {
  switch (clause) {
    case 'admit':
      return { [text.split(' ')[0]!]: text };
    case 'ask':
      return { ask: text.replace('ask clinician', `ask clinician${QUESTION}`) };
    case 'settles':
      // It stands inside a question, and a question needs the clinician's kind.
      return { ask: ASK, kind: BY_CLINICIAN, settles: text };
    case 'action':
      return { action: `${text} 'Some text.'` };
    // The two may not name the same value, so the other clause gets a different one.
    case 'established when':
      return { 'established when': text, 'refuted when': `refuted when assertion = '${text.includes(`'Denied'`) ? 'Affirmed' : 'Denied'}'` };
    case 'refuted when':
      return { 'refuted when': text, 'established when': `established when assertion = '${text.includes(`'Affirmed'`) ? 'Denied' : 'Affirmed'}'` };
    default:
      return { [clause]: text };
  }
}

const partner = (choice: SettingChoice): SettingChoice | undefined =>
  SETTING_CHOICES.find((other) => other.statement === choice.statement && other.text === choice.onlyWith);
const alone = (choice: SettingChoice): string => program({ ...START, ...changes(choice) });
/** The program with the choice, and with its `onlyWith` where it has one. */
const complete = (choice: SettingChoice): string => {
  const other = partner(choice);
  return program({ ...START, ...changes(choice), ...(other === undefined ? {} : changes(other)) });
};

const compile = (source: string) => compileText(source, 'x.ppl');
const errors = (source: string) => compile(source).diagnostics.filter((d) => d.severity === 'error');
const shown = (source: string) => errors(source).map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column} ${d.message}`);
const expectCompiles = (source: string) => {
  expect(shown(source)).toEqual([]);
  expect(compile(source).outcome).toBe('Compiled');
};
/** What is written at each NOT_AVAILABLE_YET. Each of these stands on one line. */
const notAvailableAt = (source: string): string[] =>
  errors(source)
    .filter((d) => d.code === 'NOT_AVAILABLE_YET')
    .map((d) => {
      expect(d.span.end.line).toBe(d.span.start.line);
      return source.split('\n')[d.span.start.line - 1]!.slice(d.span.start.column - 1, d.span.end.column - 1);
    });
const expectNotAvailable = (source: string, text: string) => {
  const places = notAvailableAt(source);
  expect(places).not.toEqual([]);
  // Every one of them is at the choice, and none at another part of the program.
  expect(places.filter((place) => !place.includes(text) && !text.includes(place))).toEqual([]);
  expect(compile(source).outcome).toBe('CompileFailure');
};

const key = (choice: SettingChoice) => `${choice.statement} | ${choice.clause} | ${choice.text}`;
const byKey = (list: readonly SettingChoice[]) => [...list].sort((a, b) => (key(a) < key(b) ? -1 : 1));
const title = (choice: SettingChoice) => [`${choice.clause}: ${choice.text}`, choice] as const;

describe('B1.5 the small program', () => {
  it('compiles without any choice put in', () => expectCompiles(program(START)));
  it('holds no onlyWith by itself', () => {
    for (const { onlyWith } of EXPECTED) if (onlyWith !== undefined) expect(program(START)).not.toContain(onlyWith);
  });
  it.each(EXPECTED.map(title))('has the choice in it when it is put in: %s', (_, choice) => {
    for (const source of [alone(choice), complete(choice)]) expect(source.replace(QUESTION, '')).toContain(choice.text);
  });
});

describe('B1.5 the list of choices', () => {
  it('is exactly the table of the card', () => expect(byKey(SETTING_CHOICES)).toEqual(byKey(EXPECTED)));
  it('has no choice twice', () => expect(new Set(SETTING_CHOICES.map(key)).size).toBe(SETTING_CHOICES.length));
  it('names each clause as CLAUSES does, for the same statement', () => {
    const known = CLAUSES.map((rule) => `${rule.statement} | ${rule.clause}`);
    for (const choice of SETTING_CHOICES) expect(known).toContain(`${choice.statement} | ${choice.clause}`);
  });
  it.each(RECORD_MODELS.map((model) => [pinnedModel(model), model] as const))('has the record type %s once', (_, model) => {
    const text = `records '${model.name}' version '${model.version}'`;
    expect(SETTING_CHOICES.filter((choice) => choice.clause === 'records' && choice.text === text)).toHaveLength(1);
  });
  it('every onlyWith is the text of one available choice of the same statement, which needs no other', () => {
    const needing = SETTING_CHOICES.filter((choice) => choice.onlyWith !== undefined);
    expect(needing).not.toEqual([]);
    for (const choice of needing) {
      const others = SETTING_CHOICES.filter((other) => other.statement === choice.statement && other.text === choice.onlyWith);
      expect(others.map((other) => [other.available, other.onlyWith])).toEqual([[true, undefined]]);
    }
  });
  it('the package gives both lists to its users', () => {
    expect(library.SETTING_CHOICES).toBe(SETTING_CHOICES);
    expect(library.CODE_SYSTEMS).toBe(CODE_SYSTEMS);
  });
});

// These go through the library's own list, so that a wrong mark fails here too and not only in the table above.
describe('B1.5 each choice in the compiler', () => {
  it.each(SETTING_CHOICES.filter((choice) => choice.available).map(title))('works: %s', (_, choice) => expectCompiles(complete(choice)));
  it.each(SETTING_CHOICES.filter((choice) => !choice.available).map(title))('is not available yet: %s', (_, choice) => expectNotAvailable(complete(choice), choice.text));
  it.each(SETTING_CHOICES.filter((choice) => choice.onlyWith !== undefined).map(title))('does not compile without its onlyWith: %s', (_, choice) => {
    expect(compile(alone(choice)).outcome).toBe('CompileFailure');
    // The missing choice is a mistake of its own, which goes away when it is put in.
    const before = errors(alone(choice)).map((d) => d.message);
    const after = errors(complete(choice)).map((d) => d.message);
    expect(before.filter((message) => !after.includes(message))).not.toEqual([]);
  });

  it(`established when assertion = 'Denied' compiles with refuted when as 'Affirmed', and not with the same value`, () => {
    const turned = { ...START, 'established when': `established when assertion = 'Denied'` };
    expectCompiles(program({ ...turned, 'refuted when': `refuted when assertion = 'Affirmed'` }));
    expect(errors(program(turned)).map((d) => d.code)).toEqual(['EXCLUSIVE_BRANCH_OVERLAP']);
  });
  // Under version '0' every `use` is refused. Under '1' `use agreed` works, so here only the word itself is refused.
  it.each(['use latest', 'use first'])(`%s is not available under policy version '1' either`, (use) => {
    expectNotAvailable(program({ ...START, policy: VERSION_ONE, use }), use);
  });
});

describe('B1.5 choices of one list together', () => {
  it('a question compiles when the kind it needs is one of two', () => {
    expectCompiles(program({ ...START, ask: ASK, kind: `kind 'ClinicianDocumented', 'PatientReport'` }));
  });
  it('an answer may settle every cause', () => {
    const settles = EXPECTED.filter((choice) => choice.clause === 'settles').map((choice) => choice.text).join(', ');
    expectCompiles(program({ ...START, policy: VERSION_ONE, ask: ASK, kind: BY_CLINICIAN, settles }));
  });
  it(`the provider's answers may stand beside another source`, () => expectCompiles(program({ ...START, sources: `'s1', 's-assess'` })));
});

describe('B1.5 the code systems', () => {
  it('are exactly these seven, in this order', () => {
    expect(CODE_SYSTEMS).toEqual([
      { name: 'SNOMED CT', address: 'http://snomed.info/sct' },
      { name: 'LOINC', address: 'http://loinc.org' },
      { name: 'ICD-10-CM', address: 'http://hl7.org/fhir/sid/icd-10-cm' },
      { name: 'RxNorm', address: 'http://www.nlm.nih.gov/research/umls/rxnorm' },
      { name: 'NDC', address: 'http://hl7.org/fhir/sid/ndc' },
      { name: 'CVX', address: 'http://hl7.org/fhir/sid/cvx' },
      { name: 'CPT', address: 'http://www.ama-assn.org/go/cpt' },
    ]);
  });
  it('have no name and no address twice', () => {
    expect(new Set(CODE_SYSTEMS.map((system) => system.name)).size).toBe(CODE_SYSTEMS.length);
    expect(new Set(CODE_SYSTEMS.map((system) => system.address)).size).toBe(CODE_SYSTEMS.length);
  });
  it.each(CODE_SYSTEMS.map((system) => [system.name, system.address] as const))('a plan can use the address of %s', (_, address) => {
    expectCompiles(program({ ...START, address }));
  });
});

describe('B1.5 the lists offer choices and limit nothing', () => {
  it('a plan can use a code system that is not in the list', () => {
    const address = 'http://example.org/our-own-codes';
    expect(CODE_SYSTEMS.map((system) => system.address)).not.toContain(address);
    expectCompiles(program({ ...START, address }));
  });
  it('a plan can use a source that is not in the list', () => {
    const sources = `'our-own-source'`;
    expect(SETTING_CHOICES.map((choice) => choice.text)).not.toContain(sources);
    expectCompiles(program({ ...START, sources }));
  });
});
