import { checkSource } from '../../text/source';

const codes = (text: string, file = 'x.ppl') => checkSource(text, file).map((d) => d.code);
const at = (line: number, column: number) => ({ line, column });

describe('checkSource', () => {
  it('accepts ordinary source, including an empty file', () => {
    expect(checkSource('', 'x.ppl')).toEqual([]);
    expect(checkSource('define "A":\n\tnot ("B" and "C") // é 💊\n', 'x.ppl')).toEqual([]);
  });

  describe('size', () => {
    it('accepts 131,072 bytes and rejects 131,073', () => {
      expect(codes('a'.repeat(131_072))).toEqual([]);
      expect(codes('a'.repeat(131_073))).toEqual(['SOURCE_TOO_LARGE']);
    });

    it('counts UTF-8 bytes, not characters', () => {
      expect(codes('é'.repeat(65_536))).toEqual([]);
      expect(codes(`${'é'.repeat(65_536)}a`)).toEqual(['SOURCE_TOO_LARGE']);
    });

    it('reports a bounded number of problems for a huge hostile file', () => {
      const diagnostics = checkSource('\u202E'.repeat(2_000_000), 'x.ppl');
      expect(diagnostics[0]!.code).toBe('SOURCE_TOO_LARGE');
      expect(diagnostics.length).toBeLessThanOrEqual(131_073);
    }, 30_000);
  });

  describe('nesting', () => {
    const deep = (open: string, close: string, n: number) => `define "A": ${open.repeat(n)}"B"${close.repeat(n)}\n`;

    it.each([
      ['(', ')'],
      ['not ', ''],
    ])('accepts depth 64 and rejects 65 for %p', (open, close) => {
      expect(codes(deep(open, close, 64))).toEqual([]);
      expect(codes(deep(open, close, 65))).toEqual(['NESTING_TOO_DEEP']);
    });

    it('accepts depth 64 and rejects 65 for braces', () => {
      expect(codes(`${'{'.repeat(64)}${'}'.repeat(64)}`)).toEqual([]);
      expect(codes(`${'{'.repeat(65)}${'}'.repeat(65)}`)).toEqual(['NESTING_TOO_DEEP']);
    });

    it('reports the position of the 65th level', () => {
      const [d, ...rest] = checkSource(`${'('.repeat(65)}"B"${')'.repeat(65)}`, 'x.ppl');
      expect(rest).toEqual([]);
      expect(d).toMatchObject({
        code: 'NESTING_TOO_DEEP',
        severity: 'error',
        rule: null,
        span: { file: 'x.ppl', start: at(1, 65), end: at(1, 66) },
      });
      const [n] = checkSource(`define "A":\n  ${'not '.repeat(65)}"B"`, 'x.ppl');
      expect(n!.span).toEqual({ file: 'x.ppl', start: at(2, 3 + 64 * 4), end: at(2, 6 + 64 * 4) });
    });

    it('counts the square bracket of an interval', () => {
      const intervals = (n: number) => `define "A": ${'Interval['.repeat(n)}1${']'.repeat(n)}\n`;
      expect(codes(intervals(64))).toEqual([]);
      expect(codes(intervals(65))).toEqual(['NESTING_TOO_DEEP']);
    });

    it('gives one nesting error and no crash for tens of thousands of nots', () => {
      // 40,000 nots cannot fit in 131,072 bytes, so that file is also too large. 30,000 fit.
      expect(codes(`define "A": ${'not '.repeat(30_000)}"B"`)).toEqual(['NESTING_TOO_DEEP']);
      expect(codes(`define "A": ${'not\n'.repeat(30_000)}"B"`)).toEqual(['NESTING_TOO_DEEP']);
      expect(codes(`define "A": ${'not '.repeat(40_000)}"B"`)).toEqual(['SOURCE_TOO_LARGE', 'NESTING_TOO_DEEP']);
    }, 30_000);

    it('counts nots that are still open across parentheses', () => {
      // 33 x "not (" nests the parser 66 deep although no run of nots is longer than one.
      expect(codes(deep('not (', ')', 33))).toEqual(['NESTING_TOO_DEEP']);
      // Runs separated by other words do not add up.
      expect(codes(`define "A": ${`${'not '.repeat(40)}"B" and `.repeat(5)}"C"`)).toEqual([]);
      // Closed parentheses do not add up.
      expect(codes(`define "A": ${'("B") and '.repeat(100)}"C"`)).toEqual([]);
    });

    it('ignores strings, quoted names and comments', () => {
      const p = '('.repeat(70);
      expect(codes(`'${p}' "${p}" \`${p}\` // ${p}\n/* ${p}\n${p} */ 'it\\'s ${p}' "a\\"${p}"`)).toEqual([]);
      expect(codes(`/* not */ ${'not /* ( */ '.repeat(64)}"B"`)).toEqual([]);
      expect(codes(`${'not // (\n'.repeat(65)}"B"`)).toEqual(['NESTING_TOO_DEEP']);
    });

    it('does not let a string run past the end of its line', () => {
      // R-LANG-15: reading continues on the next line, so these parentheses are code.
      expect(codes(`'open\n${'('.repeat(65)}`)).toEqual(['NESTING_TOO_DEEP']);
    });

    it('does not treat words that contain "not" as not', () => {
      expect(codes(`${'notable '.repeat(70)}${'knot '.repeat(70)}${'not_ '.repeat(70)}`)).toEqual([]);
    });
  });

  describe('characters', () => {
    it('rejects U+202E at its exact position', () => {
      expect(checkSource('define "A":\n  "é💊\u202EB"\n', 'x.ppl')).toEqual([
        {
          code: 'HIDDEN_CHARACTER',
          severity: 'error',
          span: { file: 'x.ppl', start: at(2, 6), end: at(2, 7) },
          rule: null,
          message: expect.stringContaining('U+202E'),
        },
      ]);
    });

    it.each([0x00, 0x08, 0x0b, 0x0c, 0x1b, 0x7f, 0x85, 0x061c, 0x200e, 0x200f, 0x202a, 0x202d, 0x2066, 0x2069, 0x200b, 0x200c, 0x200d, 0x2060, 0xfeff])(
      'rejects control, direction-changing or zero-width character %i, also inside strings and comments',
      (cp) => {
        const c = String.fromCodePoint(cp);
        expect(codes(`a${c}b`)).toEqual(['HIDDEN_CHARACTER']);
        expect(codes(`'a${c}b' // ${c}\n/* ${c} */`)).toEqual(['HIDDEN_CHARACTER', 'HIDDEN_CHARACTER', 'HIDDEN_CHARACTER']);
      },
    );

    it('accepts tab and line ends, and rejects a carriage return that is not part of a line end', () => {
      expect(codes('a\tb\nc\r\nd')).toEqual([]);
      expect(checkSource('ab\rc\n', 'x.ppl').map((d) => [d.code, d.span.start])).toEqual([['HIDDEN_CHARACTER', at(1, 3)]]);
    });

    it('rejects a lone surrogate at its exact position, and accepts a pair', () => {
      expect(codes("'💊'")).toEqual([]);
      for (const lone of ['\uD83D', '\uDC8A']) {
        expect(checkSource(`a\n'💊${lone}'`, 'x.ppl')).toEqual([
          expect.objectContaining({ code: 'SOURCE_ENCODING', span: { file: 'x.ppl', start: at(2, 3), end: at(2, 4) } }),
        ]);
      }
    });
  });

  it('skips one leading byte-order mark and rejects a second', () => {
    expect(checkSource('\uFEFF\uFEFFa', 'x.ppl').map((d) => [d.code, d.span.start])).toEqual([['HIDDEN_CHARACTER', at(1, 1)]]);
  });

  describe('same positions', () => {
    const plain = 'define "A":\n  "B\u202E"\n  and\n  "C\uD800"\n';
    const expected = checkSource(plain, 'x.ppl');

    it('has something to compare', () => {
      expect(expected.map((d) => [d.code, d.span.start])).toEqual([
        ['HIDDEN_CHARACTER', at(2, 5)],
        ['SOURCE_ENCODING', at(4, 5)],
      ]);
    });

    it('for Windows line endings', () => {
      expect(checkSource(plain.replace(/\n/g, '\r\n'), 'x.ppl')).toEqual(expected);
    });

    it('for a leading byte-order mark', () => {
      expect(checkSource(`\uFEFF${plain}`, 'x.ppl')).toEqual(expected);
    });
  });

  it('gives a case file the same four errors as a program', () => {
    const bad = `'\u202E' '\uD800' ${'('.repeat(65)}${'a'.repeat(131_072)}`;
    const forProgram = checkSource(bad, 'x.ppl');
    expect(forProgram.map((d) => d.code).sort()).toEqual([
      'HIDDEN_CHARACTER',
      'NESTING_TOO_DEEP',
      'SOURCE_ENCODING',
      'SOURCE_TOO_LARGE',
    ]);
    const strip = (ds: typeof forProgram) => ds.map((d) => ({ ...d, span: { ...d.span, file: '' } }));
    expect(strip(checkSource(bad, 'x.pplcase'))).toEqual(strip(forProgram));
    expect(checkSource(bad, 'x.pplcase').every((d) => d.span.file === 'x.pplcase')).toBe(true);
  });
});
