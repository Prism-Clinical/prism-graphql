import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkSharedFile, compileText, compileTextPreview, experimentalQueryNeedFromRecords, publicationBlockers, type PplDiagnostic, type SourceFile } from '../../index';
import { parseCases } from '../../case/parse';
import { patientInput, runPatient } from '../../case/run';
import { contractDigest, contractDigestProjection } from '../../identity';
import { NOT_SHAREABLE } from '../../text/shareable';
import type { StatementNode } from '../../text/tree';
import { fact, recommendation, VALUE_SET } from './support';

/** EXPERIMENTAL, NONCLINICAL. Definitions that several care plans share (P6.28; FILES R-FILE-9 to R-FILE-19, R-FILE-25, R-FILE-26). */

const LIB = join(__dirname, '../../..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
const file = (name: string, text: string, documents?: ReadonlyMap<string, string>): SourceFile => ({ name, text, ...(documents ? { documents } : {}) });
const shared = (rest: string, version = '3', library = 'Obstetrics') => `ppl 2\nlibrary ${library} version '${version}'\n${rest}`;
const SCOPE = 'applicability "In scope": true\n';
const INCLUDE = "include Obstetrics version '3' called OB";
/** A plan: `include` is line 3, the applicability line 4, and what follows begins on line 5. */
const plan = (rest: string, includes = INCLUDE) => `ppl 2\nlibrary X version '1'\n${includes}\n${SCOPE}${rest}`;
const show = (diagnostics: readonly PplDiagnostic[]) =>
  diagnostics.map((d) => `${d.code} ${d.span.file}:${d.span.start.line}:${d.span.start.column}${d.related ? ` (first ${d.related.file}:${d.related.start.line}:${d.related.start.column})` : ''} [${d.rule}] ${d.message}`);
const at = (all: readonly string[]) => all.map((e) => e.split(' ').slice(0, 2).join(' '));
const compile = (text: string, ...files: SourceFile[]) => compileText(text, 'main.ppl', { files });
const errors = (text: string, ...files: SourceFile[]) => {
  const result = compile(text, ...files);
  expect(result.outcome).toBe('CompileFailure');
  expect(compileTextPreview(text, 'main.ppl', { files }).outcome).toBe('CompileFailure');
  return show(result.diagnostics.filter((d) => d.severity === 'error'));
};
const made = (text: string, ...files: SourceFile[]) => {
  const result = compile(text, ...files);
  if (result.outcome !== 'Compiled') throw new Error(show(result.diagnostics).join('\n'));
  return result.package;
};
const ids = (pkg: ReturnType<typeof made>) => pkg.declarations.map((d) => d.id).sort();
/** Without positions. */
const meaning = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(meaning);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([key, v]) => key !== 'location' && key !== 'locations' && !(key === 'source' && /:\d+:\d+/.test(String(v)))).map(([key, v]) => [key, meaning(v)]));
};
const digests = (pkg: ReturnType<typeof made>) =>
  Object.fromEntries(pkg.declarations.flatMap((d) => (d.kind === 'EvidenceQuery' ? [[d.id, contractDigest(contractDigestProjection(pkg, d)).sha256]] : [])));

/** `"At term"` from records, as in the example of FILES section 6. */
const OB = shared(`${VALUE_SET}${fact('Term')}define "At term": "Fact Term".value\ndefine "Unused": not "At term"\n`);
const DRUG = recommendation('Nitrofurantoin', { indicated: 'indicated when "In scope"', excluded: 'excluded when OB."At term"' });

describe('the example of FILES section 6', () => {
  it('an exclusion reads a shared definition, and the package holds that and what it reads', () => {
    const result = compile(plan(DRUG), file('ob', OB));
    expect(result).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
    const pkg = made(plan(DRUG), file('ob', OB));
    expect(ids(pkg)).toEqual(['In scope', 'Nitrofurantoin', 'Obstetrics."At term"', 'Obstetrics."Fact Term"']);
    expect(pkg.declarations.find((d) => d.id === 'Nitrofurantoin')).toMatchObject({ exclusions: { elements: [{ form: 'ref', target: 'Obstetrics."At term"' }] } });
    expect(pkg.declarations.find((d) => d.kind === 'EvidenceQuery')).toMatchObject({ contract: { valueSet: 'Obstetrics."vs/x@1"' } });
    expect(Object.entries(pkg.valueSets)).toEqual([['Obstetrics."vs/x@1"', expect.objectContaining({ id: 'Obstetrics."vs/x@1"' })]]);
    expect(JSON.stringify(meaning(pkg))).not.toContain('OB.');
  });

  it('without called, the short name is the last part of the library name, and the full name is used in the package', () => {
    const pkg = made(plan('define "D": Obstetrics."At term"\n', "include Prism.Obstetrics version '3'"), file('ob', OB.replace('library Obstetrics', 'library Prism.Obstetrics')));
    expect(ids(pkg)).toEqual(['D', 'In scope', 'Prism.Obstetrics."At term"', 'Prism.Obstetrics."Fact Term"']);
  });

  it('a name with a quote or a backslash is written in the package as in the text', () => {
    expect(ids(made(plan('define "D": OB."a\\"b\\\\c"\n'), file('ob', shared('define "a\\"b\\\\c": true\n'))))).toContain('Obstetrics."a\\"b\\\\c"');
  });
});

describe('finding the file (R-FILE-9, R-FILE-11, R-FILE-16)', () => {
  const USE = 'define "D": OB."A"\n';
  const A = shared('define "A": true\n');

  it('a file that was not supplied is an error at the include, which lists the versions that were', () => {
    expect(errors(plan(USE))).toEqual([`SHARED_FILE_NOT_SUPPLIED main.ppl:3:1 [null] The shared file Obstetrics version '3' was not supplied. No file of that library was supplied. The version must match exactly.`]);
    const others = ['03', '4'].map((version) => file(version, shared('define "A": true\n', version)));
    expect(errors(plan(USE), ...others)).toEqual([expect.stringContaining(`What was supplied of it: '03', '4'. The version must match exactly.`)]);
    expect(errors(plan(USE), file('x', A.replace(" version '3'", '')))).toEqual([expect.stringContaining('What was supplied of it: one whose version is missing or cannot be read.')]);
    expect(at(errors(plan(USE), file('x', A.replace("'3'", '3'))))).toEqual(['SHARED_FILE_NOT_SUPPLIED main.ppl:3:1']);
  });

  it('two texts of one version are an error, and the same text twice counts once', () => {
    expect(errors(plan(USE), file('a', A), file('b', `${A} `))).toEqual([
      `FILE_CONFLICT b:2:9 (first a:2:9) [null] Obstetrics version '3' is supplied twice, and the other text, 'a', is not the same. A changed shared file needs a new version.`,
    ]);
    expect(compile(plan(USE), file('b', A), file('a', A))).toEqual(compile(plan(USE), file('a', A)));
    // The documents are part of what is supplied. The file name must not decide which are used.
    for (const [x, y] of [[new Map([['s', '1']]), undefined], [new Map([['s', '1']]), new Map([['s', '2']])]]) {
      for (const [a, b] of [[x, y], [y, x]]) expect(at(errors(plan(USE), file('a', A, a), file('b', A, b)))).toEqual(['FILE_CONFLICT b:2:9']);
    }
    expect(compile(plan(USE), file('a', A, new Map([['s', '1']])), file('b', A, new Map([['s', '1']]))).outcome).toBe('Compiled');
  });

  it('a plan cannot include a library of its own name', () => {
    expect(at(errors(plan(USE).replace('library X', 'library Obstetrics'), file('a', A)))).toEqual(['DUPLICATE_NAME main.ppl:3:9']);
  });

  it('a library is included once, and each short name once', () => {
    const four = file('4', shared('define "A": true\n', '4'));
    expect(errors(plan('', `${INCLUDE} include Obstetrics version '4' called O4`), file('3', A), four)).toEqual([
      'REPEATED_CLAUSE main.ppl:3:42 (first main.ppl:3:1) [null] Obstetrics is already included on line 3. A plan uses one version of a shared file.',
    ]);
    const other = file('k', shared('define "A": true\n', '1', 'Kidney'));
    expect(at(errors(plan('', `${INCLUDE} include Kidney version '1' called OB`), file('3', A), other))).toEqual(['DUPLICATE_NAME main.ppl:3:76']);
  });

  it('a whole folder may be supplied: a library that is not included is not read', () => {
    const files = [file('3', A), file('k', "ppl 2 library Kidney version '1' this is not PPL"), file('l', 'ppl 2 library Liver version 1'), file('m', "ppl 2 library Lung version '\u200B'"), file('n', 'ppl 2 library Skin version')];
    expect(compile(plan(USE), ...files)).toEqual(compile(plan(USE), file('3', A)));
  });

  it('a syntax error in a shared file is the only message about it', () => {
    expect(at(errors(plan(USE), file('3', shared('define "A": and\n'))))).toEqual(['SYNTAX_ERROR 3:3:13']);
  });

  it('with two versions supplied, the plan has the one it names, and a rule that did not change keeps its digest', () => {
    const four = `${shared(OB.split('\n').slice(2).join('\n'), '4')}define "New": true\n`;
    const files = [file('3', OB), file('4', four)];
    expect(made(plan(DRUG), ...files)).toEqual(made(plan(DRUG), files[0]!));
    const next = made(plan(DRUG).replace("version '3'", "version '4'"), ...files);
    expect(digests(next)).toEqual(digests(made(plan(DRUG), ...files)));
    expect(Object.keys(digests(next))).toEqual(['Obstetrics."Fact Term"']);
    // A rule that did change has another.
    const changed = file('4', four.replace("sources 's1'", "sources 's2'"));
    expect(digests(made(plan(DRUG).replace("version '3'", "version '4'"), changed))).not.toEqual(digests(next));
  });
});

describe('a file that was supplied and not used is named, and blocks publication', () => {
  const text = `ppl 2\nlibrary UTI version '1'\n${SCOPE}`;
  it.each([
    ['a part whose plan name is misspelled', 'ppl 2\npart "Exclusions" of UTl\ndefine "D": true\n', 'f:2:22'],
    ["another file with this plan's name", "ppl 2\nlibrary UTI version '1'\ndefine \"D\": true\n", 'f:2:9'],
  ])('%s', (_what, other, place) => {
    const result = compile(text, file('f', other));
    expect(result.outcome).toBe('Compiled');
    expect(at(show(result.diagnostics))).toEqual([`FILE_NOT_USED ${place}`]);
    expect(publicationBlockers(result)).toEqual(result.diagnostics);
  });

  const other = (name: string, rest: string) => compile(text, file('f', `ppl 2\nlibrary ${name} version '1'\n${rest}`));
  it.each([
    ['a recommendation', recommendation('R', { indicated: 'indicated when "A"' })],
    ['a root, which may hold a stop', 'root "S" when "A" { stop when "B" recommend "R" }\n'],
    ['a group', 'group "G" { }\n'],
    ['an applicability, which narrows the plan', 'applicability "Not on dialysis": not "Dialysis"\n'],
    ['a recommendation in a file with syntax errors', 'define and and\nrecommendation "R"\n'],
    ['a recommendation after a quote that is not closed', `define "D": 'x\nrecommendation "R" action education 'y'\n`],
    ['a recommendation between two quotes that pair up', `define "D": 'x\nrecommendation "R"\n// the patient's note\n`],
    ['a recommendation in a file that is too large', `${'// filler\n'.repeat(14_000)}recommendation "R"\n`],
  ])('another library that holds %s', (_what, rest) => {
    const result = other('Knee', rest);
    expect(result.outcome).toBe('Compiled');
    expect(show(result.diagnostics)).toEqual([expect.stringMatching(/^FILE_NOT_USED f:2:9 \[null\] The file of the library Knee holds what only a plan can have, such as a recommendation, a root or an applicability, and this plan is UTI/)]);
    expect(publicationBlockers(result)).toEqual(result.diagnostics);
  });

  it("another library whose name begins with the plan's", () => {
    for (const name of ['UTI.exclusions', 'uti.exclusions', '"UTI exclusions"', 'UTI2']) {
      const result = other(name, 'define "D": true\n');
      expect(show(result.diagnostics)).toEqual([expect.stringMatching(/^FILE_NOT_USED f:2:9 \[null\] The library UTI.* begins with the name of this plan, UTI, and the plan does not include it/i)]);
      expect(publicationBlockers(result)).toEqual(result.diagnostics);
    }
  });

  it('a shared file is not named for what it mentions, nor is another version of a library that the plan includes', () => {
    // The words in quotes, in a comment and as part of another word.
    expect(other('Shared.UTI', `// recommendation "R"\ndefine "root": "group" and "recommendation"\n  rationale 'a recommendation'\nevidence "subgroup"\n`).diagnostics).toEqual([]);
    // `covers` and `only` also stand inside statements that may be shared.
    const inside = `${VALUE_SET}${fact('A').replace("sources 's1'", "sources 's1'\n  use latest only when established follows refuted")}`;
    expect(inside).toMatch(/expansion .* covers [^]* only when /);
    expect(compile(text, file('f', shared(inside))).diagnostics).toEqual([]);
    expect(compile(text, file('f', `\uFEFF${shared(`define "A": true\n  rationale 'age group'\n`)}`)).diagnostics).toEqual([]);
    const files = ['3', '4'].map((version) => file(version, shared('define "A": true\n', version, 'UTI.shared')));
    const included = compile(text.replace(SCOPE, `include UTI.shared version '3'\napplicability "In scope": shared."A"\n`), ...files);
    expect(included).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
    // Unless that version holds a recommendation.
    const wrong = compile(text.replace(SCOPE, `include UTI.shared version '3'\napplicability "In scope": shared."A"\n`), files[0]!, file('4', `${files[1]!.text}recommendation "R"\n`));
    expect(at(show(wrong.diagnostics))).toEqual(['FILE_NOT_USED 4:2:9']);
  });

  it('when the name of the plan cannot be read, that is the only message', () => {
    expect(at(show(compile(`ppl 2\nlibrary "U\\qI" version '1'\n${SCOPE}`, file('f', shared('recommendation "R"\n', '1', 'nullable'))).diagnostics))).toEqual(['SYNTAX_ERROR main.ppl:2:11']);
  });

  it('a listed part with nothing in it', () => {
    const parts = text.replace(SCOPE, `parts "Advice"\n${SCOPE}`);
    for (const rest of ['', '// Cut off here\n']) {
      const result = compile(parts, file('f', `ppl 2\npart "Advice" of UTI\n${rest}`));
      expect(result.outcome).toBe('Compiled');
      expect(at(show(result.diagnostics))).toEqual(['PART_EMPTY f:2:1']);
      expect(publicationBlockers(result)).toEqual(result.diagnostics);
    }
    expect(compile(parts, file('f', 'ppl 2\npart "Advice" of UTI\ndefine "D": true\n')).diagnostics).toEqual([]);
  });
});

describe('only what the plan names takes part (R-FILE-14)', () => {
  const rule = (i: number) => fact(`${i}`).replace('\ndefine', `\n  ask clinician 'Question ${i}?'\n    answers 'Affirmed', 'Denied'\ndefine`);
  const TEN = shared(`${VALUE_SET}${Array.from({ length: 10 }, (_, i) => rule(i)).join('')}`);

  it('of ten evidence rules with a question, the plan has the one it names', () => {
    const pkg = made(plan('define "D": OB."4 holds"\n'), file('ten', TEN));
    expect(ids(pkg)).toEqual(['D', 'In scope', 'Obstetrics."4 holds"', 'Obstetrics."Fact 4"']);
    expect(JSON.stringify(pkg)).toContain('Question 4?');
    expect(JSON.stringify(pkg)).not.toMatch(/Question [^4]/);
    expect(made(plan('define "D": OB."Fact 4".value\n'), file('ten', TEN)).declarations).toHaveLength(3);
  });

  it('a mistake in one of the other nine is an error in its place', () => {
    expect(at(errors(plan('define "D": OB."4 holds"\n'), file('ten', TEN.replace('"7 holds": "Fact 7"', '"7 holds": "Fact seven"'))))).toEqual([expect.stringMatching(/^UNDEFINED_REFERENCE ten:\d+:19$/)]);
    expect(at(errors(plan('define "D": OB."4 holds"\n'), file('ten', `${TEN}define "L1": "L2"\ndefine "L2": "L1"\n`)))).toEqual([expect.stringMatching(/^CYCLIC_EXECUTION_DEPENDENCY ten:/)]);
  });

  it('an include of which nothing is used is a warning, and a plan that uses something has none', () => {
    const result = compile(plan(''), file('ten', TEN));
    expect(result.outcome).toBe('Compiled');
    expect(show(result.diagnostics)).toEqual(['INCLUDE_NOT_USED main.ppl:3:1 [null] Nothing in this plan uses Obstetrics. Take the include out, or use a definition of it, such as OB."Name".']);
    expect(ids(made(plan(''), file('ten', TEN)))).toEqual(['In scope']);
    expect(made(plan(''), file('ten', TEN)).valueSets).toEqual({});
    expect(publicationBlockers(result)).toEqual([]);
  });

  it('a value set alone may be used, by evidence of the plan', () => {
    const own = fact('Own').replace('"VS"', 'OB."VS"');
    const pkg = made(plan(own), file('ten', TEN));
    expect(ids(pkg)).toEqual(['Fact Own', 'In scope', 'Own holds']);
    expect(Object.keys(pkg.valueSets)).toEqual(['Obstetrics."vs/x@1"']);
  });
});

describe('equal to a copy', () => {
  // The schematic program, with its evidence and its condition moved to a shared file.
  const WHOLE = read('try/programs/schematic.ppl');
  const cut = (from: string, to: string) => WHOLE.slice(WHOLE.indexOf(from), WHOLE.indexOf(to));
  const moved = `${cut('definitions {', 'applicability')}${cut('evidence "q.demo"', 'finding "')}`;
  const main = `${cut('ppl 2', 'definitions {')}include Demo version '1'\n${cut('applicability', 'evidence "q.demo"')}${WHOLE.slice(WHOLE.indexOf('finding "f.demo"')).replace('"p.demo"', 'Demo."p.demo"')}`;
  const demo = file('demo', shared(moved, '1', 'Demo'));
  /** Full names written as the plan's own, without digests, and with every list in one order, because a list may be in the order of names. */
  const copied = (value: unknown): unknown => {
    const ordered = (v: unknown): unknown => {
      if (Array.isArray(v)) return v.map(ordered).map((each) => JSON.stringify(each)).sort();
      if (v === null || typeof v !== 'object') return v;
      return Object.fromEntries(Object.entries(v).map(([key, each]) => [key, ordered(each)]).sort(([x], [y]) => (x! < y! ? -1 : 1)));
    };
    return ordered(JSON.parse(JSON.stringify(meaning(value)).replace(/Demo\.\\"(.*?)\\"/g, '$1').replace(/[0-9a-f]{64}/g, 'digest')));
  };

  it('a plan with a shared definition gives the same package and the same results as one with that definition in it', () => {
    const [one, other] = [made(WHOLE), made(main, demo)];
    expect(ids(other)).toEqual(['Demo."p.demo"', 'Demo."q.demo"', 'applicability', 'f.demo']);
    expect(copied(other)).toEqual(copied(one));
    const values = new Set<string>();
    for (const name of ['conflicting', 'established', 'missing', 'refuted']) {
      const path = `try/scenarios/${name}.pplcase`;
      const [patient] = parseCases(read(path), path).tree!.cases;
      const given = (pkg: ReturnType<typeof made>, query: string) => ({
        run: runPatient(patient!, pkg),
        need: experimentalQueryNeedFromRecords({ ...patientInput(patient!)!, package: pkg, query }),
      });
      const whole = given(one, 'q.demo');
      expect(copied(given(other, 'Demo."q.demo"'))).toEqual(copied(whole));
      values.add(JSON.stringify(whole.run));
    }
    expect(values.size).toBe(4);
  });
});

describe('names (R-FILE-11, R-FILE-12, R-FILE-25)', () => {
  it('one name in the plan and in two shared files is three things', () => {
    const files = [file('ob', shared('define "Codes": true\n')), file('k', shared('define "Codes": false\n', '1', 'Kidney'))];
    const text = plan('define "Codes": false\ndefine "D": "Codes" or OB."Codes" or Kidney."Codes"\n', `${INCLUDE} include Kidney version '1'`);
    const pkg = made(text, ...files);
    expect(ids(pkg)).toEqual(['Codes', 'D', 'In scope', 'Kidney."Codes"', 'Obstetrics."Codes"']);
    const d = pkg.declarations.find(({ id }) => id === 'D');
    expect(d).toMatchObject({ expr: { form: 'any', args: [{ target: 'Codes' }, { target: 'Obstetrics."Codes"' }, { target: 'Kidney."Codes"' }] } });
  });

  it('value sets with one name and one ID keep the codes of their own file', () => {
    const facts = (code: string) => `${VALUE_SET.replace("'c' from", `'${code}' from`)}${fact('A')}`;
    const files = [file('ob', shared(facts('ob'))), file('k', shared(facts('kidney'), '1', 'Kidney'))];
    const pkg = made(plan(`${facts('own')}define "D": "A holds" or OB."A holds" or Kidney."A holds"\n`, `${INCLUDE} include Kidney version '1'`), ...files);
    expect(Object.fromEntries(Object.entries(pkg.valueSets).map(([id, set]) => [id, set.expansion.map(({ code }) => code)]))).toEqual({ 'vs/x@1': ['own'], 'Obstetrics."vs/x@1"': ['ob'], 'Kidney."vs/x@1"': ['kidney'] });
    expect(pkg.declarations.flatMap((d) => (d.kind === 'EvidenceQuery' ? [[d.id, d.contract.valueSet]] : [])).sort()).toEqual([['Fact A', 'vs/x@1'], ['Kidney."Fact A"', 'Kidney."vs/x@1"'], ['Obstetrics."Fact A"', 'Obstetrics."vs/x@1"']]);
  });

  it('another short name changes nothing but positions', () => {
    const text = plan(DRUG);
    const other = text.replace('called OB', 'called "Pregnancy file"').replace('OB."At term"', '"Pregnancy file"."At term"');
    expect(other).not.toEqual(text);
    expect(meaning(made(other, file('ob', OB)))).toEqual(meaning(made(text, file('ob', OB))));
    expect(digests(made(other, file('ob', OB)))).toEqual(digests(made(text, file('ob', OB))));
  });

  it("a plan's own name may not read as a shared one or as the short name", () => {
    for (const same of ['Obstetrics.\\"A\\"', 'OB.\\"A\\"', 'OB']) {
      const found = errors(plan(`define "${same}": false\ndefine "D": OB."A"\n`), file('ob', shared('define "A": true\n')));
      expect(at(found)).toEqual(['DUPLICATE_NAME main.ppl:5:8']);
    }
    // Also when the two would read each other, if they were taken for one.
    expect(at(errors(plan('define "Obstetrics.\\"Z\\"": OB."B"\n'), file('ob', shared('define "Z": true\ndefine "B": "Z"\n'))))).toEqual(['DUPLICATE_NAME main.ppl:5:8']);
    // And a value set's ID may not read as the pinned ID of a shared one.
    const set = VALUE_SET.replace("'vs/x' version '1'", `'Obstetrics."vs/x' version '1"'`);
    expect(at(errors(plan(`${set}${fact('A')}define "D": OB."Term holds"\n`), file('ob', OB)))).toEqual([expect.stringMatching(/^DUPLICATE_NAME main\.ppl:/)]);
  });

  it('a name that the shared file lacks, and one of the wrong kind, are errors in the plan', () => {
    expect(errors(plan('define "D": OB."At terms"\n'), file('ob', OB))).toEqual([
      `UNDEFINED_REFERENCE main.ppl:5:16 [D] The shared file Obstetrics version '3' has nothing named "At terms". A name must match exactly, letter for letter and space for space.`,
    ]);
    expect(at(errors(plan('define "D": OB."Fact Term"\n'), file('ob', OB)))).toEqual(['TYPE_MISMATCH main.ppl:5:13']);
    expect(errors(plan('root "S" when "In scope" { recommend OB."At term" }\n'), file('ob', OB))).toEqual([expect.stringContaining(`'recommend' names a recommendation, and OB."At term" is not one.`)]);
    expect(errors(plan(DRUG), file('ob', `${OB}${fact('Z').replace('"VS"', 'Kidney."VS"')}`))).toEqual([expect.stringMatching(/^UNDEFINED_REFERENCE ob:.* A shared file reads only the names that it defines itself/)]);
  });

  it('a shared file sees its own names only, and a plan cannot change one', () => {
    expect(at(errors(plan('define "Mine": true\ndefine "D": OB."A"\n'), file('ob', shared('define "A": "Mine"\n'))))).toEqual(['UNDEFINED_REFERENCE ob:3:13']);
    const own = `definitions { codesystem "CS": 'cs'\nexpansion OB."VS" covers "CS" codes { 'other' from "CS" } }\n`;
    const found = errors(plan(`${own}define "D": OB."At term"\n`), file('ob', OB));
    expect(at(found)).toEqual(['NOT_SHAREABLE main.ppl:6:11']);
    expect(found[0]).toContain('a plan cannot change what a shared file defines');
  });
});

describe('what a shared file may hold (R-FILE-13)', () => {
  /** One statement of each kind that is refused. Each stands alone, on line 1 of its own, after the definitions that some of them read. */
  const REFUSED: Partial<Record<StatementNode['kind'], string>> = {
    applicability: 'applicability "Z": true\n',
    undecided: `undecided "Z": Boolean\n  explains 'why'\n`,
    recommendation: recommendation('Z', { indicated: 'indicated when "A holds"' }),
    finding: `finding "Z": "A holds"\n  label 'z'\n`,
    root: 'root "Z" when "A holds" { recommend "R" }\n',
    group: 'group "Z" { root "Y" when "A holds" { recommend "R" } }\n',
    sequence: 'sequence "Z": "E" after "F"\n',
    'only one': 'only one "Z": "Fact A", "Fact B"\n',
  };
  const COVERS = "covers 'source.txt' lines 1 to 2";

  it('the table says what may be shared', () => {
    const may = Object.entries(NOT_SHAREABLE).filter(([, instead]) => instead === null).map(([kind]) => kind);
    expect(may.sort()).toEqual(['citation', 'codesystem', 'define', 'event', 'evidence', 'expansion', 'known', 'period', 'reading', 'reading at', 'valueset']);
  });

  it('a kind that may not be shared has a sample here', () => {
    const not = Object.entries(NOT_SHAREABLE).filter(([, instead]) => instead !== null).map(([kind]) => kind);
    expect([...Object.keys(REFUSED), 'covers'].sort()).toEqual(not.sort());
  });

  it.each(Object.entries(REFUSED))('%s is refused at the statement, whether or not the plan uses it', (_kind, text) => {
    const body = `${VALUE_SET}${fact('A')}`;
    const before = shared(body).split('\n').length;
    for (const use of ['define "D": OB."A holds"\n', '']) {
      const found = errors(plan(use), file('ob', shared(`${body}${text}`))).filter((e) => e.startsWith('NOT_SHAREABLE'));
      expect(at(found)).toEqual([expect.stringMatching(new RegExp(`^NOT_SHAREABLE ob:${before}:`))]);
      expect(found[0]).toContain('A shared file cannot hold');
    }
  });

  it.each(Object.entries({ ...REFUSED, covers: `${COVERS}\n` }))('%s in a library that no plan names is not lost in silence', (_kind, text) => {
    const result = compile(`ppl 2\nlibrary UTI version '1'\n${SCOPE}`, file('f', shared(text, '1', 'Knee')));
    expect(result.outcome).toBe('Compiled');
    expect(at(show(result.diagnostics))).toEqual(['FILE_NOT_USED f:2:9']);
    expect(publicationBlockers(result)).toEqual(result.diagnostics);
  });

  it('so is covers, which names no rule', () => {
    const found = errors(plan('define "D": OB."At term"\n'), file('ob', `${OB}${COVERS}\n`));
    expect(found).toEqual([expect.stringMatching(/^NOT_SHAREABLE ob:\d+:1 \[null\] A shared file cannot hold 'covers'/)]);
  });

  it('a kind that may be shared and has no effect yet is refused as it is in a plan', () => {
    for (const text of ['known "K": "Fact Term" false when missing\n']) {
      for (const use of ['define "D": OB."At term"\n', '']) expect(at(errors(plan(use), file('ob', `${OB}${text}`)))).toEqual([expect.stringMatching(/^NOT_AVAILABLE_YET ob:/)]);
    }
  });

  it('parts and include are refused', () => {
    expect(errors(plan(''), file('ob', `ppl 2\nlibrary Obstetrics version '3'\nparts "A"\ninclude Kidney version '1'\n`))).toEqual([
      "NOT_SHAREABLE ob:3:1 [null] A shared file is one file, so it cannot have 'parts' yet.",
      'NOT_SHAREABLE ob:4:1 [null] A shared file cannot use another shared file yet, so it cannot include Kidney. The plan can include both.',
    ]);
  });

  it('a file that is nonclinical is for plans that are (R-FILE-17)', () => {
    const marked = OB.replace("version '3'\n", "version '3' nonclinical rationale 'test'\n");
    expect(errors(plan(DRUG), file('ob', marked))).toEqual([expect.stringMatching(/^NOT_SHAREABLE main\.ppl:3:1 \(first ob:2:\d+\) \[null\] Obstetrics is marked 'nonclinical' and this plan is not/)]);
    expect(compile(plan(DRUG).replace("version '1'\n", "version '1' nonclinical rationale 'test'\n"), file('ob', marked)).outcome).toBe('Compiled');
  });
});

describe('the documents of a shared file (R-FILE-18)', () => {
  const DOCUMENT = 'one\ntwo\n';
  const citing = (document: string, quoted: string) => `definitions {\n  citation "src"\n    file 'source.txt'\n    sha256 '${createHash('sha256').update(document).digest('hex')}'\n    lines 1 to 1\n    quote line 1 '${quoted}' }\n`;
  const ob = shared(`${citing(DOCUMENT, 'one')}define "A": true\n  cites "src"\n`);
  const PLAN = plan(`${citing('mine\n', 'mine')}define "D": OB."A"\n  cites "src"\n`);
  const own = new Map([['source.txt', 'mine\n']]);
  const checked = (documents: ReadonlyMap<string, string> | undefined, options = own) => compileText(PLAN, 'main.ppl', { documents: options, files: [file('ob', ob, documents)] });

  it('two files may each have a document of one name, and each is checked against its own', () => {
    const result = checked(new Map([['source.txt', DOCUMENT]]));
    expect(result).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
    if (result.outcome !== 'Compiled') return;
    expect(result.package.references.map(({ id }) => id).sort()).toEqual(['Obstetrics."src"', 'src']);
    expect(result.package.declarations.find(({ id }) => id === 'Obstetrics."A"')?.cites).toEqual(['Obstetrics."src"']);
  });

  it("the plan's document never stands in for that of the shared file", () => {
    for (const documents of [own, new Map<string, string>(), undefined]) {
      const result = checked(documents);
      expect(show(result.diagnostics).length).toBeGreaterThan(0);
      for (const each of show(result.diagnostics)) expect(each).toMatch(/^\S+ ob:/);
    }
    // Also when it is the right document: it was not supplied with the file that cites it.
    const result = compileText(plan('define "D": OB."A"\n'), 'main.ppl', { documents: new Map([['source.txt', DOCUMENT]]), files: [file('ob', ob)] });
    expect(at(show(result.diagnostics))).toEqual([expect.stringMatching(/^CITATION_NOT_CHECKED ob:/)]);
    expect(publicationBlockers(result)).toEqual(result.diagnostics);
  });

  it("a finding's label is compared with the lines of a shared citation too", () => {
    const labelled = (label: string) => compileText(PLAN.replace(/define "D"[^]*$/, `finding "F": OB."A"\n  label '${label}'\n  cites "src", OB."src"\n`), 'main.ppl', { documents: own, files: [file('ob', ob, new Map([['source.txt', DOCUMENT]]))] });
    for (const label of ['mine', 'one']) expect(labelled(label)).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
    expect(at(show(labelled('two').diagnostics))).toEqual([expect.stringMatching(/^LABEL_NOT_QUOTED main\.ppl:/)]);
  });

  it('a value set with two names takes the source of its codes along under either', () => {
    const sets = citing(DOCUMENT, 'one').replace(/ \}\n$/, `\n${VALUE_SET.replace('definitions { ', '').replace('\nexpansion', ` valueset "Same": 'vs/x' version '1'\nexpansion`).replace(' }\n', ' cites "src" }\n')}`);
    for (const name of ['VS', 'Same']) {
      const pkg = made(plan('define "D": OB."A holds"\n'), file('ob', shared(`${sets}${fact('A').replace('"VS"', `"${name}"`)}`)));
      expect(pkg.references.map(({ id }) => id)).toEqual(['Obstetrics."src"']);
      expect(Object.keys(pkg.valueSets)).toEqual(['Obstetrics."vs/x@1"']);
    }
  });
});

describe('a shared file checked with no plan (R-FILE-19)', () => {
  const alone = (text: string, documents?: ReadonlyMap<string, string>) => show(checkSharedFile(text, 'ob', documents));
  it('gives what the plan that includes it gives', () => {
    expect(alone(OB)).toEqual([]);
    for (const text of [`${OB}define "Z": "Nowhere"\n`, `${OB}applicability "Z": true\n`, `${OB}define "L": "L"\n`, `${OB}define "L": and\n`, OB.replace('policy', 'cites "src"\n  policy').replace(" }\n", '\ncitation "src" file \'f\' lines 1 to 1 }\n')]) {
      expect(alone(text)).not.toEqual([]);
      expect(alone(text)).toEqual(errors(plan(''), file('ob', text)));
    }
  });
  it('needs a library line with a version', () => {
    expect(alone(shared('define "A": true\n').replace(" version '3'", ''))).toEqual([expect.stringMatching(/^MISSING_CLAUSE ob:2:1 \[null\] The library has no 'version' clause/)]);
    expect(alone('ppl 2\npart "A" of X\n')).toEqual([expect.stringMatching(/^MISSING_CLAUSE ob:2:1 \[null\] This file is a part of a plan/)]);
  });
});
