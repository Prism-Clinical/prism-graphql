import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as ts from 'typescript';
import { idHash } from '../../identity/encode';
import { analyzeWarnings } from '../../text/analyze';
import { compileText } from '../../text/compile';
import { lowerDeclarations } from '../../text/lower-declarations';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import { pinnedModel, type RecordModel } from '../../record/models';
import { checkPeriod, duringIdentity } from '../../text/period';
import type { EvidenceNode, PeriodNode } from '../../text/tree';

// P6.7n: a care plan names a timeframe. Read and checked here; it has no effect yet.

const HEADER = "ppl 2\nlibrary X version '1'\n";
const parse = (source: string) => parseProgram(source, 'x.ppl');
const show = (d: { code: string; span: { start: { line: number; column: number } }; related?: { start: { line: number; column: number } }; message: string }) =>
  `${d.code} ${d.span.start.line}:${d.span.start.column}${d.related ? ` (first ${d.related.start.line}:${d.related.start.column})` : ''} ${d.message}`;
const span = (line: number, from: number, to: number) => ({ file: 'x.ppl', start: { line, column: from }, end: { line, column: to } });

const PREGNANCY = [
  'one for each pregnancy',
  'starts 40 weeks before "Chosen due date"',
  'starts 40 weeks before "Other due date"',
  'starts on "Last period"',
  'starts length before "Birth or other end"',
  'ends on "Birth or other end"',
  'lasts at most 44 weeks',
];
/** A period on line 4, its clauses from line 5 on. */
const section = (clauses: readonly string[], name = 'Pregnancy') => `definitions {\nperiod "${name}"\n  ${clauses.join('\n  ')}\n}\n`;
const errorsOf = (clauses: readonly string[]) => parse(HEADER + section(clauses)).diagnostics.map(show);

const SELECT = (admit = 'episode any, encounter any', records = "'demo-model/DemoAssessment' version '0.1'") =>
  `policy 'explicit-assertion' version '0' records ${records} sources 's1', 's2' concept in "VS" corrections 'demo-policy/same-source-amend' version '1' admit ${admit}, kind 'ClinicianDocumented', 'PatientReport'`;
/** "Last dose" has a date field of its own, so that two events of a period are not one and the same. */
const event = (name: string, extra = '', select = SELECT()) => `event "${name}" ${select} dated by ${name === 'Last dose' ? 'ended' : 'completed'} use latest elapsed days ${extra}\n`;
const evidence = (during: string, admit?: string) => `evidence "E" ${SELECT(admit)} established when assertion = 'Affirmed' refuted when assertion = 'Denied'\n  ${during}\n`;
const reading = (during: string) => `reading "G" ${SELECT()} unit days step 1 day use agreed\n  ${during}\n`;
const CODES = `codesystem "CS": 'cs'\nvalueset "VS": 'vs' version '1'\nexpansion "VS" covers "CS" codes { 'c' from "CS", 'd' from "CS" }\n`;

/** About something else than the first example, with no `one for each`. */
const TREATMENT = ['starts on "First dose"', 'starts 2 weeks before "Last dose"', 'ends on "Last dose"', 'lasts at most 30 days'];
interface Parts { clauses?: readonly string[]; during?: string; codes?: string; events?: string; more?: string }
const whole = ({ clauses = TREATMENT, during = 'during current "Course"', codes = CODES, events = event('First dose') + event('Last dose'), more = evidence(during) }: Parts = {}) =>
  `${HEADER}definitions {\n${codes}period "Course"\n  ${clauses.join('\n  ')}\n}\napplicability "A": true\n${events}${more}`;
/** Everything the compiler says of a program that the parser accepts, the refusals included. */
function analyzed(source: string) {
  const { tree, diagnostics } = parse(source);
  expect(diagnostics).toEqual([]);
  const { names, diagnostics: nameErrors } = resolveNames(tree!);
  const lowered = lowerDeclarations(tree!, names);
  return { tree: tree!, names, valueSets: new Map(lowered.valueSets), said: [...nameErrors, ...lowered.diagnostics].map(show) };
}
const errorsIn = (source: string) => analyzed(source).said.filter((e) => !e.startsWith('NOT_AVAILABLE_YET'));

describe('the example of the card', () => {
  const { tree, diagnostics } = parse(HEADER + section(PREGNANCY));
  const weeks = (line: number, value: string, from: number) => ({
    kind: 'quantity',
    span: span(line, from, from + 8),
    value,
    unit: { span: span(line, from + 3, from + 8), value: 'weeks', quoted: false },
  });

  it('gives its exact node, with the starts lines in their order', () => {
    expect(diagnostics).toEqual([]);
    expect(tree!.statements).toEqual([
      {
        kind: 'period',
        span: { file: 'x.ppl', start: { line: 4, column: 1 }, end: { line: 11, column: 25 } },
        name: { span: span(4, 8, 19), value: 'Pregnancy' },
        oneForEach: { span: span(5, 3, 25), field: { span: span(5, 16, 25), value: 'pregnancy' } },
        starts: [
          { span: span(6, 3, 43), where: 'before', length: weeks(6, '40', 10), field: null, event: { span: span(6, 26, 43), value: 'Chosen due date' } },
          { span: span(7, 3, 42), where: 'before', length: weeks(7, '40', 10), field: null, event: { span: span(7, 26, 42), value: 'Other due date' } },
          { span: span(8, 3, 26), where: 'on', length: null, field: null, event: { span: span(8, 13, 26), value: 'Last period' } },
          { span: span(9, 3, 44), where: 'before', length: null, field: { span: span(9, 10, 16), value: 'length' }, event: { span: span(9, 24, 44), value: 'Birth or other end' } },
        ],
        ends: { span: span(10, 3, 31), event: { span: span(10, 11, 31), value: 'Birth or other end' } },
        lastsAtMost: { span: span(11, 3, 25), quantity: weeks(11, '44', 17) },
        checkVisits: null,
        rationale: null,
        cites: [],
      },
    ]);
  });

  it('reads a start after an event, check visits, a rationale and cites', () => {
    const [node] = parse(HEADER + section(['check visits', 'starts 1 day after "E"', "rationale 'why'", 'one for each course', 'cites "C"', 'lasts at most 14 days'])).tree!.statements as PeriodNode[];
    expect(node).toMatchObject({ checkVisits: { span: span(5, 3, 15) }, starts: [{ where: 'after', length: { value: '1' }, event: { value: 'E' } }], rationale: { value: 'why' }, cites: [{ value: 'C' }], ends: null });
  });

  it.each([
    ['during current "P"', { which: 'current', period: { value: 'P' }, through: null }],
    ['during earlier "P"', { which: 'earlier', period: { value: 'P' }, through: null }],
    ['during earlier "P" through 12 weeks after', { which: 'earlier', through: { value: '12', unit: { value: 'weeks' } } }],
    ['during current "P" through 3 days after', { which: 'current', through: { value: '3', unit: { value: 'days' } } }],
  ])('reads %s', (during, expected) => {
    const result = parse(HEADER + evidence(during));
    expect(result.diagnostics).toEqual([]);
    const node = result.tree!.statements[0] as EvidenceNode;
    expect(node.during).toMatchObject(expected);
    expect(node.during!.span).toEqual(span(4, 3, 3 + during.length));
  });

  it('leaves no trace on an item without the clause, so the tree of a program of today is the same', () => {
    expect(parse(HEADER + evidence('')).tree!.statements[0]).not.toHaveProperty('during');
  });
});

describe('the errors of a period, each at its place', () => {
  const S = 'starts on "E"';
  const L = 'lasts at most 2 weeks';
  const FORMS = 'A \'starts\' line has one of three forms: starts on "Event", starts 2 weeks before "Event" (or after), or starts <field> before "Event", with a field of its record that holds the length.';
  it.each<[string, readonly string[], readonly string[]]>([
    ['no length', [S], ["MISSING_CLAUSE 4:1 This period has no 'lasts at most' clause."]],
    ['no start', [L], ["MISSING_CLAUSE 4:1 This period has no 'starts' clause."]],
    ['two lengths', [S, L, 'lasts at most 3 weeks'], ["REPEATED_CLAUSE 7:3 (first 6:3) 'lasts at most' is written twice for this period. The first is on line 6."]],
    ['two ends', [S, L, 'ends on "F"', 'ends on "F"'], ["REPEATED_CLAUSE 8:3 (first 7:3) 'ends on' is written twice for this period. The first is on line 7."]],
    ['two fields', [S, L, 'one for each x', 'one for each y'], ["REPEATED_CLAUSE 8:3 (first 7:3) 'one for each' is written twice for this period. The first is on line 7."]],
    ['one start twice', [S, 'starts 3 days after "E"', S, L], [`SYNTAX_ERROR 7:3 (first 5:3) 'on "E"' is listed twice in 'starts'.`]],
    ['one length written in two ways', ['starts 2 weeks before "E"', 'starts 014 days before "E"', 'starts 14 days after "E"', 'starts 14 days before "F"', L], [`SYNTAX_ERROR 6:3 (first 5:3) '014 days before "E"' is listed twice in 'starts'.`]],
    ['check visits with one timeframe', [S, L, 'check visits'], ["SYNTAX_ERROR 7:3 'check visits' goes only with 'one for each'. Without it there is one timeframe, so a visit could not be linked to another."]],
    ['hours', [S, 'lasts at most 36 hours'], ["SYNTAX_ERROR 6:17 'lasts at most' takes a length in days or weeks, such as 2 weeks."]],
    ['no unit', [S, 'lasts at most 36'], ["SYNTAX_ERROR 6:17 'lasts at most' takes a length in days or weeks, such as 2 weeks."]],
    ['a quoted unit', ["starts 2 'wk' before \"E\"", L], ["SYNTAX_ERROR 5:10 'starts' takes a length in days or weeks, such as 2 weeks."]],
    ['months', ['starts 9 months before "E"', L], ["CQL_NOT_SUPPORTED 5:12 'months' is not supported in PPL. A month or a year has no fixed length, so a comparison with it misleads. Write days or weeks."]],
    ['years', [S, 'lasts at most 1 year'], ["CQL_NOT_SUPPORTED 6:19 'year' is not supported in PPL. A month or a year has no fixed length, so a comparison with it misleads. Write days or weeks."]],
    ['a fraction', [S, 'lasts at most 1.5 weeks'], ["SYNTAX_ERROR 6:17 'lasts at most' takes a whole number above zero, and this is 1.5."]],
    ['zero', ['starts 0 days after "E"', L], ["SYNTAX_ERROR 5:10 'starts' takes a whole number above zero, and this is 0."]],
    ['too large', [S, 'lasts at most 9007199254740991 weeks'], ['SYNTAX_ERROR 6:17 The length 9007199254740991 is too large to be held exactly.']],
    ['more digits than a number may have', [S, `lasts at most ${'1'.repeat(21)} days`], [`SYNTAX_ERROR 6:17 A number in a care plan has at most 20 digits before the point and 8 after it. ${'1'.repeat(21)} has more.`]],
    ['a field after an event', ['starts length after "E"', L], [`SYNTAX_ERROR 5:17 ${FORMS}`]],
    ['no length and no field', ['starts before "E"', L], [`SYNTAX_ERROR 5:10 ${FORMS}`]],
    ['no on', ['starts "E"', L], [`SYNTAX_ERROR 6:3 ${FORMS}`]],
    ['a word of the language as the field', ['starts each before "E"', L], ["SYNTAX_ERROR 5:10 'each' is a word of the language, so it cannot be a name unless it is in double quotes."]],
    ['a word of CQL that is only misplaced', ['ends "E"', S, L], [`SYNTAX_ERROR 5:8 Expected 'on' after 'ends', but found "E".`]],
    ['during in a period', [S, L, 'during current "E"'], [expect.stringMatching(/^SYNTAX_ERROR 7:3 Expected .* but found 'during'\.$/) as unknown as string]],
  ])('%s', (_what, clauses, expected) => {
    expect(errorsOf(clauses)).toEqual(expected);
  });

  it('outside the definitions section is the error of every definition, and an event inside it is refused', () => {
    expect(parse(`${HEADER}period "P"\n  starts on "E"\n  lasts at most 2 weeks\n`).diagnostics.map(show)).toEqual([
      'SYNTAX_ERROR 3:1 A period belongs in the definitions section. Move it into definitions { … }, the one place for every codesystem, valueset, expansion, citation and period.',
    ]);
    expect(parse(`${HEADER}definitions {\n${event('E')}}\n`).diagnostics.map(show)).toEqual([
      "SYNTAX_ERROR 4:1 'event' does not belong in the definitions section, which holds only codesystem, valueset, expansion, citation and period. Move this statement out of its braces.",
    ]);
  });

  it('its new words need quotes as names, and quoted they are ordinary names', () => {
    for (const word of ['period', 'each', 'lasts', 'most', 'check', 'visits', 'through']) {
      expect(parse(`${HEADER}define ${word}: true\n`).diagnostics.map(show)).toEqual([`SYNTAX_ERROR 3:8 '${word}' is a word of the language, so it cannot be a name unless it is in double quotes.`]);
      expect(parse(`${HEADER}define "${word}": true\n`).diagnostics).toEqual([]);
    }
  });
});

describe('what a period names', () => {
  it('a plan whose names are all right has no error but the refusals', () => {
    expect(errorsIn(whole())).toEqual([]);
  });

  it('another kind of name is TYPE_MISMATCH and an unknown one UNDEFINED_REFERENCE', () => {
    expect(errorsIn(whole({ clauses: ['starts on "VS"', 'ends on "Nope"', 'lasts at most 30 days'] }))).toEqual([
      'TYPE_MISMATCH 8:13 "VS" is a value set, not an event.',
      'UNDEFINED_REFERENCE 9:11 Nothing is named "Nope". A name must match exactly, letter for letter and space for space.',
    ]);
    expect(errorsIn(whole({ during: 'during current "VS"' }))).toEqual(['TYPE_MISMATCH 17:18 "VS" is a value set, not a period.']);
    expect(errorsIn(whole({ more: reading('during current "Nope"') })).map((e) => e.slice(0, 25))).toEqual(['UNDEFINED_REFERENCE 17:18']);
  });

  it('a period is not a condition, and shares the one namespace', () => {
    expect(errorsIn(whole({ more: 'define "D": "Course"\n' }))).toEqual([expect.stringMatching(/^TYPE_MISMATCH 16:13 "Course" is a period, so it cannot be used as a condition\./)]);
    expect(errorsIn(whole({ more: 'define "Course": true\n' }))).toEqual([expect.stringMatching(/^DUPLICATE_NAME 16:8 \(first 7:8\) "Course" is already the name of a period on line 7\./)]);
  });

  it('a field that the record type does not have is an error, for each event', () => {
    expect(errorsIn(whole({ clauses: ['one for each course', 'starts length before "Last dose"', ...TREATMENT] }))).toEqual([
      `UNDEFINED_REFERENCE 8:16 The event "Last dose" is read from records of type 'demo-model/DemoAssessment@0.1', which have no field 'course'. Every event of this period must have it.`,
      `UNDEFINED_REFERENCE 8:16 The event "First dose" is read from records of type 'demo-model/DemoAssessment@0.1', which have no field 'course'. Every event of this period must have it.`,
      `UNDEFINED_REFERENCE 9:10 A record of type 'demo-model/DemoAssessment@0.1' has no field 'length'.`,
    ]);
    expect(errorsIn(whole({ clauses: ['one for each "episode"', 'starts author before "Last dose"', 'lasts at most 30 days'] }))).toEqual([
      `TYPE_MISMATCH 9:10 The field 'author' of a record of type 'demo-model/DemoAssessment@0.1' does not hold a length of time, so a period cannot start that long before "Last dose".`,
    ]);
  });

  it('accepts a field of every event, and a field that holds a length, when the record types have them', () => {
    const select = (type: string) => SELECT(undefined, `'t/${type}' version '1'`);
    const row = (name: string, fields: RecordModel['fields']): RecordModel => ({ name, version: '1', fields, kinds: [], setAside: [], inDoubt: [] });
    const types = new Map([row('t/Due', { pregnancy: { is: 'text' } }), row('t/End', { pregnancy: { is: 'text' }, length: { is: 'quantity' } })].map((model) => [pinnedModel(model), model]));
    const events = event('Chosen due date', '', select('Due')) + event('Other due date', '', select('Due')) + event('Last period', '', select('Due')) + event('Birth or other end', '', select('End'));
    const check = (clauses: readonly string[]) => {
      const { tree, names } = analyzed(whole({ clauses, events }));
      const said: string[] = [];
      checkPeriod(tree.statements.find((s): s is PeriodNode => s.kind === 'period')!, names, (code, at, message) => void said.push(show({ code, span: at, message })), (pinned) => types.get(pinned));
      return said;
    };
    expect(check(PREGNANCY)).toEqual([]);
    expect(check(['starts length before "Last period"', 'lasts at most 1 week'])).toEqual(["UNDEFINED_REFERENCE 8:10 A record of type 't/Due@1' has no field 'length'."]);
  });

  it('reads the fields of a record type from the one table of record types', () => {
    const before = (field: string) =>
      errorsIn(whole({ clauses: [`starts ${field} before "T"`, 'lasts at most 30 days'], events: event('T', '', SELECT(undefined, "'epic/Measurement' version '0.1'")) }));
    expect(before('"value"')).toEqual([]);
    expect(before('status')).toEqual(["TYPE_MISMATCH 8:10 The field 'status' of a record of type 'epic/Measurement@0.1' does not hold a length of time, so a period cannot start that long before \"T\"."]);
    expect(before('length')).toEqual(["UNDEFINED_REFERENCE 8:10 A record of type 'epic/Measurement@0.1' has no field 'length'."]);
  });
});

describe('the during clause', () => {
  it.each([
    ['episode same, encounter any', ["SYNTAX_ERROR 4:3 (first 3:209) 'during' goes with 'admit episode any, encounter any' only. 'episode same' and 'during' would both say which time a record must be from, and they could disagree."]],
    ['episode same, encounter same', ["SYNTAX_ERROR 4:3 (first 3:209) 'during' goes with 'admit episode any, encounter any' only. 'episode same' and 'during' would both say which time a record must be from, and they could disagree."]],
    ['episode earlier, encounter any', ["SYNTAX_ERROR 4:3 (first 3:209) 'during' goes with 'admit episode any, encounter any' only. 'episode earlier' and 'during' would both say which time a record must be from, and they could disagree."]],
    // The one error of 'episode any' with 'encounter same', which is an error without 'during' as well.
    ['episode any, encounter same', ["SYNTAX_ERROR 3:209 'episode any' goes with 'encounter any' only. With 'encounter same' it would say no more than 'episode same'."]],
  ])('with admit %s is an error that says why', (admit, expected) => {
    expect(parse(HEADER + evidence('during current "P"', admit)).diagnostics.map(show)).toEqual(expected);
  });

  it('is written once, and its length follows the rules of a period', () => {
    expect(parse(HEADER + evidence('during current "P" during earlier "Q"')).diagnostics.map(show)).toEqual(["REPEATED_CLAUSE 4:22 (first 4:3) 'during' is written twice for this evidence. The first is on line 4."]);
    expect(parse(HEADER + evidence('during earlier "P" through 2.5 weeks after')).diagnostics.map(show)).toEqual(["SYNTAX_ERROR 4:30 'through' takes a whole number above zero, and this is 2.5."]);
    expect(parse(HEADER + evidence('during earlier "P" through 5 hours after')).diagnostics.map(show)).toEqual(["SYNTAX_ERROR 4:30 'through' takes a length in days or weeks, such as 2 weeks."]);
    expect(parse(HEADER + evidence('during "P"')).diagnostics.map(show)).toEqual([`SYNTAX_ERROR 4:10 Expected 'current' or 'earlier' after 'during', but found "P".`]);
  });

  it.each([
    ['a reading', reading, 4, 10],
    ['an event', (during: string) => event('T', `\n  ${during}`), 4, 10],
  ])('takes only current on %s', (who, item, line, column) => {
    expect(parse(HEADER + item('during current "P"')).diagnostics).toEqual([]);
    expect(parse(HEADER + item('during earlier "P"')).diagnostics.map(show)).toEqual([
      `SYNTAX_ERROR ${line}:${column} 'during earlier' is for evidence only. On ${who}, two earlier periods would give two values, and no rule says how to join them.`,
    ]);
  });

  it('in a statement that does not take it is misplaced, and is not called CQL', () => {
    expect(parse(`${HEADER}recommendation "R" review clinician during current "P"\n`).diagnostics.map(show)).toEqual([expect.stringMatching(/^SYNTAX_ERROR 3:37 Expected .*, but found 'during'\.$/)]);
    expect(parse(`${HEADER}reading "N": "R" at "E" during current "P"\n`).diagnostics.map(show)).toEqual([expect.stringMatching(/^SYNTAX_ERROR 3:25 The short form .* takes no clause\./)]);
  });

  it('is not written on undecided evidence, which has no clauses yet', () => {
    expect(parse(`${HEADER}evidence "E": undecided "U" during current "P"\n`).diagnostics.map(show)).toEqual([
      `SYNTAX_ERROR 3:29 "E" is undecided, so it has no clauses yet. Take 'during' out, or write the whole evidence rule in place of 'undecided'.`,
    ]);
  });

  it('an event that a period names may not say it, so no circle can form', () => {
    const events = event('First dose') + event('Last dose', '\n  during current "Course"') + event('Other', '\n  during current "Course"');
    expect(errorsIn(whole({ events }))).toEqual([
      'SYNTAX_ERROR 16:3 (first 7:8) The period "Course" names "Last dose", so this event cannot be limited to a period itself. Take \'during\' out, or name another event in the period.',
    ]);
  });
});

describe('no effect yet', () => {
  const refused = (source: string) => {
    const result = compileText(source, 'x.ppl');
    expect(result.outcome).toBe('CompileFailure');
    return result.diagnostics.filter((d) => /^A 'period'|^'during'/.test(d.message)).map(show);
  };
  const NO_EFFECT = (what: string) => `${what} is read, but it has no effect yet, so a program that uses it does not compile.`;

  it('a program that uses either form does not compile, and both places are named', () => {
    expect(refused(whole())).toEqual([`NOT_AVAILABLE_YET 7:8 ${NO_EFFECT("A 'period'")}`, `NOT_AVAILABLE_YET 17:3 ${NO_EFFECT("'during'")}`]);
    expect(refused(whole({ more: reading('during current "Course"') }))[1]).toBe(`NOT_AVAILABLE_YET 17:3 ${NO_EFFECT("'during'")}`);
    expect(refused(whole({ more: event('T', '\n  during current "Course"') }))[1]).toBe(`NOT_AVAILABLE_YET 17:3 ${NO_EFFECT("'during'")}`);
  });

  it('a period that nothing uses is accepted by the parser and the checks, and has the warning for an unused declaration', () => {
    // A program with a period does not compile yet, so the compiled side comes from the same program without it.
    const plain = `${HEADER}applicability "A": true\n`;
    const compiled = compileText(plain, 'x.ppl');
    if (compiled.outcome !== 'Compiled') throw new Error('must compile');
    const warnings = (source: string) => analyzeWarnings(parse(source).tree!, compiled.package).map(show).filter((w) => w.includes('"Course"'));
    const unused = 'UNUSED_DECLARATION 7:8 The period "Course" is not used: no recommendation and no finding depends on it. Use it, or take it out.';
    expect(errorsIn(whole({ more: '' }))).toEqual([]);
    expect(warnings(whole({ more: '' }))).toEqual([unused]);
    // Used by evidence that a finding reads, it has none. The define is left to the compiled program, so none is written.
    const finding = `finding "F": "E".value label 'L'\n`;
    expect(warnings(whole() + finding)).toEqual([]);
    expect(warnings(whole({ during: '' }) + finding)).toEqual([unused]);
  });
});

describe('the identity of an item that says during (VOCAB R-TIME-7)', () => {
  const identity = (parts: Parts = {}) => {
    const { tree, names, valueSets } = analyzed(whole(parts));
    return idHash(duringIdentity((tree.statements.find((s) => s.kind === 'evidence') as EvidenceNode).during!, names, valueSets));
  };
  const plain = identity();
  const [first, second, ends, lasts] = TREATMENT as [string, string, string, string];

  it('the order of the starts lines counts, and no other order does', () => {
    expect(identity({ clauses: [second, first, ends, lasts] })).not.toBe(plain);
    expect(identity({ clauses: [lasts, first, ends, second] })).toBe(plain);
    expect(identity({ events: event('Last dose') + event('First dose') })).toBe(plain);
    const swapped = SELECT().replace("sources 's1', 's2'", "sources 's2', 's1'").replace("kind 'ClinicianDocumented', 'PatientReport'", "kind 'PatientReport', 'ClinicianDocumented'");
    expect(identity({ events: event('First dose', '', swapped) + event('Last dose') })).toBe(plain);
    expect(identity({ codes: CODES.replace(`'c' from "CS", 'd' from "CS"`, `'d' from "CS", 'c' from "CS"`) })).toBe(plain);
  });

  it('2 weeks and 14 days are one, in every place a length stands', () => {
    expect(identity({ clauses: [first, 'starts 14 days before "Last dose"', ends, lasts] })).toBe(plain);
    expect(identity({ clauses: [first, second, ends, 'lasts at most 4 weeks'] })).toBe(identity({ clauses: [first, second, ends, 'lasts at most 28 days'] }));
    expect(identity({ during: 'during earlier "Course" through 2 weeks after' })).toBe(identity({ during: 'during earlier "Course" through 014 days after' }));
  });

  it('a name, a rationale and a citation change nothing', () => {
    expect(identity({ clauses: [...TREATMENT, "rationale 'why'"] })).toBe(plain);
    const renamed = whole().split('"Course"').join('"Cure"').split('"First dose"').join('"Day one"');
    const { tree, names, valueSets } = analyzed(renamed);
    expect(idHash(duringIdentity((tree.statements.find((s) => s.kind === 'evidence') as EvidenceNode).during!, names, valueSets))).toBe(plain);
  });

  it('every part that can change what counts gives an identity of its own', () => {
    const changed: Parts[] = [
      { during: 'during earlier "Course"' },
      { during: 'during current "Course" through 1 day after' },
      { during: 'during current "Course" through 2 days after' },
      { clauses: [first, second, ends, 'lasts at most 31 days'] },
      { clauses: [first, second, lasts] },
      { clauses: [first, second, 'ends on "First dose"', lasts] },
      { clauses: [first, ends, lasts] },
      { clauses: [first, 'starts 2 weeks after "Last dose"', ends, lasts] },
      { clauses: [first, 'starts on "Last dose"', ends, lasts] },
      { clauses: [first, 'starts 3 weeks before "Last dose"', ends, lasts] },
      { clauses: ['one for each "episode"', ...TREATMENT] },
      { clauses: ['one for each "encounter"', ...TREATMENT] },
      { clauses: ['one for each "episode"', 'check visits', ...TREATMENT] },
      { codes: CODES.replace(`, 'd' from "CS"`, '') },
      { codes: CODES.replace('covers "CS"', 'covers "CS", "CT"').replace('valueset', `codesystem "CT": 'ct'\nvalueset`) },
      { codes: CODES.replace("'vs' version '1'", "'vs' version '2'") },
      { codes: CODES.replace("'vs' version", "'vt' version") },
      ...[
        ["policy 'explicit-assertion'", "policy 'other'"],
        ["version '0.1'", "version '0.2'"],
        ["version '0'", "version '1'"],
        ["amend' version '1'", "amend' version '2'"],
        ["sources 's1', 's2'", "sources 's1'"],
        ["corrections 'demo-policy/same-source-amend'", "corrections 'other'"],
        ['episode any, encounter any', 'episode same, encounter any'],
        ['episode any, encounter any', 'episode same, encounter same'],
        ["kind 'ClinicianDocumented', 'PatientReport'", "kind 'PatientReport'"],
      ].map(([from, to]): Parts => ({ events: event('First dose', '', SELECT().replace(from!, to!)) + event('Last dose') })),
      ...[
        ['dated by completed', 'dated by begun'],
        ['use latest', 'use first'],
        ['elapsed days', 'elapsed hours'],
      ].map(([from, to]): Parts => ({ events: event('First dose').replace(from!, to!) + event('Last dose') })),
      { events: event('First dose', "ask clinician 'Q?' answers 'a', 'b' settles missing") + event('Last dose') },
      { events: event('First dose', "ask clinician 'Q?' answers 'a', 'b' settles missing, invalid") + event('Last dose') },
    ];
    const all = [plain, ...changed.map(identity)];
    expect(new Set(all).size).toBe(all.length);
  });

  it('a field that gives the length is part of it', () => {
    // No record type has such a field yet, so the check reports it. The identity is worked out all the same.
    const byField = (field: string) => {
      const { tree, names } = resolveAnyway(whole({ clauses: [`starts ${field} before "Last dose"`, lasts] }));
      return idHash(duringIdentity((tree.statements.find((s) => s.kind === 'evidence') as EvidenceNode).during!, names, analyzed(whole()).valueSets));
    };
    expect(byField('length')).not.toBe(byField('other'));
  });
  const resolveAnyway = (source: string) => {
    const tree = parse(source).tree!;
    return { tree, names: resolveNames(tree).names };
  };
});

describe('no sentence names a condition, a drug or a life event (R-FLEX-16)', () => {
  const SRC = join(__dirname, '../..');
  const WORDS = /pregnan|gestation|birth|delivery/i;
  /** The table of record types may name them (P3.11c): that is where a record's own fields are listed. */
  const RECORD_TYPE_TABLES = ['record/models.ts'];
  /** Every string, template part and regular expression of a source text, comments left out. */
  const written = (text: string): string[] => {
    const found: string[] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isStringLiteralLike(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) || ts.isRegularExpressionLiteral(node)) found.push(node.text);
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile('x.ts', text, ts.ScriptTarget.Latest));
    return found;
  };
  const files = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.ts') && !file.includes('__tests__'))
    .sort();

  it('finds such a word in a message, a label and a template, and not in a comment', () => {
    expect(written("// birth\nconst a = 'After the birth'; const b = `x ${a} pregnancy`;").filter((text) => WORDS.test(text))).toEqual(['After the birth', ' pregnancy']);
  });

  it('no file of src/ has one', () => {
    expect(files.length).toBeGreaterThan(50);
    const named = files
      .map((file) => relative('.', file).split('\\').join('/'))
      .filter((file) => !RECORD_TYPE_TABLES.includes(file))
      .flatMap((file) => written(readFileSync(join(SRC, file), 'utf8')).filter((text) => WORDS.test(text)).map((text) => `${file}: ${text}`));
    expect(named).toEqual([]);
  });
});
