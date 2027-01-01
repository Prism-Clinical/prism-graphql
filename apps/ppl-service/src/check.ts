import { compileTextPreview, outlineProgram, publicationBlockers, type PplDiagnostic } from '@prism/pathway-language';
import { roleOf, type FileRole, type SubmittedFile } from './files';

/** One message of the PPL compiler, with the line it is about. Very long ones are shortened, and then hold "…". */
export interface Message {
  readonly code: string;
  readonly severity: 'error' | 'warning';
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly rule: string | null;
  readonly message: string;
  readonly lineText: string;
}

export interface Rule {
  readonly kind: string;
  readonly name: string | null;
  readonly file: string;
  readonly fromLine: number;
  readonly toLine: number;
  readonly cites: readonly { readonly name: string; readonly file: string; readonly fromLine: number; readonly toLine: number }[];
  /** The rules it reads, by name. Empty when the plan does not compile. */
  readonly reads: readonly string[];
}

export interface DocumentLines {
  readonly file: string;
  /** False when no citation of the plan names this file. */
  readonly cited: boolean;
  /** Lines with text that no citation covers and that the plan does not declare to be no rule. */
  readonly citedByNone: readonly number[];
  readonly notRules: readonly { readonly fromLine: number; readonly toLine: number; readonly reason: string }[];
}

export interface CheckResult {
  readonly files: readonly { readonly name: string; readonly role: FileRole }[];
  readonly library: string | null;
  readonly version: string | null;
  /** About the set of files. What is wrong in the language is in `messages`. */
  readonly problems: readonly string[];
  /** The first 100 errors, then the first 100 warnings. The counts are of all of them. */
  readonly messages: readonly Message[];
  readonly errorCount: number;
  readonly warningCount: number;
  /** What blocks publication besides the errors: the first 100. An empty list is not an approval. */
  readonly blockers: readonly Message[];
  readonly blockerCount: number;
  readonly rules: readonly Rule[];
  readonly documents: readonly DocumentLines[];
  /** True when there is no problem and no error. Undecided items do not prevent saving (SUBMIT R-SUB-3). */
  readonly canSave: boolean;
}

const SHOWN = 100;
const MAX_RESULT = 2_000_000;

/** At most `max` characters of a text, with the place `at` among them. */
function shorten(text: string, max: number, at = 0): string {
  if (text.length <= max) return text;
  const from = Math.min(Math.max(0, at - Math.floor(max / 3)), text.length - max);
  return `${from > 0 ? '…' : ''}${text.slice(from, from + max)}${from + max < text.length ? '…' : ''}`.toWellFormed();
}

/** Lines as the library counts them for a citation: a final line ending starts no new line. */
function linesOf(text: string): string[] {
  const lines = text.split('\n').map((line) => (line.endsWith('\r') ? line.slice(0, -1) : line));
  if (lines[lines.length - 1] === '') lines.pop();
  return lines;
}

function problemsOf(files: readonly SubmittedFile[], roles: readonly FileRole[]): string[] {
  const problems: string[] = [];
  const names = files.map((file) => file.name);
  for (const name of new Set(names.filter((name, i) => names.indexOf(name) !== i))) problems.push(`Two files are named "${name}". Give each its own name.`);
  if (names.some((name) => name.trim() === '')) problems.push('A file has no name.');
  for (const { name, text } of files) {
    // PostgreSQL holds neither, so the text could not be kept as it is.
    if (text.includes('\u0000') || !text.isWellFormed()) problems.push(`"${name}" holds characters that are not text, so it cannot be kept.`);
  }
  if (roles.includes('case')) problems.push('Test cases cannot be submitted yet.');
  if (roles.includes('part') || roles.filter((role) => role === 'plan').length > 1) problems.push('A plan in several files cannot be submitted yet.');
  else if (!roles.includes('plan')) problems.push('There is no PPL plan among these files. A plan starts with "ppl 2".');
  return problems;
}

/** Checks a plan together with its documents. It saves nothing and opens no file. */
export function checkFiles(files: readonly SubmittedFile[], options: { readonly maxResult?: number } = {}): CheckResult {
  const roles = files.map((file) => roleOf(file.text));
  const listed = files.map((file, i) => ({ name: file.name, role: roles[i]! }));
  const problems = problemsOf(files, roles);
  const plans = files.filter((_, i) => roles[i] === 'plan');
  const plan = plans[0];
  const only = (found: readonly string[]): CheckResult => ({
    files: listed, library: null, version: null, problems: found, messages: [], errorCount: 0, warningCount: 0, blockers: [], blockerCount: 0, rules: [], documents: [], canSave: false,
  });
  if (plan === undefined || plans.length > 1) return only(problems);

  const documents = files.filter((_, i) => roles[i] === 'document');
  // Always given, also when empty: only then does the compiler name the citations it could not check.
  const compiled = compileTextPreview(plan.text, plan.name, { documents: new Map(documents.map((file) => [file.name, file.text])) });
  const outline = outlineProgram(plan.text, plan.name);

  const planLines = plan.text.split(/\r?\n/);
  const messageOf = (d: PplDiagnostic): Message => ({
    code: d.code, severity: d.severity, file: d.span.file, line: d.span.start.line, column: d.span.start.column,
    rule: d.rule === null ? null : shorten(d.rule, 200),
    message: shorten(d.message, 1000),
    lineText: shorten(planLines[d.span.start.line - 1] ?? '', 300, d.span.start.column),
  });
  const errors = compiled.diagnostics.filter((d) => d.severity === 'error');
  const isError = new Set(errors);
  const warnings = compiled.diagnostics.filter((d) => d.severity === 'warning');
  // The library names every error here too. Each is shown once.
  const blockers = publicationBlockers(compiled).filter((d) => !isError.has(d));
  const reads = new Map<string, string[]>();
  if (compiled.outcome === 'PreviewPackage') for (const edge of compiled.package.dependencyEdges) reads.set(edge.reader, [...(reads.get(edge.reader) ?? []), edge.read]);
  const citations = new Map(outline?.citations.map((c) => [c.name, { name: c.name, file: c.file, fromLine: c.from, toLine: c.to }]));

  // Both are part of an index, and PostgreSQL limits what one entry may hold.
  if ([outline?.library, outline?.version].some((text) => (text?.length ?? 0) > 200)) problems.push('The name of the plan or its version is longer than 200 characters.');

  const result: CheckResult = {
    files: listed,
    library: outline?.library ?? null,
    version: outline?.version ?? null,
    problems,
    messages: [...errors.slice(0, SHOWN), ...warnings.slice(0, SHOWN)].map(messageOf),
    errorCount: errors.length,
    warningCount: warnings.length,
    blockers: blockers.slice(0, SHOWN).map(messageOf),
    blockerCount: blockers.length,
    rules: (outline?.statements ?? []).map((s) => ({
      kind: s.kind, name: s.name, file: plan.name, fromLine: s.span.start.line, toLine: s.span.end.line,
      cites: s.cites.flatMap((name) => citations.get(name) ?? []),
      reads: s.name === null ? [] : (reads.get(s.name) ?? []),
    })),
    documents: outline === null ? [] : documents.map((file) => {
      const cites = outline.citations.filter((c) => c.file === file.name);
      const notRules = outline.notRules.filter((n) => n.file === file.name);
      const covered = (line: number) => [...cites, ...notRules].some((range) => range.from <= line && line <= range.to);
      return {
        file: file.name,
        cited: cites.length > 0,
        citedByNone: linesOf(file.text).flatMap((text, i) => (text.trim() === '' || covered(i + 1) ? [] : [i + 1])),
        notRules: notRules.map((n) => ({ fromLine: n.from, toLine: n.to, reason: n.reason })),
      };
    }),
    canSave: problems.length === 0 && compiled.outcome === 'PreviewPackage' && errors.length === 0,
  };
  // The service and the browser hold what is returned here, and only the worker has a limit of its own.
  if (JSON.stringify(result).length > (options.maxResult ?? MAX_RESULT)) return only([...problems, 'The result of this check is too large to show. Make the plan smaller.']);
  return result;
}
