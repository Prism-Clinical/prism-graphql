import { parseProgram } from '../../text/parse';

/** Repairs of the non-blocking findings of the end-of-phase-1 review (N2, N3, N4, N6 and two of N7). */

const HEADER = "ppl 2\nlibrary X version '1'\n";
const parse = (body: string) => parseProgram(HEADER + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:column rule message`, lines counted from the body's first line. */
const errors = (body: string) => parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column} ${d.rule} ${d.message}`);
const word = (text: string) => `'${text}' is a word of the language, so it cannot be a name unless it is in double quotes.`;

describe('a statement word written where a name belongs (N2)', () => {
  const WORDS = ['codesystem', 'valueset', 'expansion', 'citation', 'evidence', 'applicability', 'define', 'finding', 'recommendation', 'reading', 'event', 'known'];

  it.each(WORDS)('reports %s as the name of a define once, and says to quote it', (name) => {
    expect(errors(`define ${name}: true\ndefine "Z": true\n`)).toEqual([`SYNTAX_ERROR 1:8 null ${word(name)}`]);
  });

  it.each(WORDS)('reports %s as a condition once, with the name of the rule', (name) => {
    expect(errors(`define "D": ${name}\ndefine "Z": true\n`)).toEqual([`SYNTAX_ERROR 1:13 D ${word(name)}`]);
    expect(errors(`define "D": "A" and ${name}\n`)).toEqual([`SYNTAX_ERROR 1:21 D ${word(name)}`]);
  });

  it('reports it once in a list of names, after a clause word and in the header', () => {
    expect(errors('only one "N": event, "B"\n')).toEqual([`SYNTAX_ERROR 1:15 N ${word('event')}`]);
    expect(errors('define "D": true\n  cites known\ndefine "Z": true\n')).toEqual([`SYNTAX_ERROR 2:9 D ${word('known')}`]);
    expect(parseProgram("ppl 2\nlibrary define version '1'\n", 'x.ppl').diagnostics.map((d) => [d.span.start.line, d.span.start.column, d.message])).toEqual([[2, 9, word('define')]]);
  });

  it('gives the diagnostic the span of the word', () => {
    const [diagnostic] = parse('define "D": event\n').diagnostics;
    expect(diagnostic!.span).toEqual({ file: 'x.ppl', start: { line: 3, column: 13 }, end: { line: 3, column: 18 } });
  });

  it('still reports two statements that are each broken as two', () => {
    // The second statement has its name, so the word begins it.
    expect(errors('define "A": "B" and\ndefine "C": and\n').map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 1:20 A', 'SYNTAX_ERROR 2:13 C']);
    // The first statement is complete, so the second, which has no name, is reported on its own.
    expect(errors('define "A": true\ndefine : true\n').map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 2:8 null']);
    expect(errors('define "A": true\nevent\n').map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 2:6 null']);
  });

  it('joins the two only when the first ends where a name fits', () => {
    const places = (body: string) => errors(body).map((e) => e.split(' ').slice(0, 3).join(' '));
    // The first breaks before its end.
    expect(places('define "A": and and\nevent\n')).toEqual(['SYNTAX_ERROR 1:13 A', 'SYNTAX_ERROR 2:6 null']);
    // The first ends where text in single quotes fits, not a name.
    expect(places("finding \"F\": \"D\" label\nevent\n")).toEqual(['SYNTAX_ERROR 1:23 F', 'SYNTAX_ERROR 2:6 null']);
    // What follows begins a statement of another kind, which is reported on its own.
    expect(places('define "A": "B" and\nonly one : "A"\n')).toEqual(['SYNTAX_ERROR 1:20 A', 'SYNTAX_ERROR 2:10 null']);
    // What follows is not a statement word.
    expect(places('define "A": "B" and\nroot\n')).toEqual(['SYNTAX_ERROR 2:1 A']);
  });

  it('reads the statements after it', () => {
    expect(errors('define "D": event\ndefine "E": and\n').map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 1:13 D', 'SYNTAX_ERROR 2:13 E']);
  });
});

describe("'with' out of place (N3)", () => {
  it('is not called a CQL query in review with patient', () => {
    expect(errors("recommendation \"R\"\n  review with patient\n")).toEqual(["SYNTAX_ERROR 2:10 R Expected 'clinician' after 'review', but found 'with'."]);
  });

  it('is still called a query in a condition', () => {
    expect(parse('define "D": "A" with "B"\n').diagnostics.map((d) => [d.code, d.span.start.column])).toEqual([['CQL_NOT_SUPPORTED', 17]]);
  });
});

describe('a bad escape in the name of a declaration (N4)', () => {
  const BAD = '\\q is not an escape.';
  it.each([
    ['define "a\\q": true', 10],
    ['applicability "a\\q": true', 17],
    ["finding \"a\\q\": \"D\" label 'x'", 11],
    ['reading "a\\q": "G" at "T"', 11],
    ['root "a\\q" when "A" { }', 8],
    ['group "a\\q" { }', 9],
    ['known "a\\q": "F" false when missing', 9],
    ['only one "a\\q": "A", "B"', 12],
    ['sequence "a\\q": "A" after "B"', 12],
    ["undecided \"a\\q\": Boolean explains 'x'", 13],
    ['evidence "a\\q": undecided "U"', 12],
    ["definitions { valueset \"a\\q\": 'v' }", 26],
    ["definitions { codesystem \"a\\q\": 'c' }", 28],
    ['definitions { expansion "a\\q" covers "V" codes none }', 27],
    ["definitions { citation \"a\\q\" file 'f' sha256 'x' lines 1 to 2 }", 26],
  ])('is reported once for %s, with the name as the rule', (statement, column) => {
    const { diagnostics } = parse(`${statement}\n`);
    expect(diagnostics.map((d) => [d.code, d.span.start.column, d.rule, d.message.slice(0, BAD.length)])).toEqual([['SYNTAX_ERROR', column, 'aq', BAD]]);
  });

  it('is reported once in a statement that has other errors', () => {
    const escapes = (body: string) => parse(body).diagnostics.filter((d) => d.message.startsWith(BAD));
    expect(escapes('evidence "a\\q"\n')).toHaveLength(1);
    expect(escapes('event "a\\q"\n')).toHaveLength(1);
    expect(escapes('reading "a\\q"\n')).toHaveLength(1);
    expect(escapes('recommendation "a\\q"\n  review clinician\n')).toHaveLength(1);
  });
});

describe('a root that lost its first word (N6)', () => {
  it('gives one diagnostic when a group is inside one of its steps', () => {
    const body = 'define "D": true\n"R" when "A" {\n  stop when "M"\n  recommend "X"\n  step "S" when "L" {\n    group "Gr" { recommend "X" }\n    recommend "Y"\n  }\n}\nsequence "Sq": "T" after "U"\ndefine "E": and\n';
    expect(errors(body).map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 2:1 D', 'SYNTAX_ERROR 11:13 E']);
  });

  it('still reports a root inside the braces left open, and reads a group of roots after them', () => {
    const inner = 'define "D": true\n"R" when "A" {\n  group "Gr" { recommend "X" }\n  root "Inner" when "B" { }\n}\n';
    expect(errors(inner).map((e) => e.split(' ').slice(0, 2).join(' '))).toEqual(['SYNTAX_ERROR 2:1']);
    const after = 'define "D": true\n"R" when "A" {\n  recommend "X"\n}\ngroup "Top" { root "In" when "B" { recommend } }\n';
    expect(errors(after).map((e) => e.split(' ').slice(0, 3).join(' '))).toEqual(['SYNTAX_ERROR 2:1 D', 'SYNTAX_ERROR 5:46 Top']);
  });
});

describe('many hidden characters (N7)', () => {
  const hidden = (count: number) => parseProgram(`${HEADER}define "D": true // ${'\u202e'.repeat(count)}\n`, 'x.ppl').diagnostics;

  it('lists each one up to 100', () => {
    expect(hidden(3).map((d) => [d.code, d.span.start.column])).toEqual([
      ['HIDDEN_CHARACTER', 21],
      ['HIDDEN_CHARACTER', 22],
      ['HIDDEN_CHARACTER', 23],
    ]);
    expect(hidden(100)).toHaveLength(100);
    expect(hidden(100).at(-1)!.message).toBe('Hidden character U+202E is not allowed.');
  });

  it('lists the first 100 and then says how many more there are', () => {
    const diagnostics = hidden(5_000);
    expect(diagnostics).toHaveLength(101);
    expect(diagnostics.slice(0, 100).every((d) => d.message === 'Hidden character U+202E is not allowed.')).toBe(true);
    expect(diagnostics[100]).toEqual({
      code: 'HIDDEN_CHARACTER',
      severity: 'error',
      span: { file: 'x.ppl', start: { line: 3, column: 121 }, end: { line: 3, column: 122 } },
      rule: null,
      message: 'This file has 4900 more hidden or invalid characters, from here on. They are not listed one by one.',
    });
    expect(hidden(101).at(-1)!.message).toBe('This file has 1 more hidden or invalid character, from here on. They are not listed one by one.');
  });

  it('counts halves of character pairs with them, and keeps other diagnostics', () => {
    const text = `${HEADER}define "D": true // ${'\ud800 '.repeat(150)}\n${'('.repeat(600)}`;
    const { diagnostics } = parseProgram(text, 'x.ppl');
    expect(diagnostics.filter((d) => d.code === 'SOURCE_ENCODING')).toHaveLength(101);
    expect(diagnostics.filter((d) => d.code === 'NESTING_TOO_DEEP')).toHaveLength(1);
  });

  it('gives a file over the size limit a bounded number of diagnostics', () => {
    const { diagnostics } = parseProgram(HEADER + '\u202e'.repeat(200_000), 'x.ppl');
    expect(diagnostics[0]!.code).toBe('SOURCE_TOO_LARGE');
    expect(diagnostics).toHaveLength(102);
  });
});

describe('a line number too large to hold (N7)', () => {
  const LARGE = 'is too large. A line number must be a whole number that can be held exactly, at most 9007199254740991.';

  it('is an error in a citation and in covers', () => {
    expect(errors("definitions { citation \"C\"\n  file 'f'\n  sha256 'x'\n  lines 1 to 99999999999999999999999 }\n")).toEqual([`SYNTAX_ERROR 4:14 C The line number 99999999999999999999999 ${LARGE}`]);
    expect(errors("covers 'f' lines 9007199254740993 to 9007199254740993\n")).toEqual([
      `SYNTAX_ERROR 1:18 null The line number 9007199254740993 ${LARGE}`,
      `SYNTAX_ERROR 1:38 null The line number 9007199254740993 ${LARGE}`,
    ]);
  });

  it('accepts the largest number that is held exactly', () => {
    expect(errors("covers 'f' lines 9007199254740991 to 9007199254740991\n")).toEqual([]);
    expect(errors("covers 'f' lines 0009007199254740991 to 9007199254740991\n")).toEqual([]);
  });
});
