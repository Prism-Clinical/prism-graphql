// Throwaway check for docs/superpowers/specs/2027-01-01-ppl-epic-pregnancy-design.md. Not part of the library.
// Run: node epic-pregnancy-check.mjs
// 1. The example patient of section 2, by the rules R-PREG-4 to R-PREG-9.
// 2. Placing a record by first and last possible day gives what trying every possible day gives.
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

// A pregnancy is { first: [a, b], end: [c, d] }: first day and day of the outcome, each from the first to the last possible day.
// `same`: from the first day on, up to the day before the next pregnancy's first day.
export function same([r1, r2], preg, next) {
  if (r1 >= preg.first[1] && (!next || r2 < next.first[0])) return 'in';
  if (r2 < preg.first[0] || (next && r1 >= next.first[1])) return 'out';
  return 'doubt';
}
// `earlier`: from the first day to the outcome, both included, of one earlier pregnancy.
export function during([r1, r2], preg) {
  if (r1 >= preg.first[1] && r2 <= preg.end[0]) return 'in';
  if (r2 < preg.first[0] || r1 > preg.end[1]) return 'out';
  return 'doubt';
}

// 1. The example patient.
const run = n('2027-01-01');
const now = { first: [n('2027-04-20') - 280, n('2027-04-20') - 280] };
const before = { first: [n('2024-03-10') - 273, n('2024-03-10') - 273], end: [n('2024-03-10'), n('2024-03-10')] };
console.log('present pregnancy, first day', iso(now.first[0]), '| age on the run date', Math.floor((run - now.first[0]) / 7), 'weeks', (run - now.first[0]) % 7, 'days');
console.log('earlier pregnancy', iso(before.first[0]), 'to', iso(before.end[0]));
const expected = {
  '2024-02-12': ['out', 'in'], '2024-04-20': ['out', 'out'], '2025-05-06': ['out', 'out'], '2026-08-20': ['in', 'out'],
  '2026-12-10': ['in', 'out'], '2026-07': ['doubt', 'out'], '2024': ['out', 'doubt'],
};
for (const [d, want] of Object.entries(expected)) {
  const got = [same(days(d, run), now), during(days(d, run), before)];
  console.log(d.padEnd(11), 'this pregnancy:', got[0].padEnd(6), 'earlier pregnancy:', got[1]);
  assert.deepEqual(got, want);
}
assert.equal(same(days(null, run), now), 'doubt');
// Epic's own start date (the day the pregnancy was entered) would put the culture of 20 August in no pregnancy.
assert.equal(same(days('2026-08-20', run), { first: [n('2026-09-08'), n('2026-09-08')] }), 'out');

// 2. Against every possible day.
let seed = 20270101;
const rnd = (k) => ((seed = (seed * 1103515245 + 12345) % 2147483648) % k);
const verdict = (set) => (set.size > 1 ? 'doubt' : set.has(true) ? 'in' : 'out');
const base = n('2018-01-01');
const shapes = [(d) => iso(d), (d) => iso(d).slice(0, 7), (d) => iso(d).slice(0, 4)];
const count = { in: 0, out: 0, doubt: 0, careful: 0 };
for (let i = 0; i < 20000; i++) {
  const length = 60 + rnd(235);
  const end = days(shapes[rnd(3)](base + rnd(2500)), Infinity);
  const preg = { first: [end[0] - length, end[1] - length], end };
  const rec = days(shapes[rnd(3)](base + rnd(2500)), Infinity);
  const nextFirst = end[1] + 30 + rnd(900);
  const next = rnd(2) ? { first: [nextFirst, nextFirst] } : null;
  const s = new Set(), e = new Set();
  for (let b = end[0]; b <= end[1]; b++) {
    for (let r = rec[0]; r <= rec[1]; r++) {
      s.add(r >= b - length && (!next || r < nextFirst));
      e.add(r >= b - length && r <= b);
    }
  }
  assert.equal(same(rec, preg, next), verdict(s), `same ${i}`);
  // A certain answer must be right. "careful" counts pairs in doubt here that trying every day would settle.
  const got = during(rec, preg);
  if (got !== 'doubt') assert.equal(got, verdict(e), `during ${i}`);
  else if (verdict(e) !== 'doubt') count.careful++;
  count[got]++;
}
console.log('20,000 random pairs: every certain answer is right.', JSON.stringify(count));
