import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { toToday } from './to-today';

const records = join(__dirname, '../../../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment');
// The gap analysis runner, loaded by path. It runs the built library on 16 synthetic patients.
const { run, E } = require(join(records, 'run.js'));

const json = JSON.parse(readFileSync(join(records, 'uti.ppl.json'), 'utf8'));
const converted = toToday(readFileSync(join(__dirname, '../examples/uti.ppl'), 'utf8'), 'uti.ppl');
const [fromJson, fromText] = [run(json), run(converted)];

const score = (result: any) => {
  const pairs = E.patients.flatMap((p: any) => Object.entries(p.exp).map(([drug, want]) => result.patients[p.id].drugs?.[drug] === want));
  return `${pairs.filter(Boolean).length} of ${pairs.length}`;
};

for (const result of [fromJson, fromText]) {
  assert.equal(result.mode, 'preview', JSON.stringify(result.rejected));
  assert.equal(Object.keys(result.patients).length, 16);
  // The runner turns a crash into { error }, and two equal crashes must not pass as equal results.
  for (const [id, patient] of Object.entries<any>(result.patients)) assert.equal(patient.error, undefined, id);
}
for (const id of Object.keys(fromJson.patients)) assert.deepEqual(fromText.patients[id], fromJson.patients[id], id);
assert.deepEqual(fromText.patients, fromJson.patients);
assert.equal(score(fromJson), '41 of 45');
assert.equal(score(fromText), '41 of 45');

// The whole program is the same, word for word, except that two one-item `all` lists are the item itself.
const expected = structuredClone(json);
for (const node of expected.nodes) if (['f.ceph', 'f.amox'].includes(node.id)) node.status = node.status.all[0];
assert.deepEqual(converted, expected);

console.log(`uti.test: ok, ${Object.keys(fromText.patients).length} patients equal; JSON ${score(fromJson)}, text ${score(fromText)}`);
