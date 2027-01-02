/** EXPERIMENTAL, NONCLINICAL. How a message writes a value (card P5.1, SPEC 4.1). */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as ts from 'typescript';
import { compileText } from '../index';
import { quote } from '../quote';
import { fact, HEADER, VALUE_SET } from './text/support';

describe('quote', () => {
  it.each<[string, string, string]>([
    ['ordinary text', 'Étude 1, µg', '"Étude 1, µg"'],
    ['nothing', '', '""'],
    ['a double quote', 'a"b', '"a\\"b"'],
    ['a single quote', "a'b", '"a\'b"'],
    ['a backslash', 'a\\n', '"a\\\\n"'],
    ['line breaks and a tab', 'a\nb\r\tc\f', '"a\\nb\\r\\tc\\f"'],
    ['another control character', '\u0000\u001b\u007f', '"\\u0000\\u001b\\u007f"'],
    ['text turned around (U+202E)', 'a\u202eb', '"a\\u202eb"'],
    ['a zero-width and a no-break space', 'a\u200bb\u00a0c', '"a\\u200bb\\u00a0c"'],
    ['a line separator', '\u2028', '"\\u2028"'],
    ['half of a character pair', 'a\ud800', '"a\\ud800"'],
    ['a whole pair that can be seen', '😀', '"😀"'],
    ['a whole pair that cannot', '\u{e0001}', '"\\udb40\\udc01"'],
  ])('%s', (_what, text, expected) => {
    expect(quote(text)).toBe(expected);
  });
  it('in single quotes, the other mark is the one that is escaped', () => {
    expect([quote(`a'b"c`, "'"), quote(['x'], "'")]).toEqual([`'a\\'b"c'`, "['x']"]);
  });
  it('a value that is not text is written by its parts, and no two kinds look alike', () => {
    expect([null, undefined, true, 1.5, '1.5', NaN, 10n, () => 1, Symbol('s')].map((v) => quote(v))).toEqual(['null', 'undefined', 'true', '1.5', '"1.5"', 'NaN', '10', 'a function', 'Symbol(s)']);
    expect(quote({ source: 's1', 'a"\u202e': [1, { b: null }], gone: undefined })).toBe('{"source":"s1","a\\"\\u202e":[1,{"b":null}]}');
  });
  it('a value that holds itself ends, and one that is used twice is written twice', () => {
    const loop: unknown[] = [1];
    loop.push({ loop });
    const shared = { a: 1 };
    expect([quote(loop), quote([shared, shared])]).toEqual(['[1,{"loop":itself}]', '[{"a":1},{"a":1}]']);
  });
});

describe('a message shows a hidden character that an author wrote as an escape', () => {
  const PROGRAM = `${HEADER}${VALUE_SET}applicability "In scope": true\n${fact('A')}`;
  const messages = (source: string) => compileText(source, 'x.ppl').diagnostics.map((d) => d.message).join('\n');
  const hidden = 'x\\u202Ey';
  const shown = 'x\\u202ey';
  it('the program is right without one', () => expect(messages(PROGRAM)).not.toContain('SYNTAX'));
  it.each<[string, string, string]>([
    ['a kind of record', PROGRAM.replace("kind 'ClinicianDocumented'", `kind '${hidden}'`), `'${shown}' is not a kind of record.`],
    ['a value of a field', PROGRAM.replace("assertion = 'Denied'", `assertion = '${hidden}'`), `'${shown}' is not a value of 'assertion'.`],
    ['an undecided note', `${PROGRAM}undecided "U": Evidence\n  explains '${hidden}'\n`, `Its note: '${shown}'`],
    ['a list of answers', PROGRAM.replace("  refuted when assertion = 'Denied'\n", `  refuted when assertion = 'Denied'\n  ask clinician 'Q' answers '${hidden}', 'No'\n`), `this question lists '${shown}', 'No'.`],
    ['a source given twice', PROGRAM.replace("sources 's1'", `sources '${hidden}', '${hidden}'`), `'${shown}' is listed twice`],
  ])('%s', (_what, source, expected) => {
    const given = messages(source);
    expect(given).toContain(expected);
    expect(given).not.toContain('\u202e');
  });
});

it('no message is written with JSON.stringify', () => {
  const src = join(__dirname, '..');
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.ts') && !f.includes('__tests__') && !f.includes('generated'));
  expect(files.length).toBeGreaterThan(50);
  const inMessages = (name: string, source: string): string[] => {
    const file = ts.createSourceFile(name, source, ts.ScriptTarget.Latest, true);
    const found: string[] = [];
    // A message is a text with values in it, or what an error or a report is made with.
    const visit = (node: ts.Node, message: boolean): void => {
      const here = message || ts.isTemplateSpan(node) || (ts.isNewExpression(node) && /Error$/.test(node.expression.getText())) || (ts.isCallExpression(node) && /(^|\.)(fail|refuse|report|wrong|bad|error|syntax)$|^a\.add$/.test(node.expression.getText())) || (ts.isPropertyAssignment(node) && node.name.getText() === 'message');
      if (here && ts.isPropertyAccessExpression(node) && node.getText() === 'JSON.stringify') found.push(`${name}:${file.getLineAndCharacterOfPosition(node.getStart()).line + 1}`);
      ts.forEachChild(node, (child) => visit(child, here));
    };
    visit(file, false);
    return found;
  };
  expect(inMessages('planted.ts', 'fail(JSON.stringify(x));\nconst m = `a ${xs.map((x) => JSON.stringify(x))}`;\nconst key = JSON.stringify(x);\nconst d = { message: JSON.stringify(x), key: JSON.stringify(x) };\na.add(1, JSON.stringify(x));')).toEqual(['planted.ts:1', 'planted.ts:2', 'planted.ts:4', 'planted.ts:5']);
  expect(files.flatMap((f) => inMessages(f, readFileSync(join(src, f), 'utf8')))).toEqual([]);
  // Nor is an internal key: only the commands' `--json` output is, until card P5.10 (card P5.9).
  expect(files.filter((f) => /JSON\.stringify\(/.test(readFileSync(join(src, f), 'utf8'))).sort()).toEqual(['try/try-assess.ts', 'try/try-ppl.ts']);
});
