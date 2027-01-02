/**
 * EXPERIMENTAL, NONCLINICAL. The queries of the evidence fixtures, each as a small care plan in text: one evidence
 * item `q.demo` and one condition `p.demo` that reads it.
 */
import type { FixtureQuery } from './model';

const CLAUSES = {
  admit: "admit episode same, encounter same, kind 'ClinicianDocumented', 'PatientReport'",
  established: "established when assertion = 'Affirmed'",
  refuted: "refuted when assertion = 'Denied'",
};
const query = (contractDigest: string, changes: Partial<typeof CLAUSES> = {}, { undecided = '', evidence = '', reads = 'q.demo' } = {}): FixtureQuery => {
  const { admit, established, refuted } = { ...CLAUSES, ...changes };
  const rule = `
  policy 'explicit-assertion' version '0'
  records 'demo-model/DemoAssessment' version '0.1'
  sources 's1', 's2'
  concept in "item-x"
  corrections 'demo-policy/same-source-amend' version '1'
  ${admit}
  ${established}
  ${refuted}`;
  return {
    contractDigest,
    text: `ppl 2
library "fixture" version '0'
definitions {
  codesystem "demo": 'demo-cs'
  valueset "item-x": 'demo-vs/item-x' version '1'
  expansion "item-x" covers "demo" codes { 'item-x' from "demo" }
}
${undecided}applicability "fixture.scope": true
evidence "q.demo"${evidence === '' ? rule : evidence}
define "p.demo": "${reads}".value
`,
  };
};

/** The query of most fixtures: this episode, this encounter, either kind. */
export const DEMO = query('d1');
/** Any encounter of this episode. */
export const EPISODE_ONLY = query('d-eo', { admit: "admit episode same, encounter any, kind 'ClinicianDocumented', 'PatientReport'" });
/** Only what a clinician documented. */
export const CLINICIAN_ONLY = query('d-ak1', { admit: "admit episode same, encounter same, kind 'ClinicianDocumented'" });
/** The whole rule is undecided. */
export const WHOLE_CONTRACT_HOLE = query('d1', {}, { undecided: `undecided "H-EVIDENCE": Evidence explains 'Which recorded evidence answers the query is undecided'\n`, evidence: ': undecided "H-EVIDENCE"' });
/** What establishes the query is undecided. */
export const CRITERION_HOLE = query('d1', { established: 'established when undecided "H-CRITERION"' }, { undecided: `undecided "H-CRITERION": Boolean explains 'Which candidate assertions establish the query is undecided'\n` });
/** Must not compile: it compares an assertion with an assertion kind. */
export const CROSS_ENUM = query('d1', { established: "established when assertion = 'PatientReport'" });
/** Must not compile: its condition reads the value of something that is not evidence. */
export const NOT_A_BOOLEAN = query('d1', {}, { reads: 'fixture.scope' });
