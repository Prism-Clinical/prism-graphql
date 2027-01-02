import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as library from '../../index';
import { compileTextPreview, partsOf } from '../../index';
import type { PlanClause } from '../../index';
import { CLAUSES } from '../../text/build-tree';
import { SETTING_CHOICES } from '../../text/choices';
import { NOT_AVAILABLE_FORMS, type NotAvailableForm } from '../../text/not-available';
import { SHOWN_AS, shownAs, type ShownAs } from '../../text/shown-as';

/**
 * B1.6: how the builder shows each part of the language (R-BLD-25, R-BLD-27). Nothing in a plan may be refused or
 * hidden because the builder has no form for it, so a new statement or clause must fail here until somebody has
 * decided how it is shown.
 */

const notYet = (form: NotAvailableForm): ShownAs => ({ notYet: form });

interface Row {
  readonly opening: ShownAs;
  readonly clauses?: Readonly<Record<string, ShownAs>>;
}
/** A statement whose opening is in a form. */
const inForm = (form: readonly string[], text: readonly string[], later: Readonly<Record<string, NotAvailableForm>> = {}): Row => ({
  opening: 'form',
  clauses: Object.fromEntries<ShownAs>([
    ...form.map((clause) => [clause, 'form'] as const),
    ...text.map((clause) => [clause, 'text'] as const),
    ...Object.entries(later).map(([clause, name]) => [clause, notYet(name)] as const),
  ]),
});

/** The table of the card, written out by hand. Nothing here is read from the library. */
const EXPECTED: Readonly<Record<string, Row>> = {
  header: inForm(['version', 'rationale'], ['nonclinical'], { parts: 'parts', include: 'include' }),
  codesystem: inForm(['cites'], ['rationale'], { version: 'codesystem version' }),
  valueset: inForm(['cites'], ['version', 'rationale']),
  expansion: inForm(['covers', 'codes', 'cites'], ['rationale']),
  citation: inForm(['file', 'sha256', 'lines', 'quote line'], ['rationale']),
  evidence: inForm(
    ['cites', 'policy', 'records', 'sources', 'concept', 'corrections', 'admit', 'established when', 'refuted when', 'ask', 'settles', 'use'],
    ['rationale'],
    { 'current within': 'current within', 'counts from': 'counts from', 'not within': 'not within', during: 'during' },
  ),
  applicability: inForm(['cites'], ['rationale']),
  define: inForm(['cites'], ['rationale']),
  undecided: inForm(['explains', 'cites'], ['rationale']),
  recommendation: inForm(
    ['cites', 'action', 'direction', 'strength', 'indicated when', 'indicated by routes', 'requires', 'excluded when', 'safety', 'review'],
    ['overrides', 'rationale'],
  ),
  root: inForm(['step', 'group', 'stop when', 'recommend', 'cites'], ['rationale'], { choice: 'one of' }),
  step: inForm(['step', 'group', 'stop when', 'recommend', 'cites'], ['rationale'], { choice: 'one of' }),
  group: inForm(['root', 'step', 'group', 'cites'], ['rationale'], { choice: 'one of' }),
  'stop when': inForm(['cites'], ['rationale']),
  finding: { opening: 'text' },
  period: { opening: notYet('period') },
  covers: { opening: notYet('covers') },
  sequence: { opening: notYet('sequence') },
  reading: { opening: notYet('reading') },
  'reading at': { opening: notYet('reading') },
  event: { opening: notYet('event') },
  known: { opening: notYet('known') },
  'only one': { opening: notYet('only one') },
};

/** The library's table, by names that a test works out. */
const TABLE: Readonly<Record<string, Row>> = SHOWN_AS;
const sorted = (names: Iterable<string>): string[] => [...new Set(names)].sort();
const clausesOf = (...statements: readonly string[]): string[] => CLAUSES.filter(({ statement }) => statements.includes(statement)).map(({ clause }) => clause);

describe('the table', () => {
  it('is exactly the one of the card', () => {
    expect(TABLE).toStrictEqual(EXPECTED);
  });

  const rows = Object.entries(EXPECTED).flatMap(([statement, { opening, clauses = {} }]): [string, string | undefined, ShownAs][] => [
    [statement, undefined, opening],
    ...Object.entries(clauses).map(([clause, answer]): [string, string, ShownAs] => [statement, clause, answer]),
  ]);
  it.each(rows)('is what shownAs gives: %s, %s', (statement, clause, answer) => {
    expect(shownAs(statement, clause)).toEqual(answer);
  });

  it('is asked through the index of the library', () => {
    expect(library.shownAs).toBe(shownAs);
    const answer: library.ShownAs = library.shownAs('define');
    expect(answer).toBe('form');
  });
});

describe('shownAs', () => {
  it.each<[string, string | undefined, ShownAs]>([
    ['recommendation', 'overrides', 'text'],
    ['finding', 'label', 'text'],
    ['evidence', 'during', notYet('during')],
    ['group', 'recommend', 'text'],
    ['reading', undefined, notYet('reading')],
  ])('gives the example of the card: %s, %s', (statement, clause, answer) => {
    expect(shownAs(statement, clause)).toEqual(answer);
  });

  // PPL refuses each of these in that statement. Its words are still shown.
  it.each([
    ['group', 'stop when'],
    ['citation', 'cites'],
    ['recommendation', 'label'],
    ['recommendation', 'during'],
    ['evidence', 'overrides'],
    ['define', 'explains'],
    ['header', 'cites'],
    ['step', 'root'],
    ['stop when', 'recommend'],
  ])('gives text for a clause of another statement: %s, %s', (statement, clause) => {
    expect(shownAs(statement, clause)).toBe('text');
  });

  // They stand inside another statement, or the page knows them by another name: `library` is the `header`.
  it.each(['library', 'include', 'undecided evidence', 'medication', 'node', 'choice', 'option', 'no such statement', 'Evidence', ''])(
    'gives text for a statement that is not in the table: %p',
    (statement) => {
      expect(shownAs(statement)).toBe('text');
      expect(shownAs(statement, 'cites')).toBe('text');
    },
  );

  // Every object in JavaScript has these names, and a table that is an object has them too.
  it.each(['constructor', 'toString', 'hasOwnProperty', 'valueOf', '__proto__'])('gives text for a name that every object has: %s', (name) => {
    expect(shownAs(name)).toBe('text');
    expect(shownAs(name, 'cites')).toBe('text');
    expect(shownAs(name, 'name')).toBe('text');
    expect(shownAs('evidence', name)).toBe('text');
    expect(shownAs('finding', name)).toBe('text');
  });

  it('gives text for the name of a field of the table itself', () => {
    expect(shownAs('evidence', 'opening')).toBe('text');
    expect(shownAs('evidence', 'clauses')).toBe('text');
    expect(shownAs('evidence', '')).toBe('text');
  });

  it.each(['finding', 'period', 'covers', 'sequence', 'reading', 'event', 'known', 'only one'])('gives each clause of a statement shown as a whole its answer: %s', (statement) => {
    const clauses = clausesOf(statement);
    expect(clauses.length).toBeGreaterThanOrEqual(2);
    for (const clause of clauses) expect([clause, shownAs(statement, clause)]).toEqual([clause, EXPECTED[statement]!.opening]);
  });
});

describe('a clause or statement that nobody has decided about', () => {
  /** What a statement has besides its own entries in CLAUSES: those of `library` and `node`, and the nodes inside it. */
  const MORE: Readonly<Record<string, readonly string[]>> = {
    header: [...clausesOf('library'), 'include'],
    root: [...clausesOf('node'), 'step', 'choice', 'group'],
    step: [...clausesOf('node'), 'step', 'choice', 'group'],
    // PPL refuses `recommend` and `stop when` in a group, so it does not take those of `node`.
    group: ['root', 'step', 'choice', 'group'],
  };

  const withClauses = Object.keys(EXPECTED).filter((statement) => EXPECTED[statement]!.clauses !== undefined);
  it.each(withClauses)('is not in CLAUSES: %s', (statement) => {
    const known = sorted([...clausesOf(statement), ...(MORE[statement] ?? [])]);
    expect(known.length).toBeGreaterThanOrEqual(2);
    expect(sorted(Object.keys(TABLE[statement]!.clauses!))).toEqual(known);
  });

  it('is not a statement of CLAUSES', () => {
    const inside = ['library', 'include', 'undecided evidence', 'medication', 'node', 'choice', 'option'];
    const statements = sorted(CLAUSES.map(({ statement }) => statement));
    expect(statements.length).toBeGreaterThanOrEqual(25);
    expect(statements.filter((statement) => !Object.hasOwn(TABLE, statement))).toEqual(sorted(inside));
  });

  it('is not the clause of a choice, which needs a field', () => {
    expect(SETTING_CHOICES.length).toBeGreaterThanOrEqual(40);
    for (const { statement, clause } of SETTING_CHOICES) expect([statement, clause, shownAs(statement, clause)]).toEqual([statement, clause, 'form']);
  });

  it('is not a form that is not available yet', () => {
    /** A value inside a clause, or a name. */
    const inside: NotAvailableForm[] = [
      'limit',
      'settles',
      'use',
      'admit episode any',
      'admit episode earlier',
      'direction against',
      'quoted strength',
      'clinician with patient',
      'safety none',
      'medication',
      'part',
      'shared name',
    ];
    const answers = Object.values(TABLE).flatMap(({ opening, clauses = {} }) => [opening, ...Object.values(clauses)]);
    const named = answers.flatMap((answer) => (typeof answer === 'object' ? [answer.notYet] : []));
    expect(named.length).toBeGreaterThanOrEqual(15);
    // None is in both, or in neither.
    expect([...new Set(named), ...inside].sort()).toEqual(Object.keys(NOT_AVAILABLE_FORMS).sort());
  });
});

// ---- The grammar -----------------------------------------------------------------------------------

const grammar = readFileSync(join(__dirname, '../../text/grammar/Ppl.g4'), 'utf8').replace(/\/\/.*$/gm, '');
/** The rules of the parser, by name. Those of the lexer begin with a capital letter. */
const grammarRules = new Map([...grammar.matchAll(/^([a-z]\w*)\s*:([\s\S]*?)^\s*;/gm)].map(([, name, body]) => [name!, body!.replace(/#\w+/g, '')]));

/** The alternatives of a rule: what stands between each `|` that is not in brackets. */
function alternatives(rule: string): string[] {
  const found = [''];
  let open = 0;
  for (const [piece] of grammarRules.get(rule)!.matchAll(/'[^']*'|\s+|[^\s']/g)) {
    if (piece === '(') open += 1;
    if (piece === ')') open -= 1;
    if (piece === '|' && open === 0) found.push('');
    else found.push(found.pop()! + piece);
  }
  return found.map((each) => each.trim());
}

/** The words that an alternative begins with. One that begins with `('a' | 'b')` is two. */
function firstWords(alternative: string): string[] {
  const [, choice, rest] = /^\(([^()]*)\)(?![?*+])([\s\S]*)$/.exec(alternative) ?? [];
  if (choice !== undefined) return choice.split('|').flatMap((each) => firstWords(`${each.trim()} ${rest!.trim()}`));
  const [words] = /^(?:'\w+'(?![?*+])\s*)*/.exec(alternative)!;
  return [words.replace(/'/g, '').trim().replace(/\s+/g, ' ')];
}

const beginsWithOne = (words: string, names: readonly string[]): boolean => names.some((name) => `${words} `.startsWith(`${name} `));

describe('the grammar', () => {
  const clauseRules = [...grammarRules.keys()].filter((name) => name === 'annotation' || name.endsWith('Clause'));

  it('has no clause that is not in CLAUSES', () => {
    const names = CLAUSES.map(({ clause }) => clause);
    const found = clauseRules.flatMap((rule) =>
      alternatives(rule)
        // An alternative that is only another of these rules is read there.
        .filter((alternative) => !clauseRules.includes(alternative))
        .flatMap(firstWords)
        .map((words) => [rule, words] as const),
    );
    expect(found.length).toBeGreaterThanOrEqual(50);
    // One that begins with no word gives '' and fails here too.
    expect(found.filter(([, words]) => !beginsWithOne(words, names))).toEqual([]);
  });

  // `nodeItem` is where a route gets its clauses, and its name does not end in `Clause`.
  it('has nothing in a route that the table leaves out', () => {
    const found = alternatives('nodeItem').flatMap(firstWords);
    expect(found.length).toBeGreaterThanOrEqual(5);
    for (const statement of ['root', 'step']) expect(found.filter((words) => !beginsWithOne(words, Object.keys(TABLE[statement]!.clauses!)))).toEqual([]);
  });
});

// ---- Plans ------------------------------------------------------------------------------------------

/** `statement: clause` for each clause of each part, also those inside a node of a route and inside `stop when`. */
function clausesIn(text: string): string[] {
  const list = (statement: string, clauses: readonly PlanClause[]): string[] =>
    clauses.flatMap(({ clause, clauses: inside }) => [`${statement}: ${clause}`, ...(inside === undefined ? [] : list(clause, inside))]);
  const { parts } = partsOf(text, 'x.ppl');
  expect(parts).not.toBeNull();
  return parts!.flatMap(({ kind, clauses }) => (kind === null ? [] : list(kind, clauses!)));
}

/** Every clause that is in a form or is shown as text. */
const FULL_PLAN = `ppl 2
library X version '1'
nonclinical
rationale 'why'

definitions {
  citation "K" file 'k.md' sha256 '0000000000000000000000000000000000000000000000000000000000000000' lines 1 to 9 quote line 3 'x' rationale 'why'
  codesystem "CS": 'cs' rationale 'why' cites "K"
  valueset "VS": 'vs/x' version '1' rationale 'why' cites "K"
  expansion "VS" covers "CS" codes { 'c' from "CS" } rationale 'why' cites "K"
}

undecided "Urgent": Urgency explains 'Not decided.' rationale 'why' cites "K"
applicability "In scope": true rationale 'why' cites "K"

evidence "Fact"
  policy 'explicit-assertion' version '1'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1'
  concept in "VS"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode same, encounter same, kind 'ClinicianDocumented'
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
  use agreed
  ask clinician 'Is it so?' answers 'Affirmed', 'Denied' settles missing
  rationale 'why'
  cites "K"
define "Holds": "Fact".value rationale 'why' cites "K"

finding "Seen": "Holds" label 'l' heading 'h' urgency undecided "Urgent" rationale 'why' cites "K"

recommendation "By condition"
  action education 'Some text.'
  direction for
  strength none
  indicated when "Holds"
  requires none
  excluded when none
  overrides "By route"
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician
  rationale 'why'
  cites "K"
recommendation "By route"
  action education 'Other text.'
  direction for
  strength none
  indicated by routes
  requires none
  excluded when none
  safety 'nonclinical-no-safety-checks' version '0'
  review clinician

group "All" rationale 'why' cites "K" {
  group "Some" {
    root "Start" when "Holds" rationale 'why' cites "K" {
      stop when not "Holds" rationale 'why' cites "K"
      recommend "By route"
      step "First" when "Holds" rationale 'why' cites "K" {
        stop when not "Holds"
        recommend "By route"
        step "Second" when "Holds" { recommend "By route" }
        group "In a step" { step "Third" when "Holds" { recommend "By route" } }
      }
      group "In a root" { group "Deeper" { step "Fourth" when "Holds" { recommend "By route" } } }
    }
  }
}
`;

describe('a plan with every clause that works', () => {
  it('compiles as a preview', () => {
    const result = compileTextPreview(FULL_PLAN, 'x.ppl');
    expect(result.diagnostics.filter(({ severity }) => severity === 'error')).toEqual([]);
    expect(result.outcome).toBe('PreviewPackage');
  });

  it('has each of them listed by partsOf', () => {
    const working = Object.entries(TABLE).flatMap(([statement, { clauses = {} }]) =>
      Object.entries(clauses)
        .filter(([, answer]) => answer === 'form' || answer === 'text')
        .map(([clause]) => `${statement}: ${clause}`),
    );
    expect(working.length).toBeGreaterThanOrEqual(65);
    const listed = clausesIn(FULL_PLAN);
    // A part lists `settles` inside `ask`.
    expect(working.filter((each) => !listed.includes(each))).toEqual(['evidence: settles']);
    expect(FULL_PLAN).toContain(' settles missing');
    // The table has no clauses for a finding, so they are written out here.
    for (const clause of ['label', 'heading', 'urgency', 'rationale', 'cites']) expect(listed).toContain(`finding: ${clause}`);
  });

  it('has each statement that works', () => {
    const statements = Object.keys(EXPECTED).filter((statement) => typeof EXPECTED[statement]!.opening === 'string');
    expect(statements).toHaveLength(15);
    const there = clausesIn(FULL_PLAN).map((each) => each.split(':')[0]);
    expect(statements.filter((statement) => !there.includes(statement))).toEqual([]);
  });
});

const programs = join(__dirname, '../programs');
const planFiles = readdirSync(programs, { recursive: true }).map(String).filter((file) => file.endsWith('.ppl')).sort();

it('every clause in the programs of the tests is in the table', () => {
  expect(planFiles.length).toBeGreaterThanOrEqual(34);
  const found = planFiles.flatMap((file) => clausesIn(readFileSync(join(programs, file), 'utf8')).map((each) => [file, ...each.split(': ')] as const));
  expect(found.length).toBeGreaterThanOrEqual(300);
  // shownAs gives text for a clause that is missing, so the table itself is asked. A statement without clauses there is shown as a whole.
  const missing = found.filter(([, statement, clause]) => {
    const row = TABLE[statement!];
    return row === undefined || (row.clauses !== undefined && !Object.hasOwn(row.clauses, clause!));
  });
  expect(missing).toEqual([]);
});
