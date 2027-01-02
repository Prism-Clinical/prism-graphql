/**
 * EXPERIMENTAL, NONCLINICAL. Card P6.6a: the one list of reasons a record is set aside, and the one text each is
 * printed as (SPEC R-FIX-3, VOCAB R-READ-5). The engine, the accounting (`src/account.ts`) and the printed output
 * share this list and hold no texts of their own.
 *
 * The first eighteen are the reasons of R-FIX-3 and R-READ-5, with the two of a record's own status (EPIC
 * R-EPIC-24). Several have no giver yet: each belongs to a step of `steps.ts` that passes every record through
 * until its card fills it. The last four are not in R-FIX-3's list, and the engine cannot account for every record
 * without them.
 */
export const SET_ASIDE_REASONS = {
  wrongEpisode: 'wrong episode',
  wrongEncounter: 'wrong encounter',
  kindNotAdmitted: 'kind not admitted',
  sourceNotDeclared: 'source not declared',
  codeNotInValueSet: 'code not in the value set',
  amended: 'amended',
  retracted: 'retracted',
  unauthorizedAmendment: 'unauthorized amendment',
  indeterminate: 'indeterminate',
  settledByAnswer: 'settled by an answer',
  notTheLatest: 'not the latest',
  notTheFirst: 'not the first',
  tooOld: 'too old',
  tooEarly: 'too early',
  beforeTheEvent: 'before the event',
  notFromBeforeThisEpisode: 'not from before this episode',
  enteredInError: 'entered in error',
  cancelled: 'cancelled',
  /** Another record type or another patient: the item never reads it. */
  otherTypeOrPatient: 'not a record of this type for this patient',
  /** A correction that is refused for a reason other than its author: it names another key, patient or record type. */
  invalidAmendment: 'invalid amendment',
  /** A record that could not be judged, where no reading of it could have changed the item's result. */
  couldNotChangeResult: 'could not change the result',
  /** A "no" about some codes of the item's list, beside a "yes" about others (card P6.116). It was judged, and decides nothing. */
  deniesPartOfList: 'says no about only part of the list',
} as const;
export type SetAsideReason = keyof typeof SET_ASIDE_REASONS;

/** The text a reason is printed as. */
export const reasonText = (reason: SetAsideReason): string => SET_ASIDE_REASONS[reason];

/**
 * The reasons that only a selection step may give, with the step that gives each. The stages S4 to S6 may not
 * name one (the search in `src/__tests__/select/reasons.test.ts`).
 */
export const STEP_REASONS = {
  enteredInError: 'status',
  cancelled: 'status',
  tooOld: 'currentWithin',
  beforeTheEvent: 'countsFrom',
  tooEarly: 'notWithin',
  notTheLatest: 'use',
  notTheFirst: 'use',
  settledByAnswer: 'answer',
} as const satisfies { readonly [reason in SetAsideReason]?: string };
export type StepReason = keyof typeof STEP_REASONS;
export type StepName = (typeof STEP_REASONS)[StepReason];

/**
 * Why a withdrawal did nothing, was refused, left its record in doubt or was not read: the first stage's word for
 * it (and the two of the accounting), with the plain words that are printed. The result keeps the stage's word.
 */
export const WITHDRAWAL_REASONS = {
  TargetSuperseded: 'its record was already replaced by a correction',
  TargetRejected: 'its record is a correction that was refused',
  TargetOutOfEnvelope: 'its record is of another type or for another patient',
  TargetKeyOutsideEnvelope: 'no record of this item has the id it names',
  Unauthorized: 'its author may not withdraw this record',
  CrossKeyRetraction: 'it names a record under another id than its own',
  RetractionTargetAbsent: 'the version it names was not sent',
  RetractionAuthorityMissing: 'it does not say who withdrew the record',
  RetractionAuthorityMalformed: 'who withdrew the record cannot be read',
  RetractionConflict: 'it was sent more than once with different contents',
  'Unattributable:Missing': 'it names no record',
  'Unattributable:Invalid': 'the record it names cannot be read',
  NoRecordOfThisItem: 'no record of this item has the id it names',
  SourceNotDeclared: 'source not declared',
} as const;
export type WithdrawalReason = keyof typeof WITHDRAWAL_REASONS;

/** The text a withdrawal's reason is printed as. */
export const withdrawalReasonText = (reason: WithdrawalReason): string => WITHDRAWAL_REASONS[reason];
