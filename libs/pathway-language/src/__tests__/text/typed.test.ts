import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as library from '../../index';
import { partsOf } from '../../text/parts';
import { checkSource, isInvisible, MAX_SOURCE_BYTES } from '../../text/source';
import type { CitationNode } from '../../text/tree';
import { withoutHidden, writeName, writeQuote, writeText } from '../../text/typed';

/**
 * B2.3: what an author types into a field, written as PPL (R-BLD-29). Expected values are worked out by hand from the
 * table of the card. Every hidden character stands here as an escape, so that a reader sees it.
 *
 * Left open, because the card can be read in two ways: whether U+000B, U+000C and U+0085 are line breaks. The tests
 * take both readings, and say so where they do.
 */

const FILE = 'x.ppl';
const NBSP = '\u00a0';
const ZWSP = '\u200b';
const BOM = '\ufeff';
const EMOJI = '\u{1F600}';

/** A plan in which one statement holds a name, a text and a quote, each given as PPL. */
const plan = ({ name = '"N"', text = "'t'", quote = "'q'" } = {}): string =>
  `ppl 2
library X version '1'
nonclinical
definitions {
  citation ${name}
    file 'a.md' sha256 '<64 hex characters>' lines 1 to 9
    quote line 4 ${quote}
    rationale ${text}
}
`;

/** Every mistake of a plan, also those of its parts. */
function mistakes(pplText: string): string[] {
  const { parts, diagnostics } = partsOf(pplText, FILE);
  return [...diagnostics, ...(parts ?? []).flatMap((part) => part.diagnostics)].map(({ code, message }) => `${code} ${message}`);
}

/** The values that PPL reads in `plan`, which must have no mistake. */
function valuesOf(pplText: string): { name: string; text: string; quotes: string[] } {
  expect(mistakes(pplText)).toEqual([]);
  const node = partsOf(pplText, FILE).parts!.find(({ kind }) => kind === 'citation')!.node as CitationNode;
  return { name: node.name.value, text: node.rationale!.value, quotes: node.quotes.map(({ text }) => text.value) };
}

const readText = (value: string): string => valuesOf(plan({ text: writeText(value) })).text;
const readName = (value: string): string => valuesOf(plan({ name: writeName(value) })).name;
const readQuote = (value: string): string => valuesOf(plan({ quote: writeQuote(value) })).quotes[0]!;

/** The mistakes of the source checks only: a hidden character, or half of a pair. */
const refused = (pplText: string): string[] => checkSource(pplText, FILE).map(({ code }) => code);

// ---- Every character that the source checks refuse --------------------------------------------

/** Each whole character that the checks' own definition refuses. Halves of pairs are apart: see below. */
const HIDDEN: string[] = [];
for (let point = 0; point <= 0x10ffff; point += 1) {
  if (point >= 0xd800 && point <= 0xdfff) continue;
  const character = String.fromCodePoint(point);
  if (isInvisible(character)) HIDDEN.push(character);
}
const LINE_BREAKS = ['\n', '\r', '\u2028', '\u2029'];
/** Unicode calls them line breaks, many programs do not. */
const PERHAPS_LINE_BREAKS = ['\u000b', '\u000c', '\u0085'];
const isSpace = (character: string): boolean => /\p{Zs}/u.test(character);
const sure = HIDDEN.filter((character) => !PERHAPS_LINE_BREAKS.includes(character));

/** The escape as `quote` writes it: short where the language has a short one, else each half as `\uXXXX`. */
const escapeOf = (character: string): string =>
  ({ '\n': '\\n', '\r': '\\r', '\t': '\\t', '\f': '\\f' })[character] ??
  character.split('').map((unit) => `\\u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`).join('');

const inText = (character: string): string => (LINE_BREAKS.includes(character) ? '\\n' : isSpace(character) ? ' ' : escapeOf(character));
const inName = (character: string): string => (LINE_BREAKS.includes(character) || character === '\t' || isSpace(character) ? ' ' : '');
/** Between words and in a block comment. A tab is allowed there. */
const elsewhere = (character: string): string =>
  LINE_BREAKS.includes(character) ? '\n' : character === '\t' ? '\t' : isSpace(character) ? ' ' : '';

/** The characters for which `write` does not give what is expected, each with both. */
const wrong = (characters: readonly string[], write: (character: string) => string, expected: (character: string) => string): unknown[] =>
  characters.filter((c) => write(c) !== expected(c)).map((c) => [c.codePointAt(0)!.toString(16), write(c), expected(c)]);

describe('every character that the source checks refuse', () => {
  it('is really collected', () => {
    // Unicode sets apart 4,096 characters from U+E0000 that are not shown, so there are always more than that.
    expect(HIDDEN.length).toBeGreaterThan(4_000);
    expect(HIDDEN).toEqual(expect.arrayContaining([...LINE_BREAKS, ...PERHAPS_LINE_BREAKS, '\t', NBSP, ZWSP, BOM, '\u202e', '\u2800', '\u{E0041}']));
    expect(HIDDEN.filter(isSpace).length).toBeGreaterThanOrEqual(15);
  });

  it('is written as the table says, by each function', () => {
    expect(wrong(sure, (c) => writeText(`a${c}b`), (c) => `'a${inText(c)}b'`)).toEqual([]);
    expect(wrong(sure, (c) => writeName(`a${c}b`), (c) => `"a${inName(c)}b"`)).toEqual([]);
    expect(wrong(HIDDEN, (c) => writeQuote(`a${c}b`), (c) => `'a${escapeOf(c)}b'`)).toEqual([]);
  });

  it('is taken out of PPL text as the table says, wherever it stands', () => {
    // A bare line feed ends the line, so it is not in a text at all.
    const bare = sure.filter((c) => c !== '\n');
    const inQuote = HIDDEN.filter((c) => c !== '\n');
    expect(wrong(bare, (c) => withoutHidden(`rationale 'a${c}b'`), (c) => `rationale 'a${inText(c)}b'`)).toEqual([]);
    expect(wrong(bare, (c) => withoutHidden(`define "a${c}b": true`), (c) => `define "a${inName(c)}b": true`)).toEqual([]);
    expect(wrong(bare, (c) => withoutHidden(`define \`a${c}b\`: true`), (c) => `define \`a${inName(c)}b\`: true`)).toEqual([]);
    expect(wrong(inQuote, (c) => withoutHidden(`quote line 4 'a${c}b'`), (c) => `quote line 4 'a${escapeOf(c)}b'`)).toEqual([]);
    expect(wrong(sure, (c) => withoutHidden(`true${c}and`), (c) => `true${elsewhere(c)}and`)).toEqual([]);
    expect(wrong(sure, (c) => withoutHidden(`/* a${c}b */`), (c) => `/* a${elsewhere(c)}b */`)).toEqual([]);
    // A comment of one line stays on its line.
    expect(wrong(bare, (c) => withoutHidden(`// a${c}b`), (c) => `// a${elsewhere(c).replace('\n', ' ')}b`)).toEqual([]);
  });

  // All of them in one value, so that PPL reads each. A letter between them keeps CR and LF apart.
  const valueOf = (characters: readonly string[]): string => `${characters.map((c) => `a${c}`).join('')}z`;
  const textValue = (characters: readonly string[]): string => `${characters.map((c) => `a${LINE_BREAKS.includes(c) ? '\n' : isSpace(c) ? ' ' : c}`).join('')}z`;
  const nameValue = (characters: readonly string[]): string => `${characters.map((c) => `a${inName(c)}`).join('')}z`;

  it('is read by PPL without a mistake once it is written', () => {
    const given = valueOf(sure);
    expect(valuesOf(plan({ text: writeText(given), name: writeName(given), quote: writeQuote(given) }))).toEqual({
      text: textValue(sure),
      name: nameValue(sure),
      quotes: [given],
    });
  });

  it('is read by PPL without a mistake once the PPL text is cleaned', () => {
    const bare = sure.filter((c) => c !== '\n');
    const given = valueOf(bare);
    const typed = plan({ text: `'${given}'`, name: `"${given}"`, quote: `'${given}'` });
    expect(refused(typed)).toContain('HIDDEN_CHARACTER');
    expect(valuesOf(withoutHidden(typed))).toEqual({ text: textValue(bare), name: nameValue(bare), quotes: [given] });
  });

  // Line break or not, each of the three must be sound, and a quote must hold it as it is.
  it.each(PERHAPS_LINE_BREAKS.map((c) => [escapeOf(c), c]))('%s is sound in either reading', (_shown, c) => {
    const given = `a${c}b`;
    expect([`a\nb`, given]).toContain(readText(given));
    expect(['a b', 'ab']).toContain(readName(given));
    expect(readQuote(given)).toBe(given);
    const read = valuesOf(withoutHidden(plan({ text: `'${given}'`, name: `"${given}"`, quote: `'${given}'` })));
    expect([`a\nb`, given]).toContain(read.text);
    expect(['a b', 'ab']).toContain(read.name);
    expect(read.quotes).toEqual([given]);
    expect(['true\nand', 'trueand']).toContain(withoutHidden(`true${c}and`));
  });
});

// ---- The fields of a form ---------------------------------------------------------------------

describe('a value with everything in it', () => {
  const GIVEN = `it's \\ a\nb\tc${NBSP}d${ZWSP}e${EMOJI}`;

  it('as a text: an ordinary space for the no-break one, and all the rest as given', () => {
    expect(writeText(GIVEN)).toBe(`'it\\'s \\\\ a\\nb\\tc d\\u200be${EMOJI}'`);
    expect(readText(GIVEN)).toBe(`it's \\ a\nb\tc d${ZWSP}e${EMOJI}`);
  });
  it('as a name: nothing hidden is left', () => {
    expect(writeName(GIVEN)).toBe(`"it's \\\\ a b c de${EMOJI}"`);
    expect(readName(GIVEN)).toBe(`it's \\ a b c de${EMOJI}`);
  });
  it('as a quote: equal to the character', () => {
    expect(writeQuote(GIVEN)).toBe(`'it\\'s \\\\ a\\nb\\tc\\u00a0d\\u200be${EMOJI}'`);
    expect(readQuote(GIVEN)).toBe(GIVEN);
  });
});

describe('line breaks', () => {
  // CRLF is one line break. In a quote each of its characters stays.
  it.each([
    ['CRLF is one', 'a\r\nb', "'a\\nb'", '"a b"', "'a\\r\\nb'"],
    ['two CRLF are two', 'a\r\n\r\nb', "'a\\n\\nb'", '"a  b"', "'a\\r\\n\\r\\nb'"],
    ['LF and then CR are two', 'a\n\rb', "'a\\n\\nb'", '"a  b"', "'a\\n\\rb'"],
    ['CR and then CRLF are two', 'a\r\r\nb', "'a\\n\\nb'", '"a  b"', "'a\\r\\r\\nb'"],
    ['U+2028 and U+2029', 'a\u2028b\u2029c', "'a\\nb\\nc'", '"a b c"', "'a\\u2028b\\u2029c'"],
  ])('%s', (_what, given, text, name, quoted) => {
    expect([writeText(given), writeName(given), writeQuote(given)]).toEqual([text, name, quoted]);
  });
});

describe('marks and escapes', () => {
  it.each([
    // The other kind of quote mark needs no escape.
    ['both quote marks', `'a' "b"`, `'\\'a\\' "b"'`, `"'a' \\"b\\""`],
    ['a backslash at the end', 'a\\', "'a\\\\'", '"a\\\\"'],
    // What an author types is never read as an escape: a backslash is a backslash.
    ['what looks like an escape', '\\n \\u200b \\\' \\x', "'\\\\n \\\\u200b \\\\\\' \\\\x'", '"\\\\n \\\\u200b \\\\\' \\\\x"'],
    ['comment marks', '// a /* b', "'// a /* b'", '"// a /* b"'],
    ['a backtick and a slash', '`a`/b', "'`a`/b'", '"`a`/b"'],
    ['names that every object has', '__proto__ constructor', "'__proto__ constructor'", '"__proto__ constructor"'],
  ])('%s', (_what, given, text, name) => {
    expect([writeText(given), writeQuote(given), writeName(given)]).toEqual([text, text, name]);
    expect([readText(given), readQuote(given), readName(given)]).toEqual([given, given, given]);
  });

  it('a backslash before a hidden character stays a backslash', () => {
    expect(readText(`a\\${ZWSP}b`)).toBe(`a\\${ZWSP}b`);
    expect(readQuote(`a\\${ZWSP}b`)).toBe(`a\\${ZWSP}b`);
    expect(readName(`a\\${ZWSP}`)).toBe('a\\');
  });
  it('letters of other languages and joined emoji read back', () => {
    // A family of emoji is joined with U+200D, and U+FE0F asks for the coloured heart. Both are hidden.
    const given = '\u5b55\u5a66 \u00e9 e\u0301 \u{1F469}\u200d\u{1F467} \u2764\ufe0f';
    expect(readText(given)).toBe(given);
    expect(readQuote(given)).toBe(given);
    expect(readName(given)).toBe('\u5b55\u5a66 \u00e9 e\u0301 \u{1F469}\u{1F467} \u2764');
  });
});

describe('the ends of a value', () => {
  it('a name loses the spaces at both ends, and keeps those within', () => {
    expect(writeName('  At  term ')).toBe('"At  term"');
    // What becomes a space goes too, also when a hidden character stood outside it.
    expect(writeName(`\n\t${NBSP}At term\u3000\r\n`)).toBe('"At term"');
    expect(writeName(`${ZWSP} ${BOM}At term${ZWSP} ${ZWSP}`)).toBe('"At term"');
  });
  it('a text and a quote keep theirs', () => {
    expect(writeText(' a ')).toBe("' a '");
    expect(writeQuote(` a${NBSP}`)).toBe("' a\\u00a0'");
    expect(writeText(`${BOM}a`)).toBe("'\\ufeffa'");
  });
  it('an empty field stays empty, and PPL says so', () => {
    expect([writeText(''), writeName(''), writeQuote('')]).toEqual(["''", '""', "''"]);
    expect(mistakes(plan({ text: writeText('') })).join()).toMatch(/This text is empty/);
    expect(mistakes(plan({ name: writeName('') })).join()).toMatch(/This name is empty/);
  });
  it.each([['spaces', '   '], ['a line break', '\n'], ['hidden characters', `${ZWSP}${BOM}`], ['both', `${ZWSP} ${NBSP}\t`]])('a name of only %s becomes empty', (_what, given) => {
    expect(writeName(given)).toBe('""');
  });
});

describe('half of a character pair', () => {
  const [HIGH, LOW] = ['\ud83d', '\ude00'];

  it.each([['the first half', HIGH], ['the second half', LOW], ['both, the wrong way round', LOW + HIGH], ['the first half twice', HIGH + HIGH]])('%s', (_what, half) => {
    const replaced = '\ufffd'.repeat(half.length);
    expect(readText(`a${half}b`)).toBe(`a${replaced}b`);
    expect(readName(`a${half}b`)).toBe(`a${replaced}b`);
    // No document can hold it, so PPL refuses the quote and shows the author which one it is.
    expect(writeQuote(`a${half}b`)).toBe(`'a${half.split('').map(escapeOf).join('')}b'`);
    expect(mistakes(plan({ quote: writeQuote(`a${half}b`) })).join()).toMatch(/half of a character pair/);
  });
  it('two halves do not become a pair when what stood between them is taken out', () => {
    expect(writeName(`${HIGH}${ZWSP}${LOW}`)).toBe('"\ufffd\ufffd"');
  });
  it('in PPL text it goes the same way, and no half is left anywhere', () => {
    const given = `a${HIGH}b`;
    expect(withoutHidden(plan({ name: `"${given}"`, text: `'${given}'`, quote: `'${given}'` }))).toBe(plan({ name: '"a\ufffdb"', text: "'a\ufffdb'", quote: "'a\\ud83db'" }));
    // The card does not say what stands in its place outside a text, name or quote.
    for (const text of [`true ${LOW} and`, `// a${HIGH}b`, `/* a${HIGH} */`]) expect(refused(withoutHidden(text))).toEqual([]);
  });
});

// ---- PPL text that was pasted -----------------------------------------------------------------

describe('withoutHidden', () => {
  it('cleans a header, a name, a text, a quote, a comment and the space between words', () => {
    const QUOTE = `Eat${NBSP}small${ZWSP}er\u2028meals\t`;
    const given = `${BOM}ppl 2
library${NBSP}X${ZWSP} version '1' // the${NBSP}head${ZWSP}er
nonclinical
definitions {
  cita${ZWSP}tion "At${NBSP}te${ZWSP}rm\t1"
\t file 'a.md' sha256 '<64 hex characters>'\u3000lines 1 to 9
    quote line 4 '${QUOTE}'
    /* a${NBSP}note${ZWSP} */
    rationale 'So\tthat${NBSP}it${ZWSP} is\u2029clear'
}
`;
    const cleaned = withoutHidden(given);
    // The mark at the start stays, and so does the tab between words.
    expect(cleaned).toBe(`${BOM}ppl 2
library X version '1' // the header
nonclinical
definitions {
  citation "At term 1"
\t file 'a.md' sha256 '<64 hex characters>' lines 1 to 9
    quote line 4 'Eat\\u00a0small\\u200ber\\u2028meals\\t'
    /* a note */
    rationale 'So\\tthat it\\u200b is\\nclear'
}
`);
    expect(valuesOf(cleaned)).toEqual({ name: 'At term 1', text: `So\tthat it${ZWSP} is\nclear`, quotes: [QUOTE] });
    expect(withoutHidden(cleaned)).toBe(cleaned);
  });

  it('makes a word whole', () => {
    expect(withoutHidden(`recom${ZWSP}mendation "Pour"`)).toBe('recommendation "Pour"');
    expect(withoutHidden(`${ZWSP}re\u00adcom\u2060mendation${BOM} "Pour"`)).toBe('recommendation "Pour"');
  });

  it('keeps a byte-order mark only at the start', () => {
    expect(withoutHidden(`${BOM}ppl ${BOM}2`)).toBe(`${BOM}ppl 2`);
    expect(withoutHidden(`${BOM}${BOM}ppl 2`)).toBe(`${BOM}ppl 2`);
  });

  it('keeps CRLF and tabs between words, and makes other line breaks plain', () => {
    expect(withoutHidden('ppl 2\r\n\tnonclinical\t/* a\r\n\tb */ // c\td\r\n')).toBe('ppl 2\r\n\tnonclinical\t/* a\r\n\tb */ // c\td\r\n');
    // The first CR stands alone, the second begins a CRLF.
    expect(withoutHidden('a\rb\r\r\nc\u2028d')).toBe('a\nb\n\r\nc\nd');
  });

  describe('a quote', () => {
    // Each of these is PPL once it is clean, and its text is what a source document says.
    it.each([
      ['with unusual spaces between its words', `quote${NBSP}line${NBSP}4${NBSP}`, 'quote line 4 '],
      ['with a hidden character in its words', `quo${ZWSP}te li${ZWSP}ne 4${ZWSP} ${ZWSP}`, 'quote line 4 '],
      ['with its text on the next line', 'quote line 4\n      ', 'quote line 4\n      '],
      ['with CRLF between its words', 'quote\r\nline\r\n4\r\n', 'quote\r\nline\r\n4\r\n'],
      ['with no space before its text', 'quote line 4', 'quote line 4'],
      ['with comments between its words', "quote /* it's */ line // \"b\n 4 /* c */ ", "quote /* it's */ line // \"b\n 4 /* c */ "],
    ])('is known %s', (_what, before, after) => {
      const host = plan().split("quote line 4 'q'");
      const cleaned = withoutHidden(host.join(`${before}'a${NBSP}b${ZWSP}'`));
      expect(cleaned).toBe(host.join(`${after}'a\\u00a0b\\u200b'`));
      expect(valuesOf(cleaned).quotes).toEqual([`a${NBSP}b${ZWSP}`]);
    });

    it('is only the text right after it, each time', () => {
      const say = `'a${NBSP}b'`;
      expect(withoutHidden(`quote line 4 ${say} quote line 5 ${say} rationale ${say}`)).toBe(
        "quote line 4 'a\\u00a0b' quote line 5 'a\\u00a0b' rationale 'a b'",
      );
    });

    it.each([
      // `covers` has a text after a number too, and it is the author's own.
      ['after other words with a number', `not a rule lines 4 to 5 `],
      ['after the same words in a comment', 'rationale /* quote line 4 */ '],
      ['after the same words in a comment of one line', 'rationale // quote line 4\n'],
      ['after the same words in a name', 'define "quote line 4": "X" in '],
      ['after the same words in a text', "covers 'quote line 4' lines 1 to 2 not a rule lines 1 to 2 "],
    ])('is not a text %s', (_what, before) => {
      expect(withoutHidden(`${before}'a${NBSP}b'`)).toBe(`${before}'a b'`);
    });
  });

  it('knows where a text, a name and a comment begin and end', () => {
    // What becomes of a tab tells what its place was taken for: a space in a name, `\t` in a text, a tab elsewhere.
    for (const [given, wanted] of [
      // Quote marks in a comment open nothing.
      [`// don't\n"a\tb"`, `// don't\n"a b"`],
      [`/* don't "x */ 'a\tb'`, `/* don't "x */ 'a\\tb'`],
      [`// a /* b\n'a\tb'`, `// a /* b\n'a\\tb'`],
      [`/* a // b */ 'a\tb'`, `/* a // b */ 'a\\tb'`],
      [`/*/ 'a\tb' */ 'a\tb'`, `/*/ 'a\tb' */ 'a\\tb'`],
      // Comment marks in a text or a name open nothing.
      [`'http://a.example\tb'`, `'http://a.example\\tb'`],
      [`'/*' "a\tb"`, `'/*' "a b"`],
      [`"//" 'a\tb'`, `"//" 'a\\tb'`],
      // One kind of mark within another.
      [`"it's" 'a\tb'`, `"it's" 'a\\tb'`],
      [`'say "x' "a\tb"`, `'say "x' "a b"`],
      ["`it's \"x\" a\tb` 'a\tb'", "`it's \"x\" a b` 'a\\tb'"],
      // An escaped mark closes nothing, and a mark after an escaped backslash closes.
      [`'it\\'s a\tb'`, `'it\\'s a\\tb'`],
      [`"a \\"b\\" c\td" x\ty`, `"a \\"b\\" c d" x\ty`],
      [`'a\\\\' "a\tb"`, `'a\\\\' "a b"`],
    ] as const) {
      expect(withoutHidden(given)).toBe(wanted);
    }
  });

  it('leaves the escapes that stand in the text as they are', () => {
    const given = `rationale '\\u200b \\u00A0 \\t \\/ \\u2028${ZWSP}'`;
    expect(withoutHidden(given)).toBe("rationale '\\u200b \\u00A0 \\t \\/ \\u2028\\u200b'");
  });

  it.each(["'", '"', '`'])('a mark %s that is never closed ends with its line', (mark) => {
    for (const end of ['\n', '\r\n']) {
      // The second has a backslash before the line break, which does not carry the text over to the next line.
      for (const open of [`rationale ${mark}never closed`, `rationale ${mark}never closed\\`]) {
        const next = (text: string, name: string): string => `${end}\tdefine ${name}: true${end}rationale ${text}`;
        // The name begins with an escaped mark, so a backslash carried over from the line before would show.
        expect(withoutHidden(open + next(`'a${NBSP}b${ZWSP}'`, `"\\"a\tb${ZWSP}"`))).toBe(open + next("'a b\\u200b'", '"\\"a b"'));
      }
    }
  });
  it('a text that ends too early throws nothing and has nothing hidden left', () => {
    const ends = ['', "'", '"', '`', '/', '/*', '/* *', '//', "'\\", '"\\', 'quote', 'quote line', 'quote line 4', "quote line 4 '", "quote line 4 '\\", '}'];
    for (const end of ends) {
      expect(refused(withoutHidden(`${end}a${ZWSP}${NBSP}\u2028b`))).toEqual([]);
      expect(withoutHidden(end)).toBe(end);
      // The same as a whole plan that stops there.
      expect(refused(withoutHidden(`${plan()}${end}${ZWSP}`))).toEqual([]);
    }
  });
});

// ---- Comments -------------------------------------------------------------------------------

describe('withoutHidden and comments', () => {
  it('a line break of its own kind in a comment of one line makes no rule of the plan', () => {
    for (const lineBreak of ['\u2028', '\u2029', '\r']) {
      const given = `ppl 2\nlibrary X version '1'\nnonclinical\ndefine "A": true // not agreed yet:${lineBreak}define "Secret": true\n`;
      const cleaned = withoutHidden(given);
      expect(cleaned).toBe(given.replace(lineBreak, ' '));
      const { parts, comments } = partsOf(cleaned, FILE);
      expect(mistakes(cleaned)).toEqual([]);
      expect(parts!.map(({ name }) => name)).toEqual(['X', 'A']);
      expect(comments).toHaveLength(1);
    }
  });

  it.each([
    ['no comment of one line begins', `a /${ZWSP}/ b`, 'a / / b'],
    ['no block comment begins', `a /${ZWSP}* b`, 'a / * b'],
    ['the block comment does not end', `/* a *${ZWSP}/ b */ c`, '/* a * / b */ c'],
    ['also with several characters between', `a /${ZWSP}${BOM}\u202e/ b`, 'a / / b'],
    ['a block comment right after a slash stays one', `a /${ZWSP}/* b */ c`, 'a / /* b */ c'],
    // One that is right already gets no space.
    ['comments with the character elsewhere', `/${ZWSP} /${ZWSP}a //${ZWSP}b`, '/ /a //b'],
    ['a comment that ends with it', `/*${ZWSP}a${ZWSP}*/${ZWSP}b`, '/*a*/b'],
  ])('%s', (_what, given, wanted) => {
    expect(withoutHidden(given)).toBe(wanted);
  });

  /** The comments of a text, and all that stands outside them, read character by character. Only CRLF and a line feed end a line. */
  function split(text: string): { comments: string[]; outside: string } {
    const comments: string[] = [];
    let outside = '';
    let at = 0;
    while (at < text.length) {
      const two = text.slice(at, at + 2);
      const from = at;
      if (two === '//') {
        while (at < text.length && text[at] !== '\n') at += 1;
        comments.push(text.slice(from, at).replace(/\r$/, ''));
      } else if (two === '/*') {
        const end = text.indexOf('*/', at + 2);
        at = end < 0 ? text.length : end + 2;
        comments.push(text.slice(from, at));
      } else if (`'"\``.includes(text[at]!)) {
        const mark = text[at];
        at += 1;
        while (at < text.length && text[at] !== mark && text[at] !== '\n') at += text[at] === '\\' && text[at + 1] !== '\n' ? 2 : 1;
        if (text[at] === mark) at += 1;
        outside += text.slice(from, at);
      } else {
        outside += text[at];
        at += 1;
      }
    }
    return { comments, outside };
  }
  const halves = ['\ud83d', '\ude00'];
  /** The words, without the characters that are taken out. The marks of comments count as spaces. */
  const words = (text: string): string =>
    Array.from(text, (c) => ('/*\n'.includes(c) || LINE_BREAKS.includes(c) || c === '\t' || isSpace(c) ? ' ' : isInvisible(c) ? '' : c)).join('').split(/ +/).join(' ').trim();
  /** For a character that the card leaves open, only the letters count, not whether a space stands in its place. */
  const letters = (text: string): string => words(text.replace(/[\ud800-\udfff\ufffd]/g, '')).replace(/ /g, '');

  /** What is wrong with the cleaned text, or null. */
  function fault(given: string, read: (text: string) => string): unknown {
    const cleaned = withoutHidden(given);
    const [before, after] = [split(given), split(cleaned)];
    const same = JSON.stringify([before.comments.map(read), read(before.outside)]) === JSON.stringify([after.comments.map(read), read(after.outside)]);
    return same && refused(cleaned).length === 0 ? null : { given, cleaned };
  }
  /** Each place of a text that is in no text or name. Nothing is put between CR and LF, which are one line break. */
  function places(text: string): number[] {
    const marked = text.replace(/\/\/[^\n]*|\/\*[\s\S]*?(\*\/|$)|'[^'\n]*'|"[^"\n]*"/g, (piece) => (piece.startsWith('/') ? piece : piece[0] + '\0'.repeat(piece.length - 1)));
    return [...Array(text.length + 1).keys()].filter((i) => marked[i] !== '\0' && !(text[i - 1] === '\r' && text[i] === '\n'));
  }
  const putAt = (text: string, i: number, what: string): string => text.slice(0, i) + what + text.slice(i);

  const COMMENTED = `// top: don't "stop
ppl 2
library X version '1' // define "No": true
nonclinical
/* define "Never": true
 * it's // within **/
define "A": true // not yet: /* define "B": false
/**/ define "C": /* x */ "A" /* // y */ and /***/ "A"
// 'z' */ define "D": true
/// three / * and * / apart
define "E": 'http://a.example' // last`;
  const texts = [COMMENTED, COMMENTED.replace(/\n/g, '\r\n'), "a / b /* c */ d // e\r\nf /*/ g */ h */ i", '/* never * / closed', '//', '/**/', "x//y\n/*z*///w /* v\nu"];

  it('the texts hold what they should', () => {
    // Counted by hand, line by line: 1, 1, the block of two lines, 1 after "A", 4 in the line of "C", and 1 in each of the last three.
    expect(split(COMMENTED).comments).toHaveLength(11);
    expect(split(COMMENTED).comments.join()).not.toContain('a.example');
    expect(partsOf(COMMENTED, FILE).comments).toHaveLength(11);
  });

  it('every character, at every place of a small text: the same comments, and the same words outside them', () => {
    const small = 'a /* b */ c // d\ne';
    const faults: unknown[] = [];
    let tried = 0;
    for (const c of [...HIDDEN.filter((each) => each !== '\n'), ...halves]) {
      for (const i of places(small)) {
        tried += 1;
        const found = fault(putAt(small, i, c), sure.includes(c) ? words : letters);
        if (found !== null) faults.push(found);
      }
    }
    expect(tried).toBeGreaterThan(80_000);
    expect(faults.slice(0, 5)).toEqual([]);
  });

  it('one of each kind, and two together, at every place of every text', () => {
    const kinds = ['\r', '\u2028', '\u2029', '\t', NBSP, '\u3000', ZWSP, BOM, '\u202e', '\u0000', '\u2800', '\u{E0041}'];
    const open = [...PERHAPS_LINE_BREAKS, ...halves];
    const pairs = [ZWSP + ZWSP, ZWSP + NBSP, NBSP + ZWSP, `\u2028${ZWSP}`, `${ZWSP}\u2028`, '\r\u2028', '\u2028\r', `${ZWSP}\t`];
    const faults: unknown[] = [];
    let tried = 0;
    for (const text of texts) {
      for (const i of places(text)) {
        for (const what of [...kinds, ...pairs, ...open]) {
          // A mark at the very start stays.
          if (i === 0 && what === BOM) continue;
          tried += 1;
          const found = fault(putAt(text, i, what), open.includes(what) ? letters : words);
          if (found !== null) faults.push(found);
        }
      }
    }
    expect(tried).toBeGreaterThan(15_000);
    expect(faults.slice(0, 5)).toEqual([]);
  });

  it('PPL finds the same parts and as many comments, wherever in a comment the character stood', () => {
    const shape = (text: string): unknown => {
      const { parts, comments, diagnostics } = partsOf(text, FILE);
      return [parts?.map(({ kind, name }) => [kind, name]), comments.map(({ part, where }) => [part, where]), diagnostics.map(({ message }) => message)];
    };
    const wanted = shape(COMMENTED);
    const count = split(COMMENTED).comments.length;
    const faults: unknown[] = [];
    let tried = 0;
    for (const i of places(COMMENTED)) {
      for (const c of ['\u2028', '\r', NBSP, ZWSP]) {
        const given = putAt(COMMENTED, i, c);
        // Only where the character left every comment and every word outside them whole.
        const now = split(given);
        if (now.comments.length !== count || now.outside !== split(COMMENTED).outside) continue;
        tried += 1;
        if (JSON.stringify(shape(withoutHidden(given))) !== JSON.stringify(wanted)) faults.push(given);
      }
    }
    expect(tried).toBeGreaterThan(500);
    expect(faults.slice(0, 3)).toEqual([]);
  });
});

// ---- Every program --------------------------------------------------------------------------

const src = join(__dirname, '..', '..');
const programs = readdirSync(src, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.ppl'))
  .sort()
  .map((file) => [file, readFileSync(join(src, file), 'utf8')] as const);

describe('every program', () => {
  it('is really collected', () => {
    // 34 on 2027-01-02.
    expect(programs.length).toBeGreaterThanOrEqual(30);
  });

  it.each(programs)('%s: nothing changes', (_file, text) => {
    for (const sound of [text, BOM + text, text.replace(/\r?\n/g, '\r\n')]) expect(withoutHidden(sound)).toBe(sound);
  });

  it.each(programs)('%s: comes back whole after hidden characters are put into its words, names and comments', (_file, text) => {
    let put = 0;
    // A text in single quotes is stepped over: a hidden character stays in it, as its escape.
    const hidden = text.replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\\n])*`|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|[^'"`/]+/g, (piece) =>
      piece.startsWith("'") ? piece : piece.replace(/(?<=[A-Za-z])(?=[A-Za-z])/g, () => ((put += 1), ZWSP)),
    );
    expect(put).toBeGreaterThan(50);
    expect(withoutHidden(hidden)).toBe(text);
  });

  it('spaces at the ends of a name that is sound stay', () => {
    // Only a form takes them out. Here they are the author's text, and every use of the name has them too.
    const given = plan({ name: '" N "' });
    expect(mistakes(given)).toEqual([]);
    expect(withoutHidden(given)).toBe(given);
  });
});

describe('a text near the size limit', () => {
  const fill = (piece: string): string => piece.repeat(Math.floor(MAX_SOURCE_BYTES / piece.length));
  const fast = (run: () => unknown): void => {
    const start = performance.now();
    run();
    // It takes a few hundredths of a second. What grows with the square of the length takes much longer than this.
    expect(performance.now() - start).toBeLessThan(2_000);
  };

  it.each([
    ['quotes', `quote line 4 'a${NBSP}b${ZWSP}'\n`],
    ['hidden characters', ZWSP],
    ['quote marks that are never closed', "'"],
    ['quote marks that are never closed, one on a line', "'a\n"],
    ['comments that are never closed', '/*a'],
    ['slashes', '/ '],
    ['slashes with hidden characters between', `/${ZWSP}`],
    ['stars and slashes with hidden characters between', `*${ZWSP}/`],
    ['backslashes', '\\'],
    ['spaces', ' '],
    ['the word quote', 'quote '],
    ['quotes without a text', 'quote line 4 '],
    ['line breaks', '\r'],
  ])('%s', (_what, piece) => {
    const long = fill(piece);
    for (const before of ['', '/', "'", '"', '/*', '//', 'quote ', "quote line 4 '"]) fast(() => withoutHidden(before + long));
    fast(() => [writeText(long), writeName(long), writeQuote(long)]);
  });
  it('spaces within a name', () => {
    fast(() => writeName(`a${fill(' ')}b`));
  });
});

it('the library gives all four', () => {
  expect(library).toMatchObject({ writeText, writeName, writeQuote, withoutHidden });
});
