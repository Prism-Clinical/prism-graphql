// Throwaway check, nonclinical, for the partial dates design of 2026-12-31. Two parts:
// 1. what official CQL says about a year or a month compared with a full date;
// 2. a brute-force model: the design works from the first and last possible day only, and must give exactly
//    what trying every possible day gives.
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
  // Order against a full date: certain when the whole year or month lies on one side, null when it does not.
  ['@2019 before @2026-05-10', true],
  ['@2026 before @2026-05-10', null],
  ['@2026-04 before @2026-05-10', true],
  ['@2026-05 before @2026-05-10', null],
  ['@2027 before @2026-05-10', false],
  // Days since: a range, so a limit is certain only when the whole range is on one side.
  ['(difference in days between @2019 and @2026-12-31) >= 7', true],
  ['(difference in days between @2026-12 and @2026-12-31) >= 7', null],
  ['(difference in days between @2026-11 and @2026-12-31) >= 31', true],
  ['(difference in days between @2026-11 and @2026-12-31) >= 61', false],
  // A year and a day inside it: neither equal nor different.
  ['@2019 = @2019-06-14', null],
  ['@2019 = @2020-06-14', false],
];
let bad = 0;
for (const [expr, want] of rows) {
  const c = compile(`library T version '1'\nusing System version '1.0.0'\ncontext Unfiltered\ndefine "X": ${expr}`);
  let got;
  try {
    if (c.errors.length) got = `ERROR ${c.errors.join('; ')}`;
    else {
      const r = await new cql.Executor(new cql.Library(c.json())).exec(new cql.PatientSource([]));
      got = r.unfilteredResults.X;
    }
  } catch (e) { got = `THROWS ${e.message}`; }
  if (got !== want) bad++;
  console.log(got === want ? 'ok  ' : 'DIFF', expr, '=>', String(got), got === want ? '' : `(expected ${want})`);
}
assert.equal(bad, 0);

// Part 2. Days are whole numbers and "today" is RUN. A date is [first, last], cut off at the run date.
const RUN = 60;
let seed = 7;
const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor((seed / 2147483648) * n); };
const range = () => {
  const width = [0, 0, 6, 20][rnd(4)]; // a full date twice as often, a "month", a "year"
  const first = Math.floor(rnd(RUN + 1) / (width + 1)) * (width + 1);
  return [first, Math.min(first + width, RUN)];
};
const days = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const combos = (ranges) => ranges.reduce((acc, r) => acc.flatMap((c) => days(r).map((d) => [...c, d])), [[]]);
const one = (set) => (set.size === 1 ? [...set][0] : 'unknown');
let decided = 0;
let undecidedCount = 0;
for (let i = 0; i < 20000; i++) {
  const ranges = Array.from({ length: 1 + rnd(2) }, range);
  const limit = rnd(RUN);
  for (const use of ['latest', 'first']) {
    const pick = use === 'latest' ? Math.max : Math.min;
    // R-PDATE-6: the event's own range, then the limit read at its two ends.
    const first = pick(...ranges.map((r) => r[0]));
    const last = pick(...ranges.map((r) => r[1]));
    const ends = one(new Set([RUN - first >= limit, RUN - last >= limit]));
    const every = one(new Set(combos(ranges).map((c) => RUN - pick(...c) >= limit)));
    assert.equal(ends, every, JSON.stringify({ ranges, limit, use }));
    if (every === 'unknown') undecidedCount++; else decided++;
  }
  // `current within`: a record counts, is too old, or is in doubt, from its two ends.
  const [a, b] = ranges[0];
  assert.equal(one(new Set([a + limit >= RUN, b + limit >= RUN])),
    one(new Set(days(ranges[0]).map((d) => d + limit >= RUN))));
}
console.log(`model: 40000 event limits agree with trying every day (${decided} decided, ${undecidedCount} unknown)`);
