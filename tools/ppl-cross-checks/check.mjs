// Cross-checks of PPL against official CQL (plan card P2.11; R-CQL-4, R-GUARD-2). Nonclinical.
// Run: build the library (`npm run build --prefix libs/pathway-language`), then `npm ci` and `npm run check` here.
// Not a required CI step: it depends on a beta tool. Run it at the end of each phase and whenever the grammar,
// the conditions or the encoder change. A failure is a finding about PPL or its specification: report it, and
// change an assertion only by adding to known-differences.mjs.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { CqlTranslator, LibraryManager, ModelManager, createModelInfoProvider, createUcumService, stringAsSource } from '@cqframework/cql/cql-to-elm';
import cql from 'cql-execution';
import { KNOWN_DIFFERENCES } from './known-differences.mjs';

// This package imports the built library. The library never imports this package.
const require = createRequire(import.meta.url);
const LIB = new URL('../../libs/pathway-language/', import.meta.url);
const { compileText } = require(new URL('dist/index.js', LIB).pathname);
const { evaluateProgram, STRING_REFS } = require(new URL('dist/execute/execute.js', LIB).pathname);
const { parseProgram } = require(new URL('dist/text/parse.js', LIB).pathname);

const systemModel = readFileSync(new URL('system-modelinfo.xml', import.meta.url), 'utf8');
const noUnits = () => {
  throw new Error('units are not used here');
};
/** The official compiler on one library's text. */
function compileCql(text) {
  const models = new ModelManager();
  models.modelInfoLoader.registerModelInfoProvider(createModelInfoProvider((id) => (id === 'System' ? stringAsSource(systemModel) : null)));
  const libraries = new LibraryManager(models, undefined, undefined, createUcumService(noUnits, noUnits, noUnits, noUnits));
  const translator = CqlTranslator.fromText(text, libraries);
  return { errors: translator.errors.asJsReadonlyArrayView().map((e) => e.message), json: () => JSON.parse(translator.toJson()) };
}
const CQL_HEADER = "library Check version '1'\n";

const PPL_HEADER = `ppl 2\nlibrary X version '1'\ndefinitions { codesystem "CS": 'cs'\nvalueset "VS": 'vs/x' version '1'\nexpansion "VS" covers "CS" codes { 'c' from "CS" } }\napplicability "In scope": true\n`;
const pplEvidence = (name) =>
  `evidence "${name}"\n  policy 'explicit-assertion' version '0'\n  records 'demo-model/DemoAssessment' version '0.1'\n  sources 's1'\n  concept in "VS"\n` +
  `  corrections 'demo-policy/same-source-amend' version '1'\n  admit episode same, encounter same, kind 'ClinicianDocumented'\n` +
  `  established when assertion = 'Affirmed'\n  refuted when assertion = 'Denied'\n`;
const pplErrors = (result) => result.diagnostics.filter((d) => d.severity === 'error').map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column} ${d.message}`);

const failures = [];
function check(name, body) {
  try {
    body();
    console.log(`ok    ${name}`);
  } catch (error) {
    failures.push(name);
    console.log(`FAIL  ${name}\n      ${String(error.message).split('\n').slice(0, 12).join('\n      ')}`);
  }
}

// ---- T2: and, or, not over true, false and unknown, nested two deep ---------------------------------------
// The same formula text goes to both. Each fact is evidence; "A" is its value; unknown is evidence with no value.

const FACTS = ['A', 'B', 'C'];
const grow = (smaller) => [...smaller.map((x) => `not (${x})`), ...['and', 'or'].flatMap((word) => smaller.flatMap((x) => smaller.map((y) => `(${x}) ${word} (${y})`)))];
const depth0 = FACTS.map((fact) => `"${fact}"`);
const depth1 = grow(depth0);
const depth2 = grow([...depth0, ...depth1]);
// Written without brackets, so that the two also agree on which word binds tighter.
const bare = ['not "A" and "B"', 'not "A" or "B"', '"A" or "B" and "C"', '"A" and "B" or "C"', '"A" and not "B" or "C"', 'not not "A"', '"A" or "B" or "C"', '"A" and "B" and "C"'];
const formulas = [...new Set([...depth0, ...depth1, ...depth2, ...bare])];
const formulaLines = formulas.map((text, index) => `define "F${index}": ${text}`);
const factLines = FACTS.map((fact) => `define "${fact}": "Fact ${fact}".value`);

const cqlFormulas = compileCql(`${CQL_HEADER}${FACTS.map((fact) => `parameter "Fact ${fact}" Tuple{value Boolean}`).join('\n')}\n${[...factLines, ...formulaLines].join('\n')}`);
const pplFormulas = compileText(`${PPL_HEADER}${FACTS.map((fact) => pplEvidence(`Fact ${fact}`)).join('')}${[...factLines, ...formulaLines].join('\n')}\n`, 'formulas.ppl');
assert.deepEqual(cqlFormulas.errors, []);
assert.deepEqual(pplErrors(pplFormulas), []);
const cqlLibrary = new cql.Library(cqlFormulas.json());

const VALUES = { T: true, F: false, U: null };
const PPL_WORD = { True: 'T', False: 'F', Unknown: 'U' };
let compared = 0;
const disagreements = [];
const sample = {};
for (const a of 'TFU') for (const b of 'TFU') for (const c of 'TFU') {
  const answers = { A: a, B: b, C: c };
  const parameters = Object.fromEntries(FACTS.map((fact) => [`Fact ${fact}`, { value: VALUES[answers[fact]] }]));
  const official = (await new cql.Executor(cqlLibrary, undefined, parameters).exec(new cql.PatientSource([]))).unfilteredResults;
  const evidence = new Map(
    FACTS.map((fact) => [
      `Fact ${fact}`,
      answers[fact] === 'U' ? { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] } : { status: 'Known', value: answers[fact] === 'T', supportingEvidenceIds: [`s1/Fact${fact}@1`] },
    ]),
  );
  const ours = evaluateProgram(pplFormulas.package, evidence, STRING_REFS, 'supplied').outputs;
  formulas.forEach((text, index) => {
    const theirs = official[`F${index}`];
    assert.ok([true, false, null].includes(theirs), `official CQL gave no result for ${text}`);
    const mine = PPL_WORD[ours[`F${index}`].decision.value];
    assert.ok(mine !== undefined, `PPL gave no result for ${text}`);
    compared += 1;
    if (mine !== (theirs === null ? 'U' : theirs ? 'T' : 'F')) disagreements.push(`${text} with A=${a} B=${b} C=${c}: PPL ${mine}, official CQL ${theirs}`);
    if (bare.includes(text)) sample[`${text} ${a}${b}${c}`] = mine;
  });
}
check(`T2: ${formulas.length} formulas nested two deep give the same result in PPL and official CQL for all 27 answers (${compared} results)`, () => {
  assert.equal(formulas.length, 3 + 1176 + bare.length); // The 21 of depth one are among the 1176.
  assert.equal(compared, formulas.length * 27);
  assert.deepEqual(disagreements.slice(0, 10), []);
});
check('T2 can fail: the results are not all one value, and unknown behaves as the specification says', () => {
  assert.equal(sample['not "A" and "B" UTT'], 'U');
  assert.equal(sample['not "A" and "B" UFT'], 'F'); // The first fact is unknown, the second false: false.
  assert.equal(sample['"A" or "B" and "C" TUU'], 'T');
  assert.equal(sample['"A" or "B" and "C" FTU'], 'U');
  assert.equal(sample['"A" and "B" or "C" FUT'], 'T');
  assert.equal(sample['not not "A" FTT'], 'F');
});

// ---- Every condition in the converted programs that has no `undecided` compiles in official CQL ----------

const programs = ['try/programs', 'try/gerd', 'src/__tests__/programs'].flatMap((folder) =>
  readdirSync(new URL(`${folder}/`, LIB)).filter((file) => file.endsWith('.ppl')).sort().map((file) => `${folder}/${file}`),
);
let conditions = 0;
let skipped = 0;
let read = 0;
/** Not a whole program: the parser's sample of routes, whose conditions name things it does not define. */
const notPrograms = [];
for (const path of programs) {
  const source = readFileSync(new URL(path, LIB), 'utf8');
  if (path === 'src/__tests__/programs/routes.ppl') {
    notPrograms.push(path);
    continue;
  }
  read += 1;
  const { tree, diagnostics } = parseProgram(source, path);
  assert.deepEqual(diagnostics.filter((d) => d.severity === 'error'), [], path);
  const lines = source.split('\n');
  /** The text a span covers. Lines and columns count from 1; the end is the place after the last character. */
  const textOf = (span) => {
    assert.equal(span.start.line, span.end.line, `${path}: a condition or name on more than one line`);
    return lines[span.start.line - 1].slice(span.start.column - 1, span.end.column - 1);
  };
  const parameters = [];
  const defines = [];
  const add = (nameText, condition) => {
    const text = textOf(condition.span);
    if (/\bundecided\b/.test(text)) {
      skipped += 1;
      parameters.push(`parameter ${nameText} Boolean`);
    } else {
      conditions += 1;
      defines.push(`define ${nameText}: ${text}`);
    }
  };
  const list = (name, word, clause) => (clause?.kind === 'conditions' ? clause.conditions : []).forEach((condition, n) => add(`"${name} ${word} ${n + 1}"`, condition));
  /** A root, a step, an option, a choice or a group: its `when` and each `stop when`, then what is inside it. */
  const node = (n) => {
    const name = `${path} ${n.name.value}`.replace(/["\\]/g, '');
    if (n.when) add(`"${name} when"`, n.when);
    (n.stops ?? []).forEach((stop, i) => add(`"${name} stop ${i + 1}"`, stop.condition));
    n.children.forEach(node);
  };
  for (const statement of tree.statements) {
    if (statement.kind === 'evidence') parameters.push(`parameter ${textOf(statement.name.span)} Tuple{value Boolean}`);
    else if (statement.kind === 'define' || statement.kind === 'applicability' || statement.kind === 'finding') add(textOf(statement.name.span), statement.condition);
    else if (statement.kind === 'recommendation') {
      const name = `${path} ${statement.name.value}`.replace(/["\\]/g, '');
      if (statement.indicated?.kind === 'when') add(`"${name} indicated"`, statement.indicated.condition);
      list(name, 'requires', statement.requires);
      list(name, 'excluded', statement.excluded);
    } else if (statement.kind === 'root' || statement.kind === 'group') node(statement);
  }
  // The self-check of `textOf`: each define, put back together, is a line of the program.
  for (const line of defines.filter((d) => !d.includes(path))) assert.ok(lines.some((l) => l === line.replace(/^define ("(?:[^"\\]|\\.)*"): /, (_, n) => `${tree.statements.find((s) => (s.kind === 'define' || s.kind === 'applicability' || s.kind === 'finding') && textOf(s.name.span) === n).kind} ${n}: `)), `${path}: not a line of the program: ${line}`);
  check(`official CQL compiles every decided condition of ${path} (${defines.length})`, () => {
    assert.deepEqual(compileCql(`${CQL_HEADER}${[...parameters, ...defines].join('\n')}`).errors, []);
  });
}
check(`the converted programs were read: ${read} programs, ${conditions} conditions compiled, ${skipped} left out as undecided; not whole programs: ${notPrograms.join(', ') || 'none'}`, () => {
  assert.ok(read >= 16, 'fewer than the 16 converted programs');
  assert.deepEqual(notPrograms, ['src/__tests__/programs/routes.ppl']);
  assert.ok(conditions > 100);
});

// ---- The known differences: official CQL accepts, PPL refuses ------------------------------------------------

for (const difference of KNOWN_DIFFERENCES) {
  check(`known difference ${difference.id}: official CQL accepts it and PPL gives ${difference.code}`, () => {
    assert.deepEqual(compileCql(`${CQL_HEADER}${difference.cql}`).errors, [], 'official CQL now gives an error');
    const errors = pplErrors(compileText(`${PPL_HEADER}${difference.ppl.replace('FACT\n', pplEvidence('Fact'))}`, 'difference.ppl'));
    assert.ok(errors.length > 0 && errors.every((e) => e.startsWith(`${difference.code} `)), `PPL gives: ${JSON.stringify(errors)}`);
  });
}
// Each PPL text above is refused for the difference alone: the same text without it compiles.
check('the PPL texts of the known differences compile once the difference is taken out', () => {
  assert.deepEqual(pplErrors(compileText(`${PPL_HEADER}${pplEvidence('Fact')}define "X": "Fact".value\n`, 'x.ppl')), []);
  assert.deepEqual(pplErrors(compileText(`${PPL_HEADER}define "X": true\n  rationale 'q'\n`, 'x.ppl')), []);
});

// ---- Where the two agree, on a point the trial left open (PSC D5) ---------------------------------------

check(`'"A" or after1' is refused by both: 'or after' is one word in CQL`, () => {
  assert.deepEqual(compileCql(`${CQL_HEADER}parameter "A" Boolean\ndefine after1: true\ndefine "X": "A" or after1`).errors, ['Syntax error at or after']);
  const errors = pplErrors(compileText(`${PPL_HEADER}define "A": true\ndefine "X": "A" or after1\n`, 'x.ppl'));
  assert.equal(errors.length, 1);
  assert.match(errors[0], /^SYNTAX_ERROR .*'or after' is read as one word/);
});
check(`'"A" or "after1"' is accepted by both`, () => {
  assert.deepEqual(compileCql(`${CQL_HEADER}parameter "A" Boolean\ndefine "after1": true\ndefine "X": "A" or "after1"`).errors, []);
  assert.deepEqual(pplErrors(compileText(`${PPL_HEADER}define "A": true\ndefine "after1": true\ndefine "X": "A" or "after1"\n`, 'x.ppl')), []);
});

console.log(failures.length === 0 ? 'all passed' : `${failures.length} failed`);
process.exitCode = failures.length === 0 ? 0 : 1;
