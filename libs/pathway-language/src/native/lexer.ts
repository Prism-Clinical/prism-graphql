/**
 * EXPERIMENTAL, NONCLINICAL. Native PPL lexer (AV-B1a), PROVISIONAL on D-AV-02 (proposed, not approved).
 *
 * Implements AV-A2a §3 (E rules), §4 (V rules) and §5 (L rules) for `ppl-1` / `ppl-core-v0`:
 * bytes in, tokens with exact spans or one lexical diagnostic out. Pure and deterministic: no I/O, no
 * global state, no clinical concepts, no parsing. Phases run in AV-A2a's order (E1, E2, V1–V4, then
 * the left-to-right L scan, then L8 over the finished token list); the first violation is the only
 * diagnostic, and a failed input yields no tokens.
 *
 * Positions follow ./span (AV-A2a §5.6). Diagnostic spans follow the provisional convention of
 * artifacts/AV-B1a.md §3; AV-A2b owns the final diagnostic model.
 */
import type { Position, Span } from './span';

export type { Position, Span } from './span';

// Repair 1 (review 58e36610, F1): the lexer reads only module-private values. A CommonJS caller can
// reassign or mutate what it imports; that changes what it sees, never what the lexer does.

/** AV-A2a E1: at most this many bytes, counted on the raw input including any byte-order mark. */
const LIMIT = 131072;
export const MAX_SOURCE_BYTES = LIMIT;

const WORDS: readonly string[] = Object.freeze(
  (
    'action admit affirmed all always and answer any as assertion assessment by capabilities cites code codes ' +
    'concept contains contract corrections covers denied encounter end episode establishes evaluation every ' +
    'evidence exclusions explains file finding from heading holds in indicated is kind label language line lines ' +
    'means must no nonclinical none not of one only or overlap package patient policy predicate prerequisites ' +
    'program prompt provider query quote rationale recommendation records reference refutes result review safety ' +
    'same scope set sha256 source sources state status subject systems text that this to type undecided ' +
    'unresolved urgency value when yes'
  ).split(' '),
);
/** Recognition set; private, built once, never exposed. */
const RESERVED: ReadonlySet<string> = new Set(WORDS);
/** AV-A2a §5.4: the 94 reserved words (the lower-case words of grammar.ebnf SYNTAX), for inspection; frozen. */
export const RESERVED_WORDS: readonly string[] = WORDS;

export type TokenKind = 'RESERVED' | 'NAME' | 'INTEGER' | 'STRING' | 'PUNCTUATION';

export interface Token {
  readonly kind: TokenKind;
  /** The exact source text (a STRING keeps its quotes and escapes as written). */
  readonly text: string;
  /** A STRING's value with escapes replaced; for every other kind, the text. */
  readonly value: string;
  readonly span: Span;
}

export type LexCode = 'E1' | 'E2' | 'V1' | 'V2' | 'V3' | 'V4' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L7' | 'L8' | 'L9';

export interface LexDiagnostic {
  readonly phase: 'E' | 'V' | 'L';
  readonly code: LexCode;
  readonly message: string;
  readonly span: Span;
}

export interface LexResult {
  readonly tokens: readonly Token[];
  readonly diagnostics: readonly LexDiagnostic[];
}

const MESSAGES: Record<LexCode, string> = {
  E1: `file exceeds ${LIMIT} bytes`,
  E2: 'file is not valid UTF-8',
  V1: 'line 1 must be `language` followed by a version',
  V2: 'unsupported language version (expected ppl-1)',
  V3: 'line 2 must be `capabilities` followed by a profile',
  V4: 'unsupported capability profile (expected ppl-core-v0)',
  L1: 'character not allowed outside strings and comments',
  L2: 'carriage return not followed by a line feed',
  L3: 'invisible or control character must be written as an escape',
  L4: 'unknown escape',
  L5: 'invalid \\u{…} escape',
  L6: 'string not closed on its line',
  L7: 'tokens must be separated by whitespace',
  L8: 'reserved word used as a name',
  L9: 'integer has more than 15 digits',
};

class Failure {
  constructor(
    readonly code: LexCode,
    readonly start: Position,
    readonly end: Position,
  ) {}
}
const pos = (line: number, column: number): Position => ({ line, column });
const fail = (code: LexCode, line: number, c1: number, c2: number = c1, l2: number = line): Failure =>
  new Failure(code, pos(line, c1), pos(l2, c2));

const LF = 0x0a;
const CR = 0x0d;
const TAB = 0x09;
const SP = 0x20;
const QUOTE = 0x22;
const HASH = 0x23;
const BACKSLASH = 0x5c;
const BOM = 0xfeff;

/** AV-A2a grammar.ebnf VISIBLE: everything except these ranges. */
const INVISIBLE: readonly (readonly [number, number])[] = [
  [0x0, 0x1f], [0x7f, 0xa0], [0xad, 0xad], [0x61c, 0x61c], [0x1680, 0x1680], [0x180e, 0x180e], [0x2000, 0x200f],
  [0x2028, 0x202f], [0x205f, 0x206f], [0x3000, 0x3000], [0xfeff, 0xfeff], [0xfff9, 0xffff], [0xe0000, 0xe007f],
];
const visible = (c: number): boolean => !INVISIBLE.some(([a, b]) => c >= a && c <= b);
const isLetter = (c: number | undefined): boolean => c !== undefined && ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a));
const isDigit = (c: number | undefined): boolean => c !== undefined && c >= 0x30 && c <= 0x39;
const isAlnum = (c: number | undefined): boolean => isLetter(c) || isDigit(c);
const isHex = (c: number | undefined): boolean =>
  isDigit(c) || (c !== undefined && ((c >= 0x41 && c <= 0x46) || (c >= 0x61 && c <= 0x66)));
const isPunct = (c: number): boolean => c === 0x28 || c === 0x29 || c === 0x2c || c === 0x2b;
const isNameSep = (c: number | undefined): boolean => c === 0x2e || c === 0x5f || c === 0x2f || c === 0x40 || c === 0x2d;
const endsLine = (c: number | undefined): boolean => c === undefined || c === LF || c === CR;

/** Code points [a, b) as a string, in chunks so a long string never exceeds the argument limit. */
function text(cps: readonly number[], a: number, b: number): string {
  let s = '';
  for (let k = a; k < b; k += 4096) s += String.fromCodePoint(...cps.slice(k, Math.min(b, k + 4096)));
  return s;
}

/** RFC 3629 UTF-8: the scalar values, and the offset of the first invalid sequence (-1 if none). */
function decodeUtf8(b: Uint8Array): { cps: number[]; bad: number } {
  const cps: number[] = [];
  let i = 0;
  while (i < b.length) {
    const b0 = b[i]!;
    if (b0 < 0x80) {
      cps.push(b0);
      i++;
      continue;
    }
    let need: number;
    let cp: number;
    let min: number;
    if (b0 >= 0xc0 && b0 <= 0xdf) [need, cp, min] = [1, b0 & 0x1f, 0x80];
    else if (b0 >= 0xe0 && b0 <= 0xef) [need, cp, min] = [2, b0 & 0x0f, 0x800];
    else if (b0 >= 0xf0 && b0 <= 0xf7) [need, cp, min] = [3, b0 & 0x07, 0x10000];
    else return { cps, bad: i };
    for (let k = 1; k <= need; k++) {
      const x = b[i + k];
      if (x === undefined || (x & 0xc0) !== 0x80) return { cps, bad: i };
      cp = (cp << 6) | (x & 0x3f);
    }
    if (cp < min || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff)) return { cps, bad: i };
    cps.push(cp);
    i += need + 1;
  }
  return { cps, bad: -1 };
}

/** AV-A2a L8: phrases after which a reserved word is "reserved word used as a name". */
const INTRO: readonly (readonly string[])[] = [
  ['package'], ['reference'], ['value', 'set'], ['program', 'scope'], ['evidence', 'query'], ['predicate'],
  ['finding'], ['recommendation'], ['undecided'], ['evidence', 'value', 'of'],
];
/** True only for the reserved-word token w: never a STRING, NAME, INTEGER or punctuation with that text. */
const isWord = (t: Token | undefined, w: string): boolean => t !== undefined && t.kind === 'RESERVED' && t.value === w;

/** Line `lineNo` of cps occupies [start, end); returns the start of the next line, or -1 if none. */
function lineEnd(cps: readonly number[], start: number): { end: number; next: number } {
  let k = start;
  while (k < cps.length && cps[k] !== LF) k++;
  if (k === cps.length) return { end: k, next: -1 };
  return { end: k > start && cps[k - 1] === CR ? k - 1 : k, next: k + 1 };
}

/**
 * AV-A2a V1–V4: `keyword`, spaces or tabs, a word without whitespace, optional spaces or tabs.
 * Whitespace is AV-A2a's (space, tab, and the CR of a line end); any other character belongs to the word.
 */
function headerLine(cps: readonly number[], lineNo: number, start: number, end: number, keyword: string, expected: string,
  lineCode: LexCode, wordCode: LexCode): void {
  const whole = () => (end > start ? fail(lineCode, lineNo, 1, end - start) : fail(lineCode, lineNo, 1));
  const blank = (c: number | undefined) => c === SP || c === TAB;
  if (text(cps, start, Math.min(end, start + keyword.length)) !== keyword) throw whole();
  let k = start + keyword.length;
  if (k >= end || !blank(cps[k])) throw whole();
  while (k < end && blank(cps[k])) k++;
  const w0 = k;
  while (k < end && !blank(cps[k]) && cps[k] !== CR) k++;
  const w1 = k;
  while (k < end && blank(cps[k])) k++;
  if (w1 === w0 || k !== end) throw whole();
  if (text(cps, w0, w1) !== expected) throw fail(wordCode, lineNo, w0 - start + 1, w1 - start);
}

function lex(source: Uint8Array, file: string): Token[] | Failure {
  // E1, before decoding
  if (source.length > LIMIT) return fail('E1', 1, 1);
  // E2, E3
  const decoded = decodeUtf8(source);
  const skip = decoded.cps[0] === BOM ? 1 : 0;
  if (decoded.bad >= 0) {
    let line = 1;
    let col = 1;
    for (let k = skip; k < decoded.cps.length; k++) {
      if (decoded.cps[k] === LF) [line, col] = [line + 1, 1];
      else col++;
    }
    return fail('E2', line, col);
  }
  const cps = skip ? decoded.cps.slice(1) : decoded.cps;
  const n = cps.length;

  // V1–V4, read before tokenizing
  const l1 = lineEnd(cps, 0);
  headerLine(cps, 1, 0, l1.end, 'language', 'ppl-1', 'V1', 'V2');
  const l2 = l1.next < 0 ? { end: n, start: n } : { ...lineEnd(cps, l1.next), start: l1.next };
  headerLine(cps, 2, l2.start, l2.end, 'capabilities', 'ppl-core-v0', 'V3', 'V4');

  // L1–L7, L9: one left-to-right scan; the header lines are ordinary tokens
  const tokens: Token[] = [];
  let i = 0;
  let line = 1;
  let col = 1;
  let sep = true; // whitespace, a line start or the start of the file precedes
  let afterPunct = false;
  const push = (kind: TokenKind, a: number, b: number, c1: number, c2: number, value?: string) => {
    const t = text(cps, a, b);
    tokens.push({ kind, text: t, value: value ?? t, span: { file, start: pos(line, c1), end: pos(line, c2) } });
  };
  while (i < n) {
    const c = cps[i]!;
    if (c === SP || c === TAB) {
      i++;
      col++;
      sep = true;
      continue;
    }
    if (c === LF) {
      i++;
      line++;
      col = 1;
      sep = true;
      continue;
    }
    if (c === CR) {
      if (cps[i + 1] !== LF) return fail('L2', line, col);
      i += 2;
      line++;
      col = 1;
      sep = true;
      continue;
    }
    if (c === HASH) {
      if (!sep) return fail('L7', line, col);
      i++;
      col++;
      while (i < n && cps[i] !== LF && cps[i] !== CR) {
        if (cps[i] !== TAB && !visible(cps[i]!)) return fail('L3', line, col);
        i++;
        col++;
      }
      continue;
    }
    if (isPunct(c)) {
      push('PUNCTUATION', i, i + 1, col, col);
      i++;
      col++;
      sep = false;
      afterPunct = true;
      continue;
    }
    const startsToken = c === QUOTE || isLetter(c) || (c >= 0x31 && c <= 0x39);
    if (!startsToken) return fail('L1', line, col);
    if (!sep && !afterPunct) return fail('L7', line, col);
    let j = i + 1;
    let cc = col + 1;
    if (c === QUOTE) {
      const value: number[] = [];
      for (;;) {
        const d = cps[j];
        if (d === undefined || d === LF || (d === CR && cps[j + 1] === LF)) return fail('L6', line, col, cc - 1);
        if (d === CR) return fail('L2', line, cc);
        if (d === QUOTE) {
          j++;
          cc++;
          break;
        }
        if (d === BACKSLASH) {
          const e = cps[j + 1];
          if (e === QUOTE || e === BACKSLASH) value.push(e);
          else if (e === 0x6e) value.push(LF);
          else if (e === 0x74) value.push(TAB);
          else if (e === 0x75) {
            let k = j + 2;
            let kc = cc + 2;
            if (cps[k] !== 0x7b) return fail('L5', line, cc, endsLine(cps[k]) ? kc - 1 : kc);
            k++;
            kc++;
            const d0 = k;
            while (isHex(cps[k])) {
              k++;
              kc++;
            }
            if (cps[k] !== 0x7d) return fail('L5', line, cc, endsLine(cps[k]) ? kc - 1 : kc);
            const digits = k - d0;
            const v = digits >= 1 && digits <= 6 ? parseInt(text(cps, d0, k), 16) : -1;
            if (v < 0 || v > 0x10ffff || (v >= 0xd800 && v <= 0xdfff)) return fail('L5', line, cc, kc);
            value.push(v);
            j = k + 1;
            cc = kc + 1;
            continue;
          } else return fail('L4', line, cc, endsLine(e) ? cc : cc + 1);
          j += 2;
          cc += 2;
          continue;
        }
        if (!visible(d)) return fail('L3', line, cc);
        value.push(d);
        j++;
        cc++;
      }
      push('STRING', i, j, col, cc - 1, text(value, 0, value.length));
    } else if (isLetter(c)) {
      for (;;) {
        while (isAlnum(cps[j])) {
          j++;
          cc++;
        }
        if (!(isNameSep(cps[j]) && isAlnum(cps[j + 1]))) break;
        j++;
        cc++;
      }
      const t = text(cps, i, j);
      push(RESERVED.has(t) ? 'RESERVED' : 'NAME', i, j, col, cc - 1);
    } else {
      while (isDigit(cps[j])) {
        j++;
        cc++;
      }
      if (j - i > 15) return fail('L9', line, col, cc - 1);
      push('INTEGER', i, j, col, cc - 1);
    }
    i = j;
    col = cc;
    sep = false;
    afterPunct = false;
  }

  // L8, after the whole file has tokenized; phrases and exceptions match reserved-word tokens only
  for (let idx = 0; idx < tokens.length; idx++) {
    const t = tokens[idx]!;
    if (t.kind !== 'RESERVED') continue;
    for (const seq of INTRO) {
      const from = idx - seq.length;
      if (from < 0 || !seq.every((w, m) => isWord(tokens[from + m], w))) continue;
      const prev = tokens[from - 1];
      if (isWord(prev, 'end')) continue;
      if (seq[0] === 'program' && isWord(prev, 'in')) continue;
      if (seq[0] === 'undecided' && t.value === 'cites') continue;
      return new Failure('L8', t.span.start, t.span.end);
    }
  }
  return tokens;
}

/**
 * Tokenizes one native PPL file. `source` is the raw file content (it is only read); `file` is copied
 * into every span. Returns the tokens and no diagnostics, or no tokens and the first diagnostic.
 */
export function lexNative(source: Uint8Array, file: string): LexResult {
  let out: Token[] | Failure;
  try {
    out = lex(source, file);
  } catch (e) {
    if (!(e instanceof Failure)) throw e;
    out = e;
  }
  if (out instanceof Failure) {
    const diagnostic: LexDiagnostic = {
      phase: out.code[0] as 'E' | 'V' | 'L',
      code: out.code,
      message: MESSAGES[out.code],
      span: { file, start: out.start, end: out.end },
    };
    return { tokens: [], diagnostics: [diagnostic] };
  }
  return { tokens: out, diagnostics: [] };
}
