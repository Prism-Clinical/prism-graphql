/** A file as the author gave it. `text` is never changed: its SHA-256 must be that of the author's own file. */
export interface SubmittedFile {
  readonly name: string;
  readonly text: string;
}

export type FileRole = 'plan' | 'part' | 'case' | 'document';

const MAX_FILES = 64;
const MAX_NAME = 200;
const MAX_LINES = 20_000;
/** Of the texts themselves, whatever they take in a request. */
export const MAX_BYTES = 2_097_152;
export const TOO_LARGE = 'These files are larger than 2 MB together.';

/** Why these files are too much for one request, or null. It is asked before a check starts (SUBMIT R-SUB-19). */
export function tooMuch(files: readonly SubmittedFile[]): string | null {
  if (files.length > MAX_FILES) return `There are ${files.length} files. At most ${MAX_FILES} can be submitted together.`;
  if (files.some((file) => file.name.length > MAX_NAME)) return `A file name is longer than ${MAX_NAME} characters.`;
  if (files.reduce((sum, { text }) => sum + Buffer.byteLength(text, 'utf8'), 0) > MAX_BYTES) return TOO_LARGE;
  let lines = 0;
  for (const { text } of files) for (let at = text.indexOf('\n'); at !== -1; at = text.indexOf('\n', at + 1)) lines += 1;
  if (lines > MAX_LINES) return `These files have ${lines.toLocaleString('en-US')} lines together. At most ${MAX_LINES.toLocaleString('en-US')} can be submitted.`;
  return null;
}

/** Whether `pattern`, which is sticky, matches at `at`; the place after it, or -1. */
function after(pattern: RegExp, text: string, at: number): number {
  pattern.lastIndex = at;
  return pattern.test(text) ? pattern.lastIndex : -1;
}

/** The place after blanks and comments. One pass, because a single pattern for this can take for ever. */
function afterBlanks(text: string, from: number): number {
  let at = from;
  for (;;) {
    at = after(/\s*/y, text, at);
    const line = text.startsWith('//', at);
    if (!line && !text.startsWith('/*', at)) return at;
    const end = line ? text.indexOf('\n', at) : text.indexOf('*/', at + 2);
    if (end === -1) return line ? text.length : at;
    at = end + (line ? 1 : 2);
  }
}

/** Whether a source document looks like test patients whose first line is wrong. It is still a document: only the author knows. */
export function looksLikeCase(name: string, text: string): boolean {
  return /\.pplcase$/i.test(name) || /^[ \t]*(?:case[ \t]*"|expect[ \t]+(?:evidence|define|finding|recommendation|marker)[ \t]*")/m.test(text);
}

/** What a file is, from its first word and never from its name (SUBMIT R-SUB-1). Blanks and comments come before it. */
export function roleOf(text: string): FileRole {
  const start = afterBlanks(text, 0);
  const version = after(/ppl\s+\d+/y, text, start);
  if (version === -1) return after(/case\s*"/y, text, start) === -1 ? 'document' : 'case';
  const next = afterBlanks(text, version);
  return next > version && after(/part\s*"/y, text, next) !== -1 ? 'part' : 'plan';
}
