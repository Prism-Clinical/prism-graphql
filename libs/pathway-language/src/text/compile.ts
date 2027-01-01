import { detach, register } from '../compile/registry';
import type { CompiledDeclaration, CompiledPackage, CompiledProgram, DependencyEdge, ExplicitAssertionContract, Expr, PreviewPackage } from '../compile/types';
import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import { checkCitations } from './citations';
import { inOrder, type PplDiagnostic } from './diagnostic';
import { readPlan, type SourceFile } from './files';
import { lowerDeclarations } from './lower-declarations';
import { resolveNames, type NameTable } from './names';
import type { Span } from './span';
import { previewParts, undecidedItems } from './undecided';

/**
 * The text compiler (P2.8): PPL text in, the engine's package out. It joins the parts: the parser, the names, the
 * lowering of each statement, the undecided items. Then it works out which declaration reads which (R-DL-2),
 * refuses a loop (R-DL-3), and puts each declaration after what it reads, so that the order of the source never
 * matters (R-DL-4). One run reports every error it can: a file that does not parse stops there, because what it
 * says is not known; otherwise names, statements and loops are all checked.
 */

export type TextCompileResult =
  | { readonly outcome: 'Compiled'; readonly diagnostics: readonly PplDiagnostic[]; readonly package: CompiledPackage }
  | { readonly outcome: 'CompileFailure'; readonly diagnostics: readonly PplDiagnostic[] };
export type TextPreviewResult =
  | {
      readonly outcome: 'PreviewPackage';
      readonly diagnostics: readonly PplDiagnostic[];
      readonly package: PreviewPackage;
      /** The names of the plan's files in the order of messages (R-FILE-7). Only there for a plan in several files. */
      readonly fileNames?: readonly string[];
    }
  | { readonly outcome: 'CompileFailure'; readonly diagnostics: readonly PplDiagnostic[] };

/** reader → read → where each reference is written. A recommendation also reads the applicability, bound by the compiler. */
function references(declarations: readonly CompiledDeclaration[], applicabilityId: string | null): Map<string, Map<string, string[]>> {
  const refs = new Map<string, Map<string, string[]>>();
  for (const d of declarations) {
    const byRead = new Map<string, string[]>();
    const add = (read: string, location: string): void => void byRead.set(read, [...(byRead.get(read) ?? []), location]);
    const walk = (e: Expr): void => {
      if (e.form === 'ref') add(e.target, e.location);
      else if (e.form === 'evidenceValue' || e.form === 'not') walk(e.arg);
      else if (e.form !== 'hole') e.args.forEach(walk);
    };
    if (d.kind === 'Predicate') walk(d.expr);
    else if (d.kind === 'Finding') walk(d.status);
    else if (d.kind === 'Recommendation') {
      if (applicabilityId !== null) add(applicabilityId, d.indication.location);
      walk(d.indication);
      for (const group of [d.prerequisites, d.exclusions]) if (group.kind === 'elements') group.elements.forEach(walk);
    }
    if (byRead.size > 0) refs.set(d.id, byRead);
  }
  return refs;
}

/** One `CYCLIC_EXECUTION_DEPENDENCY` for each loop, listing every name on it (R-DL-3). */
function loops(refs: ReadonlyMap<string, ReadonlyMap<string, readonly string[]>>, names: NameTable): PplDiagnostic[] {
  const out: PplDiagnostic[] = [];
  const next = (id: string): string[] => [...(refs.get(id)?.keys() ?? [])].sort(compareCodePoints);
  const reported = new Set<string>();
  for (const start of [...refs.keys()].sort(compareCodePoints)) {
    if (reported.has(start)) continue;
    // The shortest way from `start` back to itself, if there is one.
    const cameFrom = new Map<string, string>();
    const queue = [start];
    let last: string | null = null;
    search: while (queue.length > 0) {
      const at = queue.shift()!;
      for (const read of next(at)) {
        if (read === start) {
          last = at;
          break search;
        }
        if (!cameFrom.has(read) && !reported.has(read)) {
          cameFrom.set(read, at);
          queue.push(read);
        }
      }
    }
    if (last === null) continue;
    const loop: string[] = [];
    for (let at: string = last; at !== start; at = cameFrom.get(at)!) loop.unshift(at);
    loop.unshift(start);
    loop.forEach((member) => reported.add(member));
    const entry = names.get(start);
    const span: Span | undefined = entry?.span;
    if (span === undefined) throw new Error(`invariant: the declaration ${quote(start)} has no definition`);
    const chain = loop.map((member) => `"${member}"`).join(', which reads ');
    out.push({
      code: 'CYCLIC_EXECUTION_DEPENDENCY',
      severity: 'error',
      span,
      rule: start,
      message:
        loop.length === 1
          ? `"${start}" reads itself, so it could never be worked out. A condition may not depend on its own result.`
          : `These read each other in a loop: ${chain}, which reads "${start}" again. None could ever be worked out. Break the loop at one of them.`,
    });
  }
  return out;
}

/**
 * `documents`: the cited documents as text, each under the name a citation's `file` gives. The name is a key, never
 * a path; this library opens no file. Without `documents` no citation is checked (R-FIX-7).
 *
 * `files`: the other files of a plan in several files, in any order (P6.27). The source text is the plan's main file.
 */
export interface TextCompileOptions {
  readonly documents?: ReadonlyMap<string, string>;
  readonly files?: readonly SourceFile[];
}

type Analysis = { readonly program: CompiledProgram | null; readonly diagnostics: readonly PplDiagnostic[]; readonly undecided: readonly PplDiagnostic[]; readonly fileNames: readonly string[] };

function analyze(sourceText: string, fileName: string, options: TextCompileOptions = {}): Analysis {
  const { tree, diagnostics: read, fileNames } = readPlan(sourceText, fileName, options.files);
  if (tree === null) return { program: null, diagnostics: read, undecided: [], fileNames };
  const { names, diagnostics: nameErrors } = resolveNames(tree);
  const lowered = lowerDeclarations(tree, names);
  const items = undecidedItems(tree, names);
  const refs = references(lowered.declarations, lowered.applicabilityId);
  // Citations are checked only when the caller supplies documents, so that no result of today changes (P6.15; P6.8 connects it).
  const citations = options.documents === undefined ? [] : checkCitations(tree, options.documents);
  const diagnostics = inOrder([...read, ...nameErrors, ...lowered.diagnostics, ...loops(refs, names), ...citations], fileNames);
  if (diagnostics.some((d) => d.severity === 'error') || lowered.applicabilityId === null) return { program: null, diagnostics, undecided: [], fileNames };

  // With no error, every statement that makes a declaration has made one, and every reference has its target.
  // Checked, not assumed: a statement that silently made nothing would otherwise be a rule that silently never runs.
  const made = new Map(lowered.declarations.map((d) => [d.id, d]));
  for (const [name, entry] of names) {
    const makes = ['evidence', 'applicability', 'define', 'finding', 'recommendation', 'root', 'step'].includes(entry.kind);
    if (makes && !made.has(name)) throw new Error(`invariant: ${quote(name)} compiled to nothing and no error was reported`);
  }
  for (const [reader, byRead] of refs) for (const read of byRead.keys()) if (!made.has(read)) throw new Error(`invariant: ${quote(reader)} reads ${quote(read)}, which was not compiled`);

  const edges: DependencyEdge[] = [];
  for (const [reader, byRead] of refs) for (const [read, locations] of byRead) edges.push({ reader, read, locations: [...locations].sort(compareCodePoints) });
  edges.sort((x, y) => compareCodePoints(x.reader, y.reader) || compareCodePoints(x.read, y.read));
  // Each declaration after what it reads; among those that are ready, by name. The written order plays no part.
  const order: CompiledDeclaration[] = [];
  const pending = new Map([...made.keys()].map((id) => [id, new Set(refs.get(id)?.keys() ?? [])]));
  while (pending.size > 0) {
    const ready = [...pending].filter(([, reads]) => [...reads].every((read) => !pending.has(read))).map(([id]) => id).sort(compareCodePoints);
    if (ready.length === 0) throw new Error('invariant: a loop was not reported');
    for (const id of ready) {
      order.push(made.get(id)!);
      pending.delete(id);
    }
  }
  return {
    program: {
      packageId: tree.library.name.value,
      ...(tree.library.version === null ? {} : { libraryVersion: tree.library.version.value }),
      languageVersion: 'ppl-2',
      capabilityProfileVersion: 'ppl-core-v0',
      applicabilityId: lowered.applicabilityId,
      declarations: order,
      references: lowered.references,
      valueSets: Object.fromEntries([...lowered.valueSets].sort(([x], [y]) => compareCodePoints(x, y))), // In name order, not the order of writing (R-DL-4).
      dependencyEdges: edges,
      holes: items.holes,
    },
    diagnostics,
    undecided: items.diagnostics,
    fileNames,
  };
}

/** Normal compilation: a complete program only. Each undecided item is an error here (R-UND-2). Warnings do not stop it. */
export function compileText(sourceText: string, fileName: string, options?: TextCompileOptions): TextCompileResult {
  const { program, diagnostics, undecided, fileNames } = analyze(sourceText, fileName, options);
  if (program === null) return detach({ outcome: 'CompileFailure', diagnostics });
  if (undecided.length > 0) return detach({ outcome: 'CompileFailure', diagnostics: inOrder([...diagnostics, ...undecided], fileNames) });
  // No undecided item means every evidence rule is complete. Checked before the type says so.
  if (program.holes.length > 0 || program.declarations.some((d) => d.kind === 'EvidenceQuery' && d.contract.kind !== 'explicit-assertion-v0')) {
    throw new Error('invariant: a program with no undecided item has an incomplete evidence rule');
  }
  const complete = program as CompiledProgram<ExplicitAssertionContract>;
  return register(detach({ outcome: 'Compiled', diagnostics, package: { ...complete, kind: 'CompiledPackage', experimental: 'nonclinical-ppl-compile-v0' } }) as TextCompileResult & { package?: object }, 'CompiledPackage');
}

/** Preview compilation: undecided items are accepted and marked. A preview is never publishable and never asks about a patient. */
export function compileTextPreview(sourceText: string, fileName: string, options?: TextCompileOptions): TextPreviewResult {
  const { program, diagnostics, fileNames } = analyze(sourceText, fileName, options);
  if (program === null) return detach({ outcome: 'CompileFailure', diagnostics });
  return register(
    detach({ outcome: 'PreviewPackage', diagnostics, package: { ...program, kind: 'PreviewPackage', experimental: 'nonclinical-ppl-compile-v0', ...previewParts(program) }, ...(fileNames.length === 1 ? {} : { fileNames }) }) as TextPreviewResult & { package?: object },
    'PreviewPackage',
  );
}
