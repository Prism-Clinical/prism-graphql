/**
 * Trial, throwaway, nonclinical (P0.11): runs today's engine and writes down what it gives, for the 16 UTI
 * patients, the nine GERD scenarios and the synthetic cases. No rule is applied here, and no cause is typed in.
 *   node dist/rules/dump.js
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { toToday } from '../to-today';

const trial = join(__dirname, '../..');
const lib = join(trial, '..');
const { ppl, E, scen } = require(join(lib, '../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment/run.js'));
const { scenarioInput } = require(join(lib, 'dist/try/try-ppl.js'));
const program = (file: string) => toToday(readFileSync(join(trial, 'examples', file), 'utf8'), file);

// ---- Running

const gerd = ppl.experimentalCompile(program('gerd-synthetic.ppl'));
assert.equal(gerd.outcome, 'Compiled', JSON.stringify(gerd.diagnostics));
const uti = ppl.experimentalCompilePreview(program('uti.ppl'));
assert.equal(uti.outcome, 'PreviewPackage', JSON.stringify(uti.diagnostics));

const status = (v: any) => (v.marker ? { undecided: v.marker.holes } : v.value === 'Unknown' ? { value: v.value, causes: v.causes } : { value: v.value });

/** One evidence item: its value, and where each cause comes from. Fails if a cause has no reason. */
function evidence(r: any) {
  const { evidence: e, trace: t } = r;
  if (e.status === 'Known') return { value: e.value ? 'True' : 'False', baseRule: t.stepB.stepA.rule };
  assert.ok(t.attribution.length > 0 && t.attribution.every((a: any) => a.reason), `${r.query}: a reason is missing`);
  assert.deepEqual([...new Set(t.attribution.map((a: any) => a.cause))], e.causes, r.query);
  return {
    value: 'Unknown',
    causes: e.causes,
    reasons: t.attribution.map((a: any) => ({ cause: a.cause, reason: a.reason, stage: a.stage, at: a.label })),
    baseRule: t.stepB.stepA.rule,
    changeByUnresolvedRecords: t.stepB.change,
  };
}

function run(which: 'gerd' | 'uti', scenario: object) {
  const { input } = scenarioInput(scenario);
  const r = which === 'gerd' ? ppl.experimentalExecuteFromRawRecords(gerd.package, input) : ppl.experimentalExecutePreviewFromRawRecords(uti.package, input);
  const items = which === 'gerd'
    ? [[r.query, evidence(r.queryEvidence)]]
    : r.queryPreviewResults.map((q: any) => [q.query, q.queryAuthoring === 'Complete' ? evidence(q.queryEvidence) : { undecided: r.outputs[q.query].marker.holes }]);
  const findings = Object.entries<any>(r.outputs).filter(([id]) => id.startsWith('f.')).map(([id, o]) => [id, status(o.status)]);
  return { evidence: Object.fromEntries(items), findings: Object.fromEntries(findings) };
}

// ---- Synthetic cases: changes to one plain scenario of the GERD companion

const TYPE = 'demo-model/DemoAssessment@0.1';
const NOW = { snapshot: 'snap-1' };
const rec = (localId: string, assertion: unknown, change: object = {}, source = 's1') => ({
  key: { source, localId }, revision: '1', recordType: TYPE, subject: 'P1', episode: 'E1', encounter: 'N1',
  concept: { system: 'demo-cs', code: 'item-x' }, assertion, assertionKind: 'ClinicianDocumented',
  author: { actor: 'u1', permissions: [] }, provenance: { acquisition: 'a0', sourceRecordRef: `${source}:${localId}:1` }, ...change,
});
const without = (record: Record<string, unknown>, field: string) => Object.fromEntries(Object.entries(record).filter(([k]) => k !== field));
const cover = (id: string, sources: string[], s = 'Complete') => ({ id, appliesTo: NOW, recordType: TYPE, subject: 'P1', sources, status: s, attestedBy: 'demo-adapter@1' });
const scenario = (records: object[], change: object = {}) => ({
  snapshot: 'snap-1', context: { subject: 'P1', episode: { known: 'E1' }, encounter: { known: 'N1' } }, records, retractions: [],
  coverage: [cover('c', ['s1', 's2', 's-assess'])], failures: [], rejectedItems: [], ...change,
});
const partial = (s: string) => ({ coverage: [cover('c1', ['s1', 's-assess']), cover('c2', ['s2'], s)] });
const failed = { failures: [{ id: 'fail-1', attempt: 't1', appliesTo: NOW, outcome: 'Failed', recordType: TYPE, subject: 'P1', sources: ['s2'] }] };
const rejected = { rejectedItems: [{ id: 'rej-1', appliesTo: NOW, reason: 'unreadable', recordType: TYPE, subject: 'P1', sources: ['s2'] }] };
const otherEncounter = rec('r1', 'Affirmed', { encounter: 'N2' });
const unclear = rec('r1', 'Indeterminate');
const disagree = [rec('r1', 'Affirmed'), rec('r2', 'Denied', {}, 's2')];

/** Numbers are the rows of the card's `settles` table. "probe" cases are extra facts, in no row. */
const cases: Record<string, object> = {
  '1': scenario([]),
  '2-episode': scenario([rec('r1', 'Affirmed', { episode: 'E2' })]),
  '2-encounter': scenario([otherEncounter]),
  '3': scenario([unclear, rec('r2', 'Indeterminate', {}, 's2')]),
  '4': scenario([], partial('Incomplete')),
  '5-missing-field': scenario([without(rec('r1', null), 'assertion')]),
  '5-unreadable-field': scenario([rec('r1', 'Perhaps')]),
  '6-inadmissible-indeterminate': scenario([otherEncounter, rec('r2', 'Indeterminate', {}, 's2')]),
  '7-missing-failed-source': scenario([], failed),
  '7-missing-rejected-item': scenario([], rejected),
  '7-inadmissible-failed-source': scenario([otherEncounter], failed),
  '7-inadmissible-rejected-item': scenario([otherEncounter], rejected),
  '7-indeterminate-failed-source': scenario([unclear], failed),
  '7-indeterminate-rejected-item': scenario([unclear], rejected),
  '8-terminology': scenario([rec('r1', 'Affirmed', { concept: { system: 'other-cs', code: 'item-x' } })]),
  '8-correction-target-absent': scenario([rec('r1', 'Affirmed', { revision: '2', author: { actor: 'u2', permissions: ['demo.permission.amend-record'] }, supersedes: { source: 's1', localId: 'r1', revision: '1' } })]),
  '9-and-10': scenario(disagree),
  '12-unreadable-field': scenario([...disagree, rec('r3', 'Perhaps')]),
  '12-incomplete-coverage': scenario(disagree, partial('Incomplete')),
  'probe-possible-disagreement-field': scenario([rec('r1', 'Affirmed'), without(rec('r2', 'Denied', {}, 's2'), 'encounter')]),
  'probe-possible-disagreement-context': scenario(disagree, { context: { subject: 'P1', episode: { known: 'E1' }, encounter: { unknown: ['Missing'] } } }),
  'probe-real-and-possible-disagreement': scenario([...disagree, without(rec('r3', 'Denied', {}, 's2'), 'encounter')]),
  'probe-versions-conflict': scenario([rec('r1', 'Affirmed'), rec('r1', 'Denied')]),
  'probe-coverage-unknown': scenario([], partial('Unknown')),
  'probe-coverage-absent': scenario([], { coverage: [cover('c1', ['s1', 's-assess'])] }),
  'probe-record-encounter-missing': scenario([without(rec('r1', 'Affirmed'), 'encounter')]),
  'probe-patient-encounter-unknown': scenario([rec('r1', 'Affirmed')], { context: { subject: 'P1', episode: { known: 'E1' }, encounter: { unknown: ['Missing'] } } }),
};
/** Row 11 needs evidence that matters to no result, so it runs on the UTI draft: no infection, and G6PD records that disagree. */
const row11 = scen({ ...E.patients.find((p: any) => p.id === 'P11'), infection: false });
/** The GERD companion admits both kinds of assertion, so "a kind not admitted" also runs on the UTI draft: the culture result of P13, reported by the patient. */
const row2kind = scen(E.patients.find((p: any) => p.id === 'P13'));
row2kind.records.find((r: any) => r.concept.code === 'fosfo').assertionKind = 'PatientReport';

// ---- Writing

const facts: Record<string, object> = {
  uti: Object.fromEntries(E.patients.map((p: any) => [p.id, { patient: p.text, ...run('uti', scen(p)) }])),
  gerd: Object.fromEntries(readdirSync(join(lib, 'try/gerd/scenarios')).filter((f) => f.endsWith('.json')).sort()
    .map((f) => [f.replace('.json', ''), run('gerd', JSON.parse(readFileSync(join(lib, 'try/gerd/scenarios', f), 'utf8')))])),
  synthetic: {
    ...Object.fromEntries(Object.entries(cases).map(([id, s]) => [id, { program: 'gerd-synthetic.ppl', scenario: s, ...run('gerd', s) }])),
    '2-kind': { program: 'uti.ppl', scenario: row2kind, ...run('uti', row2kind) },
    '11': { program: 'uti.ppl', scenario: row11, ...run('uti', row11) },
  },
};
assert.equal(Object.keys(facts.uti!).length, 16);
assert.equal(Object.keys(facts.gerd!).length, 9);
const out = join(trial, 'rules/facts');
mkdirSync(out, { recursive: true });
const seen = new Map<string, string[]>();
for (const [name, entries] of Object.entries(facts)) {
  writeFileSync(join(out, `${name}.json`), `${JSON.stringify(entries, null, 1)}\n`);
  for (const [id, entry] of Object.entries<any>(entries)) for (const [q, e] of Object.entries<any>(entry.evidence)) for (const r of e.reasons ?? []) {
    const key = `${r.cause} / ${r.reason} (${r.stage})`;
    seen.set(key, [...(seen.get(key) ?? []), `${name}:${id}:${q}`]);
  }
}
for (const [key, where] of [...seen].sort()) console.log(`${key}: ${where.length}\n    ${[...new Set(where.map((w) => w.split(':').slice(0, 2).join(':')))].join(' ')}`);
