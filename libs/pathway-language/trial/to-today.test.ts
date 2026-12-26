import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { toToday } from './to-today';

const lib = join(__dirname, '../..');
// The built library, loaded by path: the trial must not compile or change anything under src/.
const ppl = require(join(lib, 'dist/index.js'));
const { scenarioInput } = require(join(lib, 'dist/try/try-ppl.js'));
const json = (path: string) => JSON.parse(readFileSync(join(lib, path), 'utf8'));

const oldForm = json('try/programs/schematic.ppl.json');
const text = readFileSync(join(__dirname, '../examples/schematic.ppl'), 'utf8');
const newForm = toToday(text, 'schematic.ppl');
assert.deepEqual(newForm, oldForm);

const compiled = [oldForm, newForm].map((source) => {
  const r = ppl.experimentalCompile(source);
  assert.equal(r.outcome, 'Compiled', JSON.stringify(r.diagnostics));
  return r.package;
});
const [fromJson, fromText] = compiled;

const identity = (pkg: unknown) =>
  ppl.experimentalNeedIdentity({ package: pkg, query: 'q.demo', subject: 'P1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } });
assert.deepEqual(identity(fromText), identity(fromJson));

const scenarios = readdirSync(join(lib, 'try/scenarios')).filter((f) => f.endsWith('.json'));
assert.equal(scenarios.length, 4);
for (const file of scenarios) {
  const { input } = scenarioInput(json(`try/scenarios/${file}`));
  const outputs = (pkg: unknown) => ppl.experimentalExecuteFromRawRecords(pkg, input).outputs;
  assert.deepEqual(outputs(fromText), outputs(fromJson), file);
}

// What today's engine lacks is refused by name, never dropped.
const refused = (added: string, message: RegExp) => assert.throws(() => toToday(`${text}\n${added}`, 'x.ppl'), message, added);
refused('define "n": not "p.demo"', /not in today's engine/);
refused('define "n": "p.demo" or "p.demo"', /not in today's engine/);
refused('define "n": false', /not in today's engine/);
assert.throws(() => toToday(text.replace("'explicit-assertion' version '0'", "'explicit-assertion' version '1'"), 'x.ppl'), /not in today's engine/);
refused('undecided "U": Boolean explains \'x\'', /never used/);
refused('define "n": undecided "Nobody"', /no undecided item "Nobody"/);
assert.throws(() => toToday(text.replace("  sources 's1', 's2'", "  sources 's1'\n  sources 's2'"), 'x.ppl'), /repeated/);
assert.throws(() => toToday(text.replace("  sources 's1', 's2'\n", ''), 'x.ppl'), /missing/);
assert.throws(() => toToday('ppl 2\nlibrary T\ndefine "A": exists "B"\ndefine "C": exists "D"\n', 'x.ppl'), /x\.ppl:3:[\s\S]*x\.ppl:4:/);

// The forms the schematic does not use. Parentheses keep a nested `all`; a chain without them is one.
const more: any = toToday(`${text}
define "chain": "p.demo" and "p.demo" and ("p.demo" and "p.demo")
undecided "H-P": Conditions explains 'It\\'s open' cites "c"
undecided "H-S": Safety explains 'open'
undecided "H-U": Urgency explains 'open'
undecided "H-E": Evidence explains 'open'
evidence "q.open": undecided "H-E"
citation "c" file 'f.txt' sha256 'ab' lines 4 to 5 quote line 4 'four' quote line 5 'five'
finding "f.u": "p.demo" label 'l' heading 'h' urgency undecided "H-U"
recommendation "r"
  action education 'Do it'
  indicated when "p.demo"
  requires undecided list "H-P"
  excluded when "p.demo", "chain"
  safety undecided "H-S"
  review clinician
  cites "c"
`, 'more.ppl');
const p = { ref: 'p.demo' };
const node = (id: string) => more.nodes.find((n: any) => n.id === id);
assert.deepEqual(node('chain').expr, { all: [p, p, { all: [p, p] }] });
assert.deepEqual(node('q.open').contract, { hole: { id: 'H-E', type: 'EvidenceSelectionContract<Boolean>', explains: 'open' } });
assert.deepEqual(node('f.u').urgency, { hole: { id: 'H-U', type: 'UrgencyRequirement', explains: 'open' } });
assert.deepEqual(more.references, [{ id: 'c', kind: 'EvidenceReference', file: 'f.txt', sha256: 'ab', lines: [4, 5], quote: { 4: 'four', 5: 'five' } }]);
assert.deepEqual(node('r'), {
  id: 'r', kind: 'Recommendation', action: { kind: 'Education', text: 'Do it', cites: ['c'] }, indication: p,
  prerequisites: { hole: { id: 'H-P', type: 'Decision', explains: "It's open", cites: ['c'] } }, exclusions: [p, { ref: 'chain' }],
  safety: { hole: { id: 'H-S', type: 'SafetyRequirement', explains: 'open' } }, review: 'clinician_required', cites: ['c'],
});

console.log('to-today.test: ok');
