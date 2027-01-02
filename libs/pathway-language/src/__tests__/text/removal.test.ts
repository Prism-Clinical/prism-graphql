import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as ts from 'typescript';
import * as library from '../../index';
import { factsOf } from '../../text/facts';
import { partsOf } from '../../text/parts';
import type { PlanPart } from '../../text/parts';
import { removalOf } from '../../text/removal';
import type { Removal } from '../../text/removal';
import type { Position } from '../../text/span';
import { usesOf } from '../../text/uses';
import { program } from '../support/programs';

/**
 * B2.7: what goes with a part that is removed, and what still uses it (R-BLD-14, 32, 33). Expected values are worked
 * out by hand from the card. Over whole programs, what to expect is found by cutting the parts out of the text and
 * reading it again.
 */

const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";

const partsIn = (text: string): readonly PlanPart[] => {
  const { parts } = partsOf(text, FILE);
  expect(parts).not.toBeNull();
  return parts!;
};

/** What is true of every answer. */
function checked(parts: readonly PlanPart[], part: number): Removal {
  const removal = removalOf(parts, part);
  expect(removal).not.toBeNull();
  const { parts: gone, usedBy } = removal!;
  expect(gone).toContain(part);
  for (const list of [gone, usedBy]) {
    // By place, each once, and each a part that is there and is not the header.
    expect(list).toEqual([...new Set(list)].sort((a, b) => a - b));
    for (const i of list) expect(parts[i]!.kind).not.toBe('header');
  }
  expect(usedBy.filter((i) => gone.includes(i))).toEqual([]);
  return removal!;
}

/** Each part in words, such as `evidence E`. The second part with the same words is `evidence E (2)`. */
function wordsOf(parts: readonly PlanPart[]): string[] {
  const plain = parts.map(({ kind, name }) => `${kind} ${name}`);
  return plain.map((each, i) => {
    const count = plain.slice(0, i + 1).filter((other) => other === each).length;
    return count === 1 ? each : `${each} (${count})`;
  });
}

/** What goes with the part that these words say. */
function removing(text: string, part: string): { parts: string[]; usedBy: string[]; certain: boolean } {
  const parts = partsIn(text);
  const words = wordsOf(parts);
  expect(words).toContain(part);
  const { parts: gone, usedBy, certain } = checked(parts, words.indexOf(part));
  return { parts: gone.map((i) => words[i]!), usedBy: usedBy.map((i) => words[i]!), certain };
}

// ---- The statements that the texts are made of -------------------------------------------------

const C = `codesystem "C": 'http://example.org/c'\n`;
const V = `valueset "V": 'http://example.org/v'\n`;
const X = `expansion "V" covers "C" codes { 'x' from "C" }\n`;
const X2 = `expansion "V" covers "C" codes { 'y' from "C" }\n`;
const S1 = `citation "S1" file 'x.txt' sha256 '${'a'.repeat(64)}' lines 3 to 4 quote line 3 'three'\n`;
const LISTS = `definitions {\n${C}${V}${X}}\n`;
/** Evidence on a code list, with every clause that it needs. */
const evidence = (name: string, yes = `assertion = 'Affirmed'`): string =>
  `evidence "${name}"
  policy 'p' version '1'
  records 'r' version '1'
  sources 'ehr'
  concept in "V"
  corrections 'c' version '1'
  admit episode same, encounter same, kind 'note'
  current within 5 weeks
  established when ${yes}
  refuted when assertion = 'Denied'
  use agreed
  ask clinician 'Is it so?' answers 'yes', 'no'
`;
const E = evidence('E');
const F = evidence('F');
const D = 'define "D": "E".value\n';
const G = 'define "G": "F".value\n';
const N = 'define "N": not "E".value\n';
const U = `undecided "U": Evidence explains 'x'\n`;
const OPEN = 'evidence "E": undecided "U"\n';
const recommendation = (requires: string, safety = `'s' version '0'`): string =>
  `recommendation "R"
  action education 'Drink water'
  direction for
  strength none
  indicated when true
  requires ${requires}
  excluded when none
  safety ${safety}
  review clinician
  cites "S1"
`;
/** With the source that a recommendation needs. */
const WITH_SOURCE = `definitions {\n${C}${V}${X}${S1}}\n`;
const BROKEN = 'define "B": and\n';

const FACT = ['valueset V', 'expansion V', 'evidence E', 'define D'];
const FREE = { usedBy: [], certain: true };

it('the package exports it', () => {
  expect(library.removalOf).toBe(removalOf);
});

// ---- The table of the card ---------------------------------------------------------------------

describe('the define of a fact', () => {
  const PLAN = HEADER + LISTS + E + D;

  it('takes the code list, its expansion and the evidence with it when nothing names the fact', () => {
    expect(removing(PLAN, 'define D')).toEqual({ parts: FACT, ...FREE });
  });

  it('takes the same four, used by the recommendation that requires it', () => {
    const text = HEADER + WITH_SOURCE + E + D + recommendation('"D"');
    expect(removing(text, 'define D')).toEqual({ parts: FACT, usedBy: ['recommendation R'], certain: true });
  });

  it('leaves a code list that another fact has, with its expansion', () => {
    const text = HEADER + LISTS + E + D + F + G;
    expect(removing(text, 'define D')).toEqual({ parts: ['evidence E', 'define D'], ...FREE });
    expect(removing(text, 'define G')).toEqual({ parts: ['evidence F', 'define G'], ...FREE });
  });

  it('goes alone when its evidence has two names', () => {
    const text = `${PLAN}define "D2": "E".value\n`;
    expect(removing(text, 'define D')).toEqual({ parts: ['define D'], ...FREE });
    expect(removing(text, 'define D2')).toEqual({ parts: ['define D2'], ...FREE });
  });

  it('goes alone when a rule with `not` reads the evidence, and the code list stays for that evidence', () => {
    const parts = partsIn(PLAN + N);
    // The fact says only that the evidence is used, and nothing of the code list: 4 is the evidence, 6 the rule.
    expect(factsOf(parts)).toMatchObject([{ evidence: 4, alsoUsedBy: [{ part: 4, by: 6 }] }]);
    expect(removing(PLAN + N, 'define D')).toEqual({ parts: ['define D'], ...FREE });
  });

  it('leaves a code list with two expansions, and both of them', () => {
    const text = `${HEADER}definitions {\n${C}${V}${X}${X2}}\n${E}${D}`;
    expect(removing(text, 'define D')).toEqual({ parts: ['evidence E', 'define D'], ...FREE });
  });

  it('takes the open item with it, unless another fact is open for the same reason', () => {
    const text = HEADER + U + OPEN + D;
    expect(removing(text, 'define D')).toEqual({ parts: ['undecided U', 'evidence E', 'define D'], ...FREE });
    const both = `${text}evidence "F": undecided "U"\n${G}`;
    expect(removing(both, 'define D')).toEqual({ parts: ['evidence E', 'define D'], ...FREE });
    expect(removing(both, 'define G')).toEqual({ parts: ['evidence F', 'define G'], ...FREE });
  });
});

it('a citation that a rule cites goes alone, and is used by the rule', () => {
  const text = `${HEADER}definitions {\n${S1}}\ndefine "P": true cites "S1"\n`;
  expect(removing(text, 'citation S1')).toEqual({ parts: ['citation S1'], usedBy: ['define P'], certain: true });
});

it('it cannot be told while a clause is missing in some other part', () => {
  const text = `${HEADER}${LISTS}${E}${D}${F.replace("  sources 'ehr'\n", '')}`;
  const parts = partsIn(text);
  // The evidence F can be read. Only its missing clause is a mistake.
  expect(parts.filter(({ diagnostics }) => diagnostics.length > 0).map(({ kind, name }) => [kind, name])).toEqual([['evidence', 'F']]);
  expect(removing(text, 'define D')).toEqual({ parts: ['evidence E', 'define D'], usedBy: [], certain: false });
});

// ---- More of the define of a fact ----------------------------------------------------------------

describe('more of the define of a fact', () => {
  const PLAN = HEADER + LISTS + E + D;

  it('the parts stand by place, not in the order of the fact', () => {
    const text = `${HEADER}${D}${E}definitions {\n${X}${V}${C}}\n`;
    expect(removing(text, 'define D')).toEqual({ parts: ['define D', 'evidence E', 'expansion V', 'valueset V'], ...FREE });
  });

  it('a code list without an expansion goes too, and no part stands for the expansion', () => {
    const text = `${HEADER}definitions {\n${C}${V}}\n${E}${D}`;
    expect(removing(text, 'define D')).toEqual({ parts: ['valueset V', 'evidence E', 'define D'], ...FREE });
  });

  it('the expansion stays with a code list that only a reading uses too', () => {
    const text = `${PLAN}reading "P" concept in "V"\n`;
    expect(removing(text, 'define D')).toMatchObject({ parts: ['evidence E', 'define D'], usedBy: [] });
  });

  it('an open item that a recommendation names too stays, and the evidence goes', () => {
    const text = HEADER + WITH_SOURCE + U + OPEN + D + recommendation('none', 'undecided "U"');
    expect(removing(text, 'define D')).toMatchObject({ parts: ['evidence E', 'define D'], usedBy: [] });
  });

  it('an open item stays when the evidence stays', () => {
    // Nothing but the evidence names the item, so the fact does not say that it is used.
    expect(removing(HEADER + U + OPEN + D + N, 'define D')).toEqual({ parts: ['define D'], ...FREE });
  });

  it('an open item in the yes answer of a fact with codes is no part of the fact, so it stays', () => {
    const text = HEADER + LISTS + U + evidence('E', 'undecided "U"') + D;
    expect(removing(text, 'define D')).toMatchObject({ parts: FACT, usedBy: [] });
  });

  it('a code system and a source stay, also when nothing uses them any more', () => {
    const text = `${HEADER}${WITH_SOURCE}${E}define "D": "E".value cites "S1"\n`;
    expect(removing(text, 'define D')).toEqual({ parts: FACT, ...FREE });
  });

  it('each part that uses it is there once, by place, before and after it', () => {
    // N reads D twice. The one that uses the evidence keeps it, and does not itself use what goes.
    const text = `${HEADER}define "A": "D"\n${LISTS}${E}${D}define "N": "D" and not "D"\nfinding "P": "D" label 'x'\n`;
    expect(removing(text, 'define D')).toMatchObject({ parts: FACT, usedBy: ['define A', 'define N', 'finding P'] });
  });

  it('a part that uses both the define and the evidence keeps the evidence, and is told as using the define', () => {
    const text = `${PLAN}define "N": "D" and not "E".value\n`;
    expect(removing(text, 'define D')).toEqual({ parts: ['define D'], usedBy: ['define N'], certain: true });
  });

  it('what uses only the part that uses it is not there', () => {
    const text = `${PLAN}define "A": "D"\ndefine "Z": "A"\n`;
    expect(removing(text, 'define D')).toEqual({ parts: FACT, usedBy: ['define A'], certain: true });
  });

  it('a define that is more than the value is no fact, so it goes alone', () => {
    expect(removing(HEADER + LISTS + E + N, 'define N')).toEqual({ parts: ['define N'], ...FREE });
  });
});

// ---- A code list, and every other part -------------------------------------------------------------------

describe('a code list that is chosen by itself', () => {
  const lists = (body: string): string => `${HEADER}definitions {\n${C}${body}}\n`;
  const PAIR = ['valueset V', 'expansion V'];

  it('takes its expansion with it, and is used by the evidence on it', () => {
    // The expansion names the code list too, but goes along, so it is no user.
    expect(removing(HEADER + LISTS + E, 'valueset V')).toEqual({ parts: PAIR, usedBy: ['evidence E'], certain: true });
    // Of a whole fact, the define does not name the code list.
    expect(removing(HEADER + LISTS + E + D, 'valueset V')).toEqual({ parts: PAIR, usedBy: ['evidence E'], certain: true });
  });

  it('is free with its expansion when no evidence uses it', () => {
    expect(removing(HEADER + LISTS, 'valueset V')).toEqual({ parts: PAIR, ...FREE });
    expect(removing(lists(X + V), 'valueset V')).toEqual({ parts: ['expansion V', 'valueset V'], ...FREE });
  });

  it('with two expansions takes the first, and is used by the second', () => {
    const text = lists(V + X + X2);
    expect(removing(text, 'valueset V')).toEqual({ parts: PAIR, usedBy: ['expansion V (2)'], certain: true });
    expect(removing(text + E + D, 'valueset V')).toEqual({ parts: PAIR, usedBy: ['expansion V (2)', 'evidence E'], certain: true });
    // The first by place, also when the code list stands between them.
    expect(removing(lists(X + V + X2), 'valueset V')).toEqual({ parts: ['expansion V', 'valueset V'], usedBy: ['expansion V (2)'], certain: true });
  });

  it('goes alone when it has no expansion', () => {
    expect(removing(lists(V), 'valueset V')).toEqual({ parts: ['valueset V'], ...FREE });
    expect(removing(lists(V) + E, 'valueset V')).toEqual({ parts: ['valueset V'], usedBy: ['evidence E'], certain: true });
  });

  it('leaves the expansion of another code list', () => {
    const other = `valueset "W": 'w'\nexpansion "W" covers "C" codes { 'z' from "C" }\n`;
    expect(removing(lists(other + V + X), 'valueset V')).toEqual({ parts: PAIR, ...FREE });
    expect(removing(lists(other + V + X), 'valueset W')).toEqual({ parts: ['valueset W', 'expansion W'], ...FREE });
  });

  it('takes the first expansion that can be read, as in a fact', () => {
    const text = lists(`${V}expansion "V" covers "C" codes and\n${X}`);
    expect(removing(text, 'valueset V')).toEqual({ parts: PAIR, usedBy: [], certain: false });
  });

  it('with two code lists of one name, only the first has the expansion', () => {
    // A name means the first part that has it.
    const text = lists(V + V + X);
    expect(removing(text, 'valueset V')).toEqual({ parts: PAIR, usedBy: [], certain: false });
    expect(removing(text, 'valueset V (2)')).toEqual({ parts: ['valueset V (2)'], usedBy: [], certain: false });
  });
});

describe('a part that is neither goes alone', () => {
  const PLAN = HEADER + LISTS + E + D;

  it.each([
    ['codesystem C', ['expansion V']],
    // No name means an expansion.
    ['expansion V', []],
    ['evidence E', ['define D']],
  ])('%s', (part, usedBy) => {
    expect(removing(PLAN, part)).toEqual({ parts: [part], usedBy, certain: true });
  });

  it('evidence that several rules read', () => {
    expect(removing(PLAN + N, 'evidence E')).toEqual({ parts: ['evidence E'], usedBy: ['define D', 'define N'], certain: true });
  });

  it('evidence that nothing reads, though nothing else uses its code list', () => {
    expect(removing(HEADER + LISTS + E, 'evidence E')).toEqual({ parts: ['evidence E'], ...FREE });
  });

  it('the open item and the evidence of a fact without codes', () => {
    const text = HEADER + U + OPEN + D;
    expect(removing(text, 'undecided U')).toEqual({ parts: ['undecided U'], usedBy: ['evidence E'], certain: true });
    expect(removing(text, 'evidence E')).toEqual({ parts: ['evidence E'], usedBy: ['define D'], certain: true });
  });

  it('a recommendation that uses a fact', () => {
    const text = HEADER + WITH_SOURCE + E + D + recommendation('"D"');
    expect(removing(text, 'recommendation R')).toEqual({ parts: ['recommendation R'], ...FREE });
  });

  it('a part that uses itself is not used by itself', () => {
    const text = `${HEADER}define "P": "P"\n`;
    expect(removing(text, 'define P')).toEqual({ parts: ['define P'], ...FREE });
    expect(removing(`${text}define "Q": "P"\n`, 'define P')).toEqual({ parts: ['define P'], usedBy: ['define Q'], certain: true });
  });

  it('two parts that use each other', () => {
    const text = `${HEADER}define "P": "Q"\ndefine "Q": "P"\n`;
    expect(removing(text, 'define P')).toEqual({ parts: ['define P'], usedBy: ['define Q'], certain: true });
  });
});

describe('two parts of one name, so it cannot be told', () => {
  it('a name means the first, so only that one is used', () => {
    const text = `${HEADER}define "P": true\ndefine "P": false\ndefine "Q": "P"\n`;
    expect(removing(text, 'define P')).toEqual({ parts: ['define P'], usedBy: ['define Q'], certain: false });
    expect(removing(text, 'define P (2)')).toEqual({ parts: ['define P (2)'], usedBy: [], certain: false });
  });

  it('two defines on one evidence go alone, as with two names', () => {
    const text = HEADER + LISTS + E + D + D;
    expect(removing(text, 'define D')).toEqual({ parts: ['define D'], usedBy: [], certain: false });
    expect(removing(text, 'define D (2)')).toEqual({ parts: ['define D (2)'], usedBy: [], certain: false });
  });

  it('a second evidence of the same name keeps the code list', () => {
    const text = HEADER + LISTS + E + E + D;
    expect(removing(text, 'define D')).toEqual({ parts: ['evidence E', 'define D'], usedBy: [], certain: false });
  });

  it('a define with the name of its evidence', () => {
    // "E" means the evidence, which stands first. So P uses the evidence, which stays, and nothing uses the define.
    const text = `${HEADER}${LISTS}${E}define "E": "E".value\ndefine "P": "E"\n`;
    expect(removing(text, 'define E')).toEqual({ parts: ['define E'], usedBy: [], certain: false });
  });

  it('a code list and the evidence on it: false for each part', () => {
    // "VS" means the code list, which stands first, also in the define. So the define is no fact, and the evidence looks unused.
    const body = evidence('VS').replace('concept in "V"', 'concept in "VS"');
    const text = `${HEADER}definitions {\nvalueset "VS": 'vs'\n}\n${body}define "D": "VS".value\n`;
    expect(partsIn(text).flatMap(({ diagnostics }) => diagnostics)).toEqual([]);
    expect(removing(text, 'valueset VS')).toEqual({ parts: ['valueset VS'], usedBy: ['evidence VS', 'define D'], certain: false });
    expect(removing(text, 'evidence VS')).toEqual({ parts: ['evidence VS'], usedBy: [], certain: false });
    expect(removing(text, 'define D')).toEqual({ parts: ['define D'], usedBy: [], certain: false });
  });

  it('also for a part that has a name of its own, and when the two are written in two ways', () => {
    const text = `${HEADER}${LISTS}${E}${D}define P: true\ndefine "P": false\n`;
    expect(partsIn(text).flatMap(({ diagnostics }) => diagnostics)).toEqual([]);
    expect(removing(text, 'define D')).toEqual({ parts: FACT, usedBy: [], certain: false });
  });
});

// ---- Whether it can be told --------------------------------------------------------------------------

describe('whether it can be told', () => {
  const PLAN = HEADER + LISTS + E + D;

  it.each([
    ['a broken part after it', PLAN + BROKEN],
    ['a broken part before it', HEADER + BROKEN + LISTS + E + D],
    ['a header without a version', PLAN.replace(" version '1'\n", '\n')],
    ['a clause that is there twice', `${PLAN}define "B": true rationale 'a' rationale 'b'\n`],
    ['a mistake in the define itself', `${HEADER}${LISTS}${E}define "D": "E".value rationale 'a' rationale 'b'\n`],
    ['a mistake in a part that goes with it', `${HEADER}${LISTS}${E.replace("  sources 'ehr'\n", '')}${D}`],
  ])('not with %s, and it still says what goes', (_what, text) => {
    expect(removing(text, 'define D')).toEqual({ parts: FACT, usedBy: [], certain: false });
  });

  it.each([
    ['a plan with `parts`', HEADER + 'parts "More"\n'],
    ['a plan with `parts` and `include`', `${HEADER}parts "More", "Other"\ninclude S version '1'\n`],
    ['a part file', 'ppl 2\npart "More" of A\n'],
  ])('not in %s, where no part has a mistake but another file can use it', (_what, header) => {
    const text = header + LISTS + E + D;
    expect(partsIn(text).flatMap(({ diagnostics }) => diagnostics)).toEqual([]);
    expect(removing(text, 'define D')).toEqual({ parts: FACT, usedBy: [], certain: false });
    expect(removing(text, 'evidence E')).toEqual({ parts: ['evidence E'], usedBy: ['define D'], certain: false });
  });

  it('not without a header', () => {
    expect(removing(LISTS + E + D, 'define D')).toEqual({ parts: FACT, usedBy: [], certain: false });
  });

  it('not with a broken header, because of its mistake', () => {
    // It has the name of the define here, which plays no part.
    expect(removing(`ppl 2\nlibrary D version and\n${LISTS}${E}${D}`, 'define D')).toEqual({ parts: FACT, usedBy: [], certain: false });
  });

  it.each([
    ['a header with `include`', `${HEADER}include S version '1'\n${LISTS}${E}${D}`],
    ['an include with the short name of a part', `${HEADER}include D version '1'\n${LISTS}${E}${D}`],
    ['a library with the name of a part', `ppl 2\nlibrary D version '1'\n${LISTS}${E}${D}`],
    ['a library with a rationale that speaks of parts', `ppl 2\nlibrary X version '1' rationale 'parts "More"'\n${LISTS}${E}${D}`],
    // The expansion is named after its code list, so every plan with codes has two parts of that name.
    ['an expansion with the name of its code list', PLAN],
    ['parts whose names every JavaScript object has', `${PLAN}define "constructor": true\ndefine "__proto__": true\n`],
    ['names that differ only in capitals', `${PLAN}define "d": true\n`],
  ])('yes with %s', (_what, text) => {
    expect(removing(text, 'define D')).toEqual({ parts: FACT, ...FREE });
  });

  it('yes with two expansions of one code list', () => {
    expect(removing(`${HEADER}definitions {\n${C}${V}${X}${X2}}\n`, 'expansion V (2)')).toEqual({ parts: ['expansion V (2)'], ...FREE });
  });

  it('yes with an expansion of a code list in a shared file that has the name of a part', () => {
    const text = `${HEADER}include S version '1'\ndefinitions {\n${C}expansion S."D" covers "C" codes none\n${V}${X}}\n${E}${D}`;
    expect(removing(text, 'define D')).toEqual({ parts: FACT, ...FREE });
  });

  it('not with a mistake, also when a use is known', () => {
    expect(removing(`${PLAN}define "A": "D"\n${BROKEN}`, 'define D')).toEqual({ parts: FACT, usedBy: ['define A'], certain: false });
  });

  it('a use in a broken part is hidden, so the evidence goes and it cannot be told', () => {
    expect(removing(`${PLAN}define "N": not "E".value and\n`, 'define D')).toEqual({ parts: FACT, usedBy: [], certain: false });
  });

  it('not for any other part either', () => {
    expect(removing(PLAN + BROKEN, 'evidence E')).toEqual({ parts: ['evidence E'], usedBy: ['define D'], certain: false });
  });

  it('a broken part can be removed too, and goes alone', () => {
    expect(removing(PLAN + BROKEN, 'null B')).toEqual({ parts: ['null B'], usedBy: [], certain: false });
    // A name that no sound part has means the broken one.
    expect(removing(`${PLAN}${BROKEN}define "A": "B"\n`, 'null B')).toEqual({ parts: ['null B'], usedBy: ['define A'], certain: false });
  });

  it('yes when a name means nothing, because that is no mistake of a part and hides no use', () => {
    expect(removing(`${PLAN}define "A": "Nope"\n`, 'define D')).toEqual({ parts: FACT, ...FREE });
  });
});

// ---- Which part is asked for ---------------------------------------------------------------------------

describe('a part that cannot be removed', () => {
  // 0 header, 1 C, 2 V, 3 X, 4 E, 5 D
  const parts = partsOf(HEADER + LISTS + E + D, FILE).parts!;

  it('the header', () => {
    expect(removalOf(parts, 0)).toBeNull();
    expect(removalOf(partsIn(`${HEADER}include S version '1'\n${BROKEN}`), 0)).toBeNull();
  });

  it.each([[-1], [-5], [6], [1000], [0.5], [4.5], [NaN], [Infinity], [-Infinity]])('the index %d, which is not there', (part) => {
    expect(removalOf(parts, part)).toBeNull();
  });

  it('any index of a plan without parts', () => {
    expect(removalOf([], 0)).toBeNull();
    expect(removalOf([], -1)).toBeNull();
  });

  it('the first and the last index are there', () => {
    expect(removalOf(parts, 1)).toEqual({ parts: [1], usedBy: [3], certain: true });
    expect(removalOf(parts, 5)).toEqual({ parts: [2, 3, 4, 5], usedBy: [], certain: true });
  });

  it('index 0 is there when there is no header, also as a part that goes along or that uses another', () => {
    // 0 D, 1 E, 2 U, and then 0 E, 1 U, 2 D. A text without a header has a mistake, which can be in any part.
    expect(removalOf(partsIn(D + OPEN + U), 0)).toMatchObject({ parts: [0, 1, 2], usedBy: [] });
    expect(removalOf(partsIn(OPEN + U + D), 2)).toMatchObject({ parts: [0, 1, 2], usedBy: [] });
    expect(removalOf(partsIn(D + OPEN + U), 1)).toMatchObject({ parts: [1], usedBy: [0] });
  });
});

it('the parts that are given stay as they are', () => {
  const parts = partsIn(HEADER + LISTS + E + D);
  const copy = [...parts];
  removalOf(Object.freeze(parts), 5);
  expect(parts).toEqual(copy);
});

// ---- Whole programs, with the parts cut out of the text ---------------------------------------------------

const testsDir = join(__dirname, '..');
const files = readdirSync(testsDir, { recursive: true }).map(String).sort();
const planFiles = files.filter((file) => file.endsWith('.ppl')).map((file) => [file, readFileSync(join(testsDir, file), 'utf8')] as const);
/** As in parts.test.ts: each string or template without a hole that begins with `ppl` and a number. */
const plansInCode = files
  .filter((file) => file.endsWith('.ts') && file !== join('text', 'removal.test.ts'))
  .flatMap((file) => {
    const found: [string, string][] = [];
    const visit = (node: ts.Node): void => {
      if (ts.isStringLiteralLike(node) && /^\s*ppl \d+\s+\S/.test(node.text)) found.push([`${file} ${found.length + 1}`, node.text]);
      ts.forEachChild(node, visit);
    };
    visit(ts.createSourceFile(file, readFileSync(join(testsDir, file), 'utf8'), ts.ScriptTarget.Latest));
    return found;
  });
/** The plans above, and some more. In the files every fact is used, so the facts that nothing uses are these. */
const smallPlans: (readonly [string, string])[] = (
  [
    ['a fact', LISTS + E + D],
    ['a fact that is required', WITH_SOURCE + E + D + recommendation('"D"')],
    ['one code list', LISTS + E + D + F + G],
    ['two names', `${LISTS}${E}${D}define "D2": "E".value\n`],
    ['a rule with not', LISTS + E + D + N],
    ['two expansions', `definitions {\n${C}${V}${X}${X2}}\n${E}${D}`],
    ['no expansion', `definitions {\n${C}${V}}\n${E}${D}`],
    ['an open fact', U + OPEN + D],
    ['two open facts', `${U}${OPEN}${D}evidence "F": undecided "U"\n${G}`],
    ['an open fact with a rule', U + OPEN + D + N],
    ['an open item in a recommendation', WITH_SOURCE + U + OPEN + D + recommendation('none', 'undecided "U"')],
    ['a code list that nothing uses', LISTS],
    ['a code list that nothing uses, with two expansions', `definitions {\n${C}${V}${X}${X2}}\n`],
    ['a citation', `definitions {\n${S1}}\ndefine "P": true cites "S1"\n`],
    ['the reverse order', `${D}${E}definitions {\n${X}${V}${C}}\n`],
    ['wide characters, comments and one line', `define /* 😀 */ "D😀": /* 😀 */ "E".value define "Z": true // "E"\n${LISTS}${E}`],
  ] as const
).map(([name, body]) => [name, HEADER + body]);

/** Those that have parts, and no mistake in any. */
const everyPlan = [...planFiles, ...plansInCode, ['support/programs', program()] as const, ...smallPlans]
  .map(([name, text]) => [name, text.replace(/^\uFEFF/, '')] as const)
  .filter(([, text]) => partsOf(text, FILE).parts?.every(({ diagnostics }) => diagnostics.length === 0) === true);

/** Index in `text`, which has no byte-order mark. Columns count Unicode characters. */
function indexOf(text: string, { line, column }: Position): number {
  const lines = text.split('\n');
  const before = lines.slice(0, line - 1).reduce((n, each) => n + each.length + 1, 0);
  return before + [...lines[line - 1]!].slice(0, column - 1).join('').length;
}

/** The text without these parts. What stands between parts stays. */
const without = (text: string, parts: readonly PlanPart[], gone: readonly number[]): string =>
  [...gone]
    .sort((a, b) => b - a)
    .reduce((rest, i) => rest.slice(0, indexOf(text, parts[i]!.span.start)) + rest.slice(indexOf(text, parts[i]!.span.end)), text);

/** The names that mean nothing, each once. */
const meaningless = (parts: readonly PlanPart[]): string[] => [...new Set(usesOf(parts).flatMap(({ to, name }) => (to === null ? [name] : [])))].sort();

/** Cuts out what goes with a part, reads the text again, and compares. */
function cutAndCompare(text: string, parts: readonly PlanPart[], part: number): { free: boolean; certain: boolean } {
  const { parts: gone, usedBy, certain } = checked(parts, part);
  // No part of these programs has a mistake, so this is about the files and the names. Found in the words of the header.
  const first = parts[0]!;
  const words = first.kind === 'header' ? text.slice(indexOf(text, first.span.start), indexOf(text, first.span.end)) : '';
  // Without comments, names and quoted text, in which these words would not count.
  const header = words.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ' ');
  const names = parts.flatMap(({ kind, name }) => (kind === 'header' || kind === 'expansion' || name === null ? [] : [name]));
  expect(certain).toBe(/\blibrary\b[^]*\bversion\b/.test(header) && !/\bparts\b/.test(header) && new Set(names).size === names.length);
  const stays = parts.map((_, i) => i).filter((i) => !gone.includes(i));
  const after = partsIn(without(text, parts, gone));
  expect(after.map(({ kind, name }) => [kind, name])).toEqual(stays.map((i) => [parts[i]!.kind, parts[i]!.name]));
  if (usedBy.length === 0) expect(meaningless(after).filter((name) => !meaningless(parts).includes(name))).toEqual([]);

  // The parts in which a name means another part than before, or nothing, are those that used what is gone.
  const now = usesOf(after).map(({ from, to }) => [stays[from]!, to === null ? null : stays[to]!] as const);
  const earlier = usesOf(parts).filter(({ from }) => stays.includes(from));
  expect(now.map(([from]) => from)).toEqual(earlier.map(({ from }) => from));
  const changed = now.filter(([, to], i) => to !== earlier[i]!.to).map(([from]) => from);
  expect(usedBy).toEqual([...new Set(changed)].sort((a, b) => a - b));

  const fact = factsOf(parts).find(({ define }) => define === part);
  if (parts[part]!.kind === 'valueset') {
    // Its first expansion, found by name. No two code lists of these programs have one name.
    const expansion = parts.findIndex(({ kind, name }) => kind === 'expansion' && name === parts[part]!.name);
    expect(gone).toEqual([part, ...(expansion === -1 ? [] : [expansion])].sort((a, b) => a - b));
  } else if (fact === undefined) {
    expect(gone).toEqual([part]);
  } else {
    // What stays of the fact has a use, other than that of a code list by its own expansion. So nothing is left behind.
    for (const i of [fact.evidence, fact.valueset, fact.open]) {
      if (i !== null && stays.includes(i)) expect(now.filter(([from, to]) => to === i && from !== fact.expansion)).not.toEqual([]);
    }
    if (fact.expansion !== null) expect(gone.includes(fact.expansion)).toBe(gone.includes(fact.valueset!));
  }
  return { free: usedBy.length === 0, certain };
}

describe('every program of the tests', () => {
  it('is really collected', () => {
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(smallPlans.filter(([name]) => !everyPlan.some(([other]) => other === name))).toEqual([]);
    expect(planFiles.filter(([name]) => !everyPlan.some(([other]) => other === name)).map(([name]) => name)).toEqual([]);
    // The card counted 66 facts in the files of `src/`.
    const inFiles = planFiles.flatMap(([, text]) => factsOf(partsIn(text)));
    expect(inFiles.length).toBeGreaterThanOrEqual(60);
  });

  it('a fact is removed without leaving a name that means nothing, and a use of it is told', () => {
    let facts = 0;
    let free = 0;
    for (const [, text] of everyPlan) {
      const parts = partsIn(text);
      for (const { define } of factsOf(parts)) {
        facts += 1;
        if (cutAndCompare(text, parts, define).free) free += 1;
      }
    }
    // A little under what there was on 2027-01-02: 85 facts, and 15 that nothing uses.
    expect(facts).toBeGreaterThanOrEqual(80);
    expect(free).toBeGreaterThanOrEqual(14);
  });

  it('so is every other part', () => {
    let others = 0;
    let untold = 0;
    let free = 0;
    for (const [, text] of everyPlan) {
      const parts = partsIn(text);
      const defines = factsOf(parts).map(({ define }) => define);
      parts.forEach(({ kind }, i) => {
        if (kind === 'header') return expect(removalOf(parts, i)).toBeNull();
        if (defines.includes(i)) return;
        others += 1;
        const { free: isFree, certain } = cutAndCompare(text, parts, i);
        if (isFree) free += 1;
        if (!certain) untold += 1;
      });
    }
    // On 2027-01-02: 440 parts, of which nothing uses 165 and 8 cannot be told.
    expect(others).toBeGreaterThanOrEqual(400);
    expect(free).toBeGreaterThanOrEqual(150);
    expect(untold).toBeGreaterThanOrEqual(6);
  });
});
