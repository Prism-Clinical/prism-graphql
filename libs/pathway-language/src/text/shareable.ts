import { quote } from '../quote';
import type { PplCode, PplDiagnostic } from './diagnostic';
import type { Span } from './span';
import type { ProgramNode, StatementNode } from './tree';

/**
 * What a shared file may hold (P6.28; FILES R-FILE-13, R-GROW-3, R-GROW-4). This table is the only place that decides
 * it. It has a row for every kind of statement, so a new kind without a row does not compile. What may not be shared is
 * refused, never skipped: if it were skipped, sharing it later would bring it to life in plans that exist already.
 *
 * `null` may be shared. Otherwise the text says what to do instead.
 */
export const NOT_SHAREABLE: Readonly<Record<StatementNode['kind'], string | null>> = {
  codesystem: null,
  valueset: null,
  expansion: null,
  citation: null,
  evidence: null,
  define: null,
  reading: null,
  'reading at': null,
  event: null,
  known: null,
  period: null,
  applicability: 'It says who one plan is for, so write it in the plan.',
  undecided: 'Plans rely on a shared file, so it should be finished. Decide this here, or keep it in the plan until it is decided.',
  covers: 'Which lines of a source a plan must account for is for the plan to say, so write it there.',
  recommendation: 'Write it in the plan that gives it. The conditions that it reads can stay here.',
  finding: 'Write it in the plan that reports it. The conditions that it reads can stay here.',
  root: 'Write it in the plan. The conditions that it reads can stay here.',
  group: 'Write it in the plan. The conditions that its roots read can stay here.',
  sequence: 'Write it in the plan. The events that it names can stay here.',
  'only one': 'Write it in the plan. The evidence that it names can stay here.',
};

export const isShareable = (statement: StatementNode): boolean => NOT_SHAREABLE[statement.kind] === null;

/** What stands in the file and may not stand in a shared one: statements, `parts` and `include`. */
export function notShareable(tree: ProgramNode): PplDiagnostic[] {
  const found: PplDiagnostic[] = [];
  const add = (code: PplCode, span: Span, rule: string | null, message: string): void => void found.push({ code, severity: 'error', span, rule, message });
  for (const statement of tree.statements) {
    const instead = NOT_SHAREABLE[statement.kind];
    if (instead === null) continue;
    const name = 'name' in statement ? statement.name : null;
    add('NOT_SHAREABLE', name?.span ?? statement.span, name?.value ?? null, `A shared file cannot hold ${name === null ? `'${statement.kind}'` : `the ${statement.kind} "${name.value}"`}. ${instead}`);
  }
  if (tree.parts) add('NOT_SHAREABLE', tree.parts.span, null, "A shared file is one file, so it cannot have 'parts' yet.");
  for (const include of tree.includes ?? []) add('NOT_SHAREABLE', include.span, null, `A shared file cannot use another shared file yet, so it cannot include ${include.library.value}. The plan can include both.`);
  return found;
}

/**
 * The name of a shared definition outside the plan's text, such as `Prism.Obstetrics."At term"` (R-FILE-25): the
 * library's full name, never the short name a plan gives it. A value set's pinned ID is written the same way.
 */
export const fullName = (library: string, name: string): string => `${library}.${quote(name)}`;
