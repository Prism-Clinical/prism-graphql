#!/usr/bin/env node
'use strict';
// AV-A4 Repair 1 evidence helper (F1). Runs the built library in one process (a package is authentic only in the
// process that compiled it), CHECKS EVERY ENGINE RESULT AGAINST output-inventory.json BEFORE PROJECTING IT, then
// projects as AV-A4.md §5.6 (unchanged). A result with any violation becomes `engine-defect` and is not projected.
// It is not the executor (AV-B6): no limits, no fingerprints, no engine record.
//   node probe-r1.cjs <lib> corpus     the corpus of expectations.md §3: projections, violations, projection/class diffs, coverage
//   node probe-r1.cjs <lib> inject     injections INJ-01…11 and their unmutated controls
// A4R1_FAULT=FA loads the inventory without the seven Recommendation members; A4R1_FAULT=FB ignores unknown members.
const fs = require('node:fs');
const path = require('node:path');
const { isDeepStrictEqual } = require('node:util');

const [libArg, mode] = process.argv.slice(2);
const lib = path.resolve(libArg);
const L = require(path.join(lib, 'dist/index.js'));
const { scenarioInput, InputError } = require(path.join(lib, 'dist/try/try-ppl.js'));
const REPO = path.resolve(lib, '..', '..');
const HERE = __dirname;
const EX = path.join(HERE, '..', 'examples');
const A3W = path.join(HERE, '..', '..', 'AV-A3', 'worked');
const FAULT = process.env.A4R1_FAULT || null;
const hits = { FA: 0, FB: 0 };
const cu = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const esc = (k) => k.replace(/~/g, '~0').replace(/\//g, '~1');

// ------------------------------------------------------------------ inventory
const inventory = read(path.join(HERE, 'output-inventory.json')).roots;
const SEVEN = ['applicability', 'indicationLocal', 'indication', 'prerequisites', 'exclusions', 'baseEligibility', 'selection'];
if (FAULT === 'FA') {
  for (const r of ['output_normal_recommendation', 'output_preview_recommendation']) {
    for (const p of Object.keys(inventory[r])) {
      if (SEVEN.some((m) => p === `/${m}` || p.startsWith(`/${m}/`))) { delete inventory[r][p]; hits.FA += 1; }
    }
    for (const s of inventory[r][''].shapes) {
      if (s.object) for (const k of ['required', 'optional']) s.object[k] = s.object[k].filter((m) => !SEVEN.includes(m));
    }
  }
}
const KIND = { Predicate: 'predicate', Finding: 'finding', EvidenceQuery: 'query', Recommendation: 'recommendation' };
const observed = new Set();

function typeOk(s, v) {
  if ('literal' in s) return v === s.literal;
  if (s.type === 'string') return typeof v === 'string';
  if (s.type === 'number') return typeof v === 'number';
  if (s.type === 'boolean') return typeof v === 'boolean';
  if (s.pattern) return typeof v === 'string' && new RegExp(s.pattern).test(v);
  return false;
}
const isJson = (v) => v === null || ['string', 'number', 'boolean'].includes(typeof v) ||
  (Array.isArray(v) ? v.every(isJson) : typeof v === 'object' && Object.values(v).every(isJson));

/** Validates `v` at position `pat` of `root`; `cpath` is the concrete pointer reported. `outputs` handles delegation. */
function validate(root, v, pat, cpath, out, kinds, outMode) {
  const pos = inventory[root][pat];
  if (!pos) { out.push(`UNKNOWN-ENGINE-MEMBER:${cpath}`); return; }
  observed.add(`${root} ${pat}`);
  if (pos.class === 'opaque' || v === undefined) return;
  const shapes = pos.shapes;
  if (shapes.some((s) => s.type === 'json' || s.type === 'unknown')) {
    if (!isJson(v)) out.push(`VALUE-NOT-IN-INVENTORY:${cpath}`);
    return;
  }
  if (shapes.some((s) => s.delegated)) {
    // One output: checked against the root of its declaration's kind in this mode.
    const id = cpath.slice(cpath.lastIndexOf('/') + 1).replace(/~1/g, '/').replace(/~0/g, '~');
    const kind = KIND[kinds[id]];
    if (!kind) { out.push(`UNKNOWN-ENGINE-MEMBER:${cpath}`); return; }
    validate(`output_${outMode}_${kind}`, v, '', cpath, out, kinds, outMode);
    return;
  }
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
    const map = shapes.find((s) => s.map);
    if (map) { for (const k of Object.keys(v)) validate(root, v[k], `${pat}/*`, `${cpath}/${esc(k)}`, out, kinds, outMode); return; }
    const objs = shapes.filter((s) => s.object).map((s) => s.object);
    if (objs.length === 0) { out.push(`VALUE-NOT-IN-INVENTORY:${cpath}`); return; }
    const known = new Set(objs.flatMap((o) => [...o.required, ...o.optional]));
    const keys = Object.keys(v).filter((k) => v[k] !== undefined || known.has(k));
    for (const k of keys) {
      if (!known.has(k)) {
        if (FAULT === 'FB') { hits.FB += 1; continue; }
        out.push(`UNKNOWN-ENGINE-MEMBER:${cpath}/${esc(k)}`);
      }
    }
    const present = keys.filter((k) => known.has(k) && v[k] !== undefined);
    const fits = objs.some((o) => o.required.every((k) => present.includes(k)) && present.every((k) => o.required.includes(k) || o.optional.includes(k)));
    if (!fits) out.push(`SHAPE-MISMATCH:${cpath}`);
    for (const k of present) validate(root, v[k], `${pat}/${esc(k)}`, `${cpath}/${esc(k)}`, out, kinds, outMode);
    return;
  }
  if (Array.isArray(v)) {
    const arr = shapes.filter((s) => s.array);
    const ok = arr.some((s) => s.array === 'list' || s.length === v.length);
    if (!ok) { out.push(`VALUE-NOT-IN-INVENTORY:${cpath}`); return; }
    v.forEach((x, i) => validate(root, x, `${pat}/[]`, `${cpath}/${i}`, out, kinds, outMode));
    return;
  }
  if (!shapes.some((s) => typeOk(s, v))) out.push(`VALUE-NOT-IN-INVENTORY:${cpath}`);
}

/** Leaves (primitives and arrays) of the positions classed `compared`, as pointer → canonical JSON. */
function comparedLeaves(root, v, pat, cpath, acc) {
  const pos = inventory[root][pat];
  if (!pos || v === undefined) return acc;
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
    for (const k of Object.keys(v)) comparedLeaves(root, v[k], `${pat}/${esc(k)}`, `${cpath}/${esc(k)}`, acc);
  } else if (pos.class === 'compared') acc[cpath] = JSON.stringify(Array.isArray(v) ? v : v);
  return acc;
}
function leaves(v, at = '', acc = {}) {
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) { for (const k of Object.keys(v)) leaves(v[k], `${at}/${esc(k)}`, acc); } else acc[at] = JSON.stringify(v);
  return acc;
}

// ------------------------------------------------------------------ projection (AV-A4.md §5.6, unchanged)
function project(kind, o, need) {
  if (kind === 'finding') return { status: o.status, ...(o.urgency ? { urgency: o.urgency } : {}) };
  if (kind === 'predicate') return o.marker ? { marker: o.marker } : { decision: o.decision };
  if (kind === 'recommendation') return { disposition: o.disposition, unresolvedComponents: o.unresolvedComponents };
  if (o.marker) return { marker: o.marker };
  const { status, value, causes } = o.evidence;
  const evidence = status === 'Known' ? { status, value } : { status, causes };
  if (!need) return { evidence };
  const n = need.need;
  return { evidence, need: n.kind === 'deferred' ? { kind: n.kind, unresolvedBindings: n.unresolvedBindings } : { kind: n.kind } };
}

// ------------------------------------------------------------------ one program over raw inputs
const violations = [];
const projectionDiffs = [];
const stats = { runs: 0, results: 0, outputs: 0, needs: 0, configurationErrors: 0, recommendationOutputs: { normal: 0, preview: 0 } };

function compileAll(source, modes) {
  const compiled = {};
  const records = modes.map((m) => {
    const c = m === 'normal' ? L.experimentalCompile(source) : L.experimentalCompilePreview(source);
    compiled[m] = c;
    const cv = [];
    validate(`compile_${m}`, c, '', '', cv, {}, m);
    for (const x of cv) violations.push({ where: `compile ${m}`, violation: x });
    const diagnostics = c.diagnostics.map((d) => ({ code: d.code, location: d.location, hole: d.hole ?? null }))
      .sort((a, b) => cu(a.code, b.code) || cu(a.location, b.location) || cu(a.hole ?? '', b.hole ?? ''));
    const kinds = kindsOf(source);
    const holes = c.outcome === 'CompileFailure' ? [...new Set(c.diagnostics.filter((d) => d.hole).map((d) => d.hole))] : c.package.holes.map((h) => h.id);
    const declarations = c.outcome === 'CompileFailure' ? [] : Object.keys(kinds).sort(cu).map((id) => ({ id, kind: kinds[id] }));
    return { mode: m, outcome: c.outcome, diagnostics, declarations, holes: holes.sort(cu), packageId: c.outcome === 'CompileFailure' ? null : c.package.packageId };
  });
  return { compiled, records };
}
function kindsOf(source) {
  return Object.fromEntries([['applicability', 'Predicate'], ...(source.nodes || []).map((n) => [n.id, n.kind])]);
}

/** Runs one case; returns {class, errorClass, outputs} after validating every result. */
function runCase(where, source, compiled, caseMode, input) {
  const kinds = kindsOf(source);
  const c = compiled[caseMode];
  if (c.outcome === 'CompileFailure') return { cls: 'not-compiled', errorClass: null, outputs: [] };
  let result;
  stats.runs += 1;
  try {
    result = caseMode === 'normal' ? L.experimentalExecuteFromRawRecords(c.package, input) : L.experimentalExecutePreviewFromRawRecords(c.package, input);
  } catch (e) {
    if (e instanceof L.RawExecutionConfigurationError || e instanceof L.RawPreviewConfigurationError) {
      stats.configurationErrors += 1;
      return { cls: 'configuration-error', errorClass: e.constructor.name, outputs: [] };
    }
    return { cls: 'engine-defect', errorClass: e.constructor.name, outputs: [] };
  }
  stats.results += 1;
  const found = [];
  validate(`execution_${caseMode}`, result, '', '', found, kinds, caseMode);
  const needs = {};
  if (caseMode === 'normal') {
    for (const q of Object.keys(kinds).filter((k) => kinds[k] === 'EvidenceQuery').sort(cu)) {
      let n;
      try { n = L.experimentalQueryNeed({ package: c.package, query: q, ...input }); } catch (e) {
        if (e instanceof L.QueryNeedConfigurationError) { stats.configurationErrors += 1; continue; }
        return { cls: 'engine-defect', errorClass: e.constructor.name, outputs: [] };
      }
      stats.needs += 1;
      const nv = [];
      validate('need', n, '', '', nv, {}, 'normal');
      found.push(...nv.map((x) => x.replace(':', `:/needs/${esc(q)}`)));
      const evidence = result.scope === 'one-query-program-from-raw-records' ? result.queryEvidence : result.queryEvidenceResults.find((r) => r.query === q);
      if (!isDeepStrictEqual(n.queryEvidence, evidence)) found.push(`NEED-EVIDENCE-INCONSISTENT:/needs/${esc(q)}`);
      needs[q] = n;
    }
  }
  if (found.length) {
    for (const x of found) violations.push({ where, violation: x });
    return { cls: 'engine-defect', errorClass: null, reasons: found, outputs: [] };
  }
  const outputs = Object.keys(result.outputs).sort(cu).map((id) => {
    const kind = KIND[kinds[id]];
    stats.outputs += 1;
    if (kind === 'recommendation') stats.recommendationOutputs[caseMode] += 1;
    const value = project(kind, result.outputs[id], needs[id]);
    // G5: the projection holds exactly the `compared` leaves of the raw output (and of the need, for a query)
    const want = comparedLeaves(`output_${caseMode}_${kind}`, result.outputs[id], '', '', {});
    if (needs[id]) Object.assign(want, comparedLeaves('need', needs[id], '', '', {}));
    const got = leaves(value);
    for (const p of new Set([...Object.keys(want), ...Object.keys(got)])) {
      if (want[p] !== got[p]) projectionDiffs.push({ where: `${where} ${id}`, path: p, compared: want[p] ?? null, projected: got[p] ?? null });
    }
    return { declarationId: id, kind, value };
  });
  return { cls: 'evaluated', errorClass: null, outputs };
}

function scenarioCase(where, source, compiled, caseMode, scenario) {
  let input;
  try { input = scenarioInput(scenario).input; } catch (e) {
    if (e instanceof InputError) return { cls: 'invalid-case', errorClass: null, outputs: [] };
    throw e;
  }
  return runCase(where, source, compiled, caseMode, input);
}

// ------------------------------------------------------------------ documents (A2' / G6)
const DOCS = {
  'AR-S': [path.join(lib, 'try/programs/schematic.ppl.json'), path.join(EX, 'cases-S.json'), path.join(A3W, 'configuration.json')],
  'AR-M': [path.join(A3W, 'program-2.json'), path.join(EX, 'cases-M.json'), path.join(A3W, 'configuration.json')],
  'AR-V': [path.join(A3W, 'program-2.json'), path.join(EX, 'cases-V.json'), path.join(A3W, 'configuration.json')],
  'AR-H': [path.join(lib, 'try/programs/schematic-preview.ppl.json'), path.join(EX, 'cases-H.json'), path.join(EX, 'configuration-both.json')],
  'AR-Hn': [path.join(lib, 'try/programs/schematic-preview.ppl.json'), path.join(HERE, 'examples', 'cases-Hn.json'), path.join(A3W, 'configuration.json')],
};
function document(name) {
  const [programPath, casesPath, configPath] = DOCS[name];
  const source = read(programPath);
  const modes = ['normal', 'preview'].filter((m) => read(configPath).compileModes.includes(m));
  const { compiled, records } = compileAll(source, modes);
  const cases = [...read(casesPath).cases].sort((a, b) => cu(a.caseId, b.caseId)).map((c) => {
    const r = scenarioCase(`${name} ${c.caseId}`, source, compiled, c.compileMode, c.input);
    return { caseId: c.caseId, compileMode: c.compileMode, class: r.cls, errorClass: r.errorClass, outputs: r.outputs };
  });
  const authored = source && source.package && typeof source.package.id === 'string' ? source.package.id : null;
  return { authoredPackageId: authored, compile: records, cases };
}

function applyPatch(doc, patch) {
  const copy = JSON.parse(JSON.stringify(doc));
  for (const op of patch || []) {
    if (op.op !== 'replace') throw new Error(`unsupported patch op ${op.op}`);
    const parts = op.path.split('/').slice(1).map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'));
    const last = parts.pop();
    parts.reduce((o, k) => o[k], copy)[last] = op.value;
  }
  return copy;
}
const rawInput = (i) => ({ subject: i.context.subject, revisions: i.records, retractions: i.retractions, contextEncounter: i.context.encounter,
  contextEpisode: i.context.episode, snapshot: { id: i.snapshot, coverage: i.coverage, failures: i.failures, rejectedItems: i.rejectedItems } });

function corpus() {
  const documents = {};
  for (const name of Object.keys(DOCS)) documents[name] = document(name);
  const P = path.join(REPO, 'docs/superpowers/records/pathway-language/programs');
  const examples = fs.readdirSync(path.join(P, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const f of examples) {
    const ex = read(path.join(P, 'examples', f));
    const source = applyPatch(read(path.join(P, 'examples', ex.program.file)), ex.program.patch);
    const { compiled } = compileAll(source, ['normal', 'preview']);
    if (!ex.input || !ex.input.records) continue;
    for (const m of ['normal', 'preview']) runCase(`${f} ${m}`, source, compiled, m, rawInput(ex.input));
  }
  const G = path.join(lib, 'try/gerd');
  const scen = fs.readdirSync(path.join(G, 'scenarios')).filter((f) => f.endsWith('.json')).sort();
  for (const [prog, m] of [['synthetic.ppl.json', 'normal'], ['source-preview.ppl.json', 'preview']]) {
    const source = read(path.join(G, prog));
    const { compiled } = compileAll(source, [m]);
    for (const s of scen) scenarioCase(`gerd ${prog} ${s}`, source, compiled, m, read(path.join(G, 'scenarios', s)));
  }
  const all = Object.entries(inventory).flatMap(([r, ps]) => Object.keys(ps).map((p) => `${r} ${p}`));
  const unobserved = all.filter((k) => !observed.has(k));
  return { documents, violations, projectionDiffs, stats, examples: examples.length, gerdScenarios: scen.length,
    coverage: { positions: all.length, observed: all.length - unobserved.length, unobserved }, hits };
}

// ------------------------------------------------------------------ injections (G7)
function inject() {
  const all = (src, casesPath, caseId, m, configModes) => {
    const source = read(src);
    const { compiled } = compileAll(source, configModes);
    const c = read(casesPath).cases.find((x) => x.caseId === caseId);
    const input = scenarioInput(c.input).input;
    const pkg = compiled[m].package;
    const result = m === 'normal' ? L.experimentalExecuteFromRawRecords(pkg, input) : L.experimentalExecutePreviewFromRawRecords(pkg, input);
    return { source, compiled, input, pkg, result, kinds: kindsOf(source) };
  };
  const M = all(DOCS['AR-M'][0], DOCS['AR-M'][1], 'all-met', 'normal', ['normal']);
  const H = all(DOCS['AR-H'][0], DOCS['AR-H'][1], 'unfinished-rule-preview', 'preview', ['normal', 'preview']);
  const need = L.experimentalQueryNeed({ package: M.pkg, query: 'q.veltry-step', ...M.input });
  const clone = (v) => structuredClone(v);
  const run = (root, v, kinds, m) => { const out = []; validate(root, v, '', '', out, kinds, m); return out; };
  const cases = {
    'INJ-01': ['execution_normal', M, (r) => { r.extra = 1; }],
    'INJ-02': ['execution_normal', M, (r) => { r.outputs['r.walking-leaflet'].extra = 1; }],
    'INJ-03': ['execution_normal', M, (r) => { r.outputs['r.walking-leaflet'].disposition.extra = 1; }],
    'INJ-04': ['execution_normal', M, (r) => { r.outputs['r.walking-leaflet'].applicability.decision.extra = 1; }],
    'INJ-05': ['execution_normal', M, (r) => { r.queryEvidenceResults[0].extra = 1; }],
    'INJ-06': ['need', null, (r) => { r.need.extra = 1; }],
    'INJ-07': ['execution_preview', H, (r) => { r.markers[0].extra = 1; }],
    'INJ-08': ['execution_preview', H, (r) => { r.outputs['f.both'].status.marker.extra = 1; }],
    'INJ-09': ['execution_normal', M, (r) => { r.outputs['r.walking-leaflet'].finalization = 'Finalized'; }],
    'INJ-10': ['execution_normal', M, (r) => { delete r.outputs['r.walking-leaflet'].selection; }],
    'INJ-11': ['compile_normal', null, (r) => { r.diagnostics[0].extra = 1; }],
  };
  const out = {};
  for (const [id, [root, ctx, mutate]] of Object.entries(cases)) {
    let base;
    if (root === 'need') base = need;
    else if (root === 'compile_normal') base = { ...H.compiled.normal, diagnostics: H.compiled.normal.diagnostics };
    else base = ctx.result;
    const mode = root.endsWith('preview') ? 'preview' : 'normal';
    const kinds = ctx ? ctx.kinds : {};
    const control = run(root, base, kinds, mode);
    const copy = root === 'compile_normal' ? { ...base, diagnostics: clone(base.diagnostics) } : clone(base);
    mutate(copy);
    out[id] = { control, violations: run(root, copy, kinds, mode) };
  }
  return { injections: out, hits };
}

process.stdout.write(JSON.stringify(mode === 'inject' ? inject() : corpus()) + '\n');
