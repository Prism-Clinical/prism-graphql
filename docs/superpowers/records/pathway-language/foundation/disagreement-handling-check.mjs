// A small model of the rules proposed in disagreement-handling.md (card P6.7a).
// It is not the engine. Run: node disagreement-handling-check.mjs
// A record is [time, class]. Classes: E establishes, R refutes, I does neither.
import assert from 'node:assert/strict';

const CLASSES = ['E', 'R', 'I'];
const ALL_PAIRS = CLASSES.flatMap((a) => CLASSES.filter((b) => b !== a).map((b) => a + b)); // 'EI' = E follows I

// The default (R-FIX-4): one class gives that class, otherwise the kind of disagreement.
function agreed(records) {
  const seen = new Set(records.map(([, c]) => c));
  if (seen.size === 1) return [...seen][0];
  if (seen.has('E') && seen.has('R')) return 'ask:established-refuted';
  return seen.has('E') ? 'ask:established-indeterminate' : 'ask:refuted-indeterminate';
}

// `use latest` (R-DIS-2): only the records at the latest time count.
function latest(records) {
  const top = Math.max(...records.map(([t]) => t));
  return agreed(records.filter(([t]) => t === top));
}

// `use latest only when …` (R-DIS-3): a record is replaced when a strictly later
// record has a different class and that pair is listed. The rest are judged as agreed.
function limited(records, pairs) {
  const kept = records.filter(
    ([t, c]) => !records.some(([t2, c2]) => t2 > t && c2 !== c && pairs.includes(c2 + c)),
  );
  return agreed(kept);
}

function* sequences(maxLength, times) {
  const one = times.flatMap((t) => CLASSES.map((c) => [t, c]));
  function* grow(prefix) {
    if (prefix.length > 0) yield prefix;
    if (prefix.length < maxLength) for (const r of one) yield* grow([...prefix, r]);
  }
  yield* grow([]);
}

function* subsets(items) {
  for (let mask = 0; mask < 1 << items.length; mask++) yield items.filter((_, i) => mask & (1 << i));
}

let checked = 0;
for (const records of sequences(4, [1, 2, 3])) {
  // 1. Listing all six pairs is the same as plain `use latest`.
  assert.equal(limited(records, ALL_PAIRS), latest(records));
  // 2. Listing none is the default.
  assert.equal(limited(records, []), agreed(records));
  for (const pairs of subsets(ALL_PAIRS)) {
    const result = limited(records, pairs);
    // 3. The limited form never gives an answer that plain `use latest` would not give:
    //    it can only ask where `use latest` would have answered.
    if (!result.startsWith('ask:')) assert.equal(result, latest(records));
    // 4. Records at the same latest time that differ are always asked about.
    if (latest(records).startsWith('ask:')) assert.ok(result.startsWith('ask:'));
    checked++;
  }
}

// 5. A repeated yes/no test: the later result counts; two results at one time are asked about.
assert.equal(latest([[1, 'R'], [2, 'E']]), 'E');
assert.equal(latest([[1, 'E'], [2, 'R']]), 'R');
assert.equal(latest([[2, 'E'], [2, 'R']]), 'ask:established-refuted');
assert.equal(agreed([[1, 'R'], [2, 'E']]), 'ask:established-refuted'); // the default still asks

// 6. Direction can matter: a later deciding record replaces an earlier one that does neither,
//    and not the other way round.
const decidingReplacesNeither = ['EI', 'RI'];
assert.equal(limited([[1, 'I'], [2, 'E']], decidingReplacesNeither), 'E');
assert.equal(limited([[1, 'E'], [2, 'I']], decidingReplacesNeither), 'ask:established-indeterminate');
assert.equal(limited([[1, 'I'], [2, 'E'], [3, 'I']], decidingReplacesNeither), 'ask:established-indeterminate');
assert.equal(limited([[1, 'E'], [2, 'R']], decidingReplacesNeither), 'ask:established-refuted');
// Plain `use latest` on the same records lets the later "neither" record stand alone.
assert.equal(latest([[1, 'E'], [2, 'I']]), 'I');

console.log(`ok: ${checked} combinations checked`);
