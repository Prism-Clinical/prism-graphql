// Trial P0.5: does the CQL that PPL adopts mean the same to the official CQL compiler and engine?
// Throwaway; nonclinical. A failure here is a finding about the spec: do not adjust the assertion.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  CqlTranslator, LibraryManager, ModelManager, createModelInfoProvider, createUcumService, stringAsSource,
} from '@cqframework/cql/cql-to-elm';
import cql from 'cql-execution';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
const systemModel = read('system-modelinfo.xml');
const spec = read('../examples/spec.ppl');

const noUnits = () => { throw new Error('units are not used here'); };

function compile(lines) {
  const models = new ModelManager();
  models.modelInfoLoader.registerModelInfoProvider(
    createModelInfoProvider((id) => (id === 'System' ? stringAsSource(systemModel) : null)));
  const libraries = new LibraryManager(
    models, undefined, undefined, createUcumService(noUnits, noUnits, noUnits, noUnits));
  const translator = CqlTranslator.fromText(lines.join('\n'), libraries);
  return { errors: translator.errors.asJsReadonlyArrayView().map((e) => e.message), json: () => translator.toJson() };
}

const parameter = (name) => `parameter "${name}" Tuple{value Boolean}`;
const HEADER = "library Check version '1'";

const failures = [];
function check(name, body) {
  try {
    body();
    console.log(`ok    ${name}`);
  } catch (error) {
    failures.push(name);
    console.log(`FAIL  ${name}\n      ${error.message.split('\n').join('\n      ')}`);
  }
}

// ---- The spec example ----------------------------------------------------------------------

const specDefines = spec.match(/^define .+$/gm);
const specEvidence = [...spec.matchAll(/^evidence "(.+)"$/gm)].map((m) => m[1]);
assert.equal(specDefines.length, 2);
assert.equal(specEvidence.length, 2);
const specHeader = [HEADER, ...specEvidence.map(parameter)];

for (const define of specDefines) {
  check(`compiles: ${define}`, () => assert.deepEqual(compile([...specHeader, define]).errors, []));
}

// Official CQL accepts evidence named without `.value`: the define is then a tuple, not a Boolean.
// The owner decided on 2026-12-27 that PPL refuses it with TYPE_MISMATCH (spec R-CQL-3), as today's
// compiler does. This check records the known difference; it fails if official CQL starts to refuse it.
check('official CQL accepts, PPL refuses by its own rule: define "X": "Reported GERD"', () => assert.deepEqual(
  compile([...specHeader, 'define "X": "Reported GERD"']).errors, []));

for (const define of [
  'define "X": not "Reported GERD"',
  'define "X": "Reported GERD" and "Alarm symptom".value',
  'define "X": "Reported GERD" or "Alarm symptom".value',
]) {
  check(`gives an error: ${define}`, () => assert.notDeepEqual(
    compile([...specHeader, define]).errors, [], 'the official compiler accepts it with no error'));
}

// ---- True, false and unknown ---------------------------------------------------------------

const [T, F, U] = [true, false, null];
const A = '"A".value', B = '"B".value', C = '"C".value';
const formulas = {
  and: `${A} and ${B}`,
  or: `${A} or ${B}`,
  not: `not ${A}`,
  'not A and B': `not ${A} and ${B}`,
  '(not A) and B': `(not ${A}) and ${B}`,
  'not (A and B)': `not (${A} and ${B})`,
  'A or B and C': `${A} or ${B} and ${C}`,
  'A or (B and C)': `${A} or (${B} and ${C})`,
  '(A or B) and C': `(${A} or ${B}) and ${C}`,
};
const compiled = compile([
  HEADER, ...['A', 'B', 'C'].map(parameter),
  ...Object.entries(formulas).map(([name, text]) => `define "${name}": ${text}`),
]);
assert.deepEqual(compiled.errors, []);
const library = new cql.Library(JSON.parse(compiled.json()));

/** Every formula's value for one choice of A, B and C. */
async function evaluate(a, b, c) {
  const values = { A: { value: a }, B: { value: b }, C: { value: c } };
  const executor = new cql.Executor(library, undefined, values);
  const results = (await executor.exec(new cql.PatientSource([]))).unfilteredResults;
  for (const name of Object.keys(formulas)) assert.ok([T, F, U].includes(results[name]), `${name} has no result`);
  return results;
}

const all27 = new Map();
for (const a of [T, F, U]) for (const b of [T, F, U]) for (const c of [T, F, U]) {
  all27.set(`${a} ${b} ${c}`, await evaluate(a, b, c));
}
assert.equal(all27.size, 27);
const run = (a, b, c) => all27.get(`${a} ${b} ${c}`);

const letter = (v) => (v === null ? 'U' : v ? 'T' : 'F');
const table = {
  and: [[T, T, T], [T, F, F], [F, F, F], [T, U, U], [F, U, F], [U, U, U]],
  or: [[T, T, T], [T, F, T], [F, F, F], [T, U, T], [F, U, U], [U, U, U]],
};
for (const [operator, rows] of Object.entries(table)) {
  for (const [a, b, expected] of rows) {
    check(`${letter(a)} ${operator} ${letter(b)} = ${letter(expected)}, in both orders`, () => {
      assert.equal(run(a, b, U)[operator], expected);
      assert.equal(run(b, a, U)[operator], expected);
    });
  }
}
for (const [a, expected] of [[T, F], [F, T], [U, U]]) {
  check(`not ${letter(a)} = ${letter(expected)}`, () => assert.equal(run(a, U, U).not, expected));
}

for (const [plain, same, other] of [
  ['not A and B', '(not A) and B', 'not (A and B)'],
  ['A or B and C', 'A or (B and C)', '(A or B) and C'],
]) {
  check(`${plain} equals ${same} for all 27 combinations`, () => {
    for (const r of all27.values()) assert.equal(r[plain], r[same]);
    // The other grouping must differ somewhere, or the comparison above would prove nothing.
    assert.ok([...all27.values()].some((r) => r[plain] !== r[other]));
  });
}

console.log(failures.length === 0 ? 'all passed' : `${failures.length} failed`);
process.exitCode = failures.length === 0 ? 0 : 1;
