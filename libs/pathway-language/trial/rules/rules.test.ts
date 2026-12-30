/**
 * Trial, throwaway, nonclinical (P0.11): tries the "matters" rule (R-FIX-5) and the `settles` rule (R-FIX-1, with
 * R-FIX-4's exception) on the hand cases, 5,000 random conditions, the UTI and GERD drafts and the `or` rewrite.
 * Expected outcomes are read from expected-matters.md and expected-settles.md, which were fixed before this file existed.
 * A failing check is a finding. Every check runs, every record is written to results/, and the exit code is 1 if any failed.
 *   node dist/rules/rules.test.js
 */
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { read } from './read';
import type { Cond, Program } from './read';
import { evaluate, matters, recommendationMatters, resultRow } from './matters';
import type { Env, Item, State } from './matters';
import { askable } from './askable';
import type { Cause, Word } from './askable';
import { needed, openItems } from './oracle';

const trial = join(__dirname, '../..');
const rules = join(trial, 'rules');
const gap = join(trial, '../../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment');
const program = (file: string) => read(readFileSync(join(trial, 'examples', file), 'utf8'), file);
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));

const failures: string[] = [];
const check = (name: string, ok: boolean, detail = '') => { if (!ok) failures.push(detail ? `${name}: ${detail}` : name); };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const out = join(rules, 'results');
mkdirSync(out, { recursive: true });
const write = (file: string, data: unknown) => writeFileSync(join(out, file), `${JSON.stringify(data, null, 1)}\n`);

// ---- Expected outcomes, read from the agent's two files

const tableRows = (file: string, id: RegExp) => readFileSync(join(rules, file), 'utf8').split('\n').filter((l) => l.startsWith('|'))
  .map((l) => l.split(/(?<!\\)\|/).slice(1, -1).map((c) => c.trim())).filter((c) => id.test(c[0]!));
const rowNamed = (text: string) => (/normal result/.test(text) ? 'Nothing' : /^\s*Unresolved/.test(text) ? 'Unknown only' : /and listing/.test(text) ? 'Both' : /^\s*Undecided/.test(text) ? 'Undecided only' : 'unreadable');
const expectedMatters: Record<string, { items: string[]; row: string | null }> = Object.fromEntries(tableRows('expected-matters.md', /^M\d+$/).map(([id, what]) => {
  const [items, result] = what!.split('**Result:**');
  return [id, { items: items!.trim().startsWith('nothing') ? [] : [...items!.matchAll(/"([^"]+)"/g)].map((m) => m[1]!).sort(), row: result === undefined ? null : rowNamed(result) }];
}));
const expectedSettles: Record<string, string[]> = Object.fromEntries(tableRows('expected-settles.md', /^S\d+[a-f]?$/).map((c) => [c[0], c.length >= 9 ? c.slice(1, 8) : [c[1]!]]));
check('expected files: 13 "matters" cases and 23 settles cases are read', Object.keys(expectedMatters).length === 13 && Object.keys(expectedSettles).length === 23);

// ---- 1. read.ts reads `settles` and `or`/`not` from text

{
  const gerdText = readFileSync(join(trial, 'examples/gerd-synthetic.ppl'), 'utf8').replace("answers 'Affirmed', 'Denied'", "answers 'Affirmed', 'Denied' settles missing, conflicting");
  check('read: settles missing, conflicting', same(read(gerdText, 'gerd-settles.ppl').asks.get('q.demo'), ['missing', 'conflicting']));
  check('read: an ask with no settles gives an empty list', same(program('gerd-synthetic.ppl').asks.get('q.demo'), []));
  const n = (name: string): Cond => ({ op: 'name', name });
  const not = (arg: Cond): Cond => ({ op: 'not', arg });
  const or = (a: Cond, b: Cond): Cond => ({ op: 'or', args: [a, b] });
  check('read: ("A" or "B") or (not "A" or not "B")', same(program('both-ways.ppl').findings.get('F'), or(or(n('A'), n('B')), or(not(n('A')), not(n('B'))))));
}

// ---- 2. Stuck and useless, counted by script against the oracle

type Rule = (c: Cond, env: Env, p: Program) => Item[];
const names = (items: Item[]) => items.map((i) => i.name).sort();
function judge(c: Cond, env: Env, p: Program, rule: Rule = matters) {
  const result = evaluate(c, env, p);
  const listed = names(rule(c, env, p));
  const o = needed(c, env, p);
  return {
    result, open: openItems(c, env, p), matters: listed, needed: o.strict, neededOthersOpen: o.othersOpen,
    stuck: (result === 'open' && listed.length === 0) || o.strict.some((i) => !listed.includes(i)),
    useless: listed.filter((i) => !o.strict.includes(i)),
    uselessOthersOpen: listed.filter((i) => !o.othersOpen.includes(i)),
  };
}
let stuckReal = 0;

// ---- 3. Hand cases

const env = (values: Record<string, State>): Env => new Map(Object.entries(values));
const HAND: Record<string, { file: string; values: Record<string, State> }> = {
  M1: { file: 'false-and.ppl', values: { X: 'unknown' } },
  M2: { file: 'true-and.ppl', values: { X: 'unknown' } },
  M3: { file: 'or-not.ppl', values: { X: 'unknown' } },
  M4: { file: 'both-ways.ppl', values: { A: 'unknown', B: 'unknown' } },
  M5: { file: 'two-defines.ppl', values: { A: 'T', B: 'F', X: 'unknown' } },
  M6: { file: 'requirement.ppl', values: { Indication: 'F', Requirement: 'unknown', Exclusion: 'unknown' } },
  M7: { file: 'requirement.ppl', values: { Indication: 'unknown', Requirement: 'unknown', Exclusion: 'T' } },
  M8: { file: 'requirement.ppl', values: { Indication: 'unknown', Requirement: 'unknown', Exclusion: 'unknown' } },
  M9: { file: 'requirement.ppl', values: { Indication: 'T', Requirement: 'F', Exclusion: 'unknown' } },
  M10: { file: 'result-table.ppl', values: { A: 'F', B: 'F', X: 'unknown' } },
  M11: { file: 'result-table.ppl', values: { A: 'T', B: 'F', X: 'unknown' } },
  M12: { file: 'result-table.ppl', values: { A: 'F', B: 'T', X: 'unknown' } },
  M13: { file: 'result-table.ppl', values: { A: 'T', B: 'T', X: 'unknown' } },
};
const hand = Object.entries(HAND).map(([id, h]) => {
  const p = program(h.file);
  const e = env(h.values);
  const expected = expectedMatters[id]!;
  const finding = p.findings.get('F');
  const items = finding ? matters(finding, e, p) : recommendationMatters(p.recommendations.get('Demo advice')!, e, p);
  const row = expected.row === null ? null : resultRow(items).row;
  // The recommendation table has no oracle; it is checked against the agent only.
  const oracle = finding ? judge(finding, e, p) : null;
  if (oracle?.stuck) stuckReal++;
  check(`${id}: what matters`, same(names(items), expected.items), `rule ${JSON.stringify(names(items))}, agent ${JSON.stringify(expected.items)}`);
  if (expected.row !== null) check(`${id}: result row`, row === expected.row, `rule ${row}, agent ${expected.row}`);
  return { case: id, program: h.file, values: h.values, matters: names(items), row, agent: expected, oracle };
});
write('matters-hand.json', hand);

// ---- 4. 5,000 random conditions

/** A small seeded generator (mulberry32), so the set is the same on every run. */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const next = seeded(20261229);
const pick = <T>(xs: readonly T[]): T => xs[Math.floor(next() * xs.length)]!;
/** At most four operators deep. The top is always an operator; below it a place is an item one time in four. */
function random(depth: number, items: readonly string[]): Cond {
  if (depth === 4 || (depth > 0 && next() < 0.25)) return { op: 'name', name: pick(items) };
  const op = pick(['and', 'or', 'not'] as const);
  return op === 'not' ? { op, arg: random(depth + 1, items) } : { op, args: [random(depth + 1, items), random(depth + 1, items)] };
}
const show = (c: Cond): string => (c.op === 'name' ? c.name : c.op === 'not' ? `not ${show(c.arg)}` : c.op === 'and' || c.op === 'or' ? `(${show(c.args[0])} ${c.op} ${show(c.args[1])})` : JSON.stringify(c));
const none: Program = { defines: new Map(), findings: new Map(), recommendations: new Map(), asks: new Map() };
const randomSet = Array.from({ length: 5000 }, () => {
  const items = ['A', 'B', 'C', 'D'].slice(0, pick([2, 3, 4]));
  const condition = random(0, items);
  const values = Object.fromEntries(items.map((i) => [i, pick(['T', 'F', 'unknown'] as const)]));
  return { condition, values };
});
const randomRecords = randomSet.map(({ condition, values }) => ({ condition: show(condition), values, ...judge(condition, env(values), none) }));
const planted = randomSet.filter(({ condition, values }) => judge(condition, env(values), none, () => []).stuck).length;
const count = (f: (r: (typeof randomRecords)[number]) => boolean) => randomRecords.filter(f).length;
const randomSummary = {
  conditions: randomRecords.length,
  openResult: count((r) => r.result === 'open'),
  stuck: count((r) => r.stuck),
  stuckWithPlantedRuleThatListsNothing: planted,
  conditionsWithUselessItem: count((r) => r.useless.length > 0),
  uselessItems: randomRecords.reduce((n, r) => n + r.useless.length, 0),
  conditionsWithUselessItemOthersLeftOpen: count((r) => r.uselessOthersOpen.length > 0),
  uselessItemsOthersLeftOpen: randomRecords.reduce((n, r) => n + r.uselessOthersOpen.length, 0),
};
stuckReal += randomSummary.stuck;
check('the stuck detector works: a planted rule that lists nothing gives a stuck count above 0', planted > 0, `count ${planted}`);
check('random conditions: no stuck case', randomSummary.stuck === 0, `count ${randomSummary.stuck}`);
writeFileSync(join(out, 'matters-random.jsonl'), `${randomRecords.map((r) => JSON.stringify(r)).join('\n')}\n`);

// ---- 5. The UTI findings on the 16 patients, and the score under the four-row table

type Facts = Record<string, { patient?: string; evidence: Record<string, any>; findings: Record<string, any> }>;
const envOf = (evidence: Record<string, any>): Env =>
  new Map(Object.entries(evidence).map(([q, e]): [string, State] => [q, e.undecided ? 'undecided' : e.value === 'True' ? 'T' : e.value === 'False' ? 'F' : 'unknown']));
const engineShows = (v: any): string => (v.undecided ? 'Marker' : v.value === 'Unknown' ? `Unknown(${v.causes})` : v.value);
/** A finding's status when the four-row table of R-FIX-5 is applied, in the words run.js uses. */
function underTable(c: Cond, e: Env, p: Program, evidence: Record<string, any>): string {
  const items = matters(c, e, p);
  const row = resultRow(items).row;
  if (row === 'Nothing') return { T: 'True', F: 'False', open: 'STUCK' }[evaluate(c, e, p)];
  if (row === 'Unknown only') return `Unknown(${[...new Set(items.flatMap((i) => evidence[i.name].causes as string[]))]})`;
  return 'Marker';
}
/** The drug rule of run.js, copied: it is one line inside `run` and is not exported. */
type Groups = Record<string, string[]>;
const OFFER: Groups = { cephalexin: ['ceph'], amoxclav: ['amox'], fosfomycin: ['fosfo'], nitro: ['nitro-t1', 'nitro-t2', 'nitro-t2-alt', 'nitro-t3'], tmpsmx: ['tmp-t1', 'tmp-t2', 'tmp-t3'] };
const AVOID: Groups = { nitro: ['avoid-nitro-term', 'avoid-nitro-g6pd'], tmpsmx: ['avoid-tmp-term'] };
const OFFER_OR: Groups = { ...OFFER, nitro: ['nitro-t1-t2', 'nitro-t2-alt', 'nitro-t3'] };
const AVOID_OR: Groups = { ...AVOID, nitro: ['avoid-nitro'] };
const drugs = (o: Record<string, string>, offer: Groups = OFFER, avoid: Groups = AVOID): Record<string, string> => Object.fromEntries(Object.entries(offer).map(([drug, ids]) => {
  const av = (avoid[drug] ?? []).some((i) => o[`f.${i}`] === 'True');
  const vs = ids.map((i) => o[`f.${i}`] ?? 'ABSENT');
  return [drug, vs.includes('True') ? (av ? 'OFFER+AVOID' : 'OFFER') : av ? 'NO' : vs.some((v) => v === 'Marker' || v.startsWith('Unknown')) ? 'UNDECIDED' : vs.every((v) => v === 'ABSENT') ? 'ABSENT' : 'NO'];
}));
const wanted: { id: string; exp: Record<string, string> }[] = json(join(gap, 'expected.json')).patients;
const score = (got: Record<string, Record<string, string>>) => {
  const pairs = wanted.flatMap((p) => Object.entries(p.exp).map(([drug, want]) => ({ patient: p.id, drug, want, got: got[p.id]![drug]! })));
  return { matches: pairs.filter((x) => x.got === x.want).length, of: pairs.length, differ: pairs.filter((x) => x.got !== x.want) };
};

const utiFacts: Facts = json(join(rules, 'facts/uti.json'));
const uti = program('uti.ppl');
const utiOr = program('uti-or.ppl');
const statuses = (p: Program, id: string) => Object.fromEntries([...p.findings].map(([f, c]) => [f, underTable(c, envOf(utiFacts[id]!.evidence), p, utiFacts[id]!.evidence)]));
const patients = Object.keys(utiFacts);
const today = Object.fromEntries(patients.map((id) => [id, drugs(Object.fromEntries(Object.entries(utiFacts[id]!.findings).map(([f, v]) => [f, engineShows(v)])))]));
const tabled = Object.fromEntries(patients.map((id) => [id, drugs(statuses(uti, id))]));
const [scoreToday, scoreTabled] = [score(today), score(tabled)];
check('UTI: 13 findings and 16 patients are read', uti.findings.size === 13 && patients.length === 16);
check('UTI: the copied drug rule gives 41 of 45 on today\'s engine results, as run.js does', scoreToday.matches === 41 && scoreToday.of === 45, `${scoreToday.matches} of ${scoreToday.of}`);
check('UTI: 45 of 45 with the four-row table', scoreTabled.matches === 45 && scoreTabled.of === 45, `${scoreTabled.matches} of ${scoreTabled.of}: ${JSON.stringify(scoreTabled.differ)}`);

const utiRecords = [uti, utiOr].flatMap((p, which) => patients.flatMap((id) => [...p.findings]
  .filter(([f]) => which === 0 || !uti.findings.has(f))
  .map(([f, c]) => {
    const e = envOf(utiFacts[id]!.evidence);
    const j = judge(c, e, p);
    if (j.stuck) stuckReal++;
    return { program: which === 0 ? 'uti.ppl' : 'uti-or.ppl', patient: id, finding: f, engine: which === 0 ? engineShows(utiFacts[id]!.findings[f]) : null, underTable: underTable(c, e, p, utiFacts[id]!.evidence), ...j };
  })));
check('UTI: 208 finding results on uti.ppl and 32 on the two new findings of uti-or.ppl', utiRecords.length === 240, `count ${utiRecords.length}`);
check('UTI and the or rewrite: no stuck case', utiRecords.every((r) => !r.stuck), JSON.stringify(utiRecords.filter((r) => r.stuck).map((r) => `${r.patient} ${r.finding}`)));
write('matters-uti.json', utiRecords);

// ---- 6. The `or` rewrite gives the same results as the original

const three = (v: any): 'T' | 'F' | 'open' => (v.value === 'True' ? 'T' : v.value === 'False' ? 'F' : 'open');
const or3 = (a: string, b: string) => (a === 'T' || b === 'T' ? 'T' : a === 'F' && b === 'F' ? 'F' : 'open');
const PAIRS: Record<string, [string, string]> = { 'f.nitro-t1-t2': ['f.nitro-t1', 'f.nitro-t2'], 'f.avoid-nitro': ['f.avoid-nitro-term', 'f.avoid-nitro-g6pd'] };
const orRecords = patients.map((id) => {
  const f = utiFacts[id]!;
  const e = envOf(f.evidence);
  const findings = Object.fromEntries(Object.entries(PAIRS).map(([merged, [a, b]]) => {
    const got = evaluate(utiOr.findings.get(merged)!, e, utiOr);
    const want = or3(three(f.findings[a]), three(f.findings[b]));
    check(`or rewrite: ${id} ${merged} equals the or of ${a} and ${b}`, got === want, `rewrite ${got}, engine ${want}`);
    return [merged, { rewrite: got, orOfEngineResults: want }];
  }));
  // Engine statuses for the unchanged findings; the trial's own logic for the two new ones.
  const mixed: Record<string, string> = Object.fromEntries([...utiOr.findings.keys()].map((id2) => {
    if (!(id2 in PAIRS)) return [id2, engineShows(f.findings[id2])];
    const v = evaluate(utiOr.findings.get(id2)!, e, utiOr);
    return [id2, v === 'T' ? 'True' : v === 'F' ? 'False' : 'Unknown(trial)'];
  }));
  const drugsRewriteToday = drugs(mixed, OFFER_OR, AVOID_OR);
  const drugsRewriteTabled = drugs(statuses(utiOr, id), OFFER_OR, AVOID_OR);
  check(`or rewrite: ${id} drug results equal the original, on today's results`, same(drugsRewriteToday, today[id]), `rewrite ${JSON.stringify(drugsRewriteToday)}, original ${JSON.stringify(today[id])}`);
  check(`or rewrite: ${id} drug results equal the original, under the four-row table`, same(drugsRewriteTabled, tabled[id]), `rewrite ${JSON.stringify(drugsRewriteTabled)}, original ${JSON.stringify(tabled[id])}`);
  return { patient: id, findings, drugsOriginalToday: today[id], drugsRewriteToday, drugsOriginalTabled: tabled[id], drugsRewriteTabled };
});
check('or rewrite: 11 findings', utiOr.findings.size === 11);
write('uti-or.json', orRecords);

// ---- 7. The settles table

const synthetic: Facts & Record<string, { program: string }> = json(join(rules, 'facts/synthetic.json'));
const gerd = program('gerd-synthetic.ppl');
const ALL: Word[] = ['missing', 'conflicting', 'invalid', 'inadmissible', 'indeterminate'];
const L7: Word[] = ['missing', 'inadmissible', 'indeterminate'];
const LISTS: Word[][] = [['missing'], ['conflicting'], ['invalid'], ['inadmissible'], ['indeterminate'], ALL, L7];
/** Case, entry in facts/synthetic.json, evidence item (cases-settles.md, section 2). */
const SOURCE: Record<string, [string, string]> = {
  S1: ['1', 'q.demo'], S2a: ['2-episode', 'q.demo'], S2b: ['2-encounter', 'q.demo'], S2c: ['2-kind', 'q.fosfo'], S3: ['3', 'q.demo'], S4: ['4', 'q.demo'],
  S5a: ['5-missing-field', 'q.demo'], S5b: ['5-unreadable-field', 'q.demo'], S6: ['6-inadmissible-indeterminate', 'q.demo'],
  S7a: ['7-missing-failed-source', 'q.demo'], S7b: ['7-missing-rejected-item', 'q.demo'], S7c: ['7-inadmissible-failed-source', 'q.demo'],
  S7d: ['7-inadmissible-rejected-item', 'q.demo'], S7e: ['7-indeterminate-failed-source', 'q.demo'], S7f: ['7-indeterminate-rejected-item', 'q.demo'],
  S8a: ['8-terminology', 'q.demo'], S8b: ['8-correction-target-absent', 'q.demo'],
  S9: ['9-and-10', 'q.demo'], S10a: ['9-and-10', 'q.demo'], S10b: ['9-and-10', 'q.demo'], S11: ['11', 'q.g6pd'],
  S12a: ['12-unreadable-field', 'q.demo'], S12b: ['12-incomplete-coverage', 'q.demo'],
};
/** Rows 9 to 12: the list each case is judged with; null is "the evidence has no ask". */
const ONCE: Record<string, Word[] | null> = { S9: ['conflicting'], S10a: L7, S10b: null, S11: ['conflicting'], S12a: ALL, S12b: ALL };
const NOT_ASSERTED = ['S5a', 'S5b', 'S12a', 'S12b'];
const causesOf = (e: any): Cause[] => e.reasons.map((r: any) => ({ cause: r.cause, reason: r.reason }));
const mattersToAResult = (p: Program, e: Env, item: string) => [...p.findings.values()].some((c) => matters(c, e, p).some((i) => i.name === item));
/** Both ways for each open owner point: may an answer settle `invalid`; is a disagreement asked beside another cause (point d). */
const WAYS = (['answerable', 'not answerable'] as const).flatMap((invalid) => (['asked', 'not asked'] as const).map((conflictWithOther) => ({ invalid, conflictWithOther })));
const judgeAsk = (settles: Word[] | null, causes: Cause[], mattersHere: boolean) => {
  const ways = WAYS.map((w) => ({ ...w, ...askable(settles, causes, { matters: mattersHere, ...w }) }));
  return { asked: ways.every((w) => w.asked) ? 'asked' : ways.every((w) => !w.asked) ? 'not asked' : 'depends on an open owner point', ways };
};
const settlesRecords = Object.entries(SOURCE).map(([id, [entry, item]]) => {
  const fact = synthetic[entry]!;
  const p = fact.program === 'uti.ppl' ? uti : gerd;
  const causes = causesOf(fact.evidence[item]);
  const mattersHere = mattersToAResult(p, envOf(fact.evidence), item);
  check(`${id}: the evidence ${id === 'S11' ? 'matters to no result' : 'matters to a result'}, as the case says`, mattersHere === (id !== 'S11'));
  const lists = id in ONCE ? [ONCE[id]!] : LISTS;
  const expected = expectedSettles[id]!;
  const cells = lists.map((settles, i) => {
    const got = judgeAsk(settles, causes, mattersHere);
    if (!NOT_ASSERTED.includes(id)) check(`${id}${lists.length > 1 ? ` L${i + 1}` : ''}: asked or not`, got.asked === expected[i], `rule "${got.asked}", agent "${expected[i]}"`);
    return { settles: settles ?? 'no ask', agent: expected[i], rule: got.asked, ways: got.ways };
  });
  return { case: id, entry, evidence: item, causes, matters: mattersHere, asserted: !NOT_ASSERTED.includes(id), cells };
});
write('settles-table.json', settlesRecords);

// ---- 8. The real patients: one line for each unknown evidence item and patient

const gerdFacts: Facts = json(join(rules, 'facts/gerd.json'));
const real = ([['uti.ppl', uti, utiFacts], ['gerd-synthetic.ppl', gerd, gerdFacts]] as const).flatMap(([file, p, facts]) => Object.entries(facts).flatMap(([id, f]) => {
  const e = envOf(f.evidence);
  return Object.entries(f.evidence).filter(([, v]) => v.value === 'Unknown').map(([item, v]) => {
    const causes = causesOf(v);
    const mattersHere = mattersToAResult(p, e, item);
    const settles = (list: Word[]) => judgeAsk(p.asks.has(item) ? list : null, causes, mattersHere);
    const [three, five] = [settles(L7), settles(ALL)];
    return { program: file, patient: id, about: f.patient, evidence: item, causes, matters: mattersHere, hasAsk: p.asks.has(item), withThreeWords: three.asked, why: three.ways[0]!.why, withFiveWords: five.asked, whyFive: five.ways[0]!.why };
  });
}));
check('real patients: no question depends on an open owner point', real.every((r) => r.withThreeWords !== 'depends on an open owner point' && r.withFiveWords !== 'depends on an open owner point'));
write('real-patients.json', real);

// ---- Summary

const summary = {
  handCases: hand.length,
  random: randomSummary,
  stuckWithTheRealRule: stuckReal,
  utiScore: { today: `${scoreToday.matches} of ${scoreToday.of}`, withTheFourRowTable: `${scoreTabled.matches} of ${scoreTabled.of}`, differ: scoreTabled.differ },
  utiUseless: { items: utiRecords.reduce((n, r) => n + r.useless.length, 0), itemsOthersLeftOpen: utiRecords.reduce((n, r) => n + r.uselessOthersOpen.length, 0) },
  realPatients: {
    unknownEvidence: real.length,
    askedWithThreeWords: real.filter((r) => r.withThreeWords === 'asked').length,
    askedWithFiveWords: real.filter((r) => r.withFiveWords === 'asked').length,
  },
  failures,
};
check('no stuck case with the real rule', stuckReal === 0, `count ${stuckReal}`);
summary.failures = failures;
write('summary.json', summary);
console.log(JSON.stringify({ ...summary, failures: undefined }, null, 1));
if (failures.length > 0) {
  console.log(`rules.test: ${failures.length} failed\n${failures.map((f) => `  - ${f}`).join('\n')}`);
  process.exitCode = 1;
} else console.log('rules.test: ok');
assert.ok(true);
