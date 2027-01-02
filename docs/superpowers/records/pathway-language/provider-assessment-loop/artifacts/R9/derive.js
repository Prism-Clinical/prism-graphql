#!/usr/bin/env node
/**
 * R9 — derive the labelled experimental inputs and check them structurally. EXPERIMENTAL, NONCLINICAL.
 * Pure JSON: never compiles or evaluates a program, never loads libs/pathway-language.
 *
 *   node derive.js          write the two episode-only copies and the R9 scenarios, then check them
 *   node derive.js --check  check only (the harness calls `check()`); exit 1 on any difference
 *
 * Each derived file is produced by a minimal textual edit of its accepted source, so the committed
 * bytes stay reviewable. The check then compares PARSED JSON: a derived file must differ from its
 * source in exactly the listed JSON pointers, with exactly the listed old and new values.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const HERE = __dirname;
const R6 = path.join(HERE, '..', 'R6');
const REPO = path.resolve(HERE, '../../../../../../..');
const START = path.join(REPO, 'libs/pathway-language/try/assess/start.json');
const EXAMPLES = ['gerd', 'uti'];
const RULE_SAME = { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] };
const RULE_EO = { anyInEpisode: true };

/** Every differing JSON pointer between two parsed values (arrays compared by index). */
function diff(a, b, at = '', out = []) {
  const obj = (v) => v !== null && typeof v === 'object';
  if (obj(a) && obj(b) && Array.isArray(a) === Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const p = `${at}/${String(k).replaceAll('~', '~0').replaceAll('/', '~1')}`;
      if (!(k in a) || !(k in b)) out.push(p);
      else diff(a[k], b[k], p, out);
    }
  } else if (JSON.stringify(a) !== JSON.stringify(b)) out.push(at);
  return out;
}
const get = (v, pointer) => pointer.split('/').slice(1).reduce((t, k) => (t === undefined ? undefined : t[k.replaceAll('~1', '/').replaceAll('~0', '~')]), v);

// ---------- the derivations: [derived file, source file, [{pointer, from, to}], textual edit]

const program = (x) => ({
  file: path.join(HERE, `${x}-education.episode-only.ppl.json`),
  source: path.join(R6, `${x}-education.companion.ppl.json`),
  changes: [{ pointer: '/nodes/0/contract/admissible/encounter', from: RULE_SAME, to: RULE_EO }],
  // The only "encounter" member whose value is the eq rule: replace that block, keeping its indentation.
  edit: (t) => t.replace(/("encounter": )\{\n(\s*)"eq": \[[\s\S]*?"ctx\.encounter"\s*\}\s*\]\n(\s*)\}/, (_m, head, inner, close) => `${head}{\n${inner}"anyInEpisode": true\n${close}}`),
});

const R9_NOTE = (what) => `R9 FICTIONAL scenario (episode-scope trial), derived from the R6/try scenario named in artifacts/R9/mapping.md with exactly one executable change: ${what}. Not a patient; establishes no clinical fact.`;
/** [id, R6 base scenario (null = try/assess/start.json), pointer, new value, textual edit, description]. */
const SCENARIOS = [
  ['other-episode', 'affirmed', '/records/0/episode', 'E2', (t) => t.replace('"episode": "E1",\n      "encounter"', '"episode": "E2",\n      "encounter"'), 'the record is in episode E2 (context E1)'],
  ['no-encounter', 'affirmed', '/records/0/encounter', undefined, (t) => t.replace(/\n\s*"encounter": "N1",(\n\s*"concept")/, '$1'), 'the record has no encounter member'],
  ['malformed-encounter', 'affirmed', '/records/0/encounter', 7, (t) => t.replace(/("episode": "E1",\n\s*"encounter": )"N1"/, '$17'), 'the record encounter is the number 7 (not a well-formed EncounterRef)'],
  ['unknown-encounter', 'affirmed', '/context/encounter', { unknown: ['Conflicting'] }, (t) => t.replace(/("encounter": )\{\n(\s*)"known": "N1"\n(\s*)\}/, '$1{\n$2"unknown": [\n$2  "Conflicting"\n$2]\n$3}'), 'the evaluation encounter is unknown (Conflicting)'],
  ['unknown-episode', 'affirmed', '/context/episode', { unknown: ['Conflicting'] }, (t) => t.replace(/("episode": )\{\n(\s*)"known": "E1"\n(\s*)\}/, '$1{\n$2"unknown": [\n$2  "Conflicting"\n$2]\n$3}'), 'the evaluation episode is unknown (Conflicting)'],
  ['cross-encounter-conflict', 'conflicting', '/records/0/encounter', 'N2', (t) => t.replace(/("localId": "r1"[\s\S]*?"encounter": )"N1"/, '$1"N2"'), 'the Affirmed s1 record is in encounter N2; the Denied s2 record stays in N1 (context N1)'],
  ['undeclared-source', 'affirmed', '/records/0/key/source', 's9', (t) => t.replace('"source": "s1",\n        "localId": "r1"', '"source": "s9",\n        "localId": "r1"'), 'the record is on source s9, which the query does not declare'],
];
const scenario = (x, [id, base, pointer, value, edit, what]) => ({
  file: path.join(HERE, 'scenarios', x, `${id}.json`),
  source: path.join(R6, 'scenarios', x, `${base}.json`),
  changes: [
    { pointer, from: get(JSON.parse(fs.readFileSync(path.join(R6, 'scenarios', x, `${base}.json`), 'utf8')), pointer), to: value },
    { pointer: '/description', metadata: true },
  ],
  edit: (t) => edit(t).replace(/("description": )"[^"]*"/, (_m, h) => `${h}${JSON.stringify(R9_NOTE(what))}`),
});
/** C1's empty chart (try/assess/start.json) with the context encounter unknown: one file for both examples. */
const EMPTY_UNKNOWN = {
  file: path.join(HERE, 'scenarios', 'unknown-encounter-empty.json'),
  source: START,
  changes: [
    { pointer: '/context/encounter', from: { known: 'N1' }, to: { unknown: ['Conflicting'] } },
    { pointer: '/description', metadata: true },
  ],
  edit: (t) => t.replace(/("encounter": )\{\s*"known": "N1"\s*\}/, '$1{ "unknown": ["Conflicting"] }').replace(/("description": )"[^"]*"/, (_m, h) => `${h}${JSON.stringify(R9_NOTE('the evaluation encounter is unknown (Conflicting); empty chart as C1'))}`),
};

const DERIVED = [...EXAMPLES.map(program), ...EXAMPLES.flatMap((x) => SCENARIOS.map((s) => scenario(x, s))), EMPTY_UNKNOWN];

/** Problems with the derived files (empty = all good). Exported for trial.js. */
function check() {
  const problems = [];
  for (const d of DERIVED) {
    const name = path.relative(HERE, d.file);
    if (!fs.existsSync(d.file)) { problems.push(`${name}: missing`); continue; }
    const src = JSON.parse(fs.readFileSync(d.source, 'utf8'));
    const out = JSON.parse(fs.readFileSync(d.file, 'utf8'));
    const want = d.changes.map((c) => c.pointer);
    const got = diff(src, out);
    const under = (p, w) => p === w || p.startsWith(`${w}/`);
    const outside = got.filter((p) => !want.some((w) => under(p, w)));
    const untouched = want.filter((w) => !got.some((p) => under(p, w)));
    if (outside.length || untouched.length) problems.push(`${name}: differs outside the listed pointers ${JSON.stringify(outside)} or leaves listed pointers unchanged ${JSON.stringify(untouched)}`);
    for (const c of d.changes.filter((c) => !c.metadata)) {
      if (JSON.stringify(get(src, c.pointer)) !== JSON.stringify(c.from)) problems.push(`${name}: source value at ${c.pointer} is not ${JSON.stringify(c.from)}`);
      if (JSON.stringify(get(out, c.pointer)) !== JSON.stringify(c.to)) problems.push(`${name}: value at ${c.pointer} is not ${JSON.stringify(c.to)}`);
    }
  }
  // The two copies keep R6's shared structure: their difference set equals the R6 companions' difference set.
  const pairDiff = (f) => diff(JSON.parse(fs.readFileSync(f('gerd'), 'utf8')), JSON.parse(fs.readFileSync(f('uti'), 'utf8'))).sort();
  const r6 = pairDiff((x) => path.join(R6, `${x}-education.companion.ppl.json`));
  const r9 = pairDiff((x) => path.join(HERE, `${x}-education.episode-only.ppl.json`));
  if (JSON.stringify(r6) !== JSON.stringify(r9)) problems.push('the GERD and UTI copies no longer differ exactly as the R6 companions do');
  return problems;
}

module.exports = { check, diff, DERIVED };

if (require.main === module) {
  if (!process.argv.includes('--check')) {
    for (const d of DERIVED) {
      const t = fs.readFileSync(d.source, 'utf8');
      const e = d.edit(t);
      if (e === t) { console.error(`derive: edit did not apply to ${path.relative(HERE, d.file)}`); process.exit(1); }
      fs.mkdirSync(path.dirname(d.file), { recursive: true });
      fs.writeFileSync(d.file, e);
    }
  }
  const p = check();
  for (const m of p) console.error(`derive: ${m}`);
  console.log(p.length ? `derive: ${p.length} problem(s)` : `derive: OK, ${DERIVED.length} derived files, each differing from its source in exactly the listed pointers`);
  process.exit(p.length ? 1 : 0);
}
