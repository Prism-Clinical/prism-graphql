import { RESPONSE_SOURCE, type AssessmentEvidenceRecord } from '../assessment-record';
import { ENUMS, NO_SAFETY_CHECKS, RECORD_TYPE } from '../compile/catalogue';
import { SETTLED_CAUSES, type ExplicitAssertionSettings } from '../compile/types';
import { pinnedModel, RECORD_MODELS } from '../record/models';
import { DEMO_AUTHORITY_RULE } from '../s1/types';
import { ANSWERS, POLICY_ID, POLICY_VERSION } from './lower-evidence';

/** One choice that a setting of a fact or a recommendation has (card B1.5). */
export interface SettingChoice {
  readonly statement: 'evidence' | 'recommendation';
  /** The clause that it belongs to, by its name in `CLAUSES`. `settles` is inside `ask`. */
  readonly clause: string;
  /**
   * The choice as PPL writes it: one item of a clause that holds a list (`admit`, `sources`, `settles`), and the
   * whole clause for every other. For `ask` and `action`, the author's own words are left out.
   */
  readonly text: string;
  /** False: the language has the words, and a plan that uses them does not compile yet. */
  readonly available: boolean;
  /**
   * The `text` of another choice that the same evidence must have as well. For a kind it must be among the kinds:
   * several stand in one `kind`, as in `kind 'A', 'B'`, and `kind none` stands alone.
   */
  readonly onlyWith?: string;
}

type Rest = Partial<Pick<SettingChoice, 'available' | 'onlyWith'>>;
const evidence = (clause: string, text: string, rest: Rest = {}): SettingChoice => ({ statement: 'evidence', clause, text, available: true, ...rest });
const recommendation = (clause: string, text: string, rest: Rest = {}): SettingChoice => ({ statement: 'recommendation', clause, text, available: true, ...rest });

const words = (list: readonly string[]): string => list.map((word) => `'${word}'`).join(', ');
/** A clause with an ID and its version, from the pinned `id@version` of the engine. */
const versioned = (clause: string, pinned: string): string => {
  const [id, version] = pinned.split('@');
  return `${clause} '${id}' version '${version}'`;
};

// The compiler has no constant for these two, only the words themselves. Their types keep them to words it knows.
const SECOND_VERSION: ExplicitAssertionSettings['policyVersion'] = '1';
const ANSWER_KIND: AssessmentEvidenceRecord['assertionKind'] = 'ClinicianDocumented';

const SECOND_POLICY = versioned('policy', `${POLICY_ID}@${SECOND_VERSION}`);
const kind = (name: string): string => `kind '${name}'`;
const ASSERTIONS = ENUMS.get('AssertionValue')!;

/**
 * Every choice of each setting, and whether it works today. It offers choices and limits nothing: no check reads it.
 * It has no default and no advice. What an author words freely is not a choice: another source, a quoted strength,
 * conditions, an open question. Nor is a clause that does not work at all yet, such as `current within`.
 */
export const SETTING_CHOICES: readonly SettingChoice[] = [
  evidence('policy', versioned('policy', `${POLICY_ID}@${POLICY_VERSION}`)),
  evidence('policy', SECOND_POLICY),
  ...RECORD_MODELS.map(pinnedModel).map((type) => evidence('records', versioned('records', type), { available: type === RECORD_TYPE })),
  // The provider's answers.
  evidence('sources', `'${RESPONSE_SOURCE}'`),
  evidence('corrections', versioned('corrections', DEMO_AUTHORITY_RULE)),
  evidence('admit', 'episode same'),
  evidence('admit', 'episode any', { available: false, onlyWith: 'encounter any' }),
  evidence('admit', 'episode earlier', { available: false, onlyWith: 'encounter any' }),
  evidence('admit', 'encounter same'),
  evidence('admit', 'encounter any'),
  evidence('admit', 'kind none'),
  ...ENUMS.get('AssertionKind')!.map((name) => evidence('admit', kind(name))),
  ...['established when', 'refuted when'].flatMap((clause) => ASSERTIONS.map((value) => evidence(clause, `${clause} assertion = '${value}'`))),
  evidence('ask', `ask clinician answers ${words(ANSWERS)}`, { onlyWith: kind(ANSWER_KIND) }),
  ...SETTLED_CAUSES.map((cause) => evidence('settles', cause, { onlyWith: SECOND_POLICY })),
  evidence('use', 'use agreed', { onlyWith: SECOND_POLICY }),
  evidence('use', 'use latest', { available: false }),
  evidence('use', 'use first', { available: false }),
  recommendation('action', 'action education'),
  recommendation('action', 'action medication', { available: false }),
  recommendation('direction', 'direction for'),
  recommendation('direction', 'direction against', { available: false }),
  recommendation('strength', 'strength none'),
  recommendation('safety', versioned('safety', NO_SAFETY_CHECKS)),
  recommendation('safety', 'safety none', { available: false }),
  recommendation('review', 'review clinician'),
  recommendation('review', 'review clinician with patient', { available: false }),
];

/**
 * The common code systems. `address` is exactly what records carry: no `https`, and no `/` at the end. They are the
 * addresses of release 4 of the interchange standard, read 2027-01-02 (card B1.5 links to its pages). A plan may
 * use any other address.
 */
export const CODE_SYSTEMS: readonly { readonly name: string; readonly address: string }[] = [
  { name: 'SNOMED CT', address: 'http://snomed.info/sct' },
  { name: 'LOINC', address: 'http://loinc.org' },
  { name: 'ICD-10-CM', address: 'http://hl7.org/fhir/sid/icd-10-cm' },
  { name: 'RxNorm', address: 'http://www.nlm.nih.gov/research/umls/rxnorm' },
  { name: 'NDC', address: 'http://hl7.org/fhir/sid/ndc' },
  { name: 'CVX', address: 'http://hl7.org/fhir/sid/cvx' },
  { name: 'CPT', address: 'http://www.ama-assn.org/go/cpt' },
];
