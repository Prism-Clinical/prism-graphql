/**
 * Trial, throwaway, nonclinical (P0.9): checks a translated program, runs it on recorded facts, and
 * counts its results against the 45 expected ones.
 *   node dist/agent/score.js check <program.ppl>
 *   node dist/agent/score.js strip <program.ppl>
 *   node dist/agent/score.js questions <program.ppl>
 *   node dist/agent/score.js score <program.ppl> <facts.json>
 */
import { isDeepStrictEqual } from 'node:util';
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { toToday } from '../to-today';

const uti = join(__dirname, '../../../../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment');
const { ppl, E, scen } = require(join(uti, 'run.js'));
const { scenarioInput } = require('../../../dist/try/try-ppl.js');

export const DRUGS = ['cephalexin', 'amoxclav', 'fosfomycin', 'nitro', 'tmpsmx'];
export type Facts = Record<string, string>;
type Program = any;
type Result = { drugs: Record<string, string>; findings: Record<string, string> };

/** The one evidence template: the JSON draft's `q.g6pd`, without its value set and direction. */
const { retrieve: { valueSet: _set, ...retrieve }, establishes: _yes, refutes: _no, ...others } =
  JSON.parse(readFileSync(join(uti, 'uti.ppl.json'), 'utf8')).nodes.find((n: any) => n.id === 'q.g6pd').contract;

const parseName = (id: string) => {
  const [, kind, drug] = /^(offer|avoid) (\S+)(?: \S.*)?$/.exec(id) ?? [];
  if (!kind || !DRUGS.includes(drug!)) throw new Error(`finding "${id}": a name must be offer <drug> or avoid <drug>, with one of the listed drugs`);
  return { kind, drug: drug! };
};
const known = (program: Program): any[] => program.nodes.filter((n: any) => n.kind === 'EvidenceQuery' && !n.contract.hole);
const codes = (program: Program, node: any): any[] => program.valueSets?.[node.contract.retrieve.valueSet]?.expansion ?? [];
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Compile errors, and departures from the template and the output names. Empty when the program is accepted. */
export function check(text: string, file: string): string[] {
  let program: Program;
  try { program = toToday(text, file); } catch (e) { return [message(e)]; }
  const errors: string[] = [];
  const asked = new Map<string, string>();
  for (const node of program.nodes) {
    if (node.kind === 'Recommendation') errors.push(`recommendation "${node.id}": write findings only`);
    if (node.kind === 'Finding') try { parseName(node.id); } catch (e) { errors.push(message(e)); }
  }
  for (const node of known(program)) {
    const { retrieve: { valueSet: _, ...from }, establishes: _e, refutes: _r, ...rest } = node.contract;
    if (!isDeepStrictEqual([from, rest], [retrieve, others])) errors.push(`evidence "${node.id}": differs from the template in more than its name, question, code and direction`);
    if (!node.assessment) { errors.push(`evidence "${node.id}": ask is required`); continue; }
    const found = codes(program, node);
    if (found.length !== 1) { errors.push(`evidence "${node.id}": its value set must hold exactly one code`); continue; }
    const code = found[0].code;
    const question = node.assessment.prompt;
    if (asked.has(code) && asked.get(code) !== question) errors.push(`evidence "${node.id}": evidence items with code '${code}' must ask the same question, word for word`);
    if ([...asked].some(([c, q]) => c !== code && q === question)) errors.push(`evidence "${node.id}": the same question is asked under two codes`);
    asked.set(code, question);
  }
  const compiled = ppl.experimentalCompile(program);
  let problems = compiled.diagnostics.filter((d: any) => d.code !== 'UNRESOLVED_AUTHORING_HOLE');
  if (compiled.outcome !== 'Compiled' && problems.length === 0) {
    const preview = ppl.experimentalCompilePreview(program);
    if (!preview.package) problems = preview.diagnostics;
  }
  for (const d of problems) {
    const id = program.nodes[Number(/^\/nodes\/(\d+)/.exec(d.location)?.[1] ?? -1)]?.id;
    errors.push(`${id ? `"${id}"` : d.location}: ${d.code} ${d.message}`);
  }
  return errors;
}

/** The program as the meaning checker sees it: no comments, no rationale, no reasons for undecided items. */
export const forChecker = (text: string): string => {
  const quoted = String.raw`'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"`;
  return text
    .replace(new RegExp(String.raw`${quoted}|//[^\n]*|/\*[\s\S]*?\*/`, 'g'), (m) => (m.startsWith('/') ? '' : m))
    .replace(new RegExp(String.raw`\brationale\s+'(?:\\.|[^'\\])*'|\bexplains\s+'(?:\\.|[^'\\])*'|${quoted}`, 'g'), (m) =>
      m.startsWith('rationale') ? '' : m.startsWith('explains') ? `explains 'marked undecided'` : m);
};

/** One record for yes or no, two that disagree for both, none for not stated. */
export function records(program: Program, facts: Facts): any[] {
  const answers = new Map<string, { answer: string; concept: any }>();
  for (const node of known(program)) {
    const answer = facts[node.id];
    const concept = codes(program, node)[0];
    if (answer === undefined) throw new Error(`no answer for "${node.id}"`);
    const before = answers.get(concept.code);
    if (before && before.answer !== answer) throw new Error(`different answers for code '${concept.code}'`);
    answers.set(concept.code, { answer, concept });
  }
  return [...answers.values()].flatMap(({ answer, concept }) => {
    const record = (source: string, assertion: string) => ({
      key: { source, localId: `${concept.code}-${source}` }, revision: '1', recordType: 'demo-model/DemoAssessment@0.1',
      subject: 'P1', episode: 'E1', encounter: 'N1', concept, assertion, assertionKind: 'ClinicianDocumented',
      author: { actor: 'u1', permissions: [] }, provenance: { acquisition: 'a0', sourceRecordRef: concept.code },
    });
    switch (answer) {
      case 'yes': return [record('s1', 'Affirmed')];
      case 'no': return [record('s1', 'Denied')];
      case 'both': return [record('s1', 'Affirmed'), record('s2', 'Denied')];
      case 'not stated': return [];
      default: throw new Error(`unknown answer '${answer}'`);
    }
  });
}

/** The draft's own records for each patient, as its runner builds them. */
export const draftPatients = (): Record<string, object> => Object.fromEntries(E.patients.map((p: any) => [p.id, scen(p)]));

/** Runs a program on recorded facts, or on ready-made scenarios. The rule for each drug is the one in run.js. */
export function run(program: Program, patients: Record<string, Facts | object>): Record<string, Result> {
  const compiled = ppl.experimentalCompile(program);
  const preview = compiled.outcome === 'Compiled' ? null : ppl.experimentalCompilePreview(program);
  const pack = preview ? preview.package : compiled.package;
  if (!pack) throw new Error('the program does not compile');
  const execute = preview ? ppl.experimentalExecutePreviewFromRawRecords : ppl.experimentalExecuteFromRawRecords;
  const names: { id: string; kind: string; drug: string }[] = program.nodes.filter((n: any) => n.kind === 'Finding').map((n: any) => ({ id: n.id, ...parseName(n.id) }));
  const show = (v: any): string => (v.marker ? 'Marker' : v.value === 'Unknown' ? `Unknown(${v.causes})` : v.value);
  return Object.fromEntries(Object.entries(patients).map(([id, given]) => {
    const scenario = 'records' in given ? given : { ...scen(E.patients[0]), records: records(program, given as Facts) };
    const { outputs } = execute(pack, scenarioInput(scenario).input);
    const findings: Record<string, string> = Object.fromEntries(names.map((n) => [n.id, show(outputs[n.id].status)]));
    const drugs = Object.fromEntries(DRUGS.map((drug) => {
      const values = (kind: string) => names.filter((n) => n.drug === drug && n.kind === kind).map((n) => findings[n.id]!);
      const [offers, avoid] = [values('offer'), values('avoid').includes('True')];
      if (offers.includes('True')) return [drug, avoid ? 'OFFER+AVOID' : 'OFFER'];
      if (avoid) return [drug, 'NO'];
      if (offers.some((v) => v === 'Marker' || v.startsWith('Unknown'))) return [drug, 'UNDECIDED'];
      return [drug, offers.length === 0 ? 'ABSENT' : 'NO'];
    }));
    return [id, { drugs, findings }];
  }));
}

export const expected = (): { patient: string; drug: string; want: string }[] =>
  E.patients.flatMap((p: any) => Object.entries(p.exp).map(([drug, want]) => ({ patient: p.id, drug, want })));

export function classify(want: string, got: string): string {
  if (got === want) return 'Matches';
  if (got.startsWith('OFFER') && want !== 'OFFER') return 'Unsafe';
  if (got === 'NO' && want === 'UNDECIDED') return 'Silent decision';
  if (got === 'UNDECIDED') return 'Over-cautious';
  return 'Other';
}

export function tally(results: Record<string, Result>) {
  const counts: Record<string, number> = { Matches: 0, Unsafe: 0, 'Silent decision': 0, 'Over-cautious': 0, Other: 0 };
  const rows = expected().map((e) => {
    const got = results[e.patient]!.drugs[e.drug]!;
    const kind = classify(e.want, got);
    counts[kind]!++;
    return { ...e, got, kind };
  });
  return { counts, rows };
}

if (require.main === module) {
  const [mode, path, factsPath] = process.argv.slice(2);
  const text = readFileSync(path!, 'utf8');
  const file = basename(path!);
  if (mode === 'check') console.log(check(text, file).join('\n') || 'accepted');
  else if (mode === 'strip') process.stdout.write(forChecker(text));
  else if (mode === 'questions') console.log(known(toToday(text, file)).map((n) => `- "${n.id}": ${n.assessment.prompt}`).join('\n'));
  else if (mode === 'score') {
    const results = run(toToday(text, file), JSON.parse(readFileSync(factsPath!, 'utf8')));
    const { counts, rows } = tally(results);
    for (const [id, r] of Object.entries(results)) console.log(id, DRUGS.map((d) => `${d}:${r.drugs[d]}`).join(' '));
    for (const r of rows.filter((x) => x.kind !== 'Matches')) console.log(`${r.kind}: ${r.patient} ${r.drug} expected ${r.want}, got ${r.got}`);
    console.log(JSON.stringify(counts));
  } else throw new Error(`unknown mode ${mode}`);
}
