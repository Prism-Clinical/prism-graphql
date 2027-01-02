import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileText, compileTextPreview, experimentalQueryNeedFromRecords, publicationBlockers, type PplDiagnostic, type SourceFile } from '../../index';
import { parseCases } from '../../case/parse';
import { patientInput, runPatient } from '../../case/run';
import { contractDigest, contractDigestProjection } from '../../identity';
import { analyzeProgram } from '../../text/analyze';
import { MAX_PLAN_BYTES, MAX_PLAN_FILES, readPlan } from '../../text/files';
import { parseProgram } from '../../text/parse';
import type { Span } from '../../text/span';
import { fact, recommendation, VALUE_SET } from './support';

/** EXPERIMENTAL, NONCLINICAL. One care plan in several files (P6.27; FILES R-FILE-3 to R-FILE-8). */

const LIB = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
/** Without positions: where a thing is written. A trace has its own under `source`. */
const withoutPositions = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(withoutPositions);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([key, v]) => key !== 'location' && key !== 'locations' && !(key === 'source' && /\.ppl:\d+:\d+/.test(String(v)))).map(([key, v]) => [key, withoutPositions(v)]));
};

// ---- Splitting a program that is in one file.

const DEFINES = ['codesystem', 'valueset', 'expansion', 'citation', 'period'];
type Files = { readonly main: string; readonly files: readonly SourceFile[] };
/** `program` with its statements dealt out to the main file and to `parts` parts. `to` says where each one goes; 0 is the main file. */
function split(program: string, parts: number, to: (statement: number) => number): Files {
  const { tree, diagnostics } = parseProgram(program, 'whole.ppl');
  expect(diagnostics).toEqual([]);
  const lines = program.split('\n');
  const textOf = ({ start, end }: Span): string => {
    const taken = lines.slice(start.line - 1, end.line);
    taken[taken.length - 1] = [...taken.at(-1)!].slice(0, end.column - 1).join('');
    taken[0] = [...taken[0]!].slice(start.column - 1).join('');
    return taken.join('\n');
  };
  const definitions = tree!.statements.filter((s) => DEFINES.includes(s.kind)).map((s) => textOf(s.span));
  const statements = [
    ...(definitions.length === 0 ? [] : [`definitions {\n${definitions.join('\n')}\n}`]),
    ...tree!.statements.filter((s) => !DEFINES.includes(s.kind)).map((s) => textOf(s.span)),
  ];
  const held = Array.from({ length: parts + 1 }, (_, file) => statements.filter((_s, i) => to(i) === file).join('\n'));
  const names = Array.from({ length: parts }, (_, i) => `"Part ${i + 1}"`);
  const library = textOf(tree!.library.span);
  const name = /^library\s+(\S+)/.exec(library)![1]!;
  return {
    main: `ppl 2\n${library}\nparts ${names.join(', ')}\n${held[0]}\n`,
    files: held.slice(1).map((text, i) => ({ name: `${i + 1}.ppl`, text: `ppl 2\npart ${names[i]} of ${name}\n${text}\n` })),
  };
}

describe('a split plan is the plan in one file (R-FILE-3)', () => {
  const PROGRAMS = ['src/__tests__/programs', 'src/__tests__/programs/examples', 'try/programs', 'try/gerd'].flatMap((folder) =>
    readdirSync(join(LIB, folder)).filter((file) => file.endsWith('.ppl')).map((file) => `${folder}/${file}`),
  );
  /** Every way of splitting that is tried: in turn, all in one part, backwards, and one statement to a file. */
  const WAYS: Record<string, (program: string, count: number) => Files> = {
    'in turn over three files': (program) => split(program, 2, (i) => i % 3),
    'everything in one part': (program) => split(program, 1, () => 1),
    'backwards over five parts': (program) => split(program, 5, (i) => 5 - (i % 5)),
    'one statement in each file': (program, count) => split(program, Math.min(count, MAX_PLAN_FILES - 1), (i) => 1 + (i % Math.min(count, MAX_PLAN_FILES - 1))),
  };
  const both = (program: string, options: Parameters<typeof compileText>[2]) => [compileText(program, 'main.ppl', options), compileTextPreview(program, 'main.ppl', options)] as const;
  /** Everything a result says, without where it says it. Diagnostics are compared as a set: another split lists them in another order. */
  const meaning = (result: ReturnType<typeof both>[number]) => ({
    outcome: result.outcome,
    // A way of splitting may leave a part with nothing in it, which has a warning of its own.
    diagnostics: result.diagnostics.filter((d) => d.code !== 'PART_EMPTY').map((d) => `${d.code} ${d.severity} [${d.rule}]`).sort(),
    package: 'package' in result ? withoutPositions(result.package) : null,
    digests:
      'package' in result
        ? result.package.declarations.flatMap((d) =>
            d.kind === 'EvidenceQuery' && d.contract.kind === 'explicit-assertion-v0' ? [contractDigest(contractDigestProjection(result.package, { ...d, contract: d.contract })).sha256] : [],
          )
        : null,
  });

  it.each(PROGRAMS)('%s compiles to the same package and digests', (path) => {
    const program = read(path);
    const whole = both(program, undefined).map(meaning);
    const count = parseProgram(program, path).tree!.statements.length;
    for (const way of Object.values(WAYS)) {
      const { main, files } = way(program, count);
      expect(both(main, { files }).map(meaning)).toEqual(whole);
    }
  });

  const RUNS: readonly [string, readonly string[]][] = [
    ['try/programs/schematic.ppl', ['conflicting', 'established', 'missing', 'refuted'].map((name) => `try/scenarios/${name}.pplcase`)],
    ['try/programs/schematic-preview.ppl', ['try/scenarios/preview-refuted.pplcase']],
    ['try/gerd/synthetic.ppl', readdirSync(join(LIB, 'try/gerd/scenarios')).filter((file) => file.endsWith('.pplcase') && !file.startsWith('preview')).map((file) => `try/gerd/scenarios/${file}`)],
    ['try/gerd/source-preview.ppl', ['try/gerd/scenarios/preview-affirmed.pplcase']],
    ['src/__tests__/programs/uti.ppl', ['src/__tests__/programs/uti.pplcase']],
  ];
  it.each(RUNS)('%s gives every patient the same results and questions', (path, caseFiles) => {
    const program = read(path);
    const cases = caseFiles.flatMap((file) => parseCases(read(file), file).tree!.cases);
    expect(cases.length).toBeGreaterThan(0);
    const compiled = (text: string, options?: Parameters<typeof compileText>[2]) => {
      const result = compileText(text, 'main.ppl', options);
      const made = result.outcome === 'Compiled' ? result : compileTextPreview(text, 'main.ppl', options);
      if (made.outcome === 'CompileFailure') throw new Error(made.diagnostics.map((d) => d.message).join('\n'));
      return made.package;
    };
    const given = (pkg: ReturnType<typeof compiled>) =>
      cases.map((patient) => ({
        results: withoutPositions(runPatient(patient, pkg)),
        questions:
          pkg.kind === 'CompiledPackage'
            ? pkg.declarations.filter((d) => d.kind === 'EvidenceQuery').map((d) => withoutPositions(experimentalQueryNeedFromRecords({ ...patientInput(patient)!, package: pkg, query: d.id })))
            : null,
      }));
    const whole = given(compiled(program));
    for (const way of Object.values(WAYS)) {
      const { main, files } = way(program, parseProgram(program, path).tree!.statements.length);
      expect(given(compiled(main, { files }))).toEqual(whole);
    }
  });
});

// ---- Small plans, for the errors.

const main = (parts: string, rest = '') => `ppl 2\nlibrary X version '1'\n${parts === '' ? '' : `parts ${parts}\n`}${rest}`;
const part = (name: string, rest: string) => `ppl 2\npart "${name}" of X\n${rest}`;
const file = (name: string, text: string): SourceFile => ({ name, text });
const SCOPE = 'applicability "In scope": true\n';
const show = (diagnostics: readonly PplDiagnostic[]) =>
  diagnostics.map((d) => `${d.code} ${d.span.file}:${d.span.start.line}:${d.span.start.column}${d.related ? ` (first ${d.related.file}:${d.related.start.line}:${d.related.start.column})` : ''} [${d.rule}] ${d.message}`);
const compile = (text: string, ...files: SourceFile[]) => compileText(text, 'main.ppl', { files });
const errors = (text: string, ...files: SourceFile[]) => {
  const result = compile(text, ...files);
  expect(result.outcome).toBe('CompileFailure');
  return show(result.diagnostics.filter((d) => d.severity === 'error'));
};
const codes = (text: string, ...files: SourceFile[]) => errors(text, ...files).map((e) => e.split(' ').slice(0, 2).join(' '));

/** A plan whose recommendation is in one part and its only exclusion, with the evidence for it, in another. */
const FACTS = part('Facts', `${VALUE_SET}${fact('A')}${fact('Stop')}`);
const DRUGS = part('Drugs', recommendation('R', { indicated: 'indicated when "A holds"', excluded: 'excluded when "Stop holds"' }));
const MAIN = main('"Facts", "Drugs"', SCOPE);

describe('the files of a plan (R-FILE-5, R-FILE-6)', () => {
  it('a recommendation and its exclusion may be in two files, supplied in any order', () => {
    const results = [[file('f', FACTS), file('d', DRUGS)], [file('d', DRUGS), file('f', FACTS)]].map((files) => compile(MAIN, ...files));
    expect(results[0]).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
    expect(results[1]).toEqual(results[0]);
    expect(results[0]).toMatchObject({ package: { declarations: expect.arrayContaining([expect.objectContaining({ id: 'R', exclusions: expect.objectContaining({ elements: [expect.objectContaining({ target: 'Stop holds' })] }) })]) } });
  });

  it('a listed part that is not supplied is an error at its name', () => {
    const message = 'Nothing can be said of the plan without it, because it may hold an exclusion. Supply its file as well.';
    expect(errors(MAIN, file('d', DRUGS))).toEqual([`PART_NOT_SUPPLIED main.ppl:3:7 [null] The part "Facts" was not supplied. ${message}`]);
    expect(codes(MAIN)).toEqual(['PART_NOT_SUPPLIED main.ppl:3:7', 'PART_NOT_SUPPLIED main.ppl:3:16']);
    expect(compileTextPreview(MAIN, 'main.ppl').outcome).toBe('CompileFailure');
  });

  it('a part that holds the only exclusion and is left out of parts is refused, and the plan would compile without it', () => {
    const open = part('Drugs', `${VALUE_SET}${fact('A')}${recommendation('R', { indicated: 'indicated when "A holds"', excluded: 'excluded when none' })}`);
    const stop = part('Exclusion', recommendation('S', { indicated: 'indicated when "A holds"' }).trimEnd() + ' overrides "R"\n');
    expect(compile(main('"Drugs"', SCOPE), file('d', open)).outcome).toBe('Compiled');
    expect(errors(main('"Drugs"', SCOPE), file('d', open), file('e', stop))).toEqual([
      `PART_NOT_LISTED e:2:6 (first main.ppl:3:1) [null] "Exclusion" is a part of this plan, and 'main.ppl' does not list it. Add it there, after 'parts', or do not supply this file.`,
    ]);
    // Also in a plan that has no parts at all.
    expect(codes(main('', SCOPE), file('e', stop))).toEqual(['PART_NOT_LISTED e:2:6']);
  });

  it('one part with two texts is an error, and the same text twice counts once', () => {
    expect(errors(MAIN, file('d', DRUGS), file('f1', FACTS), file('f2', `${FACTS} `))).toEqual([
      `FILE_CONFLICT f2:2:6 (first f1:2:6) [null] The part "Facts" is supplied twice, and the other text, 'f1', is not the same. Supply the one that belongs to the plan.`,
    ]);
    expect(compile(MAIN, file('d', DRUGS), file('f1', FACTS), file('f2', FACTS))).toEqual(compile(MAIN, file('d', DRUGS), file('f1', FACTS)));
    // Supplied the other way round, each says the same.
    for (const second of [FACTS, `${FACTS} `]) {
      const files = [file('f2', second), file('d', DRUGS), file('f1', FACTS)];
      expect(compile(MAIN, ...files)).toEqual(compile(MAIN, ...files.reverse()));
    }
  });

  it('two files of a plan need two names', () => {
    const message = "so no message could say which one it is about. Give each a name of its own.";
    expect(errors(MAIN, file('p', DRUGS), file('p', FACTS))).toEqual([`FILE_CONFLICT p:1:1 [null] Two files of this plan are both supplied as 'p', ${message}`]);
    expect(codes(MAIN, file('main.ppl', DRUGS), file('p', FACTS))).toEqual(['FILE_CONFLICT main.ppl:1:1']);
  });

  it('a file is known by its first lines, never by its name, and what is not of this plan is ignored', () => {
    const other = `// A comment first.\nppl 2 part\n "Extra" of Y\ndefine "D": true this is not PPL`;
    const files = [file('Drugs', FACTS), file('Facts', DRUGS), file('other', other), file('plan', "ppl 2 library Y version '1' nor is this"), file('this plan', MAIN)];
    const result = compile(MAIN, ...files);
    expect(result.outcome).toBe('Compiled');
    // A part of another plan is named, because its library may be a spelling mistake, and it blocks publication.
    expect(show(result.diagnostics)).toEqual([`FILE_NOT_USED other:3:13 [null] "Extra" is a part of Y, and this plan is X, so nothing in it was used. If it belongs to this plan, correct the name after 'of'. If not, do not supply it.`]);
    expect(publicationBlockers(result)).toEqual(result.diagnostics);
    // So is a second file that begins as the main file does. The main file itself is not.
    expect(show(compile(MAIN, file('d', DRUGS), file('f', FACTS), file('x', `${MAIN} `)).diagnostics)).toEqual([expect.stringMatching(/^FILE_NOT_USED x:2:9 \[null\] This is another file of the library X/)]);
    // A dotted or quoted library name, and a name with an escape, are compared as they are read.
    const dotted = main('"F\\u0061cts"', SCOPE).replace('library X', 'library Prism."X"');
    expect(compile(dotted, file('f', '\uFEFF' + part('Facts', 'define "D": true\n').replace('of X', 'of "Prism".X'))).outcome).toBe('Compiled');
  });

  it('a part whose library cannot be read as it is written is reported, and never taken for a part of another plan', () => {
    // Each would otherwise be read as a part of some other library, and its exclusion would be lost without a word.
    const stop = recommendation('S', { indicated: 'indicated when "A holds"' }).trimEnd() + ' overrides "R"\n';
    const names: [string, string][] = [['UTI', 'U\u200BTI'], ['UTI', '"U\u200BTI"'], ['"Santé"', 'Santé'], ['"UTI-X"', 'UTI-X'], ['"UTI X"', 'UTI X'], ['UTI', 'UTI version']];
    for (const [library, of] of names) {
      const text = main('', SCOPE).replace('library X', `library ${library}`);
      for (const body of [stop, `${stop}// \u200B\n`]) {
        const found = errors(text, file('s', `ppl 2\npart "Stop" of ${of}\n${body}`));
        expect(found.length).toBeGreaterThan(0);
        for (const each of found) expect(each).toMatch(/^\S+ s:/);
      }
    }
  });

  it('a part that is listed twice is read once', () => {
    expect(errors(main('"Facts", "Facts"', SCOPE), file('f', FACTS))).toEqual([`SYNTAX_ERROR main.ppl:3:16 (first main.ppl:3:7) [null] "Facts" is listed twice in 'parts'.`]);
  });

  it("refuses a part's own documents as a programming error", () => {
    expect(() => compile(MAIN, { ...file('f', FACTS), documents: new Map() }, file('d', DRUGS))).toThrow(`"f" is a part of a plan, and a part has no documents of its own.`);
  });

  it('a part is no main file', () => {
    expect(codes(FACTS, file('d', DRUGS))).toEqual(['MISSING_CLAUSE main.ppl:2:1']);
  });

  it('has at most 64 files and 1,048,576 bytes', () => {
    const names = Array.from({ length: MAX_PLAN_FILES }, (_, i) => `P${i}`);
    const parts = names.map((name) => file(name, part(name, `define "${name}": true\n`)));
    const listed = (count: number) => main(names.slice(0, count).map((name) => `"${name}"`).join(', '), SCOPE);
    expect(compile(listed(63), ...parts.slice(0, 63)).outcome).toBe('Compiled');
    expect(errors(listed(64), ...parts)).toEqual([expect.stringMatching(/^SOURCE_TOO_LARGE main\.ppl:1:1 \[null\] This plan has 65 files with \d+ bytes in all\. The limits are 64 files and 1048576 bytes\.$/)]);
    // Eight parts that are each within their own limit. One byte decides.
    const text = (i: number, size: number) => part(`P${i}`, `define "P${i}": true\n`).padEnd(size);
    const head = listed(9);
    const sized = (total: number) => Array.from({ length: 9 }, (_, i) => file(`P${i}`, text(i, i < 8 ? 120_000 : total - 8 * 120_000 - head.length)));
    expect(compile(head, ...sized(MAX_PLAN_BYTES)).outcome).toBe('Compiled');
    expect(codes(head, ...sized(MAX_PLAN_BYTES + 1))).toEqual(['SOURCE_TOO_LARGE main.ppl:1:1']);
    // The limit of one file holds for a part as well.
    expect(codes(main('"P0"', SCOPE), file('p', text(0, 131_073)))).toEqual(['SOURCE_TOO_LARGE p:1:1']);
  });
});

describe('messages (R-FILE-7)', () => {
  it('syntax errors of every file come in one run, in the order main file, parts as listed, other files', () => {
    const bad = 'define "D": and\n';
    const files = [file('1', part('A', bad)), file('2', part('B', `\n\n${bad}`)), file('0', 'ppl 2\npart of X\n')];
    expect(codes(main('"B", "A"', SCOPE), ...files)).toEqual(['SYNTAX_ERROR 2:5:13', 'SYNTAX_ERROR 1:3:13', 'SYNTAX_ERROR 0:2:6']);
    // With an error in the main file its list is not known, so its parts come by file name.
    expect(codes(main('"B", "A"', bad), ...files)).toEqual(['SYNTAX_ERROR main.ppl:4:13', 'SYNTAX_ERROR 1:3:13', 'SYNTAX_ERROR 2:5:13', 'SYNTAX_ERROR 0:2:6']);
  });

  it('a file whose first lines cannot be read is reported, and the part it may be is not called missing', () => {
    for (const text of ['', 'ppl 3\npart "Facts" of X\n', 'ppl 2\npart "Facts" off X\n', 'ppl 2\npart "F\\u200Bacts" of X\n', 'ppl 2\npart "Facts" of\n', 'ppl 2\n', '/* ppl 2']) {
      const found = errors(MAIN, file('d', DRUGS), file('f', text));
      expect(found.length).toBeGreaterThan(0);
      for (const each of found) expect(each).toMatch(/^\S+ f:/);
    }
  });

  it('when the main file has a syntax error, the parts are still read', () => {
    expect(codes('ppl 2\nlibrary\n', file('f', part('Facts', 'define "D": and\n')), file('d', DRUGS))).toEqual(['SYNTAX_ERROR main.ppl:2:8', 'SYNTAX_ERROR f:3:13']);
  });

  it('a name defined in two parts names both files', () => {
    const one = part('A', 'define "D": true\n');
    expect(errors(main('"A", "B"', SCOPE), file('a', one), file('b', part('B', '\ndefine "D": false\n')))).toEqual([
      `DUPLICATE_NAME b:4:8 (first a:3:8) [D] "D" is already the name of a 'define' on line 3 of 'a'. Each name has one definition, whatever kind of thing it names.`,
    ]);
    // In one file the message is as it was.
    expect(errors(main('"A"', SCOPE), file('a', `${one}define "D": false\n`))).toEqual([expect.stringContaining('on line 3. Each name')]);
  });

  it('so do a second definitions section, applicability and expansion', () => {
    const more = `definitions { codesystem "CS2": 'cs2' }\n`;
    expect(errors(main('"A"', `${SCOPE}${VALUE_SET}`), file('a', part('A', more)))).toEqual([
      `REPEATED_CLAUSE a:3:1 (first main.ppl:5:1) [null] A program has one definitions section, and this is a second. The first is on line 5 of 'main.ppl'. Move what is here into it.`,
    ]);
    expect(errors(main('"A"', SCOPE), file('a', part('A', 'applicability "Mine": true\n')))).toEqual([
      `REPEATED_CLAUSE a:3:15 (first main.ppl:4:15) [Mine] A program has one applicability, and "In scope" on line 4 of 'main.ppl' is already it.`,
    ]);
  });

  it('a loop through three files is one error', () => {
    const files = [file('a', part('A', 'define "A": "B"\n')), file('b', part('B', 'define "B": "C"\n'))];
    expect(errors(main('"A", "B"', `${SCOPE}define "C": "A"\n`), ...files)).toEqual([
      'CYCLIC_EXECUTION_DEPENDENCY a:3:8 [A] These read each other in a loop: "A", which reads "B", which reads "C", which reads "A" again. None could ever be worked out. Break the loop at one of them.',
    ]);
  });

  it('the analysis of P6.12 names the other file of a conflict', () => {
    const facts = file('f', part('Facts', `${VALUE_SET}${fact('A')}`));
    const never = file('d', part('Drugs', recommendation('R', { indicated: 'indicated when "A holds"', excluded: 'excluded when "No"' })));
    const text = main('"Facts", "Drugs"', `applicability "In scope": "No"\ndefine "No": not "A holds" \n`);
    const result = compile(text, facts, never);
    if (result.outcome !== 'Compiled') throw new Error(show(result.diagnostics).join('\n'));
    const [found] = analyzeProgram(readPlan(text, 'main.ppl', [facts, never]).tree!, result.package);
    expect(found).toMatchObject({ code: 'RECOMMENDATION_NEVER_PROPOSED', span: { file: 'd' }, related: { file: 'main.ppl' } });
    expect(found!.message).toContain(`the applicability "In scope" on line 4 of 'main.ppl' is true`);
    expect(found!.message).toMatch(/on line 3 is (true|false)/);
  });
});

describe('what the whole plan must hold', () => {
  const EVIDENCE = fact('A').split('define')[0]!;
  const one = (text: string) => file('a', part('A', text));

  it('a name that no file has', () => {
    expect(errors(main('"A"', SCOPE), one('define "D": "Nowhere"\n'))).toEqual(['UNDEFINED_REFERENCE a:3:13 [D] Nothing is named "Nowhere". A name must match exactly, letter for letter and space for space.']);
  });

  it('a value set with no expansion in any file', () => {
    const noExpansion = VALUE_SET.replace(/expansion.*(?= \})/, '').replace(/\n \}/, ' }');
    expect(errors(main('"A"', `${SCOPE}${noExpansion}`), one(EVIDENCE))).toEqual([expect.stringMatching(/^UNDEFINED_REFERENCE a:7:14 \[Fact A\] The value set "VS" has no expansion/)]);
  });

  it('a plan with no applicability in any file', () => {
    expect(errors(main('"A"'), one('define "D": true\n'))).toEqual([expect.stringMatching(/^MISSING_CLAUSE main\.ppl:2:1 \[null\] This program has no 'applicability'\./)]);
  });

  it('a recommendation with no route in any file, and one with a route in another file', () => {
    const facts = `${SCOPE}${VALUE_SET}${fact('A')}`;
    expect(errors(main('"A"', facts), one(recommendation('R')))).toEqual([expect.stringMatching(/^RECOMMENDATION_NOT_REACHED a:3:\d+ \[R\]/)]);
    expect(compile(main('"A"', `${facts}root "Start" when "A holds" { recommend "R" }\n`), one(recommendation('R'))).outcome).toBe('Compiled');
  });

  it('a citation in a part is checked against the documents of the plan', () => {
    const document = 'one\ntwo\n';
    const cited = (quote: string) =>
      one(`definitions { citation "C" file 'doc' sha256 '${createHash('sha256').update(document).digest('hex')}' lines 1 to 2 quote line 2 '${quote}' }\ndefine "D": true cites "C"\n`);
    const check = (quote: string) => compileText(main('"A"', SCOPE), 'main.ppl', { files: [cited(quote)], documents: new Map([['doc', document]]) });
    expect(check('two')).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
    expect(show(check('three').diagnostics)).toEqual([expect.stringMatching(/^CITATION_QUOTE a:3:\d+ \[C\]/)]);
  });

  it('an undecided item in a part blocks publication and names the part', () => {
    const undecided = (name: string) => `\n\n\nundecided "${name}": Boolean explains 'not decided'\n`;
    const files = [file('1', part('B', undecided('Later'))), file('2', part('A', undecided('First').trimStart()))];
    const text = main('"A", "B"', `${SCOPE}${undecided('Main')}`);
    const expected = ['UNDECIDED_ITEM main.ppl:8:11', 'UNDECIDED_ITEM 2:3:11', 'UNDECIDED_ITEM 1:6:11'];
    expect(codes(text, ...files)).toEqual(expected);
    const preview = compileTextPreview(text, 'main.ppl', { files });
    expect(preview).toMatchObject({ outcome: 'PreviewPackage', fileNames: ['main.ppl', '2', '1'] });
    for (const result of [preview, compile(text, ...files)]) expect(show(publicationBlockers(result)).map((e) => e.split(' ').slice(0, 2).join(' '))).toEqual(expected);
  });

  it('a part reads the short names of the main file, and its other names as one file does', () => {
    const text = (include: string) => main('"A"', `${include}${SCOPE}${VALUE_SET}${EVIDENCE}`);
    // A name of the plan and a word in quotes after the dot is no shared name.
    expect(compile(text(''), one('define "D": "Fact A"."value"\n')).outcome).toBe('Compiled');
    const shared = file('ob', `ppl 2\nlibrary OB version '1'\ndefine "A": true\n`);
    expect(compile(text("include OB version '1'\n"), one('define "D": OB."A"\n'), shared)).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
    expect(codes(text("include OB version '1'\n"), one('define "D": OB."B"\n'), shared)).toEqual(['UNDEFINED_REFERENCE a:3:16']);
    expect(errors(text(''), one('define "D": true cites OB."C"\n'))).toEqual([expect.stringContaining(`No 'include' of the plan gives the short name "OB". Add one at the top of its main file, 'main.ppl':`)]);
  });
});
