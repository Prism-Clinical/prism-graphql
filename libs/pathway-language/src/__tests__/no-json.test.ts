import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import * as ts from 'typescript';

/**
 * EXPERIMENTAL, NONCLINICAL. Card P5.11, the check (R-GUARD-1, R-EDGE-1, R-EDGE-4, T17): JSON stays out of the
 * library. This test fails when JSON comes back into `src/` or `try/`. It does not search `docs/`.
 *
 * In the library's own code (everything in `src/` outside `src/__tests__/`, and `try/`) it refuses:
 *   a `.json` file, `JSON.parse`, `JSON.stringify`, `JsonValue`, `canonicalize` and a JSON import.
 *   The one exception is the printed `--json` output of the two `try` commands (PRINTED below).
 * In the tests (`src/__tests__/`) it refuses:
 *   a `.json` file, a JSON import, reading any `.json` file, `JsonValue` and `canonicalize`.
 *   `JSON.parse` and `JSON.stringify` stay allowed there as a tool on values in memory (to copy a value, to compare
 *   two results, to read what `--json` printed). This is the owner-facing choice recorded in the card: the stricter
 *   form, with no JSON call in the tests either, can still be asked for.
 *   The package's own `package.json` may be read: it is the package's description, not data.
 *
 * It also keeps three types from becoming a new "any value":
 *   `IdValue` is named only where an identity is written (ID_VALUE below);
 *   `UnreadValue` is named only in `src/record/` and in the one file that stores it (`src/s1/payload.ts`);
 *   in `src/record/` and `src/number/` text never becomes a 64-bit number: `Number(`, `parseFloat` and a unary `+`
 *   are refused;
 *   and no function of the public API takes `unknown`, `any` or `object` as a program or a record (LOOSE_INPUTS).
 *
 * There is no allow-list beyond this file itself. The date check (`time/no-date-logic.test.ts`, P3.0a) stays a test
 * of its own.
 */

const PACKAGE = join(__dirname, '..', '..');
const THIS_FILE = 'src/__tests__/no-json.test.ts';
const TESTS = 'src/__tests__/';

/** The one JSON the library still writes: what `--json` prints. The most `JSON.stringify` calls each file may hold. */
const PRINTED: { readonly [path: string]: number } = { 'src/try/try-ppl.ts': 2, 'src/try/try-assess.ts': 1 };

/** Where an identity is written, and so where `IdValue` may be named. */
const ID_VALUE = (path: string) =>
  path.startsWith('src/identity/') || /^src\/assessment[^/]*\.ts$/.test(path) || ['src/identity.ts', 'src/s1/payload.ts', 'src/text/period.ts', 'src/compile/legacy-rules.ts'].includes(path);
const UNREAD_VALUE = (path: string) => path.startsWith('src/record/') || path === 'src/s1/payload.ts';
const NUMBERS = (path: string) => path.startsWith('src/record/') || path.startsWith('src/number/');

const JSON_IMPORT = /(\bfrom\s+|\brequire\(\s*|\bimport\(\s*|\bimport\s+)['"`][^'"`]*\.json['"`]/;
// ponytail: a read is seen only when it stands on one line with the `.json` name or with JSON.parse. A read spread
// over several lines passes; catch it in review, or parse the code here if it ever happens.
const READS_JSON_FILE = /\b(readFileSync|readdirSync|readFile|createReadStream|openSync)\s*\([^\n]*\.json\b|\bJSON\s*\.\s*parse\s*\(\s*\w*(read|load)\w*\s*\(/i;
/** A unary plus: after a sign that a value follows, and before a name, a bracket or text. */
const UNARY_PLUS = /(?:[=(,:?&|!{[;<>*/%-]|\breturn|\btypeof)\s*\+(?![+=])\s*[A-Za-z_$('"`]/;

/** Every finding in one file, as `path:line what`. `path` is relative to the package, with `/` between folders. */
function findingsIn(path: string, text: string): string[] {
  if (path === THIS_FILE) return [];
  if (path.endsWith('.json')) return [`${path} a .json file`];
  if (!/\.[cm]?[jt]sx?$/.test(path)) return [];
  const found: string[] = [];
  const test = path.startsWith(TESTS);
  let written = 0;
  // Comments are not code: a comment may say what was removed.
  const lines = text.replace(/\/\*[^]*?\*\//g, (comment) => comment.replace(/[^\n]/g, '')).split('\n');
  lines.forEach((whole, index) => {
    const line = whole.replace(/(^|\s)\/\/.*/, '');
    const at = (what: string) => found.push(`${path}:${index + 1} ${what}`);
    if (/\bJsonValue\b/.test(line)) at('JsonValue');
    if (/\bcanonicalize\b/.test(line)) at('canonicalize');
    if (JSON_IMPORT.test(line)) at('a JSON import');
    if (test) {
      if (READS_JSON_FILE.test(line) && !/['"`/]package\.json['"`]/.test(line)) at('reading a .json file');
      return;
    }
    if (/\bJSON\s*\.\s*parse\b/.test(line)) at('JSON.parse');
    for (const _ of line.matchAll(/\bJSON\s*\.\s*stringify\b/g)) if ((written += 1) > (PRINTED[path] ?? 0)) at('JSON.stringify');
    if (/\bIdValue\b/.test(line) && !ID_VALUE(path)) at('IdValue');
    if (/\bUnreadValue\b/.test(line) && !UNREAD_VALUE(path)) at('UnreadValue');
    if (NUMBERS(path)) {
      if (/\bNumber\s*\(/.test(line)) at('Number(');
      if (/\bparseFloat\b/.test(line)) at('parseFloat');
      if (UNARY_PLUS.test(line)) at('a unary +');
    }
  });
  return found;
}

/**
 * The inputs of the public API that are typed `unknown`, `any` or `object`: each parameter of each exported function,
 * and each member of a parameter, as `function parameter` or `function parameter.member`.
 */
function looseInputs(entry: string): string[] {
  const program = ts.createProgram([entry], { strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, moduleResolution: ts.ModuleResolutionKind.Node10, esModuleInterop: true, skipLibCheck: true, noEmit: true, types: ['node'], typeRoots: [join(PACKAGE, 'node_modules', '@types')] });
  const checker = program.getTypeChecker();
  const module = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!;
  const loose = (type: ts.Type) => (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.NonPrimitive)) !== 0;
  const found: string[] = [];
  for (const exported of checker.getExportsOfModule(module)) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    if (symbol.valueDeclaration === undefined) continue;
    for (const signature of checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration).getCallSignatures()) {
      for (const parameter of signature.getParameters()) {
        const type = checker.getTypeOfSymbolAtLocation(parameter, parameter.valueDeclaration!);
        if (loose(type)) found.push(`${exported.name} ${parameter.name}`);
        for (const member of type.getProperties()) if (loose(checker.getTypeOfSymbol(member))) found.push(`${exported.name} ${parameter.name}.${member.name}`);
      }
    }
  }
  return found.sort();
}

function filesUnder(folder: string): string[] {
  return readdirSync(join(PACKAGE, folder), { withFileTypes: true }).flatMap((entry) => {
    const path = `${folder}/${entry.name}`;
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

describe('JSON stays out of the library (P5.11, R-GUARD-1)', () => {
  const files = ['src', 'try'].flatMap(filesUnder);
  const one = (path: string, text: string, what: string) => expect(findingsIn(path, text)).toEqual([`${path}:1 ${what}`]);

  it('the search reaches the whole tree', () => {
    expect(relative(PACKAGE, __filename).split(sep).join('/')).toBe(THIS_FILE);
    for (const path of [THIS_FILE, 'src/index.ts', 'src/s1/payload.ts', 'src/record/build.ts', 'src/number/index.ts', 'src/try/try-ppl.ts', 'src/__tests__/support/history.ts', 'try/README.md']) {
      expect(files).toContain(path);
    }
  });

  it('the tree is clean', () => {
    expect(files.flatMap((path) => findingsIn(path, path.endsWith('.json') ? '' : readFileSync(join(PACKAGE, path), 'utf8')))).toEqual([]);
  });

  describe('T17: each planted mistake fails the check', () => {
    it('a .json file, anywhere', () => {
      for (const path of ['src/s1/planted.json', 'src/__tests__/programs/planted.json', 'try/scenarios/planted.json']) expect(findingsIn(path, '{}')).toEqual([`${path} a .json file`]);
    });

    it('JSON.parse and JSON.stringify in library code and in try/', () => {
      for (const path of ['src/s1/planted.ts', 'src/try/planted.ts', 'try/planted.ts']) {
        one(path, 'const value = JSON.parse(text);', 'JSON.parse');
        one(path, 'const text = JSON . stringify(value);', 'JSON.stringify');
      }
    });

    it('JsonValue, canonicalize and a JSON import, in library code and in tests', () => {
      for (const path of ['src/s1/planted.ts', 'src/__tests__/planted.test.ts', 'try/planted.ts']) {
        one(path, 'export type Content = JsonValue;', 'JsonValue');
        one(path, "import canonicalize from 'canonicalize';", 'canonicalize');
        one(path, "import data from './data.json';", 'a JSON import');
        one(path, "const data = require('../fixtures/data.json');", 'a JSON import');
        one(path, "const data = await import('./data.json');", 'a JSON import');
      }
    });

    it('a test that reads a .json file', () => {
      const path = 'src/__tests__/planted.test.ts';
      one(path, "const data = JSON.parse(readFileSync(join(DOCS, 'examples', name), 'utf8'));", 'reading a .json file');
      one(path, "const text = readFileSync('try/scenarios/established.json', 'utf8');", 'reading a .json file');
      one(path, 'const load = (p: string) => JSON.parse(read(p));', 'reading a .json file');
    });

    it('one more JSON.stringify in a file that prints --json', () => {
      const path = 'src/try/try-ppl.ts';
      const text = readFileSync(join(PACKAGE, path), 'utf8');
      expect(findingsIn(path, text)).toEqual([]);
      expect(findingsIn(path, `${text}\nconst more = JSON.stringify(1);`)).toEqual([`${path}:${text.split('\n').length + 1} JSON.stringify`]);
      one(path, 'const value = JSON.parse(text);', 'JSON.parse');
    });

    it('IdValue and UnreadValue outside their places', () => {
      one('src/s6/planted.ts', "import type { IdValue } from '../identity/encode';", 'IdValue');
      one('src/execute/planted.ts', 'export function run(input: IdValue) {}', 'IdValue');
      one('src/s6/planted.ts', "import type { UnreadValue } from '../record/types';", 'UnreadValue');
      one('src/assessment.ts', 'const kept: UnreadValue = value;', 'UnreadValue');
    });

    it('text made into a 64-bit number in src/record/ and src/number/', () => {
      for (const path of ['src/record/planted.ts', 'src/number/planted.ts']) {
        one(path, 'const n = Number(text);', 'Number(');
        one(path, 'const n = parseFloat(text);', 'parseFloat');
        one(path, 'const n = +text;', 'a unary +');
        one(path, 'return +digits.join("");', 'a unary +');
        one(path, 'const n = f(a, +(b));', 'a unary +');
      }
    });

    it('a public function that takes a program or a record as unknown, any or object', () => {
      const folder = mkdtempSync(join(tmpdir(), 'ppl-guard-'));
      try {
        const entry = join(folder, 'index.ts');
        writeFileSync(entry, 'export function run(program: unknown, input: { records: object; more: any; name: string }): void {}\nexport function fine(program: { id: string }): void {}\n');
        expect(looseInputs(entry)).toEqual(['run input.more', 'run input.records', 'run program']);
      } finally {
        rmSync(folder, { recursive: true });
      }
    });
  });

  describe('what is not a mistake', () => {
    it('a comment, a message in words and JSON in memory in a test', () => {
      expect(findingsIn('src/s1/planted.ts', '// JSON.parse was here until card P5.11\n/* JsonValue,\n canonicalize */\nfail(`${name} must be plain JSON`);')).toEqual([]);
      expect(findingsIn('src/__tests__/planted.test.ts', 'const copy = JSON.parse(JSON.stringify(value));\nconst printed = JSON.parse(result.stdout);')).toEqual([]);
      expect(findingsIn('src/__tests__/planted.test.ts', "const scripts = JSON.parse(read('package.json')).scripts;")).toEqual([]);
      expect(findingsIn('src/__tests__/planted.test.ts', "refused('try/assess/start.json', 'is not a .pplcase file');")).toEqual([]);
    });

    it('IdValue and UnreadValue in their places, and sums of numbers', () => {
      expect(findingsIn('src/identity/planted.ts', 'export type IdValue = string;')).toEqual([]);
      expect(findingsIn('src/assessment-record.ts', 'const v: IdValue = 1;')).toEqual([]);
      expect(findingsIn('src/record/planted.ts', 'const v: UnreadValue = null;\nconst n = a + b;\ni += 1;\ni++;')).toEqual([]);
      expect(findingsIn('src/text/planted.ts', 'const n = Number(text);')).toEqual([]);
    });
  });

  // Four inputs of the public API are typed `unknown`, and none is a program or a record:
  //   builtKind(value) asks whether any value at all was made by the record builder;
  //   the three assessment inputs are a provider's answer and two values this library made earlier. Each is checked
  //   whole when it arrives (assessment.ts), which is why its type says nothing.
  const LOOSE_INPUTS = ['builtKind value', 'experimentalConvertAcceptedAssessment input.accepted', 'experimentalReevaluateAssessmentTransition input.transition', 'experimentalValidateAssessmentResponse input.submission'];

  it('no function of the public API takes a program or a record as unknown, any or object', () => {
    expect(looseInputs(join(PACKAGE, 'src', 'index.ts'))).toEqual(LOOSE_INPUTS);
  }, 120_000);
});
