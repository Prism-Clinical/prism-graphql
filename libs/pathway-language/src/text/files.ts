import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import { inOrder, lineOf, type PplCode, type PplDiagnostic } from './diagnostic';
import { parseProgram, readHeader } from './parse';
import type { Position, Span } from './span';
import type { ProgramNode, TextNode } from './tree';

/**
 * A care plan in several files (P6.27; FILES R-FILE-3 to R-FILE-8). The caller supplies the files as text, and this
 * library opens none. What a file is comes from its first lines. The parts are put together with the main file as one
 * tree, so everything after this reads one program, and each message takes its file from the place it is about.
 */

/**
 * One file that the caller supplies beside the main file. `name` is for messages only. It decides nothing about the
 * plan, but two files of one plan need two names. `documents` are those a shared file cites (P6.28). A part has none
 * of its own: the plan's documents are `options.documents`.
 */
export interface SourceFile {
  readonly name: string;
  readonly text: string;
  readonly documents?: ReadonlyMap<string, string>;
}

export const MAX_PLAN_FILES = 64;
export const MAX_PLAN_BYTES = 1_048_576;

/** The plan as one tree, or null when a file is missing, left over or wrong. */
export interface ReadPlan {
  readonly tree: ProgramNode | null;
  readonly diagnostics: readonly PplDiagnostic[];
  /** The names of the files read: the main file, the parts as listed, then any other. Diagnostics are sorted by it. */
  readonly fileNames: readonly string[];
}

const START: Position = { line: 1, column: 1 };

interface Part extends SourceFile {
  readonly part: TextNode;
}

export function readPlan(text: string, name: string, supplied: readonly SourceFile[] = []): ReadPlan {
  const diagnostics: PplDiagnostic[] = [];
  const report = (code: PplCode, span: Span, message: string, related?: Span): void =>
    void diagnostics.push({ code, severity: 'error', span, rule: null, message, ...(related === undefined ? {} : { related }) });
  const startOf = (file: string): Span => ({ file, start: START, end: START });

  // ---- Which of the supplied files belong to this plan. In one order, by file name, so that the caller's has no meaning. It shows only in messages.

  const library = readHeader(text, name)?.library ?? null;
  const parts = new Map<string, Part>();
  /** A file whose first lines cannot be read, or that repeats a part with other text: it is read for its errors alone. */
  const others: SourceFile[] = [];
  let unreadable = false;
  for (const file of [...supplied].sort((a, b) => compareCodePoints(a.name, b.name) || compareCodePoints(a.text, b.text))) {
    const header = readHeader(file.text, file.name);
    if (header === null) {
      unreadable = true;
      others.push(file);
      continue;
    }
    // A file that begins with 'library' is a plan or a shared file, and no part of this one.
    if (header.part === null) continue;
    if (file.documents !== undefined) throw new Error(`${quote(file.name)} is a part of a plan, and a part has no documents of its own. Supply them as 'options.documents'.`);
    // If the main file does not say which plan it is, every part is read for its errors.
    if (library !== null && header.library !== library) continue;
    const key = quote([header.library, header.part.value]);
    const earlier = parts.get(key);
    if (earlier === undefined) parts.set(key, { ...file, part: header.part });
    else if (earlier.text !== file.text) {
      others.push(file);
      report('FILE_CONFLICT', header.part.span, `The part "${header.part.value}" is supplied twice, and the other text, ${quote(earlier.name, "'")}, is not the same. Supply the one that belongs to the plan.`, earlier.part.span);
    }
  }

  // ---- The limits of a whole plan (R-FILE-8). Those of one file are the parser's.

  const all: readonly SourceFile[] = [{ name, text }, ...parts.values(), ...others];
  const bytes = all.reduce((sum, file) => sum + Buffer.byteLength(file.text, 'utf8'), 0);
  if (all.length > MAX_PLAN_FILES || (all.length > 1 && bytes > MAX_PLAN_BYTES)) {
    const message = `This plan has ${all.length} files with ${bytes} bytes in all. The limits are ${MAX_PLAN_FILES} files and ${MAX_PLAN_BYTES} bytes.`;
    return { tree: null, diagnostics: [{ code: 'SOURCE_TOO_LARGE', severity: 'error', span: startOf(name), rule: null, message }], fileNames: [name] };
  }
  const seen = new Set<string>();
  for (const file of all) {
    // A conflict that is reported above already is not reported again.
    if (seen.has(file.name) && !diagnostics.some((d) => d.span.file === file.name)) {
      report('FILE_CONFLICT', startOf(file.name), `Two files of this plan are both supplied as ${quote(file.name, "'")}, so no message could say which one it is about. Give each a name of its own.`);
    }
    seen.add(file.name);
  }

  // ---- Every file is parsed, so one run reports the syntax errors of them all.

  const main = parseProgram(text, name);
  diagnostics.push(...main.diagnostics);
  if (main.tree?.part !== undefined) {
    const { part, library: of } = main.tree;
    report('MISSING_CLAUSE', part.span, `This file is a part of the plan ${of.name.value}, so it does not compile on its own. Compile the plan's main file, the one that begins with 'library', and supply this file with it.`);
    return { tree: null, diagnostics: inOrder(diagnostics, [name]), fileNames: [name] };
  }
  const shortNames = main.tree === null ? undefined : new Set((main.tree.includes ?? []).map((include) => include.shortName.value));
  const listed = main.tree?.parts?.names ?? [];
  const take = (of: TextNode): Part | undefined => parts.get(quote([library, of.value]));
  // Each once: a part that is listed twice is an error of its own.
  const inPlan = [...new Set(listed.flatMap((of) => take(of) ?? []))];
  const unlisted = [...parts.values()].filter((file) => !inPlan.includes(file));
  const read = [...inPlan, ...unlisted, ...others].map((file) => ({ file, ...parseProgram(file.text, file.name, shortNames) }));
  for (const { file, diagnostics: found } of read) {
    // A file must never be left out without a word: it may hold an exclusion.
    if (others.includes(file) && readHeader(file.text, file.name) === null && !found.some((d) => d.severity === 'error')) throw new Error(`invariant: the first lines of ${quote(file.name)} could not be read and no error was reported`);
    diagnostics.push(...found);
  }

  // ---- Both sides of 'parts' (R-FILE-5). Without the main file's list there is nothing to compare with.

  if (main.tree !== null) {
    // A file that cannot be read may be the part that is missing.
    if (!unreadable) for (const of of listed) if (take(of) === undefined) report('PART_NOT_SUPPLIED', of.span, `The part "${of.value}" was not supplied. Nothing can be said of the plan without it, because it may hold an exclusion. Supply its file as well.`);
    for (const file of unlisted) report('PART_NOT_LISTED', file.part.span, `"${file.part.value}" is a part of this plan, and ${quote(name, "'")} does not list it. Add it there, after 'parts', or do not supply this file.`, main.tree.parts?.span);
  }

  // ---- One definitions section in the whole plan (R-FILE-4, R-LANG-18).

  const sections = [main, ...read.slice(0, inPlan.length)].flatMap(({ definitions }) => definitions ?? []);
  for (const second of sections.slice(1)) {
    report('REPEATED_CLAUSE', second, `A program has one definitions section, and this is a second. The first is on ${lineOf(sections[0]!, second)}. Move what is here into it.`, sections[0]);
  }

  const fileNames = [name, ...read.map(({ file }) => file.name)];
  if (main.tree === null || diagnostics.some((d) => d.severity === 'error')) return { tree: null, diagnostics: inOrder(diagnostics, fileNames), fileNames };
  // No error, so every file is in the plan and has a tree.
  return { tree: read.length === 0 ? main.tree : { ...main.tree, statements: [main, ...read].flatMap(({ tree }) => tree!.statements) }, diagnostics, fileNames };
}
