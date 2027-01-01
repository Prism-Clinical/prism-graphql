// Checks the rules R-RES-2 to R-RES-5 of the design "Results that arrive as words" on a small model.
// Run: node results-in-words-check.mjs. All words are invented or are common laboratory words.
import assert from 'node:assert/strict';

const low = (s) => s.replace(/[A-Z]/g, (c) => c.toLowerCase());
const trim = (s) => s.replace(/^\s+|\s+$/g, '');
const plain = (s) => low(trim(s));
// A list compares texts exactly, unless it says what it ignores (R-RES-3).
const form = (ignoring, s) => { let x = s; if (ignoring.includes('outer spaces')) x = trim(x); if (ignoring.includes('capitals')) x = low(x); return x; };
const same = (ignoring, a, b) => form(ignoring, a) === form(ignoring, b);
const on = (list, r) => r.codes.some((c) => list.codes.includes(c)) || (r.text !== null && list.texts.some((x) => same(list.ignoring, x, r.text)));
const overlap = (a, b) => a.codes.some((c) => b.codes.includes(c)) || a.texts.some((x) => b.texts.some((y) => same([...a.ignoring, ...b.ignoring], x, y)));
function read(yes, no, r) {
  const y = on(yes, r), n = on(no, r);
  return y && n ? 'unknown' : y ? 'yes' : n ? 'no' : 'unknown';
}

const both = ['capitals', 'outer spaces'];
const yes = { ignoring: both, codes: ['sct|positive'], texts: ['Positive', 'Detected'] };
const no = { ignoring: both, codes: ['sct|negative'], texts: ['Negative', 'Not detected', 'neg'] };
const t = (text, ...codes) => ({ text, codes });

assert(!overlap(yes, no));
assert(overlap(yes, { ignoring: [], codes: [], texts: ['POSITIVE '] }), 'lists that differ only in capitals or outer spaces overlap');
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

// Without 'ignoring', only the text exactly as written matches.
const exact = { ...yes, ignoring: [] };
assert.equal(read(exact, no, t('Positive')), 'yes');
for (const x of ['POSITIVE', 'Positive ', 'positive']) assert.equal(read(exact, no, t(x)), 'unknown');

// Two lists that do not overlap never both match one text, whatever each of them ignores. Every split of six words is tried.
const words = ['a', 'A', ' a', 'B', 'b ', 'c'];
const choices = [[], ['capitals'], ['outer spaces'], both];
let n = 0;
for (const ia of choices) for (const ib of choices) for (let m = 0; m < 3 ** words.length; m++) {
  const side = words.map((_, k) => Math.floor(m / 3 ** k) % 3);
  const A = { ignoring: ia, codes: [], texts: words.filter((_, k) => side[k] === 1) }, B = { ignoring: ib, codes: [], texts: words.filter((_, k) => side[k] === 2) };
  if (overlap(A, B)) continue;
  for (const w of [...words, 'C', ' C ', ' B ']) { assert(!(on(A, t(w)) && on(B, t(w)))); n++; }
}
assert(n > 0);

// The 13 results in text of two urine tests in Epic's public test data, read 2027-01-01.
const seen = ['none', '1-2', '0', 'neg', 'neg', 'none', '0-1', 'none', '0-1', '0', 'neg', 'None', '0-1'];
const count = (eq) => seen.filter((s) => ['none', 'neg'].some((w) => eq(s, w))).length;
assert.equal(count((a, b) => a === b), 6);
assert.equal(count((a, b) => plain(a) === plain(b)), 7);
// One enum with three named results, and one 'ignoring' for all of them. Every way to give six words to its values is tried:
// when no two values overlap, no text has two values, and every listed text has the value it is listed under.
const valuesOf = (en, r) => en.values.filter((v) => on({ ...v, ignoring: en.ignoring }, r)).map((v) => v.name);
let e = 0, refused = 0;
for (const ignoring of choices) for (let m = 0; m < 4 ** words.length; m++) {
  const side = words.map((_, k) => Math.floor(m / 4 ** k) % 4);
  const en = { ignoring, values: ['Found', 'Not found', 'Could not be read'].map((name, i) => ({ name, codes: [], texts: words.filter((_, k) => side[k] === i + 1) })) };
  const lists = en.values.map((v) => ({ ...v, ignoring }));
  if (lists.some((a, i) => lists.some((b, j) => i < j && overlap(a, b)))) { refused++; continue; }
  words.forEach((w, k) => { if (side[k]) assert.deepEqual(valuesOf(en, t(w)), [en.values[side[k] - 1].name]); });
  for (const w of [...words, 'C', ' C ', ' B ']) { assert(valuesOf(en, t(w)).length <= 1); e++; }
}
assert(e > 0 && refused > 0);
// A value without codes or texts ("Cannot tell") is never given by a record.
for (const w of [...words, 'Cannot tell', '', null]) assert.equal(on({ ignoring: both, codes: [], texts: [] }, t(w)), false);
console.log(`enum: ${e} results read, ${refused} overlapping enums refused`);
console.log(`all checks pass; ${n} results read with lists that do not overlap`);
