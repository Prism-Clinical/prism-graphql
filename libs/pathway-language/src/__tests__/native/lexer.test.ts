/**
 * AV-B1a: native PPL lexer and source positions. PROVISIONAL on D-AV-02 (proposed, not approved).
 *
 * Every expected value in this file was written before the lexer existed (expectations commit), from
 * AV-A2a §3–§5 and grammar.ebnf, by hand. Two kinds of data are read from the accepted AV-A2a
 * artifacts instead of being retyped: the predicted phase and rule of AV-A2a's committed cases
 * (expectations.json, expectations-r1.json), and the nine example files. The example kind sequences
 * come from an independent per-line regular-expression oracle written for this slice (artifact
 * AV-B1a.md §4), not from the lexer under test and not from the AV-A2a appendix checker.
 *
 * Diagnostic spans follow the provisional convention of AV-B1a.md §3 (A2b owns the final model).
 */
import { execFileSync } from 'child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import {
  lexNative,
  LexDiagnostic,
  LexResult,
  MAX_SOURCE_BYTES,
  RESERVED_WORDS,
  Token,
  TokenKind,
} from '../../native/lexer';

const FILE = 'test.ppl';
const ROOT = join(__dirname, '..', '..', '..', '..', '..');
const ART = join(ROOT, 'docs/superpowers/records/pathway-language/authoring-validation/artifacts');
const EXDIR = join(ART, 'AV-A2a', 'examples');

// ---------------------------------------------------------------- helpers

const enc = (s: string): Buffer => Buffer.from(s, 'utf8');
const lex = (s: string | Buffer): LexResult => lexNative(typeof s === 'string' ? enc(s) : s, FILE);
const span = (l1: number, c1: number, l2: number = l1, c2: number = c1) => ({
  file: FILE,
  start: { line: l1, column: c1 },
  end: { line: l2, column: c2 },
});
/** A token on one line, columns c1..c2 inclusive. */
const T = (kind: TokenKind, text: string, l: number, c1: number, c2: number, value: string = text) => ({
  kind,
  text,
  value,
  span: span(l, c1, l, c2),
});
const R = (text: string, l: number, c1: number) => T('RESERVED', text, l, c1, c1 + text.length - 1);
const N = (text: string, l: number, c1: number) => T('NAME', text, l, c1, c1 + text.length - 1);
const P = (text: string, l: number, c1: number) => T('PUNCTUATION', text, l, c1, c1);
const strip = (d: LexDiagnostic) => ({ phase: d.phase, code: d.code, span: d.span });
const code = (r: LexResult): string => (r.diagnostics.length === 0 ? 'none' : r.diagnostics.map((d) => d.code).join('+'));

/** Exactly one diagnostic, with this code and span, a non-empty message, and no tokens. */
function expectOnly(r: LexResult, c: string, s: ReturnType<typeof span>): void {
  expect(r.diagnostics.map(strip)).toEqual([{ phase: c[0], code: c, span: s }]);
  expect(r.diagnostics[0]!.message.length).toBeGreaterThan(0);
  expect(r.tokens).toEqual([]);
}
function expectClean(r: LexResult): void {
  expect(r.diagnostics).toEqual([]);
}
const kv = (ts: readonly Token[]) => ts.map((t) => [t.kind, t.value]);

const HEAD = 'language ppl-1\ncapabilities ppl-core-v0\n';
/** AV-A2a Repair 1 base MIND (minimal program, state "Draft"). */
const MIND = HEAD + 'package demo state "Draft" end package\nprogram scope s holds when always end program scope\n';
const L12 = [R('language', 1, 1), N('ppl-1', 1, 10), R('capabilities', 2, 1), N('ppl-core-v0', 2, 14)];
const line4 = (l: number) => [
  R('program', l, 1), R('scope', l, 9), N('s', l, 15), R('holds', l, 17), R('when', l, 23),
  R('always', l, 28), R('end', l, 35), R('program', l, 39), R('scope', l, 47),
];
const MIND_TOKENS = [
  ...L12,
  R('package', 3, 1), N('demo', 3, 9), R('state', 3, 14), T('STRING', '"Draft"', 3, 20, 26, 'Draft'),
  R('end', 3, 28), R('package', 3, 32),
  ...line4(4),
];
/** Header, then `line3` as line 3, then MIND's line 4. */
const with3 = (line3: string) => HEAD + line3 + '\nprogram scope s holds when always end program scope\n';

/** Characters of a decoded line, by Unicode scalar value. */
const scalars = (s: string) => Array.from(s);

// ---------------------------------------------------------------- AV-A2a data

const RESERVED_94 =
  'action admit affirmed all always and answer any as assertion assessment by capabilities cites code codes concept contains contract corrections covers denied encounter end episode establishes evaluation every evidence exclusions explains file finding from heading holds in indicated is kind label language line lines means must no nonclinical none not of one only or overlap package patient policy predicate prerequisites program prompt provider query quote rationale recommendation records reference refutes result review safety same scope set sha256 source sources state status subject systems text that this to type undecided unresolved urgency value when yes'.split(
    ' ',
  );
const FIXED_14 = [
  'ppl-1', 'ppl-core-v0', 'demo-model/DemoAssessment@0.1', 'demo-policy/same-source-amend@1', 'explicit-assertion-v0',
  'ClinicianDocumented', 'PatientReport', 'Affirmed', 'Denied', 'Indeterminate', 'ReportedAssertion', 'Education',
  'clinician_required', 'nonclinical-no-safety-checks@0',
];

const EXAMPLE_FILES = readdirSync(EXDIR).filter((f) => f.endsWith('.ppl')).sort();
const BASE: Record<string, Buffer> = {};
for (const f of EXAMPLE_FILES) BASE[f[0]!] = readFileSync(join(EXDIR, f));
interface Edit { find: string; replace: string; repeat?: { n: number; unit: string; sep: string } }
interface Case { id: string; base: string; edits: Edit[]; transform?: string; phase?: string; at?: string; expect?: unknown; sameTokensAs?: string }
const X = JSON.parse(readFileSync(join(EXDIR, 'expectations.json'), 'utf8')) as { accepted: Case[]; rejected: Case[] };
const X1 = JSON.parse(readFileSync(join(EXDIR, 'expectations-r1.json'), 'utf8')) as {
  bases: Record<string, string>;
  lexical: Case[];
  wide: Case[];
  sweeps: {
    values: { phrases: string[] };
    strings: { positions: { id: string; base: string; find: string; replace: string }[] };
    names: { positions: { id: string; base: string; find: string; replace: string }[]; exceptions: Record<string, unknown> };
  };
};
for (const [k, v] of Object.entries(X1.bases)) BASE[k] = enc(v);

function count(b: Buffer, f: Buffer): number {
  let n = 0;
  for (let i = b.indexOf(f); i >= 0; i = b.indexOf(f, i + 1)) n++;
  return n;
}
function replaceOnce(b: Buffer, find: string, repl: string): Buffer | null {
  const f = enc(find);
  if (count(b, f) !== 1) return null;
  const i = b.indexOf(f);
  return Buffer.concat([b.subarray(0, i), enc(repl), b.subarray(i + f.length)]);
}
/** AV-A2a appendix `transform`, byte for byte (latin1 keeps every byte as one char). */
function transform(b: Buffer, tr: string): Buffer {
  const s = b.toString('latin1');
  const out = (x: string) => Buffer.from(x, 'latin1');
  if (tr === 'collapse-whitespace' || tr === 'strip-indentation') {
    const i1 = s.indexOf('\n');
    const i2 = s.indexOf('\n', i1 + 1);
    let rest = s.slice(i2 + 1).replace(/^[ \t]*#.*$/gm, '');
    rest = tr === 'strip-indentation' ? rest.replace(/^[ \t]+/gm, '') : rest.replace(/[ \t\n]+/g, ' ');
    return out(s.slice(0, i2 + 1) + rest);
  }
  if (tr === 'crlf') return out(s.split('\n').join('\r\n'));
  if (tr === 'bom') return Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), b]);
  if (tr === 'two-boms') return Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf, 0xef, 0xbb, 0xbf]), b]);
  if (tr === 'no-final-newline') return out(s.replace(/\n+$/, ''));
  if (tr.startsWith('pad-to-')) return pad(b, Number(tr.slice(7)));
  if (tr === 'byte-FF-in-label') return out(s.replace('Schematic finding:', 'Schematic \xff finding:'));
  if (tr === 'lone-cr') return out(s.replace('end finding\n', 'end finding\r'));
  throw new Error(tr);
}
/** AV-A2a appendix padding: `# ` + x… + LF appended until the file has exactly n bytes. */
function pad(b: Buffer, n: number): Buffer {
  const r = Buffer.concat([b, enc('# ' + 'x'.repeat(n - b.length - 3) + '\n')]);
  if (r.length !== n) throw new Error('pad');
  return r;
}
function build(c: Case): Buffer | null {
  let b: Buffer | null = BASE[c.base]!;
  for (const e of c.edits) {
    let r = e.replace;
    if (e.repeat) {
      const p = e.repeat;
      const units: string[] = [];
      for (let i = 1; i <= p.n; i++) units.push(p.unit.split('{i}').join(String(i)));
      const joined = units.join(p.sep);
      r = r.replace('%s', () => joined);
    }
    b = replaceOnce(b!, e.find, r);
    if (b === null) return null;
  }
  return c.transform ? transform(b!, c.transform) : b;
}
/** AV-A2a outcome → the lexical outcome: an E, V or L rule, otherwise no lexical diagnostic. */
const lexicalWant = (phase: string | undefined, rule: string | undefined) =>
  phase && 'EVL'.includes(phase) ? rule : 'none';

// ---------------------------------------------------------------- reserved words and kinds

describe('AV-B1a lexer: reserved words and token kinds', () => {
  it('RESERVED_WORDS is exactly the 94 words of AV-A2a §5.4', () => {
    expect(RESERVED_94.length).toBe(94);
    expect([...RESERVED_WORDS].sort()).toEqual([...RESERVED_94].sort());
  });

  it('RESERVED_WORDS equals the lower-case words of grammar.ebnf SYNTAX', () => {
    const g = readFileSync(join(ART, 'AV-A2a', 'grammar.ebnf'), 'utf8');
    const syntax = g.split('/* ===== SYNTAX ===== */')[1]!.replace(/\/\*[\s\S]*?\*\//g, ' ');
    const words = new Set<string>();
    for (const m of syntax.matchAll(/'([^']*)'/g))
      for (const w of m[1]!.split(' ')) if (/^[a-z][a-z0-9]*$/.test(w)) words.add(w);
    expect([...RESERVED_WORDS].sort()).toEqual([...words].sort());
  });

  it('every reserved word lexes as RESERVED, and its capitalized form as NAME', () => {
    for (const w of RESERVED_94) {
      const r = lex(HEAD + w + '\n');
      expectClean(r);
      expect(r.tokens.slice(4)).toEqual([R(w, 3, 1)]);
      const cap = w[0]!.toUpperCase() + w.slice(1);
      expect(lex(HEAD + cap + '\n').tokens.slice(4)).toEqual([N(cap, 3, 1)]);
    }
  });

  it('quoted reserved words and phrases stay STRING tokens (Repair 1 F1)', () => {
    const values = [...RESERVED_94, ...X1.sweeps.values.phrases, 'end finding', 'predicate p.demo'];
    expect(values.length).toBe(94 + 8 + 2);
    for (const v of values) {
      const r = lex(with3(`package demo state "${v}" end package`));
      expectClean(r);
      const n = scalars(v).length;
      expect(r.tokens.slice(4, 8)).toEqual([
        R('package', 3, 1), N('demo', 3, 9), R('state', 3, 14), T('STRING', `"${v}"`, 3, 20, 21 + n, v),
      ]);
      expect(r.tokens.filter((t) => t.kind === 'RESERVED').map((t) => t.value)).toEqual(
        ['language', 'capabilities', 'package', 'state', 'end', 'package', 'program', 'scope', 'holds', 'when', 'always', 'end', 'program', 'scope'],
      );
    }
    // escaped spellings of keywords are still only text
    const r = lex(with3('package demo state "\\u{70}redicate" end package'));
    expectClean(r);
    expect(r.tokens[7]).toEqual(T('STRING', '"\\u{70}redicate"', 3, 20, 35, 'predicate'));
    // the minimal program of review F1: package state "predicate"
    expectClean(lex(BASE['MIN']!));
  });

  it('keywords inside comments produce no tokens', () => {
    const r = lex(HEAD + '# predicate policy\n# end finding\n# program scope when\n# undecided cites "x\npackage demo # package policy\n');
    expectClean(r);
    expect(r.tokens.slice(4)).toEqual([R('package', 7, 1), N('demo', 7, 9)]);
  });

  it('keyword-like substrings are single NAME tokens', () => {
    for (const n of ['p.all', 'all.none', 'Always', 'Finding', 'predicate.x', 'p.predicate', 'Policy', 'value-set', 'endx', 'end.scope', 'end_package', 'in/program', 'a@end']) {
      const r = lex(with3('package ' + n));
      expectClean(r);
      expect(r.tokens.slice(4, 6)).toEqual([R('package', 3, 1), N(n, 3, 9)]);
    }
  });

  it('fixed names are NAME tokens with their exact spelling', () => {
    expect(FIXED_14.length).toBe(14);
    for (const f of FIXED_14) {
      const r = lex(HEAD + 'records ' + f + '\n');
      expectClean(r);
      expect(r.tokens.slice(4)).toEqual([R('records', 3, 1), N(f, 3, 9)]);
    }
  });

  it('a reserved word after each name-introducing phrase is L8 at the reserved word', () => {
    const cases: [string, number][] = [
      ['package', 9], ['reference', 11], ['value set', 11], ['program scope', 15], ['evidence query', 16],
      ['predicate', 11], ['finding', 9], ['recommendation', 16], ['undecided', 11], ['evidence value of', 19],
    ];
    for (const [phrase, col] of cases) {
      expectOnly(lex(with3(phrase + ' policy')), 'L8', span(3, col, 3, col + 5));
      expectClean(lex(with3(phrase + ' p.policy')));
    }
    // AVC-L07 wording: a reserved word used as an identifier
    expectOnly(lex(with3('package policy state "Draft" end package')), 'L8', span(3, 9, 3, 14));
  });

  it('the documented L8 exceptions do not fire', () => {
    for (const l of [
      'end package reference r',
      'end value set value set v',
      'end program scope evidence query q',
      'end evidence query predicate p',
      'end predicate finding f',
      'end finding recommendation r',
      'end recommendation recommendation r',
      'end undecided cites x',
      'indicated in program scope when x',
      'undecided cites x',
      'urgency undecided cites x',
      'holds when evidence value of q.x',
    ]) {
      expectClean(lex(with3(l)));
    }
  });

  it('a STRING, comment, NAME or INTEGER never forms a phrase or an exception (LX12, LX13 pattern)', () => {
    expectClean(lex(with3('"package" policy')));
    expectClean(lex(with3('package "policy"')));
    expectClean(lex(with3('"undecided" cites x')));
    expectClean(lex(with3('Package policy')));
    expectClean(lex(with3('p.package policy')));
    expectClean(lex(with3('"value" set policy')));
    expectClean(lex(with3('evidence "query" policy')));
    expectClean(lex(HEAD + 'package # x\n# y\nstate\n'.replace('package # x', 'x.package # package')));
    // a string "end" or "in" does not switch off L8 for real phrases
    expectOnly(lex(with3('"end" package policy')), 'L8', span(3, 15, 3, 20));
    expectOnly(lex(with3('"in" program scope always')), 'L8', span(3, 20, 3, 25));
    expectOnly(lex(with3('label "in" program scope always')), 'L8', span(3, 26, 3, 31));
    // a NAME end does not exempt either
    expectOnly(lex(with3('End package policy')), 'L8', span(3, 13, 3, 18));
    // an INTEGER between the phrase and the word breaks the phrase
    expectClean(lex(with3('package 5 policy')));
    // the phrase is split by a comment and a line break: still the same tokens
    expectOnly(lex(HEAD + 'evidence # c\n  query\n\npolicy\n'), 'L8', span(6, 1, 6, 6));
  });
});

// ---------------------------------------------------------------- positions

describe('AV-B1a lexer: positions (AV-A2a §5.6)', () => {
  it('MIND: every token with exact kind, value and span', () => {
    const r = lex(MIND);
    expectClean(r);
    expect(r.tokens).toEqual(MIND_TOKENS);
  });

  it('CRLF, mixed line endings, BOM and a missing final newline give identical spans', () => {
    const bom = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), enc(MIND)]);
    for (const v of [
      MIND.split('\n').join('\r\n'),
      'language ppl-1\r\ncapabilities ppl-core-v0\npackage demo state "Draft" end package\r\nprogram scope s holds when always end program scope',
      MIND.slice(0, -1),
      bom,
      Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), enc(MIND.split('\n').join('\r\n').slice(0, -2))]),
    ]) {
      const r = lex(v);
      expectClean(r);
      expect(r.tokens).toEqual(MIND_TOKENS);
    }
  });

  it('tabs occupy one column', () => {
    const r = lex(HEAD + 'package\tdemo\tstate\t"Draft"\tend\tpackage\n\t\tprogram\tscope\n');
    expectClean(r);
    expect(r.tokens.slice(4)).toEqual([
      R('package', 3, 1), N('demo', 3, 9), R('state', 3, 14), T('STRING', '"Draft"', 3, 20, 26, 'Draft'),
      R('end', 3, 28), R('package', 3, 32), R('program', 4, 3), R('scope', 4, 11),
    ]);
    // a tab inside a comment is allowed and is one column of the comment
    expectClean(lex(HEAD + '#\tx\t\n'));
  });

  it('blank lines, comments and indentation move lines and columns exactly', () => {
    const r = lex(HEAD + 'package demo\n\n\n  state "Draft" # comment with "quote and predicate policy\nend package\n\nprogram scope s holds when always end program scope');
    expectClean(r);
    expect(r.tokens).toEqual([
      ...L12,
      R('package', 3, 1), N('demo', 3, 9), R('state', 6, 3), T('STRING', '"Draft"', 6, 9, 15, 'Draft'),
      R('end', 7, 1), R('package', 7, 5), ...line4(9),
    ]);
  });

  it('supplementary characters occupy one column each', () => {
    let r = lex(with3('package demo state "😀x" end package'));
    expectClean(r);
    expect(r.tokens.slice(4, 10)).toEqual([
      R('package', 3, 1), N('demo', 3, 9), R('state', 3, 14), T('STRING', '"😀x"', 3, 20, 23, '😀x'),
      R('end', 3, 25), R('package', 3, 29),
    ]);
    r = lex(with3('package demo state "😀" + "😀😀" end package'));
    expectClean(r);
    expect(r.tokens.slice(7, 12)).toEqual([
      T('STRING', '"😀"', 3, 20, 22, '😀'), P('+', 3, 24), T('STRING', '"😀😀"', 3, 26, 29, '😀😀'),
      R('end', 3, 31), R('package', 3, 35),
    ]);
    // a supplementary character in a comment does not move the next line
    r = lex(HEAD + '# 😀😀😀\npackage demo\n');
    expect(r.tokens.slice(4)).toEqual([R('package', 4, 1), N('demo', 4, 9)]);
    // an error after supplementary characters is located in scalar columns
    expectOnly(lex(with3('package demo state "😀😀" $')), 'L1', span(3, 25));
  });

  it('combining characters occupy one column each and are not normalized', () => {
    const r = lex(with3('package demo state "e\u0301!" end package'));
    expectClean(r);
    expect(r.tokens.slice(7, 10)).toEqual([
      T('STRING', '"e\u0301!"', 3, 20, 24, 'e\u0301!'), R('end', 3, 26), R('package', 3, 30),
    ]);
    expect(r.tokens[7]!.value).not.toBe('\u00e9!');
    const pre = lex(with3('package demo state "\u00e9!" end package'));
    expect(pre.tokens[7]).toEqual(T('STRING', '"\u00e9!"', 3, 20, 23, '\u00e9!'));
    // a combining mark outside a string is not a token character
    expectOnly(lex(with3('package de\u0301mo')), 'L1', span(3, 11));
  });

  it('escaped versus literal characters: span covers the written escape', () => {
    let r = lex(with3('package demo state "\\u{1F600}x" end package'));
    expectClean(r);
    expect(r.tokens.slice(7, 10)).toEqual([
      T('STRING', '"\\u{1F600}x"', 3, 20, 31, '😀x'), R('end', 3, 33), R('package', 3, 37),
    ]);
    r = lex(with3('package demo state "😀x" end package'));
    expect(r.tokens[7]).toEqual(T('STRING', '"😀x"', 3, 20, 23, '😀x'));
    r = lex(with3('package demo state "\\u{200B}" end package'));
    expectClean(r);
    expect(r.tokens[7]).toEqual(T('STRING', '"\\u{200B}"', 3, 20, 29, '\u200b'));
  });

  it('strings containing escaped quotes and backslashes', () => {
    const r = lex(with3('package demo state "a\\"b\\\\c" end package'));
    expectClean(r);
    expect(r.tokens.slice(7, 10)).toEqual([
      T('STRING', '"a\\"b\\\\c"', 3, 20, 28, 'a"b\\c'), R('end', 3, 30), R('package', 3, 34),
    ]);
    const q = lex(with3('package demo state "\\"" end package'));
    expect(q.tokens[7]).toEqual(T('STRING', '"\\""', 3, 20, 23, '"'));
    const e = lex(with3('package demo state "" end package'));
    expect(e.tokens[7]).toEqual(T('STRING', '""', 3, 20, 21, ''));
  });

  it('beginning and end of file: first token at 1:1, last token on a final line without newline', () => {
    const r = lex(HEAD + 'package demo\n\n   end');
    expectClean(r);
    expect(r.tokens[0]).toEqual(R('language', 1, 1));
    expect(r.tokens[r.tokens.length - 1]).toEqual(R('end', 5, 4));
    const s = lex(HEAD + 'x "last"');
    expect(s.tokens[s.tokens.length - 1]).toEqual(T('STRING', '"last"', 3, 3, 8, 'last'));
    // the header alone: four tokens
    expect(lex('language ppl-1\ncapabilities ppl-core-v0').tokens).toEqual(L12);
    // trailing whitespace and comments after the last token
    expect(lex(HEAD + 'x   \n\n# end\n  \t\n').tokens.slice(4)).toEqual([N('x', 3, 1)]);
  });
});

// ---------------------------------------------------------------- string values

describe('AV-B1a lexer: string values (AV-A2a §5.3)', () => {
  it('escapes decode exactly and nothing is trimmed, folded or normalized', () => {
    const cases: [string, string][] = [
      ['"  a  "', '  a  '],
      ['"\\n"', '\n'],
      ['"\\t"', '\t'],
      ['"\\\\n"', '\\n'],
      ['"\\u{41}"', 'A'],
      ['"\\u{00004a}"', 'J'],
      ['"\\u{1f600}"', '😀'],
      ['"\\u{10FFFF}"', '\u{10ffff}'],
      ['"\\u{0}"', '\u0000'],
      ['"\\u{D7FF}\\u{E000}"', '\ud7ff\ue000'],
      ['"ÄÖ ß İ"', 'ÄÖ ß İ'],
      ['"#"', '#'],
      ['"a\'b"', "a'b"],
      ['"\u00a1\u00ae"', '\u00a1\u00ae'],
    ];
    for (const [src, value] of cases) {
      const r = lex(HEAD + src + '\n');
      expectClean(r);
      expect(r.tokens.slice(4)).toEqual([T('STRING', src, 3, 1, scalars(src).length, value)]);
    }
  });

  it('joined text stays separate STRING and + tokens (P15)', () => {
    const r = lex(HEAD + 'label "a "+"b"\n + " c"\n');
    expectClean(r);
    expect(r.tokens.slice(4)).toEqual([
      R('label', 3, 1), T('STRING', '"a "', 3, 7, 10, 'a '), P('+', 3, 11), T('STRING', '"b"', 3, 12, 14, 'b'),
      P('+', 4, 2), T('STRING', '" c"', 4, 4, 7, ' c'),
    ]);
    // adjacent strings are not joined: separated they are two STRING tokens, glued they are L7
    expect(kv(lex(HEAD + '"s1" "s2"\n').tokens.slice(4))).toEqual([['STRING', 's1'], ['STRING', 's2']]);
    expectOnly(lex(HEAD + '"s1""s2"\n'), 'L7', span(3, 5));
  });

  it('comment and string delimiter interactions', () => {
    let r = lex(HEAD + 'state "a # b" # c "d\n');
    expectClean(r);
    expect(r.tokens.slice(4)).toEqual([R('state', 3, 1), T('STRING', '"a # b"', 3, 7, 13, 'a # b')]);
    r = lex(HEAD + '# "unterminated in a comment\n# \\q \\u{D800} in a comment\nx\n');
    expectClean(r);
    expect(r.tokens.slice(4)).toEqual([N('x', 5, 1)]);
    expectOnly(lex(HEAD + 'state "x"# c\n'), 'L7', span(3, 10));
    expectOnly(lex(HEAD + 'state "x\n# "\n'), 'L6', span(3, 7, 3, 8));
    r = lex(HEAD + 'state "x" #\n');
    expectClean(r);
    expect(r.tokens.slice(4)).toEqual([R('state', 3, 1), T('STRING', '"x"', 3, 7, 9, 'x')]);
  });
});

// ---------------------------------------------------------------- AVC-L07

describe('AV-B1a lexer: AVC-L07 negative controls', () => {
  it('unterminated string: L6 from the opening quote to the end of its line', () => {
    expectOnly(lex(with3('package demo state "Draft end package')), 'L6', span(3, 20, 3, 37));
    expectOnly(lex(HEAD + 'package demo state "Dr'), 'L6', span(3, 20, 3, 22));
    expectOnly(lex(HEAD + 'package demo state "Draft\r\nend package\n'), 'L6', span(3, 20, 3, 25));
    expectOnly(lex(HEAD + 'package demo state "\n'), 'L6', span(3, 20, 3, 20));
    expectOnly(lex(HEAD + 'state "😀😀'), 'L6', span(3, 7, 3, 9));
  });

  it('invalid character: L1 at the character', () => {
    expectOnly(lex(with3('package demo$ state')), 'L1', span(3, 13));
    expectOnly(lex(with3('package $demo')), 'L1', span(3, 9));
    expectOnly(lex(with3('package demo state "Draft" end package;')), 'L1', span(3, 39));
    expectOnly(lex(with3('package demo 😀 state')), 'L1', span(3, 14));
    expectOnly(lex(with3('label \u201cx\u201d')), 'L1', span(3, 7));
    expectOnly(lex(with3('package demo\u00a0state')), 'L1', span(3, 13));
    expectOnly(lex(with3('package demo\fstate')), 'L1', span(3, 13));
    expectOnly(lex(with3('package demo\u200bstate')), 'L1', span(3, 13));
    expectOnly(lex(with3('x \ufeff')), 'L1', span(3, 3));
  });

  it('reserved word used as identifier: L8 at the word', () => {
    expectOnly(lex(with3('predicate policy')), 'L8', span(3, 11, 3, 16));
    expectOnly(lex(with3('finding always')), 'L8', span(3, 9, 3, 14));
    expectOnly(lex(HEAD + '\n\n  value set\n    end\n'), 'L8', span(6, 5, 6, 7));
  });

  it('invalid UTF-8: E2 at the first byte of the first invalid sequence', () => {
    const at = (prefix: string, bad: number[], suffix = '') => Buffer.concat([enc(prefix), Buffer.from(bad), enc(suffix)]);
    expectOnly(lex(Buffer.from([0xff])), 'E2', span(1, 1));
    expectOnly(lex(at(HEAD + 'package demo state "Dr', [0xff], 'aft"\n')), 'E2', span(3, 23));
    expectOnly(lex(at(HEAD.split('\n').join('\r\n') + 'ab', [0x80])), 'E2', span(3, 3));
    expectOnly(lex(at('\ufefflanguage ppl-1\n', [0xc0, 0x80])), 'E2', span(2, 1));
    expectOnly(lex(at(HEAD + 'state "😀', [0x80])), 'E2', span(3, 9));
  });

  it('oversize input: E1 before decoding', () => {
    const big = pad(enc(MIND), MAX_SOURCE_BYTES + 1);
    expectOnly(lex(big), 'E1', span(1, 1));
    // size is checked before decoding and before the header
    expectOnly(lex(Buffer.concat([Buffer.from([0xff]), Buffer.alloc(MAX_SOURCE_BYTES, 0x20)])), 'E1', span(1, 1));
  });
});

// ---------------------------------------------------------------- boundaries

describe('AV-B1a lexer: derived boundary cases', () => {
  it('size: limit minus one, exactly the limit, limit plus one', () => {
    expect(MAX_SOURCE_BYTES).toBe(131072);
    for (const n of [MAX_SOURCE_BYTES - 1, MAX_SOURCE_BYTES]) {
      const r = lex(pad(enc(MIND), n));
      expectClean(r);
      expect(r.tokens).toEqual(MIND_TOKENS);
    }
    expectOnly(lex(pad(enc(MIND), MAX_SOURCE_BYTES + 1)), 'E1', span(1, 1));
  });

  it('size counts bytes including the BOM, not characters or UTF-16 units', () => {
    const bom = Buffer.from([0xef, 0xbb, 0xbf]);
    expectClean(lex(Buffer.concat([bom, pad(enc(MIND), MAX_SOURCE_BYTES - 3)])));
    expectOnly(lex(Buffer.concat([bom, pad(enc(MIND), MAX_SOURCE_BYTES - 2)])), 'E1', span(1, 1));
    // 32,769 four-byte characters: 131,076 bytes but 32,769 scalars and 65,538 UTF-16 units
    const many = enc(HEAD + '#' + '😀'.repeat(32769));
    expect(many.length).toBe(HEAD.length + 1 + 4 * 32769);
    expectOnly(lex(many), 'E1', span(1, 1));
    // 131,072 bytes that are 65,000-odd two-byte characters: accepted
    const two = enc(HEAD + '#' + 'é'.repeat(Math.floor((MAX_SOURCE_BYTES - HEAD.length - 1) / 2)));
    expect(two.length).toBe(MAX_SOURCE_BYTES - 1);
    expectClean(lex(two));
    expectOnly(lex(Buffer.concat([two, enc('é')])), 'E1', span(1, 1));
  });

  it('multibyte characters around the size boundary', () => {
    const fill = (n: number, last: string) => {
      const tail = enc(last);
      const body = enc(HEAD + '# ');
      return Buffer.concat([body, Buffer.alloc(n - body.length - tail.length, 0x78), tail]);
    };
    for (const ch of ['é', '€', '😀']) {
      const ok = fill(MAX_SOURCE_BYTES, ch);
      expect(ok.length).toBe(MAX_SOURCE_BYTES);
      expectClean(lex(ok));
      expectOnly(lex(fill(MAX_SOURCE_BYTES + 1, ch)), 'E1', span(1, 1));
    }
    // a four-byte character cut by the limit is still invalid UTF-8 (truncated), not oversize
    const cut = fill(MAX_SOURCE_BYTES, '😀').subarray(0, MAX_SOURCE_BYTES - 1);
    expect(code(lex(cut))).toBe('E2');
    expect(lex(cut).diagnostics[0]!.span.start.line).toBe(3);
  });

  it('invalid escapes: L4', () => {
    const s = (body: string) => lex(HEAD + 'state "' + body);
    expectOnly(s('a\\qb"\n'), 'L4', span(3, 9, 3, 10));
    expectOnly(s('\\r"\n'), 'L4', span(3, 8, 3, 9));
    expectOnly(s('\\U{41}"\n'), 'L4', span(3, 8, 3, 9));
    expectOnly(s('\\x41"\n'), 'L4', span(3, 8, 3, 9));
    expectOnly(s('\\/"\n'), 'L4', span(3, 8, 3, 9));
    expectOnly(s('\\😀"\n'), 'L4', span(3, 8, 3, 9));
    expectOnly(s('\\ "\n'), 'L4', span(3, 8, 3, 9));
    expectOnly(s('a\\\n'), 'L4', span(3, 9, 3, 9));
    expectOnly(s('a\\\r\n'), 'L4', span(3, 9, 3, 9));
    expectOnly(s('a\\'), 'L4', span(3, 9, 3, 9));
    // AV-A2a L04
    expectOnly(lex(HEAD + 'label "C:\\q x"\n'), 'L4', span(3, 10, 3, 11));
  });

  it('incomplete and invalid \\u escapes: L5', () => {
    const s = (body: string) => lex(HEAD + 'state "' + body);
    expectOnly(s('\\u41"\n'), 'L5', span(3, 8, 3, 10));
    expectOnly(s('\\u{}"\n'), 'L5', span(3, 8, 3, 11));
    expectOnly(s('\\u{1234567}"\n'), 'L5', span(3, 8, 3, 18));
    expectOnly(s('\\u{0000041}"\n'), 'L5', span(3, 8, 3, 18));
    expectOnly(s('\\u{110000}"\n'), 'L5', span(3, 8, 3, 17));
    expectOnly(s('\\u{D800}"\n'), 'L5', span(3, 8, 3, 15));
    expectOnly(s('\\u{DFFF}"\n'), 'L5', span(3, 8, 3, 15));
    expectOnly(s('\\u{dc00}"\n'), 'L5', span(3, 8, 3, 15));
    expectOnly(s('\\u{G}"\n'), 'L5', span(3, 8, 3, 11));
    expectOnly(s('\\u{12"\n'), 'L5', span(3, 8, 3, 13));
    expectOnly(s('\\u{12'), 'L5', span(3, 8, 3, 12));
    expectOnly(s('\\u'), 'L5', span(3, 8, 3, 9));
    expectOnly(s('\\u{\n'), 'L5', span(3, 8, 3, 10));
    expectOnly(s('\\u {41}"\n'), 'L5', span(3, 8, 3, 10));
  });

  it('raw invisible characters in strings and comments: L3', () => {
    const s = (ch: string) => lex(HEAD + 'state "Dr' + ch + 'aft"\n');
    for (const ch of ['\u200b', '\t', '\u0000', '\u001f', '\u007f', '\u0085', '\u009f', '\u00a0', '\u00ad', '\u061c',
      '\u1680', '\u180e', '\u2000', '\u200f', '\u2028', '\u202f', '\u205f', '\u206f', '\u3000', '\ufeff', '\ufff9',
      '\ufffd', '\uffff', '\u{e0000}', '\u{e0001}', '\u{e007f}']) {
      expectOnly(s(ch), 'L3', span(3, 10));
    }
    // just outside the excluded ranges: visible
    for (const ch of ['\u00a1', '\u00ac', '\u00ae', '\u061b', '\u061d', '\u1fff', '\u2030', '\u205e', '\u2070', '\u2fff', '\u3001',
      '\ufefe', '\ufff8', '\u{dffff}', '\u{e0080}', '\u{10ffff}']) {
      expectClean(s(ch));
    }
    expectOnly(lex(HEAD + 'state "😀\u{e0001}"\n'), 'L3', span(3, 9));
    // comments: the same set, except tab
    expectOnly(lex(HEAD + '# a\u00a0b\n'), 'L3', span(3, 4));
    expectOnly(lex(HEAD + '# \u200b\n'), 'L3', span(3, 3));
    expectClean(lex(HEAD + '# a\tb\n'));
  });

  it('line endings: lone CR is L2 everywhere', () => {
    expectOnly(lex(with3('package demo\rstate')), 'L2', span(3, 13));
    expectOnly(lex(HEAD + 'state "Dr\raft"\n'), 'L2', span(3, 10));
    expectOnly(lex(HEAD + '# abc\rdef\n'), 'L2', span(3, 6));
    expectOnly(lex(MIND.slice(0, -1) + '\r'), 'L2', span(4, 52));
    expectOnly(lex(HEAD + 'x\r\r\n'), 'L2', span(3, 2));
    expectOnly(lex(HEAD + '\n\r'), 'L2', span(4, 1));
  });

  it('separation: L7', () => {
    expectOnly(lex(with3('package demo state"Draft"')), 'L7', span(3, 19));
    expectOnly(lex(with3('package demo state "Draft"end package')), 'L7', span(3, 27));
    expectOnly(lex(with3('package demo state "Draft"# c')), 'L7', span(3, 27));
    expectOnly(lex(with3('package demo#c')), 'L7', span(3, 13));
    expectOnly(lex(with3('x(# c')), 'L7', span(3, 3));
    expectOnly(lex(with3('lines 12abc')), 'L7', span(3, 9));
    // the missing separator is reported before anything inside the glued string
    expectOnly(lex(with3('label"\\q"')), 'L7', span(3, 6));
    // punctuation needs no separator, on either side
    const r = lex(with3('all(a,b)+"c"+"d"'));
    expectClean(r);
    expect(r.tokens.slice(4, 14)).toEqual([
      R('all', 3, 1), P('(', 3, 4), N('a', 3, 5), P(',', 3, 6), N('b', 3, 7), P(')', 3, 8), P('+', 3, 9),
      T('STRING', '"c"', 3, 10, 12, 'c'), P('+', 3, 13), T('STRING', '"d"', 3, 14, 16, 'd'),
    ]);
  });

  it('integers: L9 and L1 for leading zero', () => {
    let r = lex(with3('lines 123456789012345 to 1'));
    expectClean(r);
    expect(r.tokens.slice(4, 8)).toEqual([
      R('lines', 3, 1), T('INTEGER', '123456789012345', 3, 7, 21), R('to', 3, 23), T('INTEGER', '1', 3, 26, 26),
    ]);
    expectOnly(lex(with3('lines 1234567890123456 to 1')), 'L9', span(3, 7, 3, 22));
    expectOnly(lex(with3('lines 0')), 'L1', span(3, 7));
    expectOnly(lex(with3('lines 085 to 86')), 'L1', span(3, 7));
    expectOnly(lex(with3('lines 85-86')), 'L1', span(3, 9));
    expectOnly(lex(with3('lines 1.5')), 'L1', span(3, 8));
    expectOnly(lex(with3('lines -1')), 'L1', span(3, 7));
    r = lex(with3('lines 10 to 90'));
    expect(r.tokens.slice(4, 8)).toEqual([R('lines', 3, 1), T('INTEGER', '10', 3, 7, 8), R('to', 3, 10), T('INTEGER', '90', 3, 13, 14)]);
  });

  it('invalid characters adjacent to valid tokens', () => {
    expectOnly(lex(with3('"x"$')), 'L1', span(3, 4));
    expectOnly(lex(with3('$"x"')), 'L1', span(3, 1));
    expectOnly(lex(with3('a.b.')), 'L1', span(3, 4));
    expectOnly(lex(with3('(é)')), 'L1', span(3, 2));
    expectOnly(lex(with3('12;')), 'L1', span(3, 3));
    expectOnly(lex(with3('x:y')), 'L1', span(3, 2));
    expectOnly(lex(with3("x'y'")), 'L1', span(3, 2));
  });

  it('names: separators and invalid characters', () => {
    const ok = ['a', 'A9', 'q.demo', 'H-SCOPE', 'src.gerd.l85-86', 'demo-vs/item-x@1', 'a_b', 'x.1', 'a.b-c/d@e_f'];
    for (const n of ok) expect(lex(with3(n)).tokens.slice(4, 5)).toEqual([N(n, 3, 1)]);
    expectOnly(lex(with3('package a__b')), 'L1', span(3, 10));
    expectOnly(lex(with3('package p.demo. state')), 'L1', span(3, 15));
    expectOnly(lex(with3('package p..demo')), 'L1', span(3, 10));
    expectOnly(lex(with3('package _p')), 'L1', span(3, 9));
    expectOnly(lex(with3('package p.d\u00e9mo')), 'L1', span(3, 12));
    expectOnly(lex(with3('package a-')), 'L1', span(3, 10));
  });

  it('version header: V1–V4', () => {
    expectOnly(lex(''), 'V1', span(1, 1));
    expectOnly(lex('\n' + HEAD), 'V1', span(1, 1));
    expectOnly(lex(' language ppl-1\ncapabilities ppl-core-v0\n'), 'V1', span(1, 1, 1, 15));
    expectOnly(lex('language ppl-1 # c\ncapabilities ppl-core-v0\n'), 'V1', span(1, 1, 1, 18));
    expectOnly(lex('languageppl-1\ncapabilities ppl-core-v0\n'), 'V1', span(1, 1, 1, 13));
    expectOnly(lex('language\ncapabilities ppl-core-v0\n'), 'V1', span(1, 1, 1, 8));
    expectOnly(lex('language ppl-1\rcapabilities ppl-core-v0\n'), 'V1', span(1, 1, 1, 39));
    expectOnly(lex('language ppl-1.0\ncapabilities ppl-core-v0\n'), 'V2', span(1, 10, 1, 16));
    expectOnly(lex('language\t ppl-2 \t\ncapabilities ppl-core-v0\n'), 'V2', span(1, 11, 1, 15));
    expectOnly(lex('language ppl-1'), 'V3', span(2, 1));
    expectOnly(lex('language ppl-1\n'), 'V3', span(2, 1));
    expectOnly(lex('language ppl-1\ncapabilities\n'), 'V3', span(2, 1, 2, 12));
    expectOnly(lex('language ppl-1\n# c\ncapabilities ppl-core-v0\n'), 'V3', span(2, 1, 2, 3));
    expectOnly(lex('language ppl-1\ncapabilities ppl-core-v1\n'), 'V4', span(2, 14, 2, 24));
    expectOnly(lex('language ppl-1\ncapabilities ppl-core-v0x\n'), 'V4', span(2, 14, 2, 25));
    const two = Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf, 0xef, 0xbb, 0xbf]), enc(MIND)]);
    expectOnly(lex(two), 'V1', span(1, 1, 1, 15));
    const r = lex('language  ppl-1\t\ncapabilities\tppl-core-v0  \n');
    expectClean(r);
    expect(r.tokens).toEqual([R('language', 1, 1), N('ppl-1', 1, 11), R('capabilities', 2, 1), N('ppl-core-v0', 2, 14)]);
  });

  it('phase order: E1, E2, V, L, then L8', () => {
    const bad = Buffer.concat([enc('Language ppl-1\n'), Buffer.from([0xff])]);
    expectOnly(lex(bad), 'E2', span(2, 1));
    expectOnly(lex(pad(bad, MAX_SOURCE_BYTES + 1)), 'E1', span(1, 1));
    expectOnly(lex('Language ppl-1\ncapabilities ppl-core-v0\n$\n'), 'V1', span(1, 1, 1, 14));
    expectOnly(lex('language ppl-2\ncapabilities ppl-core-v1\n'), 'V2', span(1, 10, 1, 14));
    // L8 is checked after the whole file has tokenized: a later L1 wins over an earlier L8
    expectOnly(lex(HEAD + 'package policy\n$\n'), 'L1', span(4, 1));
    expectOnly(lex(HEAD + 'package policy\n"open\n'), 'L6', span(4, 1, 4, 5));
  });

  it('multiple independent errors: exactly one diagnostic, the first', () => {
    expectOnly(lex(HEAD + '$ é "open\n\\q\n'), 'L1', span(3, 1));
    expectOnly(lex(HEAD + 'x "\\q \\u{D800}" $\n'), 'L4', span(3, 4, 3, 5));
    expectOnly(lex(HEAD + 'package policy\nfinding always\npredicate none\n'), 'L8', span(3, 9, 3, 14));
    expectOnly(lex(HEAD + 'a\rb\rc\n'), 'L2', span(3, 2));
  });

  it('truncated inputs', () => {
    expectOnly(lex('langu'), 'V1', span(1, 1, 1, 5));
    expectOnly(lex('language ppl-1\ncapab'), 'V3', span(2, 1, 2, 5));
    expectOnly(lex(HEAD + 'state "abc'), 'L6', span(3, 7, 3, 10));
    expectOnly(lex(HEAD + 'state "abc\\'), 'L4', span(3, 11, 3, 11));
    expectOnly(lex(HEAD + 'state "\\u{1F6'), 'L5', span(3, 8, 3, 13));
    expectOnly(lex(Buffer.concat([enc(HEAD + 'state "'), Buffer.from([0xf0, 0x9f, 0x98])])), 'E2', span(3, 8));
    expectOnly(lex(Buffer.from([0xef, 0xbb])), 'E2', span(1, 1));
    expect(lex(HEAD + 'package demo').tokens.slice(4)).toEqual([R('package', 3, 1), N('demo', 3, 9)]);
    expect(lex(HEAD + 'x #').tokens.slice(4)).toEqual([N('x', 3, 1)]);
  });

  it('repeated whitespace and line endings', () => {
    const r = lex(HEAD + '\n\r\n\n  \t \r\n\t\tx   \t  y\r\n\n\r\n   z');
    expectClean(r);
    expect(r.tokens.slice(4)).toEqual([N('x', 7, 3), N('y', 7, 10), N('z', 10, 4)]);
    const blank = lex(HEAD + '\n'.repeat(5000) + 'x');
    expect(blank.tokens.slice(4)).toEqual([N('x', 5003, 1)]);
  });

  it('invalid UTF-8 forms', () => {
    const at = (bytes: number[]) => lex(Buffer.concat([enc(HEAD + 'state "ab'), Buffer.from(bytes), enc('"\n')]));
    for (const b of [
      [0x80], [0xbf], [0xc0, 0x80], [0xc1, 0xbf], [0xe0, 0x80, 0x80], [0xe0, 0x9f, 0xbf], [0xed, 0xa0, 0x80],
      [0xed, 0xbf, 0xbf], [0xf0, 0x80, 0x80, 0x80], [0xf0, 0x8f, 0xbf, 0xbf], [0xf4, 0x90, 0x80, 0x80],
      [0xf5, 0x80, 0x80, 0x80], [0xf8, 0x88, 0x80, 0x80, 0x80], [0xfe], [0xff], [0xc3], [0xe2, 0x82], [0xf0, 0x9f, 0x98],
      [0xc3, 0x41], [0xe2, 0x28, 0xa1],
    ]) {
      expectOnly(at(b), 'E2', span(3, 10));
    }
    // valid boundaries of each length decode and count as one column each
    for (const ch of ['\u00a1', '\u07ff', '\u0800', '\ud7ff', '\ue000', '\uffef', '\u{10000}', '\u{10fffd}']) {
      const r = lex(HEAD + 'state "ab' + ch + '"\n');
      expectClean(r);
      expect(r.tokens[5]).toEqual(T('STRING', '"ab' + ch + '"', 3, 7, 11, 'ab' + ch));
    }
  });
});

// ---------------------------------------------------------------- AV-A2a committed cases

/** Hand-derived spans (AV-B1a.md §4) for every E, V and L case of expectations.json, and the L8 cases of R1. */
const A2A_SPANS: Record<string, ReturnType<typeof span>> = {
  E01: span(1, 1), E02: span(57, 20), E03: span(1, 1, 1, 15),
  V01: span(1, 1, 1, 24), V02: span(1, 10, 1, 14), V03: span(2, 1, 2, 104), V04: span(2, 14, 2, 24),
  V05: span(1, 1, 1, 9), V06: span(1, 1, 1, 14),
  L01: span(51, 14), L02: span(51, 17), L03: span(51, 11, 51, 16), L04: span(57, 12, 57, 13),
  L05: span(57, 9, 57, 69), L06: span(57, 9), L07: span(57, 19), L08: span(57, 10, 57, 17), L09: span(52, 38),
  L10: span(57, 8), L11: span(58, 12), L12: span(17, 9), L13: span(17, 11),
  LX08a: span(55, 9, 55, 14), LX08b: span(16, 11, 16, 13), LX08c: span(21, 15, 21, 18), LX08g: span(11, 9, 11, 13),
  LX08h: span(28, 16, 28, 21), LX09c: span(33, 24, 33, 27), LX09d: span(52, 32, 52, 37), LX12: span(11, 9, 11, 14),
  LX13: span(57, 28, 57, 33), W20: span(1, 1),
};

describe('AV-B1a lexer: AV-A2a committed cases', () => {
  it('expectations.json: accepted P-cases lex without diagnostics, same tokens as their base where stated', () => {
    expect(X.accepted.length).toBe(20);
    for (const c of X.accepted) {
      const b = build(c);
      expect([c.id, b === null]).toEqual([c.id, false]);
      const r = lex(b!);
      expect([c.id, code(r)]).toEqual([c.id, 'none']);
      if (c.sameTokensAs) expect([c.id, kv(r.tokens)]).toEqual([c.id, kv(lex(BASE[c.sameTokensAs]!).tokens)]);
    }
  });

  it('expectations.json: rejected cases give the predicted lexical rule or none', () => {
    expect(X.rejected.length).toBe(76);
    let lexical = 0;
    for (const c of X.rejected) {
      const b = build(c);
      expect([c.id, b === null]).toEqual([c.id, false]);
      const want = lexicalWant(c.phase, c.at);
      if (want !== 'none') lexical++;
      expect([c.id, code(lex(b!))]).toEqual([c.id, want]);
    }
    expect(lexical).toBe(22);
  });

  it('expectations.json: E, V and L cases have the exact predicted span', () => {
    for (const c of X.rejected.filter((x) => x.phase && 'EVL'.includes(x.phase))) {
      const want = A2A_SPANS[c.id];
      expect([c.id, want !== undefined]).toEqual([c.id, true]);
      const r = lex(build(c)!);
      expect([c.id, r.diagnostics.map(strip)]).toEqual([c.id, [{ phase: c.phase, code: c.at, span: want }]]);
    }
  });

  it('expectations-r1.json: LX01–LX14 lexical cases', () => {
    expect(X1.lexical.length).toBe(36);
    for (const c of X1.lexical) {
      const b = build(c);
      expect([c.id, b === null]).toEqual([c.id, false]);
      const e = c.expect;
      const want = e === 'derivable' ? 'none' : lexicalWant((e as string[])[0], (e as string[])[1]);
      const r = lex(b!);
      expect([c.id, code(r)]).toEqual([c.id, want]);
      if (A2A_SPANS[c.id]) expect([c.id, r.diagnostics.map(strip)]).toEqual([c.id, [{ phase: 'L', code: 'L8', span: A2A_SPANS[c.id] }]]);
    }
  });

  it('expectations-r1.json: W01–W21 wide and deep inputs', () => {
    expect(X1.wide.length).toBe(21);
    for (const c of X1.wide) {
      const b = build(c);
      expect([c.id, b === null]).toEqual([c.id, false]);
      const e = c.expect;
      const want = e === 'derivable' ? 'none' : lexicalWant((e as string[])[0], (e as string[])[1]);
      const r = lex(b!);
      expect([c.id, code(r)]).toEqual([c.id, want]);
      if (A2A_SPANS[c.id]) expect([c.id, r.diagnostics.map(strip)]).toEqual([c.id, [{ phase: 'E', code: 'E1', span: A2A_SPANS[c.id] }]]);
    }
  });

  it('expectations-r1.json: string sweep 1,428 cases stay STRING without diagnostics', () => {
    const values = [...RESERVED_94, ...X1.sweeps.values.phrases];
    let n = 0;
    for (const p of X1.sweeps.strings.positions) {
      for (const v of values) {
        const b = replaceOnce(BASE[p.base]!, p.find, p.replace.replace('%s', () => v));
        expect([p.id, v, b === null]).toEqual([p.id, v, false]);
        const r = lex(b!);
        expect([p.id, v, code(r)]).toEqual([p.id, v, 'none']);
        expect([p.id, v, r.tokens.some((t) => t.kind === 'STRING' && t.value === v)]).toEqual([p.id, v, true]);
        n++;
      }
    }
    expect(n).toBe(1428);
  });

  it('expectations-r1.json: name sweep 940 cases, L8 at the reserved word except undecided cites', () => {
    let n = 0;
    for (const p of X1.sweeps.names.positions) {
      for (const w of RESERVED_94) {
        const id = `N-${p.id}-${w}`;
        const b = replaceOnce(BASE[p.base]!, p.find, p.replace.replace('%s', () => w));
        expect([id, b === null]).toEqual([id, false]);
        const r = lex(b!);
        const want = id === 'N-ud-cites' ? 'none' : 'L8';
        expect([id, code(r)]).toEqual([id, want]);
        if (want === 'L8') {
          const s = r.diagnostics[0]!.span;
          expect([id, s.start.line === s.end.line, s.end.column - s.start.column + 1]).toEqual([id, true, w.length]);
        }
        n++;
      }
    }
    expect(n).toBe(940);
    expect(Object.keys(X1.sweeps.names.exceptions)).toEqual(['N-ud-cites']);
  });
});

// ---------------------------------------------------------------- examples

/** Independent oracle prediction (AV-B1a.md §4): R reserved, N NAME, I INTEGER, S STRING, P punctuation. */
const EXAMPLE_KINDS: Record<string, string> = {
  'A-schematic-finding.ppl': 'RNRNRRSPSPSPSRNRSRRRRRRNRRRSRRSRSRRRRRNRRRRSPSRRRRRNRRRRPRRRRNRSPSRRRRNRRNRRRRRRRRRRRRRRRRRRRNPNRRRNRRRRNRRRRNRRRRRRRSPSPSPSRRRRNRRRRRNRRRNRRRPNPNPRSRR',
  'B-gerd-dysphagia-holes.ppl': 'RNRNRRSPSPSRNRSRRRNRSRSRIRIRRISRRISRRRRNRRRNRSPSRRRRRRRNRRRRPRRRRRNRSPSPSRRRNRRRRNRRRRRNRNRRRNRRRPNPNPRSRSRRNRSPSRRRNRR',
  'C-gerd-education.ppl': 'RNRNRRSPSPSPSPSPSPSRNRSRRRRRNRSRSRIRIRRISRRISRRISPSRRISRRISRRISRRRNRSRSRIRIRRISRRISRRISPSPSRRRRNRRRSRRSRSRRRRRNRRRRSPSRRRRRNRRRRPRRRRNRSPSPSRRRRNRRNRRRRRRRRRRRRRRRRRRRNRRRNRRRRNRRRRNRRRRRRRRRSPSPSPSRRNRRRNRRRNRRRRNRSPSPSPSPSPSPSPSRRRRNRRRRRNRRRNRNRSRRNRRRRRRRNRRRRRRNRNRNRSPSPSPSPSPSRR',
  'D-gerd-education-episode-scope.ppl': 'RNRNRRSPSPSPSPSPSPSRNRSRRRRRNRSRSRIRIRRISRRISRRISPSRRISRRISRRISRRRNRSRSRIRIRRISRRISRRISPSPSRRRRNRRRSRRSRSRRRRRNRRRRSPSRRRRRNRRRRPRRRRNRSPSPSRRRRNRRNRRRRRRRRRRRRRRRRRRRNRRRNRRRRNRRRRNRRRRRRRRRSPSPSPSRRNRRRNRRRNRRRRNRSPSPSPSPSPSPSPSRRRRNRRRRRNRRRNRNRSRRNRRRRRRRNRRRRRRNRNRNRSPSPSPSPSPSRR',
  'E-gerd-education-holes.ppl': 'RNRNRRSPSPSPSRNRSRRRNRSRSRIRIRRISRRISRRISPSRRISRRISRRISRRRRNRRRNRSPSRRRRRRNRNRSRRNRRRRRRRRNRSPSPSPSPSRRRRNRSPSPSRRRRNRSPSPSRRRRNRSPSPSRRRNRNRSPSPSPSPSRR',
  'F-schematic-queries-and-groups.ppl': 'RNRNRRSPSPSPSRNRSRRRRRRNRRRSRRSRSRRRRRNRRRRSPSRRRRRNRRRRPRRRRNRSPSRRRRNRRNRRRRRRRRRRRRRRRRRRRNPNRRRNRRRRNRRRRNRRRRRRRSPSPSPSRRRRRNRRRRPRRRRNRSRRRRNRRNRRRRRRRRRRRRRRRRRRRNRRRNRRRRNRRRRNRRRRRRRSPSPSRRRRNRRRRRNRRRNRRRRRNRRRNRRRPNPNPNPRSRRRNRNRSRRRRRRRRRRRRNRRRRNRRNRNRR',
  'G-schematic-criterion-hole.ppl': 'RNRNRRSPSPSPSRNRSRRRRRRNRRRSRRSRSRRRRRNRRRRSPSRRRRRNRRRRPRRRRNRSPSRRRRNRRNRRRRRRRRRRRRRRRRRRRNPNRRRNRRRRNRRRRNRRRRRRRSPSPSPSRRRRRNRRRRPRRRRNRSPSRRRRNRRNRRRRRRRRRRRRRRRRRRRNPNRRRNRRRNRSPSRRRRRRNRRRRRRRSPSRRRRNRRRRRNRRRNRRRRRNRRRNRRRPNPNPRSRRRNRRRPNPNPNPRSRR',
  'H-schematic-nested-all.ppl': 'RNRNRRSPSPSRNRSRRRRRRNRRRSRRSRSRRRRRNRRRRSPSRRRRRNRRRRPRRRRNRSPSRRRRNRRNRRRRRRRRRRRRRRRRRRRNPNRRRNRRRRNRRRRNRRRRRRRSPSPSPSRRRRRNRRRRPRRRRNRSRRRRNRRNRRRRRRRRRRRRRRRRRRRNRRRNRRRRNRRRRNRRRRRRRSPSPSRRRRNRRRRRNRRRNRRRPNPRPRRRNPPRRRNRRRPNPNPNPRSRRRNRNRSRRRRRRRRRRRRNRRRRNRRNRNRR',
  'I-gerd-hole-citation.ppl': 'RNRNRRSPSPSPSRNRSRRRNRSRSRIRIRRISRRISRRRRNRRRNRSPSRRNRRRRRRRNRRRRPRRRRRNRSPSPSRRRNRRRRNRRRRRNRNRRRNRRRPNPNPRSRSRRNRSPSRRRNRR',
};
const KIND_LETTER: Record<TokenKind, string> = { RESERVED: 'R', NAME: 'N', INTEGER: 'I', STRING: 'S', PUNCTUATION: 'P' };

describe('AV-B1a lexer: AV-A2a examples', () => {
  it('every example tokenizes with zero diagnostics', () => {
    expect(EXAMPLE_FILES.length).toBe(9);
    for (const f of EXAMPLE_FILES) expect([f, lex(BASE[f[0]!]!).diagnostics]).toEqual([f, []]);
  });

  it('token kinds equal the independent prediction', () => {
    expect(Object.keys(EXAMPLE_KINDS).sort()).toEqual(EXAMPLE_FILES);
    for (const f of EXAMPLE_FILES) {
      const got = lex(BASE[f[0]!]!).tokens.map((t) => KIND_LETTER[t.kind]).join('');
      expect([f, got]).toEqual([f, EXAMPLE_KINDS[f]]);
    }
  });

  it('example A: hand-derived tokens and spans', () => {
    const t = lex(BASE['A']!).tokens;
    const at = (l: number) => t.filter((x) => x.span.start.line === l);
    expect(at(1)).toEqual([R('language', 1, 1), N('ppl-1', 1, 10)]);
    expect(at(2)).toEqual([R('capabilities', 2, 1), N('ppl-core-v0', 2, 14)]);
    expect(at(3)).toEqual([]);
    expect(at(5)).toEqual([R('source', 5, 1), R('status', 5, 8)]);
    expect(at(6)).toEqual([T('STRING', '"Proposed source syntax, not a finalized schema. NONCLINICAL SCHEMATIC COMPANION to "', 6, 3, 87, 'Proposed source syntax, not a finalized schema. NONCLINICAL SCHEMATIC COMPANION to ')]);
    expect(at(7).map((x) => [x.kind, x.span.start.column, x.span.end.column])).toEqual([['PUNCTUATION', 3, 3], ['STRING', 5, 87]]);
    expect(at(11)).toEqual([R('package', 11, 1), N('schematic.demo-finding', 11, 9)]);
    expect(at(12)).toEqual([R('state', 12, 3), T('STRING', '"Draft"', 12, 9, 15, 'Draft')]);
    expect(at(30)).toEqual([R('result', 30, 3), R('yes', 30, 10), P(',', 30, 13), R('no', 30, 15), R('or', 30, 18), R('unresolved', 30, 21)]);
    expect(at(32)).toEqual([R('sources', 32, 3), T('STRING', '"s1"', 32, 11, 14, 's1'), P(',', 32, 15), T('STRING', '"s2"', 32, 17, 20, 's2')]);
    expect(at(56)).toEqual([
      R('status', 56, 3), R('when', 56, 10), R('all', 56, 15), P('(', 56, 18), N('applicability', 56, 19), P(',', 56, 32),
      N('p.demo', 56, 34), P(')', 56, 40),
    ]);
    expect(at(57)).toEqual([R('label', 57, 3), T('STRING', '"Schematic finding: demonstration item affirmed (nonclinical)"', 57, 9, 70, 'Schematic finding: demonstration item affirmed (nonclinical)')]);
    expect(at(58)).toEqual([R('end', 58, 1), R('finding', 58, 5)]);
    expect(t[t.length - 1]).toEqual(R('finding', 58, 5));
  });

  it('example B: multibyte bullet keeps scalar columns', () => {
    const t = lex(BASE['B']!).tokens.filter((x) => x.span.start.line === 19);
    expect(t).toEqual([
      R('quote', 19, 3), R('line', 19, 9), T('INTEGER', '86', 19, 14, 15),
      T('STRING', '"• Progressive dysphagia (particularly solids before liquids)"', 19, 17, 78, '• Progressive dysphagia (particularly solids before liquids)'),
    ]);
  });

  it('every example token: single line, span width equals its scalar count, text reproduces source', () => {
    for (const f of EXAMPLE_FILES) {
      const b = BASE[f[0]!]!;
      for (const v of [b, transform(b, 'crlf'), transform(b, 'bom')]) {
        const lines = v.toString('utf8').replace(/^\ufeff/, '').split(/\r\n|\n/).map(scalars);
        for (const t of lex(v).tokens) {
          const { start, end } = t.span;
          expect([f, t.text, start.line]).toEqual([f, t.text, end.line]);
          expect([f, t.text, end.column - start.column + 1]).toEqual([f, t.text, scalars(t.text).length]);
          expect([f, lines[start.line - 1]!.slice(start.column - 1, end.column).join('')]).toEqual([f, t.text]);
          if (t.kind !== 'STRING') expect(t.value).toBe(t.text);
          expect(t.span.file).toBe(FILE);
        }
      }
    }
  });
});

// ---------------------------------------------------------------- wide inputs, determinism, purity

describe('AV-B1a lexer: wide inputs, determinism and purity', () => {
  it('1,200-operand group (W02): 2,420 tokens', () => {
    const c = X1.wide.find((w) => w.id === 'W02')!;
    const r = lex(build(c)!);
    expectClean(r);
    expect(r.tokens.length).toBe(2420);
    expect(r.tokens.filter((t) => t.value === 'always').length).toBe(1200);
  });

  it('18,000 operands at exactly the limit (W19): 36,020 tokens', () => {
    const c = X1.wide.find((w) => w.id === 'W19')!;
    const b = build(c)!;
    expect(b.length).toBe(MAX_SOURCE_BYTES);
    const r = lex(b);
    expectClean(r);
    // Predicted 36,019 at the expectations commit b4c8fad: an arithmetic slip in the hand count. Recounted
    // by hand: 19 MIND tokens - always + all ( ) + 18,000 operands + 17,999 commas = 36,020 (AV-B1a.md §7.1).
    expect(r.tokens.length).toBe(36020);
  });

  it('20,000 nested groups and a 130,000-character string lex without recursion', () => {
    const nest = HEAD + 'all('.repeat(20000) + 'x' + ')'.repeat(20000) + '\n';
    const r = lex(nest);
    expectClean(r);
    expect(r.tokens.length).toBe(4 + 40000 + 1 + 20000);
    expect(r.tokens[r.tokens.length - 1]).toEqual(P(')', 3, 100001));
    const long = HEAD + 'x "' + 'a'.repeat(130000) + '"\n';
    const s = lex(long);
    expectClean(s);
    expect(s.tokens[5]!.span).toEqual(span(3, 3, 3, 130004));
    expect(s.tokens[5]!.value.length).toBe(130000);
  });

  it('same input, same result; input bytes not mutated', () => {
    for (const f of EXAMPLE_FILES) {
      const b = Buffer.from(BASE[f[0]!]!);
      const copy = Buffer.from(b);
      const r1 = lex(b);
      const r2 = lex(b);
      expect(r2).toEqual(r1);
      expect(b.equals(copy)).toBe(true);
    }
    const bad = enc(HEAD + 'package policy\n');
    expect(lex(bad)).toEqual(lex(bad));
    // a Uint8Array view (not a Buffer) is accepted the same way
    const u = new Uint8Array(enc(MIND));
    expect(lexNative(u, FILE).tokens).toEqual(MIND_TOKENS);
  });

  it('lexer.ts imports nothing but ./span', () => {
    const src = readFileSync(join(__dirname, '..', '..', 'native', 'lexer.ts'), 'utf8');
    const imports = [...src.matchAll(/(?:import|require)\s*(?:[^'"]*from\s*)?\(?\s*['"]([^'"]+)['"]/g)].map((m) => m[1]);
    expect(imports.every((i) => i === './span')).toBe(true);
    expect(/\b(process|globalThis|Date|Math\.random|fetch|eval)\b/.test(src)).toBe(false);
  });
});

// ---------------------------------------------------------------- Repair 1 (review 58e36610, F1)
//
// Every expected value below was written by hand before lexer.ts changed (Repair 1 expectations commit,
// AV-B1a.md "Repair 1"). The consumer tests run the module as a caller would: the package is compiled
// with the real build configuration (tsconfig.build.json) into a fresh directory, and each scenario runs
// in its own Node process that require()s the compiled native/lexer.js. They check behavior only, so
// they hold for any implementation that keeps recognition private; only the last test of the first
// block is specific to the chosen inventory representation.

const PKG = join(__dirname, '..', '..', '..');
/** Diagnostic without its message (messages are checked elsewhere). */
const D = (phase: string, c: string, s: ReturnType<typeof span>) => ({ phase, code: c, span: s });
const RES = (tokens: unknown[], diagnostics: unknown[] = []) => ({ tokens, diagnostics });

/** Inputs, as bytes, shared by the consumer scenarios. */
const IN: Record<string, Buffer> = {
  B: enc(HEAD + 'predicate policy'), // the reviewer's input
  D: enc(HEAD + 'predicate demo'),
  E: enc(HEAD + 'state policy'),
  F: enc(HEAD + 'state "abc'),
  G: Buffer.concat([enc(HEAD), Buffer.from([0xff])]),
  BIG: Buffer.alloc(MAX_SOURCE_BYTES + 1, 0x20),
};
/** Line 3+k: `<reserved word k> x`; then ordinary identifiers, one per line. */
const ORDINARY = ['demo', 'Policy', 'POLICY', 'policyx', 'xpolicy', 'p.policy', 'policy-1', 'end.package', 'x1'];
IN.W = enc(HEAD + RESERVED_94.map((w) => w + ' x').join('\n') + '\n' + ORDINARY.join('\n') + '\n');

/** Expected results, by hand (columns: `predicate` 1–9, a space, then the second word from column 11). */
const WANT: Record<string, unknown> = {
  B: RES([], [D('L', 'L8', span(3, 11, 3, 16))]),
  D: RES([...L12, R('predicate', 3, 1), N('demo', 3, 11)]),
  E: RES([...L12, R('state', 3, 1), R('policy', 3, 7)]),
  F: RES([], [D('L', 'L6', span(3, 7, 3, 10))]),
  G: RES([], [D('E', 'E2', span(3, 1))]),
  BIG: RES([], [D('E', 'E1', span(1, 1))]),
  W: RES([
    ...L12,
    ...RESERVED_94.flatMap((w, k) => [R(w, 3 + k, 1), N('x', 3 + k, w.length + 2)]),
    ...ORDINARY.map((w, k) => N(w, 3 + 94 + k, 1)),
  ]),
};

/** Mutation attempts. Each line runs on its own; an exception it throws is ignored. `m` is the module, `inv` m.RESERVED_WORDS. */
const MUT: Record<string, string[]> = {
  DELETE: [
    "inv.delete('policy')",
    "inv.splice(Array.prototype.indexOf.call(inv, 'policy'), 1)",
    "delete inv[Array.prototype.indexOf.call(inv, 'policy')]",
    "Set.prototype.delete.call(inv, 'policy')",
  ],
  ADD: ["inv.add('demo')", "inv.push('demo')", "inv[inv.length] = 'demo'", "Set.prototype.add.call(inv, 'demo')"],
  CLEAR: ['inv.clear()', 'inv.length = 0', 'inv.splice(0)', 'Set.prototype.clear.call(inv)'],
  REPLACE: [
    "inv[Array.prototype.indexOf.call(inv, 'policy')] = 'demo'",
    'inv.sort().reverse()',
    "m.RESERVED_WORDS = new Set(['demo'])",
    "Object.defineProperty(m, 'RESERVED_WORDS', { value: ['demo'], writable: true, configurable: true })",
    'm.MAX_SOURCE_BYTES = 3',
  ],
  LIMIT_UP: ['m.MAX_SOURCE_BYTES = 1e9'],
  DETACHED: [
    'const c = [...inv]; c.length = 0; c.push("demo")',
    "const s = new Set(inv); s.delete('policy'); s.add('demo'); s.clear()",
    "Array.from(inv).splice(0)",
  ],
};
MUT.ALL = [...MUT.DELETE!, ...MUT.ADD!, ...MUT.CLEAR!, ...MUT.REPLACE!];

/** One consumer process. Steps: ['lex', input, who] | ['throw', label, who] | ['mutate', set, who]; who is 'a' or 'b'. */
const RUNNER = `
const [mod, cfgPath] = process.argv.slice(2);
const cfg = JSON.parse(require('fs').readFileSync(cfgPath, 'utf8'));
const who = { a: require(mod), b: require(mod.replace(/\\.js$/, '')) };
const out = [];
for (const [op, x, w] of cfg.steps) {
  const m = who[w];
  if (op === 'lex') {
    const r = m.lexNative(Buffer.from(cfg.inputs[x], 'base64'), cfg.file);
    out.push([x, { tokens: r.tokens, diagnostics: r.diagnostics.map((d) => ({ phase: d.phase, code: d.code, span: d.span })) }]);
  } else if (op === 'throw') {
    let threw = false;
    try { m.lexNative(null, cfg.file); } catch (e) { threw = true; }
    out.push([x, threw ? 'threw' : 'returned']);
  } else {
    for (const code of cfg.mutations[x]) { try { new Function('m', 'inv', code)(m, m.RESERVED_WORDS); } catch (e) {} }
  }
}
process.stdout.write(JSON.stringify({ same: who.a === who.b, out }));
`;

let BUILD = '';
const consumer = (steps: [string, string, string?][]) => {
  const cfg = join(BUILD, `cfg-${Math.random().toString(36).slice(2)}.json`);
  const inputs = Object.fromEntries(Object.entries(IN).map(([k, v]) => [k, v.toString('base64')]));
  writeFileSync(cfg, JSON.stringify({ file: FILE, inputs, mutations: MUT, steps: steps.map(([o, x, w]) => [o, x, w ?? 'a']) }));
  const out = execFileSync(process.execPath, [join(BUILD, 'runner.js'), join(BUILD, 'out', 'native', 'lexer.js'), cfg], {
    encoding: 'utf8',
    maxBuffer: 1 << 26,
  });
  const r = JSON.parse(out) as { same: boolean; out: [string, unknown][] };
  expect(r.same).toBe(true);
  return r.out;
};
/** The expected output of a step list: every lex step gives its input's fixed result. */
const expected = (steps: [string, string, string?][]) =>
  steps.filter(([o]) => o !== 'mutate').map(([o, x]) => [x, o === 'throw' ? 'threw' : WANT[x]]);
const check = (steps: [string, string, string?][]) => expect(consumer(steps)).toEqual(expected(steps));

describe('AV-B1a Repair 1: callers cannot change the lexer vocabulary (compiled module)', () => {
  beforeAll(() => {
    BUILD = mkdtempSync(join(tmpdir(), 'av-b1a-r1-'));
    try {
      execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', join(PKG, 'tsconfig.build.json'), '--outDir', join(BUILD, 'out')], {
        cwd: PKG,
        encoding: 'utf8',
      });
    } catch (e) {
      throw new Error('BUILD FAILED: ' + String((e as { stdout?: string }).stdout ?? e));
    }
    writeFileSync(join(BUILD, 'runner.js'), RUNNER);
  }, 120000);
  afterAll(() => {
    if (BUILD) rmSync(BUILD, { recursive: true, force: true });
  });

  it('compiled: removing a reserved word does not change recognition', () => {
    check([['lex', 'B'], ['lex', 'E'], ['mutate', 'DELETE'], ['lex', 'B'], ['lex', 'E']]);
  });

  it('compiled: adding an ordinary identifier does not change recognition', () => {
    check([['lex', 'D'], ['mutate', 'ADD'], ['lex', 'D'], ['lex', 'B']]);
  });

  it('compiled: clearing the exposed inventory does not change recognition', () => {
    check([['lex', 'E'], ['mutate', 'CLEAR'], ['lex', 'B'], ['lex', 'E'], ['lex', 'D']]);
  });

  it('compiled: replacing or modifying exported values does not change behavior', () => {
    check([['lex', 'B'], ['mutate', 'REPLACE'], ['lex', 'B'], ['lex', 'D'], ['lex', 'E'], ['mutate', 'LIMIT_UP'], ['lex', 'BIG']]);
  });

  it('compiled: mutating a detached inventory copy does not change recognition', () => {
    check([['mutate', 'DETACHED'], ['lex', 'B'], ['lex', 'D'], ['lex', 'E']]);
  });

  it('compiled: repeated lexing of identical input gives identical results', () => {
    check([['lex', 'B'], ['lex', 'B'], ['lex', 'B'], ['lex', 'D'], ['lex', 'D'], ['lex', 'D'], ['lex', 'E'], ['lex', 'E']]);
  });

  it('compiled: interleaved lexing of unrelated inputs gives each its own result', () => {
    check([['lex', 'B'], ['lex', 'D'], ['lex', 'G'], ['lex', 'E'], ['lex', 'F'], ['lex', 'B'], ['lex', 'BIG'], ['lex', 'D'], ['lex', 'E']]);
  });

  it('compiled: lexing after a failed call is unaffected', () => {
    check([['lex', 'F'], ['lex', 'B'], ['throw', 'null source'], ['lex', 'D'], ['lex', 'G'], ['lex', 'E'], ['lex', 'BIG'], ['lex', 'B']]);
  });

  it('compiled: mutation attempts before and after the first call', () => {
    check([['mutate', 'ALL'], ['lex', 'B'], ['lex', 'D'], ['lex', 'E']]);
    check([['lex', 'B'], ['lex', 'D'], ['lex', 'E'], ['mutate', 'ALL'], ['lex', 'B'], ['lex', 'D'], ['lex', 'E']]);
  });

  it('compiled: multiple consumers of one loaded module', () => {
    check([['lex', 'B', 'a'], ['mutate', 'ALL', 'b'], ['lex', 'B', 'a'], ['lex', 'D', 'b'], ['lex', 'E', 'a'], ['mutate', 'ALL', 'a'], ['lex', 'B', 'b']]);
  });

  it('compiled: every reserved word and representative ordinary identifiers after all mutation attempts', () => {
    check([['lex', 'W'], ['mutate', 'ALL'], ['mutate', 'DETACHED'], ['lex', 'W']]);
  });

  it('TypeScript import: mutation attempts through RESERVED_WORDS do not change recognition', () => {
    jest.isolateModules(() => {
      const m = require('../../native/lexer') as Record<string, unknown> & { lexNative: typeof lexNative };
      const run = (k: string) => {
        const r = m.lexNative(IN[k]!, FILE);
        return { tokens: r.tokens, diagnostics: r.diagnostics.map(strip) };
      };
      expect(run('B')).toEqual(WANT.B);
      for (const code of MUT.ALL!) {
        try {
          new Function('m', 'inv', code)(m, m.RESERVED_WORDS);
        } catch {
          // a refused mutation is one acceptable outcome
        }
      }
      for (const k of ['B', 'D', 'E', 'W']) expect(run(k)).toEqual(WANT[k]);
    });
  });

  it('RESERVED_WORDS is a frozen array of the 94 words (implementation-specific)', () => {
    expect(Array.isArray(RESERVED_WORDS)).toBe(true);
    expect(Object.isFrozen(RESERVED_WORDS)).toBe(true);
    expect([...RESERVED_WORDS]).toEqual([...RESERVED_94].sort());
  });
});

describe('AV-B1a Repair 1: precedence contrasts and raw spans (pinned current behavior)', () => {
  it('lone CR gives L2, contrasted with CRLF and with an unterminated string', () => {
    expectOnly(lex(HEAD + 'x\ry\n'), 'L2', span(3, 2));
    expect(lex(HEAD + 'x\r\ny\n')).toEqual(RES([...L12, N('x', 3, 1), N('y', 4, 1)]));
    // a lone CR inside a string is L2 at the CR, not L6: the line has not ended (AV-A2a §3, §5.6)
    expectOnly(lex(HEAD + '"ab\r'), 'L2', span(3, 4));
    expectOnly(lex(HEAD + '"ab\rc"\n'), 'L2', span(3, 4));
    // CRLF does end the line: the string is unterminated, L6 to the last character before CRLF
    expectOnly(lex(HEAD + '"ab\r\n'), 'L6', span(3, 1, 3, 3));
    // a comment stops at the CR, which is then L2
    expectOnly(lex(HEAD + '# c\r'), 'L2', span(3, 4));
    // in the header the V rules are read first: a lone CR after the version word fails line 1's shape
    expectOnly(lex('language ppl-1\rcapabilities ppl-core-v0\n'), 'V1', span(1, 1, 1, 39));
  });

  it('missing separator gives L7 at the first missing separator, before errors inside the glued token', () => {
    expectOnly(lex(HEAD + 'label"x"y'), 'L7', span(3, 6));
    expectOnly(lex(HEAD + 'label"\\q"'), 'L7', span(3, 6));
    expectOnly(lex(HEAD + 'label "\\q"'), 'L4', span(3, 8, 3, 9));
    expectOnly(lex(HEAD + 'label"abc'), 'L7', span(3, 6));
    expectOnly(lex(HEAD + 'label "abc'), 'L6', span(3, 7, 3, 10));
    expectOnly(lex(HEAD + 'a"x"$'), 'L7', span(3, 2));
    expectOnly(lex(HEAD + 'x$"y"'), 'L1', span(3, 2));
    expectOnly(lex(HEAD + 'a#b'), 'L7', span(3, 2));
  });

  it('header whitespace: only space and tab separate; NBSP belongs to the word (V2/V4) or breaks the line shape (V1/V3)', () => {
    const L2OK = '\ncapabilities ppl-core-v0\n';
    expectOnly(lex('language ppl-1\u00a0' + L2OK), 'V2', span(1, 10, 1, 15));
    expectOnly(lex('language \u00a0ppl-1' + L2OK), 'V2', span(1, 10, 1, 15));
    expectOnly(lex('language\u00a0ppl-1' + L2OK), 'V1', span(1, 1, 1, 14));
    expectOnly(lex('language ppl-1 \u00a0' + L2OK), 'V1', span(1, 1, 1, 16));
    expectOnly(lex('language ppl-1 x' + L2OK), 'V1', span(1, 1, 1, 16));
    expectOnly(lex('language ppl-1\ncapabilities ppl-core-v0\u00a0\n'), 'V4', span(2, 14, 2, 25));
    expectOnly(lex('language ppl-1\ncapabilities\u00a0ppl-core-v0\n'), 'V3', span(2, 1, 2, 24));
    expect(lex('language\tppl-1\t' + L2OK)).toEqual(RES([R('language', 1, 1), N('ppl-1', 1, 10), R('capabilities', 2, 1), N('ppl-core-v0', 2, 14)]));
  });

  it('raw inclusive spans: comment character, missing header line, incomplete escape, supplementary character, EOF, E1', () => {
    // one actual character inside a comment
    expectOnly(lex(HEAD + '# \u200b'), 'L3', span(3, 3));
    expectOnly(lex(HEAD + '# \u{1F600}\u200b'), 'L3', span(3, 4));
    // a missing or empty header line: start = end at column 1 of a line with no character there
    expectOnly(lex(''), 'V1', span(1, 1));
    expectOnly(lex('language ppl-1'), 'V3', span(2, 1));
    expectOnly(lex('language ppl-1\n'), 'V3', span(2, 1));
    // incomplete escapes at end of file: from the backslash to the last character present
    expectOnly(lex(HEAD + '"\\'), 'L4', span(3, 2));
    expectOnly(lex(HEAD + '"\\u'), 'L5', span(3, 2, 3, 3));
    expectOnly(lex(HEAD + '"\\u{12'), 'L5', span(3, 2, 3, 6));
    expectOnly(lex(HEAD + '"\\u{12"'), 'L5', span(3, 2, 3, 7));
    // a supplementary character is one column, as a token character and as an invalid character
    expect(lex(HEAD + '"\u{1F600}" x')).toEqual(RES([...L12, T('STRING', '"\u{1F600}"', 3, 1, 3, '\u{1F600}'), N('x', 3, 5)]));
    expectOnly(lex(HEAD + '\u{1F600}'), 'L1', span(3, 1));
    // unexpected end of file: L6 to the last character; a header-only file has no end-of-input token
    expectOnly(lex(HEAD + '"abc'), 'L6', span(3, 1, 3, 4));
    expectOnly(lex(HEAD + '"'), 'L6', span(3, 1));
    expect(lex('language ppl-1\ncapabilities ppl-core-v0')).toEqual(RES(L12));
    // invalid bytes: E2 where the first invalid sequence would start (no decoded character exists there)
    expectOnly(lex(Buffer.concat([enc(HEAD), Buffer.from([0xe2, 0x82])])), 'E2', span(3, 1));
    expectOnly(lex(Buffer.concat([enc(HEAD + 'ab'), Buffer.from([0xff])])), 'E2', span(3, 3));
    // E1: file level, reported at 1:1 before decoding
    expectOnly(lex(Buffer.alloc(MAX_SOURCE_BYTES + 1, 0x61)), 'E1', span(1, 1));
  });
});
