import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { experimentalCompile, type JsonValue } from '../../index';
import { lowerDeclarations } from '../../text/lower-declarations';
import { resolveNames } from '../../text/names';
import { NOT_AVAILABLE_FORMS, type NotAvailableForm } from '../../text/not-available';
import { parseProgram } from '../../text/parse';

const DOCS = join(__dirname, '../../../../../docs/superpowers/records/pathway-language');
const withoutLocations = (value: unknown) => JSON.parse(JSON.stringify(value, (key, v) => (key === 'location' || key === 'locations' ? undefined : v)));
const byId = <T extends { id: string }>(list: readonly T[]) => [...list].sort((a, b) => (a.id < b.id ? -1 : 1));

/** Lowers a whole program. `parseErrors` lists the parser's codes when the program is meant to have some. */
function lower(source: string, parseErrors: string[] = []) {
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  expect(diagnostics.map((d) => d.code)).toEqual(parseErrors);
  const { names, diagnostics: nameErrors } = resolveNames(tree!);
  const lowered = lowerDeclarations(tree!, names);
  const show = (d: (typeof lowered.diagnostics)[number]) =>
    `${d.code} ${d.span.start.line}:${d.span.start.column}${d.related ? ` (first ${d.related.start.line}:${d.related.start.column})` : ''} [${d.rule}] ${d.message}`;
  return { ...lowered, names: nameErrors.map(show), errors: lowered.diagnostics.map(show) };
}

describe('P2.6 the R6 GERD program: text gives the JSON compiler\'s declarations, references and value sets', () => {
  const text = readFileSync(join(__dirname, '../programs/r6-gerd-education.ppl'), 'utf8');
  const compiled = experimentalCompile(JSON.parse(readFileSync(join(DOCS, 'provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json'), 'utf8')) as JsonValue);
  if (compiled.outcome !== 'Compiled') throw new Error('the R6 program must compile');
  const pkg = compiled.package;
  const lowered = lower(text);

  it('has no errors', () => {
    expect([...lowered.names, ...lowered.errors]).toEqual([]);
  });
  it('declarations are equal, ignoring location', () => {
    expect(withoutLocations(byId(lowered.declarations))).toEqual(withoutLocations(byId(pkg.declarations)));
    expect(lowered.declarations.map((d) => d.kind).sort()).toEqual(['EvidenceQuery', 'Predicate', 'Predicate', 'Recommendation']);
  });
  it('references are equal, ignoring location, and in the same order', () => {
    expect(withoutLocations(lowered.references)).toEqual(withoutLocations(pkg.references));
    expect(lowered.references).toHaveLength(2);
  });
  it('value sets are equal', () => {
    expect(Object.fromEntries(lowered.valueSets)).toEqual(pkg.valueSets);
  });
  it('names the applicability', () => {
    expect(lowered.applicabilityId).toBe(pkg.applicabilityId);
  });
});

const HEADER = "ppl 2\nlibrary X version '1'\n";
const SHA = 'a'.repeat(64);
/** Puts more definitions on a new last line of BASE's section, so every later line moves down by one. */
const defined = (more: string) => BASE.replace(" 'two' }\n", ` 'two'\n${more.trimEnd()} }\n`);
/** A small complete program. The section opens at the end of line 2 and closes at the end of line 6, so no place moves. Lines: 3 code system, 4 value set, 5 expansion, 6 citation, 7 applicability, 8 to 16 evidence, 17 define. */
const BASE =
  `${HEADER.trimEnd()} definitions {\ncodesystem "CS": 'cs'\nvalueset "VS": 'vs/x' version '1'\nexpansion "VS" covers "CS" codes { 'c' from "CS" }\n` +
  `citation "C" file 'f.md' sha256 '${SHA}' lines 1 to 9 quote line 2 'two' }\napplicability "A": true\n` +
  `evidence "E"\n  policy 'explicit-assertion' version '0'\n  records 'demo-model/DemoAssessment' version '0.1'\n  sources 's1'\n  concept in "VS"\n` +
  `  corrections 'demo-policy/same-source-amend' version '1'\n  admit episode same, encounter same, kind 'ClinicianDocumented'\n` +
  `  established when assertion = 'Affirmed'\n  refuted when assertion = 'Denied'\ndefine "D": "E".value\n`;
const REC = (clauses: Record<string, string> = {}) =>
  `recommendation "R" ${Object.values({
    action: "action education 'Do it'",
    direction: 'direction for',
    strength: 'strength none',
    indicated: 'indicated when "D"',
    requires: 'requires none',
    excluded: 'excluded when none',
    safety: "safety 'nonclinical-no-safety-checks' version '0'",
    review: 'review clinician',
    ...clauses,
  }).join(' ')}\n`;

describe('P2.6 each kind of declaration', () => {
  it('a recommendation compiles to exactly today\'s recommendation, and is not given a dependency it did not write', () => {
    const { declarations, errors } = lower(`${BASE}${REC({ requires: 'requires "D", "A"', cites: 'cites "C"' })}`);
    expect(errors).toEqual([]);
    expect(withoutLocations(declarations.find((d) => d.id === 'R'))).toEqual({
      kind: 'Recommendation',
      id: 'R',
      action: { kind: 'Education', text: 'Do it', cites: ['C'] },
      indication: { form: 'ref', target: 'D' },
      prerequisites: { kind: 'elements', elements: [{ form: 'ref', target: 'D' }, { form: 'ref', target: 'A' }] },
      exclusions: { kind: 'elements', elements: [] },
      safety: { kind: 'policy', policy: 'nonclinical-no-safety-checks@0' },
      review: 'clinician_required',
      cites: ['C'],
    });
  });

  it('a finding that does not name the applicability gets no such dependency (R-LANG-8)', () => {
    const { declarations, errors } = lower(`${BASE}finding "F": "D" label 'Shown' heading 'Group' cites "C"\n`);
    expect(errors).toEqual([]);
    expect(withoutLocations(declarations.find((d) => d.id === 'F'))).toEqual({
      kind: 'Finding',
      id: 'F',
      status: { form: 'ref', target: 'D' },
      label: 'Shown',
      heading: 'Group',
      urgency: null,
      cites: ['C'],
    });
  });

  it('the applicability and a define are both rules, and only the applicability is marked as it', () => {
    const { declarations, applicabilityId } = lower(BASE);
    expect(applicabilityId).toBe('A');
    expect(declarations.filter((d) => d.kind === 'Predicate').map((d) => [d.id, d.kind === 'Predicate' && d.applicability])).toEqual([['A', true], ['D', false]]);
  });

  it('undecided clauses are named, not decided', () => {
    const body =
      `undecided "U1": Urgency explains 'x'\nundecided "U2": Conditions explains 'x'\nundecided "U3": Safety explains 'x'\nundecided "U4": Boolean explains 'x'\n` +
      `finding "F": "D" label 'L' urgency undecided "U1"\n${REC({ indicated: 'indicated when undecided "U4"', requires: 'requires undecided list "U2"', safety: 'safety undecided "U3"' })}`;
    const { declarations, errors } = lower(`${BASE}${body}`);
    expect(errors).toEqual([]);
    expect(withoutLocations(declarations.find((d) => d.id === 'F'))).toMatchObject({ urgency: { hole: 'U1' } });
    expect(withoutLocations(declarations.find((d) => d.id === 'R'))).toMatchObject({
      indication: { form: 'hole', hole: 'U4' },
      prerequisites: { kind: 'hole', hole: 'U2' },
      safety: { kind: 'hole', hole: 'U3' },
    });
  });

  it('a citation keeps its quotes by line', () => {
    expect(withoutLocations(lower(BASE).references)).toEqual([{ id: 'C', file: 'f.md', sha256: SHA, lines: [1, 9], quote: { 2: 'two' } }]);
  });

  it('a rationale on a code system, value set, expansion, citation or undecided item changes nothing compiled (PSC A19)', () => {
    const plain = lower(`${BASE}undecided "U": Boolean explains 'x'\n`);
    const annotated = BASE.replace(`codesystem "CS": 'cs'\n`, `codesystem "CS": 'cs' rationale 'r1'\n`)
      .replace(`version '1'\nexpansion`, `version '1' rationale 'r2'\nexpansion`)
      .replace(`from "CS" }\n`, `from "CS" } rationale 'r3'\n`)
      .replace(`quote line 2 'two' }\n`, `quote line 2 'two' rationale 'r4' }\n`);
    expect(annotated.match(/rationale/g)).toHaveLength(4);
    const { errors, declarations, references, valueSets } = lower(`${annotated}undecided "U": Boolean explains 'x' rationale 'r5'\n`);
    expect(errors).toEqual([]);
    expect(withoutLocations({ declarations, references, valueSets })).toEqual(withoutLocations({ declarations: plain.declarations, references: plain.references, valueSets: plain.valueSets }));
  });
});

describe('P2.6 what is refused', () => {
  const errorsOf = (source: string) => lower(source).errors;

  it('a versioned code system that nothing uses is still refused (PSC D4)', () => {
    expect(errorsOf(defined(`codesystem "Unused": 'u' version '2'\n`))).toEqual([
      'NOT_AVAILABLE_YET 7:34 [Unused] A version on a code system is read, but it has no effect yet, so a program that uses it does not compile.',
    ]);
  });

  it("valueset \"V\": 'a@1' version '0' is an error at the ID (PSC A25)", () => {
    expect(errorsOf(defined(`valueset "V": 'a@1' version '0'\n`))).toEqual([
      "SYNTAX_ERROR 7:15 [V] 'a@1' is written with a separate version, so it must not contain '@'. Write the version only after the word 'version'.",
    ]);
  });

  it('a code from an undeclared code system is an error, and so is one from a code system the expansion does not cover', () => {
    const undeclared = lower(`${HEADER.trimEnd()} definitions {\ncodesystem "CS": 'cs'\nvalueset "VS": 'vs'\nexpansion "VS" covers "CS" codes { 'c' from "Nope" } }\napplicability "A": true\n`);
    expect(undeclared.names).toEqual(['UNDEFINED_REFERENCE 5:45 [null] Nothing is named "Nope". A name must match exactly, letter for letter and space for space.']);
    expect(errorsOf(`${HEADER.trimEnd()} definitions {\ncodesystem "CS": 'cs'\ncodesystem "Other": 'other'\nvalueset "VS": 'vs'\nexpansion "VS" covers "CS" codes { 'c' from "Other" } }\napplicability "A": true\n`)).toEqual([
      `SYNTAX_ERROR 6:45 [null] The code 'c' is from "Other", which this expansion does not cover. Add "Other" after 'covers'.`,
    ]);
  });

  it('one code written through two names for one code system is an error at the second (R-LANG-17)', () => {
    const source = `${HEADER.trimEnd()} definitions {\ncodesystem "One": 'cs'\ncodesystem "Other": 'cs'\nvalueset "VS": 'vs'\nexpansion "VS" covers "One" codes { 'c' from "One", 'c' from "Other" } }\napplicability "A": true\n`;
    expect(errorsOf(source)).toEqual([
      "SYNTAX_ERROR 6:53 (first 6:37) [null] The code 'c' of the code system 'cs' is listed twice in 'codes', through two names for that code system.",
    ]);
  });

  it('a value set has one expansion, and evidence needs its value set to have one', () => {
    expect(errorsOf(defined(`expansion "VS" covers "CS" codes none\n`))).toEqual([
      "DUPLICATE_NAME 7:11 (first 5:11) [null] The value set 'vs/x@1' already has an expansion on line 5. A value set has one expansion.",
    ]);
    expect(errorsOf(BASE.replace(`expansion "VS" covers "CS" codes { 'c' from "CS" }\n`, '// no expansion\n'))).toEqual([
      `UNDEFINED_REFERENCE 12:14 [E] The value set "VS" has no expansion, so no record could match it. Add an 'expansion' for it.`,
    ]);
  });

  it('a question needs one code and a clinician\'s kind of record', () => {
    const ask = "  ask clinician 'Q?' answers 'Affirmed', 'Denied'\ndefine";
    expect(errorsOf(BASE.replace("{ 'c' from \"CS\" }", "{ 'c' from \"CS\", 'd' from \"CS\" }").replace('define', ask))).toEqual([
      'NOT_AVAILABLE_YET 17:3 [E] A question can be asked only about a value set with exactly one code so far, and "VS" has 2.',
    ]);
    expect(errorsOf(BASE.replace("kind 'ClinicianDocumented'", "kind 'PatientReport'").replace('define', ask))).toEqual([
      "NOT_AVAILABLE_YET 17:3 [E] A question can be asked only when 'admit' lists the kind 'ClinicianDocumented', because the answer is recorded as one.",
    ]);
  });

  it('a citation needs a real sha256 and quotes inside its lines', () => {
    expect(errorsOf(`${HEADER}applicability "A": true definitions {\ncitation "C" file 'f' sha256 'ABC' lines 3 to 4 quote line 9 'x' }\n`)).toEqual([
      'SYNTAX_ERROR 4:30 [C] A sha256 is 64 characters, each a digit or a lowercase letter from a to f.',
      "SYNTAX_ERROR 4:60 [C] Line 9 is outside this citation's lines 3 to 4.",
    ]);
  });

  it('a program has exactly one applicability', () => {
    expect(errorsOf(`${HEADER}define "D": true\n`)).toEqual([
      'MISSING_CLAUSE 2:1 [null] This program has no \'applicability\'. Every program says whom it is for; write applicability "In scope": true if it is for everyone.',
    ]);
    expect(errorsOf(`${HEADER}applicability "A": true\napplicability "B": true\n`)).toEqual([
      'REPEATED_CLAUSE 4:15 (first 3:15) [B] A program has one applicability, and "A" on line 3 is already it.',
    ]);
  });

  it('.value is refused in the applicability, a finding and a recommendation (R-LANG-10)', () => {
    const source = BASE.replace('applicability "A": true', 'applicability "A": "E".value') + `finding "F": "E".value label 'L'\n${REC({ indicated: 'indicated when "E".value' })}`;
    expect(errorsOf(source).map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['TYPE_MISMATCH 7:20 [A]', 'TYPE_MISMATCH 18:14 [F]', 'TYPE_MISMATCH 19:88 [R]']);
  });

  it('another safety statement is refused', () => {
    expect(errorsOf(`${BASE}${REC({ safety: "safety 'full-checks' version '1'" })}`)).toEqual([
      "NOT_AVAILABLE_YET 18:125 [R] Only the safety statement 'nonclinical-no-safety-checks' version '0' is available so far. It says that no checks are declared; it is not clinical clearance.",
    ]);
  });
});

describe('P2.6 forms that are read but not available yet: one refusal test for each form of the one list', () => {
  const EVIDENCE_CLAUSES = "policy 'explicit-assertion' version '0' records 'demo-model/DemoAssessment' version '0.1' sources 's1' concept in \"VS\" corrections 'demo-policy/same-source-amend' version '1' admit episode same, encounter same, kind 'ClinicianDocumented'";
  const evidenceWith = (change: (clauses: string) => string) => `evidence "E2" ${change(`${EVIDENCE_CLAUSES} established when assertion = 'Affirmed' refuted when assertion = 'Denied'`)}\n`;
  const EVENT = `event "Ev" ${EVIDENCE_CLAUSES} dated by completed use latest elapsed days\n`;
  const PERIOD = `period "P" starts on "Ev" lasts at most 2 weeks\n`;
  /** BASE with other lines at its top. */
  const headed = (top: string) => BASE.replace(HEADER.trimEnd(), top);
  const WHOLE: readonly NotAvailableForm[] = ['codesystem version', 'period', 'parts', 'part', 'include', 'shared name'];
  /** One program for each form. A form that starts to work is removed from the list, and then from here. */
  const SAMPLES: Record<NotAvailableForm, string> = {
    limit: `reading "Rd": "E" at "Ev"\ndefine "L": "Rd".quantity >= 38 weeks\n`,
    'policy version 1': evidenceWith((c) => c.replace("policy 'explicit-assertion' version '0'", "policy 'explicit-assertion' version '1'")),
    settles: evidenceWith((c) => `${c} ask clinician 'Q?' answers 'Affirmed', 'Denied' settles missing`),
    use: evidenceWith((c) => `${c} use latest`),
    'current within': evidenceWith((c) => `${c} current within 5 weeks`),
    'counts from': evidenceWith((c) => `${c} counts from 5 days after "Ev"`),
    'not within': evidenceWith((c) => `${c} not within 12 weeks after "Ev"`),
    'admit episode any': evidenceWith((c) => c.replace('episode same, encounter same', 'episode any, encounter any')),
    'admit episode earlier': evidenceWith((c) => c.replace('episode same, encounter same', 'episode earlier, encounter any')),
    during: evidenceWith((c) => `${c.replace('episode same, encounter same', 'episode any, encounter any')} during current "P"`),
    period: defined(PERIOD),
    'codesystem version': defined(`codesystem "V2": 'v' version '2'\n`),
    'direction against': REC({ direction: 'direction against' }),
    'quoted strength': REC({ strength: "strength 'Strong'" }),
    'clinician with patient': REC({ review: 'review clinician with patient' }),
    'safety none': REC({ safety: 'safety none' }),
    reading: `reading "Rd": "E" at "Ev"\n`,
    event: EVENT,
    known: `known "K": "E" false when missing\n`,
    'only one': `${evidenceWith((c) => c)}only one "O": "E", "E2"\n`,
    covers: `covers 'f.md' lines 1 to 9\n`,
    sequence: `sequence "S": "Ev" after "Ev2"\n`,
    'one of': `root "Rt" when "D" { choice "Ch" one of { option "O1" when "D" { } option "O2" when "D" { } } }\n`,
    parts: headed(`${HEADER.trimEnd()} parts "Facts"`),
    part: headed('ppl 2\npart "Facts" of X'),
    include: headed(`${HEADER.trimEnd()} include Shared version '1'`),
    'shared name': `${headed(`${HEADER.trimEnd()} include Shared version '1'`)}define "S": Shared."A"\n`,
  };

  it('has a sample for every form of the list, and no other', () => {
    expect(Object.keys(SAMPLES).sort()).toEqual(Object.keys(NOT_AVAILABLE_FORMS).sort());
  });

  it.each(Object.keys(NOT_AVAILABLE_FORMS) as NotAvailableForm[])('%s', (form) => {
    const { names, errors } = lower(WHOLE.includes(form) ? SAMPLES[form] : `${BASE}${SAMPLES[form]}`, form === 'limit' || form === 'only one' ? expect.anything() : []);
    const message = NOT_AVAILABLE_FORMS[form];
    const refusals = [...names, ...errors].filter((e) => e.startsWith('NOT_AVAILABLE_YET'));
    expect(refusals.length).toBeGreaterThan(0);
    // The form's own refusal is among them: its message starts with the form's name, or with the name as written.
    expect(refusals.some((e) => e.includes(`] ${message} is read`) || (form === 'use' && e.includes("] 'use latest' is read")))).toBe(true);
  });

  it('refuses a program that uses a form even when the form is not otherwise needed', () => {
    // An unused event still stops the program: a form is never accepted and ignored.
    expect(lower(`${BASE}${EVENT}`).errors.map((e) => e.split(' ')[0])).toEqual(['NOT_AVAILABLE_YET']);
  });
});
