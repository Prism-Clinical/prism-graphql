/**
 * Writes a case as text (card P3.16). What it writes, `parseCases` reads back as an equal tree, and it passes
 * the source checks of a program (R-CASE-12).
 *
 * It writes only the forms the reader reads (cards P3.3 and P3.4): a bad value with `malformed` and its kind, an
 * unknown field as `unrecognized '…'`, an empty list of failures, retractions or rejected items as its `none`
 * statement, and a structure as its normal-form text. A character that a reader cannot see, a line break
 * included, is never written raw: it is written as an escape (R-LANG-13, R-LANG-15).
 *
 * Comments are not in the tree, so they are not written.
 */
import { CAUSES } from '../record/build';
import type { Field } from '../record/types';
import { isInvisible } from '../text/source';
import type { CaseExpectNode, CaseFieldNode, CaseNode, CaseStatementNode, CaseValueNode } from './tree';

const NAMED: { readonly [character: string]: string } = { '\n': '\\n', '\r': '\\r', '\t': '\\t', '\f': '\\f' };
const WORD = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Text in quotes, with the escapes of R-LANG-13. Throws on text no case file can hold. */
export function writeText(value: string, quote: "'" | '"' = "'"): string {
  let out = '';
  for (const character of value) {
    const unit = character.charCodeAt(0);
    if (character.length === 1 && unit >= 0xd800 && unit <= 0xdfff) throw new Error('The text holds half of a character pair, so it is not valid Unicode and cannot be written.');
    if (character === '\\' || character === quote) out += `\\${character}`;
    else if (Object.hasOwn(NAMED, character)) out += NAMED[character];
    else if (isInvisible(character)) {
      // A name may not hold a hidden character, even as an escape: two names could then look the same.
      if (quote === '"') throw new Error(`A name cannot hold the hidden character U+${character.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}.`);
      for (let i = 0; i < character.length; i += 1) out += `\\u${character.charCodeAt(i).toString(16).padStart(4, '0')}`;
    } else out += character;
  }
  return `${quote}${out}${quote}`;
}

function writeMalformed(field: Field<never>): string {
  const { kind, text } = field as unknown as { kind: string; text: string };
  return kind === 'null' ? 'malformed null' : `malformed ${kind} ${writeText(text)}`;
}

const writeFields = (fields: readonly CaseFieldNode[]): string => (fields.length === 0 ? 'Tuple { }' : `Tuple { ${fields.map((field) => `${field.name.value}: ${writeValue(field.value)}`).join(', ')} }`);

/** One value, as the case wrote it. */
export function writeValue(node: CaseValueNode): string {
  switch (node.kind) {
    case 'text':
      return writeText(node.value);
    case 'date':
      return `@${node.text}`;
    case 'quantity': {
      if (node.quantity === null) throw new Error('A quantity past the number ceiling cannot be written: the case that held it had an error.');
      const { value, places, unit } = node.quantity;
      // The places are part of what was measured (R-REC-3): 7.10 is written with both.
      const [whole, fraction = ''] = value.split('.');
      const number = places === 0 ? whole! : `${whole}.${fraction.padEnd(places, '0')}`;
      return unit === '' ? number : `${number} ${writeText(unit)}`;
    }
    case 'tuple':
      return writeFields(node.fields);
    case 'list':
      return node.items.length === 0 ? '{ }' : `{ ${node.items.map(writeValue).join(', ')} }`;
    case 'malformed':
      return writeMalformed(node.field);
    case 'unrecognized':
      return `unrecognized ${writeText(node.text)}`;
    case 'wrong':
      throw new Error('A value that was read with an error cannot be written.');
  }
}

function writeExpect(node: CaseExpectNode): string {
  const parts = ['expect', node.kind, writeText(node.name.value, '"')];
  if (node.value !== null) parts.push(node.value);
  if (node.causes !== null) parts.push('because', node.causes.join(', '));
  if (node.supportedBy !== null) parts.push('supported by', node.supportedBy.length === 0 ? 'none' : node.supportedBy.map((ref) => writeText(ref)).join(', '));
  return parts.join(' ');
}

/** A case as text. Throws on a case that was read with an error: what is missing from it cannot be written. */
export function writeCase(node: CaseNode): string {
  if (node.program === null || node.snapshot === null || node.context === null) throw new Error(`The case "${node.name.value}" was read with an error, so it cannot be written.`);
  const binding = (word: 'episode' | 'encounter'): string => {
    const bound = node.context![word] as { readonly known?: string; readonly unknown?: readonly string[] };
    if (bound.known !== undefined) return `${word} ${writeText(bound.known)}`;
    const causes = bound.unknown!;
    const wrong = causes.find((cause) => !CAUSES.includes(cause));
    if (wrong !== undefined) throw new Error(`'${wrong}' is not a cause a case can write.`);
    if (causes.length === 0) throw new Error(`An unknown ${word} states at least one cause.`);
    return `${word} unknown because ${causes.join(', ')}`;
  };
  // A record's one code is written without the outer braces, and two or more as a list in their own order (card P3.11a).
  const oneCode = (field: CaseFieldNode): CaseFieldNode =>
    field.name.value === 'concept' && field.value.kind === 'list' && field.value.items.length === 1 && field.value.items[0]!.kind === 'tuple' ? { ...field, value: field.value.items[0]! } : field;
  const statements = <T>(word: string, nodes: readonly CaseStatementNode<T>[]): string[] => nodes.map((statement) => `${word} ${writeFields(word === 'record' ? statement.fields.map(oneCode) : statement.fields)}`);
  const orNone = <T>(word: string, plural: string, nodes: readonly CaseStatementNode<T>[]): string[] => (nodes.length === 0 ? [`${plural} none`] : statements(word, nodes));
  const { library, version } = node.program;
  const lines = [
    `program ${WORD.test(library) ? library : writeText(library, '"')} version ${writeText(version)}`,
    [`subject ${writeText(node.context.subject)}`, binding('episode'), ...(node.started === null ? [] : [`started @${node.started}`]), binding('encounter')].join(' '),
    ...(node.zone === null ? [] : [`zone ${writeText(node.zone.value)}`]),
    ...(node.runDate === null ? [] : [`${node.runDate.word} @${node.runDate.text}`]),
    `snapshot ${writeText(node.snapshot.value)}`,
    ...statements('record', node.records),
    ...orNone('retraction', 'retractions', node.retractions),
    ...statements('coverage', node.coverage),
    ...orNone('failure', 'failures', node.failures),
    ...orNone('rejected', 'rejected', node.rejected),
    ...statements('request', node.requests),
    ...statements('answer', node.answers),
    ...statements('actor', node.actor === null ? [] : [node.actor]),
    ...statements('registry', node.registry),
    ...node.expects.map(writeExpect),
  ];
  return `case ${writeText(node.name.value, '"')}\n${lines.map((line) => `  ${line}\n`).join('')}`;
}
