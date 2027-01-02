import type { Token } from 'antlr4ng';
import type { PplDiagnostic } from './diagnostic';
import { lineTextsOf } from './line-text';
import type { TextRange } from './line-text';
import { asDiagnostics, cutProgram } from './parse';
import type { Cut, Problem } from './parse';
import { partsOf } from './parts';
import type { PlanPart } from './parts';

export interface Refusal {
  readonly reason:
    /** The new text has no parts. `diagnostics` says why, such as a comment that is never closed. */
    | 'cannot be read'
    /** No word was typed. */
    | 'empty'
    | 'more than one line'
    /**
     * `parts`, `comments` or `diagnostics` say what. With all three empty it is a word that is in no part, such as a
     * brace, or the number of parts is another one than the change should give.
     */
    | 'reaches others';
  /** Indexes in the old text: what would be gone, different, or have a new mistake. */
  readonly parts: readonly number[];
  readonly comments: readonly number[];
  /** Mistakes of the new text. With 'reaches others', those that are new and in no part. */
  readonly diagnostics: readonly PplDiagnostic[];
}
export type Changed = { readonly text: string } | { readonly refused: Refusal };
/** `count`: how many parts stand now where `part` stood, beginning at the same index. */
export type LineChanged = { readonly text: string; readonly count: number } | { readonly refused: Refusal };

export type Edit = TextRange & { readonly text: string };
/** The old index of each new part, or null for one that the change is about. */
type Was = readonly (number | null)[];

/**
 * Replaces the text of one part (R-BLD-24). The place decides, never the words, so `part` must be counted in this very
 * `sourceText`. Null when the text has no such part.
 */
export function changeLine(sourceText: string, fileName: string, part: number, typed: string): LineChanged | null {
  const old = read(sourceText, fileName);
  const line = 'refused' in old ? undefined : old.parts[part];
  if ('refused' in old || line === undefined) return null;

  const { from, to } = line;
  const lineBreak = /\r?\n/.exec(sourceText)?.[0];
  const trimmed = withoutSpaceAround(typed);
  if (trimmed.replace(/\r\n/g, '\n') === sourceText.slice(from, to).replace(/\r\n/g, '\n')) return { text: sourceText, count: 1 };
  const edit = { from, to, text: lineBreak === undefined ? trimmed : trimmed.replace(/\r?\n/g, lineBreak) };

  const text = withEdits(sourceText, [edit]);
  const now = read(text, fileName);
  if ('refused' in now) return now;
  if (hasNoWord(edit.text, fileName)) return refuse('empty');

  const count = now.parts.filter((each) => each.from >= from && each.from < from + edit.text.length).length;
  // With no part of its own the text went to another one. One is asked for all the same, so that it is refused.
  const was = old.parts.flatMap((_, i): Was => (i === part ? Array<null>(Math.max(count, 1)).fill(null) : [i]));
  const refused = compare(old, now, [edit], was);
  if (refused !== null) return { refused };
  return count > 1 && line.kind !== null ? refuse('more than one line') : { text, count };
}

/** Takes out one of the strays of `lineTextsOf`, and nothing else. Null when the text has no such part or stray. */
export function removeStray(sourceText: string, fileName: string, part: number, stray: number): Changed | null {
  const lines = lineTextsOf(sourceText, fileName);
  const range = lines?.[part]?.strays[stray];
  if (!lines || range === undefined) return null;
  return applyEdits(sourceText, fileName, [{ ...range, text: '' }], lines.map((_, i) => (i === part ? null : i)));
}

/**
 * Makes the edits, reads the new text, and refuses when anything else changed with them (R-BLD-24). For the other
 * cards of the builder, not exported from the library. The edits come in the order of the text and don't overlap.
 * `was` has the old index of each new part, or null for one that the change is about.
 */
export function applyEdits(sourceText: string, fileName: string, edits: readonly Edit[], was: Was): Changed {
  const old = read(sourceText, fileName);
  if ('refused' in old) return old;
  const text = withEdits(sourceText, edits);
  const now = read(text, fileName);
  if ('refused' in now) return now;
  const refused = compare(old, now, edits, was);
  return refused === null ? { text } : { refused };
}

export const refuse = (reason: Refusal['reason'], diagnostics: readonly PplDiagnostic[] = []): { readonly refused: Refusal } => ({
  refused: { reason, parts: [], comments: [], diagnostics },
});

/** White space as the language has it. `trim` would also take a no-break space, which the author is to be told of. */
export function withoutSpaceAround(typed: string): string {
  const isSpace = (at: number): boolean => ' \t\r\n'.includes(typed.charAt(at));
  let [from, to] = [0, typed.length];
  while (from < to && isSpace(from)) from += 1;
  while (to > from && isSpace(to - 1)) to -= 1;
  return typed.slice(from, to);
}

export function hasNoWord(typed: string, fileName: string): boolean {
  const cut = cutProgram(typed, fileName);
  // An open comment does more than nothing: it takes in what stands behind it.
  return !('refused' in cut) && cut.all.length === 0 && !cut.openComment;
}

export function withEdits(sourceText: string, edits: readonly Edit[]): string {
  let at = 0;
  const pieces = edits.flatMap(({ from, to, text }) => {
    const kept = sourceText.slice(at, from);
    at = to;
    return [kept, text];
  });
  return pieces.join('') + sourceText.slice(at);
}

interface Placed {
  readonly from: number;
  readonly words: string;
}
/** What is compared of a text. */
interface Reading {
  readonly parts: readonly {
    readonly from: number;
    readonly to: number;
    /** From its first word to its last stray. */
    readonly words: string;
    readonly kind: PlanPart['kind'];
    readonly name: string | null;
    readonly mistakes: readonly string[];
  }[];
  readonly comments: readonly Placed[];
  /** Every word of the file, also those in no part: `definitions`, its braces, and a brace too many. */
  readonly all: readonly Placed[];
  /** Every mistake of the file, and those of them that are in no part. */
  readonly mistakes: ReadonlySet<string>;
  readonly inNoPart: readonly PplDiagnostic[];
}

function read(text: string, fileName: string): Reading | { readonly refused: Refusal } {
  const { parts, diagnostics } = partsOf(text, fileName);
  const lines = lineTextsOf(text, fileName);
  const cut = cutProgram(text, fileName);
  if (parts === null || lines === null || 'refused' in cut) return refuse('cannot be read', diagnostics);
  const found = new Set([...cut.found, ...cut.results[0]!.hidden]);
  return {
    parts: parts.map(({ kind, name, diagnostics: own }, i) => {
      const { from, to, strays } = lines[i]!;
      // The count of the mistakes that are not listed changes when any of them comes or goes.
      const mistakes = own.filter((mistake) => !/^This part has \d+ more problems, from here on/.test(mistake.message) && !isOfFirstLines(mistake)).map(mistakeKey);
      return { from, to, words: text.slice(from, strays.at(-1)?.to ?? to), kind, name, mistakes };
    }),
    comments: withPlaces(text, cut.comments),
    all: withPlaces(text, cut.all),
    mistakes: new Set([...asDiagnostics([...found], cut.pieces, fileName).values()].map(mistakeKey)),
    inNoPart: mistakesInNoPart(found, cut, parts, fileName),
  };
}

/** A mistake without the line numbers in its message, which change when lines are added above. */
const mistakeKey = ({ code, message }: PplDiagnostic): string => `${code} ${message.replace(/\bon line \d+/g, 'on line')}`;

/**
 * That a text has no first lines is shown at whatever stands first, in words that depend on it. It is left out of the
 * comparison: first lines that an edit takes away are missed as a part.
 */
const isOfFirstLines = ({ message }: PplDiagnostic): boolean => /^Expected .* at the start of the file|^The file is empty/.test(message);

function mistakesInNoPart(found: ReadonlySet<Problem>, cut: Cut, parts: readonly PlanPart[], fileName: string): PplDiagnostic[] {
  const inPieces = new Set(cut.results.flatMap(({ reported, hidden }, i) => (cut.pieces[i]!.length === 0 ? [] : [...reported, ...hidden])));
  // `partsOf` also gives a part the mistakes that only stand in it, such as a missing header at its first word.
  const placed = ({ span, message }: PplDiagnostic): string => `${span.start.line}:${span.start.column} ${message}`;
  const inParts = new Set(parts.flatMap(({ diagnostics }) => diagnostics.map(placed)));
  const others = [...found].filter((problem) => !inPieces.has(problem));
  return [...asDiagnostics(others, cut.pieces, fileName).values()].filter((diagnostic) => !inParts.has(placed(diagnostic)) && !isOfFirstLines(diagnostic));
}

/** Words or comments with their places in the text, which is walked once, because a plan can be one long line. */
function withPlaces(text: string, tokens: readonly Token[]): Placed[] {
  let at = text.startsWith('\uFEFF') ? 1 : 0;
  let [line, column] = [1, 0];
  return tokens.map((token) => {
    while (line < token.line || column < token.column) {
      const character = String.fromCodePoint(text.codePointAt(at)!);
      at += character.length;
      if (character === '\n') [line, column] = [line + 1, 0];
      else column += 1;
    }
    return { from: at, words: token.text! };
  });
}

/** What the edits reach beside the parts that they are about. Null when that is nothing. */
function compare(old: Reading, now: Reading, edits: readonly Edit[], was: Was): Refusal | null {
  // The place of an old character in the new text, or null when an edit replaces it.
  const placeNow = (place: number): number | null => {
    let moved = place;
    for (const { from, to, text } of edits) {
      if (place < from) break;
      if (place < to) return null;
      moved += text.length - (to - from);
    }
    return moved;
  };

  // Looked up by place, so that a line typed again does not stand in for one that is gone.
  const indexAt = new Map(now.parts.map(({ from }, i) => [from, i]));
  let inOrder = now.parts.length === was.length;
  const parts = was.flatMap((index, i) => {
    if (index === null) return [];
    const before = old.parts[index]!;
    const place = placeNow(before.from);
    const at = place === null ? i : indexAt.get(place);
    inOrder &&= at === i;
    const after = at === undefined ? undefined : now.parts[at];
    const same =
      after !== undefined &&
      after.words === before.words &&
      after.kind === before.kind &&
      after.name === before.name &&
      after.mistakes.every((mistake) => before.mistakes.includes(mistake));
    return same ? [] : [index];
  });

  /** Indexes of what stood outside the edits and is not there any more. */
  const lost = (before: readonly Placed[], after: readonly Placed[]): number[] => {
    const wordsAt = new Map(after.map(({ from, words }) => [from, words]));
    return before.flatMap(({ from, words }, i) => {
      const place = placeNow(from);
      return place === null || wordsAt.get(place) === words ? [] : [i];
    });
  };
  const comments = lost(old.comments, now.comments);
  const diagnostics = now.inNoPart.filter((mistake) => !old.mistakes.has(mistakeKey(mistake)));
  if (inOrder && parts.length + comments.length + diagnostics.length + lost(old.all, now.all).length === 0) return null;
  return { reason: 'reaches others', parts, comments, diagnostics };
}
