import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as ts from 'typescript';
import * as library from '../../index';
import { partsOf } from '../../text/parts';
import type { PlanPart } from '../../text/parts';
import type { Position, Span } from '../../text/span';
import { usesOf } from '../../text/uses';
import type { PartUse } from '../../text/uses';
import * as queries from '../conformance/queries';
import { program } from '../support/programs';

/**
 * B1.3: which part of a plan names which (R-BLD-2, 14, 25). Expected values are worked out by hand from the card.
 *
 * Nothing is tested of a broken header or a broken expansion: neither can be told from any other broken part.
 */

const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";
const WITH_S = `${HEADER}include S version '1'\n`;

/** Index in `text`, which has no byte-order mark. Columns count Unicode characters. */
function indexOf(text: string, { line, column }: Position): number {
  const lines = text.split('\n');
  const before = lines.slice(0, line - 1).reduce((n, each) => n + each.length + 1, 0);
  return before + [...lines[line - 1]!].slice(0, column - 1).join('').length;
}
const slice = (text: string, span: Span): string => text.slice(indexOf(text, span.start), indexOf(text, span.end));

/** The parts and the uses of a text, with what is true of the uses of every text. */
function read(text: string): { readonly parts: readonly PlanPart[]; readonly uses: readonly PartUse[] } {
  const parts = partsOf(text, FILE).parts!;
  expect(parts).not.toBeNull();
  const uses = usesOf(parts);
  const starts = uses.map(({ span }) => indexOf(text, span.start));
  // By place, and one for each place.
  expect(starts).toEqual([...new Set(starts)].sort((a, b) => a - b));
  for (const { from, to, span } of uses) {
    expect(span.file).toBe(FILE);
    // The place is inside the part that uses the name, and that part can be read.
    expect(parts[from]!.node).not.toBeNull();
    expect(indexOf(text, span.start)).toBeGreaterThanOrEqual(indexOf(text, parts[from]!.span.start));
    expect(indexOf(text, span.end)).toBeLessThanOrEqual(indexOf(text, parts[from]!.span.end));
    if (to !== null) expect(['header', 'expansion']).not.toContain(parts[to]!.kind);
  }
  return { parts, uses };
}

/** `[from, name, to]` of each use: the name of the part that uses, the name as used, and the kind of the part named. */
function usesIn(text: string): unknown[] {
  const { parts, uses } = read(text);
  return uses.map(({ from, to, name, span }) => {
    // For names without escapes: the span holds the name and its quotes, or the whole reference to a shared file.
    expect([name, `"${name}"`]).toContain(slice(text, span));
    if (to !== null) expect(parts[to]!.name).toBe(name);
    return [parts[from]!.name, name, to === null ? null : (parts[to]!.kind ?? 'broken')];
  });
}
/** `[from, to]` of each use, as indexes in `parts`. */
const indexes = (text: string): unknown[] => read(text).uses.map(({ from, to }) => [from, to]);

it('the package exports it', () => {
  expect(library.usesOf).toBe(usesOf);
});

// ---- The table of the card ---------------------------------------------------------------------

describe('the examples of the card', () => {
  it('follows a chain from a define to evidence to an undecided item', () => {
    const text = `${HEADER}define "D": "E".value\nevidence "E": undecided "U"\nundecided "U": Evidence explains 'x'\n`;
    expect(usesIn(text)).toEqual([
      ['D', 'E', 'evidence'],
      ['E', 'U', 'undecided'],
    ]);
  });

  it('a recommendation that overrides another uses it, and both use the fact they need', () => {
    const text = `${HEADER}recommendation "A" requires "D"\nrecommendation "B" overrides "A" requires "D"\ndefine "D": true\n`;
    expect(usesIn(text)).toEqual([
      ['A', 'D', 'define'],
      ['B', 'A', 'recommendation'],
      ['B', 'D', 'define'],
    ]);
  });

  it('a root and its step that both recommend one thing use it twice, each at its place', () => {
    const text = `${HEADER}root "R" when true {\n  recommend "A"\n  step "S" when true { recommend "A" }\n}\nrecommendation "A" indicated by routes\n`;
    expect(usesIn(text)).toEqual([
      ['R', 'A', 'recommendation'],
      ['R', 'A', 'recommendation'],
    ]);
    // Line 4 has two spaces and `recommend ` before the name. On line 5, `  step "S" when true { recommend ` is 33 characters.
    expect(read(text).uses.map(({ span }) => [span.start, span.end])).toEqual([
      [{ line: 4, column: 13 }, { line: 4, column: 16 }],
      [{ line: 5, column: 34 }, { line: 5, column: 37 }],
    ]);
  });

  it('a broken part is named like any other', () => {
    expect(usesIn(`${HEADER}define "D": and\nfinding "F": "D" label 'x'\n`)).toEqual([['F', 'D', 'broken']]);
  });

  it('a broken part uses nothing, and the other parts keep their uses', () => {
    expect(usesIn(`${HEADER}define "D": "G"\nfinding "F": "D" and\ndefine "G": "D"\n`)).toEqual([
      ['D', 'G', 'define'],
      ['G', 'D', 'define'],
    ]);
  });

  it('a name in two places of one part is two uses, both of the first part with that name', () => {
    expect(indexes(`${HEADER}define "D": true\ndefine "D": false\ndefine "E": "D" or "D"\n`)).toEqual([
      [3, 1],
      [3, 1],
    ]);
  });

  it('an expansion uses its value set, and not itself', () => {
    const text = `${HEADER}definitions {\nexpansion "VS" covers "C" codes none\nvalueset "VS": 'v'\ncodesystem "C": 'c'\n}\n`;
    expect(usesIn(text)).toEqual([
      ['VS', 'VS', 'valueset'],
      ['VS', 'C', 'codesystem'],
    ]);
    expect(indexes(text)).toEqual([
      [1, 2],
      [1, 3],
    ]);
  });

  it('a part can use itself', () => {
    expect(indexes(`${HEADER}define "D": not "D"\n`)).toEqual([[1, 1]]);
  });

  it('a name that no part has is a use of nothing', () => {
    expect(usesIn(`${HEADER}define "D": "Nope"\n`)).toEqual([['D', 'Nope', null]]);
  });

  it("a name of a shared file is never this plan's part", () => {
    expect(usesIn(`${WITH_S}define "Y": S."Z"\ndefine "Z": true\n`)).toEqual([['Y', 'S."Z"', null]]);
  });

  it('a reference of the wrong kind is a use all the same', () => {
    expect(usesIn(`${HEADER}definitions { citation "C" file 'x.txt' }\ndefine "D": "C"\n`)).toEqual([['D', 'C', 'citation']]);
  });
});

// ---- Every place that can hold a name ------------------------------------------------------------

/** One row for each place where the grammar has a `reference`, or a name in a condition. Every name from "A" to "G" is a reference. */
const PLACES: readonly (readonly [string, string, string])[] = [
  ['cites of a code system', `definitions { codesystem "N": 'c' cites "A", "B" }`, 'AB'],
  ['cites of a value set', `definitions { valueset "N": 'v' cites "A" }`, 'A'],
  ['the value set, covers, codes and cites of an expansion', `definitions { expansion "A" covers "B", "C" codes { 'x' from "D", 'y' from "D" } cites "E" }`, 'ABCDDE'],
  ['starts, ends and cites of a period', `definitions { period "N" starts on "A" starts 40 weeks before "B" starts 2 days after "C" starts due before "D" ends on "E" cites "F" }`, 'ABCDEF'],
  ['the undecided item of evidence', 'evidence "N": undecided "A" cites "B"', 'AB'],
  ['the clauses of evidence', 'evidence "N" concept in "A" counts from 5 days after "B" not within 1 week after "C" not within 2 weeks after "D" counts when missing during current "E" cites "F"', 'ABCDEF'],
  ['the criteria of evidence', 'evidence "N" established when undecided "A" refuted when undecided "B"', 'AB'],
  ['the applicability', 'applicability "N": "A" cites "B"', 'AB'],
  ['a name alone in a condition', 'define "N": "A" cites "B"', 'AB'],
  ['.value', 'define "N": "A".value', 'A'],
  ['another word after the dot', 'define "N": "A".other', 'A'],
  ['a limit of a reading', 'define "N": "A".quantity >= 38 weeks', 'A'],
  ['a limit of an event', 'define "N": "A".elapsed in Interval[1 day, 2 days)', 'A'],
  ['undecided in a condition', 'define "N": undecided "A"', 'A'],
  ['and, or, not and brackets', 'define "N": "A" and not ("B" or ("C".value and not undecided "D")) or "E".elapsed < 3 days', 'ABCDE'],
  ['cites of an undecided item', `undecided "N": Boolean explains 'x' cites "A"`, 'A'],
  ['the condition, urgency and cites of a finding', `finding "N": "A" label 'x' urgency undecided "B" cites "C"`, 'ABC'],
  ['the lists of a recommendation', 'recommendation "N" indicated when "A" requires "B", "C".value excluded when "D" overrides "E", "F" cites "G"', 'ABCDEFG'],
  ['the undecided places of a recommendation', 'recommendation "N" indicated when undecided "A" requires undecided list "B" excluded when undecided list "C" safety undecided "D"', 'ABCD'],
  ['a root', 'root "N" when "A" cites "B" { stop when "C" cites "D" recommend "E" }', 'ABCDE'],
  ['a step', 'root "N" when true { step "s" when "A" cites "B" { stop when "C" cites "D" recommend "E" } }', 'ABCDE'],
  ['a choice and its options', 'root "N" when true { choice "c" one of cites "A" { option "o" when "B" cites "C" { stop when "D" recommend "E" } option "p" when "F" { } } }', 'ABCDEF'],
  ['a group inside a root', 'root "N" when true { group "g" cites "A" { stop when "B" recommend "C" step "s" when "D" { } } }', 'ABCD'],
  ['a group at the top, with a group and roots in it', 'group "N" cites "A" { group "g" cites "B" { root "r" when "C" { recommend "D" } } root "q" when "E" { } }', 'ABCDE'],
  ['a node five levels down', 'root "N" when true { step "s" when true { choice "c" one of { option "o" when true { group "g" { step "t" when "A" { recommend "B" } } } } } }', 'AB'],
  ['a sequence', 'sequence "N": "A" after "B" cites "C"', 'ABC'],
  ['the clauses of a reading', 'reading "N" concept in "A" counts from 5 days after "B" not within 1 week after "C" during earlier "D" through 12 weeks after advances daily while "E" cites "F"', 'ABCDEF'],
  ['reaches of a reading', 'reading "N" reaches 40 weeks on due while "A"', 'A'],
  ['the short form of a reading', 'reading "N": "A" at "B"', 'AB'],
  ['the clauses of an event', 'event "N" concept in "A" during current "B" cites "C"', 'ABC'],
  ['known', 'known "N": "A" false when missing cites "B"', 'AB'],
  ['only one', 'only one "N": "A", "B", "C" cites "D"', 'ABCD'],
];
const LETTERS = [...'ABCDEFG'];

describe.each(PLACES)('%s', (_what, statement, letters) => {
  const names = [...letters];
  // An expansion has the name of its value set, here "A".
  const own = statement.includes('expansion') ? 'A' : 'N';

  it('holds uses when no part has the name', () => {
    expect(usesIn(`${HEADER}${statement}\n`)).toEqual(names.map((name) => [own, name, null]));
  });

  it('holds uses of the parts named, of whatever kind they are', () => {
    // A `define` is the wrong kind in most of these places. That is the compiler's to say.
    const parts = LETTERS.map((name) => `define "${name}": true\n`).join('');
    expect(usesIn(`${HEADER}${parts}${statement}\n`)).toEqual(names.map((name) => [own, name, 'define']));
  });

  it('holds names of a shared file, which are no parts of this plan', () => {
    const parts = LETTERS.map((name) => `define "${name}": true\n`).join('');
    const shared = statement.replace(/"[A-G]"/g, (name) => `S.${name}`);
    expect(usesIn(`${WITH_S}${parts}${shared}\n`)).toEqual(names.map((name) => [own === 'N' ? 'N' : 'S."A"', `S."${name}"`, null]));
  });
});

// ---- Order --------------------------------------------------------------------------------------

describe('uses stand in the order of the text', () => {
  it.each([
    ['clauses written in another order than usual', 'recommendation "N" cites "A" safety undecided "B" overrides "C" excluded when "D" requires "E" indicated when "F"', 'ABCDEF'],
    ['criteria and clauses of evidence', 'evidence "N" cites "A" refuted when undecided "B" established when undecided "C" not within 1 week after "D" concept in "E"', 'ABCDE'],
    ['a period that ends before it starts', `definitions { period "N" cites "A" ends on "B" starts on "C" }`, 'ABC'],
    ['a finding with its urgency last', `finding "N": "A" cites "B" urgency undecided "C" label 'x'`, 'ABC'],
    ['a step before what its root recommends, and that before a stop', 'root "N" when "A" { step "s" when "B" { recommend "C" } recommend "D" group "g" { recommend "E" } stop when "F" }', 'ABCDEF'],
  ])('%s', (_what, statement, letters) => {
    expect(usesIn(`${HEADER}${statement}\n`)).toEqual([...letters].map((name) => ['N', name, null]));
  });

  it('by line, and then by column as a number', () => {
    const text = `${HEADER}define "N": "A" or "B" or "C"\n\n\n\n\n\n\n  or "D"\ndefine "M": "E"\n`;
    expect(usesIn(text).map((use) => (use as string[])[1])).toEqual(['A', 'B', 'C', 'D', 'E']);
  });
});

// ---- Which part is named --------------------------------------------------------------------------

describe('the part that a name means', () => {
  const USE = 'define "E": "D"\n';
  const SOUND = 'define "D": true\n';
  const BROKEN = 'define "D": and\n';

  it.each([
    ['the first sound one, also after a broken one', BROKEN + SOUND + SOUND + USE, [[4, 2]]],
    ['the first broken one when all are broken', BROKEN + BROKEN + USE, [[3, 1]]],
    ['a later one as well as an earlier one', USE + SOUND, [[1, 2]]],
    ['a sound one with a mistake, such as a missing clause, before a later one', `recommendation "D"\n  review clinician\n${SOUND}${USE}`, [[3, 1]]],
    ['a sound one of the wrong kind before a later one of the right kind', `undecided "D": Boolean explains 'x'\n${SOUND}${USE}`, [[3, 1]]],
  ])('is %s', (_what, body, expected) => {
    expect(indexes(HEADER + body)).toEqual(expected);
  });

  it('is never the header, whatever names stand in it', () => {
    const header = `ppl 2\nlibrary X version '1'\nparts "P", "D"\ninclude Shapes version '1' called S\n`;
    // The header itself uses nothing, though "D" is the name of a part below.
    expect(usesIn(`${header}define "D": "X" or "P" or "Shapes" or "S"\n`)).toEqual(['X', 'P', 'Shapes', 'S'].map((name) => ['D', name, null]));
  });

  it('is never an expansion, also when no value set has the name', () => {
    const expansion = 'expansion "VS" covers "C" codes none\n';
    expect(usesIn(`${HEADER}definitions {\n${expansion}${expansion}}\ndefine "D": "VS"\n`)).toEqual([
      ['VS', 'VS', null],
      ['VS', 'C', null],
      ['VS', 'VS', null],
      ['VS', 'C', null],
      ['D', 'VS', null],
    ]);
    // The name of the expansion is then exactly the name that the define uses.
    expect(usesIn(`${WITH_S}definitions { expansion S."VS" covers "C" codes none }\ndefine "D": S."VS"\n`)).toEqual([
      ['S."VS"', 'S."VS"', null],
      ['S."VS"', 'C', null],
      ['D', 'S."VS"', null],
    ]);
  });

  it('is not a part whose own name looks like the whole reference to a shared file', () => {
    const text = `${WITH_S}define "S.\\"Z\\"": true\ndefine "Y": S."Z"\n`;
    expect(read(text).parts[1]!.name).toBe('S."Z"');
    expect(read(text).uses).toMatchObject([{ from: 2, to: null, name: 'S."Z"' }]);
  });

  it('is a root or a group at the top, which are parts', () => {
    expect(usesIn(`${HEADER}root "R" when true { }\ngroup "G" { }\ndefine "D": "R" or "G"\n`)).toEqual([
      ['D', 'R', 'root'],
      ['D', 'G', 'group'],
    ]);
  });

  const ROUTES = 'root "R" when true { step "s" when true { } choice "c" one of { option "o" when true { } } group "g" { } }\ngroup "G" { root "r" when true { } group "h" { } }\n';
  const NODES = ['s', 'c', 'o', 'g', 'r', 'h'];
  const ALL = `define "D": ${NODES.map((name) => `"${name}"`).join(' or ')}\n`;

  it('is no step, option, choice, or what stands inside a group', () => {
    expect(usesIn(HEADER + ROUTES + ALL)).toEqual(NODES.map((name) => ['D', name, null]));
  });

  it('is the part when a step or another inner node before it has the same name', () => {
    const parts = NODES.map((name) => `define "${name}": true\n`).join('');
    expect(usesIn(HEADER + ROUTES + ALL + parts)).toEqual(NODES.map((name) => ['D', name, 'define']));
  });

  it('must have the name letter for letter', () => {
    const text = `${HEADER}define "Has a fever": true\ndefine "D": "has a fever" or "Has a  fever" or "Has a fever " or "constructor"\n`;
    expect(usesIn(text)).toEqual(['has a fever', 'Has a  fever', 'Has a fever ', 'constructor'].map((name) => ['D', name, null]));
  });
});

// ---- How a name is written --------------------------------------------------------------------------

describe('the way a name is written', () => {
  it('does not matter: escapes are read, and the span holds what is written', () => {
    const text = `${HEADER}define "Says \\"ow\\"": true\ndefine "D": "Says \\"ow\\"" or "S\\u0061ys \\"ow\\""\n`;
    const { uses } = read(text);
    expect(uses).toMatchObject([
      { from: 2, to: 1, name: 'Says "ow"' },
      { from: 2, to: 1, name: 'Says "ow"' },
    ]);
    expect(uses.map(({ span }) => slice(text, span))).toEqual(['"Says \\"ow\\""', '"S\\u0061ys \\"ow\\""']);
  });

  it('can be without double quotes', () => {
    const text = `${HEADER}define Fever: true\ndefine "D": Fever or "Fever" or \`Fever\`\n`;
    const { uses } = read(text);
    expect(uses).toMatchObject([1, 2, 3].map(() => ({ from: 2, to: 1, name: 'Fever' })));
    expect(uses.map(({ span }) => slice(text, span))).toEqual(['Fever', '"Fever"', '`Fever`']);
  });

  it('can hold characters that take two places in a string', () => {
    expect(usesIn(`${HEADER}define "🌡 38": true\ndefine "D": "🌡 38" or "🌡 38"\n`)).toEqual([
      ['D', '🌡 38', 'define'],
      ['D', '🌡 38', 'define'],
    ]);
  });
});

describe('what is no use', () => {
  it.each([
    ['a field of a record, though it can stand in double quotes', 'reading "N" value "D"\nevent "M" dated by "D"\n'],
    ['the fields of a period', 'definitions { period "N" one for each "D" }\n'],
    ['a name in a comment or in quoted text', `undecided "N": Boolean // "D"\n  explains 'see "D"' /* "D" */ rationale '"D"'\n`],
    ['the name that a part or a node gives', 'root "N" when true { step "D" when true { } }\n'],
  ])('%s', (_what, body) => {
    expect(usesIn(`${HEADER}define "D": true\n${body}`)).toEqual([]);
  });

  it('the word after a dot, when what stands before it is no shared file', () => {
    expect(usesIn(`${HEADER}define "D": true\ndefine "N": "E"."D"\n`)).toEqual([['N', 'E', null]]);
  });
});

// ---- Which indexes -----------------------------------------------------------------------------------

describe('the indexes', () => {
  const BODY = 'define "D": "E"\ndefine "E": "D"\n';

  it('count the header when there is one', () => {
    expect(indexes(HEADER + BODY)).toEqual([
      [1, 2],
      [2, 1],
    ]);
    expect(indexes(WITH_S + BODY)).toEqual(indexes(HEADER + BODY));
  });

  it('begin at the first statement when there is no header', () => {
    expect(indexes(BODY)).toEqual([
      [0, 1],
      [1, 0],
    ]);
  });

  it('count broken parts too', () => {
    expect(indexes(`${HEADER}define "B": and\n${BODY}`)).toEqual([
      [2, 3],
      [3, 2],
    ]);
  });
});

it('a plan without statements, or without parts, has no uses', () => {
  expect(usesOf([])).toEqual([]);
  expect(indexes(HEADER)).toEqual([]);
});

// ---- Every program of the tests -------------------------------------------------------------------------

const testsDir = join(__dirname, '..');
const files = readdirSync(testsDir, { recursive: true }).map(String).sort();
const planFiles = files.filter((file) => file.endsWith('.ppl')).map((file) => [file, readFileSync(join(testsDir, file), 'utf8')] as const);
/** As in parts.test.ts: each string or template without a hole that begins with `ppl` and a number. */
const plansInCode = files
  .filter((file) => file.endsWith('.ts') && file !== join('text', 'uses.test.ts'))
  .flatMap((file) => {
    const found: [string, string][] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isStringLiteralLike(node) && /^\s*ppl \d+\s+\S/.test(node.text)) found.push([`${file} ${found.length + 1}`, node.text]);
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile(file, readFileSync(join(testsDir, file), 'utf8'), ts.ScriptTarget.Latest));
    return found;
  });
const builtPlans: (readonly [string, string])[] = [
  ['support/programs', program()],
  ...Object.entries(queries).flatMap(([name, value]) => (typeof value === 'object' && value !== null && 'text' in value ? [[`conformance/queries ${name}`, String(value.text)] as const] : [])),
];
/** Those that have parts. A text of another language version has none. */
const everyPlan = [...planFiles, ...plansInCode, ...builtPlans]
  .map(([name, text]) => [name, text.replace(/^\uFEFF/, '')] as const)
  .filter(([, text]) => partsOf(text, FILE).parts !== null);

/**
 * `[index of the part, name, place]` of each name in double quotes that must be a use: every one in a sound
 * statement, but for a name that the statement gives (its own or a node's) and the word after a dot. Found in the
 * text, without the tree.
 */
function quotedNames(text: string, parts: readonly PlanPart[]): [number, string, number][] {
  // Comments and quoted text become spaces, so that a name in them does not count. Places stay.
  const open = text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (found) => (found.startsWith('"') ? found : found.replace(/[^\n]/g, ' ')));
  return parts.flatMap((part, i) => {
    if (part.kind === null || part.kind === 'header') return [];
    const start = indexOf(text, part.span.start);
    const statement = open.slice(start, indexOf(text, part.span.end));
    return [...statement.matchAll(/"((?:\\.|[^"\\])*)"/g)].flatMap((found): [number, string, number][] => {
      const before = statement.slice(0, found.index);
      // An expansion gives no name: its first name is that of a value set.
      const own = part.kind !== 'expansion' && /^(only\s+one|\w+)\s+$/.test(before);
      const ofNode = /\b(root|step|option|choice|group)\s+$/.test(before);
      const afterDot = /\.\s*$/.test(before);
      return own || ofNode || afterDot ? [] : [[i, found[1]!.replace(/\\(.)/g, '$1'), start + found.index!]];
    });
  });
}

describe('every program of the tests', () => {
  it('is really collected, and has names in double quotes', () => {
    // A little under what there was on 2027-01-02: 34 files, 38 whole texts in code, 8 built ones, 591 such names.
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(plansInCode.length).toBeGreaterThanOrEqual(25);
    expect(builtPlans.length).toBeGreaterThanOrEqual(7);
    expect(everyPlan.flatMap(([, text]) => quotedNames(text, partsOf(text, FILE).parts!)).length).toBeGreaterThanOrEqual(550);
  });

  it.each(everyPlan)('%s: each name in double quotes is a use, at its place and of the right part', (_name, text) => {
    const { parts, uses } = read(text);
    const quoted = uses.filter(({ span }) => text[indexOf(text, span.start)] === '"');
    expect(quoted.map(({ from, name, span }) => [from, name, indexOf(text, span.start)])).toEqual(quotedNames(text, parts));
    for (const { name, to } of quoted) {
      const named = parts.filter((part) => part.kind !== 'header' && part.kind !== 'expansion' && part.name === name);
      const meant = named.find((part) => part.kind !== null) ?? named[0];
      expect([name, to]).toEqual([name, meant === undefined ? null : parts.indexOf(meant)]);
    }
  });
});
