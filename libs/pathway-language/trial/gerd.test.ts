import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { toToday } from './to-today';

const lib = join(__dirname, '../..');
// The built library, loaded by path: the trial must not compile or change anything under src/.
const ppl = require(join(lib, 'dist/index.js'));
const { scenarioInput } = require(join(lib, 'dist/try/try-ppl.js'));
const json = (path: string) => JSON.parse(readFileSync(join(lib, path), 'utf8'));
const fromText = (file: string) => toToday(readFileSync(join(__dirname, '../examples', file), 'utf8'), file);

// ---- Synthetic companion: the same outputs for all nine scenarios

const synthetic = [json('try/gerd/synthetic.ppl.json'), fromText('gerd-synthetic.ppl')];
const [oldPackage, newPackage] = synthetic.map((source) => {
  const r = ppl.experimentalCompile(source);
  assert.equal(r.outcome, 'Compiled', JSON.stringify(r.diagnostics));
  return r.package;
});
const scenarios = readdirSync(join(lib, 'try/gerd/scenarios')).filter((f) => f.endsWith('.json'));
assert.equal(scenarios.length, 9);
for (const file of scenarios) {
  const { input } = scenarioInput(json(`try/gerd/scenarios/${file}`));
  const outputs = (pkg: unknown) => ppl.experimentalExecuteFromRawRecords(pkg, input).outputs;
  const expected = outputs(oldPackage);
  assert.ok('f.demo' in expected, `${file}: no outputs to compare`);
  assert.deepEqual(outputs(newPackage), expected, file);
}

// ---- Clinical draft: the same undecided items, still blocking publication

const preview = [json('try/gerd/source-preview.ppl.json'), fromText('gerd-preview.ppl')];
const [oldHoles, newHoles] = preview.map((source) => {
  const r = ppl.experimentalCompile(source);
  assert.equal(r.outcome, 'CompileFailure');
  return r.diagnostics.map((d: any) => `${d.code} ${d.hole}`).sort();
});
assert.equal(oldHoles.length, 3);
assert.deepEqual(newHoles, oldHoles);

const [oldMarkers, newMarkers] = preview.map((source) => {
  const r = ppl.experimentalCompilePreview(source);
  assert.equal(r.outcome, 'PreviewPackage', JSON.stringify(r.diagnostics));
  return r.package.markers;
});
assert.equal(oldMarkers.length, 5);
assert.deepEqual(newMarkers, oldMarkers);

// Stronger than the results above: every ID, quote and explanation is word for word.
assert.deepEqual(synthetic[1], synthetic[0]);
assert.deepEqual(preview[1], preview[0]);

console.log('gerd.test: ok');
