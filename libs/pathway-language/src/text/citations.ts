import { quote as quoted } from '../quote';
import { createHash } from 'node:crypto';
import type { PplCode, PplDiagnostic } from './diagnostic';
import type { Span } from './span';
import type { ProgramNode } from './tree';

/** The lines of each citation, by the name that reads it. Null when they are not known. */
export type CitedLines = Map<string, readonly string[] | null>;

/**
 * Citations checked against the documents they name (P6.15; R-FIX-7).
 *
 * The caller supplies each document as text, under the name the citation's `file` gives. That name is a key of
 * `documents` and nothing else: it is never read as a path, and this library opens no file. The check shows that
 * the cited text exists, not that it supports the rule. Line numbers written in `rationale` prose are not read.
 *
 * Every citation is checked, whoever names it: a recommendation, a finding, a node or a `stop when`.
 *
 * `cited` holds the lines of the shared citations that the program may name (P6.28), and is given those of its own.
 *
 * SWITCHED ON ONLY BY THE CALLER: `compileText` calls this only when it is given `documents`, so that no result of
 * today changes. P6.8 decides when it always runs.
 */
export function checkCitations(tree: ProgramNode, documents: ReadonlyMap<string, string>, cited: CitedLines = new Map()): PplDiagnostic[] {
  const found: PplDiagnostic[] = [];
  const add = (code: PplCode, severity: 'error' | 'warning', span: Span, rule: string, message: string) => found.push({ code, severity, span, rule, message });

  for (const node of tree.statements) {
    if (node.kind !== 'citation' || node.file === null || node.sha256 === null || node.lines === null) continue;
    const name = node.name.value;
    const text = documents.get(node.file.value);
    if (text === undefined) {
      cited.set(name, null);
      add('CITATION_NOT_CHECKED', 'warning', node.file.span, name, `The document ${quoted(node.file.value)} was not supplied, so this citation is not checked.`);
      continue;
    }
    // Hashed as given: the same bytes the author hashed, whatever the line endings.
    if (createHash('sha256').update(text, 'utf8').digest('hex') !== node.sha256.value) {
      add('CITATION_HASH', 'error', node.sha256.span, name, `The document ${quoted(node.file.value)} does not have this sha256. It has changed, or it is another document.`);
    }
    const lines = linesOf(text);
    const { from, to } = node.lines;
    const inDocument = from.value >= 1 && from.value <= to.value && to.value <= lines.length;
    if (!inDocument) add('CITATION_LINES', 'error', node.lines.span, name, `The document ${quoted(node.file.value)} has ${lines.length} lines, so it has no lines ${from.value} to ${to.value}.`);
    cited.set(name, inDocument ? lines.slice(from.value - 1, to.value) : null);
    for (const quote of node.quotes) {
      // Exactly as written: a quote that differs only in spacing is not the cited text.
      if (!(lines[quote.line.value - 1] ?? '').includes(quote.text.value)) {
        add('CITATION_QUOTE', 'error', quote.span, name, `Line ${quote.line.value} of ${quoted(node.file.value)} does not contain this quote.`);
      }
    }
  }

  for (const node of tree.statements) {
    if (node.kind === 'recommendation' && node.cites.length === 0) {
      add('CITATION_MISSING', 'warning', node.name.span, node.name.value, 'This recommendation cites no source.');
    }
    if (node.kind !== 'finding') continue;
    const ranges = node.cites.map((cite) => cited.get(cite.value));
    // With no citation, or one that could not be read, there is nothing to compare the words with.
    if (ranges.length === 0 || ranges.some((range) => range === undefined || range === null)) continue;
    const quoted = ranges.map((range) => range!.join(' ')).join('\n');
    for (const [clause, words] of [['label', node.label], ['heading', node.heading]] as const) {
      if (words !== null && !quoted.includes(words.value)) {
        add('LABEL_NOT_QUOTED', 'warning', words.span, node.name.value, `The ${clause} is not in the lines this finding cites.`);
      }
    }
  }
  return found;
}

/** The lines of a document, without their endings. A final line ending starts no new line. */
function linesOf(text: string): string[] {
  const lines = text.split('\n').map((line) => (line.endsWith('\r') ? line.slice(0, -1) : line));
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}
