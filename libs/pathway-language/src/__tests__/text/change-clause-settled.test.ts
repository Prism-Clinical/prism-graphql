import { changeClause } from '../../text/change-clause';
import type { ClauseChange } from '../../text/change-clause';
import { partsOf } from '../../text/parts';

/** B2.4: the points that were settled while the tests in change-clause.test.ts were written, and what the builder met. */

const FILE = 'x.ppl';
// With the marker in a hole, so that parts.test.ts does not collect these as plans.
const TITLE = `${'ppl 2'} library X`;
const HEAD = `${TITLE} version '1'`;
const lines = (...all: string[]): string => [...all, ''].join('\n');
const replace = (at: number, text: string): ClauseChange => ({ change: 'replace', at, text });
const add = (text: string): ClauseChange => ({ change: 'add', text });
const refusedOf = (text: string, part: number, change: ClauseChange) => {
  const result = changeClause(text, FILE, part, change)!;
  if (!('refused' in result)) throw new Error(`Not refused: ${result.text}`);
  return result.refused;
};

const DEFINE = lines(HEAD, 'define "D": "S"', '  cites "K" // why', 'define "E": "S"');

it('says that nothing was typed, also for a comment alone', () => {
  for (const typed of ['', ' \n', '/* c */', '// c']) {
    for (const change of [replace(0, typed), add(typed)]) expect(refusedOf(DEFINE, 1, change)).toEqual({ reason: 'empty', parts: [], comments: [], diagnostics: [] });
  }
});

it('takes the white space around the typed text away, and gives it the line breaks of the file', () => {
  const crlf = DEFINE.replace(/\n/g, '\r\n');
  expect(changeClause(crlf, FILE, 1, replace(0, '\n cites "K",\n    "L"\t\n'))).toEqual({ text: crlf.replace('cites "K"', 'cites "K",\r\n    "L"') });
  expect(changeClause(DEFINE, FILE, 1, add(' cites "K",\r\n    "L" '))).toEqual({ text: DEFINE.replace('// why\n', '// why\n  cites "K",\n    "L"\n') });
});

it('indents the first clause of a part by two more than the line of the part', () => {
  const text = lines(HEAD, 'definitions {', `\t  valueset "V": 'v' // v`, '}');
  expect(changeClause(text, FILE, 1, add('cites "K"'))).toEqual({ text: text.replace('// v\n', '// v\n\t    cites "K"\n') });
  // With a brace on that line the clause goes before the brace.
  const brace = lines(HEAD, 'definitions {', `  valueset "V": 'v' }`);
  expect(changeClause(brace, FILE, 1, add('cites "K"'))).toEqual({ text: brace.replace(`'v' }`, `'v'\n    cites "K" }`) });
  const marked = `\uFEFF${TITLE}\n`;
  expect(changeClause(marked, FILE, 0, add("rationale 'r'"))).toEqual({ text: `\uFEFF${TITLE}\n  rationale 'r'\n` });
});

it('puts a version before an include that would take it as its own', () => {
  const text = lines(TITLE, 'include S', 'include T');
  expect(changeClause(text, FILE, 0, add("version '1'"))).toEqual({ text: lines(TITLE, "version '1'", 'include S', 'include T') });
});

it('gives the mistake of the place behind the last clause when none fits', () => {
  const text = lines(HEAD, 'definitions {', `  codesystem "C": 'c'`, "    version '1'", '    cites "K"', '}');
  const last = partsOf(text.replace('"K"\n', `"K"\n    label 'x'\n`), FILE).parts![1]!;
  expect(last.kind).toBeNull();
  expect(refusedOf(text, 1, add("label 'x'"))).toEqual({ reason: 'cannot be read', parts: [1], comments: [], diagnostics: last.diagnostics });
});

it('names this part when it has become two, and when a comment is opened in it', () => {
  expect(refusedOf(DEFINE, 1, replace(0, 'cites "K" define "N": "S"'))).toEqual({ reason: 'reaches others', parts: [1], comments: [], diagnostics: [] });
  expect(refusedOf(DEFINE, 1, replace(0, 'cites "K" /*'))).toMatchObject({ reason: 'cannot be read', parts: [1] });
});

it('refuses words that would change the opening of the statement', () => {
  const words = 'and "T" cites "L"';
  expect(refusedOf(lines(HEAD, 'define "D": "S"'), 1, add(words))).toMatchObject({ reason: 'reaches others', parts: [1] });
  // Here they can only be read before the first clause, where they would change the opening too.
  expect(refusedOf(DEFINE, 1, add(words))).toMatchObject({ reason: 'cannot be read', parts: [1] });
  expect(refusedOf(DEFINE, 1, replace(0, 'and "T" cites "K"'))).toMatchObject({ reason: 'reaches others', parts: [1] });
  // A comment before the clause is no word.
  expect(changeClause(DEFINE, FILE, 1, replace(0, '/* new */ cites "L"'))).toEqual({ text: DEFINE.replace('cites "K"', '/* new */ cites "L"') });
});

it('goes behind a comment of several lines that begins beside the last clause', () => {
  const text = lines(HEAD, 'define "D": "S"', '  cites "K" /* a', '    // b */ // c', 'define "E": "S"');
  expect(changeClause(text, FILE, 1, add("rationale 'r'"))).toEqual({ text: text.replace('// c\n', "// c\n  rationale 'r'\n") });
});

it('knows a comment again that was typed with the other line break', () => {
  const text = lines(HEAD, 'define "D": "S"', '  cites "K", /* a', '  b */ "L"').replace(/\n/g, '\r\n');
  expect(changeClause(text, FILE, 1, replace(0, 'cites /* a\n  b */ "L"'))).toEqual({ text: text.replace('"K", ', '') });
});

it('finds the place before thousands of includes without reading the header for each', () => {
  const text = lines(HEAD, ...Array.from({ length: 4000 }, (_, i) => `include S${i} version '1'`));
  expect(text.length).toBeLessThan(128 * 1024);
  const start = performance.now();
  partsOf(text, FILE);
  const one = performance.now() - start;
  const from = performance.now();
  expect(changeClause(text, FILE, 0, add('nonclinical'))).toEqual({ text: text.replace("X version '1'", "X version '1' nonclinical") });
  expect(performance.now() - from).toBeLessThan(20 * one + 1000);
}, 120_000);
