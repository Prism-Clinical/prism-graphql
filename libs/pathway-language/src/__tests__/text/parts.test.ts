import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as ts from 'typescript';
import * as library from '../../index';
import { parseProgram } from '../../text/parse';
import { partsOf } from '../../text/parts';
import type { PplDiagnostic } from '../../text/diagnostic';
import type { Position, Span } from '../../text/span';
import type { StatementNode } from '../../text/tree';
import * as queries from '../conformance/queries';
import { program } from '../support/programs';

/**
 * B1.1: the parts of a plan's text (R-BLD-1, 4, 21, 28). Expected values are worked out by hand from the card. Where
 * a node is expected, it is the node that `parseProgram` gives for the same text with the mistake put right on its
 * own line, so that every other statement keeps its place.
 */

type Result = ReturnType<typeof partsOf>;
const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";

// ---- Reading a span without the library's help -----------------------------------------------

/** Index in `text`, which has no byte-order mark. Columns count Unicode characters. */
function indexOf(text: string, { line, column }: Position): number {
  const lines = text.split('\n');
  const before = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  const characters = [...lines[line - 1]!];
  // One past the end of the line is allowed, and read as the end of the line: where a quote is never closed, the
  // parser counts the quote it adds.
  expect(column - 1).toBeLessThanOrEqual(characters.length + 1);
  return before + characters.slice(0, column - 1).join('').length;
}
/** Said of the definitions section itself, and so of no part. */
const ofTheSection = /^(Expected '\{' after 'definitions'\. The section|A program has one definitions section|This definitions section )/;
const bare = (text: string): string => text.replace(/^\uFEFF/, '');
const range = (text: string, span: Span): [number, number] => [indexOf(text, span.start), indexOf(text, span.end)];
const slice = (text: string, span: Span): string => bare(text).slice(...range(bare(text), span));

const partTexts = (text: string, result: Result): string[] => result.parts!.map((part) => slice(text, part.span));
/** `[text, part, where]` of each comment, in the order of the text. The card fixes no order for the list itself. */
const comments = (text: string, result: Result): unknown[] =>
  [...result.comments]
    .sort((a, b) => indexOf(bare(text), a.span.start) - indexOf(bare(text), b.span.start))
    .map((c) => [slice(text, c.span), c.part, c.where]);
/** `kind name`, or `broken name`. */
const outline = (result: Result): string[] => result.parts!.slice(1).map((part) => `${part.kind ?? 'broken'} ${part.name}`);

/** Every comment of a text whose quotes are all closed. Quoted text is stepped over, so that a `//` in it does not count. */
const writtenComments = (text: string): string[] =>
  (text.match(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\\n])*`|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g) ?? []).filter((found) => found.startsWith('/'));

/** What no part and no comment holds, without its white space. */
function leftOver(text: string, result: Result): string {
  const source = bare(text);
  const held = [...result.parts!, ...result.comments].map(({ span }) => range(source, span)).sort(([a], [b]) => a - b);
  let out = '';
  let at = 0;
  for (const [start, end] of held) {
    if (start > at) out += source.slice(at, start);
    at = Math.max(at, end);
  }
  return (out + source.slice(at)).replace(/\s/g, '');
}

/** What is true of every text that has parts, whatever is wrong in it. */
function check(text: string, result = partsOf(text, FILE)): Result {
  const source = bare(text);
  expect(result.diagnostics).toEqual(parseProgram(text, FILE).diagnostics);
  const parts = result.parts!;
  expect(parts).not.toBeNull();
  const places = parts.map((part) => range(source, part.span));
  parts.forEach((part, i) => {
    const [start, end] = places[i]!;
    expect(part.span.file).toBe(FILE);
    // In the order of the text, and no two over each other.
    expect(start).toBeLessThan(end);
    expect(start).toBeGreaterThanOrEqual(places[i - 1]?.[1] ?? 0);
    // From a word to a word.
    expect(source.slice(start, end)).toMatch(/^\S([\s\S]*\S)?$/);
    // It has the diagnostics inside its span. One at its very end ("the statement ends here") is inside.
    const inside = (d: PplDiagnostic): boolean => {
      const [from, to] = range(source, d.span);
      return start <= from && to <= end;
    };
    expect(part.diagnostics).toEqual(expect.arrayContaining(result.diagnostics.filter((d) => inside(d) && !ofTheSection.test(d.message))));
    for (const d of part.diagnostics) {
      expect(d.message).not.toMatch(ofTheSection);
      if (inside(d)) continue;
      // Or one of its own that stands just after it, at the latest at the first word of the next part.
      expect(part.kind).toBeNull();
      expect(range(source, d.span)[0]).toBeGreaterThanOrEqual(end);
      expect(range(source, d.span)[0]).toBeLessThanOrEqual(places[i + 1]?.[0] ?? source.length);
    }
    // A later form must not look fine when its part is not.
    if (part.kind === null) expect(part.diagnostics).not.toEqual([]);
    // A statement has both a kind and a node, and a broken part has neither.
    if (part.kind === 'header') expect([i, part.node]).toEqual([0, null]);
    else expect(part.node?.kind ?? null).toBe(part.kind);
  });
  // No mistake of a statement or of the header is lost.
  const own = parts.flatMap((part) => part.diagnostics);
  expect(own).toEqual(expect.arrayContaining(result.diagnostics.filter((d) => !ofTheSection.test(d.message))));
  for (const comment of result.comments) {
    const [start, end] = range(source, comment.span);
    const around = places.findIndex(([from, to]) => from < end && start < to);
    if (around >= 0) {
      expect([comment.where, comment.part]).toEqual(['inside', around]);
      // A part ends at its last word, so never with a comment.
      expect(places[around]![0]).toBeLessThan(start);
      expect(end).toBeLessThan(places[around]![1]);
    } else if (comment.part === null) {
      expect(start).toBeGreaterThanOrEqual(places.at(-1)![1]);
      expect(comment.span.start.line).toBeGreaterThan(parts.at(-1)!.span.end.line);
      expect(comment.where).toBe('before');
    } else if (comment.where === 'before') {
      // Before the next part, and not before a later one.
      expect(end).toBeLessThanOrEqual(places[comment.part]![0]);
      expect(start).toBeGreaterThanOrEqual(places[comment.part - 1]?.[1] ?? 0);
      // At the end of the line that the part before it ends on, it would belong to that part.
      const alone = comment.span.end.line < parts[comment.part]!.span.start.line && comment.span.start.line === comment.span.end.line;
      if (alone) expect(parts[comment.part - 1]?.span.end.line).not.toBe(comment.span.start.line);
    } else {
      expect(comment.where).toBe('same-line-after');
      expect(comment.span.start.line).toBe(parts[comment.part]!.span.end.line);
      expect(start).toBeGreaterThanOrEqual(places[comment.part]![1]);
      expect(start).toBeLessThan(places[comment.part + 1]?.[0] ?? Infinity);
    }
  }
  // Nothing is lost.
  expect(leftOver(text, result).replace(/definitions|[{}]/g, '')).toBe('');
  return result;
}

const treeOf = (text: string): readonly StatementNode[] => {
  const { tree, diagnostics } = parseProgram(text, FILE);
  expect(diagnostics).toEqual([]);
  return tree!.statements;
};

/** Each part but the broken ones has the node that it has in the text put right. `broken` counts from the first statement. */
function checkNodes(damaged: string, right: string, broken: readonly number[]): Result {
  const result = check(damaged);
  const statements = treeOf(right);
  expect(result.parts!.slice(1).map((part) => part.node)).toEqual(statements.map((node, i) => (broken.includes(i) ? null : node)));
  return result;
}

// ---- Every program of the tests ---------------------------------------------------------------

const testsDir = join(__dirname, '..');
const files = readdirSync(testsDir, { recursive: true }).map(String).sort();
const planFiles = files.filter((file) => file.endsWith('.ppl')).map((file) => [file, readFileSync(join(testsDir, file), 'utf8')] as const);

/** The plans written out whole in a test file: each string or template without a hole that begins with `ppl` and a number. */
const plansInCode = files
  .filter((file) => file.endsWith('.ts') && file !== join('text', 'parts.test.ts'))
  .flatMap((file) => {
    const found: [string, string][] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isStringLiteralLike(node) && /^\s*ppl \d+\s+\S/.test(node.text)) found.push([`${file} ${found.length + 1}`, node.text]);
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile(file, readFileSync(join(testsDir, file), 'utf8'), ts.ScriptTarget.Latest));
    return found;
  });
/** The plans that the shared test support puts together. */
const builtPlans: (readonly [string, string])[] = [
  ['support/programs', program()],
  ...Object.entries(queries).flatMap(([name, value]) => (typeof value === 'object' && value !== null && 'text' in value ? [[`conformance/queries ${name}`, String(value.text)] as const] : [])),
];
const everyPlan = [...planFiles, ...plansInCode, ...builtPlans];

describe('every program of the tests', () => {
  it('is really collected', () => {
    // A little under what there was on 2027-01-02: 34 files, 38 whole texts in code, 8 built ones, 472 statements in the sound ones.
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(plansInCode.length).toBeGreaterThanOrEqual(25);
    expect(builtPlans.length).toBeGreaterThanOrEqual(7);
    const sound = everyPlan.filter(([, text]) => parseProgram(text, FILE).diagnostics.length === 0);
    const statements = sound.flatMap(([, text]) => parseProgram(text, FILE).tree!.statements);
    expect(statements.length).toBeGreaterThanOrEqual(400);
    // The files hold few comments, so the plan below is the one that looks at them closely.
    expect(sound.flatMap(([, text]) => writtenComments(text)).length).toBeGreaterThan(0);
  });

  it.each(everyPlan)('%s: gives every statement and every comment, and loses nothing', (_name, text) => {
    const { tree, diagnostics } = parseProgram(text, FILE);
    if (['UNSUPPORTED_LANGUAGE_VERSION', 'HIDDEN_CHARACTER'].includes(diagnostics[0]?.code ?? '')) {
      expect(partsOf(text, FILE)).toMatchObject({ parts: null, diagnostics });
      return;
    }
    const result = check(text);
    expect(comments(text, result).map((c) => (c as string[])[0])).toEqual(writtenComments(text));
    // A plan with a mistake can have a tree too, such as one with a clause missing. Its words can all be read.
    if (tree === null) return;

    const [header, ...parts] = result.parts!;
    expect(header).toMatchObject({ kind: 'header', node: null });
    expect(parts.map((part) => part.node)).toEqual(tree.statements);
    expect(parts.map((part) => part.kind)).toEqual(tree.statements.map((node) => node.kind));
    parts.forEach(({ name, node }) => {
      if (node !== null && 'name' in node) expect(name).toBe(node.name.value);
    });
    // A brace is left over only with the word `definitions`. Every other brace is in a part.
    expect(['', 'definitions{}']).toContain(leftOver(text, result));
  });
});

// ---- One plan, looked at closely ---------------------------------------------------------------

// A recommendation with every clause it needs, so that only what a test changes is wrong.
const POUR = [
  'recommendation "Pour"',
  "  action education 'See http://tea.example /* not a comment */'",
  '  direction for /* c */',
  "  strength 'weak'",
  '  indicated by routes',
  '  requires none',
  '  excluded when none',
  '  safety none',
  '  review clinician',
].join('\n');
const MORNING = ['root "Morning" when "Kettle on" {', '  // in the root', '  step "Cup" when "Cup clean" { recommend "Pour" }', '  step "No cup" when not "Cup clean" { recommend "Pour" }', '}'].join('\n');
const TEA = `// top
ppl 2
library Tea version '1'
nonclinical // made up
include Shapes version '1'

// of the section
definitions {
  /* one */ codesystem "CS": 'cs' // after CS
  valueset "VS": 'vs/x' version '1'
  // last in the braces
}
// a
define "Kettle on": Shapes."Round" /* in */
  and not "Cold" // b
define "Cup clean": "Seen"
${POUR}
${MORNING}
define "Last": "Kettle on"

// the end
/* and
   more */
`;

describe('a sound plan', () => {
  it('is cut into its header and its statements, each from its first word to its last', () => {
    expect(treeOf(TEA)).toHaveLength(7);
    const result = check(TEA);
    expect(partTexts(TEA, result)).toEqual([
      "ppl 2\nlibrary Tea version '1'\nnonclinical // made up\ninclude Shapes version '1'",
      `codesystem "CS": 'cs'`,
      `valueset "VS": 'vs/x' version '1'`,
      'define "Kettle on": Shapes."Round" /* in */\n  and not "Cold"',
      'define "Cup clean": "Seen"',
      POUR,
      MORNING,
      'define "Last": "Kettle on"',
    ]);
    expect(outline(result)).toEqual(['codesystem CS', 'valueset VS', 'define Kettle on', 'define Cup clean', 'recommendation Pour', 'root Morning', 'define Last']);
    expect(result.parts!.map((part) => part.diagnostics)).toEqual(Array(8).fill([]));
  });

  it('says where every comment stands', () => {
    expect(comments(TEA, check(TEA))).toEqual([
      ['// top', 0, 'before'],
      ['// made up', 0, 'inside'], // `include` belongs to the header, so the header goes on after it
      ['// of the section', 1, 'before'], // the section itself is no part, so the next one is its first statement
      ['/* one */', 1, 'before'],
      ['// after CS', 1, 'same-line-after'],
      ['// last in the braces', 3, 'before'], // the closing brace is no part either
      ['// a', 3, 'before'],
      ['/* in */', 3, 'inside'],
      ['// b', 3, 'same-line-after'],
      ['/* c */', 5, 'inside'],
      ['// in the root', 6, 'inside'],
      ['// the end', null, 'before'],
      ['/* and\n   more */', null, 'before'],
    ]);
  });

  it('holds the card’s own example: before, same-line-after, inside', () => {
    const text = `${HEADER}// a\ndefine "R": "X"\n  /* c */ and "Y"\n  and "Z" // b\ndefine "S": "X"\n`;
    expect(comments(text, check(text))).toEqual([
      ['// a', 1, 'before'],
      ['/* c */', 1, 'inside'],
      ['// b', 1, 'same-line-after'],
    ]);
  });

  it('gives part null for a comment on a later line than the last part, also inside the braces of the definitions', () => {
    for (const end of ['define "R": "X"\n\n// z\n', `definitions { codesystem "C": 'c'\n// z\n}\n`, `definitions { codesystem "C": 'c'\n}\n// z`]) {
      const result = check(HEADER + end);
      expect(result.comments).toHaveLength(1);
      expect(result.comments[0]).toMatchObject({ part: null, where: 'before' });
      expect(slice(HEADER + end, result.comments[0]!.span)).toBe('// z');
    }
  });

  it('gives a comment at the end of the last line of the last part to that part', () => {
    for (const [end, part] of [
      ['define "R": "X" // z', 1],
      ['define "R": "X"\n  and "Y" // z\n', 1],
      ['define "R": "X" /* z */\n', 1],
      // The closing brace is in no part, so the comment still stands on the last line of the definition.
      [`definitions { codesystem "C": 'c' } // z\n`, 1],
      ['define "R": and // z\n', 1], // also when the part is broken
      ['nonclinical // z', 0],
    ] as const) {
      expect(comments(HEADER + end, check(HEADER + end))).toEqual([[expect.stringContaining('z'), part, 'same-line-after']]);
    }
  });

  it('puts `parts`, several `include` lines and a rationale in the header', () => {
    const header = "ppl 2\nlibrary X version '1'\nnonclinical\nrationale 'why'\ninclude A version '1'\n// i\nparts \"One\", \"Two\"\ninclude B version '2' called Bee";
    const text = `${header}\ndefine "R": A."x" and Bee."y"\n`;
    const result = check(text);
    expect(partTexts(text, result)).toEqual([header, 'define "R": A."x" and Bee."y"']);
    expect(comments(text, result)).toEqual([['// i', 0, 'inside']]);
    expect(result.parts![1]!.node).toEqual(treeOf(text)[0]);
  });

  it('gives only the header when there is no statement', () => {
    const result = check(HEADER);
    expect(result.parts).toHaveLength(1);
    expect(result.parts![0]).toMatchObject({ kind: 'header', node: null });
  });

  it('counts lines and columns as the diagnostics do: byte-order mark, \\r\\n, and characters of two units', () => {
    const text = `\uFEFF${HEADER}/* \u{1F375} */ define "\u{1F375}": "X" /* \u{1F375}\n */ and "Y" // \u{1F375}\ndefine "S": "X"\n`.replace(/\n/g, '\r\n');
    const result = check(text);
    // By hand: `/* T */ ` is 8 characters, so the statement starts in column 9 of line 3. ` */ and "Y"` ends in column 12.
    expect(result.parts![1]).toMatchObject({ name: '\u{1F375}', span: { start: { line: 3, column: 9 }, end: { line: 4, column: 12 } } });
    expect(result.comments.map((c) => [c.span.start, c.span.end])).toEqual(
      expect.arrayContaining([
        [{ line: 3, column: 1 }, { line: 3, column: 8 }],
        [{ line: 3, column: 25 }, { line: 4, column: 4 }], // 9 + `define "T": "X" ` is 16
        [{ line: 4, column: 13 }, { line: 4, column: 17 }], // the \r is not in the comment
      ]),
    );
    expect(result.parts!.slice(1).map((part) => part.node)).toEqual(treeOf(text));
  });
});

// ---- Mistakes ------------------------------------------------------------------------------------

describe('a mistake in one part', () => {
  it('leaves every other part readable: `strength` with no value', () => {
    const damaged = TEA.replace("strength 'weak'", 'strength');
    const result = checkNodes(damaged, TEA, [4]);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.parts![5]).toMatchObject({ kind: null, name: 'Pour', node: null, diagnostics: result.diagnostics });
    expect(result.parts![0]!.kind).toBe('header');
    expect(partTexts(damaged, result)[5]).toBe(POUR.replace("strength 'weak'", 'strength'));
    // No comment is lost or moved, in the broken part or after it.
    expect(comments(damaged, result)).toEqual(comments(TEA, partsOf(TEA, FILE)));
  });

  it('gives each of two broken parts its own diagnostic', () => {
    const damaged = TEA.replace('"Seen"', '').replace('"Last": "Kettle on"', '"Last": and "Kettle on"');
    const result = checkNodes(damaged, TEA, [3, 6]);
    expect(result.diagnostics).toHaveLength(2);
    expect(result.parts![4]).toMatchObject({ kind: null, name: 'Cup clean', diagnostics: [result.diagnostics[0]] });
    expect(result.parts![7]).toMatchObject({ kind: null, name: 'Last', diagnostics: [result.diagnostics[1]] });
  });

  it('inside the definitions leaves the other definitions and the rest readable', () => {
    const result = checkNodes(TEA.replace(`codesystem "CS": 'cs'`, `codesystem "CS" 'cs'`), TEA, [0]);
    expect(result.parts![1]).toMatchObject({ kind: null, name: 'CS' });
  });

  // Every way a step can break. In the third, the root's braces close too early, so what follows in it is cut off on
  // its own by the parser. It is still the one root the author wrote, and it has one diagnostic.
  it.each([
    ['no condition', '"Cup clean" { recommend "Pour" }\n  step "No', '{ recommend "Pour" }\n  step "No'],
    ['a clause that does not belong', '{ recommend "Pour" }\n  step', '{ strength "Pour" }\n  step'],
    ['no opening brace', '"Cup clean" { recommend "Pour" }\n  step', '"Cup clean" recommend "Pour" }\n  step'],
    ['no closing brace', '{ recommend "Pour" }\n  step', '{ recommend "Pour"\n  step'],
  ])('in a step makes its root one broken part, and the next part is sound: %s', (_what, sound, broken) => {
    const damaged = TEA.replace(sound, broken);
    expect(damaged).not.toBe(TEA);
    const result = checkNodes(damaged, TEA, [5]);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.parts![6]).toMatchObject({ kind: null, name: 'Morning', node: null, diagnostics: result.diagnostics });
    expect(partTexts(damaged, result)[6]).toBe(MORNING.replace(sound, broken));
  });

  it('keeps the name of each kind of broken statement', () => {
    for (const [statement, name] of [
      ['define "D": and', 'D'],
      ['define Plain: and', 'Plain'],
      ['applicability "Ap": and', 'Ap'],
      ['undecided "U": Boolean explains', 'U'],
      ['only one "O": "A",', 'O'],
      ['known "K" "A"', 'K'],
      ['finding "F": and', 'F'],
      ['evidence "E" policy', 'E'],
      ['reading "Re" policy', 'Re'],
      ['event "Ev" policy', 'Ev'],
      ['sequence "S": "A" after', 'S'],
      ['root "Ro" when {}', 'Ro'],
      ['group "G" { root "In" when {} }', 'G'],
      ['definitions { period "P" starts }', 'P'],
      ["definitions { citation \"Ci\" file }", 'Ci'],
    ] as const) {
      const text = `${HEADER}${statement}\ndefine "Next": "A"\n`;
      const result = check(text);
      expect([statement, result.parts!.length]).toEqual([statement, 3]);
      expect(result.parts![1]).toMatchObject({ kind: null, name, node: null });
      expect(result.parts![2]).toMatchObject({ kind: 'define', name: 'Next' });
    }
  });

  it('gives null for a name that cannot be read', () => {
    const result = check(`${HEADER}define : "A"\ndefine "Next": "A"\n`);
    expect(outline(result)).toEqual(['broken null', 'define Next']);
  });

  it('breaks the header alone, with its include lines', () => {
    const result = check(TEA.replace("library Tea version '1'", "library Tea version 1"));
    expect(result.parts![0]).toMatchObject({ kind: null, node: null, diagnostics: result.diagnostics });
    expect(outline(result)).toEqual(['codesystem CS', 'valueset VS', 'define Kettle on', 'define Cup clean', 'recommendation Pour', 'root Morning', 'define Last']);
  });

  it('does not lose the word when a word of the language was written as a name', () => {
    // The parser cuts at `event` and then makes the two pieces one statement again.
    for (const rest of ['event', 'event and "B"']) {
      const text = `${HEADER}define "D": ${rest}\n// n\ndefine "Next": "A"\n`;
      const result = check(text);
      expect(partTexts(text, result).slice(1)).toEqual([`define "D": ${rest}`, 'define "Next": "A"']);
      expect(outline(result)).toEqual(['broken D', 'define Next']);
      expect(comments(text, result)).toEqual([['// n', 2, 'before']]);
    }
  });

  it('breaks a part for a character that is no word, though its words alone would read well', () => {
    const result = check(`${HEADER}define "D": "A" # and "B"\ndefine "Next": "A"\n`);
    expect(outline(result)).toEqual(['broken D', 'define Next']);
    expect(result.parts![1]!.diagnostics).toEqual(result.diagnostics);
  });

  it('breaks a part for a quote that is never closed, and ends it at the end of that line', () => {
    const text = `${HEADER}define "D": "A\ndefine "Next": "A"\n`;
    const result = check(text);
    expect(outline(result)).toEqual(['broken D', 'define Next']);
    expect(result.parts![1]!.diagnostics).toEqual(result.diagnostics);
    expect(partTexts(text, result)[1]).toBe('define "D": "A');
  });

  it('never loses a mistake that stands just past the end of its part', () => {
    // The quote is never closed, and the ':' is missing. The second is placed after the quote the parser adds.
    const quote = check(`${HEADER}define "D\ndefine "Next": "A"\n`);
    expect(quote.diagnostics).toHaveLength(2);
    expect(quote.parts![1]!.diagnostics).toEqual(quote.diagnostics);
    expect(quote.parts![2]!.diagnostics).toEqual([]);

    // The root "A" is not closed, which is reported at the `root` after it. "B" reads well.
    const root = check(`${HEADER}root "A" when "X" {\n  recommend "P"\nroot "B" when "Y" { recommend "Q" }\n`);
    expect(outline(root)).toEqual(['broken A', 'root B']);
    expect(root.diagnostics).toHaveLength(1);
    expect(root.parts![1]!.diagnostics).toEqual(root.diagnostics);

    // A character that is no word, after the last word.
    const stray = partsOf(`${HEADER}define "D": "A" #\ndefine "Next": "A"\n`, FILE);
    expect(stray.diagnostics).toHaveLength(1);
    expect(stray.parts![1]!.diagnostics).toEqual(stray.diagnostics);
    expect(stray.parts![2]!.diagnostics).toEqual([]);
  });

  it('does not put a mistake of the definitions section itself in a part', () => {
    const text = `${HEADER}definitions {\ncodesystem "C": 'c'\ndefine "D": "A"\n`;
    const result = check(text);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.parts!.flatMap((part) => part.diagnostics)).toEqual([]);
    expect(result.parts!.map((part) => part.name).slice(1)).toEqual(['C', 'D']);
  });
});

describe('a part whose words can be read, but that has a mistake', () => {
  /** Spaces in the place of some text, so that everything else stays where it was. */
  const without = (text: string, gone: string): string => {
    expect(text.split(gone)).toHaveLength(2);
    return text.replace(gone, ' '.repeat(gone.length));
  };

  it.each([
    ['a clause is missing', without(TEA, 'review clinician'), 'MISSING_CLAUSE'],
    ['a clause is written twice', TEA.replace('/* c */', 'direction for'), 'REPEATED_CLAUSE'],
  ])('keeps its kind and its node, and has the mistake: %s', (_what, text, code) => {
    const { tree, diagnostics } = parseProgram(text, FILE);
    expect(diagnostics).toMatchObject([{ code, rule: 'Pour' }]);
    const result = check(text);
    expect(result.parts!.slice(1).map((part) => part.node)).toEqual(tree!.statements);
    expect(result.parts![5]).toMatchObject({ kind: 'recommendation', name: 'Pour' });
    expect(result.parts!.map((part) => part.diagnostics)).toEqual([[], [], [], [], [], diagnostics, [], []]);
  });

  it.each([
    ['another statement inside the braces', `definitions { codesystem "C": 'c'  \ndefine "D": "A" }\n`, `definitions { codesystem "C": 'c' }\ndefine "D": "A"  \n`, 1],
    ['a definition outside them', `              codesystem "C": 'c'  \ndefine "D": "A"\n`, `definitions { codesystem "C": 'c' }\ndefine "D": "A"\n`, 0],
  ])('keeps them on the wrong side of the braces of the definitions: %s', (_what, wrong, right, at) => {
    const result = checkNodes(HEADER + wrong, HEADER + right, []);
    expect(result.diagnostics).toHaveLength(1);
    expect(result.parts!.slice(1).map((part) => part.diagnostics)).toEqual(at === 0 ? [result.diagnostics, []] : [[], result.diagnostics]);
  });

  it('is so for the header', () => {
    for (const gone of ["version '1'\nnonclinical", "Shapes version '1'"]) {
      const text = TEA.replace(gone, gone.replace("version '1'", '           '));
      const result = check(text);
      expect(result.diagnostics).toMatchObject([{ code: 'MISSING_CLAUSE' }]);
      expect(result.parts![0]).toMatchObject({ kind: 'header', node: null, diagnostics: result.diagnostics });
      expect(result.parts!.slice(1).map((part) => part.node)).toEqual(parseProgram(text, FILE).tree!.statements);
    }
  });

  it('has its mistake also when another part is broken, which parseProgram then reports alone', () => {
    // `parseProgram` looks for missing clauses only when every part can be read, so the list of the whole text, which
    // `check` holds equal to its list, leaves this one out. The part has it all the same.
    const missing = without(TEA, 'review clinician');
    const alone = parseProgram(missing, FILE);
    const result = check(missing.replace('"Last": "Kettle on"', '"Last": and "Kettle on"'));
    expect(alone.diagnostics).toMatchObject([{ code: 'MISSING_CLAUSE' }]);
    expect(result.diagnostics).toMatchObject([{ code: 'SYNTAX_ERROR', rule: 'Last' }]);
    expect(result.parts![5]).toEqual({ ...partsOf(missing, FILE).parts![5], node: alone.tree!.statements[4], diagnostics: alone.diagnostics });
    expect(result.parts![7]).toMatchObject({ kind: null, name: 'Last', node: null });
    expect(result.parts![7]!.diagnostics).toEqual(result.diagnostics);
  });
});

describe('short names in a plan with a mistake', () => {
  // `Shapes."Round"` is one name when `Shapes` is a short name, and the value `Round` of `Shapes` when it is not.
  const plan = (includes: string, last: string) => `ppl 2\nlibrary X version '1'\n${includes}define "D": Shapes."Round"\ndefine "L": ${last}\n`;
  const right = plan("include Shapes version '1'\ninclude Other version '1'\n", '"A"');

  it('are known in every part, from a sound include', () => {
    expect(treeOf(right)[0]).toMatchObject({ condition: { kind: 'reference', name: { value: 'Shapes."Round"' } } });
    checkNodes(plan("include Shapes version '1'\ninclude Other version '1'\n", 'and'), right, [1]);
  });

  it('are still known when another include is broken', () => {
    const result = checkNodes(plan("include Shapes version '1'\ninclude Other version 3\n", '"A"'), right, []);
    expect(result.parts![0]).toMatchObject({ kind: null, diagnostics: result.diagnostics });
  });

  it('are all known in a part of a plan, whose includes stand in its main file', () => {
    const part = (last: string) => `ppl 2\npart "P" of X\ndefine "D": Shapes."Round"\ndefine "L": ${last}\n`;
    expect(treeOf(part('"A"'))[0]).toMatchObject({ condition: { kind: 'reference' } });
    checkNodes(part('and'), part('"A"'), [1]);
  });
});

describe('a text with no parts', () => {
  it('has a comment that is never closed: parts is null, with its place', () => {
    const result = partsOf(`${HEADER}define "D": "A"\n  /* never\ndefine "E": "A"\n`, FILE);
    expect(result.parts).toBeNull();
    expect(result.diagnostics).toMatchObject([{ code: 'SYNTAX_ERROR', span: { file: FILE, start: { line: 4, column: 3 }, end: { line: 4, column: 5 } } }]);
  });

  it('is not one where `/*` stands in text or in a line comment', () => {
    for (const text of [`${HEADER}// /* open\ndefine "D": "/* A"\n`, `${HEADER}define "D": "A" // /*`]) {
      expect(outline(check(text))).toEqual(['define D']);
    }
  });

  it.each([
    ['a hidden character', `${HEADER}define "D": "A\u200B"\n`, 'HIDDEN_CHARACTER'],
    ['half of a character pair', `${HEADER}// \uD83C\n`, 'SOURCE_ENCODING'],
    ['too much nesting', `${HEADER}define "D": ${'('.repeat(65)}"A"${')'.repeat(65)}\n`, 'NESTING_TOO_DEEP'],
    ['a file that is too large', `${HEADER}// ${'x'.repeat(131_072)}\n`, 'SOURCE_TOO_LARGE'],
    ['another `ppl` number', HEADER.replace('2', '3'), 'UNSUPPORTED_LANGUAGE_VERSION'],
  ])('has %s', (_what, text, code) => {
    const result = partsOf(text, FILE);
    expect(result.parts).toBeNull();
    expect(result.diagnostics).toMatchObject([{ code }]);
    expect(result.diagnostics).toEqual(parseProgram(text, FILE).diagnostics);
  });
});

// ---- Any damage ------------------------------------------------------------------------------------

describe('a plan with any one word taken out, or cut off anywhere', () => {
  const words = [...TEA.matchAll(/'[^'\n]*'|"[^"\n]*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|\w+|[^\s\w]/g)].filter(([word]) => !/^\/[/*]/.test(word));
  const sound = treeOf(TEA);

  it('loses nothing and keeps every comment, and what the word is not in does not change', () => {
    expect(words.length).toBeGreaterThan(80);
    const places = partsOf(TEA, FILE).parts!.map((part) => range(TEA, part.span));
    for (const { 0: word, index } of words) {
      // Spaces in its place, so that everything else stays where it was.
      const damaged = TEA.slice(0, index) + ' '.repeat(word.length) + TEA.slice(index + word.length);
      const result = check(damaged);
      expect(comments(damaged, result).map((c) => (c as string[])[0])).toEqual(writtenComments(TEA));

      const hit = places.findIndex(([start, end]) => start <= index && index < end);
      // Without its first word or its name a statement can be the rest of the one before it, and a brace can hold
      // several together.
      if (hit < 1 || /[{}]/.test(word) || /^\w*\s*$/.test(TEA.slice(places[hit]![0], index))) continue;
      const nodes = result.parts!.map((part) => part.node);
      sound.forEach((node, i) => {
        if (i + 1 !== hit) expect([word, index, nodes[i + 1]]).toEqual([word, index, node]);
      });
      expect(result.parts).toHaveLength(8);
    }
  });

  it('never throws, and gives what parseProgram gives, wherever the text ends', () => {
    for (let end = 0; end <= TEA.length; end += 1) {
      const text = TEA.slice(0, end);
      const result = partsOf(text, FILE);
      expect(result.diagnostics).toEqual(parseProgram(text, FILE).diagnostics);
      const open = text.lastIndexOf('/*') > text.lastIndexOf('*/') && result.diagnostics.some((d) => d.message.startsWith('This comment is never closed'));
      if (open) expect(result.parts).toBeNull();
      // A text with no word yet is left out: whether it has no parts or none to tell apart is not fixed.
      // Without white space at the end, which a quote left open there would hold.
      else if (/^ppl/m.test(text)) check(text.trimEnd());
    }
  });
});

describe('the package', () => {
  it('gives `partsOf`', () => {
    expect((library as Record<string, unknown>).partsOf).toBe(partsOf);
  });
});
