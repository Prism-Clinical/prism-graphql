/**
 * The statements of the assessment loop in a case file (card P3.16, R-CASE-5): `request`, `answer`, `actor` and
 * `registry`, each a word and a Tuple, as every other statement of a case is.
 *
 * They state plain data and nothing else: the trusted request, the submitted answer, the actor and one entry of
 * the snapshot registry, with the member names the assessment functions take. Nothing is checked against a shape
 * here, because `src/assessment.ts` and `src/assessment-snapshot.ts` already check every member and say exactly
 * what is wrong. So a wrong member is refused in one place, with one message.
 *
 * Text is text, a Tuple is an object and a list in braces is a list. The three values that have no form of their
 * own in a case are written on purpose, as in a record (R-CASE-1): `malformed null`, `malformed boolean 'true'`
 * and `malformed number '5'`. A submitted answer may hold any of them.
 */
import { quote } from '../quote';
import { malformed } from '../record/build';
import type { JsonValue } from '../s1/types';
import type { PplCode } from '../text/diagnostic';
import type { Span } from '../text/span';
import type { CaseData, CaseFieldNode, CaseValueNode } from './tree';
import { writeText } from './write';

/** The words of the assessment statements. */
export const DATA_WORDS = ['request', 'answer', 'actor', 'registry'] as const;
export type DataWord = (typeof DATA_WORDS)[number];

type Report = (code: PplCode, span: Span, message: string) => void;

const NOT_DATA = "An assessment statement holds text, Tuples and lists, and malformed null, malformed boolean '…' or malformed number '…' where the data really holds one.";

function value(node: CaseValueNode, report: Report): { readonly data: JsonValue } | null {
  const refuse = (message: string): null => {
    report('TYPE_MISMATCH', node.span, message);
    return null;
  };
  switch (node.kind) {
    case 'wrong':
      return null;
    case 'text':
      return { data: node.value };
    case 'tuple': {
      const data = caseData(node.fields, report);
      return data === null ? null : { data };
    }
    case 'list': {
      const items = node.items.map((item) => value(item, report));
      return items.includes(null) ? null : { data: items.map((item) => item!.data) };
    }
    case 'malformed': {
      const { kind, text } = node.field as unknown as { kind: string; text: string };
      if (kind === 'null') return { data: null };
      if (kind === 'boolean') return { data: text === 'true' };
      if (kind === 'text') return refuse(`Text is a value an assessment statement may hold, so it is not malformed. Write ${writeText(text)}.`);
      if (kind === 'structure') return refuse('A structure is written as a Tuple or as a list in braces in an assessment statement, without malformed.');
      // The data of these statements is JSON, whose numbers are 64-bit. `text` is the number's normal form (R-REC-2),
      // so the number is held exactly when the 64-bit number has that same normal form. It is never rounded.
      const number = Number(text);
      const exact = Number.isFinite(number) && (malformed({ number: String(number) }) as unknown as { text: string }).text === text;
      return exact ? { data: number } : refuse(`The number ${text} cannot be held exactly in 64 bits, which is what the data of an assessment statement holds. It is not rounded.`);
    }
    case 'date':
    case 'quantity':
      return refuse(`A ${node.kind} is not a value of an assessment statement. ${NOT_DATA}`);
    case 'unrecognized':
      return refuse(`An assessment statement has no record model, so no member of it is unrecognized. Write the value itself. ${NOT_DATA}`);
  }
}

/** The plain data that the fields of a Tuple state, or null when a value is not data (reported). */
export function caseData(fields: readonly CaseFieldNode[], report: Report): CaseData | null {
  const read = fields.map((field) => value(field.value, report));
  // Own members only, whatever the name: `__proto__` is an ordinary member of the data.
  return read.includes(null) ? null : (Object.fromEntries(fields.map((field, i) => [field.name.value, read[i]!.data])) as CaseData);
}

/** Plain data as a value of an assessment statement. Throws on data the statements cannot state. */
export function writeData(data: JsonValue): string {
  if (typeof data === 'string') return writeText(data);
  if (data === null) return 'malformed null';
  if (typeof data === 'boolean') return `malformed boolean '${data}'`;
  if (typeof data === 'number') {
    if (!Number.isFinite(data)) throw new Error(`${data} is not a number a case file can state.`);
    return `malformed number '${String(data)}'`;
  }
  if (Array.isArray(data)) return data.length === 0 ? '{ }' : `{ ${data.map(writeData).join(', ')} }`;
  const members = Object.entries(data as CaseData).map(([name, member]) => {
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) throw new Error(`${quote(name)} is not a field name a case file can state: a field name is one word.`);
    return `${name}: ${writeData(member as JsonValue)}`;
  });
  return members.length === 0 ? 'Tuple { }' : `Tuple { ${members.join(', ')} }`;
}

/** One assessment statement, as a line of a case without its indentation. */
export const writeDataStatement = (word: DataWord, data: CaseData): string => `${word} ${writeData(data)}`;
