#!/usr/bin/env node
/**
 * R9 — deliberate fault checks for trial.js. EXPERIMENTAL, NONCLINICAL.
 *
 * Each fault runs trial.js once against a disposable copy (library source, program or expectation
 * file) through the harness's R9_* hooks, with results written to a temporary directory. Accepted
 * inputs are never edited, except H8/H9, which change one byte of a tracked file to exercise the
 * file guards and restore the exact original bytes afterwards.
 *
 * A BEHAVIORAL fault (B1-B7) counts as caught only if trial.js exits 1 with at least one unexplained
 * prediction mismatch while the protected-input, pre-execution and structure guards report nothing:
 * the detection comes from a behavioral assertion, not from a modified-file check.
 *
 * Usage: node faults.js   (writes faults.json next to this file; exit 1 if any fault is not caught)
 */
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const HERE = __dirname;
const REPO = path.resolve(HERE, '../../../../../../..');
const LIB = path.join(REPO, 'libs/pathway-language');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'r9-faults-'));
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function libCopy(name, file, from, to) {
  const dir = path.join(TMP, name);
  fs.cpSync(path.join(LIB, 'src'), path.join(dir, 'src'), { recursive: true });
  for (const f of ['tsconfig.json', 'tsconfig.build.json', 'package.json']) fs.copyFileSync(path.join(LIB, f), path.join(dir, f));
  fs.symlinkSync(path.join(LIB, 'node_modules'), path.join(dir, 'node_modules'), 'dir');
  const p = path.join(dir, 'src', file);
  const t = fs.readFileSync(p, 'utf8');
  if (t.split(from).length !== 2) throw new Error(`${name}: patch anchor not found exactly once in ${file}`);
  fs.writeFileSync(p, t.replace(from, to));
  return dir;
}
function jsonCopy(name, src, edit) {
  const f = path.join(TMP, `${name}.json`);
  const v = read(src);
  edit(v);
  fs.writeFileSync(f, JSON.stringify(v, null, 2));
  return f;
}
function trial(name, env) {
  const out = path.join(TMP, `out-${name}`);
  const r = spawnSync(process.execPath, [path.join(HERE, 'trial.js')], { env: { ...process.env, ...env, R9_OUT: out }, encoding: 'utf8' });
  const res = fs.existsSync(path.join(out, 'results.json')) ? read(path.join(out, 'results.json')) : null;
  const unexplained = res ? res.mismatches.filter((m) => !m.explanation).map((m) => m.check) : [];
  const guards = res ? [...res.problems.protected, ...res.problems.preExecution, ...res.problems.structure] : [];
  return { exit: r.status, unexplained, stale: res ? res.staleExplanations : [], guards, coverage: res ? res.problems.coverage : [], line: `${r.stdout}${r.stderr}`.split('\n').find((l) => l.startsWith('R9:')) ?? '', detail: r.status === 2 || r.status === 3 ? `${r.stdout}${r.stderr}`.slice(0, 800) : undefined };
}
/** Temporarily change one tracked file by appending a newline; always restore its exact bytes. */
function touched(file, fn) {
  const orig = fs.readFileSync(file);
  try { fs.writeFileSync(file, Buffer.concat([orig, Buffer.from('\n')])); return fn(); } finally { fs.writeFileSync(file, orig); }
}

const DEVIATIONS = path.join(HERE, 'deviations.json');
const PREDICTIONS = path.join(HERE, 'predictions.json');
const programsCopy = (name, edit) => {
  const dir = path.join(TMP, name);
  fs.mkdirSync(dir);
  for (const x of ['gerd', 'uti']) {
    const v = read(path.join(HERE, `${x}-education.episode-only.ppl.json`));
    edit(v, x);
    fs.writeFileSync(path.join(dir, `${x}-education.episode-only.ppl.json`), JSON.stringify(v, null, 2));
  }
  return dir;
};

const FAULTS = [
  // ---- harness checks
  ['H1', 'harness', 'unexplained mismatch: one pinned explanation removed', () => ({ R9_DEVIATIONS: jsonCopy('h1', DEVIATIONS, (v) => v.explanations.shift()) }), (r) => r.exit === 1 && r.unexplained.length === 1],
  ['H2', 'harness', 'stale explanation: an entry for an observation that matches its prediction', () => ({ R9_DEVIATIONS: jsonCopy('h2', DEVIATIONS, (v) => v.explanations.push({ check: 'gerd.C2.eo.query', expected: 'Known(true) supporting [s1/r1@1]', observed: 'Known(true) supporting [s1/r1@1]', classification: 'x', contract: 'x', explanation: 'x' })) }), (r) => r.exit === 1 && r.stale.includes('gerd.C2.eo.query') && r.unexplained.length === 0],
  ['H3', 'harness', 'changed expected/observed pair: the pinned observed value of one entry altered', () => ({ R9_DEVIATIONS: jsonCopy('h3', DEVIATIONS, (v) => { v.explanations[0].observed = `${v.explanations[0].observed} (altered)`; }) }), (r) => r.exit === 1 && r.stale.length === 1 && r.unexplained.length === 1],
  ['H3b', 'harness', 'changed expected/observed pair: a different candidate substituted in a prediction (R7 review follow-up)', () => ({ R9_PREDICTIONS: jsonCopy('h3b', PREDICTIONS, (v) => { v.cases.C5b.same.query = 'Unresolved(Inadmissible) candidates [s1/WRONG-RECORD@1]'; }) }), (r) => r.exit === 1 && r.unexplained.includes('gerd.C5b.same.query') && r.unexplained.includes('uti.C5b.same.query')],
  ['H4', 'harness', 'missing predicted case (N3 removed from predictions)', () => ({ R9_PREDICTIONS: jsonCopy('h4', PREDICTIONS, (v) => { delete v.cases.N3; }) }), (r) => r.exit === 1 && r.coverage.some((p) => p.includes('missing predicted case N3'))],
  ['H5', 'harness', 'missing output field (a predicted field the harness does not produce)', () => ({ R9_PREDICTIONS: jsonCopy('h5', PREDICTIONS, (v) => { v.cases.C2.eo.trace = 'x'; }) }), (r) => r.exit === 1 && r.coverage.some((p) => p.includes('missing output field') && p.includes('C2.eo.trace'))],
  ['H6', 'harness', 'build failure (syntax error in a library copy)', () => ({ R9_LIB: libCopy('h6', 'index.ts', '/**\n * @prism/pathway-language', 'export const = ;\n/**\n * @prism/pathway-language') }), (r) => r.exit === 2],
  ['H7', 'harness', 'execution failure (the runner throws in a library copy)', () => ({ R9_LIB: libCopy('h7', 'try/try-ppl.ts', "export function run(argv: readonly string[], cwd: string = process.cwd()): RunOutput {", "export function run(argv: readonly string[], cwd: string = process.cwd()): RunOutput {\n  if (argv.length >= 0) throw new Error('R9 fault H7');") }), (r) => r.exit === 3],
  ['H8', 'harness', 'protected input changed (one byte appended to libs/pathway-language/try/assess/README.md, restored)', () => ({ __touch: path.join(LIB, 'try/assess/README.md') }), (r) => r.exit === 1 && r.guards.some((g) => g.includes('protected inputs differ'))],
  ['H9', 'harness', 'pre-execution file changed (one byte appended to artifacts/R9/mapping.md, restored)', () => ({ __touch: path.join(HERE, 'mapping.md') }), (r) => r.exit === 1 && r.guards.some((g) => g.includes('pre-execution files differ'))],
  // ---- behavior (library or program copies; guards must stay clean)
  ['B1', 'behavior', 'episode-only treats another encounter as inadmissible (s3/encounter.ts consults the encounter)', () => ({ R9_LIB: libCopy('b1', 's3/encounter.ts', "encounter: episodeOnly ? { outcome: 'NotConsulted' } : compare(payload, contextEncounter),", "encounter: episodeOnly && globalThis.Symbol === undefined ? { outcome: 'NotConsulted' } : compare(payload, contextEncounter),") })],
  ['B2', 'behavior', 'another episode admitted (s3/episode.ts: OtherEpisode becomes Matches)', () => ({ R9_LIB: libCopy('b2', 's3/episode.ts', ": { outcome: 'DoesNotMatch', reason: 'OtherEpisode', recordEpisode: value, contextEpisode: ctx.known };", ": { outcome: 'Matches', recordEpisode: value };") })],
  ['B3', 'behavior', 'missing evidence read as a negative answer (s6/evidence.ts: Unresolved(Missing) alone becomes Known(false))', () => ({ R9_LIB: libCopy('b3', 's6/evidence.ts', "    evidence = { status: 'Unresolved', causes: c.causes, candidateEvidenceIds: candidates.filter((n, i) => i === 0 || compareNodes(candidates[i - 1]!, n) !== 0) };", "    evidence = c.causes.length === 1 && c.causes[0] === 'Missing' ? { status: 'Known', value: false, supportingEvidenceIds: [], provenance: [] } : { status: 'Unresolved', causes: c.causes, candidateEvidenceIds: candidates.filter((n, i) => i === 0 || compareNodes(candidates[i - 1]!, n) !== 0) };") })],
  ['B4', 'behavior', 'conflict resolved by the latest record (s6/base.ts: the side holding the last record in key order wins)', () => ({ R9_LIB: libCopy('b4', 's6/base.ts', 'const S = supporting.length > 0;\n  const R = refuting.length > 0;', "const latest = [...supporting, ...refuting].sort(compareNodes).at(-1);\n  const S = supporting.length > 0 && (refuting.length === 0 || supporting.includes(latest!));\n  const R = refuting.length > 0 && !S;\n  if (!S) supporting.splice(0); if (!R) refuting.splice(0);") })],
  ['B5', 'behavior', 'validation encounter replaces the origin (assessment.ts step 15)', () => ({ R9_LIB: libCopy('b5', 'assessment.ts', '...(request.originEncounter ? { originEncounter: request.originEncounter } : {}),', '...(request.originEncounter ? { originEncounter: run.contextEncounter as EncounterBinding } : {}),') })],
  ['B6', 'behavior', 'B7 transition-context (encounter) check removed (assessment-reevaluation.ts)', () => ({ R9_LIB: libCopy('b6', 'assessment-reevaluation.ts', "  const sameEncounter = (r: (typeof t.responses)[number]) =>\n", "  const sameEncounter = (_r: (typeof t.responses)[number]) => true;\n  const _unused = (r: (typeof t.responses)[number]) =>\n") })],
  ['B7', 'behavior', 'an unrelated Recommendation component changed (program copy: exclusions reference the indication predicate)', () => ({ R9_PROGRAMS: programsCopy('b7', (v, x) => { v.nodes[2].exclusions = [{ ref: `p.${x}.clinician-reported` }]; }) })],
];

const results = [];
for (const [id, kind, title, setup, expected] of FAULTS) {
  const env = setup();
  const r = env.__touch ? touched(env.__touch, () => trial(id, {})) : trial(id, env);
  const caught = kind === 'behavior' ? r.exit === 1 && r.unexplained.length > 0 && r.guards.length === 0 : expected(r);
  results.push({ id, kind, title, caught, exit: r.exit, guardProblems: r.guards, unexplainedCount: r.unexplained.length, unexplained: r.unexplained.slice(0, 40), stale: r.stale, coverageProblems: r.coverage.slice(0, 5), summary: r.line, ...(r.detail && kind === 'behavior' ? { detail: r.detail } : {}) });
  console.log(`${id} ${caught ? 'CAUGHT' : 'NOT CAUGHT'} (exit ${r.exit}; ${r.unexplained.length} unexplained; guards ${r.guards.length}) ${title}`);
}
const clean = spawnSync('git', ['-C', REPO, 'status', '--porcelain', '--', path.join(LIB, 'try'), path.join(HERE, 'mapping.md')], { encoding: 'utf8' }).stdout.trim();
fs.writeFileSync(path.join(HERE, 'faults.json'), JSON.stringify({ node: process.version, restoredFilesClean: clean === '', faults: results }, null, 2) + '\n');
fs.rmSync(TMP, { recursive: true, force: true });
const missed = results.filter((r) => !r.caught);
console.log(`faults: ${results.length - missed.length}/${results.length} caught; touched files restored: ${clean === '' ? 'yes' : 'NO'}`);
process.exit(missed.length || clean !== '' ? 1 : 0);
