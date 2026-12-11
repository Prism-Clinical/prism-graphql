#!/usr/bin/env node
/**
 * C1 — Execute both acceptance packets. EXPERIMENTAL, NONCLINICAL verification harness.
 *
 * Drives the documented provider-assessment workflow (`npm run -s try:ppl -- request|respond`, and
 * the plain runner for evaluator controls) in temporary directories, for the GERD (G) and UTI (H)
 * synthetic companions, and compares each observation with an expected value written here from the
 * accepted contracts — never from the runner:
 *   A3 matrix (PA cases), B2a §3 order and §7 examples 1–21, B2b §3 records, §7 digests, §8 W0–W8.
 *
 * Usage (from anywhere; Node 20+):  node verify.js [--dist]
 *   default  every CLI call is `npm run -s try:ppl -- …` (rebuilds each time, as documented)
 *   --dist   build once, then call `node dist/try/try-ppl.js` (same code; faster)
 * Writes results.json and results.md next to this file (deterministic: no paths, times or PIDs).
 * Exit 0 if every check matched its expectation, 1 otherwise, 2 if the --dist build failed (no cases run, no results written).
 */
'use strict';
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HERE = __dirname;
const LIB = path.resolve(HERE, '../../../../../../..', 'libs/pathway-language');
const FAST = process.argv.includes('--dist');
const PROGRAM = { G: 'try/gerd/synthetic.ppl.json', H: '../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/A1/uti-synthetic.ppl.json' };
const N = path.join(HERE, 'n-snap-1.json');
const W5 = path.join(HERE, 'w5-snap-1.json');
const OLD_CHART = path.join(HERE, 'old-chart-snap-1.json');
const CHART = 'try/assess/chart-snap-2.json';
const NO_CHART = 'try/assess/no-chart-snap-2.json';
const ACTOR = 'try/assess/actor.json';
const T = 'demo-model/DemoAssessment@0.1';

// ---------- expected values, from the contracts (hand-derived there; copied here, not computed)

const IDS = { G: { req: 'req-g-1', resp: 'resp-g-1' }, H: { req: 'req-h-1', resp: 'resp-h-1' } }; // B2b §8 common setup
const LOCAL_ID = { G: '983e0a0dc628214a8d2e8505ec88a4ef515e7947dd49d925e92c34a951066328', H: '253d4ccde0f92f2b9be8185bfe2dac7174e01e9128865e68ab876ea5242d3ba7' }; // B2b §3
const CONTRACT = { G: '5177d1e2', H: '0168a0b2' }; // B2b §8 W0 (prefixes as published)
const DESCRIPTOR = { G: '7dcc3fde', H: '407d1a0c' }; // B2a §8/B1 (prefixes as published)
const PACKAGE = { G: 'trial.gerd.synthetic-assessment', H: 'trial.uti.synthetic-symptom-absence' }; // A1
const N_DIGEST = '5e4913a508d209a2e159343682e0d8fa92461b2d99ff6bd30cc6d066c06c5e7d'; // B2b §7
const SNAP2_DIGEST = { G: { full: '918849ab3de2e5f0a6d9857883eee0002f468eac0b89020c62c36e40474e8089' }, H: { prefix: '414424b8', suffix: '6115b9c4' } }; // B2b §7 (W1 G, W2 H)
/** A3: G — A supports True, D False; H — D supports True, A False. */
const FINDING = { G: { A: 'True', D: 'False' }, H: { A: 'False', D: 'True' } };
/** B2b §8 W1/W2 query values: G Affirmed → Known(true); H reverses establishes/refutes, so H Affirmed → Known(false). */
const QUERY = { G: { A: true, D: false }, H: { A: false, D: true } };
const ANSWER = { A: 'affirmed', D: 'denied' }; // B1-P1 tokens
const ASSERTION = { A: 'Affirmed', D: 'Denied' };
/** B2b §3 record for (program, polarity): the published G/H records with assertion set by polarity. */
const expectedRecord = (p, pol) => ({
  key: { source: 's-assess', localId: LOCAL_ID[p] }, revision: '1', recordType: T, subject: 'P1', episode: 'E1', encounter: 'N1',
  concept: { system: 'demo-cs', code: 'item-x' }, assertion: ASSERTION[pol], assertionKind: 'ClinicianDocumented',
  author: { actor: 'synthetic-provider-1', permissions: [] }, provenance: { acquisition: IDS[p].req, sourceRecordRef: IDS[p].resp },
});
const ref = (source, localId) => ({ revision: { source, localId, revision: '1' } });

// ---------- independent recomputation helpers (RFC 8785 for these values: strings, arrays, objects)

const canonical = (v) => (Array.isArray(v) ? `[${v.map(canonical).join(',')}]` : v !== null && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v));
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const contentDigest = (scenario) => sha(canonical({ scheme: 'ppl-snapshot-content/0', revisions: scenario.records, retractions: scenario.retractions, coverage: scenario.coverage, failures: scenario.failures, rejectedItems: scenario.rejectedItems }));

// ---------- CLI driving

if (FAST) {
  // A failed build may leave an older dist in place; never let it stand in for the current source.
  const b = spawnSync('npm', ['run', '-s', 'build'], { cwd: LIB, stdio: 'inherit' });
  if (b.error || b.signal || b.status !== 0) {
    const why = b.error ? `could not start (${b.error.code ?? b.error.message})` : b.signal ? `killed by ${b.signal}` : `exited ${b.status}`;
    console.error(`C1: --dist build ${why}; no cases run, results not written. Fix the build or run without --dist.`);
    process.exit(2);
  }
}
let calls = 0;
function cli(args) {
  calls++;
  const r = FAST ? spawnSync('node', ['dist/try/try-ppl.js', ...args], { cwd: LIB, encoding: 'utf8' }) : spawnSync('npm', ['run', '-s', 'try:ppl', '--', ...args], { cwd: LIB, encoding: 'utf8' });
  let json = null;
  if (args.includes('--json') && r.stdout.trim().startsWith('{')) json = JSON.parse(r.stdout);
  return { code: r.status, stdout: r.stdout, stderr: r.stderr, json };
}
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'c1-verify-'));
let n = 0;
const tmpPath = (name) => path.join(TMP, `${++n}-${name}`);
const writeTmp = (name, v) => {
  const p = tmpPath(name);
  fs.writeFileSync(p, typeof v === 'string' ? v : JSON.stringify(v, null, 2));
  return p;
};
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const program = (p) => readJson(path.join(LIB, PROGRAM[p]));

function request(p, scenario = N, extra = {}) {
  const state = tmpPath(`${p}-state`);
  const r = cli(['request', '--program', extra.program ?? PROGRAM[p], '--scenario', scenario, '--query', extra.query ?? 'q.demo', '--request-id', IDS[p].req, '--state', state, '--json']);
  return { state, r };
}
/** Edit the untrusted response file (as the guide does), starting from the template the runner wrote. */
function answer(state, p, value, edit = () => {}) {
  const f = path.join(state, 'response.json');
  const j = readJson(f);
  j.responseId = IDS[p].resp;
  j.answer = value;
  edit(j);
  fs.writeFileSync(f, JSON.stringify(j, null, 2));
  return f;
}
function respond(p, state, o = {}) {
  return cli(['respond', '--program', o.program ?? PROGRAM[p], '--state', state, '--response', o.response ?? path.join(state, 'response.json'), '--actor', o.actor ?? ACTOR, '--next-snapshot', o.next ?? 'snap-2', '--chart-statements', o.chart ?? CHART, '--json']);
}
function files(dir) {
  const out = {};
  const walk = (x) => {
    for (const name of fs.readdirSync(x).sort()) {
      const q = path.join(x, name);
      if (fs.statSync(q).isDirectory()) walk(q);
      else out[path.relative(dir, q)] = fs.readFileSync(q, 'utf8');
    }
  };
  walk(dir);
  return out;
}
const same = (a, b) => canonical(a) === canonical(b);
const plain = (p, scenario) => cli(['--program', PROGRAM[p], '--scenario', scenario, '--json']);
/** A plain try:ppl scenario derived from a written snapshot file, with an edit. */
const derived = (file, edit) => {
  const s = readJson(file);
  edit(s);
  return writeTmp('derived.json', s);
};

// ---------- recording

const results = [];
function check(pa, prog, variant, requirement, level, expected, actual) {
  results.push({ pa, program: prog, variant, requirement, level, expected, actual, status: same(expected, actual) ? 'pass' : 'FAIL' });
}
const outcomeOf = (r) => ({ exit: r.code, outcome: r.json?.outcome ?? null, reason: r.json?.response?.reason ?? null, ...(r.json?.response?.components ? { components: r.json.response.components } : {}) });
const findingOf = (exec) => exec.outputs['f.demo'].status;
const evidenceOf = (exec) => {
  const e = exec.outputs['q.demo'].evidence;
  return e.status === 'Known' ? { status: 'Known', value: e.value } : { status: 'Unresolved', causes: e.causes };
};
const needOf = (nr) => (nr.need.kind === 'evidence' ? { kind: 'evidence', causes: nr.need.causes } : nr.need.kind === 'deferred' ? { kind: 'deferred', unresolvedBindings: nr.need.unresolvedBindings } : { kind: 'none' });
const candidatesOf = (exec) => {
  const o = exec.outputs['f.demo'];
  return (o.candidateEvidenceIds ?? o.supportingEvidenceIds ?? []).map((x) => `${x.revision.source}/${x.revision.localId}@${x.revision.revision}`).sort();
};
const recName = (p) => `s-assess/${LOCAL_ID[p]}@1`;
/** Every non-accepted outcome: exit, outcome and reason, and the state is byte-identical. */
function unchanged(pa, prog, variant, requirement, expected, act) {
  const before = files(act.state);
  const r = act.run();
  check(pa, prog, variant, requirement, 'CLI', { ...expected, stateUnchanged: true }, { ...outcomeOf(r), stateUnchanged: same(before, files(act.state)) });
  return r;
}
/** A G/H state at snap-1 with a request issued and a response template written. */
const fresh = (p, scenario = N) => request(p, scenario).state;
/** A G/H state at snap-2 after an accepted answer with full coverage. */
function accepted(p, pol) {
  const state = fresh(p);
  answer(state, p, ANSWER[pol]);
  const r = respond(p, state);
  if (r.code !== 0) throw new Error(`setup: ${p}${pol} respond exit ${r.code}: ${r.stderr}${r.stdout}`);
  return state;
}

const programs = ['G', 'H'];
const pols = ['A', 'D'];

/** Accepted full-coverage states by program+polarity (PA-002/003), reused by later evaluator controls. */
const full = {};

/** Runs one PA section; an exception (e.g. the runner exited without JSON) is recorded as a failed check. */
function section(pa, fn) {
  try {
    fn();
  } catch (e) {
    results.push({ pa, program: '-', variant: 'section aborted by an exception', requirement: '-', level: '-', expected: 'section completes', actual: String(e && e.message ? e.message : e).split('\n')[0], status: 'FAIL' });
  }
}

// ===== PA-001 (W0) — initial request from N
section('PA-001', () => {
  for (const p of programs) {
    const { state, r } = request(p);
    const j = r.json;
    check('PA-001', p, 'request from N (W0)', 'A3 PA-001; B2b §8 W0; B1-P1', 'CLI', {
      exit: 0, outcome: 'requested', finding: { value: 'Unknown', causes: ['Missing'] }, query: { status: 'Unresolved', causes: ['Missing'] }, need: { kind: 'evidence', causes: ['Missing'] },
      package: PACKAGE[p], contractPrefix: CONTRACT[p], descriptorPrefix: DESCRIPTOR[p], originSnapshot: 'snap-1', answers: ['affirmed', 'denied'], rootDigest: N_DIGEST,
      files: ['registry.json', 'requests.json', 'response.json', 'snapshots/snap-1.json'], templateAnswer: null,
    }, {
      exit: r.code, outcome: j.outcome, finding: findingOf(j.execution), query: evidenceOf(j.execution), need: needOf(j.need),
      package: j.request.needKey.query.package, contractPrefix: j.request.needKey.contractDigest.sha256.slice(0, 8), descriptorPrefix: j.request.descriptorDigest.sha256.slice(0, 8), originSnapshot: j.request.originSnapshot, answers: j.question.answers,
      rootDigest: readJson(path.join(state, 'registry.json'))[0].contentDigest.sha256, files: Object.keys(files(state)), templateAnswer: readJson(path.join(state, 'response.json')).answer,
    });
    // Root registration digest recomputed independently from the written root file.
    check('PA-001', p, 'root snapshot file content = N (B2b §7 digest recomputed from file)', 'B2b §7', 'CLI', N_DIGEST, contentDigest(readJson(path.join(state, 'snapshots', 'snap-1.json'))));
  }
});

// ===== PA-002/003 (W1/W2) + PA-031 — accepted answer under full coverage, both polarities
section('PA-002', () => {
  for (const p of programs) {
    for (const pol of pols) {
      const pa = pol === 'A' ? 'PA-002' : 'PA-003';
      const state = fresh(p);
      const root = files(state);
      answer(state, p, ANSWER[pol]);
      const r = respond(p, state);
      const j = r.json;
      full[p + pol] = state;
      const q = j.reevaluation.after.execution.outputs['q.demo'].evidence;
      check(pa, p, `answer ${ANSWER[pol]}, full snap-2 coverage (${pol === 'A' ? (p === 'G' ? 'W1' : 'W1-H') : p === 'H' ? 'W2' : 'W2-G'})`, `A3 ${pa}; B2b §8`, 'CLI', {
        exit: 0, outcome: 'accepted', reportedAssertion: ASSERTION[pol],
        before: { finding: { value: 'Unknown', causes: ['Missing'] }, need: { kind: 'evidence', causes: ['Missing'] } },
        after: { finding: { value: FINDING[p][pol] }, query: { status: 'Known', value: QUERY[p][pol] }, need: { kind: 'none' }, supporting: [recName(p)] },
        provenance: [{ acquisition: IDS[p].req, sourceRecordRef: IDS[p].resp }],
      }, {
        exit: r.code, outcome: j.outcome, reportedAssertion: j.response.reportedAssertion,
        before: { finding: findingOf(j.reevaluation.before.execution), need: needOf(j.reevaluation.before.need) },
        after: { finding: findingOf(j.reevaluation.after.execution), query: evidenceOf(j.reevaluation.after.execution), need: needOf(j.reevaluation.after.need), supporting: candidatesOf(j.reevaluation.after.execution) },
        provenance: q.provenance.flatMap((x) => x.occurrences.map((o) => ({ acquisition: o.acquisition, sourceRecordRef: o.sourceRecordRef }))),
      });
      const child = readJson(path.join(state, 'snapshots', 'snap-2.json'));
      check(pa, p, `${ANSWER[pol]}: the one new record equals the B2b §3 record`, 'B2b §3', 'CLI', [expectedRecord(p, pol)], child.records);
      // PA-031: old snapshot untouched; registry linkage; coverage = adapter's chart + harness only.
      const reg = readJson(path.join(state, 'registry.json'));
      const now = files(state);
      check('PA-031', p, `${ANSWER[pol]}: snap-1 and root entry unchanged; snap-2 linked to snap-1 with one acceptance; no forged coverage`, 'A3 PA-031; B2b §6', 'CLI', {
        snap1Unchanged: true, requestsUnchanged: true, rootEntry: { snapshotId: 'snap-1', parent: null, accepted: [] },
        child: { snapshotId: 'snap-2', parent: 'snap-1', accepted: [[IDS[p].req, IDS[p].resp]] },
        coverage: [['demo-adapter@1', ['s1', 's2'], 'snap-2'], ['assessment-harness@1', ['s-assess'], 'snap-2']],
        registryDigestMatchesFile: true,
      }, {
        snap1Unchanged: now['snapshots/snap-1.json'] === root['snapshots/snap-1.json'], requestsUnchanged: now['requests.json'] === root['requests.json'],
        rootEntry: { snapshotId: reg[0].snapshotId, parent: reg[0].parent, accepted: reg[0].accepted },
        child: { snapshotId: reg[1].snapshotId, parent: reg[1].parent, accepted: reg[1].accepted.map((x) => [x.requestId, x.responseId]) },
        coverage: child.coverage.map((c) => [c.attestedBy, c.sources, c.appliesTo.snapshot]),
        registryDigestMatchesFile: reg[1].contentDigest.sha256 === contentDigest(child),
      });
      // B2b §7 snap-2 digests (W1 G Affirmed, W2 H Denied), after mapping the runner's harness statement
      // ID (`cov-assess-snap-2`, a B8 routine choice) to B2b's illustrative `cov-resp-snap-2`.
      if ((p === 'G' && pol === 'A') || (p === 'H' && pol === 'D')) {
        const asB2b = JSON.parse(JSON.stringify(child).replace(/"cov-assess-snap-2"/g, '"cov-resp-snap-2"'));
        const d = contentDigest(asB2b);
        const e = SNAP2_DIGEST[p];
        check(pa, p, `${ANSWER[pol]}: snap-2 content digest = B2b §7 (harness statement ID mapped)`, 'B2b §7', 'CLI', e.full ?? { prefix: e.prefix, suffix: e.suffix }, e.full ? d : { prefix: d.slice(0, 8), suffix: d.slice(-8) });
        check(pa, p, `${ANSWER[pol]}: harness statement ID as written by the runner`, 'B8 routine choice 5 (not a B2b requirement)', 'CLI', 'cov-assess-snap-2', child.coverage[1].id);
      }
    }
  }
});

// ===== PA-004 — reevaluating N unchanged
section('PA-004', () => {
  for (const p of programs) {
    const a = request(p).r.json;
    const b = request(p).r.json;
    check('PA-004', p, 'two independent requests from N: same Need key bytes and same outputs', 'A3 PA-004; need-identity', 'CLI', { sameKey: true, sameFinding: true, sameNeed: true }, {
      sameKey: canonical(a.need.need.key) === canonical(b.need.need.key), sameFinding: same(findingOf(a.execution), findingOf(b.execution)), sameNeed: same(a.need, b.need),
    });
    const r = plain(p, path.join(full[p + 'A'], 'snapshots', 'snap-1.json'));
    check('PA-004', p, 'after an accepted answer, snap-1 re-evaluated with the plain runner is still U(Missing)', 'A3 PA-004; B2b §6 (history immutable)', 'CLI (plain runner)', { exit: 0, finding: { value: 'Unknown', causes: ['Missing'] } }, { exit: r.code, finding: findingOf(r.json.execution) });
  }
});

// ===== PA-005 (W3) — accepted, but no new chart coverage
section('PA-005', () => {
  for (const p of programs) {
    for (const pol of pols) {
      const state = fresh(p);
      answer(state, p, ANSWER[pol]);
      const r = respond(p, state, { chart: NO_CHART });
      const j = r.json;
      check('PA-005', p, `${ANSWER[pol]}, snap-2 with harness coverage only (W3)`, 'A3 PA-005; B2b §8 W3', 'CLI', {
        exit: 0, outcome: 'accepted', after: { finding: { value: 'Unknown', causes: ['InsufficientEvidence'] }, query: { status: 'Unresolved', causes: ['InsufficientEvidence'] }, need: { kind: 'evidence', causes: ['InsufficientEvidence'] }, candidates: [recName(p)] },
        needKeyUnchanged: true, coverageAttestors: ['assessment-harness@1'],
      }, {
        exit: r.code, outcome: j.outcome, after: { finding: findingOf(j.reevaluation.after.execution), query: evidenceOf(j.reevaluation.after.execution), need: needOf(j.reevaluation.after.need), candidates: candidatesOf(j.reevaluation.after.execution) },
        needKeyUnchanged: canonical(j.reevaluation.before.need.need.key) === canonical(j.reevaluation.after.need.need.key),
        coverageAttestors: readJson(path.join(state, 'snapshots', 'snap-2.json')).coverage.map((c) => c.attestedBy),
      });
    }
  }
});

// ===== PA-006 (W4) — old snap-1 chart statement for snap-2
section('PA-006', () => {
  for (const p of programs) {
    for (const pol of pols) {
      const state = fresh(p);
      answer(state, p, ANSWER[pol]);
      unchanged('PA-006', p, `${ANSWER[pol]}: adapter supplies the old snap-1 chart statement`, 'A3 PA-006; B2b-P4 (never rewritten or carried); B6', { exit: 3, outcome: null, reason: null }, { state, run: () => respond(p, state, { chart: OLD_CHART }) });
      // Evaluator control (B2b W4 is explicitly a direct evaluator control): a snap-2 with only the
      // harness statement plus the old snap-1 chart statement, run with the plain runner.
      const w3 = fresh(p);
      answer(w3, p, ANSWER[pol]);
      respond(p, w3, { chart: NO_CHART });
      const s = derived(path.join(w3, 'snapshots', 'snap-2.json'), (x) => x.coverage.unshift(readJson(OLD_CHART).coverage[0]));
      const r = plain(p, s);
      check('PA-006', p, `${ANSWER[pol]}: evaluator control W4 (old statement supplied in snap-2)`, 'B2b §8 W4', 'evaluator control (plain runner)', { exit: 0, finding: { value: 'Unknown', causes: ['InsufficientEvidence'] }, candidates: [recName(p)] }, { exit: r.code, finding: findingOf(r.json.execution), candidates: candidatesOf(r.json.execution) });
    }
  }
});

// ===== PA-007 — undeclared response source (evaluator control; the workflow cannot produce it)
section('PA-007', () => {
  for (const p of programs) {
    for (const pol of pols) {
      const s = derived(path.join(full[p + pol], 'snapshots', 'snap-2.json'), (x) => (x.records[0].key.source = 'provider-response'));
      const r = plain(p, s);
      check('PA-007', p, `${ANSWER[pol]}: full snap-2 with the record's source replaced by undeclared provider-response`, 'A3 PA-007', 'evaluator control (plain runner)', { exit: 0, finding: { value: 'Unknown', causes: ['Missing'] }, candidates: [] }, { exit: r.code, finding: findingOf(r.json.execution), candidates: candidatesOf(r.json.execution) });
    }
  }
});

// ===== PA-008 (W5) — conflict is kept
section('PA-008', () => {
  for (const p of programs) {
    const { state, r: req } = request(p, W5);
    const root = files(state);
    answer(state, p, 'denied');
    const r = respond(p, state);
    const j = r.json;
    check('PA-008', p, 'W5: chart s1 Affirmed (chart Incomplete at snap-1), answer denied, full snap-2', 'A3 PA-008; B2b §8 W5', 'CLI', {
      requestExit: 0, before: { finding: { value: 'Unknown', causes: ['InsufficientEvidence'] }, candidates: ['s1/chart-r1@1'] },
      exit: 0, outcome: 'accepted', after: { finding: { value: 'Unknown', causes: ['Conflicting'] }, query: { status: 'Unresolved', causes: ['Conflicting'] }, candidates: [recName(p), 's1/chart-r1@1'].sort() },
      chartRecordKept: true,
    }, {
      requestExit: req.code, before: { finding: findingOf(j.reevaluation.before.execution), candidates: candidatesOf(j.reevaluation.before.execution) },
      exit: r.code, outcome: j.outcome, after: { finding: findingOf(j.reevaluation.after.execution), query: evidenceOf(j.reevaluation.after.execution), candidates: candidatesOf(j.reevaluation.after.execution) },
      chartRecordKept: same(readJson(path.join(state, 'snapshots', 'snap-2.json')).records.find((x) => x.key.source === 's1'), JSON.parse(root['snapshots/snap-1.json']).records[0]),
    });
  }
});

// ===== PA-009/010 — wrong subject / scope (B2a examples 2–3)
section('PA-009', () => {
  for (const p of programs) {
    for (const [pa, comp, value] of [['PA-009', 'subject', 'P2'], ['PA-010', 'episode', 'E2'], ['PA-010', 'encounter', 'N2']]) {
      const state = fresh(p);
      answer(state, p, 'affirmed', (j) => (j.binding.needKey[comp] = value));
      unchanged(pa, p, `binding ${comp} ${value}`, `A3 ${pa}; B2a ex. ${comp === 'subject' ? 2 : 3}`, { exit: 4, outcome: 'rejected', reason: 'BindingMismatch', components: [comp] }, { state, run: () => respond(p, state) });
    }
  }
});

// ===== PA-011 — wrong-encounter record (evaluator fault control)
section('PA-011', () => {
  for (const p of programs) {
    const s = derived(path.join(full[p + 'A'], 'snapshots', 'snap-2.json'), (x) => (x.records[0].encounter = 'N2'));
    const r = plain(p, s);
    check('PA-011', p, 'full snap-2 with the response record mapped to encounter N2', 'A3 PA-011', 'evaluator control (plain runner)', { exit: 0, finding: { value: 'Unknown', causes: ['Inadmissible'] }, candidates: [recName(p)] }, { exit: r.code, finding: findingOf(r.json.execution), candidates: candidatesOf(r.json.execution) });
  }
});

// ===== PA-012 (W6, B2a ex. 4) — the other package's request
section('PA-012', () => {
  for (const [p, other] of [['H', 'G'], ['G', 'H']]) {
    const state = fresh(p);
    const otherState = fresh(other);
    const otherBinding = readJson(path.join(otherState, 'response.json')).binding;
    answer(state, p, 'affirmed', (j) => (j.binding = otherBinding)); // own requestId, the other program's binding
    unchanged('PA-012', `${other}→${p}`, `${p} request ID with ${other}'s binding (W6)`, 'A3 PA-012; B2a ex. 4; B2b W6', { exit: 4, outcome: 'rejected', reason: 'BindingMismatch', components: ['query', 'contractDigest', 'descriptorDigest'] }, { state, run: () => respond(p, state) });
    const own = fresh(other);
    answer(own, other, 'affirmed');
    unchanged('PA-012', `${other}→${p}`, `${other}'s state and response submitted under the ${p} program`, 'A3 PA-012 (no retargeting); B2a step 7', { exit: 4, outcome: 'rejected', reason: 'WrongPackage' }, { state: own, run: () => respond(other, own, { program: PROGRAM[p] }) });
  }
});

// ===== PA-013 — one shared snapshot read by both programs (no submission)
section('PA-013', () => {
  for (const [pol, src] of [['A', 'GA'], ['D', 'GD']]) {
    const file = path.join(full[src], 'snapshots', 'snap-2.json');
    const g = plain('G', file);
    const h = plain('H', file);
    check('PA-013', 'G+H', `shared snap-2 holding one ${ASSERTION[pol]} s-assess record`, 'A3 PA-013; B2b §8 note', 'evaluator (plain runner)', { G: FINDING.G[pol], H: FINDING.H[pol] }, { G: findingOf(g.json.execution).value, H: findingOf(h.json.execution).value });
  }
});

// ===== PA-014 — old contract / question (B2a ex. 5, 6, 17, 18)
section('PA-014', () => {
  for (const p of programs) {
    const variants = [
      ['PA-014c', 'contract edited after issue (admissible assertionKind narrowed)', (x) => (x.nodes.find((d) => d.id === 'q.demo').contract.admissible.assertionKind.in = ['ClinicianDocumented']), 'StaleContract', 'ex. 5'],
      ['PA-014q', 'prompt-only edit after issue (one space appended)', (x) => (x.nodes.find((d) => d.id === 'q.demo').assessment.prompt += ' '), 'StaleDescriptor', 'ex. 6'],
      ['PA-014q', 'assessment member removed after issue', (x) => delete x.nodes.find((d) => d.id === 'q.demo').assessment, 'StaleDescriptor', 'ex. 18'],
      ['PA-014', 'q.demo renamed q.demo2, dependents updated', (x) => {
        const s = JSON.stringify(x).replace(/"q\.demo"/g, '"q.demo2"');
        Object.assign(x, JSON.parse(s));
      }, 'QueryNotInProgram', 'ex. 17'],
    ];
    for (const [pa, label, edit, reason, ex] of variants) {
      const state = fresh(p);
      answer(state, p, 'affirmed');
      const copy = program(p);
      edit(copy);
      const file = writeTmp(`${p}-edited.ppl.json`, copy);
      unchanged(pa, p, label, `A3 PA-014; B2a ${ex}`, { exit: 4, outcome: 'rejected', reason }, { state, run: () => respond(p, state, { program: file }) });
    }
  }
});

// ===== PA-015 — wrong answer value (B2a ex. 7)
section('PA-015', () => {
  for (const p of programs) {
    for (const value of [true, 'yes', 'Affirmed', 1, null]) {
      const state = fresh(p);
      answer(state, p, value);
      unchanged('PA-015', p, `answer ${JSON.stringify(value)}`, 'A3 PA-015; B2a ex. 7, step 14', { exit: 4, outcome: 'rejected', reason: 'AnswerNotInDescriptor' }, { state, run: () => respond(p, state) });
    }
  }
});

// ===== PA-016 — malformed envelope (B2a ex. 8) vs. input / configuration errors
section('PA-016', () => {
  for (const p of programs) {
    for (const [label, edit] of [
      ['answer member missing', (j) => delete j.answer],
      ['binding episode {"unknown":["Missing"]}', (j) => (j.binding.needKey.episode = { unknown: ['Missing'] })],
      ['envelope tag wrong', (j) => (j.envelope = 'ppl-assessment-response/1')],
    ]) {
      const state = fresh(p);
      answer(state, p, 'affirmed', edit);
      unchanged('PA-016', p, label, 'A3 PA-016; B2a §3 structure rules, ex. 8', { exit: 4, outcome: 'malformed', reason: null }, { state, run: () => respond(p, state) });
    }
    const state = fresh(p);
    const bad = writeTmp('not-json.json', '{ "envelope": ');
    unchanged('PA-016', p, 'response file is not JSON', 'B8 exit contract (input error, not an envelope outcome)', { exit: 2, outcome: null, reason: null }, { state, run: () => respond(p, state, { response: bad }) });
    const tampered = fresh(p);
    answer(tampered, p, 'affirmed');
    const snap = path.join(tampered, 'snapshots', 'snap-1.json');
    const s = readJson(snap);
    s.records.push({ key: { source: 's1', localId: 'x' }, revision: '1' });
    fs.writeFileSync(snap, JSON.stringify(s));
    unchanged('PA-016', p, 'trusted snapshot file tampered (invalid harness input)', 'B2a configuration-error class; B2b §7', { exit: 3, outcome: null, reason: null }, { state: tampered, run: () => respond(p, tampered) });
  }
});

// ===== PA-017 — authority (B2a ex. 8–9)
section('PA-017', () => {
  for (const p of programs) {
    const state = fresh(p);
    answer(state, p, 'affirmed');
    const actor = writeTmp('actor-p2.json', { actorId: 'synthetic-provider-2', grants: [{ action: 'respond-assessment', subject: 'P2' }] });
    unchanged('PA-017', p, 'trusted actor context grants P2 only', 'A3 PA-017; B2a ex. 9', { exit: 4, outcome: 'rejected', reason: 'Unauthorized' }, { state, run: () => respond(p, state, { actor }) });
    const claim = fresh(p);
    answer(claim, p, 'affirmed', (j) => (j.role = 'provider'));
    unchanged('PA-017', p, 'response claims "role":"provider"', 'A3 PA-017; B2a ex. 8', { exit: 4, outcome: 'malformed', reason: null }, { state: claim, run: () => respond(p, claim) });
  }
});

// ===== PA-018/019 — replay and identity (W7; B2a ex. 10–12)
section('PA-018', () => {
  for (const p of programs) {
    const pol = p === 'G' ? 'A' : 'D'; // W7: G uses W1, H uses W2
    const state = accepted(p, pol);
    const r1 = unchanged('PA-018', p, 'identical command repeated (W7)', 'A3 PA-018; B2a ex. 10; B2b W7', { exit: 4, outcome: 'duplicate', reason: null }, { state, run: () => respond(p, state) });
    check('PA-018', p, 'duplicate reports the existing snapshot and record key', 'B2b §5', 'CLI', { snapshot: 'snap-2', record: { source: 's-assess', localId: LOCAL_ID[p], revision: '1' } }, r1.json.duplicateOf);
    unchanged('PA-018', p, 'replay with a new --next-snapshot ID', 'B2b W7 (no snap-3)', { exit: 4, outcome: 'duplicate', reason: null }, { state, run: () => respond(p, state, { next: 'snap-3' }) });
    answer(state, p, ANSWER[pol === 'A' ? 'D' : 'A']);
    unchanged('PA-019', p, 'same response ID, other answer', 'A3 PA-019; B2a ex. 11', { exit: 4, outcome: 'rejected', reason: 'ResponseIdCollision' }, { state, run: () => respond(p, state, { next: 'snap-3' }) });
    answer(state, p, ANSWER[pol], (j) => (j.responseId = 'resp-second'));
    unchanged('PA-019', p, 'new response ID for the answered request', 'B2a ex. 12 (018/019 boundary)', { exit: 4, outcome: 'rejected', reason: 'RequestAlreadyAnswered' }, { state, run: () => respond(p, state, { next: 'snap-3' }) });
  }
});

// ===== PA-020 — stale snapshot (B2a ex. 13) and changed content under an ID (W8 / ex. 19)
section('PA-020', () => {
  for (const p of programs) {
    const pol = p === 'G' ? 'A' : 'D';
    const state = accepted(p, pol);
    const reqs = readJson(path.join(state, 'requests.json'));
    reqs.push({ ...reqs[0], requestId: `${IDS[p].req}-b` }); // a second request issued from snap-1, same key, never answered
    fs.writeFileSync(path.join(state, 'requests.json'), JSON.stringify(reqs, null, 2)); // trusted harness file, edited deliberately
    answer(state, p, ANSWER[pol], (j) => {
      j.requestId = `${IDS[p].req}-b`;
      j.responseId = 'resp-b';
    });
    unchanged('PA-020', p, 'request from snap-1 answered when snap-2 is current', 'A3 PA-020; B2a ex. 13', { exit: 4, outcome: 'rejected', reason: 'StaleSnapshot' }, { state, run: () => respond(p, state, { next: 'snap-3' }) });
    const w8 = accepted(p, pol);
    const snap2 = path.join(w8, 'snapshots', 'snap-2.json');
    const s = readJson(snap2);
    s.records.push({ ...s.records[0], key: { source: 's2', localId: 'extra' } });
    fs.writeFileSync(snap2, JSON.stringify(s, null, 2));
    answer(w8, p, ANSWER[pol]);
    unchanged('PA-020', p, 'snap-2 re-presented with an extra record (W8)', 'B2b §8 W8; B2a ex. 19', { exit: 3, outcome: null, reason: null }, { state: w8, run: () => respond(p, w8, { next: 'snap-3' }) });
  }
});

// ===== PA-021 — unknown bindings (B1-P3; B2a ex. 14)
section('PA-021', () => {
  for (const p of programs) {
    const n = readJson(N);
    for (const [label, ctx, bindings] of [
      ['episode', { episode: { unknown: ['Missing'] } }, ['episode']],
      ['encounter', { encounter: { unknown: ['Missing'] } }, ['encounter']],
      ['both', { episode: { unknown: ['Missing'] }, encounter: { unknown: ['Missing'] } }, ['episode', 'encounter']],
    ]) {
      const scenario = writeTmp('unknown.json', { ...n, context: { ...n.context, ...ctx } });
      const { state, r } = request(p, scenario);
      check('PA-021', p, `request with unknown ${label}`, 'A3 PA-021; B1-P3', 'CLI', { exit: 4, outcome: 'no-request', reason: 'NeedDeferred', need: { kind: 'deferred', unresolvedBindings: bindings }, stateCreated: false }, {
        exit: r.code, outcome: r.json.outcome, reason: r.json.reason, need: needOf(r.json.need), stateCreated: fs.existsSync(state),
      });
    }
    // B2a ex. 14: a valid issued request, then the current context's encounter is unknown at submission.
    const state = fresh(p);
    answer(state, p, 'affirmed');
    const snap = path.join(state, 'snapshots', 'snap-1.json');
    const s = readJson(snap);
    s.context.encounter = { unknown: ['Missing'] }; // context is not snapshot content (B2b §7)
    fs.writeFileSync(snap, JSON.stringify(s, null, 2));
    const r = unchanged('PA-021', p, 'submission while the current encounter is unknown', 'B2a ex. 14, step 12', { exit: 4, outcome: 'rejected', reason: 'NoCurrentNeed' }, { state, run: () => respond(p, state) });
    check('PA-021', p, 'NoCurrentNeed reports the deferred binding', 'B2a ex. 14', 'CLI', { kind: 'deferred', unresolvedBindings: ['encounter'] }, r.json.response.current);
  }
});

// ===== PA-022 — authoring holes / preview
section('PA-022', () => {
  {
    const g = request('G', N, { program: 'try/gerd/source-preview.ppl.json', query: 'q.pd' });
    check('PA-022', 'G', 'request from the clinical GERD source preview', 'A3 PA-022; B1', 'CLI', { exit: 1, stateCreated: false }, { exit: g.r.code, stateCreated: fs.existsSync(g.state) });
    const flag = cli(['request', '--program', PROGRAM.G, '--scenario', N, '--query', 'q.demo', '--request-id', 'r', '--state', tmpPath('x'), '--preview']);
    check('PA-022', 'G', 'request with --preview', 'B8 (preview never issues requests)', 'CLI', 2, flag.code);
    const state = fresh('G');
    answer(state, 'G', 'affirmed');
    unchanged('PA-022', 'G', 'respond with the source preview as the program', 'A3 PA-022 (response cannot fill a hole)', { exit: 1, outcome: null, reason: null }, { state, run: () => respond('G', state, { program: 'try/gerd/source-preview.ppl.json' }) });
    const h = program('H');
    h.applicability.expr = { hole: { id: 'H-C1', type: 'Decision', explains: 'C1 control: an authoring hole in the UTI companion.' } };
    const holed = writeTmp('h-holed.ppl.json', h);
    const hr = request('H', N, { program: holed });
    check('PA-022', 'H', 'request from an H copy with an applicability hole', 'A3 PA-022 ("other authored contract hole")', 'CLI', { exit: 1, stateCreated: false }, { exit: hr.r.code, stateCreated: fs.existsSync(hr.state) });
  }
});

// ===== PA-031 — the adapter cannot state the answer channel
section('PA-031', () => {
  for (const p of programs) {
    const state = fresh(p);
    answer(state, p, 'affirmed');
    const forged = writeTmp('forged.json', { coverage: [{ id: 'cov-forged', appliesTo: { snapshot: 'snap-2' }, recordType: T, subject: 'P1', sources: ['s-assess'], status: 'Complete', attestedBy: 'assessment-harness@1' }], failures: [], rejectedItems: [] });
    unchanged('PA-031', p, 'chart statements file states the answer channel', 'B2b-P4 (harness states s-assess)', { exit: 2, outcome: null, reason: null }, { state, run: () => respond(p, state, { chart: forged }) });
  }
});

// ===== PA-032 — acceptance-shaped data on disk never becomes an acceptance (CLI part)
section('PA-032', () => {
  for (const p of programs) {
    const state = fresh(p);
    answer(state, p, 'affirmed');
    const regPath = path.join(state, 'registry.json');
    const reg = readJson(regPath);
    reg[0].accepted.push({ requestId: IDS[p].req, responseId: IDS[p].resp, payloadDigest: { scheme: 'ppl-assessment-payload/0', sha256: '0'.repeat(64) } });
    fs.writeFileSync(regPath, JSON.stringify(reg, null, 2));
    unchanged('PA-032', p, 'registry root entry given an acceptance-shaped entry by hand', 'A3 PA-032; B2b root rule', { exit: 3, outcome: null, reason: null }, { state, run: () => respond(p, state) });
  }
});

// ---------- output

fs.rmSync(TMP, { recursive: true, force: true });
const summary = { total: results.length, pass: results.filter((r) => r.status === 'pass').length, fail: results.filter((r) => r.status !== 'pass').length, cliCalls: calls, runner: FAST ? 'node dist/try/try-ppl.js (after one build)' : 'npm run -s try:ppl --' };
fs.writeFileSync(path.join(HERE, 'results.json'), JSON.stringify({ summary, results }, null, 2) + '\n');
const cell = (v) => '`' + JSON.stringify(v).replace(/\|/g, '\\|') + '`';
const md = ['# C1 verification results (generated by verify.js; do not edit)', '', `Checks: ${summary.total}; pass ${summary.pass}; fail ${summary.fail}.`, '', '| # | PA | Program | Variant | Level | Status | Expected | Actual |', '|---|---|---|---|---|---|---|---|'];
results.forEach((r, i) => md.push(`| ${i + 1} | ${r.pa} | ${r.program} | ${r.variant} | ${r.level} | ${r.status} | ${cell(r.expected)} | ${r.status === 'pass' ? 'as expected' : cell(r.actual)} |`));
fs.writeFileSync(path.join(HERE, 'results.md'), md.join('\n') + '\n');
console.log(`C1: ${summary.pass}/${summary.total} checks match (${summary.fail} fail); ${calls} CLI calls via ${summary.runner}`);
for (const r of results.filter((x) => x.status !== 'pass')) console.log(`FAIL ${r.pa} ${r.program} ${r.variant}\n  expected ${JSON.stringify(r.expected)}\n  actual   ${JSON.stringify(r.actual)}`);
process.exit(summary.fail === 0 ? 0 : 1);
