import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as library from '../../index';
import { addLine } from '../../text/add-line';
import type { Refusal } from '../../text/change';
import { partsOf } from '../../text/parts';
import type { Position } from '../../text/span';

/**
 * B2.5: a statement is put into the plan at a sensible place, and nothing else changes (R-BLD-24, R-BLD-43). The
 * expected texts are written out, or put together from the old text at places that the test finds itself.
 */

const FILE = 'x.ppl';
const HEAD = "ppl 2 library X version '1'";
const C = `codesystem "C": 'c'`;
const V = `valueset "V": 'v'`;
const D = 'define "D": "S"';
const E = 'define "E": "S"';
/** What is typed: a statement, and a definition. */
const N = 'define "N": "S"';
const M = `codesystem "N": 'n'`;
const MARK = '\uFEFF';
const lines = (...all: string[]): string => [...all, ''].join('\n');
const crlf = (text: string): string => text.replace(/\n/g, '\r\n');
/** The definitions section that is made for a definition. */
const made = (definition: string): string => `definitions {\n  ${definition}\n}`;

// Parts: 0 the header, 1 C, 2 V, 3 D, 4 E.
const PLAN = lines(HEAD, 'definitions {', `  ${C}`, `  ${V} // v`, '  // end', '}', '', D, E, '// the end');

function added(text: string, typed: string, after?: number): { text: string; part: number } {
  const result = addLine(text, FILE, typed, after);
  expect(result).toEqual({ text: expect.any(String), part: expect.any(Number) });
  return result as { text: string; part: number };
}
function refused(text: string, typed: string, after?: number): Refusal {
  const result = addLine(text, FILE, typed, after);
  expect(Object.keys(result!)).toEqual(['refused']);
  return (result as { refused: Refusal }).refused;
}
/** The lines without the white space at their ends, where the card leaves that open. */
const bareLines = (text: string): string[] => text.split('\n').map((line) => line.trim());
const mistakesOf = (text: string): string[][] => partsOf(text, FILE).parts!.map(({ diagnostics }) => diagnostics.map(({ message }) => message));

/** Every piece that can have been put into `old` to give `now`. None when anything else changed. */
function putIn(old: string, now: string): string[] {
  const more = now.length - old.length;
  let start = 0;
  while (start < old.length && old[start] === now[start]) start += 1;
  let end = 0;
  while (end < old.length && old.at(-1 - end) === now.at(-1 - end)) end += 1;
  const pieces: string[] = [];
  for (let at = old.length - end; more >= 0 && at <= start; at += 1) pieces.push(now.slice(at, at + more));
  return pieces;
}
function expectOnlyPutIn(old: string, now: string, typed: string): void {
  expect(putIn(old, now).filter((piece) => piece.includes(typed))).not.toEqual([]);
}

/** Index in `text` of a place in a span, counted without the product's help. */
function indexOf(text: string, { line, column }: Position): number {
  const mark = text.startsWith(MARK) ? 1 : 0;
  const all = text.slice(mark).split('\n');
  const before = all.slice(0, line - 1).reduce((sum, each) => sum + each.length + 1, mark);
  return before + [...all[line - 1]!].slice(0, column - 1).join('').length;
}

it('is given by the library', () => {
  expect(library.addLine).toBe(addLine);
});

describe('without a place', () => {
  it('a statement goes after the last part, and a comment at the end of the file stays last', () => {
    expect(added(PLAN, N)).toEqual({ text: PLAN.replace('// the end', `\n${N}\n\n// the end`), part: 5 });
  });

  it('a definition goes after the last one, and a comment at the end of the section stays behind it', () => {
    expect(added(PLAN, M)).toEqual({ text: PLAN.replace('  // end', `  ${M}\n  // end`), part: 3 });
  });

  it.each(['codesystem "N"', 'valueset "N"', 'expansion "N"', 'citation "N"', 'period "N"'])('%s goes into the section, also broken', (typed) => {
    expect(added(PLAN, typed)).toEqual({ text: PLAN.replace('  // end', `  ${typed}\n  // end`), part: 3 });
  });

  it.each(['evidence "N"', 'event "N"', 'finding "N": "S"', 'root "N" when "D" { }', "include S version '1'"])('%s goes after the last part, also where it has a mistake', (typed) => {
    expect(added(PLAN, typed)).toEqual({ text: PLAN.replace('// the end', `\n${typed}\n\n// the end`), part: 5 });
  });

  it('the first word decides, not a comment before it or a name', () => {
    expect(added(PLAN, `/* define */ ${M}`).part).toBe(3);
    expect(added(PLAN, '/* codesystem */ define "codesystem": "period"').part).toBe(5);
  });

  it('a definition goes after the last one in the section, also when that is broken, or another stands outside', () => {
    const broken = lines(HEAD, 'definitions {', `  ${C}`, '  valueset "V":', '}', D, `valueset "W": 'w'`);
    expect(added(broken, M)).toEqual({ text: broken.replace('  valueset "V":', `$&\n  ${M}`), part: 3 });
  });

  it('a file without a last line break gets none', () => {
    expect(added(`${HEAD}\n${D}`, N)).toEqual({ text: `${HEAD}\n${D}\n\n${N}`, part: 2 });
    expect(added(`${HEAD}\n${D} // c`, N)).toEqual({ text: `${HEAD}\n${D} // c\n\n${N}`, part: 2 });
  });
});

describe('a plan without a section', () => {
  it('gets one after the header', () => {
    expect(added(lines(HEAD, D), M)).toEqual({ text: lines(HEAD, '', made(M), '', D), part: 1 });
    expect(added(lines(HEAD, '', D), M)).toEqual({ text: lines(HEAD, '', made(M), '', D), part: 1 });
    expect(added(lines(HEAD), M)).toEqual({ text: lines(HEAD, '', made(M)), part: 1 });
    expect(added(HEAD, M)).toEqual({ text: `${HEAD}\n\n${made(M)}`, part: 1 });
  });

  it('gets it in the same way with the header as the place', () => {
    expect(added(lines(HEAD, D), M, 0)).toEqual({ text: lines(HEAD, '', made(M), '', D), part: 1 });
  });

  it('gets it behind the whole header and the comment beside it', () => {
    const text = lines(HEAD, "include S version '1' // s", '// of D', D);
    expect(added(text, M)).toEqual({ text: lines(HEAD, "include S version '1' // s", '', made(M), '', '// of D', D), part: 1 });
  });

  it.each(["include S version '1'", "library X version '1'", "pl 2 library X version '1'", `${'ppl 2'} library`, `${'ppl 2'} libary X version '1'`])('gets it behind a header that cannot be read: %s', (header) => {
    expect(added(lines(header, D), M)).toEqual({ text: lines(header, '', made(M), '', D), part: 1 });
  });
});

describe('an unusual section', () => {
  it.each(['definitions { }', 'definitions {}', 'definitions {\n}', 'definitions {\n  // none\n}'])('that is empty gets the definition: %j', (section) => {
    const text = lines(HEAD, section, D);
    const result = added(text, M);
    expect(result.part).toBe(1);
    expectOnlyPutIn(text, result.text, M);
    expect(mistakesOf(result.text)).toEqual([[], [], []]);
    expect(partsOf(result.text, FILE).diagnostics).toEqual([]);
  });

  it('that is never closed gets the definition after its last one', () => {
    const text = lines(HEAD, 'definitions {', `  ${C}`, `  ${V}`, D);
    expect(added(text, M)).toEqual({ text: lines(HEAD, 'definitions {', `  ${C}`, `  ${V}`, `  ${M}`, D), part: 3 });
    // The library names no wrong side while a section is open, so there is no mistake to refuse.
    expect(added(text, N, 1)).toEqual({ text: lines(HEAD, 'definitions {', `  ${C}`, '', N, '', `  ${V}`, D), part: 2 });
  });

  it('with a stray behind its brace keeps the stray at the last definition', () => {
    const text = lines(HEAD, 'definitions {', `  ${C}`, '} # // c', D);
    for (const after of [undefined, 1]) expect(refused(text, M, after)).toMatchObject({ reason: 'reaches others', parts: [1], comments: [] });
    expect(added(text, N, 1)).toEqual({ text: lines(HEAD, 'definitions {', `  ${C}`, '} # // c', '', N, '', D), part: 2 });
  });

  it('on one line gets the definition on a line of its own', () => {
    const text = lines(HEAD, `definitions { ${C} ${V} }`, D);
    const first = added(text, M, 1);
    expect(bareLines(first.text)).toEqual([HEAD, `definitions { ${C}`, M, `${V} }`, D, '']);
    const last = added(text, `${M} // m`);
    expect(bareLines(last.text)).toEqual([HEAD, `definitions { ${C} ${V}`, `${M} // m`, '}', D, '']);
    expectOnlyPutIn(text, first.text, M);
    expectOnlyPutIn(text, last.text, M);
    expect([first.part, last.part]).toEqual([2, 3]);
  });
});

describe('after a part', () => {
  it('a statement has a blank line on both sides, and never a second one', () => {
    expect(added(lines(HEAD, D, E), N, 1)).toEqual({ text: lines(HEAD, D, '', N, '', E), part: 2 });
    expect(added(lines(HEAD, D, '', E), N, 1)).toEqual({ text: lines(HEAD, D, '', N, '', E), part: 2 });
    expect(added(lines(HEAD, D), N, 0)).toEqual({ text: lines(HEAD, '', N, '', D), part: 1 });
  });

  it('a definition has the indentation of the one before it, and no blank line', () => {
    for (const indent of ['', '\t', '      ']) {
      const text = lines(HEAD, 'definitions {', `${indent}${C}`, `  ${V}`, '}');
      expect(added(text, M, 1)).toEqual({ text: lines(HEAD, 'definitions {', `${indent}${C}`, `${indent}${M}`, `  ${V}`, '}'), part: 2 });
    }
  });

  it.each(['// tail', '/* tail */', '/* a */ // b', '/* two\n   lines */'])('the comment beside it stays at that part: %j', (tail) => {
    expect(added(lines(HEAD, `${D} ${tail}`, E), N, 1)).toEqual({ text: lines(HEAD, `${D} ${tail}`, '', N, '', E), part: 2 });
    const section = lines(HEAD, 'definitions {', `  ${C} ${tail}`, `  ${V}`, '}');
    expect(added(section, M, 1)).toEqual({ text: section.replace(tail, `${tail}\n  ${M}`), part: 2 });
  });

  it('a comment on a later line stays behind the new line', () => {
    expect(added(lines(HEAD, D, '// of E', E), N, 1)).toEqual({ text: lines(HEAD, D, '', N, '', '// of E', E), part: 2 });
  });

  it('the last definition, a statement goes behind the brace and the comment beside it', () => {
    expect(added(PLAN, N, 2)).toEqual({ text: PLAN.replace('\n}\n', `\n}\n\n${N}\n`), part: 3 });
    const text = lines(HEAD, 'definitions {', `  ${C} // c`, '} // b', D);
    expect(added(text, N, 1)).toEqual({ text: lines(HEAD, 'definitions {', `  ${C} // c`, '} // b', '', N, '', D), part: 2 });
  });

  it('two parts on one line, it stands on lines of its own', () => {
    const text = lines(HEAD, `${D} ${E}`);
    const result = added(text, N, 1);
    expect(bareLines(result.text)).toEqual([HEAD, D, '', N, '', E, '']);
    expectOnlyPutIn(text, result.text, N);
    expect(result.part).toBe(2);
  });

  it('a comment between two parts on one line stays at the first', () => {
    const text = lines(HEAD, `${D} /* c */ ${E}`);
    const result = added(text, N, 1);
    expect(bareLines(result.text)).toEqual([HEAD, `${D} /* c */`, '', N, '', E, '']);
    expectOnlyPutIn(text, result.text, N);
  });

  it('is null when there is no such part', () => {
    for (const after of [-1, 5, 0.5, NaN]) expect(addLine(PLAN, FILE, N, after)).toBeNull();
    for (const text of ['', `${HEAD} /* open`]) expect(addLine(text, FILE, N, 0)).toBeNull();
  });
});

describe('the wrong side of the braces', () => {
  const wrongSide = (typed: string, after: number, text = PLAN): void => {
    const refusal = refused(text, typed, after);
    expect(refusal).toMatchObject({ reason: 'cannot be read', parts: [], comments: [] });
    expect(refusal.diagnostics.map(({ message }) => message)).toEqual([expect.stringMatching(/(does not belong|belongs) in the definitions section/)]);
  };

  it('a statement after a definition that is not the last is refused, also when it is broken', () => {
    for (const typed of [N, 'define "N": not', 'define "N": "S" #', 'evidence "N"', "include S version '1'"]) wrongSide(typed, 1);
  });

  it('a definition after the header or a statement is refused, also when it is broken', () => {
    for (const typed of [M, 'codesystem "N":', 'period "N"']) for (const after of [0, 3, 4]) wrongSide(typed, after);
  });

  it('a definition after another that stands outside is refused', () => {
    wrongSide(M, 2, lines(HEAD, 'definitions {', `  ${C}`, '}', V));
  });

  it('what changes the braces is refused as well, with what it reaches', () => {
    // The brace closes the section before V (2). The root takes the brace of the section for its own.
    expect(refused(PLAN, `${N} }`, 1)).toMatchObject({ reason: 'reaches others', parts: [2] });
    const open = refused(PLAN, 'root "R" when "D" {', 1);
    expect(open.reason).toBe('reaches others');
    expect(open.diagnostics.map(({ message }) => message)).toEqual([expect.stringContaining('This definitions section is never closed.')]);
  });
});

describe('a plan without first lines', () => {
  const texts = [
    lines(D),
    lines('// c', D),
    lines('define "D": not'),
    lines('definitions {', `  ${C}`, '}', D),
    lines('// c', 'definitions {', `  ${C}`, '}'),
    lines('// only a comment'),
  ];

  it.each([HEAD, `// c\n${HEAD}`, `${HEAD}\ninclude S version '1'`, "library X version '1'", 'part P of X', 'ppl'])('gets them at the start: %j', (typed) => {
    for (const text of texts) {
      for (const mark of ['', MARK]) expect(added(mark + text, typed)).toEqual({ text: `${mark}${typed}\n\n${text}`, part: 0 });
    }
  });

  it('gets them, and nothing else, when it is empty', () => {
    for (const mark of ['', MARK]) expect(added(mark, HEAD)).toEqual({ text: mark + HEAD, part: 0 });
  });

  it.each([
    `${'ppl 2'} library`,
    `${'ppl 2'} libary X version '1'`,
    "pl 2 library X version '1'",
    "library X version '1'",
    "include S version '1'",
    // A good header is refused in the same way.
    HEAD,
  ])('is not one that begins with %s', (header) => {
    for (const text of [lines(header, D), lines('// c', header), header]) {
      expect(refused(text, HEAD)).toMatchObject({ reason: 'reaches others', parts: [0], comments: [] });
    }
  });

  it('gets its section at the start', () => {
    for (const text of [texts[0]!, texts[1]!, texts[2]!, texts[5]!]) {
      for (const mark of ['', MARK]) expect(added(mark + text, M)).toEqual({ text: `${mark}${made(M)}\n\n${text}`, part: 0 });
    }
    for (const mark of ['', MARK]) expect(added(mark, M)).toEqual({ text: mark + made(M), part: 0 });
  });

  it('gets a definition into the section that it has', () => {
    expect(added(texts[3]!, M)).toEqual({ text: lines('definitions {', `  ${C}`, `  ${M}`, '}', D), part: 1 });
  });

  it('gets another statement at its usual place', () => {
    expect(added(lines('// c', D), N)).toEqual({ text: lines('// c', D, '', N), part: 1 });
    for (const mark of ['', MARK]) expect(added(mark, N)).toEqual({ text: mark + N, part: 0 });
    const comment = lines('// only a comment');
    const result = added(comment, N);
    expectOnlyPutIn(comment, result.text, N);
    expect(result.part).toBe(0);
  });
});

describe('what is typed', () => {
  it('comes with its comments, and without the white space around it', () => {
    expect(added(lines(HEAD, D, E), ` \t\n// c\n${N} // d\n\n`, 1)).toEqual({ text: lines(HEAD, D, '', '// c', `${N} // d`, '', E), part: 2 });
    const section = added(PLAN, `// c\n${M} // d`, 1);
    expect(bareLines(section.text)).toEqual(bareLines(PLAN.replace(C, `${C}\n// c\n${M} // d`)));
    expect(section.part).toBe(2);
    const without = added(HEAD, `// c\n${M} // d`);
    expect(bareLines(without.text)).toEqual([HEAD, '', 'definitions {', '// c', `${M} // d`, '}']);
  });

  it('keeps the white space inside it, and characters that `replace` reads in its own way', () => {
    const typed = `root "R"  when "D" {\n\n\t step "T" when "D" { recommend "$& $1 $\` $$" }\n}`;
    expect(added(lines(HEAD, D, E), typed, 1)).toEqual({ text: lines(HEAD, D, '', typed, '', E), part: 2 });
  });

  it('may have a mistake of its own', () => {
    for (const typed of ['define "N": not', `${N} #`, `${N} }`, "define \"N\": '", 'define']) {
      const result = added(lines(HEAD, D, E), typed, 1);
      expect(result).toEqual({ text: lines(HEAD, D, '', typed, '', E), part: 2 });
      expect(mistakesOf(result.text).map((all) => all.length > 0)).toEqual([false, false, true, false]);
    }
  });

  it('may have the name of another line', () => {
    expect(added(lines(HEAD, D, E), D, 1)).toEqual({ text: lines(HEAD, D, '', D, '', E), part: 2 });
  });

  it.each([['', 'empty'], [' \n\t', 'empty'], ['// c', 'empty'], ['/* c */', 'empty']])('is refused without a word: %j', (typed, reason) => {
    for (const text of [PLAN, '', lines(D)]) expect(refused(text, typed).reason).toBe(reason);
  });

  it('is one statement', () => {
    for (const typed of [`${N}\n${D}`, `${N} ${D}`, `${N}\n${N}`]) for (const after of [undefined, 3]) expect(refused(PLAN, typed, after).reason).toBe('more than one line');
    expect(refused(PLAN, `${M}\n${V}`).reason).toBe('more than one line');
    expect(refused('', `${HEAD}\n${D}`).reason).toBe('more than one line');
  });

  it('has no open comment', () => {
    for (const typed of ['/* open', `${N} /* open`]) {
      const refusal = refused(PLAN, typed, 3);
      expect(refusal.reason).toBe('cannot be read');
      expect(refusal.diagnostics.map(({ message }) => message)).toContain('This comment is never closed. Close it with */.');
    }
    // Here a later comment closes it, and E (2) is gone.
    expect(refused(lines(HEAD, D, `${E} /* e */`), `${N} /* open`, 1)).toMatchObject({ reason: 'reaches others', parts: [2], comments: [0] });
  });

  it('has no hidden character, and no other version', () => {
    expect(refused(PLAN, `${N}\u00A0`).diagnostics.map(({ code }) => code)).toEqual(['HIDDEN_CHARACTER']);
    const refusal = refused(lines(D), "ppl 3 library X version '1'");
    expect([refusal.reason, refusal.diagnostics.map(({ code }) => code)]).toEqual(['cannot be read', ['UNSUPPORTED_LANGUAGE_VERSION']]);
  });

  it('is refused when its first word begins no statement, because the part before would take it in', () => {
    expect(refused(PLAN, 'defne "N": "S"', 3)).toMatchObject({ reason: 'reaches others', parts: [3] });
  });
});

it('refuses a plan that cannot be read', () => {
  const refusal = refused(lines(HEAD, `${D} /* open`), N);
  expect(refusal.reason).toBe('cannot be read');
  expect(refusal.diagnostics).not.toEqual([]);
});

describe('line breaks and characters', () => {
  it('the line breaks are those of the file', () => {
    const text = MARK + crlf(PLAN);
    for (const typed of ['define "N":\n  "S"', 'define "N":\r\n  "S"']) {
      expect(added(text, typed, 3)).toEqual({ text: text.replace(D, `${D}\r\n\r\ndefine "N":\r\n  "S"\r\n`), part: 4 });
    }
    expect(added(text, M, 2)).toEqual({ text: text.replace('// v', `// v\r\n  ${M}`), part: 3 });
    expect(added(text, N, 2)).toEqual({ text: text.replace('\r\n}\r\n', `\r\n}\r\n\r\n${N}\r\n`), part: 3 });
    expect(added(crlf(lines(HEAD, D)), M)).toEqual({ text: crlf(lines(HEAD, '', made(M), '', D)), part: 1 });
    expect(added(crlf(lines(D)), HEAD)).toEqual({ text: crlf(lines(HEAD, '', D)), part: 0 });
    expect(added(lines(HEAD, D), 'define "N":\r\n"S"')).toEqual({ text: lines(HEAD, D, '', 'define "N":\n"S"'), part: 2 });
  });

  it('the place is found behind wide characters', () => {
    const wide = `/* \u{1F375}é */ define "\u{1F375}": "S" /* \u{1F375}e\u0301 */ // \u{1F375}`;
    const typed = 'define "\u{1F375}\u{1F375}": "S"';
    expect(added(MARK + lines(HEAD, wide, E), typed, 1)).toEqual({ text: MARK + lines(HEAD, wide, '', typed, '', E), part: 2 });
  });
});

it('puts a fact in by several calls, each on the text of the one before', () => {
  const codes = `valueset "Codes": 'n/c'`;
  let text = lines(HEAD, D);
  for (const typed of [M, codes, 'evidence "K"', N]) text = added(text, typed).text;
  expect(text).toBe(lines(HEAD, '', `definitions {\n  ${M}\n  ${codes}\n}`, '', D, '', 'evidence "K"', '', N));
});

describe('every place in every .ppl file in src', () => {
  const sourceDir = join(__dirname, '..', '..');
  const planFiles = readdirSync(sourceDir, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith('.ppl'))
    .sort()
    .map((file) => [file, readFileSync(join(sourceDir, file), 'utf8')] as const);

  it('gets the line, and everything else is the same', () => {
    let taken = 0;
    let refusals = 0;
    for (const [file, text] of planFiles) {
      const { parts } = partsOf(text, FILE);
      const inSection = parts!.map(({ kind }) => ['codesystem', 'valueset', 'expansion', 'citation', 'period'].includes(kind!));
      const lastDefinition = inSection.lastIndexOf(true);
      parts!.forEach(({ span }, after) => {
        const lineEnd = (from: number): number => (text.indexOf('\n', from) < 0 ? text.length : text.indexOf('\n', from));
        const end = lineEnd(indexOf(text, span.end));
        // In these files nothing but a comment stands behind a part on its line.
        expect(text.slice(indexOf(text, span.end), end)).toMatch(/^\s*(\/\/.*|\/\*.*\*\/)?\s*$/);

        for (const typed of [N, M]) {
          // A plan without a section gets one behind its header.
          const makes = typed === M && after === 0 && lastDefinition < 0;
          if (inSection[after] !== (typed === M) && !makes && !(typed === N && after === lastDefinition)) {
            expect([file, after, refused(text, typed, after).reason]).toEqual([file, after, 'cannot be read']);
            refusals += 1;
            continue;
          }
          let [at, piece] = [end, `\n${/^[ \t]*/.exec(text.slice(text.lastIndexOf('\n', indexOf(text, span.start) - 1) + 1))![0]}${M}`];
          if (typed === N || makes) {
            // The brace of the section stands at the start of a line.
            if (!makes && after === lastDefinition) at = lineEnd(text.indexOf('\n}', end) + 1);
            piece = `\n\n${makes ? made(M) : N}${/^(\n[ \t]*\n|\n?$)/.test(text.slice(at)) ? '' : '\n'}`;
          }
          expect([file, after, addLine(text, FILE, typed, after)]).toEqual([file, after, { text: text.slice(0, at) + piece + text.slice(at), part: after + 1 }]);
          taken += 1;
        }
      });
    }
    // A little under the 34 files, and the 466 additions and 400 refusals of 2027-01-02.
    expect(planFiles.length).toBeGreaterThanOrEqual(30);
    expect(taken).toBeGreaterThanOrEqual(430);
    expect(refusals).toBeGreaterThanOrEqual(370);
  }, 240_000);
});

describe('what holds for every text', () => {
  const sight = (text: string) =>
    partsOf(text, FILE).parts!.map(({ kind, name, span, diagnostics }) => ({
      same: { kind, name, words: text.slice(indexOf(text, span.start), indexOf(text, span.end)) },
      mistakes: diagnostics.map(({ code, message }) => `${code} ${message.replace(/line \d+/g, 'line')}`),
    }));

  it('a line that is taken into a damaged plan leaves all the rest as it was', () => {
    const plan = lines(HEAD, 'definitions {', `  ${C} // c`, `  ${V}`, '}', `${D} and not "B" // tail`, 'root "R" when "D" {', '  step "T" when "A" { recommend "P" }', '}', `${E} /* e */`);
    const words = plan.match(/'[^']*'|"[^"]*"|\/\*[\s\S]*?\*\/|\/\/[^\n]*|\w+|\s+|[^\s\w]/g)!;
    const typedTexts = [N, M, `${N} // x`, `${N} #`, 'define "N": not', `${M} }`, HEAD];
    let taken = 0;
    let refusals = 0;
    words.forEach((word, i) => {
      if (/^\s+$/.test(word)) return;
      const [start, end] = [words.slice(0, i).join(''), words.slice(i + 1).join('')];
      for (const text of [`${start}${end}`, `${start} } ${word}${end}`]) {
        const old = sight(text);
        [undefined, ...old.keys()].forEach((after, turn) => {
          // One of the typed texts for each, in turn, so that the test stays fast.
          const typed = typedTexts[(i + turn) % typedTexts.length]!;
          const result = addLine(text, FILE, typed, after)!;
          if ('refused' in result) {
            refusals += 1;
            return;
          }
          taken += 1;
          expectOnlyPutIn(text, result.text, typed);
          const now = sight(result.text);
          expect(now).toHaveLength(old.length + 1);
          now.splice(result.part!, 1);
          now.forEach(({ same, mistakes }, each) => {
            expect(same).toEqual(old[each]!.same);
            expect(old[each]!.mistakes).toEqual(expect.arrayContaining(mistakes));
          });
        });
      }
    });
    expect(taken).toBeGreaterThan(150);
    expect(refusals).toBeGreaterThan(150);
  }, 120_000);

  it('a plan near the size limit gets a line in a few readings of it', () => {
    const count = 4200;
    const text = lines(HEAD, ...Array.from({ length: count }, (_, i) => `define "N${i}": "S" // ${i}`));
    expect(text.length).toBeGreaterThan(110_000);
    expect(text.length).toBeLessThan(128 * 1024);
    const start = performance.now();
    partsOf(text, FILE);
    const between = performance.now();
    expect(added(text, N)).toEqual({ text: `${text}\n${N}\n`, part: count + 1 });
    // Measured against `partsOf` on the same text, so that a slow computer does not matter.
    expect(performance.now() - between).toBeLessThan(15 * (between - start) + 1000);
  }, 60_000);
});
