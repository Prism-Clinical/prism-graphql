import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { caseScenario } from '../support/scenario';
import { compileText, experimentalNeedIdentity } from '../../index';
import { parseProgram } from '../../text/parse';
import { executeTyped } from '../support/typed-records';

// P2.12: the one section for the definitions (R-DEF-1, R-DEF-2, R-DEF-6).

const HEADER = "ppl 2\nlibrary X version '1'\n";
/** Diagnostics of a body as `CODE line:column message`, lines counted in the whole program. */
const errors = (body: string) =>
  parseProgram(HEADER + body, 'x.ppl').diagnostics.map(
    (d) => `${d.code} ${d.span.start.line}:${d.span.start.column}${d.related ? ` (first ${d.related.start.line}:${d.related.start.column})` : ''} ${d.message}`,
  );
const span = (line: number, from: number, to: number) => ({ file: 'x.ppl', start: { line, column: from }, end: { line, column: to } });
const HOLDS = 'codesystem, valueset, expansion, citation and period';
const outside = (line: number, what: string) => `SYNTAX_ERROR ${line}:1 ${what} belongs in the definitions section. Move it into definitions { … }, the one place for every ${HOLDS}.`;
const inside = (place: string, word: string) =>
  `SYNTAX_ERROR ${place} '${word}' does not belong in the definitions section, which holds only ${HOLDS}. Move this statement out of its braces.`;

describe('the example of the card', () => {
  const source =
    `${HEADER}definitions {\n  codesystem "Demo": 'demo-cs'\n  valueset "Alarm codes": 'trial-vs/gerd-alarm' version '0'\n` +
    `  expansion "Alarm codes" covers "Demo" codes { 'dysphagia' from "Demo" }\n  citation "GERD 104-110" file 'gerd.md' sha256 '…' lines 104 to 110\n}\n`;
  const { tree, diagnostics } = parseProgram(source, 'x.ppl');

  it('is read with nothing to report, and the tree ends at the closing brace', () => {
    expect(diagnostics).toEqual([]);
    expect(tree!.span).toEqual({ file: 'x.ppl', start: { line: 1, column: 1 }, end: { line: 8, column: 2 } });
  });

  it('gives one flat list of four statements, with exact nodes: the section itself leaves no node', () => {
    expect(tree!.statements).toEqual([
      {
        kind: 'codesystem',
        span: span(4, 3, 31),
        name: { span: span(4, 14, 20), value: 'Demo' },
        id: { span: span(4, 22, 31), value: 'demo-cs' },
        version: null,
        rationale: null,
        cites: [],
      },
      {
        kind: 'valueset',
        span: span(5, 3, 60),
        name: { span: span(5, 12, 25), value: 'Alarm codes' },
        id: { span: span(5, 27, 48), value: 'trial-vs/gerd-alarm' },
        version: { span: span(5, 57, 60), value: '0' },
        rationale: null,
        cites: [],
      },
      {
        kind: 'expansion',
        span: span(6, 3, 74),
        valueset: { span: span(6, 13, 26), value: 'Alarm codes' },
        covers: [{ span: span(6, 34, 40), value: 'Demo' }],
        codes: [{ span: span(6, 49, 72), code: { span: span(6, 49, 60), value: 'dysphagia' }, system: { span: span(6, 66, 72), value: 'Demo' } }],
        rationale: null,
        cites: [],
      },
      {
        kind: 'citation',
        span: span(7, 3, 69),
        name: { span: span(7, 12, 26), value: 'GERD 104-110' },
        file: { span: span(7, 32, 41), value: 'gerd.md' },
        sha256: { span: span(7, 49, 52), value: '…' },
        lines: { span: span(7, 53, 69), from: { span: span(7, 59, 62), value: 104 }, to: { span: span(7, 66, 69), value: 110 } },
        quotes: [],
        rationale: null,
      },
    ]);
  });

  it('keeps the statements in the order written when the section stands between other statements', () => {
    const mixed = parseProgram(`${HEADER}define "A": true\ndefinitions {\n  valueset "V": 'v'\n  codesystem "D": 'd'\n}\napplicability "S": true\n`, 'x.ppl');
    expect(mixed.diagnostics).toEqual([]);
    expect(mixed.tree!.statements.map((s) => s.kind)).toEqual(['define', 'valueset', 'codesystem', 'applicability']);
  });
});

describe('a statement on the wrong side of the braces', () => {
  it('reports each definition outside the section once, at its first word, and says to move it in', () => {
    expect(errors(`codesystem "D": 'd'\nvalueset "V": 'v'\nexpansion "V" covers "D" codes none\ncitation "C" file 'f' sha256 'x' lines 1 to 2\ndefine "A": true\n`)).toEqual([
      outside(3, 'A codesystem'),
      outside(4, 'A valueset'),
      outside(5, 'An expansion'),
      outside(6, 'A citation'),
    ]);
  });

  it('reports a definition outside when the program also has a section', () => {
    expect(errors(`definitions { codesystem "D": 'd' }\nvalueset "V": 'v'\n`)).toEqual([outside(4, 'A valueset')]);
  });

  it('gives the diagnostic the span of the first word and the name of the definition', () => {
    const [diagnostic] = parseProgram(`${HEADER}valueset "V": 'v'\n`, 'x.ppl').diagnostics;
    expect(diagnostic).toMatchObject({ code: 'SYNTAX_ERROR', severity: 'error', rule: 'V', span: span(3, 1, 9) });
  });

  it('reports any other statement inside the section once, at its first word, and says it belongs outside', () => {
    expect(errors(`definitions {\n  codesystem "D": 'd'\n  define "A": true\n  applicability "S": true\n  root "R" when "A" { }\n}\n`)).toEqual([
      inside('5:3', 'define'),
      inside('6:3', 'applicability'),
      inside('7:3', 'root'),
    ]);
  });

  it('a broken statement inside the section is reported for what is broken in it, once', () => {
    expect(errors(`definitions {\n  codesystem "D": 'd'\n  define "A": and\n}\n`)).toEqual(["SYNTAX_ERROR 5:15 Expected a condition after ':', but found 'and'."]);
  });
});

describe('the section itself', () => {
  it('a second section is REPEATED_CLAUSE at its word, and names the first', () => {
    const body = `definitions { codesystem "D": 'd' }\ndefine "A": true\ndefinitions { valueset "V": 'v' }\n`;
    expect(errors(body)).toEqual(['REPEATED_CLAUSE 5:1 (first 3:1) A program has one definitions section, and this is a second. The first is on line 3. Move what is here into it.']);
    const [diagnostic] = parseProgram(HEADER + body, 'x.ppl').diagnostics;
    // The section is inside no statement, so the diagnostic names none.
    expect(diagnostic).toMatchObject({ span: span(5, 1, 12), related: span(3, 1, 12), rule: null });
  });

  it('a section written inside the section is a second one too', () => {
    expect(errors(`definitions { definitions { codesystem "D": 'd' } }\n`).map((e) => e.slice(0, 34))).toEqual(['REPEATED_CLAUSE 3:15 (first 3:1) A']);
  });

  it('an empty section is an error, from its word to its closing brace', () => {
    expect(errors('definitions { }\ndefine "A": true\n')).toEqual(['SYNTAX_ERROR 3:1 This definitions section is empty. A program that defines nothing leaves the section out.']);
    expect(parseProgram(`${HEADER}definitions {\n}\n`, 'x.ppl').diagnostics[0]!.span).toEqual({ file: 'x.ppl', start: { line: 3, column: 1 }, end: { line: 4, column: 2 } });
  });

  it('a program that defines nothing leaves the section out', () => {
    expect(errors('define "A": true\n')).toEqual([]);
  });

  it('a section that is never closed gives one error at its opening brace, and the statements after it are still read', () => {
    expect(errors(`definitions {\n  codesystem "D": 'd'\ndefine "A": and\ndefine "B": true\n`)).toEqual([
      "SYNTAX_ERROR 3:13 This definitions section is never closed. Close it with '}' after its last definition.",
      "SYNTAX_ERROR 5:13 Expected a condition after ':', but found 'and'.",
    ]);
    expect(errors(`definitions {\n  codesystem "D": 'd'\ndefine "A": true\n`)).toHaveLength(1);
  });

  it('the word without its brace is one error that shows the form', () => {
    expect(errors('definitions\ndefine "A": true\n')).toEqual(["SYNTAX_ERROR 3:1 Expected '{' after 'definitions'. The section is written definitions { … }."]);
  });

  it('stands only after the library line and its clauses', () => {
    expect(errors(`definitions { codesystem "D": 'd' }\nnonclinical\n`)).toEqual(["SYNTAX_ERROR 4:1 Expected a new statement after 'd', but found 'nonclinical'."]);
    expect(errors(`nonclinical\nrationale 'why'\ndefinitions { codesystem "D": 'd' }\n`)).toEqual([]);
  });

  it("'definitions' is a word of the language: a name spelled so needs double quotes (R-LANG-12)", () => {
    expect(errors('define definitions: true\n')).toEqual(["SYNTAX_ERROR 3:8 'definitions' is a word of the language, so it cannot be a name unless it is in double quotes."]);
    expect(errors('define "definitions": true\n')).toEqual([]);
  });
});

describe('recovery inside the section', () => {
  it('an error in one definition does not hide the errors in the next ones', () => {
    expect(errors(`definitions {\n  codesystem "D" 'd'\n  valueset "V" 'v'\n  citation "C" page 4\n  expansion "V" covers "D" codes none\n}\ndefine "A": and\n`)).toEqual([
      "SYNTAX_ERROR 4:18 Expected ':' after \"D\", but found 'd'.",
      "SYNTAX_ERROR 5:16 Expected ':' after \"V\", but found 'v'.",
      "SYNTAX_ERROR 6:16 Expected 'file', 'lines', 'quote' or 'sha256' after \"C\", but found 'page'.",
      "SYNTAX_ERROR 9:13 Expected a condition after ':', but found 'and'.",
    ]);
  });

  it('clause errors of two definitions are both reported', () => {
    expect(errors(`definitions {\n  citation "C" file 'f'\n  valueset "V": 'v' rationale 'a' rationale 'b'\n}\n`).map((e) => e.split(' ').slice(0, 2).join(' '))).toEqual([
      'MISSING_CLAUSE 4:3',
      'MISSING_CLAUSE 4:3',
      'REPEATED_CLAUSE 5:35',
    ]);
  });
});

describe('order never matters (R-DL-4)', () => {
  const LIB = join(__dirname, '../../..');
  const source = readFileSync(join(LIB, 'src/__tests__/programs/schematic.ppl'), 'utf8');
  const section = /definitions \{\n([\s\S]*?)\n\}\n/u.exec(source)!;
  const definitions = section[1]!.split('\n');
  const rest = source.replace(section[0], '');
  const headerEnd = rest.indexOf('\napplicability');
  const [header, statements] = [rest.slice(0, headerEnd + 1), rest.slice(headerEnd + 1)];
  const written = (lines: readonly string[]) => `definitions {\n${lines.join('\n')}\n}\n`;
  const VARIANTS: Record<string, string> = {
    'as written': source,
    'the section first, its definitions in reverse': `${header}${written([...definitions].reverse())}${statements}`,
    'the section last': `${header}${statements}${written(definitions)}`,
    'the section last, its definitions in reverse': `${header}${statements}${written([...definitions].reverse())}`,
    'the section in the middle': `${header}${statements.replace('\ndefine ', `\n${written(definitions)}define `)}`,
  };
  const POSITIONS = new Set(['location', 'locations', 'source', 'trace']);
  const plain = (value: unknown): unknown => JSON.parse(JSON.stringify(value, (key, v) => (POSITIONS.has(key) ? undefined : v)));
  const scenarios = readdirSync(join(LIB, 'try/scenarios')).filter((f) => f.endsWith('.pplcase') && !f.startsWith('preview-')).sort().map((f) => caseScenario(join(LIB, 'try/scenarios', f)));
  /** What a program comes to: its package without places, the identity of each need with its contract digest, and its results. */
  const outcome = (text: string) => {
    const compiled = compileText(text, 'schematic.ppl');
    if (compiled.outcome !== 'Compiled') throw new Error(JSON.stringify(compiled.diagnostics));
    const pkg = compiled.package;
    const queries = pkg.declarations.filter((d: { kind: string }) => d.kind === 'EvidenceQuery').map((d: { id: string }) => d.id);
    return {
      package: plain(pkg),
      identities: queries.map((query: string) => experimentalNeedIdentity({ package: pkg, query, subject: 'p1', contextEpisode: { known: 'E1' }, contextEncounter: { known: 'N1' } } as never)),
      results: scenarios.map((s) =>
        plain(
          executeTyped(pkg, {
            subject: s.context.subject,
            revisions: s.records,
            retractions: s.retractions,
            contextEncounter: s.context.encounter,
            contextEpisode: s.context.episode,
            snapshot: { id: s.snapshot, coverage: s.coverage, failures: s.failures, rejectedItems: s.rejectedItems },
          } as never),
        ),
      ),
    };
  };
  const expected = outcome(source);

  it('the comparison is not empty: three definitions, one need with a digest, four different results', () => {
    expect(definitions).toHaveLength(3);
    expect(new Set(Object.values(VARIANTS)).size).toBe(5);
    expect(JSON.stringify(expected.identities)).toMatch(/[0-9a-f]{64}/u);
    expect(new Set(expected.results.map((r) => JSON.stringify(r))).size).toBe(4);
  });

  it.each(Object.keys(VARIANTS))('%s: the same package, the same digests and the same results', (name) => {
    expect(outcome(VARIANTS[name]!)).toEqual(expected);
  });
});
