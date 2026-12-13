#!/usr/bin/env node
// PPL CI: reject an empty, partial or skipped Jest run without hard-coding test counts.
// Usage (from libs/pathway-language, after `npm test -- --ci --json --outputFile=<file>`):
//   node ../../.github/scripts/ppl-test-inventory.cjs <jest-json>
// Fails unless: Jest reports success; at least one test ran; no failed, pending (skip/only) or todo tests;
// no suite failed to run; and the executed suites are exactly the `*.test.ts` files under src/ (the repository
// convention, deliberately independent of the jest config, so narrowing roots/testRegex cannot silently drop files).
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const file = process.argv[2];
const fail = (m) => { console.error(`::error title=PPL test inventory::${m}`); process.exit(1); };
if (!file || !fs.existsSync(file)) fail(`Jest JSON results not found at ${file} (did the test step run?)`);
const r = JSON.parse(fs.readFileSync(file, 'utf8'));
if (!fs.existsSync('src')) fail('run from libs/pathway-language (src/ not found)');
const onDisk = [];
const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.test.ts')) onDisk.push(path.resolve(p)); } };
walk('src');
const ran = r.testResults.map((t) => path.resolve(t.name));
const missing = onDisk.filter((f) => !ran.includes(f));
const extra = ran.filter((f) => !onDisk.includes(f));

const problems = [];
if (r.success !== true) problems.push('Jest did not report success');
if (r.numTotalTests < 1) problems.push('no tests ran');
if (r.numFailedTests) problems.push(`${r.numFailedTests} failed tests`);
if (r.numPendingTests) problems.push(`${r.numPendingTests} skipped tests (.skip/.only/xit)`);
if (r.numTodoTests) problems.push(`${r.numTodoTests} todo tests`);
if (r.numRuntimeErrorTestSuites) problems.push(`${r.numRuntimeErrorTestSuites} suites failed to run`);
if (onDisk.length === 0) problems.push('no test files found on disk');
if (missing.length) problems.push(`test files not executed: ${missing.map((f) => path.relative('.', f)).join(', ')}`);
if (extra.length) problems.push(`executed suites that are not src/**/*.test.ts files: ${extra.join(', ')}`);
for (const t of r.testResults) if (t.status !== 'passed') problems.push(`suite ${path.relative('.', t.name)} status ${t.status}`);

console.log(`PPL tests: ${r.numPassedTests}/${r.numTotalTests} passed in ${r.numPassedTestSuites}/${r.numTotalTestSuites} suites; ${onDisk.length} test files on disk`);
if (problems.length) fail(problems.join('; '));
