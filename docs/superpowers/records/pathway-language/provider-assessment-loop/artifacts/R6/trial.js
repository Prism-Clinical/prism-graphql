#!/usr/bin/env node
/**
 * R6 — bounded source-grounded Recommendation trial. EXPERIMENTAL, NONCLINICAL engineering trial.
 *
 * Runs cases C1–C8 and edits X1/X2 (predictions.json) for the GERD and UTI examples through the
 * real compiled runner (`run` from try/try-ppl: plain, request and respond) and public APIs
 * (compile, compilePreview, supplied-results preview). Compares each observation with
 * predictions.json, which was committed before any execution and is never written here.
 *
 * Usage (Node 20+, after `npm ci` in libs/pathway-language):  node trial.js
 * Builds the package into a fresh temporary directory first (no existing dist/ is ever loaded).
 * Writes results.json and results.md next to this file (deterministic: no paths or times).
 * Exit 0: every observation matched its prediction or has an explanation in deviations.json.
 * Exit 1: unexplained deviation, stale explanation, failed source/structure check, or a protected file changed.
 * Exit 2: build or companion compilation failed (nothing run, no results written).
 * Exit 3: execution failure (an exception, an internal-defect exit or an unexpected runner exit).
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
const PA = path.resolve(HERE, '..', '..');
const ACCEPTED_BASE = '0473d49'; // R5 accepted; protected inputs must equal this commit
const PREDICTIONS_COMMIT = 'a7c484a'; // predictions, companions and scenarios as committed before execution
const rel = (p) => path.relative(REPO, p);
const PROTECTED = [
  path.join(PA, 'artifacts/R1'), path.join(PA, 'artifacts/A1'), path.join(PA, '../corpus'), path.join(PA, '../programs'),
  path.join(LIB, 'try'),
].map(rel);
// M4-F1: exactly these two tracked documentation files (by exact name) are exempt from the tracked-file comparison with
// ACCEPTED_BASE. Neither is read by this trial or by the runner (M3 edited both after R5; see
// merge-readiness/artifacts/M4-F1.md). Every other protected file, and untracked-file detection, is unchanged.
const DOC_ONLY = [path.join(PA, '../corpus/README.md'), path.join(LIB, 'try/README.md')].map(rel);
const PRE_EXECUTION = ['predictions.json', 'gerd-education.companion.ppl.json', 'uti-education.companion.ppl.json', 'scenarios', 'mapping.md'].map((f) => rel(path.join(HERE, f)));

const EX = {
  gerd: { rec: 'r.gerd.small-frequent-meals', q: 'q.gerd.clinician-reported', p: 'p.gerd.clinician-reported', code: 'gerd-clinician-reported', pkg: 'trial.r6.gerd.education-companion', sketchPkg: 'gerd-pregnancy.education.small-frequent-meals' },
  uti: { rec: 'r.uti.hydration-education', q: 'q.uti.clinician-reported', p: 'p.uti.clinician-reported', code: 'uti-clinician-reported', pkg: 'trial.r6.uti.education-companion', sketchPkg: 'uti-pregnancy.education.hydration' },
};
const companion = (x) => path.join(HERE, `${x}-education.companion.ppl.json`);
const sketch = (x) => path.join(PA, `artifacts/R1/${x}-education.sketch.ppl.json`);
const START = path.join(LIB, 'try/assess/start.json');
const ACTOR = path.join(LIB, 'try/assess/actor.json');
const CHART = path.join(LIB, 'try/assess/chart-snap-2.json');
const NO_CHART = path.join(LIB, 'try/assess/no-chart-snap-2.json');
const SCEN = { C2: 'affirmed', C3: 'denied', C4: 'conflicting', C5a: 'patient-report', C5b: 'other-encounter' };
const scenarioOf = (x, c) => (c === 'C1' ? START : path.join(HERE, 'scenarios', x, `${SCEN[c]}.json`));
const CASES = ['C1', 'C2', 'C3', 'C4', 'C5a', 'C5b'];

const PRED = JSON.parse(fs.readFileSync(path.join(HERE, 'predictions.json'), 'utf8'));
const DEV = JSON.parse(fs.readFileSync(path.join(HERE, 'deviations.json'), 'utf8')).explanations;
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha = (b) => createHash('sha256').update(b).digest('hex');

class ExecutionFailure extends Error {}
const problems = []; // non-prediction failures (exit 1)

// ---------- 0. protected inputs equal the accepted base; pre-execution files equal their commit

// Every tracked path that differs from `commit` must be exactly one of `exempt` (NUL-delimited names, exact
// equality: a README replaced by a directory shows up as its descendants and is rejected).
function gitUnchanged(commit, paths, exempt = []) {
  const allowed = new Set(exempt);
  const r = spawnSync('git', ['-C', REPO, 'diff', '--no-renames', '--name-only', '-z', commit, '--', ...paths], { encoding: 'utf8' });
  const changed = r.status === 0 ? r.stdout.split('\0').slice(0, -1) : null;
  const u = spawnSync('git', ['-C', REPO, 'ls-files', '--others', '--exclude-standard', '--', ...paths], { encoding: 'utf8' });
  return changed !== null && changed.every((f) => allowed.has(f)) && u.status === 0 && u.stdout.trim() === ''; // any git failure counts as changed
}
function checkProtected(when) {
  if (!gitUnchanged(ACCEPTED_BASE, PROTECTED, DOC_ONLY)) problems.push(`${when}: protected inputs differ from ${ACCEPTED_BASE}: ${PROTECTED.join(', ')}`);
  if (!gitUnchanged(PREDICTIONS_COMMIT, PRE_EXECUTION)) problems.push(`${when}: predictions/companions/scenarios/mapping differ from the pre-execution commit ${PREDICTIONS_COMMIT}`);
}
checkProtected('before');

// ---------- 1. fresh build (never an existing dist/)

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'r6-trial-'));
const OUT = path.join(TMP, 'dist');
const b = spawnSync(path.join(LIB, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.build.json', '--outDir', OUT], { cwd: LIB, encoding: 'utf8' });
if (b.error || b.status !== 0) {
  console.error(`R6: build failed (${b.error ? b.error.message : `tsc exited ${b.status}`}); nothing run, no results written.\n${b.stdout ?? ''}${b.stderr ?? ''}`);
  process.exit(2);
}
fs.symlinkSync(path.join(LIB, 'node_modules'), path.join(TMP, 'node_modules'), 'dir'); // runtime dependency resolution only
const api = require(path.join(OUT, 'index.js'));
const { run } = require(path.join(OUT, 'try/try-ppl.js'));

// ---------- 2. source pins and same-structure check (no execution)

for (const x of Object.keys(EX)) {
  const prog = read(companion(x));
  for (const r of prog.references) {
    const file = path.resolve(HERE, r.file);
    const buf = fs.readFileSync(file);
    if (sha(buf) !== r.sha256) problems.push(`${x}: ${r.id} sha256 mismatch`);
    const lines = buf.toString('utf8').split('\n');
    for (const [n, q] of Object.entries(r.quote)) if (lines[Number(n) - 1] !== q) problems.push(`${x}: ${r.id} line ${n} does not match the corpus`);
  }
  const sk = read(sketch(x));
  if (JSON.stringify(sk.nodes[0].action) !== JSON.stringify(prog.nodes[2].action) || JSON.stringify(sk.references[0]) !== JSON.stringify(prog.references[0]))
    problems.push(`${x}: companion action or action reference differs from the accepted sketch`);
}
const FREE_TEXT = new Set(['sourceStatus', 'rationale', 'prompt', 'text', 'quote', 'file', 'sha256', 'lines', 'description']);
function shape(x) {
  const e = EX[x];
  const subst = new Map([[e.rec, 'REC'], [e.q, 'Q'], [e.p, 'P'], [e.code, 'CODE'], [e.pkg, 'PKG'], [`trial-vs/r6-${e.code}@0`, 'VS'], [read(companion(x)).references[0].id, 'SRC'], [read(companion(x)).references[1].id, 'CTX']]);
  // The value-set ID is also an object key, which a replacer cannot rename; replace it as a whole JSON string.
  return JSON.stringify(read(companion(x)), (k, v) => (FREE_TEXT.has(k) ? undefined : typeof v === 'string' && subst.has(v) ? subst.get(v) : v)).replaceAll(JSON.stringify(`trial-vs/r6-${e.code}@0`), '"VS"');
}
const sameStructure = shape('gerd') === shape('uti');
if (!sameStructure) problems.push('the two companions differ in structure (beyond identifiers and free text)');

// ---------- 3. projections into the prediction notation

let ANSWER = null; // the s-assess record key localId of the current loop, mapped to "ANSWER"
const label = (n) => `${n.revision.source}/${n.revision.source === 's-assess' && n.revision.localId === ANSWER ? 'ANSWER' : n.revision.localId}@${n.revision.revision}`;
const ids = (xs) => `[${xs.map(label).join(', ')}]`;
const evidence = (e) => (e.status === 'Known' ? `Known(${e.value}) supporting ${ids(e.supportingEvidenceIds)}` : `Unresolved(${e.causes.join(', ')}) candidates ${ids(e.candidateEvidenceIds)}`);
const marker = (m) => `Marker[${m.holes.join(', ')}]`;
const comp = (c) => ('marker' in c ? marker(c.marker) : c.decision.value === 'Unknown' ? `Unknown(${c.decision.causes.join(', ')}) candidates ${ids(c.candidateEvidenceIds)}` : `${c.decision.value} supporting ${ids(c.supportingEvidenceIds)}`);
const base = (v) => ('marker' in v ? marker(v.marker) : v.value === 'Unknown' ? `Unknown(${v.causes.join(', ')})` : v.value);
const disp = (d) => ('marker' in d ? marker(d.marker) : `${d.value}/${d.reason}${d.qualifications.length ? `[${d.qualifications.join(', ')}]` : ''}`);
const need = (n) => (n.kind === 'evidence' ? `evidence[${n.causes.join(', ')}]` : n.kind);
const recProjection = (o) => ({
  applicability: comp(o.applicability), indication: comp(o.indication), prerequisites: comp(o.prerequisites), exclusions: comp(o.exclusions),
  baseEligibility: base(o.baseEligibility), unresolvedComponents: o.unresolvedComponents, disposition: disp(o.disposition),
});

// ---------- 4. runner driving

let calls = 0;
function cli(argv, expectCodes) {
  calls++;
  let r;
  try { r = run([...argv, '--json'], LIB); } catch (e) { throw new ExecutionFailure(`runner threw on ${argv[0]}: ${e.message}`); }
  if (!expectCodes.includes(r.code)) throw new ExecutionFailure(`runner exit ${r.code} (expected one of ${expectCodes}) for ${argv.filter((a) => !a.startsWith('/')).join(' ')}: ${(r.stderr || r.stdout).slice(0, 400)}`);
  let json = null;
  try { json = JSON.parse(r.stdout); } catch { /* refusals print text */ }
  return { code: r.code, json, stderr: r.stderr, stdout: r.stdout };
}
const state = (name) => path.join(TMP, 'state', name);
/** The line stating the refusal (the runner prints a banner first). */
const firstLine = (r) => `${r.stderr}\n${r.stdout}`.split('\n').map((l) => l.trim()).find((l) => /^Compile: REFUSED|configuration error/.test(l)) ?? '';
const OUTCOME = { requested: 'requested (exit 0)', 'no-request': 'no-request (exit 4)', accepted: 'accepted (exit 0)' };

function request(x, program, scenario, tag) {
  const r = cli(['request', '--program', program, '--scenario', scenario, '--query', EX[x].q, '--request-id', `req-r6-${x}-${tag}`, '--state', state(`${x}-${tag}`)], [0, 4]);
  return r.json;
}
function evaluateCase(x, program, c, tag) {
  ANSWER = null;
  const j = request(x, program, scenarioOf(x, c), tag);
  return {
    observed: { request: OUTCOME[j.outcome], query: evidence(j.need.queryEvidence.evidence), need: need(j.need.need), ...recProjection(j.execution.outputs[EX[x].rec]) },
    raw: j,
  };
}
function loop(x, tag, chart) {
  ANSWER = null;
  const req = request(x, companion(x), START, tag);
  const dir = state(`${x}-${tag}`);
  const respFile = path.join(dir, 'response.json');
  const resp = read(respFile);
  resp.answer = 'affirmed';
  fs.writeFileSync(respFile, JSON.stringify(resp, null, 2));
  const r = cli(['respond', '--program', companion(x), '--state', dir, '--response', respFile, '--actor', ACTOR, '--next-snapshot', 'snap-2', '--chart-statements', chart], [0]).json;
  const snap2 = read(path.join(dir, 'snapshots', 'snap-2.json'));
  const answers = snap2.records.filter((rec) => rec.key.source === 's-assess');
  if (answers.length !== 1) throw new ExecutionFailure(`${x} ${tag}: expected one s-assess record in snap-2, found ${answers.length}`);
  const a = answers[0];
  ANSWER = a.key.localId;
  const rec = (side) => r.reevaluation[side].execution.outputs[EX[x].rec];
  const findings = Object.keys(r.reevaluation.after.execution.outputs).filter((k) => r.reevaluation.after.execution.outputs[k] && 'status' in r.reevaluation.after.execution.outputs[k]);
  const observed = {
    request: OUTCOME[req.outcome],
    needBefore: need(req.need.need),
    respond: OUTCOME[r.outcome],
    recordedAssertion: a.assertion,
    record: `s-assess/${a.key.localId === ANSWER ? 'ANSWER' : a.key.localId}@${a.revision}, ${a.assertionKind}, concept ${a.concept.system}/${a.concept.code === EX[x].code ? '<code>' : a.concept.code}, episode ${a.episode}, encounter ${a.encounter}, author ${a.author.actor}, provenance.acquisition = ${a.provenance.acquisition === req.request.requestId ? 'request id' : a.provenance.acquisition}, provenance.sourceRecordRef = ${a.provenance.sourceRecordRef === resp.responseId ? 'response id' : a.provenance.sourceRecordRef}`,
    transition: `${r.transition.parent} -> ${r.transition.child}`,
    snap2Coverage: snap2.coverage.map((c) => `${c.sources.join(',')} ${c.status} by ${c.attestedBy}`),
    queryBefore: evidence(r.reevaluation.before.need.queryEvidence.evidence),
    queryAfter: evidence(r.reevaluation.after.need.queryEvidence.evidence),
    needAfter: need(r.reevaluation.after.need.need),
    findings: findings.length === 0 ? 'none declared (the companions have no Finding)' : findings.join(', '),
    indicationBefore: comp(rec('before').indication),
    indicationAfter: comp(rec('after').indication),
    dispositionBefore: disp(rec('before').disposition),
    dispositionAfter: disp(rec('after').disposition),
  };
  return { observed, raw: { response: r.response, entry: r.transition.entry, answerRecord: a, snap2Coverage: snap2.coverage, before: r.reevaluation.before, after: r.reevaluation.after } };
}
/** The C6 loop again in text mode, for presentation evidence only (paths replaced). */
function textLoop(x) {
  const dir = state(`${x}-text`);
  calls++;
  const q = run(['request', '--program', companion(x), '--scenario', START, '--query', EX[x].q, '--request-id', `req-r6-${x}-text`, '--state', dir], LIB);
  if (q.code !== 0) throw new ExecutionFailure(`text request exit ${q.code}`);
  const respFile = path.join(dir, 'response.json');
  const resp = read(respFile);
  resp.answer = 'affirmed';
  fs.writeFileSync(respFile, JSON.stringify(resp, null, 2));
  calls++;
  const r = run(['respond', '--program', companion(x), '--state', dir, '--response', respFile, '--actor', ACTOR, '--next-snapshot', 'snap-2', '--chart-statements', CHART], LIB);
  if (r.code !== 0) throw new ExecutionFailure(`text respond exit ${r.code}`);
  return r.stdout.replaceAll(TMP, '<tmp>').replaceAll(REPO, '<repo>').split('\n');
}
function sketchCase(x) {
  ANSWER = null;
  const src = read(sketch(x));
  const nc = api.experimentalCompile(src);
  const pc = api.experimentalCompilePreview(src);
  const sp = pc.outcome === 'PreviewPackage' ? api.experimentalExecutePreviewWithSuppliedQueryResults(pc.package, new Map()) : null;
  const o = sp && sp.outcome === 'Executed' ? sp.outputs[EX[x].rec] : null;
  const reqRefusal = cli(['request', '--program', sketch(x), '--scenario', START, '--query', 'q.none', '--request-id', 'req-r6-sketch', '--state', state(`${x}-sketch`)], [1]);
  const rawRefusal = cli(['--program', sketch(x), '--scenario', START, '--preview'], [3]);
  const codes = nc.outcome === 'CompileFailure' ? nc.diagnostics.map((d) => d.code) : [];
  const observed = {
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
  return { observed, raw: { output: o, diagnostics: nc.outcome === 'CompileFailure' ? nc.diagnostics : null, requestRefusal: firstLine(reqRefusal), rawPreviewRefusal: firstLine(rawRefusal) } };
}

// ---------- 5. edits on temporary copies

function patched(x, patch) {
  const prog = read(companion(x));
  const keys = patch.pointer.split('/').slice(1);
  let t = prog;
  for (const k of keys.slice(0, -1)) t = t[k];
  t[keys.at(-1)] = patch.value;
  prog.ppl.sourceStatus = `R6 EDIT COPY (temporary; ${patch.pointer}). ${prog.ppl.sourceStatus}`;
  const file = path.join(TMP, `${x}-${patch.pointer.replaceAll('/', '_')}.ppl.json`);
  fs.writeFileSync(file, JSON.stringify(prog, null, 2));
  if (api.experimentalCompile(prog).outcome !== 'Compiled') {
    console.error(`R6: edit copy ${patch.pointer} of ${x} does not compile; stopping, no results written.`);
    process.exit(2);
  }
  return file;
}
const strip = (exec, x) => { const o = JSON.parse(JSON.stringify(exec)); delete o.outputs[EX[x].rec].action.text; return o; };

// ---------- 6. run everything

const results = { trial: 'R6', node: process.version, cases: {}, edits: {}, sameEngineBehavior: {}, sameStructure, walkthrough: {} };
const mismatches = [];
function compare(x, id, expected, observed) {
  for (const [field, exp] of Object.entries(expected)) {
    const act = observed[field];
    const ok = JSON.stringify(exp) === JSON.stringify(act);
    if (!ok) mismatches.push({ check: `${x}.${id}.${field}`, expected: exp, actual: act ?? null });
  }
}
try {
  for (const x of Object.keys(EX)) if (api.experimentalCompile(read(companion(x))).outcome !== 'Compiled') {
    console.error(`R6: companion ${x} does not compile; stopping, no results written.`);
    process.exit(2);
  }
  const baseline = {};
  for (const x of Object.keys(EX)) {
    results.cases[x] = {};
    baseline[x] = {};
    for (const c of CASES) {
      const r = evaluateCase(x, companion(x), c, c);
      baseline[x][c] = r;
      results.cases[x][c] = r.observed;
      compare(x, c, PRED.cases[c].expect, r.observed);
    }
    const l6 = loop(x, 'C6', CHART);
    results.cases[x].C6 = l6.observed;
    compare(x, 'C6', PRED.cases.C6.expect, l6.observed);
    const l7 = loop(x, 'C7', NO_CHART);
    results.cases[x].C7 = l7.observed;
    compare(x, 'C7', PRED.cases.C7.expect, l7.observed);
    const s8 = sketchCase(x);
    results.cases[x].C8 = s8.observed;
    compare(x, 'C8', PRED.cases.C8.expect, s8.observed);

    // walkthrough material: real outputs of the C6 loop (after) and the C8 sketch
    ANSWER = l6.raw.answerRecord.key.localId;
    const after = l6.raw.after.execution;
    results.walkthrough[x] = {
      answerRecord: { ...l6.raw.answerRecord, key: { ...l6.raw.answerRecord.key, localId: 'ANSWER' } },
      queryAfter: { evidence: evidence(l6.raw.after.need.queryEvidence.evidence), attribution: l6.raw.after.need.queryEvidence.trace.attribution },
      action: after.outputs[EX[x].rec].action,
      identity: after.outputs[EX[x].rec].identity,
      traceAfter: after.trace.filter((e) => e.output.startsWith(`${EX[x].rec}.`) || e.output === EX[x].p).map((e) => ({ output: e.output, source: e.source, result: e.result, because: e.because, steps: e.steps.map((s) => `${s.form} ${s.source}${s.uses && s.uses.length ? ` uses ${s.uses.join(',')}` : ''}`) })),
      actionSource: (() => { const pkg = api.experimentalCompile(read(companion(x))).package; return after.outputs[EX[x].rec].action.cites.map((id) => { const r = pkg.references.find((ref) => ref.id === id); return { id, lines: r.lines, location: r.location, actionLine: Object.entries(r.quote).find(([, q]) => q.includes(after.outputs[EX[x].rec].action.text)) }; }); })(),
      exclusionReasons: Object.fromEntries(['C5a', 'C5b'].map((c) => [c, baseline[x][c].raw.need.queryEvidence.trace.attribution.map((a) => ({ cause: a.cause, stage: a.stage, reason: a.reason }))])),
      respondText: textLoop(x),
      sketchDiagnostics: s8.raw.diagnostics && s8.raw.diagnostics.map((d) => `${d.code} at ${d.location}`),
      refusals: { request: s8.raw.requestRefusal, rawPreview: s8.raw.rawPreviewRefusal },
    };

    // edits
    results.edits[x] = {};
    for (const xid of ['X1', 'X2']) {
      const spec = PRED.edits[xid];
      const file = patched(x, spec.patch);
      const out = { changed: {}, unchangedCases: [] };
      for (const c of spec.cases) {
        const e = evaluateCase(x, file, c, `${xid}-${c}`);
        const o = baseline[x][c];
        if (xid === 'X1') {
          const sameOutputs = JSON.stringify(strip(e.raw.execution, x)) === JSON.stringify(strip(o.raw.execution, x));
          const textChanged = e.raw.execution.outputs[EX[x].rec].action.text === spec.patch.value;
          const sameNeed = JSON.stringify(e.raw.need) === JSON.stringify(o.raw.need);
          if (sameOutputs && textChanged && sameNeed) out.unchangedCases.push(c);
          else out.changed[c] = { sameOutputsAndTraceExceptText: sameOutputs, textChanged, sameQueryEvidenceAndNeed: sameNeed };
        } else {
          const diff = Object.fromEntries(Object.keys(e.observed).filter((k) => JSON.stringify(e.observed[k]) !== JSON.stringify(o.observed[k])).map((k) => [k, e.observed[k]]));
          const sameExec = JSON.stringify(e.raw.execution) === JSON.stringify(o.raw.execution);
          if (Object.keys(diff).length === 0 && sameExec) out.unchangedCases.push(c);
          else out.changed[c] = Object.keys(diff).length ? diff : { executionDiffersOutsideProjection: true };
        }
      }
      results.edits[x][xid] = out;
      if (xid === 'X1') compare(x, 'X1', { unchangedCases: spec.cases, changed: {} }, out);
      else compare(x, 'X2', { changed: spec.expect.changes, unchangedCases: spec.cases.filter((c) => !(c in spec.expect.changes)) }, out);
    }
  }
  for (const c of [...CASES, 'C6', 'C7', 'C8']) results.sameEngineBehavior[c] = JSON.stringify(results.cases.gerd[c]) === JSON.stringify(results.cases.uti[c]);
  for (const xid of ['X1', 'X2']) results.sameEngineBehavior[xid] = JSON.stringify(results.edits.gerd[xid]) === JSON.stringify(results.edits.uti[xid]);
  for (const [k, v] of Object.entries(results.sameEngineBehavior)) if (!v) problems.push(`GERD and UTI differ in ${k}`);
} catch (e) {
  if (e instanceof ExecutionFailure) { console.error(`R6: EXECUTION FAILURE: ${e.message}`); process.exit(3); }
  console.error('R6: EXECUTION FAILURE (unexpected exception)'); console.error(e); process.exit(3);
}
checkProtected('after');

// ---------- 7. deviations: every mismatch explained, no stale explanation

const explained = (m) => DEV[m.check] ?? DEV[m.check.split('.').slice(1).join('.')];
const unexplained = mismatches.filter((m) => !explained(m));
const used = new Set(mismatches.flatMap((m) => [m.check, m.check.split('.').slice(1).join('.')]));
const stale = Object.keys(DEV).filter((k) => !used.has(k));
results.calls = calls;
results.mismatches = mismatches.map((m) => ({ ...m, explanation: explained(m) ?? null }));
results.staleExplanations = stale;
results.problems = problems;
fs.writeFileSync(path.join(HERE, 'results.json'), JSON.stringify(results, null, 2) + '\n');

const md = ['# R6 trial results (generated by trial.js; do not edit)', '', `Node ${process.version}; ${calls} runner calls; companions same structure: ${sameStructure}.`, ''];
for (const [id, c] of Object.entries(PRED.cases)) {
  md.push(`## ${id}: ${c.title}`, '', '| Field | Predicted | GERD actual | UTI actual |', '|---|---|---|---|');
  for (const [f, exp] of Object.entries(c.expect)) {
    const g = results.cases.gerd[id][f]; const u = results.cases.uti[id][f];
    const mark = (a) => (JSON.stringify(a) === JSON.stringify(exp) ? '=' : `**${JSON.stringify(a ?? null)}**`);
    md.push(`| ${f} | ${JSON.stringify(exp).replaceAll('|', '\\|')} | ${mark(g).replaceAll('|', '\\|')} | ${mark(u).replaceAll('|', '\\|')} |`);
  }
  md.push('');
}
md.push('## Edits', '');
for (const x of Object.keys(EX)) for (const xid of ['X1', 'X2']) md.push(`- ${x} ${xid}: unchanged ${JSON.stringify(results.edits[x][xid].unchangedCases)}; changed ${JSON.stringify(results.edits[x][xid].changed)}`);
md.push('', '## Deviations', '', mismatches.length === 0 ? 'None.' : '', ...results.mismatches.map((m) => `- \`${m.check}\`: predicted ${JSON.stringify(m.expected)}, actual ${JSON.stringify(m.actual)}. ${m.explanation ?? '**UNEXPLAINED**'}`));
md.push('', `Same engine behavior (GERD = UTI per case): ${JSON.stringify(results.sameEngineBehavior)}`, '', `Problems: ${problems.length === 0 ? 'none' : problems.join('; ')}`);
fs.writeFileSync(path.join(HERE, 'results.md'), md.join('\n') + '\n');

fs.rmSync(TMP, { recursive: true, force: true });
console.log(`R6: ${calls} runner calls; ${mismatches.length} prediction mismatches (${unexplained.length} unexplained); ${stale.length} stale explanations; ${problems.length} problems.`);
for (const m of unexplained) console.log(`  UNEXPLAINED ${m.check}: predicted ${JSON.stringify(m.expected)}, actual ${JSON.stringify(m.actual)}`);
for (const s of stale) console.log(`  STALE explanation ${s}`);
for (const p of problems) console.log(`  PROBLEM ${p}`);
process.exit(unexplained.length || stale.length || problems.length ? 1 : 0);
