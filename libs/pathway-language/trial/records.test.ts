import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { RECORD, build, malformed, readCase, sameRecord } from './records';
import type { Field, Given, TrialCase, TrialRecord } from './records';

const lib = join(__dirname, '../..');
const fixtures = join(lib, '../../docs/superpowers/records/pathway-language/conformance/explicit-assertion-v0/fixtures');
const ppl = require(join(lib, 'dist/index.js'));
const { scenarioInput } = require(join(lib, 'dist/try/try-ppl.js'));
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const caseFile = (name: string) => readFileSync(join(__dirname, '../cases', name), 'utf8');

// ---- JSON in and out. Test code only: an outside system would do this (R-EDGE-1).

/** Numbers keep their spelling, so that 1.0 and 1E0 really reach the number normal form. */
const NUMBER = '\u0000number:';
const parseKeepingNumbers = (raw: string) => JSON.parse(raw.replace(/("(?:[^"\\]|\\.)*")|(-?\d[\d.eE+-]*)/g, (_all, s, n) => s ?? JSON.stringify(NUMBER + n)));
function given(v: any): Given {
  if (v === null) return malformed('null');
  if (typeof v === 'boolean') return malformed('boolean', String(v));
  if (typeof v === 'string') return v.startsWith(NUMBER) ? malformed('number', v.slice(NUMBER.length)) : v;
  if (Array.isArray(v)) return v.map(String);
  return new Map(Object.entries(v).map(([k, x]) => [k, given(x)]));
}
function recordFromJson(raw: string): TrialRecord {
  const { key, ...rest } = parseKeepingNumbers(raw);
  return build(RECORD, given({ ...key, ...rest }) as Map<string, Given>);
}
const toJson = (f: Field<any>): unknown => {
  if (f.state === 'absent') return undefined;
  if (f.state === 'present') return typeof f.value === 'string' || Array.isArray(f.value) ? f.value : fieldsToJson(f.value);
  return f.kind === 'null' ? null : f.kind === 'text' ? f.text : JSON.parse(f.text);
};
const fieldsToJson = (r: { fields: Record<string, Field<any>> }) =>
  Object.fromEntries(Object.entries(r.fields).map(([k, f]) => [k, toJson(f)]).filter(([, v]) => v !== undefined));
function toScenario(c: TrialCase) {
  return {
    description: c.name, snapshot: c.snapshot, context: { subject: c.subject, episode: { known: c.episode }, encounter: { known: c.encounter } },
    records: c.records.map((r) => {
      const { source, localId, ...rest } = fieldsToJson(r) as any;
      return { key: { source, localId }, ...rest };
    }),
    retractions: [], failures: [], rejectedItems: [],
    coverage: c.coverage.map((s) => {
      const { snapshot, ...rest } = fieldsToJson(s) as any;
      return { ...rest, appliesTo: { snapshot } };
    }),
  };
}

// ---- 1. Which records are the same record (R-REC-2, R-REC-3)

for (const id of ['CAN-04', 'CAN-05', 'CAN-08', 'CAN-09', 'CAN-10']) {
  const { input, expected } = json(join(fixtures, `${id}.json`));
  const records: TrialRecord[] = input.rawOccurrences.map(recordFromJson);
  const groups: number[][] = [];
  records.forEach((r, i) => {
    const group = groups.find((g) => sameRecord(records[g[0]!]!, r));
    if (group) group.push(i);
    else groups.push([i]);
  });
  assert.deepEqual(groups, expected.variants.map((v: any) => v.occurrences), id);
  const reported = records.flatMap((r, occurrence) => (r.unrecognized.length ? [{ occurrence, paths: r.unrecognized.map((u) => u.name) }] : []));
  assert.deepEqual(reported, expected.undeclaredFields, id);
}

// ---- 2. The conflicting case gives the engine the same scenario and the same results

const program = ppl.experimentalCompile(json(join(lib, 'try/gerd/synthetic.ppl.json'))).package;
const run = (scenario: unknown) => ppl.experimentalExecuteFromRawRecords(program, scenarioInput(scenario).input).outputs;
const conflicting = readCase(caseFile('conflicting.pplcase'));
const original = json(join(lib, 'try/gerd/scenarios/conflicting.json'));
assert.deepEqual(toScenario(conflicting), original);
const outputs = run(toScenario(conflicting));
assert.deepEqual(outputs, run(original));
assert.deepEqual(conflicting.expect, [
  { kind: 'evidence', name: 'q.demo', result: 'Unknown', causes: ['Conflicting'] },
  { kind: 'finding', name: 'f.demo', result: 'Unknown', causes: ['Conflicting'] },
]);
assert.deepEqual(outputs['q.demo'].evidence.causes, conflicting.expect[0]!.causes);
assert.deepEqual(outputs['f.demo'].status, { value: 'Unknown', causes: conflicting.expect[1]!.causes });

// ---- 3. Bad data reaches the engine and gives Unknown

const bad = readCase(caseFile('malformed.pplcase'));
assert.deepEqual(bad.records.map((r) => r.fields.assertion), [{ state: 'malformed', kind: 'number', text: '1' }, { state: 'absent' }]);
const alone = bad.records.map((r) => run(toScenario({ ...bad, records: [r] }))['f.demo'].status);
assert.deepEqual(alone, [{ value: 'Unknown', causes: ['Invalid'] }, { value: 'Unknown', causes: ['Missing'] }]);

// ---- 4. The number normal form, and what the reader refuses

for (const [text, normal] of [['1', '1'], ['1E0', '1'], ['100', '1e2'], ['-0.0', '0'], ['-0.50', '-5e-1'], ['1e21', '1e21'], ['1e999999999', '1e999999999']]) {
  assert.equal(malformed('number', text!).text, normal);
}
assert.throws(() => malformed('number', 'one'), /not a number/);
const refused = (from: string, to: string, message: RegExp) => {
  const text = caseFile('conflicting.pplcase');
  assert.ok(text.includes(from), from);
  assert.throws(() => readCase(text.replace(from, to)), message, to);
};
refused("revision: '1',", "revision: '1', revision: '2',", /line 8: repeated field revision/);
refused("snapshot 'snap-1'\n", "snapshot 'snap-1'\n  snapshot 'snap-2'\n", /line 6: repeated snapshot/);
refused("assertion: 'Affirmed'", "asertion: 'Affirmed'", /line 11: unknown field asertion/);
refused("assertion: 'Affirmed'", "assertion: 'Maybe'", /line 11: 'Maybe' is not one of/);
refused("assertion: 'Affirmed'", "assertion: malformed text 'Affirmed'", /line 11: 'Affirmed' is a good value/);
refused("  snapshot 'snap-1'\n", '', /missing snapshot/);
const extra = readCase(caseFile('conflicting.pplcase').replace("code: 'item-x' }", "code: 'item-x', label: unrecognized 'x' }"));
assert.deepEqual(extra.records[0]!.unrecognized, [{ name: 'concept.label', text: 'x' }]);

console.log('records.test: ok');
