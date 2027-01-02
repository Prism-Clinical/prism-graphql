// Throwaway check, nonclinical: what official CQL says about the date rules of the time addendum.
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
const rows = [
  // Record age in hours: compare moments. A count of whole hours lets a record of 72 h 59 min pass "at most 72".
  ['@2026-12-24T09:00:00.000+00:00 + 72 hours >= @2026-12-27T09:00:00.000+00:00', true],
  ['@2026-12-24T09:00:00.000+00:00 + 72 hours >= @2026-12-27T09:59:00.000+00:00', false],
  ['hours between @2026-12-24T09:00:00.000+00:00 and @2026-12-27T09:59:00.000+00:00', 72],
  ['@2026-12-24T09:00:00.000+02:00 + 72 hours >= @2026-12-27T08:00:00.000+00:00', false],
  // A due date: 40 weeks less the days still to go. 224 days on 2026-12-01 is the same dating as due 2027-01-26.
  ['280 days = 40 weeks', true],
  ['280 - (difference in days between @2026-12-01 and @2027-01-26)', 224],
  ['280 - (difference in days between @2026-12-27 and @2027-01-26)', 250],
  ['224 + (difference in days between @2026-12-01 and @2026-12-27)', 250],
  ['280 - (difference in days between @2027-02-02 and @2027-01-26)', 287],
  // The age at an earlier date, before and after the record was made, and before the dating starts.
  ['224 + (difference in days between @2026-12-01 and @2026-08-10)', 111],
  ['280 - (difference in days between @2026-08-10 and @2027-01-26)', 111],
  ['280 - (difference in days between @2021-03-01 and @2027-01-26)', -1877],
  ['Tuple { quantity: -1877 days }.quantity < 20 weeks', true],
  ['Tuple { quantity: 139 days }.quantity < 20 weeks', true], ['Tuple { quantity: 140 days }.quantity < 20 weeks', false],
  // Too early.
  ['@2026-12-01 + 5 days <= @2026-12-06', true], ['@2026-12-01 + 5 days <= @2026-12-05', false],
  // A partial due date gives no answer.
  ['@2027-01 + 5 days <= @2027-01-26', null],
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
for (const w of ['implies','except','reaches','on','at','earlier','counts','from','not','within','after','recorded','started','missing','when']) {
  const e = compile(`library C version '1'\ndefine ${w}: true`).errors; console.log(`word ${w}: ${e.length ? 'refused by CQL as a bare name' : 'free'}`);
}
