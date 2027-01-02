import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CLAUSES } from '../../text/build-tree';
import { parseProgram } from '../../text/parse';
import type { CitationNode, CodesystemNode, CoversNode, ExpansionNode, ValuesetNode } from '../../text/tree';

const spec = readFileSync(join(__dirname, '../programs/spec.ppl'), 'utf8');
const HEADER = "ppl 2\nlibrary X version '1'\n";

/** `line:from-to` on one line, with `to` the column just after the last character. */
const span = (line: number, from: number, to: number) => ({
  file: 'x.ppl',
  start: { line, column: from },
  end: { line, column: to },
});
const lines = (startLine: number, startColumn: number, endLine: number, endColumn: number) => ({
  file: 'x.ppl',
  start: { line: startLine, column: startColumn },
  end: { line: endLine, column: endColumn },
});

const parse = (body: string, header = HEADER) => parseProgram(header + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:column message`, lines counted from the body's first line. */
const errors = (body: string, header = HEADER) =>
  parse(body, header).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column} ${d.message}`);
const first = <T>(body: string, header = HEADER) => parse(body, header).tree!.statements[0] as unknown as T;
/**
 * The same three for a body that holds only definitions. The body is read inside the definitions section, which opens
 * at the end of the library line and closes at the end of the body's last line, so every place in the body stays.
 */
const OPEN = `${HEADER.trimEnd()} definitions {\n`;
const closed = (body: string) => body.replace(/\n?$/u, ' }\n');
const inSection = {
  parse: (body: string) => parse(closed(body), OPEN),
  errors: (body: string) => errors(closed(body), OPEN),
  first: <T>(body: string) => first<T>(closed(body), OPEN),
};

describe('the tree of the spec example', () => {
  const { tree, diagnostics } = parseProgram(spec, 'x.ppl');

  it('has no diagnostics', () => {
    expect(diagnostics).toEqual([]);
  });

  it('has the ppl line and the library, with exact spans', () => {
    expect(tree!.languageVersion).toEqual({ span: span(1, 1, 6), value: 2 });
    expect(tree!.library).toEqual({
      span: lines(2, 1, 3, 12),
      name: { span: span(2, 9, 19), value: 'GerdAdvice' },
      version: { span: span(2, 28, 35), value: '0.1.0' },
      nonclinical: { span: span(3, 1, 12) },
      rationale: null,
    });
    expect(tree!.span).toEqual(lines(1, 1, 55, 23));
  });

  it('holds every statement, in source order', () => {
    expect(tree!.statements.map((s) => s.kind)).toEqual(['codesystem', 'valueset', 'valueset', 'expansion', 'expansion', 'citation', 'evidence', 'evidence', 'applicability', 'define', 'define', 'recommendation']);
  });

  it('has the code system and value sets, with exact spans', () => {
    expect(tree!.statements[0]).toEqual({
      kind: 'codesystem',
      span: span(6, 3, 31),
      name: { span: span(6, 14, 20), value: 'Demo' },
      id: { span: span(6, 22, 31), value: 'demo-cs' },
      version: null,
      rationale: null,
      cites: [],
    });
    expect(tree!.statements[1]).toEqual({
      kind: 'valueset',
      span: span(7, 3, 71),
      name: { span: span(7, 12, 33), value: 'Reported GERD codes' },
      id: { span: span(7, 35, 59), value: 'trial-vs/gerd-reported' },
      version: { span: span(7, 68, 71), value: '0' },
      rationale: null,
      cites: [],
    });
  });

  it('has the expansions, with exact spans', () => {
    expect(tree!.statements[3]).toEqual({
      kind: 'expansion',
      span: span(10, 3, 86),
      valueset: { span: span(10, 13, 34), value: 'Reported GERD codes' },
      covers: [{ span: span(10, 42, 48), value: 'Demo' }],
      codes: [
        {
          span: span(10, 57, 84),
          code: { span: span(10, 57, 72), value: 'gerd-reported' },
          system: { span: span(10, 78, 84), value: 'Demo' },
        },
      ],
      rationale: null,
      cites: [],
    });
  });

  it('has the citation, with exact spans', () => {
    expect(tree!.statements[5]).toEqual({
      kind: 'citation',
      span: lines(13, 3, 15, 54),
      name: { span: span(13, 12, 26), value: 'GERD 104-110' },
      file: { span: span(14, 10, 19), value: 'gerd.md' },
      sha256: { span: span(14, 27, 48), value: '<64 hex characters>' },
      lines: { span: span(14, 49, 65), from: { span: span(14, 55, 58), value: 104 }, to: { span: span(14, 62, 65), value: 110 } },
      quotes: [
        {
          span: span(15, 5, 54),
          line: { span: span(15, 16, 19), value: 104 },
          text: { span: span(15, 20, 54), value: 'Eat smaller, more frequent meals' },
        },
      ],
      rationale: null,
    });
  });
});

describe('the ppl line', () => {
  it('gives UNSUPPORTED_LANGUAGE_VERSION and nothing else for another number, however bad the rest is [PSC A13]', () => {
    for (const number of ['3', '1', '2.0', '02']) {
      expect(parseProgram(`ppl ${number}\nlibrary\ndefine "A": and '\ncitation "C" sha256 'a' sha256 'b'\n#`, 'x.ppl')).toEqual({
        tree: null,
        diagnostics: [
          {
            code: 'UNSUPPORTED_LANGUAGE_VERSION',
            severity: 'error',
            span: span(1, 5, 5 + number.length),
            rule: null,
            message: `This compiler reads PPL version 2, not ${number}. Nothing else in the file was read.`,
          },
        ],
      });
    }
  });

  it('still lets the source checks go first', () => {
    expect(parseProgram('ppl 3 \u202E', 'x.ppl').diagnostics.map((d) => d.code)).toEqual(['HIDDEN_CHARACTER']);
  });
});

describe('the library', () => {
  it('needs a version [PSC A2]', () => {
    expect(parseProgram('ppl 2\nlibrary X\n', 'x.ppl')).toMatchObject({
      tree: { library: { name: { value: 'X' }, version: null } },
      diagnostics: [
        { code: 'MISSING_CLAUSE', span: span(2, 1, 10), rule: null, message: "The library has no 'version' clause." },
      ],
    });
  });

  it('keeps a dotted name, nonclinical and its rationale', () => {
    const { tree, diagnostics } = parseProgram("ppl 2\nlibrary Prism.Demo.X version '1'\nnonclinical\nrationale 'why'\n", 'x.ppl');
    expect(diagnostics).toEqual([]);
    expect(tree!.library).toMatchObject({
      name: { value: 'Prism.Demo.X', span: span(2, 9, 21) },
      nonclinical: { span: span(3, 1, 12) },
      rationale: { value: 'why', span: span(4, 11, 16) },
    });
  });

  it('takes nonclinical and its rationale only directly after the library line [PSC A10]', () => {
    expect(errors("codesystem \"D\": 'd' }\nnonclinical\n", OPEN)).toEqual([
      "SYNTAX_ERROR 2:1 Expected a new statement after 'd', but found 'nonclinical'.",
    ]);
    const { tree } = parseProgram("ppl 2\nlibrary X version '1'\nrationale 'the library'\ndefinitions { valueset \"V\": 'v'\nrationale 'the value set' }\n", 'x.ppl');
    expect(tree!.library.rationale!.value).toBe('the library');
    expect((tree!.statements[0] as ValuesetNode).rationale!.value).toBe('the value set');
  });
});

describe('code systems and value sets', () => {
  const { parse, errors, first } = inSection;
  it('needs no version on a codesystem, and keeps one that is written [PSC A2, A18]', () => {
    expect(errors("codesystem \"D\": 'd'\n")).toEqual([]);
    expect(first<CodesystemNode>("codesystem \"D\": 'd' version '2024'\n").version).toEqual({ span: span(3, 29, 35), value: '2024' });
  });

  it('gives a rationale and cites to the declaration they follow [PSC A10]', () => {
    const body = "valueset \"V\": 'v'\n  rationale 'why'\n  cites \"C1\", C2\ncodesystem \"D\": 'd'\n";
    expect(parse(body).diagnostics).toEqual([]);
    expect(first<ValuesetNode>(body)).toMatchObject({
      span: lines(3, 1, 5, 17),
      rationale: { value: 'why' },
      cites: [
        { value: 'C1', span: span(5, 9, 13) },
        { value: 'C2', span: span(5, 15, 17) },
      ],
    });
    expect(parse(body).tree!.statements[1]).toMatchObject({ rationale: null, cites: [] });
  });

  it('rejects a repeated rationale or cites, naming both lines', () => {
    expect(parse("valueset \"V\": 'v'\n  rationale 'a'\n  cites \"C\"\n  rationale 'b'\n  cites \"D\"\n").diagnostics).toEqual([
      {
        code: 'REPEATED_CLAUSE',
        severity: 'error',
        span: span(6, 3, 16),
        related: span(4, 3, 16),
        rule: 'V',
        message: "'rationale' is written twice for this valueset. The first is on line 4.",
      },
      {
        code: 'REPEATED_CLAUSE',
        severity: 'error',
        span: span(7, 3, 12),
        related: span(5, 3, 12),
        rule: 'V',
        message: "'cites' is written twice for this valueset. The first is on line 5.",
      },
    ]);
  });
});

describe('expansions', () => {
  const { parse, errors, first } = inSection;
  it('reads codes none as an empty expansion [PSC A11]', () => {
    const body = 'expansion "V" covers "D", "E" codes none\n';
    expect(parse(body).diagnostics).toEqual([]);
    expect(first<ExpansionNode>(body)).toMatchObject({ covers: [{ value: 'D' }, { value: 'E' }], codes: [], span: span(3, 1, 41) });
  });

  it('rejects codes { } with an error that names codes none [PSC A11]', () => {
    expect(errors('expansion "V" covers "D" codes { }\n')).toEqual([
      "SYNTAX_ERROR 1:26 An expansion with no codes is written 'codes none', not 'codes { }'.",
    ]);
  });
});

describe('citations', () => {
  const { parse, errors, first } = inSection;
  const citation = (clauses: string) => `citation "C"\n  ${clauses}\n`;
  const full = "file 'f.md' sha256 'abc' lines 1 to 2";

  it('rejects two sha256 clauses with REPEATED_CLAUSE naming both lines', () => {
    expect(parse(citation("file 'f.md' sha256 'abc'\n  lines 1 to 2\n  sha256 'def'")).diagnostics).toEqual([
      {
        code: 'REPEATED_CLAUSE',
        severity: 'error',
        span: span(6, 3, 15),
        related: span(4, 15, 27),
        rule: 'C',
        message: "'sha256' is written twice for this citation. The first is on line 4.",
      },
    ]);
  });

  it('keeps the first of a repeated clause', () => {
    expect(first<CitationNode>(citation(`${full} file 'other.md'`)).file!.value).toBe('f.md');
  });

  it('needs file, sha256 and lines, and no quote or rationale', () => {
    expect(errors(citation(full))).toEqual([]);
    expect(errors(citation("quote line 1 'x'"))).toEqual([
      "MISSING_CLAUSE 1:1 This citation has no 'file' clause.",
      "MISSING_CLAUSE 1:1 This citation has no 'sha256' clause.",
      "MISSING_CLAUSE 1:1 This citation has no 'lines' clause.",
    ]);
    expect(first<CitationNode>(citation("quote line 1 'x'"))).toMatchObject({ file: null, sha256: null, lines: null });
  });

  it('lets quote line repeat, once for each line', () => {
    expect(errors(citation(`${full}\n  quote line 1 'a'\n  quote line 2 'b'`))).toEqual([]);
    expect(errors(citation(`${full}\n  quote line 1 'a'\n  quote line 1 'b'`))).toEqual([
      "REPEATED_CLAUSE 4:3 'quote line 1' is written twice for this citation. The first is on line 5.",
    ]);
  });

  it.each([
    ['lines 1.5 to 2', '2:9 A line number is a whole number of 1 or more, not 1.5.'],
    ['lines 0 to 2', '2:9 A line number is a whole number of 1 or more, not 0.'],
    ['lines 5 to 2', "2:3 The lines run backwards: 5 is after 2. Write 'lines 2 to 5'."],
  ])('rejects %s at that clause [PSC A13]', (clause, expected) => {
    expect(errors(citation(`${clause} file 'f.md' sha256 'abc'`))).toEqual([`SYNTAX_ERROR ${expected}`]);
  });

  it('rejects a bad line number in a quote', () => {
    expect(errors(citation(`${full} quote line 0 'x'`))).toEqual([
      'SYNTAX_ERROR 2:52 A line number is a whole number of 1 or more, not 0.',
    ]);
  });

  it('rejects cites on a citation, at that clause [PSC A13]', () => {
    expect(errors(citation(`${full}\n  rationale 'why'\n  cites "Other"`))).toEqual([
      "SYNTAX_ERROR 4:3 A citation cannot have 'cites'.",
    ]);
  });
});

describe('covers', () => {
  it('gives its exact node', () => {
    const body = "covers 'gbs.txt' lines 75 to 82\n  not a rule lines 75 to 76 'heading'\n  not a rule lines 80 to 80 'blank'\n";
    expect(parse(body).diagnostics).toEqual([]);
    const expected: CoversNode = {
      kind: 'covers',
      span: lines(3, 1, 5, 36),
      file: { span: span(3, 8, 17), value: 'gbs.txt' },
      lines: { span: span(3, 18, 32), from: { span: span(3, 24, 26), value: 75 }, to: { span: span(3, 30, 32), value: 82 } },
      notRules: [
        {
          span: span(4, 3, 38),
          lines: { span: span(4, 14, 28), from: { span: span(4, 20, 22), value: 75 }, to: { span: span(4, 26, 28), value: 76 } },
          reason: { span: span(4, 29, 38), value: 'heading' },
        },
        {
          span: span(5, 3, 36),
          lines: { span: span(5, 14, 28), from: { span: span(5, 20, 22), value: 80 }, to: { span: span(5, 26, 28), value: 80 } },
          reason: { span: span(5, 29, 36), value: 'blank' },
        },
      ],
    };
    expect(first<CoversNode>(body)).toEqual(expected);
  });

  it('does not take the covers of an expansion for a new statement', () => {
    expect(errors("definitions { expansion \"V\" covers \"D\" codes none\nexpansion \"W\" covers \"D\" codes none }\ncovers 'f' lines 1 to 2\n")).toEqual([]);
    expect(errors("covers 'f' lines 1 to 2\ndefinitions { expansion \"W\" covers \"D\" codes none }\ncovers 'g' lines 1 to 2\n")).toEqual([]);
  });

  it('rejects a line range that runs backwards, and a not a rule with no reason', () => {
    expect(errors("covers 'f' lines 9 to 2\n")).toEqual(["SYNTAX_ERROR 1:12 The lines run backwards: 9 is after 2. Write 'lines 2 to 9'."]);
    expect(errors("covers 'f' lines 1 to 9 not a rule lines 4 to 3 'x'\n")).toEqual([
      "SYNTAX_ERROR 1:36 The lines run backwards: 4 is after 3. Write 'lines 3 to 4'.",
    ]);
    expect(errors("covers 'f' lines 1 to 9\n  not a rule lines 3 to 4\ndefinitions { codesystem \"D\": 'd' }\n")).toEqual([
      "SYNTAX_ERROR 2:26 Expected text in single quotes after '4', but the statement ends here.",
    ]);
  });
});

describe('escapes in text and quoted names', () => {
  const { parse, errors, first } = inSection;
  const idOf = (text: string) => first<CodesystemNode>(`codesystem "D": ${text}\n`).id.value;

  it("match CQL's rules", () => {
    expect(idOf(String.raw`'a\'b\"c\`d\\e\/f'`)).toBe('a\'b"c`d\\e/f');
    expect(idOf(String.raw`'\f\n\r\t'`)).toBe('\f\n\r\t');
    expect(idOf(String.raw`'\u0041\u00e9\uD83D\uDC8A'`)).toBe('Aé💊');
    expect(first<CodesystemNode>('codesystem "a\\"b\\u0041": \'d\'\n').name.value).toBe('a"bA');
    expect(first<CodesystemNode>("codesystem `a\\`b`: 'd'\n").name.value).toBe('a`b');
    expect(errors(String.raw`codesystem "D": 'it\'s \u00e9'` + '\n')).toEqual([]);
  });

  it('rejects an escape that gives half a character, at the escape [PSC A26]', () => {
    expect(parse(String.raw`codesystem "D": 'ab\uD800c'` + '\n').diagnostics).toEqual([
      {
        code: 'SYNTAX_ERROR',
        severity: 'error',
        span: span(3, 20, 26),
        rule: 'D',
        message: String.raw`The escape \uD800 is half of a character pair, so the text would not be valid Unicode.`,
      },
    ]);
    expect(errors(String.raw`codesystem "D": '\uDC8A\uD83D'` + '\n')).toHaveLength(2);
  });

  it('rejects an escape CQL does not define, at the escape [PSC A26]', () => {
    expect(parse(String.raw`codesystem "D": 'a💊\qb'` + '\n').diagnostics).toEqual([
      {
        code: 'SYNTAX_ERROR',
        severity: 'error',
        span: span(3, 20, 22),
        rule: 'D',
        message: String.raw`\q is not an escape. The escapes are \' \" \` \\ \/ \f \n \r \t and \u with four hex digits.`,
      },
    ]);
    expect(errors(String.raw`codesystem "D\x": 'a\u12'` + '\n').map((e) => e.slice(0, 17))).toEqual(['SYNTAX_ERROR 1:14', 'SYNTAX_ERROR 1:21']);
  });

  it('rejects a quoted name with a raw line break at its opening quote [PSC A15]', () => {
    // The closing brace is on its own line here, because the unclosed name takes the rest of its line.
    const { tree, diagnostics } = parseProgram(`${OPEN}codesystem "D\n": 'd'\n}\n`, 'x.ppl');
    expect(tree).toBeNull();
    expect(diagnostics[0]).toMatchObject({ code: 'SYNTAX_ERROR', span: span(3, 12, 13), message: expect.stringContaining('not closed') });
  });
});

describe('parseProgram and the tree', () => {
  it('gives no tree when there is a syntax error, and a tree when only clauses are wrong', () => {
    expect(parse('define "A": and\n').tree).toBeNull();
    expect(inSection.parse('citation "C" file \'f\'\n').tree).not.toBeNull();
  });

  it('keeps the statements in the order they were written', () => {
    const { tree, diagnostics } = parse('define "A": "B" definitions {\ncodesystem "D": \'d\' }\napplicability "In scope": true\n');
    expect(diagnostics).toEqual([]);
    expect(tree!.statements.map((s) => s.kind)).toEqual(['define', 'codesystem', 'applicability']);
  });
});

describe('the clause list', () => {
  const state = (statement: string, clause: string) => CLAUSES.filter((c) => c.statement === statement && c.clause === clause).map((c) => c.state);

  it('names a statement kind in every entry, and has each pair once [DH]', () => {
    for (const entry of CLAUSES) expect(entry.statement).toMatch(/^[a-z ]+$/);
    const pairs = CLAUSES.map((c) => `${c.statement} / ${c.clause}`);
    expect(new Set(pairs).size).toBe(pairs.length);
  });

  it('gives use as optional for evidence and as required for reading and for event [DH]', () => {
    expect(state('evidence', 'use')).toEqual(['optional']);
    expect(state('reading', 'use')).toEqual(['required']);
    expect(state('event', 'use')).toEqual(['required']);
  });

  it('has settles as the only clause that depends on the policy version [PSC A2]', () => {
    expect(CLAUSES.filter((c) => c.state === 'depends on policy version').map((c) => `${c.statement} / ${c.clause}`)).toEqual(['evidence / settles']);
  });

  it('has exactly these optional clauses: R-LANG-5, then the later designs [PSC A2]', () => {
    const optional = CLAUSES.filter((c) => c.state === 'optional');
    // R-LANG-5: a rationale on the library or any declaration; cites on any declaration except a citation.
    const declarations = ['codesystem', 'valueset', 'expansion', 'citation', 'evidence', 'applicability', 'define', 'undecided', 'finding', 'recommendation', 'sequence', 'stop when', 'root', 'step', 'option', 'choice', 'group', 'reading', 'event', 'known', 'only one', 'period'];
    // Undecided evidence is checked as a statement of its own, because it takes no other clause (spec 5.3).
    expect(optional.filter((c) => c.clause === 'rationale').map((c) => c.statement).sort()).toEqual(['library', 'undecided evidence', ...declarations].sort());
    expect(optional.filter((c) => c.clause === 'cites').map((c) => c.statement).sort()).toEqual(
      ['undecided evidence', ...declarations.filter((d) => d !== 'citation')].sort(),
    );
    expect(optional.filter((c) => c.clause !== 'rationale' && c.clause !== 'cites').map((c) => `${c.statement} / ${c.clause}`).sort()).toEqual(
      [
        // R-LANG-5
        'library / nonclinical',
        // Several files (R-FILE-1, R-FILE-9)
        'library / parts',
        'include / called',
        'citation / quote line',
        'evidence / ask',
        'codesystem / version',
        'valueset / version',
        'finding / heading',
        'finding / urgency',
        // Language improvements design, section 10
        'recommendation / overrides',
        'covers / not a rule',
        // Care-plan shape design
        'node / stop when',
        'node / recommend',
        // Named timeframes, R-PREG-1, R-PREG-4, R-PREG-5 and R-PREG-11
        'period / one for each',
        'period / ends on',
        'period / check visits',
        'evidence / during',
        'reading / during',
        'event / during',
        // Disagreement handling, R-DIS-1
        'evidence / use',
        // Clinical vocabulary design, R-TIME-5
        'evidence / current within',
        // Time addendum, R-EARLY-1
        'evidence / counts from',
        'evidence / not within',
        // Care-plan shape design, R-SHAPE-21: exactly one of the two, which rules.ts checks
        'recommendation / indicated when',
        'recommendation / indicated by routes',
        'reading / counts from',
        'reading / not within',
        // Clinical vocabulary design, R-READ-1, R-READ-8, R-EVT-1; time addendum, R-DUE-1 (P1.8b)
        'reading / ask',
        'reading / value',
        'reading / advances daily',
        'reading / reaches',
        'reading / current within',
        'event / ask',
        // Clinical vocabulary design, 7.2 (P6.35)
        'medication / dose',
        'medication / route',
        'medication / note',
        // Clinical vocabulary design, 7.2 (P6.39)
        'medication / drug in',
        'medication / frequency',
        'medication / duration',
      ].sort(),
    );
  });

  it('requires version on the library, and direction and strength on a recommendation', () => {
    expect(state('library', 'version')).toEqual(['required']);
    expect(state('recommendation', 'direction')).toEqual(['required']);
    expect(state('recommendation', 'strength')).toEqual(['required']);
  });

  it('lets only quote line, not a rule, stop when, recommend, not within and starts repeat', () => {
    expect(CLAUSES.filter((c) => c.repeats).map((c) => `${c.statement} / ${c.clause}`).sort()).toEqual(
      ['citation / quote line', 'covers / not a rule', 'node / recommend', 'node / stop when', 'evidence / not within', 'reading / not within', 'period / starts'].sort(),
    );
  });
});
