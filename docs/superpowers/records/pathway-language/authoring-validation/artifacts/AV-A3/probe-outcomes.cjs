#!/usr/bin/env node
'use strict';
// AV-A3 evidence helper: shows that every expected value in this slice's examples can be READ from an
// existing evaluator result, by running the cases through the existing runner (`try:ppl`, including its
// request/respond workflow) and experimentalQueryNeed. It is not the executor (AV-B6) or the comparator
// (AV-B7): no report format, verdict, scope policy or measure, only "read" and "same or different".
//
//   npm ci --prefix libs/pathway-language && npm run build --prefix libs/pathway-language
//   node <this file> outcomes | worked-1 | worked-2 | fingerprints | pre-q0 | values      (the last two: Repair 1)
// Exit: 0 every value was readable and every prediction listed in RUNS held; 1 otherwise.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync, spawnSync } = require('node:child_process');

const root = execFileSync('git', ['-C', __dirname, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const lib = path.join(root, 'libs/pathway-language');
const { run } = require(path.join(lib, 'dist/try/try-ppl.js'));
const { experimentalCompile, experimentalQueryNeed } = require(path.join(lib, 'dist/index.js'));
const here = (p) => path.join(__dirname, p);
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'av-a3-'));
const put = (name, v) => { const p = path.join(tmp, name); fs.writeFileSync(p, JSON.stringify(v)); return p; };

const LIB_PROGRAM = (p) => path.join(lib, 'try/programs', p);
// `differs`: baseline items predicted (before the run) to disagree. Everything else must agree.
const RUNS = {
  outcomes: [
    { dir: 'outcomes', items: 'predictions.json', program: () => here('worked/program-2.json'), rename: {}, differs: [] },
    { dir: 'outcomes', items: 'predictions.predicate.json', program: () => here('worked/program-2.json'), rename: {}, differs: [] },
    { dir: 'outcomes/authoring', items: 'predictions.json', rename: {}, differs: [],
      program: (c) => (c === 'refused-program' ? here('../AV-A0/controls/nc-b-program.json') : LIB_PROGRAM('schematic-preview.ppl.json')) },
  ],
  'worked-1': [{ dir: 'worked', items: 'predictions.baseline.json', program: () => here('worked/program-1.json'), rename: { leaflet: 'r.walking-leaflet' },
    differs: ['rash-present/leaflet', 'rash-other-visit/leaflet', 'reading-check-not-done/leaflet', 'step-not-recorded/q.veltry-step'], missing: ['all-met/f.reading-check-done'] },
  { dir: 'worked', items: 'revision-b1.json', program: () => here('worked/program-1.json'), rename: { leaflet: 'r.walking-leaflet' }, differs: [] }],
  'worked-2': [{ dir: 'worked', items: 'predictions.baseline.json', program: () => here('worked/program-2.json'), rename: { leaflet: 'r.walking-leaflet' },
    differs: ['rash-other-visit/leaflet', 'reading-check-not-done/leaflet', 'step-not-recorded/q.veltry-step'], missing: ['all-met/f.reading-check-done'] },
  ...['revision-b1.json', 'revision-c1.json', 'revision-c2.json'].map((items) => ({ dir: 'worked', items, program: () => here('worked/program-2.json'), rename: { leaflet: 'r.walking-leaflet' }, differs: [] }))],
  // Repair 1 (O1): P1 is the locked baseline, P2 a revision made after the lock and before the program.
  'pre-q0': [{ dir: 'repair-1/pre-q0', items: 'predictions.baseline.json', program: () => here('repair-1/pre-q0/program.json'), rename: {}, differs: ['nod-not-recorded/f.glim-nod'] },
    { dir: 'repair-1/pre-q0', items: 'revision-p2.json', program: () => here('repair-1/pre-q0/program.json'), rename: {}, differs: [] }],
};

/** One case through the existing runner. `last` is the evaluation expectations refer to: the final one. */
function evaluate(c, programPath, n) {
  const scenario = put(`${n}.json`, c.input);
  const cls = (code) => ({ 0: 'evaluated', 1: 'not-compiled', 2: 'invalid-case', 3: 'configuration-error', 4: 'response-not-recorded' })[code];
  if (!c.assessment) {
    const r = run(['--program', programPath, '--scenario', scenario, '--json', ...(c.compileMode === 'preview' ? ['--preview'] : [])]);
    const out = r.stdout ? JSON.parse(r.stdout) : null;
    return { cls: cls(r.code), compile: out && out.compile, execution: out && out.execution, input: c.input };
  }
  const a = c.assessment;
  const state = path.join(tmp, `${n}-state`);
  const q = run(['request', '--program', programPath, '--scenario', scenario, '--query', a.query, '--request-id', a.requestId, '--state', state, '--json']);
  if (q.code !== 0) return { cls: cls(q.code) };
  // Only the answer and the response ID come from the case; the binding is the one the workflow issued.
  const response = { ...read(path.join(state, 'response.json')), responseId: a.responseId, answer: a.answer };
  const { snapshot, ...chart } = a.nextSnapshot;
  const r = run(['respond', '--program', programPath, '--state', state, '--response', put(`${n}-response.json`, response), '--actor', put(`${n}-actor.json`, a.actor), '--next-snapshot', snapshot, '--chart-statements', put(`${n}-chart.json`, chart), '--json']);
  if (r.code !== 0) return { cls: cls(r.code), detail: r.stdout && JSON.parse(r.stdout).response };
  const next = read(path.join(state, 'snapshots', `${snapshot}.json`));
  return { cls: 'evaluated', compile: { outcome: 'Compiled', diagnostics: [] }, execution: JSON.parse(r.stdout).reevaluation.after.execution, input: next };
}

/** The fields one expectation names, read from an existing result; undefined when there is no such output. */
function observed(e, r, programPath, id) {
  if (e.kind === 'execution') return { class: r.cls };
  if (e.kind === 'compile') return r.compile && { outcome: r.compile.outcome, codes: [...new Set(r.compile.diagnostics.map((d) => d.code))] };
  const o = r.execution && r.execution.outputs[id];
  if (!o) return undefined;
  if (e.kind === 'finding') return { status: o.status, ...(o.urgency ? { urgency: o.urgency } : {}) };
  if (e.kind === 'predicate') return o.marker ? { marker: o.marker } : { decision: o.decision };
  if (e.kind === 'recommendation') return { disposition: o.disposition, unresolvedComponents: o.unresolvedComponents };
  if (o.marker) return { marker: o.marker };
  const { status, value, causes } = o.evidence;
  const evidence = status === 'Known' ? { status, value } : { status, causes };
  if (r.execution.mode === 'preview') return { evidence };
  const s = r.input;
  const n = experimentalQueryNeed({ package: experimentalCompile(read(programPath)).package, query: id, subject: s.context.subject, contextEpisode: s.context.episode, contextEncounter: s.context.encounter,
    revisions: s.records, retractions: s.retractions, snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems } }).need;
  return { evidence, need: n.kind === 'deferred' ? { kind: n.kind, unresolvedBindings: n.unresolvedBindings } : { kind: n.kind } };
}
/** Keep only the members the expectation states (its declared scope). */
const project = (o, like) => (Array.isArray(like) || like === null || typeof like !== 'object' || o === null || typeof o !== 'object' ? o : Object.fromEntries(Object.keys(like).filter((k) => k in o).map((k) => [k, project(o[k], like[k])])));
const text = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));

let bad = 0;
const what = process.argv[2];
if (what === 'fingerprints') {
  // The checker's Python canonicalization against the library's own RFC 8785 dependency.
  const canonicalize = require(path.join(lib, 'node_modules/canonicalize'));
  const files = process.argv.slice(3).length ? process.argv.slice(3) : ['worked/source-manifest.json', 'worked/predictions.baseline.json', 'worked/predictions.draft-1.json', 'outcomes/predictions.json', 'worked/binding-1.json', 'worked/revision-c2.json'].map(here);
  for (const f of files) {
    const d = read(f);
    const mine = crypto.createHash('sha256').update(canonicalize({ scheme: d.formatVersion, content: d })).digest('hex');
    const theirs = spawnSync('python3', ['-B', here('check-formats.py'), 'fingerprint', f], { encoding: 'utf8' }).stdout;
    const ok = theirs.includes(mine);
    if (!ok) bad += 1;
    console.log(`${ok ? 'ok  ' : 'FAIL'} ${path.relative(__dirname, f)} ${mine}`);
  }
} else {
  for (const g of RUNS[what]) {
    const cases = new Map(read(here(`${g.dir}/cases.json`)).cases.map((c) => [c.caseId, c]));
    const cache = new Map();
    console.log(`# ${g.dir}/${g.items}`);
    for (const e of read(here(`${g.dir}/${g.items}`)).expectations) {
      const name = `${e.caseId}/${e.targetId}`;
      if (e.kind === 'unsupported') { console.log(`     ${name}: unsupported, no output is looked for`); continue; }
      const p = g.program(e.caseId);
      if (!cache.has(e.caseId)) cache.set(e.caseId, evaluate(cases.get(e.caseId), p, `${g.dir}-${e.caseId}`.replaceAll('/', '-')));
      const got = observed(e, cache.get(e.caseId), p, g.rename[e.targetId] || e.targetId);
      const state = got === undefined ? 'missing output' : text(project(got, e.expected)) === text(e.expected) ? 'same' : 'different';
      const want = (g.missing || []).includes(name) ? 'missing output' : g.differs.includes(name) ? 'different' : 'same';
      if (state !== want) bad += 1;
      console.log(`${state === want ? 'ok  ' : 'FAIL'} ${name}: ${state}${state === 'same' ? '' : `; expected ${text(e.expected)}; observed ${got === undefined ? 'nothing' : text(project(got, e.expected))}`}`);
    }
  }
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `probe: ${bad} not as predicted` : 'probe: all as predicted');
process.exitCode = bad ? 1 : 0;
