#!/usr/bin/env node
'use strict';
// AV-A4 evidence helper (check A2): runs one program over one case collection with the existing library in ONE
// process (a package is authentic only in the process that compiled it, src/execute/raw.ts:186-187) and prints
// the projection AV-A4.md §5.7 defines for `compile` and `cases[].{caseId, compileMode, class, outputs}`.
// It is not the executor (AV-B6): no limits, no fingerprints, no reason codes, no engine record.
//   node probe-a4.cjs <libs/pathway-language dir with dist/> <program.json> <cases.json> <configuration.json>
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const [lib, programPath, casesPath, configPath] = process.argv.slice(2);
const { run } = require(path.join(lib, 'dist/try/try-ppl.js'));
const L = require(path.join(lib, 'dist/index.js'));
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const source = read(programPath);
const cases = read(casesPath).cases;
const modes = read(configPath).compileModes;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'av-a4-'));
const cu = (a, b) => (a < b ? -1 : a > b ? 1 : 0); // JS string order is UTF-16 code-unit order
const KIND = { Predicate: 'predicate', Finding: 'finding', EvidenceQuery: 'query', Recommendation: 'recommendation' };
const kinds = Object.fromEntries([['applicability', 'Predicate'], ...source.nodes.map((n) => [n.id, n.kind])]);

const compiled = {};
const compile = ['normal', 'preview'].filter((m) => modes.includes(m)).map((mode) => {
  const c = mode === 'normal' ? L.experimentalCompile(source) : L.experimentalCompilePreview(source);
  compiled[mode] = c;
  const diagnostics = c.diagnostics.map((d) => ({ code: d.code, location: d.location, hole: d.hole ?? null }))
    .sort((a, b) => cu(a.code, b.code) || cu(a.location, b.location) || cu(a.hole ?? '', b.hole ?? ''));
  const holes = c.outcome === 'CompileFailure' ? [...new Set(c.diagnostics.filter((d) => d.hole).map((d) => d.hole))] : c.package.holes.map((h) => h.id);
  const declarations = c.outcome === 'CompileFailure' ? [] : Object.keys(kinds).sort(cu).map((id) => ({ id, kind: kinds[id] }));
  return { mode, outcome: c.outcome, diagnostics, declarations, holes: holes.sort(cu) };
});

function project(kind, o, preview, input, id, pkg) {
  process.stderr.write(`KEYS ${id} ${kind} ${JSON.stringify(Object.keys(o))}\n`);
  if (kind === 'finding') return { status: o.status, ...(o.urgency ? { urgency: o.urgency } : {}) };
  if (kind === 'predicate') return o.marker ? { marker: o.marker } : { decision: o.decision };
  if (kind === 'recommendation') return { disposition: o.disposition, unresolvedComponents: o.unresolvedComponents };
  if (o.marker) return { marker: o.marker };
  const { status, value, causes } = o.evidence;
  const evidence = status === 'Known' ? { status, value } : { status, causes };
  if (preview) return { evidence };
  const s = input;
  const n = L.experimentalQueryNeed({ package: pkg, query: id, subject: s.context.subject, contextEpisode: s.context.episode, contextEncounter: s.context.encounter,
    revisions: s.records, retractions: s.retractions, snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems } }).need;
  return { evidence, need: n.kind === 'deferred' ? { kind: n.kind, unresolvedBindings: n.unresolvedBindings } : { kind: n.kind } };
}

const out = [];
for (const c of [...cases].sort((a, b) => cu(a.caseId, b.caseId))) {
  const preview = c.compileMode === 'preview';
  const scenario = path.join(tmp, `${c.caseId}.json`);
  fs.writeFileSync(scenario, JSON.stringify(c.input));
  const r = run(['--program', programPath, '--scenario', scenario, '--json', ...(preview ? ['--preview'] : [])]);
  const cls = { 0: 'evaluated', 1: 'not-compiled', 2: 'invalid-case', 3: 'configuration-error' }[r.code] ?? `exit-${r.code}`;
  let outputs = [];
  if (cls === 'evaluated') {
    const x = JSON.parse(r.stdout).execution;
    const pkg = compiled[c.compileMode].package;
    outputs = Object.keys(x.outputs).sort(cu).map((id) => ({ declarationId: id, kind: KIND[kinds[id]], value: project(KIND[kinds[id]], x.outputs[id], preview, c.input, id, pkg) }));
  }
  const errorClass = cls === 'configuration-error' ? (/\((\w+):/.exec(r.stderr) || [])[1] ?? null : null;
  out.push({ caseId: c.caseId, compileMode: c.compileMode, class: cls, errorClass, outputs });
}
process.stdout.write(JSON.stringify({ compile, cases: out }) + '\n');
