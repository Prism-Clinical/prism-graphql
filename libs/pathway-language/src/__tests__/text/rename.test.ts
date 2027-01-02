import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as library from '../../index';
import { compileText } from '../../text/compile';
import { partsOf } from '../../text/parts';
import { renameLine } from '../../text/rename';
import { program } from '../support/programs';

/**
 * B2.8: a line gets another name everywhere (R-BLD-13, 15, 24). Expected values are worked out by hand from the card.
 *
 * A plan is written here with a § at each place where the name must change. The plan before has the old name there, the
 * plan after has the new one, and the two whole texts are compared. So everything without a § must stay as it is.
 */

const FILE = 'x.ppl';
const HEADER = "ppl 2\nlibrary X version '1'\n";
const WITH_S = `${HEADER}include S version '1'\n`;
const TAKEN = { refused: 'the name is taken' };
const UNREADABLE = { refused: 'the name cannot be read' };

const before = (marked: string, old = '"D"'): string => marked.split('§').join(old);

/** Renames the part with this index, and expects the new name at each § and nowhere else. */
function renames(
  marked: string,
  part: number,
  { to = 'New name', written, old, gains = [], unsure = [] }: { to?: string; written?: string; old?: string; gains?: number[]; unsure?: number[] } = {},
): void {
  expect(marked).toContain('§');
  expect(renameLine(before(marked, old), FILE, part, to)).toEqual({ text: marked.split('§').join(written ?? `"${to}"`), gains, unsure });
}

it('the package exports it', () => {
  expect(library.renameLine).toBe(renameLine);
});

// ---- The table of the card ---------------------------------------------------------------------

describe('every place that names the line', () => {
  it('in a define, a finding and twice in one condition, and nothing else', () => {
    renames(
      `${HEADER}// "D" is the fever. D, too.
define §: true /* "D" */
define "E": § // not "D"
  rationale 'as "D" says'
finding "D or E": § or "E" label '"D"'
define "F": § and not (§ or "E") /* "D"
  "D" */
undecided "d": Boolean explains 'D'
define "D ": undecided "d"
`,
      1,
    );
  });

  it.each([
    // A name of the wrong kind is a use too, so one `define` can stand in each place.
    ['cites', `definitions { valueset "N": 'v' cites §, "B" }`],
    ['covers, codes and cites of an expansion', `definitions { expansion "V" covers "B", § codes { 'D' from §, 'y' from § } cites § }`],
    ['a period', 'definitions { period "N" starts on § starts 40 weeks before § ends on § cites § }'],
    ['the undecided item of evidence', 'evidence "N": undecided § cites §'],
    ['the clauses of evidence', 'evidence "N" concept in § counts from 5 days after § not within 1 week after § during current § cites §'],
    ['the criteria of evidence', 'evidence "N" established when undecided § refuted when undecided §'],
    ['the applicability', 'applicability "N": § cites §'],
    ['a condition', 'define "N": § and not ("B" or (§.value and not undecided §))'],
    ['a limit of a reading', 'define "N": §.quantity >= 38 weeks'],
    ['a limit of an event', 'define "N": §.elapsed in Interval[1 day, 2 days)'],
    ['a finding', `finding "N": § label 'D' urgency undecided § cites §`],
    ['a recommendation', 'recommendation "N" indicated when § requires §, "B".value excluded when § overrides "F", § safety undecided § cites §'],
    ['the undecided lists of a recommendation', 'recommendation "N" requires undecided list § excluded when undecided list §'],
    ['a root', 'root "N" when § cites § { stop when § cites § recommend § }'],
    ['a step', 'root "N" when true { step "s" when § cites § { stop when § recommend § } }'],
    ['a choice and its options', 'root "N" when true { choice "c" one of cites § { option "o" when § cites § { stop when § recommend § } } }'],
    ['an inner group', 'root "N" when true { group "g" cites § { stop when § recommend § } }'],
    ['a group at the top', 'group "N" cites § { group "g" cites § { root "r" when § { recommend § } } }'],
    ['a node five levels down', 'root "N" when true { step "s" when true { choice "c" one of { option "o" when true { group "g" { step "t" when § { recommend § } } } } } }'],
    ['a sequence', 'sequence "N": § after "B" cites §'],
    ['a reading', 'reading "N" concept in § counts from 5 days after § advances daily while § cites §'],
    ['reaches', 'reading "N" reaches 40 weeks on due while §'],
    ['the short form of a reading', 'reading "N": § at "B"'],
    ['an event', 'event "N" concept in § during current § cites §'],
    ['known', 'known "N": § false when missing cites §'],
    ['only one', 'only one "N": "A", §, "C" cites §'],
  ])('in %s', (_what, statement) => {
    const marked = `${HEADER}define §: true\n${statement}\n`;
    // Some of these statements lack a clause. That makes a part unsure, which is not what this test is about.
    expect(renameLine(before(marked), FILE, 1, 'New name')).toMatchObject({ text: marked.split('§').join('"New name"'), gains: [] });
  });

  it('in the line itself, when it names itself', () => {
    renames(`${HEADER}define §: not §\n`, 1);
  });

  it('before the line as well as after it, and when it stands in the definitions section', () => {
    renames(`${HEADER}define "E": true cites §\ndefinitions {\n  valueset §: 'D' // "D"\n}\ndefine "F": true cites §\n`, 2);
  });

  it.each([
    ['evidence', 'evidence §: undecided "U"'],
    ['undecided', "undecided §: Boolean explains 'x'"],
    ['only one, which has two words before its name', 'only one §: "A", "B"'],
    ['root', 'root § when true { step "s" when true { } }'],
    ['group', 'group § { }'],
    ['sequence', 'sequence §: "A" after "B"'],
  ])('when the line is %s', (_what, statement) => {
    renames(`${HEADER}define "E": §\n${statement}\n`, 2);
  });

  it('of a value set: also its expansion and its evidence', () => {
    const marked = `${HEADER}definitions {
  codesystem "C": 'D'
  valueset §: 'D' version '1'
  expansion § covers "C" codes { 'D' from "C" }
}
evidence "E"
  concept in §
define "Y": "E".value
`;
    expect(renameLine(before(marked), FILE, 2, 'VS 2')).toMatchObject({ text: marked.split('§').join('"VS 2"'), gains: [] });
  });

  it('leaves fields, and the word after a dot, alone', () => {
    const marked = `${HEADER}define §: true\nreading "N" value "D"\nevent "M" dated by "D"\ndefine "O": "E"."D"\n`;
    expect(renameLine(before(marked), FILE, 1, 'New name')).toMatchObject({ text: marked.split('§').join('"New name"') });
  });
});

describe('a name of a shared file', () => {
  it('stays when it is the old name', () => {
    renames(`${WITH_S}define §: true\ndefine "Y": S."D" or § or "S"."D"\ndefinitions { expansion S."D" covers § codes none }\n`, 1);
  });

  it('is no use of the new name', () => {
    renames(`${WITH_S}define §: true\ndefine "Y": S."Free" or §\n`, 1, { to: 'Free' });
  });
});

describe('how the old name is written', () => {
  it('without quotes and in backticks: found, and written in double quotes', () => {
    const text = `${HEADER}define Fever: true\ndefine "E": Fever or "Fever" or \`Fever\` or not(Fever)\nroot "Fever." when \`Fever\`{ }\n`;
    expect(renameLine(text, FILE, 1, 'Hot')).toEqual({
      text: `${HEADER}define "Hot": true\ndefine "E": "Hot" or "Hot" or "Hot" or not("Hot")\nroot "Fever." when "Hot"{ }\n`,
      gains: [],
      unsure: [],
    });
  });

  it('with escapes: found too', () => {
    const text = `${HEADER}define "Says \\"ow\\"": true\ndefine "E": "Says \\"ow\\"" or "S\\u0061ys \\"ow\\"" or "Says ow"\ndefine "Says ow": true\n`;
    expect(renameLine(text, FILE, 1, 'Hurts')).toEqual({
      text: `${HEADER}define "Hurts": true\ndefine "E": "Hurts" or "Hurts" or "Says ow"\ndefine "Says ow": true\n`,
      gains: [],
      unsure: [],
    });
  });
});

describe('the rest of the text stays', () => {
  const MARKED = `${HEADER}\n\n  /* 🌡 "D" */ define   §  :true// 🌡\n\tdefine "🌡 38":\t§ or /* 🌡🌡 */ § /* x */or(§)  \n\n\n// end "D"`;

  it('spaces, tabs, blank lines, wide characters and a last line without an end', () => {
    renames(MARKED, 1);
  });
  it('line ends of Windows', () => {
    renames(MARKED.replace(/\n/g, '\r\n'), 1);
  });
  it('a byte-order mark, also when the line stands on the first line', () => {
    renames(`\uFEFF${MARKED}`, 1);
    renames(`\uFEFF${'ppl 2'} library X version '1' define §: true define "E": § or §`, 1);
  });
  it('a plan that begins with the line itself', () => {
    const marked = 'define §: true\ndefine "E": §\n';
    expect(renameLine(before(marked), FILE, 0, 'N')).toMatchObject({ text: marked.split('§').join('"N"') });
  });
});

// ---- The new name ------------------------------------------------------------------------------

describe('the new name', () => {
  const MARKED = `${HEADER}define §: true\ndefine "E": § or §\n`;

  it.each([
    ['a double quote', 'Says "ow"', '"Says \\"ow\\""'],
    ['a backslash', 'a\\b', '"a\\\\b"'],
    ['a single quote and a backtick', "it's `so`", '"it\'s `so`"'],
    ['a no-break space', 'Has\u00a0fever', '"Has fever"'],
    ['a line break', 'Has\nfever', '"Has fever"'],
    ['a zero-width character', 'Has a fe\u200bver', '"Has a fever"'],
    ['spaces around it', '  Fever ', '"Fever"'],
    ['the old name in it, twice', 'D or D', '"D or D"'],
    ['what looks like a pattern of a replacement', "$& $1 $$ $` $'", "\"$& $1 $$ $` $'\""],
    ['a comment', '// D /* D', '"// D /* D"'],
    ['a wide character', '🌡 38', '"🌡 38"'],
    ['a word of the language', 'define', '"define"'],
    ['a name that every object has', '__proto__', '"__proto__"'],
    ['another such name', 'constructor', '"constructor"'],
  ])('with %s', (_what, to, written) => {
    renames(MARKED, 1, { to, written });
    // Every use means the part: nothing is left that names nothing.
    const { text } = renameLine(before(MARKED), FILE, 1, to) as { text: string };
    const parts = partsOf(text, FILE).parts!;
    expect(library.usesOf(parts).map((use) => [use.from, use.to])).toEqual([[2, 1], [2, 1]]);
  });

  it.each([['nothing', ''], ['only spaces', '  \u00a0\n'], ['only a zero-width character', '\u200b'], ['both', ' \u200b ']])('is refused when it is %s', (_what, to) => {
    expect(renameLine(before(MARKED), FILE, 1, to)).toEqual(UNREADABLE);
  });

  it.each([['as it is', 'D'], ['with spaces around it', ' D '], ['with a zero-width character', 'D\u200b']])('that is the same as before, %s, gives the text back', (_what, to) => {
    // Also where the name is not in double quotes: nothing is written at all.
    const text = `${HEADER}define D: true // D\ndefine "E": \`D\` or "\\u0044"\n`;
    expect(renameLine(text, FILE, 1, to)).toEqual({ text, gains: [], unsure: [] });
  });

  it('is compared as it is written: a name that loses its last space is another name', () => {
    renames(MARKED, 1, { old: '"Fever "', to: 'Fever ', written: '"Fever"' });
  });

  it('must match letter for letter to be another name', () => {
    renames(`${HEADER}define §: true\ndefine "fever": §\n`, 1, { to: 'Fever' });
  });
});

describe('a name that is taken', () => {
  it.each([
    ['a part that something uses', 'define "E": true\ndefine "F": "E"\n'],
    ['a part that nothing uses', 'define "E": true\n'],
    ['a part of another kind', `definitions { citation "E" file 'x' }\n`],
    ['a broken part', 'define "E": and\n'],
    ['a part without quotes', 'define E: true\n'],
    ['a part with an escape in its name', 'define "\\u0045": true\n'],
    ['a step', 'root "R" when true { step "E" when true { } }\n'],
    ['a choice', 'root "R" when true { choice "E" one of { option "o" when true { } } }\n'],
    ['an option', 'root "R" when true { choice "c" one of { option "E" when true { } } }\n'],
    ['a group inside a root', 'root "R" when true { group "E" { } }\n'],
    ['a group inside a group at the top', 'group "R" { group "E" { } }\n'],
    ['a root inside a group at the top', 'group "R" { root "E" when true { } }\n'],
    ['a step five levels down', 'root "R" when true { step "s" when true { choice "c" one of { option "o" when true { group "g" { step "E" when true { } } } } } }\n'],
  ])('by %s', (_what, other) => {
    expect(renameLine(`${HEADER}define "D": true\n${other}`, FILE, 1, 'E')).toEqual(TAKEN);
    expect(renameLine(`${HEADER}define "D": true\n${other}`, FILE, 1, 'F2')).toHaveProperty('text');
  });

  it('by a step of the part itself', () => {
    expect(renameLine(`${HEADER}root "D" when true { step "E" when true { } }\n`, FILE, 1, 'E')).toEqual(TAKEN);
  });

  it('when it is the same only after it is written', () => {
    const text = `${HEADER}define "D": true\ndefine "Has a fever": true\n`;
    for (const name of ['Has\u00a0a fever', 'Has a\nfever', 'Has a fe\u200bver', ' Has a fever ']) expect(renameLine(text, FILE, 1, name)).toEqual(TAKEN);
  });

  it('is not one that only the header or an expansion has', () => {
    renames(`${HEADER}define §: true\n`, 1, { to: 'X' });
    // The expansion names a value set that is not there. It now names this line.
    renames(`${HEADER}define §: true\ndefinitions { codesystem "C": 'c' expansion "VS" covers "C" codes none }\n`, 1, { to: 'VS', gains: [3] });
  });
});

// ---- Lines that already say the new name ---------------------------------------------------------

describe('gains', () => {
  it('names the parts that already used the name, and the plan has no mistake left', () => {
    const marked = program((p) => {
      p.define = 'define §: "ev".value\ndefine "E": "Has a fevr" or §';
      p.finding.head = 'finding "fd": "scope" and "Has a fevr"';
    });
    const text = before(marked);
    expect(compileText(text, FILE).diagnostics.map(({ code }) => code)).toEqual(['UNDEFINED_REFERENCE', 'UNDEFINED_REFERENCE']);
    const names = partsOf(text, FILE).parts!.map(({ name }) => name);
    renames(marked, names.indexOf('D'), { to: 'Has a fevr', gains: [names.indexOf('E'), names.indexOf('fd')] });
    expect(compileText(marked.split('§').join('"Has a fevr"'), FILE)).toMatchObject({ outcome: 'Compiled', diagnostics: [] });
  });

  it('has each part once, in order, also a line before, the line itself and a use inside a route', () => {
    renames(
      `${HEADER}define "A": "N" or "N"\ndefine §: "N"\ndefine "B": §\nroot "R" when true { step "s" when "N" { stop when § } }\n`,
      2,
      { to: 'N', gains: [1, 2, 4] },
    );
  });

  it('counts a use without quotes, and leaves it as it is written', () => {
    renames(`${HEADER}define §: true\ndefine "B": N or \`N\`\n`, 1, { to: 'N', gains: [2] });
  });

  it('can come from a name that became readable only when it was written', () => {
    renames(`${HEADER}define §: true\ndefine "B": "N"\n`, 1, { to: ' N\u200b', written: '"N"', gains: [2] });
  });
});

// ---- Two parts with one name -----------------------------------------------------------------------

describe('two parts named "D"', () => {
  it('the second: only its own name', () => {
    renames(`${HEADER}define "D": true\ndefine §: false\ndefine "E": "D" or "D"\n`, 2);
  });
  it('the second can gain uses of its new name', () => {
    renames(`${HEADER}define "D": true\ndefine §: false\ndefine "E": "D" or "N"\n`, 2, { to: 'N', gains: [3] });
  });
  it('the first: its name and every use, and not the name of the second', () => {
    renames(`${HEADER}define §: true\ndefine "D": false\ndefine "E": § or §\n`, 1);
  });
  it('the sound one after a broken one: every use means it', () => {
    renames(`${HEADER}define "D": and\ndefine §: true\ndefine "E": §\n`, 2, { unsure: [1] });
  });
});

// ---- Parts with a mistake ----------------------------------------------------------------------------

describe('unsure', () => {
  it('has a broken part that holds the name, and the rest is changed', () => {
    renames(`${HEADER}define §: true\nfinding "F": "D" and\ndefine "E": §\n`, 1, { unsure: [2] });
  });
  it('has every part with a mistake, also one that does not show the name', () => {
    renames(`${HEADER}define "B": and\ndefine §: true\nfinding "F": "D" and\ndefine "E": §\n`, 2, { unsure: [1, 3] });
  });
  it('has a part that can be read and has a mistake', () => {
    // A recommendation without its other clauses is read, and its uses are changed.
    renames(`${HEADER}define §: true\nrecommendation "R"\n  indicated when §\n`, 1, { unsure: [2] });
  });
  it('has no broken part among the gains, because its words cannot be read', () => {
    renames(`${HEADER}define §: true\nfinding "F": "N" and\n`, 1, { to: 'N', unsure: [2] });
  });
});

// ---- What has no name to change -------------------------------------------------------------------------

describe('null', () => {
  const TEXT = `${HEADER}definitions { valueset "V": 'v' expansion "V" covers "C" codes none codesystem "C": 'c' }\ndefine "B": and\ndefine "D": true\n`;

  it.each([
    ['the header', 0],
    ['an expansion', 2],
    ['a broken part', 4],
    ['an index after the last', 6],
    ['an index before the first', -1],
    ['half an index', 1.5],
  ])('for %s', (_what, part) => {
    expect(renameLine(TEXT, FILE, part, 'New name')).toBeNull();
  });
  it('and not for the parts beside them', () => {
    for (const part of [1, 3, 5]) expect(renameLine(TEXT, FILE, part, 'New name')).toHaveProperty('text');
  });
  it('for a text whose parts cannot be told apart, and one with no word', () => {
    expect(renameLine(`${HEADER}define "D": true\n/* never closed`, FILE, 1, 'New name')).toBeNull();
    expect(renameLine('', FILE, 0, 'New name')).toBeNull();
  });
});

// ---- Every name of every file ------------------------------------------------------------------------------

const src = join(__dirname, '../..');
const plans = readdirSync(src, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.ppl'))
  .sort()
  .map((file) => [file, readFileSync(join(src, file), 'utf8')] as const);
const NEW = 'Qz "new" 🌡';
const NEW_WRITTEN = '"Qz \\"new\\" 🌡"';

/** The plan with `by` for each `"name"`, found in the text without the tree: not in comments or quoted text, and not after a dot. */
const replaced = (text: string, name: string, by: string): string =>
  text.replace(/(\.\s*)?"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, (found) => (found === `"${name}"` ? by : found));
const nameable = (text: string): [number, string][] =>
  partsOf(text, FILE).parts!.flatMap(({ kind, name }, i) => (kind === null || kind === 'header' || kind === 'expansion' || name === null ? [] : [[i, name]]));
const codes = (text: string): string[] => compileText(text, FILE).diagnostics.map(({ code }) => code).sort();

describe('every name in every .ppl file', () => {
  it('is really collected', () => {
    // On 2027-01-02 there were 34 files with 354 names.
    expect(plans.length).toBeGreaterThanOrEqual(34);
    expect(plans.flatMap(([, text]) => nameable(text)).length).toBeGreaterThanOrEqual(350);
  });

  it.each(plans)('%s: changed everywhere, with the same codes of the compiler, and changed back', (_file, text) => {
    const codesBefore = codes(text);
    for (const [part, name] of nameable(text)) {
      // Each name is written in one way in these files, and no two things share one, so each place found is this line.
      const there = replaced(text, name, NEW_WRITTEN);
      expect(there).not.toBe(text);
      expect(renameLine(text, FILE, part, NEW)).toEqual({ text: there, gains: [], unsure: [] });
      expect(codes(there)).toEqual(codesBefore);
      expect(renameLine(there, FILE, part, name)).toEqual({ text, gains: [], unsure: [] });
    }
  });
});

it('a plan near the size limit, with the name on every line, is quick', () => {
  const line = (i: number): string => `define "E${i}": § or §\n`;
  let plan = `${HEADER}define §: true\n`;
  // The limit is 128 KB. The new name is as long as the old one.
  for (let i = 0; before(plan).length < 127_000; i += 1) plan += line(i);
  const start = performance.now();
  renames(plan, 1, { to: 'N' });
  // Reading such a plan takes most of this. Work that grows with the square of the plan takes far longer.
  expect(performance.now() - start).toBeLessThan(15_000);
});
