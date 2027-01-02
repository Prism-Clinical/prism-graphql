/**
 * The record types (card P3.11b; EPIC section 6). One table: each type has a name and version, its own fields
 * with the type of each, the kinds of statement it allows, and the status words that set a record aside or
 * leave it in doubt. The fields that every record has are written once, in `COMMON_FIELDS`.
 *
 * The library holds no Epic code and does not know how Epic lays out a record. A service turns what Epic sends
 * into these fields. Nothing here gives a word, a code or a text a meaning: a care plan says what establishes a
 * fact (R-EPIC-17). The closed lists are the words of the interchange standard that Epic sends (its release 4), checked 2027-01-01.
 */

/** What a type's own field holds. */
export type OwnField =
  /** One word of a closed list. `enumName` is the name a compiled criterion has for the list, where it has one. */
  | { readonly is: 'choice'; readonly allowed: readonly string[]; readonly enumName?: string }
  /** A number with its unit, exactly as sent. */
  | { readonly is: 'quantity' }
  | { readonly is: 'text' }
  /** A list of codes, by the rules of `concept`: several codes, one unreadable code leaves the others readable. */
  | { readonly is: 'codes' }
  /** A full or a partial date. */
  | { readonly is: 'date' }
  /** A list, each place with codes and a text. Each place is present, absent or malformed by itself. */
  | { readonly is: 'reactions' }
  /** A list of words of a closed list, each place present, absent or malformed by itself. */
  | { readonly is: 'choices'; readonly allowed: readonly string[] };

/**
 * Words of one field that say something about the whole record. The status step of
 * `src/select` uses the `setAside` words. Card P6.7m will use the `inDoubt` words.
 */
export type StatusWords = { readonly field: string; readonly words: readonly string[] };

export type RecordModel = {
  readonly name: string;
  readonly version: string;
  readonly fields: { readonly [name: string]: OwnField };
  /** The kinds of statement a record of this type may be (`admit kind`, R-EPIC-19). */
  readonly kinds: readonly string[];
  /** A record with one of these words is set aside (R-EPIC-24). */
  readonly setAside: readonly StatusWords[];
  /** A record with one of these words leaves the fact in doubt (R-EPIC-24). */
  readonly inDoubt: readonly StatusWords[];
};

/** The fields every record has (card P3.1), as the compilers know them. A type's own fields come after. */
export const COMMON_FIELDS = ['key', 'revision', 'recordType', 'subject', 'supersedes', 'episode', 'encounter', 'concept', 'author', 'provenance', 'assertionKind'] as const;

const choice = (...allowed: string[]): OwnField => ({ is: 'choice', allowed });
const QUANTITY: OwnField = { is: 'quantity' };
const STATED = ['ClinicianDocumented', 'PatientReport'];

const OBSERVATION_STATUS = choice('registered', 'preliminary', 'final', 'amended', 'corrected', 'cancelled', 'entered-in-error', 'unknown');
const OBSERVATION_WORDS = {
  setAside: [{ field: 'status', words: ['entered-in-error', 'cancelled'] }],
  inDoubt: [{ field: 'status', words: ['registered', 'preliminary', 'unknown'] }],
};
const PROBLEM: Omit<RecordModel, 'name'> = {
  version: '0.1',
  fields: {
    clinicalStatus: choice('active', 'recurrence', 'relapse', 'inactive', 'remission', 'resolved'),
    verificationStatus: choice('unconfirmed', 'provisional', 'differential', 'confirmed', 'refuted', 'entered-in-error'),
    resolved: { is: 'date' },
  },
  kinds: STATED,
  setAside: [{ field: 'verificationStatus', words: ['entered-in-error'] }],
  inDoubt: [],
};

/** The demo type is the first row, with `assertion` as its own field. */
export const RECORD_MODELS: readonly RecordModel[] = [
  {
    name: 'demo-model/DemoAssessment',
    version: '0.1',
    fields: { assertion: { is: 'choice', allowed: ['Affirmed', 'Denied', 'Indeterminate'], enumName: 'AssertionValue' } },
    kinds: STATED,
    setAside: [],
    inDoubt: [],
  },
  {
    name: 'epic/Measurement',
    version: '0.1',
    fields: { value: QUANTITY, valueText: { is: 'text' }, valueCodes: { is: 'codes' }, status: OBSERVATION_STATUS },
    kinds: ['Measured'],
    ...OBSERVATION_WORDS,
  },
  { name: 'epic/BloodPressure', version: '0.1', fields: { systolic: QUANTITY, diastolic: QUANTITY, status: OBSERVATION_STATUS }, kinds: ['Measured'], ...OBSERVATION_WORDS },
  // Problems on the problem list and visit diagnoses are two types with the same fields (EUSE R-EUSE-7).
  { name: 'epic/ProblemListEntry', ...PROBLEM },
  { name: 'epic/VisitDiagnosis', ...PROBLEM },
  {
    name: 'epic/Allergy',
    version: '0.1',
    fields: {
      clinicalStatus: choice('active', 'inactive', 'resolved'),
      verificationStatus: choice('unconfirmed', 'confirmed', 'refuted', 'entered-in-error'),
      criticality: choice('low', 'high', 'unable-to-assess'),
      // Two lists of equal length: place n of both is one reaction (FLEX R-FLEX-8). Nothing says which is serious.
      reaction: { is: 'reactions' },
      severity: { is: 'choices', allowed: ['mild', 'moderate', 'severe'] },
    },
    kinds: STATED,
    setAside: [{ field: 'verificationStatus', words: ['entered-in-error'] }],
    inDoubt: [],
  },
  // Made-up types for tests and case files (card P6.36). None has words that leave a record in doubt, and only an
  // allergy entered in error is set aside (card P6.123).
  { name: 'demo-model/DemoMeasurement', version: '0.1', fields: { value: QUANTITY }, kinds: ['Measured', 'ClinicianDocumented'], setAside: [], inDoubt: [] },
  { name: 'demo-model/DemoDate', version: '0.1', fields: { target: { is: 'date' } }, kinds: STATED, setAside: [], inDoubt: [] },
  {
    name: 'demo-model/DemoAllergy',
    version: '0.1',
    fields: { clinicalStatus: choice('active', 'inactive', 'resolved'), verificationStatus: choice('unconfirmed', 'confirmed', 'refuted', 'entered-in-error') },
    kinds: STATED,
    setAside: [{ field: 'verificationStatus', words: ['entered-in-error'] }],
    inDoubt: [],
  },
];

/** A type as the engine names it: `name@version`. */
export const pinnedModel = (model: RecordModel): string => `${model.name}@${model.version}`;
export const DEMO_MODEL = RECORD_MODELS[0]!;
/** The row of a pinned type name, or undefined when the table has none. */
export const recordModel = (pinned: string): RecordModel | undefined => RECORD_MODELS.find((model) => pinnedModel(model) === pinned);
/** Every field name of a type: the common ones, then its own. */
export const modelFields = (model: RecordModel): readonly string[] => [...COMMON_FIELDS, ...Object.keys(model.fields)];
