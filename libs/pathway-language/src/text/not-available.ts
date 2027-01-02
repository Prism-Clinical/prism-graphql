/**
 * The one list of forms that the parser reads and the compiler refuses with `NOT_AVAILABLE_YET`, at the form, until
 * the slice that gives each its effect (IMPROVE section 10). A form is never accepted and ignored. The slice that
 * makes a form work removes it from this list; the refusal tests are made from the list, so they then stop
 * compiling until their sample is removed too.
 *
 * Each value is how a message names the form.
 */
export const NOT_AVAILABLE_FORMS = {
  // Conditions (P2.4).
  limit: 'A limit on a reading or an event',
  // Evidence (P2.5).
  settles: "'settles'",
  use: "'use'",
  'current within': "'current within'",
  'counts from': "'counts from'",
  'not within': "'not within'",
  // An answer would be a record of the run's episode, and would count in every later one too (R-EUSE-2).
  'ask with episode any': "An 'ask' beside 'admit episode any'",
  'admit episode earlier': "'admit episode earlier'",
  // Evidence, a reading or an event (P6.7n). P6.7p gives it its effect.
  during: "'during'",
  // Declarations (P2.6).
  // P6.7n. P6.7o gives it its effect.
  period: "A 'period'",
  'codesystem version': 'A version on a code system',
  'direction against': "'direction against'",
  'quoted strength': 'A strength written in quotes',
  'clinician with patient': "'review clinician with patient'",
  'safety none': "'safety none'",
  // P6.35 reads it.
  medication: "'action medication'",
  reading: "A 'reading'",
  event: "An 'event'",
  known: "A 'known' rule",
  'only one': "An 'only one' rule",
  covers: "A 'covers' statement",
  sequence: "A 'sequence'",
  'one of': "A choice of 'one of'",
  // A plan in several files (P6.26). P6.27 gives the first two their effect, and P6.28 the other two.
  parts: "'parts'",
  part: 'A part of a plan in several files',
  include: "'include'",
  'shared name': 'A name from a shared file',
  // Until P2.7a.
} as const;

export type NotAvailableForm = keyof typeof NOT_AVAILABLE_FORMS;

/** The message of a refusal. `shown` replaces the form's usual name, as in `'use latest'`. */
export const notAvailableYet = (form: NotAvailableForm, shown: string = NOT_AVAILABLE_FORMS[form]): string =>
  `${shown} is read, but it has no effect yet, so a program that uses it does not compile.`;
