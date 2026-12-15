#!/usr/bin/env node
/**
 * R9 — bounded episode-scope trial of the R6 companions. EXPERIMENTAL, NONCLINICAL engineering trial.
 *
 * Runs every case of predictions.json in two arms: the unchanged R6 companion ("same") and the labelled
 * episode-only copy ("eo"), for GERD and UTI, through the real runner (`run` from try/try-ppl:
 * request and respond) and public APIs (compile, select, validate, convert, next input, reevaluate).
 * predictions.json was committed before any execution and is never written here.
 *
 * Usage (Node 20+, after `npm ci` in libs/pathway-language):  node trial.js
 * Builds the package into a fresh temporary directory (no existing dist/ is ever loaded).
 * Writes results.json and results.md next to this file (deterministic: no paths or times).
 *
 * Exit 0: every observation matched its prediction or an explanation pinned to that exact
 *         expected/observed pair (deviations.json).
 * Exit 1: unexplained or stale deviation, a structurally invalid explanation (deviation-check.js), a
 *         runner exit code that disagrees with the reported outcome or JSON exitCode, a missing predicted
 *         case or output field, an unpredicted output, a failed structure check, or a protected or
 *         pre-execution file changed.
 * Exit 2: build or program compilation failed (nothing run, no results written).
 * Exit 3: execution failure (an exception, an internal-defect exit or an unexpected runner exit).
 *
 * Fault-injection hooks (harness only; nothing in libs/ reads them): R9_LIB builds and runs a disposable
 * library copy, R9_PROGRAMS reads the episode-only programs from another directory, R9_PREDICTIONS and
 * R9_DEVIATIONS read other expectation files, R9_OUT writes results elsewhere. The protected-input and
 * pre-execution checks always inspect the repository itself, so a behavioral fault injected through a
 * hook must be caught by a prediction comparison, not by those guards (results.json `problems` by kind).
 */
'use strict';
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const derive = require('./derive');
const { invalidReasons } = require('./deviation-check');

const HERE = __dirname;
const REPO = path.resolve(HERE, '../../../../../../..');
const LIB = path.join(REPO, 'libs/pathway-language');
const BUILD_LIB = process.env.R9_LIB ? path.resolve(process.env.R9_LIB) : LIB;
const PROGRAMS = process.env.R9_PROGRAMS ? path.resolve(process.env.R9_PROGRAMS) : HERE;
const OUT_DIR = process.env.R9_OUT ? path.resolve(process.env.R9_OUT) : HERE;
const PA = path.resolve(HERE, '..', '..');
const R6 = path.join(HERE, '..', 'R6');
const CLAIM_BASE = '9780e52'; // R9 claim base: protected inputs must equal this commit
const EXPECTATIONS_COMMIT = '72c4134'; // predictions, programs, scenarios and mapping as committed before execution
const rel = (p) => path.relative(REPO, p);
const PROTECTED = [LIB, path.join(PA, 'artifacts/R1'), path.join(PA, 'artifacts/A1'), R6, path.join(PA, 'artifacts/R7'), path.join(PA, 'artifacts/R8a.md'), path.join(PA, 'artifacts/R8b.md'),
  path.join(PA, '../corpus'), path.join(PA, '../programs'), path.join(PA, '../conformance')].map(rel);
const PRE_EXECUTION = ['predictions.json', 'mapping.md', 'derive.js', 'digest.py', 'gerd-education.episode-only.ppl.json', 'uti-education.episode-only.ppl.json', 'scenarios'].map((f) => rel(path.join(HERE, f)));

const EX = {
  gerd: { rec: 'r.gerd.small-frequent-meals', q: 'q.gerd.clinician-reported', p: 'p.gerd.clinician-reported', code: 'gerd-clinician-reported' },
  uti: { rec: 'r.uti.hydration-education', q: 'q.uti.clinician-reported', p: 'p.uti.clinician-reported', code: 'uti-clinician-reported' },
};
const PROGRAM = { same: (x) => path.join(R6, `${x}-education.companion.ppl.json`), eo: (x) => path.join(PROGRAMS, `${x}-education.episode-only.ppl.json`) };
const sketch = (x) => path.join(PA, `artifacts/R1/${x}-education.sketch.ppl.json`);
const START = path.join(LIB, 'try/assess/start.json');
const ACTOR = path.join(LIB, 'try/assess/actor.json');
const CHART = path.join(LIB, 'try/assess/chart-snap-2.json');
const NO_CHART = path.join(LIB, 'try/assess/no-chart-snap-2.json');
const SCEN = {
  C1: () => START, C2: (x) => path.join(R6, 'scenarios', x, 'affirmed.json'), C3: (x) => path.join(R6, 'scenarios', x, 'denied.json'),
  C4: (x) => path.join(R6, 'scenarios', x, 'conflicting.json'), C5a: (x) => path.join(R6, 'scenarios', x, 'patient-report.json'), C5b: (x) => path.join(R6, 'scenarios', x, 'other-encounter.json'),
  N3: (x) => path.join(HERE, 'scenarios', x, 'other-episode.json'), N4: (x) => path.join(HERE, 'scenarios', x, 'no-encounter.json'), N5: (x) => path.join(HERE, 'scenarios', x, 'malformed-encounter.json'),
  N6a: (x) => path.join(HERE, 'scenarios', x, 'unknown-encounter.json'), N6b: () => path.join(HERE, 'scenarios', 'unknown-encounter-empty.json'), N7: (x) => path.join(HERE, 'scenarios', x, 'unknown-episode.json'),
  N10: (x) => path.join(HERE, 'scenarios', x, 'cross-encounter-conflict.json'), N12: (x) => path.join(HERE, 'scenarios', x, 'undeclared-source.json'),
};
const CASES = Object.keys(SCEN);
const LOOPS = ['LA', 'LB', 'LC'];
const R6_FIELDS = ['request', 'query', 'need', 'applicability', 'indication', 'prerequisites', 'exclusions', 'baseEligibility', 'unresolvedComponents', 'disposition'];

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const PRED = read(process.env.R9_PREDICTIONS ? path.resolve(process.env.R9_PREDICTIONS) : path.join(HERE, 'predictions.json'));
const DEV = read(process.env.R9_DEVIATIONS ? path.resolve(process.env.R9_DEVIATIONS) : path.join(HERE, 'deviations.json')).explanations;
const R6RES = read(path.join(R6, 'results.json'));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fileHash = (p) => createHash('sha256').update(fs.readFileSync(p)).digest('hex');

class ExecutionFailure extends Error {}
const problems = { protected: [], preExecution: [], structure: [], coverage: [], exitCode: [], deviations: [] };

// ---------- 0. protected inputs equal the claim base; pre-execution files equal the expectations commit

function gitUnchanged(commit, paths) {
  const r = spawnSync('git', ['-C', REPO, 'diff', '--no-renames', '--name-only', '-z', commit, '--', ...paths], { encoding: 'utf8' });
  const u = spawnSync('git', ['-C', REPO, 'ls-files', '--others', '--exclude-standard', '--', ...paths], { encoding: 'utf8' });
  return r.status === 0 && r.stdout === '' && u.status === 0 && u.stdout.trim() === ''; // any git failure counts as changed
}
function checkProtected(when) {
  if (!gitUnchanged(CLAIM_BASE, PROTECTED)) problems.protected.push(`${when}: protected inputs differ from ${CLAIM_BASE}`);
  if (!gitUnchanged(EXPECTATIONS_COMMIT, PRE_EXECUTION)) problems.preExecution.push(`${when}: pre-execution files differ from ${EXPECTATIONS_COMMIT}`);
}
checkProtected('before');
for (const p of derive.check()) problems.structure.push(p);

// ---------- 1. fresh build (never an existing dist/)

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'r9-trial-'));
const OUT = path.join(TMP, 'dist');
const b = spawnSync(path.join(LIB, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.build.json', '--outDir', OUT], { cwd: BUILD_LIB, encoding: 'utf8' });
if (b.error || b.status !== 0) {
  fs.rmSync(TMP, { recursive: true, force: true });
  console.error(`R9: build failed (${b.error ? b.error.message : `tsc exited ${b.status}`}); nothing run, no results written.\n${b.stdout ?? ''}${b.stderr ?? ''}`);
  process.exit(2);
}
fs.symlinkSync(path.join(LIB, 'node_modules'), path.join(TMP, 'node_modules'), 'dir'); // runtime dependency resolution only
const api = require(path.join(OUT, 'index.js'));
const { run, scenarioInput } = require(path.join(OUT, 'try/try-ppl.js'));
const compiledCache = new Map();
function compiled(file) {
  if (!compiledCache.has(file)) {
    const r = api.experimentalCompile(read(file));
    if (r.outcome !== 'Compiled') {
      fs.rmSync(TMP, { recursive: true, force: true });
      console.error(`R9: ${rel(file)} does not compile; stopping, no results written.`);
      process.exit(2);
    }
    compiledCache.set(file, r.package);
  }
  return compiledCache.get(file);
}

// ---------- 2. projections into the prediction notation

let ANSWER = null; // the current loop's s-assess localId, shown as ANSWER
const idOf = (source, localId) => `${source}/${source === 's-assess' && localId === ANSWER ? 'ANSWER' : localId}`;
const label = (n) => `${idOf(n.revision.source, n.revision.localId)}@${n.revision.revision}`;
const ids = (xs) => `[${xs.map(label).join(', ')}]`;
const evidence = (e) => (e.status === 'Known' ? `Known(${e.value}) supporting ${ids(e.supportingEvidenceIds)}` : `Unresolved(${e.causes.join(', ')}) candidates ${ids(e.candidateEvidenceIds)}`);
const marker = (m) => `Marker[${m.holes.join(', ')}]`;
const comp = (c) => ('marker' in c ? marker(c.marker) : c.decision.value === 'Unknown' ? `Unknown(${c.decision.causes.join(', ')}) candidates ${ids(c.candidateEvidenceIds)}` : `${c.decision.value} supporting ${ids(c.supportingEvidenceIds)}`);
const base = (v) => ('marker' in v ? marker(v.marker) : v.value === 'Unknown' ? `Unknown(${v.causes.join(', ')})` : v.value);
const disp = (d) => ('marker' in d ? marker(d.marker) : `${d.value}/${d.reason}${d.qualifications.length ? `[${d.qualifications.join(', ')}]` : ''}`);
const need = (n) => (n.kind === 'evidence' ? `evidence[${n.causes.join(', ')}]` : n.kind === 'deferred' ? `deferred[${n.unresolvedBindings.join(', ')}]` : n.kind);
function needKey(n, x) {
  if (n.kind !== 'evidence') return 'none';
  const d = PRED.digests[x];
  const sym = (s) => (s === d.same ? '<same>' : s === d.eo ? '<eo>' : s.slice(0, 8));
  return `{${Object.entries(n.key).map(([k, v]) => (k === 'query' ? 'query' : k === 'contractDigest' ? `contractDigest:${sym(v.sha256)}` : `${k}:${v}`)).join(', ')}}`;
}
function predicate(o) {
  const v = o && o.decision ? o.decision : o;
  return v.value === 'Unknown' ? `Unknown(${v.causes.join(', ')})` : String(v.value);
}
const attribution = (q) => q.trace.attribution.map((a) => `${a.cause}/${a.stage}/${a.reason}`);
const ruleOutcome = (r) => (r.outcome === 'Unresolved' ? `Unresolved(${r.findings.map((f) => f.reason).join(', ')})` : r.outcome);
const origin = (req) => (req ? ('originEncounter' in req ? JSON.stringify(req.originEncounter) : 'absent') : 'n/a (no request)');
/** G6, trial layer only: the public selection over the same captured input (not the execution trace). */
function admissibility(pkg, query, input) {
  const s4 = api.experimentalSelectForQuery({ package: pkg, query, subject: input.subject, revisions: input.revisions, retractions: input.retractions, contextEncounter: input.contextEncounter, contextEpisode: input.contextEpisode, snapshot: input.snapshot });
  return s4.keys.map((k) => {
    const node = k.possibilities.find((p) => p.kind === 'node');
    const reasons = node && node.admissibility.outcome === 'Inadmissible' ? ` [${node.admissibility.reasons.join(', ')}]` : '';
    const rules = node ? `; encounter ${ruleOutcome(node.rules.encounter)}; episode ${ruleOutcome(node.rules.episode)}; assertionKind ${ruleOutcome(node.rules.assertionKind)}` : '';
    return `${idOf(k.key.source, k.key.localId)}: ${k.status}${reasons}${rules}`;
  });
}

// ---------- 3. runner driving

let calls = 0;
const exitChecks = { calls: 0, jsonExitCode: 0 };
/**
 * The exit code each runner output implies under the runner contract (try-assess ASSESS_EXIT, try-ppl
 * EXIT): request requested 0 / no-request 4; respond accepted 0 / rejected or duplicate 4; plain JSON
 * with an execution 0, without one (compile refused) 1; text refusals: compile refused 1, input error 2,
 * configuration error 3. Undefined when the output matches none of these.
 */
function impliedExit(r, json) {
  if (json && json.runner === 'nonclinical-ppl-try-assess-v0') return { requested: 0, 'no-request': 4, accepted: 0, rejected: 4, duplicate: 4 }[json.outcome];
  if (json && json.runner === 'nonclinical-ppl-try-v0') return json.execution === null ? 1 : 0;
  if (json) return undefined;
  if (/^configuration error/m.test(r.stderr)) return 3;
  if (/^input error/m.test(r.stderr)) return 2;
  if (/^Compile: REFUSED/m.test(r.stdout)) return 1;
  return undefined;
}
const EXIT = new WeakMap(); // parsed runner JSON -> the exit code the runner actually returned
/** Reported outcome with the OBSERVED exit code (never one derived from the label). */
const outcomeLabel = (j) => `${j.outcome} (exit ${EXIT.get(j)})`;
function cli(argv, expectCodes) {
  calls++;
  let r;
  try { r = run([...argv, '--json'], LIB); } catch (e) { throw new ExecutionFailure(`runner threw on ${argv[0]}: ${e.message}`); }
  let json = null;
  try { json = JSON.parse(r.stdout); } catch { /* refusals print text */ }
  const what = argv.filter((a) => !a.startsWith('/')).join(' ');
  // F1 (R9 review): the actual exit code must correspond to the reported outcome, and to JSON exitCode.
  exitChecks.calls++;
  const implied = impliedExit(r, json);
  const lines = `${r.stderr}\n${r.stdout}`.split('\n');
  const reported = json ? (json.outcome ?? (json.execution === null ? 'compile refused' : 'evaluated')) : lines.find((l) => /^(configuration error|input error|Compile: REFUSED)/.test(l)) ?? lines.find((l) => l.trim()) ?? '';
  let exitProblem = false;
  if (implied === undefined) { exitProblem = true; problems.exitCode.push(`${what}: exit ${r.code} with an output the runner contract does not define (${String(reported).slice(0, 120)})`); }
  else if (implied !== r.code) { exitProblem = true; problems.exitCode.push(`${what}: observed exit ${r.code}, but the reported outcome "${String(reported).slice(0, 120)}" requires exit ${implied}`); }
  if (json && Object.hasOwn(json, 'exitCode')) {
    exitChecks.jsonExitCode++;
    if (json.exitCode !== r.code) { exitProblem = true; problems.exitCode.push(`${what}: observed exit ${r.code}, but JSON exitCode is ${JSON.stringify(json.exitCode)}`); }
  }
  // An outcome outside the allowed set is an execution failure unless it is already an exit-code problem.
  if (!expectCodes.includes(r.code) && !exitProblem) throw new ExecutionFailure(`runner exit ${r.code} (expected one of ${expectCodes}) for ${what}: ${(r.stderr || r.stdout).slice(0, 400)}`);
  if (json) EXIT.set(json, r.code);
  return { code: r.code, json, stderr: r.stderr, stdout: r.stdout };
}
const state = (name) => path.join(TMP, 'state', name);
const stateFiles = (dir) => ({ requests: path.join(dir, 'requests.json'), registry: path.join(dir, 'registry.json'), snap: (id) => path.join(dir, 'snapshots', `${encodeURIComponent(id)}.json`), response: path.join(dir, 'response.json') });
function request(x, arm, scenario, tag, requestId = `req-r9-${x}-${tag}`) {
  return cli(['request', '--program', PROGRAM[arm](x), '--scenario', scenario, '--query', EX[x].q, '--request-id', requestId, '--state', state(`${x}-${arm}-${tag}`)], [0, 4]).json;
}
function setAnswer(dir, answer = 'affirmed') {
  const f = stateFiles(dir).response;
  const resp = read(f);
  resp.answer = answer;
  fs.writeFileSync(f, JSON.stringify(resp, null, 2));
  return resp;
}
function respond(x, arm, dir, chart, codes = [0]) {
  return cli(['respond', '--program', PROGRAM[arm](x), '--state', dir, '--response', stateFiles(dir).response, '--actor', ACTOR, '--next-snapshot', 'snap-2', '--chart-statements', chart], codes);
}
/** A scenario file with another context, written to TMP (the input itself is not changed). */
function withContext(file, ctx, name) {
  const s = read(file);
  s.context = { ...s.context, ...ctx };
  const f = path.join(TMP, `${name}.json`);
  fs.writeFileSync(f, JSON.stringify(s, null, 2));
  return f;
}
function evaluate(x, arm, scenario, tag) {
  const j = request(x, arm, scenario, tag);
  const pkg = compiled(PROGRAM[arm](x));
  const input = scenarioInput(read(scenario)).input;
  const o = j.execution.outputs[EX[x].rec];
  const reqRecord = j.outcome === 'requested' ? read(stateFiles(state(`${x}-${arm}-${tag}`)).requests)[0] : null;
  return {
    observed: {
      request: outcomeLabel(j), originEncounter: origin(reqRecord), admissibility: admissibility(pkg, EX[x].q, input), query: evidence(j.need.queryEvidence.evidence),
      attribution: attribution(j.need.queryEvidence), need: need(j.need.need), needKey: needKey(j.need.need, x), predicate: predicate(j.execution.outputs[EX[x].p]),
      applicability: comp(o.applicability), indication: comp(o.indication), prerequisites: comp(o.prerequisites), exclusions: comp(o.exclusions),
      baseEligibility: base(o.baseEligibility), unresolvedComponents: o.unresolvedComponents, disposition: disp(o.disposition),
    },
    raw: j,
    descriptor: reqRecord ? reqRecord.descriptorDigest.sha256 : null,
  };
}
const recordText = (a, x, req, resp) => `${idOf(a.key.source, a.key.localId)}@${a.revision}, ${a.assertionKind}, concept ${a.concept.system}/${a.concept.code === EX[x].code ? '<code>' : a.concept.code}, episode ${a.episode}, encounter ${'encounter' in a ? a.encounter : '(absent)'}, author ${a.author.actor}, provenance.acquisition = ${a.provenance.acquisition === req.requestId ? 'request id' : a.provenance.acquisition}, provenance.sourceRecordRef = ${a.provenance.sourceRecordRef === resp.responseId ? 'response id' : a.provenance.sourceRecordRef}`;
const hashDir = (dir) => fs.readdirSync(dir, { recursive: true }).filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort().map((f) => `${f}:${fileHash(path.join(dir, f))}`).join('\n');

/** LA/LB/LC: request on `scenario`, answer affirmed, respond with `chart`. */
function loop(x, arm, tag, scenario, chart, extra) {
  ANSWER = null;
  const req = request(x, arm, scenario, tag);
  const dir = state(`${x}-${arm}-${tag}`);
  // No request is an observation (compared against the prediction), not a harness failure.
  if (req.outcome !== 'requested') return { observed: { request: outcomeLabel(req), needBefore: need(req.need.need), needKeyBefore: needKey(req.need.need, x), originEncounter: origin(null) }, raw: null };
  const reqRecord = read(stateFiles(dir).requests)[0];
  const resp = setAnswer(dir);
  const r = respond(x, arm, dir, chart).json;
  const snap2File = stateFiles(dir).snap('snap-2');
  const snap2 = read(snap2File);
  const answers = snap2.records.filter((rec) => rec.key.source === 's-assess');
  if (answers.length !== 1) throw new ExecutionFailure(`${x} ${arm} ${tag}: expected one s-assess record in snap-2, found ${answers.length}`);
  const a = answers[0];
  ANSWER = a.key.localId;
  const rec = (side) => r.reevaluation[side].execution.outputs[EX[x].rec];
  const o = {
    request: outcomeLabel(req), needBefore: need(req.need.need), needKeyBefore: needKey(req.need.need, x), originEncounter: origin(reqRecord),
    respond: outcomeLabel(r), recordedAssertion: a.assertion, record: recordText(a, x, reqRecord, resp), transition: `${r.transition.parent} -> ${r.transition.child}`,
    snap2Coverage: snap2.coverage.map((c) => `${c.sources.join(',')} ${c.status} by ${c.attestedBy}`),
    queryBefore: evidence(r.reevaluation.before.need.queryEvidence.evidence), queryAfter: evidence(r.reevaluation.after.need.queryEvidence.evidence),
    needAfter: need(r.reevaluation.after.need.need), needKeyAfter: needKey(r.reevaluation.after.need.need, x),
    indicationBefore: comp(rec('before').indication), indicationAfter: comp(rec('after').indication),
    dispositionBefore: disp(rec('before').disposition), dispositionAfter: disp(rec('after').disposition),
    findings: Object.keys(r.reevaluation.after.execution.outputs).filter((k) => r.reevaluation.after.execution.outputs[k] && 'status' in r.reevaluation.after.execution.outputs[k]).join(', ') || 'none declared (the companions have no Finding)',
  };
  if (extra) extra(o, { dir, snap2File, a, reqRecord, resp });
  return { observed: o, raw: { answerRecord: a, after: r.reevaluation.after, response: r.response } };
}
/** LA extras: replay, then ordinary evaluations of the genuine snap-2 at E1/N2 and E2/N2. */
function laExtra(x, arm) {
  return (o, { dir, snap2File, a, reqRecord, resp }) => {
    const before = hashDir(dir);
    const dup = respond(x, arm, dir, CHART, [4]).json;
    const after = hashDir(dir);
    const s2 = read(snap2File).records.filter((r) => r.key.source === 's-assess').length;
    o.replay = `${outcomeLabel(dup)}; state files ${before === after ? 'byte-identical' : 'CHANGED'}; ${s2} s-assess record`;
    for (const [tag, ctx] of [['atN2', { encounter: { known: 'N2' } }], ['atE2', { episode: { known: 'E2' }, encounter: { known: 'N2' } }]]) {
      // Ordinary evaluation of the genuine snap-2 (no transition): the plain runner's execution and the
      // public experimentalQueryNeed over the same scenario. A new request is attempted and its outcome
      // recorded as observed (the runner may refuse it).
      const f = withContext(snap2File, ctx, `${x}-${arm}-LA-${tag}`);
      const pkg = compiled(PROGRAM[arm](x));
      const input = scenarioInput(read(f)).input;
      if (tag === 'atN2') {
        const t = cli(['request', '--program', PROGRAM[arm](x), '--scenario', f, '--query', EX[x].q, '--request-id', `req-r9-${x}-LA-${tag}`, '--state', state(`${x}-${arm}-LA-${tag}`)], [0, 3, 4]);
        const line = `${t.stderr}\n${t.stdout}`.split('\n').find((l) => l.includes('configuration error')) ?? '';
        o[`${tag}.request`] = t.code === 3 ? `refused (exit 3): ${line.replace(/^.*?configuration error[^:]*: /, '')}` : outcomeLabel(t.json);
      }
      const n = api.experimentalQueryNeed({ ...input, package: pkg, query: EX[x].q });
      const plain = cli(['--program', PROGRAM[arm](x), '--scenario', f], [0]).json;
      o[`${tag}.admissibility`] = admissibility(pkg, EX[x].q, input);
      o[`${tag}.query`] = evidence(n.queryEvidence.evidence);
      o[`${tag}.need`] = need(n.need);
      o[`${tag}.needKey`] = needKey(n.need, x);
      o[`${tag}.disposition`] = disp(plain.execution.outputs[EX[x].rec].disposition);
    }
    const again = read(snap2File).records.find((r) => r.key.source === 's-assess');
    o.recordAfterLaterEvaluations = recordText(again, x, reqRecord, resp);
    o._answerRecordJson = JSON.stringify(a);
  };
}

// ---------- 4. LD: D-R7-5(a) over genuine runner-issued requests (engine-level validation)

const CHART_JSON = read(CHART);
const harnessCov = (id) => ({ id: `cov-assess-${id}`, appliesTo: { snapshot: id }, recordType: 'demo-model/DemoAssessment@0.1', subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' });
const nextStatements = (id) => ({ id, coverage: [...CHART_JSON.coverage.map((c, i) => ({ ...c, id: `cov-chart-${id}-${i}`, appliesTo: { snapshot: id } })), harnessCov(id)], failures: [], rejectedItems: [] });
const ENC = { N1: { known: 'N1' }, N2: { known: 'N2' }, unknown: { unknown: ['Conflicting'] }, unknownMissing: { unknown: ['Missing'] } };
function guarded(f, ErrorClass) {
  try { f(); return 'ok'; } catch (e) {
    if (e instanceof ErrorClass) return 'configuration error';
    throw new ExecutionFailure(`unexpected ${e && e.name}: ${e && e.message}`);
  }
}
/** A genuine request through the runner; returns its trusted state for engine-level validation. */
function issued(x, arm, scenario, tag) {
  const j = request(x, arm, scenario, tag);
  if (j.outcome !== 'requested') return null; // observed: recorded by the caller as 'no request'
  const dir = state(`${x}-${arm}-${tag}`);
  const f = stateFiles(dir);
  const resp = setAnswer(dir);
  const content = scenarioInput(read(f.snap('snap-1'))).input;
  return { dir, requests: read(f.requests), registry: read(f.registry), resp, content };
}
function validation(x, arm, t, ctx) {
  const pkg = compiled(PROGRAM[arm](x));
  return api.experimentalValidateAssessmentResponse({ ...t.content, contextEncounter: ctx, package: pkg, requests: t.requests, registry: t.registry, actor: read(ACTOR), submission: t.resp });
}
const vText = (v) => (v.outcome === 'rejected' ? `rejected ${v.reason}` : v.outcome);
function acceptedChain(x, arm, t, acc, b7ctx) {
  const pkg = compiled(PROGRAM[arm](x));
  // A configuration error at B5 or B6 is an observation (an integrity check refusing), not a harness failure.
  let recordEncounter;
  try {
    const record = api.experimentalConvertAcceptedAssessment({ package: pkg, query: EX[x].q, accepted: acc });
    recordEncounter = 'encounter' in record ? record.encounter : '(absent)';
  } catch (e) {
    if (!(e instanceof api.AssessmentConversionConfigurationError)) throw new ExecutionFailure(`B5: ${e && e.message}`);
    recordEncounter = 'B5 configuration error';
  }
  const parent = { revisions: t.content.revisions, retractions: t.content.retractions, snapshot: t.content.snapshot };
  let tr;
  try {
    tr = api.experimentalNextAssessmentInput({ package: pkg, parent, requests: t.requests, registry: t.registry, accepted: [acc], next: nextStatements('snap-2') });
  } catch (e) {
    if (!(e instanceof api.AssessmentSnapshotConfigurationError)) throw new ExecutionFailure(`B6: ${e && e.message}`);
    return { recordEncounter, b7: 'no transition: B6 configuration error' };
  }
  const b7 = Object.fromEntries(Object.entries(b7ctx).map(([k, ctx]) => [k, guarded(() => api.experimentalReevaluateAssessmentTransition({ package: pkg, query: EX[x].q, transition: tr, subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: ctx }), api.AssessmentReevaluationConfigurationError)]));
  return { recordEncounter, b7 };
}
function ld(x) {
  const eo = {};
  // origin known N1
  const t1 = issued(x, 'eo', START, 'LD-n1');
  if (!t1) return { eo: { request: 'no request' }, same: { request: 'no request' } };
  const before = hashDir(t1.dir);
  const v11 = validation(x, 'eo', t1, ENC.N1);
  eo['N1->N1.validation'] = vText(v11);
  if (v11.outcome === 'accepted') {
    const c = acceptedChain(x, 'eo', t1, v11, { N1: ENC.N1, N2: ENC.N2, unknown: ENC.unknown });
    eo['N1->N1.recordEncounter'] = c.recordEncounter;
    eo['N1->N1.b7'] = c.b7;
  } else { eo['N1->N1.recordEncounter'] = 'n/a'; eo['N1->N1.b7'] = 'n/a'; }
  const v12 = validation(x, 'eo', t1, ENC.N2);
  eo['N1->N2.validation'] = vText(v12);
  eo['N1->N2.convert'] = guarded(() => api.experimentalConvertAcceptedAssessment({ package: compiled(PROGRAM.eo(x)), query: EX[x].q, accepted: v12 }), api.AssessmentConversionConfigurationError);
  eo['N1->N2.stateUnchanged'] = hashDir(t1.dir) === before;
  eo['N1->unknown.validation'] = vText(validation(x, 'eo', t1, ENC.unknown));
  // origin unknown (Conflicting)
  const tu = issued(x, 'eo', SCEN.N6b(x), 'LD-unk');
  if (!tu) return { eo: { ...eo, 'unknown.request': 'no request' }, same: {} };
  eo['unknown->N2.validation'] = vText(validation(x, 'eo', tu, ENC.N2));
  const vuu = validation(x, 'eo', tu, ENC.unknownMissing);
  eo['unknown->unknown.validation'] = vText(vuu);
  eo['unknown->unknown.acceptedOrigin'] = vuu.outcome === 'accepted' ? JSON.stringify(vuu.originEncounter) : 'n/a';
  if (vuu.outcome === 'accepted') {
    const c = acceptedChain(x, 'eo', tu, vuu, { unknown: ENC.unknownMissing, N1: ENC.N1 });
    eo['unknown->unknown.recordEncounter'] = c.recordEncounter;
    eo['unknown->unknown.b7'] = c.b7;
  } else { eo['unknown->unknown.recordEncounter'] = 'n/a'; eo['unknown->unknown.b7'] = 'n/a'; }
  // explicit fresh request at N2 over the same snap-1 content (runner), answered at N2 (runner)
  const freshScenario = withContext(stateFiles(t1.dir).snap('snap-1'), { encounter: ENC.N2 }, `${x}-LD-fresh`);
  const fr = request(x, 'eo', freshScenario, 'LD-fresh');
  const fdir = state(`${x}-eo-LD-fresh`);
  eo['fresh@N2.request'] = outcomeLabel(fr);
  const freq = fr.outcome === 'requested' ? read(stateFiles(fdir).requests)[0] : null;
  eo['fresh@N2.keyEqualsN1Key'] = !!freq && same(freq.needKey, t1.requests[0].needKey) && freq.requestId !== t1.requests[0].requestId;
  eo['fresh@N2.originEncounter'] = origin(freq);
  if (freq) {
    const fresp = setAnswer(fdir);
    const rr = respond(x, 'eo', fdir, CHART, [0, 4]).json;
    eo['fresh@N2.respond'] = rr.outcome === 'accepted' ? outcomeLabel(rr) : `${rr.outcome} ${rr.response && rr.response.reason}`;
    const s2 = fs.existsSync(stateFiles(fdir).snap('snap-2')) ? read(stateFiles(fdir).snap('snap-2')).records.find((r) => r.key.source === 's-assess') : null;
    eo['fresh@N2.recordEncounter'] = s2 ? ('encounter' in s2 ? s2.encounter : '(absent)') : 'n/a';
    void fresp;
  }
  // supplementary CLI check: the stored validation context edited N1 -> N2 in a scratch state (A-CLICTX)
  const tc = issued(x, 'eo', START, 'LD-cli');
  if (!tc) return { eo: { ...eo, 'cli.request': 'no request' }, same: {} };
  const snapFile = stateFiles(tc.dir).snap('snap-1');
  const s = read(snapFile);
  s.context.encounter = ENC.N2;
  fs.writeFileSync(snapFile, JSON.stringify(s, null, 2));
  const h = () => [stateFiles(tc.dir).requests, stateFiles(tc.dir).registry, snapFile].map(fileHash).join(',');
  const hb = h();
  const cr = respond(x, 'eo', tc.dir, CHART, [0, 4]);
  const outcome = cr.json && cr.json.outcome === 'rejected' ? `rejected ${cr.json.response.reason}` : cr.json ? cr.json.outcome : `exit ${cr.code}`;
  eo['cli.N1->N2'] = `${outcome} (exit ${cr.code}); requests, registry and snap-1 ${h() === hb ? 'unchanged' : 'CHANGED'}; ${fs.existsSync(stateFiles(tc.dir).snap('snap-2')) ? 'snap-2 written' : 'no snap-2'}`;

  // same-encounter controls (L6)
  const sm = {};
  const ts = issued(x, 'same', START, 'LD-n1');
  if (!ts) return { eo, same: { request: 'no request' } };
  const vs = validation(x, 'same', ts, ENC.N1);
  sm['N1->N1.validation'] = vText(vs);
  if (vs.outcome === 'accepted') {
    const c = acceptedChain(x, 'same', ts, vs, { N1: ENC.N1, N2: ENC.N2, unknown: ENC.unknown });
    sm['N1->N1.recordEncounter'] = c.recordEncounter;
    sm['N1->N1.b7'] = c.b7;
  } else { sm['N1->N1.recordEncounter'] = 'n/a'; sm['N1->N1.b7'] = 'n/a'; }
  sm['N1->N2.validation'] = vText(validation(x, 'same', ts, ENC.N2));
  sm['N1->unknown.validation'] = vText(validation(x, 'same', ts, ENC.unknown));
  return { eo, same: sm };
}

// ---------- 5. C8 (unchanged sketches) and edits on temporary copies

const firstLine = (r) => `${r.stderr}\n${r.stdout}`.split('\n').map((l) => l.trim()).find((l) => /^Compile: REFUSED|configuration error/.test(l)) ?? '';
function sketchCase(x) {
  ANSWER = null;
  const src = read(sketch(x));
  const nc = api.experimentalCompile(src);
  const pc = api.experimentalCompilePreview(src);
  const sp = pc.outcome === 'PreviewPackage' ? api.experimentalExecutePreviewWithSuppliedQueryResults(pc.package, new Map()) : null;
  const o = sp && sp.outcome === 'Executed' ? sp.outputs[EX[x].rec] : null;
  const reqRefusal = cli(['request', '--program', sketch(x), '--scenario', START, '--query', 'q.none', '--request-id', 'req-r9-sketch', '--state', state(`${x}-sketch`)], [1]);
  const rawRefusal = cli(['--program', sketch(x), '--scenario', START, '--preview'], [3]);
  const codes = nc.outcome === 'CompileFailure' ? nc.diagnostics.map((d) => d.code) : [];
  void firstLine;
  return {
    normalCompile: nc.outcome === 'CompileFailure' && new Set(codes).size === 1 ? `CompileFailure: ${codes.length} x ${codes[0]}` : `${nc.outcome}: ${codes.join(', ')}`,
    previewCompile: pc.outcome,
    suppliedPreview: sp && sp.outcome === 'Executed' ? 'Executed with an empty supplied map (the sketch has no query)' : `${sp ? sp.outcome : 'not run'}`,
    ...(o ? {
      applicability: comp(o.applicability), indicationLocal: comp(o.indicationLocal), indication: comp(o.indication), prerequisites: comp(o.prerequisites), exclusions: comp(o.exclusions),
      baseEligibility: base(o.baseEligibility), unresolvedComponents: o.unresolvedComponents, safety: 'marker' in o.safety ? marker(o.safety.marker) : `${o.safety.status}`, disposition: disp(o.disposition),
    } : {}),
    runnerRequest: `expected refusal: exit ${reqRefusal.code} (compile refused; nothing can be asked, so no answer can fill a hole)`,
    runnerRawPreview: `expected refusal: exit ${rawRefusal.code} (raw preview needs at least one query; R1-G2)`,
  };
}
function patched(x, patch) {
  const prog = read(PROGRAM.eo(x));
  const keys = patch.pointer.split('/').slice(1);
  let t = prog;
  for (const k of keys.slice(0, -1)) t = t[k];
  t[keys.at(-1)] = patch.value;
  prog.ppl.sourceStatus = `R9 EDIT COPY (temporary; ${patch.pointer}). ${prog.ppl.sourceStatus}`;
  const file = path.join(TMP, `${x}-eo-${patch.pointer.replaceAll('/', '_')}.ppl.json`);
  fs.writeFileSync(file, JSON.stringify(prog, null, 2));
  compiled(file); // exits 2 if the edit copy does not compile
  return file;
}

// ---------- 6. run everything

const results = { trial: 'R9', node: process.version, overrides: Object.keys(process.env).filter((k) => /^R9_/.test(k)).sort(), digests: {}, cases: {}, loops: {}, LD: {}, edits: {}, C8: {}, baselineVsR6: {}, crossArm: {}, sameEngineBehavior: {}, walkthrough: {} };
const mismatches = [];
function compare(check, expected, observed) {
  for (const [field, exp] of Object.entries(expected)) {
    if (!(field in observed)) { problems.coverage.push(`missing output field ${check}.${field}`); continue; }
    if (!same(exp, observed[field])) mismatches.push({ check: `${check}.${field}`, expected: exp, observed: observed[field] });
  }
  for (const field of Object.keys(observed)) if (!field.startsWith('_') && !(field in expected)) problems.coverage.push(`unpredicted output field ${check}.${field}`);
}
const diffFields = (a, b) => Object.keys(a).filter((k) => !k.startsWith('_') && !same(a[k], b[k]));

try {
  for (const c of CASES) if (!PRED.cases[c]) problems.coverage.push(`missing predicted case ${c}`);
  for (const c of Object.keys(PRED.cases)) if (!CASES.includes(c)) problems.coverage.push(`predicted case ${c} is not run by this harness`);
  for (const l of LOOPS) if (!PRED.loops[l]) problems.coverage.push(`missing predicted loop ${l}`);
  for (const x of Object.keys(EX)) {
    for (const arm of ['same', 'eo']) compiled(PROGRAM[arm](x));
    const obsDigest = Object.fromEntries(['same', 'eo'].map((arm) => [arm, null]));
    results.cases[x] = {};
    const descriptors = { same: new Set(), eo: new Set() };
    for (const c of CASES) {
      if (!PRED.cases[c]) continue;
      ANSWER = null;
      const pair = {};
      for (const arm of ['same', 'eo']) {
        const r = evaluate(x, arm, SCEN[c](x), c);
        pair[arm] = r.observed;
        if (r.descriptor) descriptors[arm].add(r.descriptor);
        if (r.raw.need.need.kind === 'evidence') obsDigest[arm] = r.raw.need.need.key.contractDigest.sha256;
        compare(`${x}.${c}.${arm}`, PRED.cases[c][arm], r.observed);
      }
      pair.differences = diffFields(pair.same, pair.eo);
      compare(`${x}.${c}`, { differences: PRED.cases[c].differences }, { differences: pair.differences });
      results.cases[x][c] = pair;
    }
    results.digests[x] = obsDigest;
    compare(`${x}.digests`, { same: PRED.digests[x].same, eo: PRED.digests[x].eo }, obsDigest);
    const desc = { same: [...descriptors.same], eo: [...descriptors.eo] };
    const descObserved = { sameAcrossArms: desc.same.length === 1 && same(desc.same, desc.eo), ...(x === 'gerd' ? { value: desc.same[0] } : {}) };
    compare(`${x}.descriptor`, { sameAcrossArms: true, ...(x === 'gerd' ? { value: PRED.descriptor.gerd } : {}) }, descObserved);
    results.crossArm[`${x}.descriptor`] = { ...descObserved, values: desc };

    // loops
    results.loops[x] = {};
    const loopSpec = { LA: [START, CHART, true], LB: [START, NO_CHART, false], LC: [SCEN.C4(x), CHART, false] };
    const r6view = {};
    for (const l of LOOPS) {
      const pair = {};
      for (const arm of ['same', 'eo']) {
        const [scn, chart, la] = loopSpec[l];
        const r = loop(x, arm, l, scn, chart, la ? laExtra(x, arm) : null);
        const pred = PRED.loops[l][arm];
        // compare only the predicted subset; the rest is kept for the R6 comparison and the walkthrough
        const obs = Object.fromEntries(Object.keys(r.observed).filter((k) => k in pred || k.startsWith('_')).map((k) => [k, r.observed[k]]));
        compare(`${x}.${l}.${arm}`, pred, obs);
        pair[arm] = obs;
        if (arm === 'same') r6view[l] = r.observed;
        if (l === 'LA' && arm === 'eo' && r.raw) results.walkthrough[x] = { answerRecord: { ...r.raw.answerRecord, key: { ...r.raw.answerRecord.key, localId: 'ANSWER' } }, attributionAfter: attribution(r.raw.after.need.queryEvidence) };
      }
      pair.differences = diffFields(pair.same, pair.eo);
      compare(`${x}.${l}`, { differences: PRED.loops[l].differences }, { differences: pair.differences });
      results.loops[x][l] = pair;
    }
    const crossLA = { answerRecordSameAcrossArms: results.loops[x].LA.same._answerRecordJson !== undefined && results.loops[x].LA.same._answerRecordJson === results.loops[x].LA.eo._answerRecordJson };
    compare(`${x}.LA.crossArm`, PRED.loops.LA.crossArm, crossLA);
    results.crossArm[`${x}.LA`] = crossLA;
    for (const arm of ['same', 'eo']) delete results.loops[x].LA[arm]._answerRecordJson;

    // LD
    results.LD[x] = ld(x);
    for (const arm of ['same', 'eo']) compare(`${x}.LD.${arm}`, PRED.LD[arm], results.LD[x][arm]);

    // baseline arm against R6's retained results (C1-C5b and the two loops)
    results.baselineVsR6[x] = {};
    for (const c of ['C1', 'C2', 'C3', 'C4', 'C5a', 'C5b']) {
      const exp = Object.fromEntries(R6_FIELDS.map((f) => [f, R6RES.cases[x][c][f]]));
      const obs = Object.fromEntries(R6_FIELDS.map((f) => [f, results.cases[x][c].same[f]]));
      compare(`${x}.R6.${c}`, exp, obs);
      results.baselineVsR6[x][c] = diffFields(exp, obs);
    }
    for (const [l, c] of [['LA', 'C6'], ['LB', 'C7']]) {
      const exp = R6RES.cases[x][c];
      const obs = Object.fromEntries(Object.keys(exp).map((f) => [f, r6view[l][f]]));
      compare(`${x}.R6.${c}`, exp, obs);
      results.baselineVsR6[x][c] = diffFields(exp, obs);
    }

    // C8: the unchanged sketches
    const s8 = sketchCase(x);
    compare(`${x}.C8`, R6RES.cases[x].C8, s8);
    results.C8[x] = s8;

    // edits on temporary copies of the episode-only program
    results.edits[x] = {};
    for (const xid of ['X1', 'X2']) {
      const spec = PRED.edits[xid];
      const file = patched(x, spec.patch);
      const changed = {};
      for (const c of spec.cases) {
        ANSWER = null;
        const j = cli(['request', '--program', file, '--scenario', SCEN[c](x), '--query', EX[x].q, '--request-id', `req-r9-${x}-${xid}-${c}`, '--state', state(`${x}-${xid}-${c}`)], [0, 4]).json;
        const e = evaluate(x, 'eo', SCEN[c](x), `${xid}-${c}-ref`); // reference: the unedited copy, same input
        const reqRecord = j.outcome === 'requested' ? read(stateFiles(state(`${x}-${xid}-${c}`)).requests)[0] : null;
        const o = j.execution.outputs[EX[x].rec];
        const edited = {
          request: outcomeLabel(j), originEncounter: origin(reqRecord), admissibility: admissibility(compiled(file), EX[x].q, scenarioInput(read(SCEN[c](x))).input), query: evidence(j.need.queryEvidence.evidence),
          attribution: attribution(j.need.queryEvidence), need: need(j.need.need), needKey: needKey(j.need.need, x), predicate: predicate(j.execution.outputs[EX[x].p]),
          applicability: comp(o.applicability), indication: comp(o.indication), prerequisites: comp(o.prerequisites), exclusions: comp(o.exclusions),
          baseEligibility: base(o.baseEligibility), unresolvedComponents: o.unresolvedComponents, disposition: disp(o.disposition),
        };
        const d = {};
        for (const k of diffFields(e.observed, edited)) {
          const keyOnlyDigest = k === 'needKey' && edited.needKey !== 'none' && e.observed.needKey !== 'none' && edited.needKey.replace(/contractDigest:[^,]*/, '') === e.observed.needKey.replace(/contractDigest:[^,]*/, '');
          d[k] = keyOnlyDigest ? 'digest only' : edited[k];
        }
        if (xid === 'X1') {
          const strip = (exec) => { const t = JSON.parse(JSON.stringify(exec)); delete t.outputs[EX[x].rec].action.text; return t; };
          if (!same(strip(j.execution), strip(e.raw.execution)) || j.execution.outputs[EX[x].rec].action.text !== spec.patch.value) d.executionOutsideActionText = 'differs';
        }
        if (Object.keys(d).length) changed[c] = d;
      }
      results.edits[x][xid] = { changed };
      compare(`${x}.${xid}`, { changed: spec.expect.changed }, { changed });
    }
  }
  for (const k of [...CASES, ...LOOPS]) {
    const src = CASES.includes(k) ? results.cases : results.loops;
    results.sameEngineBehavior[k] = same(src.gerd[k], src.uti[k]);
  }
  results.sameEngineBehavior.LD = same(results.LD.gerd, results.LD.uti);
  for (const xid of ['X1', 'X2']) results.sameEngineBehavior[xid] = same(results.edits.gerd[xid], results.edits.uti[xid]);
  results.sameEngineBehavior.C8 = same(Object.keys(results.C8.gerd), Object.keys(results.C8.uti));
} catch (e) {
  fs.rmSync(TMP, { recursive: true, force: true });
  if (e instanceof ExecutionFailure) { console.error(`R9: EXECUTION FAILURE: ${e.message}`); process.exit(3); }
  console.error('R9: EXECUTION FAILURE (unexpected exception)'); console.error(e); process.exit(3);
}
checkProtected('after');

// ---------- 7. deviations: each pinned to its exact expected/observed pair

for (const [x, v] of Object.entries(results.sameEngineBehavior)) if (!v) mismatches.push({ check: `sameEngineBehavior.${x}`, expected: true, observed: false });
// F2 (R9 review): only a structurally complete explanation can explain a mismatch or be stale.
const VALID = [];
(Array.isArray(DEV) ? DEV : [DEV]).forEach((d, i) => {
  const why = invalidReasons(d);
  if (why.length) problems.deviations.push(`deviations.json explanations[${i}] (${d && typeof d.check === 'string' ? d.check : 'no check'}): ${why.join('; ')}`);
  else VALID.push(d);
});
const matches = (d, m) => d.check === m.check && same(d.expected, m.expected) && same(d.observed, m.observed);
const pinned = (m) => VALID.find((d) => matches(d, m));
const stale = VALID.filter((d) => !mismatches.some((m) => matches(d, m))).map((d) => d.check);
results.calls = calls;
results.exitChecks = exitChecks;
results.mismatches = mismatches.map((m) => ({ ...m, explanation: pinned(m) ? { classification: pinned(m).classification, contract: pinned(m).contract } : null }));
results.staleExplanations = stale;
results.problems = problems;
const allProblems = Object.values(problems).flat();
const unexplainedAll = mismatches.filter((m) => !pinned(m));
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(results, null, 2) + '\n');

const md = ['# R9 trial results (generated by trial.js; do not edit)', '', `Node ${process.version}; ${calls} runner calls. Arms: same = R6 companion, eo = R9 episode-only copy.`, ''];
const cell = (v) => JSON.stringify(v).replaceAll('|', '\\|');
for (const x of Object.keys(EX)) {
  md.push(`## ${x.toUpperCase()}`, '');
  for (const c of CASES) {
    const r = results.cases[x][c];
    if (!r) continue;
    md.push(`### ${c}: ${PRED.cases[c].title}`, '', `Differences (same → eo): ${r.differences.join(', ') || 'none'}`, '', '| Field | same | eo |', '|---|---|---|');
    for (const f of Object.keys(r.same)) md.push(`| ${f} | ${cell(r.same[f])} | ${same(r.same[f], r.eo[f]) ? '=' : cell(r.eo[f])} |`);
    md.push('');
  }
  for (const l of LOOPS) {
    const r = results.loops[x][l];
    md.push(`### ${l}: ${PRED.loops[l].title}`, '', '| Field | same | eo |', '|---|---|---|');
    for (const f of Object.keys(r.eo)) md.push(`| ${f} | ${cell(r.same[f])} | ${same(r.same[f], r.eo[f]) ? '=' : cell(r.eo[f])} |`);
    md.push('');
  }
  md.push('### LD (D-R7-5(a) contrasts; engine-level validation over runner-issued requests)', '', '| Check | Result |', '|---|---|');
  for (const arm of ['eo', 'same']) for (const [k, v] of Object.entries(results.LD[x][arm])) md.push(`| ${arm} ${k} | ${cell(v)} |`);
  md.push('', `Edits: X1 changed ${cell(results.edits[x].X1.changed)}; X2 changed ${cell(results.edits[x].X2.changed)}`, '');
}
md.push('## Deviations', '', mismatches.length === 0 ? 'None.' : '', ...results.mismatches.map((m) => `- \`${m.check}\`: predicted ${cell(m.expected)}, observed ${cell(m.observed)}. ${m.explanation ? `Explained (${m.explanation.classification}).` : '**UNEXPLAINED**'}`));
md.push('', `Same engine behavior (GERD = UTI): ${cell(results.sameEngineBehavior)}`, '', `Problems: ${allProblems.length === 0 ? 'none' : allProblems.join('; ')}`);
fs.writeFileSync(path.join(OUT_DIR, 'results.md'), md.join('\n') + '\n');

fs.rmSync(TMP, { recursive: true, force: true });
console.log(`R9: ${calls} runner calls; ${mismatches.length} prediction mismatches (${unexplainedAll.length} unexplained); ${stale.length} stale explanations; ${allProblems.length} problems.`);
for (const m of unexplainedAll) console.log(`  UNEXPLAINED ${m.check}: predicted ${JSON.stringify(m.expected)}, observed ${JSON.stringify(m.observed)}`);
for (const s of stale) console.log(`  STALE explanation ${s}`);
for (const [k, v] of Object.entries(problems)) for (const p of v) console.log(`  PROBLEM (${k}) ${p}`);
process.exit(unexplainedAll.length || stale.length || allProblems.length ? 1 : 0);
