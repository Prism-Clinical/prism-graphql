// Checks the rules R-RES-2 to R-RES-5 of the design "Results that arrive as words" on a small model.
// Run: node results-in-words-check.mjs. All words are invented or are common laboratory words.
import assert from 'node:assert/strict';

const plain = (s) => s.replace(/^\s+|\s+$/g, '').replace(/[A-Z]/g, (c) => c.toLowerCase());
const on = (list, r) => r.codes.some((c) => list.codes.includes(c)) || (r.text !== null && list.texts.map(plain).includes(plain(r.text)));
const overlap = (a, b) => a.codes.some((c) => b.codes.includes(c)) || a.texts.map(plain).some((t) => b.texts.map(plain).includes(t));
function read(yes, no, r) {
  const y = on(yes, r), n = on(no, r);
  return y && n ? 'unknown' : y ? 'yes' : n ? 'no' : 'unknown';
}

const yes = { codes: ['sct|positive'], texts: ['Positive', 'Detected'] };
const no = { codes: ['sct|negative'], texts: ['Negative', 'Not detected', 'neg'] };
const t = (text, ...codes) => ({ text, codes });

assert(!overlap(yes, no));
assert(overlap(yes, { codes: [], texts: ['POSITIVE '] }), 'lists that differ only in capitals or outer spaces overlap');
for (const [r, want] of [
  [t('Positive'), 'yes'], [t(' POSITIVE\r\n'), 'yes'], [t('neg'), 'no'], [t('Not detected'), 'no'],
  [t(null, 'sct|negative'), 'no'], [t('see comment', 'sct|negative'), 'no'],
  [t('Positive', 'sct|negative'), 'unknown'], // the record contradicts itself
  [t('Not positive'), 'unknown'], [t('Negative for A, positive for B'), 'unknown'], [t('Not  detected'), 'unknown'],
  [t('0-1'), 'unknown'], [t(''), 'unknown'], [t(null), 'unknown'], [t(null, 'local|positive'), 'unknown'],
]) assert.equal(read(yes, no, r), want, JSON.stringify(r));

// Why "contains the word" is not proposed: it reads these three as "yes".
const contains = (r) => plain(r).includes('positive') || (plain(r).includes('detected'));
const wrong = ['Not detected', 'Not positive', 'Negative for A, positive for B'].filter(contains);
assert.equal(wrong.length, 3);

// Lists that do not overlap: one text alone, or one code alone, is never both "yes" and "no". Every split of four words is tried.
const words = ['a', 'B', ' c', 'D '];
let n = 0;
for (let m = 0; m < 3 ** 4; m++) {
  const side = words.map((_, i) => Math.floor(m / 3 ** i) % 3);
  const A = { codes: [], texts: words.filter((_, i) => side[i] === 1) }, B = { codes: [], texts: words.filter((_, i) => side[i] === 2) };
  assert(!overlap(A, B));
  for (const w of words) { assert(!(on(A, t(w.toUpperCase())) && on(B, t(w.toUpperCase())))); n++; }
}

// The 13 results in text of two urine tests in Epic's public test data, read 2027-01-01.
const seen = ['none', '1-2', '0', 'neg', 'neg', 'none', '0-1', 'none', '0-1', '0', 'neg', 'None', '0-1'];
const count = (same) => seen.filter((s) => ['none', 'neg'].some((w) => same(s, w))).length;
assert.equal(count((a, b) => a === b), 6);
assert.equal(count((a, b) => plain(a) === plain(b)), 7);
console.log(`all checks pass; ${n} results read with ${3 ** 4} pairs of lists`);
