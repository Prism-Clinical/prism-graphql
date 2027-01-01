// Throwaway check for docs/superpowers/specs/2027-01-01-ppl-epic-pregnancy-design.md. Not part of the library.
// Run: node epic-pregnancy-check.mjs
// 1. The example patient of sections 3 and 5. Every number here (280 days, 44 weeks, 12 weeks) is what an example plan writes.
// 2. Comparing a record by first and last possible day gives what trying every possible day gives.
import assert from 'node:assert/strict';

const DAY = 86400000;
const n = (s) => Date.parse(s + 'T00:00:00Z') / DAY;
const iso = (d) => new Date(d * DAY).toISOString().slice(0, 10);
// The possible days of a full date, a year and month, or a year, cut off at the run date. null = no date.
function days(text, run) {
  if (text === null) return [-Infinity, run];
  const [y, m, d] = text.split('-').map(Number);
  if (d) return [n(text), n(text)];
  const end = m ? Date.UTC(y, m, 1) / DAY - 1 : Date.UTC(y + 1, 0, 1) / DAY - 1;
  return [m ? Date.UTC(y, m - 1, 1) / DAY : Date.UTC(y, 0, 1) / DAY, Math.min(end, run)];
}

// A pregnancy is { first: [a, b], last: [a, b] }, the possible first and last days of a timeframe. `after` is the item's `through … after`.
// `until` is the possible first day of the current one: under `during earlier`, nothing from then on counts.
export function during([r1, r2], preg, after = 0, until = null) {
  const end = [preg.last[0] + after, preg.last[1] + after];
  if (until) { end[0] = Math.min(end[0], until[0] - 1); end[1] = Math.min(end[1], until[1] - 1); }
  if (r1 >= preg.first[1] && r2 <= end[0]) return 'in';
  if (r2 < preg.first[0] || r1 > end[1]) return 'out';
  return 'doubt';
}

// 1. The example patient.
const run = n('2027-01-01');
const now = { first: [n('2027-04-20') - 280, n('2027-04-20') - 280], last: [run, run] };
const before = { first: [n('2024-03-10') - 273, n('2024-03-10') - 273], last: [n('2024-03-10'), n('2024-03-10')] };
console.log('present pregnancy, first day', iso(now.first[0]), '| age on the run date', Math.floor((run - now.first[0]) / 7), 'weeks', (run - now.first[0]) % 7, 'days');
console.log('earlier pregnancy, first day', iso(before.first[0]));
const three = (d) => [during(days(d, run), now), during(days(d, run), before, 0, now.first), during(days(d, run), before, 84, now.first)];
const expected = {
  '2026-12-10': ['in', 'out', 'out'], '2026-08-20': ['in', 'out', 'out'], '2025-05-06': ['out', 'out', 'out'],
  '2024-03-17': ['out', 'out', 'in'], '2024-02-12': ['out', 'in', 'in'], '2023-03-01': ['out', 'out', 'out'],
  '2026-07': ['doubt', 'out', 'out'], '2023': ['out', 'doubt', 'doubt'],
};
for (const [d, want] of Object.entries(expected)) {
  const got = three(d);
  console.log(d.padEnd(11), 'current:', got[0].padEnd(6), 'earlier:', got[1].padEnd(6), 'earlier through 12 weeks after:', got[2]);
  assert.deepEqual(got, want);
}
assert.deepEqual(three(null), ['doubt', 'doubt', 'doubt']);
// Epic's own start date (the day the pregnancy was entered) would leave the culture of 20 August out.
assert.equal(during(days('2026-08-20', run), { first: [n('2026-09-08'), n('2026-09-08')], last: [run, run] }), 'out');

// Section 5: no start on file, so it began at most 44 weeks ago. The 2024 entry was never closed.
const cond = { first: [run - 44 * 7, run], last: [run, run] };
assert.equal(iso(cond.first[0]), '2026-02-27');
assert.equal(iso(before.first[0] + 280), '2024-03-17');
assert.ok(before.first[0] + 44 * 7 < run); // by `lasts at most` it is over
assert.deepEqual(['2025-05-06', '2026-12-10'].map((d) => during(days(d, run), cond)), ['out', 'doubt']);
console.log('no start on file, possible first day', iso(cond.first[0]), 'to', iso(cond.first[1]));

// 2. Against every possible day.
let seed = 20270101;
const rnd = (k) => ((seed = (seed * 1103515245 + 12345) % 2147483648) % k);
const verdict = (set) => (set.size > 1 ? 'doubt' : set.has(true) ? 'in' : 'out');
const base = n('2018-01-01');
const shapes = [(d) => iso(d), (d) => iso(d).slice(0, 7), (d) => iso(d).slice(0, 4)];
const count = { in: 0, out: 0, doubt: 0 };
for (let i = 0; i < 20000; i++) {
  const first = days(shapes[rnd(3)](base + rnd(2500)), Infinity);
  const rec = days(shapes[rnd(3)](base + rnd(2500)), Infinity);
  const birth = first[1] + 30 + rnd(300);
  const last = [birth, birth + rnd(40)];
  const after = rnd(2) ? rnd(120) : 0;
  const u = last[1] + 1 + rnd(150);
  const until = rnd(2) ? [u, u + rnd(60)] : null;
  const all = new Set();
  // For one record day, only the ends of the last day's and the next start's ranges can change the answer.
  for (let f = first[0]; f <= first[1]; f++) for (let d = rec[0]; d <= rec[1]; d++)
    for (const l of last) for (const s of until ?? [Infinity]) all.add(d >= f && d <= l + after && d < s);
  const got = during(rec, { first, last }, after, until);
  assert.equal(got, verdict(all), `case ${i}`);
  count[got]++;
}
console.log('20,000 random cases: the same answer as trying every day.', JSON.stringify(count));
