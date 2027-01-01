// Throwaway check for docs/superpowers/specs/2027-01-01-ppl-epic-pregnancy-design.md. Not part of the library.
// Run: node epic-pregnancy-check.mjs
// 1. The example patient of section 2, by the rules R-PREG-4, 5 and 8.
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

// A pregnancy is { first: [a, b] }, its first and last possible first day. A record belongs to it from the first day on, care
// after the birth included, up to the day before the next pregnancy's first day. `same` and `earlier` both use this.
export function belongs([r1, r2], preg, next) {
  if (r1 >= preg.first[1] && (!next || r2 < next.first[0])) return 'in';
  if (r2 < preg.first[0] || (next && r1 >= next.first[1])) return 'out';
  return 'doubt';
}

// 1. The example patient.
const run = n('2027-01-01');
const now = { first: [n('2027-04-20') - 280, n('2027-04-20') - 280] };
const before = { first: [n('2024-03-10') - 273, n('2024-03-10') - 273] };
console.log('present pregnancy, first day', iso(now.first[0]), '| age on the run date', Math.floor((run - now.first[0]) / 7), 'weeks', (run - now.first[0]) % 7, 'days');
console.log('earlier pregnancy, first day', iso(before.first[0]));
const expected = {
  '2026-12-10': ['in', 'out'], '2026-08-20': ['in', 'out'], '2025-05-06': ['out', 'in'], '2024-03-17': ['out', 'in'],
  '2024-02-12': ['out', 'in'], '2023-03-01': ['out', 'out'], '2026-07': ['doubt', 'doubt'], '2023': ['out', 'doubt'],
};
for (const [d, want] of Object.entries(expected)) {
  const got = [belongs(days(d, run), now), belongs(days(d, run), before, now)];
  console.log(d.padEnd(11), 'this pregnancy:', got[0].padEnd(6), 'earlier pregnancy:', got[1]);
  assert.deepEqual(got, want);
}
assert.deepEqual([belongs(days(null, run), now), belongs(days(null, run), before, now)], ['doubt', 'doubt']);
// Epic's own start date (the day the pregnancy was entered) would leave the culture of 20 August out.
assert.equal(belongs(days('2026-08-20', run), { first: [n('2026-09-08'), n('2026-09-08')] }), 'out');

// The conditional pregnancy of section 6.2: it began at most 44 weeks ago. The 2024 entry was never closed.
const cond = { first: [run - 44 * 7, run] };
assert.equal(iso(cond.first[0]), '2026-02-27');
assert.equal(iso(before.first[0] + 280), '2024-03-17');
assert.ok(before.first[0] < cond.first[0]); // it does not fit today
assert.deepEqual(['2025-05-06', '2026-12-10'].map((d) => belongs(days(d, run), cond)), ['out', 'doubt']);
assert.equal(belongs(days('2025-05-06', run), before, cond), 'in');
console.log('conditional pregnancy, possible first day', iso(cond.first[0]), 'to', iso(cond.first[1]));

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
  const gap = first[1] + 30 + rnd(900);
  const next = rnd(2) ? { first: [gap, gap + rnd(60)] } : null;
  const all = new Set();
  for (let f = first[0]; f <= first[1]; f++) {
    for (let r = rec[0]; r <= rec[1]; r++) {
      if (!next) all.add(r >= f);
      else for (const g of [next.first[0], r, r + 1, next.first[1]]) if (g >= next.first[0] && g <= next.first[1]) all.add(r >= f && r < g);
    }
  }
  const got = belongs(rec, { first }, next);
  assert.equal(got, verdict(all), `pair ${i}`);
  count[got]++;
}
console.log('20,000 random pairs: the same answer as trying every day.', JSON.stringify(count));
