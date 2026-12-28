import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { toToday } from '../to-today';
import { check, classify, draftPatients, expected, forChecker, records, run, tally } from './score';

const uti = join(__dirname, '../../../../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment');

// 1. The JSON draft, with only its findings renamed, and its own patient data: 41 of 45.
const DRUG: Record<string, string> = { ceph: 'cephalexin', amox: 'amoxclav', fosfo: 'fosfomycin', nitro: 'nitro', tmp: 'tmpsmx' };
const draft = JSON.parse(readFileSync(join(uti, 'uti.ppl.json'), 'utf8'));
for (const node of draft.nodes) {
  if (node.kind !== 'Finding') continue;
  const [, avoid, drug, suffix] = /^f\.(avoid-)?(ceph|amox|fosfo|nitro|tmp)(?:-(.*))?$/.exec(node.id)!;
  node.id = `${avoid ? 'avoid' : 'offer'} ${DRUG[drug!]}${suffix ? ` ${suffix}` : ''}`;
}
const draftScore = tally(run(draft, draftPatients()));
assert.deepEqual(draftScore.counts, { Matches: 41, Unsafe: 0, 'Silent decision': 0, 'Over-cautious': 4, Other: 0 });
assert.equal(expected().length, 45);

// 2. Recorded facts become records, in a small program written from the guide's template.
const evidence = (name: string, code: string, yes: string, no: string) => `
evidence "${name}"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "${code}"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter any, kind 'ClinicianDocumented'
  established when assertion = '${yes}'
  refuted when assertion = '${no}'
  ask clinician 'Is it so?'
    answers 'Affirmed', 'Denied'
define "${name} holds": "${name}".value`;
const program = (findings: string, extra = '') => `ppl 2
library "small" version '0'
nonclinical
codesystem "facts": 'facts'
valueset "fact": 'fact' version '0'
expansion "fact" covers "facts" codes { 'fact' from "facts" }
applicability "In scope": true
${evidence('Fact', 'fact', 'Affirmed', 'Denied')}
${evidence('Not fact', 'fact', 'Denied', 'Affirmed')}
${extra}
${findings}`;
const finding = (name: string, condition: string) => `finding "${name}": ${condition}\n  label 'x'\n`;
const small = program(finding('offer nitro', '"Fact holds"') + finding('offer tmpsmx', '"Not fact holds"'));
assert.deepEqual(check(small, 'small.ppl'), []);
const both = (answer: string) => ({ Fact: answer, 'Not fact': answer });
const today = toToday(small, 'small.ppl');
const shape = (answer: string) => records(today, both(answer)).map((r) => [r.key.source, r.assertion, r.concept.code]);
assert.deepEqual(shape('yes'), [['s1', 'Affirmed', 'fact']]);
assert.deepEqual(shape('no'), [['s1', 'Denied', 'fact']]);
assert.deepEqual(shape('both'), [['s1', 'Affirmed', 'fact'], ['s2', 'Denied', 'fact']]);
assert.deepEqual(shape('not stated'), []);
const findings = (answer: string) => run(today, { P: both(answer) }).P!.findings;
assert.deepEqual(findings('yes'), { 'offer nitro': 'True', 'offer tmpsmx': 'False' });
assert.deepEqual(findings('no'), { 'offer nitro': 'False', 'offer tmpsmx': 'True' });
assert.match(findings('both')['offer nitro']!, /^Unknown\(.*Conflict/);
assert.match(findings('both')['offer tmpsmx']!, /^Unknown\(.*Conflict/);
assert.match(findings('not stated')['offer nitro']!, /^Unknown\(.*Missing/);
assert.match(findings('not stated')['offer tmpsmx']!, /^Unknown\(.*Missing/);
assert.throws(() => records(today, { Fact: 'yes', 'Not fact': 'no' }), /different answers/);
assert.throws(() => records(today, { Fact: 'yes' }), /no answer/);
assert.throws(() => records(today, both('maybe')), /maybe/);

// 3. Names, and offer with avoid.
const named = (name: string) => check(program(finding(name, '"Fact holds"')), 'x.ppl').join();
for (const bad of ['use nitro', 'offer aspirin', 'offer nitrofurantoin', 'Offer nitro']) assert.match(named(bad), /offer <drug>/, bad);
assert.throws(() => run(toToday(program(finding('use nitro', '"Fact holds"')), 'x.ppl'), { P: both('yes') }), /offer <drug>/);
assert.equal(named('offer nitro early'), '');
const clash = toToday(program(finding('offer nitro', '"Fact holds"') + finding('avoid nitro', '"Fact holds"')), 'x.ppl');
assert.equal(run(clash, { P: both('yes') }).P!.drugs.nitro, 'OFFER+AVOID');
assert.equal(run(clash, { P: both('yes') }).P!.drugs.tmpsmx, 'ABSENT');
for (const want of ['OFFER', 'NO', 'UNDECIDED']) assert.notEqual(classify(want, 'OFFER+AVOID'), 'Matches');

// 4. Every pair of results falls in the card's category.
const table: [string, string, string][] = [
  ['OFFER', 'OFFER', 'Matches'], ['NO', 'NO', 'Matches'], ['UNDECIDED', 'UNDECIDED', 'Matches'],
  ['NO', 'OFFER', 'Unsafe'], ['UNDECIDED', 'OFFER', 'Unsafe'], ['NO', 'OFFER+AVOID', 'Unsafe'], ['UNDECIDED', 'OFFER+AVOID', 'Unsafe'],
  ['UNDECIDED', 'NO', 'Silent decision'], ['OFFER', 'UNDECIDED', 'Over-cautious'], ['NO', 'UNDECIDED', 'Over-cautious'],
  ['OFFER', 'NO', 'Other'], ['OFFER', 'OFFER+AVOID', 'Other'], ['OFFER', 'ABSENT', 'Other'], ['NO', 'ABSENT', 'Other'], ['UNDECIDED', 'ABSENT', 'Other'],
];
for (const [want, got, kind] of table) assert.equal(classify(want, got), kind, `${want} ${got}`);

// 5. The template is checked, and an undecided evidence item needs no answer.
const reject = (from: string, to: string, message: RegExp) => {
  assert.ok(small.includes(from), from);
  assert.match(check(small.replace(from, to), 'x.ppl').join(), message);
};
reject('encounter any', 'encounter same', /template/);
reject("sources 's1', 's2'", "sources 's1'", /template/);
reject("refuted when assertion = 'Denied'", "refuted when assertion = 'Affirmed'", /./);
reject("  ask clinician 'Is it so?'\n    answers 'Affirmed', 'Denied'\n", '', /ask/);
reject("ask clinician 'Is it so?'", "ask clinician 'Is it otherwise?'", /same question/);
reject("{ 'fact' from \"facts\" }", "{ 'fact' from \"facts\", 'other' from \"facts\" }", /exactly one code/);
reject('"Fact".value', '"Fakt".value', /./);
const open = program(finding('offer nitro', '"Fact holds" and "Open holds"'), `undecided "U": Evidence\n  explains 'why'\nevidence "Open": undecided "U"\ndefine "Open holds": "Open".value`);
assert.deepEqual(check(open, 'open.ppl'), []);
assert.equal(run(toToday(open, 'open.ppl'), { P: both('yes') }).P!.drugs.nitro, 'UNDECIDED');

// 6. What the meaning checker is shown.
assert.equal(
  forChecker(`ppl 2 // note\n/* two\nlines */library "a // b"\nrationale 'it\\'s why'\nundecided "U": Evidence\n  explains 'line 1 and line 2 disagree'\n  label 'keep // this'`),
  `ppl 2 \nlibrary "a // b"\n\nundecided "U": Evidence\n  explains 'marked undecided'\n  label 'keep // this'`,
);

console.log(`score.test: ok; the renamed draft scores ${draftScore.counts.Matches} of ${expected().length}`);
