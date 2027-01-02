import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { compileText, compileTextPreview } from '../../index';
import { parseProgram } from '../../text/parse';
import type { ProgramNode } from '../../text/tree';

/**
 * A plan in several files (P6.26; FILES R-FILE-1, R-FILE-2, R-FILE-9, R-FILE-10): the words are read, and each form
 * is refused until P6.27 and P6.28 give it its effect.
 */

const LIBRARY = "ppl 2\nlibrary X version '1'\n";
const OB = "include Obstetrics version '3'\n";
const SCOPE = 'applicability "In scope": true\n';
type Result = ReturnType<typeof parseProgram>;
const show = (diagnostics: Result['diagnostics']) => diagnostics.map((d) => `${d.code} ${d.span.start.line}:${d.span.start.column}-${d.span.end.column} [${d.rule}] ${d.message}`);
const parse = (source: string) => parseProgram(source, 'x.ppl');
const errors = (source: string) => show(parse(source).diagnostics);
/** Everything the compiler says of a program, without its warnings. */
const compiled = (source: string) => {
  const result = compileText(source, 'x.ppl');
  return { outcome: result.outcome, preview: compileTextPreview(source, 'x.ppl').outcome, errors: show(result.diagnostics.filter((d) => d.severity === 'error')) };
};
const tree = (source: string): ProgramNode => {
  const result = parse(source);
  expect(show(result.diagnostics)).toEqual([]);
  return result.tree!;
};
const span = (line: number, start: number, end: number, endLine = line) => ({ file: 'x.ppl', start: { line, column: start }, end: { line: endLine, column: end } });
const NOT_YET = (what: string) => `${what} is read, but it has no effect yet, so a program that uses it does not compile.`;

describe('the main file of a plan (FILES section 5)', () => {
  const MAIN = `ppl 2
library UTI_Pregnancy version '4'
nonclinical
rationale 'why'
parts "Facts", "Drug choices"
include Obstetrics version '3'

definitions { codesystem "CS": 'cs' }
applicability "Pregnant adult": true
`;

  it('gives the exact nodes', () => {
    const program = tree(MAIN);
    expect(program.library).toEqual({
      span: span(2, 1, 16, 4),
      name: { span: span(2, 9, 22), value: 'UTI_Pregnancy' },
      version: { span: span(2, 31, 34), value: '4' },
      nonclinical: { span: span(3, 1, 12) },
      rationale: { span: span(4, 11, 16), value: 'why' },
    });
    expect(program.parts).toEqual({ span: span(5, 1, 30), names: [{ span: span(5, 7, 14), value: 'Facts' }, { span: span(5, 16, 30), value: 'Drug choices' }] });
    expect(program.includes).toEqual([
      { span: span(6, 1, 31), library: { span: span(6, 9, 19), value: 'Obstetrics' }, version: { span: span(6, 28, 31), value: '3' }, shortName: { span: span(6, 9, 19), value: 'Obstetrics' } },
    ]);
    expect('part' in program).toBe(false);
    expect(program.statements.map((s) => s.kind)).toEqual(['codesystem', 'applicability']);
  });

  it('reads parts and include in either order, and any number of includes', () => {
    const program = tree(`${LIBRARY}include A version '1'\nparts "P"\ninclude B version '2'\n${SCOPE}`);
    expect(program.includes?.map((i) => i.library.value)).toEqual(['A', 'B']);
    expect(program.parts?.names).toHaveLength(1);
  });

  it('gives a dotted library its last part as short name, or the name after called', () => {
    const [plain, called] = tree(`${LIBRARY}include Prism.Care.Obstetrics version '3'\ninclude Prism."Drug list" version '1' called "The drugs"\n`).includes!;
    expect(plain).toMatchObject({ library: { span: span(3, 9, 30), value: 'Prism.Care.Obstetrics' }, shortName: { span: span(3, 20, 30), value: 'Obstetrics' } });
    expect(called).toMatchObject({ span: span(4, 1, 57), library: { value: 'Prism.Drug list' }, shortName: { span: span(4, 46, 57), value: 'The drugs' } });
  });

  it('adds nothing to the tree of a plan in one file', () => {
    expect(Object.keys(tree(LIBRARY + SCOPE))).toEqual(['span', 'languageVersion', 'library', 'statements']);
  });
});

describe('a part (R-FILE-2)', () => {
  const PART = `ppl 2
part "Drug choices" of Prism.UTI_Pregnancy

define "Never": false
`;

  it('gives the exact header', () => {
    const program = tree(PART);
    expect(program.part).toEqual({ span: span(2, 1, 43), name: { span: span(2, 6, 20), value: 'Drug choices' } });
    expect(program.library).toEqual({ span: span(2, 24, 43), name: { span: span(2, 24, 43), value: 'Prism.UTI_Pregnancy' }, version: null, nonclinical: null, rationale: null });
    expect(program.statements.map((s) => s.kind)).toEqual(['define']);
  });

  it('takes no version, and says whose it has', () => {
    expect(errors(`ppl 2\npart "P" of UTI version '4'\n${SCOPE}`)).toEqual(['SYNTAX_ERROR 2:17-24 [null] A part has no version of its own. It has the version of its plan, which stands in the main file.']);
  });

  it('refuses what belongs in the main file, each at its place', () => {
    const main = (what: string) => `${what} belongs in the main file of the plan, the one that begins with 'library'. Take it out of this part.`;
    expect(errors(`ppl 2\npart "P" of UTI\nnonclinical\nrationale 'why'\nparts "Q"\n${OB}${SCOPE}`)).toEqual([
      `SYNTAX_ERROR 3:1-12 [null] ${main("'nonclinical'")}`,
      `SYNTAX_ERROR 4:1-16 [null] ${main("The plan's 'rationale'")}`,
      `SYNTAX_ERROR 5:1-10 [null] ${main("'parts'")}`,
      `SYNTAX_ERROR 6:1-31 [null] ${main("'include'")}`,
    ]);
    expect(errors(`ppl 2\npart "P" of UTI\n${OB}rationale 'why'\nparts "Q"\nnonclinical\n`)).toEqual([
      `SYNTAX_ERROR 4:1-10 [null] ${main("The plan's 'rationale'")}`,
      `SYNTAX_ERROR 6:1-12 [null] ${main("'nonclinical'")}`,
    ]);
    // Late in a part there is still one error, the one that matters.
    expect(errors(`ppl 2\npart "P" of UTI\n${SCOPE}${OB}`)).toEqual([`SYNTAX_ERROR 4:1-31 [null] ${main("'include'")}`]);
  });

  it('is refused, without a word about what another file may hold', () => {
    const source = `ppl 2\npart "P" of UTI\ndefine "A": "In the main file" and Obstetrics."At term" and Obstetrics."Reached".value\n`;
    expect(compiled(source)).toEqual({
      outcome: 'CompileFailure',
      preview: 'CompileFailure',
      errors: [
        `NOT_AVAILABLE_YET 2:1-16 [null] ${NOT_YET('A part of a plan in several files')}`,
        `NOT_AVAILABLE_YET 3:36-56 [A] ${NOT_YET('A name from a shared file')}`,
        `NOT_AVAILABLE_YET 3:61-81 [A] ${NOT_YET('A name from a shared file')}`,
      ],
    });
  });

  it('still reads .quantity as the value of a reading', () => {
    expect(tree(`ppl 2\npart "P" of UTI\ndefine "L": "GA".quantity >= 38 weeks\n`).statements).toMatchObject([{ condition: { kind: 'limit', name: { value: 'GA' } } }]);
    expect(tree(`ppl 2\npart "P" of UTI\ndefine "L": OB."GA".quantity >= 38 weeks\n`).statements).toMatchObject([{ condition: { kind: 'limit', name: { value: 'OB."GA"' } } }]);
  });
});

describe('the place and the clauses of parts and include', () => {
  const move = (word: string) => `'${word}' stands at the top of the file, after the library's own lines and before every other statement. Move it there.`;

  it('refuses them after another statement, and says to move them', () => {
    expect(errors(`${LIBRARY}${SCOPE}parts "P"\n${OB}`)).toEqual([`SYNTAX_ERROR 4:1-6 [null] ${move('parts')}`, `SYNTAX_ERROR 5:1-8 [null] ${move('include')}`]);
    expect(errors(`${LIBRARY}definitions { codesystem "C": 'c' }\n${OB}`)).toEqual([`SYNTAX_ERROR 4:1-8 [null] ${move('include')}`]);
  });

  it('refuses them inside the definitions section', () => {
    expect(errors(`${LIBRARY}definitions {\n${OB}codesystem "C": 'c' }\n`)).toEqual([
      "SYNTAX_ERROR 4:1-8 [null] 'include' does not belong in the definitions section. It stands at the top of the file, before every other statement. Move it there.",
    ]);
  });

  it('wants nonclinical and the rationale before them', () => {
    for (const word of ['nonclinical', "rationale 'why'"]) {
      for (const first of ['parts "P"', "include A version '1'"]) {
        const name = word.split(' ')[0]!;
        expect(errors(`${LIBRARY}${first}\n${word}\n${SCOPE}`)).toEqual([
          `SYNTAX_ERROR 4:1-${name.length + 1} [null] '${name}' stands directly after the 'library' line, before 'parts' and 'include'. Move it there.`,
        ]);
      }
    }
  });

  it('takes parts once, and no part twice', () => {
    expect(errors(`${LIBRARY}parts "P"\nparts "Q"\n`)).toEqual(["REPEATED_CLAUSE 4:1-10 [null] 'parts' is written twice for this library. The first is on line 3."]);
    expect(errors(`${LIBRARY}parts "P", "Q", "\\u0050"\n`)).toEqual([`SYNTAX_ERROR 3:17-25 [null] "P" is listed twice in 'parts'.`]);
  });

  it('wants a version on every include', () => {
    expect(errors(`${LIBRARY}include Prism.Obstetrics called OB\n${SCOPE}`)).toEqual(["MISSING_CLAUSE 3:1-25 [null] This include has no 'version' clause."]);
  });

  it('gives one error for a broken include or parts, and for a broken statement after one, and reads the rest', () => {
    const last = 'SYNTAX_ERROR 5:20-20 [B] Expected a condition after \'and\', but the statement ends here.';
    expect(errors(`${LIBRARY}include Obstetrics version 3\n${SCOPE}define "B": "A" and\n`)).toEqual(["SYNTAX_ERROR 3:28-29 [null] Expected text in single quotes after 'version', but found '3'.", last]);
    expect(errors(`${LIBRARY}parts 'P'\n${SCOPE}define "B": "A" and\n`)).toEqual(["SYNTAX_ERROR 3:7-10 [null] Expected a name after 'parts', but found 'P'.", last]);
    expect(errors(`${LIBRARY}${OB}define "A": or\ndefine "B": "A" and\n`)).toEqual([expect.stringMatching(/^SYNTAX_ERROR 4:13-15 \[A\]/), last]);
  });
});

/** A whole recommendation. */
const REC = (more: string, requires = 'none', safety = "safety 'nonclinical-no-safety-checks' version '0'") =>
  `recommendation "R" action education 'T' direction for strength none indicated when true requires ${requires} excluded when none ${safety} review clinician ${more}`;

describe('a name from a shared file (R-FILE-10)', () => {
  const AT_TERM = {
    value: 'Obstetrics."At term"',
    from: { shortName: { value: 'Obstetrics' }, name: { value: 'At term' } },
  };

  it('is read in a condition, with exact nodes and positions', () => {
    const [define] = tree(`${LIBRARY}${OB}define "A": Obstetrics."At term" and Obstetrics."Reached".value and "Own".value\n`).statements;
    expect(define).toMatchObject({
      condition: {
        kind: 'and',
        parts: [
          {
            kind: 'reference',
            span: span(4, 13, 33),
            name: { span: span(4, 13, 33), value: 'Obstetrics."At term"', from: { shortName: { span: span(4, 13, 23), value: 'Obstetrics' }, name: { span: span(4, 24, 33), value: 'At term' } } },
          },
          { kind: 'evidenceValue', span: span(4, 38, 64), name: { span: span(4, 38, 58), value: 'Obstetrics."Reached"' }, member: { span: span(4, 59, 64), value: 'value' } },
          { kind: 'evidenceValue', name: { value: 'Own' }, member: { value: 'value' } },
        ],
      },
    });
    expect('from' in ((define as unknown as { condition: { parts: { name: object }[] } }).condition.parts[2]!.name)).toBe(false);
  });

  it('is one only if an include of this file gives the short name', () => {
    const name = (includes: string, condition: string) => parse(`${LIBRARY}${includes}define "A": ${condition}\n`);
    // `"X".value` and `X."Y"` are read as they always were.
    for (const [includes, condition] of [['', '"X".value'], ["include X version '1'\n", '"X".value'], ['', 'X."Y"'], [OB, 'X."Y"']] as const) {
      expect(name(includes, condition).tree!.statements).toMatchObject([{ condition: { kind: 'evidenceValue', name: { value: 'X' }, member: { value: condition.includes('Y') ? 'Y' : 'value' } } }]);
    }
    expect(name("include X version '1'\n", 'X."Y"').tree!.statements).toMatchObject([{ condition: { kind: 'reference', name: { value: 'X."Y"' } } }]);
    // A name in quotes is a name, even this one.
    expect(name("include X version '1'\n", 'X."value".value').tree!.statements).toMatchObject([{ condition: { kind: 'evidenceValue', name: { value: 'X."value"' }, member: { value: 'value' } } }]);
    // The short name may be written with quotes or an escape, as any name may.
    expect(name("include X version '1'\n", '"\\u0058"."Y"').tree!.statements).toMatchObject([{ condition: { kind: 'reference', name: { value: 'X."Y"' } } }]);
    const three = (includes: string) => show(name(includes, 'X."Y".value').diagnostics);
    expect(three("include X version '1'\n")).toEqual([]);
    expect(three('')).toEqual([expect.stringContaining('Only one word may follow a name after the dot')]);
    expect(show(name("include X version '1'\n", 'X."Y"."Z".value').diagnostics)).toEqual([expect.stringContaining('Only one word may follow a name after the dot')]);
  });

  it('is read in a limit', () => {
    expect(tree(`${LIBRARY}${OB}define "L": Obstetrics."GA".quantity >= 38 weeks\n`).statements).toMatchObject([{ condition: { kind: 'limit', reads: 'quantity', name: { value: 'Obstetrics."GA"' } } }]);
  });

  /** One statement for every other place where a name refers to something. `@` is the reference. */
  const SELECTS = "policy 'explicit-assertion' version '0' records 'demo-model/DemoAssessment' version '0.1' sources 's' corrections 'c' version '1'";
  const EVIDENCE = `evidence "E" ${SELECTS} established when assertion = 'A' refuted when assertion = 'D'`;
  const ANY = "admit episode any, encounter any, kind 'K'";
  const READING = `reading "G" ${SELECTS} concept in "V" ${ANY} unit weeks step 1 day use latest`;
  const PLACES: Record<string, string> = {
    cites: 'define "D": true cites "C", @',
    'expansion, its value set': `definitions { expansion @ covers "CS" codes none }`,
    'expansion, a code system': `definitions { expansion "V" covers "CS", @ codes none }`,
    'the code system of a code': `definitions { expansion "V" covers "CS" codes { 'c' from @ } }`,
    'concept in': `${EVIDENCE} ${ANY} concept in @`,
    'counts from': `${EVIDENCE} ${ANY} concept in "V" counts from 5 days after @`,
    'not within': `${EVIDENCE} ${ANY} concept in "V" not within 5 days after @ counts when missing`,
    during: `${EVIDENCE} ${ANY} concept in "V" during current @`,
    'undecided evidence': 'evidence "E": undecided @',
    'an undecided criterion': `evidence "E" ${SELECTS} ${ANY} concept in "V" established when undecided @ refuted when assertion = 'D'`,
    'an undecided condition': 'define "D": undecided @',
    'starts on': 'definitions { period "P" starts on @ lasts at most 2 weeks }',
    'starts before': 'definitions { period "P" starts 2 weeks before @ lasts at most 2 weeks }',
    'starts a field before': 'definitions { period "P" starts length before @ lasts at most 2 weeks }',
    'ends on': 'definitions { period "P" starts on "Ev" ends on @ lasts at most 2 weeks }',
    urgency: `finding "F": true label 'L' urgency undecided @`,
    'undecided list': REC('', 'undecided list @'),
    'a list of conditions': REC('', '"A", @'),
    overrides: REC('overrides "Q", @'),
    safety: REC('', 'none', 'safety undecided @'),
    recommend: 'root "Rt" when true { recommend @ }',
    'a route condition': 'root "Rt" when @ { }',
    'stop when': 'root "Rt" when true { stop when @ cites "C" }',
    'sequence, first': 'sequence "S": @ after "Ev"',
    'sequence, second': 'sequence "S": "Ev" before @',
    'reading at, the reading': 'reading "G": @ at "Ev"',
    'reading at, the event': 'reading "G": "Rd" at @',
    'advances while': `${READING} advances daily while @`,
    'reaches while': `${READING} reaches 40 weeks on due while @`,
    known: 'known "K": @ false when missing',
    'only one': 'only one "O": "A", @',
  };

  it.each(Object.entries(PLACES))('is read and refused in its place: %s', (_place, statement) => {
    const source = `${LIBRARY}${OB}${statement.replace('@', 'Obstetrics."At term"')}\n`;
    const column = statement.indexOf('@') + 1;
    const found = JSON.stringify(tree(source).statements);
    // Exactly one reference has a short name, at its exact place.
    expect(found.match(/"from":\{/g)).toHaveLength(1);
    const at = span(4, column, column + 20);
    const refs: unknown[] = [];
    JSON.parse(found, (_key, value) => {
      if (value !== null && typeof value === 'object' && 'from' in value) refs.push(value);
      return value;
    });
    expect(refs).toMatchObject([{ span: at, ...AT_TERM }]);

    const result = compiled(source);
    expect([result.outcome, result.preview]).toEqual(['CompileFailure', 'CompileFailure']);
    expect(result.errors.filter((e) => e.includes('A name from a shared file'))).toEqual([expect.stringMatching(new RegExp(`^NOT_AVAILABLE_YET 4:${column}-${column + 20} `))]);
    expect(result.errors.filter((e) => e.includes('At term') || e.includes('"Obstetrics"'))).toEqual([]);

    // The same place without the include: the error is at the short name. A condition is then read as it always was.
    const without = compiled(source.replace(OB, '\n')).errors.filter((e) => e.startsWith(`UNDEFINED_REFERENCE 4:${column}-${column + 10} `));
    expect(without).toHaveLength(1);
  });

  it('says which include is missing', () => {
    expect(compiled(`${LIBRARY}${SCOPE}define "A": true cites OB."C"\n`).errors).toEqual([
      `UNDEFINED_REFERENCE 4:24-26 [A] No 'include' of this file gives the short name "OB". Add one at the top of the file: include <library> version '…', and called "OB" if that is not the last part of the library's name.`,
    ]);
  });

  it('says what to do with a short name that stands alone', () => {
    for (const use of ['Obstetrics', 'Obstetrics.value']) {
      expect(compiled(`${LIBRARY}${OB}${SCOPE}define "A": ${use}\n`).errors).toEqual([
        `NOT_AVAILABLE_YET 3:1-31 [null] ${NOT_YET("'include'")}`,
        `UNDEFINED_REFERENCE 5:13-23 [A] "Obstetrics" is the short name of a shared file. To use something from that file, write its name after a dot, as in "Obstetrics"."Name".`,
      ]);
    }
  });

  it('compares shared names in a list with shared names only', () => {
    expect(errors(`${LIBRARY}${OB}define "A": true cites "C", Obstetrics."C"\n`)).toEqual([]);
    expect(errors(`${LIBRARY}${OB}define "A": true cites Obstetrics."C", "Obstetrics".C\n`)).toEqual([`SYNTAX_ERROR 4:40-54 [A] Obstetrics."C" is listed twice in 'cites'.`]);
  });

  /** Each statement that gives a name. `@` is where the short name would stand. */
  const GIVES = ['define @"N": true', 'applicability @"N": true', 'evidence @"N" ', 'finding @"N": true', 'recommendation @"N" ', 'reading @"N" ', 'event @"N" ', 'known @"N": "A" false when missing', 'only one @"N": "A", "B"', 'sequence @"N": "A" after "B"', 'undecided @"N": Boolean', 'root @"N" when true { }', 'group @"N" { }', 'root "R" when true { step @"N" when true { } }', 'root "R" when true { choice @"N" one of { } }'];
  GIVES.push(...['codesystem @"N": \'c\'', 'valueset @"N": \'v\'', 'period @"N" starts on "E"', "citation @\"N\" file 'f'"].map((s) => `definitions { ${s} }`));
  it.each(GIVES)('is an error where a name is given: %s', (statement) => {
    const column = statement.indexOf('@') + 11;
    expect(errors(`${LIBRARY}${OB}${statement.replace('@', 'Obstetrics.')}\n`)).toEqual([
      expect.stringMatching(new RegExp(`^SYNTAX_ERROR 4:${column}-${column + 1} \\[.*\\] This is where a name is given, so no short name can stand before it\\.`)),
    ]);
  });

  it('is still a fact of a condition to the CQL ledger', () => {
    for (const fact of ['Obstetrics."B"', 'Obstetrics."B".value']) expect(errors(`${LIBRARY}${OB}define "A": ${fact} after "C"\n`)).toEqual([expect.stringContaining("The timing operator 'after' is reserved")]);
  });
});

describe('no program that has one of the forms compiles', () => {
  it('refuses each of them at its place, and a complete plan otherwise compiles', () => {
    expect(compiled(LIBRARY + SCOPE)).toEqual({ outcome: 'Compiled', preview: 'PreviewPackage', errors: [] });
    expect(compiled(`${LIBRARY}parts "P"\n${OB}${SCOPE}`)).toEqual({
      outcome: 'CompileFailure',
      preview: 'CompileFailure',
      errors: [`NOT_AVAILABLE_YET 3:1-10 [null] ${NOT_YET("'parts'")}`, `NOT_AVAILABLE_YET 4:1-31 [null] ${NOT_YET("'include'")}`],
    });
  });

  it('does not ask a main file with parts for what a part may hold', () => {
    expect(compiled(`${LIBRARY}parts "P"\ndefine "A": "In a part"\n`).errors).toEqual([`NOT_AVAILABLE_YET 3:1-10 [null] ${NOT_YET("'parts'")}`]);
    // The route to a recommendation may be in another file.
    const recommendation = REC('').replace('indicated when true', 'indicated by routes');
    expect(compiled(`${LIBRARY}parts "P"\n${recommendation}\n`).errors).toEqual([`NOT_AVAILABLE_YET 3:1-10 [null] ${NOT_YET("'parts'")}`]);
    expect(compiled(`ppl 2\npart "P" of X\n${recommendation}\n`).errors).toEqual([`NOT_AVAILABLE_YET 2:1-14 [null] ${NOT_YET('A part of a plan in several files')}`]);
  });
});

describe('the programs of today', () => {
  const dir = join(__dirname, '../programs');
  const programs = readdirSync(dir).filter((file) => file.endsWith('.ppl'));

  it.each(programs)('%s has none of the new parts of the tree', (file) => {
    const { tree: program } = parse(readFileSync(join(dir, file), 'utf8'));
    for (const key of ['part', 'parts', 'includes']) expect(program).not.toHaveProperty(key);
    expect(JSON.stringify(program)).not.toContain('"from":{"shortName"');
  });

  it('tells an unquoted name that is a new word to use quotes, once', () => {
    for (const word of ['part', 'parts', 'include']) {
      const message = `'${word}' is a word of the language, so it cannot be a name unless it is in double quotes.`;
      // CQL's word 'include' was a word of the language before, and keeps its message in a condition.
      const conditions = word === 'include' ? [] : [`define "D": ${word}\n`, `define "D": "A" and ${word} or "B"\n`, `define "D": ${word}.value\n`];
      for (const source of [...conditions, `define ${word}: true\n`, `define "D": true cites ${word}, "C"\n`, `evidence "E" policy 'p' version '1' established when ${word} = 'A' refuted when x = 'D'\n`]) {
        expect(errors(LIBRARY + source)).toEqual([expect.stringContaining(message)]);
      }
      expect(tree(`${LIBRARY}define "${word}": true\ndefine "D": "${word}"\n`).statements).toHaveLength(2);
    }
  });
});
