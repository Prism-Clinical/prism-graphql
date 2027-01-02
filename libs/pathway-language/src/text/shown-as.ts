import type { NotAvailableForm } from './not-available';
import type { StatementNode } from './tree';

/**
 * How the builder shows a part of the language (R-BLD-25, R-BLD-27). 'form': the first version of the builder has a
 * field for it. 'text': it works, and is shown as PPL text. 'notYet' names why it has no effect yet.
 */
export type ShownAs = 'form' | 'text' | { readonly notYet: NotAvailableForm };

export interface StatementShown {
  /** The statement itself, with its name and what stands before its first clause. */
  readonly opening: ShownAs;
  /** Only when the opening is 'form'. Every other statement is shown as a whole. */
  readonly clauses?: Readonly<Record<string, ShownAs>>;
}

/** What a root and a step may hold. */
const ROUTE = {
  step: 'form',
  group: 'form',
  'stop when': 'form',
  recommend: 'form',
  cites: 'form',
  rationale: 'text',
  choice: { notYet: 'one of' },
} as const;

/**
 * Says only how something is shown, and refuses nothing. A new kind of statement fails the type check here, and so
 * does a form that is taken out of NOT_AVAILABLE_FORMS. A new clause fails shown-as.test.ts.
 */
export const SHOWN_AS = {
  header: {
    opening: 'form',
    clauses: { version: 'form', rationale: 'form', nonclinical: 'text', parts: { notYet: 'parts' }, include: { notYet: 'include' } },
  },
  codesystem: { opening: 'form', clauses: { cites: 'form', rationale: 'text', version: { notYet: 'codesystem version' } } },
  valueset: { opening: 'form', clauses: { cites: 'form', version: 'text', rationale: 'text' } },
  expansion: { opening: 'form', clauses: { covers: 'form', codes: 'form', cites: 'form', rationale: 'text' } },
  citation: { opening: 'form', clauses: { file: 'form', sha256: 'form', lines: 'form', 'quote line': 'form', rationale: 'text' } },
  evidence: {
    opening: 'form',
    clauses: {
      policy: 'form',
      records: 'form',
      sources: 'form',
      concept: 'form',
      corrections: 'form',
      admit: 'form',
      'established when': 'form',
      'refuted when': 'form',
      ask: 'form',
      // A part lists it inside `ask`.
      settles: 'form',
      use: 'form',
      cites: 'form',
      rationale: 'text',
      'current within': { notYet: 'current within' },
      'counts from': { notYet: 'counts from' },
      'not within': { notYet: 'not within' },
      during: { notYet: 'during' },
    },
  },
  applicability: { opening: 'form', clauses: { cites: 'form', rationale: 'text' } },
  define: { opening: 'form', clauses: { cites: 'form', rationale: 'text' } },
  undecided: { opening: 'form', clauses: { explains: 'form', cites: 'form', rationale: 'text' } },
  recommendation: {
    opening: 'form',
    clauses: {
      action: 'form',
      direction: 'form',
      strength: 'form',
      'indicated when': 'form',
      'indicated by routes': 'form',
      requires: 'form',
      'excluded when': 'form',
      safety: 'form',
      review: 'form',
      cites: 'form',
      overrides: 'text',
      rationale: 'text',
    },
  },
  root: { opening: 'form', clauses: ROUTE },
  step: { opening: 'form', clauses: ROUTE },
  // PPL refuses `recommend` and `stop when` in a group.
  group: { opening: 'form', clauses: { root: 'form', step: 'form', group: 'form', cites: 'form', rationale: 'text', choice: { notYet: 'one of' } } },
  'stop when': { opening: 'form', clauses: { cites: 'form', rationale: 'text' } },
  finding: { opening: 'text' },
  period: { opening: { notYet: 'period' } },
  covers: { opening: { notYet: 'covers' } },
  sequence: { opening: { notYet: 'sequence' } },
  reading: { opening: { notYet: 'reading' } },
  'reading at': { opening: { notYet: 'reading' } },
  event: { opening: { notYet: 'event' } },
  known: { opening: { notYet: 'known' } },
  'only one': { opening: { notYet: 'only one' } },
} as const satisfies Record<StatementNode['kind'] | 'header' | 'step' | 'stop when', StatementShown>;

/** The entry with this name. Never what every object has, such as `constructor`. */
const own = <T>(table: Readonly<Record<string, T>>, name: string): T | undefined => (Object.hasOwn(table, name) ? table[name] : undefined);

/**
 * Names as in `PlanPart.kind` and `PlanClause.clause`. Whatever is not in the table is 'text'. A statement that is
 * shown as a whole gives its own answer for every clause name, also for one that nobody knows.
 */
export function shownAs(statement: string, clause?: string): ShownAs {
  const shown = own<StatementShown>(SHOWN_AS, statement);
  if (shown === undefined) return 'text';
  if (clause === undefined || shown.clauses === undefined) return shown.opening;
  return own(shown.clauses, clause) ?? 'text';
}
