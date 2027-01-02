import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

/**
 * P3.0a, the check: `src/time/` and `src/clinic-time/` are the only code in the library that reads, compares,
 * counts or writes a date or a time. This test fails when such code appears anywhere else in `src/` or `try/`.
 *
 * There is no allow-list beyond this file itself, and test files are searched like any other. The two exceptions
 * that the rules themselves need: the generated parser is not searched, and the tests of the clinic's clock
 * import it.
 */

const PACKAGE = join(__dirname, '..', '..', '..');
const THIS_FILE = 'src/__tests__/time/no-date-logic.test.ts';
const GENERATED = 'src/text/grammar/generated/';
const PART_A = 'src/time/';
const PART_B = 'src/clinic-time/';
const PART_B_TESTS = 'src/__tests__/clinic-time/';
/** A case file is a source of records, and whoever reads a source asks the clinic's clock. Nothing that runs a program imports it. */
const CASE_READER = 'src/case/parse.ts';

type Rule = { readonly what: string; readonly found: RegExp };

/** A regular expression written in the code: after a sign that a value follows, and not a comment. */
const PATTERN = /(?:^|[(,=:[!&|?{};]|\breturn)\s*\/(?![/*])((?:[^/\\\n]|\\.)+)\//g;
const patternsIn = (line: string): string[] => [...line.matchAll(PATTERN)].map((match) => match[1]!).concat(/\bRegExp\(/.test(line) ? [line] : []);

/** What no file outside the two folders may hold. */
const OUTSIDE: readonly Rule[] = [
  { what: 'new Date', found: /\bnew\s+Date\b/ },
  { what: 'Date.now', found: /\bDate\s*\.\s*now\b/ },
  { what: 'Date.parse', found: /\bDate\s*\.\s*parse\b/ },
  { what: 'Date.UTC', found: /\bDate\s*\.\s*UTC\b/ },
  { what: 'Intl.', found: /\bIntl\s*\./ },
  { what: 'toISOString', found: /toISOString/ },
  { what: 'getTimezoneOffset', found: /getTimezoneOffset/ },
  { what: 'process.env.TZ', found: /process\s*\.\s*env\s*(\.\s*TZ\b|\[\s*['"`]TZ['"`]\s*\])/ },
  { what: 'the number 86400', found: /(?<![\d_.])86_?400(?:_?000)?(?![\d_])/ },
  { what: 'the number 3600000', found: /(?<![\d_.])3_?600_?000(?![\d_])/ },
  { what: 'a pattern that matches a date', found: /(\\d|\[0-9\])(\{4\}|\\d\\d\\d|\[0-9\]\[0-9\]\[0-9\])-/ },
];
const IMPORT_OF_PART_B = /(from\s+|require\(\s*|import\(\s*)['"`][^'"`]*clinic-time/;

/** Every finding in one file, as `path:line what`. `path` is relative to the package, with `/` between folders. */
function findingsIn(path: string, text: string): string[] {
  if (path === THIS_FILE || path.startsWith(GENERATED)) return [];
  const inside = path.startsWith(PART_A) || path.startsWith(PART_B);
  const found: string[] = [];
  text.split('\n').forEach((line, index) => {
    const at = (what: string) => found.push(`${path}:${index + 1} ${what}`);
    if (inside) {
      // Inside the two folders the machine's date type is refused as a whole word, and only part B may use the platform's zone rules.
      if (/\bDate\b/.test(line)) at('Date');
      if (path.startsWith(PART_A) ? /\bIntl\b/.test(line) : /\bIntl\b(?!\.DateTimeFormat\b)/.test(line)) at('Intl');
      return;
    }
    for (const rule of OUTSIDE) if (rule.found.test(line)) at(rule.what);
    if (patternsIn(line).some((pattern) => /week/i.test(pattern))) at('a pattern that contains week');
    if (path.startsWith('src/') && !path.startsWith(PART_B_TESTS) && path !== CASE_READER && IMPORT_OF_PART_B.test(line)) at('an import of clinic-time');
  });
  return found;
}

function filesUnder(folder: string): string[] {
  return readdirSync(join(PACKAGE, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = `${folder}/${entry.name}`;
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

describe('date logic lives only in src/time and src/clinic-time (P3.0a)', () => {
  const files = ['src', 'try'].flatMap(filesUnder);

  it('the search reaches the whole tree', () => {
    expect(relative(PACKAGE, __filename).split(sep).join('/')).toBe(THIS_FILE);
    for (const path of [THIS_FILE, 'src/time/index.ts', 'src/clinic-time/index.ts', 'src/text/conditions.ts', 'src/__tests__/text/robustness.test.ts', 'src/try/try-ppl.ts', 'try/README.md']) {
      expect(files).toContain(path);
    }
    expect(files.some((path) => path.startsWith(GENERATED))).toBe(true);
  });

  it('the clean tree passes', () => {
    expect(files.flatMap((path) => findingsIn(path, readFileSync(join(PACKAGE, path), 'utf8')))).toEqual([]);
  });

  it.each([
    ['new Date', 'const now = new Date();'],
    ['new Date', 'const then = new Date(text);'],
    ['Date.now', 'const started = Date.now();'],
    ['Date.parse', 'const ms = Date.parse(text);'],
    ['Date.UTC', 'const ms = Date.UTC(2026, 11, 27);'],
    ['Intl.', "const f = new Intl.DateTimeFormat('en');"],
    ['toISOString', 'const text = value.toISOString();'],
    ['getTimezoneOffset', 'const minutes = value.getTimezoneOffset();'],
    ['process.env.TZ', 'const zone = process.env.TZ;'],
    ['process.env.TZ', "const zone = process.env['TZ'];"],
    ['the number 86400', 'const days = seconds / 86400;'],
    ['the number 86400', 'const days = ms / 86_400_000;'],
    ['the number 86400', 'const days = ms / 86400000;'],
    ['the number 3600000', 'const hours = ms / 3600000;'],
    ['the number 3600000', 'const hours = ms / 3_600_000;'],
    ['a pattern that matches a date', 'const isDate = /^\\d{4}-\\d{2}-\\d{2}$/.test(text);'],
    ['a pattern that matches a date', 'const isDate = /^[0-9]{4}-[0-9]{2}/.test(text);'],
    ['a pattern that matches a date', "const isDate = new RegExp('^\\\\d{4}-\\\\d{2}').test(text);"],
    ['a pattern that contains week', 'const unit = /^(day|week)s?$/.test(word);'],
    ['a pattern that contains week', "const unit = new RegExp('^weeks?$').test(word);"],
    ['a pattern that contains week', 'return /weeks?/.test(word);'],
  ])('a file outside the two folders that holds %s fails: %s', (what, line) => {
    for (const path of ['src/text/planted.ts', 'src/__tests__/text/planted.test.ts', 'try/planted.ts']) {
      expect(findingsIn(path, `const before = 1;\n${line}\n`)).toEqual([`${path}:2 ${what}`]);
    }
  });

  it('an import of clinic-time from anywhere else in src fails', () => {
    expect(findingsIn('src/text/planted.ts', "import { toRecordDate } from '../clinic-time';")).toEqual(['src/text/planted.ts:1 an import of clinic-time']);
    expect(findingsIn('src/record/planted.ts', "const clock = require('../clinic-time/index');")).toEqual(['src/record/planted.ts:1 an import of clinic-time']);
    expect(findingsIn('src/__tests__/time/planted.test.ts', "import { checkZone } from '../../clinic-time';")).toEqual(['src/__tests__/time/planted.test.ts:1 an import of clinic-time']);
    // Its own tests import it, and part A may be imported from anywhere.
    expect(findingsIn('src/__tests__/clinic-time/planted.test.ts', "import { checkZone } from '../../clinic-time';")).toEqual([]);
    expect(findingsIn('src/text/planted.ts', "import { lengthWord } from '../time';")).toEqual([]);
  });

  it('inside the two folders the machine date type fails too, and only part B may use Intl.DateTimeFormat', () => {
    expect(findingsIn('src/time/planted.ts', 'const now = new Date();')).toEqual(['src/time/planted.ts:1 Date']);
    expect(findingsIn('src/clinic-time/planted.ts', 'const ms = Date.now();')).toEqual(['src/clinic-time/planted.ts:1 Date']);
    expect(findingsIn('src/clinic-time/planted.ts', 'function f(value: Date) {}')).toEqual(['src/clinic-time/planted.ts:1 Date']);
    expect(findingsIn('src/time/planted.ts', "const f = new Intl.DateTimeFormat('en');")).toEqual(['src/time/planted.ts:1 Intl']);
    expect(findingsIn('src/clinic-time/planted.ts', "const f = new Intl.DateTimeFormat('en');")).toEqual([]);
    expect(findingsIn('src/clinic-time/planted.ts', "const f = new Intl.RelativeTimeFormat('en');")).toEqual(['src/clinic-time/planted.ts:1 Intl']);
  });

  it('the names of the module are not the machine date type, and words in a message are not a pattern', () => {
    const text = [
      "import { readDate } from '../time';",
      "import type { CalendarDate, RecordDate } from '../time';",
      'const made: RecordDate | CalendarDate | null = null;',
      "report('SYNTAX_ERROR', span, `'${clause}' takes a length of time in hours, days or weeks, such as 5 days.`);",
      '// week and weeks are one unit. A date such as 2026-12-27 in a comment is not date logic.',
      "const unit = ['day', 'week'].includes(word) ? 1 / 7 : 86401;",
    ].join('\n');
    expect(findingsIn('src/text/planted.ts', text)).toEqual([]);
    expect(findingsIn('src/time/planted.ts', text)).toEqual([]);
  });
});
