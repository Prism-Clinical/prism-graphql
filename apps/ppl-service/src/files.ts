/** A file as the author gave it. `text` is never changed: its SHA-256 must be that of the author's own file. */
export interface SubmittedFile {
  readonly name: string;
  readonly text: string;
}

export type FileRole = 'plan' | 'part' | 'case' | 'document';

/** What a file is, from its first word and never from its name (SUBMIT R-SUB-1). Blanks and comments come before it. */
export function roleOf(text: string): FileRole {
  const start = text.replace(/^(?:\s|\/\/[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)+/, '');
  if (/^ppl\s+\d+/.test(start)) return /^ppl\s+\d+(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)+part\s*"/.test(start) ? 'part' : 'plan';
  return /^case\s*"/.test(start) ? 'case' : 'document';
}
