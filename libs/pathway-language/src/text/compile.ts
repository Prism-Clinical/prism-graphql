import { detach, register } from '../compile/registry';
import type { CompiledDeclaration, CompiledPackage, CompiledProgram, DependencyEdge, ExplicitAssertionContract, Expr, PreviewPackage } from '../compile/types';
import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import { checkCitations, type CitedLines } from './citations';
import { inOrder, type PplDiagnostic } from './diagnostic';
import { readPlan, type SharedFile, type SourceFile } from './files';
import { lowerDeclarations, type LoweredDeclarations } from './lower-declarations';
import { pinOf } from './lower-evidence';
import { resolveNames, type NameTable, type ResolvedNames, type SharedNames } from './names';
import { parseProgram } from './parse';
import { fullName, isShareable, notShareable } from './shareable';
import type { Span } from './span';
import { sharedName } from './text';
import type { ProgramNode } from './tree';
import { previewParts, undecidedItems } from './undecided';

/**
 * The text compiler (P2.8): PPL text in, the engine's package out. It joins the parts: the parser, the names, the
 * lowering of each statement, the undecided items. Then it works out which declaration reads which (R-DL-2),
 * refuses a loop (R-DL-3), and puts each declaration after what it reads, so that the order of the source never
 * matters (R-DL-4). A shared file is compiled by itself, and what the plan uses of it joins the plan under full names
 * (P6.28). One run reports every error it can: a file that does not parse stops there, because what it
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
 * `files`: the other files of a plan, in any order: its parts (P6.27) and the shared files it includes (P6.28), each of
 * those with its own documents. The source text is the plan's main file.
 */
export interface TextCompileOptions {
  readonly documents?: ReadonlyMap<string, string>;
  readonly files?: readonly SourceFile[];
}

/** A shared file checked by itself, with its own names (R-FILE-12, R-FILE-13, R-FILE-18). */
interface CheckedShared extends ResolvedNames {
  readonly lowered: LoweredDeclarations;
  readonly cited: CitedLines;
}

function checkShared(tree: ProgramNode, documents: ReadonlyMap<string, string> | undefined): CheckedShared {
  const resolved = resolveNames(tree, null);
  // What may not be shared has one error, at the statement, so nothing more is said of what is in it.
  const lowered = lowerDeclarations({ ...tree, statements: tree.statements.filter(isShareable) }, resolved.names, { isShared: true });
  const cited: CitedLines = new Map();
  const citations = documents === undefined ? [] : checkCitations(tree, documents, cited);
  return { ...resolved, lowered, cited, diagnostics: [...notShareable(tree), ...resolved.diagnostics, ...lowered.diagnostics, ...loops(references(lowered.declarations, null), resolved.names), ...citations] };
}

/**
 * Checks a shared file with no plan (R-FILE-19), by the rules that hold when a plan includes it. `documents` are those
 * that it cites; without them no citation is checked.
 */
export function checkSharedFile(text: string, fileName: string, documents?: ReadonlyMap<string, string>): readonly PplDiagnostic[] {
  const { tree, diagnostics } = parseProgram(text, fileName);
  const found = [...diagnostics];
  if (tree?.part) {
    found.push({ code: 'MISSING_CLAUSE', severity: 'error', span: tree.part.span, rule: null, message: "This file is a part of a plan. A shared file begins with 'library', its name and its version." });
  } else if (tree) found.push(...checkShared(tree, documents).diagnostics);
  return detach(inOrder(found, [fileName]));
}

/** What a plan takes from one shared file, under full names: what it names, and what that reads (R-FILE-14, R-FILE-25). */
function taken({ include }: SharedFile, { names, reads, lowered }: CheckedShared, named: ReadonlySet<string>): Pick<LoweredDeclarations, 'declarations' | 'references' | 'valueSets'> & { readonly used: ReadonlySet<string> } {
  const library = include.library.value;
  const full = (name: string): string => fullName(library, name);
  const used = new Set<string>();
  const take = (name: string): void => {
    if (used.has(name)) return;
    used.add(name);
    reads.get(name)?.forEach(take);
    // One value set may have two names, and its expansion stands under one of them.
    const pin = pinOf(names.get(name));
    if (pin !== null) for (const [other, entry] of names) if (pinOf(entry) === pin) take(other);
  };
  for (const [name] of names) if (named.has(full(name))) take(name);
  const expr = (e: Expr): Expr => {
    switch (e.form) {
      case 'ref':
        return { ...e, target: full(e.target) };
      case 'evidenceValue':
      case 'not':
        return { ...e, arg: expr(e.arg) };
      case 'all':
      case 'any':
        return { ...e, args: e.args.map(expr) };
      case 'hole':
        throw new Error('invariant: a shared file with an undecided item was used');
    }
  };
  const pins = new Set([...used].map((name) => pinOf(names.get(name))));
  return {
    used,
    declarations: lowered.declarations.flatMap((d): CompiledDeclaration[] => {
      if (!used.has(d.id)) return [];
      const renamed = { id: full(d.id), cites: d.cites.map(full) };
      if (d.kind === 'Predicate') return [{ ...d, ...renamed, expr: expr(d.expr) }];
      if (d.kind === 'EvidenceQuery' && d.contract.kind !== 'hole') return [{ ...d, ...renamed, contract: { ...d.contract, valueSet: full(d.contract.valueSet) } }];
      throw new Error(`invariant: a shared file gave the ${d.kind} ${quote(d.id)}`);
    }),
    references: lowered.references.filter(({ id }) => used.has(id)).map((reference) => ({ ...reference, id: full(reference.id) })),
    valueSets: lowered.valueSets.filter(([pin]) => pins.has(pin)).map(([pin, set]) => [full(pin), { ...set, id: full(pin) }] as const),
  };
}

type Analysis = { readonly program: CompiledProgram | null; readonly diagnostics: readonly PplDiagnostic[]; readonly undecided: readonly PplDiagnostic[]; readonly fileNames: readonly string[] };

function analyze(sourceText: string, fileName: string, options: TextCompileOptions = {}): Analysis {
  const { tree, diagnostics: read, shared, fileNames } = readPlan(sourceText, fileName, options.files);
  // When the plan's citations are checked, so are those of its shared files: what was not supplied is then said.
  const checked = shared.map((file) => checkShared(file.tree, file.documents ?? (options.documents && new Map<string, string>())));
  const sharedErrors = checked.flatMap(({ diagnostics: found }) => found.filter((d) => d.severity === 'error'));
  if (tree === null) return { program: null, diagnostics: inOrder([...read, ...sharedErrors], fileNames), undecided: [], fileNames };

  const sharedNames = shared.map(({ include, version }, i): SharedNames => ({ shortName: include.shortName, library: include.library.value, version, names: checked[i]!.names }));
  const { names, diagnostics: nameErrors, reads } = resolveNames(tree, sharedNames);
  // A shared file with an error gives nothing to the plan. The plan's own statements are still checked.
  const named = new Set([...reads.values()].flatMap((byOne) => [...byOne].map((name) => names.get(name)!)).flatMap((entry) => (entry.library === undefined ? [] : [entry.name])));
  const fromShared = sharedErrors.length > 0 ? [] : shared.map((file, i) => taken(file, checked[i]!, named));
  const own = lowerDeclarations(tree, names, { shared: shared.flatMap(({ include }, i) => checked[i]!.lowered.valueSets.map(([pin, set]) => [fullName(include.library.value, pin), set] as const)) });
  const lowered = {
    ...own,
    declarations: [...own.declarations, ...fromShared.flatMap(({ declarations }) => declarations)],
    references: [...own.references, ...fromShared.flatMap(({ references: cited }) => cited)].sort((x, y) => compareCodePoints(x.id, y.id)),
    valueSets: [...own.valueSets, ...fromShared.flatMap(({ valueSets }) => valueSets)],
  };
  const items = undecidedItems(tree, names);
  // A loop cannot go through a shared file, which sees only itself, and its own loops are reported there.
  const refs = references(lowered.declarations, lowered.applicabilityId);
  // Citations are checked only when the caller supplies documents, so that no result of today changes (P6.15; P6.8 connects it).
  const fromTheirs: CitedLines = new Map(shared.flatMap(({ include }, i) => [...checked[i]!.cited].map(([name, lines]) => [sharedName(include.shortName, { value: name, span: include.span }).value, lines] as const)));
  const citations = options.documents === undefined ? [] : checkCitations(tree, options.documents, fromTheirs);
  const fromFiles = shared.flatMap(({ include }, i): PplDiagnostic[] => {
    const { diagnostics: found, names: theirs } = checked[i]!;
    // Of a shared file's warnings, those about what the plan uses. The rest is not in the plan (R-FILE-14).
    const warnings = found.filter((d) => d.severity === 'warning' && d.rule !== null && fromShared[i]?.used.has(d.rule));
    if ([...theirs.keys()].some((name) => named.has(fullName(include.library.value, name))) || nameErrors.length > 0) return warnings;
    return [...warnings, { code: 'INCLUDE_NOT_USED', severity: 'warning', span: include.span, rule: null, message: `Nothing in this plan uses ${include.library.value}. Take the include out, or use a definition of it, such as ${sharedName(include.shortName, { value: 'Name', span: include.span }).value}.` }];
  });
  const diagnostics = inOrder([...read, ...nameErrors, ...own.diagnostics, ...loops(references(own.declarations, own.applicabilityId), names), ...citations, ...sharedErrors, ...fromFiles], fileNames);
  if (diagnostics.some((d) => d.severity === 'error') || lowered.applicabilityId === null) return { program: null, diagnostics, undecided: [], fileNames };

  // With no error, every statement that makes a declaration has made one, and every reference has its target.
  // Checked, not assumed: a statement that silently made nothing would otherwise be a rule that silently never runs.
  const made = new Map(lowered.declarations.map((d) => [d.id, d]));
  for (const [name, entry] of names) {
    if (entry.library !== undefined) continue; // What the plan reads of these is checked below, with every other reference.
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
