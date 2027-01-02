import type { Token } from 'antlr4ng';
import { applyEdits, hasNoWord, refuse, withoutSpaceAround } from './change';
import type { Changed } from './change';
import { lineTextsOf, placesIn } from './line-text';
import { cutProgram, isTopLine, lex, startOf } from './parse';
import { partsOf } from './parts';
import type { PlanPart } from './parts';

/** What stands in the definitions section. By the first word, because a broken part has no kind. */
const DEFINITIONS: readonly (string | undefined)[] = ['codesystem', 'valueset', 'expansion', 'citation', 'period'] satisfies PlanPart['kind'][];
const FIRST_LINES: readonly (string | undefined)[] = ['ppl', 'library', 'part'];
const WRONG_SIDE = /^(An? \w+ belongs|\S+ does not belong) in the definitions section[.,]/;

/** Puts `typed` after the part `after`, or without it at the place for its kind. Null when there is no such part. */
export function addLine(sourceText: string, fileName: string, typed: string, after?: number): (Changed & { readonly part?: number }) | null {
  const lines = lineTextsOf(sourceText, fileName);
  const cut = cutProgram(sourceText, fileName);
  if (after !== undefined && lines?.[after] === undefined) return null;
  // With no edit, this gives the refusal of a text that cannot be read.
  if (lines === null || 'refused' in cut) return applyEdits(sourceText, fileName, [], []);
  if (hasNoWord(typed, fileName)) return refuse('empty');

  const lineBreak = (/\r?\n/.exec(sourceText) ?? /\r?\n/.exec(typed))?.[0] ?? '\n';
  const line = withoutSpaceAround(typed).replace(/\r?\n/g, lineBreak);
  const word = lex(line)[0]?.text;
  const defines = DEFINITIONS.includes(word);

  const placeOf = placesIn(sourceText);
  const placeOfWord = (token: Token): number => placeOf(startOf(token));
  const isDefinition = ({ from }: { readonly from: number }): boolean => DEFINITIONS.includes(/^\w*/.exec(sourceText.slice(from, from + 20))![0]);
  const closed = cut.sections.map(({ from, to }) => ({ from: placeOfWord(cut.all[from]!), to: placeOfWord(cut.all[to]!) }));
  const brace = [...cut.outside].find(({ text }) => text === '{');

  const commentEnds = new Map(cut.comments.map((token) => [placeOfWord(token), placeOfWord(token) + token.text!.length]));
  /** Behind the spaces and comments that stand beside a place. */
  const behindComments = (place: number): number => {
    let at = place;
    while (/[ \t]/.test(sourceText.charAt(at)) || commentEnds.has(at)) at = commentEnds.get(at) ?? at + 1;
    return at;
  };
  const behindPart = (index: number): number => {
    const { from, to, strays } = lines[index]!;
    const ends = [to, ...strays.map((stray) => stray.to)];
    const section = closed.find((each) => each.from < from && from < each.to);
    if (section === undefined) return behindComments(Math.max(...ends));
    // After the last definition, what is no definition leaves the section.
    const leaves = !defines && !lines.slice(index + 1).some((other) => other.from < section.to && isDefinition(other));
    return behindComments(Math.max(...(leaves ? [...ends, section.to + 1] : ends.filter((end) => end <= section.to))));
  };

  const start = sourceText.startsWith('\uFEFF') ? 1 : 0;
  const header = cut.pieces.findIndex((piece) => piece.length > 0 && piece[0] === cut.all[0]);
  const hasHeader = header === 0 || (header > 0 && isTopLine(cut.pieces[header]!));

  let at: number;
  let before = lineBreak + lineBreak;
  let text = line;
  if (FIRST_LINES.includes(word) || (!defines && lines.length === 0)) {
    at = start;
  } else if (!defines) {
    at = behindPart(after ?? lines.length - 1);
  } else if (brace === undefined && (after === undefined || (after === 0 && hasHeader))) {
    at = hasHeader ? behindPart(0) : start;
    text = `definitions {${lineBreak}  ${line}${lineBreak}}`;
  } else {
    const from = brace === undefined ? 0 : placeOfWord(brace);
    const to = closed.find((each) => each.from === from)?.to ?? sourceText.length;
    const last = lines.map((each) => each.from > from && each.from < to && isDefinition(each)).lastIndexOf(true);
    const previous = after ?? last;
    at = previous < 0 ? behindComments(from + 1) : behindPart(previous);
    const indent = previous < 0 ? '  ' : /^[ \t]*/.exec(sourceText.slice(sourceText.lastIndexOf('\n', lines[previous]!.from - 1) + 1))![0];
    before = lineBreak + indent;
  }
  if (at === start) before = '';

  const rest = sourceText.slice(at);
  const ownLine = rest === '' || /^\r?\n/.test(rest) ? '' : lineBreak;
  // A definition, in a section that is there, has no blank line behind it.
  const blankLine = (defines && text === line) || /^(\r?\n[ \t]*(\r?\n|$)|$)/.test(rest) ? '' : lineBreak;
  const edit = { from: at, to: at, text: before + text + ownLine + blankLine };

  const newText = sourceText.slice(0, at) + edit.text + rest;
  const newParts = partsOf(newText, fileName).parts ?? [];
  const newPlaceOf = placesIn(newText);
  const count = newParts.map(({ span }) => newPlaceOf(span.start)).filter((place) => place >= at && place < at + edit.text.length).length;
  const part = lines.filter(({ from }) => from < at).length;
  const indexes = lines.map((_, i) => i);
  // With no part of its own the text went to another one. One is asked for all the same, so that it is refused.
  const added = Array<null>(Math.max(count, 1)).fill(null);
  const changed = applyEdits(sourceText, fileName, [edit], [...indexes.slice(0, part), ...added, ...indexes.slice(part)]);
  if ('refused' in changed) return changed;
  if (count > 1) return refuse('more than one line');
  // The comparison passes here, because only the new part has this mistake.
  const wrongSide = newParts[part]!.diagnostics.find(({ message }) => WRONG_SIDE.test(message));
  return wrongSide === undefined ? { ...changed, part } : refuse('cannot be read', [wrongSide]);
}
