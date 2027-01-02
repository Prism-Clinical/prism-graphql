import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as ts from 'typescript';
import type { PlanClause } from '../../index';
import { CLAUSES } from '../../text/build-tree';
import { parseProgram } from '../../text/parse';
import { partsOf } from '../../text/parts';
import type { PlanPart } from '../../text/parts';
import type { Position, Span } from '../../text/span';
import * as queries from '../conformance/queries';
import { program } from '../support/programs';

/**
 * B1.2: the clauses of a part (R-BLD-25, R-BLD-39). Nothing in a plan may be hidden because the builder has no form
 * for it, so every word of a sound part is in its opening, in one clause, or is a brace of a route. Expected values
 * are worked out by hand from the card, or from the words of the text alone.
 */

const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";

// ---- Reading a span without the library's help -----------------------------------------------

const bare = (text: string): string => text.replace(/^\uFEFF/, '');
/** Index in `text` without its byte-order mark. Columns count Unicode characters. */
function indexOf(text: string, { line, column }: Position): number {
  const lines = bare(text).split('\n');
  const before = lines.slice(0, line - 1).reduce((n, l) => n + l.length + 1, 0);
  return before + [...lines[line - 1]!].slice(0, column - 1).join('').length;
}
const slice = (text: string, { start, end }: Span): string => bare(text).slice(indexOf(text, start), indexOf(text, end));

/** A clause as its name and its text, and what stands inside it for a node of a route and for `stop when`. */
type Shown = readonly [clause: string, text: string, inside?: readonly Shown[]];
const shown = (text: string, clauses: readonly PlanClause[]): Shown[] =>
  clauses.map(({ clause, span, clauses: inside }) => {
    expect(span.file).toBe(FILE);
    return inside === undefined ? [clause, slice(text, span)] : [clause, slice(text, span), shown(text, inside)];
  });

const partsIn = (text: string): readonly PlanPart[] => {
  const { parts } = partsOf(text, FILE);
  expect(parts).not.toBeNull();
  return parts!;
};
/** The clauses of the first part after the header, which must be one whose words can be read. */
function clausesOf(text: string): Shown[] {
  const part = partsIn(text)[1]!;
  expect(part.kind).not.toBeNull();
  return shown(text, part.clauses!);
}
const names = (list: readonly Shown[]): string[] => list.map(([clause]) => clause);

// ---- The clauses, from the words of the text alone ---------------------------------------------

interface Word {
  readonly text: string;
  readonly from: number;
  readonly to: number;
}
/** A clause as its name and its place in the text. */
type Placed = readonly [clause: string, from: number, to: number, inside?: readonly Placed[]];

/** The words of a text whose quotes are all closed, without its comments. */
const wordsOf = (text: string): Word[] =>
  [...text.matchAll(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\\n])*`|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|\w+|[^\s\w]/g)]
    .filter(([word]) => !/^\/[/*]/.test(word))
    .map(({ 0: word, index }) => ({ text: word, from: index, to: index + word.length }));

const NODES = ['root', 'step', 'choice', 'option', 'group'];
const SELECTING = ['evidence', 'reading', 'reading at', 'event'];
/** The names to look for in a statement: also those that it refuses but that can be read in it. */
function namesFor(kind: string): string[] {
  if (kind === 'header') return ['version', 'nonclinical', 'rationale', 'parts', 'include'];
  // `settles` is inside `ask`.
  const from = SELECTING.includes(kind) ? SELECTING : [kind];
  const own = CLAUSES.filter(({ statement, clause }) => from.includes(statement) && clause !== 'settles').map(({ clause }) => clause);
  if (own.length === 0) throw new Error(`No clauses are known for '${kind}'`);
  return ['rationale', 'cites', ...own];
}

/** Each clause begins with the words of its name, and goes on to the next one. */
function inStatement(words: readonly Word[], kind: string): Placed[] {
  const starts: [clause: string, at: number][] = [];
  words.forEach((_, i) => {
    const before = words[i - 1]?.text;
    const clause = namesFor(kind).find((name) => name.split(' ').every((word, n) => words[i + n]?.text === word));
    // The first word is the kind of the statement. `.value` and `.elapsed` belong to a name.
    if (clause === undefined || i === 0 || before === '.') return;
    // `lines` in `not a rule lines 1 to 2`, and `version` in an `include` line.
    if (before === 'rule' || (clause === 'version' && starts.some(([name]) => name === 'include'))) return;
    starts.push([clause, i]);
  });
  return starts.map(([clause, at], n) => [clause, words[at]!.from, words[(starts[n + 1]?.[1] ?? words.length) - 1]!.to]);
}

/** The same for a node of a route, where a clause can also end at a brace, and a node goes on to its closing brace. */
function inNode(words: readonly Word[]): Placed[] {
  const found: Placed[] = [];
  let at = 1;
  while (at < words.length) {
    const first = words[at]!.text;
    let end = at + 1;
    if (NODES.includes(first)) {
      let open = 0;
      do {
        if (words[end]!.text === '{') open += 1;
        if (words[end]!.text === '}') open -= 1;
        end += 1;
      } while (open > 0 || words[end - 1]!.text !== '}');
    } else if (['rationale', 'cites', 'recommend', 'stop'].includes(first)) {
      const next = ['{', '}', 'recommend', 'stop', ...NODES, ...(first === 'stop' ? [] : ['rationale', 'cites'])];
      while (!next.includes(words[end]!.text)) end += 1;
    } else {
      // A word of the opening, or a brace.
      if (found.length > 0 && !'{}'.includes(first)) throw new Error(`'${first}' is in no clause, and not in the opening`);
      at = end;
      continue;
    }
    const own = words.slice(at, end);
    const place = [own[0]!.from, own.at(-1)!.to] as const;
    if (NODES.includes(first)) found.push([first, ...place, inNode(own)]);
    else if (first === 'stop') found.push(['stop when', ...place, inStatement(own, 'stop when')]);
    else found.push([first, ...place]);
    at = end;
  }
  return found;
}

const placed = (text: string, clauses: readonly PlanClause[]): Placed[] =>
  clauses.map(({ clause, span, clauses: inside }) => {
    const place = [indexOf(text, span.start), indexOf(text, span.end)] as const;
    return inside === undefined ? [clause, ...place] : [clause, ...place, placed(text, inside)];
  });

/** The clauses that the words of a part say it has. */
function expected(text: string, { span, kind }: PlanPart): Placed[] {
  const [from, to] = [indexOf(text, span.start), indexOf(text, span.end)];
  const words = wordsOf(bare(text)).filter((word) => from <= word.from && word.to <= to);
  expect(words.length).toBeGreaterThan(0);
  return NODES.includes(kind!) ? inNode(words) : inStatement(words, kind!);
}

/** Checks every part of a text, and gives how many of them can be read. */
function checkWords(text: string): number {
  const sound = (partsOf(text, FILE).parts ?? []).filter((part) => {
    // A broken part has no clauses, and every other one has a list, if only an empty one.
    if (part.kind === null) expect(part.clauses).toBeNull();
    return part.kind !== null;
  });
  for (const part of sound) expect([text, part.kind, part.name, placed(text, part.clauses!)]).toEqual([text, part.kind, part.name, expected(text, part)]);
  return sound.length;
}

// ---- Each statement with every clause ------------------------------------------------------------

/** One clause to a line, so that the text of each clause is known by hand. */
const write = (opening: string, clauses: readonly Shown[]): string => [opening, ...clauses.map(([, text]) => text)].join('\n  ');
const inDefinitions = (statement: string): string => `${HEADER}definitions {\n${statement}\n}\n`;
const outside = (statement: string): string => `${HEADER}${statement}\n`;

const RATIONALE = ['rationale', "rationale 'why'"] as const;
const CITES = ['cites', 'cites "K", S."L"'] as const;
const SELECTION: Shown[] = [
  ['policy', "policy 'p' version '0'"],
  ['records', "records 'r' version '1'"],
  ['sources', "sources 'a', 'b'"],
  ['concept', 'concept in S."V"'],
  ['corrections', "corrections 'c' version '1'"],
  ['admit', "admit episode any, encounter any, kind 'lab', 'note'"],
];
const ASK = ['ask', "ask clinician 'Seen?' answers 'Yes', 'No' settles missing, indeterminate"] as const;
const DURING = ['during', 'during current "P" through 6 weeks after'] as const;
const TIMES: Shown[] = [
  ['current within', 'current within 2 weeks'],
  ['counts from', 'counts from 2 weeks after "Ev" counts when missing'],
  ['not within', 'not within 2 weeks after "Ev"'],
  ['not within', 'not within 3 days after "Other" counts when missing'],
  DURING,
];

/** `[statement in CLAUSES, opening, clauses, text around it]` */
const FULL: [string, string, Shown[], (statement: string) => string][] = [
  ['codesystem', `codesystem "C": 'c'`, [['version', "version '1'"], RATIONALE, CITES], inDefinitions],
  ['valueset', `valueset "V": 'v'`, [['version', "version '1'"], CITES, RATIONALE], inDefinitions],
  ['expansion', 'expansion S."V"', [['covers', 'covers "C", "D"'], ['codes', `codes { 'x' from "C", 'y' from "D" }`], CITES, RATIONALE], inDefinitions],
  ['expansion', 'expansion "V"', [['covers', 'covers "C"'], ['codes', 'codes none']], inDefinitions],
  [
    'citation',
    'citation "K"',
    [['file', "file 'k.md'"], ['sha256', "sha256 '00'"], RATIONALE, ['quote line', "quote line 3 'x'"], ['lines', 'lines 1 to 9'], ['quote line', "quote line 4 'y'"]],
    inDefinitions,
  ],
  [
    'period',
    'period "P"',
    [
      ['one for each', 'one for each "Ev"'],
      ['starts', 'starts on "A"'],
      ['starts', 'starts 40 weeks before "B"'],
      ['ends on', 'ends on "E"'],
      ['lasts at most', 'lasts at most 42 weeks'],
      ['check visits', 'check visits'],
      RATIONALE,
      CITES,
    ],
    inDefinitions,
  ],
  ['covers', "covers 'k.md'", [['lines', 'lines 1 to 9'], ['not a rule', "not a rule lines 2 to 3 'title'"], ['not a rule', "not a rule lines 5 to 5 'blank'"]], outside],
  [
    'evidence',
    'evidence "E"',
    [...SELECTION, ['established when', `established when "v" = 'yes'`], ['refuted when', 'refuted when undecided "U"'], ASK, ['use', 'use latest only when established follows refuted'], ...TIMES, RATIONALE, CITES],
    outside,
  ],
  // An undecided evidence has only these two.
  ['undecided evidence', 'evidence "E": undecided "U"', [CITES, RATIONALE], outside],
  ['applicability', 'applicability "Ap": "A" and not "B"', [RATIONALE, CITES], outside],
  // The condition is in the opening, also with the clause word `elapsed` after a dot.
  ['define', 'define "D": "Ev".elapsed >= 2 weeks', [CITES, RATIONALE], outside],
  ['undecided', 'undecided "U": Boolean', [['cites', 'cites "C"'], ['explains', "explains 'x'"], ['rationale', "rationale 'y'"]], outside],
  ['finding', 'finding "F": "A" or "B"', [['label', "label 'l'"], ['heading', "heading 'h'"], ['urgency', 'urgency undecided "U"'], CITES, RATIONALE], outside],
  [
    'recommendation',
    'recommendation "R"',
    [
      // `dose`, `route` and `note` are inside `action`.
      ['action', "action medication 'm' dose Interval[1 'mg', 2 'mg'] route 'mouth' note 'n'"],
      ['direction', 'direction against'],
      ['strength', "strength 'weak'"],
      ['indicated when', 'indicated when "A" and not "B"'],
      ['requires', 'requires "A", not "B"'],
      ['excluded when', 'excluded when undecided list "U"'],
      ['overrides', 'overrides "B", "C"'],
      ['safety', "safety 's' version '1'"],
      ['review', 'review clinician with patient'],
      RATIONALE,
      CITES,
    ],
    outside,
  ],
  [
    'recommendation',
    'recommendation "R"',
    [
      ['review', 'review clinician'],
      ['safety', 'safety none'],
      ['excluded when', 'excluded when none'],
      ['requires', 'requires none'],
      ['indicated by routes', 'indicated by routes'],
      ['strength', 'strength none'],
      ['direction', 'direction for'],
      ['action', "action education 'e'"],
    ],
    outside,
  ],
  [
    'reading',
    'reading "Re"',
    [
      ...SELECTION,
      ['unit', "unit 'mg' step 1 'mg'"],
      ['use', 'use latest'],
      ASK,
      ['value', 'value "v"'],
      ['advances daily', 'advances daily while "A"'],
      ...TIMES,
      RATIONALE,
      CITES,
    ],
    outside,
  ],
  ['reading', 'reading "Re"', [...SELECTION, ['unit', 'unit days step 1 day'], ['use', 'use latest'], ['reaches', 'reaches 280 days on "due" while "A"']], outside],
  ['event', 'event "Ev"', [...SELECTION, ['dated by', 'dated by "d"'], ['use', 'use first'], ['elapsed', 'elapsed days'], ASK, DURING, RATIONALE, CITES], outside],
  ['known', 'known "Kn": "E" false when missing, indeterminate', [RATIONALE, CITES], outside],
  ['only one', 'only one "O": "A", "B"', [CITES, RATIONALE], outside],
  ['sequence', 'sequence "S": "A" after "B"', [CITES, RATIONALE], outside],
];

// The route of the card, with something in every kind of node.
const STOP: Shown = ['stop when', `stop when "Cold" or "Late" rationale 'r' cites "K"`, [['rationale', "rationale 'r'"], ['cites', 'cites "K"']]];
const option = (name: string): Shown => [
  'option',
  `option "${name}" when "${name} milk" rationale 'o' cites "K" { recommend "Pour" /* in */ stop when "Cold" }`,
  [['rationale', "rationale 'o'"], ['cites', 'cites "K"'], ['recommend', 'recommend "Pour"'], ['stop when', 'stop when "Cold"', []]],
];
const CHOICE: Shown = ['choice', `choice "Milk" one of cites "K" rationale 'c' { ${option('Has')[1]}\n ${option('No')[1]} }`, [['cites', 'cites "K"'], ['rationale', "rationale 'c'"], option('Has'), option('No')]];
const GROUP: Shown = ['group', `group "G" rationale 'g' cites "K" { recommend "A" stop when "Late" }`, [['rationale', "rationale 'g'"], ['cites', 'cites "K"'], ['recommend', 'recommend "A"'], ['stop when', 'stop when "Late"', []]]];
const STEP: Shown = [
  'step',
  `step "Cup" when "Clean" and not "Cracked" cites "K" rationale 's' { ${CHOICE[1]}\n recommend S."Saucer" ${STOP[1]} ${GROUP[1]} }`,
  [['cites', 'cites "K"'], ['rationale', "rationale 's'"], CHOICE, ['recommend', 'recommend S."Saucer"'], STOP, GROUP],
];
const ROUTE: Shown[] = [['cites', 'cites "C"'], ['rationale', "rationale 'why'"], STOP, STEP, ['recommend', 'recommend "Tea"']];
const ROOT = `root "Morning" when "Kettle on" cites "C" rationale 'why' {\n  ${STOP[1]}\n  ${STEP[1]}\n  recommend "Tea"\n}`;

describe('a statement with every clause it can have', () => {
  it.each(FULL)('%s: %s', (_statement, opening, clauses, around) => {
    const text = around(write(opening, clauses));
    expect(parseProgram(text, FILE).diagnostics).toEqual([]);
    expect(clausesOf(text)).toEqual(clauses);
  });

  it('has each clause of CLAUSES under its name', () => {
    const seen = new Set<string>();
    const see = (statement: string, clauses: readonly Shown[]): void => {
      for (const [clause, , inside] of clauses) {
        seen.add(`${statement}: ${clause}`);
        if (NODES.includes(statement) && statement !== 'choice') seen.add(`node: ${clause}`);
        if (inside !== undefined) see(clause, inside);
      }
    };
    for (const [statement, opening, clauses, around] of FULL) see(statement, clausesOf(around(write(opening, clauses))));
    see('root', clausesOf(outside(ROOT)));
    const header = "ppl 2\nlibrary X version '1' nonclinical rationale 'r' parts \"A\"\n";
    see('library', shown(header, partsIn(header)[0]!.clauses!));
    // An `include` line is one clause, `medication` is inside `action`, and `settles` is inside `ask`.
    const listed = CLAUSES.filter(({ statement, clause }) => !['include', 'medication'].includes(statement) && clause !== 'settles');
    expect(listed.length).toBeGreaterThan(100);
    expect(listed.map(({ statement, clause }) => `${statement}: ${clause}`).filter((each) => !seen.has(each))).toEqual([]);
  });

  it('has its clauses in the order of the text, not that of CLAUSES', () => {
    const [, opening, clauses] = FULL.find(([statement]) => statement === 'recommendation')!;
    const turned = [...clauses].reverse();
    expect(clausesOf(outside(write(opening, turned)))).toEqual(turned);
  });
});

describe('the clauses of a part', () => {
  const RECOMMENDATION = FULL.find(([statement]) => statement === 'recommendation')!;
  const clauses = RECOMMENDATION[2];
  const recommendation = (change: (clauses: Shown[]) => Shown[]): string => outside(write('recommendation "R"', change([...clauses])));

  it('have `overrides`, with exactly its words', () => {
    const list = clausesOf(recommendation((all) => all));
    expect(list.filter(([clause]) => clause === 'overrides')).toEqual([['overrides', 'overrides "B", "C"']]);
  });

  it('do not have one that is left out, which is a mistake of the part', () => {
    const without = clauses.filter(([clause]) => clause !== 'strength');
    const text = recommendation(() => without);
    const part = partsIn(text)[1]!;
    expect(part).toMatchObject({ kind: 'recommendation', node: { kind: 'recommendation' }, diagnostics: [{ code: 'MISSING_CLAUSE' }] });
    expect(shown(text, part.clauses!)).toEqual(without);
  });

  it('are null when the words cannot be read, and those of the next part are still there', () => {
    const text = `${recommendation((all) => all.map((each) => (each[0] === 'strength' ? ['strength', 'strength'] : each)))}define "D": "A" cites "C"\n`;
    const [, broken, next] = partsIn(text);
    expect(broken).toMatchObject({ kind: null, name: 'R', clauses: null });
    expect(shown(text, next!.clauses!)).toEqual([['cites', 'cites "C"']]);
  });

  it('have both of two `strength` lines, in the order of the text, and one mistake', () => {
    const twice: Shown[] = [...clauses, ['strength', "strength 'strong'"]];
    const text = recommendation(() => twice);
    const part = partsIn(text)[1]!;
    expect(part).toMatchObject({ kind: 'recommendation', diagnostics: [{ code: 'REPEATED_CLAUSE' }] });
    expect(shown(text, part.clauses!)).toEqual(twice);
    expect(names(twice).filter((name) => name === 'strength')).toHaveLength(2);
  });

  it('have a clause twice that is written twice with the same words, each at its own place', () => {
    const [first, second, ...others] = partsIn(`${HEADER}define "D": "A"\ncites "C"\ncites "C"\n`)[1]!.clauses!;
    expect([first!.span.start.line, second!.span.start.line, others]).toEqual([4, 5, []]);
  });

  it('are an empty list for a `define` with only its condition', () => {
    expect(partsIn(outside('define "A": true /* x */ or "B"'))[1]).toMatchObject({ kind: 'define', clauses: [] });
  });

  // Each of these is refused, and the statement keeps its kind. A form must show the words all the same.
  it.each<[string, string, Shown[], (statement: string) => string]>([
    ['the short form of a reading', 'reading "N": "Re" at "Ev"', [['unit', "unit 'mg' step 1 'mg'"], ['use', 'use latest'], RATIONALE, CITES], outside],
    ['a criterion in a reading', 'reading "Re"', [...SELECTION, ['unit', "unit 'mg' step 1 'mg'"], ['use', 'use latest'], ['established when', `established when "v" = 'yes'`], ['refuted when', `refuted when "v" = 'no'`]], outside],
    ['what an event cannot have', 'event "Ev"', [...SELECTION, ['dated by', 'dated by "d"'], ['use', 'use first'], ['elapsed', 'elapsed days'], ['current within', 'current within 2 weeks'], ['established when', `established when "v" = 'yes'`]], outside],
    ['a selection in an undecided evidence', 'evidence "E": undecided "U"', [SELECTION[0]!, ['refuted when', `refuted when "v" = 'no'`], CITES], outside],
    ['`cites` in a citation', 'citation "K"', [['file', "file 'k.md'"], ['sha256', "sha256 '00'"], ['lines', 'lines 1 to 9'], CITES], inDefinitions],
  ])('have one that the statement refuses: %s', (_what, opening, list, around) => {
    const text = around(write(opening, list));
    expect(partsIn(text)[1]!.diagnostics).not.toEqual([]);
    expect(clausesOf(text)).toEqual(list);
  });

  it('are the same on the wrong side of the braces of the definitions', () => {
    for (const text of [outside(`codesystem "C": 'c' version '1' cites "K"`), inDefinitions('define "D": "A" cites "K"')]) {
      expect(partsIn(text)[1]!.diagnostics).toHaveLength(1);
      expect(clausesOf(text).at(-1)).toEqual(['cites', 'cites "K"']);
    }
  });

  it('belong to their own part, in braces with several', () => {
    const text = inDefinitions(`codesystem "C": 'c' version '1' valueset "V": 'v' // none\n period "P" starts on "A" lasts at most 2 weeks`);
    expect(partsIn(text).slice(1).map((part) => shown(text, part.clauses!))).toEqual([
      [['version', "version '1'"]],
      [],
      [['starts', 'starts on "A"'], ['lasts at most', 'lasts at most 2 weeks']],
    ]);
  });

  it('stand at their place for comments beside them, which stay in `comments`', () => {
    const text = outside(`define "D": "A" /* before */ rationale /* in */ 'r' // after\n  /* between */ cites "C" /* x */, "D" /* last */`);
    const list = partsIn(text)[1]!.clauses!;
    expect(shown(text, list)).toEqual([['rationale', "rationale /* in */ 'r'"], ['cites', 'cites "C" /* x */, "D"']]);
    const inClause = partsOf(text, FILE).comments.map(({ span }) => {
      const at = list.find((clause) => indexOf(text, clause.span.start) <= indexOf(text, span.start) && indexOf(text, span.end) <= indexOf(text, clause.span.end));
      return [slice(text, span), at?.clause ?? null];
    });
    expect(inClause).toEqual([['/* before */', null], ['/* in */', 'rationale'], ['// after', null], ['/* between */', null], ['/* x */', 'cites'], ['/* last */', null]]);
  });

  it('count columns in characters, with accented and wide ones before and in them, a byte-order mark and \\r\\n', () => {
    const text = `\uFEFF${HEADER}define "\u{1F375}": "\u00e9" /* \u{1F375} */ cites "\u{1F375}" rationale 'e\u0301'\n`.replace(/\n/g, '\r\n');
    // By hand: `define "T": "e" /* T */ ` is 24 characters, so `cites "T"` is 25 to 33 and ends in 34. `rationale`
    // starts in 35. Its quote holds two characters, an e and its accent, so it is 45 to 48 and ends in 49.
    expect(partsIn(text)[1]!.clauses).toEqual([
      { clause: 'cites', span: { file: FILE, start: { line: 3, column: 25 }, end: { line: 3, column: 34 } } },
      { clause: 'rationale', span: { file: FILE, start: { line: 3, column: 35 }, end: { line: 3, column: 49 } } },
    ]);
  });

  it('are not found in quoted text or in a comment', () => {
    const text = outside(`define "cites": "rationale" // cites "A"\n  rationale 'cites "B" rationale'`);
    expect(clausesOf(text)).toEqual([['rationale', `rationale 'cites "B" rationale'`]]);
  });

  it('are those of their own part when another part is broken, or an `include` stands between', () => {
    const sound = 'define "D": "A" cites "C"';
    for (const other of ['define "B": and', 'step "S" when "A" { recommend "P" }', "include S version '1'", 'parts "A"', "include S version 3"]) {
      const text = `${HEADER}define "First": "A" rationale 'f'\n${other}\n${sound}\n`;
      const parts = partsIn(text);
      expect(parts.map(({ kind }) => kind)).toEqual(['header', 'define', null, 'define']);
      expect(parts.map((part) => part.clauses && shown(text, part.clauses))).toEqual([[['version', "version '1'"]], [['rationale', "rationale 'f'"]], null, [['cites', 'cites "C"']]]);
    }
  });
});

describe('a route', () => {
  it('holds its clauses and nodes, and each node its own', () => {
    expect(parseProgram(outside(ROOT), FILE).diagnostics).toEqual([]);
    expect(clausesOf(outside(ROOT))).toEqual(ROUTE);
  });

  it('holds the card’s example', () => {
    const text = outside(`root "R" when "A" cites "C" {
  stop when "B" rationale 'r'
  step "S" when "A" { choice "Ch" one of { option "O" when "A" { } option "P" when "B" { } } }
}`);
    const bareNames = (list: readonly Shown[]): unknown[] => list.map(([clause, , inside]) => (inside === undefined ? clause : [clause, bareNames(inside)]));
    expect(bareNames(clausesOf(text))).toEqual(['cites', ['stop when', ['rationale']], ['step', [['choice', [['option', []], ['option', []]]]]]]);
  });

  it('has a group at the top, which holds roots and groups', () => {
    const root = `root "R" when "A" rationale 'r' { recommend "P" }`;
    const inner = `group "I" { ${root} }`;
    const inRoot: Shown[] = [['rationale', "rationale 'r'"], ['recommend', 'recommend "P"']];
    expect(clausesOf(outside(`group "G" cites "K" { ${root} ${inner} }`))).toEqual([
      ['cites', 'cites "K"'],
      ['root', root, inRoot],
      ['group', inner, [['root', root, inRoot]]],
    ]);
  });

  it('has a clause twice that is written twice in a node or in a `stop when`', () => {
    const stop = `stop when "B" rationale 'one' rationale 'two'`;
    const step = `step "S" when "A" cites "K" rationale 'x' cites "L" { recommend "P" recommend "P" ${stop} ${stop} }`;
    const inStop: Shown[] = [['rationale', "rationale 'one'"], ['rationale', "rationale 'two'"]];
    const text = outside(`root "R" when "A" { ${step} }`);
    expect(partsIn(text)[1]!.diagnostics).not.toEqual([]);
    expect(clausesOf(text)).toEqual([
      [
        'step',
        step,
        [
          ['cites', 'cites "K"'],
          ['rationale', "rationale 'x'"],
          ['cites', 'cites "L"'],
          ['recommend', 'recommend "P"'],
          ['recommend', 'recommend "P"'],
          ['stop when', stop, inStop],
          ['stop when', stop, inStop],
        ],
      ],
    ]);
  });

  it('is one broken part without clauses when a node in it is broken', () => {
    expect(partsIn(outside('root "R" when "A" cites "C" { step "S" when { recommend "P" } }'))[1]).toMatchObject({ kind: null, name: 'R', clauses: null });
  });
});

describe('the header', () => {
  const header = (text: string) => {
    const part = partsIn(text)[0]!;
    return { kind: part.kind, name: part.name, clauses: part.clauses && shown(text, part.clauses) };
  };

  it('has its name and its clauses, and each `include` line as one', () => {
    const text = `ppl 2\nlibrary Prism.Demo.X version '1' // v\nnonclinical\nrationale 'why'\ninclude A.B version '1'\nparts "One", "Two"\ninclude B version '2' called Bee\ndefine "D": "A"\n`;
    expect(header(text)).toEqual({
      kind: 'header',
      name: 'Prism.Demo.X',
      clauses: [
        ['version', "version '1'"],
        ['nonclinical', 'nonclinical'],
        ['rationale', "rationale 'why'"],
        ['include', "include A.B version '1'"],
        ['parts', 'parts "One", "Two"'],
        ['include', "include B version '2' called Bee"],
      ],
    });
    expect(parseProgram(text, FILE).tree!.library.name.value).toBe('Prism.Demo.X');
  });

  it('has the name as the tree gives it, also with quotes, an escape and a comment in it', () => {
    const text = `ppl 2\nlibrary "My \\"own\\" plan" /* c */ . \`caf\u00e9\`.X version '1'\n`;
    expect(header(text).name).toBe('My "own" plan.caf\u00e9.X');
    expect(parseProgram(text, FILE).tree!.library.name.value).toBe('My "own" plan.caf\u00e9.X');
  });

  it('has both of two `parts` lines, and two equal `include` lines', () => {
    const lines = ['parts "A"', "include S version '1'", 'parts "B"', "include S version '1'"];
    expect(header(`${HEADER}${lines.join('\n')}\n`).clauses).toEqual([['version', "version '1'"], ...lines.map((line) => [line.split(' ')[0], line])]);
  });

  it('of a part file has the part’s own name, and no clauses', () => {
    expect(header('ppl 2\npart "Part one" of Prism.Demo.X\ndefine "D": "A"\n')).toEqual({ kind: 'header', name: 'Part one', clauses: [] });
  });

  it('of a part file has the clauses that belong in the main file, which are refused', () => {
    const text = `ppl 2\npart P of X nonclinical rationale 'r'\nparts "P"\ninclude S version '1'\n`;
    expect(partsIn(text)[0]!.diagnostics).toHaveLength(4);
    expect(header(text)).toEqual({
      kind: 'header',
      name: 'P',
      clauses: [['nonclinical', 'nonclinical'], ['rationale', "rationale 'r'"], ['parts', 'parts "P"'], ['include', "include S version '1'"]],
    });
  });

  it('without its version has the mistake, and no `version` of an `include` in its place', () => {
    const text = "ppl 2\nlibrary X.Y\ninclude S version '1'\n";
    expect(partsIn(text)[0]!.diagnostics).toMatchObject([{ code: 'MISSING_CLAUSE' }]);
    expect(header(text)).toEqual({ kind: 'header', name: 'X.Y', clauses: [['include', "include S version '1'"]] });
  });

  it.each([
    ['a word that is wrong', "ppl 2\nlibrary X.Y versin '1'\n", 'X.Y'],
    ['a version that is a number', 'ppl 2\nlibrary X.Y version 1\n', 'X.Y'],
    ['an `include` line that is wrong', "ppl 2\nlibrary X.Y version '1'\ninclude S version 3\n", 'X.Y'],
    ['a part of no plan', 'ppl 2\npart "P" of\n', 'P'],
    ['no name', "ppl 2\nlibrary version '1'\n", null],
    ['only an `include` line', "include S version '1'\n", null],
  ])('that is broken has its name when it can be read: %s', (_what, text, name) => {
    expect(header(`${text}define "D": "A" cites "C"\n`)).toEqual({ kind: null, name, clauses: null });
    // The statement after it is still whole.
    expect(clausesOf(`${text}define "D": "A" cites "C"\n`)).toEqual([['cites', 'cites "C"']]);
  });

  it('is not there when the text begins with a statement, which has its own name and clauses', () => {
    const text = 'define "D": "A" cites "C"\n';
    const parts = partsIn(text);
    expect(parts).toHaveLength(1);
    expect(parts[0]).toMatchObject({ kind: 'define', name: 'D' });
    expect(shown(text, parts[0]!.clauses!)).toEqual([['cites', 'cites "C"']]);
  });
});

// ---- Every program of the tests ---------------------------------------------------------------

// Collected as in parts.test.ts.
const testsDir = join(__dirname, '..');
const files = readdirSync(testsDir, { recursive: true }).map(String).sort();
const planFiles = files.filter((file) => file.endsWith('.ppl')).map((file) => [file, readFileSync(join(testsDir, file), 'utf8')] as const);

/** Each string or template without a hole in a test file. */
const strings = files
  .filter((file) => file.endsWith('.ts') && file !== join('text', 'clauses.test.ts'))
  .flatMap((file) => {
    const found: [string, string][] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isStringLiteralLike(node)) found.push([`${file} ${found.length + 1}`, node.text]);
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile(file, readFileSync(join(testsDir, file), 'utf8'), ts.ScriptTarget.Latest));
    return found;
  });
const plansInCode = strings.filter(([, text]) => /^\s*ppl \d+\s+\S/.test(text));
/** Statements written without a header. They get one. */
const KINDS = /^\s*(codesystem|valueset|expansion|citation|period|evidence|applicability|define|undecided|finding|recommendation|covers|root|group|sequence|reading|event|known|only one|definitions)\s+["'{\w]/;
const statementsInCode = strings.filter(([, text]) => KINDS.test(text)).map(([name, text]) => [name, HEADER + text] as const);
const builtPlans: (readonly [string, string])[] = [
  ['support/programs', program()],
  ...Object.entries(queries).flatMap(([name, value]) => (typeof value === 'object' && value !== null && 'text' in value ? [[`conformance/queries ${name}`, String(value.text)] as const] : [])),
];
const everyPlan = [...planFiles, ...plansInCode, ...builtPlans];

describe('every program of the tests', () => {
  it('is really collected', () => {
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(plansInCode.length).toBeGreaterThanOrEqual(25);
    expect(statementsInCode.length).toBeGreaterThanOrEqual(25);
    expect(builtPlans.length).toBeGreaterThanOrEqual(7);
    const read = [...everyPlan, ...statementsInCode].flatMap(([, text]) => (partsOf(text, FILE).parts ?? []).filter(({ kind }) => kind !== null));
    expect(read.length).toBeGreaterThanOrEqual(500);
  });

  // Guards the check itself. In a plan without a mistake the words must show every clause that is required, and none
  // twice that may not be repeated.
  it('has in its words the clauses that CLAUSES asks for', () => {
    let seen = 0;
    for (const [, text] of everyPlan.filter(([, plan]) => parseProgram(plan, FILE).diagnostics.length === 0)) {
      for (const part of partsIn(text)) {
        const { kind, name } = part;
        const words = wordsOf(slice(text, part.span));
        // A route asks for none. `ppl 2 part` begins a part file, and `evidence "E":` an undecided evidence.
        if (kind === null || NODES.includes(kind) || (kind === 'header' && words[2]!.text === 'part')) continue;
        const statement = kind === 'header' ? 'library' : kind === 'evidence' && words[2]!.text === ':' ? 'undecided evidence' : kind;
        const found = expected(text, part).map(([clause]) => clause);
        const rules = CLAUSES.filter((rule) => rule.statement === statement);
        expect([name, rules.filter(({ state, clause }) => state === 'required' && !found.includes(clause))]).toEqual([name, []]);
        expect([name, rules.filter(({ repeats, clause }) => !repeats && found.indexOf(clause) !== found.lastIndexOf(clause))]).toEqual([name, []]);
        seen += 1;
      }
    }
    expect(seen).toBeGreaterThanOrEqual(400);
  });

  it.each(everyPlan)('%s: has each word of a sound part in its opening, in one clause, or as a brace of a route', (_name, text) => {
    const { tree } = parseProgram(text, FILE);
    const sound = checkWords(text);
    if (tree !== null) expect(sound).toBe(tree.statements.length + 1);
  });

  it('also holds for the statements that the tests write without a header', () => {
    expect(statementsInCode.reduce((sum, [, text]) => sum + checkWords(text), 0)).toBeGreaterThan(statementsInCode.length);
  });
});

it('a plan of every kind of statement with one word taken out still has each word of a sound part in its place', () => {
  const definitions = FULL.filter(([, , , around]) => around === inDefinitions).map(([, opening, clauses]) => write(opening, clauses));
  const others = FULL.filter(([, , , around]) => around === outside).map(([, opening, clauses]) => write(opening, clauses));
  const plan = [`${HEADER}nonclinical\ninclude S version '1'`, 'definitions {', ...definitions, '}', ...others, ROOT].join('\n');
  expect(checkWords(plan)).toBe(FULL.length + 2);
  const words = wordsOf(plan);
  expect(words.length).toBeGreaterThan(500);
  let sound = 0;
  // Every third word, so that the test stays quick. Spaces in its place keep everything else where it was.
  for (const { from, to } of words.filter((_, i) => i % 3 === 0)) sound += checkWords(plan.slice(0, from) + ' '.repeat(to - from) + plan.slice(to));
  expect(sound).toBeGreaterThan(words.length);
});
