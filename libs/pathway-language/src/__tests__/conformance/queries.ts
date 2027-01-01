/**
 * EXPERIMENTAL, NONCLINICAL. The queries of the evidence fixtures, in the form today's compiler reads. They become
 * text when that form is removed (phase 5); the records and the expected facts do not depend on it.
 */
import type { FixtureQuery } from './model';

type Contract = Exclude<FixtureQuery['query']['contract'], { readonly hole: unknown }>;
const CONTRACT: Contract = {
  retrieve: { type: 'demo-model/DemoAssessment@0.1', sources: ['s1', 's2'], valueSet: 'demo-vs/item-x@1' },
  corrections: { authority: 'demo-policy/same-source-amend@1' },
  admissible: {
    episode: { eq: [{ field: ['c', 'episode'] }, { ref: 'ctx.episode' }] },
    encounter: { eq: [{ field: ['c', 'encounter'] }, { ref: 'ctx.encounter' }] },
    assertionKind: { in: ['ClinicianDocumented', 'PatientReport'] },
  },
  policy: 'explicit-assertion-v0',
  establishes: { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionValue.Affirmed' }] },
  refutes: { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionValue.Denied' }] },
  obligations: [{ disjoint: ['establishes', 'refutes'] }],
};
const query = (contractDigest: string, contract: FixtureQuery['query']['contract'], predicateOf = 'q.demo'): FixtureQuery => ({
  contractDigest,
  query: { id: 'q.demo', kind: 'EvidenceQuery', output: 'Evidence<Boolean>', contract },
  predicate: { id: 'p.demo', kind: 'Predicate', expr: { evidenceValue: { ref: predicateOf } } },
  valueSets: { 'demo-vs/item-x@1': { expansion: [{ system: 'demo-cs', code: 'item-x' }], coveredSystems: ['demo-cs'] } },
});

/** The query of most fixtures: this episode, this encounter, either kind. */
export const DEMO = query('d1', CONTRACT);
/** Any encounter of this episode. */
export const EPISODE_ONLY = query('d-eo', { ...CONTRACT, admissible: { ...CONTRACT.admissible, encounter: { anyInEpisode: true } } });
/** Only what a clinician documented. */
export const CLINICIAN_ONLY = query('d-ak1', { ...CONTRACT, admissible: { ...CONTRACT.admissible, assertionKind: { in: ['ClinicianDocumented'] } } });
/** The whole contract is undecided. */
export const WHOLE_CONTRACT_HOLE = query('d1', { hole: { id: 'H-EVIDENCE', type: 'EvidenceSelectionContract<Boolean>', explains: 'Which recorded evidence answers the query is undecided' } });
/** What establishes the query is undecided. */
export const CRITERION_HOLE = query('d1', { ...CONTRACT, establishes: { hole: { id: 'H-CRITERION', type: 'Decision', explains: 'Which candidate assertions establish the query is undecided' } } });
/** Must not compile: it compares an assertion with an assertion kind. */
export const CROSS_ENUM = query('d1', { ...CONTRACT, establishes: { eq: [{ field: ['c', 'assertion'] }, { enum: 'AssertionKind.PatientReport' }] } });
/** Must not compile: its predicate reads the value of something that is not a query. */
export const NOT_A_BOOLEAN = query('d1', CONTRACT, 'ctx.episode');
