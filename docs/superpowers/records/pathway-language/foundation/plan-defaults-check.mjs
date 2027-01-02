// A small model of one rule of the FLEX design (2027-01-01-ppl-plan-defaults-design.md). Not the engine.
// Run: node plan-defaults-check.mjs
// R-FLEX-9: `any` and `every` over a field that holds a list, with the word `absent`.
import assert from 'node:assert/strict';

const ABSENT = 'absent';
const WORDS = ['a', 'b', 'c', ABSENT];
const UNREAD = '?'; // a reaction that no value lists, or that cannot be read

// One place for each reaction. A place can be empty, and a record with no reaction counts as one empty place.
function* lists(items, max) {
  let layer = [[]];
  for (let n = 1; n <= max; n += 1) {
    layer = layer.flatMap((l) => items.map((i) => [...l, i]));
    yield* layer;
  }
}
const sets = [];
for (let m = 1; m < 2 ** WORDS.length; m += 1) sets.push(WORDS.filter((_, i) => m & (1 << i)));
const tests = sets.flatMap((set) => ['any', 'every'].map((how) => ({ how, set })));

// true, false, or null for unknown
function judge({ how, set }, list) {
  const each = list.map((x) => (x === UNREAD ? null : set.includes(x)));
  const decisive = how === 'any';
  if (each.includes(decisive)) return decisive;
  return each.includes(null) ? null : !decisive;
}

// What the compiler accepts for `established when` beside `refuted when`.
function exclusive(x, y) {
  if (x.set.some((w) => y.set.includes(w))) return false;
  return x.how === 'every' || y.how === 'every';
}

const known = [...lists(WORDS, 3)];
let pairs = 0;
for (const x of tests) {
  for (const y of tests) {
    const overlap = known.some((l) => judge(x, l) === true && judge(y, l) === true);
    assert.equal(exclusive(x, y), !overlap, JSON.stringify([x, y]));
    pairs += 1;
  }
}

// An answer other than unknown stays the same, whatever an unread reaction turns out to be.
let filled = 0;
for (const t of tests) {
  for (const l of lists([...WORDS, UNREAD], 3)) {
    const now = judge(t, l);
    if (now === null) continue;
    let all = [[]];
    for (const x of l) all = all.flatMap((p) => (x === UNREAD ? WORDS : [x]).map((w) => [...p, w]));
    for (const f of all) {
      assert.equal(judge(t, f), now);
      filled += 1;
    }
  }
}
console.log(`ok: ${pairs} pairs of tests, ${filled} filled-in records`);
