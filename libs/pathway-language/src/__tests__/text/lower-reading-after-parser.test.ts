/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.38, the builder's tests: a fault that the parser reports is not reported again
 * by `lowerReading`, and a fault that it does not report is. The examples of the card are in lower-reading.test.ts.
 */
import { lowerReading } from '../../text/lower-reading';
import { resolveNames } from '../../text/names';
import { parseProgram } from '../../text/parse';
import type { ReadingNode } from '../../text/tree';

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
/** What the parser says, and what `lowerReading` says after it, as codes. The changed or added clauses are on line 6 and after. */
function lower(changes: Partial<typeof CLAUSES>, ...extra: string[]) {
  const source = `ppl 2\nlibrary X version '1'\ndefinitions { codesystem "CS": 'cs'\nvalueset "VS": 'vs/x' version '1' }\nreading "R"\n${[...Object.values({ ...CLAUSES, ...changes }), ...extra].join('\n')}\n`;
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');
  const errors: string[] = [];
  const contract = lowerReading(tree!.statements.find((s): s is ReadingNode => s.kind === 'reading')!, resolveNames(tree!).names, (code) => errors.push(code));
  return { contract, errors, parser: diagnostics.map((d) => d.code as string) };
}

const ANY = { admit: "admit episode any, encounter any, kind 'Measured'" };
describe('the parser alone reports it', () => {
  it.each<[string, Partial<typeof CLAUSES>, string[]]>([
    ['current within 5 months', {}, ['current within 5 months']],
    ['current within 5 minutes', {}, ['current within 5 minutes']],
    ["current within 5 'd'", {}, ["current within 5 'd'"]],
    ['current within 5', {}, ['current within 5']],
    ['counts from 5 years after', {}, ['counts from 5 years after "Ev"']],
    ['not within nine decimals of a week', {}, ['not within 0.000000001 weeks after "Ev"']],
    ["'advances daily' beside 'reaches'", {}, ['advances daily while "Ev"', 'reaches 10 weeks on target while "Ev"']],
    ["'reaches' without 'while'", {}, ['reaches 10 weeks on target']],
    ['reaches 10 months', {}, ['reaches 10 months on target while "Ev"']],
    ['a question with one answer twice', {}, ["ask clinician 'Q?' answers 'a', 'a'"]],
    ['a question with one cause twice', {}, ["ask clinician 'Q?' answers 'a', 'b' settles missing, missing"]],
    ['a blank question', {}, ["ask clinician '' answers 'a', 'b'"]],
    ['a blank policy', { policy: "policy '' version '1'" }, []],
    ['a blank version', { records: "records 'demo-model/DemoMeasurement' version ' '" }, []],
    ['a blank source', { sources: "sources 's1', ''" }, []],
    ['a blank kind', { admit: "admit episode same, encounter same, kind ''" }, []],
    ['a blank unit of the step', { unit: "unit 'mg/dL' step 1 ''" }, []],
    ['a blank field', {}, ['value ""']],
  ])('%s', (_, changes, extra) => {
    const { contract, errors, parser } = lower(changes, ...extra);
    expect({ contract, errors, reported: parser.length > 0 }).toEqual({ contract: null, errors: [], reported: true });
  });
  it.each(['0 days', '1.5 weeks', '5 hours', '5 months'])("'during … through %s after': only 'episode any' is reported here", (through) => {
    const { contract, errors, parser } = lower(ANY, `during current "P" through ${through} after`);
    expect({ contract, errors, reported: parser.length > 0 }).toEqual({ contract: null, errors: ['NOT_AVAILABLE_YET'], reported: true });
  });
});

describe('the parser accepts it, so it is reported here', () => {
  it.each<[string, Partial<typeof CLAUSES>, string[], string[]]>([
    ['current within 5 hours', {}, ['current within 5 hours'], ['NOT_AVAILABLE_YET']],
    ['reaches 10 hours', {}, ['reaches 10 hours on target while "Ev"'], ['NOT_AVAILABLE_YET']],
    ['during with a good length', ANY, ['during current "P" through 2 weeks after'], ['NOT_AVAILABLE_YET', 'NOT_AVAILABLE_YET']],
  ])('%s', (_, changes, extra, errors) => expect(lower(changes, ...extra)).toEqual({ contract: null, errors, parser: [] }));
});

it("a fault of the parser does not hide another clause's error, nor another part of the same 'admit'", () => {
  expect(lower({ admit: "admit episode earlier, encounter any, kind 'Rumour'", unit: "unit 'mg/dL' step 0" }, 'current within 5 months').errors).toEqual(['TYPE_MISMATCH', 'SYNTAX_ERROR']);
});
it('a type that holds no number has the one error, whatever the field', () => {
  expect(lower({ records: "records 'demo-model/DemoDate' version '0.1'", admit: "admit episode same, encounter same, kind 'PatientReport'" }, 'value target')).toEqual({ contract: null, errors: ['TYPE_MISMATCH'], parser: [] });
});
