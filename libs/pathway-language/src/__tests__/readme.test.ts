/**
 * EXPERIMENTAL, NONCLINICAL. Card P7.1: the library README and the try README say what is true.
 * Every diagnostic code is listed, and every `try:ppl` command they show runs.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { run } from '../try/try-ppl';

const LIB = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
const README = read('README.md');
const TRY = read('try/README.md');

describe('the diagnostic codes in README.md (card P7.1)', () => {
  // The codes as the type states them, read from the source so that a new code fails here until it is listed.
  const union = /export type PplCode =([^;]+);/.exec(read('src/text/diagnostic.ts'))![1]!;
  const codes = [...union.matchAll(/'([A-Z_]+)'/g)].map((m) => m[1]!);
  const rows = [...README.matchAll(/^\| `([A-Z_]+)` \| (error|warning) \| .+ \|$/gm)].map((m) => m[1]!);

  it('the type has codes, and the search finds them', () => expect(codes.length).toBeGreaterThan(30));
  it('every code has one row, and no row names a code that does not exist', () => expect([...rows].sort()).toEqual([...codes].sort()));
});

describe('the commands the READMEs show (card P7.1)', () => {
  const PREFIX = 'npm run -s try:ppl -- ';
  const commands = (text: string) => text.split('\n').filter((line) => line.startsWith(PREFIX)).map((line) => line.slice(PREFIX.length).trim());
  // The assessment commands write state and depend on each other in order; try-assess.test.ts runs them.
  const single = (line: string) => !/^(request|respond)\b/.test(line) && !/<[^>]+>/.test(line);
  const all = [...new Set([...commands(README), ...commands(TRY)])].filter(single);

  it('there are commands to run, text ones among them', () => {
    expect(all.length).toBeGreaterThan(5);
    expect(all.some((c) => c.includes('.pplcase'))).toBe(true);
  });
  it.each(all)('runs: %s', (command) => {
    const out = run(command.split(/\s+/), LIB);
    expect([out.code, out.stderr]).toEqual([0, '']);
  });
  it('the other commands of the quick start are scripts of package.json', () => {
    const scripts = Object.keys(JSON.parse(read('package.json')).scripts);
    const shown = [...README.matchAll(/^npm run (?:-s )?([a-z:]+)/gm)].map((m) => m[1]!);
    expect(shown.length).toBeGreaterThan(2);
    for (const script of shown) expect(scripts).toContain(script);
  });
  it('both READMEs keep the warning', () => {
    expect(README).toMatch(/not for patient care/i);
    expect(TRY).toMatch(/not for patient care|nonclinical/i);
  });
});
