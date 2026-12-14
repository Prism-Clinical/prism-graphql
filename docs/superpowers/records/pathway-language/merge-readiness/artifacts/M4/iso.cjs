// M4 §11 change isolation: full-output comparison of original vs edited program on identical inputs (public API).
// M4 §11 usage: node iso.cjs <built candidate root> <empty scratch dir>
'use strict';
const fs = require('fs'), path = require('path'), ROOT = process.argv[2];
const PKG = path.join(ROOT, 'libs/pathway-language'), ART = path.join(ROOT, 'docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts');
const ppl = require(path.join(PKG, 'dist/index.js')); const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const input = (s) => ({ subject: s.context.subject, contextEpisode: s.context.episode, contextEncounter: s.context.encounter, revisions: s.records, retractions: s.retractions, snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems } });
const comp = (p) => ppl.experimentalCompile(JSON.parse(JSON.stringify(p))).package;
const short = (o) => { const st = o.status || o.disposition; return st.value === 'Unknown' ? `U(${st.causes})` : st.reason ? `${st.value}/${st.reason}` : st.value; };
function pair(name, A, B, dir, names, outId) {
  const a = comp(A), b = comp(B); console.log(`== ${name}`);
  const da = ppl.experimentalQueryNeed({ ...input(rd(path.join(dir, names[0] + '.json'))), package: a, query: A.nodes.find((n) => n.kind === 'EvidenceQuery').id });
  const db = ppl.experimentalQueryNeed({ ...input(rd(path.join(dir, names[0] + '.json'))), package: b, query: B.nodes.find((n) => n.kind === 'EvidenceQuery').id });
  const dg = (n) => n.need && n.need.key ? n.need.key.contractDigest.sha256.slice(0, 12) : '(no Need for ' + names[0] + ')';
  console.log(`   contract digest ${dg(da)} -> ${dg(db)}`);
  for (const n of names) {
    const s = rd(path.join(dir, n + '.json')); const before = JSON.stringify(s);
    const ra = ppl.experimentalExecuteFromRawRecords(a, input(s)), rb = ppl.experimentalExecuteFromRawRecords(b, input(s));
    const strip = (r) => { const o = JSON.parse(JSON.stringify(r)); return o; };
    const xa = strip(ra), xb = strip(rb);
    // Differences by top-level member, then outputs per id
    const diff = Object.keys({ ...xa, ...xb }).filter((k) => JSON.stringify(xa[k]) !== JSON.stringify(xb[k]));
    const od = Object.keys({ ...xa.outputs, ...xb.outputs }).filter((k) => JSON.stringify(xa.outputs[k]) !== JSON.stringify(xb.outputs[k]));
    console.log(`   ${n.padEnd(16)} ${short(ra.outputs[outId])} -> ${short(rb.outputs[outId])} | differing members: [${diff}] outputs: [${od}] | input unchanged: ${JSON.stringify(s) === before}`);
  }
}
const G = rd(path.join(PKG, 'try/gerd/synthetic.ppl.json')), GE = rd(path.join(ART, 'C2/gerd-sources-edit.ppl.json'));
const H = rd(path.join(ART, 'A1/uti-synthetic.ppl.json')), HE = rd(path.join(ART, 'C2/uti-criteria-swap.ppl.json'));
const nine = ['affirmed', 'corrected', 'denied', 'missing', 'other-encounter', 'other-episode', 'patient-report', 'retracted', 'conflicting'];
pair('I-A GERD sources edit (drop s2)', G, GE, path.join(PKG, 'try/gerd/scenarios'), ['missing', ...nine.filter((n) => n !== 'missing')], 'f.demo');
pair('I-B UTI establishes<->refutes', H, HE, path.join(PKG, 'try/gerd/scenarios'), ['missing', ...nine.filter((n) => n !== 'missing')], 'f.demo');
const R = rd(path.join(ART, 'R6/gerd-education.companion.ppl.json')); const RE = JSON.parse(JSON.stringify(R));
RE.nodes.find((n) => n.kind === 'Recommendation').action.text = 'M4 disposable edit: action text only';
const r6dir = path.join(ART, 'R6/scenarios/gerd');
fs.writeFileSync(path.join(process.argv[3], 'missing.json'), JSON.stringify({ ...rd(path.join(r6dir, 'affirmed.json')), records: [] }));
for (const n of fs.readdirSync(r6dir)) fs.copyFileSync(path.join(r6dir, n), path.join(process.argv[3], n));
pair('I-C Recommendation action text only', R, RE, process.argv[3], ['missing', 'affirmed', 'denied', 'conflicting', 'other-encounter', 'patient-report'], 'r.gerd.small-frequent-meals');
