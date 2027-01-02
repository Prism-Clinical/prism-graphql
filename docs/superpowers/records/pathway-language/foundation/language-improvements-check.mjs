// Throwaway model of the rules proposed in specs/2026-12-30-ppl-language-improvements-design.md.
// Nonclinical. It is not the engine and shares no code with it. Run: node language-improvements-check.mjs
//
// State of one fact:  T, F   recorded yes or no
//                     M      unknown, and every cause is one the plan lists in its `known` statement
//                     U      unknown for any other reason (a disagreement, a gap, an unreadable record)
// Formula nodes: ['v', fact]  the plain fact;  ['k', fact]  the `known` statement on it.
import assert from 'node:assert/strict';

let seed = 20261230;
const rnd = (n) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; };
const pick = (a) => a[rnd(a.length)];
const not = (x) => (x === 'U' ? 'U' : x === 'T' ? 'F' : 'T');
const and = (xs) => (xs.includes('F') ? 'F' : xs.includes('U') ? 'U' : 'T');
const or = (xs) => not(and(xs.map(not)));

function ev(f, s) {
  switch (f[0]) {
    case 'c': return f[1];
    case 'v': return s[f[1]] === 'M' ? 'U' : s[f[1]];
    case 'k': return s[f[1]] === 'M' ? 'F' : s[f[1]] === 'U' ? 'U' : 'T';
    case 'not': return not(ev(f[1], s));
    case 'and': return and(f.slice(1).map((g) => ev(g, s)));
    case 'or': return or(f.slice(1).map((g) => ev(g, s)));
  }
}
const kFacts = (f, out = new Set()) => {
  if (f[0] === 'k') out.add(f[1]);
  else if (!'cv'.includes(f[0])) f.slice(1).forEach((g) => kFacts(g, out));
  return out;
};
// The approved "matters" rule: a path from the item to the top on which every condition is open.
function path(f, s, out = new Set()) {
  if (ev(f, s) !== 'U') return out;
  if (f[0] === 'v' || f[0] === 'k') out.add(f[1]);
  else if (f[0] !== 'c') f.slice(1).forEach((g) => path(g, s, out));
  return out;
}
// Proposed change: first treat a fact in state M that has a `known` statement as plain unknown.
const matters = (f, s) => {
  const k = kFacts(f);
  return path(f, Object.fromEntries(Object.entries(s).map(([x, v]) => [x, v === 'M' && k.has(x) ? 'U' : v])));
};
// Facts whose `known` is read under an odd number of nots: the rule may act because it is not known.
const actsOnNotKnown = (f, neg = false, out = new Set()) => {
  if (f[0] === 'k') { if (neg) out.add(f[1]); }
  else if (f[0] === 'not') actsOnNotKnown(f[1], !neg, out);
  else if (!'cv'.includes(f[0])) f.slice(1).forEach((g) => actsOnNotKnown(g, neg, out));
  return out;
};
function gen(facts, depth, useK = true) {
  if (depth === 0 || rnd(5) === 0) return [useK && rnd(3) === 0 ? 'k' : 'v', pick(facts)];
  const op = pick(['and', 'or', 'not']);
  return op === 'not' ? ['not', gen(facts, depth - 1, useK)]
    : [op, ...Array.from({ length: 2 + rnd(2) }, () => gen(facts, depth - 1, useK))];
}
const states = (facts, values) => facts.reduce((acc, x) =>
  acc.flatMap((s) => values(x).map((v) => ({ ...s, [x]: v }))), [{}]);
const FACTS = ['a', 'b', 'c', 'd'];
const N = 5000;
const line = (name, text) => console.log(`${name.padEnd(4)}${text}`);

// ---- C1: filling in a plain unknown never undoes a settled result -------------------------------
{
  let checked = 0;
  for (let i = 0; i < N; i++) {
    const f = gen(FACTS, 3);
    const s = Object.fromEntries(FACTS.map((x) => [x, pick(['T', 'F', 'M', 'U'])]));
    const r = ev(f, s);
    if (r === 'U') continue;
    for (const t of states(FACTS, (x) => (s[x] === 'U' ? ['T', 'F', 'M'] : [s[x]]))) { checked++; assert.equal(ev(f, t), r); }
  }
  line('C1', `settled results stay settled when a plain unknown is filled in: ${checked} fill-ins, 0 undone`);
}
// ---- C2: "can never be proposed" --------------------------------------------------------------
{
  let oldFalseErrors = 0;
  for (let i = 0; i < N; i++) {
    const f = gen(FACTS, 3); const k = kFacts(f);
    const reach = (vals) => states(FACTS, vals).some((s) => ev(f, s) === 'T');
    const truth = reach(() => ['T', 'F', 'M', 'U']);
    assert.equal(reach((x) => (k.has(x) ? ['T', 'F', 'M'] : ['T', 'F'])), truth);
    if (reach(() => ['T', 'F']) !== truth) oldFalseErrors++;
  }
  line('C2', `new method agrees with trying everything on ${N} random rules; today's yes/no method wrongly says "never" for ${oldFalseErrors}`);
}
// ---- C3: which questions stay open --------------------------------------------------------------
{
  let oldMissed = 0, extra = 0, needed = 0;
  for (let i = 0; i < 20000; i++) {
    const f = gen(FACTS, 3);
    const s = Object.fromEntries(FACTS.map((x) => [x, pick(['T', 'F', 'M', 'U'])]));
    const now = ev(f, s), m = matters(f, s), old = path(f, s);
    const open = FACTS.filter((x) => 'MU'.includes(s[x]));
    // Could an answer to x change the result, whatever the other open facts turn out to be?
    for (const x of open) {
      const others = states(open.filter((y) => y !== x), (y) => ['T', 'F', s[y]]);
      const can = others.some((o) => { const b = { ...s, ...o }; const r = ev(f, b); return ['T', 'F'].some((v) => ev(f, { ...b, [x]: v }) !== r); });
      if (can) { needed++; assert.ok(m.has(x)); if (!old.has(x)) oldMissed++; } else if (m.has(x)) extra++;
    }
  }
  line('C3', `of ${needed} questions that could change a result, the new rule misses 0 (and lists ${extra} extra); today's rule misses ${oldMissed}`);
}
// ---- C4: a missing fact cannot by itself cause a proposal unless the rule reads "not known" ------
{
  let held = 0, control = 0;
  for (let i = 0; i < N; i++) {
    const f = gen(FACTS, 3); const acts = actsOnNotKnown(f);
    for (const s of states(FACTS, () => ['T', 'F', 'M'])) for (const x of FACTS) {
      if (s[x] !== 'M' || ev(f, s) !== 'T') continue;
      const changes = ['T', 'F'].some((v) => ev(f, { ...s, [x]: v }) !== 'T');
      if (!acts.has(x)) { held++; assert.ok(!changes); } else if (changes) control++;
    }
  }
  line('C4', `${held} proposals with a missing fact the rule does not read as "not known": 0 depend on it being missing (${control} do where the rule says so)`);
}
// ---- C5: overrides ------------------------------------------------------------------------------
{
  const own = (r) => ['and', r.ind, ['not', r.exc]];
  const withO = (a, ...bs) => ['and', own(a), ...bs.map((b) => ['not', own(b)])];
  let proposed = 0, ignoreUnknown = 0, chain = 0;
  for (let i = 0; i < N; i++) {
    const [A, B, C] = [0, 1, 2].map(() => ({ ind: gen(FACTS, 2), exc: gen(FACTS, 1) }));
    for (const s of states(FACTS, () => ['T', 'F', 'M', 'U'])) {
      const b = ev(own(B), s);
      if (ev(own(A), s) === 'T' && b === 'U') ignoreUnknown++;
      if (ev(withO(A, B), s) !== 'T') continue;
      proposed++;
      assert.equal(b, 'F');
      for (const t of states(FACTS, (x) => (s[x] === 'U' ? ['T', 'F', 'M'] : [s[x]]))) assert.equal(ev(own(B), t), 'F');
    }
    for (const s of states(FACTS, () => ['T', 'F'])) // C overrides B overrides A, if a defeated B stopped counting
      if (ev(own(A), s) === 'T' && ev(own(B), s) === 'T' && ev(withO(B, C), s) !== 'T') chain++;
  }
  line('C5', `${proposed} proposals of an overridden rule: 0 while the overriding rule applies or might. Controls: ignoring an undecided override would propose ${ignoreUnknown}; letting a defeated override lapse would bring back ${chain}`);
}
// ---- C6: limits on one number -------------------------------------------------------------------
{
  let missed = 0;
  for (let i = 0; i < 2000; i++) {
    const lim = Array.from({ length: 3 }, () => { const a = rnd(300), b = a + rnd(60); return [a, b]; });
    const vars = lim.map((_, j) => `l${j}`);
    const f = gen(vars, 3, false);
    const at = (d) => Object.fromEntries(lim.map(([a, b], j) => [`l${j}`, d >= a && d <= b ? 'T' : 'F']));
    const starts = [...new Set([0, ...lim.flatMap(([a, b]) => [a, b + 1])])];
    const days = Array.from({ length: 401 }, (_, d) => d);
    const all = days.some((d) => ev(f, at(d)) === 'T');
    assert.equal(starts.some((d) => ev(f, at(d)) === 'T'), all);
    if (states(vars, () => ['T', 'F']).some((s) => ev(f, s) === 'T') && !all) missed++;
  }
  line('C6', `one value per stretch between limits agrees with trying every day, 2000 rules; treating limits as separate yes/no facts misses ${missed} rules that can never apply`);
}
// ---- C7: "latest" with a record that has no usable date -----------------------------------------
{
  const latest = (rs) => (rs.some((r) => r.date === null) ? 'U' : (() => {
    const top = Math.max(...rs.map((r) => r.date)); const vs = new Set(rs.filter((r) => r.date === top).map((r) => r.value));
    return vs.size === 1 ? [...vs][0] : 'U'; })());
  let settled = 0, control = 0;
  for (let i = 0; i < N; i++) {
    const rs = Array.from({ length: 1 + rnd(4) }, () => ({ date: rnd(6) === 0 ? null : rnd(5), value: rnd(3) }));
    const fills = Array.from({ length: 6 }, (_, d) => latest(rs.map((r) => (r.date === null ? { ...r, date: d } : r))));
    if (latest(rs) !== 'U') { settled++; assert.ok(fills.every((v) => v === latest(rs))); }
    const dated = rs.filter((r) => r.date !== null);
    if (dated.length && dated.length < rs.length && latest(dated) !== 'U' && fills.some((v) => v !== latest(dated))) control++;
  }
  line('C7', `"latest" stays unknown while a record has no date: ${settled} settled values, 0 wrong; skipping undated records would be wrong in ${control}`);
}
// ---- C8: the group B strep section, flat and as routes ------------------------------------------
{
  const v = (x) => ['v', x], k = (x) => ['k', x], A = (...x) => ['and', ...x], O = (...x) => ['or', ...x], X = (x) => ['not', x];
  const auto = O(v('bacteriuria'), v('prevInfant'));
  const risk = O(v('preterm'), v('rupture'), v('fever'), A(k('naat'), v('naat')));
  const none = ['c', 'F'];
  const flat = {
    screen: { ind: v('window'), exc: auto },
    iap: { ind: A(v('labor'), O(auto, A(k('culture'), v('culture')), A(X(k('culture')), risk), A(X(k('culture')), v('prevCol'), v('undecided')))), exc: none },
    noIap: { ind: A(v('labor'), k('culture'), X(v('culture'))), exc: v('chorio') },
    observe: { ind: A(v('labor'), X(k('culture')), X(risk)), exc: none },
    pcr: { ind: A(v('labor'), X(k('culture')), X(risk), X(k('naat'))), exc: none },
    discuss: { ind: A(v('labor'), X(k('culture')), v('prevCol')), exc: none },
  };
  const tree = [
    { when: v('window'), stop: auto, rec: ['screen'] },
    { when: v('labor'), kids: [
      { when: auto, rec: ['iap'] },
      { when: k('culture'), kids: [{ when: v('culture'), rec: ['iap'] }, { when: X(v('culture')), rec: ['noIap'] }] },
      { when: X(k('culture')), kids: [
        { when: risk, rec: ['iap'] },
        { when: X(risk), rec: ['observe'], kids: [{ when: X(k('naat')), rec: ['pcr'] }] },
        { when: v('prevCol'), rec: ['discuss'], kids: [{ when: v('undecided'), rec: ['iap'] }] }] }] }];
  const routes = {};
  const walk = (n, before) => {
    const open = A(before, n.when, X(n.stop ?? none));
    (n.rec ?? []).forEach((r) => (routes[r] ??= []).push(open));
    (n.kids ?? []).forEach((c) => walk(c, open));
  };
  tree.forEach((n) => walk(n, ['c', 'T']));
  const routed = Object.fromEntries(Object.entries(flat).map(([r, d]) => [r, { ind: O(...routes[r]), exc: r === 'screen' ? none : d.exc }]));
  const over = ['noIap', 'observe', 'pcr', 'discuss'];
  const result = (plan, r, s, useOverride = true) => {
    const p = plan[r]; const ind = ev(p.ind, s);
    const exc = or([ev(p.exc, s), ...(useOverride && over.includes(r) ? [ev(plan.iap.ind, s)] : [])]);
    return ind === 'F' ? 'NotApplicable' : exc === 'T' ? 'Withheld' : ind === 'U' || exc === 'U' ? 'Unresolved' : 'Proposed';
  };
  const ages = [['F', 'T'], ['T', 'T'], ['T', 'F'], ['F', 'F'], ['U', 'U']]; // window, preterm: before 36 wk; 36; 37; 38 on; not known
  const facts = ['bacteriuria', 'prevInfant', 'labor', 'rupture', 'fever', 'prevCol', 'chorio', 'culture', 'naat'];
  let n = 0, differ = 0, screenWord = 0, clash = 0, clashOver = 0, might = 0, mightOver = 0;
  for (const base of states(facts, (x) => (x === 'culture' || x === 'naat' ? ['T', 'F', 'M', 'U'] : ['T', 'F', 'U'])))
    for (const [window, preterm] of ages) {
      const s = { ...base, window, preterm, undecided: 'U' }; n++;
      for (const r of Object.keys(flat)) {
        const a = result(flat, r, s), b = result(routed, r, s);
        if (r === 'screen') { if (a !== b) { screenWord++; assert.ok(a !== 'Proposed' && b !== 'Proposed'); } } else if (a !== b) differ++;
      }
      const iap = result(flat, 'iap', s);
      for (const r of ['noIap', 'observe']) {
        if (result(flat, r, s, false) === 'Proposed') { if (iap === 'Proposed') clash++; if (iap === 'Unresolved') might++; }
        if (result(flat, r, s) === 'Proposed') { if (iap === 'Proposed') clashOver++; if (iap === 'Unresolved') mightOver++; }
      }
    }
  assert.equal(differ, 0); assert.equal(clashOver, 0); assert.equal(mightOver, 0); assert.ok(clash > 0);
  line('C8', `group B strep, ${n} patient states: flat and routes give the same result for 5 of 6 recommendations.`);
  line('', `Screening differs in ${screenWord} states, never on what is proposed: a stop says "does not apply" where an exclusion says "withheld".`);
  line('', `Without overrides, "give" and "do not give" (or "observe") are proposed together in ${clash} states, and one is proposed while "give" is undecided in ${might}. With them: ${clashOver} and ${mightOver}.`);
  const named = Object.fromEntries(Object.entries(flat).map(([r, p]) => [r, [...actsOnNotKnown(A(p.ind, X(p.exc)))].join(', ') || 'none']));
  line('', `Rules that may act because a fact is not known: ${Object.entries(named).map(([r, x]) => `${r}: ${x}`).join('; ')}`);
  const patient = (o) => ({ bacteriuria: 'F', prevInfant: 'F', labor: 'T', rupture: 'F', fever: 'F', prevCol: 'F', chorio: 'F', culture: 'M', naat: 'M', window: 'F', preterm: 'F', undecided: 'U', ...o });
  for (const [name, o] of [['term, nothing recorded for culture or NAAT', {}], ['same, membranes ruptured 18 hours', { rupture: 'T' }],
    ['same, culture records disagree', { culture: 'U' }], ['same, earlier colonization', { prevCol: 'T' }],
    ['culture negative, bacteriuria', { culture: 'F', bacteriuria: 'T' }], ['culture negative', { culture: 'F' }]])
    line('', `  ${name}: ${Object.keys(flat).map((r) => `${r} ${result(flat, r, patient(o))}`).join(', ')}; questions still open for "give": ${[...matters(flat.iap.ind, patient(o))].join(', ') || 'none'}`);
}
