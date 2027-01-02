// Regression tests for the PPL CI report checks (M2 repair). Dependency-free: node:test only.
// Run from the repository root: node --test --test-reporter=tap .github/scripts/ppl-ci-helpers.test.cjs
// Inputs are synthetic but follow the genuine Jest 29 and npm audit v2 report shapes; genuine reports are
// checked by the workflow's own package and audit jobs.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const INVENTORY = path.join(__dirname, 'ppl-test-inventory.cjs');
const AUDIT = path.join(__dirname, 'ppl-audit.cjs');

// ---------- test inventory: a package dir with src/__tests__/{a,b}.test.ts and a matching passing report
function pkg() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'ppl-inv-'))); // canonical: the helper resolves its cwd (e.g. macOS /var -> /private/var)
  fs.mkdirSync(path.join(dir, 'src/__tests__'), { recursive: true });
  for (const f of ['a', 'b']) fs.writeFileSync(path.join(dir, `src/__tests__/${f}.test.ts`), '');
  return dir;
}
const passed = (title) => ({ ancestorTitles: [], fullName: title, title, status: 'passed', failureMessages: [], duration: 1 });
function report(dir) {
  const suite = (f, n) => ({ name: path.join(dir, `src/__tests__/${f}.test.ts`), status: 'passed', message: '', assertionResults: Array.from({ length: n }, (_, i) => passed(`${f}${i}`)) });
  return {
    numFailedTestSuites: 0, numFailedTests: 0, numPassedTestSuites: 2, numPassedTests: 3, numPendingTestSuites: 0,
    numPendingTests: 0, numRuntimeErrorTestSuites: 0, numTodoTests: 0, numTotalTestSuites: 2, numTotalTests: 3,
    openHandles: [], snapshot: {}, startTime: 0, success: true, wasInterrupted: false,
    testResults: [suite('a', 2), suite('b', 1)],
  };
}
function inventory(dir, rep, raw) {
  const file = path.join(dir, 'jest.json');
  if (raw !== undefined) fs.writeFileSync(file, raw); else if (rep !== null) fs.writeFileSync(file, JSON.stringify(rep));
  const r = spawnSync(process.execPath, [INVENTORY, file], { cwd: dir, encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}
const rejects = (mutate, pattern) => () => {
  const dir = pkg(); const rep = report(dir); mutate(rep, dir);
  const { code, out } = inventory(dir, rep);
  assert.equal(code, 1, out); assert.match(out, pattern); assert.doesNotMatch(out, /undefined\/undefined/);
};

test('T01 complete passing report is accepted', () => {
  const dir = pkg(); const { code, out } = inventory(dir, report(dir));
  assert.equal(code, 0, out); assert.match(out, /3\/3 passed \(3 assertion results\) in 2\/2 suites/);
});
test('T02 all numeric counters removed (review counterexample 1)', rejects((r) => { for (const k of Object.keys(r)) if (k.startsWith('num')) delete r[k]; for (const t of r.testResults) t.assertionResults = []; }, /numTotalTests is undefined/));
test('T03 zero of one test passed, no assertions (review counterexample 2)', rejects((r) => { Object.assign(r, { numTotalTests: 1, numPassedTests: 0, numTotalTestSuites: 1, numPassedTestSuites: 1 }); for (const t of r.testResults) t.assertionResults = []; }, /numPassedTests 0 ≠ numTotalTests 1/));
test('T04 empty assertionResults on a passed suite', rejects((r) => { r.testResults[1].assertionResults = []; }, /b\.test\.ts: no assertion results/));
test('T05 missing assertionResults', rejects((r) => { delete r.testResults[1].assertionResults; }, /assertionResults missing/));
test('T06 failed assertion despite a successful summary', rejects((r) => { r.testResults[0].assertionResults[1].status = 'failed'; }, /assertion 1 .* status "failed"/));
test('T07 skipped assertion despite a successful summary', rejects((r) => { r.testResults[0].assertionResults[0].status = 'pending'; }, /status "pending"/));
test('T08 incorrect total test count', rejects((r) => { r.numTotalTests = 4; r.numPassedTests = 4; }, /3 assertion results ≠ numTotalTests 4/));
test('T09 incorrect suite count', rejects((r) => { r.numTotalTestSuites = 3; r.numPassedTestSuites = 3; }, /numTotalTestSuites 3 ≠ 2 suite entries/));
test('T10 duplicate suite entry', rejects((r) => { r.testResults.push(structuredClone(r.testResults[1])); r.numTotalTestSuites = 3; r.numPassedTestSuites = 3; r.numTotalTests = 4; r.numPassedTests = 4; }, /duplicate suite entry/));
test('T11 missing expected test file', rejects((r, dir) => { fs.writeFileSync(path.join(dir, 'src/c.test.ts'), ''); }, /test files not executed: src\/c\.test\.ts/));
test('T12 unexpected suite file', rejects((r, dir) => { r.testResults[1].name = path.join(dir, 'other/b.spec.ts'); }, /not src\/\*\*\/\*\.test\.ts files.*\n?|test files not executed/));
for (const [label, value] of [['missing', undefined], ['negative', -1], ['fractional', 1.5], ['string', '0'], ['boolean', false], ['null', null]]) {
  test(`T13 numFailedTests ${label}`, rejects((r) => { if (value === undefined) delete r.numFailedTests; else r.numFailedTests = value; }, /numFailedTests is .*expected a non-negative integer/));
}
test('T13 success not exactly true', rejects((r) => { r.success = 'true'; }, /success is "true"/));
test('T14 empty report file', () => { const dir = pkg(); const { code, out } = inventory(dir, undefined, ''); assert.equal(code, 1); assert.match(out, /not valid JSON/); });
test('T14 invalid JSON', () => { const dir = pkg(); const { code, out } = inventory(dir, undefined, '{"success":'); assert.equal(code, 1); assert.match(out, /not valid JSON/); });
test('T14 missing report file', () => { const dir = pkg(); const { code, out } = inventory(dir, null); assert.equal(code, 1); assert.match(out, /not found/); });
test('T14 report is an array', () => { const dir = pkg(); const { code, out } = inventory(dir, undefined, '[]'); assert.equal(code, 1); assert.match(out, /not a JSON object/); });
test('T14 empty testResults', rejects((r) => { r.testResults = []; }, /testResults is empty/));
test('T15 narrowed discovery (one file not run, counts consistent)', rejects((r) => { r.testResults.pop(); Object.assign(r, { numTotalTestSuites: 1, numPassedTestSuites: 1, numTotalTests: 2, numPassedTests: 2 }); }, /test files not executed: src\/__tests__\/b\.test\.ts/));
test('T15 skipped tests counted', rejects((r) => { r.numPendingTests = 1; }, /numPendingTests is 1, expected 0/));

// ---------- audit classifier: npm replaced by a stub that prints a given report and exits with a given code
const clean = () => ({ auditReportVersion: 2, vulnerabilities: {}, metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 }, dependencies: { prod: 2, dev: 280, optional: 0, peer: 0, peerOptional: 0, total: 281 } } });
const entry = (name, severity) => ({ name, severity, isDirect: true, via: [{ source: 1, name, title: 'synthetic', url: 'https://example.invalid', severity, cwe: [], cvss: { score: 0, vectorString: null }, range: '<=2.1.0' }], effects: [], range: '<=2.1.0', nodes: [`node_modules/${name}`], fixAvailable: false });
const withFinding = (severity) => { const r = clean(); r.vulnerabilities.canonicalize = entry('canonicalize', severity); r.metadata.vulnerabilities[severity] = 1; r.metadata.vulnerabilities.total = 1; return r; };
function audit(stdout, status, { noNpm = false, stderr = '' } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ppl-audit-'));
  const bin = path.join(dir, 'bin'); fs.mkdirSync(bin);
  if (!noNpm) {
    fs.writeFileSync(path.join(dir, 'out.txt'), typeof stdout === 'string' ? stdout : JSON.stringify(stdout));
    fs.writeFileSync(path.join(bin, 'npm'), `#!${process.execPath}\nconst fs=require('fs');process.stdout.write(fs.readFileSync(${JSON.stringify(path.join(dir, 'out.txt'))},'utf8'));process.stderr.write(${JSON.stringify(stderr)});process.exit(${status});\n`, { mode: 0o755 });
  }
  const r = spawnSync(process.execPath, [AUDIT], { cwd: dir, encoding: 'utf8', env: { ...process.env, PATH: bin } });
  return { code: r.status, out: r.stdout + r.stderr };
}
const outcome = (stdout, status, expected, pattern, opts) => () => {
  const { code, out } = audit(stdout, status, opts);
  assert.equal(code, expected, out); if (pattern) assert.match(out, pattern); assert.doesNotMatch(out, /undefined (advisories|vulnerable)|PASS.*undefined/);
};
const mutated = (fn) => { const r = clean(); fn(r); return r; };

test('A01 clean complete report, npm exit 0 -> PASS', outcome(clean(), 0, 0, /PASS: complete audit report/));
test('A02 moderate only, npm exit 0 -> PASS', outcome(withFinding('moderate'), 0, 0, /moderate 1/));
test('A03 high finding, npm exit 1 -> FINDING', outcome(withFinding('high'), 1, 1, /PPL audit finding::1 high or critical/));
test('A04 critical finding, npm exit 1 -> FINDING', outcome(withFinding('critical'), 1, 1, /critical: canonicalize/));
test('A05 metadata-only report (review counterexample) -> NOT COMPLETED', outcome({ metadata: { vulnerabilities: { high: 0, critical: 0 } } }, 0, 2, /auditReportVersion is undefined.*vulnerabilities map is undefined.*metadata\.vulnerabilities\.info is undefined/s));
test('A06 missing vulnerability map', outcome(mutated((r) => { delete r.vulnerabilities; }), 0, 2, /vulnerabilities map is undefined/));
test('A07 missing severity count', outcome(mutated((r) => { delete r.metadata.vulnerabilities.low; }), 0, 2, /metadata\.vulnerabilities\.low is undefined/));
test('A08 incorrect total', outcome(mutated((r) => { r.metadata.vulnerabilities.total = 1; }), 0, 2, /total 1 ≠ sum of severities 0/));
for (const [label, value] of [['negative', -1], ['fractional', 0.5], ['string', '0'], ['boolean', false], ['null', null]]) {
  test(`A09 ${label} count`, outcome(mutated((r) => { r.metadata.vulnerabilities.high = value; }), 0, 2, /metadata\.vulnerabilities\.high is .*expected a non-negative integer/));
}
test('A10 summary zero but map has a high entry', outcome(mutated((r) => { r.vulnerabilities.canonicalize = entry('canonicalize', 'high'); }), 0, 2, /high 0 ≠ 1 map entries with severity high/));
test('A11 summary reports a finding missing from the map', outcome(mutated((r) => { r.metadata.vulnerabilities.high = 1; r.metadata.vulnerabilities.total = 1; }), 1, 2, /high 1 ≠ 0 map entries/));
test('A11 map entry with an invalid severity', outcome(mutated((r) => { r.vulnerabilities.x = { ...entry('x', 'high'), severity: 'severe' }; }), 0, 2, /severity is "severe"/));
test('A12 output is not JSON', outcome('npm WARN something', 0, 2, /without a JSON report/));
test('A12 empty output', outcome('', 1, 2, /without a JSON report/));
test('A12 report is an array', outcome('[]', 0, 2, /not a JSON object/));
test('A13 registry or lockfile error object', outcome({ error: { code: 'ENOLOCK', summary: 'This command requires an existing lockfile.' } }, 1, 2, /ENOLOCK \| This command requires an existing lockfile/));
test('A14 npm cannot start', outcome(null, 0, 2, /could not start npm/, { noNpm: true }));
test('A15 nonzero exit with an apparently clean report', outcome(clean(), 1, 2, /exited 1 although the report has no high or critical advisory/));
test('A15 high finding but npm exit 0 (contradictory)', outcome(withFinding('high'), 0, 2, /npm exited 0 \(expected 1\)/));
