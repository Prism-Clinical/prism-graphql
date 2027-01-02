#!/usr/bin/env node
/**
 * C2 — Controlled change isolation. EXPERIMENTAL, NONCLINICAL verification harness.
 *
 * Runs the accepted G/H companions and the two experimental copies G'/H' through the documented
 * entry points (`try:ppl request|respond` for workflow cases, the plain runner for evaluator cases),
 * each case in fresh trial state, and compares every observation with predictions.js, which was
 * committed (f5b694f) before either copy was run. Nothing here computes an expected value.
 *
 * Usage (Node 20+):  node verify.js [--dist]
 *   default  every CLI call is `npm run -s try:ppl -- …` (rebuilds each time, as documented)
 *   --dist   build once, then `node dist/try/try-ppl.js`; a failed build stops before any case (exit 2)
 * Writes results.json and results.md next to this file (no paths, times or PIDs).
 * Exit 0 if every check matched its prediction or its mismatch is fully covered by a recorded
 * correction (reported separately), 1 if any mismatch is unexplained, 2 if the --dist build failed.
 */
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const PRED = require('./predictions.js');

const HERE = __dirname;
const LIB = path.resolve(HERE, '../../../../../../..', 'libs/pathway-language');
const FAST = process.argv.includes('--dist');
const PACK = '../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts';
const PROGRAM = { G: 'try/gerd/synthetic.ppl.json', "G'": `${PACK}/C2/gerd-sources-edit.ppl.json`, H: `${PACK}/A1/uti-synthetic.ppl.json`, "H'": `${PACK}/C2/uti-criteria-swap.ppl.json` };
const IDS = { G: ['req-g-1', 'resp-g-1'], H: ['req-h-1', 'resp-h-1'] };
const ids = (x) => IDS[x[0]];
const N = path.join(HERE, '../C1/n-snap-1.json');
const W5 = path.join(HERE, '../C1/w5-snap-1.json');
const CHART = 'try/assess/chart-snap-2.json';
const NO_CHART = 'try/assess/no-chart-snap-2.json';
const ACTOR = 'try/assess/actor.json';
const SCEN = (n) => `try/gerd/scenarios/${n}.json`;
const ANSWER = { A: 'affirmed', D: 'denied' };
const PAIRS = [['G', "G'"], ['H', "H'"]];
const P4 = ['G', "G'", 'H', "H'"];

// ---------- build (C1's repaired handling: a failed build never certifies stale dist output)

if (FAST) {
  const b = spawnSync('npm', ['run', '-s', 'build'], { cwd: LIB, stdio: 'inherit' });
  if (b.error || b.signal || b.status !== 0) {
    const why = b.error ? `could not start (${b.error.code ?? b.error.message})` : b.signal ? `killed by ${b.signal}` : `exited ${b.status}`;
    console.error(`C2: --dist build ${why}; no cases run, results not written. Fix the build or run without --dist.`);
    process.exit(2);
  }
}

// ---------- CLI driving

let calls = 0;
function cli(args) {
  calls++;
  const r = FAST ? spawnSync('node', ['dist/try/try-ppl.js', ...args], { cwd: LIB, encoding: 'utf8' }) : spawnSync('npm', ['run', '-s', 'try:ppl', '--', ...args], { cwd: LIB, encoding: 'utf8' });
  if (r.error) throw r.error;
  let json = null;
  if (r.stdout.trim().startsWith('{')) json = JSON.parse(r.stdout);
  return { code: r.status, json, stderr: r.stderr };
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'c2-verify-'));
let n = 0;
const tmpPath = (name) => path.join(TMP, `${++n}-${name.replace(/'/g, 'p')}`);
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function request(x, scenario = N) {
  const state = tmpPath(`${x}-state`);
  const r = cli(['request', '--program', PROGRAM[x], '--scenario', scenario, '--query', 'q.demo', '--request-id', ids(x)[0], '--state', state, '--json']);
  return { state, r };
}
function answer(state, x, value, edit = () => {}) {
  const f = path.join(state, 'response.json');
  const j = readJson(f);
  j.responseId = ids(x)[1];
  j.answer = value;
  edit(j);
  fs.writeFileSync(f, JSON.stringify(j, null, 2));
}
const respond = (x, state, chart = CHART) => cli(['respond', '--program', PROGRAM[x], '--state', state, '--response', path.join(state, 'response.json'), '--actor', ACTOR, '--next-snapshot', 'snap-2', '--chart-statements', chart, '--json']);
const plain = (x, scenario) => cli(['--program', PROGRAM[x], '--scenario', scenario, '--json']);
function files(dir) {
  const out = {};
  if (!fs.existsSync(dir)) return out;
  const walk = (d) => {
    for (const name of fs.readdirSync(d).sort()) {
      const q = path.join(d, name);
      if (fs.statSync(q).isDirectory()) walk(q);
      else out[path.relative(dir, q)] = fs.readFileSync(q, 'utf8');
    }
  };
  walk(dir);
  return out;
}

// ---------- projections (what is compared explicitly)

const canonical = (v) => (Array.isArray(v) ? `[${v.map(canonical).join(',')}]` : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v));
const same = (a, b) => canonical(a) === canonical(b);
const fmtStatus = (s) => (s.value === 'Unknown' ? `Unknown(${s.causes.join(',')})` : s.value);
const finding = (exec) => fmtStatus(exec.outputs['f.demo'].status);
const evidence = (exec) => {
  const e = exec.outputs['q.demo'].evidence;
  return e.status === 'Known' ? `Known(${e.value})` : `Unresolved(${e.causes.join(',')})`;
};
const fmtNeed = (nr) => (nr.need.kind === 'evidence' ? `evidence(${nr.need.causes.join(',')})` : nr.need.kind === 'deferred' ? `deferred(${nr.need.unresolvedBindings.join(',')})` : nr.need.kind);
const gaps = (exec) => exec.queryEvidence.trace.stepB.stepA.relevantGaps.map((g) => g.label);
const answerRecord = (state) => readJson(path.join(state, 'snapshots', 'snap-2.json')).records.find((r) => r.key.source === 's-assess') ?? null;

function requestProj(r, state, want) {
  const j = r.json;
  const o = { exit: r.code, outcome: j?.outcome ?? null };
  if ('reason' in want) o.reason = j?.reason ?? null;
  if (j?.execution) o.finding = finding(j.execution);
  if (j?.need) o.need = fmtNeed(j.need);
  if ('needKey' in want) o.needKey = j?.need?.need?.key ?? null;
  if ('descriptorDigest' in want) o.descriptorDigest = j?.request?.descriptorDigest?.sha256 ?? null;
  if ('stateCreated' in want) o.stateCreated = fs.existsSync(state);
  return o;
}
function respondProj(r, state, want) {
  const j = r.json;
  const o = { exit: r.code, outcome: j?.outcome ?? null };
  if ('reason' in want) o.reason = j?.response?.reason ?? null;
  if ('components' in want) o.components = j?.response?.components ?? null;
  if ('recordedAssertion' in want) o.recordedAssertion = j?.response?.reportedAssertion ?? null;
  if ('record' in want) o.record = answerRecord(state);
  if ('payloadDigest' in want) o.payloadDigest = j?.response?.payloadDigest ?? null;
  const re = j?.reevaluation;
  if ('before' in want) o.before = re ? finding(re.before.execution) : null;
  if ('evidence' in want) o.evidence = re ? evidence(re.after.execution) : null;
  if ('finding' in want) o.finding = re ? finding(re.after.execution) : null;
  if ('needAfter' in want) o.needAfter = re ? fmtNeed(re.after.need) : null;
  if ('gapsAfter' in want) o.gapsAfter = re ? gaps(re.after.execution) : null;
  return o;
}
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));

// ---------- full-output differences

function leaves(v, p = '', out = new Map()) {
  if (v !== null && typeof v === 'object') {
    const keys = Object.keys(v);
    if (keys.length === 0) out.set(p, Array.isArray(v) ? '[]' : '{}');
    for (const k of keys) leaves(v[k], `${p}/${k}`, out);
  } else out.set(p, v);
  return out;
}
function diff(a, b) {
  const A = leaves(a);
  const B = leaves(b);
  const paths = [...new Set([...A.keys(), ...B.keys()])].sort();
  return paths.filter((q) => !(A.has(q) && B.has(q) && A.get(q) === B.get(q))).map((q) => ({ path: q, before: A.has(q) ? A.get(q) : '<absent>', after: B.has(q) ? B.get(q) : '<absent>' }));
}
const stripFiles = (j) => {
  if (!j) return j;
  const { files: _f, ...rest } = j;
  return rest;
};
/** identity+noS2: drop, from the baseline only, coverage-cell gaps and attribution entries for source s2. */
function noS2(v) {
  if (Array.isArray(v)) {
    return v.filter((e) => !(e && typeof e === 'object' && ((e.identity?.kind === 'CoverageCell' && e.identity.source === 's2') || (e.origin?.kind === 'gap' && e.origin.gap?.kind === 'CoverageCell' && e.origin.gap.source === 's2')))).map(noS2);
  }
  if (v !== null && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, noS2(x)]));
  return v;
}
/** identity+roles: exchange, in the baseline only, Supporting/Refuting `role` values and the stepA supporting/refuting lists. */
const SWAP = { Supporting: 'Refuting', Refuting: 'Supporting' };
function roles(v) {
  if (Array.isArray(v)) return v.map(roles);
  if (v !== null && typeof v === 'object') {
    const o = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'role' && SWAP[x] ? SWAP[x] : roles(x)]));
    if ('supporting' in o && 'refuting' in o) [o.supporting, o.refuting] = [o.refuting, o.supporting];
    return o;
  }
  return v;
}
const DIGEST_PATH = /(contractDigest\/sha256|payloadDigest)$/;
const derivedValues = new Set([...Object.values(PRED.CONTRACT), ...Object.values(PRED.PAYLOAD)]);
/** Returns {class, ok, unexplained, all}. */
function classify(cls, base, mod) {
  const b = cls === 'identity+noS2' ? noS2(base) : cls === 'identity+roles' ? roles(base) : base;
  const d = diff(b, mod);
  const all = diff(base, mod);
  if (cls === 'semantic') return { cls, ok: true, unexplained: [], all };
  const unexplained = cls === 'identical' ? d : d.filter((x) => !(DIGEST_PATH.test(x.path) && derivedValues.has(x.after)));
  return { cls, ok: unexplained.length === 0, unexplained, all };
}

// ---------- results

const results = [];
const differences = [];
function check(c, prog, aspect, expected, actual, extra = {}) {
  results.push({ case: c.id, pa: c.pa, level: c.level, program: prog, aspect, expected, actual, status: same(expected, actual) ? 'match' : 'MISMATCH', ...extra });
}
/**
 * Post-run corrections, added after the first run (f5b694f predictions unchanged). A mismatch is
 * marked explained only if EVERY unexplained leaf satisfies a listed correction; it still counts as a
 * mismatch against the original prediction. See C2.md "Mismatches and corrections".
 */
const CORRECTIONS = [
  {
    id: 'K1', applies: (x) => x.path === '/program',
    why: "The plain runner's --json output echoes its --program argument at /program (src/try/try-ppl.ts:268). The copies have different paths by construction; the prediction omitted this invocation echo, as it excluded `files` for request/respond. Mistaken prediction, not an evaluation difference.",
  },
];
function diffCheck(c, pair, what, cls, base, mod) {
  const r = classify(cls, base, mod);
  if (r.all.length) differences.push({ case: c.id, pair, what, predictedClass: cls, paths: r.all });
  const by = r.ok ? null : CORRECTIONS.find((k) => r.unexplained.every(k.applies));
  const status = r.ok ? 'match' : by ? `MISMATCH (explained: ${by.id})` : 'MISMATCH';
  results.push({ case: c.id, pa: c.pa, level: c.level, program: pair, aspect: `difference class: ${what}`, expected: cls, actual: r.ok ? cls : `${cls} + ${r.unexplained.length} unexplained`, status, differingLeaves: r.all.length, ...(r.ok ? {} : { unexplained: r.unexplained }) });
}
function section(id, fn) {
  const c = PRED.cases.find((x) => x.id === id);
  try {
    fn(c);
  } catch (e) {
    results.push({ case: id, pa: c?.pa ?? null, level: c?.level ?? null, program: '-', aspect: 'section aborted', expected: 'runs', actual: String(e.message).split('\n')[0], status: 'MISMATCH' });
  }
}
const stateDiffs = (c, pair, spec, a, b) => {
  const fa = files(a);
  const fb = files(b);
  const names = [...new Set([...Object.keys(fa), ...Object.keys(fb)])].sort();
  check(c, pair, 'state files present', names.filter((x) => x in fa), names.filter((x) => x in fb));
  for (const [file, cls] of Object.entries(spec)) {
    if (!(file in fa) || !(file in fb)) {
      check(c, pair, `state file ${file}`, 'present in both', `${file in fa ? '' : 'absent in baseline '}${file in fb ? '' : 'absent in modified'}`.trim());
      continue;
    }
    diffCheck(c, pair, file, cls, JSON.parse(fa[file]), JSON.parse(fb[file]));
  }
};

// ---------- cases

const kept = {}; // workflow states for later cases: kept[`${x} ${pol}`]

section('C2-01', (c) => {
  const runs = {};
  for (const x of P4) {
    runs[x] = request(x);
    check(c, x, 'request', c.expect[x], requestProj(runs[x].r, runs[x].state, c.expect[x]));
  }
  for (const [a, b] of PAIRS) {
    const pair = `${a}→${b}`;
    diffCheck(c, pair, 'request --json', c.diff[pair], stripFiles(runs[a].r.json), stripFiles(runs[b].r.json));
    stateDiffs(c, pair, c.state[pair], runs[a].state, runs[b].state);
  }
});

function workflowCase(id, pol, chart, start = N) {
  section(id, (c) => {
    const runs = {};
    for (const x of P4) {
      const { state, r: rq } = request(x, start);
      if (rq.code !== 0) throw new Error(`setup: ${x} request exit ${rq.code} ${rq.stderr}`);
      if ('requestFinding' in c.expect[x]) check(c, x, 'request at start', pick(c.expect[x], ['requestFinding', 'requestGaps']), { requestFinding: finding(rq.json.execution), requestGaps: gaps(rq.json.execution) });
      answer(state, x, ANSWER[pol]);
      const r = respond(x, state, chart);
      runs[x] = { state, r, rq };
      const want = c.expect[x];
      const keys = Object.keys(want).filter((k) => !k.startsWith('request'));
      check(c, x, 'respond', pick(want, keys), respondProj(r, state, pick(want, keys)));
      kept[`${id} ${x}`] = { state, r };
    }
    for (const [a, b] of PAIRS) {
      const pair = `${a}→${b}`;
      if (start !== N) diffCheck(c, pair, 'request --json', c.diff[pair], stripFiles(runs[a].rq.json), stripFiles(runs[b].rq.json));
      diffCheck(c, pair, 'respond --json', c.diff[pair], stripFiles(runs[a].r.json), stripFiles(runs[b].r.json));
      stateDiffs(c, pair, c.state[pair], runs[a].state, runs[b].state);
    }
  });
}
workflowCase('C2-02', 'A', CHART);
workflowCase('C2-03', 'D', CHART);
workflowCase('C2-04A', 'A', NO_CHART);
workflowCase('C2-04D', 'D', NO_CHART);
workflowCase('C2-05', 'D', CHART, W5);

/** A rejection-style respond: records exit/outcome/reason and whether the state is byte-identical afterwards. */
function unchangedRun(state, run) {
  const before = files(state);
  const r = run();
  return { r, stateUnchanged: same(before, files(state)) };
}
const rejectProj = ({ r, stateUnchanged }, want) => ({ ...pick(respondProj(r, null, want), ['exit', 'outcome', 'reason', 'components']), stateUnchanged });

section('C2-06', (c) => {
  const runs = {};
  for (const x of P4) {
    const k = kept[`C2-02 ${x}`];
    if (!k) throw new Error(`setup: no accepted C2-02 state for ${x}`);
    runs[x] = unchangedRun(k.state, () => respond(x, k.state));
    check(c, x, 'identical respond again', c.expect[x], rejectProj(runs[x], c.expect[x]));
  }
  for (const [a, b] of PAIRS) diffCheck(c, `${a}→${b}`, 'respond --json', c.diff[`${a}→${b}`], stripFiles(runs[a].r.json), stripFiles(runs[b].r.json));
});

section('C2-07', (c) => {
  const runs = {};
  for (const x of P4) {
    const { state } = request(x);
    answer(state, x, 'affirmed', (j) => (j.binding.needKey.subject = 'P2'));
    runs[x] = unchangedRun(state, () => respond(x, state));
    check(c, x, 'respond, binding subject P2', c.expect[x], rejectProj(runs[x], c.expect[x]));
  }
  for (const [a, b] of PAIRS) diffCheck(c, `${a}→${b}`, 'respond --json', c.diff[`${a}→${b}`], stripFiles(runs[a].r.json), stripFiles(runs[b].r.json));
});

section('C2-08', (c) => {
  const runs = {};
  for (const x of P4) {
    const want = c.expect[x];
    const other = request(want.from).state;
    const binding = readJson(path.join(other, 'response.json')).binding;
    const { state } = request(x);
    answer(state, x, 'affirmed', (j) => (j.binding = binding));
    runs[x] = unchangedRun(state, () => respond(x, state));
    const { from: _f, ...exp } = want;
    check(c, x, `respond with ${want.from}'s binding`, exp, rejectProj(runs[x], exp));
  }
  for (const [a, b] of PAIRS) diffCheck(c, `${a}→${b}`, 'respond --json', c.diff[`${a}→${b}`], stripFiles(runs[a].r.json), stripFiles(runs[b].r.json));
});

section('C2-09', (c) => {
  for (const [a, b] of [['G', "G'"], ["G'", 'G'], ['H', "H'"], ["H'", 'H']]) {
    const { state } = request(a);
    answer(state, a, 'affirmed');
    const got = unchangedRun(state, () => respond(b, state));
    check(c, `${a}→${b}`, `request under ${a}, respond under ${b}`, c.expect[`${a}→${b}`], rejectProj(got, c.expect[`${a}→${b}`]));
    check(c, `${a}→${b}`, 'no Finding produced for the stale answer', false, Boolean(got.r.json?.reevaluation));
  }
});

for (const pol of ['A', 'D']) {
  section(`C2-10${pol}`, (c) => {
    const src = kept[`${pol === 'A' ? 'C2-02' : 'C2-03'} G`];
    if (!src) throw new Error('setup: no accepted G state');
    const snap = path.join(src.state, 'snapshots', 'snap-2.json');
    const runs = {};
    for (const x of P4) {
      runs[x] = plain(x, snap);
      check(c, x, 'plain runner on G snap-2', c.expect[x], { exit: runs[x].code, finding: finding(runs[x].json.execution) });
    }
    for (const [a, b] of PAIRS) diffCheck(c, `${a}→${b}`, 'plain --json', c.diff[`${a}→${b}`], runs[a].json, runs[b].json);
  });
}

section('C2-11', (c) => {
  const names = Object.keys(c.expect.G);
  const runs = {};
  for (const x of P4) {
    runs[x] = {};
    const got = {};
    for (const s of names) {
      runs[x][s] = plain(x, SCEN(s));
      got[s] = runs[x][s].code === 0 ? finding(runs[x][s].json.execution) : `exit ${runs[x][s].code}`;
    }
    check(c, x, 'f.demo per scenario', c.expect[x], got);
  }
  for (const [a, b] of PAIRS) {
    const pair = `${a}→${b}`;
    for (const s of names) {
      const spec = c.diffByScenario[pair];
      diffCheck(c, pair, `plain --json ${s}`, spec[s] ?? spec['*'], runs[a][s].json, runs[b][s].json);
    }
  }
});

section('C2-12', (c) => {
  const runs = {};
  for (const x of P4) {
    runs[x] = request(x, SCEN('conflicting'));
    check(c, x, 'request from conflicting', c.expect[x], requestProj(runs[x].r, runs[x].state, c.expect[x]));
  }
  for (const [a, b] of PAIRS) diffCheck(c, `${a}→${b}`, 'request --json', c.diff[`${a}→${b}`], stripFiles(runs[a].r.json), stripFiles(runs[b].r.json));
});

section('C2-13', (c) => {
  const fields = (k) => {
    const re = k.r.json.reevaluation;
    const rec = answerRecord(k.state);
    return {
      finding: finding(re.after.execution), evidence: evidence(re.after.execution), needAfter: fmtNeed(re.after.need), contractDigest: k.r.json.response.needKey.contractDigest.sha256,
      package: k.r.json.response.needKey.query.package, descriptorDigest: k.r.json.response.descriptorDigest.sha256, requestId: k.r.json.response.requestId, responseId: k.r.json.response.responseId,
      'record.key.localId': rec.key.localId, 'record.provenance': rec.provenance, payloadDigest: k.r.json.response.payloadDigest,
    };
  };
  for (const id of ['C2-02', 'C2-03', 'C2-04A', 'C2-05']) {
    const g = fields(kept[`${id} G`]);
    const h = fields(kept[`${id} H'`]);
    check(c, "G vs H'", `${id}: fields predicted equal`, Object.fromEntries(c.expect.same.map((k) => [k, true])), Object.fromEntries(c.expect.same.map((k) => [k, same(g[k], h[k])])));
    check(c, "G vs H'", `${id}: fields predicted different`, Object.fromEntries(c.expect.differ.map((k) => [k, true])), Object.fromEntries(c.expect.differ.map((k) => [k, !same(g[k], h[k])])));
  }
});

// ---------- report

fs.rmSync(TMP, { recursive: true, force: true });
const explained = results.filter((r) => r.status.startsWith('MISMATCH (explained'));
const summary = {
  predictions: 'predictions.js @ f5b694f', total: results.length, match: results.filter((r) => r.status === 'match').length, mismatch: results.filter((r) => r.status !== 'match').length,
  mismatchExplained: explained.length, mismatchUnexplained: results.filter((r) => r.status === 'MISMATCH').length,
  corrections: CORRECTIONS.map((k) => ({ id: k.id, why: k.why, rows: explained.filter((r) => r.status.includes(k.id)).length })),
  cliCalls: calls, runner: FAST ? 'node dist/try/try-ppl.js (after one successful build)' : 'npm run -s try:ppl --',
};
fs.writeFileSync(path.join(HERE, 'results.json'), JSON.stringify({ summary, results, differences }, null, 2) + '\n');
const cell = (v) => (typeof v === 'string' ? v : JSON.stringify(v)).replace(/\|/g, '\\|');
const md = [
  '# C2 results (generated by verify.js; do not edit)', '',
  `${summary.match}/${summary.total} checks match their predictions; ${summary.mismatch} mismatch (${summary.mismatchExplained} explained by a recorded correction, ${summary.mismatchUnexplained} unexplained). ${summary.cliCalls} CLI calls.`, '',
  ...summary.corrections.map((k) => `- **${k.id}** (${k.rows} rows): ${k.why}`), '',
  '| Case | PA | Level | Program | Aspect | Predicted | Observed | Status |', '|---|---|---|---|---|---|---|---|',
  ...results.map((r) => `| ${r.case} | ${r.pa} | ${r.level} | ${r.program} | ${cell(r.aspect)} | ${cell(r.expected)} | ${cell(r.actual)} | ${r.status} |`), '',
  '## Full-output differences (baseline → modified), every differing leaf', '',
  ...differences.flatMap((d) => [`### ${d.case} ${d.pair} — ${d.what} (predicted: ${d.predictedClass}; ${d.paths.length} leaves)`, '', '| Path | Baseline | Modified |', '|---|---|---|', ...d.paths.map((x) => `| \`${x.path}\` | ${cell(x.before)} | ${cell(x.after)} |`), '']),
];
fs.writeFileSync(path.join(HERE, 'results.md'), md.join('\n') + '\n');
console.log(`C2: ${summary.match}/${summary.total} checks match (${summary.mismatch} mismatch: ${summary.mismatchExplained} explained, ${summary.mismatchUnexplained} unexplained); ${calls} CLI calls via ${summary.runner}`);
process.exit(summary.mismatchUnexplained === 0 ? 0 : 1);
