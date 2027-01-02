import type { Token } from 'antlr4ng';
import { buildTree } from './build-tree';
import { clausesOfHeader, clausesOfStatement } from './clauses';
import type { PlanClause } from './clauses';
import type { PplDiagnostic } from './diagnostic';
import { asDiagnostics, before, byPlace, capped, cutProgram, endOf, isName, isTopLine, lex, nameOf, parsePiece, readCut, startOf } from './parse';
import type { Cut, Problem } from './parse';
import type { Position, Span } from './span';
import { decodeText, sharedName } from './text';
import type { StatementNode, TextNode } from './tree';

export interface PlanPart {
  /**
   * 'header', or the kind of its statement. Null for a broken part: one whose words cannot be read. Null too for a
   * `parts` or `include` line that does not stand at the top, where it would belong to the header.
   */
  readonly kind: 'header' | StatementNode['kind'] | null;
  /**
   * The name that a statement gives. For the header, the library's name as in the tree, such as `Prism.Demo.X`, or
   * the part's own name after `part`. A broken part has it too. Null where there is none that can be read. Parts of
   * two kinds can share a name, so look a part up by its kind and name.
   */
  readonly name: string | null;
  /** From its first word to its last. Comments before it are not in it. */
  readonly span: Span;
  /** As in the tree of `parseProgram`. Null for a broken part and the header. One that is not null may still have a mistake. */
  readonly node: StatementNode | null;
  /** In written order. Null when `kind` is null. */
  readonly clauses: readonly PlanClause[] | null;
  /** Every mistake of this part, such as a missing clause. After 100, the last one says how many follow. */
  readonly diagnostics: readonly PplDiagnostic[];
}

export interface PlanComment {
  readonly span: Span;
  /** Index in `parts`. Null: on a later line than the end of the last part. */
  readonly part: number | null;
  /** With `part: null`, 'before' means before the end of the file. */
  readonly where: 'before' | 'inside' | 'same-line-after';
}

/** One part while it is put together. */
interface Draft {
  /** Its first piece, for its name. */
  readonly piece: readonly Token[];
  /** Places of its first and last word in the text. */
  readonly from: number;
  to: number;
  readonly header: boolean;
  broken: boolean;
  /** The words to read for its node, piece by piece, without the broken pieces. */
  readonly sound: (readonly Token[])[];
  readonly problems: Set<Problem>;
}

// Headers for a text whose own header cannot be read. Nothing is missing in them, so nothing is reported of them.
const LIBRARY = lex("ppl 2 library X version '1'");
const PART = lex('ppl 2 part X of X');
/** Put before a late `include`, so that it is told that it stands too low, also when the statements before it are broken. */
const STATEMENT = lex('define X: X');

/**
 * Cuts a plan's text into its parts, with every comment (R-BLD-1, R-BLD-4). A mistake in one part leaves the others
 * readable (R-BLD-21). `diagnostics` is what `parseProgram` gives, and a part can have more: a mistake that
 * `parseProgram` would show only when the others are put right.
 *
 * `parts` is null when no parts can be told apart, and `diagnostics` then says why (R-BLD-28). A text with no word
 * has no parts. Without a header, as when the text begins with a statement, the first part is a statement.
 */
export function partsOf(
  sourceText: string,
  fileName: string,
): { readonly parts: readonly PlanPart[] | null; readonly comments: readonly PlanComment[]; readonly diagnostics: readonly PplDiagnostic[] } {
  const cut = cutProgram(sourceText, fileName);
  if ('refused' in cut) return { parts: null, comments: [], diagnostics: cut.refused };
  const { diagnostics } = readCut(cut, fileName);
  if (cut.openComment) return { parts: null, comments: [], diagnostics };

  const drafts = join(cut);
  // A mistake can stand at the first word after its part. It is then in both: in the part it is of, and in the one
  // whose words it points at.
  sweep(drafts, cut, cut.found.filter(({ noRule }) => noRule !== true), ({ at }) => at, (draft, problem) => draft.problems.add(problem));
  const shown = asDiagnostics(drafts.flatMap(({ problems }) => [...problems]), cut.pieces, fileName);
  const mistakes = new Map(drafts.map((draft) => [draft, [...draft.problems].map((problem) => shown.get(problem)!)]));

  // The sound pieces are read together, so that each statement is read with the short names of every sound `include`.
  const top = drafts[0]?.header === true ? drafts[0].sound : [];
  const standIn = cut.all[2]?.text === 'part' ? PART : LIBRARY;
  const words: (readonly Token[])[] = top[0] === cut.pieces[0] ? [] : [standIn];
  const owners: (Draft | null)[] = [];
  for (const draft of drafts) {
    const statement = !draft.header && !isTopLine(draft.piece);
    if (!draft.header && !statement && draft.sound.length > 0) {
      words.push(STATEMENT);
      owners.push(null);
    }
    words.push(...draft.sound);
    if (statement && draft.sound.length > 0) owners.push(draft);
  }
  const read = parsePiece(words.flat(), true);
  if ('at' in read) throw new Error(`Statements that can be read one by one cannot be read together: ${read.message}`);
  const built = buildTree(read, fileName);
  const nodes = new Map(owners.map((draft, i) => [draft, built.tree.statements[i]!]));
  const statements = read.statement();
  const contexts = new Map(owners.map((draft, i) => [draft, statements[i]!]));
  sweep(drafts, cut, built.diagnostics, ({ span }) => span.start, (draft, diagnostic) => mistakes.get(draft)!.push(diagnostic));

  const lineEnds = sourceText.replace(/^\uFEFF/, '').split(/\r?\n/).map((line) => [...line].length + 1);
  const parts = drafts.map((draft): PlanPart => {
    const node = nodes.get(draft) ?? null;
    const context = contexts.get(draft);
    const end = endOf(cut.all[draft.to]!);
    // A quote that is never closed was closed by the parser, one place after the end of its line.
    const column = Math.min(end.column, lineEnds[end.line - 1]!);
    return {
      kind: draft.broken ? null : draft.header ? 'header' : (node?.kind ?? null),
      name: draft.header ? headerName(draft.piece, fileName) : partName(draft.piece, fileName),
      span: { file: fileName, start: startOf(cut.all[draft.from]!), end: { line: end.line, column } },
      node,
      clauses: draft.broken ? null : draft.header ? clausesOfHeader(read, fileName) : context === undefined ? null : clausesOfStatement(context, fileName),
      diagnostics: capped(mistakes.get(draft)!.sort((a, b) => byPlace(a.span.start, b.span.start)), 'part'),
    };
  });
  return { parts, comments: placeComments(cut.comments, parts, fileName), diagnostics };
}

const readName = (token: Token, file: string): TextNode => decodeText(token, file, () => {});

/** The name after `library` or `part`, from the words, so that a broken header has it too. */
function headerName(piece: readonly Token[], file: string): string | null {
  const word = piece.findIndex(({ text }) => text === 'library' || text === 'part');
  if (word < 0) return null;
  const names: string[] = [];
  for (let at = word + 1; isName(piece[at]); at += 2) {
    names.push(readName(piece[at]!, file).value);
    // Only the name of a library has dots.
    if (piece[word]!.text === 'part' || piece[at + 1]?.text !== '.') return names.join('.');
  }
  return null;
}

/** The name of a part, from its words, so that a broken part has the name it has when it is put right. */
function partName(piece: readonly Token[], file: string): string | null {
  const first = nameOf(piece);
  if (first === null) return null;
  const at = piece.indexOf(first);
  if (piece[at + 1]?.text !== '.') return readName(first, file).value;
  const second = piece[at + 2];
  if (second === undefined || !isName(second)) return null;
  // An expansion is named after its value set, which can be of a shared file. Every other statement gives a new
  // name, and a short name before that is a mistake.
  return piece[0]!.text === 'expansion' ? sharedName(readName(first, file), readName(second, file)).value : readName(second, file).value;
}

/** Joins the pieces that are one part to the author, and adds the words that the cutting left out. */
function join(cut: Cut): Draft[] {
  const { all, place, pieces, results } = cut;
  const drafts: Draft[] = [];
  pieces.forEach((piece, i) => {
    if (piece.length === 0) return;
    const { broken, continues, reported, hidden } = results[i]!;
    const [from, to] = [place.get(piece[0]!)!, place.get(piece.at(-1)!)!];
    const previous = drafts.at(-1);
    // `parts` and `include` lines belong to the header when nothing stands between.
    const header = i === 0 || (isTopLine(piece) && (previous === undefined ? from === 0 : previous.header && from === previous.to + 1));
    if (previous !== undefined && (header || continues)) {
      previous.to = to;
      previous.broken ||= broken;
      if (!broken) previous.sound.push(piece);
      for (const problem of [...reported, ...hidden]) previous.problems.add(problem);
      return;
    }
    const gap = broken || to - from + 1 === piece.length ? null : readAsWritten(cut, from, to, i === 0);
    // A text that begins with `include` has a header without its first lines.
    const noHeader = header && i > 0 ? [...results[0]!.reported, ...results[0]!.hidden] : [];
    drafts.push({
      piece,
      from,
      to,
      header,
      broken: broken || gap !== null || noHeader.length > 0,
      sound: broken || gap !== null ? [] : [piece],
      problems: new Set([...noHeader, ...reported, ...hidden, ...(gap === null ? [] : [gap])]),
    });
  });
  return addLeftOut(cut, drafts);
}

/**
 * The mistake in a piece whose words do not stand together in the text: a brace of the definitions section, or words
 * of another statement, are between them. The piece reads well without those, so it is read again with them.
 */
function readAsWritten({ all, sections, whole, found }: Cut, from: number, to: number, header: boolean): Problem | null {
  const section = sections.find((each) => each.from < from && from < each.to);
  const opening = section === undefined ? [] : all.slice(section.from - 1, section.from + 1);
  const read = parsePiece([...opening, ...all.slice(from, to + 1)], header);
  if (!('at' in read)) return null;
  // When it is the only mistake, `parseProgram` found it too.
  const [only] = found;
  return whole === null && found.length === 1 && byPlace(only!.at, read.at) === 0 ? only! : read;
}

/**
 * The cutting puts some words in no piece: those that follow a statement inside braces that an earlier statement
 * left open. They go to the part before them if that is broken, and are a broken part of their own if it is sound.
 */
function addLeftOut({ all, place, pieces, outside }: Cut, drafts: Draft[]): Draft[] {
  const held = new Set(pieces.flat());
  const runs: Token[][] = [];
  let inRun = false;
  for (const token of all) {
    if (outside.has(token)) continue;
    if (held.has(token)) inRun = false;
    // A closing brace at the start closes an earlier statement.
    else if (inRun) runs.at(-1)!.push(token);
    else if (token.text !== '{' && token.text !== '}') {
      inRun = true;
      runs.push([token]);
    }
  }

  const joined: Draft[] = [];
  let next = 0;
  for (const run of runs) {
    const [from, to] = [place.get(run[0]!)!, place.get(run.at(-1)!)!];
    while (next < drafts.length && drafts[next]!.from < from) joined.push(drafts[next++]!);
    const previous = joined.at(-1)!;
    if (previous.broken) {
      previous.to = Math.max(previous.to, to);
      continue;
    }
    const message = 'This stands inside braces that an earlier statement left open, after another statement. Put right the earlier statement first.';
    joined.push({ piece: run, from, to, header: false, broken: true, sound: [], problems: new Set([{ at: startOf(run[0]!), end: endOf(run[0]!), message }]) });
  }
  return [...joined, ...drafts.slice(next)];
}

/** Gives each item to the part that its place is in, if there is one. */
function sweep<Item>(drafts: readonly Draft[], { all }: Cut, items: readonly Item[], at: (item: Item) => Position, give: (draft: Draft, item: Item) => void): void {
  let next = 0;
  for (const item of [...items].sort((a, b) => byPlace(at(a), at(b)))) {
    while (next < drafts.length && !before(at(item), startOf(all[drafts[next]!.from]!))) next += 1;
    const draft = drafts[next - 1];
    if (draft !== undefined && !before(endOf(all[draft.to]!), at(item))) give(draft, item);
  }
}

/** Where each comment stands (R-BLD-4). */
function placeComments(comments: readonly Token[], parts: readonly PlanPart[], file: string): PlanComment[] {
  let next = 0;
  return comments.map((token) => {
    const start = startOf(token);
    const lines = token.text!.split('\n');
    const end = lines.length === 1 ? endOf(token) : { line: start.line + lines.length - 1, column: [...lines.at(-1)!].length + 1 };
    while (next < parts.length && before(parts[next]!.span.start, start)) next += 1;
    const span = { file, start, end };
    const previous = parts[next - 1]?.span.end;
    if (previous !== undefined && before(start, previous)) return { span, part: next - 1, where: 'inside' };
    // A comment that the next part follows on the same line stands before that part.
    if (previous?.line === start.line && parts[next]?.span.start.line !== end.line) return { span, part: next - 1, where: 'same-line-after' };
    return { span, part: next < parts.length ? next : null, where: 'before' };
  });
}
