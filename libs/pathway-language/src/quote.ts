/**
 * How a message writes a value it was given (card P5.1).
 *
 * Text stands in quotes, with the escapes of R-LANG-13. A character that a reader cannot see, or that changes the
 * direction of the text around it, is written as its escape, so a message always shows what is there. Any other value is
 * written in the manner of a literal: a list in `[ ]`, an object in `{ }`. A value that holds itself is not followed.
 */
import { isInvisible } from './text/source';

const NAMED: { readonly [character: string]: string } = { '\n': '\\n', '\r': '\\r', '\t': '\\t', '\f': '\\f' };

export function quote(value: unknown, mark: '"' | "'" = '"'): string {
  return typeof value === 'string' ? text(value, mark) : written(value, mark, []);
}

function text(value: string, mark: string): string {
  let out = '';
  // By whole characters, so that only half of a pair is a surrogate here.
  for (const character of value) {
    if (character === '\\' || character === mark) out += `\\${character}`;
    else if (Object.hasOwn(NAMED, character)) out += NAMED[character];
    else if (isInvisible(character) || /^[\ud800-\udfff]$/.test(character)) {
      for (let i = 0; i < character.length; i += 1) out += `\\u${character.charCodeAt(i).toString(16).padStart(4, '0')}`;
    } else out += character;
  }
  return `${mark}${out}${mark}`;
}

function written(value: unknown, mark: '"' | "'", within: readonly object[]): string {
  if (typeof value === 'string') return text(value, mark);
  if (typeof value === 'function') return 'a function';
  if (value === null || typeof value !== 'object') return String(value);
  if (within.includes(value)) return 'itself';
  const inner = (item: unknown) => written(item, mark, [...within, value]);
  if (Array.isArray(value)) return `[${Array.from(value, inner).join(',')}]`;
  const members = Object.entries(value).filter(([, item]) => item !== undefined);
  return `{${members.map(([name, item]) => `${text(name, mark)}:${inner(item)}`).join(',')}}`;
}
