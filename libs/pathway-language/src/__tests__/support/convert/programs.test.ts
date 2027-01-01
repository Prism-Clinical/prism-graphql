// TEMPORARY: deleted in P5.9
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { parseProgram } from '../../../text/parse';
import type { CitationNode, FindingNode } from '../../../text/tree';
import { compareProgram } from './compare';
import { jsonToPpl, LIBRARY_VERSION } from './json-to-ppl';
import { PROGRAMS } from './programs';

/**
 * P2.10: the 15 JSON programs and the UTI draft, each beside its text. Every program runs on every scenario there
 * is, which holds each one that applies to it: the 4 schematic ones, the 9 GERD ones and the 16 UTI patients.
 */
const LIB = join(__dirname, '../../../..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
const scenariosIn = (folder: string): object[] => readdirSync(join(LIB, folder)).filter((f) => f.endsWith('.json')).sort().map((f) => JSON.parse(read(`${folder}/${f}`)));
const UTI_FOLDER = '../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment';
/** The 16 patients as `run.js` builds them. `run.js` needs a built library to load, so its `scen` is taken from its text. */
const utiPatients = (): object[] => {
  const script = read(`${UTI_FOLDER}/run.js`);
  const from = script.indexOf('const scen=p=>{');
  const to = script.indexOf('const OF=');
  expect(from).toBeGreaterThan(-1);
  expect(to).toBeGreaterThan(from);
  const scen = new Function(`${script.slice(from, to)}; return scen;`)() as (patient: object) => object;
  return (JSON.parse(read(`${UTI_FOLDER}/expected.json`)).patients as object[]).map(scen);
};
const SCENARIOS = [...scenariosIn('try/scenarios'), ...scenariosIn('try/gerd/scenarios'), ...utiPatients()];

it('there are 16 programs, each in a file of its own, and 29 scenarios', () => {
  expect(PROGRAMS).toHaveLength(16);
  expect(new Set(PROGRAMS.map((p) => p.json)).size).toBe(16);
  expect(new Set(PROGRAMS.map((p) => p.text)).size).toBe(16);
  expect(SCENARIOS).toHaveLength(4 + 9 + 16);
  // Every JSON program in the repository is in the list.
  const found: string[] = [];
  const walk = (folder: string): void => {
    for (const entry of readdirSync(join(LIB, folder), { withFileTypes: true })) {
      if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== 'dist') walk(`${folder}/${entry.name}`);
      else if (entry.name.endsWith('.ppl.json')) found.push(`${folder}/${entry.name}`);
    }
  };
  walk('try');
  walk('../../docs/superpowers/records/pathway-language');
  expect(found.sort()).toEqual(PROGRAMS.map((p) => p.json).sort());
});

it('no two different programs share a library name: the four changed copies have names of their own', () => {
  const byName = new Map<string, Set<string>>();
  for (const p of PROGRAMS) {
    const [, name] = /^ppl 2\nlibrary "([^"]+)" version '0'\n/.exec(read(p.text)) ?? [];
    expect(name).toBeDefined();
    // Two files of one name must be one program: the same text but for the path of a cited file.
    byName.set(name!, (byName.get(name!) ?? new Set()).add(read(p.text).replace(/\n +file '[^']*'/g, '')));
  }
  expect([...byName].filter(([, texts]) => texts.size > 1).map(([name]) => name)).toEqual([]);
  expect(PROGRAMS.filter((p) => p.library !== undefined)).toHaveLength(4);
});

describe.each(PROGRAMS)('$text', ({ json, text, version, library }) => {
  const original = JSON.parse(read(json));
  const program = library === undefined ? original : { ...original, package: { ...original.package, id: library } };
  if (library !== undefined) it('has a library name of its own', () => expect(library).not.toBe(original.package.id));
  const source = read(text);
  it('means what its JSON program means, on every scenario', () => {
    expect(compareProgram(program, source, SCENARIOS)).toEqual([]);
  });
  it('is the converted text, character for character, with the listed library version', () => {
    // The comparison does not read a rationale, `nonclinical` or the library version; this does.
    expect(source).toBe(jsonToPpl(program));
    expect(version).toBe(LIBRARY_VERSION);
    expect(source).toContain(`library "${program.package.id}" version '${version}'`);
  });
  it('quotes its documents exactly, and each finding that cites one takes its label and heading from the quoted lines', () => {
    const tree = parseProgram(source, text).tree!;
    const citations = tree.statements.filter((s): s is CitationNode => s.kind === 'citation');
    expect(citations).toHaveLength((program.references ?? []).length);
    for (const citation of citations) {
      // The path is kept as the JSON program wrote it, so it is read from the JSON program's folder. The UTI draft
      // alone names its document by the bare file name, which is in no folder of its own: it is read from the corpus.
      const bytes = readFileSync(join(LIB, json.startsWith(UTI_FOLDER) ? `${UTI_FOLDER}/../../corpus` : dirname(json), citation.file!.value));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(citation.sha256!.value);
      const lines = bytes.toString('utf8').split('\n');
      expect(citation.quotes.length).toBeGreaterThan(0);
      for (const quote of citation.quotes) expect(quote.text.value).toBe(lines[quote.line.value - 1]);
      const quoted = citation.quotes.map((quote) => quote.text.value).join(' ');
      const reworded = tree.statements
        .filter((s): s is FindingNode => s.kind === 'finding' && s.cites.some((c) => c.value === citation.name.value))
        .flatMap((finding) => [finding.label, finding.heading].filter((field) => field !== null && !quoted.includes(field.value)).map(() => finding.name.value));
      // The UTI draft's labels were written in the author's own words, in the JSON program too, which no repository
      // script ever checked. The text keeps them as they are: changing a label would change the program.
      const inJson = (program.nodes as { kind: string; id: string; label?: string; heading?: string; cites?: string[] }[])
        .filter((node) => node.kind === 'Finding' && (node.cites ?? []).includes(citation.name.value))
        .flatMap((node) => [node.label, node.heading].filter((field) => field !== undefined && !quoted.includes(field)).map(() => node.id));
      expect(reworded).toEqual(inJson);
      if (!json.startsWith(UTI_FOLDER)) expect(reworded).toEqual([]);
      else expect(reworded).toHaveLength(13); // Each of its 13 findings.
    }
  });
  it("has no action whose citations differ from its recommendation's", () => {
    for (const node of program.nodes as { kind: string; cites?: string[]; action?: { cites?: string[] } }[]) {
      if (node.kind === 'Recommendation') expect(node.action?.cites ?? []).toEqual(node.cites ?? []);
    }
  });
});
