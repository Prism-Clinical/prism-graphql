/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.38: a `reading` statement becomes a contract, or an error at the exact word
 * (VOCAB R-READ-1, R-READ-2, R-READ-4 without its table, R-READ-8). Every expected value is worked out by hand from
 * the card. Messages are not held, because the card gives codes and places only. Card P6.127, at the end, holds a few.
 */
import type { ReadingContract } from '../../compile/types';
import { limitInSteps } from '../../reading/limit';
import { recordSteps, stepsOf } from '../../reading/steps';
import type { HeldIn } from '../../reading/steps';
import * as models from '../../record/models';
import { absent, present, quantityOf } from '../../record/build';
import { lowerDeclarations } from '../../text/lower-declarations';
import { lowerReading } from '../../text/lower-reading';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { DefineNode, ReadingNode } from '../../text/tree';

const HEADER = "ppl 2\nlibrary X version '1'\ndefinitions { codesystem \"CS\": 'cs'\nvalueset \"VS\": 'vs/x' version '1' }\ndefine \"Ev\": true\n";
/** A correct reading. Each clause is on its own line, from line 7 on, in this order. */
const CLAUSES = {
  policy: "policy 'single-quantity' version '1'",
  records: "records 'demo-model/DemoMeasurement' version '0.1'",
  sources: "sources 's1', 's2'",
  concept: 'concept in "VS"',
  corrections: "corrections 'demo-policy/same-source-amend' version '1'",
  admit: "admit episode same, encounter same, kind 'Measured'",
  unit: "unit 'mg/dL' step 0.01",
  use: 'use latest',
};
type Changes = { readonly [K in keyof typeof CLAUSES]?: string | null };
/** The text of a reading with some clauses changed, left out (null) or added at the end. */
const reading = (changes: Changes = {}, ...extra: string[]) =>
  `${HEADER}reading "R"\n${[...Object.values({ ...CLAUSES, ...changes }).filter((clause) => clause !== null), ...extra].map((clause) => `  ${clause}`).join('\n')}\n`;
const TYPE = (name: string, version = '0.1') => `records '${name}' version '${version}'`;
const KIND = (...kinds: string[]) => `admit episode same, encounter same, kind ${kinds.map((kind) => `'${kind}'`).join(', ')}`;

/** What the parser and then `lowerReading` report, each error as `CODE line:column`, in order of place. */
function lower(source: string) {
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  const node = tree!.statements.find((s): s is ReadingNode => s.kind === 'reading')!;
  const { names } = resolveNames(tree!);
  const found: { code: string; line: number; column: number }[] = [];
  const contract = lowerReading(node, names, (code, span, message) => {
    expect(message).not.toBe('');
    found.push({ code, ...span.start });
  });
  const errors = found.sort((a, b) => a.line - b.line || a.column - b.column).map((e) => `${e.code} ${e.line}:${e.column}`);
  return { contract, errors, parser: diagnostics.map((d) => d.code as string) };
}
/** The place of `word` in the clause that starts with `clause`, as `line:column`. */
function at(source: string, clause: string, word = clause): string {
  const lines = source.split('\n');
  const line = lines.findIndex((text) => text.startsWith(`  ${clause}`));
  const column = lines[line]?.indexOf(word) ?? -1;
  if (column < 0) throw new Error(`not found: ${word}`);
  return `${line + 1}:${column + 1}`;
}
/** The contract of a text that has no error. */
function contractOf(source: string): ReadingContract {
  const { contract, errors, parser } = lower(source);
  expect({ errors, parser }).toEqual({ errors: [], parser: [] });
  return contract!;
}
/** A text the parser accepts and `lowerReading` refuses with exactly these errors. */
function refused(source: string, ...errors: string[]) {
  expect(lower(source)).toEqual({ contract: null, errors, parser: [] });
}

const CONTRACT = {
  kind: 'single-quantity-v1',
  recordType: 'demo-model/DemoMeasurement@0.1',
  sources: ['s1', 's2'],
  valueSet: 'vs/x@1',
  authorityRule: 'demo-policy/same-source-amend@1',
  admissible: { episode: 'same', encounter: 'same', assertionKinds: ['Measured'] },
  value: 'value',
  held: { unit: { value: 'mg/dL', quoted: true }, step: { value: '0.01', unit: null } },
  use: 'latest',
  location: 'x.ppl:6:1',
};

describe('a correct reading gives a contract', () => {
  it('with every part, and nothing more', () => expect(contractOf(reading())).toEqual(CONTRACT));

  it.each([
    ['unit days step 1 day', { unit: { value: 'days', quoted: false }, step: { value: '1', unit: { value: 'day', quoted: false } } }],
    ['unit weeks step 1 day', { unit: { value: 'weeks', quoted: false }, step: { value: '1', unit: { value: 'day', quoted: false } } }],
    ["unit 'd' step 1 day", { unit: { value: 'd', quoted: true }, step: { value: '1', unit: { value: 'day', quoted: false } } }],
    ["unit 'd' step 1 'wk'", { unit: { value: 'd', quoted: true }, step: { value: '1', unit: { value: 'wk', quoted: true } } }],
    ['unit weeks step 1', { unit: { value: 'weeks', quoted: false }, step: { value: '1', unit: null } }],
    ["unit 'mg/dL' step 0.01 'mg/dL'", { unit: { value: 'mg/dL', quoted: true }, step: { value: '0.01', unit: { value: 'mg/dL', quoted: true } } }],
    // Kept as written: 1.0 is not made 1, and eight decimals is the most there can be.
    ["unit 'Cel' step 1.0", { unit: { value: 'Cel', quoted: true }, step: { value: '1.0', unit: null } }],
    ["unit 'Cel' step 0.00000001", { unit: { value: 'Cel', quoted: true }, step: { value: '0.00000001', unit: null } }],
  ])('%s is kept as written', (unit, held) => expect(contractOf(reading({ unit }))).toEqual({ ...CONTRACT, held }));

  it('value "value" is the same contract as leaving it out', () => expect(contractOf(reading({}, 'value "value"'))).toEqual(CONTRACT));

  it.each(['agreed', 'latest', 'first'])("'use %s' is kept", (use) => expect(contractOf(reading({ use: `use ${use}` }))).toEqual({ ...CONTRACT, use }));

  it('the other rules of admit are kept', () => {
    const admit = "admit episode same, encounter any, kind 'Measured', 'ClinicianDocumented'";
    expect(contractOf(reading({ admit }))).toEqual({ ...CONTRACT, admissible: { episode: 'same', encounter: 'any', assertionKinds: ['Measured', 'ClinicianDocumented'] } });
  });

  it('a rationale changes nothing, and neither does the order of the clauses', () => {
    expect(contractOf(reading({}, "rationale 'why'"))).toEqual(CONTRACT);
    const [head, body] = reading().split('reading "R"\n') as [string, string];
    expect(contractOf(`${head}reading "R"\n${body.trimEnd().split('\n').reverse().join('\n')}\n`)).toEqual(CONTRACT);
  });
});

describe('the step', () => {
  it.each([
    ["unit 'mg/dL' step 0", '0'],
    ["unit 'mg/dL' step 0 'mg'", '0'],
    ["unit 'mg/dL' step 0.00", '0.00'],
    ['unit days step 0 day', '0 day'],
  ])('%s: one SYNTAX_ERROR, at the step', (unit, step) => {
    const source = reading({ unit });
    refused(source, `SYNTAX_ERROR ${at(source, 'unit', step)}`);
  });
  it.each([
    ["unit 'mg/dL' step 0.01 'mg'", "'mg'"],
    ["unit 'mg/dL' step 1 day", 'day'],
    ["unit days step 1 'h'", "'h'"],
    ["unit days step 1 'mg'", "'mg'"],
    ["unit 'd' step 1 'mg/dL'", "'mg/dL'"],
    // Only 'd' and 'wk' are days and weeks as UCUM text. 'day' in quotes is another unit.
    ["unit 'day' step 1 day", ' day'],
    ["unit days step 1 'day'", "'day'"],
  ])('%s: TYPE_MISMATCH, at the unit of the step', (unit, word) => {
    const source = reading({ unit });
    // ' day' is looked up with the space before it, so as not to find the one in quotes.
    const [line, column] = at(source, 'unit', word).split(':').map(Number) as [number, number];
    refused(source, `TYPE_MISMATCH ${line}:${column + (word.startsWith(' ') ? 1 : 0)}`);
  });

  const UNITS = ['days', 'week', "'d'", "'wk'", "'h'", "'mg/dL'", "'day'", 'hours', 'months'];
  const STEPS = ['0', '0.0', '1', '0.5', '0.00000001', '0.000000001', '123456789012345678901'];
  const ALL = UNITS.flatMap((unit) => STEPS.flatMap((step) => [null, ...UNITS].map((of) => `unit ${unit} step ${step}${of === null ? '' : ` ${of}`}`)));
  it('whatever is written, a contract has a unit and a step that the engine takes, and no contract has an error', () => {
    const wrong = ALL.filter((unit) => {
      const { contract, errors, parser } = lower(reading({ unit }));
      if (contract === null) return errors.length + parser.length === 0;
      if (errors.length + parser.length > 0) return true;
      try {
        recordSteps(absent, contract.held);
        stepsOf({ value: '1', unit: contract.held.unit }, contract.held);
        return false;
      } catch {
        return true;
      }
    });
    expect(wrong).toEqual([]);
  });
});

describe('the record type', () => {
  it.each(['demo-model/DemoDate', 'demo-model/DemoAssessment'])('%s holds no number: TYPE_MISMATCH at the type', (type) => {
    const source = reading({ records: TYPE(type), admit: KIND('ClinicianDocumented') });
    refused(source, `TYPE_MISMATCH ${at(source, 'records')}`);
  });
  it.each([
    ['a type of the table that no program can use yet', TYPE('epic/Measurement')],
    ['a type that is not in the table', TYPE('demo-model/Other')],
    ['another version of a type of the table', TYPE('demo-model/DemoMeasurement', '0.2')],
  ])('%s: NOT_AVAILABLE_YET at the type, and nothing else', (_, records) => {
    const source = reading({ records });
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'records')}`);
  });
  it.each(['Measured', 'ClinicianDocumented', 'PatientReport', 'Rumour'])("a type that is not in the table has no kinds to check: kind '%s' adds no error", (kind) => {
    const source = reading({ records: TYPE('demo-model/Other'), admit: KIND(kind) });
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'records')}`);
  });
  it.each(['value "value"', 'value nope'])('a type that is not in the table has no fields to check: %s adds no error', (value) => {
    const source = reading({ records: TYPE('demo-model/Other') }, value);
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'records')}`);
  });
  it.each<[string, Changes, string[]]>([
    ['a kind that epic/Measurement does not allow', { records: TYPE('epic/Measurement'), admit: KIND('PatientReport') }, []],
    ['a field that epic/Measurement does not have', { records: TYPE('epic/Measurement') }, ['value nope']],
    ['epic/BloodPressure, which has two numbers, with no value', { records: TYPE('epic/BloodPressure') }, []],
    ['epic/Allergy, which has no number, and a kind it does not allow', { records: TYPE('epic/Allergy') }, []],
  ])('an Epic type has the one error at the type: %s', (_, changes, extra) => {
    const source = reading(changes, ...extra);
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'records')}`);
  });
  it('an error of another clause is still reported beside it', () => {
    const source = reading({ records: TYPE('demo-model/Other'), unit: "unit 'mg/dL' step 0" });
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'records')}`, `SYNTAX_ERROR ${at(source, 'unit', '0')}`);
  });
});

describe('the field, the kind, the policy and the corrections', () => {
  it.each([
    ['value subject', 'subject', 'TYPE_MISMATCH'],
    ['value "assertionKind"', '"assertionKind"', 'TYPE_MISMATCH'],
    ['value nope', 'nope', 'UNDEFINED_REFERENCE'],
    // A field of another type, and a name that differs only in a capital letter.
    ['value systolic', 'systolic', 'UNDEFINED_REFERENCE'],
    ['value "Value"', '"Value"', 'UNDEFINED_REFERENCE'],
  ])('%s: at the field', (value, word, code) => {
    const source = reading({}, value);
    refused(source, `${code} ${at(source, 'value', word)}`);
  });
  it('the kinds are those of the record type', () => {
    const source = reading({ admit: KIND('PatientReport') });
    refused(source, `TYPE_MISMATCH ${at(source, 'admit', "'PatientReport'")}`);
  });
  it('each kind that the type does not allow has its own error', () => {
    const source = reading({ admit: KIND('Rumour', 'Measured', 'PatientReport') });
    refused(source, `TYPE_MISMATCH ${at(source, 'admit', "'Rumour'")}`, `TYPE_MISMATCH ${at(source, 'admit', "'PatientReport'")}`);
  });
  it.each(['0', '1'])("policy 'explicit-assertion' version '%s' is for evidence: TYPE_MISMATCH at the policy", (version) => {
    const source = reading({ policy: `policy 'explicit-assertion' version '${version}'` });
    refused(source, `TYPE_MISMATCH ${at(source, 'policy')}`);
  });
  it.each(['0', '2', '1.0'])("policy 'single-quantity' version '%s': NOT_AVAILABLE_YET at the policy", (version) => {
    const source = reading({ policy: `policy 'single-quantity' version '${version}'` });
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'policy')}`);
  });
  it.each(['0', '1'])("a policy with a name that is not known, version '%s': NOT_AVAILABLE_YET at the policy, as for evidence", (version) => {
    const source = reading({ policy: `policy 'other' version '${version}'` });
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'policy')}`);
  });
  it('another corrections rule is refused as it is for evidence', () => {
    const source = reading({ corrections: "corrections 'demo-policy/same-source-amend' version '2'" });
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'corrections')}`);
  });
  it.each([
    ['policy', "'single-quantity@1'", "policy 'single-quantity@1' version '1'"],
    ['records', "'demo-model/DemoMeasurement@0.1'", "records 'demo-model/DemoMeasurement@0.1' version '0.1'"],
  ])("an ID of %s that holds '@' beside a version is one SYNTAX_ERROR at the ID, as it is for evidence", (clause, id, text) => {
    const source = reading({ [clause]: text });
    refused(source, `SYNTAX_ERROR ${at(source, clause, id)}`);
  });
});

describe('what has no effect yet is refused, and never ignored', () => {
  const NOT_YET = [
    'advances daily while "Ev"',
    'reaches 10 weeks on target while "Ev"',
    'current within 5 weeks',
    'counts from 5 days after "Ev"',
    'not within 12 weeks after "Ev"',
    "ask clinician 'Q?' answers 'a', 'b'",
    "ask clinician 'Q?' answers 'Affirmed', 'Denied' settles missing",
  ];
  it.each(NOT_YET)('%s', (clause) => {
    const source = reading({}, clause);
    refused(source, `NOT_AVAILABLE_YET ${at(source, clause)}`);
  });
  const ANY = "admit episode any, encounter any, kind 'Measured'";
  it('admit episode any, encounter any: at the word, where evidence has it', () => {
    const source = reading({ admit: ANY });
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'admit', 'any')}`);
  });
  it("'during' with it is refused at each of the two", () => {
    const source = reading({ admit: ANY }, 'during current "P"');
    refused(source, `NOT_AVAILABLE_YET ${at(source, 'admit', 'any')}`, `NOT_AVAILABLE_YET ${at(source, 'during')}`);
  });
  it('several in one reading are each refused, every `not within` too', () => {
    const clauses = ['advances daily while "Ev"', 'current within 5 weeks', 'counts from 5 days after "Ev"', 'not within 12 weeks after "Ev"', 'not within 3 days after "Other"', "ask clinician 'Q?' answers 'a', 'b'"];
    const source = reading({}, ...clauses);
    refused(source, ...clauses.map((clause) => `NOT_AVAILABLE_YET ${at(source, clause)}`));
  });
});

describe('after an error of the parser', () => {
  it.each<[string, string, string]>([
    ['a unit in hours', reading({ unit: 'unit hours step 1' }), 'SYNTAX_ERROR'],
    ['a step in hours', reading({ unit: 'unit days step 1 hour' }), 'SYNTAX_ERROR'],
    ["a step in hours beside 'mg/dL'", reading({ unit: "unit 'mg/dL' step 1 hours" }), 'SYNTAX_ERROR'],
    ['a step with nine decimals', reading({ unit: "unit 'mg/dL' step 0.000000001" }), 'SYNTAX_ERROR'],
    ["'use latest only when'", reading({ use: 'use latest only when established follows indeterminate' }), 'SYNTAX_ERROR'],
    ...Object.keys(CLAUSES).map((clause): [string, string, string] => [`no '${clause}'`, reading({ [clause]: null }), 'MISSING_CLAUSE']),
    ["an 'admit' with no 'episode'", reading({ admit: "admit encounter same, kind 'Measured'" }), 'MISSING_CLAUSE'],
    ["an 'admit' with no 'encounter'", reading({ admit: "admit episode same, kind 'Measured'" }), 'MISSING_CLAUSE'],
    ["an 'admit' with no 'kind'", reading({ admit: 'admit episode same, encounter same' }), 'MISSING_CLAUSE'],
  ])('%s: no contract, and no second error', (_, source, code) => expect(lower(source)).toEqual({ contract: null, errors: [], parser: [code] }));

  it.each(['month', 'months', 'year', 'seconds'])('%s, as the unit and as the step: no contract, and no second error', (word) => {
    for (const unit of [`unit ${word} step 1`, `unit days step 1 ${word}`]) {
      const { contract, errors, parser } = lower(reading({ unit }));
      expect({ contract, errors, reported: parser.length > 0 }).toEqual({ contract: null, errors: [], reported: true });
    }
  });
  it('a reading with no clause at all', () => {
    const { contract, errors, parser } = lower(`${HEADER}reading "R"\n`);
    expect({ contract, errors, reported: parser.length > 0 }).toEqual({ contract: null, errors: [], reported: true });
  });
  it('a missing clause does not hide the error of another', () => {
    const source = reading({ use: null, unit: "unit 'mg/dL' step 0" });
    expect(lower(source)).toEqual({ contract: null, errors: [`SYNTAX_ERROR ${at(source, 'unit', '0')}`], parser: ['MISSING_CLAUSE'] });
  });

  // The two forms that both report.
  it("'during' without 'episode any'", () => {
    const source = reading({}, 'during current "P"');
    expect(lower(source)).toEqual({ contract: null, errors: [`NOT_AVAILABLE_YET ${at(source, 'during')}`], parser: ['SYNTAX_ERROR'] });
  });
  it("'episode any' beside 'encounter same'", () => {
    const source = reading({ admit: "admit episode any, encounter same, kind 'Measured'" });
    expect(lower(source)).toEqual({ contract: null, errors: [`NOT_AVAILABLE_YET ${at(source, 'admit', 'any')}`], parser: ['SYNTAX_ERROR'] });
  });

  // Every other form is reported by the parser alone.
  it.each<[string, string]>([
    ["'admit episode earlier'", reading({ admit: "admit episode earlier, encounter any, kind 'Measured'" })],
    ["'advances daily' without 'while'", reading({}, 'advances daily')],
    ["'reaches' beside 'value'", reading({}, 'value "value"', 'reaches 10 weeks on target while "Ev"')],
    ["a blank unit, ''", reading({ unit: "unit '' step 1" })],
    ["a blank unit, ' '", reading({ unit: "unit ' ' step 1" })],
  ])('%s: no contract, and no second error', (_, source) => expect(lower(source)).toEqual({ contract: null, errors: [], parser: ['SYNTAX_ERROR'] }));
  it("'during earlier': the one error here is that of 'admit episode any', which it goes with", () => {
    const source = reading({ admit: "admit episode any, encounter any, kind 'Measured'" }, 'during earlier "P"');
    expect(lower(source)).toEqual({ contract: null, errors: [`NOT_AVAILABLE_YET ${at(source, 'admit', 'any')}`], parser: ['SYNTAX_ERROR'] });
  });

  // These leave a tree that looks right. What is returned is left open: P6.43 uses no contract from a program with an error.
  it.each<[string, string, string]>([
    ['a clause written twice', reading({}, 'unit weeks step 1'), 'REPEATED_CLAUSE'],
    ['a kind written twice', reading({ admit: KIND('Measured', 'Measured') }), 'SYNTAX_ERROR'],
    ["'established when'", reading({}, "established when assertion = 'Affirmed'"), 'SYNTAX_ERROR'],
  ])('%s: nothing is thrown, and nothing is reported a second time', (_, source, code) => {
    const { errors, parser } = lower(source);
    expect({ errors, parser }).toEqual({ errors: [], parser: [code] });
  });

  it.each(['"Nope"', '"Ev"'])("concept in %s, which `resolveNames` reports: no contract, and no second error", (name) => {
    expect(lower(reading({ concept: `concept in ${name}` }))).toEqual({ contract: null, errors: [], parser: [] });
  });
});

it('the report may be left out', () => {
  const { tree } = parseProgram(reading() + reading({ unit: "unit 'mg/dL' step 0" }).replace(HEADER, '').replace('"R"', '"Wrong"'), 'x.ppl');
  const { names } = resolveNames(tree!);
  const nodes = tree!.statements.filter((s): s is ReadingNode => s.kind === 'reading');
  expect(nodes.map((node) => lowerReading(node, names))).toEqual([CONTRACT, null]);
});

it('a program with a reading, right or wrong, is still refused with one error, at its name', () => {
  for (const source of [reading(), reading({ unit: "unit 'mg/dL' step 0" })]) {
    const { tree } = parseProgram(source, 'x.ppl');
    const { diagnostics } = lowerDeclarations(tree!, resolveNames(tree!).names);
    expect(diagnostics.filter((d) => d.rule === 'R').map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column}`)).toEqual(['NOT_AVAILABLE_YET 6:9']);
  }
});

describe('with the cards that use it (P6.41 and P6.42)', () => {
  /** The steps of a record of 32 'wk', and of the limit `>= 38 weeks` on the reading. As text: Jest's workers cannot pass on a bigint. */
  const both = (unit: string) => {
    const source = `${reading({ unit })}define "L": "R".quantity >= 38 weeks\n`;
    const { held, value } = contractOf(source);
    const fields = { value: present(quantityOf('32', 'wk')) };
    const record = recordSteps(fields[value as 'value'], held);
    const define = parseProgram(source, 'x.ppl').tree!.statements.find((s): s is DefineNode => s.kind === 'define' && s.name.value === 'L')!;
    if (define.condition.kind !== 'limit') throw new Error('the define is a limit');
    const limit = limitInSteps(define.condition, held as HeldIn);
    return [record.state === 'known' ? String(record.steps) : record.reason, 'ends' in limit ? limit.ends.map((end) => `${end.comparison} ${end.steps}`).join() : limit.refused];
  };
  it.each([
    ['unit days step 1 day', '224', '266'], // 32 × 7 and 38 × 7
    ['unit weeks step 1 day', '224', '266'],
    ['unit weeks step 1 week', '32', '38'],
    ['unit weeks step 1', '32', '38'],
    ["unit 'd' step 1 'wk'", '32', '38'],
  ])("%s: 32 'wk' is %s steps, and 38 weeks is %s", (unit, record, limit) => expect(both(unit)).toEqual([record, `>= ${limit}`]));

  it("a reading in 'mg/dL' by 0.01 reads 1.30 as 130 steps, and a limit in weeks does not fit it", () => {
    const { held } = contractOf(reading());
    expect(String(stepsOf({ value: '1.30', unit: { value: 'mg/dL', quoted: true } }, held))).toBe('130'); // 1.30 / 0.01
    expect(both("unit 'mg/dL' step 0.01")).toEqual(['other-unit', 'other-unit']);
  });
});

describe('card P6.127: a wrong field gets one error, which says how to write the right one', () => {
  const REACHES = 'reaches 10 weeks on target while "Ev"';
  const DATE: Changes = { records: TYPE('demo-model/DemoDate'), admit: KIND('ClinicianDocumented') };
  /** What the parser reports, each as `CODE line:column`. */
  const parserAt = (source: string) => parseProgram(source, 'x.ppl').diagnostics.map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column}`);
  /** The messages of `lowerReading`. */
  const messages = (source: string): string[] => {
    const { tree } = parseProgram(source, 'x.ppl');
    const found: string[] = [];
    lowerReading(tree!.statements.find((s): s is ReadingNode => s.kind === 'reading')!, resolveNames(tree!).names, (_code, _span, message) => found.push(message));
    return found;
  };

  describe('a hidden character in the field, written as an escape', () => {
    // The last but one is one character of two units, U+E0001. The last is a hidden character after the right name.
    const HIDDEN = [String.raw`value "val\u200bue"`, String.raw`value "val\tue"`, String.raw`value "val\nue"`, String.raw`value "val\u00a0ue"`, String.raw`value "val\udb40\udc01ue"`, String.raw`value "value\u200b"`];
    it.each(HIDDEN)('%s: the parser reports it, and nothing else does', (value) => {
      expect(lower(reading({}, value))).toEqual({ contract: null, errors: [], parser: ['HIDDEN_CHARACTER'] });
    });
    it.each(HIDDEN)('%s: the error of another clause is still reported', (value) => {
      const source = reading({ admit: KIND('Nope') }, value);
      const { contract, errors } = lower(source);
      expect({ contract, errors }).toEqual({ contract: null, errors: [`TYPE_MISMATCH ${at(source, 'admit', "'Nope'")}`] });
    });
    it('the ordinary space is not hidden, so a name with one is still refused here', () => {
      const source = reading({}, 'value "my value"');
      refused(source, `UNDEFINED_REFERENCE ${at(source, 'value', '"my value"')}`);
    });
  });

  it('a bad escape in the field keeps its second error, because the tree does not show it', () => {
    const source = reading({}, String.raw`value "val\que"`);
    expect(lower(source)).toEqual({ contract: null, errors: [`UNDEFINED_REFERENCE ${at(source, 'value', '"')}`], parser: ['SYNTAX_ERROR'] });
  });

  describe("with 'reaches' nothing is said about a number", () => {
    it.each(['value nope', 'value subject', 'value "value"'])('%s beside it, before or after: the one error is the parser\'s, at value', (value) => {
      for (const extra of [[value, REACHES], [REACHES, value]]) {
        const source = reading({}, ...extra);
        const { contract, errors } = lower(source);
        expect({ contract, errors, parser: parserAt(source) }).toEqual({ contract: null, errors: [], parser: [`SYNTAX_ERROR ${at(source, 'value')}`] });
      }
    });
    it('over a type that holds no number: the one error is at reaches', () => {
      const source = reading(DATE, REACHES);
      refused(source, `NOT_AVAILABLE_YET ${at(source, 'reaches')}`);
    });
    // A 'reaches' that the parser refuses is still one: the author meant a date.
    it.each([
      ["without 'while'", ['reaches 10 weeks on target']],
      ["beside 'value'", [REACHES, 'value nope']],
      ["beside 'advances daily'", [REACHES, 'advances daily while "Ev"']],
    ])('over a type that holds no number, %s: nothing more than the parser says', (_, extra) => {
      expect(lower(reading(DATE, ...extra))).toEqual({ contract: null, errors: [], parser: ['SYNTAX_ERROR'] });
    });
    it('the errors of the other clauses are still reported', () => {
      const source = reading({ ...DATE, admit: KIND('Measured'), unit: 'unit days step 0' }, REACHES);
      refused(source, `TYPE_MISMATCH ${at(source, 'admit', "'Measured'")}`, `SYNTAX_ERROR ${at(source, 'unit', '0')}`, `NOT_AVAILABLE_YET ${at(source, 'reaches')}`);
    });
    it("without it, and with 'advances daily', a type that holds no number is refused at the type", () => {
      const source = reading(DATE);
      refused(source, `TYPE_MISMATCH ${at(source, 'records')}`);
      const daily = reading(DATE, 'advances daily while "Ev"');
      refused(daily, `TYPE_MISMATCH ${at(daily, 'records')}`, `NOT_AVAILABLE_YET ${at(daily, 'advances')}`);
    });
  });

  describe('a message that lists the fields shows each as it must be written', () => {
    it.each(['value nope', 'value subject'])('%s', (value) => {
      const found = messages(reading({}, value));
      expect(found).toHaveLength(1);
      expect(found[0]).toMatch(/ A reading can take "value"\.$/);
    });

    // No type a program can use holds two numbers yet, so this one is made up. Its last field needs an escape.
    describe('of a type with several numbers', () => {
      const pressure = models.recordModel('epic/BloodPressure@0.1')!;
      const several: models.RecordModel = { ...pressure, name: 'demo-model/Several', fields: { ...pressure.fields, 'the "third"': { is: 'quantity' } } };
      beforeEach(() => void jest.spyOn(models, 'recordModel').mockReturnValue(several));
      afterEach(() => jest.restoreAllMocks());

      it.each<[string, string[]]>([
        ['a field it does not have', ['value nope']],
        ['a field that holds no number', ['value status']],
        ['no field', []],
      ])('%s', (_, extra) => {
        const found = messages(reading({ records: TYPE('demo-model/Several') }, ...extra));
        expect(found).toHaveLength(1);
        for (const field of ['"systolic"', '"diastolic"', String.raw`"the \"third\""`]) expect(found[0]).toContain(field);
      });
      it('a hidden character in the field is not a missing field', () => {
        expect(messages(reading({ records: TYPE('demo-model/Several') }, String.raw`value "sys\u200btolic"`))).toEqual([]);
      });
    });
  });

  // Right before this card, and held by no test until now.
  it('kind none is a contract that admits no kind', () => {
    expect(contractOf(reading({ admit: 'admit episode same, encounter same, kind none' }))).toEqual({ ...CONTRACT, admissible: { ...CONTRACT.admissible, assertionKinds: [] } });
  });
  it("a source may hold '@'", () => expect(contractOf(reading({ sources: "sources 's@1'" }))).toEqual({ ...CONTRACT, sources: ['s@1'] }));
});
