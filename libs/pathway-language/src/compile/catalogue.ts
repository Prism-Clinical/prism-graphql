/**
 * EXPERIMENTAL, NONCLINICAL. The pinned catalogue of this subset (demo-model@0.1, contract §1.2;
 * CANONICALIZATION.md §2): the one record type, policy, safety statement and their enums. Shared by the
 * JSON compiler and the text compiler, so that the two cannot drift apart.
 *
 * The record type, its enums and its fields are read from the demo row of the table of record types
 * (`src/record/models.ts`, card P3.11b). Their values are what they were.
 */
import { COMMON_FIELDS, DEMO_MODEL, pinnedModel } from '../record/models';

export const RECORD_TYPE = pinnedModel(DEMO_MODEL);
export const POLICY = 'explicit-assertion-v0';
const ownEnums = Object.entries(DEMO_MODEL.fields).flatMap(([name, field]) => (field.is === 'choice' && field.enumName !== undefined ? [[name, field.enumName, field.allowed] as const] : []));
export const ENUMS: ReadonlyMap<string, readonly string[]> = new Map([...ownEnums.map(([, enumName, allowed]) => [enumName, allowed] as const), ['AssertionKind', DEMO_MODEL.kinds]]);
/** Declared DemoAssessment fields; the enum-typed ones map to their enum. */
export const MODEL_FIELDS: ReadonlyMap<string, string | null> = new Map<string, string | null>([
  ...COMMON_FIELDS.map((name) => [name, name === 'assertionKind' ? 'AssertionKind' : null] as const),
  ...ownEnums.map(([name, enumName]) => [name, enumName] as const),
]);
/** R1 §2 / D-R1-3: the only declarable safety policy, a nonclinical statement that no checks are declared. */
export const NO_SAFETY_CHECKS = 'nonclinical-no-safety-checks@0';
