import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseProgram } from '../../text/parse';
import type { DefineNode } from '../../text/tree';

/**
 * P1.9: the parser survives hostile and random input (spec T6, R-FIX-8). Nothing here may throw or hang.
 * The random input comes from one fixed seed, so a failure can be run again.
 */

const program = (name: string) => readFileSync(join(__dirname, '../programs', name), 'utf8');
/** The forms of P6.7n, which no program file has: they do not compile yet. */
const PERIODS = `ppl 2
library X version '1'
definitions {
  period "Course"
    one for each course
    starts 2 weeks before "Planned end"
    starts on "First dose"
    starts length before "Last dose"
    ends on "Last dose"
    lasts at most 30 days
    check visits
}
evidence "E"
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1'
  concept in "VS"
  corrections 'demo-policy/same-source-amend' version '1'
  admit episode any, encounter any, kind none
  during earlier "Course" through 12 weeks after
  established when assertion = 'Affirmed'
  refuted when assertion = 'Denied'
`;
const SOURCES = { spec: program('spec.ppl'), routes: program('routes.ppl'), periods: PERIODS };

/** A hang is a single read that takes this long. The host is busy, so nothing shorter is asserted. */
const HANG_MS = 30_000;
/** A whole test reads thousands of programs. */
const TEST_MS = 600_000;

/** mulberry32: a small generator with a fixed seed. */
function generator(seed: number) {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const below = (n: number): number => Math.floor(next() * n);
  const pick = <T>(list: readonly T[]): T => list[below(list.length)]!;
  return { below, pick };
}

/** Pieces a hostile text is made of: the words and marks of the language, and characters that are hard to read. */
const WORDS = [
  ...['ppl', '2', 'library', 'version', 'define', 'evidence', 'finding', 'recommendation', 'citation', 'covers', 'undecided'],
  ...['reading', 'event', 'known', 'only', 'one', 'root', 'step', 'choice', 'option', 'group', 'stop', 'recommend', 'sequence'],
  ...['when', 'and', 'or', 'not', 'true', 'false', 'in', 'Interval', 'use', 'latest', 'unit', 'days', 'value', 'at', 'of', 'allergy'],
  ...['null', 'if', 'exists', 'include', 'context', 'function', 'restate', 'all', 'any', 'again'],
  ...['period', 'one for each', 'starts', 'ends on', 'lasts at most', 'check visits', 'during', 'current', 'earlier', 'through', 'before', 'after', 'weeks'],
  ...['definitions', 'definitions {', 'codesystem', 'valueset', 'expansion'],
  ...['"A"', '"B C"', 'name', "'text'", "'1'", '38', '0.5', '`x`'],
  ...['{', '}', '(', ')', '[', ']', ':', ',', '.', '<', '<=', '>', '>=', '=', '!=', '+', '-', '*', '/', '~', '^'],
];
const MARKS = ["'", '"', '`', '\\', '/*', '*/', '//', '\n', '\r\n', '\r', '\t', ' ', '\\u', '\\uD800', '\\n'];
const ODD = ['\u0000', '\u0007', '\u200b', '\u202e', '\ufeff', '\u00a0', 'é', 'e\u0301', '漢', '😀', '\ud800', '\udc00', '\u2028', '§'];
const PIECES = [...WORDS, ...WORDS, ...MARKS, ...MARKS, ...ODD];

/** Reads `text`, and fails with the text itself if the read throws or takes as long as a hang. */
function read(text: string): ReturnType<typeof parseProgram> {
  const started = performance.now();
  let result: ReturnType<typeof parseProgram>;
  try {
    result = parseProgram(text, 'x.ppl');
  } catch (error) {
    throw new Error(`parseProgram threw ${String(error)} on ${JSON.stringify(text)}`);
  }
  const took = performance.now() - started;
  if (took >= HANG_MS) throw new Error(`parseProgram took ${took} ms on ${JSON.stringify(text)}`);
  // What comes back is always usable: a tree with no error, or no tree and at least one diagnostic with a position.
  if (result.tree === null && result.diagnostics.length === 0) throw new Error(`no tree and no diagnostic for ${JSON.stringify(text)}`);
  for (const d of result.diagnostics) {
    if (!(d.span.start.line >= 1 && d.span.start.column >= 1 && d.message.length > 0)) throw new Error(`bad diagnostic ${JSON.stringify(d)} for ${JSON.stringify(text)}`);
  }
  return result;
}

describe.each(Object.entries(SOURCES))('the %s program', (_name, source) => {
  it('is read without a diagnostic', () => {
    expect(read(source).diagnostics).toEqual([]);
  });

  it(
    'never throws or hangs on any prefix',
    () => {
      const characters = [...source];
      for (let length = 0; length <= characters.length; length += 1) read(characters.slice(0, length).join(''));
      // Cut in the middle of a UTF-16 pair as well.
      for (let length = 0; length <= source.length; length += 97) read(source.slice(0, length));
    },
    TEST_MS,
  );

  it(
    'never throws or hangs on 2,000 random edits',
    () => {
      const random = generator(0x50504c31);
      let changed = 0;
      for (let i = 0; i < 2_000; i += 1) {
        let text = source;
        // One to three edits: delete a stretch, insert a piece, replace a stretch, or repeat a stretch.
        for (let edits = 1 + random.below(3); edits > 0; edits -= 1) {
          const at = random.below(text.length + 1);
          const length = random.below(12);
          const kind = random.below(4);
          if (kind === 0) text = text.slice(0, at) + text.slice(at + length);
          else if (kind === 1) text = text.slice(0, at) + random.pick(PIECES) + text.slice(at);
          else if (kind === 2) text = text.slice(0, at) + random.pick(PIECES) + text.slice(at + length);
          else text = text.slice(0, at) + text.slice(at, at + 40).repeat(1 + random.below(3)) + text.slice(at);
        }
        if (read(text).diagnostics.length > 0) changed += 1;
      }
      // The edits are real damage: most of them must be noticed.
      expect(changed).toBeGreaterThan(1_000);
    },
    TEST_MS,
  );
});

describe('random strings', () => {
  it(
    'never throw or hang: 2,000 strings of words, marks and odd characters',
    () => {
      const random = generator(0x50504c32);
      let withTree = 0;
      for (let i = 0; i < 2_000; i += 1) {
        const parts: string[] = i % 2 === 0 ? [] : ["ppl 2\nlibrary X version '1'\n"];
        for (let n = random.below(60); n > 0; n -= 1) parts.push(random.pick(PIECES), random.below(3) === 0 ? '' : ' ');
        if (read(parts.join('')).tree !== null) withTree += 1;
      }
      // Random text is almost never a program.
      expect(withTree).toBeLessThan(200);
    },
    TEST_MS,
  );

  it(
    'never throw or hang: long runs of one mark',
    () => {
      for (const mark of [...MARKS, ...ODD, '(', '{', '[', 'not ', '"A" and ', "'a' ", '"', "''", '/*/', '.']) {
        read(mark.repeat(3_000));
        read(`ppl 2\nlibrary X version '1'\ndefine "D": ${mark.repeat(3_000)}`);
      }
    },
    TEST_MS,
  );

  /** Characters the source checks refuse (P1.2, widened by P1.10 to the kinds of R-LANG-7). */
  const REFUSED = /(?! )[\p{Cc}\p{Cf}\p{Zs}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800\ud800-\udfff]/gu;
  /** Text for the inside of a string: anything but a line break, the closing mark and a backslash. */
  const inside = (random: ReturnType<typeof generator>, mark: string): string => {
    const parts: string[] = [];
    for (let n = 1 + random.below(8); n > 0; n -= 1) parts.push(random.pick(PIECES));
    return parts.join(' ').replace(/[\r\n\u2028\\]/g, ' ').split(mark).join(' ').replace(REFUSED, '?');
  };
  const HEADER = "ppl 2\nlibrary X version '1'\n";
  const UNCLOSED = 'This text is not closed before the end of its line. Text and quoted names must stay on one line; write \\n for a line break.';

  it(
    'give exactly one error for text that ends at a line break inside it [PSC A15]',
    () => {
      const random = generator(0x50504c33);
      for (let i = 0; i < 500; i += 1) {
        const lineBreak = random.pick(['\n', '\r\n']);
        const body = `define "A": true${lineBreak}  rationale '${inside(random, "'")}${lineBreak}define "B": true${lineBreak}`;
        const { tree, diagnostics } = read(HEADER + body);
        expect(tree).toBeNull();
        // The text is closed where its line ends, so nothing after it is misread and nothing else is reported.
        expect(diagnostics.map((d) => [d.code, d.span.start.line, d.span.start.column, d.span.end.column, d.rule, d.message])).toEqual([['SYNTAX_ERROR', 4, 13, 14, 'A', UNCLOSED]]);
      }
    },
    TEST_MS,
  );

  it(
    'give exactly one error for a quoted name that ends at a line break inside it [PSC A15]',
    () => {
      const random = generator(0x50504c34);
      for (let i = 0; i < 500; i += 1) {
        const lineBreak = random.pick(['\n', '\r\n']);
        const body = `define "A": "${inside(random, '"')}${lineBreak}define "B": true${lineBreak}`;
        const { tree, diagnostics } = read(HEADER + body);
        expect(tree).toBeNull();
        expect(diagnostics.map((d) => [d.code, d.span.start.line, d.span.start.column, d.span.end.column, d.message])).toEqual([['SYNTAX_ERROR', 3, 13, 14, UNCLOSED]]);
      }
    },
    TEST_MS,
  );

  it(
    'report the unclosed mark exactly once when what is inside it is anything at all',
    () => {
      const random = generator(0x50504c35);
      for (let i = 0; i < 1_000; i += 1) {
        const mark = random.pick(["'", '"', '`']);
        const parts: string[] = [];
        for (let n = random.below(8); n > 0; n -= 1) parts.push(random.pick(PIECES));
        // One line: no line break and no closing mark inside, and none of the characters the source checks refuse
        // first, which end the read before any text is looked at. Backslashes and comment marks stay.
        const content = parts.join(' ').replace(/[\r\n\u2028]/g, ' ').split(mark).join(' ').replace(REFUSED, '?');
        const { diagnostics } = read(`${HEADER}define "A": true\n  rationale ${mark}${content}\ndefine "B": true\n`);
        // A name where text belongs is a second mistake of its own, so only the unclosed mark is counted here.
        const unclosed = diagnostics.filter((d) => d.message === UNCLOSED);
        expect(unclosed.map((d) => [d.span.start.line, d.span.start.column])).toEqual([[4, 13]]);
      }
    },
    TEST_MS,
  );
});

describe('a very long condition (review focus 1)', () => {
  it(
    'gives one node with 5,000 parts for a chain of 5,000 and terms',
    () => {
      const chain = Array.from({ length: 5_000 }, (_, i) => `"N${i}"`).join(' and ');
      const { tree, diagnostics } = read(`ppl 2\nlibrary X version '1'\ndefine "D": ${chain}\n`);
      expect(diagnostics).toEqual([]);
      const { condition } = tree!.statements[0] as DefineNode;
      expect(condition.kind).toBe('and');
      expect(condition.kind === 'and' && condition.parts.length).toBe(5_000);
      expect(tree!.statements).toHaveLength(1);
    },
    TEST_MS,
  );

  it(
    'reads the same chain with or, on many lines, and with one term damaged',
    () => {
      const terms = Array.from({ length: 5_000 }, (_, i) => `"N${i}"`);
      const many = read(`ppl 2\nlibrary X version '1'\ndefine "D":\n  ${terms.join('\n  or ')}\n`);
      const node = (many.tree!.statements[0] as DefineNode).condition;
      expect(node.kind === 'or' && node.parts.length).toBe(5_000);
      terms[4_000] = 'and';
      const damaged = read(`ppl 2\nlibrary X version '1'\ndefine "D": ${terms.join(' and ')}\n`);
      expect(damaged.tree).toBeNull();
      expect(damaged.diagnostics).toHaveLength(1);
    },
    TEST_MS,
  );
});
