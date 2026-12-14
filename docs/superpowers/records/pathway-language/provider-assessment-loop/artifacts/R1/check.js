#!/usr/bin/env node
/**
 * R1 documentation checks (no engine code is used or changed). Exit 0 if all hold, else 1.
 * 1. Corpus pins: sketch sha256 equals the file and the manifest; every quoted line equals the file.
 * 2. Same mechanism: both sketches have identical structure apart from ids, text, citation and explanations.
 * 3. Reducer table (R1.md §6.1) agrees with an encoding of Stage A §8 rows and §4.3 Kleene rules.
 *    Same author as the table: a transcription-consistency check, not independent evidence.
 * 4. Relative links in R1.md resolve.
 * 5. (F1) §5 sketch baseEligibility/disposition marker sets equal those derived from the sketch JSON by the §4 rule.
 * 6. (F2) Hole cases E10, E14–E20 carry the code/pointer given by position-before-type precedence.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const HERE = __dirname;
const CORPUS = path.resolve(HERE, '../../../corpus');
const md = fs.readFileSync(path.join(HERE, '../R1.md'), 'utf8');
const fails = [];
const check = (ok, msg) => { if (!ok) fails.push(msg); };

// 1. Pins
const manifest = JSON.parse(fs.readFileSync(path.join(CORPUS, 'manifest.json'), 'utf8'));
const sketches = ['gerd-education.sketch.ppl.json', 'uti-education.sketch.ppl.json'].map((f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8')));
for (const s of sketches) for (const r of s.references) {
  const file = path.resolve(HERE, r.file);
  const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  check(sha === r.sha256, `${r.id}: sha256 mismatch`);
  check(manifest.files.some((m) => m.file === path.basename(file) && m.sha256 === sha), `${r.id}: manifest mismatch`);
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  for (const [n, q] of Object.entries(r.quote)) check(lines[Number(n) - 1] === q, `${r.id}: line ${n} quote differs`);
  check(Object.keys(r.quote).every((n) => n >= r.lines[0] && n <= r.lines[1]), `${r.id}: quote outside lines`);
}

// 2. Same mechanism: replace free text and identifiers, compare the remaining structure.
const FREE = new Set(['id', 'text', 'explains', 'rationale', 'sourceStatus', 'file', 'sha256', 'quote', 'cites', 'lines']);
const shape = (v, k) => FREE.has(k) ? '*' :
  Array.isArray(v) ? v.map((x) => shape(x)) :
  v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((key) => [key, shape(v[key], key)])) : v;
const [g, u] = sketches.map((s) => { const c = { ...s, package: { ...s.package, id: '*' } }; return JSON.stringify(shape(c)); });
check(g === u, 'sketches differ in executable structure');
const holes = (s) => JSON.stringify(s).match(/"id":"H-[A-Z-]+"/g).sort().join();
check(holes(sketches[0]) === holes(sketches[1]), 'sketches have different hole sets');

// 3. Reducer
const ORDER = ['Missing', 'Conflicting', 'Unavailable', 'Invalid', 'Inadmissible', 'InsufficientEvidence'];
const parse = (t) => {
  t = t.trim();
  if (t === 'T' || t === 'F') return { v: t };
  const m = /^U\(([A-Za-z,]+)\)$/.exec(t);
  if (!m) throw new Error(`bad value ${t}`);
  return { v: 'U', c: m[1].split(',') };
};
const show = (d) => (d.v === 'U' ? `U(${d.c.join(',')})` : d.v);
const all = (...ds) => {
  if (ds.some((d) => d.v === 'F')) return { v: 'F' };
  const us = ds.filter((d) => d.v === 'U');
  if (us.length) return { v: 'U', c: ORDER.filter((c) => us.some((d) => d.c.includes(c))) };
  return { v: 'T' };
};
const not = (d) => (d.v === 'U' ? d : { v: d.v === 'T' ? 'F' : 'T' });
function reduce(A, Il, P, X) {
  const I = all(A, Il);
  const base = all(I, P, not(X));
  const unresolved = [['indication', I], ['prerequisites', P], ['exclusions', X]].filter(([, d]) => d.v === 'U').map(([n]) => n);
  let r;
  if (I.v === 'F') r = ['NotApplicable', 'NOT_INDICATED', [], 1];
  else if (X.v === 'T') r = ['Withheld', 'EXCLUSION_ESTABLISHED', I.v === 'U' ? ['INDICATION_UNRESOLVED'] : [], 2];
  else if (P.v === 'F') r = ['NotApplicable', 'PREREQUISITE_UNSATISFIED', [], 3];
  else if (base.v === 'U') r = ['Unresolved', 'ELIGIBILITY_UNRESOLVED', [], 4];
  else r = ['Proposed', 'ELIGIBLE', [], 9];
  return [show(I), show(base), r[0], r[1], r[2].join(',') || '—', unresolved.join(',') || '—', String(r[3])];
}
const rows = md.split('\n').filter((l) => /^\| R1-C\d\d /.test(l));
check(rows.length === 18, `expected 18 reducer rows, found ${rows.length}`);
for (const row of rows) {
  const c = row.split('|').slice(1, -1).map((x) => x.trim());
  const got = reduce(...c.slice(1, 5).map(parse));
  const want = c.slice(5);
  check(JSON.stringify(got) === JSON.stringify(want), `${c[0]}: table ${want.join(' | ')} ≠ rules ${got.join(' | ')}`);
}

// 5. F1: §5 sketch marker sets follow the §4 component rule (base = I∪P∪X holes; disposition = base ∪ safety).
const holeIds = (v) => [...JSON.stringify(v ?? null).matchAll(/"id":"(H-[A-Z-]+)"/g)].map((m) => m[1]);
const set = (...xs) => [...new Set(xs.flat())].sort().join(', ');
for (const s of sketches) {
  const r = s.nodes.find((n) => n.kind === 'Recommendation');
  const base = set(holeIds(s.applicability), holeIds(r.indication), holeIds(r.prerequisites), holeIds(r.exclusions));
  const disp = set(base.split(', '), holeIds(r.safety));
  check(md.includes(`\`baseEligibility\` Marker[${base}]`), `§5 baseEligibility marker set ≠ derived [${base}]`);
  check(md.includes(`\`disposition\` Marker[${disp}]`), `§5 disposition marker set ≠ derived [${disp}]`);
}

// 6. F2: hole diagnostics follow position-before-type precedence (§4); table rows carry the derived code and pointer.
const WHOLE = { indication: 'Decision', prerequisites: 'Decision', exclusions: 'Decision', safety: 'SafetyRequirement' };
const holeDiag = (port, whole, type, at) => !whole ? ['UNSUPPORTED_CONSTRUCT', at]
  : type !== WHOLE[port] ? ['TYPE_MISMATCH', `${at}/hole`] : ['UNRESOLVED_AUTHORING_HOLE', `${at}/hole`];
const HOLE_CASES = [ // [case, port, whole position?, declared type, hole value pointer]
  ['E10', 'indication', true, 'UrgencyRequirement', '/nodes/3/indication'],
  ['E14', 'exclusions', false, 'Decision', '/nodes/3/exclusions/0'],
  ['E15', 'prerequisites', false, 'Decision', '/nodes/3/prerequisites/0/all/1'],
  ['E16', 'indication', false, 'Decision', '/nodes/3/indication/all/1'],
  ['E17', 'exclusions', false, 'SafetyRequirement', '/nodes/3/exclusions/0'],
  ['E18', 'indication', false, 'SafetyRequirement', '/nodes/3/indication/all/1'],
  ['E19', 'exclusions', true, 'SafetyRequirement', '/nodes/3/exclusions'],
  ['E20', 'safety', true, 'Decision', '/nodes/3/safety'],
];
for (const [id, port, whole, type, at] of HOLE_CASES) {
  const row = md.split('\n').find((l) => l.startsWith(`| R1-${id} `));
  const [code, ptr] = holeDiag(port, whole, type, at);
  check(row && row.split('|').at(-2).includes(`\`${code}\` \`${ptr}\``), `R1-${id}: table ≠ precedence rule ${code} ${ptr}`);
}
check(!/anywhere else it is `TYPE_MISMATCH`/.test(md), 'blanket SafetyRequirement TYPE_MISMATCH sentence still present');

// 4. Links
for (const [, link] of md.matchAll(/\]\(([^)#\s]+)\)/g)) {
  if (/^https?:/.test(link)) continue;
  check(fs.existsSync(path.resolve(HERE, '..', link)), `broken link ${link}`);
}

console.log(fails.length ? fails.map((f) => `FAIL ${f}`).join('\n') : `OK: pins (${sketches.length} sketches), same structure, ${rows.length} reducer rows agree with Stage A rules, sketch marker sets follow §4, ${HOLE_CASES.length} hole diagnostics follow precedence, links resolve`);
process.exit(fails.length ? 1 : 0);
