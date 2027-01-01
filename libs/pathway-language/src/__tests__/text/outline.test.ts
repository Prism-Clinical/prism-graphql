import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { outlineProgram } from '../../index';
import { parseProgram } from '../../text/parse';

const ROOT = join(__dirname, '../../..');
const HEADER = "ppl 2\nlibrary X version '1'\n";

it('lists every statement in written order', () => {
  const outline = outlineProgram(readFileSync(join(ROOT, 'try/programs/schematic.ppl'), 'utf8'), 's.ppl')!;
  expect(outline.library).toBe('schematic.demo-finding');
  expect(outline.version).toBe('0');
  expect(outline.statements.map((s) => s.kind)).toEqual(['codesystem', 'valueset', 'expansion', 'applicability', 'evidence', 'define', 'finding']);
  expect(outline.statements[2]!.name).toBe('demo-vs/item-x');
});

it('leaves no statement of any program in this package out', () => {
  const files = ['try', 'src/__tests__/programs'].flatMap((folder) =>
    (readdirSync(join(ROOT, folder), { recursive: true }) as string[]).filter((f) => f.endsWith('.ppl')).map((f) => join(ROOT, folder, f)),
  );
  expect(files.length).toBeGreaterThan(15);
  for (const file of files) {
    const text = readFileSync(file, 'utf8');
    expect([file, outlineProgram(text, 'x')?.statements.length]).toEqual([file, parseProgram(text, 'x').tree?.statements.length]);
  }
});

it('finds the citations written inside a route, each once, in written order', () => {
  const body = `root "R" when true
  cites "B"
{
  step "S" when true
    cites "A", "B"
  {
    stop when false
      cites "C"
    recommend "X"
  }
}
`;
  expect(parseProgram(HEADER + body, 'x').diagnostics).toEqual([]);
  expect(outlineProgram(HEADER + body, 'x')!.statements[0]).toMatchObject({ kind: 'root', name: 'R', cites: ['B', 'A', 'C'] });
});

it('gives the lines of a citation and the lines declared to be no rule', () => {
  const body = `definitions {
  citation "A"
    file 'x.txt'
    sha256 '${'0'.repeat(64)}'
    lines 4 to 6
}
covers 'x.txt' lines 1 to 9
  not a rule lines 9 to 9 'Background'
`;
  const outline = outlineProgram(HEADER + body, 'x')!;
  expect(outline.citations).toEqual([{ name: 'A', file: 'x.txt', from: 4, to: 6 }]);
  expect(outline.notRules).toEqual([{ file: 'x.txt', from: 9, to: 9, reason: 'Background' }]);
  expect(outline.statements.map((s) => [s.kind, s.name])).toEqual([['citation', 'A'], ['covers', null]]);
});

it('is null for a file that cannot be read, and throws nothing', () => {
  expect(outlineProgram('ppl 2\nlibrary', 'x')).toBeNull();
  expect(outlineProgram('', 'x')).toBeNull();
});
