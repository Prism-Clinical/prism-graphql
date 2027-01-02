// Throwaway check for docs/superpowers/specs/2027-01-02-ppl-timeframe-age-design.md. Not part of the library.
// Run: node timeframe-age-check.mjs
// The invented patients of the design. Every number (40 weeks, 44 weeks, 38 weeks) is what an example plan writes.
import assert from 'node:assert/strict';

const n = (s) => Date.parse(s + 'T00:00:00Z') / 86400000;
const DUE = 280;
const LONGEST = 308;

// The starts that count. A line is { settles, starts: [day, …] }, in the plan's order; `starts` is empty when nothing is on file.
function counted(lines) {
  const settled = lines.find((l) => l.settles && l.starts.length > 0);
  return [...new Set(settled ? settled.starts : lines.flatMap((l) => l.starts))];
}

// `now` is what `current while` names: 'yes', 'no', 'missing', or another cause. `trusted`: the causes that leave it to the dates.
// Returns the days since the start, or null for "no current age", or 'unknown'.
function age(start, run, now, trusted = ['missing', 'inadmissible']) {
  if (run - start > LONGEST || now === 'no') return null;
  return now === 'yes' || trusted.includes(now) ? run - start : 'unknown';
}

// A limit "from 38 weeks" over every start that counts.
function from38(lines, run, now = 'yes') {
  const answers = new Set(counted(lines).map((s) => {
    const a = age(s, run, now);
    return a === null ? 'no age' : a === 'unknown' ? 'unknown' : a >= 38 * 7;
  }));
  return answers.size === 1 ? [...answers][0] : 'ask';
}

// The patients.
const due = (s) => n(s) - DUE;
const line = (settles, ...starts) => ({ settles, starts });
const jan = n('2027-01-02');
const apr = n('2027-04-02');

// Lena: due dates of 14 and 20 April, none chosen.
const none = [line(true), line(false, due('2027-04-14'), due('2027-04-20'))];
assert.deepEqual(counted(none).map((s) => jan - s), [178, 172]);
assert.deepEqual(counted(none).map((s) => apr - s), [268, 262]);
assert.equal(from38(none, jan), false);
assert.equal(from38(none, apr), 'ask');

// The same with the 14th chosen: no question, and the other start is 6 days later.
const chosen = [line(true, due('2027-04-14')), line(false, due('2027-04-20'))];
assert.equal(from38(chosen, apr), true);
assert.equal(due('2027-04-20') - due('2027-04-14'), 6);

// A written-down age of 24 weeks on 1 December 2026 beside an unchosen due date of 14 April. The older rule took the due date silently.
const written = n('2026-12-01') - 24 * 7;
const beside = [line(true), line(false, due('2027-04-14')), line(false, written)];
assert.equal(due('2027-04-14') - written, 22);
assert.deepEqual(counted(beside).map((s) => n('2027-03-15') - s), [250, 272]);
assert.equal(from38(beside, jan), false);
assert.equal(from38(beside, n('2027-03-15')), 'ask');
assert.equal(from38([line(true, due('2027-04-14')), line(false, written)], n('2027-03-15')), false);

// Every line marked: the older order, where the first on file is used.
assert.equal(from38([line(true), line(true, due('2027-04-14')), line(true, written)], n('2027-03-15')), false);

// Ana: last period on 14 July 2026, run on 8 April 2027.
const ana = [line(true), line(false), line(false, n('2026-07-14'))];
const run = n('2027-04-08');
assert.equal(run - n('2026-07-14'), 268);
assert.equal(from38(ana, run, 'yes'), true);
assert.equal(from38(ana, run, 'missing'), true);
assert.equal(from38(ana, run, 'no'), 'no age');
assert.equal(from38(ana, run, 'conflicting'), 'unknown');
assert.equal(age(n('2026-07-14'), run, 'missing', []), 'unknown');
assert.equal(age(n('2026-07-14'), run, 'conflicting', ['conflicting']), 268);

console.log('All examples hold.');
