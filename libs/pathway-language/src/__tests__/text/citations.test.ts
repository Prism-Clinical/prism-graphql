import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { analyzeWarnings } from '../../text/analyze';
import { compileText, compileTextPreview } from '../../text/compile';
import { parseProgram } from '../../text/parse';
import { fact, HEADER, recommendation, VALUE_SET } from './support';

/** P6.15: citations checked against the documents the caller supplies (R-FIX-7, T16). */

const DOC = 'Title\nHeartburn in pregnancy\nOffer  lifestyle advice first.\nLast line\n';
const sha = (text: string) => createHash('sha256').update(text, 'utf8').digest('hex');
const citation = (over: { name?: string; file?: string; hash?: string; lines?: string; quotes?: string } = {}) =>
  `citation "${over.name ?? 'C'}"\n  file '${over.file ?? 'gerd.md'}'\n  sha256 '${over.hash ?? sha(DOC)}'\n  lines ${over.lines ?? '2 to 3'}\n${over.quotes ?? "  quote line 3 'Offer  lifestyle advice first.'\n"}`;
const X = (cites = 'cites "C"') => recommendation('X', { indicated: 'indicated when "A holds"' }).trimEnd() + ` ${cites}\n`;
const program = (definitions: string, ...parts: string[]) =>
  `${HEADER}${VALUE_SET.replace(' }\n', `\n${definitions.trimEnd()} }\n`)}applicability "In scope": true\n${fact('A')}${parts.length > 0 ? parts.join('') : X()}`;
const docs = (entries: Record<string, string> = { 'gerd.md': DOC }) => new Map(Object.entries(entries));
const codes = (source: string, documents?: ReadonlyMap<string, string>) =>
  compileText(source, 'x.ppl', documents === undefined ? undefined : { documents }).diagnostics.map((d) => `${d.severity} ${d.code} [${d.rule}]`);

describe('P6.15 citations checked', () => {
  it('a citation that matches its document gives nothing, and the program compiles', () => {
    const r = compileText(program(citation()), 'x.ppl', { documents: docs() });
    expect([r.outcome, r.diagnostics]).toEqual(['Compiled', []]);
  });

  it('T16: a wrong hash, wrong lines, a wrong quote and a missing document each give their diagnostic', () => {
    expect(codes(program(citation({ hash: sha('other') })), docs())).toEqual(['error CITATION_HASH [C]']);
    expect(codes(program(citation({ lines: '2 to 9', quotes: '' })), docs())).toEqual(['error CITATION_LINES [C]']);
    expect(codes(program(citation({ quotes: "  quote line 2 'Offer lifestyle'\n" })), docs())).toEqual(['error CITATION_QUOTE [C]']);
    expect(codes(program(citation()), docs({}))).toEqual(['warning CITATION_NOT_CHECKED [C]']);
    // An error stops compilation; a document that was not supplied does not.
    expect(compileText(program(citation({ hash: sha('other') })), 'x.ppl', { documents: docs() }).outcome).toBe('CompileFailure');
    expect(compileText(program(citation()), 'x.ppl', { documents: docs({}) }).outcome).toBe('Compiled');
    expect(compileTextPreview(program(citation({ hash: sha('other') })), 'x.ppl', { documents: docs() }).outcome).toBe('CompileFailure');
  });

  it('says what is wrong, at the clause that is wrong', () => {
    const source = program(citation({ lines: '2 to 9', quotes: '' }));
    const [d] = compileText(source, 'x.ppl', { documents: docs() }).diagnostics;
    expect(d!.message).toBe('The document "gerd.md" has 4 lines, so it has no lines 2 to 9.');
    expect(source.split('\n')[d!.span.start.line - 1]!.slice(d!.span.start.column - 1, d!.span.end.column - 1)).toBe('lines 2 to 9');
  });

  it('a quote that is right except for spacing is still an error', () => {
    expect(codes(program(citation({ quotes: "  quote line 3 'Offer lifestyle advice first.'\n" })), docs())).toEqual(['error CITATION_QUOTE [C]']);
  });

  it('a document with Windows line endings is hashed as given, and its lines are read without the endings', () => {
    const windows = DOC.replace(/\n/g, '\r\n');
    expect(codes(program(citation({ hash: sha(windows), quotes: "  quote line 4 'Last line'\n", lines: '2 to 4' })), docs({ 'gerd.md': windows }))).toEqual([]);
    // The hash of the same text with other line endings is not this document's hash.
    expect(codes(program(citation()), docs({ 'gerd.md': windows }))).toEqual(['error CITATION_HASH [C]']);
  });

  it('a file is a name, never a path: it matches only a document supplied under exactly that name', () => {
    const source = program(citation({ file: '../gerd.md' }));
    expect(codes(source, docs({ '../gerd.md': DOC }))).toEqual([]);
    expect(codes(source, docs({ 'gerd.md': DOC, './../gerd.md': DOC, '/gerd.md': DOC }))).toEqual(['warning CITATION_NOT_CHECKED [C]']);
  });

  it('a wrong line number in rationale prose gives nothing; the same number in a citation does', () => {
    expect(codes(program(citation(), X(`rationale 'See gerd.md line 99.' cites "C"`)), docs())).toEqual([]);
    expect(codes(program(citation({ lines: '99 to 99', quotes: '' })), docs())).toEqual(['error CITATION_LINES [C]']);
  });

  it('a recommendation with no citation gives a warning; a finding or a define with none gives nothing', () => {
    expect(codes(program('', `finding "F": "A holds"\n  label 'l'\n`, X('')), docs())).toEqual(['warning CITATION_MISSING [X]']);
  });

  it('a label or heading that is not in the cited lines gives a warning; one that is gives nothing', () => {
    const finding = (label: string, heading: string) => `finding "F": "A holds"\n  label '${label}'\n  heading '${heading}'\n  cites "C"\n`;
    expect(codes(program(citation(), finding('Heartburn in pregnancy', 'lifestyle advice'), X()), docs())).toEqual([]);
    // 'Title' is line 1, outside lines 2 to 3.
    expect(codes(program(citation(), finding('Title', 'Reflux'), X()), docs())).toEqual(['warning LABEL_NOT_QUOTED [F]', 'warning LABEL_NOT_QUOTED [F]']);
    // With the document not supplied there is nothing to compare the words with.
    expect(codes(program(citation(), finding('Title', 'Reflux'), X()), docs({}))).toEqual(['warning CITATION_NOT_CHECKED [C]']);
  });

  describe('a citation named only by a node or by a stop when', () => {
    const routed = (c: string, node = 'cites "N"', stop = '') =>
      program(`${citation()}${c}`, `root "R" when "A holds" ${node} { ${stop}recommend "X" }\n`, recommendation('X').trimEnd() + ' cites "C"\n');
    const N = (over: Parameters<typeof citation>[0]) => citation({ name: 'N', ...over });

    it('is checked like any other: a wrong hash, a wrong line and a wrong quote each give their code', () => {
      for (const stop of [false, true]) {
        const source = (c: string) => (stop ? routed(c, '', 'stop when not "A holds" cites "N" ') : routed(c));
        expect(codes(source(N({})), docs())).toEqual([]);
        expect(codes(source(N({ hash: sha('other') })), docs())).toEqual(['error CITATION_HASH [N]']);
        expect(codes(source(N({ lines: '3 to 7', quotes: '' })), docs())).toEqual(['error CITATION_LINES [N]']);
        expect(codes(source(N({ quotes: "  quote line 2 'Reflux'\n" })), docs())).toEqual(['error CITATION_QUOTE [N]']);
      }
    });

    it('a node with no cites gives no warning, and a node\'s cites does not stand in for the recommendation\'s own', () => {
      expect(codes(routed('', ''), docs())).toEqual([]);
      const source = program(`${citation()}`, 'root "R" when "A holds" cites "C" { recommend "X" }\n', recommendation('X'));
      expect(codes(source, docs())).toEqual(['warning CITATION_MISSING [X]']);
    });

    it('is not an unused declaration', () => {
      const source = routed(N({}));
      const compiled = compileTextPreview(source, 'x.ppl');
      if (compiled.outcome !== 'PreviewPackage') throw new Error(JSON.stringify(compiled.diagnostics));
      expect(analyzeWarnings(parseProgram(source, 'x.ppl').tree!, compiled.package).filter((d) => d.code === 'UNUSED_DECLARATION')).toEqual([]);
    });
  });

  describe('not switched on unless the caller supplies documents', () => {
    it('with no documents nothing is checked, whatever the citation says', () => {
      const wrong = program(citation({ hash: sha('other'), lines: '8 to 9', quotes: '' }), X(''));
      expect(codes(wrong)).toEqual([]);
      expect(compileText(wrong, 'x.ppl', {})).toEqual(compileText(wrong, 'x.ppl'));
    });

    it('no program of this package changes its result', () => {
      const dir = join(__dirname, '..', 'programs');
      const files = readdirSync(dir).filter((f) => f.endsWith('.ppl'));
      expect(files.length).toBeGreaterThan(0);
      for (const f of files) {
        const text = readFileSync(join(dir, f), 'utf8');
        expect(compileTextPreview(text, f, {})).toEqual(compileTextPreview(text, f));
      }
    });
  });
});
