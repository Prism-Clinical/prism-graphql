import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as library from '../../index';
import type { LineText, TextRange } from '../../index';
import { lineTextsOf } from '../../text/line-text';
import { partsOf } from '../../text/parts';
import type { Position } from '../../text/span';

/**
 * B2.1: the text of a line (R-BLD-41, R-BLD-48). Expected values are worked out by hand from the card. `#`, `$`, `%`
 * and `½` are characters that no word of the language has, so each one outside a quote or a comment is a mistake.
 */

const FILE = 'x.ppl';
const HEAD = "ppl 2 library X version '1'";
const CODES = `codesystem "C": 'c'`;
const DEFINE = 'define "D": "S"';

const ranges = (text: string): readonly LineText[] => {
  const lines = lineTextsOf(text, FILE);
  expect(lines).not.toBeNull();
  return lines!;
};
const cut = (text: string, { from, to }: TextRange): string => text.slice(from, to);
/** For each part, the text of its line and then its strays. */
const shown = (text: string): string[][] => ranges(text).map((line) => [cut(text, line), ...line.strays.map((stray) => cut(text, stray))]);

/** Index in `text` of a place in a span, counted from the start of the text, without the product's help. */
function indexOf(text: string, { line, column }: Position): number {
  const mark = text.startsWith('\uFEFF') ? 1 : 0;
  const lines = text.slice(mark).split('\n');
  const before = lines.slice(0, line - 1).reduce((sum, each) => sum + each.length + 1, mark);
  return before + [...lines[line - 1]!].slice(0, column - 1).join('').length;
}

/** The same length as `text`. A quoted text becomes `q`, a comment `\0`, so that what is left stands outside both. */
const masked = (text: string): string =>
  text.replace(/'[^'\n]*'|"[^"\n]*"|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, (found) => (found.startsWith('/') ? '\0' : 'q').repeat(found.length));

/** What is true of every text whose quotes and comments are closed, whatever else is wrong in it. */
function check(text: string): readonly LineText[] {
  const { parts } = partsOf(text, FILE);
  const lines = ranges(text);
  const open = masked(text);
  expect(lines).toHaveLength(parts!.length);

  let end = 0;
  lines.forEach((line, i) => {
    const { start, end: last } = parts![i]!.span;
    expect(line.from).toBe(indexOf(text, start));
    [line, ...line.strays].forEach((range, j) => {
      // In the order of the text, and never over each other, also not between two parts.
      expect(range.from).toBeGreaterThanOrEqual(end);
      expect(range.to).toBeGreaterThan(range.from);
      expect(range.to).toBeLessThanOrEqual(text.length);
      // From a word or a stray character to another: no white space and no comment at either end.
      expect(open.slice(range.from, range.to)).toMatch(/^[^\s\0]([\s\S]*[^\s\0])?$/);
      if (j > 0) {
        // With only white space between, the two would be one.
        expect(open.slice(end, range.from).trim()).not.toBe('');
        expect(cut(open, range)).not.toContain('\0');
      }
      end = range.to;
    });
    // Where the text grew past the last word of the part, it took no comment.
    expect(open.slice(indexOf(text, last), line.to)).not.toContain('\0');
    expect(cut(open, line)).not.toMatch(/\bdefinitions\b/);
  });

  // Nothing of the author's is lost: only the section's own words and the comments are in no range.
  let left = '';
  let at = lines[0]?.from ?? 0;
  for (const range of lines.flatMap((line) => [line, ...line.strays])) {
    left += open.slice(at, range.from);
    at = range.to;
  }
  expect((left + open.slice(at)).replace(/[\s\0{}]|\bdefinitions\b/g, '')).toBe('');
  return lines;
}

const sourceDir = join(__dirname, '..', '..');
const planFiles = readdirSync(sourceDir, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.ppl'))
  .sort()
  .map((file) => [file, readFileSync(join(sourceDir, file), 'utf8')] as const);

it('is given by the library', () => {
  expect(library.lineTextsOf).toBe(lineTextsOf);
});

describe('every .ppl file in src', () => {
  it('has for each part its span, without strays', () => {
    let seen = 0;
    for (const [file, text] of planFiles) {
      const expected = partsOf(text, FILE).parts!.map(({ span }) => ({ from: indexOf(text, span.start), to: indexOf(text, span.end), strays: [] }));
      expect([file, lineTextsOf(text, FILE)]).toEqual([file, expected]);
      seen += expected.length;
    }
    // A little under the 34 files and 433 parts of 2027-01-02.
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(seen).toBeGreaterThanOrEqual(400);
  });

  it('has the same words with a byte-order mark and \\r\\n', () => {
    let seen = 0;
    for (const [, file] of planFiles) {
      const plain = file.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
      const expected = shown(plain).map((line) => line.map((words) => words.replace(/\n/g, '\r\n')));
      expect(shown(`\uFEFF${plain.replace(/\n/g, '\r\n')}`)).toEqual(expected);
      seen += expected.length;
    }
    expect(seen).toBeGreaterThanOrEqual(400);
  });
});

describe('a mistake after the last word', () => {
  it.each([
    ['with a space between', `${DEFINE} # // tail`, [`${DEFINE} #`]],
    ['with nothing between', `${DEFINE}#`, [`${DEFINE}#`]],
    ['several, one after the other', `${DEFINE} # $%`, [`${DEFINE} # $%`]],
    ['on a later line', `${DEFINE}\n\n\t#`, [`${DEFINE}\n\n\t#`]],
    ['behind a comment', `${DEFINE} /* c */ #`, [DEFINE, '#']],
    ['on the line after a comment', `${DEFINE} // c\n#`, [DEFINE, '#']],
    // The first is in the text. The text does not go on over the comment to the second.
    ['before and behind a comment', `${DEFINE} # /* c */ $`, [`${DEFINE} #`, '$']],
    ['behind two comments', `${DEFINE} # /* c */ $ % // d\n½`, [`${DEFINE} #`, '$ %', '½']],
    ['a comment between two words is in the text', 'define "D": /* c */ "S" #', ['define "D": /* c */ "S" #']],
  ])('%s', (_what, line, expected) => {
    // As the last part, and with a sound one behind it, which keeps its own text.
    expect(shown(`${HEAD}\n${line}\n`)).toEqual([[HEAD], expected]);
    expect(shown(`${HEAD}\n${line}\ndefine "E": "S"\n`)).toEqual([[HEAD], expected, ['define "E": "S"']]);
  });

  it('is in the text a hundred times', () => {
    const line = `${DEFINE}${' #'.repeat(100)}`;
    expect(shown(`${HEAD}\n${line}\ndefine "E": "S"\n`)).toEqual([[HEAD], [line], ['define "E": "S"']]);
  });

  it('is of the part before it, also on the line of the next part', () => {
    expect(shown(`${HEAD}\n${DEFINE} // c\n# define "E": "S"\n`)).toEqual([[HEAD], [DEFINE, '#'], ['define "E": "S"']]);
  });

  it('that is no character of its own changes nothing: a statement that ends too early', () => {
    for (const early of ['define "D":', 'define "D": "S" and', 'define']) {
      expect(shown(`${HEAD}\n${early}\ndefine "E": "S"\n`)).toEqual([[HEAD], [early], ['define "E": "S"']]);
      expect(shown(`${HEAD}\n${early} // c\n`)).toEqual([[HEAD], [early]]);
    }
  });

  it('a quote that is never closed ends with its line', () => {
    for (const end of ['\n', '\r\n']) {
      for (const line of ['define "D": "S', 'define "D": "S\\']) {
        expect(shown([HEAD, line, 'define "E": "S"', ''].join(end))).toEqual([[HEAD], [line], ['define "E": "S"']]);
      }
    }
  });
});

describe('the last definition', () => {
  it.each([
    ['a stray character', '} #', ['#']],
    ['strays on both sides of a comment', '} # /* c */ # %', ['#', '# %']],
    ['words', '} or "S"', ['or "S"']],
    ['words with a comment between', '} or /* c */ "S"', ['or', '"S"']],
    ['a word and a stray character', '} or "S" # $', ['or "S" # $']],
    ['a stray character between two words', '} or # "S"', ['or # "S"']],
    ['a stray character before a word', '}\n# or "S"', ['# or "S"']],
    ['a second brace', '} }', ['}']],
    ['a second and a third brace', '}}\n}', ['}\n}']],
    ['a comment and then a second brace', '} // c\n}', ['}']],
  ])('ends before the brace, with %s behind it', (_what, behind, strays) => {
    const text = `${HEAD}\ndefinitions {\n  ${CODES}\n${behind}\n`;
    expect(shown(text)).toEqual([[HEAD], [CODES, ...strays]]);
    expect(shown(`${text}${DEFINE}\n`)).toEqual([[HEAD], [CODES, ...strays], [DEFINE]]);
    // The brace of the section is where it was, between the text and the first stray.
    const [, line] = ranges(text);
    expect(text.slice(line!.to, line!.strays[0]!.from)).toMatch(/^\n\}/);
  });

  it('takes a stray character before the brace into its text, and not the one behind it', () => {
    expect(shown(`${HEAD} definitions { ${CODES} # } $ ${DEFINE}`)).toEqual([[HEAD], [`${CODES} #`, '$'], [DEFINE]]);
  });

  it('has no stray for the words of the section or for a comment behind it', () => {
    expect(shown(`${HEAD} definitions { ${CODES} /* a */ } /* b */ ${DEFINE}`)).toEqual([[HEAD], [CODES], [DEFINE]]);
  });

  it('a citation ends before a comment', () => {
    const citation = `citation "K" file 'k.txt' sha256 '${'a'.repeat(64)}' lines 1 to 2`;
    expect(shown(`${HEAD} definitions { ${citation} /* c */ # }`)).toEqual([[HEAD], [citation, '#']]);
  });

  it('only the last one gets what stands behind the brace', () => {
    const second = `valueset "V": 'v'`;
    expect(shown(`${HEAD}\ndefinitions {\n${CODES} # // c\n$\n${second}\n} %\n${DEFINE} /* d */ ½\n`)).toEqual([[HEAD], [`${CODES} #`, '$'], [second, '%'], [DEFINE, '½']]);
  });
});

describe('the header', () => {
  it.each([
    ['a stray character', `${HEAD} #`, [`${HEAD} #`]],
    ['a stray character on the next line', `${HEAD}\n#`, [`${HEAD}\n#`]],
    ['words behind an empty section', `${HEAD}\ndefinitions { }\nrationale 'r'`, [HEAD, "rationale 'r'"]],
    ['a stray character before an empty section, and words behind it', `${HEAD} # definitions { } rationale 'r' $`, [`${HEAD} #`, "rationale 'r' $"]],
    ['words behind `definitions` without a brace', `${HEAD}\ndefinitions\nrationale 'r'`, [HEAD, "rationale 'r'"]],
  ])('%s', (_what, text, expected) => {
    expect(shown(text)).toEqual([expected]);
    expect(shown(`${text}\n${DEFINE}\n`)).toEqual([expected, [DEFINE]]);
  });

  it('has as a stray what stands behind the opening brace, before the first definition', () => {
    expect(shown(`${HEAD}\ndefinitions {\n  #\n  ${CODES}\n}\n`)).toEqual([[HEAD, '#'], [CODES]]);
  });

  it('begins at its first word, behind a comment', () => {
    expect(shown(`// c\n${HEAD}\n`)).toEqual([[HEAD]]);
  });

  it('that is missing gives no line of its own', () => {
    expect(shown(`\n${DEFINE} #\ndefine "E": "S"\n`)).toEqual([[`${DEFINE} #`], ['define "E": "S"']]);
  });
});

describe('places in the source text', () => {
  const wide = `define "\u{1F375}é": "e\u0301\u{1F375}"`;

  it.each([['\n'], ['\r\n']])('slice gives exactly the words, with a byte-order mark and wide characters before and in the part (%j)', (end) => {
    const text = ['\uFEFF// \u{1F375}é', HEAD, `definitions { /* \u{1F375} */ codesystem "\u{1F375}": 'é' } /* \u{1F375} */ # /* é */ $`, `/* \u{1F375}é */ ${wide}`, '  and "é" \u{1F375} // \u{1F375}', '½', ''].join(end);
    expect(shown(text)).toEqual([
      [HEAD],
      [`codesystem "\u{1F375}": 'é'`, '#', '$'],
      // A wide character that is no word is taken whole.
      [`${wide}${end}  and "é" \u{1F375}`, '½'],
    ]);
    // By hand: the byte-order mark, `// `, two units and `é` are 7 units. The header follows the line break.
    expect(ranges(text)[0]!.from).toBe(7 + end.length);
  });

  it('a plan on one long line is right, and its places are counted in one pass', () => {
    const count = 4200;
    const defines = Array.from({ length: count }, (_, i) => `define "\u{1F375}${i}": "S" #`);
    const text = `${HEAD} ${defines.join(' ')}`;
    expect(text.length).toBeGreaterThan(90_000);
    expect(text.length).toBeLessThan(128 * 1024);
    const before = performance.now();
    partsOf(text, FILE);
    const between = performance.now();
    const lines = lineTextsOf(text, FILE)!;
    const taken = performance.now() - between;
    expect(lines.map((line) => cut(text, line))).toEqual([HEAD, ...defines]);
    // Measured against `partsOf` on the same text, so that a slow computer does not matter. Walking along the line
    // for each place takes about ten times as long.
    expect(taken).toBeLessThan(4 * (between - before) + 500);
  });
});

it('is null where partsOf gives null: an open comment, another version, a hidden character', () => {
  for (const text of [`${HEAD}\n${DEFINE} /* c\n`, `ppl 9 library X version '1'\n${DEFINE}\n`, `${HEAD}\ndefine "D\u202E": "S"\n`]) {
    expect(partsOf(text, FILE).parts).toBeNull();
    expect(lineTextsOf(text, FILE)).toBeNull();
  }
});

describe('what holds for every text', () => {
  const plan = `${HEAD}\ninclude S version '1' // i\ndefinitions {\n  codesystem "C": 'c' // c\n  expansion "V" covers "C" codes { 'x' from "C" }\n}\n/* d */\ndefine "D": "A" and not S."B"\nroot "R" when "D" {\n  step "T" when "A" { recommend "P" }\n  step "U" when "B" { recommend "P" }\n}\nonly one "O": "A", "B"\n`;

  it('holds for a plan damaged at every word', () => {
    expect(partsOf(plan, FILE).diagnostics).toEqual([]);
    const words = plan.match(/'[^']*'|"[^"]*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|\w+|\s+|[^\s\w]/g)!;
    let damaged = 0;
    let strays = 0;
    words.forEach((word, i) => {
      const [start, end] = [words.slice(0, i).join(''), words.slice(i + 1).join('')];
      // Before the first word there is no part that a stray character could belong to, so nothing is put there.
      if (i === 0) return;
      for (const text of [`${start}${end}`, `${start} # ${word}${end}`, `${start} ½ ${end}`, `${start} } ${word}${end}`, `${start} { ${word}${end}`, `${start} # and /* x */ $ ${end}`, `${start} and \u{1F375}`]) {
        damaged += 1;
        strays += check(text).flatMap((line) => line.strays).length;
      }
    });
    expect(damaged).toBeGreaterThan(600);
    expect(strays).toBeGreaterThan(80);
  });
});
