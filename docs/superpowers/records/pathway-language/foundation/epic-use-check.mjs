// Checks for docs/superpowers/specs/2027-01-01-ppl-epic-use-design.md, R-EUSE-4 to R-EUSE-6. A model of the rules, not the engine.
// Run: node epic-use-check.mjs
import assert from 'node:assert/strict';

// Two fields with three words each. A criterion gives, for each field, the words that pass, or null when it does not name the field.
const WORDS = ['a', 'b', 'c'];
const sets = [null];
for (let m = 1; m < 8; m++) sets.push(WORDS.filter((_, i) => m & (1 << i)));
const criteria = sets.flatMap((x) => sets.map((y) => [x, y])).filter(([x, y]) => x || y);
const values = [...WORDS, undefined]; // undefined: absent or unreadable
const records = values.flatMap((x) => values.map((y) => [x, y]));
const readable = records.filter((r) => !r.includes(undefined));

const test = (words, v) => (words === null ? true : v === undefined ? null : words.includes(v));
const and = (xs) => (xs.includes(false) ? false : xs.includes(null) ? null : true);
const holds = (c, r) => and(c.map((words, i) => test(words, r[i])));
const disjoint = (e, n) => e.some((w, i) => w && n[i] && !w.some((x) => n[i].includes(x)));

let pairs = 0;
for (const e of criteria) {
  for (const n of criteria) {
    pairs++;
    const both = readable.some((r) => holds(e, r) === true && holds(n, r) === true);
    // R-EUSE-5: the compiler's test refuses exactly the pairs that some record could satisfy both of.
    assert.equal(disjoint(e, n), !both);
    for (const r of records) {
      const now = [holds(e, r), holds(n, r)];
      const filled = readable.filter((f) => r.every((v, i) => v === undefined || v === f[i]));
      // R-EUSE-6: a criterion that is decided stays so whatever the missing word turns out to be.
      for (const f of filled) now.forEach((v, k) => v !== null && assert.equal(holds([e, n][k], f), v));
    }
  }
}
console.log(`${pairs} pairs of criteria, ${records.length} records each: all checks pass`);
