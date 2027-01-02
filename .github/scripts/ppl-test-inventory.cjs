#!/usr/bin/env node
// PPL CI: accept a Jest run only if its JSON report proves a complete, successful, unskipped run of every
// test file. No historical counts are hard-coded.
// Usage (from libs/pathway-language, after `npm test -- --ci --json --outputFile=<file>`):
//   node ../../.github/scripts/ppl-test-inventory.cjs <jest-json>
// Rules (Jest 29 report format; M2 repair):
//  - report: a JSON object; success === true; wasInterrupted !== true; testResults a non-empty array.
//  - counters: the ten num* fields below are present non-negative safe integers; totals >= 1;
//    passed === total for tests and suites; every failed/pending/todo/runtime-error counter is 0;
//    numTotalTestSuites === testResults.length.
//  - suites: each has a non-empty string path, status "passed", a non-empty assertionResults array, no duplicate
//    path; every assertion is an object with status "passed"; the assertion total equals numTotalTests and
//    numPassedTests.
//  - inventory: the suites are exactly the src/**/*.test.ts files on disk (the repository convention,
//    deliberately independent of the jest config, so narrowing roots/testRegex cannot silently drop files).
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const COUNTERS = ['numTotalTests', 'numPassedTests', 'numFailedTests', 'numPendingTests', 'numTodoTests',
  'numTotalTestSuites', 'numPassedTestSuites', 'numFailedTestSuites', 'numPendingTestSuites', 'numRuntimeErrorTestSuites'];
const ZERO = ['numFailedTests', 'numPendingTests', 'numTodoTests', 'numFailedTestSuites', 'numPendingTestSuites', 'numRuntimeErrorTestSuites'];

const fail = (problems) => {
  for (const p of problems) console.error(`  - ${p}`);
  console.error(`::error title=PPL test inventory::${problems.length} problem(s) in the Jest report; first: ${problems[0]}`);
  process.exit(1);
};
const file = process.argv[2];
if (!file || !fs.existsSync(file)) fail([`Jest JSON report not found at ${file} (did the test step run?)`]);
let r;
try { r = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { fail([`Jest report is not valid JSON: ${e.message}`]); }
if (!r || typeof r !== 'object' || Array.isArray(r)) fail(['Jest report is not a JSON object']);
if (!fs.existsSync('src')) fail(['run from libs/pathway-language (src/ not found)']);

const problems = [];
const isCount = (v) => Number.isSafeInteger(v) && v >= 0;
if (r.success !== true) problems.push(`success is ${JSON.stringify(r.success)}, expected true`);
if (r.wasInterrupted === true) problems.push('wasInterrupted is true');
for (const k of COUNTERS) if (!isCount(r[k])) problems.push(`${k} is ${JSON.stringify(r[k])}, expected a non-negative integer`);
const suites = Array.isArray(r.testResults) ? r.testResults : null;
if (!suites) problems.push(`testResults is ${JSON.stringify(r.testResults)}, expected an array`);
else if (suites.length === 0) problems.push('testResults is empty');

const countsOk = COUNTERS.every((k) => isCount(r[k]));
if (countsOk) {
  if (r.numTotalTests < 1) problems.push('numTotalTests is 0: no tests ran');
  if (r.numTotalTestSuites < 1) problems.push('numTotalTestSuites is 0: no suites ran');
  if (r.numPassedTests !== r.numTotalTests) problems.push(`numPassedTests ${r.numPassedTests} ≠ numTotalTests ${r.numTotalTests}`);
  if (r.numPassedTestSuites !== r.numTotalTestSuites) problems.push(`numPassedTestSuites ${r.numPassedTestSuites} ≠ numTotalTestSuites ${r.numTotalTestSuites}`);
  for (const k of ZERO) if (r[k] !== 0) problems.push(`${k} is ${r[k]}, expected 0`);
  if (suites && r.numTotalTestSuites !== suites.length) problems.push(`numTotalTestSuites ${r.numTotalTestSuites} ≠ ${suites.length} suite entries`);
}

const ran = [];
let assertions = 0;
for (const [i, t] of (suites ?? []).entries()) {
  const where = t && typeof t.name === 'string' && t.name ? path.relative('.', t.name) : `testResults[${i}]`;
  if (!t || typeof t !== 'object') { problems.push(`${where}: not an object`); continue; }
  if (typeof t.name !== 'string' || !t.name) problems.push(`${where}: missing suite path`);
  else {
    const abs = path.resolve(t.name);
    if (ran.includes(abs)) problems.push(`${where}: duplicate suite entry`);
    ran.push(abs);
  }
  if (t.status !== 'passed') problems.push(`${where}: status ${JSON.stringify(t.status)}, expected "passed"`);
  if (!Array.isArray(t.assertionResults)) { problems.push(`${where}: assertionResults missing`); continue; }
  if (t.assertionResults.length === 0) problems.push(`${where}: no assertion results`);
  assertions += t.assertionResults.length;
  t.assertionResults.forEach((a, j) => {
    const status = a && typeof a === 'object' ? a.status : undefined;
    if (status !== 'passed') problems.push(`${where}: assertion ${j} (${JSON.stringify(a && a.title)}) status ${JSON.stringify(status)}, expected "passed"`);
  });
}
if (countsOk && suites) {
  if (assertions !== r.numTotalTests) problems.push(`${assertions} assertion results ≠ numTotalTests ${r.numTotalTests}`);
  if (assertions !== r.numPassedTests) problems.push(`${assertions} assertion results ≠ numPassedTests ${r.numPassedTests}`);
}

const onDisk = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.test.ts')) onDisk.push(path.resolve(p)); } };
walk('src');
if (onDisk.length === 0) problems.push('no src/**/*.test.ts files found on disk');
const missing = onDisk.filter((f) => !ran.includes(f));
const extra = [...new Set(ran)].filter((f) => !onDisk.includes(f));
if (missing.length) problems.push(`test files not executed: ${missing.map((f) => path.relative('.', f)).join(', ')}`);
if (extra.length) problems.push(`executed suites that are not src/**/*.test.ts files: ${extra.join(', ')}`);

if (problems.length) fail(problems);
console.log(`PPL tests: ${r.numPassedTests}/${r.numTotalTests} passed (${assertions} assertion results) in ${r.numPassedTestSuites}/${r.numTotalTestSuites} suites; ${onDisk.length} test files on disk, all executed`);
