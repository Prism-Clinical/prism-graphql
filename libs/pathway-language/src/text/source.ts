import type { PplCode, PplDiagnostic } from './diagnostic';

export const MAX_SOURCE_BYTES = 131_072;
export const MAX_NESTING = 64;
const MAX_CHARACTER_DIAGNOSTICS = 100;

/**
 * Control characters, the characters that change text direction, and the zero-width characters (zero-width space,
 * non-joiner and joiner, word joiner, and a byte-order mark that is not the first character). Tab and line ends are
 * let through below. The zero-width ones are not on the P1.2 card; they were added on 2026-12-30 because they are
 * just as invisible.
 */
const HIDDEN = /[\p{Cc}\p{Bidi_Control}\u200B-\u200D\u2060\uFEFF]/u;
const WORD = /[A-Za-z_][A-Za-z0-9_]*/y;

const hex = (unit: number) => `U+${unit.toString(16).toUpperCase().padStart(4, '0')}`;

/** A string, quoted name or block comment that is still open where it has to end. */
export interface Unclosed {
  /** The mark that opened it. */
  readonly mark: "'" | '"' | '`' | '/*';
  /** Position of that mark. */
  readonly line: number;
  readonly column: number;
  /** Index in the source text where the closing mark is missing: the end of the line, or of the text for a comment. */
  readonly offset: number;
  /** True when the text before `offset` ends in a backslash that would escape a closing mark. */
  readonly escaped: boolean;
}

/**
 * Checks run on the raw text before parsing (R-LANG-7). Any error stops the parse. Programs and case files get
 * exactly the same checks (R-CASE-12). One pass, no recursion, never throws.
 *
 * Positions: a leading byte-order mark is skipped and not counted; `\n` and `\r\n` each end one line; columns
 * count Unicode characters. A span's `end` is the position just after its last character.
 *
 * Only the first 131,072 characters of an oversized file are examined, so the work and the number of diagnostics
 * are bounded whatever the input.
 */
export function checkSource(sourceText: string, fileName: string): readonly PplDiagnostic[] {
  return scanSource(sourceText, fileName).diagnostics;
}

/**
 * The scan behind `checkSource`. It also says where strings, quoted names and comments are left open, so that the
 * parser ends them at exactly the place this scan did (R-LANG-15).
 */
export function scanSource(
  sourceText: string,
  fileName: string,
): { readonly diagnostics: readonly PplDiagnostic[]; readonly unclosed: readonly Unclosed[] } {
  const unclosed: Unclosed[] = [];
  let opened = { line: 1, column: 1 };
  const diagnostics: PplDiagnostic[] = [];
  // Hidden characters and halves of character pairs are listed one by one up to this many. After that one more
  // diagnostic says how many follow, so a file full of them cannot produce a hundred thousand diagnostics.
  let characters = 0;
  let overflow = -1;
  const report = (code: PplCode, line: number, column: number, length: number, message: string): void => {
    if (code === 'HIDDEN_CHARACTER' || code === 'SOURCE_ENCODING') {
      characters += 1;
      if (characters > MAX_CHARACTER_DIAGNOSTICS + 1) return;
      if (characters === MAX_CHARACTER_DIAGNOSTICS + 1) overflow = diagnostics.length;
    }
    diagnostics.push({
      code,
      severity: 'error',
      span: { file: fileName, start: { line, column }, end: { line, column: column + length } },
      rule: null,
      message,
    });
  };

  const bytes = Buffer.byteLength(sourceText, 'utf8');
  if (bytes > MAX_SOURCE_BYTES) {
    report('SOURCE_TOO_LARGE', 1, 1, 0, `The file is ${bytes} bytes. The limit is ${MAX_SOURCE_BYTES} bytes.`);
  }

  const end = Math.min(sourceText.length, MAX_SOURCE_BYTES);
  let i = sourceText.charCodeAt(0) === 0xfeff ? 1 : 0;
  let line = 1;
  let column = 1;

  // '' is code; otherwise the opening mark of the comment, string or quoted name being read.
  let inside: '' | '//' | '/*' | "'" | '"' | '`' = '';
  let escaped = false;

  // Depth = every open parenthesis, brace or square bracket, each with the `not`s directly before it, plus the current run of `not`.
  // That is how deep the parser recurses. `open` never grows past MAX_NESTING + 1 entries.
  const open: number[] = [];
  let openDepth = 0;
  let run = 0;
  let tooDeep = false;
  const deeper = (length: number): void => {
    if (openDepth + run > MAX_NESTING) {
      tooDeep = true;
      report('NESTING_TOO_DEEP', line, column, length, `Parentheses, brackets, braces and 'not' are nested more than ${MAX_NESTING} deep.`);
    }
  };

  while (i < end) {
    const c = sourceText[i]!;
    const next = sourceText[i + 1];

    if (c === '\n' || (c === '\r' && next === '\n')) {
      if (inside !== '' && inside !== '//' && inside !== '/*') unclosed.push({ mark: inside, ...opened, offset: i, escaped });
      i += c === '\r' ? 2 : 1;
      line += 1;
      column = 1;
      // A line comment ends here. So does a string or quoted name: it may not hold a raw line break (R-LANG-15),
      // and reading continues on the next line.
      if (inside !== '/*') inside = '';
      escaped = false;
      continue;
    }

    const unit = sourceText.charCodeAt(i);
    let width = 1;
    if (unit >= 0xd800 && unit <= 0xdbff && next !== undefined && next >= '\uDC00' && next <= '\uDFFF') {
      width = 2;
    } else if (unit >= 0xd800 && unit <= 0xdfff) {
      report('SOURCE_ENCODING', line, column, 1, `${hex(unit)} is half of a character pair, so the file is not valid Unicode text.`);
    } else if (c !== '\t' && HIDDEN.test(c)) {
      report(
        'HIDDEN_CHARACTER',
        line,
        column,
        1,
        `Hidden character ${hex(unit)} is not allowed.`,
      );
    }

    if (inside === '/*') {
      if (c === '*' && next === '/') {
        inside = '';
        width = 2;
      }
    } else if (inside === '//') {
      // Runs to the end of the line.
    } else if (inside !== '') {
      if (escaped) escaped = false;
      else if (c === '\\') escaped = true;
      else if (c === inside) inside = '';
    } else if (c === '/' && (next === '/' || next === '*')) {
      inside = next === '/' ? '//' : '/*';
      opened = { line, column };
      width = 2;
    } else if (c === "'" || c === '"' || c === '`') {
      inside = c;
      opened = { line, column };
      run = 0;
    } else if (c !== ' ' && c !== '\t' && !tooDeep) {
      WORD.lastIndex = i;
      const word = WORD.exec(sourceText)?.[0];
      if (word === 'not') {
        run += 1;
        deeper(word.length);
      } else if (c === '(' || c === '{' || c === '[') {
        open.push(run + 1);
        openDepth += run + 1;
        run = 0;
        deeper(1);
      } else {
        if (c === ')' || c === '}' || c === ']') openDepth -= open.pop() ?? 0;
        run = 0;
      }
      if (word !== undefined) width = word.length;
    }

    i += width;
    column += width === 2 && unit >= 0xd800 ? 1 : width;
  }

  if (inside !== '' && inside !== '//') unclosed.push({ mark: inside, ...opened, offset: end, escaped });
  if (overflow >= 0) {
    const more = characters - MAX_CHARACTER_DIAGNOSTICS;
    const message = `This file has ${more} more hidden or invalid character${more === 1 ? '' : 's'}, from here on. They are not listed one by one.`;
    diagnostics[overflow] = { ...diagnostics[overflow]!, message };
  }
  return { diagnostics, unclosed };
}
