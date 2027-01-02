import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as library from '../../index';
import { applyEdits, changeLine, removeStray } from '../../text/change';
import type { Refusal } from '../../text/change';
import { lineTextsOf } from '../../text/line-text';
import { partsOf } from '../../text/parts';
import type { Position } from '../../text/span';

/**
 * B2.2: the text of one line is replaced, and nothing else (R-BLD-21, R-BLD-24, R-BLD-48). Every expected text is put
 * together here from the old one, at places that the test finds itself. `#`, `$`, `%` and `½` are characters that no
 * word of the language has.
 */

const FILE = 'x.ppl';
const HEAD = "ppl 2 library X version '1'";
const CODES = `codesystem "C": 'c'`;
const DEFINE = 'define "D": "S"';
const B = 'define "B": "S"';
const E = 'define "E": "S"';
const lines = (...all: string[]): string => [...all, ''].join('\n');

/** The place of words that stand in the text exactly once. */
function placeOf(text: string, words: string): number {
  expect(text.split(words)).toHaveLength(2);
  return text.indexOf(words);
}
/** The text with one piece cut out at a place, and another put there. */
const spliced = (text: string, from: number, length: number, put: string): string => text.slice(0, from) + put + text.slice(from + length);

/** `old` is the text of the part. `written` is what stands there afterwards, when that is not what was typed. */
function expectChanged(text: string, part: number, old: string, typed: string, count = 1, written = typed): void {
  const expected = spliced(text, placeOf(text, old), old.length, written);
  expect(changeLine(text, FILE, part, typed)).toEqual({ text: expected, count });
}

function refusalOf(result: object | null): Refusal {
  expect(Object.keys(result!)).toEqual(['refused']);
  return (result as { refused: Refusal }).refused;
}
const refused = (text: string, part: number, typed: string): Refusal => refusalOf(changeLine(text, FILE, part, typed));
/** What a refusal names beside the part itself. The card does not say whether the part is named too. */
function reached(refusal: Refusal, part: number): { parts: number[]; comments: readonly number[]; messages: string[] } {
  expect(refusal.reason).toBe('reaches others');
  return { parts: refusal.parts.filter((each) => each !== part), comments: refusal.comments, messages: refusal.diagnostics.map(({ message }) => message) };
}

/** Index in `text` of a place in a span, counted from the start of the text, without the product's help. */
function indexOf(text: string, { line, column }: Position): number {
  const mark = text.startsWith('\uFEFF') ? 1 : 0;
  const all = text.slice(mark).split('\n');
  const before = all.slice(0, line - 1).reduce((sum, each) => sum + each.length + 1, mark);
  return before + [...all[line - 1]!].slice(0, column - 1).join('').length;
}

const sourceDir = join(__dirname, '..', '..');
const planFiles = readdirSync(sourceDir, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.ppl'))
  .sort()
  .map((file) => [file, readFileSync(join(sourceDir, file), 'utf8')] as const);

it('is given by the library, without the function for the other cards', () => {
  expect(library.changeLine).toBe(changeLine);
  expect(library.removeStray).toBe(removeStray);
  expect(library).not.toHaveProperty('applyEdits');
});

describe('a line with a comment behind it', () => {
  // Parts: 0 the header, 1 B, 2 D, 3 E. Comment 0 is `// tail`.
  const text = lines(HEAD, B, `${DEFINE} // tail`, E);

  it.each([
    ['a statement that ends too early', 'define "D": not'],
    ['a stray character', `${DEFINE} #`],
    ['a brace too many', `${DEFINE} }`],
    ['another kind of statement', `finding "D": "S" label 'x'`],
    ['another name', 'define "Other": "S"'],
    ['the name of another line', B],
    ['comments on both sides', `/* a */ ${DEFINE} /* b */`],
    ['a line comment before it', `// a\n${DEFINE}`],
    ['several lines', 'define "D":\n  "S"\n\n  and "B"'],
    ['characters that `replace` reads in its own way', `finding "D": "S" label '$& $1 $\` $$'`],
  ])('takes %s', (_what, typed) => {
    expectChanged(text, 2, DEFINE, typed);
  });

  it('takes the white space around the typed text away, and none inside it', () => {
    expectChanged(text, 2, DEFINE, ' \t\r\n define  "D":\t"T"\n\n', 1, 'define  "D":\t"T"');
  });

  it.each([
    ['a line comment', `${DEFINE} // c`],
    ['a quote that is not closed', `${DEFINE} '`],
  ])('refuses %s, which takes in the comment', (_what, typed) => {
    expect(reached(refused(text, 2, typed), 2)).toEqual({ parts: [], comments: [0], messages: [] });
  });

  it('takes a line comment at the end when nothing follows on the line', () => {
    expectChanged(text, 1, B, `${B} // c`);
  });

  it('names the one comment that would be gone, and not its neighbors', () => {
    const three = lines('// first', HEAD, `${DEFINE} // same`, `${E} // same`, '// same');
    expect(reached(refused(three, 2, `${E} // c`), 2).comments).toEqual([2]);
  });

  it('refuses a comment that is never closed', () => {
    for (const typed of [`${DEFINE} /* open`, '/* open']) {
      const refusal = refused(text, 2, typed);
      expect(refusal.reason).toBe('cannot be read');
      expect(refusal.diagnostics.map(({ message }) => message)).toContain('This comment is never closed. Close it with */.');
    }
  });

  it('refuses a no-break space, also at the ends, where it is not white space of the language', () => {
    for (const typed of ['\u00A0', `${DEFINE}\u00A0`, `\u00A0${DEFINE}`, 'define\u00A0"D": "S"']) {
      const refusal = refused(text, 2, typed);
      expect(refusal.reason).toBe('cannot be read');
      expect(refusal.diagnostics.map(({ code }) => code)).toEqual(['HIDDEN_CHARACTER']);
    }
  });

  it('refuses an open comment that a later comment closes, with every part and comment between', () => {
    // D is 2. Gone are `// tail`, E (3), F (4) and `/* note */`, whose end closes the comment. G (5) stays.
    const longer = lines(HEAD, B, `${DEFINE} // tail`, E, 'define "F": "S" /* note */', 'define "G": "S" // g');
    for (const typed of ['/* open', `${DEFINE} /* open`]) {
      expect(reached(refused(longer, 2, typed), 2)).toEqual({ parts: [3, 4], comments: [0, 1], messages: [] });
    }
  });

  it.each([
    ['two statements', `${DEFINE}\ndefine "N": "S"`],
    ['two statements on one line', `${DEFINE} define "N": "S"`],
    ['a statement and a `stop`', `${DEFINE} stop when "S"`],
    ['the line itself twice', `${DEFINE}\n${DEFINE}`],
  ])('refuses %s', (_what, typed) => {
    expect(refused(text, 2, typed).reason).toBe('more than one line');
  });

  it('refuses a first word that begins no statement, because the line before would take it in', () => {
    expect(reached(refused(text, 2, 'defne "D": "S"'), 2)).toEqual({ parts: [1], comments: [], messages: [] });
    expect(reached(refused(text, 1, 'defne "B": "S"'), 1)).toEqual({ parts: [0], comments: [], messages: [] });
  });

  it.each([[''], [' \r\n\t'], ['// c'], ['/* c */'], ['/* c */ // d\n']])('refuses %j, which has no word', (typed) => {
    expect(refused(text, 2, typed).reason).toBe('empty');
  });

  it('is null when there is no such part', () => {
    for (const part of [-1, 4, 0.5, NaN]) expect(changeLine(text, FILE, part, DEFINE)).toBeNull();
    // These have no parts: nothing, an open comment, and another version.
    for (const without of ['', lines(HEAD, `${DEFINE} /* c`), lines("ppl 3 library X version '1'", DEFINE)]) expect(changeLine(without, FILE, 0, DEFINE)).toBeNull();
  });
});

describe('a neighbor with nothing between', () => {
  it('refuses a slash that makes another comment of the one behind it', () => {
    // `/` and `/* tail */` are `//* tail */`, which is a line comment.
    expect(reached(refused(lines(HEAD, `${DEFINE}/* tail */`, E), 1, `${DEFINE} /`), 1).comments).toEqual([0]);
  });

  it('refuses a last word that runs into the next line', () => {
    // `T` and `define` are the one word `Tdefine`, so E (2) is gone.
    expect(reached(refused(lines(HEAD, `${DEFINE}${E}`), 1, 'define "D": T'), 1).parts).toEqual([2]);
    expectChanged(lines(HEAD, `${DEFINE}${E}`), 1, DEFINE, 'define "D": "T"');
  });
});

describe('the definitions section', () => {
  const second = `valueset "V": 'v'`;
  const third = `valueset "W": 'w'`;
  // Parts: 0 the header, 1 to 3 the definitions, 4 D.
  const text = lines(HEAD, 'definitions {', `  ${CODES}`, `  ${second}`, `  ${third}`, '}', DEFINE);
  const citation = `citation "K" file 'k.txt' sha256 '${'a'.repeat(64)}' lines 1 to 2`;

  it('refuses a second section, and says so', () => {
    const refusal = refused(text, 4, `definitions { ${citation} }`);
    expect(reached(refusal, 4)).toEqual({
      parts: [],
      comments: [],
      messages: ['A program has one definitions section, and this is a second. The first is on line 2. Move what is here into it.'],
    });
  });

  it('refuses a brace that puts the definitions after it outside', () => {
    // V (2) and W (3) then stand behind the section, where a value set is a mistake. D (4) is as before.
    expect(reached(refused(text, 1, `${CODES} }`), 1).parts).toEqual([2, 3]);
  });

  it('keeps the brace and the stray behind the last definition', () => {
    const stray = lines(HEAD, 'definitions {', `  ${CODES}`, '} # // c', DEFINE);
    expectChanged(stray, 1, CODES, `${CODES} rationale 'r'`);
  });

  it('has a mistake with a line number in its message, which is not new when the lines move', () => {
    // The first section moves from line 3 to line 5, and the message about the second names that line.
    const two = lines(HEAD, DEFINE, 'definitions {', CODES, '}', 'definitions {', second, '}');
    expect(partsOf(two, FILE).diagnostics[0]!.message).toContain('The first is on line 3.');
    expectChanged(two, 1, DEFINE, 'define "D":\n\n"T"');
  });

  it('may have its mistake go away', () => {
    // The codesystem outside the section is the mistake of its own line only.
    expectChanged(lines(HEAD, CODES, DEFINE), 1, CODES, 'define "C": "S"');
  });
});

describe('the place decides, not the words', () => {
  const W = 'define "W": "S"';

  it('changes the one line that is meant, of several with the same words', () => {
    const text = lines(HEAD, W, W, W);
    const width = W.length + 1;
    for (const part of [1, 2, 3]) {
      const from = HEAD.length + 1 + (part - 1) * width;
      expect(changeLine(text, FILE, part, 'define "W": "T"')).toEqual({ text: spliced(text, from, W.length, 'define "W": "T"'), count: 1 });
    }
  });

  it('is not misled by the same words in a comment', () => {
    const text = lines(HEAD, `// ${DEFINE}`, DEFINE);
    expect(changeLine(text, FILE, 1, E)).toEqual({ text: lines(HEAD, `// ${DEFINE}`, E), count: 1 });
  });
});

describe('a part that cannot be read', () => {
  const misspelt = 'define "A": "S"\nrecomendation "X" when "A"';
  const right = misspelt.replace('recomendation', 'recommendation');
  // Parts: 0 the header, 1 the two lines together, 2 E.
  const text = lines(HEAD, `${misspelt} // c`, '/* d */', E);

  it('may become two lines', () => {
    expect(partsOf(text, FILE).parts!.map(({ kind }) => kind)).toEqual(['header', null, 'define']);
    expectChanged(text, 1, misspelt, right, 2);
  });

  it('may become three, the last one broken', () => {
    expectChanged(text, 1, misspelt, `${right}\ndefine "Z": not`, 3);
  });

  it('may become one', () => {
    expectChanged(text, 1, misspelt, DEFINE);
  });

  it('may not take in what stands behind it', () => {
    // With `/* d */` the open comment is closed, and both comments are gone. Without one it stays open.
    expect(reached(refused(text, 1, `${right} /*`), 1)).toEqual({ parts: [], comments: [0, 1], messages: [] });
    expect(reached(refused(text, 1, `${right} // e`), 1).comments).toEqual([0]);
    expect(refused(lines(HEAD, misspelt, E), 1, `${right} /*`).reason).toBe('cannot be read');
  });

  it('may not take in the next line', () => {
    const close = lines(HEAD, misspelt, `${E} /* d */`, 'define "F": "S"');
    expect(reached(refused(close, 1, `${right} /*`), 1)).toEqual({ parts: [2], comments: [0], messages: [] });
  });

  it('stays one line each once the two can be read', () => {
    expect(refused(lines(HEAD, right, E), 1, `define "A": "S"\n${DEFINE}`).reason).toBe('more than one line');
  });

  it('gives its statements back when `not` is typed for `!`', () => {
    // The library takes `!"` as one bad character, so every quote after it pairs up wrongly and the part goes on to the
    // end, here also over a comment.
    const two = `define "D": !"T"\nfinding "F": "S" label 'f'`;
    for (const [all, count] of [[two, 2], [`${two} // c\n${E}`, 3]] as const) {
      expectChanged(lines(HEAD, all), 1, all, all.replace('!', 'not '), count);
    }
  });

  it('is a root without its last brace, and the brace is typed', () => {
    const root = 'root "R" when "D" {\n  step "T" when "D" { recommend "P" }';
    expectChanged(lines(HEAD, DEFINE, root, E), 2, root, `${root}\n}`);
  });
});

describe('a text with more mistakes than are listed', () => {
  // Parts: 0 the header, 1 to 102 the broken lines, 103 E.
  const broken = Array.from({ length: 102 }, (_, i) => `define "N${i}": not`);
  const text = lines(HEAD, ...broken, E);

  it('may get one more mistake, or one less', () => {
    expect(partsOf(text, FILE).diagnostics.at(-1)!.message).toContain('more problems, from here on');
    expectChanged(text, 103, E, 'define "E": not');
    expectChanged(text, 1, broken[0]!, 'define "N0": "S"');
    expectChanged(text, 102, broken[101]!, 'define "N101": "S"');
  });

  it('does not name the count in a refusal', () => {
    // The line before is broken already, and is now longer.
    expect(reached(refused(text, 103, 'defne "E": "S"'), 103)).toEqual({ parts: [102], comments: [], messages: [] });
  });

  it('refuses a second section that stands behind the last mistake listed', () => {
    const withSection = lines(HEAD, 'definitions {', CODES, '}', ...broken, E);
    // One part more than above: the codesystem is 1.
    const { messages } = reached(refused(withSection, 104, `definitions { valueset "V": 'v' }`), 104);
    expect(messages).toEqual([expect.stringContaining('and this is a second')]);
  });

  it('does not take a mistake for new that was there, behind the last one listed', () => {
    // With one line put right, the message about the second section moves into the list.
    const hundred = broken.slice(0, 100);
    const two = lines(HEAD, 'definitions {', CODES, '}', ...hundred, 'definitions {', `valueset "V": 'v'`, '}', 'define "Z": not');
    expect(partsOf(two, FILE).diagnostics.filter(({ message }) => message.includes('this is a second'))).toEqual([]);
    expectChanged(two, 2, hundred[0]!, 'define "N0": "S"');
  });
});

describe('line breaks', () => {
  const crlf = (text: string): string => text.replace(/\n/g, '\r\n');

  it('become those of the file', () => {
    const text = `\uFEFF${crlf(lines(HEAD, `${DEFINE} // tail`, E))}`;
    for (const typed of ['// a\ndefine "D":\n  "T"', '// a\r\ndefine "D":\n  "T"']) {
      expectChanged(text, 1, DEFINE, typed, 1, '// a\r\ndefine "D":\r\n  "T"');
    }
    expectChanged(lines(HEAD, DEFINE, E), 1, DEFINE, 'define "D":\r\n"T"', 1, 'define "D":\n"T"');
  });

  it('are the first one of the file, also where it has both, and the others stay', () => {
    const typed = 'define "D":\n"T"\r\nand "B"';
    expectChanged(`${HEAD}\r\n${DEFINE}\n${E}\n`, 1, DEFINE, typed, 1, 'define "D":\r\n"T"\r\nand "B"');
    expectChanged(`${HEAD}\n${DEFINE}\r\n${E}\r\n`, 1, DEFINE, typed, 1, 'define "D":\n"T"\nand "B"');
  });

  it('are those of the file when its only one is in the old text', () => {
    const old = 'define "D":\r\n"S"';
    expectChanged(`${HEAD} ${old} ${E}`, 1, old, 'define "D":\n"T"', 1, 'define "D":\r\n"T"');
  });

  it('change nothing when they are all that differs, also when the old ones are mixed', () => {
    const old = 'define "D":\r\n  "S"\n  and "B"\r\n  and "E"';
    for (const text of [`${HEAD}\n${old}\n${E}\n`, `${HEAD}\r\n${old}\n`]) {
      for (const typed of [old, old.replace(/\r\n/g, '\n'), crlf(old.replace(/\r\n/g, '\n')), `\n ${old}\n`]) {
        expect(changeLine(text, FILE, 1, typed)).toEqual({ text, count: 1 });
      }
    }
  });
});

describe('the header', () => {
  const include = "include S version '1'";
  const text = lines('// top', HEAD, include, 'define "D": S."B"');

  it('may lose its include', () => {
    expectChanged(text, 0, `${HEAD}\n${include}`, HEAD);
  });

  it('may be broken, and have another name', () => {
    expectChanged(text, 0, `${HEAD}\n${include}`, 'ppl 2 library');
    expectChanged(text, 0, `${HEAD}\n${include}`, "ppl 2 library Y version '2'");
  });

  it('of another version cannot be read', () => {
    const refusal = refused(text, 0, "ppl 3 library X version '1'");
    expect(refusal.reason).toBe('cannot be read');
    expect(refusal.diagnostics.map(({ code }) => code)).toEqual(['UNSUPPORTED_LANGUAGE_VERSION']);
  });
});

it('finds the place behind wide characters and a byte-order mark', () => {
  const text = `\uFEFF/* \u{1F375}é */ ${HEAD} /* \u{1F375} */ ${DEFINE} /* e\u0301 */ ${E}`;
  expectChanged(text, 1, DEFINE, 'define "\u{1F375}": "S"');
  expectChanged(text, 2, E, 'define "\u{1F375}": "S"');
});

it('may take out a comment that stands inside the old text', () => {
  const old = 'define "D": /* c */ "S"';
  expectChanged(lines('/* c */', HEAD, `${old} /* c */`, E), 1, old, DEFINE);
});

describe('every part of every .ppl file in src', () => {
  it('with its own text gives the same file, and with a comment before it only that more', () => {
    let seen = 0;
    for (const [file, text] of planFiles) {
      partsOf(text, FILE).parts!.forEach(({ span }, part) => {
        const from = indexOf(text, span.start);
        const own = text.slice(from, indexOf(text, span.end));
        expect([file, part, changeLine(text, FILE, part, own)]).toEqual([file, part, { text, count: 1 }]);
        expect([file, part, changeLine(text, FILE, part, `// note\n${own}`)]).toEqual([file, part, { text: spliced(text, from, 0, '// note\n'), count: 1 }]);
        seen += 1;
      });
    }
    // A little under the 34 files and 433 parts of 2027-01-02.
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(seen).toBeGreaterThanOrEqual(400);
  }, 120_000);
});

describe('removeStray', () => {
  const text = lines(HEAD, 'definitions {', `  ${CODES}`, '} # /* c */ or "S" // d', `${DEFINE} /* e */ $`, E);

  it('takes out the one stray, and leaves the brace, the comments and the white space', () => {
    for (const [part, stray, words] of [[1, 0, '#'], [1, 1, 'or "S"'], [2, 0, '$']] as const) {
      expect(removeStray(text, FILE, part, stray)).toEqual({ text: spliced(text, placeOf(text, words), words.length, '') });
    }
  });

  it('takes out a second brace, and not the one of the section', () => {
    const braces = lines(HEAD, `definitions { ${CODES} } /* c */ }`, DEFINE);
    expect(removeStray(braces, FILE, 1, 0)).toEqual({ text: lines(HEAD, `definitions { ${CODES} } /* c */ `, DEFINE) });
  });

  it('refuses when the rest would be read in another way', () => {
    // Without `rationale 'r'` the brace behind the comment opens a section, and D (1) does not belong in one.
    const opens = lines(HEAD, `definitions rationale 'r' /* c */ {`, DEFINE, '}', E);
    expect(reached(refusalOf(removeStray(opens, FILE, 0, 0)), 0).parts).toEqual([1]);
  });

  it('is null when there is no such part or stray', () => {
    for (const [part, stray] of [[-1, 0], [4, 0], [0, 0], [3, 0], [1, 2], [1, -1], [1, 0.5]] as const) expect(removeStray(text, FILE, part, stray)).toBeNull();
    expect(removeStray(lines(HEAD, `${DEFINE} /* c`), FILE, 1, 0)).toBeNull();
  });
});

describe('applyEdits', () => {
  // Parts: 0 the header, 1 B, 2 D, 3 E. Comments: 0 `// b`, 1 `/* d */`, 2 `// e`.
  const text = lines(HEAD, `${B} // b`, '/* d */', DEFINE, `${E} // e`);
  const at = (words: string, put: string) => ({ from: placeOf(text, words), to: placeOf(text, words) + words.length, text: put });
  const before = (words: string, put: string) => ({ from: placeOf(text, words), to: placeOf(text, words), text: put });
  const N = 'define "N": "S"';

  it('makes two edits in two parts', () => {
    const edits = [at(B, 'define "Longer": "S" and "T"'), at(E, N)];
    const expected = lines(HEAD, 'define "Longer": "S" and "T" // b', '/* d */', DEFINE, `${N} // e`);
    expect(applyEdits(text, FILE, edits, [0, null, 2, null])).toEqual({ text: expected });
  });

  it('adds a part', () => {
    expect(applyEdits(text, FILE, [before(DEFINE, `${N}\n`)], [0, 1, null, 2, 3])).toEqual({ text: lines(HEAD, `${B} // b`, '/* d */', N, DEFINE, `${E} // e`) });
  });

  it('takes a part out, also with its comment', () => {
    expect(applyEdits(text, FILE, [at(`${DEFINE}\n`, '')], [0, 1, 3])).toEqual({ text: lines(HEAD, `${B} // b`, '/* d */', `${E} // e`) });
    // The comment begins inside the edit, so it is part of what is asked.
    expect(applyEdits(text, FILE, [at(`/* d */\n${DEFINE}\n`, '')], [0, 1, 3])).toEqual({ text: lines(HEAD, `${B} // b`, `${E} // e`) });
  });

  it('takes one out and adds one in the same step', () => {
    const edits = [at(`${B} // b\n`, ''), before(E, `${N}\n`)];
    expect(applyEdits(text, FILE, edits, [0, 2, null, 3])).toEqual({ text: lines(HEAD, '/* d */', DEFINE, N, `${E} // e`) });
  });

  it('refuses when a comment outside the edits would be gone', () => {
    // The comment begins where the edit ends, so it is outside.
    for (const put of ['// ', "'"]) {
      const result = applyEdits(text, FILE, [before('// b', put)], [0, null, 2, 3]);
      expect(refusalOf(result)).toMatchObject({ reason: 'reaches others', comments: [0] });
    }
  });

  it('refuses when a comment would have other words', () => {
    const result = applyEdits(text, FILE, [before('// b', '/')], [0, null, 2, 3]);
    expect(refusalOf(result)).toMatchObject({ reason: 'reaches others', comments: [0] });
  });

  it('refuses a change to a part that it is not about', () => {
    // E is changed, and `was` says that the change is about D.
    const result = applyEdits(text, FILE, [at(E, N)], [0, 1, null, 3]);
    expect(refusalOf(result)).toMatchObject({ reason: 'reaches others', parts: [3], comments: [] });
  });

  it('refuses when there are more or fewer parts than it was told', () => {
    expect(refusalOf(applyEdits(text, FILE, [before(DEFINE, `${N}\n`)], [0, 1, 2, 3]))).toBeDefined();
    expect(refusalOf(applyEdits(text, FILE, [at(`${DEFINE}\n`, '')], [0, 1, 2, 3]))).toBeDefined();
  });

  it('refuses a text without parts, with its mistakes', () => {
    const refusal = refusalOf(applyEdits(text, FILE, [before('// e', '/* ')], [0, 1, 2, null]));
    expect(refusal.reason).toBe('cannot be read');
    expect(refusal.diagnostics).not.toEqual([]);
  });
});

/** The comments of a text with their places. A quote that is not closed ends with its line. */
const commentsIn = (text: string): { at: number; words: string }[] =>
  [...text.matchAll(/'(?:\\.|[^'\\\r\n])*'?|"(?:\\.|[^"\\\r\n])*"?|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g)]
    .filter(([words]) => words.startsWith('/'))
    .map((match) => ({ at: match.index, words: match[0] }));
/** What the card compares of a part. */
const sight = (text: string) =>
  partsOf(text, FILE).parts!.map(({ kind, name, span, diagnostics }) => ({
    same: { kind, name, words: text.slice(indexOf(text, span.start), indexOf(text, span.end)) },
    mistakes: diagnostics.map(({ code, message }) => `${code} ${message.replace(/line \d+/g, 'line')}`),
  }));

describe('what holds for every text', () => {
  const plan = lines(
    HEAD,
    'definitions {',
    `  ${CODES} // c`,
    `  valueset "V": 'v'`,
    '}',
    '/* d */',
    `${DEFINE} and not "B" // tail`,
    'root "R" when "D" {',
    '  step "T" when "A" { recommend "P" }',
    '}',
    `${E} /* e */`,
  );
  const typedTexts = [DEFINE, `${DEFINE} #`, `${DEFINE} // x`, `${DEFINE} '`, `${DEFINE} }`, `${DEFINE} {`, `${DEFINE} /*`, `${CODES} }`, 'defne "D"', `${B}\n${E}`, 'root "Q" when "D" {'];

  it('a change that is taken leaves all the rest of a damaged plan as it was, and a part with its own text is the same', () => {
    expect(partsOf(plan, FILE).diagnostics).toEqual([]);
    const words = plan.match(/'[^']*'|"[^"]*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|\w+|\s+|[^\s\w]/g)!;
    let taken = 0;
    let refusals = 0;
    words.forEach((word, i) => {
      if (/^\s+$/.test(word)) return;
      const [start, end] = [words.slice(0, i).join(''), words.slice(i + 1).join('')];
      for (const text of [`${start}${end}`, `${start} } ${word}${end}`]) {
        const ranges = lineTextsOf(text, FILE)!;
        const old = sight(text);
        ranges.forEach(({ from, to }, part) => {
          expect(changeLine(text, FILE, part, text.slice(from, to))).toEqual({ text, count: 1 });
          // One of the typed texts for each, in turn, so that the test stays fast.
          const typed = typedTexts[(i + part) % typedTexts.length]!;
          const result = changeLine(text, FILE, part, typed)!;
          if ('refused' in result) {
            refusals += 1;
            return;
          }
          taken += 1;
          expect(result.text).toBe(spliced(text, from, to - from, typed));
          const now = sight(result.text);
          expect(now).toHaveLength(old.length - 1 + result.count);
          if (old[part]!.same.kind !== null) expect(result.count).toBe(1);
          const others = [...now.slice(0, part), ...now.slice(part + result.count)];
          old.filter((_, each) => each !== part).forEach((was, each) => {
            expect(others[each]!.same).toEqual(was.same);
            expect(was.mistakes).toEqual(expect.arrayContaining(others[each]!.mistakes));
          });
          const outside = (all: { at: number; words: string }[], last: number) => all.filter((comment) => comment.at < from || comment.at >= last).map((comment) => comment.words);
          expect(outside(commentsIn(result.text), from + typed.length)).toEqual(outside(commentsIn(text), to));
        });
      }
    });
    expect(taken).toBeGreaterThan(200);
    expect(refusals).toBeGreaterThan(200);
  }, 120_000);

  it('a plan near the size limit is changed in a few readings of it', () => {
    const count = 4200;
    const defines = Array.from({ length: count }, (_, i) => `define "N${i}": "S" // ${i}`);
    const text = lines(HEAD, ...defines);
    expect(text.length).toBeGreaterThan(110_000);
    expect(text.length).toBeLessThan(128 * 1024);
    const start = performance.now();
    partsOf(text, FILE);
    const between = performance.now();
    expectChanged(text, count, `define "N${count - 1}": "S"`, `define "N${count - 1}": "T"`);
    // Measured against `partsOf` on the same text, so that a slow computer does not matter.
    expect(performance.now() - between).toBeLessThan(10 * (between - start) + 1000);
  }, 60_000);
});
