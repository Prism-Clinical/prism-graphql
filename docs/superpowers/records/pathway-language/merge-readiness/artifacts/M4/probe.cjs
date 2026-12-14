#!/usr/bin/env node
// M4 §6 probe. EXPERIMENTAL, NONCLINICAL. Runs disposable variants of the accepted GERD scenarios
// through the PUBLIC API of a built candidate (dist/index.js) and prints one compact line per case.
// Expectations live in predictions.md (committed first); this script never reads or writes them.
// usage: node probe.cjs <repo-root-of-built-candidate>
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = process.argv[2];
const PKG = path.join(ROOT, 'libs/pathway-language');
const ART = path.join(ROOT, 'docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts');
const ppl = require(path.join(PKG, 'dist/index.js'));
const rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const clone = (x) => JSON.parse(JSON.stringify(x));
const gerd = rd(path.join(PKG, 'try/gerd/synthetic.ppl.json'));
const sc = (n) => rd(path.join(PKG, 'try/gerd/scenarios', n + '.json'));
const input = (s) => ({ subject: s.context.subject, contextEpisode: s.context.episode, contextEncounter: s.context.encounter,
  revisions: s.records, retractions: s.retractions, snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems } });
const compile = (p) => { const c = ppl.experimentalCompile(clone(p)); if (c.outcome !== 'Compiled') throw new Error('compile: ' + JSON.stringify(c).slice(0, 300)); return c.package; };
const id = (e) => { const r = e.revision || e; return `${r.source}/${r.localId}@${r.revision}`; };
const fmt = (o) => {
  if (!o) return 'none';
  const st = o.status || o;
  let v = st.value === 'Unknown' ? `U(${st.causes.join(',')})` : st.value === 'True' ? 'T' : st.value === 'False' ? 'F' : JSON.stringify(st);
  if (o.supportingEvidenceIds && o.supportingEvidenceIds.length) v += ' sup ' + o.supportingEvidenceIds.map(id).join(',');
  if (o.candidateEvidenceIds && o.candidateEvidenceIds.length) v += ' cand ' + o.candidateEvidenceIds.map(id).join(',');
  return v;
};
const run = (tag, prog, s) => {
  let line;
  try {
    const r = ppl.experimentalExecuteFromRawRecords(compile(prog), input(s));
    const ev = r.queryEvidence ? r.queryEvidence.evidence : null;
    line = `f.demo ${fmt(r.outputs['f.demo'])} | evidence ${ev ? ev.status + (ev.causes ? '(' + ev.causes.join(',') + ')' : '') : '-'}`;
  } catch (e) { line = `THROWS ${e.constructor.name}: ${String(e.message).slice(0, 160)}`; }
  console.log(`${tag.padEnd(4)} ${line}`);
};
const need = (prog, s, q = 'q.demo') => ppl.experimentalQueryNeed({ ...input(s), package: compile(prog), query: q });

// ---- A. evidence interpretation
for (const [t, n] of [['A1', 'missing'], ['A2', 'affirmed'], ['A3', 'denied'], ['A4', 'other-encounter'], ['A5', 'conflicting']]) run(t, gerd, sc(n));
const gap = (s) => { s = clone(s); const c = s.coverage.find((x) => x.id === 'cov-all'); c.sources = ['s1'];
  s.coverage.push({ ...clone(c), id: 'cov-s2', sources: ['s2'], status: 'Incomplete' }); return s; };
run('A6', gerd, gap(sc('affirmed')));
{ const s = sc('affirmed'); const c = s.coverage.find((x) => x.id === 'cov-all'); s.coverage.push({ ...clone(c), id: 'cov-other', recordType: 'demo-model/Other@0.1', status: 'Incomplete' }); run('A7', gerd, s); }
run('A8', gerd, gap(sc('missing')));

// ---- B. revision history
run('B1', gerd, sc('corrected'));
{ const s = sc('corrected'); s.retractions = [{ id: 'x2', key: { source: 's1', localId: 'r1' }, target: { source: 's1', localId: 'r1', revision: '2' },
  author: { actor: 'u3', permissions: ['demo.permission.amend-record'] }, provenance: { acquisition: 'a0', sourceRecordRef: 's1:x2' } }]; run('B2', gerd, s); }
{ const s = sc('corrected'); s.records[1].author.permissions = []; run('B3', gerd, s); }
// B3b (added after B3 ran; expectation from EQ case 18, not from output): authority undeterminable (permissions omitted)
{ const s = sc('corrected'); delete s.records[1].author.permissions; run('B3b', gerd, s); }
{ const s = sc('corrected'); s.records[1].concept = { system: 'demo-cs', code: 'item-other' }; run('B4', gerd, s); }
{ const s = sc('corrected'); const r1 = s.records[0]; r1.assertion = 'Affirmed';
  const a = clone(s.records[1]); a.revision = '2a'; a.assertion = 'Affirmed'; a.provenance.sourceRecordRef = 's1:r1:2a';
  const b = clone(s.records[1]); b.revision = '2b'; b.assertion = 'Denied'; b.author.actor = 'u3'; b.provenance.sourceRecordRef = 's1:r1:2b';
  s.records = [r1, a, b]; run('B5', gerd, s); }
{ const s = sc('corrected'); s.records.reverse(); run('B6a', gerd, s); const t = sc('conflicting'); t.records.reverse(); run('B6b', gerd, t); }

// ---- C. identity and scope
{ const s = sc('affirmed'); s.records[0].subject = 'P2'; run('C1', gerd, s); }
run('C2', gerd, sc('other-episode'));
run('C3', gerd, sc('other-encounter'));
const nk = (n) => n.need ? (n.need.kind === 'evidence' ? `evidence(${n.need.causes}) key ${JSON.stringify(n.need.key)}` : JSON.stringify(n.need)) : 'no need field: ' + Object.keys(n);
{ const s1 = sc('missing'), s2 = sc('missing'); s2.context.encounter = { known: 'N2' };
  const a = need(gerd, s1), b = need(gerd, s2); console.log('C4   N1 ' + nk(a)); console.log('C4   N2 ' + nk(b)); }
const digest = (p) => need(p, sc('missing')).need.key.contractDigest.sha256.slice(0, 12);
{ const g2 = rd(path.join(ART, 'C2/gerd-sources-edit.ppl.json')); console.log(`C5   G ${JSON.stringify(digest(gerd))}  G-s2 ${JSON.stringify(digest(g2))}`); }
{ const e = clone(gerd); e.nodes[0].assessment.prompt += ' (edited)'; console.log(`C6   G ${JSON.stringify(digest(gerd))}  prompt-edited ${JSON.stringify(digest(e))}`); }
{ const p = clone(gerd); const q2 = clone(p.nodes[0]); q2.id = 'q.demo2'; p.nodes.splice(1, 0, q2);
  console.log('C7   q.demo  ' + nk(need(p, sc('missing'), 'q.demo'))); console.log('C7   q.demo2 ' + nk(need(p, sc('missing'), 'q.demo2'))); }

// ---- E. recommendations: public reducer (R1 §6.1 rows)
const T = () => ({ decision: { value: 'True' }, supportingEvidenceIds: [] }), F = () => ({ decision: { value: 'False' }, supportingEvidenceIds: [] });
const U = (c) => ({ decision: { value: 'Unknown', causes: [c] }, candidateEvidenceIds: [] });
const dec = (x) => (x === 'T' ? T() : x === 'F' ? F() : U(x.slice(2)));
for (const [t, c, a, l, p, x] of [['E1', 'C01', 'T', 'T', 'T', 'F'], ['E2', 'C02', 'T', 'F', 'T', 'F'], ['E3', 'C07', 'T', 'T', 'F', 'F'], ['E4', 'C09', 'T', 'U:Missing', 'F', 'F'],
  ['E5', 'C10', 'T', 'T', 'T', 'T'], ['E6', 'C04', 'T', 'U:Missing', 'T', 'F'], ['E7', 'C12', 'T', 'U:Missing', 'T', 'T']]) {
  const r = ppl.experimentalReduceRecommendation({ applicability: dec(a), indicationLocal: dec(l), prerequisites: [dec(p)], exclusions: [dec(x)], safetyPolicy: 'nonclinical-no-safety-checks@0' }, 'fixture-ids');
  const d = r.disposition;
  console.log(`${t.padEnd(4)} ${c} ${d.value} / ${d.reason}${d.qualifications.length ? ' [q] ' + d.qualifications : ''}${r.unresolvedComponents.length ? ' [u] ' + r.unresolvedComponents : ''} | safety ${r.safety.status} review ${r.reviewRequirement} final ${r.finalization} sel ${r.selection}`);
}
// ---- E. end to end through the R6 GERD companion and disposable variants
const comp = rd(path.join(ART, 'R6/gerd-education.companion.ppl.json'));
const rid = 'r.gerd.small-frequent-meals', pid = 'p.gerd.clinician-reported';
// E8-E11 use the R6 GERD scenarios: the companion's query reads a different record type than try/gerd (see M4.md §6).
const r6 = (n) => rd(path.join(ART, 'R6/scenarios/gerd', n + '.json'));
const recRun = (tag, prog, n) => {
  try {
    const r = ppl.experimentalExecuteFromRawRecords(compile(prog), input(n === 'missing' ? (() => { const s = r6('affirmed'); s.records = []; return s; })() : r6(n)));
    const o = r.outputs[rid]; const d = o.disposition || o;
    console.log(`${tag.padEnd(4)} ${n.padEnd(11)} ${d.value} / ${d.reason}${(d.qualifications || []).length ? ' [q] ' + d.qualifications : ''}${(o.unresolvedComponents || []).length ? ' [u] ' + o.unresolvedComponents : ''}`);
  } catch (e) { console.log(`${tag.padEnd(4)} ${n} THROWS ${e.constructor.name}: ${String(e.message).slice(0, 200)}`); }
};
recRun('E8', comp, 'affirmed'); recRun('E9', comp, 'denied');
const variant = (field) => { const p = clone(comp); p.nodes.splice(2, 0, { id: 'p.true', kind: 'Predicate', expr: { all: [] } });
  const r = p.nodes.find((x) => x.id === rid); r.indication = { ref: 'p.true' }; r[field] = [{ ref: pid }]; return p; };
recRun('E10', variant('prerequisites'), 'denied'); recRun('E10', variant('prerequisites'), 'missing');
recRun('E11', variant('exclusions'), 'affirmed'); recRun('E11', variant('exclusions'), 'missing');
{ const p = clone(comp); p.nodes.find((x) => x.id === rid).safety = { hole: { id: 'H-M4-SAFETY', type: 'SafetyRequirement', explains: 'M4 disposable probe: safety not decided.' } };
  const n = ppl.experimentalCompile(clone(p));
  console.log(`E12  normal compile: ${n.outcome} ${JSON.stringify(n.diagnostics || n).slice(0, 300)}`);
  const pv = ppl.experimentalCompilePreview(clone(p));
  const r = ppl.experimentalExecutePreviewFromRawRecords(pv.package, input(r6('affirmed'))); const o = r.outputs[rid];
  console.log(`E12  preview ${pv.outcome}: indication ${JSON.stringify(o.indication.decision)} safety ${JSON.stringify(o.safety)} disposition ${JSON.stringify(o.disposition)} finalization ${o.finalization}`); }
