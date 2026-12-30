// Throwaway check, nonclinical: what official CQL says about "time after an event".
// Run inside a folder holding package.json, package-lock.json and system-modelinfo.xml from
// libs/pathway-language/trial/cql on branch spike/ppl-early-rules-trial, after `npm ci`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CqlTranslator, LibraryManager, ModelManager, createModelInfoProvider, createUcumService, stringAsSource }
  from '@cqframework/cql/cql-to-elm';
import cql from 'cql-execution';
const systemModel = readFileSync(new URL('system-modelinfo.xml', import.meta.url), 'utf8');
const ok = () => null; // accepts any unit text: unit validity is not tested here
const no = () => { throw new Error('not used'); };
function compile(text) {
  const models = new ModelManager();
  models.modelInfoLoader.registerModelInfoProvider(
    createModelInfoProvider((id) => (id === 'System' ? stringAsSource(systemModel) : null)));
  const libs = new LibraryManager(models, undefined, undefined, createUcumService(no, ok, no, no));
  const t = CqlTranslator.fromText(text, libs);
  return { errors: t.errors.asJsReadonlyArrayView().map((e) => e.message), json: () => JSON.parse(t.toJson()) };
}
const E = 'Tuple { elapsed: 14 days }.elapsed';
const rows = [
  ['14 days >= 2 weeks', true], ['13 days >= 2 weeks', false],
  [`${E} >= 1 week`, true], [`${E} in Interval[1 week, 2 weeks]`, true], [`${E} in Interval[1 week, 2 weeks)`, false],
  ['(null as Quantity) >= 1 week', null],
  ['difference in days between @2026-12-13 and @2026-12-27', 14], ['days between @2026-12-13 and @2026-12-27', 14],
  ['difference in days between @2026-12-28 and @2026-12-27', -1],
  // Hours: "difference" counts clock hours crossed, "between" counts whole hours passed.
  ['difference in hours between @2026-12-27T00:59:00.000+00:00 and @2026-12-27T18:01:00.000+00:00', 18],
  ['hours between @2026-12-27T00:59:00.000+00:00 and @2026-12-27T18:01:00.000+00:00', 17],
  ['hours between @2026-12-27T00:59:00.000+00:00 and @2026-12-27T18:59:00.000+00:00', 18],
  ['hours between @2026-12-27T01:00:00.000+02:00 and @2026-12-27T17:00:00.000+00:00', 18],
  ['Interval[37 \'Cel\', 38 \'Cel\'] contains 38 \'Cel\'', true],
  ['@2026-12-13 before @2026-12-27', true], ['@2026-12 before @2026-12-27', null],
];
const c = compile(["library Check version '1'", ...rows.map(([t], i) => `define "R${i}": ${t}`)].join('\n'));
assert.deepEqual(c.errors, []);
const lib = new cql.Library(c.json());
const r = await new cql.Executor(lib).exec(new cql.PatientSource([]));
let bad = 0;
for (const [i, [t, want]] of rows.entries()) {
  const got = r.unfilteredResults[`R${i}`] ?? null;
  const same = JSON.stringify(got) === JSON.stringify(want); if (!same) bad++;
  console.log(`${same ? 'ok  ' : 'DIFF'}  ${t}  =>  ${JSON.stringify(got)}${same ? '' : `  (expected ${JSON.stringify(want)})`}`);
}
console.log(bad ? `${bad} differ` : `all ${rows.length} as expected`);
// 'implies' and 'except' are controls: CQL must refuse them.
for (const w of ['implies','except','reading','event','known','overrides','direction','strength','against','allergy','covers','while','elapsed','use','latest','first','agreed','dated','only']) {
  const e = compile(`library C version '1'\ndefine ${w}: true`).errors; console.log(`word ${w}: ${e.length ? 'refused by CQL as a bare name' : 'free'}`);
}
