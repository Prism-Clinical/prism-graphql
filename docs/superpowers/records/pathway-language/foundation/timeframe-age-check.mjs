// Throwaway check for docs/superpowers/specs/2027-01-02-ppl-timeframe-age-design.md. Not part of the library.
// Run: node timeframe-age-check.mjs
// The invented patients of the design, worked out as its rules say: a reading keeps every possible number, and a limit
// is judged for all of them. Every number (40 weeks, 44 weeks, 38 weeks) is what an example plan writes.
import assert from 'node:assert/strict';

const n = (s) => Date.parse(s + 'T00:00:00Z') / 86400000;
const DUE = 280;
const LONGEST = 308;
const due = (s) => n(s) - DUE;

// A `starts` line: the first days that its records give. 'unreadable' stands for a record whose date can't be read.
const line = (settles, ...starts) => ({ settles, starts });
const gap = (settles) => ({ settles, starts: [], gap: true });

// R-PREG-18: the possible first days, or the cause for which the start is not known.
function firstDays(lines) {
  if (lines.some((l) => l.gap)) return 'gap';
  const settled = lines.find((l) => l.settles && l.starts.length > 0);
  const days = settled ? settled.starts : lines.flatMap((l) => l.starts);
  if (days.length === 0) return 'missing';
  if (days.includes('unreadable')) return 'invalid';
  return [...new Set(days)];
}

// R-PREG-22: what `current while` leaves. 'dates' = the dates decide, 'over' = not current, 'unknown' = not known.
function going(now, leaveToDates = ['missing', 'inadmissible']) {
  if (now === 'yes') return 'dates';
  if (now === 'no') return 'over';
  return leaveToDates.includes(now) ? 'dates' : 'unknown';
}

// R-PREG-17: every possible number of a `days of` reading. null = this start gives no current timeframe.
function daysOf(lines, run, now = 'yes', leaveToDates) {
  const first = firstDays(lines);
  if (typeof first === 'string') return 'unknown';
  const state = going(now, leaveToDates);
  if (state === 'unknown') return 'unknown';
  return first.map((d) => (state === 'over' || run - d > LONGEST ? null : run - d));
}

// A limit: true or false only if it is so for every possible number.
function judge(numbers, holds) {
  if (numbers === 'unknown' || numbers.includes(null)) return 'unknown';
  const answers = new Set(numbers.map(holds));
  return answers.size === 1 ? [...answers][0] : 'unknown';
}
const from38 = (days) => days >= 38 * 7;

const jan = n('2027-01-02');
const mar = n('2027-03-15');
const apr = n('2027-04-02');

// Lena: due dates of 14 and 20 April, none chosen. The reading keeps both numbers.
const lena = [line(true), line(false, due('2027-04-14'), due('2027-04-20'))];
assert.deepEqual(daysOf(lena, jan), [178, 172]);
assert.equal(judge(daysOf(lena, jan), from38), false); // a clear no, and no question
assert.deepEqual(daysOf(lena, apr), [268, 262]);
assert.equal(judge(daysOf(lena, apr), from38), 'unknown'); // the provider is asked

// The same with the 14th chosen: no question, and the other start is 6 days later.
const chosen = [line(true, due('2027-04-14')), line(false, due('2027-04-20'))];
assert.deepEqual(daysOf(chosen, apr), [268]);
assert.equal(judge(daysOf(chosen, apr), from38), true);
assert.equal(due('2027-04-20') - due('2027-04-14'), 6);

// A written-down age of 24 weeks on 1 December 2026, beside an unchosen due date of 14 April.
const written = n('2026-12-01') - 24 * 7;
const beside = [line(true), line(false, due('2027-04-14')), line(false, written)];
assert.equal(due('2027-04-14') - written, 22);
assert.deepEqual(daysOf(beside, mar), [250, 272]);
assert.equal(judge(daysOf(beside, mar), from38), 'unknown');
assert.equal(judge(daysOf([line(true, due('2027-04-14')), line(false, written)], mar), from38), false);
// Every line marked: the first on file is used.
assert.equal(judge(daysOf([line(true), line(true, due('2027-04-14')), line(true, written)], mar), from38), false);

// A start that can't be read: not known on a line that counts, and no matter beside one that settles.
assert.equal(daysOf([line(true), line(false, due('2027-04-14'), 'unreadable')], jan), 'unknown');
assert.equal(daysOf([line(true, 'unreadable'), line(false, due('2027-04-14'))], jan), 'unknown');
assert.deepEqual(daysOf([line(true, due('2027-04-14')), line(false, 'unreadable')], jan), [178]);
// A read that failed is never "nothing on file", so no other line takes over.
assert.equal(daysOf([gap(true), line(false, due('2027-04-14'))], jan), 'unknown');

// Ana: last period on 14 July 2026, run on 8 April 2027.
const ana = [line(true), line(false), line(false, n('2026-07-14'))];
const run = n('2027-04-08');
assert.deepEqual(daysOf(ana, run, 'yes'), [268]);
assert.equal(judge(daysOf(ana, run, 'yes'), from38), true);
assert.equal(judge(daysOf(ana, run, 'missing'), from38), true);
assert.deepEqual(daysOf(ana, run, 'no'), [null]);
assert.equal(daysOf(ana, run, 'conflicting'), 'unknown');
assert.equal(daysOf(ana, run, 'missing', []), 'unknown'); // current only while
assert.deepEqual(daysOf(ana, run, 'conflicting', ['conflicting']), [268]); // or when conflicting

// R-PREG-23: the number at an event. A timeframe is { first, last }; the last in the list is the current or latest one.
// `from` is 'own', 'current' or null, when the plan doesn't say.
function numberAt(event, frames, from) {
  const latest = frames[frames.length - 1];
  const own = frames.find((f) => event >= f.first && event <= f.last);
  if (from === 'own') return own ? [event - own.first] : 'unknown';
  if (from === null && own && own !== latest) return 'unknown';
  return [event - latest.first];
}
const before = (weeks) => (days) => days < weeks * 7;

// Mia: due on 17 March 2026, gave birth on 10 March 2026, and pregnant again since 14 July 2026.
const birth = n('2026-03-10');
const mia = [{ first: due('2026-03-17'), last: birth }, { first: n('2026-07-14'), last: jan }];
assert.deepEqual(numberAt(birth, mia, 'current'), [-126]); // counted from the wrong one for a delivery
assert.equal(judge(numberAt(birth, mia, 'current'), before(37)), true); // the wrong yes that the rule now prevents
assert.equal(numberAt(birth, mia, null), 'unknown');
assert.equal(judge(numberAt(birth, mia, null), before(37)), 'unknown');
assert.deepEqual(numberAt(birth, mia, 'own'), [273]); // 39 weeks 0 days
assert.equal(judge(numberAt(birth, mia, 'own'), before(37)), false);
// A diagnosis of 2021, in no timeframe, is before 20 weeks of the current one, as R-AT-4 wants.
assert.equal(judge(numberAt(n('2021-05-03'), mia, null), before(20)), true);
assert.equal(numberAt(n('2021-05-03'), mia, 'own'), 'unknown');
// One made during the earlier pregnancy: only the plan can say which is meant.
const during = n('2025-12-30');
assert.equal(numberAt(during, mia, null), 'unknown');
assert.equal(judge(numberAt(during, mia, 'current'), before(20)), true);
assert.deepEqual(numberAt(during, mia, 'own'), [203]);
assert.equal(judge(numberAt(during, mia, 'own'), before(20)), false);

console.log('All examples hold.');
