#!/usr/bin/env node
/**
 * R1 documentation checks (no engine code is used or changed). Exit 0 if all hold, else 1.
 * 1. Corpus pins: sketch sha256 equals the file and the manifest; every quoted line equals the file.
 * 2. Same mechanism: both sketches have identical structure apart from ids, text, citation and explanations.
 * 3. Reducer table (R1.md §6.1) agrees with an encoding of Stage A §8 rows and §4.3 Kleene rules.
 *    Same author as the table: a transcription-consistency check, not independent evidence.
 * 4. Relative links in R1.md resolve.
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

// 4. Links
for (const [, link] of md.matchAll(/\]\(([^)#\s]+)\)/g)) {
  if (/^https?:/.test(link)) continue;
  check(fs.existsSync(path.resolve(HERE, '..', link)), `broken link ${link}`);
}

console.log(fails.length ? fails.map((f) => `FAIL ${f}`).join('\n') : `OK: pins (${sketches.length} sketches), same structure, ${rows.length} reducer rows agree with Stage A rules, links resolve`);
process.exit(fails.length ? 1 : 0);
