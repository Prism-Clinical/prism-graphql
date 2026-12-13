#!/usr/bin/env node
// PPL CI: production dependency audit with three distinct outcomes.
// Usage (from libs/pathway-language): node ../../.github/scripts/ppl-audit.cjs
// Runs the agreed command `npm audit --omit=dev --audit-level=high` with --json and classifies:
//   exit 0  PASS          audit completed; no high or critical production advisories
//   exit 1  FINDING       audit completed; >= 1 high or critical production advisory
//   exit 2  NOT COMPLETED npm/registry/lockfile error, or output that is not a completed audit report
// Never runs `npm audit fix` and never changes dependencies.
'use strict';
const { spawnSync } = require('node:child_process');

const run = spawnSync('npm', ['audit', '--omit=dev', '--audit-level=high', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const notCompleted = (why) => {
  console.error(`::error title=PPL audit did not complete::${why}`);
  if (run.stderr) console.error(run.stderr.trim());
  process.exit(2);
};
if (run.error) notCompleted(`could not start npm: ${run.error.message}`);
let report;
try { report = JSON.parse(run.stdout); } catch { notCompleted(`npm audit exited ${run.status} without a JSON report`); }
const npmError = (run.stderr.match(/^npm error (?!A complete log).*$/m) ?? [''])[0];
if (report.error) notCompleted(`npm audit exited ${run.status}: ${[report.error.code, report.error.summary, npmError].filter(Boolean).join(' | ')}`);
const v = report.metadata && report.metadata.vulnerabilities;
if (!v || !['high', 'critical'].every((k) => Number.isInteger(v[k]))) notCompleted(`npm audit exited ${run.status} with no vulnerability summary`);

const serious = v.high + v.critical;
console.log(`npm audit --omit=dev: ${v.total} advisories (critical ${v.critical}, high ${v.high}, moderate ${v.moderate}, low ${v.low}, info ${v.info})`);
if (serious > 0) {
  for (const [name, x] of Object.entries(report.vulnerabilities ?? {})) if (x.severity === 'high' || x.severity === 'critical') console.error(`  ${x.severity}: ${name} ${x.range ?? ''}`);
  console.error(`::error title=PPL audit finding::${serious} high or critical production advisories (reproduce: cd libs/pathway-language && npm audit --omit=dev --audit-level=high)`);
  process.exit(1);
}
if (run.status !== 0) notCompleted(`npm audit exited ${run.status} although no high or critical advisory was reported`);
console.log('PASS: no high or critical production advisories');
