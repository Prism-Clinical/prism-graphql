// A small model of the rules proposed in disagreement-handling.md (card P6.7a).
// It is not the engine. Run: node disagreement-handling-check.mjs
//
// A record is { day, time, cls }. `time` is null when the record has a date but no time of day.
// Classes: E establishes, R refutes, I does neither, X cannot be read (unreadable).
// Not modelled: undated records, `current within`, admission, records that only might be admitted, offsets from UTC.
import assert from 'node:assert/strict';

const READABLE = ['E', 'R', 'I'];
const ALL_PAIRS = READABLE.flatMap((a) => READABLE.filter((b) => b !== a).map((b) => a + b)); // 'EI' = E follows I

// R-DIS-2a: a is later than b on a later day, or on the same day when both have a time.
const later = (a, b) => a.day > b.day || (a.day === b.day && a.time !== null && b.time !== null && a.time > b.time);

// The default (SPEC R-FIX-4): one class gives that class, otherwise the kind of disagreement.
function judge(records) {
  const seen = new Set(records.map((r) => r.cls));
  if (seen.has('X')) return 'unknown:invalid';
  if (seen.size === 1) return [...seen][0];
  if (seen.has('E') && seen.has('R')) return 'ask:established-refuted';
  return seen.has('E') ? 'ask:established-indeterminate' : 'ask:refuted-indeterminate';
}

// Which records still count. R-DIS-2: `latest` keeps the records no other record is later than.
// R-DIS-3: `first` is the mirror. R-DIS-9: with pairs, a record is replaced when any later
// record has a different readable class and that pair is listed.
const keepLatest = (records) => records.filter((r) => !records.some((s) => later(s, r)));
const keepFirst = (records) => records.filter((r) => !records.some((s) => later(r, s)));
const keepLimited = (records, pairs) =>
  records.filter((r) => !records.some((s) => later(s, r) && pairs.includes(s.cls + r.cls)));

const agreed = (records) => judge(records);
const latest = (records) => judge(keepLatest(records));
const first = (records) => judge(keepFirst(records));
const limited = (records, pairs) => judge(keepLimited(records, pairs));

// R-DIS-4: replacement is worked out first, over settled records too. Then the settled
// records stop counting and the provider's answer stands in for them (SPEC R-FIX-1).
function afterAnswer(records, keep, settled, answer) {
  const left = keep(records).filter((r) => !settled.includes(r));
  return left.every((r) => r.cls === answer) ? answer : 'unknown:conflicts-with-answer';
}

function* lists(maxLength, classes) {
  const slots = [1, 2].flatMap((day) => [null, 1, 2].map((time) => ({ day, time })));
  const one = slots.flatMap((slot) => classes.map((cls) => ({ ...slot, cls })));
  function* grow(prefix) {
    if (prefix.length > 0) yield prefix;
    if (prefix.length < maxLength) for (const r of one) yield* grow([...prefix, r]);
  }
  yield* grow([]);
}

function* subsets(items) {
  for (let mask = 0; mask < 1 << items.length; mask++) yield items.filter((_, i) => mask & (1 << i));
}
const PAIR_SETS = [...subsets(ALL_PAIRS)];
const isAnswer = (result) => READABLE.includes(result);

let checked = 0;
function checkAll(records, readableOnly) {
  const plain = latest(records);
  // 1. With readable records, listing all six pairs is the same as plain `use latest`.
  if (readableOnly) assert.equal(limited(records, ALL_PAIRS), plain);
  // `use first` is `use latest` with time turned round.
  const mirrored = records.map((r) => ({ day: -r.day, time: r.time === null ? null : -r.time, cls: r.cls }));
  assert.equal(first(records), latest(mirrored));
  for (const pairs of PAIR_SETS) {
    const result = limited(records, pairs);
    // 2. The limited form never gives an answer that plain `use latest` would not give.
    if (isAnswer(result)) assert.equal(result, plain);
    // 3. Records that still disagree at the latest time are never answered.
    if (!isAnswer(plain)) assert.ok(!isAnswer(result));
    checked++;
  }
}
for (const records of lists(4, READABLE)) checkAll(records, true);
for (const records of lists(3, [...READABLE, 'X'])) checkAll(records, false);

const rec = (day, time, cls) => ({ day, time, cls });

// 4. A repeated yes/no test: the later result counts; two results at one time are asked about.
assert.equal(latest([rec(1, null, 'R'), rec(2, null, 'E')]), 'E');
assert.equal(latest([rec(1, null, 'E'), rec(2, null, 'R')]), 'R');
assert.equal(latest([rec(2, 1, 'E'), rec(2, 1, 'R')]), 'ask:established-refuted');
assert.equal(agreed([rec(1, null, 'R'), rec(2, null, 'E')]), 'ask:established-refuted'); // the default still asks

// 5. Time of day (R-DIS-2a). A record with no time is not earlier or later than another on its day.
const morningNo = rec(1, 1, 'R');
assert.equal(latest([morningNo, rec(1, null, 'E'), rec(1, 2, 'E')]), 'E'); // the latest timed record agrees with the untimed one
assert.equal(latest([rec(1, 1, 'E'), rec(1, null, 'R'), rec(1, 2, 'E')]), 'ask:established-refuted');
assert.equal(latest([morningNo, rec(1, null, 'E')]), 'ask:established-refuted');

// 6. Direction can matter: a later deciding record replaces an earlier one that does neither,
//    and not the other way round.
const decidingReplacesNeither = ['EI', 'RI'];
assert.equal(limited([rec(1, null, 'I'), rec(2, null, 'E')], decidingReplacesNeither), 'E');
assert.equal(limited([rec(1, null, 'E'), rec(2, null, 'I')], decidingReplacesNeither), 'ask:established-indeterminate');
assert.equal(
  limited([rec(1, null, 'I'), rec(2, 1, 'E'), rec(2, 2, 'I')], decidingReplacesNeither),
  'ask:established-indeterminate',
);
assert.equal(limited([rec(1, null, 'E'), rec(2, null, 'R')], decidingReplacesNeither), 'ask:established-refuted');
// Plain `use latest` on the same records lets the later "neither" record stand alone.
assert.equal(latest([rec(1, null, 'E'), rec(2, null, 'I')]), 'I');
// A record is replaced by any later record, including one that is itself replaced (R-DIS-9).
assert.equal(limited([rec(1, null, 'I'), rec(2, 1, 'E'), rec(2, 2, 'R')], ['EI', 'RE']), 'R');

// 7. Unreadable records (R-DIS-10). Never skipped at the latest time; never replaced under `only when`.
assert.equal(latest([rec(1, null, 'E'), rec(2, null, 'X')]), 'unknown:invalid');
assert.equal(latest([rec(1, null, 'X'), rec(2, null, 'E')]), 'E');
assert.equal(limited([rec(1, null, 'X'), rec(2, null, 'E')], ALL_PAIRS), 'unknown:invalid');

// 8. A provider's answer does not bring a replaced record back (R-DIS-4).
{
  const yes = rec(1, null, 'E');
  const unclear = rec(2, null, 'I');
  assert.equal(afterAnswer([yes, unclear], keepLatest, [unclear], 'R'), 'R');
  const no = rec(1, null, 'R');
  const pair = [rec(2, 1, 'E'), rec(2, 1, 'R')];
  assert.equal(afterAnswer([no, ...pair], keepLatest, pair, 'E'), 'E');
  const early = rec(1, null, 'I');
  assert.equal(afterAnswer([early, ...pair], (r) => keepLimited(r, ['EI']), pair, 'R'), 'R');
  // Without the rule, the earlier record would count again and conflict with the answer.
  const wrongOrder = (records, settled) => keepLatest(records.filter((r) => !settled.includes(r)));
  assert.deepEqual(wrongOrder([yes, unclear], [unclear]), [yes]);
}

console.log(`ok: ${checked} combinations checked`);
