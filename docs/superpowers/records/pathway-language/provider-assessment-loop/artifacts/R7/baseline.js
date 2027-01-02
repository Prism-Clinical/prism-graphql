#!/usr/bin/env node
/**
 * R7 step 1 — baseline reproductions only (EXPERIMENTAL, NONCLINICAL). No code, fixture or program is changed.
 *
 * B1  R6 C5b: an Affirmed ClinicianDocumented record in E1/N2, context E1/N1 -> S3 Inadmissible (OtherEncounter),
 *     query Unresolved(Inadmissible), evidence Need keyed on encounter N1.
 * B2  The compiler refuses a query without the encounter rule, and a non-eq encounter form.
 * B3  Unknown evaluation encounter -> Need deferred (unresolvedBindings [encounter]); identity likewise.
 * B4  The current Need key includes the encounter: N1 and N2 give different keys with the same digest.
 *
 * Usage (Node 20+, after `npm ci` in libs/pathway-language): node baseline.js
 * Builds into a fresh temporary directory (never an existing dist/), writes baseline.json next to this
 * file (deterministic), exits 0 if every reproduction shows the documented current behavior, 1 otherwise,
 * 2 if the build fails.
 */
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HERE = __dirname;
const REPO = path.resolve(HERE, '../../../../../../..');
const LIB = path.join(REPO, 'libs/pathway-language');
const R6 = path.resolve(HERE, '../R6');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'r7-baseline-'));
const b = spawnSync(path.join(LIB, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.build.json', '--outDir', path.join(TMP, 'dist')], { cwd: LIB, encoding: 'utf8' });
if (b.error || b.status !== 0) { console.error(`R7 baseline: build failed\n${b.stdout ?? ''}${b.stderr ?? ''}`); process.exit(2); }
fs.symlinkSync(path.join(LIB, 'node_modules'), path.join(TMP, 'node_modules'), 'dir');
const api = require(path.join(TMP, 'dist/index.js'));
const { scenarioInput } = require(path.join(TMP, 'dist/try/try-ppl.js'));

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const Q = 'q.gerd.clinician-reported';
const companion = read(path.join(R6, 'gerd-education.companion.ppl.json'));
const pkg = api.experimentalCompile(companion).package;
const input = (sc, enc = { known: 'N1' }) => ({ ...scenarioInput(read(path.join(R6, 'scenarios/gerd', `${sc}.json`))).input, contextEncounter: enc });
const label = (n) => `${n.revision.source}/${n.revision.localId}@${n.revision.revision}`;
const ev = (e) => (e.status === 'Known' ? { status: 'Known', value: e.value, supporting: e.supportingEvidenceIds.map(label) } : { status: 'Unresolved', causes: e.causes, candidates: e.candidateEvidenceIds.map(label) });
const needOf = (n) => (n.kind === 'evidence' ? { kind: 'evidence', causes: n.causes, key: n.key } : n);
const checks = [];
const check = (id, ok, what) => checks.push({ id, ok, what });
const out = { node: process.version, companion: 'artifacts/R6/gerd-education.companion.ppl.json (unchanged)' };

// B1
{
  const i = input('other-encounter');
  const s4 = api.experimentalSelectForQuery({ package: pkg, query: Q, subject: i.subject, revisions: i.revisions, retractions: i.retractions, contextEncounter: i.contextEncounter, contextEpisode: i.contextEpisode });
  const p = s4.keys[0].possibilities[0];
  const n = api.experimentalQueryNeed({ ...i, package: pkg, query: Q });
  out.B1 = { record: label(p.node), rules: p.rules, admissibility: p.admissibility, evidence: ev(n.queryEvidence.evidence), need: needOf(n.need) };
  check('B1', p.admissibility.outcome === 'Inadmissible' && JSON.stringify(p.admissibility.reasons) === '["OtherEncounter"]' && n.queryEvidence.evidence.causes?.join() === 'Inadmissible' && n.need.kind === 'evidence' && n.need.key.encounter === 'N1',
    'S3 Inadmissible [OtherEncounter]; query Unresolved(Inadmissible); evidence Need keyed on encounter N1');
}
// B2
{
  const variant = (enc) => { const c = structuredClone(companion); if (enc === undefined) delete c.nodes[0].contract.admissible.encounter; else c.nodes[0].contract.admissible.encounter = enc; return c; };
  const diag = (src) => { const r = api.experimentalCompile(src); return r.outcome === 'Compiled' ? 'Compiled' : r.diagnostics.map((d) => `${d.code} at ${d.location}: ${d.message}`); };
  out.B2 = { omitted: diag(variant(undefined)), anyTrue: diag(variant({ any: true })), nullRule: diag(variant(null)) };
  check('B2', JSON.stringify(out.B2.omitted).includes("SOURCE_INVALID at /nodes/0/contract/admissible: missing admissible rule 'encounter'") && JSON.stringify(out.B2.anyTrue).includes('UNSUPPORTED_CONSTRUCT at /nodes/0/contract/admissible/encounter'),
    'omitted encounter rule -> SOURCE_INVALID; {any: true} -> UNSUPPORTED_CONSTRUCT');
}
// B3
{
  const i = input('affirmed', { unknown: ['Missing'] });
  const n = api.experimentalQueryNeed({ ...i, package: pkg, query: Q });
  const id = api.experimentalNeedIdentity({ package: pkg, query: Q, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { unknown: ['Missing'] } });
  out.B3 = { evidence: ev(n.queryEvidence.evidence), need: needOf(n.need), identity: id };
  check('B3', n.need.kind === 'deferred' && JSON.stringify(n.need.unresolvedBindings) === '["encounter"]' && JSON.stringify(id.unresolvedBindings) === '["encounter"]',
    'unknown evaluation encounter -> Need deferred, unresolvedBindings [encounter]; identity likewise');
}
// B4
{
  const k = (enc) => api.experimentalNeedIdentity({ package: pkg, query: Q, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: enc } }).key;
  out.B4 = { N1: k('N1'), N2: k('N2') };
  check('B4', out.B4.N1.contractDigest.sha256 === out.B4.N2.contractDigest.sha256 && out.B4.N1.encounter === 'N1' && out.B4.N2.encounter === 'N2',
    'same digest; keys differ only in encounter');
}

out.checks = checks;
fs.writeFileSync(path.join(HERE, 'baseline.json'), JSON.stringify(out, null, 2) + '\n');
fs.rmSync(TMP, { recursive: true, force: true });
for (const c of checks) console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.id}: ${c.what}`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
