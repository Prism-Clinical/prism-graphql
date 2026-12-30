// Throwaway model of the date rules in 2026-12-30-ppl-time-addendum-design.md. Nonclinical, no dependencies.
// Run: node time-addendum-check.mjs. It is a model of the rules, not the engine.
import assert from 'node:assert/strict';
const DAY = 86400000, H = 3600000, MIN = 60000;
let seed = 20261230;
const rnd = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return Math.floor((seed / 2 ** 32) * n); };
const day = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;          // calendar date as a day number
const D0 = day(2026, 12, 1);

// T1. Record age in hours, for a record with a date and no time (R-AGE-3).
// Rule: a date holds the moments from its 00:00 at UTC+14 to its end at UTC-12, never after the run.
// If the oldest and newest possible moments give the same answer, that is the answer; otherwise Invalid.
const possible = (d, run) => [d * DAY - 14 * H, Math.min((d + 1) * DAY + 12 * H - MIN, run)];
const inHours = (t, n, run) => t + n * H >= run;
const byRule = (d, n, run) => { if (d > Math.floor(run / DAY)) return 'Invalid'; const [a, b] = possible(d, run); const x = inHours(a, n, run), y = inHours(b, n, run); return x === y ? x : 'Invalid'; };
let t1 = 0; const seen = { true: 0, false: 0, Invalid: 0 };
for (let i = 0; i < 4000; i++) {
  const run = D0 * DAY + rnd(1440) * MIN, d = D0 + 2 - rnd(11), n = 1 + rnd(120);
  const all = new Set();
  for (let off = -12 * 60; off <= 14 * 60; off += 60) for (let m = 0; m < 1440; m += 15) {
    const t = d * DAY + (m - off) * MIN; if (t <= run) all.add(inHours(t, n, run));
  }
  const got = byRule(d, n, run); seen[got]++;
  // The 15-minute grid can miss the last minutes, so the rule may say Invalid where the grid saw one answer; never the reverse.
  if (got === 'Invalid') continue;
  assert.deepEqual([...all], [got]); t1++;
}
console.log(`T1 date-only records under an hours limit: ${t1} decided cases agree with every possible time; ${JSON.stringify(seen)}`);

// T2. A count of whole hours is the wrong test for "at most N hours old".
let wrong = 0, total = 0;
for (let m = 70 * 60; m <= 75 * 60; m++) { total++; if ((Math.floor(m / 60) <= 72) !== (m <= 72 * 60)) wrong++; }
assert.equal(wrong, 59);
console.log(`T2 whole hours passed <= 72 is wrong for ${wrong} of ${total} ages from 70 h to 75 h, all of them 72 h 1 min to 72 h 59 min`);

// T3. Due date and recorded age are one calculation (R-DUE-2, R-AT-2).
const fromAge = (value, observed, on) => value + (on - observed);
const fromDue = (due, on, reached = 280) => reached - (due - on);
let t3 = 0;
for (let i = 0; i < 100000; i++) {
  const due = D0 + rnd(280), observed = D0 - rnd(200), recorded = fromDue(due, observed);
  const run = D0 + rnd(30), past = run - rnd(3000);
  assert.equal(fromAge(recorded, observed, run), fromDue(due, run));
  assert.equal(fromAge(recorded, observed, past), fromDue(due, past));
  assert.equal(fromDue(due, past) + (run - past), fromDue(due, run)); // age then + time since = age now
  t3++;
}
console.log(`T3 due date = recorded age, now and at any past date; age then + time since = age now: ${t3} cases`);

// T4. A revised due date moves every age by the same number of days, so all are worked out again (R-DUE-4).
let moved = 0;
for (let i = 0; i < 100000; i++) {
  const due = D0 + rnd(280), shift = rnd(29) - 14, past = D0 - rnd(200);
  const before = fromDue(due, past), after = fromDue(due + shift, past);
  assert.equal(before - after, shift); if (before < 140 !== after < 140) moved++;
}
console.log(`T4 a revision of up to 14 days changed "before 20 weeks" for ${moved} of 100000 random past dates`);

// T5. Too early (R-EARLY-2, R-EARLY-3). `not within` must look at every event, not only the one `use` picks.
const notWithin = (t, evs, q) => evs.every((e) => t < e || t >= e + q);
const latestOnly = (t, evs, q) => notWithin(t, [Math.max(...evs)], q);
let t5 = 0, unsafe = 0;
for (let i = 0; i < 100000; i++) {
  const evs = Array.from({ length: 1 + rnd(3) }, () => rnd(100)), t = rnd(100), q = 1 + rnd(20);
  const brute = !evs.some((e) => { for (let k = e; k < e + q; k++) if (k === t) return true; return false; });
  assert.equal(notWithin(t, evs, q), brute); t5++;
  if (latestOnly(t, evs, q) && !brute) unsafe++;
}
assert.ok(unsafe > 0);
console.log(`T5 not within: ${t5} cases agree; looking only at the latest event would have trusted ${unsafe} results that were too early`);
// The two clocks of a drug level: dose changed day 0, doses every 24 h, hours used throughout.
const doses = [0, 24, 48, 72, 96, 120, 144], level = (t) => t >= 0 + 5 * 24 && notWithin(t, doses, 12);
assert.deepEqual([level(48 + 12), level(120 + 2), level(120 + 12), level(144 + 12)], [false, false, true, true]);


// T5b. Unknown times (R-EARLY-4). Same rule text, checked against every pair of moments (all in one offset here).
const dayForm = (r, evs, q) => { // r and evs: { d, m } with m undefined when no time is recorded
  let doubt = false;
  for (const e of evs) {
    if (r.d === e.d) { if (r.m === undefined || e.m === undefined) doubt = true; else if (r.m >= e.m) return 'too early'; }
    else if (r.d > e.d && r.d < e.d + q) return 'too early';
  }
  return doubt ? 'Invalid' : 'counts';
};
const times = (x) => (x.m === undefined ? [0, 1, 2, 3] : [x.m]); // four moments in a day are enough to order two records
let t5b = 0; const seenB = {};
for (let i = 0; i < 100000; i++) {
  const mk = () => ({ d: rnd(12), m: rnd(2) ? rnd(4) : undefined });
  const r = mk(), evs = Array.from({ length: 1 + rnd(3) }, mk), q = 1 + rnd(5);
  const verdicts = new Set();
  const walk = (k, chosen) => {
    if (k === evs.length) {
      for (const m of times(r)) verdicts.add(evs.every((e, j) => r.d < e.d || (r.d === e.d && m < chosen[j]) || r.d >= e.d + q) ? 'counts' : 'too early');
      return;
    }
    for (const m of times(evs[k])) walk(k + 1, [...chosen, m]);
  };
  walk(0, []);
  // Four moments include "both at the first moment", so a possible order never goes unseen.
  const got = dayForm(r, evs, q); seenB[got] = (seenB[got] ?? 0) + 1;
  if (verdicts.size === 1) assert.ok(got === [...verdicts][0] || got === 'Invalid'); else assert.equal(got, 'Invalid');
  t5b++;
}
console.log(`T5b same-day order: ${t5b} cases, never an answer while the order is open; ${JSON.stringify(seenB)}`);

// T6. History (R-HIST-4, R-HIST-5). y establishes, n refutes, u neither, x cannot be read. Records in an episode are ordered.
const judge = (rs, use) => { const c = use === 'latest' ? rs.slice(-1) : rs; if (c.includes('x')) return 'invalid'; const s = new Set(c); return s.size === 1 ? [...s][0] : 'conflicting'; };
const earlier = (eps, use) => {
  const v = eps.map((e) => judge(e, use));
  const causes = new Set(v.filter((k) => k !== 'y').map((k) => (k === 'n' || k === 'u' ? 'indeterminate' : k)));
  return { value: v.includes('y') ? 'yes' : 'unknown', causes, asks: v.includes('conflicting') };
};
const known = (r, list) => (r.value === 'yes' ? true : [...r.causes].every((c) => list.includes(c)) ? false : 'unknown');
let pooledAsks = 0, n6 = 0; const eps = [];
for (const len of [1, 2, 3]) for (let i = 0; i < 4 ** len; i++) eps.push(Array.from({ length: len }, (_, k) => 'ynux'[Math.floor(i / 4 ** k) % 4]));
for (const use of ['agreed', 'latest']) for (const a of eps) for (const b of eps) {
  n6++; const r = earlier([a, b], use), back = earlier([b, a], use);
  assert.deepEqual([r.value, [...r.causes].sort(), r.asks], [back.value, [...back.causes].sort(), back.asks]); // no episode is preferred
  const left = [a, b].map((e) => (use === 'latest' ? e.slice(-1) : e));
  const open = left.some((e) => e.includes('x') || new Set(e).size > 1);
  if (r.value !== 'yes' && open) assert.equal(known(r, ['missing', 'indeterminate']), 'unknown'); // never past an open disagreement
  if (r.value !== 'yes' && !open) assert.equal(known(r, ['missing', 'indeterminate']), false);
  if (use === 'agreed' && judge([...a, ...b], use) === 'conflicting' && !r.asks) pooledAsks++;
}
console.log(`T6 history: ${n6} pairs of episodes; order never matters; \`known\` never passes an open disagreement; pooling would ask a needless question in ${pooledAsks}`);
