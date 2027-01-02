import { applyEdits, hasNoWord, refuse, withEdits, withoutSpaceAround } from './change';
import type { Changed, Edit } from './change';
import type { PlanClause } from './clauses';
import { placesIn } from './line-text';
import type { TextRange } from './line-text';
import { cutProgram } from './parse';
import { partsOf } from './parts';

export type ClauseChange =
  /** `at` is an index in the `clauses` of the part. */
  | { readonly change: 'replace'; readonly at: number; readonly text: string }
  | { readonly change: 'remove'; readonly at: number }
  | { readonly change: 'add'; readonly text: string };

/** A clause with its place and its words, as they stand in the text. */
type Placed = TextRange & { readonly clause: string; readonly words: string };
/** An edit, and what the clauses must be after it. */
interface Attempt {
  readonly edit: Edit;
  /** The words of all the other clauses. */
  readonly others: readonly string[];
  /** Index of the new clause among them, or null when one is removed. */
  readonly at: number | null;
  /** The name that a replaced clause keeps. */
  readonly name?: string;
}

/**
 * Changes one clause of a statement or the header, and nothing else (R-BLD-24, R-BLD-25). `lostComments` has the
 * comments that go with the old clause, by their index in the old text, when there are any.
 * Null when there is no such part or clause, for a broken part, and for a root or a group.
 */
export function changeClause(
  sourceText: string,
  fileName: string,
  part: number,
  change: ClauseChange,
): (Changed & { readonly lostComments?: readonly number[] }) | null {
  const { parts, comments } = partsOf(sourceText, fileName);
  const statement = parts?.[part];
  if (!parts || !statement?.clauses || statement.kind === 'root' || statement.kind === 'group') return null;
  const clauses = placed(sourceText, statement.clauses);
  const old = change.change === 'add' ? null : clauses[change.at];
  if (old === undefined) return null;

  const trimmed = change.change === 'remove' ? '' : withoutSpaceAround(change.text);
  if (change.change !== 'remove' && hasNoWord(trimmed, fileName)) return refuse('empty');
  const lineBreak = /\r?\n/.exec(`${sourceText}${trimmed}\n`)![0];
  const typed = trimmed.replace(/\r?\n/g, lineBreak);

  const placeOf = placesIn(sourceText);
  const range = { from: placeOf(statement.span.start), to: placeOf(statement.span.end) };
  const commentRanges = comments.map(({ span }) => ({ from: placeOf(span.start), to: placeOf(span.end) }));

  let attempt: Attempt;
  if (change.change === 'add') {
    const places = placesForNew(sourceText, range, clauses, commentRanges, typed, lineBreak);
    // With no place that fits, the one behind the last clause says what is wrong.
    attempt = places.find((each) => fitsAlone(sourceText, fileName, range, each)) ?? places[0]!;
  } else {
    const others = clauses.filter((_, i) => i !== change.at).map(({ words }) => words);
    attempt =
      change.change === 'remove'
        ? { edit: { ...withItsLine(sourceText, old!), text: '' }, others, at: null }
        : { edit: { from: old!.from, to: old!.to, text: typed }, others, at: change.at, name: old!.clause };
  }

  const result = applyEdits(sourceText, fileName, [attempt.edit], parts.map((_, i) => (i === part ? null : i)));
  if ('refused' in result) {
    const { refused } = result;
    // Nothing else is named, so it is this part that cannot be read or has become more than one.
    const isThisPart = refused.reason === 'cannot be read' || refused.parts.length + refused.comments.length + refused.diagnostics.length === 0;
    return isThisPart ? { refused: { ...refused, parts: [part] } } : result;
  }
  const now = partsOf(result.text, fileName).parts![part]!;
  if (now.clauses === null) return { refused: { ...refuse('cannot be read', now.diagnostics).refused, parts: [part] } };
  if (!isAsAsked(result.text, fileName, now.clauses, attempt)) return { refused: { ...refuse('reaches others').refused, parts: [part] } };

  const lostComments = old === null ? [] : lostWith(old, sourceText, commentRanges, typed, fileName);
  return lostComments.length === 0 ? result : { ...result, lostComments };
}

function placed(text: string, clauses: readonly PlanClause[]): Placed[] {
  const placeOf = placesIn(text);
  return clauses.map(({ clause, span }) => {
    const [from, to] = [placeOf(span.start), placeOf(span.end)];
    return { clause, from, to, words: text.slice(from, to) };
  });
}

function isAsAsked(text: string, fileName: string, clauses: readonly PlanClause[], { edit, others, at, name }: Attempt): boolean {
  const now = placed(text, clauses);
  if (at !== null) {
    const [fresh] = now.splice(at, 1);
    if (fresh === undefined || (name !== undefined && fresh.clause !== name)) return false;
    // Typed words before the clause would belong to the opening, as in `and "T" cites "K"` behind a condition.
    if (!hasNoWord(text.slice(edit.from, fresh.from), fileName)) return false;
  }
  return now.length === others.length && now.every(({ words }, i) => words === others[i]);
}

/** Whether the part can be read with the new clause there. Only its own text is read, because many places are tried. */
function fitsAlone(sourceText: string, fileName: string, { from, to }: TextRange, attempt: Attempt): boolean {
  const edit = { ...attempt.edit, from: attempt.edit.from - from, to: attempt.edit.to - from };
  const text = withEdits(sourceText.slice(from, Math.max(to, attempt.edit.to)), [edit]);
  const clauses = partsOf(text, fileName).parts?.[0]?.clauses;
  return !!clauses && isAsAsked(text, fileName, clauses, { ...attempt, edit });
}

/** Where a new clause can go: behind each clause from the last to the first, and then before the first. */
function placesForNew(text: string, part: TextRange, clauses: readonly Placed[], comments: readonly TextRange[], typed: string, lineBreak: string): Attempt[] {
  const others = clauses.map(({ words }) => words);
  const insert = (place: number, put: string, at: number): Attempt => ({ edit: { from: place, to: place, text: put }, others, at });
  const [first] = clauses;
  if (first === undefined) return [insert(endOfLine(text, part.to, comments), `${lineBreak}${lineOf(text, part.from).indent}  ${typed}`, 0)];

  // Between two clauses of the same names the same can stand, so one such place is enough. A header can have
  // thousands of includes.
  const tried = new Set<string>();
  const behind = clauses.flatMap((clause, i) => {
    const { indent, begins } = lineOf(text, clause.from);
    return begins ? insert(endOfLine(text, clause.to, comments), `${lineBreak}${indent}${typed}`, i + 1) : insert(clause.to, ` ${typed}`, i + 1);
  }).filter((_, i) => {
    const names = `${clauses[i]!.clause}, ${clauses[i + 1]?.clause}`;
    return !tried.has(names) && tried.add(names);
  });
  const { indent, begins } = lineOf(text, first.from);
  return [...behind.reverse(), insert(first.from, `${typed}${begins ? `${lineBreak}${indent}` : ' '}`, 0)];
}

/** The indentation of the line that a place is on, and whether nothing else stands before the place. */
function lineOf(text: string, place: number): { readonly start: number; readonly indent: string; readonly begins: boolean } {
  const start = text.lastIndexOf('\n', place - 1) + 1;
  const [, mark, indent] = /^(\uFEFF?)([ \t]*)/.exec(text.slice(start, place))!;
  return { start, indent: indent!, begins: start + mark!.length + indent!.length === place };
}

/** The end of the line, when only comments stand before it. Otherwise the same place. */
function endOfLine(text: string, place: number, comments: readonly TextRange[]): number {
  let end = place;
  const skipSpace = (): void => {
    while (text[end] === ' ' || text[end] === '\t') end += 1;
  };
  skipSpace();
  for (const { from, to } of comments) {
    if (from < end) continue;
    if (from > end) break;
    end = to;
    skipSpace();
  }
  return end === text.length || /^\r?\n/.test(text.slice(end, end + 2)) ? end : place;
}

/** The clause, with the whole of its lines when nothing else stands on them. */
function withItsLine(text: string, { from, to }: TextRange): TextRange {
  const { start, begins } = lineOf(text, from);
  const rest = /[ \t]*(\r?\n|$)/y;
  rest.lastIndex = to;
  return begins && rest.test(text) ? { from: start, to: rest.lastIndex } : { from, to };
}

/** The comments inside the old clause that the typed text does not have, counted one by one. */
function lostWith(old: TextRange, sourceText: string, comments: readonly TextRange[], typed: string, fileName: string): number[] {
  const words = (comment: string): string => comment.replace(/\r\n/g, '\n').trimEnd();
  const cut = cutProgram(typed, fileName);
  const kept = 'refused' in cut ? [] : cut.comments.map(({ text }) => words(text!));
  return comments.flatMap(({ from, to }, i) => {
    if (from < old.from || from >= old.to) return [];
    const at = kept.indexOf(words(sourceText.slice(from, to)));
    if (at < 0) return [i];
    kept.splice(at, 1);
    return [];
  });
}
