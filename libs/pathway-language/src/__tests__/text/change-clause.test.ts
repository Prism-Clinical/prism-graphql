import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as library from '../../index';
import type { ClauseChange } from '../../index';
import type { Refusal } from '../../text/change';
import { changeClause } from '../../text/change-clause';
import { partsOf } from '../../text/parts';
import type { PlanPart } from '../../text/parts';
import type { Position, Span } from '../../text/span';

/**
 * B2.4: one clause of a statement is replaced, removed or added (R-BLD-24, R-BLD-25). Whole texts are compared. Each
 * expected text is the old one with one piece of it exchanged here by hand, so that all the rest is the same to the
 * character. A clause is given by its number in the statement, counted from 0.
 */

const FILE = 'x.ppl';
// With the marker in a hole, so that parts.test.ts does not collect these as plans.
const HEAD = `${'ppl 2'} library X version '1'`;
const lines = (...all: string[]): string => [...all, ''].join('\n');

const replace = (at: number, text: string): ClauseChange => ({ change: 'replace', at, text });
const remove = (at: number): ClauseChange => ({ change: 'remove', at });
const add = (text: string): ClauseChange => ({ change: 'add', text });

/** The same plan with the other line break, and behind a byte-order mark and a wide character. */
const FORMS: ((text: string) => string)[] = [
  (text) => text,
  (text) => text.replace(/\n/g, '\r\n'),
  (text) => `\uFEFF${text.replace(/\n/g, '\r\n')}`,
];

/** The text with the one place where `old` stands exchanged for `put`. */
function swapped(text: string, old: string, put: string): string {
  expect(text.split(old)).toHaveLength(2);
  return text.split(old).join(put);
}

/** `lost` has the indexes of the comments that the change takes out. Whether an empty list is given is left open. */
function expectText(text: string, part: number, change: ClauseChange, expected: string, lost: number[] = []): void {
  for (const form of FORMS) {
    const result = changeClause(form(text), FILE, part, change)!;
    expect(result).toMatchObject({ text: form(expected) });
    expect(result).not.toHaveProperty('refused');
    expect(result.lostComments ?? []).toEqual(lost);
  }
}

function refusalOf(text: string, part: number, change: ClauseChange): Refusal {
  const result = changeClause(text, FILE, part, change);
  expect(result).toHaveProperty('refused');
  expect(result).not.toHaveProperty('text');
  return (result as { refused: Refusal }).refused;
}
function expectUnreadable(text: string, part: number, change: ClauseChange): void {
  for (const form of FORMS) {
    const refusal = refusalOf(form(text), part, change);
    expect(refusal).toMatchObject({ reason: 'cannot be read', parts: [part], comments: [] });
    expect(refusal.diagnostics).not.toEqual([]);
  }
}
/** Refused because the clauses of this very part would not be the others and the one that is asked for. */
function expectReachesPart(text: string, part: number, change: ClauseChange): void {
  for (const form of FORMS) expect(refusalOf(form(text), part, change)).toMatchObject({ reason: 'reaches others', parts: [part] });
}

it('is given by the library', () => {
  expect(library.changeClause).toBe(changeClause);
});

// Parts: 0 the header, 1 B, 2 the recommendation, 3 E.
// Comments: 0 `// b`, 1 the wide one, 2 `// why`, 3 `// its own line`, 4 `/* rq */`, 5 `// e`.
const PLAN = lines(
  HEAD,
  'define "B": "S" // b',
  'recommendation "R"',
  "  action education '\u{1F375} e\u0301' /* \u{1F375} */", // 0
  '  direction for // why', // 1
  '  // its own line',
  '  strength none', // 2
  '  indicated when "B"', // 3
  '  requires none /* rq */', // 4
  '  excluded when none', // 5
  "  safety 's' version '0'", // 6
  '  review clinician', // 7
  'define "E": "S" // e',
);

describe('a clause of a recommendation', () => {
  it('is in a plan without a mistake in that statement, so that a mistake below is one of the change', () => {
    expect(partsOf(PLAN, FILE).parts![2]).toMatchObject({ kind: 'recommendation', diagnostics: [] });
    expect(partsOf(PLAN, FILE).comments).toHaveLength(6);
  });

  it('is replaced, and only its words differ', () => {
    expectText(PLAN, 2, replace(2, "strength 'weak'"), swapped(PLAN, 'strength none', "strength 'weak'"));
  });

  it.each([
    ['the first, behind a wide character in its own text', 0, "action education '\u{1F375} e\u0301'", "action medication 'm' dose 1 'mg' note 'n'"],
    ['one with a comment beside it', 1, 'direction for', 'direction against'],
    ['the last', 7, 'review clinician', 'review clinician with patient'],
    ['one with characters that `replace` reads in its own way', 2, 'strength none', "strength '$& $1 $$'"],
  ])('is replaced: %s', (_what, at, old, put) => {
    expectText(PLAN, 2, replace(at, put), swapped(PLAN, old, put));
  });

  it('is the same text when it is replaced by its own words', () => {
    expectText(PLAN, 2, replace(4, 'requires none'), PLAN);
  });

  it('is removed with its line, and the part has the mistake that it is missing', () => {
    const expected = swapped(PLAN, '  strength none\n', '');
    expectText(PLAN, 2, remove(2), expected);
    const { kind, diagnostics } = partsOf(expected, FILE).parts![2]!;
    expect({ kind, codes: diagnostics.map(({ code }) => code) }).toEqual({ kind: 'recommendation', codes: ['MISSING_CLAUSE'] });
    expect(diagnostics[0]!.message).toContain('strength');
  });

  it('is removed, and the comment beside it stays where it is', () => {
    expectText(PLAN, 2, remove(1), swapped(PLAN, 'direction for', ''));
    expectText(PLAN, 2, remove(4), swapped(PLAN, 'requires none', ''));
  });

  it('is two in what was typed', () => {
    expectReachesPart(PLAN, 2, replace(2, 'strength none cites "K"'));
    expectReachesPart(PLAN, 2, replace(2, 'strength none\n  strength none'));
    expectReachesPart(PLAN, 2, add('overrides "K" cites "K"'));
  });

  it('is another one in what was typed', () => {
    expectReachesPart(PLAN, 2, replace(2, 'overrides "K"'));
  });

  it('cannot be read', () => {
    expectUnreadable(PLAN, 2, replace(2, 'strength'));
    expectUnreadable(PLAN, 2, add('strength'));
  });

  it('would take in the comment beside it', () => {
    for (const form of FORMS) {
      const refusal = refusalOf(form(PLAN), 2, replace(1, 'direction for //'));
      expect(refusal).toMatchObject({ reason: 'reaches others', comments: [2] });
    }
  });

  it('may have a line comment at its end when nothing stands beside it', () => {
    expectText(PLAN, 2, replace(2, 'strength none // so far'), swapped(PLAN, 'strength none', 'strength none // so far'));
  });

  it('would take in the next clause with a line comment', () => {
    // `review clinician` is then part of the comment, so the recommendation has one clause less.
    const text = lines(HEAD, 'recommendation "R"', '  strength none review clinician');
    expectReachesPart(text, 1, replace(0, 'strength none //'));
  });

  it('is refused when no word was typed', () => {
    for (const typed of ['', ' ', '/* c */', '// c']) {
      refusalOf(PLAN, 2, replace(2, typed));
      refusalOf(PLAN, 2, add(typed));
    }
  });

  it('is refused when a statement was typed with it', () => {
    for (const change of [replace(7, 'review clinician define "N": "S"'), add('cites "K"\ndefine "N": "S"')]) {
      expect(refusalOf(PLAN, 2, change).reason).toBe('reaches others');
    }
  });

  it('is the one at that place when two have the same words', () => {
    const text = lines(HEAD, 'define "D": "S"', '  cites "K"', '  cites "K" // two', '  cites "K"');
    expectText(text, 1, replace(1, 'cites "L"'), swapped(text, 'cites "K" // two', 'cites "L" // two'));
    expectText(text, 1, remove(1), swapped(text, 'cites "K" // two', ' // two'));
  });

  it('is found behind wide characters on its own line', () => {
    const text = lines(HEAD, 'define "\u{1F375}\u{1F375}": "e\u0301" /* \u{1F375} */ cites "\u{1F375}" /* \u{1F375}2 */ rationale \'r\' // end');
    expectText(text, 1, replace(1, "rationale '\u{1F375}'"), swapped(text, "rationale 'r'", "rationale '\u{1F375}'"));
    expectText(text, 1, remove(0), swapped(text, 'cites "\u{1F375}"', ''));
  });
});

describe('removing a clause', () => {
  it('takes out every line of it, and the white space behind it', () => {
    const text = lines(HEAD, 'define "D": "S"', '  cites "K",', '    "L" \t', '', "  rationale 'r'");
    expectText(text, 1, remove(0), swapped(text, '  cites "K",\n    "L" \t\n', ''));
  });

  it('leaves the line when something else stands there, before it or behind it', () => {
    const text = lines(HEAD, 'define "D": "S" cites "K"', '  cites "L" cites "M"', '  /* n */ cites "N"');
    expectText(text, 1, remove(0), swapped(text, 'cites "K"', ''));
    expectText(text, 1, remove(1), swapped(text, 'cites "L"', ''));
    expectText(text, 1, remove(2), swapped(text, 'cites "M"', ''));
    expectText(text, 1, remove(3), swapped(text, 'cites "N"', ''));
  });

  it('leaves the brace of the definitions section on the line', () => {
    const text = lines(HEAD, 'definitions {', `  valueset "V": 'v'`, '    cites "K" }');
    expectText(text, 1, remove(0), swapped(text, 'cites "K"', ''));
  });

  it('is refused for a clause that the statement cannot be read without', () => {
    const text = lines(
      HEAD,
      'definitions {',
      '  expansion "V"', // 1
      '    covers "C"',
      '    codes none',
      "    rationale 'r'",
      '}',
      'undecided "U": Boolean', // 2
      "  explains 'x'",
      'finding "F": "S"', // 3
      "  label 'l'",
      'recommendation "R"', // 4
      '  strength none',
    );
    expect(partsOf(text, FILE).parts!.map(({ kind }) => kind)).toEqual(['header', 'expansion', 'undecided', 'finding', 'recommendation']);
    for (const [part, at] of [[1, 0], [1, 1], [2, 0], [3, 0], [4, 0]] as const) expectUnreadable(text, part, remove(at));
    expectText(text, 1, remove(2), swapped(text, "    rationale 'r'\n", ''));
    // A form replaces those.
    expectText(text, 1, replace(0, 'covers "C", "D"'), swapped(text, 'covers "C"', 'covers "C", "D"'));
    expectText(text, 3, replace(0, "label 'm'"), swapped(text, "label 'l'", "label 'm'"));
  });

  it('gives the mistakes of this part, and not those of another', () => {
    const text = lines(HEAD, 'define "Broken": not', 'finding "F": "S"', "  label 'l'");
    const now = partsOf(swapped(text, "  label 'l'\n", ''), FILE).parts![2]!;
    expect(now.kind).toBeNull();
    expect(refusalOf(text, 2, remove(0)).diagnostics.map(({ message }) => message)).toEqual(now.diagnostics.map(({ message }) => message));
  });
});

describe('comments inside a clause', () => {
  // Comments: 0 `// top`, 1 `/* one */`, 2 `// beside`.
  const text = lines('// top', HEAD, 'define "D": "S"', '  cites "K", /* one */ "L" // beside');
  const old = 'cites "K", /* one */ "L"';

  it('are named when the new text does not have them', () => {
    expectText(text, 1, replace(0, 'cites "L"'), swapped(text, old, 'cites "L"'), [1]);
    expectText(text, 1, remove(0), swapped(text, old, ''), [1]);
  });

  it('are not lost when the new text has them, also at another place', () => {
    expectText(text, 1, replace(0, 'cites /* one */ "L"'), swapped(text, old, 'cites /* one */ "L"'));
  });

  it('are lost when the new text only has their words in quotes', () => {
    const quoted = lines(HEAD, 'define "D": "S"', "  rationale /* one */ 'r'");
    expectText(quoted, 1, replace(0, "rationale '/* one */'"), swapped(quoted, "rationale /* one */ 'r'", "rationale '/* one */'"), [0]);
  });

  it('are counted one by one, also when two have the same words', () => {
    const two = lines(HEAD, 'define "D": "S"', '  cites "K", /* one */ "L", /* one */ "M"');
    // Which of the two is named makes no difference to the author.
    expect(changeClause(two, FILE, 1, replace(0, 'cites /* one */ "K"'))!.lostComments).toHaveLength(1);
    expectText(two, 1, replace(0, 'cites "K"'), swapped(two, 'cites "K", /* one */ "L", /* one */ "M"', 'cites "K"'), [0, 1]);
  });

  it('are named with the whole line that is removed, when they end a line inside it', () => {
    const inside = lines(HEAD, 'define "D": "S"', '  cites "K", // one', '    "L"', "  rationale 'r'");
    expectText(inside, 1, remove(0), swapped(inside, '  cites "K", // one\n    "L"\n', ''), [0]);
  });
});

describe('adding a clause', () => {
  it('puts it behind the last one, on a line with the same indentation', () => {
    expectText(PLAN, 2, add('cites "K"'), swapped(PLAN, '  review clinician\n', '  review clinician\n  cites "K"\n'));
    const tab = lines(HEAD, 'define "D": "S"', '  cites "K"', '\t  cites "L",', '        "M"', 'define "E": "S"');
    // The indentation is that of the line where the clause begins, not of its last line.
    expectText(tab, 1, add("rationale 'r'"), swapped(tab, '"M"\n', `"M"\n\t  rationale 'r'\n`));
  });

  it.each(['// why', '/* why */'])('puts it behind the comment that ends the line: %s', (comment) => {
    const text = lines(HEAD, 'recommendation "R"', `  strength none ${comment}`, 'define "E": "S"');
    expectText(text, 1, add('cites "K"'), swapped(text, `${comment}\n`, `${comment}\n  cites "K"\n`));
  });

  it('puts it behind a space when the last clause does not begin its line', () => {
    const text = lines(HEAD, 'define "\u{1F375}": "S" cites "K" // why', 'define "E": "S"');
    expectText(text, 1, add("rationale 'r'"), swapped(text, 'cites "K"', `cites "K" rationale 'r'`));
  });

  it('gives it a line with two spaces when there is no clause', () => {
    const text = lines(HEAD, 'define "E": "D"', 'define "F": "S"');
    expectText(text, 1, add('cites "K"'), swapped(text, '"D"\n', '"D"\n  cites "K"\n'));
    const beside = lines(HEAD, 'define "E": "D" // e', 'define "F": "S"');
    expectText(beside, 1, add('cites "K"'), swapped(beside, '// e\n', '// e\n  cites "K"\n'));
  });

  it('does so at the end of a file without a line break at its end', () => {
    for (const end of ['define "E": "D"', 'define "E": "D" // e', 'define "E": "D"\n  cites "L"']) {
      expectText(`${HEAD}\n${end}`, 1, add('cites "K"'), `${HEAD}\n${end}\n  cites "K"`);
    }
  });

  it('is refused when it would go on with the last clause', () => {
    // Each of these can be read, and there is no clause more, but a longer one.
    const medication = lines(HEAD, 'recommendation "R"', '  strength none', "  action medication 'm'");
    expectReachesPart(medication, 1, add("route 'mouth'"));
    expectReachesPart(lines(HEAD, 'define "D": "S"', '  cites "K"'), 1, add(', "L"'));
    expectReachesPart(lines(HEAD, 'evidence "E"', "  ask clinician 'Seen?' answers 'Yes', 'No'"), 1, add('settles missing'));
    // Here it can only be read behind `action`, which is then longer too.
    const between = lines(HEAD, 'recommendation "R"', "  action medication 'm'", '  strength none');
    expect(refusalOf(between, 1, add("route 'mouth'")).parts).toEqual([1]);
  });

  it('is refused when it closes the definitions section', () => {
    const text = lines(HEAD, 'definitions {', `  valueset "V": 'v'`, '    cites "K"', `  valueset "W": 'w'`, '}');
    refusalOf(text, 1, add("rationale 'r' }"));
  });
});

describe('a clause with a fixed place', () => {
  const include = "include S version '1' // i";

  it.each(["rationale 'r'", 'nonclinical'])('%s stands before the include', (typed) => {
    // `version` does not begin its line, so the new one follows it after a space.
    const beside = lines(`${HEAD} // v`, include, 'define "D": "S"');
    expectText(beside, 0, add(typed), swapped(beside, `X version '1'`, `X version '1' ${typed}`));
    const own = lines(`${'ppl 2'} library X`, "  version '1' // v", include, 'define "D": "S"');
    expectText(own, 0, add(typed), swapped(own, '// v\n', `// v\n  ${typed}\n`));
  });

  it('stands before every one of several includes', () => {
    const text = lines(HEAD, include, "include T version '1'", 'parts "P"');
    expectText(text, 0, add("rationale 'r'"), swapped(text, "X version '1'", "X version '1' rationale 'r'"));
  });

  it('`nonclinical` stands before the rationale, and each comment stays beside its clause', () => {
    const beside = lines(`${HEAD} // v`, "rationale 'why' // r", include);
    expectText(beside, 0, add('nonclinical'), swapped(beside, `X version '1'`, `X version '1' nonclinical`));
    const own = lines(`${'ppl 2'} library X`, "version '1' // v", "rationale 'why' // r", include);
    expectText(own, 0, add('nonclinical'), swapped(own, '// v\n', '// v\nnonclinical\n'));
  });

  it('is not needed for an include, which goes last', () => {
    const text = lines(HEAD, include, 'define "D": "S"');
    expectText(text, 0, add("include T version '2'"), swapped(text, '// i\n', "// i\ninclude T version '2'\n"));
  });

  it('`version` stands before the first clause of a code system, on a line of its own if that one has its own', () => {
    const own = lines(HEAD, 'definitions {', `  codesystem "C": 'c' // c`, "    rationale 'r' // r", '    cites "K"', '}');
    expectText(own, 1, add("version '1'"), swapped(own, "    rationale 'r'", "    version '1'\n    rationale 'r'"));
    const beside = lines(HEAD, 'definitions {', `  codesystem "C": 'c' rationale 'r' // r`, '    cites "K"', '}');
    expectText(beside, 1, add("version '1'"), swapped(beside, "rationale 'r'", "version '1' rationale 'r'"));
  });

  it('`version` stands before the include of a header that has none', () => {
    const text = lines(`${'ppl 2'} library X`, include);
    expectText(text, 0, add("version '1'"), swapped(text, '\ninclude', "\nversion '1'\ninclude"));
  });

  it('never becomes a part of an include that has no version', () => {
    // Behind `include S` the words would be read as the version of S.
    const text = lines(`${'ppl 2'} library X`, 'include S');
    const result = changeClause(text, FILE, 0, add("version '1'"))!;
    if (!('refused' in result)) expect(result.text).toBe(lines(`${'ppl 2'} library X`, "version '1'", 'include S'));
  });

  it('is refused when it can stand nowhere', () => {
    for (const clauses of [[], ["    rationale 'r'"], ["    version '1'", '    cites "K"', "    rationale 'r'"]]) {
      expectUnreadable(lines(HEAD, 'definitions {', `  codesystem "C": 'c'`, ...clauses, '}'), 1, add("label 'x'"));
    }
  });
});

describe('null', () => {
  // Parts: 0 the header, 1 D, 2 a broken one, 3 a root, 4 a group.
  const text = lines(HEAD, 'define "D": "S" cites "K"', 'define "N": and cites "K"', 'root "R" when "D" cites "K" { recommend "P" }', 'group "G" cites "K" { }');

  it('when there is no such part or clause', () => {
    for (const part of [-1, 5, 0.5, NaN]) for (const change of [replace(0, 'cites "L"'), remove(0), add('cites "L"')]) expect(changeClause(text, FILE, part, change)).toBeNull();
    for (const at of [-1, 1, 0.5, NaN]) for (const change of [replace(at, 'cites "L"'), remove(at)]) expect(changeClause(text, FILE, 1, change)).toBeNull();
  });

  it('for a broken part, a root and a group', () => {
    expect(partsOf(text, FILE).parts!.map(({ kind }) => kind)).toEqual(['header', 'define', null, 'root', 'group']);
    for (const part of [2, 3, 4]) for (const change of [replace(0, 'cites "L"'), remove(0), add('cites "L"')]) expect(changeClause(text, FILE, part, change)).toBeNull();
  });

  it('when the text has no parts', () => {
    for (const without of ['', lines(HEAD, 'define "D": "S" cites "K" /* c')]) expect(changeClause(without, FILE, 0, add('cites "L"'))).toBeNull();
  });
});

// ---- Checks over many texts -----------------------------------------------------------------------

/** Index in `text` of a place in a span, without the product's help. */
function indexOf(text: string, { line, column }: Position): number {
  const mark = text.startsWith('\uFEFF') ? 1 : 0;
  const all = text.slice(mark).split('\n');
  return all.slice(0, line - 1).reduce((sum, each) => sum + each.length + 1, mark) + [...all[line - 1]!].slice(0, column - 1).join('').length;
}
const rangeOf = (text: string, { start, end }: Span): [number, number] => [indexOf(text, start), indexOf(text, end)];
const wordsAt = (text: string, span: Span): string => text.slice(...rangeOf(text, span));
/** The parts of a text. The last text asked for is kept, because many changes are tried on the same one. */
let last: { text: string; parts: readonly PlanPart[] } | null = null;
function partsIn(text: string): readonly PlanPart[] {
  if (last?.text !== text) last = { text, parts: partsOf(text, FILE).parts! };
  return last.parts;
}
/** The words of each clause of a part, and those of every other part. */
function sight(text: string, part: number): { clauses: string[]; others: string[] } {
  const parts = partsIn(text);
  expect(parts[part]!.kind).not.toBeNull();
  return { clauses: parts[part]!.clauses!.map(({ span }) => wordsAt(text, span)), others: parts.filter((_, i) => i !== part).map(({ span }) => wordsAt(text, span)) };
}

/** The text without the clause, and without its lines when nothing else stands on them. */
function without(text: string, [from, to]: readonly [number, number]): string {
  const start = text.lastIndexOf('\n', from - 1) + 1;
  const end = text.indexOf('\n', to) + 1 || text.length;
  const alone = `${text.slice(start, from)}${text.slice(to, end)}`.trim() === '';
  return alone ? text.slice(0, start) + text.slice(end) : text.slice(0, from) + text.slice(to);
}

/** Whether `now` is `old` with only `typed`, and white space around it, put in. */
function isInsertion(old: string, now: string, typed: string): boolean {
  const space = now.length - old.length - typed.length;
  for (let at = now.indexOf(typed); at >= 0; at = now.indexOf(typed, at + 1)) {
    for (let before = 0; before <= space; before += 1) {
      const [from, to] = [at - before, at + typed.length + space - before];
      if (from >= 0 && now.slice(0, from) + now.slice(to) === old && now.slice(from, to).trim() === typed) return true;
    }
  }
  return false;
}

/** Checks a change that was made against the old text. Gives whether it was made. */
function checkChange(text: string, part: number, change: ClauseChange): boolean {
  const result = changeClause(text, FILE, part, change)!;
  expect(result).not.toBeNull();
  if ('refused' in result) return false;
  const old = sight(text, part);
  const clause = change.change === 'add' ? null : rangeOf(text, partsIn(text)[part]!.clauses![change.at]!.span);
  const now = sight(result.text, part);
  expect(now.others).toEqual(old.others);
  if (change.change === 'add') {
    expect([text, change, isInsertion(text, result.text, change.text)]).toEqual([text, change, true]);
    expect(now.clauses).toHaveLength(old.clauses.length + 1);
    const at = now.clauses.findIndex((words, i) => words === change.text && now.clauses.filter((_, each) => each !== i).join('\0') === old.clauses.join('\0'));
    expect([text, change, at >= 0]).toEqual([text, change, true]);
    return true;
  }
  const [from, to] = clause!;
  expect(result.text).toBe(change.change === 'remove' ? without(text, [from, to]) : text.slice(0, from) + change.text + text.slice(to));
  const others = (list: string[]): string[] => list.filter((_, i) => i !== change.at);
  expect(change.change === 'remove' ? now.clauses : others(now.clauses)).toEqual(others(old.clauses));
  return true;
}

const sourceDir = join(__dirname, '..', '..');
const planFiles = readdirSync(sourceDir, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.ppl'))
  .sort()
  .map((file) => [file, readFileSync(join(sourceDir, file), 'utf8')] as const);
const isRoute = (kind: string | null): boolean => kind === 'root' || kind === 'group';

describe('every .ppl file in src', () => {
  it('loses any clause but those that its statement cannot be read without', () => {
    const refused: Record<string, number> = {};
    let removed = 0;
    for (const [file, text] of planFiles) {
      partsOf(text, FILE).parts!.forEach(({ kind, clauses }, part) => {
        if (isRoute(kind)) return;
        clauses!.forEach(({ clause }, at) => {
          const stays =
            (kind === 'expansion' && (clause === 'covers' || clause === 'codes')) ||
            (kind === 'undecided' && clause === 'explains') ||
            ((kind === 'finding' || kind === 'recommendation') && clauses!.length === 1);
          expect([file, part, clause, checkChange(text, part, remove(at))]).toEqual([file, part, clause, !stays]);
          if (stays) {
            expect(refusalOf(text, part, remove(at))).toMatchObject({ reason: 'cannot be read', parts: [part] });
            refused[clause] = (refused[clause] ?? 0) + 1;
          } else removed += 1;
        });
      });
    }
    // A little under the 34 files and the numbers that the card gives for 2027-01-02.
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(removed).toBeGreaterThanOrEqual(900);
    expect(Object.keys(refused).sort()).toEqual(['codes', 'covers', 'explains', 'label']);
    for (const [clause, least] of [['codes', 40], ['covers', 40], ['explains', 30], ['label', 15]] as const) expect(refused[clause]).toBeGreaterThanOrEqual(least);
  }, 300_000);

  it('takes a rationale in every part but a route and the header', () => {
    let added = 0;
    for (const [file, text] of planFiles) {
      partsOf(text, FILE).parts!.forEach(({ kind }, part) => {
        if (isRoute(kind) || kind === 'header') return;
        expect([file, part, kind, checkChange(text, part, add("rationale 'a new one'"))]).toEqual([file, part, kind, true]);
        added += 1;
      });
    }
    expect(added).toBeGreaterThanOrEqual(350);
  }, 300_000);
});

describe('what holds for every text', () => {
  it('a change that is made in a damaged plan leaves all the rest as it was', () => {
    const plan = lines(HEAD, 'nonclinical // n', "include S version '1'", 'definitions {', `  codesystem "C": 'c' version '1' // c`, `  valueset "V": 'v' }`, ...PLAN.split('\n').slice(1, -1), "finding \"F\": \"S\" label 'l' cites \"K\", /* k */ \"L\"");
    const typed = ['strength none', 'cites "N"', 'cites "N" //', "rationale 'n' /* n */", "version '2'", 'cites "N",', 'nonclinical', "label 'n' }", "'", '/*', 'direction', 'review clinician cites "N"'];
    const words = plan.match(/'[^']*'|"[^"]*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|\w+|\s+|[^\s\w]/gu)!;
    let made = 0;
    let refused = 0;
    words.forEach((word, i) => {
      if (/^\s+$/.test(word)) return;
      const text = [...words.slice(0, i), ...words.slice(i + 1)].join('');
      partsOf(text, FILE).parts?.forEach(({ kind, clauses }, part) => {
        if (kind === null) {
          expect(changeClause(text, FILE, part, add('cites "N"'))).toBeNull();
          return;
        }
        // One text and one clause for each part, in turn, so that the test stays fast.
        const put = typed[(i + part) % typed.length]!;
        const at = clauses!.length === 0 ? null : i % clauses!.length;
        // An added text that ends in a comment or is cut short is compared as a clause, so only whole ones are added.
        const changes = [...(/^(cites "N"|strength none|version '2'|nonclinical)$/.test(put) ? [add(put)] : []), ...(at === null ? [] : [remove(at), replace(at, put)])];
        for (const change of changes) {
          if (checkChange(text, part, change)) made += 1;
          else refused += 1;
        }
      });
    });
    expect(made).toBeGreaterThan(200);
    expect(refused).toBeGreaterThan(200);
  }, 300_000);

  it('a plan near the size limit is changed in a few readings of it', () => {
    const count = 3000;
    const text = lines(HEAD, ...Array.from({ length: count }, (_, i) => `define "N${i}": "S"\n  cites "K${i}" // ${i}`));
    expect(text.length).toBeGreaterThan(110_000);
    expect(text.length).toBeLessThan(128 * 1024);
    const start = performance.now();
    partsOf(text, FILE);
    const one = performance.now() - start;
    for (const [change, old, put] of [
      [replace(0, 'cites "L"'), '  cites "K2999"', '  cites "L"'],
      [remove(0), '  cites "K2999"', '  '],
      [add("rationale 'r'"), '// 2999\n', "// 2999\n  rationale 'r'\n"],
    ] as const) {
      const from = performance.now();
      const result = changeClause(text, FILE, count, change);
      // Measured against `partsOf` on the same text, so that a slow computer does not matter.
      expect(performance.now() - from).toBeLessThan(20 * one + 1000);
      expect(result).toMatchObject({ text: swapped(text, old, put) });
    }
  }, 120_000);
});
