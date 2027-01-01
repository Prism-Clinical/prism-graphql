import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compiledKind } from '../../compile/registry';
import { evaluateProgram, STRING_REFS } from '../../execute/execute';
import {
  compileText,
  compileTextPreview,
  experimentalCompile,
  experimentalCompilePreview,
  experimentalExecuteFromRawRecords,
  experimentalQueryNeed,
  experimentalValidateAssessmentResponse,
  type JsonValue,
  type PplDiagnostic,
} from '../../index';
import { parseProgram } from '../../text/parse';
import { fact, HEADER, recommendation, VALUE_SET } from './support';

const LIB = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
/** Positions differ between text and JSON: a text position is `file:line:column`, a JSON one is a pointer. */
const withoutLocations = (value: unknown) => JSON.parse(JSON.stringify(value, (key, v) => (key === 'location' || key === 'locations' || key === 'source' ? undefined : v)));
const show = (d: PplDiagnostic) => `${d.code} ${d.span.start.line}:${d.span.start.column} [${d.rule}] ${d.message}`;
const codes = (r: { diagnostics: readonly PplDiagnostic[] }) => r.diagnostics.map((d) => d.code);
const random = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const shuffled = <T>(list: readonly T[], next: () => number): T[] => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};
/** The header of a program, and each statement as its own piece of text, cut where the parser says it starts. */
function pieces(source: string): { header: string; statements: string[] } {
  const { tree } = parseProgram(source, 'x.ppl');
  const lines = source.split('\n');
  const starts = tree!.statements.map((s) => s.span.start.line - 1);
  return { header: lines.slice(0, starts[0]).join('\n'), statements: starts.map((start, i) => lines.slice(start, starts[i + 1] ?? lines.length).join('\n')) };
}
const engineInput = (s: any) => ({
  subject: s.context.subject,
  revisions: s.records,
  retractions: s.retractions,
  contextEncounter: s.context.encounter,
  contextEpisode: s.context.episode,
  snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems },
});
const SCENARIOS = readdirSync(join(LIB, 'try/scenarios')).filter((f) => f.endsWith('.json')).sort();
const scenario = (file: string) => JSON.parse(read(`try/scenarios/${file}`));

describe('P2.8 the schematic program runs end to end from text', () => {
  const text = compileText(read('src/__tests__/programs/schematic.ppl'), 'schematic.ppl');
  const json = experimentalCompile(JSON.parse(read('try/programs/schematic.ppl.json')) as JsonValue);
  if (text.outcome !== 'Compiled') throw new Error(text.diagnostics.map(show).join('\n'));
  if (json.outcome !== 'Compiled') throw new Error('the JSON program must compile');

  it('compiles with nothing to report, to a package the engine knows as its own', () => {
    expect(text.diagnostics).toEqual([]);
    expect(compiledKind(text.package)).toBe('CompiledPackage');
    expect(Object.isFrozen(text.package) && Object.isFrozen(text.package.declarations[0])).toBe(true);
  });
  it('the package equals the JSON compiler\'s, ignoring positions: same order, same dependencies', () => {
    expect(withoutLocations(text.package)).toEqual(withoutLocations(json.package));
    expect(text.package.declarations.map((d) => d.id)).toEqual(json.package.declarations.map((d) => d.id));
    expect(text.package.dependencyEdges.map((e) => `${e.reader} reads ${e.read}`)).toEqual(['f.demo reads applicability', 'f.demo reads p.demo', 'p.demo reads q.demo']);
    expect(text.package.dependencyEdges.map((e) => e.locations.length)).toEqual([1, 1, 1]);
  });
  it('there are four scenarios', () => expect(SCENARIOS).toEqual(['conflicting.json', 'established.json', 'missing.json', 'refuted.json']));
  it.each(SCENARIOS)('%s: records in, the same result out as from the JSON program', (file) => {
    const input = engineInput(scenario(file)) as never;
    const fromText = experimentalExecuteFromRawRecords(text.package, input);
    expect(withoutLocations(fromText)).toEqual(withoutLocations(experimentalExecuteFromRawRecords(json.package, input)));
    expect(JSON.stringify(fromText)).toContain('f.demo');
  });
  it('the four scenarios give four different results, so the comparison is not empty', () => {
    const results = SCENARIOS.map((file) => JSON.stringify(withoutLocations(experimentalExecuteFromRawRecords(text.package, engineInput(scenario(file)) as never))));
    expect(new Set(results).size).toBe(4);
  });

  it('T7: two overrides of one recommendation and three value sets, written in any order, give one package, character for character (R-DL-4)', () => {
    const valueSet = (n: number) => `valueset "VS${n}": 'vs/${n}' version '1'\nexpansion "VS${n}" covers "CS" codes { 'c${n}' from "CS" }\n`;
    const flat = (name: string, when: string, overrides?: string) => recommendation(name, { indicated: `indicated when ${when}`, ...(overrides ? { overrides: `overrides "${overrides}"` } : {}) });
    const statements = [valueSet(1), valueSet(2), valueSet(3), fact('A'), fact('B'), flat('X', 'true'), flat('Y', '"A holds"', 'X'), flat('Z', '"B holds"', 'X')];
    const head = `${HEADER}${VALUE_SET}applicability "In scope": true\n`;
    const text = (pkg: unknown) => JSON.stringify(withoutLocations(pkg));
    const first = compileText(`${head}${statements.join('')}`, 'x.ppl');
    expect(first.diagnostics).toEqual([]);
    const next = random(11);
    const seen = new Set<string>();
    for (let i = 0; i < 60; i += 1) {
      const mixed = compileText(`${head}${shuffled(statements, next).join('')}`, 'x.ppl');
      expect(mixed.outcome).toBe('Compiled');
      seen.add(text(mixed.outcome === 'Compiled' && mixed.package));
    }
    expect([...seen]).toEqual([text(first.outcome === 'Compiled' && first.package)]);
  });
  it('T7: 300 shuffles of the statements and of the records give identical packages and outputs (R-DL-4)', () => {
    const source = read('src/__tests__/programs/schematic.ppl');
    const { header, statements } = pieces(source);
    expect(statements.length).toBeGreaterThanOrEqual(6);
    const next = random(11);
    const expected = SCENARIOS.map((file) => withoutLocations(experimentalExecuteFromRawRecords(text.package, engineInput(scenario(file)) as never)));
    const texts = new Set<string>();
    for (let i = 0; i < 300; i += 1) {
      const mixed = `${header}\n${shuffled(statements, next).join('\n')}\n`;
      texts.add(mixed);
      const compiled = compileText(mixed, 'schematic.ppl');
      if (compiled.outcome !== 'Compiled') throw new Error(compiled.diagnostics.map(show).join('\n'));
      expect(withoutLocations(compiled.package)).toEqual(withoutLocations(text.package));
      SCENARIOS.forEach((file, n) => {
        const s = scenario(file);
        const input = engineInput({ ...s, records: shuffled(s.records, next), retractions: shuffled(s.retractions, next) }) as never;
        expect(withoutLocations(experimentalExecuteFromRawRecords(compiled.package, input))).toEqual(expected[n]);
      });
    }
    expect(texts.size).toBeGreaterThan(250);
  });
});

describe('P2.8 preview from text', () => {
  it.each([
    ['gerd-preview.ppl', 'try/gerd/source-preview.ppl.json'],
    ['gerd-synthetic.ppl', 'try/gerd/synthetic.ppl.json'],
    ['r6-gerd-education.ppl', '../../docs/superpowers/records/pathway-language/provider-assessment-loop/artifacts/R6/gerd-education.companion.ppl.json'],
  ])('%s gives the JSON compiler\'s preview package, ignoring positions', (textFile, jsonFile) => {
    const text = compileTextPreview(read(`src/__tests__/programs/${textFile}`), textFile);
    const json = experimentalCompilePreview(JSON.parse(read(jsonFile)) as JsonValue);
    if (text.outcome !== 'PreviewPackage' || json.outcome !== 'PreviewPackage') throw new Error('both must compile as previews');
    expect(withoutLocations(text.package)).toEqual(withoutLocations(json.package));
    expect(compiledKind(text.package)).toBe('PreviewPackage');
  });
  it('the UTI draft compiles as a preview with the JSON compiler\'s markers, undecided items and order', () => {
    const text = compileTextPreview(read('src/__tests__/programs/uti.ppl'), 'uti.ppl');
    const json = experimentalCompilePreview(JSON.parse(read('../../docs/superpowers/records/pathway-language/gap-analysis/uti-treatment/uti.ppl.json')) as JsonValue);
    if (text.outcome !== 'PreviewPackage' || json.outcome !== 'PreviewPackage') throw new Error('both must compile as previews');
    expect(text.package.markers).toEqual(json.package.markers);
    expect(withoutLocations(text.package.holes)).toEqual(withoutLocations(json.package.holes));
    expect(text.package.declarations.map((d) => d.id)).toEqual(json.package.declarations.map((d) => d.id));
    expect(text.package.publication).toBe('Blocked');
  });
});

const body = (rest: string, applicability = 'true') => `${HEADER}${VALUE_SET}applicability "In scope": ${applicability}\n${fact('A')}${rest}`;
const ITEM = `undecided "U": Boolean explains 'Not decided.'\n`;

describe('P2.8 undecided items block normal compilation and only that (R-UND-2)', () => {
  it('a used item: normal compilation reports it and gives no package; preview gives a blocked package', () => {
    const source = body(`${ITEM}define "D": undecided "U"\n`);
    const normal = compileText(source, 'x.ppl');
    expect(normal.outcome).toBe('CompileFailure');
    expect(normal.diagnostics.map(show)).toEqual([`UNDECIDED_ITEM 17:11 [U] "U" is undecided. Its note: 'Not decided.' A program with an undecided item compiles only as a preview and cannot be published.`]);
    expect('package' in normal).toBe(false);
    const preview = compileTextPreview(source, 'x.ppl');
    if (preview.outcome !== 'PreviewPackage') throw new Error('expected a preview');
    expect(preview.diagnostics).toEqual([]);
    expect(preview.package.publication).toBe('Blocked');
    expect(preview.package.markers).toEqual([{ output: 'D', holes: ['U'] }]);
  });
  it('an item nobody uses still blocks normal compilation', () => {
    const source = body(ITEM);
    expect(codes(compileText(source, 'x.ppl'))).toEqual(['UNDECIDED_ITEM']);
    expect(compileText(source, 'x.ppl').outcome).toBe('CompileFailure');
    expect(compileTextPreview(source, 'x.ppl').outcome).toBe('PreviewPackage');
  });
  it('a program with none compiles both ways, and its preview is still not publishable', () => {
    const source = body('');
    expect(compileText(source, 'x.ppl').outcome).toBe('Compiled');
    const preview = compileTextPreview(source, 'x.ppl');
    if (preview.outcome !== 'PreviewPackage') throw new Error('expected a preview');
    expect([preview.package.publication, preview.package.markers, preview.package.holes]).toEqual(['Blocked', [], []]);
  });
  it('an item of the wrong type for its place is refused both ways, with no package', () => {
    const source = body(`undecided "U": Safety explains 'Not decided.'\ndefine "D": undecided "U"\n`);
    for (const result of [compileText(source, 'x.ppl'), compileTextPreview(source, 'x.ppl')]) {
      expect(result.outcome).toBe('CompileFailure');
      expect(codes(result)).toEqual(['TYPE_MISMATCH']);
    }
  });
  it('markers do not depend on the written order: a reader written before what it reads is still marked', () => {
    const source = body(`define "D2": "D" or "A holds"\n${recommendation('R', { indicated: 'indicated when "A holds"' })}define "D": undecided "U"\n${ITEM}`, 'undecided "U"').replace(/^(.*\n.*\n)((?:.*\n)*?)(applicability .*\n)((?:.*\n)*)$/u, '$1$2$4$3');
    expect(source.trimEnd().split('\n').pop()).toBe('applicability "In scope": undecided "U"');
    const preview = compileTextPreview(source, 'x.ppl');
    if (preview.outcome !== 'PreviewPackage') throw new Error(preview.diagnostics.map(show).join('\n'));
    expect(Object.fromEntries(preview.package.markers.map((m) => [m.output, m.holes]))).toEqual({
      D: ['U'],
      D2: ['U'],
      'In scope': ['U'],
      'R.indication': ['U'],
      'R.baseEligibility': ['U'],
      'R.disposition': ['U'],
    });
    // The engine works the markers out again and throws if they differ.
    evaluateProgram(preview.package, new Map([['Fact A', { status: 'Unresolved', causes: ['Missing'], candidateEvidenceIds: [] }]]) as never, STRING_REFS, 'supplied');
  });
  it('a preview from text never gives a need or takes an answer (R-UND-3)', () => {
    const preview = compileTextPreview(body(''), 'x.ppl');
    if (preview.outcome !== 'PreviewPackage') throw new Error('expected a preview');
    const input = { subject: 's', revisions: [], retractions: [], contextEncounter: 'e', contextEpisode: 'ep', snapshot: 'snap' };
    expect(() => experimentalQueryNeed({ package: preview.package, query: 'Fact A', ...input } as never)).toThrow(/preview packages are rejected/);
    let message = '';
    try {
      experimentalValidateAssessmentResponse({ package: preview.package } as never);
    } catch (e) {
      message = (e as Error).message;
    }
    // Whatever it checks first, it must not accept the preview.
    expect(message).not.toBe('');
  });
});

describe('P2.8 dependencies and loops (R-DL-2, R-DL-3)', () => {
  it('"A" reads "B" reads "C" reads "A": one error that lists all three names', () => {
    const result = compileText(body(`define "C": "A"\ndefine "A": "B"\ndefine "B": "C" and "A holds"\n`), 'x.ppl');
    expect(result.outcome).toBe('CompileFailure');
    expect(result.diagnostics.map(show)).toEqual([
      `CYCLIC_EXECUTION_DEPENDENCY 18:8 [A] These read each other in a loop: "A", which reads "B", which reads "C", which reads "A" again. None could ever be worked out. Break the loop at one of them.`,
    ]);
  });
  it('a condition that reads itself', () => {
    expect(compileText(body(`define "S": "S" or "A holds"\n`), 'x.ppl').diagnostics.map(show)).toEqual([
      `CYCLIC_EXECUTION_DEPENDENCY 17:8 [S] "S" reads itself, so it could never be worked out. A condition may not depend on its own result.`,
    ]);
  });
  it('a loop through "not" is a loop', () => {
    expect(compileText(body(`define "S": not "S"\n`), 'x.ppl').diagnostics.map((d) => `${d.code} [${d.rule}]`)).toEqual(['CYCLIC_EXECUTION_DEPENDENCY [S]']);
    expect(compileText(body(`define "P": not "Q"\ndefine "Q": "P"\n`), 'x.ppl').diagnostics.map((d) => `${d.code} [${d.rule}]`)).toEqual(['CYCLIC_EXECUTION_DEPENDENCY [P]']);
  });
  it('two separate loops are two errors; a loop through the applicability is one too; preview refuses them as well', () => {
    const source = body(`define "P": "Q"\ndefine "Q": "P"\ndefine "X": "In scope"\n`, '"X"');
    for (const result of [compileText(source, 'x.ppl'), compileTextPreview(source, 'x.ppl')]) {
      expect(result.outcome).toBe('CompileFailure');
      expect(result.diagnostics.map((d) => `${d.code} [${d.rule}]`)).toEqual(['CYCLIC_EXECUTION_DEPENDENCY [In scope]', 'CYCLIC_EXECUTION_DEPENDENCY [P]']);
    }
  });
  it('a long chain that is not a loop compiles, each declaration after what it reads, ties by name', () => {
    const result = compileText(body(`finding "F": "D3" label 'L'\ndefine "D3": "D2"\ndefine "D1": "A holds"\ndefine "D2": "D1" and "B1"\ndefine "B1": "In scope"\n`), 'x.ppl');
    if (result.outcome !== 'Compiled') throw new Error(result.diagnostics.map(show).join('\n'));
    expect(result.package.declarations.map((d) => d.id)).toEqual(['Fact A', 'In scope', 'A holds', 'B1', 'D1', 'D2', 'D3', 'F']);
  });
  // "Z" comes after its reader by name, so only the recorded dependency can put it first.
  it('what is under "not" is read, and comes first', () => {
    const result = compileText(body(`define "D": not "Z"\ndefine "Z": "A holds"\n`), 'x.ppl');
    if (result.outcome !== 'Compiled') throw new Error(result.diagnostics.map(show).join('\n'));
    expect(result.package.declarations.map((d) => d.id)).toEqual(['Fact A', 'In scope', 'A holds', 'Z', 'D']);
    expect(result.package.dependencyEdges.map((e) => `${e.reader} reads ${e.read}`)).toContain('D reads Z');
  });
  it('a recommendation reads its exclusions, and comes after them', () => {
    const result = compileText(body(`${recommendation('R', { indicated: 'indicated when "A holds"', excluded: 'excluded when "Z"' })}define "Z": "A holds"\n`), 'x.ppl');
    if (result.outcome !== 'Compiled') throw new Error(result.diagnostics.map(show).join('\n'));
    expect(result.package.declarations.map((d) => d.id)).toEqual(['Fact A', 'In scope', 'A holds', 'Z', 'R']);
    expect(result.package.dependencyEdges.map((e) => `${e.reader} reads ${e.read}`)).toContain('R reads Z');
  });
  it('a recommendation reads the applicability without the author writing so, and routes are sorted with the rest', () => {
    const result = compileText(body(`root "Rt" when "A holds" { recommend "R" }\n${recommendation('R')}`), 'x.ppl');
    if (result.outcome !== 'Compiled') throw new Error(result.diagnostics.map(show).join('\n'));
    expect(result.package.declarations.map((d) => d.id)).toEqual(['Fact A', 'In scope', 'A holds', 'Rt', 'R']);
    expect(result.package.dependencyEdges.map((e) => `${e.reader} reads ${e.read}`)).toEqual(['A holds reads Fact A', 'R reads In scope', 'R reads Rt', 'Rt reads A holds', 'Rt reads In scope']);
  });
});

describe('P2.8 one run reports every independent error', () => {
  it('a wrong name, a clause with no effect yet, a loop, an override loop and an unreached recommendation, in the order they are written', () => {
    const result = compileText(
      body(
        `define "Bad": "Nope"\n` +
          `define "L1": "L2"\ndefine "L2": "L1"\n` +
          `${recommendation('R1', { indicated: 'indicated when "A holds"', review: 'review clinician with patient' })}` +
          `${recommendation('R2', { indicated: 'indicated when "A holds"', overrides: 'overrides "R2"' })}` +
          `${recommendation('R3')}`,
      ),
      'x.ppl',
    );
    expect(result.outcome).toBe('CompileFailure');
    expect(result.diagnostics.map((d) => `${d.code} ${d.span.start.line} [${d.rule}]`)).toEqual([
      'UNDEFINED_REFERENCE 17 [Bad]',
      'CYCLIC_EXECUTION_DEPENDENCY 18 [L1]',
      'NOT_AVAILABLE_YET 20 [R1]',
      'OVERRIDE_LOOP 21 [R2]',
      'RECOMMENDATION_NOT_REACHED 22 [R3]',
    ]);
  });
  it('a file that does not parse reports its syntax errors and stops there', () => {
    const result = compileText(body(`define "Bad": "Nope"\ndefine "Broken": and\n`), 'x.ppl');
    expect(result.outcome).toBe('CompileFailure');
    expect([...new Set(codes(result))]).toEqual(['SYNTAX_ERROR']);
  });
  it('a warning alone does not stop compilation, and is returned with the package', () => {
    const result = compileText(body(`${recommendation('R1', { indicated: 'indicated when "A holds"' })}${recommendation('R2', { indicated: 'indicated when "A holds"', action: "action education 'r1  TEXT'" })}`), 'x.ppl');
    expect(result.outcome).toBe('Compiled');
    expect(result.diagnostics.map((d) => `${d.code} ${d.severity}`)).toEqual(['SIMILAR_ACTION warning']);
  });
  it('a program with no applicability, or two, has no package', () => {
    expect(codes(compileText(`${HEADER}${VALUE_SET}${fact('A')}`, 'x.ppl'))).toEqual(['MISSING_CLAUSE']);
    expect(codes(compileText(body('applicability "Again": true\n'), 'x.ppl'))).toEqual(['REPEATED_CLAUSE']);
  });
  it('"not" and "or" take conditions: evidence named bare is refused, so the engine never meets it there', () => {
    expect(codes(compileText(body(`define "D": not "Fact A"\ndefine "D2": "Fact A" or "A holds"\n`), 'x.ppl'))).toEqual(['TYPE_MISMATCH', 'TYPE_MISMATCH']);
  });
});

describe('P2.8 the author does not write an approval state (R-LANG-3)', () => {
  it.each([`library X version '1' state 'Approved'\n`, `library X version '1'\nstate 'Approved'\n`])("writing state 'Approved' is a syntax error: %j", (library) => {
    const result = compileText(`ppl 2\n${library}applicability "In scope": true\n`, 'x.ppl');
    expect(result.outcome).toBe('CompileFailure');
    expect(codes(result)).toContain('SYNTAX_ERROR');
  });
  it('the same program without it compiles, and its package says nothing of approval', () => {
    const result = compileText(`ppl 2\nlibrary X version '1'\napplicability "In scope": true\n`, 'x.ppl');
    if (result.outcome !== 'Compiled') throw new Error('expected a package');
    expect(result.package.packageId).toBe('X');
    expect(JSON.stringify(result.package)).not.toMatch(/state|Approved|Draft/u);
  });
});
