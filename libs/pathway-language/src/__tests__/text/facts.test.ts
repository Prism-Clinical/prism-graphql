import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as ts from 'typescript';
import * as library from '../../index';
import { factsOf } from '../../text/facts';
import type { PlanFact } from '../../text/facts';
import { partsOf } from '../../text/parts';
import type { PlanPart } from '../../text/parts';
import type { Position } from '../../text/span';
import * as queries from '../conformance/queries';
import { program } from '../support/programs';

/**
 * B1.4: which parts of a plan are one fact (R-BLD-11, 14, 32, 33). Expected values are worked out by hand from the
 * card. What `usesOf` gives is not used here to say what to expect.
 */

const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";
const WITH_S = `${HEADER}include S version '1'\n`;

const partsIn = (text: string): readonly PlanPart[] => {
  const { parts } = partsOf(text, FILE);
  expect(parts).not.toBeNull();
  return parts!;
};

/** What is true of the facts of every text. Of one `by` that names two parts, the card does not say which comes first, so those are put in order here. */
function checked(parts: readonly PlanPart[], facts: readonly PlanFact[]): readonly PlanFact[] {
  const defines = facts.map(({ define }) => define);
  expect(defines).toEqual([...new Set(defines)].sort((a, b) => a - b));
  return facts.map((fact) => {
    const { define, evidence, valueset, expansion, open, alsoUsedBy } = fact;
    expect([parts[define]!.kind, parts[evidence]!.kind]).toEqual(['define', 'evidence']);
    if (valueset !== null) expect(parts[valueset]!.kind).toBe('valueset');
    if (expansion !== null) expect([valueset === null, parts[expansion]!.kind]).toEqual([false, 'expansion']);
    if (open !== null) expect([valueset, parts[open]!.kind]).toEqual([null, 'undecided']);

    const users = alsoUsedBy.map(({ by }) => by);
    expect(users).toEqual([...users].sort((a, b) => a - b));
    expect(new Set(alsoUsedBy.map(({ part, by }) => `${part} ${by}`)).size).toBe(alsoUsedBy.length);
    for (const { part, by } of alsoUsedBy) {
      expect([evidence, valueset, open]).toContain(part);
      expect([define, evidence, valueset, expansion, open]).not.toContain(by);
    }
    return { ...fact, alsoUsedBy: [...alsoUsedBy].sort((a, b) => a.by - b.by || a.part - b.part) };
  });
}

/** The facts of a text, as indexes in `parts`. */
function indexes(text: string): readonly PlanFact[] {
  const parts = partsIn(text);
  return checked(parts, factsOf(parts));
}

/** The facts of a text in words, such as `evidence E`. The second part with the same words is `evidence E (2)`. */
function factsIn(text: string): unknown[] {
  const parts = partsIn(text);
  const plain = parts.map(({ kind, name }) => `${kind} ${name}`);
  const words = plain.map((each, i) => {
    const count = plain.slice(0, i + 1).filter((other) => other === each).length;
    return count === 1 ? each : `${each} (${count})`;
  });
  const say = (i: number | null): string | null => (i === null ? null : words[i]!);
  return indexes(text).map(({ define, evidence, valueset, expansion, open, alsoUsedBy }) => ({
    define: say(define),
    evidence: say(evidence),
    valueset: say(valueset),
    expansion: say(expansion),
    open: say(open),
    alsoUsedBy: alsoUsedBy.map(({ part, by }) => `${say(part)} by ${say(by)}`),
  }));
}

// ---- The statements that the texts are made of -------------------------------------------------

const C = `codesystem "C": 'http://example.org/c'\n`;
const V = `valueset "V": 'http://example.org/v'\n`;
const X = `expansion "V" covers "C" codes { 'x' from "C" }\n`;
const LISTS = `definitions {\n${C}${V}${X}}\n`;
/** Evidence on a code list, with every clause that it needs. */
const evidence = (name: string, concept = '"V"', yes = `assertion = 'Affirmed'`, no = `assertion = 'Denied'`): string =>
  `evidence "${name}"
  policy 'p' version '1'
  records 'r' version '1'
  sources 'ehr'
  concept in ${concept}
  corrections 'c' version '1'
  admit episode same, encounter same, kind 'note'
  current within 5 weeks
  established when ${yes}
  refuted when ${no}
  use agreed
  ask clinician 'Is it so?' answers 'yes', 'no'
`;
const E = evidence('E');
const F = evidence('F');
const D = 'define "D": "E".value\n';
const U = `undecided "U": Evidence explains 'x'\n`;
const OPEN = 'evidence "E": undecided "U"\n';

/** The fact of C, V, X, E and D. */
const WHOLE = { define: 'define D', evidence: 'evidence E', valueset: 'valueset V', expansion: 'expansion V', open: null, alsoUsedBy: [] };
/** The fact of U, OPEN and D. */
const WITHOUT_CODES = { ...WHOLE, valueset: null, expansion: null, open: 'undecided U' };

it('the package exports it', () => {
  expect(library.factsOf).toBe(factsOf);
});

it('the statements of these tests have no mistake, so a fact is not missed or found because of one', () => {
  for (const text of [HEADER + LISTS + E + D, HEADER + U + OPEN + D]) expect(partsOf(text, FILE).diagnostics).toEqual([]);
});

// ---- The table of the card ---------------------------------------------------------------------

describe('a code list, its expansion, an evidence and a define that is its value', () => {
  it('are one fact', () => {
    expect(factsIn(HEADER + LISTS + E + D)).toEqual([WHOLE]);
  });

  it('are one fact in the reverse order', () => {
    expect(factsIn(`${HEADER}${D}${E}definitions {\n${X}${V}${C}}\n`)).toEqual([WHOLE]);
  });

  it.each([
    ['brackets', '("E".value)'],
    ['brackets in brackets', '((("E".value)))'],
    ['comments and new lines', '( // not\n  "E" /* and */ . value\n)'],
    ['a rationale', `"E".value rationale 'because'`],
    ['a source', '"E".value cites "S1"'],
    ['brackets, a rationale and sources', `("E".value) cites "S1" rationale 'not "E"' cites "S2"`],
  ])('are one fact when the define has %s', (_what, condition) => {
    expect(factsIn(`${HEADER}${LISTS}${E}define "D": ${condition}\n`)).toEqual([WHOLE]);
  });

  it('are one fact when the names are written without double quotes', () => {
    expect(factsIn(`${HEADER}${LISTS}${evidence('E', 'V')}define D: E.value\n`)).toEqual([WHOLE]);
  });

  it('are one fact when the answers are turned round, and the evidence node says which answer is yes', () => {
    const text = HEADER + LISTS + evidence('E', '"V"', `assertion = 'Denied'`, `assertion = 'Affirmed'`) + D;
    expect(factsIn(text)).toEqual([WHOLE]);
    expect(partsIn(text)[indexes(text)[0]!.evidence]!.node).toMatchObject({
      established: { kind: 'equals', value: { value: 'Denied' } },
      refuted: { kind: 'equals', value: { value: 'Affirmed' } },
    });
  });

  it('are one fact when the yes answer is undecided. The item is no part of it, because the fact has codes', () => {
    const text = HEADER + LISTS + U + evidence('E', '"V"', 'undecided "U"') + D;
    expect(factsIn(text)).toEqual([WHOLE]);
    // So another use of the item is no use of the fact.
    expect(factsIn(`${text}evidence "F": undecided "U"\n`)).toEqual([WHOLE]);
  });
});

describe('a define that is more than the value, or something else, makes no fact', () => {
  it.each([
    ['not', 'not "E".value'],
    ['not in brackets', '(not "E".value)'],
    ['not before brackets', 'not ("E".value)'],
    ['not twice', 'not not "E".value'],
    ['and', '"E".value and "E".value'],
    ['or', '"E".value or "E".value'],
    ['and with a literal', '"E".value and true'],
    ['a literal', 'true'],
    ['the name of the evidence alone', '"E"'],
    ['another word after the dot', '"E".other'],
    ['a limit', '"E".quantity >= 38 weeks'],
    ['an undecided condition', 'undecided "U"'],
    ['the name of another define', '"Other"'],
    ['the value of another define', '"Other".value'],
    ['the value of a code list', '"V".value'],
    ['the value of a reading', '"Reading".value'],
    ['a name that no part has', '"Nope".value'],
  ])('%s', (_what, condition) => {
    const others = 'define "Other": true\nreading "Reading" concept in "V"\n';
    expect(factsIn(`${HEADER}${LISTS}${U}${E}${others}define "D": ${condition}\n`)).toEqual([]);
  });

  it('the value of evidence in a shared file, also when the plan has evidence with that name', () => {
    expect(factsIn(`${WITH_S}${LISTS}${E}define "D": S."E".value\n`)).toEqual([]);
  });

  it('an applicability, a finding or a root that is only the value', () => {
    const others = `applicability "A": "E".value\nfinding "P": "E".value label 'x'\nroot "R" when "E".value { }\n`;
    expect(factsIn(HEADER + LISTS + E + others)).toEqual([]);
  });

  it('a define that names the define of a fact is a use of the fact, and no second fact', () => {
    expect(factsIn(`${HEADER}${LISTS}${E}${D}define "G": "D"\n`)).toEqual([WHOLE]);
  });
});

describe('two facts that share a part', () => {
  it('one code list under two evidence statements', () => {
    expect(factsIn(`${HEADER}${LISTS}${E}${D}${F}define "G": "F".value\n`)).toEqual([
      { ...WHOLE, alsoUsedBy: ['valueset V by evidence F'] },
      { ...WHOLE, define: 'define G', evidence: 'evidence F', alsoUsedBy: ['valueset V by evidence E'] },
    ]);
  });

  it('one evidence under two defines, with a rule that reads it too', () => {
    expect(factsIn(`${HEADER}${LISTS}${E}${D}define "G": "E".value\ndefine "N": not "E".value\n`)).toEqual([
      { ...WHOLE, alsoUsedBy: ['evidence E by define G', 'evidence E by define N'] },
      { ...WHOLE, define: 'define G', alsoUsedBy: ['evidence E by define D', 'evidence E by define N'] },
    ]);
  });

  it('one evidence under two defines with the same name', () => {
    expect(factsIn(HEADER + LISTS + E + D + D)).toEqual([
      { ...WHOLE, alsoUsedBy: ['evidence E by define D (2)'] },
      { ...WHOLE, define: 'define D (2)', alsoUsedBy: ['evidence E by define D'] },
    ]);
  });

  it('facts stand by place of the define, not of the evidence', () => {
    const text = `${HEADER}define "G": "F".value\n${E}${F}${D}${LISTS}`;
    expect(factsIn(text)).toEqual([
      { ...WHOLE, define: 'define G', evidence: 'evidence F', alsoUsedBy: ['valueset V by evidence E'] },
      { ...WHOLE, alsoUsedBy: ['valueset V by evidence F'] },
    ]);
  });
});

describe('a fact without codes', () => {
  it('has the undecided item, and no code list', () => {
    expect(factsIn(HEADER + U + OPEN + D)).toEqual([WITHOUT_CODES]);
    expect(factsIn(HEADER + D + OPEN + U)).toEqual([WITHOUT_CODES]);
  });

  it('is also used by other evidence that waits for the same item', () => {
    expect(factsIn(`${HEADER}${U}${OPEN}${D}evidence "F": undecided "U"\n`)).toEqual([{ ...WITHOUT_CODES, alsoUsedBy: ['undecided U by evidence F'] }]);
  });

  it('is also used by a define, a recommendation or a criterion with the same item', () => {
    const users = `define "N": undecided "U"\nrecommendation "P" safety undecided "U"\n${evidence('F', '"W"', 'undecided "U"')}`;
    expect(factsIn(HEADER + users + U + OPEN + D)).toEqual([
      { ...WITHOUT_CODES, alsoUsedBy: ['undecided U by define N', 'undecided U by recommendation P', 'undecided U by evidence F'] },
    ]);
  });

  it.each([
    ['is broken', 'evidence "E": undecided "U"\nundecided "U": and\n', HEADER],
    ['has no statement', OPEN, HEADER],
    ['is of a shared file, also when the plan has one with that name', `evidence "E": undecided S."U"\n${U}`, WITH_S],
    ['is a statement of another kind', `${OPEN}define "U": true\n`, HEADER],
  ])('is still a fact when the item %s', (_what, body, header) => {
    expect(factsIn(header + body + D)).toEqual([{ ...WITHOUT_CODES, open: null }]);
  });

  it('has no code list either when a clause that does not belong names one', () => {
    expect(factsIn(`${HEADER}${LISTS}${U}evidence "E": undecided "U" concept in "V"\n${D}`)).toMatchObject([{ valueset: null, expansion: null, open: 'undecided U' }]);
  });
});

describe('the code list and its expansion', () => {
  const lists = (body: string): string => `${HEADER}definitions {\n${C}${body}}\n${E}${D}`;
  const BROKEN_V = 'valueset "V": and\n';
  const BROKEN_X = 'expansion "V" covers "C" codes and\n';

  it('without an expansion', () => {
    expect(factsIn(lists(V))).toEqual([{ ...WHOLE, expansion: null }]);
  });

  it('with two expansions: the first is in the fact, and the second uses the code list', () => {
    expect(factsIn(lists(X + V + X))).toEqual([{ ...WHOLE, alsoUsedBy: ['valueset V by expansion V (2)'] }]);
  });

  it('with an expansion without codes', () => {
    expect(factsIn(lists(`${V}expansion "V" covers "C" codes none\n`))).toEqual([WHOLE]);
  });

  it('with a broken expansion: only a sound one is in the fact', () => {
    expect(factsIn(lists(V + BROKEN_X))).toEqual([{ ...WHOLE, expansion: null }]);
    expect(factsIn(lists(V + BROKEN_X + X))).toEqual([WHOLE]);
  });

  it.each([
    ['is broken', BROKEN_V],
    ['is broken, though it has an expansion', BROKEN_V + X],
    ['has no statement', ''],
    ['has no statement, though it has an expansion', X],
  ])('when the code list %s', (_what, body) => {
    expect(factsIn(lists(body))).toEqual([{ ...WHOLE, valueset: null, expansion: null }]);
  });

  it('with a broken code list before a sound one with the same name', () => {
    expect(factsIn(lists(BROKEN_V + V + X))).toMatchObject([{ valueset: 'valueset V', expansion: 'expansion V' }]);
  });

  it('with two code lists of one name: the first is the one that the name means', () => {
    expect(factsIn(lists(V + V + X))).toEqual([WHOLE]);
  });

  it('when the name is that of a statement of another kind, which is no code list', () => {
    // A name means the first sound part that has it. So the code list after the define is not meant.
    expect(factsIn(`${HEADER}define "V": true\n${LISTS}${E}${D}`)).toEqual([{ ...WHOLE, valueset: null, expansion: null }]);
    expect(factsIn(`${HEADER}${LISTS}define "V": true\n${E}${D}`)).toEqual([WHOLE]);
  });

  it('of a shared file is no part of the plan, also when the plan has its own with that name', () => {
    expect(factsIn(WITH_S + LISTS + evidence('E', 'S."V"') + D)).toEqual([{ ...WHOLE, valueset: null, expansion: null }]);
  });

  it('an expansion of a code list in a shared file is not that of the own one', () => {
    const text = `${WITH_S}definitions {\n${C}expansion S."V" covers "C" codes none\n${V}${X}}\n${E}${D}`;
    expect(factsIn(text)).toEqual([WHOLE]);
  });

  it('an expansion that only names the code list in another place is not its expansion', () => {
    // The code list stands where a code system belongs. It is a use all the same.
    const other = `expansion "W" covers "V" codes { 'x' from "V" }\n`;
    expect(factsIn(lists(other + V + X))).toEqual([{ ...WHOLE, alsoUsedBy: ['valueset V by expansion W'] }]);
    expect(factsIn(lists(other + V))).toEqual([{ ...WHOLE, expansion: null, alsoUsedBy: ['valueset V by expansion W'] }]);
  });

  it('evidence that does not name a code list is still a fact', () => {
    const text = `${HEADER}evidence "E" established when assertion = 'Affirmed'\n${D}`;
    expect(factsIn(text)).toEqual([{ ...WHOLE, valueset: null, expansion: null }]);
  });
});

describe('the evidence and the define', () => {
  it.each([
    ['the evidence is broken', `evidence "E" concept in\n${D}`],
    ['the define is broken', `${E}define "D": "E".value and\n`],
    ['the evidence has no statement', D],
  ])('make no fact when %s', (_what, body) => {
    expect(factsIn(HEADER + LISTS + body)).toEqual([]);
  });

  it('make a fact when they have a mistake but can be read', () => {
    const text = `${HEADER}${LISTS}evidence "E" concept in "V"\ndefine "D": "E".value rationale 'a' rationale 'b'\n`;
    // The evidence lacks most of its clauses, and the define has two reasons.
    const parts = partsIn(text);
    expect(parts.slice(-2).map(({ kind, diagnostics }) => [kind, diagnostics.length > 0])).toEqual([
      ['evidence', true],
      ['define', true],
    ]);
    expect(factsIn(text)).toEqual([WHOLE]);
  });

  it('with two evidence statements of one name: the first is in the fact, and the second uses the code list', () => {
    expect(factsIn(HEADER + LISTS + E + E + D)).toEqual([{ ...WHOLE, alsoUsedBy: ['valueset V by evidence E (2)'] }]);
  });

  it('with broken evidence before sound evidence of one name: the sound one is in the fact', () => {
    expect(factsIn(`${HEADER}${LISTS}evidence "E" concept in\n${E}${D}`)).toEqual([WHOLE]);
  });

  it('when the name of the evidence is also that of another part, the first of them is meant', () => {
    const other = 'define "E": true\n';
    expect(factsIn(HEADER + LISTS + E + other + D)).toEqual([WHOLE]);
    expect(factsIn(HEADER + LISTS + other + E + D)).toEqual([]);
  });

  it('can have one name, when the evidence stands first', () => {
    const same = 'define "E": "E".value\n';
    expect(factsIn(HEADER + LISTS + E + same)).toEqual([{ ...WHOLE, define: 'define E' }]);
    // Here the define names itself.
    expect(factsIn(HEADER + LISTS + same + E)).toEqual([]);
  });

  it('can have the name of the code list, when the code list is not the one that the define then means', () => {
    // "V" means the evidence, which stands first. So the evidence names itself where its code list belongs.
    const text = `${HEADER}${evidence('V')}define "D": "V".value\n${LISTS}`;
    expect(factsIn(text)).toEqual([{ ...WHOLE, evidence: 'evidence V', valueset: null, expansion: null, alsoUsedBy: ['evidence V by expansion V'] }]);
  });
});

// ---- What else uses the parts of a fact ----------------------------------------------------------

describe('what else uses a part of the fact', () => {
  const PLAN = HEADER + LISTS + E + D;

  it.each([
    ['known', 'known "P": "E" false when missing\n', 'evidence E by known P'],
    ['only one', 'only one "P": "E", "Nope"\n', 'evidence E by only one P'],
    ['a root', 'root "P" when "E".value { }\n', 'evidence E by root P'],
    ['a step deep in a root', 'root "P" when true { choice "c" one of { option "o" when true { step "s" when "E".value { } } } }\n', 'evidence E by root P'],
    ['a stop in a group at the top', 'group "P" { root "r" when true { stop when "E".value } }\n', 'evidence E by group P'],
    ['a finding', `finding "P": "E".value label 'x'\n`, 'evidence E by finding P'],
    ['an applicability', 'applicability "P": "E".value\n', 'evidence E by applicability P'],
    ['a recommendation', 'recommendation "P" requires "E".value\n', 'evidence E by recommendation P'],
    ['the name of the evidence without .value', 'define "P": "E"\n', 'evidence E by define P'],
    ['a reading on the same code list', 'reading "P" concept in "V"\n', 'valueset V by reading P'],
    ['an event on the same code list', 'event "P" concept in "V"\n', 'valueset V by event P'],
    ['a name in a place for another kind', 'define "P": "V"\n', 'valueset V by define P'],
  ])('%s', (_what, statement, use) => {
    expect(factsIn(PLAN + statement)).toEqual([{ ...WHOLE, alsoUsedBy: [use] }]);
  });

  it('each pair once, however often the part names it', () => {
    expect(factsIn(`${PLAN}define "N": not "E".value or "E".value or "E".value\n`)).toEqual([{ ...WHOLE, alsoUsedBy: ['evidence E by define N'] }]);
  });

  it('a part that names two parts of the fact is there for each of them', () => {
    // The code list is the first of the two in the text.
    expect(factsIn(`${PLAN}evidence "F" concept in "V" counts from 5 days after "E" not within 1 week after "E"\n`)).toEqual([
      { ...WHOLE, alsoUsedBy: ['valueset V by evidence F', 'evidence E by evidence F'] },
    ]);
  });

  it('stands by place of the part that uses, and not by the part that is used', () => {
    const text = `${HEADER}reading "A" concept in "V"\nknown "B": "E" false when missing\n${D}event "G" concept in "V"\n${E}${LISTS}define "N": not "E".value\n${F}`;
    expect(factsIn(text)).toEqual([
      {
        ...WHOLE,
        alsoUsedBy: ['valueset V by reading A', 'evidence E by known B', 'valueset V by event G', 'evidence E by define N', 'valueset V by evidence F'],
      },
    ]);
  });

  it('by number when there are ten parts or more', () => {
    const rules = Array.from({ length: 12 }, (_, i) => `define "N${i + 1}": not "E".value\n`);
    expect(factsIn(PLAN + rules.join(''))).toEqual([{ ...WHOLE, alsoUsedBy: rules.map((_, i) => `evidence E by define N${i + 1}`) }]);
  });

  it('a use of the define is not listed, as it is an ordinary use of the fact', () => {
    const users = `finding "P": "D" label 'x'\nrecommendation "Q" requires "D" excluded when not "D"\nroot "R" when "D" { }\n`;
    expect(factsIn(PLAN + users)).toEqual([WHOLE]);
    // Of a part that uses both, only the use of the evidence is.
    expect(factsIn(`${PLAN}define "N": "D" and "E".value\n`)).toEqual([{ ...WHOLE, alsoUsedBy: ['evidence E by define N'] }]);
  });

  it('a use inside the fact is not listed', () => {
    // The expansion and the evidence name the code list. Here the define names it too, and the evidence once more.
    const text = `${HEADER}${LISTS}${E}  cites "V"\ndefine "D": "E".value cites "V", "E"\n`;
    expect(factsIn(text)).toEqual([WHOLE]);
  });

  it('a citation or a code system that the fact names is no part of it, so its other uses are not listed', () => {
    const source = `citation "S1" file 'x.txt'\n`;
    const other = `valueset "W": 'w' cites "S1"\nexpansion "W" covers "C" codes { 'y' from "C" }\n`;
    const text = `${HEADER}definitions {\n${C}${source}${V}${X}${other}}\n${E}  cites "S1"\ndefine "D": "E".value cites "S1"\nfinding "P": true label 'x' cites "S1"\n`;
    expect(factsIn(text)).toEqual([WHOLE]);
  });

  it('a broken part is not listed, because its words cannot be read', () => {
    expect(factsIn(`${PLAN}define "N": not "E".value and\n`)).toEqual([WHOLE]);
  });

  it('a name of a shared file is no use of a part of this plan', () => {
    const text = `${WITH_S}${LISTS}${E}${D}define "N": not S."E".value\nreading "R" concept in S."V"\n`;
    expect(factsIn(text)).toEqual([WHOLE]);
  });
});

// ---- Which indexes ---------------------------------------------------------------------------------

describe('the indexes', () => {
  it('count the header when there is one', () => {
    // 0 header, 1 C, 2 V, 3 X, 4 E, 5 D, 6 N
    const body = `${LISTS}${E}${D}define "N": not "E".value\n`;
    const expected = [{ define: 5, evidence: 4, valueset: 2, expansion: 3, open: null, alsoUsedBy: [{ part: 4, by: 6 }] }];
    expect(indexes(HEADER + body)).toEqual(expected);
    // An `include` belongs to the header.
    expect(indexes(WITH_S + body)).toEqual(expected);
  });

  it('count broken parts too', () => {
    // 0 header, 1 broken, 2 U, 3 broken, 4 E, 5 broken, 6 D, 7 broken, 8 F
    const broken = (name: string): string => `define "${name}": and\n`;
    const text = `${HEADER}${broken('a')}${U}${broken('b')}${OPEN}${broken('c')}${D}${broken('d')}evidence "F": undecided "U"\n`;
    expect(partsIn(text).map(({ kind }) => kind)).toEqual(['header', null, 'undecided', null, 'evidence', null, 'define', null, 'evidence']);
    expect(indexes(text)).toEqual([{ define: 6, evidence: 4, valueset: null, expansion: null, open: 2, alsoUsedBy: [{ part: 2, by: 8 }] }]);
  });

  it('begin at the first statement when there is no header, so that a part can have index 0', () => {
    expect(indexes(D + OPEN + U)).toEqual([{ define: 0, evidence: 1, valueset: null, expansion: null, open: 2, alsoUsedBy: [] }]);
    expect(indexes(OPEN + U + D)).toEqual([{ define: 2, evidence: 0, valueset: null, expansion: null, open: 1, alsoUsedBy: [] }]);
    expect(indexes(U + OPEN + D)).toEqual([{ define: 2, evidence: 1, valueset: null, expansion: null, open: 0, alsoUsedBy: [] }]);
    // 0 N, 1 E, 2 D
    expect(indexes(`define "N": not "E".value\n${OPEN}${D}`)).toEqual([{ define: 2, evidence: 1, valueset: null, expansion: null, open: null, alsoUsedBy: [{ part: 1, by: 0 }] }]);
  });
});

it('a plan without statements, or without parts, has no facts', () => {
  expect(factsOf([])).toEqual([]);
  expect(indexes(HEADER)).toEqual([]);
});

// ---- Every program of the tests -------------------------------------------------------------------------

const testsDir = join(__dirname, '..');
const files = readdirSync(testsDir, { recursive: true }).map(String).sort();
const planFiles = files.filter((file) => file.endsWith('.ppl')).map((file) => [file, readFileSync(join(testsDir, file), 'utf8')] as const);
/** As in parts.test.ts: each string or template without a hole that begins with `ppl` and a number. */
const plansInCode = files
  .filter((file) => file.endsWith('.ts') && file !== join('text', 'facts.test.ts'))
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

/** Index in `text`, which has no byte-order mark. Columns count Unicode characters. */
function indexOf(text: string, { line, column }: Position): number {
  const lines = text.split('\n');
  const before = lines.slice(0, line - 1).reduce((n, each) => n + each.length + 1, 0);
  return before + [...lines[line - 1]!].slice(0, column - 1).join('').length;
}

/** The facts to expect, found in the words of each statement, without its node. It reads names in double quotes. */
function factsInWords(text: string, parts: readonly PlanPart[]): PlanFact[] {
  // Comments and quoted text become spaces, so that a word in them does not count. Places stay.
  const open = text.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (found) => (found.startsWith('"') ? found : found.replace(/[^\n]/g, ' ')));
  const words = parts.map(({ kind, span }) => (kind === null || kind === 'header' ? '' : open.slice(indexOf(text, span.start), indexOf(text, span.end))));
  const NAME = '"((?:\\\\.|[^"\\\\])*)"';
  /** The name in a statement after the words of `pattern`, where N stands for a name in double quotes. */
  const nameIn = (i: number, pattern: string): string | null => {
    const found = new RegExp(pattern.replace(/N/g, NAME)).exec(words[i]!);
    return found === null ? null : found.at(-1)!.replace(/\\(.)/g, '$1');
  };
  /** The first sound part with the name, if it is of this kind. */
  const meant = (name: string | null, kind: PlanPart['kind']): number | null => {
    const i = name === null ? -1 : parts.findIndex((part) => part.kind !== null && part.kind !== 'header' && part.kind !== 'expansion' && part.name === name);
    return parts[i]?.kind === kind ? i : null;
  };
  /** Every name in double quotes that a statement uses: not one that it gives, and not the word after a dot. */
  const used = words.map((statement, i) =>
    [...statement.matchAll(new RegExp(NAME, 'g'))].flatMap((found) => {
      const before = statement.slice(0, found.index);
      const gives = (parts[i]!.kind !== 'expansion' && /^(only\s+one|\w+)\s+$/.test(before)) || /\b(root|step|option|choice|group)\s+$/.test(before);
      return gives || /\.\s*$/.test(before) ? [] : [found[1]!.replace(/\\(.)/g, '$1')];
    }),
  );

  return parts.flatMap((part, define) => {
    if (part.kind !== 'define') return [];
    const evidence = meant(nameIn(define, '^define\\s+N\\s*:[\\s(]*N\\s*\\.\\s*value[\\s)]*(?:$|cites|rationale)'), 'evidence');
    if (evidence === null) return [];
    const item = nameIn(evidence, '^evidence\\s+N\\s*:\\s*undecided\\s+N');
    const valueset = item === null ? meant(nameIn(evidence, '\\bconcept\\s+in\\s+N'), 'valueset') : null;
    const first = valueset === null ? -1 : parts.findIndex(({ kind }, i) => kind === 'expansion' && nameIn(i, '^expansion\\s+N') === parts[valueset]!.name);
    const expansion = first === -1 ? null : first;
    const undecided = meant(item, 'undecided');
    const inside = [define, evidence, valueset, expansion, undecided];
    const alsoUsedBy = parts.flatMap((_, by) =>
      inside.includes(by)
        ? []
        : [evidence, valueset, undecided]
            .filter((i): i is number => i !== null && used[by]!.some((name) => meant(name, parts[i]!.kind) === i))
            .sort((a, b) => a - b)
            .map((i) => ({ part: i, by })),
    );
    return [{ define, evidence, valueset, expansion, open: undecided, alsoUsedBy }];
  });
}

describe('every program of the tests', () => {
  it('is really collected, and has facts of each sort', () => {
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(plansInCode.length).toBeGreaterThanOrEqual(25);
    expect(builtPlans.length).toBeGreaterThanOrEqual(7);
    // A little under what there was on 2027-01-02: 74 facts, 18 that share a part, 14 open, 60 with an expansion. Without
    // the texts of conformance/queries it is what the card counted: 68 facts for 70 evidence statements.
    const facts = everyPlan.flatMap(([, text]) => factsInWords(text, partsIn(text)));
    expect(facts.length).toBeGreaterThanOrEqual(70);
    expect(facts.filter(({ alsoUsedBy }) => alsoUsedBy.length > 0).length).toBeGreaterThanOrEqual(15);
    expect(facts.filter(({ open }) => open !== null).length).toBeGreaterThanOrEqual(12);
    expect(facts.filter(({ expansion }) => expansion !== null).length).toBeGreaterThanOrEqual(55);
  });

  it.each(everyPlan)('%s: a fact for each define that is only the value of sound evidence, and for no other', (_name, text) => {
    expect(indexes(text)).toEqual(factsInWords(text, partsIn(text)));
  });
});
