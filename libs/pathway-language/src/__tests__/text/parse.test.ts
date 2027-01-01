import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseProgram } from '../../text/parse';

const programsDir = join(__dirname, '../programs');
const spec = readFileSync(join(programsDir, 'spec.ppl'), 'utf8');
const HEADER = "ppl 2\nlibrary X version '1'\n";

const parse = (text: string) => parseProgram(text, 'x.ppl').diagnostics;
/** Diagnostics of a program body, as `line:column message`, with lines counted from the body's first line. */
const errors = (body: string) =>
  parse(HEADER + body).map((d) => `${d.span.start.line - 2}:${d.span.start.column} ${d.message}`);

describe('parseProgram', () => {
  it.each(readdirSync(programsDir).filter((file) => file.endsWith('.ppl')).sort())('reads %s with no diagnostics and gives a tree', (file) => {
    const { tree, diagnostics } = parseProgram(readFileSync(join(programsDir, file), 'utf8'), file);
    expect(diagnostics).toEqual([]);
    expect(tree).not.toBeNull();
  });

  it('T5: three errors in three statements give three diagnostics, each on its own line', () => {
    const body = [
      'define "A": and "B"',
      'define "Fine": "B" definitions {',
      'valueset "V" \'no colon\' }',
      'recommendation "R" action education',
      'define "Also fine": not "B"',
    ].join('\n');
    expect(parse(HEADER + body)).toEqual([
      {
        code: 'SYNTAX_ERROR',
        severity: 'error',
        span: { file: 'x.ppl', start: { line: 3, column: 13 }, end: { line: 3, column: 16 } },
        rule: 'A',
        message: "Expected a condition after ':', but found 'and'.",
      },
      {
        code: 'SYNTAX_ERROR',
        severity: 'error',
        span: { file: 'x.ppl', start: { line: 5, column: 14 }, end: { line: 5, column: 24 } },
        rule: 'V',
        message: "Expected ':' after \"V\", but found 'no colon'.",
      },
      {
        code: 'SYNTAX_ERROR',
        severity: 'error',
        span: { file: 'x.ppl', start: { line: 6, column: 36 }, end: { line: 6, column: 36 } },
        rule: 'R',
        message: "Expected text in single quotes after 'education', but the statement ends here.",
      },
    ]);
  });

  it('gives one diagnostic for a missing ")", not one for every later statement', () => {
    expect(errors('define "A": ("B" and "C"\ndefine "D": "B"\ndefine "E": ("B")\n')).toEqual([
      "1:25 Expected ')' after \"C\", but the statement ends here.",
    ]);
  });

  it('gives one diagnostic for an empty file', () => {
    for (const empty of ['', '\n\n', '// nothing\n', '\uFEFF']) {
      expect(parse(empty)).toEqual([
        {
          code: 'SYNTAX_ERROR',
          severity: 'error',
          span: { file: 'x.ppl', start: { line: 1, column: 1 }, end: { line: 1, column: 1 } },
          rule: null,
          message: "The file is empty. A program starts with 'ppl' and the language version.",
        },
      ]);
    }
  });

  it('places the error of a statement that ends too early at its end, and reads the next one normally [PSC A14]', () => {
    expect(errors('define "A": "B" and\ndefine "C": "D"\n')).toEqual([
      "1:20 Expected a condition after 'and', but the statement ends here.",
    ]);
    expect(errors('define "A": "B" and // why\n\n\ndefine "C": "D"\n')).toEqual([
      "1:20 Expected a condition after 'and', but the statement ends here.",
    ]);
  });

  describe('a line that ends inside a string or quoted name [PSC A15]', () => {
    const recommendation = (label: string, excluded: string) =>
      [
        'recommendation "R"',
        `  action education ${label}`,
        '  indicated when "A"',
        '  requires none',
        `  excluded when ${excluded}`,
        "  safety 's' version '0'",
        '  review clinician',
        '',
      ].join('\n');
    const unclosed = (column: number) =>
      `2:${column} This text is not closed before the end of its line. Text and quoted names must stay on one line; write \\n for a line break.`;

    it('gives one error at the opening quote', () => {
      expect(errors(recommendation("'Eat smaller meals", '"B"'))).toEqual([unclosed(20)]);
      expect(parse(HEADER + recommendation("'Eat smaller meals", '"B"'))[0]).toMatchObject({
        code: 'SYNTAX_ERROR',
        rule: 'R',
        span: { start: { line: 4, column: 20 }, end: { line: 4, column: 21 } },
      });
    });

    it('still reads an "excluded when" clause three lines later', () => {
      expect(errors(recommendation("'Eat smaller meals", 'and'))).toEqual([
        unclosed(20),
        "5:17 Expected a condition or 'none' after 'when', but found 'and'.",
      ]);
    });

    it('covers quoted names, a quote at the very end of the line or file, and a trailing backslash', () => {
      expect(errors('define "A: "B"\ndefine "C": "D"\n')).toHaveLength(2); // the second quote of line 1 opens "B", the third is left open
      expect(errors('define "A": "B\ndefine "C": "D"\n')).toEqual([unclosed(13).replace('2:', '1:')]);
      expect(errors("definitions { valueset \"V\": '\n}\ndefine \"C\": \"D\"\n")).toEqual([unclosed(29).replace('2:', '1:')]);
      expect(errors("definitions { valueset \"V\": 'abc\\\n}\ndefine \"C\": \"D\"\n")).toEqual([unclosed(29).replace('2:', '1:')]);
      expect(errors('define "C": "D')).toEqual([unclosed(13).replace('2:', '1:')]);
      expect(errors('define "C": "D\r\ndefine "E": "F"\r\n')).toEqual([unclosed(13).replace('2:', '1:')]);
    });

    it('keeps escaped quotes inside one string', () => {
      expect(errors("definitions { valueset \"V\": 'it\\'s'\ncodesystem \"E\": 'a\\\\' rationale 'b' }\ndefine \"a\\\"b\": \"B\"\n")).toEqual([]);
    });
  });

  it('says to quote a name that begins with after, before, less or more directly after "or" [PSC D5]', () => {
    for (const word of ['after', 'before', 'less', 'more']) {
      expect(errors(`define "A": "a" or ${word}1\ndefine "C": "D"\n`)).toEqual([
        `1:17 'or ${word}' is read as one word, so a name that begins with '${word}' cannot follow 'or' unless it is in double quotes.`,
      ]);
    }
    expect(errors('define "A": "a" or "after1"\n')).toEqual([]);
  });

  it('uses plain words, not the generator\'s token names', () => {
    expect(errors('define "A":')).toEqual(["1:12 Expected a condition after ':', but the statement ends here."]);
    expect(errors('define : "B"')).toEqual(["1:8 Expected a name after 'define', but found ':'."]);
    expect(errors('definitions { citation "C" lines one to 2 }')).toEqual(["1:34 Expected a number after 'lines', but found 'one'."]);
    expect(errors('define "A": "B" "C"')).toEqual([
      "1:17 Expected a new statement after \"B\", but found \"C\".",
    ]);
    expect(errors('definitions { citation "C" page 4 }')).toEqual([
      "1:28 Expected 'file', 'lines', 'quote' or 'sha256' after \"C\", but found 'page'.",
    ]);
    expect(parse('library X')).toMatchObject([{ message: "Expected 'ppl' at the start of the file, but found 'library'." }]);
    expect(parse('ppl 2\ndefine "A": "B"')).toMatchObject([
      { message: "Expected 'library' or 'part' after '2', but the header ends here.", span: { start: { line: 1, column: 6 } } },
    ]);
  });

  it('reports a character that is not part of the language, once for its statement', () => {
    expect(errors('define "A": "B" # ; "C"\ndefine "C": "D"\n')).toEqual(["1:17 The character '#' cannot be used here."]);
  });

  it('reports a comment that is never closed', () => {
    expect(errors('define "A": "B"\n/* left open\ndefine "C": "D"\n')).toEqual(['2:1 This comment is never closed. Close it with */.']);
  });

  it('stops at the source checks when they fail', () => {
    expect(parse(`${HEADER}define "A": and \u202E`).map((d) => d.code)).toEqual(['HIDDEN_CHARACTER']);
  });

  it('gives the same positions with Windows line endings and with a byte-order mark', () => {
    const body = `${HEADER}define "A": and\ndefine "💊": "B" "C"\ndefinitions { valueset "V": 'open\n}\n`;
    const expected = parse(body);
    expect(expected.map((d) => `${d.span.start.line}:${d.span.start.column}`)).toEqual(['3:13', '4:17', '5:29']);
    expect(parse(body.replace(/\n/g, '\r\n'))).toEqual(expected);
    expect(parse(`\uFEFF${body}`)).toEqual(expected);
  });

  it('does not hang on thousands of mistakes', () => {
    // Listed one by one up to 100; the next one says how many follow (P1.10 follow-up).
    expect(parse(HEADER + 'define "A": and\n'.repeat(5_000))).toHaveLength(101);
    expect(parse(HEADER + "'\n".repeat(20_000))).toHaveLength(101);
    expect(parse(HEADER + '#'.repeat(20_000))).toHaveLength(1);
    expect(parse(`${HEADER}define "A": ${'"B" and '.repeat(10_000)}"C"`)).toEqual([]);
  }, 30_000);

  it('never throws and never shows a token name, wherever the spec example is cut or damaged', () => {
    const generatorWords = /IDENTIFIER|STRING|NUMBER|T__|EOF|mismatched|viable|extraneous|undefined|null/;
    for (let cut = 0; cut < spec.length; cut += 5) {
      for (const text of [spec.slice(0, cut), `${spec.slice(0, cut)})${spec.slice(cut + 1)}`]) {
        const { tree, diagnostics } = parseProgram(text, 'spec.ppl');
        if (diagnostics.some((d) => d.code === 'SYNTAX_ERROR')) expect(tree).toBeNull();
        for (const d of diagnostics) expect(d.message).not.toMatch(generatorWords);
      }
    }
  }, 30_000);
});
