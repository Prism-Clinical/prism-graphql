import { quote } from '../quote';
import { compareCodePoints } from '../s1/resolve';
import { inOrder, lineOf, type PplCode, type PplDiagnostic } from './diagnostic';
import { holdsPlanStatement, parseProgram, readHeader, type FileHeader } from './parse';
import type { Position, Span } from './span';
import type { IncludeNode, ProgramNode, TextNode } from './tree';

/**
 * A care plan in several files (P6.27; FILES R-FILE-3 to R-FILE-8). The caller supplies the files as text, and this
 * library opens none. What a file is comes from its first lines. The parts are put together with the main file as one
 * tree, so everything after this reads one program, and each message takes its file from the place it is about. A shared
 * file (P6.28) is found by its library and version and keeps a tree of its own, because its names are its own.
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

/** A shared file that the plan includes. */
export interface SharedFile {
  readonly include: IncludeNode;
  readonly version: string;
  readonly tree: ProgramNode;
  readonly documents: ReadonlyMap<string, string> | undefined;
}

/** The plan as one tree, or null when a file is missing, left over or wrong. */
export interface ReadPlan {
  readonly tree: ProgramNode | null;
  readonly diagnostics: readonly PplDiagnostic[];
  /** In the order of the plan's `include` lines. One that cannot be read or is not there is an error and not in it. */
  readonly shared: readonly SharedFile[];
  /** The names of the files read: the main file, the parts as listed, the shared files as included, then any other. Diagnostics are sorted by it. */
  readonly fileNames: readonly string[];
}

const sameDocuments = (a: SourceFile['documents'], b: SourceFile['documents']): boolean => a?.size === b?.size && [...(a ?? [])].every(([name, text]) => b!.get(name) === text);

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

  const library = readHeader(text, name)?.library.value ?? null;
  const parts = new Map<string, Part>();
  /** A file whose first lines cannot be read, or that repeats a part with other text: it is read for its errors alone. */
  const others: SourceFile[] = [];
  let unreadable = false;
  const libraries: { readonly file: SourceFile; readonly header: FileHeader }[] = [];
  const unused: SourceFile[] = [];
  const notUsed = (file: SourceFile, { library: of }: FileHeader, message: string): void => {
    unused.push(file);
    diagnostics.push({ code: 'FILE_NOT_USED', severity: 'warning', span: of.span, rule: null, message });
  };
  for (const file of [...supplied].sort((a, b) => compareCodePoints(a.name, b.name) || compareCodePoints(a.text, b.text))) {
    const header = readHeader(file.text, file.name);
    if (header === null) {
      unreadable = true;
      others.push(file);
      continue;
    }
    if (header.part === null) {
      // A plan or a shared file. It is used only if the plan includes it, so a caller may supply a whole folder
      // (R-FILE-16). One that has this plan's own name may be a part whose first lines are wrong, so it is named. So
      // are some of the others, below, when the includes are known.
      if (header.library.value !== library) libraries.push({ file, header });
      else if (file.text !== text) notUsed(file, header, `This is another file of the library ${library}, and nothing in it was used. If it is a part of this plan, begin it with part "…" of ${library}, and list it in the main file.`);
      continue;
    }
    if (file.documents !== undefined) throw new Error(`${quote(file.name)} is a part of a plan, and a part has no documents of its own. Supply them as 'options.documents'.`);
    // If the main file does not say which plan it is, every part is read for its errors.
    if (library !== null && header.library.value !== library) {
      notUsed(file, header, `"${header.part.value}" is a part of ${header.library.value}, and this plan is ${library}, so nothing in it was used. If it belongs to this plan, correct the name after 'of'. If not, do not supply it.`);
      continue;
    }
    const key = quote([header.library.value, header.part.value]);
    const earlier = parts.get(key);
    if (earlier === undefined) parts.set(key, { ...file, part: header.part });
    else if (earlier.text !== file.text) {
      others.push(file);
      report('FILE_CONFLICT', header.part.span, `The part "${header.part.value}" is supplied twice, and the other text, ${quote(earlier.name, "'")}, is not the same. Supply the one that belongs to the plan.`, earlier.part.span);
    }
  }

  // ---- Every file of the plan is parsed, so one run reports the syntax errors of them all. The main file comes first: it says which those are.

  const main = parseProgram(text, name);
  diagnostics.push(...main.diagnostics);
  if (main.tree?.part !== undefined) {
    const { part, library: of } = main.tree;
    report('MISSING_CLAUSE', part.span, `This file is a part of the plan ${of.name.value}, so it does not compile on its own. Compile the plan's main file, the one that begins with 'library', and supply this file with it.`);
    return { tree: null, diagnostics: inOrder(diagnostics, [name]), shared: [], fileNames: [name] };
  }

  // ---- The shared files that the plan includes, each by its library and exact version (R-FILE-9, R-FILE-16).

  const included: { readonly include: IncludeNode; readonly version: string; readonly file: SourceFile }[] = [];
  const earlierIncludes: IncludeNode[] = [];
  for (const include of main.tree?.includes ?? []) {
    const { library: of, shortName, version } = include;
    const twice = earlierIncludes.find((earlier) => earlier.library.value === of.value);
    const sameShort = earlierIncludes.find((earlier) => earlier.shortName.value === shortName.value);
    earlierIncludes.push(include);
    if (twice !== undefined) {
      report('REPEATED_CLAUSE', include.span, `${of.value} is already included on ${lineOf(twice.span, include.span)}. A plan uses one version of a shared file.`, twice.span);
      continue;
    }
    if (sameShort !== undefined) {
      report('DUPLICATE_NAME', shortName.span, `"${shortName.value}" is already the short name of ${sameShort.library.value} on ${lineOf(sameShort.span, shortName.span)}. Give one of them another with 'called'.`, sameShort.shortName.span);
    }
    if (of.value === library) {
      report('DUPLICATE_NAME', of.span, `This plan is itself called ${of.value}, so it cannot include a shared file of that name. Give one of them another name.`);
      continue;
    }
    if (version === null) continue; // The parser has reported it.
    const named = libraries.filter(({ header }) => header.library.value === of.value);
    const found = named.filter(({ header }) => header.version === version.value);
    if (found.length === 0) {
      const versions = [...new Set(named.map(({ header }) => (header.version === null ? 'one whose version is missing or cannot be read' : quote(header.version, "'"))))];
      const supplied = versions.length === 0 ? 'No file of that library was supplied.' : `What was supplied of it: ${versions.join(', ')}.`;
      report('SHARED_FILE_NOT_SUPPLIED', include.span, `The shared file ${of.value} version ${quote(version.value, "'")} was not supplied. ${supplied} The version must match exactly.`);
      continue;
    }
    included.push({ include, version: version.value, file: found[0]!.file });
    for (const other of found.slice(1)) {
      if (other.file.text === found[0]!.file.text) {
        if (!sameDocuments(other.file.documents, found[0]!.file.documents)) {
          report('FILE_CONFLICT', other.header.library.span, `${of.value} version ${quote(version.value, "'")} is supplied twice, and ${quote(found[0]!.file.name, "'")} has other documents with it. Supply the file once, with the documents that it cites.`, found[0]!.header.library.span);
        }
        continue;
      }
      others.push(other.file);
      report('FILE_CONFLICT', other.header.library.span, `${of.value} version ${quote(version.value, "'")} is supplied twice, and the other text, ${quote(found[0]!.file.name, "'")}, is not the same. A changed shared file needs a new version.`, found[0]!.header.library.span);
    }
  }

  // ---- What was left out, and may be a piece of this plan that begins with the wrong line. Its exclusions would be lost.

  for (const { file, header } of libraries) {
    // Without the main file's name and its includes there is nothing to compare with.
    if (main.tree === null || library === null) break;
    const name = header.library.value;
    const include = included.find((one) => one.include.library.value === name && one.version === header.version);
    // Of a version that the plan uses, other texts are reported above.
    if (include !== undefined) continue;
    const fix = `If it is a part of this plan, begin it with part "…" of ${library}, and list it in the main file. If not, do not supply it.`;
    if (holdsPlanStatement(file.text)) {
      notUsed(file, header, `The file of the library ${name} holds what only a plan can have, such as a recommendation, a root or an applicability, and this plan is ${library}, so nothing in it was used. ${fix}`);
    } else if (name.toLowerCase().startsWith(library.toLowerCase()) && !earlierIncludes.some((one) => one.library.value === name)) {
      notUsed(file, header, `The library ${name} begins with the name of this plan, ${library}, and the plan does not include it, so nothing in it was used. ${fix}`);
    }
  }

  // ---- The limits of a whole plan (R-FILE-8). Those of one file are the parser's.

  const all: readonly SourceFile[] = [{ name, text }, ...parts.values(), ...included.map(({ file }) => file), ...others];
  const bytes = all.reduce((sum, file) => sum + Buffer.byteLength(file.text, 'utf8'), 0);
  if (all.length > MAX_PLAN_FILES || (all.length > 1 && bytes > MAX_PLAN_BYTES)) {
    const message = `This plan has ${all.length} files with ${bytes} bytes in all. The limits are ${MAX_PLAN_FILES} files and ${MAX_PLAN_BYTES} bytes.`;
    return { tree: null, diagnostics: [{ code: 'SOURCE_TOO_LARGE', severity: 'error', span: startOf(name), rule: null, message }], shared: [], fileNames: [name] };
  }
  const seen = new Set<string>();
  for (const file of all) {
    // A conflict that is reported above already is not reported again.
    if (seen.has(file.name) && !diagnostics.some((d) => d.span.file === file.name)) {
      report('FILE_CONFLICT', startOf(file.name), `Two files of this plan are both supplied as ${quote(file.name, "'")}, so no message could say which one it is about. Give each a name of its own.`);
    }
    seen.add(file.name);
  }

  const shortNames = main.tree === null ? undefined : new Set((main.tree.includes ?? []).map((include) => include.shortName.value));
  const listed = main.tree?.parts?.names ?? [];
  const take = (of: TextNode): Part | undefined => parts.get(quote([library, of.value]));
  // Each once: a part that is listed twice is an error of its own.
  const inPlan = [...new Set(listed.flatMap((of) => take(of) ?? []))];
  const unlisted = [...parts.values()].filter((file) => !inPlan.includes(file));
  const read = [...inPlan, ...unlisted, ...others].map((file) => ({ file, ...parseProgram(file.text, file.name, shortNames) }));
  const sharedRead = included.map((one) => ({ ...one, ...parseProgram(one.file.text, one.file.name) }));
  for (const { diagnostics: found } of sharedRead) diagnostics.push(...found);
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

  // ---- A part with nothing in it may be a file that was cut off.

  for (const { file, tree } of read) {
    if (inPlan.includes(file as Part) && tree?.part !== undefined && tree.statements.length === 0) {
      const { part } = tree;
      diagnostics.push({ code: 'PART_EMPTY', severity: 'warning', span: part.span, rule: null, message: `The file of the part "${part.name.value}" has nothing after its first lines, so it adds nothing to the plan. If the file was cut off, supply all of it. If not, take the part out of 'parts'.` });
    }
  }

  // ---- One definitions section in the whole plan (R-FILE-4, R-LANG-18).

  const sections = [main, ...read.slice(0, inPlan.length)].flatMap(({ definitions }) => definitions ?? []);
  for (const second of sections.slice(1)) {
    report('REPEATED_CLAUSE', second, `A program has one definitions section, and this is a second. The first is on ${lineOf(sections[0]!, second)}. Move what is here into it.`, sections[0]);
  }

  // ---- A plan for clinical use takes nothing from a file that is not (R-FILE-17).

  if (main.tree !== null && main.tree.library.nonclinical === null) {
    for (const { include, tree } of sharedRead) {
      if (tree !== null && tree.library.nonclinical !== null) report('NOT_SHAREABLE', include.span, `${include.library.value} is marked 'nonclinical' and this plan is not, so the plan cannot use it.`, tree.library.nonclinical.span);
    }
  }

  const after = (file: SourceFile) => !inPlan.includes(file as Part);
  const fileNames = [name, ...inPlan, ...included.map(({ file }) => file), ...[...read.map(({ file }) => file), ...unused].filter(after)].map((file) => (typeof file === 'string' ? file : file.name));
  const shared = sharedRead.flatMap(({ include, version, file, tree }): SharedFile[] => (tree === null ? [] : [{ include, version, tree, documents: file.documents }]));
  if (main.tree === null || diagnostics.some((d) => d.severity === 'error')) return { tree: null, diagnostics: inOrder(diagnostics, fileNames), shared, fileNames };
  // No error, so every part is in the plan and has a tree.
  return { tree: read.length === 0 ? main.tree : { ...main.tree, statements: [main, ...read].flatMap(({ tree }) => tree!.statements) }, diagnostics, shared, fileNames };
}
