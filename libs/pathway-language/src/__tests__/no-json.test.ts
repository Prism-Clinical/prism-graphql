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
 * The code is read with the TypeScript parser, so a comment or the inside of a text is never taken for code, and
 * `JSON` is found under any name or layout. Text that becomes a number by arithmetic is found by its type.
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

/** A function that reads a file, by its name: `readFileSync`, `readdirSync`, `read`, `load`, `readText`, and so on. */
const READER = /^(read|load|open)|ReadStream$/i;
const ARITHMETIC = new Set([ts.SyntaxKind.AsteriskToken, ts.SyntaxKind.SlashToken, ts.SyntaxKind.MinusToken, ts.SyntaxKind.PercentToken, ts.SyntaxKind.AsteriskAsteriskToken]);

/**
 * Every finding in one file, as `path:line what`. `path` is relative to the package, with `/` between folders.
 * The file is read with the TypeScript parser, so a comment or the inside of a text is never taken for code, and
 * code is found however it is laid out.
 */
function findingsIn(path: string, text: string): string[] {
  if (path === THIS_FILE) return [];
  if (path.endsWith('.json')) return [`${path} a .json file`];
  if (!/\.[cm]?[jt]sx?$/.test(path)) return [];
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.ES2022, true);
  const found: string[] = [];
  const test = path.startsWith(TESTS);
  let written = 0;
  const at = (node: ts.Node, what: string) => found.push(`${path}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1} ${what}`);
  /** The text of a quoted text or a template, else null. */
  const textOf = (node: ts.Node): string | null => (ts.isStringLiteralLike(node) ? node.text : ts.isTemplateExpression(node) ? node.getText(file) : null);
  const within = (node: ts.Node, is: (inner: ts.Node) => boolean): boolean => is(node) || node.getChildren(file).some((child) => within(child, is));
  const calleeName = (call: ts.CallExpression): string => (ts.isIdentifier(call.expression) ? call.expression.text : ts.isPropertyAccessExpression(call.expression) ? call.expression.name.text : '');
  const namesJsonFile = (node: ts.Node): boolean => /\.json\b/.test(textOf(node) ?? '');
  const namesPackageJson = (node: ts.Node): boolean => /(^|\/)package\.json$/.test(textOf(node) ?? '');

  const visit = (node: ts.Node): void => {
    // A module that is JSON: `import … from`, `export … from`, `require(…)`, `import(…)`, `import x = require(…)`.
    const module =
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier ? node.moduleSpecifier
      : ts.isExternalModuleReference(node) ? node.expression
      : ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require')) ? node.arguments[0]
      : undefined;
    if (module && ts.isStringLiteralLike(module)) {
      if (module.text.endsWith('.json')) at(node, 'a JSON import');
      if (module.text === 'canonicalize') at(node, 'canonicalize');
    }
    if (ts.isIdentifier(node)) {
      if (node.text === 'JsonValue') at(node, 'JsonValue');
      if (node.text === 'canonicalize') at(node, 'canonicalize');
      // `JSON` as a value, however it is reached (`globalThis.JSON` too) and however it is then used. Only the
      // name of a member being declared, `{ JSON: 1 }`, is not the value.
      const isName = (ts.isPropertyAssignment(node.parent) || ts.isPropertySignature(node.parent) || ts.isPropertyDeclaration(node.parent)) && node.parent.name === node;
      const reached = ts.isPropertyAccessExpression(node.parent) && node.parent.name === node ? node.parent : node;
      const parent = reached.parent;
      if (node.text === 'JSON' && !isName && !test) {
        const member = ts.isPropertyAccessExpression(parent) && parent.expression === reached ? parent.name.text : ts.isElementAccessExpression(parent) && ts.isStringLiteralLike(parent.argumentExpression) ? parent.argumentExpression.text : null;
        if (member === 'stringify') {
          if ((written += 1) > (PRINTED[path] ?? 0)) at(node, 'JSON.stringify');
        } else at(node, member === 'parse' ? 'JSON.parse' : 'JSON under another name');
      }
      if (!test) {
        if (node.text === 'IdValue' && !ID_VALUE(path)) at(node, 'IdValue');
        if (node.text === 'UnreadValue' && !UNREAD_VALUE(path)) at(node, 'UnreadValue');
        if (NUMBERS(path) && ['Number', 'parseFloat', 'parseInt'].includes(node.text) && !isName) {
          // `Number.isInteger(n)` and the like ask about a number and make none.
          const asks = node.text === 'Number' && ts.isPropertyAccessExpression(node.parent) && node.parent.expression === node;
          if (!asks) at(node, node.text === 'Number' ? 'Number(' : node.text);
        }
      }
    }
    if (test && ts.isCallExpression(node)) {
      const reads = READER.test(calleeName(node));
      // A read that names a `.json` file, or JSON.parse of what a read gives. The package's own package.json may be read.
      const parses = ts.isPropertyAccessExpression(node.expression) && node.expression.getText(file).replace(/\s/g, '') === 'JSON.parse';
      const readInside = (inner: ts.Node) => ts.isCallExpression(inner) && READER.test(calleeName(inner));
      const jsonFile = reads ? node.arguments.some((a) => within(a, namesJsonFile)) : parses && node.arguments.some((a) => within(a, readInside));
      if (jsonFile && !node.arguments.some((a) => within(a, namesPackageJson))) at(node, 'reading a .json file');
    }
    if (!test && NUMBERS(path)) {
      if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.PlusToken && !ts.isNumericLiteral(node.operand)) at(node, 'a unary +');
      // `text * 1`, `text - 0`: arithmetic on a text. Seen here when an operand is written as a text; by its type
      // in `textArithmetic` below.
      if (ts.isBinaryExpression(node) && ARITHMETIC.has(node.operatorToken.kind) && (ts.isStringLiteralLike(node.left) || ts.isStringLiteralLike(node.right))) at(node, 'arithmetic on a text');
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return [...new Set(found)];
}

const OPTIONS: ts.CompilerOptions = { strict: true, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, moduleResolution: ts.ModuleResolutionKind.Node10, esModuleInterop: true, skipLibCheck: true, noEmit: true, types: ['node'], typeRoots: [join(PACKAGE, 'node_modules', '@types')] };

/**
 * Arithmetic that turns a text into a 64-bit number, by the types of the operands: `text * 1`, `text - 0`,
 * `-text`, in the files that `inScope` accepts. (`+` between texts joins them, and a unary `+` is found above.)
 */
function textArithmetic(program: ts.Program, inScope: (file: ts.SourceFile) => boolean): string[] {
  const checker = program.getTypeChecker();
  const found: string[] = [];
  const isText = (node: ts.Expression): boolean => {
    const type = checker.getTypeAtLocation(node);
    return (type.isUnion() ? type.types : [type]).some((t) => (t.flags & ts.TypeFlags.StringLike) !== 0);
  };
  for (const file of program.getSourceFiles().filter(inScope)) {
    const visit = (node: ts.Node): void => {
      const binary = ts.isBinaryExpression(node) && ARITHMETIC.has(node.operatorToken.kind) && (isText(node.left) || isText(node.right));
      const unary = ts.isPrefixUnaryExpression(node) && [ts.SyntaxKind.PlusToken, ts.SyntaxKind.MinusToken].includes(node.operator) && isText(node.operand);
      if (binary || unary) found.push(`${file.fileName.split(sep).slice(-2).join('/')}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1} arithmetic on a text`);
      ts.forEachChild(node, visit);
    };
    visit(file);
  }
  return found;
}

/**
 * The inputs of the public API that are typed `unknown`, `any`, `object` or `{}`, at any depth: each parameter of
 * each exported function, through its members, the elements of a list, the parts of a union and the parameters of
 * a function it holds. Each is named by its path, such as `run input.records[]`. A type is looked into once.
 */
function looseInputs(program: ts.Program, entry: string): string[] {
  const checker = program.getTypeChecker();
  const module = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!;
  const found = new Set<string>();
  const look = (type: ts.Type, path: string, seen: Set<ts.Type>): void => {
    const empty = (type.flags & ts.TypeFlags.Object) !== 0 && type.getProperties().length === 0 && type.getCallSignatures().length === 0 && type.getConstructSignatures().length === 0 && !checker.getIndexInfosOfType(type).length && !checker.isArrayLikeType(type);
    if ((type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.NonPrimitive)) !== 0 || empty) {
      found.add(path);
      return;
    }
    if (seen.has(type)) return;
    seen.add(type);
    if (type.isUnionOrIntersection()) return type.types.forEach((part) => look(part, path, seen));
    if ((type.flags & ts.TypeFlags.Object) === 0) return;
    if (checker.isArrayLikeType(type)) return checker.getTypeArguments(type as ts.TypeReference).forEach((element) => look(element, `${path}[]`, seen));
    for (const info of checker.getIndexInfosOfType(type)) look(info.type, `${path}[]`, seen);
    for (const signature of type.getCallSignatures()) for (const p of signature.getParameters()) look(checker.getTypeOfSymbol(p), `${path}(${p.name})`, seen);
    // A built-in such as Map or Set is looked into by what it holds, not by its methods.
    const builtIn = type.symbol?.declarations?.every((d) => program.isSourceFileDefaultLibrary(d.getSourceFile())) ?? false;
    if (builtIn) return checker.getTypeArguments(type as ts.TypeReference).forEach((held) => look(held, `${path}<>`, seen));
    for (const member of type.getProperties()) look(checker.getTypeOfSymbol(member), `${path}.${member.name}`, seen);
  };
  for (const exported of checker.getExportsOfModule(module)) {
    const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    if (symbol.valueDeclaration === undefined) continue;
    for (const signature of checker.getTypeOfSymbolAtLocation(symbol, symbol.valueDeclaration).getCallSignatures()) {
      for (const parameter of signature.getParameters()) look(checker.getTypeOfSymbolAtLocation(parameter, parameter.valueDeclaration!), `${exported.name} ${parameter.name}`, new Set());
    }
  }
  return [...found].sort();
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

    it('a comment sign inside a text or a pattern hides nothing after it', () => {
      const path = 'src/s1/planted.ts';
      expect(findingsIn(path, "const folder = 'src/*';\nconst value = JSON.parse(text);\nconst other = '*/';")).toEqual([`${path}:2 JSON.parse`]);
      expect(findingsIn(path, "const pattern = /\\/\\*/;\nconst value = JSON.parse(text); /* */")).toEqual([`${path}:2 JSON.parse`]);
      one(path, "const url = 'a //b'; const value = JSON.parse(text);", 'JSON.parse');
      one(path, 'const value = `${JSON.parse(text)} // not a comment`;', 'JSON.parse');
    });

    it('JSON under another name, in another layout, or by its member in brackets', () => {
      for (const path of ['src/s1/planted.ts', 'try/planted.ts']) {
        one(path, 'const { parse } = JSON;', 'JSON under another name');
        one(path, 'const J = JSON;', 'JSON under another name');
        one(path, 'const read = (JSON as any).parse;', 'JSON under another name');
        one(path, "const value = JSON['parse'](text);", 'JSON.parse');
        one(path, "const text = JSON['stringify'](value);", 'JSON.stringify');
        one(path, 'const value = JSON\n  .parse(text);', 'JSON.parse');
        one(path, 'const value = JSON /* gap */ . parse(text);', 'JSON.parse');
        one(path, 'const value = globalThis.JSON.parse(text);', 'JSON.parse');
      }
      // A name that only looks like it is not the value.
      expect(findingsIn('src/s1/planted.ts', 'const kinds = { JSON: 1 }; const text = "JSON.parse"; type T = { JSON: string };')).toEqual([]);
    });

    it('a test that reads a .json file over several lines, or through a helper', () => {
      const path = 'src/__tests__/planted.test.ts';
      one(path, "const data = JSON.parse(\n  readFileSync(\n    join(DOCS, name),\n    'utf8',\n  ),\n);", 'reading a .json file');
      one(path, "const text = readFileSync(\n  join(ROOT, 'try', 'scenarios', `${name}.json`),\n  'utf8');", 'reading a .json file');
      one(path, "const files = readdirSync(folder).map((f) => loadText(join(folder, 'expected.json')));", 'reading a .json file');
    });

    it('other ways a text becomes a 64-bit number in src/record/ and src/number/', () => {
      for (const path of ['src/record/planted.ts', 'src/number/planted.ts']) {
        one(path, 'const n = parseInt(text, 10);', 'parseInt');
        one(path, 'const all = texts.map(Number);', 'Number(');
        one(path, 'const make = Number;', 'Number(');
        one(path, "const n = '12' * 1;", 'arithmetic on a text');
      }
      expect(findingsIn('src/record/planted.ts', 'const whole = Number.isInteger(places) && places <= Number.MAX_SAFE_INTEGER; const n = +1; const d = a * b;')).toEqual([]);
      // By type, where the text is a name: found with the types of the program.
      const folder = mkdtempSync(join(tmpdir(), 'ppl-guard-'));
      try {
        const entry = join(folder, 'planted.ts');
        writeFileSync(entry, ['export const a = (text: string) => (text as any) * 1;', 'export const b = (text: string, n: number) => n - (text as unknown as number);', 'export const c = (text: string | null) => -(text as never);', 'export const fine = (n: number, m: number, text: string) => n * m - 1 + text.length;'].join('\n'));
        expect(textArithmetic(ts.createProgram([entry], OPTIONS), (file) => file.fileName === entry)).toEqual([]);
        writeFileSync(entry, ['// @ts-nocheck', 'export const a = (text: string) => text * 1;', 'export const b = (text: string, n: number) => n - text;', 'export const c = (text: string | null) => -text;', 'export const fine = (n: number, m: number, text: string) => n * m - 1 + text.length;'].join('\n'));
        expect(textArithmetic(ts.createProgram([entry], OPTIONS), (file) => file.fileName === entry).map((f) => f.replace(/^.*planted/, 'planted'))).toEqual(['planted.ts:2 arithmetic on a text', 'planted.ts:3 arithmetic on a text', 'planted.ts:4 arithmetic on a text']);
      } finally {
        rmSync(folder, { recursive: true });
      }
    });

    it('a public function that takes a program or a record as unknown, any or object', () => {
      const folder = mkdtempSync(join(tmpdir(), 'ppl-guard-'));
      try {
        const entry = join(folder, 'index.ts');
        writeFileSync(
          entry,
          [
            'export function run(program: unknown, input: { records: object; more: any; name: string }): void {}',
            'export function list(records: readonly unknown[]): void {}',
            'export function union(value: string | object): void {}',
            'export function empty(value: {}): void {}',
            'export function deep(input: { inner: { value: unknown } }): void {}',
            'export function map(byId: ReadonlyMap<string, unknown>): void {}',
            'export function fine(program: { id: string; parts: readonly { n: number }[]; next?: { id: string } }, when: string | null): void {}',
          ].join('\n'),
        );
        expect(looseInputs(ts.createProgram([entry], OPTIONS), entry)).toEqual([
          'deep input.inner.value', 'empty value', 'list records[]', 'map byId<>', 'run input.more', 'run input.records', 'run program', 'union value',
        ]);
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

  // Five inputs of the public API are typed `unknown`, at any depth, and none is a program or a record:
  //   builtKind(value) asks whether any value at all was made by the record builder;
  //   the four assessment inputs are a provider's answer and values this library made earlier. Each is checked
  //   whole when it arrives (assessment.ts), which is why its type says nothing.
  const LOOSE_INPUTS = [
    'builtKind value',
    'experimentalConvertAcceptedAssessment input.accepted',
    'experimentalNextAssessmentInput input.accepted[]',
    'experimentalReevaluateAssessmentTransition input.transition',
    'experimentalValidateAssessmentResponse input.submission',
  ];

  it('no function of the public API takes a program or a record as unknown, any or object', () => {
    const entry = join(PACKAGE, 'src', 'index.ts');
    const program = ts.createProgram([entry], OPTIONS);
    expect(looseInputs(program, entry)).toEqual(LOOSE_INPUTS);
    expect(textArithmetic(program, (file) => NUMBERS(relative(PACKAGE, file.fileName).split(sep).join('/')))).toEqual([]);
  }, 120_000);
});
