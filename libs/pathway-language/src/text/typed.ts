/**
 * What an author types or pastes, written as PPL (card B2.3, R-BLD-29).
 *
 * PPL refuses a character that a reader cannot see. In a text it becomes its escape, in a name it is taken out, and
 * an unusual space becomes a plain one. The words of a source document are never changed, only written with escapes.
 */
import { quote } from '../quote';
import { isInvisible } from './source';

const BYTE_ORDER_MARK = '\ufeff';
/** With the `u` flag only half of a character pair matches, never a whole one. */
const isHalf = (character: string): boolean => /^\p{Cs}$/u.test(character);

/** One kind of line break, one kind of space, and no half of a character pair. */
const plain = (value: string): string =>
  value
    .replace(/\r\n|[\n\r\u000b\u000c\u0085\u2028\u2029]/g, '\n')
    .replace(/\p{Zs}/gu, ' ')
    .replace(/\p{Cs}/gu, '\ufffd');
const plainName = (value: string): string => plain(value).replace(/[\n\t]/g, ' ').replace(/./gu, (character) => (isInvisible(character) ? '' : character));

/** Text in single quotes, such as a label or a rationale. */
export function writeText(value: string): string {
  return quote(plain(value), "'");
}

/** A name in double quotes. */
export function writeName(value: string): string {
  return quote(plainName(value).trim());
}

/** The words of a source document in single quotes. They read back exactly as given. */
export function writeQuote(value: string): string {
  return quote(value, "'");
}

const withoutMarks = (written: string): string => written.slice(1, -1);

/**
 * The words before the text of a quote, at the end of the code before it. `quote` must not be the end of a longer word.
 * `line` and its number may still be missing: PPL says so, but nothing would say that the words of the quote changed.
 */
const BEFORE_QUOTE = /quote(?=(?:\s+line(?:\s+\d+(?:\.\d+)?)?)?\s*$)(?<![A-Za-z_]\w*quote)/;
const COMMENT_MARKS = ['//', '/*', '*/'];

/** PPL text without the characters that the source checks refuse. It reads names, texts and comments as `scanSource` does. */
export function withoutHidden(pplText: string): string {
  let out = pplText.startsWith(BYTE_ORDER_MARK) ? BYTE_ORDER_MARK : '';
  // '' is code; otherwise the opening mark of the comment, text or name being read.
  let inside = '';
  /** How a hidden character is written in the text or name being read. */
  let write = plainName;
  let escaped = false;
  /** The code since the last text or name, with a space for each comment. */
  let code = '';
  /** The last character written outside texts and names, and whether one was taken out after it. */
  let last = '';
  let taken = false;

  for (let i = out.length; i < pplText.length; ) {
    const character = String.fromCodePoint(pplText.codePointAt(i)!);
    const two = pplText.slice(i, i + 2);

    if (character === '\n' || two === '\r\n') {
      const lineEnd = character === '\n' ? character : two;
      // As in `scanSource`, all but a block comment ends with its line.
      if (inside !== '/*') inside = '';
      escaped = false;
      taken = false;
      last = '\n';
      code += lineEnd;
      out += lineEnd;
      i += lineEnd.length;
      continue;
    }

    i += character.length;
    const refused = isInvisible(character) || isHalf(character);

    if (inside === "'" || inside === '"' || inside === '`') {
      if (refused) {
        // A second backslash, so that the one before does not escape what comes to stand after it.
        out += (escaped ? '\\' : '') + write(character);
        escaped = false;
        continue;
      }
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === inside) {
        inside = '';
        last = character;
      }
      out += character;
      continue;
    }

    let shown = character;
    if (refused && character !== '\t') {
      shown = plain(character);
      if (shown === '\n' && inside === '//') shown = ' ';
      if (shown !== '\n' && isInvisible(shown)) {
        taken = true;
        continue;
      }
    }
    // What was taken out kept two characters apart that would begin or end a comment.
    if (taken && COMMENT_MARKS.includes(last + shown)) out += ' ';
    taken = false;

    if ((inside === '' && (two === '//' || two === '/*')) || (inside === '/*' && two === '*/')) {
      inside = inside === '' ? two : '';
      shown = two;
      i += 1;
      code += ' ';
    } else if (inside === '') {
      if (character === "'" || character === '"' || character === '`') {
        inside = character;
        if (character !== "'") write = plainName;
        else if (BEFORE_QUOTE.test(code)) write = (hidden) => withoutMarks(writeQuote(hidden));
        else write = (hidden) => withoutMarks(writeText(hidden));
        code = '';
      } else code += shown;
    }
    out += shown;
    last = shown.at(-1)!;
  }
  return out;
}
