import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseProgram } from '../../text/parse';
import { checkSource } from '../../text/source';
import type { DefineNode } from '../../text/tree';

/**
 * P1.10: the strictness rules the owner approved on 2026-12-31 (R-LANG-6, R-LANG-7, R-LANG-16, R-LANG-17,
 * R-TIME-5, R-EVT-1), and four small repairs from the second phase 1 review.
 */

const HEADER = "ppl 2\nlibrary X version '1'\n";
const parse = (body: string) => parseProgram(HEADER + body, 'x.ppl');
/** Diagnostics of a program body as `CODE line:column message`, lines counted from the body's first line. */
const errors = (body: string) => parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column} ${d.message}`);
/** The same without the message. */
const places = (body: string) => errors(body).map((e) => e.split(' ').slice(0, 2).join(' '));

const SELECT = [
  "policy 'p' version '1'",
  "records 'm/R' version '0.1'",
  "sources 's1', 's2'",
  'concept in "V"',
  "corrections 'c' version '1'",
  "admit episode same, encounter any, kind 'Documented'",
];
const block = (head: string, lines: readonly string[], extra: readonly string[], without: readonly string[]) =>
  `${head}\n  ${[...lines.filter((line) => !without.some((word) => line.startsWith(word))), ...extra].join('\n  ')}\n`;
type Make = (extra?: readonly string[], without?: readonly string[]) => string;
const evidence: Make = (extra = [], without = []) => block('evidence "E"', [...SELECT, "established when assertion = 'Y'", "refuted when assertion = 'N'"], extra, without);
const reading: Make = (extra = [], without = []) => block('reading "G"', [...SELECT, 'unit days step 1 day', 'use agreed'], extra, without);
const event: Make = (extra = [], without = []) => block('event "T"', [...SELECT, 'dated by completed', 'use latest', 'elapsed days'], extra, without);
const RECOMMENDATION = [
  "action education 'Eat'",
  'direction for',
  'strength none',
  'indicated when "D"',
  'requires none',
  'excluded when none',
  "safety 's' version '0'",
  'review clinician',
];
const recommendation: Make = (extra = [], without = []) => block('recommendation "R"', RECOMMENDATION, extra, without);

describe('invisible characters and unusual spaces (R-LANG-7)', () => {
  // One of each refused kind: control, zero-width, direction-changing, soft hyphen, no-break space, em space,
  // ideographic space, line separator, paragraph separator, Hangul filler, combining grapheme joiner, a tag character, braille blank.
  const REFUSED = ['\u0007', '\u200B', '\u202E', '\u00AD', '\u00A0', '\u2003', '\u3000', '\u2028', '\u2029', '\u3164', '\u034F', '\u{E0001}', '\u2800'];
  const hex = (character: string) => `U+${character.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;

  it.each(REFUSED.map((c) => [hex(c), c]))('refuses %s in a name, in text and in a comment, at its exact place', (code, character) => {
    const expected = (column: number) => [[`HIDDEN_CHARACTER 1:${column}-${column + 1} Hidden character ${code} is not allowed.`]];
    const found = (body: string) => [parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.line - 2}:${d.span.start.column}-${d.span.end.column} ${d.message}`)];
    expect(found(`define "A${character}B": true\n`)).toEqual(expected(10));
    expect(found(`define "A": true rationale 'a${character}b'\n`)).toEqual(expected(30));
    expect(found(`define "A": true // a${character}b\n`)).toEqual(expected(22));
    expect(found(`define "A": true /* ${character} */\n`)).toEqual(expected(21));
    expect(found(`define${character}"A": true\n`)).toEqual(expected(7));
    expect(parse(`define "A${character}B": true\n`).tree).toBeNull();
  });

  it('refuses a format character that is not among the ones normally not shown', () => {
    // U+FFF9, an interlinear annotation anchor: category Cf, and not Default_Ignorable_Code_Point.
    expect(errors("define \"A\": true rationale 'a\uFFF9b'\n")).toEqual(['HIDDEN_CHARACTER 1:30 Hidden character U+FFF9 is not allowed.']);
  });

  it('counts a character outside the basic plane as one column', () => {
    expect(errors(`define "A": true rationale '\u{1F600}\u{E0001}'\n`)).toEqual(['HIDDEN_CHARACTER 1:30 Hidden character U+E0001 is not allowed.']);
  });

  it('gives case files the same check, because it is in checkSource (R-CASE-12)', () => {
    expect(checkSource('case "a\u00A0b"\n', 'c.case').map((d) => [d.code, d.span.start.column])).toEqual([['HIDDEN_CHARACTER', 8]]);
  });

  it('refuses a tab inside a name or text, and accepts one between words and in a comment', () => {
    expect(errors('define "A\tB": true\n')).toEqual(['HIDDEN_CHARACTER 1:10 A tab is not allowed inside a name.']);
    expect(errors('define `A\tB`: true\n')).toEqual(['HIDDEN_CHARACTER 1:10 A tab is not allowed inside a name.']);
    expect(errors("define \"A\": true rationale 'a\tb'\n")).toEqual(['HIDDEN_CHARACTER 1:30 A tab is not allowed inside text. Write it as \\t.']);
    expect(errors('\tdefine\t"A":\ttrue // a\tb\n\t/* a\tb */\n')).toEqual([]);
  });

  it('refuses the escaped form in a name, at the escape, and accepts it in text', () => {
    const inName = (escape: string, code: string) =>
      `The escape ${escape} writes the hidden character ${code}. A name cannot hold one, even as an escape, because two names could then look the same. Escapes like this are for text in single quotes.`;
    const spans = (body: string) => parse(body).diagnostics.map((d) => `${d.code} ${d.span.start.column}-${d.span.end.column} ${d.rule} ${d.message}`);
    expect(spans('define "A\\u00A0B": true\n')).toEqual([`HIDDEN_CHARACTER 10-16 A\u00A0B ${inName('\\u00A0', 'U+00A0')}`]);
    expect(spans('define "A\\u200BB": true\n')).toEqual([`HIDDEN_CHARACTER 10-16 A\u200BB ${inName('\\u200B', 'U+200B')}`]);
    expect(spans('define "A\\nB": true\n')).toEqual([`HIDDEN_CHARACTER 10-12 A\nB ${inName('\\n', 'U+000A')}`]);
    expect(spans('define "A\\tB": true\n')).toEqual([`HIDDEN_CHARACTER 10-12 A\tB ${inName('\\t', 'U+0009')}`]);
    expect(spans('define `A\\rB`: true\n').map((s) => s.slice(0, 22))).toEqual(['HIDDEN_CHARACTER 10-12']);
    expect(spans('define "A\\fB": true\n').map((s) => s.slice(0, 22))).toEqual(['HIDDEN_CHARACTER 10-12']);
    expect(spans('define "A\\uDB40\\uDC01B": true\n')).toEqual([`HIDDEN_CHARACTER 10-22 A\u{E0001}B ${inName('\\uDB40\\uDC01', 'U+E0001')}`]);
    // A name used, not declared.
    expect(spans('define "A": "B\\u00A0"\n').map((s) => s.slice(0, 22))).toEqual(['HIDDEN_CHARACTER 15-21']);
    // The tree is still built, as for any mistake found after parsing.
    expect(parse('define "A\\u00A0B": true\n').tree).not.toBeNull();

    for (const escape of ['\\u00A0', '\\u200B', '\\n', '\\t', '\\uDB40\\uDC01']) {
      const { tree, diagnostics } = parse(`define "A": true rationale 'A${escape}B'\n`);
      expect(diagnostics).toEqual([]);
      expect((tree!.statements[0] as DefineNode).rationale!.value).toHaveLength(escape.length > 6 ? 4 : 3);
    }
    // Ordinary characters written as escapes are fine in a name.
    expect(errors('define "A\\u0020\\u0042\\"": true\n')).toEqual([]);
  });

  it('accepts a byte-order mark first and refuses it anywhere else', () => {
    expect(parseProgram(`\uFEFF${HEADER}define "A": true\n`, 'x.ppl').diagnostics).toEqual([]);
    expect(errors('define "A": true\n\uFEFF')).toEqual(['HIDDEN_CHARACTER 2:1 Hidden character U+FEFF is not allowed.']);
    expect(places("define \"A\": true rationale 'a\uFEFFb'\n")).toEqual(['HIDDEN_CHARACTER 1:30']);
  });

  it('accepts an accented letter, as one character or with a combining mark, in a name and in text', () => {
    for (const letter of ['\u00E9', 'e\u0301']) {
      const { tree, diagnostics } = parse(`define "caf${letter}": true rationale 'caf${letter}'\n`);
      expect(diagnostics).toEqual([]);
      expect((tree!.statements[0] as DefineNode).name.value).toBe(`caf${letter}`);
    }
  });
});

describe('admit always states episode, encounter and kind (R-LANG-6)', () => {
  const missingAt = (line: number, part: string) => `MISSING_CLAUSE ${line}:3 This 'admit' has no '${part}'. An 'admit' always states the episode, the encounter and the kind.`;
  const starts = (body: string) => errors(body).map((e) => e.slice(0, e.indexOf('kind.') + 5));

  it.each([
    ['evidence', evidence, 9],
    ['reading', reading, 9],
    ['event', event, 10],
  ] as [string, Make, number][])('reports each part left out of the admit of %s, once, as MISSING_CLAUSE', (_kind, make, line) => {
    const missing = (part: string) => missingAt(line, part);
    expect(errors(make())).toEqual([]);
    expect(starts(make(["admit encounter any, kind 'K'"], ['admit']))).toEqual([missing('episode')]);
    expect(starts(make(["admit episode same, kind 'K'"], ['admit']))).toEqual([missing('encounter')]);
    expect(starts(make(['admit episode same, encounter any'], ['admit']))).toEqual([missing('kind')]);
    expect(starts(make(['admit kind none'], ['admit']))).toEqual([missing('episode'), missing('encounter')]);
    expect(starts(make(["admit episode any, kind 'K'"], ['admit']))).toEqual([missing('encounter')]);
    expect(errors(make(['admit kind none, encounter same, episode same'], ['admit']))).toEqual([]);
  });

  it('says how to write the part, spans the whole admit, and names the statement', () => {
    const body = evidence(['admit kind none'], ['admit']);
    const diagnostics = parse(body).diagnostics;
    expect(diagnostics.map((d) => d.message.split('kind. ')[1])).toEqual(["Write 'episode same', 'episode any' or 'episode earlier'.", "Write 'encounter same' or 'encounter any'."]);
    expect(diagnostics[0]).toMatchObject({ rule: 'E', span: { start: { line: 11, column: 3 }, end: { line: 11, column: 18 } } });
    expect(starts(evidence(['admit episode same, encounter any'], ['admit'])).length).toBe(1);
    expect(errors(evidence(['admit episode same, encounter any'], ['admit']))[0]).toMatch(/Write 'kind' and the kinds of record that count, or 'kind none'\.$/);
  });

  it('still reports a statement with no admit at all once, at its head', () => {
    expect(errors(evidence([], ['admit']))).toEqual(["MISSING_CLAUSE 1:1 This evidence has no 'admit' clause."]);
  });
});

describe('nothing empty (R-LANG-16)', () => {
  const name = (what: string) => `This name ${what}. A name needs at least one character that can be seen.`;
  const text = (what: string) =>
    `This text ${what}. Text needs at least one character that can be seen. If something is absent on purpose, write 'none' where the clause allows it, or leave an optional clause out.`;
  const EMPTY = 'is empty';
  const BLANK = 'holds only spaces or characters that cannot be seen';

  it('refuses an empty name and a name of spaces, once, at the name', () => {
    expect(errors('define "": true\n')).toEqual([`SYNTAX_ERROR 1:8 ${name(EMPTY)}`]);
    expect(errors('define " ": true\n')).toEqual([`SYNTAX_ERROR 1:8 ${name(BLANK)}`]);
    expect(errors('define ``: true\n')).toEqual([`SYNTAX_ERROR 1:8 ${name(EMPTY)}`]);
    expect(errors('define "A": ""\n')).toEqual([`SYNTAX_ERROR 1:13 ${name(EMPTY)}`]);
    expect(parse('define "": true\n').diagnostics[0]!.span).toEqual({ file: 'x.ppl', start: { line: 3, column: 8 }, end: { line: 3, column: 10 } });
  });

  it('refuses an empty library name', () => {
    const { diagnostics } = parseProgram("ppl 2\nlibrary \"\" version '1'\n", 'x.ppl');
    expect(diagnostics.map((d) => [d.code, d.span.start.line, d.span.start.column, d.message])).toEqual([['SYNTAX_ERROR', 2, 9, name(EMPTY)]]);
  });

  it.each([
    ['a rationale', "define \"A\": true rationale ''\n", '1:28'],
    ['a library version', null, '0:19'],
    ['an ask question', evidence(["ask clinician '' answers 'Y', 'N'"]), '10:17'],
    ['an answer', evidence(["ask clinician 'Q' answers '', 'N'"]), '10:29'],
    ['a label', "finding \"F\": \"D\" label ''\n", '1:24'],
    ['a heading', "finding \"F\": \"D\" label 'l' heading ''\n", '1:36'],
    ['a unit', reading(["unit '' step 1"], ['unit']), '9:8'],
    ['the unit of a quantity', "define \"A\": \"G\".quantity < 5 ''\n", '1:30'],
    ['a not a rule reason', "covers 'f.md' lines 1 to 9 not a rule lines 2 to 3 ''\n", '1:52'],
    ['a covered file', "covers '' lines 1 to 9\n", '1:8'],
    ['an ID', "definitions { valueset \"V\": '' }\n", '1:29'],
    ['a version', "definitions { valueset \"V\": 'v' version '' }\n", '1:41'],
    ['a source', evidence(["sources ''"], ['sources']), '9:11'],
    ['a kind', evidence(["admit episode same, encounter any, kind ''"], ['admit']), '9:43'],
    ['a criterion value', evidence(["established when assertion = ''"], ['established']), '9:32'],
    ['an action text', recommendation(["action education ''"], ['action']), '9:20'],
    ['a code', "definitions { expansion \"V\" covers \"C\" codes { '' from \"C\" } }\n", '1:48'],
    ['a citation file', "definitions { citation \"C\" file '' sha256 'x' lines 1 to 2 }\n", '1:33'],
    ['a quote', "definitions { citation \"C\" file 'f' sha256 'x' lines 1 to 2 quote line 1 '' }\n", '1:74'],
  ])('refuses %s that is empty, once, at the text', (_what, body, place) => {
    const found = body === null ? parseProgram("ppl 2\nlibrary X version ''\n", 'x.ppl').diagnostics.map((d) => `${d.code} 0:${d.span.start.column} ${d.message}`) : errors(body);
    expect(found).toEqual([`SYNTAX_ERROR ${place} ${text(EMPTY)}`]);
  });

  it('counts text of only spaces or only escaped invisible characters as empty', () => {
    expect(errors("define \"A\": true rationale '   '\n")).toEqual([`SYNTAX_ERROR 1:28 ${text(BLANK)}`]);
    expect(errors("define \"A\": true rationale '\\u00A0'\n")).toEqual([`SYNTAX_ERROR 1:28 ${text(BLANK)}`]);
    expect(errors("define \"A\": true rationale ' \\n\\t\\u200B\\uDB40\\uDC01'\n")).toEqual([`SYNTAX_ERROR 1:28 ${text(BLANK)}`]);
  });

  it("accepts '0', one letter, and text with spaces around what can be seen", () => {
    expect(errors("define \"A\": true rationale '0'\n")).toEqual([]);
    expect(errors("define \"A\": true rationale ' . '\n")).toEqual([]);
    expect(errors('define " a ": true\n')).toEqual([]);
  });

  it('reports a name that is only an escaped invisible character once, as the hidden character', () => {
    expect(places('define "\\u00A0": true\n')).toEqual(['HIDDEN_CHARACTER 1:9']);
  });

  it('reads a library name the same however it is quoted (R-LANG-11)', () => {
    for (const written of ['x.y.z', '"x.y".z', '"x.y.z"', 'x."y.z"']) {
      const { tree, diagnostics } = parseProgram(`ppl 2\nlibrary ${written} version '1'\n`, 'x.ppl');
      expect(diagnostics).toEqual([]);
      expect(tree!.library.name.value).toBe('x.y.z');
    }
  });
});

describe('nothing listed twice (R-LANG-17)', () => {
  const twice = (shown: string, list: string) => `${shown} is listed twice in '${list}'.`;

  it.each([
    ['sources', evidence(["sources 's1', 's2', 's1'"], ['sources']), evidence(["sources 's1', 's2'"], ['sources']), `9:23 ${twice("'s1'", 'sources')}`],
    ['kind', evidence(["admit episode same, encounter any, kind 'A', 'A'"], ['admit']), evidence(["admit episode same, encounter any, kind 'A', 'B'"], ['admit']), `9:48 ${twice("'A'", 'kind')}`],
    ['answers', evidence(["ask clinician 'Q' answers 'Y', 'Y'"]), evidence(["ask clinician 'Q' answers 'Y', 'N'"]), `10:34 ${twice("'Y'", 'answers')}`],
    [
      'settles',
      evidence(["ask clinician 'Q' answers 'Y', 'N' settles missing, invalid, missing"]),
      evidence(["ask clinician 'Q' answers 'Y', 'N' settles missing, invalid"]),
      `10:64 ${twice("'missing'", 'settles')}`,
    ],
    ['cites', 'define "A": true cites "C", "D", "C"\n', 'define "A": true cites "C", "D"\n', `1:34 ${twice('"C"', 'cites')}`],
    ['cites on a recommendation', recommendation(['cites "C", "C"']), recommendation(['cites "C", "D"']), `10:14 ${twice('"C"', 'cites')}`],
    [
      'codes',
      "definitions { expansion \"V\" covers \"C\" codes { 'a' from \"C\", 'b' from \"C\", 'a' from \"C\" } }\n",
      "definitions { expansion \"V\" covers \"C\", \"D\" codes { 'a' from \"C\", 'b' from \"C\", 'a' from \"D\" } }\n",
      `1:76 ${twice("'a' from \"C\"", 'codes')}`,
    ],
    ['covers', 'definitions { expansion "V" covers "C", "C" codes none }\n', 'definitions { expansion "V" covers "C", "D" codes none }\n', `1:41 ${twice('"C"', 'covers')}`],
    ['overrides', recommendation(['overrides "A", "B", "A"']), recommendation(['overrides "A", "B"']), `10:23 ${twice('"A"', 'overrides')}`],
    ['only one', 'only one "N": "A", "B", "A"\n', 'only one "N": "A", "B"\n', `1:25 ${twice('"A"', 'only one')}`],
    ['false when', 'known "K": "F" false when missing, missing\n', 'known "K": "F" false when missing, inadmissible\n', `1:36 ${twice("'missing'", 'false when')}`],
    [
      'only when',
      evidence(['use latest only when refuted follows established, refuted follows established']),
      evidence(['use latest only when refuted follows established, established follows refuted']),
      `10:53 ${twice("'refuted follows established'", 'only when')}`,
    ],
    ['requires', recommendation(['requires "A", "B", "A"'], ['requires']), recommendation(['requires "A", "B"'], ['requires']), `9:22 ${twice('"A"', 'requires')}`],
    ['excluded when', recommendation(['excluded when "A", "A"'], ['excluded']), recommendation(['excluded when "A", "B"'], ['excluded']), `9:22 ${twice('"A"', 'excluded when')}`],
  ])('refuses a repeat in %s once, at the second one, and accepts two different items', (_list, repeated, different, expected) => {
    expect(errors(repeated)).toEqual([`SYNTAX_ERROR ${expected}`]);
    expect(errors(different)).toEqual([]);
  });

  it('points to the first one, and reports a third at its own place', () => {
    const { diagnostics } = parse('only one "N": "A", "B", "A", "A"\n');
    expect(diagnostics.map((d) => [d.span.start.column, d.span.end.column, d.related?.start.column, d.related?.end.column, d.rule])).toEqual([
      [25, 28, 15, 18, 'N'],
      [30, 33, 15, 18, 'N'],
    ]);
  });

  it('compares what is written after escapes are read, and tells capitals apart', () => {
    expect(places('only one "N": "A", "\\u0041"\n')).toEqual(['SYNTAX_ERROR 1:20']);
    expect(places('only one "N": "A", A\n')).toEqual(['SYNTAX_ERROR 1:20']);
    expect(places('only one "N": "A", `A`\n')).toEqual(['SYNTAX_ERROR 1:20']);
    expect(places(evidence(["sources 's1', '\\u00731'"], ['sources']))).toEqual(['SYNTAX_ERROR 9:17']);
    expect(errors('only one "N": "A", "a"\n')).toEqual([]);
    expect(errors(evidence(["sources 's1', 'S1'"], ['sources']))).toEqual([]);
  });

  it('takes a code and its code system together', () => {
    expect(errors("definitions { expansion \"V\" covers \"C\", \"D\" codes { 'a' from \"C\", 'a' from \"D\" } }\n")).toEqual([]);
    expect(places("definitions { expansion \"V\" covers \"C\", \"D\" codes { 'a' from \"C\", '\\u0061' from \"\\u0043\" } }\n")).toEqual(['SYNTAX_ERROR 1:67']);
  });

  it('compares only plain names in requires and excluded when; a condition is not a list', () => {
    expect(errors('define "D": "A" and "A"\n')).toEqual([]);
    expect(errors('define "D": "A" or "A"\n')).toEqual([]);
    expect(errors(recommendation(['requires "A" and "B", "A" and "B"'], ['requires']))).toEqual([]);
    expect(errors(recommendation(['requires "A", not "A", "A" and "A"'], ['requires']))).toEqual([]);
    expect(errors(recommendation(['requires "A"', 'excluded when "A"'], ['requires', 'excluded']))).toEqual([]);
  });

  it('keeps the two refusals of known, and checks each list of a statement on its own', () => {
    expect(places('known "K": "F" false when conflicting, missing, missing\n')).toEqual(['SYNTAX_ERROR 1:27', 'SYNTAX_ERROR 1:49']);
    expect(errors(evidence(["ask clinician 'Q' answers 'missing', 'N' settles missing"]))).toEqual([]);
  });
});

describe('no current within on an event (R-TIME-5, R-EVT-1)', () => {
  it('refuses it at the clause, once, with a message that names .elapsed', () => {
    const { diagnostics } = parse(event(['current within 30 days']));
    expect(diagnostics.map((d) => [d.code, d.span.start.line - 2, d.span.start.column, d.span.end.column, d.rule])).toEqual([['SYNTAX_ERROR', 11, 3, 25, 'T']]);
    expect(diagnostics[0]!.message).toBe(
      `An event cannot have 'current within'. An event has two dates, when it happened and the date of its record, and nothing would say which one the limit uses. For "not too long ago", write a limit on '.elapsed' in a define, such as: define "Recent": "Event".elapsed <= 30 days`,
    );
  });

  it('refuses it whatever its unit, and the limit it suggests is accepted', () => {
    expect(places(event(['current within 2 hours']))).toEqual(['SYNTAX_ERROR 11:3']);
    expect(errors('define "Recent": "Event".elapsed <= 30 days\n')).toEqual([]);
  });

  it('still reads it on evidence and on a reading', () => {
    expect(errors(evidence(['current within 30 days']))).toEqual([]);
    expect(errors(reading(['current within 30 days']))).toEqual([]);
  });
});

describe('small repairs from the second review', () => {
  it('holds a reading in days or weeks, or in a UCUM unit, and in no other plain word (R-READ-2)', () => {
    const message = (word: string) => `A reading is held in 'days' or 'weeks', or in a UCUM unit in single quotes such as 'mm[Hg]'. '${word}' is neither.`;
    for (const word of ['years', 'months', 'hours', 'minutes', 'seconds', 'year', 'hour']) {
      expect(errors(reading([`unit ${word} step 1 day`], ['unit']))).toEqual([`SYNTAX_ERROR 9:8 ${message(word)}`]);
    }
    for (const unit of ['days step 1 day', 'weeks step 1 day', 'day step 1 week', "'mm[Hg]' step 1", "'h' step 1 'h'"]) {
      expect(errors(reading([`unit ${unit}`], ['unit']))).toEqual([]);
    }
    // The step: hours and minutes here; months, years and seconds are already refused by name, once.
    expect(errors(reading(['unit days step 1 hour'], ['unit']))).toEqual([`SYNTAX_ERROR 9:20 ${message('hour')}`]);
    expect(errors(reading(['unit days step 30 minutes'], ['unit']))).toEqual([`SYNTAX_ERROR 9:21 ${message('minutes')}`]);
    expect(places(reading(['unit days step 1 month'], ['unit']))).toEqual(['CQL_NOT_SUPPORTED 9:20']);
    expect(places(reading(['unit days step 1 second'], ['unit']))).toHaveLength(1);
  });

  it('reports a bad escape in a name once, in the three places that reported it twice', () => {
    expect(places('only one "N\\q": "A"\n')).toEqual(['SYNTAX_ERROR 1:1', 'SYNTAX_ERROR 1:12']);
    expect(places('reading "N": "R\\q" at "E"\n  use agreed\n')).toEqual(['SYNTAX_ERROR 1:16', 'SYNTAX_ERROR 2:3']);
    expect(places('define "D": "G\\q".quantity < 5 days\n')).toEqual(['SYNTAX_ERROR 1:15']);
    // The same three with an empty name.
    expect(places('only one "": "A"\n')).toEqual(['SYNTAX_ERROR 1:1', 'SYNTAX_ERROR 1:10']);
    expect(places('reading "N": "" at "E"\n  use agreed\n')).toEqual(['SYNTAX_ERROR 1:14', 'SYNTAX_ERROR 2:3']);
    expect(places('define "D": "".quantity < 5 days\n')).toEqual(['SYNTAX_ERROR 1:13']);
  });

  it('reads a rationale between the clauses of a citation', () => {
    const { tree, diagnostics } = parse("definitions { citation \"C\"\n  file 'f'\n  rationale 'why'\n  sha256 'x'\n  lines 1 to 2 }\n");
    expect(diagnostics).toEqual([]);
    expect(tree!.statements[0]).toMatchObject({ kind: 'citation', file: { value: 'f' }, sha256: { value: 'x' }, rationale: { value: 'why' } });
    expect(errors("definitions { citation \"C\" file 'f' sha256 'x' lines 1 to 2 rationale 'why' }\n")).toEqual([]);
    expect(places("definitions { citation \"C\" file 'f' rationale 'a' sha256 'x' rationale 'b' lines 1 to 2 }\n")).toEqual(['REPEATED_CLAUSE 1:62']);
    expect(errors("definitions { citation \"C\" file 'f' cites \"D\" sha256 'x' lines 1 to 2 }\n")).toEqual(["SYNTAX_ERROR 1:37 A citation cannot have 'cites'."]);
    expect(errors("definitions { citation \"C\" file 'f' rationale 'r' lines 1 to 2 }\n")).toEqual(["MISSING_CLAUSE 1:15 This citation has no 'sha256' clause."]);
  });

  it('lists at most 100 problems one by one, then says how many follow', () => {
    const unclosed = parseProgram(HEADER + "'\n".repeat(65_000), 'x.ppl').diagnostics;
    expect(unclosed).toHaveLength(101);
    // The header is cut short by the first quote, which is one more problem before them.
    expect(unclosed[99]!.message).toMatch(/^This text is not closed/);
    expect(unclosed[100]).toMatchObject({ code: 'SYNTAX_ERROR', span: { start: { line: 102, column: 1 } }, message: 'This file has 64901 more problems, from here on. They are not listed one by one.' });

    // Problems found after parsing are capped the same way, and the tree is still given.
    const repeats = parse(`only one "N": ${Array.from({ length: 300 }, () => '"A"').join(', ')}\n`);
    expect(repeats.tree).not.toBeNull();
    expect(repeats.diagnostics).toHaveLength(101);
    expect(repeats.diagnostics[100]!.message).toBe('This file has 199 more problems, from here on. They are not listed one by one.');
    // The closing line is not the 101st problem itself: it keeps only that problem's place.
    expect(repeats.diagnostics[100]).toMatchObject({ code: 'SYNTAX_ERROR', rule: null });
    expect(repeats.diagnostics[100]).not.toHaveProperty('related');
    const escapes = parse(`define "${'\\u200B'.repeat(300)}": true\n`).diagnostics;
    expect(escapes.map((d) => d.code).slice(99)).toEqual(['HIDDEN_CHARACTER', 'SYNTAX_ERROR']);

    // 101 are all listed: saying "1 more" would save nothing.
    const few = (n: number) => parse(`only one "N": ${Array.from({ length: n + 1 }, () => '"A"').join(', ')}\n`).diagnostics;
    expect(few(101).map((d) => d.message).filter((m) => m.startsWith('This file'))).toEqual([]);
    expect(few(101)).toHaveLength(101);
    expect(few(102)[100]!.message).toBe('This file has 2 more problems, from here on. They are not listed one by one.');
  });
});

describe('the programs in src/__tests__/programs', () => {
  const folder = join(__dirname, '../programs');
  it.each(readdirSync(folder).filter((file) => file.endsWith('.ppl')))('%s still parses with no error', (file) => {
    const { tree, diagnostics } = parseProgram(readFileSync(join(folder, file), 'utf8'), file);
    expect(diagnostics).toEqual([]);
    expect(tree).not.toBeNull();
  });
});
