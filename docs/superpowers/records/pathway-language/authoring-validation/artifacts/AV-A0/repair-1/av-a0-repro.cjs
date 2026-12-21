#!/usr/bin/env node
'use strict';
// AV-A0 Repair 1: portable reproduction of the AV-A0 program census, program usage, expectation-shape
// census, export census and the six original controls (PC-a, PC-b, PC-c, NC-a, NC-b, INT).
// Discovery evidence helper only; not a testing framework.
//
// Usage (from anywhere):  node <repo>/docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A0/repair-1/av-a0-repro.cjs
//   --no-build      use the existing libs/pathway-language/dist instead of building first
//   --root <path>   repository root (default: `git rev-parse --show-toplevel` from this script's folder)
//   --print-types   also print the 233 exported type names
// Prerequisite: `npm ci --prefix libs/pathway-language` (node_modules; also supplies typescript).
// Exit: 0 all match and the repository is unchanged; 1 an observation differs; 2 prerequisite failed; 70 script defect.
// Expectations: ../expectations.md (14ebe59) and ./expectations.md (repair 1).

const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

class Prereq extends Error {}
const argv = process.argv.slice(2);
const opt = (n) => argv.includes(n);
const results = [];
const check = (name, ok, detail) => results.push({ name, ok: !!ok, detail: ok ? '' : detail });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function git(root, args, allowFail = false) {
  const r = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });
  if (r.error || (r.status !== 0 && !allowFail)) throw new Prereq(`git ${args.join(' ')} failed: ${r.error ? r.error.message : r.stderr.trim()}`);
  return r;
}

// ---------- expected values (see ./expectations.md for the source of each)
const PAL = 'docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/';
const PRG = 'docs/superpowers/records/pathway-language/programs/';
const TRY = 'libs/pathway-language/try/';
const K = { P: 'Predicate', Q: 'EvidenceQuery', F: 'Finding', R: 'Recommendation', E: 'EvidenceReference' };
const kinds = (s) => [...s].map((c) => K[c]).sort();
// [path, package id, kinds, holes, normal outcome, preview markers]
const PROGRAMS = [
  [PRG + 'gerd-progressive-dysphagia.ppl.json', 'gerd-pregnancy.alarm.progressive-dysphagia', 'PQFE', 3, 'CompileFailure', 5],
  [PRG + 'schematic-demo-finding.ppl.json', 'schematic.demo-finding', 'PQF', 0, 'Compiled', 0],
  [PAL + 'A1/uti-synthetic.ppl.json', 'trial.uti.synthetic-symptom-absence', 'PQF', 0, 'Compiled', 0],
  [PAL + 'C2/gerd-sources-edit.ppl.json', 'trial.gerd.synthetic-assessment', 'PQF', 0, 'Compiled', 0],
  [PAL + 'C2/uti-criteria-swap.ppl.json', 'trial.uti.synthetic-symptom-absence', 'PQF', 0, 'Compiled', 0],
  [PAL + 'R1/gerd-education.sketch.ppl.json', 'gerd-pregnancy.education.small-frequent-meals', 'PRE', 5, 'CompileFailure', 6],
  [PAL + 'R1/uti-education.sketch.ppl.json', 'uti-pregnancy.education.hydration', 'PRE', 5, 'CompileFailure', 6],
  [PAL + 'R6/gerd-education.companion.ppl.json', 'trial.r6.gerd.education-companion', 'PQRE', 0, 'Compiled', 0],
  [PAL + 'R6/uti-education.companion.ppl.json', 'trial.r6.uti.education-companion', 'PQRE', 0, 'Compiled', 0],
  [PAL + 'R9/gerd-education.episode-only.ppl.json', 'trial.r6.gerd.education-companion', 'PQRE', 0, 'Compiled', 0],
  [PAL + 'R9/uti-education.episode-only.ppl.json', 'trial.r6.uti.education-companion', 'PQRE', 0, 'Compiled', 0],
  [TRY + 'gerd/source-preview.ppl.json', 'gerd-pregnancy.alarm.progressive-dysphagia', 'PQFE', 3, 'CompileFailure', 5],
  [TRY + 'gerd/synthetic.ppl.json', 'trial.gerd.synthetic-assessment', 'PQF', 0, 'Compiled', 0],
  [TRY + 'programs/schematic-preview.ppl.json', 'schematic.demo-finding-preview', 'PQF', 1, 'CompileFailure', 3],
  [TRY + 'programs/schematic.ppl.json', 'schematic.demo-finding', 'PQF', 0, 'Compiled', 0],
];
const CENSUS = { files: 15, packageIds: 9, pairs: 6, singletons: 3, compiled: 10, refused: 5, holeDiagnostics: 17, preview: 15 };

// Consumer categories per program (inventory lock; see ./expectations.md). Indirect consumers found by
// reading code, which a basename search cannot see, are listed in INDIRECT with their path:line.
const USAGE = {
  'gerd-progressive-dysphagia.ppl.json': ['CHECK_PY', 'DOC', 'EXAMPLE', 'JEST', 'RECORD'],
  'schematic-demo-finding.ppl.json': ['CHECK_PY', 'DOC', 'EXAMPLE', 'JEST', 'RECORD'],
  'uti-synthetic.ppl.json': ['DOC', 'HARNESS', 'JEST', 'RECORD'],
  'gerd-sources-edit.ppl.json': ['DOC', 'HARNESS', 'RECORD'],
  'uti-criteria-swap.ppl.json': ['DOC', 'HARNESS', 'RECORD'],
  'gerd-education.sketch.ppl.json': ['CI_SCRIPT', 'DOC', 'JEST', 'PROGRAM_TEXT', 'RECORD'],
  'uti-education.sketch.ppl.json': ['CI_SCRIPT', 'DOC', 'JEST', 'PROGRAM_TEXT', 'RECORD'],
  'gerd-education.companion.ppl.json': ['DOC', 'HARNESS', 'JEST', 'RECORD'],
  'uti-education.companion.ppl.json': ['DOC', 'HARNESS', 'RECORD'],
  'gerd-education.episode-only.ppl.json': ['DOC', 'HARNESS'],
  'uti-education.episode-only.ppl.json': ['DOC', 'HARNESS'],
  'source-preview.ppl.json': ['CLI_SAMPLE', 'DOC', 'HARNESS', 'JEST', 'RECORD'],
  'synthetic.ppl.json': ['CLI_SAMPLE', 'DOC', 'HARNESS', 'JEST', 'RECORD'],
  'schematic-preview.ppl.json': ['CLI_SAMPLE', 'DOC', 'JEST'],
  // Repair 1 deviation D1: the 4bd1fbd lock had RECORD here, from AV-A0's own controls/PC-c.out (the
  // reproduction one-off failed to exclude the AV pack). Corrected after the first run; see AV-A0.md § Repair 1.
  'schematic.ppl.json': ['CLI_SAMPLE', 'DOC', 'JEST'],
};
const INDIRECT = [
  ['programs/*.ppl.json', 'CHECK_PY', 'docs/superpowers/records/pathway-language/programs/check.py:160-161 (os.listdir of programs/)'],
  ['programs/* named by an example', 'JEST', 'libs/pathway-language/src/__tests__/support/program-runner.ts:297-301 (reads examples/*.json, then ex.program.file)'],
  ['R1/*-education.sketch.ppl.json', 'JEST', 'libs/pathway-language/src/__tests__/compile-recommendation.test.ts:207 (template path)'],
];

// fixture/example expected shapes: family|keys -> count; field frequencies; comparison values
const SHAPES = {
  'CAN|equalPayload,undeclaredFields,variants': 12,
  'EA|causeAttribution,decision,evidence,needs,traceAssertions': 134,
  'EA|stages,traceAssertions': 26,
  'EA|evidence,stages,traceAssertions': 4,
  'EA|evidence,markers,needs,outcome,publication,traceAssertions': 3,
  'EA|diagnostics,needs,outcome,preview': 2,
  'PPL|causeAttribution,compile,outputs,preview,state,trace': 13,
  'PPL|causeAttribution,compile,outputs,preview,queryPreview,state,trace': 3,
};
const FIELDS = {
  CAN: { equalPayload: 12, undeclaredFields: 12, variants: 12 },
  EA: { causeAttribution: 134, decision: 134, diagnostics: 2, evidence: 141, markers: 3, needs: 139, outcome: 5, preview: 2, publication: 3, stages: 30, traceAssertions: 167 },
  PPL: { causeAttribution: 16, compile: 16, outputs: 16, preview: 16, queryPreview: 3, state: 16, trace: 16 },
};
const COMPARISON = { 'CAN|canonicalization-v1': 12, 'EA|compilation-v1': 2, 'EA|evaluation-v1': 134, 'EA|preview-v1': 3, 'EA|stage-v1': 30 };
const EXPORTS = { values: 68, functions: 31, classes: 24, constants: 13, types: 233 };

// ---------- helpers
const sortObj = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
const countHoles = (v) => { let n = 0; (function w(x) { if (x && typeof x === 'object') { if (!Array.isArray(x) && 'hole' in x) n++; for (const k in x) w(x[k]); } })(v); return n; };
const diagKeys = (ds) => ds.map((d) => `${d.code} ${d.location} ${d.hole ?? '-'}`).sort();
const statusOf = (root) => git(root, ['status', '--porcelain=v1', '--untracked-files=all']).stdout;

function runCli(LIB, args) {
  const r = spawnSync(process.execPath, [path.join(LIB, 'dist', 'try', 'try-ppl.js'), ...args], { cwd: LIB, encoding: 'utf8' });
  if (r.error) throw new Prereq(`cannot start the CLI: ${r.error.message}`);
  if (/Cannot find module|MODULE_NOT_FOUND|ERR_MODULE_NOT_FOUND|ERR_REQUIRE/.test(r.stderr)) throw new Prereq(`CLI module loading failed (exit ${r.status}): ${r.stderr.split('\n').find((l) => /Cannot find|Error/.test(l)) || r.stderr.slice(0, 200)}`);
  return r;
}

function main() {
  const here = __dirname;
  const ri = argv.indexOf('--root');
  const root = ri >= 0 ? path.resolve(argv[ri + 1]) : git(here, ['rev-parse', '--show-toplevel']).stdout.trim();
  const LIB = path.join(root, 'libs', 'pathway-language');
  const AV = 'docs/superpowers/records/pathway-language/authoring-validation/';
  const A0 = path.join(root, AV, 'artifacts', 'AV-A0');
  if (!fs.existsSync(path.join(LIB, 'package.json'))) throw new Prereq(`not a prism-graphql checkout: ${LIB}/package.json missing`);
  if (!fs.existsSync(path.join(LIB, 'node_modules', 'typescript'))) throw new Prereq('libs/pathway-language/node_modules missing: run `npm ci --prefix libs/pathway-language`');
  console.log(`root: ${root}\nnode: ${process.version}  HEAD: ${git(root, ['rev-parse', 'HEAD']).stdout.trim()}`);

  const before = statusOf(root);
  if (!opt('--no-build')) {
    const b = spawnSync('npm', ['run', 'build', '--prefix', LIB], { encoding: 'utf8' });
    if (b.error || b.status !== 0) throw new Prereq(`build failed (exit ${b.status}); an existing dist/ is NOT used:\n${(b.stdout + b.stderr).split('\n').filter((l) => /error/i.test(l)).slice(0, 5).join('\n')}`);
  }
  if (!fs.existsSync(path.join(LIB, 'dist', 'index.js'))) throw new Prereq('compiled library missing: libs/pathway-language/dist/index.js (build first, or omit --no-build)');
  let lib;
  try { lib = require(path.join(LIB, 'dist', 'index.js')); } catch (e) { throw new Prereq(`compiled library failed to load: ${e.message.split('\n')[0]}`); }
  if (typeof lib.experimentalCompile !== 'function') throw new Prereq('compiled library has no experimentalCompile export');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'av-a0-'));
  try {
    const read = (rel) => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8'));

    // ---- F1: program census from git
    const files = git(root, ['ls-files', '-z', '*.ppl.json']).stdout.split('\0').filter(Boolean).sort();
    check('census: tracked program file list', same(files, PROGRAMS.map((p) => p[0]).sort()), `git ls-files gives ${files.length}: missing ${PROGRAMS.map((p) => p[0]).filter((f) => !files.includes(f)).join(', ') || '-'}; extra ${files.filter((f) => !PROGRAMS.some((p) => p[0] === f)).join(', ') || '-'}`);
    const byId = {};
    const tot = { compiled: 0, refused: 0, holeDiagnostics: 0, preview: 0 };
    for (const f of files) {
      const src = read(f);
      const id = src.package && src.package.id;
      (byId[id] = byId[id] || []).push(f);
      const n = lib.experimentalCompile(src);
      const p = lib.experimentalCompilePreview(src);
      const ks = [...new Set([src.applicability && src.applicability.kind, ...(src.nodes || []).map((x) => x.kind), ...(src.references || []).map((x) => x.kind)].filter(Boolean))].sort();
      const holes = countHoles(src);
      if (n.outcome === 'Compiled') tot.compiled++; else tot.refused++;
      const onlyHoles = n.diagnostics.every((d) => d.code === 'UNRESOLVED_AUTHORING_HOLE');
      tot.holeDiagnostics += n.diagnostics.filter((d) => d.code === 'UNRESOLVED_AUTHORING_HOLE').length;
      if (p.outcome === 'PreviewPackage' && p.package.publication === 'Blocked') tot.preview++;
      const e = PROGRAMS.find((x) => x[0] === f);
      if (!e) continue;
      const got = [id, ks, holes, n.outcome, n.wellFormed, onlyHoles, n.diagnostics.length, p.outcome, p.package ? p.package.markers.length : null];
      const want = [e[1], kinds(e[2]), e[3], e[4], true, true, e[3], 'PreviewPackage', e[5]];
      check(`census: ${f}`, same(got, want), `got ${JSON.stringify(got)}, expected ${JSON.stringify(want)}`);
    }
    const sizes = Object.values(byId).map((v) => v.length);
    const census = { files: files.length, packageIds: sizes.length, pairs: sizes.filter((s) => s === 2).length, singletons: sizes.filter((s) => s === 1).length, ...tot };
    check('census: totals', same(census, CENSUS), `got ${JSON.stringify(census)}, expected ${JSON.stringify(CENSUS)}`);
    console.log('\nPackage IDs (shared IDs do not mean identical content or program identity):');
    for (const [id, fs_] of Object.entries(byId).sort()) {
      const blobs = new Set(fs_.map((f) => git(root, ['hash-object', f]).stdout.trim()));
      console.log(`  ${id}  files=${fs_.length}${fs_.length > 1 ? ` distinct-content=${blobs.size}` : ''}\n${fs_.map((f) => `    ${f}`).join('\n')}`);
    }
    // inventory reconciliation: every program path named in inventory-programs.md equals the git list, and the stated ID count matches
    const inv = fs.readFileSync(path.join(A0, 'inventory-programs.md'), 'utf8');
    const invPaths = [...new Set([...inv.matchAll(/`([^`\s]+\.ppl\.json)`/g)].map((m) => m[1]))].sort();
    check('inventory reconciliation: program paths in inventory-programs.md', same(invPaths, files), `inventory names ${invPaths.length}, git lists ${files.length}`);
    const stated = (inv.match(/^Distinct package IDs \(current\): (\d+)/m) || [])[1];
    check('inventory reconciliation: stated distinct package IDs', Number(stated) === census.packageIds, `inventory states ${stated}, git census gives ${census.packageIds}`);

    // ---- F1: usage (basename search over tracked files, excluding the AV pack)
    console.log('\nProgram consumers (git grep over tracked files, excluding the AV pack; categories by consumer path):');
    const cat = (p) => p.endsWith('.ppl.json') ? 'PROGRAM_TEXT'
      : p.startsWith('libs/pathway-language/src/__tests__/') ? 'JEST'
        : p.includes('/programs/examples/') ? 'EXAMPLE'
          : p.endsWith('programs/check.py') ? 'CHECK_PY'
            : p.endsWith('provider-assessment-loop/artifacts/R1/check.js') ? 'CI_SCRIPT'
              : p.endsWith('.md') ? 'DOC'
                : /\.(js|cjs|mjs|sh|py|ts)$/.test(p) ? 'HARNESS' : 'RECORD';
    for (const f of files) {
      const b = path.basename(f);
      const re = '(^|[^A-Za-z0-9_.-])' + b.replace(/[.]/g, '\\.');
      const g = git(root, ['grep', '-n', '-E', re, '--', '.', `:(exclude)${AV}`], true).stdout.split('\n').filter(Boolean);
      const hits = g.map((l) => { const [p, n] = l.split(':'); return { p, n }; }).filter((h) => h.p !== f);
      const cats = new Set(hits.map((h) => cat(h.p)));
      if (f.startsWith(TRY)) cats.add('CLI_SAMPLE');
      if (f.startsWith(PRG)) cats.add('CHECK_PY');
      const want = USAGE[b] || [];
      check(`usage: ${b}`, same([...cats].sort(), want), `got ${[...cats].sort()}, expected ${want}`);
      const code = hits.filter((h) => !['DOC', 'RECORD', 'PROGRAM_TEXT'].includes(cat(h.p)));
      console.log(`  ${f}\n    categories: ${[...cats].sort().join(', ')}${code.length ? '\n' + code.map((h) => `      ${cat(h.p)} ${h.p}:${h.n}`).join('\n') : ''}`);
    }
    console.log('  indirect consumers (read by hand; not found by basename):');
    for (const [what, c, where] of INDIRECT) console.log(`    ${what} -> ${c}: ${where}`);

    // ---- F2: expectation shapes
    const fx = git(root, ['ls-files', '-z', 'docs/superpowers/records/pathway-language/programs/examples/*.json', 'docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/fixtures/*.json']).stdout.split('\0').filter(Boolean);
    const shapes = {}; const fields = { CAN: {}, EA: {}, PPL: {} }; const comp = {}; const rep = {};
    for (const f of fx) {
      const d = read(f);
      const fam = f.includes('/examples/') ? 'PPL' : path.basename(f).split('-')[0];
      const keys = d.expected && typeof d.expected === 'object' ? Object.keys(d.expected).sort() : ['<not an object>'];
      const s = `${fam}|${keys.join(',')}`;
      shapes[s] = (shapes[s] || 0) + 1; rep[s] = rep[s] || f;
      for (const k of keys) fields[fam] && (fields[fam][k] = (fields[fam][k] || 0) + 1);
      if (d.comparison) comp[`${fam}|${d.comparison}`] = (comp[`${fam}|${d.comparison}`] || 0) + 1;
    }
    check('expectations: distinct shapes per family', same(sortObj(shapes), sortObj(SHAPES)), `got ${JSON.stringify(sortObj(shapes))}`);
    for (const fam of Object.keys(FIELDS)) check(`expectations: ${fam} field frequencies`, same(sortObj(fields[fam]), sortObj(FIELDS[fam])), `got ${JSON.stringify(sortObj(fields[fam]))}`);
    check('expectations: declared comparison values', same(sortObj(comp), sortObj(COMPARISON)), `got ${JSON.stringify(sortObj(comp))}`);
    console.log(`\nExpected-outcome shapes (${fx.length} files):`);
    for (const [s, n] of Object.entries(sortObj(shapes))) console.log(`  ${String(n).padStart(3)}  ${s}   e.g. ${rep[s]}`);

    // ---- O2: exports via the TypeScript checker (the package's own devDependency)
    const ts = require(path.join(LIB, 'node_modules', 'typescript'));
    const entry = path.join(LIB, 'src', 'index.ts');
    const prog = ts.createProgram([entry], { strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, moduleResolution: ts.ModuleResolutionKind.Node10, skipLibCheck: true, noEmit: true });
    const chk = prog.getTypeChecker();
    const ex = { functions: [], classes: [], constants: [], types: [] };
    for (const s of chk.getExportsOfModule(chk.getSymbolAtLocation(prog.getSourceFile(entry)))) {
      const t = s.flags & ts.SymbolFlags.Alias ? chk.getAliasedSymbol(s) : s;
      const F = ts.SymbolFlags;
      (t.flags & F.Class ? ex.classes : t.flags & F.Function ? ex.functions : t.flags & F.Variable ? ex.constants : ex.types).push(s.name);
    }
    const counts = { values: ex.functions.length + ex.classes.length + ex.constants.length, functions: ex.functions.length, classes: ex.classes.length, constants: ex.constants.length, types: ex.types.length };
    check('exports: TypeScript checker counts', same(counts, EXPORTS), `got ${JSON.stringify(counts)}`);
    check('exports: runtime value exports of dist/index.js', Object.keys(lib).filter((k) => k !== '__esModule').length === EXPORTS.values, `runtime has ${Object.keys(lib).length}`);
    check('exports: every class is an Error subclass', ex.classes.every((c) => lib[c] && lib[c].prototype instanceof Error), 'a class export is not an Error subclass');
    if (opt('--print-types')) console.log(`\nExported type names (${ex.types.length}):\n${ex.types.sort().join(', ')}`);

    // ---- original controls (predictions: ../expectations.md at 14ebe59)
    const pcA = lib.experimentalCompile(read(PRG + 'schematic-demo-finding.ppl.json'));
    check('PC-a compile demo', pcA.outcome === 'Compiled' && pcA.wellFormed === true && pcA.diagnostics.length === 0 && pcA.package && pcA.package.kind === 'CompiledPackage', `got ${pcA.outcome} wellFormed=${pcA.wellFormed} ${diagKeys(pcA.diagnostics)}`);
    const pcB = lib.experimentalCompile(read(PRG + 'gerd-progressive-dysphagia.ppl.json'));
    const wantB = ['UNRESOLVED_AUTHORING_HOLE /applicability/expr/hole H-SCOPE', 'UNRESOLVED_AUTHORING_HOLE /nodes/0/contract/hole H-EVIDENCE', 'UNRESOLVED_AUTHORING_HOLE /nodes/2/urgency/hole H-URGENCY'].sort();
    check('PC-b normal compile GERD draft', pcB.outcome === 'CompileFailure' && pcB.wellFormed === true && same(diagKeys(pcB.diagnostics), wantB), `got ${pcB.outcome} wellFormed=${pcB.wellFormed} ${JSON.stringify(diagKeys(pcB.diagnostics))}`);
    const ppl = ['--program', 'try/programs/schematic.ppl.json'];
    const pcC = runCli(LIB, [...ppl, '--scenario', 'try/scenarios/established.json']);
    const okC = pcC.status === 0 && /Compile:\s+Compiled, 0 diagnostics/.test(pcC.stdout) && /^\s+f\.demo\s+True:/m.test(pcC.stdout) && /^\s+q\.demo\s+Known\(true\)\s+supporting: s1\/r1@1/m.test(pcC.stdout);
    check('PC-c try:ppl established scenario', okC, `exit ${pcC.status}; ${pcC.stderr.slice(0, 200)}`);
    const sc = read(TRY + 'scenarios/established.json'); sc.clock = '2026-01-01T00:00:00Z';
    const scFile = path.join(tmp, 'nc-a-scenario.json'); fs.writeFileSync(scFile, JSON.stringify(sc, null, 2) + '\n');
    const ncA = runCli(LIB, [...ppl, '--scenario', scFile]);
    check('NC-a scenario with clock rejected', ncA.status === 2 && /input error: scenario has unsupported field\(s\) clock;/.test(ncA.stderr), `exit ${ncA.status}; ${ncA.stderr.slice(0, 200)}`);
    const nb = read(PRG + 'schematic-demo-finding.ppl.json');
    if (!same(nb.applicability.expr, { all: [] })) throw new Prereq('NC-b base changed: applicability.expr is not {"all":[]}');
    nb.applicability.expr = { any: [] };
    const nbFile = path.join(tmp, 'nc-b-program.json'); fs.writeFileSync(nbFile, JSON.stringify(nb, null, 2) + '\n');
    const ncB = lib.experimentalCompile(JSON.parse(fs.readFileSync(nbFile, 'utf8')));
    check('NC-b any in a program position', ncB.outcome === 'CompileFailure' && ncB.wellFormed === false && same(diagKeys(ncB.diagnostics), ['UNSUPPORTED_CONSTRUCT /applicability/expr -']) && /expression form 'any' is outside this subset in this position/.test(ncB.diagnostics[0].message), `got ${ncB.outcome} ${JSON.stringify(diagKeys(ncB.diagnostics))}`);

    // ---- historical evidence unchanged (needs history; skipped in a shallow clone)
    const hist = [['14ebe59', AV + 'artifacts/AV-A0/expectations.md'], ...['controls.cjs', 'census.cjs', 'exports.py', 'nc-a-scenario.json', 'nc-b-program.json', 'PC-a.txt', 'PC-b.txt', 'PC-c.out', 'NC-a.err', 'NC-b.txt'].map((n) => ['0146ae5', `${AV}artifacts/AV-A0/controls/${n}`])];
    for (const [c, p] of hist) {
      const old = git(root, ['rev-parse', '--verify', '--quiet', `${c}:${p}`], true);
      if (old.status !== 0) { console.log(`SKIP historical ${p}: ${c} not in this clone's history`); continue; }
      check(`historical byte-identity ${path.basename(p)} @ ${c}`, old.stdout.trim() === git(root, ['hash-object', p]).stdout.trim(), `${p} differs from ${c}`);
    }

    // ---- INT: before/after, taken before the temporary directory is removed
    const after = statusOf(root);
    check('INT repository status unchanged', after === before, `before:\n${before || '(clean)'}after:\n${after || '(clean)'}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  console.log('\nChecks:');
  for (const r of results) console.log(`  ${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.ok ? '' : `\n        ${r.detail}`}`);
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${failed ? 'MISMATCH' : 'OK'}: ${results.length - failed}/${results.length} checks match`);
  return failed ? 1 : 0;
}

try {
  process.exitCode = main();
} catch (e) {
  if (e instanceof Prereq) { console.error(`PREREQUISITE FAILED: ${e.message}`); process.exitCode = 2; } else { console.error(`SCRIPT DEFECT: ${e.stack}`); process.exitCode = 70; }
}
