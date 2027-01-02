import { caseOutcomes, compileTextPreview, outlineProgram, parseCases, publicationBlockers, runCase, runPatient, type CaseNode, type CaseOutcome, type PplDiagnostic, type PreviewPackage } from '@prism/pathway-language';
import { looksLikeCase, roleOf, type FileRole, type SubmittedFile } from './files';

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

/** One test patient. */
export interface CaseResult {
  readonly file: string;
  readonly name: string;
  readonly line: number;
  /** `notRun` is never a pass: `reasons` says why. */
  readonly status: 'passed' | 'failed' | 'notRun';
  readonly reasons: readonly string[];
  readonly differences: readonly { readonly line: number; readonly rule: string; readonly expected: string; readonly actual: string }[];
  /** The results that the case does not mention. */
  readonly notChecked: readonly string[];
  /** `supportedBy` names the records a result rests on, as the case writes them. Null where the engine names none for this kind of result. */
  readonly outcomes: readonly { readonly rule: string; readonly kind: string; readonly value: string; readonly causes: readonly string[]; readonly supportedBy: readonly string[] | null }[];
  /** The engine used UTC because the clinic's time zone is not filled in. */
  readonly utcUsed: boolean;
}

export interface CheckResult {
  readonly files: readonly { readonly name: string; readonly role: FileRole }[];
  readonly library: string | null;
  readonly version: string | null;
  /** About the set of files. What is wrong in the language is in `messages`. */
  readonly problems: readonly string[];
  /** What the author should look at. It does not prevent saving. */
  readonly hints: readonly string[];
  /** The first 100 errors, then the first 100 warnings. The counts are of all of them. */
  readonly messages: readonly Message[];
  readonly errorCount: number;
  readonly warningCount: number;
  /** What blocks publication besides the errors: the first 100. An empty list is not an approval. */
  readonly blockers: readonly Message[];
  readonly blockerCount: number;
  readonly rules: readonly Rule[];
  readonly documents: readonly DocumentLines[];
  readonly cases: readonly CaseResult[];
  /** Case files with a syntax error. None of their patients is in `cases`. */
  readonly unreadCaseFiles: number;
  /** What no patient that ran shows: a recommendation never proposed or never withheld, another rule never true or never false (SUBMIT R-SUB-14). */
  readonly notShown: readonly { readonly rule: string; readonly kind: string; readonly values: readonly string[] }[];
  /** True when there is no problem and no error. Undecided items do not prevent saving (SUBMIT R-SUB-3). */
  readonly canSave: boolean;
}

/** The words of an `expect` line. */
const KIND = { EvidenceQuery: 'evidence', Predicate: 'define', Finding: 'finding', Recommendation: 'recommendation' } as const;
const SHOWN = 100;
const MAX_CASES = 100;
const MAX_RESULT = 2_000_000;

/** At most `max` characters of a text, with the place `at` among them. */
export function shorten(text: string, max: number, at = 0): string {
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
  if (roles.includes('part') || roles.filter((role) => role === 'plan').length > 1) problems.push('A plan in several files cannot be submitted yet.');
  else if (!roles.includes('plan')) problems.push('There is no PPL plan among these files. A plan starts with "ppl 2".');
  return problems;
}

function runOne(node: CaseNode, pkg: PreviewPackage): { readonly result: CaseResult; readonly outcomes: readonly CaseOutcome[] } {
  const compared = runCase(node, pkg);
  const run = compared.errors.length > 0 ? null : runPatient(node, pkg);
  const outcomes = run === null ? [] : caseOutcomes(pkg, run);
  return {
    outcomes,
    result: {
      file: node.span.file, name: node.name.value, line: node.span.start.line,
      status: compared.errors.length > 0 ? 'notRun' : compared.passed ? 'passed' : 'failed',
      reasons: compared.errors.slice(0, SHOWN).map((e) => shorten(e.message, 1000)),
      differences: compared.differences.map((d) => ({ line: d.span.start.line, rule: d.output, expected: d.expected, actual: d.actual })),
      notChecked: compared.notChecked,
      outcomes: outcomes.map((o) => ({ rule: o.name, kind: o.kind, value: o.value, causes: o.causes ?? [], supportedBy: o.supportedBy })),
      utcUsed: run !== null && 'zoneFallbackUsed' in run,
    },
  };
}

/** A message of the library for the page. `linesIn` has the lines of each file that it can be about. */
export const messageIn = (linesIn: ReadonlyMap<string, readonly string[]>) => (d: PplDiagnostic): Message => ({
  code: d.code, severity: d.severity, file: d.span.file, line: d.span.start.line, column: d.span.start.column,
  rule: d.rule === null ? null : shorten(d.rule, 200),
  message: shorten(d.message, 1000),
  lineText: shorten(linesIn.get(d.span.file)?.[d.span.start.line - 1] ?? '', 300, d.span.start.column),
});

/** Checks a plan together with its documents, and runs its test patients. It saves nothing and opens no file. */
export function checkFiles(files: readonly SubmittedFile[], options: { readonly maxResult?: number } = {}): CheckResult {
  const roles = files.map((file) => roleOf(file.text));
  const listed = files.map((file, i) => ({ name: file.name, role: roles[i]! }));
  const problems = problemsOf(files, roles);
  const hints = files.flatMap(({ name, text }, i) => (roles[i] === 'document' && looksLikeCase(name, text)
    ? [`"${name}" looks like test patients, but it does not start with the word case. It is taken as a source document, and no patient in it is run.`] : []));
  const plans = files.filter((_, i) => roles[i] === 'plan');
  const plan = plans[0];
  const only = (found: readonly string[]): CheckResult => ({
    files: listed, library: null, version: null, problems: found, hints, messages: [], errorCount: 0, warningCount: 0, blockers: [], blockerCount: 0, rules: [], documents: [], cases: [], unreadCaseFiles: 0, notShown: [], canSave: false,
  });
  if (plan === undefined || plans.length > 1) return only(problems);

  const documents = files.filter((_, i) => roles[i] === 'document');
  // Always given, also when empty: only then does the compiler name the citations it could not check.
  const compiled = compileTextPreview(plan.text, plan.name, { documents: new Map(documents.map((file) => [file.name, file.text])) });
  const outline = outlineProgram(plan.text, plan.name);

  const caseFiles = files.filter((_, i) => roles[i] === 'case');
  const parsed = caseFiles.map((file) => parseCases(file.text, file.name));
  const nodes = parsed.flatMap((file) => file.tree?.cases ?? []);
  if (nodes.length > MAX_CASES) return only([...problems, `There are ${nodes.length} test patients. At most ${MAX_CASES} can be run together.`]);

  const linesIn = new Map([plan, ...caseFiles].map((file) => [file.name, file.text.split(/\r?\n/)]));
  const messageOf = messageIn(linesIn);
  const diagnostics = [...compiled.diagnostics, ...parsed.flatMap((file) => file.diagnostics)];
  const errors = diagnostics.filter((d) => d.severity === 'error');
  const isError = new Set(errors);
  const warnings = diagnostics.filter((d) => d.severity === 'warning');
  // The library names every error here too. Each is shown once.
  const blockers = publicationBlockers(compiled).filter((d) => !isError.has(d));
  const reads = new Map<string, string[]>();
  if (compiled.outcome === 'PreviewPackage') for (const edge of compiled.package.dependencyEdges) reads.set(edge.reader, [...(reads.get(edge.reader) ?? []), edge.read]);
  const citations = new Map(outline?.citations.map((c) => [c.name, { name: c.name, file: c.file, fromLine: c.from, toLine: c.to }]));

  // Both are part of an index, and PostgreSQL limits what one entry may hold.
  if ([outline?.library, outline?.version].some((text) => (text?.length ?? 0) > 200)) problems.push('The name of the plan or its version is longer than 200 characters.');

  const ran = compiled.outcome === 'PreviewPackage' ? nodes.map((node) => runOne(node, compiled.package)) : [];
  const seen = new Set(ran.flatMap((run) => run.outcomes.map((o) => JSON.stringify([o.name, o.value]))));

  const result: CheckResult = {
    files: listed,
    library: outline?.library ?? null,
    version: outline?.version ?? null,
    problems,
    hints,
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
    cases: ran.map((run) => run.result),
    unreadCaseFiles: parsed.filter((file) => file.tree === null).length,
    notShown: compiled.outcome !== 'PreviewPackage' || caseFiles.length === 0 ? [] : compiled.package.declarations.flatMap(({ id, kind }) => {
      const values = (kind === 'Recommendation' ? ['Proposed', 'Withheld'] : ['True', 'False']).filter((value) => !seen.has(JSON.stringify([id, value])));
      return values.length === 0 ? [] : [{ rule: id, kind: KIND[kind], values }];
    }),
    canSave: problems.length === 0 && compiled.outcome === 'PreviewPackage' && errors.length === 0,
  };
  // The service and the browser hold what is returned here, and only the worker has a limit of its own.
  if (JSON.stringify(result).length > (options.maxResult ?? MAX_RESULT)) return only([...problems, `The result of this check is too large to show. Make the plan smaller${nodes.length > 0 ? ' or give fewer test patients' : ''}.`]);
  return result;
}
