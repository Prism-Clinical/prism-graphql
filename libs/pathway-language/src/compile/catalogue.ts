/**
 * EXPERIMENTAL, NONCLINICAL. The pinned catalogue of this subset (demo-model@0.1, contract §1.2;
 * CANONICALIZATION.md §2): the one record type, policy, safety statement and their enums. Shared by the
 * JSON compiler and the text compiler, so that the two cannot drift apart.
 */
export const RECORD_TYPE = 'demo-model/DemoAssessment@0.1';
export const POLICY = 'explicit-assertion-v0';
export const ENUMS: ReadonlyMap<string, readonly string[]> = new Map([
  ['AssertionValue', ['Affirmed', 'Denied', 'Indeterminate']],
  ['AssertionKind', ['ClinicianDocumented', 'PatientReport']],
]);
/** Declared DemoAssessment fields; the enum-typed ones map to their enum. */
export const MODEL_FIELDS: ReadonlyMap<string, string | null> = new Map([
  ['key', null], ['revision', null], ['recordType', null], ['subject', null], ['supersedes', null],
  ['episode', null], ['encounter', null], ['concept', null], ['author', null], ['provenance', null],
  ['assertion', 'AssertionValue'], ['assertionKind', 'AssertionKind'],
]);
/** Every record type and its fields. A field that holds a length has the type `Quantity`; none does yet. */
export const RECORD_TYPES: ReadonlyMap<string, ReadonlyMap<string, string | null>> = new Map([[RECORD_TYPE, MODEL_FIELDS]]);
/** R1 §2 / D-R1-3: the only declarable safety policy, a nonclinical statement that no checks are declared. */
export const NO_SAFETY_CHECKS = 'nonclinical-no-safety-checks@0';
