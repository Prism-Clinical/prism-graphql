#!/usr/bin/env node
// PPL CI: production dependency audit with three distinct outcomes.
// Usage (from libs/pathway-language): node ../../.github/scripts/ppl-audit.cjs
// Runs the agreed command `npm audit --omit=dev --audit-level=high` with --json and classifies:
//   exit 0  PASS          complete report, no high or critical advisory, npm exited 0
//   exit 1  FINDING       complete report with >= 1 high or critical advisory, npm exited 1
//   exit 2  NOT COMPLETED npm could not start; npm/registry/lockfile error; missing, malformed, incomplete or
//                         contradictory report; or an npm exit status inconsistent with the report
// Accepted format (npm 10/11 audit report v2, verified on genuine reports): auditReportVersion 2;
// `vulnerabilities` maps package name -> { name, severity, ... }; metadata.vulnerabilities has
// info/low/moderate/high/critical/total as non-negative integers, total = sum of the five, and each severity
// count equals the number of map entries with that severity.
// Never runs `npm audit fix` and never changes dependencies.
'use strict';
const { spawnSync } = require('node:child_process');

const SEVERITIES = ['info', 'low', 'moderate', 'high', 'critical'];
const run = spawnSync('npm', ['audit', '--omit=dev', '--audit-level=high', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const notCompleted = (why) => {
  console.error(`::error title=PPL audit did not complete::${why}`);
  if (run.stderr) console.error(run.stderr.trim());
  process.exit(2);
};
if (run.error) notCompleted(`could not start npm: ${run.error.message}`);
let report;
try { report = JSON.parse(run.stdout); } catch { notCompleted(`npm audit exited ${run.status} without a JSON report`); }
if (!report || typeof report !== 'object' || Array.isArray(report)) notCompleted(`npm audit exited ${run.status}; report is not a JSON object`);
const npmError = ((run.stderr ?? '').match(/^npm error (?!A complete log).*$/m) ?? [''])[0];
if (report.error) notCompleted(`npm audit exited ${run.status}: ${[report.error.code, report.error.summary, npmError].filter(Boolean).join(' | ')}`);

const problems = [];
const isCount = (v) => Number.isSafeInteger(v) && v >= 0;
if (report.auditReportVersion !== 2) problems.push(`auditReportVersion is ${JSON.stringify(report.auditReportVersion)}, expected 2`);
const map = report.vulnerabilities;
const mapOk = map && typeof map === 'object' && !Array.isArray(map);
if (!mapOk) problems.push(`vulnerabilities map is ${JSON.stringify(map)}, expected an object`);
const v = report.metadata && report.metadata.vulnerabilities;
const vOk = v && typeof v === 'object' && !Array.isArray(v);
if (!vOk) problems.push('metadata.vulnerabilities summary missing');
else for (const k of [...SEVERITIES, 'total']) if (!isCount(v[k])) problems.push(`metadata.vulnerabilities.${k} is ${JSON.stringify(v[k])}, expected a non-negative integer`);
const countsOk = vOk && [...SEVERITIES, 'total'].every((k) => isCount(v[k]));
if (countsOk) {
  const sum = SEVERITIES.reduce((s, k) => s + v[k], 0);
  if (v.total !== sum) problems.push(`metadata.vulnerabilities.total ${v.total} ≠ sum of severities ${sum}`);
}
const fromMap = Object.fromEntries(SEVERITIES.map((k) => [k, 0]));
if (mapOk) for (const [name, x] of Object.entries(map)) {
  if (!x || typeof x !== 'object' || x.name !== name) problems.push(`vulnerabilities["${name}"] is not an entry named "${name}"`);
  else if (!SEVERITIES.includes(x.severity)) problems.push(`vulnerabilities["${name}"].severity is ${JSON.stringify(x.severity)}`);
  else fromMap[x.severity]++;
}
if (mapOk && countsOk) for (const k of SEVERITIES) if (fromMap[k] !== v[k]) problems.push(`metadata.vulnerabilities.${k} ${v[k]} ≠ ${fromMap[k]} map entries with severity ${k}`);
if (problems.length) notCompleted(`npm audit exited ${run.status}; incomplete or inconsistent report: ${problems.join('; ')}`);

const serious = v.high + v.critical;
console.log(`npm audit --omit=dev: ${v.total} vulnerable packages (critical ${v.critical}, high ${v.high}, moderate ${v.moderate}, low ${v.low}, info ${v.info})`);
if (serious > 0) {
  if (run.status !== 1) notCompleted(`report lists ${serious} high or critical advisories but npm exited ${run.status} (expected 1)`);
  for (const [name, x] of Object.entries(map)) if (x.severity === 'high' || x.severity === 'critical') console.error(`  ${x.severity}: ${name} ${x.range ?? ''}`);
  console.error(`::error title=PPL audit finding::${serious} high or critical production advisories (reproduce: cd libs/pathway-language && npm audit --omit=dev --audit-level=high)`);
  process.exit(1);
}
if (run.status !== 0) notCompleted(`npm audit exited ${run.status} although the report has no high or critical advisory`);
console.log('PASS: complete audit report; no high or critical production advisories');
