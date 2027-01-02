/**
 * EXPERIMENTAL, NONCLINICAL. What each program in the library compiles to, word for word (card P5.9).
 *
 * Until P5.9 a second compiler, for programs in JSON, checked most of these packages: the two had to agree. The
 * snapshot beside this file was written while they still did (tag `ppl-last-json`), so it keeps what that proved. A
 * change to it is a change of meaning: update it (`npx jest packages -u`) only when that is what a card asks for.
 * Positions are left out, because they say where a thing is written and not what it means.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { contractDigest, contractDigestProjection } from '../../identity';
import { quote } from '../../quote';
import { compileText, compileTextPreview } from '../../text/compile';
import { parseProgram } from '../../text/parse';
import type { CitationNode, FindingNode } from '../../text/tree';

const LIB = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
const PROGRAMS = ['src/__tests__/programs', 'src/__tests__/programs/examples', 'try/programs', 'try/gerd'].flatMap((folder) =>
  readdirSync(join(LIB, folder)).filter((file) => file.endsWith('.ppl')).sort().map((file) => `${folder}/${file}`),
);

const withoutPositions = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(withoutPositions);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => key !== 'location' && key !== 'locations').map(([key, v]) => [key, withoutPositions(v)]));
};

/** One line for each diagnostic, member and declaration of the package, and contract digest. */
function shown(path: string): string {
  const source = read(path);
  const normal = compileText(source, path);
  const made = normal.outcome === 'Compiled' ? normal : compileTextPreview(source, path);
  const lines = [`normal: ${normal.outcome}`, ...normal.diagnostics.map((d) => `  ${d.code} in ${quote(d.rule)}`)];
  if (made !== normal) lines.push(`preview: ${made.outcome}`, ...made.diagnostics.map((d) => `  ${d.code} in ${quote(d.rule)}`));
  if (made.outcome === 'CompileFailure') return lines.join('\n');
  const { declarations, ...rest } = made.package;
  for (const [member, value] of Object.entries(rest)) lines.push(`${member}: ${quote(withoutPositions(value))}`);
  for (const d of declarations) lines.push(quote(withoutPositions(d)));
  for (const d of declarations) {
    if (d.kind !== 'EvidenceQuery' || d.contract.kind !== 'explicit-assertion-v0') continue;
    lines.push(`digest of ${quote(d.id)}: ${contractDigest(contractDigestProjection(made.package, { ...d, contract: d.contract })).sha256}`);
  }
  return lines.join('\n');
}

it.each(PROGRAMS)('%s compiles to the package it always did', (path) => {
  expect(shown(path)).toMatchSnapshot();
});

it('no two different programs share a library name', () => {
  const byName = new Map<string, Set<string>>();
  for (const path of CONVERTED.map(([file]) => file)) {
    const [, name] = /^ppl 2\nlibrary "([^"]+)" version '0'\n/.exec(read(path)) ?? [];
    expect(name).toBeDefined();
    // Two files of one name must be one program: the same text but for the path of a cited file.
    byName.set(name!, (byName.get(name!) ?? new Set()).add(read(path).replace(/\n +file '[^']*'/g, '')));
  }
  expect([...byName].filter(([, texts]) => texts.size > 1).map(([name]) => name)).toEqual([]);
});

const DOCS = '../../docs/superpowers/records/pathway-language';
const ARTIFACTS = `${DOCS}/provider-assessment-loop/artifacts`;
/** Each program that was written in JSON first, with the folder its citations' paths start from. */
const CONVERTED: readonly (readonly [path: string, citedFrom: string])[] = [
  ['try/programs/schematic.ppl', 'try/programs'],
  ['try/programs/schematic-preview.ppl', 'try/programs'],
  ['try/gerd/synthetic.ppl', 'try/gerd'],
  ['try/gerd/source-preview.ppl', 'try/gerd'],
  ['src/__tests__/programs/gerd-progressive-dysphagia.ppl', `${DOCS}/programs`],
  ['src/__tests__/programs/schematic-demo-finding.ppl', `${DOCS}/programs`],
  ['src/__tests__/programs/a1-uti-synthetic.ppl', `${ARTIFACTS}/A1`],
  ['src/__tests__/programs/c2-gerd-sources-edit.ppl', `${ARTIFACTS}/C2`],
  ['src/__tests__/programs/c2-uti-criteria-swap.ppl', `${ARTIFACTS}/C2`],
  ['src/__tests__/programs/r1-gerd-education-sketch.ppl', `${ARTIFACTS}/R1`],
  ['src/__tests__/programs/r1-uti-education-sketch.ppl', `${ARTIFACTS}/R1`],
  ['src/__tests__/programs/r6-gerd-education-companion.ppl', `${ARTIFACTS}/R6`],
  ['src/__tests__/programs/r6-uti-education-companion.ppl', `${ARTIFACTS}/R6`],
  ['src/__tests__/programs/r9-gerd-education-episode-only.ppl', `${ARTIFACTS}/R9`],
  ['src/__tests__/programs/r9-uti-education-episode-only.ppl', `${ARTIFACTS}/R9`],
  // The UTI draft names its document by the bare file name.
  ['src/__tests__/programs/uti-treatment.ppl', `${DOCS}/corpus`],
];

describe('each converted program quotes its documents exactly', () => {
  it('there are 16', () => expect(CONVERTED).toHaveLength(16));
  it.each(CONVERTED)('%s', (path, citedFrom) => {
    const tree = parseProgram(read(path), path).tree!;
    const reworded: string[] = [];
    for (const citation of tree.statements.filter((s): s is CitationNode => s.kind === 'citation')) {
      const bytes = readFileSync(join(LIB, citedFrom, citation.file!.value));
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(citation.sha256!.value);
      const lines = bytes.toString('utf8').split('\n');
      expect(citation.quotes.length).toBeGreaterThan(0);
      for (const q of citation.quotes) expect(q.text.value).toBe(lines[q.line.value - 1]);
      const quoted = citation.quotes.map((q) => q.text.value).join(' ');
      for (const finding of tree.statements.filter((s): s is FindingNode => s.kind === 'finding' && s.cites.some((c) => c.value === citation.name.value))) {
        for (const field of [finding.label, finding.heading]) if (field !== null && !quoted.includes(field.value)) reworded.push(finding.name.value);
      }
    }
    // A finding takes its label and heading from the lines it cites. The UTI draft's 13 findings have the author's own words.
    expect(reworded).toHaveLength(basename(path) === 'uti-treatment.ppl' ? 13 : 0);
  });
});
