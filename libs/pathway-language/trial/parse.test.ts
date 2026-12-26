import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from './parse';
import { RecommendationRequiresContext } from './generated/PplParser';

const spec = readFileSync(join(__dirname, '../examples/spec.ppl'), 'utf8');
const errorsAfter = (added: string) => parse(spec + added, 'test.ppl').errors;
/** Lines of `spec + added` that hold the given text. */
const lineOf = (added: string, text: string) => (spec + added).split('\n').findIndex((l) => l.includes(text)) + 1;

assert.deepEqual(parse(spec, 'spec.ppl').errors, []);

const more = `
undecided "Second-trimester rule": Boolean
  explains 'The source allows it in one line and restricts it in another.'
  cites "UTI 178", "UTI 200"

define "May use in second trimester": undecided "Second-trimester rule"

evidence "Whole rule open": undecided "Alarm evidence rule"

evidence "Version 0, no question"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1'
  concept in "Alarm codes"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'PatientReport'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'

finding "Alarm finding": "In scope" and "Has alarm symptom"
  label 'Alarm symptom recorded'
  heading 'ALARM SYMPTOMS'
  urgency undecided "Alarm urgency"
`;
assert.deepEqual(errorsAfter(more), []);

const exists = '\ndefine "A": exists "B"\n';
assert.deepEqual([...new Set(errorsAfter(exists).map((e) => e.line))], [lineOf(exists, 'define "A"')]);

const three = '\ndefine "E1": exists "B"\ndefine "Good": "B"\ndefine "E2": "B" = "C"\n\ndefine "E3": and "B"\n';
const lines = new Set(errorsAfter(three).map((e) => e.line));
for (const name of ['E1', 'E2', 'E3']) assert.ok(lines.has(lineOf(three, `"${name}"`)), `no error on the line of ${name}`);
assert.ok(!lines.has(lineOf(three, '"Good"')));

// CQL's operator order: not, then and, then or.
const shape = (expression: string) => {
  const { tree, errors } = parse(`ppl 2\nlibrary T\ndefine "X": ${expression}`, 'shape.ppl');
  assert.deepEqual(errors, []);
  return tree.statement(0)!.expressionDefinition()!.expression().constructor.name;
};
assert.equal(shape('not "A" and "B"'), 'AndExpressionContext');
assert.equal(shape('"A" or "B" and "C"'), 'OrExpressionContext');
assert.equal(shape('"A" and "B" or "C"'), 'OrExpressionContext');
assert.equal(shape('not ("A" and "B")'), 'NotExpressionContext');

// Rejected CQL must not slip through as an unquoted name.
for (const bad of ['null', '"A" is null', 'Coalesce("A", true)', 'if "A" then "B" else "C"', '"A" xor "B"', '["Condition"]', '1']) {
  assert.ok(errorsAfter(`\ndefine "X": ${bad}\n`).length > 0, `accepted: ${bad}`);
}

// A whole undecided list and one undecided condition are written differently (R-UND-7).
const listKind = (list: string) => {
  const { tree, errors } = parse(`ppl 2\nlibrary T\nrecommendation "R" requires ${list}`, 'list.ppl');
  assert.deepEqual(errors, []);
  const clause = tree.statement(0)!.recommendationDeclaration()!.recommendationClause(0)!;
  assert.ok(clause instanceof RecommendationRequiresContext);
  return clause.conditionList().constructor.name;
};
assert.equal(listKind('undecided list "X"'), 'UndecidedConditionsContext');
assert.equal(listKind('undecided "X"'), 'SomeConditionsContext');
assert.equal(listKind('none'), 'NoConditionsContext');

// CQL keywords cannot be unquoted names; quoted, they are free (R-LANG-12).
for (const word of ['implies', 'context', 'code', 'where']) {
  const added = (name: string) => `\ndefine ${name}: true\n`;
  assert.ok(errorsAfter(added(word)).length > 0, `accepted as a name: ${word}`);
  assert.deepEqual(errorsAfter(added(`"${word}"`)), []);
}

console.log('parse.test: ok');
