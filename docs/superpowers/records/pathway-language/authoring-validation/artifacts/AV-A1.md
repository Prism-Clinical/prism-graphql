# AV-A1 — Authoring principles and representative examples

Executor: Claude Opus 5.5 execution session, 2026-12-21, worktree features/feat-ppl-av-a1 (not the reviewer)
Status: in-progress (expectations only)
Branch: feat/ppl-authoring-validation-workstream
Base commit: ea30a9c898fb008150186cf14ca594782d7f098d
Expectations commit: this commit

## Expected outcomes (committed before execution)

Written before any file under `examples/`, or any counterexample edit, was compiled in this slice.

**What was already known.** AV-A0 observed and recorded the outcomes of the source programs of examples A to E, and `programs/examples/PPL-08a.json` records the expected compile and preview blocks of G. Those rows are regression expectations, not blind predictions. **Fresh predictions** (hand-derived by reading `compile.ts`, not run): example F, every counterexample N1 to N14, and every undetected edit U1 to U4.

| Example | Normal compile | Preview compile |
|---|---|---|
| A | Compiled, 0 diagnostics | PreviewPackage, 0 markers, Blocked |
| B | CompileFailure, wellFormed, 3 × `UNRESOLVED_AUTHORING_HOLE` | PreviewPackage, 5 markers |
| C, D | Compiled, 0 diagnostics | PreviewPackage, 0 markers |
| E | CompileFailure, wellFormed, 5 × `UNRESOLVED_AUTHORING_HOLE` | PreviewPackage, 6 markers |
| F | Compiled, 0 diagnostics, 8 dependency edges | PreviewPackage, 0 markers |
| G | CompileFailure, wellFormed, 1 × `UNRESOLVED_AUTHORING_HOLE` | PreviewPackage, 3 markers |

The exact pointers, hole IDs, edges, markers and diagnostics are the `EXPECT`, `N` and `SILENT` constants below. Everything in `N` is expected to fail identically in normal and preview mode with `wellFormed: false`. Everything in `SILENT` is expected to compile, which shows a mistake that the language does not catch today.

## Verification script

From the repository root, with `libs/pathway-language` built:

```bash
awk '/^```js av-a1-verify/{f=1;next} /^```/{f=0} f' docs/superpowers/records/pathway-language/authoring-validation/artifacts/AV-A1.md | node -
```

```js av-a1-verify
// Run from the repository root of any checkout that has libs/pathway-language built.
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = process.cwd();
const { experimentalCompile, experimentalCompilePreview } = require(path.join(root, 'libs/pathway-language/dist/index.js'));
const PL = path.join(root, 'docs/superpowers/records/pathway-language');
const EX = path.join(PL, 'authoring-validation/artifacts/AV-A1/examples');
const read = (p) => fs.readFileSync(p, 'utf8'), json = (p) => JSON.parse(read(p));
const S = 'schematic', APP = 'applicability', Q = 'q.gerd.clinician-reported', PR = 'p.gerd.clinician-reported', R = 'r.gerd.small-frequent-meals';
const PAL = 'provider-assessment-loop/artifacts/';
// EXPECTATIONS (hand-written; committed before the first compile of these files).
// holes: [id, pointer]. edges: reader>read. markers: output:[holes]. src: byte-identical source.
const EDU = [`${PR}>${Q}`, `${R}>${APP}`, `${R}>${PR}`];
const ALL5 = 'H-EDU-EXCLUSIONS,H-EDU-INDICATION,H-EDU-PREREQUISITES,H-EDU-SAFETY,H-SCOPE';
const EXPECT = {
  'A-schematic-finding': { src: 'programs/schematic-demo-finding.ppl.json', holes: [], edges: ['f.demo>applicability', 'f.demo>p.demo', 'p.demo>q.demo'], markers: [] },
  'B-gerd-dysphagia-holes': { src: 'programs/gerd-progressive-dysphagia.ppl.json',
    holes: [['H-SCOPE', '/applicability/expr/hole'], ['H-EVIDENCE', '/nodes/0/contract/hole'], ['H-URGENCY', '/nodes/2/urgency/hole']],
    edges: ['f.alarm>applicability', 'f.alarm>p.alarm', 'p.alarm>q.pd'],
    markers: ['applicability:H-SCOPE', 'f.alarm.status:H-EVIDENCE,H-SCOPE', 'f.alarm.urgency:H-URGENCY', 'p.alarm:H-EVIDENCE', 'q.pd:H-EVIDENCE'] },
  'C-gerd-education': { src: PAL + 'R6/gerd-education.companion.ppl.json', holes: [], edges: EDU, markers: [] },
  'D-gerd-education-episode-scope': { src: PAL + 'R9/gerd-education.episode-only.ppl.json', holes: [], edges: EDU, markers: [] },
  'E-gerd-education-holes': { src: PAL + 'R1/gerd-education.sketch.ppl.json',
    holes: [['H-SCOPE', '/applicability/expr/hole'], ['H-EDU-INDICATION', '/nodes/0/indication/hole'], ['H-EDU-PREREQUISITES', '/nodes/0/prerequisites/hole'], ['H-EDU-EXCLUSIONS', '/nodes/0/exclusions/hole'], ['H-EDU-SAFETY', '/nodes/0/safety/hole']],
    edges: [`${R}>${APP}`],
    markers: ['applicability:H-SCOPE', `${R}.indication:H-EDU-INDICATION,H-SCOPE`, `${R}.prerequisites:H-EDU-PREREQUISITES`, `${R}.exclusions:H-EDU-EXCLUSIONS`,
      `${R}.baseEligibility:H-EDU-EXCLUSIONS,H-EDU-INDICATION,H-EDU-PREREQUISITES,H-SCOPE`, `${R}.disposition:${ALL5}`] },
  'F-schematic-queries-and-groups': { holes: [], markers: [],
    edges: ['f.demo>applicability', 'f.demo>p.alt', 'f.demo>p.demo', 'p.alt>q.alt', 'p.demo>q.demo', 'r.demo>applicability', 'r.demo>p.alt', 'r.demo>p.demo'] },
  'G-schematic-criterion-hole': { holes: [['H-ALT-EST', '/nodes/1/contract/establishes/hole']],
    edges: ['f.both>applicability', 'f.both>p.alt', 'f.both>p.demo', 'f.demo>applicability', 'f.demo>p.demo', 'p.alt>q.alt', 'p.demo>q.demo'],
    markers: ['f.both.status:H-ALT-EST', 'p.alt:H-ALT-EST', 'q.alt:H-ALT-EST'] },
};
// Counterexamples: [id, base example, edit, expected diagnostics "CODE pointer"]. Same result expected in both modes.
const N = [
  ['N1', 'A', (d) => { delete d.applicability; }, ['SOURCE_INVALID ', 'UNDEFINED_REFERENCE /nodes/2/status/all/0/ref']],
  ['N1b', 'A', (d) => { d.nodes[0].contract.refutes.eq[1].enum = 'AssertionValue.Affirmed'; }, ['EXCLUSIVE_BRANCH_OVERLAP /nodes/0/contract/obligations/0']],
  ['N2', 'A', (d) => { d.nodes[2].status.all[1] = { ref: 'q.demo' }; }, ['TYPE_MISMATCH /nodes/2/status/all/1']],
  ['N3', 'A', (d) => { d.nodes.push(structuredClone(d.nodes[1])); }, ['INVALID_DECLARATION_ID /nodes/1/id', 'INVALID_DECLARATION_ID /nodes/3/id']],
  ['N4', 'A', (d) => { d.nodes[2].status.all[1].ref = 'p.dmeo'; }, ['UNDEFINED_REFERENCE /nodes/2/status/all/1/ref']],
  ['N5', 'B', (d) => { delete d.applicability.expr.hole.explains; }, ['SOURCE_INVALID /applicability/expr/hole']],
  ['N6', 'C', (d) => { delete d.nodes[2].exclusions; }, ['SOURCE_INVALID /nodes/2']],
  ['N9', 'A', (d) => { d.ppl.languageVersion = 'ppl-2'; }, ['SOURCE_INVALID /ppl/languageVersion']],
  ['N10', 'A', (d) => { d.nodes[2].status = { any: d.nodes[2].status.all }; }, ['UNSUPPORTED_CONSTRUCT /nodes/2/status']],
  ['N10b', 'A', (d) => { d.nodes[2].urgency = 'immediate'; }, ['UNSUPPORTED_CONSTRUCT /nodes/2/urgency']],
  ['N11', 'A', (d) => { d.records = [{ patient: 'fictional P1', assertion: 'Affirmed' }]; }, ['UNKNOWN_EXECUTABLE_PROPERTY /records']],
  ['N12', 'F', (d) => { d.nodes[5].indication = { ref: 'f.demo' }; }, ['UNSUPPORTED_CONSTRUCT /nodes/5/indication/ref']],
  ['N13', 'A', (d) => { d.nodes[1].expr.ifMissing = false; }, ['UNKNOWN_EXECUTABLE_PROPERTY /nodes/1/expr/ifMissing']],
  ['N14', 'B', (d) => { d.nodes[0].cites = ['src.gerd.l85-87']; }, ['UNDEFINED_REFERENCE /nodes/0/cites/0']],
];
// Edits the compiler does NOT catch: a clean compile is the expected (and instructive) result.
const SILENT = [
  ['U1', 'A', 'a Finding that does not read applicability', (d) => { d.nodes[2].status = { ref: 'p.demo' }; }],
  ['U2', 'C', 'every citation and reference removed', (d) => { delete d.references; for (const n of d.nodes) { delete n.cites; if (n.action) delete n.action.cites; } }],
  ['U3', 'A', 'a declaration renamed consistently', (d) => { d.nodes[1].id = 'p.other'; d.nodes[2].status.all[1].ref = 'p.other'; }],
  ['U4', 'C', 'the nonclinical label removed', (d) => { delete d.package.nonclinical; }],
];
let bad = 0;
const check = (name, f) => { try { const note = f(); console.log(`ok   ${name}${note ? '  ' + note : ''}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${String(e.message).split('\n').slice(0, 12).join('\n     ')}`); } };
const sorted = (a) => [...a].sort();
const diags = (r) => sorted(r.diagnostics.map((x) => `${x.code} ${x.location}`));
const edges = (r) => sorted(r.dependencyEdges.map((e) => `${e.reader}>${e.read}`));
const file = (l) => Object.keys(EXPECT).find((k) => k.startsWith(l + '-'));

check('pairing: 7 names, each with .json and .ppl.txt, nothing else', () => {
  assert.deepStrictEqual(fs.readdirSync(EX).sort(), Object.keys(EXPECT).flatMap((k) => [`${k}.json`, `${k}.ppl.txt`]).sort());
});
for (const [name, x] of Object.entries(EXPECT)) {
  const src = json(path.join(EX, name + '.json'));
  if (x.src) check(`${name}: byte-identical to ${x.src}`, () => assert.ok(fs.readFileSync(path.join(EX, name + '.json')).equals(fs.readFileSync(path.join(PL, x.src)))));
  check(`${name}: normal compile`, () => {
    const r = experimentalCompile(src);
    assert.deepStrictEqual(diags(r), sorted(x.holes.map(([, p]) => `UNRESOLVED_AUTHORING_HOLE ${p}`)));
    assert.deepStrictEqual(sorted(r.diagnostics.map((d) => d.hole)), sorted(x.holes.map(([h]) => h)));
    assert.strictEqual(r.outcome, x.holes.length ? 'CompileFailure' : 'Compiled');
    assert.strictEqual(r.wellFormed, true);
    assert.deepStrictEqual(edges(r.package ?? r), sorted(x.edges));
    return `${r.outcome}, ${r.diagnostics.length} diagnostic(s), wellFormed ${r.wellFormed}`;
  });
  check(`${name}: preview compile`, () => {
    const r = experimentalCompilePreview(src);
    assert.strictEqual(r.outcome, 'PreviewPackage');
    assert.strictEqual(r.package.publication, 'Blocked');
    assert.deepStrictEqual(sorted(r.package.markers.map((m) => `${m.output}:${sorted(m.holes)}`)), sorted(x.markers));
    // The authored hole text survives: ID, type and explanation.
    const authored = []; JSON.stringify(src, (k, v) => { if (k === 'hole') authored.push(`${v.id}|${v.type}|${v.explains}`); return v; });
    assert.deepStrictEqual(sorted(r.package.holes.map((h) => `${h.id}|${h.type}|${h.explains}`)), sorted(authored));
    return `${r.outcome}, ${r.package.markers.length} marker(s), ${r.package.holes.length} hole(s), publication ${r.package.publication}`;
  });
  // Weak information-loss check: each authored value occurs in the text at least as often as in the JSON.
  // It does not check position or meaning, and it is not a parser.
  check(`${name}: every authored value appears in the candidate text`, () => {
    const text = read(path.join(EX, name + '.ppl.txt')).split('\n').filter((l) => !l.startsWith('--')).join('\n');
    const need = new Map(); let none = 0;
    const want = (s) => need.set(s, (need.get(s) ?? 0) + 1);
    (function walk(v, k) {
      if (Array.isArray(v)) { if (k === 'field') return want('record.' + v[1]); if (k === 'prerequisites' || k === 'exclusions') none += v.length === 0; v.forEach((e) => walk(e, k)); }
      else if (v && typeof v === 'object') for (const [kk, e] of Object.entries(v)) { if (k === 'valueSets') want(kk); if (k === 'quote') want('quote line ' + kk); if (k === 'answers') want('answer ' + kk); walk(e, kk); }
      else if (k === 'anyInEpisode') want('record.encounter is not checked');
      else if (k === 'kind') want({ Predicate: '\npredicate |\napplicability ', EvidenceQuery: '\nevidence query ', Finding: '\nfinding ', Recommendation: '\nrecommendation ', EvidenceReference: '\nevidence reference ', Education: 'action Education' }[v]);
      else want(String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"'));
    })(src, '');
    const count = (s) => s.split('|\n').reduce((t, one, i) => t + text.split(i ? '\n' + one : one).length - 1, 0);
    for (const [s, n] of need) { const c = s.startsWith('\n') ? count(s) : text.split(s).length - 1; assert.ok(c >= n, `${JSON.stringify(s)}: ${n} in JSON, ${c} in text`); }
    assert.strictEqual((text.match(/^  (prerequisites|exclusions) none$/gm) ?? []).length, none, 'explicit empty groups');
    return `${need.size} distinct values, ${none} explicit empty group(s)`;
  });
}
check('F is PPL-07a plus r.demo, relabelled', () => {
  const d = json(path.join(EX, file('F') + '.json')), base = json(path.join(PL, EXPECT[file('A')].src));
  base.nodes = json(path.join(PL, 'programs/examples/PPL-07a.json')).program.patch[0].value;
  assert.deepStrictEqual(d.nodes.slice(0, 5), base.nodes);
  assert.deepStrictEqual({ ...d, nodes: 0, package: { ...d.package, id: 0 }, ppl: { ...d.ppl, sourceStatus: 0 } }, { ...base, nodes: 0, package: { ...base.package, id: 0 }, ppl: { ...base.ppl, sourceStatus: 0 } });
});
check('G is the PPL-08a program exactly', () => {
  const base = json(path.join(PL, EXPECT[file('A')].src));
  base.nodes = json(path.join(PL, 'programs/examples/PPL-08a.json')).program.patch[0].value;
  assert.deepStrictEqual(json(path.join(EX, file('G') + '.json')), base);
});
for (const [id, l, edit, want] of N) check(`${id} (on ${l}): rejected`, () => {
  const d = json(path.join(EX, file(l) + '.json')); edit(d);
  for (const f of [experimentalCompile, experimentalCompilePreview]) { const r = f(d); assert.strictEqual(r.outcome, 'CompileFailure'); assert.strictEqual(r.wellFormed, false); assert.deepStrictEqual(diags(r), sorted(want)); }
  return experimentalCompile(d).diagnostics.map((x) => `${x.code} at ${JSON.stringify(x.location)}: ${x.message}`).join(' | ');
});
for (const [id, l, what, edit] of SILENT) check(`${id} (on ${l}): ${what}: compiles with no diagnostic`, () => {
  const d = json(path.join(EX, file(l) + '.json')); edit(d);
  assert.strictEqual(experimentalCompile(d).outcome, 'Compiled');
});
console.log(bad ? `${bad} check(s) FAILED` : 'all checks passed');
process.exitCode = bad ? 1 : 0;
```
