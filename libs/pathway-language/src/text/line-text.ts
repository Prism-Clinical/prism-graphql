import type { Token } from 'antlr4ng';
import { before, cutProgram, endOf, startOf } from './parse';
import { partsOf } from './parts';
import type { Position } from './span';

/** Places in the source text, as its `slice` takes them. */
export interface TextRange { readonly from: number; readonly to: number }
export interface LineText extends TextRange {
  /** What belongs to the part and stands after its text, in written order. */
  readonly strays: readonly TextRange[];
}

/**
 * The piece of the text that the author edits as the text of each part (R-BLD-41, R-BLD-48).
 * One for each part of `partsOf(sourceText, …)`. Null when that gives no parts.
 *
 * A text ends before a word of the definitions section, such as its closing brace, and before a comment behind the
 * part's last word. What the part has after that is a stray, so that taking it out leaves the brace and the comment.
 */
export function lineTextsOf(sourceText: string, fileName: string): readonly LineText[] | null {
  const { parts } = partsOf(sourceText, fileName);
  const cut = cutProgram(sourceText, fileName);
  if (parts === null || 'refused' in cut) return null;
  const { all, comments, outside } = cut;
  const placeOf = placesIn(sourceText);
  // `endOf` is a place on the line that the word begins on. After a mistake a name can run on over several lines.
  const endPlace = (word: Token): number => {
    const from = placeOf(startOf(word));
    return sourceText.startsWith(word.text!, from) ? from + word.text!.length : placeOf(endOf(word));
  };
  const readable = new Set([...all, ...comments].map((token) => placeOf(startOf(token))));
  // To the next word or comment, because the library can count `@20`, and all of `!"T" or x`, as one mistake and give
  // only the place of its first character.
  const unreadableFrom = (from: number): TextRange => {
    let to = from;
    while (to < sourceText.length && !readable.has(to)) to += 1;
    while (to > from && /[ \t\r\n]/.test(sourceText[to - 1]!)) to -= 1;
    return { from, to };
  };

  let next = 0;
  return parts.map(({ span, diagnostics }) => {
    while (before(startOf(all[next]!), span.start)) next += 1;
    const first = next;
    while (next < all.length && before(startOf(all[next]!), span.end)) next += 1;
    const words = all.slice(first, next);
    const section = words.findIndex((word) => outside.has(word));
    const behind = section < 0 ? [] : words.slice(section).filter((word) => !outside.has(word));

    const text: TextRange = { from: placeOf(span.start), to: endPlace(words.at(section < 0 ? -1 : section - 1)!) };
    // A mistake at a word gives an empty range: the word is in `behind`, or it is not this part's to take out.
    const characters = diagnostics
      .map((mistake) => unreadableFrom(placeOf(mistake.span.start)))
      .filter(({ from, to }) => from >= text.to && to > from);

    const ranges = [text];
    for (const range of [...behind.map((word) => ({ from: placeOf(startOf(word)), to: endPlace(word) })), ...characters].sort((a, b) => a.from - b.from)) {
      const last = ranges.at(-1)!;
      if (sourceText.slice(last.to, range.from).trim() === '') ranges[ranges.length - 1] = { from: last.from, to: range.to };
      else ranges.push(range);
    }
    return { ...ranges[0]!, strays: ranges.slice(1) };
  });
}

/** Turns a line and column into a place in the text. The text is walked once, because a plan can be one long line. */
export function placesIn(sourceText: string): (position: Position) => number {
  let at = sourceText.startsWith('\uFEFF') ? 1 : 0;
  const lines: number[][] = [];
  // The line breaks are kept in the list, as every second item.
  sourceText.slice(at).split(/(\r?\n)/).forEach((piece, i) => {
    if (i % 2 === 1) {
      at += piece.length;
      return;
    }
    const places = [at];
    for (const character of piece) places.push((at += character.length));
    lines.push(places);
  });
  return ({ line, column }) => {
    const places = lines[line - 1]!;
    // A quote that is never closed was closed by the parser, after the end of its line.
    return places[Math.min(column, places.length) - 1]!;
  };
}
