/**
 * EXPERIMENTAL, NONCLINICAL. Card P3.6: the 13 trial scenarios and the 16 UTI patients as case files.
 *
 * Each case file is what `scenarioToCase` writes for its JSON scenario, with an `expect` line for every result
 * today's engine gives. So a case passes exactly while the engine gives what it gave on the day of conversion,
 * and nothing the JSON scenario checked is lost. Run with PPL_WRITE_CASES=1 to write the files again.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseCases } from '../../case/parse';
import { expectLines, runCase, runPatient } from '../../case/run';
import type { CaseNode } from '../../case/tree';
import type { CompiledPackage, PreviewPackage } from '../../compile/types';
import { compileText, compileTextPreview } from '../../text/compile';
import { undecidedOnlyWhereItMatters } from '../../execute/execute';
import { scenarioToCase } from '../support/convert/scenario-to-case';
import { executeTyped, previewTyped } from '../support/typed-records';

const LIB = join(__dirname, '..', '..', '..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
type Json = { [key: string]: any }; // scenario documents are untyped JSON
type Package = CompiledPackage | PreviewPackage;

/** The program's package: complete when it compiles, else its preview. */
function packageOf(path: string): Package {
  const complete = compileText(read(path), path);
  if (complete.outcome === 'Compiled') return complete.package;
  const preview = compileTextPreview(read(path), path);
  if (preview.outcome !== 'PreviewPackage') throw new Error(`${path} does not compile: ${JSON.stringify(preview.diagnostics)}`);
  return preview.package;
}
/** What today's engine gives for the JSON scenario, as a source would send it. */
function fromJson(pkg: Package, s: Json) {
  const input = { subject: s['context'].subject, revisions: s['records'], retractions: s['retractions'], contextEncounter: s['context'].encounter, contextEpisode: s['context'].episode, snapshot: { id: s['snapshot'], coverage: s['coverage'], failures: s['failures'], rejectedItems: s['rejectedItems'] } } as never;
  return pkg.kind === 'CompiledPackage' ? executeTyped(pkg, input) : previewTyped(pkg, input);
}
const caseText = (pkg: Package, name: string, scenario: Json): string => scenarioToCase(scenario, { name, library: pkg.packageId, version: pkg.libraryVersion!, expects: expectLines(pkg, fromJson(pkg, scenario)) });
/** Reads a case file with no error. */
function cases(path: string): readonly CaseNode[] {
  const parsed = parseCases(read(path), path);
  expect(parsed.diagnostics).toEqual([]);
  return parsed.tree!.cases;
}
/** The file holds what the converter writes; with PPL_WRITE_CASES=1 it is written first. */
function sameAsConverted(path: string, converted: string): void {
  if (process.env['PPL_WRITE_CASES'] === '1') writeFileSync(join(LIB, path), converted);
  expect(existsSync(join(LIB, path)) ? read(path) : '(no file)').toBe(converted);
}
/** The case gives the JSON scenario's outputs, passes, and leaves nothing unchecked. */
function sameAsJson(node: CaseNode, pkg: Package, scenario: Json): void {
  const { expects, ...patient } = node;
  expect(runPatient(patient, pkg)).toEqual(fromJson(pkg, scenario));
  expect(runCase(node, pkg)).toEqual({ passed: true, differences: [], notChecked: [], errors: [] });
  expect(expects).toHaveLength(pkg.declarations.length);
}
const STATES_ALL = (text: string) => ['failure', 'retraction', 'rejected'].every((word) => new RegExp(`^  ${word}(s none| Tuple| none)`, 'm').test(text));

describe('the 13 trial scenarios', () => {
  const FOLDERS = [
    { folder: 'try/scenarios', program: 'try/programs/schematic.ppl', count: 4 },
    { folder: 'try/gerd/scenarios', program: 'try/gerd/synthetic.ppl', count: 9 },
  ];
  const all = FOLDERS.flatMap(({ folder, program }) =>
    readdirSync(join(LIB, folder))
      .filter((file) => file.endsWith('.json'))
      .sort()
      .map((file) => ({ folder, program, name: file.slice(0, -'.json'.length) })),
  );
  it('are 13, and each has its case file and no other', () => {
    expect(all).toHaveLength(13);
    for (const { folder, count } of FOLDERS) {
      // The two preview cases (card P5.8) were written as cases and have no JSON scenario.
      const files = Array.from(readdirSync(join(LIB, folder))).filter((file) => !file.startsWith('preview-'));
      expect(files.filter((file) => file.endsWith('.pplcase')).sort()).toEqual(files.filter((file) => file.endsWith('.json')).map((file) => file.replace(/\.json$/, '.pplcase')).sort());
      expect(files.filter((file) => file.endsWith('.pplcase'))).toHaveLength(count);
    }
  });
  it.each(all)('$folder/$name', ({ folder, program, name }) => {
    const pkg = packageOf(program);
    const scenario = JSON.parse(read(`${folder}/${name}.json`)) as Json;
    const path = `${folder}/${name}.pplcase`;
    sameAsConverted(path, caseText(pkg, name, scenario));
    const [node, ...others] = cases(path);
    expect(others).toEqual([]);
    sameAsJson(node!, pkg, scenario);
    expect(STATES_ALL(read(path))).toBe(true);
  });
});

describe('the converter drops nothing silently', () => {
  const scenario = JSON.parse(read('try/scenarios/conflicting.json')) as Json;
  const heading = { name: 'c', library: 'Demo', version: '0', expects: [] };
  it.each([
    ['a scenario member', { ...scenario, clock: 'x' }, 'scenario member(s) clock'],
    ['a record member', { ...scenario, records: [{ ...scenario['records'][0], observed: '2026-12-27' }] }, 'record member(s) observed'],
    ['a failure', { ...scenario, failures: [{ id: 'f' }] }, 'no failure statement yet'],
    ['text that is not plain', { ...scenario, snapshot: 'snap\u00a01' }, 'plain text only'],
  ])('it throws on %s it does not write', (_what, changed, message) => {
    expect(() => scenarioToCase(changed, heading)).toThrow(message);
  });
});

describe('the 16 UTI patients', () => {
  const FOLDER = '../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment';
  const PATH = 'src/__tests__/programs/uti.pplcase';
  const pkg = packageOf('src/__tests__/programs/uti-treatment.ppl');
  const patients = JSON.parse(read(`${FOLDER}/expected.json`)).patients as Json[];
  /** Each patient's records as `run.js` builds them. `run.js` needs a built library to load, so its `scen` is taken from its text. */
  const scen = (() => {
    const script = read(`${FOLDER}/run.js`);
    const [from, to] = [script.indexOf('const scen=p=>{'), script.indexOf('const OF=')];
    if (from < 0 || to < from) throw new Error('run.js no longer holds scen');
    return new Function(`${script.slice(from, to)}; return scen;`)() as (patient: Json) => Json;
  })();
  const scenarios = patients.map((p) => ({ ...scen(p), description: `NONCLINICAL. ${p['id']}: ${p['text']}` }));

  it('are 16 cases in one file, written by the converter', () => {
    expect(patients).toHaveLength(16);
    sameAsConverted(PATH, scenarios.map((s, i) => caseText(pkg, patients[i]!['id'], s)).join('\n'));
    expect(cases(PATH).map((node) => node.name.value)).toEqual(patients.map((p) => p['id']));
  });
  it('each gives the outputs of its JSON patient, passes, and states its failures, retractions and rejected items', () => {
    cases(PATH).forEach((node, i) => sameAsJson(node, pkg, scenarios[i]!));
    const texts = read(PATH).split(/^(?=\/\/ )/m);
    expect(texts).toHaveLength(16);
    expect(texts.every(STATES_ALL)).toBe(true);
  });

  // The gap analysis's expected drug results, fixed before any run (expected.json, 2026-12-24): 45 results for
  // 16 patients. NO CLINICIAN HAS CONFIRMED THESE 45 (trial report section 6, point 6). `was` marks the 4 known
  // mismatches: what the draft gives instead, because a rule marked undecided shows as undecided for every patient.
  type Drug = 'cephalexin' | 'amoxclav' | 'fosfomycin' | 'nitro' | 'tmpsmx';
  type Result = 'OFFER' | 'NO' | 'UNDECIDED' | 'OFFER+AVOID';
  const EXPECTED: { readonly [patient: string]: { readonly [D in Drug]?: Result | { readonly expected: Result; readonly was: Result } } } = {
    P01: { cephalexin: 'OFFER', amoxclav: 'OFFER', fosfomycin: 'UNDECIDED', nitro: { expected: 'NO', was: 'UNDECIDED' }, tmpsmx: { expected: 'NO', was: 'UNDECIDED' } },
    P02: { nitro: 'OFFER', tmpsmx: 'OFFER' },
    P03: { cephalexin: 'OFFER', amoxclav: 'OFFER', fosfomycin: 'UNDECIDED', nitro: 'UNDECIDED', tmpsmx: 'UNDECIDED' },
    P04: { nitro: 'OFFER', tmpsmx: 'UNDECIDED' },
    P05: { cephalexin: 'OFFER', amoxclav: 'OFFER', fosfomycin: 'UNDECIDED', nitro: 'UNDECIDED', tmpsmx: 'UNDECIDED' },
    P06: { nitro: 'UNDECIDED', tmpsmx: 'UNDECIDED' },
    P07: { cephalexin: 'OFFER', amoxclav: 'OFFER', nitro: 'NO', tmpsmx: 'NO' },
    P08: { nitro: 'NO', tmpsmx: 'NO' },
    P09: { nitro: 'NO', tmpsmx: 'OFFER' },
    P10: { nitro: 'UNDECIDED', tmpsmx: 'OFFER' },
    P11: { nitro: 'UNDECIDED' },
    P12: { nitro: 'UNDECIDED', tmpsmx: 'UNDECIDED' },
    P13: { fosfomycin: 'OFFER' },
    P14: { fosfomycin: 'NO' },
    P15: { cephalexin: 'OFFER', amoxclav: 'OFFER', nitro: 'UNDECIDED', tmpsmx: 'UNDECIDED' },
    P16: { cephalexin: 'NO', amoxclav: 'NO', fosfomycin: 'NO', nitro: { expected: 'NO', was: 'UNDECIDED' }, tmpsmx: { expected: 'NO', was: 'UNDECIDED' } },
  };
  const OF: { readonly [D in Drug]: readonly string[] } = { cephalexin: ['ceph'], amoxclav: ['amox'], fosfomycin: ['fosfo'], nitro: ['nitro-t1', 'nitro-t2', 'nitro-t2-alt', 'nitro-t3'], tmpsmx: ['tmp-t1', 'tmp-t2', 'tmp-t3'] };
  const AVOID: { readonly [D in Drug]?: readonly string[] } = { nitro: ['avoid-nitro-term', 'avoid-nitro-g6pd'], tmpsmx: ['avoid-tmp-term'] };
  /** A drug's result from the findings of a run, as `run.js` works it out. */
  function drugResult(outputs: Json, drug: Drug): string {
    const finding = (id: string): string => {
      const output = outputs[`f.${id}`];
      if (output === undefined) return 'ABSENT';
      const status = output.status ?? output.decision ?? output;
      return status.marker ? 'Marker' : status.value;
    };
    const avoid = (AVOID[drug] ?? []).some((id) => finding(id) === 'True');
    const values = OF[drug].map(finding);
    if (values.includes('True')) return avoid ? 'OFFER+AVOID' : 'OFFER';
    if (avoid) return 'NO';
    return values.some((v) => v === 'Marker' || v === 'Unknown') ? 'UNDECIDED' : values.every((v) => v === 'ABSENT') ? 'ABSENT' : 'NO';
  }
  it('the typed data is the 45 results of expected.json', () => {
    const plain = Object.fromEntries(Object.entries(EXPECTED).map(([id, drugs]) => [id, Object.fromEntries(Object.entries(drugs).map(([drug, r]) => [drug, typeof r === 'string' ? r : r.expected]))]));
    expect(plain).toEqual(Object.fromEntries(patients.map((p) => [p['id'], p['exp']])));
    expect(Object.values(plain).flatMap((drugs) => Object.keys(drugs))).toHaveLength(45);
  });
  it('the cases give 41 of the 45, and the 4 known mismatches exactly as marked', () => {
    let matched = 0;
    let mismatched = 0;
    cases(PATH).forEach(({ expects, ...patient }) => {
      const { outputs } = runPatient(patient, pkg);
      for (const [drug, r] of Object.entries(EXPECTED[patient.name.value]!)) {
        const given = drugResult(outputs, drug as Drug);
        if (typeof r === 'string') {
          expect([patient.name.value, drug, given]).toEqual([patient.name.value, drug, r]);
          matched += 1;
        } else {
          expect([patient.name.value, drug, given]).toEqual([patient.name.value, drug, r.was]);
          expect(r.was).not.toBe(r.expected);
          mismatched += 1;
        }
      }
    });
    expect([matched, mismatched]).toEqual([41, 4]);
  });
  // P6.10, SPEC R-FIX-5, which is off until P6.8. NO CLINICIAN HAS CONFIRMED THE 45: this says that the engine
  // gives what the gap analysis expected, not that the results are clinically right.
  it('with undecided items only where they matter, the cases give all 45, and only marked results change', () => {
    const changed: Record<string, string[]> = {};
    const given: [string, string, string][] = [];
    const today = cases(PATH).map(({ expects: _expects, ...patient }) => runPatient(patient, pkg).outputs as Json);
    undecidedOnlyWhereItMatters.on = true;
    try {
      cases(PATH).forEach(({ expects: _expects, ...patient }, i) => {
        const id = patient.name.value;
        const outputs = runPatient(patient, pkg).outputs as Json;
        for (const drug of Object.keys(EXPECTED[id]!)) given.push([id, drug, drugResult(outputs, drug as Drug)]);
        for (const name of Object.keys(outputs)) {
          const { undecidedNoEffect: _listed, ...now } = outputs[name];
          const before = today[i]![name];
          const mark = (o: Json): Json | undefined => o['marker'] ?? o['status']?.marker;
          if (mark(before) === undefined) expect(now).toEqual(before);
          else if (mark(now) === undefined) (changed[`${name} is now ${(now['status'] ?? now['decision']).value}`] ??= []).push(id);
        }
      });
    } finally {
      undecidedOnlyWhereItMatters.on = false;
    }
    expect(given).toEqual(Object.entries(EXPECTED).flatMap(([id, drugs]) => Object.entries(drugs).map(([drug, r]) => [id, drug, typeof r === 'string' ? r : r.expected])));
    expect(given).toHaveLength(45);
    const but = (...without: string[]) => patients.map((p) => p['id']).filter((id) => !without.includes(id));
    // In every other place an undecided result stays undecided.
    expect(changed).toEqual({
      'f.nitro-t2-alt is now False': but('P03', 'P13', 'P14', 'P15'),
      'f.nitro-t3 is now False': but('P05', 'P06', 'P12', 'P15'),
      'f.tmp-t2 is now False': but('P03', 'P04', 'P13', 'P14', 'P15'),
      'f.tmp-t3 is now False': but('P05', 'P06', 'P12', 'P15'),
    });
  });
});
