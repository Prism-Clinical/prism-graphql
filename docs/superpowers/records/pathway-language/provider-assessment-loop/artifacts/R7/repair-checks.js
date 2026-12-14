#!/usr/bin/env node
/**
 * R7 repair — executable contract checks against the CURRENT engine (EXPERIMENTAL, NONCLINICAL).
 * No code, fixture or program file is changed; every variant is built in memory.
 *
 * RF1  The snapshot fingerprint does not bind context; the trusted request holds no context; B5 takes
 *      no context; the record's encounter comes from needKey.encounter. Same-encounter controls:
 *      validation at N2 or unknown is rejected at step 12.
 * RF2  Case 159, executable half: the R6 GERD companion's genuine N1 answer evaluated at E1/N2 is
 *      Inadmissible (OtherEncounter); at N1 it is Known. Negative control: the same content under a
 *      query that does not declare s-assess has no candidate (Missing) despite complete coverage.
 *      Digests: the companion's digest recomputed independently, and the episode-only twin's digest
 *      computed from its NI §2.1 projection (paper value; the compiler cannot compile it yet).
 * RF3  The B7 gate requires needKey.encounter === the supplied known encounter.
 *
 * Usage (Node 20+, after `npm ci` in libs/pathway-language): node repair-checks.js
 * Writes repair-checks.json next to this file; exit 0 if every check holds, 1 otherwise, 2 if the build fails.
 */
'use strict';
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HERE = __dirname;
const REPO = path.resolve(HERE, '../../../../../../..');
const LIB = path.join(REPO, 'libs/pathway-language');
const R6 = path.resolve(HERE, '../R6');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'r7-repair-'));
const b = spawnSync(path.join(LIB, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.build.json', '--outDir', path.join(TMP, 'dist')], { cwd: LIB, encoding: 'utf8' });
if (b.error || b.status !== 0) { console.error(`R7 repair checks: build failed\n${b.stdout ?? ''}${b.stderr ?? ''}`); process.exit(2); }
fs.symlinkSync(path.join(LIB, 'node_modules'), path.join(TMP, 'node_modules'), 'dir');
const api = require(path.join(TMP, 'dist/index.js'));
const { run, scenarioInput } = require(path.join(TMP, 'dist/try/try-ppl.js'));
const { contractDigestProjection } = require(path.join(TMP, 'dist/identity.js'));
const canonicalize = require(path.join(LIB, 'node_modules/canonicalize'));

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const Q = 'q.gerd.clinician-reported';
const REC = 'r.gerd.small-frequent-meals';
const COMPANION = path.join(R6, 'gerd-education.companion.ppl.json');
const companion = read(COMPANION);
const pkg = api.experimentalCompile(companion).package;
const START = read(path.join(LIB, 'try/assess/start.json'));
const ACTOR = read(path.join(LIB, 'try/assess/actor.json'));
const CHART = read(path.join(LIB, 'try/assess/chart-snap-2.json'));
const checks = [];
const check = (id, ok, what) => checks.push({ id, ok: !!ok, what });
const out = { node: process.version, companion: 'artifacts/R6/gerd-education.companion.ppl.json (unchanged)' };
const label = (n) => `${n.revision.source}/${n.revision.source === 's-assess' ? 'ANSWER' : n.revision.localId}@${n.revision.revision}`;
const ev = (e) => (e.status === 'Known' ? `Known(${e.value}) [${e.supportingEvidenceIds.map(label)}]` : `Unresolved(${e.causes}) candidates [${e.candidateEvidenceIds.map(label)}]`);
const needOf = (n) => (n.kind === 'evidence' ? { kind: 'evidence', causes: n.causes, encounter: n.key.encounter, sha256: n.key.contractDigest.sha256 } : n);
const disp = (d) => ('marker' in d ? 'marker' : `${d.value}/${d.reason}`);
const throws = (f) => { try { f(); return null; } catch (e) { return `${e.constructor.name}: ${e.message}`; } };

// ---------- runner `request` at N1 and at N2 over the same root content
function request(tag, encounter) {
  const dir = path.join(TMP, 'state', tag);
  const scen = structuredClone(START);
  scen.context.encounter = encounter;
  const sp = path.join(TMP, `${tag}.json`);
  fs.writeFileSync(sp, JSON.stringify(scen));
  const r = run(['request', '--program', COMPANION, '--scenario', sp, '--query', Q, '--request-id', 'req-1', '--state', dir, '--json'], LIB);
  if (r.code !== 0) throw new Error(`request ${tag}: exit ${r.code} ${r.stdout}${r.stderr}`);
  return { dir, requests: read(path.join(dir, 'requests.json')), registry: read(path.join(dir, 'registry.json')), root: read(path.join(dir, 'snapshots/snap-1.json')) };
}
const n1 = request('n1', { known: 'N1' });
const n2 = request('n2', { known: 'N2' });
out.RF1 = {
  contentDigestN1: n1.registry[0].contentDigest.sha256,
  contentDigestN2: n2.registry[0].contentDigest.sha256,
  requestRecordMembers: Object.keys(n1.requests[0]).sort(),
  needKeyEncounter: { N1: n1.requests[0].needKey.encounter, N2: n2.requests[0].needKey.encounter },
};
check('RF1a', out.RF1.contentDigestN1 === out.RF1.contentDigestN2 && JSON.stringify(out.RF1.requestRecordMembers) === '["descriptorDigest","needKey","originSnapshot","requestId"]',
  'same snapshot fingerprint at N1 and N2; the trusted request record has no context member (only the key carries the encounter)');

// ---------- validation of the N1 request: at N1 (accepted), at N2 and unknown (same-encounter controls)
const base = scenarioInput(n1.root).input;
const submission = { envelope: 'ppl-assessment-response/0', requestId: 'req-1', responseId: 'resp-1', binding: { needKey: n1.requests[0].needKey, descriptorDigest: n1.requests[0].descriptorDigest, originSnapshot: 'snap-1' }, answer: 'affirmed' };
const validate = (enc) => api.experimentalValidateAssessmentResponse({ ...base, contextEncounter: enc, package: pkg, requests: n1.requests, registry: n1.registry, actor: ACTOR, submission });
const atN1 = validate({ known: 'N1' });
const atN2 = validate({ known: 'N2' });
const atUnknown = validate({ unknown: ['Missing'] });
const short = (r) => ({ outcome: r.outcome, reason: r.reason, current: r.current });
out.RF1.validation = { N1: short(atN1), N2: short(atN2), unknown: short(atUnknown) };
check('RF1b', atN1.outcome === 'accepted' && atN2.reason === 'NoCurrentNeed' && JSON.stringify(atN2.current) === '{"kind":"evidence","differs":["encounter"]}' && JSON.stringify(atUnknown.current) === '{"kind":"deferred","unresolvedBindings":["encounter"]}',
  'same-encounter: N1 accepted; N2 rejected NoCurrentNeed differs [encounter]; unknown rejected NoCurrentNeed deferred [encounter]');

// ---------- B5: only package, query, accepted; the encounter comes from the key
const record = api.experimentalConvertAcceptedAssessment({ package: pkg, query: Q, accepted: atN1 });
out.RF1.conversion = { recordEncounter: record.encounter, extraFieldRejected: throws(() => api.experimentalConvertAcceptedAssessment({ package: pkg, query: Q, accepted: atN1, contextEncounter: { known: 'N2' } })) };
check('RF1c', record.encounter === 'N1' && /unexpected input field contextEncounter/.test(out.RF1.conversion.extraFieldRejected ?? ''),
  'B5 accepts no context input; the record encounter (N1) is needKey.encounter');

// ---------- B6 transition, then the B7 gate
const harness = { id: 'cov-assess-snap-2', appliesTo: { snapshot: 'snap-2' }, recordType: record.recordType, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' };
const next = { id: 'snap-2', coverage: [...CHART.coverage, harness], failures: [], rejectedItems: [] };
const transition = api.experimentalNextAssessmentInput({ package: pkg, parent: { revisions: base.revisions, retractions: base.retractions, snapshot: base.snapshot }, requests: n1.requests, registry: n1.registry, accepted: [atN1], next });
const reeval = (enc) => () => api.experimentalReevaluateAssessmentTransition({ package: pkg, query: Q, transition, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: enc });
out.RF3 = { atN1: throws(reeval({ known: 'N1' })) ?? 'ok', atN2: throws(reeval({ known: 'N2' })), atUnknown: throws(reeval({ unknown: ['Missing'] })) };
check('RF3', out.RF3.atN1 === 'ok' && /appends no accepted response/.test(out.RF3.atN2 ?? '') && /appends no accepted response/.test(out.RF3.atUnknown ?? ''),
  'B7 accepts the transition only when needKey.encounter equals the supplied known encounter (N1); N2 and unknown are configuration errors');

// ---------- case 159, executable half: the genuine answer in snap-2, evaluated at N1 and at N2
const child = { revisions: transition.revisions, retractions: transition.retractions, snapshot: transition.snapshot };
const evaluate = (p, enc) => {
  const i = { subject: 'P1', ...child, contextEpisode: { known: 'E1' }, contextEncounter: enc };
  const n = api.experimentalQueryNeed({ ...i, package: p, query: Q });
  const x = api.experimentalExecuteFromRawRecords(p, i);
  return { query: ev(n.queryEvidence.evidence), need: needOf(n.need), disposition: x.outputs[REC] ? disp(x.outputs[REC].disposition) : null };
};
const s4N2 = api.experimentalSelectForQuery({ package: pkg, query: Q, subject: 'P1', ...child, contextEncounter: { known: 'N2' }, contextEpisode: { known: 'E1' } });
const answer = child.revisions.find((r) => r.key.source === 's-assess');
out.RF2 = {
  answerRecord: { source: answer.key.source, episode: answer.episode, encounter: answer.encounter, assertion: answer.assertion, assertionKind: answer.assertionKind, recordType: answer.recordType },
  snap2Coverage: child.snapshot.coverage.map((c) => `${c.sources.join(',')} ${c.status} by ${c.attestedBy}`),
  sameEncounterAtN1: evaluate(pkg, { known: 'N1' }),
  sameEncounterAtN2: evaluate(pkg, { known: 'N2' }),
  s3AtN2: s4N2.keys.find((k) => k.key.source === 's-assess').possibilities[0].admissibility,
};
check('RF2a', out.RF2.sameEncounterAtN1.query.startsWith('Known(true)') && out.RF2.sameEncounterAtN2.query === 'Unresolved(Inadmissible) candidates [s-assess/ANSWER@1]' && out.RF2.s3AtN2.reasons.join() === 'OtherEncounter' && out.RF2.sameEncounterAtN2.need.encounter === 'N2',
  'R6 companion: the N1 answer is Known at N1 and Inadmissible (OtherEncounter) at N2, Need keyed N2');

// Negative control: the same content under a query without s-assess (a declared-source contrast, not a fixture).
const undeclared = structuredClone(companion);
undeclared.package.id = 'trial.r7.gerd.undeclared-s-assess-control';
undeclared.nodes[0].contract.retrieve.sources = ['s1', 's2'];
let compiled = api.experimentalCompile(undeclared);
out.RF2.undeclaredCompile = compiled.outcome === 'Compiled' ? 'Compiled' : compiled.diagnostics.map((d) => `${d.code} at ${d.location}`);
if (compiled.outcome !== 'Compiled') { delete undeclared.nodes[0].assessment; compiled = api.experimentalCompile(undeclared); out.RF2.undeclaredCompileWithoutDescriptor = compiled.outcome; }
out.RF2.undeclaredAtN1 = compiled.outcome === 'Compiled' ? evaluate(compiled.package, { known: 'N1' }) : null;
check('RF2b', out.RF2.undeclaredAtN1 && out.RF2.undeclaredAtN1.query === 'Unresolved(Missing) candidates []',
  'negative control: with s-assess undeclared, complete coverage does not admit the answer (Missing, no candidate)');

// Digests: recompute the companion digest independently, then the episode-only twin (paper value).
const decl = pkg.declarations.find((d) => d.id === Q);
const projection = contractDigestProjection(pkg, decl);
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const sorted = (v) => (Array.isArray(v) ? `[${v.map(sorted).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${sorted(v[k])}`).join(',')}}` : JSON.stringify(v));
const eo = structuredClone(projection);
eo.admissible.encounter = { anyInEpisode: true };
const identityKey = api.experimentalNeedIdentity({ package: pkg, query: Q, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } }).key;
out.digests = {
  sameEncounter: { identity: identityKey.contractDigest.sha256, canonicalize: sha(canonicalize(projection)), sortedStringify: sha(sorted(projection)) },
  episodeOnly: { canonicalize: sha(canonicalize(eo)), sortedStringify: sha(sorted(eo)) },
  projectionsDifferOnlyIn: Object.keys(projection).filter((k) => JSON.stringify(projection[k]) !== JSON.stringify(eo[k])),
  admissibleDiffer: Object.keys(projection.admissible).filter((k) => JSON.stringify(projection.admissible[k]) !== JSON.stringify(eo.admissible[k])),
};
const d = out.digests;
check('DIG', d.sameEncounter.identity === d.sameEncounter.canonicalize && d.sameEncounter.canonicalize === d.sameEncounter.sortedStringify && d.episodeOnly.canonicalize === d.episodeOnly.sortedStringify && d.episodeOnly.canonicalize !== d.sameEncounter.identity && d.projectionsDifferOnlyIn.join() === 'admissible' && d.admissibleDiffer.join() === 'encounter',
  'companion digest reproduced by two independent canonicalizations; episode-only projection differs only in admissible.encounter, with a distinct digest');

out.checks = checks;
fs.writeFileSync(path.join(HERE, 'repair-checks.json'), JSON.stringify(out, null, 2) + '\n');
fs.rmSync(TMP, { recursive: true, force: true });
for (const c of checks) console.log(`${c.ok ? 'OK  ' : 'FAIL'} ${c.id}: ${c.what}`);
process.exit(checks.every((c) => c.ok) ? 0 : 1);
