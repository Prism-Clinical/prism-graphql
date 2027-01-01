/** EXPERIMENTAL, NONCLINICAL. Card P6.16: one list of what blocks publication. */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileText, compileTextPreview, publicationBlockers } from '../index';

const LIB = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(LIB, path), 'utf8');
const CLEAN = read('try/programs/schematic.ppl');
const HOLED = read('try/programs/schematic-preview.ppl');
const DOC = 'Title\nThe schematic finding\n';
const sha = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');
const cited = (hash = sha(DOC)) => CLEAN.replace('definitions {\n', `definitions {\n  citation "C"\n    file 'source.md'\n    sha256 '${hash}'\n    lines 2 to 2\n    quote line 2 'The schematic finding'\n\n`);
const codes = (list: readonly { code: string }[]) => list.map((d) => d.code);

describe('publicationBlockers (card P6.16)', () => {
  it('a clean program gives an empty list, compiled normally or as a preview', () => {
    expect(publicationBlockers(compileText(CLEAN, 'p.ppl', { documents: new Map() }))).toEqual([]);
    expect(publicationBlockers(compileTextPreview(CLEAN, 'p.ppl', { documents: new Map() }))).toEqual([]);
    expect(publicationBlockers(compileText(cited(), 'p.ppl', { documents: new Map([['source.md', DOC]]) }))).toEqual([]);
  });

  it('errors: each error of a refused program is on the list, and no warning is', () => {
    const refused = compileText(CLEAN.replace('definitions {', 'definitions {\n  nonsense'), 'p.ppl');
    expect(refused.outcome).toBe('CompileFailure');
    const list = publicationBlockers(refused);
    expect(list.length).toBeGreaterThan(0);
    expect(list).toEqual(refused.diagnostics.filter((d) => d.severity === 'error'));
  });

  it('undecided items: the same items from a normal compilation, which refuses them, and from a preview, which accepts them', () => {
    const normal = publicationBlockers(compileText(HOLED, 'p.ppl'));
    const preview = compileTextPreview(HOLED, 'p.ppl');
    expect(preview.outcome).toBe('PreviewPackage');
    expect(preview.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const list = publicationBlockers(preview);
    expect(list.length).toBeGreaterThan(0);
    expect(new Set(codes(list))).toEqual(new Set(['UNDECIDED_ITEM']));
    expect(list.map((d) => [d.rule, d.span.file, d.span.start])).toEqual(normal.map((d) => [d.rule, d.span.file, d.span.start]));
    // Each item is at its definition in the source.
    for (const d of list) expect(HOLED.split('\n')[d.span.start.line - 1]).toContain(`"${d.rule}"`);
  });

  it('unchecked citations: a document that was not supplied blocks, though the program compiles', () => {
    const result = compileText(cited(), 'p.ppl', { documents: new Map() });
    expect(result.outcome).toBe('Compiled');
    expect(codes(publicationBlockers(result))).toEqual(['CITATION_NOT_CHECKED']);
    // A citation that fails its check is an error, and so it blocks as well.
    expect(codes(publicationBlockers(compileText(cited(sha('other')), 'p.ppl', { documents: new Map([['source.md', DOC]]) })))).toEqual(['CITATION_HASH']);
  });

  it('without documents the result does not say whether a citation was checked, and the list does not either', () => {
    expect(publicationBlockers(compileText(cited(), 'p.ppl'))).toEqual([]);
  });

  it('the list is in source order', () => {
    const list = publicationBlockers(compileTextPreview(HOLED.replace('definitions {\n', `definitions {\n  citation "C"\n    file 'source.md'\n    sha256 '${sha(DOC)}'\n    lines 2 to 2\n    quote line 2 'The schematic finding'\n\n`), 'p.ppl', { documents: new Map() }));
    expect(codes(list)).toContain('CITATION_NOT_CHECKED');
    expect(codes(list)).toContain('UNDECIDED_ITEM');
    const lines = list.map((d) => d.span.start.line);
    expect(lines).toEqual([...lines].sort((a, b) => a - b));
  });

  it('no message says "approved" or "safe"', () => {
    const all = [compileText(HOLED, 'p.ppl'), compileTextPreview(HOLED, 'p.ppl'), compileText(cited(), 'p.ppl', { documents: new Map() })].flatMap(publicationBlockers);
    expect(all.length).toBeGreaterThan(2);
    for (const d of all) expect(d.message).not.toMatch(/\b(approved|safe)\b/i);
  });
});
